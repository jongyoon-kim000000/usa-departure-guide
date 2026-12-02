'use strict';
const PREFIX='usa-guide:'+self.registration.scope+':';
const CACHE=PREFIX+'v3';
const FILES=['./','./index.html','./manifest.json','./assets/style.css','./assets/data.js','./assets/images.js','./assets/app.js','./assets/icons/icon.svg','./assets/icons/icon-192.png','./assets/icons/icon-512.png','./assets/icons/icon-maskable-512.png','./assets/images/dma.jpg','./assets/images/aquarium.jpg','./assets/images/sixth.jpg','./assets/images/cedar.jpg','./assets/images/caddo.jpg','./assets/images/chickasaw.jpg','./assets/images/hotel.jpg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    // A release increments CACHE, so its HTML, scripts and offline assets stay together.
    const cached=await cache.match(request,{ignoreSearch:true});
    if(cached)return cached;
    try{return await fetch(request);}
    catch{if(request.mode==='navigate')return await cache.match('./index.html');return Response.error();}
  })());
});
