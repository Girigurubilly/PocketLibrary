// Pocket Library offline cache — front door + Italy volumes precached,
// everything else (older books, images, fonts) cached as you open it.
const CACHE = 'pocket-library-v2';
const PRECACHE = [
  './',
  './pocket-library/',
  './italy-offline.html',
  './italy-encyclopedia/',
  './milan-encyclopedia/',
  './florence-encyclopedia/',
  './rome-encyclopedia/',
  './brera-encyclopedia/',
  './novecento-encyclopedia/',
  './ambrosiana-encyclopedia/',
  './castello-sforzesco-encyclopedia/',
  './milan-duomo-encyclopedia/',
  './cenacolo-encyclopedia/',
  './la-scala-encyclopedia/',
  './poldi-pezzoli-encyclopedia/',
  './archeologico-san-maurizio-encyclopedia/',
  './navigli-encyclopedia/',
  './florence-duomo-encyclopedia/',
  './uffizi-encyclopedia/',
  './accademia-florence-encyclopedia/',
  './medici-chapels-encyclopedia/',
  './pitti-boboli-encyclopedia/',
  './santa-croce-encyclopedia/',
  './san-marco-florence-encyclopedia/',
  './santa-maria-novella-encyclopedia/',
  './palazzo-vecchio-encyclopedia/',
  './bargello-encyclopedia/',
  './santo-spirito-oltrarno-encyclopedia/'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      // Cache-first for speed/offline, refresh in background when online.
      return cached || network;
    })
  );
});
