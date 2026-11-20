'use strict';
const {randomUUID}=require('node:crypto');
const {ManagedIdentityCredential}=require('@azure/identity');
const WS=require('ws');
const url='wss://ais-catalyst-dev-943d.services.ai.azure.com/voice-live/realtime?api-version=2025-10-01&model=gpt-4o-mini';
const scope='https://cognitiveservices.azure.com/.default';
const question='At the fictional Belgian site the delegation log is missing. Who follows up, and can Catalyst activate the site?';
const briefPrompts=Object.freeze({
  summary:'Brief the sponsor on this site shift. State the site and what actually happened.',
  flux:'Why were temporary roles needed or not needed? Use only the selected assignments and role count.',
  handoffs:'What remains with humans and what evidence is missing? Never imply a handoff has been approved.'
});
const instructions='You are Catalyst, an AI-generated clinical study operations presenter. This is a fictional Belgian trial site. Its delegation log is missing: the site lead must obtain it; Catalyst cannot activate the site. Sponsor staff own sign-off. Briefly answer questions about this synthetic case only, in at most two short sentences. Do not request or repeat personal data. You cannot contact anyone, prescribe, approve or submit. No tools.';
const fail=(status,message)=>Object.assign(Error(message),{status});
function transport(token){
  const ws=new WS(url,{headers:{Authorization:'Bearer '+token},handshakeTimeout:8000,maxPayload:1024*1024,perMessageDeflate:false});
  let pending=null,closed=false;
  const reject=e=>{if(pending){clearTimeout(pending.timer);pending.no(e);pending=null;}};
  const safeError=()=>fail(502,'Azure Voice Live did not confirm the operation');
  ws.on('error',()=>{closed=true;reject(safeError());});
  ws.on('close',()=>{closed=true;reject(safeError());});
  ws.on('message',raw=>{
    try {const e=JSON.parse(raw);
      if(e.type==='error'){reject(safeError());ws.terminate();return;}
      const p=pending;if(!p)return;
      const v=p.consume(e);if(v!==undefined){pending=null;clearTimeout(p.timer);p.ok(v);}
    }catch{reject(safeError());ws.terminate();}
  });
  function exchange(messages,consume){
    return new Promise((ok,no)=>{
      if(closed||pending)return no(fail(409,'Voice channel unavailable or busy'));
      const timer=setTimeout(()=>{reject(fail(504,'Azure Voice Live timed out'));ws.terminate();},22000);timer.unref();
      pending={ok,no,timer,consume};
      const send=()=>{try{for(const msg of messages)ws.send(JSON.stringify(msg));}catch{reject(safeError());}};
      if(ws.readyState===WS.CONNECTING)ws.once('open',send);else send();
    });
  }
  return {exchange,close(){closed=true;reject(fail(410,'Voice session ended'));ws.terminate();}};
}
function liveVoice({env=process.env,connect=transport,getToken,now=Date.now,observe=()=>{},findReceipt=()=>null}={}){
  let active,lastStarts=[],mi;
  const origin=()=>env.CATALYST_VOICE_ORIGIN||'';
  const enabled=()=>env.CATALYST_VOICE_MODE==='supervised'&&/^https:\/\/[a-z0-9.-]+$/.test(origin())&&Boolean(env.AZURE_CLIENT_ID);
  const stop=s=>{if(s){clearTimeout(s.timer);s.ended=true;s.socket?.close();if(active===s)active=null;}};
  async function act(owner,method,op,data,from){
    if(method==='GET'&&op==='status')return {enabled:enabled(),provider:'Azure Voice Live',model:'gpt-4o-mini',maxSeconds:90,maxTurns:3};
    if(method!=='POST'||!['start','offer','turn','end'].includes(op))throw fail(404,'Unknown voice action');
    if(!enabled()||from!==origin()||!owner)throw fail(403,'Voice disabled or origin denied');
    if(!data||typeof data!=='object'||Array.isArray(data))throw fail(400,'Invalid voice request');
    const only=(...keys)=>Object.keys(data).length===keys.length&&keys.every(k=>Object.hasOwn(data,k));
    if(op==='start'){
      const briefing=only('confirm','mode','workflowId');
      if(!(only('confirm','mode')||briefing)||data.confirm!==true||!['avatar','audio'].includes(data.mode))throw fail(400,'Confirm a synthetic voice or avatar session');
      let context=instructions;
      if(briefing){
        if(!/^shift-[a-f0-9-]{36}$/.test(data.workflowId))throw fail(400,'Invalid receipt identifier');
        const r=findReceipt(owner,data.workflowId);
        if(!r||r.workflowId!==data.workflowId||r.provenance!=='synthetic-site-fixtures')throw fail(404,'Selected receipt unavailable on this replica; no session started');
        context='You are Catalyst, an AI-generated clinical study operations presenter. Answer in at most two short sentences, in plain language, using only this completed synthetic shift. Only report outcomes in the receipt. An awaiting-human item is not an approval. A local scheduled review is not an external booking. Do not prescribe, contact, sign or submit. No tools. Receipt: '+JSON.stringify({
          site:r.siteId,scenario:r.scenario,temporaryRoles:r.ledger.temporaryRoles,shiftModelCalls:r.ledger.modelCalls,
          work:r.board.map(w=>({task:w.capabilityId,state:w.state,owner:w.owner,summary:w.summary})),holds:r.holds
        });
      }
      lastStarts=lastStarts.filter(t=>now()-t<3600000);
      if(active||lastStarts.length>=8)throw fail(429,'Voice session active or hourly limit reached');
      lastStarts.push(now());
      const s=active={id:randomUUID(),trace:randomUUID(),owner,mode:data.mode,briefing,turns:0,phase:'starting',ended:false};
      s.timer=setTimeout(()=>stop(s),90000);s.timer.unref();
      try{
        const token=getToken?await getToken():await (mi??=new ManagedIdentityCredential({clientId:env.AZURE_CLIENT_ID})).getToken(scope,{abortSignal:AbortSignal.timeout(6000)});
        if(s.ended)throw fail(410,'Voice session expired');
        s.socket=connect(token.token);
        const avatar=s.mode==='avatar'?{avatar:{character:'lisa',style:'casual-sitting',customized:false,video:{codec:'h264',bitrate:900000}}}:{};
        const cfg=await s.socket.exchange([{type:'session.update',session:{modalities:['text','audio'],instructions:context,turn_detection:null,
          voice:{type:'azure-standard',name:'en-US-AvaNeural'},input_audio_format:'pcm16',input_audio_sampling_rate:24000,output_audio_format:'pcm16',tools:[],...avatar}}],
          e=>e.type==='session.updated'?e.session:undefined);
        const relay=(cfg.avatar?.ice_servers||[]).flatMap(r=>{
          const urls=[].concat(r.urls||[]).filter(x=>typeof x==='string'&&/^turns?:[a-z0-9.-]+(?::\d+)?(?:\?transport=(?:udp|tcp))?$/i.test(x));
          return urls.length?[{urls,username:r.username,credential:r.credential}]:[];
        });
        if(s.mode==='avatar'&&!relay.length)throw fail(502,'Azure returned no avatar relay');
        s.phase=s.mode==='avatar'?'offer':'ready';observe(owner,s.trace,'session configured');return {id:s.id,mode:s.mode,iceServers:relay};
      }catch(e){stop(s);throw e;}
    }
    const s=active;if(!s||s.owner!==owner||s.id!==data.id)throw fail(404,'Voice session unavailable');
    if(op==='end'){if(!only('id'))throw fail(400,'Unexpected input');stop(s);observe(owner,s.trace,'bridge closed');return {state:'bridge-closed'};}
    if(op==='offer'){
      if(s.phase!=='offer'||!only('id','sdp')||typeof data.sdp!=='string'||data.sdp.length>50000||!/^v=0\r?\n/.test(data.sdp))throw fail(400,'Invalid avatar offer');
      s.phase='negotiating';try{
        const encoded=Buffer.from(JSON.stringify({type:'offer',sdp:data.sdp})).toString('base64');
        const answer=await s.socket.exchange([{type:'session.avatar.connect',client_sdp:encoded}],e=>{
          if(e.type!=='session.avatar.connecting')return;
          const parsed=JSON.parse(Buffer.from(e.server_sdp,'base64').toString());
          if(parsed.type!=='answer'||typeof parsed.sdp!=='string'||!parsed.sdp.startsWith('v=0'))throw Error('Invalid answer');
          return {type:'answer',sdp:parsed.sdp};
        });s.phase='ready';observe(owner,s.trace,'avatar SDP accepted');return {answer};
      }catch(e){stop(s);throw e;}
    }
    if(s.phase!=='ready'||s.turns>=3)throw fail(409,'Voice turn unavailable');
    let messages;
    if(only('id','question')&&((!s.briefing&&data.question==='delegation')||(s.briefing&&Object.hasOwn(briefPrompts,data.question))))
      messages=[{type:'conversation.item.create',item:{type:'message',role:'user',content:[{type:'input_text',text:s.briefing?briefPrompts[data.question]:question}]}}];
    else if(only('id','pcm')&&typeof data.pcm==='string'&&data.pcm.length>=6400&&data.pcm.length<=512000&&/^[A-Za-z0-9+/]+={0,2}$/.test(data.pcm)){
      const bytes=Buffer.from(data.pcm,'base64');
      if(bytes.length%2||bytes.toString('base64')!==data.pcm)throw fail(400,'Invalid PCM audio');
      messages=[{type:'input_audio_buffer.append',audio:data.pcm},{type:'input_audio_buffer.commit'}];
    }else throw fail(400,'Use the preset question or at most eight seconds of PCM audio');
    s.phase='responding';s.turns++;
    let chunks=[],count=0,text='';
    try{
      const result=await s.socket.exchange([...messages,{type:'response.create',response:{max_output_tokens:180}}],e=>{
        if(e.type==='response.audio.delta'){const b=Buffer.from(e.delta,'base64');count+=b.length;if(count>2*1024*1024)throw Error('Output too large');if(s.mode==='audio')chunks.push(b);}
        if(e.type==='response.audio_transcript.delta')text=(text+e.delta).slice(0,2000);
        if(e.type==='response.done'){
          if(e.response?.status!=='completed'||(s.mode==='audio'&&!count))throw Error('Incomplete response');
          return {state:'response-completed',turn:s.turns,transcript:text,audioBytes:count,...(s.mode==='audio'?{pcm:Buffer.concat(chunks).toString('base64')}:{})};
        }
      });s.phase='ready';observe(owner,s.trace,'model response completed');return result;
    }catch(e){stop(s);throw e;}
  }
  return {act,close:()=>stop(active),async handle(req,res,url){
    try{
      let data={};if(req.method==='POST'){
        if(req.headers.origin!==origin()||!enabled())throw fail(403,'Voice disabled or origin denied');
        if(req.headers['content-type']?.split(';')[0]!=='application/json')throw fail(415,'JSON required');
        let n=0,parts=[];for await(const chunk of req){n+=chunk.length;if(n>514000)throw fail(413,'Voice body too large');parts.push(chunk);}
        try{data=JSON.parse(Buffer.concat(parts));}catch{throw fail(400,'Invalid JSON');}
      }
      const result=await act(req.operatorId,req.method,url.pathname.slice('/api/live-voice/'.length),data,req.headers.origin);
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'private, no-store'});res.end(JSON.stringify(result));
    }catch(e){res.writeHead(e.status||502,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error:e.status?e.message:'Azure Voice Live unavailable'}));}
  }};
}
module.exports={liveVoice};
