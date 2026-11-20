'use strict';
const starfield=(()=>{
  const $=id=>document.getElementById(id), canvas=$('network'),ctx=canvas.getContext('2d');
  // Match the filmed cockpit's reading and tab order: graph first, shift and digest directly below.
  const main=$('console'),today=$('run').closest('section');
  main.prepend($('starfield'),today,$('digest'));
  const TAU=Math.PI*2, tone={core:'#6ea8fe',hub:'#5eead4',tool:'#7dd3fc',agent:'#f6ad55',work:'#c4b5fd',gate:'#fbbf24',person:'#f0abfc',site:'#74a8ff',evidence:'#81cdb3',planning:'#22d3ee',security:'#7dd3fc',governance:'#fb7185',observability:'#81cdb3',trace:'#c4b5fd'};
  const kinds={core:'Supervisor',hub:'Hub',tool:'Tool / service',agent:'Flux specialist',work:'Work item',gate:'Human gate',person:'Study counterpart',site:'Site',evidence:'Source',planning:'Planner',security:'Security control',governance:'Governance control',observability:'Observability',trace:'Run checkpoint'};
  const layers={all:null,agents:['agent'],tools:['tool'],people:['person','agent','tool','gate'],gates:['governance','gate','person'],security:['security'],observability:['observability','trace'],run:['trace','agent','tool'],evidence:['site','evidence'],autonomy:['planning','agent','work'],workflow:['site','work','tool','evidence']};
  Object.assign(tone,{estateSite:tone.site,contract:tone.tool,schema:tone.evidence,fixture:'#9599b9'});
  Object.assign(kinds,{estateSite:'Portfolio site',contract:'Configuration',schema:'Reference field',fixture:'Offline example'});
  Object.assign(tone,{assignment:tone.planning,instrument:tone.tool,knowledge:tone.evidence,connector:tone.security});
  Object.assign(kinds,{assignment:'Assignment',instrument:'Task tool',knowledge:'Knowledge',connector:'Connector'});
  layers.execution=['assignment','agent','tool','instrument','knowledge','connector','gate','person'];
  layers.tools.push('instrument','connector');layers.evidence.push('knowledge');
  layers.evidence.push('schema','estateSite');layers.workflow.push('contract','estateSite');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const dust=Array.from({length:86},(_,i)=>({x:(i*.618034+.18)%1,y:(i*.754878+.43)%1,z:.25+(i*.414214)%1}));
  let graph,run,shown=[],paths=[],stage=0,layer='all',selection='core',hover='',sample=false,zoom=.96,panX=0,panY=0;
  let frame=0,visible=false,w=0,h=0,drag,paused=reduce.matches,elapsed=0,prev=0;
  const positions=new Map(), released=new Set(), hot=new Set(),focused=new Set();
  const morph=shiftFormation.clock();
  let morphReplay=false,captionKey='',stepped=false;
  const palette={route:tone.planning,specialist:tone.agent,tool:tone.tool,knowledge:tone.knowledge,gate:tone.gate,
    surface:getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),light:getComputedStyle(document.body).color,
    muted:getComputedStyle(document.documentElement).getPropertyValue('--muted').trim()};
  let flight=null,tourStep=-1,estate=null,labelsForRun;
  const headshots=new Map();
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function focus(n){
    if(n.kind==='core'||!layers[layer])return true;
    if(n.kind==='trace'&&['security','gates'].includes(layer)){
      const e=run.trace?.[Number(n.id.split(':')[1])-1],control=milestones[e?.kind]?.[0];
      return studyControls[control]?.[1]===(layer==='security'?'security':'governance');
    }
    return layers[layer].includes(n.kind);
  }
  const text=(tag,s,cls)=>{const el=document.createElement(tag);el.textContent=s;if(cls)el.className=cls;return el;};
  function imageFor(role){
    if(!headshots.has(role)){
      const img=new Image();
      img.onload=()=>paint();
      img.onerror=()=>console.warn('Synthetic portrait unavailable:',role);
      img.src=`/portraits/${role}.jpg`;headshots.set(role,img);
    }
    return headshots.get(role);
  }
  function avatar(role){
    const p=studyPeople[role],badge=text('span',p.initials,'person-badge'),img=document.createElement('img');
    img.alt=`Synthetic portrait for ${p.role}`;img.onerror=()=>img.remove();img.src=imageFor(role).src;
    badge.append(img);return badge;
  }
  function profile(n){
    const box=$('sfProfile');box.hidden=n.kind!=='person';if(box.hidden){box.replaceChildren();return;}
    const role=n.id.slice(7),p=studyPeople[role],item=run.board.find(x=>x.capabilityId===p.cap);
    const held=shown.some(x=>x.id==='gate:'+p.cap)||graph.nodes.some(x=>x.id==='gate:'+p.cap&&x.step<=stage);
    const observed=(run.trace||[]).slice(0,stage).some(e=>e.kind==='review-pending'&&e.owner===role&&e.capabilityId===p.cap);
    const status=held&&(item?.owner===role||observed)?'Awaiting this role; no signature recorded.':'Counterpart mapping only; no observed pending handoff at this step.';
    box.replaceChildren(avatar(role),text('h3',`${p.name} · ${p.role}`),text('p',`${p.team} · ${run.estateOnly?'study estate':run.siteId} · fictional profile and illustrative portrait`,'small'),
      text('p',p.mandate),text('p',`${p.cap} · ${status}`,'small'),text('p',p.boundary,'small'));
    if(held&&item)box.append(text('code',item.sources.join(' · ')));
  }
  function roster(){
    $('sfTeam').replaceChildren(...Object.entries(studyPeople).map(([id,p])=>{
      const b=text('button',''),copy=text('span',p.name);
      copy.append(text('small',p.role));b.append(avatar(id),copy);
      b.onclick=()=>{document.querySelector('[data-layer="people"]').click();inspect('person:'+id);$('sfProfile').scrollIntoView({block:'nearest'});};return b;
    }));
  }
  function inspect(id){
    const n=shown.find(n=>n.id===id);if(!n)return;
    selection=id;$('sfPick').value=id;$('sfType').textContent=kinds[n.kind];$('sfName').textContent=n.title;
    $('details').textContent=n.detail+(released.has(id)?' Temporary role released.':'');profile(n);
    paint();
  }
  function layout(){
    if(!graph)return;
    const timeline=run.trace||run.events,activity=timeline.slice(0,stage);
    const dropped=new Set(activity.filter(e=>e.kind==='resources-released').map(e=>e.capabilityId));
    const waiting=new Set(activity.filter(e=>e.kind==='review-pending').map(e=>e.owner));
    const active=graph.nodes.filter(n=>n.step<=stage&&(!['run','execution'].includes(layer)||!n.id.startsWith('estate:'))&&
      (layer!=='execution'||(!n.id.startsWith('binding:')||!dropped.has(n.id.split(':')[1]))&&
        (n.kind!=='person'||waiting.has(n.id.slice(7)))));
    const portfolioCount=active.filter(n=>n.id.startsWith('estate:')).length;
    $('sfBasis').textContent=run.estateOnly?'No selected shift. The map shows configured study roles and controls; portfolio reference records are offline examples, not current activity.':portfolioCount?`${portfolioCount} portfolio reference nodes + ${active.length-portfolioCount} selected-shift nodes. Configuration and offline fixtures are not running workers or live activity.`:
      `${active.length} selected-shift nodes. ${layer==='run'?'Run trace excludes the portfolio catalogue.':'No other site’s reference receipts in this view.'}`;
    focused.clear();
    for(const n of active.filter(focus)){focused.add(n.id);if(n.kind!=='core')focused.add('hub:'+n.sector);}
    shown=['run','execution'].includes(layer)?active.filter(n=>focused.has(n.id)&&
      (layer!=='execution'||n.kind!=='hub')):active;
    const visibleIds=new Set(shown.map(n=>n.id));
    if(layer==='execution')for(const id of focused)if(!visibleIds.has(id))focused.delete(id);
    paths=graph.edges.filter(e=>e.step<=stage&&visibleIds.has(e.a)&&visibleIds.has(e.b));
    hot.clear();
    const now=timeline[stage-1];
    if(now&&milestones[now.kind]){
      hot.add('trace:'+now.seq);hot.add('control:'+milestones[now.kind][0]);
      if(now.capabilityId)hot.add(now.capabilityId);
      if(now.kind==='work-assigned')hot.add('assignment:'+now.capabilityId);
      if(now.kind==='resources-attached')for(const part of ['instrument','knowledge','connector'])hot.add(`binding:${now.capabilityId}:${part}`);
      if(now.kind==='review-pending'){
        hot.add('gate:'+now.capabilityId);
        const role=Object.keys(studyPeople).find(id=>studyPeople[id].cap===now.capabilityId);
        if(role)hot.add('person:'+role);
      }
    }
    released.clear();timeline.slice(0,stage).filter(e=>['role-released','specialist-released'].includes(e.kind)).forEach(e=>released.add(e.capabilityId));
    const counts=new Map();
    active.forEach(n=>counts.set(n.kind,(counts.get(n.kind)||0)+1));
    const stat=(value,label)=>{const card=text('div','','mindmap-stat');card.append(text('b',String(value)),text('span',label));return card;};
    $('sfStats').replaceChildren(...[[active.length,'Nodes'],[counts.get('tool')||0,'Tools'],[counts.get('agent')||0,'Roles'],[counts.get('person')||0,'People'],[counts.get('gate')||0,'Gates'],[counts.get('trace')||0,'Audit']].map(([v,k])=>stat(v,k)));
    $('sfCounts').textContent=`${focused.size}/${active.length} nodes · ${paths.filter(e=>focused.has(e.a)&&focused.has(e.b)).length} paths`;
    $('sfLegend').replaceChildren(...[...counts].filter(([k])=>k!=='hub').map(([k,v])=>text('span',`${kinds[k]} (${v})`,`mindmap-legend-item key-${k}`)));
    const phases=[['Plan','plan-selected'],['Execute','source-read'],['Delegate','role-opened'],['Govern','review-pending'],['Prove','evidence-bound']];
    const phaseMax=Math.max(1,...phases.map(([,kind])=>timeline.filter(e=>e.kind===kind).length));
    $('sfModeTitle').textContent={all:'Study operating graph',gates:'Approval & evidence controls',observability:'Audit memory',run:'Shift execution trace'}[layer]||`${document.querySelector(`[data-layer="${layer}"]`).textContent} focus`;
    $('sfBars').replaceChildren(...phases.map(([label,kind])=>{
      const count=activity.filter(e=>e.kind===kind).length;
      const row=text('div','','pitch-phase'),bar=document.createElement('progress');bar.max=phaseMax;bar.value=count;bar.setAttribute('aria-label',`${label}: ${count} checkpoints`);
      row.append(text('span',label),bar,text('b',String(count)));return row;
    }));
    $('sfFrame').textContent=run.estateOnly?'Study estate · no selected shift':`${sample?'Sample':run.streaming?'Live feed':run.catchingUp?'Catch-up':morphReplay||stage<timeline.length?'Visual playback':'Receipt'} · ${stage}/${timeline.length}`;
    $('formationCaption').hidden=layer!=='execution';
    $('starfield').classList.toggle('formation-view',layer==='execution');
    $('nextFormation').hidden=layer!=='execution'||!morphReplay;
    const box=$('sfExecution');box.hidden=layer!=='execution';
    if(!box.hidden){
      const e=activity.at(-1),assigned=activity.filter(x=>x.kind==='work-assigned'),attachments=activity.filter(x=>x.kind==='resources-attached'&&!dropped.has(x.capabilityId));
      const explain=e?.reason||e?.purpose||e?.sourceRef||(e?.kind==='review-pending'?`Awaiting ${e.owner}; no signature or external action.`:
        e?.kind==='board-assembled'?'The supervisor returned the work board. Human decisions stay pending.':'Catalyst supervises the work against scoped synthetic site records.');
      box.replaceChildren(text('small',run.estateOnly?'CONFIGURATION · no run':`${sample?'SAMPLE':run.streaming?'LIVE EXECUTION':run.catchingUp?'CATCH-UP':stage<timeline.length?'REPLAY':'RECEIPT'} · ${run.siteId}`),
        text('h3',`${e?milestones[e.kind]?.[1]||e.kind:'Waiting for kickoff'}${e?.capabilityId?' · '+labelsForRun[e.capabilityId][0]:''}`),text('p',explain),
        text('p','Selected work: '+(assigned.map(x=>labelsForRun[x.capabilityId][0]).join(' · ')||'none yet'),'small'),
        ...attachments.map(x=>text('p',`Tool: ${x.tool} · Knowledge: ${x.knowledge} · Connector: ${x.connector}`,'small')));
    }
    $('sfPick').replaceChildren(...shown.filter(n=>focused.has(n.id)).map(n=>new Option(`${kinds[n.kind]} · ${n.title}`,n.id)));
    const history=timeline.slice(0,stage).slice(-3).reverse();
    $('sfTrace').replaceChildren(...history.map(e=>text('li',`${graph.nodes.find(n=>n.id===e.capabilityId)?.title||'Supervisor'} · ${milestones[e.kind]?.[1]||e.kind.replaceAll('-',' ')}`)));
    if(!history.length)$('sfTrace').textContent='Waiting for the first event.';
    inspect(focused.has(selection)?selection:'core');
  }
  function size(){
    const b=canvas.getBoundingClientRect();w=b.width;h=b.height;if(!w||!h)return;
    const scale=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0);paint();
  }
  function glyph(n,x,y,r){
    ctx.beginPath();
    if(n.kind==='gate'){ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();}
    else if(['site','evidence','schema','estateSite'].includes(n.kind))ctx.rect(x-r*.8,y-r*.8,1.6*r,1.6*r);
    else ctx.arc(x,y,r,0,TAU);
    if(n.kind==='person')ctx.stroke();else ctx.fill();
  }
  function paint(){
    if(!graph||!w||!h)return;
    const t=elapsed*.001,cx=w/2+panX,cy=h/2+panY,scale=Math.min(w,h)*.47/430*zoom;
    ctx.clearRect(0,0,w,h);
    const bg=ctx.createRadialGradient(w/2,h*.45,0,w/2,h*.45,Math.max(w,h)*.72);
    bg.addColorStop(0,layer==='gates'?'#351723':'#10292c');bg.addColorStop(.5,'#141c20');bg.addColorStop(1,'#1b2023');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    for(const [i,p] of dust.entries()){
      const x=((p.x*w+panX*.12*p.z)%w+w)%w,y=(((p.y-t*.006*p.z)*h+panY*.12*p.z)%h+h)%h;
      ctx.globalAlpha=(.28+.18*Math.sin(t+i))*(.4+p.z*.55);ctx.fillStyle='#badcff';ctx.beginPath();ctx.arc(x,y,.5+p.z,0,TAU);ctx.fill();
      if(i%9===0){ctx.fillRect(x-3,y-.4,6,.8);ctx.fillRect(x-.4,y-2,.8,4);}
    }
    ctx.globalAlpha=1;positions.clear();
    if(layer==='execution'){
      const cues=morph.visible;
      const phase=shiftFormation.paint(ctx,{cues,time:morph.time,labels:labelsForRun,w,h,zoom,panX,panY,palette,instant:reduce.matches||stepped,positions,selected:selection});
      const stamp=phase.join('|')+'|'+stage+'|'+sample+'|'+Boolean(run.streaming);
      if(stamp!==captionKey){
        captionKey=stamp;
        $('formationPhase').textContent=`${sample?'Sample':run.streaming?'Observed stream':'Recorded events'} · ${phase[0]}`;
        $('formationTitle').textContent=phase[1];$('formationWhy').textContent=phase[2];
      }
      return;
    }
    for(const n of shown){
      const a=n.angle+Math.sin(t*.08+n.phase)*.025,rad=n.radius*scale;
      positions.set(n.id,{x:cx+Math.cos(a)*rad,y:cy+Math.sin(a)*rad});
    }
    for(const e of paths){
      const a=positions.get(e.a),b=positions.get(e.b),lit=(hot.has(e.a)&&hot.has(e.b))||e.a===selection||e.b===selection||e.a===hover||e.b===hover;
      const bright=focused.has(e.a)&&focused.has(e.b);
      ctx.strokeStyle=lit?'#f4f6f8':bright?'#72d6cd':'#9aa4b2';ctx.lineWidth=lit?1.7:bright?.9:.55;ctx.globalAlpha=lit?.78:bright?.28:.09;
      ctx.setLineDash(e.tone==='gate'?[4,4]:[]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);
      if(bright||lit){ctx.globalAlpha=lit?.9:.65;const d=(t*.19+e.step*.13)%1;ctx.beginPath();ctx.arc(a.x+(b.x-a.x)*d,a.y+(b.y-a.y)*d,lit?2.3:1.55,0,TAU);ctx.fillStyle=e.tone==='gate'?'#fb7185':'#5eead4';ctx.fill();}
    }
    const labels=[];
    for(const n of shown){
      const {x,y}=positions.get(n.id),core=n.kind==='core',hub=n.kind==='hub',em=n.id===selection||n.id===hover;
      const active=focused.has(n.id),r=(core?12:hub?6.6:n.kind==='agent'?5.8:4.2)*(1+.08*Math.sin(t*1.6+n.phase))*clamp(.78+zoom*.24,.85,1.8);
      const color=hub?[tone.agent,tone.work,tone.governance,tone.person,tone.evidence,tone.site,tone.security,tone.observability,tone.planning][n.sector]:tone[n.kind];
      ctx.fillStyle=ctx.strokeStyle=color;ctx.globalAlpha=em?.25:active?.14:.025;ctx.beginPath();ctx.arc(x,y,r*(core?2.5:2.2),0,TAU);ctx.fill();
      ctx.globalAlpha=active||em?1:.25;ctx.lineWidth=1.6;glyph(n,x,y,r);
      if(active&&hot.has(n.id)){
        ctx.beginPath();ctx.arc(x,y,r+3+Math.sin(t*2)*1.5,0,TAU);ctx.strokeStyle=tone[n.kind];ctx.stroke();
      }
      if(n.kind==='person'&&active&&(layer==='people'||em||zoom>1.3)){
        const role=n.id.slice(7),img=imageFor(role),rr=Math.max(11,r*2.35);
        ctx.save();ctx.beginPath();ctx.arc(x,y,rr,0,TAU);ctx.clip();
        if(img.complete&&img.naturalWidth)ctx.drawImage(img,x-rr,y-rr,2*rr,2*rr);
        else{ctx.fillStyle='#553562';ctx.fillRect(x-rr,y-rr,rr*2,rr*2);ctx.fillStyle='#fff';ctx.font='bold 9px Segoe UI,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(studyPeople[role].initials,x,y);}
        ctx.restore();ctx.strokeStyle=tone.person;ctx.beginPath();ctx.arc(x,y,rr,0,TAU);ctx.stroke();
      }
      if(active&&released.has(n.id)||em){ctx.globalAlpha=.8;ctx.strokeStyle=tone[n.kind];ctx.setLineDash(released.has(n.id)?[3,3]:[]);
        ctx.beginPath();ctx.arc(x,y,r*(core?2:1.7),0,TAU);ctx.stroke();ctx.setLineDash([]);}
      if(core||em||(active&&(zoom>1.55||layer!=='all'||hub&&zoom>1.05)))labels.push({text:n.title,x,y:y+(n.kind==='person'?14:r)+5,em:em||core,hub});
    }
    // Keep hub labels readable at overview scale; more labels resolve on focus or zoom.
    ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='top';
    const used=[];
    for(const l of labels.sort((a,b)=>Number(b.em)-Number(a.em)||Number(b.hub)-Number(a.hub))){
      ctx.font=`${l.em||l.hub?'600 ':''}12px "Segoe UI",sans-serif`;const hw=ctx.measureText(l.text).width/2+3;
      if(!l.em&&used.some(q=>Math.abs(q.x-l.x)<q.hw+hw&&Math.abs(q.y-l.y)<15))continue;
      ctx.lineWidth=3;ctx.strokeStyle='#0a1119';ctx.strokeText(l.text,l.x,l.y);ctx.fillStyle=l.em?'#fff':'#cbd5e1';ctx.fillText(l.text,l.x,l.y);
      used.push({...l,hw});
    }
    ctx.globalAlpha=1;
  }
  function animate(now){frame=0;if(!visible||paused||document.hidden||!graph)return;const dt=prev?Math.min(now-prev,80):0;elapsed+=dt;prev=now;
    if(layer==='execution'){
      morph.tick(dt);
      if(stage!==morph.count){stage=morph.count;layout();}
    }
    if(flight){const f=clamp((now-flight.at)/480,0,1),k=1-(1-f)**3;
      zoom=flight.z0+(flight.z-flight.z0)*k;panX=flight.x0+(flight.x-flight.x0)*k;panY=flight.y0+(flight.y-flight.y0)*k;
      $('sfZoom').textContent=`${Math.round(zoom*100)}%`;if(f===1)flight=null;}
    paint();frame=requestAnimationFrame(animate);}
  function sync(){cancelAnimationFrame(frame);frame=0;prev=0;paint();if(visible&&!paused&&!document.hidden&&graph)frame=requestAnimationFrame(animate);}
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});observer.observe(canvas);
  new ResizeObserver(size).observe(canvas);document.addEventListener('visibilitychange',sync);
  function motion(value){paused=value;if(!paused)stepped=false;$('sfMotion').textContent=paused?'Resume motion':'Pause motion';$('sfMotion').setAttribute('aria-pressed',String(paused));sync();}
  $('sfMotion').onclick=()=>motion(!paused);reduce.addEventListener('change',()=>motion(reduce.matches));motion(paused);
  function camera(z,x=w/2,y=h/2){
    flight=null;const next=clamp(z,.55,3.8),ratio=next/zoom;panX=clamp(x-w/2-(x-w/2-panX)*ratio,-w*2,w*2);panY=clamp(y-h/2-(y-h/2-panY)*ratio,-h*2,h*2);
    zoom=next;$('sfZoom').textContent=`${Math.round(zoom*100)}%`;paint();
  }
  function reset(){zoom=.96;panX=panY=0;camera(.96);}
  function fly(id,z=2.8){
    inspect(id);const p=positions.get(id);if(!p)return;
    const weight=z<1.6?.35:1,x=(w/2+panX-p.x)*z/zoom*weight,y=(h/2+panY-p.y)*z/zoom*weight;
    if(paused||!visible){flight=null;zoom=z;panX=x;panY=y;$('sfZoom').textContent=`${Math.round(z*100)}%`;paint();return;}
    flight={z0:zoom,x0:panX,y0:panY,z,x,y,at:performance.now()};
  }
  $('sfIn').onclick=()=>camera(zoom*1.18);$('sfOut').onclick=()=>camera(zoom/1.18);$('sfHome').onclick=reset;
  canvas.ondblclick=reset;canvas.onwheel=e=>{e.preventDefault();camera(zoom*Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY);};
  function pick(x,y){let key='',distance=15;for(const [id,p] of positions){if(!focused.has(id))continue;const d=Math.hypot(p.x-x,p.y-y);if(d<distance){distance=d;key=id;}}return key;}
  canvas.onpointerdown=e=>{flight=null;drag={x:e.clientX,y:e.clientY,startX:panX,startY:panY};canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(drag){panX=clamp(drag.startX+e.clientX-drag.x,-w,w);panY=clamp(drag.startY+e.clientY-drag.y,-h,h);}else hover=pick(e.offsetX,e.offsetY);paint();};
  canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){const id=pick(e.offsetX,e.offsetY);if(id)fly(id);}drag=null;};
  canvas.onpointercancel=()=>{drag=null;};canvas.onpointerleave=()=>{hover='';paint();};
  $('sfPick').onchange=e=>fly(e.target.value);
  function watchFormation(){
    if(!run||run.streaming||run.catchingUp)return;
    $('sfScope').value='shift';rebuild();
    document.querySelector('[data-layer="execution"]').click();
    morphReplay=true;stepped=false;morph.reset();morph.append(run.trace||[]);stage=morph.count;
    selection='core';reset();layout();sync();
    $('starfield').scrollIntoView({block:'start'});
  }
  $('watchFormation').onclick=watchFormation;
  $('nextFormation').onclick=()=>{stepped=paused;morph.next();stage=morph.count;layout();};
  const stops=[['all','core',.95,'Overview'],['all','hub:0',3.6,'Delegation'],['gates','control:boundary',1.45,'Approval boundary'],['all','control:trace',1.19,'Audit spokes'],['all','core',.95,'Return to overview']];
  $('sfTour').onclick=()=>{
    if(!graph)return;
    tourStep=(tourStep+1)%stops.length;const [mode,id,z,title]=stops[tourStep];
    document.querySelector(`[data-layer="${mode}"]`).click();fly(id,z);
    $('sfTour').textContent=`${tourStep+1}/${stops.length} · ${title} · ${tourStep===stops.length-1?'Restart':'Next'}`;
  };
  for(const b of document.querySelectorAll('[data-layer]'))b.onclick=()=>{
    layer=b.dataset.layer;for(const other of document.querySelectorAll('[data-layer]')){other.classList.toggle('active',other===b);other.setAttribute('aria-pressed',String(other===b));}
    morphReplay=false;
    if(graph){stage=(run.trace||run.events).length;morph.finish();layout();}
  };
  roster();
  function rebuild(){graph=studyConstellation(run,labelsForRun,$('sfScope').value==='estate'?estate:undefined);}
  $('sfScope').onchange=()=>{if(run){rebuild();layout();}};
  return {get catalogue(){return estate;},async loadEstate(){
    const response=await fetch('/estate.json');if(!response.ok)throw Error('Study estate catalogue unavailable.');
    estate=await response.json();if(run){rebuild();layout();}return estate.contracts;
  },draw(receipt,labels,isSample){
    const same=Boolean(run&&receipt.workflowId&&run.workflowId===receipt.workflowId),wasLive=same&&(run.streaming||run.catchingUp);
    run=receipt;sample=isSample;labelsForRun=labels;rebuild();
    if(!same){morph.reset();morphReplay=false;selection='core';reset();}
    morph.append(run.trace||[]);
    if(paused||run.catchingUp||(!run.streaming&&!wasLive))morph.finish();
    stage=layer==='execution'?morph.count:(run.trace||run.events).length;
    $('watchFormation').disabled=Boolean(run.estateOnly||run.streaming||run.catchingUp);
    layout();size();sync();
  },watchFormation,isFormation:()=>layer==='execution',replay(count){stage=count;layout();}};
})();
