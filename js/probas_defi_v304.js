/* ==========================================================================
 * 🎲 DÉFI PROBABILITÉS : URNE, CONTRAIRE, 2 ÉPREUVES & ∩/∪ — CH. 9 (v302 / v304)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Équiprobabilité (Urne/Roue) • Événement contraire 1−p(A)
 *     • Expérience à 2 épreuves (Tableau SVG) • Notations A∩B (ET) / A∪B (OU)
 *   • Saisie souple (fraction a/b, décimal ou %) + vraies fractions .frac
 *   • Option 🇬🇧 DNL (OFF par défaut + audio en-GB), +25 XP, Heatmap, Cloud & RGAA
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_probas_stats_v1';
  const MODES = [
    { id: 'mix',       label: '🔀 Mix (4 modes)' },
    { id: 'equip',     label: '🎲 Urne & Roue' },
    { id: 'contraire', label: '🔄 Contraire 1−p(A)' },
    { id: 'deux',      label: '🌳 2 Épreuves' },
    { id: 'ensembles', label: '∩∪ A∩B / A∪B' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtFr = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',');

  function fracHtml(n, d) {
    const g = gcd(n, d);
    const rn = n / g, rd = d / g;
    if (rd === 1) return String(rn);
    return `<span class="frac"><span class="num">${rn}</span><span class="den">${rd}</span></span>`;
  }

  function rawFracHtml(n, d) {
    return `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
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

  function speakEn(txt) {
    try {
      if (window.PH_DNL_LEX && window.PH_DNL_LEX.speakEn) {
        window.PH_DNL_LEX.speakEn(txt);
        return;
      }
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(txt || ''));
      u.lang = 'en-GB';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') {
        return { ok: Number(p.ok) || 0, total: Number(p.total) || 0, bestStreak: Number(p.bestStreak) || 0 };
      }
    } catch (e) {}
    return { ok: 0, total: 0, bestStreak: 0 };
  }

  function saveStats(s) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
  }

  // Parse a probability entered as "a/b", "0,4", "0.4", or "40%" -> number in [0, 1] or NaN
  function parseProbaInput(raw) {
    let s = String(raw == null ? '' : raw).trim().replace(/\s+/g, '').replace(/,/g, '.');
    if (!s) return { val: NaN, isFrac: false, rawNum: 0, rawDen: 1 };
    const mPct = s.match(/^(\d+(?:\.\d+)?)%$/);
    if (mPct) return { val: parseFloat(mPct[1]) / 100, isFrac: false, rawNum: 0, rawDen: 1 };
    const mFrac = s.match(/^(\d+)\/(\d+)$/);
    if (mFrac) {
      const n = parseInt(mFrac[1], 10), d = parseInt(mFrac[2], 10);
      if (!d) return { val: NaN, isFrac: false, rawNum: 0, rawDen: 1 };
      return { val: n / d, isFrac: true, rawNum: n, rawDen: d };
    }
    if (/^\d+(?:\.\d+)?$/.test(s)) {
      return { val: parseFloat(s), isFrac: false, rawNum: 0, rawDen: 1 };
    }
    return { val: NaN, isFrac: false, rawNum: 0, rawDen: 1 };
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['equip', 'contraire', 'deux', 'ensembles']) : forcedMode;

    // 1. ÉQUIPROBABILITÉ (URNE DE BOULES COLORÉES)
    if (m === 'equip') {
      const urns = [
        { r: 3, b: 5, v: 2, tot: 10 },
        { r: 4, b: 2, v: 6, tot: 12 },
        { r: 2, b: 4, v: 2, tot: 8  },
        { r: 3, b: 3, v: 3, tot: 9  },
        { r: 5, b: 3, v: 2, tot: 10 },
        { r: 2, b: 3, v: 1, tot: 6  }
      ];
      const u = pick(urns);
      const target = pick([
        { key: 'r', fr: 'rouge', en: 'red', n: u.r },
        { key: 'b', fr: 'bleue', en: 'blue', n: u.b },
        { key: 'v', fr: 'verte', en: 'green', n: u.v }
      ]);
      const g = gcd(target.n, u.tot);
      const simStr = g > 1 ? ` = ${fracHtml(target.n, u.tot)}` : '';
      return {
        kind: 'equip',
        urn: u,
        targetKey: target.key,
        fav: target.n,
        tot: u.tot,
        ansVal: target.n / u.tot,
        trapVal: null, trapMsg: '',
        promptFr: `Une urne opaque contient <strong>${u.r} boules rouges</strong>, <strong>${u.b} bleues</strong> et <strong>${u.v} vertes</strong>. On tire 1 boule au hasard. Quelle est la probabilité d’obtenir une boule <strong>${target.fr}</strong> ?`,
        promptEn: `A bag contains ${u.r} red, ${u.b} blue and ${u.v} green balls. One ball is picked at random. What is the probability of picking a ${target.en} ball?`,
        hint: `Calcule d’abord le nombre TOTAL de boules (${u.r} + ${u.b} + ${u.v} = ${u.tot}), puis fais : favorables ÷ total !`,
        explain: `Total = ${u.tot} boules, dont ${target.n} ${target.fr}${target.n > 1 ? 's' : ''} → p = ${rawFracHtml(target.n, u.tot)}${simStr} (≈ ${fmtFr((target.n / u.tot) * 100)} %).`
      };
    }

    // 2. ÉVÉNEMENT CONTRAIRE p(non A) = 1 − p(A)
    if (m === 'contraire') {
      const form = pick(['dec', 'pct', 'frac']);
      if (form === 'dec') {
        const pA = pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.65, 0.7, 0.85]);
        const ans = Math.round((1 - pA) * 100) / 100;
        return {
          kind: 'contraire',
          pA, ansVal: ans,
          pALbl: fmtFr(pA),
          ansLbl: fmtFr(ans),
          trapVal: null, trapMsg: '',
          promptFr: `La probabilité de gagner à un jeu est <strong>p(A) = ${fmtFr(pA)}</strong>. Quelle est la probabilité de l’<strong>événement contraire</strong> (ne pas gagner), <strong>p(non A)</strong> ?`,
          promptEn: `The probability of winning a game is P(A) = ${pA}. Find the probability of the complementary event P(not A).`,
          hint: `La somme des probabilités vaut toujours 1 : p(non A) = 1 − ${fmtFr(pA)} !`,
          explain: `p(non A) = 1 − ${fmtFr(pA)} = <strong>${fmtFr(ans)}</strong>.`
        };
      }
      if (form === 'pct') {
        const pct = pick([15, 20, 25, 30, 35, 40, 60, 75, 80]);
        const ansPct = 100 - pct;
        return {
          kind: 'contraire',
          pA: pct / 100, ansVal: ansPct / 100,
          pALbl: `${pct} %`,
          ansLbl: `${ansPct} %`,
          trapVal: null, trapMsg: '',
          promptFr: `La météo de Saint-Pierre annonce <strong>${pct} %</strong> de risque d’averse. Quelle est la probabilité qu’il <strong>ne pleuve pas</strong> (écris en % ou en décimal) ?`,
          promptEn: `The chance of rain is ${pct}%. What is the probability that it does not rain?`,
          hint: `100 % − ${pct} % = ${ansPct} % (soit ${fmtFr(ansPct / 100)}) !`,
          explain: `p(pas de pluie) = 100 % − ${pct} % = <strong>${ansPct} %</strong> (= ${fmtFr(ansPct / 100)}).`
        };
      }
      const fracs = [
        { n: 2, d: 5 }, { n: 3, d: 7 }, { n: 3, d: 8 }, { n: 5, d: 8 }, { n: 4, d: 9 }, { n: 5, d: 12 }, { n: 1, d: 6 }
      ];
      const f = pick(fracs);
      const rn = f.d - f.n;
      return {
        kind: 'contraire',
        pA: f.n / f.d, ansVal: rn / f.d,
        pALbl: `${f.n}/${f.d}`,
        ansLbl: `${rn}/${f.d}`,
        trapVal: null, trapMsg: '',
        promptFr: `On sait que <strong>p(A) = ${rawFracHtml(f.n, f.d)}</strong>. Quelle est la probabilité de l’événement contraire <strong>p(non A)</strong> (écris sous forme a/b) ?`,
        promptEn: `Given P(A) = ${f.n}/${f.d}, find P(not A) as a fraction.`,
        hint: `1 = ${f.d}/${f.d} → fais ${f.d}/${f.d} − ${f.n}/${f.d} !`,
        explain: `p(non A) = 1 − ${rawFracHtml(f.n, f.d)} = ${rawFracHtml(f.d, f.d)} − ${rawFracHtml(f.n, f.d)} = <strong>${fracHtml(rn, f.d)}</strong>.`
      };
    }

    // 3. EXPÉRIENCE À 2 ÉPREUVES (TABLEAU À DOUBLE ENTRÉE SVG)
    if (m === 'deux') {
      const scenario = pick(['coin_die', 'two_coins', 'two_wheels']);
      if (scenario === 'coin_die') {
        const rows = ['Pile', 'Face'];
        const cols = ['1', '2', '3', '4', '5', '6'];
        const sub = pick([
          { label: '« Pile ET un nombre pair »', en: '"Heads AND an even number"', check: (r, c) => r === 0 && (c + 1) % 2 === 0 },
          { label: '« Face ET un nombre ≥ 5 »', en: '"Tails AND a number ≥ 5"', check: (r, c) => r === 1 && (c + 1) >= 5 },
          { label: '« Pile ET le chiffre 6 »', en: '"Heads AND rolling a 6"', check: (r, c) => r === 0 && c === 5 }
        ]);
        let fav = 0;
        for (let r = 0; r < rows.length; r++) for (let c = 0; c < cols.length; c++) if (sub.check(r, c)) fav++;
        const tot = 12;
        return {
          kind: 'deux',
          rows, cols, checkCell: sub.check, fav, tot,
          ansVal: fav / tot,
          trapVal: null, trapMsg: '',
          promptFr: `On lance <strong>1 pièce équilibrée</strong> (Pile / Face) puis <strong>1 dé à 6 faces</strong>. Quelle est la probabilité d’obtenir <strong>${sub.label}</strong> ?`,
          promptEn: `You flip a fair coin and roll a fair 6-sided die. What is the probability of getting ${sub.en}?`,
          hint: `Il y a 2 × 6 = 12 issues équiprobables dans le tableau ci-dessous : compte combien de cases conviennent !`,
          explain: `${fav} case${fav > 1 ? 's' : ''} favorable${fav > 1 ? 's' : ''} sur 12 issues → p = ${rawFracHtml(fav, tot)}${gcd(fav, tot) > 1 ? ' = ' + fracHtml(fav, tot) : ''}.`
        };
      }
      if (scenario === 'two_coins') {
        const rows = ['P', 'F'];
        const cols = ['P', 'F'];
        const sub = pick([
          { label: '« deux fois Pile »', en: '"two Heads"', check: (r, c) => r === 0 && c === 0 },
          { label: '« au moins une fois Face »', en: '"at least one Tail"', check: (r, c) => r === 1 || c === 1 },
          { label: '« un Pile et un Face (dans n’importe quel ordre) »', en: '"one Head and one Tail"', check: (r, c) => r !== c }
        ]);
        let fav = 0;
        for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) if (sub.check(r, c)) fav++;
        return {
          kind: 'deux',
          rows, cols, checkCell: sub.check, fav, tot: 4,
          ansVal: fav / 4,
          trapVal: null, trapMsg: '',
          promptFr: `On lance <strong>2 pièces équilibrées</strong> (P = Pile, F = Face). Quelle est la probabilité d’obtenir <strong>${sub.label}</strong> ?`,
          promptEn: `Two fair coins are flipped. What is the probability of getting ${sub.en}?`,
          hint: `Les 4 issues équiprobables sont (P;P), (P;F), (F;P) et (F;F) !`,
          explain: `${fav} issue${fav > 1 ? 's' : ''} favorable${fav > 1 ? 's' : ''} sur 4 → p = ${rawFracHtml(fav, 4)}${gcd(fav, 4) > 1 ? ' = ' + fracHtml(fav, 4) : ''} (= ${fmtFr(fav / 4)}).`
        };
      }
      // 2 roues de 4 secteurs (1, 2, 3, 4)
      const rows = ['1', '2', '3', '4'];
      const cols = ['1', '2', '3', '4'];
      const sub = pick([
        { label: '« un double (deux nombres identiques) »', en: '"a double (two identical numbers)"', check: (r, c) => r === c },
        { label: '« une somme égale à 5 »', en: '"a sum equal to 5"', check: (r, c) => (r + 1) + (c + 1) === 5 },
        { label: '« une somme ≥ 7 »', en: '"a sum ≥ 7"', check: (r, c) => (r + 1) + (c + 1) >= 7 }
      ]);
      let fav = 0;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (sub.check(r, c)) fav++;
      return {
        kind: 'deux',
        rows, cols, checkCell: sub.check, fav, tot: 16,
        ansVal: fav / 16,
        trapVal: null, trapMsg: '',
        promptFr: `On fait tourner <strong>2 roues équilibrées</strong> numérotées de 1 à 4. Quelle est la probabilité d’obtenir <strong>${sub.label}</strong> ?`,
        promptEn: `Two fair 4-section spinners (1 to 4) are spun. Find the probability of getting ${sub.en}.`,
        hint: `Le tableau 4 × 4 comporte 16 couples équiprobables : repère ceux qui vérifient la condition !`,
        explain: `${fav} case${fav > 1 ? 's' : ''} favorable${fav > 1 ? 's' : ''} sur 16 → p = ${rawFracHtml(fav, 16)}${gcd(fav, 16) > 1 ? ' = ' + fracHtml(fav, 16) : ''}.`
      };
    }

    // 4. NOTATIONS ENSEMBLISTES A ∩ B (ET) / A ∪ B (OU) sur un dé à 6 faces (BO 2026)
    const pairs = [
      { aLbl: 'Pair {2 ; 4 ; 6}',    aSet: [2, 4, 6], bLbl: '≥ 4 {4 ; 5 ; 6}',       bSet: [4, 5, 6] },
      { aLbl: 'Impair {1 ; 3 ; 5}',  aSet: [1, 3, 5], bLbl: '≤ 3 {1 ; 2 ; 3}',       bSet: [1, 2, 3] },
      { aLbl: 'Pair {2 ; 4 ; 6}',    aSet: [2, 4, 6], bLbl: 'Multiple de 3 {3 ; 6}', bSet: [3, 6]    },
      { aLbl: '≤ 4 {1 ; 2 ; 3 ; 4}', aSet: [1, 2, 3, 4], bLbl: 'Pair {2 ; 4 ; 6}',   bSet: [2, 4, 6] }
    ];
    const pr = pick(pairs);
    const isInter = Math.random() < 0.5;
    const inter = pr.aSet.filter(x => pr.bSet.includes(x));
    const union = Array.from(new Set([...pr.aSet, ...pr.bSet])).sort((a, b) => a - b);
    const targetSet = isInter ? inter : union;
    const fav = targetSet.length;
    const doubleCountTrap = (!isInter && pr.aSet.length + pr.bSet.length <= 6) ? (pr.aSet.length + pr.bSet.length) / 6 : null;

    return {
      kind: 'ensembles',
      isInter,
      aLbl: pr.aLbl, bLbl: pr.bLbl,
      aSet: pr.aSet, bSet: pr.bSet,
      inter, union, targetSet,
      fav, tot: 6,
      ansVal: fav / 6,
      trapVal: doubleCountTrap,
      trapMsg: '⚠️ Attention ! Pour A ∪ B (OU), on ne compte JAMAIS deux fois les issues communes (A ∩ B) !',
      promptFr: `On lance un dé équilibré à 6 faces. Soit <strong>A : « ${pr.aLbl} »</strong> et <strong>B : « ${pr.bLbl} »</strong>. Calcule <strong>p(${isInter ? 'A ∩ B' : 'A ∪ B'})</strong> (${isInter ? 'A ET B' : 'A OU B'}) :`,
      promptEn: `A fair 6-sided die is rolled. A = {${pr.aSet.join(', ')}} and B = {${pr.bSet.join(', ')}}. Find P(${isInter ? 'A ∩ B' : 'A ∪ B'}).`,
      hint: isInter
        ? '∩ se lit « ET » (intersection) : cherche les nombres présents À LA FOIS dans A et dans B !'
        : '∪ se lit « OU » (réunion) : rassemble tous les nombres de A et B sans écrire deux fois les doublons !',
      explain: `${isInter ? 'A ∩ B' : 'A ∪ B'} = {${targetSet.join(' ; ')}} (${fav} issue${fav > 1 ? 's' : ''} sur 6) → p = ${rawFracHtml(fav, 6)}${gcd(fav, 6) > 1 ? ' = ' + fracHtml(fav, 6) : ''}.`
    };
  }

  function buildVisualSvg(t, checked) {
    if (t.kind === 'equip') {
      const balls = [];
      for (let i = 0; i < t.urn.r; i++) balls.push({ col: '#ef4444', bd: '#991b1b', k: 'r', ch: 'R' });
      for (let i = 0; i < t.urn.b; i++) balls.push({ col: '#3b82f6', bd: '#1e3a8a', k: 'b', ch: 'B' });
      for (let i = 0; i < t.urn.v; i++) balls.push({ col: '#22c55e', bd: '#166534', k: 'v', ch: 'V' });
      const perRow = 6;
      const circles = balls.map((b, idx) => {
        const row = Math.floor(idx / perRow), col = idx % perRow;
        const cx = 62 + col * 42;
        const cy = 54 + row * 40;
        const hi = checked && b.k === t.targetKey;
        return `<g>
          ${hi ? `<circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="#facc15" stroke-width="3.2"/>` : ''}
          <circle cx="${cx}" cy="${cy}" r="14" fill="${b.col}" stroke="${b.bd}" stroke-width="2"/>
          <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#ffffff">${b.ch}</text>
        </g>`;
      }).join('');
      return `<svg viewBox="0 0 340 132" class="pr-svg" role="img" aria-label="Urne de boules colorées">
        <rect x="28" y="16" width="284" height="104" rx="18" fill="#f8fafc" stroke="#334155" stroke-width="2.2"/>
        ${circles}
        <text x="170" y="114" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">Total : ${t.tot} boules équiprobables</text>
      </svg>`;
    }

    if (t.kind === 'contraire') {
      const wA = Math.round(t.pA * 276);
      const wB = 276 - wA;
      return `<svg viewBox="0 0 340 94" class="pr-svg" role="img" aria-label="Barre probabilité événement contraire">
        <text x="32" y="20" font-size="10" font-weight="900" fill="#1e3a8a">p(A) + p(non A) = 1 (100 %)</text>
        <rect x="32" y="28" width="${wA}" height="32" rx="5" fill="#3b82f6" stroke="#1e3a8a" stroke-width="1.6"/>
        <text x="${32 + wA / 2}" y="48" text-anchor="middle" font-size="11" font-weight="900" fill="#ffffff">${t.pALbl}</text>
        <rect x="${32 + wA}" y="28" width="${wB}" height="32" rx="5" fill="${checked ? '#22c55e' : '#fef08a'}" stroke="${checked ? '#166534' : '#d97706'}" stroke-width="1.8"/>
        <text x="${32 + wA + wB / 2}" y="48" text-anchor="middle" font-size="11" font-weight="900" fill="${checked ? '#ffffff' : '#78350f'}">${checked ? '✓ ' + t.ansLbl : '?'}</text>
        <text x="32" y="79" font-size="9.5" font-weight="800" fill="#475569">0</text>
        <text x="308" y="79" text-anchor="end" font-size="9.5" font-weight="800" fill="#475569">1</text>
      </svg>`;
    }

    if (t.kind === 'deux') {
      const nr = t.rows.length, nc = t.cols.length;
      const cellW = Math.min(46, Math.floor(250 / nc));
      const cellH = Math.min(34, Math.floor(110 / nr));
      const x0 = 64, y0 = 32;
      const svgH = y0 + nr * cellH + 26;
      let cells = '';
      t.cols.forEach((cl, c) => {
        cells += `<text x="${x0 + c * cellW + cellW / 2}" y="${y0 - 8}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${cl}</text>`;
      });
      t.rows.forEach((rl, r) => {
        cells += `<text x="${x0 - 8}" y="${y0 + r * cellH + cellH / 2 + 4}" text-anchor="end" font-size="10.5" font-weight="900" fill="#b45309">${rl}</text>`;
        t.cols.forEach((cl, c) => {
          const isFav = checked && t.checkCell(r, c);
          cells += `<rect x="${x0 + c * cellW}" y="${y0 + r * cellH}" width="${cellW - 2}" height="${cellH - 2}" rx="5" fill="${isFav ? '#bbf7d0' : '#f8fafc'}" stroke="${isFav ? '#16a34a' : '#cbd5e1'}" stroke-width="${isFav ? 2 : 1.2}"/>`;
          cells += `<text x="${x0 + c * cellW + (cellW - 2) / 2}" y="${y0 + r * cellH + (cellH - 2) / 2 + 4}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${isFav ? '#14532d' : '#334155'}">${rl};${cl}</text>`;
        });
      });
      return `<svg viewBox="0 0 340 ${svgH}" class="pr-svg" role="img" aria-label="Tableau à double entrée">
        ${cells}
        <text x="170" y="${svgH - 7}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">${checked ? `✓ ${t.fav} case${t.fav > 1 ? 's' : ''} verte${t.fav > 1 ? 's' : ''} sur ${t.tot}` : `Tableau des ${t.tot} issues équiprobables`}</text>
      </svg>`;
    }

    // Venn diagram for A ∩ B / A ∪ B (dé 1..6)
    const onlyA = t.aSet.filter(x => !t.bSet.includes(x));
    const onlyB = t.bSet.filter(x => !t.aSet.includes(x));
    const outside = [1, 2, 3, 4, 5, 6].filter(x => !t.aSet.includes(x) && !t.bSet.includes(x));
    const hiA = checked && !t.isInter;
    const hiB = checked && !t.isInter;
    const hiMid = checked;

    return `<svg viewBox="0 0 340 162" class="pr-svg" role="img" aria-label="Diagramme de Venn A et B">
      <rect x="12" y="10" width="316" height="142" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>
      <circle cx="132" cy="84" r="54" fill="${hiA ? 'rgba(34,197,94,0.22)' : 'rgba(59,130,246,0.14)'}" stroke="#2563eb" stroke-width="2.2"/>
      <circle cx="208" cy="84" r="54" fill="${hiB ? 'rgba(34,197,94,0.22)' : 'rgba(217,119,6,0.14)'}" stroke="#d97706" stroke-width="2.2"/>
      ${hiMid ? `<ellipse cx="170" cy="84" rx="16" ry="38" fill="rgba(22,163,74,0.34)" stroke="#16a34a" stroke-width="2"/>` : ''}
      <text x="100" y="28" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">A</text>
      <text x="240" y="28" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">B</text>
      <text x="108" y="88" text-anchor="middle" font-size="13" font-weight="900" fill="#1e3a8a">${onlyA.join('  ') || '∅'}</text>
      <text x="170" y="88" text-anchor="middle" font-size="13.5" font-weight="900" fill="#14532d">${t.inter.join('  ') || '∅'}</text>
      <text x="232" y="88" text-anchor="middle" font-size="13" font-weight="900" fill="#92400e">${onlyB.join('  ') || '∅'}</text>
      ${outside.length ? `<text x="304" y="142" text-anchor="end" font-size="10.5" font-weight="800" fill="#64748b">Hors A,B : ${outside.join(' ; ')}</text>` : ''}
    </svg>`;
  }

  const st = {
    targetId: 'stuProbasWrap',
    mode: 'mix',
    task: null,
    inputVal: '',
    checked: false,
    isOk: false,
    showHint: false,
    showEn: false,
    fb: '',
    streak: 0,
    stats: loadStats()
  };

  function newTask(mode) {
    if (mode) st.mode = mode;
    st.task = makeTask(st.mode);
    st.inputVal = '';
    st.checked = false;
    st.isOk = false;
    st.showHint = false;
    st.fb = '';
    renderUI();
  }

  function checkAnswer() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phProbInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const parsed = parseProbaInput(st.inputVal);
    if (isNaN(parsed.val)) {
      st.fb = 'Écris une fraction (ex : 3/8), un décimal (ex : 0,5) ou un pourcentage (ex : 25 %).';
      renderUI();
      return;
    }
    st.checked = true;
    st.stats.total++;
    const t = st.task;
    if (parsed.val > 1.001) {
      st.isOk = false;
      st.streak = 0;
      st.fb = `❌ Attention : une probabilité est TOUJOURS comprise entre 0 et 1 (jamais > 1) ! ${t.explain}`;
      beep(220, 0.14);
      announce('Une probabilité ne peut jamais dépasser 1.');
    } else if (Math.abs(parsed.val - t.ansVal) < 0.005) {
      st.isOk = true;
      st.stats.ok++;
      st.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      const simpNote = (parsed.isFrac && gcd(parsed.rawNum, parsed.rawDen) > 1)
        ? ' <em>(Astuce : pense à simplifier ta fraction quand c’est possible !)</em>'
        : '';
      st.fb = `✅ Exact (+25 XP) ! ${t.explain}${simpNote}`;
      beep(880, 0.13);
      announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_probas_ch09', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('PROBAS_CH09', t.kind.toUpperCase(), 1, 1, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.isOk = false;
      st.streak = 0;
      const trap = (t.trapVal !== null && Math.abs(parsed.val - t.trapVal) < 0.005) ? (' ' + t.trapMsg) : '';
      st.fb = `❌ Pas tout à fait (saisie : ${esc(st.inputVal)}).${trap} ${t.explain}`;
      beep(220, 0.14);
      announce('Incorrect, relis la correction.');
    }
    saveStats(st.stats);
    renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;

    host.innerHTML = `
      <div class="pr-topbar">
        <div>
          <strong style="font-size:1.04rem;">🎲 Défi Probabilités — Ch. 9 (BO 2026)</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Urne, événement contraire 1−p(A), 2 épreuves &amp; notations A∩B / A∪B</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_PROBAS_304._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_PROBAS_304.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="pr-prompt-box">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="pr-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_PROBAS_304.speakEn()">🔊</button></div>` : ''}
      </div>

      <div style="text-align:center;">${buildVisualSvg(t, st.checked)}</div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
        <input type="text" id="phProbInp" class="auto-draft-input" aria-label="Probabilité (fraction a/b, décimal ou %)" style="max-width:190px;" ${st.checked ? 'disabled' : ''} placeholder="Ex : 3/8 ou 0,5 ou 25%" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PROBAS_304.check(); }">
        ${!st.checked
          ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PROBAS_304.check()">✅ Vérifier</button>
             <button type="button" class="btn btn-secondary" onclick="window.PH_PROBAS_304._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
          : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PROBAS_304.next()">🎲 Question suivante →</button>`}
      </div>

      ${st.showHint && !st.checked ? `<div class="pr-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="pr-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phProbasOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phProbasOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phProbasOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Probabilités');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:493; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card pr-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">🎲 Défi Probabilités — Ch. 9 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Probabilités" onclick="window.PH_PROBAS_304.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phProbasTbiHost" class="pr-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phProbasTbiHost');
  }

  window.PH_PROBAS_304 = {
    makeTask,
    parseProbaInput,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    check: checkAnswer,
    next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_probas_defi_v304',
      cat: '🎲 Probas',
      icon: '🎲',
      label: 'Défi Probabilités — Ch. 9 (Urne, Contraire, 2 Épreuves & A∩B / A∪B)',
      kw: 'probabilites urne roue contraire 2 epreuves tableau intersection union venn ch09',
      run: () => openTbiModal('mix')
    });
  }
})();
