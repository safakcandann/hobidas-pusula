(()=>{
'use strict';
const finite=Number.isFinite;
const date=ms=>new Date(ms+10800000).toISOString().slice(0,10);
function delta(h,time){
 const i=h?.time?.indexOf(time)??-1,k=h?.sea_surface_temperature;
 if(i<24||!finite(k?.[i])||!finite(k[i-24])||Date.parse(time+'+03:00')-Date.parse(h.time[i-24]+'+03:00')!==86400000)return null;
 return Math.round((k[i]-k[i-24])*100)/100
}
function history(rows,id,key,now,valid,days=90){
 const seen=new Set();let fish=0,minutes=0,n=0;
 for(const r of rows){
  if(!valid(r)||seen.has(r.id)||r.spotId!==id||(key&&r.species!==key)||r.at>now||now-r.at>=days*86400000||r.method==='Bugün kartı')continue;
  seen.add(r.id);fish+=r.count;minutes+=r.minutes;n++
 }
 return {n,fish,minutes,rate:minutes?fish*60/minutes:null}
}
function aggregate(posts,spots,rules,now){
 const places=new Map(spots.filter(s=>!s.custom&&!s.personal).map(s=>[s.id,s])),seen=new Set(),ratings=new Map(),rows=[];
 for(const p of posts){
  if(!p.owner||typeof p.body!=='string'||!finite(Date.parse(p.created_at))||Date.parse(p.created_at)>now)continue;
  const [tag,id,key,day,mins,count]=p.body.split('\n')[0].trim().split('|');
  const s=places.get(id);if(!s||p.area!==s.name)continue;
  if(tag==='#PusulaPuan'&&/^[1-5]$/.test(key)){
   const k=id+'|'+p.owner;
   if(!ratings.has(k)||ratings.get(k).at<Date.parse(p.created_at))ratings.set(k,{id,value:+key,at:Date.parse(p.created_at)});
  }
  if(tag!=='#PusulaAv'||!Object.hasOwn(rules,key)||!/^\d{4}-\d\d-\d\d$/.test(day)||!/^\d{1,4}$/.test(mins)||!/^\d{1,4}$/.test(count))continue;
  const at=Date.parse(day+'T00:00:00+03:00'),token=[p.owner,id,key,day,mins,count].join('|');
  if(!finite(at)||date(at)!==day||at>Date.parse(p.created_at)||at>now||+mins<5||+mins>1440||+count>1000||seen.has(token))continue;
  seen.add(token);rows.push({id:String(p.id),spotId:id,species:key,at,minutes:+mins,count:+count})
 }
 return {rows,ratings:[...ratings.values()]}
}
function offset(s,bearing,m){
 const a=bearing*Math.PI/180;
 return {lat:s.lat+m*Math.cos(a)/111195,lon:s.lon+m*Math.sin(a)/(111195*Math.cos(s.lat*Math.PI/180))}
}
if(typeof module!=='undefined'&&module.exports){module.exports={delta,history,aggregate,offset};return}
const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
const el=(p,tag,value,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;p.append(n);return n};
const button=(p,title,fn)=>{const n=el(p,'button',title,'act13');n.type='button';n.onclick=fn;return n};
const fmt=(v,u='')=>finite(v)?v.toLocaleString(en?'en-GB':'tr-TR',{maximumFractionDigits:2})+u:'—';
function panel(root,title){
 const box=el(root,'details',null,'fold11 section13');el(box,'summary',title);return box
}
function plan(box,{s,p,w},pair){
 const d=panel(box,t('Av planım','My trip plan')+' · '+w.start.slice(11,16)+'–'+w.end.slice(11,16));
 const rows=read('v94_av_results',[]);
 const h=history(Array.isArray(rows)?rows:[],s.id,p.id,Date.now(),HP94.validResult);
 const kit=pair?[pair.r.name,pair.l.name,fmt(pair.l.max,' g')].join(' / '):t('Çantada uygun takım yok','No matching setup in bag');
 const lines=[s.name+' · '+w.start.replace('T',' ')+'–'+w.end.slice(11,16)+' TSİ',
 (species[p.id]?.[0]||p.id)+' · '+t('Koşul ','Conditions ')+w.value+'/100',kit,
 t('Rüzgâr ','Wind ')+fmt(w.first.wind,' km/h')+(s.fresh?'':' · '+t('Dalga ','Waves ')+fmt(w.first.wave,' m'))];
 for(const line of lines)el(d,'p',line);
 el(d,'small',t('90 gün · Bu mera ve tür · ','90 days · This spot and species · ')+(h.n?h.n+t(' av · ',' trips · ')+fmt(h.rate)+t(' balık/saat',' fish/hour'):t('Süreli av kaydı yok','No timed trips')));
 el(d,'p',t('Çıkmadan önce hava durumunu ve yerel kuralları yeniden kontrol et.','Recheck weather and local rules before leaving.'));
 const status=el(d,'small');status.setAttribute('role','status');
 button(d,t('Planı kopyala','Copy plan'),async()=>{try{await navigator.clipboard.writeText(lines.join('\n'));status.textContent=t('Kopyalandı','Copied')}catch{status.textContent=t('Metni seçerek kopyala.','Select the text to copy.')}});
 box.querySelector('.hp-today-actions')?.before(d)
}
function shore(root,s){
 const d=panel(root,t('Kıyı profili ve su','Shore profile and water'));
 const notes=el(d,'p'),fields=el(d,'div',null,'grid13');
 const key='profile13_'+s.id;
 const data=read(key,{})||{};
 el(d,'small',t('Kendi ölçümün · Atış yönü ve metre cinsinden derinlik · Bu cihazda','Your measurement · Bearing and depth in metres · This device'));
 const input=(label,v,max)=>{const l=el(fields,'label',label),n=el(l,'input');n.type='number';n.min=0;n.max=max;n.step='any';n.value=v??'';return n};
 const angle=input(t('Yön ° · 0 Kuzey','Bearing ° · 0 North'),data.angle,359.99);
 const depths=[10,25,50,100].map(m=>input(m+' m',data[m],12000));
 const status=el(d,'p');status.setAttribute('role','status');
 const stamp=at=>at?t('Son kayıt · ','Saved · ')+date(at):'';
 status.textContent=stamp(data.at);
 button(d,t('Ölçümü kaydet','Save measurements'),()=>{
  if([angle,...depths].some(n=>!n.validity.valid)||!angle.value||!depths.some(n=>n.value)){status.textContent=t('Yön ve en az bir geçerli derinlik gir.','Enter a bearing and at least one valid depth.');return}
  const item={angle:+angle.value,at:Date.now()};
  depths.forEach((n,i)=>{if(n.value)item[[10,25,50,100][i]]=+n.value});
  status.textContent=write(key,item)?stamp(item.at):t('Kaydedilemedi','Save failed')
 });
 button(d,t('Kaydı sil','Clear record'),()=>{if(write(key,null)){[angle,...depths].forEach(n=>n.value='');status.textContent=''}});
 if(!s.fresh&&!s.personal&&!s.custom){
  el(d,'small',t('EMODnet · Yaklaşık 115 m çözünürlük. Seçtiğin yöndeki model noktaları sorgulanır. Seyir için kullanma.','EMODnet · Approx. 115 m grid. Queries points along your bearing. Not for navigation.'));
  const out=el(d,'p');
  const go=button(d,t('Açık deniz profilini getir','Get offshore profile'),async()=>{
   if(!angle.value||!angle.validity.valid){out.textContent=t('Denize doğru yön gir.','Enter a seaward bearing.');return}
   const a=+angle.value;go.disabled=true;out.textContent='…';
   try{
    const rows=await Promise.all([150,300,600].map(async m=>m+' m → '+fmt((await window.depth999(offset(s,a,m)))?.depth,' m')));
    out.textContent=a+'° · '+rows.join('  /  ')
   }catch{out.textContent=t('Model alınamadı','Model unavailable')}finally{go.disabled=false}
  })
 }
 d.ontoggle=async()=>{
  if(!d.open)return;
  if(s.fresh){notes.textContent=t('İç su · Deniz verisi uygulanmaz.','Inland water · Marine data excluded.');return}
  notes.textContent='…';
  const b=await fetchBundle(s).catch(()=>null),m=b?.m?.partialMarine||b?.m,h=m?.hourly,time=localNow().slice(0,13)+':00',i=h?.time?.indexOf(time);
  const diff=delta(h,time);window.Calm14?.trends(d,h,time);
  notes.textContent='Open-Meteo · '+time.replace('T',' ')+' TSİ · '+t('Su yüzeyi ','Surface ')+fmt(h?.sea_surface_temperature?.[i],' °C')+' · Δ24 h '+(diff>0?'+':'')+fmt(diff,' °C')
 }
}
window.Shore13={aggregate,plan,shore,history,date,button};
})();

