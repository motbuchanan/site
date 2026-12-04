/* Reframe service worker - offline shell.
   Bump CACHE on every reframe.html change so old copies never stick. */
const CACHE = 'reframe-v1_8_3';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './reframe-icon-192.png',
  './reframe-icon-512.png'
];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k.indexOf('reframe-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('message', function(e){ if(e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', function(e){
  if(/[?&](vc|nc|cb|check|upd|_)=/.test(e.request.url)) return; /* version checks always go to the network and are never stored (Dec 4 2026) */
  var req = e.request;
  if(req.method !== 'GET') return;
  try{ if(new URL(req.url).searchParams.has('vc')) return; }catch(err){} // version checks always go to the network, never cached
  var isPage = req.mode === 'navigate' || (req.headers.get('accept')||'').indexOf('text/html') > -1;
  if(isPage){
    // network-first so an updated page is never masked by a stale cache
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); });
        return res;
      }).catch(function(){ return caches.match(req).then(function(m){ return m || caches.match('./index.html'); }); })
    );
  } else {
    // cache-first for icons and manifest
    e.respondWith(caches.match(req).then(function(m){ return m || fetch(req); }));
  }
});
