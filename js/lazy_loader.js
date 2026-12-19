/* ==========================================================================
 * CHARGEMENT À LA DEMANDE (LAZY LOADER MOBILE) — COLLÈGE PAUL HERMANN (v234)
 * Diffère ~780 Ko de modules lourds sur eleves.html jusqu'au premier clic
 * (Manipulateurs 31 outils, Labo Animations 22, Calculatrice & Ateliers v237)
 * ========================================================================== */
(function () {
  'use strict';

  if (document.getElementById('viewHub') || document.getElementById('hubHomeView')) return;

  const VER = '237';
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
  function ensureVisualLab() {
    if (vlabReady && window.openVisualLab && !window.openVisualLab._isLazyProxy) return Promise.resolve();
    if (typeof window.phUiToast === 'function') window.phUiToast('⏳ Chargement du Labo Animations…');
    return loadScriptOnce('js/visual_lab.js').then(() => { vlabReady = true; });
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
  window.PH_LAZY = { loadScriptOnce, ensureManipBundle, ensureVisualLab, ensureAteliers237 };
  if (!window.PH_ATELIERS_237) {
    window.PH_ATELIERS_237 = {
      _isLazyProxy: true,
      renderTableur: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderTableur(id)),
      renderDecortiquer: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderDecortiquer(id)),
      renderCalcMissions: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderCalcMissions(id)),
      renderDnlV2: (id) => ensureAteliers237().then(() => window.PH_ATELIERS_237 && !window.PH_ATELIERS_237._isLazyProxy && window.PH_ATELIERS_237.renderDnlV2(id))
    };
  }
})();
