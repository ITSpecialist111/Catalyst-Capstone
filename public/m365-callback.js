'use strict';
(()=>{
  const q=new URLSearchParams(location.search);
  history.replaceState(null,'','/auth/m365-complete');
  if(window.opener)window.opener.postMessage({type:'catalyst-m365-code',state:q.get('state'),code:q.get('code')},location.origin);
})();
