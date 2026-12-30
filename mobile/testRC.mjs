import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {noaa,performanceRows} from './rc.mjs';
import {tracks} from './tracks.mjs';
const sample={icaoId:'LTFM',lat:41.2,lon:28.7,temp:12,wspd:10,obsTime:Math.floor(Date.now()/1000)-60};
let query;
const feed=await noaa({get:async req=>{
 query=req.url;
 return {status:200,data:[null,sample,{...sample,obsTime:sample.obsTime-7500},{...sample,temp:null}]}
}});
assert.equal(query,'https://aviationweather.gov/api/data/metar?bbox=35,25,43,45&format=json');
assert.equal(feed.stations.length,1);
assert.equal(feed.stations[0].wind,18.5);
assert.equal(await noaa({get:async()=>({status:404})}),null);
const a={rod:'Sample',end:Date.now()-5000,count:2,minutes:60};
assert.deepEqual(performanceRows([a,{...a,count:0},{...a,minutes:0}],'rod'),[{name:'Sample',fish:2,n:2,minutes:120}]);
global.document={hidden:false,documentElement:{lang:'tr'}};
let position,release,points=0,removed=[],failures=0;
const adapter={addWatcher:(_,cb)=>{position=cb;return new Promise(r=>release=r)},removeWatcher:async({id})=>removed.push(id)};
const watch=tracks(adapter,{},'ios');
const pending=watch.start(()=>points++,()=>failures++);
position({latitude:41,time:Date.now()});
watch.stop();
position({latitude:41,time:Date.now()});
release('late');
await pending;
assert.deepEqual(removed,['late']);assert.equal(points,1);
const noPermission=tracks(adapter,{checkPermissions:async()=>({display:'denied'})},'android');
await noPermission.start(()=>points++,()=>failures++);
assert(!noPermission.running);assert.equal(failures,1);
for(const dir of ['www','android/app/src/main/assets/public','ios/App/App/public']){
 const map=JSON.parse(readFileSync(dir+'/coast-rc.json'));
 assert(map.coordinates.length>30);
 assert(map.coordinates.flat(2).every(([x,y])=>x>=24&&x<=46&&y>=34&&y<=44));
 assert.equal(JSON.parse(readFileSync(dir+'/version.json')).stage,'Beta3')
}
console.log('RC regional atlas, NOAA filtering, gear stats, GPS cancellation and denied permission OK');
const {bindBars}=await import('./bars.mjs');
let change,night=false,rendered,icons,painted;
global.MutationObserver=class {constructor(f){change=f}observe(){}};
for(const native of [null,{paint:async({dark})=>{painted=dark}}]){
 const meta={};
 const nav={style:{setProperty:(k,v)=>{nav.color=v}}};
 const root={querySelectorAll:()=>[nav],classList:{contains:()=>night},style:{setProperty:(_,v)=>rendered=v}};
 bindBars(root,meta,{setStyle:async({style})=>{icons=style}},native,{addEventListener(){}});
 for(const dark of [false,true,false]){
  night=dark;change();
  assert.equal(rendered,dark?'#000000':'#ffffff');
  assert.equal(meta.content,rendered);
  assert.equal(nav.color,rendered);
  assert.equal(icons,dark?'DARK':'LIGHT');
  if(native)assert.equal(painted,dark);
 }
}
assert(readFileSync('www/coast11.css','utf8').includes('49vh,540px)!important;height:clamp(265px,49dvh'));
console.log('Theme transitions, icon contrast and legacy WebView map height OK');
