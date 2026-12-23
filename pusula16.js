(()=>{
'use strict';
const finite=Number.isFinite,wrap=a=>(a%360+360)%360;
function balance(rod,rodCenter,reel,reelCenter,line){
 if(![rod,rodCenter,reel,reelCenter,line].every(finite)||rod<=0||reel<=0||line<0)return null;
 return {grams:rod+reel+line,cm:(rod*rodCenter+(reel+line)*reelCenter)/(rod+reel+line)}
}
function capacity(d,m,target,back,bm){
 if(![d,m,target,back,bm].every(finite)||Math.min(d,m,target)<=0||bm<0||back<0||bm>0&&!back)return null;
 const volume=d*d*m-back*back*bm;
 return volume<0?null:Math.floor(volume/(target*target)+1e-8)
}
function drift(x,bearing){
 if(!finite(bearing)||bearing<0||bearing>360)return null;
 const cross=(angle,speed)=>finite(speed)&&speed>=0&&finite(angle)?speed*Math.sin((angle-bearing)*Math.PI/180):null;
 const current=cross(x.currentDir,x.current),wind=cross(x.dir+180,x.wind);
 return {wind:finite(x.dir)?wind:null,current,side:!finite(current)||Math.abs(current)<.05?0:-Math.sign(current)}
}
function history(rows,s,id,now,valid){
 const seen=new Set(),by=new Map();
 for(const r of rows){
  if(!valid(r)||seen.has(r.id)||r.spotId!==s.id||r.species!==id||r.method==='Bugün kartı'||now-r.at>365*864e5||r.at>now)continue;
  const key=String(r.lure||'').trim().toLocaleLowerCase('tr');if(!key)continue;
  seen.add(r.id);
  const a=by.get(key)||{name:r.lure,n:0,count:0,minutes:0};a.n++;a.count+=r.count;a.minutes+=r.minutes;by.set(key,a)
 }
 return [...by.values()].filter(r=>r.minutes>=60&&r.n>=2&&r.count>0).sort((a,b)=>b.count/b.minutes-a.count/a.minutes||b.minutes-a.minutes)
}
function hours(times,base){
 const lookup=new Map(times.map((v,i)=>[Date.parse(v+':00+03:00'),i]));
 return Array.from({length:24},(_,i)=>lookup.get(base+i*3600000)??-1)
}
if(typeof module!=='undefined'&&module.exports){module.exports={balance,capacity,drift,history,hours};return}
const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
const fishEN={
 "istavrit": "Horse mackerel",
 "levrek": "European sea bass",
 "cinekop": "Bluefish",
 "palamut": "Atlantic bonito",
 "eskina": "Brown meagre",
 "iskorpit": "Scorpionfish",
 "karagoz": "Two-banded seabream",
 "ispari": "Annular seabream",
 "cupra": "Gilthead seabream",
 "mirmir": "Striped seabream",
 "kefaldeniz": "Grey mullet",
 "zargana": "Garfish",
 "mezgit": "Whiting",
 "barbun": "Red mullet",
 "tekir": "Striped red mullet",
 "kirlangic": "Gurnard",
 "trakonya": "Weever",
 "dil": "Sole",
 "kalkan": "Turbot",
 "uskumru": "Atlantic mackerel",
 "kolyoz": "Chub mackerel",
 "sardalya": "Sardine",
 "hamsi": "Anchovy",
 "minekop": "Shi drum",
 "sazan": "Carp",
 "turna": "Pike",
 "tatlilevrek": "European perch",
 "kefal": "Chub",
 "sudak": "Zander",
 "yayin": "Wels catfish",
 "kizilkanat": "Rudd",
 "kadife": "Tench",
 "capak": "Common bream",
 "gumus": "Silverside"
};
const terms={
 "Kurt / çubuk silikon": "Soft worm or stick",
 "Mikro jig": "Micro jig",
 "Çapari": "Sabiki rig",
 "Shad (kuyruklu) silikon": "Paddle tail shad",
 "Minnow (maket)": "Minnow plug",
 "Su üstü pencil": "Topwater pencil",
 "Metal jig": "Metal jig",
 "Kaşık": "Spoon",
 "Minnow": "Minnow",
 "Ağır minnow": "Heavy minnow",
 "Kerevit / yaratık silikon": "Soft craw or creature",
 "Yaratık / kurt silikon": "Soft creature or worm",
 "Kokulu kurt / karides silikon": "Scented worm or shrimp",
 "Küçük iğneli dip takımı": "Small-hook bottom rig",
 "Kokulu kurt silikon": "Scented soft worm",
 "Küçük dip takımı": "Small bottom rig",
 "Karides / yengeç silikon": "Soft shrimp or crab",
 "Dip takımı": "Bottom rig",
 "Surf dip takımı": "Surf rig",
 "Kurt silikon (Carolina rig)": "Soft worm (Carolina rig)",
 "Şamandıralı ekmek takımı": "Bread float rig",
 "Şamandıralı ince takım": "Light float rig",
 "İnce kaşık": "Slim spoon",
 "Derin dip takımı": "Deep bottom rig",
 "Kurt silikon (Carolina)": "Soft worm (Carolina)",
 "Kurt silikon": "Soft worm",
 "Shad silikon": "Soft shad",
 "Büyük shad": "Large shad",
 "İnce çapari": "Light sabiki",
 "Karides silikon": "Soft shrimp",
 "Method feeder / dip takımı": "Method feeder or bottom rig",
 "Dönen kaşık": "Spinner",
 "Kurt / shad silikon": "Soft worm or shad",
 "Küçük dönen kaşık": "Small spinner",
 "Küçük minnow": "Small minnow",
 "Mini minnow": "Mini minnow",
 "Mini silikon": "Small soft lure",
 "İnce minnow": "Slim minnow",
 "Büyük shad silikon": "Large soft shad",
 "Şamandıralı dip takımı": "Float rig near bottom",
 "Feeder dip takımı": "Feeder rig",
 "Mini çapari": "Mini sabiki",
 "Bırak, 3–5 sn batır, yavaş sar; arada kısa tırtıkla.": "Let it sink for 3–5 seconds. Retrieve slowly with occasional twitches.",
 "Dibe bırak, kısa zıplatmalarla yukarı al.": "Let it reach bottom and lift in short hops.",
 "Sürü geçerken orta suda yavaşça salla.": "Jig gently at mid-depth as the school passes.",
 "Dibe değdir, yavaş ve düzenli sar; arada dur.": "Touch bottom and retrieve slowly with pauses.",
 "Yavaş sar, 1–2 sn duraklat.": "Retrieve slowly with 1–2 second pauses.",
 "Zigzag (walk the dog) aksiyonla yüzeyde gez.": "Walk the lure in a zigzag on the surface.",
 "Uzağa at, orta suda hızlı sar ve zıplat.": "Cast far and jig on a fast midwater retrieve.",
 "Düzenli ve hızlı sar.": "Retrieve fast and steadily.",
 "Hızlı sar, ani duraklat.": "Retrieve fast and stop suddenly.",
 "Uzağa at, hızlı sar; arada sert çek.": "Cast far and retrieve fast with occasional sharp pulls.",
 "Hızlı ve düzenli sar.": "Use a fast, steady retrieve.",
 "Hızlı sar.": "Retrieve fast.",
 "Taş aralarında dipte yavaşça sürükle, sık dur.": "Drag slowly between rocks with frequent pauses.",
 "Dipte zıplat, taş kenarında beklet.": "Bounce along bottom and pause by rocks.",
 "Kayalık kenarında yavaşça dibe bırak, hafif tırtıkla.": "Let it sink beside rocks and twitch gently.",
 "Midye, karides veya boru kurdu ile.": "Use mussel, shrimp or ragworm.",
 "Dibe yakın yavaş sürükle.": "Drag slowly near bottom.",
 "Boru kurdu ile.": "Use ragworm.",
 "Dipte çok yavaş sürükle.": "Drag very slowly on bottom.",
 "Yengeç veya midye ile.": "Use crab or mussel.",
 "Boru kurdu veya kum kurdu ile dalga kırılma hattına at.": "Cast ragworm or sandworm to the breakers.",
 "Kum dipte yavaşça sürükle.": "Drag slowly over sand.",
 "Hamur veya ekmekle yüzeyin hemen altında.": "Fish dough or bread just below the surface.",
 "Balık eti şeridiyle yüzeyde sürükle.": "Draw a strip of fish along the surface.",
 "Yüzeye yakın hızlı sar.": "Retrieve fast near the surface.",
 "Balık eti veya karidesle derine at.": "Fish deep with fish strips or shrimp.",
 "Dibe yakın yavaşça zıplat.": "Hop slowly near bottom.",
 "Boru kurdu ile kum–çamur dipte.": "Use ragworm over sand and mud.",
 "Boru kurdu ile taşlı–kumlu dipte.": "Use ragworm over rocks and sand.",
 "Dipte sürükle.": "Drag on bottom.",
 "Balık eti veya karides ile.": "Use fish strips or shrimp.",
 "Kum dipte zıplat.": "Bounce over sand.",
 "Kum dipte kısa zıplatmalarla.": "Use short hops over sand.",
 "Kum kurdu ile gece kumsalda.": "Fish sandworm off a sandy beach at night.",
 "Canlı yem veya balık eti ile kumda bekle.": "Wait over sand with live bait or fish strips.",
 "Kum dipte çok yavaş sürükle.": "Drag very slowly over sand.",
 "Orta suda yukarı aşağı salla.": "Jig vertically at mid-depth.",
 "Orta suda hızlı zıplat.": "Jig quickly at mid-depth.",
 "Orta suda hızlı sar ve zıplat.": "Retrieve fast with hops at mid-depth.",
 "Orta suda salla.": "Jig at mid-depth.",
 "Işık altında yavaşça salla.": "Jig slowly under lights.",
 "Liman ışığında yavaşça salla.": "Jig slowly under harbour lights.",
 "Kum–taş geçişinde dipte yavaş sürükle.": "Drag slowly where sand meets rock.",
 "Karides veya yengeçle.": "Use shrimp or crab.",
 "Mısır, boilie veya hamurla; yemlemeyle aynı noktaya at.": "Cast corn, boilies or dough where you fed the swim.",
 "Bitki kenarlarında yavaş sar, duraklat.": "Retrieve slowly with pauses along weed edges.",
 "Düzenli sar.": "Retrieve steadily.",
 "Bitki kenarında zıplat.": "Hop beside weeds.",
 "Dibe yakın küçük zıplatmalar.": "Use small hops near bottom.",
 "Yavaş sar.": "Retrieve slowly.",
 "Yavaş sar, duraklat.": "Retrieve slowly and pause.",
 "Akıntıya çapraz at, akıntıyla sar.": "Cast across the current and retrieve downstream.",
 "Akıntı kenarında yavaş sar.": "Retrieve slowly beside the current.",
 "Taş arkalarında sürükle.": "Drift behind rocks.",
 "Dibe değdir, kısa zıplatmalarla getir.": "Touch bottom and retrieve in short hops.",
 "Çok yavaş sar.": "Retrieve very slowly.",
 "Derin çukurlarda dipte yavaşça zıplat.": "Hop slowly along the bottom of deep holes.",
 "Sülük veya balık eti ile.": "Use leeches or fish strips.",
 "Ekmek veya kurtçukla.": "Use bread or maggots.",
 "Solucanla bitki kenarında.": "Fish a worm by weeds.",
 "Mısır veya kurtçukla.": "Use corn or maggots.",
 "Kıyıya yakın yavaşça salla.": "Jig slowly close to shore.",
 "Koyu siluet (siyah, mor) veya fosforlu (glow)": "Dark silhouette (black or purple) or glow",
 "Parlak renk (chartreuse, pembe, turuncu)": "Bright colours (chartreuse, pink or orange)",
 "Alacada beyaz veya parlak; hava karardıkça koyu siluet": "White or bright at dusk, darker as light fades",
 "Doğal ve şeffaf tonlar (gümüş, yeşil, kahve)": "Natural translucent colours (silver, green or brown)",
 "Doğal tonlar; vuruş yoksa parlak renge geç": "Start natural and try brighter colours if there are no bites"
};
const translate=value=>en?terms[value]||value:value;
function tackle(row){
 if(!en)return HPLure.line(row);
 return [translate(row.name),row.size,row.weight].filter(Boolean).join(' · ').replaceAll('iğne','hook').replace(/(\d),(?=\d)/g,'$1.')
}
function el(p,tag,label,cls){
 const n=document.createElement(tag);if(label!=null)n.textContent=label;if(cls)n.className=cls;p?.append(n);return n
}
function btn(p,label,fn,cls){
 const b=el(p,'button',label,cls);b.type='button';b.onclick=fn;return b
}
function fold(p,name){
 const d=el(p,'details',null,'fold15');el(d,'summary',name);return d
}
function choose(p,label,items,value){
 const l=el(p,'label',label),n=el(l,'select');
 for(const [k,v] of items)n.add(new Option(v,k));
 if(items.some(x=>String(x[0])===String(value)))n.value=value;return n
}
function panel(title,cls=''){
 const d=el(document.body,'dialog',null,'panel16 '+cls),bar=el(d,'header');
 d.setAttribute('aria-label',title);el(bar,'h2',title);btn(bar,t('Kapat','Close'),()=>d.close());
 d.addEventListener('close',()=>d.remove());d.showModal();return d
}
function field(p,label,value,min=0,max=100000,step='any'){
 const n=el(el(p,'label',label),'input');n.type='number';n.inputMode='decimal';n.min=min;n.max=max;n.step=step;n.value=value??'';return n
}
const fmt=(n,unit='',places=1)=>finite(n)?n.toLocaleString(en?'en-GB':'tr-TR',{maximumFractionDigits:places})+unit:'—';
const stamp=n=>new Date(n).toLocaleString(en?'en-GB':'tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'});
function localLure(s,id){
 const rows=read('v94_av_results',[]);
 return history(Array.isArray(rows)?rows:[],s,id,Date.now(),HP94.validResult)[0]
}
function context(s,x,choice){
 const ctx=HPLure.context(x,s,HP94.light(x));
 if(choice==='clear'||choice==='murky'){ctx.murky=choice==='murky';ctx.clear=!ctx.murky}
 return ctx
}
function lureTip(p,s,id,x,choice){
 const ctx=context(s,x,choice),tip=HPLure.pick(id,ctx,gear);
 if(!tip?.main)return;
 const items=[tip.main,...tip.alt],pick=items.find(r=>r.bag?.length&&(!ctx.night||!/^Gündüz/.test(r.when)))||tip.main;
 el(p,'strong',tackle(pick));
 if(pick.bag?.length)el(p,'p',t('Çantanda · ','In your bag · ')+pick.bag[0]);
 if(['microjig','minnow','silicone','topwater','spoon'].includes(pick.cat))el(p,'p',translate(HPLure.color(ctx)));
 if(pick.how)el(p,'p',translate(pick.how));
 const best=localLure(s,id);
 if(best)el(p,'small',t('Son yıl · ','Past year · ')+best.name+' · '+best.n+t(' av · ',' trips · ')+fmt(best.count*60/best.minutes,t(' balık/saat',' fish/h'),2));
 if(tip.caution)el(p,'small',tip.caution)
}
function cast(p,s,x){
 const d=fold(p,t('Atış yönü ve sürüklenme','Cast direction and drift'));
 const angle=field(d,t('Açık suya bakışın · 0° kuzey, 90° doğu','Facing open water · 0° north, 90° east'),read('profile13_'+s.id,{})?.angle??'',0,360);
 const out=el(d,'div');angle.oninput=()=>{
  out.replaceChildren();const b=angle.valueAsNumber,flow=drift(x,b);
  if(!flow)return;
  const side=n=>!finite(n)?'—':Math.abs(n)<.05?t('Yanal etki düşük','Low cross-flow'):(n>0?t('Sağa ','Right '):t('Sola ','Left '))+fmt(Math.abs(n),' km/h');
  el(out,'p',t('Rüzgâr · ','Wind · ')+side(flow.wind));
  if(!s.fresh){
   el(out,'p',t('Yüzey akıntısı · ','Surface current · ')+side(flow.current));
   if(flow.side)el(out,'b',flow.side>0?t('Akıntıyı dengelemek için hedefin sağını dene.','Try right of target against the current.'):t('Akıntıyı dengelemek için hedefin solunu dene.','Try left of target against the current.'))
  }
  el(out,'small',t('Model tahmini. Atış alanını ve kıyıdaki gerçek akışı kontrol et.','Model estimate. Check casting space and actual flow.'))
 };angle.oninput()
}
function opportunities(s,fish,initial=0,radar=false,anchor=null){
 const d=panel(anchor?t("24 saatlik plan","24-hour plan"):t("Önümüzdeki 24 saat","Next 24 hours"),'forecast16');
 const entries=HP6_FISH.filter(f=>!!f[3]===!!s.fresh&&HP94.RULES[f[0]]).map(f=>[f[0],en&&fishEN[f[0]]||f[1]]);
 if(!entries.length){el(d,'p',t('Tür bulunamadı.','No species.'));return}
 const fishSelect=choose(d,s.name,entries,fish),body=el(d,'section');
 const near=SPOTS_DB.filter(a=>a.id!==s.id&&!a.personal&&!a.custom&&!!a.fresh===!!s.fresh)
 .map(a=>({a,km:haversineKm(s.lat,s.lon,a.lat,a.lon)})).filter(r=>r.km<=50).sort((a,b)=>a.km-b.km).slice(0,5);
 const points=[s,...near.map(r=>r.a)],bundles=new Map(),base=anchor??Math.floor(Date.now()/3600000)*3600000;
 let selected=initial,map,layer,active=s,showMap=false;
 const when=i=>base+i*3600000;
 function collect(place,b){
  times.set(place,b?.at||Date.now());
  const index=hours(b?.w?.hourly?.time||[],base);
  bundles.set(place,index.map(i=>i<0?null:hourData(b,i)))
 }
 function row(place,i){
  const x=bundles.get(place)?.[i],c=HPForecast.conditions(x,place);
  if(!x||!finite(c?.n)||c.hazard)return {risk:!!c?.hazard};
  return {...HP995.fit(place,fishSelect.value,x,c.n),x,coast:c.n}
 }
 const status=el(body,'p',t('Saatler alınıyor…','Loading hours…'));
 const strip=el(body,'div',null,'hours16'),detail=el(body,'article');
 const toggle=btn(body,t('Yakındaki meraları karşılaştır','Compare nearby spots'),async()=>{
  toggle.disabled=true;toggle.textContent=t('Karşılaştırılıyor…','Comparing…');
  for(let i=1;i<points.length&&d.open;i+=2)await Promise.all(points.slice(i,i+2).map(async v=>collect(v,await fetchBundle(v).catch(()=>null))));
  if(!d.open)return;
  showMap=true;toggle.hidden=true;compare.hidden=false;
  if(window.L){
   const area=el(compare,'div',null,'map16');list.before(area);map=L.map(area,{scrollWheelZoom:false});layer=L.layerGroup().addTo(map);
   L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:18}).addTo(map);
   map.fitBounds(points.map(a=>[a.lat,a.lon]),{padding:[30,30],maxZoom:13})
  }
  paint();compare.scrollIntoView({block:'nearest'})
 },'primary16');
 toggle.hidden=!near.length;
 const compare=el(body,'section');compare.hidden=true;
 el(compare,'small',t('Daire büyüklüğü tür uygunluğunu gösterir. Canlı sürü ölçümü değildir.','Marker size indicates suitability, not live fish density.'));
 const controls=el(compare,'div',null,'timeline17'),list=el(compare,'div');
 let timer17;
 function stop17(){
  clearInterval(timer17);timer17=null;play.textContent=t('Oynat','Play')
 }
 const play=btn(controls,t('Oynat','Play'),()=>{
  if(timer17){stop17();return}
  play.textContent=t('Duraklat','Pause');
  timer17=setInterval(()=>{
   if(!d.open||document.hidden){stop17();return}
   selected=(selected+1)%24;paint()
  },1800)
 });
 const slider=el(controls,'input');slider.type='range';slider.min='0';slider.max='23';slider.step='1';
 slider.setAttribute('aria-label',t('Harita saati','Map time'));
 slider.oninput=()=>{stop17();selected=+slider.value;paint()};
 const clock=el(controls,'strong');
 d.addEventListener('close',stop17);
 d.addEventListener('pointerdown',e=>{if(e.target!==play)stop17()});

 function paint(){
  slider.value=selected;clock.textContent=stamp(when(selected));
  const rows=Array.from({length:24},(_,i)=>row(active,i));
  strip.replaceChildren();detail.replaceChildren();list.replaceChildren();layer?.clearLayers();
  const best=rows.reduce((j,r,i)=>finite(r.n)&&(j<0||r.n>rows[j].n)?i:j,-1);
  const label=r=>r.risk?t('Risk','Risk'):finite(r.n)?Math.round(r.n):'—';
  status.textContent=best<0?t('Tür puanı için veri eksik.','Insufficient species data.'):t('En yüksek uyum · ','Best fit · ')+stamp(when(best))+' · '+label(rows[best])+'/100';
  rows.forEach((r,i)=>{
   const b=btn(strip,'',()=>{selected=i;paint()});b.setAttribute('aria-pressed',String(i===selected));
   if(r.risk)b.classList.add('risk16');
   el(b,'small',String(new Date(when(i)+10800000).getUTCHours()).padStart(2,'0')+':00');
   el(b,'b',label(r));b.style.setProperty('--level',finite(r.n)?r.n+'%':'0%')
  });
  const sel=strip.children[selected];strip.scrollLeft=sel.offsetLeft-strip.clientWidth/2+sel.offsetWidth/2;
  const r=rows[selected],x=r.x;
  el(detail,'h3',active.name+' · '+stamp(when(selected)));
  if(r.risk)el(detail,'strong',t('Riskli koşullar · Avı ertele.','Unsafe conditions · Postpone.'));
  else if(!x)el(detail,'p',t('Bu saat için veri yok.','No data for this hour.'));
  else{
   el(detail,'p',t('Koşul ','Conditions ')+Math.round(r.coast)+'/100 · '+t('Tür uyumu ','Species fit ')+label(r)+(finite(r.n)?'/100':''));
   el(detail,'small',t('Güven · ','Confidence · ')+(en?({Düşük:'Low',Orta:'Moderate',Yüksek:'High',Yetersiz:'Insufficient'}[r.trust]||'—'):r.trust||'—')+' · '+t('Rüzgâr ','Wind ')+fmt(x.wind,' km/h')+(active.fresh?'':' · '+t('Dalga ','Wave ')+fmt(x.wave,' m')));
   const clarity=choose(detail,t('Su görünümü','Water clarity'),[['auto',t('Model ipucu','Model hint')],['clear',t('Berrak','Clear')],['murky',t('Bulanık','Murky')]],'auto');
   const obs=read('water16_'+active.id,null);
   if(selected===0&&obs&&Date.now()>=obs.at&&Date.now()-obs.at<21600000&&['clear','murky'].includes(obs.clarity)){
    clarity.value=obs.clarity;el(detail,'small',t('Kendi gözlemim · ','My observation · ')+stamp(obs.at))
   }
   const lure=el(detail,'div');clarity.onchange=()=>{lure.replaceChildren();lureTip(lure,active,fishSelect.value,x,clarity.value)};clarity.onchange();
   cast(detail,active,x);
   const info=fold(detail,t('Kaynak ve puanın dayanağı','Sources and scoring'));
   el(info,'p','Open-Meteo · '+t('İndirme ','Retrieved ')+stamp(times.get(active)));
   el(info,'p',(r.why||[]).join(' · '));
   el(info,'small',t('Saatler Türkiye saati. Puanlar yakalama olasılığı değildir.','Türkiye time. Scores are not catch probabilities.'))
  }
  if(showMap)for(const a of points){
   const item=row(a,selected),change=()=>{active=a;paint()};
   btn(list,a.name+' · '+label(item),change,'place16').setAttribute('aria-pressed',String(a===active));
   if(layer)L.circleMarker([a.lat,a.lon],{className:finite(item.n)?"echo17":"",radius:finite(item.n)?6+item.n*.14:6,fillColor:item.risk?'#a54431':finite(item.n)?'#03685e':'#6b7474',weight:a===active?4:2,color:a===active?'#edc37c':'#fff',fillOpacity:.9}).on('click',change).addTo(layer)
  }
 }
 const times=new Map();
 fishSelect.onchange=paint;
 d.addEventListener('close',()=>map?.remove());
 fetchBundle(s).catch(()=>null).then(b=>{if(!d.open)return;collect(s,b);paint();if(radar&&!toggle.hidden)toggle.click()})
}
function tools(host){
 const d=fold(host,t('Takım hesaplayıcısı','Tackle calculator'));d.classList.add('calc16');
 const mode=choose(d,t('Hesap','Calculation'),[['weight',t('Atış ağırlığı','Casting weight')],['balance',t('Takım dengesi','Balance')],['capacity',t('Misina kapasitesi','Line capacity')]],'weight');
 const group=el(d,'div'),result=el(d,'output');result.setAttribute('aria-live','polite');
 function form(){
  const k=mode.value;group.replaceChildren();
  const names={
   weight:en?['Lure (g)','Jighead (g)','Other tackle (g)','Rod minimum (g)','Rod maximum (g)']:['Yem (g)','Jighead (g)','Diğer parçalar (g)','Kamış alt sınırı (g)','Üst sınır (g)'],
   balance:en?['Rod (g)','Rod balance from grip (cm)','Reel (g)','Reel centre from grip (cm)','Line (g)']:['Kamış (g)','Kamış denge noktası (cm)','Makine (g)','Makine merkezi (cm)','Misina (g)'],
   capacity:en?['Rated diameter (mm)','Rated length (m)','New diameter (mm)','Backing diameter (mm)','Backing length (m)']:['Etiket çapı (mm)','Etiket uzunluğu (m)','Yeni çap (mm)','Dolgu çapı (mm)','Dolgu uzunluğu (m)']
  };
  const hints={weight:t('Klips ve iğneyi toplamda say.','Include snap and hook.'),balance:t('Tutuş noktan sıfır. Uç yönü artı, sap yönü eksi. Misina makine merkezinde varsayılır.','Grip is zero. Positive towards tip, negative towards butt. Line is centred on the reel.'),capacity:t('Aynı sarım sıkılığında yaklaşık uzunluk. PE numarası yerine gerçek çapı kullan.','Approximate length at equal packing. Use actual diameter, not PE size.')};
  el(group,'p',hints[k]);const grid=el(group,'div',null,'grid16');
  const fields=names[k].map((n,i)=>field(grid,n,(k==='weight'?[null,0,0]:k==='balance'?[null,null,null,0,0]:[null,null,null,0,0])[i],k==='balance'&&i%2?-1000:0));
  if(k==='weight'){
   const rods=gear.filter(g=>g.type==='rod'&&g.qty!==0&&finite(g.min)&&finite(g.max));
   if(rods.length){const pick=choose(group,t('Çantadaki kamış','My rod'),[['','—'],...rods.map((g,i)=>[String(i),g.name])],'');
    pick.onchange=()=>{const rod=rods[pick.value];fields[3].value=rod?.min??'';fields[4].value=rod?.max??'';compute()}}
  }
  function compute(){
   const v=fields.map(f=>f.validity.valid?f.valueAsNumber:NaN);
   let message='—';
   if(k==='capacity'){const n=capacity(...v);if(finite(n))message='≈ '+fmt(n,' m',0)}
   if(k==='balance'){const n=balance(...v);if(n)message=fmt(n.grams,' g')+' · '+fmt(n.cm,' cm')}
   if(k==='weight'&&v.slice(0,3).every(finite)){
    const [a,b,c,lo,hi]=v,sum=Math.round((a+b+c)*1000)/1000;
    message=fmt(sum,' g',3);
    if(finite(lo)&&finite(hi))message+=' · '+(lo>hi||!hi?t('Sınırları düzelt','Check range'):sum>=lo&&sum<=hi?t('Atar aralığında','Within range'):t('Atar dışında','Outside range'))
   }
   result.textContent=message
  }
  group.oninput=compute;compute()
 }
 mode.onchange=form;form()
}
const trackKey=g=>'log16_'+JSON.stringify([g.name,g.category,g.specs,g.color,g.source]);
function log(g){const x=read(trackKey(g),{});return x&&typeof x==='object'?x:{}}
function price(g,n){
 if(!finite(n)||n<0)return;
 const x=log(g),rows=Array.isArray(x.prices)?x.prices:[];
 if(n!==rows[0]?.price)write(trackKey(g),{...x,prices:[{price:n,at:Date.now()},...rows].slice(0,50)})
}
function itemTools(extra,g){
 const d=fold(extra,t('Bakım ve fiyat geçmişi','Care and price history'));d.classList.add('care16');
 const input=el(el(d,'label',t('Sonraki bakım','Next service')),'input');input.type='date';input.value=log(g).due||'';
 const message=el(d,'small');input.onchange=()=>{
  if(write(trackKey(g),{...log(g),due:input.value})){message.textContent=t('Kaydedildi · Çantada hatırlatılır','Saved · Reminder in your bag');due()}
 };
 const out=el(d,'div');
 function paint(){
  out.replaceChildren();const rows=log(g).prices;
  if(!Array.isArray(rows)||!rows.length){el(out,'p',t('Birim fiyat girdiğinde geçmiş burada oluşur.','Set a unit price to start your history.'));return}
  for(const v of rows)if(finite(v?.at)&&finite(v?.price))el(out,'p',stamp(v.at)+' · '+fmt(v.price,' ₺',2))
 }
 d.ontoggle=paint;extra.addEventListener('change',()=>queueMicrotask(paint))
}
function due(){
 const p=document.querySelector('.due16');if(!p)return;p.replaceChildren();
 const items=gear.filter(g=>log(g).due&&log(g).due<=localNow().slice(0,10));
 if(!items.length)return;
 const d=fold(p,t('Bakım zamanı','Due for service')+' · '+items.length);
 for(const g of items)el(d,'p',g.name+' · '+log(g).due)
}
function bag(host){
 const p=el(null,'div',null,'bag16');host.after(p);
 el(p,'div',null,'due16');tools(p);due()
}
function badges(p){
 const rows=state.journalEntries||[],wins=rows.filter(x=>x.count>0);
 const goals=[
 [t('İlk av','First trip'),rows.length,1],
 [t('Gezgin','Explorer'),new Set(rows.map(x=>x.spot).filter(Boolean)).size,5],
 [t('Tür koleksiyoncusu','Species collector'),new Set(wins.map(x=>x.species).filter(Boolean)).size,5],
 [t('Müdavim','Regular'),new Set(rows.map(x=>String(x.dateTime).slice(0,10))).size,10]
 ];
 const d=fold(p,t('Rozet yolculuğum','My badges')+' · '+goals.filter(([,n,m])=>n>=m).length+'/4');
 for(const [name,n,max] of goals){
  const label=el(d,'label',(n>=max?'★ ':'☆ ')+name+' · '+n+'/'+max);
  const bar=el(label,'progress');bar.max=max;bar.value=Math.min(n,max)
 }
}
function tour(){
 const d=panel(t('Pusula rehberi','Quick tour'),'tour16');
 const steps=[
 [t('Bugün nereye?','Where today?'),t('Konumunu kullan veya haritadan bir nokta seç. Tuzlu ve tatlı su önerilerini ayrı incele.','Use GPS or choose a point. Switch between saltwater and freshwater.')],
 [t('Hangi saatte?','When?'),t('Meralarda 24 saat düğmesini aç. Balığı seç ve saatlere dokun. Risk uyarılarını kontrol et.','Open 24 hours in Spots. Choose a species, tap an hour and check warnings.')],
 [t('Hangi yemle?','Which lure?'),t('Çantanı doldur. Suyun görünümünü gir. Önerileri ve takım ağırlığını kontrol et.','Fill your bag, choose water clarity and check your tackle weight.')],
 [t('Avdan sonra','After fishing'),t('Avı, süreyi ve yemi kaydet. Sıfır avları da ekle. Geçmişin kişisel önerileri besler.','Record duration and lure, including zero catches. History improves recommendations.')]
 ];
 let i=0;const content=el(d,'section');
 function draw(){
  content.replaceChildren();el(content,'small',(i+1)+' / '+steps.length);el(content,'h2',steps[i][0]);el(content,'p',steps[i][1]);
  const nav=el(content,'div',null,'row15');if(i)btn(nav,t('Geri','Back'),()=>{i--;draw()});
  btn(nav,i===3?t('Bitir','Finish'):t('İleri','Next'),()=>{if(i===3)d.close();else{i++;draw()}},'primary16')
 }
 d.addEventListener('close',()=>{write('tour16',true);document.querySelector('.tourStart16')?.remove()});draw()
}
function red(on){
 document.documentElement.classList.toggle('red16',!!on);write('red16',!!on);
 document.querySelectorAll('.redToggle16').forEach(n=>n.setAttribute('aria-pressed',String(!!on)))
}
function settings(parent){
 const f=fold(parent,t('Ana ekran ve gece','Home and night mode'));
 btn(f,t('Hızlı tur','Quick tour'),tour);
 const r=btn(f,t('Kırmızı ışık','Red light'),()=>red(!read('red16',false)),'redToggle16');r.setAttribute('aria-pressed',String(!!read('red16',false)));
 for(const [key,label] of [['tools',t('Çanta, av hareketi ve düğümler','Tackle, activity and knots')],['shortcuts',t('Hızlı işlemler','Quick actions')]]){
  const l=el(f,'label',null,'check15'),c=el(l,'input');c.type='checkbox';c.checked=read('show16_'+key,true);el(l,'span',label);
  c.onchange=()=>{write('show16_'+key,c.checked);showHome()}
 }
}
function showHome(){
 for(const key of ['tools','shortcuts'])document.documentElement.classList.toggle('hide16_'+key,!read('show16_'+key,true))
}
function water(root,s){
 const key='water16_'+s.id,d=fold(root,t('Kendi su gözlemim','My water observation'));
 d.classList.add('water16');
 el(d,'small',t('Bu cihazda saklanır. Resmî ölçüm değildir.','Stored on this device. Personal observations only.'));
 const old=read(key,null),note=el(d,'p');
 const clarity=choose(d,t('Şu anki görünüm','Current clarity'),[['auto','—'],['clear',t('Berrak','Clear')],['murky',t('Bulanık','Murky')]],old?.clarity);
 const depth=field(d,t('Ölçtüğüm derinlik (m)','Measured depth (m)'),old?.depth,0,12000);
 const level=s.fresh?field(d,t('Sabit cetvelde su seviyesi (cm)','Fixed gauge reading (cm)'),old?.level,-100000,100000):null;
 const describe=r=>note.textContent=r?.at?stamp(r.at)+' · '+t('Kişisel kayıt','Personal record'):'';
 describe(old);
 btn(d,t('Şimdi kaydet','Record now'),()=>{
  if(!depth.reportValidity()||level&&!level.reportValidity())return;
  const record={at:Date.now(),clarity:clarity.value,depth:depth.value?depth.valueAsNumber:null,level:level?.value?level.valueAsNumber:null};
  if(record.clarity==='auto'&&record.depth===null&&record.level===null){note.textContent=t('Bir gözlem gir.','Enter an observation.');return}
  if(write(key,record))describe(record)
 },'primary16');
 btn(d,t('Gözlemi sil','Delete observation'),()=>{
  if(write(key,null)){clarity.value='auto';depth.value='';if(level)level.value='';describe(null)}
 })
}
function home(box,{s,p,w}){
 if(en){
  const update=(sel,fn)=>{const n=box.querySelector(sel);if(n)n.textContent=fn(n.textContent)};
  update('.hp-today-meta',v=>v.replace('Rahat koşul','Favourable').replace('Orta koşul','Moderate').replace('Zor koşul','Challenging').replace(',','.'));
  update('.hp-today-fish b',v=>fishEN[p.id]||v);
  update('.hp-today-fish small',v=>['Off season','Possible','In season','Peak season'][p.season]||v);
  update('.hp-today-lure b',v=>tackle({name:v.split(' · ')[0],size:v.split(' · ').slice(1).join(' · ')}));
  update('.hp-today-lure span',v=>'Colour · '+translate(v.replace(/^Renk: /,'')));
  update('.hp-today-how',translate);
  update('.hp-today-bag',v=>v.replace('Çantanda var','In your bag').replace('Çantanda yok','Not in your bag'))
 }
 const actions=box.querySelector('.hp-today-actions');if(!actions)return;
 const b=btn(actions,t('24 saat','24 hours'),()=>opportunities(s,p.id),'hoursGo16');actions.prepend(b);
 const best=localLure(s,p.id);
 const plan=box.querySelector('.section13');
 if(plan){
  const extra=el(null,'div');
  for(const n of box.querySelectorAll('.hp-today-lure span,.hp-today-how,.hp-today-bag'))extra.append(n);
  box.querySelector('.hp-today-lure br')?.remove();
  plan.querySelector('summary').after(extra)
 }
 if(best&&plan)el(plan,'p',t('Bu merada verimli yemim · ','My productive lure here · ')+best.name+' · '+fmt(best.count*60/best.minutes,t(' balık/saat',' fish/h'),2)+' · '+best.n+t(' av',' trips'))
}
function install(){
 showHome();document.documentElement.classList.toggle('red16',!!read('red16',false));
 const intro=document.querySelector('#hp53home .coast95');
 if(intro){
  const top=el(intro,'div',null,'options16');
  const config=btn(top,'☷',()=>{const d=panel(t('Tercihler','Preferences'));settings(d);d.querySelector('details').open=true});
  config.setAttribute('aria-label',t('Ana ekranı düzenle','Customize home'));
  if(!read('tour16',false)){
   const bar=el(null,'div',null,'tourStart16');intro.after(bar);
   btn(bar,t('Pusula’yı keşfet · 4 adım','Discover Pusula · 4 steps'),tour);
   btn(bar,'×',()=>{write('tour16',true);bar.remove()}).setAttribute('aria-label',t('Atla','Skip'))
  }
 }
 const map=document.getElementById('meraMap'),card=map.parentElement;
 const zoom=btn(card,'⛶',()=>{
  if(card.classList.contains('expanded16')){exitMap();return}
  const spacer=el(null,'div');spacer.style.height=card.offsetHeight+'px';spacer.className='spacer16';card.before(spacer);
  card.classList.add('expanded16');document.body.classList.add('mapMode16');zoom.textContent='×';zoom.setAttribute('aria-expanded','true');refreshMapSize()
 },'zoom16');
 zoom.setAttribute('aria-label',t('Tam ekran harita','Full screen map'));
 function exitMap(){
  card.classList.remove('expanded16');document.body.classList.remove('mapMode16');document.querySelector('.spacer16')?.remove();
  zoom.textContent='⛶';zoom.setAttribute('aria-expanded','false');refreshMapSize()
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&card.classList.contains('expanded16'))exitMap()});
 new MutationObserver(()=>{if(document.body.dataset.hp54page!=='PUSULA'&&card.classList.contains('expanded16'))exitMap()}).observe(document.body,{attributes:true,attributeFilter:['data-hp54page']});
 const heading=document.querySelector('.shore-heading');
 btn(heading,t('24 sa','24 h'),()=>{
  if(!state.selectedSpot||state.locationSource==='demo'&&!state.mapSpotChosen24){document.querySelector('.keys14 button[aria-controls=find14]')?.click();return}
  opportunities(spot(),document.getElementById('fit995')?.dataset.key||target)
 },'plan16')
}
window.HP16={fishEN,water,home,bag,price,itemTools,badges,settings,opportunities};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install()
})();
