/* ==========================================================================
 * 🔢 DÉFI ARITHMÉTIQUE : PREMIERS, DÉCOMPOSITION, PGCD & ENGRENAGES — CH. 14 (v310 / v312)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Premiers & Pièges (51, 57, 87, 91) • Décomposition en facteurs
 *     premiers (arbre SVG) • PGCD / Partage & Carrelage • Engrenages & PPCM (roues SVG)
 *   • Option 🇬🇧 DNL (OFF par défaut : Prime, HCF, LCM + audio en-GB), +25 XP, Cloud & RGAA
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_arithmetique_stats_v1';
  const MODES = [
    { id: 'mix',    label: '🔀 Mix (4 modes)' },
    { id: 'prime',  label: '🔍 Premiers & Pièges' },
    { id: 'decomp', label: '🌳 Décomposition' },
    { id: 'pgcd',   label: '🧱 PGCD & Partages' },
    { id: 'ppcm',   label: '⚙️ Engrenages (PPCM)' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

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

  function primeFactors(n) {
    const out = [];
    let x = n;
    for (let d = 2; d * d <= x; d++) {
      while (x % d === 0) {
        out.push(d);
        x /= d;
      }
    }
    if (x > 1) out.push(x);
    return out;
  }

  function formatFactorHtml(factors) {
    const counts = {};
    factors.forEach(p => { counts[p] = (counts[p] || 0) + 1; });
    return Object.keys(counts).map(Number).sort((a, b) => a - b).map(p =>
      counts[p] > 1 ? `${p}<sup>${counts[p]}</sup>` : String(p)
    ).join(' × ');
  }

  // Parse une décomposition saisie par l'élève (ex: "2*2*3*5", "2² x 3 x 5", "2^2 * 3 * 5")
  function parseDecompInput(raw, targetN) {
    let s = String(raw == null ? '' : raw).trim()
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/⁵/g, '^5')
      .replace(/[×xX·.]/g, '*')
      .replace(/\s+/g, '');
    if (!s) return { valid: false, reason: 'empty' };
    const tokens = s.split('*').filter(Boolean);
    if (!tokens.length) return { valid: false, reason: 'empty' };
    const factors = [];
    let prod = 1;
    let allPrime = true;
    for (const tok of tokens) {
      const m = tok.match(/^(\d+)(?:\^(\d+))?$/);
      if (!m) return { valid: false, reason: 'syntax' };
      const base = parseInt(m[1], 10);
      const exp = m[2] ? parseInt(m[2], 10) : 1;
      if (base < 2 || exp < 1 || exp > 8) return { valid: false, reason: 'range' };
      if (primeFactors(base).length !== 1) allPrime = false;
      for (let k = 0; k < exp; k++) {
        factors.push(base);
        prod *= base;
      }
    }
    return { valid: true, prod, allPrime, ok: prod === targetN && allPrime };
  }

  function normNum(s) {
    const clean = String(s == null ? '' : s).trim().toLowerCase()
      .replace(/\s+/g, '').replace(/,/g, '.')
      .replace(/(?:tours?|cm|lots?|sachets?|dalles?|paquets?|bouquets?)$/i, '');
    if (!clean || !/^\d+$/.test(clean)) return NaN;
    return parseInt(clean, 10);
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['prime', 'decomp', 'pgcd', 'ppcm']) : forcedMode;

    // 1. NOMBRES PREMIERS & PIÈGES CLASSIQUES
    if (m === 'prime') {
      const candidates = [
        { n: 29, isP: true,  why: '29 n’est divisible ni par 2, ni par 3, ni par 5 (5² = 25 < 29 < 7² = 49) : il est <strong>premier</strong> ✓.' },
        { n: 37, isP: true,  why: '37 n’est divisible ni par 2, ni par 3, ni par 5 (7² = 49 > 37) : il est <strong>premier</strong> ✓.' },
        { n: 43, isP: true,  why: '43 n’est divisible par aucun premier ≤ 6 (2, 3, 5) : il est <strong>premier</strong> ✓.' },
        { n: 53, isP: true,  why: '53 n’est divisible ni par 2, 3, 5, ni par 7 : il est <strong>premier</strong> ✓.' },
        { n: 61, isP: true,  why: '61 n’est divisible ni par 2, 3, 5, ni par 7 : il est <strong>premier</strong> ✓.' },
        { n: 51, isP: false, div: '3', why: 'Piège classique ! 5 + 1 = 6 est multiple de 3 → <strong>51 = 3 × 17</strong> (non premier) !' },
        { n: 57, isP: false, div: '3', why: 'Piège classique ! 5 + 7 = 12 est multiple de 3 → <strong>57 = 3 × 19</strong> (non premier) !' },
        { n: 87, isP: false, div: '3', why: 'Piège classique ! 8 + 7 = 15 est multiple de 3 → <strong>87 = 3 × 29</strong> (non premier) !' },
        { n: 91, isP: false, div: '7', why: 'Piège classique ! <strong>91 = 7 × 13</strong> (non premier, divisible par 7) !' },
        { n: 49, isP: false, div: '7', why: '<strong>49 = 7 × 7 = 7²</strong> (non premier) !' },
        { n: 65, isP: false, div: '5', why: 'Termine par 5 → <strong>65 = 5 × 13</strong> (non premier) !' },
        { n: 1,  isP: false, div: 'none', why: 'Piège ! <strong>1 n’est PAS premier</strong> car il n’a qu’un seul diviseur (un nombre premier en a exactement DEUX : 1 et lui-même) !' }
      ];
      const c = pick(candidates);
      return {
        kind: 'prime',
        n: c.n,
        isP: c.isP,
        opts: [
          { id: 'yes', label: `✅ Oui, ${c.n} est un nombre premier` },
          { id: 'no',  label: `❌ Non, ${c.n} n’est pas premier` }
        ],
        okId: c.isP ? 'yes' : 'no',
        promptFr: `Le nombre <strong>${c.n}</strong> est-il un <strong>nombre premier</strong> ?`,
        promptEn: `Is ${c.n} a prime number?`,
        hint: c.n === 1
          ? 'Combien de diviseurs possède exactement un nombre premier ?'
          : 'Teste les critères de divisibilité par 2, par 3 (somme des chiffres), par 5 et par 7 !',
        explain: c.why
      };
    }

    // 2. DÉCOMPOSITION EN FACTEURS PREMIERS (AVEC ARBRE SVG)
    if (m === 'decomp') {
      const pool = [24, 30, 36, 42, 45, 48, 54, 60, 72, 75, 84, 90, 120];
      const n = pick(pool);
      const facs = primeFactors(n);
      const niceHtml = formatFactorHtml(facs);
      return {
        kind: 'decomp',
        n,
        factors: facs,
        niceHtml,
        promptFr: `Décompose <strong>${n}</strong> en produit de <strong>facteurs premiers</strong> (ex : <code>2×2×3×5</code> ou <code>2^2×3×5</code>) :`,
        promptEn: `Express ${n} as a product of its prime factors.`,
        hint: `Divise ${n} successivement par les plus petits nombres premiers (2, 3, 5, 7) jusqu’à arriver à 1 !`,
        explain: `${n} = ${facs.join(' × ')} = <strong>${niceHtml}</strong>.`
      };
    }

    // 3. PGCD — PARTAGE EN LOTS / CARRELAGE
    if (m === 'pgcd') {
      const cases = [
        { a: 48, b: 36, g: 12, ctxFr: 'Un traiteur de Saint-Pierre prépare <strong>48 samoussas</strong> et <strong>36 bonbons piment</strong>. Il veut composer le <strong>plus grand nombre de sachets identiques</strong> sans aucun reste. Combien de sachets peut-il faire ?', ctxEn: 'A caterer has 48 samosas and 36 snacks and wants to make the greatest number of identical packs with nothing left over. Find HCF(48, 36).', unit: 'sachets' },
        { a: 60, b: 42, g: 6,  ctxFr: 'On veut carreler une terrasse rectangulaire de <strong>60 dm sur 42 dm</strong> avec des <strong>dalles carrées les plus grandes possible</strong> (sans découpe). Quel est le côté d’une dalle (en dm) ?', ctxEn: 'A 60 dm by 42 dm patio is tiled with the largest possible identical square tiles. Find the side length (HCF of 60 and 42).', unit: 'dm' },
        { a: 54, b: 36, g: 18, ctxFr: 'Un fleuriste dispose de <strong>54 roses</strong> et <strong>36 hibiscus</strong> pour faire le maximum de <strong>bouquets identiques</strong>. Combien de bouquets peut-il réaliser ?', ctxEn: 'A florist has 54 roses and 36 hibiscus flowers. Find the maximum number of identical bouquets (HCF of 54 and 36).', unit: 'bouquets' },
        { a: 84, b: 60, g: 12, ctxFr: 'Un prof répartit <strong>84 billes bleues</strong> et <strong>60 billes rouges</strong> dans le plus grand nombre possible de <strong>paquets identiques</strong>. Combien de paquets obtient-on ?', ctxEn: '84 blue and 60 red marbles are shared equally into the greatest possible number of identical bags. Find HCF(84, 60).', unit: 'paquets' },
        { a: 75, b: 45, g: 15, ctxFr: 'On partage <strong>75 mangues</strong> et <strong>45 ananas Victoria</strong> en un nombre maximal de <strong>paniers identiques</strong>. Combien de paniers peut-on préparer ?', ctxEn: '75 mangoes and 45 pineapples are packed into the maximum number of identical baskets. Find HCF(75, 45).', unit: 'paniers' }
      ];
      const c = pick(cases);
      const fa = formatFactorHtml(primeFactors(c.a));
      const fb = formatFactorHtml(primeFactors(c.b));
      return {
        kind: 'pgcd',
        ...c,
        ans: c.g,
        promptFr: c.ctxFr,
        promptEn: c.ctxEn,
        hint: `On cherche le PGCD(${c.a} ; ${c.b}) : décompose ${c.a} = ${fa} et ${c.b} = ${fb}, puis garde les facteurs communs !`,
        explain: `PGCD(${c.a} ; ${c.b}) = <strong>${c.g}</strong> (${c.a} = ${c.g} × ${c.a / c.g} et ${c.b} = ${c.g} × ${c.b / c.g}) → <strong>${c.g} ${c.unit}</strong>.`
      };
    }

    // 4. ENGRENAGES & PPCM
    const gears = [
      { a: 12, b: 18 },
      { a: 8,  b: 12 },
      { a: 10, b: 15 },
      { a: 12, b: 16 },
      { a: 6,  b: 9  },
      { a: 14, b: 21 }
    ];
    const gr = pick(gears);
    const L = lcm(gr.a, gr.b);
    const toursA = L / gr.a;
    const toursB = L / gr.b;
    return {
      kind: 'ppcm',
      a: gr.a, b: gr.b, ppcm: L, toursA, toursB,
      ans: toursA,
      trapVal: gr.b,
      unit: 'tours',
      promptFr: `Deux roues dentées s’engrènent : la roue <strong>A</strong> a <strong>${gr.a} dents</strong> et la roue <strong>B</strong> a <strong>${gr.b} dents</strong>. Au bout de combien de <strong>tours de la roue A</strong> (au minimum) reviendront-elles exactement dans leur position de départ ?`,
      promptEn: `Gear A has ${gr.a} teeth and gear B has ${gr.b} teeth. What is the minimum number of turns of gear A until both gears return to their starting position?`,
      hint: `Cherche le plus petit multiple commun PPCM(${gr.a} ; ${gr.b}) = ${L} dents, puis divise par ${gr.a} dents !`,
      explain: `PPCM(${gr.a} ; ${gr.b}) = <strong>${L} dents</strong> → roue A : ${L} ÷ ${gr.a} = <strong>${toursA} tours</strong> (et roue B : ${toursB} tours).`
    };
  }

  function buildVisualSvg(t, checked) {
    if (t.kind === 'decomp') {
      const facs = t.factors;
      if (!checked) {
        return `<svg viewBox="0 0 320 96" class="ar-svg" role="img" aria-label="Décomposition en facteurs premiers">
          <rect x="115" y="14" width="90" height="32" rx="10" fill="#eef2ff" stroke="#4f46e5" stroke-width="2.2"/>
          <text x="160" y="35" text-anchor="middle" font-size="14" font-weight="900" fill="#1e1b4b">${t.n}</text>
          <line x1="160" y1="46" x2="108" y2="68" stroke="#64748b" stroke-width="2" stroke-dasharray="4,3"/>
          <line x1="160" y1="46" x2="212" y2="68" stroke="#64748b" stroke-width="2" stroke-dasharray="4,3"/>
          <text x="160" y="84" text-anchor="middle" font-size="10.5" font-weight="800" fill="#475569">Divise successivement par 2, 3, 5, 7…</text>
        </svg>`;
      }
      // Arbre en cascade (division successive)
      let cur = t.n;
      const steps = [];
      facs.forEach(p => { steps.push({ val: cur, p }); cur = cur / p; });
      const h = Math.max(120, steps.length * 26 + 34);
      let rows = '';
      steps.forEach((s, idx) => {
        const y = 24 + idx * 25;
        rows += `<text x="132" y="${y}" text-anchor="end" font-size="12" font-weight="900" fill="#1e293b">${s.val}</text>
                 <text x="162" y="${y}" font-size="12" font-weight="900" fill="#15803d">${s.p}</text>`;
      });
      rows += `<text x="132" y="${24 + steps.length * 25}" text-anchor="end" font-size="12" font-weight="900" fill="#64748b">1</text>`;
      return `<svg viewBox="0 0 320 ${h}" class="ar-svg" role="img" aria-label="Potence de décomposition en facteurs premiers">
        <line x1="146" y1="10" x2="146" y2="${h - 10}" stroke="#334155" stroke-width="2.2"/>
        ${rows}
        <text x="235" y="${h / 2 + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">✓ ${facs.join(' × ')}</text>
      </svg>`;
    }

    if (t.kind === 'ppcm') {
      return `<svg viewBox="0 0 320 132" class="ar-svg" role="img" aria-label="Engrenages roue A et roue B">
        <circle cx="110" cy="66" r="38" fill="#dbeafe" stroke="#2563eb" stroke-width="4" stroke-dasharray="9,5"/>
        <circle cx="110" cy="66" r="10" fill="#2563eb"/>
        <text x="110" y="61" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e3a8a">A</text>
        <text x="110" y="120" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">Roue A : ${t.a} dents</text>

        <circle cx="204" cy="66" r="48" fill="#fef3c7" stroke="#d97706" stroke-width="4" stroke-dasharray="10,5"/>
        <circle cx="204" cy="66" r="10" fill="#d97706"/>
        <text x="204" y="61" text-anchor="middle" font-size="11.5" font-weight="900" fill="#92400e">B</text>
        <text x="204" y="124" text-anchor="middle" font-size="10.5" font-weight="900" fill="#b45309">Roue B : ${t.b} dents</text>

        <circle cx="152" cy="66" r="5" fill="#dc2626"/>
        ${checked ? `<text x="160" y="16" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">✓ PPCM = ${t.ppcm} dents → A : ${t.toursA} tours • B : ${t.toursB} tours</text>` : ''}
      </svg>`;
    }

    return '';
  }

  const st = {
    targetId: 'stuArithWrap',
    mode: 'mix',
    task: null,
    inputVal: '',
    pickedOpt: null,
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
    st.pickedOpt = null;
    st.checked = false;
    st.isOk = false;
    st.showHint = false;
    st.fb = '';
    renderUI();
  }

  function finishCheck(ok, msg) {
    st.checked = true;
    st.isOk = ok;
    st.stats.total++;
    if (ok) {
      st.stats.ok++;
      st.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${msg}`;
      beep(880, 0.13);
      announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_arithmetique_ch14', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('ARITHMETIQUE_CH14', st.task.kind.toUpperCase(), 1, 1, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.streak = 0;
      st.fb = `❌ Pas tout à fait. ${msg}`;
      beep(220, 0.14);
      announce('Incorrect, relis la méthode.');
    }
    saveStats(st.stats);
    renderUI();
  }

  function pickOption(optId) {
    if (!st.task || st.checked) return;
    st.pickedOpt = optId;
    finishCheck(optId === st.task.okId, st.task.explain);
  }

  function checkInput() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phArithInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const t = st.task;

    if (t.kind === 'decomp') {
      const p = parseDecompInput(st.inputVal, t.n);
      if (!p.valid) {
        st.fb = 'Écris un produit de facteurs premiers (ex : 2×2×3×5 ou 2^2×3×5).';
        renderUI();
        return;
      }
      if (p.ok) finishCheck(true, t.explain);
      else if (p.prod === t.n && !p.allPrime) {
        finishCheck(false, `⚠️ Ton produit vaut bien ${t.n}, mais l’un des facteurs n’est PAS premier (il faut encore le décomposer) ! ${t.explain}`);
      } else {
        finishCheck(false, `Ton produit vaut ${p.prod} au lieu de ${t.n}. ${t.explain}`);
      }
      return;
    }

    const v = normNum(st.inputVal);
    if (isNaN(v)) {
      st.fb = 'Écris un nombre entier avant de valider.';
      renderUI();
      return;
    }
    if (v === t.ans) finishCheck(true, t.explain);
    else if (t.kind === 'ppcm' && v === t.trapVal) {
      finishCheck(false, `⚠️ ${t.trapVal} tours ramène bien au départ, mais ce n’est PAS le minimum ! Il faut le PPCM(${t.a};${t.b}), pas le produit ${t.a}×${t.b}. ${t.explain}`);
    } else {
      finishCheck(false, t.explain);
    }
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;
    const isQcm = t.kind === 'prime';
    const vis = buildVisualSvg(t, st.checked);

    host.innerHTML = `
      <div class="ar-topbar">
        <div>
          <strong style="font-size:1.04rem;">🔢 Défi Arithmétique &amp; Nombres Premiers — Ch. 14</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Nombres premiers (pièges 51, 57, 87, 91), décomposition, PGCD &amp; engrenages</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_ARITH_312._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_ARITH_312.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="ar-prompt-box">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="ar-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_ARITH_312.speakEn()">🔊</button></div>` : ''}
      </div>

      ${vis ? `<div style="text-align:center;">${vis}</div>` : ''}

      ${isQcm ? `
        <div class="ar-opts-grid">
          ${t.opts.map(o => {
            const cls = st.checked ? (o.id === t.okId ? 'is-ok' : (o.id === st.pickedOpt ? 'is-ko' : '')) : '';
            return `<button type="button" class="ar-opt-btn ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_ARITH_312.pick('${o.id}')">${esc(o.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
          ${!st.checked
            ? `<button type="button" class="btn btn-secondary" onclick="window.PH_ARITH_312._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_ARITH_312.next()">🎲 Question suivante →</button>`}
        </div>` : `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phArithInp" class="auto-draft-input" aria-label="Réponse arithmétique" style="max-width:210px;" ${st.checked ? 'disabled' : ''} placeholder="${t.kind === 'decomp' ? 'Ex : 2×2×3×5 ou 2^2×3×5' : 'Nombre entier'}" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_ARITH_312.check(); }">
          ${t.unit ? `<span style="font-weight:900; font-size:0.9rem;">${esc(t.unit)}</span>` : ''}
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_ARITH_312.check()">✅ Vérifier</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_ARITH_312._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_ARITH_312.next()">🎲 Question suivante →</button>`}
        </div>`}

      ${st.showHint && !st.checked ? `<div class="ar-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="ar-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phArithOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.pickedOpt = null; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phArithOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phArithOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Arithmétique');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:497; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card ar-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">🔢 Défi Arithmétique &amp; Nombres Premiers — Ch. 14 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Arithmétique" onclick="window.PH_ARITH_312.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phArithTbiHost" class="ar-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phArithTbiHost');
  }

  window.PH_ARITH_312 = {
    makeTask,
    parseDecompInput,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    pick: pickOption,
    check: checkInput,
    next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_arith_defi_v312',
      cat: '🔢 Arith.',
      icon: '🔢',
      label: 'Défi Arithmétique — Ch. 14 (Premiers, Décomposition, PGCD & Engrenages)',
      kw: 'arithmetique nombres premiers decomposition facteurs pgcd ppcm engrenages divisibilite ch14',
      run: () => openTbiModal('mix')
    });
  }
})();
