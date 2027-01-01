(()=>{
'use strict';
const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
const node=(p,tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;p.append(n);return n};
const button=(p,name,fn)=>{const b=node(p,'button',name,'chip17');b.type='button';b.onclick=fn;return b};
const prefs=()=>read('prefs22',{})||{};
const date=at=>new Date(at).toLocaleString(en?'en-GB':'tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function sheet(title){
 const d=node(document.body,'dialog',null,'panel16 sheet17 field22');
 const h=node(d,'header');node(h,'h2',title);button(h,t('Kapat','Close'),()=>d.close());
 d.setAttribute('aria-label',title);d.onclose=()=>d.remove();d.showModal();return d
}
function apply(){
 const v=prefs();
 document.documentElement.classList.toggle('compact22',!!v.compact);
 document.documentElement.classList.toggle('calm22',!!v.calm);
 document.documentElement.dataset.tone22=v.tone==='blue'?'blue':'green'
}
function settings(p){
 const d=node(p,'details',null,'fold15 field22');
 node(d,'summary',t('Saha modu ve bildirimler','Field mode and notifications'));
 function save(key,value){if(write('prefs22',{...prefs(),[key]:value})){apply();syncQuiet();refresh()}}
 for(const [key,label] of [['compact',t('Sade ana ekran','Compact home')],['calm',t('Hareketleri azalt','Reduce motion')],['touch',t('Av sayacında titreşim · desteklenen cihazlar','Vibrate on catches where supported')],['eco',t('Düşük güçte GPS · daha seyrek noktalar','Low power GPS · fewer points')],['maintenance',t('Ana ekranda bakım hatırlat','Service reminders on home')],['weather',t('Favorilerde rüzgâr ve dalga değişimi','Wind and wave changes at favourites')],['quiet',t('Sessiz saatler · bu cihaz','Quiet hours · this device')]]){
  const l=node(d,'label',null,'check15'),c=node(l,'input');c.type='checkbox';c.checked=!!prefs()[key];c.id='pref22'+key;node(l,'span',label);c.onchange=()=>save(key,c.checked)
 }
 const row=node(d,'div',null,'row22');
 for(const [key,name,initial] of [['from',t('Başlangıç','From'),'22:00'],['to',t('Bitiş','Until'),'07:00']]){
  const l=node(row,'label',name),i=node(l,'input');i.type='time';i.value=prefs()[key]||initial;i.onchange=()=>{if(i.value)save(key,i.value)}
 }
 node(d,'small',t('Telefon saatine göre bildirimler sessiz istenir. Eşit saatler sessizliği kapatır. Hava değişimleri uygulamada, kayıtlı tahminlerden gösterilir.','Requests silent delivery by device time. Equal times disable quiet mode. Weather changes use saved forecasts in-app.'));
 const alarm=node(d,'label',t('Takvime eklenen av ve davetleri hatırlat','Calendar reminders for trips and invitations'));
 const select=node(alarm,'select');select.id='alarm22';
 for(const minutes of [0,15,30,60,120]){
  const opt=node(select,'option',minutes?minutes+t(' dakika önce',' minutes before'):t('Kapalı','Off'));opt.value=minutes
 }
 select.value=String(prefs().alarm||0);select.onchange=()=>save('alarm',Number(select.value));
 const tone=node(d,'div',null,'row22');
 for(const [key,name] of [['green',t('Kıyı yeşili','Coastal green')],['blue',t('Derin mavi','Deep blue')]])button(tone,name,()=>save('tone',key));
 if(window.hpDevice03){
  const panel=node(d,'section',null,'field22'),label=node(panel,'p');label.setAttribute('role','status');
  const states={granted:t('Açık','Allowed'),denied:t('Kapalı','Denied'),prompt:t('İstenmedi','Not requested'),'prompt-with-rationale':t('İzin gerekli','Permission needed'),limited:t('Sınırlı','Limited')};
  async function inspect(){
   const status=await window.hpDevice03.permissions();
   label.textContent=[['camera',t('Kamera','Camera')],['photos',t('Galeri','Photos')],['location',t('Konum','Location')]].map(([k,name])=>name+' · '+(states[status[k]]||t('Kullanılamıyor','Unavailable'))).join(' / ')
  }
  node(panel,'small',t('İzinleri telefon ayarlarından değiştirebilirsin. GPS rotası yalnızca ön planda kaydedilir.','Change permissions in phone settings. GPS tracks are recorded only in the foreground.'));
  button(panel,t('İzinleri kontrol et','Check permissions'),inspect).id='permissions03';
  button(panel,t('Titreşimi dene','Test haptics'),()=>window.hpDevice03.impact());
  d.addEventListener('toggle',()=>{if(d.open)inspect()})
 }
 button(d,t('Kayıtlı rotalar','Saved tracks'),routes)
}
function syncQuiet(){
 const v=prefs();
 navigator.serviceWorker?.controller?.postMessage({type:'QUIET22',on:!!v.quiet,from:v.from||'22:00',to:v.to||'07:00'})
}
const routeKey=id=>'hp22route_'+id;
const load=id=>{try{return JSON.parse(localStorage.getItem(routeKey(id)))||[]}catch{return []}};
let watch=null,owner=0,generation=0,status,paint;
function stop(){
 generation++;
 window.hpRC?.track?.stop();
 if(watch!=null)(window.hpDevice03?.geo||navigator.geolocation)?.clearWatch(watch);
 watch=null;owner=0;document.getElementById('gpsStop22')?.remove();paint?.()
}
window.addEventListener('pagehide',stop);
window.addEventListener('hp-session13',stop);
window.addEventListener('storage',e=>{if(!e.key||e.key==='hp4_v5_live'&&read('v5_live',{})?.start!==owner||e.key===routeKey(owner))stop()});
function start(id,background=false){
 if(!(window.hpDevice03?.geo||navigator.geolocation)?.watchPosition){status.textContent=t('GPS kullanılamıyor','GPS unavailable');return}
 if(background){
  if(!window.hpRC?.track||!confirm(t('Ekran kilitliyken de hassas konum kaydedilsin mi? Rota bu cihazda kalır. Pil tüketimi artabilir. Avı bitirerek veya GPS durdur ile kapat.','Record precise location even when locked? Tracks remain on this device. Battery use may increase. Stop GPS or finish your trip to end recording.')))return
 }else if(!confirm(t('Hassas konumlar bu tarayıcıda kalır. Aynı cihazı kullananlar görebilir. Uygulama açıkken rota kaydedilsin mi?','Exact points stay in this browser and are visible on shared devices. Record while the app is open?')))return;
 stop();owner=id;
 const stopBtn=button(document.body,t('● GPS durdur','● Stop GPS'),stop);stopBtn.id='gpsStop22';
 const observe=()=>{if(owner!==id)return;const btn=document.getElementById('track22'),r=btn?.getBoundingClientRect();stopBtn.hidden=!!r&&r.width>0&&r.top>55&&r.bottom<innerHeight-80;setTimeout(observe,900)};observe();
 const n=generation,eco=prefs().eco;
 const fail=()=>{if(generation!==n)return;stop();status.textContent=t('GPS alınamadı. İzin ve sinyali kontrol et.','GPS unavailable. Check permission and signal.')};
 try{
  const point=pos=>{
   if(n!==generation)return;
   if(read('v5_live',{})?.start!==id){stop();return}
   const {latitude:y,longitude:x,accuracy:a}=pos.coords,at=pos.timestamp;
   if(![y,x,a,at].every(Number.isFinite)||Math.abs(y)>90||Math.abs(x)>180||a<0||a>50||at<Date.now()-30000||at>Date.now()+5000){
    status.textContent=t('Daha iyi GPS sinyali bekleniyor','Waiting for better GPS');return
   }
   const rows=load(id),last=rows.at(-1);
   if(last&&(at-last[2]<(eco?30000:5000)||haversineKm(last[1],last[0],y,x)*1000<Math.max(8,a,last[3])))return;
   try{
    if(rows.length>=3000)throw Error();
    rows.push([x,y,at,Math.ceil(a)]);localStorage.setItem(routeKey(id),JSON.stringify(rows));paint()
   }catch{stop();status.textContent=t('Rota sınırı veya depolama dolu.','Track or storage limit reached.')}
  };
  if(background)window.hpRC.track.start(point,fail);
  else watch=(window.hpDevice03?.geo||navigator.geolocation).watchPosition(point,fail,{enableHighAccuracy:!eco,timeout:45000,maximumAge:0});
  paint()
 }catch{fail()}
}
function chart(p,points,near=[]){
 if(!points.length)return;
 const c=node(p,'canvas',null,'chart22');c.width=660;c.height=410;
 c.setAttribute('aria-label',t('Kuzey yukarı · şematik konumlar','North up · schematic positions'));
 const ctx=c.getContext('2d'),[lon,lat]=points[0];
 const xy=([x,y])=>[(x-lon)*111320*Math.cos(lat*Math.PI/180),(lat-y)*111320];
 const all=[...points,...near].map(xy),xs=all.map(v=>v[0]),ys=all.map(v=>v[1]);
 const l=Math.min(...xs),r=Math.max(...xs),u=Math.min(...ys),b=Math.max(...ys),s=Math.min(540/Math.max(50,r-l),290/Math.max(50,b-u));
 const project=([x,y])=>[330+(x-(l+r)/2)*s,205+(y-(u+b)/2)*s];
 ctx.fillStyle='#072f39';ctx.fillRect(0,0,660,410);ctx.strokeStyle='#21525b';
 for(let i=0;i<660;i+=55){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,410);ctx.moveTo(0,i);ctx.lineTo(660,i);ctx.stroke()}
 ctx.font='bold 22px sans-serif';ctx.fillStyle='#fff';ctx.fillText('↑ '+t('K','N'),18,32);
 ctx.strokeStyle='#64e9bf';ctx.lineWidth=5;ctx.beginPath();
 all.slice(0,points.length).forEach((v,i)=>ctx[i?'lineTo':'moveTo'](...project(v)));ctx.stroke();
 all.forEach((v,i)=>{
  if(i>0&&i<points.length-1)return;
  const [x,y]=project(v);ctx.fillStyle=i===0?'#fff':'#ffcc74';ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fill();
  if(i>=points.length)ctx.fillText(String(i-points.length+1),x+14,y-8)
 });
 node(p,'small',t('Şematik görünüm · seyir için kullanma.','Schematic view · not for navigation.'))
}
function detail(id){
 const rows=load(id),d=sheet(t('Av rotası','Trip track'));
 if(!rows.length){node(d,'p',t('Henüz nokta yok.','No points yet.'));return}
 chart(d,rows);
 const km=rows.reduce((sum,[x,y],i)=>i?sum+haversineKm(rows[i-1][1],rows[i-1][0],y,x):0,0);
 node(d,'p',date(id)+' · '+km.toFixed(2)+' km · '+rows.length+t(' nokta',' points'));
 if(rows.length>1)button(d,t('GeoJSON indir','Download GeoJSON'),()=>{
  if(confirm(t('Dosya tam konumları içerir. İndirilsin mi?','File contains exact locations. Download?')))download('hobidas-'+id+'.geojson',JSON.stringify({type:'Feature',properties:{start:id},geometry:{type:'LineString',coordinates:rows.map(([x,y])=>[x,y])}}),'application/geo+json')
 });
 button(d,t('Rotayı sil','Delete track'),()=>{
  if(!confirm(t('Bu rota cihazdan silinsin mi?','Delete this track from this device?')))return;
  if(owner===id)stop();localStorage.removeItem(routeKey(id));paint?.();d.close()
 })
}
function routes(){
 const d=sheet(t('Cihazdaki rotalar','Device tracks'));
 const ids=Object.keys(localStorage).filter(k=>/^hp22route_\d+$/.test(k)).map(k=>Number(k.split('_')[1])).sort((a,b)=>b-a);
 if(!ids.length)node(d,'p',t('Av sırasında GPS rotasını başlat.','Start GPS during a trip.'));
 for(const id of ids)button(d,date(id),()=>{d.close();detail(id)})
}
function live(p,a){
 if(owner&&owner!==a.start)stop();
 const panel=document.createElement('div');panel.className='field22 track22';p.querySelector('.hp62-counters').after(panel);
 const toggle=button(panel,'',()=>owner===a.start?stop():start(a.start));toggle.id='track22';
 const bg=window.hpRC?.track?button(panel,t('Ekran kilitliyken de kaydet','Record when locked'),()=>start(a.start,true)):null;
 button(panel,t('Rotam','Track'),()=>detail(a.start));button(panel,t('Boy ölç','Measure'),measure);
 status=node(panel,'small');status.setAttribute('role','status');
 paint=()=>{
  const rows=load(a.start),on=owner===a.start;
  if(bg)bg.hidden=on;
  toggle.textContent=on?t('GPS durdur','Stop GPS'):t('GPS başlat','Start GPS');
  toggle.setAttribute('aria-pressed',String(on));
  status.textContent=(on?(window.hpRC?.track?.running?t('Arka plan GPS açık','Background GPS on'):t('Kayıtta','Recording')):t('Cihazda','On device'))+' · '+rows.length+t(' nokta',' points')+(rows.length?' · ±'+rows.at(-1)[3]+' m':'')+(!navigator.onLine?t(' · Çevrimdışı',' · Offline'):'')
 };paint()
}
function measure(){
 const d=sheet(t('Boy ölçüm yardımcısı','Length assistant'));
 node(d,'p',t('Balığı ve uzunluğunu bildiğin nesneyi aynı düzleme koy. Tam üstten çek. Önce nesnenin, sonra balığın iki ucuna dokun.','Place a reference and fish on one plane. Photograph from above. Tap both reference ends, then both fish ends.'));
 const l=node(d,'label',t('Referans uzunluğu (cm)','Reference length (cm)')),ref=node(l,'input');ref.type='number';ref.min=.1;ref.max=500;ref.step='any';ref.id='ref22';
 const file=node(d,'input');file.type='file';file.accept='image/*';file.setAttribute('capture','environment');file.id='photo22';
 const c=node(d,'canvas',null,'chart22');c.hidden=true;
 const msg=node(d,'p');msg.setAttribute('role','status');
 let image,pts=[],seq=0;
 function draw(){
  if(!image)return;
  const g=c.getContext('2d');g.drawImage(image,0,0,c.width,c.height);
  const w=c.width/160;
  pts.forEach(([x,y],i)=>{
   g.lineWidth=w;g.fillStyle=g.strokeStyle=i<2?'#facd52':'#43efc9';g.beginPath();g.arc(x,y,w*2,0,7);g.fill();
   if(i%2){g.beginPath();g.moveTo(...pts[i-1]);g.lineTo(x,y);g.stroke()}
  });
  const dist=i=>Math.hypot(pts[i][0]-pts[i+1][0],pts[i][1]-pts[i+1][1]);
  if(pts.length<4)msg.textContent=(pts.length<2?t('Referans','Reference'):t('Balık','Fish'))+' · '+(pts.length%2+1)+'/2';
  else msg.textContent=ref.valueAsNumber>0&&ref.validity.valid&&dist(0)>w*6&&dist(2)>w*6?'≈ '+(dist(2)/dist(0)*ref.valueAsNumber).toFixed(1)+' cm':t('Referansı ve noktaları kontrol et.','Check length and points.')
 }
 file.onchange=async()=>{
  const f=file.files[0],n=++seq;image?.close();image=null;c.hidden=true;pts=[];msg.textContent='';
  if(!f)return;
  try{
   if(f.size>20000000)throw Error();
   const bitmap=await createImageBitmap(f);
   if(!d.open||seq!==n){bitmap.close();return}
   image=bitmap;const scale=Math.min(1,1500/Math.max(image.width,image.height));
   c.width=Math.round(image.width*scale);c.height=Math.round(image.height*scale);c.hidden=false;draw()
  }catch{msg.textContent=t('Daha küçük bir JPEG dene.','Try a smaller JPEG.')}
 };
 c.onclick=e=>{
  if(!image||pts.length>=4)return;
  const r=c.getBoundingClientRect();pts.push([(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]);draw()
 };
 ref.oninput=draw;button(d,t('Geri al','Undo'),()=>{pts.pop();draw()});
 button(d,t('Sıfırla','Reset'),()=>{pts=[];draw()});
 node(d,'small',t('Fotoğraf cihazda işlenir. Perspektif sonucu etkiler. Yasal boy için cetvel kullan.','Processed on device. Perspective affects the estimate. Check legal size with a ruler.'));
 d.addEventListener('close',()=>{seq++;image?.close()})
}
function offline(){
 const d=sheet(t('Çevrimdışı mera krokisi','Offline spot sketch'));
 const center=state.selectedSpot;
 if(!center||state.locationSource==='demo'&&!state.mapSpotChosen24){node(d,'p',t('Önce Meralar’dan bir nokta seç.','Select a spot first.'));return}
 const list=SPOTS_DB.filter(x=>x.id!==center.id&&!x.personal&&!x.custom&&Number.isFinite(x.lat)&&Number.isFinite(x.lon))
 .map(x=>({...x,km:haversineKm(center.lat,center.lon,x.lat,x.lon)})).sort((a,b)=>a.km-b.km).slice(0,5);
 node(d,'h3',center.name);chart(d,[[center.lon,center.lat]],list.map(x=>[x.lon,x.lat]));
 list.forEach((x,i)=>button(d,(i+1)+' · '+x.name+' · '+x.km.toFixed(1)+' km',()=>{d.close();selectSpotById(x.id);hpPanel10('map')}));
 window.HP15?.offline(d,center)
}
function alerts(){
 const v=prefs(),out=[];
 if(v.maintenance){
  const due=gear.filter(g=>{const at=read('log16_'+JSON.stringify([g.name,g.category,g.specs,g.color,g.source]),{})?.due;return at&&at<=localNow().slice(0,10)});
  if(due.length)out.push(t('Bakım zamanı · ','Service due · ')+due.map(g=>g.name).slice(0,3).join(', '))
 }
 if(v.weather){
  const fav=read('v5_favorites',[]),now=Date.now();if(!Array.isArray(fav))return out;
  for(const s of SPOTS_DB.filter(x=>!x.personal&&fav.includes(x.name))){
   const v=read('offline15_'+s.id,null);
   if(!v||v.lat!==s.lat||v.lon!==s.lon||now-v.at>86400000||v.at>now||!Array.isArray(v.rows))continue;
   const rows=v.rows.filter(x=>{const dt=HP94.parseTime(x[0])-now;return dt> -3600000&&dt<=10800000});
   if(!rows.length||HP94.parseTime(rows[0][0])>now)continue;
   const [,wind,wave]=rows[0];
   for(const [at,w,h] of rows.slice(1)){
    const parts=[];
    if([w,wind].every(Number.isFinite)&&Math.abs(w-wind)>=8)parts.push(wind+' → '+w+' km/h');
    if(!s.fresh&&[wave,h].every(Number.isFinite)&&Math.abs(h-wave)>=.3-1e-8)parts.push(wave+' → '+h+' m');
    if(parts.length){out.push(s.name+' · '+at.slice(11,16)+' · '+parts.join(' · ')+t(' · Tahmin ',' · Forecast ')+date(v.at));break}
   }
  }
 }
 return out
}
function refresh(){
 const panel=document.getElementById('alerts22');if(!panel)return;
 const items=alerts();panel.replaceChildren();panel.hidden=!items.length;
 if(items.length){node(panel,'summary',t('Hatırlatmalar','Reminders')+' · '+items.length);items.forEach(x=>node(panel,'p',x))}
}
function hub(){
 const d=sheet(t('Saha araçları','Field tools'));
 const rows=read('v5_sessions',[]).filter(a=>Number.isFinite(a.start)).slice(-30);
 const stats=node(d,'div',null,'stats22');
 for(const [label,value] of [[t('Son avlar','Trips'),rows.length],[t('Balık','Fish'),rows.reduce((s,x)=>s+(Number(x.count)||0),0)],[t('Saat','Hours'),(rows.reduce((s,x)=>s+(Number(x.minutes)||0),0)/60).toFixed(1)]]){
  const item=node(stats,'div');node(item,'b',value);node(item,'small',label)
 }
 const grid=node(d,'div',null,'grid22');
 for(const [label,fn] of [[t('Av modu','Trip mode'),()=>document.getElementById('hp62Start')?.click()],[t('Boy ölç','Measure'),measure],[t('Mera krokisi','Spot sketch'),offline],[t('Rotalarım','Tracks'),routes]]){
  button(grid,label,()=>{d.close();fn()})
 }
 const names=read('v5_favorites',[]);
 for(const name of names){
  const trips=rows.filter(x=>x.area===name);
  if(trips.length)node(d,'p',name+' · '+trips.length+t(' av · ',' trips · ')+trips.filter(x=>x.count>0).length+t(' verimli av',' with fish'))
 }
 settings(d)
}
function init(){
 apply();syncQuiet();
 const nearest=document.querySelector('#hp53home .hp55-nearest');if(!nearest)return;
 const host=document.createElement('div');host.className='field22 home22';nearest.after(host);
 const b=button(host,t('Saha araçları','Field tools'),hub);b.id='hub22';
 const badge=node(b,'span');badge.id='badge22';
 const panel=node(host,'details',null,'fold15');panel.id='alerts22';
 function update(){badge.textContent=navigator.onLine?t('Rota · Ölçüm  ›','GPS · Measure  ›'):t('Çevrimdışı  ›','Offline  ›');refresh();paint?.()}
 update();window.addEventListener('online',update);window.addEventListener('offline',update);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
 setInterval(()=>{if(!document.hidden)refresh()},600000)
}
function alarm(){
 const min=prefs().alarm;
 return [15,30,60,120].includes(min)?['BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT'+min+'M','DESCRIPTION:Hobidaş Pusulam','END:VALARM']:[]
}
window.HP22={alarm,settings,live,stop,refresh,feedback:()=>{if(prefs().touch)navigator.vibrate?.(28)}};
navigator.serviceWorker?.addEventListener('controllerchange',syncQuiet);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()
})();
