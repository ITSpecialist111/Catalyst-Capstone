'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process');
const {randomUUID,generateKeyPairSync,sign}=require('node:crypto');
const {workspaceRecords,configuredRecords}=require('../src/workspace-records.cjs');
const {createServer}=require('../src/live-host.cjs');
const {challenge}=require('../src/review.cjs'),{shiftReport}=require('../public/shift-report.js');

// Each restart is a fresh Node process. Only this fixture substitutes a private, disposable
// workspace directory for a mounted share and a pair of fake tokens for the Entra verifier.
if(process.argv[2]==='--fixture'){
  const {directory,roster,offset}=JSON.parse(process.argv[3]);
  const records=directory?workspaceRecords({directory,roster,now:()=>Date.now()+offset,checkMount:()=>{}}):null;
  const server=createServer({records,config:{tenant:'test-tenant',client:'test-client'},
    check:async token=>['alpha','beta'].includes(token)?`fixture-operator-${token}`:null});
  server.listen(0,'127.0.0.1',()=>process.send(server.address().port));
}else{
  async function fixture(t){
    const root=path.join(__dirname,'.archive-test-'+randomUUID());
    fs.mkdirSync(root,{mode:0o700});
    let child,base;
    async function stop(){
      if(!child||child.exitCode!==null||child.signalCode!==null)return;
      const done=new Promise(resolve=>child.once('exit',resolve));child.kill();await done;child=null;
    }
    t.after(async()=>{await stop();fs.rmSync(root,{force:true,recursive:true});});
    return {root,async start(roster={},offset=0,directory=root){
      await stop();
      child=fork(__filename,['--fixture',JSON.stringify({directory,roster,offset})],{execArgv:[],stdio:['ignore','ignore','pipe','ipc']});
      let err='';child.stderr.on('data',s=>err+=s);
      base='http://127.0.0.1:'+await new Promise((resolve,reject)=>{
        child.once('message',resolve);child.once('error',reject);child.once('exit',()=>reject(Error(err||'Fixture exited')));
      });
    },async req(route,{who='alpha',method='GET',body}={}){
      const response=await fetch(base+route,{method,headers:{...(who?{authorization:'Bearer '+who}:{}),
        ...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
      const data=response.headers.get('Content-Type')?.startsWith('application/json')?await response.json():await response.text();
      return {status:response.status,data};
    }};
  }
  const site='?site=BE-01',history='/api/history',shift='/api/shift'+site;
  const pair=()=>generateKeyPairSync('ed25519');
  const entry=(key,role='sponsor-signatory',scopeId='protocol-7.site-be-01')=>({role,scopeId,publicKey:key.export({type:'spki',format:'pem'})});
  test('HTTP history is owner/site-scoped across actual restarts; independent draft signatures are scoped, single-use and expire',async t=>{
    const f=await fixture(t),sponsor=pair(),other=pair();
    const roster={seat1:entry(sponsor.publicKey),seat2:entry(other.publicKey,'site-lead'),otherSite:entry(other.publicKey,'sponsor-signatory','protocol-7.site-nl-01')};
    await f.start(roster);
    assert.equal((await f.req(history+site,{who:null})).status,401);
    assert.equal((await f.req(history+site,{who:'unknown'})).status,403);
    const run=(await f.req(shift,{method:'POST'})).data,route=history+'/'+run.workflowId;
    const records=(await f.req(history+site)).data;
    assert.equal(records.reviewEnabled,true);assert.equal(records.records[0].pendingAtClose,4);
    assert.equal((await f.req(history+'?site=NL-01')).data.records.length,0);
    const action=run.board.find(a=>a.capabilityId==='ctis.prepare'),review=route+'/review/'+action.capabilityId;
    const get=review+'/challenge'+site+'&decision=accept-draft';
    const {challenge:bytes}=(await f.req(get)).data;
    assert.equal(bytes,challenge(run,action,'accept-draft'));
    const envelope={reviewer:'seat1',decision:'accept-draft',signature:sign(null,Buffer.from(bytes),sponsor.privateKey).toString('base64')};
    const post=(body,who)=>f.req(review+site,{method:'POST',body,who});
    for(const url of [route+site,route+'/report'+site,get]){
      assert.equal((await f.req(url,{who:'beta'})).status,404);
      assert.equal((await f.req(url.replace('BE-01','NL-01'))).status,404);
    }
    assert.equal((await f.req(history+site,{who:'beta'})).data.records.length,0);
    assert.deepEqual((await f.req('/api/activity',{who:'beta'})).data.recent,[]);
    assert.equal((await f.req('/api/activity')).data.recent[0].workflowId,run.workflowId);
    assert.equal((await post(envelope,'beta')).status,404);
    assert.equal((await post({...envelope,reviewer:'unknown'})).status,403);
    for(const reviewer of ['seat2','otherSite'])assert.equal((await post({...envelope,reviewer,signature:sign(null,Buffer.from(bytes),other.privateKey).toString('base64')})).status,403);
    assert.equal((await post({...envelope,decision:'return-draft'})).status,403);
    assert.equal((await post({...envelope,publicKey:roster.seat1.publicKey})).status,400);
    assert.equal((await post({...envelope,decision:'submit'})).status,400);
    assert.equal((await f.req(get.replace('ctis.prepare','monitoring.schedule'))).status,409);
    await f.start(roster);
    assert.deepEqual((await f.req('/api/activity')).data.recent,[]);
    assert.deepEqual((await f.req(route+site)).data.receipt,run);
    assert.equal((await f.req(route+'/report'+site)).data,shiftReport(run));
    const results=await Promise.all([post(envelope),post(envelope)]);
    assert.deepEqual(results.map(x=>x.status).sort(),[201,409]);
    assert.deepEqual(results.find(x=>x.status===201).data,{capability:'ctis.prepare',state:'draft-reviewed',submitted:false});
    const second=(await f.req(shift,{method:'POST'})).data,secondAction=second.board.find(a=>a.capabilityId===action.capabilityId);
    const secondRoute=review.replace(run.workflowId,second.workflowId)+site;
    assert.equal((await f.req(secondRoute,{method:'POST',body:envelope})).status,403);
    const returned=await f.req(secondRoute,{method:'POST',body:{...envelope,decision:'return-draft',
      signature:sign(null,Buffer.from(challenge(second,secondAction,'return-draft')),sponsor.privateKey).toString('base64')}});
    assert.deepEqual(returned,{status:201,data:{capability:'ctis.prepare',state:'returned-to-owner',submitted:false}});
    await f.start(roster,900001);
    assert.equal((await post(envelope)).status,409);
    const opened=(await f.req(route+site)).data;
    assert.deepEqual(opened.receipt,run);assert.ok(opened.reviews.every(r=>r.submitted===false));
    assert.equal(opened.reviews.find(r=>r.capability==='ctis.prepare').state,'draft-reviewed');
    const another=run.board.find(a=>a.capabilityId==='startup.check');
    assert.equal((await f.req(get.replace(action.capabilityId,another.capabilityId))).status,410);
    assert.equal((await f.req(review.replace(action.capabilityId,another.capabilityId)+site,{method:'POST',body:{...envelope,reviewer:'seat2',
      signature:sign(null,Buffer.from(challenge(run,another,'accept-draft')),other.privateKey).toString('base64')}})).status,410);
    assert.equal((await f.req(route+'/submit'+site,{method:'POST'})).status,404);
    const disk=fs.readFileSync(path.join(f.root,'catalyst-history-v1.json'),'utf8');
    assert.doesNotMatch(disk,/fixture-operator|Bearer|seat1|PRIVATE KEY/);
    await f.start({});assert.equal((await f.req(route+site)).status,503,'unverifiable signed history fails closed');
    await f.start(roster,31*86400000);
    assert.deepEqual((await f.req(history+site)).data.records,[]);
    assert.equal((await f.req(route+site)).status,404);
    assert.ok(!fs.readFileSync(path.join(f.root,'catalyst-history-v1.json'),'utf8').includes(run.workflowId));
  });
  test('off means no files; unavailable mounts, bad snapshots and unregistered review fail closed',async t=>{
    const f=await fixture(t);
    assert.equal(configuredRecords({}),null);
    assert.throws(()=>configuredRecords({CATALYST_RECORDS_DIR:f.root}),/mounted/i);
    await f.start({},0,null);
    const id=(await f.req(shift,{method:'POST'})).data.workflowId,detail=history+'/'+id;
    assert.deepEqual((await f.req(history+site)).data,{durable:false,reviewEnabled:false,records:[]});
    assert.equal((await f.req(detail+site)).status,503);assert.deepEqual(fs.readdirSync(f.root),[]);
    await f.start();
    const run=(await f.req(shift,{method:'POST'})).data,review=history+'/'+run.workflowId+'/review/ctis.prepare';
    assert.equal((await f.req(review+'/challenge'+site+'&decision=return-draft')).status,503);
    assert.equal((await f.req(review+site,{method:'POST',body:{decision:'return-draft',reviewer:'unregistered',signature:Buffer.alloc(64).toString('base64')}})).status,503);
    const file=path.join(f.root,'catalyst-history-v1.json'),saved=fs.readFileSync(file);
    fs.mkdirSync(file+'.lock');
    assert.equal((await f.req(shift,{method:'POST'})).status,503);
    assert.deepEqual(fs.readFileSync(file),saved);fs.rmdirSync(file+'.lock');
    fs.writeFileSync(file,'{}');
    assert.equal((await f.req(history+site)).status,503);
    assert.equal((await f.req(shift,{method:'POST'})).status,503);assert.equal(fs.readFileSync(file,'utf8'),'{}');
  });
  test('history is bounded and presenter-paced completion is also archived for its owner',async t=>{
    const f=await fixture(t);await f.start();
    const start=await f.req('/api/shifts'+site+'&scenario=routine',{method:'POST'});
    assert.equal(start.status,202);
    const events='/api/shifts/'+start.data.workflowId+'/events';
    assert.equal((await f.req(events,{who:'beta'})).status,404);
    const feed=await f.req(events);
    assert.equal(JSON.parse(feed.data.trim().split('\n').pop()).type,'receipt');
    assert.equal((await f.req(history+site)).data.records[0].workflowId,start.data.workflowId);
    for(let i=0;i<30;i++)assert.equal((await f.req(shift+'&scenario=routine',{method:'POST'})).status,200);
    assert.equal((await f.req(history+site)).data.records.length,30);
    assert.equal((await f.req(history+'/'+start.data.workflowId+site)).status,404);
  });
}
