const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=require('../mobile/node_modules/esbuild').transformSync(fs.readFileSync('hp-close999.ts','utf8').replace(/^import .*$/gm,''),{loader:'ts'}).code;
let handle,deleted=0,revoke=0,subject='apple-sub',roles=[],age=0,aal='aal1';
const user={id:'a',email:'test@example.invalid',identities:[],app_metadata:{}};
const client={from:()=>({select:()=>({eq:async()=>({data:roles})})}),auth:{getUser:async()=>({data:{user}}),getClaims:async()=>({data:{claims:{sub:'a',aal,amr:[{method:'oauth',timestamp:Math.floor(Date.now()/1000)-age}]}}}),admin:{deleteUser:async id=>{assert.equal(id,'a');deleted++;return {}}},signInWithPassword:async r=>({data:{user},error:r.password!=='valid'}),signOut:async()=>({})}};
vm.runInNewContext(source,{Deno:{env:{get:()=>'mock'},serve:fn=>handle=fn},URL,URLSearchParams,AbortSignal,Response,createRemoteJWKSet:()=>null,createClient:()=>client,jwtVerify:async()=>({payload:{sub:subject}}),fetch:async url=>{if(url.endsWith('/revoke'))revoke++;return Response.json({id_token:'fixture'})}});
async function doTest(status,params={}){
 const result=await handle(new Request('https://example.invalid',{method:'POST',headers:{Authorization:'Bearer fixture'},body:JSON.stringify({confirm:'HESABIMI SİL',owner:'a',...params})}));assert.equal(result.status,status)
}
(async()=>{
 await doTest(400,{owner:'b'});await doTest(400,{confirm:'no'});
 await doTest(403,{password:'wrong'});roles=['admin'];await doTest(403);roles=[];
 user.factors=[{status:'verified'}];await doTest(403);aal='aal2';
 age=400;await doTest(403);assert.equal(deleted,0);
 await doTest(200,{password:'valid'});age=0;await doTest(200);
 user.identities=[{provider:'apple',id:'apple-sub'}];await doTest(409);
 subject='other';await doTest(409,{appleRefresh:'fixture'});assert.equal(revoke,0);
 subject='apple-sub';await doTest(200,{appleRefresh:'fixture'});assert.equal(revoke,1);assert.equal(deleted,3);
 console.log('10 isolated account deletion scenarios passed. No network access.');
})()
