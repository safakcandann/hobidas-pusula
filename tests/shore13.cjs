const assert=require('node:assert/strict');
const {aggregate,history,delta,offset}=require('../shore13.js');
const {RULES,validResult}=require('../mera-forecast.js');
const now=Date.parse('2026-12-20T09:00:00Z'),spot={id:'p',name:'Pier',lat:41,lon:29};
const post={area:'Pier',id:'1',owner:'a',body:'#PusulaAv|p|istavrit|2026-12-18|40|2',created_at:'2026-12-19T18:00:00Z'};
const review={...post,body:'#PusulaPuan|p|5\nA'};
const results=aggregate([post,post,{...post,id:'2',owner:'b'},review,{...review,body:'#PusulaPuan|p|2',created_at:'2026-12-20T05:00:00Z'}],[spot],RULES,now);
assert.deepEqual(results.ratings,[{id:'p',value:2,at:Date.parse('2026-12-20T05:00:00Z')}]);assert.equal(results.rows.length,2);
for(const p of [{area:'Wrong'},{body:post.body.replace('40','-1')},{body:post.body.replace('18','32')},{body:post.body.replace('18','24')},{body:post.body.replace('istavrit','__proto__')}]){
 assert.equal(aggregate([{...post,...p}],[spot],RULES,now).rows.length,0)
}
assert.equal(aggregate([post],[{...spot,personal:true}],RULES,now).rows.length,0);
const a=results.rows[0];
assert.deepEqual(history([a,a,{...a,id:'z',minutes:20,count:0},{...a,id:'q',method:'Bugün kartı'}],'p','istavrit',now,validResult),{n:2,minutes:60,fish:2,rate:2});
const h={time:Array.from({length:25},(_,i)=>new Date(now+i*3600000).toISOString().slice(0,16)),sea_surface_temperature:Array(25).fill(10)};
h.sea_surface_temperature[24]=9.5;
assert.equal(delta(h,h.time[24]),-.5);h.sea_surface_temperature[0]=null;assert.equal(delta(h,h.time[24]),null);
assert(offset(spot,90,150).lon>spot.lon);assert(offset(spot,180,150).lat<spot.lat);
console.log('Trip effort, ratings, sharing, dates, profile and Δ24h OK');
