import {probe} from './beta.mjs';
const t=(a,b)=>document.documentElement.lang==='en'?b:a;
const add=(root,tag,label)=>{
 const n=document.createElement(tag);n.textContent=label;
 if(tag==='button'){n.type='button';n.className='v4btn'}
 root.append(n);return n
};
export async function request(db,owner,action,fields={}){
 const {data,error}=await db.auth.getSession();
 const session=data?.session;
 if(error||!owner||session?.user?.id!==owner||!session.access_token)throw Error('session');
 const result=await db.functions.invoke('hp-mobile2',{body:{...fields,owner,action},
  headers:{Authorization:'Bearer '+session.access_token}});
 if(result.error||result.data?.ok!==true)throw Error('service')
}
async function verified(db){
 const {data,error}=await db.auth.getUser();
 if(error||!data?.user?.id)throw Error('login');
 return data.user
}
export function closePanel(form,db,storage){
 const panel=document.createElement('details');form.after(panel);
 add(panel,'summary',t('Parola olmadan sil','Delete without a password'));
 const send=add(panel,'button',t('Kayıtlı e-postama kod gönder','Send code to my email'));
 const code=add(panel,'input','');code.type='password';code.autocomplete='one-time-code';code.inputMode='numeric';code.maxLength=10;
 code.placeholder=t('E-posta kodu','Email code');code.setAttribute('aria-label',code.placeholder);
 const phrase=add(panel,'input','');phrase.placeholder='HESABIMI SİL';phrase.setAttribute('aria-label',phrase.placeholder);
 const remove=add(panel,'button',t('Hesabımı kalıcı sil','Permanently delete account'));
 const note=add(panel,'p','');note.setAttribute('role','status');
 let owner=null,seq=0;
 function reset(){seq++;owner=null;code.value=phrase.value=note.textContent='';remove.disabled=true}
 reset();panel.ontoggle=()=>{if(!panel.open)reset()};
 window.addEventListener('hp-session13',reset,{once:true});
 send.onclick=async()=>{
  reset();send.disabled=true;
  const n=seq;
  try{
   const user=await verified(db);
   if(!user.email_confirmed_at||!user.email)throw Error();
   if(user.factors?.some(f=>f.status==='verified')&&(await db.auth.mfa.getAuthenticatorAssuranceLevel()).data?.currentLevel!=='aal2')throw Error();
   if(n!==seq||!confirm(user.email+'\n'+t('Silme işlemi için kod gönderilsin mi?','Send a deletion code?')))return;
   await request(db,user.id,'code');
   if(n!==seq)return;
   owner=user.id;remove.disabled=false;
   note.textContent=t('Kodu gir ve HESABIMI SİL yaz.','Enter the code and type HESABIMI SİL.')
  }catch{note.textContent=t('Kodu gönderemedik. E-postanı, ikinci adımı ve bağlantını kontrol et.','Check your email, second step and network.')}
  finally{send.disabled=false}
 };
 remove.onclick=async()=>{
  const expected=owner,token=code.value;
  if(!expected||!/^\d{6,10}$/.test(token)||phrase.value!=='HESABIMI SİL'){
   note.textContent=t('Kodu ve onay metnini kontrol et.','Check the code and confirmation.');return
  }
  remove.disabled=send.disabled=true;
  try{
   const user=await verified(db);
   if(user.id!==expected||owner!==expected||!panel.isConnected)throw Error();
   if(!confirm(user.email+'\n'+t('Sunucu hesabın ve bağlı kayıtlar kalıcı silinecek. Devam et?','Your account and cloud data will be permanently deleted. Continue?')))return;
   await request(db,expected,'delete',{code:token,confirm:phrase.value});
   if((await db.auth.getSession()).data.session?.user.id===expected){
    window.hpPause18?.();localStorage.removeItem(storage(expected));
    await db.auth.signOut({scope:'local'});location.reload()
   }
  }catch{note.textContent=t('Silme doğrulanamadı. Hesabını kontrol et.','Deletion unconfirmed. Check your account.')}
  finally{code.value='';send.disabled=false;remove.disabled=!owner}
 }
}
export function notifications(push,platform){
 const key='hp2_alert_owner';
 let generation=0,working=false;
 const clear=async()=>{
  generation++;localStorage.removeItem(key);
  await push.unregister().catch(()=>{})
 };
 async function enroll(db,owner,interactive){
  if(working)throw Error('busy');
  working=true;
  const n=generation;
  try{
   if(!interactive&&(await push.checkPermissions()).receive!=='granted')return;
   const token=await probe(push);
   if(generation!==n)throw Error('session');
   await request(db,owner,'on',{token,platform});
   if(generation!==n)throw Error('session');
   localStorage.setItem(key,owner)
  }finally{working=false}
 }
 const connect=()=>{
  const db=window.hpPushClient;
  if(!db)return;
  db.auth.onAuthStateChange((event,session)=>{
   const owner=localStorage.getItem(key);
   if(event==='SIGNED_OUT'||owner&&session?.user?.id!==owner){void clear();return}
   if(owner&&event==='INITIAL_SESSION')setTimeout(()=>{if(localStorage.getItem(key)===owner)enroll(db,owner,false).catch(()=>{})},0)
  })
 };
 window.addEventListener('load',connect,{once:true});
 return (box)=>{
  const db=window.hpPushClient;
  const note=add(box,'p','');note.setAttribute('role','status');
  const buttons=[];
  function button(title,action){
   const b=add(box,'button',title);buttons.push(b);
   b.onclick=async()=>{
    buttons.forEach(v=>v.disabled=true);
    try{
     const owner=(await verified(db)).id;
     if(action==='on'){
      if(!confirm(t('Bu telefonun bildirim anahtarı hesabına bağlansın mı?','Link this device token to your account?')))return;
      await enroll(db,owner,true)
     }else{
      await request(db,owner,action);
      if(action==='off')await clear()
     }
     note.textContent=action==='test'?t('Sağlayıcı kabul etti. Teslimatı telefonda kontrol et.','Provider accepted. Check delivery on device.'):
      action==='off'?t('Kayıt kaldırıldı.','Registration removed.'):t('Bu cihaz kaydedildi.','Device registered.')
    }catch{note.textContent=t('İşlem doğrulanamadı. Oturumu, bağlantıyı ve izni kontrol et.','Check your session, connection and permissions.')}
    finally{buttons.forEach(v=>v.disabled=false)}
   }
  }
  button(t('Uzaktan bildirimleri aç','Enable remote alerts'),'on');
  button(t('Deneme bildirimi gönder','Send test alert'),'test');
  button(t('Bu cihazı kaldır','Unregister this device'),'off')
 }
}
