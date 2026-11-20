'use strict';
function operatorFeed(now=Date.now){
  const rows=[];let seq=0;
  const append=(owner,trace,source,action,outcome,detail={})=>{
    rows.push({owner,row:{seq:++seq,at:now(),trace,source,action,outcome,...detail}});
    if(rows.length>500)rows.shift();
  };
  return {
    shift(owner,e){append(owner,e.workflowId,'Supervisor',e.kind,'observed',{site:e.siteId,step:e.seq,elapsedMs:e.elapsedMs,...(e.capabilityId?{capability:e.capabilityId}:{})});},
    voice(owner,trace,action){append(owner,trace,'Azure Voice Live',action,'confirmed');},
    proof(owner,trace,provider,state){append(owner,trace,'Readiness probe',provider,state);},
    read(owner){const cutoff=now()-15*60*1000;return rows.filter(x=>x.owner===owner&&x.row.at>=cutoff).map(x=>x.row).reverse();}
  };
}
module.exports={operatorFeed};
