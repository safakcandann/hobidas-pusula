import {clean} from '../backend/stations.mjs';
const tr=(a,b)=>document.documentElement.lang==='en'?b:a;
export async function noaa(http){
 const r=await http.get({url:'https://aviationweather.gov/api/data/metar?bbox=35,25,43,45&format=json',
  headers:{Accept:'application/json','User-Agent':'Hobidas-Pusula/1.0'},connectTimeout:4500,readTimeout:6500,responseType:'json'});
 if(r.status!==200||!Array.isArray(r.data))return null;
 return {stations:clean(r.data.filter(Boolean),Date.now())}
}
function storeFeed(value){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('hp-public-rc',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('feeds');
  open.onerror=open.onblocked=()=>reject(Error('cache'));
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('feeds',value?'readwrite':'readonly');
   const table=tx.objectStore('feeds'),req=value?table.put(value,'public'):table.get('public');
   tx.oncomplete=()=>resolve(req.result);
   tx.onabort=()=>reject(Error('cache'));
   db.close();
  }
 })
}
export function publicFeed(http){
 let last=0;
 return async (saved,snapshot,combine)=>{
  const cache=storeFeed().catch(()=>null);
  const pending=navigator.onLine&&Date.now()-last>=60000;
  if(pending)last=Date.now();
  const weather=pending?noaa(http).catch(()=>null):null;
  const feeds=await Promise.all([saved,snapshot,cache,weather]);
  const data=combine(feeds);
  if(data.stations.length||data.marine.length||data.biology?.length)storeFeed(data).catch(()=>{});
  return data
 }
}
let coast;
export function attachMap(map){
 const pane=map.createPane('regionalRC');
 pane.style.zIndex=230;pane.style.pointerEvents='none';
 const box=map.getContainer();
 const label=tr('Kıyı taslağı · Seyir için kullanma','Coast overview · Not for navigation');
 let layer,manual=false,token=0;
 const ctrl=L.control({position:'bottomleft'});
 ctrl.onAdd=()=>{
  const b=L.DomUtil.create('button','offlineAtlasRC');
  b.type='button';L.DomEvent.disableClickPropagation(b);
  b.onclick=()=>{manual=!manual;paint()};
  return b
 };
 ctrl.addTo(map);
 const b=ctrl.getContainer();
 async function paint(){
  const seq=++token,active=manual||!navigator.onLine;
  b.setAttribute('aria-pressed',String(active));
  b.textContent=active?tr('Çevrimdışı','Offline'):tr('Kıyı haritası','Coast map');
  map.getPane('tilePane').style.visibility=active?'hidden':'';
  box.classList.toggle('coastRC',active);
  if(!active){if(layer)map.removeLayer(layer);return}
  try{
   coast??=fetch('./coast-rc.json').then(r=>r.json());
   const points=await coast;
   if(seq!==token)return;
   layer??=L.geoJSON(points,{pane:'regionalRC',interactive:false,attribution:'Natural Earth · '+label,
    style:{color:'#408c86',fillColor:'#d9e6ce',fillOpacity:1,weight:1.3}});
   layer.addTo(map)
  }catch{
   coast=null;map.getPane('tilePane').style.visibility='';
   b.textContent=tr('Harita yüklenemedi','Map unavailable')
  }
 }
 window.addEventListener('online',paint);window.addEventListener('offline',paint);
 map.once('unload',()=>{token++;window.removeEventListener('online',paint);window.removeEventListener('offline',paint)});
 paint()
}
export function performanceRows(rows,key){
 const groups=new Map();
 for(const r of rows){
  const name=r?.[key]?.trim?.();
  if(!name||!Number.isInteger(r.count)||r.count<0||!Number.isFinite(r.minutes)||r.minutes<5||r.end>Date.now()||!Number.isFinite(r.end))continue;
  const item=groups.get(name)||{name,n:0,minutes:0,fish:0};
  item.n++;item.minutes+=r.minutes;item.fish+=r.count;groups.set(name,item)
 }
 return [...groups.values()].sort((a,b)=>b.minutes-a.minutes)
}
export function stats(root,rows){
 const d=document.createElement('details');d.className='style222';
 const add=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;d.append(el);return el};
 add('summary',tr('Takım performansım','My gear performance'));
 const select=add('select','');select.ariaLabel=tr('Ekipman','Equipment');
 for(const [key,label] of [['rod',tr('Kamış','Rod')],['reel',tr('Makine','Reel')]])select.add(new Option(label,key));
 const body=add('div','');
 select.onchange=()=>{
  body.replaceChildren();
  for(const row of performanceRows(rows,select.value)){
   const line=document.createElement('p'),name=document.createElement('strong');
   name.textContent=row.name;
   line.append(name,document.createElement('br'),row.n+tr(' av · ',' trips · ')+row.minutes+tr(' dk · ',' min · ')+row.fish+tr(' balık · ',' fish · ')+(60*row.fish/row.minutes).toFixed(2)+tr(' balık/sa',' fish/h'));
   body.append(line)
  }
  if(!body.childElementCount)body.textContent=tr('Avı başlatırken çantandan ekipman seç.','Pick gear when starting a trip.')
 };
 select.onchange();
 add('small',tr('En az 5 dakikalık avlar. Sıfır sonuçlar dahil.','Trips of at least 5 minutes, including blanks.'));
 root.append(d)
}
export function outlook(panel,rows,spot,win){
 if(!panel||!win?.start||!win.end||!navigator.onLine)return;
 const eligible=rows.filter(x=>x.time>=win.start&&x.time<win.end);
 const good=eligible.filter(x=>x.c&&!x.c.hazard&&Number.isFinite(x.c.n)).sort((a,b)=>b.c.n-a.c.n);
 const best=good[0];if(!best||rows[0]?.c?.hazard)return;
 const en=document.documentElement.lang==='en';
 const card=document.createElement('section');card.className='rcPlan';
 const label=document.createElement('small'),title=document.createElement('strong'),sub=document.createElement('span');
 label.textContent=tr('ÖNE ÇIKAN SAAT','TOP HOUR')+' · '+spot.name;
 title.textContent=best.time.slice(11,16);
 sub.textContent=Math.round(best.c.n)+'/100 · '+tr('Koşul puanı','Conditions score');
 card.append(label,title,sub);
 const at=Date.parse(best.time+'+03:00')-3600000;
 if(window.hpBeta04&&at>Date.now()+90000){
  const b=document.createElement('button');b.type='button';
  b.textContent=en?'Remind me 1h before':'1 saat önce hatırlat';
  b.onclick=()=>{
   window.hpOpen17('SETTINGS');
   requestAnimationFrame(()=>{
    const input=document.querySelector('.beta04 input[type=datetime-local]');
    if(!input)return;
    const date=new Date(at);
    input.value=new Date(at-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
    const section=input.closest('details');if(section)section.open=true;
    input.scrollIntoView({block:'center'});
    document.getElementById('hpPushStatus').textContent=tr('Onaylamak için saati kaydet.','Save the time to confirm.')
   })
  };
  card.append(b)
 }
 panel.before(card)
}
