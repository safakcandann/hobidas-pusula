const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {combine12}=require('../services10.js');
const {metrics,pieces}=require('../web231.js');
const now=Date.now(),sea={lat:41,lon:27,at:now,salt:20,speed:0,temp:14};
const second={...sea,lat:40,at:now-3600000};
const {marine}=combine12([{marine:[second,{...sea,at:now-1000}]},{marine:[sea,{...sea,lat:91},{...sea,lat:38,at:now+1},{...sea,lat:39,at:now-129600001}]}],now);
assert.deepEqual(marine,[sea,second]);
assert.equal(pieces([{qty:0},{qty:'2'},{qty:null}]),3);
global.document={documentElement:{lang:'tr'}};
assert.deepEqual(metrics({temp:0,wind:2,wave:1,sea:9},true).map(v=>v.k),['wind','temp']);
assert.equal(metrics({wave:0.5,wind:-2},false)[0].value,'0,5');
const read=f=>fs.readFileSync(f,'utf8');
const academy=read('academy.js');
const sandbox={document,dayIndex:()=>sandbox.day};
vm.runInNewContext(read('fish-catalog.js')+'\n'+read('lesson-catalog.js')+'\n'+
 academy.slice(academy.indexOf('const lessons='),academy.indexOf('tips.forEach'))+
 academy.match(/^tips\.forEach.*$/m)[0]+'\n'+academy.match(/^const byId=[\s\S]*?^}/m)[0]+
 '\n'+academy.match(/^const tipsEN=.*$/m)[0]+'\nthis.choose=()=>{const entry=daily();return document.documentElement.lang==="en"?tipsEN[tips.indexOf(entry)]:entry}',sandbox);
for(const lang of ['tr','en']){
 document.documentElement.lang=lang;
 for(let day=0;day<366;day++){sandbox.day=day;const tip=sandbox.choose();assert(tip?.[0]&&tip?.[1])}
}
console.log('Web 23.1: 366 days in both languages, marine cells, water type and stock OK');
