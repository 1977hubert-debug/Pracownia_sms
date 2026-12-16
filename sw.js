const CACHE_NAME = 'alpaka-offline-1216-C';
const ASSETS = [
  './', './index.html', './manifest.json', './icon.png', './druk_kart.html', './style.css',
  './utils.js', './storage.js', './sms.js', './catalog.js', './clients.js', './stock.js',
  './jsqr.min.js', './scanner.js', './orders.js', './reports.js', './ui.js', './status.js',
  './szukaj.js', './kosz.js', './klienci.js', './glos.js', './app.js', './inter-latin.woff2', './inter-latin-ext.woff2'
];

// instalacja: każdy plik osobno - brak jednego (np. ikony) nie psuje reszty
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(ASSETS.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => null)))
    )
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

// najpierw sieć (zawsze świeża, spójna wersja plików), a gdy brak sieci - kopia z pamięci
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request, { ignoreSearch: true }).then(
          (c) => c || new Response('Brak połączenia i brak kopii pliku', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
        )
      )
  );
});
