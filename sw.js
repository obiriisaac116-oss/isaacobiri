/* =====================================================
   Service Worker — portfolio offline support & PWA
   Cache-first for static assets; network-first for data;
   navigation fallback so every page works offline.
   ===================================================== */

const CACHE = "portfolio-v5";
const PRECACHE = [
  "./index.html",
  "./admin.html",
  "./cv.html",
  "./project.html",
  "./404.html",
  "./site-data.js",
  "./render.js",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith("portfolio-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  /* Network-first for site-data so content updates propagate immediately */
  if (url.pathname.endsWith("site-data.js")) {
    e.respondWith(
      fetch(e.request)
        .then(r => {
          const clone = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
          return r;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  /* Navigation requests (HTML pages) — network first, fall back to cached
     version of the same page, then fall back to index.html offline shell */
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request)
        .then(r => {
          if (r.ok) {
            const clone = r.clone();
            caches.open(CACHE).then(c => c.put(e.request, clone));
          }
          return r;
        })
        .catch(() =>
          caches.match(e.request)
            .then(cached => cached || caches.match("./index.html"))
        )
    );
    return;
  }

  /* Cache-first for all other assets (images, JS, CSS, fonts) */
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(r => {
        if (r.ok) {
          const clone = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return r;
      });
    })
  );
});
