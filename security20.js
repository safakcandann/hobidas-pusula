'use strict';
window.hpSecurity20=function(after,db){
 if(!db)return;
 const t=(a,b)=>document.documentElement.lang==='en'?b:a;
 const d=document.createElement('details');d.id='security20';d.className='settingsV10';
 const add=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;d.append(n);return n};
 add('summary',t('Hesap güvenliği','Account security'));
 const info=add('p','');info.style.overflowWrap='anywhere';
 const sessions=add('section','');sessions.id='sessions20';
 const render=(parent,tag,text)=>{
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node
 };
 async function showSessions(user,n){
  if(n!==seq||!d.open||user.id!==owner)return;
  sessions.replaceChildren();
  const mfa=db.auth.mfa;
  const factors=(user.factors||[]).filter(f=>f.status==='verified');
  const valid=async()=>{
   const u=await verified();
   if(n!==seq||!d.open||!d.isConnected||u.id!==user.id)throw Error();
   return u
  };
  function action(label,run){
   const b=render(sessions,'button',label);b.className='v4btn';b.type='button';
   b.onclick=async()=>{
    if(b.disabled)return;
    b.disabled=true;msg.textContent='';
    try{await valid();await run()}
    catch{if(n===seq)msg.textContent=t('İşlem doğrulanamadı. Oturumu, kodu ve bağlantıyı kontrol et.','Unable to verify. Check your session, code and connection.')}
    finally{b.disabled=false}
   };
   return b
  }
  function challenge(items,qr){
   sessions.replaceChildren();
   render(sessions,'h4',t('İki aşamalı doğrulama','Two-step verification'));
   if(qr){
    render(sessions,'p',t('QR kodunu doğrulama uygulamanla tara. Kimseyle paylaşma.','Scan with your authenticator. Never share this QR code.'));
    const img=render(sessions,'img','');img.alt=t('Kurulum kodu','Setup code');img.width=196;img.style.maxWidth='100%';img.src=qr
   }
   const select=render(sessions,'select','');select.hidden=items.length===1;
   select.setAttribute('aria-label',t('Doğrulayıcı','Authenticator'));
   items.forEach((f,i)=>render(select,'option',f.friendly_name||t('Doğrulayıcı ','Authenticator ')+(i+1)).value=f.id);
   const label=render(sessions,'label',t('6 haneli kod','6-digit code'));
   const input=render(label,'input','');input.inputMode='numeric';input.autocomplete='one-time-code';input.maxLength=6;
   input.type='password';input.id='otp20';
   const submit=action(t('Kodu doğrula','Verify code'),async()=>{
    const code=input.value;input.value='';
    if(!/^[0-9]{6}$/.test(code))throw Error();
    const {error}=await mfa.challengeAndVerify({factorId:select.value,code});
    if(error)throw error;
    const u=await valid();
    sessions.replaceChildren();await showSessions(u,n);
    if(n===seq)window.dispatchEvent(new Event('hp-verified20'))
   });
   submit.id='verify20';
   if(qr)action(t('Kurulumu iptal et','Cancel setup'),async()=>{
    const u=await valid();
    if(!u.factors?.some(f=>f.id===items[0].id&&f.status==='unverified'))throw Error();
    if((await mfa.unenroll({factorId:items[0].id})).error)throw Error();
    await showSessions(await valid(),n)
   })
  }
  try{
   if(factors.length){
    const {data,error}=await mfa.getAuthenticatorAssuranceLevel();
    if(n!==seq)return;
    if(error)throw error;
    if(data.currentLevel!=='aal2'){
     const options=factors.filter(f=>f.factor_type==='totp');
     if(options.length)challenge(options);
     else render(sessions,'p',t('Bu doğrulama yöntemi desteklenmiyor.','Unsupported verification method.'));
     return
    }
    render(sessions,'strong',t('İkinci adım doğrulandı','Second step verified'))
   }
   const {data,error}=await db.rpc('hp20_sessions');
   if(n!==seq)return;
   const unavailable=error?.code==='PGRST202';
   if(unavailable)render(sessions,'p',t('Oturum listesi sunucuda etkin değil.','Session list unavailable on this server.'));
   if(!unavailable&&(error||!Array.isArray(data)||!data.some(r=>r.this_session===true)))throw Error();
   await valid();
   for(const f of factors.filter(x=>x.factor_type==='totp')){
    const remove=action(t('Doğrulayıcıyı kaldır','Remove authenticator')+' · '+(f.friendly_name||f.id.slice(-6)),async()=>{
     if(!confirm(t('Son doğrulayıcıyı kaldırırsan bulut yedeği ve oturum listesi için ikinci adım kapanır. Devam edilsin mi?','Removing your last authenticator disables the second step for backups and sessions. Continue?')))return;
     const level=await mfa.getAuthenticatorAssuranceLevel();
     if(level.error||level.data?.currentLevel!=='aal2')throw Error();
     const u=await valid();
     if(!u.factors?.some(x=>x.id===f.id&&x.status==='verified'))throw Error();
     if((await mfa.unenroll({factorId:f.id})).error)throw Error();
     await showSessions(await valid(),n)
    });
    remove.classList.add('removeFactor20')
   }
   if(!factors.length&&mfa){
    for(const f of (user.factors||[]).filter(x=>x.status==='unverified'&&x.factor_type==='totp')){
     action(t('Yarım kalan kurulumu temizle','Clear unfinished setup'),async()=>{
      const u=await valid();
      if(!u.factors.some(x=>x.id===f.id&&x.status==='unverified'))throw Error();
      if(!confirm(t('Bu tamamlanmamış kurulum iptal edilsin mi?','Cancel this unfinished setup?')))return;
      if((await mfa.unenroll({factorId:f.id})).error)throw Error();
      await showSessions(await valid(),n)
     })
    }
    const setup=action(t('Doğrulama uygulaması bağla','Set up authenticator'),async()=>{
     if(!confirm(t('Bulut yedeği ve oturum listesi için kod gerekecek. Kurtarma akışı hazır değil. Doğrulayıcıyı kaybedersen erişimini kaybedebilirsin. Devam edilsin mi?','Backups and session lists will require a code. Recovery is unavailable. Losing your authenticator may block access. Continue?')))return;
     const {data:f,error}=await mfa.enroll({factorType:'totp',issuer:'Hobidaş Pusula'});
     if(error||!f?.id||!f.totp?.qr_code?.startsWith('data:image/svg+xml'))throw Error();
     await valid();challenge([f],f.totp.qr_code)
    });
    setup.id='setup20'
   }
   if(unavailable)return;
   render(sessions,'h4',t('Kayıtlı oturumlar','Recorded sessions'));
   render(sessions,'small',t('Son 50 oturum. Aynı cihaz birden fazla görünebilir. Tarih son yenilemeyi veya açılışı gösterir.','Up to 50 sessions. Devices can repeat. Date shows last refresh or start.'));
   for(const row of data.slice(0,50)){
    const date=new Date(row.refreshed||row.started);
    const stamp=Number.isFinite(date.getTime())?date.toLocaleString(t('tr-TR','en-GB')):'—';
    render(sessions,'p',(row.this_session?t('Bu oturum · ','This session · '):'')+row.platform+' · '+stamp)
   }
  }catch{
   if(n===seq)render(sessions,'p',t('Oturum listesi alınamadı.','Session list unavailable.'))
  }
 }
 const note=add('small',t('Bu oturum açık kalır. Diğer cihazların erişimi mevcut erişim anahtarları dolana kadar sürebilir. Yerel kayıtlar silinmez.','This session stays open. Other devices may retain access until their tokens expire. Local data stays.'));
 const btn=add('button',t('Diğer oturumlardan çıkış yap','Sign out other sessions'));
 btn.id='others20';btn.type='button';btn.className='v4btn';
 const msg=add('p','');msg.setAttribute('role','status');
 after.before(d);
 let seq=0,owner;
 function clear(){
  seq++;sessions.replaceChildren();owner=null;info.textContent=msg.textContent='';btn.hidden=note.hidden=true;btn.disabled=true
 }
 clear();
 const verified=async()=>{
  const {data,error}=await db.auth.getUser();
  if(error||!data?.user?.id)throw Error();
  return data.user
 };
 const fail=t('Oturumu doğrulayamadık. Girişini ve bağlantını kontrol et.','Could not verify session. Check sign-in and connection.');
 d.ontoggle=async()=>{
  clear();if(!d.open)return;
  const n=seq;info.textContent=t('Oturum kontrol ediliyor…','Checking session…');
  try{
   const user=await verified();if(n!==seq)return;
   owner=user.id;info.textContent=user.email||owner;
   btn.hidden=note.hidden=btn.disabled=false;await showSessions(user,n)
  }catch{if(n===seq)info.textContent=fail}
 };
 const reset=()=>{clear();d.open=false};
 window.addEventListener('hp-session13',reset);
 const observer=new MutationObserver(()=>{
  if(d.isConnected)return;
  observer.disconnect();window.removeEventListener('hp-session13',reset);reset()
 });
 observer.observe(document.body,{subtree:true,childList:true});
 btn.onclick=async()=>{
  if(!owner||btn.disabled)return;
  const n=seq;btn.disabled=true;msg.textContent='';
  try{
   const u=await verified();if(n!==seq||u.id!==owner)throw Error();
   if(!confirm((u.email||u.id)+'\n'+t('Diğer tüm oturumlar kapatılsın mı?','Sign out all other sessions?')))return;
   const session=await db.auth.getSession();
   if(n!==seq||session.error||session.data?.session?.user?.id!==owner)throw Error();
   const {error}=await db.auth.signOut({scope:'others'});
   if(error)throw error;
   if(n===seq){sessions.replaceChildren();await showSessions(await verified(),n)}
   if(n===seq)msg.textContent=t('Sunucu diğer oturumları kapatma isteğini kabul etti.','Server accepted the sign-out request.')
  }catch{if(n===seq)msg.textContent=t('Çıkış doğrulanamadı. Oturumunu ve bağlantını kontrol et.','Sign-out unconfirmed. Check your session and connection.')}
  finally{if(n===seq)btn.disabled=false}
 }
};
