'use strict';
const $=id=>document.getElementById(id);
let token='',last,sequence=0,config,sample=false;
let contracts=[],readFeed,activeShift=false;
const desks={
  '/mission-control/costs':['cost','costDriversDesk','actualCost','economics','roi'],
  '/approvals':['approvals','archive','evidenceGate'],
  '/agentic-kanban':['kanban','operatingPlan','tasks','archive'],
  '/voice':['liveVoice','avatar'],'/voice/did':['didStage'],
};
function routeDesk(){
  const sections=desks[location.pathname];
  for(const s of $('console').querySelectorAll(':scope > section'))s.hidden=Boolean(sections&&!sections.includes(s.id)&&!s.contains($('run')));
  $('returnDesk').hidden=!sections;
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  if(a.hasAttribute('data-desk')){
    e.preventDefault();history.pushState(null,'',a.pathname);routeDesk();(document.getElementById(desks[a.pathname]?.[0])||$('masthead')).scrollIntoView();
  }else if(desks[location.pathname]&&a.getAttribute('href')?.startsWith('#')){
    history.pushState(null,'','/mission-control');routeDesk();
  }
});
window.addEventListener('popstate',routeDesk);
const validShift=id=>/^shift-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id||'');
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
function message(e){($('authOverlay').hidden?$('status'):$('authStatus')).textContent=e.message||String(e);}
async function login(){
  const state=random(),verifier=random(),hash=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
  const shift=new URLSearchParams(location.search).get('shift');
  sessionStorage.setItem('v3-pkce',JSON.stringify({state,verifier,ts:Date.now(),shift:validShift(shift)?shift:null,desk:Object.hasOwn(desks,location.pathname)?location.pathname:null}));
  const q=new URLSearchParams({response_type:'code',client_id:config.client,redirect_uri:location.origin+'/auth/complete',
    scope:`${config.client}/Mission.Run`,state,code_challenge:hash,code_challenge_method:'S256',response_mode:'query'});
  location.assign(`https://login.microsoftonline.com/${config.tenant}/oauth2/v2.0/authorize?${q}`);
}
async function api(path,options={}){
  const r=await fetch(path,{...options,headers:{Authorization:`Bearer ${token}`,...options.headers},cache:'no-store'});
  if(!r.ok){const v=await r.json().catch(()=>({}));if(r.status===401){token='';$('console').hidden=true;$('masthead').hidden=true;location.replace('/mission-control');}throw Object.assign(Error(v.error||v.message||`Request failed (${r.status})`),{status:r.status});}return r;
}
function elem(type,value,cls){const node=document.createElement(type);node.textContent=value;if(cls)node.className=cls;return node;}
function displayReport(receipt){
  $('reportDetails').open=false;
  $('reportBody').textContent=receipt?shiftReport(receipt):'';
  $('reportActions').hidden=!receipt;
  operations.clear();if(receipt){operations.draw(receipt,contracts);outcomes.draw(receipt);}
  $('signedReview').replaceChildren();
}
function showPortfolio(){
  studyDesk.portfolio(starfield.catalogue,sample?null:site=>{
    if(activeShift)return;
    $('site').value=site.id;$('scenario').value=site.scenario;
    $('site').dispatchEvent(new Event('change'));
    $('status').textContent=`Prepared ${site.id} · ${site.scenario}. Start study shift to execute; the displayed receipt has not changed.`;
    $('run').scrollIntoView({block:'center'});
  });
}
async function sampleReceipt(){
  const response=await fetch('/sample.json');if(!response.ok)throw Error('Sample shift unavailable.');
  return response.json();
}
function showStored(r){
  if(activeShift)return;
  last=r;panels.draw(r,false,true);displayReport(r);$('watchShift').hidden=true;$('play').disabled=false;
  $('status').textContent=`Recorded operator receipt · ${r.workflowId} · ${r.siteId}. No work redispatched.`;
}
$('downloadReport').onclick=()=>{
  if(!last||$('reportActions').hidden)return;
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([$('reportBody').textContent],{type:'text/markdown;charset=utf-8'}));
  a.href=url;a.download=`catalyst-${last.workflowId}.md`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('downloadWord').onclick=()=>{
  if(!last||$('reportActions').hidden)return;
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([wordReport($('reportBody').textContent)],{type:'application/rtf'}));
  a.href=url;a.download=`catalyst-${last.workflowId}.rtf`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
