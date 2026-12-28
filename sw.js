/* Service Worker — Rumah Tahfidz Al Arba (PWA App Shell v1.1 Audited) */
const CACHE_NAME = 'alarba-shell-v1.1';

const CORE_SHELL_URLS = [
  './',
  './index.html',
  './walisantri.html',
  './guru.html',
  './kuis.html',
  './manifest.json',
  './assets/js/config.js',
  './assets/js/api.js',
  './assets/js/pwa.js',
  './assets/js/murottal.js',
  './assets/img/logo_lembaga.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.allSettled(
        CORE_SHELL_URLS.map(function (url) {
          return cache.add(url).catch(function () { return null; });
        })
      );
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (k) {
          if (k.startsWith('alarba-shell-') && k !== CACHE_NAME) {
            return caches.delete(k);
          }
          return null;
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  const url = new URL(req.url);

  // Bypass penuh untuk semua domain eksternal (Apps Script API, Drive, Audio CDN, Fonts)
  if (url.origin !== self.location.origin) {
    return;
  }

  // Same-origin: Network-First dengan fallback Cache saat offline
  event.respondWith(
    fetch(req)
      .then(function (networkRes) {
        if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
          const cloned = networkRes.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, cloned).catch(function () {});
          });
        }
        return networkRes;
      })
      .catch(function () {
        return caches.match(req).then(function (cached) {
          if (cached) return cached;
          if (req.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Anda sedang offline.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        });
      })
  );
});
