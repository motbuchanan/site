/* Rookery service worker — offline copy of the checklist.
   Pages load network-first so a new upload shows up on the next open;
   the saved copy is only used when there is no connection. */
const CACHE = 'rookery-v1.15.3';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  // cache:'reload' skips the browser's HTTP cache so we never save a stale page
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.indexOf('rookery-') === 0 && k !== CACHE).map((k) => caches.delete(k)))) // only Rookery's own old copies; other apps on the site keep theirs
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only same-origin; eBay/Google lookups pass straight through.
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has('vc')) return; // version checks always go to the network, never cached

  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  if (isPage) {
    // Network first: always try the live page, fall back to the saved copy offline.
    e.respondWith(
      // (a navigate-mode Request can't be re-wrapped with options, so fetch by URL)
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  // Icons and manifest: saved copy first, network to fill gaps.
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }))
  );
});
