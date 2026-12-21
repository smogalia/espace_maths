/* ==========================================================================
 * ± DÉFI NOMBRES RELATIFS : SIGNES, PRIORITÉS & PROGRAMMES — CH. 3 (v323 / v325)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Additions / Soustractions (droite graduée SVG + piège −(−b))
 *     • Produits / Quotients (règle des signes) • Priorités opératoires • Programmes de calcul
 *   • Option 🇬🇧 DNL (OFF par défaut + audio en-GB), +25 XP, Heatmap, Cloud & RGAA
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_relatifs_stats_v1';
  const MODES = [
    { id: 'mix',    label: '🔀 Mix (4 modes)' },
    { id: 'addsub', label: '➕➖ Somme & Diff.' },
    { id: 'muldiv', label: '✖️➗ Produit / Signe' },
    { id: 'prio',   label: '⚡ Priorités' },
    { id: 'prog',   label: '⚙️ Programme calcul' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtS = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const parS = (n) => (n < 0 ? `(−${Math.abs(n)})` : String(n));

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
    const clean = String(s == null ? '' : s).trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-').replace(/^\+/, '');
    if (!clean || !/^-?\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['addsub', 'muldiv', 'prio', 'prog']) : forcedMode;

    if (m === 'addsub') {
      const a = pick([-8, -6, -5, -4, -3, -2, 2, 3, 4]);
      const b = pick([-7, -5, -4, -3, -2, 3, 5, 6]);
      const isSub = Math.random() < 0.6;
      const ans = isSub ? a - b : a + b;
      const expr = isSub ? `${parS(a)} − ${parS(b)}` : `${parS(a)} + ${parS(b)}`;
      const trapVal = (isSub && b < 0) ? (a + b) : (!isSub && a < 0 && b < 0 ? Math.abs(ans) : null);
      return {
        kind: 'addsub', a, delta: isSub ? -b : b, ans,
        trapVal,
        trapMsg: (isSub && b < 0)
          ? `⚠️ Piège ! Soustraire (−${Math.abs(b)}), c’est AJOUTER +${Math.abs(b)} !`
          : '⚠️ Piège ! La règle « moins par moins = plus » ne s’applique QU’À LA MULTIPLICATION, jamais à une addition !',
        promptFr: `Calcule : &nbsp; <strong>${expr}</strong>`,
        promptEn: `Calculate: ${a} ${isSub ? '-' : '+'} (${b}).`,
        hint: isSub && b < 0
          ? `Transforme −(−${Math.abs(b)}) en +${Math.abs(b)}, puis pars de ${fmtS(a)} sur la droite graduée !`
          : `Pars de ${fmtS(a)} sur la droite graduée et déplace-toi de ${fmtS(isSub ? -b : b)} !`,
        explain: `${expr}${isSub && b < 0 ? ` = ${fmtS(a)} + ${Math.abs(b)}` : ''} = <strong>${fmtS(ans)}</strong>.`
      };
    }

    if (m === 'muldiv') {
      const isDiv = Math.random() < 0.35;
      if (isDiv) {
        const b = pick([-6, -5, -4, -3, -2, 3, 4, 5]);
        const q = pick([-7, -6, -4, -3, 3, 4, 5, 6]);
        const a = b * q;
        return {
          kind: 'muldiv', ans: q, trapVal: -q,
          trapMsg: `⚠️ Erreur de signe ! ${a < 0 && b < 0 ? 'Deux signes identiques (− ÷ −) donnent PLUS (+)' : 'Deux signes différents donnent MOINS (−)'} !`,
          promptFr: `Calcule le quotient : &nbsp; <strong>${parS(a)} ÷ ${parS(b)}</strong>`,
          promptEn: `Work out: (${a}) ÷ (${b}).`,
          hint: 'Même règle des signes que pour la multiplication : mêmes signes → +, signes contraires → − !',
          explain: `${parS(a)} ÷ ${parS(b)} = <strong>${fmtS(q)}</strong>.`
        };
      }
      const a = pick([-7, -6, -5, -4, -3, 4, 6]);
      const b = pick([-6, -5, -4, -3, -2, 5]);
      const ans = a * b;
      return {
        kind: 'muldiv', ans, trapVal: -ans,
        trapMsg: `⚠️ Erreur de signe ! ${a < 0 && b < 0 ? '(−) × (−) = +' : 'Signes contraires → résultat négatif (−)'} !`,
        promptFr: `Calcule le produit : &nbsp; <strong>${parS(a)} × ${parS(b)}</strong>`,
        promptEn: `Work out: (${a}) × (${b}).`,
        hint: 'Multiplie les distances à zéro puis applique la règle des signes !',
        explain: `${parS(a)} × ${parS(b)} = <strong>${fmtS(ans)}</strong>.`
      };
    }

    if (m === 'prio') {
      const cases = [
        { a: 5,  b: -3, c: 4,  expr: '5 + (−3) × 4',        ans: -7,  trap: 8,   step: '(−3) × 4 = −12, puis 5 + (−12) = −7' },
        { a: -6, b: 4,  c: -2, expr: '−6 + 4 × (−2)',       ans: -14, trap: 4,   step: '4 × (−2) = −8, puis −6 + (−8) = −14' },
        { a: 10, b: -2, c: -3, expr: '10 − (−2) × (−3)',    ans: 4,   trap: -36, step: '(−2) × (−3) = 6, puis 10 − 6 = 4' },
        { a: -4, b: 3,  c: -5, expr: '(−4 + 3) × (−5)',     ans: 5,   trap: -19, step: 'Parenthèse d’abord : −4 + 3 = −1, puis (−1) × (−5) = 5' },
        { a: 8,  b: 12, c: -4, expr: '8 + 12 ÷ (−4)',       ans: 5,   trap: -5,  step: 'Division prioritaire : 12 ÷ (−4) = −3, puis 8 + (−3) = 5' },
        { a: -3, b: -5, c: 2,  expr: '−3 × (−5 + 2)',       ans: 9,   trap: 17,  step: 'Parenthèse : −5 + 2 = −3, puis (−3) × (−3) = 9' }
      ];
      const c = pick(cases);
      return {
        kind: 'prio', ans: c.ans, trapVal: c.trap,
        trapMsg: '⚠️ Respecte l’ordre des priorités : Parenthèses d’abord, puis × et ÷, et ENFIN + et − !',
        promptFr: `Calcule en respectant les <strong>priorités opératoires</strong> : &nbsp; <strong>${c.expr}</strong>`,
        promptEn: `Evaluate using the order of operations: ${c.expr.replace(/−/g, '-')}.`,
        hint: 'Repère d’abord les parenthèses, sinon la multiplication ou la division est prioritaire sur + et − !',
        explain: `${c.step} → <strong>${fmtS(c.ans)}</strong>.`
      };
    }

    // Programme de calcul
    const x0 = pick([-5, -4, -3, -2, 3]);
    const mul = pick([-3, -2, 3, 4]);
    const add = pick([-5, -4, 5, 7]);
    const step1 = x0 * mul;
    const ans = step1 + add;
    return {
      kind: 'prog', x0, mul, add, step1, ans, trapVal: (x0 + add) * mul,
      trapMsg: '⚠️ Respecte bien l’ordre des étapes du programme (d’abord la multiplication, puis l’addition) !',
      promptFr: `Programme de calcul : <strong>① Choisir ${fmtS(x0)}</strong> → <strong>② Multiplier par ${fmtS(mul)}</strong> → <strong>③ Ajouter ${fmtS(add)}</strong>. Quel résultat obtient-on ?`,
      promptEn: `Start with ${x0}, multiply by ${mul}, then add ${add}. What is the final result?`,
      hint: `Étape 1 : ${parS(x0)} × ${parS(mul)} = ${fmtS(step1)}, puis ajoute ${fmtS(add)} !`,
      explain: `${parS(x0)} × ${parS(mul)} = ${fmtS(step1)}, puis ${fmtS(step1)} + ${parS(add)} = <strong>${fmtS(ans)}</strong>.`
    };
  }

  function buildSvg(t, checked) {
    if (t.kind === 'addsub') {
      const minV = Math.min(-10, t.a - 2, t.ans - 2);
      const maxV = Math.max(10, t.a + 2, t.ans + 2);
      const toX = (v) => 26 + ((v - minV) / (maxV - minV)) * 288;
      const xA = toX(t.a), xAns = toX(t.ans), x0 = toX(0);
      return `<svg viewBox="0 0 340 82" class="d325-svg" role="img" aria-label="Droite graduée relatifs">
        <line x1="16" y1="48" x2="324" y2="48" stroke="#334155" stroke-width="2.2"/>
        <line x1="${x0.toFixed(1)}" y1="40" x2="${x0.toFixed(1)}" y2="56" stroke="#dc2626" stroke-width="2.4"/>
        <text x="${x0.toFixed(1)}" y="71" text-anchor="middle" font-size="10" font-weight="900" fill="#dc2626">0</text>
        <circle cx="${xA.toFixed(1)}" cy="48" r="5" fill="#2563eb"/>
        <text x="${xA.toFixed(1)}" y="36" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">${fmtS(t.a)}</text>
        ${checked ? `<path d="M ${xA.toFixed(1)} 42 Q ${((xA + xAns) / 2).toFixed(1)} 10 ${xAns.toFixed(1)} 42" fill="none" stroke="#16a34a" stroke-width="2.2"/>
          <circle cx="${xAns.toFixed(1)}" cy="48" r="5.5" fill="#16a34a"/>
          <text x="${xAns.toFixed(1)}" y="71" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">✓ ${fmtS(t.ans)}</text>` : ''}
      </svg>`;
    }
    if (t.kind === 'prog') {
      return `<svg viewBox="0 0 340 76" class="d325-svg" role="img" aria-label="Flux programme de calcul">
        <rect x="14" y="20" width="62" height="34" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <text x="45" y="42" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1e3a8a">${fmtS(t.x0)}</text>
        <text x="108" y="32" text-anchor="middle" font-size="10" font-weight="900" fill="#4338ca">× ${parS(t.mul)}</text>
        <line x1="80" y1="37" x2="132" y2="37" stroke="#4338ca" stroke-width="2"/>
        <rect x="136" y="20" width="66" height="34" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/>
        <text x="169" y="42" text-anchor="middle" font-size="12" font-weight="900" fill="#334155">${checked ? fmtS(t.step1) : '…'}</text>
        <text x="234" y="32" text-anchor="middle" font-size="10" font-weight="900" fill="#4338ca">+ ${parS(t.add)}</text>
        <line x1="206" y1="37" x2="258" y2="37" stroke="#4338ca" stroke-width="2"/>
        <rect x="262" y="20" width="64" height="34" rx="8" fill="${checked ? '#dcfce7' : '#fef08a'}" stroke="${checked ? '#16a34a' : '#d97706'}" stroke-width="2"/>
        <text x="294" y="42" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0f172a">${checked ? fmtS(t.ans) : '?'}</text>
      </svg>`;
    }
    return '';
  }

  const st = { targetId: 'stuRelatifsWrap', mode: 'mix', task: null, inputVal: '', checked: false, isOk: false, showHint: false, showEn: false, fb: '', streak: 0, stats: loadStats() };
  function newTask(mode) { if (mode) st.mode = mode; st.task = makeTask(st.mode); st.inputVal = ''; st.checked = false; st.isOk = false; st.showHint = false; st.fb = ''; renderUI(); }
  function checkAnswer() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phRelInp'); st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) { st.fb = 'Écris un nombre relatif (ex : −7 ou 12).'; renderUI(); return; }
    st.checked = true; st.stats.total++;
    const t = st.task;
    if (Math.abs(v - t.ans) < 0.01) {
      st.isOk = true; st.stats.ok++; st.streak++; st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${t.explain}`; beep(880, 0.13); announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_relatifs_ch03', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('RELATIFS_CH03', t.kind.toUpperCase(), 1, 1, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.isOk = false; st.streak = 0;
      const trap = (t.trapVal !== null && Math.abs(v - t.trapVal) < 0.01) ? (' ' + t.trapMsg) : '';
      st.fb = `❌ Pas tout à fait (saisie : ${fmtS(v)}).${trap} ${t.explain}`; beep(220, 0.14); announce('Incorrect.');
    }
    saveStats(st.stats); renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;
    const svg = buildSvg(t, st.checked);

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">± Défi Nombres Relatifs &amp; Priorités — Ch. 3</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Additions/soustractions, règle des signes, priorités &amp; programmes</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_RELATIFS_325._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_RELATIFS_325.next('${m.id}')">${m.label}</button>`).join('')}
      </div>
      <div class="d325-prompt" style="border-left-color:#0d9488;">
        <div style="font-size:0.96rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="d325-en"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter en anglais" onclick="window.PH_RELATIFS_325.speakEn()">🔊</button></div>` : ''}
      </div>
      ${svg ? `<div style="text-align:center;">${svg}</div>` : ''}
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
        <input type="text" id="phRelInp" class="auto-draft-input" aria-label="Résultat relatif" style="max-width:175px;" ${st.checked ? 'disabled' : ''} placeholder="Ex : −7 ou 12" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_RELATIFS_325.check(); }">
        ${!st.checked
          ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_RELATIFS_325.check()">✅ Vérifier</button>
             <button type="button" class="btn btn-secondary" onclick="window.PH_RELATIFS_325._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
          : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_RELATIFS_325.next()">🎲 Calcul suivant →</button>`}
      </div>
      ${st.showHint && !st.checked ? `<div class="d325-hint">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() { const ov = document.getElementById('phRelatifsOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phRelatifsOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phRelatifsOverlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Nombres Relatifs');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:502; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">± Défi Nombres Relatifs — Ch. 3 (TBI)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Relatifs" onclick="window.PH_RELATIFS_325.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phRelatifsTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phRelatifsTbiHost');
  }

  window.PH_RELATIFS_325 = {
    makeTask, render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal, check: checkAnswer, next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_relatifs_defi_v325', cat: '± Relat.', icon: '±', label: 'Défi Nombres Relatifs — Ch. 3 (Signes, Priorités & Programmes)', kw: 'nombres relatifs addition soustraction multiplication division signes priorites programme calcul ch03', run: () => openTbiModal('mix') });
  }
})();
