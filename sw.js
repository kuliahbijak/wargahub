/* WargaHub — service worker: aset statis cache-dulu + segarkan di latar; navigasi jaringan-dulu
   dengan cadangan offline. Permintaan ke API Apps Script TIDAK PERNAH di-cache. Naikkan VERSI tiap rilis. */
var VERSI = 'wargahub-1.0.0';
var ASET = ['./', './index.html', './css/app.css?v=1.0.0', './js/config.js?v=1.0.0', './js/ikon.js?v=1.0.0', './js/inti.js?v=1.0.0', './js/hal-dashboard.js?v=1.0.0',
  './js/hal-warga.js?v=1.0.0', './js/hal-surat.js?v=1.0.0', './js/hal-iuran.js?v=1.0.0', './js/hal-info.js?v=1.0.0', './js/hal-admin.js?v=1.0.0', './js/ai-setup.js?v=1.0.0',
  './js/app.js?v=1.0.0', './manifest.json', './img/ikon-192.png', './img/ikon-512.png', './img/login-ilustrasi.webp', './img/kas-ilustrasi.webp', './img/favicon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSI; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || /script\.google(usercontent)?\.com|googleapis\.com\/(?!css)|accounts\.google\.com/.test(u.host + u.pathname)) return;   // API & login: selalu jaringan
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) {
    var jar = fetch(e.request).then(function (r) { if (r.ok && (u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com/.test(u.host))) { var c = r.clone(); caches.open(VERSI).then(function (x) { x.put(e.request, c); }); } return r; }).catch(function () { return hit; });
    return hit || jar;
  }));
});
