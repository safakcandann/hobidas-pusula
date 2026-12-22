(()=>{
'use strict';
function activity(rows,spots,days,key,now,valid){
 const places=new Map(spots.map(s=>[s.id,s])),seen=new Set(),groups=new Map(),period=days*86400000;
 for(const r of rows){
  if(!valid(r)||!places.has(r.spotId)||seen.has(r.id)||r.at>now||now-r.at>=2*period||(key&&r.species!==key))continue;
  seen.add(r.id);
  const id=r.spotId,g=groups.get(id)||{s:places.get(id),count:0,trips:0,before:0,previous:0};
  if(now-r.at<period){g.count+=r.count;g.trips++}else{g.before+=r.count;g.previous++}
  groups.set(id,g)
 }
 return [...groups.values()].sort((a,b)=>b.count-a.count||b.trips-a.trips)
}
function kits(items,key,x,s,engine){
 const valid=items.filter(g=>g&&g.qty!==0&&g.name);
 const heads=valid.filter(g=>g.category==='jighead'&&Number.isFinite(g.max)&&g.max>0);
 const list=valid.filter(g=>g.category!=='jighead'&&g.category!=='silicone');
 for(const body of valid.filter(g=>g.category==='silicone'&&Number.isFinite(g.max)&&g.max>0))
  for(const head of heads)list.push({...body,type:'lure',name:body.name+' + '+head.name,max:Math.round((head.max+body.max)*1000)/1000});
 return engine.pairs(list,key,x,s).slice(0,8)
}
if(typeof module!=='undefined'&&module.exports){module.exports={activity,kits};return}
const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
const el=(p,tag,value,cls)=>{const n=document.createElement(tag);if(value!=null)n.textContent=value;if(cls)n.className=cls;p?.append(n);return n};
const btn=(p,label,fn,cls)=>{const b=el(p,'button',label,cls);b.type='button';b.onclick=fn;return b};
function select(p,label,options,selected){
 const group=el(p,'label',label),field=el(group,'select');
 for(const [key,name] of options)field.add(new Option(name,key));
 if(options.some(([k])=>String(k)===String(selected)))field.value=selected;
 return field
}
const name=id=>species[id]?.[0]||HP6_FISH.find(f=>f[0]===id)?.[1]||id;
function sheet(title,caption){
 const d=el(document.body,'dialog',null,'panel12');
 d.setAttribute('aria-label',title);
 const top=el(d,'header');el(top,'small',caption);btn(top,'×',()=>d.close()).setAttribute('aria-label',t('Kapat','Close'));
 el(d,'h2',title);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();return d
}
const bagTitle=t('Akıllı çanta','Smart tackle'),mapTitle=t('Av hareketi','Catch activity'),knotsTitle=t('Düğümler','Knots');
function smart(s=spot()){
 const d=sheet(bagTitle,s.name);
 const options=Object.keys(HP94.RULES).filter(id=>freshwaterKeys.includes(id)===!!s.fresh).map(id=>[id,name(id)]);
 const fish=select(d,t('Hedef tür','Target'),options,target);
 window.HP15?.checklist(d,s);
 const output=el(d,'div');let seq=0;
 async function paint(){
  const id=++seq;output.replaceChildren();
  const items=gear.filter(g=>g&&g.name&&g.qty!==0);
  const openBag=()=>{d.close();window.hpOpen17('GEAR')};
  if(!items.some(g=>g.type==='rod')||!items.some(g=>g.type==='lure'||g.category==='silicone')){
   el(output,'p',t('Başlamak için atar aralığı olan bir kamış ve gramı bilinen bir yem ekle.','Add a rated rod and a lure with a known weight.'));
   btn(output,t('Çantamı aç','Open bag'),openBag,'go12');return
  }
  const status=el(output,'p',t('Koşullar alınıyor…','Loading conditions…'));status.setAttribute('role','status');
  let x;
  try{const b=await fetchBundle(s);x=hourData(b,currentIndex(b))}catch{}
  if(id!==seq||!d.isConnected)return;
  const c=HPForecast.conditions(x,s),pairs=kits(items,fish.value,x,s,HPForecast);
  if(!pairs.length){
   status.textContent=c?.hazard?t('Riskli koşullarda takım önermiyoruz.','No recommendations in hazardous conditions.'):!Number.isFinite(c?.n)?t('Güncel koşullar eksik.','Current conditions unavailable.'):t('Uygun eşleşme yok. Silikon gövde ve jighead gramlarını ayrı gir.','No match. Enter body and jighead weights separately.');
   btn(output,t('Çantayı düzenle','Edit bag'),openBag);return
  }
  status.textContent=x.time.replace('T',' ')+' · '+t('Rüzgâr ','Wind ')+x.wind+' km/h';
  const pair=select(output,t('Kamış ve yem','Rod and lure'),pairs.map(({r,l},i)=>[i,r.name+' / '+l.name]));
  const summary=el(output,'article',null,'result12');
  function show(){
   const {r,l}=pairs[+pair.value];summary.replaceChildren();
   el(summary,'small',r.name+' · '+r.min+'–'+r.max+' g');el(summary,'strong',l.name+' · '+l.max+' g');
   const meter=el(summary,'meter');meter.min=0;meter.max=r.max;meter.value=l.max;meter.setAttribute('aria-label',t('Atar kullanımı','Casting weight'));
   el(summary,'small',t('Klips ve ek ağırlıklar için kalan pay','Remaining allowance for snap and accessories')+' · '+Number((r.max-l.max).toFixed(2))+' g')
  }
  pair.onchange=show;show();
  const picked=[];
  for(const [label,filter] of [[t('Makine','Reel'),g=>g.type==='reel'],[t('Ana misina','Main line'),g=>g.type==='line'&&g.category!=='leader'],[t('Lider','Leader'),g=>g.category==='leader'],[t('Klips','Snap'),g=>g.category==='snap']]){
   const set=items.filter(filter);
   picked.push(select(output,label,[['',t('Seçme','Skip')],...set.map(g=>[g.name,g.name])],set.length===1?set[0].name:''))
  }
  el(output,'p',t('Makine ve misina seçimi sana ait. Çap, kapasite ve çeker değerlerini kontrol et.','Check reel capacity, line diameter and strength before use.'));
  const saved=el(output,'p');const k='kit12_'+s.id+'_'+fish.value;
  const display=()=>{const list=read(k,[]);saved.textContent=list.length?t('Son takım · ','Last setup · ')+list.join(' / '):''};display();
  btn(output,t('Bu meraya kaydet','Save for this spot'),()=>{const {r,l}=pairs[+pair.value];if(write(k,[r.name,l.name,...picked.map(f=>f.value)].filter(Boolean)))display()},'go12')
 }
 fish.onchange=paint;paint()
}
window.hpKits13=kits;
function movement(){
 const d=sheet(mapTitle,t('AV KAYITLARI','TRIP REPORTS'));
 const mine=read('v94_av_results',[]).filter(HP94.validResult);
 let rows=mine;
 const source=select(d,t('Kayıtlar','Reports'),[['mine',t('Benim avlarım','My trips')],['shared',t('Paylaşılan avlar','Shared trips')]]);
 const metric=select(d,t('Haritada göster','Map metric'),[['total',t('Balık sayısı','Catch count')],['rate',t('Saatlik verim','Fish per hour')]]);
 const feedback=el(d,'small');feedback.setAttribute('role','status');
 const clear=()=>d.close();
 window.addEventListener('hp-session13',clear);
 d.addEventListener('close',()=>window.removeEventListener('hp-session13',clear));
 const controls=el(d,'div',null,'cols12');
 const days=select(controls,t('Son dönem','Period'),[7,30,90,365].map(n=>[n,n+t(' gün',' days')]),30);
 const fish=select(controls,t('Tür','Species'),[['',t('Tüm türler','All species')],...[...new Set(rows.map(r=>r.species))].map(id=>[id,name(id)])]);
 const div=el(d,'div',null,'sea12'),note=el(d,'p'),list=el(d,'div');
 const map=window.L?L.map(div,{scrollWheelZoom:false}).setView([39,35],5):null;
 if(map)L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap contributors'}).addTo(map);else div.hidden=true;
 const layer=map&&L.layerGroup().addTo(map);
 d.addEventListener('close',()=>map?.remove());
 function paint(){
  const now=Date.now(),groups=activity(rows,SPOTS_DB,+days.value,fish.value,now,HP94.validResult);
  list.replaceChildren();layer?.clearLayers();
  note.textContent=t('Daire büyüklüğü yakalanan balık sayısını gösterir. Yalnızca kendi mera sonuçların kullanılır. Canlı sürü takibi değildir.','Circle size shows catch count from your spot reports only. No live fish tracking.');
  if(source.value==='shared')note.textContent=t('Erişebildiğin son 200 etiketli gönderi · Kullanıcı beyanları · Canlı sürü takibi değildir.','Latest 200 visible tagged posts · Self-reported, not live tracking.');
  const rate=metric.value==='rate';
  if(rate)note.textContent=t('Daireler süreli kayıtlardaki saatlik verimi gösterir. Gri noktaların süresi eksik. Canlı takip değildir.','Circles show fish per hour on timed trips. Grey indicates missing duration. No live tracking.');
  if(!groups.length){map?.setView([39,35],5);el(list,'strong',t('Bu aralıkta av sonucu yok.','No reports for this period.'));btn(list,t('Meralara git','Explore spots'),()=>{d.close();window.hpOpen17('PUSULA')},'go12');return}
  for(const {s,count,trips,before,previous} of groups){
   const label=count+t(' balık · ',' fish · ')+trips+t(' av',' trips');
   const effort=rows.filter(r=>r.spotId===s.id&&r.method!=='Bugün kartı'&&(!fish.value||fish.value===r.species)&&r.at<=now&&now-r.at<+days.value*86400000);
   const stats=Shore13.history(effort,s.id,fish.value,now,HP94.validResult,+days.value);
   const row=btn(list,s.name,()=>{d.close();window.hpOpen17('PUSULA');selectSpotById(s.id)},'row12');
   el(row,'small',label+' · '+t('Önceki dönem ','Previous period ')+(previous?before+' / '+previous:'—'));
   if(stats.n)el(row,'small',stats.rate.toFixed(2)+t(' balık/saat · ',' fish/hour · ')+stats.minutes+' min');
   const value=rate?stats.rate:count;
   if(map){const pin=L.circleMarker([s.lat,s.lon],{radius:Math.min(30,6+Math.sqrt(value??0)*3),color:'#fff',weight:2,fillColor:rate?(value==null?'#64748b':'#006c63'):!count?'#64748b':previous&&count>before?'#d96b24':'#006c63',fillOpacity:.83}).addTo(layer);
    const tip=el(null,'span',s.name+' · '+(rate?(value==null?'—':value.toFixed(2)+t(' balık/saat',' fish/hour')):label));pin.bindPopup(tip)}
  }
  map?.fitBounds(groups.map(g=>[g.s.lat,g.s.lon]),{padding:[32,32],maxZoom:12})
 }
 source.onchange=async()=>{
  source.disabled=true;feedback.textContent='…';rows=[];paint();
  try{
   rows=source.value==='mine'?mine:(await window.hpReadReports13()).rows;
   feedback.textContent='';
  }catch{feedback.textContent=t('Paylaşımlar alınamadı. Giriş ve bağlantıyı kontrol et.','Check sign-in and connection.')}
  finally{
   source.disabled=false;fish.length=1;
   for(const id of new Set(rows.map(r=>r.species)))fish.add(new Option(name(id),id));
   fish.selectedIndex=0;paint()
  }
 };
 metric.onchange=days.onchange=fish.onchange=paint;paint()
}
function knots(){
 const d=sheet(knotsTitle,t('HAREKETLİ ATÖLYE','ANIMATED WORKSHOP'));
 for(const [id,title,use] of [['palomar','Palomar','Klips'],['clinch','Improved Clinch','Halka'],['uni','Uni','İğne'],['doubleuni','Double Uni','Lider'],['alberto','Alberto','Lider'],['fg','FG','Örgü + lider']]){
  const b=btn(d,title,()=>{d.close();window.hpKnot12(id)},'row12');el(b,'small',(en?({'Klips':'Snap','Halka':'Eye','İğne':'Hook','Lider':'Leader','Örgü + lider':'Braid + leader'})[use]:use)+' · 4 '+t('adım','steps')+' ↗')
 }
}
function area12(root,s){
 window.hpCopernicus12?.(root,s);
 if(root.id==='placeV10')Shore13.shore(root,s);
 const d=el(root,'details',null,'fold11 area12');el(d,'summary',t('Kıyı ve çevre','Shore and facilities'));
 const grid=el(d,'div',null,'cols12');
 const field=(title,value)=>{const cell=el(grid,'div');el(cell,'small',title);return el(cell,'b',value||'—')};
 field(t('Bölge','Region'),s.regionLabel||s.region);field(t('Koordinat','Position'),s.lat.toFixed(4)+', '+s.lon.toFixed(4));
 const reservoir=s.gdw&&s.desc?.match(/Rezervuar ortalaması · ([0-9.,]+) m/);
 const depth=field(reservoir?t('Baraj ortalaması','Reservoir mean'):t('Model derinliği','Model depth'),'—');
 field(t('Korunak','Shelter'),s.sheltered);
 const notes=el(d,'p');const refresh=()=>{
  const n=read('notes11_'+s.id,{}),v=window.hpDepth995?.(s);
  depth.textContent=reservoir?reservoir[1]+' m · GDW':!s.fresh&&Number.isFinite(v)?v.toFixed(1)+' m · EMODnet':t('Bilinmiyor','Unknown');
  notes.textContent=t('Saha notlarım · ','Field notes · ')+[
   n.depth?Number(n.depth)+' m':'',
   ['',t('Kum','Sand'),t('Taş','Stones'),t('Kaya','Rock'),t('Yosun','Weeds'),t('Karışık','Mixed')][n.bottom],
   ['',t('Otopark var','Parking'),t('Otopark yok','No parking'),t('Ücretli park','Paid parking')][n.parking],
   ['',t('Işık yok','Unlit'),t('Kısmi ışık','Partly lit'),t('İyi ışık','Well lit')][n.light],
   ['',t('Yaya','Walk'),t('Toplu taşıma','Transit'),t('Araç','Car'),t('Engelsiz','Accessible')][n.access]
  ].filter(Boolean).join(' · ')||'';
  if(!n.depth&&!+n.bottom&&!+n.parking&&!+n.light&&!+n.access)notes.textContent+=t('Henüz ölçüm yok','No observations yet')
 };
 const season=el(d,'p');
 d.ontoggle=()=>{
  if(!d.open)return;
  refresh();
  const list=HPSeason.top(s,new Date(Date.now()+10800000).getUTCMonth()+1,4);
  season.textContent=list.length?t('Bu ayın türleri · ','Seasonal species · ')+list.map(v=>name(v.id)).join(', '):'';
 };
 root.querySelector('form')?.addEventListener('submit',()=>queueMicrotask(refresh));
 el(d,'small',t('Model kıyıdaki gerçek derinliği garanti etmez. Yakındaki kayıtlar kıyıya erişim izni vermez.','Model depths are estimates. Nearby facilities do not establish shore access.'));
 if(!s.personal&&!s.custom){
  const result=el(d,'div');
  const load=btn(d,t('750 m çevresini sorgula','Check within 750 m'),async()=>{
   load.disabled=true;result.textContent=t('Aranıyor…','Searching…');
   const q='[out:json][timeout:10];nwr(around:750,'+s.lat+','+s.lon+')["amenity"~"^(parking|toilets|drinking_water|shelter)$"];out center 80;';
   try{
    const response=await fetch('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(q),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw Error();
    const json=await response.json();if(json.remark||!Array.isArray(json.elements))throw Error();
    result.replaceChildren();
    for(const [key,label] of Object.entries({parking:t('Otopark','Parking'),toilets:t('Tuvalet','Toilets'),drinking_water:t('İçme suyu','Drinking water'),shelter:t('Sığınak','Shelter')})){
     const nearest=json.elements.filter(x=>x.tags?.amenity===key&&!['no','private'].includes(x.tags.access)).map(x=>{const p=x.center||x;return {x,m:Math.round(1000*haversineKm(s.lat,s.lon,p.lat,p.lon))}}).filter(x=>x.m<=750).sort((a,b)=>a.m-b.m)[0];
     if(!nearest){el(result,'p',label+t(' · Kayıt yok',' · No record'));continue}
     const a=el(result,'a',label+' · '+nearest.m+' m ↗','row12');a.href='https://www.openstreetmap.org/'+nearest.x.type+'/'+nearest.x.id;a.target='_blank';a.rel='noopener noreferrer'
    }
   }catch{result.textContent=t('Çevre verisi alınamadı. Tekrar deneyebilirsin.','Facilities unavailable. Try again.')}finally{load.disabled=false}
  });
  el(d,'small',t('Seçilen mera koordinatı Overpass’a gönderilir. © OpenStreetMap katkıcıları','Sends spot coordinates to Overpass. © OpenStreetMap contributors'))
 }
 const nearby=SPOTS_DB.filter(p=>p.id!==s.id&&!!p.fresh===!!s.fresh&&!p.personal&&!p.custom).map(p=>({p,km:haversineKm(p.lat,p.lon,s.lat,s.lon)})).filter(x=>x.km<=35).sort((a,b)=>a.km-b.km).slice(0,3);
 if(nearby.length)el(d,'h4',t('Yakındaki meralar','Nearby spots'));
 for(const {p,km} of nearby)btn(d,p.name+' · '+km.toFixed(1)+' km',()=>{selectSpotById(p.id);window.hpPanel10('map')},'row12');
 const box=el(root,'details',null,'fold11 area12');const k='review12_'+s.id;
 const head=el(box,'summary'),title=t('Merayı değerlendir','Rate this spot');
 const last=read(k,null);head.textContent=title+(last?' · '+last.score+'/5':'');
 const rating=select(box,t('Genel puan','Overall rating'),[1,2,3,4,5].map(i=>[i,'★'.repeat(i)+' · '+i+'/5']),last?.score||3);
 const comment=el(box,'textarea');comment.maxLength=480;comment.placeholder=t('Erişim, temizlik, kalabalık…','Access, cleanliness, crowds…');comment.setAttribute('aria-label',comment.placeholder);comment.value=last?.text||'';
 const status=el(box,'small',t('Yalnızca bu cihazda saklanır.','Saved on this device only.'));status.setAttribute('role','status');
 btn(box,t('Değerlendirmeyi kaydet','Save rating'),()=>{
  if(write(k,{score:+rating.value,text:comment.value.trim(),at:Date.now()})){head.textContent=title+' · '+rating.value+'/5';status.textContent=t('Cihazda kaydedildi','Saved locally')}
 },'go12');
 if(!s.personal&&!s.custom&&window.hpReviewDraft12)btn(box,t('Topluluk taslağı oluştur','Create a community draft'),()=>window.hpReviewDraft12(s.name,'#PusulaPuan|'+s.id+'|'+rating.value+'\n'+title+' · '+rating.value+'/5\n'+comment.value.trim()));
 if(!s.personal&&!s.custom&&root.id==='placeV10'){
  const shared=el(box,'p');shared.setAttribute('role','status');
  const reset=()=>shared.replaceChildren();
  const reload=btn(box,t('Paylaşılan puanları ve avları getir','Load shared trips and ratings'),async()=>{
   reload.disabled=true;shared.textContent='…';
   try{
    const {rows,ratings}=await window.hpReadReports13(s.name);
    const reviews=ratings.filter(r=>r.id===s.id),trips=rows.filter(r=>r.spotId===s.id);
    shared.textContent=(reviews.length?(reviews.reduce((n,r)=>n+r.value,0)/reviews.length).toFixed(1)+'/5 · '+reviews.length+t(' kişi',' members'):t('Henüz puan yok','No ratings'))+' · '+trips.length+t(' av',' trips');
    for(const r of trips.slice(0,5))el(shared,'small',Shore13.date(r.at)+' · '+name(r.species)+' × '+r.count);
    el(shared,'small',t('Görünür son 200 etiketli gönderi · Kişi başı son puan','Latest 200 visible tagged posts · Latest rating per member'))
   }catch{shared.textContent=t('Paylaşımlar alınamadı. Giriş ve bağlantıyı kontrol et.','Check login and connection.')}
   finally{reload.disabled=false}
  });
  shared.className='shared13';
  box.addEventListener('toggle',()=>{if(!box.open)reset()});
  const trips=read('v94_av_results',[]).filter(r=>HP94.validResult(r)&&r.spotId===s.id&&r.at<=Date.now()&&r.method!=='Bugün kartı').sort((a,b)=>b.at-a.at);
  if(trips.length){
   const choice=select(box,t('Paylaşılacak av','Trip to share'),trips.map((r,i)=>[i,Shore13.date(r.at)+' · '+name(r.species)+' × '+r.count]));
   btn(box,t('Av paylaşım taslağı oluştur','Draft catch report'),()=>{
    const r=trips[+choice.value];
    window.hpReviewDraft12(s.name,['#PusulaAv',s.id,r.species,Shore13.date(r.at),r.minutes,r.count].join('|')+'\n'+name(r.species)+' × '+r.count+' · '+r.minutes+' min')
   })
  }
 }
 btn(box,t('Yerel puanı sil','Remove local rating'),()=>{if(write(k,null)){head.textContent=title;rating.value=3;comment.value='';status.textContent=t('Silindi','Removed')}})
}
window.addEventListener('hp-session13',()=>document.querySelectorAll('.shared13').forEach(n=>n.replaceChildren()));
window.hpArea12=area12;
const place=document.getElementById('placeV10');
if(place&&!place.hidden&&state.selectedSpot&&place.dataset.spot===String(spot().id))area12(place,spot());
const hub=el(null,'nav',null,'hub12');
hub.setAttribute('aria-label',t('Av araçları','Fishing tools'));
for(const [title,go,path] of [[bagTitle,()=>smart(),'M4 7h16v14H4z M8 7V4h8v3 M4 12h16 M10 11v3h4v-3'],[mapTitle,movement,'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15 M15 6v15'],[knotsTitle,knots,'M2 7c11 0 9 11 15 11a5 5 0 1 0 0-10c-5 0-5 10-10 10a5 5 0 1 1 0-10c5 0 6 10 15 10']]){
 const b=btn(hub,title,go);b.insertAdjacentHTML('afterbegin','<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>')
}
let radius;
function precision(){
 radius?.remove();radius=null;
 if(state.locationSource!=='gps'||!state.gpsAccuracy12||!window.L||!mapInstance||Date.now()-state.gpsTime12>90000)return;
 radius=L.circle([state.userLat,state.userLon],{radius:state.gpsAccuracy12,weight:1,color:'#12747a',fillOpacity:.09,interactive:false}).addTo(mapInstance)
}
window.addEventListener('hp-position',precision);
document.querySelector('[data-hpnav="PUSULA"]')?.addEventListener('click',()=>requestAnimationFrame(precision));
const home=document.getElementById('hp53home');
function mount(){const today=document.getElementById('hpToday');if(today&&today.nextElementSibling!==hub)today.after(hub);else if(!today&&!hub.isConnected)home.append(hub)}
new MutationObserver(mount).observe(home,{childList:true});mount();
})();
