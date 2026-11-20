'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {generateKeyPairSync,sign}=require('node:crypto');
const {workday,tenantId,scopeId,bindings}=require('../src/supervisor.cjs');
const {createCore}=require('../core/vendor/flux-runtime');
const {challenge,recordDecision,resume}=require('../src/review.cjs');
const {portfolio}=require('../src/portfolio.cjs');
const {estimate}=require('../src/economics.cjs');
const {showcase}=require('../src/showcase.cjs');
const {shiftReport}=require('../public/shift-report.js');
function temp(t){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'capstone-v3-test-'));t.after(()=>fs.rmSync(dir,{recursive:true}));return dir;}
test('workload drives allocation, source references resolve, release and held decisions survive in the receipt',async t=>{
  const {dir,run}=await showcase('pressure',temp(t));
  assert.equal(run.board.length,5);assert.equal(run.ledger.temporaryRoles,2);
  assert.equal(run.events.filter(x=>x.kind==='specialist-released').length,2);
  assert.equal(run.board.filter(x=>x.state==='awaiting-human').length,4);
  assert.equal(run.board.find(x=>x.capabilityId==='monitoring.schedule').state,'scheduled-locally');
  for(const item of run.board){const [f,k]=item.sources[0].split('#/');const [s,v]=k.split('/');
    assert.ok(Object.hasOwn(require(path.join(__dirname,'..',f))[s],v));}
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'receipt.json'))).workflowId,run.workflowId);
  assert.match(fs.readFileSync(path.join(dir,'mission-control.html'),'utf8'),/4 decisions stay/);
  assert.equal((await workday('routine','b')).ledger.temporaryRoles,0);
  assert.match((await workday('missing','c')).holds[0],/do not infer/);
});
test('no external sends, trial record updates or cross-site capability invocations',async()=>{
  const core=createCore({manifest:require('../core/domain/manifest.json'),packs:require('../core/domain/packs.json'),bindings:bindings('pressure'),tenantId,scopeId});
  const ctx={tenantId,scopeId,workflowId:'reject'};
  for (const id of ['patient.contact','ctis.submit','edc.write']) await assert.rejects(core.run('workday',ctx,[id]),/denied/);
  await assert.rejects(core.run('workday',{...ctx,scopeId:'other-site'}),/denied/);
});
test('day-end report preserves scope, actual bindings, missing signals and sample provenance',async()=>{
  for(const [scenario,coverage,pending] of [['pressure','5/5',4],['routine','1/1',0],['missing','2/2',2]]){
    const r=await workday(scenario,'report-test',0,'DE-01');
    const text=shiftReport(r);
    assert.ok(text.includes(`Local shift · synthetic site DE-01 · ${scenario}`));
    assert.ok(text.includes(`Evidence coverage: ${coverage}`));assert.ok(text.includes(`${pending} pending human decisions`));
    for (const hold of r.holds) assert.ok(text.includes(hold));
    assert.ok(text.includes('Tool: Read document status'));
    r.board[0].sources=[];assert.match(shiftReport(r),/incomplete citation chain/);
    r.trace[0].siteId='NL-01';assert.throws(()=>shiftReport(r),/site-correlated/);
  }
  const sample=shiftReport(require('../public/sample.json'));
  assert.match(sample,/Public sample/);assert.match(sample,/Evidence coverage: 5\/5/);
});
test('sponsor review binds one draft, one role, one scope and one decision; it cannot submit',async t=>{
  const dir=temp(t),now=Date.now(),run=await workday('pressure','gate',now);
  const item=run.board.find(i=>i.capabilityId==='ctis.prepare');
  // Test fixtures only; the application does not mint human keys or decisions.
  const {publicKey,privateKey}=generateKeyPairSync('ed25519'),decision='accept-draft';
  const roster={alice:{publicKey,role:'sponsor-signatory',scopeId}};
  const envelope={reviewer:'alice',decision,signature:sign(null,Buffer.from(challenge(run,item,decision)),privateKey).toString('base64')};
  const check=(r=run,i=item,e=envelope,allow=roster,n=now)=>recordDecision(dir,r,i,e,allow,n);
  assert.throws(()=>check(run,item,envelope,{}),/not registered/);
  assert.throws(()=>check(run,item,envelope,{alice:{...roster.alice,role:'site-lead'}}),/denied/);
  assert.throws(()=>check(run,{...item,summary:'changed'}),/challenge/);
  assert.throws(()=>check(run,item,{...envelope,decision:'return-draft'}),/signature/);
  assert.throws(()=>check(run,item,envelope,roster,run.expiresAt),/expired/);
  assert.equal(check().submitted,false);assert.throws(()=>check(),/EEXIST/);
  assert.equal(resume(dir,run,roster).find(x=>x.capability==='ctis.prepare').state,'draft-reviewed');
  const file=path.join(dir,`${item.actionDigest}.decision.json`),saved=JSON.parse(fs.readFileSync(file,'utf8'));
  saved.challenge.decision='return-draft';fs.writeFileSync(file,JSON.stringify(saved));
  assert.throws(()=>resume(dir,run,roster),/verify/);
});
test('study portfolio covers all five case countries without pooling site evidence or inventing missing signals',async t=>{
  const {out,rows}=await portfolio(temp(t));
  assert.equal(rows.length,5);assert.equal(rows.find(r=>r.site==='DE-01').holds,1);
  const scopes=new Set(rows.map(r=>JSON.parse(fs.readFileSync(path.join(path.dirname(out),r.receipt))).scopeId));
  assert.equal(scopes.size,5);
  assert.match(fs.readFileSync(out,'utf8'),/Netherlands/);
});
test('offline routing varies with quality and budget; abstention does not call a model',()=>{
  const a={inputTokens:1500,outputTokens:300,budgetUsd:.025};
  assert.equal(estimate({...a,minimumPassRate:.8}).selected,'compact');
  assert.equal(estimate({...a,minimumPassRate:.9}).selected,'review');
  assert.equal(estimate({...a,minimumPassRate:.9,budgetUsd:0}).selected,null);
});
