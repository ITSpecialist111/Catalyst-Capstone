'use strict';
const {verify} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {hash} = require('./supervisor.cjs');

function challenge(run, action, decision) {
  const {actionDigest,...item} = action;
  if (!['accept-draft','return-draft'].includes(decision) || item.state !== 'awaiting-human' ||
      !item.owner || item.workflowId !== run.workflowId || item.scopeId !== run.scopeId ||
      hash(item) !== actionDigest || !Number.isSafeInteger(run.createdAt) ||
      run.expiresAt !== run.createdAt + 900000) throw new Error('Invalid review challenge');
  return JSON.stringify({purpose:'synthetic-draft-review-v1',workflowId:run.workflowId,
    actionDigest,owner:item.owner,scopeId:item.scopeId,issued:run.createdAt,expires:run.expiresAt,decision});
}
function recordDecision(dir, run, action, envelope, roster, now=Date.now()) {
  if (!Object.hasOwn(roster,envelope.reviewer)) throw new Error('Reviewer not registered');
  const principal=roster[envelope.reviewer];
  if (principal.role!==action.owner || principal.scopeId!==run.scopeId) throw new Error('Role or scope denied');
  if (now<run.createdAt || now>=run.expiresAt) throw new Error('Review expired or not yet valid');
  const body=challenge(run,action,envelope.decision);
  if(typeof envelope.signature!=='string' || !verify(null,Buffer.from(body),principal.publicKey,Buffer.from(envelope.signature,'base64')))
    throw new Error('Invalid human signature');
  const receipt={reviewer:envelope.reviewer,challenge:JSON.parse(body),signature:envelope.signature,recordedAt:now,
    state:envelope.decision==='accept-draft'?'draft-reviewed':'returned-to-owner',submitted:false};
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,`${action.actionDigest}.decision.json`),JSON.stringify(receipt,null,2),{flag:'wx'});
  return receipt;
}
function resume(dir,run,roster){
  return run.board.map(action=>{
    const file=path.join(dir,`${action.actionDigest}.decision.json`);
    if(!fs.existsSync(file)) return {capability:action.capabilityId,state:action.state,owner:action.owner};
    const saved=JSON.parse(fs.readFileSync(file,'utf8'));
    const body=challenge(run,action,saved.challenge.decision);
    const p=Object.hasOwn(roster,saved.reviewer)&&roster[saved.reviewer];
    if(!p||p.role!==action.owner||p.scopeId!==run.scopeId||JSON.stringify(saved.challenge)!==body||
        !Number.isSafeInteger(saved.recordedAt)||saved.recordedAt<run.createdAt||saved.recordedAt>=run.expiresAt||
        !verify(null,Buffer.from(body),p.publicKey,Buffer.from(saved.signature,'base64'))) throw new Error('Review evidence did not verify');
    return {capability:action.capabilityId,state:saved.challenge.decision==='accept-draft'?'draft-reviewed':'returned-to-owner',submitted:false};
  });
}
if(require.main===module){
  try {
    const [mode,runFile,capability,value]=process.argv.slice(2);
    const run=JSON.parse(fs.readFileSync(runFile,'utf8')), action=run.board.find(row=>row.capabilityId===capability);
    if(mode!=='resume'&&!action) throw new Error('Action not found');
    if(mode==='challenge') process.stdout.write(challenge(run,action,value));
    else if(mode==='record'||mode==='resume'){
      const roster=JSON.parse(fs.readFileSync(path.join(__dirname,'..','.local','reviewers.json'),'utf8'));
      const dir=path.join(__dirname,'..','receipts','decisions');
      console.log(JSON.stringify(mode==='resume'?resume(dir,run,roster):recordDecision(dir,run,action,JSON.parse(fs.readFileSync(value,'utf8')),roster),null,2));
    }else throw new Error('Expected challenge, record or resume');
  }catch(err){console.error(err.message);process.exitCode=1;}
}
module.exports={challenge,recordDecision,resume};
