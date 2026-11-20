// Only an offline, fixed scenario can supply the public preview. Never extract receipts from operator storage.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {workday}=require('../src/supervisor.cjs');
workday('pressure','sample-shift',0,'BE-01').then(r=>{
  const {board,events,holds,ledger,siteId,scenario,workflowId}=r;
  const sample={siteId,scenario,workflowId,sample:true,board:board.map(({capabilityId,owner,state,summary,sources,autonomy})=>
    ({capabilityId,owner,state,summary,sources,autonomy})),events,holds,trace:r.trace.map(e=>{
      const keys=['seq','workflowId','siteId','kind','capabilityId','reason','tool','knowledge','knowledgeRef','connector','sourceRef','owner','purpose'];
      return Object.fromEntries(keys.filter(k=>Object.hasOwn(e,k)).map(k=>[k,e[k]]));
    }),ledger:{...ledger,durationMs:null}};
  fs.writeFileSync(path.join(__dirname,'..','public','sample.json'),JSON.stringify(sample,null,2)+'\n');
}).catch(e=>{console.error(e.message);process.exitCode=1;});
