(()=>{'use strict';
const el=id=>document.getElementById(id), home=el('hp53home'),more=el('hp53more'), advice=el('hp54advice'),academy=el('hp55academy');let current='HOME',lastGPS=0,busy=false,gpsStatus='Konum bekleniyor';
const terms=[['Rastgele!','Balıkçıların birbirine söylediği bereketli av dileği.'],['Mera','Balık avlanan bölge veya nokta.'],['Vuruş','Balığın sahte yeme ya da yeme saldırması.'],['Kaloma','Makinenin misinayı kontrollü bırakmasını sağlayan fren.'],['LRF','Hafif takım ve küçük sahtelerle yapılan kıyı avı.'],['Jig','Atış ve aksiyonla kullanılan ağırlıklı yapay yem.'],['Lider','Ana misinanın ucuna bağlanan, aşınmaya dayanıklı bölüm.'],['Spin','Yapay yemin atılıp sarılmasıyla yapılan av tekniği.'],['Çapari','Birden fazla iğneli, sürü balıklarına yönelik takım.'],['Aksiyon','Sahte yeme kamış veya sarım ile verilen hareket.']];
const term=terms[Math.floor(Math.random()*terms.length)];el('hp53term').textContent=term[0];el('hp53meaning').textContent=term[1];const close=()=>{el('hp53splash').hidden=true};el('hp53skip').onclick=close;let delay22=1800;try{if(localStorage.getItem('hp22_seen'))delay22=550;localStorage.setItem('hp22_seen','1')}catch{}setTimeout(close,delay22);;
const E=escapeHtml;
const actions=[['FORECAST','fa-cloud-sun','7 günlük tahmin','Av zamanını planla'],['COMPARE','fa-crosshairs','Mera bulucu','Kıyıları karşılaştır'],['ADVICE','fa-compass','Av önerileri','Mera ve takıma göre'],['ACADEMY','fa-book-open','Bilgi ve eğitim','40 teknik rehber'],['FISH_AI','fa-camera','Balığı tanı','Fotoğraftan tür analizi'],['JOURNAL','fa-book','Av günlüğüm','Kişisel saha kayıtların'],['GUIDE','fa-fish','Balık rehberi','Türler ve teknikler'],['GAME','fa-gamepad','Boğazda Olta','7 mera · 3D kıyı avı'],['SETTINGS','fa-gear','Ayarlar','Bildirimler ve yedekleme']];
const icon=i=>`<i class="fa-solid ${i}" aria-hidden="true"></i>`;
const menuButton=el('hp54menu');const head=menuButton.parentElement;const slot=document.createElement('div');slot.id='hp54profileSlot';head.append(slot);
const menu=document.createElement('div');menu.className='hp54-overlay';menu.hidden=true;menu.innerHTML=`<section class="hp54-sheet" role="dialog" aria-modal="true" aria-labelledby="hp54MenuTitle"><div class="hp54-row"><h2 id="hp54MenuTitle">Diğer araçlar</h2><button type="button" class="hp54-close" aria-label="Kapat">×</button></div>${actions.map(([p,i,t,d])=>`<button type="button" class="hp54-option" data-go="${p}">${icon(i)}<span><b>${t}</b><small>${d}</small></span><span>›</span></button>`).join('')}<label class="hp54-motion"><input type="checkbox" id="hp53motion"> Deniz animasyonlarını azalt</label></section>`;document.body.append(menu);
for(const [key,title] of [['FORECAST','Av hazırlığı'],['ACADEMY','Saha defteri'],['GAME','Oyun ve ayarlar']]){
 const heading=document.createElement('h3');heading.className='menu-section';heading.textContent=title;
 menu.querySelector('[data-go="'+key+'"]').before(heading);
}
const gameEntry=menu.querySelector('[data-go="GAME"]');
for(const event of ['contextmenu','selectstart','dragstart']){
 gameEntry.addEventListener(event,e=>e.preventDefault());
}
function closeMenu(){menu.hidden=true;menuButton.setAttribute('aria-expanded','false')}
menuButton.onclick=()=>{menu.hidden=false;menuButton.setAttribute('aria-expanded','true');menu.querySelector('.hp54-close').focus()};menu.querySelector('.hp54-close').onclick=()=>{closeMenu();menuButton.focus()};menu.addEventListener('click',e=>{if(e.target===menu)closeMenu();const b=e.target.closest('[data-go]');if(b){closeMenu();open(b.dataset.go)}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();menuButton.focus()}});
let pendingPost=false, adviceSpecies='', lastFeed=0, feedSeq=0;
let homeWater='sea';try{if(localStorage.getItem('hp_home_water')==='fresh')homeWater='fresh'}catch{}
function homeNearest(){if(state.locationSource==="demo")return null;return getSpotsSortedByDistance().find(s=>!!s.fresh===(homeWater==='fresh'))||null}
window.hpHomeNearest=homeNearest;
function homeTarget(n){return freshwaterKeys.includes(target)===!!n.fresh?target:n.fresh?'sazan':'istavrit'}
function openHomeAdvice(){const n=homeNearest();if(!n)return open('NEAREST');adviceSpecies=homeTarget(n);if(spot().id!==n.id)selectSpotById(n.id);open('ADVICE')}
// V10.1: "Bugün" kartı seçtiği merayı ve türü doğrudan öneri sayfasına taşır.
window.hpOpenAdviceFor=(id,fish)=>{if(id&&spot().id!==id)selectSpotById(id);if(fish&&species[fish])adviceSpecies=fish;open('ADVICE')};
// V10.1: Çantada uygun takım yoksa da tür için doğru sahte yemi öner (lure-guide.js).
function lureGuideHtml(id,x,s){const L=window.HPLure;if(!L)return '';const pick=L.pick(id,L.context(x,s,window.HP94?.light(x)),gear);if(!pick)return '';const m=pick.main;return `<div class="hp-lure-guide"><p><b>${E(L.line(m))}</b></p><p class="hp54-muted">${E(m.how)} · ${E(m.when)}</p>${pick.color?`<p class="hp54-muted">Renk: ${E(pick.color)}</p>`:''}${m.bag.length?`<p>Çantanda var: ${E(m.bag.join(', '))}</p>`:''}${pick.alt.length?`<ul>${pick.alt.map(a=>`<li>${E(L.line(a))}${a.bag.length?' · çantanda var':''}</li>`).join('')}</ul>`:''}<p class="hp54-muted">${E(pick.tip)}</p>${pick.caution?`<p class="hp54-muted">⚠ ${E(pick.caution)}</p>`:''}</div>`}

function paint(){document.querySelectorAll('[data-hpnav]').forEach(b=>{const active=b.dataset.hpnav===current;b.classList.toggle('on',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});document.body.dataset.hp54page=current;window.HPV10?.visit(current);window.HPAcademy?.decorate();}
function hideExtra(){home.hidden=true;more.hidden=true;advice.hidden=true;academy.hidden=true}
function hideOld(){el('pusulaView').classList.add('hidden');el('journalView').classList.add('hidden');el('journalView').classList.remove('flex');el('v4module').classList.add('v4hidden');el('quickSaveToJournalBtn').classList.add('hidden')}
const originalSwitch=switchMainView;switchMainView=function(p){hideExtra();current=p;originalSwitch(p);paint();window.hp61Navigate?.()};
const originalPage=showPage;showPage=function(p){hideExtra();current=p;if(p!=='COMMUNITY')pendingPost=false;originalPage(p);paint();window.hp61Navigate?.()};
function open(p){if(p!=='FISH_AI'&&document.querySelector('.hp61-ai:not([hidden])'))window.hpFishAI?.close();if(p==='GAME'){location.assign('./bogaz-olta.html');return}closeMenu();if(p==='FISH_AI'){window.hpFishAI?.open();return}if(p==='HOME_ADVICE'){openHomeAdvice();return}if(p==='NEAREST'||p==='PICK21'){const n=homeNearest();if(!n||p==='PICK21'){open('PUSULA');window.hpPanel10?.('map');const fold=el('btnPickUserLoc')?.closest('details');if(fold)fold.open=true;if(state.mapMode!=='PICK_USER')toggleMapInteractionMode('PICK_USER');requestAnimationFrame(()=>el('meraMap')?.scrollIntoView({block:'center'}));return}if(n){selectSpotById(n.id);open('PUSULA')}return}if(p==='POST'){pendingPost=true;open('COMMUNITY');focusPost();return}if(p==='EVENT'){open('COMMUNITY');window.hp62Club?.('event');document.querySelector('[data-hp5="event"]')?.click();el('hp5')?.scrollIntoView({behavior:'smooth',block:'start'});return}if(p==='LOG'){quickLogCurrentSpot();return}if(p==='HOME'||p==='ADVICE'||p==='ACADEMY'){pendingPost=false;hideExtra();hideOld();current=p;page=p;(p==='HOME'?home:p==='ADVICE'?advice:academy).hidden=false;refreshHome();if(p==='HOME'){refreshFeed();window.HPAcademy.home()}else if(p==='ADVICE')renderAdvice();else window.HPAcademy.library();paint();window.hp61Navigate?.()}else{document.querySelector(`[data-v4="${p}"]`)?.click();paint()}}
window.hpOpen17=open;
function focusPost(){if(!pendingPost||current!=='COMMUNITY')return;const form=el('hpPost');if(form){pendingPost=false;const area=form.elements.area;if(!area.value)area.value=spot().name;if(window.hp62OpenCompose)window.hp62OpenCompose();else{form.scrollIntoView({behavior:'smooth',block:'start'});form.elements.body.focus({preventScroll:true})}}else if(el('hpLogin')){el('hpLogin').scrollIntoView({behavior:'smooth',block:'center'});el('hpLogin').elements.email.focus({preventScroll:true})}}
window.addEventListener('hp54composerready',focusPost);
document.querySelectorAll('[data-hpnav]').forEach(b=>b.onclick=()=>open(b.dataset.hpnav));
const sea=`<svg class="hp54-seaart" viewBox="0 0 400 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="110" fill="#9da79a"/><circle cx="310" cy="34" r="23" fill="#d6c09a"/><path d="M0 56 46 35 83 49 117 37 152 58 198 42 243 58H400V110H0Z" fill="#759480"/><path d="M0 62 62 57 121 65 166 58 236 61 286 54 400 65V110H0Z" fill="#456f58"/><path d="M0 83 70 76 145 83 226 75 303 85 400 73V110H0Z" fill="#29474b"/><g stroke="#1c4837" stroke-linejoin="round" fill="#f4edd8"><path d="m236 60 4-25h7l4 25z"/><path d="m238 35 1-7h9l2 7zM237 28l7-6 7 6z"/><path d="m240 45 8-3 1 5-10 3z" fill="#285840"/><path d="M243 28v7m3-7v7m-9 25h16"/><path d="m252 29 18-4m-17 6 20 1" fill="none" stroke-width=".7"/></g><g class="hp54-drift" stroke="#c1ccc0" stroke-width=".8" fill="none" opacity=".6"><path d="M-20 72q45-7 90 0t90 0 90 0 90 0 90 0M-10 87q45-5 90 0t90 0 90 0 90 0 90 0M-20 101q45-5 90 0t90 0 90 0 90 0 90 0"/></g><path d="M0 110 38 85 65 92 89 110Z" fill="#263a35"/><path d="M35 90 57 22 59 22 37 92" fill="#263a35"/><path d="M58 23q29 8 24 42" stroke="#d6d7c9" fill="none" stroke-width=".7"/><g class="hp54-drift" opacity=".4" fill="#a8c2b8"><path d="M345 89q9-6 17 0-8 6-17 0l-6-4v8zM373 98q6-4 12 0-6 4-12 0l-4-3v6z"/></g></svg>`;
const fishArt=`<svg class="hp54-fishart" viewBox="0 0 100 65" aria-hidden="true"><g stroke="#41584f" fill="none" stroke-width="1.2" stroke-linejoin="round"><path d="M8 29 25 32 22 18 36 26Q64 11 91 31Q77 47 37 40L22 49 25 35 8 38Z" fill="#aeb8a8"/><path d="M36 26 49 14 63 21M42 41l12 9 6-9M74 23q-5 9-1 17M28 33q30-5 59-1M30 35q21 8 41 0"/><circle cx="82" cy="28" r="2.5" fill="#334b42"/><path d="M48 28l5 3m4-5 5 3m-15 7 5 2m6-4 5 2"/></g></svg>`;
home.innerHTML=`<div class="hp54-intro"><div class="coast95"><div><small>HOBİDAŞ  /  KIYI DEFTERİ</small><h1>Bugün kıyıda</h1><span id="greet95"></span></div></div><div class="hp54-row hp54-location"><span id="hp53gps">Konum bekleniyor</span><button id="hp53gpsbtn" type="button">${icon('fa-location-dot')} Konumu yenile</button><button type="button" data-go="PICK21">Haritadan seç</button></div></div><div class="hp-home-water" role="group" aria-label="En yakın mera su türü"><button type="button" data-home-water="sea">Tuzlu su</button><button type="button" data-home-water="fresh">Tatlı su</button></div><button type="button" class="hp55-nearest" data-go="NEAREST"><span class="hp55-pin">${icon('fa-location-dot')}</span><span><small id="hp55nearestlabel">EN YAKIN MERA · GPS BEKLENİYOR</small><b id="hp53near">—</b><small id="hp53dist">Konum bekleniyor</small></span><span>›</span></button><section class="hp54-sea">${sea}<div class="hp54-seacopy"><div class="hp54-row"><div><small id="hp54status">Koşullar bekleniyor</small><h2 id="hp54verdict">Denize çıkmadan önce.</h2><p id="hp53spot">—</p></div><div class="hp54-score"><span id="hp53score">—</span><small>KIYI KOŞULU</small></div></div><p id="hp54reason" class="hp54-muted">Model verisi bekleniyor.</p><button class="hp54-link" data-go="PUSULA">Mera ve koşulları incele ›</button></div><div class="hp54-metrics"><div><small>Rüzgâr</small><b id="hp53wind">—</b></div><div><small>Dalga</small><b id="hp54wave">—</b></div><div><small>Hava</small><b id="hp53temp">—</b></div><div><small>Basınç</small><b id="hp54pressure">—</b></div></div></section><button type="button" class="hp54-share" data-go="POST"><span class="hp54-plus">+</span><span><b>Hobidaşlarla paylaş</b><small>Avın, fotoğrafın veya yeni planın</small></span><span>›</span></button><div class="hp54-section hp-home-advice-heading"><h2>Bugün nasıl avlanalım?</h2><button class="hp54-link" data-go="HOME_ADVICE">Tüm öneriler ›</button></div><button class="hp54-rec" data-go="HOME_ADVICE">${fishArt}<span><small id="hp54rectag">SAHA TAVSİYESİ</small><b id="hp54recname">Takımını seç</b><span id="hp54recdesc">Çantana göre öneriler</span><span id="hpHomeAdviceNote" class="hp-home-advice-note">Mera koşulları bekleniyor.</span></span><span aria-hidden="true">›</span></button><div id="hp55daily"></div><details class="hp-home-feed"><summary>Arkadaşlarından haberler</summary><div class="hp54-section"><button class="hp54-link" data-go="COMMUNITY">Topluluk ›</button></div><div id="hp54feed"><p class="hp54-muted">Arkadaş akışı yükleniyor…</p></div></details>`;
function selectSpecies(){const isFresh=!!spot().fresh;const all=Object.keys(species).filter(k=>freshwaterKeys.includes(k)===isFresh);
const top=window.HPSeason.top(spot(),Number(localNow().slice(5,7)),6).map(p=>p.id).filter(k=>all.includes(k));
const keys=top.length?top:all;
if(all.includes(adviceSpecies)&&!keys.includes(adviceSpecies))keys.push(adviceSpecies);if(!keys.includes(adviceSpecies))adviceSpecies=keys.includes(target)?target:keys[0];return keys}
function matching(){const x=hourData(data,activeIndex()),sp=species[adviceSpecies]||species.istavrit;return {pairs:HPForecast.pairs(gear,adviceSpecies,x,spot()),x,sp,tough:Number.isFinite(x?.wind)&&x.wind>=18||Number.isFinite(x?.current)&&x.current>=1.8}}
function renderAdvice(){selectSpecies();const {pairs,x,sp,tough}=matching();const selected=spot();const p=pairs[0],alt=pairs.find(v=>v.l.name!==p?.l.name);const marineKnown=Number.isFinite(x?.wave);const known=!!x&&Number.isFinite(x.wind);const conditions=HPForecast.conditions(x,selected),unsafe=conditions?.hazard;const context=HPForecast.speciesContext(adviceSpecies,x,selected);advice.innerHTML=`<div class="hp54-intro"><small>SAHA TAVSİYELERİ</small><h1>Doğru takım.</h1><p class="hp54-muted">${E(selected.name)} · ${known?'Model koşulları':'Hava verisi bekleniyor'}</p></div><div class="hp54-chips">${selectSpecies().map(k=>`<button type="button" class="${k===adviceSpecies?'on':''}" data-species="${E(k)}">${E(species[k][0])}</button>`).join('')}</div><section class="hp54-panel"><div class="hp54-row hp54-reverse hp-advice-species">${HP6Art.fish(adviceSpecies)}<div class="hp-advice-species-copy"><small>HEDEF TÜR</small><h2><button type="button" class="hp54-link" data-lesson="${E(adviceSpecies)}">${E(sp[0])} · Türü incele ›</button></h2><p class="hp54-muted">${E(sp[1])}</p></div></div><p class="hp54-muted">${E(sp[2])}</p><details><summary>Tahmin dayanağı</summary><p>${E(context.lines.join(" • "))}</p>${context.source?`<a href="${context.source}" target="_blank" rel="noopener noreferrer">Bilimsel kaynak</a>`:""}<p>${E(conditions?.why.join(" • ")||"Hava modeli bekleniyor.")}</p></details></section>${unsafe?'<section class="hp54-panel"><h2>Önce güvenlik.</h2><p>Rüzgâr veya dalga modeli yüksek değer gösteriyor. Kıyı güvenliğini kontrol et; risk varsa avı ertele.</p></section>':`<section class="hp54-panel"><small>ÖNERİLEN YEM</small><h2>${E(sp[0])} için</h2>${lureGuideHtml(adviceSpecies,x,selected)}</section><section class="hp54-panel"><small>${p?'ÇANTANDAN · ATAR UYUMLU':'ÇANTAN'}</small><h2>${p?E(p.l.name):'Çantada uyumlu takım bulunamadı'}</h2>${p?`<p>${E(p.r.name)} · ${E(fmt(p.l.max,' g'))}</p><p class="hp54-muted">${tough?'Rüzgâr veya akıntı sert; ağır tarafta kal, ip kontrolüne dikkat et.':'Hafif başla, sonra derinliği değiştir.'}</p>`:'<p class="hp54-muted">Kamışın atar aralığını ve yem ağırlığını girersen çantandan eşleştiririm.</p>'}<button class="hp54-link" data-go="GEAR">Takım çantam ›</button></section>`}<section class="hp54-panel"><small>PLAN B</small><h2>Vuruş gelmezse</h2><p>${!unsafe&&alt?'Atar aralığına uyan alternatif: '+E(alt.l.name)+' ('+E(fmt(alt.l.max,' g'))+') · '+E(alt.r.name)+'. ':''}${tough?'Rüzgârı arkana alan, daha korunaklı bir kıyıya geç.':'Önce rengi, sonra sarım hızını, en son derinliği değiştir.'}</p></section><div class="hp54-section"><h2>Saha rehberi</h2><button class="hp54-link" data-go="ACADEMY">Animasyonlu bilgi ›</button></div><details class="hp54-panel"><summary>Düğüm ve lider</summary><p>Bağlantıyı avdan önce çekerek kontrol et. Düğümü ıslatarak sık, aşınmış lideri değiştir.</p></details><details class="hp54-panel"><summary>Sahteye aksiyon verme</summary><p>Yavaş sarımla başla. Küçük kamış hareketleri ve kısa duraklamaları dene. Dip takılmasına dikkat et.</p></details><details class="hp54-panel"><summary>Rüzgârı okumak</summary><p>Rüzgâr yönüne, ani rüzgâra ve dalgaya bak; kaygan mendirek ve dalga alan kayalıklardan uzak dur.</p></details><button class="hp54-option" data-go="GUIDE">${icon('fa-fish')}<span>Balık rehberinin tamamı</span>›</button><button class="hp54-option" data-go="FORECAST">${icon('fa-cloud-sun')}<span>7 günlük tahmin</span>›</button>`;}
for(const root of [home,advice])root.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)open(b.dataset.go);const sp=e.target.closest('[data-species]');if(sp){adviceSpecies=sp.dataset.species;renderAdvice();refreshHome()}});
home.addEventListener('click',e=>{const b=e.target.closest('[data-home-water]');if(!b)return;homeWater=b.dataset.homeWater==='fresh'?'fresh':'sea';try{localStorage.setItem('hp_home_water',homeWater)}catch{};refreshHome();window.dispatchEvent(new Event('hp-home-water-change'))});
function refreshHome(){try{const hr=new Date().getHours();el('greet95').textContent=document.documentElement.lang==='en'?(hr<6?'Good night':hr<12?'Good morning':hr<18?'Good afternoon':'Good evening')+' · '+new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}):(hr<6?'İyi geceler':hr<12?'Günaydın':hr<18?'İyi günler':'İyi akşamlar')+' · '+new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});const n=homeNearest();for(const b of home.querySelectorAll('[data-home-water]')){const on=b.dataset.homeWater===homeWater;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}el('hp53gps').textContent=gpsStatus;if(n){if(el('hp53near').textContent!==n.name)el('hp53near').textContent=n.name;el('hp55nearestlabel').textContent=(n.discovery?'EN YAKIN KEŞİF BÖLGESİ':'EN YAKIN MERA')+(state.locationSource==='demo'?' · ÖRNEK':state.locationSource==='gps'?(gpsStatus===fixInfo?' · GPS':' · SON GPS'):' · SEÇİLİ KONUM');el('hp53dist').textContent=state.locationSource==='demo'?'Büyükçekmece örneği · Mesafe için konum seç':n.distanceKm.toFixed(1)+' km kuş uçuşu'}else if(state.locationSource==='demo'){el('hp55nearestlabel').textContent='KONUM BEKLENİYOR';if(el('hp53near').textContent!=='Konum seç')el('hp53near').textContent='Konum seç';el('hp53dist').textContent='GPS’i yenile veya haritadan seç'}else{el('hp53near').textContent='Mera bulunamadı';el('hp53dist').textContent='Bu su türünde kayıtlı nokta yok.'}const v=el('overallScoreValue').textContent;el('hp53score').textContent=v;el('hp53spot').textContent=(state.locationSource==='demo'?'Haritada seçili mera · ':'Koşullar · ')+(state.selectedSpot?.name||'—');el('hp53temp').textContent=el('wxTemp').textContent;el('hp53wind').textContent=el('wxWindSpeed').textContent;el('hp54pressure').textContent=el('wxPressure').textContent;const x=hourData(data,activeIndex());el('hp54wave').textContent=fmt(x?.wave,' m');const sc=parseInt(v,10);const unsafe=HPForecast.conditions(x,spot())?.hazard;el('hp54status').textContent=state.weatherRaw?'MODEL TAHMİNİ':'VERİ BEKLENİYOR';el('hp54verdict').textContent=unsafe?'Önce güvenlik.':!Number.isFinite(sc)?'Koşullar bekleniyor.':sc>=75?'Model koşulları hafif.':sc>=55?'Kıyıyı iyi seç.':'Bugün temkinli ol.';el('hp54reason').textContent=unsafe?'Rüzgâr veya dalga yüksek; risk varsa avı ertele.':Number.isFinite(sc)?el('overallScoreSub').textContent:'Uygunluk için doğrulanmış model verisi gerekli.';const sea=el('hp54verdict').closest('.hp54-sea');
sea.classList.toggle('await-weather',!Number.isFinite(sc));
if(!Number.isFinite(sc)){
 const prior=read('lastWx_'+spot().id,null);
 el('hp54verdict').textContent=prior?'Son hava tahmini':'Kıyı koşulları';
 el('hp54reason').textContent=prior?prior.text+' · '+new Date(prior.at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):(data?'Hava verisine ulaşılamadı.':'Tahmin alınıyor…');
}else if(data?.at&&data.w&&Number.isFinite(x?.wind)&&read('lastWx_'+spot().id,null)?.at!==data.at){
 try{localStorage.setItem('hp4_lastWx_'+spot().id,JSON.stringify({at:data.at,text:'Rüzgâr '+fmt(x.wind,' km/sa')+(Number.isFinite(x.temp)?' · '+fmt(x.temp,' °C'):'')}))}catch{}
}
selectSpecies();if(current==='ADVICE'&&!advice.querySelector('details[open]')){renderAdvice();window.HPAcademy.decorate()}}catch(e){console.warn('Home refresh',e)}}
async function refreshFeed(force=false){if(localStorage.getItem("hp10_updates")==="hide")return;const db=window.hpPushClient,r=el('hp54feed');if(!db||!r)return;if(!force&&Date.now()-lastFeed<15000)return;lastFeed=Date.now();const ticket=++feedSeq;try{const {data:session}=await db.auth.getSession();if(ticket!==feedSeq)return;if(!session?.session){r.innerHTML='<p class="hp54-muted">Arkadaş paylaşımlarını görmek için hesabına giriş yap.</p><button class="hp54-link" data-go="COMMUNITY">Giriş yap ›</button>';return}const {data:links,error:linkError}=await db.from('hp_public_friends').select('sender,recipient').eq('accepted',true);
if(linkError)throw linkError;const uid=session.session.user.id,ids=links.map(x=>x.sender===uid?x.recipient:x.sender);
if(ticket!==feedSeq)return;
if(!ids.length){r.innerHTML='<p>Arkadaşlarının son paylaşımları burada görünecek.</p><button class="hp54-link" data-go="COMMUNITY">Hobidaş bul ›</button>';return}
const [m,p]=await Promise.all([db.from('hp_public_profiles').select('id:owner,name').in('owner',ids),db.from('hp_public_posts').select('id,author:owner,area,body,created_at').in('owner',ids).order('created_at',{ascending:false}).limit(3)]);if(ticket!==feedSeq)return;if(m.error||p.error)throw Error('Akış alınamadı');r.innerHTML=p.data.length?p.data.map(a=>`<article class="hp54-post"><div>${window.hpAvatarMarkup?.(a.author,m.data.find(x=>x.id===a.author)?.name)||E(m.data.find(x=>x.id===a.author)?.name||'Üye')}</div><small>${E(a.area)} · ${E(hp61Date(a.created_at))}</small><p>${E(a.body.slice(0,240))}${a.body.length>240?'…':''}</p><button class="hp54-link" data-go="COMMUNITY">Paylaşımı gör ›</button></article>`).join(''):'<p class="hp54-muted">Henüz paylaşım yok.</p>'}catch{if(ticket===feedSeq)r.textContent='Arkadaş akışı alınamadı. Topluluk bölümünden yeniden deneyebilirsin.'}}
window.addEventListener('hp54feed',()=>refreshFeed(true));const timer=setInterval(()=>{if(!document.hidden&&current==='HOME')refreshFeed()},60000);window.addEventListener('load',()=>{const db=window.hpPushClient;if(db)db.auth.onAuthStateChange(()=>{++feedSeq;el('hp54feed').textContent='Arkadaş akışı yükleniyor…';setTimeout(()=>refreshFeed(true),0)})},{once:true});
let gpsSeq=0,watchdog=0,watchId=null,fixInfo='',attemptManual=false;
const standalone22=navigator.standalone===true||(/iPhone|iPad|iPod/.test(navigator.userAgent)&&window.matchMedia?.('(display-mode: standalone)').matches);

