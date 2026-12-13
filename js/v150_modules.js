/* ==========================================================================
 * MODULES PÉDAGOGIQUES v150 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🔊 Lecture Audio des Énoncés fr-FR (Accessibilité DYS hors-ligne)
 *   2. 🎬 Mode « Diaporama de Séance » Plein Écran TBI (← / → / Espace)
 *   3. 📄 Générateur « Fiche Révision Contrôle » 1 page A4 (PDF + QR + Corrigé)
 * ========================================================================== */
(function () {
  'use strict';

  const getChaptersList = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const getActiveChId = () => (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : '';
  const getActiveSheetIdx = () => (typeof activeSheetIndex === 'number') ? activeSheetIndex : 0;
  const getMindMapFor = (id) => (typeof MINDMAPS_4E !== 'undefined' && MINDMAPS_4E && MINDMAPS_4E[id]) ? MINDMAPS_4E[id] : null;

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  /* ========================================================================
   * 1. 🔊 LECTURE AUDIO DES ÉNONCÉS fr-FR (ACCESSIBILITÉ DYS HORS-LIGNE)
   * ======================================================================== */
  let activeAudioBtn = null;

  function htmlToSpokenFrench(raw) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(raw || '');
    // Supprimer les boutons audio déjà injectés pour ne pas lire "Lire"
    tmp.querySelectorAll('.dys-speak-btn, button, script, style, svg').forEach(el => el.remove());
    let txt = (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
    txt = txt
      .replace(/²/g, ' au carré ')
      .replace(/³/g, ' au cube ')
      .replace(/√/g, ' racine carrée de ')
      .replace(/×/g, ' fois ')
      .replace(/÷/g, ' divisé par ')
      .replace(/−/g, ' moins ')
      .replace(/≠/g, ' différent de ')
      .replace(/≤/g, ' inférieur ou égal à ')
      .replace(/≥/g, ' supérieur ou égal à ')
      .replace(/=/g, ' égal ')
      .replace(/π/g, ' pi ')
      .replace(/%/g, ' pour cent ')
      .replace(/°/g, ' degrés ')
      .replace(/\s+/g, ' ').trim();
    return txt;
  }

  function stopFrMathSpeech() {
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove('is-speaking');
      activeAudioBtn.textContent = '🔊 Lire';
      activeAudioBtn = null;
    }
  }

  function speakFrMath(source, btnEl) {
    if (!('speechSynthesis' in window)) return;
    if (btnEl && activeAudioBtn === btnEl && window.speechSynthesis.speaking) {
      stopFrMathSpeech();
      return;
    }
    stopFrMathSpeech();
    let txt = '';
    if (typeof source === 'string') txt = htmlToSpokenFrench(source);
    else if (source && source.innerHTML) txt = htmlToSpokenFrench(source.innerHTML);
    if (!txt) return;

    const u = new SpeechSynthesisUtterance(txt);
    u.lang = 'fr-FR';
    u.rate = 0.92; // Débit posé, confortable pour les élèves DYS
    if (btnEl) {
      activeAudioBtn = btnEl;
      btnEl.classList.add('is-speaking');
      btnEl.textContent = '⏹️ Stop';
    }
    u.onend = () => stopFrMathSpeech();
    u.onerror = () => stopFrMathSpeech();
    try { window.speechSynthesis.speak(u); } catch (e) {}
  }

  function injectDysAudioButtons() {
    if (!('speechSynthesis' in window)) return;
    const selectors = [
      '.statement-box',
      '.ex-statement',
      '.exercise-statement',
      '.task-statement',
      '.enigma-statement'
    ];
    document.querySelectorAll(selectors.join(',')).forEach(el => {
      if (el.dataset.dysAudioReady === '1') return;
      if ((el.textContent || '').trim().length < 12) return;
      el.dataset.dysAudioReady = '1';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dys-speak-btn';
      btn.textContent = '🔊 Lire';
      btn.title = 'Écouter la lecture de l’énoncé en français (aide DYS hors-ligne)';
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        speakFrMath(el, btn);
      });
      el.prepend(btn);
    });
  }

  let dysTimer = null;
  function scheduleDysAudioScan() {
    if (dysTimer) clearTimeout(dysTimer);
    dysTimer = setTimeout(injectDysAudioButtons, 120);
  }

  /* ========================================================================
   * 2. 🎬 MODE « DIAPORAMA DE SÉANCE » PLEIN ÉCRAN TBI (← / → / ESPACE)
   * ======================================================================== */
  const slideState = {
    open: false,
    chId: '',
    slides: [],
    idx: 0,
    showHint: false,
    showSol: false
  };

  function buildSlidesForChapter(ch) {
    const slides = [];
    if (!ch) return slides;

    // Slide 1 : Ouverture de séance
    slides.push({
      type: 'title',
      badge: `🎬 SÉANCE TBI • ${ch.tag || '4e'}`,
      title: ch.title || 'Mathématiques 4e',
      subtitle: ch.description || 'Prépare ton cahier, ton stylo et ta calculatrice si besoin.',
      html: ''
    });

    // Slide 2 : Méthode du chapitre
    if (ch.methodSheetHtml) {
      slides.push({
        type: 'method',
        badge: '📖 L’ESSENTIEL DE LA MÉTHODE',
        title: `Méthode — ${ch.title}`,
        html: ch.methodSheetHtml
      });
    }

    // Slides 3+ : Exercices de la feuille active (ou 1re feuille)
    const sheets = Array.isArray(ch.sheets) ? ch.sheets : [];
    const _asi = getActiveSheetIdx();
    const activeSheetIdx = sheets[_asi] ? _asi : 0;
    const sheet = sheets[activeSheetIdx] || sheets[0];
    if (sheet && Array.isArray(sheet.exercises)) {
      sheet.exercises.forEach((ex, i) => {
        const itemsHtml = Array.isArray(ex.items) ? ex.items.map(it =>
          `<div class="diapo-sol-row">${it.badge ? `<span class="diapo-sol-badge">${esc(it.badge)}</span>` : ''}<div>${it.html || it.answer || ''}</div></div>`
        ).join('') : (ex.solutionHtml || ex.correction || '');
        slides.push({
          type: 'exercise',
          badge: `${sheet.shortName || 'Feuille'} • Exercice ${ex.num || (i + 1)}${ex.level ? ' — ' + ex.level : ''}`,
          title: ex.title || `Exercice ${i + 1}`,
          statement: ex.statement || '',
          hint: ex.hint || '',
          solHtml: itemsHtml
        });
      });
    }
    return slides;
  }

  function ensureSlideshowOverlay() {
    let ov = document.getElementById('diapoTbiOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'diapoTbiOverlay';
      ov.className = 'diapo-overlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      document.body.appendChild(ov);
    }
    return ov;
  }

  function openSlideshowMode(chId) {
    const chapters = getChaptersList();
    const targetId = chId || getActiveChId() || (chapters[0] ? chapters[0].id : '');
    const ch = typeof window.getChapterById === 'function'
      ? window.getChapterById(targetId)
      : (chapters.find(c => c.id === targetId) || null);
    if (!ch) return;
    slideState.chId = ch.id;
    slideState.slides = buildSlidesForChapter(ch);
    slideState.idx = 0;
    slideState.showHint = false;
    slideState.showSol = false;
    slideState.open = true;
    const ov = ensureSlideshowOverlay();
    ov.classList.add('open');
    renderSlideshowUI();
  }

  function closeSlideshowMode() {
    stopFrMathSpeech();
    slideState.open = false;
    const ov = document.getElementById('diapoTbiOverlay');
    if (ov) ov.classList.remove('open');
  }

  function diapoMove(delta) {
    stopFrMathSpeech();
    const n = slideState.slides.length;
    if (!n) return;
    slideState.idx = Math.max(0, Math.min(n - 1, slideState.idx + delta));
    slideState.showHint = false;
    slideState.showSol = false;
    renderSlideshowUI();
  }

  function renderSlideshowUI() {
    const ov = document.getElementById('diapoTbiOverlay');
    if (!ov || !slideState.open) return;
    const total = slideState.slides.length;
    const cur = slideState.slides[slideState.idx];
    if (!cur) return;
    const pct = Math.round(((slideState.idx + 1) / Math.max(1, total)) * 100);

    let mainHtml = '';
    if (cur.type === 'title') {
      mainHtml = `
        <div class="diapo-hero">
          <span class="diapo-pill">${esc(cur.badge)}</span>
          <h1 class="diapo-hero-title">${esc(cur.title)}</h1>
          <p class="diapo-hero-sub">${esc(cur.subtitle)}</p>
          <div style="margin-top:14px; font-size:0.95rem; opacity:0.85;">Utilise les flèches <strong>← / →</strong> (ou ta télécommande TBI) pour avancer • <strong>Espace</strong> pour afficher la correction.</div>
        </div>`;
    } else if (cur.type === 'method') {
      mainHtml = `
        <div class="diapo-card">
          <div class="diapo-card-head">
            <span class="diapo-pill">${esc(cur.badge)}</span>
            <button type="button" class="dys-speak-btn" onclick="speakFrMath(document.getElementById('diapoMethodContent'), this)">🔊 Lire</button>
          </div>
          <h2 class="diapo-card-title">${esc(cur.title)}</h2>
          <div id="diapoMethodContent" class="diapo-method-body">${cur.html}</div>
        </div>`;
    } else {
      mainHtml = `
        <div class="diapo-card">
          <div class="diapo-card-head">
            <span class="diapo-pill">${esc(cur.badge)}</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="dys-speak-btn" onclick="speakFrMath(document.getElementById('diapoStmtContent'), this)">🔊 Lire</button>
              ${cur.hint ? `<button type="button" class="btn btn-secondary" style="padding:5px 12px; font-size:0.86rem;" onclick="diapoToggleHint()">💡 ${slideState.showHint ? 'Masquer indice' : 'Coup de pouce'}</button>` : ''}
              ${cur.solHtml ? `<button type="button" class="btn ${slideState.showSol ? 'btn-secondary' : 'btn-success'}" style="padding:5px 14px; font-size:0.86rem;" onclick="diapoToggleSol()">✅ ${slideState.showSol ? 'Masquer correction' : 'Révéler correction (Espace)'}</button>` : ''}
            </div>
          </div>
          <h2 class="diapo-card-title">${esc(cur.title)}</h2>
          <div id="diapoStmtContent" class="diapo-stmt">${cur.statement}</div>
          ${slideState.showHint && cur.hint ? `<div class="diapo-hint">💡 <strong>Coup de pouce :</strong> ${cur.hint}</div>` : ''}
          ${slideState.showSol && cur.solHtml ? `<div class="diapo-sol"><div style="font-size:0.84rem; font-weight:900; color:#15803d; margin-bottom:8px;">✅ CORRECTION GUIDÉE</div>${cur.solHtml}</div>` : ''}
        </div>`;
    }

    ov.innerHTML = `
      <div class="diapo-topbar">
        <div style="display:flex; align-items:center; gap:10px; font-weight:900; font-size:0.92rem;">
          <span>🎬 Mode Diaporama TBI</span>
          <span style="opacity:0.7;">Diapo ${slideState.idx + 1} / ${total}</span>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <button type="button" class="btn btn-ghost" onclick="window.toggleCalc && window.toggleCalc()">🧮 Calculatrice</button>
          <button type="button" class="btn btn-ghost" onclick="closeSlideshowMode()">✕ Quitter (Échap)</button>
        </div>
      </div>
      <div class="diapo-stage">${mainHtml}</div>
      <div class="diapo-footer">
        <button type="button" class="btn btn-secondary" ${slideState.idx === 0 ? 'disabled' : ''} onclick="diapoMove(-1)">◀ Précédent</button>
        <div class="diapo-prog-track"><div class="diapo-prog-fill" style="width:${pct}%;"></div></div>
        <button type="button" class="btn btn-primary" ${slideState.idx >= total - 1 ? 'disabled' : ''} onclick="diapoMove(1)">Suivant ▶</button>
      </div>`;
  }

  document.addEventListener('keydown', (e) => {
    if (!slideState.open) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); diapoMove(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); diapoMove(-1); }
    else if (e.key === ' ') {
      const cur = slideState.slides[slideState.idx];
      if (cur && cur.type === 'exercise' && cur.solHtml) {
        e.preventDefault();
        slideState.showSol = !slideState.showSol;
        renderSlideshowUI();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeSlideshowMode();
    }
  });

  /* ========================================================================
   * 3. 📄 GÉNÉRATEUR « FICHE RÉVISION CONTRÔLE » 1 PAGE A4 (PDF + QR + CORRIGÉ)
   * ======================================================================== */
  const revSheetState = {
    selectedIds: [],
    title: 'Fiche de Révision — Contrôle de Mathématiques 4e',
    includeCorrection: true,
    includeQr: true
  };

  function openRevSheetModal() {
    const chapters = getChaptersList();
    if (!revSheetState.selectedIds.length && chapters.length) {
      const defId = getActiveChId() || chapters[0].id;
      revSheetState.selectedIds = [defId];
    }
    renderRevSheetModal();
    const m = document.getElementById('revSheetModal');
    if (m) m.classList.add('open');
  }

  function closeRevSheetModal() {
    const m = document.getElementById('revSheetModal');
    if (m) m.classList.remove('open');
  }

  function toggleRevSheetChapter(chId) {
    const idx = revSheetState.selectedIds.indexOf(chId);
    if (idx !== -1) {
      if (revSheetState.selectedIds.length > 1) revSheetState.selectedIds.splice(idx, 1);
    } else {
      if (revSheetState.selectedIds.length >= 3) revSheetState.selectedIds.shift();
      revSheetState.selectedIds.push(chId);
    }
    renderRevSheetModal();
  }

  function printRevisionSheetPdf() {
    const chList = getChaptersList().filter(c => revSheetState.selectedIds.includes(c.id));
    if (!chList.length) return;

    // 1. L'essentiel du cours (règles MINDMAPS_4E ou résumé)
    const essHtml = chList.map(ch => {
      const mm = getMindMapFor(ch.id);
      const rules = mm && Array.isArray(mm.rules) ? mm.rules : [ch.description || ch.title];
      return `
        <div class="box-course">
          <div class="box-ch-title">${esc(ch.tag)} — ${esc(ch.title)}</div>
          <ul>${rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        </div>`;
    }).join('');

    // 2. 3 Exercices gradués (Socle / Attendu 4e / Expert) piochés dans les chapitres choisis
    const pool = [];
    chList.forEach(ch => {
      (ch.sheets || []).forEach(sh => {
        (sh.exercises || []).forEach(ex => {
          pool.push({ chTitle: ch.title, ex });
        });
      });
    });
    const picked = [];
    if (pool.length >= 3) {
      picked.push({ tier: '🥉 Exercice 1 — Palier Socle', ...pool[0] });
      picked.push({ tier: '🥈 Exercice 2 — Palier Attendu 4e', ...pool[Math.floor(pool.length / 2)] });
      picked.push({ tier: '🥇 Exercice 3 — Palier Expert', ...pool[pool.length - 1] });
    } else {
      pool.forEach((p, i) => picked.push({ tier: `Exercice ${i + 1}`, ...p }));
    }

    let qrSvg = '';
    if (revSheetState.includeQr && typeof window.generateQrSvg === 'function') {
      let url = 'eleves.html';
      try { url = new URL('eleves.html', window.location.href).href; } catch (e) {}
      qrSvg = window.generateQrSvg(url, 86);
    }

    const exHtml = picked.map(p => `
      <div class="ex-box">
        <div class="ex-head"><strong>${esc(p.tier)}</strong> <span>(${esc(p.chTitle)} — ${esc(p.ex.title || '')})</span></div>
        <div class="ex-body">${p.ex.statement || ''}</div>
      </div>`).join('');

    const corrHtml = picked.map(p => {
      const items = Array.isArray(p.ex.items)
        ? p.ex.items.map(it => `<div class="corr-row">${it.badge ? `<strong>${esc(it.badge)})</strong> ` : ''}${it.html || it.answer || ''}</div>`).join('')
        : (p.ex.solutionHtml || p.ex.correction || '<em>Corrigé en classe.</em>');
      return `<div class="ex-box"><div class="ex-head"><strong>Corrigé — ${esc(p.tier)}</strong></div>${items}</div>`;
    }).join('');

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(revSheetState.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 11pt; line-height: 1.4; }
        .sheet-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #1e3a8a; padding-bottom: 8px; margin-bottom: 12px; gap: 12px; }
        .sheet-title { font-size: 15pt; font-weight: 900; color: #1e3a8a; margin: 0; }
        .sheet-sub { font-size: 9.5pt; color: #475569; margin-top: 2px; }
        .sec-lbl { font-size: 10.5pt; font-weight: 900; text-transform: uppercase; color: #1e3a8a; margin: 10px 0 6px 0; border-left: 4px solid #4f46e5; padding-left: 8px; }
        .course-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; }
        .box-course { background: #f8fafc; border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 7px 10px; font-size: 9.5pt; }
        .box-ch-title { font-weight: 900; color: #312e81; margin-bottom: 4px; }
        .box-course ul { margin: 0; padding-left: 16px; }
        .ex-box { border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 9px 11px; margin-bottom: 8px; page-break-inside: avoid; }
        .ex-head { font-size: 10pt; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 6px; }
        .ex-body p { margin: 4px 0; }
        .corr-row { margin: 4px 0; font-size: 9.8pt; }
        .page-break { page-break-before: always; }
        .no-print { text-align: right; margin-bottom: 10px; }
        @media print { .no-print { display: none; } }
      </style></head><body>
      <div class="no-print"><button onclick="window.print()" style="padding:8px 16px; font-weight:800; background:#2563eb; color:#fff; border:none; border-radius:8px; cursor:pointer;">🖨️ Imprimer / Enregistrer en PDF</button></div>
      <div class="sheet-hdr">
        <div>
          <h1 class="sheet-title">${esc(revSheetState.title)}</h1>
          <div class="sheet-sub">Collège Paul Hermann • Classe de 4<sup>e</sup> • Chapitres : ${chList.map(c => esc(c.title)).join(' • ')}</div>
        </div>
        ${qrSvg ? `<div style="text-align:center; font-size:7.5pt; font-weight:800; color:#1e3a8a;">${qrSvg}<div>Portail Élèves</div></div>` : ''}
      </div>
      <div class="sec-lbl">1. L’essentiel à connaître par cœur</div>
      <div class="course-grid">${essHtml}</div>
      <div class="sec-lbl">2. Entraînement progressif (3 paliers)</div>
      ${exHtml}
      ${revSheetState.includeCorrection ? `<div class="page-break"><div class="sec-lbl">Corrigé détaillé (Auto-correction)</div>${corrHtml}</div>` : ''}
      </body></html>`;

    const w = window.open('', '_blank');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderRevSheetModal() {
    const body = document.getElementById('revSheetModalBody');
    if (!body) return;
    const chapters = getChaptersList();
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div>
          <label style="font-size:0.78rem; font-weight:800; color:var(--text-secondary);">📝 Titre de la fiche A4</label>
          <input type="text" class="hub-input" style="width:100%;" value="${esc(revSheetState.title)}" oninput="revSheetSetTitle(this.value)">
        </div>
        <div>
          <div style="font-size:0.8rem; font-weight:900; margin-bottom:6px;">📚 Sélectionne 1 à 3 chapitres (${revSheetState.selectedIds.length}/3) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:6px; max-height:240px; overflow-y:auto; padding:4px;">
            ${chapters.map(ch => {
              const checked = revSheetState.selectedIds.includes(ch.id);
              return `
                <button type="button" onclick="toggleRevSheetChapter('${ch.id}')" style="text-align:left; padding:7px 10px; border-radius:9px; border:1.5px solid ${checked ? '#4f46e5' : 'var(--border-color)'}; background:${checked ? '#eef2ff' : 'var(--bg-subtle)'}; color:${checked ? '#1e1b4b' : 'var(--text-main)'}; font-weight:800; font-size:0.8rem; cursor:pointer; font-family:inherit;">
                  ${checked ? '✅' : '⬜'} ${esc(ch.tag)} — ${esc(ch.title)}
                </button>`;
            }).join('')}
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:14px; font-size:0.84rem; font-weight:800;">
          <label style="cursor:pointer;"><input type="checkbox" ${revSheetState.includeCorrection ? 'checked' : ''} onchange="revSheetSetOpt('corr', this.checked)"> ✅ Inclure le corrigé détaillé (page 2)</label>
          <label style="cursor:pointer;"><input type="checkbox" ${revSheetState.includeQr ? 'checked' : ''} onchange="revSheetSetOpt('qr', this.checked)"> 📱 Inclure le QR Code Portail Élèves</label>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printRevisionSheetPdf()">🖨️ Générer la Fiche A4 (PDF)</button>
        </div>
      </div>`;
  }

  // Expose API
  window.speakFrMath = speakFrMath;
  window.stopFrMathSpeech = stopFrMathSpeech;
  window.openSlideshowMode = openSlideshowMode;
  window.closeSlideshowMode = closeSlideshowMode;
  window.diapoMove = diapoMove;
  window.diapoToggleHint = () => { slideState.showHint = !slideState.showHint; renderSlideshowUI(); };
  window.diapoToggleSol = () => { slideState.showSol = !slideState.showSol; renderSlideshowUI(); };
  window.openRevSheetModal = openRevSheetModal;
  window.closeRevSheetModal = closeRevSheetModal;
  window.toggleRevSheetChapter = toggleRevSheetChapter;
  window.revSheetSetTitle = (v) => { revSheetState.title = v; };
  window.revSheetSetOpt = (k, v) => { if (k === 'corr') revSheetState.includeCorrection = !!v; else revSheetState.includeQr = !!v; };
  window.printRevisionSheetPdf = printRevisionSheetPdf;

  // Auto-inject discrete DYS 🔊 audio button on exercise statements
  function startDysObserver() {
    injectDysAudioButtons();
    if (typeof MutationObserver !== 'undefined' && document.body) {
      const obs = new MutationObserver(() => scheduleDysAudioScan());
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startDysObserver);
  else startDysObserver();
})();
