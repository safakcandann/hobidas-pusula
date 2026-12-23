(()=>{
'use strict';
const by=id=>document.getElementById(id);
function make(tag,cls,label){
 const node=document.createElement(tag);node.className=cls;
 if(label!=null)node.textContent=label;return node
}
function link(url,text){
 const anchor=make('a','coast-link',text);
 if(/^https:\/\//.test(url)){anchor.href=url;anchor.target='_blank';anchor.rel='noopener noreferrer'}
 return anchor
}
const coast=by('pusulaView'),heading=by('shoreHeadingName');
const insights=make('div','coast-grid'),place=make('article','coast-card');
insights.id='insightV10';place.id='placeV10';
const aside=coast.querySelector(':scope>aside');
aside.before(insights);
const analysis=coast.querySelector(':scope>section:not(.shore-heading)');
if(analysis)analysis.prepend(place);else insights.after(place);
const mapCard=by('meraMap')?.parentElement;
const switcher=coast.querySelector('.switch10');
if(mapCard&&switcher){
 const directory=by('hp8shops');
 if(directory)aside.querySelector('.sea-card')?.append(directory);
 mapCard.classList.add('map11');
 switcher.before(mapCard);
 const save=by('quickSaveToJournalBtn');
 if(save)aside.querySelector('.sea-card').append(save);
 const grip=make('button','grip11');grip.type='button';
 grip.setAttribute('aria-label','Tahmini göster');grip.onclick=()=>window.hpPanel10('forecast');
 switcher.before(grip);
 let startY;
 const reset=()=>{startY=undefined};
 for(const area of [grip,switcher]){
  area.addEventListener('touchstart',e=>{startY=e.touches.length===1?e.touches[0].clientY:undefined},{passive:true});
  area.addEventListener('touchcancel',reset);
  area.addEventListener('touchend',e=>{
   if(startY===undefined)return;
   const delta=(e.changedTouches[0]?.clientY??startY)-startY;reset();
   if(Math.abs(delta)>44)window.hpPanel10(delta>0?'map':'forecast')
  },{passive:true})
 }
}
if(by('shore97'))insights.append(by('shore97'));
const shortDistance=d=>d.toLocaleString('tr-TR',{maximumFractionDigits:1})+' km';
function paintPlace(){
 const s=state.selectedSpot;
 if(!s)return;
 const pending=state.locationSource==='demo'&&!state.mapSpotChosen24;
 const label=heading.closest('.shore-heading');
 label.classList.toggle('location-pending',pending);
 label.querySelector('small').textContent=pending?'Konum bekleniyor':'Seçili mera';
 if(pending){place.hidden=true;return}
 place.hidden=false;
 const items=make('dl','coast-data');
 const distance=state.locationSource==='demo'?null:haversineKm(state.userLat,state.userLon,s.lat,s.lon);
 const rows=[['Su',s.fresh?'Tatlı su':'Tuzlu su'],['Kuş uçuşu',distance==null?'Konum bekleniyor':shortDistance(distance)],['Zemin',s.bottom],['Akıntı',s.current]];
 for(const [key,value] of rows){
  const cell=make('div','');cell.append(make('dt','',key),make('dd','',value||'Veri yok'));items.append(cell)
 }
 const h=make('h3','',s.discovery?'Keşif noktası':'Mera bilgisi');
 const same14=place.dataset.spot===String(s.id);
 const old=place.querySelector('.science14');
 const keep=same14&&!place.dataset.refresh15?[...place.querySelectorAll('.fold11')].filter(n=>!n.parentElement.closest('.fold11')):[];
 const expanded=!!(same14&&old?.open);
 delete place.dataset.refresh15;place.dataset.spot=s.id;
 place.replaceChildren(h,items);
 if(keep.length)place.append(...keep);else {window.HPCoast?.place(place,s);window.hpArea12?.(place,s)}
 if(s.desc)place.append(make('p','coast-note',s.desc));
 if(s.discovery)place.append(make('p','coast-note','Bu işaret bir referans noktasıdır. Kıyı erişimi ve av izni doğrulanmadı.'));
 const links=make('div','coast-actions');
 links.append(link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.lat+','+s.lon),'Haritada aç ↗'));
 if(s.gdw&&Number.isInteger(s.gdw)){
  links.append(link('https://services8.arcgis.com/oTalEaSXAuyNT7xf/arcgis/rest/services/GDW_v1_epsilon_gdb/FeatureServer/0/query?where=GDW_ID%3D'+s.gdw+'&outFields=GDW_ID%2CDAM_NAME&outSR=4326&f=pjson','GDW #'+s.gdw+' ↗'))
 }else if(/^https:\/\//.test(s.source95||''))links.append(link(s.source95,'Kaynak ↗'));
 place.append(links);
 const science=make('details','science14');
 science.append(make('summary','',document.documentElement.lang==='en'?'Weather and water details':'Hava ve su ayrıntıları'));
 const review=place.querySelector('.area12 textarea')?.closest('details');
 const notes=place.querySelector('form')?.closest('details');
 const calendar=place.querySelector('.fold11');
 for(const n of [...place.children]){
  if([h,items,links,review,notes,calendar].includes(n)||s.discovery&&n===links.previousElementSibling)continue;
  science.append(n)
 }
 window.HPV10?.observations(science,s);window.HP15?.offline(science,s);window.HP16?.water(science,s);window.HP17?.site(science,s);
 const gallery=science.querySelector('.gallery10')?.closest('details');
 if(gallery)place.append(gallery);
 place.append(science);science.open=expanded;
 const brief=make('div','quick14');
 for(const row of [...items.children].slice(0,2))brief.append(make('span','',row.lastElementChild.textContent));
 h.after(brief);science.children[0].after(items);
 const source=links.children[1];if(source)science.append(source);


 const near=(window.hpShopsV10||[]).map(([name,addr,lat,lon,url])=>({name,addr,url,d:haversineKm(s.lat,s.lon,lat,lon)})).filter(x=>x.d<=40).sort((a,b)=>a.d-b.d).slice(0,3);
 if(near.length){
  const group=make('details','coast-shops');group.append(make('summary','','Yakındaki mağazalar · '+near.length));
  group.append(make('small','','Meraya kuş uçuşu mesafe'));
  for(const x of near)group.append(link(x.url||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.name+' '+x.addr),x.name+' · '+shortDistance(x.d)+' ↗'));
  place.append(group)
 }
}
new MutationObserver(paintPlace).observe(heading,{childList:true,subtree:true});
window.addEventListener('hp-position',paintPlace);
window.addEventListener('load',paintPlace);
paintPlace();
const deep=make('details','deep14');
 deep.append(make('summary','',document.documentElement.lang==='en'?'Charts and equipment':'Grafikler ve takım analizi'));
 if(analysis){
  for(const node of [...analysis.children])if(node!==place)deep.append(node);
  analysis.append(deep);
  new MutationObserver(()=>{
   for(const node of [...analysis.children])if(node!==place&&node!==deep)deep.append(node)
  }).observe(analysis,{childList:true})
 }
const sections=[coast.querySelector('.shore-heading'),insights,place];
let frame;
function track(){
 if(frame||document.body.dataset.hp54page!=='PUSULA')return;
 frame=requestAnimationFrame(()=>{
  frame=null;let i=0;
  for(let j=1;j<3;j++)if(sections[j].offsetHeight&&sections[j].getBoundingClientRect().top<=innerHeight*.28)i=j;
  coast.querySelectorAll('.switch10 button').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
 })
}
window.addEventListener('scroll',track,{passive:true});
settingsSections.set('appearance',()=>{
 const hero=mod.querySelector('.v4hero');
 if(hero){hero.replaceChildren(make('h2','','Ayarlar'));mod.prepend(hero)}
 const personal=mod.querySelector('.tools999');
 if(personal){
  personal.classList.add('preferencesV10');
  const theme=by('theme999');
  if(theme){
   personal.querySelector('h3').textContent='Görünüm';
   const modes=make('div','modesV10');modes.setAttribute('role','group');modes.setAttribute('aria-label','Tema');
   for(const [id,title] of [['light','Açık'],['dark','Koyu'],['system','Sistem']]){
    const b=make('button','',title);b.type='button';b.dataset.mode=id;
    b.onclick=()=>{localStorage.setItem('hp999theme',id);window.hpThemeV10();refresh()};
    modes.append(b)
   }
   function refresh(){for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.mode===(localStorage.getItem('hp999theme')||'light')))}
   theme.replaceWith(modes);refresh();window.HP16?.settings(personal);window.HP17?.info(personal);
  }
  const data=make('details','settingsV10');
  data.id='backup15';data.append(make('summary','','Yedekleme ve eşitleme'));
  window.HP15?.backup(data);
  const sync=by('get999')?.closest('details');
  if(sync)data.append(sync);
  if(by('copy999'))data.append(by('copy999'));
  const danger=personal.querySelector('form')?.closest('details');
  personal.after(data);window.hpSecurity20(data,window.hpPushClient);window.HP19?.settings(data,window.hpPushClient);if(danger){danger.classList.add('settingsV10','dangerV10');mod.append(danger)}
 }
 for(const card of [...mod.querySelectorAll(':scope>.v4card:not(.preferencesV10)')]){
  const title=card.querySelector('h3');if(!title)continue;
  const fold=make('details','settingsV10');
  const caption=title.textContent.trim();
  fold.append(make('summary','',caption==='Telefon bildirimleri'?'Bildirimler':caption));
  title.remove();
  if(caption==='Yedekleme'&&by('backup15')){by('backup15').append(card);continue}
  card.before(fold);fold.append(card);
  if(caption==='Sürüm ve güncelleme')fold.firstChild.textContent='Uygulama hakkında · '+(window.hpRelease?.version||'10')
 }
});
})();

