(()=>{
'use strict';
const tr=(a,b)=>document.documentElement.lang==='en'?b:a;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
function series(h,time,key){
 const i=h?.time?.indexOf(time)??-1;
 if(i<72)return [];
 const rows=[];
 for(let j=i-72;j<=i;j+=6){
  const v=h[key]?.[j],stamp=h.time[j];
  if(!Number.isFinite(v)||Date.parse(time+'+03:00')-Date.parse(stamp+'+03:00')!==(i-j)*3600000)return [];
  rows.push(v)
 }
 return rows
}
function ledger(items,prices){
 let count=0,unpriced=0,value=0;
 for(const {g} of items){
  const qty=g.qty??1,price=prices(g);
  if(!Number.isInteger(qty)||qty<=0)continue;
  count+=qty;
  if(Number.isFinite(price)&&price>=0)value+=Math.round(price*100)*qty;else unpriced+=qty
 }
 return {count,value:value/100,unpriced}
}
function efforts(rows,s,key,now,valid){
 const out=new Map(),seen=new Set();
 for(const r of rows){
  if(!valid(r)||seen.has(r.id)||r.method==='Bugün kartı'||r.spotId!==s.id||r.species!==key||r.at>now||now-r.at>365*864e5)continue;
  seen.add(r.id);
  const name=String(r.lure||'').trim();if(!name)continue;
  const item=out.get(name)||{name,fish:0,minutes:0,trips:0};
  item.fish+=r.count;item.minutes+=r.minutes;item.trips++;out.set(name,item)
 }
 return [...out.values()].filter(x=>x.trips>=2&&x.minutes>=60).sort((a,b)=>b.fish/b.minutes-a.fish/a.minutes||b.minutes-a.minutes)
}
if(typeof module!=='undefined'&&module.exports){module.exports={series,ledger,efforts};return}
const fold=(title,cls)=>{const d=el('details',cls);d.append(el('summary','',title));return d};
function graph(d,values,label,unit){
 if(!values.length)return;
 const a=Math.min(...values),b=Math.max(...values),delta=values.at(-1)-values[0];
 const p=el('div','line14'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'polyline');
 svg.setAttribute('viewBox','0 0 288 58');svg.setAttribute('aria-hidden','true');
 path.setAttribute('points',values.map((v,i)=>[6+i*23,b===a?29:52-46*(v-a)/(b-a)].join(',')).join(' '));
 path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','3');path.setAttribute('stroke-linejoin','round');
 svg.append(path);p.append(el('strong','',label+' · '+(delta>0?'+':'')+Number(delta.toFixed(2))+' '+unit),svg,el('small','',tr('72 saat önce','72 h ago')+' '+values[0]+' → '+values.at(-1)+' '+unit));d.append(p)
}
function trends(d,h,time){
 d.querySelector('.history14')?.remove();
 const box=el('div','history14');
 graph(box,series(h,time,'sea_surface_temperature'),tr('Yüzey sıcaklığı','Surface temperature'),'°C');
 graph(box,series(h,time,'wave_height'),tr('Dalga','Waves'),'m');
 graph(box,series(h,time,'ocean_current_velocity'),tr('Akıntı','Current'),'km/h');
 box.prepend(el('small','',box.children.length?tr('Open-Meteo · 6 saat aralıklı model karşılaştırması','Open-Meteo · Model comparison every 6 hours'):tr('72 saatlik seri eksik.','Incomplete 72-hour series.')));
 d.append(box)
}
function recentLure(root,s,key){
 const rows=read('v94_av_results',[]);
 const top=efforts(Array.isArray(rows)?rows:[],s,key,Date.now(),HP94.validResult)[0];
 if(top?.fish>0)root.append(el('p','',tr('Son yıl · En verimli yemim','Past year · My best lure')+' · '+top.name+' · '+top.trips+tr(' av · ',' trips · ')+(top.fish*60/top.minutes).toFixed(2)+tr(' balık/saat',' fish/hour')))
}
const priceKey=g=>'price14_'+JSON.stringify([g.name,g.category,g.specs,g.color,g.source]);
const money=n=>n.toLocaleString('tr-TR',{style:'currency',currency:'TRY'});
function stock(host,items){
 if(!items.length)return;
 const d=fold(tr('Stok ve maliyet','Stock and cost'),'stock14');
 function show(){
  const {count,value,unpriced}=ledger(items,g=>read(priceKey(g),null));
  d.querySelector('summary').textContent=count+tr(' parça · ',' items · ')+(count===unpriced?tr('Maliyet ekle','Add cost'):money(value)+(unpriced?tr(' · Kısmi',' · Partial'):''));
  const note=el('p','',unpriced+tr(' parçanın fiyatı eksik. Ekipman ayrıntılarından birim fiyatı gir. Fiyatlar bu cihazda kalır.',' items without prices. Set unit prices in item details. Prices stay on this device.'));
  d.replaceChildren(d.firstChild,note);
  for(const {g,c} of items)if(['jighead','hook','snap','weight','silicone'].includes(c)&&(g.qty??1)===1)d.append(el('small','',g.name+tr(' · Son 1 adet',' · Last item')))
 }
 d.addEventListener('cost14',show);show();host.append(d)
}
function cost(extra,g){
 const label=el('label','cost14',tr('Birim fiyat · TL','Unit price · TRY')),field=el('input'),key=priceKey(g);
 field.type='number';field.min='0';field.step='0.01';field.max='99999999';field.value=read(key,null)??'';
 field.onchange=()=>{if(!field.reportValidity())return;if(write(key,field.value===''?null:+field.value)){if(field.value!=='')window.HP16?.price(g,+field.value);document.querySelector('.stock14')?.dispatchEvent(new Event('cost14'))}};
 label.append(field);extra.append(label)
}
window.Calm14={trends,stock,cost,recentLure};
const page=document.getElementById('pusulaView'),aside=page.querySelector('aside'),nav=page.querySelector('.switch10');
const maps=fold(tr('Harita araçları','Map tools'),'mapTools14'),places=fold(tr('Mera bul','Find a spot'),'find14');
const shortcuts=el('div','keys14');nav.after(shortcuts);
const children=[...aside.children];aside.append(places,maps);
maps.append(children[0]);places.append(children[1]);
for(const [d,name] of [[places,tr('Mera bul','Find a spot')],[maps,tr('Harita araçları','Map tools')]]){
 const b=el('button','',name);b.type='button';shortcuts.append(b);
 b.setAttribute('aria-expanded','false');d.id=d.className;b.setAttribute('aria-controls',d.id);
 b.onclick=()=>{d.open=!d.open;if(d.open){(d===places?maps:places).open=false;d.scrollIntoView({block:'start'})}};
 d.addEventListener('toggle',()=>b.setAttribute('aria-expanded',String(d.open)))
}
const original=window.hpPanel10;
window.hpPanel10=key=>{
 if(key==='info'&&document.getElementById('placeV10').hidden){places.open=true;places.scrollIntoView({block:'start'});return}
 original(key)
};
const heading=document.getElementById('shoreHeadingName');
let lastSpot=state.selectedSpot?.id;
new MutationObserver(()=>{const id=state.selectedSpot?.id;if(id&&id!==lastSpot)places.open=false;lastSpot=id}).observe(heading,{childList:true});
function fix(){
 const why=document.getElementById('why14'),deep=page.querySelector('.deep14');
 if(why&&deep&&!deep.contains(why))deep.prepend(why)
}
new MutationObserver(fix).observe(page,{childList:true});fix();
})();
