/* OpsHub QIS — service worker (PWA)
 * Aset statis: cache dulu + segarkan di latar. Navigasi: jaringan dulu, cadangan cache (offline).
 * Permintaan ke Google Apps Script / Google API TIDAK PERNAH di-cache. Naikkan versi setiap rilis (otomatis oleh build). */
var CACHE = 'opshub-qis-1.0.0-8a2b627b';
var ASET = ['./', './index.html', './css/app.css?v=1.0.0-8a2b627b', './js/config.js?v=1.0.0-8a2b627b', './js/app.js?v=1.0.0-8a2b627b', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== CACHE; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || /script\.google(usercontent)?\.com|googleapis\.com|accounts\.google\.com|gstatic\.com\/_\/|api\.fonnte\.com/.test(u.host + u.pathname) || u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com/.test(u.host)) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CACHE).then(function (x) { x.put('./index.html', c); }); return r; }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) {
    var jaringan = fetch(e.request).then(function (r) { if (r && (r.ok || r.type === 'opaque')) { var c = r.clone(); caches.open(CACHE).then(function (x) { x.put(e.request, c); }); } return r; }).catch(function () { return hit; });
    return hit || jaringan;
  }));
});