(()=>{
'use strict';
const en=localStorage.getItem('hp10_locale')==='en';
const dictionary={
 'Hedef balık':'Target fish','Uygunluk için hedef tür':'Target species','Hangi yem ve renk?':'Lure and colour',
 'Hava, takım ve puan hesabı':'Weather, tackle and score','İki mera karşılaştır':'Compare two spots','Av bildirimi':'Fishing alert',
 'Riskli koşullar · Avı ertele. Tür önerisi kapalı.':'Unsafe conditions. Postpone your trip. Species advice is off.',
 'Elverişli':'Favourable','Zorlayıcı':'Challenging','Orta':'Moderate','Puan kıyı koşullarını gösterir. Balık garantisi vermez.':'The score reflects conditions. It does not guarantee a catch.',
 'Rüzgâr ve dalgayı kıyıda tekrar kontrol et.':'Check wind and waves again at the shore.',
 'Ekipman ayrıntıları':'Item details','Katalog fotoğrafı eksik':'No catalogue photo','Hava ve su ayrıntıları':'Weather and water details',
 'Bu işaret bir referans noktasıdır. Kıyı erişimi ve av izni doğrulanmadı.':'Reference point only. Shore access and fishing permission are unverified.',
 'Topluluk menüsü':'Community menu','Gönderi paylaş':'Share post','Akış':'Feed','Hikâye ekle':'Add story','Yalnızca arkadaşlarım':'Friends only','Tüm üyeler':'All members','Yeni gönderi':'New post','Gönderi':'Post','Görünürlük':'Visibility','Av arkadaşı':'Fishing buddy','Paylaş':'Share','Arkadaşlar':'Friends','Mesajlar':'Messages','Giriş yap':'Sign in','Üye ol':'Sign up',
 'Yalnızca kaydedilen avlar; süre girilen kayıtlar saat başına balık hesabına katılır.':'Only timed trips count towards fish per hour.','Başarılı av oranı':'Trip success rate','Saat başına balık':'Fish per hour','Sıfır av':'Trips without catches','Konumumu Bul':'Find me','GPS Konumumu Bul':'Find my GPS position','Harita katmanları ve saha işaretleri':'Layers and field markers','Derinlik katmanı':'Depth layer','Rüzgâr haritası ↗':'Wind map ↗','HOBİDAŞ PUSULA / BALIK REHBERİ':'HOBİDAŞ PUSULA / FISH GUIDE','Tüm ürünler':'All products','Son seçilenler':'Recent picks','Favoriler':'Favourites','Fotoğraflı':'With photos','Tüm markalar':'All brands','Öneri nasıl hesaplanıyor?':'How is this calculated?','Çantanda yok':'Not in your bag','Yakındaki meralar değerlendiriliyor…':'Checking nearby spots…',

 'Menü':'Menu','Ava başla':'Start trip','Av kaydet':'Log catch','Etkinlikler':'Events','Hava verisine ulaşılamadı.':'Weather unavailable.','Biraz sonra yeniden dene.':'Try again shortly.','Tekrar dene':'Retry','Merayı aç':'Open spot','Tüm öneriler':'All recommendations','Diğer meraları karşılaştır ›':'Compare other spots ›','Çantanda yok':'Not in your bag','Öneri nasıl hesaplanıyor?':'How is this calculated?','Konumu kullan':'Use my location','Çanta ve av günlüğü eşitleme':'Sync gear and journal','Saha notlarım':'Field notes','Av hazırlığı':'Trip checklist','Bulut yedeğini sil':'Delete cloud backup','Bugün için uygun iki saat bulunamadı.':'No suitable two-hour window today.','Yarın için uygun iki saat bulunamadı.':'No suitable two-hour window tomorrow.',
 'Balığı tanı: fotoğraftan tür analizi':'Identify fish from a photo','Balık ara':'Find fish','Su türü':'Water type','Ana Sayfa':'Home','Ana sayfa':'Home','Meralar':'Fishing spots','Çantam':'Gear','Topluluk':'Community','Balığı Tanı':'Identify','Balığı tanı':'Identify fish','Diğer araçlar':'More tools','Diğer araçlar ▾':'More tools ▾','Ayarlar':'Settings',
 '7 günlük tahmin':'7-day forecast','Av zamanını planla':'Plan your trip','Mera bulucu':'Spot finder','Kıyıları karşılaştır':'Compare spots','Av önerileri':'Fishing tips','Mera ve takıma göre':'By spot and gear','Bilgi ve eğitim':'Learn','40 teknik rehber':'40 guides','Fotoğraftan tür analizi':'Identify from a photo','Av günlüğüm':'My journal','Kişisel saha kayıtların':'Your fishing logs','Balık rehberi':'Fish guide','Türler ve teknikler':'Species and techniques','Boğazda Olta':'Bosphorus fishing','7 mera · 3D kıyı avı':'7 spots · 3D shore fishing','Bildirimler ve yedekleme':'Alerts and backup','Av hazırlığı':'Trip planning','Saha defteri':'Field notes','Oyun ve ayarlar':'Game and settings',
 'Bugün kıyıda':'Today on the coast','Konum bekleniyor':'Waiting for location','Konumu yenile':'Update location','Haritadan seç':'Choose on map','Tuzlu su':'Saltwater','Tatlı su':'Freshwater','Mera ve koşulları incele ›':'View spot and conditions ›','Rüzgâr':'Wind','Dalga':'Waves','Hava':'Weather','Basınç':'Pressure','Hobidaşlarla paylaş':'Share with the community','Avın, fotoğrafın veya yeni planın':'Your catch, photo or next trip','Bugün nasıl avlanalım?':'How to fish today','Tüm öneriler ›':'All tips ›','Arkadaşlarından haberler':'Friends’ updates','Topluluk ›':'Community ›',
 'Harita':'Map','Tahmin':'Forecast','Mera bilgisi':'Spot details','Seçili mera':'Selected spot','Keşif noktası':'Exploration point','Kuş uçuşu':'Distance','Su':'Water','Zemin':'Bottom','Akıntı':'Current','Haritada aç ↗':'View on map ↗','Kaynak ↗':'Source ↗','İstasyon ve deniz modeli':'Station and marine model',
 'Takım çantam':'My tackle box','Ekipmanım':'My gear','Katalogdan ekle':'Catalogue','Takımlarım':'My kits','Uyumluluk':'Compatibility','+ Ekipman ekle':'+ Add gear','İptal':'Cancel','Kaydet':'Save','Kapat':'Close','Ara':'Search','Görünüm':'Appearance','Tema':'Theme','Açık':'Light','Koyu':'Dark','Sistem':'System','Bildirimler':'Notifications','Gizlilik ve katkı':'Privacy and contribution','Yedekleme ve eşitleme':'Backup and sync','Çanta ve av günlüğü eşitleme':'Sync gear and journal','Buluttan al':'Restore from cloud','Tahmine katkı':'Forecast contribution','Özeti paylaş':'Share summary','Katkımı geri çek':'Withdraw contribution','Ekran açılışlarını say':'Count screen visits','Tür koleksiyonu ve aylık rozetler':'Species and monthly badges',
 'Balığın tamamını yandan kadraja al':'Frame the entire fish from the side','Canlı kamera':'Camera preview','Fotoğraf çek':'Take photo','Yakınlaştır':'Zoom','Yeniden çek':'Retake','Işık':'Flashlight','Kamerayı aç':'Open camera','Fotoğrafın analiz için Google Gemini\'ye gönderilmesini kabul ediyorum. Ücretsiz hizmette içerik ürün geliştirmede kullanılabilir.':'I agree to send this photo to Google Gemini for analysis. Content may be used for product development on the free service.','Balığı analiz et':'Identify fish','Kamera açılıyor…':'Starting camera…','Mera ara':'Search spots','Bölge seç':'Choose region','Av günlüğünde ara':'Search journal','Mağaza ara':'Find a shop','Türleri tanı':'Explore species','Türü incele ›':'View species ›'
};
function translate(el){
 if(!el||!en)return;
 for(const n of el.childNodes){
  if(n.nodeType!==3)continue;
  const k=n.data.trim();if(Object.hasOwn(dictionary,k))n.data=n.data.replace(k,dictionary[k])
 }
 for(const attr of ['placeholder','aria-label']){
  const k=el.getAttribute(attr);if(Object.hasOwn(dictionary,k))el.setAttribute(attr,dictionary[k])
 }
}
const selector='#fit995 :is(label,select,summary,h3,p,button),#placeV10 :is(.coast-note,.quick14 span),#hp56inventory summary,#gpsBtn span,#v4stats .v4muted,.v4hero small,.v4hero .v4muted,#hp62MapTools :is(summary,button),.pub-title h2,.pub-head h2,.pub-btn,.pub-dialog form :is(label,option,button),#hpGearEditor :is(button,option),#v4module .v4card small,#v4module .v4card b,#hp55academy .hp55-kicker,[data-hpnav],[data-hpnav] span,#hp54menu,#hp54menu span,.hp54-sheet :is(h2,h3,button,small,b,.guide10,.hp61-consent,input,video),#hp53home :is(h1,h2,button,small,summary,.hp-today-how,.hp-today-bag,.hp54-share b),.switch10 button,#placeV10 :is(h3,dt,a,summary),.shore-heading small,.settingsV10 :is(summary,label,button,h3),.modesV10 button,.tools999 h3,.tools999 summary,.v4hero h2,.hp91-nav button,.hp91-hero :is(h2,button),.hp6-guide-card button';
function labels(){
 for(const [id,label] of Object.entries({spotSearchInput:'Mera ara',regionFilter:'Bölge seç',journalSearchInput:'Av günlüğünde ara',hp6fishquery:'Balık ara',hp6fishtype:'Su türü',hp53gps:'Konum durumu'})){
  const el=document.getElementById(id);if(el&&!el.hasAttribute('aria-label'))el.setAttribute('aria-label',dictionary[label]&&en?dictionary[label]:label)
 }
 if(en)document.querySelectorAll(selector).forEach(translate)
}
if(en)document.documentElement.lang='en';
document.querySelector('#hp53gps')?.setAttribute('role','status');
const nav=[...document.querySelectorAll('[data-hpnav]')];
nav.forEach((button,i)=>button.addEventListener('keydown',e=>{
 const next={ArrowLeft:(i+nav.length-1)%nav.length,ArrowRight:(i+1)%nav.length,Home:0,End:nav.length-1}[e.key];
 if(Number.isInteger(next)){e.preventDefault();nav[next].focus()}
}));
function personalize(){
 for(const [k,sel] of [['updates','.hp-home-feed'],['share','.hp54-share'],['daily','#hp55daily']]){
  const el=document.querySelector(sel);if(el)el.classList.toggle('hide10',localStorage.getItem('hp10_'+k)==='hide')
 }
}
settingsSections.set('locale',()=>{
 const d=document.createElement('details');d.className='settingsV10';
 const title=document.createElement('summary');title.textContent=en?'Language and home screen':'Dil ve ana sayfa';d.append(title);
 const lang=document.createElement('select');lang.setAttribute('aria-label','Dil / Language');
 lang.add(new Option('Türkçe','tr'));lang.add(new Option('English · Beta','en'));lang.value=en?'en':'tr';
 lang.onchange=()=>{localStorage.setItem('hp10_locale',lang.value);location.reload()};d.append(lang);
 for(const [k,tr,eng] of [['updates','Arkadaşlarından haberler','Friends’ updates'],['share','Paylaşım kısayolu','Share shortcut'],['daily','Günün bilgisi','Daily tip']]){
  const l=document.createElement('label'),cb=document.createElement('input');cb.type='checkbox';cb.checked=localStorage.getItem('hp10_'+k)!=='hide';
  cb.onchange=()=>{localStorage.setItem('hp10_'+k,cb.checked?'show':'hide');personalize()};
  l.append(cb,en?eng:tr);d.append(l)
 }
 mod.querySelector('.preferencesV10')?.after(d);labels()
});
personalize();labels();
new MutationObserver(labels).observe(document.body,{attributes:true,attributeFilter:['data-hp54page']});
if(en){
 const observer=new MutationObserver(changes=>{
  for(const change of changes){
   for(const node of change.addedNodes){
    if(node.nodeType===3){if(node.parentElement?.matches(selector))translate(node.parentElement);continue}
    if(node.nodeType!==1)continue;
    if(node.matches(selector))translate(node);node.querySelectorAll(selector).forEach(translate)
   }
  }
 });
 observer.observe(document.body,{childList:true,subtree:true})
}
})();
