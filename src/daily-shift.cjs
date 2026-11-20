'use strict';
const {randomUUID}=require('node:crypto');
const {configuredRecords,ownerTag}=require('./workspace-records.cjs');
const {settings}=require('./live-host.cjs');
const {workday}=require('./supervisor.cjs');
const sites=require('../operator/sites.json');

async function dailyShift(env,records,now=Date.now(),execute=workday){
  const config=settings(env),site=env.CATALYST_DAILY_SITE,owner=env.CATALYST_DAILY_OWNER;
  if(!records||env.CATALYST_DAILY_MODE!=='synthetic-only'||!config.operators.has(owner)||!Object.hasOwn(sites,site))
    throw Error('A durable archive, specific allowed operator and synthetic site are required');
  const tag=ownerTag(config,owner),day=new Date(now).toISOString().slice(0,10);
  const slot=records.reserveScheduled(tag,site,day,'shift-'+randomUUID());
  if(!slot.reserved)return {state:'already-reserved',day,site,workflowId:slot.workflowId};
  // An ambiguous failure consumes the slot. Never redrive external effects on restart.
  const r=await execute(sites[site].scenario,slot.workflowId,now,site);
  r.provenance='synthetic-site-fixtures';r.executionMode='scheduled-job';r.revision=env.CONTAINER_APP_REVISION||env.CONTAINER_APP_JOB_NAME||'job';
  records.save(tag,r);
  return {state:'archived',day,site,workflowId:r.workflowId,tasks:r.board.length,submitted:false};
}
if(require.main===module)(async()=>{
  const records=configuredRecords(process.env);
  try{console.log(JSON.stringify(await dailyShift(process.env,records)));}finally{records?.close();}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
module.exports={dailyShift};