if(typeof window!=='undefined'&&window.Shore13)(()=>{
 const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
 const intro=document.querySelector('#hp53home .coast95');
 if(intro){
  const lamp=Shore13.button(intro,'',()=>{write('dim13',!document.documentElement.classList.contains('dim13'));light()});
  function light(){
   const on=!!read('dim13',false);document.documentElement.classList.toggle('dim13',on);
   if(on)document.documentElement.classList.add('night999');else window.hpThemeV10?.();
   lamp.setAttribute('aria-pressed',String(on));lamp.textContent=on?t('Normal','Normal'):t('Gece','Night')
  }
  light();
  new MutationObserver(()=>{
   if(document.documentElement.classList.contains('dim13')&&!document.documentElement.classList.contains('night999')){
    write('dim13',false);document.documentElement.classList.remove('dim13');lamp.textContent=t('Gece','Night');lamp.setAttribute('aria-pressed','false')
   }
  }).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 }
 let pin,stamp=0;
 const clear=()=>{stamp++;pin?.remove();pin=null};
 const install=()=>{
  const tools=document.getElementById('hp62MapTools');
  if(!tools||tools.querySelector('.vector13'))return;
  const bar=document.createElement('div');bar.className='vector13';
  const out=document.createElement('small');out.setAttribute('role','status');
  tools.querySelector('summary').after(bar,out);
  for(const [label,dir,val,unit,flip] of [[t('Rüzgâr','Wind'),'dir','wind','km/h',180],[t('Akıntı','Current'),'currentDir','current','km/h',0],[t('Dalga','Wave'),'waveDir','wave','m',180]]){
   Shore13.button(bar,label,async()=>{
    clear();const s=spot(),ticket=stamp;
    if(!window.L||!mapInstance||!s||s.fresh&&dir!=='dir'){out.textContent=t('Bu konumda katman yok.','Layer unavailable here.');return}
    out.textContent='…';
    const b=await fetchBundle(s).catch(()=>null);
    if(stamp!==ticket||spot().id!==s.id||!tools.open)return;
    const x=hourData(b,currentIndex(b)),deg=x?.[dir],value=x?.[val];
    if(!Number.isFinite(deg)||deg<0||deg>360||!Number.isFinite(value)||value<=0){out.textContent=t('Geçerli yön verisi yok.','No valid direction.');return}
    const bearing=(deg+flip)%360;
    const arrow=document.createElement('div');arrow.className='flow13';arrow.style.transform='rotate('+bearing+'deg)';
    const glyph=document.createElement('b');glyph.textContent='↑';arrow.append(glyph);
    pin=L.marker([s.lat,s.lon],{interactive:false,zIndexOffset:1200,icon:L.divIcon({html:arrow,className:'flowIcon13',iconSize:[52,52]})}).addTo(mapInstance);
    out.textContent=s.name+' · '+label+' '+value+' '+unit+t(' · Gidiş ',' · Toward ')+bearing+'° · '+x.time.replace('T',' ')+' TSİ · Open-Meteo';
   })
  }
  const reset=()=>{clear();out.textContent=''};
  Shore13.button(bar,t('Kapat','Clear'),reset);
  tools.addEventListener('toggle',()=>{if(!tools.open)reset()});
  const place=document.getElementById('placeV10');
  if(place)new MutationObserver(changes=>{if(changes.some(c=>c.oldValue!==place.dataset.spot))reset()}).observe(place,{attributes:true,attributeFilter:['data-spot'],attributeOldValue:true});
  setInterval(()=>{if(pin)reset()},600000)
 };
 install();window.addEventListener('load',install);
 document.querySelector('[data-hpnav="PUSULA"]')?.addEventListener('click',()=>requestAnimationFrame(install))
})();

