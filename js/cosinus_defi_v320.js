/* ==========================================================================
 * 📐 DÉFI COSINUS & TRIGONOMÉTRIE 4e — CH. 11 (v317 / v320)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Repérer les côtés (4 orientations SVG) • Formule cos(α) (.frac)
 *     • Calculer une longueur (Adj ou Hyp, anti-piège × vs ÷) • Calculer un angle (arccos)
 *   • Option 🇬🇧 DNL (OFF par défaut : Adjacent, Hypotenuse, Cosine + audio en-GB), +25 XP & Cloud
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_cosinus_stats_v1';
  const MODES = [
    { id: 'mix',     label: '🔀 Mix (4 modes)' },
    { id: 'cotes',   label: '🏷️ Repérer les côtés' },
    { id: 'formule', label: '📝 Formule cos(α)' },
    { id: 'long',    label: '📏 Calculer longueur' },
    { id: 'angle',   label: '🎯 Calculer angle' }
  ];

  const TRI_NAMES = [
    { r: 'A', a: 'B', o: 'C' },
    { r: 'E', a: 'F', o: 'G' },
    { r: 'M', a: 'N', o: 'P' },
    { r: 'R', a: 'S', o: 'T' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtFr = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

  function fracHtml(num, den) {
    return `<span class="frac"><span class="num">${num}</span><span class="den">${den}</span></span>`;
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
    const clean = String(s == null ? '' : s).trim().toLowerCase()
      .replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-')
      .replace(/(?:cm|°|deg|degrés?|degres?)$/i, '');
    if (!clean || !/^\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  // 4 orientations variées d'un triangle rectangle (sommet R = angle droit, A = angle aigu α, O = 3e sommet)
  const ORIENTATIONS = [
    { R: [74, 154],  A: [262, 154], O: [74, 42]  }, // angle droit en bas-gauche
    { R: [262, 154], A: [74, 154],  O: [262, 42] }, // angle droit en bas-droite
    { R: [74, 44],   A: [262, 44],  O: [74, 156] }, // angle droit en haut-gauche
    { R: [174, 42],  A: [70, 120],  O: [240, 130]}  // triangle tourné (90° exact, hypoténuse en bas !)
  ];

  function rightAngleSvg(R, P1, P2, size, col) {
    const d1 = Math.hypot(P1[0] - R[0], P1[1] - R[1]) || 1;
    const d2 = Math.hypot(P2[0] - R[0], P2[1] - R[1]) || 1;
    const u1 = [(P1[0] - R[0]) / d1, (P1[1] - R[1]) / d1];
    const u2 = [(P2[0] - R[0]) / d2, (P2[1] - R[1]) / d2];
    const q1 = [R[0] + u1[0] * size, R[1] + u1[1] * size];
    const q2 = [R[0] + u2[0] * size, R[1] + u2[1] * size];
    const q3 = [q1[0] + u2[0] * size, q1[1] + u2[1] * size];
    return `<polyline points="${q1[0].toFixed(1)},${q1[1].toFixed(1)} ${q3[0].toFixed(1)},${q3[1].toFixed(1)} ${q2[0].toFixed(1)},${q2[1].toFixed(1)}" fill="rgba(37,99,235,0.14)" stroke="${col}" stroke-width="2.2"/>`;
  }

  function angleArcSvg(V, P1, P2, rad, col) {
    const a1 = Math.atan2(P1[1] - V[1], P1[0] - V[0]);
    const a2 = Math.atan2(P2[1] - V[1], P2[0] - V[0]);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += 2 * Math.PI;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    const sweep = diff >= 0 ? 1 : 0;
    const x1 = V[0] + rad * Math.cos(a1), y1 = V[1] + rad * Math.sin(a1);
    const x2 = V[0] + rad * Math.cos(a2), y2 = V[1] + rad * Math.sin(a2);
    return `<path d="M ${V[0]} ${V[1]} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rad} ${rad} 0 0 ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="rgba(234,88,12,0.22)" stroke="${col}" stroke-width="2.2"/>`;
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['cotes', 'formule', 'long', 'angle']) : forcedMode;
    const nm = pick(TRI_NAMES);
    const orient = pick(ORIENTATIONS);
    const segHyp = `${nm.a}${nm.o}`;
    const segAdj = `${nm.r}${nm.a}`;
    const segOpp = `${nm.r}${nm.o}`;

    // 1. REPÉRER LES CÔTÉS (Hypoténuse / Adjacent / Opposé)
    if (m === 'cotes') {
      const ask = pick(['adj', 'hyp', 'opp']);
      const roleFr = { adj: `le côté <strong>adjacent</strong> à l’angle <strong>${nm.a}</strong>`, hyp: `l’<strong>hypoténuse</strong> du triangle`, opp: `le côté <strong>opposé</strong> à l’angle <strong>${nm.a}</strong>` }[ask];
      const roleEn = { adj: `the adjacent side to angle ${nm.a}`, hyp: 'the hypotenuse', opp: `the opposite side to angle ${nm.a}` }[ask];
      const okSeg = ask === 'adj' ? segAdj : (ask === 'hyp' ? segHyp : segOpp);
      return {
        kind: 'cotes', ask, nm, orient, okSeg,
        opts: [
          { id: segHyp, label: `[${segHyp}]` },
          { id: segAdj, label: `[${segAdj}]` },
          { id: segOpp, label: `[${segOpp}]` }
        ],
        okId: okSeg,
        promptFr: `Le triangle <strong>${nm.r}${nm.a}${nm.o}</strong> est rectangle en <strong>${nm.r}</strong>. Quel côté est ${roleFr} ?`,
        promptEn: `Triangle ${nm.r}${nm.a}${nm.o} is right-angled at ${nm.r}. Which side is ${roleEn}?`,
        hint: ask === 'hyp'
          ? `L’hypoténuse est toujours le plus grand côté, exactement EN FACE de l’angle droit ${nm.r} !`
          : (ask === 'adj'
            ? `Le côté adjacent touche l’angle ${nm.a} ET l’angle droit ${nm.r} (ce n’est pas l’hypoténuse) !`
            : `Le côté opposé est en face de l’angle ${nm.a} : il ne contient pas la lettre ${nm.a} !`),
        explain: `Angle droit en <strong>${nm.r}</strong> → Hypoténuse = <strong>[${segHyp}]</strong>, Adjacent à ${nm.a} = <strong>[${segAdj}]</strong>, Opposé à ${nm.a} = <strong>[${segOpp}]</strong>.`
      };
    }

    // 2. ÉCRIRE LE RAPPORT cos(α)
    if (m === 'formule') {
      const opts = [
        { id: 'ok',      html: fracHtml(segAdj, segHyp) },
        { id: 'inv',     html: fracHtml(segHyp, segAdj) },
        { id: 'opp_hyp', html: fracHtml(segOpp, segHyp) },
        { id: 'opp_adj', html: fracHtml(segOpp, segAdj) }
      ].sort(() => Math.random() - 0.5);
      return {
        kind: 'formule', nm, orient, okSeg: segAdj,
        opts, okId: 'ok',
        promptFr: `Dans <strong>${nm.r}${nm.a}${nm.o}</strong> rectangle en <strong>${nm.r}</strong>, quelle expression est égale à <strong>cos(${nm.a})</strong> ?`,
        promptEn: `In right-angled triangle ${nm.r}${nm.a}${nm.o} (right angle at ${nm.r}), which ratio equals cos(${nm.a})?`,
        hint: `Retiens « CAH » : Cosinus = Côté Adjacent ÷ Hypoténuse !`,
        explain: `cos(${nm.a}) = ${fracHtml('Adjacent', 'Hypoténuse')} = <strong>${fracHtml(segAdj, segHyp)}</strong>.`
      };
    }

    // 3. CALCULER UNE LONGUEUR (Adj ou Hyp, arrondi au dixième)
    if (m === 'long') {
      const findAdj = Math.random() < 0.55;
      if (findAdj) {
        const sc = pick([
          { hyp: 10, ang: 35 }, { hyp: 12, ang: 40 }, { hyp: 8, ang: 25 },
          { hyp: 15, ang: 50 }, { hyp: 14, ang: 30 }, { hyp: 9, ang: 60 }, { hyp: 20, ang: 42 }
        ]);
        const ans = Math.round(sc.hyp * Math.cos((sc.ang * Math.PI) / 180) * 10) / 10;
        const trap = Math.round((sc.hyp / Math.cos((sc.ang * Math.PI) / 180)) * 10) / 10;
        return {
          kind: 'long', sub: 'adj', nm, orient, ...sc,
          ans, trap, tol: 0.15, unit: 'cm',
          trapMsg: `⚠️ Tu as divisé par cos(${sc.ang}°) au lieu de multiplier ! Un côté de l’angle droit est toujours PLUS PETIT que l’hypoténuse (${sc.hyp} cm) !`,
          promptFr: `Dans <strong>${nm.r}${nm.a}${nm.o}</strong> rectangle en <strong>${nm.r}</strong>, on donne <strong>${segHyp} = ${sc.hyp} cm</strong> et <strong>∠${nm.a} = ${sc.ang}°</strong>. Calcule <strong>${segAdj}</strong> arrondi au dixième (en cm) :`,
          promptEn: `In triangle ${nm.r}${nm.a}${nm.o} (right angle at ${nm.r}), ${segHyp} = ${sc.hyp} cm and angle ${nm.a} = ${sc.ang}°. Find ${segAdj} to 1 decimal place.`,
          hint: `cos(${sc.ang}°) = ${segAdj} ÷ ${sc.hyp} → produit en croix : ${segAdj} = ${sc.hyp} × cos(${sc.ang}°) (calculatrice en mode DEGRÉS) !`,
          explain: `${segAdj} = ${sc.hyp} × cos(${sc.ang}°) ≈ <strong>${fmtFr(ans)} cm</strong>.`
        };
      }
      const sc = pick([
        { adj: 6, ang: 40 }, { adj: 8, ang: 35 }, { adj: 5, ang: 55 },
        { adj: 9, ang: 28 }, { adj: 7, ang: 45 }, { adj: 10, ang: 60 }, { adj: 12, ang: 32 }
      ]);
      const ans = Math.round((sc.adj / Math.cos((sc.ang * Math.PI) / 180)) * 10) / 10;
      const trap = Math.round(sc.adj * Math.cos((sc.ang * Math.PI) / 180) * 10) / 10;
      return {
        kind: 'long', sub: 'hyp', nm, orient, ...sc,
        ans, trap, tol: 0.15, unit: 'cm',
        trapMsg: `⚠️ Tu as multiplié par cos(${sc.ang}°) au lieu de diviser ! L’hypoténuse est toujours PLUS GRANDE que le côté adjacent (${sc.adj} cm) !`,
        promptFr: `Dans <strong>${nm.r}${nm.a}${nm.o}</strong> rectangle en <strong>${nm.r}</strong>, on donne <strong>${segAdj} = ${sc.adj} cm</strong> et <strong>∠${nm.a} = ${sc.ang}°</strong>. Calcule l’hypoténuse <strong>${segHyp}</strong> arrondie au dixième (en cm) :`,
        promptEn: `In triangle ${nm.r}${nm.a}${nm.o} (right angle at ${nm.r}), ${segAdj} = ${sc.adj} cm and angle ${nm.a} = ${sc.ang}°. Find the hypotenuse ${segHyp} to 1 decimal place.`,
        hint: `cos(${sc.ang}°) = ${sc.adj} ÷ ${segHyp} → on cherche le dénominateur, donc ${segHyp} = ${sc.adj} ÷ cos(${sc.ang}°) !`,
        explain: `${segHyp} = ${sc.adj} ÷ cos(${sc.ang}°) ≈ <strong>${fmtFr(ans)} cm</strong>.`
      };
    }

    // 4. CALCULER UN ANGLE (arccos, arrondi au degré)
    const sc = pick([
      { adj: 3, hyp: 6 }, { adj: 4, hyp: 5 }, { adj: 5, hyp: 8 }, { adj: 6, hyp: 10 },
      { adj: 7, hyp: 10 }, { adj: 5, hyp: 12 }, { adj: 9, hyp: 12 }, { adj: 8, hyp: 11 }
    ]);
    const ratio = sc.adj / sc.hyp;
    const deg = Math.round((Math.acos(ratio) * 180) / Math.PI);
    return {
      kind: 'angle', nm, orient, ...sc, ratio,
      ans: deg, trap: Math.round(ratio * 100) / 100, tol: 1, unit: '°',
      trapMsg: `⚠️ ${fmtFr(ratio)} est le COSINUS de l’angle, pas l’angle en degrés ! Appuie sur Arccos (cos⁻¹) sur ta calculatrice.`,
      promptFr: `Dans <strong>${nm.r}${nm.a}${nm.o}</strong> rectangle en <strong>${nm.r}</strong>, on donne <strong>${segAdj} = ${sc.adj} cm</strong> et <strong>${segHyp} = ${sc.hyp} cm</strong>. Calcule la mesure de l’angle <strong>∠${nm.a}</strong> arrondie au degré près :`,
      promptEn: `In triangle ${nm.r}${nm.a}${nm.o} (right angle at ${nm.r}), ${segAdj} = ${sc.adj} cm and ${segHyp} = ${sc.hyp} cm. Find angle ${nm.a} to the nearest degree.`,
      hint: `Écris cos(${nm.a}) = ${sc.adj} ÷ ${sc.hyp}, puis utilise la touche Arccos (ou cos⁻¹) en mode DEGRÉS !`,
      explain: `cos(${nm.a}) = ${fracHtml(sc.adj, sc.hyp)} → ∠${nm.a} = arccos(${sc.adj} ÷ ${sc.hyp}) ≈ <strong>${deg}°</strong>.`
    };
  }

  function buildTriSvg(t, checked) {
    const { R, A, O } = t.orient;
    const { nm } = t;
    const mid = (p1, p2) => [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    const mHyp = mid(A, O), mAdj = mid(R, A), mOpp = mid(R, O);

    // Décaler légèrement les étiquettes des sommets vers l'extérieur du barycentre
    const G = [(R[0] + A[0] + O[0]) / 3, (R[1] + A[1] + O[1]) / 3];
    const outLbl = (P, letter) => {
      const dx = P[0] - G[0], dy = P[1] - G[1];
      const d = Math.hypot(dx, dy) || 1;
      return `<text x="${(P[0] + (dx / d) * 16).toFixed(1)}" y="${(P[1] + (dy / d) * 16 + 4).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0f172a">${letter}</text>`;
    };

    let hiLine = '';
    if (checked && t.kind === 'cotes') {
      const p1 = t.ask === 'hyp' ? A : R;
      const p2 = t.ask === 'hyp' ? O : (t.ask === 'opp' ? O : A);
      hiLine = `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#16a34a" stroke-width="4.2" stroke-linecap="round"/>`;
    } else if (checked && t.kind === 'formule') {
      hiLine = `<line x1="${R[0]}" y1="${R[1]}" x2="${A[0]}" y2="${A[1]}" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>`
             + `<line x1="${A[0]}" y1="${A[1]}" x2="${O[0]}" y2="${O[1]}" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/>`;
    }

    let labels = '';
    if (t.kind === 'long') {
      const hypTxt = t.sub === 'adj' ? `${t.hyp} cm` : (checked ? `✓ ${fmtFr(t.ans)} cm` : '?');
      const adjTxt = t.sub === 'hyp' ? `${t.adj} cm` : (checked ? `✓ ${fmtFr(t.ans)} cm` : '?');
      labels += `<text x="${mHyp[0].toFixed(1)}" y="${(mHyp[1] - 7).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">${hypTxt}</text>`;
      labels += `<text x="${mAdj[0].toFixed(1)}" y="${(mAdj[1] + 15).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${adjTxt}</text>`;
      labels += `<text x="${((A[0] * 2 + G[0]) / 3).toFixed(1)}" y="${((A[1] * 2 + G[1]) / 3 + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ea580c">${t.ang}°</text>`;
    } else if (t.kind === 'angle') {
      labels += `<text x="${mHyp[0].toFixed(1)}" y="${(mHyp[1] - 7).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">${t.hyp} cm</text>`;
      labels += `<text x="${mAdj[0].toFixed(1)}" y="${(mAdj[1] + 15).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${t.adj} cm</text>`;
      labels += `<text x="${((A[0] * 2 + G[0]) / 3).toFixed(1)}" y="${((A[1] * 2 + G[1]) / 3 + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${checked ? '#15803d' : '#ea580c'}">${checked ? t.ans + '°' : '?'}</text>`;
    }

    return `<svg viewBox="0 0 340 198" class="co-svg" role="img" aria-label="Triangle rectangle ${nm.r}${nm.a}${nm.o}">
      <polygon points="${R} ${A} ${O}" fill="rgba(59,130,246,0.08)" stroke="#1e3a8a" stroke-width="2.2" stroke-linejoin="round"/>
      ${rightAngleSvg(R, A, O, 13, '#1e3a8a')}
      ${angleArcSvg(A, R, O, 24, '#ea580c')}
      ${hiLine}
      ${outLbl(R, nm.r)}${outLbl(A, nm.a)}${outLbl(O, nm.o)}
      ${labels}
    </svg>`;
  }

  const st = {
    targetId: 'stuCosinusWrap',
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
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_cosinus_ch11', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('COSINUS_CH11', st.task.kind.toUpperCase(), 1, 1, 100);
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

  function checkNum() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phCosInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) {
      st.fb = 'Écris un nombre avant de valider.';
      renderUI();
      return;
    }
    const t = st.task;
    if (Math.abs(v - t.ans) <= (t.tol || 0.15)) {
      finishCheck(true, t.explain);
    } else if (t.kind === 'angle' && v < 1.01) {
      finishCheck(false, `${t.trapMsg} ${t.explain}`);
    } else if (t.trap !== null && t.trap !== undefined && Math.abs(v - t.trap) <= 0.3) {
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
    const isQcm = t.kind === 'cotes' || t.kind === 'formule';

    host.innerHTML = `
      <div class="co-topbar">
        <div>
          <strong style="font-size:1.04rem;">📐 Défi Cosinus &amp; Trigonométrie — Ch. 11</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Repérer les côtés, formule cos(α), calculer une longueur &amp; arccos</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_COSINUS_320._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_COSINUS_320.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="co-prompt-box">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="co-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_COSINUS_320.speakEn()">🔊</button></div>` : ''}
      </div>

      <div style="text-align:center;">${buildTriSvg(t, st.checked)}</div>

      ${isQcm ? `
        <div class="co-opts-grid">
          ${t.opts.map(o => {
            const cls = st.checked ? (o.id === t.okId ? 'is-ok' : (o.id === st.pickedOpt ? 'is-ko' : '')) : '';
            return `<button type="button" class="co-opt-btn ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_COSINUS_320.pick('${o.id}')">${o.html || esc(o.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
          ${!st.checked
            ? `<button type="button" class="btn btn-secondary" onclick="window.PH_COSINUS_320._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_COSINUS_320.next()">🎲 Figure suivante →</button>`}
        </div>` : `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phCosInp" class="auto-draft-input" aria-label="Réponse cosinus" style="max-width:175px;" ${st.checked ? 'disabled' : ''} placeholder="${t.kind === 'angle' ? 'Angle (°)' : 'Arrondi au 0,1 cm'}" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_COSINUS_320.check(); }">
          <span style="font-weight:900; font-size:0.9rem;">${esc(t.unit)}</span>
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_COSINUS_320.check()">✅ Vérifier</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_COSINUS_320._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_COSINUS_320.next()">🎲 Figure suivante →</button>`}
        </div>`}

      ${st.showHint && !st.checked ? `<div class="co-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="co-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phCosinusOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.pickedOpt = null; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phCosinusOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phCosinusOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Cosinus');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:499; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card co-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">📐 Défi Cosinus &amp; Trigonométrie — Ch. 11 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Cosinus" onclick="window.PH_COSINUS_320.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phCosinusTbiHost" class="co-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phCosinusTbiHost');
  }

  window.PH_COSINUS_320 = {
    makeTask,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    pick: pickOption,
    check: checkNum,
    next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_cosinus_defi_v320',
      cat: '📐 Trigo',
      icon: '📐',
      label: 'Défi Cosinus & Trigonométrie — Ch. 11 (Côtés, Formule, Longueur & Arccos)',
      kw: 'cosinus trigonometrie hypotenuse adjacent oppose arccos angle longueur ch11',
      run: () => openTbiModal('mix')
    });
  }
})();
