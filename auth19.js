(()=>{
'use strict';
const en=localStorage.getItem('hp10_locale')==='en',t=(a,b)=>en?b:a;
const names={google:'Google',apple:'Apple'},pending='hp19_pending',verifier='hp19_verifier';
const cfg=window.HP_CLOUD;
const native=window.hpOAuth02;
const flowStore=native?localStorage:sessionStorage;
const maxAge=native?300000:600000;
let busy=false,expires,listenerReady=false;
const callback=native?.callback||new URL('auth19.html',location.href).href;
const ids=u=>new Set((u?.identities||[]).map(i=>i.provider));
function clear(){clearTimeout(expires);flowStore.removeItem(pending);flowStore.removeItem(verifier)}
const fail=()=>{throw Error('unverified')};
function unwrap(response){
 if(!response||response.error)throw response?.error||Error('no_response');
 return response.data
}
async function providers(){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),5500);
 try{
  const r=await fetch(new URL('/auth/v1/settings',cfg.url),{headers:{apikey:cfg.key},cache:'no-store',credentials:'omit',redirect:'error',signal:abort.signal});
  if(!r.ok)fail();
  return (await r.json()).external||{}
 }finally{clearTimeout(timer)}
}
// Only the PKCE verifier survives navigation. Keep temporary session data in memory.
function temporary(){
 const memory=new Map(),key='hp19-'+crypto.randomUUID();
 const storage={
  getItem(k){return k===key+'-code-verifier'?flowStore.getItem(verifier):memory.get(k)??null},
  setItem(k,v){if(k===key+'-code-verifier')flowStore.setItem(verifier,v);else memory.set(k,v)},
  removeItem(k){if(k===key+'-code-verifier')flowStore.removeItem(verifier);else memory.delete(k)}
 };
 return window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:key,storage,flowType:'pkce',autoRefreshToken:false,detectSessionInUrl:false,persistSession:true}}).auth
}
async function session(db,expected){
 const current=unwrap(await db.auth.getSession()).session;
 if((current?.user?.id||null)!==expected)fail();
 return current
}
async function start(db,owner,provider,host){
 const current=await session(db,owner);
 if(!host.isConnected||!Object.hasOwn(names,provider))fail();
 if(native&&flowStore.getItem(pending)){
  expire();
  if(flowStore.getItem(pending)&&!confirm(t('Önceki giriş denemesi iptal edilsin mi?','Cancel the previous sign-in attempt?')))return
 }
 if(owner){
  const user=unwrap(await db.auth.getUser()).user;
  if(user.id!==owner||ids(user).has(provider))fail();
  if(user.factors?.some(f=>f.status==='verified')){
   const level=await db.auth.mfa.getAuthenticatorAssuranceLevel();
   if(level.error||level.data?.currentLevel!=='aal2')throw {code:'second_step'}
  }
  if(!confirm((user.email||user.id)+'\n'+names[provider]+t(' bu hesaba bağlansın mı? Yalnızca kendine ait hesabı seç.',' will be linked to this account. Continue only with your own identity.')))return
 }else if(!confirm(t('Mevcut üyeysen önce e-posta ve parolanla gir. Profilinden hesabını bağla. Farklı adres yeni hesap oluşturabilir. Devam edilsin mi?','Existing member? Sign in with your password first and link from your profile. A different email can create a new account. Continue?')))return;
 clear();
 const auth=temporary(),options={redirectTo:callback,skipBrowserRedirect:true};
 if(provider==='google')options.queryParams={prompt:'select_account'};
 let data;
 if(owner){
  const attached=unwrap(await auth.setSession({access_token:current.access_token,refresh_token:current.refresh_token}));
  if(attached.user?.id!==owner)fail();
  data=unwrap(await auth.linkIdentity({provider,options}))
 }else data=unwrap(await auth.signInWithOAuth({provider,options}));
 const target=new URL(data.url),allowed=provider==='google'?'https://accounts.google.com':'https://appleid.apple.com';
 if(![new URL(cfg.url).origin,allowed].includes(target.origin)||target.username||target.password||!flowStore.getItem(verifier))fail();
 await session(db,owner);
 if(!host.isConnected)fail();
 flowStore.setItem(pending,JSON.stringify({owner,provider,at:Date.now()}));
 if(native){
  expire();
  await native.open(target.href);
  return true
 }
 location.assign(target.href)
}
function expire(){
 clearTimeout(expires);
 try{
  const at=JSON.parse(flowStore.getItem(pending)||'null')?.at;
  const left=at+maxAge-Date.now();
  if(!Number.isFinite(left)||left<=0||left>maxAge)return clear();
  expires=setTimeout(clear,left)
 }catch{clear()}
}
function message(e){
 if(e?.code==='second_step')return t('Önce Hesap güvenliği bölümünde ikinci adımı doğrula.','Verify your second step in Account security first.');
 if(['identity_already_exists','email_exists','user_already_exists'].includes(e?.code))return t('Bu kimlik başka bir hesapta. Hesaplar birleştirilmedi. Önce eski giriş yöntemini kullan.','Identity already in use. Accounts were not merged. Use the original sign-in method.');
 if(e?.code==='manual_linking_disabled')return t('Hesap bağlama etkin değil. Mevcut girişin geçerli.','Account linking is disabled. Your existing login still works.');
 if(native)return t('Bağlantı doğrulanamadı. Mevcut giriş yöntemini kullan veya tekrar dene.','Could not verify. Use your existing sign-in method or retry.');
 return t('Bağlantı doğrulanamadı. Uygulamaya dönüp aynı tarayıcıda yeniden dene.','Could not verify. Return and retry in the same browser.')
}
async function panel(root,db,owner){
 const host=document.createElement('section');host.className='auth19';
 const add=(tag,label)=>{const n=document.createElement(tag);n.textContent=label;host.append(n);return n};
 const title=add('strong',owner?t('Bağlı giriş yöntemleri','Linked sign-in methods'):t('Diğer giriş seçenekleri','More ways to sign in'));
 const note=add('p',t('Kontrol ediliyor…','Checking…'));note.setAttribute('role','status');
 if(owner)root.append(host);else root.querySelector('form').after(host);
 try{
  const linked=new Set();
  if(owner){
   const u=unwrap(await db.auth.getUser()).user;
   if(u.id!==owner)fail();
   for(const id of ids(u))linked.add(id);
   title.textContent+=' · '+(u.email||'');
   if(linked.has('email'))add('small',t('E-posta bağlı','Email linked'))
  }
  const external=await providers();if(!host.isConnected)return;
  if(native&&!listenerReady)fail();
  const buttons=[];
  for(const [provider,name] of Object.entries(names)){
   if(linked.has(provider)){add('small',name+t(' bağlı',' linked'));continue}
   if(external[provider]!==true)continue;
   const b=add('button',owner?name+t(' bağla',' · Link'):en?'Continue with '+name:name+' ile devam et');
   b.type='button';b.className=provider+'19';buttons.push(b);
   b.onclick=async()=>{
    if(busy)return;
    busy=true;
    buttons.forEach(n=>n.disabled=true);
    try{
     if(await start(db,owner,provider,host)){
      note.textContent=t('Tarayıcıdan uygulamaya dön. Giriş yarıda kaldıysa yeniden deneyebilirsin.','Return from the browser. Retry if interrupted.')
     }
    }
    catch(e){clear();note.textContent=message(e)}
    finally{busy=false;buttons.forEach(n=>n.disabled=false)}
   }
  }
  if(!buttons.length){
   if(!owner){host.remove();return}
   note.textContent=t('Kullanılabilen yöntemler burada görünür.','Available methods appear here.');return
  }
  note.textContent=owner?t('Bağlama mevcut profilini korur. İki ayrı hesap otomatik birleştirilmez.','Linking keeps your profile. Separate accounts are not merged.'):t('Mevcut üyeysen e-posta ile girip profilinden bağla. Apple gizli adresi ayrı hesap oluşturabilir.','Existing member? Sign in by email and link in your profile. Apple private relay can create a separate account.');
  const link=add('a',t('Gizlilik ve KVKK','Privacy'));link.href='gizlilik.html';link.target='_blank';link.rel='noopener noreferrer'
 }catch{if(owner)note.textContent=t('Bağlı yöntemler alınamadı.','Linked methods unavailable.');else host.remove()}
}
async function complete(url=new URL(location.href)){
 const out=native?{set textContent(value){
  const note=document.querySelector('dialog[open] .auth19 [role=status], #methods19[open] .auth19 [role=status]');
  if(note)note.textContent=value;
  window.showToast?.(value)
 }}:document.getElementById('result19');
 const code=url.searchParams.get('code');
 if(!native){
 document.documentElement.lang=en?'en':'tr';
 document.getElementById('back19').textContent=t('Uygulamaya dön','Return to app');
 document.getElementById('title19').textContent=t('Hesabım','My account');
 history.replaceState(null,'',url.pathname);
 }
 try{
  const request=JSON.parse(flowStore.getItem(pending)||'null');
  if(!request||!Object.hasOwn(names,request.provider)||!Number.isFinite(request.at)||Date.now()<request.at||Date.now()-request.at>maxAge)fail();
  const {owner,provider}=request;
  if(owner!==null&&(!owner||typeof owner!=='string'))fail();
  if(url.searchParams.has('error')||url.hash||url.searchParams.getAll('code').length!==1||!code||!flowStore.getItem(verifier))throw {code:url.searchParams.get('error_code')};
  flowStore.removeItem(pending);
  const db=native?window.hpPushClient:window.supabase.createClient(cfg.url,cfg.key,{auth:{detectSessionInUrl:false,autoRefreshToken:false}});
  await session(db,owner);
  const auth=temporary(),result=unwrap(await auth.exchangeCodeForSession(code));
  const user=unwrap(await auth.getUser()).user;
  if(!user?.id||user.id!==result.session?.user?.id||!ids(user).has(provider)||(owner&&user.id!==owner))fail();
  await session(db,owner);
  if(owner){
   const check=unwrap(await db.auth.getUser()).user;
   if(check.id!==owner||!ids(check).has(provider))fail();
   const methods=document.querySelector('#methods19[open]');
   if(methods)await methods.ontoggle();
   out.textContent=names[provider]+t(' mevcut hesabına bağlandı.',' linked to your account.')
  }else{
   const {access_token,refresh_token}=result.session;
   const saved=unwrap(await db.auth.setSession({access_token,refresh_token}));
   if(saved.user?.id!==user.id)fail();
   out.textContent=t('Oturum açıldı.','Signed in.')
  }
  if(native){
   if(!owner)document.querySelector('dialog.pub-dialog[open]')?.close()
  }else setTimeout(()=>location.replace('./'),1100)
 }catch(e){out.textContent=message(e)}
 finally{clear()}
}
function settings(after,db){
 if(!db)return;
 const d=document.createElement('details');d.className='settingsV10';d.id='methods19';
 const summary=document.createElement('summary');summary.textContent=t('Giriş yöntemleri','Sign-in methods');
 d.append(summary);after.before(d);
 d.ontoggle=async()=>{
  if(!d.open)return;
  const content=document.createElement('div');d.replaceChildren(summary,content);
  try{
   const current=unwrap(await db.auth.getSession()).session;
   if(!current){
    const b=document.createElement('button');b.type='button';b.className='v4btn';
    b.textContent=t('Giriş yap','Sign in');b.onclick=()=>document.getElementById('hpPubLaunch')?.click();content.append(b);return
   }
   await panel(content,db,current.user.id);
   const note=document.createElement('p');
   note.textContent=window.hpClose2?t('Hesap silme için e-posta kodu seçeneğini kullanabilirsin.','You can delete your account with an email code.'):t('Özel kayıtlar için Hesap yedeğini ayrıca kontrol et. Hesap silme parola ister. Parolan yoksa giriş ekranındaki Parolamı unuttum seçeneğini kullan.','Check your account backup separately. Deletion requires a password. If needed, use Forgot password on the sign-in screen.');
   content.append(note)
  }catch{content.textContent=t('Oturum doğrulanamadı.','Session unavailable.')}
 };
 const reset=()=>{d.open=false;d.replaceChildren(summary)};
 d.addEventListener('toggle',()=>{if(d.open)window.addEventListener('hp-session13',reset,{once:true});else window.removeEventListener('hp-session13',reset)})
}
async function receive(raw){
 if(!native||busy||typeof raw!=='string'||raw.length>4096)return;
 // Match the registered scheme, authority and path exactly, including on cold start.
 if(!raw.startsWith(callback+'?')||raw.includes('#'))return;
 let url;try{url=new URL(raw)}catch{return}
 if(!url.searchParams.has('code')&&!url.searchParams.has('error'))return;
 if(!flowStore.getItem(pending)||!flowStore.getItem(verifier))return;
 busy=true;
 try{
  await native.close();
  await complete(url)
 }finally{busy=false}
}
if(native){
 expire();
 const connect=async()=>{
  if(!window.hpPushClient)return;
  try{await native.listen(receive);listenerReady=true}catch{clear()}
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',connect,{once:true});
 else connect()
}
if(!native&&document.body.classList.contains('return19'))complete();
else window.HP19={login:(p,db)=>panel(p,db,null),linked:panel,settings}
})();
