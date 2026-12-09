'use strict';
const VERSION='2026.12.09.4';
const PREFIX='usa-guide:'+self.registration.scope+':';
const CACHE=PREFIX+'v14';
const STATE='usa-guide-state:'+self.registration.scope; // 마지막으로 보여 준 공부 칸. PREFIX로 시작하지 않아야 버전이 올라가도 지워지지 않는다
const FILES=['./','./index.html','./update.html','./manifest.json','./assets/style.css','./assets/data.js','./assets/trip.js','./assets/images.js','./assets/app.js','./assets/ready-reminder.ics','./lessons.json','./assets/icons/icon.svg','./assets/icons/icon-192.png','./assets/icons/icon-512.png','./assets/icons/icon-maskable-512.png','./assets/images/dma.jpg','./assets/images/aquarium.jpg','./assets/images/sixth.jpg','./assets/images/cedar.jpg','./assets/images/caddo.jpg','./assets/images/chickasaw.jpg','./assets/images/hotel.jpg'];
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
// 푸시: 서버는 내용 없는 신호만 보낸다. 받으면 (1) 지금 댈러스 시각 칸에 아직 안 보여 준 공부가 있으면 공부를, (2) 아니면 notices.json의 가장 최근 공지를 알림으로 띄운다(worker/src/index.js와 같은 기준).
const studyText=l=>l.kind==='english'?{title:'🗣 영어 한 마디',body:`${l.en}
${l.pron} · ${l.ko}`}:l.kind==='phone'?{title:'📱 폰 사용법 · '+l.title,body:l.body}:{title:'🗽 미국 문화 · '+l.title,body:l.body};
async function pendingStudy(){
  const url=new URL('./lessons.json',self.registration.scope);
  const lessons=await ((await (await caches.open(CACHE)).match(url))||await fetch(url,{cache:'no-store'})).json();
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:lessons.tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(Date.now()).map(x=>[x.type,x.value]));
  const date=`${p.year}-${p.month}-${p.day}`,min=(+p.hour%24)*60+ +p.minute;
  let idx=-1;lessons.slots.forEach((t,i)=>{if(+t.slice(0,2)*60+ +t.slice(3)<=min)idx=i;});
  const lesson=idx>=0&&min-(+lessons.slots[idx].slice(0,2)*60+ +lessons.slots[idx].slice(3))<90?lessons.days?.[date]?.[idx]:null; // 푸시가 늦게 와도 그 칸이 90분 안이면 보여 준다
  if(!lesson)return null;
  const id=date+'|'+lessons.slots[idx],state=await caches.open(STATE),key=new Request(self.registration.scope+'last-study');
  if(await (await state.match(key))?.text()===id)return null; // 이 칸은 이미 보여 줌 → 공지 푸시로 본다
  await state.put(key,new Response(id));
  return studyText(lesson);
}
self.addEventListener('push',event=>event.waitUntil((async()=>{
  let title='새 소식이 있어요',body='앱을 열어 확인해 주세요.',tag='guide',href='#home';
  try{
    const study=await pendingStudy().catch(()=>null);
    if(study){({title,body}=study);tag='study';href='#study';} // 같은 tag라 새 공부가 이전 공부 알림을 대체한다
    else{
      const today=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
      const list=await (await fetch(new URL('./notices.json',self.registration.scope),{cache:'no-store'})).json();
      const n=list.filter(n=>n&&n.title&&!n.tip&&n.push!==false&&typeof n.date==='string'&&n.date<=today&&(!n.until||today<=n.until)).sort((a,b)=>b.date.localeCompare(a.date))[0];
      if(n){title=n.title;body=n.body||body;tag=n.date+'|'+n.title;}
    }
  }catch{}
  await self.registration.showNotification(title,{body,tag,renotify:true,icon:'./assets/icons/icon-192.png',data:{href}});
})()));
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const h=event.notification.data?.href,href=typeof h==='string'&&h[0]==='#'?h:'#home';
  event.waitUntil((async()=>{
    const open=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(self.registration.scope));
    if(open){await open.focus();await open.navigate(self.registration.scope+href).catch(()=>{});}else await self.clients.openWindow(self.registration.scope+href);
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
