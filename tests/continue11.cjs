const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('public-social.js','utf8');
const accepted=Function('places14',src.slice(src.indexOf('function invite18('),src.indexOf('function history11('))+';return accepted11')(()=>[{name:'Test',lat:41,lon:29}]);
const m={id:'i',sender:'a',recipient:'b',body:'Birlikte ava çıkalım mı? 18 Aralık 2026 09:00 TSİ · Mera · Test https://www.google.com/maps?q=41.00000,29.00000'};
const r={id:'r',reply13:'i',sender:'b',recipient:'a',body:'Katılıyorum',created_at:'2026-12-17T12:00:00Z'};
const now=Date.parse('2026-12-18T06:01:00Z');
const count=(rows,hidden=[],at=now)=>accepted(rows,new Set(hidden),at).length;
assert.equal(count([r,m]),1);
assert.equal(count([r,m],[],now-61000),0);
assert.equal(count([r,m],['r']),0);
assert.equal(count([r,m],['i']),0);
assert.equal(count([m]),0);
for(const patch of [{sender:'x'},{removed16:true},{edited16:true},{created_at:'2026-12-19T12:00:00Z'}])assert.equal(count([m,{...r,...patch}]),0);
console.log('Shared invitation checks OK');
const gear=fs.readFileSync('gear-simple.js','utf8');
const hooks=Function(gear.slice(gear.indexOf('const rapala11='),gear.indexOf('function sourceLink('))+'return rapala11')();
const queue=fs.readFileSync('backend/photo-review11.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x));
let n=0;
for(const [model,{hooks:variants}] of hooks)for(const code in variants){
 assert(queue.some(p=>p.title==='Rapala '+model+' '+code));n++
}
assert.equal(n,15);
console.log('Rapala variant keys OK');
