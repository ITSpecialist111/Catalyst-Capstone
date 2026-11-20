'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),http=require('node:http');
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {didStage}=require('../src/did-stage.cjs');
test('no-vault local launcher isolates credentials, requires consent, and preserves spent budget after restart',async t=>{
  const {localPresenter}=require('../scripts/start-did.cjs');
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'catalyst-local-did-'));let app,creates=0,stops=0;
  t.after(async()=>{if(app)await app.close();await fs.rm(root,{recursive:true,force:true});});
  const basic='offlinefixture0000',args={basic,agent:'agt_demo',root,request:async(url,opt)=>{
    assert.equal(new URL(url).hostname,'api.d-id.com');assert.equal(opt.headers.Authorization,'Basic '+basic);
    if(opt.method==='DELETE'){stops++;return Response.json({status:'ok'});}
    creates++;return Response.json({id:'s',session_id:'fixture',offer:{type:'offer',sdp:'v=0\r\n'},ice_servers:[{urls:'turn:relay.example.test'}]});
  }};
  app=await localPresenter(args);
  const address=new URL(app.url),base=address.origin,auth='Bearer '+address.hash.slice(1);
  assert.equal(address.hostname,'127.0.0.1');
  const page=await(await fetch(base)).text();assert.ok(page.includes('Connect presenter'));assert.ok(!page.includes(basic));
  assert.equal((await fetch(base+'/api/did/status')).status,401);
  const start=(origin,confirm)=>fetch(base+'/api/did/start',{method:'POST',headers:{Authorization:auth,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({confirm})});
  assert.equal((await start('http://wrong.invalid',true)).status,403);
  assert.equal((await start(base,false)).status,400);assert.equal(creates,0);
  assert.equal((await start(base,true)).status,200);assert.equal(creates,1);await app.close();app=null;assert.equal(stops,1);
  app=await localPresenter(args);const next=new URL(app.url);
  const status=await(await fetch(next.origin+'/api/did/status',{headers:{Authorization:'Bearer '+next.hash.slice(1)}})).json();
  assert.equal(status.enabled,true);assert.equal(status.ready,false);assert.equal(creates,1);
});
for(const hosted of [false,true])test(`one owner negotiates and closes D-ID; ${hosted?'Catalyst supplies the script':'standalone demo uses vendor chat'}`,async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'did-test-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const origin='https://test.invalid',env={CATALYST_DID_MODE:'supervised',CATALYST_DID_DIR:dir,CATALYST_DID_ORIGIN:origin,CATALYST_DID_BASIC:'offlinefixture0000',CATALYST_DID_AGENT:'agt_offline'};
  const calls=[];let timeout;
  const handler=didStage({env,verifyMount:()=>{},catalystReply:hosted?async(owner,from)=>{assert.equal(owner,'owner');assert.equal(from,origin);return 'The site lead owns this follow-up.';}:undefined,later:fn=>{timeout=fn;},request:async(url,opt)=>{
    assert.ok(url.startsWith('https://api.d-id.com/agents/agt_offline/'));
    calls.push({url,method:opt.method,data:JSON.parse(opt.body)});
    const obj=url.endsWith('/streams')?{id:'stream-offline',session_id:'sticky-fixture',jsep:{type:'offer',sdp:'v=0\r\n'},ice_servers:[{urls:'turn:relay.example.test:3478'}]}:url.endsWith('/chat')?{id:'chat-offline'}:{status:'ok'};
    return Response.json(obj);
  }});
  const server=http.createServer((req,res)=>{req.operatorId=req.headers['x-fixture'];handler(req,res,new URL(req.url,origin));});
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));t.after(()=>new Promise(ok=>server.close(ok)));
  const call=(op,data,owner='owner')=>fetch(`http://127.0.0.1:${server.address().port}/api/did/${op}`,{method:data?'POST':'GET',headers:{origin,'x-fixture':owner,'Content-Type':'application/json'},body:data&&JSON.stringify(data)});
  assert.equal((await(await call('status')).json()).ready,false);
  await fs.writeFile(path.join(dir,'did-one-test'),'one supervised synthetic session');
  assert.equal((await call('start',{confirm:false})).status,400);
  const {id}=await(await call('start',{confirm:true})).json();assert.ok(id);assert.equal(calls.length,1);
  assert.equal((await call('start',{confirm:true})).status,409);
  assert.equal((await call('stop',{id},'other')).status,404);
  assert.equal((await call('ask',{id})).status,409);
  assert.equal((await call('answer',{id,sdp:'v=0\r\n'})).status,200);
  assert.equal((await call('ask',{id,text:'not allowed'})).status,409);
  assert.equal((await call('ask',{id})).status,200);assert.equal((await call('ask',{id})).status,409);
  if(hosted){assert.deepEqual(calls.at(-1).data.script,{type:'text',input:'The site lead owns this follow-up.',ssml:false});
    assert.ok(!calls.some(c=>c.url.includes('/chat')));}
  else assert.match(calls.at(-1).data.messages[0].content,/fictional Belgian/);
  assert.equal((await(await call('stop',{id})).json()).state,'provider-closed');
  timeout();assert.equal(calls.at(-1).method,'DELETE');
  assert.equal((await(await call('status')).json()).ready,false);assert.equal((await call('start',{confirm:true})).status,409);
});
