'use strict';
const {randomUUID}=require('node:crypto');
const {setTimeout:delay}=require('node:timers/promises');

// One bounded, operator-owned presentation run. Viewers may disconnect without cancelling execution.
function shiftHarness(execute,{now=Date.now,pause=()=>delay(850)}={}){
  const runs=new Map(),ttl=15*60*1000;
  function sweep(){
    for(const [id,r] of runs)if(r.state!=='running'&&now()-r.endedAt>=ttl)runs.delete(id);
  }
  function start(owner,scenario,site){
    sweep();
    if([...runs.values()].some(r=>r.state==='running'))return null;
    if(runs.size>=30)runs.delete(runs.keys().next().value);
    const id='shift-'+randomUUID(),r={owner,state:'running',frames:[],watchers:new Set(),endedAt:0};
    runs.set(id,r);
    const emit=(type,value)=>{
      const line=JSON.stringify({type,value})+'\n';
      r.frames.push(line);
      for(const subscriber of r.watchers)subscriber(line,type!=='event');
    };
    setImmediate(async()=>{
      try{
        const receipt=await execute(scenario,id,site,e=>emit('event',e),pause,owner);
        r.state='complete';emit('receipt',receipt);
      }catch(error){
        r.state='failed';console.error(JSON.stringify({event:'catalyst.shift.failed',workflowId:id,name:error.name}));
        emit('failure',{workflowId:id,error:'Shift failed before a verified receipt.'});
      }finally{r.endedAt=now();r.watchers.clear();}
    });
    return id;
  }
  function stream(owner,id,res){
    sweep();const r=runs.get(id);
    if(!r||r.owner!==owner)return 404;
    if(r.watchers.size>=4)return 429;
    res.writeHead(200,{'Content-Type':'application/x-ndjson','Cache-Control':'private, no-store','X-Accel-Buffering':'no',
      'X-Shift-State':r.state,'X-Shift-Buffered':String(r.frames.length)});
    res.flushHeaders();
    const write=(line,terminal)=>{if(!res.destroyed){res.write(line);if(terminal)res.end();}};
    for(const line of r.frames)write(line,false);
    if(r.state!=='running')res.end();
    else {
      r.watchers.add(write);
      res.once('close',()=>r.watchers.delete(write));
    }
    return 200;
  }
  return {start,stream};
}
module.exports={shiftHarness};
