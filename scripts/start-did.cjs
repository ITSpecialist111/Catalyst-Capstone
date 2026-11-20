'use strict';
const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path');
const {randomBytes,createHash,timingSafeEqual}=require('node:crypto'),{spawn}=require('node:child_process');
const {didStage}=require('../src/did-stage.cjs');
const publicDir=path.join(__dirname,'..','public');
const init=`'use strict';(()=>{const token=location.hash.slice(1);history.replaceState(null,'','/');bindDidStage(async(p,o={})=>{const r=await fetch(p,{...o,cache:'no-store',headers:{...o.headers,Authorization:'Bearer '+token}});if(!r.ok){const v=await r.json();throw Error(v.error||'Presenter request failed');}return r;}).catch(e=>{document.getElementById('didStatus').textContent=e.message;});})();`;
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Catalyst | Local D-ID presenter</title><link rel="stylesheet" href="/mission-shell.css"><script defer src="/did-stage.js"></script><script defer src="/init.js"></script></head><body><main><section class="wide"><div class="section-head"><h2>Catalyst · D-ID presenter</h2></div><div class="body"><p>This local session sends one fictional site question to your D-ID agent. No microphone or patient data.</p><label><input id="didConsent" type="checkbox"> I approve one billable D-ID test.</label><div><button id="didConnect" disabled>Connect presenter</button><button id="didAsk" disabled>Ask about the delegation log</button><button id="didStop" disabled>End session</button></div><video id="didVideo" playsinline controls></video><p id="didStatus" role="status">Checking local readiness…</p></div></section></main></body></html>`;
async function localPresenter({basic,agent,root,request}){
  if(!/^[A-Za-z0-9+/=]{12,1024}$/.test(basic)||!/^agt_[\w-]{1,110}$/.test(agent)||!path.isAbsolute(root))throw Error('Invalid local presenter configuration.');
  const dir=path.join(root,createHash('sha256').update(agent).digest('hex'));
  await fs.mkdir(dir,{recursive:true,mode:0o700});
  const real=await fs.realpath(dir);
  if(real.toLowerCase()!==path.resolve(dir).toLowerCase())throw Error('Use a private local budget directory, not a redirected path.');
  try{await fs.writeFile(path.join(dir,'did-one-test'),'one supervised synthetic session',{flag:'wx',mode:0o600});}
  catch(e){if(e.code!=='EEXIST')throw e;}
  const token=randomBytes(32).toString('base64url'),expected=Buffer.from('Bearer '+token);
  const files=new Map([['/',['text/html; charset=utf-8',html]],['/init.js',['text/javascript',init]],...await Promise.all(
    [['did-stage.js','text/javascript'],['mission-shell.css','text/css']].map(async([name,type])=>['/'+name,[type,await fs.readFile(path.join(publicDir,name))]]))]);
  let handle,origin;
  const server=http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self'; media-src 'self' blob:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'");
    const deny=(code,error)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify({error}));};
    if(!origin||req.headers.host!==new URL(origin).host)return deny(403,'Unknown host');
    const p=req.url;
    if(req.method==='GET'&&files.has(p)){const [type,value]=files.get(p);res.writeHead(200,{'Content-Type':type});res.end(value);return;}
    if(!['status','start','answer','ask','stop'].some(v=>p==='/api/did/'+v))return deny(404,'Unknown route');
    const auth=Buffer.from(req.headers.authorization||'');if(auth.length!==expected.length||!timingSafeEqual(auth,expected))return deny(401,'Open the presenter from the local launcher');
    req.operatorId='local-presenter';await handle(req,res,new URL(p,origin));
  });
  server.requestTimeout=15000;server.headersTimeout=10000;
  await new Promise((ok,no)=>{server.once('error',no);server.listen(0,'127.0.0.1',ok);});
  origin=`http://127.0.0.1:${server.address().port}`;
  handle=didStage({env:{CATALYST_DID_MODE:'supervised',CATALYST_DID_AGENT:agent,CATALYST_DID_BASIC:basic,CATALYST_DID_DIR:dir,CATALYST_DID_ORIGIN:origin},
    request,validOrigin:o=>o===origin,verifyMount:directory=>{if(directory!==dir)throw Error('Unexpected local budget directory');}});
  return {url:origin+'/#'+token,async close(){try{await handle.shutdown();}finally{await new Promise(ok=>{server.close(ok);server.closeAllConnections();});}}};
}
module.exports={localPresenter};
if(require.main===module)(async()=>{
  if(process.platform!=='win32'||!process.env.LOCALAPPDATA)throw Error('Run start-did.ps1 in your Windows terminal.');
  let input='';for await(const s of process.stdin){input+=s;if(input.length>4096)throw Error('Invalid presenter input');}
  let config;try{config=JSON.parse(input.replace(/^\uFEFF/,''));}catch{throw Error('Use the masked PowerShell launcher.');}
  const app=await localPresenter({...config,root:path.join(process.env.LOCALAPPDATA,'Catalyst','did-demo')});input='';config=null;
  let closing=false;const close=async()=>{if(closing)return;closing=true;try{await app.close();}catch{console.error('Remote closure unconfirmed; check the D-ID dashboard.');process.exitCode=1;}};
  const timer=setTimeout(()=>void close(),300000);timer.unref();process.once('SIGINT',close);process.once('SIGTERM',close);
  const browser=spawn('rundll32.exe',['url.dll,FileProtocolHandler',app.url],{stdio:'ignore',windowsHide:true});
  browser.once('error',()=>{console.error('Could not launch the default browser.');void close();});
  console.log('The presenter is local to this workstation. Keep this terminal open; it closes after five minutes.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