function stopGps(){

 clearTimeout(watchdog);
 if(watchId!==null){(window.hpDevice03?.geo||navigator.geolocation)?.clearWatch?.(watchId);watchId=null}
 busy=false
}
function gpsLabel(msg){
 gpsStatus=msg;
 refreshHome();
 const line=el('userLocText');if(line&&line.textContent!==msg)line.textContent=msg;
 el('hp53gps').textContent=msg;
 for(const id of ['hp53gpsbtn','gpsBtn'])el(id)?.setAttribute('aria-busy',String(busy));
 if(!busy)el('hp53gpsbtn').textContent='Konumu yenile'
}
el('hp53gps').setAttribute('role','status');
window.addEventListener('hp-position',()=>{
 if(state.locationSource==='manual'){gpsSeq++;stopGps();fixInfo='';if(state.mapMode==='PICK_USER')toggleMapInteractionMode('NORMAL');gpsLabel(state.userLabel.startsWith('Seçilen Konum')?state.userLabel:'Seçilen konum · '+state.userLabel)}
 else refreshHome()
});
function gps(manual=false,authorized=false){
 if(window.hpDevice03&&!manual&&!authorized){
  window.hpDevice03.permissions().then(({location})=>{
   if(['granted','limited'].includes(location))gps(false,true);
   else if(!busy&&state.locationSource!=='manual')gpsLabel('Yakın meralar için Konumu yenile');
  });return
 }
 if(!manual&&(state.mapMode==='PICK_USER'||document.hidden||state.locationSource==='manual'||Date.now()-lastGPS<(state.locationSource==='gps'?60000:4000)))return;
 if(busy&&(standalone22||!manual||attemptManual))return;
 if(manual&&state.mapMode==='PICK_USER')toggleMapInteractionMode('NORMAL');
 const token=++gpsSeq;stopGps();busy=true;attemptManual=manual;lastGPS=Date.now();
 let initial=state.selectedSpot?.id,seen=false,precision=Infinity,phase=0;
 const previous=state.locationSource==='gps'?' Son ölçüm · '+fixInfo:state.locationSource==='manual'?' Seçilen · '+state.userLabel:'';
 const current=()=>token===gpsSeq&&busy;
 function fail(code){
 if(!current())return;
 stopGps();
 const reason=standalone22?({
  0:'Bu ekranda konum servisine erişilemiyor.',
  1:'Konum erişimi engellendi. Ayarlar → Gizlilik ve Güvenlik → Konum Servisleri bölümünü kontrol et.',
  2:'iPhone konum veremedi. Konum Servislerini kontrol edip tekrar dene.',
  3:'Konum isteği zaman aşımına uğradı. Uygulamayı açık tutarak tekrar dene.'
 })[code]||'Konum alınamadı.':code===1?'Konum izni kapalı. Telefon ve site ayarlarından konuma izin ver.':code===3?'Konum isteği zaman aşımına uğradı.':'Cihaz konum bilgisi vermedi.';
 gpsLabel(reason+(state.locationSource==='gps'?' Son konum · '+fixInfo:state.locationSource==='manual'?' Seçilen · '+state.userLabel:' Haritadan da seçebilirsin.'));
 if(manual&&typeof showToast==='function')showToast(reason,'fa-location-dot')
 }
 function accept(pos,final){
 if(!current())return false;
 const c=pos?.coords,age=Date.now()-pos?.timestamp;
 if(!c||![c.latitude,c.longitude].every(Number.isFinite)||Math.abs(c.latitude)>90||Math.abs(c.longitude)>180||!Number.isFinite(age)||age< -5000||age>90000||!Number.isFinite(c.accuracy)||c.accuracy<0)return false;
 const acc=Number.isFinite(c.accuracy)?Math.ceil(c.accuracy):Infinity;
 if(seen&&acc>=precision&&!(age<=15000&&fixInfo.startsWith('Son konum')))return false;
 seen=true;precision=acc;
 const accurate=acc<=30&&age<=12000;
 state.gpsAccuracy12=acc;state.gpsTime12=pos.timestamp;
 if(final||accurate)stopGps();
 fixInfo=(age>15000?'Son konum':acc>100?'Yaklaşık konum':'GPS')+' · '+c.latitude.toFixed(4)+', '+c.longitude.toFixed(4)+(Number.isFinite(acc)?' · ±'+acc+' m':'')+' · '+new Date(pos.timestamp||Date.now()).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
 gpsStatus=fixInfo;
 const pick=!state.mapSpotChosen24&&acc<=150&&age<=30000&&(initial===state.selectedSpot?.id||(!initial&&!state.mapSpotChosen24))&&state.mapMode!=='PICK_USER';
 try{updateUserCoordinates(c.latitude,c.longitude,'GPS Canlı Konumunuz',pick);if(pick)initial=state.selectedSpot?.id}
 finally{gpsLabel(fixInfo);el('hp9origin').textContent=fixInfo+' · kuş uçuşu mesafeler';window.dispatchEvent(new Event('hp-home-water-change'))}
 return true
 }
 function refine(){
 if(!current()||phase)return;
 phase=1;clearTimeout(watchdog);
 if(!seen)gpsLabel('Hassas konum aranıyor…'+previous);
 const end=code=>{if(!current())return;if(seen){stopGps();gpsLabel(fixInfo)}else fail(code)};
 const geo=(window.hpDevice03?.geo||navigator.geolocation);
 let retried=false;
 function retry(){
  if(!current()||retried||seen)return;
  retried=true;
  try{geo.getCurrentPosition(p=>accept(p,false),e=>{if(e.code===1)end(1)},{
   enableHighAccuracy:false,maximumAge:90000,timeout:9000
  })}catch{}
 }
 watchdog=setTimeout(()=>end(3),20000);
 const options={enableHighAccuracy:true,maximumAge:0,timeout:12000};
 const onError=e=>{if(!current())return;if(e.code===1)end(1);else retry()};
 try{
  if(geo.watchPosition)watchId=geo.watchPosition(pos=>accept(pos,false),onError,options);
  else geo.getCurrentPosition(p=>{if(!accept(p,true))retry()},onError,options)
 }catch{retry()}
 setTimeout(retry,8500)
 }
 if(!(window.hpDevice03?.geo||navigator.geolocation))return fail(0);
 gpsLabel('Konum aranıyor…'+previous);
 if(standalone22){
  el('hp53gpsbtn').textContent='Aranıyor…';
 }
 if(standalone22){
  // A cancellable watch first, then a single cached-or-fresh request on silence.
  const geo=(window.hpDevice03?.geo||navigator.geolocation);
  function locate(exact){
   if(!current())return;
   phase=exact?1:2;
   const active=()=>current()&&phase===(exact?1:2);
   clearTimeout(watchdog);
   function error(e){
    if(!active())return;
    if(seen&&e?.code!==1){stopGps();gpsLabel(fixInfo);return}
    clearTimeout(watchdog);
    if(e?.code===1)return fail(1);
    if(!exact)return fail(e?.code===3?3:2);
    phase=2;
    if(watchId!==null){geo.clearWatch?.(watchId);watchId=null}
    gpsLabel('İkinci konum denemesi…'+previous);
    locate(false)
   }
   const options={enableHighAccuracy:exact,timeout:exact?10500:8500,maximumAge:exact?0:90000};
   watchdog=setTimeout(()=>error({code:3}),exact?12000:10000);
   function success(pos){
    if(!active())return;
    try{const continuous=exact&&!!geo.watchPosition;
     if(!accept(pos,!continuous)&&!continuous)error({code:2})}
    catch{if(active())fail(2);else gpsLabel('Konum alındı ama ekran güncellenemedi.')}
   }
   try{
    if(exact&&geo.watchPosition){
     const wid=geo.watchPosition(success,error,options);
     if(active())watchId=wid;else geo.clearWatch?.(wid)
    }else geo.getCurrentPosition(success,error,options)
   }catch(e){error({code:e.name==='SecurityError'?1:2})}
  }
  locate(true);return
 }
 watchdog=setTimeout(refine,2500);
 try{(window.hpDevice03?.geo||navigator.geolocation).getCurrentPosition(p=>{
  if(!current())return;
  try{accept(p,false)}finally{refine()}
 },e=>{if(current())e.code===1?fail(1):refine()},{enableHighAccuracy:false,timeout:11000,maximumAge:manual?0:90000})}catch{refine()}
}
window.addEventListener('pagehide',()=>{gpsSeq++;stopGps();lastGPS=0});
window.addEventListener('hp-pause03',()=>{gpsSeq++;stopGps();lastGPS=0});
window.addEventListener('hp-resume03',()=>gps());
window.detectUserLocation=()=>gps(true);
try{navigator.permissions?.query?.({name:'geolocation'}).then(permission=>{
 permission.addEventListener?.('change',()=>{
  if(permission.state==='granted'&&!busy&&!document.hidden&&state.locationSource!=='manual'){lastGPS=0;gps()}
 })
}).catch(()=>{});}catch{}
function tap23(){
 try{gps(true)}catch{gpsSeq++;stopGps();gpsLabel('Konum isteği başlatılamadı.')}
}
el('hp53gpsbtn').onclick=tap23;el('gpsBtn').onclick=tap23;
const motion=el('hp53motion');try{motion.checked=localStorage.getItem('hp53_still')==='1'}catch{};document.documentElement.classList.toggle('hp53-still',motion.checked);motion.onchange=()=>{document.documentElement.classList.toggle('hp53-still',motion.checked);try{localStorage.setItem('hp53_still',motion.checked?'1':'0')}catch{}};
const obs=new MutationObserver(()=>{if(current==='HOME'||current==='ADVICE')refreshHome()});for(const id of ['overallScoreValue','wxTemp','wxWindSpeed','wxPressure','userLocText','lastUpdatedLabel']){const e=el(id);if(e)obs.observe(e,{childList:true,subtree:true,characterData:true})}
document.addEventListener('DOMContentLoaded',()=>gps(),{once:true});
function start(){if(!new URLSearchParams(location.search).has('hpnotify'))open('HOME');else close();gps();refreshFeed()};if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});document.addEventListener('visibilitychange',()=>{if(document.hidden&&busy){gpsSeq++;stopGps();lastGPS=0}else if(!document.hidden)gps()});window.addEventListener('pageshow',e=>{if(e.persisted)gps()});
})();
