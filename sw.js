/* Versioned static shell. No authenticated requests or location-dependent data are cached. */
const CACHE='hobidas-v4-group-23.1.4-production';
const ASSETS=['./onboarding24.js?v=23.1.4','./onboarding24.css?v=23.1.4','./store-safety.js?v=23.1.4','./kosullar.html','./hesap-sil.html','./web231.js?v=23.1.4','./web231.css?v=23.1.4','./gdw10.json','./studio222.js?v=23.1.4','./studio222.css?v=23.1.4','./ui221.css?v=23.1.4','./ui221.js?v=23.1.4','./field22.css?v=23.1.4','./field22.js?v=23.1.4','./security20.js?v=23.1.4','./auth19.js?v=23.1.4','./auth19.css?v=23.1.4','./backup18.js?v=23.1.4','./premium17.css?v=23.1.4','./premium17.js?v=23.1.4','./pusula16.css?v=23.1.4','./pusula16.js?v=23.1.4','./coast15.css?v=23.1.4','./coast15.js?v=23.1.4','./calm14.css?v=23.1.4','./calm14.js?v=23.1.4','./shore13.js?v=23.1.4','./copernicus12.js?v=23.1.4','./copernicus12.json?v=23.1.4','./tidal12.css?v=23.1.4','./tidal12.js?v=23.1.4','./coast11.css?v=23.1.4','./coast11.js?v=23.1.4','./taxonomy10.json?v=23.1.4','./services10.js?v=23.1.4','./v10.css?v=23.1.4','./v10.js?v=23.1.4','./photos-v10.js?v=23.1.4','./touch17.js?v=23.1.4','./extra16.js?v=23.1.4','./mobile10.css?v=23.1.4','./mobile10.js?v=23.1.4','./release999.css?v=23.1.4','./field999.js?v=23.1.4','./account999.js?v=23.1.4','./suitability995.js?v=23.1.4','./atlas994.css?v=23.1.4','./atlas994.js?v=23.1.4','./tools994.js?v=23.1.4','./field99.js?v=23.1.4','./catalog95.js?v=23.1.4','./mera-forecast.js?v=23.1.4','./mera-forecast-ui.js?v=23.1.4','./mera-forecast.css?v=23.1.4','./public-social.js?v=23.1.4','./public-social.css?v=23.1.4','./community-social.js?v=23.1.4','./community-social.css?v=23.1.4','./catalog-tr.js?v=23.1.4','./gear-art.js?v=23.1.4','./gear-visuals.css?v=23.1.4','./game-engine.js?v=23.1.4','./game-coast.js?v=23.1.4','./game.css?v=23.1.4','./personal-spots.js?v=23.1.4','./gear-simple.js?v=23.1.4','./game-3d.js?v=23.1.4','./app-theme.css?v=23.1.4','./fishing-plan.js?v=23.1.4','./water-renderer.js?v=23.1.4','./forecast-engine.js?v=23.1.4','./water-conditions-ui.js?v=23.1.4','./backup-service.js?v=23.1.4','./shore-book.js?v=23.1.4','./bogaz-olta.html','./bogaz-olta.js?v=23.1.4','./pul-izi.html','./gizlilik.html','./magaza.js?v=23.1.4','./community-planning-ui.js?v=23.1.4','./fish-ai.js?v=23.1.4','./mobile-navigation-ui.js?v=23.1.4','./fish-catalog.js?v=23.1.4','./lesson-catalog.js?v=23.1.4','./fish-illustrations.js?v=23.1.4','./regional-guide-ui.js?v=23.1.4','./catalog-om.js?v=23.1.4','./gear-pro.js?v=23.1.4','./index.html','./catalog.js?v=23.1.4','./core.js?v=23.1.4','./app-features.js?v=23.1.4','./cloud-config.js?v=23.1.4','./cloud.js?v=23.1.4','./manifest.webmanifest','./icon.svg','./logo-192.png','./logo-512.png','./navigation-home-advice.js?v=23.1.4','./update.js?v=23.1.4','./club-tools.js?v=23.1.4','./push.js?v=23.1.4','./profile.js?v=23.1.4','./academy.js?v=23.1.4','./marine-depth.js?v=23.1.4','./lure-guide.js?v=23.1.4','./season-seed.js?v=23.1.4','./gbif-presence.js?v=23.1.4','./today-card.js?v=23.1.4','./community-week.js?v=23.1.4','./today.css?v=23.1.4'];
const external=[
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.0/css/all.min.css',
 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.0/webfonts/fa-solid-900.woff2',
 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.0/webfonts/fa-regular-400.woff2',
 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'
];
const localUrls=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
const externalUrls=new Set(external);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
 // Optional dependencies must never prevent the local application shell from installing.
 await Promise.allSettled(external.map(async url=>{
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),3500);
  try{const r=await fetch(url,{mode:'cors',credentials:'omit',signal:abort.signal});if(r.ok&&!r.redirected)await cache.put(url,r)}finally{clearTimeout(timer)}
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith('hobidas-v4-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET'||req.headers.has('authorization'))return;
 const url=new URL(req.url),href=url.href;
 const root=new URL(self.registration.scope),sameScope=url.origin===root.origin&&url.pathname.startsWith(root.pathname);
 const nav=req.mode==='navigate'&&sameScope;
 const page=nav?(url.pathname===root.pathname?'index.html':url.pathname.slice(root.pathname.length)):null;
 const local=localUrls.has(href),ext=externalUrls.has(href)&&['script','style','font'].includes(req.destination);
 if(!local&&!ext&&!(nav&&['index.html','bogaz-olta.html','pul-izi.html','gizlilik.html','kosullar.html','hesap-sil.html'].includes(page)))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const fallback=()=>cache.match(nav?'./'+page:req).then(r=>r||Response.error());
  // Versioned scripts and styles stay consistent with the installed shell.
  if(local&&!nav){const hit=await cache.match(req);if(hit)return hit;}
  if(ext&&href!=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'){const hit=await cache.match(req);if(hit)return hit;}
  try{
   const res=await (nav?fetch(req,{cache:'no-cache'}):fetch(req));
   if(res.status>=500)return (await cache.match(nav?'./'+page:req))||res;
   if((local&&!nav||ext)&&res.ok&&!res.redirected){try{await cache.put(req,res.clone())}catch{}}
   return res;
  }catch{return fallback()}
 })());
});

