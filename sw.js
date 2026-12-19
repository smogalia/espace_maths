/* ==========================================================================
 * SERVICE WORKER PWA — Espace Maths 4e (Collège Paul Hermann) — v241
 * Stratégie hybride anti-désynchronisation :
 *   - HTML / JS / CSS / JSON : Network-First (toujours à jour en ligne,
 *     bascule instantanée sur le cache si hors-ligne au collège).
 *   - Images & icônes statiques : Cache-First avec rafraîchissement en arrière-plan.
 * ========================================================================== */
const CACHE_NAME = 'maths4e-paul-hermann-v241';
const PRECACHE_URLS = [
  './',
  './index.html',
  './eleves.html',
  './manifest.json',
  './manifest_eleves.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon.svg',
  './assets/logo_cph.png',
  './chapitres/_modele_chapitre.js',
  './chapitres/automatismes_4e_flash.js',
  './chapitres/ch01_produit_en_croix.js',
  './chapitres/ch02_pythagore.js',
  './chapitres/ch03_relatifs.js',
  './chapitres/ch04_fractions.js',
  './chapitres/ch05_calcul_litteral_equations.js',
  './chapitres/ch06_puissances.js',
  './chapitres/ch07_thales.js',
  './chapitres/ch08_statistiques.js',
  './chapitres/ch09_probabilites.js',
  './chapitres/ch10_espace_volumes.js',
  './chapitres/ch11_cosinus.js',
  './chapitres/ch12_transformations.js',
  './chapitres/ch13_grandeurs_composees.js',
  './chapitres/ch14_arithmetique.js',
  './chapitres/ch15_triangles_egaux.js',
  './chapitres/ch16_notion_fonction.js',
  './chapitres/ch17_milieux_cercle_circonscrit.js',
  './chapitres/ch18_pensee_informatique_scratch.js',
  './chapitres/ch19_modeles_en_barres.js',
  './chapitres/objectifs_4e.js',
  './chapitres/progression_spiralee.js',
  './chapitres/trouve_erreur_4e.js',
  './css/app.css',
  './css/calc_college.css',
  './css/eleves.css',
  './exerciceurs/ex_arithmetique.html',
  './exerciceurs/ex_calcul_litteral.html',
  './exerciceurs/ex_espace_volumes.html',
  './exerciceurs/ex_fonctions_scratch_barres.html',
  './exerciceurs/ex_fractions.html',
  './exerciceurs/ex_geometrie_plane.html',
  './exerciceurs/ex_proportionnalite.html',
  './exerciceurs/ex_puissances.html',
  './exerciceurs/ex_pythagore.html',
  './exerciceurs/ex_relatifs_prog.html',
  './exerciceurs/ex_stats_probas.html',
  './exerciceurs/ex_thales_cosinus.html',
  './exerciceurs/exerciceur_core.js',
  './exerciceurs/exerciceur_theme.css',
  './exerciceurs/registre_exerciceurs.js',
  './js/ateliers_v133.js',
  './js/calc_college.js',
  './js/cartes_mentales_fc.js',
  './js/core.js',
  './js/exports.js',
  './js/init.js',
  './js/math_helpers.js',
  './js/qr_svg.js',
  './js/jeux_eleves.js',
  './js/jeux_pro.js',
  './js/questions_jeux.js',
  './js/ceintures_niveaux.js',
  './js/rituels_jeux.js',
  './js/tbi_tools.js',
  './js/v145_modules.js',
  './mathematiciens.html',
  './js/visual_lab.js',
  './js/cloud_config.js',
  './js/cloud_sync.js',
  './js/access_control.js',
  './js/v208_pedago.js',
  './js/zap_ux.js',
  './js/aides_eleves.js',
  './js/revision_pack_v233.js',
  './js/lazy_loader.js',
  './js/ateliers_v237.js',
  './js/playlist_heatmap_v241.js',
  './js/pack_v241_ateliers.js',
  './js/eleves_app.js',
  './js/redaction_guidee.js',
  './js/bundle_outils.js',
  './js/bundle_pedago_a.js',
  './js/bundle_pedago_b.js',
  './js/bundle_manip_jeux.js',
  './js/manip_gods.js',
  './js/manip_gods_2.js',
  './js/bundle_parite_ui.js',
  './js/bundle_eleves_ext.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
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
    // Network-First : garantit la cohérence des versions HTML/JS/CSS en ligne,
    // tout en restant 100 % fonctionnel hors-ligne grâce au repli cache.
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
