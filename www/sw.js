/* MathSpace v20 — Service Worker (PWA & Offline kesh) */
const CACHE_NAME = 'mathspace-static-v24';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/state.js',
  './js/data.js',
  './js/examples.js',
  './js/problems.js',
  './js/labs.js',
  './js/quiz.js',
  './js/profile.js',
  './js/app.js',
  './js/billing.js',
  './js/books.js',
  './js/certificates.js',
  './js/tracker.js',
  './js/init.js',
  './js/supabase-config.js',
  './js/supabase-auth.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never cache Supabase auth/db or Telegram requests
  if (url.hostname.includes('supabase.co') || url.hostname.includes('telegram.org')) {
    return;
  }
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
