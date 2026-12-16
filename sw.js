// Offline cache for L1 Notes. Bump VERSION with every release.
const VERSION = 'l1notes-2.0.0';
const FILES = ['./', './index.html', './data.js?v=2.0.0', './manifest.json?v=2.0.0', './icon-192.png?v=2.0.0', './apple-touch-icon.png?v=2.0.0'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); });
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('l1notes-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Page: the cached shell of this version, so a new version waits for "Update now".
    e.respondWith(caches.open(VERSION).then(c => c.match('./index.html')).then(hit => hit || fetch(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; })));
});
