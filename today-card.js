/* Hobidaş Pusula V10.1 · Ana sayfa "Bugün" kartı.
   Kullanıcıdan seçim istemeden yakındaki meraları, sezonu, zemini ve 24 saatlik hava modelini birleştirir.
   Tek öneri gösterir: mera + saat + tür + sahte yem. Çantada olmasa da önerir. */
(()=>{'use strict';
const el=id=>document.getElementById(id),E=v=>typeof escapeHtml==='function'?escapeHtml(String(v??'')):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SKIP=new Set(['eskina','minekop','kalkan']); // yasal durumu belirsiz türler ana öneride gösterilmez
const RADIUS=35,MAX_SPOTS=6;
let day=0,seq=0,timer=0,last=null,lastAt=0;
function home(){return el('hp53home')}
function mount(){
 const h=home();if(!h)return null;
 let box=el('hpToday');
 if(!box){
  box=document.createElement('section');box.id='hpToday';box.className='hp-today';box.setAttribute('aria-live','polite');
  const anchor=h.querySelector('.hp-home-advice-heading')||h.querySelector('.hp54-sea');
  anchor?anchor.before(box):h.append(box);
  // Eski "Bugün nasıl avlanalım?" kartı bu kartla birleşti.
  for(const n of h.querySelectorAll('.hp-home-advice-heading,.hp54-rec'))n.hidden=true;
  box.addEventListener('click',onClick);
 }
 return box;
}
function dayRange(now,offset){
 const start=Math.floor((now+10800000)/86400000)*86400000-10800000+offset*86400000;
 return {from:Math.max(start,Math.floor(now/3600000)*3600000),until:start+86400000,month:new Date(start+10800000).getUTCMonth()+1}
}
function tabs(box){
 const en=document.documentElement.lang==='en';
 const bar=document.createElement('div');bar.className='day101';bar.setAttribute('role','group');bar.setAttribute('aria-label',en?'Fishing day':'Av günü');
 (en?['Today','Tomorrow']:['Bugün','Yarın']).forEach((label,i)=>{
  const b=document.createElement('button');b.type='button';b.dataset.today='day';b.dataset.day=i;b.textContent=label;
  b.setAttribute('aria-pressed',String(i===day));bar.append(b)
 });
 box.prepend(bar)
}
function waterFresh(){try{return localStorage.getItem('hp_home_water')==='fresh'}catch{return false}}
function hhmm(t){return String(t||'').slice(11,16)}
function name(id){return String((typeof species!=='undefined'&&species[id]?.[0])||id).replace(/\s*\(.*\)$/,'')}
function art(id){try{return window.HP6Art?.fish(id)||''}catch{return ''}}
async function rowsFor(s,range){
 const b=await fetchBundle(s);const times=b?.w?.hourly?.time||[];const P=window.HP94.parseTime;
 return times.map((t,i)=>hourData(b,i)).filter(x=>{const t=P(x?.time);return x&&Number.isFinite(t)&&t>=range.from&&t<range.until});
}
async function evaluate(s,range){
 const picks=window.HPSeason.top(s,range.month,12).filter(p=>!SKIP.has(p.id)).slice(0,3);
 if(!picks.length)return {s,none:'season'};
 let rows;try{rows=await rowsFor(s,range)}catch{return {s,none:'weather'}}
 if(!rows.length)return {s,none:'weather'};
 let best=null;
 for(const p of picks){
  const w=window.HP94.bestWindow(rows,s,p.id,HPForecast.conditions);if(!w)continue;
  const rank=w.rank+p.season*6+p.hab*2-(s.distanceKm||0)*.15;
  if(!best||rank>best.rank)best={s,p,w,rank,rows};
 }
 return best||{s,none:rows.length>=2&&rows.every(x=>HPForecast.conditions(x,s)?.hazard)?'hazard':'noWindow'};
}
async function compute(){
 const box=mount();if(!box)return;
 const run=++seq;last=null;lastAt=Date.now();
 home()?.classList.remove('hp-today-ready');
 for(const f of ['spot','fish','alt','altFish'])delete box.dataset[f];
 if(typeof state==='undefined'||state.locationSource==='demo'){render(box,{prompt:true});return}
 const fresh=waterFresh(),range=dayRange(Date.now(),day);
 const all=getSpotsSortedByDistance().filter(s=>!!s.fresh===fresh);
 const near=all.filter(s=>s.distanceKm<=RADIUS).slice(0,MAX_SPOTS);
 if(!near.length){render(box,{empty:true,fresh});return}
 box.innerHTML='<p class="hp-today-wait">Yakındaki meralar değerlendiriliyor…</p>';tabs(box);
 const out=[];
 for(let i=0;i<near.length;i+=3){
  out.push(...await Promise.all(near.slice(i,i+3).map(s=>evaluate(s,range).catch(()=>({s,none:'weather'})))));
  if(run!==seq)return;
 }
 const ok=out.filter(r=>r.w).sort((a,b)=>b.rank-a.rank);
 const result=ok.length?{ranked:ok,main:ok[0],alt:ok.find(r=>r.s.id!==ok[0].s.id)||null}:{blocked:out.some(r=>r.none==='hazard'),noWeather:out.every(r=>r.none==='weather')};
 last=result;lastAt=Date.now();render(box,result);
}
function num(v,d=0){return Number.isFinite(v)?(+v).toFixed(d).replace('.',','):''}
function weatherLine(x,s){
 if(!x)return '';
 const parts=[];
 if(Number.isFinite(x.wind))parts.push('Rüzgâr '+num(x.wind)+' km/sa');
 if(!s.fresh&&Number.isFinite(x.wave))parts.push('Dalga '+num(x.wave,1)+' m');
 if(Number.isFinite(x.temp))parts.push('Hava '+num(x.temp)+' °C');
 if(!s.fresh&&Number.isFinite(x.sea))parts.push('Su '+num(x.sea)+' °C');
 return parts.length?'<p class="hp-today-wx">'+E(parts.join(' · '))+'</p>':'';
}
/* Av sonucu sorusu. Kullanıcı öneriyi açtıysa ("Merayı aç" / "Tüm öneriler") öneri saklanır.
   Önerilen saat bitince kart "Gittin mi?" diye sorar. Cevap kişisel av kayıtlarına (v94_av_results) yazılır;
   HP995.fit bu kayıtları o meranın geçmiş puanında kullanır. Şimdilik yalnız bu cihazda; giriş yapan kullanıcıda
   mevcut eşitleme (hpSync999) devreye girer. */
const PENDING='hp_today_pending',ASK_HOURS=48;
let thanks=0;
function pending(){try{return JSON.parse(localStorage.getItem(PENDING))}catch{return null}}
function setPending(v){try{v?localStorage.setItem(PENDING,JSON.stringify(v)):localStorage.removeItem(PENDING)}catch{}}
function remember(box){
 const r=last?.main;if(!r||r.s.id!==box.dataset.spot)return;
 const P=window.HP94.parseTime,start=P(r.w.start),end=P(r.w.end);if(!Number.isFinite(start)||!Number.isFinite(end))return;
 const lure=window.HPLure?.pick(r.p.id,window.HPLure.context(r.w.first,r.s,window.HP94.light(r.w.first)),[])?.main;
 setPending({predicted222:Date.now(),plan999:r.w.value,spot:r.s.id,spotName:r.s.name,fish:r.p.id,start,end,lure:lure?window.HPLure.line(lure):''});
}
function askHtml(){
 if(Date.now()<thanks)return '<div class="hp-today-ask"><p>Kaydedildi. Teşekkürler.</p><small>Sonraki öneriler bu kayda göre ayarlanır.</small></div>';
 const q=pending();if(!q)return '';
 const now=Date.now();
 if(!Number.isFinite(q.end)||now-q.end>ASK_HOURS*3600000){setPending(null);return ''}
 if(now<q.end)return '';
 return '<div class="hp-today-ask"><p>'+E(q.spotName)+' · '+E(name(q.fish))+' için gittin mi?</p>'+
  '<div><button type="button" data-today="result" data-result="1">Tuttum</button><button type="button" data-today="result" data-result="0">Tutmadım</button><button type="button" data-today="result" data-result="skip">Gitmedim</button></div></div>';
}
function saveResult(v){
 const q=pending();if(!q)return;if(v==='skip'){setPending(null);return}
 if(!['0','1'].includes(v)||!Number.isFinite(q.start)||!Number.isFinite(q.end)||q.end<=q.start||q.end>Date.now())return;
 if(typeof read!=='function'||typeof write!=='function'||!Object.hasOwn(window.HP94.RULES,q.fish))return;
 const minutes=Math.max(5,Math.min(1440,Math.round((q.end-q.start)/60000)));
 const rows=read('v94_av_results',[]),list=Array.isArray(rows)?rows:[];
 if(list.some(r=>r.spotId===q.spot&&r.species===q.fish&&r.at===q.start)){setPending(null);return}
 const id=globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(36).slice(2);
 if(write('v94_av_results',[...list,{id,spotId:q.spot,species:q.fish,at:q.start,minutes,count:v==='1'?1:0,method:'Bugün kartı',lure:String(q.lure||'').slice(0,100),model:null,...(q.predicted222<=q.start&&Number.isFinite(q.plan999)?{predicted222:q.predicted222,plan999:q.plan999}:{})}])){setPending(null);thanks=Date.now()+8000;window.dispatchEvent(new Event('hp-session-saved'))}
 else window.showToast?.('Kayıt yapılamadı. Tekrar dene.');
}
function render(box,r){
 // Öneri hazırken ana sayfadaki "en yakın mera" ve hava kartı gizlenir (today.css).
 home()?.classList.toggle('hp-today-ready',!!r.main);
 home()?.classList.toggle('waiting15',!!r.prompt);
 draw(box,r);
 if(!r.prompt&&!r.empty){
  const k=box.querySelector('.hp-today-k');if(k)k.textContent=day?'YARIN İÇİN ÖNERİ':'BUGÜN İÇİN ÖNERİ';
  tabs(box)
 }
 if(r.main){window.HPCoast?.recommend(box,r.ranked,day);window.HP16?.home(box,r.main);window.HP17?.home(box,r.main,day);window.HP221?.home(box);
 box.querySelector('.start17')?.addEventListener('click',()=>{if(!read('v5_live',null))remember(box)},{capture:true})}
 window.HP222?.home(box);window.hp3.home(box,r);
 const ask=askHtml();if(ask)box.insertAdjacentHTML('afterbegin',ask);
}
function draw(box,r){
 if(r.prompt){box.innerHTML='<small class="hp-today-k">BUGÜN İÇİN ÖNERİ</small><h2>Konumunu seç, sana en yakın merayı önereyim.</h2><div class="hp-today-actions"><button type="button" data-today="gps">Konumu kullan</button><button type="button" data-today="pick">Haritadan seç</button></div>';return}
 if(r.empty){box.innerHTML='<small class="hp-today-k">BUGÜN İÇİN ÖNERİ</small><h2>35 km içinde kayıtlı '+(r.fresh?'tatlı su':'deniz')+' merası yok.</h2><div class="hp-today-actions"><button type="button" data-today="pick">Haritadan seç</button></div>';return}
 if(!r.main){box.innerHTML='<small class="hp-today-k">BUGÜN İÇİN ÖNERİ</small><h2>'+(r.blocked?(day?'Yarın':'Bugün')+' kıyı riskli görünüyor.':r.noWeather?'Hava verisine ulaşılamadı.':(day?'Yarın':'Bugün')+' için uygun iki saat bulunamadı.')+'</h2><p class="hp-today-how">'+(r.blocked?'Rüzgâr veya dalga yüksek. Ava çıkma.':'Biraz sonra yeniden dene.')+'</p><div class="hp-today-actions">'+(r.noWeather?'<button type="button" data-today="retry">Tekrar dene</button>':'')+'<button type="button" data-today="forecast">7 günlük tahmin</button></div>';return}
 const {s,p,w}=r.main;
 const phase=window.HP94.light(w.first),ctx=window.HPLure.context(w.first,s,phase);
 const lure=window.HPLure.pick(p.id,ctx,typeof gear!=='undefined'?gear:[]);
 const cond=w.value>=75?'Rahat koşul':w.value>=55?'Orta koşul':'Zor koşul';
 const main=lure?.main;
 const bag=main?.bag?.length?'<span class="hp-today-bag on">Çantanda var · '+E(main.bag[0])+'</span>':'<span class="hp-today-bag">Çantanda yok</span>';
 const alt=r.alt?'<button type="button" class="hp-today-alt" data-today="alt">Yakında: '+E(r.alt.s.name)+' · '+E(name(r.alt.p.id))+' · '+E(hhmm(r.alt.w.start))+' ›</button>':'';
 const caution=lure?.caution?'<p class="hp-today-warn">'+E(lure.caution)+'</p>':'';
 box.dataset.spot=s.id;box.dataset.fish=p.id;box.dataset.alt=r.alt?.s.id||'';box.dataset.altFish=r.alt?.p.id||'';
 box.innerHTML='<small class="hp-today-k">BUGÜN İÇİN ÖNERİ</small>'+
  '<h2>'+E(s.name)+'</h2>'+
  '<p class="hp-today-meta">'+(Number.isFinite(s.distanceKm)?E(s.distanceKm.toFixed(1).replace('.',','))+' km · ':'')+E(hhmm(w.start))+'–'+E(hhmm(w.end))+' · '+cond+'</p>'+
  '<div class="hp-today-fish">'+art(p.id)+'<div><b>'+E(name(p.id))+'</b><small>'+E(window.HPSeason.LEVEL[p.season])+'</small></div></div>'+
  (main?'<p class="hp-today-lure"><b>'+E(window.HPLure.line(main))+'</b>'+(lure.color?'<br><span>Renk: '+E(lure.color)+'</span>':'')+'</p><p class="hp-today-how">'+E(main.how)+'</p>'+bag:'')+
  caution+
  '<div class="hp-today-actions"><button type="button" data-today="open">Merayı aç</button><button type="button" data-today="advice">Tüm öneriler</button></div>'+alt+
  '<button type="button" class="hp-today-more" data-today="more">Diğer meraları karşılaştır ›</button>'+
  '<details class="hp-today-note"><summary>'+(document.documentElement.lang==='en'?'Weather and scoring':'Hava ve puan ayrıntıları')+'</summary>'+weatherLine(w.first,s)+'<p>35 km içindeki en yakın 6 noktada hava, sezon, kıyı ve mesafeyi karşılaştırıyoruz. Çantandaki ekipman seçimi değiştirmez. Keşif noktalarında erişimi ve av kurallarını kontrol et.</p></details>';
}
function useSpot(id,fish){
 if(fish&&typeof target!=='undefined'){try{target=fish}catch{}}
 if(id&&typeof selectSpotById==='function')selectSpotById(id);
}
function onClick(e){
 const b=e.target.closest('[data-today]');if(!b)return;const box=el('hpToday'),go=window.hpOpen17;
 switch(b.dataset.today){
  case 'retry':schedule(0);break;
  case 'day':if(day!==Number(b.dataset.day)){day=Number(b.dataset.day);schedule(0)}break;
  case 'gps':window.detectUserLocation?.();break;
  case 'pick':go?.('PICK21');break;
  case 'forecast':go?.('FORECAST');break;
  case 'more':document.querySelector('.launch99')?.click();break;
  case 'result':saveResult(b.dataset.result);if(last)render(box,last);else schedule(0);if(thanks)setTimeout(()=>{if(last)render(box,last)},8200);break;
  case 'open':remember(box);useSpot(box.dataset.spot,box.dataset.fish);go?.('PUSULA');break;
  case 'alt':useSpot(box.dataset.alt,box.dataset.altFish);go?.('PUSULA');break;
  case 'advice':remember(box);useSpot(null,box.dataset.fish);if(window.hpOpenAdviceFor)window.hpOpenAdviceFor(box.dataset.spot,box.dataset.fish);else go?.('HOME_ADVICE');break;
 }
}
// Giriş yapmamış kullanıcıya boş "Arkadaşlarından haberler" kutusu gösterilmez (today.css .hp-feed-guest).
let feedWatch=null;
function feedCheck(){
 const f=home()?.querySelector('.hp-home-feed'),inner=el('hp54feed');if(!f||!inner)return;
 f.classList.toggle('hp-feed-guest',/giriş yap|sign in|log in/i.test(inner.textContent||''));
 if(feedWatch?.node!==inner&&typeof MutationObserver==='function'){feedWatch?.disconnect();feedWatch=new MutationObserver(feedCheck);feedWatch.node=inner;feedWatch.observe(inner,{childList:true,subtree:true,characterData:true})}
}
function schedule(delay=700){seq++;feedCheck();clearTimeout(timer);timer=setTimeout(()=>{compute().catch(err=>console.warn('Bugün kartı',err))},delay)}
window.addEventListener('hp-position',()=>schedule());
window.addEventListener('hp-home-water-change',()=>{last=null;schedule(200)});
window.addEventListener('load',()=>schedule(1200),{once:true});
setInterval(()=>{if(!document.hidden&&!home()?.hidden&&Date.now()-lastAt>15*60000)schedule(0)},60000);
window.addEventListener('online',()=>schedule(100));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastAt>900000)schedule(0)});
window.hpTodayRefresh=()=>schedule(0);
})();
