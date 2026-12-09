/* ==========================================================================
 * SERVICE WORKER PWA — Espace Maths 4e (Collège Paul Hermann) — v102
 * Précachage complet pour fonctionnement 100 % hors-ligne au collège.
 * ========================================================================== */
const CACHE_NAME = 'maths4e-paul-hermann-v102';
const PRECACHE_URLS = [
  './',
  './index.html',
  './eleves.html',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon.svg',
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
  './chapitres/progression_spiralee.js',
  './chapitres/trouve_erreur_4e.js',
  './css/app.css',
  './css/calc_college.css',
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
  './js/calc_college.js',
  './js/core.js',
  './js/exports.js',
  './js/init.js',
  './js/math_helpers.js',
  './js/qr_svg.js',
  './js/rituels_jeux.js',
  './js/tbi_tools.js'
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
  // Ne mettre en cache que les ressources locales (même origine)
  if (url.origin !== self.location.origin) return;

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
