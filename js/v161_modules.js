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

  let activeTab = 'splat'; // splat | tiles | tokens | fracpow + extra tabs
  const extraManipTabs = [];
  window.registerManipTab = function (tabObj) {
    if (tabObj && tabObj.id && !extraManipTabs.some(t => t.id === tabObj.id)) extraManipTabs.push(tabObj);
  };
  window.refreshManipLab = function () { renderManipLab(); };

  function ensureManipModal() {
    let ov = document.getElementById('manipLabOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'manipLabOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:365; background:rgba(15,23,42,0.75); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeManipLab(); });
      document.body.appendChild(ov);
    }
    return ov;
  }

  function openManipLab(tab) {
    if (tab) activeTab = tab;
    const ov = ensureManipModal();
    ov.style.display = 'flex';
    renderManipLab();
  }

  function closeManipLab() {
    const ov = document.getElementById('manipLabOverlay');
    if (ov) ov.style.display = 'none';
  }

  /* ========================================================================
   * 1. 🎨 SPLAT! & ÉQUASPLAT 4e
   * ======================================================================== */
  const splat = {
    level: 2, // 1: x + b = total | 2: a·x + b = total | 3: a·x + b = c·x + d
    xVal: 4,
    a: 2, b: 5, c: 0, d: 13,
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
    splat.lifted = false;
    splat.guess = '';
    splat.feedback = '';
    renderManipLab();
  }

  function renderDotsHtml(n, color) {
    let html = '';
    for (let i = 0; i < n; i++) {
      html += `<span style="display:inline-block; width:20px; height:20px; border-radius:999px; background:${color}; border:2px solid #0f172a; margin:3px; box-shadow:0 2px 4px rgba(0,0,0,0.18);"></span>`;
    }
    return html;
  }

  function renderSplatBlob(count, xVal, lifted) {
    let html = '';
    for (let i = 0; i < count; i++) {
      if (lifted) {
        html += `<div style="display:inline-flex; flex-wrap:wrap; align-items:center; justify-content:center; min-width:74px; max-width:110px; min-height:58px; padding:6px; border-radius:26px; background:rgba(37,99,235,0.14); border:2.5px dashed #2563eb; margin:4px;">${renderDotsHtml(xVal, '#3b82f6')}</div>`;
      } else {
        html += `<div style="display:inline-flex; align-items:center; justify-content:center; width:82px; height:64px; border-radius:42% 58% 48% 52% / 54% 44% 56% 46%; background:linear-gradient(135deg,#1d4ed8,#4f46e5); color:#ffffff; font-weight:900; font-size:1.3rem; margin:4px; box-shadow:0 6px 14px rgba(29,78,216,0.35); border:2.5px solid #1e1b4b;">x</div>`;
      }
    }
    return html;
  }

  function checkSplatGuess() {
    const v = parseInt(String(splat.guess).trim(), 10);
    if (isNaN(v)) return;
    if (v === splat.xVal) {
      splat.lifted = true;
      splat.feedback = `🎉 Bravo ! Chaque tache SPLAT! cachait bien ${splat.xVal} jetons.`;
      beep(880, 0.14);
    } else {
      splat.feedback = `❌ Pas ${v}… Astuce : enlève d’abord les jetons visibles des deux côtés, puis partage équitablement entre les taches !`;
      beep(220, 0.13);
    }
    renderManipLab();
  }

  function renderSplatTab() {
    const eqText = splat.level === 3
      ? `${splat.a === 1 ? '' : splat.a}x + ${splat.b} = ${splat.c === 1 ? '' : splat.c}x + ${splat.d}`
      : `${splat.a === 1 ? '' : splat.a}x + ${splat.b} = ${splat.d}`;

    const stageHtml = splat.level === 3 ? `
      <div style="display:grid; grid-template-columns:1fr auto 1fr; gap:10px; align-items:center; background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:16px;">
        <div style="text-align:center;">
          <div style="font-size:0.78rem; font-weight:900; color:#475569; margin-bottom:6px;">CÔTÉ GAUCHE</div>
          <div>${renderSplatBlob(splat.a, splat.xVal, splat.lifted)}</div>
          <div style="margin-top:6px;">${renderDotsHtml(splat.b, '#f59e0b')}</div>
        </div>
        <div style="font-size:2rem; font-weight:900; color:#16a34a; background:#dcfce7; width:46px; height:46px; border-radius:999px; display:flex; align-items:center; justify-content:center; border:2px solid #16a34a;">=</div>
        <div style="text-align:center;">
          <div style="font-size:0.78rem; font-weight:900; color:#475569; margin-bottom:6px;">CÔTÉ DROIT</div>
          <div>${renderSplatBlob(splat.c, splat.xVal, splat.lifted)}</div>
          <div style="margin-top:6px;">${renderDotsHtml(splat.d, '#f59e0b')}</div>
        </div>
      </div>` : `
      <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:18px; text-align:center;">
        <div style="display:inline-block; background:#0f172a; color:#fde047; font-weight:900; font-size:1.15rem; padding:5px 18px; border-radius:999px; margin-bottom:12px;">
          Total sur le plateau : ${splat.d} jetons
        </div>
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:12px;">
          <div>${renderSplatBlob(splat.a, splat.xVal, splat.lifted)}</div>
          <div style="max-width:260px;">${renderDotsHtml(splat.b, '#f59e0b')}</div>
        </div>
      </div>`;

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
          <strong style="font-size:0.88rem;">Combien de jetons sous chaque tache ?</strong>
          <input type="number" style="width:76px; padding:6px 9px; border:2px solid #cbd5e1; border-radius:8px; font-weight:900; font-size:0.95rem;" value="${esc(splat.guess)}" oninput="mSplatGuess(this.value)" onkeydown="if(event.key==='Enter') mSplatCheck()">
          <button type="button" class="btn btn-success" style="padding:6px 13px;" onclick="mSplatCheck()">✅ Vérifier</button>
        </div>
        <button type="button" class="btn btn-primary" style="background:#7c3aed; border-color:#7c3aed; padding:7px 14px;" onclick="mSplatToggleLift()">${splat.lifted ? '🎨 Remettre la tache' : '👀 Soulever la tache'}</button>
      </div>
      ${splat.feedback ? `<div style="font-weight:800; font-size:0.9rem; padding:9px 13px; border-radius:10px; background:${splat.lifted ? '#f0fdf4' : '#fef2f2'}; color:${splat.lifted ? '#14532d' : '#991b1b'}; border:1.5px solid ${splat.lifted ? '#16a34a' : '#dc2626'};">${esc(splat.feedback)}</div>` : ''}`;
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
   * 3. 🔴🟢 JETONS DE RELATIFS & PAIRES NULLES (LIBRE + DÉFI)
   * ======================================================================== */
  const tok = {
    pos: 3, neg: 5,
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
    tok.fb = `Modélise ${expr} sur le plateau (ajoute des jetons ou des paires nulles), puis clique sur « Vérifier » !`;
    renderManipLab();
  }

  function renderTokensTab() {
    const pairs = Math.min(tok.pos, tok.neg);
    const val = tok.pos - tok.neg;
    const drawTokens = (n, sign, bg, bd) => {
      let s = '';
      for (let i = 0; i < n; i++) {
        s += `<span style="display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; border-radius:999px; background:${bg}; border:2.5px solid ${bd}; color:#ffffff; font-weight:900; font-size:1.2rem; margin:4px; box-shadow:0 3px 6px rgba(0,0,0,0.16);">${sign}</span>`;
      }
      return s;
    };

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" onclick="mTokAdd(1,0)" style="background:#dcfce7; border:1.8px solid #16a34a; color:#14532d; font-weight:900; padding:6px 12px; border-radius:9px; cursor:pointer; font-family:inherit;">+ Jeton vert (+1)</button>
          <button type="button" onclick="mTokAdd(0,1)" style="background:#fee2e2; border:1.8px solid #dc2626; color:#991b1b; font-weight:900; padding:6px 12px; border-radius:9px; cursor:pointer; font-family:inherit;">+ Jeton rouge (−1)</button>
          <button type="button" onclick="mTokAdd(1,1)" style="background:#f1f5f9; border:1.8px solid #475569; color:#0f172a; font-weight:900; padding:6px 12px; border-radius:9px; cursor:pointer; font-family:inherit;">⊕ Ajouter 1 paire nulle (+1 / −1)</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="background:#7c3aed; border-color:#7c3aed; padding:6px 12px;" onclick="mTokCancel()">✨ Annuler paires nulles (${pairs})</button>
          <button type="button" class="btn btn-success" style="padding:6px 12px;" onclick="mTokNewChal()">🎯 Défi aléatoire</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 10px;" onclick="mTokReset()">↺ Zéro</button>
        </div>
      </div>

      ${tok.challenge ? `
        <div style="background:#fffbeb; border:2px solid #f59e0b; border-radius:12px; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:1.05rem; color:#78350f;">🎯 Défi : ${esc(tok.challenge.expr)} = ?</strong>
          <button type="button" class="btn btn-primary" onclick="mTokCheckChal()">✅ Vérifier mon plateau</button>
        </div>` : ''}

      <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:16px; min-height:130px; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px;">
        ${drawTokens(tok.pos, '+', '#16a34a', '#14532d')}
        ${drawTokens(tok.neg, '−', '#dc2626', '#7f1d1d')}
        ${(tok.pos + tok.neg === 0) ? '<span style="color:#64748b; font-weight:800;">Plateau vide (= 0)</span>' : ''}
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
   * 4. 📐 PRODUIT DE FRACTIONS PAR AIRE & PUISSANCES PAR DÉCOUPAGE
   * ======================================================================== */
  const fp = {
    a: 2, b: 3, c: 3, d: 4,
    powBase: 2, powN: 3
  };

  function renderFracPowTab() {
    // SVG Produit de fractions (a/b) x (c/d)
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
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; font-weight:800; font-size:0.86rem;">
            <label>a/b : <input type="number" min="1" max="${fp.b}" value="${fp.a}" style="width:44px;" onchange="mFpSet('a',this.value)"> / <input type="number" min="2" max="8" value="${fp.b}" style="width:44px;" onchange="mFpSet('b',this.value)"></label>
            <span>×</span>
            <label>c/d : <input type="number" min="1" max="${fp.d}" value="${fp.c}" style="width:44px;" onchange="mFpSet('c',this.value)"> / <input type="number" min="2" max="8" value="${fp.d}" style="width:44px;" onchange="mFpSet('d',this.value)"></label>
          </div>
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-width:270px; height:auto; margin:0 auto; display:block; border-radius:8px; overflow:hidden;">${cells}</svg>
          <div style="text-align:center; font-weight:900; font-size:1.05rem; color:#5b21b6; background:#ede9fe; border-radius:10px; padding:8px;">
            ${fp.a}/${fp.b} × ${fp.c}/${fp.d} = <span style="font-size:1.25rem;">${fp.a * fp.c}/${fp.b * fp.d}</span>
            <div style="font-size:0.76rem; font-weight:700; color:#4c1d95;">${fp.a * fp.c} cases violettes sur ${fp.b * fp.d} parts égales</div>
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

    const tabs = [
      ['splat',   '🎨 SPLAT!'],
      ['tiles',   '🧱 Tuiles'],
      ['tokens',  '🔴🟢 Relatifs'],
      ['fracpow', '📐 Fractions / Puissances'],
      ...extraManipTabs.map(t => [t.id, t.label])
    ];

    let inner = '';
    const extraMatch = extraManipTabs.find(t => t.id === activeTab);
    if (extraMatch && typeof extraMatch.render === 'function') inner = extraMatch.render();
    else if (activeTab === 'splat') inner = renderSplatTab();
    else if (activeTab === 'tiles') inner = renderTilesTab();
    else if (activeTab === 'tokens') inner = renderTokensTab();
    else inner = renderFracPowTab();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:920px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🧱 Manipulateurs Visuels 4<sup>e</sup> (TBI &amp; Autonomie)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeManipLab()">✕ Fermer</button>
        </div>

        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${tabs.map(([id, lbl]) => `
            <button type="button" class="btn ${activeTab === id ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.84rem;" onclick="openManipLab('${id}')">${lbl}</button>`).join('')}
        </div>

        <div style="display:flex; flex-direction:column; gap:11px;">${inner}</div>
      </div>`;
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
  window.mSplatToggleLift = () => { splat.lifted = !splat.lifted; renderManipLab(); };
  window.mSplatToggleEq = () => { splat.showEq = !splat.showEq; renderManipLab(); };

  window.mTileAdd = (k, d) => { tiles[k] = Math.max(0, Math.min(12, (tiles[k] || 0) + d)); renderManipLab(); };
  window.mTileMerge = mergeTileZeroPairs;
  window.mTileReset = () => { tiles.px2 = tiles.nx2 = tiles.px = tiles.nx = tiles.p1 = tiles.n1 = 0; renderManipLab(); };

  window.mTokAdd = (dp, dn) => { tok.pos = Math.min(16, tok.pos + dp); tok.neg = Math.min(16, tok.neg + dn); renderManipLab(); };
  window.mTokCancel = () => { const m = Math.min(tok.pos, tok.neg); tok.pos -= m; tok.neg -= m; if (m > 0) beep(780, 0.12); renderManipLab(); };
  window.mTokReset = () => { tok.pos = 0; tok.neg = 0; tok.challenge = null; tok.fb = ''; renderManipLab(); };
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
})();
