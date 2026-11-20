'use strict';
// Example profiles for panel what-ifs, not deployment names, tariffs, observed accuracy or live telemetry.
const catalogue=Object.freeze([
  {id:'compact',passRate:.83,inputRate:.5,outputRate:2},
  {id:'review',passRate:.95,inputRate:2,outputRate:8}
]);
function estimate({minimumPassRate,budgetUsd,inputTokens,outputTokens}){
  if (![minimumPassRate,budgetUsd,inputTokens,outputTokens].every(Number.isFinite) ||
    minimumPassRate<0||minimumPassRate>1||budgetUsd<0||
    ![inputTokens,outputTokens].every(n=>Number.isSafeInteger(n)&&n>=0)) throw new Error('Invalid routing limits');
  const eligible=catalogue.map(p=>{
    const estimatedUsd=(inputTokens*p.inputRate+outputTokens*p.outputRate)/1e6;
    return {...p,estimatedUsd,costPerPass:estimatedUsd/p.passRate};
  }).filter(p=>p.passRate>=minimumPassRate&&p.estimatedUsd<=budgetUsd)
  .sort((a,b)=>a.costPerPass-b.costPerPass||a.id.localeCompare(b.id));
  return {basis:'illustrative offline comparison, not incurred',selected:eligible[0]?.id??null,eligible};
}
module.exports={estimate};
