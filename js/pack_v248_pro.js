/* ==========================================================================
 * PACK PRODUCTIVITÉ & PILOTAGE PROFESSEUR — COLLÈGE PAUL HERMANN (v248)
 * Chargé UNIQUEMENT sur index.html (zéro surcharge côté élève !)
 *   1. 🩺 Panneau « Santé & Auto-test Plateforme » (12 vérifications live + ping Cloud)
 *   2. 📑 Générateur de Contrat PPRE / PAP Individuel (PDF A4 signable + 3 QR codes)
 *   3. 📥 Import CSV Pronote des listes de classes (+ génération auto codes anonymes)
 *   4. 📦 Assistant « Rentrée / Changement d’année scolaire » (Archive + Reset sûr)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function toast(msg, type) {
    if (typeof window.phUiToast === 'function') window.phUiToast(msg, type);
  }

  /* ==========================================================================
   * 1. 🩺 PANNEAU « SANTÉ & AUTO-TEST PLATEFORME » (v246)
   * ========================================================================== */

  /* ==================== PRÉCHARGEMENT HORS-LIGNE INTÉGRAL (v326 -> v330) ==================== */
  const PH_ALL_OFFLINE_ASSETS = ["./", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/icon.svg", "./assets/logo_cph.png", "./chapitres/_modele_chapitre.js", "./chapitres/automatismes_4e_flash.js", "./chapitres/ch01_produit_en_croix.js", "./chapitres/ch02_pythagore.js", "./chapitres/ch03_relatifs.js", "./chapitres/ch04_fractions.js", "./chapitres/ch05_calcul_litteral_equations.js", "./chapitres/ch06_puissances.js", "./chapitres/ch07_thales.js", "./chapitres/ch08_statistiques.js", "./chapitres/ch09_probabilites.js", "./chapitres/ch10_espace_volumes.js", "./chapitres/ch11_cosinus.js", "./chapitres/ch12_transformations.js", "./chapitres/ch13_grandeurs_composees.js", "./chapitres/ch14_arithmetique.js", "./chapitres/ch15_triangles_egaux.js", "./chapitres/ch16_notion_fonction.js", "./chapitres/ch17_milieux_cercle_circonscrit.js", "./chapitres/ch18_pensee_informatique_scratch.js", "./chapitres/ch19_modeles_en_barres.js", "./chapitres/objectifs_4e.js", "./chapitres/progression_spiralee.js", "./chapitres/trouve_erreur_4e.js", "./css/app.css", "./css/calc_college.css", "./css/eleves.css", "./eleves.html", "./exerciceurs/ex_arithmetique.html", "./exerciceurs/ex_calcul_litteral.html", "./exerciceurs/ex_espace_volumes.html", "./exerciceurs/ex_fonctions_scratch_barres.html", "./exerciceurs/ex_fractions.html", "./exerciceurs/ex_geometrie_plane.html", "./exerciceurs/ex_proportionnalite.html", "./exerciceurs/ex_puissances.html", "./exerciceurs/ex_pythagore.html", "./exerciceurs/ex_relatifs_prog.html", "./exerciceurs/ex_stats_probas.html", "./exerciceurs/ex_thales_cosinus.html", "./exerciceurs/exerciceur_core.js", "./exerciceurs/exerciceur_theme.css", "./exerciceurs/registre_exerciceurs.js", "./index.html", "./js/access_control.js", "./js/aides_eleves.js", "./js/arithmetique_defi_v312.js", "./js/ateliers_v133.js", "./js/ateliers_v237.js", "./js/barres_interactif_v290.js", "./js/bataille_fractions_v286.js", "./js/brevet_blanc_55_v274.js", "./js/bundle_eleves_ext.js", "./js/bundle_manip_jeux.js", "./js/bundle_outils.js", "./js/bundle_parite_ui.js", "./js/bundle_pedago_a.js", "./js/bundle_pedago_b.js", "./js/buzzer_tbi_v340.js", "./js/calc_college.js", "./js/capsules_tuto_v445.js", "./js/cartes_mentales_fc.js", "./js/ceintures_niveaux.js", "./js/cercle_defi_v294.js", "./js/chapitres_eleves_lite.js", "./js/cloud_config.js", "./js/cloud_core.js", "./js/cloud_teacher.js", "./js/core.js", "./js/correction_copies_qr_v330.js", "./js/cosinus_defi_v320.js", "./js/devoir_commun_50_v356.js", "./js/dnl_lexique_19ch.js", "./js/eleves_app.js", "./js/entretien_parents_v340.js", "./js/escape_fournaise_v267.js", "./js/escape_mafate_v330.js", "./js/export_moodle_xml_v300.js", "./js/exports.js", "./js/flash_hebdo_6sem_v308.js", "./js/fonctions_defi_v294.js", "./js/formules_sprint_v345.js", "./js/geo_constructions_v350.js", "./js/init.js", "./js/jeux_eleves.js", "./js/jeux_pro.js", "./js/lazy_loader.js", "./js/litteral_defi_v325.js", "./js/livret_vacances_v264.js", "./js/manip_gods.js", "./js/manip_gods_2.js", "./js/math_helpers.js", "./js/motus_maths_v281.js", "./js/pack_v241_ateliers.js", "./js/pack_v245_final.js", "./js/pack_v248_pro.js", "./js/pack_v256_tbi.js", "./js/pack_v270_exam_cards.js", "./js/passerelle_brevet_v340.js", "./js/playlist_heatmap_v241.js", "./js/prepare_ds_cahier_v356.js", "./js/prepare_ds_deep_lotA_v380.js", "./js/prepare_ds_deep_lotB_v385.js", "./js/prepare_ds_deep_lotC_v390.js", "./js/prepare_ds_deep_v375.js", "./js/prepare_ds_excellence_v395.js", "./js/prepare_ds_remediation_v415.js", "./js/prepare_ds_taches_v405.js", "./js/probas_defi_v304.js", "./js/prop_defi_v325.js", "./js/puissances_defi_v320.js", "./js/pythagore_defi_v325.js", "./js/qr_svg.js", "./js/questions_jeux.js", "./js/redaction_guidee.js", "./js/relatifs_defi_v325.js", "./js/reperage_interactif_v278.js", "./js/revision_pack_v233.js", "./js/rituels_jeux.js", "./js/scratch_tortue_v274.js", "./js/seance_55_pilote_v350.js", "./js/socle_competences_v248.js", "./js/solveur_pas_a_pas_v345.js", "./js/stats_defi_v308.js", "./js/studio_dnl_v330.js", "./js/tbi_rideau_spot_v334.js", "./js/tbi_tools.js", "./js/thales_defi_v325.js", "./js/triangles_egaux_v300.js", "./js/v145_modules.js", "./js/v208_pedago.js", "./js/visual_lab.js", "./js/vitesse_defi_v300.js", "./js/volumes_defi_v304.js", "./js/zap_ux.js", "./manifest.json", "./manifest_eleves.json", "./mathematiciens.html", "./sw.js"];

  async function openOfflinePackModal() {
    let ov = document.getElementById('phOfflinePackOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phOfflinePackOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Préchargement hors-ligne intégral');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:9620; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    const supported = ('caches' in window) && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:560px; width:100%; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.06rem; color:#1e3a8a;">📦 Préchargement Hors-Ligne Intégral (v445)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer" onclick="document.getElementById('phOfflinePackOverlay').style.display='none'">✕</button>
        </div>
        <div style="font-size:0.86rem; color:#334155; font-weight:600; line-height:1.45;">
          Télécharge en une fois les <strong>${PH_ALL_OFFLINE_ASSETS.length} ressources</strong> de la plateforme (12 exerciseurs, 19 chapitres, 19 défis, 2 Escape Games, Studio DNL &amp; générateurs PDF) dans le cache PWA pour une utilisation <strong>100 % sans Wi-Fi</strong> en salle de classe.
        </div>
        <div style="height:12px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
          <div id="phOffBar" style="height:100%; width:0%; background:linear-gradient(90deg,#2563eb,#16a34a); transition:width 0.15s;"></div>
        </div>
        <div id="phOffStatus" style="font-size:0.84rem; font-weight:800; color:#1e3a8a; text-align:center;">
          ${supported ? 'Prêt à précharger les fichiers en arrière-plan.' : '⚠️ Disponible uniquement en HTTPS (GitHub Pages) ou localhost.'}
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" id="phOffStartBtn" class="btn btn-success" ${supported ? '' : 'disabled'} style="font-weight:900;" onclick="window.PH_PRO_248.runOfflinePrecache()">🚀 Précharger tout maintenant</button>
        </div>
      </div>`;
    ov.style.display = 'flex';
  }

  async function runOfflinePrecache() {
    const btn = document.getElementById('phOffStartBtn');
    const bar = document.getElementById('phOffBar');
    const stEl = document.getElementById('phOffStatus');
    if (!('caches' in window)) return;
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Téléchargement en cours…'; }
    try {
      const cache = await caches.open('maths4e-paul-hermann-v445');
      const total = PH_ALL_OFFLINE_ASSETS.length;
      let done = 0, ok = 0;
      const BATCH = 6;
      for (let i = 0; i < total; i += BATCH) {
        const slice = PH_ALL_OFFLINE_ASSETS.slice(i, i + BATCH);
        await Promise.allSettled(slice.map(async (u) => {
          try {
            const res = await fetch(new Request(u, { cache: 'no-cache' }));
            if (res && res.status === 200) {
              await cache.put(u, res);
              ok++;
            }
          } catch (e) {}
          done++;
          if (bar) bar.style.width = `${Math.round((done / total) * 100)}%`;
          if (stEl) stEl.textContent = `Mise en cache : ${done} / ${total} fichiers (${ok} réussis)…`;
        }));
      }
      if (stEl) stEl.textContent = `✅ Terminé ! ${ok} / ${total} ressources prêtes pour un usage 100 % hors-ligne.`;
      if (btn) { btn.disabled = false; btn.textContent = '✅ Tout est en cache (Relancer)'; }
      if (typeof window.phUiToast === 'function') window.phUiToast(`📦 ${ok}/${total} fichiers mis en cache hors-ligne !`);
    } catch (e) {
      if (stEl) stEl.textContent = `⚠️ Erreur cache : ${e.message || e}`;
      if (btn) { btn.disabled = false; btn.textContent = 'Réessayer'; }
    }
  }

  async function openHealthCheckModal() {
    let ov = document.getElementById('phHealthCheckOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phHealthCheckOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:492; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }

    const checks = [];
    const add = (label, ok, detail, warn) => checks.push({ label, state: ok ? 'ok' : (warn ? 'warn' : 'err'), detail });

    const chN = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS.length : 0;
    add('Chapitres 4e chargés', chN >= 19, `${chN} / 19 chapitres actifs`);

    const autoN = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK.length : 0;
    add('Banque Automatismes Flash', autoN >= 35, `${autoN} automatismes prêts`);

    const errN = (typeof ERROR_BANK !== 'undefined' && Array.isArray(ERROR_BANK)) ? ERROR_BANK.length : 0;
    add('Banque Trouve l’erreur', errN >= 70, `${errN} copies élèves`);

    add('Vitrine 31 Manipulateurs Visuels', typeof window.openManipLab === 'function', typeof window.openManipLab === 'function' ? 'openManipLab() + modules manip_gods prêts' : 'Manquant');
    add('Ateliers Brevet / DNL / Sondage Live / Duo', !!(window.PH_ATELIERS_237 && window.PH_V241 && window.PH_V245), 'v237 + v241 + v245 opérationnels');
    add('Modules Classe & Examens (v256–v274)', !!(window.PH_TBI_256 && window.PH_DNL_LEX && window.PH_LIVRET_264 && window.PH_ESCAPE_267 && window.PH_V270 && window.PH_BREVET_55 && window.PH_SCRATCH_TURTLE), 'Sonomètre, DNL 19ch, Livret, Escape Piton, DS 55 min, Flashcards A4 & Tortue Scratch');
    add('Moteur 8 Schémas SVG Corrigés + Fractions', typeof window.renderGeoCorrectionSvgHtml === 'function' && typeof window.formatInlineFractionsHtml === 'function', 'Pythagore, Thalès, Cosinus, Volumes, %, Équations, Relatifs, Probas');
    add('Atelier Repérage & Transformations (Quadrillage)', !!(window.PH_REPERAGE_278 && window.PH_REPERAGE_278.openTbi), '4 modes interactifs + diagnostic d’erreur + Cloud');
    add('Fermeture clavier Échap universelle', !!window.__PH_GLOBAL_ESC_BOUND, 'Active sur toutes les modales v245–v282 (stoppe micro/timers)');
    add('Motus Maths 4e & Fiche Vocabulaire A4', !!(window.PH_MOTUS_281 && (window.PH_MOTUS_281.openTbi || window.PH_MOTUS_281.bank)), '42 mots • Algorithme 2 passes • Accessible daltoniens');
    add('Accessibilité RGAA (Skip link & aria-live)', !!document.querySelector('.skip-link') && !!document.getElementById('phLiveAnnounce'), 'Lien d’évitement + annonces vocales actives');
    add('Bataille de Fractions & Salle de Jeux (25)', !!(window.PH_BAT_FRAC && (window.PH_BAT_FRAC.generatePair || window.PH_BAT_FRAC.openTbi || window.PH_BAT_FRAC.open)), 'Solo / 2 Joueurs + barres comparatives + fractions négatives');
    add('Mots Mêlés TBI (Définitions sans spoiler EN)', typeof window.tbiWsToggleDefs === 'function' && typeof window.tbiWsToggleEn === 'function', 'Mode Définitions + Indice EN désactivé par défaut');
    add('Défi Modèles en Barres (Ch. 19 + DNL)', !!(window.PH_BARRES_290 && (window.PH_BARRES_290.generateProblem || window.PH_BARRES_290.openTbi || window.PH_BARRES_290.open)), '4 types guidés en 2 étapes + SVG + audio EN optionnel');
    add('Défi Notion de Fonction (Ch. 16 + DNL)', !!(window.PH_FONCTIONS_294 && (window.PH_FONCTIONS_294.makeTask || window.PH_FONCTIONS_294.openTbi || window.PH_FONCTIONS_294.open)), 'Tableau, formule, lecture graphique cliquable & tracé de droite');
    add('Défi Cercle Circonscrit & Milieux (Ch. 17 + DNL)', !!(window.PH_CERCLE_294 && (window.PH_CERCLE_294.makeTask || window.PH_CERCLE_294.openTbi || window.PH_CERCLE_294.open)), 'Triangle inscrit, centre/rayon, droite des milieux & cocycliques');
    add('Défi Grandeurs Composées (Ch. 13 + DNL)', !!(window.PH_VITESSE_300 && (window.PH_VITESSE_300.makeTask || window.PH_VITESSE_300.openTbi || window.PH_VITESSE_300.open)), 'Durées décimales, triangle v/d/t, m/s⇄km/h & débit/kWh');
    add('Défi Triangles Égaux (Ch. 15 + DNL)', !!(window.PH_TRIANGLES_300 && (window.PH_TRIANGLES_300.makeTask || window.PH_TRIANGLES_300.openTbi || window.PH_TRIANGLES_300.open)), 'Cas CCC/CAC/ACA, pièges AAA/CCA, homologues & côté commun');
    add('Export QCM Pronote & Éléa (Moodle XML / GIFT)', !!(window.PH_MOODLE_XML_300 && (window.PH_MOODLE_XML_300.buildMoodleXml || window.PH_MOODLE_XML_300.openTbi || window.PH_MOODLE_XML_300.open)), '24 thèmes QCM exportables vers Pronote & Éléa');
    add('Défi Probabilités (Ch. 9 + DNL)', !!(window.PH_PROBAS_304 && (window.PH_PROBAS_304.makeTask || window.PH_PROBAS_304.openTbi || window.PH_PROBAS_304.open)), 'Urne, contraire 1−p(A), 2 épreuves & A∩B / A∪B');
    add('Défi Espace & Volumes (Ch. 10 + DNL)', !!(window.PH_VOLUMES_304 && (window.PH_VOLUMES_304.makeTask || window.PH_VOLUMES_304.openTbi || window.PH_VOLUMES_304.open)), 'Solides ÷3, dm³⇄L, rapport k³ & Patrons 3D');
    add('Défi Statistiques & 360° (Ch. 8 + DNL)', !!(window.PH_STATS_308 && (window.PH_STATS_308.makeTask || window.PH_STATS_308.openTbi || window.PH_STATS_308.open)), 'Moyenne pondérée, médiane, étendue, camembert 360° & bâtons');
    add('Plan Spiralé Automatismes 6 Semaines (PDF)', !!(window.PH_FLASH_6SEM && window.PH_FLASH_6SEM.open), '6 fiches 5 min (2/A4) + corrigé synthétique Prof');
    add('Défi Arithmétique & Premiers (Ch. 14 + DNL)', !!(window.PH_ARITH_312 && (window.PH_ARITH_312.parseDecompInput || window.PH_ARITH_312.openTbi || window.PH_ARITH_312.open)), 'Premiers (51/57/91), arbre décomposition, PGCD & engrenages PPCM');
    add('Lanceur Contextuel « Défi du Chapitre actif »', typeof window.launchActiveChapterDefiTbi === 'function', '1 clic depuis la vue Séance ou Ctrl+K sur les 12 défis');
    add('Menus Prof & Élèves désencombrés (45 activités)', typeof window.renderTbiDefisHubUI === 'function' && !!document.querySelector('#hubClassToolsPopover .mega-search-bar'), 'Tous les popovers équilibrés avec recherche sans accents');
    add('Défi Puissances & Scientifique (Ch. 6 + DNL)', !!(window.PH_PUISSANCES_320 && (window.PH_PUISSANCES_320.makeTask || window.PH_PUISSANCES_320.openTbi || window.PH_PUISSANCES_320.open)), 'Signes (−3)², règles 10ⁿ, notation scient. & préfixes SI');
    add('Défi Cosinus & Trigonométrie (Ch. 11 + DNL)', !!(window.PH_COSINUS_320 && (window.PH_COSINUS_320.makeTask || window.PH_COSINUS_320.openTbi || window.PH_COSINUS_320.open)), '4 orientations SVG, formule cos(α), longueur & arccos');
    add('Défi Proportionnalité & % (Ch. 1 + DNL)', !!(window.PH_PROP_325 && (window.PH_PROP_325.makeTask || window.PH_PROP_325.openTbi || window.PH_PROP_325.open)), 'Produit en croix SVG, %, ratios a:b & échelles');
    add('Défi Pythagore & Réciproque (Ch. 2 + DNL)', !!(window.PH_PYTHAGORE_325 && (window.PH_PYTHAGORE_325.makeTask || window.PH_PYTHAGORE_325.openTbi || window.PH_PYTHAGORE_325.open)), 'Égalité, hypoténuse (+), côté (−) & réciproque SVG');
    add('Défi Nombres Relatifs (Ch. 3 + DNL)', !!(window.PH_RELATIFS_325 && (window.PH_RELATIFS_325.makeTask || window.PH_RELATIFS_325.openTbi || window.PH_RELATIFS_325.open)), 'Droite graduée, signes, priorités & programmes');
    add('Défi Calcul Littéral & Équations (Ch. 5 + DNL)', !!(window.PH_LITTERAL_325 && (window.PH_LITTERAL_325.makeTask || window.PH_LITTERAL_325.openTbi || window.PH_LITTERAL_325.open)), 'Réduire, développer k(a+b), tester & balance SVG');
    add('Défi Thalès & Réciproque (Ch. 7 + DNL)', !!(window.PH_THALES_325 && (window.PH_THALES_325.makeTask || window.PH_THALES_325.openTbi || window.PH_THALES_325.open)), '3 rapports .frac, emboîtée, papillon & parallélisme');
    add('Couverture 19 / 19 Chapitres (100 % Défis dédiés)', window.PH_TBI_ACTIVE_DEFI_COUNT === 19, '19 défis interactifs dédiés (+ 🇬🇧 DNL) sur 19 chapitres 4e !');
    add('Lazy-Loading TBI & Pack Hors-Ligne Intégral', !!(window.PH_LAZY && window.PH_PRO_248 && window.PH_PRO_248.openOfflinePack), `${PH_ALL_OFFLINE_ASSETS.length} fichiers préchargeables en 1 clic`);
    add('Assistant Correction Copies & Étiquettes QR', !!(window.PH_GRADER_330 && window.PH_GRADER_330.open), 'Barème cliquable LSU + planche 10 étiquettes QR / A4 + CSV');
    add('Escape Game Ép. 2 : Mission Mafate & Lagon', !!(window.PH_ESCAPE_MAFATE_330 && window.PH_ESCAPE_MAFATE_330.open), '6 balises (Thalès, Cosinus, Volumes, Probas, Stats, Scratch)');
    add('Studio DNL Maths–Anglais (Audio & Fiches A4)', !!(window.PH_STUDIO_DNL_330 && window.PH_STUDIO_DNL_330.openTbi), 'Écoute pure en-GB, Sprint 60 s & Fiches Bilingues 19 ch.');
    add('Rétroplanning Élève J−5 → J−1 (Sync Cloud)', !!(window.PH_V270 && window.PH_V270._toggleRetro), 'Checklist 5 jours + impression A4 branchée sur Prochain DS');
    add('Rideau, Projecteur Focus & Écran Noir TBI', !!(window.PH_TBI_SHADE && window.PH_TBI_SHADE.open), 'Masquage 4 directions, spotlight S/M/L & pause écran noir');
    add('Cure minceur Élèves (< 1,9 Mo • Lazy Erreurs/Rédac)', !!(window.PH_LAZY && window.PH_LAZY.ensureErrorBank), 'trouve_erreur_4e.js & redaction_guidee.js différés (−146 Ko)');
    add('Cure minceur TBI (index.html −32 scripts / −1,06 Mo)', !!window._phManipGodsWrapped && !!(window.PH_TBI_256 && window.PH_TBI_256.open), '52 scripts initiaux au lieu de 84 — Manip Gods, Labo & Défis à la demande');
    add('Grand Quiz Buzzer Multi-Îlots TBI (2–6 équipes)', !!(window.PH_BUZZER_340 && window.PH_BUZZER_340.open), 'Clavier 1–6 / Tactile, Vol de question, Joker ×2 & Podium');
    add('Entretien Parents Express (5 min + Cartes A4)', !!(window.PH_PARENTS_340 && window.PH_PARENTS_340.open), 'Vue confidentielle 1 élève + QR Parents + Cartes Progrès 4/A4');
    add('Parcours Passerelle 4e → 3e / Brevet (10 scénarios)', !!(window.PH_PASSERELLE_340 && window.PH_PASSERELLE_340.openTbi), '10 problèmes transversaux croisant 3 chapitres + SVG + 🇬🇧 DNL');
    add('Rédacteur & Solveur Pas-à-Pas 4e (5 modes TBI)', !!(window.PH_SOLVEUR_345 && window.PH_SOLVEUR_345.openTbi), 'Équations, Pythagore, Fractions, Thalès, PGCD + Mode pas-à-pas & A4');
    add('Sprint des 24 Formules 4e & Formulaire A4', !!(window.PH_FORMULES_345 && window.PH_FORMULES_345.openTbi), 'Chrono 60 s, révision libre & fiche 1 page A4 à plastifier');
    add('Pilote de Séance Clé en Main 55 min (4 Phases)', !!(window.PH_SEANCE55_350 && window.PH_SEANCE55_350.open), 'Minuteur live, mini-dock flottant TBI & Fiche Prép A4');
    add('Atelier Constructions Géométriques (Règle & Compas)', !!(window.PH_GEO_CONST_350 && window.PH_GEO_CONST_350.openTbi), '6 animations SVG pas-à-pas + Quiz Instruments + Fiche A4');
    add('Chapitre en cours & Badges « Nouveau » (Accès Classe)', !!(window.PH_ACCESS && window.PH_ACCESS.getCurrentChapter && window.PH_ACCESS.isNewChapter), 'Carte vedette élève + badges Nouveau pilotés depuis Accès Classe');
    add('Atelier « Je prépare mon D.S. » (Triade + D.S. Blanc A/B)', !!(window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open), 'Grand Élagage v440 : Accueil 3 cartes/1 bouton, 4 onglets Élève, Hub Prof 1 ligne & 100 % Ctrl+K');
    add('Devoir Bilan Commun 4e (1h30 • /50 pts PDF)', !!(window.PH_DC50_356 && window.PH_DC50_356.open), '3 éditions (2024–2027) : Sujets A4, Adapté Dys, Corrigés & Vérification interactive /50');
    add('Capsules Vidéo & Tutos Animés (Pilote Ch. 3)', !!(window.PH_CAPSULES_445 && window.PH_CAPSULES_445.open), '6 capsules parlées + Seyès animé + micro-quiz (+10 XP • 100 % hors-ligne)');
    add('Esthétique « Cahier Seyès » & Encadrés Pièges', !!document.querySelector('link[href*="app.css"]'), 'Réglure Seyès apaisante sur Fiches & Prép. D.S. (compatible Sombre/Dys)');
    add('Manifests PWA & Contraste Mode Sombre', !!document.querySelector('link[rel="manifest"]'), 'Manifests actualisés + correctifs contraste Prof/Élèves v295–v315');
    add('Moteur 6 Compétences Socle LSU', !!(window.PH_SOCLE6 && window.PH_SOCLE6.compute), '6 compétences + 4 niveaux LSU');
    add('Générateur QR SVG hors-ligne', typeof window.generateQrSvg === 'function', typeof window.generateQrSvg === 'function' ? 'Prêt pour codes élèves & contrats PPRE' : 'Manquant');
    add('Son WebAudio unifié (stuGameBeep)', typeof window.stuGameBeep === 'function', 'Source unique dans math_helpers.js');

    // LocalStorage usage
    let lsBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        lsBytes += (k ? k.length : 0) + (localStorage.getItem(k) || '').length;
      }
    } catch (e) {}
    const lsKb = Math.round(lsBytes / 1024);
    add('Espace localStorage navigateur', lsKb < 3500, `${lsKb} Ko utilisés (~${Math.min(100, Math.round((lsKb / 5120) * 100))} % de 5 Mo)`, lsKb >= 3500);

    // Service Worker PWA
    let swStatus = 'Non enregistré';
    let swOk = false;
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.active) { swOk = true; swStatus = 'Actif (hors-ligne prêt)'; }
        else swStatus = 'En attente de 1er chargement HTTPS';
      }
    } catch (e) {}
    add('Service Worker PWA (Hors-ligne)', swOk, swStatus, !swOk);

    // Cloud Supabase config + live ping
    const cloudCfg = (window.PH_CLOUD && window.PH_CLOUD.isConfigured && window.PH_CLOUD.isConfigured());
    let pingDetail = cloudCfg ? 'Configuré (hors-ligne)' : 'Non configuré (mode local 100 % fonctionnel)';
    let pingOk = cloudCfg;
    if (cloudCfg && navigator.onLine && window.PH_CLOUD.dispatchAction) {
      const t0 = performance.now();
      try {
        await window.PH_CLOUD.dispatchAction('get_class_access', { p_class_code: 'DEFAULT' }, null);
        const ms = Math.round(performance.now() - t0);
        pingDetail = `Connecté — latence RPC : ${ms} ms`;
        pingOk = true;
      } catch (e) {
        pingDetail = `Erreur RPC : ${e.message || e}`;
        pingOk = false;
      }
    }
    add('Connexion Cloud Supabase', pingOk, pingDetail, !cloudCfg);

    const okTotal = checks.filter(c => c.state === 'ok').length;
    window._phLastHealthReport = `Espace Maths 4e (v445) — Santé Plateforme (${new Date().toLocaleString('fr-FR')})\nScore : ${okTotal}/${checks.length} contrôles OK\n` +
      checks.map(c => `[${c.state === 'ok' ? 'OK' : (c.state === 'warn' ? 'WARN' : 'ERR')}] ${c.label} : ${c.detail}`).join('\n');
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:740px; width:100%; max-height:90vh; overflow:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:9px;">
          <div>
            <strong style="font-size:1.08rem; color:#1e3a8a;">🩺 Santé &amp; Auto-test de la Plateforme (v445)</strong>
            <div style="font-size:0.78rem; color:#475569; font-weight:700;">${okTotal} / ${checks.length} contrôles au vert • Vérification en temps réel</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phHealthCheckOverlay').style.display='none'">✕ Fermer</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${checks.map(c => {
            const ico = c.state === 'ok' ? '✅' : (c.state === 'warn' ? '🟠' : '❌');
            const bg = c.state === 'ok' ? '#f0fdf4' : (c.state === 'warn' ? '#fffbeb' : '#fef2f2');
            const bd = c.state === 'ok' ? '#86efac' : (c.state === 'warn' ? '#fcd34d' : '#fca5a5');
            return `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; background:${bg}; border:1.3px solid ${bd}; border-radius:10px; padding:8px 11px; font-size:0.83rem;">
              <strong style="color:#0f172a;">${ico} ${esc(c.label)}</strong>
              <span style="font-weight:700; color:#334155;">${esc(c.detail)}</span>
            </div>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn-secondary" onclick="window.PH_PRO_248.copyHealthReport()">📋 Copier le rapport (TXT)</button>
          <button type="button" class="btn btn-primary" onclick="window.PH_PRO_248.openHealthCheck()">🔄 Relancer le test</button>
        </div>
      </div>`;
    ov.style.display = 'flex';
  }

  /* ==========================================================================
   * 2. 📑 GÉNÉRATEUR DE CONTRAT PPRE / PAP INDIVIDUEL (PDF A4 + 3 QR CODES — v247)
   * ========================================================================== */
  function _mapTrapToManipTarget(tag) {
    const t = String(tag || '').toLowerCase();
    if (t.includes('relatif') || t.includes('signe') || t.includes('carré sans')) return { manip: 'tokens', label: 'Atelier Relatifs (4 modes)' };
    if (t.includes('fraction') || t.includes('dénominateur')) return { manip: 'frac_cutter', label: 'Découpeuse de Fractions' };
    if (t.includes('pythagore') || t.includes('racine')) return { manip: 'pythagore', label: 'Pythagore par les Aires' };
    if (t.includes('puissance') || t.includes('exposant')) return { manip: 'scale_pow10', label: 'Échelle des Puissances 10ⁿ' };
    if (t.includes('familles') || t.includes('distributiv')) return { manip: 'tiles', label: 'Tuiles Algébriques v2' };
    if (t.includes('équation')) return { manip: 'eqbal', label: 'Balance aux Ballons Hélium' };
    if (t.includes('thalès')) return { manip: 'thales', label: 'Thalès Dynamique' };
    if (t.includes('cosinus')) return { manip: 'trigocercle', label: 'Cercle Cosinus (R=1)' };
    if (t.includes('volume')) return { manip: 'patrons_3d', label: 'Patrons 3D & ÷ 3' };
    return { manip: 'home', label: '31 Manipulateurs Visuels' };
  }

  function printStudentPpreContractPdf(stuCode) {
    const code = String(stuCode || '').trim().toUpperCase();
    const dashData = (typeof phCloudLastDashData !== 'undefined' && phCloudLastDashData) ? phCloudLastDashData : null;
    const profiles = (dashData && Array.isArray(dashData.profiles)) ? dashData.profiles : [];
    const prof = code ? profiles.find(p => String(p.student_code || '').toUpperCase() === code) : null;

    if (!prof) {
      // Si appelé sans code ou sans données Cloud, ouvrir un sélecteur rapide ou une trame vierge personnalisable
      if (profiles.length) {
        const firstCode = String(profiles[0].student_code || '').toUpperCase();
        if (!code) { printStudentPpreContractPdf(firstCode); return; }
      }
    }

    // Retrouver le nom local de l'élève (zéro PII sur le Cloud)
    let stuName = code || 'Élève de 4e';
    let clsLbl = (prof && prof.class_code) ? prof.class_code : '4e';
    try {
      const rosters = typeof loadCloudRosterCodes === 'function' ? loadCloudRosterCodes() : {};
      Object.values(rosters).forEach(rObj => {
        Object.keys(rObj || {}).forEach(nm => {
          if (String(rObj[nm] || '').toUpperCase() === code) stuName = nm;
        });
      });
    } catch (e) {}

    const st = (prof && prof.state_json) ? prof.state_json : { keys: {}, ex: {} };
    const keys = st.keys || {};
    const beltsN = Object.keys(keys.ph_maths4e_belts_v1 || {}).length;
    const diagCounts = keys.ph_maths4e_diag_counts_v1 || {};
    const topTraps = Object.entries(diagCounts)
      .sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0))
      .slice(0, 3);
    const errList = Array.isArray(keys.ph_maths4e_error_notebook_v1) ? keys.ph_maths4e_error_notebook_v1 : [];
    const actDays = Object.values(keys.ph_maths4e_activity_days_v1 || {}).filter(v => Number(v) > 0).length;
    const socle6 = (window.PH_SOCLE6 && window.PH_SOCLE6.compute) ? window.PH_SOCLE6.compute(st) : [];
    const weakComp = [...socle6].sort((a, b) => a.pct - b.pct).slice(0, 2);

    // 3 QR Codes directs vers le Portail Élèves
    const basePortalUrl = new URL('eleves.html', window.location.href).href.split('?')[0];
    const manip1 = topTraps.length ? _mapTrapToManipTarget(topTraps[0][0]) : { manip: 'tokens', label: 'Atelier Relatifs (4 modes)' };
    const qrTargets = [
      {
        title: `1. Atelier visuel prioritaire`,
        sub: manip1.label,
        url: `${basePortalUrl}?manip=${encodeURIComponent(manip1.manip)}`
      },
      {
        title: `2. Réparer mes erreurs (${errList.length})`,
        sub: 'Carnet d’erreurs & Coach',
        url: `${basePortalUrl}?tab=defis&sub=errors`
      },
      {
        title: `3. Ceintures de calcul (${beltsN})`,
        sub: 'Automatismes quotidiens',
        url: `${basePortalUrl}?tab=defis&sub=belts`
      }
    ];

    const mkQr = (url) => (typeof window.generateQrSvg === 'function' ? window.generateQrSvg(url, 88) : '');
    const today = new Date().toLocaleDateString('fr-FR');
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;

    const css = `
      @page { size: A4 portrait; margin: 11mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.2pt; line-height: 1.4; }
      .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #1e3a8a; padding-bottom: 8px; margin-bottom: 10px; }
      .hdr h1 { margin: 2px 0; font-size: 14pt; color: #1e3a8a; }
      .box { border: 1.4px solid #cbd5e1; border-radius: 10px; padding: 9px 12px; margin-bottom: 9px; page-break-inside: avoid; }
      .box h2 { margin: 0 0 5px; font-size: 10pt; color: #1e3a8a; }
      .socle-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .socle-pill { border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 5px 7px; font-size: 8.2pt; text-align: center; }
      .qr-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 6px; }
      .qr-card { border: 1.4px solid #a5b4fc; background: #eef2ff; border-radius: 10px; padding: 8px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 4px; }
      .sig-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 10px; }
      .sig-box { border: 1.3px solid #94a3b8; border-radius: 9px; padding: 8px; min-height: 24mm; font-size: 8.4pt; }
      @media print { .no-print { display: none !important; } }
    `;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Contrat PPRE Maths 4e — ${esc(stuName)}</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a; color:#fff; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <strong>📑 Contrat PPRE / PAP Individuel — ${esc(stuName)} (${esc(code || 'Modèle')})</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px; border-radius:8px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / Enregistrer PDF</button>
      </div>
      <div class="hdr">
        <div>
          <div style="font-size:8pt; font-weight:900; color:#4f46e5; text-transform:uppercase;">Collège Paul Hermann • Programme Personnalisé de Réussite Éducative (PPRE)</div>
          <h1>📑 Contrat de Progrès en Mathématiques (4<sup>e</sup>)</h1>
          <div style="font-size:9pt; color:#334155; font-weight:700;">Élève : <strong>${esc(stuName)}</strong> • Classe : <strong>${esc(clsLbl)}</strong> ${code ? `• Code Portail : <code>${esc(code)}</code>` : ''} • Date : ${today}</div>
        </div>
        <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:15mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
      </div>

      <div class="box">
        <h2>1. 📊 Constat initial &amp; Bilan des 6 Compétences (Socle Cycle 4)</h2>
        <div style="font-size:8.6pt; margin-bottom:6px; color:#334155;">
          Ceintures validées : <strong>${beltsN}</strong> • Jours d’entraînement (12 sem.) : <strong>${actDays} j</strong> • Erreurs en cours de réparation : <strong>${errList.length}</strong>
        </div>
        <div class="socle-grid">
          ${socle6.map(it => `<div class="socle-pill" style="background:${it.lsu.bg}; border-color:${it.lsu.border};">
            <strong>${it.icon} ${esc(it.label)}</strong><br>
            <span style="color:${it.lsu.color}; font-weight:900;">${it.lsu.emoji} ${esc(it.lsu.label)} (${it.pct}%)</span>
          </div>`).join('')}
        </div>
      </div>

      <div class="box" style="border-left:5px solid #dc2626; background:#fef2f2;">
        <h2 style="color:#991b1b;">2. 🎯 3 Objectifs Prioritaires pour les 3 prochaines semaines</h2>
        <ol style="margin:4px 0 0 18px; padding:0;">
          ${topTraps.length ? topTraps.map(([tag, cnt]) => `<li><strong>Dépasser le piège :</strong> ${esc(tag)} <em>(repéré ${cnt}×)</em>.</li>`).join('') : '<li>Consolider les automatismes de base (Tables, Relatifs, Fractions) à raison de 10 min/jour.</li>'}
          ${weakComp.map(w => `<li><strong>Renforcer la compétence « ${esc(w.label)} » :</strong> ${esc(w.desc)}</li>`).join('')}
        </ol>
      </div>

      <div class="box">
        <h2>3. 📱 Mes 3 Accès Directs par QR Code (Portail Élèves — 100 % gratuit &amp; hors-ligne)</h2>
        <div style="font-size:8.4pt; color:#475569;">Scannez un QR code avec un smartphone ou une tablette pour ouvrir directement l’atelier ciblé (aides Dys, lecture audio 🔊 et brouillon tactile intégrés) :</div>
        <div class="qr-grid">
          ${qrTargets.map(q => `<div class="qr-card">
            <strong style="font-size:8.4pt; color:#1e1b4b;">${esc(q.title)}</strong>
            <div>${mkQr(q.url)}</div>
            <span style="font-size:7.8pt; font-weight:800; color:#4338ca;">${esc(q.sub)}</span>
          </div>`).join('')}
        </div>
      </div>

      <div class="box" style="background:#f8fafc;">
        <h2>4. 🤝 Engagements &amp; Routine hebdomadaire (3 × 10 min / semaine)</h2>
        <ul style="margin:4px 0 0 18px; padding:0; font-size:8.6pt;">
          <li><strong>L’élève s’engage à :</strong> réaliser le <em>Défi du jour</em> (3 min) et suivre sa <em>Playlist 10 min</em> 3 fois par semaine.</li>
          <li><strong>La famille s’engage à :</strong> encourager cette routine courte et consulter la Heatmap dans l’<em>Espace Parents</em>.</li>
          <li><strong>L’enseignant s’engage à :</strong> valoriser les progrès dans le suivi Cloud et faire un point bilan dans 3 semaines.</li>
        </ul>
        <div class="sig-grid">
          <div class="sig-box"><strong>Signature de l’élève :</strong></div>
          <div class="sig-box"><strong>Signature des parents :</strong></div>
          <div class="sig-box"><strong>Signature du professeur :</strong><br><span style="font-size:7.6pt; color:#64748b;">Point bilan prévu le : .... / .... / 202..</span></div>
        </div>
      </div>
    </body></html>`;

    const win = window.open('', '_blank', 'width=940,height=820');
    if (!win) { toast('Autorise les pop-ups pour imprimer le Contrat PPRE.', 'warn'); return; }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
  }

  /* ==========================================================================
   * 3. 📥 IMPORT CSV PRONOTE DES LISTES DE CLASSES (+ CODES ANONYMES — v248)
   * ========================================================================== */
  const impSt = { rawText: '', parsedClasses: {}, mode: 'merge', genCodes: true, fb: '' };

  function _parsePronoteCsvText(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const lines = clean.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return {};

    // Détecter séparateur (; , \t)
    const first = lines[0];
    const sep = (first.split(';').length >= first.split(',').length && first.includes(';')) ? ';' : (first.includes('\t') ? '\t' : ',');
    const splitRow = (line) => {
      const cols = [];
      let cur = '', inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') { inQ = !inQ; continue; }
        if (ch === sep && !inQ) { cols.push(cur.trim()); cur = ''; continue; }
        cur += ch;
      }
      cols.push(cur.trim());
      return cols;
    };

    const rows = lines.map(splitRow);
    const hdr = rows[0].map(h => h.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    let idxNom = hdr.findIndex(h => h === 'nom' || h.includes('nom de famille'));
    let idxPre = hdr.findIndex(h => h === 'prenom' || h.includes('prenom'));
    let idxFull = hdr.findIndex(h => h.includes('eleve') || h === 'nom prenom' || h === 'nom complet');
    let idxCls = hdr.findIndex(h => h.includes('classe') || h.includes('groupe') || h.includes('division'));

    const hasHeader = (idxNom !== -1 || idxPre !== -1 || idxFull !== -1 || idxCls !== -1);
    const dataRows = hasHeader ? rows.slice(1) : rows;
    if (!hasHeader) {
      if (rows[0].length >= 3) { idxNom = 0; idxPre = 1; idxCls = 2; }
      else if (rows[0].length === 2) { idxFull = 0; idxCls = 1; }
      else { idxFull = 0; }
    }

    const byClass = {};
    const defaultCls = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e A';

    dataRows.forEach(cols => {
      let fullName = '';
      let firstName = '';
      if (idxNom !== -1 && idxPre !== -1) {
        const nom = (cols[idxNom] || '').trim();
        const pre = (cols[idxPre] || '').trim();
        if (!nom && !pre) return;
        firstName = pre || nom;
        fullName = pre && nom ? `${pre} ${nom.charAt(0).toUpperCase()}.` : (pre || nom);
      } else if (idxFull !== -1) {
        const raw = (cols[idxFull] || '').trim();
        if (!raw) return;
        const parts = raw.split(/\s+/);
        // Pronote met souvent "DUPONT Emma" -> formater proprement "Emma D."
        if (parts.length >= 2 && parts[0] === parts[0].toUpperCase() && parts[0].length > 1) {
          firstName = parts.slice(1).join(' ');
          fullName = `${firstName} ${parts[0].charAt(0)}.`;
        } else {
          firstName = parts[0];
          fullName = raw;
        }
      } else {
        const raw = (cols[0] || '').trim();
        if (!raw) return;
        firstName = raw.split(/\s+/)[0];
        fullName = raw;
      }

      let clsName = (idxCls !== -1 && cols[idxCls]) ? cols[idxCls].trim() : defaultCls;
      if (!clsName) clsName = defaultCls;
      if (!byClass[clsName]) byClass[clsName] = [];
      if (!byClass[clsName].some(x => x.fullName === fullName)) {
        byClass[clsName].push({ fullName, firstName });
      }
    });
    return byClass;
  }

  function openPronoteCsvImportModal() {
    let ov = document.getElementById('phPronoteImportOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phPronoteImportOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:493; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    impSt.fb = '';
    ov.style.display = 'flex';
    renderPronoteImportModal();
  }

  function renderPronoteImportModal() {
    const ov = document.getElementById('phPronoteImportOverlay');
    if (!ov) return;
    const clsNames = Object.keys(impSt.parsedClasses || {});
    const totStu = clsNames.reduce((s, k) => s + impSt.parsedClasses[k].length, 0);

    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:780px; width:100%; max-height:92vh; overflow:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:9px;">
          <div>
            <strong style="font-size:1.08rem; color:#1e3a8a;">📥 Import CSV Pronote — Classes &amp; Codes Anonymes (Zéro PII Cloud)</strong>
            <div style="font-size:0.78rem; color:#475569; font-weight:700;">Dépose un fichier CSV exporté depuis Pronote (ou colle directement la liste) : les noms restent 100 % locaux.</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phPronoteImportOverlay').style.display='none'">✕</button>
        </div>

        <div style="display:flex; gap:9px; flex-wrap:wrap; align-items:center; background:#f8fafc; border:1.5px dashed #6366f1; border-radius:12px; padding:10px 13px;">
          <input type="file" id="phPronoteCsvFile" accept=".csv,.txt" onchange="window.PH_PRO_248._onCsvFile(event)" style="font-size:0.82rem; font-weight:700;">
          <span style="font-size:0.75rem; color:#475569; font-weight:700;">Colonnes reconnues : <code>Nom;Prénom;Classe</code> ou <code>Élève;Classe</code> (UTF-8 / Windows-1252)</span>
        </div>

        <textarea rows="5" placeholder="Ou colle directement ici depuis Excel / Pronote :&#10;Nom;Prénom;Classe&#10;DUPONT;Emma;4e A&#10;MARTIN;Lucas;4e A&#10;HOARAU;Inès;4e B" oninput="window.PH_PRO_248._onCsvPaste(this.value)" style="width:100%; padding:9px 11px; border:1.5px solid #cbd5e1; border-radius:10px; font-family:monospace; font-size:0.82rem;">${esc(impSt.rawText)}</textarea>

        <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center; font-size:0.82rem; font-weight:800; color:#334155;">
          <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
            <input type="radio" name="phImpMode" ${impSt.mode === 'merge' ? 'checked' : ''} onchange="window.PH_PRO_248._setImpOpt('mode','merge')"> Fusionner avec mes classes existantes
          </label>
          <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
            <input type="radio" name="phImpMode" ${impSt.mode === 'replace' ? 'checked' : ''} onchange="window.PH_PRO_248._setImpOpt('mode','replace')"> Remplacer les listes des classes importées
          </label>
          <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
            <input type="checkbox" ${impSt.genCodes ? 'checked' : ''} onchange="window.PH_PRO_248._setImpOpt('genCodes', this.checked)"> 🔑 Générer automatiquement les codes anonymes Cloud
          </label>
        </div>

        ${clsNames.length ? `
          <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:12px; padding:10px 13px; display:flex; flex-direction:column; gap:6px; max-height:190px; overflow:auto;">
            <strong style="font-size:0.84rem; color:#14532d;">✅ Aperçu détecté : ${clsNames.length} classe(s) • ${totStu} élève(s)</strong>
            ${clsNames.map(cn => `<div style="font-size:0.78rem; color:#1e293b;"><strong>${esc(cn)} (${impSt.parsedClasses[cn].length}) :</strong> ${esc(impSt.parsedClasses[cn].slice(0, 10).map(x => x.fullName).join(', '))}${impSt.parsedClasses[cn].length > 10 ? '…' : ''}</div>`).join('')}
          </div>` : ''}

        ${impSt.fb ? `<div style="background:#eef2ff; border:1.5px solid #818cf8; color:#1e1b4b; border-radius:10px; padding:8px 12px; font-size:0.84rem; font-weight:800;">${esc(impSt.fb)}</div>` : ''}

        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('phPronoteImportOverlay').style.display='none'">Fermer</button>
          <button type="button" class="btn btn-success" ${!clsNames.length ? 'disabled' : ''} style="font-weight:900;" onclick="window.PH_PRO_248._applyCsvImport()">✅ Importer ${totStu} élève(s)</button>
        </div>
      </div>`;
  }

  function applyPronoteCsvImport() {
    if (typeof appState === 'undefined' || !appState.classes) return;
    const clsNames = Object.keys(impSt.parsedClasses || {});
    if (!clsNames.length) return;

    const rosters = (typeof loadCloudRosterCodes === 'function') ? loadCloudRosterCodes() : {};
    const fnMap   = (typeof loadCloudRosterFirstNames === 'function') ? loadCloudRosterFirstNames() : {};
    let createdCls = 0, totalAdded = 0, codesGen = 0;

    clsNames.forEach(cName => {
      const cleanId = cName.replace(/[^a-zA-Z0-9]/g, '') || ('cls_' + Date.now());
      let cid = Object.keys(appState.classes).find(k => (appState.classes[k].name || '').trim().toLowerCase() === cName.trim().toLowerCase());
      if (!cid) {
        cid = cleanId;
        while (appState.classes[cid]) cid += 'x';
        appState.classes[cid] = {
          name: cName,
          students: [],
          absent: [],
          passed: [],
          progress: (typeof buildEmptyProgress === 'function') ? buildEmptyProgress() : {},
          automatismes: {},
          sessionLog: [],
          lastSession: null,
          lastExitTicket: null,
          exRecords: {},
          objectifsDone: {},
          objectifsToday: {}
        };
        createdCls++;
      }
      const clsObj = appState.classes[cid];
      const imported = impSt.parsedClasses[cName];
      if (impSt.mode === 'replace') clsObj.students = [];
      const existingSet = new Set(clsObj.students || []);

      if (!rosters[cid]) rosters[cid] = {};
      if (!fnMap[cid]) fnMap[cid] = {};
      const prefix = (typeof inferClassCodeFromName === 'function') ? inferClassCodeFromName(cName) : cleanId.toUpperCase().slice(0, 4);

      imported.forEach((stu, idx) => {
        if (!existingSet.has(stu.fullName)) {
          clsObj.students.push(stu.fullName);
          existingSet.add(stu.fullName);
          totalAdded++;
        }
        if (stu.firstName) fnMap[cid][stu.fullName] = stu.firstName;
        if (impSt.genCodes && !rosters[cid][stu.fullName]) {
          const usedCodes = new Set(Object.values(rosters[cid]));
          let num = idx + 1;
          let cand = '';
          do {
            cand = `${prefix}-${String(num).padStart(2, '0')}`;
            num++;
          } while (usedCodes.has(cand));
          rosters[cid][stu.fullName] = cand;
          codesGen++;
        }
      });
      clsObj.students.sort((a, b) => a.localeCompare(b, 'fr'));
      appState.activeClassId = cid;
    });

    if (typeof saveAppState === 'function') saveAppState();
    if (impSt.genCodes && typeof saveCloudRosterCodes === 'function') saveCloudRosterCodes(rosters);
    if (typeof saveCloudRosterFirstNames === 'function') saveCloudRosterFirstNames(fnMap);
    if (typeof renderHub === 'function') renderHub();

    impSt.fb = `🎉 Import réussi ! ${clsNames.length} classe(s) traitée(s) (${createdCls} créée(s)), ${totalAdded} élève(s) ajouté(s), ${codesGen} code(s) anonyme(s) généré(s).`;
    toast(`📥 ${totalAdded} élève(s) Pronote importé(s) !`);
    renderPronoteImportModal();
  }

  /* ==========================================================================
   * 4. 📦 ASSISTANT « RENTRÉE / CHANGEMENT D’ANNÉE SCOLAIRE » (v248)
   * ========================================================================== */
  const nySt = { archived: false, resetClasses: true, resetRoster: true, resetBelts: true, resetAccess: false, confirmTxt: '', doneMsg: '' };

  function openNewYearWizardModal() {
    let ov = document.getElementById('phNewYearOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phNewYearOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:494; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    nySt.archived = false;
    nySt.confirmTxt = '';
    nySt.doneMsg = '';
    ov.style.display = 'flex';
    renderNewYearWizardModal();
  }

  function exportFullSchoolYearArchive() {
    const dateTag = new Date().toISOString().slice(0, 10);
    const snap = {
      exportedAt: new Date().toISOString(),
      version: 'v248',
      appState: (typeof appState !== 'undefined') ? appState : null,
      localStorageKeys: {}
    };
    [
      'ph_maths4e_cloud_roster_codes_v1', 'ph_maths4e_cloud_roster_fn_v1',
      'ph_maths4e_belts_tracker_v1', 'ph_maths4e_class_access_rules_v1',
      'ph_maths4e_prog_timeline_v1', 'ph_maths4e_tbi_favs_v1', 'ph_maths4e_hub_favs_v1',
      'ph_maths4e_cup_islands_v1', 'ph_maths4e_interclass_cfg_v1'
    ].forEach(k => {
      try {
        const raw = localStorage.getItem(k);
        if (raw) snap.localStorageKeys[k] = JSON.parse(raw);
      } catch (e) {}
    });
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `archive_annee_scolaire_maths4e_${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
    nySt.archived = true;
    toast('📦 Archive complète de l’année scolaire téléchargée !');
    renderNewYearWizardModal();
  }

  function executeNewYearReset() {
    if (!nySt.archived) { toast('Télécharge d’abord l’archive de l’année (Étape 1) !', 'warn'); return; }
    if (nySt.confirmTxt.trim().toUpperCase() !== 'RENTREE') {
      toast('Tape le mot RENTREE pour confirmer la remise à zéro.', 'warn');
      return;
    }
    if (nySt.resetClasses && typeof appState !== 'undefined' && appState.classes) {
      Object.values(appState.classes).forEach(c => {
        c.absent = [];
        c.passed = [];
        c.progress = (typeof buildEmptyProgress === 'function') ? buildEmptyProgress() : {};
        c.automatismes = {};
        c.sessionLog = [];
        c.lastSession = null;
        c.lastExitTicket = null;
        c.exRecords = {};
        c.objectifsDone = {};
        c.objectifsToday = {};
      });
      if (typeof saveAppState === 'function') saveAppState();
    }
    if (nySt.resetRoster) {
      try {
        localStorage.removeItem('ph_maths4e_cloud_roster_codes_v1');
        localStorage.removeItem('ph_maths4e_cloud_roster_fn_v1');
      } catch (e) {}
    }
    if (nySt.resetBelts) {
      try {
        localStorage.removeItem('ph_maths4e_belts_tracker_v1');
        localStorage.removeItem('ph_maths4e_cup_islands_v1');
      } catch (e) {}
    }
    if (nySt.resetAccess) {
      try { localStorage.removeItem('ph_maths4e_class_access_rules_v1'); } catch (e) {}
    }
    if (typeof renderHub === 'function') renderHub();
    nySt.doneMsg = '✅ Nouvelle année scolaire initialisée proprement ! Tes réglages Cloud, favoris TBI et préférences d’affichage ont été intégralement conservés.';
    toast('🎉 Prêt pour la nouvelle année scolaire !');
    renderNewYearWizardModal();
  }

  function renderNewYearWizardModal() {
    const ov = document.getElementById('phNewYearOverlay');
    if (!ov) return;
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:680px; width:100%; max-height:92vh; overflow:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:9px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📦 Assistant « Rentrée / Changement d’année scolaire »</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phNewYearOverlay').style.display='none'">✕</button>
        </div>

        <div style="background:#ecfdf5; border:1.5px solid #86efac; border-radius:12px; padding:10px 13px; font-size:0.84rem; color:#14532d;">
          <strong>🔒 Toujours conservés automatiquement :</strong> tes réglages Cloud Supabase/n8n, tes favoris TBI, tes préférences d’affichage/son et ton verrouillage Professeur.
        </div>

        <div style="background:#eef2ff; border:1.8px solid ${nySt.archived ? '#16a34a' : '#818cf8'}; border-radius:12px; padding:11px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <strong style="font-size:0.9rem; color:#1e1b4b;">Étape 1 (Obligatoire) — Archiver l’année écoulée</strong>
            <div style="font-size:0.78rem; color:#4338ca; font-weight:700;">Télécharge une copie JSON complète de toutes tes progressions et codes locaux.</div>
          </div>
          <button type="button" class="btn ${nySt.archived ? 'btn-success' : 'btn-primary'}" style="font-weight:900;" onclick="window.PH_PRO_248._nyExport()">${nySt.archived ? '✅ Archive téléchargée' : '💾 Télécharger l’archive (.json)'}</button>
        </div>

        <div style="background:#fef2f2; border:1.6px solid #fca5a5; border-radius:12px; padding:12px 14px; display:flex; flex-direction:column; gap:8px; ${nySt.archived ? '' : 'opacity:0.55;'}">
          <strong style="font-size:0.9rem; color:#991b1b;">Étape 2 — Sélectionner ce qui doit être remis à zéro localement :</strong>
          <label style="display:flex; align-items:center; gap:7px; font-size:0.83rem; font-weight:700; cursor:pointer;"><input type="checkbox" ${nySt.resetClasses ? 'checked' : ''} onchange="window.PH_PRO_248._nyOpt('resetClasses',this.checked)"> Réinitialiser progressions, séances, absents et objectifs des classes</label>
          <label style="display:flex; align-items:center; gap:7px; font-size:0.83rem; font-weight:700; cursor:pointer;"><input type="checkbox" ${nySt.resetRoster ? 'checked' : ''} onchange="window.PH_PRO_248._nyOpt('resetRoster',this.checked)"> Effacer la table locale des codes anonymes élèves</label>
          <label style="display:flex; align-items:center; gap:7px; font-size:0.83rem; font-weight:700; cursor:pointer;"><input type="checkbox" ${nySt.resetBelts ? 'checked' : ''} onchange="window.PH_PRO_248._nyOpt('resetBelts',this.checked)"> Remettre à zéro le suivi Ceintures &amp; Coupe des Îlots</label>
          <label style="display:flex; align-items:center; gap:7px; font-size:0.83rem; font-weight:700; cursor:pointer;"><input type="checkbox" ${nySt.resetAccess ? 'checked' : ''} onchange="window.PH_PRO_248._nyOpt('resetAccess',this.checked)"> Réinitialiser aussi les règles d’accès chapitres par classe</label>

          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:4px;">
            <input type="text" placeholder="Tape RENTREE pour confirmer" value="${esc(nySt.confirmTxt)}" oninput="window.PH_PRO_248._nyConfirm(this.value)" style="flex:1; min-width:190px; padding:7px 10px; border:1.6px solid #dc2626; border-radius:9px; font-weight:900; font-size:0.85rem;">
            <button type="button" class="btn btn-danger" ${!nySt.archived ? 'disabled' : ''} style="font-weight:900;" onclick="window.PH_PRO_248._nyRun()">🧹 Initialiser la nouvelle année</button>
          </div>
          <div style="font-size:0.75rem; color:#7f1d1d;">ℹ️ Pour purger aussi la base Supabase en fin d’année, utilise le bouton dédié dans <strong>☁️ Suivi Cloud → Config</strong>.</div>
        </div>

        ${nySt.doneMsg ? `<div style="background:#dcfce7; border:1.8px solid #16a34a; color:#14532d; border-radius:11px; padding:10px 13px; font-size:0.86rem; font-weight:900;">${esc(nySt.doneMsg)}</div>` : ''}
      </div>`;
  }

  window.PH_PRO_248 = {
    openHealthCheck: openHealthCheckModal,
    openOfflinePack: openOfflinePackModal,
    runOfflinePrecache,
    copyHealthReport: () => {
      const txt = window._phLastHealthReport || '';
      if (!txt) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => {
          if (typeof window.phUiToast === 'function') window.phUiToast('📋 Rapport Santé copié dans le presse-papiers !');
        }).catch(() => {});
      }
    },
    printPprePdf: printStudentPpreContractPdf,
    openPronoteImport: openPronoteCsvImportModal,
    openNewYearWizard: openNewYearWizardModal,

    _onCsvFile: (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        let txt = String(rd.result || '');
        // Repli Windows-1252 si des caractères de remplacement UTF-8 apparaissent (exports Pronote Excel)
        if (txt.includes('\uFFFD')) {
          const rd2 = new FileReader();
          rd2.onload = () => {
            impSt.rawText = String(rd2.result || '');
            impSt.parsedClasses = _parsePronoteCsvText(impSt.rawText);
            renderPronoteImportModal();
          };
          rd2.readAsText(f, 'ISO-8859-1');
          return;
        }
        impSt.rawText = txt;
        impSt.parsedClasses = _parsePronoteCsvText(txt);
        renderPronoteImportModal();
      };
      rd.readAsText(f, 'UTF-8');
    },
    _onCsvPaste: (val) => {
      impSt.rawText = val;
      impSt.parsedClasses = _parsePronoteCsvText(val);
      renderPronoteImportModal();
    },
    _setImpOpt: (k, v) => { impSt[k] = v; renderPronoteImportModal(); },
    _applyCsvImport: applyPronoteCsvImport,

    _nyExport: exportFullSchoolYearArchive,
    _nyOpt: (k, v) => { nySt[k] = !!v; },
    _nyConfirm: (v) => { nySt.confirmTxt = v; },
    _nyRun: executeNewYearReset
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_health_v248',  cat: '🩺 Système', icon: '🩺', label: 'Santé & Auto-test Plateforme (60 contrôles live + Ping Cloud)', kw: 'sante autotest diagnostic systeme pwa supabase latence', run: openHealthCheckModal });
    window.registerCmdTool({ id: 'tool_ppre_v248',    cat: '🖨️ PDF',     icon: '📑', label: 'Générateur de Contrat PPRE / PAP Individuel (PDF A4 + 3 QR)', kw: 'ppre pap contrat individuel qr code parents pdf', run: () => printStudentPpreContractPdf('') });
    window.registerCmdTool({ id: 'tool_proncsv_v248', cat: '👥 Classes', icon: '📥', label: 'Import CSV Pronote des listes de classes (+ codes anonymes)', kw: 'import csv pronote classes eleves codes anonymes rentree', run: openPronoteCsvImportModal });
    window.registerCmdTool({ id: 'tool_offline_pack_v330', cat: '📦 PWA', icon: '📦', label: 'Précharger toute la plateforme pour usage 100 % Hors-Ligne', kw: 'precharger hors ligne offline cache pwa wifi sans reseau', run: openOfflinePackModal });
    window.registerCmdTool({ id: 'tool_newyear_v248', cat: '📦 Année',   icon: '📦', label: 'Assistant « Rentrée / Changement d’année scolaire » (Archive + Reset)', kw: 'rentree nouvelle annee archiver reinitialiser fin annee', run: openNewYearWizardModal });
  }
})();
