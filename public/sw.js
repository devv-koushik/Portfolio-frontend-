/* eslint-disable no-restricted-globals */
const CACHE_NAME = 'koushik-portfolio-v6';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/favicon.png',
  '/apple-touch-icon.png',
  '/logo192.png',
  '/logo512.png',
];

// Install: pre-cache the core app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// Activate: remove outdated caches and take control immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: instant cache-first + background update for app shell & static assets
self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Skip cross-origin requests (Render API, Google Fonts, Vercel Analytics)
  if (url.origin !== self.location.origin) return;

  // Navigation requests (HTML pages): serve cached shell immediately so the
  // installed PWA opens instantly, then update cache in the background
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match('/index.html').then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.status === 200) {
                cache.put('/index.html', response.clone());
              }
              return response;
            })
            .catch(() => cached);

          return cached || networkFetch;
        })
      )
    );
    return;
  }

  // Static assets: stale-while-revalidate
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.status === 200 && response.type === 'basic') {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    )
  );
});

// PWA Widget lifecycle handlers (Edge / Windows Widgets)
async function renderWidget(widget) {
  const templateUrl = widget.definition.msAcTemplate;
  const dataUrl = widget.definition.data;
  const [template, data] = await Promise.all([
    fetch(templateUrl).then((r) => r.text()),
    fetch(dataUrl).then((r) => r.text()),
  ]);
  await self.widgets.updateByTag(widget.definition.tag, { template, data });
}

self.addEventListener('widgetinstall', (event) => {
  event.waitUntil(renderWidget(event.widget));
});

self.addEventListener('widgetclick', (event) => {
  if (event.action === 'open-contact') {
    event.waitUntil(self.clients.openWindow('/#contact'));
  } else if (event.action === 'open-home') {
    event.waitUntil(self.clients.openWindow('/'));
  }
});
