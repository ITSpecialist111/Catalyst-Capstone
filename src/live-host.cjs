'use strict';
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const {randomUUID}=require('node:crypto');
const {workday}=require('./supervisor.cjs');
const {estimate}=require('./economics.cjs');
const {shiftHarness}=require('./shift-harness.cjs');
const {handleTeamsTab}=require('./teams-tab.cjs');
const {configuredRecords,historyRoute,ownerTag,HistoryError}=require('./workspace-records.cjs');
const sites=require('../operator/sites.json');
const guid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
function settings(env) {
  const tenant=env.CATALYST_TENANT_ID, client=env.CATALYST_CLIENT_ID, operators=(env.CATALYST_OPERATOR_OIDS||'').split(',');
  if(![tenant,client,...operators].every(s=>typeof s==='string'&&guid.test(s)))throw Error('Explicit tenant, audience and operator allowlist required');
  return {tenant,client,operators:new Set(operators),issuer:`https://login.microsoftonline.com/${tenant}/v2.0`};
}
async function verifier(s) {
  const {createRemoteJWKSet,jwtVerify}=await import('jose');
  const keys=createRemoteJWKSet(new URL(`https://login.microsoftonline.com/${s.tenant}/discovery/v2.0/keys`));
  return async token=>{
    const {payload:p}=await jwtVerify(token,keys,{issuer:s.issuer,audience:s.client,algorithms:['RS256'],requiredClaims:['exp','tid','oid','scp']});
    return p.tid===s.tenant&&s.operators.has(p.oid)&&typeof p.scp==='string'&&p.scp.split(' ').includes('Mission.Run') ? p.oid : null;
  };
}
function json(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(body));}
function createServer({config,check,avatar,phone,callback,records=null}) {
  const recent=[];
  const feed=require('./operator-feed.cjs').operatorFeed();
  const retained=()=>{const cutoff=Date.now()-900000;while(recent.length&&recent.at(-1).endedAt<cutoff)recent.pop();return recent;};
  const probe=require('./provider-proof.cjs').providerProof();
  const voice=require('./azure-live-voice.cjs').liveVoice({
    observe:(operator,trace,event)=>feed.voice(ownerTag(config,operator),trace,event),
    findReceipt:(operator,id)=>retained().find(x=>x.owner===ownerTag(config,operator)&&x.summary.workflowId===id)?.receipt
  });
  const did=require('./did-stage.cjs').didStage({
    replyReady:()=>process.env.CATALYST_VOICE_MODE==='supervised'&&process.env.CATALYST_VOICE_ORIGIN===process.env.CATALYST_DID_ORIGIN,
    async catalystReply(owner,origin){
      const s=await voice.act(owner,'POST','start',{mode:'audio',confirm:true},origin);
      try{return (await voice.act(owner,'POST','turn',{id:s.id,question:'delegation'},origin)).transcript;}
      finally{await voice.act(owner,'POST','end',{id:s.id},origin);}
    }
  });
  async function execute(scenario,id,site,observe,pause,owner){
    const r=await workday(scenario,id,Date.now(),site,e=>{
      console.log(JSON.stringify({event:'catalyst.shift.checkpoint',...e}));
      feed.shift(owner,e);
      if(observe)observe(e);
    },true,pause);
    r.executionMode=pause?'presenter-paced':'normal';
    if(pause)r.ledger.basis+=' Presenter pacing is included in elapsed time; not a latency benchmark.';
    r.routing=estimate({minimumPassRate:.9,budgetUsd:.025,inputTokens:1500,outputTokens:300});
    r.provenance='synthetic-site-fixtures';r.revision=process.env.CONTAINER_APP_REVISION||'local';
    const summary={workflowId:r.workflowId,siteId:site,scenario,at:r.createdAt,roles:r.ledger.temporaryRoles,events:r.events.length,modelCalls:r.ledger.modelCalls};
    if(records)records.save(owner,r);
    retained().unshift({owner,summary,receipt:r,endedAt:Date.now()});recent.splice(30);
    console.log(JSON.stringify({event:'catalyst.shift.completed',...summary,revision:r.revision}));
    return r;
  }
  const harness=shiftHarness(execute);
  const server=http.createServer(async(req,res)=>{
    const url=new URL(req.url,'http://loopback'), p=url.pathname;
    res.setHeader('Cache-Control','no-store'); res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer'); res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self' https://login.microsoftonline.com https://graph.microsoft.com; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    try {
      if(handleTeamsTab(req,res))return;
      if(req.method==='GET'){
        if(p==='/healthz')return json(res,200,{status:'up',service:'capstone-v3'});
        if(p==='/auth/config')return json(res,200,{tenant:config.tenant,client:config.client});
        if(p==='/auth/m365-complete'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end('<!doctype html><html lang="en"><title>Catalyst Microsoft 365</title><p>Return to Catalyst to see the result.</p><script src="/m365-callback.js"></script></html>');}
        const files={'/':'mission.html','/mission-control':'mission.html','/mission-control/flux':'mission.html','/auth/complete':'mission.html','/mission.js':'mission.js','/panels.js':'panels.js','/starfield.js':'starfield.js','/constellation.js':'constellation.js','/mission.css':'mission.css','/mission-shell.css':'mission-shell.css','/sample.json':'sample.json'};
        if(p==='/formation.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync(path.join(__dirname,'..','public','formation.js')));}
        files['/shift-report.js']='shift-report.js';
        for(const name of ['operations','outcomes','channel-controls','archive-desk','did-stage','live-voice','m365','m365-callback','study-desk'])files[`/${name}.js`]=`${name}.js`;
        for(const desk of ['/mission-control/costs','/agentic-kanban','/approvals','/voice/did','/voice'])files[desk]='mission.html';
        if(p==='/estate.json')return json(res,200,require('../public/estate.json'));
        const portrait=/^\/portraits\/(site-lead|site-clinician|monitoring-lead|data-manager|sponsor-signatory)\.jpg$/.exec(p);
        if(portrait){
          res.setHeader('Content-Type','image/jpeg');
          return res.end(fs.readFileSync(path.join(__dirname,'..','public','portraits',`${portrait[1]}.jpg`)));
        }
        if(Object.hasOwn(files,p)){
          const file=files[p]; res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'text/javascript':file.endsWith('.json')?'application/json':'text/css');
          return res.end(fs.readFileSync(path.join(__dirname,'..','public',file)));
        }
      }
      if(/^\/api\/telephony\/callback(?:\/|$)/.test(p)&&callback){await callback(req,res,url);if(!res.headersSent)json(res,404,{error:'unknown callback'});return;}
      const auth=req.headers.authorization;
      if(!auth?.startsWith('Bearer ')||auth.length>18000)return json(res,401,{error:'Diamond operator sign-in required'});
      let permitted;
      try{permitted=await check(auth.slice(7));}catch{return json(res,401,{error:'Invalid operator token'});}
      if(!permitted)return json(res,403,{error:'Operator access denied'});
      req.operatorId=permitted;
      if(req.method==='GET'&&p==='/api/operator/self')return json(res,200,{operator:permitted});
      if(p.startsWith('/api/live-voice/'))return await voice.handle(req,res,url);
      if(p.startsWith('/api/did/'))return await did(req,res,url);
      if(req.method==='GET'&&(p==='/api/proof/cost'||p==='/api/proof/graph')){
        const provider=p.split('/').pop(),result=await probe(provider);
        feed.proof(ownerTag(config,permitted),randomUUID(),provider,result.state);
        return json(res,200,result);
      }
      if(p.startsWith('/api/avatar')&&avatar){await avatar(req,res,url);if(!res.headersSent)json(res,404,{error:'unknown avatar route'});return;}
      if(p.startsWith('/api/telephony')&&phone){await phone(req,res,url);if(!res.headersSent)json(res,404,{error:'unknown telephone route'});return;}
      const owner=ownerTag(config,permitted);
      if(p==='/api/history'||p.startsWith('/api/history/'))return await historyRoute(req,res,url,owner,records,json);
      if(req.method==='GET'&&p==='/api/operator/events')return json(res,200,{events:feed.read(owner)});
      if(req.method==='GET'&&p==='/api/activity')return json(res,200,{revision:process.env.CONTAINER_APP_REVISION||'local',recent:retained().filter(x=>x.owner===owner).map(x=>x.summary)});
      const readRecent=/^\/api\/activity\/(shift-[a-f0-9-]{36})$/.exec(p);
      if(req.method==='GET'&&readRecent){
        const item=retained().find(x=>x.owner===owner&&x.summary.workflowId===readRecent[1]);
        return item?json(res,200,item.receipt):json(res,404,{error:'Receipt not available on this replica.'});
      }
      const follow=/^\/api\/shifts\/(shift-[a-f0-9-]{36})\/events$/.exec(p);
      if(req.method==='GET'&&follow){
        const status=harness.stream(owner,follow[1],res);
        if(status!==200)json(res,status,{error:status===404?'Shift not available on this replica.':'Viewer limit reached.'});
        return;
      }
      if(req.method==='POST'&&(p==='/api/shift'||p==='/api/shifts')){
        const scenario=url.searchParams.get('scenario')||'pressure',site=url.searchParams.get('site')||'BE-01';
        if(!['pressure','routine','missing'].includes(scenario)||!Object.hasOwn(sites,site))return json(res,400,{error:'Unknown scenario or site'});
        if(p==='/api/shifts'){
          const workflowId=harness.start(owner,scenario,site);
          if(!workflowId)return json(res,409,{error:'Another presenter shift is running on this replica.'});
          return json(res,202,{workflowId,watchUrl:`/mission-control?shift=${workflowId}#starfield`});
        }
        const streaming=req.headers.accept==='application/x-ndjson';
        const send=(type,value)=>res.write(JSON.stringify({type,value})+'\n');
        if(streaming){res.writeHead(200,{'Content-Type':'application/x-ndjson','X-Accel-Buffering':'no'});res.flushHeaders();}
        const r=await execute(scenario,'shift-'+randomUUID(),site,streaming?e=>send('event',e):undefined,undefined,owner);
        if(streaming){send('receipt',r);return res.end();}
        return json(res,200,r);
      }
      return json(res,404,{error:'Not available'});
    }catch(error){
      if(error instanceof HistoryError&&!res.headersSent)return json(res,error.status,{error:error.message});
      console.error(JSON.stringify({event:'catalyst.request.failed',name:error?.name||'Error'}));
      if(!res.headersSent)json(res,503,{error:'Service did not complete the request'});
      else if(!res.writableEnded&&res.getHeader('Content-Type')==='application/x-ndjson')res.end(JSON.stringify({type:'failure',value:{error:'No verified receipt available'}})+'\n');
      else res.end();
    }
  });
  server.once('close',()=>{voice.close();records?.close();});
  return server;
}
if(require.main===module)(async()=>{
  const config=settings(process.env),check=await verifier(config);
  const avatar=require('./avatar.cjs'),phone=require('./telephony.cjs');
  const server=createServer({config,check,avatar:avatar.handleAvatar,phone:phone.handleTelephony,callback:phone.handleTelephonyCallback,records:configuredRecords(process.env)});
  server.requestTimeout=30000;server.headersTimeout=15000;
  server.listen(Number(process.env.PORT||8080),'0.0.0.0');
})().catch(err=>{console.error(err.message);process.exitCode=1;});
module.exports={settings,createServer,verifier};
