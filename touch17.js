(()=>{
'use strict';
const $=s=>document.querySelector(s),page=()=>document.body.dataset.hp54page||'HOME';
function add(p,t,c='',text=''){const x=document.createElement(t);x.className=c;x.textContent=text;p.append(x);return x}
function button(p,label,fn){const b=add(p,'button','tile17',label);b.type='button';b.onclick=fn;return b}
function sheet(title){
 const d=add(document.body,'dialog','sheet17');d.setAttribute('aria-label',title);
 const h=add(d,'header');add(h,'strong','',title);button(h,'Kapat',()=>d.close());
 d.onclose=()=>d.remove();d.showModal();return d
}
window.hpInvite17=(spot,done)=>{
 const d=sheet('Ava davet et');add(d,'h3','',spot.name);
 const day=add(d,'input'),hour=add(d,'input');
 day.type='date';hour.type='time';day.required=hour.required=true;
 day.setAttribute('aria-label','Av tarihi');hour.setAttribute('aria-label','Başlama saati');
 const date=n=>new Date(Date.now()+10800000+n*86400000).toISOString().slice(0,10);
 day.min=day.value=date(0);
 function choices(title,field,values){
 add(d,'b','',title);const group=add(d,'div','tiles17');d.append(field);
 for(const [label,val] of values)button(group,label,()=>{field.value=val;field.oninput()});
 field.oninput=()=>Array.from(group.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(field.value===values[i][1])));field.oninput()
 }
 choices('Gün',day,[['Bugün',date(0)],['Yarın',date(1)]]);
 choices('Saat · Türkiye',hour,[['Sabah 06.00','06:00'],['Öğlen 12.00','12:00'],['Akşam 18.00','18:00'],['Gece 21.00','21:00']]);
 const note=add(d,'p','','Göndermeden önce mesajı düzenleyebilirsin.');
 button(d,'Mesaja ekle',()=>{if(!day.reportValidity()||!hour.reportValidity())return;
 const t=new Date(day.value+'T'+hour.value+'+03:00');if(!(t>Date.now())){note.textContent='Gelecek bir saat seç.';return}
 d.close();done(t.toLocaleDateString('tr-TR',{weekday:'short',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Istanbul'})+' '+hour.value+' TSİ')}).classList.add('primary17')
};
function pick(s){
 const opts=Array.from(s.options).filter(o=>!o.hidden&&!o.parentElement.hidden);
 if(!opts.length)return;
 const d=sheet(s.getAttribute('aria-label')||s.labels?.[0]?.firstChild?.nodeValue?.trim()||s.title||'Seçim yap');
 const search=opts.length>8?add(d,'input'):null,grid=add(d,'div','tiles17'),empty=add(d,'p');
 const norm=v=>v.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const rows=opts.map(o=>({o,name:(o.parentElement.label?o.parentElement.label+' · ':'')+(o.label||'Tümü')}));
 function paint(){
 grid.replaceChildren();const q=norm(search?.value||'');
 for(const {o,name} of rows){if(!norm(name).includes(q))continue;
 const b=button(grid,name,()=>{d.close();if(!s.isConnected||o.selected||o.index<0)return;s.selectedIndex=o.index;
 s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))});
 b.disabled=o.disabled||o.parentElement.disabled;b.setAttribute('aria-pressed',String(o.selected))
 }
 empty.textContent=grid.children.length?'':'Eşleşme bulunamadı.'
 }
 if(search){search.type='search';search.placeholder='Seçenek ara';search.oninput=paint}
 paint();if(!search)grid.querySelector('[aria-pressed=true]')?.focus()
}
const select=e=>e.target instanceof HTMLSelectElement&&!e.target.disabled&&!e.target.multiple&&e.target.size<=1&&!e.target.closest('#meraMap');
let tap;
document.addEventListener('touchstart',e=>{tap=select(e)&&e.touches.length===1?e.touches[0]:null},{capture:true,passive:true});
document.addEventListener('touchend',e=>{const a=tap;tap=null;const b=e.changedTouches[0];if(a&&select(e)&&e.cancelable&&Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)<9){e.preventDefault();pick(e.target)}},{capture:true,passive:false});
document.addEventListener('mousedown',e=>{if(e.button===0&&select(e))e.preventDefault()},true);
document.addEventListener('click',e=>{if(select(e)){e.preventDefault();pick(e.target)}},true);
const map=$('#btnPickUserLoc')?.parentElement,layers=$('#layerBtnStreet')?.parentElement;
if(map&&layers&&map.parentNode===layers.parentNode){
 const fold=document.createElement('details');fold.className='fold17';map.before(fold);add(fold,'summary','','Konum seç ve haritayı değiştir');fold.append(map,layers)
}
const switches=$('.switch10');
if(switches){
 const hint=add(switches,'small','hint17');
 const explain=()=>hint.textContent=({map:'Haritadan veya listeden mera seç. Ardından Tahminler’e geç.',forecast:'Önce saatleri karşılaştır. Puan, koşulların uygunluğunu gösterir.',info:'Kıyıyı tanı, hedef türü ve kullanacağın yemi seç.'})[$('#pusulaView').dataset.panel]||'';
 new MutationObserver(explain).observe($('#pusulaView'),{attributes:true,attributeFilter:['data-panel']});explain()
}
const tabs=Array.from(document.querySelectorAll('.hp53-nav [data-hpnav]')).map(b=>b.dataset.hpnav);
const stack=[],ai=()=>$('.hp61-ai:not([hidden])'),visible=()=>ai()?'FISH_AI':page();
let previous=page(),reverse=false,dir=1;
function animate(el){
 if(!el?.animate||document.documentElement.classList.contains('hp53-still')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 el.animate([{opacity:.48,transform:'translateX('+dir*28+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:255,easing:'cubic-bezier(.2,.8,.25,1)'})
}
new MutationObserver(()=>{
 const next=page();if(previous===next)return;
 if(!reverse){stack.push([previous,windowScroll]);if(stack.length>30)stack.shift();dir=tabs.indexOf(next)<tabs.indexOf(previous)?-1:1}
 reverse=false;previous=next;windowScroll=0;
 animate($(({HOME:'#hp53home',PUSULA:'#pusulaView',ACADEMY:'#hp55academy',ADVICE:'#hp54advice',JOURNAL:'#journalView'})[next]||'#v4module'))
}).observe(document.body,{attributes:true,attributeFilter:['data-hp54page']});
let windowScroll=scrollY;window.addEventListener('scroll',()=>windowScroll=scrollY,{passive:true});
function back(){
 const last=stack.pop();if(!last&&page()==='HOME')return;
 reverse=true;dir=-1;window.hpOpen17(last?.[0]||'HOME');requestAnimationFrame(()=>scrollTo(0,last?.[1]||0))
}
let start;
document.addEventListener('touchmove',e=>{
 if(!start)return;
 if(e.touches.length!==1){start=null;return}
 const p=e.touches[0],dy=Math.abs(p.clientY-start.y);
 if(dy>16&&dy>Math.abs(p.clientX-start.x))start=null
},{passive:true});
document.addEventListener('touchstart',e=>{
 start=null;if(e.touches.length!==1||window.visualViewport?.scale>1.01)return;
 const t=e.target;if(t.closest('#meraMap,.leaflet-container,input,textarea,select,video,audio,canvas,iframe,[contenteditable=true],.bubble96,.times10,.plot999,.story96'))return;
 for(let n=t;n&&n!==document.body;n=n.parentElement)if(n.scrollWidth>n.clientWidth+5&&/auto|scroll/.test(getComputedStyle(n).overflowX))return;
 const a=e.touches[0];start={x:a.clientX,y:a.clientY,at:Date.now(),tab:visible(),dialog:t.closest('dialog[open]'),overlay:t.closest('.hp54-overlay')}
},{passive:true});
document.addEventListener('touchcancel',()=>start=null,{passive:true});
document.addEventListener('touchend',e=>{
 const a=start;start=null;if(!a||!e.changedTouches.length||e.touches.length||Date.now()-a.at>750||a.tab!==visible()||getSelection()?.toString())return;
 const dx=e.changedTouches[0].clientX-a.x,dy=e.changedTouches[0].clientY-a.y;
 if(Math.abs(dx)<Math.max(62,innerWidth*.15)||Math.abs(dx)<Math.abs(dy)*1.8)return;
 const right=dx>0;
 if(a.dialog){if(right&&a.dialog.open){if(Array.from(a.dialog.querySelectorAll('input,textarea')).some(x=>x.type==='file'?x.files?.length:x.type!=='hidden'&&x.type!=='search'&&x.value!==x.defaultValue))return;
 if(a.dialog.requestClose)a.dialog.requestClose();else if(a.dialog.dispatchEvent(new Event('cancel',{cancelable:true})))a.dialog.close()}return}
 if($('dialog[open]'))return;
 if(a.overlay&&!ai()){if(right)a.overlay.querySelector('.hp54-close')?.click();return}
 if(ai()&&ai().querySelector('img:not([hidden])'))return;
 const idx=tabs.indexOf(a.tab);
 if(right&&(a.x<48||idx<=0)){if(ai())ai().querySelector('.hp54-close')?.click();else back();return}
 if(idx<0)return;
 const next=tabs[idx+(right?-1:1)];if(!next)return;
 dir=right?-1:1;
 if(ai())ai().querySelector('.hp54-close')?.click();
 if(next!==page())window.hpOpen17(next);
 if(ai())animate(ai().querySelector('.hp54-sheet'))
},{passive:true})
})();
