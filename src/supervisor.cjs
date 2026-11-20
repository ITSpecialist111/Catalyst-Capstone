'use strict';
const {createHash} = require('node:crypto');
const {performance} = require('node:perf_hooks');
const {createCore} = require('../core/vendor/flux-runtime');
const manifest = require('../core/domain/manifest.json');
const packs = require('../core/domain/packs.json');
const records = require('../operator/records.json');
const sites = require('../operator/sites.json');

const tenantId = 'synthetic-sponsor', scopeId = 'protocol-7.site-be-01';
const policyRevision = 'ops-showcase.1';
const workcards=require('../operator/workcards.json');
const fields=Object.fromEntries(Object.entries(workcards).map(([id,card])=>[id,card.field]));
function scenario(name) {
  if (!Object.hasOwn(records,name)) throw new Error('Unrecognised site event stream');
  return records[name];
}
function choose(facts) {
  for (const k of Object.values(fields).filter(k=>k!=='document'))
    if (![true,false,null].includes(facts[k])) throw new Error(`Missing or invalid event: ${k}`);
  return Object.keys(fields).filter(k=>k==='startup.check'||facts[fields[k]]===true);
}
function siteScope(siteId) {
  if (!Object.hasOwn(sites,siteId)) throw new Error('Unknown site');
  return `protocol-7.site-${siteId.toLowerCase()}`;
}
function bindings(name,siteId='BE-01',observe=()=>{},boundary=async()=>{}) {
  const facts = scenario(name), selected = choose(facts);
  const expectedScope=siteScope(siteId);
  async function execute({capabilityId,tenantId:tenant,scopeId:scope}) {
    if (tenant !== tenantId || scope !== expectedScope || !selected.includes(capabilityId)) throw new Error('Scope or event denied');
    observe('scope-verified',capabilityId);
    const card=workcards[capabilityId],knowledgeRef=`operator/workcards.json#/${capabilityId}`;
    const sourceRef=`operator/records.json#/${name}/${card.field}`;
    observe('resources-attached',capabilityId,{tool:card.tool,knowledge:card.knowledge,knowledgeRef,connector:'synthetic-site'});
    try {
      await boundary();
      const value=facts[card.field];
      if(value===undefined||(!card.clear&&value!==true))throw new Error('Assigned operation lacks its expected signal');
      observe('source-read',capabilityId,{tool:card.tool,sourceRef});
      return {summary:card.clear&&!value?card.clear:card.finding,sources:[sourceRef,knowledgeRef]};
    } finally {observe('resources-released',capabilityId);}
  }
  return {'synthetic-site': {capabilityIds:selected,execute,async openSpecialist({capabilityId,role}){
    observe('role-opened',capabilityId,{instanceId:role.id,purpose:role.purpose});
    try {await boundary();}catch(e){observe('role-released',capabilityId,{instanceId:role.id});throw e;}
    return {execute,close(){observe('role-released',capabilityId,{instanceId:role.id});}};
  }}};
}
const hash = data => createHash('sha256').update(JSON.stringify(data)).digest('hex');
async function workday(name, workflowId, createdAt = Date.now(),siteId='BE-01',onTrace,operatorAuthorized=false,boundary=async()=>{}) {
  const start = performance.now(), facts = scenario(name), chosen = choose(facts);
  const scopeId=siteScope(siteId);
  const trace=[];
  function observe(kind,capabilityId,detail={}){
    const row={seq:trace.length+1,workflowId,siteId,elapsedMs:+(performance.now()-start).toFixed(3),kind,...(capabilityId?{capabilityId}:{}),...detail};
    trace.push(row);if(onTrace)onTrace(row);
  }
  observe('shift-started');
  if(operatorAuthorized)observe('operator-authorized');
  const core = createCore({manifest,packs,bindings:bindings(name,siteId,observe,boundary),tenantId,scopeId});
  const allowed=new Map(core.discover('workday').map(c=>[c.id,c]));
  if(chosen.some(k=>!allowed.has(k)))throw new Error('Shift plan contains an unbound capability');
  observe('plan-selected');
  for(const id of chosen){
    const {reason,tool,knowledge}=workcards[id];
    observe('work-assigned',id,{reason,tool,knowledge,connector:allowed.get(id).connection});
  }
  await boundary();
  const holds = Object.entries(facts).filter(([k,v])=> k!=='document' && v===null).map(([field])=>`Missing ${field} signal: do not infer; route to the study lead.`);
  const board=[],events=[];let runtimeVersion;
  for(const id of chosen){
    const result=await core.run('workday',{workflowId,scopeId,tenantId},[id]);
    runtimeVersion=result.runtimeVersion;
    events.push(...result.events);
    const [{capabilityId,summary,sources}]=result.findings;
    const {level:autonomy,owner} = workcards[capabilityId], needsHuman = owner && (capabilityId!=='startup.check'||Boolean(facts.document));
    const state = needsHuman ? 'awaiting-human' : capabilityId==='monitoring.schedule' ? 'scheduled-locally' : 'checked';
    const item = {workflowId,tenantId,scopeId,capabilityId,autonomy,state,owner:needsHuman?owner:null,summary,sources,policyRevision};
    board.push({...item,actionDigest:hash(item)});
    observe('evidence-bound',capabilityId);
    if(needsHuman)observe('review-pending',capabilityId,{owner});
    await boundary();
  }
  if(holds.length)observe('missing-signal');
  const ledger={modelCalls:0,inputTokens:0,outputTokens:0,inferenceUsd:0,durationMs:+(performance.now()-start).toFixed(3),
    tasks:board.length,temporaryRoles:events.filter(e=>e.kind==='specialist-created').length,
    basis:'Deterministic bindings; no model client in this process. Excludes compute, storage and people.'};
  observe('usage-counted');observe('board-assembled');
  return {version:1,workflowId,scenario:name,siteId,scopeId,createdAt,expiresAt:createdAt+15*60*1000,
    provenance:'synthetic-local',runtimeVersion,events,board,holds,trace,
    ledger};
}
module.exports = {workday,bindings,tenantId,scopeId,hash};
