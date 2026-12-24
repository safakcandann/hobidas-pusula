(()=>{
'use strict';
const E=escapeHtml,A=HP94,db=window.hpPushClient,by=id=>document.getElementById(id),num=Number.isFinite;
const coast=[
[147202,'Antalya','Gelidonya Burnu',36.19333333,30.40305556,'Akdeniz'],
[1568985,'Çanakkale','Bababurnu',39.47972222,26.06333333,'Ege'],
[2384209,'Ordu','Yason Burnu',41.13333333,37.68333333,'Karadeniz'],
[3026926,'Antalya','Patara Plajı',36.27222222,29.28888889,'Akdeniz'],
[11665635,'Muğla','İztuzu Plajı',36.79222222,28.62,'Ege'],
[29053145,'Mersin','Mersin Feneri',36.78416667,34.61833333,'Akdeniz'],
[51058293,'Sinop','İnceburun Feneri',42.09694444,34.945,'Karadeniz'],
[51266959,'İzmir','İnciraltı',38.40388889,27.03055556,'Ege'],
[1572790,'Kırklareli','İğneada Feneri',41.87611111,27.98611111,'Karadeniz','tr'],
[4368900,'Bartın','Amasra Feneri',41.75305556,32.38305556,'Karadeniz','tr']];
for(const [id,city,zone,lat,lon,r,lang='en'] of coast){
 if(SPOTS_DB.some(p=>haversineKm(p.lat,p.lon,lat,lon)<.4))continue;
 SPOTS_DB.push({id:'coast'+id,name:city+' · '+zone,region:'C999',regionLabel:r+' · '+city,lat,lon,fresh:false,discovery:true,source95:'https://'+lang+'.wikipedia.org/?curid='+id,zone95:zone,desc:'Kıyı referansı. Koruma, tesis, yüzme alanı ve erişim kısıtlarını kontrol et. Av yeri doğrulanmadı.',bottom:'Doğrulanmadı',current:'Ölçülmedi',sheltered:'Doğrulanmadı',currentLevel:0,speciesBonus:{}})
}
by('regionFilter')?.add(new Option('Yeni kıyı referansları','C999'));
const bearing=s=>HP995.bearing(s),nfmt=v=>num(v)?v.toLocaleString('tr',{maximumFractionDigits:1}):'—';
const model=s=>data?.spotKey===s.lat+','+s.lon+','+!!s.fresh+','+(['hp6_sakaryanehri','tr99_8'].includes(s.id))?data:null;
function color(s){
 const c=String(read('shore_'+s.id,{})?.clarity||'').toLocaleLowerCase('tr');
 return /bulanık|çamur|düşük/.test(c)&&!/değil/.test(c)?'Bulanık su notuna göre kontrastlı turuncu veya fosforlu sarı dene.':/berrak|temiz|şeffaf/.test(c)?'Berrak su notuna göre doğal gümüş veya şeffaf yem dene.':'Yem rengi için kıyı bilgilerine berraklık gözlemi ekle.'
}
function plot(title,rows,unit){
 const a=rows.filter(p=>num(p[1])).map(p=>p[1]);if(!a.length)return '<p>'+title+' · veri yok</p>';
 const lo=unit==='hPa'?Math.floor(Math.min(...a))-1:0,hi=unit==='hPa'?Math.ceil(Math.max(...a))+1:100;
 let path='',pen=false;
 rows.forEach(([,v],i)=>{if(num(v))path+=(pen?'L':'M')+(5+i*290/Math.max(rows.length-1,1)).toFixed(1)+' '+(75-70*(v-lo)/(hi-lo)).toFixed(1);pen=num(v)});
 return '<details open class="plot999"><summary>'+E(title)+'</summary><small>'+nfmt(Math.min(...a))+' – '+nfmt(Math.max(...a))+' '+unit+'</small><svg role="img" aria-label="'+E(title)+'" viewBox="0 0 300 82"><path d="M5 5H295M5 40H295M5 75H295" stroke="currentColor" opacity=".18"/><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><line class="cursor10" y1="3" y2="79" stroke="#926221" stroke-width="1.5" visibility="hidden"/></svg><input class="seek10" type="range" min="0" max="'+(rows.length-1)+'" value="0" data-hours="'+E(JSON.stringify(rows.map(([t,v])=>t.slice(5).replace('T',' ')+' · '+(num(v)?nfmt(v)+' '+unit:'Veri yok'))))+'" aria-label="'+E(title)+' · zaman seç"><output>Saati görmek için kaydır</output><div class="axis999">'+[0,Math.floor(rows.length/2),rows.length-1].map(i=>'<small>'+E(rows[i][0].slice(5).replace('T',' '))+'</small>').join('')+'</div><details><summary>Saatlik değerler</summary><div class="hours999">'+rows.map(([t,v])=>'<div>'+E(t.replace('T',' '))+' · '+nfmt(v)+'</div>').join('')+'</div></details></details>'
}
function charts(s,b){
 const i=currentIndex(b);if(i<0)return '<p>Güncel saat için model yok.</p>';
 const rows=Array.from({length:24},(_,h)=>hourData(b,i+h)).filter(Boolean);
 const a=rows.map(x=>{const c=HPForecast.conditions(x,s);return [x.time,c?.hazard?null:HP995.fit(s,target,x,c?.n).n]});
 const w=b.w.hourly,history=b.w.full999||w,all=history.time.indexOf(w.time[i]);
 const p=history.time.slice(Math.max(0,all-24),all+49).map((t,j)=>[t,history.surface_pressure?.[j+Math.max(0,all-24)]]);
 const x=rows[0],angle=bearing(s),dir=x?.dir,delta=num(angle)&&num(dir)?Math.abs((dir-angle+540)%360-180):null;
 const compass=num(dir)?'<b style="display:inline-block;transform:rotate('+dir+'deg);font-size:24px">↑</b> '+nfmt(dir)+'° yönünden · '+(delta===null?'Kıyıya göre yön için saha notuna suya bakış açını gir.':delta<45?'Karşıdan':delta>135?'Arkadan':'Yandan'):'Rüzgâr yönü bilinmiyor';
 return '<p>'+compass+'</p>'+plot('24 saat · '+(HP6_FISH.find(f=>f[0]===target)?.[1]||target),a,'/100')+plot('Basınç · son 24 ve gelecek 48 saat',p,'hPa')+'<small>Open-Meteo yüzey basıncı. Eksik veya riskli saatler tür grafiğinde boş bırakılır.</small>'
}
async function transect(s,out){
 const deg=Number(out.previousElementSibling.value);
 if(!out.previousElementSibling.value||!Number.isFinite(deg)||deg<0||deg>360){out.textContent='Suya bakış yönünü 0–360° gir.';return}
 const a=deg*Math.PI/180;out.textContent='Taban modeli sorgulanıyor…';
 const points=[];
 for(const d of [0,150,300,600]){
 if(!out.isConnected)return;
 const r=await window.depth999({lat:s.lat+d*Math.cos(a)/111320,lon:s.lon+d*Math.sin(a)/(111320*Math.cos(s.lat*Math.PI/180))});
 points.push(d+' m → '+(num(r.depth)?'≈ '+nfmt(r.depth)+' m · '+r.source:'veri yok'));
 out.textContent=points.join('\n')
 }
}
function book(){
 const rows=read('v94_av_results',[]).filter(A.validResult),month=localNow().slice(0,7),names=new Map(HP6_FISH.map(f=>[f[0],f[1]]));
 const wins=rows.filter(r=>r.count>0),owned=new Set(wins.map(r=>r.species)),m=rows.filter(r=>new Date(r.at+10800000).toISOString().startsWith(month));
 const badges=[m.length&&'Saha defteri',m.some(r=>r.count>0)&&'İlk av',new Set(m.filter(r=>r.count).map(r=>r.species)).size>=3&&'Üç tür',new Set(m.map(r=>r.spotId)).size>=3&&'Gezgin'].filter(Boolean);
 return '<h3>Tür koleksiyonum · '+owned.size+'/34</h3><p>'+E([...owned].map(id=>names.get(id)).join(' · ')||'Mera rehberine ilk av sonucunu kaydet.')+'</p><b>'+month+' · '+m.length+' seans</b><p>'+E(badges.join(' · ')||'Henüz rozet yok')+'</p><h3>Av sonrası · son 10 seans</h3>'+rows.sort((a,b)=>b.at-a.at).slice(0,10).map(r=>'<p>'+E(names.get(r.species))+' · '+r.count+' balık · '+r.minutes+' dk<br><small>'+E(SPOTS_DB.find(s=>s.id===r.spotId)?.name||'Mera')+' · '+(num(r.plan999)?'Kayıttaki kıyı puanı '+r.plan999+'/100':'O saate ait model yok')+'</small></p>').join('')
}
const rules='<details><summary>Av kuralları ve boy limitleri</summary><p>Deniz için seçilmiş asgari boylar · İstavrit (Trachurus trachurus ve T. mediterraneus) 12 cm, levrek 25 cm, lüfer 18 cm, eşkina 35 cm, karagöz 18 cm. Kalkan 45 cm, 1 adet, 15 Nisan–15 Haziran kapalı.</p><p>Tatlı suda dönem ve yasaklar il ve suya göre değişir. Gitmeden önce tür, miktar, güncel değişiklikler ve yerel yasakları kontrol et.</p><a href="https://www.resmigazete.gov.tr/eskiler/2024/08/20240811-4.htm" target="_blank" rel="noopener">6/2 Tebliği</a> · <a href="https://www.tarimorman.gov.tr/HHGM/Haber/267/" target="_blank" rel="noopener">2026 değişikliği</a></details>';
function drawing14(k){
 const pressure=k===3;
 const shapes=[
 '<path fill="#b1d5bc" d="M0 126V55Q80 45 114 90T250 78L340 50V126"/><path fill="#306660" d="M0 126V86Q48 53 111 96T264 91L340 76V126"/><path stroke="#fff" stroke-width="3" d="M14 41l79 -7m140 2l84 8"/>',
 '<path fill="#50645c" d="M0 126V25l51 3 12 22 26 -5 29 31 37 4 20 46"/><path fill="#819681" d="M0 126V63l40 -13 31 26 17 -4 34 54"/><path stroke="#c3e5d4" stroke-width="2" d="M205 47q65 -15 125 4M195 57q60 -13 120 5"/>',
 '<path fill="#9db784" d="M0 126V76Q60 65 119 82L218 126"/><path stroke="#325b42" stroke-width="4" d="M20 90L9 18m16 72L35 8m8 77L60 35M59 85L48 24M78 88L94 16M98 88L114 34"/><path fill="#215f5c" d="M164 126l88 -50 88 -16v66"/>'
 ];
 const points=[[162,82],[151,62],[128,67]][k];
 return '<svg aria-hidden="true" viewBox="0 0 340 126" xmlns="http://www.w3.org/2000/svg">'+(pressure?
 '<rect width="340" height="126" fill="#17483d"/><path d="M27 44H313M27 82H313" stroke="#608276" stroke-dasharray="3 5"/><path fill="none" stroke="#efcb80" stroke-width="3" d="M34 38L122 44 208 66 300 80"/>'+[1016,1015,1013,1012].map((v,i)=>'<g transform="translate('+[34,122,208,300][i]+' '+[38,44,66,80][i]+')"><circle r="4" fill="#ffe8a6"/><text y="-11" text-anchor="middle" fill="white" font-size="14">'+v+'</text></g>').join('')+'<text x="16" y="113" fill="#fff" font-size="12">3 saat önce</text><text x="265" y="113" fill="#fff" font-size="12">Şimdi</text>':
 '<rect width="340" height="126" fill="#8bc6bf"/><path d="M0 30Q45 20 90 30T180 30T270 30T360 30V126H0Z" fill="#397f80"/>'+shapes[k]+'<path d="M315 11 Q246 3 '+points.join(' ')+'" stroke="#fff3cb" stroke-width="2.5" fill="none" stroke-dasharray="6 4"/><circle cx="'+points[0]+'" cy="'+points[1]+'" r="12" fill="#ffc769" stroke="#173b35" stroke-width="3"/><circle cx="'+points[0]+'" cy="'+points[1]+'" r="4" fill="#173b35"/>')+'</svg>'
}
const cases14=[
 ['Kumsal · Çukurun kenarı','Dalgaların kırıldığı iki sığlığın arasında daha koyu bir şerit arayabilirsin. Bu, derinleşen bir kanal olabilir.','Önce yakın kenarı, sonra uzağını tara. Su rengi tek başına derinliği göstermez.'],
 ['Kayalık · Taşın bittiği çizgi','Küçük balıklar taşların arasında saklanabilir. Avcılar açık suyla taşın birleştiği hattı izleyebilir.','Yemi kayaların üstüne değil, açığındaki suya bırak. Kıyıya paralel sar. Sık takılıyorsa daha erken sar.'],
 ['Göl · Sazlığın dışı','Sazlar küçük balıklara örtü sağlar. Sazlığın dış sınırı ile açık su arasındaki geçişi izle.','Yemi açık suya at. Sazların dışına paralel çek. Hareket yoksa başka bir açıklık dene.'],
 ['Basınç · Üç saati karşılaştır','Örnek grafikte yüzey basıncı 1016 hPa’dan 1012 hPa’ya düşüyor. Fark −4 hPa. Bu değer balığın yem yiyeceğini göstermez.','Aynı merada aynı saatleri karşılaştır. Rüzgârı, dalgayı ve av çıkmayan günleri de kaydet. Her tür için geçerli bir ideal basınç yok.']
];
function scene14(i){const a=cases14[i];return drawing14(i)+'<p>'+a[1]+'</p><p><b>İlk deneme</b> · '+a[2]+'</p>'}
function guide14(){return '<div class="guide14"><small>İLK AVIM · KIYIYI OKUMA</small><h2>Nereye atayım?</h2><p>Sarı nokta örnek hedef. Kesikli çizgi yemin izleyebileceği yolu gösterir. Çizimler temsili.</p>'+cases14.map((a,i)=>'<details><summary>'+a[0]+'</summary>'+scene14(i)+'</details>').join('')+'<details><summary>Vuruş gelmezse neyi değiştiririm?</summary><p>Vuruş, misinada hissettiğin ani dokunuştur. Önce aynı yemi farklı açılara at. Sonra sarma hızını değiştir. Her seferinde tek şeyi değiştir.</p><p>İstavrit için küçük yem balıklarının hareketini izle. Levrek için kıyıdaki taş ve kum geçişini tara. İz görmemen balık olmadığını kanıtlamaz.</p></details></div>'}
function explain14(s){
 const bar=by('pusulaView')?.querySelector('.switch10');if(!bar)return;
 let root=by('why14');if(!root){root=document.createElement('div');root.id='why14';root.className='guide14';by('pusulaView').querySelector('aside').after(root)}
 const b=model(s),i=b?currentIndex(b):-1,x=i>=0?hourData(b,i):null,c=x?HPForecast.conditions(x,s):null;
 const fit=x?HP995.fit(s,target,x,c?.n):null,why=fit?.why||[],name=HP6_FISH.find(f=>f[0]===target)?.[1]||target;
 const a=[],gap=why.find(v=>v.startsWith('Eksik'));
 if(why.includes('Habitat uyumu'))a.push('Buradaki yaşam alanı hedef türe uygun.');
 if(why.includes('Habitat eşleşmesi yok'))a.push('Bilinen kıyı yapısı hedef türün tercihleriyle eşleşmiyor.');
 if(why.includes('Saat uyumu'))a.push('Bu saat türün hareketli olabileceği döneme denk geliyor.');
 if(why.includes('Mera notu'))a.push('Yerel mera notunda bu tür öne çıkıyor.');
 const similar=why.find(v=>v.startsWith('Benzer koşullar'));if(similar)a.push(similar.replace('Benzer koşullar','Benzer koşullarda av çıkan seans / toplam seans')+'.');const history=why.find(v=>v.startsWith('Son 90 gün'));if(history)a.push(history.replace('Son 90 gün','Son 90 günde av çıkan seans / toplam seans')+'.');
 if(c?.missing?.length)a.push('Eksik tahmin: '+c.missing.map(v=>({wind:'rüzgâr',gust:'ani rüzgâr',wave:'dalga',rain:'yağış'})[v]||v).join(', ')+'.');
 if(num(c?.n)&&num(x?.wind)){
 const costs=[['rüzgâr',Math.min(45,x.wind*1.15)],['ani rüzgâr',Math.min(25,x.gust*.43)],['yağış ihtimali',x.rain*.19]];
 if(!s.fresh&&num(x.wave)&&x.wave>0)a.push('Dalga '+nfmt(x.wave)+' m. Model, dalga yükseldikçe takım kontrolünü zor kabul edip puanı düşürüyor.');
 const reason=c.why?.find(v=>/atışı|kontrolünü/.test(v));if(reason)a.push(reason);
 const top=costs.sort((a,b)=>b[1]-a[1])[0];
 if(!reason&&top[1]>=5)a.push('Hava puanını düşüren etkenlerden biri '+top[0]+'.');
 if(c.why?.includes('Basınç hızlı değişiyor.'))a.push('Basınç hızlı değiştiği için model puanı biraz azaltıyor.')
 }
 const delta=x?.trend;
 const pressure=num(x?.p)?nfmt(x.p)+' hPa · '+(num(delta)?'3 saatte '+(delta>0?'+':'')+nfmt(delta)+' hPa':'önceki değer yok'):'Basınç verisi yok';
 const k=s.fresh?2:HP995.shore15(s)?.tag==='sand'&&!read('shore_'+s.id,{})?.bottom?0:/kayal|taş|mendirek/i.test(s.bottom||'')?1:/kum/i.test(s.bottom||'')?0:-1;
 const title=c?.hazard?'Riskli koşullar · avı ertele':num(fit?.n)?fit.n+'/100 · '+fit.trust+' güven':'Puan için veri yetersiz';
 root.innerHTML='<details><summary>Şu an '+E(name)+' için koşullar nasıl?</summary><p>'+E(c?.hazard?(c.why?.[0]||'Model risk uyarısı veriyor.'):(fit?.n==null&&why[0]?why[0]+'. ':'')+a.join(' ')||(fit?.n==null?why[0]||'Bu saat için tahmin bulunamadı.':'Puan ağırlıklı olarak hava ve kıyı koşullarına dayanıyor.'))+'</p><small>Puan, koşulların uygunluğunu anlatır. Balık sayısı veya yakalama yüzdesi göstermez.</small><p>'+E(pressure)+'</p><p>Tek bir basınç değeriyle karar verme. Rüzgâr ve su hareketini birlikte değerlendir.</p>'+(gap?'<p>'+E(gap)+'</p>':'')+'</details>'+(c?.hazard?'':'<details><summary>İlk atışı nereye yapayım?</summary><p>Sarı nokta örnek hedef. Kıyıdaki yapıyı gözünle doğrula.</p>'+(k<0?'<p>Zemin bilgisi yetersiz. Gördüğün kıyıyı seç.</p>'+[0,1].map(j=>'<details><summary>'+cases14[j][0]+'</summary>'+scene14(j)+'</details>').join(''):'<b>'+cases14[k][0]+'</b>'+scene14(k))+'</details>')
}
function sea16(b,s){
 const i=currentIndex(b),t=b.w?.hourly?.time?.[i];if(!t)return '';
 const time=n=>new Date(Date.parse(t+'Z')+n*3600000).toISOString().slice(0,16);
 const get=(h,k,n)=>h?.[k]?.[h.time.indexOf(time(n))];
 const a=Array.from({length:7},(_,j)=>get(b.w.full999||b.w.hourly,'surface_pressure',j-3));
 const v=a.filter(num),lo=Math.min(...v),hi=Math.max(...v),X=j=>24+48*j,Y=p=>56-52*(p-(hi+lo)/2)/Math.max(2,hi-lo);
 const diff=(p,q)=>num(p)&&num(q)?(p>q?'+':'')+nfmt(p-q):'—';
 const chart=v.length?'<svg viewBox="0 0 336 112" role="img" aria-label="Saatlik basınç, hPa '+a.map((p,j)=>time(j-3).slice(11)+' '+nfmt(p)).join(', ')+'"><rect x="146" width="44" height="112" rx="10" fill="#dcebdd"/>'+a.map((p,j)=>{
 const q=a[j-1],x=X(j),y=num(p)?Y(p):56;
 return (num(p)&&num(q)?'<path d="M'+X(j-1)+' '+Y(q)+'L'+x+' '+y+'" stroke-width="2.6" '+(j>3?'stroke="#976521" stroke-dasharray="5 3"':'stroke="#165742"')+'/>':'')+(num(p)?'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#165742"/>':'')+'<text x="'+x+'" y="'+(y-10)+'">'+nfmt(p)+'</text><text x="'+x+'" y="103">'+(j===3?'Şimdi':time(j-3).slice(11))+'</text>'}).join('')+'</svg><div>Son 3 sa. '+diff(a[3],a[0])+' · Gelecek 3 sa. '+diff(a[6],a[3])+' hPa</div><small>Open-Meteo modeli · Kesikli çizgi tahmin</small>':'Basınç verisi yok';
 const phase=((Date.parse(t+'+03:00')-Date.UTC(2000,0,6,18,14))/86400000/29.530588853)%1;
 const dir=bearing(s),x=hourData(b,i),d=num(dir)&&num(x?.dir)?Math.abs((x.dir-dir+540)%360-180):null;
 const sea=n=>get(b.m?.hourly,'sea_surface_temperature',n);
 const bars=Array.from({length:12},(_,j)=>{const z=hourData(b,i+j),c=z&&HPForecast.conditions(z,s),r=num(c?.n)&&!c.hazard?HP995.fit(s,target,z,c.n).n:null;
 return '<span>'+nfmt(r)+'<i style="height:'+(r||0)+'px"></i>'+time(j).slice(11,13)+'</span>'}).join('');
 return '<div class="kit16" id="sea16"><h3>Basınç · hPa</h3>'+chart+'<h4>'+E(HP6_FISH.find(f=>f[0]===target)?.[1]||target)+' · 12 saatlik uygunluk</h4><div class="bars16">'+bars+'</div><small>Alt sıra saat (TSİ) · Çizgi eksik veri veya riskli koşul gösterir.</small><p>Rüzgâr · '+(d===null?'Saha notunda kıyı yönünü belirt.':d<45?'Karşıdan':d>135?'Arkadan':'Yandan')+'</p>'+(!s.fresh?'<p>Deniz yüzeyi · '+nfmt(sea(0))+' °C · 24 saatte '+diff(sea(0),sea(-24))+' °C</p>':'')+['Yeni ay','Büyüyen hilal','İlk dördün','Büyüyen şişkin ay','Dolunay','Küçülen şişkin ay','Son dördün','Küçülen hilal'][Math.round(phase*8)%8]+' · yaklaşık %'+Math.round(50*(1-Math.cos(phase*2*Math.PI)))+' aydınlık</div>'
}
function attach(){
 const box=by('hp69conditions'),s=spot();if(!box||!s)return;
 let root=by('tools999');if(!root){root=document.createElement('div');root.id='tools999';root.className='v4card tools999';box.before(root)}
 const sig=[s.id,data?.at,data?.spotKey,target,read('shore_'+s.id,{})?.updated].join();if(root.dataset.sig===sig)return;root.dataset.sig=sig;explain14(s);by('sea16')?.remove();if(model(s))by('why14')?.insertAdjacentHTML('beforebegin',sea16(data,s));
 root.innerHTML='<details><summary>Saatlik grafikler ve rüzgâr</summary>'+ (model(s)?charts(s,data):'Model bekleniyor')+'</details><details><summary>Saha bilgileri ve doğrulama</summary><p>'+E(s.desc)+'</p><p id="check999">Konum onayı sorgulanıyor…</p>'+
 (s.gdw?'<a href="https://www.globaldamwatch.org/database" target="_blank" rel="noopener">Global Dam Watch · '+s.gdw+'</a>':s.region==='C999'?'<a target="_blank" rel="noopener" href="'+E(s.source95)+'">Konum kaynağı</a>':'')+
 '<p>Otopark · '+E(fieldNote15(s.id)?.parking||'Bilinmiyor')+'<br>Gece ışığı · '+E(fieldNote15(s.id)?.light||'Bilinmiyor')+'<br>Ulaşım · '+E(fieldNote15(s.id)?.access||'Bilinmiyor')+'</p><button class="v4btn" id="note999">Saha notu ve fotoğraf</button> '+(!s.personal?'<button class="v4btn" id="report999">Hatalı konumu bildir</button>':'')+'</details>'+
 (s.fresh?'':'<details><summary>Yaklaşık deniz tabanı profili</summary><small>İşaretten suya doğru · 0° kuzey, 90° doğu. EMODnet / GEBCO yaklaşık modelidir. Seyir için kullanma.</small><input aria-label="Su yönü (derece)" type="number" min="0" max="360" value="'+(bearing(s)??'')+'" placeholder="Yön °"><p id="depthOut999" style="white-space:pre-line"></p><button class="v4btn" id="depthBtn999">Profili getir</button></details>')+rules;
 const status=by('check999');
 if(s.gdw){
  const p=document.createElement('small');
  p.textContent=document.documentElement.lang==='en'?'GDW reference checked 24 Dec 2026. Shore access and bottom type unverified.':'GDW referans noktası 24 Aralık 2026 tarihinde karşılaştırıldı. Kıyı erişimi ve dip yapısı doğrulanmadı.';
  status.after(p)
 }
 by('note999').onclick=()=>{const a=document.querySelector('#shoreBook .shore-info');if(!a)return;for(let e=a;e;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true;a.querySelector('details').open=true;a.scrollIntoView({block:'center'})};
 if(!s.personal&&s.id){const b=document.createElement('button');b.className='v4btn';b.textContent='Mera paylaşımları';b.onclick=()=>window.hpPosts999?.(s.name);by('note999').after(b)}
 if(by('depthBtn999'))by('depthBtn999').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await transect(s,by('depthOut999'))}finally{b.disabled=false}};
 if(!db||s.personal||!s.id||!SPOTS_DB.some(p=>p.id===s.id)){status.textContent='Yerel nokta · onay yok';by('report999')?.remove();return}
 db.from('hp_sites999').select('*').eq('spot',s.id).maybeSingle().then(({data:r,error})=>{status.textContent=error?'Doğrulama bilgisi alınamadı':(r?.checked?'✓ Yönetici konumu doğruladı · av izni ayrıca kontrol edilmeli':'Konum henüz doğrulanmadı')+(r?' · '+r.note:'')});
 by('report999').onclick=async()=>{const reason=prompt('Konumda ne yanlış? Önerdiğin koordinatı veya tarifi ekle.');if(!reason)return;if(reason.trim().length<5||reason.length>300)return alert('5–300 karakter gir.');const {error}=await db.from('hp_geo999').insert({spot:s.id,reason});alert(error?'Gönderilemedi. Oturumunu ve bağlantını kontrol et.':'Konum bildirimi yöneticiye ulaştı.')};
}
window.hp999={attach,book,color,guide14};
const old=renderMarine;renderMarine=function(){old();attach()};
window.addEventListener('load',attach);
})();
