'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {shiftHarness}=require('../src/shift-harness.cjs');
const {workday}=require('../src/supervisor.cjs');
const {studyConstellation}=require('../public/constellation.js');
const labels=Object.fromEntries(require('../core/domain/packs.json')[0].capabilities.map(c=>[c.id,[c.id,c.kind==='specialist'?'Specialist':'Tool']]));
function viewer(){
  const res=new EventEmitter();res.rows=[];res.writeHead=()=>{};res.flushHeaders=()=>{};
  res.write=s=>res.rows.push(JSON.parse(s));res.done=new Promise(resolve=>{res.end=resolve;});return res;
}
test('one kickoff runs independently, reconnects to the same trace and expires without exposing another operator’s run',async()=>{
  let release,started,clock=0,executions=0;
  const hold=new Promise(r=>{release=r;}),first=new Promise(r=>{started=r;});
  const h=shiftHarness(async(s,id,site,emit)=>{
    executions++;emit({seq:1,workflowId:id});started();await hold;emit({seq:2,workflowId:id});return {workflowId:id};
  },{now:()=>clock});
  const id=h.start('one','routine','BE-01');
  await first;
  assert.equal(h.start('one','routine','BE-01'),null);
  assert.equal(h.stream('two',id,viewer()),404);
  const a=viewer();assert.equal(h.stream('one',id,a),200);assert.equal(a.rows.length,1);a.emit('close');
  release();await new Promise(r=>setImmediate(r));
  const b=viewer();assert.equal(h.stream('one',id,b),200);await b.done;
  assert.deepEqual(b.rows.map(x=>x.type),['event','event','receipt']);assert.equal(executions,1);
  clock=900001;assert.equal(h.stream('one',id,viewer()),404);
});
test('each delegated task has an observed tool, knowledge, release and cited handoff, even before the board arrives',async()=>{
  const run=await workday('pressure','watch'),k='ctis.prepare';
  const path=run.trace.filter(e=>e.capabilityId===k);
  assert.deepEqual(path.map(e=>e.kind),['work-assigned','role-opened','scope-verified','resources-attached','source-read','resources-released','role-released','evidence-bound','review-pending']);
  assert.equal(path[1].instanceId,path[6].instanceId);
  const bound=path[3],source=path[4],finding=run.board.find(row=>row.capabilityId===k);
  assert.deepEqual(finding.sources,[source.sourceRef,bound.knowledgeRef]);
  const partial={...run,trace:run.trace.slice(0,bound.seq),board:[],events:[]};
  const graph=studyConstellation(partial,labels);
  for(const kind of ['instrument','knowledge','connector'])assert.ok(graph.edges.some(e=>e.a===k&&e.b===`binding:${k}:${kind}`));
  assert.ok(!graph.nodes.some(n=>n.id==='gate:'+k));
  const routine=await workday('routine','quiet');assert.ok(!routine.trace.some(e=>e.kind==='role-opened'));
});
