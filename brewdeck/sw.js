/* The Brew Deck service worker
   RULE: CACHE version must match the index.html version badge on every deploy. */
const CACHE = 'brewdeck-v6.2.4';

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  '../fonts/fonts.css',
  '../fonts/playfair-display.woff2',
  '../fonts/playfair-display-italic.woff2',
  '../fonts/dm-sans.woff2',
  '../fonts/dm-mono-400.woff2',
  '../fonts/dm-mono-500.woff2',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.indexOf('brewdeck-') === 0 && k !== CACHE) // only Brew Deck's own old copies; other apps on the site keep theirs
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  if(/[?&](vc|nc|cb|check|upd|_)=/.test(e.request.url)) return; /* version checks always go to the network and are never stored (Dec 4 2026) */
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.searchParams.has('vc')) return; // version checks always go to the network, never cached


  // Navigations: network-first so a cache-bumped deploy lands, offline falls back to shell
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Same-origin assets: cache-first, backfill from network
  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(e.request).then(
        (hit) =>
          hit ||
          fetch(e.request).then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(e.request, copy));
            }
            return res;
          })
      )
    );
  }
});
