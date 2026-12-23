/* Hobidaş Pusula V10.1.3 · Topluluk sayfası: "Bu hafta bölgende" özeti ve girişsiz tanıtım.
   Kullanıcı azken topluluk sayfası boş görünmesin diye uygulamanın kendi verisini gösterir:
   bölge sezon takvimi (HPSeason), 7 günlük hava modeli (HPForecast.conditions) ve bu cihazdaki av kayıtları.
   Topluluk av sayıları için henüz bölge bazlı sunucu özeti yok; uydurma sayı gösterilmez. */
(function(root){'use strict';
const GOOD=70; // bir günün "kıyıya uygun" sayılması için o gün en az bir saatin koşul puanı
const SUFFIX=["'ı","'i","'si","'ü","'ü","'i","'sı","'si"]; // 0..7 için Türkçe iyelik eki: 5'i, 6'sı
const DAYS=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];

/* Bölgede bu ay öne çıkan türler. Yasal durumu belirsiz türler (uyarısında "yasa" geçenler) dışarıda. */
function regionSpecies(S,s,m){
 if(!S||!s)return {level:0,ids:[]};
 const keys=s.fresh?Object.keys(S.FRESH):Object.keys(S.SEA.marmara);
 const rows=keys.filter(id=>!String(S.CAUTION?.[id]||'').includes('yasa')).map(id=>({id,v:S.month(s,id,m)})).filter(x=>x.v>0);
 const level=rows.reduce((a,x)=>Math.max(a,x.v),0);
 return {level,ids:rows.filter(x=>x.v===level).map(x=>x.id).slice(0,4)};
}
/* Saatlik koşullardan gün özeti. hours: [{time:'YYYY-MM-DDTHH:MM', n, hazard}] */
function dayOutlook(hours,today){
 const by=new Map();
 for(const h of hours||[]){
  const d=String(h?.time||'').slice(0,10);if(!d||(today&&d<today))continue;
  const v=by.get(d)||{date:d,best:0};
  if(!h.hazard&&Number.isFinite(h.n))v.best=Math.max(v.best,h.n);
  by.set(d,v);
 }
 const days=[...by.values()].sort((a,b)=>a.date<b.date?-1:1).slice(0,7);
 const good=days.filter(d=>d.best>=GOOD);
 const best=days.reduce((a,d)=>!a||d.best>a.best?d:a,null);
 return {days,good:good.length,total:days.length,best:best&&best.best>=GOOD?best:null};
}
function dayName(date,today){
 if(date===today)return 'bugün';
 const t=Date.parse(today+'T12:00:00Z'),d=Date.parse(date+'T12:00:00Z');
 if(Number.isFinite(t)&&d-t===864e5)return 'yarın';
 return DAYS[new Date(d).getUTCDay()]||date;
}
/* Bu cihazdaki son 7 günlük av kayıtları, yalnız aynı bölgedeki meralar. */
function myWeek(rows,zoneOf,zone,now){
 let trips=0,wins=0;
 for(const r of Array.isArray(rows)?rows:[]){
  if(!r||!Number.isFinite(r.at)||r.at>now||now-r.at>7*864e5||!Number.isInteger(r.count))continue;
  if(zoneOf(r.spotId)!==zone)continue;
  trips++;if(r.count>0)wins++;
 }
 return {trips,wins};
}
function summary({S,s,month,hours,today,rows,zoneOf,now}){
 const zone=S.zone(s);
 return {zone,zoneName:(S.GEO_NAMES[zone]||zone)+(s.fresh?' · tatlı su':''),species:regionSpecies(S,s,month),outlook:dayOutlook(hours,today),mine:myWeek(rows,zoneOf,zone,now)};
}
const api={GOOD,SUFFIX,regionSpecies,dayOutlook,dayName,myWeek,summary};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
root.HPWeek=Object.freeze(api);

/* ---------- Tarayıcı ---------- */
const E=v=>typeof escapeHtml==='function'?escapeHtml(String(v??'')):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let cache=null,busy=false;
function fishName(id){return String((typeof species!=='undefined'&&species[id]?.[0])||id).replace(/\s*\(.*\)$/,'')}
function istanbul(){const d=new Date(Date.now()+10800000);return {month:d.getUTCMonth()+1,today:d.toISOString().slice(0,10)}}
function waterFresh(){try{return localStorage.getItem('hp_home_water')==='fresh'}catch{return false}}
function located(){try{return typeof state!=='undefined'&&state.locationSource!=='demo'}catch{return false}}
root.addEventListener?.('hp-session-saved',()=>{cache=null});
async function compute(){
 const S=root.HPSeason;if(!S||typeof getSpotsSortedByDistance!=='function')return null;
 const fresh=waterFresh(),all=getSpotsSortedByDistance(),s=all.find(x=>!!x.fresh===fresh);if(!s)return null;
 const key=s.id+':'+fresh+':'+istanbul().today;if(cache&&cache.key===key&&Date.now()-cache.at<30*60000)return cache.data;
 const {month,today}=istanbul();
 let hours=[];
 try{
  const b=await fetchBundle(s),n=b?.w?.hourly?.time?.length||0;
  for(let i=0;i<n;i++){const x=hourData(b,i);if(!x||Date.parse(x.time+'+03:00')+3600000<=Date.now())continue;const c=root.HPForecast?.conditions(x,s);hours.push({time:x.time,n:c?.n,hazard:!!c?.hazard})}
 }catch{hours=[]}
 const byId=new Map(all.map(x=>[x.id,x]));
 const zoneOf=id=>{const x=byId.get(id);return x?S.zone(x):null};
 const rows=typeof read==='function'?read('v94_av_results',[]):[];
 const data=summary({S,s,month,hours,today,rows,zoneOf,now:Date.now()});data.today=today;
 cache={key,at:Date.now(),data};return data;
}
function html(d){
 if(!d&&document.documentElement.lang==='en')return '<small class="hp-week-k">THIS WEEK</small><p>Choose your location to see local seasons and weather.</p>';if(!d)return '<small class="hp-week-k">BU HAFTA BÖLGENDE</small><p>Konumunu seçince bölgendeki sezonu ve haftanın havasını burada görürsün.</p>';
 const sp=d.species,o=d.outlook,m=d.mine,parts=[];
 if(document.documentElement.lang==='en')return '<small class="hp-week-k">THIS WEEK · '+E(d.zoneName)+'</small><p>'+E(sp.ids.map(id=>window.HP16?.fishEN[id]||fishName(id)).join(', '))+'</p>'+(o.total?'<p>Good conditions on '+o.good+' of '+o.total+' days</p>':'')+(m.trips?'<p>Your trips with catches: '+m.wins+' / '+m.trips+'</p>':'');
 if(sp.ids.length)parts.push('<p><b>'+(sp.level===3?'En iyi dönemde':sp.level===2?'İyi dönemde':'Olası')+':</b> '+E(sp.ids.map(fishName).join(', '))+'</p>');
 else parts.push('<p>Bu ay bölgede sezonu açık tür az.</p>');
 if(o.total)parts.push('<p><b>Hava:</b> '+o.total+' günün '+o.good+(SUFFIX[o.good]||"'i")+' kıyıya uygun'+(o.best?' · en iyisi '+E(dayName(o.best.date,d.today)):'')+'</p>');
 if(m.trips)parts.push('<p><b>Senin kayıtların:</b> son 7 günde '+m.trips+' av, '+m.wins+' tanesinde balık.</p>');
 return '<small class="hp-week-k">BU HAFTA · '+E(d.zoneName.toLocaleUpperCase('tr-TR'))+'</small>'+parts.join('')+
  '<small class="hp-week-note">Bölge sezon takvimi ve hava modeline göre. Topluluğun av kayıtları arttıkça burada görünecek.</small>';
}
const INTRO=localStorage.getItem('hp10_locale')==='en'?'<p class="hp-comm-lead">Share a catch or plan your next fishing trip.</p><ul class="hp-comm-list"><li><b>Feed</b><span>Post your catches and photos.</span></li><li><b>Events</b><span>Organise a trip or join a local meetup.</span></li><li><b>Anglers</b><span>Find friends and chat.</span></li></ul>':'<p class="hp-comm-lead">Hobidaşlarla avını paylaş, birlikte ava çık.</p>'+
 '<ul class="hp-comm-list">'+
 '<li><b>Akış</b><span>Avlarını ve fotoğraflarını paylaş, başkalarınınkini gör.</span></li>'+
 '<li><b>Etkinlikler</b><span>Yakındaki av buluşmalarına katıl ya da kendin düzenle.</span></li>'+
 '<li><b>Hobidaşlar</b><span>Arkadaş ekle, mesajlaş.</span></li>'+
 '</ul>';
async function ensure(){
 const box=document.getElementById('hpPubCommunity');if(!box||!box.isConnected)return;
 const guest=!box.querySelector('.nav10');
 if(guest&&!box.querySelector('.hp-comm-intro')){
  const intro=document.createElement('div');intro.className='hp-comm-intro';intro.innerHTML=INTRO;
  const more=document.createElement('details'),heading=document.createElement('summary');
  heading.textContent=document.documentElement.lang==='en'?'Explore the community':'Toplulukta neler var?';
  more.append(heading,intro.querySelector('ul'));intro.append(more);
  (box.querySelector('.pub-title')||box.firstChild)?.after(intro);
 }
 let week=box.querySelector('.hp-week');
 if(!week){
  week=document.createElement('section');week.className='hp-week';week.setAttribute('aria-live','polite');
  const anchor=guest?box.querySelector('.pub-entry'):box.querySelector('.nav10');
  anchor?anchor.after(week):box.append(week);
  week.innerHTML='<small class="hp-week-k">BU HAFTA BÖLGENDE</small><p>Hesaplanıyor…</p>';
 }
 if(busy)return;busy=true;
 try{const d=located()?await compute():null;const w=document.getElementById('hpPubCommunity')?.querySelector('.hp-week');if(w)w.innerHTML=html(d)}
 catch(err){console.warn('Bu hafta özeti',err)}
 finally{busy=false}
}
let boxWatch=null;
function watch(){
 const box=document.getElementById('hpPubCommunity');
 if(box&&boxWatch?.node!==box){boxWatch?.disconnect();boxWatch=new MutationObserver(()=>{if(!box.querySelector('.hp-week')||(!box.querySelector('.nav10')&&!box.querySelector('.hp-comm-intro')))ensure()});boxWatch.node=box;boxWatch.observe(box,{childList:true});ensure()}
}
const host=document.getElementById('v4module');
if(host&&typeof MutationObserver==='function')new MutationObserver(watch).observe(host,{childList:true});
window.addEventListener('hp-position',()=>{cache=null;if(document.getElementById('hpPubCommunity')?.isConnected)ensure()});
window.addEventListener('hp-home-water-change',()=>{cache=null});
watch();
})(typeof window!=='undefined'?window:globalThis);
