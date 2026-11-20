'use strict';
const panels=(()=>{
  const $=id=>document.getElementById(id);
  const label={
    'startup.check':['Site Start-Up','Tool','Check delegation and activation documentation.'],
    'recruitment.review':['Recruitment Support','Specialist','Route an aggregate recruitment shortfall to site staff.'],
    'monitoring.schedule':['Risk-Based Monitoring','Service','Schedule a reversible internal remote review.'],
    'query.route':['Query Resolution','Tool','Draft an administrative clarification without writing to EDC.'],
    'ctis.prepare':['CTIS Preparation','Specialist','Prepare the cover checklist; only the sponsor can sign.']
  };
  const name=k=>label[k]?.[0]||k;
  const human=s=>String(s||'Supervisor').replaceAll('-',' ');
  let mindRun,kind='all',mindWorkflow;
  function node(t,txt,cls){const n=document.createElement(t);if(cls)n.className=cls;if(txt!==null)n.textContent=txt;return n;}
  function group(t,cls,...kids){const n=node(t,null,cls);n.append(...kids);return n;}
  function badge(id,txt,level){const n=$(id);n.className='status-dot '+level;n.textContent=txt;}
  function record(title,body,cls=''){return group('div','record '+cls,node('b',title),node('p',body,'small'));}
  function timeline(run,sample,pending=false){
    mindRun=run;eventList();
    $('runTimeline').replaceChildren(...(run.trace||[]).map(e=>{
      const title=`${e.seq}. ${milestones[e.kind]?.[1]||e.kind}`;
      const d=group('details','agent-event',node('summary',`${title} · ${e.capabilityId?name(e.capabilityId):'Study supervisor'}`),
        node('div',`${sample?'Illustrative sample':'Observed checkpoint'} · ${e.workflowId} · ${e.siteId}${Number.isFinite(e.elapsedMs)?` · +${e.elapsedMs} ms`:''}`,'agent-details'));
      return d;
    }));
    starfield.draw(run,label,sample);
    $('play').disabled=pending;$('sfTour').disabled=pending;
  }
  function eventList(){
    const r=mindRun;if(!r)return;
    const category={'plan-selected':'plan','work-assigned':'plan','resources-attached':'tool','source-read':'result','role-opened':'specialist','role-released':'specialist','review-pending':'gates','missing-signal':'gates'};
    const list=r.trace.filter(e=>kind==='all'||kind===category[e.kind]);
    const prefix=r.sample?'Sample':r.streaming?'Live stream':r.catchingUp?'Buffered checkpoints':'Run receipt';
    const external=['messages','llm','discovery','mcp','graph'].includes(kind);
    const open=new Set(mindWorkflow===r.workflowId?[...$('events').querySelectorAll('details[open]')].map(d=>d.dataset.seq):[]);
    mindWorkflow=r.workflowId;
    $('mindBasis').textContent=`${prefix} · ${r.siteId} · ${r.workflowId}. ${
      external?'This supervisor feed is not connected to that event source. No tenant-wide activity is inferred.':'Counts come from ordered shift checkpoints. Expand a row for its source and timing.'}`;
    $('events').replaceChildren(...list.map(e=>{
      const d=group('details','agent-event '+(category[e.kind]==='result'?'tool-result ok':'tool-call'),
        group('summary','',node('span',`Step ${e.seq}`,'agent-time'),node('span',label[e.capabilityId]?.[1]||'Supervisor','agent-kind'),node('span',e.capabilityId?name(e.capabilityId):'Catalyst','agent-label'),node('span',milestones[e.kind]?.[1]||human(e.kind),'agent-chip')),
        node('div',[e.workflowId,e.siteId,Number.isFinite(e.elapsedMs)?`+${e.elapsedMs} ms from kickoff`:null,e.reason,e.tool,e.connector,e.sourceRef,e.knowledgeRef,e.purpose,e.owner].filter(Boolean).join(' · '),'agent-details'));
      d.dataset.seq=String(e.seq);d.open=open.has(d.dataset.seq);return d;
    }),...(!list.length?[node('p',external?'Not instrumented in this feed.':'No matching checkpoints in this shift.','small')]:[]));
    badge('mindBadge',`${prefix} · ${list.length}/${r.trace.length} checkpoints`,r.sample?'partial':'ready');
  }
  function clearMind(note){
    mindRun=null;mindWorkflow=null;$('events').replaceChildren();
    $('mindBasis').textContent=note;badge('mindBadge','Awaiting receipt','partial');
  }
  document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{
    if(!mindRun)return;
    document.querySelectorAll('[data-kind]').forEach(n=>{n.classList.toggle('active',n===b);n.setAttribute('aria-pressed',String(n===b));});
    kind=b.dataset.kind;eventList();
  });
  function draw(run,sample,recorded=false){
    const r=run,gated=r.board.filter(x=>x.state==='awaiting-human'),l=r.ledger,mode=sample?'Sample shift':recorded?'Recorded shift':'Completed live shift';
    badge('modeBadge',sample?'Sample preview':'Operator view',sample?'partial':'ready');badge('runBadge',mode,sample?'partial':'ready');
    $('runBoundary').textContent=sample?'Public, offline example of a pressure shift. No live service was called.':
      `${recorded?'Recorded':'Operator-run'} synthetic shift · ${r.siteId} · ${r.workflowId}. Runtime revision: ${r.revision||'not reported'}.`;
    $('date').textContent=sample?'Sample · Belgium':new Date(r.createdAt).toLocaleDateString();
    $('completed').textContent=r.board.filter(x=>x.state==='checked'||x.state==='scheduled-locally').length;$('progress').textContent=l.temporaryRoles;$('blocked').textContent=gated.length;
    $('heading').textContent=`${mode} · ${r.siteId} · ${r.board.length} work items, ${gated.length} human decisions pending`;
    $('numbers').textContent=`${l.temporaryRoles} temporary roles. Findings are source-linked; this digest has not been sent externally.`;
    $('holds').textContent=r.holds.join('; ');
    badge('costBadge',sample?'Illustration':'Shift receipt',sample?'partial':'ready');badge('mindBadge',`${r.events.length} ${sample?'sample':'observed'} events`,sample?'partial':'ready');
    $('costMetrics').replaceChildren(...[[l.inputTokens,'input tokens'],[l.outputTokens,'output tokens'],[l.modelCalls,'model calls'],[`USD ${l.inferenceUsd}`,'inference cost'],[sample?'—':`${l.durationMs} ms`,'processing time']].map(([v,k])=>group('div','cost-card',node('b',String(v)),node('span',k))));
    $('costBasis').textContent=`Deterministic operations; costs exclude hosting, avatar and people.${r.routing?.selected?` Separate illustrative drafting profile: ${r.routing.selected}.`:''}`;
    $('agents').replaceChildren(...Object.entries(label).map(([k,[title,type,job]])=>{
      const item=r.board.find(x=>x.capabilityId===k);return group('div','subagent-card '+(!item?'not-active':type==='Specialist'?'':'bridge'),
        group('div','subagent-head',node('b',title),node('span',type,'subagent-stage')),node('p',job),node('div',!item?'Not requested this shift':type==='Specialist'?'Created for task · released':'Invoked this shift','subagent-caps'));
    }));
    $('audit').replaceChildren(record(mode,r.workflowId+' · '+r.siteId+' · '+r.scenario),...r.board.map(x=>record(name(x.capabilityId),`${x.autonomy} · ${human(x.state)} · ${x.sources.join(', ')}`,x.owner?'blocked':'completed')));
    $('humanQueue').replaceChildren(...(gated.length?gated.map(x=>record(`${human(x.owner)} · ${name(x.capabilityId)}`,x.summary,'blocked')):[record('No pending human decisions','This shift did not request a regulated decision.')]));
    kanban(r);
    timeline(r,sample);
  }
  function chips(...v){return group('div','kanban-meta',...v.filter(Boolean).map(t=>node('span',t,'kanban-chip')));}
  function kanban(r){
    const tr=r.trace||[],at=(k,id)=>tr.find(e=>e.kind===k&&e.capabilityId===id)||{};
    const hold=r.holds||[];
    const lanes=[
      ['hold','Evidence hold','A signal was missing. Nothing is inferred.','waiting',null],
      ['awaiting-human','Waiting on a human','Needs the named owner. Catalyst cannot decide.','review',x=>x.state==='awaiting-human'],
      ['scheduled-locally','Scheduled locally','Reversible internal task only.','active',x=>x.state==='scheduled-locally'],
      ['checked','Checked','Evidence read; no action needed.','done',x=>x.state==='checked'],
      ['queue','Not requested this shift','Available next shift when its signal appears.','queue',null]
    ];
    const items=r.board.length,gated=r.board.filter(x=>x.state==='awaiting-human').length;
    $('kanbanSummary').replaceChildren(...[
      [gated?`${gated} decision${gated===1?'':'s'} for humans`:hold.length?'Resolve the evidence hold':'No human decision pending','Next action'],
      [String(items),'Assigned items'],[String(gated),'Waiting on human'],[String(hold.length),'Evidence holds'],
      [String(r.board.filter(x=>x.state!=='awaiting-human').length),'Done or scheduled'],
      [String(r.ledger?.temporaryRoles??0),'Temporary specialists']
    ].map(([v,k])=>group('div','kanban-summary-item',node('b',v),node('span',k))));
    $('board').replaceChildren(...lanes.map(([id,title,intent,cls,test])=>{
      let cards;
      if(id==='hold')cards=hold.map(h=>group('article','kanban-card waiting',node('b',h.replace(/^Missing (\w+) signal:.*/,'Missing $1 signal')),node('p',h),chips('Study lead','Not inferred')));
      else if(id==='queue')cards=Object.keys(label).filter(k=>!r.board.some(x=>x.capabilityId===k)).map(k=>group('article','kanban-card queue',node('b',name(k)),node('p',label[k][2]),chips(label[k][1],'Not assigned')));
      else cards=r.board.filter(test).map(x=>{
        const w=at('work-assigned',x.capabilityId),s=at('role-opened',x.capabilityId),done=at('source-read',x.capabilityId);
        return group('article','kanban-card '+cls,
          group('div','kanban-card-title',node('b',name(x.capabilityId)),node('span',human(x.state),'status-dot '+(id==='awaiting-human'?'partial':'ready'))),
          node('p',x.summary),
          chips(x.autonomy,x.owner?`Owner: ${human(x.owner)}`:'No human owner',`${label[x.capabilityId]?.[1]||'Tool'}`,Number.isFinite(done.elapsedMs)?`+${Math.round(done.elapsedMs)} ms`:''),
          chips(w.tool,w.knowledge,s.purpose?'Temporary specialist':'',`${(x.sources||[]).length} sources`),
          node('p',`Why: ${w.reason||'Selected by the shift plan.'} Digest ${String(x.actionDigest||'').slice(0,10)}`,'small'));
      });
      return group('div','kanban-column',group('div','kanban-column-head',group('div','',node('b',title),node('span',intent)),node('b',String(cards.length),'kanban-count')),
        group('div','kanban-cards',...(cards.length?cards:[node('div','Clear','kanban-empty')])));
    }));
  }
  function showEstate(){
    starfield.draw({estateOnly:true,board:[],events:[],trace:[]},label,false);
  }
  function beginShift(){
    clearMind('Awaiting the first checkpoint of this shift.');
    for(const id of ['completed','progress','blocked'])$(id).textContent='—';
    for(const id of ['board','kanbanSummary','audit','agents','costMetrics','costBasis','holds','numbers','humanQueue','runTimeline'])$(id).replaceChildren();
    $('heading').textContent='No final digest yet';badge('runBadge','Starting shift','partial');badge('costBadge','Awaiting receipt','partial');
    $('runBoundary').textContent='Only streamed checkpoints are available until the final receipt is verified.';
  }
  return {draw,graph:starfield.replay,record,badge,timeline,clearMind,showEstate,beginShift};
})();
