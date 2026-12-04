/* Side Boss service worker */
var CACHE="sideboss-v0.8.2";
var ASSETS=["./","./index.html","./manifest.webmanifest","./version.json","./icon-192.png","./icon-512.png","./icon-512-maskable.png","./apple-touch-icon.png"];
self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS).catch(function(){}); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ if(k.indexOf("sideboss-")===0 && k!==CACHE) return caches.delete(k); })); /* only Side Boss's own old copies */
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("message", function(e){ if(e.data&&e.data.type==="SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", function(e){
  if(/[?&](vc|nc|cb|check|upd|_)=/.test(e.request.url)) return; /* version checks always go to the network and are never stored (Dec 4 2026) */
  var req=e.request;
  if(req.method!=="GET") return;
  var url;
  try{ url=new URL(req.url); }catch(err){ return; }
  if(url.origin!==location.origin) return;
  if(url.searchParams.has("vc")||url.searchParams.has("ts")) return; /* version checks always go to the network, never cached */
  var isHTML = req.mode==="navigate" || (req.headers.get("accept")||"").indexOf("text/html")>-1;
  if(isHTML){
    /* network-first, no-store: a push shows up on next open */
    e.respondWith(
      fetch(req.url,{cache:"no-store"}).then(function(r){
        var cp=r.clone(); caches.open(CACHE).then(function(c){ c.put("./index.html", cp); });
        return r;
      }).catch(function(){
        return caches.match("./index.html").then(function(m){ return m || caches.match("./"); });
      })
    );
    return;
  }
  /* stale-while-revalidate for same-origin assets */
  e.respondWith(caches.match(req).then(function(cached){
    var net=fetch(req).then(function(r){
      if(r && r.status===200){ var cp=r.clone(); caches.open(CACHE).then(function(c){ c.put(req, cp); }); }
      return r;
    }).catch(function(){ return cached; });
    return cached || net;
  }));
});
