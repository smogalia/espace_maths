/* ==========================================================================
 * 🇬🇧 STUDIO DNL MATHS–ANGLAIS : AUDIO EN-GB, SPRINT CHRONO & FICHES A4 (v329 / v330)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • Exploite les 19 chapitres de `PH_DNL_LEX.BY_CHAPTER` (114 termes + 19 consignes)
 *   • 1) 🎧 Quiz d’Écoute Pure en-GB (texte EN caché par défaut, vitesse normale / lente 0.72x)
 *   • 2) ⏱️ Sprint Chrono FR ⇄ EN (60 s • combos • record persistant + Cloud)
 *   • 3) 🖨️ Fiche Bilingue A4 par chapitre (Lexique + 2 exercices EN guidés + Corrigé Prof)
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_studio_dnl_v1';
  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function beep(freq, dur) { try { if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur); else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3); } catch (e) {} }
  function announce(msg) { try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {} }

  function speakEn(txt, slow) {
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(txt || ''));
      u.lang = 'en-GB';
      u.rate = slow ? 0.72 : 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') return { audioOk: Number(p.audioOk) || 0, audioTot: Number(p.audioTot) || 0, sprintBest: Number(p.sprintBest) || 0 };
    } catch (e) {}
    return { audioOk: 0, audioTot: 0, sprintBest: 0 };
  }
  function saveStats(s) { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {} }

  function getAllTerms(chFilter) {
    const byCh = (window.PH_DNL_LEX && window.PH_DNL_LEX.BY_CHAPTER) ? window.PH_DNL_LEX.BY_CHAPTER : {};
    const out = [];
    Object.keys(byCh).forEach(cid => {
      if (chFilter && chFilter !== 'all' && cid !== chFilter) return;
      const e = byCh[cid];
      (e.terms || []).forEach(t => out.push({ chId: cid, enTitle: e.enTitle || cid, fr: t.fr, en: t.en }));
    });
    return out;
  }

  const st = {
    targetId: 'stuStudioDnlWrap',
    tab: 'audio',       // 'audio' | 'sprint' | 'pdf'
    chFilter: 'all',
    pdfChId: 'pythagore',
    q: null,
    revealEn: false,
    picked: null,
    checked: false,
    isOk: false,
    // Sprint 60 s
    sprintRunning: false,
    sprintRem: 60,
    sprintScore: 0,
    sprintCombo: 0,
    sprintTimer: null,
    sprintEnded: false,
    stats: loadStats()
  };

  function _stopSprint() {
    if (st.sprintTimer) { clearInterval(st.sprintTimer); st.sprintTimer = null; }
    st.sprintRunning = false;
  }

  function getAllPrompts() {
    const byCh = (window.PH_DNL_LEX && window.PH_DNL_LEX.BY_CHAPTER) ? window.PH_DNL_LEX.BY_CHAPTER : {};
    const out = [];
    Object.keys(byCh).forEach(cid => {
      const e = byCh[cid];
      if (e && e.promptEn && e.promptFr) out.push({ chId: cid, enTitle: e.enTitle || cid, en: e.promptEn, fr: e.promptFr });
    });
    return out;
  }

  function nextQuestion(autoSpeak) {
    if (st.tab === 'prompts') {
      const pool = getAllPrompts();
      if (!pool.length) return;
      const target = pick(pool);
      const dist = pool.filter(x => x.chId !== target.chId).sort(() => Math.random() - 0.5).slice(0, 3);
      const opts = [target, ...dist].sort(() => Math.random() - 0.5).map(x => ({ id: x.chId, label: x.fr }));
      st.q = { target, dir: 'en2fr', opts, okId: target.chId, isPrompt: true };
      st.revealEn = false; st.picked = null; st.checked = false; st.isOk = false;
      if (autoSpeak) speakEn(target.en, false);
      return;
    }
    const pool = getAllTerms(st.chFilter);
    const allPool = getAllTerms('all');
    if (!pool.length) return;
    const target = pick(pool);
    const dir = st.tab === 'audio' ? 'en2fr' : (Math.random() < 0.5 ? 'en2fr' : 'fr2en');
    const distPool = allPool.filter(x => x.fr !== target.fr && x.en !== target.en).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [target, ...distPool].sort(() => Math.random() - 0.5).map(x => ({
      id: x.en + '|' + x.fr,
      label: dir === 'en2fr' ? x.fr : x.en
    }));
    st.q = { target, dir, opts, okId: target.en + '|' + target.fr };
    st.revealEn = false; st.picked = null; st.checked = false; st.isOk = false;
    if (autoSpeak && st.tab === 'audio') speakEn(target.en, false);
  }

  function startSprint() {
    _stopSprint();
    st.sprintRunning = true; st.sprintEnded = false; st.sprintRem = 60; st.sprintScore = 0; st.sprintCombo = 0;
    nextQuestion(false);
    st.sprintTimer = setInterval(() => {
      st.sprintRem = Math.max(0, st.sprintRem - 1);
      const el = document.getElementById('phDnlSprClk');
      if (el) el.textContent = `${st.sprintRem} s`;
      if (st.sprintRem <= 0) {
        _stopSprint();
        st.sprintEnded = true;
        st.stats.sprintBest = Math.max(st.stats.sprintBest, st.sprintScore);
        saveStats(st.stats);
        beep(920, 0.16);
        try {
          if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
          if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_studio_dnl', Math.min(40, st.sprintScore * 2), 100);
          if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('STUDIO_DNL', 'SPRINT_60S', st.sprintScore, Math.max(10, st.sprintScore), 100);
          if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        } catch (e) {}
        renderUI();
      }
    }, 1000);
    renderUI();
  }

  function pickOption(optId) {
    if (!st.q) return;
    const ok = optId === st.q.okId;
    if (st.tab === 'sprint' && st.sprintRunning) {
      if (ok) {
        st.sprintCombo++;
        st.sprintScore += st.sprintCombo >= 4 ? 2 : 1;
        beep(860, 0.08);
      } else {
        st.sprintCombo = 0;
        beep(220, 0.1);
      }
      nextQuestion(false);
      renderUI();
      return;
    }
    if (st.checked) return;
    st.picked = optId; st.checked = true; st.isOk = ok;
    st.stats.audioTot++;
    if (ok) {
      st.stats.audioOk++;
      beep(880, 0.12); announce('Correct !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_studio_dnl', 20, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('STUDIO_DNL', 'AUDIO_QUIZ', 1, 1, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
      } catch (e) {}
    } else {
      beep(220, 0.14); announce('Incorrect.');
    }
    saveStats(st.stats);
    renderUI();
  }

  function printBilingualSheet(chId) {
    const cid = chId || st.pdfChId || 'pythagore';
    const byCh = (window.PH_DNL_LEX && window.PH_DNL_LEX.BY_CHAPTER) ? window.PH_DNL_LEX.BY_CHAPTER : {};
    const entry = byCh[cid];
    const chObj = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS.find(c => c.id === cid) : null;
    if (!entry) return;

    const today = new Date().toLocaleDateString('fr-FR');
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    const terms = entry.terms || [];
    const promptEn = entry.promptEn || 'Show all your working clearly and state the final unit.';
    const promptFr = entry.promptFr || 'Montre toutes les étapes de calcul et précise l’unité.';

    const css = `
      @page { size: A4 portrait; margin: 10mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.2pt; line-height: 1.45; }
      .page { page-break-after: always; }
      .page:last-child { page-break-after: auto; }
      .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #1d4ed8; padding-bottom: 7px; margin-bottom: 10px; }
      .hdr h1 { margin: 2px 0; font-size: 13.5pt; color: #1e3a8a; }
      table { width: 100%; border-collapse: collapse; margin: 8px 0 12px; }
      th, td { border: 1.2px solid #94a3b8; padding: 6px 9px; text-align: left; }
      th { background: #dbeafe; color: #1e3a8a; font-weight: 900; }
      .box { border: 1.5px solid #cbd5e1; border-left: 4.5px solid #2563eb; border-radius: 9px; padding: 10px 13px; margin-bottom: 10px; background: #f8fafc; }
      .lines { height: 22mm; border-bottom: 1px dotted #94a3b8; margin-top: 6px; }
      @media print { .no-print { display: none !important; } }
    `;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Bilingue DNL — ${esc(entry.enTitle)}</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a; color:#fff; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <strong>🇬🇧 Fiche Bilingue DNL — ${esc(chObj ? chObj.tag + ' : ' + chObj.title : cid)}</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px; border-radius:8px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>
      <div class="page">
        <div class="hdr">
          <div>
            <div style="font-size:8pt; font-weight:900; color:#2563eb; text-transform:uppercase;">Collège Paul Hermann • Section DNL Maths in English (4<sup>e</sup>)</div>
            <h1>🇬🇧 ${esc(entry.enTitle)} — ${esc(chObj ? chObj.title : cid)}</h1>
            <div style="font-size:8.4pt; color:#475569; font-weight:700;">Name / Nom : ..................................................... &nbsp;•&nbsp; Class : .......... &nbsp;•&nbsp; Date : ${today}</div>
          </div>
          <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:14mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
        </div>
        <div class="box">
          <strong>1. Key Vocabulary / Vocabulaire clé (Read &amp; Match) :</strong>
          <table>
            <tr><th style="width:50%;">🇬🇧 English Term</th><th>🇫🇷 Traduction française (à compléter ou vérifier)</th></tr>
            ${terms.map((t, idx) => `<tr><td><strong>${esc(t.en)}</strong></td><td>${idx % 2 === 0 ? esc(t.fr) : '............................................................'}</td></tr>`).join('')}
          </table>
        </div>
        <div class="box">
          <strong>2. Maths in English — Exam-style Instruction / Consigne type :</strong>
          <p style="font-size:10pt; font-weight:800; color:#1e3a8a; margin:6px 0;">“${esc(promptEn)}”</p>
          <div style="font-size:8.4pt; color:#475569;"><em>a) Translate the instruction into French / Traduis la consigne en français :</em></div>
          <div class="lines"></div>
          <div style="font-size:8.4pt; color:#475569; margin-top:8px;"><em>b) Write a short sentence in English using at least two terms from the table above :</em></div>
          <div class="lines"></div>
        </div>
      </div>
      <div class="page">
        <div class="hdr" style="border-bottom-color:#15803d;">
          <div>
            <div style="font-size:8pt; font-weight:900; color:#15803d; text-transform:uppercase;">Teacher Key / Corrigé DNL</div>
            <h1 style="color:#14532d;">✅ Corrigé Bilingue — ${esc(entry.enTitle)}</h1>
          </div>
        </div>
        <table>
          <tr><th>🇬🇧 English</th><th>🇫🇷 Français</th></tr>
          ${terms.map(t => `<tr><td><strong>${esc(t.en)}</strong></td><td>${esc(t.fr)}</td></tr>`).join('')}
        </table>
        <div class="box" style="border-left-color:#16a34a; background:#f0fdf4;">
          <strong>Traduction de la consigne type :</strong>
          <p style="margin:5px 0 0;">🇬🇧 ${esc(promptEn)}<br>🇫🇷 <strong>${esc(promptFr)}</strong></p>
        </div>
      </div>
    </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=820');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); w.focus(); }
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    const chList = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    if (!st.q && st.tab !== 'pdf') nextQuestion(false);

    let bodyHtml = '';
    if (st.tab === 'audio' || st.tab === 'prompts') {
      const q = st.q;
      bodyHtml = q ? `
        <div class="dnl330-audio-box">
          <div style="font-size:0.78rem; font-weight:900; color:#1d4ed8; text-transform:uppercase;">${st.tab === 'prompts' ? '📜 Écoute la consigne d’examen en anglais et choisis sa traduction exacte' : '🎧 Écoute le terme anglais et choisis sa traduction française'}</div>
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:8px 0;">
            <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_STUDIO_DNL_330.speak(false)">🔊 Écouter (normal)</button>
            <button type="button" class="btn btn-secondary" onclick="window.PH_STUDIO_DNL_330.speak(true)">🐢 Écouter lentement</button>
            <button type="button" class="btn btn-secondary" onclick="window.PH_STUDIO_DNL_330._revealEn()">👁️ ${st.revealEn || st.checked ? esc(q.target.en) : 'Afficher texte EN'}</button>
          </div>
        </div>
        <div class="d325-opts">
          ${q.opts.map(o => {
            const cls = st.checked ? (o.id === q.okId ? 'is-ok' : (o.id === st.picked ? 'is-ko' : '')) : '';
            return `<button type="button" class="d325-opt ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_STUDIO_DNL_330.pick('${esc(o.id)}')">${esc(o.label)}</button>`;
          }).join('')}
        </div>
        ${st.checked ? `
          <div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">
            ${st.isOk ? '✅ Exact (+20 XP) !' : '❌ À retenir :'} 🇬🇧 <strong>${esc(q.target.en)}</strong> = 🇫🇷 <strong>${esc(q.target.fr)}</strong>
          </div>
          <div style="text-align:center;"><button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_STUDIO_DNL_330.next(true)">${st.tab === 'prompts' ? '📜 Consigne suivante →' : '🎧 Terme suivant →'}</button></div>` : ''}` : '';
    } else if (st.tab === 'sprint') {
      if (!st.sprintRunning && !st.sprintEnded) {
        bodyHtml = `<div style="text-align:center; padding:18px; display:flex; flex-direction:column; gap:10px; align-items:center;">
          <div style="font-size:2.2rem;">⏱️🇬🇧</div>
          <strong>Sprint Chrono FR ⇄ EN (60 secondes)</strong>
          <div style="font-size:0.84rem; color:var(--text-muted,#475569);">Enchaîne un maximum de paires bilingues (×2 pts dès 4 bonnes réponses d’affilée) ! Record : <strong>${st.stats.sprintBest} pts</strong></div>
          <button type="button" class="btn btn-success" style="padding:10px 22px; font-weight:900;" onclick="window.PH_STUDIO_DNL_330.startSprint()">🚀 Démarrer le Sprint 60 s</button>
        </div>`;
      } else if (st.sprintEnded) {
        bodyHtml = `<div style="text-align:center; padding:18px; display:flex; flex-direction:column; gap:10px; align-items:center;">
          <div style="font-size:2.4rem;">🏆🇬🇧</div>
          <strong style="font-size:1.25rem;">Score Sprint : ${st.sprintScore} pts !</strong>
          <div style="font-size:0.86rem; font-weight:800; color:#15803d;">Record personnel : ${st.stats.sprintBest} pts</div>
          <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_STUDIO_DNL_330.startSprint()">🔁 Rejouer 60 s</button>
        </div>`;
      } else {
        const q = st.q;
        bodyHtml = `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span id="phDnlSprClk" class="passport-pill" style="background:#0f172a; color:#38bdf8; font-family:monospace;">${st.sprintRem} s</span>
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">⭐ ${st.sprintScore} pts</span>
          ${st.sprintCombo >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 Combo ×${st.sprintCombo}</span>` : ''}
        </div>
        <div class="d325-prompt" style="text-align:center; border-left-color:#2563eb;">
          <div style="font-size:0.76rem; font-weight:900; opacity:0.75;">${q.dir === 'en2fr' ? '🇬🇧 Traduis en français' : '🇫🇷 Traduis en anglais'}</div>
          <div style="font-size:1.22rem; font-weight:900; margin-top:4px;">${esc(q.dir === 'en2fr' ? q.target.en : q.target.fr)}</div>
        </div>
        <div class="d325-opts">
          ${q.opts.map(o => `<button type="button" class="d325-opt" onclick="window.PH_STUDIO_DNL_330.pick('${esc(o.id)}')">${esc(o.label)}</button>`).join('')}
        </div>`;
      }
    } else {
      bodyHtml = `<div class="d325-prompt" style="border-left-color:#16a34a;">
        <strong>🖨️ Générer une Fiche Bilingue DNL prête à imprimer (A4 + Corrigé Prof)</strong>
        <div style="font-size:0.82rem; margin-top:4px;">Choisis l’un des 19 chapitres : tableau de vocabulaire FR ⇄ EN semi-guidé + consigne d’examen en anglais + page 2 corrigé enseignant.</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px; align-items:center;">
          <select class="auto-select" style="flex:1; min-width:220px;" onchange="window.PH_STUDIO_DNL_330._setPdfCh(this.value)">
            ${chList.map(c => `<option value="${c.id}" ${c.id === st.pdfChId ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_STUDIO_DNL_330.printSheet()">🖨️ Imprimer Fiche A4</button>
        </div>
      </div>`;
    }

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">🇬🇧 Studio DNL Maths–Anglais (19 chapitres • 114 termes)</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Écoute pure en-GB, Sprint Chrono FR ⇄ EN &amp; Fiches Bilingues A4</div>
        </div>
        <span class="passport-pill" style="background:#dbeafe; color:#1e3a8a;">🎧 ${st.stats.audioOk}/${st.stats.audioTot} • 🏆 ${st.stats.sprintBest} pts</span>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; justify-content:space-between;">
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="btn ${st.tab === 'audio' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_STUDIO_DNL_330._tab('audio')">🎧 Vocabulaire audio</button>
          <button type="button" class="btn ${st.tab === 'prompts' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_STUDIO_DNL_330._tab('prompts')">📜 Consignes (19)</button>
          <button type="button" class="btn ${st.tab === 'sprint' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_STUDIO_DNL_330._tab('sprint')">⏱️ Sprint 60 s</button>
          <button type="button" class="btn ${st.tab === 'pdf' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_STUDIO_DNL_330._tab('pdf')">🖨️ Fiche A4</button>
        </div>
        ${(st.tab === 'audio' || st.tab === 'sprint') ? `<select class="auto-select" style="padding:4px 8px; font-size:0.76rem; max-width:210px;" aria-label="Filtrer par chapitre DNL" onchange="window.PH_STUDIO_DNL_330._setFilter(this.value)">
          <option value="all" ${st.chFilter === 'all' ? 'selected' : ''}>🌐 Tous les 19 chapitres</option>
          ${chList.map(c => `<option value="${c.id}" ${c.id === st.chFilter ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title.slice(0, 18))}</option>`).join('')}
        </select>` : ''}
      </div>
      ${bodyHtml}`;
  }

  function closeTbiModal() { _stopSprint(); const ov = document.getElementById('phStudioDnlOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(defaultTab) {
    if (defaultTab) st.tab = defaultTab;
    _stopSprint();
    let ov = document.getElementById('phStudioDnlOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phStudioDnlOverlay';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Studio DNL Maths en Anglais');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:507; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">🇬🇧 Studio DNL Maths–Anglais (TBI &amp; Fiches A4)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Studio DNL" onclick="window.PH_STUDIO_DNL_330.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phStudioDnlTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phStudioDnlTbiHost');
  }

  window.PH_STUDIO_DNL_330 = {
    render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal,
    pick: pickOption, startSprint, printSheet: () => printBilingualSheet(st.pdfChId),
    next: (sp) => { nextQuestion(!!sp); renderUI(); },
    speak: (slow) => { if (st.q) speakEn(st.q.target.en, !!slow); },
    _revealEn: () => { st.revealEn = true; renderUI(); },
    _tab: (t) => { _stopSprint(); st.tab = t; st.sprintEnded = false; if (t === 'audio' || t === 'prompts') nextQuestion(false); renderUI(); },
    _setFilter: (f) => { _stopSprint(); st.chFilter = f; nextQuestion(false); renderUI(); },
    _setPdfCh: (cid) => { st.pdfChId = cid; }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_studio_dnl_v330',
      cat: '🇬🇧 DNL',
      icon: '🇬🇧',
      label: 'Studio DNL Maths–Anglais (Écoute pure en-GB, Sprint 60 s & Fiche A4)',
      kw: 'studio dnl anglais english audio ecoute sprint chrono fiche bilingue a4',
      run: () => openTbiModal('audio')
    });
  }
})();
