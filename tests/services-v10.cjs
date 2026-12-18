'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
global.HP94=require('../mera-forecast.js');
global.haversineKm=(a,b,c,d)=>Math.hypot(a-c,b-d)*111;
const {season,summarize,nearest}=require('../services10.js');
const now=Date.parse('2026-12-18T15:00:00Z'),row={id:'a',at:now,spotId:'secret',species:'levrek',minutes:60,count:0,lat:41,notes:'secret'};
assert.deepEqual([12,1,2,3,6,9].map(season),[1,1,1,2,3,4]);
assert.deepEqual(summarize([row,row,{...row,id:'b',count:1},{...row,id:'c',at:now+1},{...row,id:'d',at:now-731*86400000}],now),
 [{species:'levrek',season:1,trips:2,wins:1}]);
const site={lat:41,lon:29},obs={...site,at:now};
assert.equal(nearest([{...obs,at:0},{...obs,lat:43}],site,60,7200000,now),null);
assert.equal(nearest([{...obs,lat:41.3},obs],site,60,7200000,now).km,0);
const camera=fs.readFileSync('fish-ai.js','utf8');
assert(!camera.includes('type="file"'));assert(camera.includes('getUserMedia'));
const sw=fs.readFileSync('sw.js','utf8');
assert(!sw.includes('conditions10.json'));
assert.equal(Object.keys(require('../taxonomy10.json')).length,34);
assert.equal(new Set(require('../gdw10.json')).size,698);
console.log('V10 · opt-in summaries, seasons, stale and distant observations, live capture and sources OK');
