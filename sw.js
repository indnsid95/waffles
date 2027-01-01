// Serves the stored copy of the game first. update.js decides when to replace that copy.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || r.cache === 'reload' || r.cache === 'no-store' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open('waffles').then(async c => (await c.match(r, { ignoreSearch: true })) || fetch(r)));
});
