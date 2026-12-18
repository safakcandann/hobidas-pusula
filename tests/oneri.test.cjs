'use strict';
// V10.1 · Sahte yem rehberi, bölge-sezon takvimi, mera tohum verisi ve çanta eşleşmesi.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..');
const F=require(path.join(dir,'forecast-engine.js'));
require(path.join(dir,'mera-forecast.js'));
const L=require(path.join(dir,'lure-guide.js'));
const GB=require(path.join(dir,'gbif-presence.js'));
const S=require(path.join(dir,'season-seed.js'));
require(path.join(dir,'suitability995.js'));
const fish=vm.runInNewContext(fs.readFileSync(path.join(dir,'fish-catalog.js'),'utf8')+'\nHP6_FISH');

// 1. Her tür için yem rehberi ve en az bir tercih kategorisi var.
for(const [id,,,fresh] of fish){
 assert(L.GUIDE[id]?.rigs?.length,'yem rehberi: '+id);
 assert(F.technique(id).categories.length,'tercih listesi boş: '+id);
 const cal=fresh?S.FRESH[id]:S.SEA.marmara[id];
 assert(cal&&cal.length===12&&/^[0-3]{12}$/.test(cal),'takvim: '+id);
}
for(const z of ['marmara','karadeniz','ege','akdeniz'])for(const id of Object.keys(S.SEA.marmara))assert.equal(S.SEA[z][id].length,12,z+' '+id);

// 2. Renk: gece, bulanık, berrak.
assert.match(L.color({night:true}),/siluet|fosfor/i);
assert.match(L.color({murky:true}),/parlak/i);
assert.match(L.color({clear:true}),/doğal/i);
assert.equal(L.context({wave:1.2,rain:0},{fresh:false},'day').murky,true);

// 3. Çanta: silikon 'component' tipindedir; jighead ağırlığıyla eşleşir. Önceden hiç önerilmiyordu.
const x={wind:9,gust:12,rain:5,wave:.2,time:'2026-12-09T13:00'},sea={fresh:false};
const rod={type:'rod',min:1,max:8,name:'LRF kamış'};
const sil={type:'component',category:'silicone',name:'Ryuji Rock Worm 4 cm Kokulu Silikon Yem'};
const head={type:'component',category:'jighead',name:'1,5 g jighead',max:1.5};
assert.equal(F.pairs([rod,sil],'istavrit',x,sea).length,0,'jighead yoksa ağırlık bilinmez');
const p=F.pairs([rod,sil,head],'istavrit',x,sea);
assert.equal(p.length,1);assert.match(p[0].l.name,/jighead/);
assert.equal(F.pairs([rod,sil,head],'iskorpit',x,sea).length,1,'iskorpit artık silikonla eşleşir');
assert.equal(F.lureCategory({name:'Baby Worm + jighead',max:2.5}),'silicone');
assert.equal(F.lureCategory({category:'rig',name:'Yemli dip takımı'}),'baitrig');
assert.deepEqual(L.inBag([sil,head],'silicone'),[sil.name]);
const pick=L.pick('istavrit',{night:true},[sil,head]);
assert.equal(pick.main.cat,'silicone');assert.equal(pick.main.bag.length,1);assert.equal(pick.jighead,null);
assert.match(L.pick('eskina',{},[]).caution,/yasa/i);

