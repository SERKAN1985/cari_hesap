const CACHE_ADI = 'cari-hesap-cache-v3';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_ADI).then(cache => cache.addAll(DOSYALAR)).catch(()=>{}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(anahtarlar =>
      Promise.all(anahtarlar.filter(k => k !== CACHE_ADI).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Önce internetten al (hep güncel sürüm), internet yoksa önbellekten aç
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(yanit => {
      if (yanit && yanit.ok && new URL(e.request.url).origin === location.origin) {
        const kopya = yanit.clone();
        caches.open(CACHE_ADI).then(c => c.put(e.request, kopya));
      }
      return yanit;
    }).catch(() => caches.match(e.request))
  );
});
