(()=>{
'use strict';
const screens={HOME:'Ana sayfa',PUSULA:'Meralar',GEAR:'Çantam',COMMUNITY:'Topluluk',FISH_AI:'Balığı tanı',FORECAST:'Tahmin',SETTINGS:'Ayarlar',JOURNAL:'Av günlüğüm',GUIDE:'Balık rehberi',ACADEMY:'Eğitim',COMPARE:'Karşılaştır',ADVICE:'Öneriler'};
const season=month=>Math.floor((month%12)/3)+1;
function summarize(rows,now=Date.now()){
 const seen=new Set(),groups=new Map();
 for(const r of rows){
  if(!HP94.validResult(r)||seen.has(r.id)||r.at>now||now-r.at>730*86400000)continue;
  seen.add(r.id);
  const q=season(new Date(r.at+10800000).getUTCMonth()+1),key=r.species+':'+q;
  const b=groups.get(key)||{species:r.species,season:q,trips:0,wins:0};
  b.trips++;b.wins+=Number(r.count>0);groups.set(key,b)
 }
 return [...groups.values()]
}
function nearest(rows,s,limit,ttl,now=Date.now()){
 let best=null;
 for(const r of rows||[]){
  if(![r.lat,r.lon,r.at].every(Number.isFinite)||now-r.at>ttl||r.at>now+300000)continue;
  const km=haversineKm(s.lat,s.lon,r.lat,r.lon);
  if(km<=limit&&(!best||km<best.km))best={...r,km}
 }
 return best
}
function combine12(feeds,now=Date.now()){
 const stations=new Map();
 let marine=[],biology=[],latest=0;
 for(const f of feeds){
  for(const r of Array.isArray(f?.stations)?f.stations:[]){
   if(!r||typeof r.id!=='string'||!/^[A-Z0-9]{4}$/.test(r.id)||![r.lat,r.lon,r.at,r.temp,r.wind].every(Number.isFinite))continue;
   if(r.at>now||now-r.at>7200000||r.wind<0||r.wind>371||r.temp< -60||r.temp>60||r.lat<35||r.lat>43||r.lon<25||r.lon>45)continue;
   if((stations.get(r.id)?.at||0)<r.at)stations.set(r.id,r)
  }
  const bio=(Array.isArray(f?.biology)?f.biology:[]).filter(r=>r&&[r.lat,r.lon,r.at,r.chl,r.o2,r.kd].every(Number.isFinite)&&r.at<=now&&now-r.at<129600000&&r.chl>=0&&r.chl<500&&r.o2>=0&&r.o2<1000&&r.kd>=0&&r.kd<100);
  if(bio.length&&bio[0].at>(biology[0]?.at||0))biology=bio;
  const good=(Array.isArray(f?.marine)?f.marine:[]).filter(r=>r&&[r.lat,r.lon,r.at,r.temp,r.salt,r.speed].every(Number.isFinite)&&r.at<=now&&now-r.at<=129600000&&r.temp> -5&&r.temp<45&&r.salt>=0&&r.salt<50&&r.speed>=0&&r.speed<8);
  if(good.length&&good[0].at>latest){marine=good;latest=good[0].at}
 }
 return {stations:[...stations.values()],marine,...(biology.length?{biology}:{})}
}
if(typeof module!=='undefined'&&module.exports){module.exports={combine12,summarize,nearest,season};return}
const tr11=(a,b)=>document.documentElement.lang==='en'?b:a;
const db=window.hpPushClient;
const add=(p,tag,t)=>{const el=document.createElement(tag);if(t!=null)el.textContent=t;p.append(el);return el};
const fold=(p,title)=>{const d=add(p,'details');d.className='settingsV10';add(d,'summary',title);return d};
const action=(p,title,run)=>{
 const b=add(p,'button',title);b.type='button';b.className='v4btn';
 b.onclick=async()=>{b.disabled=true;try{await run()}finally{b.disabled=false}};return b
};
let last='',model=new Map(),modelRequest=0;
const missingRpc=e=>['PGRST202','42883'].includes(e?.code);
const pendingText='Bu özellik için sunucu kurulumu henüz tamamlanmadı.';
function visit(screen){
 if(last===screen||!Object.hasOwn(screens,screen))return;
 last=screen;
 if(localStorage.getItem('hp10_metrics')!=='on'||!window.HP_CLOUD||!navigator.onLine)return;
 const {url,key}=window.HP_CLOUD;
 fetch(url+'/rest/v1/rpc/hp10_visit',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
 headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({screen_name:screen})}).catch(()=>{})
}
async function rpc(name,args={}){
 if(!db)throw Error();
 const {data,error}=await db.rpc(name,args);if(error)throw error;return data
}
async function refresh(){
 const request=++modelRequest;
 try{
  const rows=await rpc('hp10_model');
  if(request!==modelRequest)return;
  model=new Map(rows.map(x=>[x.species+':'+x.season,x.adjustment]))
 }catch{if(request===modelRequest)model.clear()}
}
function adjust(id,month){
 const a=model.get(id+':'+season(month));return Number.isInteger(a)&&Math.abs(a)<=4?a:0
}
let cache,expires=0;
window.addEventListener('online',()=>{expires=0});

function feeds(){
 if(!cache||Date.now()>expires){
  expires=Date.now()+600000;
  const saved=fetch('./conditions10.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
  const live=!window.hpRC?.feed&&window.HP_CLOUD?fetch(window.HP_CLOUD.url+'/functions/v1/hp-stations10',{
   credentials:'omit',referrerPolicy:'no-referrer',headers:{apikey:window.HP_CLOUD.key},signal:AbortSignal.timeout(10000)
  }).then(r=>r.ok?r.json():null).catch(()=>null):null;
  const snapshot=fetch('https://raw.githubusercontent.com/safakcandann/hobidas-pusula/conditions-v12/conditions10.json',{
   cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(11000)
  }).then(r=>r.ok?r.json():null).catch(()=>null);
  cache=window.hpRC?.feed?window.hpRC.feed(saved,snapshot,combine12).then(data=>{
   if(!data.stations.length)expires=Math.min(expires,Date.now()+60000);return data
  }):Promise.all([saved,live,snapshot]).then(values=>{
   const data=combine12(values);
   if(!data.stations.length)expires=Math.min(expires,Date.now()+60000);
   return data
  })
 }
 return cache
}
const galleryCache=new Map();
function gallery(parent,s){
 if(s.personal||!Number.isFinite(s.lat)||!Number.isFinite(s.lon))return;
 const d=fold(parent,tr11('Çevre fotoğrafları','Nearby photos')),note=add(d,'p',tr11('750 m içindeki fotoğraflar için bu noktanın koordinatları Wikimedia Commons’a gönderilir.','Fetching photos within 750 m sends this spot’s coordinates to Wikimedia Commons.'));
 const grid=add(d,'div');grid.className='gallery10';
 const load=action(d,tr11('Fotoğrafları getir','Load photos'),async()=>{
  const query=new URLSearchParams({action:'query',generator:'geosearch',ggsnamespace:6,ggscoord:s.lat+'|'+s.lon,ggsradius:750,ggslimit:10,
   prop:'imageinfo',iiprop:'url|extmetadata|mime',iiurlwidth:500,iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl',format:'json',formatversion:2,origin:'*'});
  const key=String(query);
  try{
   note.textContent='Çevre taranıyor…';
   if(!galleryCache.has(key)){
    const r=await fetch('https://commons.wikimedia.org/w/api.php?'+key,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(14000)});
    if(!r.ok)throw Error();
    const data=await r.json();if(data.error)throw Error();
    if(galleryCache.size>=12)galleryCache.delete(galleryCache.keys().next().value);
    galleryCache.set(key,data.query?.pages||[])
   }
   if(!grid.isConnected)return;
   grid.replaceChildren();
   for(const page of galleryCache.get(key)){
    const i=page.imageinfo?.[0],m=i?.extmetadata;
    if(i?.mime!=='image/jpeg'||!/^https:\/\/(thumb|upload)\.wikimedia\.org\//.test(i.thumburl)||!/^https:\/\/commons\.wikimedia\.org\/wiki\//.test(i.descriptionurl))continue;
    if(!m?.Artist?.value||!/^https:\/\/creativecommons\.org\//.test(m.LicenseUrl?.value)||!m.LicenseShortName?.value)continue;
    const artist=m.Artist.value.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').trim();if(!artist)continue;
    const f=add(grid,'figure'),a=add(f,'a'),img=add(a,'img');
    a.href=i.descriptionurl;a.target='_blank';a.rel='noopener noreferrer';
    img.alt=page.title.replace(/^File:/,'');img.referrerPolicy='no-referrer';img.loading='lazy';img.src=i.thumburl;
    img.onerror=()=>{a.textContent=img.alt+' ↗'};
    const caption=add(f,'figcaption',artist+' · '),license=add(caption,'a',m.LicenseShortName.value);
    license.href=m.LicenseUrl.value;license.target='_blank';license.rel='noopener noreferrer';
    if(grid.children.length===3)break
   }
   note.textContent=grid.children.length?tr11('Wikimedia Commons · Yakın çevre. Görseller av noktasını göstermeyebilir.','Wikimedia Commons · Nearby photos may not show this spot.'):tr11('Yakın çevrede uygun fotoğraf bulunamadı.','No suitable photos nearby.');
   load.hidden=true
  }catch{note.textContent=tr11('Wikimedia Commons yanıt vermedi. Tekrar deneyebilirsin.','Wikimedia Commons did not respond. Try again.')}
 })
}
async function observations(p,s){
 gallery(p,s);
 const d=fold(p,tr11('İstasyon ve deniz modeli','Weather station and marine model'));
 d.ontoggle=async()=>{
  if(!d.open)return;
  if(d.dataset.loading)return;
  d.dataset.loading='1';
  while(d.children.length>1)d.lastElementChild.remove();
  try{
  const text=add(d,'p',tr11('Veriler kontrol ediliyor…','Checking data…')),data=await feeds();
  if(!d.open){text.textContent='';return}
  const obs=nearest(data?.stations,s,60,7200000),sea=s.fresh?null:nearest(data?.marine,s,10,129600000);
  const stamp=r=>r.km.toFixed(1)+' km · '+new Date(r.at).toLocaleString(tr11('tr-TR','en-GB'),{dateStyle:'short',timeStyle:'short'});
  text.textContent=obs?'NOAA METAR · '+obs.id+' · '+stamp(obs)+' · '+obs.temp+' °C · '+obs.wind+tr11(' km/sa',' km/h'):tr11('60 km içinde son 2 saate ait istasyon verisi yok.','No observations within 60 km in the last 2 hours.');
  if(!s.fresh){
   const bio=nearest(data?.biology,s,20,129600000);
   if(bio){
    add(d,'p',tr11('Copernicus Marine · Bölgesel model (0,25°) · ','Copernicus Marine · Regional model (0.25°) · ')+stamp(bio));
    add(d,'p',tr11('Klorofil a ','Chlorophyll a ')+bio.chl+' mg/m³ · '+tr11('Oksijen ','Oxygen ')+bio.o2+' mmol/m³ · '+tr11('Işık zayıflaması ','Light attenuation ')+bio.kd+' m⁻¹');
    add(d,'small',tr11('Kıyı ölçümü değildir.','Not a shoreline measurement.'))
   }
   let b,row;
   try{b=await fetchBundle(s);row=hourData(b,currentIndex(b))}catch{/* Offline snapshot remains usable. */}
   if(b?.m?.copernicus&&row){
    const fmt=(n,unit)=>Number.isFinite(n)?n.toLocaleString(tr11('tr-TR','en-GB'),{maximumFractionDigits:2})+unit:'—';
    add(d,'p','Copernicus Marine · Météo-France / Open-Meteo · '+row.time.replace('T',' ')+tr11(' TSİ',' UTC+3'));
    add(d,'p',tr11('Yüzey ','Surface ')+fmt(row.sea,' °C')+tr11(' · Akıntı ',' · Current ')+fmt(row.current,tr11(' km/sa',' km/h'))+tr11(' · Yön ',' · Direction ')+fmt(row.currentDir,'°')+tr11(' · Dalga ',' · Waves ')+fmt(row.wave,' m'))
   }
   if(sea)add(d,'p',tr11('Copernicus Marine · Günlük açık deniz modeli · ','Copernicus Marine · Daily offshore model · ')+stamp(sea)+' · '+sea.temp+' °C · '+tr11('Tuzluluk ','Salinity ')+sea.salt+tr11(' PSU · Akıntı ',' PSU · Current ')+sea.speed+' m/s'+(Number.isFinite(sea.direction)&&sea.direction>=0&&sea.direction<360?' · '+sea.direction+'°':''));
   if(!sea)add(d,'p',tr11('Doğrudan Marine · Son 36 saatte 10 km içinde kayıt yok.','Direct Marine · No records within 10 km in the last 36 hours.'))
  }
  const health=fold(d,tr11('Kaynak güncelliği','Feed freshness'));
  for(const [key,title] of [['stations','METAR'],['marine','Copernicus Marine'],['biology','Copernicus Bio']]){
   if(s.fresh&&key!=='stations')continue;
   const a=data?.[key]||[],at=a.reduce((n,r)=>Math.max(n,r.at),0);
   add(health,'p',title+' · '+(at?a.length+tr11(' kayıt · en yeni ',' records · latest ')+new Date(at).toISOString().slice(0,16).replace('T',' ')+' UTC':tr11('Güncel kayıt yok','No fresh records')))
  }
  add(health,'small',tr11('Tüm ağ · İstasyonlar 2 saat, deniz modeli 36 saat geçerli.','Whole feed · Stations expire in 2 hours, marine data in 36 hours.'));
  action(health,tr11('Şimdi yenile','Refresh now'),()=>{expires=0;return d.ontoggle()})
  }finally{delete d.dataset.loading}
 }
}
function review(root){
 const frame=fold(root,tr11('Veri kontrolü','Data review'));
 const mode=add(frame,'select'),field=add(frame,'input'),info=add(frame,'p'),rows=add(frame,'div');
 mode.setAttribute('aria-label',tr11('İnceleme listesi','Review queue'));field.type='search';field.placeholder=tr11('Ürün veya mera ara','Search products or spots');field.setAttribute('aria-label',field.placeholder);
 for(const [id,title] of [['photo',tr11('Fotoğrafsız ürünler','Products without photos')],['spec',tr11('Teknik bilgi kontrolü','Check specifications')],['spot',tr11('Kaynak bekleyen noktalar','Spots missing sources')],['discover',tr11('Keşif noktaları','Exploration spots')]])mode.add(new Option(title,id));
 const more=action(frame,tr11('Daha fazla göster','Show more'),()=>display(false));
 let filtered=[],offset=0;
 function display(reset=true){
  if(reset){
   const key=mode.value;
   const list=key==='photo'||key==='spec'?window.HP91Bag?.review(key)||[]:
    SPOTS_DB.filter(p=>!p.personal&&!p.custom&&(key==='spot'?!p.source95:p.discovery)).map(p=>({title:p.name,url:p.source95,detail:p.regionLabel}));
   const q=field.value.trim().toLocaleLowerCase('tr');
   filtered=list.filter(r=>r.title.toLocaleLowerCase('tr').includes(q));offset=0;rows.replaceChildren();
   info.textContent=filtered.length+tr11(' kayıt',' records')
  }
  for(const r of filtered.slice(offset,offset+15)){
   const item=add(rows,'article');add(item,'strong',r.title);
   if(r.detail)add(item,'p',r.detail);
   if(/^https:\/\//.test(r.url||'')){
    const a=add(item,'a',tr11('Kaynağı aç ↗','Open source ↗'));a.href=r.url;a.target='_blank';a.rel='noopener noreferrer'
   }
  }
  offset+=15;more.hidden=offset>=filtered.length
 }
 frame.ontoggle=()=>{if(frame.open)display()};mode.onchange=field.oninput=()=>display()
}
function admin(root){
 review(root);
 const d=fold(root,'Kullanım · son 30 gün'),msg=add(d,'p','Açmayı tercih eden cihazlardan gelen ekran açılışları.');
 d.ontoggle=async()=>{
  if(!d.open)return;
  try{
   const rows=await rpc('hp10_stats');msg.textContent=rows.length?'Ekran açılışları':'Henüz kayıt yok.';
   d.querySelector('ol')?.remove();const list=add(d,'ol');
   for(const r of rows)add(list,'li',(screens[r.screen]||'Diğer')+' · '+r.visits)
  }catch(e){d.querySelector('ol')?.remove();msg.textContent=missingRpc(e)?pendingText:'İstatistik servisi veya yönetici yetkisi kullanılamıyor.'}
 }
}
settingsSections.set('privacy10',()=>{
 const d=fold(mod,'Gizlilik ve katkı'),label=add(d,'label'),cb=add(label,'input');
 cb.type='checkbox';cb.checked=localStorage.getItem('hp10_metrics')==='on';
 label.append(' Ekran açılışlarını say');cb.onchange=()=>localStorage.setItem('hp10_metrics',cb.checked?'on':'off');
 add(d,'p','Yalnızca ekran adı gönderilir. Sayaç tablosunda hesap, konum veya cihaz kimliği tutulmaz.');
 add(d,'h3','Tahmine katkı');
 add(d,'p','Son 730 günün tür ve mevsim bazında av ve başarılı seans sayıları hesabınla saklanır. Konum ve fotoğraf gönderilmez. Her paylaşım öncekinin yerini alır.');
 const msg=add(d,'p');msg.setAttribute('role','status');
 async function send(remove){
  try{
   const owner=(await db?.auth.getSession())?.data?.session?.user?.id;
   if(!owner){msg.textContent='Önce Topluluk bölümünden giriş yap.';return}
   const batch=remove?[]:summarize(read('v94_av_results',[]));
   if(!remove&&!batch.length){msg.textContent='Paylaşılacak seans yok.';return}
   if(!confirm(remove?'Hesabındaki tahmin katkısı silinsin mi?':batch.reduce((n,r)=>n+r.trips,0)+' seansın özetini bir defa paylaşmayı kabul ediyor musun?'))return;
   if((await db.auth.getSession()).data?.session?.user?.id!==owner){msg.textContent='Oturum değişti. Tekrar dene.';return}
   await rpc('hp10_share',{batch});await refresh();
   msg.textContent=remove?'Katkı silindi.':'Özet paylaşıldı.'
  }catch(e){msg.textContent=missingRpc(e)?pendingText:'İşlem tamamlanmadı. Oturumu ve servis bağlantısını kontrol et.'}
 }
 action(d,'Özeti paylaş',()=>send(false));action(d,'Katkımı geri çek',()=>send(true))
});
window.HPV10=Object.freeze({adjust,visit,admin,observations});
if(db)db.auth.onAuthStateChange((event,session)=>{
 if(!session){modelRequest++;model.clear()}
 else if(['INITIAL_SESSION','SIGNED_IN'].includes(event))setTimeout(refresh,0)
});
visit(document.body.dataset.hp54page||'HOME');
})();
