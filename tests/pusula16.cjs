const assert=require('node:assert/strict'),f=require('../pusula16.js');
assert.equal(f.capacity(.2,150,.1,0,0),600);
assert.equal(f.capacity(.2,150,.1,.2,50),400);
assert.equal(f.capacity(.2,150,0,0,0),null);
assert.equal(f.capacity(.2,150,.1,.4,100),null);
assert.deepEqual(f.balance(100,30,200,0,0),{grams:300,cm:10});
assert.equal(f.balance(-1,1,1,1,1),null);
assert.deepEqual(f.drift({current:1,currentDir:90,wind:12,dir:90},0),{current:1,wind:-12,side:-1});
assert.equal(f.drift({},0).side,0);
const base=Date.parse('2026-12-21T20:00Z');
assert.deepEqual(f.hours(['2026-12-21T23:00','2026-12-22T01:00'],base).slice(0,3),[0,-1,1]);
const r={id:1,spotId:'s',species:'a',at:base,lure:'Jig',minutes:30,count:0};
assert.equal(f.history([r,r,{...r,id:2,count:3},{...r,id:3,count:9,at:base+1}],{id:'s'},'a',base,()=>true)[0].minutes,60);
console.log('V16 calculation, history and missing-hour checks OK')
