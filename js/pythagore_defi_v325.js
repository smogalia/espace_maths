/* ==========================================================================
 * 📐 DÉFI THÉORÈME DE PYTHAGORE & RÉCIPROQUE — CH. 2 (v322 / v325)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Égalité (+ ou −) • Calculer l’hypoténuse • Calculer un côté de
 *     l’angle droit (anti-piège + au lieu de −) • Réciproque / Contraposée (Rectangle ?)
 *   • Figures SVG orientées (angle droit tourné), 🇬🇧 DNL (OFF par défaut + audio en-GB), +25 XP
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_pythagore_stats_v1';
  const MODES = [
    { id: 'mix',    label: '🔀 Mix (4 modes)' },
    { id: 'egal',   label: '📝 Égalité (+ / −)' },
    { id: 'hyp',    label: '📏 Hypoténuse (+)' },
    { id: 'cote',   label: '📐 Côté droit (−)' },
    { id: 'recip',  label: '🔍 Réciproque ?' }
  ];

  const TRI_NAMES = [{ r: 'A', b: 'B', c: 'C' }, { r: 'E', b: 'F', c: 'G' }, { r: 'M', b: 'N', c: 'P' }, { r: 'R', b: 'S', c: 'T' }];
  const ORIENTS = [
    { R: [74, 154],  B: [262, 154], C: [74, 42]  },
    { R: [262, 154], B: [74, 154],  C: [262, 42] },
    { R: [174, 42],  B: [70, 120],  C: [240, 130]}
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtFr = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

  function beep(freq, dur) { try { if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur); else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3); } catch (e) {} }
  function announce(msg) { try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {} }
  function speakEn(txt) {
    try {
      if (window.PH_DNL_LEX && window.PH_DNL_LEX.speakEn) { window.PH_DNL_LEX.speakEn(txt); return; }
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(txt || '')); u.lang = 'en-GB'; u.rate = 0.9; window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') return { ok: Number(p.ok) || 0, total: Number(p.total) || 0, bestStreak: Number(p.bestStreak) || 0 };
    } catch (e) {}
    return { ok: 0, total: 0, bestStreak: 0 };
  }
  function saveStats(s) { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {} }
  function normNum(s) {
    const clean = String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/(?:cm|m)$/i, '');
    if (!clean || !/^\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function rightAngleSvg(R, P1, P2, size) {
    const d1 = Math.hypot(P1[0] - R[0], P1[1] - R[1]) || 1;
    const d2 = Math.hypot(P2[0] - R[0], P2[1] - R[1]) || 1;
    const u1 = [(P1[0] - R[0]) / d1, (P1[1] - R[1]) / d1];
    const u2 = [(P2[0] - R[0]) / d2, (P2[1] - R[1]) / d2];
    const q1 = [R[0] + u1[0] * size, R[1] + u1[1] * size];
    const q2 = [R[0] + u2[0] * size, R[1] + u2[1] * size];
    const q3 = [q1[0] + u2[0] * size, q1[1] + u2[1] * size];
    return `<polyline points="${q1[0].toFixed(1)},${q1[1].toFixed(1)} ${q3[0].toFixed(1)},${q3[1].toFixed(1)} ${q2[0].toFixed(1)},${q2[1].toFixed(1)}" fill="rgba(220,38,38,0.14)" stroke="#dc2626" stroke-width="2.2"/>`;
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['egal', 'hyp', 'cote', 'recip']) : forcedMode;
    const nm = pick(TRI_NAMES);
    const orient = pick(ORIENTS);
    const hyp = `${nm.b}${nm.c}`, c1 = `${nm.r}${nm.b}`, c2 = `${nm.r}${nm.c}`;

    if (m === 'egal') {
      const opts = [
        { id: 'ok',  label: `${hyp}² = ${c1}² + ${c2}²` },
        { id: 'w1',  label: `${c1}² = ${hyp}² + ${c2}²` },
        { id: 'w2',  label: `${c2}² = ${hyp}² + ${c1}²` },
        { id: 'w3',  label: `${hyp} = ${c1} + ${c2}` }
      ].sort(() => Math.random() - 0.5);
      return {
        kind: 'egal', nm, orient, opts, okId: 'ok',
        promptFr: `Le triangle <strong>${nm.r}${nm.b}${nm.c}</strong> est rectangle en <strong>${nm.r}</strong>. Quelle est l’<strong>égalité de Pythagore</strong> correcte ?`,
        promptEn: `Triangle ${nm.r}${nm.b}${nm.c} is right-angled at ${nm.r}. Choose the correct Pythagorean equation.`,
        hint: `L’hypoténuse [${hyp}] (en face de l’angle droit ${nm.r}) est TOUJOURS toute seule d’un côté de l’égalité, avec des carrés !`,
        explain: `Angle droit en ${nm.r} → l’hypoténuse est <strong>[${hyp}]</strong> → <strong>${hyp}² = ${c1}² + ${c2}²</strong>.`
      };
    }

    if (m === 'hyp') {
      const sc = pick([
        { a: 3, b: 4, h: 5 }, { a: 6, b: 8, h: 10 }, { a: 5, b: 12, h: 13 },
        { a: 8, b: 15, h: 17 }, { a: 9, b: 12, h: 15 }, { a: 4, b: 7, h: 8.1 }, { a: 5, b: 8, h: 9.4 }
      ]);
      const sumSq = sc.a * sc.a + sc.b * sc.b;
      return {
        kind: 'hyp', nm, orient, a: sc.a, b: sc.b, ans: sc.h, sumSq,
        tol: 0.15, unit: 'cm', trapVal: sumSq,
        trapMsg: `⚠️ ${sumSq} est ${hyp}² (le CARRÉ) ! N’oublie pas la racine carrée : √${sumSq} ≈ ${fmtFr(sc.h)} cm !`,
        promptFr: `<strong>${nm.r}${nm.b}${nm.c}</strong> est rectangle en <strong>${nm.r}</strong> avec <strong>${c1} = ${sc.a} cm</strong> et <strong>${c2} = ${sc.b} cm</strong>. Calcule l’hypoténuse <strong>${hyp}</strong> (au dixième si besoin, en cm) :`,
        promptEn: `Triangle ${nm.r}${nm.b}${nm.c} is right-angled at ${nm.r}. ${c1} = ${sc.a} cm and ${c2} = ${sc.b} cm. Find the hypotenuse ${hyp} (to 1 d.p. if needed).`,
        hint: `On cherche l’HYPOTÉNUSE (le plus grand côté) → on ADDITIONNE les carrés : ${hyp}² = ${sc.a}² + ${sc.b}² = ${sumSq}, puis √${sumSq} !`,
        explain: `${hyp}² = ${sc.a}² + ${sc.b}² = ${sc.a * sc.a} + ${sc.b * sc.b} = ${sumSq} → ${hyp} = √${sumSq} ≈ <strong>${fmtFr(sc.h)} cm</strong>.`
      };
    }

    if (m === 'cote') {
      const sc = pick([
        { a: 6, b: 8, h: 10 }, { a: 5, b: 12, h: 13 }, { a: 9, b: 12, h: 15 },
        { a: 8, b: 15, h: 17 }, { a: 4, b: 6, h: 7.2 }, { a: 5, b: 9, h: 10.3 }
      ]);
      const exactA = Math.round(Math.sqrt(sc.h * sc.h - sc.b * sc.b) * 10) / 10;
      const diffSq = Math.round((sc.h * sc.h - sc.b * sc.b) * 100) / 100;
      const trapAdd = Math.round(Math.sqrt(sc.h * sc.h + sc.b * sc.b) * 10) / 10;
      return {
        kind: 'cote', nm, orient, b: sc.b, h: sc.h, ans: exactA, diffSq,
        tol: 0.15, unit: 'cm', trapVal: trapAdd,
        trapMsg: `⚠️ Tu as ADDITIONNÉ les carrés au lieu de SOUSTRAIRE ! Un côté de l’angle droit est toujours PLUS PETIT que l’hypoténuse (${fmtFr(sc.h)} cm) !`,
        promptFr: `<strong>${nm.r}${nm.b}${nm.c}</strong> est rectangle en <strong>${nm.r}</strong> avec l’hypoténuse <strong>${hyp} = ${fmtFr(sc.h)} cm</strong> et <strong>${c2} = ${sc.b} cm</strong>. Calcule <strong>${c1}</strong> (au dixième si besoin, en cm) :`,
        promptEn: `Triangle ${nm.r}${nm.b}${nm.c} is right-angled at ${nm.r}. Hypotenuse ${hyp} = ${sc.h} cm and ${c2} = ${sc.b} cm. Find ${c1}.`,
        hint: `On cherche un côté de l’angle droit → on SOUSTRAIT : ${c1}² = ${fmtFr(sc.h)}² − ${sc.b}² = ${fmtFr(diffSq)}, puis √ !`,
        explain: `${c1}² = ${hyp}² − ${c2}² = ${fmtFr(sc.h * sc.h)} − ${sc.b * sc.b} = ${fmtFr(diffSq)} → ${c1} ≈ <strong>${fmtFr(exactA)} cm</strong>.`
      };
    }

    // Réciproque / Contraposée
    const sc = pick([
      { a: 6, b: 8, c: 10, ok: true },
      { a: 5, b: 12, c: 13, ok: true },
      { a: 9, b: 12, c: 15, ok: true },
      { a: 7, b: 24, c: 25, ok: true },
      { a: 5, b: 7, c: 9, ok: false },
      { a: 6, b: 9, c: 11, ok: false },
      { a: 4, b: 6, c: 8, ok: false }
    ]);
    const bigSq = sc.c * sc.c;
    const sumSq = sc.a * sc.a + sc.b * sc.b;
    return {
      kind: 'recip', nm, orient, ...sc, bigSq, sumSq,
      opts: [
        { id: 'yes', label: `✅ Oui, rectangle en ${nm.r} (Réciproque)` },
        { id: 'no',  label: `❌ Non, pas rectangle (Contraposée)` }
      ],
      okId: sc.ok ? 'yes' : 'no',
      promptFr: `On donne <strong>${c1} = ${sc.a} cm</strong>, <strong>${c2} = ${sc.b} cm</strong> et <strong>${hyp} = ${sc.c} cm</strong> (le plus grand côté). Le triangle <strong>${nm.r}${nm.b}${nm.c}</strong> est-il rectangle ?`,
      promptEn: `Sides are ${c1} = ${sc.a} cm, ${c2} = ${sc.b} cm and ${hyp} = ${sc.c} cm. Is triangle ${nm.r}${nm.b}${nm.c} right-angled?`,
      hint: `Compare SÉPARÉMENT ${hyp}² = ${sc.c}² (${bigSq}) et ${c1}² + ${c2}² = ${sc.a}² + ${sc.b}² (${sumSq}) !`,
      explain: `${hyp}² = ${bigSq} et ${c1}² + ${c2}² = ${sc.a * sc.a} + ${sc.b * sc.b} = ${sumSq} → ${sc.ok ? `<strong>Égalité vérifiée</strong> : d’après la réciproque, le triangle est rectangle en ${nm.r} ✓.` : `<strong>${bigSq} ≠ ${sumSq}</strong> : le triangle n’est PAS rectangle.`}`
    };
  }

  function buildSvg(t, checked) {
    const { R, B, C } = t.orient;
    const { nm } = t;
    const G = [(R[0] + B[0] + C[0]) / 3, (R[1] + B[1] + C[1]) / 3];
    const outLbl = (P, l) => {
      const dx = P[0] - G[0], dy = P[1] - G[1], d = Math.hypot(dx, dy) || 1;
      return `<text x="${(P[0] + (dx / d) * 16).toFixed(1)}" y="${(P[1] + (dy / d) * 16 + 4).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0f172a">${l}</text>`;
    };
    const mid = (p1, p2) => [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    const mH = mid(B, C), m1 = mid(R, B), m2 = mid(R, C);
    let sideTxt = '';
    if (t.kind === 'hyp') {
      sideTxt = `<text x="${m1[0]}" y="${m1[1] + 14}" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${t.a} cm</text>
                 <text x="${m2[0] - 18}" y="${m2[1]}" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${t.b} cm</text>
                 <text x="${mH[0]}" y="${mH[1] - 7}" text-anchor="middle" font-size="11.5" font-weight="900" fill="${checked ? '#15803d' : '#dc2626'}">${checked ? fmtFr(t.ans) + ' cm' : '?'}</text>`;
    } else if (t.kind === 'cote') {
      sideTxt = `<text x="${m1[0]}" y="${m1[1] + 14}" text-anchor="middle" font-size="11.5" font-weight="900" fill="${checked ? '#15803d' : '#dc2626'}">${checked ? fmtFr(t.ans) + ' cm' : '?'}</text>
                 <text x="${m2[0] - 18}" y="${m2[1]}" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${t.b} cm</text>
                 <text x="${mH[0]}" y="${mH[1] - 7}" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">${fmtFr(t.h)} cm</text>`;
    } else if (t.kind === 'recip') {
      sideTxt = `<text x="${m1[0]}" y="${m1[1] + 14}" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${t.a} cm</text>
                 <text x="${m2[0] - 18}" y="${m2[1]}" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${t.b} cm</text>
                 <text x="${mH[0]}" y="${mH[1] - 7}" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">${t.c} cm</text>`;
    }
    return `<svg viewBox="0 0 340 194" class="d325-svg" role="img" aria-label="Triangle ${nm.r}${nm.b}${nm.c}">
      <polygon points="${R} ${B} ${C}" fill="rgba(220,38,38,0.07)" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
      ${t.kind !== 'recip' || (checked && t.ok) ? rightAngleSvg(R, B, C, 13) : `<text x="${R[0] + (G[0] - R[0]) * 0.25}" y="${R[1] + (G[1] - R[1]) * 0.25}" text-anchor="middle" font-size="11" font-weight="900" fill="#d97706">90° ?</text>`}
      ${outLbl(R, nm.r)}${outLbl(B, nm.b)}${outLbl(C, nm.c)}${sideTxt}
    </svg>`;
  }

  const st = { targetId: 'stuPythagoreWrap', mode: 'mix', task: null, inputVal: '', pickedOpt: null, checked: false, isOk: false, showHint: false, showEn: false, fb: '', streak: 0, stats: loadStats() };

  function newTask(mode) { if (mode) st.mode = mode; st.task = makeTask(st.mode); st.inputVal = ''; st.pickedOpt = null; st.checked = false; st.isOk = false; st.showHint = false; st.fb = ''; renderUI(); }
  function finishCheck(ok, msg) {
    st.checked = true; st.isOk = ok; st.stats.total++;
    if (ok) {
      st.stats.ok++; st.streak++; st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${msg}`; beep(880, 0.13); announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_pythagore_ch02', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('PYTHAGORE_CH02', st.task.kind.toUpperCase(), 1, 1, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else { st.streak = 0; st.fb = `❌ Pas tout à fait. ${msg}`; beep(220, 0.14); announce('Incorrect.'); }
    saveStats(st.stats); renderUI();
  }
  function pickOption(optId) { if (!st.task || st.checked) return; st.pickedOpt = optId; finishCheck(optId === st.task.okId, st.task.explain); }
  function checkNum() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phPythInp'); st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) { st.fb = 'Écris un nombre avant de valider.'; renderUI(); return; }
    const t = st.task;
    if (Math.abs(v - t.ans) <= (t.tol || 0.15)) finishCheck(true, t.explain);
    else if (t.trapVal !== null && Math.abs(v - t.trapVal) <= 0.3) finishCheck(false, `${t.trapMsg} ${t.explain}`);
    else finishCheck(false, t.explain);
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;
    const isQcm = t.kind === 'egal' || t.kind === 'recip';

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">📐 Défi Théorème de Pythagore — Ch. 2</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Égalité, calcul d’hypoténuse (+), côté droit (−) &amp; réciproque</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_PYTHAGORE_325._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_PYTHAGORE_325.next('${m.id}')">${m.label}</button>`).join('')}
      </div>
      <div class="d325-prompt" style="border-left-color:#dc2626;">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="d325-en"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter en anglais" onclick="window.PH_PYTHAGORE_325.speakEn()">🔊</button></div>` : ''}
      </div>
      <div style="text-align:center;">${buildSvg(t, st.checked)}</div>
      ${isQcm ? `
        <div class="d325-opts">
          ${t.opts.map(o => {
            const cls = st.checked ? (o.id === t.okId ? 'is-ok' : (o.id === st.pickedOpt ? 'is-ko' : '')) : '';
            return `<button type="button" class="d325-opt ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_PYTHAGORE_325.pick('${o.id}')">${esc(o.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:8px;">
          ${!st.checked ? `<button type="button" class="btn btn-secondary" onclick="window.PH_PYTHAGORE_325._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
                        : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PYTHAGORE_325.next()">🎲 Figure suivante →</button>`}
        </div>` : `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phPythInp" class="auto-draft-input" aria-label="Longueur en cm" style="max-width:175px;" ${st.checked ? 'disabled' : ''} placeholder="Longueur (cm)" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PYTHAGORE_325.check(); }">
          <span style="font-weight:900; font-size:0.9rem;">cm</span>
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PYTHAGORE_325.check()">✅ Vérifier</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_PYTHAGORE_325._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PYTHAGORE_325.next()">🎲 Figure suivante →</button>`}
        </div>`}
      ${st.showHint && !st.checked ? `<div class="d325-hint">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() { const ov = document.getElementById('phPythagoreOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.pickedOpt = null; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phPythagoreOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phPythagoreOverlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Pythagore');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:501; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">📐 Défi Théorème de Pythagore — Ch. 2 (TBI)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Pythagore" onclick="window.PH_PYTHAGORE_325.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phPythagoreTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phPythagoreTbiHost');
  }

  window.PH_PYTHAGORE_325 = {
    makeTask, render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal, pick: pickOption, check: checkNum, next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_pythagore_defi_v325', cat: '📐 Géom', icon: '📐', label: 'Défi Pythagore & Réciproque — Ch. 2 (Égalité, +, −, Réciproque)', kw: 'pythagore hypotenuse reciproque contraposee triangle rectangle ch02', run: () => openTbiModal('mix') });
  }
})();
