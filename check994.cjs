const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'),core=read('core.js');
let db=eval(core.slice(core.indexOf('const SPOTS_DB'),core.indexOf('const QUICK_DISTRICTS'))+'SPOTS_DB');
const h={},el=id=>h[id]??={id,style:{},parentElement:{after(){}},append(){},add(){},after(){}};
let ctx={SPOTS_DB:db,document:{getElementById:el,createElement(){return {}},body:{append(){}},addEventListener(){},querySelector(){}},window:{addEventListener(){}},Option:function(){},renderSpotList(){},escapeHtml:String,finite:Number.isFinite,mapInstance:null,state:{selectedSpot:db[0]},read:()=>[],clearTimeout,setTimeout};
for(const f of ['field99.js','atlas994.js','tools994.js'])vm.runInNewContext(read(f),ctx);
assert.equal(db.length,800);assert.equal(new Set(db.map(s=>s.id)).size,800);
const rows=db.filter(s=>s.gdw);assert.equal(rows.length,698);
for(const s of rows)assert(s.lat>35&&s.lat<43&&s.lon>25&&s.lon<46&&s.discovery&&s.fresh&&s.source95&&!/[<>&"']/.test(s.name));
ctx.state.selectedSpot=rows[0];el('gdw994').checked=true;let count=0;
ctx.L={layerGroup:()=>({addTo(){return this},clearLayers(){count=0}}),marker:()=>({addTo(){count++;return this},on(){}}),divIcon(){},latLngBounds:()=>({getCenter(){}})};
ctx.window.hp994Map({getBounds:()=>({contains:()=>true}),latLngToContainerPoint:()=>({x:5,y:12}),getZoom:()=>5,on(){}});
assert.equal(count,2);el('gdw994').checked=false;ctx.window.redraw994();assert.equal(count,1);assert(el('selected994').textContent.includes('Av ve erişim'));
let src=read('supabase/functions/hp-weather994/index.ts');let fits=eval('('+src.slice(src.indexOf('function fits')).replaceAll(':any','')+')');
const v={wind:18,wave:.5,code:3,rain:25,gust:30},w={wind:18,wave:.5};assert(fits(v,w));
for(const k in v){assert(!fits({...v,[k]:null},w));assert(!fits({...v,[k]:v[k]+1},w))}
console.log('800 IDs, 698 references, map clusters, selection, weather thresholds OK');
