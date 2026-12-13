const CACHE_NAME = 'alpaka-offline-v23';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png',
  './druk_kart.html',
  './style.css',
  './utils.js',
  './storage.js',
  './sms.js',
  './catalog.js',
  './clients.js',
  './stock.js',
  './jsqr.min.js',
  './scanner.js',
  './orders.js',
  './reports.js',
  './ui.js',
  './status.js',
  './szukaj.js',
  './kosz.js',
  './klienci.js',
  './glos.js',
  './app.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(e.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
