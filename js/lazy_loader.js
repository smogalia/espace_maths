/* ==========================================================================
 * CHARGEMENT À LA DEMANDE (LAZY LOADER MOBILE) — COLLÈGE PAUL HERMANN (v445)
 * Diffère ~780 Ko de modules lourds sur eleves.html jusqu'au premier clic
 * (Manipulateurs 31 outils, Labo Animations 22, Calculatrice & Ateliers v237)
 * ========================================================================== */
(function () {
  'use strict';

  // Actif sur eleves.html ET sur index.html (correctif v351 : suppression de l'ancien garde-fou v237)
  const VER = '445';
  const loaded = {};
  const inflight = {};

  function loadScriptOnce(relPath) {
    if (loaded[relPath]) return Promise.resolve();
    // Anti-doublon DOM : ne jamais recharger un script déjà présent en <script src="..."> (ex: bundle_outils.js sur index.html)
    const domScripts = document.scripts || [];
    for (let i = 0; i < domScripts.length; i++) {
      const src = domScripts[i].getAttribute('src') || '';
      if (src === relPath || src.startsWith(relPath + '?')) {
        loaded[relPath] = true;
        return Promise.resolve();
      }
    }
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
  window.PH_LAZY = { loadScriptOnce, ensureManipBundle, ensureVisualLab, ensureAteliers237, ensureBundleOutils, ensureErrorBank: null };
  if (!window.PH_ATELIERS_237) {
    window.PH_ATELIERS_237 = {
      _isLazyProxy: true,
      renderTableur: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderTableur(id)),
      renderDecortiquer: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderDecortiquer(id)),
      renderCalcMissions: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderCalcMissions(id)),
      renderDnlV2: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderDnlV2(id)),
      openTbiModal: (tab) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.openTbiModal(tab))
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
      renderOral: (id) => ensureV241Ateliers().then(() => window.PH_V241 && !window.PH_V241._isLazyProxy && window.PH_V241.renderOral(id)),
      openTbiModal: (tab) => ensureV241Ateliers().then(() => window.PH_V241 && !window.PH_V241._isLazyProxy && window.PH_V241.openTbiModal(tab)),
      openLivePoll: () => ensureV241Ateliers().then(() => window.PH_V241 && !window.PH_V241._isLazyProxy && window.PH_V241.openLivePoll()),
      closeLivePoll: () => { const ov = document.getElementById('phLivePollOverlay'); if (ov) ov.style.display = 'none'; }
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
      openDuo: (th) => ensureV245Final().then(() => window.PH_V245 && !window.PH_V245._isLazyProxy && window.PH_V245.openDuo(th)),
      openPrereqTbi: (ch) => ensureV245Final().then(() => window.PH_V245 && !window.PH_V245._isLazyProxy && window.PH_V245.openPrereqTbi(ch)),
      closeDuo: () => { const ov = document.getElementById('phDuoLocalOverlay'); if (ov) ov.style.display = 'none'; }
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
      openTbi: () => ensureScratchTurtle().then(() => window.PH_SCRATCH_TURTLE && !window.PH_SCRATCH_TURTLE._isLazyProxy && window.PH_SCRATCH_TURTLE.openTbi()),
      closeTbi: () => { const ov = document.getElementById('phScratchTurtleOverlay'); if (ov) ov.style.display = 'none'; }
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


  // Proxies Prof & Nouveaux Ateliers v326–v330 (également utilisés sur index.html pour alléger le démarrage TBI !)
  function _mkOpenProxy330(winKey, scriptPath, toastMsg, ovId) {
    let ready = false;
    const ensure = () => {
      if (ready && window[winKey] && !window[winKey]._isLazyProxy) return Promise.resolve();
      if (typeof window.phUiToast === 'function' && toastMsg) window.phUiToast(toastMsg);
      return loadScriptOnce(scriptPath).then(() => { ready = true; });
    };
    if (!window[winKey]) {
      window[winKey] = {
        _isLazyProxy: true,
        open: function () { const a = arguments; return ensure().then(() => window[winKey] && !window[winKey]._isLazyProxy && window[winKey].open.apply(window[winKey], a)); },
        close: () => { const ov = ovId && document.getElementById(ovId); if (ov) ov.style.display = 'none'; }
      };
    }
  }
  _mkOpenProxy330('PH_BREVET_55',       'js/brevet_blanc_55_v274.js',       '📝 Chargement du Brevet Blanc 55 min…', '');
  _mkOpenProxy330('PH_MOODLE_XML_300',  'js/export_moodle_xml_v300.js',     '📤 Chargement de l’Export QCM Pronote/Éléa…', 'phMoodleXmlOverlay');
  _mkOpenProxy330('PH_FLASH_6SEM',      'js/flash_hebdo_6sem_v308.js',      '📅 Chargement du Plan Automatismes 6 Semaines…', '');
  _mkOpenProxy330('PH_GRADER_330',      'js/correction_copies_qr_v330.js',  '📝 Chargement de l’Assistant Correction & QR…', 'phGraderOverlay');
  _mkOpenProxy330('PH_ESCAPE_MAFATE_330','js/escape_mafate_v330.js',        '🌀 Chargement Escape Game Mafate & Lagon…', 'phEscapeMafateOverlay');
  _mkDefiProxy325('PH_STUDIO_DNL_330',  'js/studio_dnl_v330.js',            '🇬🇧 Chargement du Studio DNL Audio…', 'phStudioDnlOverlay');

  // Enregistrement immédiat dans la Palette Ctrl+K pour les modules chargés à la demande sur index.html
  if (typeof window.registerCmdTool === 'function') {
    const lazyCmds = [
      { id: 'tool_livret_vac_v264',    cat: '🖨️ PDF',    icon: '☀️', label: 'Cahier de Vacances / Livret de Révision (5 séances PDF)', kw: 'cahier vacances livret revision 5 seances pdf', run: () => window.PH_LIVRET_264.open({ scope: 'unlocked' }) },
      { id: 'tool_escape_fournaise',   cat: '🌋 Escape', icon: '🌋', label: 'Escape Game : Mission Piton de la Fournaise (6 balises)', kw: 'escape game piton fournaise volcan reunion', run: () => window.PH_ESCAPE_267.open('full') },
      { id: 'tool_escape_mafate_v330', cat: '🌀 Escape', icon: '🌀', label: 'Escape Game Épisode 2 : Mission Mafate & Lagon', kw: 'escape game mafate lagon cyclone episode 2 thales cosinus volumes probas stats scratch', run: () => window.PH_ESCAPE_MAFATE_330.open('full') },
      { id: 'tool_brevet55_v274',      cat: '🖨️ PDF',    icon: '📝', label: 'Brevet Blanc / DS 55 min Complet (A/B + Dys + /100)', kw: 'brevet blanc devoir surveille 55 min sujet a b dys bareme', run: () => window.PH_BREVET_55.open({ mode: 'AB', dys: false, scale: 100 }) },
      { id: 'tool_moodle_xml_v300',    cat: '📤 Export', icon: '📤', label: 'Export QCM Pronote & Éléa (Moodle XML / GIFT)', kw: 'export qcm pronote elea moodle xml gift', run: () => window.PH_MOODLE_XML_300.open() },
      { id: 'tool_flash_6sem_v308',    cat: '🖨️ PDF',    icon: '📅', label: 'Plan Spiralé Automatismes 5 min — 6 Semaines (PDF 2/A4)', kw: 'automatismes 5 min plan spirale 6 semaines pdf', run: () => window.PH_FLASH_6SEM.open({ period: 3, noCalc: true }) },
      { id: 'tool_copy_grader_qr_v330',cat: '📝 Évals',  icon: '📝', label: 'Assistant Correction de Copies & Étiquettes QR (A4)', kw: 'correction copies bareme etiquettes qr remediation lsu csv', run: () => window.PH_GRADER_330.open() },
      { id: 'tool_studio_dnl_v330',    cat: '🇬🇧 DNL',   icon: '🇬🇧', label: 'Studio DNL Maths–Anglais (Écoute pure, Sprint 60 s & Fiche A4)', kw: 'studio dnl anglais english audio ecoute sprint fiche a4', run: () => window.PH_STUDIO_DNL_330.openTbi('audio') },
      { id: 'tool_motus_v281',         cat: '🟩 Jeux',   icon: '🟩', label: 'Motus Maths 4e — Déduction de vocabulaire (42 mots)', kw: 'motus sutom wordle vocabulaire definitions', run: () => window.PH_MOTUS_281.openTbi('daily') },
      { id: 'tool_scratch_turtle_v274',cat: '🐢 Scratch',icon: '🐢', label: 'Simulateur Géométrique Scratch « Tortue / Lutin » (Ch. 18)', kw: 'scratch tortue lutin polygone angle exterieur', run: () => window.PH_SCRATCH_TURTLE.openTbi() },
      { id: 'tool_reperage_v278',      cat: '📐 Géom',   icon: '📍', label: 'Atelier Interactif Repérage & Transformations (Ch. 12)', kw: 'reperage coordonnees symetrie translation quadrillage', run: () => window.PH_REPERAGE_278.openTbi('mix') },
      { id: 'tool_bataille_frac_v286', cat: '🃏 Jeux',   icon: '🃏', label: 'Bataille de Fractions & Comparateur Visuel (Ch. 4)', kw: 'bataille fractions comparer denominateur barres', run: () => window.PH_BAT_FRAC.openTbi(2) },
      { id: 'tool_barres_defi_v290',   cat: '🧱 Barres', icon: '🧱', label: 'Défi Modèles en Barres — Ch. 19', kw: 'modeles en barres singapour partage ch19', run: () => window.PH_BARRES_290.openTbi('mix') },
      { id: 'tool_fonctions_defi_v294',cat: '📈 Fonct.', icon: '📈', label: 'Défi Notion de Fonction — Ch. 16', kw: 'fonction image antecedent tableau lecture graphique ch16', run: () => window.PH_FONCTIONS_294.openTbi('mix') },
      { id: 'tool_cercle_defi_v294',   cat: '⭕ Géom',   icon: '⭕', label: 'Défi Cercle Circonscrit & Milieux — Ch. 17', kw: 'cercle circonscrit diametre rayon droite milieux ch17', run: () => window.PH_CERCLE_294.openTbi('mix') },
      { id: 'tool_vitesse_defi_v300',  cat: '🚗 Grand.', icon: '🚗', label: 'Défi Grandeurs Composées (Vitesse & Durées) — Ch. 13', kw: 'vitesse distance duree ms kmh debit ch13', run: () => window.PH_VITESSE_300.openTbi('mix') },
      { id: 'tool_triangles_defi_v300',cat: '🧩 Géom',   icon: '🧩', label: 'Défi Triangles Égaux (CCC / CAC / ACA) — Ch. 15', kw: 'triangles egaux ccc cac aca homologues ch15', run: () => window.PH_TRIANGLES_300.openTbi('mix') },
      { id: 'tool_probas_defi_v304',   cat: '🎲 Probas', icon: '🎲', label: 'Défi Probabilités (Urne, 1−p, 2 épreuves, ∩/∪) — Ch. 9', kw: 'probabilites urne contraire intersection union ch09', run: () => window.PH_PROBAS_304.openTbi('mix') },
      { id: 'tool_volumes_defi_v304',  cat: '📦 Espace', icon: '📦', label: 'Défi Espace & Volumes (÷3, Litres, k³, Patrons) — Ch. 10', kw: 'volumes pyramide cone cylindre litres k3 patrons ch10', run: () => window.PH_VOLUMES_304.openTbi('mix') },
      { id: 'tool_stats_defi_v308',    cat: '📊 Stats',  icon: '📊', label: 'Défi Statistiques & Diagrammes 360° — Ch. 8', kw: 'statistiques moyenne ponderee mediane etendue 360 batons ch08', run: () => window.PH_STATS_308.openTbi('mix') },
      { id: 'tool_arith_defi_v312',    cat: '🔢 Arith.', icon: '🔢', label: 'Défi Arithmétique & Nombres Premiers — Ch. 14', kw: 'arithmetique premiers decomposition pgcd ppcm engrenages ch14', run: () => window.PH_ARITH_312.openTbi('mix') },
      { id: 'tool_puissances_defi_v320',cat:'⚡ Puiss.', icon: '⚡', label: 'Défi Puissances & Notation Scientifique — Ch. 6', kw: 'puissances exposant notation scientifique prefixes ch06', run: () => window.PH_PUISSANCES_320.openTbi('mix') },
      { id: 'tool_cosinus_defi_v320',  cat: '📐 Trigo',  icon: '📐', label: 'Défi Cosinus & Trigonométrie — Ch. 11', kw: 'cosinus adjacent hypotenuse arccos angle ch11', run: () => window.PH_COSINUS_320.openTbi('mix') },
      { id: 'tool_prop_defi_v325',     cat: '📊 Prop.',  icon: '📊', label: 'Défi Proportionnalité, %, Ratios & Échelles — Ch. 1', kw: 'proportionnalite produit en croix pourcentages ratios echelles ch01', run: () => window.PH_PROP_325.openTbi('mix') },
      { id: 'tool_pythagore_defi_v325',cat: '📐 Géom',   icon: '📐', label: 'Défi Pythagore & Réciproque — Ch. 2', kw: 'pythagore hypotenuse reciproque contraposee ch02', run: () => window.PH_PYTHAGORE_325.openTbi('mix') },
      { id: 'tool_relatifs_defi_v325', cat: '± Relat.',  icon: '±',  label: 'Défi Nombres Relatifs & Priorités — Ch. 3', kw: 'nombres relatifs signes priorites programme calcul ch03', run: () => window.PH_RELATIFS_325.openTbi('mix') },
      { id: 'tool_litteral_defi_v325', cat: '🔤 Alg.',   icon: '🔤', label: 'Défi Calcul Littéral & Équations — Ch. 5', kw: 'calcul litteral reduire developper equation balance ch05', run: () => window.PH_LITTERAL_325.openTbi('mix') },
      { id: 'tool_thales_defi_v325',   cat: '🔺 Géom',   icon: '🔺', label: 'Défi Thalès & Réciproque — Ch. 7', kw: 'thales rapports emboitee papillon reciproque ch07', run: () => window.PH_THALES_325.openTbi('mix') }
    ];
    lazyCmds.forEach(item => window.registerCmdTool(item));
  }


  // Lazy-loading chapitres/trouve_erreur_4e.js (96 Ko) & js/redaction_guidee.js (50 Ko) sur eleves.html (v331)
  let errBankReady = false;
  function ensureErrorBank() {
    if (errBankReady || (typeof window.ERROR_BANK !== 'undefined' && Array.isArray(window.ERROR_BANK) && window.ERROR_BANK.length > 0)) {
      errBankReady = true;
      return Promise.resolve();
    }
    if (typeof window.phUiToast === 'function') window.phUiToast('🕵️ Chargement des 153 copies élèves…');
    return loadScriptOnce('chapitres/trouve_erreur_4e.js').then(() => { errBankReady = true; });
  }
  if (window.PH_LAZY) window.PH_LAZY.ensureErrorBank = ensureErrorBank;

  let redacReady = false;
  function ensureRedaction() {
    if (redacReady && window.startRedaction && !window.startRedaction._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('✍️ Chargement de la Rédaction guidée…');
    return loadScriptOnce('js/redaction_guidee.js').then(() => { redacReady = true; });
  }
  if (typeof window.startRedaction !== 'function') {
    const pxRed = function () {
      const a = arguments;
      ensureRedaction().then(() => {
        if (typeof window.startRedaction === 'function' && !window.startRedaction._isLazyProxy) window.startRedaction.apply(window, a);
      });
    };
    pxRed._isLazyProxy = true;
    window.startRedaction = pxRed;
  }

  // Proxy Rideau, Projecteur Focus (Spotlight) & Écran Noir TBI (js/tbi_rideau_spot_v334.js — v332)
  _mkOpenProxy330('PH_TBI_SHADE', 'js/tbi_rideau_spot_v334.js', '', 'phTbiShadeRoot');
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_tbi_rideau_v334',
      cat: '🎭 TBI',
      icon: '🎭',
      label: 'Rideau de Masquage, Projecteur Focus (Spotlight) & Écran Noir TBI',
      kw: 'rideau cache ecran masquage spotlight projecteur focus ecran noir pause tbi',
      run: () => window.PH_TBI_SHADE.open('curtain')
    });
  }


  // Wrapper Manip Gods (177 Ko différés sur index.html au 1er clic sur Manipulateurs Visuels — v335)
  if (typeof window.openManipLab === 'function' && !window.openManipLab._isLazyProxy && !window._phManipGodsWrapped) {
    window._phManipGodsWrapped = true;
    const origOpenManipLab = window.openManipLab;
    let godsReady = false;
    window.openManipLab = function (tab) {
      if (godsReady) return origOpenManipLab(tab);
      if (typeof window.phUiToast === 'function') window.phUiToast('🧱 Chargement des 31 Manipulateurs…');
      return loadSequential(['js/manip_gods.js', 'js/manip_gods_2.js']).then(() => {
        godsReady = true;
        return origOpenManipLab(tab);
      });
    };
  }

  // Proxy openRedactionGuideeTbiModal (js/redaction_guidee.js — 50 Ko différés sur index.html — v335)
  if (typeof window.openRedactionGuideeTbiModal !== 'function') {
    const pxRedTbi = function (chId) {
      return ensureRedaction().then(() => {
        if (typeof window.openRedactionGuideeTbiModal === 'function' && !window.openRedactionGuideeTbiModal._isLazyProxy) {
          window.openRedactionGuideeTbiModal(chId);
        }
      });
    };
    pxRedTbi._isLazyProxy = true;
    window.openRedactionGuideeTbiModal = pxRedTbi;
  }

  // Proxies Sonomètre TBI (v256) + Nouveaux Modules v336–v340 (Buzzer TBI, Entretien Parents, Passerelle Brevet)
  _mkOpenProxy330('PH_TBI_256',     'js/pack_v256_tbi.js',           '🎙️ Chargement Sonomètre & Minuteur…', 'phTbi256Overlay');
  _mkOpenProxy330('PH_BUZZER_340',  'js/buzzer_tbi_v340.js',         '🚨 Chargement du Buzzer Multi-Îlots…', 'phBuzzerOverlay');
  _mkOpenProxy330('PH_PARENTS_340', 'js/entretien_parents_v340.js',  '👨‍👩‍👧‍👦 Chargement Entretien Parents…', 'phParentsExpressOverlay');
  _mkDefiProxy325('PH_PASSERELLE_340', 'js/passerelle_brevet_v340.js', '🎓 Chargement Passerelle 4e → 3e…', 'phPasserelleOverlay');

  // Enregistrement immédiat dans Ctrl+K pour les modules lazy-loadés v237–v340
  if (typeof window.registerCmdTool === 'function') {
    [
      { id: 'tool_tbi_sonometre_v256',     cat: '🎙️ Classe', icon: '🎙️', label: 'Sonomètre Visuel & Minuteur Multi-Phases (TBI)', kw: 'sonometre bruit micro minuteur phases classe tbi', run: () => window.PH_TBI_256.open() },
      { id: 'tool_redac_tbi_v335',         cat: '✍️ Méth.',  icon: '✍️', label: 'Rédaction Guidée TBI (18 modèles + Tri Utiles/Intrus)', kw: 'redaction guidee demonstration pythagore thales cosinus', run: () => window.openRedactionGuideeTbiModal() },
      { id: 'tool_tableur_v237',           cat: '📊 Brevet', icon: '📊', label: 'Mini-Tableur Brevet (=SOMME, =MOYENNE, formules)', kw: 'tableur excel calc formule cellule brevet', run: () => window.PH_ATELIERS_237.openTbiModal('tableur') },
      { id: 'tool_live_poll_v241',         cat: '📊 Live',   icon: '📊', label: 'Sondage Live Classe Instantané (TBI)', kw: 'sondage live vote classe temps reel', run: () => window.PH_V241.openLivePoll() },
      { id: 'tool_duo_local_v245',         cat: '⚔️ Jeux',   icon: '⚔️', label: 'Duel Local Duo (2 Joueurs • Écran scindé / TBI)', kw: 'duel local duo 2 joueurs face a face', run: () => window.PH_V245.openDuo() },
      { id: 'tool_buzzer_tbi_v340',        cat: '🚨 Jeux',   icon: '🚨', label: 'Grand Quiz « Buzzer Multi-Îlots » TBI (2 à 6 équipes, Vol & ×2)', kw: 'buzzer quiz plateau tv multi ilots equipes vol joker podium', run: () => window.PH_BUZZER_340.open() },
      { id: 'tool_entretien_parents_v340', cat: '👨‍👩‍👧‍👦 Suivi', icon: '👨‍👩‍👧‍👦', label: 'Entretien Parents Express (5 min • Confidentiel + QR + Cartes A4)', kw: 'entretien parents reunion famille bilan individuel cartes progres qr', run: () => window.PH_PARENTS_340.open() },
      { id: 'tool_passerelle_dnb_v340',    cat: '🎓 Brevet', icon: '🎓', label: 'Parcours « Passerelle 4e → 3e / Brevet » (10 scénarios multi-chapitres)', kw: 'passerelle 3e brevet dnb multi chapitres transfert problemes complexes dnl', run: () => window.PH_PASSERELLE_340.openTbi(0) }
    ].forEach(it => window.registerCmdTool(it));
  }


  // Proxies Rédacteur/Solveur Pas-à-Pas (js/solveur_pas_a_pas_v345.js) & Sprint 24 Formules (js/formules_sprint_v345.js — v345)
  _mkDefiProxy325('PH_SOLVEUR_345',  'js/solveur_pas_a_pas_v345.js', '🧮 Chargement du Solveur Pas-à-Pas…', 'phSolveurOverlay');
  _mkDefiProxy325('PH_FORMULES_345', 'js/formules_sprint_v345.js',   '⚡ Chargement du Sprint des 24 Formules…', 'phFormulesOverlay');
  if (window.PH_FORMULES_345 && window.PH_FORMULES_345._isLazyProxy) {
    window.PH_FORMULES_345.print = () => loadScriptOnce('js/formules_sprint_v345.js').then(() => window.PH_FORMULES_345 && !window.PH_FORMULES_345._isLazyProxy && window.PH_FORMULES_345.print());
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_solveur_pas_a_pas_v345', cat: '🧮 Labo', icon: '🧮', label: 'Rédacteur & Solveur Pas-à-Pas 4e (Équations, Pythagore, Fractions, Thalès, PGCD)', kw: 'solveur redacteur pas a pas equation pythagore fractions thales pgcd ppcm modele tbi', run: () => window.PH_SOLVEUR_345.openTbi('eq') });
    window.registerCmdTool({ id: 'tool_formules_sprint_v345', cat: '⚡ Formules', icon: '⚡', label: 'Sprint des 24 Formules & Théorèmes 4e (+ Formulaire Ultime A4)', kw: 'formules theoremes sprint 60s revision formulaire ultime a4 plastifier 4e', run: () => window.PH_FORMULES_345.openTbi('sprint') });
  }


  // Proxies Pilote Séance 55 min (js/seance_55_pilote_v350.js) & Constructions Géométriques (js/geo_constructions_v350.js — v350)
  _mkOpenProxy330('PH_SEANCE55_350',  'js/seance_55_pilote_v350.js',  '⏱️ Chargement du Pilote de Séance 55 min…', 'phSeance55Overlay');
  _mkDefiProxy325('PH_GEO_CONST_350', 'js/geo_constructions_v350.js', '📐 Chargement des Constructions Géométriques…', 'phGeoConstOverlay');
  if (window.PH_GEO_CONST_350 && window.PH_GEO_CONST_350._isLazyProxy) {
    window.PH_GEO_CONST_350.print = () => loadScriptOnce('js/geo_constructions_v350.js').then(() => window.PH_GEO_CONST_350 && !window.PH_GEO_CONST_350._isLazyProxy && window.PH_GEO_CONST_350.print());
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_seance55_pilote_v350', cat: '⏱️ Séance', icon: '⏱️', label: 'Pilote de Séance Clé en Main 55 min (4 Phases + Minuteur + Fiche Prép A4)', kw: 'seance 55 min pilote minuteur 4 phases deroule cahier journal remplacant preparation a4', run: () => window.PH_SEANCE55_350.open() });
    window.registerCmdTool({ id: 'tool_geo_const_v350', cat: '📐 Géom', icon: '📐', label: 'Atelier Constructions Géométriques Pas-à-Pas (Règle, Équerre & Compas)', kw: 'constructions geometriques regle equerre compas mediatrice triangle cercle circonscrit parallele translation rotation', run: () => window.PH_GEO_CONST_350.openTbi('demo') });
  }


  // Proxies Je prépare mon D.S. Cahier Seyès (js/prepare_ds_cahier_v356.js) & Devoir Commun /50 (js/devoir_commun_50_v356.js — v356)
  let prepDs360Ready = false;
  function ensurePrepDs360() {
    if (prepDs360Ready && window.PH_PREP_DS_356 && !window.PH_PREP_DS_356._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('📘 Chargement « Je prépare mon D.S. » (19/19 chapitres ★★★)…');
    return loadSequential(['js/prepare_ds_deep_v375.js', 'js/prepare_ds_deep_lotA_v380.js', 'js/prepare_ds_deep_lotB_v385.js', 'js/prepare_ds_deep_lotC_v390.js', 'js/prepare_ds_excellence_v395.js', 'js/prepare_ds_taches_v405.js', 'js/prepare_ds_remediation_v415.js', 'js/prepare_ds_cahier_v356.js']).then(() => { prepDs360Ready = true; });
  }
  if (!window.PH_PREP_DS_356) {
    window.PH_PREP_DS_356 = {
      _isLazyProxy: true,
      open: function () { const a = arguments; return ensurePrepDs360().then(() => window.PH_PREP_DS_356 && !window.PH_PREP_DS_356._isLazyProxy && window.PH_PREP_DS_356.open.apply(window.PH_PREP_DS_356, a)); },
      close: () => { const ov = document.getElementById('phPrepareDsOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }
  _mkOpenProxy330('PH_DC50_356',    'js/devoir_commun_50_v356.js',  '📄 Chargement Devoir Commun 4e (/50)…', 'phDevoirCommunOverlay');
  if (window.PH_DC50_356 && window.PH_DC50_356._isLazyProxy) {
    window.PH_DC50_356.print = (id, corr, adap) => loadScriptOnce('js/devoir_commun_50_v356.js').then(() => window.PH_DC50_356 && !window.PH_DC50_356._isLazyProxy && window.PH_DC50_356.print(id, corr, adap));
    window.PH_DC50_356.openVerify = (id) => loadScriptOnce('js/devoir_commun_50_v356.js').then(() => window.PH_DC50_356 && !window.PH_DC50_356._isLazyProxy && window.PH_DC50_356.openVerify(id));
  }
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_prepare_ds_cahier_v356', cat: '📘 D.S.', icon: '📘', label: 'Je prépare mon D.S. (19/19 ★★★ • 2 essais • Saisie libre • 38 Tâches • 38 D.S. Adaptés)', kw: 'prepare ds blanc sujet a b cahier seyes exemple aide seul mon travail', run: () => window.PH_PREP_DS_356.open(typeof activeChapterId !== 'undefined' ? activeChapterId : 'pythagore', 'sommaire') });
    window.registerCmdTool({ id: 'tool_devoir_commun_50_v356', cat: '🖨️ PDF', icon: '📄', label: 'Devoir Bilan Commun 4e (1h30 • /50 pts — Sujets, Adapté Dys, Corrigés & Vérif. /50)', kw: 'devoir commun bilan 50 points 1h30 sujet corrige pdf 2025 2026 trottinette scratch', run: () => window.PH_DC50_356.open() });
  }

  // Proxy Capsules Vidéo & Tutos Animés (js/capsules_tuto_v445.js — 0 Ko au démarrage)
  const CAP_AVAIL_MAP = { 'nombres-relatifs': ['cours', 'p1', 'p2', 'p3', 'p4', 'p5'] };
  if (!window.PH_CAPSULES_445) {
    window.PH_CAPSULES_445 = {
      _isLazyProxy: true,
      hasChapter: (chId) => Boolean(CAP_AVAIL_MAP[chId]),
      hasPart: (chId, partId) => Boolean(CAP_AVAIL_MAP[chId] && CAP_AVAIL_MAP[chId].includes(partId)),
      countForChapter: (chId) => CAP_AVAIL_MAP[chId] ? CAP_AVAIL_MAP[chId].length : 0,
      open: function (chId, capId) {
        if (typeof window.phUiToast === 'function') window.phUiToast('🎬 Chargement de la capsule vidéo…');
        return loadScriptOnce('js/capsules_tuto_v445.js').then(() => window.PH_CAPSULES_445 && !window.PH_CAPSULES_445._isLazyProxy && window.PH_CAPSULES_445.open(chId, capId));
      },
      close: () => { const ov = document.getElementById('phCapsuleOverlay'); if (ov) ov.style.display = 'none'; }
    };
  }
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_capsules_tuto_v445', cat: '🎬 Vidéos', icon: '🎬', label: 'Capsules Vidéo & Tutos Animés — Ch. 3 Nombres relatifs (6 capsules parlées)', kw: 'video tuto capsule cours methode nombres relatifs addition soustraction signes priorites', run: () => window.PH_CAPSULES_445.open('nombres-relatifs', 'cours') });
  }

})();
