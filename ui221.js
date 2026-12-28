(()=>{
'use strict';
const t=(a,b)=>document.documentElement.lang==='en'?b:a;
const add=(p,tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;p.append(n);return n};
function button(p,title,fn,cls='chip17'){
 const b=add(p,'button',title,cls);b.type='button';b.onclick=fn;return b
}
const reduced=()=>document.documentElement.matches('.calm22,.hp53-still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
function profile(p,id){
 const head=p.querySelector('.pub-profile');if(!head)return;
 const bound=localStorage.getItem('hp18_device_owner')||localStorage.getItem('hp10_sync_owner');
 if(bound&&bound!==id)return;
 const card=add(p,'section',null,'record221');head.after(card);
 add(card,'small',t('AV KARNEM · SADECE BU CİHAZ','TRIP STATS · THIS DEVICE ONLY'));
 const filter=add(card,'div',null,'filter221'),body=add(card,'div');
 const data=read('v5_sessions',[]);
 const rows=(Array.isArray(data)?data:[]).filter(x=>Number.isFinite(x?.start)&&Number.isFinite(x.end)&&x.start<=x.end&&x.end<=Date.now()&&Number.isInteger(x.count)&&x.count>=0);
 window.HP222?.annual(card,rows);
 window.hpRC?.stats(card,rows);
 function paint(days){
  for(const b of filter.children)b.setAttribute('aria-pressed',String(+b.dataset.period===days));
  body.replaceChildren();
  const items=rows.filter(x=>!days||x.end>=Date.now()-days*86400000);
  const fish=items.reduce((sum,x)=>sum+x.count,0),wins=items.filter(x=>x.count>0).length;
  const grid=add(body,'div',null,'totals221');
  for(const [value,name] of [[items.length,t('Av','Trips')],[fish,t('Balık','Fish')],[items.length?Math.round(100*wins/items.length)+'%':'—',t('Verimli av','Success')]]){
   const item=add(grid,'div');add(item,'b',value);add(item,'small',name)
  }
  add(body,'small',items.length?t('En az bir balıkla sonuçlanan avların oranı.','Share of trips with at least one catch.'):t('Av modunda bitirdiğin avlar burada görünür.','Finish a trip in trip mode to see it here.'));
  const badges=add(body,'div',null,'badges221');
  for(const [label,value,target] of [[t('İlk av','First trip'),items.length,1],[t('Müdavim','Regular'),items.length,10],[t('Kaşif','Explorer'),new Set(items.map(x=>x.area?.trim?.().toLocaleLowerCase('tr')).filter(Boolean)).size,3],[t('Geri salım','Catch and release'),items.filter(x=>x.released>0).length,1]]){
   const unlocked=value>=target;
   const tag=add(badges,'span',(unlocked?'◆ ':'')+label+(unlocked?'':' · '+value+'/'+target));tag.classList.toggle('earned221',unlocked)
  }
 }
 for(const [days,name] of [[0,t('Tümü','All time')],[30,t('30 gün','30 days')],[90,t('90 gün','90 days')]])button(filter,name,()=>paint(days)).dataset.period=days;
 paint(0)
}
function map(){
 const card=document.querySelector('.map11'),name=document.getElementById('shoreHeadingName'),grip=document.querySelector('.grip11');
 if(!card||!name||!grip)return;
 const b=button(card,'',()=>grip.click(),'peek221');
 const label=add(b,'b');add(b,'small',t('Mera bilgisi ↑','Spot details ↑'));
 const sync=()=>{label.textContent=name.textContent;b.hidden=!card.classList.contains('expanded16')};
 const observer=new MutationObserver(sync);observer.observe(name,{subtree:true,characterData:true,childList:true});observer.observe(card,{attributes:true,attributeFilter:['class']});sync();
 let y;b.addEventListener('touchstart',e=>y=e.touches[0]?.clientY,{passive:true});
 b.addEventListener('touchend',e=>{if(y-e.changedTouches[0].clientY>36){if(e.cancelable)e.preventDefault();grip.click()}},{passive:false});
 const exit=()=>{if(card.classList.contains('expanded16'))card.querySelector('.zoom16')?.click()};
 document.addEventListener('click',e=>{if(e.target.closest('dialog.spot221 button:not(header button)')&&card.classList.contains('expanded16'))exit()},true)
}
function settings(){
 const push=document.getElementById('hpPushStatus')?.closest('details');
 const field=document.getElementById('pref22quiet')?.closest('details');
 if(!push||!field||push.id==='center221')return;
 push.id='center221';push.querySelector('summary').textContent=t('Bildirim merkezi','Notification centre');
 field.querySelector('summary').textContent=t('Saha modu ve görünüm','Field mode and appearance');
 const panel=add(push,'section',null,'field22');
 add(panel,'h3',t('Hatırlatmalar ve sessiz saatler','Reminders and quiet hours'));
 for(const id of ['maintenance','weather','quiet'])panel.append(field.querySelector('#pref22'+id).parentElement);
 panel.append(field.querySelector('.row22'),field.querySelector('small'),field.querySelector('#alarm22').parentElement);
 button(panel,t('Mera bildirimini yönet','Manage fishing alert'),()=>{
  window.hpOpen17('PUSULA');
  requestAnimationFrame(()=>{
   window.hpPanel10('map');const w=document.getElementById('watch994');
   for(let n=w;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
   w?.scrollIntoView({block:'center'})
  })
 });
 document.getElementById('backup15')?.before(push);
 if(openCenter){openCenter=false;push.open=true;requestAnimationFrame(()=>push.scrollIntoView({block:'start'}))}
}
let openCenter=false;
function bell(){
 const host=document.querySelector('#hp53home .coast95');if(!host)return;
 const b=button(host,'',()=>{openCenter=true;window.hpOpen17('SETTINGS')},'bell221');
 b.setAttribute('aria-label',t('Bildirim merkezi','Notification centre'));
 b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 6-3 8h18c0-2-3-1-3-8M10 20q2 2 4 0M12 2v1"/></svg>'
}
function home(box){
 const strip=box.querySelector('.strip17'),lure=box.querySelector('.hp-today-lure');
 if(!strip||!lure||lure.closest('details'))return;
 const wrap=add(box,'details',null,'fold15 lure221');strip.after(wrap);
 add(wrap,'summary',t('Yem ve teknik','Lure and retrieve'));
 for(const n of box.querySelectorAll('.hp-today-lure,.hp-today-how,.hp-today-bag'))wrap.append(n)
}
window.HP221={profile,settings,home,reduced};
document.addEventListener('DOMContentLoaded',()=>{map();bell()});
})();
