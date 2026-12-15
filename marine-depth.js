(()=>{'use strict';
const cache=new Map(), inflight=new Map();let lastKey='';
const pointKey=s=>`${s.lat.toFixed(5)},${s.lon.toFixed(5)}`;
const num=v=>typeof v==='number'&&Number.isFinite(v);
const get=async url=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}};
async function queryDepth(s){
 const q=encodeURIComponent(`POINT(${s.lon} ${s.lat})`);
 try{const j=await get('https://rest.emodnet-bathymetry.eu/depth_sample?geom='+q);if(num(j.avg)&&j.avg>0&&j.avg<12000)return {depth:j.avg,source:'EMODnet',resolution:'~115 m nominal DTM'};}catch{}
 // OpenTopoData publishes elevation relative to datum: only negative values represent depth.
 try{const j=await get('https://api.opentopodata.org/v1/emod2018,gebco2020?locations='+encodeURIComponent(`${s.lat},${s.lon}`)+'&interpolation=nearest');const r=j.status==='OK'&&j.results?.[0];if(r&&num(r.elevation)&&r.elevation<0&&r.elevation>-12000)return {depth:-r.elevation,source:r.dataset==='emod2018'?'EMODnet 2018 / Open Topo Data':'GEBCO 2020 / Open Topo Data',resolution:r.dataset==='emod2018'?'~100 m':'~450 m'};}catch{}
 return {depth:null};
}
window.depth999=queryDepth;window.hpDepth995=s=>{const r=cache.get(pointKey(s));return r&&Date.now()-r.at<86400000?r.depth:null};
function ensure(s,force=false){if(!s||s.fresh)return;const k=pointKey(s),v=cache.get(k);if(inflight.has(k)||(!force&&v&&Date.now()-v.at<(v.depth===null?300000:86400000)))return;
 if(force)cache.delete(k);inflight.set(k,true);queryDepth(s).then(r=>{cache.set(k,{...r,at:Date.now()});if(cache.size>100)cache.delete(cache.keys().next().value)}).finally(()=>{inflight.delete(k);paint();window.hpUpdate995?.()});}
const dir=d=>['K','KD','D','GD','G','GB','B','KB'][Math.round(((d%360+360)%360)/45)%8];
function markup(s){if(!s||s.fresh)return '<small>Tatlı su için deniz derinliği ve akıntı modeli kullanılmaz.</small>';
 const k=pointKey(s),v=cache.get(k),x=hourData(data,activeIndex()),m=data?.m;
 const speed=num(x?.current)&&x.current>=0?x.current:null,angle=num(x?.currentDir)&&speed!==null&&speed>0?x.currentDir:null;
 const modelDistance=num(m?.latitude)&&num(m?.longitude)?haversineKm(s.lat,s.lon,m.latitude,m.longitude):null;
 const depth=v&&num(v.depth)?`≈ ${fmt(v.depth,' m')}`:inflight.has(k)?'Alınıyor…':'Veri yok';
 const flow=speed===null?'Veri yok':fmt(speed,' km/sa');
 const arrow=angle===null?'':`<svg viewBox="0 0 32 32" aria-label="Akış yönü ${dir(angle)}"><circle cx="16" cy="16" r="14" fill="none" stroke="#809b94"/><g transform="rotate(${angle} 16 16)"><path d="M16 25V7m-5 6 5-6 5 6" fill="none" stroke="#a8cfc4" stroke-width="2.5" stroke-linecap="round"/></g></svg>`;
 return `<div class="hp56-grid"><div><small>DENİZ TABANI · MODEL</small><b class="hp56-depth">${depth}</b><small>${v?.source?`${v.source} · ${v.resolution}`:'Mera pini deniz dışında veya veri erişilemiyor olabilir.'}</small></div><div><small>YÜZEY AKINTISI · TAHMİN</small><b class="hp56-current">${arrow}${flow}</b><small>${angle===null?'Yön yok':dir(angle)+' yönüne · '+Math.round(angle)+'°'}${x?.time?' · '+x.time.slice(5,10)+' '+x.time.slice(11,16):''}</small></div></div><p>Seçili mera: ${escapeHtml(s.name)}. Open-Meteo (~8 km)${modelDistance!==null?' · deniz model noktası '+fmt(modelDistance,' km')+' uzakta':''}. Derinlik pinin grid hücresini gösterir; kıyıdan atış mesafesindeki derinliği veya dip akıntısını ölçmez. Boğaz ve mendireklerde doğruluk sınırlı; seyir için kullanma.</p><p><a href="https://emodnet.ec.europa.eu/en/bathymetry" target="_blank" rel="noopener">EMODnet</a> · <a href="https://www.gebco.net/" target="_blank" rel="noopener">GEBCO</a> · <a href="https://open-meteo.com/en/docs/marine-weather-api" target="_blank" rel="noopener">Open-Meteo / Copernicus Marine</a></p><button type="button" data-depth-refresh>Derinliği yeniden sorgula</button>`;
}
function paint(){const s=spot();if(!s)return;const k=pointKey(s);if(k!==lastKey){lastKey=k;ensure(s)}const h=document.getElementById('hp56homewater'),detail=document.getElementById('hp56detailwater');for(const el of [h,detail])if(el){el.innerHTML=markup(s)}}
function mount(){const home=document.querySelector('#hp53home .hp54-sea');if(home&&!document.getElementById('hp56homewater')){const a=document.createElement('div');a.id='hp56homewater';a.className='hp56-water';const details=document.createElement('details');details.className='hp-water-details';
 const summary=document.createElement('summary');summary.textContent='Derinlik ve akıntı';details.append(summary,a);home.append(details)}const header=document.getElementById('selectedSpotDesc');if(header&&!document.getElementById('hp56detailwater')){const a=document.createElement('section');a.id='hp56detailwater';a.className='hp56-water';header.parentElement.append(a)}paint()}
const oldMarine=renderMarine;renderMarine=function(){oldMarine();mount()};
const oldFetch=fetchSpotWeather;fetchSpotWeather=async function(s){const result=oldFetch(s);ensure(s);mount();await result;mount()};
document.addEventListener('click',e=>{if(e.target.closest('[data-depth-refresh]')){ensure(spot(),true);paint()}});
if(document.readyState==='complete')mount();else window.addEventListener('load',mount,{once:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){ensure(spot());paint()}});
})();
