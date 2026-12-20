const CACHE = "strike-ops-mobile-v1";

const ENGINE =
"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll([
        "./",
        "./index.html",
        ENGINE
      ]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key =>
          key.startsWith("strike-ops-mobile-") &&
          key !== CACHE
        ).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.open(CACHE).then(async cache => {
      const saved = await cache.match(event.request);
      if (saved) return saved;

      try {
        return await fetch(event.request);
      } catch {
        if (event.request.mode === "navigate") {
          return await cache.match("./index.html")
            || Response.error();
        }
        return Response.error();
      }
    })
  );
});
