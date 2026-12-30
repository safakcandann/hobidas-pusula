/* Private saved places use the same weather pipeline as catalogue places. */
'use strict';
(()=>{
const key='my_spots', el=id=>document.getElementById(id);
function valid(r){return r&&typeof r.id==='string'&&/^mine_[a-z0-9-]{8,80}$/.test(r.id)&&typeof r.name==='string'&&r.name.trim()&&r.name.length<=100&&/^[\p{L}\p{N} .,_()’'\-]+$/u.test(r.name)&&Number.isFinite(r.lat)&&Math.abs(r.lat)<=90&&Number.isFinite(r.lon)&&Math.abs(r.lon)<=180&&typeof r.fresh==='boolean'}
const stored=read(key,[]);let rows=Array.isArray(stored)?stored.filter(valid):[];
function toSpot(r){
 const option=[...el('regionFilter').options].find(x=>x.value===r.zone&&!['ALL','TATLI','GDW','C999'].includes(x.value));
 return {...r,personal:true,discovery:true,region:r.fresh?'TATLI':option?.value||'MINE15',regionLabel:r.fresh?'Tatlı su · Meram':(option?.text||'Tuzlu su')+' · Meram',bottom:'Saha bilgisi doğrulanmadı',current:'Bilinmiyor',currentLevel:0,sheltered:'Bilinmiyor',desc:'Kişisel keşif noktası. Av izni ve güvenli erişimi yerinde doğrula.',speciesBonus:{}}}
function refresh(){for(let i=SPOTS_DB.length-1;i>=0;i--)if(SPOTS_DB[i].personal)SPOTS_DB.splice(i,1);SPOTS_DB.push(...rows.map(toSpot))}refresh();
const t=(tr,en)=>localStorage.getItem('hp10_locale')==='en'?en:tr;
const make=(tag,parent,text,id)=>{
 const n=document.createElement(tag);
 if(text)n.textContent=text;if(id)n.id=id;parent.append(n);return n
};
function button(parent,title,fn,id){
 const b=make('button',parent,title,id);b.type='button';b.onclick=fn;return b
}
const dialog=make('dialog',document.body,null,'mine14');
dialog.setAttribute('aria-labelledby','mineTitle14');
const head=make('header',dialog),title=make('h2',head,null,'mineTitle14');
button(head,t('Kapat','Close'),()=>dialog.close());
const home=make('div',dialog);
const create=button(home,t('＋ Mera oluştur','＋ Create spot'),()=>edit(null),'mineNew14');
create.className='primary';
const search=make('input',home,null,'mineSearch14');
search.type='search';search.placeholder=t('Meralarımda ara','Search my spots');
search.setAttribute('aria-label',search.placeholder);search.oninput=draw;
const list=make('div',home,null,'hpMineList');
const form=make('form',dialog,null,'hpMineForm');
const field=(parent,label,id,tag='input')=>make(tag,make('label',parent,label),null,id);
const name=field(form,t('Mera adı','Spot name'),'hpMineName');
name.required=true;name.maxLength=100;name.placeholder=t('Örn. Kumburgaz kayalıkları','e.g. Kumburgaz rocks');
const water=field(form,t('Su türü','Water type'),'hpMineKind','select');
water.add(new Option(t('Tuzlu su','Saltwater'),'sea'));water.add(new Option(t('Tatlı su','Freshwater'),'fresh'));
const actions=make('div',form);actions.className='mineActions14';
const gps=button(actions,t('GPS konumum','Use GPS'),locate,'hpMineGPS');
const selected=button(actions,t('Seçili mera','Selected spot'),()=>{
 const s=state.selectedSpot;if(!s)return;
 water.value=s.fresh?'fresh':'sea';water.onchange();zone.value=s.region;point(s.lat,s.lon);
 if(!name.value&&s.id!=='custom_spot')name.value=s.name
},'hpMinePick');
const mapBox=make('div',form,null,'mineMap14');
const coords=make('small',form,null,'hpMineCoords');
const manual=make('details',form);
make('summary',manual,t('Koordinat gir','Enter coordinates'));
const pair=make('div',manual);pair.className='mineActions14';
const lat=field(pair,t('Enlem','Latitude'),'mineLat14'),lon=field(pair,t('Boylam','Longitude'),'mineLon14');
for(const input of [lat,lon]){
 input.inputMode='decimal';
 input.oninput=()=>{cancelGPS();coord=null;marker?.remove();coords.textContent='';status.textContent=''}
}
button(manual,t('Konumu göster','Show point'),apply);
const details=make('details',form);make('summary',details,t('Bölge ve saha notları','Region and field notes'));
const zone=field(details,t('Deniz bölgesi','Coastal area'),'zone15','select');
const notes=make('div',details);notes.className='notes15';
const photo=field(details,t('Albüme fotoğraf ekle · cihazda','Add album photo · device only'),'spotPhoto15');
photo.type='file';photo.accept='image/jpeg,image/png,image/webp';
const status=make('p',form,null,'hpMineStatus');status.setAttribute('role','status');
const footer=make('footer',form);
button(footer,t('Vazgeç','Cancel'),showList,'hpMineCancel');
const save=make('button',footer,t('Kaydet','Save'),'mineSave14');save.type='submit';save.className='primary';
make('small',dialog,t('Kayıt bu cihazda saklanır. Harita ve hava hizmetleri konum verisi kullanır. Yedekleme kişisel meraları içerir.','Saved on this device. Map and weather services use location data. Backups include personal spots.'));
let editing=null,map=null,marker=null,coord=null,request=0;
function cancelGPS(){request++;gps.disabled=false}
function reset(){
 cancelGPS();map?.remove();map=marker=coord=editing=null;
 form.reset();manual.open=false;status.textContent=''
}
dialog.addEventListener('close',reset);
function showList(){
 reset();home.hidden=false;form.hidden=true;search.value='';
 title.textContent=t('Meralarım','My spots')+' · '+rows.length;
 draw();dialog.scrollTop=0
}
function show(){
 if(!dialog.open)dialog.showModal();
 showList();if(!rows.length)edit(null)
}
window.addEventListener('DOMContentLoaded',()=>{
 refresh();
 const keys=document.querySelector('.keys14');
 if(keys)button(keys,t('Meralarım','My spots'),show,'mineOpen14');
 const anchor=el('btnCustomMera')?.parentElement;
 if(anchor){const b=button(anchor.parentElement,t('Meralarım','My spots'),show);b.className='v4btn';anchor.after(b)}
});
function edit(r){
 reset();editing=r;home.hidden=true;form.hidden=false;
 title.textContent=r?t('Merayı düzenle','Edit spot'):t('Yeni mera','New spot');
 name.value=r?.name||'';water.value=(r||state.selectedSpot)?.fresh?'fresh':'sea';
 details.open=false;zone.replaceChildren(new Option(t('Belirtilmedi','Unspecified'),''));
 for(const opt of el('regionFilter').options)if(!['ALL','TATLI','GDW','C999','MINE15'].includes(opt.value))zone.add(new Option(opt.text,opt.value));
 zone.value=r?.zone||'';water.onchange=()=>zone.parentElement.hidden=water.value==='fresh';water.onchange();
 notes.replaceChildren();window.hpFields15(notes,r?read('notes11_'+r.id,{})||{}:{});
 selected.disabled=!state.selectedSpot;
 mapBox.hidden=!window.L;manual.open=!window.L;
 coords.textContent=t('Haritaya dokun veya GPS kullan.','Tap the map or use GPS.');
 if(window.L){
  const center=mapInstance?.getCenter()||[39,35];
  map=L.map(mapBox,{scrollWheelZoom:false}).setView(center,mapInstance?.getZoom()||5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap contributors'}).addTo(map);
  map.on('click',e=>point(e.latlng.lat,e.latlng.wrap().lng,false));
  requestAnimationFrame(()=>map?.invalidateSize())
 }
 if(r)point(r.lat,r.lon);
 dialog.scrollTop=0;if(matchMedia('(pointer:fine)').matches)name.focus({preventScroll:true})
}
function point(a,b,pan=true){
 cancelGPS();
 if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>90||Math.abs(b)>180){
  status.textContent=t('Enlem −90 ile 90, boylam −180 ile 180 arasında olmalı.','Latitude must be within ±90 and longitude within ±180.');return false
 }
 coord={lat:a,lon:b};lat.value=a.toFixed(6);lon.value=b.toFixed(6);
 coords.textContent=lat.value+' · '+lon.value;status.textContent='';
 if(map){
  marker?.remove();
  marker=L.marker([a,b],{draggable:true,icon:L.divIcon({className:'pinMine14',iconSize:[24,24]})}).addTo(map);
  marker.on('dragend',()=>{const p=marker.getLatLng().wrap();point(p.lat,p.lng,false)});
  if(pan)map.setView([a,b],Math.max(15,map.getZoom()),{animate:false})
 }
 return true
}
function apply(){
 const number=x=>/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(x.value.trim())?Number(x.value.trim().replace(',','.')):NaN;
 return point(number(lat),number(lon))
}
function locate(){
 const id=++request;gps.disabled=true;
 status.textContent=t('GPS aranıyor…','Locating…');
 const fail=()=>{if(id===request){cancelGPS();status.textContent=t('GPS alınamadı. Haritadan seç veya koordinat gir.','GPS unavailable. Tap the map or enter coordinates.')}};
 if(!(window.hpDevice03?.geo||navigator.geolocation))return fail();
 (window.hpDevice03?.geo||navigator.geolocation).getCurrentPosition(p=>{
  if(id!==request||!dialog.open)return;
  const c=p.coords;
  if(!Number.isFinite(p.timestamp)||Math.abs(Date.now()-p.timestamp)>90000||!Number.isFinite(c.accuracy)||c.accuracy<=0)return fail();
  if(point(c.latitude,c.longitude))status.textContent='GPS ±'+Math.ceil(c.accuracy)+' m'+(c.accuracy>50?t(' · Hassasiyet düşük. İşareti kontrol et.',' · Low accuracy. Check the pin.'):'')
 },fail,{enableHighAccuracy:true,timeout:12000,maximumAge:0})
}
function commit(next,r=null){
 let latest;
 try{latest=JSON.parse(localStorage.getItem('hp4_'+key)??'[]')}catch{latest=null}
 if(!Array.isArray(latest)||JSON.stringify(latest)!==JSON.stringify(rows)){
  alert(t('Kayıtlar değişti veya okunamadı. Sayfayı yenile.','Records changed or unreadable. Reload the page.'));return false
 }
 if(r){
  const k='notes11_'+r.id,old=localStorage.getItem(k);
  if(!write(k,Object.fromEntries(new FormData(form))))return false;
  if(!write(key,next)){if(old===null)localStorage.removeItem(k);else localStorage.setItem(k,old);return false}
 }else if(!write(key,next))return false;
 if(r&&el('placeV10'))el('placeV10').dataset.refresh15='1';
 rows=next;refresh();initMap();renderSpotList();window.dispatchEvent(new Event('hp-home-water-change'));return true
}
function openSpot(id){
 dialog.close();selectSpotById(id);
 const s=state.selectedSpot;
 if(s?.id===id)mapInstance?.setView([s.lat,s.lon],15,{animate:false});
 window.hpPanel10?.('map')
}
function draw(){
 list.replaceChildren();search.hidden=rows.length<2;
 const q=search.value.trim().toLocaleLowerCase('tr');
 for(const r of rows.filter(x=>x.name.toLocaleLowerCase('tr').includes(q))){
  const item=make('article',list);
  const open=button(item,r.name,()=>openSpot(r.id));
  make('small',open,r.fresh?t('Tatlı su','Freshwater'):t('Tuzlu su','Saltwater'));
  button(item,t('Düzenle','Edit'),()=>edit(r));
  button(item,t('Sil','Delete'),()=>{
   if(!confirm(r.name+t(' listeden kaldırılsın mı? Saha notları ve av kayıtları silinmez.',' — Remove from list? Notes and trips will be kept.')))return;
   const wasSelected=state.selectedSpot?.id===r.id;
   if(!commit(rows.filter(x=>x.id!==r.id)))return;
   if(wasSelected)selectSpotById(SPOTS_DB.find(s=>!s.personal).id);
   else updateMapVisuals();
   showList()
  })
 }
 if(!list.children.length)make('p',list,t('Mera bulunamadı.','No spots found.'))
}
form.onsubmit=e=>{
 e.preventDefault();
 if(gps.disabled){status.textContent=t('GPS sonucunu bekle.','Wait for GPS.');return}
 if(!coord&&!lat.value&&!lon.value){status.textContent=t('Önce konum seç.','Select a location first.');return}
 if(!coord&&!apply()){manual.open=true;return}
 const r={...editing,id:editing?.id||'mine_'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),name:name.value.trim(),...coord,zone:water.value==='sea'&&zone.value||undefined,fresh:water.value==='fresh'};
 if(!valid(r)){status.textContent=t('Ad için harf, rakam, boşluk veya kısa çizgi kullan.','Use letters, digits, spaces or hyphens.');return}
 if(!editing&&rows.length>=100){status.textContent=t('100 mera sınırına ulaştın.','Limit of 100 spots reached.');return}
 const duplicate=rows.find(x=>x.id!==r.id&&x.fresh===r.fresh&&haversineKm(x.lat,x.lon,r.lat,r.lon)<.005);
 if(duplicate){status.textContent=t('Bu nokta zaten kayıtlı · ','Already saved · ')+duplicate.name;return}
 const file=photo.files[0];
 if(!commit(editing?rows.map(x=>x.id===r.id?r:x):[...rows,r],r))return;
 openSpot(r.id);
 if(file)window.HP15.savePhoto(r.id,file).catch(()=>alert(t('Mera kaydedildi. Fotoğraf eklenemedi. Saha notlarından tekrar dene.','Spot saved. Photo failed. Retry under Field notes.')))
};
})();
