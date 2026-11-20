'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {studyConstellation}=require('../public/constellation.js');
const {workday}=require('../src/supervisor.cjs');
const labels={'startup.check':['Start-up','Tool'],'recruitment.review':['Recruitment','Specialist'],'monitoring.schedule':['Monitoring','Service'],'query.route':['Query','Tool'],'ctis.prepare':['CTIS','Specialist']};
test('pre-shift estate contains all five sites and their reference workflows but no live action or undefined site',()=>{
  const estate=require('../public/estate.json'),g=studyConstellation({estateOnly:true,board:[],events:[],trace:[]},labels,estate),ids=new Set(g.nodes.map(n=>n.id));
  assert.equal(g.nodes.filter(n=>n.kind==='estateSite').length,5);
  for(const s of estate.sites)assert.ok(ids.has('estate:receipt:'+s.workflow));
  assert.ok(g.nodes.every(n=>!['agent','trace','gate','work'].includes(n.kind)&&!n.id.includes('undefined')));
  assert.ok(g.edges.every(e=>ids.has(e.a)&&ids.has(e.b)));
});
test('operator feed and reopen are read-only and isolated; replay reads do not emit work',async t=>{
  const server=require('../src/live-host.cjs').createServer({config:{tenant:'test',client:'test'},check:async tok=>['alice','bob'].includes(tok)?tok:null});
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));t.after(()=>new Promise(ok=>server.close(ok)));
  const http=(p,user='alice',method='GET')=>fetch(`http://127.0.0.1:${server.address().port}${p}`,{method,headers:user?{Authorization:'Bearer '+user}:{}});
  const saved=await(await http('/api/shift?site=DE-01&scenario=missing','alice','POST')).json(),id=saved.workflowId,path='/api/activity/'+id;
  assert.deepEqual(await(await http(path)).json(),saved);
  assert.equal((await http(path,'bob')).status,404);assert.equal((await http('/api/operator/events','')).status,401);
  assert.deepEqual((await(await http('/api/operator/events','bob')).json()).events,[]);
  const {events}=await(await http('/api/operator/events')).json();
  assert.equal(events.length,saved.trace.length);assert.equal(events[0].action,'board-assembled');
  assert.ok(events.every(e=>e.trace===id&&e.site==='DE-01'&&!Object.hasOwn(e,'owner')&&!Object.hasOwn(e,'instanceId')));
});
test('pressure shift maps only evidenced relationships and never reveals a gate before its work',async()=>{
  const run=await workday('pressure','stars');
  const {nodes,edges}=studyConstellation(run,labels),by=new Map(nodes.map(n=>[n.id,n]));
  assert.equal(nodes.filter(n=>n.kind==='gate').length,4);
  assert.equal(nodes.filter(n=>n.kind==='agent').length,2);
  for(const item of run.board){
    const cap=by.get(item.capabilityId);assert.equal(run.trace[cap.step-1].capabilityId,item.capabilityId);
    if(item.owner){
      const gate=by.get('gate:'+item.capabilityId);
      assert.equal(run.trace[gate.step-1].kind,'review-pending');
      assert.ok(edges.some(e=>e.a===gate.id&&e.b==='person:'+item.owner));
    }
    for(const source of item.sources)assert.ok(by.has('source:'+source));
  }
  for(const e of edges)assert.ok(by.get(e.a).step<=e.step&&by.get(e.b).step<=e.step);
});
test('routine constellation has no specialist or human handoff',async()=>{
  const {nodes}=studyConstellation(await workday('routine','quiet'),labels);
  assert.equal(nodes.filter(n=>['agent','gate'].includes(n.kind)).length,0);
  assert.equal(nodes.filter(n=>n.kind==='person').length,5);
  assert.ok(nodes.some(n=>n.kind==='evidence'));
});
test('study estate adds reproducible, source-labelled portfolio references, not extra executions',async()=>{
  const {buildEstate}=require('../scripts/make-estate.cjs'),estate=require('../public/estate.json');
  assert.deepEqual(JSON.parse(JSON.stringify(await buildEstate())),estate);
  const run=require('../public/sample.json'),shift=studyConstellation(run,labels),wide=studyConstellation(run,labels,estate);
  const ids=new Set(wide.nodes.map(n=>n.id));
  assert.equal(ids.size,wide.nodes.length);
  assert.ok(wide.edges.every(e=>ids.has(e.a)&&ids.has(e.b)));
  assert.ok(!ids.has('estate:receipt:fixture-'+run.siteId),'Selected site must not also show a duplicate reference receipt');
  for(const s of estate.sites){
    if(s.id!==run.siteId)assert.ok(ids.has('estate:receipt:'+s.workflow));
    for(const c of estate.contracts)assert.ok(ids.has(`estate:${s.id}:scope:${c.id}`));
  }
  for(const kind of ['trace','agent','person','gate'])assert.deepEqual(wide.nodes.filter(n=>n.kind===kind),shift.nodes.filter(n=>n.kind===kind));
});
test('the live map shows an observed specialist and audit-memory spoke before the board arrives',()=>{
  const trace=[
    {kind:'plan-selected',seq:1,workflowId:'flight',siteId:'BE-01'},
    {kind:'role-opened',capabilityId:'ctis.prepare',seq:2,workflowId:'flight',siteId:'BE-01'}
  ];
  const g=studyConstellation({siteId:'BE-01',workflowId:'flight',trace,events:[],board:[]},labels);
  assert.ok(g.nodes.some(n=>n.id==='ctis.prepare'&&n.step===2));
  assert.ok(g.edges.some(e=>e.a==='control:trace'&&e.b==='trace:2'&&e.step===2));
  assert.ok(!g.nodes.some(n=>n.kind==='gate'));
});
test('operator stream is isolated, ordered and reconciles exactly to its final receipt; ordinary JSON remains available',async t=>{
  const {createServer}=require('../src/live-host.cjs');
  const server=createServer({config:{},check:async token=>token==='test-operator'?'operator':null});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(r=>server.close(r)));
  const url=`http://127.0.0.1:${server.address().port}/api/shift`;
  const headers={Accept:'application/x-ndjson',Authorization:'Bearer test-operator'};
  assert.equal((await fetch(url,{method:'POST',headers:{Accept:headers.Accept}})).status,401);
  const runs=await Promise.all(['pressure','routine'].map(async scenario=>{
    const resp=await fetch(url+'?scenario='+scenario,{method:'POST',headers});
    assert.match(resp.headers.get('Content-Type'),/ndjson/);
    const lines=(await resp.text()).trim().split('\n').map(l=>JSON.parse(l)),receipt=lines.pop(),events=lines.map(l=>l.value);
    assert.equal(receipt.type,'receipt');assert.deepEqual(events,receipt.value.trace);assert.ok(lines.every(l=>l.type==='event'));
    assert.ok(events.every((e,i)=>e.workflowId===receipt.value.workflowId&&e.seq===i+1));
    assert.equal(events[0].kind,'shift-started');assert.equal(events.at(-1).kind,'board-assembled');return events;
  }));
  assert.notEqual(runs[0][0].workflowId,runs[1][0].workflowId);
  assert.equal(runs[0].filter(e=>e.kind==='review-pending').length,4);
  assert.equal(runs[1].filter(e=>e.kind==='role-opened').length,0);
  assert.equal((await(await fetch(url+'?scenario=missing',{method:'POST',headers:{Authorization:headers.Authorization}})).json()).trace.some(e=>e.kind==='missing-signal'),true);
});
