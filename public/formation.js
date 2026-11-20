'use strict';
// A presentation clock for observed checkpoints. No scheduled cue can exist without a trace event.
const shiftFormation=(()=>{
  const dwell={'shift-started':550,'plan-selected':500,'work-assigned':640,'role-opened':780,
    'resources-attached':1450,'source-read':620,'resources-released':580,'role-released':520,
    'evidence-bound':300,'review-pending':580,'board-assembled':500};
  const clamp=x=>Math.max(0,Math.min(1,x));
  function ease(t){t=clamp(t);return t*t*(3-2*t);}
  function clock(){
    let cues=[],t=0;
    return {
      reset(){cues=[];t=0;},
      append(events){for(let i=cues.length;i<events.length;i++){
        const prev=cues.at(-1),at=prev?Math.max(t,prev.at+(dwell[prev.e.kind]||90)):t;
        cues.push({e:events[i],at});
      }},
      tick(ms){t+=Math.max(0,ms);},finish(){if(cues.length)t=cues.at(-1).at+1000;},
      next(){const c=cues.find(x=>x.at>t);if(c)t=c.at;else if(cues.length)t=Math.max(t,cues.at(-1).at+1000);},
      get count(){return cues.filter(c=>c.at<=t).length;},
      get visible(){return cues.filter(c=>c.at<=t);},get time(){return t;}
    };
  }
  function branch(cues,time,k,instant=false){
    const active=cues.filter(c=>c.e.capabilityId===k&&c.at<=time);
    const find=kind=>active.find(c=>c.e.kind===kind);
    const ramp=(cue,ms,delay=0)=>!cue?0:instant?1:ease((time-cue.at-delay)/ms);
    const assigned=find('work-assigned'),born=find('role-opened')||find('scope-verified'),bindings=find('resources-attached'),
      read=find('source-read'),detach=find('resources-released'),retire=find('role-released'),proof=find('evidence-bound'),gate=find('review-pending');
    return {assigned,born,bindings,gate,proof,reason:assigned?.e.reason,route:ramp(assigned,575),
      bud:ramp(born,660),dissolve:ramp(retire,490),returning:ramp(read,550),
      parts:[0,1,2].map(i=>ramp(bindings,560,i*230)*(1-ramp(detach,340,(2-i)*78))),
      handoff:ramp(gate,520),seal:ramp(proof,300)};
  }
  function describe(cues,labels){
    const e=cues.at(-1)?.e,k=e?.capabilityId,title=labels[k]?.[0]||'Catalyst';
    const proposal=cues.find(c=>c.e.kind==='work-assigned'&&c.e.capabilityId===k)?.e;
    const binding=cues.find(c=>c.e.kind==='resources-attached'&&c.e.capabilityId===k)?.e;
    switch(e?.kind){
      case 'work-assigned':return ['01 / ROUTE',`Route to ${title}`,e.reason+(e.tool?` Needs: ${e.tool} + ${e.knowledge}.`:'')];
      case 'role-opened':return ['02 / FORM',`${title} forms`,e.purpose||proposal?.reason];
      case 'scope-verified':return ['02 / SCOPE',`${title} is in scope`,proposal?.reason];
      case 'resources-attached':return ['03 / EQUIP',`Equip ${title}`,`${e.tool} · ${e.knowledge} · ${e.connector}`];
      case 'source-read':return ['04 / READ',`${title} returns evidence`,e.sourceRef];
      case 'resources-released':return ['05 / RETRACT',`Release task bindings`,`${binding?.tool||'Tool'}, knowledge and connector are no longer bound.`];
      case 'role-released':return ['05 / RETIRE',`${title} retires`,'The temporary role ends. Its finding stays with the supervisor.'];
      case 'review-pending':return ['06 / HANDOFF','A person owns the next decision',`${title} → ${e.owner.replaceAll('-',' ')}. No decision or signature inferred.`];
      case 'board-assembled':return ['07 / RECEIPT','Shift assembled','Evidence stays on the board. Pending decisions stay with their owners.'];
      case 'evidence-bound':return ['05 / RECORD','Preserve the finding',`${title} · source references bound to the work item.`];
      case 'missing-signal':return ['06 / HOLD','Stop at a missing signal','No missing fact is inferred.'];
      default:return ['01 / ASSESS','Catalyst reviews the site signals','Only work selected by the supervisor will form a branch.'];
    }
  }
  function paint(ctx,{cues,time,labels,w,h,zoom,panX,panY,palette,instant,positions,selected}){
    positions.clear();
    const lanes=Object.keys(labels),cy=h*.50,cx=w*.19;
    const point=(x,y)=>({x:w/2+(x-w/2)*zoom+panX,y:h/2+(y-h/2)*zoom+panY});
    const center=point(cx,cy),R=Math.max(15,Math.min(w/36,27))*zoom;
    const put=(id,p)=>positions.set(id,p);
    const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
    const curve=(a,b,t,bend)=>{const p=mix(a,b,t);p.y+=4*bend*t*(1-t);return p;};
    function path(a,b,progress,bend,color,alpha,dashes=[]){
      if(progress<=0)return;const end=curve(a,b,progress,bend);
      ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.setLineDash(dashes);
      ctx.beginPath();ctx.moveTo(a.x,a.y);
      ctx.quadraticCurveTo(a.x+(b.x-a.x)*progress/2,a.y+((b.y-a.y)/2+2*bend)*progress,end.x,end.y);
      ctx.stroke();ctx.setLineDash([]);
    }
    function ring(p,r,color,alpha,dash=[]){
      if(r<=0)return;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=1.3;
      ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
    }
    function orb(p,r,color,alpha,wobble=0){
      if(r<.1)return;
      ctx.globalAlpha=.22*alpha;const glow=ctx.createRadialGradient(p.x,p.y,r*.15,p.x,p.y,2.4*r);
      glow.addColorStop(0,color);glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(p.x-2.4*r,p.y-2.4*r,r*4.8,r*4.8);
      ctx.beginPath();ctx.ellipse(p.x,p.y,r*(1+wobble*.18),r*(1-wobble*.14),0,0,Math.PI*2);
      const skin=ctx.createRadialGradient(p.x-r*.3,p.y-r*.4,0,p.x,p.y,r*1.1);
      skin.addColorStop(0,palette.light);skin.addColorStop(.24,color);skin.addColorStop(1,palette.surface);
      ctx.fillStyle=skin;ctx.globalAlpha=alpha;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.3;ctx.stroke();
    }
    function label(value,x,y,align='center',small=false,alpha=1){
      ctx.font=`${small?'500 10':'600 12'}px "Segoe UI",sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';
      ctx.lineWidth=3.5;ctx.strokeStyle=palette.surface;ctx.globalAlpha=alpha;ctx.strokeText(value,x,y);
      ctx.fillStyle=small?palette.muted:palette.light;ctx.fillText(value,x,y);
    }
    const phase=describe(cues,labels),latest=cues.at(-1)?.e;
    ctx.save();put('core',center);
    for(const [i,k] of lanes.entries()){
      const b=branch(cues,time,k,instant);if(!b.assigned)continue;
      const yf=.17+i*.166, dock=point(w*(.43+.06*Math.sin(i*Math.PI/4)),h*yf);
      const bend=(yf-.5)*h*.20*zoom,lit=latest?.capabilityId===k, color=labels[k][1]==='Specialist'?palette.specialist:palette.tool;
      path(center,dock,b.route,bend,palette.route,b.born ? .38 : .77,[3,6]);
      if(!b.born){
        const tip=curve(center,dock,b.route,bend);
        orb(tip,3.8*zoom,palette.route,1);ring(dock,13*zoom,palette.route,b.route*.75,[2,5]);put('assignment:'+k,tip);
      }else{
        const seed=curve(center,dock,b.bud,bend),swell=Math.sin(Math.PI*b.bud);
        const size=(4+(labels[k][1]==='Specialist'?17:11)*b.bud)*(1-.78*b.dissolve)*zoom;
        // A short, tapered membrane joins the nucleus to the core until it pinches off.
        if(b.bud>0&&b.bud<.55){
          const dx=seed.x-center.x,dy=seed.y-center.y,d=Math.hypot(dx,dy),nx=-dy/(d||1),ny=dx/(d||1);
          const mid=mix(center,seed,.5),neck=(1-b.bud/.55)*R*.25;
          ctx.globalAlpha=.55;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(center.x+nx*R*.5,center.y+ny*R*.5);
          ctx.quadraticCurveTo(mid.x+nx*neck,mid.y+ny*neck,seed.x+nx*size*.6,seed.y+ny*size*.6);
          ctx.lineTo(seed.x-nx*size*.6,seed.y-ny*size*.6);ctx.quadraticCurveTo(mid.x-nx*neck,mid.y-ny*neck,center.x-nx*R*.5,center.y-ny*R*.5);ctx.fill();
        }
        orb(seed,size,color,1-.28*b.dissolve,swell);ring(seed,size+4,color,lit?.8:.32,b.dissolve?[2,4]:[]);
        put(k,seed);put('assignment:'+k,dock);
        if(b.bindings){
          const parts=[['instrument','TOOL',b.bindings.e.tool,palette.tool],['knowledge','KNOWLEDGE',b.bindings.e.knowledge,palette.knowledge],['connector','CONNECTOR',b.bindings.e.connector,palette.route]];
          for(const [j,[kind,type,name,tone]] of parts.entries()){
            const t=b.parts[j];if(t<.012)continue;
            const attachY=Math.max(70,Math.min(h-70,h*yf));
            const tip=point(w*.735,attachY+(j-1)*Math.min(h*.11,46)),p=curve(seed,tip,t,(j-1)*10*zoom);
            path(seed,tip,t,(j-1)*10*zoom,tone,.75);orb(p,(6+1.5*j)*zoom*t,tone,t);
            if(t>.4){label(type,p.x+12,p.y-8,'left',true,t);label(name,p.x+12,p.y+6,'left',false,t);}
            put(`binding:${k}:${kind}`,p);
          }
        }
        if(b.returning>0&&b.returning<1)orb(curve(dock,center,b.returning,bend),4.8*zoom,palette.knowledge,1);
        if(b.proof){
          const seal=curve(dock,center,.28,bend*.35);
          ring(seal,5.5*zoom*b.seal,palette.knowledge,.9);
          orb(seal,2.7*zoom*b.seal,palette.knowledge,.95);
        }
        if(b.gate){
          const target=point(w*.71,h*yf),p=curve(dock,target,b.handoff,10);
          path(dock,target,b.handoff,10,palette.gate,.75,[5,3]);ring(p,7*zoom*b.handoff,palette.gate,.95);
          if(b.handoff>.45)label(b.gate.e.owner.replaceAll('-',' '),p.x+12,p.y,'left',true,b.handoff);
          put('gate:'+k,p);put('person:'+b.gate.e.owner,p);
        }
      }
      const textAlpha=b.born?1:b.route;
      label(labels[k][0],dock.x,dock.y+(labels[k][1]==='Specialist'?29:23)*zoom,'center',false,textAlpha);
      if(selected===k&&b.born)ring(dock,21*zoom,palette.light,.8);
    }
    const rhythm=instant?0:(1+Math.sin(time*.004))/2;
    ring(center,R*(1.22+.24*rhythm),palette.route,.48);
    orb(center,R*(1+.045*rhythm),palette.route,1);label('C',center.x,center.y);label('Catalyst',center.x,center.y+R+17);
    ctx.restore();return phase;
  }
  return {clock,branch,ease,describe,paint};
})();
if(typeof module!=='undefined')module.exports=shiftFormation;
