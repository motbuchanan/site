/* Weather's background helper. The cache name MUST match the app's version badge, and changes with every new version. */
const CACHE = 'weather-v0.7';
const PAGE = 'weather.html';
const PATIENCE_MS = 5000;   /* how long to wait for the server before opening the saved copy */
const FILES = [PAGE, 'weather-manifest.json', 'weather-icon.jpg', 'weather-icon-180.png', 'weather-icon-192.png', 'weather-icon-512.png',
  'fonts/fonts.css', 'fonts/archivo.woff2', 'fonts/jetbrains-mono.woff2'];
const ADDRESSES = FILES.map(file => new URL(file, self.location).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

/* Clears out Weather's own older copies and nothing else: other apps on this site keep caches too. */
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(
    names.filter(name => name.startsWith('weather-') && name !== CACHE).map(name => caches.delete(name))
  )).then(() => self.clients.claim()));
});

/* The page itself: the newest copy when the server answers in good time, the saved one when it does not. */
function fetchInTime(request) {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error('too slow')), PATIENCE_MS);
    fetch(request).then(resolve, reject);
  });
}
async function keepPage(answer) { await (await caches.open(CACHE)).put(PAGE, answer); }
async function newestPage(request) {
  const saved = await caches.match(PAGE);
  if (!saved) return fetch(request);
  try {
    const answer = await fetchInTime(request);
    if (answer.status >= 500) return saved;              /* the server is having trouble */
    if (answer.ok) await keepPage(answer.clone());
    return answer;
  } catch (offlineOrSlow) {
    return saved;
  }
}
/* Only Weather's page, with or without .html. Opening one of its pictures must never replace the saved page. */
function isWeatherPage(address) { return /\/weather(\.html)?$/.test(new URL(address).pathname); }
async function savedFile(request) { return (await caches.match(request)) || fetch(request); }

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') { if (isWeatherPage(request.url)) event.respondWith(newestPage(request)); return; }
  if (request.url === ADDRESSES[0]) return;              /* the version check asks the server directly */
  if (ADDRESSES.includes(request.url)) event.respondWith(savedFile(request));   /* forecasts are never saved or touched */
});
