(()=>{
'use strict';
const make=(p,t,s)=>{const a=document.createElement(t);if(s)a.textContent=s;p.append(a);return a};
const btn=(p,s,f)=>{const b=make(p,'button',s);b.type='button';b.onclick=f;return b};
const kit=()=>{const d=document.createElement('div');d.className='kit16';return d};
function plan(p,b,s,key){
 const choices=HPForecast.pairs(gear,key,b.first,s),reels=gear.filter(g=>g.type==='reel'&&g.qty!==0);
 const pair=choices[0],alt=choices.find(q=>q.l.name!==pair?.l.name);
 make(p,'p',pair?pair.r.name+' · '+pair.l.name+' ('+pair.l.max+' g)':'Çantanda bu türe ve koşullara uyan kamış ve yem eşleşmesi bulunamadı.');
 if(pair)make(p,'small','Kayıtlı makine · '+(reels[0]?.name||'yok')+' · Makine uyumunu ayrıca kontrol et.');
 if(alt)make(p,'p','Yedek · '+alt.r.name+' / '+alt.l.name);
}
async function rank(p){if(state.locationSource==='demo'){p.textContent='Yakındaki meralar için konumunu yenile veya haritadan seç.';return}
 p.textContent='';p.classList.add('waiting16');make(p,'p','Saatlik koşullar alınıyor…');
 const near=window.hpHomeNearest(),key=target,all=getSpotsSortedByDistance(),fav=read('v5_favorites',[]);
 const close=all.filter(s=>!!s.fresh===!!near?.fresh).slice(0,5),stars=all.filter(s=>fav.includes(s.name)).slice(0,3);
 const results=new Map();
 for(const s of [...close,...stars]){
 if(!p.isConnected||!p.parentElement.open||document.hidden){p.classList.remove('waiting16');p.textContent='Tekrar açarak yenile.';return}
 if(results.has(s.id))continue;
 try{const b=await fetchBundle(s),i=currentIndex(b);if(i<0||Date.now()-b.at>900000)continue;
 const rows=Array.from({length:12},(_,j)=>hourData(b,i+j)).filter(Boolean);
 const best=HP94.bestWindow(rows,s,key,HPForecast.conditions);if(best)results.set(s.id,best)
 }catch{}
 }
 p.classList.remove('waiting16');p.textContent='';
 make(p,'b',(HP6_FISH.find(f=>f[0]===key)?.[1]||key)+' · Önümüzdeki 12 saat');
 function row(s){
 const b=results.get(s.id);
 btn(p,s.name+' · '+s.distanceKm.toFixed(1)+' km',()=>{document.querySelector('[data-hpnav="PUSULA"]')?.click();selectSpotById(s.id);window.hpPanel10('forecast')});
 make(p,'p',b?b.start.slice(11)+'–'+b.end.slice(11)+' · Uygunluk '+(b.fit?.n??b.value)+'/100':'Önerilebilecek saat yok.');
 if(b){const d=make(p,'details');make(d,'summary','Çantamdan takım seç');plan(d,b,s,key)}
 }
 const top=close.filter(s=>results.has(s.id)).sort((a,b)=>results.get(b.id).rank-results.get(a.id).rank).slice(0,3);
 if(!top.length)make(p,'p','Yakındaki 5 merada uygun aralık bulunamadı.');top.forEach(row);
 make(p,'h4','En yakın favorilerim');stars.forEach(row);if(!stars.length)make(p,'small','Mera karşılaştırırken yıldızla kaydet.');
}
const home=document.getElementById('hp53home');
if(home){
 const card=kit();(home.querySelector('.hp54-sea')?.closest('.hp54-sea')||home.firstElementChild)?.after(card);
 if(!read('tour16',false)){
 const tour=make(card,'div');const info=make(tour,'p','1 / 3 · Meralar’da kıyını seç. Tahminler sekmesinden saatleri karşılaştır.');
 let j=0;btn(tour,'Devam',function(){j++;if(j===3){tour.remove();write('tour16',true);return}info.textContent=j===1?'2 / 3 · Çantam’a kamışını ve yem ağırlıklarını ekle.':'3 / 3 · Av planını açıp takım seç. Yaklaşan etkinliklere ana sayfadan ulaş.';if(j===2)this.textContent='Tamam'})
 }
 const detail=make(card,'details');make(detail,'summary','Av planım · Yakındaki en iyi 3 mera ve favoriler');const out=make(detail,'div');
 detail.ontoggle=()=>{if(detail.open)rank(out).catch(()=>{out.classList.remove('waiting16');out.textContent='Konum ve model verisi bekleniyor.'})};
 const pref=make(card,'details');make(pref,'summary','Görünüm ve bildirimler');
 const modes=make(pref,'div');modes.className='actions16';
 btn(modes,'Sade / detaylı',function(){const val=!read('detail16',false);write('detail16',val);this.textContent=val?'Detaylı':'Sade';document.querySelectorAll('#fit995 .more15').forEach(d=>d.open=val)});
 btn(modes,'Gece / gündüz',()=>{const dark=document.documentElement.classList.toggle('night999');localStorage.setItem('hp999theme',dark?'dark':'light')});
 btn(pref,'Bildirim durumunu göster',async()=>{const result=make(pref,'p');try{const reg=await navigator.serviceWorker.getRegistration();const sub=await reg?.pushManager?.getSubscription();result.textContent=Notification.permission==='granted'&&sub?'Cihaz aboneliği açık. Teslimat doğrulanmadı.':'Ayarlar’dan bildirimleri aç.'}catch{result.textContent='Cihaz aboneliğine erişilemiyor.'}});
 const offline=make(card,'p');
 function refresh(){offline.hidden=navigator.onLine;if(offline.hidden)return;offline.textContent='Çevrimdışı · Güncel veri yok.';
 try{const a=JSON.parse(localStorage.getItem('hp16last'));const r=a.rows.find(r=>r[0]===new Date(Date.now()+10800000).toISOString().slice(0,13)+':00');if(r&&Date.now()-a.at<7200000)offline.textContent+=' '+a.name+' · '+new Date(a.at).toLocaleTimeString('tr-TR')+' kaydı · '+(r[1]??'—')+' hPa · '+(r[2]??'—')+' km/sa'}catch{}}
 refresh();window.addEventListener('online',refresh);window.addEventListener('offline',refresh)
}
const orig=renderGear;
renderGear=function(...args){
 orig.apply(this,args);const c=kit(),d=make(c,'details');mod.prepend(c);make(d,'summary','Av hazırlığı · Eksikler ve yem geçmişi');
 const items=gear.filter(g=>g.qty!==0),rods=items.filter(g=>g.type==='rod');
 const missing=['rod','reel','lure','line'].map((t,i)=>items.some(g=>g.type===t)?'':['Kamış','Makine','Yem','Misina'][i]).filter(Boolean);
 make(d,'p',missing.length?'Kayıtsız · '+missing.join(', '):'Temel ekipmanlar kayıtlı.');
 const list=read('check16',[]);for(const name of ['Takım','Yedek yem','Lider ve klips','Kepçe','Fener','Su']){
 const label=make(d,'label'),cb=make(label,'input');cb.type='checkbox';cb.checked=list.includes(name);label.append(' '+name);
 cb.onchange=()=>write('check16',Array.from(d.querySelectorAll('input:checked'),x=>x.parentNode.textContent.trim()))
 }
 make(d,'h4','Yem başına yakalama · Bu cihaz');
 const score=g=>read('catch16_'+g.name,0);
 const lures=items.filter(g=>g.type==='lure').sort((a,b)=>score(b)-score(a));
 if(!lures.length)make(d,'p','Yem ekleyince burada yakalama sayını girebilirsin.');
 for(const g of [...lures,...items.filter(g=>g.type!=='lure')]){
 const row=make(d,'details');make(row,'summary',g.name+(g.type==='lure'?' · '+score(g)+' balık':''));
 if(g.type==='lure'){
 const matches=rods.filter(r=>g.max>0&&r.min!=null&&+g.max>=+r.min&&+g.max<=+r.max);
 make(row,'p','Atar aralığına uyan kamış · '+(matches.map(r=>r.name).join(', ')||'Bulunamadı'));
 btn(row,'Yakalama sayısını gir',()=>{const v=prompt('Toplam yakalama',score(g));if(/^\d{1,5}$/.test(v)){write('catch16_'+g.name,+v);row.firstChild.textContent=g.name+' · '+Number(v)+' balık'}})
 }
 const k='photo16_'+g.type+g.name,img=make(row,'img');img.hidden=true;img.loading='lazy';
 function show(){const url=read(k,'');img.hidden=!url;if(url)img.src=url}show();
 const label=make(row,'label','Ürün fotoğrafı · Bu cihaz');const file=make(label,'input');file.type='file';file.accept='image/*';
 file.onchange=async()=>{const f=file.files[0];if(!f)return;const url=URL.createObjectURL(f);try{const im=new Image();im.src=url;await im.decode();const canvas=document.createElement('canvas'),ratio=Math.min(1,450/Math.max(im.width,im.height));canvas.width=im.width*ratio;canvas.height=im.height*ratio;canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);write(k,canvas.toDataURL('image/jpeg',.73));show()}catch{alert('Fotoğraf okunamadı.')}finally{URL.revokeObjectURL(url)}};
 btn(row,'Fotoğrafı kaldır',()=>{write(k,'');show()})
 }
}
})();