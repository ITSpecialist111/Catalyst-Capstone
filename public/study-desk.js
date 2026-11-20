'use strict';
const studyDesk=(()=>{
  const $=id=>document.getElementById(id);
  const n=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e;};
  const sitePriority=s=>s.holds.length?'Missing evidence':s.work.some(w=>w.state==='awaiting-human')?'Handoff needed':'Routine';
  const owners=s=>s.work.filter(w=>w.state==='awaiting-human');
  const kindLabel={'awaiting-human':'With a person','scheduled-locally':'Internal review scheduled',checked:'Checked'};
  function portfolio(estate,onSelect){
    if(!estate||estate.source!=='offline-synthetic-site-fixtures'){
      $('studyPortfolio').textContent='Portfolio catalogue unavailable. No site signals inferred.';return;
    }
    const sites=estate.sites;
    const filter=n('select'),select=n('select'),card=n('article'),counts=n('p'),stage=n('button','Use this site and scenario');
    const labelled=(text,input)=>{const label=n('label',text+' ');label.append(input);return label;};
    for(const text of ['All sites','Handoff needed','Missing evidence','Routine'])filter.add(new Option(text,text));
    const actions=n('div');actions.className='workday-actions';
    actions.append(labelled('Intake',filter),labelled('Inspect site',select));card.className='record';
    function render(){
      const s=sites.find(x=>x.id===select.value);card.replaceChildren();if(!s)return;
      const decisions=owners(s),header=n('h3',`${s.country} · ${s.id} · ${sitePriority(s)}`);
      const list=n('ul');for(const w of s.work){
        const row=n('li');row.append(n('strong',`${w.capabilityId} · ${kindLabel[w.state]||w.state}`),n('p',w.summary),
          n('small',`${w.owner?'Handoff: '+w.owner:'Owner: study supervisor'} · ${w.sources.join(' · ')}`));list.append(row);
      }
      card.append(header,n('p',`${s.work.length} reference assignments · ${decisions.length} human handoffs · ${s.holds.length} missing-signal holds.`),
        ...s.holds.map(h=>n('p',h)),list,n('small',`Source: ${s.workflow} · synthetic ${s.scenario} example, not today's activity.`));
    }
    function choose(){
      const matching=sites.filter(s=>filter.value==='All sites'||sitePriority(s)===filter.value);
      select.replaceChildren(...matching.map(s=>new Option(`${s.country} · ${s.id}`,s.id)));
      counts.textContent=`${matching.length}/${sites.length} reference sites · ${matching.reduce((a,s)=>a+owners(s).length,0)} handoffs in these examples. No shift has been started by this selector.`;
      stage.disabled=!matching.length;render();
    }
    filter.onchange=choose;select.onchange=render;
    stage.onclick=()=>{const s=sites.find(x=>x.id===select.value);if(s)onSelect(s);};
    $('studyPortfolio').replaceChildren(actions,counts,card,...(onSelect?[stage]:[]));choose();
  }
  function operatorStream(api){
    let rows=[],timer,busy=false;
    const pane=$('operatorTelemetry'),filter=$('feedSource'),traces=$('feedTrace'),state=$('feedStatus'),open=$('feedOpen');
    function render(){
      const inSource=rows.filter(e=>!filter.value||e.source===filter.value),selected=traces.value;
      traces.replaceChildren(new Option('All correlations',''),...[...new Set(inSource.map(e=>e.trace))].map(id=>new Option(id,id)));
      if([...traces.options].some(o=>o.value===selected))traces.value=selected;
      const list=inSource.filter(e=>!traces.value||e.trace===traces.value);
      const fresh=rows.filter(r=>Date.now()-r.at<=300000).length;
      const summary=n('p',`${list.length}/${rows.length} retained events · ${fresh} in the last five minutes · newest first`);
      // Reuse an expanded row when an operator is reading it during a poll.
      const expanded=new Set([...pane.querySelectorAll('details[open]')].map(e=>e.dataset.seq));
      pane.replaceChildren(summary,...list.slice(0,100).map(e=>{
        const d=n('details');d.className='agent-event';d.dataset.seq=String(e.seq);d.open=expanded.has(d.dataset.seq);
        d.append(n('summary',`${new Date(e.at).toLocaleTimeString()} · ${e.source} · ${e.action} · ${e.outcome}`),
          n('p',[e.trace,e.site,e.capability,e.step&&'step '+e.step,Number.isFinite(e.elapsedMs)?`+${e.elapsedMs} ms from kickoff`:null].filter(Boolean).join(' · ')));
        return d;
      }),...(!list.length?[n('p','No matching retained events for this operator on this replica.')]:[]));
    }
    async function read(){
      if(busy)return;busy=true;
      try{
        const data=await(await api('/api/operator/events')).json();rows=data.events;render();
        state.textContent=`Checked ${new Date().toLocaleTimeString()}. At most 100 matching rows shown; 15-minute window on this replica.`;
      }catch(e){rows=[];render();state.textContent=`Operator feed unavailable: ${e.message}`;}finally{busy=false;}
    }
    function schedule(){clearInterval(timer);if(open.open&&!document.hidden){void read();timer=setInterval(read,5000);}}
    filter.onchange=traces.onchange=render;open.ontoggle=schedule;document.addEventListener('visibilitychange',schedule);
    window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
    return read;
  }
  return {portfolio,operatorStream};
})();
