import assert from 'node:assert/strict';
import {device03} from './device03.mjs';
const tick=()=>new Promise(r=>setTimeout(r,0));
let give,notify,report,options,code;
const cleared=[],positions=[];
const gps={
 checkPermissions:async()=>({location:'denied',coarseLocation:'granted'}),
 watchPosition:(o,f)=>{notify=f;return new Promise(resolve=>give=resolve)},
 clearWatch:async({id})=>cleared.push(id),
 getCurrentPosition:()=>new Promise((ok,no)=>report={ok,no})
};
globalThis.document={documentElement:{lang:'tr'}};
globalThis.location=new URL('capacitor://localhost/');
globalThis.fetch=async url=>{assert.equal(url,'capacitor://localhost/_capacitor_file_/test.jpg');return new Response(new Blob(['test'],{type:'image/jpeg'}))};
const asset={webPath:'capacitor://localhost/_capacitor_file_/test.jpg'};
const camera={
 checkPermissions:async()=>({camera:'prompt',photos:'limited'}),
 takePhoto:async o=>{options=o;return asset},
 chooseFromGallery:async o=>{options=o;return {results:[asset]}}
};
const scanner={scanBarcode:async o=>{assert.equal(o.vibrateOnScan,false);return {ScanResult:' 4006381333931 '}}};
const device=device03({gps,camera,scanner,photoType:0,allFormats:17});
assert.equal((await device.permissions()).location,'limited');
const geo=device.geo;
const id=geo.watchPosition(v=>positions.push(v));
geo.clearWatch(id);give('first');notify(1);await tick();
assert.deepEqual(cleared,['first']);assert.deepEqual(positions,[]);
geo.watchPosition(v=>positions.push(v));give('second');await tick();notify(2);
geo.getCurrentPosition(v=>positions.push(v));geo.stop();report.ok(4);notify(3);await tick();
assert.deepEqual(positions,[2]);assert.deepEqual(cleared,['first','second']);
geo.getCurrentPosition(()=>{},e=>code=e.code);report.no({code:'OS-PLUG-GLOC-0003'});await tick();assert.equal(code,1);
assert.equal((await device.picture(true)).type,'image/jpeg');assert(!options.saveToGallery&&!options.includeMetadata);
assert.equal((await device.picture(false)).size,4);assert.equal(options.limit,1);
camera.takePhoto=async()=>{throw {code:'OS-PLUG-CAMR-0006'}};
assert.equal(await device.picture(true),null);
camera.takePhoto=async()=>({webPath:'https://example.org/missing'});
await assert.rejects(device.picture(true));
assert.equal(await device.scan(),'4006381333931');
console.log('Native adapter: late GPS callbacks, permission errors, camera, gallery, cancel and scan OK');
