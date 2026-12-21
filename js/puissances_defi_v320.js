/* ==========================================================================
 * ⚡ DÉFI PUISSANCES & NOTATION SCIENTIFIQUE — CH. 6 (v316 / v320)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Signes & Pièges (−3)² vs −3² • Règles de 10ⁿ (vraies .frac)
 *     • Notation scientifique a × 10ⁿ (2 champs + échelle SVG) • Préfixes SI (k, M, G, m, µ, n)
 *   • Option 🇬🇧 DNL (OFF par défaut : Standard form, Index laws + audio en-GB), +25 XP & Cloud
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_puissances_stats_v1';
  const MODES = [
    { id: 'mix',    label: '🔀 Mix (4 modes)' },
    { id: 'signes', label: '⚠️ Signes & Pièges' },
    { id: 'regles', label: '🔟 Règles de 10ⁿ' },
    { id: 'sci',    label: '🔬 Notation scient.' },
    { id: 'prefix', label: '📡 Préfixes SI' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtFr = (n) => String(Math.round(n * 100000) / 100000).replace('.', ',');
  const fmtSigned = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));

  function fracHtml(numHtml, denHtml) {
    return `<span class="frac"><span class="num">${numHtml}</span><span class="den">${denHtml}</span></span>`;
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

  function normNum(s) {
    const clean = String(s == null ? '' : s).trim()
      .replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-');
    if (!clean || !/^-?\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function normExp(s) {
    const clean = String(s == null ? '' : s).trim()
      .replace(/\s+/g, '').replace(/−/g, '-')
      .replace(/^10\^/i, '').replace(/^n=/i, '');
    if (!clean || !/^-?\d+$/.test(clean)) return NaN;
    return parseInt(clean, 10);
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['signes', 'regles', 'sci', 'prefix']) : forcedMode;

    // 1. SIGNES & PIÈGES CLASSIQUES (−a)² vs −a², a⁰, 10⁻ⁿ
    if (m === 'signes') {
      const pool = [
        { expr: '(−3)²',   en: '(-3)²',  ans: 9,    trap: -9,  trapMsg: '⚠️ Avec les parenthèses, le signe − est AUSSI au carré : (−3) × (−3) = +9 !', hint: '(−3)² = (−3) × (−3) : règle des signes (−)×(−) = + !', explain: '(−3)² = (−3) × (−3) = <strong>9</strong>.' },
        { expr: '−3²',     en: '-3²',    ans: -9,   trap: 9,   trapMsg: '⚠️ Sans parenthèses, le carré ne s’applique QU’AU 3 : −3² = −(3 × 3) = −9 !', hint: 'Sans parenthèses, le signe − reste devant : −(3 × 3) !', explain: '−3² = −(3 × 3) = <strong>−9</strong>.' },
        { expr: '(−5)²',   en: '(-5)²',  ans: 25,   trap: -25, trapMsg: '⚠️ Parenthèses présentes → (−5) × (−5) = +25 !', hint: '(−5) × (−5) = +25.', explain: '(−5)² = (−5) × (−5) = <strong>25</strong>.' },
        { expr: '−4²',     en: '-4²',    ans: -16,  trap: 16,  trapMsg: '⚠️ Sans parenthèses, le carré ne porte que sur 4 : −(4 × 4) = −16 !', hint: 'Calcule 4² = 16 puis garde le signe − devant.', explain: '−4² = −(4 × 4) = <strong>−16</strong>.' },
        { expr: '(−2)³',   en: '(-2)³',  ans: -8,   trap: -6,  trapMsg: '⚠️ Une puissance n’est PAS une multiplication par l’exposant ! (−2)³ = (−2)×(−2)×(−2) = −8 (et non −2×3).', hint: 'Multiplie (−2) par lui-même 3 fois : (−2) × (−2) × (−2).', explain: '(−2)³ = (−2) × (−2) × (−2) = <strong>−8</strong> (exposant impair → négatif).' },
        { expr: '(−1)⁷',   en: '(-1)^7', ans: -1,   trap: 1,   trapMsg: '⚠️ 7 est IMPAIR : un produit de 7 facteurs négatifs est négatif (−1) !', hint: 'Regarde si l’exposant 7 est pair ou impair.', explain: 'Exposant 7 impair → (−1)⁷ = <strong>−1</strong>.' },
        { expr: '7⁰',      en: '7^0',    ans: 1,    trap: 0,   trapMsg: '⚠️ Tout nombre non nul à la puissance 0 vaut TOUJOURS 1 (et jamais 0) !', hint: 'Règle de cours : a⁰ = 1 pour tout a ≠ 0 !', explain: 'Par convention, 7⁰ = <strong>1</strong>.' },
        { expr: '10⁻²',    en: '10^-2',  ans: 0.01, trap: -20, trapMsg: '⚠️ Une puissance négative de 10 n’est PAS un nombre négatif ! 10⁻² = 1 ÷ 100 = 0,01.', hint: '10⁻² correspond à 2 zéros au total (0,01).', explain: '10⁻² = 1 ÷ 100 = <strong>0,01</strong>.' },
        { expr: '10⁻³',    en: '10^-3',  ans: 0.001, trap: -30, trapMsg: '⚠️ 10⁻³ est un petit nombre POSITIF : 0,001 (un millième) !', hint: '10⁻³ = 1 ÷ 1 000 = 0,001.', explain: '10⁻³ = 1 ÷ 1 000 = <strong>0,001</strong>.' },
        { expr: '2⁴',      en: '2^4',    ans: 16,   trap: 8,   trapMsg: '⚠️ Attention : 2⁴ = 2×2×2×2 = 16 (et NON 2 × 4 = 8) !', hint: '2 × 2 × 2 × 2 = ?', explain: '2⁴ = 2 × 2 × 2 × 2 = <strong>16</strong>.' }
      ];
      const c = pick(pool);
      return {
        kind: 'signes',
        ...c,
        promptFr: `Calcule la valeur exacte de <strong>${c.expr}</strong> (écriture décimale) :`,
        promptEn: `Work out the exact value of ${c.en}.`
      };
    }

    // 2. RÈGLES DE CALCUL SUR LES PUISSANCES DE 10 (réponse = exposant n)
    if (m === 'regles') {
      const sub = pick(['mul', 'div', 'pow']);
      if (sub === 'mul') {
        const a = pick([-5, -3, -2, 2, 3, 4, 5, 6]);
        const b = pick([-4, -2, 2, 3, 5, 7]);
        const ans = a + b;
        return {
          kind: 'regles', sub,
          ans,
          trap: a * b,
          trapMsg: `⚠️ Pour un produit 10ᵃ × 10ᵇ, on ADDITIONNE les exposants (${a} + (${b}) = ${ans}), on ne les multiplie pas !`,
          promptFr: `Écris sous la forme <strong>10<sup>n</sup></strong> : &nbsp; <strong>10<sup>${fmtSigned(a)}</sup> × 10<sup>${fmtSigned(b)}</sup> = 10<sup>?</sup></strong> (donne l’exposant <em>n</em>) :`,
          promptEn: `Simplify 10^(${a}) × 10^(${b}) as a single power 10^n. Give the exponent n.`,
          hint: `Règle : 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ → calcule ${fmtSigned(a)} + (${fmtSigned(b)}) !`,
          explain: `10<sup>${fmtSigned(a)}</sup> × 10<sup>${fmtSigned(b)}</sup> = 10<sup>${fmtSigned(a)} + (${fmtSigned(b)})</sup> = <strong>10<sup>${fmtSigned(ans)}</sup></strong> (n = ${fmtSigned(ans)}).`
        };
      }
      if (sub === 'div') {
        const a = pick([-4, -2, 3, 5, 7, 8]);
        const b = pick([-5, -3, -2, 2, 4, 6]);
        const ans = a - b;
        return {
          kind: 'regles', sub,
          ans,
          trap: a + b,
          trapMsg: b < 0
            ? `⚠️ Piège du double moins ! Soustraire (${b}), c’est AJOUTER ${Math.abs(b)} : ${a} − (${b}) = ${a} + ${Math.abs(b)} = ${ans} !`
            : `⚠️ Pour un quotient, on SOUSTRAIT les exposants (${a} − ${b} = ${ans}), on ne les additionne pas !`,
          promptFr: `Écris sous la forme <strong>10<sup>n</sup></strong> : &nbsp; ${fracHtml(`10<sup>${fmtSigned(a)}</sup>`, `10<sup>${fmtSigned(b)}</sup>`)} = <strong>10<sup>?</sup></strong> (donne l’exposant <em>n</em>) :`,
          promptEn: `Simplify 10^(${a}) / 10^(${b}) as 10^n. Give the exponent n.`,
          hint: `Règle : 10ᵃ ÷ 10ᵇ = 10ᵃ⁻ᵇ → calcule ${fmtSigned(a)} − (${fmtSigned(b)}) !`,
          explain: `${fracHtml(`10<sup>${fmtSigned(a)}</sup>`, `10<sup>${fmtSigned(b)}</sup>`)} = 10<sup>${fmtSigned(a)} − (${fmtSigned(b)})</sup> = <strong>10<sup>${fmtSigned(ans)}</sup></strong> (n = ${fmtSigned(ans)}).`
        };
      }
      const a = pick([-4, -3, -2, 2, 3, 4, 5]);
      const b = pick([-2, 2, 3, 4]);
      const ans = a * b;
      return {
        kind: 'regles', sub: 'pow',
        ans,
        trap: a + b,
        trapMsg: `⚠️ Pour une puissance de puissance (10ᵃ)ᵇ, on MULTIPLIE les exposants (${a} × ${b} = ${ans}), on ne les additionne pas !`,
        promptFr: `Écris sous la forme <strong>10<sup>n</sup></strong> : &nbsp; <strong>(10<sup>${fmtSigned(a)}</sup>)<sup>${fmtSigned(b)}</sup> = 10<sup>?</sup></strong> (donne l’exposant <em>n</em>) :`,
        promptEn: `Simplify (10^(${a}))^(${b}) as 10^n. Give the exponent n.`,
        hint: `Règle : (10ᵃ)ᵇ = 10ᵃˣᵇ → calcule ${fmtSigned(a)} × (${fmtSigned(b)}) !`,
        explain: `(10<sup>${fmtSigned(a)}</sup>)<sup>${fmtSigned(b)}</sup> = 10<sup>${fmtSigned(a)} × (${fmtSigned(b)})</sup> = <strong>10<sup>${fmtSigned(ans)}</sup></strong> (n = ${fmtSigned(ans)}).`
      };
    }

    // 3. NOTATION SCIENTIFIQUE a × 10ⁿ (1 ≤ a < 10)
    if (m === 'sci') {
      const items = [
        { raw: '45 000',       a: 4.5,  n: 4,  ctx: 'Grand nombre' },
        { raw: '320 000',      a: 3.2,  n: 5,  ctx: 'Grand nombre' },
        { raw: '7 500 000',    a: 7.5,  n: 6,  ctx: 'Grand nombre' },
        { raw: '150 000 000',  a: 1.5,  n: 8,  ctx: 'Distance Terre–Soleil (km)' },
        { raw: '6 400',        a: 6.4,  n: 3,  ctx: 'Rayon de la Terre (km)' },
        { raw: '0,0042',       a: 4.2,  n: -3, ctx: 'Petit nombre' },
        { raw: '0,00085',      a: 8.5,  n: -4, ctx: 'Petit nombre' },
        { raw: '0,000031',     a: 3.1,  n: -5, ctx: 'Taille cellule (m)' },
        { raw: '0,076',        a: 7.6,  n: -2, ctx: 'Petit nombre' },
        { raw: '28 × 10³',     a: 2.8,  n: 4,  ctx: 'Piège : a ≥ 10 à corriger !' }
      ];
      const it = pick(items);
      return {
        kind: 'sci',
        ...it,
        promptFr: `Écris <strong>${it.raw}</strong> en <strong>notation scientifique</strong> sous la forme <strong>a × 10<sup>n</sup></strong> (avec 1 ≤ a &lt; 10) :`,
        promptEn: `Write ${it.raw.replace(',', '.')} in standard form a × 10^n (1 ≤ a < 10).`,
        hint: `Place la virgule juste après le 1er chiffre non nul (${fmtFr(it.a)}), puis compte de combien de rangs elle s’est déplacée (${it.n > 0 ? 'exposant positif' : 'exposant négatif'}) !`,
        explain: `${it.raw} = <strong>${fmtFr(it.a)} × 10<sup>${fmtSigned(it.n)}</sup></strong> (car 1 ≤ ${fmtFr(it.a)} &lt; 10).`
      };
    }

    // 4. PRÉFIXES SI (QCM 4 choix)
    const prefixes = [
      { sym: 'k (kilo)',  exp: 3,  ctx: '1 km = ... m',          ex: '1 kilomètre = 1 000 m = 10³ m' },
      { sym: 'M (méga)',  exp: 6,  ctx: '1 Mo = ... octets',     ex: '1 mégaoctet = 1 000 000 octets = 10⁶ octets' },
      { sym: 'G (giga)',  exp: 9,  ctx: '1 Go = ... octets',     ex: '1 gigaoctet = 1 milliard d’octets = 10⁹ octets' },
      { sym: 'T (téra)',  exp: 12, ctx: '1 To = ... octets',     ex: '1 téraoctet = 1 000 milliards = 10¹² octets' },
      { sym: 'm (milli)', exp: -3, ctx: '1 mm = ... m',          ex: '1 millimètre = 0,001 m = 10⁻³ m' },
      { sym: 'µ (micro)', exp: -6, ctx: '1 µm = ... m (cellule)',ex: '1 micromètre = 10⁻⁶ m (un millionième de mètre)' },
      { sym: 'n (nano)',  exp: -9, ctx: '1 nm = ... m (puce)',   ex: '1 nanomètre = 10⁻⁹ m (un milliardième de mètre)' }
    ];
    const p = pick(prefixes);
    const allExps = [12, 9, 6, 3, -3, -6, -9].filter(e => e !== p.exp).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [p.exp, ...allExps].sort((x, y) => y - x).map(e => ({
      id: String(e),
      label: `10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).replace(/0/g, '⁰').replace(/1/g, '¹').replace(/2/g, '²').replace(/3/g, '³').replace(/6/g, '⁶').replace(/9/g, '⁹')}`
    }));
    return {
      kind: 'prefix',
      prefix: p,
      opts,
      okId: String(p.exp),
      promptFr: `À quelle puissance de 10 correspond le préfixe <strong>${p.sym}</strong> (${p.ctx}) ?`,
      promptEn: `Which power of 10 corresponds to the SI prefix ${p.sym}?`,
      hint: p.exp > 0 ? 'C’est un multiple (très grand) : exposant positif (par pas de 3 : k=3, M=6, G=9, T=12) !' : 'C’est un sous-multiple (très petit) : exposant négatif (m=−3, µ=−6, n=−9) !',
      explain: `<strong>${p.sym}</strong> correspond à <strong>10<sup>${fmtSigned(p.exp)}</sup></strong> (${p.ex}).`
    };
  }

  function buildSciScaleSvg(t, checked) {
    if (t.kind !== 'sci') return '';
    return `<svg viewBox="0 0 340 82" class="ps-svg" role="img" aria-label="Échelle de notation scientifique">
      <line x1="24" y1="42" x2="316" y2="42" stroke="#334155" stroke-width="2.2"/>
      ${[-6, -3, 0, 3, 6, 9].map((e, i) => {
        const x = 36 + i * 54;
        return `<line x1="${x}" y1="36" x2="${x}" y2="48" stroke="#475569" stroke-width="2"/>
                <text x="${x}" y="64" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">10^${e}</text>`;
      }).join('')}
      <text x="170" y="20" text-anchor="middle" font-size="10.5" font-weight="900" fill="${checked ? '#15803d' : '#4338ca'}">${checked ? `✓ ${t.raw} = ${fmtFr(t.a)} × 10^${t.n}` : `Nombre à convertir : ${t.raw} (${t.ctx})`}</text>
    </svg>`;
  }

  const st = {
    targetId: 'stuPuissancesWrap',
    mode: 'mix',
    task: null,
    inputVal: '',
    sciA: '',
    sciN: '',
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
    st.sciA = '';
    st.sciN = '';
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
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_puissances_ch06', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('PUISSANCES_CH06', st.task.kind.toUpperCase(), 1, 1, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.streak = 0;
      st.fb = `❌ Pas tout à fait. ${msg}`;
      beep(220, 0.14);
      announce('Incorrect, relis l’explication.');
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
    const t = st.task;

    if (t.kind === 'sci') {
      const aEl = document.getElementById('phPuisSciA');
      const nEl = document.getElementById('phPuisSciN');
      st.sciA = aEl ? aEl.value.trim() : '';
      st.sciN = nEl ? nEl.value.trim() : '';
      const ua = normNum(st.sciA);
      const un = normExp(st.sciN);
      if (isNaN(ua) || isNaN(un)) {
        st.fb = 'Complète les DEUX cases : le nombre a (entre 1 et 10 exclu) et l’exposant n.';
        renderUI();
        return;
      }
      if (Math.abs(ua - t.a) < 0.001 && un === t.n) {
        finishCheck(true, t.explain);
      } else if (ua >= 10 || ua < 1) {
        finishCheck(false, `⚠️ En notation scientifique, le nombre devant 10ⁿ doit vérifier 1 ≤ a < 10 (ici ${fmtFr(ua)} ne convient pas) ! ${t.explain}`);
      } else if (Math.abs(ua - t.a) < 0.001 && un === -t.n) {
        finishCheck(false, `⚠️ Tu as inversé le signe de l’exposant (${fmtSigned(un)} au lieu de ${fmtSigned(t.n)}) ! ${t.explain}`);
      } else {
        finishCheck(false, t.explain);
      }
      return;
    }

    const inp = document.getElementById('phPuisInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const v = t.kind === 'regles' ? normExp(st.inputVal) : normNum(st.inputVal);
    if (isNaN(v)) {
      st.fb = 'Écris un nombre avant de valider.';
      renderUI();
      return;
    }
    if (Math.abs(v - t.ans) < 0.0001) {
      finishCheck(true, t.explain);
    } else if (t.trap !== null && t.trap !== undefined && Math.abs(v - t.trap) < 0.0001) {
      finishCheck(false, `${t.trapMsg} ${t.explain}`);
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
    const isQcm = t.kind === 'prefix';
    const svg = buildSciScaleSvg(t, st.checked);

    host.innerHTML = `
      <div class="ps-topbar">
        <div>
          <strong style="font-size:1.04rem;">⚡ Défi Puissances &amp; Notation Scientifique — Ch. 6</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Pièges (−3)² vs −3², règles de 10ⁿ, notation scientifique &amp; préfixes SI</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_PUISSANCES_320._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_PUISSANCES_320.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="ps-prompt-box">
        <div style="font-size:0.96rem; font-weight:800; line-height:1.5;">${t.promptFr}</div>
        ${st.showEn ? `<div class="ps-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_PUISSANCES_320.speakEn()">🔊</button></div>` : ''}
      </div>

      ${svg ? `<div style="text-align:center;">${svg}</div>` : ''}

      ${isQcm ? `
        <div class="ps-opts-grid">
          ${t.opts.map(o => {
            const cls = st.checked ? (o.id === t.okId ? 'is-ok' : (o.id === st.pickedOpt ? 'is-ko' : '')) : '';
            return `<button type="button" class="ps-opt-btn ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_PUISSANCES_320.pick('${o.id}')">${esc(o.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
          ${!st.checked
            ? `<button type="button" class="btn btn-secondary" onclick="window.PH_PUISSANCES_320._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PUISSANCES_320.next()">🎲 Question suivante →</button>`}
        </div>` : (t.kind === 'sci' ? `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phPuisSciA" class="auto-draft-input" aria-label="Mantisse a" style="max-width:96px;" ${st.checked ? 'disabled' : ''} placeholder="a (ex: 4,5)" value="${esc(st.sciA)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PUISSANCES_320.check(); }">
          <strong style="font-size:1.05rem;">× 10 ^</strong>
          <input type="text" id="phPuisSciN" class="auto-draft-input" aria-label="Exposant n" style="max-width:80px;" ${st.checked ? 'disabled' : ''} placeholder="n" value="${esc(st.sciN)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PUISSANCES_320.check(); }">
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PUISSANCES_320.check()">✅ Vérifier</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_PUISSANCES_320._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PUISSANCES_320.next()">🎲 Question suivante →</button>`}
        </div>` : `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          ${t.kind === 'regles' ? '<strong style="font-size:1rem;">n =</strong>' : ''}
          <input type="text" id="phPuisInp" class="auto-draft-input" aria-label="Réponse puissances" style="max-width:175px;" ${st.checked ? 'disabled' : ''} placeholder="${t.kind === 'regles' ? 'Exposant n (ex: −2)' : 'Ex : −9 ou 0,01'}" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PUISSANCES_320.check(); }">
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PUISSANCES_320.check()">✅ Vérifier</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_PUISSANCES_320._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PUISSANCES_320.next()">🎲 Question suivante →</button>`}
        </div>`)}

      ${st.showHint && !st.checked ? `<div class="ps-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="ps-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phPuissancesOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.sciA = ''; st.sciN = ''; st.pickedOpt = null; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phPuissancesOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phPuissancesOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Puissances et Notation Scientifique');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:498; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card ps-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">⚡ Défi Puissances &amp; Notation Scientifique — Ch. 6 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Puissances" onclick="window.PH_PUISSANCES_320.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phPuissancesTbiHost" class="ps-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phPuissancesTbiHost');
  }

  window.PH_PUISSANCES_320 = {
    makeTask,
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
      id: 'tool_puissances_defi_v320',
      cat: '⚡ Puiss.',
      icon: '⚡',
      label: 'Défi Puissances & Notation Scientifique — Ch. 6 (Signes, 10ⁿ, Sci, SI)',
      kw: 'puissances exposant notation scientifique prefixes kilo mega giga milli micro nano ch06',
      run: () => openTbiModal('mix')
    });
  }
})();
