(()=>{'use strict';
const pts=[["İzmir","Kordon · Gündoğdu","Ege",38.43571,27.13952,"https://mapcarta.com/W24762384",false],["Muğla","Fethiye · Çalış Plajı","Ege",36.66735,29.09974,"https://mapcarta.com/26924674",false],["Aydın","Kuşadası · Kadınlar Denizi","Ege",37.84493,27.24267,"https://mapcarta.com/32124242",false],["Antalya","Konyaaltı Plajı","Akdeniz",36.86501,30.64433,"https://mapcarta.com/28493486",false],["Samsun","Atakum Sahil","Karadeniz",41.37761,36.22399,"https://mapcarta.com/W504405598",false],["Trabzon","Ganita seyir alanı","Karadeniz",41.0082,39.73408,"https://mapcarta.com/N11112160010",false],["Zonguldak","Kapuz Plajı","Karadeniz",41.47129,31.80281,"https://mapcarta.com/tr/W1303213231",false],["Bartın","İnkumu Plajı","Karadeniz",41.66673,32.22113,"https://mapcarta.com/W222414104",false],["Diyarbakır","Dicle · On Gözlü Köprü çevresi","Güneydoğu Anadolu",37.88717,40.22899,"https://mapcarta.com/N9470543910",true],["Ankara","Mogan Parkı · 7 numaralı otopark çevresi","İç Anadolu",39.76664,32.78443,"https://mapcarta.com/tr/N717526868",true],["Van","Edremit Sahil Bandı · Van Gölü","Doğu Anadolu",38.42519,43.26803,"https://mapcarta.com/tr/W1553169821",true]];
const by=id=>document.getElementById(id), E=escapeHtml;
const van=pts.pop();
for(const [i,[city,zone,region,lat,lon,url,fresh]] of pts.entries()){
 const code='TR99_'+i;
 const desc=region+' · '+zone+'. Kıyı çevresi için referans noktasıdır. Av izni, erişim, park, aydınlatma ve zemin doğrulanmadı. '+(fresh?'Su seviyesini ve yerel kısıtları kontrol et.':'Yüzme alanlarını ve yerel kısıtları kontrol et.');
 SPOTS_DB.push({id:'tr99_'+i,region:code,name:city+' · '+zone,regionLabel:region+' · '+city,lat,lon,fresh,discovery:true,source95:url,zone95:zone,desc,bottom:'Doğrulanmadı',current:'Ölçülmedi',currentLevel:0,sheltered:'Doğrulanmadı',speciesBonus:{}});
 by('regionFilter')?.add(new Option(city,code));
}
if(by('spotListContainer'))renderSpotList();
const fav=()=>new Set(SPOTS_DB.filter(s=>read('v5_favorites',[]).includes(s.name)).map(s=>s.id)), A=window.HP94;
const fmt=x=>Number.isFinite(x)?x.toLocaleString('tr',{maximumFractionDigits:1}):'—';
function pressure99(x){
 const t=x?.trend;
 const tag=!Number.isFinite(t)?'3 saatlik veri yok':Math.abs(t)<.05?'Sabit':(t>0?'Yükseliyor +':'Düşüyor ')+fmt(t)+' hPa / 3 sa.';
 return '<details class="field99"><summary>Basınç · '+fmt(x?.p)+' hPa · '+tag+'</summary><p>Yüzey '+fmt(x?.p)+' hPa · Deniz seviyesine indirgenmiş '+fmt(x?.msl)+' hPa</p><p>1013,25 hPa standart atmosfer referansıdır. Yüksek rakımlı göllerde yüzey değeri doğal olarak daha düşük olabilir.</p><p>Örnek: 1016 → 1013 hPa, üç saatte 3 hPa düşüş demektir. Aynı merada rüzgâr, dalga ve av kayıtlarınla birlikte değerlendir. Tek başına ideal av basıncı yok. Değerler model saatine aittir.</p></details>'
}
window.hp99Pressure=pressure99;
function openPlan(){
 const d=by('plan99');if(d.open)return;
 const all=getSpotsSortedByDistance(), sel=spot(), ids=[sel,...all.filter(x=>x.id!==sel.id)].filter((s,i,a)=>s?.id&&a.findIndex(x=>x?.id===s.id)===i);
 const opt=(v,t)=>'<option value="'+E(String(v))+'">'+E(String(t))+'</option>';
 d.innerHTML='<form method="dialog"><button class="v4btn" style="float:right">Kapat</button><h2>Bugün nerede avlanayım?</h2></form><p>En fazla üç merayı aynı saatlerde karşılaştır. Yıldızlar bu cihazda saklanır.</p><div id="picks99"></div><label>Hedef tür<select id="fish99">'+HP6_FISH.map(f=>opt(f[0],f[1])).join('')+'</select></label><label>Zaman<select id="time99">'+[6,12,24,48].map(h=>opt(h,'Önümüzdeki '+h+' saat')).join('')+'</select></label><button id="start99" class="v4btn primary">Koşulları karşılaştır</button><section aria-live="polite" id="out99"></section><details><summary>Türkiye · keşif kaynakları</summary><p>Kıyı referansları, avlanma izni anlamına gelmez. Yeni bir konum için Meralarım bölümünü kullan.</p>'+[...pts,van].map(([c,n,r,lat,lon,url])=>'<p><a rel="noopener noreferrer" target="_blank" href="'+url+'">'+c+' · '+n+'</a> · '+r+(c==='Van'?' · Sodalı göl, yalnızca harita kaynağı':'')+'</p>').join('')+'<small>Mapcarta · © OpenStreetMap katkıcıları</small></details>';
 const stars=fav(),sorted=[...ids].sort((a,b)=>Number(stars.has(b.id))-Number(stars.has(a.id)));
 let seq=0;
 const invalidate=()=>{seq++;by('out99').replaceChildren();by('start99').disabled=false};
 for(let i=0;i<3;i++){
  const row=document.createElement('div');row.className='row99';
  row.innerHTML='<select aria-label="Mera '+(i+1)+'">'+opt('','Mera seç')+sorted.map(x=>opt(x.id,(stars.has(x.id)?'★ ':'')+x.name)).join('')+'</select><button class="v4btn" aria-label="Favori mera '+(i+1)+'"></button>';
  const [pick,star]=row.children;
  pick.value=i?ids[i]?.id||'':ids[0]?.id||'';
  function paint(){star.disabled=!pick.value;star.textContent=stars.has(pick.value)?'★':'☆';star.setAttribute('aria-pressed',String(stars.has(pick.value)))}
  star.onclick=()=>{if(stars.has(pick.value))stars.delete(pick.value);else stars.add(pick.value);const n=ids.find(x=>x.id===pick.value).name;const keep=read('v5_favorites',[]).filter(x=>x!==n);if(stars.has(pick.value))keep.push(n);write('v5_favorites',keep);renderSpotList();for(const el of d.querySelectorAll('.row99 select')){for(const o of el.options)if(o.value===pick.value)o.textContent=(stars.has(pick.value)?'★ ':'')+ids.find(s=>s.id===pick.value).name;el.nextElementSibling.textContent=stars.has(el.value)?'★':'☆';el.nextElementSibling.setAttribute('aria-pressed',String(stars.has(el.value)))}};
  pick.onchange=()=>{paint();invalidate()};paint();by('picks99').append(row)
 }
 by('fish99').value=target;by('time99').value='24';by('fish99').onchange=by('time99').onchange=invalidate;
 by('start99').onclick=async()=>{
  const run=++seq, key=by('fish99').value,fish=HP6_FISH.find(f=>f[0]===key),hours=+by('time99').value,out=by('out99');
  const spots=[...new Set([...d.querySelectorAll('.row99 select')].map(x=>x.value).filter(Boolean))].map(id=>ids.find(x=>x.id===id));
  if(!spots.length||!fish){out.textContent='Mera ve tür seç.';return}
  out.textContent='Koşullar alınıyor…';by('start99').disabled=true;
  const now=Date.now(),end=now+hours*3600000;
  const result=await Promise.all(spots.map(async s=>{
    if(!!s.fresh!==!!fish[3])return {s,msg:'Bu tür için su tipi eşleşmiyor.'};
    try{
     const b=await fetchBundle(s), rows=(b?.w?.hourly?.time||[]).map((t,i)=>hourData(b,i)).filter(x=>x&&A.parseTime(x.time)>=now&&A.parseTime(x.time)+3600000<=end);
     const best=A.bestWindow(rows,s,key,HPForecast.conditions);
     if(!best)return {s,msg:rows.length?'Eksik veri veya olumsuz koşullar nedeniyle iki saatlik aralık önerilemedi.':'Model verisi yok.'};
     return {s,best,pair:HPForecast.pairs(gear,key,best.first,s)[0]}
    }catch{return {s,msg:'Koşullar alınamadı.'}}
  }));
  if(run!==seq||!d.open)return;
  by('start99').disabled=false;out.innerHTML='<p>Koşul puanı av olasılığı değildir. Türün burada bulunduğu doğrulanmış olmayabilir. Seçilen aralık dışındaki saatler farklı olabilir.</p>';
  for(const {s,best,msg,pair} of result.sort((a,b)=>(b.best?.rank??-999)-(a.best?.rank??-999))){
   const card=document.createElement('article');card.className='field99';
   const x=best?.first;
   card.innerHTML='<strong>'+E(s.name)+'</strong><p>'+E(s.regionLabel)+' · '+fmt(s.distanceKm)+' km · '+E(s.bottom)+'</p>'+(best?'<b>Kıyı '+Math.round(best.value)+'/100 · Tür '+(best.fit?.n!=null?best.fit.n+'/100':'veri yetersiz')+' · '+E(best.start.slice(5).replace('T',' '))+' – '+E(best.end.slice(11))+'</b><p>Başlangıçta rüzgâr '+fmt(x.wind)+' km/sa'+(s.fresh?'':' · Dalga '+fmt(x.wave)+' m')+'</p>'+pressure99(x)+'<p>'+E(best.reasons.join(' '))+'</p><p>'+E(fish[5])+'</p><p>'+(pair?'Çantam · '+E(pair.r.name)+' + '+E(pair.l.name):'Çantada ağırlığı ve türü eşleşen takım bulunamadı.')+'</p>':('<p>'+E(msg)+'</p>'))+'<button class="v4btn">Merayı aç</button>';
   card.querySelector('button').onclick=()=>{d.close();document.querySelector('[data-hpnav="PUSULA"]').click();selectSpotById(s.id);by('meraMap')?.scrollIntoView({block:'center'})};
   out.append(card)
  }
 };
 d.onclose=invalidate;d.showModal()
}
const dialog=document.createElement('dialog');dialog.id='plan99';document.body.append(dialog);
function setup(){for(const n of [by('quick98'),document.querySelector('.hp6-regional')])if(n&&!n.nextElementSibling?.classList.contains('launch99')){
 const b=document.createElement('button');b.className='v4btn launch99';b.textContent='Bugün nerede avlanayım?';b.onclick=openPlan;n.after(b)
}}
window.addEventListener('load',setup);document.addEventListener('DOMContentLoaded',setup);setup();
})();
