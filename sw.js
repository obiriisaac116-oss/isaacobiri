/* =====================================================
   Service Worker — portfolio offline support & PWA
   Cache-first for static assets; network-first for data
   ===================================================== */

const CACHE = "portfolio-v1";
const PRECACHE = [
  "./",
  "./index.html",
  "./cv.html",
  "./project.html",
  "./site-data.js",
  "./render.js",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  /* Only handle same-origin requests */
  if (url.origin !== location.origin) return;
  /* Network-first for site-data (content updates must propagate) */
  if (url.pathname.endsWith("site-data.js")) {
    e.respondWith(
      fetch(e.request)
        .then(r => { const c = r.clone(); caches.open(CACHE).then(ch => ch.put(e.request, c)); return r; })
        .catch(() => caches.match(e.request))
    );
    return;
  }
  /* Cache-first for everything else */
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(r => {
        if (r.ok) { const c = r.clone(); caches.open(CACHE).then(ch => ch.put(e.request, c)); }
        return r;
      });
    })
  );
});
