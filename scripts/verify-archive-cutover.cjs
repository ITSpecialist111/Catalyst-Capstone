'use strict';
const {createHash}=require('node:crypto');
const ID=/^shift-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const hash=s=>createHash('sha256').update(s).digest('hex');
async function verifyArchive(api,{site='BE-01',before=null}={}){
  if(!['BE-01','NL-01','DE-01','ES-01','PL-01'].includes(site))throw Error('Unknown synthetic site');
  const q='?site='+site;
  const list=async()=>(await api('/api/history'+q)).json();
  const current=(await(await api('/api/activity')).json()).revision;
  if(!(await list()).durable)throw Error('No durable mount; no shift was started.');
  if(before&&(before.site!==site||!ID.test(before.workflow)||!before.revision||!/^[a-f0-9]{64}$/.test(before.reportSha)||!/^[a-f0-9]{64}$/.test(before.receiptSha)))
    throw Error('Baseline proof has invalid scope or content');
  if(before&&before.revision===current)throw Error('Different serving revision required; reconnect alone is not a restart proof.');
  const r=before?null:await(await api('/api/shift'+q+'&scenario=pressure',{method:'POST'})).json();
  const id=before?.workflow||r.workflowId;
  if(!ID.test(id)||r&&(r.revision!==current||r.siteId!==site))throw Error('Shift correlation failed');
  const found=(await list()).records.filter(x=>x.workflowId===id&&x.siteId===site);
  if(found.length!==1)throw Error('Archive does not contain exactly one matching receipt');
  const root='/api/history/'+id;
  const saved=await(await api(root+q)).json(),report=await(await api(root+'/report'+q)).text();
  if(saved.receipt.workflowId!==id||saved.receipt.siteId!==site||saved.receipt.revision!==(before?.revision||current)||
      !report.includes(id)||!report.includes(site)||!saved.receipt.board.some(x=>x.state==='awaiting-human'))
    throw Error('Stored scope, revision, report or handoff differs');
  const receiptSha=hash(JSON.stringify(saved.receipt)),reportSha=hash(report);
  if(before?(receiptSha!==before.receiptSha||reportSha!==before.reportSha):receiptSha!==hash(JSON.stringify(r)))throw Error('Archived content differs');
  return {state:before?'verified-after-cutover':'baseline-saved',workflow:id,site,revision:before?.revision||current,servingRevision:current,receiptSha,reportSha};
}
module.exports={verifyArchive};
if(require.main===module)(async()=>{
  const base='https://ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io';
  const token=process.env.CATALYST_SMOKE_TOKEN;
  if(!token)throw Error('A scoped operator token must be supplied in the process environment.');
  const [mode,file]=process.argv.slice(2);
  if(!['baseline','verify'].includes(mode)||!file)throw Error('Use baseline <new-proof.json> or verify <saved-proof.json>');
  const fs=require('node:fs/promises');
  const before=mode==='verify'?JSON.parse(await fs.readFile(file,'utf8')):null;
  // Reserve the *local* proof destination before starting a live shift. No silent overwrite.
  const out=mode==='baseline'?await fs.open(file,'wx',0o600):null;
  let written=false;
  try{
    const proof=await verifyArchive(async(path,options={})=>{
      const r=await fetch(base+path,{...options,headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(30000)});
      if(!r.ok){await r.body?.cancel();throw Error(`Archive acceptance returned HTTP ${r.status}`);}return r;
    },{before});
    if(out){await out.writeFile(JSON.stringify(proof,null,2));written=true;}
    console.log(JSON.stringify(proof));
  }finally{if(out){await out.close();if(!written)await fs.unlink(file);}}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
