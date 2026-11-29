const V = 'jomi-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // মানচিত্রের টাইল ও খোঁজার সার্ভিস সরাসরি নেট থেকে
  if (/arcgisonline|openstreetmap|nominatim/.test(url.host)) return;
  const sameOrigin = url.origin === location.origin;
  if (sameOrigin) {
    // নেট থাকলে নতুন, না থাকলে সংরক্ষিত
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(m => m || caches.match('./index.html'))));
  } else if (/unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url.host)) {
    // লাইব্রেরি ও ফন্ট: সংরক্ষিত থাকলে সেটাই, না থাকলে নেট থেকে এনে রাখে
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); return r; })));
  }
});
