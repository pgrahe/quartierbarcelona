/* Quartier · Carta de cócteles — offline cache.
   Once a guest opens either menu, both menus stay available without signal. */
var CACHE = 'quartier-carta-v2';
var ASSETS = [
  '/carta/con-alcohol/',
  '/carta/sin-alcohol/',
  '/carta/carta.css',
  '/carta/carta.js',
  '/brand/quartier-barcelona-white.svg',
  '/brand/favicon-180.png',
  '/fonts/montserrat-500-latin.woff2'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('quartier-carta-') === 0 && k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Network first (so menu edits show up), falling back to cache when offline.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Give the network 3 s; with weak signal in the club, fall back to the cached menu.
  var net = new Promise(function (resolve, reject) {
    var t = setTimeout(function () { reject(new Error('timeout')); }, 3000);
    fetch(e.request).then(function (r) { clearTimeout(t); resolve(r); }, function (err) { clearTimeout(t); reject(err); });
  });
  e.respondWith(
    net.then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (e.request.mode === 'navigate') {
          return caches.match(url.pathname.indexOf('sin-alcohol') > -1 ? '/carta/sin-alcohol/' : '/carta/con-alcohol/');
        }
      });
    })
  );
});
