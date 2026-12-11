/* Pocket Shark service worker: cache the app shell for offline launch, network-first on the page so updates land. */
var CACHE = 'pocketshark-v1.3.8';
var ASSETS = ['./', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './face-dot.jpg', './face-benny.jpg', './face-mari.jpg', './face-hank.jpg', './face-ruth.jpg', './face-silas.jpg',
  './face-charlie.jpg', './face-dontae.jpg', './face-yuki.jpg', './face-vince.jpg',
  './room-basement.jpg', './room-dive.jpg', './room-hall.jpg', './room-arena.jpg', './room-club.jpg', './room-legion.jpg',
  '../fonts/fonts.css', '../fonts/archivo.woff2', '../fonts/jetbrains-mono.woff2'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS).catch(function () {}); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k.indexOf('pocketshark-') === 0 && k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', function (e) {
  if(/[?&](vc|nc|cb|check|upd|_)=/.test(e.request.url)) return; /* version checks always go to the network and are never stored (Dec 4 2026) */
  var req = e.request; if (req.method !== 'GET') return;
  var url; try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;
  if (url.searchParams.has('vc') || url.searchParams.has('cb')) return; /* version checks always go to the network, never cached */
  var isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') > -1;
  if (isHTML) {
    e.respondWith(fetch(req.url, { cache: 'no-store' }).then(function (r) {
      var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put('./index.html', cp); });
      return r;
    }).catch(function () { return caches.match('./index.html').then(function (m) { return m || caches.match('./'); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (cached) {
    var net = fetch(req).then(function (r) {
      if (r && r.status === 200) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); }
      return r;
    }).catch(function () { return cached; });
    return cached || net;
  }));
});