self.addEventListener('message',e=>{if(e.data?.type==='HP_SKIP_WAITING')self.skipWaiting()});

const quietKey=new URL('./quiet22',self.registration.scope).href;
self.addEventListener('message',e=>{
 const p=e.data;
 if(p?.type!=='QUIET22'||![p.from,p.to].every(v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v)))return;
 e.waitUntil(caches.open('hp-quiet22').then(c=>c.put(quietKey,new Response(JSON.stringify({on:!!p.on,from:p.from,to:p.to})))))
});
async function quiet22(){
 try{
  const res=await (await caches.open('hp-quiet22')).match(quietKey);
  if(!res)return false;
  const {on,from,to}=await res.json(),date=new Date(),now=String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0');
  return on&&(from<to?now>=from&&now<to:from!==to&&(now>=from||now<to))
 }catch{return false}
}
self.addEventListener('push',event=>{let p={};try{p=event.data?.json()||{}}catch{};event.waitUntil(quiet22().then(silent=>self.registration.showNotification('Hobidaş Pusulam',{...(silent?{silent:true}:{}),body:typeof p.body==='string'?p.body.slice(0,180):'Yeni Hobidaş bildirimi var.',icon:'./logo-192.png',data:{spot:p.page==='weather'&&/^[a-zA-Z0-9_-]{1,80}$/.test(p.spot||'')?p.spot:null,page:['club','dm','alerts','event'].includes(p.page)?p.page:'community'}})))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const url=new URL(event.notification.data?.spot?'./index.html?watch994='+encodeURIComponent(event.notification.data.spot):'./index.html?hpnotify='+ encodeURIComponent(event.notification.data?.page||'community'),self.registration.scope).href;const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const w=windows.find(w=>w.url.startsWith(self.registration.scope));if(w){try{const opened=await w.navigate(url);if(opened){await opened.focus();return}}catch{}}await self.clients.openWindow(url)})())});
