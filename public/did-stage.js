'use strict';
async function bindDidStage(api){
  const $=id=>document.getElementById(id);
  const info=await(await api('/api/did/status')).json();
  $('didStatus').textContent=info.ready?`One billable test is armed. Answer source: ${info.replySource}. No microphone or site records will be sent.`:info.enabled?'Configured; no supervised session budget available.':'D-ID is off. No vendor session has been opened.';
  $('didConnect').disabled=!info.ready;
  const post=async(verb,data)=>(await api('/api/did/'+verb,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})).json();
  let pc,id,timer;
  async function stop(){
    clearTimeout(timer);$('didAsk').disabled=true;pc?.close();$('didVideo').srcObject=null;pc=null;
    if(!id)return;
    const r=await post('stop',{id});id=null;$('didStop').disabled=true;$('didStatus').textContent=r.state;
  }
  $('didStop').onclick=()=>stop().catch(e=>{$('didStatus').textContent='Closure unconfirmed: '+e.message;});
  $('didAsk').onclick=async()=>{if(!id)return;$('didAsk').disabled=true;
    try{const r=await post('ask',{id});$('didStatus').textContent=r.state+' · check the actual audio/video response.';}catch(e){$('didStatus').textContent=e.message;}};
  $('didConnect').onclick=async()=>{
    if(!$('didConsent').checked){$('didStatus').textContent='Explicit consent is required before connecting.';return;}
    $('didConnect').disabled=true;$('didStatus').textContent='Negotiating a relay-only connection…';
    try{
      const session=await post('start',{confirm:true});id=session.id;$('didStop').disabled=false;
      pc=new RTCPeerConnection({iceServers:session.iceServers,iceTransportPolicy:'relay'});
      const peer=pc,media=new MediaStream();
      $('didVideo').srcObject=media;
      peer.ontrack=({track})=>{media.addTrack(track);$('didVideo').play().catch(()=>{$('didStatus').textContent='Media track received. Use the player to start playback.';});};
      let accepted=false,asked=false;
      const canAsk=()=>{if(peer===pc&&!asked&&accepted&&peer.connectionState==='connected'){
        $('didAsk').disabled=false;$('didStatus').textContent='Media connected. Ask the fixed synthetic question once.';}};
      $('didAsk').addEventListener('click',()=>{asked=true;},{once:true});
      peer.onconnectionstatechange=canAsk;
      await peer.setRemoteDescription(session.offer);await peer.setLocalDescription(await peer.createAnswer());
      await new Promise((ok,no)=>{
        const done=()=>{if(peer.iceGatheringState==='complete'){clearTimeout(timeout);peer.removeEventListener('icegatheringstatechange',done);ok();}};
        const timeout=setTimeout(()=>{peer.removeEventListener('icegatheringstatechange',done);no(Error('Relay negotiation timed out.'));},7000);
        peer.addEventListener('icegatheringstatechange',done);done();
      });
      if(!pc||!peer.localDescription.sdp.includes(' typ relay'))throw Error('No relay candidate; session stopped.');
      await post('answer',{id,sdp:peer.localDescription.sdp});accepted=true;canAsk();
      timer=setTimeout(()=>stop().catch(()=>{$('didStatus').textContent='Browser closed; provider closure unconfirmed.';}),75000);
    }catch(e){let text=e.message;try{await stop();}catch{text+=' Provider closure unconfirmed.';}$('didStatus').textContent=text;}
  };
}
