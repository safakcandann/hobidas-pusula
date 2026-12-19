const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const get=n=>fs.readFileSync(path.join(__dirname,'..',n+'.js'),'utf8');
const ctx={document:{getElementById:()=>null},escapeHtml:String,HP94:{},localStorage:{getItem:()=>null}};ctx.window=ctx;vm.createContext(ctx);
const run=(s,name)=>vm.runInContext(s,ctx,{filename:name});
const core=get('core');
run(core.slice(0,core.indexOf('const QUICK_DISTRICTS'))+core.slice(core.indexOf('function haversineKm'),core.indexOf('\n        }',core.indexOf('function haversineKm'))+10),'core');
run(get('atlas994'),'atlas994');
run(get('field99').split("if(by('spotListContainer'))")[0]+'})();','field99');
run(get('field999').split("by('regionFilter')")[0]+'})();','field999');
const spots=run('SPOTS_DB');assert(spots.every(s=>Number.isFinite(s.lat)&&Number.isFinite(s.lon)));
console.log({spots:spots.length,discovery:spots.filter(s=>s.discovery).length,source:spots.filter(s=>s.source95).length,desc:spots.filter(s=>s.desc).length});
run(get('catalog').split('];')[0]+'];','catalog');
run(get('catalog-om').split('];')[0]+'];','om');
run(get('gear-pro').split('\n').slice(0,114).join('\n'),'gear-pro');
for(const f of ['catalog-tr','catalog95','photos-v10'])run(get(f),f);
const gear=get('gear-simple');
run(gear.slice(0,gear.indexOf(' const textOf='))+gear.slice(gear.indexOf(' const photos10='),gear.indexOf(' function product10('))+'window.items=all.map(p=>[p.source,photoUrl10(p)]);})();','gear-simple');
const pics=ctx.items.filter(x=>x[1]);console.log({catalog:ctx.items.length,photos:pics.length,alkoc:pics.filter(x=>ctx.hpPhotosV10[x[0]]).length});
assert(pics.every(x=>x[1].startsWith('https://')));

assert.equal(spots.length,810);
assert.equal(ctx.items.length,1778);
assert(pics.length>=1411);
for(const [,url] of pics){
 const host=new URL(url).hostname;
 assert(['www.alkocav.com','www.avfoni.com','www.oltamuhendisi.com','www.balikmarketim.com','upload.wikimedia.org'].includes(host),host)
}

const cp=require('../copernicus12.js'),atlas=require('../copernicus12.json');
for(const key of ['weather','sea','discharge'])assert.deepEqual(atlas.columns[key],cp[key]);
assert.equal(Object.keys(atlas.points).length,spots.length);
let full=0,partial=0,rivers=0;
for(const s of spots){
 const p=cp.match(atlas,s);
 assert(p&&Number.isFinite(p.elevation),s.id);
 assert.equal(p.kind==='sea',!s.fresh,s.id);
 assert.equal(p.era.length,7);
 assert(p.era.every(row=>row.length===7&&row.slice(1).every(Number.isFinite)));
 if(p.kind==='river'){
  rivers++;
  assert.equal(p.water.series.length,7);
  assert(p.water.series.every(row=>row.length===8&&row.slice(1).every(Number.isFinite)));
 }else if(!s.fresh){
  const values=p.water?.series?.[0]?.slice(1)||[];
  if(values.length===13&&values.every(Number.isFinite))full++;
  else if(values.some(Number.isFinite))partial++;
 }else assert(!p.water);
}
assert.deepEqual([full,partial,rivers],[97,2,2]);
assert.equal(cp.match(atlas,{...spots[0],lat:0}),null);
console.log('Copernicus',spots.length,full,partial,rivers);
