/* Hobidaş Pusula V10.1 · Bölge-sezon takvimi ve mera başlangıç (tohum) verisi.
   Amaç: kullanıcı kaydı olmayan meralarda da makul bir öneri üretmek.
   Değerler kıyı amatör avcılığına ait genel saha bilgisidir (0 yok/çok nadir, 1 olası, 2 iyi, 3 en iyi dönem).
   Kullanıcı kayıtları biriktikçe suitability995 ve HPV10 düzeltmeleri bu tahminlerin önüne geçer.
   Tahmini zemin bilgisi meranın adından ve konumundan çıkarılır; "Tahmini" ön ekiyle gösterilir. */
(function(root){'use strict';
// Ocak→Aralık, 12 hane.
const SEA={
 marmara:{istavrit:'333211112333',levrek:'333211111233',cinekop:'211111112333',palamut:'000000013321',eskina:'000123332210',iskorpit:'332222222233',mirmir:'000123332100',karagoz:'332222222233',ispari:'111223332211',cupra:'111112222221',kefaldeniz:'222333222222',zargana:'111233321111',mezgit:'333211000123',barbun:'111122233221',tekir:'111122222221',kirlangic:'322111111123',trakonya:'000122332100',dil:'221111111122',kalkan:'000000000000',uskumru:'111221112221',kolyoz:'000012333210',sardalya:'000011221000',hamsi:'210000000012',minekop:'111111111111'},
 karadeniz:{istavrit:'222222233332',levrek:'333211111233',cinekop:'100000123321',palamut:'000000133210',eskina:'000012332100',iskorpit:'222222222222',mirmir:'000012221000',karagoz:'111111111111',ispari:'000012221000',cupra:'000000000000',kefaldeniz:'223333222222',zargana:'000123332100',mezgit:'333321000123',barbun:'000123332100',tekir:'000011111000',kirlangic:'211111111112',trakonya:'000012221000',dil:'000011111000',kalkan:'012100000000',uskumru:'000000011100',kolyoz:'000000122100',sardalya:'000000000000',hamsi:'332000000023',minekop:'000000000000'},
 ege:{istavrit:'332222222233',levrek:'333211111233',cinekop:'211111111233',palamut:'000000012221',eskina:'000122222100',iskorpit:'222222222222',mirmir:'111223333211',karagoz:'333222222233',ispari:'222233333222',cupra:'222222223332',kefaldeniz:'333333333333',zargana:'333221111233',mezgit:'111000000011',barbun:'111122233221',tekir:'111122222221',kirlangic:'211111111112',trakonya:'000123332100',dil:'221111111122',kalkan:'000000000000',uskumru:'111111111111',kolyoz:'111123333321',sardalya:'111122221111',hamsi:'000000000000',minekop:'111122222211'},
 akdeniz:{istavrit:'222222222222',levrek:'332111111123',cinekop:'321111111223',palamut:'000000001110',eskina:'000111111100',iskorpit:'222222222222',mirmir:'111223333211',karagoz:'333222222233',ispari:'222233333222',cupra:'222222223333',kefaldeniz:'333333333333',zargana:'333211111233',mezgit:'000000000000',barbun:'111122233221',tekir:'111122222221',kirlangic:'111111111111',trakonya:'000123332100',dil:'111111111111',kalkan:'000000000000',uskumru:'111111111111',kolyoz:'111123333321',sardalya:'111122221111',hamsi:'000000000000',minekop:'112222222211'}
};
SEA.bogaz=SEA.marmara;
const FRESH={sazan:'111233333221',turna:'332111112333',tatlilevrek:'111223333221',kefal:'112333333221',sudak:'221112222332',yayin:'000123333210',kizilkanat:'111233333211',kadife:'000123332100',capak:'111233332211',gumus:'111223332111'};
// Coğrafi bölgeye göre tatlı su türlerinin bulunma olasılığı (0 bilinmiyor/nadir, 1 olası, 2 yaygın).
const PRESENCE={
 marmara:{sazan:2,turna:1,tatlilevrek:1,kefal:2,sudak:1,yayin:1,kizilkanat:2,kadife:1,capak:2,gumus:2},
 ege:{sazan:2,turna:0,tatlilevrek:1,kefal:2,sudak:1,yayin:1,kizilkanat:2,kadife:1,capak:1,gumus:1},
 akdeniz:{sazan:2,turna:0,tatlilevrek:0,kefal:2,sudak:1,yayin:1,kizilkanat:1,kadife:1,capak:1,gumus:1},
 ic:{sazan:2,turna:1,tatlilevrek:1,kefal:2,sudak:2,yayin:1,kizilkanat:2,kadife:1,capak:2,gumus:2},
 karadeniz:{sazan:2,turna:1,tatlilevrek:1,kefal:2,sudak:1,yayin:2,kizilkanat:2,kadife:1,capak:2,gumus:1},
 dogu:{sazan:1,turna:0,tatlilevrek:0,kefal:2,sudak:1,yayin:1,kizilkanat:1,kadife:0,capak:1,gumus:0},
 gda:{sazan:2,turna:0,tatlilevrek:0,kefal:2,sudak:1,yayin:2,kizilkanat:1,kadife:0,capak:1,gumus:1}
};
const PROVINCES={
 marmara:'Edirne Kırklareli Tekirdağ İstanbul Kocaeli Sakarya Yalova Bursa Bilecik Balıkesir Çanakkale',
 ege:'İzmir Manisa Aydın Denizli Muğla Uşak Kütahya Afyonkarahisar',
 akdeniz:'Antalya Isparta Burdur Mersin Adana Osmaniye Hatay Kahramanmaraş',
 ic:'Ankara Konya Karaman Aksaray Niğde Nevşehir Kırşehir Kırıkkale Yozgat Kayseri Sivas Çankırı Eskişehir',
 karadeniz:'Düzce Bolu Zonguldak Bartın Karabük Kastamonu Sinop Samsun Amasya Tokat Çorum Ordu Giresun Trabzon Rize Artvin Gümüşhane Bayburt',
 dogu:'Erzurum Erzincan Kars Ardahan Ağrı Iğdır Van Muş Bitlis Bingöl Tunceli Elazığ Malatya Hakkari',
 gda:'Gaziantep Kilis Adıyaman Şanlıurfa Diyarbakır Mardin Batman Siirt Şırnak'
};
const provinceRegion=new Map();for(const [r,list] of Object.entries(PROVINCES))for(const p of list.split(' '))provinceRegion.set(p,r);
const GEO_NAMES={marmara:'Marmara',ege:'Ege',akdeniz:'Akdeniz',ic:'İç Anadolu',karadeniz:'Karadeniz',dogu:'Doğu Anadolu',gda:'Güneydoğu Anadolu',bogaz:'İstanbul Boğazı'};
const BLACK_SEA_IDS=['hp6_karasu','hp6_kocaali','hp6_karaburun','hp6_sile'];
const CAUTION={eskina:'Av yasağı olabilir; güncel tebliği kontrol et.',minekop:'Av yasağı olabilir; güncel tebliği kontrol et.',kalkan:'Dönem ve boy yasağı var.',trakonya:'Zehirli diken.',iskorpit:'Zehirli diken.'};
const lower=v=>String(v??'').toLocaleLowerCase('tr-TR');
function seaZone(s){
 const label=String(s?.regionLabel||'');
 if(BLACK_SEA_IDS.includes(s?.id)||label.startsWith('Karadeniz'))return 'karadeniz';
 if(label.startsWith('Ege'))return 'ege';
 if(label.startsWith('Akdeniz'))return 'akdeniz';
 if(s?.region==='BOGAZ')return 'bogaz';
 return 'marmara';
}
function geoRegion(s){
 const label=String(s?.regionLabel||'');
 const m=label.match(/^(.+?) çevresi$/);if(m&&provinceRegion.has(m[1]))return provinceRegion.get(m[1]);
 for(const part of label.split(/\s*·\s*/).reverse())if(provinceRegion.has(part))return provinceRegion.get(part);
 if(['TATLI','BURSA','SAKARYA','YALOVA','KOCAELI','TEKIRDAG','CANAKKALE','BALIKESIR'].includes(s?.region))return 'marmara';
 const lat=+s?.lat,lon=+s?.lon;
 if(!Number.isFinite(lat)||!Number.isFinite(lon))return 'ic';
 if(lon<30.5&&lat>39.8)return 'marmara';
 if(lon<30&&lat<=39.8)return 'ege';
 if(lat<37.6&&lon<36.5)return 'akdeniz';
 if(lat<38.3&&lon>=36.5)return 'gda';
 if(lat>40.6)return 'karadeniz';
 if(lon>38.5)return 'dogu';
 return 'ic';
}
function zone(s){return s?.fresh?geoRegion(s):seaZone(s)}
/* GBIF Türkiye kayıt sayısı (gbif-presence.js, backend/gbif_presence.py ile üretilir).
   Yalnız kanıt: kayıt varsa güçlendirir, kayıt yoksa hiçbir şeyi düşürmez. */
function evidence(s,id){
 const r=root.HP_GBIF?.species?.[id]?.regions;if(!r||!s)return null;
 const z=zone(s);return r[z==='bogaz'?'marmara':z]??0;
}
/* Ay uygunluğu: 0..3. Tatlı suda bölgesel bulunma olasılığı ile sınırlanır. */
function month(s,id,m){
 if(!s||!(m>=1&&m<=12))return 0;
 if(s.fresh){
  const cal=FRESH[id];if(!cal)return 0;
  const geo=geoRegion(s);let p=PRESENCE[geo]?.[id]??0;
  if(!p&&(root.HP_GBIF?.species?.[id]?.regions?.[geo]||0)>=2)p=1; // bölgede en az 2 GBIF kaydı → "olası"
  if(!p)return 0;
  let v=+cal[m-1];
  if(geo==='dogu'&&[12,1,2,3].includes(m))v=Math.min(v,1);
  if(/nehri|nehir|dicle|fırat|ırmak|çayı|akarsu/.test(lower(s.name))&&['kefal','yayin'].includes(id))v=Math.min(3,v+1);
  return p===1?Math.min(v,2):v;
 }
 const cal=SEA[seaZone(s)]?.[id];return cal?+cal[m-1]:0;
}
function present(s,id,m){return month(s,id,m||new Date().getMonth()+1)>0}
/* Merada bu ay öne çıkan türler (sezon + zemin uyumu). */
function top(s,m,n=3){
 if(!s)return [];
 const keys=s.fresh?Object.keys(FRESH):Object.keys(SEA.marmara);
 const tags=root.HP94?.habitats(s,{}).tags||[];
 return keys.map(id=>{
  const sea=month(s,id,m);if(!sea)return null;
  const rule=root.HP94?.RULES?.[id]?.[0]?.split(' ')||[];
  const hab=rule.filter(t=>tags.includes(t)).length;
  const bonus=Number(s.speciesBonus?.[id])||0;
  const common=s.fresh?(PRESENCE[geoRegion(s)]?.[id]||0)*3:0; // tatlı suda yaygın tür, "olası" türün önüne geçer
  return {id,season:sea,hab,score:sea*10+hab*4+common+Math.min(8,bonus*.4)-(CAUTION[id]?.includes('yasa')?6:0)};
 }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,n);
}
const LEVEL=['Sezon dışı','Olası','İyi dönem','En iyi dönem'];
/* Keşif noktalarına tahmini kıyı/zemin tipi. Kullanıcının saha notu her zaman önce gelir. */
function estimateBottom(s){
 const n=lower([s.name,s.zone95].join(' '));
 if(s.fresh){
  if(/nehri|nehir|dicle|fırat|ırmak|çayı|akarsu|köprü/.test(n))return 'Akarsu kıyısı, yavaş akarsu kenarları';
  if(/baraj/.test(n)||s.gdw)return 'Baraj gölü kıyısı';
  if(/göl/.test(n))return 'Göl kıyısı';
  return null;
 }
 const parts=[];
 if(s.region==='BOGAZ'&&!/haliç/.test(n))parts.push('Boğaz kanalı','taş tahkimat');
 if(/haliç/.test(n))parts.push('Haliç','rıhtım');
 if(/plaj|kumsal|kumu|sahil/.test(n))parts.push('kumsal');
 if(/fener|burun|burnu|kayalık|kaya/.test(n))parts.push('kayalık burun');
 if(/liman|iskele|mendirek|marina|barınak|rıhtım|kordon/.test(n))parts.push('liman / mendirek');
 if(/adası|burgazada|avşa/.test(n))parts.push('ada kıyısı','taş ve kum');
 if(/körfez/.test(n))parts.push('sığ körfez','kum ve çamur');
 if(!parts.length&&/kıyısı|kıyı referansı|yaklaşık bölge|seyir/.test(n))parts.push('karışık kıyı','taş ve kum');
 return parts.length?[...new Set(parts)].join(', '):null;
}
const UNKNOWN=/doğrulanmadı|bilinmiyor/i;
function seed(s){
 if(!s||s._seed||s.personal)return s;
 const z=zone(s);
 Object.defineProperty(s,'_seed',{value:{zone:z,name:GEO_NAMES[z]||z},enumerable:false,configurable:true});
 const curated=s.bottom&&!UNKNOWN.test(s.bottom);
 if(!curated){const est=estimateBottom(s);if(est){s.bottom='Tahmini: '+est+'; dip doğrulanmadı';s._seed.estimated=true}}
 return s;
}
function seedAll(){try{if(typeof SPOTS_DB!=='undefined')for(const s of SPOTS_DB)seed(s)}catch{}}
function hook(){seedAll()}
root.HPSeason=Object.freeze({SEA,FRESH,PRESENCE,CAUTION,LEVEL,GEO_NAMES,zone,evidence,seaZone,geoRegion,month,present,top,estimateBottom,seed,seedAll});
if(typeof module!=='undefined')module.exports=root.HPSeason;
if(typeof window!=='undefined'){hook();window.addEventListener('load',hook,{once:true})}
})(typeof globalThis!=='undefined'?globalThis:this);
