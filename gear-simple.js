/* Hobidaş Pusula 9.1: visual catalogue and bag interface, compatible with the original hp4_gear schema. */
'use strict';
(()=>{
 const groups=[
  {name:'Kamış',art:'rod',keys:['rod'],hint:'LRF, Spin, Surf, göl'},
  {name:'Makine',art:'reel',keys:['reel'],hint:'Spin, çıkrık, Surf'},
  {name:'Sahte yem',art:'minnow',keys:['silicone','microjig','minnow','topwater','spoon','rig'],hint:'Silikon, jig, maket'},
  {name:'Misina / lider',art:'braid',keys:['braid','leader','mono'],hint:'PE, FC, naylon'},
  {name:'İğne / jighead',art:'jighead',keys:['jighead','hook','snap','ring','weight'],hint:'Klips, halka, kurşun'},
  {name:'Aksesuar',art:'accessory',keys:['accessory','other'],hint:'Çanta, pense, kepçe'}
 ];
 const norm=s=>hp56norm(s).replace(/\s+/g,' ').trim();
 const productTitle=p=>p.listedName||[p.brand,p.model,p.variant].filter(Boolean).join(' ');
 const pkey=p=>[p.category,norm(p.brand),norm(p.model),norm(p.variant),norm(p.spec)].join('|');
 const productKeys=new Set(hp56list.map(pkey));
 for(const p of (window.HP91_TR_CATALOG||[]))if(p&&HP_GC[p.category]&&p.brand&&p.model&&!productKeys.has(pkey(p))){hp56list.push(p);productKeys.add(pkey(p))}
 const all=hp56list;const groupOf=c=>Math.max(0,groups.findIndex(g=>g.keys.includes(c)));
 const groupCounts=groups.map(g=>all.filter(p=>g.keys.includes(p.category)).length);
 const textOf=p=>norm([p.brand,p.model,p.variant,p.spec,p.listedName,HP_GC[p.category]?.[0]].join(' '));
 const indexed=all.map(p=>({p,key:pkey(p),text:textOf(p),brand:norm(p.brand)}));
 const num=v=>v==null||v===''?null:Number.isFinite(Number(v))?Number(v):null;
 const rangeKeys=new Set(['rod','minnow','topwater','spoon','microjig','rig','jighead','weight','silicone']);
 function productRange(p){
  if(p.category==='rod')return num(p.min)!=null&&num(p.max)!=null&&Number(p.max)>=Number(p.min)?[Number(p.min),Number(p.max)]:null;
  if(!rangeKeys.has(p.category))return null;
  const w=p.category==='silicone'?num(p.details?.weight):p.category==='jighead'||p.category==='weight'?(num(p.details?.weight)??num(p.max)):num(p.max);
  return w!=null&&w>0?[w,w]:null;
 }
 function getPreferences(){try{const p=JSON.parse(localStorage.getItem('hp91_catalog_preferences')||'{}');return {favorites:Array.isArray(p.favorites)?p.favorites.filter(k=>typeof k==='string').slice(0,200):[],recent:Array.isArray(p.recent)?p.recent.filter(k=>typeof k==='string').slice(0,40):[]}}catch{return {favorites:[],recent:[]}}}
 const pref=getPreferences();
 function storePreferences(){try{localStorage.setItem('hp91_catalog_preferences',JSON.stringify(pref))}catch{/* catalogue preferences are optional */}}
 function fav(k){return pref.favorites.includes(k)}
 function toggleFav(k){pref.favorites=fav(k)?pref.favorites.filter(x=>x!==k):[k,...pref.favorites].slice(0,200);storePreferences()}
 function addRecent(k){if(!k)return;pref.recent=[k,...pref.recent.filter(x=>x!==k)].slice(0,40);storePreferences()}
 function node(tag,cls='',content){const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e}
 function button(title,run,cls='v4btn'){const b=node('button',cls,title);b.type='button';b.addEventListener('click',run);return b}
 function field(title,e,cls=''){const l=node('label',cls,title);l.append(e);return l}
 function pressed(b,v){b.setAttribute('aria-pressed',String(!!v))}
 function picture(cat){return window.HP91Art?.art(cat)||node('span','','')}
 const brandLabel=p=>p.source?.includes('avfoni.com')?'Avfoni':p.source?.includes('balikmarketim.com')?'Balıkmarketim':p.source?.includes('oltamuhendisi.com')?'Olta Mühendisi':p.source?'Kaynak kayıt':'Kaynak belirtilmemiş';
 function sourceLink(p){const box=node('div','hp91-source');if(!p?.source)return box;try{const u=new URL(p.source);if(u.protocol!=='https:')return box;const a=node('a','',p.sourceKind==='category'?`${brandLabel(p)} · mağaza liste sayfası ↗`:'Ürün / kaynak sayfası ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';box.append(a)}catch{}return box}
 function specs(p){return p.spec||'Teknik bilgiyi ürün etiketinden kontrol et';}
 function makeOption(v,label){return new Option(label,v)}
 let invGroup='all',invQuery='',invSubtype='all',invSort='group',current=null;
 const invBase=hp56inventory;
 window.hpGearInventoryMatch=g=>{
  const c=hp56cat(g),q=norm(invQuery).split(' ').filter(Boolean),t=norm([g.name,g.specs,g.note,g.color,HP_GC[c]?.[0],...Object.values(g.details||{})].join(' '));
  return (invGroup==='all'||groups[Number(invGroup)]?.keys.includes(c))&&(invSubtype==='all'||c===invSubtype)&&q.every(x=>t.includes(x));
 };
 function brief(g){const c=hp56cat(g);if(c==='rod')return num(g.min)!=null&&num(g.max)!=null?`${g.min}–${g.max} g`:g.specs||'Atar bilgisi eksik';if(HP_GC[c]?.[1]==='lure'&&num(g.max)!=null)return `${g.max} g${g.color?' · '+g.color:''}`;return g.specs||g.color||HP_GC[c]?.[0]||''}
 function inventory(){
  const host=$('hp56inventory');if(!host)return invBase();
  const records=gear.map((g,i)=>({g,i,c:hp56cat(g)})).filter(({g})=>window.hpGearInventoryMatch(g));
  host.replaceChildren();
  if(!records.length){const box=node('div','hp91-empty',gear.length?'Bu filtreye uyan ekipman yok. Filtreleri temizleyebilirsin.':'Çantan henüz boş. Katalogdan ilk ekipmanını ekle.');host.append(box);return}
  const sections=invSort==='recent'?[{name:'Son eklenenler',items:[...records].reverse()}]:groups.map(g=>({name:g.name,items:records.filter(r=>g.keys.includes(r.c))})).filter(s=>s.items.length);
  for(const section of sections){const h=node('div','hp91-group-title');h.append(node('span','',section.name),node('small','hp91-muted',`${section.items.length} kayıt`));host.append(h);
   for(const {g,i,c} of section.items){const item=node('article','hp91-inv-card'),main=node('div','hp91-inv-main'),copy=node('div');copy.append(node('b','',g.name),node('small','',brief(g)));main.append(picture(c),copy,node('span','hp91-qty',`${g.qty??1} adet`));item.append(main);
    const extra=node('details','hp69-disclosure');extra.append(node('summary','','Ekipman ayrıntıları'));const lines=[g.specs,g.color?`Renk: ${g.color}`:'',...Object.entries(g.details||{}).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>`${(hp56schema[c]||[]).find(a=>a[0]===k)?.[1]||k}: ${v}`),g.note?`Not: ${g.note}`:''].filter(Boolean);for(const line of lines)extra.append(node('p','hp91-muted',line));if(g.source)extra.append(sourceLink(g));if(lines.length||g.source)item.append(extra);
    const acts=node('div','hp91-actions');acts.append(button('Düzenle',()=>hp56editItem(i)),button('Sil',()=>{if(confirm('Bu ekipman silinsin mi?'))deleteGear(i)}));item.append(acts);host.append(item);
   }
  }
 }
 hp56inventory=inventory;
 const baseRender=renderGear,baseSearch=hp56search,baseSave=hp56save,baseCombine=hp56combine;
 hp56search=function(){if(current?.form.isConnected)current.refresh();else baseSearch()};
 function inventoryControls(){
  const old=$('hpInventoryFilter');if(!old)return;old.previousElementSibling.hidden=true;old.hidden=true;hp56filter='all';old.value='all';
  const controls=node('div','hp91-controls'),q=node('input');q.type='search';q.placeholder='Çantanda ara…';q.setAttribute('aria-label','Çantamda ara');q.value=invQuery;
  const select=node('select');select.setAttribute('aria-label','Ekipman kategorisi');select.append(makeOption('all','Tüm ekipmanlar'),...groups.map((g,i)=>makeOption(String(i),g.name)));select.value=invGroup;
  const sub=node('select');sub.setAttribute('aria-label','Alt kategori');const sort=node('select');sort.setAttribute('aria-label','Sıralama');sort.append(makeOption('group','Kategoriye göre'),makeOption('recent','Son eklenenler'));sort.value=invSort;
  const updateSub=()=>{const keys=invGroup==='all'?Object.keys(HP_GC):groups[Number(invGroup)]?.keys||[];sub.replaceChildren(makeOption('all','Tüm alt kategoriler'),...keys.map(k=>makeOption(k,HP_GC[k][0])));if(!keys.includes(invSubtype))invSubtype='all';sub.value=invSubtype;sub.hidden=keys.length<=1};
  updateSub();const reset=button('Filtreleri temizle',()=>{invGroup=invSubtype='all';invQuery='';q.value='';select.value='all';updateSub();inventory()});
  controls.append(field('Ara',q,'hp91-full'),field('Kategori',select),field('Sırala',sort),sub,reset);old.after(controls);
  q.oninput=()=>{invQuery=q.value;inventory()};select.onchange=()=>{invGroup=select.value;invSubtype='all';updateSub();inventory()};sub.onchange=()=>{invSubtype=sub.value;inventory()};sort.onchange=()=>{invSort=sort.value;inventory()};inventory();
 }
 function hero(){const h=mod.querySelector('.hp-bag-title');if(!h)return;const row=node('section','hp91-hero'),copy=node('div');copy.append(node('small','','HOBİDAŞ / ÇANTAM'),node('h2','','Takım çantam'),node('p','',`${gear.length} kayıt · ${gear.reduce((n,g)=>n+(Number(g.qty)||1),0)} parça · ${all.length} katalog kaydı`));row.append(copy,picture('accessory'),button('+ Ekipman ekle',()=>{mod.querySelector('[data-pane="add"]')?.click();const e=$('hpGearEditor');if(e)e.open=true;current?.show(1);if(e&&!e.hidden)e.scrollIntoView({block:'start',behavior:'smooth'})}));h.replaceWith(row)}
 function makeStepper(){const box=node('div','hp91-step');for(const s of ['1 Kategori','2 Ürün','3 Kaydet'])box.append(node('span','',s));return box}
 function fillProduct(x,form){const c=x.category;$('gType').value=c;hp56form(c);hp56selected=x;$('gName').value=productTitle(x);$('gSpecs').value=x.spec||'';$('gNote').value='';
  if($('gMin'))$('gMin').value=num(x.min)??'';if($('gMax'))$('gMax').value=num(x.max)??'';
  const set=(k,v)=>{const f=$('hp56_'+k);if(f&&v!=null&&v!=='')f.value=String(v)};
  if(x.details&&typeof x.details==='object')Object.entries(x.details).forEach(([k,v])=>set(k,v));
  else{const s=String(x.spec||'').replace(/,/g,'.');let m=s.match(/([\d.]+)\s*cm\b/i);if(m)set('length',m[1]);else if((m=s.match(/([\d.]+)\s*mm\b/i))&&['silicone','microjig','minnow','topwater','spoon'].includes(c))set('length',Number(m[1])/10);if((m=s.match(/([\d.]+)\s*m\b/i)))set('meters',m[1]);if((m=s.match(/\b([48])x\b/i)))set('strands',m[1]);if((m=s.match(/#\d+/)))set('hook',m[0]);if(c==='jighead'&&num(x.max)!=null)set('weight',x.max)}
  const src=$('hp56source');src.replaceChildren(sourceLink(x));
 }
 renderGear=function(){
  current=null;baseRender();const editor=$('hpGearEditor'),form=editor?.querySelector('form'),category=$('gType'),name=$('gName'),brand=$('hp56brand'),results=$('hpGearResults');if(!form||!category||!name||!brand||!results)return;
  hero();inventoryControls();const nav=mod.querySelector('.hp69-gear-nav');if(nav){nav.classList.add('hp91-nav');for(const b of nav.children){const labels={inventory:'Çantamdakiler',add:'Katalogdan ekle',kits:'Hazır takımlarım',rig:'Atar / jighead'};if(labels[b.dataset.pane])b.textContent=labels[b.dataset.pane]}}
  const oldCatLabel=category.previousElementSibling,oldBrandLabel=brand.previousElementSibling,nameLabel=name.previousElementSibling,count=$('hp56count'),source=$('hp56source'),fields=$('hp56fields');
  const submit=form.querySelector('button:not([type])'),cancel=[...form.querySelectorAll('button')].find(b=>b.textContent==='İptal'),extras=$('gSpecs')?.closest('details');
  oldCatLabel.hidden=true;category.hidden=true;oldBrandLabel.hidden=true;const steps=makeStepper(),s1=node('section','hp91-stage'),s2=node('section','hp91-stage'),s3=node('section','hp91-stage');form.prepend(steps,s1,s2,s3);
  const grid=node('div','hp91-categories');s1.append(node('h3','hp91-sectiontitle','Ne eklemek istiyorsun?'),node('p','hp91-muted','Bir kategori seç; kalan seçenekler sonraki ekranda açılır.'),grid);
  let group=groupOf(category.value),subtype=category.value,mode='all',limit=24,selected=hp56selected;
  const search=node('input');search.id='hpGearQuery';search.type='search';search.placeholder='Örn. Fujin Sniper, 5 g, 1000';search.autocomplete='off';search.setAttribute('aria-label','Katalogda marka veya model ara');
  const title=node('h3','hp91-sectiontitle'),sub=node('select');sub.setAttribute('aria-label','Katalog alt kategorisi');const filters=node('div','hp91-controls');brand.setAttribute('aria-label','Marka filtresi');
  filters.append(field('Alt kategori',sub),field('Marka',brand),field('Marka, model veya özellik',search,'hp91-full'));
  const chips=node('div','hp91-choices');const toggles={};
  for(const [k,t] of [['all','Tüm ürünler'],['favorites','Favoriler'],['recent','Son seçilenler']]){const b=button(t,()=>{mode=k;limit=24;refresh()},'');toggles[k]=b;chips.append(b)}
  const rangePanel=node('details','hp69-disclosure'),rangeWrap=node('div','hp91-filter'),lo=node('input'),hi=node('input');for(const el of [lo,hi]){el.type='number';el.min='0';el.step='any';el.inputMode='decimal'}lo.placeholder='En az';hi.placeholder='En çok';lo.setAttribute('aria-label','En az gram');hi.setAttribute('aria-label','En çok gram');rangeWrap.append(field('En az (g)',lo),field('En çok (g)',hi),node('p','hp91-muted hp91-full','Kamış atar aralığı çakışır; ağırlığı belirsiz yemler filtrelenmez, sonuçtan çıkarılır.'));rangePanel.append(node('summary','','Gram / atar filtresi'),rangeWrap);
  const reset=button('Filtreleri temizle',()=>{search.value='';hp56brand='';lo.value=hi.value='';mode='all';limit=24;refresh()});
  const more=button('Daha fazla göster',()=>{limit+=24;refresh()});results.className='hp91-results';count.setAttribute('aria-live','polite');count.classList.add('hp91-muted');
  const s2footer=node('div','hp91-footer'),manual=button('Manuel ekle',()=>{if(subtype==='all'&&groups[group].keys.length>1){sub.focus();alert('Manuel ekleme için önce alt kategoriyi seç.');return}const q=search.value.trim();category.value=subtype==='all'?groups[group].keys[0]:subtype;hp56change();selected=null;hp56selected=null;name.value=q;renderSelected();show(3)});s2footer.append(button('← Kategoriler',()=>show(1)),manual);s2.append(title,filters,chips,rangePanel,reset,count,results,more,s2footer);
  const summary=node('div','hp91-selected'),warning=node('p','hp91-muted');s3.append(node('h3','hp91-sectiontitle','Çantana kaydet'),summary,nameLabel,name,source,warning,fields);if(extras)s3.append(extras);else{for(const id of ['gSpecs','gNote']){const x=$(id);if(x){const label=x.previousElementSibling;s3.append(label,x)}}}if(submit)s3.append(submit);if(cancel)s3.append(cancel);s3.append(button('← Ürün seçimine dön',()=>show(2)));
  function updateSub(){const keys=groups[group].keys;sub.replaceChildren(...(keys.length>1?[makeOption('all','Tüm alt kategoriler')]:[]),...keys.map(k=>makeOption(k,HP_GC[k][0])));if(subtype!=='all'&&!keys.includes(subtype))subtype=keys.length===1?keys[0]:'all';if(keys.length===1)subtype=keys[0];sub.value=subtype;sub.parentElement.hidden=keys.length===1;title.textContent=groups[group].name+' · ürününü seç';rangePanel.hidden=!keys.some(k=>rangeKeys.has(k))}
  function renderSelected(){summary.replaceChildren(picture(category.value));const c=node('div');c.append(node('b','',selected?productTitle(selected):name.value||HP_GC[category.value]?.[0]||'Ekipman'),node('small','',selected?specs(selected):'Kişisel / manuel kayıt'));summary.append(c);warning.textContent=category.value==='rod'&&(num($('gMax')?.value)==null||num($('gMin')?.value)==null)?'Atar aralığını bilmiyorsan iki alanı da boş bırakabilirsin. Eksik atarlı kamış, otomatik uyum önerisinde kullanılmaz.':selected?.sourceKind==='category'?'Mağaza liste adı esas alındı. Varyant, renk, gram ve diğer bilgileri ürün etiketiyle kontrol et.':'Adet ve gerektiğinde teknik bilgileri düzenle.'}
  function show(n){[s1,s2,s3].forEach((s,i)=>s.hidden=i+1!==n);[...steps.children].forEach((x,i)=>{x.classList.toggle('done',i+1<n);if(i+1===n)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current')});if(n===2){updateSub();refresh()}if(n===3)renderSelected()}
  function startGroup(i){group=i;subtype=groups[i].keys.length===1?groups[i].keys[0]:'all';category.value=groups[i].keys[0];search.value='';lo.value=hi.value='';hp56brand='';mode='all';limit=24;selected=null;hp56change();updateSub();show(2)}
  groups.forEach((g,i)=>{const b=button('',()=>startGroup(i),'hp91-category');b.append(picture(g.art),node('strong','',g.name),node('small','',`${groupCounts[i]} kayıt`));b.setAttribute('aria-label',g.name+' · '+g.hint+' · '+groupCounts[i]+' katalog kaydı');grid.append(b)});
  function pick(x){selected=x;fillProduct(x,form);group=groupOf(x.category);subtype=x.category;updateSub();show(3)}
  function renderCard(item){const x=item.p,row=node('article','hp91-product'),b=button('',()=>pick(x),'hp91-select'),copy=node('span','hp91-copy');copy.append(node('b','',productTitle(x)),node('small','',specs(x)),node('small','',`${HP_GC[x.category]?.[0]||''} · ${brandLabel(x)}`));b.append(picture(x.category),copy);const f=button(fav(item.key)?'★':'☆',()=>{toggleFav(item.key);if(mode==='favorites')refresh();else{f.textContent=fav(item.key)?'★':'☆';pressed(f,fav(item.key));f.setAttribute('aria-label',fav(item.key)?'Favoriden çıkar':'Favoriye ekle')}},'hp91-fav');pressed(f,fav(item.key));f.setAttribute('aria-label',fav(item.key)?'Favoriden çıkar':'Favoriye ekle');row.append(b,f);return row}
  function refresh(){
   const keys=subtype==='all'?groups[group].keys:[subtype];const base=indexed.filter(x=>keys.includes(x.p.category));
   const brands=new Map();for(const x of base)if(x.brand&&!brands.has(x.brand))brands.set(x.brand,x.p.brand);
   const brandKey=norm(hp56brand);const chosen=brands.has(brandKey)?brandKey:'';hp56brand=chosen?(brands.get(chosen)||''):'';
   brand.replaceChildren(makeOption('','Tüm markalar'),...[...brands].sort((a,b)=>a[1].localeCompare(b[1],'tr')).map(([k,v])=>makeOption(k,v)));brand.value=chosen;
   Object.entries(toggles).forEach(([k,b])=>pressed(b,k===mode));const q=norm(search.value).replace(/\b(ryiju|ryuji|ryujı|ryuiji)\b/g,'ryuji').split(' ').filter(Boolean),low=num(lo.value),high=num(hi.value);const range=low!=null||high!=null,invalid=low!=null&&high!=null&&low>high;
   let matches=base.filter(x=>(!chosen||x.brand===chosen)&&q.every(w=>x.text.includes(w))&&(mode!=='favorites'||fav(x.key))&&(mode!=='recent'||pref.recent.includes(x.key)));
   let unknown=0;if(range)matches=matches.filter(x=>{const r=productRange(x.p);if(!r){unknown++;return false}return !invalid&&(low==null||r[1]>=low)&&(high==null||r[0]<=high)});
   if(mode==='recent')matches.sort((a,b)=>pref.recent.indexOf(a.key)-pref.recent.indexOf(b.key));else matches.sort((a,b)=>Number(fav(b.key))-Number(fav(a.key))||productTitle(a.p).localeCompare(productTitle(b.p),'tr'));
   count.textContent=invalid?'Alt sınır üst sınırdan büyük olamaz.':`${matches.length} sonuç${matches.length>limit?' · '+Math.min(limit,matches.length)+' gösteriliyor':''}${unknown?' · '+unknown+' gramajı belirsiz':''}`;
   results.replaceChildren();for(const x of matches.slice(0,limit))results.append(renderCard(x));more.hidden=matches.length<=limit;
   if(!matches.length)results.append(node('div','hp91-empty',invalid?'Gram aralığını düzelt.':mode==='favorites'?'Bu kategoride favori ürün yok. Yıldızla ürün ekleyebilirsin.':mode==='recent'?'Bu kategoriden henüz ürün kaydetmedin.':'Aramana uygun kayıt bulunamadı. Filtreleri temizle veya manuel ekle.'));
  }
  sub.onchange=()=>{subtype=sub.value;category.value=subtype==='all'?groups[group].keys[0]:subtype;hp56brand='';limit=24;selected=null;hp56selected=null;refresh()};brand.onchange=()=>{hp56brand=brand.value;limit=24;refresh()};search.oninput=()=>{limit=24;refresh()};lo.oninput=hi.oninput=()=>{limit=24;refresh()};search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();refresh()}};
  name.oninput=()=>{hp56selected=null;selected=null;source.replaceChildren();renderSelected()};
  // Existing edit and combine flows keep their fields and source records.
  current={form,refresh,show,sync(){group=groupOf(category.value);subtype=category.value;selected=hp56selected;updateSub();renderSelected()}};
  const catalogFooter=editor.lastElementChild;if(catalogFooter?.tagName==='SMALL')catalogFooter.textContent=`${all.length} katalog kaydı · Mağaza liste verileri · Ürün varyantlarını etiketinden doğrula.`;
  updateSub();show(hp56edit>=0?3:1);
 };
 hp56combine=function(){baseCombine();current?.sync();current?.show(3)};
 hp56save=function(e){const prior=gear,k=hp56selected?pkey(hp56selected):null;baseSave(e);if(gear!==prior){addRecent(k);mod.querySelector('[data-pane="inventory"]')?.click()}};
 window.HP91Bag=Object.freeze({count:all.length,added:(window.HP91_TR_CATALOG||[]).length,groups:groupCounts,productRange});
})();
