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
 file.parentElement.after(pane);submit.disabled=true;pane.hidden=true;
 const canvas=add(pane,'canvas'),W=canvas.width=720,H=canvas.height=1280,c=canvas.getContext('2d');
 canvas.setAttribute('aria-label',t('Fotoğraf üzerindeki etiketleri sürükle','Drag stickers on the photo'));
 const note=add(pane,'small',t('Etiketi sürükle · Boyutu ve rengi değiştir','Drag a sticker · Adjust size and colour'));
 const tools=add(pane,'div',null,'rail222'),row=add(pane,'div',null,'rail222'),edit=add(row,'input');
 edit.placeholder=t('Fotoğrafa yaz…','Write on photo…');edit.maxLength=100;edit.setAttribute('aria-label',edit.placeholder);
 let image,layers=[],active,angle=0,fit=true,tone=0,seq=0,drag,history=[];
 const palettes=[['#081c28ec','#fff'],['#fff7de','#152d2c'],['#83ffd3','#072320'],['#ffb093','#401622']];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function save(){history.push(JSON.stringify({layers,angle,fit,tone,light:light.value}));if(history.length>24)history.shift()}
 function select(l){active=l;edit.value=l?.type==='text'?l.text:'';size.value=l?.size||40;draw()}
 function put(text,type='text'){
  if(!text||layers.length>=12){note.textContent=t('En fazla 12 etiket','Up to 12 stickers');return}
  save();const l={text,type,x:W/2,y:170+layers.length*83,size:40,color:layers.length%4};layers.push(l);select(l)
 }
 function writeText(){const s=edit.value.trim();if(!s)return;
  if(active?.type==='text'){save();active.text=s;draw()}else put(s)}
 btn(row,t('Uygula','Apply'),writeText);
 edit.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();writeText()}};
 btn(tools,'Aa +',()=>{select(null);edit.focus()});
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
 btn(bar,'↶',()=>{if(history.length){const a=JSON.parse(history.pop());({layers,angle,fit,tone}=a);light.value=a.light;select(null)}}).ariaLabel=t('Geri al','Undo');
 const fx=add(pane,'div',null,'rail222');
 btn(fx,t('Döndür','Rotate'),()=>{save();angle=(angle+1)%4;draw()});
 btn(fx,t('Sığdır / Doldur','Fit / Fill'),()=>{save();fit=!fit;draw()});
 const filter=btn(fx,t('Doğal','Natural'),()=>{save();tone=(tone+1)%3;draw()});
 add(fx,'small','☀');const light=slider(fx,t('Işık','Light'),-40,40,0);light.oninput=()=>draw();
 function draw(clean=false){
  if(!image)return;
  filter.textContent=[t('Doğal','Natural'),t('Gün batımı','Sunset'),t('Okyanus','Ocean')][tone];
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#173e4d');bg.addColorStop(1,'#050d19');c.fillStyle=bg;c.fillRect(0,0,W,H);
  c.save();c.translate(W/2,H/2);c.rotate(angle*Math.PI/2);
  const w=image.width,h=image.height,k=(fit?Math.min:Math.max)((angle%2?H:W)/w,(angle%2?W:H)/h);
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
 canvas.onpointerdown=e=>{const [x,y]=point(e),l=[...layers].reverse().find(a=>Math.abs(x-a.x)<=a.w/2&&Math.abs(y-a.y)<=a.h/2);
  select(l);if(!l)return;save();drag=[x-l.x,y-l.y];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!active||!drag||!canvas.hasPointerCapture(e.pointerId))return;const [x,y]=point(e);active.x=x-drag[0];active.y=y-drag[1];draw()};
 canvas.onlostpointercapture=()=>drag=null;
 file.onchange=async()=>{const n=++seq;image=null;submit.disabled=pane.hidden=true;if(!file.files[0])return;
  try{const im=new Image();im.src=await compress(file.files[0]);await im.decode();if(n!==seq||!pane.isConnected)return;
   image=im;layers=[];history=[];tone=angle=0;light.value=0;fit=true;pane.hidden=submit.disabled=false;select(null)
  }catch(e){if(n===seq)alert(e.message)}};
 return ()=>{if(!image)throw Error(t('Fotoğraf seç','Choose a photo'));
  if(edit.value.trim()&&edit.value.trim()!==active?.text)writeText();
  draw(true);try{for(let q=.9;q>.14;q-=.1){const v=canvas.toDataURL('image/jpeg',q);if(photoOk(v))return v}
   throw Error(t('Daha küçük bir fotoğraf seç','Choose a smaller image'))}finally{draw()}}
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
