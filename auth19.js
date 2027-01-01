(()=>{
'use strict';
const en=localStorage.getItem('hp10_locale')==='en',t=(a,b)=>en?b:a;
const names={google:'Google',apple:'Apple'},pending='hp19_pending',verifier='hp19_verifier';
const cfg=window.HP_CLOUD;
const callback=new URL('auth19.html',location.href).href;
const ids=u=>new Set((u?.identities||[]).map(i=>i.provider));
function clear(){sessionStorage.removeItem(pending);sessionStorage.removeItem(verifier)}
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
  getItem(k){return k===key+'-code-verifier'?sessionStorage.getItem(verifier):memory.get(k)??null},
  setItem(k,v){if(k===key+'-code-verifier')sessionStorage.setItem(verifier,v);else memory.set(k,v)},
  removeItem(k){if(k===key+'-code-verifier')sessionStorage.removeItem(verifier);else memory.delete(k)}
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
 if(owner){
  const user=unwrap(await db.auth.getUser()).user;
  if(user.id!==owner||ids(user).has(provider))fail();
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
 if(![new URL(cfg.url).origin,allowed].includes(target.origin)||target.username||target.password||!sessionStorage.getItem(verifier))fail();
 await session(db,owner);
 if(!host.isConnected)fail();
 sessionStorage.setItem(pending,JSON.stringify({owner,provider,at:Date.now()}));
 location.assign(target.href)
}
function message(e){
 if(['identity_already_exists','email_exists','user_already_exists'].includes(e?.code))return t('Bu kimlik başka bir hesapta. Hesaplar birleştirilmedi. Önce eski giriş yöntemini kullan.','Identity already in use. Accounts were not merged. Use the original sign-in method.');
 if(e?.code==='manual_linking_disabled')return t('Hesap bağlama etkin değil. Mevcut girişin geçerli.','Account linking is disabled. Your existing login still works.');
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
  const buttons=[];
  const agreement=owner?null:window.HPStore.agreement();
  if(agreement)host.append(agreement);
  for(const [provider,name] of Object.entries(names)){
   if(linked.has(provider)){add('small',name+t(' bağlı',' linked'));continue}
   if(external[provider]!==true)continue;
   const b=add('button',owner?name+t(' bağla',' · Link'):en?'Continue with '+name:name+' ile devam et');
   b.type='button';b.className=provider+'19';buttons.push(b);
   b.onclick=async()=>{
    if(agreement&&!agreement.querySelector('input').reportValidity())return;
    buttons.forEach(n=>n.disabled=true);
    try{await start(db,owner,provider,host)}
    catch(e){clear();note.textContent=message(e)}
    finally{buttons.forEach(n=>n.disabled=false)}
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
async function complete(){
 const out=document.getElementById('result19'),url=new URL(location.href),code=url.searchParams.get('code');
 document.documentElement.lang=en?'en':'tr';
 document.getElementById('back19').textContent=t('Uygulamaya dön','Return to app');
 document.getElementById('title19').textContent=t('Hesabım','My account');
 history.replaceState(null,'',url.pathname);
 try{
  const request=JSON.parse(sessionStorage.getItem(pending)||'null');
  if(!request||!Object.hasOwn(names,request.provider)||!Number.isFinite(request.at)||Date.now()<request.at||Date.now()-request.at>600000)fail();
  const {owner,provider}=request;
  if(owner!==null&&(!owner||typeof owner!=='string'))fail();
  if(url.searchParams.has('error')||url.hash||url.searchParams.getAll('code').length!==1||!code||!sessionStorage.getItem(verifier))throw {code:url.searchParams.get('error_code')};
  sessionStorage.removeItem(pending);
  const db=window.supabase.createClient(cfg.url,cfg.key,{auth:{detectSessionInUrl:false,autoRefreshToken:false}});
  await session(db,owner);
  const auth=temporary(),result=unwrap(await auth.exchangeCodeForSession(code));
  const user=unwrap(await auth.getUser()).user;
  if(!user?.id||user.id!==result.session?.user?.id||!ids(user).has(provider)||(owner&&user.id!==owner))fail();
  await session(db,owner);
  if(owner){
   const check=unwrap(await db.auth.getUser()).user;
   if(check.id!==owner||!ids(check).has(provider))fail();
   out.textContent=names[provider]+t(' mevcut hesabına bağlandı.',' linked to your account.')
  }else{
   const {access_token,refresh_token}=result.session;
   const saved=unwrap(await db.auth.setSession({access_token,refresh_token}));
   if(saved.user?.id!==user.id)fail();
   out.textContent=t('Oturum açıldı.','Signed in.')
  }
  setTimeout(()=>location.replace('./'),1100)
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
   note.textContent=t('Hesabı silmeden önce kişisel yedeğini kontrol et.','Check your device backup before deleting your account.');
   content.append(note)
  }catch{content.textContent=t('Oturum doğrulanamadı.','Session unavailable.')}
 };
 const reset=()=>{d.open=false;d.replaceChildren(summary)};
 d.addEventListener('toggle',()=>{if(d.open)window.addEventListener('hp-session13',reset,{once:true});else window.removeEventListener('hp-session13',reset)})
}
if(document.body.classList.contains('return19'))complete();
else window.HP19={login:(p,db)=>panel(p,db,null),linked:panel,settings}
})();