// 4. Bölge ve sezon.
const kuleli={id:'kuleli',name:'Kuleli Sahili',region:'BOGAZ',regionLabel:'Boğaz (Anadolu)',fresh:false,bottom:'Kayalık, Kırma Taş & Derin Kanal',lat:41.07,lon:29.05};
const sile={id:'hp6_sile',name:'Şile kıyısı',region:'ANADOLU',regionLabel:'İstanbul Anadolu · Deniz',fresh:false,bottom:'Dip ve erişim doğrulanmadı',lat:41.17,lon:29.61};
const antalya={id:'tr99_3',name:'Antalya · Konyaaltı Plajı',region:'TR99_3',regionLabel:'Akdeniz · Antalya',fresh:false,bottom:'Doğrulanmadı',lat:36.86,lon:30.64};
const baraj={id:'gdw_1',name:'Sivas · Baraj #1',region:'GDW',regionLabel:'Sivas çevresi',fresh:true,gdw:1,bottom:'Bilinmiyor',lat:39.7,lon:37};
const dicle={id:'tr99_8',name:'Diyarbakır · Dicle · On Gözlü Köprü çevresi',region:'TR99_8',regionLabel:'Güneydoğu Anadolu · Diyarbakır',fresh:true,bottom:'Doğrulanmadı',lat:37.9,lon:40.2};
assert.equal(S.zone(kuleli),'bogaz');assert.equal(S.zone(sile),'karadeniz');assert.equal(S.zone(antalya),'akdeniz');
assert.equal(S.zone(baraj),'ic');assert.equal(S.zone(dicle),'gda');
assert.equal(S.month(kuleli,'istavrit',12),3);
assert.equal(S.month(kuleli,'palamut',6),0);
assert.equal(S.month(sile,'hamsi',1),3);
assert.equal(S.month(antalya,'mezgit',1),0);
assert.equal(S.month(baraj,'turna',1),2,'olası türde en fazla 2');
assert.equal(S.month(dicle,'turna',1),0,'GDA bölgesinde turna önerilmez');
assert(S.month(dicle,'yayin',7)>=3,'akarsuda yayın');
assert.equal(S.month({...baraj,regionLabel:'Erzurum çevresi'},'sazan',1),1,'Doğu kışında en fazla 1');

// 5. Tohum veri: keşif noktalarına tahmini kıyı tipi; seçilmiş mera korunur.
for(const s of [kuleli,sile,antalya,baraj,dicle])S.seed(s);
assert.equal(kuleli.bottom,'Kayalık, Kırma Taş & Derin Kanal');
assert.match(sile.bottom,/^Tahmini: .*taş.*; dip doğrulanmadı$/);
assert.match(antalya.bottom,/kumsal/);
assert.match(baraj.bottom,/Baraj gölü/);
assert.match(dicle.bottom,/Akarsu/);
assert(global.HP94.habitats(antalya).tags.includes('sand'));
const top=S.top(kuleli,12,3).map(r=>r.id);assert(top.includes('istavrit'),top.join());

