(()=>{'use strict';
const by=id=>document.getElementById(id),p=by('pusulaView');
if(p){
 const bar=document.createElement('nav');bar.className='switch10';bar.setAttribute('aria-label','Mera görünümü');
 const target=key=>key==='forecast'?by('insightV10')||by('fit995')||p.querySelector('section:not(.shore-heading)'):key==='info'?by('placeV10'):p.querySelector('.shore-heading');
 p.querySelector('.shore-heading')?.after(bar);
 p.dataset.panel='flow';
 window.hpPanel10=key=>{
  for(const b of bar.children)b.setAttribute('aria-pressed',String(b.dataset.key===key));
  requestAnimationFrame(()=>{
   if(key==='map')mapInstance?.invalidateSize();
   if(!p.classList.contains('hidden'))target(key)?.scrollIntoView({block:'start',behavior:'instant'})
  })
 };
 for(const [key,t] of Object.entries({map:'Harita',forecast:'Tahmin',info:'Mera bilgisi'})){
  const b=document.createElement('button');b.textContent=t;b.type='button';b.dataset.key=key;
  b.setAttribute('aria-pressed',String(key==='map'));b.onclick=()=>window.hpPanel10(key);bar.append(b)
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('#note999'))window.hpPanel10('info');
  if(e.target.closest('[data-hpnav="PUSULA"]'))window.hpPanel10('map')
 },true);
 const times=p.querySelector('.times10');if(times)times.addEventListener('click',e=>e.target.closest('button')?.scrollIntoView({inline:'center',block:'nearest'}))
}
function readHour(slider){
 const plot=slider.closest('.plot999'),i=Number(slider.value),value=JSON.parse(slider.dataset.hours)[i],x=5+290*i/Math.max(1,slider.max);
 slider.setAttribute('aria-valuetext',value);plot.querySelector('output').textContent=value;
 const cursor=plot.querySelector('.cursor10');cursor.setAttribute('visibility','visible');for(const a of ['x1','x2'])cursor.setAttribute(a,x)
}
document.addEventListener('input',e=>{if(e.target.matches('.seek10'))readHour(e.target)});
function point(e){
 const svg=e.target.closest('.plot999 svg');if(!svg)return;
 const r=svg.getBoundingClientRect(),slider=svg.parentElement.querySelector('.seek10');
 slider.value=Math.round(((e.clientX-r.left)*300/r.width-5)*slider.max/290);readHour(slider)
}
document.addEventListener('pointerdown',point);
document.addEventListener('pointermove',e=>{if(e.buttons)point(e)});
})();