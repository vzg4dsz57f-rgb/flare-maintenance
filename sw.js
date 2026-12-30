const CACHE_NAME = 'flare-cmms-v72-pages';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  'styles.css',
  'config.js',
  'i18n.js',
  'image-utils.js',
  'api.js',
  'app.js',
  'ext.js',
  'store.js',
  'cleaning.js',
  'wallet.js',
  'logo.png',
  'icon-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS.map((u) => new Request(u, { cache: 'reload' })))).catch(() => {})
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
  const url = event.request.url || '';
  // Always network for Apps Script API calls
  if (url.includes('script.google.com') || event.request.method !== 'GET') {
    return;
  }
  event.respondWith(
    fetch(event.request, url.startsWith(self.location.origin) ? { cache: 'no-store' } : undefined)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request).then((r) => r || caches.match(event.request, { ignoreSearch: true })))
  );
});

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: event.data ? event.data.text() : '' }; }
  const ar = d.lang !== 'en';
  const title = d.title || (ar ? 'تطبيق فلير للصيانة' : 'Flare Maintenance');
  event.waitUntil(self.registration.showNotification(title, {
    body: d.body || (ar ? 'لديك إشعار جديد' : 'You have a new notification'),
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || 'flare',
    renotify: true,
    lang: ar ? 'ar' : 'en',
    dir: ar ? 'rtl' : 'ltr',
    data: { url: d.url || '#/' }
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const hash = (event.notification.data && event.notification.data.url) || '#/';
  const target = new URL('./' + (hash.charAt(0) === '#' ? hash : '#/'), self.registration.scope).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.indexOf(self.registration.scope) === 0) {
        c.postMessage({ type: 'flare-open', url: hash });
        if ('focus' in c) return c.focus();
        return;
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
