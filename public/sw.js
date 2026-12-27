const CACHE_NAME = 'arremesso-w-shell-v7';
const PACK_CACHE_NAME = 'arremesso-w-packs-v1';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          PRECACHE_URLS.map((u) =>
            fetch(u, { cache: 'no-store' })
              .then((res) => (res && res.ok ? cache.put(u, res) : undefined))
              .catch(() => undefined)
          )
        )
      )
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== PACK_CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Bypass cross-origin requests (Firebase, Google Fonts/Auth), dynamic APIs, SW script, and Vite dev modules
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname === '/sw.js' ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/ws') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  // Navigation requests: network-first (bypassing HTTP cache) with cached shell fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('/index.html').then((cached) => cached || caches.match('/')))
    );
    return;
  }

  // Code bundles (JS / CSS): network-first so layout & style updates never get stuck behind stale CSS
  if (/\.(?:js|css)$/i.test(url.pathname)) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Media & font assets (WebP, PNG, SVG, fonts): stale-while-revalidate
  const isMediaAsset =
    url.pathname.startsWith('/assets/') ||
    /\.(?:webp|png|jpg|jpeg|svg|woff2?|ico)$/i.test(url.pathname);
  if (!isMediaAsset) return;

  event.respondWith(
    caches.open(PACK_CACHE_NAME).then((packCache) =>
      packCache.match(req).then((packHit) => {
        if (packHit) return packHit;
        return caches.match(req).then((cached) => {
          const networkFetch = fetch(req)
            .then((res) => {
              if (res && res.ok) {
                const copy = res.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
              }
              return res;
            })
            .catch(() => cached);

          return cached || networkFetch;
        });
      })
    )
  );
});
