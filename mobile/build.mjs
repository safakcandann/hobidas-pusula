// The web source now contains the stock, marine and forecast integrations.
import {atlas} from './atlas.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import sharp from 'sharp';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const read=p=>fs.readFileSync(p,'utf8');
const version=JSON.parse(read('package.json')).version;
const web=JSON.parse(read('../version.json')).version;
const files=JSON.parse(read('../sw.js').match(/const ASSETS=(\[.*?\]);/s)[1].replaceAll("'",'"'));
const out='www/';
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out+'vendor',{recursive:true});
atlas(out);
const copy=(src,dest)=>fs.cpSync('node_modules/'+src,out+'vendor/'+dest,{recursive:true});
copy('leaflet/dist','leaflet');
copy('leaflet/LICENSE','leaflet/LICENSE');
copy('@fortawesome/fontawesome-free/css/all.min.css','css/all.min.css');
copy('@fortawesome/fontawesome-free/webfonts','webfonts');
copy('@fortawesome/fontawesome-free/LICENSE.txt','fontawesome-LICENSE.txt');
copy('@supabase/supabase-js/dist/umd/supabase.js','supabase.js');
fs.copyFileSync('beta.css',out+'beta.css');
const services=new Set((process.env.HP_MOBILE_SERVICES||'').split(','));
if(services.has('android')&&!fs.existsSync('android/app/google-services.json'))throw Error('Firebase config missing');
const define={
 EMAIL_CLOSE:String(services.has('close')),
 ANDROID_REMOTE:String(services.has('android')),
 IOS_REMOTE:String(services.has('ios')),
 IOS_PUSH_TEST:String(process.env.HP_PUSH_TEST==='ios'),
 ANDROID_PUSH_TEST:String(process.env.HP_PUSH_TEST==='android'&&fs.existsSync('android/app/google-services.json'))
};
await build({define,entryPoints:['bridge.js'],bundle:true,minify:true,outfile:out+'bridge.js',platform:'browser',target:'es2020'});
function replace(s,a,b){
 if(!s.includes(a))throw Error('Missing web integration point: '+a);
 return s.replace(a,b)
}
for(const ref of [...files,'./auth19.html','./conditions10.json']){
 const name=ref.slice(2).split('?')[0];
 if(!/^[\w.-]+\.(js|html|css|png|webmanifest|svg|json)$/.test(name))throw Error(name);
 const src='../'+name;
 if(name.endsWith('.css')){
  // Android WebView 99 ignores an entire declaration containing dvh.
  const css=read(src).replace(/([\w-]+\s*:[^{};]*?\d+dvh[^{};]*)(?=[;}])/gi,
   rule=>rule.replace(/dvh/gi,'vh')+';'+rule);
  fs.writeFileSync(out+name,css);
  continue
 }
 if(!/\.(html|js|webmanifest)$/.test(name)){fs.copyFileSync(src,out+name);continue}
 let content=read(src);
 if(name.endsWith('.html')){
  content=content.replace(/<link [^>]*https:\/\/(fonts\.|cdn\.jsdelivr)[^>]*>/g,'')
    .replaceAll('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','vendor/leaflet/leaflet.js')
    .replaceAll('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','vendor/leaflet/leaflet.css')
    .replaceAll('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.0/css/all.min.css','vendor/css/all.min.css')
    .replaceAll('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2','vendor/supabase.js')
    .replaceAll(' vendor/leaflet/leaflet.js','').replaceAll(' vendor/supabase.js','')
    .replaceAll('V'+web,'V'+version);
 }
 if(name==='index.html'){
  content=replace(content,'name="hp-release" content="'+web+'"','name="hp-release" content="'+version+'"');
  content=replace(content,'</head>','<link rel="stylesheet" href="beta.css"><script src="bridge.js"></script></head>');
 }
 if(name==='app-features.js')content=replace(content,"if(location.protocol!=='file:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)",'');
 if(name==='field22.js')content=replace(content,'navigator.vibrate?.(28)','window.hpTouchMobile?.()');
 if(name==='premium17.js')content=replace(content,'Hobidaş Pusulam · '+web,'Hobidaş Pusulam · '+version);
 if(name==='update.js')content=content.split('function banner(')[0]+"window.hpCheckUpdate=async manual=>{if(manual)window.showToast?.('Mobil V'+VERSION+' Beta3')};})();";
 if(name==='auth19.js'&&!content.includes('hpOAuth02'))throw Error('Missing mobile auth handler');
 content=content.replace(/Hobidaş Pusula(?![a-z])/g,'Hobidaş Pusulam')
                .replace(/HOBİDAŞ PUSULA(?![A-Z])/g,'HOBİDAŞ PUSULAM');
 fs.writeFileSync(out+name,name==='web231.js'?content.replace('else window.hp3=', 'else window.hp3??='):content);
}
fs.writeFileSync(out+'version.json',JSON.stringify({version,stage:'Beta3',web}));
const logo='../logo-512.png',bg='#ffffff';
async function png(file,size,ratio=1){
 fs.mkdirSync(path.dirname(file),{recursive:true});
 const width=Math.round(size*ratio),pad=Math.floor((size-width)/2);
 await sharp(logo).resize(width,width).flatten({background:bg}).extend({top:pad,left:pad,right:size-width-pad,bottom:size-width-pad,background:bg}).png().toFile(file);
}
const icons='ios/App/App/Assets.xcassets/';
await png(icons+'AppIcon.appiconset/AppIcon-512@2x.png',1024);
for(const file of JSON.parse(read(icons+'Splash.imageset/Contents.json')).images)await png(icons+'Splash.imageset/'+file.filename,2732,.16);
const res='android/app/src/main/res/';
for(const [dpi,size] of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192})){
 const prefix=res+'mipmap-'+dpi+'/ic_launcher';
 await png(prefix+'.png',size);
 await png(prefix+'_round.png',size);
 await png(prefix+'_foreground.png',size*2.25,.6);
}
for(const dir of fs.readdirSync(res).filter(s=>s==='drawable'||/^drawable-(port|land)-/.test(s)))await png(res+dir+'/splash.png',1024,.24);
console.log('Hobidaş Pusulam',version,'· web',web,'· local assets ready');
