// Offline copy of Hain der Kristalle (registered only by the pause menu's "Offline verfügbar
// machen", src/offline.rs, which also fills the cache). Network first: online the game always
// loads the newest files (and refreshes the saved copies); offline the saved copies answer.
const CACHE = 'hdk-offline';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      // keep a saved copy fresh (whole answers only: no range parts)
      if (res.status === 200 && !req.headers.has('range') && (await cache.match(req, { ignoreSearch: true }))) {
        cache.put(req, res.clone());
      }
      return res;
    } catch (err) {
      const hit = (await cache.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? await cache.match('./') : undefined);
      if (hit) return hit;
      throw err;
    }
  })());
});
