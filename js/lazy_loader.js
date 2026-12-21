/* ==========================================================================
 * CHARGEMENT À LA DEMANDE (LAZY LOADER MOBILE) — COLLÈGE PAUL HERMANN (v325)
 * Diffère ~780 Ko de modules lourds sur eleves.html jusqu'au premier clic
 * (Manipulateurs 31 outils, Labo Animations 22, Calculatrice & Ateliers v237)
 * ========================================================================== */
(function () {
  'use strict';

  if (document.getElementById('viewHub') || document.getElementById('hubHomeView')) return;

  const VER = '325';
  const loaded = {};
  const inflight = {};

  function loadScriptOnce(relPath) {
    if (loaded[relPath]) return Promise.resolve();
    if (inflight[relPath]) return inflight[relPath];
    inflight[relPath] = new Promise((resolve, reject) => {
      const sc = document.createElement('script');
      sc.src = `${relPath}?v=${VER}`;
      sc.async = false;
      sc.onload = () => { loaded[relPath] = true; resolve(); };
      sc.onerror = (err) => { delete inflight[relPath]; reject(err); };
      document.body.appendChild(sc);
    });
    return inflight[relPath];
  }

  function loadSequential(list) {
    return list.reduce((p, path) => p.then(() => loadScriptOnce(path)), Promise.resolve());
  }

  window._phPendingManipTabs = window._phPendingManipTabs || [];
  if (typeof window.registerManipTab !== 'function') {
    window.registerManipTab = function (tabObj) {
      if (tabObj && tabObj.id) window._phPendingManipTabs.push(tabObj);
    };
  }

  let manipReady = false;
  function ensureManipBundle() {
    if (manipReady && window.openManipLab && !window.openManipLab._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('⏳ Chargement des 31 Manipulateurs…');
    return loadSequential([
      'js/bundle_pedago_b.js',
      'js/bundle_manip_jeux.js',
      'js/manip_gods.js',
      'js/manip_gods_2.js'
    ]).then(() => { manipReady = true; });
  }

  const openManipProxy = function (tab) {
    ensureManipBundle().then(() => {
      if (typeof window.openManipLab === 'function' && !window.openManipLab._isLazyProxy) {
        window.openManipLab(tab);
      }
    }).catch(() => {
      if (typeof window.phUiToast === 'function') window.phUiToast('⚠️ Impossible de charger les manipulateurs hors-ligne.', 'warn');
    });
  };
  openManipProxy._isLazyProxy = true;
  if (typeof window.openManipLab !== 'function') window.openManipLab = openManipProxy;

  let vlabReady = false;
  let outilsReady = false;
  function ensureBundleOutils() {
    if (outilsReady || typeof window.renderDictationUI === 'function') { outilsReady = true; return Promise.resolve(); }
    if (typeof window.phUiToast === 'function') window.phUiToast('⏳ Chargement de l’atelier…');
    return loadScriptOnce('js/bundle_outils.js').then(() => { outilsReady = true; });
  }

  function ensureVisualLab() {
    if (vlabReady && window.openVisualLab && !window.openVisualLab._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('⏳ Chargement du Labo Animations…');
    return loadSequential(['js/bundle_outils.js', 'js/visual_lab.js']).then(() => { outilsReady = true; vlabReady = true; });
  }
  const openVLabProxy = function (forceTab) {
    ensureVisualLab().then(() => {
      if (typeof window.openVisualLab === 'function' && !window.openVisualLab._isLazyProxy) {
        window.openVisualLab(forceTab);
      }
    });
  };
  openVLabProxy._isLazyProxy = true;
  const openVLabChProxy = function (chId) {
    ensureVisualLab().then(() => {
      if (typeof window.openVisualLabForChapter === 'function' && !window.openVisualLabForChapter._isLazyProxy) {
        window.openVisualLabForChapter(chId);
      }
    });
  };
  openVLabChProxy._isLazyProxy = true;
  if (typeof window.openVisualLab !== 'function') window.openVisualLab = openVLabProxy;
  if (typeof window.openVisualLabForChapter !== 'function') window.openVisualLabForChapter = openVLabChProxy;
  if (typeof window.closeVisualLab !== 'function') {
    window.closeVisualLab = function () {
      const m = document.getElementById('visualLabModal');
      if (m) m.classList.remove('open');
    };
  }
  const switchVLabProxy = function (tab) {
    ensureVisualLab().then(() => {
      if (typeof window.switchVisualLabTab === 'function' && !window.switchVisualLabTab._isLazyProxy) {
        window.switchVisualLabTab(tab);
      }
    });
  };
  switchVLabProxy._isLazyProxy = true;
  if (typeof window.switchVisualLabTab !== 'function') window.switchVisualLabTab = switchVLabProxy;

  let calcReady = false;
  const toggleCalcProxy = function (forceState) {
    if (forceState === false && !calcReady) return;
    if (calcReady && window.toggleCalc && !window.toggleCalc._isLazyProxy) {
      window.toggleCalc(forceState);
      return;
    }
    if (typeof window.phUiToast === 'function') window.phUiToast('⏳ Ouverture de la Calculatrice Collège…');
    loadScriptOnce('js/calc_college.js').then(() => {
      calcReady = true;
      if (typeof window.toggleCalc === 'function' && !window.toggleCalc._isLazyProxy) {
        window.toggleCalc(forceState === undefined ? true : forceState);
      }
    });
  };
  toggleCalcProxy._isLazyProxy = true;
  if (typeof window.toggleCalc !== 'function') window.toggleCalc = toggleCalcProxy;

  let at237Ready = false;
  function ensureAteliers237() {
    if (at237Ready && window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy) return Promise.resolve();
    return loadScriptOnce('js/ateliers_v237.js').then(() => { at237Ready = true; });
  }
  window.PH_LAZY = { loadScriptOnce, ensureManipBundle, ensureVisualLab, ensureAteliers237, ensureBundleOutils };
  if (!window.PH_ATELIERS_237) {
    window.PH_ATELIERS_237 = {
      _isLazyProxy: true,
      renderTableur: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderTableur(id)),
      renderDecortiquer: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderDecortiquer(id)),
      renderCalcMissions: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderCalcMissions(id)),
      renderDnlV2: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderDnlV2(id))
    };
  }

  // Proxy Jeux Élèves (js/jeux_eleves.js — ~124 Ko différés au 1er clic sur Jeux !)
  let jeuxReady = false;
  function ensureJeuxEleves() {
    if (jeuxReady && window.renderStudentGamesPanel && !window.renderStudentGamesPanel._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('⏳ Chargement de la Salle de Jeux…');
    return loadSequential(['js/bundle_outils.js', 'js/jeux_eleves.js']).then(() => { outilsReady = true; jeuxReady = true; });
  }
  if (typeof window.loadStuAiGamesStats !== 'function') {
    window.loadStuAiGamesStats = function () {
      try {
        const raw = localStorage.getItem('ph_maths4e_games_ai_v1');
        if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') return p; }
      } catch (e) {}
      return { wins: 0, played: 0, byGame: {} };
    };
  }
  const renderGamesProxy = function () {
    ensureJeuxEleves().then(() => {
      if (typeof window.renderStudentGamesPanel === 'function' && !window.renderStudentGamesPanel._isLazyProxy) window.renderStudentGamesPanel();
    });
  };
  renderGamesProxy._isLazyProxy = true;
  if (typeof window.renderStudentGamesPanel !== 'function') window.renderStudentGamesPanel = renderGamesProxy;

  const openGamesTabProxy = function (g) {
    ensureJeuxEleves().then(() => {
      if (typeof window.openStudentGamesTab === 'function' && !window.openStudentGamesTab._isLazyProxy) window.openStudentGamesTab(g);
    });
  };
  openGamesTabProxy._isLazyProxy = true;
  if (typeof window.openStudentGamesTab !== 'function') window.openStudentGamesTab = openGamesTabProxy;

  const applyGameParamsProxy = function (g, th, ai) {
    ensureJeuxEleves().then(() => {
      if (typeof window.applyStuGameUrlParams === 'function' && !window.applyStuGameUrlParams._isLazyProxy) window.applyStuGameUrlParams(g, th, ai);
    });
  };
  applyGameParamsProxy._isLazyProxy = true;
  if (typeof window.applyStuGameUrlParams !== 'function') window.applyStuGameUrlParams = applyGameParamsProxy;

  // Proxy Pack Ateliers v241 (Codages 20 SVG & Oral 18)
  let v241Ready = false;
  function ensureV241Ateliers() {
    if (v241Ready && window.PH_V241 && !window.PH_V241._isLazyProxy) return Promise.resolve();
    return loadScriptOnce('js/pack_v241_ateliers.js').then(() => { v241Ready = true; });
  }
  if (!window.PH_V241) {
    window.PH_V241 = {
      _isLazyProxy: true,
      renderCodages: (id) => ensureV241Ateliers().then(() => window.PH_V241 && !window.PH_V241._isLazyProxy && window.PH_V241.renderCodages(id)),
      renderOral: (id) => ensureV241Ateliers().then(() => window.PH_V241 && !window.PH_V241._isLazyProxy && window.PH_V241.renderOral(id))
    };
  }


  // Proxy Pack Final v245 (Positionnement Prérequis 5e->4e, Mémento PDF, Duel Local Duo)
  let v245Ready = false;
  function ensureV245Final() {
    if (v245Ready && window.PH_V245 && !window.PH_V245._isLazyProxy) return Promise.resolve();
    return loadScriptOnce('js/pack_v245_final.js').then(() => { v245Ready = true; });
  }
  if (!window.PH_V245) {
    window.PH_V245 = {
      _isLazyProxy: true,
      renderPrereq: (id) => ensureV245Final().then(() => window.PH_V245 && !window.PH_V245._isLazyProxy && window.PH_V245.renderPrereq(id)),
      openMementoPdf: (all) => ensureV245Final().then(() => window.PH_V245 && !window.PH_V245._isLazyProxy && window.PH_V245.openMementoPdf(all)),
      openDuo: (th) => ensureV245Final().then(() => window.PH_V245 && !window.PH_V245._isLazyProxy && window.PH_V245.openDuo(th))
    };
  }


  // Proxy Cahier de Vacances / Livret de Révision PDF (js/livret_vacances_v264.js)
  let liv264Ready = false;
  function ensureLivret264() {
    if (liv264Ready && window.PH_LIVRET_264 && !window.PH_LIVRET_264._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('⏳ Génération du Cahier de Révision PDF…');
    return loadScriptOnce('js/livret_vacances_v264.js').then(() => { liv264Ready = true; });
  }
  if (!window.PH_LIVRET_264) {
    window.PH_LIVRET_264 = {
      _isLazyProxy: true,
      open: (opts) => ensureLivret264().then(() => window.PH_LIVRET_264 && !window.PH_LIVRET_264._isLazyProxy && window.PH_LIVRET_264.open(opts))
    };
  }


  // Proxy Grand Escape Game Piton de la Fournaise (js/escape_fournaise_v267.js)
  let esc267Ready = false;
  function ensureEscape267() {
    if (esc267Ready && window.PH_ESCAPE_267 && !window.PH_ESCAPE_267._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('🌋 Chargement de la Mission Piton de la Fournaise…');
    return loadScriptOnce('js/escape_fournaise_v267.js').then(() => { esc267Ready = true; });
  }
  if (!window.PH_ESCAPE_267) {
    window.PH_ESCAPE_267 = {
      _isLazyProxy: true,
      open: (m) => ensureEscape267().then(() => window.PH_ESCAPE_267 && !window.PH_ESCAPE_267._isLazyProxy && window.PH_ESCAPE_267.open(m))
    };
  }


  // Proxies paresseux pour les 6 rituels modaux de bundle_manip_jeux.js (-285 Ko au démarrage mobile !)
  let bmjOnlyReady = false;
  function ensureBundleManipJeux() {
    if (bmjOnlyReady || manipReady) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('⏳ Chargement de l’atelier…');
    return loadScriptOnce('js/bundle_manip_jeux.js').then(() => { bmjOnlyReady = true; });
  }
  [
    'openOralJustifModal', 'openPiegeAstuceModal', 'openPlausibilityModal',
    'openSentenceCompleteModal', 'openSessionBilanModal', 'openVfCounterExampleModal',
    'openEstimationModal', 'openScratchLabModal'
  ].forEach((fnName) => {
    if (typeof window[fnName] !== 'function') {
      const px = function () {
        const args = arguments;
        ensureBundleManipJeux().then(() => {
          if (typeof window[fnName] === 'function' && !window[fnName]._isLazyProxy) {
            window[fnName].apply(window, args);
          }
        });
      };
      px._isLazyProxy = true;
      window[fnName] = px;
    }
  });


  // Proxy Simulateur Géométrique Scratch Tortue (js/scratch_tortue_v274.js)
  let tortueReady = false;
  function ensureScratchTurtle() {
    if (tortueReady && window.PH_SCRATCH_TURTLE && !window.PH_SCRATCH_TURTLE._isLazyProxy) return Promise.resolve();
    return loadScriptOnce('js/scratch_tortue_v274.js').then(() => { tortueReady = true; });
  }
  if (!window.PH_SCRATCH_TURTLE) {
    window.PH_SCRATCH_TURTLE = {
      _isLazyProxy: true,
      render: (id) => ensureScratchTurtle().then(() => window.PH_SCRATCH_TURTLE && !window.PH_SCRATCH_TURTLE._isLazyProxy && window.PH_SCRATCH_TURTLE.render(id)),
      openTbi: () => ensureScratchTurtle().then(() => window.PH_SCRATCH_TURTLE && !window.PH_SCRATCH_TURTLE._isLazyProxy && window.PH_SCRATCH_TURTLE.openTbi())
    };
  }
  // Proxies légers pour modales de bundle_outils.js
  ['openComplexTasksModal', 'openWheelModal'].forEach((fnName) => {
    if (typeof window[fnName] !== 'function') {
      const px = function () {
        const args = arguments;
        ensureBundleOutils().then(() => {
          if (typeof window[fnName] === 'function' && !window[fnName]._isLazyProxy) window[fnName].apply(window, args);
        });
      };
      px._isLazyProxy = true;
      window[fnName] = px;
    }
  });


  // Proxy Atelier Interactif Repérage & Transformations (js/reperage_interactif_v278.js)
  let rep278Ready = false;
  function ensureReperage278() {
    if (rep278Ready && window.PH_REPERAGE_278 && !window.PH_REPERAGE_278._isLazyProxy) return Promise.resolve();
    return loadScriptOnce('js/reperage_interactif_v278.js').then(() => { rep278Ready = true; });
  }
  if (!window.PH_REPERAGE_278) {
    window.PH_REPERAGE_278 = {
      _isLazyProxy: true,
      render: (id) => ensureReperage278().then(() => window.PH_REPERAGE_278 && !window.PH_REPERAGE_278._isLazyProxy && window.PH_REPERAGE_278.render(id)),
      openTbi: (m) => ensureReperage278().then(() => window.PH_REPERAGE_278 && !window.PH_REPERAGE_278._isLazyProxy && window.PH_REPERAGE_278.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phReperageOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }


  // Proxy Motus Maths 4e (js/motus_maths_v281.js)
  let motus281Ready = false;
  function ensureMotus281() {
    if (motus281Ready && window.PH_MOTUS_281 && !window.PH_MOTUS_281._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('🟩 Chargement de Motus Maths 4e…');
    return loadScriptOnce('js/motus_maths_v281.js').then(() => { motus281Ready = true; });
  }
  if (!window.PH_MOTUS_281) {
    window.PH_MOTUS_281 = {
      _isLazyProxy: true,
      render: (id) => ensureMotus281().then(() => window.PH_MOTUS_281 && !window.PH_MOTUS_281._isLazyProxy && window.PH_MOTUS_281.render(id)),
      openTbi: (m) => ensureMotus281().then(() => window.PH_MOTUS_281 && !window.PH_MOTUS_281._isLazyProxy && window.PH_MOTUS_281.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phMotusOverlay'); if (ov) ov.style.display = 'none'; },
      printSheet: () => ensureMotus281().then(() => window.PH_MOTUS_281 && !window.PH_MOTUS_281._isLazyProxy && window.PH_MOTUS_281.printSheet())
    };
  }


  // Proxy Bataille de Fractions (js/bataille_fractions_v286.js)
  let bf286Ready = false;
  function ensureBf286() {
    if (bf286Ready && window.PH_BAT_FRAC && !window.PH_BAT_FRAC._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('🃏 Chargement de la Bataille de Fractions…');
    return loadScriptOnce('js/bataille_fractions_v286.js').then(() => { bf286Ready = true; });
  }
  if (!window.PH_BAT_FRAC) {
    window.PH_BAT_FRAC = {
      _isLazyProxy: true,
      render: (id) => ensureBf286().then(() => window.PH_BAT_FRAC && !window.PH_BAT_FRAC._isLazyProxy && window.PH_BAT_FRAC.render(id)),
      openTbi: (lvl) => ensureBf286().then(() => window.PH_BAT_FRAC && !window.PH_BAT_FRAC._isLazyProxy && window.PH_BAT_FRAC.openTbi(lvl)),
      closeTbi: () => { const ov = document.getElementById('phBatailleFracOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }


  // Proxy Défi Modèles en Barres Ch. 19 (js/barres_interactif_v290.js)
  let br290Ready = false;
  function ensureBarres290() {
    if (br290Ready && window.PH_BARRES_290 && !window.PH_BARRES_290._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('🧱 Chargement des Modèles en Barres…');
    return loadScriptOnce('js/barres_interactif_v290.js').then(() => { br290Ready = true; });
  }
  if (!window.PH_BARRES_290) {
    window.PH_BARRES_290 = {
      _isLazyProxy: true,
      render: (id) => ensureBarres290().then(() => window.PH_BARRES_290 && !window.PH_BARRES_290._isLazyProxy && window.PH_BARRES_290.render(id)),
      openTbi: (f) => ensureBarres290().then(() => window.PH_BARRES_290 && !window.PH_BARRES_290._isLazyProxy && window.PH_BARRES_290.openTbi(f)),
      closeTbi: () => { const ov = document.getElementById('phBarresOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }


  // Proxies Défi Fonctions Ch. 16 (js/fonctions_defi_v294.js) & Cercle Circonscrit Ch. 17 (js/cercle_defi_v294.js)
  let fn294Ready = false;
  function ensureFonctions294() {
    if (fn294Ready && window.PH_FONCTIONS_294 && !window.PH_FONCTIONS_294._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('📈 Chargement du Défi Fonctions…');
    return loadScriptOnce('js/fonctions_defi_v294.js').then(() => { fn294Ready = true; });
  }
  if (!window.PH_FONCTIONS_294) {
    window.PH_FONCTIONS_294 = {
      _isLazyProxy: true,
      render: (id) => ensureFonctions294().then(() => window.PH_FONCTIONS_294 && !window.PH_FONCTIONS_294._isLazyProxy && window.PH_FONCTIONS_294.render(id)),
      openTbi: (m) => ensureFonctions294().then(() => window.PH_FONCTIONS_294 && !window.PH_FONCTIONS_294._isLazyProxy && window.PH_FONCTIONS_294.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phFonctionsOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }
  let cc294Ready = false;
  function ensureCercle294() {
    if (cc294Ready && window.PH_CERCLE_294 && !window.PH_CERCLE_294._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('⭕ Chargement du Défi Cercle & Milieux…');
    return loadScriptOnce('js/cercle_defi_v294.js').then(() => { cc294Ready = true; });
  }
  if (!window.PH_CERCLE_294) {
    window.PH_CERCLE_294 = {
      _isLazyProxy: true,
      render: (id) => ensureCercle294().then(() => window.PH_CERCLE_294 && !window.PH_CERCLE_294._isLazyProxy && window.PH_CERCLE_294.render(id)),
      openTbi: (m) => ensureCercle294().then(() => window.PH_CERCLE_294 && !window.PH_CERCLE_294._isLazyProxy && window.PH_CERCLE_294.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phCercleOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }


  // Proxies Défi Vitesse Ch. 13 (js/vitesse_defi_v300.js) & Triangles Égaux Ch. 15 (js/triangles_egaux_v300.js)
  let vt300Ready = false;
  function ensureVitesse300() {
    if (vt300Ready && window.PH_VITESSE_300 && !window.PH_VITESSE_300._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('🚗 Chargement du Défi Vitesse & Durées…');
    return loadScriptOnce('js/vitesse_defi_v300.js').then(() => { vt300Ready = true; });
  }
  if (!window.PH_VITESSE_300) {
    window.PH_VITESSE_300 = {
      _isLazyProxy: true,
      render: (id) => ensureVitesse300().then(() => window.PH_VITESSE_300 && !window.PH_VITESSE_300._isLazyProxy && window.PH_VITESSE_300.render(id)),
      openTbi: (m) => ensureVitesse300().then(() => window.PH_VITESSE_300 && !window.PH_VITESSE_300._isLazyProxy && window.PH_VITESSE_300.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phVitesseOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }
  let te300Ready = false;
  function ensureTriangles300() {
    if (te300Ready && window.PH_TRIANGLES_300 && !window.PH_TRIANGLES_300._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('🧩 Chargement du Défi Triangles Égaux…');
    return loadScriptOnce('js/triangles_egaux_v300.js').then(() => { te300Ready = true; });
  }
  if (!window.PH_TRIANGLES_300) {
    window.PH_TRIANGLES_300 = {
      _isLazyProxy: true,
      render: (id) => ensureTriangles300().then(() => window.PH_TRIANGLES_300 && !window.PH_TRIANGLES_300._isLazyProxy && window.PH_TRIANGLES_300.render(id)),
      openTbi: (m) => ensureTriangles300().then(() => window.PH_TRIANGLES_300 && !window.PH_TRIANGLES_300._isLazyProxy && window.PH_TRIANGLES_300.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phTrianglesOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }


  // Proxies Défi Probabilités Ch. 9 (js/probas_defi_v304.js) & Espace/Volumes Ch. 10 (js/volumes_defi_v304.js)
  let pr304Ready = false;
  function ensureProbas304() {
    if (pr304Ready && window.PH_PROBAS_304 && !window.PH_PROBAS_304._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('🎲 Chargement du Défi Probabilités…');
    return loadScriptOnce('js/probas_defi_v304.js').then(() => { pr304Ready = true; });
  }
  if (!window.PH_PROBAS_304) {
    window.PH_PROBAS_304 = {
      _isLazyProxy: true,
      render: (id) => ensureProbas304().then(() => window.PH_PROBAS_304 && !window.PH_PROBAS_304._isLazyProxy && window.PH_PROBAS_304.render(id)),
      openTbi: (m) => ensureProbas304().then(() => window.PH_PROBAS_304 && !window.PH_PROBAS_304._isLazyProxy && window.PH_PROBAS_304.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phProbasOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }
  let vl304Ready = false;
  function ensureVolumes304() {
    if (vl304Ready && window.PH_VOLUMES_304 && !window.PH_VOLUMES_304._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('📦 Chargement du Défi Espace & Volumes…');
    return loadScriptOnce('js/volumes_defi_v304.js').then(() => { vl304Ready = true; });
  }
  if (!window.PH_VOLUMES_304) {
    window.PH_VOLUMES_304 = {
      _isLazyProxy: true,
      render: (id) => ensureVolumes304().then(() => window.PH_VOLUMES_304 && !window.PH_VOLUMES_304._isLazyProxy && window.PH_VOLUMES_304.render(id)),
      openTbi: (m) => ensureVolumes304().then(() => window.PH_VOLUMES_304 && !window.PH_VOLUMES_304._isLazyProxy && window.PH_VOLUMES_304.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phVolumesOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }


  // Proxy Défi Statistiques Ch. 8 (js/stats_defi_v308.js)
  let st308Ready = false;
  function ensureStats308() {
    if (st308Ready && window.PH_STATS_308 && !window.PH_STATS_308._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('📊 Chargement du Défi Statistiques…');
    return loadScriptOnce('js/stats_defi_v308.js').then(() => { st308Ready = true; });
  }
  if (!window.PH_STATS_308) {
    window.PH_STATS_308 = {
      _isLazyProxy: true,
      render: (id) => ensureStats308().then(() => window.PH_STATS_308 && !window.PH_STATS_308._isLazyProxy && window.PH_STATS_308.render(id)),
      openTbi: (m) => ensureStats308().then(() => window.PH_STATS_308 && !window.PH_STATS_308._isLazyProxy && window.PH_STATS_308.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phStatsOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }


  // Proxy Défi Arithmétique Ch. 14 (js/arithmetique_defi_v312.js)
  let ar312Ready = false;
  function ensureArith312() {
    if (ar312Ready && window.PH_ARITH_312 && !window.PH_ARITH_312._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('🔢 Chargement du Défi Arithmétique…');
    return loadScriptOnce('js/arithmetique_defi_v312.js').then(() => { ar312Ready = true; });
  }
  if (!window.PH_ARITH_312) {
    window.PH_ARITH_312 = {
      _isLazyProxy: true,
      render: (id) => ensureArith312().then(() => window.PH_ARITH_312 && !window.PH_ARITH_312._isLazyProxy && window.PH_ARITH_312.render(id)),
      openTbi: (m) => ensureArith312().then(() => window.PH_ARITH_312 && !window.PH_ARITH_312._isLazyProxy && window.PH_ARITH_312.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phArithOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }


  // Proxies Défi Puissances Ch. 6 (js/puissances_defi_v320.js) & Cosinus Ch. 11 (js/cosinus_defi_v320.js)
  let ps320Ready = false;
  function ensurePuissances320() {
    if (ps320Ready && window.PH_PUISSANCES_320 && !window.PH_PUISSANCES_320._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('⚡ Chargement du Défi Puissances…');
    return loadScriptOnce('js/puissances_defi_v320.js').then(() => { ps320Ready = true; });
  }
  if (!window.PH_PUISSANCES_320) {
    window.PH_PUISSANCES_320 = {
      _isLazyProxy: true,
      render: (id) => ensurePuissances320().then(() => window.PH_PUISSANCES_320 && !window.PH_PUISSANCES_320._isLazyProxy && window.PH_PUISSANCES_320.render(id)),
      openTbi: (m) => ensurePuissances320().then(() => window.PH_PUISSANCES_320 && !window.PH_PUISSANCES_320._isLazyProxy && window.PH_PUISSANCES_320.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phPuissancesOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }
  let co320Ready = false;
  function ensureCosinus320() {
    if (co320Ready && window.PH_COSINUS_320 && !window.PH_COSINUS_320._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('📐 Chargement du Défi Cosinus…');
    return loadScriptOnce('js/cosinus_defi_v320.js').then(() => { co320Ready = true; });
  }
  if (!window.PH_COSINUS_320) {
    window.PH_COSINUS_320 = {
      _isLazyProxy: true,
      render: (id) => ensureCosinus320().then(() => window.PH_COSINUS_320 && !window.PH_COSINUS_320._isLazyProxy && window.PH_COSINUS_320.render(id)),
      openTbi: (m) => ensureCosinus320().then(() => window.PH_COSINUS_320 && !window.PH_COSINUS_320._isLazyProxy && window.PH_COSINUS_320.openTbi(m)),
      closeTbi: () => { const ov = document.getElementById('phCosinusOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }


  // Proxies des 5 derniers Défis (Ch. 1, 2, 3, 5, 7) — 19/19 Chapitres complets (v325)
  function _mkDefiProxy325(winKey, scriptPath, toastMsg, ovId) {
    let ready = false;
    const ensure = () => {
      if (ready && window[winKey] && !window[winKey]._isLazyProxy) return Promise.resolve();
      if (typeof window.phUiToast === 'function') window.phUiToast(toastMsg);
      return loadScriptOnce(scriptPath).then(() => { ready = true; });
    };
    if (!window[winKey]) {
      window[winKey] = {
        _isLazyProxy: true,
        render: (id) => ensure().then(() => window[winKey] && !window[winKey]._isLazyProxy && window[winKey].render(id)),
        openTbi: (m) => ensure().then(() => window[winKey] && !window[winKey]._isLazyProxy && window[winKey].openTbi(m)),
        closeTbi: () => { const ov = document.getElementById(ovId); if (ov) ov.style.display = 'none'; }
      };
    }
  }
  _mkDefiProxy325('PH_PROP_325',      'js/prop_defi_v325.js',      '📊 Chargement du Défi Proportionnalité…', 'phPropOverlay');
  _mkDefiProxy325('PH_PYTHAGORE_325', 'js/pythagore_defi_v325.js', '📐 Chargement du Défi Pythagore…',        'phPythagoreOverlay');
  _mkDefiProxy325('PH_RELATIFS_325',  'js/relatifs_defi_v325.js',  '± Chargement du Défi Relatifs…',          'phRelatifsOverlay');
  _mkDefiProxy325('PH_LITTERAL_325',  'js/litteral_defi_v325.js',  '🔤 Chargement du Défi Calcul Littéral…',  'phLitteralOverlay');
  _mkDefiProxy325('PH_THALES_325',    'js/thales_defi_v325.js',    '🔺 Chargement du Défi Thalès…',           'phThalesOverlay');

})();
