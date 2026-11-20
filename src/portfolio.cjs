'use strict';
const fs=require('node:fs'),path=require('node:path');
const {randomUUID}=require('node:crypto');
const {showcase}=require('./showcase.cjs');
const sites=require('../operator/sites.json');
async function portfolio(root=path.join(__dirname,'..','receipts')){
  const id='study-'+randomUUID(),dir=path.join(root,id);
  fs.mkdirSync(dir,{recursive:true});
  const rows=[];
  for(const [siteId,site] of Object.entries(sites)){
    const {dir:siteDir,run}=await showcase(site.scenario,dir,siteId);
    rows.push({site:siteId,country:site.country,items:run.board.length,roles:run.ledger.temporaryRoles,
      holds:run.holds.length,human:run.board.filter(x=>x.state==='awaiting-human').length,
      receipt:`${path.basename(siteDir)}/receipt.json`,brief:`${path.basename(siteDir)}/brief.md`});
  }
  const out=path.join(dir,'study-brief.md');
  fs.writeFileSync(out,'# Study supervisor | Protocol 7\n\nFive synthetic EU sites. Site evidence stays in separate receipts; this is the sponsor operations view, not patient or blinded data.\n\n| Site | Work items | Flux roles | Human gates | Missing signals |\n|---|---:|---:|---:|---:|\n'+rows.map(r=>`| [${r.country} / ${r.site}](${r.brief}) | ${r.items} | ${r.roles} | ${r.human} | ${r.holds} |`).join('\n')+'\n',{flag:'wx'});
  return {out,rows};
}
if(require.main===module) portfolio().then(r=>console.log(r.out)).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={portfolio};
