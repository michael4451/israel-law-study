const CACHE = 'israel-law-study', FILES = { ...SHELL, ...LAWS }, BASE = new URL('./', self.location).href;
const key = f => BASE + f + '?h=' + FILES[f];
async function grab(f) { // שומר עותק נקי, בלי סימון של הפניה מחדש
  const r = await fetch(BASE + f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f + ' ' + r.status);
  const c = await caches.open(CACHE), copy = new Response(await r.blob(), { headers: r.headers }); await c.put(key(f), copy.clone()); return copy;
}
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(CACHE); await Promise.all(Object.keys(SHELL).map(async f => await c.match(key(f)) || grab(f))); if (!self.registration.active) self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(CACHE), ok = new Set(Object.keys(FILES).map(key)); for (const r of await c.keys()) if (!ok.has(r.url)) await c.delete(r); await self.clients.claim(); })()));
self.addEventListener('message', e => {
  if (e.data === 'skip') self.skipWaiting();
  if (e.data === 'status') e.waitUntil((async () => { const c = await caches.open(CACHE), have = new Set((await c.keys()).map(r => r.url)), all = Object.keys(FILES); e.ports[0].postMessage({ version: VERSION, total: all.length, missing: all.filter(f => !have.has(key(f))) }); })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(BASE)) return;
  const f = decodeURI(new URL(e.request.url).pathname.slice(new URL(BASE).pathname.length)) || 'index.html'; if (!FILES[f]) return;
  e.respondWith((async () => { const c = await caches.open(CACHE); return await c.match(key(f)) || grab(f); })());
});
