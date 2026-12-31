/* বিশ্ব জ্ঞানকোষ - অফলাইন ক্যাশ */
var CACHE="worldpedia-offline-v1";
var CORE=["./","./index.html","./manifest.webmanifest"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){return k===CACHE?null:caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch",function(e){
  var req=e.request;
  if(req.method!=="GET")return;
  var url=new URL(req.url);
  if(url.protocol!=="http:"&&url.protocol!=="https:")return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(req,{ignoreSearch:url.origin===location.origin}).then(function(hit){
      var net=fetch(req).then(function(r){
        if(r&&(r.ok||r.type==="opaque")){try{c.put(req,r.clone());}catch(err){}}
        return r;
      });
      if(hit){e.waitUntil(net.catch(function(){}));return hit;}
      return net.catch(function(){
        if(req.mode==="navigate")return c.match("./index.html");
        return new Response("",{status:504,statusText:"offline"});
      });
    });
  }));
});
