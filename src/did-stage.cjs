'use strict';
const fs=require('node:fs/promises'),path=require('node:path');
const {randomUUID}=require('node:crypto');
const question='In the fictional Belgian study site, the delegation log is missing. Who owns the follow-up, and can Catalyst activate the site?';
const safeId=x=>typeof x==='string'&&/^[\w-]{1,160}$/.test(x);
const failure=(status,message)=>Object.assign(Error(message),{status});
function didStage({env=process.env,request=fetch,later=setTimeout,catalystReply,replyReady=()=>true,verifyMount=require('./workspace-records.cjs').requireMountedShare,
  validOrigin=o=>/^https:\/\/[a-z0-9.-]+$/.test(o)}={}){
  let live;
  const enabled=()=>env.CATALYST_DID_MODE==='supervised'&&/^agt_[\w-]{1,110}$/.test(env.CATALYST_DID_AGENT||'')&&
    /^[A-Za-z0-9+/=]{12,1024}$/.test(env.CATALYST_DID_BASIC||'')&&path.isAbsolute(env.CATALYST_DID_DIR||'')&&
    validOrigin(env.CATALYST_DID_ORIGIN||'')&&replyReady();
  const spent=()=>path.join(env.CATALYST_DID_DIR,'did-attempt-spent');
  async function ready(){
    if(!enabled())return false;
    try{const dir=process.platform==='win32'?null:await fs.open(env.CATALYST_DID_DIR,'r');try{verifyMount(env.CATALYST_DID_DIR,dir?.fd);}finally{await dir?.close();}
      if((await fs.readFile(path.join(env.CATALYST_DID_DIR,'did-one-test'),'utf8')).trim()!=='one supervised synthetic session')return false;
      try{await fs.stat(spent());return false;}catch(e){if(e.code!=='ENOENT')throw e;}return true;
    }catch(e){if(e.code==='ENOENT')return false;throw failure(503,'D-ID budget storage unavailable');}
  }
  async function provider(method,suffix,body){
    const r=await request(`https://api.d-id.com/agents/${env.CATALYST_DID_AGENT}/${suffix}`,{method,
      redirect:'error',signal:AbortSignal.timeout(7000),headers:{Authorization:`Basic ${env.CATALYST_DID_BASIC}`,'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(!r.ok){await r.body?.cancel();const hint=r.status===401?'check the API credential':r.status===403?'check agent access and streaming entitlement':r.status===404?'check the agent ID and stream availability':r.status===429?'provider rate or quota limit':'operation not confirmed';
      throw failure(502,`D-ID returned HTTP ${r.status}: ${hint}`);}
    return r.status===204?{}:await r.json();
  }
  async function close(s){
    s.closed=true;
    if(s.stream)await provider('DELETE',`streams/${s.stream}`,{session_id:s.sticky});
    if(s===live)live=null;
  }
  async function act(owner,method,verb,data,origin){
    if(verb==='status'&&method==='GET')return {mode:'did-webrtc',replySource:catalystReply?'Catalyst Voice Live':'D-ID standalone demo',enabled:!!enabled(),ready:await ready(),question};
    if(method!=='POST'||!['start','answer','ask','stop'].includes(verb))throw failure(404,'Unknown D-ID operation');
    if(!enabled()||origin!==env.CATALYST_DID_ORIGIN)throw failure(403,'D-ID stage disabled or origin denied');
    if(!data||typeof data!=='object'||Array.isArray(data))throw failure(400,'Invalid D-ID request');
    if(verb==='start'){
      if(data.confirm!==true||Object.keys(data).length!==1)throw failure(400,'Explicit confirmation required');
      if(live||!await ready())throw failure(409,'One supervised attempt is unavailable');
      try{await fs.writeFile(spent(),'reserved',{flag:'wx',mode:0o600});}catch(e){throw failure(e.code==='EEXIST'?409:503,'Unable to reserve the attempt');}
      const s=live={owner,id:randomUUID(),phase:'creating',closed:false};
      try{
        const x=await provider('POST','streams',{stream_warmup:false,compatibility_mode:'auto'});
        if(!safeId(x.id))throw failure(502,'D-ID returned no usable stream identifier');
        s.stream=x.id;s.sticky=x.session_id;
        if(s.closed)throw failure(410,'Session stopped during connection');
        const offer=x.jsep||x.offer;
        const relay=(x.ice_servers||[]).flatMap(server=>{
          const urls=[].concat(server.urls||[]).filter(u=>typeof u==='string'&&/^turns?:[a-z0-9.-]+(?::\d+)?(?:\?transport=(?:udp|tcp))?$/i.test(u));
          return urls.length?[{urls,username:server.username,credential:server.credential}]:[];
        });
        if(offer?.type!=='offer'||typeof offer.sdp!=='string'||!relay.length)throw failure(502,'No usable D-ID relay or offer');
        s.phase='offered';const timer=later(()=>{if(s===live)close(s).catch(()=>console.warn('catalyst.did.cleanup-unconfirmed'));},90000);timer?.unref?.();
        return {id:s.id,offer:{type:'offer',sdp:offer.sdp},iceServers:relay};
      }catch(e){await close(s).catch(()=>console.warn('catalyst.did.cleanup-unconfirmed'));throw e;}
    }
    const s=live;if(!s||owner!==s.owner||data.id!==s.id)throw failure(404,'Session not available');
    if(verb==='stop'){
      if(Object.keys(data).length!==1)throw failure(400,'Unexpected input');
      await close(s);return {state:'provider-closed'};
    }
    if(s.closed)throw failure(409,'Session ended');
    if(verb==='answer'){
      if(s.phase!=='offered'||Object.keys(data).length!==2||typeof data.sdp!=='string'||data.sdp.length>48000||!/^v=0\r?\n/.test(data.sdp))throw failure(400,'Invalid negotiation state or answer');
      s.phase='negotiating';await provider('POST',`streams/${s.stream}/sdp`,{answer:{type:'answer',sdp:data.sdp},session_id:s.sticky});
      s.phase='negotiated';return {state:'answer-accepted'};
    }
    if(s.phase!=='negotiated'||Object.keys(data).length!==1)throw failure(409,'Question not available');
    s.phase='question-spent';
    if(catalystReply){
      const answer=await catalystReply(owner,origin);
      if(s.closed||typeof answer!=='string'||answer.trim().length<3||answer.length>2000)throw failure(502,'No verified Catalyst reply to present');
      await provider('POST',`streams/${s.stream}`,{session_id:s.sticky,script:{type:'text',input:answer,ssml:false}});
      return {state:'Catalyst reply accepted for speech',replySource:'Catalyst Voice Live'};
    }
    const chat=await provider('POST','chat',{persist:false});
    if(!safeId(chat.id)||s.closed)throw failure(502,'D-ID chat unavailable');
    await provider('POST',`chat/${chat.id}`,{streamId:s.stream,sessionId:s.sticky,messages:[{role:'user',content:question,created_at:new Date().toISOString()}]});
    return {state:'question-accepted',question};
  }
  const handle=async(req,res,url)=>{
    let status=200,result;
    try{
      let payload={};
      if(req.method==='POST'){
        if(req.headers['content-type']?.split(';')[0]!=='application/json')throw failure(415,'JSON required');
        let bytes=0,parts=[];for await(const chunk of req){bytes+=chunk.length;if(bytes>50000)throw failure(413,'Request too large');parts.push(chunk);}
        try{payload=JSON.parse(Buffer.concat(parts).toString());}catch{throw failure(400,'Invalid JSON');}
      }
      result=await act(req.operatorId,req.method,url.pathname.slice('/api/did/'.length),payload,req.headers.origin);
    }catch(e){status=e.status||502;result={error:e.status?e.message:'D-ID operation unconfirmed'};}
    res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'private, no-store'});res.end(JSON.stringify(result));
  };
  handle.shutdown=async()=>{if(live)await close(live);};
  return handle;
}
module.exports={didStage};
