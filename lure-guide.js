/* Hobidaş Pusula V10.1 · Sahte yem ve takım rehberi.
   Kıyı avcılığında yaygın saha bilgisidir; av garantisi değildir.
   Çantada olmasa bile tür için doğru yem tipini, boyunu, ağırlığını ve rengini önerir.
   cat: çanta eşleşmesi için kategori (silicone, microjig, minnow, spoon, topwater, sabiki, baitrig, surfacebait). */
(function(root){'use strict';
const R=(cat,name,size,weight,how,when)=>({cat,name,size,weight,how,when});
const GUIDE={
 // ---- DENİZ ----
 istavrit:{rigs:[R('silicone','Kurt / çubuk silikon','1,5–2"','0,8–2 g jighead','Bırak, 3–5 sn batır, yavaş sar; arada kısa tırtıkla.','Akşam ve gece ışık altı'),R('microjig','Mikro jig','3–7 g','','Dibe bırak, kısa zıplatmalarla yukarı al.','Gündüz, akıntılı kıyı'),R('sabiki','Çapari','No 8–10','5–15 g kurşun','Sürü geçerken orta suda yavaşça salla.','Sürü varken')],tip:'Vuruş aldığın derinlikte kal; sürü dağılırsa derinliği değiştir.'},
 levrek:{rigs:[R('silicone','Shad (kuyruklu) silikon','7–12 cm','7–21 g jighead','Dibe değdir, yavaş ve düzenli sar; arada dur.','Sabah ve akşam alacası'),R('minnow','Minnow (maket)','9–12 cm','','Yavaş sar, 1–2 sn duraklat.','Dalgalı, köpüklü kıyı'),R('topwater','Su üstü pencil','9–12 cm','','Zigzag (walk the dog) aksiyonla yüzeyde gez.','Sakin sabah')],tip:'Fırtınadan sonraki bulanık, köpüklü suda kıyıya yakın arar.'},
 cinekop:{rigs:[R('microjig','Metal jig','15–40 g','','Uzağa at, orta suda hızlı sar ve zıplat.','Gündüz, akıntı hattı'),R('spoon','Kaşık','10–20 g','','Düzenli ve hızlı sar.','Sürü kıyıya yakınken'),R('minnow','Minnow','9–12 cm','','Hızlı sar, ani duraklat.','Alacakaranlık')],tip:'Dişlidir: kalın flor veya çelik lider kullan. Küçükleri sal.'},
 palamut:{rigs:[R('microjig','Metal jig','20–40 g','','Uzağa at, hızlı sar; arada sert çek.','Sabah erken'),R('spoon','Kaşık','15–25 g','','Hızlı ve düzenli sar.','Sürü yüzeyde kaynarken'),R('minnow','Ağır minnow','9–12 cm','','Hızlı sar.','Gündüz')],tip:'Kuşların daldığı yeri izle; sürü çok hızlı yer değiştirir.'},
 eskina:{rigs:[R('silicone','Kerevit / yaratık silikon','2–3"','5–10 g Texas rig','Taş aralarında dipte yavaşça sürükle, sık dur.','Gece, taşlık')],tip:'Taşa takılmamak için ofset iğneli Texas rig kullan.',caution:'Eşkina için av yasağı olabilir. Güncel tebliği kontrol et; şüphedeysen serbest bırak.'},
 iskorpit:{rigs:[R('silicone','Yaratık / kurt silikon','2"','3–7 g jighead','Dipte zıplat, taş kenarında beklet.','Her saat, özellikle gece')],tip:'Taş diplerinde pusuya yatar; yemi gözünün önünde tut.',caution:'Dikenleri zehirlidir; maşa ile tut.'},
 karagoz:{rigs:[R('silicone','Kokulu kurt / karides silikon','1,5–2"','1–3 g jighead','Kayalık kenarında yavaşça dibe bırak, hafif tırtıkla.','Gündüz ve akşam'),R('baitrig','Küçük iğneli dip takımı','No 10–12 iğne','','Midye, karides veya boru kurdu ile.','Bulanık suda')],tip:'Yemi çok yavaş oynat; karagöz temkinli ısırır.'},
 ispari:{rigs:[R('silicone','Kokulu kurt silikon','1,5"','0,8–2 g jighead','Dibe yakın yavaş sürükle.','Gündüz, sığ kıyı'),R('baitrig','Küçük dip takımı','No 12 iğne','','Boru kurdu ile.','Her saat')],tip:'Sığ, yosunlu taşlıklarda sürü halinde gezer.'},
 cupra:{rigs:[R('silicone','Karides / yengeç silikon','2–3"','3–7 g jighead','Dipte çok yavaş sürükle.','Sabah ve akşam'),R('baitrig','Dip takımı','No 4–6 iğne','','Yengeç veya midye ile.','Bulanık suda')],tip:'Midyelik ve taş–kum geçişlerini dene.'},
 mirmir:{rigs:[R('baitrig','Surf dip takımı','No 6–8 iğne','40–100 g kurşun','Boru kurdu veya kum kurdu ile dalga kırılma hattına at.','Sabah, dalgalı kumsal'),R('silicone','Kurt silikon (Carolina rig)','2"','5–10 g kayar kurşun','Kum dipte yavaşça sürükle.','Sakin kumsal')],tip:'Hafif dalgalı kumsalda daha aktif olur.'},
 kefaldeniz:{rigs:[R('baitrig','Şamandıralı ekmek takımı','No 8–10 iğne','','Hamur veya ekmekle yüzeyin hemen altında.','Gündüz, liman ve haliç')],tip:'Sahteye nadiren gelir; sabırlı ol ve az yemle.'},
 zargana:{rigs:[R('surfacebait','Şamandıralı ince takım','No 10 iğne','','Balık eti şeridiyle yüzeyde sürükle.','Gündüz'),R('spoon','İnce kaşık','3–7 g','','Yüzeye yakın hızlı sar.','Güneşli gün')],tip:'Ağzı kemikli; vuruşta acele etme.'},
 mezgit:{rigs:[R('baitrig','Derin dip takımı','No 4–6 iğne','40–80 g kurşun','Balık eti veya karidesle derine at.','Kış, akşam ve gece'),R('microjig','Mikro jig','10–20 g','','Dibe yakın yavaşça zıplat.','Derin kıyı')],tip:'Derin suya hızlı inen kıyıları seç.'},
 barbun:{rigs:[R('baitrig','Dip takımı','No 10–12 iğne','30–60 g kurşun','Boru kurdu ile kum–çamur dipte.','Sabah'),R('silicone','Kurt silikon (Carolina)','1,5–2"','5–10 g','Dipte çok yavaş sürükle.','Sakin su')],tip:'Kumlu–çamurlu dipte gezer; yemi dipte tut.'},
 tekir:{rigs:[R('baitrig','Dip takımı','No 10–12 iğne','30–60 g','Boru kurdu ile taşlı–kumlu dipte.','Sabah'),R('silicone','Kurt silikon','1,5"','3–7 g','Dipte sürükle.','Gündüz')],tip:'Barbuna benzer; taşlı dipleri sever.'},
 kirlangic:{rigs:[R('baitrig','Dip takımı','No 4–6 iğne','40–80 g','Balık eti veya karides ile.','Kış'),R('silicone','Shad silikon','2–3"','7–14 g jighead','Kum dipte zıplat.','Gündüz')],tip:'Kum ve çamur dipte, dibe yakın av.'},
 trakonya:{rigs:[R('silicone','Shad silikon','2–3"','5–10 g jighead','Kum dipte kısa zıplatmalarla.','Yaz, gündüz')],tip:'Kumda gömülü pusu kurar.',caution:'Sırt dikenleri zehirlidir; elle tutma, maşa kullan.'},
 dil:{rigs:[R('baitrig','Dip takımı','No 8–10 iğne','40–80 g','Kum kurdu ile gece kumsalda.','Gece')],tip:'Sakin, kumlu koylarda gece beslenir.'},
 kalkan:{rigs:[R('baitrig','Dip takımı','No 1–2/0 iğne','60–120 g','Canlı yem veya balık eti ile kumda bekle.','İlkbahar'),R('silicone','Büyük shad','3–4"','14–28 g jighead','Kum dipte çok yavaş sürükle.','Sakin su')],tip:'Kıyıdan nadir yakalanır.',caution:'Kalkanda dönem ve boy yasağı var. Güncel tebliği kontrol et.'},
 uskumru:{rigs:[R('sabiki','Çapari','No 6–8','10–20 g','Orta suda yukarı aşağı salla.','Sürü geçerken'),R('microjig','Mikro jig','5–15 g','','Orta suda hızlı zıplat.','Gündüz')],tip:'Sürü balığı; gelince hızlı davran.'},
 kolyoz:{rigs:[R('microjig','Mikro jig','7–20 g','','Orta suda hızlı sar ve zıplat.','Sabah ve akşam'),R('sabiki','Çapari','No 6–8','10–20 g','Orta suda salla.','Sürü varken')],tip:'Yaz sonu ve sonbaharda kıyıya yaklaşır.'},
 sardalya:{rigs:[R('sabiki','İnce çapari','No 10–12','5–10 g','Işık altında yavaşça salla.','Gece ışık altı')],tip:'Çok küçük iğne kullan.'},
 hamsi:{rigs:[R('sabiki','İnce çapari','No 12–14','5–10 g','Liman ışığında yavaşça salla.','Kış, gece ışık altı')],tip:'Karadeniz limanlarında kışın ışık altına gelir.'},
 minekop:{rigs:[R('silicone','Karides silikon','3"','5–10 g jighead','Kum–taş geçişinde dipte yavaş sürükle.','Akşam'),R('baitrig','Dip takımı','No 2–4 iğne','40–80 g','Karides veya yengeçle.','Bulanık suda')],tip:'Dalga sonrası bulanık suda kıyıya yaklaşır.',caution:'Minekop için av yasağı olabilir. Güncel tebliği kontrol et.'},
 // ---- TATLI SU ----
 sazan:{rigs:[R('baitrig','Method feeder / dip takımı','No 6–10 iğne','30–60 g feeder','Mısır, boilie veya hamurla; yemlemeyle aynı noktaya at.','Sabah erken ve akşam')],tip:'Aynı noktayı düzenli yemle; sessiz ol.'},
 turna:{rigs:[R('minnow','Minnow (maket)','9–14 cm','','Bitki kenarlarında yavaş sar, duraklat.','Sabah, bulutlu gün'),R('spoon','Dönen kaşık','10–20 g','','Düzenli sar.','Gündüz'),R('silicone','Shad silikon','10–15 cm','10–20 g jighead','Bitki kenarında zıplat.','Soğuk su')],tip:'Dişlidir: çelik veya kalın flor lider şart.'},
 tatlilevrek:{rigs:[R('silicone','Kurt / shad silikon','5–7 cm','3–7 g jighead','Dibe yakın küçük zıplatmalar.','Gündüz'),R('spoon','Küçük dönen kaşık','3–7 g','','Yavaş sar.','Sabah'),R('minnow','Küçük minnow','5–7 cm','','Yavaş sar, duraklat.','Akşam')],tip:'Sürü halinde gezer; bir vuruşta aynı yeri tekrar dene.'},
 kefal:{rigs:[R('spoon','Küçük dönen kaşık','2–5 g','','Akıntıya çapraz at, akıntıyla sar.','Gündüz'),R('minnow','Mini minnow','4–5 cm','','Akıntı kenarında yavaş sar.','Sabah ve akşam'),R('silicone','Mini silikon','1,5–2"','1–3 g jighead','Taş arkalarında sürükle.','Gündüz')],tip:'Akıntının yavaşladığı taş arkalarını dene.'},
 sudak:{rigs:[R('silicone','Shad silikon','7–10 cm','7–14 g jighead','Dibe değdir, kısa zıplatmalarla getir.','Akşam ve gece'),R('minnow','İnce minnow','9–11 cm','','Çok yavaş sar.','Gece')],tip:'Dibe yakın durur; bulanık ve loş suda aktiftir.'},
 yayin:{rigs:[R('silicone','Büyük shad silikon','15–20 cm','20–40 g jighead','Derin çukurlarda dipte yavaşça zıplat.','Yaz gecesi'),R('baitrig','Dip takımı','2/0–6/0 iğne','60–120 g','Sülük veya balık eti ile.','Gece')],tip:'Güçlü balık: kalın misina ve sağlam fren.'},
 kizilkanat:{rigs:[R('baitrig','Şamandıralı ince takım','No 14–16 iğne','','Ekmek veya kurtçukla.','Gündüz')],tip:'Bitkili sığ kıyılarda yüzeye yakın gezer.'},
 kadife:{rigs:[R('baitrig','Şamandıralı dip takımı','No 10–12 iğne','','Solucanla bitki kenarında.','Sabah erken')],tip:'Sakin, bitkili, çamurlu kıyıları sever.'},
 capak:{rigs:[R('baitrig','Feeder dip takımı','No 12–14 iğne','20–40 g','Mısır veya kurtçukla.','Akşam')],tip:'Sürü halinde beslenir; yemleme işe yarar.'},
 gumus:{rigs:[R('sabiki','Mini çapari','No 14–16','2–5 g','Kıyıya yakın yavaşça salla.','Gündüz')],tip:'Çok küçük iğne kullan.'}
};
const norm=v=>String(v??'').toLocaleLowerCase('tr-TR');
/* Renk: berrak suda doğal, bulanıkta parlak, gecede koyu siluet veya fosforlu. */
function color(ctx={}){
 if(ctx.night)return 'Koyu siluet (siyah, mor) veya fosforlu (glow)';
 if(ctx.murky)return 'Parlak renk (chartreuse, pembe, turuncu)';
 if(ctx.twilight)return 'Alacada beyaz veya parlak; hava karardıkça koyu siluet';
 if(ctx.clear)return 'Doğal ve şeffaf tonlar (gümüş, yeşil, kahve)';
 return 'Doğal tonlar; vuruş yoksa parlak renge geç';
}
/* Hava modelinden su ve ışık durumu tahmini (bulanıklık doğrudan ölçülmez). */
// Gün doğumu/batımı verisi yoksa Türkiye için kaba tahmin (ay bazlı karanlık saatleri).
function roughPhase(time){
 const h=Number(String(time||'').slice(11,13)),m=Number(String(time||'').slice(5,7));
 if(!Number.isFinite(h)||!(m>=1&&m<=12))return null;
 // Türkiye UTC+3: karanlığın başladığı ve bittiği saatler (İstanbul'a göre kaba değer).
 const dark=[[18,8],[19,8],[20,7],[21,6],[21,6],[22,5],[21,6],[21,6],[20,7],[19,7],[18,8],[18,8]][m-1];
 return h>=dark[0]||h<dark[1]?'night':'day';
}
function context(x,s,phase){
 phase=phase||roughPhase(x?.time);
 const night=phase==='night',twilight=phase==='twilight',wave=Number.isFinite(x?.wave)?x.wave:null,rain=Number.isFinite(x?.rain)?x.rain:null;
 const murky=(!s?.fresh&&wave!=null&&wave>=.8)||(rain!=null&&rain>=60);
 const clear=!murky&&(s?.fresh?rain!=null&&rain<20:wave!=null&&wave<.3);
 return {night,twilight,murky,clear:clear&&!twilight};
}
/* Çanta ile eşleştirme: sahte yem (lure) ve silikon/jighead (component) kayıtları. */
function category(g){
 const t=norm([g?.name,g?.category,g?.spec,g?.details?.components].filter(Boolean).join(' '));
 if(g?.category==='silicone'||/silikon|silicone|worm|shad|grub|creature|kerevit|craw/.test(t))return 'silicone';
 if(g?.category==='jighead'||/jig ?head/.test(t))return 'jighead';
 if(g?.category&&!['rig','component','lure'].includes(g.category))return g.category;
 if(/micro.?jig|metal.?jig|mikro.?jig/.test(t))return 'microjig';
 if(/minnow|maket|dalarlı/.test(t))return 'minnow';
 if(/pencil|popper|topwater|su üstü/.test(t))return 'topwater';
 if(/kaşık|spoon|spinner/.test(t))return 'spoon';
 if(/çapari|sabiki/.test(t))return 'sabiki';
 if(/yüzey.*yemli|şamandıralı.*yemli/.test(t))return 'surfacebait';
 if(/yemli|feeder|dip takımı|dip oltası|sazan takımı/.test(t))return 'baitrig';
 return 'unknown';
}
function inBag(gear,cat){
 return (Array.isArray(gear)?gear:[]).filter(g=>g&&g.qty!==0&&['lure','component','terminal'].includes(g.type)&&category(g)===cat).map(g=>g.name).filter(Boolean);
}
function pick(id,ctx={},gear=[]){
 const g=GUIDE[id];if(!g)return null;
 const rigs=g.rigs.map(r=>({...r,bag:inBag(gear,r.cat)}));
 // Önce rehberin sırası; aynı öncelikte çantada olan öne geçmez, sadece işaretlenir.
 const main=rigs.find(r=>!ctx.night||!/^Gündüz/.test(r.when))||rigs[0];
 return {main,alt:rigs.filter(r=>r!==main),tip:g.tip,caution:g.caution||null,color:['silicone','microjig','minnow','topwater','spoon'].includes(main.cat)?color(ctx):null,jighead:main.cat==='silicone'&&!inBag(gear,'jighead').length?'Çantanda jighead görünmüyor':null};
}
function line(r){return [r.name,r.size,r.weight].filter(Boolean).join(' · ')}
root.HPLure=Object.freeze({GUIDE,pick,color,context,roughPhase,category,inBag,line});
if(typeof module!=='undefined')module.exports=root.HPLure;
})(typeof globalThis!=='undefined'?globalThis:this);
