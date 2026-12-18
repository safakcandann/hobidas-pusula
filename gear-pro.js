'use strict';
const HP_GC={rod:['Kamış','rod','lrf-olta-kamislari'],reel:['Makine','reel','lrf-olta-makineleri'],braid:['Örgü ip / PE','line','lrf-orgu-ipler'],leader:['Fluorocarbon lider','line','lrf-lider-misina'],mono:['Naylon / ester misina','line','misinalar'],jighead:['Jighead','terminal','jighead'],silicone:['Silikon gövde','component','silikon-lrf-yemleri'],microjig:['Micro jig / metal jig','lure','micro-jig-lrf-yemleri'],minnow:['Dalarlı maket','lure','dalarli-lrf-yemleri'],topwater:['Su üstü maket','lure','su-ustu-lrf-yemleri'],spoon:['Kaşık / vibrasyon','lure','lrf-maket-yemleri'],rig:['Hazır / birleşik takım','lure','hazir-olta-takimlari'],snap:['Snap / klips / fırdöndü','terminal','klipsler'],hook:['İğne / assist','terminal','igne-ve-jighead'],ring:['Solid / split halka','terminal','ekipmanlar'],weight:['Kurşun / ağırlık','terminal','ekipmanlar'],accessory:['Aksesuar','accessory','ekipmanlar'],other:['Diğer / eski kayıt','other','']};
const hp56cat=g=>HP_GC[g.category]?g.category:(({rod:'rod',reel:'reel',line:'mono',lure:'rig',terminal:'hook',component:'silicone',accessory:'accessory'})[g.type]||'other');
const hp56norm=s=>String(s??'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const shoreAccessories = [
 ['Kafa lambası','Gece takım bağlarken ellerin serbest kalır.'],
 ['PE makası','Örgü ipi düğüme yakın kesmek için.'],
 ['Uzun burunlu pense','İğne ve halkalarla çalışmak için.'],
 ['Halka pensesi','Sahtenin halkasını ve iğnesini değiştirmek için.'],
 ['Katlanır kepçe','Balığı kıyıya alırken kullanılır.'],
 ['Balık ölçüm matı','Av kaydına boy ölçüsü eklemek için.'],
 ['Su geçirmez telefon kılıfı','Telefonu su sıçramalarından korumak için.'],
 ['Sahte kutusu','Jig ve maketleri ayrı gözlerde taşımak için.'],
 ['Lider sarma makarası','Önceden bağladığın liderleri düzenli tutar.'],
 ['İğne koruyucu','Üçlü iğnelerin çantaya takılmasını önler.'],
 ['Kamış bandı','Taşırken kamış parçalarını bir arada tutar.'],
 ['Atık misina kutusu','Kesilen ipleri kıyıda bırakmadan toplamak için.']
];
const shopProducts=[
 {
  "brand": "Okuma",
  "model": "Ceymar FD CXT-10",
  "category": "reel",
  "spec": "CXT-10",
  "source": "https://www.cengizbalikcilik.com.tr/urun/okuma-ceymar-fd-cxt-10-olta-makinesi"
 },
 {
  "brand": "Caperlan",
  "model": "Natori SHD 75 / GRB 80 RTC",
  "category": "rig",
  "spec": "3,5 g · 7,5 / 8 cm",
  "source": "https://www.decathlon.com.tr/p/silikon-sahte-balik-seti-balikcilik-3-5-g-7-5-8-cm-natori-shd-75-grb-80-rtc/338829/c4c263c27m8737472",
  "max": 3.5
 },
 {
  "brand": "Eurofish",
  "model": "Aluminum Pense",
  "category": "accessory",
  "spec": "Balıkçı pensesi",
  "source": "https://www.spotbalik.com.tr/urun/eurofish-aluminum-pense"
 },
 {
  "brand": "Okuma",
  "model": "Long Nose 7",
  "category": "accessory",
  "spec": "Uzun burunlu pense",
  "source": "https://www.spotbalik.com.tr/urun/okuma-long-nose-7-pense"
 },
 {
  "brand": "Fujin",
  "model": "Jig-X Trio 5 g",
  "category": "microjig",
  "spec": "5 g · Üçlü set",
  "source": "https://www.oltasepeti.com.tr/fujin-jig-x-trio-3lu-micro-jig-5gr",
  "max": 5
 },
 {
  "brand": "Xesta",
  "model": "Micro Bee RGDZL",
  "category": "microjig",
  "spec": "5 g",
  "source": "https://www.oltasepeti.com.tr/xesta-micro-bee-jig-yem-5g-rgdzl",
  "max": 5
 },
 {
  "brand": "Anchor",
  "model": "Special LRF 2,5 g",
  "category": "jighead",
  "spec": "2,5 g",
  "source": "https://www.oltamuhendisi.com/urun/anchor-special-lrf-jighead-2-5-gr",
  "max": 2.5
 },
 {
  "brand": "Fujin",
  "model": "Power Shockhead #8",
  "category": "jighead",
  "spec": "2,5 g · Mafsallı · #8",
  "source": "https://www.oltamuhendisi.com/urun/fujin-power-shockhead-8-hareketli-mafsalli-jighead-2-5-gr",
  "max": 2.5
 },
 {
  "brand": "Remixon",
  "model": "LND-15",
  "category": "accessory",
  "spec": "Katlanır kepçe · Teleskopik sap",
  "source": "https://www.oltamuhendisi.com/urun/remixon-lnd-15-misina-torlu-kepce"
 },
 {
  "brand": "Fujin",
  "model": "Baby FRY 2,7 cm",
  "category": "silicone",
  "spec": "2.7 cm · LRF silikon",
  "source": "https://www.avmarketi.com/urun/fujin-baby-fry-2-7cm-lrf-silikon-yem"
 },
 {
  "brand": "Fujin",
  "model": "UFO Micro Jig 3 g",
  "category": "microjig",
  "spec": "3 g",
  "source": "https://www.avmarketi.com/urun/fujin-ufo-micro-jig-3gr",
  "max": 3
 },
 {
  "brand": "Fujin",
  "model": "Shrimper 75",
  "category": "rig",
  "spec": "75 mm · 8,5 g",
  "source": "https://www.avmarketi.com/urun/fujin-shrimper-75mm-8-5gr-silikon-karides",
  "max": 8.5
 }
];
const hp56list=[...shopProducts,...shoreAccessories.map(([model,spec])=>({category:"accessory",brand:"",model,spec})),...HP_OM_CATALOG.filter(p=>!shopProducts.some(s=>s.source===p.source)),...HP_CATALOG.map(x=>{const t=hp56norm([x.model,x.spec].join(' '));let category=hp56cat(x);if(x.type==='line'&&/braid|orgu|[48] kat/.test(t))category='braid';if(x.type==='lure'){if(/silikon|soft plastic/.test(t))category='silicone';else if(/metal jig|micro jig/.test(t))category='microjig';else if(/minnow/.test(t))category='minnow';}return {...x,category};})];
const hp81Families=[{"category": "reel", "brand": "Shimano", "model": "Cardiff XR", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/list.html?fs=&page=2&pcat1=cg1SHIFEuReel&pcat2=cg2SHIFEuReelSpinning&pcat3=cg3SHIFEuReelSpinningFrontDrag&pcat4=&price_max=&price_min=&series="}, {"category": "reel", "brand": "Shimano", "model": "Vanford FA", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/list.html?fs=&page=2&pcat1=cg1SHIFEuReel&pcat2=cg2SHIFEuReelSpinning&pcat3=cg3SHIFEuReelSpinningFrontDrag&pcat4=&price_max=&price_min=&series="}, {"category": "reel", "brand": "Shimano", "model": "Stradic FM", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/list.html?fs=&page=2&pcat1=cg1SHIFEuReel&pcat2=cg2SHIFEuReelSpinning&pcat3=cg3SHIFEuReelSpinningFrontDrag&pcat4=&price_max=&price_min=&series="}, {"category": "reel", "brand": "Shimano", "model": "Sahara FJ", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/list.html?fs=&page=2&pcat1=cg1SHIFEuReel&pcat2=cg2SHIFEuReelSpinning&pcat3=cg3SHIFEuReelSpinningFrontDrag&pcat4=&price_max=&price_min=&series="}, {"category": "reel", "brand": "Shimano", "model": "Sedona FJ", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/list.html?fs=&page=2&pcat1=cg1SHIFEuReel&pcat2=cg2SHIFEuReelSpinning&pcat3=cg3SHIFEuReelSpinningFrontDrag&pcat4=&price_max=&price_min=&series="}, {"category": "reel", "brand": "Shimano", "model": "Sienna FG", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/list.html?fs=&page=2&pcat1=cg1SHIFEuReel&pcat2=cg2SHIFEuReelSpinning&pcat3=cg3SHIFEuReelSpinningFrontDrag&pcat4=&price_max=&price_min=&series="}, {"category": "reel", "brand": "Shimano", "model": "Miravel FA", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/list.html?fs=&page=2&pcat1=cg1SHIFEuReel&pcat2=cg2SHIFEuReelSpinning&pcat3=cg3SHIFEuReelSpinningFrontDrag&pcat4=&price_max=&price_min=&series="}, {"category": "reel", "brand": "Shimano", "model": "Ultegra FD", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/list.html?fs=&page=2&pcat1=cg1SHIFEuReel&pcat2=cg2SHIFEuReelSpinning&pcat3=cg3SHIFEuReelSpinningFrontDrag&pcat4=&price_max=&price_min=&series="}, {"category": "reel", "brand": "Shimano", "model": "Nasci FD", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/list.html?fs=&page=2&pcat1=cg1SHIFEuReel&pcat2=cg2SHIFEuReelSpinning&pcat3=cg3SHIFEuReelSpinningFrontDrag&pcat4=&price_max=&price_min=&series="}, {"category": "reel", "brand": "Daiwa", "model": "20 Crossfire LT", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://www.daiwa.com/scandinavia/service/schematics"}, {"category": "reel", "brand": "Daiwa", "model": "20 Exceler LT", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://www.daiwa.com/scandinavia/service/schematics"}, {"category": "reel", "brand": "Daiwa", "model": "20 Fuego LT", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://www.daiwa.com/scandinavia/service/schematics"}, {"category": "reel", "brand": "Daiwa", "model": "23 Legalis LT", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://www.daiwa.com/scandinavia/service/schematics"}, {"category": "reel", "brand": "Daiwa", "model": "23 Revros LT", "spec": "Model ailesi · makine boyunu ve özelliklerini ürün etiketinden gir", "source": "https://www.daiwa.com/scandinavia/service/schematics"}, {"category": "rod", "brand": "Shimano", "model": "Catana FX Spinning", "spec": "Model ailesi · boy ve atar aralığını ürün etiketinden gir", "source": "https://fish.shimano.com/tr-TR/product/rods/freshwaterpredator/versatilespinning/p-catana-fx-spinning.html"}];
for(const r of hp81Families)if(!hp56list.some(x=>hp56norm(x.brand)===hp56norm(r.brand)&&hp56norm(x.model)===hp56norm(r.model)))hp56list.push(r);
let hp56edit=-1,hp56filter='all',hp56brand='',hp56selected=null;
const hp56field=(id,label,placeholder='',type='text')=>`<label for="${id}">${label}</label><input id="${id}" type="${type}" ${type==='number'?'min="0" step="any"':'maxlength="150"'} placeholder="${esc(placeholder)}">`;
const hp56schema={rod:[['length','Boy (cm)','','number'],['action','Aksiyon','Fast / Regular'],['power','Güç','UL / L / ML'],['sections','Parça sayısı','','number']],reel:[['size','Makine boyu','1000 / 2500'],['ratio','Devir oranı','5.2:1'],['drag','Kaloma (kg)','','number'],['capacity','Misina kapasitesi','PE / m']],braid:[['pe','PE numarası','0.4'],['diameter','Çap (mm)','','number'],['strands','Kat sayısı','','number'],['strength','Çeker (lb)','','number'],['meters','Uzunluk (m)','','number']],leader:[['diameter','Çap (mm)','','number'],['strength','Çeker (lb)','','number'],['meters','Uzunluk (m)','','number'],['material','Malzeme','%100 FC']],mono:[['diameter','Çap (mm)','','number'],['strength','Çeker (lb)','','number'],['meters','Uzunluk (m)','','number'],['material','Malzeme','Naylon / ester']],jighead:[['weight','Jighead ağırlığı (g)','','number'],['hook','İğne numarası','#8 / #6'],['shape','Kafa şekli','Yuvarlak / dart / mafsallı']],silicone:[['length','Boy (cm)','','number'],['weight','Silikonun kendi ağırlığı (g)','','number'],['shape','Gövde tipi','Worm / shad / karides'],['scent','Koku / UV / glow','Kokulu / UV']],snap:[['size','Boy / numara','00 / 0 / 1'],['strength','Çeker (lb)','','number']],hook:[['size','İğne numarası','#8'],['shape','İğne tipi','Single / treble / assist']],ring:[['size','Boy / numara',''],['strength','Çeker (lb)','','number']],weight:[['weight','Ağırlık (g)','','number']],rig:[['components','Bileşenler','Jighead + silikon'],['length','Boy (cm)','','number']],accessory:[['detail','Özellik','']],other:[['detail','Özellik','']]};
for(const c of ['microjig','minnow','topwater','spoon']) hp56schema[c]=[['length','Boy (cm)','','number'],['buoyancy','Yüzme / batma','Floating / sinking / suspending'],['depth','Dalış aralığı (m)',''],['hook','İğne / assist','']];
function hp56options(value){return Object.entries(HP_GC).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${v[0]}</option>`).join('')}
function hp56form(cat='rod',g=null){const fields=hp56schema[cat]||[];const type=HP_GC[cat][1];$('hp56fields').innerHTML=`<div class="v4grid">${type==='rod'?hp56field('gMin','Alt atar (g)','','number')+hp56field('gMax','Üst atar (g)','','number'):type==='lure'?hp56field('gMax','Toplam atış ağırlığı (g)','','number'):''}${fields.map(([k,l,h,t])=>hp56field('hp56_'+k,l,h,t)).join('')}${hp56field('hp56color','Renk / renk kodu','')}${hp56field('hp56qty','Adet','','number')}</div>`;$('hp56qty').min=1;$('hp56qty').step=1;$('hp56qty').value=g?.qty??1;for(const [k] of fields) $('hp56_'+k).value=g?.details?.[k]??'';for(const id of ['gMin','gMax'])if($(id))$(id).value=g?.[id==='gMin'?'min':'max']??'';$('hp56color').value=g?.color??'';}
function hp56change(){hp56selected=null;$('gName').value='';$('gSpecs').value='';$('gNote').value='';$('hp56source').textContent='';hp56brand='';hp56form($('gType').value);hp56search()}
function hp56search(){const c=$('gType').value,q=hp56norm(($('hpGearQuery')||$('gName')).value).split(/\s+/).filter(Boolean);const all=hp56list.filter(x=>x.category===c);const brands=[...new Set(all.map(x=>x.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));$('hp56brand').innerHTML='<option value="">Tüm markalar</option>'+brands.map(b=>`<option value="${esc(b)}" ${b===hp56brand?'selected':''}>${esc(b)}</option>`).join('');const matches=all.filter(x=>(!hp56brand||hp56norm(x.brand)===hp56norm(hp56brand))&&q.every(t=>hp56norm([x.brand,x.model,x.variant,x.spec].join(' ')).includes(t)));$('hp56count').textContent=`${matches.length} katalog kaydı${matches.length>50?' · ilk 50 gösteriliyor':''}`;const box=$('hpGearResults');box.replaceChildren();for(const x of matches.slice(0,50)){const b=document.createElement('button');b.type='button';b.className='hpGearOption';const strong=document.createElement('strong');strong.textContent=[x.brand,x.model,x.variant].filter(Boolean).join(' ');const small=document.createElement('small');small.textContent=x.spec||'Varyantı kendin gir';b.append(strong,small);b.onclick=()=>{hp56selected=x;$('gName').value=strong.textContent;$('gSpecs').value=x.spec||'';if($('gMin'))$('gMin').value=x.min??'';if($('gMax'))$('gMax').value=x.max??'';const cm=x.spec?.match(/([\d.]+) cm/i),mm=x.spec?.match(/([\d.]+) mm/i),meters=x.spec?.match(/([\d.]+) m\b/i),strand=x.spec?.match(/([48])x/i),hook=x.spec?.match(/#\d+/);if($('hp56_length')&&cm)$('hp56_length').value=cm[1];if($('hp56_length')&&mm&&!cm)$('hp56_length').value=Number(mm[1])/10;if($('hp56_meters')&&meters)$('hp56_meters').value=meters[1];if($('hp56_strands')&&strand)$('hp56_strands').value=strand[1];if($('hp56_hook')&&hook)$('hp56_hook').value=hook[0];if($('hp56_weight')&&c==='jighead'&&x.max)$('hp56_weight').value=x.max;const a=document.createElement('a');a.href=x.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Kaynağı aç';$('hp56source').replaceChildren(...(x.source?[a]:[]));box.replaceChildren();$('hp56count').textContent='Seçildi · adet ve özellikleri düzenleyebilirsin.';document.dispatchEvent(new CustomEvent('hp-gear-selected')); };box.append(b)}if(!matches.length)box.textContent='Kayıt yok. Marka ve modeli yazarak manuel ekleyebilirsin.';}
function hp56save(e){e.preventDefault();const c=$('gType').value,type=HP_GC[c][1],num=id=>$(id)?.value!==undefined&&$(id).value!==''?Number($(id).value):null,min=num('gMin'),max=num('gMax'),qty=num('hp56qty');if(type==='rod'&&(min!==null||max!==null)&&(!Number.isFinite(min)||!Number.isFinite(max)||min<0||max<=0||max<min))return alert('Atar aralığının ikisini de geçerli gir veya ikisini de boş bırak.');if(type==='lure'&&max!==null&&max<=0)return alert('Toplam ağırlık pozitif olmalı.');if(!Number.isInteger(qty)||qty<1)return alert('Adet pozitif tam sayı olmalı.');const details=Object.fromEntries((hp56schema[c]||[]).map(([k])=>[k,$('hp56_'+k).value.trim()]));const g={...(hp56edit>=0?gear[hp56edit]:{}),type,category:c,name:$('gName').value.trim(),min,max,qty,details,color:$('hp56color').value.trim(),specs:$('gSpecs').value.trim(),note:$('gNote').value.trim(),source:hp56selected?.source||(hp56edit>=0?gear[hp56edit].source:'')||''};if(!g.name)return;const a=[...gear];if(hp56edit>=0)a[hp56edit]=g;else {const same=a.findIndex(x=>x.category===g.category&&hp56norm(x.name)===hp56norm(g.name)&&x.min===g.min&&x.max===g.max&&x.color===g.color&&x.specs===g.specs&&x.note===g.note&&JSON.stringify(x.details||{})===JSON.stringify(g.details));if(same>=0)a[same]={...a[same],qty:(Number(a[same].qty)||1)+g.qty};else a.push(g);}if(write('gear',a)){gear=a;hp56edit=-1;renderGear()}}
function hp56editItem(i){hp56edit=i;renderGear();$('gName').focus()}
function hp56inventory(){const box=$('hp56inventory');if(!box)return;const a=gear.map((g,i)=>({g,i})).filter(({g})=>(hp56filter==='all'||hp56cat(g)===hp56filter)&&(!window.hpGearInventoryMatch||window.hpGearInventoryMatch(g)));box.innerHTML=a.map(({g,i})=>`<div class="hp56-item"><small>${esc(HP_GC[hp56cat(g)]?.[0]||'Diğer')} · ${g.qty??1} adet</small><b>${esc(g.name)}</b><span>${esc([g.type==='rod'?fmt(g.min)+'–'+fmt(g.max,' g'):g.type==='lure'?fmt(g.max,' g'):'',g.color,g.specs,...Object.entries(g.details||{}).filter(([,v])=>v).map(([k,v])=>(hp56schema[hp56cat(g)]||[]).find(a=>a[0]===k)?.[1]+': '+v),g.note].filter(Boolean).join(' · '))}</span><div class="v4row"><button class="v4btn" onclick="hp56editItem(${i})">Düzenle</button><button class="v4btn" onclick="if(confirm('Bu ekipman silinsin mi?'))deleteGear(${i})">Sil</button></div></div>`).join('')||'<p class="v4muted">Henüz burada ekipman yok. Ekipman ekle bölümünden çantana kaydedebilirsin.</p>';}
function hp56rig(){const j=gear.map((g,i)=>({g,i})).filter(({g})=>hp56cat(g)==='jighead'),s=gear.map((g,i)=>({g,i})).filter(({g})=>hp56cat(g)==='silicone');if(!j.length||!s.length)return '<p class="v4muted">Jighead ve silikon kaydettikten sonra birleşik takım oluşturabilirsin.</p>';return `<div class="v4grid"><div><label>Jighead</label><select id="hp56j">${j.map(({g,i})=>`<option value="${i}">${esc(g.name)}</option>`).join('')}</select></div><div><label>Silikon</label><select id="hp56s">${s.map(({g,i})=>`<option value="${i}">${esc(g.name)}</option>`).join('')}</select></div></div><button class="v4btn primary" onclick="hp56combine()">Birleşik takım oluştur</button>`}
function hp56combine(){const j=gear[Number($('hp56j').value)],s=gear[Number($('hp56s').value)],w=x=>x.details?.weight!==''&&x.details?.weight!=null?Number(x.details.weight):null;const a=w(j),b=w(s);hp56edit=-1;renderGear();$('hpGearEditor').open=true;$('gType').value='rig';hp56change();$('gName').value=j.name+' + '+s.name;$('hp56_components').value=j.name+' + '+s.name;if(a!==null&&b!==null&&Number.isFinite(a+b)&&a+b>0)$('gMax').value=a+b;else $('gNote').value='Toplam ağırlığı tartarak gir; eksik bileşen ağırlığı var.';$('gName').focus()}
hpViews.add('gear','editor',0,()=>{const g=hp56edit>=0?gear[hp56edit]:null,c=g?hp56cat(g):'rod';hp56brand='';hp56selected=null;mod.innerHTML='<section class="hp-bag-title"><h2>Takım çantam</h2><p>'+gear.length+' kayıt · '+gear.reduce((total,item)=>total+(Number(item.qty)||1),0)+' parça</p></section>'+card('Çantamdakiler',`<label for="hpInventoryFilter">Kategori</label><select id="hpInventoryFilter" onchange="hp56filter=this.value;hp56inventory()"><option value="all" ${hp56filter==='all'?'selected':''}>Tüm kategoriler</option>${hp56options(hp56filter)}</select><div id="hp56inventory"></div>`)+`<details id="hpGearEditor" class="v4card" ${g||!gear.length?'open':''}><summary>${g?'Ekipmanı düzenle':'Ekipman ekle'}</summary><form onsubmit="hp56save(event)"><label>Kategori</label><select id="gType" onchange="hp56change()">${hp56options(c)}</select><label>Marka filtresi</label><select id="hp56brand" onchange="hp56brand=this.value;hp56search()"></select><label>Marka / model</label><input id="gName" required maxlength="150" autocomplete="off" oninput="hp56selected=null;hp56search()" placeholder="Katalogda ara veya manuel yaz"><small class="v4muted" id="hp56count"></small><div id="hpGearResults" class="hpGearResults"></div><div id="hp56source"></div><div id="hp56fields"></div>${hp56field('gSpecs','Teknik açıklama')}${hp56field('gNote','Kişisel not')}<button class="v4btn primary">${g?'Güncelle':'Çantama ekle'}</button>${g?'<button type="button" class="v4btn" onclick="hp56edit=-1;renderGear()">İptal</button>':''}</form><small>${hp56list.length} katalog kaydı · <a href="https://www.oltamuhendisi.com/" target="_blank" rel="noopener">Olta Mühendisi</a></small></details>`+card('Jighead + silikon takımı',hp56rig())+card('Kamış atar kontrolü',gear.filter(g=>g.type==='rod').map(g=>`<h3>${esc(g.name)}</h3>${gear.filter(l=>l.type==='lure').map(l=>`<p>${esc(l.name)} — ${Number.isFinite(l.max)&&Number.isFinite(g.min)&&Number.isFinite(g.max)?l.max>=g.min&&l.max<=g.max?'Atar aralığında':'Atar dışında':'Toplam ağırlık eksik'}</p>`).join('')}`).join('')||'<p class="v4muted">Kamış ve tamamlanmış sahte ekle.</p>');hp56form(c,g);if(g){$('gName').value=g.name;$('gSpecs').value=g.specs||'';$('gNote').value=g.note||'';}hp56search();hp56inventory()});
