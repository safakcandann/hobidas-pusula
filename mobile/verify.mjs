import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read=f=>fs.readFileSync(f,'utf8');
const conf=JSON.parse(read('capacitor.config.json'));
assert.equal(conf.appId,'com.hobidas.pusula');
assert(!conf.server?.url);
for(const dir of ['www','ios/App/App/public','android/app/src/main/assets/public']){
 const page=read(dir+'/index.html');
 assert.equal(JSON.parse(read(dir+'/version.json')).version,'1.0.0');
 assert(!fs.existsSync(dir+'/sw.js'));
 assert(!read(dir+'/app-features.js').includes('serviceWorker.register'));
 assert(!page.includes('game-3d.js'));
 assert(page.includes('bridge.js'));
 for(const f of page.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/gi)){
  const file=f[1].split('?')[0];
  assert(!/^https?:/.test(file),file);
  assert(fs.existsSync(dir+'/'+file),file);
  if(file.endsWith('.js'))new vm.Script(read(dir+'/'+file),{filename:file});
 }
 console.log(dir,'local shell OK');
}
assert(read('ios/App/App/Info.plist').includes('NSLocationWhenInUseUsageDescription'));
assert(read('android/app/src/main/AndroidManifest.xml').includes('android.permission.CAMERA'));
const scheme=conf.appId;
const manifest=read('android/app/src/main/AndroidManifest.xml');
const plist=read('ios/App/App/Info.plist');
assert(manifest.includes('android:scheme="'+scheme+'" android:host="auth" android:path="/callback"'));
assert(plist.includes('<key>CFBundleURLSchemes</key>') && plist.includes('<string>'+scheme+'</string>'));
assert(read('www/bridge.js').includes(scheme+'://auth/callback'));
assert(read('www/auth19.js').includes('const external=await providers()'));
assert(read('ios/App/CapApp-SPM/Package.swift').includes('CapacitorBrowser'));
assert(read('android/capacitor.settings.gradle').includes('capacitor-browser'));
console.log('Native OAuth schemes, browser plugin and provider discovery OK');
