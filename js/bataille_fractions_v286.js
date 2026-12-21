/* ==========================================================================
 * 🃏 BATAILLE DE FRACTIONS & COMPARATEUR VISUEL (Ch. 4 — v286)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 3 niveaux : 1) Même dénom./numér.  2) Multiples  3) Quelconques & Négatifs
 *   • 2 modes : Solo (10 manches + combo) • 2 Joueurs (face-à-face / TBI)
 *   • Correction visuelle par barres synchronisées au même dénominateur
 *     (ou droite graduée si fractions négatives) + vraies fractions .frac
 *   • Clavier : ← (gauche), = (égal), → (droite), Entrée (suivante)
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_bataille_frac_v1';
  const SOLO_ROUNDS = 10;
  const DUO_TARGET = 7;

  const LEVELS = [
    { id: 1, label: '🌱 Niv. 1 — Bases', desc: 'Même dénominateur ou même numérateur' },
    { id: 2, label: '📘 Niv. 2 — Multiples', desc: 'Un dénominateur est multiple de l’autre (5e)' },
    { id: 3, label: '📕 Niv. 3 — Défi 4e', desc: 'Dénominateurs quelconques & fractions négatives' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function fracHtml(n, d) {
    const neg = (n < 0) !== (d < 0);
    const an = Math.abs(n), ad = Math.abs(d);
    if (ad === 1) return neg ? `−${an}` : String(an);
    return `${neg ? '−' : ''}<span class="frac"><span class="num">${an}</span><span class="den">${ad}</span></span>`;
  }

  function fracPlain(n, d) {
    const neg = (n < 0) !== (d < 0);
    const an = Math.abs(n), ad = Math.abs(d);
    if (ad === 1) return `${neg ? 'moins ' : ''}${an}`;
    return `${neg ? 'moins ' : ''}${an} sur ${ad}`;
  }

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3);
    } catch (e) {}
  }

  function announce(msg) {
    try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {}
  }

  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') {
        return {
          played: Number(p.played) || 0,
          bestScore: Number(p.bestScore) || 0,
          bestStreak: Number(p.bestStreak) || 0
        };
      }
    } catch (e) {}
    return { played: 0, bestScore: 0, bestStreak: 0 };
  }

  function saveStats(s) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function generatePair(level) {
    let n1 = 1, d1 = 2, n2 = 1, d2 = 3;
    const eqRoll = Math.random();

    if (level === 1) {
      if (eqRoll < 0.2) {
        const baseD = pick([2, 3, 4, 5]);
        const baseN = rInt(1, baseD - 1);
        const k = pick([2, 3]);
        n1 = baseN; d1 = baseD; n2 = baseN * k; d2 = baseD * k;
      } else if (Math.random() < 0.55) {
        d1 = pick([5, 6, 7, 8, 9, 10, 12]); d2 = d1;
        n1 = rInt(1, d1 - 1); n2 = rInt(1, d1 - 1);
        if (n1 === n2) n2 = (n2 % (d1 - 1)) + 1;
      } else {
        n1 = rInt(1, 5); n2 = n1;
        d1 = rInt(n1 + 1, 10); d2 = rInt(n1 + 1, 10);
        if (d1 === d2) d2 = d1 + 1;
      }
    } else if (level === 2) {
      if (eqRoll < 0.22) {
        const baseD = pick([2, 3, 4, 5, 6]);
        const baseN = rInt(1, baseD - 1);
        const k = pick([2, 3, 4]);
        n1 = baseN; d1 = baseD; n2 = baseN * k; d2 = baseD * k;
      } else {
        d1 = pick([2, 3, 4, 5, 6]);
        const k = pick([2, 3, 4]);
        d2 = d1 * k;
        n1 = rInt(1, d1 - 1);
        n2 = rInt(1, d2 - 1);
        if (n1 * k === n2) n2 = n2 < d2 - 1 ? n2 + 1 : n2 - 1;
      }
    } else {
      const useNeg = Math.random() < 0.45;
      if (eqRoll < 0.18) {
        const baseD = pick([3, 4, 5, 6]);
        const baseN = rInt(1, baseD - 1);
        const k = pick([2, 3]);
        n1 = baseN; d1 = baseD; n2 = baseN * k; d2 = baseD * k;
        if (useNeg) { n1 = -n1; n2 = -n2; }
      } else {
        const denPool = [3, 4, 5, 6, 7, 8, 9, 10, 12];
        d1 = pick(denPool);
        do { d2 = pick(denPool); } while (d2 === d1);
        n1 = rInt(1, d1 + 2);
        n2 = rInt(1, d2 + 2);
        if (useNeg) {
          n1 = -n1;
          n2 = Math.random() < 0.72 ? -n2 : n2; // majorité 2 négatives pour travailler le piège
        }
      }
    }

    // Mélanger gauche/droite
    if (Math.random() < 0.5) {
      const tn = n1, td = d1;
      n1 = n2; d1 = d2; n2 = tn; d2 = td;
    }

    const cross1 = n1 * d2;
    const cross2 = n2 * d1;
    const ans = cross1 > cross2 ? 'left' : (cross2 > cross1 ? 'right' : 'eq');
    return { n1, d1, n2, d2, ans };
  }

  function svgFrac(cx, cy, num, den, fill, fSize) {
    const fs = fSize || 10.5;
    const neg = (num < 0) !== (den < 0);
    const an = Math.abs(num), ad = Math.abs(den);
    if (ad === 1) {
      return `<text x="${cx.toFixed(1)}" y="${(cy + fs * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="900" fill="${fill}">${neg ? '−' : ''}${an}</text>`;
    }
    const maxDigits = Math.max(String(an).length, String(ad).length);
    const halfW = Math.max(7, maxDigits * fs * 0.34 + 3);
    const minus = neg ? `<text x="${(cx - halfW - 4.5).toFixed(1)}" y="${(cy + fs * 0.32).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="900" fill="${fill}">−</text>` : '';
    return `<g>${minus}<text x="${cx.toFixed(1)}" y="${(cy - 2.2).toFixed(1)}" text-anchor="middle" font-size="${(fs - 0.8).toFixed(1)}" font-weight="900" fill="${fill}">${an}</text><line x1="${(cx - halfW).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + halfW).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${fill}" stroke-width="1.4"/><text x="${cx.toFixed(1)}" y="${(cy + fs - 0.4).toFixed(1)}" text-anchor="middle" font-size="${(fs - 0.8).toFixed(1)}" font-weight="900" fill="${fill}">${ad}</text></g>`;
  }

  function buildVisualCompareSvg(pair) {
    const { n1, d1, n2, d2 } = pair;
    const commonD = lcm(d1, d2);
    const e1 = n1 * (commonD / d1);
    const e2 = n2 * (commonD / d2);
    const cmpSym = e1 > e2 ? '>' : (e2 > e1 ? '<' : '=');

    // Cas avec négatif : droite graduée comparant les deux valeurs
    if (n1 < 0 || n2 < 0) {
      const v1 = n1 / d1, v2 = n2 / d2;
      const lo = Math.min(-0.5, v1, v2) - 0.35;
      const hi = Math.max(0.5, v1, v2) + 0.35;
      const span = Math.max(1, hi - lo);
      const mapX = (v) => 28 + ((v - lo) / span) * 284;
      const x0 = mapX(0), x1 = mapX(v1), x2 = mapX(v2);
      return `<svg viewBox="0 0 340 112" class="bf-corr-svg" role="img" aria-label="Comparaison sur droite graduée">
        <line x1="18" y1="62" x2="322" y2="62" stroke="#334155" stroke-width="2.4"/>
        <polygon points="322,62 314,57 314,67" fill="#334155"/>
        <line x1="${x0.toFixed(1)}" y1="53" x2="${x0.toFixed(1)}" y2="71" stroke="#0f172a" stroke-width="2.2"/>
        <text x="${x0.toFixed(1)}" y="85" text-anchor="middle" font-size="10.5" font-weight="900" fill="#475569">0</text>
        <circle cx="${x1.toFixed(1)}" cy="62" r="6" fill="#2563eb" stroke="#fff" stroke-width="1.8"/>
        ${svgFrac(x1, 41, e1, commonD, '#1d4ed8', 10)}
        <circle cx="${x2.toFixed(1)}" cy="62" r="6" fill="#d97706" stroke="#fff" stroke-width="1.8"/>
        ${svgFrac(x2, 18, e2, commonD, '#b45309', 10)}
        <text x="170" y="103" text-anchor="middle" font-size="9.8" font-weight="800" fill="#334155">Plus à droite sur l’axe = plus grand (${cmpSym})</text>
      </svg>`;
    }

    // Cas positif : 2 barres synchronisées (échelle commune max(1, n1/d1, n2/d2))
    const maxUnits = Math.max(1, Math.ceil(Math.max(n1 / d1, n2 / d2)));
    const W = 236;
    const drawBar = (y, num, den, eqNum, col, bg) => {
      const unitW = W / maxUnits;
      const totSub = commonD * maxUnits;
      const subW = W / totSub;
      let segs = '';
      // Remplissage
      const fillW = Math.max(0, Math.min(W, (num / den) * unitW));
      segs += `<rect x="78" y="${y}" width="${fillW.toFixed(1)}" height="24" rx="4" fill="${col}" fill-opacity="0.82"/>`;
      // Subdivisions communes si lisibles (<= 24)
      if (totSub <= 24) {
        for (let i = 1; i < totSub; i++) {
          const sx = 78 + i * subW;
          segs += `<line x1="${sx.toFixed(1)}" y1="${y}" x2="${sx.toFixed(1)}" y2="${y + 24}" stroke="rgba(255,255,255,0.75)" stroke-width="1.2"/>`;
        }
      }
      // Traits d'unités entières
      for (let u = 1; u < maxUnits; u++) {
        const ux = 78 + u * unitW;
        segs += `<line x1="${ux.toFixed(1)}" y1="${y - 3}" x2="${ux.toFixed(1)}" y2="${y + 27}" stroke="#0f172a" stroke-width="2.2"/>`;
      }
      return `
        ${svgFrac(44, y + 12, eqNum, commonD, col, 10.5)}
        <rect x="78" y="${y}" width="${W}" height="24" rx="4" fill="${bg}" stroke="#cbd5e1" stroke-width="1"/>
        ${segs}
        <rect x="78" y="${y}" width="${W}" height="24" rx="4" fill="none" stroke="#1e293b" stroke-width="1.6"/>`;
    };

    return `<svg viewBox="0 0 340 102" class="bf-corr-svg" role="img" aria-label="Barres comparatives au même dénominateur">
      ${drawBar(14, n1, d1, e1, '#2563eb', '#eff6ff')}
      ${drawBar(50, n2, d2, e2, '#d97706', '#fffbeb')}
      <text x="148" y="92" text-anchor="end" font-size="10" font-weight="800" fill="#334155">Même dénom. (${commonD}) :</text>${svgFrac(172, 88, e1, commonD, '#1d4ed8', 9.5)}<text x="198" y="92" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">${cmpSym}</text>${svgFrac(224, 88, e2, commonD, '#b45309', 9.5)}
    </svg>`;
  }

  function buildExplainHtml(pair) {
    const { n1, d1, n2, d2 } = pair;
    const commonD = lcm(d1, d2);
    const e1 = n1 * (commonD / d1);
    const e2 = n2 * (commonD / d2);
    const sym = e1 > e2 ? '&gt;' : (e2 > e1 ? '&lt;' : '=');
    const sameDen = d1 === d2;
    const sameNum = n1 === n2 && n1 > 0;

    if (sameDen) {
      return `Même dénominateur (${d1}) : on compare les numérateurs → ${fracHtml(n1, d1)} <strong>${sym}</strong> ${fracHtml(n2, d2)}.`;
    }
    if (sameNum) {
      return `Même numérateur positif (${n1}) : plus le dénominateur est petit, plus les parts sont grandes → ${fracHtml(n1, d1)} <strong>${sym}</strong> ${fracHtml(n2, d2)}.`;
    }
    return `Au même dénominateur <strong>${commonD}</strong> : ${fracHtml(n1, d1)} = ${fracHtml(e1, commonD)} et ${fracHtml(n2, d2)} = ${fracHtml(e2, commonD)} → ${fracHtml(n1, d1)} <strong>${sym}</strong> ${fracHtml(n2, d2)}.`;
  }

  const st = {
    targetId: 'stuBatailleFracWrap',
    level: 2,
    mode: 'solo', // 'solo' | 'duo'
    phase: 'play', // 'play' | 'end'
    round: 1,
    score: 0,
    streak: 0,
    p1Score: 0,
    p2Score: 0,
    curTurn: 1,
    pair: null,
    picked: null, // 'left' | 'eq' | 'right'
    isOk: false,
    feedback: '',
    stats: loadStats()
  };

  function startMatch(opts) {
    if (opts && opts.level) st.level = opts.level;
    if (opts && opts.mode) st.mode = opts.mode;
    st.phase = 'play';
    st.round = 1;
    st.score = 0;
    st.streak = 0;
    st.p1Score = 0;
    st.p2Score = 0;
    st.curTurn = 1;
    st.picked = null;
    st.feedback = '';
    st.pair = generatePair(st.level);
    renderUI();
  }

  function answerChoice(choice) {
    if (st.phase !== 'play' || !st.pair || st.picked !== null) return;
    st.picked = choice;
    st.isOk = choice === st.pair.ans;

    if (st.isOk) {
      if (st.mode === 'solo') {
        st.score++;
        st.streak++;
        st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      } else {
        if (st.curTurn === 1) st.p1Score++; else st.p2Score++;
      }
      st.feedback = `✅ Exact ! ${buildExplainHtml(st.pair)}`;
      beep(880, 0.11);
      announce('Bonne réponse !');
    } else {
      if (st.mode === 'solo') st.streak = 0;
      const winLbl = st.pair.ans === 'left' ? fracPlain(st.pair.n1, st.pair.d1) : (st.pair.ans === 'right' ? fracPlain(st.pair.n2, st.pair.d2) : 'égalité');
      st.feedback = `❌ Raté ! ${buildExplainHtml(st.pair)}`;
      beep(220, 0.14);
      announce(`Incorrect, la bonne réponse était ${winLbl}`);
    }
    renderUI();
  }

  function nextRound() {
    if (st.mode === 'solo') {
      if (st.round >= SOLO_ROUNDS) {
        st.phase = 'end';
        st.stats.played++;
        const pct = Math.round((st.score / SOLO_ROUNDS) * 100);
        st.stats.bestScore = Math.max(st.stats.bestScore, st.score);
        saveStats(st.stats);
        beep(940, 0.18);
        try {
          if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
          if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_bataille_frac', 30, pct);
          if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
            window.PH_CLOUD.logActivity('BATAILLE_FRAC', `LVL_${st.level}`, st.score, SOLO_ROUNDS, pct);
          }
          if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
          if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        } catch (e) {}
        renderUI();
        return;
      }
      st.round++;
    } else {
      if (st.p1Score >= DUO_TARGET || st.p2Score >= DUO_TARGET) {
        st.phase = 'end';
        beep(940, 0.18);
        renderUI();
        return;
      }
      st.curTurn = st.curTurn === 1 ? 2 : 1;
    }
    st.picked = null;
    st.feedback = '';
    st.pair = generatePair(st.level);
    renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.pair) startMatch();

    if (st.phase === 'end') {
      const msg = st.mode === 'solo'
        ? `Score final : ${st.score} / ${SOLO_ROUNDS} (${Math.round((st.score / SOLO_ROUNDS) * 100)} %)`
        : (st.p1Score > st.p2Score ? `🏆 Joueur 1 remporte la bataille (${st.p1Score} – ${st.p2Score}) !` : `🏆 Joueur 2 remporte la bataille (${st.p2Score} – ${st.p1Score}) !`);
      host.innerHTML = `
        <div class="bf-end-card">
          <div style="font-size:2.6rem;">🏆🃏</div>
          <div style="font-size:1.3rem; font-weight:900;">${msg}</div>
          ${st.mode === 'solo' ? `<div style="font-size:0.86rem; font-weight:800; color:#15803d;">⭐ +30 XP enregistrés • Record : ${st.stats.bestScore}/${SOLO_ROUNDS}</div>` : ''}
          <div style="display:flex; gap:9px; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_BAT_FRAC.restart()">🔁 Rejouer</button>
            <button type="button" class="btn btn-secondary" onclick="window.PH_BAT_FRAC.setMode('${st.mode === 'solo' ? 'duo' : 'solo'}')">${st.mode === 'solo' ? '👥 Passer en 2 Joueurs' : '👤 Passer en Solo'}</button>
          </div>
        </div>`;
      return;
    }

    const p = st.pair;
    const answered = st.picked !== null;
    const cardCls = (side) => {
      if (!answered) return '';
      if (p.ans === side) return 'is-win';
      if (st.picked === side && p.ans !== side) return 'is-lose';
      return 'is-dim';
    };

    host.innerHTML = `
      <div class="bf-topbar">
        <div>
          <strong style="font-size:1.04rem;">🃏 Bataille de Fractions</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Clique sur la plus grande fraction (ou « = » si elles sont égales) !</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          ${st.mode === 'solo'
            ? `<span class="passport-pill" style="background:#eef2ff; color:#312e81;">Manche ${st.round}/${SOLO_ROUNDS}</span>
               <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.score}</span>
               ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}`
            : `<span class="passport-pill" style="background:#dbeafe; color:#1e3a8a;">🔵 J1 : ${st.p1Score}/${DUO_TARGET}</span>
               <span class="passport-pill" style="background:#ffedd5; color:#9a3412;">🟠 J2 : ${st.p2Score}/${DUO_TARGET}</span>`}
        </div>
      </div>

      <div class="bf-controls">
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          ${LEVELS.map(lv => `<button type="button" class="btn ${st.level === lv.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" title="${esc(lv.desc)}" onclick="window.PH_BAT_FRAC.setLevel(${lv.id})">${lv.label}</button>`).join('')}
        </div>
        <div style="display:flex; gap:5px;">
          <button type="button" class="btn ${st.mode === 'solo' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.76rem;" onclick="window.PH_BAT_FRAC.setMode('solo')">👤 Solo</button>
          <button type="button" class="btn ${st.mode === 'duo' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.76rem;" onclick="window.PH_BAT_FRAC.setMode('duo')">👥 2 Joueurs</button>
        </div>
      </div>

      ${st.mode === 'duo' ? `<div style="text-align:center; font-size:0.86rem; font-weight:900; color:${st.curTurn === 1 ? '#2563eb' : '#ea580c'};">🎯 Tour du Joueur ${st.curTurn} (premier à ${DUO_TARGET} pts)</div>` : ''}

      <div class="bf-arena">
        <button type="button" class="bf-card ${cardCls('left')}" ${answered ? 'disabled' : ''} aria-label="Fraction de gauche : ${fracPlain(p.n1, p.d1)}" onclick="window.PH_BAT_FRAC.pick('left')">
          <span class="bf-card-tag">Gauche (←)</span>
          <span class="bf-frac-big">${fracHtml(p.n1, p.d1)}</span>
        </button>
        <button type="button" class="bf-eq-btn ${cardCls('eq')}" ${answered ? 'disabled' : ''} aria-label="Les deux fractions sont égales" onclick="window.PH_BAT_FRAC.pick('eq')">
          <strong>=</strong>
          <span>Égales</span>
        </button>
        <button type="button" class="bf-card ${cardCls('right')}" ${answered ? 'disabled' : ''} aria-label="Fraction de droite : ${fracPlain(p.n2, p.d2)}" onclick="window.PH_BAT_FRAC.pick('right')">
          <span class="bf-card-tag">Droite (→)</span>
          <span class="bf-frac-big">${fracHtml(p.n2, p.d2)}</span>
        </button>
      </div>

      ${answered ? `
        <div class="bf-feedback ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">
          <div style="font-size:0.9rem; font-weight:900; text-align:center;">${st.feedback}</div>
          ${buildVisualCompareSvg(p)}
          <div style="text-align:center;">
            <button type="button" class="btn btn-primary" style="padding:8px 20px; font-weight:900;" onclick="window.PH_BAT_FRAC.next()">${(st.mode === 'solo' && st.round >= SOLO_ROUNDS) || (st.mode === 'duo' && (st.p1Score >= DUO_TARGET || st.p2Score >= DUO_TARGET)) ? 'Voir le bilan →' : 'Manche suivante →'}</button>
          </div>
        </div>` : `<div style="text-align:center; font-size:0.76rem; font-weight:700; color:var(--text-muted,#64748b);">Astuce clavier : <strong>←</strong> gauche • <strong>=</strong> égales • <strong>→</strong> droite</div>`}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phBatailleFracOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(defaultLevel) {
    if (defaultLevel) st.level = defaultLevel;
    let ov = document.getElementById('phBatailleFracOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phBatailleFracOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Bataille de Fractions');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:486; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card bf-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">🃏 Bataille de Fractions &amp; Comparateur Visuel (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Bataille de Fractions" onclick="window.PH_BAT_FRAC.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phBatailleFracTbiHost" class="bf-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phBatailleFracTbiHost');
  }

  if (!window.__PH_BF_KB_BOUND) {
    window.__PH_BF_KB_BOUND = true;
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const host = document.getElementById(st.targetId);
      if (!host || host.offsetParent === null || st.phase !== 'play') return;
      const calcEl = document.getElementById('calcWidget');
      if (calcEl && calcEl.classList.contains('open')) return;
      if (st.picked === null) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); answerChoice('left'); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); answerChoice('right'); }
        else if (e.key === '=' || e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); answerChoice('eq'); }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        nextRound();
      }
    });
  }

  window.PH_BAT_FRAC = {
    generatePair,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    pick: answerChoice,
    next: nextRound,
    restart: () => startMatch(),
    setLevel: (lvl) => startMatch({ level: lvl }),
    setMode: (m) => startMatch({ mode: m })
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_bataille_frac_v286',
      cat: '🃏 Jeux',
      icon: '🃏',
      label: 'Bataille de Fractions & Comparateur Visuel (Solo / 2 Joueurs TBI)',
      kw: 'bataille fractions comparer plus grand denominateur barres negatifs jeu 4e',
      run: () => openTbiModal(2)
    });
  }
})();
