'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {workday}=require('./src/supervisor.cjs');
const {configuredRecords}=require('./src/workspace-records.cjs');
const {shiftReport}=require('./public/shift-report.js');
const sha=s=>createHash('sha256').update(s).digest('hex');
async function main(){
  const {CATALYST_PROBE_ID:id,CATALYST_PROBE_PHASE:phase,CATALYST_RECORDS_DIR:dir}=process.env;
  assert.match(id,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
  assert.ok(['write','read'].includes(phase));
  const records=configuredRecords(process.env),owner=sha(`archive-acceptance:${id}`),workflow=`shift-${id}`;
  assert.ok(records,'A private mounted archive is required');
  try{
    const witness=path.join(dir,`acceptance-${id}.json`);
    if(phase==='write'){
      const r=await workday('pressure',workflow,Date.now(),'BE-01');
      Object.assign(r,{executionMode:'archive-acceptance',provenance:'synthetic-site-fixtures',revision:'private-worker'});
      records.save(owner,r);
      fs.writeFileSync(witness,JSON.stringify({receipt:sha(JSON.stringify(r)),report:sha(shiftReport(r))}),{flag:'wx',mode:0o600});
    }
    const expected=JSON.parse(fs.readFileSync(witness,'utf8'));
    const {receipt,reviews}=records.open(owner,'BE-01',workflow,false);
    assert.equal(sha(JSON.stringify(receipt)),expected.receipt);
    assert.equal(sha(records.open(owner,'BE-01',workflow,true)),expected.report);
    assert.equal(receipt.workflowId,workflow);
    assert.equal(receipt.board.length,5);
    assert.equal(receipt.ledger.temporaryRoles,2);
    assert.equal(reviews.filter(r=>r.state==='awaiting-human'&&!r.submitted).length,4);
    assert.equal(records.list(owner,'NL-01').records.length,0);
    assert.equal(records.list(sha('other:'+id),'BE-01').records.length,0);
    console.log(JSON.stringify({event:'private-archive-proof',phase,workflow,receiptSha:expected.receipt,reportSha:expected.report}));
  }finally{records.close();}
}
main().catch(e=>{console.error('archive-proof-failed',e.code||e.name,e.message);process.exitCode=1;});
