'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','public','m365.js'),'utf8');
test('OneDrive export requires a live receipt and consent and writes only to the same operator’s application folder',async()=>{
  const origin='https://test.invalid',nodes={},calls=[];let handler,match=false,run=null;
  const loc={};Object.defineProperty(loc,'href',{set(url){queueMicrotask(()=>handler({source:popup,origin,data:{type:'catalyst-m365-code',
    state:new URL(url).searchParams.get('state'),code:'test-auth'}}));}});
  const popup={location:loc,closed:false,close(){}},window={open(){return popup;},addEventListener(_,h){handler=h;},removeEventListener(){}};
  const fixture='synthetic handoff',document={getElementById(id){return nodes[id]??={disabled:false,checked:false,textContent:''};}};
  const ctx=vm.createContext({window,location:{origin},document,crypto:require('node:crypto').webcrypto,shiftReport:()=>fixture,
    URLSearchParams,setTimeout,clearTimeout,setInterval,clearInterval,btoa,Blob,TextEncoder,Uint8Array,fetch:async(url,opt)=>{
      calls.push({url,opt});if(url.includes('/token'))return Response.json({access_token:'test-access'});
      if(url.includes('/me?'))return Response.json({id:match?'operator':'other'});
      assert.match(url,/^https:\/\/graph\.microsoft\.com\/v1\.0\/me\/drive\/special\/approot/);
      if(!opt.method)return Response.json({id:'app-folder'});
      assert.equal(opt.method,'PUT');assert.equal(opt.body,fixture);return Response.json({id:'new',size:fixture.length,name:new URL(url).pathname.split(':/')[1].split(':')[0]},{status:201});
    }});
  const init=vm.runInContext(code+'\nbindOneDrive',ctx);await init(async()=>Response.json({operator:'operator'}),()=>run,{tenant:'test',client:'app'});
  const click=()=>nodes.saveOneDrive.onclick();
  await click();assert.equal(calls.length,0);
  run={workflowId:'shift-10000000-0000-4000-8000-000000000001',provenance:'synthetic-site-fixtures'};
  await click();assert.equal(calls.length,0);nodes.driveConsent.checked=true;await click();assert.equal(calls.length,2);
  assert.match(nodes.driveStatus.textContent,/same Diamond operator/);match=true;nodes.driveConsent.checked=true;await click();
  assert.match(nodes.driveStatus.textContent,/Saved shift-/);assert.equal(calls.filter(({opt})=>opt.method==='PUT').length,1);
});
