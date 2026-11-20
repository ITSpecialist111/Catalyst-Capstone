'use strict';
const fs=require('node:fs'), path=require('node:path');
const {randomUUID}=require('node:crypto');
const {workday}=require('./supervisor.cjs');
const {estimate}=require('./economics.cjs');
const {shiftReport}=require('../public/shift-report.js');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const labels={'startup.check':'Site start-up','recruitment.review':'Recruitment support','monitoring.schedule':'Risk-based monitoring','query.route':'Data query resolution','ctis.prepare':'CTIS preparation'};

function render(r){
  const pending=r.board.filter(x=>x.state==='awaiting-human').length;
  const title=pending?`${pending} decisions stay with people.`:'Routine checks need no specialist.';
  const subtitle=`${r.board.length} work items · ${r.ledger.temporaryRoles} temporary roles · ${r.ledger.modelCalls} model calls.`;
  const markdown=shiftReport(r);
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><script>(()=>{const p=new URLSearchParams(location.search).get("scoutTheme");document.documentElement.dataset.theme=p||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")})();</script>
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Catalyst | Study operations</title><style>
:root{color-scheme:light;--cp-bg:#f7f4ef;--cp-surface:#fff;--cp-text:#242424;--cp-text-muted:#5c5c5c;--cp-accent:#b11f4b;--cp-border:#dedede}html[data-theme=dark]{color-scheme:dark;--cp-bg:#3d3b3a;--cp-surface:#292929;--cp-text:#dedede;--cp-text-muted:#b0b0b0;--cp-accent:#fd8ea1;--cp-border:#474747}
*{box-sizing:border-box}body{margin:0;background:var(--cp-bg);color:var(--cp-text);font:16px/1.5 "Segoe UI",Aptos,Calibri,sans-serif}main{max-width:1080px;margin:auto;padding:40px 24px}header{border-bottom:3px solid var(--cp-accent);padding-bottom:18px}h1{font-size:clamp(2rem,4vw,3.8rem);line-height:1.04;margin:16px 0}h2{font-size:1.25rem}small,footer{color:var(--cp-text-muted)}.label{color:var(--cp-accent);letter-spacing:.1em;font-weight:700}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin:20px 0}article,details{padding:18px;background:var(--cp-surface);border:1px solid var(--cp-border);border-radius:10px}summary{cursor:pointer;font-weight:600}li{margin:5px 0}code{overflow-wrap:anywhere}</style></head>
<body><main><header><span class="label">CATALYST / STUDY OPERATIONS</span><h1>${title}</h1><p>${subtitle}</p><small>Site ${escape(r.siteId)} · synthetic workday · ${escape(r.scenario)} · local receipt, not a live site connection</small></header>
<section class="grid">${r.board.map(x=>`<article><span class="label">${x.autonomy} / ${escape(x.state)}</span><h2>${labels[x.capabilityId]}</h2><p>${escape(x.summary)}</p><p><strong>Owner:</strong> ${escape(x.owner??'Study supervisor')}</p><small>Evidence: ${escape(x.sources[0])}</small></article>`).join('')}</section>
${r.holds.map(h=>`<p><b>Hold:</b> ${escape(h)}</p>`).join('')}
<details><summary>Why these roles appeared</summary><ol>${r.events.map(e=>`<li>${escape(e.kind)} · ${escape(e.capabilityId)}</li>`).join('')}</ol></details>
<details><summary>Measured economics and routing comparison</summary><p>${r.ledger.durationMs} ms of local processing. ${r.ledger.inputTokens+r.ledger.outputTokens} tokens. USD 0 inference, not total cost. No model was required for these checks.</p><p>Separate synthetic what-if for drafting: ${escape(r.routing.selected??'abstain')}. Profile quality and tariffs are illustrative, not measured.</p></details>
<footer><p>Workflow <code>${escape(r.workflowId)}</code>. Human gates shown at the time of this receipt. No outreach, EDC update or CTIS submission.</p></footer></main></body></html>`;
  return {markdown,html};
}
async function showcase(name,root=path.join(__dirname,'..','receipts'),siteId='BE-01'){
  const run=await workday(name,'shift-'+randomUUID(),Date.now(),siteId);
  run.routing=estimate({minimumPassRate:.9,budgetUsd:.025,inputTokens:1500,outputTokens:300});
  const dir=path.join(root,run.workflowId); fs.mkdirSync(root,{recursive:true});fs.mkdirSync(dir);
  const {markdown,html}=render(run);
  for(const [file,data] of Object.entries({'receipt.json':JSON.stringify(run,null,2),'brief.md':markdown,'mission-control.html':html}))
    fs.writeFileSync(path.join(dir,file),data,{flag:'wx'});
  return {dir,run};
}
if(require.main===module) showcase(process.argv[2]??'pressure').then(({dir,run})=>{
  console.log(`Catalyst | ${run.scenario}: ${run.board.length} tasks; ${run.ledger.temporaryRoles} specialists; ${run.ledger.modelCalls} model calls.`);
  console.log(path.join(dir,'mission-control.html'));
}).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={showcase};
