// Keeps a full copy of the app on the device, so it opens and plays without internet.
// VERSION and FILES are filled in by tools/release.py. Run it after every change.
const VERSION = 'c729651ba6';
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/apple-180.png", "style.css", "engine.js", "ai.js", "fish.js", "content.js", "courses.js", "opening-lines.js", "openings.js", "puzzles.js", "board.js", "app.js", "train.js", "puzzle.js", "play.js", "install.js", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "stockfish/packed.js", "stockfish/COPYING.txt", "LICENSE.txt", "privacy.html"];
const CACHE = 'first-rank-' + VERSION;

// "reload" skips the browser's own saved copies, so every file belongs to this version.
const fill = (c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(fill).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('first-rank-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // If the saved copy has gone missing, make it again when the app is opened.
  if (request.mode === 'navigate') e.waitUntil(caches.open(CACHE).then(async (c) => { if ((await c.keys()).length < FILES.length) await fill(c); }).catch(() => {}));
  e.respondWith(caches.open(CACHE).then((c) => c.match(request, { ignoreSearch: true })).then((hit) => hit || fetch(request)));
});
