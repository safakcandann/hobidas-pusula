import {importPKCS8,SignJWT} from 'npm:jose@6';
const env=(key:string)=>{const s=Deno.env.get(key);if(!s)throw Error('unconfigured');return s};
const title='Hobidaş Pusulam';
export async function deliver(platform:string,token:string,body:string){
 const signal=AbortSignal.timeout(12000);
 if(platform==='ios'){
  const mode=env('APNS_MODE');
  if(!['production','sandbox'].includes(mode))throw Error('invalid environment');
  const host=mode==='sandbox'?'api.sandbox.push.apple.com':'api.push.apple.com';
  const key=await importPKCS8(env('APNS_P8').replaceAll('\\n','\n'),'ES256');
  const bearer=await new SignJWT({}).setProtectedHeader({alg:'ES256',kid:env('APNS_KEY_ID')}).setIssuer(env('APNS_TEAM_ID')).setIssuedAt().sign(key);
  // APNs requires HTTP/2. Refuse redirects carrying the device token.
  const response=await fetch('https://'+host+'/3/device/'+token,{method:'POST',signal,redirect:'error',
   headers:{authorization:'bearer '+bearer,'apns-topic':'com.hobidas.pusula','apns-push-type':'alert','apns-expiration':'0','content-type':'application/json'},
   body:JSON.stringify({aps:{alert:{title,body},sound:'default'}})});
  const reason=response.ok?'':(await response.json().catch(()=>({}))).reason;
  return {ok:response.ok,invalid:response.status===410||reason==='BadDeviceToken'}
 }
 const service=JSON.parse(env('FCM_SERVICE_ACCOUNT'));
 const key=await importPKCS8(service.private_key,'RS256');
 const url='https://oauth2.googleapis.com/token';
 const assertion=await new SignJWT({scope:'https://www.googleapis.com/auth/firebase.messaging'})
  .setProtectedHeader({alg:'RS256'}).setIssuer(service.client_email).setAudience(url).setIssuedAt().setExpirationTime('5m').sign(key);
 const auth=await fetch(url,{method:'POST',signal,redirect:'error',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
 if(!auth.ok)throw Error('provider');
 const access=(await auth.json()).access_token;
 if(!access)throw Error('provider');
 const response=await fetch('https://fcm.googleapis.com/v1/projects/'+encodeURIComponent(service.project_id)+'/messages:send',{
  method:'POST',signal,redirect:'error',headers:{authorization:'Bearer '+access,'content-type':'application/json'},
  body:JSON.stringify({message:{token,notification:{title,body},android:{ttl:'60s'}}})});
 const detail=response.ok?[]:(await response.json().catch(()=>({}))).error?.details;
 return {ok:response.ok,invalid:detail?.some((e:{errorCode:string})=>e.errorCode==='UNREGISTERED')}
}
