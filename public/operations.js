'use strict';
const operations=(()=>{
  function inspect(run,contracts){
    const rows=run.board.map(item=>{
      const id=item.capabilityId, steps=run.trace.filter(e=>e.capabilityId===id);
      const get=kind=>steps.find(e=>e.kind===kind);
      const plan=get('work-assigned'),binding=get('resources-attached'),read=get('source-read'),gate=get('review-pending');
      const contract=contracts.find(c=>c.id===id);
      const sequence=['work-assigned','scope-verified','resources-attached','source-read','resources-released','evidence-bound'].map(k=>get(k)?.seq);
      const checks=[
        ['Scoped sequence',sequence.every((n,i)=>Number.isInteger(n)&&(i===0||n>sequence[i-1]))],
        ['Operator binding',Boolean(contract&&binding&&binding.connector===contract.connection&&plan?.tool===binding.tool)],
        ['Signal citation',Boolean(read?.sourceRef&&item.sources.includes(read.sourceRef))],
        ['Knowledge citation',Boolean(binding?.knowledgeRef&&item.sources.includes(binding.knowledgeRef))],
        ['Human boundary',item.state==='awaiting-human'?Boolean(item.owner&&gate?.owner===item.owner):!gate&&!item.owner],
      ];
      if(contract?.kind==='specialist'){
        const open=get('role-opened'),close=get('role-released');
        checks.push(['Role retired',Boolean(open&&close&&open.seq<close.seq&&(run.sample||open.instanceId===close.instanceId))]);
      }
      return {id,item,plan,binding,read,checks};
    });
    const correlated=run.trace.every((e,i)=>e.workflowId===run.workflowId&&e.siteId===run.siteId&&e.seq===i+1)&&
      run.trace.at(-1)?.kind==='board-assembled'&&(run.sample===true||run.board.every(x=>x.workflowId===run.workflowId&&x.scopeId===run.scopeId));
    const passed=correlated&&rows.length>0&&rows.every(r=>r.checks.every(([,ok])=>ok));
    return {rows,passed,correlated};
  }
  function el(tag,text){const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;}
  function details(title,...paragraphs){const n=el('details');n.className='record';n.append(el('summary',title),...paragraphs.map(x=>el('p',x)));return n;}
  function list(id,...nodes){document.getElementById(id).replaceChildren(...nodes);}
  function draw(run,contracts){
    const {rows,passed,correlated}=inspect(run,contracts),scope=`${run.sample?'Public sample':run.executionMode==='scheduled-job'?'Scheduled receipt':'Operator receipt'} · ${run.siteId} · ${run.workflowId}`;
    list('planRows',el('p',scope),...rows.map(({id,plan,item})=>details(id,plan?.reason||'Assignment reason missing',`Next owner: ${item.owner||'Study supervisor'}. ${item.summary}`)));
    list('taskRows',...rows.map(({id,item})=>details(`${id} · ${item.state}`,`${item.autonomy} · ${item.owner||'Study supervisor'}`,item.summary,...item.sources)));
    list('chainRows',...rows.map(({id,binding,read})=>details(id,`Tool: ${binding?.tool||'Missing'}`,`Knowledge: ${binding?.knowledge||'Missing'}`,`Connection: ${binding?.connector||'Unbound'}`,`Signal: ${read?.sourceRef||'No recorded read'}`)));
    list('gateRows',el('b',passed?'Receipt checks passed':'Incomplete receipt evidence'),el('p',`Correlation: ${correlated?'verified':'failed'}. ${run.holds.length} missing-signal holds. Evidence coverage is not clinical clearance.`),...run.holds.map(h=>el('p',h)),
      ...rows.map(({id,checks})=>details(id,...checks.map(([name,ok])=>`${ok?'Pass':'Fail'} — ${name}`))));
    list('instructionRows',...contracts.map(c=>details(c.id,c.description,`Declared ${c.kind} · ${c.connection}. ${rows.some(r=>r.id===c.id)?'Selected':'Not selected'} this shift.`)));
    list('capabilityRows',...contracts.map(c=>{const r=rows.find(x=>x.id===c.id);return details(c.id,`Declared: ${c.kind} on ${c.connection}`,r?.binding?`Attached: ${r.binding.tool}`:'No attachment observed in this receipt',r?.read?`Read evidence: ${r.read.sourceRef}`:'No read observed');}));
    list('memoryRows',el('p',`Retained evidence in ${scope}; specialist work memory is not retained.`),
      ...rows.map(({id,item})=>details(id,...item.sources)));
    const pending=rows.filter(r=>r.item.state==='awaiting-human');
    list('iqRows',details('Operational signals',scope,...rows.map(({id,read})=>`${id} · ${read?.sourceRef||'No recorded read'}`)),
      details('Knowledge applied',...rows.map(({binding})=>binding?.knowledgeRef||'No work card bound')),
      details('Decisions remaining',...(pending.length?pending.map(({id,item})=>`${id} → ${item.owner}`):['No pending handoff in this receipt.']),...run.holds));
    list('learningRows',el('p','Retrospective for this receipt. Recommendations do not change tools or authorize actions.'),
      details('Follow-up for the next shift',...(run.holds.length?run.holds:pending.length?pending.map(r=>`Verify the ${r.id} handoff with ${r.item.owner}; no decision recorded by this receipt.`):['No unresolved operational handoffs recorded.'])),
      details('Specialist allocation',`${run.ledger.temporaryRoles} temporary roles for ${rows.length} assignments. ${run.ledger.modelCalls} model calls. Compare like scenarios before changing policy.`));
    list('dayRows',el('b',`${rows.length} assignments · ${pending.length} human handoffs`),el('p',scope),
      ...['checked','scheduled-locally','awaiting-human'].map(k=>el('p',`${k}: ${rows.filter(r=>r.item.state===k).length}`)),...run.holds.map(x=>el('p',x)));
    const options=document.getElementById('traceEvent'),format=document.getElementById('traceMode'),out=document.getElementById('traceDetail');
    options.replaceChildren(...run.trace.map(e=>{const o=el('option',`${e.seq}. ${e.kind} · ${e.capabilityId||'Catalyst'}`);o.value=String(e.seq);return o;}));
    function select(){
      const e=run.trace[options.selectedIndex];if(!e)return;
      out.textContent=format.value==='diagnostics'?`Workflow ${e.workflowId} · site ${e.siteId} · sequence ${e.seq} · elapsed ${Number.isFinite(e.elapsedMs)?`${e.elapsedMs} ms`:'not measured'}`:
        format.value==='raw'?JSON.stringify(Object.fromEntries(['seq','kind','workflowId','siteId','elapsedMs','capabilityId','reason','sourceRef','knowledgeRef','connector','owner'].filter(k=>Object.hasOwn(e,k)).map(k=>[k,e[k]])),null,2):
        [e.reason||e.kind,e.tool,e.knowledge,e.sourceRef,e.owner].filter(Boolean).join(' · ');
    }
    options.onchange=format.onchange=select;select();
  }
  function clear(){
    for(const id of ['planRows','taskRows','chainRows','gateRows','instructionRows','capabilityRows','memoryRows','learningRows','dayRows','iqRows','traceEvent','traceDetail','outcomeGraph','paperMatrix','unitEconomics'])
      document.getElementById(id).replaceChildren();
  }
  return {inspect,draw,clear};
})();
if(typeof module!=='undefined')module.exports=operations;