// 6. Uygunluk: baraj artık "yalnız su tipi" diye boş dönmez; sezon dışı tür düşer.
const wx={wind:7,gust:13,rain:0,wave:.1,current:.7,trend:1,trend6:2,dir:180,time:'2026-07-15T20:00',sunrise:'2026-07-15T05:40',sunset:'2026-07-15T20:30'};
const c=F.conditions(wx,baraj).n,ctx={hist:[],note:{}};
const fit=global.HP995.fit(baraj,'sazan',wx,c,ctx);assert(fit.n!=null,'baraj sazan');assert(fit.why.some(w=>w.startsWith('Sezon')));
const c2=F.conditions(wx,kuleli).n;
assert(global.HP995.fit(kuleli,'istavrit',wx,c2,ctx).n>global.HP995.fit(kuleli,'mezgit',wx,c2,ctx).n,'temmuzda istavrit > mezgit');
// 7. GBIF kanıtı: 34 tür eşleşmiş; yalnız güçlendirir, takvimi düşürmez.
assert.equal(Object.keys(GB.species).length,34);
for(const [id] of fish)assert(Number.isInteger(GB.species[id]?.key),'GBIF anahtarı: '+id);
assert.equal(S.evidence(kuleli,'istavrit'),GB.species.istavrit.regions.marmara);
const egeKiyi={id:'x',name:'İzmir · Kordon',regionLabel:'Ege · İzmir',fresh:false};
assert(S.month(egeKiyi,'istavrit',12)>0,'GBIF kaydı olmasa da istavrit Ege takviminde kalır');
const egeGol={id:'y',name:'Manisa · Baraj #1',regionLabel:'Manisa çevresi',fresh:true,gdw:1};
if((GB.species.turna.regions.ege||0)>=2)assert(S.month(egeGol,'turna',1)>0,'GBIF kaydı turnayı Ege için olası yapar');
else assert.equal(S.month(egeGol,'turna',1),0);
// 8. "Bu hafta bölgende" özeti (community-week.js): sezon, gün özeti, kişisel kayıtlar.
const W=require(path.join(dir,'community-week.js'));
const sp=W.regionSpecies(S,kuleli,12);
assert(sp.level===3&&sp.ids.includes('istavrit'),'aralıkta Boğaz özetinde istavrit en iyi dönemde');
for(let m=1;m<=12;m++){const r=W.regionSpecies(S,kuleli,m);assert(r.ids.length<=4);for(const id of r.ids)assert.equal(S.month(kuleli,id,m),r.level,'özet yalnız en yüksek seviyedeki türleri gösterir')}
for(const id of ['eskina','minekop','kalkan'])for(let m=1;m<=12;m++)assert(!W.regionSpecies(S,kuleli,m).ids.includes(id),'yasal durumu belirsiz tür özette yok: '+id);
const hrs=[{time:'2026-12-18T10:00',n:80},{time:'2026-12-18T11:00',n:95,hazard:true},{time:'2026-12-19T06:00',n:60},{time:'2026-12-20T07:00',n:88},{time:'2026-12-17T07:00',n:99}];
const o=W.dayOutlook(hrs,'2026-12-18');
assert.equal(o.total,3,'geçmiş gün sayılmaz');assert.equal(o.good,2);assert.equal(o.best.date,'2026-12-20','tehlikeli saat en iyi gün sayılmaz');
assert.equal(W.dayName('2026-12-18','2026-12-18'),'bugün');assert.equal(W.dayName('2026-12-19','2026-12-18'),'yarın');assert.equal(W.dayName('2026-12-20','2026-12-18'),'Pazar');
assert.equal(W.dayOutlook([{time:'2026-12-18T10:00',n:40}],'2026-12-18').best,null,'uygun gün yoksa en iyi gün yok');
const now=Date.parse('2026-12-18T12:00:00Z'),zoneOf=id=>({a:'bogaz',b:'ege'})[id];
const mine=W.myWeek([{spotId:'a',at:now-864e5,count:2},{spotId:'a',at:now-2*864e5,count:0},{spotId:'b',at:now-864e5,count:1},{spotId:'a',at:now-9*864e5,count:1}],zoneOf,'bogaz',now);
assert.deepEqual(mine,{trips:2,wins:1},'yalnız aynı bölge ve son 7 gün');
assert.equal(W.SUFFIX[5]+W.SUFFIX[6]+W.SUFFIX[3],"'i'sı'ü");
// 9. Gizlilik/KVKK ve künye sayfası: bölümler var, uygulamadan bağlantı verilmiş, önbellekte.
const legal=fs.readFileSync(path.join(dir,'gizlilik.html'),'utf8');
for(const id of ['ozet','aydinlatma','haklar','kunye','sikayet'])assert(legal.includes('id="'+id+'"'),'gizlilik bölümü: '+id);
assert(/KVKK m\.11/.test(legal)&&/5651/.test(legal),'yasal dayanaklar yazılı');
assert(!/<script/i.test(legal),'gizlilik sayfası betik çalıştırmaz');
assert(fs.readFileSync(path.join(dir,'index.html'),'utf8').includes('href="gizlilik.html#kunye"'),'sayfa altında künye bağlantısı');
assert(fs.readFileSync(path.join(dir,'app-features.js'),'utf8').includes('gizlilik.html'),'Ayarlar\'da gizlilik bağlantısı');
assert(fs.readFileSync(path.join(dir,'public-social.js'),'utf8').includes('hp-legal-note'),'üye olma ekranında gizlilik bağlantısı');
assert(fs.readFileSync(path.join(dir,'sw.js'),'utf8').includes("'./gizlilik.html'"),'gizlilik sayfası önbellekte');
console.log('V10.1 öneri · 34 tür yem rehberi, 4 deniz + 7 tatlı su bölgesi, silikon/jighead çanta eşleşmesi, tohum zemin OK');
