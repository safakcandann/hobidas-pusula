(()=>{'use strict';
const by=id=>document.getElementById(id),host=by('meraMap'),db=window.hpPushClient;
if(!host)return;
const card=document.createElement('section');
card.className='v4card atlas994';
card.innerHTML=`<details><summary>Keşif ve hava katmanları</summary>
<p>Saha ve kıyı keşifleri ile 698 baraj referansı. İşaretler av izni veya kıyıya giriş noktası göstermez.</p>
<div class="row994"><label><input type="checkbox" id="gdw994" checked> Baraj keşfi</label>
<label><input type="checkbox" id="fav994"> Favoriler</label>
<label><input type="checkbox" id="rad994"> 5 ve 15 km halkaları</label></div>
<p>Halkalar seçili merayı merkez alır. Sayıya dokunarak yakınlaş.</p>
<div class="row994"><button class="v4btn" id="tr994">Türkiye</button><button class="v4btn" id="zoom994">Meraya dön</button>
<select aria-label="Harita tahmini" id="weather994"><option value="">Hava katmanı kapalı</option><option value="wind">Rüzgâr · km/sa</option><option value="wave">Dalga · m</option><option value="temp">Hava · °C</option></select></div>
<small id="legend994" role="status"></small>
<p>Baraj konumları ve alanları · <a href="https://www.globaldamwatch.org/database" target="_blank" rel="noopener">Global Dam Watch v1, Lehner ve ark.</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Türkiye seçkisi, yuvarlanmış koordinatlar. İl ve ilçe en yakın <a href="https://www.arcgis.com/home/item.html?id=b66c3ce173a04d5db3d694a1f0742589" target="_blank" rel="noopener">ilçe merkezini</a> gösterir.</p></details>
<div id="selected994"></div>
<details id="watch994"><summary>Otomatik av bildirimi</summary>
<p id="tracking994" role="status"></p><p>Türkiye saatiyle 05–21 arası saatlik kontrol. Bu saat ve sonraki saat için açık veya bulutlu hava, yağış olasılığı en fazla %25 ve hamle en fazla 30 km/sa olursa günde bir kez bildir.</p>
<div class="row994"><label>Rüzgâr sınırı <select id="wind994"><option>12</option><option selected>18</option><option>24</option></select> km/sa</label>
<label id="water994">Dalga sınırı <select id="wave994"><option>0.3</option><option selected>0.5</option><option>0.8</option></select> m</label></div>
<p>Bir kayıtlı mera seçebilirsin. Önce Ayarlar’dan telefon bildirimlerini aç. Mera adı ve konumu Supabase’de tutulur, koordinatlar tahmin için Open-Meteo’ya gönderilir. Hesabındaki bildirimli cihazlara mera adı gelir. Tahmin av veya güvenlik garantisi vermez.</p>
<div class="row994"><button id="save994" class="v4btn">Seçili merayı izle</button><button id="stop994" class="v4btn">Takibi bırak</button><button id="settings994" class="v4btn">Ayarlar</button></div></details>`;
host.parentElement.after(card);
const sel=()=>state.selectedSpot;
const info=by('tracking994');
function sync(){
 const s=sel();by('selected994').textContent=s?.gdw?s.desc:'';
 by('water994').hidden=!!s?.fresh;
 by('save994').disabled=!s||s.personal||!SPOTS_DB.some(v=>v.id===s.id);
 by('save994').textContent=by('save994').disabled?'Listeden bir mera seç':s.name+' · İzle';
}
let seq=0;
async function watch(op){
 const id=++seq,s=sel();
 info.textContent='Kontrol ediliyor…';
 try{
 const owner=(await db?.auth.getSession())?.data?.session?.user?.id;
 if(!owner)throw Error('Topluluk bölümünden giriş yap.');
 const table=()=>db.from('hp_watch994');
 if(op==='save'){
 if(by('save994').disabled||sel()!==s)return;
 const sub=await (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription();
 if(!sub||Notification.permission!=='granted')throw Error('Önce Ayarlar → Telefon bildirimleri bölümünden bu cihazı etkinleştir.');
 const device=await db.from('hp_push_devices').select('owner').eq('owner',owner).eq('endpoint',sub.endpoint).maybeSingle();
 if(!device.data)throw Error('Ayarlar’dan telefon bildirimlerini tekrar aç.');
 const {error}=await table().upsert({owner,spot:s.id,label:s.name,lat:s.lat,lon:s.lon,fresh:!!s.fresh,wind:+by('wind994').value,wave:+by('wave994').value});if(error)throw error;
 }else if(op==='stop'){const {error}=await table().delete().eq('owner',owner);if(error)throw error}
 const {data:w,error}=await table().select('*').eq('owner',owner).maybeSingle();if(error)throw error;
 if(id!==seq)return;
 if(w){by('wind994').value=w.wind;by('wave994').value=w.wave}
 info.textContent=w?'Takipte · '+w.label+' · '+w.wind+' km/sa'+(w.fresh?'':' · '+w.wave+' m'):'Aktif takip yok.';
 }catch(e){if(id===seq)info.textContent=e instanceof Error?e.message:'Takip güncellenemedi. Bağlantını kontrol et.'}
}
by('watch994').ontoggle=()=>{if(by('watch994').open){sync();watch()}};
by('save994').onclick=()=>watch('save');by('stop994').onclick=()=>watch('stop');
by('settings994').onclick=()=>{showPage('SETTINGS');by('hpPushStatus')?.scrollIntoView({block:'center'})};
db?.auth.onAuthStateChange(()=>{seq++;info.textContent='';by('watch994').open=false});
let map,marks,air,timer,epoch=0;
const pos=s=>[s.lat,s.lon];
function draw(){
 sync();if(!map)return;
 const token=++epoch;clearTimeout(timer);marks.clearLayers();air.clearLayers();
 const s=sel(),groups=new Map(),fav=new Set(read('v5_favorites',[])),visible=[];
 if(s&&by('rad994').checked)for(const r of [5000,15000])L.circle(pos(s),{radius:r,color:'#865717',weight:2,fillOpacity:.035,dashArray:'5 5',interactive:false}).addTo(marks);
 for(const p of SPOTS_DB){
 if(!map.getBounds().contains(pos(p)))continue;
 visible.push(p);
 if(by('fav994').checked&&fav.has(p.name))L.circleMarker(pos(p),{radius:19,color:'#a36a17',weight:4,interactive:false}).addTo(marks);
  const regular=typeof spotMarkersMap!=='undefined'?spotMarkersMap[p.id]:null;
  if(p.gdw?(!by('gdw994').checked&&s?.id!==p.id):!regular)continue;
  const xy=map.latLngToContainerPoint(pos(p)),z=map.getZoom(),radius=z<8?57:z<11?46:37;
  let key=p.id;
  if(z<15&&s?.id!==p.id){
   for(const [k,g] of groups){
    if(k===s?.id)continue;
    const point=map.latLngToContainerPoint(pos(g[0]));
    if(Math.hypot(xy.x-point.x,xy.y-point.y)<radius){key=k;break}
   }
  }
 if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p)
 }
 for(const g of groups.values()){
 const p=g[0],multi=g.length>1;
  if(!multi&&!p.gdw){marks.addLayer(spotMarkersMap[p.id]);continue}
 const m=L.marker(pos(p),{title:multi?g.length+' nokta':p.name,icon:L.divIcon({className:'pin994'+(s?.id===p.id?' picked994':''),html:multi?String(g.length):'B',iconSize:[30,30]})}).addTo(marks);
 m.on('click',()=>{if(multi)map.setView(pos(p),Math.min(15,map.getZoom()+2));else{selectSpotById(p.id);map.setView(pos(p),12);L.popup().setLatLng(pos(p)).setContent(escapeHtml(p.name+' · '+p.desc)).openOn(map)}})
 }
 const mode=by('weather994').value,legend=by('legend994');legend.textContent='';
 if(!mode)return;
 const pts=visible.filter(p=>mode!=='wave'||!p.fresh).sort((a,b)=>map.distance(map.getCenter(),pos(a))-map.distance(map.getCenter(),pos(b))).slice(0,5);
 legend.textContent='Saatlik model yükleniyor…';
 timer=setTimeout(async()=>{
 let count=0;
 await Promise.allSettled(pts.map(async p=>{
 const b=await fetchBundle(p),x=hourData(b,currentIndex(b)),v=x?.[mode];
 if(token!==epoch||!Number.isFinite(v))return;
 count++;L.marker(pos(p),{interactive:false,icon:L.divIcon({className:'met994',html:v.toLocaleString('tr',{maximumFractionDigits:1}),iconSize:[44,23],iconAnchor:[22,43]})}).addTo(air)
 }));
 if(token===epoch)legend.textContent='Open-Meteo · merkez çevresinde '+count+'/'+pts.length+' nokta · '+by('weather994').selectedOptions[0].text+'. Eksik tahminler gösterilmez.'
 },850)
}
window.hp994Map=m=>{
 if(m!==map){map=m;marks=L.layerGroup().addTo(m);air=L.layerGroup().addTo(m);map.on('moveend',draw)}
 draw()
};
window.redraw994=draw;
for(const k of ['fav','gdw','rad','weather'])by(k+'994').onchange=draw;
by('tr994').onclick=()=>map?.fitBounds([[35.8,25.7],[42.3,44.9]]);
by('zoom994').onclick=()=>sel()&&map?.setView(pos(sel()),12);
if(mapInstance)window.hp994Map(mapInstance);
renderSpotList();sync();
window.addEventListener('load',()=>{
 const id=new URLSearchParams(location.search).get('watch994');
 if(id&&SPOTS_DB.some(s=>s.id===id)){document.querySelector('[data-hpnav="PUSULA"]')?.click();selectSpotById(id);host.scrollIntoView({block:'center'})}
});
})();
