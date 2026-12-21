/* ==========================================================================
 * 🔺 DÉFI THÉORÈME DE THALÈS & RÉCIPROQUE — CH. 7 (v325)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Écrire les 3 rapports égaux (piège AM/MB ≠ AM/AB, vraies .frac)
 *     • Calculer une longueur (Configuration Emboîtée SVG) • Calculer une longueur (Papillon SVG)
 *     • Réciproque / Contraposée (Droites parallèles ? comparer deux quotients)
 *   • Option 🇬🇧 DNL (OFF par défaut : Intercept theorem, Parallel lines + audio en-GB), +25 XP
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_thales_stats_v1';
  const MODES = [
    { id: 'mix',      label: '🔀 Mix (4 modes)' },
    { id: 'rapports', label: '📝 3 Rapports égaux' },
    { id: 'emboite',  label: '🔺 Emboîtée' },
    { id: 'papillon', label: '🦋 Papillon' },
    { id: 'recip',    label: '🔍 Parallèles ?' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtFr = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
  const fracHtml = (num, den) => `<span class="frac"><span class="num">${num}</span><span class="den">${den}</span></span>`;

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

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['rapports', 'emboite', 'papillon', 'recip']) : forcedMode;

    if (m === 'rapports') {
      const isPap = Math.random() < 0.45;
      const opts = [
        { id: 'ok', html: `${fracHtml('AM', 'AB')} = ${fracHtml('AN', 'AC')} = ${fracHtml('MN', 'BC')}` },
        { id: 'w1', html: `${fracHtml('AM', 'MB')} = ${fracHtml('AN', 'NC')} = ${fracHtml('MN', 'BC')}` },
        { id: 'w2', html: `${fracHtml('AM', 'AC')} = ${fracHtml('AN', 'AB')} = ${fracHtml('MN', 'BC')}` },
        { id: 'w3', html: `${fracHtml('AM', 'AB')} = ${fracHtml('AC', 'AN')} = ${fracHtml('MN', 'BC')}` }
      ].sort(() => Math.random() - 0.5);
      return {
        kind: 'rapports', cfg: isPap ? 'papillon' : 'emboite', opts, okId: 'ok',
        promptFr: `Les droites <strong>(MN)</strong> et <strong>(BC)</strong> sont parallèles (configuration ${isPap ? '<strong>papillon</strong>' : '<strong>emboîtée</strong>'}). Quelle est l’égalité correcte des <strong>3 rapports de Thalès</strong> ?`,
        promptEn: `Lines (MN) and (BC) are parallel. Choose the correct set of equal ratios (Intercept theorem).`,
        hint: 'Pars TOUJOURS du sommet commun A : (petit triangle AMN) ÷ (grand triangle ABC), JAMAIS AM/MB !',
        explain: `Sommet commun A → ${fracHtml('AM', 'AB')} = ${fracHtml('AN', 'AC')} = ${fracHtml('MN', 'BC')} ✓ (attention au piège AM/MB !).`
      };
    }

    if (m === 'emboite') {
      const sc = pick([
        { am: 4, ab: 10, mn: 3,   bc: 7.5, ask: 'bc' },
        { am: 3, ab: 9,  mn: 4,   bc: 12,  ask: 'bc' },
        { am: 6, ab: 15, mn: 4.8, bc: 12,  ask: 'mn' },
        { am: 5, ab: 8,  mn: 4,   bc: 6.4, ask: 'bc' },
        { am: 6, ab: 10, mn: 4.5, bc: 7.5, ask: 'mn' }
      ]);
      const ans = sc.ask === 'bc' ? sc.bc : sc.mn;
      const askSeg = sc.ask === 'bc' ? 'BC' : 'MN';
      const trapMb = sc.ask === 'bc' ? Math.round(((sc.mn * (sc.ab - sc.am)) / sc.am) * 100) / 100 : null;
      return {
        kind: 'emboite', cfg: 'emboite', ...sc, ans, tol: 0.05, unit: 'cm', trapVal: trapMb,
        trapMsg: '⚠️ Attention : il faut utiliser AB (tout le grand côté) et non MB !',
        promptFr: `Configuration <strong>emboîtée</strong> avec <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${sc.am} cm</strong>, <strong>AB = ${sc.ab} cm</strong> et <strong>${sc.ask === 'bc' ? `MN = ${fmtFr(sc.mn)} cm` : `BC = ${fmtFr(sc.bc)} cm`}</strong>. Calcule <strong>${askSeg}</strong> (en cm) :`,
        promptEn: `Lines (MN) and (BC) are parallel. Given AM = ${sc.am} cm, AB = ${sc.ab} cm and ${sc.ask === 'bc' ? `MN = ${sc.mn} cm` : `BC = ${sc.bc} cm`}, find ${askSeg}.`,
        hint: `Écris ${sc.am}/${sc.ab} = ${sc.ask === 'bc' ? `${fmtFr(sc.mn)}/BC` : `MN/${fmtFr(sc.bc)}`}, puis fais le produit en croix !`,
        explain: `${fracHtml('AM', 'AB')} = ${fracHtml('MN', 'BC')} → ${fracHtml(sc.am, sc.ab)} = ${sc.ask === 'bc' ? fracHtml(fmtFr(sc.mn), 'BC') : fracHtml('MN', fmtFr(sc.bc))} → <strong>${askSeg} = ${fmtFr(ans)} cm</strong>.`
      };
    }

    if (m === 'papillon') {
      const sc = pick([
        { am: 4, ab: 6,  an: 5,   ac: 7.5, ask: 'ac' },
        { am: 3, ab: 7.5,an: 4,   ac: 10,  ask: 'ac' },
        { am: 6, ab: 9,  an: 4,   ac: 6,   ask: 'an' },
        { am: 5, ab: 10, an: 3.5, ac: 7,   ask: 'ac' },
        { am: 4, ab: 8,  an: 6,   ac: 12,  ask: 'an' }
      ]);
      const ans = sc.ask === 'ac' ? sc.ac : sc.an;
      const askSeg = sc.ask === 'ac' ? 'AC' : 'AN';
      return {
        kind: 'papillon', cfg: 'papillon', ...sc, ans, tol: 0.05, unit: 'cm', trapVal: null,
        promptFr: `Configuration <strong>papillon</strong> de centre <strong>A</strong> avec <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${sc.am} cm</strong>, <strong>AB = ${fmtFr(sc.ab)} cm</strong> et <strong>${sc.ask === 'ac' ? `AN = ${fmtFr(sc.an)} cm` : `AC = ${fmtFr(sc.ac)} cm`}</strong>. Calcule <strong>${askSeg}</strong> (en cm) :`,
        promptEn: `Bowtie configuration with (MN) // (BC). AM = ${sc.am} cm, AB = ${sc.ab} cm and ${sc.ask === 'ac' ? `AN = ${sc.an} cm` : `AC = ${sc.ac} cm`}. Find ${askSeg}.`,
        hint: `Pars du centre A en suivant chaque droite alignée : AM/AB = AN/AC → produit en croix !`,
        explain: `${fracHtml('AM', 'AB')} = ${fracHtml('AN', 'AC')} → ${fracHtml(sc.am, fmtFr(sc.ab))} = ${sc.ask === 'ac' ? fracHtml(fmtFr(sc.an), 'AC') : fracHtml('AN', fmtFr(sc.ac))} → <strong>${askSeg} = ${fmtFr(ans)} cm</strong>.`
      };
    }

    // Réciproque / Contraposée (Parallèles ?)
    const sc = pick([
      { am: 4, ab: 6,  an: 6, ac: 9,  ok: true  },
      { am: 3, ab: 5,  an: 6, ac: 10, ok: true  },
      { am: 5, ab: 8,  an: 10,ac: 16, ok: true  },
      { am: 4, ab: 7,  an: 5, ac: 9,  ok: false },
      { am: 3, ab: 8,  an: 4, ac: 10, ok: false },
      { am: 5, ab: 9,  an: 6, ac: 11, ok: false }
    ]);
    const p1 = sc.am * sc.ac, p2 = sc.ab * sc.an;
    return {
      kind: 'recip', cfg: 'emboite', ...sc,
      opts: [
        { id: 'yes', label: '✅ Oui, (MN) // (BC) (Réciproque)' },
        { id: 'no',  label: '❌ Non, pas parallèles (Contraposée)' }
      ],
      okId: sc.ok ? 'yes' : 'no',
      promptFr: `A, M, B et A, N, C sont alignés dans le même ordre avec <strong>AM = ${sc.am}</strong>, <strong>AB = ${sc.ab}</strong>, <strong>AN = ${sc.an}</strong> et <strong>AC = ${sc.ac}</strong>. Les droites <strong>(MN)</strong> et <strong>(BC)</strong> sont-elles parallèles ?`,
      promptEn: `Given AM = ${sc.am}, AB = ${sc.ab}, AN = ${sc.an}, AC = ${sc.ac} (aligned in order), are (MN) and (BC) parallel?`,
      hint: `Compare SÉPARÉMENT les quotients AM/AB = ${sc.am}/${sc.ab} et AN/AC = ${sc.an}/${sc.ac} (ou leurs produits en croix : ${sc.am}×${sc.ac} vs ${sc.ab}×${sc.an}) !`,
      explain: `Produits en croix : ${sc.am} × ${sc.ac} = <strong>${p1}</strong> et ${sc.ab} × ${sc.an} = <strong>${p2}</strong> → ${sc.ok ? `<strong>Égalité + même ordre</strong> : d’après la réciproque de Thalès, (MN) // (BC) ✓.` : `<strong>${p1} ≠ ${p2}</strong> : les droites ne sont PAS parallèles.`}`
    };
  }

  function buildSvg(t, checked) {
    if (t.cfg === 'papillon') {
      const A = [170, 96], M = [104, 44], N = [228, 44], B = [262, 168], C = [92, 168];
      return `<svg viewBox="0 0 340 194" class="d325-svg" role="img" aria-label="Configuration papillon Thalès">
        <line x1="${M[0]}" y1="${M[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#1e3a8a" stroke-width="2.1"/>
        <line x1="${N[0]}" y1="${N[1]}" x2="${C[0]}" y2="${C[1]}" stroke="#1e3a8a" stroke-width="2.1"/>
        <line x1="${M[0]}" y1="${M[1]}" x2="${N[0]}" y2="${N[1]}" stroke="#ea580c" stroke-width="2.6"/>
        <line x1="${C[0]}" y1="${C[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#ea580c" stroke-width="2.6"/>
        <circle cx="${A[0]}" cy="${A[1]}" r="3.5" fill="#dc2626"/>
        <text x="${A[0] + 10}" y="${A[1] + 4}" font-size="12" font-weight="900" fill="#dc2626">A</text>
        <text x="${M[0] - 12}" y="${M[1] - 4}" font-size="12" font-weight="900">M</text>
        <text x="${N[0] + 6}" y="${N[1] - 4}" font-size="12" font-weight="900">N</text>
        <text x="${C[0] - 14}" y="${C[1] + 12}" font-size="12" font-weight="900">C</text>
        <text x="${B[0] + 6}" y="${B[1] + 12}" font-size="12" font-weight="900">B</text>
        ${t.kind === 'papillon' ? `<text x="122" y="76" font-size="10.5" font-weight="900" fill="#1d4ed8">${t.am}</text>
          <text x="226" y="132" font-size="10.5" font-weight="900" fill="#1d4ed8">${fmtFr(t.ab)}</text>
          <text x="208" y="76" font-size="10.5" font-weight="900" fill="${t.ask === 'an' ? (checked ? '#15803d' : '#dc2626') : '#0f172a'}">${t.ask === 'an' ? (checked ? fmtFr(t.ans) : '?') : fmtFr(t.an)}</text>
          <text x="116" y="138" font-size="10.5" font-weight="900" fill="${t.ask === 'ac' ? (checked ? '#15803d' : '#dc2626') : '#0f172a'}">${t.ask === 'ac' ? (checked ? fmtFr(t.ans) : '?') : fmtFr(t.ac)}</text>` : ''}
      </svg>`;
    }
    // Configuration emboîtée
    const A = [170, 22], M = [122, 92], N = [218, 92], B = [72, 166], C = [268, 166];
    return `<svg viewBox="0 0 340 192" class="d325-svg" role="img" aria-label="Configuration emboîtée Thalès">
      <polygon points="${A} ${B} ${C}" fill="rgba(59,130,246,0.08)" stroke="#1e3a8a" stroke-width="2.1"/>
      <line x1="${M[0]}" y1="${M[1]}" x2="${N[0]}" y2="${N[1]}" stroke="${t.kind === 'recip' && !checked ? '#64748b' : '#ea580c'}" stroke-width="2.6" stroke-dasharray="${t.kind === 'recip' && !checked ? '5,3' : 'none'}"/>
      <line x1="${B[0]}" y1="${B[1]}" x2="${C[0]}" y2="${C[1]}" stroke="${t.kind === 'recip' && !checked ? '#64748b' : '#ea580c'}" stroke-width="2.6"/>
      <text x="${A[0]}" y="${A[1] - 7}" text-anchor="middle" font-size="12" font-weight="900" fill="#dc2626">A</text>
      <text x="${M[0] - 15}" y="${M[1] + 4}" font-size="12" font-weight="900">M</text>
      <text x="${N[0] + 8}" y="${N[1] + 4}" font-size="12" font-weight="900">N</text>
      <text x="${B[0] - 14}" y="${B[1] + 10}" font-size="12" font-weight="900">B</text>
      <text x="${C[0] + 7}" y="${C[1] + 10}" font-size="12" font-weight="900">C</text>
      ${t.kind === 'emboite' ? `<text x="170" y="86" text-anchor="middle" font-size="10.5" font-weight="900" fill="${t.ask === 'mn' ? (checked ? '#15803d' : '#dc2626') : '#ea580c'}">${t.ask === 'mn' ? (checked ? fmtFr(t.ans) + ' cm' : '?') : fmtFr(t.mn) + ' cm'}</text>
        <text x="170" y="182" text-anchor="middle" font-size="10.5" font-weight="900" fill="${t.ask === 'bc' ? (checked ? '#15803d' : '#dc2626') : '#ea580c'}">${t.ask === 'bc' ? (checked ? fmtFr(t.ans) + ' cm' : '?') : fmtFr(t.bc) + ' cm'}</text>` : ''}
    </svg>`;
  }

  const st = { targetId: 'stuThalesWrap', mode: 'mix', task: null, inputVal: '', pickedOpt: null, checked: false, isOk: false, showHint: false, showEn: false, fb: '', streak: 0, stats: loadStats() };
  function newTask(mode) { if (mode) st.mode = mode; st.task = makeTask(st.mode); st.inputVal = ''; st.pickedOpt = null; st.checked = false; st.isOk = false; st.showHint = false; st.fb = ''; renderUI(); }
  function finishCheck(ok, msg) {
    st.checked = true; st.isOk = ok; st.stats.total++;
    if (ok) {
      st.stats.ok++; st.streak++; st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${msg}`; beep(880, 0.13); announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_thales_ch07', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('THALES_CH07', st.task.kind.toUpperCase(), 1, 1, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else { st.streak = 0; st.fb = `❌ Pas tout à fait. ${msg}`; beep(220, 0.14); announce('Incorrect.'); }
    saveStats(st.stats); renderUI();
  }
  function pickOption(optId) { if (!st.task || st.checked) return; st.pickedOpt = optId; finishCheck(optId === st.task.okId, st.task.explain); }
  function checkNum() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phThalInp'); st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) { st.fb = 'Écris un nombre avant de valider.'; renderUI(); return; }
    const t = st.task;
    if (Math.abs(v - t.ans) <= (t.tol || 0.05)) finishCheck(true, t.explain);
    else if (t.trapVal !== null && Math.abs(v - t.trapVal) <= 0.15) finishCheck(false, `${t.trapMsg} ${t.explain}`);
    else finishCheck(false, t.explain);
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;
    const isQcm = t.kind === 'rapports' || t.kind === 'recip';

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">🔺 Défi Théorème de Thalès &amp; Réciproque — Ch. 7</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">3 rapports égaux, emboîtée, papillon &amp; parallélisme</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_THALES_325._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_THALES_325.next('${m.id}')">${m.label}</button>`).join('')}
      </div>
      <div class="d325-prompt" style="border-left-color:#ea580c;">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="d325-en"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter en anglais" onclick="window.PH_THALES_325.speakEn()">🔊</button></div>` : ''}
      </div>
      <div style="text-align:center;">${buildSvg(t, st.checked)}</div>
      ${isQcm ? `
        <div class="d325-opts">
          ${t.opts.map(o => {
            const cls = st.checked ? (o.id === t.okId ? 'is-ok' : (o.id === st.pickedOpt ? 'is-ko' : '')) : '';
            return `<button type="button" class="d325-opt ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_THALES_325.pick('${o.id}')">${o.html || esc(o.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:8px;">
          ${!st.checked ? `<button type="button" class="btn btn-secondary" onclick="window.PH_THALES_325._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
                        : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_THALES_325.next()">🎲 Figure suivante →</button>`}
        </div>` : `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phThalInp" class="auto-draft-input" aria-label="Longueur en cm" style="max-width:175px;" ${st.checked ? 'disabled' : ''} placeholder="Longueur (cm)" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_THALES_325.check(); }">
          <span style="font-weight:900; font-size:0.9rem;">cm</span>
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_THALES_325.check()">✅ Vérifier</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_THALES_325._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_THALES_325.next()">🎲 Figure suivante →</button>`}
        </div>`}
      ${st.showHint && !st.checked ? `<div class="d325-hint">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() { const ov = document.getElementById('phThalesOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.pickedOpt = null; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phThalesOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phThalesOverlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Thalès');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:504; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">🔺 Défi Théorème de Thalès — Ch. 7 (TBI)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Thalès" onclick="window.PH_THALES_325.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phThalesTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phThalesTbiHost');
  }

  window.PH_THALES_325 = {
    makeTask, render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal, pick: pickOption, check: checkNum, next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_thales_defi_v325', cat: '🔺 Géom', icon: '🔺', label: 'Défi Thalès & Réciproque — Ch. 7 (Rapports, Emboîtée, Papillon, //)', kw: 'thales rapports emboitee papillon reciproque contraposee paralleles ch07', run: () => openTbiModal('mix') });
  }
})();
