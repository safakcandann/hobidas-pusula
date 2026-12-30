(()=>{
'use strict';
const tr=(a,b)=>document.documentElement.lang==='en'?b:a;
function el(parent,tag,cls,label){
 const n=document.createElement(tag);n.className=cls;
 if(label!=null)n.textContent=label;
 parent?.append(n);return n
}
function button(parent,label,fn,cls='b3button'){
 const b=el(parent,'button',cls,label);b.type='button';b.onclick=fn;return b
}
function bestCells(rows,kind,now=Date.now()){
 const cells=new Map();
 for(const r of rows){
  if(!r||![r.at,r.lat,r.lon].every(Number.isFinite)||Math.abs(r.lat)>90||Math.abs(r.lon)>180||
    r.at>now||now-r.at>36*3600000||(kind==='biology'&&now-r.at===36*3600000))continue;
  if(kind==='marine'){
   if(![r.temp,r.salt,r.speed].every(Number.isFinite)||r.temp<=-5||r.temp>=45||r.salt<0||r.salt>=50||r.speed<0||r.speed>=8)continue
  }else if(![r.chl,r.o2,r.kd].every(Number.isFinite)||r.chl<0||r.chl>=500||r.o2<0||r.o2>=1000||r.kd<0||r.kd>=100)continue;
  const id=r.lat+'|'+r.lon;
  if(!cells.has(id)||cells.get(id).at<r.at)cells.set(id,r)
 }
 return [...cells.values()].sort((a,b)=>b.at-a.at)
}
function marine(feeds,now){
 const collect=key=>bestCells(feeds.flatMap(f=>Array.isArray(f?.[key])?f[key]:[]),key,now);
 const biology=collect('biology');
 return {marine:collect('marine'),...(biology.length?{biology}:{})}
}
function metrics(x,fresh){
 const entries=[
  ['wind',tr('Rüzgâr','Wind'),tr('km/sa','km/h'),0,0,400],
  ...(!fresh?[['wave',tr('Dalga','Wave'),'m',1,0,40]]:[]),
  ['temp',tr('Hava','Air'),'°C',1,-70,65],
  ...(!fresh?[['sea',tr('Su','Water'),'°C',1,-5,45]]:[])];
 return entries.filter(([k,,,d,min,max])=>Number.isFinite(x?.[k])&&x[k]>=min&&x[k]<=max)
 .map(([k,label,unit,digits])=>({k,label,unit,value:x[k].toLocaleString(tr('tr-TR','en-GB'),{maximumFractionDigits:digits})}))
}
function weather(box,r){
 const strip=box.querySelector('.strip17');
 if(!strip||!r?.rows?.length)return;
 const widget=el(null,'section','b3weather');
 const top=el(widget,'div','b3row');
 const out=el(top,'strong','');
 const toggle=button(top,tr('Saat seç','Select hour'),()=>{panel.hidden=!panel.hidden;refresh()},'b3link');
 const grid=el(widget,'div','b3metrics');
 const panel=el(widget,'div','b3times');panel.hidden=true;

 function refresh(){toggle.setAttribute('aria-expanded',String(!panel.hidden));scrollToTime();toggle.textContent=!panel.hidden?tr('Kapat','Close'):tr('Saat seç','Select hour')};
 toggle.setAttribute('aria-expanded','false');
 const rail=el(panel,'div','b3rail'),keys=[];
 const rows=r.rows.filter(x=>/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(x?.time)).slice(0,24);
 if(!rows.length)return;
 function show(row){
  out.textContent=tr('Tahmin','Forecast')+' · '+row.time.slice(11,16)+tr(' TSİ',' UTC+3');
  grid.replaceChildren();
  for(const m of metrics(row,r.s.fresh)){
   const card=el(grid,'div','');
   el(card,'small','',m.label);el(card,'b','',m.value);el(card,'span','',m.unit)
  }
  if(!grid.childElementCount)el(grid,'small','',tr('Saatlik veri eksik','Missing hourly data'));
  for(const [item,b] of keys)b.setAttribute('aria-pressed',String(item===row));
  const danger=window.HPForecast?.conditions?.(row,r.s)?.hazard;
  if(danger)el(grid,'strong','b3warn',tr('Riskli koşullar · Ayrıntıları incele','Risky conditions · Check details'))
 }
 for(const x of rows)keys.push([x,button(rail,x.time.slice(11,16),()=>show(x))]);
 out.setAttribute('aria-live','polite');
 show(rows.find(x=>x.time===r.w.start)||rows[0]);
 const target=box.querySelector('.hp-today-meta')||strip;
 target.after(widget);
 function scrollToTime(){const active=rail.querySelector('[aria-pressed=true]');if(active&&!panel.hidden)rail.scrollLeft=active.offsetLeft-20}
}
function home(box,result){
 weather(box,result.main);
 const style=box.querySelector('.style222');
 if(!style)return;
 const group=style.querySelector('.rail222');
 if(group){
  const heading=style.querySelector('summary');
  const update=()=>{
   const current=group.querySelector('[aria-pressed="true"]');
   if(!current||!heading)return;
   const index=[...group.children].indexOf(current);
   const hints=[
    tr('Mikro jig, silikon ve ince lideri kontrol et.','Pack micro jigs, soft plastics and a light leader.'),
    tr('Lideri ve sahtenin iğnelerini kontrol et.','Check your leader and lure hooks.'),
    tr('Yem, kurşun ve şok liderini hazırla.','Pack bait, sinkers and a shock leader.'),
    tr('Bölgesel dönem kısıtlamalarını kontrol et.','Check local closed seasons.')
   ];
   if(!hints[index])return;
   heading.textContent=tr('Av stilim','My style')+' · '+current.textContent;
   el(heading,'small','b3hint',hints[index])
  };
  group.addEventListener('click',update);update()
 }
 const fav=read('v5_favorites',[]);
 if(!Array.isArray(fav)||!fav.length)return;
 const spots=SPOTS_DB.filter(x=>!x.personal&&!x.custom&&fav.includes(x.name));
 if(!spots.length)return;
 const rail=el(box,'div','b3rail b3fav');rail.setAttribute('aria-label',tr('Favori meralar','Favourite spots'));
 for(const s of spots.sort((a,b)=>fav.indexOf(a.name)-fav.indexOf(b.name)).slice(0,8)){
  button(rail,'★  '+s.name,()=>{selectSpotById(s.id);window.hpOpen17('PUSULA')})
 }
}
function comparison(results,{title,range,photo,picture,pick,spec,sample}){
 const chosen=new Map();
 const tray=el(null,'section','b3tray');
 const message=el(tray,'span','');message.setAttribute('role','status');
 const compare=button(tray,tr('Karşılaştır','Compare'),show);
 button(tray,tr('Temizle','Clear'),()=>{chosen.clear();paint()},'b3link');
 results.before(tray);
 function paint(){
  tray.hidden=!chosen.size;compare.disabled=chosen.size<2;
  message.textContent=chosen.size+'/3';
  for(const b of results.querySelectorAll('.b3pick')){
   const active=chosen.has(b.dataset.key);
   b.setAttribute('aria-pressed',String(active));
   b.textContent=active?tr('✓ Seçildi','✓ Selected'):tr('+ Karşılaştır','+ Compare');
   b.disabled=!active&&chosen.size>=3
  }
 }
 function show(){
  if(chosen.size<2)return;
  const d=el(document.body,'dialog','b3dialog');
  const head=el(d,'header','b3row');
  const label=tr('Ürün karşılaştır','Compare gear');
  d.setAttribute('aria-label',label);el(head,'h2','',label);
  button(head,tr('Kapat','Close'),()=>d.close(),'b3link');
  const cards=el(d,'div','b3cards');
  for(const [key,p] of chosen){
   const card=el(cards,'article','b3product');
   const image=el(card,'div','b3photo');image.append(picture(p));
   el(card,'small','b3caption',sample(p)?tr('Örnek fotoğraf','Example photo'):tr('Kategori çizimi','Category illustration'));
   if(sample(p))card.classList.add('b3example');
   el(card,'strong','',title(p));const values=range(p);
   if(values)el(card,'b','',Array.from(new Set(values)).join('–')+' g');
   el(card,'p','',spec(p));button(card,tr('Seç','Select'),()=>{d.close();pick(p)});
   button(card,tr('Çıkar','Remove'),()=>{chosen.delete(key);paint();d.close();if(chosen.size>1)show()},'b3link')
  }
  d.onclose=()=>d.remove();d.showModal()
 }
 paint();
 return {add(item,row){
  const b=button(row,'',()=>{
   if(chosen.has(item.key))chosen.delete(item.key);
   else if(chosen.size<3)chosen.set(item.key,item.p);
   paint()
  },'b3pick');
  b.dataset.key=item.key;b.setAttribute('aria-label',tr('Karşılaştır','Compare')+' · '+title(item.p))
 },paint}
}
function pieces(items){
 return items.reduce((total,g)=>total+(g.qty==null||g.qty===''?1:Number.isSafeInteger(+g.qty)&&+g.qty>=0?+g.qty:0),0)
}
function inventory(host,gear,records){
 const total=document.querySelector('.hp91-hero p');
 if(total)total.textContent=gear.length+tr(' kayıt · ',' records · ')+pieces(gear)+tr(' parça',' pieces');
 if(!gear.length)return;
 const counts=new Map();
 for(const g of gear){const cat=hp56cat(g);counts.set(cat,(counts.get(cat)||0)+1)}
 const controls=document.querySelector('#hpInventoryFilter + .hp91-controls'),selectors=controls?.querySelectorAll('select');
 if(!selectors||selectors.length!==3)return;
 controls.querySelector('.b3rail')?.remove();
 const [group,,sub]=selectors;
 const rail=el(controls,'div','b3rail');
 function option(value,name){
  const b=button(rail,name,()=>{
   const previous=group.value==='all'?sub.value:null;
   group.value='all';group.dispatchEvent(new Event('change'));
   sub.value=previous===value?'all':value;sub.dispatchEvent(new Event('change'))
  });
  b.setAttribute('aria-pressed',String(sub.value===value&&group.value==='all'))
 }
 option('all',tr('Tümü','All')+' '+gear.length);
 for(const [k,count] of counts)if(HP_GC[k])option(k,(Array.from(sub.options).find(o=>o.value===k)?.textContent||HP_GC[k][0])+' '+count);
 const active=rail.querySelector('[aria-pressed=true]');
 if(active)rail.scrollLeft=Math.max(0,active.offsetLeft-rail.offsetLeft-35)
}
if(typeof module!=='undefined'&&module.exports)module.exports={metrics,pieces,marine};
else window.hp3={home,comparison,inventory,marine};
})();
