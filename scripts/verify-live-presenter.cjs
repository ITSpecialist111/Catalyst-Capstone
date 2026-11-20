'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const WS=require('ws');
const delay=ms=>new Promise(ok=>setTimeout(ok,ms));
async function until(fn,ms=12000){
  const end=Date.now()+ms;while(Date.now()<end){const v=await fn();if(v)return v;await delay(150);}
  throw Error('Timed out waiting for browser media');
}
async function verify(localPost){
  const base='https://ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io';
  const token=process.env.CATALYST_SMOKE_TOKEN,chrome=process.env.CATALYST_SMOKE_CHROME;
  assert.ok((localPost||token)&&chrome,'Supply a scoped operator token and the path to Chrome');
  const post=localPost|| (async(op,body)=>{
    const r=await fetch(base+'/api/live-voice/'+op,{method:'POST',headers:{Authorization:'Bearer '+token,Origin:base,'Content-Type':'application/json'},
      body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(30000)});
    if(!r.ok)throw Error(`Voice ${op} HTTP ${r.status}: ${(await r.json()).error}`);return r.json();
  });
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),'catalyst-presenter-'));
  let proc,socket,id,phase='browser launch';
  try{
    const childEnv={...process.env};delete childEnv.CATALYST_SMOKE_TOKEN;
    proc=spawn(chrome,['--headless=new','--autoplay-policy=no-user-gesture-required','--remote-debugging-port=0','--remote-debugging-address=127.0.0.1',
      '--disable-background-networking','--no-default-browser-check','--no-first-run',`--user-data-dir=${temp}`,'about:blank'],{env:childEnv,stdio:'ignore'});
    const port=(await until(()=>fs.readFile(path.join(temp,'DevToolsActivePort'),'utf8').catch(()=>null))).split('\n')[0];
    const tab=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');
    socket=new WS(tab.webSocketDebuggerUrl);await once(socket,'open');
    const requests=new Map();let seq=0;
    socket.on('message',raw=>{const x=JSON.parse(raw),p=requests.get(x.id);if(!p)return;requests.delete(x.id);
      if(x.error||x.result?.exceptionDetails)p.no(Error('Browser operation failed: '+(x.result?.exceptionDetails?.text||x.error.message)));else p.ok(x.result.result.value);});
    const js=expression=>new Promise((ok,no)=>{requests.set(++seq,{ok,no});socket.send(JSON.stringify({id:seq,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}}));});
    phase='Azure session';const start=await post('start',{mode:'avatar',confirm:true});id=start.id;phase='relay gathering';
    const offer=await js(`(async()=>{globalThis.pc=new RTCPeerConnection({iceServers:${JSON.stringify(start.iceServers)},iceTransportPolicy:'relay'});
      const stream=new MediaStream(),video=document.createElement('video');document.body.append(video);video.autoplay=true;video.muted=true;video.srcObject=stream;
      globalThis.peak=0;globalThis.ctx=new AudioContext();await ctx.resume();
      pc.ontrack=({track})=>{stream.addTrack(track);if(track.kind==='audio'){const input=ctx.createMediaStreamSource(new MediaStream([track]));
        const probe=ctx.createScriptProcessor(2048,1,1);probe.onaudioprocess=e=>{for(const x of e.inputBuffer.getChannelData(0))peak=Math.max(peak,Math.abs(x));};
        input.connect(probe);probe.connect(ctx.destination);globalThis.audioProbe=probe;globalThis.audioInput=input;}};
      pc.createDataChannel('eventChannel');for(const kind of ['video','audio'])pc.addTransceiver(kind,{direction:'recvonly'});
      await pc.setLocalDescription(await pc.createOffer());await new Promise((ok,no)=>{const end=setTimeout(()=>no(Error('ICE timeout')),9000);const check=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(end);ok();}};pc.onicegatheringstatechange=check;check();});return pc.localDescription.sdp;})()`);
    if(!offer.includes(' typ relay'))throw Error('No relay candidate on this network');
    phase='Azure SDP';const {answer}=await post('offer',{id,sdp:offer});await js(`pc.setRemoteDescription(${JSON.stringify(answer)}).then(()=>true)`);
    phase='ICE connection';await until(()=>js("pc.connectionState==='connected'"),22000);
    const stats=()=>js(`pc.getStats().then(s=>{const rows=Array.from(s.values()).filter(r=>r.type==='inbound-rtp');const v=rows.find(r=>r.kind==='video'),a=rows.find(r=>r.kind==='audio');
      return {videoFrames:v?.framesDecoded||0,videoBytes:v?.bytesReceived||0,audioBytes:a?.bytesReceived||0,energy:a?.totalAudioEnergy||0,peak};})`);
    const before=await stats();await js('peak=0');phase='Azure turn';const turn=await post('turn',{id,question:'delegation'});phase='inbound media';
    let latest;const after=await until(async()=>{const v=latest=await stats();return v.videoFrames>before.videoFrames&&v.videoBytes>before.videoBytes&&v.audioBytes>before.audioBytes&&(v.energy>before.energy||v.peak>0.005)&&v;},16000)
      .catch(e=>{throw Error(`${e.message}; before=${JSON.stringify(before)} after=${JSON.stringify(latest)} voiceBytes=${turn.audioBytes}`);});
    const end=await post('end',{id});id=null;
    assert.ok(/site lead/i.test(turn.transcript)&&/cannot|can't|not|no,/i.test(turn.transcript),'Expected answer and human authority boundary');
    console.log(JSON.stringify({phase:turn.state,videoFrames:after.videoFrames-before.videoFrames,videoBytes:after.videoBytes-before.videoBytes,
      audioBytes:after.audioBytes-before.audioBytes,nonSilentAudio:true,siteLeadHandoff:true,closure:end.state}));
  }catch(e){throw Error(`${phase}: ${e.message}`);}finally{
    if(id)await post('end',{id}).catch(()=>console.error('Remote closure unconfirmed'));
    socket?.close();if(proc){const exited=once(proc,'exit').catch(()=>{});proc.kill();await Promise.race([exited,delay(1200)]);}
    await fs.rm(temp,{recursive:true,force:true,maxRetries:10,retryDelay:200});
  }
}
if(require.main===module)verify().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={verify};
