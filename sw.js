/* Versioned static shell. No authenticated requests or location-dependent data are cached. */
const CACHE='hobidas-v4-group-9.9.10-atlas';
const ASSETS=['./mobile10.css?v=9.9.10','./mobile10.js?v=9.9.10','./release999.css?v=9.9.10','./field999.js?v=9.9.10','./account999.js?v=9.9.10','./suitability995.js?v=9.9.10','./atlas994.css?v=9.9.10','./atlas994.js?v=9.9.10','./tools994.js?v=9.9.10','./field99.js?v=9.9.10','./catalog95.js?v=9.9.10','./mera-forecast.js?v=9.9.10','./mera-forecast-ui.js?v=9.9.10','./mera-forecast.css?v=9.9.10','./public-social.js?v=9.9.10','./public-social.css?v=9.9.10','./community-social.js?v=9.9.10','./community-social.css?v=9.9.10','./catalog-tr.js?v=9.9.10','./gear-art.js?v=9.9.10','./gear-visuals.css?v=9.9.10','./game-engine.js?v=9.9.10','./game-coast.js?v=9.9.10','./game.css?v=9.9.10','./personal-spots.js?v=9.9.10','./gear-simple.js?v=9.9.10','./game-3d.js?v=9.9.10','./app-theme.css?v=9.9.10','./fishing-plan.js?v=9.9.10','./water-renderer.js?v=9.9.10','./forecast-engine.js?v=9.9.10','./water-conditions-ui.js?v=9.9.10','./backup-service.js?v=9.9.10','./shore-book.js?v=9.9.10','./bogaz-olta.html','./bogaz-olta.js?v=9.9.10','./pul-izi.html','./magaza.js?v=9.9.10','./community-planning-ui.js?v=9.9.10','./fish-ai.js?v=9.9.10','./mobile-navigation-ui.js?v=9.9.10','./fish-catalog.js?v=9.9.10','./lesson-catalog.js?v=9.9.10','./fish-illustrations.js?v=9.9.10','./regional-guide-ui.js?v=9.9.10','./catalog-om.js?v=9.9.10','./gear-pro.js?v=9.9.10','./index.html','./catalog.js?v=9.9.10','./core.js?v=9.9.10','./app-features.js?v=9.9.10','./cloud-config.js?v=9.9.10','./cloud.js?v=9.9.10','./manifest.webmanifest','./icon.svg','./logo-192.png','./logo-512.png','./navigation-home-advice.js?v=9.9.10','./update.js?v=9.9.10','./club-tools.js?v=9.9.10','./push.js?v=9.9.10','./profile.js?v=9.9.10','./academy.js?v=9.9.10','./marine-depth.js?v=9.9.10'];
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
 if(!local&&!ext&&!(nav&&['index.html','bogaz-olta.html','pul-izi.html'].includes(page)))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const fallback=()=>cache.match(nav?'./'+page:req).then(r=>r||Response.error());
  // Versioned scripts and styles stay consistent with the installed shell.
  if(local&&!nav){const hit=await cache.match(req);if(hit)return hit;}
  if(ext&&href!=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'){const hit=await cache.match(req);if(hit)return hit;}
  try{
   const res=await fetch(req);
   if(res.status>=500)return (await cache.match(nav?'./'+page:req))||res;
   if((local&&!nav||ext)&&res.ok&&!res.redirected){try{await cache.put(req,res.clone())}catch{}}
   return res;
  }catch{return fallback()}
 })());
});

self.addEventListener('message',e=>{if(e.data?.type==='HP_SKIP_WAITING')self.skipWaiting()});

self.addEventListener('push',event=>{let p={};try{p=event.data?.json()||{}}catch{};event.waitUntil(self.registration.showNotification('Hobidaş Pusula',{body:typeof p.body==='string'?p.body.slice(0,180):'Yeni Hobidaş bildirimi var.',icon:'./logo-192.png',data:{spot:p.page==='weather'&&/^[a-zA-Z0-9_-]{1,80}$/.test(p.spot||'')?p.spot:null,page:['club','dm','alerts','event'].includes(p.page)?p.page:'community'}}))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const url=new URL(event.notification.data?.spot?'./index.html?watch994='+encodeURIComponent(event.notification.data.spot):'./index.html?hpnotify='+ encodeURIComponent(event.notification.data?.page||'community'),self.registration.scope).href;const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const w=windows.find(w=>w.url.startsWith(self.registration.scope));if(w){await w.navigate(url);await w.focus()}else await self.clients.openWindow(url)})())});
