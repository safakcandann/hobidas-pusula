'use strict';
window.hpSecurity20=function(after,db){
 if(!db)return;
 const t=(a,b)=>document.documentElement.lang==='en'?b:a;
 const d=document.createElement('details');d.id='security20';d.className='settingsV10';
 const add=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;d.append(n);return n};
 add('summary',t('Hesap güvenliği','Account security'));
 const info=add('p','');info.style.overflowWrap='anywhere';
 const note=add('small',t('Bu oturum açık kalır. Diğer cihazların erişimi mevcut erişim anahtarları dolana kadar sürebilir. Yerel kayıtlar silinmez.','This session stays open. Other devices may retain access until their tokens expire. Local data stays.'));
 const btn=add('button',t('Diğer oturumlardan çıkış yap','Sign out other sessions'));
 btn.id='others20';btn.type='button';btn.className='v4btn';
 const msg=add('p','');msg.setAttribute('role','status');
 after.before(d);
 let seq=0,owner;
 function clear(){
  seq++;owner=null;info.textContent=msg.textContent='';btn.hidden=note.hidden=true;btn.disabled=true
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
   btn.hidden=note.hidden=btn.disabled=false
  }catch{if(n===seq)info.textContent=fail}
 };
 window.addEventListener('hp-session13',()=>{clear();d.open=false});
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
   if(n===seq)msg.textContent=t('Sunucu diğer oturumları kapatma isteğini kabul etti.','Server accepted the sign-out request.')
  }catch{if(n===seq)msg.textContent=t('Çıkış doğrulanamadı. Oturumunu ve bağlantını kontrol et.','Sign-out unconfirmed. Check your session and connection.')}
  finally{if(n===seq)btn.disabled=false}
 }
};
