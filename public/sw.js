// Service worker — cache-first for offline support after first visit.
const C = "cp-v2";
const BASE = self.registration.scope;
const CORE = ["", "index.html", "manifest.webmanifest", "favicon.svg"].map(
  (path) => new URL(path, BASE).href
);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(C)
      .then((cache) => cache.addAll(CORE).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== C).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (
            res &&
            res.status === 200 &&
            (res.type === "basic" || res.type === "default")
          ) {
            const copy = res.clone();
            caches.open(C).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
