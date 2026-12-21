/* ==========================================================================
 * 📊 DÉFI STATISTIQUES : MOYENNE, MÉDIANE, ÉTENDUE & ANGLES 360° — CH. 8 (v306 / v308)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Moyenne & Pondérée • Médiane & Étendue (séries non rangées,
 *     anti-piège tri obligatoire) • Fréquences & Angles 360° (Camembert SVG) •
 *     Lecture Diagramme en Bâtons (SVG)
 *   • Option 🇬🇧 DNL (OFF par défaut + audio en-GB), +25 XP, Heatmap, Cloud & RGAA
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_stats_ch08_v1';
  const MODES = [
    { id: 'mix',    label: '🔀 Mix (4 modes)' },
    { id: 'moy',    label: '📊 Moyenne / Pondérée' },
    { id: 'med',    label: '📏 Médiane & Étendue' },
    { id: 'pie',    label: '🥧 Fréquences & 360°' },
    { id: 'batons', label: '📈 Diagramme Bâtons' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtFr = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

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
    const clean = String(s == null ? '' : s)
      .trim().toLowerCase()
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/−/g, '-')
      .replace(/(?:°|%|pts?|points?|élèves?|eleves?|ans?)$/i, '');
    if (!clean || !/^-?\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['moy', 'med', 'pie', 'batons']) : forcedMode;

    // 1. MOYENNE & MOYENNE PONDÉRÉE
    if (m === 'moy') {
      const isWeighted = Math.random() < 0.55;
      if (!isWeighted) {
        const sets = [
          { vals: [10, 14, 12, 16, 13], mean: 13 },
          { vals: [8, 12, 15, 11, 14],  mean: 12 },
          { vals: [9, 15, 13, 17, 11],  mean: 13 },
          { vals: [11, 16, 14, 15],     mean: 14 },
          { vals: [7, 13, 12, 16, 17],  mean: 13 },
          { vals: [10, 12, 18, 14, 16], mean: 14 }
        ];
        const s = pick(sets);
        const sum = s.vals.reduce((a, b) => a + b, 0);
        return {
          kind: 'moy', sub: 'simple',
          vals: s.vals,
          ans: s.mean, unit: '/20', tol: 0.05,
          trapVal: null, trapMsg: '',
          promptFr: `Voici les notes d’un élève : <strong>${s.vals.join(' ; ')}</strong>. Calcule sa <strong>moyenne</strong> :`,
          promptEn: `Find the mean of these scores: ${s.vals.join(', ')}.`,
          hint: `Additionne toutes les notes (${sum}), puis divise par le nombre de notes (${s.vals.length}) !`,
          explain: `Moyenne = (${s.vals.join(' + ')}) ÷ ${s.vals.length} = ${sum} ÷ ${s.vals.length} = <strong>${fmtFr(s.mean)}</strong>.`
        };
      }
      const wSets = [
        { vals: [8, 12, 16],  effs: [2, 5, 3], mean: 12.4 },
        { vals: [10, 12, 15], effs: [3, 4, 3], mean: 12.3 },
        { vals: [9, 12, 15],  effs: [2, 4, 4], mean: 12.6 },
        { vals: [8, 10, 14],  effs: [1, 4, 5], mean: 11.8 },
        { vals: [10, 14, 18], effs: [3, 4, 3], mean: 14   }
      ];
      const ws = pick(wSets);
      const totEff = ws.effs.reduce((a, b) => a + b, 0);
      const wSum = ws.vals.reduce((acc, v, i) => acc + v * ws.effs[i], 0);
      const naiveMean = Math.round((ws.vals.reduce((a, b) => a + b, 0) / ws.vals.length) * 100) / 100;
      return {
        kind: 'moy', sub: 'weighted',
        vals: ws.vals, effs: ws.effs,
        ans: ws.mean, unit: '', tol: 0.05,
        trapVal: naiveMean,
        trapMsg: `⚠️ Piège de la moyenne pondérée ! Il ne faut pas faire (${ws.vals.join('+')})÷${ws.vals.length}, mais tenir compte des effectifs (total = ${totEff}) !`,
        promptFr: 'Calcule la <strong>moyenne pondérée</strong> de cette série présentée en tableau d’effectifs :',
        promptEn: 'Calculate the weighted mean from this frequency table.',
        hint: `Calcule (${ws.vals.map((v, i) => `${v}×${ws.effs[i]}`).join(' + ')}) = ${wSum}, puis divise par l’effectif total (${totEff}) !`,
        explain: `Moyenne pondérée = (${ws.vals.map((v, i) => `${v}×${ws.effs[i]}`).join(' + ')}) ÷ ${totEff} = ${wSum} ÷ ${totEff} = <strong>${fmtFr(ws.mean)}</strong>.`
      };
    }

    // 2. MÉDIANE & ÉTENDUE (SÉRIES NON RANGÉES !)
    if (m === 'med') {
      const askRange = Math.random() < 0.35;
      const oddSets = [
        [14, 7, 19, 11, 13],
        [18, 9, 12, 16, 8, 15, 11],
        [22, 15, 29, 18, 25],
        [16, 10, 14, 6, 12]
      ];
      const evenSets = [
        [15, 8, 12, 19, 10, 16],
        [17, 9, 14, 11, 20, 13],
        [18, 6, 12, 10, 15, 14]
      ];
      const raw = Math.random() < 0.55 ? pick(oddSets) : pick(evenSets);
      const sorted = [...raw].sort((a, b) => a - b);
      const n = sorted.length;

      if (askRange) {
        const et = sorted[n - 1] - sorted[0];
        return {
          kind: 'med', sub: 'range',
          raw, sorted,
          ans: et, unit: '', tol: 0.01,
          trapVal: null, trapMsg: '',
          promptFr: `Voici une série statistique : <strong>${raw.join(' ; ')}</strong>. Calcule l’<strong>étendue</strong> de cette série :`,
          promptEn: `Find the range of this data set: ${raw.join(', ')}.`,
          hint: `Étendue = Valeur maximale − Valeur minimale (${sorted[n - 1]} − ${sorted[0]}) !`,
          explain: `Max = ${sorted[n - 1]}, Min = ${sorted[0]} → Étendue = ${sorted[n - 1]} − ${sorted[0]} = <strong>${et}</strong>.`
        };
      }

      const med = n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
      const unsortedMid = n % 2 === 1 ? raw[(n - 1) / 2] : (raw[n / 2 - 1] + raw[n / 2]) / 2;
      return {
        kind: 'med', sub: 'median',
        raw, sorted,
        ans: med, unit: '', tol: 0.01,
        trapVal: Math.abs(unsortedMid - med) > 0.01 ? unsortedMid : null,
        trapMsg: '⚠️ Piège classique ! Il faut TOUJOURS ranger les valeurs dans l’ordre croissant AVANT de chercher la médiane !',
        promptFr: `Voici une série statistique : <strong>${raw.join(' ; ')}</strong>. Détermine la <strong>médiane</strong> de cette série :`,
        promptEn: `Find the median of this data set: ${raw.join(', ')}.`,
        hint: `Étape 1 : range dans l’ordre croissant (${sorted.join(' ≤ ')}). Étape 2 : ${n % 2 === 1 ? 'prends la valeur centrale' : 'fais la moyenne des 2 valeurs centrales'} !`,
        explain: `Série rangée : <strong>${sorted.join(' ≤ ')}</strong> (${n} valeurs) → Médiane = <strong>${fmtFr(med)}</strong>.`
      };
    }

    // 3. FRÉQUENCES & ANGLES 360° (DIAGRAMME CIRCULAIRE SVG)
    if (m === 'pie') {
      const pies = [
        { labels: ['Foot', 'Basket', 'Surf', 'Autre'], effs: [10, 5, 3, 2], tot: 20, cols: ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6'] },
        { labels: ['Bus', 'Voiture', 'À pied', 'Vélo'], effs: [12, 8, 6, 4], tot: 30, cols: ['#3b82f6', '#ef4444', '#10b981', '#f59e0b'] },
        { labels: ['Manga', 'Roman', 'BD', 'Sport'],   effs: [9, 6, 6, 3],  tot: 24, cols: ['#6366f1', '#10b981', '#f59e0b', '#ec4899'] },
        { labels: ['4eA', '4eB', '4eC', '4eD'],        effs: [12, 9, 9, 6], tot: 36, cols: ['#2563eb', '#16a34a', '#d97706', '#9333ea'] }
      ];
      const p = pick(pies);
      const tIdx = pick([0, 1, 2]);
      const askAngle = Math.random() < 0.65;
      const eff = p.effs[tIdx];
      const pct = Math.round((eff / p.tot) * 1000) / 10;
      const deg = Math.round((eff / p.tot) * 3600) / 10;

      if (askAngle) {
        return {
          kind: 'pie', sub: 'angle',
          pie: p, tIdx,
          ans: deg, unit: '°', tol: 0.2,
          trapVal: pct,
          trapMsg: `⚠️ Tu as donné le pourcentage (${fmtFr(pct)} %) au lieu de l’angle en degrés (on multiplie par 360°, pas par 100) !`,
          promptFr: `On représente ce tableau (effectif total = <strong>${p.tot}</strong>) par un <strong>diagramme circulaire (360°)</strong>. Quel est l’<strong>angle</strong> (en °) du secteur « <strong>${p.labels[tIdx]}</strong> » (effectif = ${eff}) ?`,
          promptEn: `This table (total frequency = ${p.tot}) is drawn as a pie chart (360°). Find the angle in degrees for "${p.labels[tIdx]}" (frequency ${eff}).`,
          hint: `Angle = (effectif ÷ total) × 360° = (${eff} ÷ ${p.tot}) × 360° !`,
          explain: `Angle = (${eff} ÷ ${p.tot}) × 360° = <strong>${fmtFr(deg)}°</strong> (fréquence = ${fmtFr(pct)} %).`
        };
      }
      return {
        kind: 'pie', sub: 'freq',
        pie: p, tIdx,
        ans: pct, unit: '%', tol: 0.2,
        trapVal: eff,
        trapMsg: `⚠️ ${eff} est l’effectif, pas la fréquence en % ! Divise par le total (${p.tot}) puis multiplie par 100.`,
        promptFr: `Dans ce tableau (total = <strong>${p.tot}</strong>), quelle est la <strong>fréquence en pourcentage (%)</strong> de la catégorie « <strong>${p.labels[tIdx]}</strong> » (effectif = ${eff}) ?`,
        promptEn: `Find the percentage frequency of "${p.labels[tIdx]}" (${eff} out of ${p.tot}).`,
        hint: `Fréquence (%) = (effectif ÷ total) × 100 = (${eff} ÷ ${p.tot}) × 100 !`,
        explain: `Fréquence = (${eff} ÷ ${p.tot}) × 100 = <strong>${fmtFr(pct)} %</strong> (angle = ${fmtFr(deg)}°).`
      };
    }

    // 4. LECTURE DIAGRAMME EN BÂTONS (SVG)
    const barsPresets = [
      { title: 'Nombre de livres lus ce trimestre', xs: ['0', '1', '2', '3', '4'], ys: [3, 6, 8, 5, 3] },
      { title: 'Nombre de frères et sœurs',        xs: ['0', '1', '2', '3', '4'], ys: [4, 9, 6, 4, 2] },
      { title: 'Heures de sport par semaine',      xs: ['1h', '2h', '3h', '4h', '5h'], ys: [2, 5, 7, 4, 2] }
    ];
    const b = pick(barsPresets);
    const tot = b.ys.reduce((s, v) => s + v, 0);
    const sub = pick(['total', 'atleast2', 'pct_max']);
    if (sub === 'total') {
      return {
        kind: 'batons', sub, bar: b, hiIdxs: [0, 1, 2, 3, 4],
        ans: tot, unit: 'élèves', tol: 0.01,
        trapVal: null, trapMsg: '',
        promptFr: `Lis le diagramme en bâtons (« ${b.title} »). Quel est l’<strong>effectif total</strong> de la classe interrogée ?`,
        promptEn: 'Read the bar chart below. What is the total frequency?',
        hint: `Additionne les hauteurs de tous les bâtons : ${b.ys.join(' + ')} !`,
        explain: `Effectif total = ${b.ys.join(' + ')} = <strong>${tot} élèves</strong>.`
      };
    }
    if (sub === 'atleast2') {
      const fav = b.ys[2] + b.ys[3] + b.ys[4];
      return {
        kind: 'batons', sub, bar: b, hiIdxs: [2, 3, 4],
        ans: fav, unit: 'élèves', tol: 0.01,
        trapVal: b.ys[2],
        trapMsg: `⚠️ « Au moins ${b.xs[2]} » signifie ${b.xs[2]} OU PLUS (il faut additionner les 3 derniers bâtons) !`,
        promptFr: `D’après le diagramme (« ${b.title} »), combien d’élèves ont répondu <strong>au moins ${b.xs[2]}</strong> ?`,
        promptEn: `From the bar chart, how many students answered at least ${b.xs[2]}?`,
        hint: `Additionne les effectifs des 3 derniers bâtons (${b.xs[2]}, ${b.xs[3]} et ${b.xs[4]}) !`,
        explain: `Au moins ${b.xs[2]} → ${b.ys[2]} + ${b.ys[3]} + ${b.ys[4]} = <strong>${fav} élèves</strong>.`
      };
    }
    const maxY = Math.max(...b.ys);
    const maxIdx = b.ys.indexOf(maxY);
    const pct = Math.round((maxY / tot) * 1000) / 10;
    return {
      kind: 'batons', sub, bar: b, hiIdxs: [maxIdx],
      ans: pct, unit: '%', tol: 0.2,
      trapVal: maxY,
      trapMsg: `⚠️ ${maxY} est l’effectif du plus grand bâton : pour la fréquence en %, divise par le total (${tot}) × 100 !`,
      promptFr: `D’après le diagramme (effectif total = ${tot}), quelle est la <strong>fréquence en %</strong> de la réponse la plus choisie (<strong>${b.xs[maxIdx]}</strong>) ?`,
      promptEn: `Given total frequency ${tot}, find the percentage frequency of the most common value (${b.xs[maxIdx]}).`,
      hint: `Effectif de « ${b.xs[maxIdx]} » = ${maxY} sur ${tot} → (${maxY} ÷ ${tot}) × 100 !`,
      explain: `Fréquence = (${maxY} ÷ ${tot}) × 100 = <strong>${fmtFr(pct)} %</strong>.`
    };
  }

  function buildVisualHtml(t, checked) {
    if (t.kind === 'moy' && t.sub === 'weighted') {
      return `<table class="st-tbl">
        <thead><tr><th>Valeur</th>${t.vals.map(v => `<td>${v}</td>`).join('')}</tr></thead>
        <tbody><tr><th>Effectif</th>${t.effs.map(e => `<td>${e}</td>`).join('')}</tr></tbody>
      </table>`;
    }

    if (t.kind === 'pie') {
      const p = t.pie;
      const tbl = `<table class="st-tbl" style="margin-bottom:8px;">
        <thead><tr><th>Catégorie</th>${p.labels.map((l, i) => `<td style="${i === t.tIdx ? 'font-weight:900;text-decoration:underline;' : ''}">${esc(l)}</td>`).join('')}<th>Total</th></tr></thead>
        <tbody><tr><th>Effectif</th>${p.effs.map(e => `<td>${e}</td>`).join('')}<th>${p.tot}</th></tr></tbody>
      </table>`;
      const cx = 110, cy = 78, R = 58;
      let startAng = -Math.PI / 2;
      let slices = '';
      p.effs.forEach((e, i) => {
        const sweep = (e / p.tot) * 2 * Math.PI;
        const endAng = startAng + sweep;
        const x1 = cx + R * Math.cos(startAng), y1 = cy + R * Math.sin(startAng);
        const x2 = cx + R * Math.cos(endAng),   y2 = cy + R * Math.sin(endAng);
        const large = sweep > Math.PI ? 1 : 0;
        const hi = i === t.tIdx;
        slices += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${p.cols[i]}" fill-opacity="${hi ? '0.92' : '0.45'}" stroke="#ffffff" stroke-width="${hi ? 2.6 : 1.5}"/>`;
        startAng = endAng;
      });
      const legend = p.labels.map((l, i) => {
        const deg = Math.round((p.effs[i] / p.tot) * 3600) / 10;
        return `<rect x="192" y="${22 + i * 26}" width="12" height="12" rx="3" fill="${p.cols[i]}"/>
                <text x="210" y="${32 + i * 26}" font-size="10.5" font-weight="${i === t.tIdx ? 900 : 700}" fill="#0f172a">${esc(l)} (${p.effs[i]})${checked && i === t.tIdx ? ' → ' + fmtFr(deg) + '°' : ''}</text>`;
      }).join('');
      return `${tbl}<svg viewBox="0 0 340 154" class="st-svg" role="img" aria-label="Diagramme circulaire">
        ${slices}
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#1e293b" stroke-width="1.8"/>
        ${legend}
      </svg>`;
    }

    if (t.kind === 'batons') {
      const b = t.bar;
      const maxY = Math.max(...b.ys, 8);
      const baseY = 142, topY = 26, chartH = baseY - topY;
      let bars = '';
      for (let g = 0; g <= maxY; g += 2) {
        const gy = baseY - (g / maxY) * chartH;
        bars += `<line x1="42" y1="${gy.toFixed(1)}" x2="316" y2="${gy.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
        bars += `<text x="36" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="800" fill="#64748b">${g}</text>`;
      }
      b.ys.forEach((yv, idx) => {
        const bx = 60 + idx * 50;
        const bh = (yv / maxY) * chartH;
        const by = baseY - bh;
        const hi = checked && t.hiIdxs.includes(idx);
        bars += `<rect x="${bx}" y="${by.toFixed(1)}" width="30" height="${bh.toFixed(1)}" rx="4" fill="${hi ? '#16a34a' : '#3b82f6'}" stroke="${hi ? '#14532d' : '#1e3a8a'}" stroke-width="1.5"/>`;
        bars += `<text x="${bx + 15}" y="${(by - 5).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${hi ? '#15803d' : '#1e3a8a'}">${yv}</text>`;
        bars += `<text x="${bx + 15}" y="${baseY + 15}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">${esc(b.xs[idx])}</text>`;
      });
      return `<svg viewBox="0 0 340 172" class="st-svg" role="img" aria-label="Diagramme en bâtons">
        ${bars}
        <line x1="42" y1="${topY}" x2="42" y2="${baseY}" stroke="#0f172a" stroke-width="2"/>
        <line x1="42" y1="${baseY}" x2="318" y2="${baseY}" stroke="#0f172a" stroke-width="2"/>
        <text x="180" y="14" text-anchor="middle" font-size="10.2" font-weight="900" fill="#334155">${esc(b.title)}</text>
      </svg>`;
    }

    return '';
  }

  const st = {
    targetId: 'stuStatsWrap',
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
    const inp = document.getElementById('phStatInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) {
      st.fb = 'Écris un nombre avant de valider.';
      renderUI();
      return;
    }
    st.checked = true;
    st.stats.total++;
    const t = st.task;
    if (Math.abs(v - t.ans) <= (t.tol || 0.05)) {
      st.isOk = true;
      st.stats.ok++;
      st.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${t.explain}`;
      beep(880, 0.13);
      announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_stats_ch08', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('STATS_CH08', t.kind.toUpperCase(), 1, 1, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.isOk = false;
      st.streak = 0;
      const trap = (t.trapVal !== null && Math.abs(v - t.trapVal) <= 0.15) ? (' ' + t.trapMsg) : '';
      st.fb = `❌ Pas tout à fait (saisie : ${fmtFr(v)}).${trap} ${t.explain}`;
      beep(220, 0.14);
      announce('Incorrect, relis la méthode.');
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
    const vis = buildVisualHtml(t, st.checked);

    host.innerHTML = `
      <div class="st-topbar">
        <div>
          <strong style="font-size:1.04rem;">📊 Défi Statistiques — Ch. 8</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Moyenne pondérée, médiane, étendue, fréquences 360° &amp; diagrammes</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_STATS_308._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_STATS_308.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="st-prompt-box">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="st-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_STATS_308.speakEn()">🔊</button></div>` : ''}
      </div>

      ${vis ? `<div style="overflow-x:auto; text-align:center;">${vis}</div>` : ''}

      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
        <input type="text" id="phStatInp" class="auto-draft-input" aria-label="Réponse statistique" style="max-width:175px;" ${st.checked ? 'disabled' : ''} placeholder="Réponse${t.unit ? ' (' + esc(t.unit) + ')' : ''}" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_STATS_308.check(); }">
        ${t.unit ? `<span style="font-weight:900; font-size:0.9rem;">${esc(t.unit)}</span>` : ''}
        ${!st.checked
          ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_STATS_308.check()">✅ Vérifier</button>
             <button type="button" class="btn btn-secondary" onclick="window.PH_STATS_308._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
          : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_STATS_308.next()">🎲 Question suivante →</button>`}
      </div>

      ${st.showHint && !st.checked ? `<div class="st-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="st-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phStatsOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phStatsOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phStatsOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Statistiques');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:496; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card st-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">📊 Défi Statistiques — Ch. 8 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Statistiques" onclick="window.PH_STATS_308.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phStatsTbiHost" class="st-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phStatsTbiHost');
  }

  window.PH_STATS_308 = {
    makeTask,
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
      id: 'tool_stats_defi_v308',
      cat: '📊 Stats',
      icon: '📊',
      label: 'Défi Statistiques — Ch. 8 (Moyenne, Médiane, Étendue, 360° & Bâtons)',
      kw: 'statistiques moyenne ponderee mediane etendue frequence 360 diagramme circulaire batons ch08',
      run: () => openTbiModal('mix')
    });
  }
})();
