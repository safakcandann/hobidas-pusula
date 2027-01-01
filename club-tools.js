'use strict';
(()=>{
const E=escapeHtml, el=id=>document.getElementById(id), read5=(k,d)=>read('v5_'+k,d), save5=(k,v)=>write('v5_'+k,v);
let tab='event', rows=[], posts=[], active=read5('live',null), favorites=read5('favorites',[]), privateSpots=read5('private',[]), ticket=0;
const tabs={event:'Etkinlikler',live:'Canlı av',rank:'Lig & rozetler',chat:'Genel sohbet',expense:'Masraflar',personal:'Kişisel',assistant:'Av asistanı',backup:'Bulut yedek'};
const session=()=>window.hp96Session||window.hp5Session, name=id=>window.hpAvatarMarkup?.(id,session()?.members.find(m=>m.id===id)?.name)||E(session()?.members.find(m=>m.id===id)?.name||'Üye');
const status=t=>{if(el('hp5status'))el('hp5status').textContent=t};
hpViews.add('privateClub','tools',20,()=>{const p=document.createElement('section');p.id='hp5';p.className='v4card hp5';mod.prepend(p);window.hp5Render()});
window.hp5Render=function(section){if(Object.hasOwn(tabs,section))tab=section;ticket++;rows=[];posts=[];const r=el('hp5');if(!r)return;r.innerHTML='<div class="hp5head"><small>HOBİDAŞ PUSULAM</small><h2>Topluluk araçları</h2><p>Sohbet ve ortak kayıtlar tüm üyelere açıktır. Kişisel yedeklerin yalnızca sana görünür.</p></div><div class="hp5tabs">'+Object.entries(tabs).map(([k,v])=>`<button class="v4btn ${tab===k?'primary':''}" data-hp5="${k}">${v}</button>`).join('')+'</div><p id="hp5status" role="status" class="v4muted"></p><div id="hp5body"></div>';r.querySelectorAll('[data-hp5]').forEach(b=>b.onclick=()=>{tab=b.dataset.hp5;window.hp5Render()});if(tab==='event'&&session()){el('hp5body').textContent='Etkinlikler yükleniyor…'}else draw();if(['event','rank','chat','expense','backup'].includes(tab))load();window.dispatchEvent(new Event('hp-club-ready'))};
async function load(){const s=session(), t=++ticket;if(!s){status('Ortak özellikler için Akış sekmesinden hesabına giriş yap.');return}const selected=tab;try{let q=s.db.from('hp5_items').select('*').order('created_at',{ascending:false}).limit(500);q=selected==='event'?q.in('kind',['event','rsvp']):q.eq('kind',selected==='rank'?'live':selected);if(selected==='backup')q=q.eq('author',s.user.id).limit(1);const result=await q;if(result.error)throw result.error;let p=[];if(selected==='rank'){let a=await s.db.from('hp_posts').select('author,fish_count,created_at,kind').eq('kind','av').gte('created_at',new Date(new Date().getFullYear(),new Date().getMonth(),1).toISOString()).limit(1000);if(a.error)throw a.error;p=a.data}if(t!==ticket||selected!==tab||session()?.user.id!==s.user.id||!el('hp5body'))return;rows=result.data;posts=p;draw();status(selected==='event'?'':'Yenilemek için sekmeye dokun.')}catch(e){if(t===ticket){openCreator=false;status('Bağlantı kurulamadı. Yeniden denemek için sekmeye dokun.');if(selected==='event'&&el('hp5body'))el('hp5body').replaceChildren()}}}
async function put(kind,payload){const s=session();if(!s){status('Önce hesabına giriş yap.');return false}try{const {error}=await s.db.from('hp5_items').insert({kind,payload});if(error)throw error;status('Kaydedildi.');return true}catch(e){status(e.message);return false}}
const form=(fields,button)=>`<form id="hp5form">${fields}<button class="v4btn primary">${button}</button></form>`;
const field=(label,key,type='text',extra='')=>`<label>${label}</label><input aria-label="${label}" name="${key}" type="${type}" required ${extra}>`;
const list=(a,fn)=>a.length?a.map(fn).join(''):'<p class="v4muted">Henüz kayıt yok.</p>';
const block=(title,body)=>`<article class="hp5item"><strong>${title}</strong>${body}</article>`;
function bind(fn){const f=el('hp5form');if(f)f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;try{await fn(Object.fromEntries(new FormData(f)))}catch(err){status(err.message)}finally{b.disabled=false}}}
const eventTime=row=>{
 const raw=String(row.payload?.time||'');
 return Date.parse(raw+(/(Z|[+-]\d\d:\d\d)$/.test(raw)?'':'+03:00'));
};
const eventDate=row=>new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(eventTime(row));
const upcoming=items=>items.filter(row=>row.kind==='event'&&eventTime(row)>Date.now()&&!row.payload.cancelled).sort((a,b)=>eventTime(a)-eventTime(b));
window.hp98Events={upcoming,eventDate};
let openCreator=false;
function showCreator(){
 const box=el('create98');
 if(!box)return;
 openCreator=false;box.open=true;
 box.scrollIntoView({block:'center'});
}
window.addEventListener('hp98-create',()=>{openCreator=true;showCreator()});
function calendar982(row){
 const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const clean=x=>String(x||'').replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&');
 const enc=new TextEncoder();
 const fold=line=>{let n=0,out='';for(const c of line){const size=enc.encode(c).length;if(n+size>75){out+='\r\n ';n=1}out+=c;n+=size}return out};
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hobidas//Pusula//TR','BEGIN:VEVENT',
 'UID:'+clean(row.id)+'@hobidas-pusula','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(eventTime(row)),
 'SUMMARY:Hobidaş · '+clean(row.payload.area),'LOCATION:'+clean(row.payload.area),'DESCRIPTION:'+clean(row.payload.note),
 ...(window.HP22?.alarm()||[]),'END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n')
}
function drawEvents(b,data,mine){
 const wasChecked=b.querySelector('#joined982')?.checked;
 const joined=new Set();
 const future=upcoming(data);
 const areas=new Map(state.locationSource==='demo'?[]:getSpotsSortedByDistance().filter(p=>!p.personal).map(s=>[s.name.trim().toLocaleLowerCase('tr'),s.distanceKm]));
 const km999=r=>areas.get(String(r.payload.area||'').trim().toLocaleLowerCase('tr'));
 const past=data.filter(row=>!future.includes(row)).sort((a,b)=>eventTime(b)-eventTime(a));
 function eventCard(row,closed=false){
   const replies=new Map();
   for(const item of rows)if(item.kind==='rsvp'&&item.payload.event===row.id&&!replies.has(item.author))replies.set(item.author,item.payload.answer);
   const count=[...replies.values()].filter(a=>a==='Katılıyorum').length;
   if(!closed&&replies.get(mine)==='Katılıyorum')joined.add(row.id);
   const choices=['Katılıyorum','Kararsız','Katılmıyorum'].map(a=>`<button class="v4btn" data-event="${E(String(row.id))}" data-answer="${a}" aria-pressed="${replies.get(mine)===a}">${a}</button>`).join('');
   return block(E(row.payload.area||'Etkinlik')+(Number.isFinite(km999(row))?' · '+km999(row).toFixed(1)+' km':''),`<p>${Number.isFinite(eventTime(row))?E(eventDate(row)):'Tarih belirsiz'} · ${name(row.author)}</p><p>${E(row.payload.note||'')}</p><details><summary>${count} kişi katılıyor · Yanıtlar</summary>${[...replies].map(([id,a])=>'<p>'+name(id)+' · '+E(a)+'</p>').join('')||'İlk yanıtı sen ver.'}</details>${closed?'':'<div class="responses98">'+choices+'</div><button class="v4btn" data-calendar="'+E(String(row.id))+'">Takvime ekle</button><button class="v4btn" data-room="'+E(String(row.id))+'">Etkinlik sohbeti</button>'}`);
 }
 const formHTML=form(field('Mera','area','text','maxlength="160"')+field('Buluşma zamanı · Türkiye saati','time','datetime-local')+field('Hedef / açıklama','note','text','maxlength="500"'),'Etkinliği yayınla');
 b.innerHTML='<details id="create98"><summary>＋ Etkinlik oluştur</summary>'+formHTML+'</details><h3>Yaklaşan etkinlikler ('+future.length+')</h3>'+
 (future.length?'<label><input type="checkbox" id="nearEvent999"> 50 km içinde · eşleşen meralar</label> <label><input type="checkbox" id="joined982"> Katıldıklarım</label><div id="upcoming982">'+future.map(row=>eventCard(row)).join('')+'</div><p id="empty982" hidden>Katılacağın etkinlik yok. Tümünü görmek için filtreyi kaldır.</p>':'<p>Yaklaşan etkinlik yok. İlk buluşmayı sen planla.</p>')+
 (past.length?'<details><summary>Geçmiş etkinlikler ('+past.length+')</summary>'+past.map(row=>eventCard(row,true)).join('')+'</details>':'');
 const filter=el('joined982');
 if(!filter)window.hpNear16=false;
 if(filter){
  filter.checked=!!wasChecked;
  const nearby=el('nearEvent999');nearby.disabled=state.locationSource==='demo';
  if(nearby.disabled)nearby.parentElement.append(' · Konum seç');
  else if(window.hpNear16)nearby.checked=true;
  window.hpNear16=false;
  el('nearEvent999').onchange=filter.onchange=()=>{
   let count=0;Array.from(el('upcoming982').children).forEach((card,i)=>{const visible=(!filter.checked||joined.has(future[i].id))&&(!el('nearEvent999').checked||km999(future[i])<=50);card.style.display=visible?'':'none';if(visible)count++});
   el('empty982').textContent='Bu filtrelerde etkinlik yok.';el('empty982').hidden=count>0;
  };
  filter.onchange();
  b.querySelectorAll('[data-calendar]').forEach(btn=>btn.onclick=()=>{
   const row=future.find(r=>String(r.id)===btn.dataset.calendar);
   const a=document.createElement('a');
   const url=URL.createObjectURL(new Blob([calendar982(row)],{type:'text/calendar;charset=utf-8'}));
   a.href=url;a.download='hobidas-'+row.id+'.ics';document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000)
  })
 }
 b.querySelectorAll('[data-room]').forEach(btn=>btn.onclick=()=>window.hpRoom99?.(btn.dataset.room));
 const formNode=el('hp5form');
 formNode.elements.area.value=spot()?.name||'';if(openCreator)showCreator();
 bind(async f=>{
   if(!(eventTime({payload:f})>Date.now()))return status('İleri bir tarih ve saat seç.');
   if(!f.area.trim()||!f.note.trim())return status('Mera ve açıklama gir.');
   if(await put('event',f)){window.dispatchEvent(new Event('hp98-update'));await load()}
 });
 b.querySelectorAll('[data-event]').forEach(x=>x.onclick=async()=>{
   const target=future.find(row=>String(row.id)===x.dataset.event);
   if(!target||eventTime(target)<=Date.now())return load();
   if(x.getAttribute('aria-pressed')==='true')return;
   const siblings=x.parentElement.querySelectorAll('button');
   siblings.forEach(btn=>btn.disabled=true);
   try{if(await put('rsvp',{event:target.id,answer:x.dataset.answer}))await load()}
   finally{siblings.forEach(btn=>btn.disabled=false)}
 });
}
function draw(){const b=el('hp5body');if(!b)return;const s=session(), mine=s?.user.id;const data=rows.filter(r=>r.kind===tab);if(tab==='event'){drawEvents(b,data,mine)}
else if(tab==='chat'){b.innerHTML=form(field('Genel sohbet · tüm üyeler görebilir','text','text','maxlength="1000"'),'Gönder')+list(data,r=>block(name(r.author),`<p>${E(r.payload.text||'')}</p><small>${E(hp61Date(r.created_at))}</small>`));bind(async f=>{if(await put('chat',f))load()});}
else if(tab==='expense'){const total=data.reduce((n,r)=>n+(Number(r.payload.amount)||0),0);b.innerHTML=`<div class="hp5metric">${total.toFixed(2)} TL <small>Toplam · kişi başı ${s?.members.length?(total/s.members.length).toFixed(2):'—'} TL (eşit paylaşım varsayımı)</small></div>`+form(field('Masraf açıklaması','note','text','maxlength="150"')+field('Tutar (TL)','amount','number','min="0.01" max="100000" step="0.01"'),'Masraf ekle')+list(data,r=>block(E(r.payload.note||''),`<p>${name(r.author)} · ${Number(r.payload.amount).toFixed(2)} TL</p>`));bind(async f=>{if(await put('expense',{...f,amount:Number(f.amount)}))load()});}
else if(tab==='rank'){const month=new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime();const ranking=(s?.members||[]).map(m=>({id:m.id,name:m.name,count:posts.filter(p=>p.author===m.id).reduce((a,p)=>a+p.fish_count,0),live:rows.filter(r=>r.author===m.id&&Date.parse(r.created_at)>=month)})).sort((a,b)=>b.count-a.count);b.innerHTML='<h3>Bu ay · paylaşılan av kayıtları</h3>'+list(ranking,(r)=>block(window.hpAvatarMarkup?.(r.id,r.name)||E(r.name),`<div class="hp5metric">${r.count} balık</div><p>${[r.count>0?'İlk kayıt':'',r.live.length?'Canlı av tamamlandı':''].filter(Boolean).join(' · ')}</p>`))+'<p class="v4muted">Canlı av kayıtları ligde tekrar sayılmaz. En fazla 1000 aylık paylaşım değerlendirilir.</p>';}
else if(tab==='live'){
const history=read5('sessions',[]);if(active&&history.some(a=>a.start===active.start&&a.end)){active=null;save5('live',null)}const now=Date.now();
if(active){active.released=Number(active.released)||0;active.events=active.events||[];const elapsed=Math.max(0,Math.floor((now-active.start)/1000));b.innerHTML=`<div class="hp62-live-head"><small>AV DEVAM EDİYOR</small><h2>${E(active.area)}</h2><strong data-live-start="${Number(active.start)}">${Math.floor(elapsed/60)} dk</strong><p>${E(active.lure||'Yem belirtilmedi')}</p></div><div class="hp62-counters">${[['count','Balık'],['hit','Vuruş'],['released','Salınan']].map(([k,t])=>`<button class="v4btn" data-live-count="${k}"><b>${active[k]||0}</b><span>${k==='count'?'+1 balık':'+ '+t}</span></button>`).join('')}</div><button class="v4btn" id="undoCatch" ${active.events.length<2?'disabled':''}>Son işlemi geri al</button><form id="hp62Lure"><label>Yem değiştir</label><div class="hp62-inline"><input name="lure" required maxlength="160" placeholder="Yeni yem"><button class="v4btn">Kaydet</button></div></form><details><summary>Av hareketleri (${active.events.length})</summary>${list(active.events.slice(-15).reverse(),r=>`<p>${E(hp61Date(r.at))} · ${E(r.label)}</p>`)}</details><button class="v4btn primary" id="hp5finish">Avı bitir</button>`;
window.HP15?.live(b,active);window.HP22?.live(b,active);el('undoCatch').onclick=()=>{
 if(active.events.length<2)return;
 const events=active.events.slice(0,-1),last=active.events.at(-1),next={...active,events};
 if(last.kind==='lure')next.lure=events.filter(e=>e.kind==='lure').at(-1)?.lure||'';
 else if(['count','hit','released'].includes(last.kind))next[last.kind]=Math.max(0,(next[last.kind]||0)-1);
 if(save5('live',next)){active=next;draw()}
};
b.querySelectorAll('[data-live-count]').forEach(x=>x.onclick=()=>{const k=x.dataset.liveCount;if(k==='released'&&active.released>=active.count){status('Önce yakalanan balığı kaydet.');return}const next={...active,[k]:(Number(active[k])||0)+1,events:active.events.concat({at:Date.now(),kind:k,label:({count:'Balık',hit:'Vuruş',released:'Salındı'})[k],lure:active.lure})};if(save5('live',next)){active=next;draw();window.HP22?.feedback()}});el('hp62Lure').onsubmit=e=>{e.preventDefault();const v=new FormData(e.target).get('lure').trim();if(!v)return;const next={...active,lure:v,events:active.events.concat({at:Date.now(),kind:'lure',label:'Yem: '+v,lure:v})};if(save5('live',next)){active=next;draw()}};el('hp5finish').onclick=async()=>{if(!confirm('Avı bitirip raporu kaydedelim mi?'))return;const a={...active,end:Date.now(),minutes:Math.max(0,Math.round((Date.now()-active.start)/60000))};const latest=read5('sessions',[]);if(!save5('sessions',[...latest.filter(x=>x.start!==a.start),a]))return;window.HP22?.stop();active=null;save5('live',null);if(!el('hp5')?.classList.contains('guest11')&&session()&&confirm('Özet rapor tüm üyelerle paylaşılsın mı?')){const {rod,reel,...report}=a;await put('live',report)};draw();status('Av özeti yerel geçmişe kaydedildi.');window.HP17?.report(a);};
}else{const picker=(key,label)=>{const items=gear.filter(g=>g.type===key&&g.qty!==0);return items.length?'<label>'+label+'<select name="'+key+'"><option value="">Seçmeden devam et</option>'+items.map(g=>'<option>'+E(g.name)+'</option>').join('')+'</select></label>':''};
b.innerHTML=form(field('Mera','area','text',`maxlength="160" value="${E(spot().name)}"`)+field('Sahte / takım','lure','text',`maxlength="160" value="${E(window.hpPlannedLure||'')}"`)+picker('rod','Kamış')+picker('reel','Makine'),'Avı başlat')+'<button type="button" class="v4btn" id="pastTrip">Geçmiş av kaydet</button>';const tripForm=el('hp5form'),lureField=tripForm.elements.namedItem('lure');
lureField.required=false;lureField.placeholder=document.documentElement.lang==='en'?'Optional':'İsteğe bağlı';
if(state.locationSource==='demo'&&!state.mapSpotChosen24)tripForm.elements.namedItem('area').value='';
el('pastTrip').onclick=()=>{
 document.querySelector('.hp54-sheet [data-go="JOURNAL"]').click();
 resetJournalForm();toggleJournalForm(true);el('entrySpot').value=spot().name;el('entryDateTime').focus();
};window.hpPlannedLure='';bind(f=>{if(!f.area.trim())return status('Mera adı gir.');active={...f,area:f.area.trim(),start:Date.now(),count:0,hit:0,released:0,events:[{at:Date.now(),kind:'lure',label:'Başlangıç: '+f.lure,lure:f.lure}]};if(!save5('live',active)){active=null;return}window.HP17?.snapshot(active,spot());window.hp5Render('live')});}
b.insertAdjacentHTML('beforeend','<h3>Av geçmişi · cihazda</h3>'+list(history.slice(-10).reverse(),r=>block(E(r.area),`<p>${Number(r.count)||0} balık · ${Number(r.hit)||0} vuruş · ${Number(r.released)||0} salım · ${Number(r.minutes)||0} dk</p>`)));window.HP17?.trips(b,history);}
else if(tab==='personal'){favorites=read5('favorites',[]);b.innerHTML=`<h3>Favori meralar</h3><button id="hp5fav" class="v4btn">${favorites.includes(spot().name)?'Favoriden çıkar':'Seçili merayı favorile'} · ${E(spot().name)}</button><p>${favorites.map(E).join(' · ')||'Henüz yok'}</p><h3>Gizli meralar (cihazda)</h3>`+form(field('Mera adı','name','text','maxlength="100"')+field('Enlem','lat','number','min="-90" max="90" step="any"')+field('Boylam','lon','number','min="-180" max="180" step="any"'),'Gizli mera kaydet')+list(privateSpots,r=>block(E(r.name),`<p>${E(r.lat)}, ${E(r.lon)}</p>`))+'<h3>Av öncesi kontrol</h3>'+['Kamış ve makine','Sahte yemler','Lider ve misina','Kafa lambası','Su ve ilk yardım','Av izni ve güvenlik'].map(x=>`<label><input type="checkbox" data-check="${x}" ${read5('checks',[]).includes(x)?'checked':''}> ${x}</label>`).join('');el('hp5fav').onclick=()=>{const n=spot().name;favorites=favorites.includes(n)?favorites.filter(x=>x!==n):[...favorites,n];save5('favorites',favorites);draw()};bind(f=>{privateSpots.push(f);save5('private',privateSpots);draw()});b.querySelectorAll('[data-check]').forEach(x=>x.onchange=()=>save5('checks',[...b.querySelectorAll('[data-check]:checked')].map(y=>y.dataset.check)));}
else if(tab==='assistant'){const lures=gear.filter(x=>x.type==='lure');const advice=species[target]||species.istavrit;b.innerHTML=block('Kural tabanlı av önerisi',`<p>${E(spot().name)} · ${E(advice[0])}</p><p>${E(advice[2])}</p><p>Çantandaki sahteler: ${lures.map(x=>E(x.name)).join(', ')||'Henüz eklenmedi.'}</p><p>Yerel canlı av geçmişi: ${read5('sessions',[]).length} seans. Bu bir yapay zekâ veya doğrulanmış yakalama tahmini değildir.</p>`);}
else if(tab==='backup'){const latest=data.find(r=>r.author===mine);b.innerHTML='<p>Kişisel kayıtların yalnızca kendi hesabına görünür. Yedek alma ve geri yükleme manuel; otomatik eşitleme değildir.</p><button class="v4btn primary" id="hp5save">Buluta yedekle</button> <button class="v4btn" id="hp5restore" '+(!latest?'disabled':'')+'>Son yedeği geri yükle</button><p>'+ (latest?'Son yedek: '+E(hp61Date(latest.created_at)):'Yedek yok')+'</p>';el('hp5save').onclick=async()=>{if(!session())return status('Giriş yap.');if(!confirm('Bu cihazdaki kişisel kayıtları giriş yaptığın hesabın bulut yedeğine kaydediyorsun. Kayıtların sana ait olduğundan emin misin?'))return;try{const snapshot=hp68Backup.snapshot();hp68Backup.normalize(snapshot);if(await put('backup',{snapshot}))load()}catch(e){status('Yedek alınamadı: '+e.message)}};el('hp5restore').onclick=()=>{if(!latest||latest.author!==session()?.user.id)return;try{const decoded=hp68Backup.normalize(latest.payload.snapshot);if(!confirm('Yedekte bulunan kişisel kayıtlar bu cihazdaki karşılıklarının yerini alacak. Önce JSON yedeği alman önerilir. Devam edilsin mi?'))return;hp68Backup.apply(decoded);location.reload()}catch(e){status('Geri yükleme hatası: '+e.message)}};}
}
const style=document.createElement('style');style.textContent='.hp5head{padding:22px;border-radius:18px;background:linear-gradient(120deg,#07565b,#102c46);margin-bottom:14px}.hp5head h2{font-size:28px;font-weight:800}.hp5head small{letter-spacing:2px;color:#99f6e4}.hp5tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}.hp5item{border:1px solid #1d4655;border-radius:14px;padding:14px;margin:9px 0;background:#102b38}.hp5metric{font-size:24px;font-weight:800;color:#5eead4;padding:10px 0}.hp5metric small{display:block;font-size:12px;color:#b4d5dc;font-weight:400}.hp5 form{margin:12px 0}.hp5 input[type=checkbox]{width:auto;margin-right:8px}.hp5 label{display:block}';document.head.append(style);
})();
