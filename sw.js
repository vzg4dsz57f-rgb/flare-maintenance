// v78: the app opens from the copy kept on the phone, so it does not wait for the network.
// A new version is fetched in the background, all of it or nothing, and shows at the next opening.
// Calls to the server (Apps Script) always go to the network.
const VERSION = 100;
const CACHE_NAME = 'flare-cmms-v' + VERSION + '-pages';
const Q = '?v=' + VERSION;
const PLAIN = ['manifest.json', 'logo.png', 'flare-logo.png', 'flare-mark.png', 'flare-mark.svg', 'icon-192.png', 'icon-512.png'];
const abs = (p) => new URL(p, self.registration.scope).href;

async function fetchFresh(url) {
  const res = await fetch(url, { cache: 'reload' });
  if (!res.ok || res.type === 'opaque') throw new Error('PRECACHE_FAILED ' + url);
  return res;
}

// Install: take the page and every file it loads, all of this version. If any file fails, or the page
// names another version, nothing is kept and the version already on the phone stays in use.
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const pageRes = await fetchFresh(abs('index.html' + Q));
    const html = await pageRes.text();
    const files = [];
    const re = /(?:src|href)="([^"?:]+)\?v=(\d+)"/g;
    let m;
    while ((m = re.exec(html))) {
      if (Number(m[2]) !== VERSION) throw new Error('VERSION_MIX ' + m[1] + ' ' + m[2]);
      files.push(m[1] + Q);
    }
    if (files.length < 5) throw new Error('PAGE_INCOMPLETE');
    const got = await Promise.all(files.map((f) => fetchFresh(abs(f)).then((r) => [abs(f), r])));
    const plain = await Promise.all(PLAIN.map((f) => fetchFresh(abs(f + Q)).then((r) => [abs(f), r])));
    const cache = await caches.open(CACHE_NAME);
    const pageCopy = () => new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    await Promise.all(got.concat(plain).map(([k, r]) => cache.put(k, r)));
    await cache.put(abs('index.html'), pageCopy());
    await cache.put(abs('./'), pageCopy());
    await cache.put(abs('__complete__'), new Response(String(VERSION)));
  })());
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
  const url = req.url || '';
  // Always network for Apps Script API calls
  if (url.includes('script.google.com') || req.method !== 'GET') {
    return;
  }
  const u = new URL(url);
  if (u.origin === self.location.origin) {
    const scope = self.registration.scope;
    const isPage = req.mode === 'navigate' && (u.href.split('?')[0].split('#')[0] === scope || u.href.split('?')[0] === abs('index.html'));
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const done = await cache.match(abs('__complete__'));
      if (done) {
        const hit = await cache.match(isPage ? abs('index.html') : req);
        if (hit) return hit;
      }
      try {
        return await fetch(req, { cache: 'no-store' });
      } catch (e) {
        const any = await caches.match(isPage ? abs('index.html') : req, { ignoreSearch: !isPage });
        if (any) return any;
        throw e;
      }
    })());
    return;
  }
  // Other sites (fonts, the Excel library, photos): network first, the kept copy when offline, as before
  event.respondWith(
    fetch(req)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match(req, { ignoreSearch: true })))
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
