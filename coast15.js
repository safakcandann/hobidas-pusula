(()=>{
'use strict';
const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
function node(p,tag,text,cls){
 const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;p?.append(n);return n
}
function action(p,text,fn,cls){
 const n=node(p,'button',text,cls);n.type='button';n.onclick=fn;return n
}
function fold(parent,title){
 const d=node(parent,'details',null,'fold15');node(d,'summary',title);return d
}
function sheet(label){
 const d=node(document.body,'dialog',null,'sheet15');d.setAttribute('aria-label',label);
 const header=node(d,'header');node(header,'h2',label);action(header,t('Kapat','Close'),()=>d.close());
 d.onclose=()=>d.remove();d.showModal();return d
}
const stamp=n=>new Date(n).toLocaleString(en?'en-GB':'tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'});
const keyFor=s=>'offline15_'+s.id;
function remember(s,b){
 if(!s.id||s.personal||s.custom||s.id==='custom_spot'||!b.w)return;
 const i=currentIndex(b);if(i<0)return;
 const rows=[];
 for(let k=i;k<i+24;k++){
  const x=hourData(b,k);if(!x)break;
  rows.push([x.time,x.wind,x.wave,!!HPForecast.conditions(x,s)?.hazard])
 }
 if(!rows.some(x=>Number.isFinite(x[1])))return;
 try{
  const prefix='hp4_offline15_',keys=Object.keys(localStorage).filter(x=>x.startsWith(prefix)&&x!==prefix+keyFor(s));
  keys.sort((a,b)=>(JSON.parse(localStorage[b])?.at||0)-(JSON.parse(localStorage[a])?.at||0));
  for(const k of keys.slice(9))localStorage.removeItem(k);
  localStorage.setItem('hp4_'+keyFor(s),JSON.stringify({at:b.at,lat:s.lat,lon:s.lon,fresh:!!s.fresh,rows}));window.HP22?.refresh()
 }catch{}
}
function offline(p,s){
 const v=read(keyFor(s),null);
 if(!v||v.lat!==s.lat||v.lon!==s.lon||v.fresh!==!!s.fresh||!Array.isArray(v.rows)||!Number.isFinite(v.at)||Date.now()<v.at||Date.now()-v.at>86400000)return;
 const d=fold(p,t('Son indirilen tahmin','Saved forecast'));
 node(d,'p',stamp(v.at)+t(' · Kayıtlı model, güncel gözlem değil.',' · Saved model, not a live observation.'));
 for(const [time,wind,wave,hazard] of v.rows){
  const line=node(d,'div',null,'row15');
  node(line,'span',time.slice(5).replace('T',' '));
  node(line,'strong',(hazard?'⚠ ':'')+(Number.isFinite(wind)?wind+' km/h':'—')+(s.fresh?'':Number.isFinite(wave)?' · '+wave+' m':' · —'))
 }
 return d
}
window.hpSavedForecasts=parent=>{
 const list=SPOTS_DB.filter(s=>s.id&&!s.personal&&!s.custom&&s.id!=='custom_spot'&&
  localStorage.getItem('hp4_'+keyFor(s))).map(s=>({s,v:read(keyFor(s),null)}))
  .filter(({v})=>Number.isFinite(v?.at)).sort((a,b)=>b.v.at-a.v.at);
 const dest=node(parent,'section');
 for(const {s} of list){
  const row=offline(dest,s);
  if(row)row.querySelector('summary').textContent=s.name
 }
 if(!dest.childElementCount)node(dest,'small',t('Son 24 saatte kaydedilmiş mera tahmini yok.','No forecasts saved in the last 24 hours.'))
};
function favoriteNames(){const a=read('v5_favorites',[]);return Array.isArray(a)?a:[]}
function favorites(){
 const d=sheet(t('Favori meralar','Favourite spots'));
 function draw(){
  d.querySelector('section')?.remove();const list=node(d,'section'),names=favoriteNames(),s=state.selectedSpot;
  if(s&&SPOTS_DB.some(x=>x.id===s.id)&&!s.personal&&(state.mapSpotChosen24||state.locationSource!=='demo')){
   const has=names.includes(s.name);
   action(list,(has?'− ':'＋ ')+s.name,()=>{if(write('v5_favorites',has?names.filter(v=>v!==s.name):[s.name,...names])){window.redraw994?.();draw()}},'main15')
  }
  for(const x of SPOTS_DB.filter(p=>!p.personal&&names.includes(p.name))){
   const row=node(list,'div',null,'row15');
   action(row,x.name,()=>{d.close();selectSpotById(x.id);hpPanel10('map')});
   action(row,t('Çıkar','Remove'),()=>{if(write('v5_favorites',names.filter(v=>v!==x.name))){window.redraw994?.();draw()}})
  }
  if(!list.querySelector('.row15'))node(list,'p',t('Bir katalog merası seçip buradan ekle. Kendi noktaların Meralarım’da.','Select a catalogue spot to add it. Private places are in My spots.'))
 }
 draw()
}
function checklist(d,s){
 const wrap=fold(d,t('Hazırlık listem','Packing list')),key='pack15_'+s.id;
 const today=localNow().slice(0,10),saved=read(key,{}),marks=new Set(saved?.date===today&&Array.isArray(saved.items)?saved.items:[]);
 const items=[['rod',t('Kamış','Rod')],['reel',t('Makine','Reel')],['line',t('Misina','Line')],['lure',t('Yem','Bait')],['net',t('Kepçe','Landing net')],['light',t('Kafa lambası','Headlamp')],s.fresh?['access',t('Kıyı erişimini kontrol ettim','Checked shore access')]:['surf',t('Dalga ve kıyı koşullarını kontrol ettim','Checked waves and shoreline')]];
 const update=()=>wrap.firstChild.textContent=t('Hazırlık','Packing')+' · '+items.filter(([k])=>marks.has(k)).length+'/'+items.length;
 for(const [id,title] of items){
  const label=node(wrap,'label',null,'check15'),box=node(label,'input');box.type='checkbox';box.checked=marks.has(id);
  node(label,'span',title);const g=gear.find(x=>(x.type===id||x.category===id)&&x.qty!==0);
  if(g)node(label,'small',g.name);
  box.onchange=()=>{if(box.checked)marks.add(id);else marks.delete(id);write(key,{date:today,items:[...marks]});update()}
 }
 update()
}
function live(b,a){
 const head=b.querySelector('.hp62-live-head'),s=spot();
 if(!head)return;
 const now=node(head,'time'),condition=node(head,'p');
 let bundle=data,requested=0;
 function tick(){
  if(!head.isConnected){clearInterval(timer);return}
  if(document.hidden)return;
  now.textContent=localNow().slice(11,16);
  const k=[s.lat,s.lon,!!s.fresh,['hp6_sakaryanehri','tr99_8'].includes(s.id)].join(',');
  const matches=a.area===s.name&&spot().id===s.id;
  if(matches&&Date.now()-requested>600000&&head.getClientRects().length){
   requested=Date.now();
   fetchBundle(s).then(v=>{if(v?.w&&head.isConnected){bundle=v;tick()}}).catch(()=>{})
  }
  const x=matches&&bundle?.spotKey===k&&Date.now()-bundle.at<3600000?hourData(bundle,currentIndex(bundle)):null;
  const c=HPForecast.conditions(x,s);
  condition.textContent=c?.hazard?t('Riskli koşullar · Avı ertele','Unsafe conditions · Postpone your trip'):Number.isFinite(c?.n)?t('Rüzgâr ','Wind ')+x.wind+' km/h'+(s.fresh?'':' · '+x.wave+' m')+' · '+stamp(bundle.at):t('Güncel tahmin yok','No recent forecast')
 }
 const timer=setInterval(tick,15000);tick();
 if(a.area===s.name)checklist(head,s)
}
function monthly(entries,month){
 const rows=entries.filter(e=>String(e.dateTime).slice(0,7)===month),totals=new Map();
 let n=0,wins=0,record=null;
 for(const e of rows){
  const c=Number(e.count)||0;n+=c;if(c>0)wins++;
  if(c>0&&(!record||+record.count<c))record=e;
  for(const k of ['spot','lure'])if(c>0&&e[k])totals.set(k+'|'+e[k],(totals.get(k+'|'+e[k])||0)+c)
 }
 const best=k=>[...totals].filter(([key])=>key.startsWith(k+'|')).sort((a,b)=>b[1]-a[1])[0]?.[0].slice(k.length+1)||'—';
 return {rows,n,wins,record,spot:best('spot'),lure:best('lure')}
}
function journal(){
 const root=document.getElementById('journalView'),entries=state.journalEntries;if(!root)return;
 root.classList.toggle('empty15',!entries.length);
 let panel=root.querySelector('.journal15');
 if(!panel)panel=node(root,'section',null,'journal15');
 const month=panel.dataset.month||localNow().slice(0,7);
 panel.replaceChildren();
 const top=node(panel,'div',null,'row15');node(top,'h2',t('Av günlüğüm','Trip diary'));
 action(top,t('＋ Av kaydet','＋ Log trip'),()=>{toggleJournalForm(true);document.getElementById('journalFormWrapper').scrollIntoView({block:'start'})},'main15');
 if(!entries.length){node(panel,'p',t('İlk avını ekle. Fotoğrafların ve aylık raporun burada görünecek.','Log your first trip to see your photos and monthly report.'));return}
 const picker=node(panel,'div',null,'row15');
 function move(n){
  const dt=new Date(month+'-01T12:00:00Z');dt.setUTCMonth(dt.getUTCMonth()+n);panel.dataset.month=dt.toISOString().slice(0,7);journal()
 }
 action(picker,'‹',()=>move(-1)).setAttribute('aria-label',t('Önceki ay','Previous month'));
 node(picker,'b',new Date(month+'-01T12:00:00Z').toLocaleDateString(en?'en-GB':'tr-TR',{month:'long',year:'numeric'}));
 const next=action(picker,'›',()=>move(1));next.setAttribute('aria-label',t('Sonraki ay','Next month'));next.disabled=month>=localNow().slice(0,7);
 const m=monthly(entries,month);
 node(panel,'p',m.rows.length+t(' av · ',' trips · ')+m.n+t(' balık',' fish')+(m.rows.length?' · '+Math.round(100*m.wins/m.rows.length)+t('% başarılı','% successful'):''));
 const cal=node(panel,'div',null,'cal15'),out=node(panel,'section');
 for(const label of (en?'Mo Tu We Th Fr Sa Su':'Pt Sa Ça Pe Cu Ct Pa').split(' '))node(cal,'small',label);
 const start=new Date(month+'-01T12:00:00Z'),last=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
 function show(rows){
  out.replaceChildren();
  for(const r of rows){
   const item=action(out,'',()=>editJournalEntry(r.id),'entry15');
   if(/^data:image\/(?:jpeg|png|webp);base64,/.test(r.photo)){const img=node(item,'img');img.src=r.photo;img.alt=r.species;img.loading='lazy'}
   node(item,'span',r.dateTime.slice(8,10)+' · '+r.spot+' · '+r.species+' × '+r.count)
  }
 }
 for(let i=1;i<=last;i++){
  const rows=m.rows.filter(r=>Number(r.dateTime.slice(8,10))===i);
  const cell=rows.length?action(cal,i,()=>{for(const b of cal.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===cell));show(rows)}):node(cal,'span',i);
  if(i===1)cell.style.gridColumn=String((start.getUTCDay()+6)%7+1)
 }
 if(m.record){
  const report=fold(panel,t('Aylık rekor ve favoriler','Monthly highlights'));
  node(report,'p',t('Tek avda en çok balık · ','Best single trip · ')+m.record.count+' · '+m.record.spot);
  node(report,'p',t('Toplam balık sayısına göre mera ve yem','Top spot and lure by catch count')+' · '+m.spot+' / '+m.lure)
 }
 if(m.rows.length)action(panel,t('Ayın tüm kayıtları','All monthly trips'),()=>{cal.querySelectorAll('button').forEach(b=>b.removeAttribute('aria-pressed'));show(m.rows)});
 show(m.rows.slice(0,3));window.HP16?.badges(panel)
}
// Venue photos and catalogue thumbnails share the device-only image store.
function images(mode,work){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('hp12-gear',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('thumbs');
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('thumbs',mode);
   tx.onabort=()=>reject(tx.error);tx.oncomplete=()=>resolve();db.close();
   try{work(tx.objectStore('thumbs'))}catch(err){tx.abort();reject(err)}
  }
 })
}
async function photos(prefix=''){
 const out=[];
 await images('readonly',store=>{
  const req=store.openCursor();
  req.onsuccess=()=>{const c=req.result;if(!c)return;if(String(c.key).startsWith(prefix))out.push([c.key,c.value]);c.continue()}
 });return out
}
async function savePhoto(id,file){
 const blob=await window.hpThumbnail15(file);
 await images('readwrite',s=>s.add(blob,'spot15/'+id+'/'+crypto.randomUUID()))
}
function album(d,id){
 const prefix='spot15/'+id+'/',box=fold(d,t('Mera albümüm','My spot album')),grid=node(box,'div',null,'album15');
 const label=node(box,'label',t('Fotoğraf ekle · yalnız cihazda','Add photo · device only'));
 const input=node(label,'input');input.type='file';input.accept='image/jpeg,image/png,image/webp';
 const feedback=node(box,'small',t('Önizlemeler saklanır. Orijinalleri telefonunda tut.','Thumbnails only. Keep originals on your phone.'));
 async function refresh(){
  const list=await photos(prefix);grid.replaceChildren();
  for(const [k,blob] of list){
   const wrap=node(grid,'div'),img=node(wrap,'img'),url=URL.createObjectURL(blob);
   img.alt=t('Mera fotoğrafım','My spot photo');img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url;
   action(wrap,t('Kaldır','Remove'),async()=>{
    if(!confirm(t('Bu fotoğraf silinsin mi?','Delete this photo?')))return;
    try{await images('readwrite',s=>s.delete(k));await refresh()}catch{failed()}
   })
  }
 }
 function failed(){feedback.textContent=t('Fotoğraf veya depolama hatası. En fazla 12 MB.','Image or storage error. 12 MB maximum.')}
 box.ontoggle=()=>{if(box.open)refresh().catch(failed)};
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  try{
   await savePhoto(id,file);await refresh()
  }catch{failed()}finally{input.value=''}
 }
}
function encode(blob){
 return new Promise((resolve,reject)=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.onerror=()=>reject(f.error);f.readAsDataURL(blob)})
}
function backup(p){
 node(p,'small',t('Cihaz yedeğinde saha notları, değerlendirmeler, kıyı ölçümleri, barkod ve fiyatlar bulunur. Fotoğrafları ayrıca indir.','Device backup includes field notes, reviews, measurements, barcodes and prices. Download images separately.'));
 const d=fold(p,t('Fotoğraf arşivi','Photo archive'));
 node(d,'p',t('Mera ve ekipman önizlemeleri için ayrı dosya. Buluta eklemek için ayrıca seçmelisin. Geri yükleme mevcut görselleri korur.','Separate file for spot and gear thumbnails. Cloud upload requires a separate selection. Import keeps existing images.'));
 const out=node(d,'p');out.setAttribute('role','status');
 action(d,t('Arşivi indir','Download archive'),async()=>{
  try{
   const rows=await photos();if(!rows.length){out.textContent=t('Fotoğraf yok.','No photos.');return}
   let bytes=0,part=1,data=[];
   function emit(){
    const a=node(d,'a',t('Fotoğraflar · ','Photos · ')+part);
    a.download='hobidas-photos-'+(part++)+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'hobidas-images-v1',data})],{type:'application/json'}));
    a.className='download15';a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},180000);data=[];bytes=0
   }
   for(const [k,v] of rows){
    const url=await encode(v);if(bytes+url.length>12000000)emit();data.push([k,url]);bytes+=url.length
   }
   if(data.length)emit();out.textContent=rows.length+t(' görsel · ',' images · ')+(part-1)+t(' dosya. Tüm parçaları sakla.',' files. Keep all parts.')
  }catch{out.textContent=t('Arşiv hazırlanamadı.','Export failed.')}
 });
 const input=node(node(d,'label',t('Arşivden ekle','Import archive')),'input');input.type='file';input.accept='.json';
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  try{
   if(file.size>20000000)throw Error();
   const parsed=JSON.parse(await file.text());
   if(parsed.format!=='hobidas-images-v1'||!Array.isArray(parsed.data)||parsed.data.length>4000)throw Error();
   const rows=new Map();
   for(const [k,url] of parsed.data){
    if(typeof k!=='string'||k.length>4096||!/^\[|^spot15\/[\w-]{1,120}\/[a-z0-9-]+$/.test(k)||typeof url!=='string'||!url.startsWith('data:image/jpeg;base64,'))throw Error();
    const blob=new Blob([Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/jpeg'});
    const img=await createImageBitmap(blob);img.close();rows.set(k,blob)
   }
   if(!confirm(t('Eksik fotoğraflar eklensin mi?','Add missing photos?')))return;
   let count=0;
   await images('readwrite',s=>{for(const [k,v] of rows){const req=s.getKey(k);req.onsuccess=()=>{if(req.result===undefined){s.add(v,k);count++}}}});
   out.textContent=t('Eklendi · ','Added · ')+count
  }catch{out.textContent=t('Arşiv okunamadı veya yer yetersiz.','Invalid archive or storage full.')}finally{input.value=''}
 }
}
function barcodeValid(v){
 if(!/^(?:\d{8}|\d{12,14})$/.test(v))return false;
 return [...v].reverse().reduce((n,x,i)=>n+Number(x)*(i%2?3:1),0)%10===0
}
function finder(parent,indexed,renderCard,normal,pick,title){
 const wrap=node(null,'div',null,'findGear15');parent.firstChild.after(wrap);
 const search=node(wrap,'input');search.type='search';search.placeholder=t('Tüm ürünlerde ara','Search all gear');search.setAttribute('aria-label',search.placeholder);
 const barcode=fold(wrap,t('Barkodla bul','Find by barcode'));
 const input=node(barcode,'input');input.inputMode='numeric';input.placeholder='EAN / UPC / GTIN';input.setAttribute('aria-label','EAN / UPC / GTIN');
 const note=node(barcode,'small'),hits=node(wrap,'div',null,'hp91-results');
 let pending='';
 function lookup(){
  pending='';hits.replaceChildren();const code=input.value.trim();
  if(!barcodeValid(code)){note.textContent=t('Barkodu kontrol et.','Check the barcode.');return}
  const linked=read('ean15_'+code,''),item=indexed.find(x=>x.key===linked);
  if(item){
   note.textContent=t('Cihazdaki eşleşme','Device match');hits.append(renderCard(item));
   action(hits,t('Eşleşmeyi kaldır','Unlink'),()=>{write('ean15_'+code,null);lookup()})
  }else{
   pending=code;note.textContent=t('Ürünü adıyla ara ve etiketi doğrulayıp eşleştir.','Search by name and verify the label before linking.');search.focus();show()
  }
 }
 function show(){
  hits.replaceChildren();const q=normal(search.value).split(' ').filter(Boolean);if(!q.length)return;
  const matches=indexed.filter(x=>q.every(k=>x.text.includes(k)));
  if(!matches.length)node(hits,'small',t('Eşleşme yok.','No matches.'));
  for(const x of matches.slice(0,12)){
   hits.append(renderCard(x));
   if(pending)action(hits,t('Barkodu eşleştir','Link barcode'),()=>{
    if(pending!==input.value.trim()||!barcodeValid(pending))return;
    if(confirm(pending+' · '+title(x.p)+' '+(x.p.spec||'')+'?')&&write('ean15_'+pending,x.key)){pending='';pick(x.p)}
   })
  }
 }
 input.oninput=()=>{pending='';note.textContent='';hits.replaceChildren()};
 search.oninput=show;action(barcode,t('Bul','Find'),lookup);
 for(const f of [search,input])f.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();f===input?lookup():show()}};
 if(window.hpDevice03){
  const scan=action(barcode,t('Kamerayla tara','Scan with camera'),async()=>{
   scan.disabled=true;
   try{
    const code=await window.hpDevice03.scan();
    if(!scan.isConnected||!code)return;
    if(!barcodeValid(code)){note.textContent=t('Geçerli ürün barkodu bulunamadı.','No valid product barcode.');return}
    input.value=code;window.HP22?.feedback();lookup()
   }catch{note.textContent=t('Tarama tamamlanmadı. Elle girebilirsin.','Scan incomplete. Enter the code manually.')}
   finally{scan.disabled=false}
  });scan.id='scan03'
 }else if(window.BarcodeDetector){
  const photo=node(node(barcode,'label',t('Etiketi tara','Scan label')),'input');photo.type='file';photo.accept='image/*';photo.setAttribute('capture','environment');
  photo.onchange=async()=>{
   const file=photo.files[0];if(!file)return;
   let bitmap;
   try{
    bitmap=await createImageBitmap(file);
    const values=(await new BarcodeDetector().detect(bitmap)).filter(v=>barcodeValid(v.rawValue));
    if(values.length!==1)throw Error();
    input.value=values[0].rawValue;lookup()
   }catch{note.textContent=t('Kod okunamadı. Elle gir.','Scan failed. Enter manually.')}finally{bitmap?.close();photo.value=''}
  }
 }
}
function quantity(p,g,i,refresh){
 const row=node(p,'div',null,'row15');
 function change(n){
  if(gear[i]!==g)return;
  const qty=(g.qty??1)+n;if(!Number.isSafeInteger(qty)||qty<0)return;
  const copy=gear.slice();copy[i]={...g,qty};
  if(write('gear',copy)){gear=copy;refresh()}
 }
 const minus=action(row,'−',()=>change(-1));minus.disabled=g.qty===0;minus.setAttribute('aria-label',t('Bir azalt','Remove one'));
 node(row,'b',g.qty===0?t('Tükendi','Out of stock'):String(g.qty??1));
 action(row,'＋',()=>change(1)).setAttribute('aria-label',t('Bir artır','Add one'))
}
window.HP15={images,photos,encode,album,savePhoto,backup,live,journal,checklist,offline,remember,finder,quantity,monthly,barcodeValid};
const heading=document.querySelector('.shore-heading');
if(heading){const b=action(heading,'☆',favorites,'fav15');b.setAttribute('aria-label',t('Favori meralar','Favourite spots'))}
document.getElementById('regionFilter')?.add(new Option(t('Kişisel kıyılar','Private coasts'),'MINE15'));
window.addEventListener('load',()=>{
 const shops=document.getElementById('hp8shops'),tools=document.getElementById('mapTools14');
 if(shops&&tools)tools.append(shops)
});
})();
