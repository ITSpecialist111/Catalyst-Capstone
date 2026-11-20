'use strict';
const fs=require('node:fs'),path=require('node:path');
const {createHash,createPublicKey,verify}=require('node:crypto');
const {challenge}=require('./review.cjs');
const {shiftReport}=require('../public/shift-report.js');
const sites=require('../operator/sites.json'),cards=require('../operator/workcards.json');

// One bounded snapshot on an operator-provisioned share. No default path, mkdir of a mount,
// request-supplied records/keys, or stale lock stealing. A crash mid-write requires lock inspection.
const KEEP=30,AGE=30*24*3600000,MAX=4*1024*1024,workflow=/^shift-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const decisions=['accept-draft','return-draft'],alias=/^[a-zA-Z0-9_-]{1,64}$/;
const digest=data=>createHash('sha256').update(data).digest('hex');
class HistoryError extends Error {constructor(status,message){super(message);this.status=status;}}
function deny(status,message){throw new HistoryError(status,message);}
function ownerTag(config,operator){
  if(typeof operator!=='string'||!operator.length)deny(403,'Operator identity required');
  return digest(JSON.stringify(['catalyst-workspace-v1',config.tenant,config.client,operator]));
}
function readJson(file,max){
  const fd=fs.openSync(file,fs.constants.O_RDONLY|(fs.constants.O_NOFOLLOW||0));
  try{
    const stat=fs.fstatSync(fd);
    if(!stat.isFile()||stat.size>max)throw Error('Invalid bounded file');
    return JSON.parse(fs.readFileSync(fd,'utf8'));
  }finally{fs.closeSync(fd);}
}
function requireMountedShare(root,fd){
  // Only a distinct NFS/SMB mount counts in the hosted Linux container. A path on overlay,
  // tmpfs, or an instance-local disk is not an archive, even if it is writable.
  if(process.platform!=='linux')throw Error('Mounted Linux NFS or SMB records directory required');
  const id=fs.readFileSync(`/proc/self/fdinfo/${fd}`,'utf8').match(/^mnt_id:\s*(\d+)$/m)?.[1];
  const mount=fs.readFileSync('/proc/self/mountinfo','utf8').split('\n').find(line=>line.startsWith(id+' '));
  if(!mount||mount.split(' ')[4]==='/'||!['nfs','nfs4','cifs','smb3'].includes(mount.split(' - ')[1].split(' ')[0]))throw Error('Mounted NFS or SMB records directory required');
}
function rosterEntries(data){
  if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length>64)throw Error('Invalid reviewer roster');
  const entries=new Map();
  for(const [id,p] of Object.entries(data)){
    if(!alias.test(id)||!p||Object.keys(p).sort().join(',')!=='publicKey,role,scopeId'||
        !Object.values(cards).some(c=>c.owner&&p.role===c.owner)||
        !Object.keys(sites).some(s=>p.scopeId===`protocol-7.site-${s.toLowerCase()}`)||
        typeof p.publicKey!=='string'||!p.publicKey.startsWith('-----BEGIN PUBLIC KEY-----'))throw Error('Invalid reviewer registration');
    const key=createPublicKey(p.publicKey);
    if(key.asymmetricKeyType!=='ed25519')throw Error('Ed25519 public key required');
    entries.set(id,{key,role:p.role,scopeId:p.scopeId,fingerprint:digest(key.export({format:'der',type:'spki'}))});
  }
  return entries;
}
function summary({receipt:r}){
  return {workflowId:r.workflowId,siteId:r.siteId,scenario:r.scenario,createdAt:r.createdAt,expiresAt:r.expiresAt,
    workday:new Date(r.createdAt).toISOString().slice(0,10),workItems:r.board.length,pendingAtClose:r.board.filter(a=>a.state==='awaiting-human').length};
}
function reviewState(action,decision){
  return {capability:action.capabilityId,state:decision?(decision==='accept-draft'?'draft-reviewed':'returned-to-owner'):action.state,submitted:false};
}
function workspaceRecords({directory,roster={},now=Date.now,checkMount=requireMountedShare}){
  if(!path.isAbsolute(directory)||fs.realpathSync(directory)!==path.resolve(directory)||!fs.statSync(directory).isDirectory())throw Error('Existing absolute records directory required');
  const keys=rosterEntries(roster),dirfd=process.platform==='win32'?null:fs.openSync(directory,'r');
  try{checkMount(directory,dirfd);}catch(e){if(dirfd!==null)fs.closeSync(dirfd);throw e;}
  // Pin the verified mount on Linux: an unmount must never redirect writes to the container layer.
  const root=process.platform==='linux'?`/proc/self/fd/${dirfd}`:directory;
  const file=path.join(root,'catalyst-history-v1.json'),lock=file+'.lock',next=file+'.next';
  function load(initialize=false){
    let data;
    try{data=readJson(file,MAX);}catch(e){if(initialize&&e.code==='ENOENT')return null;throw e;}
    if(data.version!==1||!Array.isArray(data.rows)||data.rows.length>KEEP||digest(JSON.stringify(data.rows))!==data.checksum)throw Error('Invalid workspace snapshot');
    return data.rows;
  }
  function live(rows){return rows.filter(row=>row.receipt.createdAt>now()-AGE);}
  function transaction(change,initialize=false){
    fs.mkdirSync(lock,{mode:0o700});
    try{
      const all=load(initialize),rows=live(all||[]),result=change?.(rows);
      if(change||all?.length!==rows.length){
        const out=JSON.stringify({version:1,rows,checksum:digest(JSON.stringify(rows))});
        if(Buffer.byteLength(out)>MAX)throw Error('History capacity exceeded');
        const fd=fs.openSync(next,'wx',0o600);
        try{fs.writeFileSync(fd,out);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
        fs.renameSync(next,file);
        if(process.platform!=='win32')fs.fsyncSync(dirfd);
      }
      return result;
    }finally{
      try{fs.rmSync(next,{force:true});}finally{fs.rmdirSync(lock);}
    }
  }
  function find(rows,owner,site,id){
    const row=rows.find(x=>x.owner===owner&&x.receipt.workflowId===id&&x.receipt.siteId===site);
    if(!row)deny(404,'Archived shift unavailable');
    return row;
  }
  const registered=(r,a)=>[...keys.values()].filter(k=>k.scopeId===r.scopeId&&k.role===a.owner);
  function verifyEvidence(row,a){
    const e=row.evidence[a.actionDigest];
    if(!e)return reviewState(a);
    const key=registered(row.receipt,a).find(k=>k.fingerprint===e.fingerprint);
    if(!key||!Number.isSafeInteger(e.at)||e.at<row.receipt.createdAt||e.at>=row.receipt.expiresAt||
        !verify(null,Buffer.from(challenge(row.receipt,a,e.decision)),key.key,Buffer.from(e.signature,'base64')))throw Error('Archived review evidence could not be verified');
    return reviewState(a,e.decision);
  }
  function gate(row,capability,decision){
    const r=row.receipt,a=r.board.find(a=>a.capabilityId===capability);
    if(!a)deny(404,'Work item unavailable');
    if(a.state!=='awaiting-human'||row.evidence[a.actionDigest])deny(409,'Work item not pending');
    if(!registered(r,a).length)deny(503,'No independent reviewer registered for this gate');
    if(now()<r.createdAt||now()>=r.expiresAt)deny(410,'Review window is closed');
    if(!decisions.includes(decision))deny(400,'Unknown draft disposition');
    return {a,body:challenge(r,a,decision)};
  }
  // Purge idle history too; reads never expose aged records even if sweep/write is unavailable.
  try{transaction(null,true);}catch(e){if(dirfd!==null)fs.closeSync(dirfd);throw e;}
  const timer=setInterval(()=>{try{transaction();}catch{console.error('catalyst.history.sweep-unavailable');}},3600000);
  timer.unref();
  return {
    close(){clearInterval(timer);if(dirfd!==null)fs.closeSync(dirfd);},
    reserveScheduled(owner,site,day,workflowId){
      if(!/^[a-f0-9]{64}$/.test(owner)||!Object.hasOwn(sites,site)||!workflow.test(workflowId)||day!==new Date(now()).toISOString().slice(0,10))throw Error('Invalid scheduled slot');
      const journal=path.join(root,`daily-${owner}-${site}.json`),mutex=journal+'.lock';
      fs.mkdirSync(mutex,{mode:0o700});
      try{
        let last;try{last=readJson(journal,1024);}catch(e){if(e.code!=='ENOENT')throw e;}
        if(last&&(!/^\d{4}-\d{2}-\d{2}$/.test(last.day)||!workflow.test(last.workflowId)))throw Error('Invalid scheduled journal');
        if(last&&last.day>=day)return {reserved:false,workflowId:last.workflowId};
        const tmp=journal+'.next',fd=fs.openSync(tmp,'wx',0o600);
        try{fs.writeFileSync(fd,JSON.stringify({day,workflowId}));fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
        fs.renameSync(tmp,journal);if(dirfd!==null)fs.fsyncSync(dirfd);
        return {reserved:true,workflowId};
      }finally{fs.rmdirSync(mutex);}
    },
    save(owner,r){
      if(!workflow.test(r.workflowId)||r.provenance!=='synthetic-site-fixtures'||!Object.hasOwn(sites,r.siteId)||
          !/^[a-f0-9]{64}$/.test(owner)||r.scopeId!==`protocol-7.site-${r.siteId.toLowerCase()}`)throw Error('Invalid operator shift');
      const row={owner,receipt:r,report:shiftReport(r),evidence:{}};
      transaction(rows=>{
        if(rows.some(x=>x.receipt.workflowId===r.workflowId))throw Error('Duplicate shift');
        rows.unshift(row);rows.splice(KEEP);
      });
    },
    list(owner,site){
      return {durable:true,reviewEnabled:[...keys.values()].some(k=>k.scopeId===`protocol-7.site-${site.toLowerCase()}`),
        records:live(load()).filter(x=>x.owner===owner&&x.receipt.siteId===site).map(summary).sort((a,b)=>b.createdAt-a.createdAt)};
    },
    open(owner,site,id,report){
      const row=find(live(load()),owner,site,id);
      return report?row.report:{receipt:row.receipt,reviews:row.receipt.board.map(a=>verifyEvidence(row,a))};
    },
    challenge(owner,site,id,cap,decision){return {challenge:gate(find(live(load()),owner,site,id),cap,decision).body};},
    record(owner,site,id,cap,envelope){
      return transaction(rows=>{
        const row=find(rows,owner,site,id),{a,body}=gate(row,cap,envelope.decision),p=keys.get(envelope.reviewer);
        if(!p||p.scopeId!==row.receipt.scopeId||p.role!==a.owner||
            !verify(null,Buffer.from(body),p.key,Buffer.from(envelope.signature,'base64')))deny(403,'Reviewer or signature denied');
        const at=now();
        if(at<row.receipt.createdAt||at>=row.receipt.expiresAt)deny(410,'Review window is closed');
        row.evidence[a.actionDigest]={at,fingerprint:p.fingerprint,decision:envelope.decision,signature:envelope.signature};
        return reviewState(a,envelope.decision);
      });
    }
  };
}
function configuredRecords(env){
  if(env.CATALYST_RECORDS_DIR===undefined&&env.CATALYST_REVIEWERS_FILE===undefined)return null;
  const rosterFile=env.CATALYST_REVIEWERS_FILE;
  if(rosterFile!==undefined&&(!path.isAbsolute(rosterFile)||!env.CATALYST_RECORDS_DIR))throw Error('Independent roster and mounted archive paths required');
  return workspaceRecords({directory:env.CATALYST_RECORDS_DIR,roster:rosterFile?readJson(rosterFile,64*1024):{}});
}
async function envelopeFrom(req){
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))deny(415,'Expected application/json');
  let bytes=0;const chunks=[];
  if(Number(req.headers['content-length'])>2048)deny(413,'Envelope too large');
  for await(const chunk of req){bytes+=chunk.length;if(bytes>2048)deny(413,'Envelope too large');chunks.push(chunk);}
  let e;try{e=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{deny(400,'Invalid JSON');}
  if(!e||Object.keys(e).sort().join(',')!=='decision,reviewer,signature'||!decisions.includes(e.decision)||
      typeof e.reviewer!=='string'||!alias.test(e.reviewer)||typeof e.signature!=='string'||
      !/^[A-Za-z0-9+/]{86}==$/.test(e.signature)||Buffer.from(e.signature,'base64').toString('base64')!==e.signature)deny(400,'Invalid signed draft envelope');
  return e;
}
async function historyRoute(req,res,url,owner,records,json){
  const [, , ,id,verb,cap,op,...extra]=url.pathname.split('/'),site=url.searchParams.get('site');
  if(!Object.hasOwn(sites,site)||url.searchParams.getAll('site').length!==1)deny(400,'Select one known synthetic site');
  if(url.pathname==='/api/history'&&req.method==='GET')return json(res,200,records?records.list(owner,site):{durable:false,reviewEnabled:false,records:[]});
  if(!workflow.test(id)||extra.length)deny(404,'Not available');
  if(!records)deny(503,'Durable archive not configured');
  if(req.method==='GET'&&(verb===undefined||verb==='report'&&cap===undefined)){
    const data=records.open(owner,site,id,verb==='report');
    if(!verb)return json(res,200,data);
    res.writeHead(200,{'Content-Type':'text/markdown; charset=utf-8'});return res.end(data);
  }
  if(verb==='review'&&Object.hasOwn(cards,cap)){
    if(req.method==='GET'&&op==='challenge')return json(res,200,records.challenge(owner,site,id,cap,url.searchParams.get('decision')));
    if(req.method==='POST'&&op===undefined)return json(res,201,records.record(owner,site,id,cap,await envelopeFrom(req)));
  }
  deny(404,'Not available');
}
module.exports={configuredRecords,workspaceRecords,historyRoute,ownerTag,HistoryError,requireMountedShare};
