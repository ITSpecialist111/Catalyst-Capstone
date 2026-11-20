'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {liveVoice}=require('../src/azure-live-voice.cjs');
const origin='https://test.invalid';
test('a voice briefing uses only the operator-owned receipt and rejects a missing receipt before provider access',async()=>{
  const {workday}=require('../src/supervisor.cjs'),id='shift-'+require('node:crypto').randomUUID();
  const r=await workday('missing',id,Date.now(),'DE-01');r.provenance='synthetic-site-fixtures';
  const sent=[];let grants=0;const v=liveVoice({env:{AZURE_CLIENT_ID:'fixture',CATALYST_VOICE_MODE:'supervised',CATALYST_VOICE_ORIGIN:origin},
    findReceipt:(owner,k)=>owner==='a'&&k===id?r:null,getToken:async()=>{grants++;return {token:'fixture'};},
    connect:()=>({close(){},async exchange(msg,fn){sent.push(...msg);if(msg[0].type==='session.update')return fn({type:'session.updated',session:{}});
      fn({type:'response.audio.delta',delta:'AAAA'});return fn({type:'response.done',response:{status:'completed'}});}})});
  try{
    const start={confirm:true,mode:'audio',workflowId:id};
    await assert.rejects(v.act('b','POST','start',start,origin),/receipt unavailable/);assert.equal(grants,0);
    const session=await v.act('a','POST','start',start,origin);assert.match(sent[0].session.instructions,/DE-01/);assert.match(sent[0].session.instructions,/Missing cohortBehind/);
    assert.doesNotMatch(sent[0].session.instructions,/Belgian|actionDigest|synthetic-sponsor/);assert.deepEqual(sent[0].session.tools,[]);
    await assert.rejects(v.act('a','POST','turn',{id:session.id,question:'delegation'},origin),/preset/);
    await v.act('a','POST','turn',{id:session.id,question:'handoffs'},origin);assert.match(sent[1].item.content[0].text,/missing/);
  }finally{v.close();}
});
test('operator sessions require consent, keep provider settings server-owned, and cannot be shared or extended',async()=>{
  const sent=[],pcm=Buffer.alloc(5000,11).toString('base64');let closed=0;
  const v=liveVoice({env:{AZURE_CLIENT_ID:'fixture',CATALYST_VOICE_MODE:'supervised',CATALYST_VOICE_ORIGIN:origin},
    getToken:async()=>({token:'fixture'}),connect:()=>({close:()=>closed++,async exchange(commands,consume){
      sent.push(...commands);
      if(commands[0].type==='session.update')return consume({type:'session.updated',session:{}});
      consume({type:'response.audio_transcript.delta',delta:'Synthetic handoff.'});
      consume({type:'response.audio.delta',delta:pcm});return consume({type:'response.done',response:{status:'completed'}});
    }})});
  const act=(op,data,owner='owner',from=origin)=>v.act(owner,'POST',op,data,from);
  const start={mode:'audio',confirm:true};
  await assert.rejects(act('start',start,'a','https://other.invalid'),/origin/);
  await assert.rejects(act('start',{...start,confirm:false}),/Confirm/);assert.equal(sent.length,0);
  const {id}=await act('start',start);await assert.rejects(act('start',start),/active/);
  await assert.rejects(act('turn',{id,question:'delegation'},'someone-else'),/unavailable/);
  await assert.rejects(act('turn',{id,question:'delegation',tools:['send']}),/preset/);
  assert.deepEqual(sent[0].session.tools,[]);
  for(const payload of [{id,question:'delegation'},{id,pcm},{id,question:'delegation'}]){
    const r=await act('turn',payload);assert.equal(r.pcm,pcm);assert.equal(r.audioBytes,5000);
  }
  await assert.rejects(act('turn',{id,pcm}),/unavailable/);
  assert.equal((await act('end',{id})).state,'bridge-closed');assert.equal(closed,1);
  await assert.rejects(act('turn',{id,pcm}),/unavailable/);
});
test('avatar cannot declare readiness without a TURN relay or accept a turn before negotiation',async()=>{
  let relay=false;const v=liveVoice({env:{AZURE_CLIENT_ID:'fixture',CATALYST_VOICE_MODE:'supervised',CATALYST_VOICE_ORIGIN:origin},getToken:async()=>({token:'fixture'}),
    connect:()=>({close(){},async exchange(_,consume){return consume({type:'session.updated',session:{avatar:{ice_servers:[{urls:relay?'turn:example.invalid':'stun:example.invalid'}]}}});}})});
  const act=(op,data)=>v.act('a','POST',op,data,origin);
  try{
    await assert.rejects(act('start',{mode:'avatar',confirm:true}),/no avatar relay/);
    relay=true;const {id}=await act('start',{mode:'avatar',confirm:true});
    await assert.rejects(act('turn',{id,question:'delegation'}),/unavailable/);
  }finally{v.close();}
});
