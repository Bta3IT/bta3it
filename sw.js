var CACHE="b3m-1";
var FILES=["mobile.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener("activate",function(e){ e.waitUntil(caches.keys().then(function(k){ return Promise.all(k.filter(function(n){ return n.indexOf("b3m-")===0 && n!==CACHE; }).map(function(n){ return caches.delete(n); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET") return;
  var u=new URL(e.request.url);
  var mine=u.origin===location.origin && FILES.some(function(f){ return u.pathname.endsWith("/"+f); });
  var lib=u.hostname==="cdn.jsdelivr.net" && u.pathname.indexOf("/pdfjs-dist")>=0;
  if(!mine && !lib) return;
  /* network first, so a new upload shows up; the saved copy is used when offline */
  e.respondWith(fetch(e.request).then(function(r){
    if(r.ok || r.type==="opaque"){ var copy=r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request,copy); }); }
    return r;
  }).catch(function(){ return caches.match(e.request,{ignoreSearch:true}); }));
});
