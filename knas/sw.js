// Keeps Knasengelska on the device. Pages and scripts: newest first, saved copy without internet.
// Voice clips: saved copy first. Raise the number when clips are recorded again.
const CLIPS = 'knas-clips-1', SHELL = 'knas-shell';
const FILES = ['./', 'data.js?v=1', 'app.js?v=1', 'manifest.webmanifest', 'icon-192.png', '../fonts/Fredoka-latin.woff2'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^knas-clips/.test(k) && k !== CLIPS).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('message', e => e.waitUntil((async () => {
  const c = await caches.open(CLIPS), todo = [];
  for (const u of e.data) if (!await c.match(u)) todo.push(u);
  await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) await c.add(todo.pop()).catch(() => { }); }));
})()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('.mp3')) e.respondWith(caches.open(CLIPS).then(async c => await c.match(e.request.url) || fetch(e.request).then(r => { if (r.status === 200) c.put(e.request.url, r.clone()); return r; })));
  else e.respondWith(caches.open(SHELL).then(c => fetch(e.request).then(r => { if (r.status === 200) c.put(e.request.url.split('#')[0], r.clone()); return r; }).catch(async () => await c.match(e.request.url) || (e.request.mode === 'navigate' ? c.match('./') : Response.error()))));
});
