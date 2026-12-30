/* Offline-first service worker for Amar Hishab */
const CACHE_NAME = 'amar-hishab-v4';
const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith('amar-hishab-') && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  // Never intercept forms, writes, or requests to other websites.
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // The app shell and all same-origin assets are served from cache first.
  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (cached) {
      // Refresh the cached copy in the background whenever internet is available.
      event.waitUntil(
        fetch(request).then(response => {
          if (response && response.ok) {
            return caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
          }
        }).catch(() => {})
      );
      return cached;
    }

    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
      }
      return response;
    } catch {
      if (request.mode === 'navigate') {
        return (await caches.match('./index.html')) ||
          new Response('অফলাইনে এই পৃষ্ঠাটি পাওয়া যাচ্ছে না। আগে ইন্টারনেট চালু রেখে ওয়েবসাইটটি একবার খুলুন।', {
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
      }
      return new Response('', { status: 503, statusText: 'Offline' });
    }
  })());
});
