/* ==========================================================================
 * 🔤 DÉFI CALCUL LITTÉRAL & ÉQUATIONS — CH. 5 (v324 / v325)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Réduire (anti-piège 2x + 3 ≠ 5x) • Distributivité k(a+b) (aires SVG)
 *     • Tester une égalité (membre gauche vs membre droit) • Résoudre une équation (balance SVG)
 *   • Option 🇬🇧 DNL (OFF par défaut : Expand, Simplify, Solve + audio en-GB), +25 XP & Cloud
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_litteral_stats_v1';
  const MODES = [
    { id: 'mix',    label: '🔀 Mix (4 modes)' },
    { id: 'red',    label: '🧹 Réduire' },
    { id: 'dist',   label: '📦 Développer k(a+b)' },
    { id: 'test',   label: '⚖️ Tester égalité' },
    { id: 'eq',     label: '🎯 Résoudre équation' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtS = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));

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
    const clean = String(s == null ? '' : s).trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-').replace(/^x=/i, '');
    if (!clean || !/^-?\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['red', 'dist', 'test', 'eq']) : forcedMode;

    if (m === 'red') {
      const cases = [
        { q: '3x + 5 + 2x − 1',       ok: '5x + 4',        wrongs: ['9x', '5x + 6', '6x + 4'],       why: 'Famille des x : 3x + 2x = 5x • Famille des nombres : 5 − 1 = 4 → <strong>5x + 4</strong> (on ne mélange jamais les x et les nombres) !' },
        { q: '7x − 2 − 4x + 9',       ok: '3x + 7',        wrongs: ['10x', '11x + 7', '3x − 11'],    why: '7x − 4x = 3x et −2 + 9 = +7 → <strong>3x + 7</strong>.' },
        { q: '2x² + 3x + x² − x',     ok: '3x² + 2x',      wrongs: ['5x³', '3x² + 4x', '2x² + 2x'],  why: 'Famille des x² : 2x² + 1x² = 3x² • Famille des x : 3x − 1x = 2x → <strong>3x² + 2x</strong>.' },
        { q: '4x × 3x',               ok: '12x²',          wrongs: ['12x', '7x²', '7x'],             why: 'Multiplication : 4 × 3 = 12 et x × x = x² → <strong>12x²</strong>.' },
        { q: '5x + 3',                ok: 'Déjà réduite (5x + 3)', wrongs: ['8x', '15x', '8x²'],     why: 'Piège classique ! On ne peut PAS additionner 5x et 3 : ce ne sont pas des termes de même famille → <strong>5x + 3</strong>.' },
        { q: '−2x + 6 − 5x − 2',      ok: '−7x + 4',       wrongs: ['−3x + 4', '7x + 4', '−7x − 8'], why: '−2x − 5x = −7x et +6 − 2 = +4 → <strong>−7x + 4</strong>.' }
      ];
      const c = pick(cases);
      const opts = [{ id: 'ok', label: c.ok }, ...c.wrongs.map((w, i) => ({ id: 'w' + i, label: w }))].sort(() => Math.random() - 0.5);
      return {
        kind: 'red', opts, okId: 'ok',
        promptFr: `Réduis au maximum l’expression : &nbsp; <strong>${c.q}</strong>`,
        promptEn: `Simplify the expression: ${c.q.replace(/−/g, '-')}.`,
        hint: 'Regroupe les termes par famille : les x² ensemble, les x ensemble et les nombres seuls ensemble !',
        explain: c.why
      };
    }

    if (m === 'dist') {
      const cases = [
        { k: 3,  a: '2x', b: 5,  sign: '+', q: '3(2x + 5)',   ok: '6x + 15',   wrongs: ['6x + 5', '5x + 8', '21x'],     area1: '6x', area2: '+15', why: '3 × 2x + 3 × 5 = <strong>6x + 15</strong> (pense à distribuer sur les DEUX termes) !' },
        { k: 4,  a: 'x',  b: 7,  sign: '−', q: '4(x − 7)',    ok: '4x − 28',   wrongs: ['4x − 7', '4x + 28', '−24x'],   area1: '4x', area2: '−28', why: '4 × x − 4 × 7 = <strong>4x − 28</strong>.' },
        { k: 5,  a: '3x', b: 2,  sign: '+', q: '5(3x + 2)',   ok: '15x + 10',  wrongs: ['15x + 2', '8x + 7', '25x'],    area1: '15x',area2: '+10', why: '5 × 3x + 5 × 2 = <strong>15x + 10</strong>.' },
        { k: -2, a: '3x', b: 4,  sign: '−', q: '−2(3x − 4)',  ok: '−6x + 8',   wrongs: ['−6x − 8', '−6x − 4', '6x − 8'],area1: '−6x',area2: '+8',  why: 'Piège signe ! (−2)×3x = −6x et (−2)×(−4) = +8 → <strong>−6x + 8</strong>.' },
        { k: -3, a: 'x',  b: 5,  sign: '+', q: '−3(x + 5)',   ok: '−3x − 15',  wrongs: ['−3x + 15', '−3x + 5', '3x − 15'], area1: '−3x', area2: '−15', why: '(−3)×x = −3x et (−3)×(+5) = −15 → <strong>−3x − 15</strong>.' },
        { k: 2,  a: 'x',  b: 3,  sign: '+', q: '2x(x + 3)',   ok: '2x² + 6x',  wrongs: ['2x + 6x', '2x² + 3', '8x²'],   area1: '2x²',area2: '+6x', isX: true, why: '2x × x = 2x² et 2x × 3 = 6x → <strong>2x² + 6x</strong>.' }
      ];
      const c = pick(cases);
      const opts = [{ id: 'ok', label: c.ok }, ...c.wrongs.map((w, i) => ({ id: 'w' + i, label: w }))].sort(() => Math.random() - 0.5);
      return {
        kind: 'dist', ...c, opts, okId: 'ok',
        promptFr: `Développe l’expression : &nbsp; <strong>${c.q}</strong>`,
        promptEn: `Expand the brackets: ${c.q.replace(/−/g, '-')}.`,
        hint: `Multiplie ${c.isX ? '2x' : fmtS(c.k)} par le 1er terme (${c.a}) ET aussi par le 2e terme (${c.sign}${c.b}) !`,
        explain: c.why
      };
    }

    if (m === 'test') {
      const cases = [
        { eq: '3x + 4 = 2x + 9', x: 5, ok: true,  mg: '3×5 + 4 = 19',       md: '2×5 + 9 = 19' },
        { eq: '4x − 3 = 2x + 7', x: 5, ok: true,  mg: '4×5 − 3 = 17',       md: '2×5 + 7 = 17' },
        { eq: '5x − 2 = 3x + 4', x: 2, ok: false, mg: '5×2 − 2 = 8',        md: '3×2 + 4 = 10' },
        { eq: '2x + 7 = 5x − 5', x: 4, ok: true,  mg: '2×4 + 7 = 15',       md: '5×4 − 5 = 15' },
        { eq: 'x² + 2 = 5x',     x: 3, ok: false, mg: '3² + 2 = 11',        md: '5×3 = 15' },
        { eq: '2(x + 3) = 14',   x: 4, ok: true,  mg: '2×(4 + 3) = 14',     md: '14' }
      ];
      const c = pick(cases);
      return {
        kind: 'test', ...c,
        opts: [
          { id: 'yes', label: `✅ Oui, x = ${c.x} est solution` },
          { id: 'no',  label: `❌ Non, l’égalité est fausse` }
        ],
        okId: c.ok ? 'yes' : 'no',
        promptFr: `Teste si <strong>x = ${c.x}</strong> est solution de l’égalité : &nbsp; <strong>${c.eq}</strong>`,
        promptEn: `Test whether x = ${c.x} is a solution of ${c.eq.replace(/−/g, '-')}.`,
        hint: `Calcule SÉPARÉMENT le membre de gauche en remplaçant x par ${c.x}, puis le membre de droite, et compare !`,
        explain: `Gauche : ${c.mg} • Droite : ${c.md} → ${c.ok ? '<strong>Même résultat</strong> : oui, solution ✓.' : '<strong>Résultats différents</strong> : non.'}`
      };
    }

    // Résoudre une équation du 1er degré
    const cases = [
      { eq: '3x + 5 = 20',     left: '3x + 5', right: '20',     ans: 5,  trap: 25 / 3, step: '3x = 20 − 5 = 15 → x = 15 ÷ 3 = 5' },
      { eq: '4x − 7 = 17',     left: '4x − 7', right: '17',     ans: 6,  trap: 2.5,    step: '4x = 17 + 7 = 24 → x = 24 ÷ 4 = 6' },
      { eq: '5x + 3 = 2x + 15',left: '5x + 3', right: '2x + 15',ans: 4,  trap: 6,      step: '5x − 2x = 15 − 3 → 3x = 12 → x = 4' },
      { eq: '6x − 4 = 4x + 10',left: '6x − 4', right: '4x + 10',ans: 7,  trap: 3,      step: '6x − 4x = 10 + 4 → 2x = 14 → x = 7' },
      { eq: '2x + 9 = 1',      left: '2x + 9', right: '1',      ans: -4, trap: 5,      step: '2x = 1 − 9 = −8 → x = −8 ÷ 2 = −4' },
      { eq: '7x − 5 = 3x − 17',left: '7x − 5', right: '3x − 17',ans: -3, trap: -5.5,   step: '7x − 3x = −17 + 5 → 4x = −12 → x = −3' }
    ];
    const c = pick(cases);
    return {
      kind: 'eq', ...c,
      promptFr: `Résous l’équation suivante (donne la valeur de <strong>x</strong>) : &nbsp; <strong>${c.eq}</strong>`,
      promptEn: `Solve the equation for x: ${c.eq.replace(/−/g, '-')}.`,
      hint: 'Isole les termes en x d’un côté et les nombres de l’autre (en faisant la même opération des deux côtés), puis divise !',
      explain: `${c.step} → <strong>x = ${fmtS(c.ans)}</strong>.`
    };
  }

  function buildSvg(t, checked) {
    if (t.kind === 'dist') {
      const kLbl = t.isX ? '2x' : fmtS(t.k);
      return `<svg viewBox="0 0 340 104" class="d325-svg" role="img" aria-label="Modèle d’aires distributivité">
        <rect x="64" y="28" width="116" height="54" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="180" y="28" width="116" height="54" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <text x="54" y="60" text-anchor="end" font-size="13" font-weight="900" fill="#dc2626">${kLbl}</text>
        <text x="122" y="20" text-anchor="middle" font-size="12" font-weight="900" fill="#1e3a8a">${t.a}</text>
        <text x="238" y="20" text-anchor="middle" font-size="12" font-weight="900" fill="#b45309">${t.sign}${t.b}</text>
        <text x="122" y="60" text-anchor="middle" font-size="13" font-weight="900" fill="${checked ? '#15803d' : '#1e3a8a'}">${checked ? t.area1 : '?'}</text>
        <text x="238" y="60" text-anchor="middle" font-size="13" font-weight="900" fill="${checked ? '#15803d' : '#92400e'}">${checked ? t.area2 : '?'}</text>
      </svg>`;
    }
    if (t.kind === 'eq') {
      return `<svg viewBox="0 0 340 100" class="d325-svg" role="img" aria-label="Balance équation">
        <polygon points="170,56 154,88 186,88" fill="#64748b"/>
        <line x1="58" y1="54" x2="282" y2="54" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        <rect x="44" y="20" width="102" height="30" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <text x="95" y="40" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1e3a8a">${t.left}</text>
        <rect x="194" y="20" width="102" height="30" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <text x="245" y="40" text-anchor="middle" font-size="12.5" font-weight="900" fill="#92400e">${t.right}</text>
        <text x="170" y="40" text-anchor="middle" font-size="15" font-weight="900" fill="#dc2626">=</text>
        ${checked ? `<text x="170" y="96" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">✓ Solution : x = ${fmtS(t.ans)}</text>` : ''}
      </svg>`;
    }
    return '';
  }

  const st = { targetId: 'stuLitteralWrap', mode: 'mix', task: null, inputVal: '', pickedOpt: null, checked: false, isOk: false, showHint: false, showEn: false, fb: '', streak: 0, stats: loadStats() };
  function newTask(mode) { if (mode) st.mode = mode; st.task = makeTask(st.mode); st.inputVal = ''; st.pickedOpt = null; st.checked = false; st.isOk = false; st.showHint = false; st.fb = ''; renderUI(); }
  function finishCheck(ok, msg) {
    st.checked = true; st.isOk = ok; st.stats.total++;
    if (ok) {
      st.stats.ok++; st.streak++; st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${msg}`; beep(880, 0.13); announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_litteral_ch05', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('LITTERAL_CH05', st.task.kind.toUpperCase(), 1, 1, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else { st.streak = 0; st.fb = `❌ Pas tout à fait. ${msg}`; beep(220, 0.14); announce('Incorrect.'); }
    saveStats(st.stats); renderUI();
  }
  function pickOption(optId) { if (!st.task || st.checked) return; st.pickedOpt = optId; finishCheck(optId === st.task.okId, st.task.explain); }
  function checkEq() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phLitInp'); st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) { st.fb = 'Écris la valeur de x (ex : 5 ou −4).'; renderUI(); return; }
    finishCheck(Math.abs(v - st.task.ans) < 0.01, st.task.explain);
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;
    const isQcm = t.kind !== 'eq';
    const svg = buildSvg(t, st.checked);

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">🔤 Défi Calcul Littéral &amp; Équations — Ch. 5</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Réduire, développer k(a+b), tester une égalité &amp; résoudre</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_LITTERAL_325._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_LITTERAL_325.next('${m.id}')">${m.label}</button>`).join('')}
      </div>
      <div class="d325-prompt" style="border-left-color:#7c3aed;">
        <div style="font-size:0.96rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="d325-en"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter en anglais" onclick="window.PH_LITTERAL_325.speakEn()">🔊</button></div>` : ''}
      </div>
      ${svg ? `<div style="text-align:center;">${svg}</div>` : ''}
      ${isQcm ? `
        <div class="d325-opts">
          ${t.opts.map(o => {
            const cls = st.checked ? (o.id === t.okId ? 'is-ok' : (o.id === st.pickedOpt ? 'is-ko' : '')) : '';
            return `<button type="button" class="d325-opt ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_LITTERAL_325.pick('${o.id}')">${esc(o.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:8px;">
          ${!st.checked ? `<button type="button" class="btn btn-secondary" onclick="window.PH_LITTERAL_325._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
                        : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_LITTERAL_325.next()">🎲 Exercice suivant →</button>`}
        </div>` : `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <strong style="font-size:1.05rem;">x =</strong>
          <input type="text" id="phLitInp" class="auto-draft-input" aria-label="Solution x" style="max-width:165px;" ${st.checked ? 'disabled' : ''} placeholder="Valeur de x" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_LITTERAL_325.check(); }">
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_LITTERAL_325.check()">✅ Vérifier</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_LITTERAL_325._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_LITTERAL_325.next()">🎲 Équation suivante →</button>`}
        </div>`}
      ${st.showHint && !st.checked ? `<div class="d325-hint">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() { const ov = document.getElementById('phLitteralOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.pickedOpt = null; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phLitteralOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phLitteralOverlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Calcul Littéral et Équations');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:503; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">🔤 Défi Calcul Littéral &amp; Équations — Ch. 5 (TBI)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Littéral" onclick="window.PH_LITTERAL_325.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phLitteralTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phLitteralTbiHost');
  }

  window.PH_LITTERAL_325 = {
    makeTask, render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal, pick: pickOption, check: checkEq, next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_litteral_defi_v325', cat: '🔤 Alg.', icon: '🔤', label: 'Défi Calcul Littéral & Équations — Ch. 5 (Réduire, Développer, Résoudre)', kw: 'calcul litteral reduire developper distributivite tester egalite equation balance ch05', run: () => openTbiModal('mix') });
  }
})();
