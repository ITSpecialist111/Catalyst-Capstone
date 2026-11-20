'use strict';
const fs=require('node:fs'),path=require('node:path');
const sites=require('../operator/sites.json');
const {workday}=require('../src/supervisor.cjs');
const {packs,manifest}=require('../capstone.blueprint.json').fluxCore;

async function buildEstate(){
  const contracts=packs.flatMap(p=>p.capabilities).filter(c=>manifest.missions.workday.includes(c.id));
  const portfolio=[];
  for(const [id,{country,scenario}] of Object.entries(sites)){
    const r=await workday(scenario,`fixture-${id}`,0,id);
    portfolio.push({id,country,scenario,workflow:r.workflowId,
      signals:Object.keys(require('../operator/records.json')[scenario]),
      work:r.board.map(({capabilityId,state,owner,sources,summary})=>({capabilityId,state,owner,sources,summary})),
      holds:r.holds,checkpoints:r.trace.map(({seq,kind,capabilityId})=>({seq,kind,...(capabilityId?{capabilityId}:{})}))});
  }
  return {version:1,source:'offline-synthetic-site-fixtures',contracts,sites:portfolio};
}
if(require.main===module)buildEstate().then(d=>fs.writeFileSync(path.resolve(__dirname,'..','public','estate.json'),JSON.stringify(d,null,2)+'\n'))
  .catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={buildEstate};
