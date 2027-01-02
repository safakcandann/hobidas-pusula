// Cloudflare Pages build command: node scripts/pages.cjs ; publish directory: dist
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'..'));
const sw=fs.readFileSync('sw.js','utf8');
const files=new Set(JSON.parse(sw.match(/const ASSETS=(\[.*?\]);/s)[1].replaceAll("'",'"')).map(r=>r.replace(/^\.\//,'').split('?')[0]));
for(const f of ['auth19.html','sw.js','conditions10.json','version.json'])files.add(f);
const out='dist/';
fs.mkdirSync(out,{recursive:true});
assert(!fs.readdirSync(out).length,'Build in a clean checkout with an empty dist directory');
const origin='https://hobidaspusulam.pages.dev/';
for(const f of files){
 assert(/^[\w.-]+\.(js|css|html|json|svg|png|webmanifest)$/.test(f),f);
 assert(fs.lstatSync(f).isFile(),f);
 if(!/\.(js|html|webmanifest)$/.test(f)){fs.copyFileSync(f,out+f);continue}
 let code=fs.readFileSync(f,'utf8');
 if(f==='public-social.js'){
  const old='https://safakcandann.github.io/hobidas-pusula/';
  assert.equal(code.split(old).length,3);
  code=code.replaceAll(old,origin);
 }
 if(f==='auth19.js'){
  code=code.replace("new URL('auth19.html',location.href)","new URL('auth19',location.href)");
  assert(code.includes("new URL('auth19',location.href)"));
 }
 if(f==='sw.js'){
  code=code.replace('const page=nav?', 'let page=nav?').replace(' const local=localUrls.has(href)'," if(nav&&page&&!page.includes('.')&&localUrls.has(new URL(page+'.html',root).href))page+='.html';\n const local=localUrls.has(href)");
  assert(code.includes("page+='.html'"));
 }
 if(f==='manifest.webmanifest')code=code.replaceAll('./index.html','./');
 fs.writeFileSync(out+f,code);
}
fs.writeFileSync(out+'_headers','/sw.js\n  Cache-Control: no-cache\n/version.json\n  Cache-Control: no-store\n/auth19\n  Cache-Control: no-store\n  Referrer-Policy: no-referrer\n/*\n  X-Content-Type-Options: nosniff\n');
console.log(files.size+' public files ready');
