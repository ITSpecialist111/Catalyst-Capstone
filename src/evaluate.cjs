'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {randomUUID}=require('node:crypto');
const {workday}=require('./supervisor.cjs');

async function evaluate(){
  const expected={routine:[1,0,0,0],pressure:[5,2,4,0],missing:[2,0,2,1]},metrics={};
  for(const [name,target] of Object.entries(expected)){
    const ms=[];let passed=0;
    for(let i=0;i<20;i++){
      const r=await workday(name,'eval-'+randomUUID());
      const observed=[r.board.length,r.ledger.temporaryRoles,r.board.filter(x=>x.state==='awaiting-human').length,r.holds.length];
      assert.deepEqual(observed,target);assert.equal(r.ledger.modelCalls,0);
      assert.ok(r.board.every(row=>row.sources.length>0));ms.push(r.ledger.durationMs);passed++;
    }
    ms.sort((a,b)=>a-b);
    metrics[name]={passed,attempts:20,p50Ms:ms[9],p95Ms:ms[18],specialists:target[1],humanGates:target[2]};
  }
  const dir=path.join(__dirname,'..','receipts','eval-'+randomUUID());fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'metrics.json'),JSON.stringify(metrics,null,2),{flag:'wx'});
  const report='# Catalyst local evaluation\n\nThree synthetic cases repeated twenty times each. These are repeatability checks, not 60 independent clinical cases or a model-quality evaluation. Latencies cover the local supervisor only. No model or site-system calls. Inference cost per simulated workday: USD 0; infrastructure and staff are excluded.\n\n| Scenario | Passed | Roles | Human gates | p50 ms | p95 ms |\n|---|---:|---:|---:|---:|---:|\n'+Object.entries(metrics).map(([k,v])=>`| ${k} | ${v.passed}/${v.attempts} | ${v.specialists} | ${v.humanGates} | ${v.p50Ms} | ${v.p95Ms} |`).join('\n')+'\n';
  fs.writeFileSync(path.join(dir,'results.md'),report,{flag:'wx'});console.log(report,path.join(dir,'results.md'));
}
evaluate().catch(e=>{console.error(e.message);process.exitCode=1;});
