'use strict';
const VERSION='2026.12.05.3';
const PREFIX='usa-guide:'+self.registration.scope+':';
const CACHE=PREFIX+'v6';
const FILES=['./','./index.html','./update.html','./manifest.json','./assets/style.css','./assets/data.js','./assets/trip.js','./assets/images.js','./assets/app.js','./assets/ready-reminder.ics','./assets/icons/icon.svg','./assets/icons/icon-192.png','./assets/icons/icon-512.png','./assets/icons/icon-maskable-512.png','./assets/images/dma.jpg','./assets/images/aquarium.jpg','./assets/images/sixth.jpg','./assets/images/cedar.jpg','./assets/images/caddo.jpg','./assets/images/chickasaw.jpg','./assets/images/hotel.jpg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>event.waitUntil((async()=>{
  if(event.data?.type==='CHECK_CACHE'){
    const cache=await caches.open(CACHE),missing=[];
    for(const file of FILES)if(!await cache.match(new URL(file,self.registration.scope)))missing.push(file);
    event.ports[0]?.postMessage({version:VERSION,count:FILES.length,missing});
  }
  if(event.data?.type==='REFRESH_WINDOWS'){
    const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of clients){if(!client.url.startsWith(self.registration.scope)||new URL(client.url).pathname.endsWith('/update.html'))continue;await client.navigate(client.url);}
    event.ports[0]?.postMessage({refreshed:true});
  }
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(new URL(request.url).pathname.endsWith('/update.html')){
      try{const response=await fetch(request,{cache:'no-store'});if(response.ok)return response;}catch{}
    }
    // A release increments CACHE, so its HTML, scripts and offline assets stay together.
    const cached=await cache.match(request,{ignoreSearch:true});
    if(cached)return cached;
    try{return await fetch(request);}
    catch{if(request.mode==='navigate')return await cache.match('./index.html');return Response.error();}
  })());
});
