/* Service worker de partenaires.phr-gestion.com : rend la page installable (Android, ordinateur)
   et garde la coquille (page, icônes) pour l'ouvrir même avec un réseau faible.
   L'application elle-même (script.google.com, dans le cadre) n'est jamais mise en cache. */
const CACHE = 'phr-partenaires-v2';
const COQUILLE = ['/', '/index.html', '/manifest.webmanifest', '/favicon.png', '/icon-192.png', '/icon-512.png', '/console/', '/console/manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(cles => Promise.all(cles.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Réseau d'abord (la page reste à jour), copie locale si le réseau ne répond pas.
  e.respondWith(fetch(e.request)
    .then(rep => { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); return rep; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match(url.pathname.startsWith('/console/') ? '/console/' : '/index.html'))));
});
