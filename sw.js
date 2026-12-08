'use strict';
const VERSION='2026.12.08.1';
const PREFIX='usa-guide:'+self.registration.scope+':';
const CACHE=PREFIX+'v10';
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
// 푸시: 서버는 내용 없는 신호만 보낸다. 받으면 notices.json을 읽어 오늘 보이는 가장 최근 공지를 알림으로 띄운다(worker/src/index.js와 같은 기준).
self.addEventListener('push',event=>event.waitUntil((async()=>{
  let title='새 소식이 있어요',body='앱을 열어 확인해 주세요.',tag='guide';
  try{
    const today=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
    const list=await (await fetch(new URL('./notices.json',self.registration.scope),{cache:'no-store'})).json();
    const n=list.filter(n=>n&&n.title&&!n.tip&&n.push!==false&&typeof n.date==='string'&&n.date<=today&&(!n.until||today<=n.until)).sort((a,b)=>b.date.localeCompare(a.date))[0];
    if(n){title=n.title;body=n.body||body;tag=n.date+'|'+n.title;}
  }catch{}
  await self.registration.showNotification(title,{body,tag,renotify:true,icon:'./assets/icons/icon-192.png'});
})()));
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const open=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(self.registration.scope));
    if(open)await open.focus();else await self.clients.openWindow(self.registration.scope+'#home');
  })());
});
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
