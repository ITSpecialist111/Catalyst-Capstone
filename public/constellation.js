'use strict';
const studyPeople={
  'site-lead':{name:'Elise Martin',initials:'EM',role:'Site lead',team:'Site operations',cap:'startup.check',mandate:'Resolve site activation blockers with the study team.',boundary:'Owns the document follow-up. Catalyst cannot activate the site.'},
  'site-clinician':{name:'Nora Vidal',initials:'NV',role:'Site clinician',team:'Site clinical team',cap:'recruitment.review',mandate:'Review aggregate recruitment signals with site staff.',boundary:'Eligibility and participant contact are outside this showcase.'},
  'monitoring-lead':{name:'Lena Fischer',initials:'LF',role:'Monitoring lead',team:'Clinical monitoring',cap:'monitoring.schedule',mandate:'Oversee remote reviews and triage site monitoring signals.',boundary:'A reversible task on the local board is not an external visit booking.'},
  'data-manager':{name:'Alex Nowak',initials:'AN',role:'Data manager',team:'Study data management',cap:'query.route',mandate:'Review administrative queries and coordinate source clarification.',boundary:'The draft does not change the EDC record.'},
  'sponsor-signatory':{name:'Sam De Wit',initials:'SW',role:'Sponsor signatory',team:'Sponsor regulatory operations',cap:'ctis.prepare',mandate:'Review the amendment cover checklist before any sponsor decision.',boundary:'Preparation is not a signature, approval or CTIS submission.'}
};
const studyControls={
  access:['Operator access','security','Configured · the hosted shift endpoint requires a scoped Diamond token and an allowed operator. A public preview does not exercise sign-in.'],
  planning:['Shift planner','planning','Configured · selects an allowed subset from site signals.'],
  scope:['Scope & grants','security','Configured · the adapter checks tenant, site scope and capability before returning a finding.'],
  binding:['Fixture connection','security','Configured · reads operator-owned synthetic records. No EHR or EDC connection.'],
  boundary:['Human decision policy','governance','Configured · draft handoffs remain pending. A profile card cannot sign a decision.'],
  digest:['Action digest','governance','Configured · binds the proposed board item to its content. A digest is not a human signature.'],
  receipt:['Shift receipt','observability','Configured · correlates findings and lifecycle events to this workflow.'],
  trace:['Audit memory','observability','Ordered checkpoints attached to this shift receipt, not persistent tenant-wide memory. Select this hub to trace its evidence spokes.'],
  ledger:['Flux Ledger','observability','Configured · counts model calls, tokens and local processing duration for this run.']
};
const milestones={
  'shift-started':['planning','Shift started'],'plan-selected':['planning','Capabilities selected'],'work-assigned':['planning','Work assigned'],
  'resources-attached':['binding','Tool and knowledge attached'],'resources-released':['binding','Task bindings released'],
  'scope-verified':['scope','Scope & grant checked'],'source-read':['binding','Fixture read'],
  'role-opened':['planning','Specialist opened'],'role-released':['planning','Specialist released'],
  'evidence-bound':['digest','Finding bound to evidence'],'review-pending':['boundary','Human review pending'],
  'operator-authorized':['access','Operator admitted'],'usage-counted':['ledger','Usage counted'],
  'missing-signal':['boundary','Missing signal held'],'board-assembled':['receipt','Work board assembled']
};
// Positions are assigned by the whole receipt, not the current replay frame or filter.
function studyConstellation(run, labels,estate) {
  const nodes=[], edges=[], ids=new Set(), links=new Set();
  function add(id,title,kind,detail,step,band,sector) {
    if (!ids.has(id)) {nodes.push({id,title,kind,detail,step,band,sector});ids.add(id);}
    return id;
  }
  function link(a,b,step,tone) {
    const key=JSON.stringify([a,b]);
    if (!links.has(key)) {edges.push({a,b,step,tone});links.add(key);}
  }
  add('core','Catalyst','core','Study supervisor · allocates scoped capabilities; clinical and sponsor decisions stay with people.',0,0,0);
  const groups=['Capabilities','Work','Governance','People','Evidence','Site','Security','Observability','Planning'];
  const hubs=groups.map((g,i)=>add('hub:'+i,g,'hub',`${g} in ${run.estateOnly?'the configured study estate':'this shift'} · select an outer star for its source or handoff.`,0,112,i));
  hubs.forEach(h=>link('core',h,0,'hub'));
  for(const [role,p] of Object.entries(studyPeople)){
    const who=add('person:'+role,p.name,'person',p.mandate,0,365,3);
    link(hubs[3],who,0,'person');
  }
  const site=run.estateOnly?null:add('site:'+run.siteId,run.siteId,'site','Synthetic trial site in this receipt. No participant-level records.',0,275,5);
  if(site)link(hubs[5],site,0,'site');
  const trace=run.trace||[];
  const first=(k,kinds,fallback)=>trace.find(e=>e.capabilityId===k&&kinds.includes(e.kind))?.seq??fallback;
  for (const item of run.board) {
    const k=item.capabilityId, i=run.events.findIndex(e=>e.capabilityId===k);
    if(i===-1)continue;
    const step=first(k,['role-opened','scope-verified'],i+1), [title,type]=labels[k], kind=type==='Specialist'?'agent':'tool';
    const cap=add(k,title,kind,item.summary,step,230,0);
    const task=add('work:'+k,title+' work','work',`${item.state.replaceAll('-',' ')} · ${item.summary}`,step,230,1);
    link(hubs[0],cap,step,kind);link(hubs[1],task,step,'work');link(cap,task,step,'work');link(task,site,step,'site');
    for (const source of item.sources) {
      const read=first(k,[source.startsWith('operator/workcards.json#/')?'resources-attached':'source-read'],step);
      const doc=add('source:'+source,source.split('/').pop(),'evidence',`Source reference: ${source}`,read,365,4);
      link(hubs[4],doc,read,'evidence');link(task,doc,read,'evidence');
    }
    if(item.state==='awaiting-human'&&item.owner){
      const hold=first(k,['review-pending'],step);
      const gate=add('gate:'+k,title+' gate','gate',`${item.autonomy} · awaiting ${item.owner.replaceAll('-',' ')}. No decision has been recorded.`,hold,230,2);
      link(hubs[2],gate,hold,'gate');link(task,gate,hold,'gate');link(gate,'person:'+item.owner,hold,'gate');
    }
  }
    for(const [role,p] of Object.entries(studyPeople)){
      const cap=nodes.find(n=>n.id===p.cap);
      if(cap)link(cap.id,'person:'+role,cap.step,'person');
    }
    for(const [id,[title,kind,detail]] of Object.entries(studyControls)){
      const sector={security:6,observability:7,planning:8,governance:2}[kind];
      const control=add('control:'+id,title,kind,detail,0,300,sector);
      link(hubs[sector],control,0,kind);
    }
    for(const e of run.trace||[]){
      const milestone=milestones[e.kind];if(!milestone)continue;
      const [control,title]=milestone,category=studyControls[control][1];
      const step=e.seq;
      const sector={security:6,observability:7,planning:8,governance:2}[category];
      const event=add('trace:'+e.seq,`${e.seq} · ${title}`,'trace',
        `${run.sample?'Sample event':'Observed event'} ${e.seq} · ${e.workflowId} · ${e.siteId}${e.capabilityId?' · '+e.capabilityId:''}${Number.isFinite(e.elapsedMs)?` · +${e.elapsedMs} ms`:''}.`,step,395,sector);
      link('control:'+control,event,step,category);
      link('control:trace',event,step,'observability');
      if(e.capabilityId){
        const k=e.capabilityId;
        if(e.kind==='work-assigned'){
          const objective=add('assignment:'+k,labels[k][0]+' assignment','assignment',e.reason,step,180,8);
          link('core',objective,step,'planning');
        }
        if(!ids.has(k)&&labels[k]&&['role-opened','scope-verified'].includes(e.kind)){
          add(k,labels[k][0],labels[k][1]==='Specialist'?'agent':'tool','Observed in the incoming run. Await the receipt for the final finding.',step,230,0);
          link(hubs[0],k,step,'hub');
          const role=Object.keys(studyPeople).find(id=>studyPeople[id].cap===k);
          if(role)link(k,'person:'+role,step,'person');
        }
        const born=nodes.find(n=>n.id===k)?.step;
        if(born!==undefined&&born<=step){
          link(k,event,step,category);
          if(ids.has('assignment:'+k))link('assignment:'+k,k,born,'planning');
        }
        if(e.kind==='resources-attached'){
          for(const [type,title,detail] of [['instrument',e.tool,`Read-only tool: ${e.tool}`],['knowledge',e.knowledge,`Operator work card: ${e.knowledgeRef}`],['connector',e.connector,'Scoped synthetic site adapter; no external site connection.']]){
            const part=add(`binding:${k}:${type}`,title,type,detail,step,310,type==='knowledge'?4:0);
            link(k,part,step,type);
          }
        }
        if(e.kind==='review-pending'&&studyPeople[e.owner]){
          const held=add('gate:'+k,labels[k][0]+' gate','gate',`Pending ${studyPeople[e.owner].role}; no signed decision.`,step,230,2);
          link(k,held,step,'gate');link(held,'person:'+e.owner,step,'gate');
        }
      }
    }
  if(estate){
    if(estate.source!=='offline-synthetic-site-fixtures'||estate.version!==1)throw Error('Unrecognised study estate catalogue');
    const register=(id,title,kind,detail,band,sector)=>add('estate:'+id,title,kind,detail,0,band,sector);
    const defs=new Map();
    for(const c of estate.contracts){
      const def=register('cap:'+c.id,labels[c.id]?.[0]||c.id,'contract',`Blueprint · ${c.description} Binding: ${c.connection}. Not a running agent.`,188,0);
      defs.set(c.id,def);link(hubs[0],def,0,'contract');
      const actual=nodes.find(n=>n.id===c.id);if(actual)link(def,actual.id,actual.step,'contract');
    }
    for(const s of estate.sites){
      const here=!run.estateOnly&&s.id===run.siteId;
      const parent=here?site:register('site:'+s.id,s.country+' · '+s.id,'estateSite',`Configured study site · ${s.country}. Its reference scenario is ${s.scenario}; it is not part of this shift.`,275,5);
      if(!here)link(hubs[5],parent,0,'site');
      const bindings=new Map();
      for(const c of estate.contracts){
        const bound=register(`${s.id}:scope:${c.id}`,`${s.id} · ${labels[c.id]?.[0]||c.id}`,'contract',`Configured mission capability, scoped to ${s.id}. Execution still requires a matching site signal and operator binding.`,245,0);
        bindings.set(c.id,bound);link(parent,bound,0,'site');link(defs.get(c.id),bound,0,'contract');
      }
      for(const field of s.signals){
        const signal=register(`${s.id}:input:${field}`,`${s.id} · ${field}`,'schema',`Input field in operator/records.json for ${s.scenario} at ${s.id}. Describes the fixture schema, not a live site-system observation.`,315,4);
        link(parent,signal,0,'schema');
      }
      if(here)continue; // The selected site's receipt already supplies its actual work and checkpoints.
      const archived=register('receipt:'+s.workflow,`${s.id} · reference shift`,'fixture',`Offline ${s.scenario} scenario · ${s.work.length} board items, ${s.checkpoints.length} checkpoints. Not live history.`,345,7);
      link(parent,archived,0,'fixture');link(hubs[7],archived,0,'fixture');
      const work=new Map();
      for(const row of s.work){
        const entry=register(`${s.id}:work:${row.capabilityId}`,`${s.id} · ${row.state}`,'fixture',`Reference board item · ${row.summary}`,280,1);
        work.set(row.capabilityId,entry);link(archived,entry,0,'fixture');link(bindings.get(row.capabilityId),entry,0,'contract');
        if(row.owner&&studyPeople[row.owner])link(entry,'person:'+row.owner,0,'person');
        for(const ref of row.sources){
          const doc=register(`${s.id}:ref:${ref}`,`${s.id} · ${ref.split('/').pop()}`,'schema',`Evidence cited by ${s.workflow}: ${ref}. Synthetic reference receipt only.`,360,4);
          link(entry,doc,0,'schema');
        }
      }
      for(const event of s.checkpoints){
        const check=register(`${s.id}:trace:${event.seq}`,`${s.id} · ${event.seq} ${event.kind}`,'fixture',`Offline fixture checkpoint ${event.seq} in ${s.workflow}: ${event.kind}${event.capabilityId?' · '+event.capabilityId:''}. Not current telemetry.`,410,7);
        link(archived,check,0,'fixture');if(work.has(event.capabilityId))link(work.get(event.capabilityId),check,0,'fixture');
      }
      for(const [i,msg] of s.holds.entries()){
        link(archived,register(`${s.id}:hold:${i}`,`${s.id} · missing signal`,'fixture',`Offline fixture hold: ${msg}`,330,2),0,'fixture');
      }
    }
  }
  const rings=new Map();
  for(const n of nodes){const siblings=rings.get(n.band)||[];siblings.push(n);rings.set(n.band,siblings);}
  for(const siblings of rings.values())siblings.forEach((n,i)=>{
    n.phase=Array.from(n.id).reduce((s,c)=>s+c.charCodeAt(0),0)%360*Math.PI/180;
    // ECIF pitch overview: populate full concentric rings, rather than one wedge per topic.
    n.angle=i/siblings.length*2*Math.PI-n.band*.013+Math.sin(n.phase)*.045;
    n.radius=n.band+(n.band?Math.sin(n.phase)*6:0);
  });
  return {nodes,edges};
}
if(typeof module!=='undefined')module.exports={studyConstellation,studyPeople,milestones};
