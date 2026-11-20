'use strict';
const archiveDesk=(()=>{
  const $=id=>document.getElementById(id);
  const node=(t,v)=>{const n=document.createElement(t);if(v!=null)n.textContent=v;return n;};
  let generation=0;
  function invalidate(){generation++;$('archiveList').replaceChildren();$('signedReview').replaceChildren();}
  async function load(site,api,display){
    invalidate();const gen=generation,q='?site='+encodeURIComponent(site),current=()=>gen===generation&&$('site').value===site;
    const status=$('archiveStatus');status.textContent='Checking the site archive…';
    const data=await(await api('/api/history'+q)).json();if(!current())return;
    status.textContent=data.durable?`${data.records.length} retained receipts at ${site} for this operator.`:'No durable volume bound. Only the current replica’s recent work is available.';
    function action(text,fn){
      const b=node('button',text);b.onclick=async()=>{if(!current())return;b.disabled=true;
        try{await fn();}catch(e){if(current())status.textContent=e.message;}finally{if(current())b.disabled=false;}};return b;
    }
    async function open(id){
      const path='/api/history/'+encodeURIComponent(id);
      const {receipt,reviews}=await(await api(path+q)).json();if(!current())return;
      if(receipt.workflowId!==id||receipt.siteId!==site)throw Error('Archived receipt scope mismatch.');
      display(receipt);
      const review=$('signedReview');review.replaceChildren(node('h3','Recorded review dispositions'));
      for(const row of reviews){
        const box=node('div');box.className='record';box.append(node('b',`${row.capability} · ${row.state}`));
        if(row.state==='awaiting-human'&&data.reviewEnabled&&Date.now()<receipt.expiresAt){
          const route=path+'/review/'+encodeURIComponent(row.capability);
          const choice=node('select');choice.setAttribute('aria-label','Draft disposition');
          for(const d of ['accept-draft','return-draft']){const o=node('option',d);o.value=d;choice.append(o);}
          const body=node('pre'),signed=node('textarea');signed.maxLength=2048;signed.setAttribute('aria-label','Externally signed JSON envelope');
          const submit=action('Verify signed disposition',async()=>{
            if(!box.isConnected)return;
            let envelope;try{envelope=JSON.parse(signed.value);}catch{throw Error('Supply the independently signed JSON envelope.');}
            if(envelope.decision!==choice.value)throw Error('Selected decision and signed envelope do not match.');
            const r=await(await api(route+q,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(envelope)})).json();
            if(!current())return;if(r.submitted!==false)throw Error('Unexpected draft-review response.');
            await open(id);
          });
          submit.hidden=signed.hidden=true;
          choice.onchange=()=>{body.textContent='';submit.hidden=signed.hidden=true;signed.value='';};
          box.append(choice,action('Get signing challenge',async()=>{
            const selected=choice.value;
            const proof=await(await api(route+'/challenge'+q+'&decision='+selected)).json();
            if(current()&&box.isConnected&&choice.value===selected){body.textContent=proof.challenge;signed.hidden=submit.hidden=false;}
          }),body,signed,submit);
        }
        review.append(box);
      }
    }
    const days=new Map();
    for(const entry of data.records){
      if(!days.has(entry.workday))days.set(entry.workday,[]);
      days.get(entry.workday).push(entry);
    }
    for(const [date,entries] of days){
      const day=node('details'),count=k=>entries.reduce((n,r)=>n+r[k],0);
      day.open=true;day.append(node('summary',`${date} UTC · ${entries.length} retained shifts · ${count('workItems')} tasks · ${count('pendingAtClose')} handoffs at close`));
      for(const entry of entries)day.append(action(`${entry.scenario} · ${new Date(entry.createdAt).toLocaleTimeString()} · ${entry.workflowId}`,()=>open(entry.workflowId)));
      $('archiveList').append(day);
    }
  }
  return {load,invalidate};
})();
