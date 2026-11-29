const CACHE = "soldex-v35";
const ASSETS = ["./", "./index.html", "./compte.html", "./langue.html", "./mode.html", "./css/style.css", "./js/common.js", "./js/app.js", "./js/firebase-config.js", "./js/firestore-service.js", "./js/cloudinary-config.js", "./assets/WhatsApp%20Image%202026-11-29%20at%2013.26.07.jpeg", "./assets/WhatsApp%20Image%202026-11-29%20at%2014.21.48.jpeg", "./assets/WhatsApp%20Image%202026-11-29%20at%2014.46.58.jpeg"];

self.addEventListener("install", function(event) {
  event.waitUntil(caches.open(CACHE).then(function(cache) { return cache.addAll(ASSETS); }));
  self.skipWaiting();
});

self.addEventListener("activate", function(event) {
  event.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(key) { return key !== CACHE; }).map(function(key) { return caches.delete(key); }));
  }));
  self.clients.claim();
});

self.addEventListener("fetch", function(event) {
  if(event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  var fresh = url.pathname.endsWith(".js") || url.pathname.endsWith(".css") || url.pathname.endsWith(".html") || url.pathname === "/";
  event.respondWith((fresh ? fetch(event.request).catch(function() { return caches.match(event.request); }) : caches.match(event.request).then(function(cached) { return cached || fetch(event.request); })).then(function(response) {
      if(response.ok && new URL(event.request.url).origin === location.origin) {
        var copy = response.clone();
        caches.open(CACHE).then(function(cache) { cache.put(event.request, copy); });
      }
      return response;
    }).catch(function() { return caches.match("./index.html"); }));
});
