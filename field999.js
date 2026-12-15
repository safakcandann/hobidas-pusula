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
const model=s=>data?.spotKey===s.lat+','+s.lon+','+!!s.fresh+','+(s.id==='hp6_sakaryanehri')?data:null;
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
 return '<p>'+compass+'</p><p>'+E(color(s))+'</p>'+plot('24 saat · '+(HP6_FISH.find(f=>f[0]===target)?.[1]||target),a,'/100')+plot('Basınç · son 24 ve gelecek 48 saat',p,'hPa')+'<small>Open-Meteo yüzey basıncı. Eksik veya riskli saatler tür grafiğinde boş bırakılır.</small>'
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
function attach(){
 const box=by('hp69conditions'),s=spot();if(!box||!s)return;
 let root=by('tools999');if(!root){root=document.createElement('div');root.id='tools999';root.className='v4card tools999';box.before(root)}
 const sig=[s.id,data?.at,target,read('shore_'+s.id,{})?.updated].join();if(root.dataset.sig===sig)return;root.dataset.sig=sig;
 root.innerHTML='<details><summary>Saatlik grafikler ve rüzgâr</summary>'+ (model(s)?charts(s,data):'Model bekleniyor')+'</details><details><summary>Saha bilgileri ve doğrulama</summary><p>'+E(s.desc)+'</p><p id="check999">Konum onayı sorgulanıyor…</p>'+
 (s.gdw?'<a href="https://www.globaldamwatch.org/database" target="_blank" rel="noopener">Global Dam Watch · '+s.gdw+'</a>':s.region==='C999'?'<a target="_blank" rel="noopener" href="'+E(s.source95)+'">Konum kaynağı</a>':'')+
 '<p>Otopark · '+E(read('shore_'+s.id,{})?.parking||'Bilinmiyor')+'<br>Gece ışığı · '+E(read('shore_'+s.id,{})?.light||'Bilinmiyor')+'<br>Ulaşım · '+E(read('shore_'+s.id,{})?.access||'Bilinmiyor')+'</p><button class="v4btn" id="note999">Saha notu ve fotoğraf</button> '+(!s.personal?'<button class="v4btn" id="report999">Hatalı konumu bildir</button>':'')+'</details>'+
 (s.fresh?'':'<details><summary>Yaklaşık deniz tabanı profili</summary><small>İşaretten suya doğru · 0° kuzey, 90° doğu. EMODnet / GEBCO yaklaşık modelidir. Seyir için kullanma.</small><input aria-label="Su yönü (derece)" type="number" min="0" max="360" value="'+(bearing(s)??'')+'" placeholder="Yön °"><p id="depthOut999" style="white-space:pre-line"></p><button class="v4btn" id="depthBtn999">Profili getir</button></details>')+rules;
 const status=by('check999');
 by('note999').onclick=()=>{const a=document.querySelector('#shoreBook .shore-info');if(!a)return;for(let e=a;e;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true;a.querySelector('details').open=true;a.scrollIntoView({block:'center'})};
 if(!s.personal&&s.id){const b=document.createElement('button');b.className='v4btn';b.textContent='Mera paylaşımları';b.onclick=()=>window.hpPosts999?.(s.name);by('note999').after(b)}
 if(by('depthBtn999'))by('depthBtn999').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await transect(s,by('depthOut999'))}finally{b.disabled=false}};
 if(!db||s.personal||!s.id||!SPOTS_DB.some(p=>p.id===s.id)){status.textContent='Yerel nokta · onay yok';by('report999')?.remove();return}
 db.from('hp_sites999').select('*').eq('spot',s.id).maybeSingle().then(({data:r,error})=>{status.textContent=error?'Doğrulama bilgisi alınamadı':(r?.checked?'✓ Yönetici konumu doğruladı · av izni ayrıca kontrol edilmeli':'Konum henüz doğrulanmadı')+(r?' · '+r.note:'')});
 by('report999').onclick=async()=>{const reason=prompt('Konumda ne yanlış? Önerdiğin koordinatı veya tarifi ekle.');if(!reason)return;if(reason.trim().length<5||reason.length>300)return alert('5–300 karakter gir.');const {error}=await db.from('hp_geo999').insert({spot:s.id,reason});alert(error?'Gönderilemedi. Oturumunu ve bağlantını kontrol et.':'Konum bildirimi yöneticiye ulaştı.')};
}
window.hp999={attach,book,color};
const old=renderMarine;renderMarine=function(){old();attach()};
window.addEventListener('load',attach);
})();
