import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {marine,metrics,pieces} from './release3.mjs';
const now=Date.now(),limit=36*3600000;
const sea={at:now,lat:41,lon:28,temp:12,salt:15,speed:0};
const bio={at:now,lat:42,lon:29,o2:40,kd:1,chl:2};
const result=marine([{marine:[{...sea,at:now-3},{...sea,lat:42,at:now-limit}],biology:[bio]},
 {marine:[null,{...sea,lat:99},{...sea,temp:null},sea,{...sea,lon:23,at:now+1}],
 biology:[{...bio,lat:40,at:now-limit-1},{...bio,o2:-1}]}],now);
assert.deepEqual(result.marine,[sea,{...sea,lat:42,at:now-limit}]);assert.deepEqual(result.biology,[bio]);
assert.equal(pieces([{qty:'3'},{qty:0},{qty:null},{qty:-1}]),4);
global.document={documentElement:{lang:'tr'}};
assert.deepEqual(metrics({wave:2,wind:0,temp:0,sea:12},true).map(x=>x.k),['wind','temp']);
assert.equal(metrics({wave:0.5,temp:null,wind:-1},false)[0].value,'0,5');
document.documentElement.lang='en';
assert.equal(metrics({wind:0},false)[0].unit,'km/h');
for(const root of ['www','android/app/src/main/assets/public','ios/App/App/public']){
 const read=f=>readFileSync(root+'/'+f,'utf8');
 assert(read('index.html').includes('>Pusulam</span></h1>'));
 assert(read('services10.js').includes('quality.marine(feeds,now)')&&read('services10.js').includes(':window.hp3'));
 assert(read('today-card.js').includes('window.hp3.home'));
 assert(read('gear-simple.js').includes('compare3.paint()'));
 assert(read('bridge.js').includes('b3dialog'));
}
console.log('Beta 3: forecasts, stock, marine freshness and all native asset copies OK');
