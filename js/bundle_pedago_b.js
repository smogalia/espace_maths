/* ==================== js/bundle_pedago_b.js (v209 — 8 modules regroupés) ==================== */

/* --- BEGIN js/v161_modules.js --- */
/* ==========================================================================
 * MANIPULATEURS VISUELS v161 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🎨 SPLAT! & ÉquaSplat 4e (1 tache, plusieurs taches, 2 côtés)
 *   2. 🧱 Tuiles Algébriques (x², x, 1 et opposés + fusion paires nulles)
 *   3. 🔴🟢 Jetons de Relatifs & Paires Nulles (Libre + Défi auto-corrigé)
 *   4. 📐 Produit de Fractions par Aire & Puissances par Découpage
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  function beep(freq, dur) {
    if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
    else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.42);
  }

  let activeTab = 'home'; // 'home' (Vitrine 5 domaines) | splat | tiles | tokens | fracpow + extra tabs
  let manipDomainFilter = 'all';
  let manipSearchQuery = '';
  let manipFullscreen = false;
  const extraManipTabs = [];
  window.registerManipTab = function (tabObj) {
    if (!tabObj || !tabObj.id) return;
    if (tabObj.domain || tabObj.desc || tabObj.ch || tabObj.icon) {
      const prev = MANIP_CATALOG_META[tabObj.id] || {};
      MANIP_CATALOG_META[tabObj.id] = {
        domain: tabObj.domain || prev.domain || 'nombres',
        icon: tabObj.icon || prev.icon || '🧱',
        ch: tabObj.ch || prev.ch || '4e',
        desc: tabObj.desc || prev.desc || 'Atelier visuel interactif'
      };
    }
    const idx = extraManipTabs.findIndex(t => t.id === tabObj.id);
    if (idx !== -1) extraManipTabs[idx] = { ...extraManipTabs[idx], ...tabObj };
    else extraManipTabs.push(tabObj);
  };
  if (Array.isArray(window._phPendingManipTabs) && window._phPendingManipTabs.length) {
    const queued = window._phPendingManipTabs.splice(0);
    queued.forEach(t => window.registerManipTab(t));
  }
  window.refreshManipLab = function () { renderManipLab(); };

  const MANIP_DOMAINS = [
    { id: 'nombres',   label: 'Nombres & Calculs',      icon: '🔢', color: '#2563eb', soft: '#eff6ff', border: '#93c5fd' },
    { id: 'algebre',   label: 'Littéral & Équations',   icon: '🔤', color: '#7c3aed', soft: '#f5f3ff', border: '#c4b5fd' },
    { id: 'geometrie', label: 'Géométrie & Espace',     icon: '📐', color: '#059669', soft: '#ecfdf5', border: '#6ee7b7' },
    { id: 'grandeurs', label: 'Fonctions & Grandeurs',  icon: '📈', color: '#d97706', soft: '#fffbeb', border: '#fcd34d' },
    { id: 'donnees',   label: 'Stats & Probas',         icon: '📊', color: '#db2777', soft: '#fdf2f8', border: '#f9a8d4' }
  ];

  const MANIP_CATALOG_META = {
    tokens:     { domain: 'nombres',   icon: '🔴', ch: 'Ch. 3',  desc: 'Jetons +1 / −1, paires nulles visuelles et défis relatifs' },
    fracpow:    { domain: 'nombres',   icon: '🍰', ch: 'Ch. 4–6',desc: 'Produit de fractions par aire & puissances par découpage' },
    glisse:     { domain: 'nombres',   icon: '📏', ch: 'Ch. 6',  desc: 'Glisse-nombres ×10 / ÷10 et notation scientifique' },
    divisors:   { domain: 'nombres',   icon: '🧱', ch: 'Ch. 14', desc: 'Mur des diviseurs, PGCD et partage en sachets' },
    barres:     { domain: 'nombres',   icon: '📊', ch: 'Ch. 19', desc: 'Constructeur de modèles en barres pour problèmes' },

    eqbal:      { domain: 'algebre',   icon: '🎈', ch: 'Ch. 5',  desc: 'Balance à ballons hélium (−1, −x), poids (+1) et boîtes x' },
    splat:      { domain: 'algebre',   icon: '🎨', ch: 'Ch. 5',  desc: 'SPLAT! & ÉquaSplat : deviner l’inconnue sous les taches' },
    tiles:      { domain: 'algebre',   icon: '🧱', ch: 'Ch. 5',  desc: 'Tuiles algébriques x², x, 1 et fusion des paires nulles' },

    pythagore:  { domain: 'geometrie', icon: '📐', ch: 'Ch. 2',  desc: 'Carrés dynamiques des aires a² + b² = c²' },
    thales:     { domain: 'geometrie', icon: '🔺', ch: 'Ch. 7',  desc: 'Configurations emboîtée & papillon avec curseur k' },
    cosinus4e:  { domain: 'geometrie', icon: '📐', ch: 'Ch. 11', desc: 'Triangle rectangle, côté adjacent et rapport cosinus' },
    cosinus:    { domain: 'geometrie', icon: '📐', ch: 'Ch. 11', desc: 'Variation interactive du cosinus de 15° à 75°' },
    trans:      { domain: 'geometrie', icon: '🌀', ch: 'Ch. 12', desc: 'Translation & rotation animées sur quadrillage' },
    volumes:    { domain: 'geometrie', icon: '🧊', ch: 'Ch. 10', desc: 'Pyramides, cônes (÷3) et conversions en litres' },
    cercle:     { domain: 'geometrie', icon: '⭕', ch: 'Ch. 17', desc: 'Cercle circonscrit, médiane et angle droit à 90°' },

    propgraph:  { domain: 'grandeurs', icon: '⚖️', ch: 'Ch. 1',  desc: 'Proportionnalité, produit en croix et droite passant par (0;0)' },
    vitesse:    { domain: 'grandeurs', icon: '🚗', ch: 'Ch. 13', desc: 'Simulateur v = d ÷ t et conversion des durées décimales' },
    fonctions:  { domain: 'grandeurs', icon: '📈', ch: 'Ch. 16', desc: 'Machine à fonctions, tableau de valeurs et courbe' },
    graphread:  { domain: 'grandeurs', icon: '📉', ch: 'Ch. 16', desc: 'Lecture graphique d’images et d’antécédents sur repère' },

    stats:      { domain: 'donnees',   icon: '📊', ch: 'Ch. 8',  desc: 'Comparer moyenne et médiane face à une valeur extrême' },
    moyverres:  { domain: 'donnees',   icon: '🥤', ch: 'Ch. 8',  desc: 'Partage équitable des verres pour visualiser la moyenne' },
    medetendue: { domain: 'donnees',   icon: '📊', ch: 'Ch. 8',  desc: 'Série ordonnée interactive : médiane, étendue et moyenne' },
    probas:     { domain: 'donnees',   icon: '🎲', ch: 'Ch. 9',  desc: 'Simulateur 1 → 1 000 tirages & loi des grands nombres' }
  };

  function ensureManipModal() {
    let ov = document.getElementById('manipLabOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'manipLabOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:365; background:rgba(15,23,42,0.8); backdrop-filter:blur(3px); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeManipLab(); });
      document.body.appendChild(ov);
    }
    return ov;
  }

  function openManipLab(tab) {
    if (tab) activeTab = tab;
    else if (!activeTab) activeTab = 'home';
    const ov = ensureManipModal();
    ov.style.display = 'flex';
    renderManipLab();
  }

  function closeManipLab() {
    const ov = document.getElementById('manipLabOverlay');
    if (ov) ov.style.display = 'none';
  }

  window.manipSetDomainFilter = function (dom) { manipDomainFilter = dom || 'all'; renderManipLab(); };
  window.manipSetSearch = function (val) { manipSearchQuery = String(val || ''); renderManipLab(); };
  window.manipToggleFullscreen = function () { manipFullscreen = !manipFullscreen; renderManipLab(); };

  /* ========================================================================
   * 1. 🎨 SPLAT! & ÉQUASPLAT 4e (Résolution progressive en 3 étapes)
   * ======================================================================== */
  const splat = {
    level: 2, // 1: x + b = total | 2: a·x + b = total | 3: a·x + b = c·x + d
    xVal: 4,
    a: 2, b: 5, c: 0, d: 13,
    step: 0, // 0: énigme | 1: retirer commun | 2: partage équitable | 3: tache soulevée + vérif
    lifted: false,
    showEq: false,
    guess: '',
    feedback: ''
  };

  function newSplat(lvl) {
    if (lvl !== undefined) splat.level = lvl;
    const x = randInt(2, 7);
    if (splat.level === 1) {
      splat.a = 1; splat.b = randInt(3, 9); splat.c = 0; splat.d = x + splat.b;
    } else if (splat.level === 2) {
      splat.a = pick([2, 3, 4]); splat.b = randInt(2, 8); splat.c = 0; splat.d = splat.a * x + splat.b;
    } else {
      splat.c = pick([1, 2]); splat.a = splat.c + pick([1, 2, 3]);
      splat.b = randInt(1, 6); splat.d = (splat.a - splat.c) * x + splat.b;
    }
    splat.xVal = x;
    splat.step = 0;
    splat.lifted = false;
    splat.guess = '';
    splat.feedback = '';
    renderManipLab();
  }

  function renderDotsHtml(n, color, crossedCount = 0) {
    let html = '';
    for (let i = 0; i < n; i++) {
      const crossed = i < crossedCount;
      html += `<span style="position:relative; display:inline-flex; align-items:center; justify-content:center; width:21px; height:21px; border-radius:999px; background:${color}; border:2px solid #0f172a; margin:3px; box-shadow:0 2px 4px rgba(0,0,0,0.18); opacity:${crossed ? 0.34 : 1}; transition:all 0.25s;">${crossed ? '<span style="color:#dc2626; font-weight:900; font-size:1rem; line-height:1;">✕</span>' : ''}</span>`;
    }
    return html;
  }

  function renderSplatBlob(count, xVal, lifted, crossedCount = 0) {
    let html = '';
    for (let i = 0; i < count; i++) {
      const crossed = i < crossedCount;
      if (lifted && !crossed) {
        html += `<div style="display:inline-flex; flex-wrap:wrap; align-items:center; justify-content:center; min-width:74px; max-width:112px; min-height:58px; padding:6px; border-radius:26px; background:rgba(37,99,235,0.14); border:2.5px dashed #2563eb; margin:4px;">${renderDotsHtml(xVal, '#3b82f6')}</div>`;
      } else {
        html += `<div style="position:relative; display:inline-flex; align-items:center; justify-content:center; width:82px; height:64px; border-radius:42% 58% 48% 52% / 54% 44% 56% 46%; background:linear-gradient(135deg,#1d4ed8,#4f46e5); color:#ffffff; font-weight:900; font-size:1.3rem; margin:4px; box-shadow:0 6px 14px rgba(29,78,216,0.35); border:2.5px solid #1e1b4b; opacity:${crossed ? 0.32 : 1};">${crossed ? '✕' : 'x'}</div>`;
      }
    }
    return html;
  }

  function checkSplatGuess() {
    const v = parseInt(String(splat.guess).trim(), 10);
    if (isNaN(v)) return;
    if (v === splat.xVal) {
      splat.step = 3;
      splat.lifted = true;
      splat.feedback = `🎉 Bravo ! Chaque tache SPLAT! cachait bien ${splat.xVal} jetons.`;
      beep(880, 0.14);
    } else {
      splat.feedback = `❌ Pas ${v}… Utilise le bouton « Étape suivante » pour dérouler la méthode pas à pas !`;
      beep(220, 0.13);
    }
    renderManipLab();
  }

  function renderSplatTab() {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    const eqText = splat.level === 3
      ? `${splat.a === 1 ? '' : splat.a}x + ${splat.b} = ${splat.c === 1 ? '' : splat.c}x + ${splat.d}`
      : `${splat.a === 1 ? '' : splat.a}x + ${splat.b} = ${splat.d}`;

    const remTaches = splat.level === 3 ? (splat.a - splat.c) : splat.a;
    const remDots = splat.d - splat.b;
    const step = splat.lifted ? 3 : splat.step;

    const stageHtml = splat.level === 3 ? `
      <div style="display:grid; grid-template-columns:1fr auto 1fr; gap:10px; align-items:center; background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:16px;">
        <div style="text-align:center;">
          <div style="font-size:0.78rem; font-weight:900; color:#475569; margin-bottom:6px;">CÔTÉ GAUCHE</div>
          <div>${renderSplatBlob(splat.a, splat.xVal, step >= 3, step >= 1 ? splat.c : 0)}</div>
          <div style="margin-top:6px;">${renderDotsHtml(splat.b, '#f59e0b', step >= 1 ? splat.b : 0)}</div>
        </div>
        <div style="font-size:2rem; font-weight:900; color:#16a34a; background:#dcfce7; width:46px; height:46px; border-radius:999px; display:flex; align-items:center; justify-content:center; border:2px solid #16a34a;">=</div>
        <div style="text-align:center;">
          <div style="font-size:0.78rem; font-weight:900; color:#475569; margin-bottom:6px;">CÔTÉ DROIT</div>
          <div>${renderSplatBlob(splat.c, splat.xVal, step >= 3, step >= 1 ? splat.c : 0)}</div>
          <div style="margin-top:6px;">${renderDotsHtml(splat.d, '#f59e0b', step >= 1 ? splat.b : 0)}</div>
        </div>
      </div>` : `
      <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:18px; text-align:center;">
        <div style="display:inline-block; background:#0f172a; color:#fde047; font-weight:900; font-size:1.12rem; padding:5px 18px; border-radius:999px; margin-bottom:12px;">
          Total sur le plateau : ${splat.d} jetons ${step >= 1 ? `→ reste ${remDots} jetons sous ${remTaches > 1 ? `les ${remTaches} taches` : 'la tache'}` : ''}
        </div>
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:12px;">
          <div>${renderSplatBlob(splat.a, splat.xVal, step >= 3)}</div>
          <div style="max-width:280px;">${renderDotsHtml(splat.b, '#f59e0b', step >= 1 ? splat.b : 0)}</div>
        </div>
      </div>`;

    const stepsPanel = step > 0 ? `
      <div style="background:#ffffff; border:2px solid #6366f1; border-radius:14px; padding:12px 15px; display:flex; flex-direction:column; gap:8px;">
        <div style="font-size:0.78rem; font-weight:900; color:#4338ca; text-transform:uppercase;">🧭 Résolution progressive pas à pas (${step} / 3)</div>

        <div style="background:#eef2ff; border-left:4px solid #4f46e5; border-radius:8px; padding:8px 11px; font-size:0.88rem; font-weight:800; color:#1e1b4b;">
          <strong>Étape 1 — Enlever ce qui est visible / commun :</strong><br>
          ${splat.level === 3
            ? `On retire <strong>${splat.c} tache${splat.c > 1 ? 's' : ''}</strong> et <strong>${splat.b} jeton${splat.b > 1 ? 's' : ''} orange</strong> de chaque côté (barrés en ✕).<br>Il reste <strong>${remTaches} tache${remTaches > 1 ? 's' : ''}</strong> face à <strong>${splat.d} − ${splat.b} = ${remDots} jetons</strong> → <code>${remTaches === 1 ? '' : remTaches}x = ${remDots}</code>.`
            : `On retire les <strong>${splat.b} jetons visibles</strong> (barrés en ✕) du total de ${splat.d}.<br>Il reste <strong>${splat.d} − ${splat.b} = ${remDots} jetons</strong> cachés sous ${remTaches > 1 ? `les <strong>${remTaches} taches identiques</strong>` : 'la tache'} → <code>${remTaches === 1 ? '' : remTaches}x = ${remDots}</code>.`}
        </div>

        ${step >= 2 ? `
          <div style="background:#fffbeb; border-left:4px solid #f59e0b; border-radius:8px; padding:8px 11px; font-size:0.88rem; font-weight:800; color:#78350f;">
            <strong>Étape 2 — Partager équitablement entre les taches :</strong><br>
            ${remTaches === 1
              ? `Il n’y a qu’une seule tache : <strong>x = ${remDots}</strong>.`
              : `On partage les ${remDots} jetons en <strong>${remTaches} parts égales</strong> : <strong>x = ${mkF(remDots, remTaches)} = ${splat.xVal}</strong> jetons par tache !`}
          </div>` : ''}

        ${step >= 3 ? `
          <div style="background:#dcfce7; border-left:4px solid #16a34a; border-radius:8px; padding:8px 11px; font-size:0.88rem; font-weight:800; color:#14532d;">
            <strong>Étape 3 — Tache soulevée &amp; Vérification :</strong><br>
            ${splat.level === 3
              ? `Gauche : ${splat.a} × ${splat.xVal} + ${splat.b} = <strong>${splat.a * splat.xVal + splat.b}</strong> &nbsp;•&nbsp; Droite : ${splat.c} × ${splat.xVal} + ${splat.d} = <strong>${splat.c * splat.xVal + splat.d}</strong> ✅ Égalité vérifiée !`
              : `${splat.a} × ${splat.xVal} + ${splat.b} = ${splat.a * splat.xVal} + ${splat.b} = <strong>${splat.d}</strong> jetons ✅`}
          </div>` : ''}
      </div>` : '';

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${splat.level === 1 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mSplatNew(1)">Niv. 1 (1 tache)</button>
          <button type="button" class="btn ${splat.level === 2 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mSplatNew(2)">Niv. 2 (ax + b = c)</button>
          <button type="button" class="btn ${splat.level === 3 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mSplatNew(3)">Niv. 3 (ÉquaSplat 2 côtés)</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="mSplatToggleEq()">${splat.showEq ? '🙈 Masquer l’équation' : '🔤 Voir l’équation'}</button>
          <button type="button" class="btn btn-primary" style="padding:5px 11px; font-size:0.8rem;" onclick="mSplatNew()">🎲 Nouveau SPLAT!</button>
        </div>
      </div>
      ${stageHtml}
      ${splat.showEq ? `<div style="text-align:center; font-family:monospace; font-size:1.25rem; font-weight:900; color:#1e3a8a; background:#eef2ff; border:1.5px solid #818cf8; border-radius:10px; padding:7px;">Équation associée : ${esc(eqText)}</div>` : ''}
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <strong style="font-size:0.88rem;">Combien sous chaque tache ?</strong>
          <input type="number" style="width:74px; padding:6px 9px; border:2px solid #cbd5e1; border-radius:8px; font-weight:900; font-size:0.95rem;" value="${esc(splat.guess)}" oninput="mSplatGuess(this.value)" onkeydown="if(event.key==='Enter') mSplatCheck()">
          <button type="button" class="btn btn-success" style="padding:6px 13px;" onclick="mSplatCheck()">✅ Vérifier</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="background:#4f46e5; border-color:#4f46e5; padding:7px 13px;" onclick="mSplatNextStep()">
            ${step < 3 ? `💡 Étape ${step + 1} / 3` : '↺ Remettre la tache'}
          </button>
          <button type="button" class="btn btn-secondary" style="padding:7px 12px;" onclick="mSplatToggleLift()">${step >= 3 ? '🎨 Masquer' : '👀 Tout soulever'}</button>
        </div>
      </div>
      ${stepsPanel}
      ${splat.feedback ? `<div style="font-weight:800; font-size:0.9rem; padding:9px 13px; border-radius:10px; background:${step >= 3 ? '#f0fdf4' : '#fef2f2'}; color:${step >= 3 ? '#14532d' : '#991b1b'}; border:1.5px solid ${step >= 3 ? '#16a34a' : '#dc2626'};">${esc(splat.feedback)}</div>` : ''}`;
  }

  /* ========================================================================
   * 2. 🧱 TUILES ALGÉBRIQUES (x², x, 1, −x², −x, −1 + PAIRES NULLES)
   * ======================================================================== */
  const tiles = { px2: 1, nx2: 0, px: 3, nx: 1, p1: 4, n1: 2 };

  function fmtPoly(a, b, c) {
    const parts = [];
    const pushTerm = (coef, sym) => {
      if (!coef) return;
      const abs = Math.abs(coef);
      const sign = coef < 0 ? '−' : '+';
      const body = sym ? (abs === 1 ? sym : `${abs}${sym}`) : String(abs);
      if (!parts.length) parts.push(coef < 0 ? `−${body}` : body);
      else parts.push(`${sign} ${body}`);
    };
    pushTerm(a, 'x²');
    pushTerm(b, 'x');
    pushTerm(c, '');
    return parts.length ? parts.join(' ') : '0';
  }

  function mergeTileZeroPairs() {
    const m2 = Math.min(tiles.px2, tiles.nx2);
    const m1 = Math.min(tiles.px, tiles.nx);
    const m0 = Math.min(tiles.p1, tiles.n1);
    tiles.px2 -= m2; tiles.nx2 -= m2;
    tiles.px -= m1;  tiles.nx -= m1;
    tiles.p1 -= m0;  tiles.n1 -= m0;
    if (m2 + m1 + m0 > 0) beep(780, 0.12);
    renderManipLab();
  }

  function renderTilesTab() {
    const zeroPairs = Math.min(tiles.px2, tiles.nx2) + Math.min(tiles.px, tiles.nx) + Math.min(tiles.p1, tiles.n1);
    const reduced = fmtPoly(tiles.px2 - tiles.nx2, tiles.px - tiles.nx, tiles.p1 - tiles.n1);

    const drawGroup = (count, label, w, h, bg, bd, col) => {
      let out = '';
      for (let i = 0; i < count; i++) {
        out += `<div style="width:${w}px; height:${h}px; background:${bg}; border:2px solid ${bd}; color:${col}; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; font-weight:900; font-size:0.9rem; margin:4px; box-shadow:0 2px 6px rgba(0,0,0,0.08);">${label}</div>`;
      }
      return out;
    };

    const addBtns = [
      ['+x²', 'px2', '#dbeafe', '#2563eb'], ['−x²', 'nx2', '#fee2e2', '#dc2626'],
      ['+x',  'px',  '#dcfce7', '#16a34a'], ['−x',  'nx',  '#fee2e2', '#dc2626'],
      ['+1',  'p1',  '#fef3c7', '#d97706'], ['−1',  'n1',  '#fee2e2', '#dc2626']
    ];

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${addBtns.map(([lbl, k, bg, bd]) => `<button type="button" onclick="mTileAdd('${k}',1)" style="background:${bg}; border:1.8px solid ${bd}; color:#0f172a; font-weight:900; padding:6px 12px; border-radius:9px; cursor:pointer; font-family:inherit;">+ Ajouter ${lbl}</button>`).join('')}
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="background:#7c3aed; border-color:#7c3aed; padding:6px 13px;" onclick="mTileMerge()">✨ Fusionner paires nulles (${zeroPairs})</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 11px;" onclick="mTileReset()">🗑️ Vider</button>
        </div>
      </div>

      <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:14px; min-height:160px; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:6px;">
        ${drawGroup(tiles.px2, '+x²', 68, 68, '#dbeafe', '#2563eb', '#1e3a8a')}
        ${drawGroup(tiles.nx2, '−x²', 68, 68, '#fee2e2', '#dc2626', '#991b1b')}
        ${drawGroup(tiles.px,  '+x',  68, 28, '#dcfce7', '#16a34a', '#14532d')}
        ${drawGroup(tiles.nx,  '−x',  68, 28, '#fee2e2', '#dc2626', '#991b1b')}
        ${drawGroup(tiles.p1,  '+1',  32, 32, '#fef3c7', '#d97706', '#78350f')}
        ${drawGroup(tiles.n1,  '−1',  32, 32, '#fee2e2', '#dc2626', '#991b1b')}
        ${(tiles.px2+tiles.nx2+tiles.px+tiles.nx+tiles.p1+tiles.n1 === 0) ? '<span style="color:#64748b; font-weight:800;">Plateau vide (= 0). Clique sur les boutons ci-dessus pour poser des tuiles !</span>' : ''}
      </div>

      <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:13px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size:0.76rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Expression littérale réduite</div>
          <div style="font-size:1.45rem; font-weight:900; font-family:monospace; color:#0f172a;">${esc(reduced)}</div>
        </div>
        <div style="font-size:0.82rem; font-weight:700; color:#475569; max-width:340px;">
          💡 On ne mélange jamais les <strong>x²</strong> (carrés), les <strong>x</strong> (barres) et les <strong>1</strong> (unités) : seules les tuiles de même forme se regroupent ou s’annulent !
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🔴🟢 JETONS DE RELATIFS & PAIRES NULLES (Élimination en 2 temps visuels)
   * ======================================================================== */
  const tok = {
    pos: 3, neg: 5,
    grouped: false, // Étape intermédiaire : paires nulles regroupées et surlignées avant suppression
    challenge: null, // { expr, target }
    fb: ''
  };

  function newTokChallenge() {
    const a = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5]);
    const b = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5]);
    const isSub = Math.random() < 0.5;
    const expr = isSub ? `(${a}) − (${b})` : `(${a}) + (${b})`;
    const target = isSub ? a - b : a + b;
    tok.challenge = { expr, target };
    tok.pos = a > 0 ? a : 0;
    tok.neg = a < 0 ? Math.abs(a) : 0;
    tok.grouped = false;
    tok.fb = `Modélise ${expr} sur le plateau (ajoute des jetons ou des paires nulles), puis clique sur « Vérifier » !`;
    renderManipLab();
  }

  function renderTokensTab() {
    const pairs = Math.min(tok.pos, tok.neg);
    if (pairs === 0) tok.grouped = false;
    const val = tok.pos - tok.neg;
    const tokChip = (sign, bg, bd) => `<span style="display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; border-radius:999px; background:${bg}; border:2.5px solid ${bd}; color:#ffffff; font-weight:900; font-size:1.2rem; margin:3px; box-shadow:0 3px 6px rgba(0,0,0,0.16);">${sign}</span>`;
    const drawTokens = (n, sign, bg, bd) => Array.from({ length: n }, () => tokChip(sign, bg, bd)).join('');

    let boardHtml = '';
    if (tok.pos + tok.neg === 0) {
      boardHtml = '<span style="color:#64748b; font-weight:800;">Plateau vide (= 0)</span>';
    } else if (tok.grouped && pairs > 0) {
      const remPos = tok.pos - pairs;
      const remNeg = tok.neg - pairs;
      const pairsHtml = Array.from({ length: pairs }, (_, i) => `
        <div onclick="mTokRemoveOne()" title="Cliquer pour supprimer cette paire nulle" style="display:inline-flex; align-items:center; gap:2px; padding:4px 8px; border-radius:999px; border:2.5px dashed #7c3aed; background:rgba(124,58,237,0.12); cursor:pointer; margin:4px;">
          ${tokChip('+', '#16a34a', '#14532d')}
          ${tokChip('−', '#dc2626', '#7f1d1d')}
          <span style="font-size:0.78rem; font-weight:900; color:#6d28d9; margin-left:3px;">= 0</span>
        </div>`).join('');
      const remHtml = (remPos > 0 || remNeg > 0)
        ? `${drawTokens(remPos, '+', '#16a34a', '#14532d')}${drawTokens(remNeg, '−', '#dc2626', '#7f1d1d')}`
        : '<span style="color:#64748b; font-weight:800; font-size:0.86rem;">Aucun jeton restant (= 0)</span>';

      boardHtml = `
        <div style="width:100%; display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:12px;">
          <div style="background:#ede9fe; border:2px dashed #7c3aed; border-radius:13px; padding:10px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#5b21b6; text-transform:uppercase; margin-bottom:6px;">🔗 ${pairs} paire${pairs > 1 ? 's' : ''} nulle${pairs > 1 ? 's' : ''} prête${pairs > 1 ? 's' : ''} à disparaître (+1 − 1 = 0)</div>
            <div style="display:flex; flex-wrap:wrap; justify-content:center; align-items:center;">${pairsHtml}</div>
          </div>
          <div style="background:#ffffff; border:2px solid #16a34a; border-radius:13px; padding:10px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#15803d; text-transform:uppercase; margin-bottom:6px;">✅ Jetons restants (= résultat final)</div>
            <div style="display:flex; flex-wrap:wrap; justify-content:center; align-items:center; min-height:46px;">${remHtml}</div>
          </div>
        </div>`;
    } else {
      boardHtml = `${drawTokens(tok.pos, '+', '#16a34a', '#14532d')}${drawTokens(tok.neg, '−', '#dc2626', '#7f1d1d')}`;
    }

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" onclick="mTokAdd(1,0)" style="background:#dcfce7; border:1.8px solid #16a34a; color:#14532d; font-weight:900; padding:6px 12px; border-radius:9px; cursor:pointer; font-family:inherit;">+ Jeton vert (+1)</button>
          <button type="button" onclick="mTokAdd(0,1)" style="background:#fee2e2; border:1.8px solid #dc2626; color:#991b1b; font-weight:900; padding:6px 12px; border-radius:9px; cursor:pointer; font-family:inherit;">+ Jeton rouge (−1)</button>
          <button type="button" onclick="mTokAdd(1,1)" style="background:#f1f5f9; border:1.8px solid #475569; color:#0f172a; font-weight:900; padding:6px 12px; border-radius:9px; cursor:pointer; font-family:inherit;">⊕ Paire nulle (+1 / −1)</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${!tok.grouped
            ? `<button type="button" class="btn btn-primary" ${pairs === 0 ? 'disabled' : ''} style="background:#7c3aed; border-color:#7c3aed; padding:6px 12px;" onclick="mTokGroup()">🔗 1. Regrouper paires nulles (${pairs})</button>`
            : `<button type="button" class="btn btn-primary" style="background:#d97706; border-color:#d97706; padding:6px 11px;" onclick="mTokRemoveOne()">✂️ Retirer 1 paire</button>
               <button type="button" class="btn btn-primary" style="background:#7c3aed; border-color:#7c3aed; padding:6px 12px;" onclick="mTokCancel()">✨ 2. Supprimer tout (${pairs})</button>`}
          <button type="button" class="btn btn-success" style="padding:6px 12px;" onclick="mTokNewChal()">🎯 Défi</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 10px;" onclick="mTokReset()">↺ Zéro</button>
        </div>
      </div>

      ${tok.challenge ? `
        <div style="background:#fffbeb; border:2px solid #f59e0b; border-radius:12px; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:1.05rem; color:#78350f;">🎯 Défi : ${esc(tok.challenge.expr)} = ?</strong>
          <button type="button" class="btn btn-primary" onclick="mTokCheckChal()">✅ Vérifier mon plateau</button>
        </div>` : ''}

      <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:16px; min-height:130px; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px;">
        ${boardHtml}
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#eef2ff; border:1.5px solid #818cf8; border-radius:12px; padding:10px 15px;">
        <div style="font-size:1.25rem; font-weight:900; color:#1e1b4b;">
          Valeur du plateau : <span style="font-family:monospace; color:${val > 0 ? '#15803d' : (val < 0 ? '#dc2626' : '#0f172a')};">${val > 0 ? '+' + val : val}</span>
        </div>
        <div style="font-size:0.82rem; font-weight:700; color:#475569;">${tok.pos} vert(s) • ${tok.neg} rouge(s) • ${pairs} paire(s) nulle(s)</div>
      </div>
      ${tok.fb ? `<div style="font-weight:800; font-size:0.88rem; color:#1e3a8a; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:8px 12px;">${esc(tok.fb)}</div>` : ''}`;
  }

  /* ========================================================================
   * 4. 📐 PRODUIT DE FRACTIONS PAR AIRE & PUISSANCES PAR DÉCOUPAGE (Fractions MathML)
   * ======================================================================== */
  const fp = {
    a: 2, b: 3, c: 3, d: 4,
    powBase: 2, powN: 3
  };

  function gcdFp(x, y) {
    x = Math.abs(x); y = Math.abs(y);
    while (y) { const t = y; y = x % y; x = t; }
    return x || 1;
  }

  function renderFracPowTab() {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    const W = 260, H = 180;
    const cw = W / fp.b, ch = H / fp.d;
    let cells = '';
    for (let col = 0; col < fp.b; col++) {
      for (let row = 0; row < fp.d; row++) {
        const inA = col < fp.a;
        const inC = row < fp.c;
        const fill = (inA && inC) ? '#7c3aed' : (inA ? '#bfdbfe' : (inC ? '#fde68a' : '#ffffff'));
        cells += `<rect x="${col * cw}" y="${row * ch}" width="${cw}" height="${ch}" fill="${fill}" stroke="#334155" stroke-width="1.6"/>`;
      }
    }

    const num = fp.a * fp.c;
    const den = fp.b * fp.d;
    const g = gcdFp(num, den);
    const simpHtml = g > 1
      ? ` = <span style="font-size:1.3rem;">${den / g === 1 ? String(num / g) : mkF(num / g, den / g)}</span>`
      : '';

    const pieces = Math.pow(fp.powBase, fp.powN);
    const thickMm = (0.1 * pieces);
    const thickStr = thickMm >= 1000000
      ? `${(thickMm / 1000000).toFixed(2).replace('.', ',')} km`
      : (thickMm >= 1000 ? `${(thickMm / 1000).toFixed(2).replace('.', ',')} m` : `${thickMm.toFixed(1).replace('.', ',')} mm`);

    return `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(310px, 1fr)); gap:14px;">
        <!-- PRODUIT DE FRACTIONS PAR AIRE -->
        <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:15px; padding:14px; display:flex; flex-direction:column; gap:10px;">
          <strong style="font-size:0.98rem; color:#1e3a8a;">🍰 Produit de fractions par aire</strong>
          <div style="display:flex; gap:12px; align-items:center; justify-content:center; flex-wrap:wrap; font-weight:900; font-size:1.05rem;">
            <span class="vfrac-input">
              <input type="number" min="1" max="${fp.b}" value="${fp.a}" aria-label="Numérateur 1" onchange="mFpSet('a',this.value)">
              <span class="vfrac-bar"></span>
              <input type="number" min="2" max="8" value="${fp.b}" aria-label="Dénominateur 1" onchange="mFpSet('b',this.value)">
            </span>
            <span style="font-size:1.3rem;">×</span>
            <span class="vfrac-input">
              <input type="number" min="1" max="${fp.d}" value="${fp.c}" aria-label="Numérateur 2" onchange="mFpSet('c',this.value)">
              <span class="vfrac-bar"></span>
              <input type="number" min="2" max="8" value="${fp.d}" aria-label="Dénominateur 2" onchange="mFpSet('d',this.value)">
            </span>
          </div>
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-width:270px; height:auto; margin:0 auto; display:block; border-radius:8px; overflow:hidden;">${cells}</svg>
          <div style="text-align:center; font-weight:900; font-size:1.12rem; color:#5b21b6; background:#ede9fe; border:1.5px solid #a78bfa; border-radius:10px; padding:10px;">
            <div style="display:flex; align-items:center; justify-content:center; gap:6px; flex-wrap:wrap;">
              ${mkF(fp.a, fp.b)} <span>×</span> ${mkF(fp.c, fp.d)} <span>=</span> <span style="font-size:1.25rem;">${mkF(num, den)}</span>${simpHtml}
            </div>
            <div style="font-size:0.78rem; font-weight:700; color:#4c1d95; margin-top:4px;">${num} cases violettes sur ${den} parts égales${g > 1 ? ` (simplifiable par ${g})` : ''}</div>
          </div>
        </div>

        <!-- PUISSANCES PAR DÉCOUPAGE -->
        <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:15px; padding:14px; display:flex; flex-direction:column; gap:10px;">
          <strong style="font-size:0.98rem; color:#1e3a8a;">✂️ Puissances par découpage (feuille 0,1 mm)</strong>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <button type="button" class="btn ${fp.powBase === 2 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.8rem;" onclick="mFpSet('base',2)">Couper en 2 (2ⁿ)</button>
            <button type="button" class="btn ${fp.powBase === 3 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.8rem;" onclick="mFpSet('base',3)">Couper en 3 (3ⁿ)</button>
            <button type="button" class="btn btn-success" style="padding:4px 11px; font-size:0.8rem;" onclick="mFpSet('n', Math.min(20, fp.powN + 1))">✂️ Couper (+1)</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.8rem;" onclick="mFpSet('n', 0)">↺ 0</button>
          </div>
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:11px; padding:12px; text-align:center;">
            <div style="font-size:0.78rem; font-weight:800; color:#64748b;">Après ${fp.powN} découpe(s) :</div>
            <div style="font-size:1.6rem; font-weight:900; color:#1e3a8a; font-family:monospace; margin:4px 0;">${fp.powBase}<sup>${fp.powN}</sup> = ${pieces.toLocaleString('fr-FR')} morceaux</div>
            <div style="font-size:0.88rem; font-weight:800; color:#b91c1c;">📏 Épaisseur empilée : <strong>${thickStr}</strong></div>
          </div>
          <div style="font-size:0.8rem; font-weight:700; color:#475569; line-height:1.45;">
            💡 À <strong>0 découpe</strong>, la feuille est entière : <strong>${fp.powBase}⁰ = 1</strong> !<br>
            À <strong>20 découpes</strong> en 2, la pile dépasse déjà <strong>100 mètres</strong> (un immeuble de 30 étages).
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * RENDU GLOBAL DE LA MODALE UNIFIÉE
   * ======================================================================== */
  function renderManipLab() {
    const ov = document.getElementById('manipLabOverlay');
    if (!ov || ov.style.display === 'none') return;

    ov.style.padding = manipFullscreen ? '0' : '14px';

    const coreTools = [
      { id: 'tokens',  label: '🔴🟢 Jetons de Relatifs' },
      { id: 'fracpow', label: '📐 Fractions / Puissances' },
      { id: 'splat',   label: '🎨 SPLAT! & ÉquaSplat' },
      { id: 'tiles',   label: '🧱 Tuiles Algébriques' }
    ];
    const allTools = [
      ...coreTools.map(ct => {
        const ovT = extraManipTabs.find(t => t.id === ct.id);
        return ovT ? { id: ovT.id, label: ovT.label || ct.label } : ct;
      }),
      ...extraManipTabs.filter(t => !coreTools.some(ct => ct.id === t.id)).map(t => ({ id: t.id, label: t.label }))
    ].map(t => {
      const m = MANIP_CATALOG_META[t.id] || { domain: 'nombres', icon: '🧱', ch: '4e', desc: 'Atelier visuel interactif' };
      const domObj = MANIP_DOMAINS.find(d => d.id === m.domain) || MANIP_DOMAINS[0];
      return { ...t, ...m, domObj };
    });

    const isHome = (activeTab === 'home');
    const curTool = allTools.find(t => t.id === activeTab) || null;
    if (!isHome && !curTool) {
      activeTab = 'home';
    }

    const boxStyle = manipFullscreen
      ? 'background:#ffffff; color:#0f172a; border-radius:0; width:100vw; height:100vh; max-width:none; max-height:100vh; overflow-y:auto; padding:14px 22px 24px; box-shadow:none; display:flex; flex-direction:column; gap:12px; box-sizing:border-box;'
      : 'background:#ffffff; color:#0f172a; border-radius:18px; max-width:1020px; width:100%; max-height:92vh; overflow-y:auto; padding:16px 20px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px; box-sizing:border-box;';

    let inner = '';
    if (activeTab === 'home') {
      const qNorm = manipSearchQuery.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const matchTool = (t) => {
        if (manipDomainFilter !== 'all' && t.domain !== manipDomainFilter) return false;
        if (!qNorm) return true;
        const hay = `${t.label} ${t.desc} ${t.ch} ${t.domObj.label}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return hay.includes(qNorm);
      };

      const visibleDomains = MANIP_DOMAINS
        .map(d => ({ ...d, items: allTools.filter(t => t.domain === d.id && matchTool(t)) }))
        .filter(d => d.items.length > 0);

      inner = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #e2e8f0; border-radius:13px; padding:10px 12px;">
          <input type="search" id="manipSearchInp" value="${esc(manipSearchQuery)}" placeholder="🔍 Filtrer un outil (balance, relatifs, Pythagore, tuiles, cosinus…)" oninput="manipSetSearch(this.value)" style="flex:1; min-width:210px; padding:7px 11px; border:1.5px solid #cbd5e1; border-radius:10px; font-size:0.85rem; font-weight:700; font-family:inherit;">
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <button type="button" class="btn ${manipDomainFilter === 'all' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.77rem;" onclick="manipSetDomainFilter('all')">🌐 Tous (${allTools.length})</button>
            ${MANIP_DOMAINS.map(d => {
              const cnt = allTools.filter(t => t.domain === d.id).length;
              const on = manipDomainFilter === d.id;
              return `<button type="button" onclick="manipSetDomainFilter('${d.id}')" style="padding:5px 10px; border-radius:9px; border:1.5px solid ${on ? d.color : '#cbd5e1'}; background:${on ? d.color : '#ffffff'}; color:${on ? '#ffffff' : '#334155'}; font-size:0.76rem; font-weight:800; cursor:pointer; font-family:inherit;">${d.icon} ${esc(d.label.split(' ')[0])} (${cnt})</button>`;
            }).join('')}
          </div>
        </div>

        ${visibleDomains.length ? visibleDomains.map(d => `
          <div style="display:flex; flex-direction:column; gap:7px;">
            <div style="display:flex; align-items:center; gap:7px; font-size:0.86rem; font-weight:900; color:${d.color}; text-transform:uppercase; letter-spacing:0.04em;">
              <span>${d.icon} ${esc(d.label)}</span>
              <span style="flex:1; height:1.5px; background:${d.border}; opacity:0.75;"></span>
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(225px, 1fr)); gap:9px;">
              ${d.items.map(t => `
                <button type="button" onclick="openManipLab('${t.id}')" style="text-align:left; background:${d.soft}; border:1.5px solid ${d.border}; border-left:5px solid ${d.color}; border-radius:13px; padding:10px 12px; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; gap:4px; transition:transform 0.12s ease, box-shadow 0.14s ease;" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 8px 18px rgba(15,23,42,0.12)';" onmouseout="this.style.transform='';this.style.boxShadow='';">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; width:100%;">
                    <strong style="font-size:0.88rem; color:#0f172a;">${esc(t.label)}</strong>
                    <span style="font-size:0.68rem; font-weight:900; background:#ffffff; color:${d.color}; border:1px solid ${d.border}; padding:1px 7px; border-radius:999px; white-space:nowrap;">${esc(t.ch)}</span>
                  </div>
                  <div style="font-size:0.76rem; font-weight:600; color:#475569; line-height:1.35;">${esc(t.desc)}</div>
                </button>`).join('')}
            </div>
          </div>`).join('') : `<div style="padding:26px; text-align:center; color:#64748b; font-weight:800;">Aucun outil ne correspond à « ${esc(manipSearchQuery)} ».</div>`}`;
    } else {
      const extraMatch = extraManipTabs.find(t => t.id === activeTab);
      if (extraMatch && typeof extraMatch.render === 'function') inner = extraMatch.render();
      else if (activeTab === 'splat') inner = renderSplatTab();
      else if (activeTab === 'tiles') inner = renderTilesTab();
      else if (activeTab === 'tokens') inner = renderTokensTab();
      else inner = renderFracPowTab();
    }

    const activeDom = curTool ? curTool.domObj : null;
    const siblingTools = curTool ? allTools.filter(t => t.domain === curTool.domain) : [];

    ov.innerHTML = `
      <div class="v195-modal-card" style="${boxStyle}">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:9px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            ${activeTab !== 'home' ? `<button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem; font-weight:900;" onclick="openManipLab('home')">◀ Tous les outils (${allTools.length})</button>` : ''}
            <strong style="font-size:1.08rem; color:#1e3a8a;">${curTool ? `${esc(curTool.label)}` : `🧱 Manipulateurs Visuels 4<sup>e</sup> (${allTools.length} outils)`}</strong>
            ${curTool && activeDom ? `<span style="font-size:0.72rem; font-weight:900; padding:2px 9px; border-radius:999px; background:${activeDom.soft}; color:${activeDom.color}; border:1px solid ${activeDom.border};">${activeDom.icon} ${esc(activeDom.label)}</span>` : ''}
          </div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            ${activeTab !== 'home' ? `
              <select aria-label="Changer d'outil" onchange="openManipLab(this.value)" style="padding:5px 9px; border-radius:9px; border:1.5px solid #cbd5e1; font-size:0.78rem; font-weight:800; font-family:inherit; background:#f8fafc; color:#0f172a; max-width:210px;">
                <option value="home">🏠 Catalogue (5 domaines)</option>
                ${MANIP_DOMAINS.map(d => `
                  <optgroup label="${d.icon} ${esc(d.label)}">
                    ${allTools.filter(t => t.domain === d.id).map(t => `<option value="${t.id}" ${t.id === activeTab ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
                  </optgroup>`).join('')}
              </select>` : ''}
            <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="closeManipLab(); window.openVisualLab && window.openVisualLab();" title="Basculer vers les 22 animations du Labo Visuel">🎬 Animations (22)</button>
                        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="manipToggleFullscreen()" title="Basculer en plein écran pour la vidéoprojection au TBI">${manipFullscreen ? '🗗 Réduire' : '📺 Plein écran TBI'}</button>
            <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="closeManipLab()">✕ Fermer</button>
          </div>
        </div>

        ${activeTab !== 'home' && siblingTools.length > 1 ? `
          <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
            ${siblingTools.map(t => `
              <button type="button" onclick="openManipLab('${t.id}')" style="padding:4px 10px; border-radius:999px; border:1.4px solid ${t.id === activeTab ? activeDom.color : '#cbd5e1'}; background:${t.id === activeTab ? activeDom.color : '#f8fafc'}; color:${t.id === activeTab ? '#ffffff' : '#334155'}; font-size:0.76rem; font-weight:800; cursor:pointer; font-family:inherit;">${esc(t.label)}</button>`).join('')}
          </div>` : ''}

        <div style="display:flex; flex-direction:column; gap:11px; flex:1;">${inner}</div>
      </div>`;

    if (activeTab === 'home' && manipSearchQuery) {
      const inp = document.getElementById('manipSearchInp');
      if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} }
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeManipLab();
  });

  // Auto-registration dans Ctrl+K (index.html) sans toucher v145_modules.js
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_splat',  cat: '🧱 Manip', icon: '🎨', label: 'SPLAT! & ÉquaSplat 4e (Inconnue visuelle TBI)', kw: 'splat equasplat equation tache inconnue', run: () => openManipLab('splat') });
    window.registerCmdTool({ id: 'tool_tiles',  cat: '🧱 Manip', icon: '🧱', label: 'Tuiles Algébriques (x², x, 1 + Paires nulles)', kw: 'tuiles algebriques litteral reduire paires nulles', run: () => openManipLab('tiles') });
    window.registerCmdTool({ id: 'tool_tokens', cat: '🧱 Manip', icon: '🔴', label: 'Jetons de Relatifs & Paires Nulles', kw: 'jetons relatifs paires nulles addition soustraction', run: () => openManipLab('tokens') });
    window.registerCmdTool({ id: 'tool_fpow',   cat: '🧱 Manip', icon: '📐', label: 'Produit de Fractions par Aire & Puissances par Découpage', kw: 'produit fractions aire puissances decoupage feuille', run: () => openManipLab('fracpow') });
  }

  // Expose minimal clean API
  window.openManipLab = openManipLab;
  window.closeManipLab = closeManipLab;
  window.mSplatNew = newSplat;
  window.mSplatGuess = (v) => { splat.guess = v; };
  window.mSplatCheck = checkSplatGuess;
  window.mSplatNextStep = () => {
    if (splat.step < 3) {
      splat.step++;
      splat.lifted = (splat.step >= 3);
      beep(splat.step === 3 ? 840 : 620, 0.08);
    } else {
      splat.step = 0;
      splat.lifted = false;
    }
    renderManipLab();
  };
  window.mSplatToggleLift = () => {
    splat.lifted = !splat.lifted;
    splat.step = splat.lifted ? 3 : 0;
    renderManipLab();
  };
  window.mSplatToggleEq = () => { splat.showEq = !splat.showEq; renderManipLab(); };

  window.mTileAdd = (k, d) => { tiles[k] = Math.max(0, Math.min(12, (tiles[k] || 0) + d)); renderManipLab(); };
  window.mTileMerge = mergeTileZeroPairs;
  window.mTileReset = () => { tiles.px2 = tiles.nx2 = tiles.px = tiles.nx = tiles.p1 = tiles.n1 = 0; renderManipLab(); };

  window.mTokAdd = (dp, dn) => { tok.pos = Math.min(16, tok.pos + dp); tok.neg = Math.min(16, tok.neg + dn); tok.grouped = false; renderManipLab(); };
  window.mTokGroup = () => { if (Math.min(tok.pos, tok.neg) > 0) { tok.grouped = true; beep(540, 0.08); renderManipLab(); } };
  window.mTokRemoveOne = () => {
    if (tok.pos > 0 && tok.neg > 0) {
      tok.pos--; tok.neg--;
      beep(780, 0.09);
      if (Math.min(tok.pos, tok.neg) === 0) tok.grouped = false;
      renderManipLab();
    }
  };
  window.mTokCancel = () => { const m = Math.min(tok.pos, tok.neg); tok.pos -= m; tok.neg -= m; tok.grouped = false; if (m > 0) beep(780, 0.12); renderManipLab(); };
  window.mTokReset = () => { tok.pos = 0; tok.neg = 0; tok.grouped = false; tok.challenge = null; tok.fb = ''; renderManipLab(); };
  window.mTokNewChal = newTokChallenge;
  window.mTokCheckChal = () => {
    if (!tok.challenge) return;
    const val = tok.pos - tok.neg;
    if (val === tok.challenge.target) {
      tok.fb = `🎉 Exact ! ${tok.challenge.expr} = ${val > 0 ? '+' + val : val}.`;
      beep(880, 0.14);
    } else {
      tok.fb = `❌ Ton plateau vaut ${val > 0 ? '+' + val : val}, alors que ${tok.challenge.expr} ne vaut pas ${val}. Réessaie !`;
      beep(220, 0.13);
    }
    renderManipLab();
  };

  window.mFpSet = (k, v) => {
    const n = parseInt(v, 10);
    if (isNaN(n)) return;
    if (k === 'b') { fp.b = Math.max(2, Math.min(8, n)); fp.a = Math.min(fp.a, fp.b); }
    else if (k === 'd') { fp.d = Math.max(2, Math.min(8, n)); fp.c = Math.min(fp.c, fp.d); }
    else if (k === 'a') fp.a = Math.max(1, Math.min(fp.b, n));
    else if (k === 'c') fp.c = Math.max(1, Math.min(fp.d, n));
    else if (k === 'base') fp.powBase = n;
    else if (k === 'n') fp.powN = Math.max(0, Math.min(20, n));
    renderManipLab();
  };
})();;
/* --- END js/v161_modules.js --- */

/* --- BEGIN js/v162_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES & UX v162 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🧱 Mur des Diviseurs, PGCD & Partage en Sachets (Ch. 14)
 *   2. 📏 Glisse-Nombres & Notation Scientifique (Ch. 6)
 *   3. 🎲 Simulateur Fréquences & Loi des Grands Nombres (Ch. 9)
 *   4. 📄 Générateur « Gabarits A4 à Plastifier » (4 modèles PDF Velleda)
 *   5. 🔍 Filtre instantané du Mega-Menu Rituels & Carte Aventure par défaut
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const refresh = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  /* ========================================================================
   * 1. 🧱 MUR DES DIVISEURS, PGCD & PARTAGES EN SACHETS (CH. 14 ARITHMÉTIQUE)
   * ======================================================================== */
  const divState = { a: 24, b: 36, showSachets: true };

  function getDivisors(n) {
    const out = [];
    const lim = Math.max(1, Math.min(120, Math.abs(parseInt(n, 10) || 1)));
    for (let d = 1; d <= lim; d++) {
      if (lim % d === 0) out.push(d);
    }
    return out;
  }

  function gcd(a, b) {
    let x = Math.abs(a), y = Math.abs(b);
    while (y) { const t = x % y; x = y; y = t; }
    return x || 1;
  }

  function renderDivWallRows(n, commonSet, pgcdVal, colorHex) {
    const divs = getDivisors(n);
    return divs.map(d => {
      const q = n / d;
      const isPgcd = d === pgcdVal;
      const isCommon = commonSet.has(d);
      const bg = isPgcd ? '#fef08a' : (isCommon ? '#dcfce7' : '#ffffff');
      const bd = isPgcd ? '#ca8a04' : (isCommon ? '#16a34a' : '#cbd5e1');
      const showCells = d <= 16 ? d : 12;
      let blocks = '';
      for (let i = 0; i < showCells; i++) {
        blocks += `<div style="flex:1; height:18px; background:${isPgcd ? '#eab308' : (isCommon ? '#22c55e' : colorHex)}; opacity:${isPgcd ? '0.95' : '0.78'}; border-radius:4px;"></div>`;
      }
      return `
        <div style="display:flex; align-items:center; gap:8px; padding:4px 7px; border-radius:8px; background:${bg}; border:1.4px solid ${bd};">
          <span style="min-width:74px; font-size:0.78rem; font-weight:900; color:#0f172a;">${d} × ${q}${isPgcd ? ' 🏆' : ''}</span>
          <div style="flex:1; display:flex; gap:2px;">${blocks}</div>
          ${d > 16 ? `<span style="font-size:0.7rem; color:#64748b; font-weight:800;">(${d} parts)</span>` : ''}
        </div>`;
    }).join('');
  }

  function renderDivisorsTab() {
    const da = getDivisors(divState.a);
    const db = getDivisors(divState.b);
    const setB = new Set(db);
    const common = da.filter(d => setB.has(d));
    const commonSet = new Set(common);
    const pgcdVal = gcd(divState.a, divState.b);
    const perBagA = Math.round(divState.a / pgcdVal);
    const perBagB = Math.round(divState.b / pgcdVal);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap; font-weight:900; font-size:0.88rem;">
          <label>🔵 Nombre A (1–120) : <input type="number" min="2" max="120" value="${divState.a}" style="width:66px; padding:4px 7px; border-radius:7px; border:1.8px solid #2563eb; font-weight:900;" onchange="mDivSet('a', this.value)"></label>
          <label>🟠 Nombre B (1–120) : <input type="number" min="2" max="120" value="${divState.b}" style="width:66px; padding:4px 7px; border-radius:7px; border:1.8px solid #ea580c; font-weight:900;" onchange="mDivSet('b', this.value)"></label>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="mDivPreset(24,36)">24 &amp; 36</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="mDivPreset(42,56)">42 &amp; 56</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="mDivPreset(30,45)">30 &amp; 45</button>
        </div>
      </div>

      <div style="background:linear-gradient(135deg,#fefce8,#ecfdf5); border:2px solid #16a34a; border-radius:14px; padding:12px 15px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size:0.76rem; font-weight:900; color:#15803d; text-transform:uppercase;">Diviseurs communs &amp; PGCD</div>
          <div style="font-size:0.94rem; font-weight:800; color:#0f172a;">Diviseurs communs : <strong>${common.join(', ')}</strong></div>
        </div>
        <div style="background:#eab308; color:#0f172a; font-weight:900; font-size:1.1rem; padding:6px 14px; border-radius:999px;">
          🏆 PGCD(${divState.a} ; ${divState.b}) = ${pgcdVal}
        </div>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:12px 14px;">
        <div style="font-weight:900; font-size:0.9rem; color:#1e3a8a; margin-bottom:7px;">
          🍬 Modélisation « Partage en sachets identiques » :
          <span style="font-weight:700; color:#334155;">Avec <strong>${divState.a}</strong> billes bleues et <strong>${divState.b}</strong> billes oranges, on peut former au maximum <strong>${pgcdVal} sachets identiques</strong> contenant chacun <strong>${perBagA} 🔵 + ${perBagB} 🟠</strong>.</span>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          ${Array.from({ length: Math.min(pgcdVal, 12) }, (_, idx) => `
            <div style="background:#f8fafc; border:1.5px solid #94a3b8; border-radius:10px; padding:5px 9px; font-size:0.78rem; font-weight:900;">
              🎒 #${idx + 1} : <span style="color:#2563eb;">${perBagA}🔵</span> + <span style="color:#ea580c;">${perBagB}🟠</span>
            </div>`).join('')}
          ${pgcdVal > 12 ? `<span style="align-self:center; font-size:0.8rem; font-weight:800; color:#64748b;">… (${pgcdVal} sachets au total)</span>` : ''}
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:12px;">
        <div style="display:flex; flex-direction:column; gap:5px;">
          <strong style="font-size:0.86rem; color:#1d4ed8;">🔵 Mur des diviseurs de ${divState.a} (${da.length} diviseurs)</strong>
          ${renderDivWallRows(divState.a, commonSet, pgcdVal, '#3b82f6')}
        </div>
        <div style="display:flex; flex-direction:column; gap:5px;">
          <strong style="font-size:0.86rem; color:#c2410c;">🟠 Mur des diviseurs de ${divState.b} (${db.length} diviseurs)</strong>
          ${renderDivWallRows(divState.b, commonSet, pgcdVal, '#f97316')}
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 📏 GLISSE-NOMBRES & NOTATION SCIENTIFIQUE (CH. 6 PUISSANCES DE 10)
   * ======================================================================== */
  const glisse = {
    baseDigits: '425', // chiffres significatifs
    expShift: -1       // 425 * 10^(-1) = 42,5
  };

  function renderGlisseTab() {
    const cols = [
      { p: 5,  lbl: '10⁵', name: 'Centaines de mille' },
      { p: 4,  lbl: '10⁴', name: 'Dizaines de mille' },
      { p: 3,  lbl: '10³', name: 'Milliers' },
      { p: 2,  lbl: '10²', name: 'Centaines' },
      { p: 1,  lbl: '10¹', name: 'Dizaines' },
      { p: 0,  lbl: '10⁰', name: 'Unités' },
      { p: -1, lbl: '10⁻¹', name: 'Dixièmes' },
      { p: -2, lbl: '10⁻²', name: 'Centièmes' },
      { p: -3, lbl: '10⁻³', name: 'Millièmes' },
      { p: -4, lbl: '10⁻⁴', name: 'Dix-millièmes' }
    ];

    const digits = String(glisse.baseDigits || '425').replace(/[^0-9]/g, '').replace(/^0+/, '') || '5';
    const len = digits.length;
    // Position de chaque chiffre : le dernier chiffre est à la puissance glisse.expShift
    const mapPos = {};
    for (let i = 0; i < len; i++) {
      const power = glisse.expShift + (len - 1 - i);
      mapPos[power] = digits[i];
    }

    const val = Number(digits) * Math.pow(10, glisse.expShift);
    const valStr = Number.isFinite(val)
      ? (Math.abs(val) < 1e-6 ? val.toExponential(2) : parseFloat(val.toPrecision(10)).toString().replace('.', ','))
      : '—';

    // Notation scientifique a × 10^n
    const leadPow = glisse.expShift + (len - 1);
    const mantissa = (len === 1 ? digits : digits[0] + ',' + digits.slice(1).replace(/0+$/, '')).replace(/,$/, '');
    const sciStr = `${mantissa} × 10^(${leadPow})`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-weight:800; font-size:0.86rem;">
          <span>🔢 Chiffres :</span>
          <input type="text" maxlength="5" value="${esc(digits)}" style="width:92px; padding:5px 8px; border:1.8px solid #4f46e5; border-radius:8px; font-weight:900; font-family:monospace;" onchange="mGlisseSetDigits(this.value)">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mGlissePreset('425', -1)">42,5</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mGlissePreset('37', -3)">0,037</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mGlissePreset('65', 2)">6 500</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="padding:5px 10px; font-size:0.82rem;" onclick="mGlisseShift(1)">⬅️ × 10</button>
          <button type="button" class="btn btn-primary" style="padding:5px 10px; font-size:0.82rem;" onclick="mGlisseShift(2)">⬅️ × 10²</button>
          <button type="button" class="btn btn-success" style="padding:5px 10px; font-size:0.82rem;" onclick="mGlisseShift(-1)">➡️ ÷ 10 (×10⁻¹)</button>
          <button type="button" class="btn btn-success" style="padding:5px 10px; font-size:0.82rem;" onclick="mGlisseShift(-2)">➡️ ÷ 100 (×10⁻²)</button>
        </div>
      </div>

      <div style="overflow-x:auto;">
        <table style="width:100%; border-collapse:collapse; text-align:center; background:#ffffff; border-radius:12px; overflow:hidden;">
          <thead>
            <tr>
              ${cols.map(c => `
                <th style="padding:7px 4px; border:1.5px solid #cbd5e1; background:${c.p >= 0 ? '#eef2ff' : '#fef3c7'}; color:${c.p >= 0 ? '#1e3a8a' : '#92400e'}; font-size:0.8rem; ${c.p === 0 ? 'border-right:4px solid #dc2626;' : ''}">
                  <div>${c.lbl}</div>
                  <div style="font-size:0.65rem; font-weight:700; opacity:0.85;">${c.name}</div>
                </th>`).join('')}
            </tr>
          </thead>
          <tbody>
            <tr>
              ${cols.map(c => {
                const ch = mapPos[c.p];
                const isZeroPad = !ch && ((c.p <= leadPow && c.p >= 0) || (c.p >= glisse.expShift && c.p < 0) || (c.p === 0 && leadPow < 0));
                return `
                  <td style="height:64px; font-size:1.75rem; font-weight:900; font-family:monospace; border:1.5px solid #cbd5e1; ${c.p === 0 ? 'border-right:4px solid #dc2626;' : ''} background:${ch ? '#dbeafe' : '#ffffff'}; color:${ch ? '#1e1b4b' : '#94a3b8'};">
                    ${ch ? ch : (isZeroPad ? '0' : '')}
                  </td>`;
              }).join('')}
            </tr>
          </tbody>
        </table>
      </div>
      <div style="text-align:center; font-size:0.78rem; font-weight:800; color:#dc2626;">▲ La virgule rouge ne bouge JAMAIS : ce sont les chiffres qui glissent vers la gauche (× 10) ou la droite (÷ 10) !</div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px;">
        <div style="background:#eef2ff; border:1.8px solid #6366f1; border-radius:12px; padding:11px 14px; text-align:center;">
          <div style="font-size:0.74rem; font-weight:900; color:#4338ca;">ÉCRITURE DÉCIMALE</div>
          <div style="font-size:1.45rem; font-weight:900; font-family:monospace; color:#0f172a; margin-top:3px;">${esc(valStr)}</div>
        </div>
        <div style="background:#f0fdf4; border:1.8px solid #16a34a; border-radius:12px; padding:11px 14px; text-align:center;">
          <div style="font-size:0.74rem; font-weight:900; color:#15803d;">NOTATION SCIENTIFIQUE (a × 10ⁿ)</div>
          <div style="font-size:1.45rem; font-weight:900; font-family:monospace; color:#14532d; margin-top:3px;">${esc(mantissa)} × 10<sup>${leadPow}</sup></div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🎲 SIMULATEUR « FRÉQUENCES & LOI DES GRANDS NOMBRES » (CH. 9 PROBAS)
   * ======================================================================== */
  const DIE_GLYPHS = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  const prob = {
    mode: 'coin', // coin | die | urn
    urnRed: 3,
    urnBlue: 7,
    trials: 0,
    hits: 0,
    history: [],     // [{n, f}]
    lastOutcome: null, // { label, short, hit }
    recent: [],      // 30 derniers tirages
    counts: {}       // répartition par issue
  };

  function resetProbState() {
    prob.trials = 0;
    prob.hits = 0;
    prob.history = [];
    prob.lastOutcome = null;
    prob.recent = [];
    prob.counts = {};
  }

  function getProbConfig() {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    if (prob.mode === 'coin') return { title: 'Pièce équilibrée — Obtenir « Pile »', pTheo: 0.5, fracHtml: `${mkF(1, 2)} (50 %)` };
    if (prob.mode === 'die') return { title: 'Dé à 6 faces — Obtenir « 6 »', pTheo: 1 / 6, fracHtml: `${mkF(1, 6)} (≈ 16,7 %)` };
    const tot = Math.max(1, prob.urnRed + prob.urnBlue);
    return {
      title: `Urne (${prob.urnRed} 🔴 + ${prob.urnBlue} 🔵) — Tirer une boule Rouge`,
      pTheo: prob.urnRed / tot,
      fracHtml: `${mkF(prob.urnRed, tot)} (${Math.round((prob.urnRed / tot) * 1000) / 10} %)`
    };
  }

  function drawOneProbOutcome() {
    if (prob.mode === 'coin') {
      const isPile = Math.random() < 0.5;
      return { key: isPile ? 'Pile' : 'Face', label: isPile ? '🪙 Pile' : '⚪ Face', short: isPile ? 'P' : 'F', hit: isPile };
    }
    if (prob.mode === 'die') {
      const f = Math.floor(Math.random() * 6) + 1;
      return { key: String(f), label: `${DIE_GLYPHS[f]} Face ${f}`, short: `${DIE_GLYPHS[f]}${f}`, hit: f === 6 };
    }
    const tot = Math.max(1, prob.urnRed + prob.urnBlue);
    const isRed = Math.random() < (prob.urnRed / tot);
    return { key: isRed ? 'Rouge' : 'Bleue', label: isRed ? '🔴 Boule Rouge' : '🔵 Boule Bleue', short: isRed ? '🔴' : '🔵', hit: isRed };
  }

  function runProbTrials(count) {
    for (let i = 0; i < count; i++) {
      prob.trials++;
      const out = drawOneProbOutcome();
      if (out.hit) prob.hits++;
      prob.counts[out.key] = (prob.counts[out.key] || 0) + 1;
      prob.lastOutcome = out;
      // On garde toujours les 30 derniers tirages (efficace même pour +1000)
      if (count - i <= 30) {
        prob.recent.push(out);
        if (prob.recent.length > 30) prob.recent.shift();
      }
      if (prob.trials <= 40 || prob.trials % Math.max(1, Math.floor(prob.trials / 45)) === 0 || i === count - 1) {
        prob.history.push({ n: prob.trials, f: prob.hits / prob.trials });
      }
    }
    if (prob.history.length > 90) {
      const step = Math.ceil(prob.history.length / 80);
      prob.history = prob.history.filter((_, idx) => idx % step === 0 || idx === prob.history.length - 1);
    }
    refresh();
  }

  function renderProbTab() {
    const cfg = getProbConfig();
    const curFreq = prob.trials > 0 ? (prob.hits / prob.trials) : 0;
    const W = 560, H = 175, padL = 42, padR = 16, padT = 14, padB = 24;
    const gw = W - padL - padR, gh = H - padT - padB;
    const yTheo = padT + (1 - cfg.pTheo) * gh;

    let pts = '';
    if (prob.history.length > 0) {
      const maxN = Math.max(1, prob.history[prob.history.length - 1].n);
      pts = prob.history.map(pt => {
        const x = padL + (pt.n / maxN) * gw;
        const y = padT + (1 - pt.f) * gh;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
    }

    const distKeys = prob.mode === 'coin'
      ? [{ k: 'Pile', lbl: '🪙 Pile', hit: true }, { k: 'Face', lbl: '⚪ Face', hit: false }]
      : (prob.mode === 'die'
        ? [1, 2, 3, 4, 5, 6].map(f => ({ k: String(f), lbl: `${DIE_GLYPHS[f]} ${f}`, hit: f === 6 }))
        : [{ k: 'Rouge', lbl: '🔴 Rouge', hit: true }, { k: 'Bleue', lbl: '🔵 Bleue', hit: false }]);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${prob.mode === 'coin' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="mProbMode('coin')">🪙 Pièce (Pile)</button>
          <button type="button" class="btn ${prob.mode === 'die' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="mProbMode('die')">🎲 Dé (Face 6)</button>
          <button type="button" class="btn ${prob.mode === 'urn' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="mProbMode('urn')">🏺 Urne R/B</button>
        </div>
        ${prob.mode === 'urn' ? `
          <div style="display:flex; gap:8px; align-items:center; font-size:0.82rem; font-weight:800;">
            <label>🔴 <input type="number" min="1" max="20" value="${prob.urnRed}" style="width:48px;" onchange="mProbUrn('r',this.value)"></label>
            <label>🔵 <input type="number" min="1" max="20" value="${prob.urnBlue}" style="width:48px;" onchange="mProbUrn('b',this.value)"></label>
          </div>` : ''}
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:space-between; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="padding:6px 12px;" onclick="mProbRun(1)">+1 tirage</button>
          <button type="button" class="btn btn-primary" style="padding:6px 12px;" onclick="mProbRun(10)">+10</button>
          <button type="button" class="btn btn-success" style="padding:6px 12px;" onclick="mProbRun(100)">+100</button>
          <button type="button" class="btn btn-primary" style="background:#7c3aed; border-color:#7c3aed; padding:6px 12px;" onclick="mProbRun(1000)">🚀 +1 000</button>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:6px 11px;" onclick="mProbReset()">↺ Réinitialiser</button>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:13px; padding:10px 14px; display:flex; flex-direction:column; gap:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-size:0.78rem; font-weight:900; color:#475569; text-transform:uppercase;">🎯 Dernier tirage :</span>
            ${prob.lastOutcome
              ? `<span style="padding:4px 12px; border-radius:999px; font-weight:900; font-size:0.94rem; background:${prob.lastOutcome.hit ? '#dcfce7' : '#f1f5f9'}; border:2px solid ${prob.lastOutcome.hit ? '#16a34a' : '#94a3b8'}; color:${prob.lastOutcome.hit ? '#14532d' : '#0f172a'};">${prob.lastOutcome.label} ${prob.lastOutcome.hit ? '✅ Issue favorable !' : ''}</span>`
              : `<span style="font-size:0.84rem; color:#64748b; font-weight:700;">Aucun tirage lancé — clique sur « +1 tirage » pour voir l’issue en direct.</span>`}
          </div>
          <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
            ${distKeys.map(dk => {
              const c = prob.counts[dk.k] || 0;
              return `<span style="font-size:0.75rem; font-weight:900; padding:2px 8px; border-radius:8px; background:${dk.hit ? '#dcfce7' : '#f8fafc'}; border:1px solid ${dk.hit ? '#22c55e' : '#cbd5e1'}; color:${dk.hit ? '#14532d' : '#334155'};">${dk.lbl} : ${c}</span>`;
            }).join('')}
          </div>
        </div>
        ${prob.recent.length ? `
          <div>
            <div style="font-size:0.72rem; font-weight:800; color:#64748b; margin-bottom:4px;">Historique des ${prob.recent.length} derniers tirages (du plus ancien au plus récent) :</div>
            <div style="display:flex; flex-wrap:wrap; gap:4px;">
              ${prob.recent.map((r, idx) => `
                <span style="display:inline-flex; align-items:center; justify-content:center; min-width:28px; height:26px; padding:0 6px; border-radius:7px; font-size:0.78rem; font-weight:900; background:${r.hit ? '#16a34a' : '#e2e8f0'}; color:${r.hit ? '#ffffff' : '#0f172a'}; border:${idx === prob.recent.length - 1 ? '2px solid #f59e0b' : '1px solid transparent'};">${r.short}</span>`).join('')}
            </div>
          </div>` : ''}
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:8px;">
        <div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:11px; padding:9px; text-align:center;">
          <div style="font-size:0.72rem; font-weight:900; color:#4338ca;">TIRAGES EFFECTUÉS</div>
          <div style="font-size:1.25rem; font-weight:900; color:#1e1b4b;">${prob.trials.toLocaleString('fr-FR')}</div>
        </div>
        <div style="background:#f0fdf4; border:1.5px solid #22c55e; border-radius:11px; padding:9px; text-align:center;">
          <div style="font-size:0.72rem; font-weight:900; color:#15803d;">FRÉQUENCE OBSERVÉE</div>
          <div style="font-size:1.25rem; font-weight:900; color:#14532d;">${prob.trials ? (curFreq * 100).toFixed(1).replace('.', ',') + ' %' : '—'} <span style="font-size:0.78rem;">(${prob.hits} / ${prob.trials})</span></div>
        </div>
        <div style="background:#fef3c7; border:1.5px solid #f59e0b; border-radius:11px; padding:9px; text-align:center;">
          <div style="font-size:0.72rem; font-weight:900; color:#92400e;">PROBABILITÉ THÉORIQUE</div>
          <div style="font-size:1.08rem; font-weight:900; color:#78350f;">${cfg.fracHtml}</div>
        </div>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:10px 12px;">
        <div style="font-size:0.8rem; font-weight:900; color:#1e3a8a; margin-bottom:4px;">📈 Courbe de convergence — ${esc(cfg.title)}</div>
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
          <rect x="${padL}" y="${padT}" width="${gw}" height="${gh}" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="6" y="${padT + 8}" font-size="10" font-weight="800" fill="#64748b">100%</text>
          <text x="12" y="${padT + gh / 2 + 4}" font-size="10" font-weight="800" fill="#64748b">50%</text>
          <text x="18" y="${padT + gh}" font-size="10" font-weight="800" fill="#64748b">0%</text>
          <line x1="${padL}" y1="${yTheo.toFixed(1)}" x2="${W - padR}" y2="${yTheo.toFixed(1)}" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="6,4"/>
          <text x="${W - padR - 4}" y="${Math.max(padT + 12, yTheo - 5).toFixed(1)}" text-anchor="end" font-size="10" font-weight="900" fill="#b45309">Théorique (${Math.round(cfg.pTheo * 1000) / 10}%)</text>
          ${pts ? `<polyline points="${pts}" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linejoin="round"/>` : `<text x="${padL + gw / 2}" y="${padT + gh / 2}" text-anchor="middle" font-size="12" font-weight="800" fill="#94a3b8">Clique sur +1, +10 ou +100 pour lancer la simulation</text>`}
        </svg>
      </div>`;
  }

  /* ========================================================================
   * 4. 📄 GÉNÉRATEUR « GABARITS A4 À PLASTIFIER » (4 MODÈLES PDF VELLEDA)
   * ======================================================================== */
  const GABARITS_4E = [
    {
      id: 'droites',
      icon: '📏',
      title: 'Droites graduées vierges & millimétrées (Relatifs)',
      desc: '4 droites graduées A4 paysage sans zéro imposé (vierge, graduée 1 cm, 0,5 cm et repère). Idéal sous pochette Velleda.',
      landscape: true,
      buildBody: () => `
        <h1 style="margin:0 0 8px 0; font-size:14pt; color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:4px;">📏 Gabarit à plastifier — Droites graduées (Nombres relatifs &amp; Repérage 4<sup>e</sup>)</h1>
        ${['1. Droite graduée large (unités au choix — place le 0 où tu veux)', '2. Droite graduée en demi-unités', '3. Droite graduée fine (dixièmes / fractions)'].map((lbl, idx) => {
          const step = idx === 0 ? 45 : (idx === 1 ? 22.5 : 15);
          let ticks = '';
          for (let x = 20; x <= 920; x += step) {
            const major = (idx === 0) || (idx === 1 && Math.round((x - 20) / step) % 2 === 0) || (idx === 2 && Math.round((x - 20) / step) % 5 === 0);
            ticks += `<line x1="${x}" y1="${major ? 16 : 24}" x2="${x}" y2="${major ? 44 : 36}" stroke="#0f172a" stroke-width="${major ? 2.2 : 1.2}"/>`;
          }
          return `<div style="margin:14px 0;"><div style="font-weight:800; font-size:9.5pt; color:#334155; margin-bottom:4px;">${lbl}</div>
            <svg viewBox="0 0 940 72" style="width:100%; height:auto; display:block; border:1px dashed #cbd5e1; border-radius:8px; background:#fff;">
              <line x1="12" y1="30" x2="928" y2="30" stroke="#0f172a" stroke-width="2.5"/>
              <polygon points="928,30 916,24 916,36" fill="#0f172a"/>
              ${ticks}
            </svg></div>`;
        }).join('')}`
    },
    {
      id: 'glisse',
      icon: '🔢',
      title: 'Glisse-Nombres & Tableau de Conversions (Puissances de 10)',
      desc: 'Grand tableau de numération A4 paysage (10⁶ à 10⁻⁵) avec ligne rouge de la virgule + tableau de conversions longueurs / masses / volumes.',
      landscape: true,
      buildBody: () => `
        <h1 style="margin:0 0 8px 0; font-size:14pt; color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:4px;">🔢 Gabarit à plastifier — Glisse-Nombres &amp; Conversions (4<sup>e</sup>)</h1>
        <p style="margin:4px 0 8px 0; font-size:9.2pt; font-weight:700; color:#475569;">Écris tes chiffres au feutre effaçable : pour ×10, décale les chiffres vers la gauche ; pour ÷10, vers la droite.</p>
        <table style="width:100%; border-collapse:collapse; text-align:center; margin-bottom:16px;">
          <thead><tr>
            ${['10⁶','10⁵','10⁴','10³','10²','10¹','10⁰ (Unités)','10⁻¹','10⁻²','10⁻³','10⁻⁴','10⁻⁵'].map((h, i) => `<th style="border:1.8px solid #0f172a; padding:7px 4px; background:${i<=6?'#e0e7ff':'#fef3c7'}; font-size:9.5pt; ${i===6?'border-right:4.5px solid #dc2626;':''}">${h}</th>`).join('')}
          </tr></thead>
          <tbody>
            ${[1,2,3].map(() => `<tr>${Array.from({length:12}, (_,i)=>`<td style="border:1.5px solid #334155; height:44px; ${i===6?'border-right:4.5px solid #dc2626;':''}"></td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
        <div style="font-weight:900; font-size:10pt; color:#1e3a8a; margin-bottom:6px;">📐 Tableau de conversions (km → mm / kg → mg)</div>
        <table style="width:100%; border-collapse:collapse; text-align:center;">
          <thead><tr>${['km / kg','hm / hg','dam / dag','m / g / L','dm / dg / dL','cm / cg / cL','mm / mg / mL'].map(u => `<th style="border:1.8px solid #0f172a; padding:7px; background:#f1f5f9;">${u}</th>`).join('')}</tr></thead>
          <tbody>${[1,2].map(() => `<tr>${Array.from({length:7}, ()=>`<td style="border:1.5px solid #334155; height:40px;"></td>`).join('')}</tr>`).join('')}</tbody>
        </table>`
    },
    {
      id: 'prop',
      icon: '✖️',
      title: 'Gabarit Proportionnalité & Produit en croix',
      desc: 'Grands tableaux 2×2 et 2×3 avec zone coefficient de proportionnalité et formule du produit en croix à compléter.',
      landscape: false,
      buildBody: () => `
        <h1 style="margin:0 0 10px 0; font-size:14pt; color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:4px;">✖️ Gabarit à plastifier — Proportionnalité &amp; Produit en croix (4<sup>e</sup>)</h1>
        ${[1, 2].map(n => `
          <div style="border:1.8px solid #cbd5e1; border-radius:12px; padding:14px; margin-bottom:14px;">
            <div style="font-weight:900; color:#1e3a8a; margin-bottom:8px;">Situation n° ${n} — Tableau de proportionnalité</div>
            <table style="width:85%; margin:0 auto 12px auto; border-collapse:collapse; text-align:center;">
              <tr><th style="border:2px solid #0f172a; background:#e0e7ff; width:38%; height:44px;">Grandeur 1 : ____________</th><td style="border:2px solid #0f172a; width:31%;"></td><td style="border:2px solid #0f172a; width:31%;"></td></tr>
              <tr><th style="border:2px solid #0f172a; background:#fef3c7; height:44px;">Grandeur 2 : ____________</th><td style="border:2px solid #0f172a;"></td><td style="border:2px solid #0f172a; background:#f0fdf4; font-weight:900; color:#15803d;">x = ?</td></tr>
            </table>
            <div style="background:#f8fafc; border:1.5px dashed #64748b; border-radius:10px; padding:12px; font-size:10.5pt; line-height:2.1;">
              <strong>Calcul par produit en croix :</strong> &nbsp; x = ( ________ × ________ ) ÷ ________ = <strong>____________</strong><br>
              <strong>Phrase-réponse (avec unité) :</strong> ______________________________________________________
            </div>
          </div>`).join('')}`
    },
    {
      id: 'redac',
      icon: '📐',
      title: 'Gabarit Rédaction guidée : Pythagore & Thalès',
      desc: 'Deux cadres de rédaction à trous prêts à glisser sous pochette effaçable (calcul d’une longueur par Pythagore + égalité de Thalès).',
      landscape: false,
      buildBody: () => `
        <h1 style="margin:0 0 10px 0; font-size:14pt; color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:4px;">📐 Gabarit à plastifier — Rédactions modèles (Pythagore &amp; Thalès)</h1>
        <div style="border:2px solid #2563eb; border-radius:12px; padding:14px; margin-bottom:14px; line-height:2.05; font-size:10.5pt;">
          <div style="font-weight:900; color:#1d4ed8; font-size:11.5pt; margin-bottom:4px;">1. Calculer une longueur avec le théorème de PYTHAGORE</div>
          • Le triangle ________ est rectangle en ______, son hypoténuse est [ ______ ].<br>
          • D’après le <strong>théorème de Pythagore</strong> : &nbsp; ______² = ______² + ______²<br>
          • Je remplace par les valeurs : &nbsp; ______² = ______² + ______²<br>
          • Donc ______² = ________ &nbsp;(☐ addition &nbsp;/&nbsp; ☐ soustraction) = ________<br>
          • Ainsi ______ = √________ ≈ <strong>________ cm</strong>.
        </div>
        <div style="border:2px solid #16a34a; border-radius:12px; padding:14px; line-height:2.05; font-size:10.5pt;">
          <div style="font-weight:900; color:#15803d; font-size:11.5pt; margin-bottom:4px;">2. Calculer une longueur avec le théorème de THALÈS</div>
          • Les droites (______) et (______) sont sécantes en ______, et les droites (______) et (______) sont <strong>parallèles</strong>.<br>
          • D’après le <strong>théorème de Thalès</strong> : &nbsp; ______ / ______ = ______ / ______ = ______ / ______<br>
          • Je remplace par les valeurs connues : &nbsp; ______ / ______ = ______ / ______<br>
          • Par produit en croix : &nbsp; ______ = ( ______ × ______ ) ÷ ______ = <strong>________ cm</strong>.
        </div>`
    }
  ];

  function openGabaritsModal() {
    let ov = document.getElementById('gabaritsPdfOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'gabaritsPdfOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:366; background:rgba(15,23,42,0.75); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeGabaritsModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:780px; width:100%; max-height:88vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📄 Gabarits A4 à Plastifier (Pochettes Velleda — 4 modèles)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeGabaritsModal()">✕ Fermer</button>
        </div>
        <div style="font-size:0.86rem; color:#475569; font-weight:700;">
          Supports prêts à imprimer et glisser sous pochette plastique effaçable (éditables avant impression, sans <code>about:blank</code>).
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(310px, 1fr)); gap:10px;">
          ${GABARITS_4E.map(g => `
            <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:14px; padding:13px 14px; display:flex; flex-direction:column; justify-content:space-between; gap:8px;">
              <div>
                <div style="font-size:1rem; font-weight:900; color:#0f172a;">${g.icon} ${esc(g.title)}</div>
                <div style="font-size:0.82rem; color:#475569; margin-top:4px; line-height:1.4;">${esc(g.desc)}</div>
              </div>
              <button type="button" class="btn btn-primary" style="align-self:flex-start; padding:6px 13px; font-size:0.82rem;" onclick="printGabaritPdf('${g.id}')">🖨️ Ouvrir &amp; Imprimer (${g.landscape ? 'A4 Paysage' : 'A4 Portrait'})</button>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function closeGabaritsModal() {
    const ov = document.getElementById('gabaritsPdfOverlay');
    if (ov) ov.style.display = 'none';
  }

  function printGabaritPdf(id) {
    const g = GABARITS_4E.find(x => x.id === id);
    if (!g) return;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(g.title)}</title>
      <style>
        @page { size: A4 ${g.landscape ? 'landscape' : 'portrait'}; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 11mm; background: #ffffff; }
      </style></head><body>${g.buildBody()}</body></html>`;
    const w = window.open('', '_blank', 'width=980,height=760');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 5. FILTRE INSTANTANÉ DU MEGA-MENU RITUELS + CARTE AVENTURE PAR DÉFAUT
   * ======================================================================== */
  function filterRituelsMenu(query) {
    if (typeof window.filterTabbedPopover === 'function') {
      window.filterTabbedPopover('hubRituelsPopover', query);
      return;
    }
    const pop = document.getElementById('hubRituelsPopover');
    if (!pop) return;
    const q = String(query || '').trim().toLowerCase();
    pop.querySelectorAll('.class-popover-item, .mega-game-tile').forEach(btn => {
      const txt = (btn.textContent || '').toLowerCase();
      btn.style.display = (!q || txt.includes(q)) ? '' : 'none';
    });
  }

  // Enregistrer les 3 nouveaux manipulateurs dans l'atelier unifié v161 (Zéro bouton en plus !)
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'divisors', label: '🧱 Diviseurs & PGCD', render: renderDivisorsTab });
    window.registerManipTab({ id: 'glisse',   label: '📏 Glisse-Nombres',   render: renderGlisseTab });
    window.registerManipTab({ id: 'probas',   label: '🎲 Probas (1→1000)',  render: renderProbTab });
  }

  // Auto-registration dans Ctrl+K (index.html)
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_div',    cat: '🧱 Manip', icon: '🧱', label: 'Mur des Diviseurs, PGCD & Partage en Sachets', kw: 'diviseurs pgcd sachets arithmetique mur', run: () => window.openManipLab && window.openManipLab('divisors') });
    window.registerCmdTool({ id: 'tool_glisse', cat: '🧱 Manip', icon: '📏', label: 'Glisse-Nombres & Notation Scientifique (×10 / ÷10)', kw: 'glisse nombres puissances 10 notation scientifique virgule', run: () => window.openManipLab && window.openManipLab('glisse') });
    window.registerCmdTool({ id: 'tool_prob',   cat: '🧱 Manip', icon: '🎲', label: 'Simulateur Fréquences & Loi des Grands Nombres (1→1000)', kw: 'probabilites frequences simulation de piece urne', run: () => window.openManipLab && window.openManipLab('probas') });
    window.registerCmdTool({ id: 'pdf_gab',     cat: '🖨️ PDF',   icon: '📄', label: 'Gabarits A4 à Plastifier (4 modèles Velleda PDF)', kw: 'gabarits plastifier velleda droites glisse pythagore thales', run: openGabaritsModal });
  }

  // Sur eleves.html : ouvrir le Parcours ⛵ Cap Saint-Pierre par défaut
  function bootAdventureDefault() {
    if (!document.getElementById('aventurePanel')) return;
    const params = new URLSearchParams(window.location.search || '');
    let savedTab = '';
    try { savedTab = localStorage.getItem('ph_maths4e_stu_last_tab_v1') || ''; } catch (e) {}
    if (!params.get('tab') && !params.get('ch') && !savedTab && typeof window.switchStudentTab === 'function') {
      window.switchStudentTab('aventure');
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeGabaritsModal();
  });

  // Expose minimal clean API
  window.mDivSet = (k, v) => { const n = Math.max(2, Math.min(120, parseInt(v, 10) || 12)); divState[k] = n; refresh(); };
  window.mDivPreset = (a, b) => { divState.a = a; divState.b = b; refresh(); };
  window.mGlisseSetDigits = (v) => { glisse.baseDigits = String(v || '425').replace(/[^0-9]/g, '') || '5'; refresh(); };
  window.mGlissePreset = (d, e) => { glisse.baseDigits = d; glisse.expShift = e; refresh(); };
  window.mGlisseShift = (delta) => { glisse.expShift = Math.max(-4, Math.min(4, glisse.expShift + delta)); refresh(); };
  window.mProbMode = (m) => { prob.mode = m; resetProbState(); refresh(); };
  window.mProbUrn = (k, v) => { const n = Math.max(1, Math.min(20, parseInt(v, 10) || 1)); if (k === 'r') prob.urnRed = n; else prob.urnBlue = n; resetProbState(); refresh(); };
  window.mProbRun = runProbTrials;
  window.mProbReset = () => { resetProbState(); refresh(); };

  window.openGabaritsModal = openGabaritsModal;
  window.closeGabaritsModal = closeGabaritsModal;
  window.printGabaritPdf = printGabaritPdf;
  window.filterRituelsMenu = filterRituelsMenu;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootAdventureDefault, 130));
  } else {
    setTimeout(bootAdventureDefault, 130);
  }
})();;
/* --- END js/v162_modules.js --- */

/* --- BEGIN js/v164_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v164 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🐝 Défi Coopératif « La Ruche de Paul Hermann » (TBI — 10 alvéoles SVG)
 *   2. 📐 Manipulateurs « Pythagore par les Aires » & « Thalès Dynamique »
 *   3. 🃏 Générateur « Dominos & Cartes Flash à Découper » (PDF A4 — 12 pièces)
 *   4. ▶️ Bandeau ultra-compact « Reprendre ma séance » (Hub TBI)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function beep(freq, dur) {
    if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
    else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.45);
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1. 🐝 DÉFI COOPÉRATIF « LA RUCHE DE PAUL HERMANN » (TBI — 10 ALVÉOLES)
   * ======================================================================== */
  const ruche = {
    phase: 'setup', // setup | play | win | timeout
    durationSec: 180, // 3 min ou 5 min
    secsLeft: 180,
    selectedChIds: [], // vide = Mix 4e
    filled: 0,
    goal: 10,
    curQ: null,
    ansShown: false,
    timerId: null
  };

  function stopRucheTimer() {
    if (ruche.timerId) { clearInterval(ruche.timerId); ruche.timerId = null; }
  }

  function pickRucheQuestion() {
    const chapters = getChapters();
    const pool = ruche.selectedChIds.length
      ? chapters.filter(c => ruche.selectedChIds.includes(c.id))
      : chapters;
    const gens = [];
    pool.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) {
        ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, fn }));
      }
    });
    for (let k = 0; k < 20 && gens.length; k++) {
      const g = gens[Math.floor(Math.random() * gens.length)];
      try {
        const q = g.fn();
        if (q && q.question && q.answer) {
          return { cat: q.category || g.chTitle, question: q.question, answer: String(q.answer), detail: q.detail || '' };
        }
      } catch (e) {}
    }
    return { cat: 'Calcul mental 4e', question: 'Calcule (−4) × (−7)', answer: '28', detail: 'Produit de deux négatifs = positif.' };
  }

  function buildHiveSvg(filledCount, goalCount) {
    // 10 alvéoles en nid d'abeille (3 rangées : 3, 4, 3)
    const coords = [
      [110, 44], [176, 44], [242, 44],
      [77, 100], [143, 100], [209, 100], [275, 100],
      [110, 156], [176, 156], [242, 156]
    ];
    const hexPts = (cx, cy, r) => {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 180) * (60 * i - 30);
        pts.push(`${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`);
      }
      return pts.join(' ');
    };
    return `
      <svg viewBox="0 0 352 200" style="width:100%; max-width:340px; height:auto; display:block; margin:0 auto;" aria-label="Ruche de Paul Hermann">
        ${coords.slice(0, goalCount).map(([cx, cy], i) => {
          const isFull = i < filledCount;
          return `
            <polygon points="${hexPts(cx, cy, 31)}" fill="${isFull ? '#fbbf24' : '#f1f5f9'}" stroke="${isFull ? '#b45309' : '#94a3b8'}" stroke-width="3"/>
            <text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="${isFull ? '20' : '14'}" font-weight="900" fill="${isFull ? '#78350f' : '#64748b'}" font-family="Segoe UI, Arial, sans-serif">${isFull ? '🍯' : (i + 1)}</text>`;
        }).join('')}
      </svg>`;
  }

  function ensureRucheOverlay() {
    let ov = document.getElementById('rucheCoopOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'rucheCoopOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:368; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      document.body.appendChild(ov);
    }
    return ov;
  }

  function openRucheModal() {
    stopRucheTimer();
    ruche.phase = 'setup';
    const ov = ensureRucheOverlay();
    ov.style.display = 'flex';
    renderRucheUI();
  }

  function closeRucheModal() {
    stopRucheTimer();
    const ov = document.getElementById('rucheCoopOverlay');
    if (ov) ov.style.display = 'none';
  }

  function startRucheGame() {
    ruche.phase = 'play';
    ruche.secsLeft = ruche.durationSec;
    ruche.filled = 0;
    ruche.ansShown = false;
    ruche.curQ = pickRucheQuestion();
    stopRucheTimer();
    ruche.timerId = setInterval(() => {
      if (ruche.phase !== 'play') return;
      ruche.secsLeft--;
      if (ruche.secsLeft <= 0) {
        ruche.secsLeft = 0;
        ruche.phase = 'timeout';
        stopRucheTimer();
        beep(240, 0.3);
      }
      renderRucheUI();
    }, 1000);
    renderRucheUI();
  }

  function rucheValidateCell() {
    if (ruche.phase !== 'play') return;
    ruche.filled++;
    beep(840, 0.12);
    if (ruche.filled >= ruche.goal) {
      ruche.phase = 'win';
      stopRucheTimer();
      setTimeout(() => beep(980, 0.18), 140);
      setTimeout(() => beep(1180, 0.25), 300);
    } else {
      ruche.ansShown = false;
      ruche.curQ = pickRucheQuestion();
    }
    renderRucheUI();
  }

  function rucheSkipQuestion() {
    if (ruche.phase !== 'play') return;
    ruche.ansShown = false;
    ruche.curQ = pickRucheQuestion();
    renderRucheUI();
  }

  function renderRucheUI() {
    const ov = document.getElementById('rucheCoopOverlay');
    if (!ov || ov.style.display === 'none') return;

    const mm = String(Math.floor(ruche.secsLeft / 60)).padStart(2, '0');
    const ss = String(ruche.secsLeft % 60).padStart(2, '0');
    const chapters = getChapters();

    let bodyHtml = '';
    if (ruche.phase === 'setup') {
      bodyHtml = `
        <div style="font-size:0.9rem; font-weight:700; color:#334155;">
          Toute la classe joue <strong>ensemble contre le chrono</strong> pour remplir les <strong>10 alvéoles de miel</strong> de la Ruche de Paul Hermann !
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; font-weight:800; font-size:0.88rem;">
          <span>⏱️ Chrono collectif :</span>
          <button type="button" class="btn ${ruche.durationSec === 180 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px;" onclick="rucheSetDur(180)">3 minutes (Express)</button>
          <button type="button" class="btn ${ruche.durationSec === 300 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px;" onclick="rucheSetDur(300)">5 minutes (Standard)</button>
        </div>
        <div>
          <div style="font-size:0.82rem; font-weight:900; margin-bottom:6px;">📚 Thèmes (${ruche.selectedChIds.length ? ruche.selectedChIds.length + '/3 chapitres' : '🔀 Mix automatique sur tout le programme 4e'}) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:6px; max-height:210px; overflow-y:auto; padding:4px;">
            ${chapters.map(ch => {
              const on = ruche.selectedChIds.includes(ch.id);
              return `<button type="button" onclick="rucheToggleCh('${ch.id}')" style="text-align:left; padding:6px 9px; border-radius:9px; border:1.5px solid ${on ? '#d97706' : '#cbd5e1'}; background:${on ? '#fef3c7' : '#f8fafc'}; color:#0f172a; font-weight:800; font-size:0.78rem; cursor:pointer; font-family:inherit;">${on ? '🐝' : '⬜'} ${esc(ch.tag)} — ${esc(ch.title)}</button>`;
            }).join('')}
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="background:#d97706; border-color:#d97706; padding:10px 22px; font-size:0.96rem;" onclick="startRucheGame()">🐝 Lancer le Défi Coopératif !</button>
        </div>`;
    } else if (ruche.phase === 'play') {
      const pctTime = Math.round((ruche.secsLeft / Math.max(1, ruche.durationSec)) * 100);
      const urgent = ruche.secsLeft <= 25;
      bodyHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <span style="background:#fef3c7; border:1.8px solid #f59e0b; color:#92400e; padding:5px 14px; border-radius:999px; font-weight:900; font-size:0.95rem;">🍯 Alvéoles remplies : ${ruche.filled} / ${ruche.goal}</span>
          <span style="font-family:monospace; font-size:1.5rem; font-weight:900; padding:4px 16px; border-radius:12px; background:${urgent ? '#dc2626' : '#0f172a'}; color:#ffffff;">⏱️ ${mm}:${ss}</span>
        </div>
        <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
          <div style="height:100%; width:${pctTime}%; background:${urgent ? '#dc2626' : 'linear-gradient(90deg,#f59e0b,#16a34a)'}; transition:width 0.9s linear;"></div>
        </div>
        <div style="display:grid; grid-template-columns:minmax(250px, 0.95fr) 1.35fr; gap:16px; align-items:center;">
          <div style="background:#fffbeb; border:1.8px solid #fcd34d; border-radius:16px; padding:12px;">
            ${buildHiveSvg(ruche.filled, ruche.goal)}
          </div>
          <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:18px; display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="flash-cat-pill">${esc(ruche.curQ.cat)}</span>
              <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('rucheQText'), this)">🔊 Lire</button>
            </div>
            <div id="rucheQText" style="font-size:clamp(1.2rem, 2.5vw, 1.65rem); font-weight:900; color:#0f172a; line-height:1.4; text-align:center; padding:8px 0;">
              ${ruche.curQ.question}
            </div>
            ${ruche.ansShown ? `
              <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:11px; padding:10px 14px; text-align:center;">
                <div style="font-size:1.25rem; font-weight:900; color:#14532d;">✅ ${ruche.curQ.answer}</div>
                ${ruche.curQ.detail ? `<div style="font-size:0.82rem; color:#166534; font-weight:700; margin-top:3px;">${ruche.curQ.detail}</div>` : ''}
              </div>` : ''}
            <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
              ${!ruche.ansShown ? `<button type="button" class="btn btn-secondary" onclick="rucheToggleAns()">👀 Afficher la réponse</button>` : ''}
              <button type="button" class="btn btn-success" style="padding:9px 18px; font-size:0.95rem;" onclick="rucheValidateCell()">🍯 Alvéole validée ! (+1)</button>
              <button type="button" class="btn btn-secondary" onclick="rucheSkipQuestion()">⏭️ Passer</button>
            </div>
          </div>
        </div>`;
    } else {
      const won = ruche.phase === 'win';
      const used = ruche.durationSec - ruche.secsLeft;
      const uMin = Math.floor(used / 60), uSec = used % 60;
      bodyHtml = `
        <div style="background:${won ? 'linear-gradient(135deg,#fefce8,#dcfce7)' : '#fff7ed'}; border:2px solid ${won ? '#16a34a' : '#f59e0b'}; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.6rem;">${won ? '🐝🏆🍯' : '🐝⏱️'}</div>
          <div style="font-size:1.35rem; font-weight:900; color:${won ? '#14532d' : '#9a3412'};">
            ${won ? `BRAVO LA CLASSE ! Ruche remplie (${ruche.goal}/${ruche.goal}) en ${uMin} min ${String(uSec).padStart(2, '0')} s !` : `Temps écoulé ! La classe a rempli ${ruche.filled} / ${ruche.goal} alvéoles !`}
          </div>
          ${buildHiveSvg(ruche.filled, ruche.goal)}
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:6px;">
            <button type="button" class="btn btn-primary" style="background:#d97706; border-color:#d97706;" onclick="startRucheGame()">🔄 Rejouer ensemble</button>
            <button type="button" class="btn btn-secondary" onclick="openRucheModal()">⚙️ Changer les thèmes</button>
          </div>
        </div>`;
    }

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:920px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#92400e;">🐝 Défi Coopératif — La Ruche de Paul Hermann</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeRucheModal()">✕ Fermer</button>
        </div>
        ${bodyHtml}
      </div>`;
  }

  /* ========================================================================
   * 2A. 📐 MANIPULATEUR « PYTHAGORE PAR LES AIRES » (a² + b² = c²)
   * ======================================================================== */
  const pyth = { a: 3, b: 4 };

  function renderPythTab() {
    const a = pyth.a, b = pyth.b;
    const a2 = a * a, b2 = b * b, c2 = a2 + b2;
    const c = Math.sqrt(c2);
    const isExact = Math.abs(c - Math.round(c)) < 1e-6;
    const cStr = isExact ? String(Math.round(c)) : c.toFixed(2).replace('.', ',');

    // Coordonnées géométriques + viewBox dynamique qui englobe toujours exactement les 3 carrés sans jamais couper
    const scale = 24;
    const A = { x: 0, y: 0 };
    const B = { x: 0, y: -a * scale };
    const C = { x: b * scale, y: 0 };

    // Carré sur [AB] (à gauche)
    const sqA = `M ${A.x},${A.y} L ${B.x},${B.y} L ${B.x - a * scale},${B.y} L ${A.x - a * scale},${A.y} Z`;
    // Carré sur [AC] (en bas)
    const sqB = `M ${A.x},${A.y} L ${C.x},${C.y} L ${C.x},${C.y + b * scale} L ${A.x},${A.y + b * scale} Z`;
    // Carré sur l'hypoténuse [BC] (vers l'extérieur haut-droite)
    const dx = C.x - B.x, dy = C.y - B.y;
    const nx = dy, ny = -dx;
    const D = { x: C.x + nx, y: C.y + ny };
    const E = { x: B.x + nx, y: B.y + ny };
    const sqC = `M ${B.x},${B.y} L ${C.x},${C.y} L ${D.x},${D.y} L ${E.x},${E.y} Z`;

    const allX = [A.x, B.x, C.x, B.x - a * scale, A.x - a * scale, D.x, E.x];
    const allY = [A.y, B.y, C.y, C.y + b * scale, A.y + b * scale, D.y, E.y];
    const pad = 22;
    const minX = Math.min(...allX) - pad;
    const maxX = Math.max(...allX) + pad;
    const minY = Math.min(...allY) - pad;
    const maxY = Math.max(...allY) + pad;
    const vbW = maxX - minX;
    const vbH = maxY - minY;
    const fSize = Math.max(13, Math.min(20, Math.round(vbW / 24)));

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:16px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.88rem;">
          <label style="color:#1d4ed8;">🔵 Côté a = <strong>${a}</strong> <input type="range" min="2" max="8" step="1" value="${a}" oninput="mPythSet('a', this.value)"></label>
          <label style="color:#15803d;">🟢 Côté b = <strong>${b}</strong> <input type="range" min="2" max="8" step="1" value="${b}" oninput="mPythSet('b', this.value)"></label>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mPythPreset(3,4)">Triplet 3-4-5</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mPythPreset(6,8)">Triplet 6-8-10</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mPythPreset(7,4)">7 et 4</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:8px;">
          <svg viewBox="${minX.toFixed(1)} ${minY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}" style="width:100%; max-height:330px; height:auto; display:block;">
            <path d="${sqA}" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.5"/>
            <text x="${(A.x - (a * scale) / 2).toFixed(1)}" y="${(A.y - (a * scale) / 2 + fSize * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fSize}" font-weight="900" fill="#1e3a8a">a² = ${a2}</text>

            <path d="${sqB}" fill="#bbf7d0" stroke="#16a34a" stroke-width="2.5"/>
            <text x="${(A.x + (b * scale) / 2).toFixed(1)}" y="${(A.y + (b * scale) / 2 + fSize * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fSize}" font-weight="900" fill="#14532d">b² = ${b2}</text>

            <path d="${sqC}" fill="#fde68a" stroke="#d97706" stroke-width="2.5"/>
            <text x="${((B.x + C.x + D.x + E.x) / 4).toFixed(1)}" y="${((B.y + C.y + D.y + E.y) / 4 + fSize * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fSize + 1}" font-weight="900" fill="#92400e">c² = ${c2}</text>

            <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>
            <rect x="${A.x}" y="${A.y - 14}" width="14" height="14" fill="none" stroke="#dc2626" stroke-width="2.2"/>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:14px; padding:14px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Égalité des Aires (Pythagore)</div>
            <div style="font-size:1.25rem; font-weight:900; font-family:monospace; color:#0f172a; margin-top:6px;">
              <span style="color:#2563eb;">${a}²</span> + <span style="color:#16a34a;">${b}²</span> = <span style="color:#d97706;">${c2}</span>
            </div>
            <div style="font-size:1rem; font-weight:800; color:#334155; margin-top:4px;">${a2} + ${b2} = ${c2}</div>
          </div>
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:14px; padding:14px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#15803d; text-transform:uppercase;">Longueur de l’hypoténuse c</div>
            <div style="font-size:1.35rem; font-weight:900; font-family:monospace; color:#14532d; margin-top:4px;">
              c = √${c2} ${isExact ? '=' : '≈'} ${cStr}
            </div>
            ${isExact ? `<div style="font-size:0.8rem; font-weight:900; color:#15803d; margin-top:4px;">⭐ Triplet pythagoricien exact (${a} ; ${b} ; ${cStr}) !</div>` : ''}
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2B. 📐 MANIPULATEUR « THALÈS DYNAMIQUE » (CURSEUR k + 3 QUOTIENTS ÉGAUX)
   * ======================================================================== */
  const thal = { k: 0.5, mode: 'emboite' }; // emboite | papillon

  function renderThalesTab() {
    const k = thal.k;
    const AB = 8, AC = 10, BC = 6;
    const AM = +(AB * k).toFixed(2);
    const AN = +(AC * k).toFixed(2);
    const MN = +(BC * k).toFixed(2);
    const fmt = (n) => String(n).replace('.', ',');

    let svgBody = '';
    if (thal.mode === 'emboite') {
      const A = { x: 240, y: 26 }, B = { x: 75, y: 215 }, C = { x: 405, y: 215 };
      const M = { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k };
      const N = { x: A.x + (C.x - A.x) * k, y: A.y + (C.y - A.y) * k };
      svgBody = `
        <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
        <polygon points="${A.x},${A.y} ${M.x},${M.y} ${N.x},${N.y}" fill="rgba(59,130,246,0.18)" stroke="none"/>
        <line x1="${M.x - 16}" y1="${M.y}" x2="${N.x + 16}" y2="${N.y}" stroke="#2563eb" stroke-width="3.2"/>
        <line x1="${B.x - 16}" y1="${B.y}" x2="${C.x + 16}" y2="${C.y}" stroke="#16a34a" stroke-width="3.2"/>
        <circle cx="${A.x}" cy="${A.y}" r="4.5" fill="#0f172a"/><text x="${A.x}" y="${A.y - 9}" text-anchor="middle" font-weight="900" font-size="14">A</text>
        <circle cx="${B.x}" cy="${B.y}" r="4.5" fill="#16a34a"/><text x="${B.x - 14}" y="${B.y + 18}" font-weight="900" font-size="14" fill="#15803d">B</text>
        <circle cx="${C.x}" cy="${C.y}" r="4.5" fill="#16a34a"/><text x="${C.x + 6}" y="${C.y + 18}" font-weight="900" font-size="14" fill="#15803d">C</text>
        <circle cx="${M.x}" cy="${M.y}" r="5" fill="#2563eb"/><text x="${M.x - 22}" y="${M.y + 4}" font-weight="900" font-size="14" fill="#1d4ed8">M</text>
        <circle cx="${N.x}" cy="${N.y}" r="5" fill="#2563eb"/><text x="${N.x + 12}" y="${N.y + 4}" font-weight="900" font-size="14" fill="#1d4ed8">N</text>`;
    } else {
      const A = { x: 240, y: 120 }, B = { x: 110, y: 218 }, C = { x: 370, y: 218 };
      const M = { x: A.x - (B.x - A.x) * k, y: A.y - (B.y - A.y) * k };
      const N = { x: A.x - (C.x - A.x) * k, y: A.y - (C.y - A.y) * k };
      svgBody = `
        <line x1="${B.x}" y1="${B.y}" x2="${M.x}" y2="${M.y}" stroke="#1e293b" stroke-width="2.4"/>
        <line x1="${C.x}" y1="${C.y}" x2="${N.x}" y2="${N.y}" stroke="#1e293b" stroke-width="2.4"/>
        <polygon points="${A.x},${A.y} ${M.x},${M.y} ${N.x},${N.y}" fill="rgba(59,130,246,0.18)"/>
        <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}" fill="rgba(22,163,74,0.12)"/>
        <line x1="${M.x + 14}" y1="${M.y}" x2="${N.x - 14}" y2="${N.y}" stroke="#2563eb" stroke-width="3.2"/>
        <line x1="${B.x - 14}" y1="${B.y}" x2="${C.x + 14}" y2="${C.y}" stroke="#16a34a" stroke-width="3.2"/>
        <circle cx="${A.x}" cy="${A.y}" r="4.5" fill="#0f172a"/><text x="${A.x + 12}" y="${A.y + 5}" font-weight="900" font-size="14">A</text>
        <circle cx="${B.x}" cy="${B.y}" r="4.5" fill="#16a34a"/><text x="${B.x - 16}" y="${B.y + 16}" font-weight="900" font-size="14" fill="#15803d">B</text>
        <circle cx="${C.x}" cy="${C.y}" r="4.5" fill="#16a34a"/><text x="${C.x + 8}" y="${C.y + 16}" font-weight="900" font-size="14" fill="#15803d">C</text>
        <circle cx="${M.x}" cy="${M.y}" r="5" fill="#2563eb"/><text x="${M.x + 10}" y="${M.y - 6}" font-weight="900" font-size="14" fill="#1d4ed8">M</text>
        <circle cx="${N.x}" cy="${N.y}" r="5" fill="#2563eb"/><text x="${N.x - 22}" y="${N.y - 6}" font-weight="900" font-size="14" fill="#1d4ed8">N</text>`;
    }

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <label style="font-weight:900; font-size:0.9rem; color:#1e3a8a;">
          🎚️ Rapport de Thalès k = <strong>${fmt(k)}</strong>
          <input type="range" min="0.25" max="0.90" step="0.05" value="${k}" style="width:180px; vertical-align:middle; margin-left:8px;" oninput="mThalSetK(this.value)">
        </label>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn ${thal.mode === 'emboite' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mThalMode('emboite')">🔺 Emboîté</button>
          <button type="button" class="btn ${thal.mode === 'papillon' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mThalMode('papillon')">🦋 Papillon</button>
        </div>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:10px;">
        <svg viewBox="0 0 480 245" style="width:100%; max-width:520px; height:auto; display:block; margin:0 auto;">${svgBody}</svg>
      </div>

      <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #2563eb; border-radius:14px; padding:12px 16px; text-align:center;">
        <div style="font-size:0.78rem; font-weight:900; color:#1e3a8a; margin-bottom:5px;">Comme (MN) ∥ (BC), les 3 rapports sont toujours égaux à k :</div>
        <div style="font-size:1.15rem; font-weight:900; font-family:monospace; color:#0f172a;">
          AM/AB = ${fmt(AM)}/${AB} &nbsp;=&nbsp; AN/AC = ${fmt(AN)}/${AC} &nbsp;=&nbsp; MN/BC = ${fmt(MN)}/${BC} &nbsp;=&nbsp; <span style="color:#15803d; font-size:1.3rem;">${fmt(k)}</span>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🃏 GÉNÉRATEUR « DOMINOS & CARTES FLASH À DÉCOUPER » (PDF A4 — 12 PIÈCES)
   * ======================================================================== */
  const domState = { chId: 'all', format: 'dominos' }; // dominos | cards

  function openDominosPdfModal() {
    let ov = document.getElementById('dominosPdfOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'dominosPdfOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:367; background:rgba(15,23,42,0.75); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeDominosPdfModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDominosPdfModal();
  }

  function closeDominosPdfModal() {
    const ov = document.getElementById('dominosPdfOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderDominosPdfModal() {
    const ov = document.getElementById('dominosPdfOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:680px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">🃏 Générateur « Dominos &amp; Cartes Flash à Découper » (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDominosPdfModal()">✕ Fermer</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; font-size:0.88rem; font-weight:800;">
          <label>📚 Chapitre source :
            <select class="hub-select" style="width:100%; margin-top:4px;" onchange="domSetOpt('ch', this.value)">
              <option value="all" ${domState.chId === 'all' ? 'selected' : ''}>🔀 Mix Révisions 4e (tous les chapitres)</option>
              ${chapters.map(ch => `<option value="${esc(ch.id)}" ${domState.chId === ch.id ? 'selected' : ''}>${esc(ch.tag)} — ${esc(ch.title)}</option>`).join('')}
            </select>
          </label>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:4px;">
            <button type="button" class="btn ${domState.format === 'dominos' ? 'btn-primary' : 'btn-secondary'}" onclick="domSetOpt('fmt','dominos')">🃏 12 Dominos en boucle fermée</button>
            <button type="button" class="btn ${domState.format === 'cards' ? 'btn-primary' : 'btn-secondary'}" onclick="domSetOpt('fmt','cards')">📇 12 Cartes Flash (Q / R)</button>
          </div>
        </div>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:10px; padding:10px 12px;">
          💡 Chaque planche génère <strong>12 pièces prêtes à découper</strong> (trait pointillé ✂️) + la <strong>clé de correction en page 2</strong> pour tes ateliers en îlots (éditable avant impression, sans <code>about:blank</code>).
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printDominosPdf()">🖨️ Générer la Planche A4 (PDF)</button>
        </div>
      </div>`;
  }

  function printDominosPdf() {
    const chapters = getChapters();
    const pool = domState.chId === 'all' ? chapters : chapters.filter(c => c.id === domState.chId);
    const gens = [];
    pool.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) ch.flashGenerators.forEach(fn => gens.push(fn));
    });
    const pairs = [];
    const seen = new Set();
    let guard = 0;
    while (pairs.length < 12 && guard < 120 && gens.length) {
      guard++;
      const fn = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = fn();
        if (it && it.question && it.answer) {
          const qTxt = stripHtml(it.question);
          const aTxt = stripHtml(it.answer);
          if (qTxt.length <= 125 && !seen.has(qTxt)) {
            seen.add(qTxt);
            pairs.push({ q: it.question, a: String(it.answer), qTxt, aTxt });
          }
        }
      } catch (e) {}
    }
    if (pairs.length < 4) return;
    const chLabel = domState.chId === 'all' ? 'Mix Programme 4e' : (pool[0] ? `${pool[0].tag} — ${pool[0].title}` : '4e');

    let sheetHtml = '';
    if (domState.format === 'dominos') {
      // Boucle fermée : domino i porte [Réponse de (i-1) | Question de i]
      const dominos = pairs.map((p, i) => ({
        left: pairs[(i - 1 + pairs.length) % pairs.length].a,
        right: p.q,
        num: i + 1
      }));
      // Mélanger l'ordre d'impression pour que les élèves ne les découpent pas déjà dans l'ordre !
      const shuffled = dominos.slice().sort(() => Math.random() - 0.5);
      sheetHtml = `
        <h1 style="margin:0 0 4px 0; font-size:13pt; color:#1e3a8a;">🃏 Dominos Mathématiques à Découper (Boucle fermée • ${esc(chLabel)})</h1>
        <p style="margin:0 0 10px 0; font-size:8.6pt; color:#475569;">✂️ Découpe les ${shuffled.length} dominos sur les pointillés puis assemble la boucle en reliant chaque question à sa réponse.</p>
        <div class="dom-grid">
          ${shuffled.map(d => `
            <div class="dom-tile">
              <div class="dom-left"><div class="dom-lbl">RÉPONSE</div>${d.left}</div>
              <div class="dom-right"><div class="dom-lbl">QUESTION</div>${d.right}</div>
            </div>`).join('')}
        </div>`;
    } else {
      sheetHtml = `
        <h1 style="margin:0 0 4px 0; font-size:13pt; color:#1e3a8a;">📇 Cartes Flash Question / Réponse à Découper (${esc(chLabel)})</h1>
        <p style="margin:0 0 10px 0; font-size:8.6pt; color:#475569;">✂️ Découpe chaque bande horizontale puis plie-la au milieu pour obtenir ${pairs.length} cartes recto-verso.</p>
        <div class="dom-grid">
          ${pairs.map((p, i) => `
            <div class="dom-tile">
              <div class="dom-right"><div class="dom-lbl">❓ CARTE ${i + 1}</div>${p.q}</div>
              <div class="dom-left"><div class="dom-lbl">✅ RÉPONSE</div>${p.a}</div>
            </div>`).join('')}
        </div>`;
    }

    const corrHtml = `
      <div class="page-break">
        <h2 style="margin:0 0 8px 0; color:#1e3a8a;">✅ Clé de correction (ordre de la boucle — ${esc(chLabel)})</h2>
        <ol style="font-size:9.2pt; line-height:1.55;">
          ${pairs.map(p => `<li>${esc(p.qTxt)} &nbsp;→&nbsp; <strong>${esc(p.aTxt)}</strong></li>`).join('')}
        </ol>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Dominos & Cartes Flash — ${esc(chLabel)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm; font-size: 9pt; }
        .dom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
        .dom-tile { display: grid; grid-template-columns: 0.78fr 1.22fr; border: 1.6px dashed #334155; border-radius: 8px; overflow: hidden; min-height: 76px; page-break-inside: avoid; }
        .dom-left { background: #ecfdf5; border-right: 2px solid #0f172a; padding: 6px 8px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; font-weight: 900; color: #14532d; }
        .dom-right { background: #ffffff; padding: 6px 8px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; font-weight: 700; }
        .dom-lbl { font-size: 6.5pt; font-weight: 900; color: #64748b; letter-spacing: 0.4px; margin-bottom: 3px; }
        .flash-mini-table { width: auto; border-collapse: collapse; margin: 3px auto; font-size: 8pt; }
        .flash-mini-table td { border: 1.2px solid #334155; padding: 2px 7px; text-align: center; }
        .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.05; font-weight: 700; }
        .frac .num { border-bottom: 1.3px solid #0f172a; padding: 0 2px; }
        .page-break { page-break-before: always; }
      </style></head><body>${sheetHtml}${corrHtml}</body></html>`;

    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 4. ▶️ BANDEAU ULTRA-COMPACT « REPRENDRE MA SÉANCE » (HUB index.html)
   * ======================================================================== */
  const LAST_CH_KEY = 'ph_maths4e_last_chapter_v1';

  function saveLastChapter(chId) {
    if (!chId) return;
    try { localStorage.setItem(LAST_CH_KEY, JSON.stringify({ chId, at: Date.now() })); } catch (e) {}
  }

  function renderHubQuickStrip() {
    const host = document.getElementById('hubQuickStripV164');
    if (!host) return;
    const chapters = getChapters();
    let lastCh = null;
    try {
      const saved = JSON.parse(localStorage.getItem(LAST_CH_KEY) || 'null');
      if (saved && saved.chId) lastCh = chapters.find(c => c.id === saved.chId) || null;
    } catch (e) {}

    // Leader actuel de la Coupe des Îlots pour la classe active
    let leaderTxt = '';
    try {
      const clsId = (typeof appState !== 'undefined' && appState && appState.activeClassId) ? appState.activeClassId : '4eA';
      const cupAll = JSON.parse(localStorage.getItem('ph_maths4e_cup_islands_v1') || '{}') || {};
      const cData = cupAll[clsId];
      if (cData && Array.isArray(cData.teams) && cData.teams.length) {
        const sorted = cData.teams.slice().sort((a, b) => (b.pts || 0) - (a.pts || 0));
        if (sorted[0] && sorted[0].pts > 0) {
          leaderTxt = `🏆 Leader Îlots : ${sorted[0].name} (${sorted[0].pts} pts)`;
        }
      }
    } catch (e) {}

    if (!lastCh && !leaderTxt) {
      host.style.display = 'none';
      return;
    }

    host.style.display = 'flex';
    host.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        ${lastCh ? `
          <span style="font-size:0.82rem; font-weight:800; color:var(--text-secondary);">▶️ Dernière séance :</span>
          <strong style="font-size:0.86rem; color:var(--text-main);">${esc(lastCh.tag)} — ${esc(lastCh.title)}</strong>
          <button type="button" class="btn btn-primary" style="padding:4px 11px; font-size:0.78rem;" onclick="openChapter('${esc(lastCh.id)}')">Reprendre</button>` : ''}
      </div>
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        ${leaderTxt ? `<button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem; background:#fef3c7; border-color:#f59e0b; color:#92400e; font-weight:900;" onclick="window.openCupIslandsModal && window.openCupIslandsModal()">${esc(leaderTxt)}</button>` : ''}
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="openRucheModal()">🐝 La Ruche (Coop)</button>
      </div>`;
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES & HOOKS
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'pythagore', label: '📐 Pythagore (Aires)', render: renderPythTab });
    window.registerManipTab({ id: 'thales',    label: '📐 Thalès (Curseur)',  render: renderThalesTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_ruche', cat: '🐝 Coop',  icon: '🐝', label: 'Défi Coopératif : La Ruche de Paul Hermann (10 alvéoles)', kw: 'ruche cooperatif abeille miel paul hermann classe chrono', run: openRucheModal });
    window.registerCmdTool({ id: 'tool_pyth',  cat: '🧱 Manip', icon: '📐', label: 'Pythagore par les Aires (Carrés dynamiques a²+b²=c²)', kw: 'pythagore aires carres dynamique curseur', run: () => window.openManipLab && window.openManipLab('pythagore') });
    window.registerCmdTool({ id: 'tool_thal',  cat: '🧱 Manip', icon: '📐', label: 'Thalès Dynamique (Curseur k • Emboîté & Papillon)', kw: 'thales dynamique curseur parallele papillon', run: () => window.openManipLab && window.openManipLab('thales') });
    window.registerCmdTool({ id: 'pdf_dom',    cat: '🖨️ PDF',   icon: '🃏', label: 'Dominos & Cartes Flash à Découper (PDF A4 — 12 pièces)', kw: 'dominos cartes flash decouper ilots pdf a4', run: openDominosPdfModal });
  }

  function initV164() {
    // Wrap openChapter pour mémoriser la dernière séance
    if (typeof window.openChapter === 'function' && !window.openChapter.__v164Wrapped) {
      const origOpen = window.openChapter;
      const wrapped = function (chId) {
        saveLastChapter(chId);
        return origOpen.apply(this, arguments);
      };
      wrapped.__v164Wrapped = true;
      window.openChapter = wrapped;
    }
    // Wrap renderHub pour rafraîchir le bandeau compact
    if (typeof window.renderHub === 'function' && !window.renderHub.__v164Wrapped) {
      const origRenderHub = window.renderHub;
      const wrappedHub = function () {
        const res = origRenderHub.apply(this, arguments);
        renderHubQuickStrip();
        return res;
      };
      wrappedHub.__v164Wrapped = true;
      window.renderHub = wrappedHub;
    }
    renderHubQuickStrip();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeRucheModal();
      closeDominosPdfModal();
    }
  });

  // Expose minimal clean API
  window.openRucheModal = openRucheModal;
  window.closeRucheModal = closeRucheModal;
  window.startRucheGame = startRucheGame;
  window.rucheValidateCell = rucheValidateCell;
  window.rucheSkipQuestion = rucheSkipQuestion;
  window.rucheSetDur = (s) => { ruche.durationSec = s; renderRucheUI(); };
  window.rucheToggleAns = () => { ruche.ansShown = !ruche.ansShown; renderRucheUI(); };
  window.rucheToggleCh = (id) => {
    const i = ruche.selectedChIds.indexOf(id);
    if (i !== -1) ruche.selectedChIds.splice(i, 1);
    else { if (ruche.selectedChIds.length >= 3) ruche.selectedChIds.shift(); ruche.selectedChIds.push(id); }
    renderRucheUI();
  };

  window.mPythSet = (k, v) => { pyth[k] = Math.max(2, Math.min(8, parseInt(v, 10) || 3)); refreshManip(); };
  window.mPythPreset = (a, b) => { pyth.a = a; pyth.b = b; refreshManip(); };
  window.mThalSetK = (v) => { thal.k = Math.max(0.25, Math.min(0.9, parseFloat(v) || 0.5)); refreshManip(); };
  window.mThalMode = (m) => { thal.mode = m; refreshManip(); };

  window.openDominosPdfModal = openDominosPdfModal;
  window.closeDominosPdfModal = closeDominosPdfModal;
  window.domSetOpt = (k, v) => { if (k === 'ch') domState.chId = v; else domState.format = v; renderDominosPdfModal(); };
  window.printDominosPdf = printDominosPdf;
  window.renderHubQuickStrip = renderHubQuickStrip;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV164, 140));
  } else {
    setTimeout(initV164, 140);
  }
})();;
/* --- END js/v164_modules.js --- */

/* --- BEGIN js/v165_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v165 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 📐 Manipulateurs : Cosinus Dynamique (Ch. 11) & Machine à Fonctions (Ch. 16)
 *   2. 🗣️ Rituel Débat « Qui a raison ? » (15 situations 4e — TBI)
 *   3. 🔐 Générateur « Mini-Enquête / Escape Paper » (PDF A4 — Code 4 chiffres)
 *   4. 📱 Projection « QR Code Express » de la séance (TBI — 100 % hors-ligne)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const getExList = () => (typeof EXERCICEURS !== 'undefined' && Array.isArray(EXERCICEURS)) ? EXERCICEURS : [];
  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1A. 📐 MANIPULATEUR « COSINUS DYNAMIQUE » (CH. 11)
   * ======================================================================== */
  const cosSt = { angle: 35, hyp: 10 };

  function renderCosTab() {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    const deg = cosSt.angle;
    const hyp = cosSt.hyp;
    const rad = (deg * Math.PI) / 180;
    const cosVal = Math.cos(rad);
    const adj = hyp * cosVal;
    const opp = hyp * Math.sin(rad);
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

    // Coordonnées SVG proportionnelles à hyp (5..12 cm) sans jamais dépasser le cadre
    const scale = 18;
    const A = { x: 75, y: 228 };
    const B = { x: A.x + adj * scale, y: A.y };
    const C = { x: B.x, y: B.y - opp * scale };
    const arcR = Math.min(36, Math.max(20, adj * scale * 0.45));
    const ax = A.x + arcR * Math.cos(rad);
    const ay = A.y - arcR * Math.sin(rad);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:16px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.88rem;">
          <label style="color:#7c3aed;">📐 Angle Â = <strong>${deg}°</strong> <input type="range" min="15" max="75" step="1" value="${deg}" oninput="mCosAngSet('a',this.value)"></label>
          <label style="color:#ea580c;">🟠 Hypoténuse AC = <strong>${hyp} cm</strong> <input type="range" min="5" max="12" step="1" value="${hyp}" oninput="mCosAngSet('h',this.value)"></label>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCosAngSet('a',60)">60° (cos = 0,5)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCosAngSet('a',45)">45°</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCosAngSet('a',30)">30°</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:8px;">
          <svg viewBox="0 0 430 265" style="width:100%; height:auto; display:block;">
            <polygon points="${A.x},${A.y} ${B.x.toFixed(1)},${B.y} ${C.x.toFixed(1)},${C.y.toFixed(1)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
            <path d="M ${(A.x + arcR).toFixed(1)},${A.y} A ${arcR.toFixed(1)},${arcR.toFixed(1)} 0 0,0 ${ax.toFixed(1)},${ay.toFixed(1)}" fill="none" stroke="#7c3aed" stroke-width="3"/>
            <text x="${(A.x + arcR + 9).toFixed(1)}" y="${(A.y - 8).toFixed(1)}" font-size="13" font-weight="900" fill="#6d28d9">${deg}°</text>
            <rect x="${(B.x - 13).toFixed(1)}" y="${B.y - 13}" width="13" height="13" fill="none" stroke="#dc2626" stroke-width="2.2"/>
            <line x1="${A.x}" y1="${A.y}" x2="${B.x.toFixed(1)}" y2="${B.y}" stroke="#2563eb" stroke-width="4.5"/>
            <line x1="${A.x}" y1="${A.y}" x2="${C.x.toFixed(1)}" y2="${C.y.toFixed(1)}" stroke="#ea580c" stroke-width="4.5"/>
            <line x1="${B.x.toFixed(1)}" y1="${B.y}" x2="${C.x.toFixed(1)}" y2="${C.y.toFixed(1)}" stroke="#64748b" stroke-width="2.5" stroke-dasharray="5,4"/>
            <text x="${A.x - 18}" y="${A.y + 6}" font-size="15" font-weight="900" fill="#0f172a">A</text>
            <text x="${(B.x + 8).toFixed(1)}" y="${B.y + 6}" font-size="15" font-weight="900" fill="#0f172a">B</text>
            <text x="${(C.x + 8).toFixed(1)}" y="${(C.y + 4).toFixed(1)}" font-size="15" font-weight="900" fill="#0f172a">C</text>
            <text x="${((A.x + B.x) / 2).toFixed(1)}" y="${A.y + 24}" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">Adjacent AB ≈ ${fmt(adj)} cm</text>
            <text x="${Math.max(95, (A.x + C.x) / 2 - 14).toFixed(1)}" y="${((A.y + C.y) / 2 - 10).toFixed(1)}" text-anchor="end" font-size="12.5" font-weight="900" fill="#c2410c">Hyp. AC = ${hyp} cm</text>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:14px; padding:13px; text-align:center;">
            <div style="font-size:0.75rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Formule du Cosinus</div>
            <div style="font-size:1.05rem; font-weight:900; margin-top:6px;">
              cos(${deg}°) = ${mkF('AB', 'AC')} ≈ ${mkF(fmt(adj), hyp)}
            </div>
            <div style="font-size:1.35rem; font-weight:900; color:#1e1b4b; font-family:monospace; margin-top:6px;">
              cos(${deg}°) ≈ ${fmt(cosVal, 3)}
            </div>
          </div>
          <div style="background:#f0fdf4; border:1.8px solid #16a34a; border-radius:14px; padding:12px; font-size:0.84rem; font-weight:800; color:#14532d; line-height:1.48;">
            💡 <strong>À retenir :</strong> même quand on change la taille du triangle (AC = ${hyp} cm), le rapport <strong>cos(${deg}°)</strong> reste identique !<br>
            Pour trouver AB : <code>AB = ${hyp} × cos(${deg}°) ≈ ${fmt(adj)} cm</code>.
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 1B. 📈 MANIPULATEUR « MACHINE À FONCTIONS & GRAPHIQUE » (CH. 16)
   * ======================================================================== */
  const FUNCS_4E = [
    { id: 'f1', label: 'f(x) = 2x + 1',   steps: (x) => `2 × (${x}) + 1 = ${2 * x} + 1 = ${2 * x + 1}`, fn: (x) => 2 * x + 1 },
    { id: 'f2', label: 'f(x) = −x + 3',   steps: (x) => `−(${x}) + 3 = ${-x + 3}`, fn: (x) => -x + 3 },
    { id: 'f3', label: 'f(x) = 0,5x − 1', steps: (x) => `0,5 × (${x}) − 1 = ${0.5 * x - 1}`, fn: (x) => 0.5 * x - 1 },
    { id: 'f4', label: 'f(x) = x² − 2',   steps: (x) => `(${x})² − 2 = ${x * x} − 2 = ${x * x - 2}`, fn: (x) => x * x - 2 }
  ];
  const fnSt = { fnId: 'f1', xIn: 2, pts: [{ x: 0, y: 1 }, { x: 2, y: 5 }] };

  function renderFuncTab() {
    const fObj = FUNCS_4E.find(f => f.id === fnSt.fnId) || FUNCS_4E[0];
    const yCur = fObj.fn(fnSt.xIn);
    const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

    // Repère SVG [-5, 5] x [-5, 7]
    const W = 360, H = 260;
    const mapX = (x) => 180 + x * 30;
    const mapY = (y) => 165 - y * 20;

    let grid = '';
    for (let gx = -5; gx <= 5; gx++) {
      const px = mapX(gx);
      grid += `<line x1="${px}" y1="15" x2="${px}" y2="${H - 15}" stroke="${gx === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gx === 0 ? 2 : 1}"/>`;
      if (gx !== 0) grid += `<text x="${px}" y="${mapY(0) + 13}" text-anchor="middle" font-size="9" font-weight="800" fill="#64748b">${gx}</text>`;
    }
    for (let gy = -4; gy <= 7; gy++) {
      const py = mapY(gy);
      grid += `<line x1="20" y1="${py}" x2="${W - 20}" y2="${py}" stroke="${gy === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gy === 0 ? 2 : 1}"/>`;
      if (gy !== 0 && gy % 2 === 0) grid += `<text x="${mapX(0) - 8}" y="${py + 3}" text-anchor="end" font-size="9" font-weight="800" fill="#64748b">${gy}</text>`;
    }

    // Courbe complète en pointillé doux
    const curvePts = [];
    for (let cx = -4.5; cx <= 4.5; cx += 0.25) {
      const cy = fObj.fn(cx);
      if (cy >= -4.5 && cy <= 7.5) curvePts.push(`${mapX(cx).toFixed(1)},${mapY(cy).toFixed(1)}`);
    }

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${FUNCS_4E.map(f => `<button type="button" class="btn ${fnSt.fnId === f.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.8rem;" onclick="mFnSelect('${f.id}')">${esc(f.label)}</button>`).join('')}
        </div>
        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mFnClear()">🗑️ Vider les points</button>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1.15fr; gap:14px; align-items:start;">
        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:14px; padding:14px;">
            <div style="font-size:0.76rem; font-weight:900; color:#4338ca; text-transform:uppercase; margin-bottom:6px;">⚙️ Boîte à calculs : ${esc(fObj.label)}</div>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <strong style="font-size:0.9rem;">Antécédent x =</strong>
              <input type="number" min="-4" max="4" step="1" value="${fnSt.xIn}" style="width:66px; padding:5px 8px; border:2px solid #4f46e5; border-radius:8px; font-weight:900;" oninput="mFnSetX(this.value)">
              <button type="button" class="btn btn-success" style="padding:6px 12px;" onclick="mFnCompute()">▶️ Calculer &amp; Placer</button>
            </div>
            <div style="margin-top:10px; background:#ffffff; border:1.5px solid #c7d2fe; border-radius:10px; padding:9px 11px; font-family:monospace; font-size:0.94rem; font-weight:900; color:#1e1b4b;">
              f(${fmt(fnSt.xIn)}) = ${esc(fObj.steps(fnSt.xIn).replace(/\./g, ','))}
            </div>
            <div style="margin-top:6px; font-size:0.82rem; font-weight:800; color:#15803d;">
              👉 L’image de <strong>${fmt(fnSt.xIn)}</strong> est <strong>${fmt(yCur)}</strong> → point <strong>(${fmt(fnSt.xIn)} ; ${fmt(yCur)})</strong>
            </div>
          </div>

          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px; overflow-x:auto;">
            <div style="font-size:0.76rem; font-weight:900; color:#475569; margin-bottom:5px;">📊 Tableau de valeurs placées</div>
            <table style="width:100%; border-collapse:collapse; text-align:center; font-size:0.84rem; font-weight:800;">
              <tr><th style="border:1.4px solid #cbd5e1; background:#eef2ff; padding:4px;">x</th>${fnSt.pts.map(p => `<td style="border:1.4px solid #cbd5e1; padding:4px;">${fmt(p.x)}</td>`).join('')}</tr>
              <tr><th style="border:1.4px solid #cbd5e1; background:#dcfce7; padding:4px;">f(x)</th>${fnSt.pts.map(p => `<td style="border:1.4px solid #cbd5e1; padding:4px; color:#15803d;">${fmt(p.y)}</td>`).join('')}</tr>
            </table>
          </div>
        </div>

        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
            ${grid}
            ${curvePts.length > 1 ? `<polyline points="${curvePts.join(' ')}" fill="none" stroke="#93c5fd" stroke-width="2.4" stroke-dasharray="5,4"/>` : ''}
            ${fnSt.pts.map(p => {
              const px = mapX(p.x), py = mapY(p.y);
              if (py < 8 || py > H - 8) return '';
              return `<circle cx="${px}" cy="${py}" r="5.5" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
                <text x="${px + 8}" y="${py - 6}" font-size="10" font-weight="900" fill="#991b1b">(${fmt(p.x)};${fmt(p.y)})</text>`;
            }).join('')}
          </svg>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🗣️ RITUEL DÉBAT « QUI A RAISON ? » (15 SITUATIONS 4e — TBI)
   * ======================================================================== */
  const DEBATE_BANK_4E = [
    { theme: '± Relatifs', prompt: 'Combien vaut (−3)² ?',
      claims: [
        { name: 'Maya', text: '« Ça fait −9 parce qu’il y a un signe moins devant ! »' },
        { name: 'Léo', text: '« Ça fait +9 parce que (−3) × (−3) = +9. »' },
        { name: 'Inès', text: '« Ça fait −6 parce qu’on fait −3 × 2. »' }
      ], ok: 1, why: 'Léo a raison ! Les parenthèses incluent le signe « − » : (−3)² = (−3) × (−3) = +9. Attention : sans parenthèses, −3² = −9.' },
    { theme: '🍰 Fractions', prompt: 'Combien vaut 1/2 + 1/3 ?',
      claims: [
        { name: 'Enzo', text: '« Facile : 1+1 = 2 et 2+3 = 5, donc 2/5 ! »' },
        { name: 'Chloé', text: '« Je mets sur 6 : 3/6 + 2/6 = 5/6. »' },
        { name: 'Noa', text: '« Ça fait 1/5. »' }
      ], ok: 1, why: 'Chloé a raison ! On ne peut jamais additionner les dénominateurs. En mettant sur 6, on trouve 3/6 + 2/6 = 5/6.' },
    { theme: '📐 Pythagore', prompt: 'Un triangle a des côtés de 5 cm, 6 cm et 8 cm. Est-il rectangle ?',
      claims: [
        { name: 'Lucas', text: '« Oui, car 5 + 6 > 8 donc le triangle existe. »' },
        { name: 'Maëlys', text: '« Non : 8² = 64 alors que 5² + 6² = 25 + 36 = 61 ≠ 64. »' },
        { name: 'Ethan', text: '« Oui, car 8 − 6 = 2. »' }
      ], ok: 1, why: 'Maëlys a raison ! L’inégalité triangulaire prouve qu’il existe, mais pour être rectangle il faut que le carré du plus grand côté soit égal à la somme des carrés des deux autres (64 ≠ 61).' },
    { theme: '🔤 Calcul littéral', prompt: 'Quelle est la forme réduite de 3x + 5x ?',
      claims: [
        { name: 'Yasmine', text: '« 8x² parce qu’il y a deux x ! »' },
        { name: 'Théo', text: '« 8x, comme 3 mangues + 5 mangues = 8 mangues. »' },
        { name: 'Sarah', text: '« On ne peut pas réduire, ça reste 3x + 5x. »' }
      ], ok: 1, why: 'Théo a raison ! En addition, on ne touche pas à l’exposant : 3x + 5x = 8x. C’est la multiplication 3x × 5x qui donne 15x².' },
    { theme: '🏷️ Pourcentages', prompt: 'Un jeu vidéo baisse de 20 % puis encore de 10 %. Quelle est la baisse totale ?',
      claims: [
        { name: 'Nathan', text: '« 20 % + 10 % = 30 % de réduction en tout ! »' },
        { name: 'Lina', text: '« 28 %, car 0,80 × 0,90 = 0,72 (soit 1 − 0,72 = 28 %). »' },
        { name: 'Kylian', text: '« 15 %, la moyenne des deux. »' }
      ], ok: 1, why: 'Lina a raison ! La deuxième remise de 10 % s’applique sur un prix déjà réduit, pas sur le prix de départ. 0,80 × 0,90 = 0,72 → baisse globale de 28 %.' },
    { theme: '⚖️ Équations', prompt: 'Quelle est la solution de l’équation 4x = 2 ?',
      claims: [
        { name: 'Camille', text: '« x = 2 car 4 ÷ 2 = 2. »' },
        { name: 'Hugo', text: '« x = 0,5 car x = 2 ÷ 4 = 1/2. »' },
        { name: 'Jade', text: '« x = −2 car 2 − 4 = −2. »' }
      ], ok: 1, why: 'Hugo a raison ! On divise les deux membres par le coefficient devant x (ici 4) : x = 2/4 = 0,5. Vérification : 4 × 0,5 = 2.' },
    { theme: '🔟 Puissances', prompt: 'Combien vaut 10³ × 10² ?',
      claims: [
        { name: 'Tom', text: '« 10⁶ car 3 × 2 = 6. »' },
        { name: 'Léa', text: '« 10⁵ car on additionne les exposants : 3 + 2 = 5. »' },
        { name: 'Rayan', text: '« 100⁵ car 10 × 10 = 100. »' }
      ], ok: 1, why: 'Léa a raison ! 10³ × 10² = (10×10×10) × (10×10) = 10⁵ (5 facteurs égaux à 10).' },
    { theme: '⏱️ Durées', prompt: 'Combien font 1 h 45 min en heures décimales ?',
      claims: [
        { name: 'Nolan', text: '« 1,45 h, il suffit de mettre une virgule. »' },
        { name: 'Zoé', text: '« 1,75 h, car 45 min c’est trois quarts d’heure (45 ÷ 60 = 0,75). »' },
        { name: 'Sami', text: '« 1,50 h. »' }
      ], ok: 1, why: 'Zoé a raison ! Une heure compte 60 minutes (et non 100) : 45 ÷ 60 = 0,75, donc 1 h 45 min = 1,75 h.' },
    { theme: '🎲 Probabilités', prompt: 'On a fait 4 fois « Pile » de suite avec une pièce équilibrée. Au 5e lancer…',
      claims: [
        { name: 'Manon', text: '« Face a beaucoup plus de chances de tomber pour compenser ! »' },
        { name: 'Adam', text: '« Pile et Face ont toujours exactement 1 chance sur 2 chacun. »' },
        { name: 'Eva', text: '« Pile est en série, il va forcément retomber. »' }
      ], ok: 1, why: 'Adam a raison ! Une pièce n’a pas de mémoire : les lancers sont indépendants, donc la probabilité reste 1/2 (50 %).' },
    { theme: '📐 Cosinus', prompt: 'Peut-on trouver cos(Â) = 1,2 dans un triangle rectangle ?',
      claims: [
        { name: 'Paul', text: '« Oui si le triangle est très grand ! »' },
        { name: 'Clara', text: '« Jamais ! Le cosinus d’un angle aigu est toujours compris entre 0 et 1. »' },
        { name: 'Max', text: '« Oui si l’angle dépasse 60°. »' }
      ], ok: 1, why: 'Clara a raison ! cos(Â) = Adjacent ÷ Hypoténuse. Comme l’hypoténuse est le plus grand côté, le quotient est toujours strictement inférieur à 1.' },
    { theme: '🧊 Volumes', prompt: 'On double toutes les dimensions d’un cube. Son volume est multiplié par…',
      claims: [
        { name: 'Sacha', text: '« Par 2, c’est proportionnel ! »' },
        { name: 'Lou', text: '« Par 4, car 2² = 4. »' },
        { name: 'Malo', text: '« Par 8, car 2 × 2 × 2 = 2³ = 8. »' }
      ], ok: 2, why: 'Malo a raison ! Quand on multiplie les longueurs par k = 2, les aires sont multipliées par k² = 4 et les volumes par k³ = 8.' },
    { theme: '📊 Statistiques', prompt: 'Quelle est la médiane de la série : 12 ; 4 ; 19 ; 8 ; 15 ?',
      claims: [
        { name: 'Nino', text: '« C’est 19 parce qu’il est au milieu de la liste ! »' },
        { name: 'Alicia', text: '« Il faut d’abord ranger dans l’ordre : 4 ; 8 ; 12 ; 15 ; 19 → la médiane est 12. »' },
        { name: 'Gabin', text: '« C’est 11,6, la moyenne. »' }
      ], ok: 1, why: 'Alicia a raison ! Pour trouver une médiane, il est OBLIGATOIRE de classer les valeurs dans l’ordre croissant avant de prendre la valeur centrale.' },
    { theme: '🔤 Distributivité', prompt: 'Développe 5(x − 3).',
      claims: [
        { name: 'Mila', text: '« 5x − 3. »' },
        { name: 'Liam', text: '« 5x − 15, car on multiplie 5 par x ET 5 par −3. »' },
        { name: 'Tiago', text: '« 5x + 15. »' }
      ], ok: 1, why: 'Liam a raison ! La distributivité s’applique sur TOUS les termes dans la parenthèse : 5 × x − 5 × 3 = 5x − 15.' },
    { theme: '🔐 Arithmétique', prompt: 'Le nombre 1 est-il un nombre premier ?',
      claims: [
        { name: 'Romane', text: '« Oui, il n’est divisible que par 1 et lui-même ! »' },
        { name: 'Timéo', text: '« Non, car un nombre premier doit avoir EXACTEMENT DEUX diviseurs distincts (1 n’en a qu’un). »' },
        { name: 'Elena', text: '« Oui, comme 2 et 3. »' }
      ], ok: 1, why: 'Timéo a raison ! Par définition, un nombre premier possède exactement 2 diviseurs distincts (1 et lui-même). Le plus petit nombre premier est 2.' },
    { theme: '📐 Thalès', prompt: 'Pour utiliser le théorème de Thalès, quelle condition est indispensable ?',
      claims: [
        { name: 'Léon', text: '« Il faut absolument un angle droit. »' },
        { name: 'Ambre', text: '« Il faut deux droites PARALLÈLES coupées par deux droites sécantes. »' },
        { name: 'Ilan', text: '« Il faut que le triangle soit isocèle. »' }
      ], ok: 1, why: 'Ambre a raison ! L’angle droit sert pour Pythagore et le Cosinus ; pour Thalès, la condition clé est le parallélisme de deux droites.' }
  ];

  const fmtMath = (s) => {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    let out = esc(s);
    // Fractions composées entre parenthèses ex: (1+1)/(2+3) ou (2 + 3 + 5)/7
    out = out.replace(/\(([^()]+)\)\/\(([^()]+)\)/g, (_, a, b) => mkF(a, b));
    out = out.replace(/\(([^()]+)\)\/(\d+)/g, (_, a, b) => mkF(a, b));
    // Rapports géométriques de Thalès (AM/AB, AN/AC, MN/BC, etc.)
    out = out.replace(/\b([A-Z]{2})\/([A-Z]{2})\b/g, (_, a, b) => mkF(a, b));
    // Fractions numériques collées (1/2, 5/6, 10/7, 1/100...) sans toucher aux scores '16 / 20' ni 'km/h'
    out = out.replace(/(?<![\w/])(\d+)\/(\d+)(?![\w/])/g, (_, a, b) => mkF(a, b));
    return out;
  };

  const debSt = { idx: 0, revealed: false, theme: 'all' };

  function getFilteredDebateList() {
    if (debSt.theme === 'all') return DEBATE_BANK_4E;
    const f = DEBATE_BANK_4E.filter(x => x.theme === debSt.theme);
    return f.length ? f : DEBATE_BANK_4E;
  }

  function openDebateModal() {
    debSt.revealed = false;
    let ov = document.getElementById('debateQuiRaisonOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'debateQuiRaisonOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:369; background:rgba(15,23,42,0.8); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeDebateModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDebateModal();
  }

  function closeDebateModal() {
    const ov = document.getElementById('debateQuiRaisonOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderDebateModal() {
    const ov = document.getElementById('debateQuiRaisonOverlay');
    if (!ov || ov.style.display === 'none') return;
    const list = getFilteredDebateList();
    if (debSt.idx >= list.length) debSt.idx = 0;
    const item = list[debSt.idx];
    const themes = [...new Set(DEBATE_BANK_4E.map(x => x.theme))];
    const colors = ['#2563eb', '#d97706', '#7c3aed'];
    const letters = ['A', 'B', 'C'];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:920px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">🗣️ Rituel Débat « Qui a raison ? » (${debSt.idx + 1} / ${list.length})</strong>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <select class="hub-select" style="font-size:0.78rem; padding:4px 8px;" onchange="debSetTheme(this.value)">
              <option value="all" ${debSt.theme === 'all' ? 'selected' : ''}>🔀 Tous les thèmes (${DEBATE_BANK_4E.length})</option>
              ${themes.map(t => `<option value="${esc(t)}" ${debSt.theme === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="debNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="debNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="debRand()">🎲 Aléatoire</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDebateModal()">✕</button>
          </div>
        </div>

        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:14px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <div style="font-size:0.78rem; font-weight:900; color:#fde047; text-transform:uppercase;">${esc(item.theme)} • Votez à l’ardoise (A, B ou C) et préparez votre argument !</div>
            <div id="debatePromptTxt" style="font-size:clamp(1.2rem, 2.4vw, 1.55rem); font-weight:900; margin-top:4px; line-height:1.45;">${fmtMath(item.prompt)}</div>
          </div>
          <button type="button" class="btn btn-ghost" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('debatePromptTxt'), this)">🔊 Lire</button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:12px;">
          ${item.claims.map((c, i) => {
            const isWin = debSt.revealed && i === item.ok;
            const isLose = debSt.revealed && i !== item.ok;
            return `
              <div style="background:${isWin ? '#f0fdf4' : '#f8fafc'}; border:2.5px solid ${isWin ? '#16a34a' : (isLose ? '#cbd5e1' : colors[i])}; opacity:${isLose ? '0.62' : '1'}; border-radius:15px; padding:15px; display:flex; flex-direction:column; gap:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span style="background:${isWin ? '#16a34a' : colors[i]}; color:#ffffff; font-weight:900; padding:3px 11px; border-radius:999px; font-size:0.84rem;">${letters[i]} • ${esc(c.name)}</span>
                  ${isWin ? '<span style="font-size:1.25rem;">✅</span>' : (isLose ? '<span style="font-size:1.1rem;">❌</span>' : '')}
                </div>
                <div style="font-size:1.02rem; font-weight:800; color:#0f172a; line-height:1.5;">${fmtMath(c.text)}</div>
              </div>`;
          }).join('')}
        </div>

        ${debSt.revealed ? `
          <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:13px; padding:12px 16px; color:#14532d; font-weight:800; font-size:0.96rem; line-height:1.55;">
            💡 <strong>Verdict &amp; Argumentation :</strong> ${fmtMath(item.why)}
          </div>` : ''}

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.82rem; color:#64748b; font-weight:700;">Astuce TBI : laisse 2 min d’échange par binôme avant de révéler.</span>
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="debToggleReveal()">
            ${debSt.revealed ? '🙈 Masquer le verdict' : '👀 Révéler qui a raison'}
          </button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🔐 GÉNÉRATEUR « MINI-ENQUÊTE / ESCAPE PAPER » (PDF A4 — CODE 4 CHIFFRES)
   * ======================================================================== */
  const escPaper = { chId: 'all', scenario: 'ruche' };
  const ESCAPE_SCENARIOS = {
    ruche:   { title: '🐝 Le Coffre de la Ruche de Paul Hermann', intro: 'Un code à 4 chiffres protège la recette secrète du miel de Paul Hermann. Résous les 4 énigmes pour ouvrir le cadenas !' },
    phare:   { title: '⚓ Le Phare du Port de Saint-Pierre',       intro: 'La lanterne du port de Saint-Pierre s’est éteinte ! Trouve les 4 chiffres du code de secours pour la rallumer avant la nuit.' },
    vanille: { title: '🌿 La Réserve de Vanille Bourbon',          intro: 'Les bottes de vanille Bourbon ont été mises sous clé par erreur. Déchiffre les 4 énigmes mathématiques pour récupérer le code.' }
  };

  function extractDigitFromAnswer(ansStr) {
    const clean = stripHtml(ansStr);
    const nums = clean.match(/\d+/g);
    if (!nums || !nums.length) return { digit: 5, rule: 'Prends le chiffre 5.' };
    const firstNum = nums[0];
    const lastDigit = parseInt(firstNum[firstNum.length - 1], 10);
    return {
      digit: lastDigit,
      rule: firstNum.length === 1
        ? 'Ce chiffre est directement le chiffre du code.'
        : 'Garde le chiffre des UNITÉS de la partie entière (ou du numérateur) pour le code.'
    };
  }

  function openEscapePaperModal() {
    let ov = document.getElementById('escapePaperOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'escapePaperOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:370; background:rgba(15,23,42,0.76); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeEscapePaperModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderEscapePaperModal();
  }

  function closeEscapePaperModal() {
    const ov = document.getElementById('escapePaperOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderEscapePaperModal() {
    const ov = document.getElementById('escapePaperOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:680px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">🔐 Générateur « Mini-Enquête / Escape Paper » (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeEscapePaperModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre des 4 énigmes :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="escPaperSet('ch', this.value)">
            <option value="all" ${escPaper.chId === 'all' ? 'selected' : ''}>🔀 Mix Programme 4e (4 thèmes variés)</option>
            ${chapters.map(ch => `<option value="${esc(ch.id)}" ${escPaper.chId === ch.id ? 'selected' : ''}>${esc(ch.tag)} — ${esc(ch.title)}</option>`).join('')}
          </select>
        </label>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <span style="font-size:0.86rem; font-weight:800;">🏝️ Scénario (Saint-Pierre / Paul Hermann) :</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${Object.entries(ESCAPE_SCENARIOS).map(([k, s]) => `
              <button type="button" class="btn ${escPaper.scenario === k ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="escPaperSet('sc','${k}')">${esc(s.title)}</button>`).join('')}
          </div>
        </div>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:10px; padding:10px 12px;">
          💡 Génère une <strong>fiche élève A4 (page 1)</strong> avec 4 énigmes + cadenas à 4 cases à compléter, et une <strong>feuille de route professeur (page 2)</strong> avec le code secret et les 4 corrigés.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printEscapePaperPdf()">🖨️ Générer l’Escape Paper (PDF)</button>
        </div>
      </div>`;
  }

  function printEscapePaperPdf() {
    const chapters = getChapters();
    const pool = escPaper.chId === 'all' ? chapters : chapters.filter(c => c.id === escPaper.chId);
    const gens = [];
    pool.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, fn }));
    });
    const enigmas = [];
    const seen = new Set();
    let guard = 0;
    while (enigmas.length < 4 && guard < 80 && gens.length) {
      guard++;
      const g = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = g.fn();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt) && /\d/.test(stripHtml(it.answer))) {
            seen.add(qt);
            const ex = extractDigitFromAnswer(it.answer);
            enigmas.push({ cat: it.category || g.chTitle, q: it.question, a: String(it.answer), detail: it.detail || '', digit: ex.digit, rule: ex.rule });
          }
        }
      } catch (e) {}
    }
    if (enigmas.length < 4) return;
    const sc = ESCAPE_SCENARIOS[escPaper.scenario] || ESCAPE_SCENARIOS.ruche;
    const code4 = enigmas.map(e => e.digit).join(' ');

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(sc.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 11mm; font-size: 9.8pt; line-height: 1.45; }
        .banner { background: linear-gradient(135deg,#0f172a,#1e3a8a); color:#fff; border-radius:12px; padding:13px 16px; margin-bottom:12px; }
        .enigma { border:1.8px solid #cbd5e1; border-left:5px solid #2563eb; border-radius:10px; padding:10px 13px; margin-bottom:10px; page-break-inside:avoid; }
        .lock-box { background:#fefce8; border:2px dashed #ca8a04; border-radius:12px; padding:12px; text-align:center; margin-top:12px; }
        .lock-digits { display:flex; justify-content:center; gap:14px; margin-top:8px; }
        .lock-cell { width:44px; height:48px; border:2.5px solid #0f172a; border-radius:9px; background:#fff; display:flex; align-items:center; justify-content:center; font-size:14pt; font-weight:900; color:#cbd5e1; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="banner">
        <div style="font-size:14pt; font-weight:900;">🔐 MINI-ENQUÊTE 4<sup>e</sup> — ${esc(sc.title)}</div>
        <div style="font-size:9pt; color:#e2e8f0; margin-top:4px;">${esc(sc.intro)}</div>
      </div>
      <div style="margin-bottom:10px; font-weight:800;">👥 Équipe / Prénoms : ___________________________________________ &nbsp;&nbsp; 🏫 Classe : 4<sup>e</sup> ___</div>
      ${enigmas.map((e, i) => `
        <div class="enigma">
          <div style="font-weight:900; color:#1e3a8a; margin-bottom:4px;">🔎 Énigme n° ${i + 1} — ${esc(e.cat)} (donne le Chiffre ${i + 1})</div>
          <div style="font-size:10.2pt; font-weight:700; margin-bottom:6px;">${e.q}</div>
          <div style="font-size:8.6pt; color:#475569;"><em>💡 Indice code : ${esc(e.rule)}</em></div>
          <div style="margin-top:8px; border-top:1px dotted #94a3b8; padding-top:5px; color:#64748b;">Réponse &amp; calcul : _________________________________________________ &nbsp;→&nbsp; <strong>Chiffre ${i + 1} : [ ___ ]</strong></div>
        </div>`).join('')}
      <div class="lock-box">
        <strong style="font-size:11pt; color:#854d0e;">🔐 CODE FINAL DU CADENAS À VÉRIFIER AUPRÈS DU PROFESSEUR :</strong>
        <div class="lock-digits"><div class="lock-cell">1</div><div class="lock-cell">2</div><div class="lock-cell">3</div><div class="lock-cell">4</div></div>
      </div>

      <div class="page-break">
        <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">✅ Feuille de Route Professeur — ${esc(sc.title)}</h2>
        <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:10px; padding:12px; font-size:13pt; font-weight:900; color:#14532d; text-align:center; margin-bottom:14px;">
          🔓 CODE SECRET DU CADENAS : &nbsp; ${esc(code4)}
        </div>
        ${enigmas.map((e, i) => `
          <div style="border:1.4px solid #cbd5e1; border-radius:9px; padding:9px 12px; margin-bottom:8px;">
            <strong>Énigme ${i + 1} (Chiffre = ${e.digit}) :</strong> ${esc(stripHtml(e.q))}<br>
            <span style="color:#15803d; font-weight:900;">Réponse : ${e.a}</span> ${e.detail ? ` — <em>${esc(stripHtml(e.detail))}</em>` : ''}
          </div>`).join('')}
      </div>
      </body></html>`;

    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 4. 📱 PROJECTION « QR CODE EXPRESS » DE LA SÉANCE (TBI — 100 % HORS-LIGNE)
   * ======================================================================== */
  const qrSt = { chId: '', target: 'ex' }; // ex | method | obj | portal

  function getBaseAppUrl() {
    const href = window.location.href.split('#')[0].split('?')[0];
    return href.replace(/[^/]*$/, '');
  }

  function buildQrTargetInfo() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === qrSt.chId) || chapters[0] || { id: 'pythagore', tag: 'Ch. 2', title: 'Pythagore' };
    const base = getBaseAppUrl();
    const ex = getExList().find(e => Array.isArray(e.chapterIds) && e.chapterIds.includes(ch.id)) || null;

    if (qrSt.target === 'ex' && ex) {
      return { title: `🎮 Exerciseur : ${ex.title}`, sub: `${ch.tag} — ${ch.title}`, url: base + ex.file };
    }
    if (qrSt.target === 'method') {
      return { title: `📖 Fiche Méthode : ${ch.tag} — ${ch.title}`, sub: 'Lecture audio DYS & exemples guidés', url: `${base}eleves.html?tab=methodes&ch=${encodeURIComponent(ch.id)}` };
    }
    if (qrSt.target === 'obj') {
      return { title: `🎯 Mes Objectifs : ${ch.tag} — ${ch.title}`, sub: 'Auto-évaluation par compétence', url: `${base}eleves.html?tab=objectifs&ch=${encodeURIComponent(ch.id)}` };
    }
    return { title: '⛵ Portail Élèves — Parcours Cap Saint-Pierre', sub: 'Accès complet aux 19 chapitres 4e', url: `${base}eleves.html` };
  }

  function openQrExpressModal(chId) {
    const chapters = getChapters();
    const fallbackCh = (typeof activeChapterId !== 'undefined' && activeChapterId)
      ? activeChapterId
      : (chapters[0] ? chapters[0].id : 'pythagore');
    qrSt.chId = chId || fallbackCh;
    let ov = document.getElementById('qrExpressOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'qrExpressOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:371; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeQrExpressModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderQrExpressModal();
  }

  function closeQrExpressModal() {
    const ov = document.getElementById('qrExpressOverlay');
    if (ov) ov.style.display = 'none';
  }

  function copyQrExpressUrl() {
    const info = buildQrTargetInfo();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(info.url).catch(() => {});
    const b = document.getElementById('btnCopyQrExpUrl');
    if (b) { b.textContent = '✓ Lien copié !'; setTimeout(() => { b.textContent = '📋 Copier le lien (Pronote)'; }, 1800); }
  }

  function renderQrExpressModal() {
    const ov = document.getElementById('qrExpressOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    const info = buildQrTargetInfo();
    const qrSvg = (typeof window.generateQrSvg === 'function')
      ? window.generateQrSvg(info.url, 280)
      : '<div style="padding:30px; color:#dc2626; font-weight:900;">Module QR indisponible</div>';

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:640px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📱 Projection QR Code Express (TBI / Classe Mobile)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeQrExpressModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <select class="hub-select" style="flex:1; min-width:220px;" onchange="qrExpSet('ch', this.value)">
            ${chapters.map(ch => `<option value="${esc(ch.id)}" ${qrSt.chId === ch.id ? 'selected' : ''}>${esc(ch.tag)} — ${esc(ch.title)}</option>`).join('')}
          </select>
        </div>

        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${qrSt.target === 'ex' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="qrExpSet('t','ex')">🎮 Exerciseur</button>
          <button type="button" class="btn ${qrSt.target === 'method' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="qrExpSet('t','method')">📖 Fiche Méthode</button>
          <button type="button" class="btn ${qrSt.target === 'obj' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="qrExpSet('t','obj')">🎯 Mes Objectifs</button>
          <button type="button" class="btn ${qrSt.target === 'portal' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="qrExpSet('t','portal')">⛵ Portail Élèves</button>
        </div>

        <div style="background:linear-gradient(135deg,#f8fafc,#eef2ff); border:2px solid #cbd5e1; border-radius:16px; padding:18px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:1.08rem; font-weight:900; color:#1e3a8a;">${esc(info.title)}</div>
          <div style="font-size:0.84rem; font-weight:700; color:#475569;">${esc(info.sub)}</div>
          <div style="background:#ffffff; padding:12px; border-radius:14px; border:2px solid #0f172a; box-shadow:0 8px 24px rgba(15,23,42,0.12);">${qrSvg}</div>
          <div style="font-family:monospace; font-size:0.74rem; color:#475569; word-break:break-all; max-width:100%;">${esc(info.url)}</div>
          <button type="button" id="btnCopyQrExpUrl" class="btn btn-primary" onclick="copyQrExpressUrl()">📋 Copier le lien (Pronote)</button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZERO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'cosinus',   label: '📐 Cosinus (Angle)', render: renderCosTab });
    window.registerManipTab({ id: 'fonctions', label: '📈 Fonctions',       render: renderFuncTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_cos',    cat: '🧱 Manip',  icon: '📐', label: 'Cosinus Dynamique (Curseur angle 15°→75°)', kw: 'cosinus angle adjacent hypotenuse triangle rectangle', run: () => window.openManipLab && window.openManipLab('cosinus') });
    window.registerCmdTool({ id: 'tool_func',   cat: '🧱 Manip',  icon: '📈', label: 'Machine à Fonctions & Graphique (Ch. 16)', kw: 'fonction image antecedent graphique repere boite calculs', run: () => window.openManipLab && window.openManipLab('fonctions') });
    window.registerCmdTool({ id: 'tool_debate', cat: '🗣️ Rituel', icon: '🗣️', label: 'Rituel Débat « Qui a raison ? » (15 situations 4e)', kw: 'debat qui a raison oral argumenter ardoise 3 eleves', run: openDebateModal });
    window.registerCmdTool({ id: 'pdf_escape',  cat: '🖨️ PDF',    icon: '🔐', label: 'Mini-Enquête / Escape Paper A4 (4 énigmes + Cadenas)', kw: 'escape paper enquete cadenas 4 chiffres pdf ilots', run: openEscapePaperModal });
    window.registerCmdTool({ id: 'tool_qrexp',  cat: '📱 TBI',    icon: '📱', label: 'Projection QR Code Express de la séance (Hors-ligne)', kw: 'qr code projeter tablette mobile lien pronote', run: () => openQrExpressModal() });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDebateModal();
      closeEscapePaperModal();
      closeQrExpressModal();
    }
  });

  // Expose minimal clean API
  window.mCosAngSet = (k, v) => { if (k === 'a') cosSt.angle = Math.max(15, Math.min(75, parseInt(v, 10) || 35)); else cosSt.hyp = Math.max(5, Math.min(12, parseInt(v, 10) || 10)); refreshManip(); };
  window.mFnSelect = (id) => {
    fnSt.fnId = id;
    const fObj = FUNCS_4E.find(f => f.id === id) || FUNCS_4E[0];
    fnSt.pts = [{ x: 0, y: fObj.fn(0) }, { x: fnSt.xIn, y: fObj.fn(fnSt.xIn) }];
    refreshManip();
  };
  window.mFnSetX = (v) => { fnSt.xIn = Math.max(-4, Math.min(4, parseInt(v, 10) || 0)); };
  window.mFnCompute = () => {
    const fObj = FUNCS_4E.find(f => f.id === fnSt.fnId) || FUNCS_4E[0];
    const y = fObj.fn(fnSt.xIn);
    if (!fnSt.pts.some(p => p.x === fnSt.xIn)) {
      fnSt.pts.push({ x: fnSt.xIn, y });
      fnSt.pts.sort((a, b) => a.x - b.x);
    }
    refreshManip();
  };
  window.mFnClear = () => { fnSt.pts = []; refreshManip(); };

  window.openDebateModal = openDebateModal;
  window.closeDebateModal = closeDebateModal;
  window.debSetTheme = (t) => { debSt.theme = t; debSt.idx = 0; debSt.revealed = false; renderDebateModal(); };
  window.debNav = (d) => { const n = getFilteredDebateList().length; debSt.idx = (debSt.idx + d + n) % n; debSt.revealed = false; renderDebateModal(); };
  window.debRand = () => { const n = getFilteredDebateList().length; debSt.idx = Math.floor(Math.random() * n); debSt.revealed = false; renderDebateModal(); };
  window.debToggleReveal = () => { debSt.revealed = !debSt.revealed; renderDebateModal(); };

  window.openEscapePaperModal = openEscapePaperModal;
  window.closeEscapePaperModal = closeEscapePaperModal;
  window.escPaperSet = (k, v) => { if (k === 'ch') escPaper.chId = v; else escPaper.scenario = v; renderEscapePaperModal(); };
  window.printEscapePaperPdf = printEscapePaperPdf;

  window.openQrExpressModal = openQrExpressModal;
  window.closeQrExpressModal = closeQrExpressModal;
  window.qrExpSet = (k, v) => { if (k === 'ch') qrSt.chId = v; else qrSt.target = v; renderQrExpressModal(); };
  window.copyQrExpressUrl = copyQrExpressUrl;
})();;
/* --- END js/v165_modules.js --- */

/* --- BEGIN js/v166_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v166 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 📐 Manipulateurs : Transformations (Ch. 12) & Moyenne vs Médiane (Ch. 8)
 *   2. 🧭 Bilan Diagnostic Express (6 Q -> 2 escales prioritaires, eleves.html)
 *   3. 🎟️ Ticket de Sortie (Exit Ticket — TBI & PDF 4/page A4)
 *   4. 📋 Générateur « Fiche Différenciée 3 Parcours » (PDF A4)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const getExList = () => (typeof EXERCICEURS !== 'undefined' && Array.isArray(EXERCICEURS)) ? EXERCICEURS : [];
  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  function normAns(raw) {
    return stripHtml(raw)
      .toLowerCase().replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*')
      .replace(/²/g, '^2').replace(/\s+/g, '').replace(/^(x=|y=|réponse:|reponse:)/, '').trim();
  }

  function matchAns(uRaw, eRaw) {
    const u = normAns(uRaw), e = normAns(eRaw);
    if (!u || !e) return false;
    if (u === e) return true;
    const un = parseFloat(u.replace(/[^0-9.\-]/g, ''));
    const en = parseFloat(e.replace(/[^0-9.\-]/g, ''));
    if (!isNaN(un) && !isNaN(en) && Math.abs(un - en) < 0.015 && /^[0-9.\-+a-z%°€²³\/]+$/.test(u)) return true;
    return false;
  }

  /* ========================================================================
   * 1A. 🌀 MANIPULATEUR « TRANSFORMATIONS » (CH. 12 — TRANSLATION & ROTATION)
   * ======================================================================== */
  const trSt = {
    mode: 'trans', // trans | rot
    dx: 4, dy: 2,
    angle: 90,     // 90 | 180 | 270
    ccw: true      // sens anti-horaire (+) ou horaire (-)
  };

  function renderTransTab() {
    const basePts = [
      { n: 'A', x: -3, y: 1 },
      { n: 'B', x: -1, y: 1 },
      { n: 'C', x: -3, y: 3 }
    ];
    const signedDeg = trSt.ccw ? trSt.angle : -trSt.angle;
    const rad = (signedDeg * Math.PI) / 180;
    const imgPts = basePts.map(p => {
      if (trSt.mode === 'trans') {
        return { n: p.n + "’", x: p.x + trSt.dx, y: p.y + trSt.dy };
      }
      const nx = p.x * Math.cos(rad) - p.y * Math.sin(rad);
      const ny = p.x * Math.sin(rad) + p.y * Math.cos(rad);
      return { n: p.n + "’", x: nx, y: ny };
    });

    const W = 440, H = 290;
    const cx = 220, cy = 145, step = 24;
    const mx = (x) => cx + x * step;
    const my = (y) => cy - y * step;

    let grid = '';
    for (let gx = -8; gx <= 8; gx++) {
      const px = mx(gx);
      grid += `<line x1="${px}" y1="10" x2="${px}" y2="${H - 10}" stroke="${gx === 0 ? '#64748b' : '#e2e8f0'}" stroke-width="${gx === 0 ? 1.8 : 1}"/>`;
    }
    for (let gy = -5; gy <= 5; gy++) {
      const py = my(gy);
      grid += `<line x1="16" y1="${py}" x2="${W - 16}" y2="${py}" stroke="${gy === 0 ? '#64748b' : '#e2e8f0'}" stroke-width="${gy === 0 ? 1.8 : 1}"/>`;
    }

    const basePoly = basePts.map(p => `${mx(p.x).toFixed(1)},${my(p.y).toFixed(1)}`).join(' ');
    const imgPoly = imgPts.map(p => `${mx(p.x).toFixed(1)},${my(p.y).toFixed(1)}`).join(' ');

    let guides = '';
    if (trSt.mode === 'trans') {
      guides = basePts.map((p, i) => {
        const q = imgPts[i];
        return `<line x1="${mx(p.x).toFixed(1)}" y1="${my(p.y).toFixed(1)}" x2="${mx(q.x).toFixed(1)}" y2="${my(q.y).toFixed(1)}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5,4"/>`;
      }).join('');
    } else {
      const rA = Math.hypot(basePts[0].x, basePts[0].y) * step;
      const arcR = 34;
      const ang0 = Math.atan2(-basePts[0].y, basePts[0].x);
      const ang1 = Math.atan2(-imgPts[0].y, imgPts[0].x);
      const sx = cx + arcR * Math.cos(ang0), sy = cy + arcR * Math.sin(ang0);
      const ex = cx + arcR * Math.cos(ang1), ey = cy + arcR * Math.sin(ang1);
      const largeArc = trSt.angle > 180 ? 1 : 0;
      const sweep = trSt.ccw ? 0 : 1; // en SVG (y vers le bas), anti-horaire = sweep 0
      const arcPath = (trSt.angle > 0 && trSt.angle < 360)
        ? `<path d="M ${sx.toFixed(1)},${sy.toFixed(1)} A ${arcR},${arcR} 0 ${largeArc},${sweep} ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="#dc2626" stroke-width="2.8"/>`
        : (trSt.angle === 360 ? `<circle cx="${cx}" cy="${cy}" r="${arcR}" fill="none" stroke="#dc2626" stroke-width="2.6"/>` : '');
      guides = `
        <circle cx="${cx}" cy="${cy}" r="${rA.toFixed(1)}" fill="none" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="5,4"/>
        <line x1="${cx}" y1="${cy}" x2="${mx(basePts[0].x).toFixed(1)}" y2="${my(basePts[0].y).toFixed(1)}" stroke="#f59e0b" stroke-width="2"/>
        <line x1="${cx}" y1="${cy}" x2="${mx(imgPts[0].x).toFixed(1)}" y2="${my(imgPts[0].y).toFixed(1)}" stroke="#16a34a" stroke-width="2"/>
        ${arcPath}
        <circle cx="${cx}" cy="${cy}" r="5" fill="#dc2626"/>
        <text x="${cx + 8}" y="${cy + 15}" font-size="12" font-weight="900" fill="#dc2626">O (centre • ${trSt.angle}°)</text>`;
    }

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${trSt.mode === 'trans' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mTrMode('trans')">➡️ Translation</button>
          <button type="button" class="btn ${trSt.mode === 'rot' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mTrMode('rot')">🔄 Rotation (centre O)</button>
        </div>
        ${trSt.mode === 'trans' ? `
          <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.84rem;">
            <label>↔️ Δx = <strong>${trSt.dx > 0 ? '+' + trSt.dx : trSt.dx}</strong> <input type="range" min="-4" max="6" step="1" value="${trSt.dx}" oninput="mTrSet('dx',this.value)"></label>
            <label>↕️ Δy = <strong>${trSt.dy > 0 ? '+' + trSt.dy : trSt.dy}</strong> <input type="range" min="-4" max="2" step="1" value="${trSt.dy}" oninput="mTrSet('dy',this.value)"></label>
          </div>` : `
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <label style="display:inline-flex; align-items:center; gap:6px; font-weight:900; font-size:0.84rem; color:#4338ca;">
              🔄 Angle : <strong style="min-width:36px;">${trSt.angle}°</strong>
              <input type="range" min="0" max="360" step="5" value="${trSt.angle}" style="width:140px;" oninput="mTrSet('ang',this.value)">
            </label>
            <div style="display:flex; gap:4px; flex-wrap:wrap;">
              ${[0, 45, 90, 180, 270].map(ang => `<button type="button" class="btn ${trSt.angle === ang ? 'btn-primary' : 'btn-secondary'}" style="padding:3px 8px; font-size:0.75rem;" onclick="mTrSet('ang',${ang})">${ang}°</button>`).join('')}
            </div>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="mTrToggleDir()">${trSt.ccw ? '↺ Anti-horaire' : '↻ Horaire'}</button>
          </div>`}
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-width:540px; height:auto; display:block; margin:0 auto;">
          ${grid}
          ${guides}
          <polygon points="${basePoly}" fill="rgba(37,99,235,0.22)" stroke="#2563eb" stroke-width="2.6"/>
          <polygon points="${imgPoly}" fill="rgba(22,163,74,0.24)" stroke="#16a34a" stroke-width="2.6"/>
          ${basePts.map(p => `<circle cx="${mx(p.x).toFixed(1)}" cy="${my(p.y).toFixed(1)}" r="3.5" fill="#1d4ed8"/><text x="${(mx(p.x) - 12).toFixed(1)}" y="${(my(p.y) - 5).toFixed(1)}" font-size="11" font-weight="900" fill="#1e3a8a">${p.n}</text>`).join('')}
          ${imgPts.map(p => `<circle cx="${mx(p.x).toFixed(1)}" cy="${my(p.y).toFixed(1)}" r="3.5" fill="#15803d"/><text x="${(mx(p.x) + 6).toFixed(1)}" y="${(my(p.y) - 5).toFixed(1)}" font-size="11" font-weight="900" fill="#14532d">${p.n}</text>`).join('')}
        </svg>
      </div>

      <div style="background:#eef2ff; border:1.8px solid #6366f1; border-radius:12px; padding:10px 14px; font-size:0.86rem; font-weight:800; color:#1e1b4b; text-align:center;">
        ${trSt.mode === 'trans'
          ? `➡️ <strong>Translation</strong> de vecteur (${trSt.dx > 0 ? '+' + trSt.dx : trSt.dx} carreaux ; ${trSt.dy > 0 ? '+' + trSt.dy : trSt.dy} carreaux) : tous les sommets glissent parallèlement de la même longueur et dans le même sens !`
          : `🔄 <strong>Rotation</strong> de centre O, d’angle <strong>${trSt.angle}°</strong> (${trSt.ccw ? 'sens anti-horaire' : 'sens horaire'}) : les distances au centre (OA = OA’) et les angles sont conservés !`}
      </div>`;
  }

  /* ========================================================================
   * 1B. 📊 MANIPULATEUR « MOYENNE VS MÉDIANE » (CH. 8 STATISTIQUES)
   * ======================================================================== */
  const statSt = { vals: [8, 10, 11, 12, 14], extreme: false };

  function renderStatTab() {
    const arr = statSt.extreme ? [...statSt.vals, 20] : [...statSt.vals];
    const sorted = arr.slice().sort((a, b) => a - b);
    const sum = sorted.reduce((s, v) => s + v, 0);
    const mean = sum / sorted.length;
    const mid = Math.floor(sorted.length / 2);
    const med = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    const range = sorted[sorted.length - 1] - sorted[0];
    const fmt = (n) => (Math.round(n * 100) / 100).toString().replace('.', ',');

    // Axe SVG 0 -> 20
    const W = 520, H = 96, x0 = 26, x1 = 494;
    const mapX = (v) => x0 + (v / 20) * (x1 - x0);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <strong style="font-size:0.88rem; color:#1e3a8a;">📊 Série de notes (sur 20) — Ajuste les curseurs :</strong>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${statSt.extreme ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem; ${statSt.extreme ? 'background:#dc2626; border-color:#dc2626;' : ''}" onclick="mStatToggleExt()">
            ${statSt.extreme ? '💥 Retirer la note extrême (20)' : '💥 Ajouter une note extrême (20)'}
          </button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mStatReset()">↺ Réinitialiser</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(115px, 1fr)); gap:8px;">
        ${statSt.vals.map((v, i) => `
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:8px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#64748b;">Note ${i + 1}</div>
            <div style="font-size:1.15rem; font-weight:900; color:#0f172a;">${v}</div>
            <input type="range" min="0" max="20" step="1" value="${v}" style="width:100%;" oninput="mStatSet(${i}, this.value)">
          </div>`).join('')}
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:10px 12px;">
        <div style="font-size:0.8rem; font-weight:800; color:#475569; margin-bottom:4px;">Série rangée dans l’ordre croissant : <strong>${sorted.join(' ; ')}</strong></div>
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
          <line x1="${x0}" y1="52" x2="${x1}" y2="52" stroke="#334155" stroke-width="2.5"/>
          ${[0, 5, 10, 15, 20].map(t => `<line x1="${mapX(t)}" y1="45" x2="${mapX(t)}" y2="59" stroke="#334155" stroke-width="2"/><text x="${mapX(t)}" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">${t}</text>`).join('')}
          ${sorted.map((v, idx) => `<circle cx="${mapX(v)}" cy="52" r="6" fill="${statSt.extreme && idx === sorted.length - 1 ? '#dc2626' : '#0f172a'}" stroke="#ffffff" stroke-width="1.8"/>`).join('')}
          <!-- Moyenne (triangle bleu au-dessus) -->
          <polygon points="${mapX(mean)},40 ${mapX(mean) - 7},26 ${mapX(mean) + 7},26" fill="#2563eb"/>
          <text x="${mapX(mean)}" y="19" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">Moy. ${fmt(mean)}</text>
          <!-- Médiane (losange vert en dessous) -->
          <polygon points="${mapX(med)},60 ${mapX(med) + 7},68 ${mapX(med)},76 ${mapX(med) - 7},68" fill="#16a34a"/>
          <text x="${mapX(med)}" y="91" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">Méd. ${fmt(med)}</text>
        </svg>
      </div>

      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; text-align:center;">
        <div style="background:#dbeafe; border:1.8px solid #2563eb; border-radius:12px; padding:10px;">
          <div style="font-size:0.74rem; font-weight:900; color:#1d4ed8;">MOYENNE</div>
          <div style="font-size:1.35rem; font-weight:900; color:#1e3a8a;">${fmt(mean)}</div>
        </div>
        <div style="background:#dcfce7; border:1.8px solid #16a34a; border-radius:12px; padding:10px;">
          <div style="font-size:0.74rem; font-weight:900; color:#15803d;">MÉDIANE</div>
          <div style="font-size:1.35rem; font-weight:900; color:#14532d;">${fmt(med)}</div>
        </div>
        <div style="background:#fef3c7; border:1.8px solid #f59e0b; border-radius:12px; padding:10px;">
          <div style="font-size:0.74rem; font-weight:900; color:#92400e;">ÉTENDUE (Max − Min)</div>
          <div style="font-size:1.35rem; font-weight:900; color:#78350f;">${fmt(range)}</div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🧭 « BILAN DIAGNOSTIC EXPRESS » (6 Q -> 2 ESCALES PRIORITAIRES, eleves.html)
   * ======================================================================== */
  const DIAG_PILLARS = [
    { chId: 'nombres-relatifs',          label: '± Relatifs',         fallback: { q: 'Calcule (−6) × (−4)', a: '24' } },
    { chId: 'fractions',                 label: '🍰 Fractions',       fallback: { q: 'Calcule 2/3 + 5/3 (en fraction irréductible ou décimal)', a: '7/3' } },
    { chId: 'calcul-litteral-equations', label: '⚖️ Littéral/Éq.',    fallback: { q: 'Résous 3x + 4 = 19 (donne juste le nombre)', a: '5' } },
    { chId: 'pythagore',                 label: '📐 Pythagore',       fallback: { q: 'Triangle rectangle de côtés 3 cm et 4 cm : longueur de l’hypoténuse (en cm) ?', a: '5' } },
    { chId: 'produit-en-croix',          label: '🛍️ Proportionnalité',fallback: { q: '3 samoussas coûtent 1,50 €. Combien coûtent 6 samoussas (en €) ?', a: '3' } },
    { chId: 'puissances',                label: '🌋 Puissances',      fallback: { q: 'Combien vaut 10² × 10³ ? (écris 10^5 ou 100000)', a: '10^5' } }
  ];

  const diagSt = { questions: [], idx: 0, results: [], ans: '', done: false };

  function openDiagnosticModal() {
    const chapters = getChapters();
    diagSt.questions = DIAG_PILLARS.map(p => {
      const ch = chapters.find(c => c.id === p.chId);
      let picked = null;
      if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
        try {
          const it = ch.flashGenerators[Math.floor(Math.random() * ch.flashGenerators.length)]();
          if (it && it.question && it.answer) picked = { q: it.question, a: String(it.answer), detail: it.detail || '' };
        } catch (e) {}
      }
      if (!picked) picked = { q: p.fallback.q, a: p.fallback.a, detail: '' };
      return { chId: p.chId, chTitle: ch ? `${ch.tag} — ${ch.title}` : p.label, label: p.label, q: picked.q, a: picked.a, detail: picked.detail };
    });
    diagSt.idx = 0;
    diagSt.results = [];
    diagSt.ans = '';
    diagSt.done = false;

    let ov = document.getElementById('stuDiagOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'stuDiagOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:376; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDiagnosticUI();
  }

  function closeDiagnosticModal() {
    const ov = document.getElementById('stuDiagOverlay');
    if (ov) ov.style.display = 'none';
  }

  function submitDiagAnswer() {
    const cur = diagSt.questions[diagSt.idx];
    const ok = matchAns(diagSt.ans, cur.a);
    diagSt.results.push({ ...cur, ok, given: diagSt.ans });
    diagSt.ans = '';
    if (diagSt.idx < diagSt.questions.length - 1) {
      diagSt.idx++;
    } else {
      diagSt.done = true;
    }
    renderDiagnosticUI();
  }

  function renderDiagnosticUI() {
    const ov = document.getElementById('stuDiagOverlay');
    if (!ov || ov.style.display === 'none') return;

    if (diagSt.done) {
      const okCount = diagSt.results.filter(r => r.ok).length;
      const failed = diagSt.results.filter(r => !r.ok);
      const priorities = (failed.length ? failed : diagSt.results).slice(0, 2);
      const exList = getExList();

      ov.innerHTML = `
        <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:680px; width:100%; max-height:88vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:13px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
            <strong style="font-size:1.1rem; color:#1e3a8a;">🧭 Résultat de ton Bilan Diagnostic : ${okCount} / 6</strong>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDiagnosticModal()">✕ Fermer</button>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(185px, 1fr)); gap:8px;">
            ${diagSt.results.map(r => `
              <div style="border:1.8px solid ${r.ok ? '#16a34a' : '#dc2626'}; background:${r.ok ? '#f0fdf4' : '#fef2f2'}; border-radius:11px; padding:9px 11px;">
                <div style="font-weight:900; font-size:0.86rem; color:${r.ok ? '#14532d' : '#991b1b'};">${r.ok ? '✅' : '❌'} ${esc(r.label)}</div>
                ${!r.ok ? `<div style="font-size:0.74rem; color:#7f1d1d; margin-top:3px;">Attendu : <strong>${r.a}</strong></div>` : `<div style="font-size:0.74rem; color:#15803d; margin-top:3px;">Acquis sur ce test !</div>`}
              </div>`).join('')}
          </div>

          <div style="background:linear-gradient(135deg,#eef2ff,#fefce8); border:2px solid #4f46e5; border-radius:14px; padding:13px 15px; display:flex; flex-direction:column; gap:9px;">
            <strong style="font-size:0.96rem; color:#1e1b4b;">🎯 Tes 2 escales prioritaires recommandées :</strong>
            ${priorities.map(p => {
              const ex = exList.find(e => Array.isArray(e.chapterIds) && e.chapterIds.includes(p.chId));
              return `
                <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:11px; padding:9px 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                  <div><strong style="font-size:0.9rem;">${esc(p.chTitle)}</strong></div>
                  <div style="display:flex; gap:6px;">
                    ${ex ? `<a href="${esc(ex.file)}" class="btn btn-primary" style="padding:5px 11px; font-size:0.8rem; text-decoration:none;">🎮 S’entraîner</a>` : ''}
                    <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="closeDiagnosticModal(); window.openStudentMethod && window.openStudentMethod('${esc(p.chId)}');">📖 Méthode</button>
                  </div>
                </div>`;
            }).join('')}
          </div>

          <div style="display:flex; justify-content:flex-end; gap:8px;">
            <button type="button" class="btn btn-secondary" onclick="openDiagnosticModal()">🔄 Refaire un diagnostic</button>
            <button type="button" class="btn btn-primary" onclick="closeDiagnosticModal()">⛵ Retour au Parcours</button>
          </div>
        </div>`;
      return;
    }

    const cur = diagSt.questions[diagSt.idx];
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:600px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1rem; color:#1e3a8a;">🧭 Bilan Diagnostic Express • Question ${diagSt.idx + 1} / 6</strong>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px;" onclick="closeDiagnosticModal()">✕</button>
        </div>
        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(cur.label)}</span>
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:14px; font-size:1.05rem; font-weight:800;">
          <button type="button" class="dys-speak-btn" onclick="window.speakFrMath && window.speakFrMath(this.parentElement, this)">🔊 Lire</button>
          <div>${cur.q}</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input type="text" id="stuDiagInput" class="auto-input" style="flex:1; min-width:180px;" placeholder="Ta réponse (ou laisse vide si tu ne sais pas)..." value="${esc(diagSt.ans)}" oninput="diagSetAns(this.value)" onkeydown="if(event.key==='Enter') submitDiagAnswer()">
          <button type="button" class="btn btn-primary" onclick="submitDiagAnswer()">${diagSt.idx < 5 ? 'Suivante →' : 'Voir mon bilan 🎯'}</button>
        </div>
      </div>`;
    setTimeout(() => { const inp = document.getElementById('stuDiagInput'); if (inp) inp.focus(); }, 30);
  }

  /* ========================================================================
   * 3. 🎟️ « TICKET DE SORTIE » (EXIT TICKET — TBI PLEIN ÉCRAN & PDF 4/PAGE A4)
   * ======================================================================== */
  const ticketSt = { chId: '', qHtml: '', ansHtml: '' };

  function pickTicketQuestion(chId) {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === chId) || chapters[0];
    if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
      try {
        const it = ch.flashGenerators[Math.floor(Math.random() * ch.flashGenerators.length)]();
        if (it && it.question) {
          ticketSt.qHtml = it.question;
          ticketSt.ansHtml = String(it.answer || '');
          return;
        }
      } catch (e) {}
    }
    ticketSt.qHtml = 'Résume en une phrase la méthode clé vue aujourd’hui et donne un exemple.';
    ticketSt.ansHtml = 'Réponse libre vérifiée par le professeur.';
  }

  function openTicketSortieModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'pythagore');
    ticketSt.chId = chId || ticketSt.chId || fallback;
    pickTicketQuestion(ticketSt.chId);

    let ov = document.getElementById('ticketSortieOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ticketSortieOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:372; background:rgba(15,23,42,0.8); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTicketSortieModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderTicketSortieModal();
  }

  function closeTicketSortieModal() {
    const ov = document.getElementById('ticketSortieOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderTicketSortieModal() {
    const ov = document.getElementById('ticketSortieOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === ticketSt.chId) || chapters[0];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:760px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🎟️ Ticket de Sortie (Exit Ticket — Fin de séance)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeTicketSortieModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <select class="hub-select" style="flex:1; min-width:220px;" onchange="ticketSetCh(this.value)">
            ${chapters.map(c => `<option value="${esc(c.id)}" ${ticketSt.chId === c.id ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-secondary" onclick="ticketNewQ()">🎲 Autre question</button>
        </div>

        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; gap:12px;">
          <div style="font-size:0.82rem; font-weight:900; color:#fde047; text-transform:uppercase;">🎟️ TICKET DE SORTIE • ${esc(ch ? ch.tag + ' — ' + ch.title : 'Maths 4e')}</div>
          <div id="ticketStageTxt" style="font-size:clamp(1.25rem, 2.5vw, 1.7rem); font-weight:900; line-height:1.4; background:rgba(255,255,255,0.1); padding:14px; border-radius:12px;">
            ${ticketSt.qHtml}
          </div>
          <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; font-size:0.86rem; font-weight:800;">
            <span style="background:#16a34a; padding:4px 12px; border-radius:999px;">🟢 J’ai compris</span>
            <span style="background:#d97706; padding:4px 12px; border-radius:999px;">🟡 À revoir</span>
            <span style="background:#dc2626; padding:4px 12px; border-radius:999px;">🔴 Besoin d’aide</span>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.82rem; color:#475569; font-weight:800;">✅ Réponse attendue : <strong style="color:#15803d;">${ticketSt.ansHtml}</strong></span>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('ticketStageTxt'), this)">🔊 Lire</button>
            <button type="button" class="btn btn-primary" onclick="printTicketSortiePdf()">🖨️ Imprimer 4 Tickets / A4 (PDF)</button>
          </div>
        </div>
      </div>`;
  }

  function printTicketSortiePdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === ticketSt.chId) || chapters[0];
    const chLabel = ch ? `${ch.tag} — ${ch.title}` : 'Maths 4e';
    const oneTicket = `
      <div class="tkt">
        <div class="tkt-hdr"><strong>🎟️ TICKET DE SORTIE — ${esc(chLabel)}</strong><span>Prénom : _____________________</span></div>
        <div class="tkt-q">${ticketSt.qHtml}</div>
        <div class="tkt-ans">Ma réponse / mon calcul :</div>
        <div class="tkt-eval">
          <strong>Mon ressenti aujourd’hui :</strong>
          <span>☐ 🟢 J’ai compris</span>
          <span>☐ 🟡 À revoir</span>
          <span>☐ 🔴 Besoin d’aide</span>
        </div>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Tickets de Sortie — ${esc(chLabel)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 9mm; font-size: 9.5pt; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; }
        .tkt { border: 1.8px dashed #334155; border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; justify-content: space-between; min-height: 128mm; }
        .tkt-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.6px solid #1e3a8a; padding-bottom: 5px; font-size: 8.6pt; color: #1e3a8a; gap: 6px; }
        .tkt-q { background: #f8fafc; border: 1.4px solid #cbd5e1; border-radius: 8px; padding: 10px; font-weight: 800; font-size: 10pt; margin: 8px 0; }
        .tkt-ans { flex: 1; border: 1.3px dotted #94a3b8; border-radius: 8px; padding: 8px; color: #64748b; font-size: 8.5pt; margin-bottom: 8px; }
        .tkt-eval { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; background: #fefce8; border: 1.3px solid #eab308; border-radius: 7px; padding: 6px 8px; font-size: 8.4pt; font-weight: 800; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="grid">${oneTicket}${oneTicket}${oneTicket}${oneTicket}</div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 4. 📋 GÉNÉRATEUR « FICHE DIFFÉRENCIÉE 3 PARCOURS » (PDF A4 + CORRIGÉ P.2)
   * ======================================================================== */
  const diffSt = { chId: 'all' };

  function openDiffSheetModal() {
    let ov = document.getElementById('diffSheetOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'diffSheetOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:373; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeDiffSheetModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDiffSheetModal();
  }

  function closeDiffSheetModal() {
    const ov = document.getElementById('diffSheetOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderDiffSheetModal() {
    const ov = document.getElementById('diffSheetOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:650px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📋 Fiche Différenciée « 3 Parcours » (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDiffSheetModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre ciblé :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="diffSetCh(this.value)">
            <option value="all" ${diffSt.chId === 'all' ? 'selected' : ''}>🔀 Mix Programme 4e (Révisions différenciées)</option>
            ${chapters.map(ch => `<option value="${esc(ch.id)}" ${diffSt.chId === ch.id ? 'selected' : ''}>${esc(ch.tag)} — ${esc(ch.title)}</option>`).join('')}
          </select>
        </label>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; font-size:0.8rem; font-weight:800; text-align:center;">
          <div style="background:#dcfce7; border:1.5px solid #16a34a; border-radius:10px; padding:8px; color:#14532d;">🟢 Parcours 1<br>Coup de pouce</div>
          <div style="background:#dbeafe; border:1.5px solid #2563eb; border-radius:10px; padding:8px; color:#1e3a8a;">🔵 Parcours 2<br>Objectif 4e</div>
          <div style="background:#f3e8ff; border:1.5px solid #7c3aed; border-radius:10px; padding:8px; color:#5b21b6;">🟣 Parcours 3<br>Défi</div>
        </div>
        <div style="font-size:0.82rem; color:#475569; font-weight:700;">
          Génère une <strong>seule feuille A4 élève</strong> contenant les 3 parcours progressifs + le <strong>corrigé complet en page 2</strong> (éditable avant impression, sans <code>about:blank</code>).
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printDiffSheetPdf()">🖨️ Générer la Fiche 3 Parcours (PDF)</button>
        </div>
      </div>`;
  }

  function printDiffSheetPdf() {
    const chapters = getChapters();
    const pool = diffSt.chId === 'all' ? chapters : chapters.filter(c => c.id === diffSt.chId);
    const gens = [];
    pool.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, fn }));
    });
    const items = [];
    const seen = new Set();
    let guard = 0;
    while (items.length < 6 && guard < 100 && gens.length) {
      guard++;
      const g = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = g.fn();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            items.push({ cat: it.category || g.chTitle, q: it.question, a: String(it.answer), detail: it.detail || '' });
          }
        }
      } catch (e) {}
    }
    if (items.length < 3) return;
    const chLabel = diffSt.chId === 'all' ? 'Mix Programme 4e' : (pool[0] ? `${pool[0].tag} — ${pool[0].title}` : '4e');

    const tracks = [
      { title: '🟢 PARCOURS 1 — Coup de pouce (Je consolide les bases)', bg: '#f0fdf4', bd: '#16a34a', col: '#14532d', qs: items.slice(0, 2), tip: '💡 Pense à relire la Fiche Méthode et à poser tes calculs étape par étape.' },
      { title: '🔵 PARCOURS 2 — Objectif 4e (Attendus du niveau)',        bg: '#eff6ff', bd: '#2563eb', col: '#1e3a8a', qs: items.slice(2, 4), tip: '✍️ Rédige soigneusement ton raisonnement et n’oublie pas les unités.' },
      { title: '🟣 PARCOURS 3 — Défi (Pour aller plus loin)',             bg: '#faf5ff', bd: '#7c3aed', col: '#5b21b6', qs: items.slice(4, 6), tip: '🚀 Cherche une méthode rapide ou vérifie ton résultat par un calcul inverse.' }
    ];

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Différenciée 3 Parcours — ${esc(chLabel)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm; font-size: 9.5pt; line-height: 1.42; }
        .hdr { background: linear-gradient(135deg,#0f172a,#1e3a8a); color:#fff; border-radius:11px; padding:11px 15px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; }
        .track { border:1.8px solid; border-radius:11px; padding:10px 13px; margin-bottom:10px; page-break-inside:avoid; }
        .q-row { background:#ffffff; border:1.2px solid #cbd5e1; border-radius:8px; padding:8px 10px; margin-top:7px; }
        .ans-line { margin-top:7px; border-top:1px dotted #94a3b8; padding-top:4px; color:#64748b; font-size:8.6pt; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="hdr">
        <div>
          <div style="font-size:13pt; font-weight:900;">📋 Fiche Différenciée « 3 Parcours » — ${esc(chLabel)}</div>
          <div style="font-size:8.6pt; color:#cbd5e1;">Collège Paul Hermann • Choisis le parcours indiqué par ton professeur</div>
        </div>
        <div style="font-size:9pt; font-weight:800;">Nom : _______________________</div>
      </div>
      ${tracks.map((tr, ti) => `
        <div class="track" style="background:${tr.bg}; border-color:${tr.bd};">
          <div style="font-weight:900; color:${tr.col}; font-size:10.2pt;">${tr.title}</div>
          <div style="font-size:8.2pt; color:#475569; margin-top:2px;">${tr.tip}</div>
          ${tr.qs.map((q, qi) => `
            <div class="q-row">
              <strong>Ex. ${ti * 2 + qi + 1} (${esc(q.cat)}) :</strong> ${q.q}
              <div class="ans-line">Réponse &amp; démarche : _________________________________________________________________</div>
            </div>`).join('')}
        </div>`).join('')}

      <div class="page-break">
        <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">✅ Corrigé — Fiche Différenciée 3 Parcours (${esc(chLabel)})</h2>
        <ol style="line-height:1.6;">
          ${items.map(q => `<li><strong>${esc(q.cat)} :</strong> ${esc(stripHtml(q.q))} → <strong style="color:#15803d;">${q.a}</strong> ${q.detail ? `<em>(${esc(stripHtml(q.detail))})</em>` : ''}</li>`).join('')}
        </ol>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES & HOOK NON-INTRUSIF SUR PARCOURS ÉLÈVES
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'trans', label: '🌀 Transformations',     render: renderTransTab });
    window.registerManipTab({ id: 'stats', label: '📊 Moyenne / Médiane',  render: renderStatTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_trans',  cat: '🧱 Manip',  icon: '🌀', label: 'Transformations Dynamiques (Translation & Rotation)', kw: 'translation rotation transformation vecteur quadrillage', run: () => window.openManipLab && window.openManipLab('trans') });
    window.registerCmdTool({ id: 'tool_statm',  cat: '🧱 Manip',  icon: '📊', label: 'Moyenne vs Médiane en direct (Valeur extrême)', kw: 'moyenne mediane etendue statistiques extreme curseur', run: () => window.openManipLab && window.openManipLab('stats') });
    window.registerCmdTool({ id: 'tool_ticket', cat: '🎟️ Rituel', icon: '🎟️', label: 'Ticket de Sortie (Exit Ticket TBI + PDF 4/A4)', kw: 'ticket sortie exit ticket fin heure bilan pdf', run: () => openTicketSortieModal() });
    window.registerCmdTool({ id: 'pdf_diff3',   cat: '🖨️ PDF',    icon: '📋', label: 'Fiche Différenciée 3 Parcours (PDF A4 + Corrigé)', kw: 'fiche differenciee 3 parcours coup pouce defi pdf', run: openDiffSheetModal });
  }

  function injectDiagButtonInParcours() {
    const panel = document.getElementById('aventurePanel');
    if (!panel) return;
    const pills = panel.querySelector('.adv-filter-pills');
    if (!pills || pills.querySelector('#btnDiagExpress')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnDiagExpress';
    btn.className = 'adv-pill';
    btn.style.cssText = 'background:#16a34a; border-color:#4ade80; color:#ffffff; font-weight:900;';
    btn.textContent = '🧭 Diagnostic (6 Q)';
    btn.title = 'Faire 6 questions flash pour trouver tes 2 escales prioritaires';
    btn.addEventListener('click', openDiagnosticModal);
    pills.appendChild(btn);
  }

  function initV166() {
    if (document.getElementById('aventurePanel') && typeof window.renderAventurePanel === 'function' && !window.renderAventurePanel.__v166Wrapped) {
      const origR = window.renderAventurePanel;
      const wrapped = function () {
        const res = origR.apply(this, arguments);
        injectDiagButtonInParcours();
        return res;
      };
      wrapped.__v166Wrapped = true;
      window.renderAventurePanel = wrapped;
      injectDiagButtonInParcours();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDiagnosticModal();
      closeTicketSortieModal();
      closeDiffSheetModal();
    }
  });

  // Expose minimal clean API
  window.mTrMode = (m) => { trSt.mode = m; refreshManip(); };
  window.mTrSet = (k, v) => { const n = parseInt(v, 10) || 0; if (k === 'dx') trSt.dx = n; else if (k === 'dy') trSt.dy = n; else trSt.angle = n; refreshManip(); };
  window.mTrToggleDir = () => { trSt.ccw = !trSt.ccw; refreshManip(); };

  window.mStatSet = (i, v) => { statSt.vals[i] = Math.max(0, Math.min(20, parseInt(v, 10) || 0)); refreshManip(); };
  window.mStatToggleExt = () => { statSt.extreme = !statSt.extreme; refreshManip(); };
  window.mStatReset = () => { statSt.vals = [8, 10, 11, 12, 14]; statSt.extreme = false; refreshManip(); };

  window.openDiagnosticModal = openDiagnosticModal;
  window.closeDiagnosticModal = closeDiagnosticModal;
  window.diagSetAns = (v) => { diagSt.ans = v; };
  window.submitDiagAnswer = submitDiagAnswer;

  window.openTicketSortieModal = openTicketSortieModal;
  window.closeTicketSortieModal = closeTicketSortieModal;
  window.ticketSetCh = (id) => { ticketSt.chId = id; pickTicketQuestion(id); renderTicketSortieModal(); };
  window.ticketNewQ = () => { pickTicketQuestion(ticketSt.chId); renderTicketSortieModal(); };
  window.printTicketSortiePdf = printTicketSortiePdf;

  window.openDiffSheetModal = openDiffSheetModal;
  window.closeDiffSheetModal = closeDiffSheetModal;
  window.diffSetCh = (id) => { diffSt.chId = id; };
  window.printDiffSheetPdf = printDiffSheetPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV166, 160));
  } else {
    setTimeout(initV166, 160);
  }
})();;
/* --- END js/v166_modules.js --- */

/* --- BEGIN js/v167_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v167 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🎯 Module « Partir d’une difficulté » (Arbre des Prérequis + Étape 0)
 *   2. 🔁 Atelier « Exercices Jumeaux & Variantes » (TBI & PDF A4)
 *   3. ⌨️ Clavier Maths Tactile (±, −, ,, /) dans Mini-Manches & Diagnostics
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function normVal(raw) {
    return String(raw || '').trim().toLowerCase()
      .replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*')
      .replace(/\s+/g, '').replace(/^\+/, '');
  }

  /* ========================================================================
   * 1. 🎯 MODULE « PARTIR D'UNE DIFFICULTÉ » (ARBRE DES PRÉREQUIS + ÉTAPE 0)
   * ======================================================================== */
  const DIFF_TREES_4E = [
    {
      id: 'pythagore',
      icon: '📐',
      title: 'Blocage sur Pythagore',
      quote: '« Il connaît la formule mais écrit 6² = 12 ou bloque sur √49 »',
      chId: 'pythagore',
      nodes: [
        {
          id: 'p_carre', label: 'Carrés parfaits', origin: 'Prérequis Calcul',
          q: 'Que vaut 6² (le carré de 6) ?', choices: ['12 (car 6 × 2)', '36 (car 6 × 6)', '8 (car 6 + 2)'], ok: 1,
          memo: 'Le carré d’un nombre est le produit de ce nombre par lui-même : a² = a × a (jamais a × 2 !).',
          drills: [
            { q: 'Calcule 7² (7 × 7) :', exp: '49', hint: '7 × 7 = 49' },
            { q: 'Calcule 9² (9 × 9) :', exp: '81', hint: '9 × 9 = 81' }
          ]
        },
        {
          id: 'p_hyp', label: 'Identifier l’hypoténuse', origin: 'Lecture de figure',
          q: 'Dans ABC rectangle en A, quel côté est l’hypoténuse ?', choices: ['[AB]', '[BC] (en face de A)', '[AC]'], ok: 1,
          memo: 'L’hypoténuse est toujours le plus long côté, situé EN FACE de l’angle droit.',
          drills: [
            { q: 'Si DEF est rectangle en E, quelle est l’hypoténuse (écris DF, DE ou EF) ?', exp: 'df', hint: 'En face de E, il reste D et F → DF.' }
          ]
        },
        {
          id: 'p_rac', label: 'Racine carrée (√)', origin: 'Sens de √a',
          q: 'On trouve BC² = 49. Combien mesure BC ?', choices: ['24,5 cm (49 ÷ 2)', '7 cm (car 7 × 7 = 49)', '49 cm'], ok: 1,
          memo: 'Pour passer de BC² à BC, on ne divise PAS par 2 : on cherche le nombre positif dont le carré vaut 49 (√49 = 7).',
          drills: [
            { q: 'Si BC² = 64, que vaut BC ?', exp: '8', hint: '8 × 8 = 64, donc √64 = 8.' },
            { q: 'Que vaut √100 ?', exp: '10', hint: '10 × 10 = 100.' }
          ]
        },
        {
          id: 'p_form', label: 'Appliquer la formule', origin: 'Compétence 4e',
          q: 'RST rectangle en R avec RS = 6 cm et RT = 8 cm. Longueur de ST ?', choices: ['14 cm', '10 cm (√100)', '28 cm'], ok: 1,
          memo: 'ST² = RS² + RT² = 6² + 8² = 36 + 64 = 100, donc ST = √100 = 10 cm.',
          drills: [
            { q: 'Dans IJK rectangle en I (IJ = 3 cm, IK = 4 cm), combien mesure JK ?', exp: '5', hint: '3² + 4² = 9 + 16 = 25 → √25 = 5.' }
          ]
        }
      ]
    },
    {
      id: 'relatifs',
      icon: '🌡️',
      title: 'Blocage sur les Relatifs',
      quote: '« Il confond −3 − 5 = −8 (ascenseur) et (−3) × (−5) = +15 »',
      chId: 'nombres-relatifs',
      nodes: [
        {
          id: 'r_asc', label: 'Ascenseur (+ / −)', origin: 'Prérequis 5e',
          q: 'Il fait −3 °C et la température baisse de 5 °C. Calcul :', choices: ['−3 − 5 = +8 °C', '−3 − 5 = −8 °C', '−3 − 5 = −2 °C'], ok: 1,
          memo: 'Sans signe ×, on utilise l’ascenseur : à −3, si on descend de 5 étages, on arrive à −8 (pas de « moins par moins » !).',
          drills: [
            { q: 'Calcule −4 − 5 :', exp: '-9', hint: 'Tu es à −4 et tu descends de 5 → −9.' },
            { q: 'Calcule −7 + 3 :', exp: '-4', hint: 'Tu es à −7 et tu montes de 3 → −4.' }
          ]
        },
        {
          id: 'r_prod', label: 'Règle des signes (× / ÷)', origin: 'Produit 4e',
          q: 'Combien vaut (−6) × (−4) ?', choices: ['−24', '−10', '+24'], ok: 2,
          memo: 'En multiplication/division : même signe → POSITIF (+) ; signes contraires → NÉGATIF (−).',
          drills: [
            { q: 'Calcule (−5) × (−3) :', exp: '15', hint: 'Deux négatifs multipliés → +15.' },
            { q: 'Calcule (−4) × 6 :', exp: '-24', hint: 'Signes contraires → −24.' }
          ]
        },
        {
          id: 'r_prio', label: 'Priorités opératoires', origin: 'Enchaînement 4e',
          q: 'Combien vaut −3 + 5 × (−2) ?', choices: ['−4 (gauche à droite)', '−13 (multiplication d’abord)', '+7'], ok: 1,
          memo: 'La multiplication est toujours prioritaire : 5 × (−2) = −10, puis −3 + (−10) = −13.',
          drills: [
            { q: 'Calcule −2 + 4 × (−3) :', exp: '-14', hint: '4 × (−3) = −12, puis −2 + (−12) = −14.' }
          ]
        },
        {
          id: 'r_inv', label: 'Marche arrière (Inverses)', origin: 'Programmes 4e',
          q: 'On multiplie un nombre par (−4) et on obtient 20. Quel était ce nombre ?', choices: ['5', '−5', '16'], ok: 1,
          memo: 'Pour remonter un programme, on fait l’opération inverse : 20 ÷ (−4) = −5.',
          drills: [
            { q: 'Un nombre multiplié par (−3) donne 18. Quel est ce nombre ?', exp: '-6', hint: '18 ÷ (−3) = −6.' }
          ]
        }
      ]
    },
    {
      id: 'fractions',
      icon: '🍍',
      title: 'Blocage sur les Fractions',
      quote: '« Il additionne les dénominateurs (1/2 + 1/3 = 2/5) ou met sur le même dénom. pour multiplier »',
      chId: 'fractions',
      nodes: [
        {
          id: 'f_same', label: 'Même dénominateur', origin: 'Prérequis 5e',
          q: 'Combien vaut 3/5 + 4/5 ?', choices: ['7/10', '7/5', '12/5'], ok: 1,
          memo: 'On additionne UNIQUEMENT les numérateurs et on garde le dénominateur commun : 3/5 + 4/5 = 7/5.',
          drills: [
            { q: 'Calcule 2/7 + 3/7 (écris sous forme a/b) :', exp: '5/7', hint: '(2 + 3)/7 = 5/7.' }
          ]
        },
        {
          id: 'f_mult', label: 'Dénominateurs multiples', origin: 'Prérequis 5e',
          q: 'Pour calculer 1/2 + 1/6, en quoi transforme-t-on 1/2 ?', choices: ['1/6', '3/6', '2/6'], ok: 1,
          memo: 'On multiplie en haut ET en bas par 3 : (1×3)/(2×3) = 3/6.',
          drills: [
            { q: 'Calcule 1/2 + 1/6 (écris 4/6 ou 2/3) :', exp: '2/3', alt: ['4/6'], hint: '3/6 + 1/6 = 4/6 = 2/3.' }
          ]
        },
        {
          id: 'f_prod', label: 'Produit sans dénom. commun', origin: 'Multiplication 4e',
          q: 'Combien vaut 2/3 × 4/5 ?', choices: ['8/15', '6/8', '10/12'], ok: 0,
          memo: 'Pour multiplier deux fractions, PAS besoin de dénominateur commun : on multiplie en haut (2×4) et en bas (3×5).',
          drills: [
            { q: 'Calcule 3/4 × 5/7 (écris a/b) :', exp: '15/28', hint: '3×5 = 15 et 4×7 = 28 → 15/28.' }
          ]
        },
        {
          id: 'f_inv', label: 'Diviser = × par l’inverse', origin: 'Quotient 4e',
          q: 'Diviser par 2/5 revient à multiplier par…', choices: ['−2/5', '5/2', '2/5'], ok: 1,
          memo: 'Diviser par une fraction non nulle, c’est multiplier par son INVERSE (on échange numérateur et dénominateur).',
          drills: [
            { q: 'Quel est l’inverse de 3/7 (écris a/b) ?', exp: '7/3', hint: 'On inverse haut et bas → 7/3.' }
          ]
        }
      ]
    },
    {
      id: 'prop',
      icon: '🛍️',
      title: 'Blocage sur la Proportionnalité',
      quote: '« Il ajoute l’écart (+2 €) au lieu d’utiliser le retour à l’unité ou le produit en croix »',
      chId: 'produit-en-croix',
      nodes: [
        {
          id: 'pr_add', label: 'Éviter le piège additif', origin: 'Prérequis 6e',
          q: '4 samoussas coûtent 2 €. Combien coûtent 6 samoussas ?', choices: ['4 € (+2 €)', '3 € (0,50 € pièce)', '6 €'], ok: 1,
          memo: 'En proportionnalité, on n’ajoute JAMAIS l’écart : on multiplie ou on divise ! 1 samoussa = 0,50 € → 6 × 0,50 € = 3 €.',
          drills: [
            { q: '3 cahiers coûtent 6 €. Combien coûtent 5 cahiers (en €) ?', exp: '10', hint: '1 cahier = 2 €, donc 5 cahiers = 10 €.' }
          ]
        },
        {
          id: 'pr_unit', label: 'Retour à l’unité', origin: 'Méthode clé',
          q: '4 kg de letchis coûtent 12 €. Combien coûte 1 kg ?', choices: ['3 €', '8 €', '48 €'], ok: 0,
          memo: 'Pour trouver le prix d’1 kg, on divise le prix total par la masse : 12 ÷ 4 = 3 €/kg.',
          drills: [
            { q: '5 ananas Victoria coûtent 15 €. Combien coûtent 7 ananas (en €) ?', exp: '21', hint: '1 ananas = 3 € → 7 × 3 = 21 €.' }
          ]
        },
        {
          id: 'pr_pct', label: 'Pourcentages (25%, 10%)', origin: 'Pourcentages 4e',
          q: 'Une remise de 25 % sur un pull de 40 € représente…', choices: ['25 €', '10 € (le quart)', '15 €'], ok: 1,
          memo: '25 % = un quart (÷ 4) ; 50 % = la moitié (÷ 2) ; 10 % = un dixième (÷ 10).',
          drills: [
            { q: 'Calcule 10 % de 80 € (en €) :', exp: '8', hint: '80 ÷ 10 = 8 €.' }
          ]
        }
      ]
    },
    {
      id: 'litteral',
      icon: '⚖️',
      title: 'Blocage sur le Calcul Littéral & Équations',
      quote: '« Il écrit 3x + 5x = 8x² ou oublie de distribuer sur le 2e terme »',
      chId: 'calcul-litteral-equations',
      nodes: [
        {
          id: 'l_red', label: 'Réduire une somme', origin: 'Prérequis 5e',
          q: 'Quelle est la forme réduite de 3x + 5x ?', choices: ['8x²', '8x', '15x'], ok: 1,
          memo: 'En addition, on additionne les coefficients sans changer la lettre : 3x + 5x = 8x (comme 3 letchis + 5 letchis = 8 letchis).',
          drills: [
            { q: 'Réduis 4x + 7x :', exp: '11x', hint: '4 + 7 = 11 → 11x.' },
            { q: 'Réduis 9x − 3x :', exp: '6x', hint: '9 − 3 = 6 → 6x.' }
          ]
        },
        {
          id: 'l_dist', label: 'Distributivité simple', origin: 'Calcul littéral 4e',
          q: 'Quelle est la forme développée de 4(x + 3) ?', choices: ['4x + 3', '4x + 12', '4x + 7'], ok: 1,
          memo: 'On distribue le facteur devant la parenthèse à TOUS les termes : k(a + b) = k×a + k×b.',
          drills: [
            { q: 'Développe 5(x + 2) (sans espaces, ex: 5x+10) :', exp: '5x+10', hint: '5×x + 5×2 = 5x + 10.' },
            { q: 'Développe 3(x − 4) (sans espaces) :', exp: '3x-12', hint: '3×x − 3×4 = 3x − 12.' }
          ]
        },
        {
          id: 'l_eq1', label: 'Isoler x (ax = b)', origin: 'Équations 4e',
          q: 'Quelle est la solution de 4x = 2 ?', choices: ['x = 2', 'x = 0,5', 'x = −2'], ok: 1,
          memo: 'Pour isoler x dans ax = b, on divise les deux membres par a : x = b ÷ a = 2 ÷ 4 = 0,5.',
          drills: [
            { q: 'Résous 5x = 35 (donne juste le nombre) :', exp: '7', hint: '35 ÷ 5 = 7.' },
            { q: 'Résous 3x + 4 = 19 (donne juste le nombre) :', exp: '5', hint: '3x = 19 − 4 = 15 → x = 15 ÷ 3 = 5.' }
          ]
        }
      ]
    },
    {
      id: 'puissances',
      icon: '🌋',
      title: 'Blocage sur les Puissances de 10',
      quote: '« Il confond 2³ avec 2 × 3 = 6 ou pense que 10⁻² est négatif »',
      chId: 'puissances',
      nodes: [
        {
          id: 'pu_def', label: 'Sens d’un exposant', origin: 'Définition 4e',
          q: 'Combien vaut 2³ ?', choices: ['6 (2 × 3)', '8 (2 × 2 × 2)', '9'], ok: 1,
          memo: 'L’exposant indique combien de fois on multiplie le nombre par lui-même : 2³ = 2 × 2 × 2 = 8.',
          drills: [
            { q: 'Calcule 3² :', exp: '9', hint: '3 × 3 = 9.' },
            { q: 'Calcule 10³ :', exp: '1000', hint: '10 × 10 × 10 = 1000.' }
          ]
        },
        {
          id: 'pu_neg', label: 'Exposant négatif (10⁻ⁿ)', origin: 'Puissances de 10',
          q: 'Combien vaut 10⁻² ?', choices: ['−100', '0,01', '−20'], ok: 1,
          memo: 'Un exposant négatif donne un PETIT nombre positif (inférieur à 1), jamais un nombre négatif ! 10⁻² = 1/100 = 0,01.',
          drills: [
            { q: 'Écris 10⁻¹ en écriture décimale :', exp: '0.1', hint: '10⁻¹ = 0,1.' },
            { q: 'Écris 10⁻³ en écriture décimale :', exp: '0.001', hint: '10⁻³ = 0,001.' }
          ]
        },
        {
          id: 'pu_prod', label: 'Produit 10ᵃ × 10ᵇ', origin: 'Règles de calcul 4e',
          q: 'Combien vaut 10⁴ × 10² ?', choices: ['10⁸', '10⁶', '100⁶'], ok: 1,
          memo: 'Pour multiplier deux puissances de 10, on ADDITIONNE les exposants : 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ.',
          drills: [
            { q: '10³ × 10⁵ = 10^? (donne juste l’exposant) :', exp: '8', hint: '3 + 5 = 8.' },
            { q: '10⁶ × 10⁻² = 10^? (donne juste l’exposant) :', exp: '4', hint: '6 + (−2) = 4.' }
          ]
        }
      ]
    }
  ];

  const diffTreeSt = {
    treeId: 'pythagore',
    mode: 'tree', // tree | quiz | step0
    statuses: {}, // { nodeId: 'green' | 'orange' | 'red' | 'pending' }
    quizIdx: 0,
    drillInputs: {},
    drillFb: {},
    dynamicDrills: {}
  };
  function fmtFracMl(n, d) {
    return (typeof window.frac === 'function') ? window.frac(n, d) : `${n}/${d}`;
  }
  function ri(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function pk(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function generateDrillsForNode(nodeId) {
    const out = [];
    if (nodeId === 'p_carre') {
      const nums = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].sort(() => Math.random() - 0.5).slice(0, 5);
      nums.forEach(n => out.push({ q: `Calcule ${n}² (${n} × ${n}) :`, exp: String(n * n), hint: `${n} × ${n} = ${n * n} (jamais ${n} × 2 !).` }));
    } else if (nodeId === 'p_hyp') {
      const tris = [
        ['ABC', 'A', 'BC'], ['DEF', 'E', 'DF'], ['MNP', 'P', 'MN'],
        ['RST', 'R', 'ST'], ['IJK', 'J', 'IK'], ['UVW', 'W', 'UV'], ['KLM', 'L', 'KM']
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      tris.forEach(([t, r, h]) => out.push({
        q: `Dans ${t} rectangle en ${r}, quelle est l’hypoténuse ? (écris 2 lettres)`,
        exp: h.toLowerCase(), alt: [h[1].toLowerCase() + h[0].toLowerCase()],
        hint: `Le côté en face de l’angle droit ${r} relie les 2 autres sommets → ${h}.`
      }));
    } else if (nodeId === 'p_rac') {
      const vals = [4, 5, 6, 7, 8, 9, 10, 11, 12].sort(() => Math.random() - 0.5).slice(0, 5);
      vals.forEach((v, i) => out.push({
        q: i % 2 === 0 ? `Si AB² = ${v * v}, combien mesure AB ?` : `Calcule √${v * v} :`,
        exp: String(v), hint: `${v} × ${v} = ${v * v}, donc √${v * v} = ${v}.`
      }));
    } else if (nodeId === 'p_form') {
      const trips = [
        [3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      trips.forEach(([a, b, c], i) => {
        if (i < 3) out.push({ q: `Triangle rectangle de côtés droits ${a} cm et ${b} cm. Longueur de l’hypoténuse ?`, exp: String(c), alt: [`${c}cm`], hint: `${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c} → √${c*c} = ${c}.` });
        else out.push({ q: `Hypoténuse = ${c} cm et un côté droit = ${a} cm. Longueur de l’autre côté droit ?`, exp: String(b), alt: [`${b}cm`], hint: `${c}² − ${a}² = ${c*c} − ${a*a} = ${b*b} → √${b*b} = ${b}.` });
      });
    } else if (nodeId === 'r_asc') {
      for (let i = 0; i < 5; i++) {
        const a = -ri(2, 9), b = i % 2 === 0 ? -ri(2, 8) : ri(2, 12);
        const s = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
        out.push({ q: `Calcule ${a} ${s} :`, exp: String(a + b), hint: `Tu pars de ${a} et tu ${b >= 0 ? 'montes' : 'descends'} de ${Math.abs(b)} → ${a + b}.` });
      }
    } else if (nodeId === 'r_prod') {
      for (let i = 0; i < 5; i++) {
        const s1 = i % 3 === 0 ? 1 : -1, s2 = i % 2 === 0 ? -1 : 1;
        const a = s1 * ri(2, 9), b = s2 * ri(2, 8);
        const fa = a < 0 ? `(${a})` : `${a}`, fb = b < 0 ? `(${b})` : `${b}`;
        out.push({ q: `Calcule ${fa} × ${fb} :`, exp: String(a * b), hint: `${(a * b >= 0) ? 'Mêmes signes → POSITIF' : 'Signes contraires → NÉGATIF'} : ${a * b}.` });
      }
    } else if (nodeId === 'r_prio') {
      for (let i = 0; i < 5; i++) {
        const a = pk([-6, -5, -4, -3, -2, 3, 4, 5]), b = ri(2, 6), c = -ri(2, 5);
        out.push({ q: `Calcule ${a} + ${b} × (${c}) :`, exp: String(a + b * c), hint: `D’abord ${b} × (${c}) = ${b * c}, puis ${a} + (${b * c}) = ${a + b * c}.` });
      }
    } else if (nodeId === 'r_inv') {
      for (let i = 0; i < 5; i++) {
        const k = pk([-5, -4, -3, -2, 3, 4]), x = pk([-6, -5, -4, -3, 2, 4, 5, 7]);
        out.push({ q: `Un nombre multiplié par (${k}) donne ${k * x}. Quel est ce nombre ?`, exp: String(x), hint: `${k * x} ÷ (${k}) = ${x}.` });
      }
    } else if (nodeId === 'f_same') {
      const dens = [5, 7, 9, 11, 13];
      dens.forEach((d, i) => {
        const a = ri(1, d - 2), b = ri(1, d - 1);
        if (i % 2 === 0) out.push({ q: `Calcule ${fmtFracMl(a, d)} + ${fmtFracMl(b, d)} (ex: 7/5) :`, html: true, exp: `${a + b}/${d}`, hint: `On garde le dénominateur ${d} : (${a}+${b})/${d} = ${a + b}/${d}.` });
        else {
          const big = Math.max(a, b) + 1, sm = Math.min(a, b);
          out.push({ q: `Calcule ${fmtFracMl(big, d)} − ${fmtFracMl(sm, d)} :`, html: true, exp: `${big - sm}/${d}`, hint: `On soustrait les numérateurs : (${big}−${sm})/${d} = ${big - sm}/${d}.` });
        }
      });
    } else if (nodeId === 'f_mult') {
      const cases = [
        [1, 2, 1, 4, 3, 4], [1, 3, 1, 6, 3, 6], [2, 5, 1, 10, 5, 10],
        [3, 4, 1, 8, 7, 8], [1, 2, 3, 8, 7, 8], [2, 3, 1, 9, 7, 9], [3, 5, 2, 15, 11, 15]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([n1, d1, n2, d2, rn, rd]) => {
        const k = d2 / d1;
        out.push({
          q: `Calcule ${fmtFracMl(n1, d1)} + ${fmtFracMl(n2, d2)} (écris a/b) :`, html: true,
          exp: `${rn}/${rd}`, alt: (rn % 3 === 0 && rd % 3 === 0) ? [`${rn/3}/${rd/3}`] : (rn % 5 === 0 && rd % 5 === 0 ? [`${rn/5}/${rd/5}`] : []),
          hint: `${n1}/${d1} = ${n1*k}/${d2}, puis ${n1*k}/${d2} + ${n2}/${d2} = ${rn}/${rd}.`
        });
      });
    } else if (nodeId === 'f_prod') {
      const cases = [
        [2, 3, 4, 5, 8, 15], [3, 4, 5, 7, 15, 28], [2, 5, 3, 7, 6, 35],
        [3, 5, 4, 7, 12, 35], [5, 6, 1, 4, 5, 24], [2, 7, 4, 5, 8, 35]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([a, b, c, d, rn, rd]) => out.push({
        q: `Calcule ${fmtFracMl(a, b)} × ${fmtFracMl(c, d)} :`, html: true,
        exp: `${rn}/${rd}`, hint: `Num × Num et Dén × Dén : (${a}×${c})/(${b}×${d}) = ${rn}/${rd}.`
      }));
    } else if (nodeId === 'f_inv') {
      const cases = [
        [2, 3, 5, 7, 14, 15], [3, 4, 2, 5, 15, 8], [4, 5, 3, 7, 28, 15],
        [1, 3, 2, 5, 5, 6], [2, 5, 3, 4, 8, 15], [5, 6, 7, 5, 25, 42]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([a, b, c, d, rn, rd]) => out.push({
        q: `Calcule ${fmtFracMl(a, b)} ÷ ${fmtFracMl(c, d)} :`, html: true,
        exp: `${rn}/${rd}`, hint: `On multiplie par l’inverse de la 2e : ${a}/${b} × ${d}/${c} = ${rn}/${rd}.`
      }));
    } else if (nodeId === 'pr_add') {
      for (let i = 0; i < 5; i++) {
        const u = ri(2, 6), n1 = ri(2, 4), k = ri(2, 4);
        const n2 = n1 * k;
        out.push({ q: `${n1} cahiers coûtent ${n1 * u} €. Combien coûtent ${n2} cahiers ?`, exp: String(n2 * u), alt: [`${n2*u}€`], hint: `${n2} c’est ${k} fois ${n1}, donc ${n1 * u} × ${k} = ${n2 * u} €.` });
      }
    } else if (nodeId === 'pr_unit') {
      for (let i = 0; i < 5; i++) {
        const u = ri(3, 8), n1 = ri(3, 5), n2 = n1 + ri(2, 4);
        out.push({ q: `${n1} kg de mangues coûtent ${n1 * u} €. Prix de ${n2} kg ?`, exp: String(n2 * u), alt: [`${n2*u}€`], hint: `1 kg coûte ${n1*u} ÷ ${n1} = ${u} €, donc ${n2} × ${u} = ${n2 * u} €.` });
      }
    } else if (nodeId === 'pr_pct') {
      const cases = [
        [10, 80, 8], [25, 60, 15], [50, 74, 37], [20, 45, 9], [10, 130, 13], [25, 120, 30], [50, 92, 46]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([p, base, res]) => out.push({
        q: `Calcule ${p} % de ${base} € :`, exp: String(res), alt: [`${res}€`],
        hint: p === 10 ? `10 % = ÷ 10 → ${res} €.` : (p === 25 ? `25 % = ÷ 4 → ${res} €.` : (p === 50 ? `50 % = ÷ 2 → ${res} €.` : `10 % = ${base/10}, donc 20 % = ${res} €.`))
      }));
    } else if (nodeId === 'l_red') {
      for (let i = 0; i < 5; i++) {
        const a = ri(2, 8), b = ri(2, 7);
        if (i % 2 === 0) out.push({ q: `Réduis ${a}x + ${b}x :`, exp: `${a + b}x`, hint: `Même famille (x) : (${a} + ${b})x = ${a + b}x (pas de x² !).` });
        else {
          const big = a + b;
          out.push({ q: `Réduis ${big}x − ${a}x :`, exp: `${b}x`, hint: `(${big} − ${a})x = ${b}x.` });
        }
      }
    } else if (nodeId === 'l_dist') {
      for (let i = 0; i < 5; i++) {
        const k = ri(2, 6), b = ri(2, 8);
        if (i % 2 === 0) out.push({ q: `Développe ${k}(x + ${b}) :`, exp: `${k}x+${k * b}`, hint: `${k}×x + ${k}×${b} = ${k}x + ${k * b}.` });
        else out.push({ q: `Développe ${k}(x − ${b}) :`, exp: `${k}x-${k * b}`, hint: `${k}×x − ${k}×${b} = ${k}x − ${k * b}.` });
      }
    } else if (nodeId === 'l_eq1') {
      for (let i = 0; i < 5; i++) {
        const a = ri(2, 7), x = ri(2, 9);
        if (i < 3) out.push({ q: `Résous ${a}x = ${a * x} (donne la valeur de x) :`, exp: String(x), alt: [`x=${x}`], hint: `On divise par ${a} : x = ${a * x} ÷ ${a} = ${x}.` });
        else {
          const b = ri(2, 8);
          out.push({ q: `Résous ${a}x + ${b} = ${a * x + b} (donne x) :`, exp: String(x), alt: [`x=${x}`], hint: `${a}x = ${a * x} puis x = ${a * x} ÷ ${a} = ${x}.` });
        }
      }
    } else if (nodeId === 'pu_def') {
      const cases = [[2, 3, 8], [2, 4, 16], [2, 5, 32], [3, 3, 27], [4, 3, 64], [5, 3, 125], [10, 4, 10000]].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([b, e, r]) => out.push({ q: `Calcule ${b}^${e} :`, exp: String(r), hint: `${b} multiplié par lui-même ${e} fois = ${r}.` }));
    } else if (nodeId === 'pu_neg') {
      const cases = [[-1, '0.1'], [-2, '0.01'], [-3, '0.001'], [-4, '0.0001'], [-5, '0.00001']];
      cases.forEach(([e, r]) => out.push({ q: `Écris 10^(${e}) en écriture décimale :`, exp: r, hint: `Exposant ${e} → ${Math.abs(e)} zéro(s) au total devant le 1 : ${r.replace('.', ',')}.` }));
    } else if (nodeId === 'pu_prod') {
      for (let i = 0; i < 5; i++) {
        const a = ri(2, 7), b = pk([-3, -2, 2, 3, 4, 5]);
        out.push({ q: `10^${a} × 10^(${b}) = 10^? (donne juste l’exposant) :`, exp: String(a + b), hint: `On additionne les exposants : ${a} + (${b}) = ${a + b}.` });
      }
    }
    return out;
  }

  function getNodeDrills(node) {
    if (!diffTreeSt.dynamicDrills) diffTreeSt.dynamicDrills = {};
    if (!diffTreeSt.dynamicDrills[node.id] || !diffTreeSt.dynamicDrills[node.id].length) {
      const gen = generateDrillsForNode(node.id);
      diffTreeSt.dynamicDrills[node.id] = gen.length ? gen : node.drills;
    }
    return diffTreeSt.dynamicDrills[node.id];
  }


  function getActiveDiffTree() {
    return DIFF_TREES_4E.find(t => t.id === diffTreeSt.treeId) || DIFF_TREES_4E[0];
  }

  function openDiffTreeModal(treeId) {
    if (treeId) diffTreeSt.treeId = treeId;
    diffTreeSt.mode = 'tree';
    let ov = document.getElementById('diffTreeOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'diffTreeOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:374; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeDiffTreeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDiffTreeModal();
  }

  function closeDiffTreeModal() {
    const ov = document.getElementById('diffTreeOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderDiffTreeModal() {
    const ov = document.getElementById('diffTreeOverlay');
    if (!ov || ov.style.display === 'none') return;
    const tree = getActiveDiffTree();
    const stIcon = (s) => s === 'green' ? '🟢' : (s === 'orange' ? '🟠' : (s === 'red' ? '🔴' : '⚪'));
    const blocked = tree.nodes.filter(n => diffTreeSt.statuses[n.id] === 'red' || diffTreeSt.statuses[n.id] === 'orange');

    let contentHtml = '';
    if (diffTreeSt.mode === 'quiz') {
      const node = tree.nodes[diffTreeSt.quizIdx];
      contentHtml = `
        <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:14px; padding:16px; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="flash-cat-pill">Test prérequis ${diffTreeSt.quizIdx + 1} / ${tree.nodes.length} • ${esc(node.label)}</span>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.78rem;" onclick="dtSetMode('tree')">← Voir l’arbre</button>
          </div>
          <div style="font-size:1.05rem; font-weight:900; color:#0f172a;">${esc(node.q)}</div>
          <div style="display:flex; flex-direction:column; gap:7px;">
            ${node.choices.map((ch, ci) => `
              <button type="button" onclick="dtAnswerQuiz(${ci})" style="text-align:left; padding:10px 13px; border-radius:10px; border:1.8px solid #94a3b8; background:#ffffff; color:#0f172a; font-weight:800; font-size:0.9rem; cursor:pointer; font-family:inherit;">
                ${String.fromCharCode(65 + ci)}. ${esc(ch)}
              </button>`).join('')}
          </div>
        </div>`;
    } else if (diffTreeSt.mode === 'step0') {
      const targetNodes = blocked.length ? blocked : tree.nodes;
      contentHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:0.95rem; color:#92400e;">🧱 Étape 0 — Débloquer les notions antérieures (${targetNodes.length} atelier${targetNodes.length > 1 ? 's' : ''})</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.8rem;" onclick="dtSetMode('tree')">← Retour à l’arbre</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:10px;">
          ${targetNodes.map(node => {
            const st = diffTreeSt.statuses[node.id] || 'pending';
            const drills = getNodeDrills(node);
            const okCnt = drills.filter((_, di) => {
              const k = `${node.id}_${di}`;
              return diffTreeSt.drillFb[k] && diffTreeSt.drillFb[k].ok;
            }).length;
            return `
              <div style="background:#fffbeb; border:2px solid ${st === 'green' ? '#16a34a' : '#f59e0b'}; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                  <strong style="font-size:0.9rem;">${stIcon(st)} ${esc(node.label)}</strong>
                  <div style="display:flex; gap:5px; align-items:center;">
                    <span style="font-size:0.72rem; font-weight:900; background:${okCnt === drills.length ? '#dcfce7' : '#ffffff'}; color:${okCnt === drills.length ? '#15803d' : '#334155'}; padding:2px 8px; border-radius:999px; border:1px solid #cbd5e1;">${okCnt}/${drills.length} ✓</span>
                    <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.74rem;" onclick="dtRegenNodeDrills('${node.id}')" title="Générer 5 nouveaux exercices d’application">🎲 Nouvelles valeurs</button>
                  </div>
                </div>
                <div style="font-size:0.8rem; background:#eef2ff; border:1px solid #c7d2fe; border-radius:9px; padding:7px 9px; color:#1e1b4b; font-weight:700;">
                  💡 ${esc(node.memo)}
                </div>
                ${drills.map((dr, di) => {
                  const key = `${node.id}_${di}`;
                  const fb = diffTreeSt.drillFb[key];
                  return `
                    <div style="background:#ffffff; border:1.4px solid ${fb && fb.ok ? '#86efac' : '#cbd5e1'}; border-radius:9px; padding:8px; display:flex; flex-direction:column; gap:6px;">
                      <div style="font-size:0.83rem; font-weight:800;">${di + 1}. ${dr.html ? dr.q : esc(dr.q)}</div>
                      <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                        <input type="text" class="dt-drill-input" data-k="${key}" value="${esc(diffTreeSt.drillInputs[key] || '')}" placeholder="Réponse..." style="width:120px; padding:4px 8px; border:1.8px solid #94a3b8; border-radius:8px; font-weight:900;" oninput="dtSetDrill('${key}', this.value)" onkeydown="if(event.key==='Enter') dtCheckDrill('${node.id}', ${di})">
                        <button type="button" class="btn btn-primary" style="padding:4px 10px; font-size:0.78rem;" onclick="dtCheckDrill('${node.id}', ${di})">Vérifier ✓</button>
                      </div>
                      ${fb ? `<div style="font-size:0.78rem; font-weight:800; color:${fb.ok ? '#15803d' : '#b91c1c'};">${esc(fb.msg)}</div>` : ''}
                    </div>`;
                }).join('')}
              </div>`;
          }).join('')}
        </div>`;
    } else {
      const recoMsg = blocked.length
        ? `Priorité : débloquer « ${blocked.map(n => n.label).join(' + ')} » avant de reprendre ${tree.title.replace('Blocage sur ', '')}.`
        : 'Clique sur « 🧪 Tester en 4 Q » (ou clique directement sur chaque pastille ⚪/🔴/🟢) pour localiser le blocage.';

      contentHtml = `
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:13px; padding:11px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="font-size:0.86rem; font-weight:800; color:#334155;">${esc(tree.quote)}</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.82rem;" onclick="dtStartQuiz()">🧪 Tester en ${tree.nodes.length} Q</button>
            <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.82rem;" onclick="dtSetMode('step0')">🧱 Ouvrir Étape 0</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:9px;">
          ${tree.nodes.map(n => {
            const st = diffTreeSt.statuses[n.id] || 'pending';
            const bg = st === 'green' ? '#f0fdf4' : (st === 'red' ? '#fef2f2' : (st === 'orange' ? '#fffbeb' : '#ffffff'));
            const bd = st === 'green' ? '#16a34a' : (st === 'red' ? '#dc2626' : (st === 'orange' ? '#f59e0b' : '#cbd5e1'));
            return `
              <button type="button" onclick="dtCycleNode('${n.id}')" style="text-align:left; padding:11px; border-radius:13px; border:2px solid ${bd}; background:${bg}; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; gap:5px;" title="Cliquer pour changer ⚪ → 🔴 → 🟠 → 🟢">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span style="font-size:0.68rem; font-weight:800; color:#475569; background:rgba(15,23,42,0.06); padding:2px 7px; border-radius:6px;">${esc(n.origin)}</span>
                  <span style="font-size:1.1rem;">${stIcon(st)}</span>
                </div>
                <strong style="font-size:0.86rem; color:#0f172a;">${esc(n.label)}</strong>
                <span style="font-size:0.72rem; color:#64748b; font-weight:700;">Cliquer pour basculer ↻</span>
              </button>`;
          }).join('')}
        </div>

        <div style="background:${blocked.length ? '#fef3c7' : '#eef2ff'}; border:1.8px solid ${blocked.length ? '#f59e0b' : '#818cf8'}; border-radius:12px; padding:11px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:0.86rem; color:${blocked.length ? '#92400e' : '#1e1b4b'};">💡 ${esc(recoMsg)}</strong>
          ${blocked.length ? `<button type="button" class="btn btn-primary" style="background:#d97706; border-color:#d97706; padding:6px 13px; font-size:0.82rem;" onclick="dtSetMode('step0')">🧱 Débloquer ces ${blocked.length} prérequis →</button>` : ''}
        </div>`;
    }

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:860px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">🎯 Partir d’une difficulté — Arbre des Prérequis &amp; Étape 0</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDiffTreeModal()">✕ Fermer</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${DIFF_TREES_4E.map(t => `<button type="button" class="btn ${t.id === tree.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="dtSelectTree('${t.id}')">${t.icon} ${esc(t.title)}</button>`).join('')}
        </div>
        ${contentHtml}
      </div>`;
  }

  /* ========================================================================
   * 2. 🔁 ATELIER « EXERCICES JUMEAUX & VARIANTES » (TBI & PDF A4)
   * ======================================================================== */
  const twinSt = {
    theme: 'relatifs', // relatifs | pythagore | fractions | equations
    mode: 'twin',      // twin | easier | harder | problem
    idx: 0,
    showSol: false
  };

  function buildTwinData() {
    const k = twinSt.idx;
    if (twinSt.theme === 'relatifs') {
      const pool = [
        { a: -7, b: 4, c: -3, ctx: 'Au sommet du Piton des Neiges, il fait −7 °C. La température baisse de 3 °C par heure pendant 4 heures.' },
        { a: -5, b: 6, c: -2, ctx: 'Un plongeur au large de Saint-Pierre est à −5 m et descend 6 paliers de −2 m.' },
        { a: -8, b: 3, c: -4, ctx: 'Un joueur a −8 points et tire 3 cartes malus de −4 points chacune.' }
      ];
      const v = pool[k % pool.length];
      const prod = v.b * v.c, ans = v.a + prod;
      const orig = { q: 'Calculer A = −3 + 5 × (−2)', a: 'A = −3 + (−10) = −13', struct: 'Enchaînement a + b × (−c) : priorité de la multiplication + règle des signes' };
      if (twinSt.mode === 'easier') return { orig, tag: '🟢 Version + Facile (Étape prioritaire soulignée)', q: `Calculer B = −2 + <u>3 × (−2)</u>`, hint: 'Calcule d’abord 3 × (−2) = −6, puis ajoute −2.', a: 'B = −2 + (−6) = −8' };
      if (twinSt.mode === 'harder') return { orig, tag: '🔴 Version + Difficile (Deux produits)', q: `Calculer B = ${v.a} + ${v.b} × (${v.c}) − (−2) × (−5)`, hint: 'Effectue les deux multiplications en priorité.', a: `B = ${v.a} + (${prod}) − 10 = ${ans - 10}` };
      if (twinSt.mode === 'problem') return { orig, tag: '📖 Transformé en Problème (Réunion)', q: `${v.ctx} Écrire le calcul en une seule ligne et déterminer la valeur finale.`, hint: `Départ (${v.a}) + ${v.b} × (${v.c}).`, a: `${v.a} + ${v.b} × (${v.c}) = ${ans}` };
      return { orig, tag: `🔁 Exercice Jumeau #${k + 1} (Même structure, valeurs ≠)`, q: `Calculer B = ${v.a} + ${v.b} × (${v.c})`, hint: 'Priorité à la multiplication avant l’addition.', a: `B = ${v.a} + (${prod}) = ${ans}` };
    }
    if (twinSt.theme === 'pythagore') {
      const pool = [
        { a: 6, b: 8, c: 10, s: 'RST', r: 'R', ctx: 'Un mât du port de Saint-Pierre mesure 8 m de haut ; un câble est fixé au sol à 6 m du pied.' },
        { a: 5, b: 12, c: 13, s: 'MNP', r: 'M', ctx: 'Une échelle est posée contre un mur de 12 m de haut, son pied étant à 5 m du mur.' },
        { a: 9, b: 12, c: 15, s: 'DEF', r: 'D', ctx: 'Un terrain rectangulaire mesure 12 m sur 9 m. On trace sa diagonale.' }
      ];
      const v = pool[k % pool.length];
      const orig = { q: 'ABC est rectangle en A avec AB = 3 cm et AC = 4 cm. Calculer BC.', a: 'BC² = 3² + 4² = 25 → BC = √25 = 5 cm.', struct: 'Calcul d’hypoténuse par Pythagore (triplet exact)' };
      if (twinSt.mode === 'easier') return { orig, tag: '🟢 Version + Facile (À trous)', q: `Dans ${v.s} rectangle en ${v.r} (${v.a} cm et ${v.b} cm), complète : Hyp² = ${v.a}² + ${v.b}² = ___ + ___ = ___ → Hyp = √___ = ___ cm.`, hint: `${v.a}² = ${v.a * v.a} et ${v.b}² = ${v.b * v.b}.`, a: `${v.a * v.a} + ${v.b * v.b} = ${v.c * v.c} → ${v.c} cm` };
      if (twinSt.mode === 'harder') return { orig, tag: '🔴 Version + Difficile (Côté de l’angle droit)', q: `${v.s} est rectangle en ${v.r} d’hypoténuse ${v.c} cm et de côté ${v.a} cm. Calculer le 2e côté de l’angle droit.`, hint: 'On connaît l’hypoténuse : il faut SOUSTRAIRE les carrés.', a: `${v.c}² − ${v.a}² = ${v.b * v.b} → ${v.b} cm` };
      if (twinSt.mode === 'problem') return { orig, tag: '📖 Transformé en Problème (Réunion)', q: `${v.ctx} Calculer la longueur inclinée (hypoténuse).`, hint: 'Repère l’angle droit puis applique Pythagore.', a: `√(${v.a}² + ${v.b}²) = √${v.c * v.c} = ${v.c} m` };
      return { orig, tag: `🔁 Exercice Jumeau #${k + 1} (Même structure, valeurs ≠)`, q: `${v.s} est rectangle en ${v.r} avec deux côtés de l’angle droit de ${v.a} cm et ${v.b} cm. Calculer l’hypoténuse.`, hint: 'Hypoténuse² = somme des carrés des deux autres côtés.', a: `√(${v.a * v.a} + ${v.b * v.b}) = √${v.c * v.c} = ${v.c} cm` };
    }
    if (twinSt.theme === 'fractions') {
      const pool = [
        { a: 1, d1: 3, b: 1, d2: 4, cd: 12, res: '7/12', ctx: 'Lors d’un repas à Saint-Pierre, 1/3 des samoussas sont au fromage et 1/4 au poulet.' },
        { a: 1, d1: 2, b: 2, d2: 5, cd: 10, res: '9/10', ctx: 'Un randonneur parcourt 1/2 du sentier le matin et 2/5 l’après-midi.' },
        { a: 2, d1: 3, b: 1, d2: 5, cd: 15, res: '13/15', ctx: 'On utilise 2/3 d’une récolte de letchis pour le marché et 1/5 pour la famille.' }
      ];
      const v = pool[k % pool.length];
      const orig = { q: 'Calculer A = 1/2 + 1/3.', a: 'A = 3/6 + 2/6 = 5/6.', struct: 'Somme de 2 fractions de dénominateurs premiers entre eux' };
      if (twinSt.mode === 'easier') return { orig, tag: '🟢 Version + Facile (Dénominateurs multiples)', q: 'Calculer B = 1/2 + 1/4 (mets sur 4).', hint: '1/2 = 2/4.', a: 'B = 2/4 + 1/4 = 3/4' };
      if (twinSt.mode === 'harder') return { orig, tag: '🔴 Version + Difficile (Soustraction & 3 termes)', q: `Calculer B = 1 − (${v.a}/${v.d1} + ${v.b}/${v.d2}).`, hint: `Calcule d’abord la parenthèse sur ${v.cd}, puis soustrais à ${v.cd}/${v.cd}.`, a: `1 − ${v.res} = ${v.cd - parseInt(v.res, 10)}/${v.cd}` };
      if (twinSt.mode === 'problem') return { orig, tag: '📖 Transformé en Problème (Réunion)', q: `${v.ctx} Quelle fraction totale cela représente-t-il ?`, hint: `Mets sur ${v.cd} avant d’additionner.`, a: `${v.a}/${v.d1} + ${v.b}/${v.d2} = ${v.res}` };
      return { orig, tag: `🔁 Exercice Jumeau #${k + 1} (Même structure, valeurs ≠)`, q: `Calculer B = ${v.a}/${v.d1} + ${v.b}/${v.d2}.`, hint: `Dénominateur commun : ${v.cd}.`, a: `B = ${v.res}` };
    }
    // equations
    const pool = [
      { a: 4, b: 7, c: 27, x: 5, ctx: '4 pots de miel de Paul Hermann plus 7 € de livraison coûtent 27 €.' },
      { a: 3, b: 8, c: 29, x: 7, ctx: '3 barquettes de letchis plus un ananas à 8 € coûtent 29 €.' },
      { a: 5, b: 4, c: 34, x: 6, ctx: '5 paquets de samoussas plus une boisson à 4 € coûtent 34 €.' }
    ];
    const v = pool[k % pool.length];
    const orig = { q: 'Résoudre l’équation 3x + 5 = 17.', a: '3x = 12 → x = 4.', struct: 'Équation du 1er degré ax + b = c (solution entière)' };
    if (twinSt.mode === 'easier') return { orig, tag: '🟢 Version + Facile (1 seule étape)', q: `Résoudre ${v.a}x = ${v.a * v.x}.`, hint: `Divise des deux côtés par ${v.a}.`, a: `x = ${v.x}` };
    if (twinSt.mode === 'harder') return { orig, tag: '🔴 Version + Difficile (x des deux côtés)', q: `Résoudre ${v.a + 2}x + ${v.b} = 2x + ${v.c}.`, hint: 'Enlève 2x des deux côtés d’abord.', a: `${v.a}x = ${v.c - v.b} → x = ${v.x}` };
    if (twinSt.mode === 'problem') return { orig, tag: '📖 Transformé en Problème (Réunion)', q: `${v.ctx} Quel est le prix unitaire x ?`, hint: `Écris l’équation ${v.a}x + ${v.b} = ${v.c}.`, a: `${v.a}x + ${v.b} = ${v.c} → x = ${v.x} €` };
    return { orig, tag: `🔁 Exercice Jumeau #${k + 1} (Même structure, valeurs ≠)`, q: `Résoudre l’équation ${v.a}x + ${v.b} = ${v.c}.`, hint: `Enlève ${v.b} puis divise par ${v.a}.`, a: `${v.a}x = ${v.c - v.b} → x = ${v.x}` };
  }

  function openTwinStudioModal() {
    let ov = document.getElementById('twinStudioOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'twinStudioOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:375; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTwinStudioModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderTwinStudioModal();
  }

  function closeTwinStudioModal() {
    const ov = document.getElementById('twinStudioOverlay');
    if (ov) ov.style.display = 'none';
  }

  function printTwinStudioPdf() {
    const d = buildTwinData();
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Modèle & Exercice Jumeau (4e)</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 11mm; font-size: 10pt; line-height: 1.48; }
        .box { border: 1.8px solid #cbd5e1; border-radius: 11px; padding: 12px 15px; margin-bottom: 12px; }
        .twin { border-color: #16a34a; background: #f0fdf4; }
        .corr { border-top: 2px dashed #64748b; margin-top: 18px; padding-top: 10px; }
      </style></head><body>
      <h1 style="margin:0 0 8px 0; font-size:14pt; color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">🔁 Fiche Modèle &amp; Exercice Jumeau — Maths 4<sup>e</sup> (Collège Paul Hermann)</h1>
      <div style="margin-bottom:10px; font-weight:800;">Nom &amp; Prénom : _______________________________ &nbsp;&nbsp; Classe : 4<sup>e</sup> ___</div>
      <div class="box">
        <div style="font-weight:900; color:#475569; margin-bottom:4px;">📌 Exercice Modèle (Travaillé ensemble)</div>
        <div style="font-size:11pt; font-weight:800;">${d.orig.q}</div>
        <div style="margin-top:8px; color:#64748b;">Correction / Méthode : _________________________________________________________________</div>
      </div>
      <div class="box twin">
        <div style="font-weight:900; color:#15803d; margin-bottom:4px;">${esc(d.tag)} (À faire en autonomie)</div>
        <div style="font-size:11pt; font-weight:800;">${d.q}</div>
        <div style="font-size:8.8pt; color:#166534; margin-top:4px;"><em>💡 Indice : ${esc(d.hint)}</em></div>
        <div style="margin-top:10px; color:#64748b; line-height:2.1;">Ta rédaction :<br>_______________________________________________________________________________________<br>_______________________________________________________________________________________</div>
      </div>
      <div class="corr">
        <strong style="color:#15803d;">✅ Corrigé Professeur :</strong><br>
        • Modèle : <strong>${esc(d.orig.a)}</strong><br>
        • Variante : <strong>${esc(d.a)}</strong>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=760');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderTwinStudioModal() {
    const ov = document.getElementById('twinStudioOverlay');
    if (!ov || ov.style.display === 'none') return;
    const d = buildTwinData();
    const themes = [['relatifs', '🌡️ Relatifs'], ['pythagore', '📐 Pythagore'], ['fractions', '🍍 Fractions'], ['equations', '⚖️ Équations']];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:880px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🔁 Atelier « Exercices Jumeaux &amp; Variantes » (TBI &amp; PDF)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeTwinStudioModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${themes.map(([id, lbl]) => `<button type="button" class="btn ${twinSt.theme === id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="twSetTheme('${id}')">${lbl}</button>`).join('')}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="twToggleSol()">${twinSt.showSol ? '🙈 Masquer corrigés' : '👁️ Voir corrigés'}</button>
            <button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.8rem;" onclick="printTwinStudioPdf()">🖨️ Fiche A4 (Modèle + Jumeau)</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:7px;">
          <button type="button" class="btn ${twinSt.mode === 'twin' ? 'btn-success' : 'btn-secondary'}" style="padding:8px;" onclick="twSetMode('twin')">🔁 Exercice Jumeau</button>
          <button type="button" class="btn ${twinSt.mode === 'easier' ? 'btn-primary' : 'btn-secondary'}" style="padding:8px;" onclick="twSetMode('easier')">🟢 Version + Facile</button>
          <button type="button" class="btn ${twinSt.mode === 'harder' ? 'btn-primary' : 'btn-secondary'}" style="padding:8px;" onclick="twSetMode('harder')">🔴 Version + Difficile</button>
          <button type="button" class="btn ${twinSt.mode === 'problem' ? 'btn-primary' : 'btn-secondary'}" style="padding:8px;" onclick="twSetMode('problem')">📖 En Problème</button>
        </div>

        <div style="font-size:0.8rem; font-weight:800; color:#475569; background:#f8fafc; border:1.2px solid #cbd5e1; border-radius:9px; padding:7px 11px;">
          🧠 Structure cognitive conservée : <strong>${esc(d.orig.struct)}</strong>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:12px;">
          <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:14px; padding:14px; display:flex; flex-direction:column; gap:8px;">
            <span style="font-size:0.74rem; font-weight:900; color:#475569; text-transform:uppercase;">📌 Exercice Modèle (Référence)</span>
            <div style="font-size:1.1rem; font-weight:900; color:#0f172a;">${d.orig.q}</div>
            ${twinSt.showSol ? `<div style="background:#e2e8f0; border-radius:8px; padding:7px 10px; font-weight:800; font-size:0.86rem;">✅ ${esc(d.orig.a)}</div>` : ''}
          </div>
          <div style="background:#f0fdf4; border:2.5px solid #16a34a; border-radius:14px; padding:14px; display:flex; flex-direction:column; gap:8px;">
            <span style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">${esc(d.tag)}</span>
            <div style="font-size:1.1rem; font-weight:900; color:#0f172a;">${d.q}</div>
            <div style="font-size:0.82rem; font-weight:700; color:#166534;">💡 ${esc(d.hint)}</div>
            ${twinSt.showSol ? `<div style="background:#dcfce7; border:1.4px solid #16a34a; border-radius:8px; padding:7px 10px; font-weight:900; font-size:0.88rem; color:#14532d;">✅ ${esc(d.a)}</div>` : ''}
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. ⌨️ CLAVIER MATHS TACTILE (±, −, ,, /) POUR MINI-MANCHES & DIAGNOSTICS
   * ======================================================================== */
  function attachTouchKeypadToInput(inp) {
    if (!inp || inp.dataset.phPadReady) return;
    inp.dataset.phPadReady = '1';
    const host = document.createElement('div');
    host.style.cssText = 'width:100%; margin-top:6px;';
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn btn-secondary';
    toggleBtn.style.cssText = 'padding:3px 9px; font-size:0.74rem; font-weight:800;';
    toggleBtn.textContent = '⌨️ Clavier Maths (± , /)';

    const pad = document.createElement('div');
    pad.style.cssText = 'display:none; grid-template-columns:repeat(4, 1fr); gap:5px; margin-top:6px; background:#0f172a; padding:8px; border-radius:12px; max-width:290px;';
    const keys = ['7','8','9','±','4','5','6','⌫','1','2','3','/','−','0',',','✓'];

    keys.forEach(k => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = k;
      const isOk = k === '✓', isDel = k === '⌫', isSign = k === '±' || k === '−' || k === '/';
      b.style.cssText = `height:36px; border-radius:8px; border:none; font-weight:900; font-size:0.95rem; cursor:pointer; font-family:monospace; background:${isOk ? '#16a34a' : (isDel ? '#dc2626' : (isSign ? '#4f46e5' : '#1e293b'))}; color:#ffffff;`;
      b.addEventListener('click', () => {
        let v = String(inp.value || '');
        if (k === '⌫') v = v.slice(0, -1);
        else if (k === '±') v = v.startsWith('-') ? v.slice(1) : '-' + v;
        else if (k === '−') v = v === '' ? '-' : v + '-';
        else if (k === '✓') {
          inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
          return;
        } else {
          v += k;
        }
        inp.value = v;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      });
      pad.appendChild(b);
    });

    toggleBtn.addEventListener('click', () => {
      pad.style.display = pad.style.display === 'none' ? 'grid' : 'none';
    });

    host.appendChild(toggleBtn);
    host.appendChild(pad);
    if (inp.parentElement) inp.parentElement.appendChild(host);
  }

  function installTouchKeypadObserver() {
    if (!document.getElementById('aventurePanel')) return;
    const obs = new MutationObserver(() => {
      ['mmAnsInput', 'stuDiagInput'].forEach(id => {
        const el = document.getElementById(id);
        if (el) attachTouchKeypadToInput(el);
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  function injectDiffButtonInParcours() {
    const panel = document.getElementById('aventurePanel');
    if (!panel) return;
    const pills = panel.querySelector('.adv-filter-pills');
    if (!pills || pills.querySelector('#btnDiffTreeStudent')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnDiffTreeStudent';
    btn.className = 'adv-pill';
    btn.style.cssText = 'background:#d97706; border-color:#fcd34d; color:#ffffff; font-weight:900;';
    btn.textContent = '🎯 Mes Blocages';
    btn.title = 'Identifier et débloquer tes prérequis antérieurs (Pythagore, Relatifs, Fractions, Proportionnalité)';
    btn.addEventListener('click', () => openDiffTreeModal());
    pills.appendChild(btn);
  }

  function initV167() {
    installTouchKeypadObserver();
    if (document.getElementById('aventurePanel') && typeof window.renderAventurePanel === 'function' && !window.renderAventurePanel.__v167Wrapped) {
      const origR = window.renderAventurePanel;
      const wrapped = function () {
        const res = origR.apply(this, arguments);
        injectDiffButtonInParcours();
        return res;
      };
      wrapped.__v167Wrapped = true;
      window.renderAventurePanel = wrapped;
      injectDiffButtonInParcours();
    }
  }

  // Auto-registration dans Ctrl+K (index.html)
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_difftree', cat: '🎯 AP',     icon: '🎯', label: 'Partir d’une difficulté (Arbre des Prérequis + Étape 0)', kw: 'difficulte blocage prerequis arbre etape 0 remediation ap', run: () => openDiffTreeModal() });
    window.registerCmdTool({ id: 'tool_twins',    cat: '🔁 Atelier', icon: '🔁', label: 'Atelier Exercices Jumeaux & Variantes (TBI & PDF A4)', kw: 'exercice jumeau variante facile difficile probleme anti copie dm', run: openTwinStudioModal });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDiffTreeModal();
      closeTwinStudioModal();
    }
  });

  // Expose minimal clean API
  window.openDiffTreeModal = openDiffTreeModal;
  window.closeDiffTreeModal = closeDiffTreeModal;
  window.dtSelectTree = (id) => { diffTreeSt.treeId = id; diffTreeSt.mode = 'tree'; renderDiffTreeModal(); };
  window.dtSetMode = (m) => { diffTreeSt.mode = m; renderDiffTreeModal(); };
  window.dtStartQuiz = () => { diffTreeSt.quizIdx = 0; diffTreeSt.mode = 'quiz'; renderDiffTreeModal(); };
  window.dtCycleNode = (id) => {
    const cur = diffTreeSt.statuses[id] || 'pending';
    const order = ['pending', 'red', 'orange', 'green'];
    diffTreeSt.statuses[id] = order[(order.indexOf(cur) + 1) % order.length];
    renderDiffTreeModal();
  };
  window.dtAnswerQuiz = (ci) => {
    const tree = getActiveDiffTree();
    const node = tree.nodes[diffTreeSt.quizIdx];
    diffTreeSt.statuses[node.id] = (ci === node.ok) ? 'green' : 'red';
    if (diffTreeSt.quizIdx < tree.nodes.length - 1) diffTreeSt.quizIdx++;
    else diffTreeSt.mode = 'tree';
    renderDiffTreeModal();
  };
  window.dtSetDrill = (k, v) => { diffTreeSt.drillInputs[k] = v; };
  window.dtRegenNodeDrills = (nodeId) => {
    if (!diffTreeSt.dynamicDrills) diffTreeSt.dynamicDrills = {};
    diffTreeSt.dynamicDrills[nodeId] = generateDrillsForNode(nodeId);
    for (let i = 0; i < 8; i++) {
      delete diffTreeSt.drillInputs[`${nodeId}_${i}`];
      delete diffTreeSt.drillFb[`${nodeId}_${i}`];
    }
    renderDiffTreeModal();
  };
  window.dtCheckDrill = (nodeId, di) => {
    const tree = getActiveDiffTree();
    const node = tree.nodes.find(n => n.id === nodeId);
    if (!node) return;
    const drills = getNodeDrills(node);
    if (!drills[di]) return;
    const dr = drills[di];
    const key = `${nodeId}_${di}`;
    const u = normVal(diffTreeSt.drillInputs[key]);
    const okList = [normVal(dr.exp), ...(dr.alt || []).map(normVal)];
    if (u && okList.includes(u)) {
      diffTreeSt.drillFb[key] = { ok: true, msg: '✅ Exact ! Bien joué !' };
      const allOk = drills.every((_, i) => {
        const k2 = `${nodeId}_${i}`;
        return diffTreeSt.drillFb[k2] && diffTreeSt.drillFb[k2].ok;
      });
      if (allOk) diffTreeSt.statuses[nodeId] = 'green';
    } else {
      diffTreeSt.drillFb[key] = { ok: false, msg: `❌ Indice : ${dr.hint}` };
    }
    renderDiffTreeModal();
  };

  window.openTwinStudioModal = openTwinStudioModal;
  window.closeTwinStudioModal = closeTwinStudioModal;
  window.twSetTheme = (t) => { twinSt.theme = t; twinSt.idx = 0; renderTwinStudioModal(); };
  window.twSetMode = (m) => { if (m === 'twin') twinSt.idx++; twinSt.mode = m; renderTwinStudioModal(); };
  window.twToggleSol = () => { twinSt.showSol = !twinSt.showSol; renderTwinStudioModal(); };
  window.printTwinStudioPdf = printTwinStudioPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV167, 170));
  } else {
    setTimeout(initV167, 170);
  }
})();;
/* --- END js/v167_modules.js --- */

/* --- BEGIN js/v168_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v168 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🧊 Manipulateur « Volumes Pyramide & Cône (÷ 3) » (Ch. 10 Espace)
 *   2. 🚗 Manipulateur « Vitesse v = d/t & Durées » (Ch. 13 Grandeurs composées)
 *   3. ⏱️ « Chronomètre d’Atelier & Feu Sonore / Consigne » (TBI)
 *   4. 📄 Générateur « Contrôle Commun / Mini-Brevet (/20 PDF) »
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function beep(freq, dur) {
    if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
    else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.45);
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1A. 🧊 MANIPULATEUR « VOLUMES PYRAMIDE & CÔNE (÷ 3) » (CH. 10 ESPACE)
   * ======================================================================== */
  const volSt = {
    shape: 'pyramide', // pyramide | cone
    baseA: 6,          // côté du carré (cm) ou rayon R (cm)
    h: 9               // hauteur (cm)
  };

  function renderVolumesTab() {
    const isPyr = volSt.shape === 'pyramide';
    const a = volSt.baseA;
    const h = volSt.h;
    const baseArea = isPyr ? (a * a) : (Math.PI * a * a);
    const fullVol = baseArea * h;
    const thirdVol = fullVol / 3;
    const fmt = (n, d = 1) => {
      const r = Math.round(n * Math.pow(10, d)) / Math.pow(10, d);
      return r.toLocaleString('fr-FR', { maximumFractionDigits: d });
    };

    // SVG comparatif Pavé vs Pyramide OU Cylindre vs Cône
    const svgDiagram = isPyr ? `
      <svg viewBox="0 0 460 190" style="width:100%; height:auto; display:block;">
        <!-- Pavé droit (gauche) -->
        <g transform="translate(26,18)">
          <rect x="20" y="42" width="110" height="100" fill="rgba(59,130,246,0.16)" stroke="#2563eb" stroke-width="2.2"/>
          <polygon points="20,42 54,18 164,18 130,42" fill="rgba(59,130,246,0.26)" stroke="#2563eb" stroke-width="2.2"/>
          <polygon points="130,42 164,18 164,118 130,142" fill="rgba(37,99,235,0.22)" stroke="#2563eb" stroke-width="2.2"/>
          <line x1="20" y1="142" x2="54" y2="118" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4,4"/>
          <line x1="54" y1="18" x2="54" y2="118" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4,4"/>
          <line x1="54" y1="118" x2="164" y2="118" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4,4"/>
          <text x="86" y="164" text-anchor="middle" font-size="12" font-weight="900" fill="#1e3a8a">Pavé droit : ${fmt(fullVol, 0)} cm³</text>
        </g>
        <text x="230" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="#d97706">÷ 3 →</text>
        <!-- Pyramide (droite) -->
        <g transform="translate(256,18)">
          <polygon points="20,142 130,142 164,118 54,118" fill="rgba(245,158,11,0.24)" stroke="#d97706" stroke-width="2.2"/>
          <polygon points="92,18 20,142 130,142" fill="rgba(245,158,11,0.3)" stroke="#b45309" stroke-width="2.4"/>
          <polygon points="92,18 130,142 164,118" fill="rgba(217,119,6,0.24)" stroke="#b45309" stroke-width="2.4"/>
          <line x1="92" y1="18" x2="54" y2="118" stroke="#b45309" stroke-width="1.6" stroke-dasharray="4,4"/>
          <line x1="92" y1="18" x2="92" y2="130" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5,3"/>
          <text x="102" y="88" font-size="11" font-weight="900" fill="#dc2626">h=${h}</text>
          <text x="92" y="164" text-anchor="middle" font-size="12" font-weight="900" fill="#92400e">Pyramide : ${fmt(thirdVol, 1)} cm³</text>
        </g>
      </svg>` : `
      <svg viewBox="0 0 460 190" style="width:100%; height:auto; display:block;">
        <!-- Cylindre (gauche) -->
        <g transform="translate(26,18)">
          <ellipse cx="86" cy="30" rx="58" ry="18" fill="rgba(59,130,246,0.25)" stroke="#2563eb" stroke-width="2.2"/>
          <path d="M28,30 L28,132 A58,18 0 0,0 144,132 L144,30" fill="rgba(59,130,246,0.16)" stroke="#2563eb" stroke-width="2.2"/>
          <ellipse cx="86" cy="132" rx="58" ry="18" fill="none" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4,4"/>
          <text x="86" y="166" text-anchor="middle" font-size="12" font-weight="900" fill="#1e3a8a">Cylindre : ≈ ${fmt(fullVol, 1)} cm³</text>
        </g>
        <text x="230" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="#d97706">÷ 3 →</text>
        <!-- Cône (droite) -->
        <g transform="translate(256,18)">
          <ellipse cx="86" cy="132" rx="58" ry="18" fill="rgba(245,158,11,0.28)" stroke="#b45309" stroke-width="2.2"/>
          <polygon points="86,18 28,132 144,132" fill="rgba(245,158,11,0.25)" stroke="#b45309" stroke-width="2.4"/>
          <line x1="86" y1="18" x2="86" y2="132" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5,3"/>
          <line x1="86" y1="132" x2="144" y2="132" stroke="#16a34a" stroke-width="2.2"/>
          <text x="115" y="128" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">R=${a}</text>
          <text x="72" y="84" font-size="11" font-weight="900" fill="#dc2626">h=${h}</text>
          <text x="86" y="166" text-anchor="middle" font-size="12" font-weight="900" fill="#92400e">Cône : ≈ ${fmt(thirdVol, 1)} cm³</text>
        </g>
      </svg>`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn ${isPyr ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mVolShape('pyramide')">🔺 Pyramide (base carrée)</button>
          <button type="button" class="btn ${!isPyr ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mVolShape('cone')">🍦 Cône de révolution</button>
        </div>
        <div style="display:flex; gap:14px; flex-wrap:wrap; font-weight:900; font-size:0.84rem;">
          <label>${isPyr ? 'Côté c' : 'Rayon R'} = <strong>${a} cm</strong> <input type="range" min="2" max="12" step="1" value="${a}" oninput="mVolSet('a',this.value)"></label>
          <label>Hauteur h = <strong>${h} cm</strong> <input type="range" min="3" max="15" step="1" value="${h}" oninput="mVolSet('h',this.value)"></label>
        </div>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
        ${svgDiagram}
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px;">
        <div style="background:#fef3c7; border:1.8px solid #f59e0b; border-radius:12px; padding:11px 14px;">
          <div style="font-size:0.74rem; font-weight:900; color:#92400e;">FORMULE DU VOLUME (÷ 3)</div>
          <div style="font-size:0.95rem; font-weight:900; color:#0f172a; margin-top:4px; font-family:monospace;">
            V = (Aire base × h) ÷ 3
          </div>
          <div style="font-size:0.86rem; font-weight:800; color:#78350f; margin-top:3px;">
            ${isPyr ? `(${a}×${a} × ${h}) ÷ 3 = <strong>${fmt(thirdVol, 1)} cm³</strong>` : `(π × ${a}² × ${h}) ÷ 3 ≈ <strong>${fmt(thirdVol, 1)} cm³</strong>`}
          </div>
        </div>
        <div style="background:#ecfdf5; border:1.8px solid #16a34a; border-radius:12px; padding:11px 14px;">
          <div style="font-size:0.74rem; font-weight:900; color:#15803d;">🍯 CONVERSIONS CONTENANCE (1 L = 1 000 cm³)</div>
          <div style="font-size:0.95rem; font-weight:900; color:#14532d; margin-top:4px;">
            ${fmt(thirdVol, 1)} cm³ = ${fmt(thirdVol / 1000, 3)} dm³ = <strong>${fmt(thirdVol / 1000, 3)} L</strong> (${fmt(thirdVol / 10, 1)} cL)
          </div>
          <div style="font-size:0.75rem; font-weight:700; color:#166534; margin-top:2px;">
            💡 Il faut exactement 3 ${isPyr ? 'pyramides' : 'cônes'} pour remplir 1 ${isPyr ? 'pavé droit' : 'cylindre'} de même base et même hauteur !
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 1B. 🚗 MANIPULATEUR « VITESSE v = d/t & DURÉES » (CH. 13 — LA RÉUNION)
   * ======================================================================== */
  const vitSt = { distKm: 45, hours: 0, mins: 45, routeLabel: 'Route des Tamarins (St-Pierre → St-Paul)' };

  function renderVitesseTab() {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    const totalMins = Math.max(1, vitSt.hours * 60 + vitSt.mins);
    const decHours = totalMins / 60;
    const speedKmh = vitSt.distKm / decHours;
    const speedMs = speedKmh / 3.6;
    const fmt = (n, d = 2) => (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('fr-FR', { maximumFractionDigits: d });

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <strong style="font-size:0.86rem; color:#1e3a8a;">🏝️ Trajets La Réunion :</strong>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mVitPreset(45,0,45,'Route des Tamarins (St-Pierre → St-Paul)')">🚗 Tamarins (45 km • 45 min)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mVitPreset(84,1,30,'Route du Littoral (St-Pierre → St-Denis)')">🌊 Littoral (84 km • 1 h 30)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mVitPreset(36,1,12,'Montée vers le Volcan (36 km • 1 h 12)')">🌋 Volcan (36 km • 1 h 12)</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(215px, 1fr)); gap:10px; background:#ffffff; border:1.6px solid #cbd5e1; border-radius:14px; padding:13px;">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <label style="font-size:0.84rem; font-weight:900; color:#1d4ed8;">📏 Distance d (km)</label>
            <input type="number" min="0.5" max="1000" step="0.5" value="${vitSt.distKm}" class="hub-input" style="width:76px; padding:3px 7px; font-weight:900; text-align:center;" onchange="mVitSet('d',this.value)">
          </div>
          <input type="range" min="1" max="200" step="1" value="${Math.min(200, Math.max(1, Math.round(vitSt.distKm)))}" style="width:100%;" oninput="mVitSet('d',this.value)">
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <label style="font-size:0.84rem; font-weight:900; color:#15803d;">⏱️ Heures (h)</label>
            <input type="number" min="0" max="24" step="1" value="${vitSt.hours}" class="hub-input" style="width:68px; padding:3px 7px; font-weight:900; text-align:center;" onchange="mVitSet('h',this.value)">
          </div>
          <input type="range" min="0" max="6" step="1" value="${Math.min(6, vitSt.hours)}" style="width:100%;" oninput="mVitSet('h',this.value)">
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <label style="font-size:0.84rem; font-weight:900; color:#b45309;">⏱️ Minutes (min)</label>
            <input type="number" min="0" max="59" step="1" value="${vitSt.mins}" class="hub-input" style="width:68px; padding:3px 7px; font-weight:900; text-align:center;" onchange="mVitSet('m',this.value)">
          </div>
          <input type="range" min="0" max="59" step="1" value="${vitSt.mins}" style="width:100%;" oninput="mVitSet('m',this.value)">
        </div>
      </div>

      <div style="background:#fffbeb; border:2px solid #f59e0b; border-radius:13px; padding:11px 15px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-size:0.74rem; font-weight:900; color:#92400e;">⚠️ CONVERSION ANTI-PIÈGE DES DURÉES (1 h = 60 min)</div>
          <div style="font-size:1.05rem; font-weight:900; color:#0f172a; margin-top:3px;">
            ${vitSt.hours} h ${String(vitSt.mins).padStart(2, '0')} min = ${vitSt.hours} + ${mkF(vitSt.mins, 60)} = <span style="color:#b91c1c; font-family:monospace;">${fmt(decHours, 2)} h</span>
          </div>
        </div>
        <span style="font-size:0.76rem; font-weight:800; color:#78350f; background:#fef3c7; padding:4px 10px; border-radius:999px;">
          ${vitSt.mins === 30 ? '1 h 30 = 1,5 h (et JAMAIS 1,3 h !)' : (vitSt.mins === 45 ? '45 min = 0,75 h (trois quarts d’heure)' : `${totalMins} min au total`)}
        </span>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px; text-align:center;">
        <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:13px; padding:12px;">
          <div style="font-size:0.74rem; font-weight:900; color:#4338ca;">VITESSE MOYENNE (v = ${mkF('d', 't')})</div>
          <div style="font-size:1.45rem; font-weight:900; color:#1e1b4b; font-family:monospace; margin-top:3px;">${fmt(speedKmh, 1)} km/h</div>
          <div style="font-size:0.78rem; font-weight:700; color:#475569;">${mkF(fmt(vitSt.distKm, 1), fmt(decHours, 2))}</div>
        </div>
        <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:13px; padding:12px;">
          <div style="font-size:0.74rem; font-weight:900; color:#15803d;">CONVERSION EN m/s (÷ 3,6)</div>
          <div style="font-size:1.45rem; font-weight:900; color:#14532d; font-family:monospace; margin-top:3px;">${fmt(speedMs, 1)} m/s</div>
          <div style="font-size:0.78rem; font-weight:700; color:#166534;">${fmt(speedKmh, 1)} km/h ÷ 3,6</div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. ⏱️ « CHRONOMÈTRE D'ATELIER & FEU SONORE / CONSIGNE » (TBI)
   * ======================================================================== */
  const chrSt = {
    totalSec: 600,
    leftSec: 600,
    running: false,
    timerId: null,
    noise: 'yellow', // green | yellow | red
    instruction: 'Travail en îlots : résous les 3 exercices sur le cahier, puis compare avec ton voisin.'
  };

  function stopAtelierChrono() {
    if (chrSt.timerId) { clearInterval(chrSt.timerId); chrSt.timerId = null; }
    chrSt.running = false;
  }

  function openAtelierChronoModal() {
    let ov = document.getElementById('atelierChronoOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'atelierChronoOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:378; background:rgba(15,23,42,0.88); align-items:center; justify-content:center; padding:16px;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderAtelierChrono();
  }

  function closeAtelierChronoModal() {
    stopAtelierChrono();
    const ov = document.getElementById('atelierChronoOverlay');
    if (ov) ov.style.display = 'none';
  }

  function toggleAtelierChrono() {
    if (chrSt.running) {
      stopAtelierChrono();
    } else {
      if (chrSt.leftSec <= 0) chrSt.leftSec = chrSt.totalSec;
      chrSt.running = true;
      chrSt.timerId = setInterval(() => {
        if (!chrSt.running) return;
        chrSt.leftSec--;
        if (chrSt.leftSec <= 0) {
          chrSt.leftSec = 0;
          stopAtelierChrono();
          beep(880, 0.25);
          setTimeout(() => beep(660, 0.35), 280);
        }
        renderAtelierChrono();
      }, 1000);
    }
    renderAtelierChrono();
  }

  function renderAtelierChrono() {
    const ov = document.getElementById('atelierChronoOverlay');
    if (!ov || ov.style.display === 'none') return;
    const mm = String(Math.floor(chrSt.leftSec / 60)).padStart(2, '0');
    const ss = String(chrSt.leftSec % 60).padStart(2, '0');
    const pct = Math.round((chrSt.leftSec / Math.max(1, chrSt.totalSec)) * 100);
    const urgent = chrSt.leftSec <= 30 && chrSt.leftSec > 0;

    const noiseMap = {
      green:  { bg: '#dcfce7', bd: '#16a34a', col: '#14532d', title: '🟢 CHUCHOTEMENT', desc: 'On échange tout bas avec son binôme.' },
      yellow: { bg: '#fef3c7', bd: '#f59e0b', col: '#92400e', title: '🟡 VOIX D’ÎLOT',  desc: 'On discute calmement dans son groupe de 4.' },
      red:    { bg: '#fee2e2', bd: '#dc2626', col: '#991b1b', title: '🔴 SILENCE ABSOLU', desc: 'Travail individuel concentré.' }
    };
    const curN = noiseMap[chrSt.noise];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:22px; max-width:920px; width:100%; padding:22px 26px; box-shadow:0 28px 70px rgba(0,0,0,0.55); display:flex; flex-direction:column; gap:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.15rem; color:#1e3a8a;">⏱️ Chronomètre d’Atelier &amp; Feu Sonore (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:5px 12px;" onclick="closeAtelierChronoModal()">✕ Fermer</button>
        </div>

        <div style="display:grid; grid-template-columns:1.25fr 0.95fr; gap:16px; align-items:stretch;">
          <!-- Chrono géant -->
          <div style="background:linear-gradient(135deg,#0f172a,#1e293b); color:#ffffff; border-radius:18px; padding:22px; text-align:center; display:flex; flex-direction:column; justify-content:center; gap:12px;">
            <div style="font-family:monospace; font-size:clamp(3.2rem, 7vw, 5.2rem); font-weight:900; letter-spacing:2px; color:${chrSt.leftSec === 0 ? '#f87171' : (urgent ? '#fbbf24' : '#ffffff')};">
              ${mm}:${ss}
            </div>
            <div style="height:10px; background:rgba(255,255,255,0.16); border-radius:999px; overflow:hidden;">
              <div style="height:100%; width:${pct}%; background:${urgent ? '#ef4444' : 'linear-gradient(90deg,#38bdf8,#4ade80)'}; transition:width 0.8s linear;"></div>
            </div>
            <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" style="padding:8px 18px; font-size:0.95rem;" onclick="toggleAtelierChrono()">${chrSt.running ? '⏸️ Pause' : '▶️ Démarrer'}</button>
              <button type="button" class="btn btn-secondary" onclick="chrAddMin(1)">+1 min</button>
              <button type="button" class="btn btn-secondary" onclick="chrReset()">↺ Reset</button>
            </div>
            <div style="display:flex; justify-content:center; gap:6px; flex-wrap:wrap;">
              ${[3, 5, 10, 15, 20].map(m => `<button type="button" class="btn btn-ghost" style="padding:3px 9px; font-size:0.78rem;" onclick="chrSetMin(${m})">${m} min</button>`).join('')}
            </div>
          </div>

          <!-- Feu sonore cliquable -->
          <div style="background:${curN.bg}; border:2.5px solid ${curN.bd}; border-radius:18px; padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:12px; text-align:center;">
            <div style="font-size:0.78rem; font-weight:900; color:#475569; text-transform:uppercase;">NIVEAU SONORE ATTENDU</div>
            <div>
              <div style="font-size:1.55rem; font-weight:900; color:${curN.col};">${curN.title}</div>
              <div style="font-size:0.9rem; font-weight:800; color:${curN.col}; margin-top:4px;">${curN.desc}</div>
            </div>
            <div style="display:flex; justify-content:center; gap:8px;">
              <button type="button" class="btn btn-secondary" style="border-color:#16a34a; font-weight:900;" onclick="chrSetNoise('green')">🟢</button>
              <button type="button" class="btn btn-secondary" style="border-color:#f59e0b; font-weight:900;" onclick="chrSetNoise('yellow')">🟡</button>
              <button type="button" class="btn btn-secondary" style="border-color:#dc2626; font-weight:900;" onclick="chrSetNoise('red')">🔴</button>
            </div>
          </div>
        </div>

        <!-- Consigne projetée en grand -->
        <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:14px; padding:12px 15px;">
          <div style="font-size:0.76rem; font-weight:900; color:#1e3a8a; margin-bottom:5px;">📌 CONSIGNE DE L’ATELIER (modifiable directement au TBI) :</div>
          <textarea rows="2" style="width:100%; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px; font-size:1.12rem; font-weight:800; color:#0f172a; font-family:inherit; resize:vertical;" oninput="chrSetInstr(this.value)">${esc(chrSt.instruction)}</textarea>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 📄 GÉNÉRATEUR « CONTRÔLE COMMUN / MINI-BREVET (/20 PDF) »
   * ======================================================================== */
  const ccSt = {
    title: 'Contrôle Commun de Mathématiques — 4e',
    duration: '55 minutes',
    selectedIds: ['nombres-relatifs', 'pythagore', 'fractions']
  };

  function openControleCommunModal() {
    let ov = document.getElementById('controleCommunOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'controleCommunOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:379; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeControleCommunModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderControleCommunModal();
  }

  function closeControleCommunModal() {
    const ov = document.getElementById('controleCommunOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderControleCommunModal() {
    const ov = document.getElementById('controleCommunOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:740px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📄 Générateur « Contrôle Commun / Mini-Brevet » (/20 PDF)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeControleCommunModal()">✕ Fermer</button>
        </div>

        <div style="display:grid; grid-template-columns:2fr 1fr; gap:10px; font-size:0.84rem; font-weight:800;">
          <label>📝 Titre du sujet :
            <input type="text" value="${esc(ccSt.title)}" style="width:100%; margin-top:4px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:800;" oninput="ccSetMeta('title',this.value)">
          </label>
          <label>⏱️ Durée :
            <input type="text" value="${esc(ccSt.duration)}" style="width:100%; margin-top:4px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:800;" oninput="ccSetMeta('dur',this.value)">
          </label>
        </div>

        <div>
          <div style="font-size:0.84rem; font-weight:900; margin-bottom:6px;">📚 Choisis 2 à 4 chapitres (${ccSt.selectedIds.length} sélectionnés) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:6px; max-height:220px; overflow-y:auto; padding:3px;">
            ${chapters.map(ch => {
              const on = ccSt.selectedIds.includes(ch.id);
              return `<button type="button" onclick="ccToggleCh('${ch.id}')" style="text-align:left; padding:6px 9px; border-radius:9px; border:1.5px solid ${on ? '#2563eb' : '#cbd5e1'}; background:${on ? '#dbeafe' : '#f8fafc'}; color:#0f172a; font-weight:800; font-size:0.78rem; cursor:pointer; font-family:inherit;">${on ? '✅' : '⬜'} ${esc(ch.tag)} — ${esc(ch.title)}</button>`;
            }).join('')}
          </div>
        </div>

        <div style="font-size:0.8rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
          💡 Structure générée sur <strong>20 points</strong> : <strong>Ex. 1 Automatismes (5 pts)</strong> + <strong>3 exercices ciblés (5 pts chacun)</strong> sur tes chapitres + <strong>corrigé détaillé en page 2</strong> (éditable, sans <code>about:blank</code> et copiable vers Docs / Word).
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printControleCommunPdf()">🖨️ Générer le Sujet /20 (PDF)</button>
        </div>
      </div>`;
  }

  function pickQuestionsFromChapter(ch, count) {
    const out = [];
    const seen = new Set();
    const gens = (ch && Array.isArray(ch.flashGenerators)) ? ch.flashGenerators : [];
    let guard = 0;
    while (out.length < count && guard < 60 && gens.length) {
      guard++;
      const fn = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = fn();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            out.push({ cat: it.category || ch.title, q: it.question, a: String(it.answer), detail: it.detail || '' });
          }
        }
      } catch (e) {}
    }
    return out;
  }

  function printControleCommunPdf() {
    const chapters = getChapters();
    const chosen = chapters.filter(c => ccSt.selectedIds.includes(c.id));
    if (!chosen.length) return;

    // Ex 1 : 5 automatismes (1 pt chacun = 5 pts)
    const autoQs = [];
    for (let i = 0; i < 5; i++) {
      const ch = chosen[i % chosen.length];
      const one = pickQuestionsFromChapter(ch, 1);
      if (one.length) autoQs.push(one[0]);
    }

    // Ex 2, 3, 4 : 3 exercices (5 pts chacun = 15 pts)
    const exBlocks = [0, 1, 2].map(idx => {
      const ch = chosen[idx % chosen.length];
      const qs = pickQuestionsFromChapter(ch, 3);
      return { num: idx + 2, ch, qs };
    });

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(ccSt.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm 11mm; font-size: 9.5pt; line-height: 1.42; }
        .top-hdr { border: 2px solid #1e3a8a; border-radius: 10px; padding: 9px 13px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .ex-card { border: 1.5px solid #cbd5e1; border-radius: 9px; padding: 9px 12px; margin-bottom: 9px; page-break-inside: avoid; }
        .ex-title { font-weight: 900; color: #1e3a8a; border-bottom: 1.4px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 6px; display: flex; justify-content: space-between; }
        .auto-tbl { width: 100%; border-collapse: collapse; font-size: 9pt; }
        .auto-tbl th, .auto-tbl td { border: 1.2px solid #94a3b8; padding: 5px 7px; }
        .auto-tbl th { background: #eef2ff; color: #1e3a8a; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="top-hdr">
        <div>
          <div style="font-size:13pt; font-weight:900; color:#1e3a8a;">${esc(ccSt.title)}</div>
          <div style="font-size:8.6pt; color:#475569;">Collège Paul Hermann • Durée : ${esc(ccSt.duration)} • Calculatrice autorisée (sauf Ex. 1)</div>
        </div>
        <div style="text-align:right; font-weight:900; font-size:10pt;">
          Note : _____ / 20<br>
          <span style="font-size:8.5pt; font-weight:700;">Nom : _____________________</span>
        </div>
      </div>

      <div class="ex-card">
        <div class="ex-title"><span>Exercice 1 — Automatismes (Sans calculatrice)</span><span>/ 5 points</span></div>
        <table class="auto-tbl">
          <thead><tr><th style="width:7%;">N°</th><th style="width:65%;">Énoncé</th><th style="width:28%;">Réponse</th></tr></thead>
          <tbody>
            ${autoQs.map((q, i) => `<tr><td style="text-align:center; font-weight:900;">${i + 1}</td><td>${q.q}</td><td></td></tr>`).join('')}
          </tbody>
        </table>
      </div>

      ${exBlocks.map(b => `
        <div class="ex-card">
          <div class="ex-title"><span>Exercice ${b.num} — ${esc(b.ch.tag)} : ${esc(b.ch.title)}</span><span>/ 5 points</span></div>
          <ol style="margin:4px 0 0 0; padding-left:18px;">
            ${b.qs.map(q => `<li style="margin-bottom:8px;">${q.q}<div style="color:#94a3b8; margin-top:4px;">.......................................................................................................................................</div></li>`).join('')}
          </ol>
        </div>`).join('')}

      <div class="page-break">
        <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">✅ Corrigé &amp; Barème — ${esc(ccSt.title)}</h2>
        <p><strong>Exercice 1 (5 × 1 pt = 5 pts) :</strong></p>
        <ol>${autoQs.map(q => `<li>${esc(stripHtml(q.q))} → <strong style="color:#15803d;">${q.a}</strong></li>`).join('')}</ol>
        ${exBlocks.map(b => `
          <p><strong>Exercice ${b.num} — ${esc(b.ch.title)} (5 pts) :</strong></p>
          <ol>${b.qs.map(q => `<li>${esc(stripHtml(q.q))} → <strong style="color:#15803d;">${q.a}</strong> ${q.detail ? `<em>(${esc(stripHtml(q.detail))})</em>` : ''}</li>`).join('')}</ol>`).join('')}
      </div>
      </body></html>`;

    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZERO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'volumes', label: '🧊 Volumes (÷3)',  render: renderVolumesTab });
    window.registerManipTab({ id: 'vitesse', label: '🚗 Vitesse & Durées', render: renderVitesseTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_vol',    cat: '🧱 Manip', icon: '🧊', label: 'Volumes Pyramide & Cône (÷3 + Conversions L)', kw: 'volume pyramide cone cylindre pave litre conversion', run: () => window.openManipLab && window.openManipLab('volumes') });
    window.registerCmdTool({ id: 'tool_vit',    cat: '🧱 Manip', icon: '🚗', label: 'Simulateur Vitesse v=d/t & Durées (Tamarins / Littoral)', kw: 'vitesse duree heure decimale kmh ms tamarins littoral', run: () => window.openManipLab && window.openManipLab('vitesse') });
    window.registerCmdTool({ id: 'tool_chrono', cat: '⏱️ TBI',   icon: '⏱️', label: 'Chronomètre d’Atelier, Consigne & Feu Sonore (TBI)', kw: 'chronometre minuteur bruitometre feu sonore ilots consigne', run: openAtelierChronoModal });
    window.registerCmdTool({ id: 'pdf_cc20',    cat: '🖨️ PDF',   icon: '📄', label: 'Contrôle Commun / Mini-Brevet sur 20 points (PDF A4)', kw: 'controle commun mini brevet 20 points evaluation periode pdf', run: openControleCommunModal });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAtelierChronoModal();
      closeControleCommunModal();
    }
  });

  // Expose minimal clean API
  window.mVolShape = (s) => { volSt.shape = s; refreshManip(); };
  window.mVolSet = (k, v) => { const n = parseInt(v, 10) || 6; if (k === 'a') volSt.baseA = n; else volSt.h = n; refreshManip(); };

  window.mVitSet = (k, v) => {
    const raw = parseFloat(String(v).replace(',', '.'));
    if (isNaN(raw)) return;
    if (k === 'd') vitSt.distKm = Math.max(0.1, Math.min(1000, Math.round(raw * 10) / 10));
    else if (k === 'h') vitSt.hours = Math.max(0, Math.min(24, Math.floor(raw)));
    else vitSt.mins = Math.max(0, Math.min(59, Math.floor(raw)));
    if (vitSt.hours === 0 && vitSt.mins === 0) vitSt.mins = 1;
    refreshManip();
  };
  window.mVitPreset = (d, h, m, lbl) => { vitSt.distKm = d; vitSt.hours = h; vitSt.mins = m; vitSt.routeLabel = lbl; refreshManip(); };

  window.openAtelierChronoModal = openAtelierChronoModal;
  window.closeAtelierChronoModal = closeAtelierChronoModal;
  window.toggleAtelierChrono = toggleAtelierChrono;
  window.chrSetMin = (m) => { stopAtelierChrono(); chrSt.totalSec = m * 60; chrSt.leftSec = m * 60; renderAtelierChrono(); };
  window.chrAddMin = (m) => { chrSt.leftSec += m * 60; chrSt.totalSec = Math.max(chrSt.totalSec, chrSt.leftSec); renderAtelierChrono(); };
  window.chrReset = () => { stopAtelierChrono(); chrSt.leftSec = chrSt.totalSec; renderAtelierChrono(); };
  window.chrSetNoise = (n) => { chrSt.noise = n; renderAtelierChrono(); };
  window.chrSetInstr = (txt) => { chrSt.instruction = txt; };

  window.openControleCommunModal = openControleCommunModal;
  window.closeControleCommunModal = closeControleCommunModal;
  window.ccSetMeta = (k, v) => { if (k === 'title') ccSt.title = v; else ccSt.duration = v; };
  window.ccToggleCh = (id) => {
    const i = ccSt.selectedIds.indexOf(id);
    if (i !== -1) { if (ccSt.selectedIds.length > 1) ccSt.selectedIds.splice(i, 1); }
    else { if (ccSt.selectedIds.length >= 4) ccSt.selectedIds.shift(); ccSt.selectedIds.push(id); }
    renderControleCommunModal();
  };
  window.printControleCommunPdf = printControleCommunPdf;
})();;
/* --- END js/v168_modules.js --- */

/* --- BEGIN js/v169_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v169 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1A. ⭕ Cercle Circonscrit & Triangle Rectangle (Ch. 17 — Manipulateurs 17)
 *   1B. 🧱 Constructeur de Modèles en Barres (Ch. 19 — Manipulateurs 17)
 *   2.  👥 Générateur « Îlots & Binômes Express » (+ Rapporteur, TBI)
 *   3.  🧩 Rituel Oral « Trouve l’Intrus ! » (12 grilles 4e — TBI)
 *   4.  📘 Générateur « Mémo de Poche Pliable 4e » (PDF A4 Paysage 4 volets)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  /* ========================================================================
   * 1A. ⭕ MANIPULATEUR « CERCLE CIRCONSCRIT & TRIANGLE RECTANGLE » (CH. 17)
   * ======================================================================== */
  const cirSt = { deg: 55, radius: 5 };

  function renderCircleTab() {
    const R = cirSt.radius;
    const AB = 2 * R;
    const rad = (cirSt.deg * Math.PI) / 180;
    const cx = 220, cy = 155, rPx = 105;
    const A = { x: cx - rPx, y: cy };
    const B = { x: cx + rPx, y: cy };
    const M = { x: cx + rPx * Math.cos(rad), y: cy - rPx * Math.sin(rad) };

    // Vecteurs unitaires MA et MB pour le carré d'angle droit en M
    const vAx = A.x - M.x, vAy = A.y - M.y, lenA = Math.hypot(vAx, vAy) || 1;
    const vBx = B.x - M.x, vBy = B.y - M.y, lenB = Math.hypot(vBx, vBy) || 1;
    const uAx = (vAx / lenA) * 14, uAy = (vAy / lenA) * 14;
    const uBx = (vBx / lenB) * 14, uBy = (vBy / lenB) * 14;
    const sqPts = `${(M.x + uAx).toFixed(1)},${(M.y + uAy).toFixed(1)} ${(M.x + uAx + uBx).toFixed(1)},${(M.y + uAy + uBy).toFixed(1)} ${(M.x + uBx).toFixed(1)},${(M.y + uBy).toFixed(1)}`;

    const AM = (lenA / (2 * rPx)) * AB;
    const BM = (lenB / (2 * rPx)) * AB;
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:16px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.86rem;">
          <label style="color:#1d4ed8;">🔵 Position de M sur le cercle (${cirSt.deg}°) <input type="range" min="18" max="162" step="2" value="${cirSt.deg}" oninput="mCirSet('d',this.value)"></label>
          <label style="color:#dc2626;">🔴 Rayon R = <strong>${R} cm</strong> <input type="range" min="3" max="8" step="1" value="${R}" oninput="mCirSet('r',this.value)"></label>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCirSet('d',90)">Isocèle (90°)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCirSet('d',53)">Triplet 6-8-10</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:8px;">
          <svg viewBox="0 0 440 285" style="width:100%; max-height:275px; height:auto; display:block;">
            <!-- Cercle circonscrit -->
            <circle cx="${cx}" cy="${cy}" r="${rPx}" fill="rgba(224,242,254,0.35)" stroke="#0284c7" stroke-width="2.4"/>
            <!-- Triangle AMB -->
            <polygon points="${A.x},${A.y} ${B.x},${B.y} ${M.x.toFixed(1)},${M.y.toFixed(1)}" fill="rgba(37,99,235,0.12)" stroke="#1e293b" stroke-width="2.6"/>
            <!-- Angle droit en M -->
            <polyline points="${sqPts}" fill="none" stroke="#16a34a" stroke-width="2.6"/>
            <!-- Diamètre AB et Médiane OM en rouge -->
            <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#dc2626" stroke-width="2.6"/>
            <line x1="${cx}" y1="${cy}" x2="${M.x.toFixed(1)}" y2="${M.y.toFixed(1)}" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="6,4"/>
            <!-- Points -->
            <circle cx="${cx}" cy="${cy}" r="4.5" fill="#dc2626"/><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="13" font-weight="900" fill="#b91c1c">O (milieu)</text>
            <circle cx="${A.x}" cy="${A.y}" r="4.5" fill="#0f172a"/><text x="${A.x - 16}" y="${A.y + 5}" font-size="14" font-weight="900">A</text>
            <circle cx="${B.x}" cy="${B.y}" r="4.5" fill="#0f172a"/><text x="${B.x + 8}" y="${B.y + 5}" font-size="14" font-weight="900">B</text>
            <circle cx="${M.x.toFixed(1)}" cy="${M.y.toFixed(1)}" r="5.5" fill="#16a34a"/><text x="${M.x.toFixed(1)}" y="${(M.y - 11).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#15803d">M (90°)</text>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:14px; padding:12px;">
            <div style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">Propriété du Cercle Circonscrit</div>
            <div style="font-size:0.95rem; font-weight:900; color:#14532d; margin-top:4px;">
              M ∈ cercle de diamètre [AB] ⇒ <strong>AMB rectangle en M (90°)</strong>
            </div>
          </div>
          <div style="background:#fef2f2; border:2px solid #dc2626; border-radius:14px; padding:12px;">
            <div style="font-size:0.74rem; font-weight:900; color:#b91c1c; text-transform:uppercase;">Médiane issue de l’angle droit</div>
            <div style="font-size:0.98rem; font-weight:900; color:#7f1d1d; font-family:monospace; margin-top:4px;">
              OM = OA = OB = AB ÷ 2 = <strong>${R} cm</strong>
            </div>
          </div>
          <div style="background:#eef2ff; border:1.6px solid #818cf8; border-radius:12px; padding:10px; font-size:0.82rem; font-weight:800; color:#1e1b4b;">
            📏 AM ≈ ${fmt(AM)} cm • BM ≈ ${fmt(BM)} cm • AB = ${AB} cm<br>
            ✅ Vérif. Pythagore : AM² + BM² = <strong>${AB * AB}</strong> (= AB²)
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 1B. 🧱 MANIPULATEUR « CONSTRUCTEUR DE MODÈLES EN BARRES » (CH. 19)
   * ======================================================================== */
  const barSt = {
    mode: 'parts', // parts (k*x + b = total) | compare (B = A + diff)
    label: '🍯 Pots de miel de Paul Hermann',
    k: 3,
    b: 7,
    total: 25
  };

  function renderBarModelTab() {
    const isParts = barSt.mode === 'parts';
    const xVal = isParts
      ? (barSt.total - barSt.b) / Math.max(1, barSt.k)
      : (barSt.total - barSt.b) / 2;
    const fmt = (n) => (Math.round(n * 100) / 100).toString().replace('.', ',');

    let svgBars = '';
    if (isParts) {
      const W = 500, x0 = 20, usable = 460;
      const bRatio = Math.max(0.15, Math.min(0.45, barSt.b / Math.max(1, barSt.total)));
      const bW = Math.round(usable * bRatio);
      const xW = Math.round((usable - bW) / Math.max(1, barSt.k));
      let cells = '';
      for (let i = 0; i < barSt.k; i++) {
        cells += `<rect x="${x0 + i * xW}" y="52" width="${xW - 2}" height="44" rx="6" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.2"/>
          <text x="${x0 + i * xW + (xW - 2) / 2}" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#1e3a8a">x</text>`;
      }
      const bx = x0 + barSt.k * xW;
      cells += `<rect x="${bx}" y="52" width="${usable - barSt.k * xW}" height="44" rx="6" fill="#fde68a" stroke="#d97706" stroke-width="2.2"/>
        <text x="${bx + (usable - barSt.k * xW) / 2}" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#92400e">+ ${barSt.b}</text>`;

      svgBars = `
        <svg viewBox="0 0 ${W} 125" style="width:100%; height:auto; display:block;">
          <!-- Accolade / Total au-dessus -->
          <line x1="${x0}" y1="34" x2="${x0 + usable}" y2="34" stroke="#0f172a" stroke-width="2.2"/>
          <line x1="${x0}" y1="28" x2="${x0}" y2="40" stroke="#0f172a" stroke-width="2.2"/>
          <line x1="${x0 + usable}" y1="28" x2="${x0 + usable}" y2="40" stroke="#0f172a" stroke-width="2.2"/>
          <rect x="${W / 2 - 58}" y="18" width="116" height="24" rx="12" fill="#0f172a"/>
          <text x="${W / 2}" y="35" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fde047">Total = ${barSt.total}</text>
          ${cells}
        </svg>`;
    } else {
      // Mode comparaison : Barre A = x, Barre B = x + b, Total = 2x + b
      svgBars = `
        <svg viewBox="0 0 500 135" style="width:100%; height:auto; display:block;">
          <text x="16" y="42" font-size="12" font-weight="900" fill="#1e3a8a">Part A</text>
          <rect x="75" y="20" width="190" height="36" rx="7" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.2"/>
          <text x="170" y="43" text-anchor="middle" font-size="14" font-weight="900" fill="#1e3a8a">x</text>

          <text x="16" y="96" font-size="12" font-weight="900" fill="#15803d">Part B</text>
          <rect x="75" y="72" width="190" height="36" rx="7" fill="#bbf7d0" stroke="#16a34a" stroke-width="2.2"/>
          <text x="170" y="95" text-anchor="middle" font-size="14" font-weight="900" fill="#14532d">x</text>
          <rect x="267" y="72" width="115" height="36" rx="7" fill="#fde68a" stroke="#d97706" stroke-width="2.2"/>
          <text x="324" y="95" text-anchor="middle" font-size="13" font-weight="900" fill="#92400e">+ ${barSt.b} (écart)</text>

          <rect x="398" y="46" width="90" height="32" rx="10" fill="#0f172a"/>
          <text x="443" y="67" text-anchor="middle" font-size="12" font-weight="900" fill="#fde047">Σ = ${barSt.total}</text>
        </svg>`;
    }

    const eqTxt = isParts ? `${barSt.k}x + ${barSt.b} = ${barSt.total}` : `2x + ${barSt.b} = ${barSt.total}`;
    const step1 = isParts ? `${barSt.k}x = ${barSt.total} − ${barSt.b} = ${barSt.total - barSt.b}` : `2x = ${barSt.total} − ${barSt.b} = ${barSt.total - barSt.b}`;
    const step2 = isParts ? `x = ${barSt.total - barSt.b} ÷ ${barSt.k} = ${fmt(xVal)}` : `x = ${barSt.total - barSt.b} ÷ 2 = ${fmt(xVal)} (et B = ${fmt(xVal + barSt.b)})`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${isParts ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mBarMode('parts')">🧱 Tout / Parties (kx + b)</button>
          <button type="button" class="btn ${!isParts ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mBarMode('compare')">⚖️ Comparaison (A et A + écart)</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.75rem;" onclick="mBarPreset('parts','🍯 Pots de miel de Paul Hermann',3,7,25)">🍯 Miel</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.75rem;" onclick="mBarPreset('parts','🥟 Samoussas de Saint-Pierre',4,6,30)">🥟 Samoussas</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.75rem;" onclick="mBarPreset('compare','🍒 Letchis & Longanis',2,8,34)">🍒 Letchis</button>
        </div>
      </div>

      <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center; justify-content:center; font-size:0.84rem; font-weight:900;">
        ${isParts ? `<label>Nb parts k : <input type="number" min="2" max="6" value="${barSt.k}" style="width:52px;" onchange="mBarSet('k',this.value)"></label>` : ''}
        <label>${isParts ? 'Ajout fixe b' : 'Écart b'} : <input type="number" min="1" max="50" value="${barSt.b}" style="width:58px;" onchange="mBarSet('b',this.value)"></label>
        <label>Total : <input type="number" min="5" max="200" value="${barSt.total}" style="width:66px;" onchange="mBarSet('t',this.value)"></label>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:10px 12px;">
        <div style="font-size:0.82rem; font-weight:900; color:#1e3a8a; margin-bottom:4px;">${esc(barSt.label)}</div>
        ${svgBars}
      </div>

      <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:13px; padding:12px 15px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size:0.74rem; font-weight:900; color:#4338ca;">DU SCHÉMA EN BARRES À L’ÉQUATION</div>
          <div style="font-size:1.15rem; font-weight:900; font-family:monospace; color:#0f172a;">${esc(eqTxt)}</div>
        </div>
        <div style="font-size:0.84rem; font-weight:800; color:#14532d; text-align:right;">
          1) ${esc(step1)}<br>
          2) <strong>${esc(step2)}</strong>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 👥 GÉNÉRATEUR « ÎLOTS & BINÔMES EXPRESS » (+ RAPPORTEUR, TBI)
   * ======================================================================== */
  const ilotSt = {
    size: 4, // 2, 3, 4, 5
    groups: [],
    pickReporter: true,
    className: ''
  };

  function getPresentStudents() {
    if (typeof window.getActiveClass === 'function') {
      const cls = window.getActiveClass();
      if (cls && Array.isArray(cls.students) && cls.students.length) {
        const abs = new Set(Array.isArray(cls.absent) ? cls.absent : []);
        ilotSt.className = cls.name || 'Classe active';
        const pres = cls.students.filter(s => !abs.has(s));
        if (pres.length) return pres;
      }
    }
    ilotSt.className = 'Classe 4e';
    return Array.from({ length: 24 }, (_, i) => `Élève ${i + 1}`);
  }

  function shuffleIlots() {
    const list = getPresentStudents().slice();
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = list[i]; list[i] = list[j]; list[j] = t;
    }
    const gSize = Math.max(2, Math.min(5, ilotSt.size));
    const numGroups = Math.max(1, Math.round(list.length / gSize));
    const groups = Array.from({ length: numGroups }, () => []);
    list.forEach((stu, idx) => { groups[idx % numGroups].push(stu); });
    ilotSt.groups = groups.map((members, i) => ({
      id: i + 1,
      members,
      reporterIdx: members.length ? Math.floor(Math.random() * members.length) : 0
    }));
  }

  function openIlotsModal() {
    if (!ilotSt.groups.length) shuffleIlots();
    let ov = document.getElementById('ilotsExpressOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ilotsExpressOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:380; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeIlotsModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderIlotsModal();
  }

  function closeIlotsModal() {
    const ov = document.getElementById('ilotsExpressOverlay');
    if (ov) ov.style.display = 'none';
  }

  function printIlotsPdf() {
    if (!ilotSt.groups.length) shuffleIlots();
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Plan des Îlots — ${esc(ilotSt.className)}</title>
      <style>
        @page { size: A4 landscape; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm; }
        .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .card { border: 2px solid #1e3a8a; border-radius: 10px; padding: 10px 12px; page-break-inside: avoid; }
        .hdr { font-weight: 900; color: #1e3a8a; border-bottom: 1.4px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px; }
      </style></head><body>
      <h1 style="margin:0 0 10px 0; font-size:15pt; color:#1e3a8a;">👥 Plan des ${ilotSt.size === 2 ? 'Binômes' : 'Îlots'} — ${esc(ilotSt.className)} (Collège Paul Hermann)</h1>
      <div class="grid">
        ${ilotSt.groups.map(g => `
          <div class="card">
            <div class="hdr">${ilotSt.size === 2 ? 'Binôme' : 'Îlot'} n° ${g.id}</div>
            <ul style="margin:0; padding-left:18px; line-height:1.6; font-weight:700;">
              ${g.members.map((m, mi) => `<li>${esc(m)}${ilotSt.pickReporter && mi === g.reporterIdx ? ' <strong>🎤 (Rapporteur)</strong>' : ''}</li>`).join('')}
            </ul>
          </div>`).join('')}
      </div></body></html>`;
    const w = window.open('', '_blank', 'width=980,height=720');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderIlotsModal() {
    const ov = document.getElementById('ilotsExpressOverlay');
    if (!ov || ov.style.display === 'none') return;
    const colors = ['#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777'];
    const totalPres = ilotSt.groups.reduce((s, g) => s + g.members.length, 0);

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:980px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.52); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">👥 Îlots &amp; Binômes Express — ${esc(ilotSt.className)} (${totalPres} présents)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeIlotsModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${[[2, '👥 Binômes (2)'], [3, '🔺 Trios (3)'], [4, '🏝️ Îlots de 4'], [5, '🌟 Groupes de 5']].map(([sz, lbl]) => `
              <button type="button" class="btn ${ilotSt.size === sz ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="ilotsSetSize(${sz})">${lbl}</button>`).join('')}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn ${ilotSt.pickReporter ? 'btn-success' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="ilotsToggleRep()">🎤 Rapporteur : ${ilotSt.pickReporter ? 'ON' : 'OFF'}</button>
            <button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.82rem;" onclick="ilotsReshuffle()">🔀 Mélanger</button>
            <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.82rem;" onclick="printIlotsPdf()">🖨️ Plan A4</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:11px;">
          ${ilotSt.groups.map((g, gi) => {
            const col = colors[gi % colors.length];
            return `
              <div style="background:#f8fafc; border:2px solid ${col}; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:6px;">
                <div style="background:${col}; color:#ffffff; font-weight:900; font-size:0.9rem; padding:4px 10px; border-radius:8px; text-align:center;">
                  ${ilotSt.size === 2 ? 'Binôme' : 'Îlot'} ${g.id}
                </div>
                ${g.members.map((m, mi) => `
                  <div style="font-size:0.96rem; font-weight:800; color:#0f172a; padding:3px 6px; border-radius:7px; background:${ilotSt.pickReporter && mi === g.reporterIdx ? '#fef3c7' : '#ffffff'}; border:1px solid ${ilotSt.pickReporter && mi === g.reporterIdx ? '#f59e0b' : '#e2e8f0'}; display:flex; justify-content:space-between; align-items:center;">
                    <span>${esc(m)}</span>
                    ${ilotSt.pickReporter && mi === g.reporterIdx ? '<span title="Rapporteur du groupe" style="font-size:0.78rem; color:#92400e;">🎤</span>' : ''}
                  </div>`).join('')}
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🧩 RITUEL ORAL « TROUVE L'INTRUS ! » (12 GRILLES 4e — TBI)
   *    Chaque carte A, B, C, D peut être l'intrus si on le justifie !
   * ======================================================================== */
  const INTRUS_GRIDS_4E = [
    { theme: '± Nombres Relatifs', items: ['−12', '+9', '−4', '0'],
      reasons: [
        'A (−12) : le seul nombre à deux chiffres (ou le seul < −10).',
        'B (+9) : le seul nombre strictement positif (et le seul nombre impair).',
        'C (−4) : le seul dont la distance à zéro est un carré parfait pair (2² = 4) ou multiple de 4 non multiple de 3.',
        'D (0) : le seul qui est à la fois positif et négatif (ni strictement +, ni strictement −).'
      ] },
    { theme: '🍍 Fractions', items: ['3/4', '6/8', '5/4', '1/2'],
      reasons: [
        'A (3/4) : la seule fraction irréductible strictement comprise entre 1/2 et 1.',
        'B (6/8) : la seule fraction qui n’est PAS irréductible (elle se simplifie par 2 en 3/4).',
        'C (5/4) : la seule fraction supérieure à 1 (numérateur > dénominateur).',
        'D (1/2) : la seule fraction dont le dénominateur n’est pas un multiple de 4 (ou qui vaut exactement 0,5).'
      ] },
    { theme: '🌋 Puissances', items: ['2³', '3²', '10¹', '4²'],
      reasons: [
        'A (2³ = 8) : la seule puissance d’exposant 3 (un cube) et la seule égale à 8.',
        'B (3² = 9) : la seule qui donne un résultat impair.',
        'C (10¹ = 10) : la seule puissance de 10 (et exposant égal à 1).',
        'D (4² = 16) : la seule dont la base (4) n’est pas un nombre premier et la seule à 2 chiffres > 10.'
      ] },
    { theme: '⚖️ Expressions Littérales', items: ['3x + 6', '3(x + 2)', '3x + 2', 'x + x + x + 6'],
      reasons: [
        'A (3x + 6) : la seule écriture développée ET réduite égale à 3(x + 2).',
        'B (3(x + 2)) : la seule forme factorisée (un produit).',
        'C (3x + 2) : la seule qui n’est PAS égale aux trois autres !',
        'D (x + x + x + 6) : la seule expression non réduite (avec plusieurs termes en x).'
      ] },
    { theme: '📐 Triangles (côtés en cm)', items: ['3 ; 4 ; 5', '5 ; 5 ; 5', '5 ; 5 ; 8', '6 ; 8 ; 10'],
      reasons: [
        'A (3 ; 4 ; 5) : le seul triangle rectangle dont tous les côtés sont ≤ 5 cm.',
        'B (5 ; 5 ; 5) : le seul triangle équilatéral (3 côtés égaux).',
        'C (5 ; 5 ; 8) : le seul triangle isocèle non équilatéral (et non rectangle).',
        'D (6 ; 8 ; 10) : le seul triangle dont le périmètre dépasse 20 cm (24 cm).'
      ] },
    { theme: '🔐 Arithmétique', items: ['2', '9', '15', '25'],
      reasons: [
        'A (2) : le seul nombre pair ET le seul nombre premier de la grille.',
        'B (9) : le seul multiple de 9 (carré de 3).',
        'C (15) : le seul nombre qui n’est pas un carré parfait et qui a deux facteurs premiers distincts (3 × 5).',
        'D (25) : le seul nombre qui n’est pas divisible par 3 (sauf 2) et qui se termine par 5 en étant un carré (5²).'
      ] },
    { theme: '⚖️ Équations', items: ['2x = 10', 'x + 5 = 10', '3x − 1 = 14', '2x = 8'],
      reasons: [
        'A (2x = 10) : la seule équation de type ax = b dont la solution est 5.',
        'B (x + 5 = 10) : la seule équation sans multiplication devant x.',
        'C (3x − 1 = 14) : la seule équation en deux étapes (soustraction + multiplication).',
        'D (2x = 8) : la seule équation dont la solution n’est PAS x = 5 (ici x = 4) !'
      ] },
    { theme: '⏱️ Durées', items: ['1 h 30 min', '90 min', '1,5 h', '1,3 h'],
      reasons: [
        'A (1 h 30 min) : la seule écrite en heures et minutes.',
        'B (90 min) : la seule exprimée uniquement en minutes.',
        'C (1,5 h) : la seule écriture décimale juste égale à 1 h 30 min.',
        'D (1,3 h) : la seule qui ne vaut PAS 90 minutes (1,3 h = 1 h 18 min) !'
      ] },
    { theme: '🧊 Solides de l’Espace', items: ['Cube', 'Cylindre', 'Pyramide', 'Cône'],
      reasons: [
        'A (Cube) : le seul dont toutes les faces sont des carrés identiques.',
        'B (Cylindre) : le seul solide de révolution qui n’a pas de sommet pointu (volume sans ÷ 3).',
        'C (Pyramide) : le seul solide pointu dont toutes les faces sont des polygones.',
        'D (Cône) : le seul solide à la fois pointu (volume ÷ 3) ET possédant une base circulaire.'
      ] },
    { theme: '📊 Statistiques (séries)', items: ['10 ; 10 ; 10', '8 ; 10 ; 12', '2 ; 10 ; 18', '8 ; 9 ; 13'],
      reasons: [
        'A (10 ; 10 ; 10) : la seule série d’étendue nulle (0).',
        'B (8 ; 10 ; 12) : la seule série de 3 nombres consécutifs pairs (étendue = 4).',
        'C (2 ; 10 ; 18) : la seule série très dispersée (étendue = 16).',
        'D (8 ; 9 ; 13) : la seule dont la médiane n’est PAS 10 (médiane = 9, alors que la moyenne vaut toujours 10) !'
      ] },
    { theme: '🛍️ Pourcentages', items: ['50 %', '1/2', '0,5', '5 %'],
      reasons: [
        'A (50 %) : le seul pourcentage égal à la moitié.',
        'B (1/2) : la seule écriture fractionnaire.',
        'C (0,5) : la seule écriture décimale.',
        'D (5 %) : la seule valeur qui n’est PAS égale à 0,5 (5 % = 0,05) !'
      ] },
    { theme: '📈 Fonctions', items: ['f(x) = 3x', 'g(x) = 3x + 2', 'h(x) = x²', 'k(x) = −3x'],
      reasons: [
        'A (3x) : la seule fonction linéaire à coefficient positif.',
        'B (3x + 2) : la seule dont la droite ne passe pas par l’origine (0 ; 0).',
        'C (x²) : la seule dont la représentation graphique n’est PAS une droite (une parabole).',
        'D (−3x) : la seule fonction décroissante (coefficient négatif).'
      ] }
  ];

  const intSt = { idx: 0, showReasons: false };

  function openIntrusModal() {
    intSt.showReasons = false;
    let ov = document.getElementById('intrusRitualOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'intrusRitualOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:381; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeIntrusModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderIntrusModal();
  }

  function closeIntrusModal() {
    const ov = document.getElementById('intrusRitualOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderIntrusModal() {
    const ov = document.getElementById('intrusRitualOverlay');
    if (!ov || ov.style.display === 'none') return;
    const g = INTRUS_GRIDS_4E[intSt.idx];
    const cols = ['#2563eb', '#16a34a', '#d97706', '#7c3aed'];
    const letters = ['A', 'B', 'C', 'D'];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:860px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">🧩 Rituel Oral « Trouve l’Intrus ! » (${intSt.idx + 1} / ${INTRUS_GRIDS_4E.length}) • ${esc(g.theme)}</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="intrusNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="intrusNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="intrusRand()">🎲</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeIntrusModal()">✕</button>
          </div>
        </div>

        <div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:12px; padding:10px 14px; font-weight:800; font-size:0.9rem; color:#1e1b4b; text-align:center;">
          🗣️ Choisis une carte (A, B, C ou D) qui te semble être l’intrus et explique <strong>POURQUOI</strong> ! (Les 4 réponses sont défendables !)
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
          ${g.items.map((txt, i) => `
            <div style="background:#f8fafc; border:3px solid ${cols[i]}; border-radius:16px; padding:24px 16px; text-align:center; position:relative;">
              <span style="position:absolute; top:10px; left:12px; background:${cols[i]}; color:#ffffff; font-weight:900; padding:2px 10px; border-radius:999px; font-size:0.85rem;">${letters[i]}</span>
              <div style="font-size:clamp(1.6rem, 3.2vw, 2.3rem); font-weight:900; font-family:monospace; color:#0f172a; margin-top:8px;">${esc(txt)}</div>
            </div>`).join('')}
        </div>

        ${intSt.showReasons ? `
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:14px; padding:12px 16px; display:flex; flex-direction:column; gap:5px; font-size:0.88rem; font-weight:800; color:#14532d;">
            <div style="font-size:0.78rem; color:#15803d; text-transform:uppercase;">💡 Les 4 justifications possibles :</div>
            ${g.reasons.map(r => `<div>• ${esc(r)}</div>`).join('')}
          </div>` : ''}

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:8px 18px;" onclick="intrusToggleReasons()">
            ${intSt.showReasons ? '🙈 Masquer les pistes' : '💡 Voir les 4 justifications possibles'}
          </button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 4. 📘 GÉNÉRATEUR « MÉMO DE POCHE PLIABLE 4e » (PDF A4 PAYSAGE 4 VOLETS)
   * ======================================================================== */
  function printPocketMemoPdf() {
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Mémo de Poche Pliable — Maths 4e (Paul Hermann)</title>
      <style>
        @page { size: A4 landscape; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 8mm; font-size: 8.6pt; line-height: 1.38; }
        .grid4 { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 6mm; height: 190mm; }
        .panel { border: 1.8px dashed #64748b; border-radius: 10px; padding: 9px 11px; display: flex; flex-direction: column; gap: 5px; background: #ffffff; }
        .p-hdr { font-weight: 900; font-size: 10pt; color: #ffffff; padding: 4px 9px; border-radius: 7px; margin-bottom: 2px; }
        .box { background: #f8fafc; border: 1.2px solid #cbd5e1; border-radius: 7px; padding: 5px 8px; }
        .mono { font-family: monospace; font-weight: 900; color: #1e3a8a; }
      </style></head><body>
      <div class="grid4">
        <!-- VOLET 1 : RELATIFS & FRACTIONS -->
        <div class="panel">
          <div class="p-hdr" style="background:#1e3a8a;">1. ± Relatifs &amp; 🍍 Fractions — Mémo 4<sup>e</sup></div>
          <div class="box">
            <strong>• Addition / Soustraction (Ascenseur) :</strong> PAS de « moins par moins » !<br>
            <span class="mono">−3 − 5 = −8</span> &nbsp;|&nbsp; <span class="mono">−7 + 4 = −3</span> &nbsp;|&nbsp; <span class="mono">a − (−b) = a + b</span>
          </div>
          <div class="box">
            <strong>• Multiplication / Division (Règle des signes) :</strong><br>
            Même signe → <strong>+</strong> &nbsp;|&nbsp; Signes contraires → <strong>−</strong> &nbsp;(<span class="mono">(−4)×(−3) = +12</span>)
          </div>
          <div class="box">
            <strong>• Fractions (4 opérations) :</strong><br>
            <strong>+ / − :</strong> <u>même dénominateur obligatoire</u> (on n’ajoute JAMAIS les dénominateurs).<br>
            <strong>× :</strong> en haut × en haut, en bas × en bas (<span class="mono">a/b × c/d = ac/bd</span>).<br>
            <strong>÷ :</strong> multiplier par l’<strong>inverse</strong> (<span class="mono">a/b ÷ c/d = a/b × d/c</span>).
          </div>
        </div>

        <!-- VOLET 2 : PUISSANCES, LITTÉRAL & ÉQUATIONS -->
        <div class="panel">
          <div class="p-hdr" style="background:#0f766e;">2. 🌋 Puissances, ⚖️ Littéral &amp; Équations</div>
          <div class="box">
            <strong>• Puissances de 10 :</strong> <span class="mono">10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ</span> &nbsp;|&nbsp; <span class="mono">10ᵃ / 10ᵇ = 10ᵃ⁻ᵇ</span> &nbsp;|&nbsp; <span class="mono">10⁻ⁿ = 1/10ⁿ</span><br>
            <strong>• Notation scientifique :</strong> <span class="mono">a × 10ⁿ</span> avec <strong>1 ≤ a &lt; 10</strong> (ex : 4 500 = 4,5 × 10³).
          </div>
          <div class="box">
            <strong>• Calcul littéral :</strong><br>
            Réduire : <span class="mono">3x + 5x = 8x</span> (et non 8x²).<br>
            Développer : <span class="mono">k(a + b) = ka + kb</span> &nbsp;|&nbsp; Attention au signe « − » : <span class="mono">−3(x − 4) = −3x + 12</span>.
          </div>
          <div class="box">
            <strong>• Résoudre une équation :</strong> on fait la <u>même opération des deux côtés</u> pour isoler x.<br>
            Ex : <span class="mono">3x + 5 = 17</span> → <span class="mono">3x = 12</span> → <span class="mono">x = 12 ÷ 3 = 4</span>.
          </div>
        </div>

        <!-- VOLET 3 : PYTHAGORE, THALÈS & COSINUS -->
        <div class="panel">
          <div class="p-hdr" style="background:#b45309;">3. 📐 Pythagore, Thalès &amp; Cosinus</div>
          <div class="box">
            <strong>• Théorème de Pythagore (triangle rectangle en A) :</strong><br>
            <span class="mono">BC² = AB² + AC²</span> (Hypoténuse² = somme des carrés des deux autres côtés).<br>
            <strong>Réciproque / Contraposée :</strong> calculer séparément le carré du plus grand côté et la somme des carrés des deux autres.
          </div>
          <div class="box">
            <strong>• Théorème de Thalès (si (MN) ∥ (BC)) :</strong><br>
            <span class="mono">AM / AB = AN / AC = MN / BC</span> → produit en croix pour trouver la longueur.
          </div>
          <div class="box">
            <strong>• Cosinus d’un angle aigu (triangle rectangle) :</strong><br>
            <span class="mono">cos(Â) = Côté Adjacent ÷ Hypoténuse</span> (toujours entre 0 et 1). Touche <strong>Arccos</strong> pour un angle.
          </div>
        </div>

        <!-- VOLET 4 : VOLUMES, VITESSE, STATS & PROBAS -->
        <div class="panel">
          <div class="p-hdr" style="background:#6d28d9;">4. 🧊 Volumes, 🚗 Vitesse, 📊 Stats &amp; 🎲 Probas</div>
          <div class="box">
            <strong>• Volumes :</strong> Pavé/Cylindre = <span class="mono">Aire base × h</span> &nbsp;|&nbsp; Pyramide/Cône = <span class="mono">(Aire base × h) ÷ 3</span>.<br>
            <strong>• Contenances :</strong> <span class="mono">1 dm³ = 1 L = 1 000 cm³</span>.
          </div>
          <div class="box">
            <strong>• Vitesse moyenne :</strong> <span class="mono">v = d ÷ t</span> &nbsp;|&nbsp; <span class="mono">d = v × t</span> &nbsp;|&nbsp; <span class="mono">t = d ÷ v</span>.<br>
            <strong>Piège durées :</strong> <span class="mono">1 h 30 = 1,5 h</span> (jamais 1,3 h) • <span class="mono">1 h 15 = 1,25 h</span> • <span class="mono">km/h ÷ 3,6 = m/s</span>.
          </div>
          <div class="box">
            <strong>• Statistiques :</strong> Médiane = valeur centrale de la série <u>rangée dans l’ordre croissant</u>.<br>
            <strong>• Probabilités :</strong> <span class="mono">0 ≤ p(A) ≤ 1</span> &nbsp;|&nbsp; Événement contraire : <span class="mono">p(non A) = 1 − p(A)</span>.
          </div>
          <div style="text-align:right; font-size:7.4pt; color:#64748b; margin-top:auto;">✂️ Plier en 4 (carnet de poche) — Collège Paul Hermann (Saint-Pierre)</div>
        </div>
      </div></body></html>`;
    const w = window.open('', '_blank', 'width=1020,height=740');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'cercle', label: '⭕ Cercle & 90°',     render: renderCircleTab });
    window.registerManipTab({ id: 'barres', label: '🧱 Modèles en Barres', render: renderBarModelTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_cercle', cat: '🧱 Manip',  icon: '⭕', label: 'Cercle Circonscrit & Triangle Rectangle (Ch. 17)', kw: 'cercle circonscrit mediane angle droit 90 diametre', run: () => window.openManipLab && window.openManipLab('cercle') });
    window.registerCmdTool({ id: 'tool_barres', cat: '🧱 Manip',  icon: '🧱', label: 'Constructeur de Modèles en Barres (Ch. 19)', kw: 'modeles barres schema equation tout parties comparaison', run: () => window.openManipLab && window.openManipLab('barres') });
    window.registerCmdTool({ id: 'tool_ilots',  cat: '👥 TBI',    icon: '👥', label: 'Îlots & Binômes Express (+ Rapporteur, Plan A4)', kw: 'ilots binomes groupes rapporteur melanger classe plan', run: openIlotsModal });
    window.registerCmdTool({ id: 'tool_intrus', cat: '🧩 Rituel', icon: '🧩', label: 'Rituel Oral « Trouve l’Intrus ! » (12 grilles 4e)', kw: 'intrus oral debat 4 cartes wodb argumenter', run: openIntrusModal });
    window.registerCmdTool({ id: 'pdf_pocket',  cat: '🖨️ PDF',    icon: '📘', label: 'Mémo de Poche Pliable 4e (PDF A4 Paysage 4 volets)', kw: 'memo poche pliable carnet formules revision brevet 4e pdf', run: printPocketMemoPdf });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeIlotsModal();
      closeIntrusModal();
    }
  });

  // Expose minimal clean API
  window.mCirSet = (k, v) => { const n = parseInt(v, 10) || 55; if (k === 'd') cirSt.deg = n; else cirSt.radius = n; refreshManip(); };
  window.mBarMode = (m) => { barSt.mode = m; refreshManip(); };
  window.mBarSet = (k, v) => { const n = parseInt(v, 10) || 1; if (k === 'k') barSt.k = Math.max(2, Math.min(6, n)); else if (k === 'b') barSt.b = Math.max(1, n); else barSt.total = Math.max(5, n); refreshManip(); };
  window.mBarPreset = (m, lbl, k, b, t) => { barSt.mode = m; barSt.label = lbl; barSt.k = k; barSt.b = b; barSt.total = t; refreshManip(); };

  window.openIlotsModal = openIlotsModal;
  window.closeIlotsModal = closeIlotsModal;
  window.ilotsSetSize = (sz) => { ilotSt.size = sz; shuffleIlots(); renderIlotsModal(); };
  window.ilotsReshuffle = () => { shuffleIlots(); renderIlotsModal(); };
  window.ilotsToggleRep = () => { ilotSt.pickReporter = !ilotSt.pickReporter; renderIlotsModal(); };
  window.printIlotsPdf = printIlotsPdf;

  window.openIntrusModal = openIntrusModal;
  window.closeIntrusModal = closeIntrusModal;
  window.intrusNav = (d) => { intSt.idx = (intSt.idx + d + INTRUS_GRIDS_4E.length) % INTRUS_GRIDS_4E.length; intSt.showReasons = false; renderIntrusModal(); };
  window.intrusRand = () => { intSt.idx = Math.floor(Math.random() * INTRUS_GRIDS_4E.length); intSt.showReasons = false; renderIntrusModal(); };
  window.intrusToggleReasons = () => { intSt.showReasons = !intSt.showReasons; renderIntrusModal(); };

  window.printPocketMemoPdf = printPocketMemoPdf;
})();;
/* --- END js/v169_modules.js --- */
