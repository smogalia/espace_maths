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
})();