if(typeof window!=='undefined')window.hpSpool13=(dialog,id,slow)=>{
 const stage=dialog.querySelector('.tie12'),en=document.documentElement.lang==='en';
 if(en){
  const steps={
   palomar:['Double the line and thread the bight through the eye.','Tie a loose overhand knot in the doubled line.','Pass the entire snap through the large loop.','Wet the knot and draw both ends evenly. Close and test the snap.'],
   clinch:['Pass the tag through the eye and leave room to work.','Wrap the tag around the standing line five to seven times.','Pass it through the small loop at the eye, then through the larger loop.','Moisten, seat the turns evenly and test.'],
   uni:['Thread the eye and bring the tag back alongside the line.','Form a loop across both strands.','Pass the tag through the loop around both strands several times.','Wet, draw the wraps together, slide to the eye and test.'],
   doubleuni:['Overlap braid and leader facing opposite ways.','Tie a Uni around both strands. Braid may need more turns.','Repeat from the opposite end.','Wet and pull the standing lines until the knots meet. Check for slipping.'],
   alberto:['Fold the leader and pass the braid through the loop.','Wrap the braid about seven times around both legs.','Wrap back about seven times and exit on the entry side.','Moisten, tighten gradually and test both lines.'],
   fg:['Keep the braid and leader taut.','Cross the braid alternately over both sides of the leader.','Lock the wraps with half hitches around both lines.','Seat the wraps under tension and finish. Check the hand movements in the video.']
  };
  const i=dialog.querySelectorAll('.hp55-progress .on').length-1;
  dialog.querySelector('.hp55-step').textContent=steps[id][i]||'';
  dialog.querySelector('h2').textContent=({palomar:'Palomar',clinch:'Improved Clinch',uni:'Uni',doubleuni:'Double Uni',alberto:'Alberto',fg:'FG'})[id];
  dialog.querySelector('.hp54-row small').textContent='KNOT WORKSHOP';
  dialog.querySelector('.hp55-progress + small').textContent='STEP '+(i+1)+' / 4';
  dialog.querySelector('h2+p').textContent='Illustration only. Check the full tying sequence in the source video.';
  for(const b of dialog.querySelectorAll('[data-act]')){
   const label=({prev:'‹ Back',next:'Next ›',play:b.textContent==='Duraklat'?'Pause':'Play',film:'Video and sources ↗'})[b.dataset.act];
   if(label)b.textContent=label
  }
 }

 const bar=document.createElement('div');bar.className='knot13';stage.after(bar);
 const speed=Shore13.button(bar,slow?'0.5×':'1×',null);speed.dataset.act='slow';
 speed.setAttribute('aria-label',en?'Toggle playback speed':'Oynatma hızını değiştir');
 if(slow)stage.querySelectorAll('svg path,svg ellipse').forEach(n=>n.style.animationDuration=n.tagName==='ellipse'?'.96s':'5.6s');
 const zoom=document.createElement('input');zoom.type='range';zoom.min=100;zoom.max=220;zoom.value=100;
 zoom.setAttribute('aria-label',en?'Magnify knot':'Düğümü büyüt');bar.append(zoom);
 zoom.oninput=()=>stage.querySelector('svg').style.transform='scale('+zoom.value/100+')';
 if(!['clinch','uni','doubleuni','alberto'].includes(id))return;
 const d=document.createElement('details'),title=document.createElement('summary');
 title.textContent=en?'3D · Inspect a wrap':'3B · Sarımı incele';d.append(title);bar.after(d);
 const c=document.createElement('canvas');c.width=640;c.height=254;c.style.width='100%';
 const turn=document.createElement('input');turn.type='range';turn.min=-75;turn.max=75;turn.value=18;turn.style.width='100%';
 turn.setAttribute('aria-label',en?'Viewing angle':'Bakış açısı');
 const note=document.createElement('small');note.textContent=en?'Illustrative wrap only. Drag to rotate.':'Yalnızca sarım örneği. Açıyı kaydırarak değiştir.';
 d.append(c,turn,note);
 const ctx=c.getContext('2d');
 function draw(progress){
  const a=turn.value*Math.PI/180,parts=[];
  function project(x,y,z){return [320+x*Math.cos(a)-z*Math.sin(a),127+y,x*Math.sin(a)+z*Math.cos(a)]}
  function tube(path,n,r,col){
   let last=path(0);
   for(let i=1;i<=n;i++){
    const p=path(i/n);parts.push({p,last,r,col,z:(p[2]+last[2])/2});last=p
   }
  }
  tube(t=>project(570*t-285,0,0),160,21,'#6ddacf');
  tube(t=>{const u=t*progress,v=u*10*Math.PI;return project(370*u-185,41*Math.cos(v),41*Math.sin(v))},360,16,'#fcc27e');
  ctx.fillStyle='#0e353b';ctx.fillRect(0,0,c.width,c.height);
  ctx.lineCap='round';
  for(const {p,last,r,col} of parts.sort((a,b)=>a.z-b.z)){
   const g=ctx.createRadialGradient(p[0]-4,p[1]-6,0,p[0],p[1],r);
   g.addColorStop(0,'#fff4d7');g.addColorStop(.4,col);g.addColorStop(1,'#122b35');
   ctx.strokeStyle=g;ctx.lineWidth=2*r;ctx.beginPath();ctx.moveTo(...last.slice(0,2));ctx.lineTo(...p.slice(0,2));ctx.stroke()
  }
 }
 let frame;
 turn.oninput=()=>{cancelAnimationFrame(frame);draw(1)};
 d.ontoggle=()=>{
  cancelAnimationFrame(frame);if(!d.open)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('hp53-still'))return draw(1);
  const start=performance.now();
  const tick=now=>{if(!d.isConnected||!d.open)return;const p=Math.min(1,(now-start)/(slow?5400:2700));draw(p);if(p<1)frame=requestAnimationFrame(tick)};
  frame=requestAnimationFrame(tick)
 }
};
