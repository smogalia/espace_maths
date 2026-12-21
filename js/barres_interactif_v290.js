/* ==========================================================================
 * 🧱 DÉFI MODÈLES EN BARRES — CH. 19 (MÉTHODE SINGAPOUR / REP+ — v289 / v290)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 familles de problèmes : Multiple & Somme • Écart • Fraction d'un tout • Équation ax+b=c
 *   • Échafaudage en 2 étapes : 1) Comprendre le schéma en barres SVG  2) Calculer 1 part & réponse
 *   • Contextes collège / La Réunion + Mode 🇬🇧 DNL optionnel (OFF par défaut) avec audio en-GB
 *   • +30 XP, Heatmap, log Cloud BARRES_CH19, Mode Sombre, RGAA aria-live & clavier Échap
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_barres_stats_v1';
  const FAMILIES = [
    { id: 'mix',    label: '🔀 Mix (4 types)' },
    { id: 'mult',   label: '× Multiple & Somme' },
    { id: 'diff',   label: '− Écart / Différence' },
    { id: 'frac',   label: '🍰 Fraction d’un tout' },
    { id: 'eq',     label: '⚖️ Équation ax + b = c' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const fracHtml = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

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
        return {
          ok: Number(p.ok) || 0,
          total: Number(p.total) || 0,
          bestStreak: Number(p.bestStreak) || 0
        };
      }
    } catch (e) {}
    return { ok: 0, total: 0, bestStreak: 0 };
  }

  function saveStats(s) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function normNum(s) {
    const clean = String(s == null ? '' : s)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/−/g, '-')
      .replace(/(?:€|euros?|euro|kg|g|km|m|l|litres?|billes?|mangas?|letchis?|élèves?|eleves?|ans?|points?|pts?)$/i, '');
    if (!clean || !/^-?\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function mkUniqueOptions(correct, candidates) {
    const arr = [correct];
    for (const c of candidates) {
      if (arr.length >= 4) break;
      if (c && !arr.includes(c)) arr.push(c);
    }
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return { opts: arr, okIdx: arr.indexOf(correct) };
  }

  function generateProblem(family) {
    const fam = (!family || family === 'mix') ? pick(['mult', 'diff', 'frac', 'eq']) : family;

    if (fam === 'mult') {
      const ctx = pick([
        { p1: 'Tom', p2: 'Léa', unit: '€', item: 'économies', itemEn: 'in savings' },
        { p1: 'Inès', p2: 'Yanis', unit: 'mangas', item: 'mangas', itemEn: 'mangas' },
        { p1: 'Chloé', p2: 'Maël', unit: 'letchis', item: 'letchis', itemEn: 'lychees' }
      ]);
      const k = pick([2, 3, 4]);
      const part = rInt(5, 16);
      const total = (k + 1) * part;
      const askBig = Math.random() < 0.5;
      const ansVal = askBig ? k * part : part;
      const qLabel = askBig ? ctx.p2 : ctx.p1;
      const step1Correct = `${k + 1} parts égales`;
      const s1 = mkUniqueOptions(step1Correct, [`${k} parts égales`, `${k + 2} parts égales`, `${k * 2} parts égales`]);

      return {
        kind: 'mult',
        tag: 'Multiple & Somme',
        p1: ctx.p1, p2: ctx.p2, k, part, total, unit: ctx.unit, askBig,
        qFr: `${ctx.p2} a <strong>${k} fois plus</strong> ${ctx.unit === '€' ? 'd’euros' : 'de ' + ctx.item} que ${ctx.p1}. Ensemble, ils en ont <strong>${total} ${ctx.unit}</strong>. Combien en a <strong>${qLabel}</strong> ?`,
        qEn: `${ctx.p2} has ${k} times as many ${ctx.itemEn} as ${ctx.p1}. Altogether they have ${total} ${ctx.unit === '€' ? 'euros' : ctx.itemEn}. How many does ${qLabel} have?`,
        step1Prompt: `Étape 1 : Pour représenter le total (${total} ${ctx.unit}), combien de parts égales faut-il dessiner au total ?`,
        step1Opts: s1.opts,
        step1Ok: s1.okIdx,
        step1Explain: `${ctx.p1} = <strong>1 part</strong> et ${ctx.p2} = <strong>${k} parts</strong> → soit <strong>${k + 1} parts égales</strong> au total !`,
        step2Prompt: `Étape 2 : Calcule 1 part, puis la part de <strong>${qLabel}</strong> (en ${ctx.unit}) :`,
        partAns: part,
        finalAns: ansVal,
        hint: `1 part = ${total} ÷ ${k + 1} = ${part} ${ctx.unit}${askBig ? `. Ensuite ${ctx.p2} a ${k} parts : ${k} × ${part} !` : '.'}`,
        explain: `1 part = ${total} ÷ ${k + 1} = <strong>${part} ${ctx.unit}</strong>. ${askBig ? `${ctx.p2} = ${k} × ${part} = <strong>${ansVal} ${ctx.unit}</strong>.` : `Donc ${ctx.p1} = <strong>${ansVal} ${ctx.unit}</strong>.`}`
      };
    }

    if (fam === 'diff') {
      const ctx = pick([
        { p1: 'Léo', p2: 'Sara', unit: '€', more: 'de plus que' },
        { p1: 'Enzo', p2: 'Aïcha', unit: 'billes', more: 'de plus que' },
        { p1: 'Gabriel', p2: 'Jade', unit: 'points', more: 'de plus que' }
      ]);
      const small = rInt(8, 22);
      const diff = pick([6, 8, 10, 12, 14, 16]);
      const big = small + diff;
      const total = small + big;
      const askBig = Math.random() < 0.55;
      const ansVal = askBig ? big : small;
      const qLabel = askBig ? ctx.p2 : ctx.p1;
      const step1Correct = `Soustraire l’écart (${total} − ${diff})`;
      const s1 = mkUniqueOptions(step1Correct, [
        `Diviser ${total} par 3`,
        `Ajouter l’écart (${total} + ${diff})`,
        `Multiplier ${diff} par 2`
      ]);

      return {
        kind: 'diff',
        tag: 'Écart / Différence',
        p1: ctx.p1, p2: ctx.p2, small, diff, big, total, unit: ctx.unit, askBig,
        qFr: `Ensemble, ${ctx.p1} et ${ctx.p2} ont <strong>${total} ${ctx.unit}</strong>. ${ctx.p2} a <strong>${diff} ${ctx.unit}</strong> ${ctx.more} ${ctx.p1}. Combien en a <strong>${qLabel}</strong> ?`,
        qEn: `Altogether, ${ctx.p1} and ${ctx.p2} have ${total}. ${ctx.p2} has ${diff} more than ${ctx.p1}. How many does ${qLabel} have?`,
        step1Prompt: `Étape 1 : Pour obtenir deux barres de même longueur (2 parts égales), que fait-on en premier ?`,
        step1Opts: s1.opts,
        step1Ok: s1.okIdx,
        step1Explain: `On enlève le « morceau en trop » (${diff} ${ctx.unit}) : ${total} − ${diff} = <strong>${total - diff} ${ctx.unit}</strong> pour 2 parts égales !`,
        step2Prompt: `Étape 2 : Trouve la part de <strong>${qLabel}</strong> (en ${ctx.unit}) :`,
        partAns: small,
        finalAns: ansVal,
        hint: `2 parts égales = ${total} − ${diff} = ${total - diff}, donc 1 part (${ctx.p1}) = ${total - diff} ÷ 2 = ${small}${askBig ? `. Ensuite ${ctx.p2} = ${small} + ${diff} !` : '.'}`,
        explain: `${ctx.p1} = (${total} − ${diff}) ÷ 2 = <strong>${small} ${ctx.unit}</strong>. ${askBig ? `${ctx.p2} = ${small} + ${diff} = <strong>${big} ${ctx.unit}</strong>.` : `Donc ${ctx.p1} = <strong>${small} ${ctx.unit}</strong>.`}`
      };
    }

    if (fam === 'frac') {
      const fracs = [
        { n: 2, d: 3 }, { n: 3, d: 4 }, { n: 2, d: 5 }, { n: 3, d: 5 }, { n: 4, d: 5 }, { n: 3, d: 7 }
      ];
      const f = pick(fracs);
      const unitVal = rInt(4, 15);
      const knownVal = f.n * unitVal;
      const totalVal = f.d * unitVal;
      const step1Correct = `Diviser ${knownVal} par ${f.n}`;
      const s1 = mkUniqueOptions(step1Correct, [
        `Diviser ${knownVal} par ${f.d}`,
        `Multiplier ${knownVal} par ${f.n}`,
        `Soustraire ${f.n} à ${knownVal}`
      ]);
      const ctx = pick([
        { label: 'une tirelire', unit: '€', labelEn: 'a piggy bank' },
        { label: 'un réservoir d’eau', unit: 'L', labelEn: 'a water tank' },
        { label: 'un trajet vers Cilaos', unit: 'km', labelEn: 'a trip to Cilaos' }
      ]);

      return {
        kind: 'frac',
        tag: 'Fraction d’un tout (inverse)',
        n: f.n, d: f.d, unitVal, knownVal, totalVal, unit: ctx.unit,
        qFr: `Les ${fracHtml(f.n, f.d)} ${ctx.label.startsWith('un ') ? 'd’' + ctx.label : 'de ' + ctx.label} représentent <strong>${knownVal} ${ctx.unit}</strong>. Quelle est la valeur <strong>totale</strong> (${f.d} parts) ?`,
        qEn: `${f.n}/${f.d} of ${ctx.labelEn} is equal to ${knownVal} ${ctx.unit}. What is the whole amount?`,
        step1Prompt: `Étape 1 : Comme ${f.n} parts égales valent ${knownVal} ${ctx.unit}, comment trouver la valeur d’<strong>1 seule part</strong> ?`,
        step1Opts: s1.opts,
        step1Ok: s1.okIdx,
        step1Explain: `1 part (${fracHtml(1, f.d)}) vaut ${knownVal} ÷ ${f.n} = <strong>${unitVal} ${ctx.unit}</strong> !`,
        step2Prompt: `Étape 2 : Quelle est la valeur <strong>totale</strong> des ${f.d} parts (en ${ctx.unit}) ?`,
        partAns: unitVal,
        finalAns: totalVal,
        hint: `Multiplie 1 part (${unitVal} ${ctx.unit}) par le nombre total de parts (${f.d}) !`,
        explain: `1 part = ${knownVal} ÷ ${f.n} = ${unitVal} ${ctx.unit} → Tout (${f.d} parts) = ${f.d} × ${unitVal} = <strong>${totalVal} ${ctx.unit}</strong>.`
      };
    }

    // Équation visuelle ax + b = c
    const a = pick([2, 3, 4, 5]);
    const x = rInt(4, 14);
    const b = rInt(3, 15);
    const c = a * x + b;
    const step1Correct = `Enlever ${b} (${c} − ${b})`;
    const s1 = mkUniqueOptions(step1Correct, [
      `Diviser ${c} par ${a}`,
      `Ajouter ${b} (${c} + ${b})`,
      `Diviser ${b} par ${a}`
    ]);

    return {
      kind: 'eq',
      tag: 'Équation visuelle ax + b = c',
      a, b, c, x, unit: '€',
      qFr: `<strong>${a} pochettes identiques</strong> (valeur x chacune) et un billet de <strong>${b} €</strong> valent ensemble <strong>${c} €</strong> (${a}x + ${b} = ${c}). Quel est le prix <strong>x</strong> d’une pochette ?`,
      qEn: `${a} identical packs (costing x euros each) plus ${b} euros total ${c} euros. Find the cost x of one pack.`,
      step1Prompt: `Étape 1 : Pour isoler les ${a} parts « x », quelle opération fait-on d’abord des deux côtés ?`,
      step1Opts: s1.opts,
      step1Ok: s1.okIdx,
      step1Explain: `${a}x = ${c} − ${b} = <strong>${c - b} €</strong> (la part fixe de ${b} € est retirée des deux côtés) !`,
      step2Prompt: `Étape 2 : Trouve le prix <strong>x</strong> d’une pochette (en €) :`,
      partAns: x,
      finalAns: x,
      hint: `Il reste ${c - b} € répartis en ${a} pochettes égales : x = ${c - b} ÷ ${a} !`,
      explain: `${a}x + ${b} = ${c} → ${a}x = ${c - b} → x = ${c - b} ÷ ${a} = <strong>${x} €</strong>.`
    };
  }

  function buildBarSvg(prob, showStep1, showFinal) {
    const W = 320;
    const partLbl = (val) => (showFinal ? String(val) : (showStep1 ? '?' : ''));

    if (prob.kind === 'mult') {
      const unitW = Math.min(54, Math.floor(210 / prob.k));
      const xStart = 66;
      const drawRow = (y, cnt, fill, stroke, name) => {
        let cells = '';
        for (let i = 0; i < cnt; i++) {
          cells += `<rect x="${xStart + i * unitW}" y="${y}" width="${unitW - 2}" height="28" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
          if (showFinal || showStep1) {
            cells += `<text x="${xStart + i * unitW + (unitW - 2) / 2}" y="${y + 18}" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">${partLbl(prob.part)}</text>`;
          }
        }
        return `<text x="${xStart - 8}" y="${y + 18}" text-anchor="end" font-size="11" font-weight="900" fill="#1e293b">${esc(name)}</text>${cells}`;
      };
      return `<svg viewBox="0 0 ${W} 112" class="br-svg" role="img" aria-label="Schéma en barres multiple et somme">
        ${drawRow(16, 1, '#bfdbfe', '#2563eb', prob.p1)}
        ${drawRow(54, prob.k, '#fde68a', '#d97706', prob.p2)}
        <line x1="${xStart + prob.k * unitW + 10}" y1="16" x2="${xStart + prob.k * unitW + 10}" y2="82" stroke="#16a34a" stroke-width="2.4"/>
        <text x="${xStart + prob.k * unitW + 16}" y="46" font-size="10.5" font-weight="900" fill="#15803d">Total</text>
        <text x="${xStart + prob.k * unitW + 16}" y="61" font-size="11" font-weight="900" fill="#14532d">${prob.total}</text>
        <text x="${W / 2}" y="102" text-anchor="middle" font-size="9.8" font-weight="800" fill="#475569">${showStep1 ? `${prob.k + 1} parts égales = ${prob.total} ${prob.unit}` : 'Schéma en barres à compléter (Étape 1)'}</text>
      </svg>`;
    }

    if (prob.kind === 'diff') {
      const xStart = 66;
      const baseW = 148, extraW = 68;
      return `<svg viewBox="0 0 ${W} 114" class="br-svg" role="img" aria-label="Schéma en barres écart">
        <text x="${xStart - 8}" y="34" text-anchor="end" font-size="11" font-weight="900" fill="#1e293b">${esc(prob.p1)}</text>
        <rect x="${xStart}" y="16" width="${baseW}" height="28" rx="5" fill="#bfdbfe" stroke="#2563eb" stroke-width="1.8"/>
        <text x="${xStart + baseW / 2}" y="34" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${showFinal ? prob.small : '?'}</text>

        <text x="${xStart - 8}" y="72" text-anchor="end" font-size="11" font-weight="900" fill="#1e293b">${esc(prob.p2)}</text>
        <rect x="${xStart}" y="54" width="${baseW}" height="28" rx="5" fill="#bfdbfe" stroke="#2563eb" stroke-width="1.8"/>
        <text x="${xStart + baseW / 2}" y="72" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${showFinal ? prob.small : '?'}</text>
        <rect x="${xStart + baseW}" y="54" width="${extraW}" height="28" rx="5" fill="#fecaca" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="${showStep1 ? '4,2' : 'none'}"/>
        <text x="${xStart + baseW + extraW / 2}" y="72" text-anchor="middle" font-size="10.5" font-weight="900" fill="#991b1b">+${prob.diff}</text>

        <text x="${xStart + baseW + extraW + 8}" y="46" font-size="9.8" font-weight="900" fill="#15803d">Total</text>
        <text x="${xStart + baseW + extraW + 8}" y="60" font-size="11" font-weight="900" fill="#14532d">${prob.total}</text>
        <text x="${W / 2}" y="104" text-anchor="middle" font-size="9.8" font-weight="800" fill="#475569">${showStep1 ? `2 parts égales = ${prob.total} − ${prob.diff} = ${prob.total - prob.diff}` : 'On repère l’écart rouge (+' + prob.diff + ')'}</text>
      </svg>`;
    }

    if (prob.kind === 'frac') {
      const xStart = 20, totW = 280;
      const cw = totW / prob.d;
      let rects = '';
      for (let i = 0; i < prob.d; i++) {
        const isKnown = i < prob.n;
        rects += `<rect x="${(xStart + i * cw).toFixed(1)}" y="34" width="${(cw - 2).toFixed(1)}" height="32" rx="4" fill="${isKnown ? '#86efac' : '#e2e8f0'}" stroke="${isKnown ? '#16a34a' : '#94a3b8'}" stroke-width="1.6"/>`;
        if (showFinal || (showStep1 && isKnown)) {
          rects += `<text x="${(xStart + i * cw + (cw - 2) / 2).toFixed(1)}" y="54" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">${showFinal ? prob.unitVal : '?'}</text>`;
        }
      }
      const knowEnd = xStart + prob.n * cw;
      return `<svg viewBox="0 0 ${W} 106" class="br-svg" role="img" aria-label="Schéma en barres fraction d’un tout">
        <line x1="${xStart}" y1="24" x2="${knowEnd.toFixed(1)}" y2="24" stroke="#15803d" stroke-width="2.4"/>
        <text x="${((xStart + knowEnd) / 2).toFixed(1)}" y="17" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">${prob.n} parts = ${prob.knownVal} ${prob.unit}</text>
        ${rects}
        <line x1="${xStart}" y1="76" x2="${xStart + totW}" y2="76" stroke="#1e3a8a" stroke-width="2.2"/>
        <text x="${xStart + totW / 2}" y="93" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">Tout (${prob.d} parts) = ${showFinal ? prob.totalVal + ' ' + prob.unit : '?'}</text>
      </svg>`;
    }

    // eq : ax + b = c
    const xStart = 20, totW = 280;
    const bW = 74;
    const xArea = totW - bW;
    const xW = xArea / prob.a;
    let boxes = '';
    for (let i = 0; i < prob.a; i++) {
      boxes += `<rect x="${(xStart + i * xW).toFixed(1)}" y="34" width="${(xW - 2).toFixed(1)}" height="32" rx="5" fill="#c7d2fe" stroke="#4f46e5" stroke-width="1.8"/>`;
      boxes += `<text x="${(xStart + i * xW + (xW - 2) / 2).toFixed(1)}" y="54" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e1b4b">${showFinal ? prob.x : 'x'}</text>`;
    }
    return `<svg viewBox="0 0 ${W} 106" class="br-svg" role="img" aria-label="Schéma en barres équation">
      <line x1="${xStart}" y1="24" x2="${xStart + totW}" y2="24" stroke="#15803d" stroke-width="2.4"/>
      <text x="${xStart + totW / 2}" y="17" text-anchor="middle" font-size="10.8" font-weight="900" fill="#14532d">Total = ${prob.c} €</text>
      ${boxes}
      <rect x="${(xStart + xArea).toFixed(1)}" y="34" width="${bW}" height="32" rx="5" fill="#fde68a" stroke="#d97706" stroke-width="1.8" stroke-dasharray="${showStep1 ? '4,2' : 'none'}"/>
      <text x="${(xStart + xArea + bW / 2).toFixed(1)}" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#92400e">+${prob.b} €</text>
      <text x="${W / 2}" y="92" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">${showStep1 ? `${prob.a}x = ${prob.c} − ${prob.b} = ${prob.c - prob.b} €` : `${prob.a}x + ${prob.b} = ${prob.c}`}</text>
    </svg>`;
  }

  const st = {
    targetId: 'stuBarresWrap',
    family: 'mix',
    prob: null,
    step: 1,         // 1 (modèle) | 2 (calcul) | 3 (terminé)
    step1Picked: null,
    showHint: false,
    showEn: false,   // Bonus DNL optionnel (OFF par défaut)
    inputVal: '',
    fb: '',
    fbOk: false,
    streak: 0,
    stats: loadStats()
  };

  function newProblem(fam) {
    if (fam) st.family = fam;
    st.prob = generateProblem(st.family);
    st.step = 1;
    st.step1Picked = null;
    st.showHint = false;
    st.inputVal = '';
    st.fb = '';
    st.fbOk = false;
    renderUI();
  }

  function pickStep1(idx) {
    if (!st.prob || st.step !== 1) return;
    st.step1Picked = idx;
    if (idx === st.prob.step1Ok) {
      st.step = 2;
      st.fbOk = true;
      st.fb = `✅ Exact ! ${st.prob.step1Explain}`;
      beep(780, 0.1);
      announce('Étape 1 réussie, passe au calcul final.');
    } else {
      st.fbOk = false;
      st.fb = `🔎 Pas tout à fait ! Observe bien le schéma en barres et réessaie.`;
      beep(240, 0.11);
      announce('Essaie une autre option pour le schéma en barres.');
    }
    renderUI();
  }

  function checkStep2() {
    if (!st.prob || st.step !== 2) return;
    const inp = document.getElementById('phBarresInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) {
      st.fbOk = false;
      st.fb = 'Écris un nombre avant de valider.';
      renderUI();
      return;
    }
    st.stats.total++;
    if (Math.abs(v - st.prob.finalAns) < 0.01) {
      st.step = 3;
      st.fbOk = true;
      st.stats.ok++;
      st.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `🏆 Bravo (+30 XP) ! ${st.prob.explain}`;
      beep(900, 0.15);
      announce('Bravo, problème résolu avec succès !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_barres_ch19', 30, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('BARRES_CH19', st.prob.kind.toUpperCase(), 1, 1, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.step = 3;
      st.fbOk = false;
      st.streak = 0;
      st.fb = `❌ Pas tout à fait (tu as écrit ${st.inputVal}). ${st.prob.explain}`;
      beep(220, 0.14);
      announce(`Réponse attendue : ${st.prob.finalAns}`);
    }
    saveStats(st.stats);
    renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.prob) st.prob = generateProblem(st.family);
    const p = st.prob;

    host.innerHTML = `
      <div class="br-topbar">
        <div>
          <strong style="font-size:1.04rem;">🧱 Défi Modèles en Barres (Ch. 19 — Singapour / REP+)</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">2 étapes guidées : 1) Comprendre le schéma → 2) Calculer</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_BARRES_290._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${FAMILIES.map(f => `<button type="button" class="btn ${st.family === f.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_BARRES_290.next('${f.id}')">${f.label}</button>`).join('')}
      </div>

      <div class="br-problem-box">
        <div style="font-size:0.72rem; font-weight:900; color:#4338ca; text-transform:uppercase; margin-bottom:4px;">📌 ${esc(p.tag)}</div>
        <div style="font-size:0.98rem; font-weight:800; line-height:1.5;">${p.qFr}</div>
        ${st.showEn ? `
          <div class="br-en-box">
            <span>🇬🇧 ${esc(p.qEn)}</span>
            <button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter l’énoncé en anglais" onclick="window.PH_BARRES_290.speakEn()">🔊</button>
          </div>` : ''}
      </div>

      <div class="br-svg-wrap">
        ${buildBarSvg(p, st.step >= 2, st.step === 3)}
      </div>

      ${st.step === 1 ? `
        <div class="br-step-box">
          <div style="font-size:0.86rem; font-weight:900; margin-bottom:7px;">${p.step1Prompt}</div>
          <div class="br-opts-grid">
            ${p.step1Opts.map((opt, idx) => `<button type="button" class="br-opt-btn ${st.step1Picked === idx && idx !== p.step1Ok ? 'is-ko' : ''}" onclick="window.PH_BARRES_290.pick1(${idx})">${esc(opt)}</button>`).join('')}
          </div>
        </div>` : (st.step === 2 ? `
        <div class="br-step-box">
          <div style="font-size:0.88rem; font-weight:900; margin-bottom:7px;">${p.step2Prompt}</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
            <input type="text" id="phBarresInp" class="auto-draft-input" aria-label="Réponse finale du problème" style="max-width:180px;" placeholder="Ex : ${p.finalAns}" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_BARRES_290.check2(); }">
            <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_BARRES_290.check2()">✅ Valider</button>
            <button type="button" class="btn btn-secondary" onclick="window.PH_BARRES_290._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>
          </div>
          ${st.showHint ? `<div class="br-hint-box">💡 ${esc(p.hint)}</div>` : ''}
        </div>` : `
        <div style="text-align:center;">
          <button type="button" class="btn btn-primary" style="padding:9px 20px; font-weight:900;" onclick="window.PH_BARRES_290.next()">🎲 Nouveau problème →</button>
        </div>`)}

      ${st.fb ? `<div class="br-fb ${st.fbOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phBarresOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(fam) {
    if (fam) { st.family = fam; st.prob = generateProblem(fam); st.step = 1; st.step1Picked = null; st.fb = ''; st.inputVal = ''; st.showHint = false; }
    let ov = document.getElementById('phBarresOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phBarresOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Modèles en Barres');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:487; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card br-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">🧱 Défi Modèles en Barres — Ch. 19 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Modèles en Barres" onclick="window.PH_BARRES_290.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phBarresTbiHost" class="br-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phBarresTbiHost');
  }

  window.PH_BARRES_290 = {
    generateProblem,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    pick1: pickStep1,
    check2: checkStep2,
    next: newProblem,
    speakEn: () => { if (st.prob) speakEn(st.prob.qEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_barres_defi_v290',
      cat: '🧱 Barres',
      icon: '🧱',
      label: 'Défi Modèles en Barres (Ch. 19 — 4 types + 🇬🇧 DNL)',
      kw: 'modeles en barres schema singapour partage ecart fraction equation dnl ch19',
      run: () => openTbiModal('mix')
    });
  }
})();
