'use strict';
const {ManagedIdentityCredential}=require('@azure/identity');
const guid=/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const dedicatedCostScope='/subscriptions/52b1bd41-c8f7-4949-b6a5-62c99d3b64e6/resourceGroups/rg-capstone-v3-diamond';
// A probe may read only a nominated synthetic SharePoint marker, never mail, people or site contents.
function markerPath(env){
  const {CATALYST_MARKER_SITE:site,CATALYST_MARKER_LIST:list,CATALYST_MARKER_ITEM:item}=env;
  if(!site&&!list&&!item)return null;
  const parts=(site||'').split(',');
  if(parts.length!==3||!(/^[a-z0-9-]+\.sharepoint\.com$/.test(parts[0]))||!parts.slice(1).every(x=>guid.test(x))||
    !guid.test(list)||!/^[1-9]\d{0,8}$/.test(item))throw Error('invalid_marker_binding');
  return `https://graph.microsoft.com/v1.0/sites/${site}/lists/${list}/items/${item}/fields?$select=CatalystProbe`;
}
function providerProof({env=process.env,fetchImpl=fetch,credential,now=Date.now}={}){
  const cache=new Map();
  async function load(kind){
    const graph=kind==='graph',scope=graph?'https://graph.microsoft.com':'https://management.azure.com';
    const path=graph?markerPath(env):`${scope}${dedicatedCostScope}/providers/Microsoft.CostManagement/query?api-version=2023-03-01`;
    if(!path||!guid.test(env.AZURE_CLIENT_ID))return {state:'unbound'};
    credential??=new ManagedIdentityCredential({clientId:env.AZURE_CLIENT_ID});
    const signal=AbortSignal.timeout(6000),{token}=await credential.getToken(scope+'/.default',{abortSignal:signal});
    const headers={Authorization:`Bearer ${token}`};
    const options={headers,signal,redirect:'error'};
    if(!graph){options.method='POST';headers['Content-Type']='application/json';options.body=JSON.stringify({
      type:'ActualCost',timeframe:'MonthToDate',dataset:{granularity:'None',aggregation:{totalCost:{name:'PreTaxCost',function:'Sum'}}}});}
    const resp=await fetchImpl(path,options);
    if(!resp.ok){await resp.body?.cancel();return {state:[401,403].includes(resp.status)?'access-denied':resp.status===429?'rate-limited':'provider-unavailable'};}
    const data=await resp.json();
    if(graph)return {state:data.CatalystProbe==='synthetic-catalyst-v3'?'verified':'marker-mismatch',provider:'Microsoft Graph',operation:'Read one nominated synthetic marker'};
    const p=data.properties,columns=p?.columns?.map(c=>c.name),rows=p?.rows;
    if(!Array.isArray(columns)||!Array.isArray(rows)||p.nextLink||rows.length>1)return {state:'unexpected-provider-response'};
    if(!rows.length)return {state:'no-billing-rows'};
    const amount=rows[0][columns.indexOf('PreTaxCost')],currency=rows[0][columns.indexOf('Currency')];
    if(!Number.isFinite(amount)||!(/^[A-Z]{3}$/.test(currency)))return {state:'unexpected-provider-response'};
    return {state:'verified',provider:'Azure Cost Management',group:'rg-capstone-v3-diamond',period:'Month to date',amount,currency};
  }
  return async kind=>{
    if(!['graph','cost'].includes(kind))throw Error('Unknown provider probe');
    let c=cache.get(kind);if(c&&now()<c.until)return c.value;
    const value=load(kind).catch(error=>({state:error.message==='invalid_marker_binding'?'invalid-binding':'provider-unavailable'}))
      .then(proof=>({...proof,checkedAt:new Date(now()).toISOString()}));
    cache.set(kind,{value,until:now()+60000});return value;
  };
}
module.exports={providerProof};
