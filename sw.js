// Service worker : garde l'appli et son contenu en cache pour qu'elle marche même sans réseau.
// Stratégie : on répond tout de suite avec le cache, et on le met à jour en arrière-plan.
const VERSION = "20261218-090003";
const CACHE = "english-quest-" + VERSION;
// index.html contient toute l'appli (code, styles, polices) : voir front/vite.config.ts
const FICHIERS = ["./", "index.html", "config.js", "manifest.webmanifest",
  "icone-180.png", "icone-192.png", "icone-512.png", "media/londres.jpg",
  "audio/index.json",   // les sons eux-mêmes (audio/*.mp3) sont mis en cache au fur et à mesure de l'écoute
  "lecons.json", "vocab.json", "verbes.json", "histoires.json", "cine.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(cles => Promise.all(cles.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;   // la synchro Supabase passe directement
  e.respondWith(caches.open(CACHE).then(async c => {
    const enCache = await c.match(e.request, { ignoreSearch: true });
    const reseau = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => enCache);
    return enCache || reseau;
  }));
});
