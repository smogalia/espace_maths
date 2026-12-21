/* ==========================================================================
 * SERVICE WORKER PWA RÉSILIENT — Espace Maths 4e (Collège Paul Hermann) — v325
 * Optimisation anti-échec 4G mobile (v246 → v248) :
 *   - Précache critique léger (~26 fichiers cœur) installé via Promise.allSettled :
 *     une requête lente ou coupée en 4G ne bloque JAMAIS l'installation PWA !
 *   - Les 12 exerciseurs, les 19 chapitres et les modules paresseux se mettent
 *     automatiquement en cache dès le 1er accès (Network-First + repli offline).
 * ========================================================================== */
const CACHE_NAME = 'maths4e-paul-hermann-v325';
const CRITICAL_PRECACHE_URLS = [
  './',
  './eleves.html',
  './index.html',
  './mathematiciens.html',
  './manifest.json',
  './manifest_eleves.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon.svg',
  './assets/logo_cph.png',
  './css/eleves.css',
  './css/app.css',
  './css/calc_college.css',
  './exerciceurs/exerciceur_core.js',
  './exerciceurs/exerciceur_theme.css',
  './exerciceurs/registre_exerciceurs.js',
  './js/math_helpers.js',
  './js/lazy_loader.js',
  './js/cloud_config.js',
  './js/cloud_core.js',
  './js/socle_competences_v248.js',
  './js/access_control.js',
  './js/v208_pedago.js',
  './js/zap_ux.js',
  './js/aides_eleves.js',
  './js/playlist_heatmap_v241.js',
  './js/dnl_lexique_19ch.js',
  './js/chapitres_eleves_lite.js',
  './js/pack_v270_exam_cards.js',
  './js/eleves_app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CRITICAL_PRECACHE_URLS.map((url) =>
          fetch(new Request(url, { cache: 'reload' }))
            .then((res) => {
              if (res && res.status === 200) return cache.put(url, res);
            })
            .catch(() => {})
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isCodeAsset =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    /\.(html|js|css|json)$/i.test(url.pathname);

  if (isCodeAsset) {
    // Network-First : toujours à jour en ligne, bascule instantanée sur le cache hors-ligne.
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // Cache-First pour les icônes et images statiques
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => cached);

      return cached || networkFetch;
    })
  );
});
