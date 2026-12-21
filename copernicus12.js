(()=>{
'use strict';
const weather=['temperature_2m_min','temperature_2m_max','precipitation_sum','wind_speed_10m_max','wind_direction_10m_dominant','shortwave_radiation_sum'];
const sea=['sea_surface_temperature','ocean_current_velocity','ocean_current_direction','sea_level_height_msl','wave_height','wave_period','wave_direction','wind_wave_height','wind_wave_period','wind_wave_direction','swell_wave_height','swell_wave_period','swell_wave_direction'];
const discharge=['river_discharge','river_discharge_mean','river_discharge_median','river_discharge_p25','river_discharge_p75','river_discharge_min','river_discharge_max'];
const day=n=>new Date(Date.now()+10800000-n*86400000).toISOString().slice(0,10);
const finite=Number.isFinite;
function pack(h,keys){
 return (h?.time||[]).map((date,i)=>[date,...keys.map(key=>finite(h[key]?.[i])?h[key][i]:null)]).filter(row=>row.slice(1).some(finite))
}
function match(atlas,s){
 const p=atlas?.points?.[s.id];
 return p&&p.lat===s.lat&&p.lon===s.lon&&p.fresh===!!s.fresh?p:null
}
if(typeof module!=='undefined'&&module.exports){module.exports={day,pack,match,weather,sea,discharge};return}
let loading;
const cache=new Map();
function atlas(){
 if(!loading)loading=fetch('./copernicus12.json?v=14.0.1').then(r=>{if(!r.ok)throw Error();return r.json()}).catch(()=>{loading=null;return null});
 return loading
}
async function recent(s){
 const key=[s.lat,s.lon,day(7)].join(':');
 if(!cache.has(key)){
  if(cache.size>30)cache.delete(cache.keys().next().value);
  const q=new URLSearchParams({latitude:s.lat,longitude:s.lon,timezone:'Europe/Istanbul',models:'era5',start_date:day(13),end_date:day(7),daily:weather.join(',')});
  const task=fetch('https://archive-api.open-meteo.com/v1/archive?'+q,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
   .then(r=>r.ok?r.json():null).then(r=>pack(r?.daily,weather)).catch(()=>[]);
  cache.set(key,task);
  task.then(rows=>{if(!rows.length)cache.delete(key)})
 }
 return cache.get(key)
}
const en=document.documentElement.lang==='en',t=(tr,english)=>en?english:tr;
function el(parent,tag,text,cls){
 const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;parent.append(n);return n
}
const fmt=(v,unit)=>finite(v)?v.toLocaleString(en?'en-GB':'tr-TR',{maximumFractionDigits:2})+' '+unit:'—';
const cell=(grid,key,value)=>{const box=el(grid,'div');el(box,'small',key);el(box,'strong',value)};
function table(parent,title,series,labels,index=0){
 if(!series?.length)return;
 const section=el(parent,'section');
 el(section,'h4',title);
 const graph=el(section,'div',null,'cpGraph12');
 const choose=el(section,'select');choose.setAttribute('aria-label',title);
 series.forEach(([v],i)=>choose.add(new Option(v.replace('T',' '),i)));
 choose.selectedIndex=Math.max(0,index);
 const grid=el(section,'div',null,'cols12');
 function paint(){
  grid.replaceChildren();
  labels.forEach(([tr,english,unit],i)=>cell(grid,t(tr,english),fmt(series[choose.selectedIndex][i+1],unit)))
 }
 const range=series.slice(0,24),column=labels===eraLabels?2:1;
 const values=range.map(r=>r[column]).filter(finite);
 if(values.length>1){
  const min=Math.min(...values),max=Math.max(...values);
  el(graph,'small',t(labels[column-1][0],labels[column-1][1])+' · '+fmt(min,labels[column-1][2])+' – '+fmt(max,labels[column-1][2]));
  const strip=el(graph,'div',null,'cpBars12');
  range.forEach((row,i)=>{
   const v=row[column],b=el(strip,'button');b.type='button';
   b.title=row[0].replace('T',' ')+' · '+fmt(v,labels[column-1][2]);
   b.setAttribute('aria-label',b.title);
   b.disabled=!finite(v);
   el(b,'i').style.height=(finite(v)?(max===min?55:13+83*(v-min)/(max-min)):0)+'%';
   b.onclick=()=>{choose.selectedIndex=i;choose.onchange()}
  });
  const ends=el(graph,'div',null,'cpEnds12');
  for(const row of [range[0],range.at(-1)])el(ends,'small',row[0].slice(5).replace('T',' '));
 }
 choose.onchange=()=>{
  graph.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choose.selectedIndex)));
  paint()
 };choose.onchange()
}
const eraLabels=[['En düşük hava','Min air','°C'],['En yüksek hava','Max air','°C'],['Yağış','Precipitation','mm'],['En yüksek rüzgâr','Max wind','km/h'],['Baskın rüzgâr yönü','Dominant wind','°'],['Güneş enerjisi','Solar radiation','MJ/m²']];
const seaLabels=[['Deniz yüzeyi','Sea surface','°C'],['Akıntı','Current','km/h'],['Akıntı gidiş yönü','Flow toward','°'],['Ortalama seviyeye göre','Height above MSL','m']];
for(const [group,label] of [['Dalga','Wave'],['Rüzgâr dalgası','Wind wave'],['Soluğan','Swell']]){
 seaLabels.push([group,label,'m'],[group+' periyodu',label+' period','s'],[group+' geliş yönü',label+' from','°'])
}
const flowLabels=[['Debi','Discharge'],['Ortalama','Mean'],['Medyan','Median'],['Alt çeyrek','25th percentile'],['Üst çeyrek','75th percentile'],['En düşük','Minimum'],['En yüksek','Maximum']].map(a=>[...a,'m³/s']);
function modelNote(root,s,p){
 if(!finite(p?.latitude)||!finite(p?.longitude))return;
 const distance=haversineKm(s.lat,s.lon,p.latitude,p.longitude);
 el(root,'p',t('Model noktası uzaklığı · ','Model point distance · ')+fmt(distance,'km')+(distance>10?t(' · Uzak model hücresi',' · Distant grid cell'):''))
}
function water(root,s,b,p){
 const river=['hp6_sakaryanehri','tr99_8'].includes(s.id);
 if(s.fresh&&!river){
  el(root,'p',t('Bu iç su için deniz modeli kullanılmaz. Su sıcaklığı, doluluk, tuzluluk ve kıyı derinliği bu kaynaklardan doğrulanamıyor.','Marine model excluded for inland waters. These sources cannot verify water temperature, storage, salinity or shore depth.'));
  return
 }
 const model=river?b?.f:b?.m?.copernicus?b.m:b?.m?.partialMarine;
 const current=localNow().slice(0,13)+':00';
 const rows=pack(river?model?.daily:model?.hourly,river?discharge:sea).filter(([time])=>river?time>=day(0):time>=current);
 const archive=!rows.length;
 const series=archive?p?.water?.series:rows;
 const label=river?'GloFAS · UTC':'MFWAM / SMOC · UTC+3';
 if(!series?.length){el(root,'p',label+t(' · Geçerli veri yok.',' · No valid data.'));return}
 table(root,label+(archive?t(' · Arşiv',' · Archive'):t(' · Model',' · Model')),series,river?flowLabels:seaLabels);
 modelNote(root,s,archive?p.water:model);
 el(root,'p',river?t('Yaklaşık 5 km çözünürlüklü bölgesel debi tahmini. İstasyon ölçümü değildir.','Regional discharge model at about 5 km resolution. No gauge measurement.'):t('Kıyı, koy ve boğazlarda model sapabilir. Seyir için kullanma.','Coastal and strait values may differ locally. Do not use for navigation.'))
}
window.hpCopernicus12=(root,s)=>{
 if(s.personal||s.custom||!SPOTS_DB.some(x=>x.id===s.id&&x.lat===s.lat&&x.lon===s.lon&&!x.personal&&!x.custom))return;
 const d=el(root,'details',null,'fold11 area12 cop12');
 el(d,'summary',t('Copernicus · Mera verileri','Copernicus · Spot data'));
 const terrain=el(d,'div'),waters=el(d,'div'),air=el(d,'div');
 el(d,'small',t('— Eksik veri · Rakım su derinliği değildir.','— Missing data · Elevation is not water depth.'));
 const ref=el(d,'a','Copernicus DEM GLO-90 · ERA5 · Open-Meteo ↗');
 ref.href='https://open-meteo.com/en/docs/elevation-api';ref.rel='noopener noreferrer';ref.target='_blank';
 el(d,'small','Generated using E.U. Copernicus Marine Service Information and Copernicus Climate Change Service information. '+(s.fresh?'':'Météo-France · ')+'Open-Meteo');
 let last=0;
 d.ontoggle=async()=>{
  if(!d.open||Date.now()-last<60000)return;
  last=Date.now();
  const snapshot=await atlas(),p=match(snapshot,s);
  if(!d.isConnected)return;
  terrain.replaceChildren();
  const kinds={lake:t('Göl','Lake'),reservoir:t('Baraj gölü','Reservoir'),sea:t('Deniz','Sea'),river:t('Nehir','River')};
  if(p)el(terrain,'small',kinds[p.kind]+' · '+s.name);
  cell(terrain,t('Yüzey yüksekliği · 90 m grid','Surface elevation · 90 m grid'),fmt(p?.elevation,'m'));
  const drawAir=(series,live)=>{
   air.replaceChildren();
   table(air,'ERA5 · '+t('Hava geçmişi','Weather history')+(live?'':t(' · Arşiv',' · Archive')),series,eraLabels,series.length-1);
   el(air,'small',t('Bölgesel yeniden analiz · Yaklaşık 25 km çözünürlük.','Regional reanalysis · Approx. 25 km resolution.'))
  };
  if(p?.era?.length)drawAir(p.era,false);
  else air.textContent=t('Hava geçmişi yükleniyor…','Loading weather history…');
  if(p?.era?.at(-1)?.[0]!==day(7))recent(s).then(rows=>{
   if(rows.length)drawAir(rows,true);else if(!p?.era?.length)air.textContent=t('ERA5 verisi alınamadı.','ERA5 unavailable.')
  });
  waters.replaceChildren();water(waters,s,null,p);
  if(!s.fresh||p?.kind==='river'||s.id==='hp6_sakaryanehri'||s.id==='tr99_8'){
   const b=await fetchBundle(s).catch(()=>null);
   if(!d.isConnected)return;
   waters.replaceChildren();water(waters,s,b,p)
  }
 }
};
})();
