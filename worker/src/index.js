// 푸시 알림 워커(Cloudflare, 무료). 아버님 폰의 알림 주소(endpoint)만 받아 두었다가
// notices.json에 새 공지가 생기면 "내용 없는 푸시"를 보낸다. 내용은 보내지 않아 암호화가 필요 없다.
// 폰의 sw.js가 푸시를 받으면 notices.json을 직접 읽어 알림 글을 만든다.
const enc = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const HOSTS = /(^|\.)(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/; // 이 밖의 주소로는 보내지 않는다
const MAX_SUBS = 20;
const koreaDate = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const noticeId = n => `${n.date}|${n.title}`;
// sw.js의 push 처리와 같은 기준: 오늘 보이는 공지(팁 제외, push:false 제외)
const activeNotices = list => {
  const today = koreaDate();
  return (Array.isArray(list) ? list : []).filter(n => n && typeof n === 'object' && n.title && !n.tip && n.push !== false && typeof n.date === 'string' && n.date <= today && (!n.until || today <= n.until));
};

async function vapidHeader(env, endpoint) {
  const head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.VAPID_SUBJECT })));
  const key = await crypto.subtle.importKey('jwk', JSON.parse(env.VAPID_JWK), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head + '.' + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`;
}

async function subKey(endpoint) {
  return 's:' + b64u(await crypto.subtle.digest('SHA-256', enc.encode(endpoint)));
}

const validEndpoint = e => { try { const u = new URL(e); return u.protocol === 'https:' && HOSTS.test(u.hostname) && e.length < 1000; } catch { return false; } };

export async function pushAll(env, opt = {}) {
  let sent = 0, removed = 0;
  const { keys } = await env.SUBS.list({ prefix: 's:', limit: MAX_SUBS });
  for (const { name } of keys) {
    const endpoint = await env.SUBS.get(name);
    if (!endpoint) continue;
    let status = 0;
    try { status = (await fetch(endpoint, { method: 'POST', headers: { Authorization: await vapidHeader(env, endpoint), TTL: opt.ttl || '86400', Urgency: opt.urgency || 'high', ...(opt.topic && { Topic: opt.topic }) } })).status; } catch { /* 일시 오류: 다음 기회에 */ }
    if (status === 404 || status === 410) { await env.SUBS.delete(name); removed++; }
    else if (status >= 200 && status < 300) sent++;
  }
  return { sent, removed };
}

export async function checkNotices(env) {
  const res = await fetch(env.NOTICES_URL + '?t=' + Date.now(), { cf: { cacheTtl: 0 } });
  if (!res.ok) return { checked: false };
  const ids = activeNotices(await res.json()).map(noticeId);
  const seenRaw = await env.SUBS.get('seen');
  let result = { pushed: false };
  if (seenRaw !== null) { // 첫 실행에는 지금 있는 공지를 알리지 않는다
    const seen = new Set(JSON.parse(seenRaw));
    if (ids.some(id => !seen.has(id))) result = { pushed: true, ...await pushAll(env) };
  }
  await env.SUBS.put('seen', JSON.stringify(ids)); // 보내다 오류가 나면 여기 오기 전에 멈춰 다음 주기에 다시 시도
  return result;
}

// 매일 공부 알림: lessons.json의 slots(댈러스 현지 시각)마다 한 번, 그 칸에 내용이 있을 때만 보낸다.
// 푸시 서비스에 같은 Topic(study)으로 쌓인 못 받은 알림은 하나로 합쳐진다.
const zoned = (ms, tz) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(ms).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: (+p.hour % 24) * 60 + +p.minute };
};
// 지금 시각 이하의 가장 늦은 슬롯(sw.js·app.js와 같은 규칙)
export function dueSlot(lessons, ms) {
  const { date, min } = zoned(ms, lessons.tz);
  let found = null;
  lessons.slots.forEach((s, idx) => { const m = +s.slice(0, 2) * 60 + +s.slice(3); if (m <= min) found = { date, idx, slot: s, age: min - m }; });
  return found;
}

export async function checkLessons(env, now = Date.now()) {
  const res = await fetch(env.LESSONS_URL + '?t=' + now, { cf: { cacheTtl: 0 } });
  if (!res.ok) return { checked: false };
  const lessons = await res.json();
  const due = dueSlot(lessons, now);
  if (!due || due.age >= 30 || !lessons.days?.[due.date]?.[due.idx]) return { pushed: false }; // 밀린 슬롯은 보내지 않는다
  const id = due.date + '|' + due.slot;
  if (await env.SUBS.get('lesson_last') === id) return { pushed: false };
  await env.SUBS.put('lesson_last', id); // 먼저 기록: 두 번 보내지 않는다(최대 한 번)
  return { pushed: true, ...await pushAll(env, { ttl: '3600', urgency: 'normal', topic: 'study' }) };
}

export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ORIGIN, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', Vary: 'Origin' };
    const out = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    const path = new URL(req.url).pathname;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return out(200, { ok: true });
    if (path === '/send') { // 사용자가 지금 바로 알림을 보내 볼 때(관리 토큰 필요)
      if (!env.ADMIN_TOKEN || req.headers.get('Authorization') !== 'Bearer ' + env.ADMIN_TOKEN) return out(401, { error: 'unauthorized' });
      return out(200, await pushAll(env));
    }
    if (path !== '/subscribe' && path !== '/unsubscribe') return out(404, { error: 'not found' });
    if (req.headers.get('Origin') !== env.ORIGIN) return out(403, { error: 'origin' });
    let endpoint = '';
    try { endpoint = String((await req.json()).endpoint || ''); } catch { /* 아래에서 거절 */ }
    if (!validEndpoint(endpoint)) return out(400, { error: 'endpoint' });
    const key = await subKey(endpoint);
    if (path === '/unsubscribe') { await env.SUBS.delete(key); return out(200, { ok: true }); }
    if (await env.SUBS.get(key) === null && (await env.SUBS.list({ prefix: 's:', limit: MAX_SUBS })).keys.length >= MAX_SUBS) return out(429, { error: 'full' });
    await env.SUBS.put(key, endpoint);
    return out(200, { ok: true });
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(Promise.allSettled([checkNotices(env), checkLessons(env, event?.scheduledTime || Date.now())])); }, // 한쪽이 실패해도 다른 쪽은 돈다
};
