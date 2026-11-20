'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {inspect}=require('../public/operations.js'),{workday}=require('../src/supervisor.cjs');
const {providerProof}=require('../src/provider-proof.cjs');
const contracts=require('../public/estate.json').contracts;
test('cutover smoke requires durable storage, an unchanged receipt on a new revision, and does not redispatch to verify',async()=>{
  const {verifyArchive}=require('../scripts/verify-archive-cutover.cjs');
  let durable=false,revision='r1',run,posts=0,report='';
  const api=async(path,opts={})=>{
    if(path==='/api/activity')return Response.json({revision});
    if(path.startsWith('/api/history?'))return Response.json({durable,records:run?[{workflowId:run.workflowId,siteId:run.siteId}]:[]});
    if(path.startsWith('/api/shift?')&&opts.method==='POST'){
      posts++;run=await workday('pressure','shift-'+require('node:crypto').randomUUID());run.revision=revision;
      report=require('../public/shift-report.js').shiftReport(run);return Response.json(run);
    }
    return path.includes('/report?')?new Response(report):Response.json({receipt:run});
  };
  await assert.rejects(verifyArchive(api),/No durable mount/);assert.equal(posts,0);
  durable=true;const before=await verifyArchive(api);
  await assert.rejects(verifyArchive(api,{before}),/Different serving revision/);
  revision='r2';assert.equal((await verifyArchive(api,{before})).state,'verified-after-cutover');
  report+='changed';await assert.rejects(verifyArchive(api,{before}),/content differs/);assert.equal(posts,1);
});
test('a daily synthetic shift archives once after restart; an ambiguous attempt is not automatically repeated',async t=>{
  const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
  const {workspaceRecords,ownerTag}=require('../src/workspace-records.cjs'),{dailyShift}=require('../src/daily-shift.cjs');
  const {randomUUID}=require('node:crypto'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'catalyst-daily-'));
  const {settings}=require('../src/live-host.cjs'),owner=randomUUID(),env={CATALYST_TENANT_ID:randomUUID(),CATALYST_CLIENT_ID:randomUUID(),CATALYST_OPERATOR_OIDS:owner,
    CATALYST_DAILY_OWNER:owner,CATALYST_DAILY_SITE:'NL-01',CATALYST_DAILY_MODE:'synthetic-only'};
  let now=Date.now(),db;
  const open=()=>workspaceRecords({directory:dir,now:()=>now,checkMount:()=>{}});
  t.after(()=>{db?.close();fs.rmSync(dir,{recursive:true,force:true});});db=open();
  const one=await dailyShift(env,db,now);assert.equal(one.state,'archived');
  db.close();db=open();
  const again=await dailyShift(env,db,now);assert.equal(again.workflowId,one.workflowId);assert.equal(again.state,'already-reserved');
  const list=db.list(ownerTag(settings(env),owner),'NL-01');assert.equal(list.records.length,1);
  now+=86400000;await assert.rejects(dailyShift(env,db,now,async()=>{throw Error('interrupted');}),/interrupted/);
  assert.equal((await dailyShift(env,db,now)).state,'already-reserved');
  await assert.rejects(dailyShift({...env,CATALYST_DAILY_OWNER:randomUUID()},db,now),/allowed operator/);
});
test('workbench gate distinguishes missing signals, absent bindings, owner drift and mixed traces',async()=>{
  const r=await workday('missing','test');
  assert.equal(inspect(r,contracts).passed,true);assert.equal(r.holds.length,1);
  const wrong=structuredClone(r);wrong.trace[1].siteId='another-site';assert.equal(inspect(wrong,contracts).passed,false);
  r.board[0].owner='different';assert.equal(inspect(r,contracts).passed,false);
  const p=await workday('pressure','test2');p.trace=p.trace.filter(e=>e.kind!=='role-released');
  assert.equal(inspect(p,contracts).passed,false);
});
test('proof probes use fixed provider scope, bound marker only, and never report denied or missing evidence as verified',async()=>{
  const guid='01010101-1010-4010-8010-000000000001',env={AZURE_CLIENT_ID:guid},calls=[];
  const response=(body,code=200)=>new Response(JSON.stringify(body),{status:code});
  const fake=(env,run)=>providerProof({env,credential:{async getToken(){return {token:'test'};}},fetchImpl:async(url,opts)=>{calls.push(url);return run(url,opts);}});
  const bill=fake(env,(url,o)=>{assert.match(url,/^https:\/\/management.azure.com\/subscriptions\/[^/]+\/resourceGroups\/rg-capstone-v3-diamond\//);
    assert.equal(JSON.parse(o.body).timeframe,'MonthToDate');return response({properties:{columns:[{name:'Currency'},{name:'PreTaxCost'}],rows:[['EUR',0.15]]}});});
  assert.equal((await bill('cost')).amount,.15);await bill('cost');assert.equal(calls.length,1);
  assert.equal((await bill('graph')).state,'unbound');assert.equal(calls.length,1);
  const graph={...env,CATALYST_MARKER_SITE:`study.sharepoint.com,${guid},${guid}`,CATALYST_MARKER_LIST:guid,CATALYST_MARKER_ITEM:'3'};
  assert.equal((await fake(graph,url=>{assert.match(url,/\/items\/3\/fields\?\$select=CatalystProbe$/);return response({CatalystProbe:'wrong'});})('graph')).state,'marker-mismatch');
  assert.equal((await fake(graph,()=>response({CatalystProbe:'synthetic-catalyst-v3'}))('graph')).state,'verified');
  assert.equal((await fake(graph,()=>response({},403))('graph')).state,'access-denied');
  assert.equal((await fake({...graph,CATALYST_MARKER_ITEM:'../'},()=>assert.fail())('graph')).state,'invalid-binding');
});
