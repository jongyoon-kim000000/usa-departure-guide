'use strict';
const VERSION='2026.12.06.1';
const PREFIX='usa-guide:'+self.registration.scope+':';
const CACHE=PREFIX+'v8';
const FILES=['./','./index.html','./update.html','./manifest.json','./assets/style.css','./assets/data.js','./assets/trip.js','./assets/images.js','./assets/app.js','./assets/ready-reminder.ics','./assets/icons/icon.svg','./assets/icons/icon-192.png','./assets/icons/icon-512.png','./assets/icons/icon-maskable-512.png','./assets/images/dma.jpg','./assets/images/aquarium.jpg','./assets/images/sixth.jpg','./assets/images/cedar.jpg','./assets/images/caddo.jpg','./assets/images/chickasaw.jpg','./assets/images/hotel.jpg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(key=>key.startsWith(PREFIX)&&key!==CACHE);
  await Promise.all(old.map(key=>caches.delete(key)));
  await self.clients.claim();
  // 업데이트로 켜진 경우, 열려 있는 옛 화면을 바로 새 화면으로 바꾼다(v3 이전 앱은 스스로 못 한다).
  // 주소에 쿼리를 붙이는 이유: 해시(#메뉴)만 있는 같은 주소로 이동하면 새로 고침이 되지 않는다.
  if(old.length)for(const client of await self.clients.matchAll({type:'window'})){
    const url=new URL(client.url);
    if(client.url.startsWith(self.registration.scope)&&!url.pathname.endsWith('/update.html')){url.searchParams.set('updated',VERSION);client.navigate(url.href).catch(()=>{});}
  }
})()));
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
