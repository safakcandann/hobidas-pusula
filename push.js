(()=>{'use strict';
const PUBLIC_KEY="BJ3U2d1f2OeZdXRBFqEAzKAfwKrx6RUA1hRN4LtVTjp8M3lta3WwfzANaa8NZoCm91MqryXhd3QgvHOfUcO8zGo";
const types={chat:'Özel mesajlar ve genel sohbet',event:'Av organizasyonları',post:'Gönderiler ve hikâyeler',comment:'Arkadaşlık istekleri, yorumlar, yanıtlar ve beğeniler',release:'Sürüm duyuruları'};
const db=()=>window.hpPushClient;let busy=false;
const supported=()=>!window.hpBeta04&&isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const keyBytes=()=>Uint8Array.from(atob(PUBLIC_KEY.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-PUBLIC_KEY.length%4)%4)),c=>c.charCodeAt(0));
const status=t=>{const e=document.getElementById('hpPushStatus');if(e)e.textContent=t};
async function reg(){const r=await navigator.serviceWorker.getRegistration();if(!r)throw Error('Service Worker hazır değil; uygulamayı yenile.');return r}
async function account(){if(!db())throw Error('Bulut bağlantısı yok.');const {data,error}=await db().auth.getUser();if(error||!data.user)throw Error('Önce Topluluk bölümünden giriş yap.');return data.user}
function choices(){return Object.keys(types).filter(k=>document.getElementById('hpPush_'+k)?.checked)}
const pref12=id=>'hp12_push_'+id;
const note12=text=>{status(text);const message=document.getElementById('pushMessage12');if(message)message.textContent=text};
function remember12(id,value){try{localStorage.setItem(pref12(id),JSON.stringify(value))}catch{}}
function preference12(id){try{return JSON.parse(localStorage.getItem(pref12(id)))}catch{return null}}
let current12=null;
async function setEnabled(options={}){
 if(busy)return;
 const {silent=false,id=null,topics=choices()}=options;
 busy=true;
 try{
  if(!supported())throw Error('Bu cihazda Web Push kullanılamıyor.');
  if(silent&&Notification.permission!=='granted')return;
  const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
  if(permission!=='granted')throw Error('Bildirim izni kapalı. Telefon ayarlarını kontrol et.');
  const u=await account();
  if(id&&id!==u.id)return;
  const r=await reg();
  let sub=await r.pushManager.getSubscription();
  if(sub&&sub.options.applicationServerKey&&Array.from(new Uint8Array(sub.options.applicationServerKey)).join()!==Array.from(keyBytes()).join()){
   await sub.unsubscribe();sub=null
  }
  if(id&&current12!==id)return;
  if(!sub)sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes()});
  const j=sub.toJSON();
  if(id&&current12!==id)return;
  const {error}=await db().from('hp_push_devices').upsert({owner:u.id,endpoint:j.endpoint,keys:j.keys,topics},{onConflict:'endpoint'});
  if(error)throw error;
  remember12(u.id,{enabled:true,topics});
  document.getElementById('pushAsk12')?.remove();
  status('Bildirimler bu cihazda açık. Test bildirimi gönderebilirsin.')
 }catch(e){note12('Bildirim açılamadı · '+e.message)}finally{busy=false}
}
async function start12(id){
 if(!supported()||!id||id!==current12||busy)return;
 const previous=preference12(id);
 if(previous?.enabled&&Array.isArray(previous.topics)&&Notification.permission==='granted'){
  return setEnabled({silent:true,id,topics:previous.topics})
 }
 if(previous||Notification.permission!=='default'||document.getElementById('pushAsk12'))return;
 const home=document.getElementById('hp53home');if(!home)return;
 const box=document.createElement('section');box.id='pushAsk12';box.className='v4card';
 const msg=document.createElement('p');msg.id='pushMessage12';msg.setAttribute('role','status');
 msg.textContent=document.documentElement.lang==='en'?'Enable messages, fishing events and community updates on this device?':'Mesaj, av etkinliği ve topluluk bildirimlerini bu cihazda açalım mı?';
 box.append(msg);
 for(const on of [true,false]){
  const b=document.createElement('button');b.type='button';b.className='v4btn'+(on?' primary':'');
  b.textContent=document.documentElement.lang==='en'?(on?'Enable':'No thanks'):(on?'Bildirimleri aç':'İstemiyorum');
  b.onclick=async()=>{
   if(busy||current12!==id)return;
   remember12(id,{enabled:false});
   if(!on){box.remove();return}
   await setEnabled({id,topics:Object.keys(types)});
   b.textContent='Tekrar dene'
  };box.append(b)
 }
 home.prepend(box)
}
db()?.auth.onAuthStateChange((event,session)=>{
 const id=session?.user?.id||null;
 if(id===current12)return;
 current12=id;document.getElementById('pushAsk12')?.remove();
 if(id)setTimeout(()=>start12(id),2900)
});
let checked16=0;
document.addEventListener?.('visibilitychange',()=>{
 if(document.hidden||!current12||!preference12(current12)?.enabled||Date.now()-checked16<1800000)return;
 checked16=Date.now();start12(current12)
});
window.addEventListener('online',()=>{if(current12&&preference12(current12)?.enabled)start12(current12)});
async function disable(){if(!supported())return;const r=await reg(),sub=await r.pushManager.getSubscription();if(sub){try{await db()?.from('hp_push_devices').delete().eq('endpoint',sub.endpoint)}finally{await sub.unsubscribe()}}}
window.hpPushBeforeLogout=async()=>{try{await disable()}catch(e){console.warn('Push aboneliği kapatılamadı',e.message)}};
async function test(){try{await account();if(!supported()||Notification.permission!=='granted'||!(await (await reg()).pushManager.getSubscription()))throw Error('Önce bu cihazda bildirimleri aç.');const {error}=await db().rpc('hp_push_test');if(error)throw error;status('Test isteği gönderildi. Telefonunda bildirimi kontrol et.')}catch(e){status('Test gönderilemedi: '+e.message)}}
async function read(){try{if(!supported()){status('Bu ortam Web Push desteklemiyor. iPhone’da ana ekran uygulamasını aç.');return}const u=await account(),r=await reg(),sub=await r.pushManager.getSubscription();if(!sub){status('Bu cihazda bildirimler kapalı.');return}const {data,error}=await db().from('hp_push_devices').select('topics').eq('owner',u.id).eq('endpoint',sub.endpoint).maybeSingle();if(error)throw error;if(!data){status('Cihaz aboneliği sunucuda kayıtlı değil. Bildirimleri aç.');return}for(const k of Object.keys(types)){const e=document.getElementById('hpPush_'+k);if(e)e.checked=data.topics.includes(k)}status('Bu cihazda bildirimler açık.')}catch(e){status(e.message)}}
settingsSections.set('notifications',()=>{if(window.hpBeta04)return mod.prepend(window.hpBeta04());const box=document.createElement('section');box.className='v4card';box.innerHTML='<h3>Telefon bildirimleri</h3><p class="v4muted">Her cihazda ayrı izin gerekir. Bildirimler uygulama kapalıyken de gelebilir.</p><p id="hpPushStatus" role="status" class="v4muted">Kontrol ediliyor…</p>'+Object.entries(types).map(([k,v])=>'<label style="display:flex;align-items:center;gap:10px"><input style="width:auto" type="checkbox" id="hpPush_'+k+'" checked>'+v+'</label>').join('')+'<div class="v4row"><button class="v4btn primary" id="hpPushOn">Bildirimleri aç / Kaydet</button><button class="v4btn" id="hpPushTest">Test bildirimi</button><button class="v4btn" id="hpPushOff">Bu cihazda kapat</button></div>';mod.prepend(box);box.querySelector('#hpPushOn').onclick=()=>setEnabled();box.querySelector('#hpPushTest').onclick=test;box.querySelector('#hpPushOff').onclick=async()=>{if(busy)return;try{const id=current12||(await account()).id;remember12(id,{enabled:false});await disable();status('Bu cihazda bildirimler kapalı.')}catch(e){status(e.message)}};read()});
if(new URLSearchParams(location.search).has('hpnotify'))setTimeout(()=>{if(!document.getElementById('hpPubCommunity')&&!document.getElementById('hp5'))document.querySelector('[data-hpnav="COMMUNITY"]')?.click()},600);
})();
