/* Keep prior modules intact; decorate the selected spot and forecast view. */
(()=>{'use strict';
const E=escapeHtml,$=id=>document.getElementById(id),A=window.HP94,KEY='v94_av_results';
HPForecast.bestWindow=(rows,s,k)=>A.bestWindow(rows,s,k,HPForecast.conditions);
const results=()=>{const r=read(KEY,[]);return Array.isArray(r)?r.filter(A.validResult):[]};
const note=s=>read('shore_'+s.id,{})||{};
const ownRows=s=>results().filter(r=>r.spotId===s.id);
const dt=t=>new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'}).format(t);
const option=(k,n)=>`<option value="${E(k)}">${E(n)}</option>`;
function list(s){return A.candidates(s,HP6_FISH,results(),state.journalEntries,note(s));}
function history95(r){
 const v=r?.e;
 if(!v?.sessions)return '<small>Son 90 gün · hedefli av kaydı yok</small>';
 const n=v.sessions,w=n-v.zero;
 return '<div class="hp95evidence">90 gün · '+w+'/'+n+' avda hedef tür yakalandı'+(n>=10?' · %'+Math.round(w*100/n)+' geçmiş başarı':' · Oran için en az 10 av')+'<br>Örneklem: '+(n<10?'az':n<30?'sınırlı':'30+ kayıt')+'. Bugünün tahmini değildir.</div>';
}
function cards(arr){return arr.map(r=>`<article class="hp94-fish"><div class="hp94-art">${window.HP6Art?.fish?.(r.id)|| (typeof HP6Art!=='undefined'?HP6Art.fish(r.id):'')}</div><div class="hp94-copy"><b>${E(r.name)}</b><small>${E(r.label)}</small>${r.matches.length?`<p>${E(r.matches.join(' · '))}</p>`:''}${history95(r)}${r.legacy?'<p>Önceki mera rehberinde önerilmiş; ölçüm değil.</p>':''}${r.e?`<p>${r.e.sessions} hedefli av · ${r.e.fish} balık · ${r.e.zero} boş av</p><small>${(r.e.fish*60/r.e.minutes).toFixed(1)} balık/saat · ${(r.e.minutes/60).toFixed(1)} saat${r.e.last?' · Son av '+E(dt(r.e.last)):''}</small>`:''}${r.journal?`<small>Eski günlükte ${r.journal} pozitif kayıt (ayrı sayım)</small>`:''}<details><summary>Tür / takım bilgisi</summary><p>${E(r.desc)} · ${E(r.tech)}</p><p>Kaynak: ${r.regional?E(r.regionalSource)+' + tür rehberi':'Mevcut tür rehberi; yerel dağılım doğrulanmadı'}.</p><button type="button" class="v4btn" data-hp94target="${E(r.id)}">Bu tür için tahmin</button></details></div></article>`).join('');}
function bindTargets(el){el.querySelectorAll('[data-hp94target]').forEach(b=>b.onclick=()=>{target=b.dataset.hp94target;document.querySelector('.hp54-sheet [data-go="FORECAST"]')?.click();if(page!=='FORECAST')showPage('FORECAST');window.hp61Navigate?.()});}
function shoreSummary(s,fish){
 const heading=$('shoreHeadingName')?.closest('.shore-heading');
 if(!heading||String(spot()?.id)!==String(s.id))return;
 let panel=$('shore97');
 if(!panel){
   panel=document.createElement('div');
   panel.id='shore97';
   (document.getElementById('insightV10')||heading).append(panel);
 }
 const saved=ownRows(s);
 const local=fish.filter(r=>r.tier===0);
 const likely=fish.filter(r=>r.tier===1);
 const choices=local.length?local:likely.length?likely:fish.filter(r=>r.regional);
 const names=choices.slice(0,3).map(r=>r.name).join(' · ');
 const label=local.length?'Kayıtlarında çıkan türler':likely.length?'Zemin ve mera bilgisine göre adaylar':'Bölge kayıtları · yerel veri yok';
 const opened=panel.querySelector('.habitat14')?.open;
 panel.innerHTML='<details class="habitat14" '+(opened?'open':'')+'><summary>'+(document.documentElement.lang==='en'?'Species and habitat':'Türler ve zemin')+'</summary><div><small>Zemin</small><b>'+E(note(s).bottom||s.bottom||'Veri yok')+'</b></div>'+
 '<div><small>Akıntı notu</small><b>'+E(s.current||'Ölçüm yok')+'</b></div>'+
 '<div class="species97"><small>'+label+'</small><b>'+E(names||'Yeterli veri yok')+'</b></div>'+
 '<div class="foot97"><small>'+ (saved.length?saved.length+' kişisel av kaydı':'Bu merada kişisel av kaydın yok')+'</small><button type="button">Tür rehberi ↓</button></div></details>';
 panel.querySelector('button').onclick=()=>{
   window.hpPanel10?.('info');   const guide=$('hp94MeraGuide');
   for(let node=guide;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
   requestAnimationFrame(()=>guide?.scrollIntoView({block:'start'}));
 };
}
const water15=new Map();
function clarity15(s){
 const selected=water15.get(s.id),n=note(s);
 if(selected&&Date.now()-selected.at<10800000)return selected.key;
 if(!Number.isFinite(n.updated)||Date.now()-n.updated>10800000||n.updated>Date.now())return '';
 const val=String(n.clarity||'').trim().toLocaleLowerCase('tr');
 return /^(berrak|temiz|şeffaf)$/.test(val)?'clear':/^(bulanık|çamurlu)$/.test(val)?'mud':/^(hafif bulanık|az bulanık)$/.test(val)?'light':''
}
function lure15(s,f,x,k){
 const night=A.light(x)==='night',id=f[0],rough=x.wind>=18||x.wave>=.45||x.current>=1;
 const soft={istavrit:rough?'İnce mikro jig':'İnce kuyruklu silikon',levrek:k==='mud'?'Titreşimli kuyruklu silikon':'İnce maket balık',cinekop:'İnce uzun jig',turna:'Kaşık veya titreşimli silikon',tatlilevrek:'Küçük silikon',sudak:'Jig başlı silikon',kefal:'Küçük maket balık',palamut:'Uzun metal jig',uskumru:'Metal jig',kolyoz:'Metal jig',zargana:'İnce yüzey yemi'};
 const bottom={eskina:'Karides taklidi',mirmir:'İnce kurt taklidi',iskorpit:'Küçük karides taklidi',karagoz:'Karides taklidi',ispari:'İnce kurt taklidi',cupra:'Yengeç taklidi',mezgit:'Küçük balık taklidi',barbun:'Kurt taklidi',tekir:'Kurt taklidi',kirlangic:'Küçük balık taklidi',dil:'Kurt taklidi',minekop:'Karides taklidi',sazan:'Mısır taklidi',kadife:'Mısır taklidi',capak:'Küçük hamur yemi',kizilkanat:'Küçük mısır tanesi',yayin:'Büyük silikon',kefaldeniz:'Küçük hamur yemi'};
 const bait=soft[id]||bottom[id];if(!bait)return '<p>'+E(f[5]||'Tür rehberini kontrol et.')+'</p>';
 const grain=/mısır|hamur/i.test(bait),tone=grain?(k==='mud'?['Parlak sarı','#ffdd32']:['Doğal sarı','#e9bc47']):k==='mud'?(night?['Koyu mor','#452a52']:['Fosforlu sarı','#d2e739']):k==='light'?['Sedef beyaz','#fffbee']:night?['Koyu lacivert','#24354c']:bottom[id]?['Doğal kahve','#9c7253']:['Gümüş','#c1ced2'];
 const action=id==='istavrit'?(rough?'Rüzgâr veya akıntıda daha rahat kontrol için orta suda kısa çekişlerle dene.':'Orta suda yavaş sar, arada kısa durakla.'):id==='levrek'?'Kıyı boyunca yavaş sar.':bottom[id]?'Dibe yakın dene.':f[5];
 return '<p class="bait15">'+E(bait)+' · <i style="background:'+tone[1]+'"></i>'+tone[0]+'</p><small>'+E(action||'')+(k?'':' Su netliği bilinmiyor. Bu bir başlangıç önerisi.')+'</small>'
}
function paint15(node,s,f,x){
 const k=clarity15(s);
 node.innerHTML='<div class="water15" role="group" aria-label="Su nasıl?">'+[['','Bilmiyorum'],['clear','Berrak'],['light','Hafif bulanık'],['mud','Bulanık']].map(([id,t])=>'<button type="button" aria-pressed="'+(id===k)+'" data-water="'+id+'">'+t+'</button>').join('')+'</div>'+lure15(s,f,x,k);
 const low=['sudak','eskina','iskorpit','mirmir','cupra','mezgit','ispari','karagoz','sazan','minekop','tekir','barbun','dil','kadife','capak','yayin'].includes(f[0]);
 const high=['levrek','turna','zargana','kefal','cinekop','palamut'].includes(f[0]);
 const opts=x?.time?HPForecast.pairs(gear,f[0],x,s):[],alt=opts.find(o=>o.l.name!==opts[0]?.l.name);
 node.insertAdjacentHTML('beforeend','<details class="more15"><summary>Atış ve alternatif yem</summary><p>'+(low?'Dibe yakın':high?'Yüzey ile orta su arasında':'Orta suda')+' başla. Vuruş yoksa katman değiştir.</p><p>Alternatif · '+E(alt?.l.name||({istavrit:'İnce mikro jig',levrek:'Kürek kuyruklu silikon',turna:'Döner kaşık',sazan:'Mısır taklidi'}[f[0]]||'Aynı yemin küçük boyu'))+' · '+(k==='mud'?'turuncu':k==='clear'?'doğal ton':'sedef')+'</p><label>Ölçtüğün üç atış (m)<input placeholder="18 21 24" maxlength="28" style="width:100%"></label><output>Mesafeleri boşlukla ayır.</output></details>');
 if(read('detail16',false))node.lastElementChild.open=true;node.lastElementChild.querySelector('input').oninput=e=>{const a=e.target.value.trim().split(/\s+/).map(v=>Number(v.replace(',','.'))).sort((a,b)=>a-b);e.target.parentNode.nextElementSibling.textContent=a.length===3&&a.every(v=>v>0&&v<=400)?'Tipik atış '+a[1]+' m · '+a[0]+'–'+a[2]+' m':'Üç mesafe gir.'};
 node.onclick=e=>{const b=e.target.closest('[data-water]');if(!b)return;water15.set(s.id,{at:Date.now(),key:b.dataset.water});paint15(node,s,f,x);node.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
}
function update995(){
 const panel=$('shore97'),s=spot();if(!panel||!s)return;
 const same=data?.spotKey===s.lat+','+s.lon+','+!!s.fresh+','+(['hp6_sakaryanehri','tr99_8'].includes(s.id));
 const x=same?hourData(data,activeIndex()):null,c=HPForecast.conditions(x,s);
 let box=$('fit995');
 if(!box){box=document.createElement('section');box.id='fit995';box.style.cssText='grid-column:1/-1;min-width:0;overflow-wrap:anywhere;border-top:1px solid #ccd5c8;padding-top:10px';panel.append(box)}
 const fish=HP6_FISH.filter(f=>!!f[3]===!!s.fresh&&A.RULES[f[0]]);
 const chosen=fish.some(f=>f[0]===box.dataset.key)?box.dataset.key:fish.some(f=>f[0]===target)?target:fish[0]?.[0];
 if(c?.hazard){box.textContent='Riskli koşullar · Avı ertele. Tür önerisi kapalı.';return}
 if(!Number.isFinite(c?.n)){
 box.innerHTML='<p class="quiet14">'+(document.documentElement.lang==='en'?'Weather unavailable. No score.':'Hava verisi eksik. Puan hesaplanamadı.')+'</p><label class="pick15">Hedef balık<select aria-label="Uygunluk için hedef tür">'+fish.map(f=>option(f[0],f[1])).join('')+'</select></label><details class="baitBox15"><summary>Hangi yem ve renk?</summary><div class="pickerWater15"></div></details>';
 const pick=box.querySelector('select');pick.value=chosen;
 pick.onchange=()=>{box.dataset.key=target=pick.value;update995();window.hp999?.attach()};
 const f=fish.find(f=>f[0]===chosen);if(f)paint15(box.querySelector('.pickerWater15'),s,f,x||{});
 return
 }

 const now=Date.now(),hours=data.w.hourly.time.map((t,i)=>A.parseTime(t)>=now&&A.parseTime(t)<now+86400000?hourData(data,i):null).filter(Boolean);
 const win=A.bestWindow(hours,s,chosen,HPForecast.conditions);
 const combo=typeof gear!=='undefined'?(window.hpKits13||HPForecast.pairs)(gear,chosen,win?.first||x,s,HPForecast)?.[0]:null;
 const fmt=(v,u)=>Number.isFinite(v)?v.toLocaleString('tr',{maximumFractionDigits:1})+' '+u:'—';
 const line=(k,v)=>'<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;padding:4px 0"><span>'+E(k)+'</span><b>'+E(v)+'</b></div>';
 const fit=HP995.fit(s,chosen,x,c.n),hint=HP995.shore15(s);
 const score=Math.max(0,Math.min(100,Math.round(c.n)));
 
 const headline=score>=75?'Elverişli':score>=50?'Orta':'Zorlayıcı';
 const main=c.why?.find(v=>/atışı|ip kontrolünü|dalga kıyıda|Yağış olasılığı|Görüş kısıtlı|hızlı değişiyor/i.test(v))||'Rüzgâr ve dalgayı kıyıda tekrar kontrol et.';
 const explain=fit.n==null?'Bu tür için zemin veya av kaydı eksik.':fit.why.includes('Habitat uyumu')?'Kıyı yapısı bu türe uygun.':fit.why.includes('Saat uyumu')?'Saat uygun, yerel kayıtlar sınırlı.':fit.why.includes('Habitat eşleşmesi yok')?'Bilinen zemin bu türle eşleşmiyor.':hint?hint.name+'. Atış noktasının dibi bilinmiyor.':'Yerel veriler sınırlı.';
 const when=win?win.start.slice(11,16)+'–'+win.end.slice(11,16):'';
 const day=when?new Date(win.start+':00+03:00').toLocaleDateString(document.documentElement.lang==='en'?'en-GB':'tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'short'}):'';
 const wasOpen=box.querySelector('.more15')?.open,hadBait=box.querySelector('.baitBox15')?.open;
 const trend=v=>Number.isFinite(v)?(v>0?'+':'')+fmt(v,'hPa'):'—';
 box.innerHTML='<div class="head15"><div class="ring15" style="--arc:'+score*3.6+'deg;--ink:'+(score>=75?'#19664b':score>=50?'#886123':'#a14a29')+'"><strong>'+score+'<small>/100</small></strong></div><div><small>'+(document.documentElement.lang==='en'?'Coastal conditions':'Kıyı koşulları')+' · '+E(x.time.slice(11,16))+'</small><h3>'+headline+'</h3><p>'+E(main)+'</p></div></div>'+
 '<label class="pick15">Hedef balık<select aria-label="Uygunluk için hedef tür">'+fish.map(f=>option(f[0],f[1])).join('')+'</select></label>'+

 (when?'<p class="when15">'+(document.documentElement.lang==='en'?'Suggested time':'Önerilen saat')+' · '+E(day)+' '+E(when)+'</p>':'')+
 '<details class="baitBox15" '+(hadBait?'open':'')+'><summary>Hangi yem ve renk?</summary><div class="pickerWater15"></div></details>'+
 '<details class="more15" '+(wasOpen?'open':'')+'><summary>Hava, takım ve puan hesabı</summary><small>'+E(x.time.replace('T',' '))+' · Model tahmini</small>'+
 '<div class="fish15">'+(fit.n==null?'Tür puanı yok':'Tür uyumu '+fit.n+'/100 · '+E(fit.trust.toLocaleLowerCase('tr'))+' güven')+'</div><p class="hint15">'+E(explain)+'</p>'+
 '<div class="summary10">'+line('Rüzgâr',fmt(x.wind,'km/sa'))+line('Ani rüzgâr',fmt(x.gust,'km/sa'))+line('Basınç',fmt(x.p,'hPa'))+line('Yağış ihtimali',fmt(x.rain,'%'))+line('3 saatlik fark',trend(x.trend))+line('6 saatlik fark',trend(x.trend6))+(s.fresh?'':line('Dalga',fmt(x.wave,'m'))+line('Dalga aralığı',fmt(x.period,'sn'))+line('Su sıcaklığı',fmt(x.sea,'°C'))+line('Akıntı',fmt(x.current,'km/sa')))+'</div>'+
 (combo?'<p><b>Takım</b> '+E(combo.r.name)+' + '+E(combo.l.name)+'</p>':'')+
 '<p>'+E(fit.why.join(' · '))+'</p>'+
 (hint?'<p>'+E(hint.name)+' · Bölge bilgisi. '+(hint.source?.startsWith('https://')?'<a target="_blank" rel="noopener noreferrer" href="'+E(hint.source)+'">Kaynak ↗</a>':'')+'</p>':'')+
 '<small>Benzer avlarda rüzgâr ve basınç değişimi, denizde dalga ve su sıcaklığı, tatlı suda hava sıcaklığı karşılaştırılır. En az 3 kayıt gerekir.</small></details>'+
 '<small class="note15">Puan kıyı koşullarını gösterir. Balık garantisi vermez.</small>';
 const chosenFish=fish.find(f=>f[0]===chosen);if(chosenFish)paint15(box.querySelector('.pickerWater15'),s,chosenFish,x);
 window.Calm14?.recentLure(box.querySelector('.more15'),s,chosen);const buttons=document.createElement('div');buttons.className='actions16';buttons.innerHTML='<button type="button">İki mera karşılaştır</button><button type="button">Av bildirimi</button>';box.querySelector('.more15').append(buttons);
 buttons.firstChild.onclick=()=>{document.querySelector('.launch99')?.click();const d=$('plan99');if(!d?.open)return;d.querySelector('details').open=true;$('fish99').value=chosen;const list=d.querySelectorAll('.row99 select');if(list[2])list[2].value='';list[1]?.focus()};
 buttons.lastChild.onclick=()=>{window.hpPanel10('map');const p=$('watch994');if(!p)return;for(let a=p;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;p.scrollIntoView({block:'center'})};
 const select=box.querySelector('select');select.value=chosen;select.onchange=()=>{box.dataset.key=select.value;target=select.value;update995();window.hp999?.attach()};
}
window.hpUpdate995=update995;
function guide(s){const legacy=$('fishActivityContainer');if(!legacy)return;let root=$('hp94MeraGuide');if(!root){root=document.createElement('div');root.id='hp94MeraGuide';legacy.after(root);legacy.hidden=true;const title=legacy.parentElement.querySelector('h3 span');if(title)title.textContent='Meranın balık türleri';const subtitle=legacy.parentElement.querySelector('h3+p');if(subtitle)subtitle.textContent='Habitat, kişisel av kayıtları ve veri güveni';}const prev=root.querySelector('.hp94-panel');const signature=JSON.stringify([s.id,note(s).updated,ownRows(s).map(r=>r.id),state.journalEntries?.filter(r=>r.spot===s.name).map(r=>[r.id,r.count,r.species,r.dateTime])]);if(prev?.dataset.sig===signature){update995();return}HP995.reset();
const a=list(s),h=A.habitats(s,note(s)),top=a.filter(r=>r.tier<=1),regional=a.filter(r=>r.tier===2),other=a.filter(r=>r.tier===3);shoreSummary(s,a);update995();root.innerHTML=`<section class="hp94-panel" data-sig="${E(signature)}"><p class="hp94-kicker">KIYI DEFTERİ · TÜR REHBERİ</p><h3>${E(s.name)} — hangi balıklar olabilir?</h3><div class="hp95evidence">${E(s.desc||'Yerel koşullar doğrulanmadı.')}
${s.source95&&s.source95.startsWith('https://mapcarta.com/')?`<br><a href="${E(s.source95)}" target="_blank" rel="noopener noreferrer">Mapcarta · © OpenStreetMap katkıcıları ↗</a> · ${E(s.zone95)}`:''}
<details><summary>Kıyı ve erişim notları</summary><p>${E(s.bottom)} · ${E(s.current)} · Rüzgâr koruması: ${E(s.sheltered)}</p><p>Derinlik, aydınlatma, otopark ve izin durumunu yerinde doğrula. Harita işareti av izni değildir.</p></details></div><details><summary>Türler nasıl seçildi?</summary><p>Habitat: ${E(h.origin)}${h.tags.length?' · '+E(note(s).bottom||s.bottom||s.name):''}. Yerel bolluk henüz ölçülmedi; aday sırası bir av olasılığı değildir.</p></details>${top.length?'<h4>Öne çıkan adaylar / kayıtlı türler</h4>'+cards(top.slice(0,3))+(top.length>3?'<details><summary>Diğer adaylar · '+(top.length-3)+'</summary>'+cards(top.slice(3))+'</details>':''):'<p>Bu noktada doğrulanmış kişisel av veya habitat eşleşmesi yok.</p>'}${regional.length?'<details><summary>Bölgesel türler (yerel varlığı belirsiz) · '+regional.length+'</summary>'+cards(regional)+'</details>':''}${other.length?'<details><summary>Diğer türler · yerel veri yok ('+other.length+')</summary>'+cards(other)+'</details>':''}<p class="hp94-muted">Son 90 günlük kişisel avlar; eski günlük kayıtları ayrı gösterilir. Az kayıt ve sıfır av, türün yokluğunu kanıtlamaz. Balık/saat, yalnızca kaydedilmiş avların oranıdır.</p><details class="hp94-observe"><summary>Av sonucumu kaydet (sıfır av dahil)</summary><form class="hp94-form"><label>Hedef tür<select name="species" required>${a.map(r=>option(r.id,r.name)).join('')}</select></label><label>Av başlangıcı<input name="at" type="datetime-local" required value="${E(new Date(Date.now()+2*3600000).toISOString().slice(0,16))}" max="${E(localNow())}"></label><div class="hp94-cols"><label>Süre (dk)<input type="number" name="minutes" min="5" max="1440" step="1" required placeholder="60"></label><label>Hedef türden balık<input type="number" name="count" min="0" max="1000" step="1" required value="0"></label></div><label>Yöntem<select name="method">${['LRF','Spin','Surf','Jig','Yemli','Çapari','Diğer'].map(v=>option(v,v)).join('')}</select></label><label>Yem (isteğe bağlı)<input name="lure" maxlength="100" placeholder="Örn. 2,5 g jighead + silikon"></label><p class="hp94-muted">Bu cihazda saklanır, topluluğa otomatik gönderilmez. Aynı seansı tekrar kaydetme. Güncel model verisi yalnızca zaman ve konum eşleşirse eklenir.</p><button type="submit" class="v4btn primary">Av sonucunu kaydet</button><p role="status" class="hp94-msg"></p></form></details><details><summary>Kişisel tür gözlemlerim (${ownRows(s).length})</summary>${ownRows(s).slice().sort((a,b)=>b.at-a.at).map(r=>`<div class="hp94-record"><div><b>${E(HP6_FISH.find(f=>f[0]===r.species)?.[1]||r.species)}</b><small>${E(dt(r.at))} · ${r.minutes} dk · ${r.count} balık</small><small>${E(r.method||'')}${r.model?' · Model kaydı var':''}</small></div><button type="button" class="v4btn" data-hp94remove="${E(r.id)}">Sil</button></div>`).join('')||'<p>Henüz gözlem kaydı yok.</p>'}</details><details><summary>Bilimsel dayanak ve sınırlar</summary><p>Bölgesel araştırmalar tek tek kıyı meralarındaki bolluğu kanıtlamaz. Öneriler habitat rehberi ve eski saha notlarından türetilir.</p><a href="${A.SOURCES.marmara}" target="_blank" rel="noopener noreferrer">Marmara ekosistem araştırması</a><a href="${A.SOURCES.shallow}" target="_blank" rel="noopener noreferrer">Marmara sığ su balıkları</a><a href="${A.SOURCES.demersal}" target="_blank" rel="noopener noreferrer">Marmara dip balıkları</a><a href="${A.SOURCES.blacksea}" target="_blank" rel="noopener noreferrer">Karadeniz amatör av araştırması</a><a href="${A.SOURCES.bias}" target="_blank" rel="noopener noreferrer">Av günlüğü yanlılığı</a><a href="https://www.tarimorman.gov.tr/BSGM" target="_blank" rel="noopener noreferrer">Güncel av izni ve tür kısıtları</a></details></section>`;
const panel=root.querySelector('.hp94-panel');bindTargets(panel);panel.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.currentTarget,fd=new FormData(f),at=A.parseTime(fd.get('at')),minutes=Number(fd.get('minutes')),count=Number(fd.get('count')),key=fd.get('species'),now=Date.now();const msg=f.querySelector('.hp94-msg');if(s.id!==spot().id)return msg.textContent='Mera değişti. Formu yeniden aç.';if(!a.some(r=>r.id===key)||!Number.isFinite(at)||at+minutes*60000>now+60000||!Number.isInteger(minutes)||minutes<5||minutes>1440||!Number.isInteger(count)||count<0||count>1000)return msg.textContent='Geçerli, tamamlanmış bir av gir.';const prev=results();if(prev.some(r=>r.spotId===s.id&&r.species===key&&r.at===at&&r.minutes===minutes))return msg.textContent='Bu seans zaten kayıtlı.';if(prev.length>=5000)return msg.textContent='Kayıt sınırı doldu; yedek alıp eski gözlemleri düzenle.';const x=hourData(data,currentIndex(data));const r={id:globalThis.crypto?.randomUUID?.()||String(now)+'-'+Math.random().toString(36).slice(2),spotId:s.id,species:key,at,minutes,count,method:String(fd.get('method')),lure:String(fd.get('lure')).trim().slice(0,100),model:A.snapshot(x,data,s,at,now)};if(r.model)r.plan999=HPForecast.conditions(x,s)?.n??null;if(write(KEY,[...prev,r])){guide(s);root.querySelector('.hp94-observe').open=true;root.querySelector('.hp94-msg').textContent='Av sonucu kaydedildi.';}};
panel.querySelectorAll('[data-hp94remove]').forEach(b=>b.onclick=()=>{if(confirm('Bu kişisel gözlemi sil?')&&write(KEY,results().filter(r=>r.id!==b.dataset.hp94remove)))guide(s)});
}
function forecast(){if(page!=='FORECAST')return;const s=spot(),rows=(data?.w?.hourly?.time||[]).map((_,i)=>hourData(data,i)).filter(x=>x&&A.parseTime(x.time)>=Date.now()),day=data?.w?.daily?.sunrise?.[forecastDay]?.slice(0,10)||localNow().slice(0,10),plan=HPForecast.bestWindow(rows.filter(x=>x.time.startsWith(day)),s,target),r=list(s).find(x=>x.id===target),x=plan?.first,ctx=HPForecast.conditions(x,s);const el=document.createElement('section');el.className='v4card hp94-forecast';el.innerHTML=`<p class="hp94-kicker">AV PLANI</p><h3>${E(r?.name||'Hedef tür')} · ${E(s.name)}</h3><div class="hp94-cols"><div><small>Atış ve kıyı koşulları</small><b>${plan?plan.value+'/100':'—'}</b></div><div><small>Tür uygunluğu · ${E(plan?.fit?.trust||'Yetersiz')} güven</small><b>${plan?.fit?.n!=null?plan.fit.n+'/100':'Veri yetersiz'}</b></div><div><small>Tür bilgisinin dayanağı</small><b>${E(r?.label||'Veri yok')}</b></div></div>${history95(r)}${plan?`<p>Önerilen 2 saat: <b>${E(plan.start.slice(11))}–${E(plan.end.slice(11))}</b>${plan.end.slice(0,10)!==plan.start.slice(0,10)?' (ertesi gün)':''}</p><p>${E(plan.reasons.join(' · ')||'Fiziksel model koşullarına göre seçildi.')}</p><div class="hp94-cols"><div><small>Su yüzeyi (model)</small><b>${Number.isFinite(x.sea)?x.sea.toFixed(1)+' °C':'—'}</b></div><div><small>Akıntı (model)</small><b>${Number.isFinite(x.current)?x.current.toFixed(1)+' km/sa':'—'}</b></div><div><small>Basınç değişimi (3 sa)</small><b>${Number.isFinite(x.trend)?x.trend.toFixed(1)+' hPa':'—'}</b></div><div><small>Işık</small><b>${({day:'Gündüz',night:'Gece',twilight:'Alacakaranlık'})[A.light(x)]||'—'}</b></div></div>`:'<p>Bu gün için kesintisiz, risksiz iki saat bulunamadı ya da veri eksik.</p>'}<p class="hp94-muted">Su sıcaklığı, akıntı ve basınç açıklayıcıdır; doğrulanmamış biyolojik katsayı uygulanmaz. Kıyıda ölçüm değildir. Av garantisi ya da yüzdelik yakalama ihtimali değildir.</p><a href="${A.SOURCES.weather}" target="_blank" rel="noopener noreferrer">Model kaynakları · Open-Meteo</a>`;mod.querySelector('.hp94-forecast')?.remove();mod.prepend(el);}
const oldMarine=renderMarine;renderMarine=function(){oldMarine();guide(spot());};
const oldShore=window.renderShoreNotes;window.renderShoreNotes=function(s){oldShore?.(s);guide(s);};
hpViews.add('forecast','conditions',20,()=>{forecast();});
if(state.selectedSpot)guide(state.selectedSpot);
})();