function showShell(isSample){
  sample=isSample;$('console').hidden=false;$('masthead').hidden=false;$('authOverlay').hidden=true;
  $('identity').textContent=sample?'Sample preview · read only':'Diamond operator';
  $('session').textContent=sample?'Sign in':'Sign out';$('run').disabled=sample;$('site').disabled=sample;$('scenario').disabled=sample;
  $('refresh').disabled=sample;$('telephone').disabled=sample;
  $('sfKickoff').disabled=sample;$('sfKickoff').title=sample?'Sign in to start a live shift':'Run the selected site and signals';
  routeDesk();
  $('probeGraph').disabled=sample;$('probeCost').disabled=sample;
}
async function preview(){
  last=await sampleReceipt();showShell(true);showPortfolio();panels.draw(last,true);displayReport(last);
  $('status').textContent='Sample shift · Sign in to run against Diamond.';
  $('channels').replaceChildren(elem('span','Sign in to play the protected avatar briefing.','small'));
  $('phoneStatus').textContent='No live calling service is queried in preview.';
  $('activity').replaceChildren(panels.record('Operator sign-in required','The sample has no access to the live activity feed.'));
}
async function run(existing){
  if(activeShift)return;activeShift=true;
  const seq=++sequence;$('run').disabled=true;$('sfKickoff').disabled=true;$('play').disabled=true;
  archiveDesk.invalidate();displayReport(null);panels.beginShift();last=null;
  try{
    const q=new URLSearchParams({scenario:$('scenario').value,site:$('site').value});
    $('scenario').disabled=true;$('site').disabled=true;
    $('sfScope').value='shift';document.querySelector('[data-layer="execution"]').click();$('watchFormation').disabled=true;
    history.replaceState(null,'','/mission-control');routeDesk();$('starfield').scrollIntoView({block:'start'});$('status').textContent='Starting live shift · bounded presenter pacing · awaiting first checkpoint.';
    $('sfExecution').hidden=false;$('sfExecution').textContent='Waiting for the supervisor to accept this shift…';
    const {workflowId}=existing?{workflowId:existing}:await(await api('/api/shifts?'+q,{method:'POST'})).json();
    if(!validShift(workflowId))throw Error('Invalid shift identifier.');
    const watch='/mission-control?shift='+encodeURIComponent(workflowId)+'#starfield';
    history.replaceState(null,'',watch);$('watchShift').href=watch;$('watchShift').hidden=false;
    const response=await api('/api/shifts/'+workflowId+'/events',{headers:{Accept:'application/x-ndjson'}});
    const buffered=Number(response.headers.get('X-Shift-Buffered')||0);
    const reader=response.body.pipeThrough(new TextDecoderStream()).getReader();
    const trace=[];let buffer='',r;
    try{
      while(true){
        const {value,done}=await reader.read();if(done)break;
        buffer+=value;
        const lines=buffer.split('\n');buffer=lines.pop();
        for(const line of lines){
          const entry=JSON.parse(line);
          if(entry.type==='event'&&!r){
            const e=entry.value;
            if(e.seq!==trace.length+1||e.workflowId!==workflowId||(!existing&&e.siteId!==q.get('site'))||
              (trace.length&&e.siteId!==trace[0].siteId))throw Error('Run stream correlation mismatch.');
            trace.push(e);
          }else if(entry.type==='receipt'&&!r){r=entry.value;}
          else throw Error('Unexpected shift stream record.');
        }
        if(trace.length&&seq===sequence&&!r){
          const live=trace.length>buffered;
          panels.timeline({siteId:trace[0].siteId,workflowId,streaming:live,catchingUp:!live,trace,board:[],events:[]},false,true);
          $('status').textContent=`${live?'Live execution':'Catching up'} · ${workflowId} · ${trace.length} observed checkpoints`;
        }
      }
    }finally{reader.releaseLock();}
    if(buffer||!r||!trace.length||r.workflowId!==trace[0].workflowId||r.trace.length!==trace.length||
      !trace.every((e,i)=>JSON.stringify(e)===JSON.stringify(r.trace[i]))||
      trace.at(-1).kind!=='board-assembled')throw Error('Shift stream ended without a complete correlated receipt.');
    last=r;
    $('site').value=r.siteId;$('scenario').value=r.scenario;
    $('status').textContent=`Verified shift ${r.workflowId} · ${r.revision}`;
    if(seq===sequence){panels.draw(r,false);displayReport(r);$('status').textContent+=` · ${r.board.filter(x=>x.owner).length} pending human decisions. Replay is optional.`;await refresh().catch(message);}
  }catch(error){
    if(seq===sequence){
      last=null;$('play').disabled=true;$('sfFrame').textContent='Incomplete · no verified receipt';
      panels.clearMind('Shift incomplete. No verified receipt available.');
      $('runBadge').textContent='Run incomplete';$('heading').textContent='No new verified shift result';
    }
    throw error;
  }finally{activeShift=false;$('run').disabled=false;$('sfKickoff').disabled=false;$('site').disabled=false;$('scenario').disabled=false;}
}
async function init(){
  try{contracts=await starfield.loadEstate();}catch(e){$('sfScope').value='shift';$('sfScope').disabled=true;message(e);}
  $('preview').onclick=()=>preview().catch(message);
  config=await(await fetch('/auth/config')).json();$('login').onclick=()=>login().catch(message);
  const q=new URLSearchParams(location.search);
  if(['formation','showcase'].includes(q.get('view'))&&location.pathname==='/mission-control'&&!q.has('shift')){
    await preview();if(q.get('view')==='formation')starfield.watchFormation();return;
  }
  if(location.pathname==='/auth/complete'){
    const proof=JSON.parse(sessionStorage.getItem('v3-pkce')||'null');sessionStorage.removeItem('v3-pkce');history.replaceState(null,'','/mission-control');
    if(!proof||proof.state!==q.get('state')||Date.now()-proof.ts>600000||!q.get('code'))throw Error('Sign-in was cancelled or expired. Sign in again.');
    const params=new URLSearchParams({grant_type:'authorization_code',code:q.get('code'),client_id:config.client,code_verifier:proof.verifier,
      redirect_uri:location.origin+'/auth/complete',scope:`${config.client}/Mission.Run`});
    const resp=await fetch(`https://login.microsoftonline.com/${config.tenant}/oauth2/v2.0/token`,{method:'POST',body:params});
    if(!resp.ok)throw Error('Microsoft sign-in did not issue a scoped token.');token=(await resp.json()).access_token;
    if(Object.hasOwn(desks,proof.desk))history.replaceState(null,'',proof.desk);
    const activity=await(await api('/api/activity')).json();showShell(false);$('run').disabled=$('sfKickoff').disabled=true;
    showPortfolio();readFeed=studyDesk.operatorStream(api);
    $('sfScope').value=contracts.length?'estate':'shift';$('play').disabled=true;$('sfTour').disabled=true;
    if(validShift(proof.shift))await run(proof.shift);
    else {
      const recent=activity.recent.find(row=>row.siteId===$('site').value);
      let restored=false;
      if(recent){
        try{await reopen(recent);restored=true;}catch(e){if(e.status!==404)throw e;}
      }
      if(!restored){
        const reference=await sampleReceipt();last=reference;panels.draw(reference,true);displayReport(reference);
        panels.badge('modeBadge','Operator · reference briefing','partial');panels.badge('runBadge','Offline reference','partial');
        $('runBoundary').textContent='The work panels below show the labelled BE-01 training receipt, not a shift you have run.';
        $('date').textContent='No operator shift selected';for(const id of ['completed','progress','blocked'])$(id).textContent='—';
        $('heading').textContent='Reference briefing · '+$('heading').textContent;
        $('status').textContent='Ready. The map shows the configured estate; the work panels show the BE-01 example until you run or open a shift.';
        $('play').disabled=$('sfTour').disabled=true;panels.showEstate();
      }
    }
    $('run').disabled=$('sfKickoff').disabled=false;
    await Promise.all([channels(),refresh(),bindDidStage(api),bindLiveVoice(api,()=>last),bindOneDrive(api,()=>last,config)]);
  }
}
$('run').onclick=()=>run().catch(message);
$('sfKickoff').onclick=()=>run().catch(message);
async function reopen(row){
  if(activeShift||!validShift(row.workflowId))throw Error('Finish this shift before opening another receipt.');
  const seq=sequence,r=await(await api('/api/activity/'+row.workflowId)).json();
  if(r.siteId!==row.siteId||r.workflowId!==row.workflowId)throw Error('Receipt scope mismatch.');
  if(seq===sequence&&!activeShift){$('site').value=r.siteId;$('scenario').value=r.scenario;showStored(r);}
}
async function refresh(){const {recent}=await(await api('/api/activity')).json();
  $('activity').replaceChildren(...(recent.length?recent.map(r=>{
    const card=panels.record(`${r.siteId} · ${r.scenario}`,`${new Date(r.at).toLocaleTimeString()} · ${r.roles} temporary roles · ${r.workflowId}`,'completed');
    const b=elem('button','Open recorded receipt');b.onclick=async()=>{b.disabled=true;try{await reopen(r);await loadArchive();}catch(e){message(e);}finally{b.disabled=false;}};card.append(b);return card;
  }):[panels.record('No recent shifts','Start a study shift to populate the work log.')]));
  await loadArchive();
}
async function loadArchive(){
  if(!token||sample)return;
  await archiveDesk.load($('site').value,api,showStored);
}
$('site').addEventListener('change',()=>loadArchive().catch(message));
$('refresh').onclick=async()=>{
  if(sample||!token)return;
  $('refresh').disabled=true;
  try{await Promise.all([refresh(),refreshChannelStatus(),readFeed?.()]);}
  catch(e){message(e);}finally{$('refresh').disabled=sample||!token;}
};
function proofButton(id,kind,result){
  $(id).onclick=async()=>{if(sample||!token)return;$(id).disabled=true;
    try{const p=await(await api('/api/proof/'+kind)).json();
      $(result).textContent=[p.state,p.checkedAt,...(p.state!=='verified'?[]:kind==='graph'?[p.operation]:[`${p.period}: ${p.amount} ${p.currency}`,p.group,'Excludes shared services.'])].join(' · ');
    }catch(error){$(result).textContent=error.message;}finally{$(id).disabled=!token||sample;}
  };
}
proofButton('probeGraph','graph','graphResult');proofButton('probeCost','cost','costResult');
$('session').onclick=()=>{if(sample){login().catch(message);return;}token='';location.replace('/mission-control');};
async function replay(){const seq=++sequence;for(let i=0;last&&i<=(last.trace||last.events).length&&seq===sequence;i++){panels.graph(i);await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?0:300));}}
$('play').onclick=()=>{if(starfield.isFormation())starfield.watchFormation();else void replay();};
function button(name,fn){const b=elem('button',name);b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){$('channelStatus').textContent=e.message;}finally{b.disabled=false;}};return b;}
async function channels(){
  const controls=channelControls.mount($('channelControls'),api);
  $('channels').replaceChildren(
    button('Play Catalyst avatar briefing',async()=>{
      const route='/api/avatar/briefing';
      let v=await(await api(route,{method:'POST',headers:{'X-Catalyst-Action':'avatar'}})).json();
      for(let i=0;i<60&&['NotStarted','Running'].includes(v.status);i++){
        $('channelStatus').textContent=`Azure Speech: ${v.status}. Preparing the synthetic briefing…`;
        await new Promise(resolve=>setTimeout(resolve,10000));v=await(await api(route)).json();
      }
      if(v.status!=='Succeeded')throw Error(`Avatar job: ${v.status}. Open the briefing again to check.`);
      const media=await(await api(route+'/video')).blob(),video=$('video');
      if(video.src.startsWith('blob:'))URL.revokeObjectURL(video.src);
      video.src=URL.createObjectURL(media);video.hidden=false;$('channelStatus').textContent='Azure Speech audio/video briefing ready. Use the player controls to start.';
      video.play().catch(()=>{});
    }));
  $('telephone').onclick=()=>checkPhone().catch(e=>{$('phoneStatus').textContent=e.message;});
  await Promise.all([controls,refreshChannelStatus()]);
}
async function checkPhone(){
  const v=await(await api('/api/telephony/status')).json();
  panels.badge('callBadge',v.enabled?'Configured':'Disabled',v.enabled?'partial':'blocked');
  $('phoneStatus').textContent=$('callBoundary').textContent=v.enabled?`Calling state: ${v.state}. Connection requires a separate supervised test.`:'Outbound calling is disabled. No call has been placed.';
}
async function refreshChannelStatus(){
  await checkPhone();
  const v=await(await api('/api/avatar/briefing')).json();
  panels.badge('avatarBadge',v.status==='Succeeded'?'Verified clip':v.status,v.status==='Succeeded'?'ready':'partial');
  $('readinessRows').replaceChildren(panels.record('Batch avatar',`Speech job: ${v.status}`),panels.record('Call Automation',$('callBoundary').textContent),panels.record('Live presenter','Open the Azure voice desk to negotiate a separate session. Its status is not inferred from the batch video.'),panels.record('D-ID and Teams calling','Each requires its own provider and end-to-end test.'));
}
init().catch(message);
