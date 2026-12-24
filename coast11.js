(()=>{
'use strict';
const en=document.documentElement.lang==='en',tr=(a,b)=>en?b:a;
const el=(tag,p,text,cls)=>{
 const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;p?.append(n);return n
};
const action=(p,text,fn)=>{const n=el('button',p,text);n.type='button';n.onclick=fn;return n};
const fold=(p,t)=>{const d=el('details',p,null,'fold11');el('summary',d,t);return d};
const nowMonth=()=>new Date(Date.now()+10800000).getUTCMonth()+1;
const speciesName=id=>species[id]?.[0]||HP6_FISH.find(f=>f[0]===id)?.[1]||id;
const rules={istavrit:12,levrek:25,cinekop:18,cupra:20,karagoz:18,kalkan:45,palamut:25};
const level=n=>en?['Off season','Possible','Good','Peak'][n]:HPSeason.LEVEL[n];
function calendar(parent,s){
 const d=fold(parent,tr('Balık takvimi ve boy sınırları','Season calendar and size limits'));
 const months=el('select',d);months.setAttribute('aria-label',tr('Ay','Month'));
 for(let i=1;i<=12;i++)months.add(new Option(new Date(2026,i-1,1).toLocaleString(en?'en':'tr',{month:'long'}),i));
 months.value=nowMonth();const rows=el('div',d);rows.setAttribute('aria-live','polite');
 function render(){
  rows.replaceChildren();
  const picks=HPSeason.top(s,+months.value,40);
  if(!picks.length)el('p',rows,tr('Sezon verisi yok','No season data'));
  for(const {id,season} of picks){
   const line=el('div',rows,null,'line11');
   el('b',line,speciesName(id));el('span',line,level(season)+(!s.fresh&&rules[id]?' · '+rules[id]+' cm':''));
  }
 }
 months.onchange=render;d.ontoggle=()=>{if(d.open)render()};
 el('p',d,tr('Sezon, av izni anlamına gelmez. Boylar seçili deniz türlerinin alt sınırıdır. Yerel yasakları ve güncel tebliği kontrol et.','Season estimates do not imply permission. Minimum sizes cover selected marine species. Check local restrictions.'));
 if(!s.fresh)el('p',d,tr('Kalkan · 45 cm · 15 Nisan–15 Haziran av yasağı','Turbot · 45 cm · closed 15 April–15 June'));
 if(!s.fresh){
  el('p',d,tr('Dil balığı · 1 Şubat–14 Mart kapalı. İstanbul ve Çanakkale boğazlarının trafik ayırım şeritlerinde av yasak.','Sole · closed 1 February–14 March. Fishing is prohibited in the traffic separation lanes of the Istanbul and Çanakkale straits.'));
  if(/Antalya|Kemer/i.test([s.city,s.province,s.name,s.region].join(' ')))el('p',d,tr('Üç Adalar · Yasak alanın sınırlarını Harita 23 ile karşılaştır.','Üç Adalar · Check the restricted area on Map 23.'))
 }else el('p',d,tr('Karaya bağlı olmayan, serbest hareketli yüzen adalara çıkarak avlanmak yasak.','Fishing from freely floating islands detached from land is prohibited.'));
 const amendment=el('a',d,tr('16 Eylül 2026 · Değişiklik ve haritalar ↗','16 Sep 2026 · Amendment and maps ↗'));
 amendment.href='https://www.resmigazete.gov.tr/eskiler/2026/09/20260916-5.pdf';amendment.target='_blank';amendment.rel='noopener noreferrer';
 el('br',d);
 const a=el('a',d,tr('6/2 Tebliğ · sınırları incele ↗','Regulation 6/2 ↗'));a.href='https://www.resmigazete.gov.tr/eskiler/2024/08/20240811-4.htm';a.target='_blank';a.rel='noopener noreferrer';
}
function place(root,s){
 calendar(root,s);
 if(!s.custom&&!s.personal){
  const sakarya=['hp6_sapanca','hp6_sakaryanehri','hp6_poyrazlargolu','hp6_buyukakgol'].includes(s.id);
  if(sakarya||s.id==='galata_halic'){
   const region=fold(root,tr('İl müdürlüğü duyurusu','Provincial notice'));
   const a=el('a',region,sakarya?tr('Sakarya · İç sular · 15 Mart–15 Haziran 2026 ↗','Sakarya · Inland waters · 15 March–15 June 2026 ↗'):tr('Galata ve Unkapanı köprüleri · Denetim ↗','Galata and Unkapanı bridges · Inspection ↗'));
   a.href=sakarya?'https://sakarya.tarimorman.gov.tr/Haber/326/Ic-Sularda-Av-Yasagi-Basliyor-_15-Mart-15-Haziran-2026_)':'https://istanbul.tarimorman.gov.tr/Sayfalar/GormeEngellilerDetay.aspx?Liste=Haber&OgeId=3125';
   a.target='_blank';a.rel='noopener noreferrer';
   el('p',region,tr('Arşiv duyurusu. Bu noktada güncel av iznini, erişimi veya derinliği doğrulamaz.','Archived notice. It does not verify current permission, access or depth at this spot.'));
  }
 }
 const key='notes11_'+s.id,d=fold(root,tr('Saha notlarım','Field notes')),saved=read(key,{})||{};
 el('p',d,tr('Bu cihazda saklanır. İndirilen yedeğe dahil.','Saved on your device and included in downloaded backups.'));
 const form=el('form',d);
 window.hpFields15(form,saved);
 if(s.personal)window.HP15?.album(d,s.id);
 el('button',form,tr('Kaydet','Save')).type='submit';
 const status=el('p',d);status.setAttribute('role','status');
 form.onsubmit=e=>{e.preventDefault();if(write(key,Object.fromEntries(new FormData(form))))status.textContent=tr('Kaydedildi','Saved')};
}
window.hpFields15=(form,saved)=>{
 for(const [k,t,list] of [
 ['bottom',tr('Zemin','Bottom'),tr('Kum,Taş,Kaya,Yosun,Karışık','Sand,Stones,Rock,Weeds,Mixed')],
 ['parking',tr('Otopark','Parking'),tr('Var,Yok,Ücretli','Available,None,Paid')],
 ['light',tr('Aydınlatma','Lighting'),tr('Yok,Kısmi,İyi','None,Partial,Good')],
 ['access',tr('Ulaşım','Access'),tr('Yaya,Toplu taşıma,Araç,Engelsiz erişim','Walk,Transit,Car,Accessible')]]){
  const label=el('label',form,t),select=el('select',label);select.name=k;
  select.add(new Option('—',''));list.split(',').forEach((x,i)=>select.add(new Option(x,String(i+1))));select.value=saved[k]||''
 }
 const depth=el('input',el('label',form,tr('Ölçtüğüm derinlik (m)','Measured depth (m)')));Object.assign(depth,{name:'depth',type:'number',min:'0',max:'3000',step:'.1',value:saved.depth||''});
 const notes=el('textarea',el('label',form,tr('Kıyı notum','Shore notes')));notes.name='notes';notes.maxLength=500;notes.value=saved.notes||'';
};
function recommend(box,ranked,day){
 const {s,p,w}=ranked[0],h=box.querySelector('h2');
 const head=el('div',null,null,'score11');h.before(head);head.append(h);
 const ring=el('strong',head,String(w.value));ring.style.setProperty('--score',w.value*3.6+'deg');
 ring.setAttribute('aria-label',tr('Koşul puanı ','Conditions score ')+w.value+'/100');el('small',ring,'/100');
 const k=box.querySelector('.hp-today-k');k.textContent=(day?tr('YARIN','TOMORROW'):tr('BUGÜN','TODAY'))+' · '+tr('KOŞUL PUANI','CONDITIONS SCORE');
 const panel=el('div',null,null,'kit11'),pair=(window.hpKits13||HPForecast.pairs)(gear,p.id,w.first,s,HPForecast)[0];
 window.Shore13?.plan(box,ranked[0],pair);
 if(pair){el('small',panel,tr('ÇANTANDAN','FROM YOUR BAG'));el('b',panel,pair.r.name+' · '+pair.l.name);el('span',panel,tr('Toplam ağırlığı kamış atarıyla karşılaştır.','Check total weight against rod rating.'))}
 if(!s.fresh&&rules[p.id])el('span',panel,tr('Asgari boy · ','Minimum size · ')+rules[p.id]+' cm');
 if(panel.childElementCount){
  const plan=box.querySelector('.section13');
  if(plan)plan.append(panel);else box.querySelector('.hp-today-actions').before(panel)
 }
 if(ranked.length>1){
  box.querySelector('.hp-today-alt')?.remove();
  const d=fold(box,tr('Yakındaki av rotaları','Nearby spots')+' · '+ranked.length);
  el('p',d,tr('Koşul, mevsim ve kuş uçuşu mesafeye göre','By conditions, season and straight-line distance'));
  for(const {s,p,w} of ranked){
   const b=action(d,'',()=>{target=p.id;selectSpotById(s.id);window.hpOpen17('PUSULA')});
   el('b',b,s.name);el('small',b,[speciesName(p.id),s.distanceKm.toFixed(1)+' km',w.start.slice(11,16),w.value+'/100'].join(' · '));
  }
 }
}
function journal(){
 const root=document.getElementById('v4stats');if(!root)return;
 const d=fold(root,tr('Av saatlerim ve rekorlarım','Fishing hours and records'));
 const rows=read('v5_sessions',[]).filter(x=>x&&Number.isFinite(x.start)&&x.end>x.start&&Number.isFinite(x.count));
 if(!rows.length){el('p',d,tr('İlk canlı avını bitirdiğinde burada göreceksin.','Finish your first live session to see your stats.'));return}
 const bins=Array.from({length:6},()=>({n:0,w:0}));
 for(const x of rows){const b=bins[Math.floor(new Date(x.start+10800000).getUTCHours()/4)];b.n++;if(x.count>0)b.w++}
 const record=rows.reduce((a,b)=>a.count>b.count?a:b);
 el('b',d,tr('En çok balık · ','Best session · ')+record.count+' · '+record.area);
 el('p',d,tr('Başlangıç saatine göre balık tuttuğun avlar / toplam avlar','Trips with catches / trips by start hour'));
 bins.forEach(({n,w},i)=>{if(!n)return;const r=el('div',d,null,'line11');el('span',r,[i*4,i*4+4].map(v=>String(v).padStart(2,'0')+':00').join('–'));const meter=el('meter',r);meter.max=n;meter.value=w;meter.setAttribute('aria-label',tr('Başarılı avlar','Trips with catches'));el('b',r,w+' / '+n)});
 root.prepend(d);
}
hpViews.add('journal','hours',40,journal);
window.HPCoast=Object.freeze({place,recommend});
const current=document.getElementById('placeV10');if(current&&!current.hidden&&state.selectedSpot)place(current,state.selectedSpot);
})();
