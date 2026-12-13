// build-trigger 2026-12-14T02:26Z
var CACHE = 'rbh-v130-cache2-20261214';
var CORE = ['rbh-bundle-3.min.css?v=3', 'rbh-motion-extras.js?v=2-pricefix', 'rbh-green.css?v=6-lancer1', 'rbh-green.js?v=29-oos-cta', 'rbh-add-catalog.js?v=5', 'rbh-add-catalog.css?v=4', 'rbh-my-catalog.js?v=2', './', 'index.html', 'rbh-diwali-2026.css?v=2-g2', 'rbh-diwali-2026.js?v=3-speed', '4-rbh-vertex-catalog.js?v=103-fallback', '4-rbh-vertex-650055GS.jpg', '5-rbh-vertex-650039.jpg', '6-rbh-vertex-6889.jpg', '1-rbh-vertex-6898.jpg', '2-rbh-vertex-650040GS.jpg', '3-rbh-vertex-PUXP650109GP.jpg', 'rbh-owner-readable.css?v=2-welcome', 'rbh-catalog-seed.js?v=24-slides', 'rbh-catalog.js?v=21-cache2', 'rbh-phone-login.js?v=3', '41-style.css?v=24', 'rbh-bundle-1.min.css?v=1', 'rbh-bundle-2.min.css?v=1', 'terms.html', 'privacy.html', 'rbh-hours-enquiries.js?v=2-en', 'manifest.json', '1-logo-new.webp', '1-icon-192.png', '2-icon-512.png', 'rbh-campus-white-yellow.jpg', 'rbh-campus-navy.jpg', 'rbh-campus-black.jpg', 'rbh-campus-white-grey.jpg', 'rbh-campus-cream-lime.jpg', 'rbh-campus-poster.jpg', 'rbh-kolhapuri-tan.jpg', 'rbh-kolhapuri-black.jpg', 'rbh-kolhapuri-brown.jpg', 'rbh-kolhapuri-poster.jpg'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE.map(function (url) { return new Request(url, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith(".mp4") || e.request.headers.has("range")) return; // Let the browser handle media byte ranges directly.
  var isHtml = e.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/');
  if (isHtml) {
    e.respondWith(
      fetch(e.request, { cache: "no-cache" }).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return caches.match(e.request); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      var net = fetch(e.request, { cache: "no-cache" }).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});


// Firebase Messaging uses this existing site service worker for background delivery.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey: 'AIzaSyBWl9NX064CJAZa03ltvVoF97X7_1BkGzs',
  authDomain: 'raja-boot-house-dharni.firebaseapp.com',
  projectId: 'raja-boot-house-dharni',
  storageBucket: 'raja-boot-house-dharni.firebasestorage.app',
  messagingSenderId: '983191567554',
  appId: '1:983191567554:web:8feb614da884b5df29cf5b'
});
try { firebase.messaging(); } catch (error) { console.warn('Push unavailable:', error); }
