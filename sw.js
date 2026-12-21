/* Versioned static shell. No authenticated requests or location-dependent data are cached. */
const CACHE='hobidas-v4-group-14.0.1-cop1';
const ASSETS=['./calm14.css?v=14.0.1','./calm14.js?v=14.0.1','./shore13.js?v=14.0.1','./copernicus12.js?v=14.0.1','./copernicus12.json?v=14.0.1','./tidal12.css?v=14.0.1','./tidal12.js?v=14.0.1','./coast11.css?v=14.0.1','./coast11.js?v=14.0.1','./taxonomy10.json?v=14.0.1','./services10.js?v=14.0.1','./v10.css?v=14.0.1','./v10.js?v=14.0.1','./photos-v10.js?v=14.0.1','./touch17.js?v=14.0.1','./extra16.js?v=14.0.1','./mobile10.css?v=14.0.1','./mobile10.js?v=14.0.1','./release999.css?v=14.0.1','./field999.js?v=14.0.1','./account999.js?v=14.0.1','./suitability995.js?v=14.0.1','./atlas994.css?v=14.0.1','./atlas994.js?v=14.0.1','./tools994.js?v=14.0.1','./field99.js?v=14.0.1','./catalog95.js?v=14.0.1','./mera-forecast.js?v=14.0.1','./mera-forecast-ui.js?v=14.0.1','./mera-forecast.css?v=14.0.1','./public-social.js?v=14.0.1','./public-social.css?v=14.0.1','./community-social.js?v=14.0.1','./community-social.css?v=14.0.1','./catalog-tr.js?v=14.0.1','./gear-art.js?v=14.0.1','./gear-visuals.css?v=14.0.1','./game-engine.js?v=14.0.1','./game-coast.js?v=14.0.1','./game.css?v=14.0.1','./personal-spots.js?v=14.0.1','./gear-simple.js?v=14.0.1','./game-3d.js?v=14.0.1','./app-theme.css?v=14.0.1','./fishing-plan.js?v=14.0.1','./water-renderer.js?v=14.0.1','./forecast-engine.js?v=14.0.1','./water-conditions-ui.js?v=14.0.1','./backup-service.js?v=14.0.1','./shore-book.js?v=14.0.1','./bogaz-olta.html','./bogaz-olta.js?v=14.0.1','./pul-izi.html','./gizlilik.html','./magaza.js?v=14.0.1','./community-planning-ui.js?v=14.0.1','./fish-ai.js?v=14.0.1','./mobile-navigation-ui.js?v=14.0.1','./fish-catalog.js?v=14.0.1','./lesson-catalog.js?v=14.0.1','./fish-illustrations.js?v=14.0.1','./regional-guide-ui.js?v=14.0.1','./catalog-om.js?v=14.0.1','./gear-pro.js?v=14.0.1','./index.html','./catalog.js?v=14.0.1','./core.js?v=14.0.1','./app-features.js?v=14.0.1','./cloud-config.js?v=14.0.1','./cloud.js?v=14.0.1','./manifest.webmanifest','./icon.svg','./logo-192.png','./logo-512.png','./navigation-home-advice.js?v=14.0.1','./update.js?v=14.0.1','./club-tools.js?v=14.0.1','./push.js?v=14.0.1','./profile.js?v=14.0.1','./academy.js?v=14.0.1','./marine-depth.js?v=14.0.1','./lure-guide.js?v=14.0.1','./season-seed.js?v=14.0.1','./gbif-presence.js?v=14.0.1','./today-card.js?v=14.0.1','./community-week.js?v=14.0.1','./today.css?v=14.0.1'];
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
 if(!local&&!ext&&!(nav&&['index.html','bogaz-olta.html','pul-izi.html','gizlilik.html'].includes(page)))return;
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

self.addEventListener('push',event=>{let p={};try{p=event.data?.json()||{}}catch{};event.waitUntil(self.registration.showNotification('Hobidaş Pusula',{body:typeof p.body==='string'?p.body.slice(0,180):'Yeni Hobidaş bildirimi var.',icon:'./logo-192.png',data:{spot:p.page==='weather'&&/^[a-zA-Z0-9_-]{1,80}$/.test(p.spot||'')?p.spot:null,page:['club','dm','alerts','event'].includes(p.page)?p.page:'community'}}))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const url=new URL(event.notification.data?.spot?'./index.html?watch994='+encodeURIComponent(event.notification.data.spot):'./index.html?hpnotify='+ encodeURIComponent(event.notification.data?.page||'community'),self.registration.scope).href;const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const w=windows.find(w=>w.url.startsWith(self.registration.scope));if(w){try{const opened=await w.navigate(url);if(opened){await opened.focus();return}}catch{}}await self.clients.openWindow(url)})())});
