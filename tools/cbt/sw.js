// 산업안전 CBT 서비스 워커 — 빌드 %%BUILD%%
// 인터넷이 되면 최신본을 받아 저장하고, 안 되면 저장본으로 열어요.
const CACHE = 'cbt-%%BUILD%%';
const CORE = ['./', './index.html', './app.js', './data.enc', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('cbt-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function timeout(ms){ return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) {
    if (url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com')) {
      e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { c.put(req, r.clone()); return r; }))));
    }
    return;
  }
  const keyUrl = req.mode === 'navigate' ? './index.html' : url.pathname.replace(/^.*\/cbt\//, './');
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await Promise.race([fetch(req, {cache:'no-cache'}), timeout(4000)]);
      if (r && r.ok) c.put(keyUrl, r.clone());
      return r;
    } catch (err) {
      return (await c.match(keyUrl)) || (await c.match(req, {ignoreSearch:true})) || Response.error();
    }
  })());
});
