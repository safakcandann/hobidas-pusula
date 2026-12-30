import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {canClose,deleteVerified,tokenOK} from './services/hp-mobile2/policy.mjs';
import {request} from './services2.mjs';
import {diagnostics} from './diagnostics2.mjs';
import {tracks} from './tracks.mjs';
const read=file=>readFileSync('../'+file+'.js','utf8');
const user={id:'owner',email:'member@example.invalid',email_confirmed_at:'yes',factors:[{status:'verified',factor_type:'totp',id:'factor'}]};
const claims={sub:user.id,session_id:'abc',aal:'aal2'};
assert(canClose(user,claims,[]));
assert(!canClose(user,{...claims,aal:'aal1'},[]));
assert(!canClose(user,claims,[{role:'admin'}]));
assert(!canClose(user,{...claims,sub:'other'},[]));
const form={confirm:'HESABIMI SİL',code:'123456'};
let deletes=0,revokes=0;
const admin={signOut:async()=>{revokes++;return {}},deleteUser:async id=>{deletes++;return {data:{user:{id}}}}};
const fake=(u)=>({signOut:async()=>{},verifyOtp:async()=>({data:{user:u,session:{user:u}}})});
assert(!await deleteVerified(user,form,fake({id:'other'}),admin,async()=>true));
assert(!await deleteVerified(user,form,fake(user),admin,async()=>false));
assert(!await deleteVerified(user,{...form,code:''},fake(user),admin,async()=>true));
assert.equal(deletes+revokes,0);
assert(await deleteVerified(user,form,fake(user),admin,async()=>true));
assert.equal(deletes,1);assert.equal(revokes,1);
assert(tokenOK('ios','a'.repeat(64)));assert(tokenOK('android','x'.repeat(144)));
assert(!tokenOK('ios','../invalid'));assert(!tokenOK('web','a'.repeat(64)));
let sent=0;
const service={auth:{getSession:async()=>({data:{session:{user,access_token:'fixture'}}})},functions:{invoke:async()=>{sent++;return {data:{ok:true}}}}};
await assert.rejects(request(service,'other','on'),/session/);assert.equal(sent,0);
await request(service,user.id,'off');assert.equal(sent,1);
const element=tag=>({tag,style:{},classList:{add(){}},isConnected:true,children:[],setAttribute(){},append(n){this.children.push(n)},replaceChildren(...items){this.children=items}});
const find=(root,id)=>root?.id===id?root:root?.children?.map(n=>find(n,id)).find(Boolean);
const doc={createElement:element,documentElement:{lang:'tr'},hidden:false};
const ev=new EventTarget();
const ctx={document:doc,window:ev,Event,MutationObserver:class{observe(){}},confirm:()=>true};
vm.runInNewContext(read('security20'),ctx);
let panel,verified=0,tries=0,account=user,level='aal1';
const db={auth:{getUser:async()=>({data:{user:account}}),mfa:{
 getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:level}}),
 challengeAndVerify:async({code})=>{tries++;if(code!=='123456')return {error:true};level='aal2';return {}}
}},rpc:async()=>({data:[{this_session:true}]})};
ev.addEventListener('hp-verified20',()=>verified++);
ev.hpSecurity20({before:d=>panel=d},db);panel.open=true;await panel.ontoggle();
const submit=find(panel,'verify20'),otp=find(panel,'otp20');
otp.value='X';await submit.onclick();assert.equal(tries,0);
otp.value='000000';await submit.onclick();assert.equal(verified,0);assert.equal(otp.value,'');
account={id:'other'};otp.value='123456';await submit.onclick();assert.equal(tries,1);
account=user;await submit.onclick();assert.equal(verified,1);assert.equal(level,'aal2');
const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
const callbacks=new Map();
const syncCtx={window:new EventTarget(),document:doc,JOURNAL_STORAGE_KEY:'journal',localStorage:storage,navigator:{onLine:false},crypto,Blob,
 setTimeout:(fn,ms)=>{callbacks.set(ms,fn);return ms},clearTimeout:k=>callbacks.delete(k),
 hp68Backup:{normalize:data=>({accepted:new Map(Object.entries(data))})}};
