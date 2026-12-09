/* Three steps, independent catalogue and inventory filters; existing storage and fields stay intact. */
'use strict';
(()=>{
const original=renderGear;
const groups=[['Kamış',['rod']],['Makine',['reel']],['Sahte yem',['silicone','microjig','minnow','topwater','spoon','rig']],['Misina / lider',['braid','leader','mono']],['İğne / jighead',['jighead','hook','snap','ring','weight']],['Aksesuar',['accessory','other']]];
let invGroup='all',invQuery='';
window.hpGearInventoryMatch=g=>(invGroup==='all'||groups[Number(invGroup)]?.[1].includes(hp56cat(g)))&&hp56norm([g.name,g.specs,g.color,HP_GC[hp56cat(g)]?.[0]].join(' ')).includes(hp56norm(invQuery));
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function btn(text,fn){const b=node('button','v4btn',text);b.type='button';b.onclick=fn;return b}
let current=null;
renderGear=function(){current=null;original();const form=$('hpGearEditor')?.querySelector('form'),category=$('gType'),name=$('gName'),results=$('hpGearResults'),brand=$('hp56brand');if(!form||!category||!name||!results||!brand)return;
 const inv=$('hpInventoryFilter');if(inv){const row=node('div','hp811-inventory');const search=node('input');search.placeholder='Çantamda ara';search.setAttribute('aria-label','Çantamda ara');search.value=invQuery;const sel=node('select');sel.setAttribute('aria-label','Ekipman kategorisi');sel.append(new Option('Tüm ekipmanlar','all'));groups.forEach(([label],i)=>sel.append(new Option(label,String(i))));sel.value=invGroup;inv.previousElementSibling.hidden=true;inv.hidden=true;hp56filter='all';inv.value='all';inv.after(row);row.append(search,sel);search.oninput=()=>{invQuery=search.value;hp56inventory()};sel.onchange=()=>{invGroup=sel.value;hp56inventory()};hp56inventory()}
 const catLabel=category.previousElementSibling,brandLabel=brand.previousElementSibling,nameLabel=name.previousElementSibling,count=$('hp56count'),source=$('hp56source'),fields=$('hp56fields');
 // Old category select is retained for save/combine functions; visible subtype is rebuilt from valid choices.
 catLabel.hidden=true;category.hidden=true;const steps=node('div','hp811-steps'),s1=node('section','hp811-stage'),s2=node('section','hp811-stage'),s3=node('section','hp811-stage');form.prepend(steps,s1,s2,s3);
 const grid=node('div','hp-gear-categories');s1.append(node('h3','','Ekipman türü'),grid);const subLabel=node('label','','Alt kategori'),sub=node('select');sub.id='hp811Subtype';subLabel.htmlFor=sub.id;s1.append(subLabel,sub);const next=btn('Ürün seçimine geç',()=>show(2));next.classList.add('primary');s1.append(next);const chips=[];
 const search=node('input');search.id='hpGearQuery';search.placeholder='Marka, model veya özellik ara';search.autocomplete='off';search.setAttribute('aria-label','Katalogda ara');
 const brandWrap=node('details','hp69-disclosure');brandWrap.append(node('summary','','Markaya göre filtrele'),brandLabel,brand);s2.append(node('h3','','Ürününü bul'),search,brandWrap,count,results,btn('Listede yok · Manuel ekle',()=>{const q=search.value.trim();hp56selected=null;hp56change();name.value=q;show(3)}),btn('← Kategori değiştir',()=>show(1)));
 const submit=form.querySelector('button:not([type])');const cancel=[...form.querySelectorAll('button')].find(b=>b.textContent==='İptal');const extras=$('gSpecs')?.closest('details');s3.append(node('h3','','Ürün ve adet'),nameLabel,name,source,fields);if(extras)s3.append(extras);if(submit)s3.append(submit);if(cancel)s3.append(cancel);s3.append(btn('← Ürün seçimine dön',()=>show(2)));
 function show(n){[s1,s2,s3].forEach((e,i)=>e.hidden=i+1!==n);steps.textContent=`${n}/3 · ${['Kategori','Ürün','Kaydet'][n-1]}`;if(n===2)hp56search();if(n===3&&hp56selected==null&& !name.value)name.focus()}
 function sync(){const keys=groups.find(g=>g[1].includes(category.value))?.[1]||['other'];sub.replaceChildren(...keys.map(k=>new Option(HP_GC[k][0],k)));sub.value=category.value;sub.hidden=subLabel.hidden=keys.length===1;chips.forEach(([b,ks])=>b.setAttribute('aria-pressed',String(ks.includes(category.value))))}
 function change(k){category.value=k;search.value='';hp56change();sync()}
 groups.forEach(([label,keys])=>{const b=btn(label,()=>{if(!keys.includes(category.value))change(keys[0]);else sync();if(keys.length===1)show(2)});grid.append(b);chips.push([b,keys])});sub.onchange=()=>change(sub.value);search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();hp56search()}};search.oninput=()=>{hp56selected=null;hp56search()};brand.onchange=()=>{hp56brand=brand.value;hp56selected=null;hp56search()};name.oninput=()=>{hp56selected=null;source.replaceChildren()};
 const listener=()=>{if(form.isConnected)show(3);else document.removeEventListener('hp-gear-selected',listener)};document.addEventListener('hp-gear-selected',listener);sync();show(hp56edit>=0?3:1);current={show,sync};
};
const combine=hp56combine;hp56combine=function(){combine();current?.sync();current?.show(3)};
const save=hp56save;hp56save=function(e){const old=gear;save(e);if(gear!==old){const b=mod.querySelector('[data-pane="inventory"]');b?.click()}};
})();
