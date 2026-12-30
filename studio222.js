(()=>{
'use strict';
const t=(a,b)=>document.documentElement.lang==='en'?b:a;
function add(p,tag,text,cls){
 const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;p.append(n);return n
}
function btn(p,title,fn){const b=add(p,'button',title,'chip17');b.type='button';b.onclick=fn;return b}
const token=/@\[([^\[\]\r\n]{1,60})\]\(([\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12})\)/gi;
function mentions(input,pick){
 const tags=new Map();
 function bind(name,id){
  let label='@'+name.replace(/\s+/g,'_'),i=1;
  while(tags.has(label)&&tags.get(label).id!==id)label='@'+name.replace(/\s+/g,'_')+'_'+(++i);
  tags.set(label,{id,name});return label
 }
 input.value=input.value.replace(token,(_,name,id)=>bind(name,id));
 const wrap=document.createElement('div');wrap.className='tags222';input.parentElement.after(wrap);
 function choose(start,end){
  pick((name,id)=>{
   const label=bind(name,id);
   input.setRangeText((start&&!/\s/.test(input.value[start-1])?' ':'')+label+' ',start,end,'end');
   input.focus();input.dispatchEvent(new Event('input',{bubbles:true}))
  },input.value.slice(start+1,end))
 }
 btn(wrap,t('@ Kişi etiketle','@ Tag someone'),()=>choose(input.selectionStart,input.selectionEnd));
 input.addEventListener('input',()=>{
  const end=input.selectionStart;
  if(input.value[end-1]==='@'&&(end===1||/\s/.test(input.value[end-2])))choose(end-1,end)
 });
 input.form.addEventListener('reset',()=>tags.clear());
 input.form.encode222=str=>str.replace(/(^|\s)@([\p{L}\p{N}\p{M}_-]+)/gu,(m,space,key)=>{
  const p=tags.get('@'+key);return p?space+'@['+p.name+']('+p.id+')':m
 })
}
function links(p,str,open){
 let i=0;p.replaceChildren();
 for(const m of str.matchAll(token)){
  p.append(str.slice(i,m.index));const b=btn(p,'@'+m[1],()=>open(m[2]));b.className='mention222';i=m.index+m[0].length
 }
 p.append(str.slice(i))
}
function editor(f,x,{choose,pick,compress,photoOk,place,catchText}){
 const file=f.elements[0],submit=f.querySelector('.pub-primary'),pane=add(f,'section',null,'studio222');
 const dialog=f.closest('dialog'),[galleryLabel,areaLabel,whoLabel,privacy,card]=f.children;
 dialog.classList.add('compose223');
 const holder=add(f,'div',null,'source223'),camera=add(galleryLabel,'input');
 camera.type='file';camera.accept='image/*';camera.setAttribute('capture','environment');
 galleryLabel.hidden=true;file.required=false;
 const icons={
  camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  image:'M3 3h18v18H3z M3 17l6-6 5 5 3-3 4 4 M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  sticker:'M5 3h14q2 0 2 2v9l-7 7H5q-2 0-2-2V5q0-2 2-2 M14 21v-5q0-2 2-2h5 M8 9h.1 M15 9h.1 M8 13q2 2 4 1',
  adjust:'M4 7h5m4 0h7M4 17h10m4 0h2 M9 5v4h4V5z M14 15v4h4v-4z',
  back:'M15 5l-7 7 7 7',close:'M6 6l12 12M6 18L18 6',next:'M4 12h16m-6-6 6 6-6 6'
 };
 function icon(parent,key,title,run,show=false){
  const b=btn(parent,'',run);b.setAttribute('aria-label',title);b.title=title;
  b.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
  if(show)add(b,'span',title);return b
 }
 function leave(){if(!image||confirm(t('Düzenlemeler silinsin mi?','Discard edits?')))dialog.close()}
 icon(holder,'close',t('Kapat','Close'),leave).classList.add('exit223');
 const intro=add(holder,'div',null,'intro223');
 add(intro,'small','HOBİDAŞ  /  PUSULA');
 add(intro,'h2',t('Hikâyen','Your story'));
 const shutter=icon(holder,'camera',t('Fotoğraf çek','Take photo'),()=>pick03(camera));
 shutter.classList.add('shutter223');
 const bottom=add(holder,'div',null,'sourceActions223');
 const hint=add(bottom,'p',t('Fotoğraf çek veya galeriden seç','Take a photo or pick from your gallery'));
 hint.setAttribute('role','status');
 icon(bottom,'image',t('Galeriden seç','Choose from gallery'),()=>pick03(file),true);
 const sheet=add(f,'section',null,'share223');
 const back=icon(sheet,'back',t('Düzenle','Edit'),()=>{sheet.hidden=true;pane.hidden=false;draw() },true);
 const preview=add(sheet,'img');preview.alt=t('Hikâye önizlemesi','Story preview');
 const options=add(sheet,'details');add(options,'summary',t('Bölge ve bilgi kartı','Area and info card'));
 options.append(areaLabel,card);sheet.append(whoLabel,options,privacy,submit);
 sheet.hidden=pane.hidden=submit.disabled=true;
 f.addEventListener('submit',e=>{if(sheet.hidden||submit.disabled||e.submitter!==submit){e.stopImmediatePropagation();e.preventDefault()}});
 const top=add(pane,'div',null,'top223');
 icon(top,'close',t('Kapat','Close'),leave);
 const rail=add(top,'div',null,'icons223');
 btn(rail,'Aa',()=>{select(null);panel('text');edit.focus()}).ariaLabel=t('Yazı ekle','Add text');
 icon(rail,'sticker',t('Etiketler','Stickers'),()=>panel('stickers')).classList.add('stickers223');
 icon(rail,'adjust',t('Fotoğraf ayarları','Photo adjustments'),()=>panel('adjust')).classList.add('adjust223');
 const stage=add(pane,'div',null,'stage223');
  const canvas=add(stage,'canvas'),W=canvas.width=720,H=canvas.height=1280,c=canvas.getContext('2d');
 canvas.setAttribute('aria-label',t('Fotoğraf üzerindeki etiketleri sürükle','Drag stickers on the photo'));
 const foot=add(pane,'div',null,'foot223');
 icon(foot,'image',t('Fotoğraf değiştir','Replace photo'),()=>pick03(file));
 const note=add(foot,'small',t('İki parmakla yakınlaştır','Pinch to zoom'));
 const next=icon(foot,'next',t('İleri','Next'),()=>{
  try{if(!row.hidden)writeText();panel('');preview.src=render();pane.hidden=true;sheet.hidden=false;back.focus({preventScroll:true})}catch(e){alert(e.message)}
 },true);next.classList.add('next223');
 const tools=add(pane,'div',null,'rail222'),row=add(pane,'div',null,'rail222'),edit=add(row,'input');
 edit.placeholder=t('Fotoğrafa yaz…','Write on photo…');edit.maxLength=100;edit.setAttribute('aria-label',edit.placeholder);
 let image,layers=[],active,angle=0,fit=false,tone=0,seq=0,drag,history=[],zoom=1,dx=0,dy=0;
 const palettes=[['#081c28ec','#fff'],['#fff7de','#152d2c'],['#83ffd3','#072320'],['#ffb093','#401622']];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function save(){history.push(JSON.stringify({layers,angle,fit,zoom,dx,dy,tone,light:light.value}));if(history.length>24)history.shift()}
 function select(l){active=l;edit.value=l?.type==='text'?l.text:'';size.value=l?.size||40;panel(l?'layer':'');draw()}
 function put(text,type='text'){
  if(!text||layers.length>=12){note.textContent=t('En fazla 12 etiket','Up to 12 stickers');return}
  save();const l={text,type,x:W/2,y:170+layers.length*83,size:40,color:layers.length%4};layers.push(l);select(l)
 }
 function writeText(){const s=edit.value.trim();if(!s)return;
  if(active?.type==='text'){save();active.text=s;panel('layer');draw()}else put(s)}
 btn(row,t('Uygula','Apply'),writeText);
 edit.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();writeText()}};

 btn(tools,'@',()=>pick(name=>put('@'+name,'person'))).ariaLabel=t('Kişi etiketle','Tag someone');
 btn(tools,t('⌖ Mera','⌖ Spot'),()=>choose(p=>put('⌖ '+p.name,'place')));
 if(place&&x&&[x.wind,x.temp].every(Number.isFinite)&&Math.abs(Date.now()-HP94.parseTime(x.time))<3600000)
  btn(tools,t('Hava','Weather'),()=>put(t('Tahmin ','Forecast ')+place+' · '+x.time.slice(11,16)+' · '+Math.round(x.temp)+'°C · '+Math.round(x.wind)+' km/h','weather'));
 if(catchText)btn(tools,t('Son av','Catch'),()=>put(catchText,'catch'));
 btn(tools,t('Saat','Time'),()=>put(new Date().toTimeString().slice(0,5),'time'));
 for(const icon of ['🎣','🐟','🌊','🔥'])btn(tools,icon,()=>put(icon,'icon'));
 const bar=add(pane,'div',null,'rail222');
 function slider(p,title,min,max,v){const i=add(p,'input');i.type='range';i.min=min;i.max=max;i.value=v;i.setAttribute('aria-label',title);i.onpointerdown=save;return i}
 const size=slider(bar,t('Boyut','Size'),24,84,40);
 size.oninput=()=>{if(active){active.size=+size.value;draw()}};
 btn(bar,t('Renk','Colour'),()=>{if(active){save();active.color=(active.color+1)%4;draw()}});
 btn(bar,t('Taşı','Move'),()=>{if(active){save();active.y=active.y>900?180:active.y+350;draw()}});
 btn(bar,t('Sil','Delete'),()=>{if(active){save();layers=layers.filter(l=>l!==active);select(null)}});
 const undo=btn(rail,'↶',()=>{if(history.length){const a=JSON.parse(history.pop());({layers,angle,fit,zoom,dx,dy,tone}=a);light.value=a.light;select(null)}});undo.ariaLabel=t('Geri al','Undo');
 const fx=add(pane,'div',null,'rail222');
 btn(fx,t('Döndür','Rotate'),()=>{save();angle=(angle+1)%4;reset()});
 btn(fx,t('Sığdır / Doldur','Fit / Fill'),()=>{save();fit=!fit;reset()});
 const filter=btn(fx,t('Doğal','Natural'),()=>{save();tone=(tone+1)%3;draw()});
 add(fx,'small','☀');const light=slider(fx,t('Işık','Light'),-40,40,0);light.oninput=()=>draw();
 const pencil=btn(bar,'Aa',()=>{panel('text');edit.focus()});
 const dock=add(pane,'div',null,'dock223');
 const dockTop=add(dock,'div',null,'dockTop223'),title=add(dockTop,'strong');
 icon(dockTop,'close',t('Kapat','Close'),()=>{if(!row.hidden)edit.value=active?.type==='text'?active.text:'';panel('')});
 dock.append(row,tools,fx,bar);
 function panel(mode){
  const labels={text:t('Yazı','Text'),stickers:t('Etiketler','Stickers'),adjust:t('Fotoğraf','Photo'),layer:t('Etiketi düzenle','Edit sticker')};
  title.textContent=labels[mode]||'';dock.hidden=!mode;row.hidden=mode!=='text';tools.hidden=mode!=='stickers';fx.hidden=mode!=='adjust';bar.hidden=mode!=='layer';pencil.hidden=active?.type!=='text';
  if(mode==='text')edit.value=active?.type==='text'?active.text:''
 }
 function reset(){dx=dy=0;zoom=1;draw()}
 const scale=slider(fx,t('Yakınlaştır','Zoom'),100,400,100);scale.oninput=()=>{zoom=+scale.value/100;draw()};
 scale.before(document.createTextNode('⊕'));
 btn(fx,t('Sıfırla','Reset'),()=>{save();fit=false;tone=angle=0;light.value=0;reset()});
 function draw(clean=false){
  if(!image)return;
  filter.textContent=[t('Doğal','Natural'),t('Gün batımı','Sunset'),t('Okyanus','Ocean')][tone];
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#173e4d');bg.addColorStop(1,'#050d19');c.fillStyle=bg;c.fillRect(0,0,W,H);
  scale.value=zoom*100;
  const w=image.width,h=image.height,k=zoom*(fit?Math.min:Math.max)((angle%2?H:W)/w,(angle%2?W:H)/h);
  const mx=Math.abs((angle%2?h:w)*k-W)/2,my=Math.abs((angle%2?w:h)*k-H)/2;
  dx=clamp(dx,-mx,mx);dy=clamp(dy,-my,my);
  c.save();c.translate(W/2+dx,H/2+dy);c.rotate(angle*Math.PI/2);
  c.scale(k,k);c.drawImage(image,-w/2,-h/2);c.restore();
  if(tone){c.fillStyle=tone===1?'#ff762027':'#227bff28';c.fillRect(0,0,W,H)}
  c.globalAlpha=Math.abs(+light.value)/100;c.fillStyle=+light.value>0?'white':'black';c.fillRect(0,0,W,H);c.globalAlpha=1;
  for(const l of layers){
   c.font='bold '+l.size+'px system-ui';c.textAlign='center';c.textBaseline='middle';
   const lines=[''];for(const ch of l.text.slice(0,100)){if(c.measureText(lines.at(-1)+ch).width>W-98)lines.push('');lines[lines.length-1]+=ch}
   if(lines.length*l.size*1.25>1050){l.size=Math.max(24,l.size-6);return draw(clean)}
   l.w=Math.max(...lines.map(s=>c.measureText(s).width))+44;l.h=lines.length*l.size*1.25+24;
   l.x=clamp(l.x,16+l.w/2,W-16-l.w/2);l.y=clamp(l.y,72+l.h/2,H-98-l.h/2);
   const [bg,fg]=palettes[l.color];c.beginPath();const args=[l.x-l.w/2,l.y-l.h/2,l.w,l.h];
   if(c.roundRect)c.roundRect(...args,22);else c.rect(...args);
   if(l.type!=='icon'){c.fillStyle=bg;c.fill()}
   if(!clean&&active===l){c.strokeStyle='#49eacf';c.lineWidth=4;c.stroke()}
   c.fillStyle=fg;lines.forEach((s,i)=>c.fillText(s,l.x,l.y+(i-(lines.length-1)/2)*l.size*1.25))
  }
 }
 function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 const points=new Map();
 function begin(){
  const [[x,y],second]=points.values();
  if(second){
   const [a,b]=second;drag={dist:Math.max(1,Math.hypot(a-x,b-y)),zoom,dx,dy,x:(a+x)/2,y:(b+y)/2}
  }else drag={x,y,dx,dy,lx:active?.x,ly:active?.y}
 }
 canvas.onpointerdown=e=>{
  if(points.size>=2)return;
  dock.style.visibility='hidden';const [x,y]=point(e);points.set(e.pointerId,[x,y]);canvas.setPointerCapture(e.pointerId);
  if(points.size===1){save();select([...layers].reverse().find(a=>Math.abs(x-a.x)<=a.w/2&&Math.abs(y-a.y)<=a.h/2))}
  else select(null);
  begin()
 };
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,point(e));const [[x,y],second]=points.values();
  if(second){
   const [a,b]=second;zoom=clamp(drag.zoom*Math.hypot(a-x,b-y)/drag.dist,1,4);
   dx=(x+a)/2-W/2-(drag.x-W/2-drag.dx)*zoom/drag.zoom;
   dy=(y+b)/2-H/2-(drag.y-H/2-drag.dy)*zoom/drag.zoom
  }else if(active){active.x=drag.lx+x-drag.x;active.y=drag.ly+y-drag.y}
  else {dx=drag.dx+x-drag.x;dy=drag.dy+y-drag.y}
  draw()
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(points.delete(e.pointerId)&&points.size)begin();if(!points.size)dock.style.visibility=''};
 async function pick03(source){
  if(!window.hpDevice03)return source.click();
  try{
   const photo=await window.hpDevice03.picture(source===camera);
   if(photo&&pane.isConnected&&dialog.open)await open03(photo)
  }catch(e){if(pane.isConnected)alert(e.message)}
 }
 file.onchange=camera.onchange=e=>{
  const source=e.currentTarget,photo=source.files[0];if(!photo)return;source.value='';return open03(photo)
 };
 async function open03(photo){
  if(image&&!confirm(t('Fotoğrafı değiştirip düzenlemeleri silmek istiyor musun?','Replace photo and clear edits?')))return;
  const n=++seq;hint.textContent=t('Hazırlanıyor…','Preparing…');next.disabled=true;
  try{const im=new Image();im.src=await compress(photo);await im.decode();if(n!==seq||!pane.isConnected||!dialog.open)return;
   image=im;layers=[];history=[];tone=angle=0;light.value=0;fit=false;holder.hidden=true;pane.hidden=submit.disabled=false;reset();select(null)
  }catch(e){if(n===seq)alert(e.message)}
  finally{if(n===seq){hint.textContent=t('Fotoğraf çek veya galeriden seç','Take a photo or pick from your gallery');next.disabled=false}}
 };
 function render(){if(!image)throw Error(t('Fotoğraf seç','Choose a photo'));

  draw(true);try{for(let q=.9;q>.14;q-=.1){const v=canvas.toDataURL('image/jpeg',q);if(photoOk(v))return v}
   throw Error(t('Daha küçük bir fotoğraf seç','Choose a smaller image')) }finally{draw()}}
 return render
}
function home(box){
 const choices=[['LRF',t('Hafif takım · Mikro jig ve silikonlarını kontrol et.','Light tackle · Check micro jigs and plastics.')],['Spin',t('Atış öncesi lideri ve sahtenin iğnelerini kontrol et.','Check your leader and lure hooks.')],['Surf',t('Yem, kurşun ve şok liderini hazırla.','Pack bait, weights and shock leader.')],[t('Tatlı su','Freshwater'),t('Suyun yerel kapanış tarihini kontrol et.','Check local closed seasons.')]];
 box.querySelector('.style222')?.remove();
 const d=add(box,'details',null,'style222'),s=add(d,'summary'),rail=add(d,'div',null,'rail222');
 box.querySelector('.primary17')?.after(d);
 function paint(i){
  d.open=i===-1;s.textContent=choices[i]?choices[i].join(' · '):t('Av stilini seç','Choose your fishing style');
  Array.from(rail.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 }
 choices.forEach(([label],i)=>btn(rail,label,()=>{write('style222',i);paint(i)}));
 btn(rail,t('Geç','Skip'),()=>{write('style222',-2);paint(-2)});
 paint(read('style222',-1))
}
function annual(card,rows){
 const d=add(card,'details',null,'style222');add(d,'summary',t('Yıllık av özetim','My year in fishing'));
 const sel=add(d,'select');sel.ariaLabel=t('Yıl','Year');const report=add(d,'div');
 const local=ms=>new Date(ms+10800000),year=ms=>local(ms).getUTCFullYear();
 for(const y of [...new Set([year(Date.now()),...rows.map(r=>year(r.end))])].sort((a,b)=>b-a))sel.add(new Option(y,y));
 sel.onchange=()=>{
  report.replaceChildren();const items=rows.filter(r=>year(r.end)===+sel.value),months=Array(12).fill(0);
  for(const r of items)months[local(r.end).getUTCMonth()]+=r.count;
  add(report,'p',items.length+t(' av · ',' trips · ')+months.reduce((a,b)=>a+b,0)+t(' balık · ',' fish · ')+Math.round(items.reduce((a,r)=>a+r.end-r.start,0)/60000)+t(' dk',' min'));
  const chart=add(report,'div',null,'months222');
  months.forEach((v,i)=>{const col=add(chart,'div');add(col,'small',v);add(col,'i').style.height=(60*v/Math.max(1,...months))+'px';add(col,'small',i+1)});
  add(report,'small',t('Aylara göre balık sayısı · Türkiye saati','Fish per month · Türkiye time'))
 };sel.onchange();
 const results=read('v94_av_results',[]);
 const records=(Array.isArray(results)?results:[]).filter(r=>HP94.validResult(r)&&r.at<=Date.now()&&r.predicted222<=r.at&&r.predicted222>0&&Number.isFinite(r.plan999)&&r.plan999>=0&&r.plan999<=100);
 const pane=add(card,'details',null,'style222');add(pane,'summary',t('Tahmin ve sonuçlarım','Forecast vs results'));
 add(pane,'small',t('Av öncesi koşul puanı · Balık alınan avlar / bildirilen avlar','Pre-trip conditions score · Trips with catches / reported trips'));
 for(const [lo,hi] of [[0,39],[40,69],[70,100]]){
  const batch=records.filter(r=>r.plan999>=lo&&r.plan999<hi+1);
  add(pane,'p',lo+'–'+hi+'   ·   '+(batch.length?batch.filter(r=>r.count>0).length+' / '+batch.length:t('Kayıt yok','No records')))
 }
}
function cover(img,remove,key){
 const rail=add(remove.parentElement,'div',null,'rail222');remove.after(rail);
 const pos=add(rail,'input');pos.type='range';pos.ariaLabel=t('Kapak konumu','Cover position');pos.value=read(key+'Y',50);
 const filters=['none','saturate(1.32) contrast(1.06)','grayscale(1)','sepia(.5)'];
 function paint(i){img.style.filter=filters[i];img.style.objectPosition='50% '+pos.value+'%';rail.hidden=img.hidden}
 pos.oninput=()=>{write(key+'Y',+pos.value);paint(read(key+'F',0))};
 [t('Orijinal','Original'),t('Canlı','Vivid'),t('Siyah beyaz','Mono'),t('Sıcak','Warm')].forEach((name,i)=>btn(rail,name,()=>{write(key+'F',i);paint(i)}));
 const sync=()=>paint(read(key+'F',0));new MutationObserver(sync).observe(img,{attributes:true,attributeFilter:['hidden']});sync()
}
function feedback(root,a){
 const p=add(root,'div',null,'style222'),key='fishFeedback222',stats=read(key,[0,0,0,0]);
 const show=i=>{stats[i]++;p.replaceChildren();if(!write(key,stats))return;
 add(p,'small',t('Cihazdaki değerlendirmeler · Doğru / yanlış / emin değilim / tanınmadı','Device feedback · Correct / incorrect / unsure / unknown')+' · '+stats.join(' / '))};
 if(a.unknown)return show(3);
 add(p,'small',t('Türü doğrulayabiliyor musun?','Can you confirm this species?'));
 [t('Doğru','Correct'),t('Yanlış','Incorrect'),t('Emin değilim','Unsure')].forEach((label,i)=>btn(p,label,()=>show(i)))
}
function trip(item,insert){
 const d=add(item,'details',null,'style222');add(d,'summary',t('Ortak av raporu','Shared trip report'));
 const fields=[t('Benim avım','My catch'),t('Arkadaşımın avı','Partner catch'),t('Süre (dk)','Minutes')].map((title,i)=>{
  const n=add(add(d,'label',title),'input');n.type='number';n.min=i===2?1:0;n.max=i===2?1440:1000;n.required=true;return n
 });
 const notes=add(d,'textarea');notes.placeholder=t('Tür, yem ve notlar','Species, lure and notes');notes.maxLength=350;
 btn(d,t('Mesaja taslak ekle','Draft reply'),()=>{
  if(fields.some(n=>!n.reportValidity()))return;
  const [a,b,m]=fields.map(n=>+n.value);
  insert(t('Ortak av raporu','Shared trip report')+' · '+m+' dk · '+(a+b)+t(' balık',' fish')+' ('+a+' + '+b+')\n'+notes.value.trim())
 })
}
function connection(){
 const n=add(document.body,'div',null,'offline222');n.setAttribute('role','status');
 function sync(){n.hidden=navigator.onLine;n.textContent=t('Çevrimdışısın · Tahminler eski olabilir. Paylaşım için bağlan.','Offline · Forecasts may be stale. Reconnect to share.')}
 addEventListener('online',sync);addEventListener('offline',sync);sync()
}
window.HP222={mentions,links,editor,annual,home,cover,feedback,trip};
document.addEventListener('DOMContentLoaded',connection)
})();