vm.runInNewContext(read('backup18'),syncCtx);
const payload={hp4_gear:'[]',journal:'[]',hp4_v94_av_results:'[]'};
let row={owner:user.id,rev:'initial',payload},writes=0,transient=true;
const table={select(){return this},eq(){return this},maybeSingle(){
 if(transient){transient=false;return {error:true,status:503}}
 return {data:row}
},update(change){writes++;row={...row,...change};return this},single(){return {status:0,error:true}}};
syncCtx.window.HPBackup18({auth:{...service.auth,mfa:db.auth.mfa,onAuthStateChange(){}},from:()=>table});
for(const [k,v] of Object.entries({...payload,journal:'[1]',hp10_sync_owner:user.id,hp999_sync_owner:'initial'}))store.set(k,v);
const run=async ms=>{const f=callbacks.get(ms);callbacks.delete(ms);assert(f,'missing timeout '+ms);await f()};
syncCtx.window.hpSync999('journal');await run(1500);
const ticket=store.get('hp20_pending_upload');assert(ticket);assert.equal(writes,0);
syncCtx.navigator.onLine=true;syncCtx.window.dispatchEvent(new Event('hp-reconnect05'));await run(250);
assert.equal(store.get('hp20_pending_upload'),ticket);await run(5000);await run(250);
assert.equal(writes,1);await run(10000);await run(250);
assert.equal(writes,1);assert.equal(store.get('hp999_sync_owner'),row.rev);assert(!store.has('hp20_pending_upload'));
row.rev='different';syncCtx.window.hpSync999('journal');await run(1500);
assert(!store.has('hp10_sync_owner'));assert.equal(writes,1);
global.window=ev;global.document=doc;global.localStorage=storage;
for(const platform of ['ios','android']){
 let cb,stop=0,points=0;
 const health=diagnostics({snapshot:async()=>({battery:80,charging:false})},platform);
 const watch=tracks({addWatcher:async(_,fn)=>{cb=fn;return 'track'},removeWatcher:async()=>{stop++}},
  {checkPermissions:async()=>({display:'granted'})},platform,health.track);
 doc.hidden=false;await watch.start(()=>points++,assert.fail);
 doc.hidden=true;cb({latitude:40.12345,time:Date.now()});cb({simulated:true});
 await watch.stop();cb({time:Date.now()});assert.equal(points,1);assert.equal(stop,1);
 ev.dispatchEvent(new Event('error'));
 const info=JSON.parse(store.get('hp2_health'));assert.equal(info.hidden,1);assert(info.script>0);
 assert(!store.get('hp2_health').includes('40.12345'))
}
console.log('Beta 2 fixtures OK: MFA, close guard, push ownership, offline retry, ambiguous commit, conflict, background callbacks, redaction');
// Exercise the real native OAuth callback with isolated storage and a fake identity provider.
for(const provider of ['google','apple']){
 for(const scenario of ['correct','changed','foreign','expired']){
  let callback,exchanges=0,result='';
  const u={id:user.id,identities:[{provider}]};
  const current={getSession:async()=>({data:{session:{user:u}}}),getUser:async()=>({data:{user:u}})};
  const temp={exchangeCodeForSession:async()=>{exchanges++;return {data:{session:{user:u}}}},
   getUser:async()=>({data:{user:scenario==='changed'?{...u,id:'other'}:u}})};
  const uri='com.hobidas.pusula://auth/callback';
  const win={HP_CLOUD:{},hpPushClient:{auth:current},supabase:{createClient:()=>({auth:temp})},showToast:x=>result=x,
   hpOAuth02:{callback:uri,listen:async cb=>{callback=cb},close:async()=>{}}};
  store.set('hp19_pending',JSON.stringify({owner:u.id,provider,at:Date.now()-(scenario==='expired'?360000:0)}));
  store.set('hp19_verifier','test');
  vm.runInNewContext(read('auth19'),{window:win,localStorage:storage,document:{querySelector:()=>null},URL,crypto,setTimeout:()=>1,clearTimeout(){}});
  await callback(uri+(scenario==='foreign'?'/other':'')+'?code=test');
  if(scenario==='foreign'||scenario==='expired')assert.equal(exchanges,0);
  else{
   assert.equal(result.includes('bağlandı'),scenario==='correct');
   await callback(uri+'?code=test');assert.equal(exchanges,1)
  }
 }
}
console.log('Google and Apple callback fixtures: link, wrong account, wrong path, expiry and replay OK');
