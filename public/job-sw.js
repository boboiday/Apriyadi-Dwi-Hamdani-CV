// Service worker khusus PWA /job.
// Hanya meng-cache shell aplikasi. Respons /api/job/* (data pribadi) TIDAK
// pernah di-cache: selalu network-only.

const CACHE = 'lowongan-hrga-shell-v1';
const SHELL = [
  '/job/',
  '/job-manifest.webmanifest',
  '/icons/job-192.png',
  '/icons/job-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;
  // Data pribadi: jangan pernah cache API.
  if (url.pathname.startsWith('/api/')) return;
  const isJobShell = url.pathname.startsWith('/job')
    || url.pathname === '/job-manifest.webmanifest'
    || url.pathname.startsWith('/icons/job-')
    || url.pathname.startsWith('/assets/');
  if (!isJobShell) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('/job/', copy));
          return response;
        })
        .catch(() => caches.match('/job/')),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
