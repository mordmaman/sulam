// Offline support: keep every file of the game on the device.
// Change VERSION whenever a file changes, so installed copies pick up the update.
const VERSION = 'sulam-v1';
const FILES = [
  './', 'index.html', 'data.js', 'heb.js', 'manifest.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'fonts/en-400.woff2', 'fonts/en-700.woff2', 'fonts/dys-400.woff2', 'fonts/dys-700.woff2',
  'fonts/he-serif-400.woff2', 'fonts/he-serif-700.woff2', 'fonts/he-sans-400.woff2', 'fonts/he-sans-700.woff2',
  'fonts/he-round-400.woff2', 'fonts/he-rashi-400.woff2',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
