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

    // 1. Boîte à Outils du Contrôle (Règles, Méthode, Exemple modèle & Pièges à éviter)
    const essHtml = chList.map(ch => {
      const mm = getMindMapFor(ch.id);
      const rules = (mm && Array.isArray(mm.rules) && mm.rules.length) ? mm.rules : [ch.description || ch.title];
      const methods = (mm && Array.isArray(mm.method) && mm.method.length) ? mm.method : [];
      const examples = (mm && Array.isArray(mm.example) && mm.example.length) ? mm.example : [];
      const traps = (mm && Array.isArray(mm.traps) && mm.traps.length) ? mm.traps : [];
      return `
        <div class="box-course">
          <div class="box-ch-title">📘 ${esc(ch.tag)} — ${esc(ch.title)}</div>
          <div class="course-cols">
            <div>
              <div class="mini-sub">📌 Règles d’or</div>
              <ul>${rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
              ${methods.length ? `<div class="mini-sub" style="margin-top:5px;">🪜 Réflexes méthode</div><ul>${methods.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
            </div>
            <div>
              ${examples.length ? `<div class="mini-sub">✨ Exemple modèle</div><div class="ex-model-box">${examples.map(e => `<div>${esc(e)}</div>`).join('')}</div>` : ''}
              ${traps.length ? `<div class="trap-box"><div class="trap-title">⚠️ Pièges classiques à éviter</div><ul>${traps.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
            </div>
          </div>
        </div>`;
    }).join('');

    // 2. 3 Exercices gradués avec contexte motivant, coup de pouce et auto-évaluation
    const pool = [];
    chList.forEach(ch => {
      (ch.sheets || []).forEach(sh => {
        (sh.exercises || []).forEach(ex => {
          pool.push({ chTitle: ch.title, ex });
        });
      });
    });

    const tierMeta = [
      { tier: '🥉 Palier 1 — Échauffement (Socle)', pitch: 'Mets la machine en route et sécurise les points faciles du contrôle !', cls: 'tier-1' },
      { tier: '🥈 Palier 2 — En route vers la réussite (Attendu 4e)', pitch: 'Le cœur du sujet : applique la méthode étape par étape sans sauter de ligne.', cls: 'tier-2' },
      { tier: '🥇 Palier 3 — Défi Boss (Expert)', pitch: 'Le niveau 18–20/20 : montre que tu maîtrises le chapitre à fond !', cls: 'tier-3' }
    ];

    const picked = [];
    if (pool.length >= 3) {
      picked.push({ ...tierMeta[0], ...pool[0] });
      picked.push({ ...tierMeta[1], ...pool[Math.floor(pool.length / 2)] });
      picked.push({ ...tierMeta[2], ...pool[pool.length - 1] });
    } else {
      pool.forEach((p, i) => picked.push({ ...(tierMeta[i] || tierMeta[0]), ...p }));
    }

    let qrSvg = '';
    if (revSheetState.includeQr && typeof window.generateQrSvg === 'function') {
      let url = 'eleves.html';
      try { url = new URL('eleves.html', window.location.href).href; } catch (e) {}
      qrSvg = window.generateQrSvg(url, 84);
    }

    const exHtml = picked.map(p => `
      <div class="ex-box ${p.cls}">
        <div class="ex-head">
          <div>
            <strong>${esc(p.tier)}</strong>
            <span class="ex-ch-tag">${esc(p.chTitle)}${p.ex.title ? ' • ' + esc(p.ex.title) : ''}</span>
          </div>
          <div class="ex-self-eval">☐ Réussi seul(e) &nbsp; ☐ Avec indice &nbsp; ☐ À revoir</div>
        </div>
        <div class="ex-pitch">💬 ${esc(p.pitch)}</div>
        <div class="ex-body">${p.ex.statement || ''}</div>
        ${p.ex.hint ? `<div class="ex-hint">💡 <strong>Coup de pouce du prof :</strong> ${p.ex.hint}</div>` : ''}
      </div>`).join('');

    const corrHtml = picked.map(p => {
      const items = Array.isArray(p.ex.items)
        ? p.ex.items.map(it => `<div class="corr-row">${it.badge ? `<span class="corr-badge">${esc(it.badge)}</span> ` : ''}${it.html || it.answer || ''}</div>`).join('')
        : (p.ex.solutionHtml || p.ex.correction || '<em>Corrigé à vérifier avec le cahier de cours.</em>');
      return `<div class="ex-box"><div class="ex-head"><strong>✅ Corrigé — ${esc(p.tier)}</strong> <span class="ex-ch-tag">${esc(p.chTitle)}</span></div>${items}</div>`;
    }).join('');

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(revSheetState.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 12px 16px; font-size: 10pt; line-height: 1.38; background: #ffffff; }
        .no-print {
          display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;
          background: #f1f5f9; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 8px 12px;
          margin-bottom: 12px; position: sticky; top: 6px; z-index: 50;
        }
        .no-print-grp { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .tb-btn {
          padding: 7px 13px; font-weight: 800; border: 1.5px solid #cbd5e1; border-radius: 8px;
          cursor: pointer; font-size: 9.2pt; font-family: inherit; background: #ffffff; color: #0f172a;
        }
        .tb-btn:hover { background: #e2e8f0; }
        .tb-btn.is-active { background: #f59e0b; color: #0f172a; border-color: #d97706; }
        .tb-btn.is-primary { background: #2563eb; color: #ffffff; border-color: #1d4ed8; }
        .tb-btn.is-primary:hover { background: #1d4ed8; }
        body.is-editing #editableSheet { outline: 2px dashed #f59e0b; outline-offset: 4px; border-radius: 8px; }
        body.is-editing #editableSheet [contenteditable="true"]:focus { outline: none; }
        .edit-banner { display: none; font-size: 8.5pt; font-weight: 800; color: #92400e; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 7px; padding: 4px 10px; }
        body.is-editing .edit-banner { display: inline-block; }
        @media print {
          body { padding: 10mm !important; }
          .no-print { display: none !important; }
          body.is-editing #editableSheet { outline: none !important; }
        }

        /* Bandeau motivant Mission Contrôle */
        .hero-banner {
          display: flex; justify-content: space-between; align-items: center; gap: 12px;
          background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #ffffff;
          border-radius: 12px; padding: 11px 14px; margin-bottom: 8px;
        }
        .hero-badge { display: inline-block; background: #f59e0b; color: #0f172a; font-weight: 900; font-size: 8pt; padding: 2px 9px; border-radius: 999px; letter-spacing: 0.4px; margin-bottom: 3px; }
        .sheet-title { font-size: 14pt; font-weight: 900; color: #ffffff; margin: 0; }
        .sheet-sub { font-size: 8.8pt; color: #cbd5e1; margin-top: 2px; }
        .qr-card { background: #ffffff; color: #0f172a; border-radius: 9px; padding: 5px 7px; text-align: center; font-size: 7pt; font-weight: 900; flex-shrink: 0; }

        /* Barre identité & objectif */
        .meta-strip {
          display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
          background: #f1f5f9; border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 6px 11px;
          font-size: 9pt; font-weight: 800; color: #1e293b; margin-bottom: 8px;
        }
        .mot-quote {
          background: #eef2ff; border-left: 4px solid #4f46e5; border-radius: 0 8px 8px 0;
          padding: 6px 10px; font-size: 8.8pt; color: #1e1b4b; font-weight: 700; margin-bottom: 9px;
        }

        .sec-lbl {
          font-size: 10pt; font-weight: 900; text-transform: uppercase; color: #1e3a8a;
          margin: 9px 0 6px 0; border-left: 4px solid #4f46e5; padding-left: 8px; letter-spacing: 0.3px;
        }

        /* Boîte à outils cours */
        .box-course { background: #f8fafc; border: 1.3px solid #cbd5e1; border-radius: 9px; padding: 8px 10px; margin-bottom: 7px; page-break-inside: avoid; }
        .box-ch-title { font-weight: 900; font-size: 9.8pt; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 6px; }
        .course-cols { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 10px; }
        .mini-sub { font-size: 8.2pt; font-weight: 900; text-transform: uppercase; color: #334155; margin-bottom: 3px; }
        .box-course ul { margin: 0; padding-left: 15px; font-size: 8.8pt; }
        .box-course li { margin-bottom: 2px; }
        .ex-model-box { background: #ecfdf5; border: 1px solid #86efac; border-radius: 6px; padding: 5px 8px; font-size: 8.6pt; font-weight: 700; color: #14532d; margin-bottom: 5px; }
        .trap-box { background: #fef2f2; border: 1px solid #fca5a5; border-radius: 6px; padding: 5px 8px; color: #991b1b; }
        .trap-title { font-size: 8pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px; }
        .trap-box ul { font-size: 8.4pt; font-weight: 700; }

        /* Exercices 3 paliers */
        .ex-box { border: 1.4px solid #cbd5e1; border-radius: 9px; padding: 8px 11px; margin-bottom: 8px; page-break-inside: avoid; background: #ffffff; }
        .ex-box.tier-1 { border-left: 5px solid #16a34a; }
        .ex-box.tier-2 { border-left: 5px solid #2563eb; }
        .ex-box.tier-3 { border-left: 5px solid #d97706; }
        .ex-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 5px; font-size: 9.5pt; }
        .ex-ch-tag { font-size: 8.2pt; color: #475569; font-weight: 700; margin-left: 4px; }
        .ex-self-eval { font-size: 7.8pt; font-weight: 800; color: #475569; }
        .ex-pitch { font-size: 8.4pt; font-style: italic; color: #3730a3; font-weight: 700; margin-bottom: 5px; }
        .ex-body p { margin: 4px 0; }
        .ex-hint { margin-top: 6px; background: #fffbeb; border: 1px dashed #f59e0b; border-radius: 6px; padding: 5px 8px; font-size: 8.4pt; color: #78350f; }

        /* Check-list finale */
        .checklist-box {
          background: #f0fdf4; border: 1.4px solid #86efac; border-radius: 9px; padding: 8px 11px;
          margin-top: 8px; page-break-inside: avoid;
        }
        .checklist-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 12px; font-size: 8.6pt; font-weight: 800; color: #14532d; margin-top: 4px; }

        /* TABLEAUX & FORMATAGE MATHÉMATIQUE (compacts, centrés & lignes nettes à l'impression !) */
        table, .math-table, .prop-table, .data-table, .flash-mini-table {
          width: auto !important; max-width: 100%; border-collapse: collapse !important;
          margin: 8px auto; font-size: 9.2pt; background: #ffffff;
        }
        table th, table td, .math-table th, .math-table td, .flash-mini-table td {
          border: 1.5px solid #334155 !important; padding: 5px 14px; min-width: 58px;
          text-align: center; vertical-align: middle;
        }
        table th, .math-table th { background: #e2e8f0 !important; font-weight: 900; color: #0f172a; }
        .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 3px; line-height: 1.1; font-weight: 700; }
        .frac .num { border-bottom: 1.6px solid #0f172a; padding: 0 3px; }
        .frac .den { padding: 0 3px; }
        .x-var { font-style: italic; font-weight: 800; font-family: Georgia, serif; }
        svg { max-width: 100%; height: auto; }

        .corr-row { margin: 4px 0; font-size: 9.2pt; }
        .corr-badge { display: inline-block; background: #16a34a; color: #ffffff; font-weight: 900; border-radius: 5px; padding: 1px 6px; font-size: 8pt; margin-right: 4px; }
        .page-break { page-break-before: always; }
      </style></head><body>
      <div class="no-print">
        <div class="no-print-grp">
          <button type="button" id="btnToggleEdit" class="tb-btn" onclick="toggleManualEdit()">✏️ Modifier le texte</button>
          <button type="button" class="tb-btn" onclick="resetSheetContent()" title="Annuler toutes mes modifications manuelles">↺ Réinitialiser</button>
          <span class="edit-banner">✏️ Mode édition actif : clique sur n’importe quel texte pour le modifier</span>
        </div>
        <div class="no-print-grp">
          <button type="button" class="tb-btn is-primary" onclick="printCleanSheet()">🖨️ Imprimer / Enregistrer en PDF</button>
        </div>
      </div>

      <div id="editableSheet">
      <div class="hero-banner">
        <div>
          <span class="hero-badge">🎯 MISSION CONTRÔLE RÉUSSI • 4e</span>
          <h1 class="sheet-title">${esc(revSheetState.title)}</h1>
          <div class="sheet-sub">Collège Paul Hermann • Chapitres au programme : ${chList.map(c => esc(c.title)).join(' • ')}</div>
        </div>
        ${qrSvg ? `<div class="qr-card">${qrSvg}<div>📱 S’entraîner en ligne</div></div>` : ''}
      </div>

      <div class="meta-strip">
        <span>👤 Prénom &amp; Nom : ___________________________</span>
        <span>🏫 Classe : 4<sup>e</sup> ___</span>
        <span>🎯 Mon objectif : _____ / 20</span>
      </div>

      <div class="mot-quote">
        🚀 <strong>Pourquoi ce contrôle est à ta portée :</strong> pas besoin de tout deviner ! Relis les règles d’or, repère les pièges classiques, puis entraîne-toi sur les 3 paliers ci-dessous. Chaque palier validé te rapproche de ton objectif !
      </div>

      <div class="sec-lbl">1. Ma Boîte à Outils (L’essentiel + Pièges à éviter)</div>
      ${essHtml}

      <div class="sec-lbl">2. Mon Parcours d’Entraînement en 3 Paliers</div>
      ${exHtml}

      <div class="checklist-box">
        <div style="font-size:9pt; font-weight:900; color:#15803d;">✅ MA CHECK-LIST VEILLE DE CONTRÔLE (À cocher avant le jour J)</div>
        <div class="checklist-grid">
          <div>☐ J’ai relu les règles d’or et les pièges à éviter.</div>
          <div>☐ J’ai refait les 3 paliers sur brouillon sans aide.</div>
          <div>☐ J’ai fait 10 min d’exerciseur via le QR Code.</div>
          <div>☐ Ma trousse est prête (calculatrice, règle, équerre).</div>
        </div>
      </div>

      ${revSheetState.includeCorrection ? `
        <div class="page-break">
          <div class="sec-lbl">✅ Corrigé détaillé (Pour t’auto-corriger en autonomie)</div>
          ${corrHtml}
        </div>` : ''}
      </div>
      <script>
        var _origSheetHtml = document.getElementById('editableSheet').innerHTML;
        function toggleManualEdit() {
          var box = document.getElementById('editableSheet');
          var btn = document.getElementById('btnToggleEdit');
          var on = box.getAttribute('contenteditable') !== 'true';
          box.setAttribute('contenteditable', on ? 'true' : 'false');
          document.body.classList.toggle('is-editing', on);
          btn.classList.toggle('is-active', on);
          btn.textContent = on ? '✅ Terminer l’édition' : '✏️ Modifier le texte';
          if (on) box.focus();
        }
        function resetSheetContent() {
          if (confirm('Annuler toutes tes modifications manuelles et revenir à la fiche générée ?')) {
            document.getElementById('editableSheet').innerHTML = _origSheetHtml;
          }
        }
        function printCleanSheet() {
          var box = document.getElementById('editableSheet');
          var wasEditing = box.getAttribute('contenteditable') === 'true';
          if (wasEditing) toggleManualEdit();
          window.print();
        }
      <\/script>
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
