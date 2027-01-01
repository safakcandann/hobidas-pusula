(()=>{
'use strict';
const en=document.documentElement.lang==='en',t=(tr,english)=>en?english:tr,$=id=>document.getElementById(id);
function add(p,tag,title,cls){
 const n=document.createElement(tag);if(cls)n.className=cls;if(title!=null)n.textContent=title;p?.append(n);return n
}
function button(p,label,fn,cls='chip17'){
 const b=add(p,'button',label,cls);b.type='button';b.onclick=fn;return b
}
function fold(p,name){
 const d=add(p,'details',null,'fold15');add(d,'summary',name);return d
}
function dialog(title){
 const d=add(document.body,'dialog',null,'panel16 sheet17'),bar=add(d,'header');
 add(bar,'h2',title);button(bar,t('Kapat','Close'),()=>d.close());
 d.setAttribute('aria-label',title);d.onclose=()=>d.remove();d.showModal();
 let y;
 bar.onpointerdown=e=>{y=e.clientY;bar.setPointerCapture(e.pointerId)};
 bar.onpointerup=e=>{if(e.clientY-y>55)d.close()};
 return d
}
const array=k=>{const v=read(k,[]);return Array.isArray(v)?v:[]};
const hour=3600000,base=()=>Math.floor(Date.now()/hour)*hour;
const date=n=>new Date(n).toLocaleDateString(en?'en-GB':'tr-TR',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Istanbul'});
function info(p){
 window.HP22?.settings(p);
 const d=fold(p,t('Hakkında ve iletişim','About and contact'));
 for(const a of document.querySelectorAll('.legal17 footer a')){const row=add(d,'p');row.append(a.cloneNode(true))}
 add(d,'small','Hobidaş Pusulam · 23.1.4')
}
function locationLine(){
 const node=$('hp53gps'),row=node?.parentElement;if(!row||$('loc17'))return;
 const b=button(null,'',()=>{const open=row.classList.toggle('more17');b.setAttribute('aria-expanded',String(open))},'loc17');
 b.id='loc17';row.before(b);b.setAttribute('aria-expanded','false');
 function paint(){
  const raw=node.textContent,fix=/^(GPS|Yaklaşık konum|Son konum) · /.test(raw);
  const near=fix&&state.locationSource==='gps'?getSpotsSortedByDistance().find(s=>!s.personal&&!s.custom):null;
  const district=near?QUICK_DISTRICTS.map(a=>({...a,km:haversineKm(state.userLat,state.userLon,a.lat,a.lon)})).sort((a,b)=>a.km-b.km)[0]:null;
  const place=district&&district.km<=3?district.name+t(' çevresi',' area'):near&&near.distanceKm<=10?near.name+' · '+near.distanceKm.toFixed(1)+' km':t('Konum ayrıntıları','Location details');
  b.textContent=(fix?raw.split(' · ')[0]+' · '+place:raw.split(' · ')[0])+'  ⌄';
  row.classList.toggle('compact17',fix);b.hidden=!fix
 }
 new MutationObserver(paint).observe(node,{subtree:true,childList:true,characterData:true});paint()
}
function light(){
 const h=(new Date().getUTCHours()+3)%24;
 document.documentElement.dataset.light17=h<5||h>=20?'night':h<8?'dawn':h<17?'day':'dusk'
}
function home(box,{s,p,w,rows},day){
 const plan=box.querySelector('.section13'),actions=box.querySelector('.hp-today-actions');
 if(!actions||!rows?.length)return;
 const bar=add(null,'div',null,'primary17'),ongoing=read('v5_live',null);
 const start=button(bar,ongoing?t('Ava dön','Resume trip'):day?t('Merayı aç','Open spot'):t('Ava başla','Start trip'),()=>{
  if(!read('v5_live',null)){
   const now=rows.find(x=>HP94.parseTime(x.time)===base());
   if(!day&&HPForecast.conditions(now,s)?.hazard){HP16.opportunities(s,p.id);return}
   selectSpotById(s.id);
   if(day){hpOpen17('PUSULA');return}
   window.hpPlannedLure=box.querySelector('.hp-today-lure b')?.textContent||''
  }
  $('hp62Start')?.click()
 },'start17');
 const strip=add(null,'div',null,'strip17');
 const graded=[];
 const from=day?HP94.parseTime(w.start.slice(0,10)+'T00:00'):base();
 for(const x of rows){
  const at=HP94.parseTime(x.time),c=HPForecast.conditions(x,s);if(!Number.isFinite(at)||at<from||at>=from+24*hour)continue;
  graded.push({time:x.time,c});
  const b=button(strip,'',()=>HP16.opportunities(s,p.id,0,false,at),'slot17');
  add(b,'small',x.time.slice(11,16));add(b,'b',c?.hazard?t('Risk','Risk'):Number.isFinite(c?.n)?String(Math.round(c.n)):'—');
  if(c?.hazard)b.classList.add('danger17');
  else if(x.time>=w.start&&x.time<w.end)b.classList.add('best17')
 }
 strip.setAttribute('aria-label',t('Saatlik koşul puanı','Hourly conditions score'));
 (plan||actions).before(bar,strip);
 if(!day&&!ongoing)window.hpRC?.outlook(bar,graded,s,w);
 const full=actions.querySelector('.hoursGo16');if(full)bar.append(full);
 if(day&&!ongoing)actions.querySelector('[data-today="open"]')?.setAttribute('hidden','');
 const lead=strip.querySelector('.best17');if(lead)requestAnimationFrame(()=>{strip.scrollLeft=lead.offsetLeft-strip.offsetLeft-strip.clientWidth*.34});
 if(plan)button(plan,t('Tür uyum haritası','Species outlook map'),()=>HP16.opportunities(s,p.id,0,true,HP94.parseTime(w.start)));
 if(!day&&!ongoing&&HPForecast.conditions(rows.find(x=>HP94.parseTime(x.time)===base()),s)?.hazard){
  start.textContent=t('Şu an riskli · İncele','Risk now · Review');start.classList.add('warn17')
 }
 start.title=s.name
}
function site(p,s){
 const root=fold(p,t('Ulaşım ve kıyı notlarım','Access and shoreline notes')),key='access17_'+s.id;
 root.classList.add('access17');root.dataset.spot=s.id;const stored=read(key,{});add(root,'small',t('Kendi gözlemlerim · Sadece bu cihaz','My observations · Only on this device'));
 const fields={};
 for(const [id,label] of [['access',t('Ulaşım','Access')],['parking',t('Otopark','Parking')],['light',t('Aydınlatma','Lighting')],['ground',t('Zemin','Bottom')]]){
  const input=add(add(root,'label',label),'input');input.value=stored[id]||'';input.name=id;input.maxLength=160;fields[id]=input
 }
 const status=add(root,'small',Number.isFinite(stored.at)?date(stored.at):'');
 button(root,t('Notları kaydet','Save notes'),()=>{
  const v=Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.value.trim()]));
  const ok=write(key,Object.values(v).some(Boolean)?{...v,at:Date.now()}:null);
  status.textContent=ok?t('Kaydedildi','Saved'):t('Kaydedilemedi','Save failed');
  if(ok)for(const other of document.querySelectorAll('.access17'))if(other!==root&&other.dataset.spot===String(s.id)){
   for(const input of other.querySelectorAll('input'))input.value=v[input.name]||''
  }
 });
 if(s.fresh){
  const d=fold(p,t('Resmî baraj raporları','Official reservoir reports'));
  add(d,'small',t('Bölgesel bağlantılar. Seçili noktanın ölçümü olmayabilir.','Regional links may cover different locations.'));
  for(const [city,url] of [['İzmir · İZSU','https://izsu.gov.tr/bilgi-merkezi/barajlar/su-durumu'],['Ankara · ASKİ','https://www.aski.gov.tr/TR/Baraj.aspx']]){
   const a=add(add(d,'p'),'a',city+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
  }
 }
}
function directions(p,s,x){
 for(const [name,dir,v,color] of [[t('Rüzgâr','Wind'),Number.isFinite(x?.dir)?x.dir+180:null,x?.wind,'#ffcc81'],[t('Akıntı','Current'),x?.currentDir,s.fresh?null:x?.current,'#70e7db']]){
  if(!Number.isFinite(dir)||!Number.isFinite(v)||v<0)continue;
  const part=add(p,'span');part.style.color=color;
  if(v>.05){const arrow=add(part,'i','↑');arrow.style.transform='rotate('+dir+'deg)'}
  add(part,'span',name+' '+v.toFixed(1)+' km/h')
 }
}
function mapTools(){
 const card=$('meraMap')?.parentElement,head=$('shoreHeadingName')?.closest('.shore-heading');
 if(!card||!head)return;
 const tool=button(card,t('Yönler','Flow'),async()=>{
  if(!flow.hidden){hide();return}
  const s=spot(),id=s.id;flow.hidden=false;flow.textContent='…';tool.setAttribute('aria-pressed','true');
  const b=await fetchBundle(s).catch(()=>null);if(spot().id!==id||flow.hidden)return;
  const i=b?.w?.hourly?.time?.findIndex(v=>HP94.parseTime(v)===base());
  flow.replaceChildren();if(i>=0)directions(flow,s,hourData(b,i));
  if(!flow.childElementCount)flow.textContent=t('Veri yok','No data');
  else add(flow,'small',t('Model · Akış yönü','Model · Flow towards')+' · '+b.w.hourly.time[i].slice(11,16))
 },'flowBtn17');
 const flow=add(card,'div',null,'flow17');flow.hidden=true;
 function hide(){flow.hidden=true;tool.setAttribute('aria-pressed','false')}
 new MutationObserver(hide).observe($('shoreHeadingName'),{subtree:true,childList:true,characterData:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
 let start;
 head.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 head.addEventListener('touchend',e=>{
  if(!start)return;const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;start=null;
  if(Math.abs(dx)<60||Math.abs(dy)>30)return;
  const names=array('v5_favorites'),places=names.map(n=>SPOTS_DB.find(s=>s.name===n&&!s.personal)).filter(Boolean);
  const i=places.findIndex(a=>a.id===spot().id);
  if(places.length)selectSpotById(places[i<0?(dx<0?0:places.length-1):(i+(dx<0?1:-1)+places.length)%places.length].id)
 },{passive:true});
 const grip=document.querySelector('.grip11');
 if(grip){
  grip.setAttribute('aria-label',t('Mera özetini aç','Open spot summary'));
  grip.onclick=()=>summary(spot());
  grip.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  grip.addEventListener('touchend',e=>{if(start&&start.clientY-e.changedTouches[0].clientY>44){e.stopImmediatePropagation();summary(spot())}start=null},{capture:true,passive:true})
 }
}
async function summary(s){
 if(state.locationSource==='demo'&&!state.mapSpotChosen24){hpPanel10('forecast');return}
 const d=dialog(s.name),weather=add(d,'p',t('Koşullar yükleniyor…','Loading conditions…'));
 d.classList.add('spot221');
 button(d,t('24 saat','24 hours'),()=>{d.close();HP16.opportunities(s)});
 button(d,t('Tür uyum haritası','Species outlook map'),()=>{d.close();HP16.opportunities(s,null,0,true)});
 button(d,t('Tüm ayrıntılar','All details'),()=>{d.close();hpPanel10('forecast')});
 if(!s.personal&&!s.custom&&$('watch994'))button(d,t('Av bildirimini ayarla','Set fishing alert'),()=>{
  d.close();hpPanel10('map');const w=$('watch994');
  for(let n=w;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
  w.scrollIntoView({block:'center'})
 });
 if(typeof s.bottom==='string'&&s.bottom){
  const names={'kumsal':'sand','kayalık burun':'rocky point','taş tahkimat':'rock revetment','Boğaz kanalı':'Bosphorus channel','rıhtım':'quay','liman / mendirek':'harbour / breakwater','ada kıyısı':'island shore','taş ve kum':'rock and sand','sığ körfez':'shallow bay','kum ve çamur':'sand and mud','karışık kıyı':'mixed shore','Baraj gölü kıyısı':'reservoir shore','Göl kıyısı':'lake shore','Akarsu kıyısı':'riverbank','yavaş akarsu kenarları':'slow-moving river margins'};
  const bottom=en&&s.bottom.startsWith('Tahmini: ')?'Estimated '+s.bottom.slice(9).split(';')[0].split(', ').map(k=>names[k]||k).join(', ')+' · unverified':s.bottom;
  add(d,'p',t('Zemin · ','Bottom · ')+bottom)
 }
 add(d,'small',t('Favoriler arasında geçmek için mera adını kaydır.','Swipe the spot name to switch favourites.'));
 HP15.checklist(d,s);site(d,s);HP15.album(d,s.id);
 const b=await fetchBundle(s).catch(()=>null);if(!d.open)return;
 const i=b?.w?.hourly?.time?.findIndex(v=>HP94.parseTime(v)===base()),x=i>=0?hourData(b,i):null,c=HPForecast.conditions(x,s);
 weather.textContent=c?.hazard?t('Riskli koşullar','Hazardous conditions'):Number.isFinite(c?.n)?t('Koşul puanı · ','Conditions score · ')+c.n+'/100':t('Güncel tahmin yok','No current forecast')
}
function gallery(results){
 if(!results.parentElement||results.parentElement.querySelector('.galleryToggle17'))return;
 const toggle=button(null,'',()=>{write('gallery17',!results.classList.contains('tiles17'));paint()},'galleryToggle17 chip17');
 results.before(toggle);
 function paint(){
  const grid=read('gallery17',true);results.classList.toggle('tiles17',!!grid);
  toggle.textContent=grid?t('☰ Liste görünümü','☰ List view'):t('▦ Fotoğraf galerisi','▦ Gallery view')
 }
 paint()
}
function inventory(host,records,picture,brief){
 if(!records.length){
  if(!gear.length){
   const row=add(host,'div',null,'starter17');
   for(const [id,title] of [['rod',t('Kamış','Rod')],['reel',t('Makine','Reel')],['silicone',t('Yem','Lure')]]){
    const b=button(row,'',()=>{
     document.querySelector('.hp69-gear-nav [data-pane=add]')?.click();
     const item=[...document.querySelectorAll('.hp91-stage button')].find(n=>n.textContent.startsWith(({rod:'Kamış',reel:'Makine',silicone:'Sahte yem'})[id]));
     item?.click()
    });
    const art=window.HP91Art?.art(id);if(art)b.append(art);add(b,'span',title)
   }
  }
  return
 }
 const d=fold(host,t('Görsel takım oluştur','Build a visual setup'));d.classList.add('builder17');
 const preview=add(d,'div',null,'pair17'),choices=[];
 for(const [key,label] of [['rod',t('Kamış','Rod')],['reel',t('Makine','Reel')],['bait',t('Yem','Lure')]]){
  const pick=add(add(d,'label',label),'select');pick.add(new Option(t('Seç','Select'),''));
  for(const {g,i,c} of records)if(g.qty!==0&&(c===key||key==='bait'&&['silicone','microjig','minnow','spoon','topwater','rig'].includes(c)))pick.add(new Option(g.name,i));
  if(pick.options.length>1)pick.selectedIndex=1;
  choices.push(pick);pick.onchange=paint
 }
 const title=add(add(d,'label',t('Takım adı','Setup name')),'input');title.maxLength=80;
 const status=add(d,'small','');status.setAttribute('role','status');
 const selected=()=>choices.map(n=>n.value===''?null:records.find(x=>x.i===+n.value));
 function paint(){
  preview.replaceChildren();for(const item of selected().filter(Boolean)){
   const {g,c}=item,card=add(preview,'div');card.append(picture({...g,category:c,listedName:g.name}));add(card,'b',g.name);add(card,'small',brief(g))
  }
  status.textContent=choices.slice(0,2).some(s=>!s.value)?t('Kamış ve makine seç.','Select rod and reel.'):t('Atış sınırını toplam ağırlıkla karşılaştır.','Check total casting weight against the rod range.')
 }
 button(d,t('Takımlarıma kaydet','Save setup'),()=>{
  const [rod,reel,lure]=selected(),name=title.value.trim(),saved=array('v62_kits');
  if(!rod||!reel||!name){status.textContent=t('Kamış, makine ve ad gerekli.','Choose a rod, reel and name.');return}
  if(saved.some(k=>k?.name===name)){status.textContent=t('Bu ad kullanılıyor.','Name in use.');return}
  if(write('v62_kits',[...saved,{name,items:[rod,reel,lure].filter(Boolean).map(v=>v.g.name)}])){
   renderGear();document.querySelector('.hp69-gear-nav [data-pane=kits]')?.click()
  }else status.textContent=t('Kayıt başarısız','Save failed')
 },'primary16');d.ontoggle=()=>{if(d.open)paint()}
}
function snapshot(a,s){
 if(a.area!==s.name||state.locationSource==='demo'&&!state.mapSpotChosen24)return;
 const id=a.start,record={start:id};
 if(!s.personal&&!s.custom)record.spotId=s.id;
 write('trip17_'+id,record);
 fetchBundle(s).then(b=>{
  if(!Number.isFinite(b?.at)||Math.abs(b.at-id)>hour)return;
  const i=b.w?.hourly?.time?.findIndex(v=>HP94.parseTime(v)===Math.floor(id/hour)*hour);
  if(!(i>=0))return;
  const x=hourData(b,i);
  if(x)write('trip17_'+id,{...record,wind:x.wind,temp:x.temp,wave:s.fresh?null:x.wave,at:b.at})
 }).catch(()=>{})
}
function weatherText(a){
 const x=read('trip17_'+a.start,{});
 return [[x.temp,' °C'],[x.wind,' km/h'],[x.wave,' m']].filter(([v])=>Number.isFinite(v)).map(([v,u])=>v+u).join('  ·  ')
}
function report(a){
 const d=dialog(t('Av raporum','Trip report')),can=add(d,'canvas',null,'report17'),c=can.getContext('2d');
 can.width=1000;can.height=1100;
 const privacy=add(d,'label',null,'check15'),show=add(privacy,'input');show.type='checkbox';
 add(privacy,'span',t('Mera adını görsele ekle','Include spot name in image'));
 const msg=add(d,'p','');
 function draw(){
  const fill=c.createLinearGradient(0,0,930,1100);fill.addColorStop(0,'#0e5146');fill.addColorStop(1,'#062536');c.fillStyle=fill;c.fillRect(0,0,1000,1100);
  for(let i=0;i<11;i++){c.beginPath();c.strokeStyle='#d7c08750';c.lineWidth=2;c.moveTo(0,960+i*15);c.bezierCurveTo(400,1060+i*15,660,800+i*17,1000,949+i*15);c.stroke()}
  function line(str,y,size,gold=false,serif=false){
   c.fillStyle=gold?'#ebce92':'#f3f7ef';c.font='600 '+size+'px '+(serif?'Georgia, serif':'system-ui');c.fillText(String(str),72,y,856)
  }
  line('HOBİDAŞ    /    PUSULA',105,32,true);line(date(a.start),207,48);
  line(show.checked?a.area:t('Av günlüğüm','Fishing log'),320,68,false,true);
  line((Number(a.count)||0)+t(' balık',' fish'),500,114,true,true);
  line((+a.minutes||0)+t(' dk    ·    ',' min    ·    ')+(+a.hit||0)+t(' vuruş    ·    ',' bites    ·    ')+(+a.released||0)+t(' salım',' released'),601,37);
  if(a.lure)line(a.lure,731,44);
  if(weatherText(a))line(t('Başlangıç tahmini   ','Starting forecast   ')+weatherText(a),830,30,true);
  can.setAttribute('aria-label',date(a.start)+' · '+a.count+t(' balık',' fish'))
 }
 show.onchange=draw;draw();
 button(d,t('Görseli paylaş veya indir','Share or download'),async()=>{
  const blob=await new Promise(done=>can.toBlob(done,'image/png'));if(!blob)return;
  const file=new File([blob],'Hobidas-'+a.start+'.png',{type:blob.type});
  try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}
  const link=add(d,'a',t('PNG indir','Download PNG'));link.download=file.name;link.href=URL.createObjectURL(file);link.click();
  d.addEventListener('close',()=>URL.revokeObjectURL(link.href),{once:true});msg.textContent=t('Görsel hazır','Image ready')
 },'primary16')
}
function trips(p,history){
 const list=history.filter(x=>Number.isFinite(x?.start)&&Number.isFinite(x.minutes)&&x.minutes>=0);
 if(!list.length)return;
 const d=fold(p,t('Av performansım ve raporlar','Trip performance and reports'));
 const stats=new Map();
 for(const a of list){
  if(a.minutes<5)continue;
  const h=new Date(a.start+10800000).getUTCHours(),name=h<6?'00–06':h<12?'06–12':h<18?'12–18':'18–24';
  const r=stats.get(name)||{minutes:0,total:0,n:0};r.minutes+=a.minutes;r.total+=Number(a.count)||0;r.n++;stats.set(name,r)
 }
 add(d,'small',t('Başlangıç saati · En az 5 dakika süren avlar, sıfır sonuçlar dahil.','Start time · Trips of at least 5 minutes including blanks.'));
 for(const [name,x] of [...stats].sort())add(d,'p',name+' · '+x.n+t(' av · ',' trips · ')+(x.total*60/x.minutes).toFixed(2)+t(' balık/saat',' fish/hour'));
 for(const a of list.slice(-20).reverse())button(d,date(a.start)+' · '+a.area,()=>report(a))
}
function cover(p,id){
 const head=p.querySelector('.pub-profile');if(!head)return;
 const key='cover17_'+id,img=add(null,'img',null,'cover17'),label=add(null,'label',t('Kapak seç · Bu cihaz','Choose cover · This device'),'chip17');
 const file=add(label,'input');file.type='file';file.accept='image/jpeg,image/png,image/webp';file.hidden=true;
 const stored=read(key,'');img.alt='';img.hidden=true;
 if(typeof stored==='string'&&stored.startsWith('data:image/jpeg;base64,')){img.src=stored;img.hidden=false}
 head.before(img);head.after(label);
 const remove=button(null,t('Kaldır','Remove'),()=>{if(write(key,null)){img.removeAttribute('src');img.hidden=remove.hidden=true}});
 label.after(remove);remove.hidden=img.hidden;window.HP222?.cover(img,remove,key);
 file.onchange=async()=>{
  if(!file.files[0])return;
  try{
   const blob=await hpThumbnail15(file.files[0]),reader=new FileReader();
   reader.onload=()=>{if(!label.isConnected)return;if(write(key,reader.result)){img.src=reader.result;img.hidden=remove.hidden=false}else alert(t('Cihazda yer yok','Storage full'))};
   reader.readAsDataURL(blob)
  }catch{alert(t('12 MB altında JPEG, PNG veya WebP seç.','Select a JPEG, PNG or WebP under 12 MB.'))}
 }
}
function init(){
 light();locationLine();mapTools();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)light()});
 const footer=document.querySelector('body>footer');
 if(footer){const d=fold(null,t('Koşullar, iletişim ve gizlilik','Conditions, contact and privacy'));footer.before(d);d.classList.add('legal17');d.append(footer)}
}
window.HP17={home,site,inventory,gallery,cover,info,report,trips,snapshot};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()
})();
