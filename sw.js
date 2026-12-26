// Offline support: app files are network-first (so updates arrive), voice clips, music, icons and the font are cache-first.
// Bump SHELL (v1 -> v2 ...) whenever FILES or any app file changes; tools/Preflight.ps1 checks this. MEDIA must match engine.js.
const SHELL = 'remis-helicopter-shell-v3', MEDIA = 'remis-helicopter-media-v1', FONTS = 'remis-helicopter-fonts-v1';
const FILES = ['./', 'index.html', 'content.js', 'lines.js', 'qr.js', 'engine.js', 'world.js', 'modes/map.js', 'modes/pop.js', 'modes/lift.js', 'modes/winch.js', 'modes/drop.js', 'modes/spot.js', 'modes/wash.js', 'modes/land.js', 'manifest.webmanifest', 'manifest-friend.webmanifest', 'share.html', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'voice/index.json', 'music/map.mp3', 'music/game.mp3'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
// other games live on the same web address: only ever delete this game's own old caches
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('remis-helicopter-') && ![SHELL, MEDIA, FONTS].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// a hotel / airport wifi login page comes back as a 200 HTML page: never cache that in place of a game file
const looksRight = (u, r) => r.ok && !r.redirected && (!/\.(json|js|webmanifest|mp3|png)$/.test(u.pathname) || !/text\/html/i.test(r.headers.get('content-type') || ''));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { // the web font: saved the first time, so letters look the same offline
    e.respondWith(caches.open(FONTS).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); e.waitUntil(c.put(e.request, copy)); }
      return r;
    }))));
    return;
  }
  if (u.origin !== location.origin) return;
  if (/\/(voice\/.+\.mp3|music\/.+\.mp3|icons\/)/.test(u.pathname)) {
    // any cache first (some music is pre-cached with the app), then the network. Clone before returning: the body can only be read once.
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (looksRight(u, r)) { const copy = r.clone(); e.waitUntil(caches.open(MEDIA).then(c => c.put(e.request, copy))); }
      return r;
    })));
    return;
  }
  // only page loads fall back to index.html offline: a missing script must stay missing (e.g. the gitignored local-lines.js)
  e.respondWith(fetch(e.request).then(r => { if (looksRight(u, r)) { const copy = r.clone(); e.waitUntil(caches.open(SHELL).then(c => c.put(e.request, copy))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
