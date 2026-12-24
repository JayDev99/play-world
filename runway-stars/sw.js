// Runway Stars service worker: keeps the whole game working offline.
// Other games live on the same site, so only touch caches that start with our own name.
const PREFIX = 'runwaystars-', CACHE = PREFIX + 'v1';
const VOICE = ['hello', 'theme', 'dress', 'runway', 'vote', 'pose', 'voters', 'win', 'good', 'two', 'level', 'love', ...['princess', 'mermaid', 'fairy', 'rock', 'beach', 'snow', 'holiday', 'rainbow', 'hero', 'space', 'candy', 'sleepover', 'birthday', 'underwater', 'safari', 'pop', 'ballet', 'school', 'rainy', 'unicorn', 'redcarpet', 'sporty', 'cowgirl', 'spooky', 'tea', 'art', 'queen', 'butterfly'].map(t => 't-' + t)];
const FILES = ['./', './index.html', './style.css', './doll.js', './wardrobe.js', './stage.js', './game.js', './manifest.webmanifest', './vendor/three.min.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', ...VOICE.map(v => `./voice/${v}.mp3`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// A Play World update clears other caches on this site, so the page asks us to refill ours if anything is missing.
self.addEventListener('message', e => {
  if (e.data === 'fill') e.waitUntil(caches.open(CACHE).then(async c => { for (const f of FILES) if (!await c.match(f)) await c.add(f).catch(() => {}); }));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !font) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, {ignoreSearch: !font});
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok || res.type === 'opaque') c.put(req, res.clone());
    return res;
  }));
});
