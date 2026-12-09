'use strict';
const assert=require('node:assert/strict'),B=require('../game-engine.js'),F=require('../forecast-engine.js');
const bag=B.bag([{type:'rod',min:2,max:12,name:'Sniper',qty:1},{type:'lure',name:'Glow',category:'microjig',max:5,qty:1},{type:'lure',name:'No stock',max:2,qty:0}]);
assert.equal(bag.rods.length,4);assert.equal(bag.lures.length,10);assert.equal(bag.lures.at(-1).type,'jig');
let seed=1743;const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
function cast(i,power=1,rod=0){
 const e=B.create({lure:bag.lures[i],rod:bag.rods[rod],weather:'sun'},random);e.step(1/60);e.cast(power);assert.equal(e.s.fish,null);
 while(e.s.phase==='cast')e.step(1/60);return e
}
const worm=cast(1),jig=cast(2),surf=cast(8,1,2);assert(jig.distance()>worm.distance());assert(surf.distance()>jig.distance());
console.log('Full cast (3g,5g,150g)',[worm,jig,surf].map(e=>+e.distance().toFixed(1)));
for(let i=0;i<40;i++){jig.step(1/60);worm.step(1/60)}assert(jig.s.depth>worm.s.depth);
for(const e of [jig,surf,cast(1,.17)]){
 const start=e.distance();Object.assign(e.s,{phase:'bite',fish:{...B.species[0],cm:19,seed:2}});e.hook();e.step(1/60);assert(Math.abs(e.distance()-start)<.05);
}
const miss=cast(1);miss.s.phase='bite';for(let i=0;i<110;i++)miss.step(1/60);assert.equal(miss.s.phase,'done');
const stuck=cast(2);stuck.s.phase='snag';stuck.twitch();stuck.twitch();assert.equal(stuck.s.phase,'retrieve');
let hits=0,caught=0,lost=0,none=0,types=new Set();
for(const site of B.sites){
 for(let trial=0;trial<100;trial++){
  const e=B.create({site,ground:site.ground,lure:bag.lures[trial%4],speed:.9+trial%4*.19},random),s=e.s;e.cast(.77);
  let bite=false;
  for(let j=0;j<4300;j++){
   e.step(1/60);
   if(s.phase==='retrieve'){s.holding=s.age>1.2&&j%90<72;if(j%130===0)e.twitch()}
   if(s.phase==='bite'){assert(!bite);bite=true;hits++;types.add(s.fish.id);e.hook()}
   if(s.phase==='snag'){e.twitch();e.twitch()}
   if(s.phase==='fight')s.holding=s.tension<.86;
   if(s.phase==='done'){if(bite)lost++;else none++;break}
   if(s.phase==='landed'){caught++;assert(s.fish.cm>0&&s.fish.g>0);break}
  }
  assert(['done','landed'].includes(s.phase));assert(Number.isFinite(e.distance()))
 }
}
assert(hits>50&&none>35&&caught>30);assert.equal(types.size,4);assert.equal(caught+lost+none,700);
console.log({casts:700,hits,caught,lost,none,species:types.size});
const rows=[6,7,19,20].map(h=>({time:'2026-12-09T'+String(h).padStart(2,'0')+':00',wind:6,rain:0,gust:9,wave:.1}));
const location={bottom:'Kumluk ve iskele',speciesBonus:{istavrit:13,levrek:8}};
assert(F.bestWindow(rows,location,'istavrit').start.endsWith('19:00'));
assert(F.bestWindow(rows,location,'levrek').start.endsWith('06:00'));
assert.equal(F.bestWindow(rows.map(r=>({...r,wind:50})),location,'levrek'),null);
assert.equal(F.bestWindow(rows.map(r=>({...r,wave:null})),location,'istavrit'),null);
const sessions=[{rod:'LRF',start:1000,end:3601000,count:0,hit:1},{rod:'LRF',start:1,end:3600001,count:3,hit:4},{start:0,end:99,count:10}];
assert.deepEqual(F.equipmentStats(sessions,'rod'),[{name:'LRF',hours:2,fish:3,hits:5,n:2,empty:1}]);
console.log('Plan ranking, missing data, hazard exclusion and equipment stats passed');
