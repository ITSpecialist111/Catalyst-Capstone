'use strict';
async function bindOneDrive(api,getRun,config){
  const button=document.getElementById('saveOneDrive'),status=document.getElementById('driveStatus');
  const origin=location.origin,redirect=origin+'/auth/m365-complete',mePath='https://graph.microsoft.com/v1.0/me?$select=id';
  const scope='https://graph.microsoft.com/User.Read https://graph.microsoft.com/Files.ReadWrite.AppFolder';
  const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
  let busy=false;
  button.onclick=async()=>{
    if(busy)return;
    const r=getRun();
    if(!r||r.sample||r.provenance!=='synthetic-site-fixtures'||!/^shift-[\da-f-]{36}$/.test(r.workflowId)){
      status.textContent='Complete or open an operator shift first. The public sample cannot be uploaded.';return;}
    if(!document.getElementById('driveConsent').checked){status.textContent='Confirm you want to save this synthetic report to your own OneDrive app folder.';return;}
    const popup=window.open('about:blank','_blank','popup,width=560,height=680');
    if(!popup){status.textContent='Allow the Microsoft sign-in popup to continue.';return;}
    busy=button.disabled=true;
    try{
      const md=shiftReport(r),who=await(await api('/api/operator/self')).json();
      const verifier=encode(crypto.getRandomValues(new Uint8Array(32))),state=encode(crypto.getRandomValues(new Uint8Array(32)));
      const challenge=encode(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
      const q=new URLSearchParams({client_id:config.client,scope,redirect_uri:redirect,response_type:'code',response_mode:'query',
        code_challenge_method:'S256',code_challenge:challenge,state});
      const code=await new Promise((ok,no)=>{
        function finish(value,error){clearTimeout(timer);clearInterval(poll);window.removeEventListener('message',receive);if(error)no(error);else ok(value);}
        function receive(e){if(e.source!==popup||e.origin!==origin||e.data?.type!=='catalyst-m365-code'||e.data.state!==state)return;
          finish(e.data.code,e.data.code?null:Error('Microsoft did not authorize OneDrive access.'));}
        const timer=setTimeout(()=>finish(null,Error('Microsoft consent timed out.')),120000);
        const poll=setInterval(()=>{if(popup.closed)finish(null,Error('Sign-in window closed.'));},600);
        window.addEventListener('message',receive);
        popup.location.href=`https://login.microsoftonline.com/${config.tenant}/oauth2/v2.0/authorize?${q}`;
      });
      popup.close();
      const t=await fetch(`https://login.microsoftonline.com/${config.tenant}/oauth2/v2.0/token`,{method:'POST',
        body:new URLSearchParams({client_id:config.client,scope,redirect_uri:redirect,code,code_verifier:verifier,grant_type:'authorization_code'}),cache:'no-store'});
      if(!t.ok)throw Error('Microsoft did not issue delegated access. Check tenant consent policy.');
      const {access_token:access}=await t.json();if(!access)throw Error('Missing Graph authorization');
      const h={Authorization:'Bearer '+access};
      const self=await fetch(mePath,{headers:h,redirect:'error',cache:'no-store'});
      if(!self.ok||(await self.json()).id!==who.operator)throw Error('Use the same Diamond operator account. Nothing was uploaded.');
      const file=`${r.workflowId}-${crypto.randomUUID()}.md`,base='https://graph.microsoft.com/v1.0/me/drive/special/approot';
      const folder=await fetch(base+'?$select=id',{headers:h,redirect:'error',cache:'no-store'});
      if(!folder.ok||!(await folder.json()).id)throw Error(`OneDrive app folder unavailable (${folder.status}).`);
      const resp=await fetch(`${base}:/${file}:/content`,{method:'PUT',headers:{...h,'Content-Type':'text/markdown'},body:md,redirect:'error',cache:'no-store'});
      if(resp.status!==201)throw Error(`New file creation not confirmed (${resp.status}); check OneDrive before another upload.`);
      const item=await resp.json();if(item.name!==file||!item.id||item.size!==new Blob([md]).size)throw Error('OneDrive receipt did not match the report.');
      status.textContent=`Saved ${file} (${item.size} bytes) to your OneDrive app folder. No email or Teams message sent.`;
    }catch(e){status.textContent=e.message;}finally{popup.close();busy=false;button.disabled=false;document.getElementById('driveConsent').checked=false;}
  };
  button.disabled=false;
}
