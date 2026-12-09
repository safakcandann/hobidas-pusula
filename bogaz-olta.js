(() => {
'use strict';
const $=id=>document.getElementById(id),B=window.Bosphorus,engine=B.create(),s=engine.s,view=HPGame3D.create();
const read=(key,otherwise)=>{try{return JSON.parse(localStorage.getItem(key))??otherwise}catch{return otherwise}};
let stored=true;function save(key,val){try{localStorage.setItem(key,JSON.stringify(val))}catch{stored=false}}
const bag=B.bag(read('hp4_gear',[])),book=read('hp9_fishing_book',{}),prefs=read('hp9_tackle',{});
let records=Array.isArray(book?.records)?book.records:[],total=Number(book?.count)||0,best=book?.best&&typeof book.best==='object'?book.best:{};
const set=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val};
const toggle=(id,on)=>{if($(id).hidden===!!on)$(id).hidden=!on};
const entries=(id,list)=>{const select=$(id);select.replaceChildren();list.forEach((x,i)=>select.add(new Option(x.name,i)))};
entries('site',B.sites);entries('rod',bag.rods);
const choice=(id,value)=>{if(Array.from($(id).options).some(o=>o.value===String(value)))$(id).value=String(value)};
function lures(){
 const rod=bag.rods[+$('rod').value],select=$('lure'),old=select.value;select.replaceChildren();
 bag.lures.forEach((l,i)=>{if(l.g>=rod.min&&l.g<=rod.max)select.add(new Option(l.name,i))});
 choice('lure',old);$('apply').disabled=!select.options.length;
 set('bag',select.options.length?(bag.rods.length>3||bag.lures.length>9?'Çantam’dan '+(bag.rods.length-3)+' kamış ve '+(bag.lures.length-9)+' yem okundu. Yalnızca atar aralığına uyan yemler listelenir.':'Çantam’a eklediğin kamış ve ağırlığı bilinen uyumlu yemleri burada kullanabilirsin.'):'Bu kamışın atar aralığına uygun yem yok. Başka bir kamış seç.')
}
$('rod').onchange=lures;$('site').onchange=()=>{$('ground').value=B.sites[+$('site').value].ground};
const fields=['site','ground','rod','light','weather','quality'];
function configure(){
 for(const id of fields)choice(id,prefs?.[id]);
 lures();choice('lure',prefs?.lure??2);
 if(!$('lure').options.length){$('rod').value='0';lures()}
}
function apply(){
 engine.reset();s.site=B.sites[+$('site').value];s.rod=bag.rods[+$('rod').value];s.lure=bag.lures[+$('lure').value];
 for(const key of ['ground','light','weather','quality'])s[key]=$(key).value;
 s.under=false;s.yaw=0;s.player=0;set('locationName',s.site.name);set('sea','BOĞAZDA OLTA');set('count',String(total));
}
configure();apply();
const inputs=()=>{s.speed=+$('speed').value;s.drag=+$('drag').value/100;set('speedRead',s.speed.toFixed(2).replace('.',',')+'×');set('dragRead','%'+$('drag').value)};
$('speed').oninput=$('drag').oninput=inputs;inputs();
const open=()=>$('setup').open||$('collection').open;
$('setupToggle').onclick=()=>{
 for(const key of ['ground','light','weather','quality'])$(key).value=s[key];
 $('site').value=B.sites.indexOf(s.site);$('rod').value=bag.rods.indexOf(s.rod);lures();$('lure').value=bag.lures.indexOf(s.lure);
 set('renderInfo',s.renderReason?'3D kullanılamıyor. Tasarruflu görünüm etkin.':'Etkin görünüm · '+s.renderMode);
 $('setup').showModal()
};
$('apply').onclick=()=>{apply();save('hp9_tackle',Object.fromEntries([...fields,'lure'].map(id=>[id,$(id).value])));$('setup').close();sync()};
document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>button.closest('dialog').close());
const size=r=>r.cm+' cm · '+(r.g<1000?r.g+' g':(r.g/1000).toFixed(2).replace('.',',')+' kg');
function record(){
 const f=s.fish,r={id:f.id,cm:f.cm,g:f.g,site:s.site.name,lure:s.lure.name,day:new Date().toLocaleDateString('tr-TR')};
 const isBest=!best[f.id]||best[f.id].g<r.g;if(isBest)best[f.id]=r;
 records=[r,...records].slice(0,50);total++;save('hp9_fishing_book',{count:total,best,records});
 set('count',String(total));set('record',!stored?'CİHAZA KAYDEDİLEMEDİ':isBest?'KİŞİSEL REKOR':'YAKALADIN');set('size',size(r));set('fishName',f.name)
}
$('album').onclick=()=>{
 const root=$('records');root.replaceChildren();
 function add(tag,title,val=''){const el=document.createElement(tag);if(val){const b=document.createElement('b');b.textContent=val;el.append(b)}el.append(document.createTextNode(title));root.append(el)}
 add('strong',total+' balık · '+B.species.filter(f=>best[f.id]).length+'/4 tür');
 B.species.forEach(f=>add('div',f.name,best[f.id]?size(best[f.id]):'Henüz yok'));
 if(records.length)add('strong','Son avlar');else add('p','İlk balığını yakaladığında tür, boy, ağırlık ve mera burada görünür.');
 for(const r of records)if(r&&B.species[r.id]){add('div',B.species[r.id].name,size(r));add('p',[r.day,r.site,r.lure].join(' · '))}
 $('collection').showModal()
};
let previous='',charge=false,walk=new Set(),aim=null,pressed=false,last=0,acc=0,lastDraw=0;
const moving=()=>['ready','done','landed'].includes(s.phase);
function stop(){charge=false;s.charge=0;s.holding=pressed=false;walk.clear();s.walk=0;aim=null}
function sync(){
 const p=s.phase,changed=previous!==p;
 if(changed){
  previous=p;charge=pressed=false;
  if(p==='landed'){s.under=false;record()}
  if(p==='done')s.under=false;
  const retrieve=p==='retrieve',fight=p==='fight',snag=p==='snag';
  toggle('landed',p==='landed');toggle('move',moving());toggle('view',retrieve||fight||snag||p==='bite');
  toggle('recall',retrieve||snag);toggle('twitch',retrieve||snag);toggle('sliders',retrieve||fight);
  $('setupToggle').disabled=!moving();$('action').disabled=p==='cast';$('album').disabled=!moving();
 }
 const metric=engine.distance().toFixed(1)+' m · '+s.depth.toFixed(1)+' m derinlik';
 set('depth',metric);set('wind',s.wind.toFixed(1)+' m/sn');set('drift',(s.drift<0?'← ':'→ ')+Math.abs(s.drift).toFixed(2)+' m/sn');
 set('sky',s.rain>.08?'Yağmur':s.wind>5?'Rüzgârlı':s.light==='night'?'Gece':s.light==='day'?'Gündüz':'Gün batımı');
 set('cameraText',s.under?'Kıyı':'Su altı');
 const states={
  ready:['Atışını hazırla','Yön için ekranı sürükle. Güç için basılı tut ve bırak.','Olta at'],
  cast:['Yem havada','Atış mesafesi · '+s.dist.toFixed(1)+' m','Atılıyor…'],
  retrieve:[s.follow>.16?'Yemi takip ediyor':s.depth>=engine.bottom()-.04?'Yem dipte':s.holding?'Yemi sarıyorsun':'Yem suda','Sar düğmesine basılı tut. Kısa hareketler için Aksiyon’a dokun.','Sar'],
  bite:['Vuruş var!','Balığı kaçırmadan tasmala.','Tasmala'],
  snag:['Yem takıldı','Sarmayı bırak. İki kısa hareketle yemi kurtar.','Aksiyon'],
  fight:[s.tension>.8?'Sarmayı bırak!':s.run>.42?'Balık direniyor':'Misina gerilimi · %'+Math.round(s.tension*100),'Sarmak için basılı tut. Gerilim yükselirse bırak veya kalamayı gevşet.','Sar'],
  landed:['Güzel av!','Koleksiyonunda tür rekorlarını görebilirsin.','Tekrar at'],
  done:[s.message,'Yönünü, yemi veya sarım hızını değiştirebilirsin.','Yeniden at']
 };
 const [title,help,label]=states[p];
 set('message',charge?'Atış gücü · %'+Math.round(s.charge*100):title);set('instruction',charge?'Oltayı atmak için bırak.':help);
 set('action',charge?'Bırak':label);set('tackle',s.rod.name.split(' · ')[0]+'  /  '+s.lure.name);
 toggle('twitch',p==='retrieve');toggle('meter',charge||p==='fight'||p==='bite');
 const meter=$('meter').firstElementChild;meter.style.width=(100*(charge?s.charge:p==='bite'?1-s.age/1.65:s.tension))+'%';meter.style.backgroundColor=!charge&&p==='fight'&&s.tension>.8?'#ff815e':'#ffcf80'
}
function down(){
 if(open()||pressed)return;pressed=true;
 if(moving()){if(s.phase==='landed'||s.phase==='done')engine.reset();sync();pressed=charge=true;s.charge=.17}
 else if(s.phase==='bite')engine.hook();else if(s.phase==='snag')engine.twitch();else if(s.phase==='fight'||s.phase==='retrieve')s.holding=true;
 sync()
}
function up(cancel=false){if(charge&&!cancel)engine.cast(s.charge);charge=pressed=s.holding=false;s.charge=0;sync()}
const btn=$('action');btn.onpointerdown=e=>{if(e.button!==0)return;btn.setPointerCapture(e.pointerId);down()};
btn.onpointerup=()=>up();btn.onpointercancel=()=>up(true);btn.onlostpointercapture=()=>{if(pressed)up(true)};
btn.onclick=e=>{if(e.detail===0){down();if(charge)s.charge=.77;up()}};
$('recall').onclick=()=>{stop();s.under=false;engine.reset();sync()};$('twitch').onclick=()=>engine.twitch();
$('camera').onclick=()=>{s.under=!s.under;sync()};
for(const id of ['left','right']){
 const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);walk.add(id)};b.onlostpointercapture=()=>walk.delete(id);
 b.onclick=e=>{if(e.detail===0)s.player=B.clamp(s.player+(id==='left'?-1:1),-12,12)}
}
$('scene').onpointerdown=e=>{if(moving()){aim={x:e.clientX,yaw:s.yaw};$('scene').setPointerCapture(e.pointerId)}};
$('scene').onpointermove=e=>{if(aim&&moving())s.yaw=B.clamp(aim.yaw+(aim.x-e.clientX)/$('scene').clientWidth,-.57,.57)};
$('scene').onlostpointercapture=()=>aim=null;
for(const key of ['contextmenu','dragstart','selectstart'])$('game').addEventListener(key,e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(open()||e.target.matches('input,select,a')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)down()}
 if(e.code==='KeyA'||e.code==='KeyD')walk.add(e.code==='KeyA'?'left':'right');
 if(moving()&&e.code.startsWith('Arrow'))s.yaw=B.clamp(s.yaw+(e.code==='ArrowRight'?.035:-.035),-.57,.57);
 if(e.code==='KeyF'&&!e.repeat)engine.twitch();
 if(e.code==='KeyC'&&!e.repeat&&!$('view').hidden)$('camera').click()
});
window.addEventListener('keyup',e=>{if(e.code==='Space'&&pressed)up();if(e.code==='KeyA'||e.code==='KeyD')walk.delete(e.code==='KeyA'?'left':'right')});
window.addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{stop();last=0});
function frame(now){
 const dt=last?Math.min(.25,(now-last)/1000):0;last=now;
 if(!open()&&!document.hidden){
  acc+=dt;s.walk=Number(walk.has('right'))-Number(walk.has('left'));
  while(acc>=1/60){if(charge)s.charge=Math.min(1,s.charge+.8/60);engine.step(1/60);acc-=1/60}
  if(now-lastDraw>=(s.quality==='high'?15:s.quality==='low'?40:31)||s.phase!==previous){
   view.draw(s);sync();lastDraw=now
  }
 }
 requestAnimationFrame(frame)
}
sync();requestAnimationFrame(frame);
})();
