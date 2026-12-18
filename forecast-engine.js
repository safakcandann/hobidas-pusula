/* Pure rule engine. Scores describe conditions, not probability or fish abundance. */
(function(root){'use strict';
const finite=Number.isFinite, clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
const valid=(v,min,max)=>finite(v)&&v>=min&&v<=max;
const sources={marine:'https://open-meteo.com/en/docs/marine-weather-api',bluefish:'https://academic.oup.com/icesjms/article/64/3/531/818349',horse:'https://doi.org/10.3389/fmars.2024.1435556',effort:'https://www.fao.org/cwp-on-fishery-statistics/handbook/capture-fisheries-statistics/fishing-effort/en/'};
function conditions(x,s){if(!x||!s)return null;const required=[['wind',0,250],['gust',0,300],['rain',0,100],...(!s.fresh?[['wave',0,30]]:[])];const missing=required.filter(([k,a,b])=>!valid(x[k],a,b)).map(([k])=>k);const storm=valid(x.code,95,99);const hazard=storm||(valid(x.wind,0,250)&&x.wind>=35)||(valid(x.gust,0,300)&&x.gust>=50)||(!s.fresh&&valid(x.wave,0,30)&&x.wave>=1.2);const why=[];if(storm)why.push('Gök gürültülü hava tahmini. Avı ertele.');else if(hazard)why.push('Rüzgâr, hamle veya dalga yüksek; avı ertele, kıyıyı yerinde değerlendir.');if(missing.length)return {n:null,why:[...why,'Temel model verileri eksik.'],hazard,coverage:required.length-missing.length,total:required.length,missing};let n=100;
// Conservative configurable planning heuristics, not validated biological thresholds.
// Continuous handling costs. Optional data can only add penalties.
n-=Math.min(45,x.wind*1.15);n-=Math.min(25,x.gust*.43);n-=x.rain*.19;
if(valid(x.visibility,0,2000)){n-=(2000-x.visibility)/125;why.push('Görüş kısıtlı olabilir.')}
if(finite(x.trend)||finite(x.trend6)){
 const shift=Math.max(Math.abs(x.trend||0),Math.abs(x.trend6||0)/2);
 n-=Math.min(8,shift*1.4);if(shift>=3)why.push('Basınç hızlı değişiyor.')
}
if(!s.fresh&&valid(x.current,0,30))n-=Math.min(12,x.current*3);
const bearing=root.HP995?.bearing(s);
if(valid(bearing,0,360)&&valid(x.dir,0,360)){
 const a=(x.dir-bearing)*Math.PI/180;
 n-=Math.min(10,x.wind*(Math.max(0,Math.cos(a))*.45+Math.abs(Math.sin(a))*.28));
 if(Math.cos(a)>.6)why.push('Karşı rüzgâr atışı kısaltabilir.')
}
if(!s.fresh)n-=Math.min(50,x.wave*31);
const spread=Math.max(0,x.gust-x.wind-7);
if(spread>0){n-=Math.min(10,spread*.65);why.push('Ani rüzgâr değişimi atışı zorlaştırabilir.')}
if(!s.fresh&&x.wave>.25&&valid(x.period,1,35)&&x.period<4){n-=Math.min(8,(4-x.period)*3);why.push('Kısa aralıklı dalga kıyıda takım kontrolünü zorlaştırabilir.')}
if(x.wind>=18)why.push('Rüzgâr ip kontrolünü zorlaştırabilir.');else why.push('Modelde rüzgâr görece hafif.');if(x.rain>=60)why.push('Yağış olasılığı yüksek.');if(!s.fresh&&x.wave>=.7)why.push('Dalga kıyı erişimini zorlaştırabilir.');if(s.fresh)why.push('Yalnızca hava koşulları; su seviyesi ve akış güvenliği doğrulanmadı.');else why.push('Kıyı dalgası ve akıntı model çözünürlüğü sınırlı.');if(s.discovery)why.push('Keşif bölgesi: erişim ve av izni doğrulanmadı.');if(hazard)n=Math.min(n,19);return {n:clamp(n),why,hazard,coverage:required.length,total:required.length,missing:[]};}
function speciesContext(key,x,s){const month=Number(x?.time?.slice(5,7));const lines=[];let source=null;const sea=!s?.fresh;if(sea&&key==='cinekop'){lines.push('Lüfer Marmara üzerinden ilkbahar ve sonbaharda göç eder. Kıyıdaki sürünün varlığı bilinmez.');if([3,4,5,9,10,11].includes(month))lines.push('Göç dönemiyle örtüşebilecek ay; kıyıda bulunma garantisi değil.');source=sources.bluefish;}if(sea&&key==='istavrit'){lines.push('İstavrit sürü balığıdır; bazı Karadeniz popülasyonları Marmara’da kışlar. Kıyı erişimi değişir.');source=sources.horse;}if(!s?.fresh&&finite(x?.sea))lines.push('Model yüzey suyu '+x.sea.toFixed(1)+' °C; türün bulunduğu derinlik bilinmiyor.');if(s?.fresh)lines.push('Göl/nehir su sıcaklığı ve yerel tür varlığı doğrulanmadı.');if(s?.bottom&&!s.discovery)lines.push('Kayıtlı dip bilgisi: '+s.bottom+' (saha doğrulaması gerekebilir).');lines.push('Tür aktivitesi ölçülmedi; mevsim ve habitat bilgisi av olasılığı değildir.');return {lines,source};}
// V10.1: 'silicone' ayrı kategori. Önceden silikonlar 'rig' içinde kayboluyordu ve 7 türün listesi boştu.
// 'rig' (jighead + silikon gibi hazır takım) silikon tercih eden türlerde silikon yerine geçer.
const preferred={istavrit:['silicone','microjig','sabiki'],levrek:['silicone','minnow','topwater'],cinekop:['microjig','spoon','minnow'],turna:['minnow','spoon','silicone'],tatlilevrek:['silicone','spoon','minnow','microjig'],sudak:['silicone','minnow','microjig'],kefal:['spoon','minnow','silicone'],eskina:['silicone'],mirmir:['baitrig','silicone'],iskorpit:['silicone'],karagoz:['silicone','baitrig'],ispari:['silicone','baitrig'],cupra:['silicone','baitrig'],kefaldeniz:['baitrig'],zargana:['surfacebait','spoon'],mezgit:['baitrig','microjig'],barbun:['baitrig','silicone'],tekir:['baitrig','silicone'],kirlangic:['baitrig','silicone'],trakonya:['silicone'],dil:['baitrig'],kalkan:['baitrig','silicone'],uskumru:['sabiki','microjig'],kolyoz:['microjig','sabiki'],sardalya:['sabiki'],hamsi:['sabiki'],palamut:['microjig','spoon','minnow'],minekop:['silicone','baitrig'],sazan:['baitrig'],yayin:['silicone','baitrig'],kizilkanat:['baitrig'],kadife:['baitrig'],capak:['baitrig'],gumus:['sabiki']};
function lureCategory(l){const t=String([l.name,l.details?.components,l.specs,l.spec].filter(Boolean).join(' ')).toLocaleLowerCase('tr');const own=l.category&&!['rig','component','lure'].includes(l.category)?l.category:null;if(own)return own;if(/silikon|silicone|worm|shad|grub|creature|kerevit|ajing/.test(t)&&!/yemli|feeder/.test(t))return 'silicone';if(/micro.?jig|metal.?jig|mikro.?jig/i.test(t))return 'microjig';if(/minnow|dalarlı|maket/i.test(t))return 'minnow';if(/pencil|popper|topwater/i.test(t))return 'topwater';if(/kaşık|spoon|spinner/i.test(t))return 'spoon';if(/çapari|sabiki/.test(t))return 'sabiki';if(/yüzey.*yemli|şamandıralı.*yemli/.test(t))return 'surfacebait';if(/yemli|feeder|method feeder|dip takımı|dip oltası|sazan takımı/.test(t))return 'baitrig';if(/jighead/.test(t))return 'rig';return 'unknown';}
function technique(key){const known=Object.prototype.hasOwnProperty.call(preferred,key);const c=known?preferred[key]:[];return {known,categories:c,observationOnly:!c.length};}
// Ranking hints are separate from the weather index. Never override a hazard or impute missing weather.
const preferenceGroups=[
 ['istavrit uskumru kolyoz sardalya hamsi','akşam',[17,23],/ışık|rıhtım|iskele|liman|mendirek/],
 ['levrek tatlilevrek turna kefal','sabah',[5,9],/sığ|kum|geçiş|kıyı|mendirek/],
 ['cinekop palamut zargana','gündüz',[7,16],/kanal|boğaz|akıntı|açık/],
 ['eskina iskorpit karagoz ispari','akşam',[18,23],/kayal|taş|tahkimat/],
 ['mirmir cupra mezgit barbun tekir kirlangic trakonya dil kalkan minekop','sabah',[5,10],/kum|çamur/],
 ['sudak yayin sazan kadife','akşam',[17,22],/koy|saz|göl|baraj/],
 ['gumus kefaldeniz capak kizilkanat','gündüz',[8,16],/sığ|liman|saz|göl/]
];
function preference(key,s,time){
 const p=preferenceGroups.find(r=>r[0].split(' ').includes(key)),reasons=[];
 const prior=s.speciesBonus?.[key],h=Number(time.slice(11,13));
 let points=0;
 if(finite(prior)&&prior>0){points+=Math.min(9,prior*.45);reasons.push('mera notu')}
 if(p){
  const [start,end]=p[2];
  if(h>=start&&h<=end){points+=7;reasons.push(p[1]+' saatleri')}
  if(p[3].test([s.bottom,s.name,s.current].join(' ').toLocaleLowerCase('tr'))){points+=5;reasons.push('kıyı yapısı')}
 }
 return {points,reasons};
}
function bestWindow(rows,s,key){
 let best=null;
 for(let i=0;i<rows.length-1;i++){
  const a=rows[i],b=rows[i+1];
  if(!a||!b||Date.parse(b.time)-Date.parse(a.time)!==3600000)continue;
  const x=conditions(a,s),y=conditions(b,s);
  if(!finite(x?.n)||!finite(y?.n)||x.hazard||y.hazard)continue;
  const value=Math.round((x.n+y.n)/2),pref=preference(key,s,a.time),rank=value+pref.points;
  if(!best||rank>best.rank)best={start:a.time,end:b.time,value,first:a,rank,reasons:pref.reasons};
 }
 return best;
}
function equipmentStats(history,field){
 const by=new Map();
 for(const row of history){
  const name=String(row?.[field]||'').trim(),duration=(row?.end-row?.start)/36e5;
  if(!name||!finite(duration)||duration<=0||duration>24||!finite(row.count)||row.count<0)continue;
  const item=by.get(name)||{name,hours:0,fish:0,hits:0,n:0,empty:0};
  item.n++;item.hours+=duration;item.fish+=row.count;item.hits+=Math.max(0,Number(row.hit)||0);if(!row.count)item.empty++;
  by.set(name,item);
 }
 return [...by.values()].sort((a,b)=>b.hours-a.hours);
}
// V10.1: çantadaki silikonlar 'component' tipinde kaydedilir; artık değerlendirilir.
// Gramajı olmayan silikon, çantadaki en hafif uygun jighead ağırlığıyla birlikte hesaplanır.
function pairs(gear,key,x,s){const c=conditions(x,s);if(!Number.isFinite(c?.n)||c.hazard)return [];const cats=preferred[key]||[];if(!cats.length)return [];const list=Array.isArray(gear)?gear:[];const rods=list.filter(g=>g.type==='rod'&&g.qty!==0&&valid(g.min,0,1000)&&valid(g.max,.01,1000)&&g.max>=g.min);const heads=list.filter(g=>g.qty!==0&&(g.category==='jighead'||/jig ?head/i.test(String(g.name||'')))&&valid(g.max,.01,200)).sort((a,b)=>a.max-b.max);const ls=list.filter(g=>g.qty!==0&&(g.type==='lure'||(g.type==='component'&&lureCategory(g)==='silicone'))).map(g=>{if(valid(g.max,.01,1000))return g;if(lureCategory(g)!=='silicone'||!heads.length)return null;return {...g,max:heads[0].max,name:g.name+' + '+heads[0].name}}).filter(Boolean);const out=[];for(const r of rods)for(const l of ls){if(l.max<r.min||l.max>r.max)continue;let cat=lureCategory(l);if(cat==='rig'&&cats.includes('silicone'))cat='silicone';if(!cats.includes(cat))continue;const tough=finite(x?.wind)&&x.wind>=18||finite(x?.current)&&x.current>=1.8;const relative=(l.max-r.min)/Math.max(.1,r.max-r.min);const rank=(cats.length-cats.indexOf(cat))*10-Math.abs(relative-(tough?.55:.30))*6;out.push({r,l,rank});}return out.sort((a,b)=>b.rank-a.rank);}
// Attribute duration and captures to recorded lure segments only. Include zero-catch sessions.
function effort(history,area){const result=new Map();for(const s of Array.isArray(history)?history:[]){if(area&&s.area!==area)continue;if(!finite(s.start)||!finite(s.end)||s.end<=s.start||s.end-s.start>86400000)continue;const events=Array.isArray(s.events)?s.events.filter(e=>finite(e.at)&&e.at>=s.start&&e.at<=s.end).sort((a,b)=>a.at-b.at):[];let name='',at=s.start;const get=n=>{if(!result.has(n))result.set(n,{name:n,minutes:0,fish:0,sessions:0});return result.get(n)};const seen=new Set();for(const e of events){if(e.kind==='lure'){if(name)get(name).minutes+=(e.at-at)/60000;name=String(e.lure||'').trim();at=e.at;if(name)seen.add(name);}else if(e.kind==='count'&&name&&e.lure===name)get(name).fish++;}if(name)get(name).minutes+=(s.end-at)/60000;for(const n of seen)get(n).sessions++;}return [...result.values()].filter(r=>r.minutes>0).map(r=>({...r,rate:r.fish*60/r.minutes})).sort((a,b)=>b.minutes-a.minutes);}
root.HPForecast={preference,conditions,speciesContext,pairs,effort,equipmentStats,sources,technique,bestWindow,lureCategory};if(typeof module!=='undefined')module.exports=root.HPForecast;
})(typeof globalThis!=='undefined'?globalThis:this);
