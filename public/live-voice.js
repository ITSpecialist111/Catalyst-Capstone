'use strict';
async function bindLiveVoice(api,currentReceipt){
  const $=id=>document.getElementById(id),status=$('lvStatus'),start=$('lvStart'),ask=$('lvAsk'),mic=$('lvMic'),end=$('lvEnd'),video=$('lvVideo');
  const send=async(op,data)=>(await api('/api/live-voice/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})).json();
  const info=await(await api('/api/live-voice/status')).json();
  if(!info.enabled){status.textContent='Live voice not enabled on this host.';return;}
  let session,peer,ctx,source,devices,timer,generation=0,turns=0,opening=false;
  const buttons=busy=>{start.disabled=opening||!!session;end.disabled=!session;ask.disabled=mic.disabled=!session||busy||turns>=info.maxTurns;
    $('lvBasis').disabled=opening||!!session;$('lvPrompt').disabled=!session?.briefing||busy;};
  function localStop(){
    ++generation;clearTimeout(timer);devices?.getTracks().forEach(t=>t.stop());devices=null;
    peer?.close();peer=null;video.srcObject=null;if(source){source.stop();source=null;}
    if(ctx&&ctx.state!=='closed')void ctx.close();ctx=null;
  }
  async function close(){
    const s=session;session=null;localStop();buttons(false);
    if(s){try{await send('end',{id:s.id});status.textContent='Session ended. Microphone and media are off.';}
      catch{status.textContent='Local media stopped; server closure not confirmed. The server has a 90-second deadline.';}}
  }
  async function media(s){
    const p=peer=new RTCPeerConnection({iceServers:s.iceServers,iceTransportPolicy:'relay'});
    const stream=new MediaStream();video.srcObject=stream;
    p.ontrack=e=>{stream.addTrack(e.track);video.play().catch(()=>{status.textContent='Media arrived. Press Play on the presenter.';});};
    p.createDataChannel('eventChannel');p.addTransceiver('video',{direction:'recvonly'});p.addTransceiver('audio',{direction:'recvonly'});
    await p.setLocalDescription(await p.createOffer());
    await new Promise((ok,no)=>{
      const done=()=>{if(p.iceGatheringState==='complete'){clearTimeout(timeout);p.removeEventListener('icegatheringstatechange',done);ok();}};
      const timeout=setTimeout(()=>{p.removeEventListener('icegatheringstatechange',done);no(Error('Avatar relay negotiation timed out.'));},9000);
      p.addEventListener('icegatheringstatechange',done);done();
    });
    if(!p.localDescription?.sdp.includes(' typ relay'))throw Error('No relay candidate. Try voice only or check TURN network access.');
    const {answer}=await send('offer',{id:s.id,sdp:p.localDescription.sdp});
    await p.setRemoteDescription(answer);
    await new Promise((ok,no)=>{
      const done=()=>{if(['connected','failed','closed'].includes(p.connectionState)){
        clearTimeout(timeout);p.removeEventListener('connectionstatechange',done);p.connectionState==='connected'?ok():no(Error('Avatar media connection failed.'));}};
      const timeout=setTimeout(()=>{p.removeEventListener('connectionstatechange',done);no(Error('No connected avatar media. Try voice only.'));},12000);
      p.addEventListener('connectionstatechange',done);done();
    });
  }
  start.disabled=false;status.textContent='Ready. Azure processes only content you choose to send. No microphone is on.';
  start.onclick=async()=>{
    if(opening||session)return;
    if(!$('lvConsent').checked){status.textContent='Confirm the synthetic, billable session first.';return;}
    const briefing=$('lvBasis').value==='shift',receipt=currentReceipt();
    if(briefing&&(!receipt||receipt.sample||!receipt.workflowId)){status.textContent='Run or reopen an operator shift first. No voice session was started.';return;}
    opening=true;start.disabled=true;const gen=++generation;
    try{
      ctx=new AudioContext({sampleRate:24000});await ctx.resume();
      const s=await send('start',{mode:$('lvMode').value,confirm:true,...(briefing?{workflowId:receipt.workflowId}:{})});if(gen!==generation){await send('end',{id:s.id});return;}
      s.briefing=briefing;s.basis=briefing?`${receipt.siteId} · ${receipt.workflowId}`:'Belgian reference case';
      session=s;turns=0;buttons(true);timer=setTimeout(()=>void close(),85000);
      status.textContent='Azure session configured. Connecting media…';
      if(s.mode==='avatar')await media(s);
      if(gen===generation)status.textContent=`Ready · ${s.basis}. No microphone is on.`;
    }catch(e){if(gen===generation){await close();status.textContent=e.message;}}
    finally{opening=false;buttons(false);}
  };
  function playPcm(encoded){
    const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),pcm=new Int16Array(bytes.buffer);
    const b=ctx.createBuffer(1,pcm.length,24000);b.copyToChannel(Float32Array.from(pcm,x=>x/32768),0);
    const audio=ctx.createBufferSource();audio.buffer=b;audio.connect(ctx.destination);source?.stop();source=audio;audio.onended=()=>{audio.disconnect();if(source===audio)source=null;};audio.start();
  }
  async function turn(useMic){
    const gen=generation,s=session;if(!s)return;buttons(true);
    try{
      let payload={id:s.id,question:s.briefing?$('lvPrompt').value:'delegation'};
      if(useMic){
        status.textContent='Microphone permission requested. Record up to five seconds of fictional site questions only.';
        const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true}});
        if(gen!==generation){stream.getTracks().forEach(t=>t.stop());return;}
        devices=stream;source?.stop();source=null;
        const src=ctx.createMediaStreamSource(stream),rec=ctx.createScriptProcessor(4096,1,1),buf=new Int16Array(120000);
        let n=0;rec.onaudioprocess=e=>{const samples=e.inputBuffer.getChannelData(0);for(let i=0;i<samples.length&&n<buf.length;i++)buf[n++]=Math.round(Math.max(-1,Math.min(1,samples[i]))*32767);};
        src.connect(rec);rec.connect(ctx.destination);
        status.textContent='Recording now. The microphone stops in five seconds.';
        await new Promise(r=>setTimeout(r,5000));
        rec.onaudioprocess=null;rec.disconnect();src.disconnect();stream.getTracks().forEach(t=>t.stop());if(devices===stream)devices=null;
        if(gen!==generation)return;if(n<2400)throw Error('No microphone audio captured.');
        const bytes=new Uint8Array(buf.buffer,0,n*2);let raw='';for(let i=0;i<bytes.length;i+=16000)raw+=String.fromCharCode(...bytes.subarray(i,i+16000));
        payload={id:s.id,pcm:btoa(raw)};
      }
      if(gen!==generation)return;
      status.textContent='Waiting for the Azure spoken response…';
      const result=await send('turn',payload);if(gen!==generation)return;
      turns=result.turn;if(result.pcm)playPcm(result.pcm);
      status.textContent=`Turn ${turns}/${info.maxTurns} · ${result.transcript||'Azure response completed.'}`;
      const line=document.createElement('li');line.textContent=`${s.basis} · ${useMic?'Spoken question':s.briefing?$('lvPrompt').selectedOptions[0].textContent:'Delegation log'} · ${result.transcript||'No transcript returned.'}`;
      const log=$('lvHistory');log.prepend(line);while(log.children.length>9)log.lastElementChild.remove();
    }catch(e){if(gen===generation){devices?.getTracks().forEach(t=>t.stop());devices=null;status.textContent=e.message;}}
    finally{if(gen===generation)buttons(false);}
  }
  ask.onclick=()=>void turn(false);mic.onclick=()=>void turn(true);end.onclick=()=>void close();
  window.addEventListener('pagehide',localStop,{once:true});
}
