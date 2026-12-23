'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const version=JSON.parse(read('version.json')).version,sw=read('sw.js');
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.js'));
for(const f of files)new vm.Script(read(f),{filename:f});
const assets=JSON.parse(sw.match(/const ASSETS=(\[.*?\]);/s)[1].replaceAll("'",'"'));
assert.equal(assets.length,new Set(assets).size);
for(const ref of assets)assert(fs.existsSync(path.join(dir,ref.split('?')[0])),ref);
assert(sw.includes('hobidas-v4-group-'+version));assert(read('index.html').includes('name="hp-release" content="'+version+'"'));
for(const page of ['index.html','bogaz-olta.html','auth19.html']){
 const html=read(page);
 for(const match of html.matchAll(/(?:src|href)="((?:\.\/)?[^"\s:/]+\.(?:css|js)(?:\?[^"]*)?)"/gi)){
  const ref='./'+match[1].replace(/^\.\//,'');assert(assets.includes(ref),ref);assert(ref.endsWith('?v='+version),ref)
 }
}
const game=read('bogaz-olta.html'),ids=[...game.matchAll(/\bid="(.+?)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
for(const m of read('bogaz-olta.js').matchAll(/\$\('([^']+)'\)/g))assert(ids.includes(m[1]),m[1]);
const sandbox={window:{}};for(const f of ['game-engine.js','game-coast.js','game-3d.js'])vm.runInNewContext(read(f),sandbox);
assert.equal(typeof sandbox.window.HPGame3D?.create,'function');assert.equal(typeof sandbox.window.Coast?.panorama,'function');
assert.equal(sandbox.Bosphorus.sites.length,7);assert.equal(sandbox.Bosphorus.create().s.dist,0);
console.log('Release',version,files.length,'JS and',assets.length,'local cache entries checked');
