/* Bump VERSION on every release. Network-first: online players always get the newest
   files; offline players fall back to the cache. */
const VERSION = '1.0.0', CACHE = 'dynamora-' + VERSION;
const FILES = ['./', 'index.html', 'style.css', 'levels.js', 'game.js', 'scenes.js', 'env.js', 'meta.js', 'audio.js', 'pwa.js', 'manifest.webmanifest', 'assets/incog.png', 'assets/char_incog.png', 'assets/char_archimedes.png', 'assets/char_galileo.png', 'assets/char_newton.png', 'assets/char_lovelace.png', 'assets/char_curie.png', 'assets/char_tesla.png', 'assets/char_einstein.png', 'assets/char_ultra.png', 'assets/props.png', 'assets/tex_station.png', 'assets/tex_mountain.png', 'assets/tex_site.png', 'assets/tex_cavern.png', 'assets/tex_canyon.png', 'assets/tex_volcano.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(ch => ch.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request)));
});
