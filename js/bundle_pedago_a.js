/* ==================== js/bundle_pedago_a.js (v209 — 5 modules regroupés) ==================== */

/* --- BEGIN js/v150_modules.js --- */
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
})();;
/* --- END js/v150_modules.js --- */

/* --- BEGIN js/v154_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v154 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. ✏️ Édition manuelle universelle sur tous les PDF imprimables (TBI)
 *   2. 📅 Frise « Suivi de Progression Annuelle » par classe (TBI)
 *   3. 🎤 Rituel « Oral Maths 2 min » (20 cartes + chrono + grille 4 critères)
 *   4. 📝 Mode « DS Blanc Express » (/20 • 15 min • PH-DSB • Portail Élèves)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  /* ========================================================================
   * 1. ✏️ ÉDITION MANUELLE UNIVERSELLE SUR TOUS LES PDF IMPRIMABLES (TBI)
   * ======================================================================== */
  function installUniversalPdfEditToolbar() {
    // Actif uniquement sur l'espace enseignant (index.html)
    if (!document.getElementById('hubView') || window.__phPdfEditInstalled) return;
    window.__phPdfEditInstalled = true;
    const origOpen = window.open;

    window.open = function (url, target, features) {
      const win = origOpen.apply(window, arguments);
      // Uniquement pour les fenêtres vierges d'aperçu PDF / impression
      if (!win || (url && String(url).trim() !== '' && String(url).trim() !== 'about:blank')) {
        return win;
      }
      try {
        const openedAt = Date.now();
        const origPrint = win.print ? win.print.bind(win) : null;
        let allowPrint = false;

        // Empêche le dialogue d'impression automatique (setTimeout 350ms) afin de laisser éditer
        if (origPrint) {
          win.print = function () {
            if (allowPrint || (Date.now() - openedAt > 1800)) {
              return origPrint();
            }
          };
        }

        const origClose = win.document.close.bind(win.document);
        win.document.close = function () {
          const res = origClose();
          try {
            const doc = win.document;
            if (!doc || !doc.body || doc.getElementById('btnToggleEdit') || doc.getElementById('phUnivEditBar')) {
              return res;
            }
            // Nettoyer toute marge @page existante pour supprimer définitivement "about:blank" à l'impression
            try {
              doc.querySelectorAll('style').forEach(sEl => {
                if (sEl.textContent && sEl.textContent.indexOf('@page') !== -1) {
                  sEl.textContent = sEl.textContent.replace(/@page\s*\{[^}]*\}/gi, (blk) =>
                    blk.replace(/margin\s*:[^;\}]+;?/gi, '')
                  );
                }
              });
            } catch (e) {}

            // Injecter les styles de la barre d'édition + @page { margin: 0; } VALIDE (sans !important)
            const st = doc.createElement('style');
            st.textContent = [
              '@page{margin:0;}',
              '.ph-univ-bar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;background:#f1f5f9;border:1.5px solid #cbd5e1;border-radius:10px;padding:8px 12px;margin:0 0 12px 0;position:sticky;top:6px;z-index:9999;font-family:"Segoe UI",Arial,sans-serif;}',
              '.ph-univ-grp{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
              '.ph-univ-btn{padding:6px 12px;font-weight:800;border:1.5px solid #cbd5e1;border-radius:8px;cursor:pointer;font-size:9.2pt;font-family:inherit;background:#ffffff;color:#0f172a;}',
              '.ph-univ-btn:hover{background:#e2e8f0;}',
              '.ph-univ-btn.is-on{background:#f59e0b;color:#0f172a;border-color:#d97706;}',
              '.ph-univ-btn.is-pri{background:#2563eb;color:#ffffff;border-color:#1d4ed8;}',
              '.ph-univ-btn.is-pri:hover{background:#1d4ed8;}',
              '.ph-univ-hint{display:none;font-size:8.4pt;font-weight:800;color:#92400e;background:#fef3c7;border:1px solid #f59e0b;border-radius:7px;padding:3px 9px;}',
              'body.ph-editing .ph-univ-hint{display:inline-block;}',
              'body.ph-editing #phUnivEditable{outline:2px dashed #f59e0b;outline-offset:4px;border-radius:8px;}',
              '@media print{html,body{margin:0!important;padding:10mm 11mm!important;}.ph-univ-bar{display:none!important;}body.ph-editing #phUnivEditable{outline:none!important;}}'
            ].join('');
            if (doc.head) doc.head.appendChild(st);

            // Encapsuler le contenu existant du body dans #phUnivEditable
            const wrap = doc.createElement('div');
            wrap.id = 'phUnivEditable';
            while (doc.body.firstChild) {
              wrap.appendChild(doc.body.firstChild);
            }
            const origHtml = wrap.innerHTML;

            const bar = doc.createElement('div');
            bar.id = 'phUnivEditBar';
            bar.className = 'ph-univ-bar no-print';
            bar.innerHTML =
              '<div class="ph-univ-grp">' +
                '<button type="button" id="phBtnEdit" class="ph-univ-btn">✏️ Modifier le texte</button>' +
                '<button type="button" id="phBtnReset" class="ph-univ-btn" title="Annuler toutes mes retouches">↺ Réinitialiser</button>' +
                '<span class="ph-univ-hint">✏️ Clique sur n’importe quel texte pour le modifier avant impression</span>' +
              '</div>' +
              '<div class="ph-univ-grp">' +
                '<button type="button" id="phBtnCritCheck" class="ph-univ-btn" title="Ajouter un encadré Relecture Critique (Ordre de grandeur & Unité) en bas de fiche">🔍 + Relecture Critique</button>' +
                '<button type="button" id="phBtnCopyDocs" class="ph-univ-btn" title="Copier la fiche mise en forme pour la coller dans Google Docs ou Word">📋 Copier pour Docs / Word</button>' +
                '<button type="button" id="phBtnPrint" class="ph-univ-btn is-pri">🖨️ Imprimer / Enregistrer en PDF</button>' +
              '</div>';

            doc.body.appendChild(bar);
            doc.body.appendChild(wrap);

            const btnEdit = doc.getElementById('phBtnEdit');
            const btnReset = doc.getElementById('phBtnReset');
            const btnCritCheck = doc.getElementById('phBtnCritCheck');
            const btnCopyDocs = doc.getElementById('phBtnCopyDocs');
            const btnPrint = doc.getElementById('phBtnPrint');

            const setEditing = (on) => {
              wrap.setAttribute('contenteditable', on ? 'true' : 'false');
              doc.body.classList.toggle('ph-editing', on);
              btnEdit.classList.toggle('is-on', on);
              btnEdit.textContent = on ? '✅ Terminer l’édition' : '✏️ Modifier le texte';
              if (on) wrap.focus();
            };

            btnEdit.addEventListener('click', () => setEditing(wrap.getAttribute('contenteditable') !== 'true'));
            btnReset.addEventListener('click', () => {
              if (win.confirm('Annuler toutes tes modifications manuelles et revenir au document généré ?')) {
                wrap.innerHTML = origHtml;
              }
            });
            if (btnCritCheck) {
              btnCritCheck.addEventListener('click', () => {
                const existing = doc.getElementById('phCritCheckBox');
                if (existing) {
                  existing.remove();
                  btnCritCheck.classList.remove('is-on');
                  return;
                }
                const box = doc.createElement('div');
                box.id = 'phCritCheckBox';
                box.style.cssText = 'margin-top:12px; padding:8px 12px; border:1.6px solid #0284c7; background:#f0f9ff; border-radius:9px; font-size:8.8pt; color:#0c4a6e; page-break-inside:avoid;';
                box.innerHTML = '<strong>🔍 Relecture critique (avant de rendre ma copie) :</strong> &nbsp; ☐ Mon résultat est-il plausible par rapport à l’ordre de grandeur ? &nbsp; ☐ Ai-je vérifié le signe (+ / −) ? &nbsp; ☐ Ai-je écrit l’unité et une phrase réponse ?';
                wrap.appendChild(box);
                btnCritCheck.classList.add('is-on');
              });
            }
            if (btnCopyDocs) {
              btnCopyDocs.addEventListener('click', () => {
                if (wrap.getAttribute('contenteditable') === 'true') setEditing(false);
                try {
                  const range = doc.createRange();
                  range.selectNodeContents(wrap);
                  const sel = win.getSelection();
                  sel.removeAllRanges();
                  sel.addRange(range);
                  doc.execCommand('copy');
                  sel.removeAllRanges();
                  btnCopyDocs.textContent = '✅ Copié ! Colle dans Docs / Word';
                  setTimeout(() => { btnCopyDocs.textContent = '📋 Copier pour Docs / Word'; }, 2400);
                } catch (err) {
                  btnCopyDocs.textContent = '⚠️ Utilise Ctrl+A puis Ctrl+C';
                  setTimeout(() => { btnCopyDocs.textContent = '📋 Copier pour Docs / Word'; }, 2400);
                }
              });
            }
            btnPrint.addEventListener('click', () => {
              if (wrap.getAttribute('contenteditable') === 'true') setEditing(false);
              allowPrint = true;
              if (origPrint) origPrint();
            });
          } catch (e) {}
          return res;
        };
      } catch (e) {}
      return win;
    };
  }

  /* ========================================================================
   * 2. 📅 FRISE « SUIVI DE PROGRESSION ANNUELLE » PAR CLASSE (TBI)
   * ======================================================================== */
  const PROG_KEY = 'ph_maths4e_prog_timeline_v1';
  const PROG_STATES = [
    { key: 'todo',   icon: '⬜', label: 'À faire',   bg: '#f1f5f9', bd: '#cbd5e1', col: '#475569' },
    { key: 'wip',    icon: '🟡', label: 'En cours',  bg: '#fef3c7', bd: '#f59e0b', col: '#92400e' },
    { key: 'done',   icon: '🟢', label: 'Traité',    bg: '#dcfce7', bd: '#22c55e', col: '#166534' },
    { key: 'eval',   icon: '✅', label: 'Évalué',    bg: '#dbeafe', bd: '#2563eb', col: '#1e3a8a' }
  ];

  function loadProgData() {
    try { return JSON.parse(localStorage.getItem(PROG_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveProgData(data) {
    try { localStorage.setItem(PROG_KEY, JSON.stringify(data)); } catch (e) {}
  }
  function getClassesList() {
    if (typeof appState !== 'undefined' && appState && appState.classes) {
      return Object.entries(appState.classes).map(([id, obj]) => ({ id, name: obj.name || id }));
    }
    return [{ id: '4eA', name: '4e A' }, { id: '4eB', name: '4e B' }, { id: '4eC', name: '4e C' }];
  }

  function openAnnualProgModal() {
    renderAnnualProgModal();
    const m = document.getElementById('annualProgModal');
    if (m) m.classList.add('open');
  }
  function closeAnnualProgModal() {
    const m = document.getElementById('annualProgModal');
    if (m) m.classList.remove('open');
  }

  function cycleProgStatus(clsId, chId) {
    const data = loadProgData();
    if (!data[clsId]) data[clsId] = {};
    const cur = data[clsId][chId] || 'todo';
    const idx = PROG_STATES.findIndex(s => s.key === cur);
    const next = PROG_STATES[(idx + 1) % PROG_STATES.length].key;
    data[clsId][chId] = next;
    saveProgData(data);
    renderAnnualProgModal();
  }

  function renderAnnualProgModal() {
    const body = document.getElementById('annualProgModalBody');
    if (!body) return;
    const classes = getClassesList();
    const chapters = getChapters();
    const data = loadProgData();

    const summaryHtml = classes.map(cls => {
      const map = data[cls.id] || {};
      const doneCnt = chapters.filter(c => map[c.id] === 'done' || map[c.id] === 'eval').length;
      const evalCnt = chapters.filter(c => map[c.id] === 'eval').length;
      const pct = chapters.length ? Math.round((doneCnt / chapters.length) * 100) : 0;
      return `
        <div style="background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:5px;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-weight:900; font-size:0.86rem;">
            <span>🏫 ${esc(cls.name)}</span>
            <span style="color:#2563eb;">${doneCnt}/${chapters.length} (${pct}%)</span>
          </div>
          <div style="height:8px; background:rgba(148,163,184,0.25); border-radius:999px; overflow:hidden;">
            <div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#22c55e,#2563eb); border-radius:999px;"></div>
          </div>
          <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">✅ ${evalCnt} chapitre(s) évalué(s)</div>
        </div>`;
    }).join('');

    const rowsHtml = chapters.map(ch => `
      <tr>
        <td style="text-align:left; font-weight:800; padding:7px 9px; border-bottom:1px solid var(--border-color);">
          <span style="font-size:0.74rem; color:var(--text-muted);">${esc(ch.tag)}</span><br>${esc(ch.title)}
        </td>
        ${classes.map(cls => {
          const stKey = (data[cls.id] && data[cls.id][ch.id]) || 'todo';
          const st = PROG_STATES.find(s => s.key === stKey) || PROG_STATES[0];
          return `
            <td style="text-align:center; padding:5px; border-bottom:1px solid var(--border-color);">
              <button type="button" onclick="cycleProgStatus('${esc(cls.id)}','${esc(ch.id)}')" title="Cliquer pour changer l’état (À faire → En cours → Traité → Évalué)" style="background:${st.bg}; color:${st.col}; border:1.5px solid ${st.bd}; border-radius:8px; padding:5px 9px; font-weight:800; font-size:0.76rem; cursor:pointer; font-family:inherit; min-width:92px;">
                ${st.icon} ${st.label}
              </button>
            </td>`;
        }).join('')}
      </tr>`).join('');

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:0.8rem; font-weight:700; color:var(--text-secondary);">
        <span>Clique sur une case pour faire tourner l’état : <strong>⬜ À faire → 🟡 En cours → 🟢 Traité → ✅ Évalué</strong> (sauvegarde automatique).</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:8px;">${summaryHtml}</div>
      <div style="overflow:auto; max-height:54vh; border:1.5px solid var(--border-color); border-radius:12px;">
        <table style="width:100%; border-collapse:collapse; font-size:0.84rem;">
          <thead>
            <tr style="background:var(--bg-subtle); position:sticky; top:0; z-index:2;">
              <th style="text-align:left; padding:8px 10px; border-bottom:1.5px solid var(--border-color);">📚 Chapitre (19 thèmes 4e)</th>
              ${classes.map(cls => `<th style="text-align:center; padding:8px 6px; border-bottom:1.5px solid var(--border-color);">${esc(cls.name)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
  }

  /* ========================================================================
   * 3. 🎤 RITUEL « ORAL MATHS 2 MIN » AU TBI (20 CARTES + CHRONO + 4 CRITÈRES)
   * ======================================================================== */
  const ORAL_CARDS_4E = [
    { theme: 'Pythagore', prompt: 'Explique à l’oral comment savoir si on doit faire une ADDITION ou une SOUSTRACTION dans le théorème de Pythagore.', guide: 'Repérer l’hypoténuse (côté opposé à l’angle droit). Si on la cherche → addition des carrés. Si on cherche un côté de l’angle droit → soustraction.' },
    { theme: 'Pythagore', prompt: 'Un élève affirme : « Dans le triangle ABC avec AB = 3, AC = 4 et BC = 6, le triangle est rectangle. » Justifie à l’oral pourquoi il a tort.', guide: 'Plus grand côté : BC² = 36. Somme des 2 autres : AB² + AC² = 9 + 16 = 25. Comme 36 ≠ 25, d’après la contraposée de Pythagore, ABC n’est pas rectangle.' },
    { theme: 'Relatifs', prompt: 'Explique à un camarade absent la différence entre (−4)² et −4². Donne le résultat de chaque calcul.', guide: 'Avec parenthèses : (−4)² = (−4)×(−4) = +16. Sans parenthèses : le carré ne porte que sur 4 → −(4×4) = −16.' },
    { theme: 'Relatifs', prompt: 'Comment connaître le signe d’un produit de 7 nombres relatifs dont 4 sont négatifs, sans faire le calcul ?', guide: 'On compte les facteurs négatifs : 4 est un nombre PAIR, donc le produit est POSITIF.' },
    { theme: 'Fractions', prompt: 'Explique pourquoi 1/2 + 1/3 ne peut JAMAIS être égal à 2/5. Quelle est la bonne méthode ?', guide: '2/5 = 0,4 est plus petit que 1/2 = 0,5 ! Il faut mettre au même dénominateur (6) : 3/6 + 2/6 = 5/6.' },
    { theme: 'Fractions', prompt: 'Explique la différence entre « l’opposé » et « l’inverse » de 3/4. Quand utilise-t-on l’inverse ?', guide: 'Opposé : −3/4 (somme = 0). Inverse : 4/3 (produit = 1). On utilise l’inverse pour DIVISER par une fraction.' },
    { theme: 'Calcul littéral', prompt: 'Explique à l’oral pourquoi 3x + 5x = 8x mais 3x × 5x = 15x².', guide: 'En addition, on regroupe des termes de même famille (des x restent des x). En multiplication, on multiplie 3×5 = 15 ET x×x = x².' },
    { theme: 'Calcul littéral', prompt: 'Comment prouver que le programme « Choisir un nombre, ajouter 3, multiplier par 2, enlever 6 » donne toujours le double du nombre de départ ?', guide: 'On appelle x le nombre de départ : 2(x + 3) − 6 = 2x + 6 − 6 = 2x. C’est vrai pour TOUT nombre x !' },
    { theme: 'Équations', prompt: 'Décris étape par étape, avec le vocabulaire précis, comment résoudre l’équation 3x − 7 = 14.', guide: 'On ajoute 7 aux deux membres : 3x = 21. Puis on divise les deux membres par 3 : x = 7. Vérification : 3×7 − 7 = 14.' },
    { theme: 'Puissances', prompt: 'Un camarade dit : « 10⁻³ est un nombre négatif, c’est −1000 ». Corrige-le à l’oral avec un argument clair.', guide: 'Un exposant négatif indique un INVERSE, pas un signe moins ! 10⁻³ = 1/1000 = 0,001 (nombre positif très petit).' },
    { theme: 'Puissances', prompt: 'Explique les deux conditions pour qu’un nombre soit écrit en notation scientifique. Donne un exemple.', guide: 'Forme a × 10ⁿ où 1 ≤ a < 10 (un seul chiffre non nul avant la virgule) et n entier relatif. Ex : 4,5 × 10⁴.' },
    { theme: 'Proportionnalité', prompt: 'Un article augmente de 20 % puis baisse de 20 %. Revient-il à son prix initial ? Justifie à l’oral.', guide: 'Non ! La baisse de 20 % s’applique sur le prix AUGMENTÉ (plus grand). Coef global : 1,2 × 0,8 = 0,96 → baisse finale de 4 %.' },
    { theme: 'Proportionnalité', prompt: 'Comment reconnaître sur un graphique si deux grandeurs sont proportionnelles ?', guide: 'Les points doivent être ALIGNÉS sur une droite qui passe par l’ORIGINE du repère (0 ; 0).' },
    { theme: 'Thalès', prompt: 'Cite les conditions indispensables avant d’avoir le droit d’écrire l’égalité des quotients de Thalès.', guide: 'Deux droites sécantes en un point (alignement des points) et surtout DEUX DROITES PARALLÈLES.' },
    { theme: 'Cosinus', prompt: 'Dans un triangle rectangle, pourquoi le cosinus d’un angle aigu est-il toujours compris entre 0 et 1 ?', guide: 'cos(angle) = Adjacent ÷ Hypoténuse. Or l’hypoténuse est le plus grand côté, donc Adjacent < Hypoténuse → quotient < 1.' },
    { theme: 'Statistiques', prompt: 'Explique la différence entre la MOYENNE et la MÉDIANE d’une série de notes. Laquelle est sensible aux valeurs extrêmes ?', guide: 'Moyenne = somme ÷ effectif (sensible à un 0 ou un 20 isolé). Médiane = valeur qui partage la série ORDONNÉE en deux groupes égaux.' },
    { theme: 'Probabilités', prompt: 'On lance un dé équilibré 5 fois et on obtient cinq « 6 ». A-t-on plus, moins, ou autant de chances d’obtenir « 6 » au 6e lancer ?', guide: 'Autant (1/6) ! Le dé n’a pas de mémoire : les lancers sont indépendants.' },
    { theme: 'Grandeurs', prompt: 'Explique pourquoi 1 h 15 min ne vaut PAS 1,15 h mais 1,25 h.', guide: '1 heure = 60 minutes (pas 100 !). 15 min = 15/60 = 1/4 h = 0,25 h, donc 1,25 h.' },
    { theme: 'Volumes', prompt: 'Compare la formule du volume d’un cylindre et celle d’un cône de même base et même hauteur.', guide: 'Le cône a un volume exactement 3 fois plus petit : V_cône = (π × r² × h) ÷ 3.' },
    { theme: 'Scratch', prompt: 'Explique ce que fait la boucle « répéter 4 fois : avancer de 80 pas, tourner de 90° » et comment la modifier pour tracer un triangle équilatéral.', guide: 'Elle trace un carré de côté 80. Pour un triangle équilatéral : répéter 3 fois, tourner de 120° (angle extérieur = 180° − 60°).' }
  ];

  const oralState = {
    idx: 0,
    secsLeft: 120,
    running: false,
    timerId: null,
    showGuide: false,
    criteria: [false, false, false, false]
  };
  const ORAL_CRITERIA_LABELS = [
    '🗣️ Vocabulaire mathématique',
    '🧠 Raisonnement logique',
    '🎯 Clarté & voix audible',
    '✅ Réponse mathématique exacte'
  ];

  function stopOralTimer() {
    if (oralState.timerId) { clearInterval(oralState.timerId); oralState.timerId = null; }
    oralState.running = false;
  }

  function openOralRitualModal() {
    stopOralTimer();
    oralState.secsLeft = 120;
    oralState.showGuide = false;
    oralState.criteria = [false, false, false, false];
    renderOralRitualModal();
    const m = document.getElementById('oralRitualModal');
    if (m) m.classList.add('open');
  }

  function closeOralRitualModal() {
    stopOralTimer();
    const m = document.getElementById('oralRitualModal');
    if (m) m.classList.remove('open');
  }

  function toggleOralTimer() {
    if (oralState.running) {
      stopOralTimer();
    } else {
      if (oralState.secsLeft <= 0) oralState.secsLeft = 120;
      oralState.running = true;
      oralState.timerId = setInterval(() => {
        oralState.secsLeft--;
        if (oralState.secsLeft <= 0) {
          oralState.secsLeft = 0;
          stopOralTimer();
          if (typeof window.playPickerTone === 'function') window.playPickerTone(660, 0.35, 0.5);
        }
        renderOralRitualModal();
      }, 1000);
    }
    renderOralRitualModal();
  }

  function renderOralRitualModal() {
    const body = document.getElementById('oralRitualModalBody');
    if (!body) return;
    const card = ORAL_CARDS_4E[oralState.idx] || ORAL_CARDS_4E[0];
    const mm = String(Math.floor(oralState.secsLeft / 60)).padStart(2, '0');
    const ss = String(oralState.secsLeft % 60).padStart(2, '0');
    const critCount = oralState.criteria.filter(Boolean).length;

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:12px; padding:9px 12px;">
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px;" onclick="oralNav(-1)">◀</button>
          <span style="font-size:0.84rem; font-weight:900;">Carte ${oralState.idx + 1} / ${ORAL_CARDS_4E.length}</span>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px;" onclick="oralNav(1)">▶</button>
          <button type="button" class="btn btn-primary" style="padding:5px 12px;" onclick="oralRandom()">🎲 Tirer une carte</button>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span style="font-family:monospace; font-size:1.35rem; font-weight:900; padding:3px 12px; border-radius:9px; background:${oralState.secsLeft <= 15 ? '#fee2e2' : '#0f172a'}; color:${oralState.secsLeft <= 15 ? '#dc2626' : '#f8fafc'};">⏱️ ${mm}:${ss}</span>
          <button type="button" class="btn ${oralState.running ? 'btn-danger' : 'btn-success'}" style="padding:5px 12px;" onclick="toggleOralTimer()">${oralState.running ? '⏸️ Pause' : '▶️ Lancer 2 min'}</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px;" onclick="oralResetTimer()">↺</button>
        </div>
      </div>

      <div style="background:linear-gradient(135deg,#0f172a,#312e81); color:#ffffff; border-radius:18px; padding:24px 26px; text-align:center; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:0.84rem; font-weight:900; color:#fde047; text-transform:uppercase; letter-spacing:0.6px;">
          🎤 ORAL MATHS 2 MIN • ${esc(card.theme)}
        </div>
        <div style="font-size:clamp(1.25rem, 2.5vw, 1.7rem); font-weight:900; line-height:1.42;">${esc(card.prompt)}</div>
      </div>

      <div style="background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:14px; padding:12px 14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <strong style="font-size:0.88rem;">📋 Grille flash d’observation orale (${critCount} / 4 critères validés)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="oralToggleGuide()">${oralState.showGuide ? '🙈 Masquer attendus' : '💡 Éléments attendus (prof)'}</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:8px;">
          ${ORAL_CRITERIA_LABELS.map((lbl, i) => `
            <button type="button" onclick="oralToggleCrit(${i})" style="text-align:left; padding:9px 11px; border-radius:10px; border:2px solid ${oralState.criteria[i] ? '#16a34a' : 'var(--border-color)'}; background:${oralState.criteria[i] ? '#dcfce7' : 'var(--bg-card)'}; color:${oralState.criteria[i] ? '#14532d' : 'var(--text-main)'}; font-weight:800; font-size:0.84rem; cursor:pointer; font-family:inherit;">
              ${oralState.criteria[i] ? '✅' : '⬜'} ${lbl}
            </button>`).join('')}
        </div>
        ${oralState.showGuide ? `<div style="margin-top:10px; background:#f0fdf4; border:1.5px solid #16a34a; border-radius:10px; padding:10px 12px; color:#14532d; font-size:0.9rem; font-weight:700;">💡 <strong>Attendus clés :</strong> ${esc(card.guide)}</div>` : ''}
      </div>`;
  }

  /* ========================================================================
   * 4. 📝 MODE « DS BLANC EXPRESS » SUR LE PORTAIL ÉLÈVES (10 Q • 15 MIN • /20)
   * ======================================================================== */
  const dsbState = {
    phase: 'setup', // setup | run | done
    selectedIds: [],
    questions: [],
    answers: [],
    secsLeft: 900,
    timerId: null,
    score10: 0,
    valCode: ''
  };

  function stopDsbTimer() {
    if (dsbState.timerId) { clearInterval(dsbState.timerId); dsbState.timerId = null; }
  }

  function normMathAns(raw) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(raw || '');
    return (tmp.textContent || tmp.innerText || '')
      .toLowerCase()
      .replace(/,/g, '.')
      .replace(/−/g, '-')
      .replace(/×/g, '*')
      .replace(/²/g, '^2')
      .replace(/\s+/g, '')
      .replace(/^(x=|y=|réponse:|reponse:)/, '')
      .trim();
  }

  function isDsbAnswerMatch(userRaw, expectedRaw) {
    const u = normMathAns(userRaw);
    const e = normMathAns(expectedRaw);
    if (!u || !e) return false;
    if (u === e) return true;
    // Comparaison numérique tolérante (ex: 12.5 vs 12.50 ou unités)
    const uNum = parseFloat(u.replace(/[^0-9.\-]/g, ''));
    const eNum = parseFloat(e.replace(/[^0-9.\-]/g, ''));
    if (!isNaN(uNum) && !isNaN(eNum) && Math.abs(uNum - eNum) < 0.011 && /^[0-9.\-+a-z%°€²³\/]+$/.test(u)) {
      return true;
    }
    return false;
  }

  function dsbToggleChapter(chId) {
    const idx = dsbState.selectedIds.indexOf(chId);
    if (idx !== -1) {
      if (dsbState.selectedIds.length > 1) dsbState.selectedIds.splice(idx, 1);
    } else {
      if (dsbState.selectedIds.length >= 3) dsbState.selectedIds.shift();
      dsbState.selectedIds.push(chId);
    }
    renderDsbUI();
  }

  function startDsbExam() {
    const chapters = getChapters();
    if (!dsbState.selectedIds.length && chapters.length) dsbState.selectedIds = [chapters[0].id];
    const chList = chapters.filter(c => dsbState.selectedIds.includes(c.id));
    if (!chList.length) return;

    const gens = [];
    chList.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) {
        ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, chId: ch.id, fn }));
      }
    });

    const qs = [];
    let guard = 0;
    while (qs.length < 10 && guard < 80) {
      guard++;
      if (gens.length) {
        const pick = gens[(qs.length + guard - 1) % gens.length];
        try {
          const item = pick.fn();
          if (item && item.question && item.answer) {
            qs.push({
              chTitle: pick.chTitle,
              chId: pick.chId,
              cat: item.category || pick.chTitle,
              question: item.question,
              answer: String(item.answer),
              detail: item.detail || ''
            });
          }
        } catch (e) {}
      } else {
        break;
      }
    }

    // Repli éventuel sur FLASHCARDS_4E si un chapitre n'a pas de générateur
    if (qs.length < 10 && typeof FLASHCARDS_4E !== 'undefined' && Array.isArray(FLASHCARDS_4E)) {
      const fcPool = FLASHCARDS_4E.filter(c => dsbState.selectedIds.includes(c.ch));
      fcPool.forEach(c => {
        if (qs.length < 10) qs.push({ chTitle: c.ch, chId: c.ch, cat: 'Cours 4e', question: c.q, answer: c.a, detail: '' });
      });
    }

    dsbState.questions = qs.slice(0, 10);
    dsbState.answers = dsbState.questions.map(() => '');
    dsbState.secsLeft = 900; // 15 min
    dsbState.score10 = 0;
    dsbState.valCode = '';
    dsbState.phase = 'run';

    stopDsbTimer();
    dsbState.timerId = setInterval(() => {
      dsbState.secsLeft--;
      const elT = document.getElementById('dsbTimerBadge');
      if (elT) {
        const mm = String(Math.floor(Math.max(0, dsbState.secsLeft) / 60)).padStart(2, '0');
        const ss = String(Math.max(0, dsbState.secsLeft) % 60).padStart(2, '0');
        elT.textContent = `⏱️ ${mm}:${ss}`;
      }
      if (dsbState.secsLeft <= 0) finishDsbExam();
    }, 1000);

    renderDsbUI();
  }

  function finishDsbExam() {
    stopDsbTimer();
    let ok = 0;
    dsbState.questions.forEach((q, i) => {
      const match = isDsbAnswerMatch(dsbState.answers[i], q.answer);
      q.ok = match;
      if (match) ok++;
      else if (typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `dsb_${q.chId}_${i}_${Date.now() % 1000}`,
          source: `📝 DS Blanc (${q.chTitle})`,
          title: q.cat,
          question: q.question,
          answer: q.answer,
          detail: q.detail || ''
        });
      }
    });
    dsbState.score10 = ok;
    dsbState.phase = 'done';
    const pct = Math.round((ok / Math.max(1, dsbState.questions.length)) * 100);
    if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_ds_blanc_4e', ok * 6 + 15, pct);
    if (typeof window.buildAutoValidationCode === 'function') dsbState.valCode = window.buildAutoValidationCode(ok, dsbState.questions.length, 'DSB');
    if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
    renderDsbUI();
  }

  function copyDsbCode() {
    if (!dsbState.valCode) return;
    const note20 = dsbState.score10 * 2;
    const txt = `📝 DS Blanc Express 4e : ${note20}/20 (${dsbState.score10}/${dsbState.questions.length}) — Code : ${dsbState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyDsbCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderDsbUI() {
    const box = document.getElementById('stuDsbWrap');
    if (!box) return;
    const chapters = getChapters();
    if (!dsbState.selectedIds.length && chapters.length) dsbState.selectedIds = [chapters[0].id];

    if (dsbState.phase === 'setup') {
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:1.05rem;">📝 Mode « DS Blanc Express » (10 questions • 15 min • Note /20)</strong>
          <span class="flash-cat-pill">Code Pronote PH-DSB</span>
        </div>
        <div style="font-size:0.86rem; color:#475569; font-weight:700;">
          Coche les <strong>1 à 3 chapitres</strong> de ton prochain contrôle, puis lance ton sujet blanc en conditions réelles !
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:6px; max-height:230px; overflow-y:auto; padding:4px;">
          ${chapters.map(ch => {
            const on = dsbState.selectedIds.includes(ch.id);
            return `<button type="button" onclick="dsbToggleChapter('${ch.id}')" style="text-align:left; padding:7px 10px; border-radius:9px; border:1.5px solid ${on ? '#4f46e5' : '#cbd5e1'}; background:${on ? '#eef2ff' : '#ffffff'}; color:${on ? '#1e1b4b' : '#334155'}; font-weight:800; font-size:0.8rem; cursor:pointer; font-family:inherit;">${on ? '✅' : '⬜'} ${esc(ch.tag)} — ${esc(ch.title)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:10px 20px; font-size:0.95rem;" onclick="startDsbExam()">🚀 Démarrer le DS Blanc (${dsbState.selectedIds.length} ch.)</button>
        </div>`;
      return;
    }

    if (dsbState.phase === 'run') {
      const mm = String(Math.floor(Math.max(0, dsbState.secsLeft) / 60)).padStart(2, '0');
      const ss = String(Math.max(0, dsbState.secsLeft) % 60).padStart(2, '0');
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#0f172a; color:#ffffff; border-radius:12px; padding:10px 14px;">
          <strong>📝 DS Blanc en cours — 10 questions (2 pts chacune)</strong>
          <div style="display:flex; align-items:center; gap:10px;">
            <span id="dsbTimerBadge" style="font-family:monospace; font-size:1.1rem; font-weight:900; color:#fde047;">⏱️ ${mm}:${ss}</span>
            <button type="button" class="btn btn-success" style="padding:6px 14px;" onclick="finishDsbExam()">✅ Rendre ma copie</button>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${dsbState.questions.map((q, i) => `
            <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:11px 14px; display:flex; flex-direction:column; gap:7px;">
              <div style="font-size:0.76rem; font-weight:900; color:#4f46e5;">Question ${i + 1} / ${dsbState.questions.length} • ${esc(q.cat)} (2 pts)</div>
              <div style="font-size:0.98rem; font-weight:800; color:#0f172a;">${q.question}</div>
              <input type="text" class="auto-input" style="max-width:340px;" placeholder="Ta réponse..." value="${esc(dsbState.answers[i] || '')}" oninput="dsbSetAns(${i}, this.value)">
            </div>`).join('')}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn-secondary" onclick="dsbResetSetup()">← Changer de chapitres</button>
          <button type="button" class="btn btn-success" style="padding:10px 22px; font-size:0.96rem;" onclick="finishDsbExam()">✅ Rendre ma copie et voir ma note /20</button>
        </div>`;
      return;
    }

    // phase === 'done'
    const note20 = dsbState.score10 * 2;
    const badgeColor = note20 >= 16 ? '#15803d' : (note20 >= 10 ? '#2563eb' : '#dc2626');
    box.innerHTML = `
      <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:18px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:9px;">
        <div style="font-size:2.2rem;">📝🏆</div>
        <div style="font-size:1.45rem; font-weight:900; color:${badgeColor};">Note du DS Blanc : ${note20} / 20</div>
        <div style="font-size:0.86rem; color:#334155; font-weight:700;">${dsbState.score10} bonne(s) réponse(s) sur ${dsbState.questions.length} • Toutes tes erreurs ont été ajoutées à ton <strong>Carnet d’erreurs</strong>.</div>
        ${dsbState.valCode ? `
          <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(dsbState.valCode)}</div>
          <button type="button" class="btn btn-secondary" id="btnCopyDsbCode" onclick="copyDsbCode()">📋 Copier mon code (Pronote)</button>` : ''}
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
          <button type="button" class="btn btn-primary" onclick="startDsbExam()">🔄 Refaire un nouveau sujet</button>
          <button type="button" class="btn btn-secondary" onclick="dsbResetSetup()">📚 Choisir d’autres chapitres</button>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:7px;">
        ${dsbState.questions.map((q, i) => `
          <div style="background:${q.ok ? '#f0fdf4' : '#fef2f2'}; border:1.5px solid ${q.ok ? '#16a34a' : '#dc2626'}; border-radius:11px; padding:9px 12px; font-size:0.86rem;">
            <div style="font-weight:900; color:${q.ok ? '#14532d' : '#991b1b'};">${q.ok ? '✅' : '❌'} Q${i + 1} (${esc(q.cat)}) : ${q.question}</div>
            <div style="margin-top:3px;">Ta réponse : <strong>${esc(dsbState.answers[i] || '(vide)')}</strong> • Attendu : <strong>${q.answer}</strong></div>
            ${q.detail ? `<div style="font-size:0.8rem; color:#475569; margin-top:2px;">💡 ${q.detail}</div>` : ''}
            ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(q.question, q.answer, q.detail, q.cat || '', { compact: true }) : ''}
          </div>`).join('')}
      </div>`;
  }

  // Expose minimal clean API on window
  window.openAnnualProgModal = openAnnualProgModal;
  window.closeAnnualProgModal = closeAnnualProgModal;
  window.cycleProgStatus = cycleProgStatus;

  window.openOralRitualModal = openOralRitualModal;
  window.closeOralRitualModal = closeOralRitualModal;
  window.toggleOralTimer = toggleOralTimer;
  window.oralResetTimer = () => { stopOralTimer(); oralState.secsLeft = 120; renderOralRitualModal(); };
  window.oralNav = (d) => { stopOralTimer(); oralState.idx = (oralState.idx + d + ORAL_CARDS_4E.length) % ORAL_CARDS_4E.length; oralState.secsLeft = 120; oralState.showGuide = false; oralState.criteria = [false,false,false,false]; renderOralRitualModal(); };
  window.oralRandom = () => { stopOralTimer(); oralState.idx = Math.floor(Math.random() * ORAL_CARDS_4E.length); oralState.secsLeft = 120; oralState.showGuide = false; oralState.criteria = [false,false,false,false]; renderOralRitualModal(); };
  window.oralToggleGuide = () => { oralState.showGuide = !oralState.showGuide; renderOralRitualModal(); };
  window.oralToggleCrit = (i) => { oralState.criteria[i] = !oralState.criteria[i]; renderOralRitualModal(); };

  window.renderDsbUI = renderDsbUI;
  window.dsbToggleChapter = dsbToggleChapter;
  window.startDsbExam = startDsbExam;
  window.finishDsbExam = finishDsbExam;
  window.copyDsbCode = copyDsbCode;
  window.dsbSetAns = (i, v) => { dsbState.answers[i] = v; };
  window.dsbResetSetup = () => { stopDsbTimer(); dsbState.phase = 'setup'; renderDsbUI(); };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installUniversalPdfEditToolbar);
  } else {
    installUniversalPdfEditToolbar();
  }
})();;
/* --- END js/v154_modules.js --- */

/* --- BEGIN js/v155_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v155 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. ⚡ Défi « Vrai ou Faux Éclair » (30 affirmations • Combo • PH-VFX)
 *   2. 🎯 Coach « Ma Séance de Rattrapage » (3 priorités + 5 min — Élèves)
 *   3. 🧮 Générateur « Fiche Calcul Mental Chrono » (PDF A4 — 2 fiches/page)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ========================================================================
   * 1. ⚡ DÉFI « VRAI OU FAUX ÉCLAIR » (30 AFFIRMATIONS 4e + COMBO + PH-VFX)
   * ======================================================================== */
  const fmtMath = (s) => {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    let out = esc(s);
    // Fractions composées entre parenthèses ex: (1+1)/(2+3) ou (2 + 3 + 5)/7
    out = out.replace(/\(([^()]+)\)\/\(([^()]+)\)/g, (_, a, b) => mkF(a, b));
    out = out.replace(/\(([^()]+)\)\/(\d+)/g, (_, a, b) => mkF(a, b));
    // Rapports géométriques de Thalès (AM/AB, AN/AC, MN/BC, etc.)
    out = out.replace(/\b([A-Z]{2})\/([A-Z]{2})\b/g, (_, a, b) => mkF(a, b));
    // Fractions numériques collées (1/2, 5/6, 10/7, 1/100...) sans toucher aux scores '16 / 20' ni 'km/h'
    out = out.replace(/(?<![\w/])(\d+)\/(\d+)(?![\w/])/g, (_, a, b) => mkF(a, b));
    return out;
  };

  const VFX_BANK_4E = [
    { cat: '± Relatifs', stmt: '(−5)² est égal à −25.', ans: false,
      trap: 'Confondre (−5)² avec −5² (oublier que le carré porte aussi sur le signe « − »).',
      rule: '(−5)² = (−5) × (−5) = +25 (alors que −5² = −(5 × 5) = −25).',
      svg: 'sq_neg', exp: 'Faux ! Les parenthèses incluent le signe « − » : (−5) × (−5) = +25.' },
    { cat: '± Relatifs', stmt: '−4² est égal à −16.', ans: true,
      trap: 'Croire que le carré annule toujours le signe « − » devant.',
      rule: 'Sans parenthèses, le carré ne s’applique qu’au 4 : −(4 × 4) = −16.',
      svg: 'sq_neg', exp: 'Vrai ! Sans parenthèses, le carré ne porte que sur le 4 : −(4 × 4) = −16.' },
    { cat: '± Relatifs', stmt: 'Le produit de 5 nombres négatifs est toujours négatif.', ans: true,
      trap: 'Se dire que « moins par moins fait plus » même avec un nombre impair de signes.',
      rule: '(−) × (−) = (+), (−) × (−) = (+), il reste un 5e (−) → résultat NÉGATIF !',
      svg: 'sign5', exp: 'Vrai ! 5 est un nombre impair de facteurs négatifs → résultat négatif.' },
    { cat: '± Relatifs', stmt: 'Soustraire −7 revient à ajouter 7.', ans: true,
      trap: 'Laisser le signe moins et faire une soustraction classique.',
      rule: 'a − (−7) = a + 7 : soustraire un nombre, c’est ajouter son opposé.',
      exp: 'Vrai ! a − (−7) = a + 7.' },
    { cat: '± Relatifs', stmt: '−3 + 4 × (−2) est égal à −2.', ans: false,
      trap: 'Calculer de gauche à droite : (−3 + 4) × (−2) = 1 × (−2) = −2.',
      rule: 'Multiplication prioritaire : 4 × (−2) = −8, puis −3 + (−8) = −11.',
      exp: 'Faux ! Multiplication prioritaire : 4 × (−2) = −8, puis −3 + (−8) = −11.' },
    { cat: '🍰 Fractions', stmt: '1/2 + 1/3 est égal à 2/5.', ans: false,
      trap: 'Additionner les numérateurs et les dénominateurs : (1+1)/(2+3) = 2/5.',
      rule: 'Mettre au même dénominateur (6) : 1/2 + 1/3 = 3/6 + 2/6 = 5/6.',
      svg: 'frac_add', exp: 'Faux ! On n’additionne jamais les dénominateurs : 3/6 + 2/6 = 5/6.' },
    { cat: '🍰 Fractions', stmt: 'Diviser par 2/3 revient à multiplier par 3/2.', ans: true,
      trap: 'Diviser directement numérateur par numérateur ou oublier d’inverser.',
      rule: '÷ 2/3  ⟺  × 3/2 (on multiplie par l’inverse de la 2e fraction).',
      exp: 'Vrai ! Diviser par une fraction = multiplier par son inverse.' },
    { cat: '🍰 Fractions', stmt: 'L’inverse de 4 est −4.', ans: false,
      trap: 'Confondre OPPOSÉ (somme = 0) et INVERSE (produit = 1).',
      rule: '−4 est l’opposé de 4 (4 + (−4) = 0). L’inverse de 4 est 1/4 = 0,25 (4 × 1/4 = 1).',
      exp: 'Faux ! −4 est l’OPPOSÉ de 4. L’inverse de 4 est 1/4 (0,25).' },
    { cat: '🍰 Fractions', stmt: '2/3 × 3/2 est égal à 1.', ans: true,
      trap: 'Hésiter à simplifier le produit de deux fractions inverses.',
      rule: '2/3 × 3/2 = 6/6 = 1. Un nombre × son inverse vaut toujours 1.',
      exp: 'Vrai ! Le produit d’un nombre par son inverse vaut toujours 1.' },
    { cat: '📐 Pythagore', stmt: 'Dans un triangle rectangle, l’hypoténuse est toujours le côté le plus long.', ans: true,
      trap: 'Choisir un côté de l’angle droit comme hypoténuse.',
      rule: 'L’hypoténuse est face à l’angle droit : c’est toujours le plus grand côté.',
      svg: 'pyth345', exp: 'Vrai ! Elle est située en face de l’angle droit.' },
    { cat: '📐 Pythagore', stmt: 'Si BC² = 49, alors BC = 24,5.', ans: false,
      trap: 'Diviser 49 par 2 au lieu de prendre la racine carrée !',
      rule: 'BC² = 49 → BC = √49 = 7 (car 7 × 7 = 49).',
      exp: 'Faux ! On prend la racine carrée √49 = 7 (et non ÷ 2 !).' },
    { cat: '📐 Pythagore', stmt: 'Un triangle de côtés 3 cm, 4 cm et 5 cm est rectangle.', ans: true,
      trap: 'Tester seulement 3 + 4 > 5 sans comparer les carrés.',
      rule: '5² = 25 et 3² + 4² = 9 + 16 = 25 → égalité vérifiée (réciproque de Pythagore) !',
      svg: 'pyth345', exp: 'Vrai ! 3² + 4² = 9 + 16 = 25 = 5² (réciproque de Pythagore).' },
    { cat: '🔤 Littéral', stmt: '3x + 5x est égal à 8x².', ans: false,
      trap: 'Additionner aussi les puissances de x en faisant une addition.',
      rule: '3x + 5x = 8x (comme 3 mangues + 5 mangues = 8 mangues).',
      exp: 'Faux ! 3x + 5x = 8x (la puissance ne change pas en addition).' },
    { cat: '🔤 Littéral', stmt: '3x × 5x est égal à 15x².', ans: true,
      trap: 'Oublier que x × x = x² et écrire 15x.',
      rule: '3 × 5 = 15 et x × x = x², donc 3x × 5x = 15x².',
      exp: 'Vrai ! 3 × 5 = 15 et x × x = x², donc 15x².' },
    { cat: '🔤 Littéral', stmt: '3(x + 4) est égal à 3x + 4.', ans: false,
      trap: 'Distribuer le 3 uniquement sur x et oublier le +4 !',
      rule: '3(x + 4) = 3 × x + 3 × 4 = 3x + 12.',
      svg: 'distrib', exp: 'Faux ! On distribue sur les deux termes : 3 × x + 3 × 4 = 3x + 12.' },
    { cat: '🔤 Littéral', stmt: '−2(x − 5) est égal à −2x + 10.', ans: true,
      trap: 'Écrire −2x − 10 en oubliant la règle des signes sur (−2) × (−5).',
      rule: '(−2) × x = −2x et (−2) × (−5) = +10 → −2x + 10.',
      svg: 'distrib', exp: 'Vrai ! (−2) × (−5) = +10.' },
    { cat: '⚖️ Équations', stmt: 'La solution de 4x = 12 est x = 8.', ans: false,
      trap: 'Faire 12 − 4 = 8 alors que 4 et x sont multipliés !',
      rule: '4 × x = 12 → on divise par 4 des deux côtés : x = 12/4 = 3.',
      svg: 'eq_bal', exp: 'Faux ! Entre 4 et x il y a une multiplication → x = 12 ÷ 4 = 3.' },
    { cat: '⚖️ Équations', stmt: 'x = 5 est solution de l’équation 2x − 3 = 7.', ans: true,
      trap: 'Ne pas remplacer x par 5 pour tester l’égalité.',
      rule: 'Membre gauche : 2 × 5 − 3 = 10 − 3 = 7 = membre droit ✅.',
      svg: 'eq_bal', exp: 'Vrai ! 2 × 5 − 3 = 10 − 3 = 7.' },
    { cat: '🔟 Puissances', stmt: '10⁻² est un nombre négatif.', ans: false,
      trap: 'Confondre un exposant négatif avec le signe du nombre.',
      rule: '10⁻² = 1/100 = 0,01 : c’est un nombre POSITIF très petit !',
      exp: 'Faux ! 10⁻² = 1/100 = 0,01 (positif !).' },
    { cat: '🔟 Puissances', stmt: '10³ × 10² est égal à 10⁵.', ans: true,
      trap: 'Multiplier les exposants (3 × 2 = 6) au lieu de les additionner.',
      rule: '10³ × 10² = (10×10×10) × (10×10) = 10³⁺² = 10⁵.',
      exp: 'Vrai ! On additionne les exposants : 3 + 2 = 5.' },
    { cat: '🔟 Puissances', stmt: '45 × 10³ est une écriture scientifique.', ans: false,
      trap: 'Accepter un nombre ≥ 10 devant ×10ⁿ.',
      rule: 'Il faut 1 ≤ a < 10 : 45 × 10³ = 4,5 × 10⁴.',
      exp: 'Faux ! Le nombre devant ×10ⁿ doit être entre 1 et 10 → 4,5 × 10⁴.' },
    { cat: '🏷️ Pourcentages', stmt: 'Augmenter un prix de 10 % puis le baisser de 10 % le ramène au prix initial.', ans: false,
      trap: 'Croire que +10 % et −10 % se compensent exactement.',
      rule: 'Sur 100 € : +10 % → 110 € ; −10 % de 110 € (−11 €) → 99 € (1,10 × 0,90 = 0,99).',
      exp: 'Faux ! 1,10 × 0,90 = 0,99 → le prix a finalement baissé de 1 %.' },
    { cat: '🏷️ Pourcentages', stmt: 'Baisser un prix de 25 % revient à le multiplier par 0,75.', ans: true,
      trap: 'Multiplier par 0,25 (qui donne le montant de la remise, pas le prix final).',
      rule: '100 % − 25 % = 75 % = 75/100 = 0,75.',
      exp: 'Vrai ! 100 % − 25 % = 75 % = 0,75.' },
    { cat: '📊 Proportionnalité', stmt: 'Sur un graphique, une situation de proportionnalité est représentée par une droite passant par l’origine.', ans: true,
      trap: 'Oublier la condition du passage par l’origine (0 ; 0).',
      rule: 'Deux conditions obligatoires : points alignés + passage par (0 ; 0).',
      svg: 'prop_graph', exp: 'Vrai ! Points alignés + passage par (0 ; 0).' },
    { cat: '⏱️ Durées', stmt: '1 h 30 min est égal à 1,3 h.', ans: false,
      trap: 'Mettre simplement une virgule entre les heures et les minutes !',
      rule: '1 h = 60 min → 30 min = 30/60 = 1/2 h = 0,5 h → 1 h 30 min = 1,5 h.',
      svg: 'clock130', exp: 'Faux ! 30 min = 0,5 h (une demi-heure), donc 1,5 h.' },
    { cat: '📐 Cosinus', stmt: 'Le cosinus d’un angle aigu peut être égal à 1,4.', ans: false,
      trap: 'Oublier que l’hypoténuse est toujours le plus grand côté.',
      rule: 'cos(Â) = Adjacent ÷ Hypoténuse : comme Adjacent < Hypoténuse, 0 < cos(Â) < 1.',
      svg: 'cos_tri', exp: 'Faux ! Adjacent < Hypoténuse, donc cos(angle) est toujours compris entre 0 et 1.' },
    { cat: '📈 Statistiques', stmt: 'La médiane d’une série est toujours égale à sa moyenne.', ans: false,
      trap: 'Confondre les deux indicateurs de position.',
      rule: 'Ex. : 2 ; 3 ; 4 ; 5 ; 100 → Médiane = 4 mais Moyenne = 22,8 !',
      exp: 'Faux ! Ce sont deux indicateurs différents (la médiane partage la série ordonnée en deux).' },
    { cat: '🎲 Probabilités', stmt: 'Une probabilité est toujours comprise entre 0 et 1.', ans: true,
      trap: 'Annoncer une probabilité > 1 ou négative.',
      rule: '0 = impossible • 0,5 = 1 chance sur 2 • 1 = certain (toujours 0 ≤ p ≤ 1).',
      svg: 'proba_bar', exp: 'Vrai ! 0 = événement impossible, 1 = événement certain.' },
    { cat: '🧊 Volumes', stmt: 'Le volume d’un cône est 3 fois plus petit que celui du cylindre de même base et même hauteur.', ans: true,
      trap: 'Oublier la division par 3 dans la formule du cône ou de la pyramide.',
      rule: 'V_cône = (π × r² × h) ÷ 3 = 1/3 × V_cylindre.',
      svg: 'cone_cyl', exp: 'Vrai ! V_cône = (π × r² × h) ÷ 3.' },
    { cat: '🐱 Scratch', stmt: 'Pour tracer un triangle équilatéral en Scratch, le lutin doit tourner de 120° à chaque sommet.', ans: true,
      trap: 'Faire tourner le lutin de 60° (l’angle intérieur du triangle).',
      rule: 'Le lutin tourne de l’angle EXTÉRIEUR : 180° − 60° = 120° (3 × 120° = 360°).',
      svg: 'scratch120', exp: 'Vrai ! L’angle extérieur vaut 180° − 60° = 120° (3 × 120° = 360°).' }
  ];

  function renderVfxMiniSvg(kind) {
    if (!kind) return '';
    const box = (inner, w = 230, h = 110) => `<svg viewBox="0 0 ${w} ${h}" style="width:100%; max-width:230px; height:auto; display:block; margin:0 auto; background:#ffffff; border-radius:10px; border:1.5px solid #cbd5e1; padding:4px;">${inner}</svg>`;
    if (kind === 'pyth345') {
      return box(`
        <polygon points="35,92 155,92 35,20" fill="#eef2ff" stroke="#1e293b" stroke-width="2.5"/>
        <rect x="35" y="78" width="14" height="14" fill="none" stroke="#dc2626" stroke-width="2"/>
        <text x="18" y="60" font-size="13" font-weight="900" fill="#1d4ed8">3</text>
        <text x="92" y="106" font-size="13" font-weight="900" fill="#1d4ed8">4</text>
        <text x="108" y="48" font-size="14" font-weight="900" fill="#dc2626">5 (Hyp.)</text>
        <text x="145" y="25" font-size="11" font-weight="900" fill="#15803d">3²+4²=5²</text>`);
    }
    if (kind === 'frac_add') {
      return box(`
        <rect x="12" y="14" width="90" height="26" rx="4" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
        <rect x="12" y="14" width="45" height="26" rx="3" fill="#3b82f6"/>
        <line x1="27" y1="14" x2="27" y2="40" stroke="#fff" stroke-width="1"/><line x1="42" y1="14" x2="42" y2="40" stroke="#fff" stroke-width="1"/>
        <line x1="57" y1="14" x2="57" y2="40" stroke="#94a3b8" stroke-width="1"/><line x1="72" y1="14" x2="72" y2="40" stroke="#94a3b8" stroke-width="1"/><line x1="87" y1="14" x2="87" y2="40" stroke="#94a3b8" stroke-width="1"/>
        <text x="112" y="32" font-size="12" font-weight="900" fill="#1d4ed8">1/2 = 3/6</text>
        <rect x="12" y="48" width="90" height="26" rx="4" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
        <rect x="12" y="48" width="30" height="26" rx="3" fill="#10b981"/>
        <line x1="27" y1="48" x2="27" y2="74" stroke="#fff" stroke-width="1"/><line x1="42" y1="48" x2="42" y2="74" stroke="#94a3b8" stroke-width="1"/>
        <line x1="57" y1="48" x2="57" y2="74" stroke="#94a3b8" stroke-width="1"/><line x1="72" y1="48" x2="72" y2="74" stroke="#94a3b8" stroke-width="1"/><line x1="87" y1="48" x2="87" y2="74" stroke="#94a3b8" stroke-width="1"/>
        <text x="112" y="66" font-size="12" font-weight="900" fill="#047857">1/3 = 2/6</text>
        <text x="115" y="98" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">Total = 5 parts sur 6 !</text>`);
    }
    if (kind === 'distrib') {
      return box(`
        <path d="M 48,46 Q 76,12 106,46" fill="none" stroke="#2563eb" stroke-width="2.5"/>
        <path d="M 48,46 Q 108,2 162,46" fill="none" stroke="#16a34a" stroke-width="2.5"/>
        <text x="40" y="72" font-size="22" font-weight="900" fill="#dc2626">k</text>
        <text x="64" y="72" font-size="22" font-weight="900" fill="#0f172a">( x + a )</text>
        <text x="115" y="100" text-anchor="middle" font-size="13" font-weight="900" fill="#16a34a">= k×x + k×a (les 2 flèches !)</text>`);
    }
    if (kind === 'prop_graph') {
      return box(`
        <line x1="30" y1="92" x2="205" y2="92" stroke="#334155" stroke-width="2"/>
        <line x1="30" y1="92" x2="30" y2="12" stroke="#334155" stroke-width="2"/>
        <line x1="30" y1="92" x2="185" y2="20" stroke="#16a34a" stroke-width="3"/>
        <circle cx="30" cy="92" r="5" fill="#dc2626"/>
        <text x="42" y="104" font-size="11" font-weight="900" fill="#dc2626">Origine (0;0)</text>
        <text x="115" y="34" font-size="11" font-weight="900" fill="#16a34a">Droite ✅</text>`);
    }
    if (kind === 'clock130') {
      return box(`
        <circle cx="58" cy="55" r="38" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
        <path d="M 58,55 L 58,17 A 38,38 0 0,1 58,93 Z" fill="#93c5fd"/>
        <line x1="58" y1="55" x2="58" y2="24" stroke="#0f172a" stroke-width="3"/>
        <line x1="58" y1="55" x2="58" y2="85" stroke="#dc2626" stroke-width="2.5"/>
        <text x="112" y="46" font-size="13" font-weight="900" fill="#1d4ed8">30 min = ½ h</text>
        <text x="112" y="68" font-size="14" font-weight="900" fill="#15803d">= 0,5 h ✅</text>`);
    }
    if (kind === 'cos_tri') {
      return box(`
        <polygon points="28,88 182,88 182,22" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="28" y1="88" x2="182" y2="88" stroke="#2563eb" stroke-width="4"/>
        <line x1="28" y1="88" x2="182" y2="22" stroke="#ea580c" stroke-width="4"/>
        <rect x="170" y="76" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="2"/>
        <text x="105" y="104" text-anchor="middle" font-size="11" font-weight="900" fill="#2563eb">Adjacent &lt; Hypoténuse</text>
        <text x="95" y="45" font-size="11" font-weight="900" fill="#ea580c">Hyp.</text>`);
    }
    if (kind === 'proba_bar') {
      return box(`
        <rect x="22" y="42" width="186" height="16" rx="8" fill="url(#pg1)" stroke="#334155" stroke-width="1.5"/>
        <defs><linearGradient id="pg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ef4444"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#22c55e"/></linearGradient></defs>
        <text x="22" y="34" font-size="12" font-weight="900" fill="#dc2626">0</text>
        <text x="115" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#d97706">0,5</text>
        <text x="202" y="34" text-anchor="end" font-size="12" font-weight="900" fill="#16a34a">1</text>
        <text x="22" y="78" font-size="10" font-weight="800" fill="#64748b">Impossible</text>
        <text x="208" y="78" text-anchor="end" font-size="10" font-weight="800" fill="#15803d">Certain</text>`);
    }
    if (kind === 'cone_cyl') {
      return box(`
        <ellipse cx="62" cy="24" rx="28" ry="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <line x1="34" y1="24" x2="34" y2="84" stroke="#2563eb" stroke-width="2"/>
        <line x1="90" y1="24" x2="90" y2="84" stroke="#2563eb" stroke-width="2"/>
        <ellipse cx="62" cy="84" rx="28" ry="8" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
        <polygon points="62,24 34,84 90,84" fill="rgba(245,158,11,0.45)" stroke="#d97706" stroke-width="2.2"/>
        <text x="112" y="50" font-size="13" font-weight="900" fill="#d97706">Cône = Cylindre</text>
        <text x="148" y="72" text-anchor="middle" font-size="15" font-weight="900" fill="#15803d">÷ 3 ✅</text>`);
    }
    if (kind === 'scratch120') {
      return box(`
        <polygon points="48,92 128,92 88,24" fill="#fef3c7" stroke="#0f172a" stroke-width="2.5"/>
        <line x1="128" y1="92" x2="188" y2="92" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4,3"/>
        <path d="M 152,92 A 24,24 0 0,0 116,71" fill="none" stroke="#dc2626" stroke-width="3"/>
        <text x="155" y="70" font-size="13" font-weight="900" fill="#dc2626">120°</text>
        <text x="98" y="84" font-size="11" font-weight="900" fill="#1d4ed8">60°</text>
        <text x="128" y="24" font-size="11" font-weight="800" fill="#334155">180°−60°=120°</text>`);
    }
    if (kind === 'eq_bal') {
      return box(`
        <rect x="20" y="22" width="74" height="32" rx="8" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
        <text x="57" y="43" text-anchor="middle" font-size="14" font-weight="900" fill="#1e1b4b">4 × x</text>
        <text x="115" y="45" text-anchor="middle" font-size="18" font-weight="900" fill="#16a34a">=</text>
        <rect x="136" y="22" width="74" height="32" rx="8" fill="#ecfdf5" stroke="#16a34a" stroke-width="2"/>
        <text x="173" y="43" text-anchor="middle" font-size="14" font-weight="900" fill="#14532d">12</text>
        <line x1="25" y1="74" x2="205" y2="74" stroke="#334155" stroke-width="4"/>
        <polygon points="104,96 126,96 115,74" fill="#f59e0b"/>
        <text x="115" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#2563eb">Même opération des 2 côtés !</text>`);
    }
    if (kind === 'sq_neg') {
      return box(`
        <rect x="10" y="14" width="100" height="82" rx="9" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
        <text x="60" y="38" text-anchor="middle" font-size="14" font-weight="900" fill="#15803d">(−5)²</text>
        <text x="60" y="59" text-anchor="middle" font-size="11" font-weight="800" fill="#14532d">(−5)×(−5)</text>
        <text x="60" y="82" text-anchor="middle" font-size="15" font-weight="900" fill="#15803d">= +25</text>
        <rect x="120" y="14" width="100" height="82" rx="9" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>
        <text x="170" y="38" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">−5²</text>
        <text x="170" y="59" text-anchor="middle" font-size="11" font-weight="800" fill="#991b1b">−(5 × 5)</text>
        <text x="170" y="82" text-anchor="middle" font-size="15" font-weight="900" fill="#dc2626">= −25</text>`);
    }
    if (kind === 'sign5') {
      return box(`
        <rect x="12" y="18" width="66" height="32" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.8"/>
        <text x="45" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#14532d">(−)×(−)=+</text>
        <rect x="86" y="18" width="66" height="32" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.8"/>
        <text x="119" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#14532d">(−)×(−)=+</text>
        <rect x="160" y="18" width="58" height="32" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="189" y="39" text-anchor="middle" font-size="13" font-weight="900" fill="#991b1b">× (−)</text>
        <text x="115" y="84" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">5 (impair) → Résultat NÉGATIF (−)</text>`);
    }
    return '';
  }

  const vfxState = {
    isStudent: false,
    targetId: 'vfxModalBody',
    seriesCount: 15, // 10 | 15 | 30
    questions: [],
    results: [],     // true | false | null
    idx: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    picked: null,
    done: false,
    valCode: ''
  };

  function setVfxCount(n) {
    vfxState.seriesCount = [10, 15, 30].includes(Number(n)) ? Number(n) : 15;
    startVfxGame(vfxState.isStudent, vfxState.targetId);
  }

  function startVfxGame(isStudent, targetId) {
    vfxState.isStudent = !!isStudent;
    vfxState.targetId = targetId || (isStudent ? 'stuVfxWrap' : 'vfxModalBody');
    const take = Math.min(VFX_BANK_4E.length, vfxState.seriesCount || 15);
    vfxState.questions = shuffle(VFX_BANK_4E).slice(0, take);
    vfxState.results = Array(vfxState.questions.length).fill(null);
    vfxState.idx = 0;
    vfxState.score = 0;
    vfxState.combo = 0;
    vfxState.maxCombo = 0;
    vfxState.picked = null;
    vfxState.done = false;
    vfxState.valCode = '';
    renderVfxUI();
  }

  function openVfxModal() {
    startVfxGame(false, 'vfxModalBody');
    const m = document.getElementById('vfxModal');
    if (m) m.classList.add('open');
  }
  function closeVfxModal() {
    const m = document.getElementById('vfxModal');
    if (m) m.classList.remove('open');
  }

  function answerVfx(choiceBool) {
    if (vfxState.picked !== null || vfxState.done) return;
    const cur = vfxState.questions[vfxState.idx];
    vfxState.picked = choiceBool;
    const isOk = (choiceBool === cur.ans);
    vfxState.results[vfxState.idx] = isOk;
    if (isOk) {
      vfxState.score++;
      vfxState.combo++;
      if (vfxState.combo > vfxState.maxCombo) vfxState.maxCombo = vfxState.combo;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(860, 0.09);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(860, 0.09, 0.45);
    } else {
      vfxState.combo = 0;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(220, 0.13);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(220, 0.13, 0.45);
      if (vfxState.isStudent && typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `vfx_${cur.cat}_${cur.stmt.slice(0, 18)}`,
          source: `⚡ Vrai/Faux (${cur.cat})`,
          title: cur.cat,
          question: `Vrai ou Faux ? ${fmtMath(cur.stmt)}`,
          answer: cur.ans ? 'VRAI' : 'FAUX',
          detail: fmtMath(cur.exp)
        });
      }
    }
    renderVfxUI();
  }

  function nextVfxQ() {
    if (vfxState.idx < vfxState.questions.length - 1) {
      vfxState.idx++;
      vfxState.picked = null;
      renderVfxUI();
    } else {
      vfxState.done = true;
      if (vfxState.isStudent) {
        const pct = Math.round((vfxState.score / vfxState.questions.length) * 100);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_vrai_faux_4e', vfxState.score * 4 + 10, pct);
        if (typeof window.buildAutoValidationCode === 'function') vfxState.valCode = window.buildAutoValidationCode(vfxState.score, vfxState.questions.length, 'VFX');
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
        if (typeof window.renderCoachRattrapage === 'function') window.renderCoachRattrapage();
      }
      renderVfxUI();
    }
  }

  function copyVfxCode() {
    if (!vfxState.valCode) return;
    const txt = `⚡ Vrai ou Faux Éclair 4e : ${vfxState.score}/${vfxState.questions.length} (Max combo ${vfxState.maxCombo}) — Code : ${vfxState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyVfxCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderVfxUI() {
    const box = document.getElementById(vfxState.targetId);
    if (!box) return;
    if (!vfxState.questions.length) { startVfxGame(vfxState.isStudent, vfxState.targetId); return; }

    if (vfxState.done) {
      const pct = Math.round((vfxState.score / vfxState.questions.length) * 100);
      box.innerHTML = `
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.4rem;">⚡🏆</div>
          <div style="font-size:1.3rem; font-weight:900; color:#1e1b4b;">Score Vrai/Faux Éclair : ${vfxState.score} / ${vfxState.questions.length} (${pct} %)</div>
          <div style="font-size:0.9rem; font-weight:800; color:#d97706;">🔥 Meilleur combo : ${vfxState.maxCombo} d’affilée !</div>
          ${vfxState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(vfxState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyVfxCode" onclick="copyVfxCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
            ${[10, 15, 30].map(n => `<button type="button" class="btn ${vfxState.seriesCount === n ? 'btn-primary' : 'btn-secondary'}" onclick="setVfxCount(${n})">🔄 Série de ${n} Q${n === 30 ? ' (Intégrale)' : ''}</button>`).join('')}
          </div>
        </div>`;
      return;
    }

    const cur = vfxState.questions[vfxState.idx];
    const isOk = vfxState.picked !== null && vfxState.picked === cur.ans;
    const svgHtml = renderVfxMiniSvg(cur.svg);

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="flash-cat-pill">⚡ Affirmation ${vfxState.idx + 1} / ${vfxState.questions.length} • ${esc(cur.cat)}</span>
          <div style="display:inline-flex; gap:4px; align-items:center;" title="Choisir le nombre d'affirmations tirées de la banque de 30">
            ${[10, 15, 30].map(n => `<button type="button" class="ritual-chip-btn ${vfxState.seriesCount === n ? 'is-on' : ''}" onclick="setVfxCount(${n})">${n === 30 ? '30 Q (Toutes)' : `${n} Q`}</button>`).join('')}
          </div>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${vfxState.score}</span>
          <span class="flash-cat-pill" style="background:#fef3c7; color:#92400e;">🔥 Combo : ${vfxState.combo}</span>
        </div>
      </div>

      <div style="display:flex; gap:4px; flex-wrap:wrap; align-items:center;">
        ${vfxState.results.map((r, i) => {
          const isCur = i === vfxState.idx;
          const bg = r === true ? '#16a34a' : (r === false ? '#dc2626' : (isCur ? '#4f46e5' : 'var(--border-color,#cbd5e1)'));
          return `<span style="flex:1; min-width:10px; height:8px; border-radius:999px; background:${bg}; opacity:${isCur ? 1 : (r === null ? 0.45 : 0.92)}; transition:all 0.2s;"></span>`;
        }).join('')}
      </div>

      <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:16px; padding:22px 22px; text-align:center;">
        <div style="font-size:0.8rem; font-weight:900; color:#fde047; text-transform:uppercase; margin-bottom:6px;">VRAI OU FAUX ? (Banque de ${VFX_BANK_4E.length} affirmations 4<sup>e</sup>)</div>
        <div style="font-size:clamp(1.18rem, 2.4vw, 1.55rem); font-weight:900; line-height:1.45;">« ${fmtMath(cur.stmt)} »</div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <button type="button" ${vfxState.picked !== null ? 'disabled' : ''} onclick="answerVfx(true)" style="padding:15px; border-radius:14px; border:3px solid ${vfxState.picked === true ? (isOk ? '#16a34a' : '#dc2626') : '#16a34a'}; background:${vfxState.picked !== null && cur.ans === true ? '#16a34a' : '#f0fdf4'}; color:${vfxState.picked !== null && cur.ans === true ? '#ffffff' : '#14532d'}; font-size:1.18rem; font-weight:900; cursor:pointer; font-family:inherit;">✅ VRAI</button>
        <button type="button" ${vfxState.picked !== null ? 'disabled' : ''} onclick="answerVfx(false)" style="padding:15px; border-radius:14px; border:3px solid ${vfxState.picked === false ? (isOk ? '#16a34a' : '#dc2626') : '#dc2626'}; background:${vfxState.picked !== null && cur.ans === false ? '#dc2626' : '#fef2f2'}; color:${vfxState.picked !== null && cur.ans === false ? '#ffffff' : '#991b1b'}; font-size:1.18rem; font-weight:900; cursor:pointer; font-family:inherit;">❌ FAUX</button>
      </div>

      ${vfxState.picked !== null ? `
        <div style="border:2px solid ${isOk ? '#16a34a' : '#dc2626'}; background:${isOk ? '#f0fdf4' : '#fef2f2'}; border-radius:14px; padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="background:${cur.ans ? '#16a34a' : '#dc2626'}; color:#ffffff; padding:4px 12px; border-radius:999px; font-weight:900; font-size:0.86rem;">
                ${cur.ans ? '✅ L’AFFIRMATION EST VRAIE' : '❌ L’AFFIRMATION EST FAUSSE'}
              </span>
              <strong style="font-size:0.96rem; color:${isOk ? '#14532d' : '#991b1b'};">
                ${isOk ? '🎉 Bien vu !' : '💡 Piège démasqué !'}
              </strong>
            </div>
            <button type="button" class="btn btn-primary" onclick="nextVfxQ()">${vfxState.idx < vfxState.questions.length - 1 ? 'Suivante →' : 'Voir le bilan 🏆'}</button>
          </div>

          <div style="display:grid; grid-template-columns:${svgHtml ? '1fr 1fr auto' : '1fr 1fr'}; gap:10px; align-items:stretch;">
            <div style="background:#fee2e2; border:1.5px solid #f87171; border-radius:11px; padding:10px 12px; color:#991b1b;">
              <div style="font-size:0.74rem; font-weight:900; text-transform:uppercase; margin-bottom:4px;">⚠️ Le piège classique</div>
              <div style="font-size:0.88rem; font-weight:800; line-height:1.45;">${fmtMath(cur.trap || cur.exp)}</div>
            </div>
            <div style="background:#dcfce7; border:1.5px solid #4ade80; border-radius:11px; padding:10px 12px; color:#14532d;">
              <div style="font-size:0.74rem; font-weight:900; text-transform:uppercase; margin-bottom:4px;">✅ La règle &amp; le bon calcul</div>
              <div style="font-size:0.88rem; font-weight:800; line-height:1.45;">${fmtMath(cur.rule || cur.exp)}</div>
            </div>
            ${svgHtml ? `<div style="display:flex; align-items:center; justify-content:center;">${svgHtml}</div>` : ''}
          </div>
        </div>` : ''}`;
  }

  /* ========================================================================
   * 2. 🎯 COACH « MA SÉANCE DE RATTRAPAGE » (PORTAIL ÉLÈVES — 3 PRIORITÉS)
   * ======================================================================== */
  const coachState = {
    open: false,
    queue: [],
    idx: 0,
    revealed: false,
    fixed: 0
  };

  function collectStudentPriorities() {
    const items = [];
    // 1. Erreurs enregistrées dans le Carnet d'erreurs
    try {
      const errRaw = localStorage.getItem('ph_maths4e_error_notebook_v1');
      const errList = errRaw ? JSON.parse(errRaw) : [];
      if (Array.isArray(errList)) {
        errList.forEach(e => {
          if (e && e.question) {
            items.push({
              kind: 'error',
              key: e.key,
              tag: e.title || e.source || 'Erreur à corriger',
              q: e.question,
              a: e.answer || '',
              detail: e.detail || ''
            });
          }
        });
      }
    } catch (e) {}

    // 2. Flashcards marquées « 🔴 À revoir » ou « 🟠 Presque »
    try {
      const fcRaw = localStorage.getItem('ph_maths4e_fc_mastery_v1');
      const mastery = fcRaw ? JSON.parse(fcRaw) : {};
      const bank = (typeof FLASHCARDS_4E !== 'undefined' && Array.isArray(FLASHCARDS_4E)) ? FLASHCARDS_4E : [];
      bank.forEach(c => {
        const k = `${c.ch}_${String(c.q || '').slice(0, 26)}`;
        if (mastery[k] === 1 || mastery[k] === 2) {
          items.push({
            kind: 'fc',
            key: k,
            tag: `Flashcard (${c.ch})`,
            q: c.q,
            a: c.a,
            detail: mastery[k] === 1 ? 'Marquée 🔴 À revoir' : 'Marquée 🟠 Presque'
          });
        }
      });
    } catch (e) {}

    return items;
  }

  function renderCoachRattrapage() {
    const host = document.getElementById('studentCoachBar');
    if (!host) return;
    const allPrio = collectStudentPriorities();
    const top3 = allPrio.slice(0, 3);

    if (!allPrio.length) {
      host.innerHTML = `
        <div class="coach-card is-clear">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span style="font-size:1.35rem;">🎯</span>
            <div>
              <strong style="font-size:0.86rem; color:#14532d;">Coach Rattrapage : Zéro erreur en attente !</strong>
              <div style="font-size:0.76rem; color:#166534;">Ton Carnet d’erreurs est vide. Lance un <strong>⚡ Vrai/Faux</strong> ou un <strong>📝 DS Blanc</strong> pour tester tes réflexes !</div>
            </div>
          </div>
          <button type="button" class="btn btn-success" style="padding:6px 13px; font-size:0.8rem;" onclick="launchCoachSession()">🚀 Entretien Express (5 min)</button>
        </div>`;
      return;
    }

    host.innerHTML = `
      <div class="coach-card">
        <div style="display:flex; flex-direction:column; gap:5px; flex:1;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.88rem; color:#9a3412;">🎯 Coach « Ma Séance de Rattrapage » — ${allPrio.length} notion(s) ciblée(s)</strong>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${top3.map((it, i) => `<span style="background:#ffffff; border:1px solid #fdba74; color:#7c2d12; border-radius:999px; padding:2px 9px; font-size:0.74rem; font-weight:800;">${i + 1}. ${esc(it.tag)}</span>`).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-primary" style="padding:8px 15px; font-size:0.82rem; background:#ea580c; border-color:#ea580c;" onclick="launchCoachSession()">🚀 Lancer mon rattrapage (5 min)</button>
      </div>
      ${coachState.open ? renderCoachSessionHtml() : ''}`;
  }

  function launchCoachSession() {
    let items = collectStudentPriorities().slice(0, 6);
    if (!items.length) {
      // Entretien express sur 5 affirmations clés
      items = shuffle(VFX_BANK_4E).slice(0, 5).map((v, i) => ({
        kind: 'vfx', key: `ent_${i}`, tag: v.cat, q: `Vrai ou Faux ? ${v.stmt}`, a: v.ans ? 'VRAI' : 'FAUX', detail: v.exp
      }));
    }
    coachState.queue = items;
    coachState.idx = 0;
    coachState.revealed = false;
    coachState.fixed = 0;
    coachState.open = true;
    renderCoachRattrapage();
  }

  function coachRateCurrent(ok) {
    const cur = coachState.queue[coachState.idx];
    if (ok && cur) {
      coachState.fixed++;
      // Si c'était une flashcard rouge/orange, la passer à maîtrisée
      if (cur.kind === 'fc') {
        try {
          const m = JSON.parse(localStorage.getItem('ph_maths4e_fc_mastery_v1') || '{}') || {};
          m[cur.key] = 3;
          localStorage.setItem('ph_maths4e_fc_mastery_v1', JSON.stringify(m));
        } catch (e) {}
      }
      // Si c'était dans le carnet d'erreurs, retirer l'entrée maîtrisée
      if (cur.kind === 'error') {
        try {
          const list = JSON.parse(localStorage.getItem('ph_maths4e_error_notebook_v1') || '[]') || [];
          const next = list.filter(x => x.key !== cur.key);
          localStorage.setItem('ph_maths4e_error_notebook_v1', JSON.stringify(next));
        } catch (e) {}
      }
    }
    coachState.idx++;
    coachState.revealed = false;
    if (coachState.idx >= coachState.queue.length) {
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_coach_rattrapage', coachState.fixed * 5 + 10, 100);
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
    }
    renderCoachRattrapage();
  }

  function renderCoachSessionHtml() {
    if (coachState.idx >= coachState.queue.length) {
      return `
        <div class="coach-session-box" style="text-align:center;">
          <div style="font-size:1.8rem;">🎉💪</div>
          <div style="font-weight:900; font-size:1.05rem; color:#14532d;">Séance de rattrapage terminée ! ${coachState.fixed} / ${coachState.queue.length} notion(s) consolidée(s) (+XP)</div>
          <button type="button" class="btn btn-secondary" style="margin-top:8px;" onclick="closeCoachSession()">Fermer le Coach</button>
        </div>`;
    }
    const cur = coachState.queue[coachState.idx];
    return `
      <div class="coach-session-box">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
          <span class="flash-cat-pill">🎯 Rattrapage ${coachState.idx + 1} / ${coachState.queue.length} • ${esc(cur.tag)}</span>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="closeCoachSession()">✕ Fermer</button>
        </div>
        <div style="font-size:1rem; font-weight:800; color:#0f172a; margin-bottom:10px;">${cur.q}</div>
        ${!coachState.revealed ? `
          <button type="button" class="btn btn-primary" onclick="coachReveal()">👀 Voir la réponse &amp; l’explication</button>
        ` : `
          <div style="background:#f0fdf4; border:1.5px solid #16a34a; border-radius:10px; padding:10px 12px; margin-bottom:10px;">
            <div style="font-weight:900; color:#14532d;">✅ Réponse : ${cur.a}</div>
            ${cur.detail ? `<div style="font-size:0.84rem; color:#166534; margin-top:4px;">💡 ${cur.detail}</div>` : ''}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-success" onclick="coachRateCurrent(true)">✅ C’est compris ! (Retirer de mes erreurs)</button>
            <button type="button" class="btn btn-danger" onclick="coachRateCurrent(false)">🔁 Encore fragile (Garder à revoir)</button>
          </div>`}
      </div>`;
  }

  /* ========================================================================
   * 3. 🧮 GÉNÉRATEUR « FICHE CALCUL MENTAL CHRONO » (PDF A4 — 2 FICHES/PAGE)
   * ======================================================================== */
  const CM_THEMES = [
    { id: 'relatifs', label: '± Relatifs' },
    { id: 'fractions', label: '🍰 Fractions' },
    { id: 'puissances', label: '🔟 Puissances de 10' },
    { id: 'equations', label: '⚖️ Équations flash' },
    { id: 'pourcent', label: '🏷️ Pourcentages' },
    { id: 'carres', label: '√ Carrés & Racines' }
  ];

  const cmState = {
    themes: ['relatifs', 'carres', 'pourcent'],
    count: 10,
    modeAB: true,
    includeCorr: true
  };

  function genCmItem(themeId) {
    if (themeId === 'relatifs') {
      const t = randInt(1, 3);
      if (t === 1) { const a = randInt(-9, -2), b = randInt(2, 9); return { q: `(${a}) × ${b}`, a: String(a * b) }; }
      if (t === 2) { const a = randInt(-8, -2), b = randInt(-9, -2); return { q: `(${a}) × (${b})`, a: String(a * b) }; }
      const a = randInt(-12, 8), b = randInt(-9, -2); return { q: `${a} − (${b})`, a: String(a - b) };
    }
    if (themeId === 'fractions') {
      const d = pick([3, 4, 5, 6, 7]);
      const a = randInt(1, d - 1), b = randInt(1, d - 1);
      if (Math.random() < 0.5) return { q: `${a}/${d} + ${b}/${d}`, a: `${a + b}/${d}` };
      const c = randInt(1, 5), e = pick([2, 3, 5]);
      return { q: `${a}/${d} × ${c}/${e}`, a: `${a * c}/${d * e}` };
    }
    if (themeId === 'puissances') {
      const a = randInt(-4, 6), b = randInt(-3, 5);
      if (Math.random() < 0.6) return { q: `10^(${a}) × 10^(${b})`, a: `10^(${a + b})` };
      const p = pick([-3, -2, -1, 2, 3]);
      return { q: `Écriture décimale de 10^(${p})`, a: p < 0 ? (0).toFixed(-p).slice(0, -1) + '1' : String(Math.pow(10, p)) };
    }
    if (themeId === 'equations') {
      const x = randInt(2, 12), a = randInt(2, 7);
      if (Math.random() < 0.5) return { q: `${a}x = ${a * x}`, a: `x = ${x}` };
      const b = randInt(1, 10);
      return { q: `${a}x + ${b} = ${a * x + b}`, a: `x = ${x}` };
    }
    if (themeId === 'pourcent') {
      const p = pick([10, 20, 25, 50]);
      const base = pick([20, 40, 60, 80, 120, 200]);
      return { q: `${p} % de ${base} €`, a: `${(base * p) / 100} €` };
    }
    // carres
    if (Math.random() < 0.55) {
      const n = randInt(3, 15);
      return { q: `${n}²`, a: String(n * n) };
    }
    const n = randInt(3, 13);
    return { q: `√${n * n}`, a: String(n) };
  }

  function buildCmList(n) {
    const out = [];
    const th = cmState.themes.length ? cmState.themes : ['relatifs'];
    for (let i = 0; i < n; i++) out.push(genCmItem(th[i % th.length]));
    return out;
  }

  function openCmChronoModal() {
    renderCmChronoModal();
    const m = document.getElementById('cmChronoModal');
    if (m) m.classList.add('open');
  }
  function closeCmChronoModal() {
    const m = document.getElementById('cmChronoModal');
    if (m) m.classList.remove('open');
  }

  function toggleCmTheme(id) {
    const idx = cmState.themes.indexOf(id);
    if (idx !== -1) {
      if (cmState.themes.length > 1) cmState.themes.splice(idx, 1);
    } else {
      if (cmState.themes.length >= 4) cmState.themes.shift();
      cmState.themes.push(id);
    }
    renderCmChronoModal();
  }

  function printCmChronoPdf() {
    const listA = buildCmList(cmState.count);
    const listB = cmState.modeAB ? buildCmList(cmState.count) : listA;

    const halfHtml = (label, list) => `
      <div class="half-sheet">
        <div class="half-hdr">
          <div>
            <strong>🧮 CALCUL MENTAL CHRONO • 4<sup>e</sup> (${label})</strong>
            <div style="font-size:8.2pt; color:#475569;">Collège Paul Hermann • Sans calculatrice</div>
          </div>
          <div class="score-box">⏱️ Temps : ___:___ &nbsp;|&nbsp; 🏆 Score : ___ / ${list.length}</div>
        </div>
        <div class="id-line">Nom &amp; Prénom : _____________________________ &nbsp;&nbsp; Classe : 4<sup>e</sup> ___ &nbsp;&nbsp; Date : ___/___/20__</div>
        <table class="cm-tbl">
          <thead><tr><th style="width:36px;">N°</th><th>Calcul à effectuer</th><th style="width:150px;">Ta réponse</th></tr></thead>
          <tbody>
            ${list.map((it, i) => `<tr><td><strong>${i + 1}</strong></td><td style="text-align:left; font-weight:800;">${esc(it.q)}</td><td></td></tr>`).join('')}
          </tbody>
        </table>
      </div>`;

    const corrHtml = `
      <div class="page-break">
        <h2 style="margin:0 0 10px 0; color:#1e3a8a;">✅ Corrigé Express — Calcul Mental Chrono</h2>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
          <div>
            <h3 style="margin:0 0 6px 0;">Sujet A</h3>
            <ol style="margin:0; padding-left:18px; font-size:9.5pt;">${listA.map(it => `<li>${esc(it.q)} = <strong>${esc(it.a)}</strong></li>`).join('')}</ol>
          </div>
          <div>
            <h3 style="margin:0 0 6px 0;">${cmState.modeAB ? 'Sujet B' : 'Sujet A (copie)'}</h3>
            <ol style="margin:0; padding-left:18px; font-size:9.5pt;">${listB.map(it => `<li>${esc(it.q)} = <strong>${esc(it.a)}</strong></li>`).join('')}</ol>
          </div>
        </div>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Calcul Mental Chrono 4e (2/A4)</title>
      <style>
        @page { size: A4 portrait; margin: 9mm; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.4pt; }
        .half-sheet { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 9px 11px; margin-bottom: 8px; page-break-inside: avoid; }
        .half-hdr { display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 6px; font-size: 10pt; color: #1e3a8a; }
        .score-box { background: #eef2ff; border: 1.2px solid #818cf8; border-radius: 7px; padding: 3px 8px; font-size: 8.5pt; font-weight: 900; color: #1e1b4b; }
        .id-line { font-size: 8.6pt; font-weight: 700; margin-bottom: 6px; color: #334155; }
        .cm-tbl { width: 100%; border-collapse: collapse; font-size: 9.2pt; }
        .cm-tbl th, .cm-tbl td { border: 1.3px solid #334155; padding: 4px 8px; text-align: center; }
        .cm-tbl th { background: #e2e8f0; font-weight: 900; }
        .cut-line { border-top: 1.5px dashed #64748b; text-align: center; font-size: 8pt; color: #64748b; margin: 10px 0; padding-top: 2px; }
        .page-break { page-break-before: always; }
      </style></head><body>
      ${halfHtml('Sujet A', listA)}
      <div class="cut-line">✂️ Découper ici (2 fiches par feuille A4)</div>
      ${halfHtml(cmState.modeAB ? 'Sujet B' : 'Sujet A', listB)}
      ${cmState.includeCorr ? corrHtml : ''}
      </body></html>`;

    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderCmChronoModal() {
    const body = document.getElementById('cmChronoModalBody');
    if (!body) return;
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:11px;">
        <div>
          <div style="font-size:0.84rem; font-weight:900; margin-bottom:6px;">🎯 Choisis 1 à 4 thèmes (${cmState.themes.length}/4) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(175px, 1fr)); gap:7px;">
            ${CM_THEMES.map(t => {
              const on = cmState.themes.includes(t.id);
              return `<button type="button" onclick="toggleCmTheme('${t.id}')" style="text-align:left; padding:8px 10px; border-radius:9px; border:1.5px solid ${on ? '#4f46e5' : 'var(--border-color)'}; background:${on ? '#eef2ff' : 'var(--bg-subtle)'}; color:${on ? '#1e1b4b' : 'var(--text-main)'}; font-weight:800; font-size:0.82rem; cursor:pointer; font-family:inherit;">${on ? '✅' : '⬜'} ${t.label}</button>`;
            }).join('')}
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center; font-size:0.85rem; font-weight:800;">
          <label>Questions :
            <select class="hub-select" onchange="cmSetOpt('count', Number(this.value))">
              <option value="10" ${cmState.count === 10 ? 'selected' : ''}>10 calculs (3–4 min)</option>
              <option value="15" ${cmState.count === 15 ? 'selected' : ''}>15 calculs (5 min)</option>
            </select>
          </label>
          <label style="cursor:pointer;"><input type="checkbox" ${cmState.modeAB ? 'checked' : ''} onchange="cmSetOpt('ab', this.checked)"> 🔀 Sujets A &amp; B différents (anti-triche)</label>
          <label style="cursor:pointer;"><input type="checkbox" ${cmState.includeCorr ? 'checked' : ''} onchange="cmSetOpt('corr', this.checked)"> ✅ Corrigé express (page 2)</label>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printCmChronoPdf()">🖨️ Générer la Fiche 2/A4 (Éditable + PDF)</button>
        </div>
      </div>`;
  }

  // Expose API
  window.openVfxModal = openVfxModal;
  window.closeVfxModal = closeVfxModal;
  window.startVfxGame = startVfxGame;
  window.setVfxCount = setVfxCount;
  window.answerVfx = answerVfx;
  window.nextVfxQ = nextVfxQ;
  window.copyVfxCode = copyVfxCode;

  window.renderCoachRattrapage = renderCoachRattrapage;
  window.launchCoachSession = launchCoachSession;
  window.closeCoachSession = () => { coachState.open = false; renderCoachRattrapage(); };
  window.coachReveal = () => { coachState.revealed = true; renderCoachRattrapage(); };
  window.coachRateCurrent = coachRateCurrent;

  window.openCmChronoModal = openCmChronoModal;
  window.closeCmChronoModal = closeCmChronoModal;
  window.toggleCmTheme = toggleCmTheme;
  window.cmSetOpt = (k, v) => { if (k === 'count') cmState.count = v; else if (k === 'ab') cmState.modeAB = !!v; else cmState.includeCorr = !!v; };
  window.printCmChronoPdf = printCmChronoPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(renderCoachRattrapage, 160));
  } else {
    setTimeout(renderCoachRattrapage, 160);
  }
})();;
/* --- END js/v155_modules.js --- */

/* --- BEGIN js/v156_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v156 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🏆 Coupe des Îlots (TBI — scores persistants par classe + podium)
 *   2. 🧩 Atelier « Tâche Complexe Guidée » (6 missions 4 étapes + PH-TCX)
 *   3. 📊 Radar « Groupes de Besoin » (Analyse lots Pronote → 3 groupes)
 *   4. ✍️ Créateur « Énoncé Express TBI / PDF » (clavier maths + projection)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function getActiveClsId() {
    if (typeof appState !== 'undefined' && appState && appState.activeClassId) return appState.activeClassId;
    return '4eA';
  }
  function getActiveClsName() {
    if (typeof getActiveClass === 'function' && getActiveClass()) return getActiveClass().name || getActiveClsId();
    return getActiveClsId();
  }

  /* ========================================================================
   * 1. 🏆 COUPE DES ÎLOTS (TBI — SCORE PERSISTANT PAR CLASSE + PODIUM)
   * ======================================================================== */
  const CUP_KEY = 'ph_maths4e_cup_islands_v1';
  const TEAM_COLORS = ['#2563eb', '#16a34a', '#ea580c', '#7c3aed', '#db2777', '#0891b2', '#ca8a04', '#dc2626'];

  function loadCupAll() {
    try { return JSON.parse(localStorage.getItem(CUP_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveCupAll(obj) {
    try { localStorage.setItem(CUP_KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function getCupForClass(clsId) {
    const all = loadCupAll();
    if (!all[clsId] || !Array.isArray(all[clsId].teams) || !all[clsId].teams.length) {
      all[clsId] = {
        period: 'Coupe de la Semaine',
        teams: [
          { name: 'Îlot 1', pts: 0 },
          { name: 'Îlot 2', pts: 0 },
          { name: 'Îlot 3', pts: 0 },
          { name: 'Îlot 4', pts: 0 },
          { name: 'Îlot 5', pts: 0 },
          { name: 'Îlot 6', pts: 0 }
        ]
      };
      saveCupAll(all);
    }
    return all[clsId];
  }

  let cupCelebrateFlag = false;

  function openCupIslandsModal() {
    cupCelebrateFlag = false;
    renderCupIslandsModal();
    const m = document.getElementById('cupIslandsModal');
    if (m) m.classList.add('open');
  }
  function closeCupIslandsModal() {
    const m = document.getElementById('cupIslandsModal');
    if (m) m.classList.remove('open');
  }

  function cupAddPoints(teamIdx, delta) {
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    if (!data.teams[teamIdx]) return;
    data.teams[teamIdx].pts = Math.max(0, (Number(data.teams[teamIdx].pts) || 0) + delta);
    all[clsId] = data;
    saveCupAll(all);
    if (delta > 0 && typeof window.playPickerTone === 'function') {
      window.playPickerTone(delta >= 5 ? 880 : 660, 0.1, 0.4);
    }
    renderCupIslandsModal();
  }

  function cupRenameTeam(teamIdx, newName) {
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    if (!data.teams[teamIdx]) return;
    data.teams[teamIdx].name = String(newName || '').trim() || `Îlot ${teamIdx + 1}`;
    all[clsId] = data;
    saveCupAll(all);
  }

  function cupSetPeriod(val) {
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    data.period = String(val || 'Coupe de la Semaine');
    all[clsId] = data;
    saveCupAll(all);
  }

  function cupChangeTeamCount(delta) {
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    if (delta > 0 && data.teams.length < 8) {
      data.teams.push({ name: `Îlot ${data.teams.length + 1}`, pts: 0 });
    } else if (delta < 0 && data.teams.length > 2) {
      data.teams.pop();
    }
    all[clsId] = data;
    saveCupAll(all);
    renderCupIslandsModal();
  }

  function cupResetScores() {
    if (!confirm(`Remettre à zéro tous les scores de la Coupe des Îlots pour ${getActiveClsName()} ?`)) return;
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    data.teams.forEach(t => { t.pts = 0; });
    all[clsId] = data;
    saveCupAll(all);
    cupCelebrateFlag = false;
    renderCupIslandsModal();
  }

  function cupCelebrate() {
    cupCelebrateFlag = true;
    if (typeof window.playPickerTone === 'function') {
      window.playPickerTone(523, 0.12, 0.45);
      setTimeout(() => window.playPickerTone(659, 0.12, 0.45), 130);
      setTimeout(() => window.playPickerTone(784, 0.25, 0.5), 260);
    }
    renderCupIslandsModal();
  }

  function renderCupIslandsModal() {
    const body = document.getElementById('cupIslandsModalBody');
    if (!body) return;
    const clsId = getActiveClsId();
    const clsName = getActiveClsName();
    const data = getCupForClass(clsId);

    const ranked = data.teams.map((t, i) => ({ ...t, origIdx: i, color: TEAM_COLORS[i % TEAM_COLORS.length] }))
      .sort((a, b) => b.pts - a.pts);
    const maxPts = Math.max(10, ranked[0] ? ranked[0].pts : 10);
    const p1 = ranked[0], p2 = ranked[1], p3 = ranked[2];

    const podiumOrder = [
      p2 ? { medal: '🥈', rank: '2e', h: 92, bg: 'linear-gradient(180deg,#94a3b8,#64748b)', team: p2 } : null,
      p1 ? { medal: '🥇', rank: '1er', h: 126, bg: 'linear-gradient(180deg,#f59e0b,#d97706)', team: p1 } : null,
      p3 ? { medal: '🥉', rank: '3e', h: 70, bg: 'linear-gradient(180deg,#b45309,#92400e)', team: p3 } : null
    ].filter(Boolean);

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:12px; padding:8px 12px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="font-weight:900; font-size:0.9rem;">🏫 ${esc(clsName)}</span>
          <input type="text" class="hub-input" style="padding:4px 9px; font-size:0.84rem; width:210px;" value="${esc(data.period)}" oninput="cupSetPeriod(this.value)" title="Période (ex: Semaine 12, Décembre)">
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="cupChangeTeamCount(-1)">− Îlot</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="cupChangeTeamCount(1)">+ Îlot</button>
          <button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.82rem; background:#d97706; border-color:#d97706;" onclick="cupCelebrate()">🎉 Podium</button>
          <button type="button" class="btn btn-danger" style="padding:5px 10px; font-size:0.8rem;" onclick="cupResetScores()">↺ Zéro</button>
        </div>
      </div>

      <div style="background:linear-gradient(135deg,#0f172a,#1e293b); color:#ffffff; border-radius:16px; padding:16px 18px 10px 18px; text-align:center;">
        <div style="font-size:0.82rem; font-weight:900; color:#fde047; text-transform:uppercase; letter-spacing:0.6px; margin-bottom:10px;">
          ${cupCelebrateFlag && p1 && p1.pts > 0 ? `🎊 VICTOIRE DE ${esc(p1.name.toUpperCase())} (${p1.pts} PTS) ! 🎊` : `🏆 PODIUM EN DIRECT — ${esc(data.period)}`}
        </div>
        <div style="display:flex; justify-content:center; align-items:flex-end; gap:14px; min-height:155px;">
          ${podiumOrder.map(s => `
            <div style="display:flex; flex-direction:column; align-items:center; width:150px;">
              <div style="font-size:1.45rem; ${cupCelebrateFlag && s.rank === '1er' ? 'transform:scale(1.25); transition:transform 0.3s;' : ''}">${s.medal}</div>
              <div style="font-weight:900; font-size:0.95rem; margin-bottom:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:145px;">${esc(s.team.name)}</div>
              <div style="width:100%; height:${s.h}px; background:${s.bg}; border-radius:12px 12px 0 0; display:flex; flex-direction:column; justify-content:center; align-items:center; box-shadow:0 8px 20px rgba(0,0,0,0.3);">
                <div style="font-size:1.55rem; font-weight:900; color:#ffffff;">${s.team.pts}</div>
                <div style="font-size:0.72rem; font-weight:800; opacity:0.9;">points</div>
              </div>
            </div>`).join('')}
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:9px;">
        ${data.teams.map((t, i) => {
          const col = TEAM_COLORS[i % TEAM_COLORS.length];
          const pct = Math.min(100, Math.round((t.pts / maxPts) * 100));
          return `
            <div style="background:var(--bg-subtle); border:2px solid ${col}; border-radius:13px; padding:10px 12px; display:flex; flex-direction:column; gap:7px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <input type="text" value="${esc(t.name)}" onchange="cupRenameTeam(${i}, this.value)" style="font-weight:900; font-size:0.94rem; border:1px solid transparent; background:transparent; color:var(--text-main); width:145px; font-family:inherit; padding:2px 4px; border-radius:6px;" title="Clique pour renommer l’îlot">
                <span style="font-size:1.25rem; font-weight:900; color:${col};">${t.pts} pts</span>
              </div>
              <div style="height:7px; background:rgba(148,163,184,0.25); border-radius:999px; overflow:hidden;">
                <div style="height:100%; width:${pct}%; background:${col}; border-radius:999px; transition:width 0.25s;"></div>
              </div>
              <div style="display:flex; gap:5px; justify-content:space-between;">
                <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.8rem;" onclick="cupAddPoints(${i}, -1)">−1</button>
                <button type="button" class="btn btn-success" style="padding:4px 11px; font-size:0.82rem; flex:1;" onclick="cupAddPoints(${i}, 1)">+1</button>
                <button type="button" class="btn btn-primary" style="padding:4px 11px; font-size:0.82rem; flex:1;" onclick="cupAddPoints(${i}, 2)">+2</button>
                <button type="button" class="btn btn-primary" style="padding:4px 11px; font-size:0.82rem; background:#d97706; border-color:#d97706; flex:1;" onclick="cupAddPoints(${i}, 5)">+5 ⭐</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  /* ========================================================================
   * 2. 🧩 ATELIER « TÂCHE COMPLEXE GUIDÉE » (PORTAIL ÉLÈVES — 4 ÉTAPES + PH-TCX)
   * ======================================================================== */
  const TCX_BANK_4E = [
    {
      id: 'tcx_echelle',
      title: '🪜 L’échelle du peintre',
      theme: 'Théorème de Pythagore',
      statement: 'Léo pose une échelle de <strong>5 m</strong> contre un mur vertical (perpendiculaire au sol horizontal). Le pied de l’échelle est placé à <strong>3 m</strong> du mur. Il doit atteindre une fenêtre située à <strong>4,2 m</strong> de hauteur. Son échelle est-elle assez longue ?',
      step1: {
        q: 'Étape 1 — Quelles sont les deux longueurs connues du triangle rectangle ?',
        opts: ['Hypoténuse = 5 m et côté au sol = 3 m', 'Deux côtés de l’angle droit : 5 m et 3 m', 'Hypoténuse = 4,2 m et côté = 3 m'],
        ok: 0,
        fb: 'L’échelle (5 m) est penchée en face de l’angle droit : c’est l’hypoténuse ! La distance au mur (3 m) est un côté de l’angle droit.'
      },
      step2: {
        q: 'Étape 2 — Quel calcul permet de trouver la hauteur h atteinte par l’échelle ?',
        opts: ['h² = 5² + 3²', 'h² = 5² − 3²', 'h = 5 − 3'],
        ok: 1,
        fb: 'On cherche un côté de l’angle droit, donc on SOUSTRAIT : h² = 5² − 3².'
      },
      step3: {
        q: 'Étape 3 — Calcule la hauteur exacte h atteinte par l’échelle (en mètres) :',
        hint: '5² − 3² = 25 − 9 = 16, puis prends √16.',
        ans: 4,
        tol: 0.05,
        unit: 'm'
      },
      step4: {
        q: 'Étape 4 — Conclus : l’échelle atteint-elle la fenêtre à 4,2 m ?',
        opts: ['Non, car 4 m < 4,2 m : il manque 20 cm.', 'Oui, car 4 m > 4,2 m.', 'On ne peut pas savoir.'],
        ok: 0,
        fb: 'Exact ! 4 m < 4,2 m : l’échelle est trop courte de 0,2 m (20 cm).'
      }
    },
    {
      id: 'tcx_soldes',
      title: '👟 Double démarque sur des baskets',
      theme: 'Pourcentages',
      statement: 'Une paire de baskets coûte <strong>120 €</strong>. Pendant les soldes, elle bénéficie d’une réduction de <strong>20 %</strong>, puis d’une deuxième remise supplémentaire de <strong>10 %</strong> sur le prix déjà soldé. Yasmine a un billet de <strong>90 €</strong>. Peut-elle les acheter ?',
      step1: {
        q: 'Étape 1 — La remise totale est-elle de 30 % ?',
        opts: ['Oui, 20 % + 10 % = 30 %', 'Non, la 2e remise s’applique sur le prix déjà baissé', 'Non, les deux remises s’annulent'],
        ok: 1,
        fb: 'Piège évité ! Les pourcentages successifs ne s’additionnent pas : on applique les baisses l’une après l’autre.'
      },
      step2: {
        q: 'Étape 2 — Par quels nombres faut-il multiplier 120 € successivement ?',
        opts: ['× 0,20 puis × 0,10', '× 0,80 puis × 0,90', '× 1,20 puis × 1,10'],
        ok: 1,
        fb: 'Baisser de 20 % → × 0,80. Baisser de 10 % → × 0,90.'
      },
      step3: {
        q: 'Étape 3 — Calcule le prix final des baskets (en €) :',
        hint: '120 × 0,80 = 96 €, puis 96 × 0,90 = ?',
        ans: 86.4,
        tol: 0.05,
        unit: '€'
      },
      step4: {
        q: 'Étape 4 — Yasmine peut-elle acheter les baskets avec son billet de 90 € ?',
        opts: ['Oui, et il lui restera 3,60 €.', 'Non, il lui manque 3,60 €.', 'Oui, pile 90 €.'],
        ok: 0,
        fb: 'Bravo ! 86,40 € < 90 €, il lui reste 90 − 86,40 = 3,60 €.'
      }
    },
    {
      id: 'tcx_piscine',
      title: '🏊 Remplissage de la piscine',
      theme: 'Volumes & Proportionnalité',
      statement: 'Une piscine rectangulaire mesure <strong>5 m</strong> de long, <strong>4 m</strong> de large et on la remplit sur une hauteur de <strong>1,5 m</strong>. Le tuyau d’arrosage a un débit de <strong>2 m³ par heure</strong>. Combien d’heures faut-il pour la remplir ?',
      step1: {
        q: 'Étape 1 — Quelle forme géométrique correspond au volume d’eau ?',
        opts: ['Un cylindre', 'Un pavé droit (parallélépipède rectangle)', 'Une pyramide'],
        ok: 1,
        fb: 'Une piscine rectangulaire correspond à un pavé droit : V = Longueur × largeur × hauteur.'
      },
      step2: {
        q: 'Étape 2 — Quel est le volume total d’eau à verser ?',
        opts: ['5 + 4 + 1,5 = 10,5 m³', '5 × 4 × 1,5 = 30 m³', '5 × 4 = 20 m³'],
        ok: 1,
        fb: 'V = 5 × 4 × 1,5 = 20 × 1,5 = 30 m³.'
      },
      step3: {
        q: 'Étape 3 — Avec un débit de 2 m³ par heure, combien d’heures faut-il pour remplir les 30 m³ ?',
        hint: 'Divise le volume total (30 m³) par le débit horaire (2 m³/h).',
        ans: 15,
        tol: 0.05,
        unit: 'h'
      },
      step4: {
        q: 'Étape 4 — Si on lance le remplissage à 8 h 00, à quelle heure la piscine sera-t-elle prête ?',
        opts: ['À 23 h 00', 'À 18 h 00', 'À 20 h 00'],
        ok: 0,
        fb: '8 h + 15 h = 23 h 00. Démarche complète !'
      }
    },
    {
      id: 'tcx_trajet',
      title: '🚗 Trajet Saint-Pierre → Saint-Denis',
      theme: 'Grandeurs composées (Vitesse)',
      statement: 'Une voiture parcourt <strong>90 km</strong> à la vitesse moyenne de <strong>72 km/h</strong>. Elle part à <strong>8 h 30</strong> pour un rendez-vous à <strong>10 h 00</strong>. Arrivera-t-elle à l’heure ?',
      step1: {
        q: 'Étape 1 — Quelle grandeur doit-on calculer en premier ?',
        opts: ['La distance parcourue', 'La durée du trajet t', 'La vitesse moyenne v'],
        ok: 1,
        fb: 'On connaît d = 90 km et v = 72 km/h : il faut calculer la durée t.'
      },
      step2: {
        q: 'Étape 2 — Quelle formule donne la durée t ?',
        opts: ['t = d ÷ v = 90 ÷ 72', 't = d × v = 90 × 72', 't = v ÷ d = 72 ÷ 90'],
        ok: 0,
        fb: 'Durée = Distance ÷ Vitesse → t = 90 ÷ 72.'
      },
      step3: {
        q: 'Étape 3 — Calcule la durée décimale t = 90 ÷ 72 (en heures) :',
        hint: '90 ÷ 72 = 5 ÷ 4 = ?',
        ans: 1.25,
        tol: 0.02,
        unit: 'h'
      },
      step4: {
        q: 'Étape 4 — 1,25 h = 1 h 15 min. En partant à 8 h 30, arrive-t-elle avant 10 h 00 ?',
        opts: ['Oui, elle arrive à 9 h 45 (15 min d’avance).', 'Non, elle arrive à 9 h 55.', 'Non, elle arrive à 10 h 05.'],
        ok: 0,
        fb: 'Parfait ! 0,25 h = 15 min, donc 8 h 30 + 1 h 15 = 9 h 45.'
      }
    },
    {
      id: 'tcx_crepes',
      title: '🥞 Crêpes pour toute la classe',
      theme: 'Proportionnalité',
      statement: 'Une recette pour <strong>8 personnes</strong> nécessite <strong>240 g de farine</strong>. Tu veux préparer des crêpes pour les <strong>28 élèves</strong> de ta classe de 4<sup>e</sup>. Tu disposes d’un paquet neuf de <strong>1 kg</strong> de farine. En auras-tu assez ?',
      step1: {
        q: 'Étape 1 — Combien de grammes contient un paquet de 1 kg ?',
        opts: ['100 g', '1 000 g', '10 000 g'],
        ok: 1,
        fb: '1 kg = 1 000 g. Toujours mettre dans la même unité !'
      },
      step2: {
        q: 'Étape 2 — Quel calcul donne la masse de farine pour 28 élèves ?',
        opts: ['(240 × 28) ÷ 8', '(240 × 8) ÷ 28', '240 + 20'],
        ok: 0,
        fb: 'Produit en croix (ou passage à l’unité : 240 ÷ 8 = 30 g par élève, puis × 28).'
      },
      step3: {
        q: 'Étape 3 — Calcule la masse totale de farine nécessaire (en grammes) :',
        hint: '240 ÷ 8 = 30 g par élève, puis 30 × 28 = ?',
        ans: 840,
        tol: 0.5,
        unit: 'g'
      },
      step4: {
        q: 'Étape 4 — Le paquet de 1 kg (1 000 g) est-il suffisant ?',
        opts: ['Oui, il restera même 160 g de farine.', 'Non, il manque 160 g.', 'Oui, il n’en restera plus du tout.'],
        ok: 0,
        fb: 'Exact ! 840 g < 1 000 g, il reste 160 g.'
      }
    },
    {
      id: 'tcx_arbre',
      title: '🌳 La hauteur du grand manguier',
      theme: 'Théorème de Thalès',
      statement: 'Pour mesurer la hauteur d’un manguier, Noa plante un bâton vertical de <strong>1,5 m</strong>. L’ombre du bâton au sol mesure <strong>2 m</strong>, et celle du manguier mesure <strong>12 m</strong> au même instant (rayons du soleil parallèles). Quelle est la hauteur du manguier ?',
      step1: {
        q: 'Étape 1 — Pourquoi peut-on appliquer le théorème de Thalès ?',
        opts: ['Car les deux ombres sont de même longueur', 'Car le bâton et l’arbre sont tous deux verticaux (donc parallèles)', 'Car le manguier est plus grand'],
        ok: 1,
        fb: 'Oui ! Deux droites perpendiculaires au sol sont parallèles entre elles → configuration de Thalès.'
      },
      step2: {
        q: 'Étape 2 — Quelle égalité de quotients est correcte (h = hauteur du manguier) ?',
        opts: ['h / 1,5 = 12 / 2', 'h / 2 = 12 / 1,5', 'h = 12 − 2 + 1,5'],
        ok: 0,
        fb: 'Grand triangle / Petit triangle : h / 1,5 = 12 / 2 (= 6).'
      },
      step3: {
        q: 'Étape 3 — Calcule la hauteur h du manguier (en mètres) :',
        hint: '12 ÷ 2 = 6, donc l’arbre est 6 fois plus grand que le bâton de 1,5 m.',
        ans: 9,
        tol: 0.05,
        unit: 'm'
      },
      step4: {
        q: 'Étape 4 — Phrase-réponse complète :',
        opts: ['Le manguier mesure 9 m de hauteur.', 'Le manguier mesure 6 m de hauteur.', 'Le manguier mesure 13,5 m de hauteur.'],
        ok: 0,
        fb: '6 × 1,5 = 9 m. Excellent raisonnement de Thalès !'
      }
    }
  ];

  const tcxState = {
    probIdx: 0,
    step: 1, // 1..4, 5=done
    stepScore: 0,
    fbHtml: '',
    fbOk: false,
    stepLocked: false,
    calcInput: '',
    valCode: ''
  };

  function selectTcxProblem(idx) {
    tcxState.probIdx = Math.max(0, Math.min(TCX_BANK_4E.length - 1, idx));
    tcxState.step = 1;
    tcxState.stepScore = 0;
    tcxState.fbHtml = '';
    tcxState.fbOk = false;
    tcxState.stepLocked = false;
    tcxState.calcInput = '';
    tcxState.valCode = '';
    renderTcxUI();
  }

  function answerTcxChoice(optIdx) {
    if (tcxState.stepLocked) return;
    const p = TCX_BANK_4E[tcxState.probIdx];
    const stObj = tcxState.step === 1 ? p.step1 : (tcxState.step === 2 ? p.step2 : p.step4);
    const isOk = (optIdx === stObj.ok);
    tcxState.stepLocked = true;
    tcxState.fbOk = isOk;
    tcxState.fbHtml = (isOk ? '✅ Bravo ! ' : '❌ Pas tout à fait : ') + stObj.fb;
    if (isOk) {
      tcxState.stepScore++;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(840, 0.09);
    } else {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(220, 0.13);
      if (typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `tcx_${p.id}_s${tcxState.step}`,
          source: `🧩 Tâche Complexe (${p.title})`,
          title: p.theme,
          question: stObj.q,
          answer: stObj.opts[stObj.ok],
          detail: stObj.fb
        });
      }
    }
    renderTcxUI();
  }

  function checkTcxCalc() {
    if (tcxState.stepLocked) return;
    const p = TCX_BANK_4E[tcxState.probIdx];
    const raw = String(tcxState.calcInput || '').replace(/,/g, '.').replace(/[^0-9.\-]/g, '');
    const val = parseFloat(raw);
    const isOk = !isNaN(val) && Math.abs(val - p.step3.ans) <= p.step3.tol;
    tcxState.stepLocked = true;
    tcxState.fbOk = isOk;
    tcxState.fbHtml = isOk
      ? `✅ Exact ! La valeur attendue est bien ${String(p.step3.ans).replace('.', ',')} ${p.step3.unit}.`
      : `❌ Attendu : ${String(p.step3.ans).replace('.', ',')} ${p.step3.unit}. (${p.step3.hint})`;
    if (isOk) {
      tcxState.stepScore++;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(840, 0.09);
    } else if (typeof window.addErrorNotebookItem === 'function') {
      window.addErrorNotebookItem({
        key: `tcx_${p.id}_s3`,
        source: `🧩 Tâche Complexe (${p.title})`,
        title: p.theme,
        question: p.step3.q,
        answer: `${String(p.step3.ans).replace('.', ',')} ${p.step3.unit}`,
        detail: p.step3.hint
      });
    }
    renderTcxUI();
  }

  function nextTcxStep() {
    tcxState.step++;
    tcxState.stepLocked = false;
    tcxState.fbHtml = '';
    tcxState.calcInput = '';
    if (tcxState.step > 4) {
      const pct = Math.round((tcxState.stepScore / 4) * 100);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_tache_complexe_4e', tcxState.stepScore * 8 + 10, pct);
      if (typeof window.buildAutoValidationCode === 'function') tcxState.valCode = window.buildAutoValidationCode(tcxState.stepScore, 4, 'TCX');
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
      if (typeof window.renderCoachRattrapage === 'function') window.renderCoachRattrapage();
    }
    renderTcxUI();
  }

  function copyTcxCode() {
    if (!tcxState.valCode) return;
    const p = TCX_BANK_4E[tcxState.probIdx];
    const txt = `🧩 Tâche Complexe (${p.title}) : ${tcxState.stepScore}/4 étapes — Code : ${tcxState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyTcxCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderTcxUI() {
    const box = document.getElementById('stuTcxWrap');
    if (!box) return;
    const p = TCX_BANK_4E[tcxState.probIdx] || TCX_BANK_4E[0];

    const selectorHtml = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <strong style="font-size:0.95rem;">🧩 Mission guidée :</strong>
          <select class="auto-select" style="padding:5px 9px;" onchange="selectTcxProblem(Number(this.value))">
            ${TCX_BANK_4E.map((it, i) => `<option value="${i}" ${i === tcxState.probIdx ? 'selected' : ''}>${i + 1}. ${esc(it.title)} (${esc(it.theme)})</option>`).join('')}
          </select>
        </div>
        <span class="flash-cat-pill">Étape ${Math.min(4, tcxState.step)} / 4 • Score ${tcxState.stepScore}/4</span>
      </div>`;

    const stmtHtml = `
      <div class="task-statement" style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:13px; padding:12px 14px; font-size:0.96rem; line-height:1.48; color:#0f172a;">
        <button type="button" class="dys-speak-btn" onclick="window.speakFrMath && window.speakFrMath(this.parentElement, this)">🔊 Lire</button>
        <div style="font-size:0.76rem; font-weight:900; color:#4f46e5; text-transform:uppercase; margin-bottom:4px;">${esc(p.theme)}</div>
        <div>${p.statement}</div>
      </div>`;

    if (tcxState.step > 4) {
      box.innerHTML = selectorHtml + stmtHtml + `
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #16a34a; border-radius:16px; padding:20px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:9px;">
          <div style="font-size:2.2rem;">🧩🏆</div>
          <div style="font-size:1.25rem; font-weight:900; color:#14532d;">Tâche Complexe terminée : ${tcxState.stepScore} / 4 étapes réussies !</div>
          ${tcxState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(tcxState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyTcxCode" onclick="copyTcxCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-primary" onclick="selectTcxProblem((${tcxState.probIdx} + 1) % ${TCX_BANK_4E.length})">➡️ Mission suivante</button>
            <button type="button" class="btn btn-secondary" onclick="selectTcxProblem(${tcxState.probIdx})">🔄 Recommencer</button>
          </div>
        </div>`;
      return;
    }

    let stepBody = '';
    if (tcxState.step === 3) {
      stepBody = `
        <div style="font-weight:900; font-size:0.96rem; color:#1e1b4b;">🧮 ${esc(p.step3.q)}</div>
        <div style="font-size:0.82rem; color:#475569; font-weight:700;">💡 Indice : ${esc(p.step3.hint)}</div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <input type="text" class="auto-input" style="max-width:200px;" ${tcxState.stepLocked ? 'disabled' : ''} placeholder="Ta valeur..." value="${esc(tcxState.calcInput)}" oninput="tcxSetCalc(this.value)" onkeydown="if(event.key==='Enter') checkTcxCalc()">
          <strong style="font-size:0.95rem;">${esc(p.step3.unit)}</strong>
          ${!tcxState.stepLocked ? `<button type="button" class="btn btn-primary" onclick="checkTcxCalc()">Valider le calcul</button>` : ''}
        </div>`;
    } else {
      const stObj = tcxState.step === 1 ? p.step1 : (tcxState.step === 2 ? p.step2 : p.step4);
      stepBody = `
        <div style="font-weight:900; font-size:0.96rem; color:#1e1b4b;">${esc(stObj.q)}</div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${stObj.opts.map((opt, idx) => `
            <button type="button" ${tcxState.stepLocked ? 'disabled' : ''} onclick="answerTcxChoice(${idx})" style="text-align:left; padding:10px 13px; border-radius:10px; border:1.5px solid ${tcxState.stepLocked && idx === stObj.ok ? '#16a34a' : '#cbd5e1'}; background:${tcxState.stepLocked && idx === stObj.ok ? '#dcfce7' : '#ffffff'}; color:#0f172a; font-weight:800; font-size:0.88rem; cursor:pointer; font-family:inherit;">
              ${String.fromCharCode(65 + idx)}. ${esc(opt)}
            </button>`).join('')}
        </div>`;
    }

    box.innerHTML = selectorHtml + stmtHtml + `
      <div style="background:#ffffff; border:2px solid #4f46e5; border-radius:14px; padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
        ${stepBody}
        ${tcxState.stepLocked ? `
          <div style="background:${tcxState.fbOk ? '#f0fdf4' : '#fef2f2'}; border:1.5px solid ${tcxState.fbOk ? '#16a34a' : '#dc2626'}; border-radius:10px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span style="font-weight:800; font-size:0.88rem; color:${tcxState.fbOk ? '#14532d' : '#991b1b'}; flex:1;">${esc(tcxState.fbHtml)}</span>
            <button type="button" class="btn btn-primary" onclick="nextTcxStep()">${tcxState.step < 4 ? 'Étape suivante →' : 'Voir le bilan 🏆'}</button>
          </div>` : ''}
      </div>`;
  }

  /* ========================================================================
   * 3. 📊 RADAR « GROUPES DE BESOIN » (TBI — ANALYSE CODES PRONOTE → 3 GROUPES)
   * ======================================================================== */
  const CODE_THEME_MAP = {
    FRA: 'Fractions', REL: 'Relatifs', PYT: 'Pythagore', LIT: 'Calcul littéral',
    PUI: 'Puissances', PRO: 'Proportionnalité', THA: 'Thalès & Cosinus',
    STA: 'Stats & Probas', ESP: 'Volumes', ARI: 'Arithmétique', GEO: 'Géométrie',
    FSB: 'Fonctions & Scratch', AUT: 'Automatismes', DNB: 'DNB Auto', BOS: 'Boss Chapitre',
    DIA: 'Pièges 4e', DSB: 'DS Blanc', VFX: 'Vrai/Faux', TCX: 'Tâche Complexe', SCR: 'Scratch'
  };

  let radarRawText = '';

  function openNeedGroupsModal() {
    // Récupère automatiquement le lot déjà collé dans le Vérificateur si vide
    const batchEl = document.getElementById('codeBatchInput');
    if (batchEl && batchEl.value.trim()) {
      radarRawText = batchEl.value.trim();
    }
    renderNeedGroupsModal();
    const m = document.getElementById('needGroupsModal');
    if (m) m.classList.add('open');
  }
  function closeNeedGroupsModal() {
    const m = document.getElementById('needGroupsModal');
    if (m) m.classList.remove('open');
  }

  function parseNeedGroupsData(raw) {
    const lines = String(raw || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const students = {}; // name -> { scores: [], codes: [] }
    const byTheme = {};  // codePrefix -> { sum, count, label }
    let anonCount = 0;

    lines.forEach(line => {
      const m = line.match(/PH-([A-Z]{2,4})-(\d+)R-(\d{1,3})-(\d{4})/i);
      if (!m) return;
      const prefix = m[1].toUpperCase();
      const pct = Math.min(100, Math.max(0, parseInt(m[3], 10)));
      const before = line.slice(0, m.index).replace(/[;:|\-–—👤🔐]+/g, ' ').replace(/élève|code|validation|score/gi, '').trim();
      const stuName = before.length >= 2 ? before.slice(0, 32) : `Élève #${++anonCount}`;

      if (!students[stuName]) students[stuName] = { name: stuName, scores: [], themes: [] };
      students[stuName].scores.push(pct);
      students[stuName].themes.push(CODE_THEME_MAP[prefix] || prefix);

      if (!byTheme[prefix]) byTheme[prefix] = { prefix, label: CODE_THEME_MAP[prefix] || prefix, sum: 0, count: 0 };
      byTheme[prefix].sum += pct;
      byTheme[prefix].count++;
    });

    const stuArr = Object.values(students).map(s => {
      const avg = Math.round(s.scores.reduce((a, b) => a + b, 0) / s.scores.length);
      return { ...s, avg };
    }).sort((a, b) => a.avg - b.avg);

    const g1 = stuArr.filter(s => s.avg < 55);
    const g2 = stuArr.filter(s => s.avg >= 55 && s.avg < 80);
    const g3 = stuArr.filter(s => s.avg >= 80);

    const themesArr = Object.values(byTheme).map(t => ({ ...t, avg: Math.round(t.sum / t.count) }))
      .sort((a, b) => a.avg - b.avg);

    return { total: stuArr.length, g1, g2, g3, themesArr };
  }

  function loadRadarDemo() {
    radarRawText = [
      'Aïcha ; PH-FRA-4R-40-1212-AB12',
      'Lucas ; PH-FRA-5R-50-1212-CD34',
      'Inès ; PH-PYT-6R-65-1212-EF56',
      'Enzo ; PH-PYT-7R-75-1212-GH78',
      'Maëlys ; PH-FRA-9R-90-1212-IJ90',
      'Noa ; PH-DSB-9R-90-1212-KL12',
      'Yasmine ; PH-DIA-4R-45-1212-MN34',
      'Ethan ; PH-DSB-7R-70-1212-OP56',
      'Chloé ; PH-TCX-4R-100-1212-QR78'
    ].join('\n');
    renderNeedGroupsModal();
  }

  function copyNeedGroupsSummary() {
    const res = parseNeedGroupsData(radarRawText);
    if (!res.total) return;
    const txt = [
      `📊 GROUPES DE BESOIN — ${getActiveClsName()} (${res.total} élèves)`,
      `🔴 Groupe 1 — Consolidation Socle (<55 %) : ${res.g1.map(s => `${s.name} (${s.avg}%)`).join(', ') || 'Aucun'}`,
      `🟠 Groupe 2 — Attendu 4e (55–79 %) : ${res.g2.map(s => `${s.name} (${s.avg}%)`).join(', ') || 'Aucun'}`,
      `🟢 Groupe 3 — Approfondissement (≥80 %) : ${res.g3.map(s => `${s.name} (${s.avg}%)`).join(', ') || 'Aucun'}`
    ].join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyRadarGroups');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier les 3 groupes'; }, 1800); }
  }

  function printNeedGroupsPdf() {
    const res = parseNeedGroupsData(radarRawText);
    if (!res.total) return;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Groupes de Besoin — ${esc(getActiveClsName())}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; font-size: 10pt; }
        h1 { font-size: 15pt; color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 6px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-top: 12px; }
        .card { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 10px; }
        .g1 { border-top: 5px solid #dc2626; } .g2 { border-top: 5px solid #f59e0b; } .g3 { border-top: 5px solid #16a34a; }
        ul { padding-left: 18px; margin: 6px 0; }
      </style></head><body>
      <h1>📊 Plan de Groupes de Besoin — ${esc(getActiveClsName())} (${res.total} élèves)</h1>
      <p><strong>Notions prioritaires à retravailler :</strong> ${res.themesArr.slice(0, 3).map(t => `${esc(t.label)} (${t.avg} %)`).join(' • ')}</p>
      <div class="grid">
        <div class="card g1"><h3>🔴 Groupe 1 — Socle (&lt;55 %)</h3><p><em>Action : reprise guidée avec Fiche Méthode + exercices Palier 1.</em></p><ul>${res.g1.map(s => `<li><strong>${esc(s.name)}</strong> (${s.avg} %)</li>`).join('') || '<li>Aucun élève</li>'}</ul></div>
        <div class="card g2"><h3>🟠 Groupe 2 — Attendu (55–79 %)</h3><p><em>Action : entraînement autonome en îlot + auto-correction.</em></p><ul>${res.g2.map(s => `<li><strong>${esc(s.name)}</strong> (${s.avg} %)</li>`).join('') || '<li>Aucun élève</li>'}</ul></div>
        <div class="card g3"><h3>🟢 Groupe 3 — Expert (≥80 %)</h3><p><em>Action : Tâche Complexe, Défi Boss ou tutorat.</em></p><ul>${res.g3.map(s => `<li><strong>${esc(s.name)}</strong> (${s.avg} %)</li>`).join('') || '<li>Aucun élève</li>'}</ul></div>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderNeedGroupsModal() {
    const body = document.getElementById('needGroupsModalBody');
    if (!body) return;
    const res = parseNeedGroupsData(radarRawText);

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="font-size:0.84rem; color:var(--text-secondary); font-weight:700;">Colle les codes Pronote (<code>Prénom ; PH-XXX-...</code>) ou utilise ceux du Vérificateur en lot :</span>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="loadRadarDemo()">🧪 Exemple démo</button>
          ${res.total ? `<button type="button" id="btnCopyRadarGroups" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="copyNeedGroupsSummary()">📋 Copier les 3 groupes</button>` : ''}
          ${res.total ? `<button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.8rem;" onclick="printNeedGroupsPdf()">🖨️ Fiche Groupes (PDF)</button>` : ''}
        </div>
      </div>

      <textarea class="hub-input" rows="4" style="width:100%; font-family:monospace; font-size:0.82rem; resize:vertical;" placeholder="Aïcha ; PH-FRA-4R-40-1212-AB12&#10;Inès ; PH-PYT-7R-70-1212-CD34&#10;Noa ; PH-DSB-9R-90-1212-EF56" oninput="radarSetText(this.value)">${esc(radarRawText)}</textarea>

      ${!res.total ? `
        <div style="text-align:center; padding:16px; background:var(--bg-subtle); border-radius:12px; color:var(--text-muted); font-weight:700; font-size:0.88rem;">
          Colle au moins un code <code>PH-...</code> ci-dessus (ou clique sur <strong>🧪 Exemple démo</strong>) pour générer instantanément tes 3 groupes de besoin.
        </div>` : `
        <div style="background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:12px; padding:10px 12px;">
          <div style="font-size:0.84rem; font-weight:900; margin-bottom:6px;">🎯 Radar des notions analysées (${res.total} élève(s)) :</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${res.themesArr.map(t => {
              const col = t.avg < 55 ? '#dc2626' : (t.avg < 80 ? '#d97706' : '#16a34a');
              return `<span style="background:var(--bg-card); border:1.5px solid ${col}; color:${col}; border-radius:999px; padding:3px 10px; font-size:0.78rem; font-weight:900;">${esc(t.label)} : ${t.avg} % (${t.count})</span>`;
            }).join('')}
          </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px;">
          <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-top:4px solid #dc2626; border-radius:12px; padding:10px 12px; color:#7f1d1d;">
            <strong style="font-size:0.88rem;">🔴 Groupe 1 — Socle (${res.g1.length})</strong>
            <div style="font-size:0.74rem; margin:3px 0 6px 0;">&lt; 55 % • Reprise guidée + Fiche Méthode</div>
            ${res.g1.map(s => `<div style="font-size:0.82rem; font-weight:800;">• ${esc(s.name)} (${s.avg} %)</div>`).join('') || '<em style="font-size:0.8rem;">Aucun élève</em>'}
          </div>
          <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-top:4px solid #f59e0b; border-radius:12px; padding:10px 12px; color:#78350f;">
            <strong style="font-size:0.88rem;">🟠 Groupe 2 — Attendu (${res.g2.length})</strong>
            <div style="font-size:0.74rem; margin:3px 0 6px 0;">55–79 % • Entraînement ciblé en îlot</div>
            ${res.g2.map(s => `<div style="font-size:0.82rem; font-weight:800;">• ${esc(s.name)} (${s.avg} %)</div>`).join('') || '<em style="font-size:0.8rem;">Aucun élève</em>'}
          </div>
          <div style="background:#f0fdf4; border:1.5px solid #86efac; border-top:4px solid #16a34a; border-radius:12px; padding:10px 12px; color:#14532d;">
            <strong style="font-size:0.88rem;">🟢 Groupe 3 — Expert (${res.g3.length})</strong>
            <div style="font-size:0.74rem; margin:3px 0 6px 0;">≥ 80 % • Tâche Complexe / Tutorat</div>
            ${res.g3.map(s => `<div style="font-size:0.82rem; font-weight:800;">• ${esc(s.name)} (${s.avg} %)</div>`).join('') || '<em style="font-size:0.8rem;">Aucun élève</em>'}
          </div>
        </div>`}`;
  }

  /* ========================================================================
   * 4. ✍️ CRÉATEUR « ÉNONCÉ EXPRESS TBI / PDF » (CLAVIER MATHS + PROJECTION)
   * ======================================================================== */
  const expState = {
    title: 'Exercice Flash — Mise en route',
    timerMin: 5,
    text: '1) Calcule A = (−4)² + 3 × (−5).\n2) Résous l’équation 3x − 7 = 14.\n3) Dans un triangle ABC rectangle en A avec AB = 6 cm et AC = 8 cm, calcule BC.',
    twoUp: true,
    zoom: 1.15
  };

  function formatExpressMarkup(raw) {
    let s = esc(raw || '');
    // Convert [[frac:a|b]] -> HTML fraction
    s = s.replace(/\[\[frac:([^|\]]+)\|([^\]]+)\]\]/g,
      '<span class="frac"><span class="num">$1</span><span class="den">$2</span></span>');
    // Convert [[tab:a|b|c|d]] -> compact 2x2 proportionality table
    s = s.replace(/\[\[tab:([^|\]]+)\|([^|\]]+)\|([^|\]]+)\|([^\]]+)\]\]/g,
      '<table class="exp-mini-tbl"><tr><td>$1</td><td>$2</td></tr><tr><td>$3</td><td>$4</td></tr></table>');
    return s.replace(/\n/g, '<br>');
  }

  function openExpressPromptModal() {
    renderExpressPromptModal();
    const m = document.getElementById('expressPromptModal');
    if (m) m.classList.add('open');
  }
  function closeExpressPromptModal() {
    const m = document.getElementById('expressPromptModal');
    if (m) m.classList.remove('open');
  }

  function expInsertToken(tok) {
    const ta = document.getElementById('expPromptTextarea');
    if (!ta) return;
    const start = ta.selectionStart || 0;
    const end = ta.selectionEnd || 0;
    const v = ta.value;
    ta.value = v.slice(0, start) + tok + v.slice(end);
    expState.text = ta.value;
    ta.focus();
    ta.setSelectionRange(start + tok.length, start + tok.length);
    const pv = document.getElementById('expLivePreview');
    if (pv) pv.innerHTML = formatExpressMarkup(expState.text);
  }

  function projectExpressTbi() {
    closeExpressPromptModal();
    let ov = document.getElementById('expressTbiOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'expressTbiOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:340; background:#0f172a; color:#f8fafc; flex-direction:column;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderExpressProjection();
  }

  function closeExpressTbi() {
    const ov = document.getElementById('expressTbiOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderExpressProjection() {
    const ov = document.getElementById('expressTbiOverlay');
    if (!ov || ov.style.display === 'none') return;
    ov.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 20px; background:rgba(15,23,42,0.96); border-bottom:1px solid rgba(148,163,184,0.3);">
        <div style="font-weight:900; font-size:0.98rem;">✍️ ${esc(expState.title)} ${expState.timerMin ? `• ⏱️ ${expState.timerMin} min` : ''}</div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button type="button" class="btn btn-ghost" onclick="expProjZoom(-0.15)">A−</button>
          <button type="button" class="btn btn-ghost" onclick="expProjZoom(0.15)">A+</button>
          <button type="button" class="btn btn-ghost" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('expProjBody'), this)">🔊 Lire</button>
          <button type="button" class="btn btn-ghost" onclick="printExpressPromptPdf()">🖨️ PDF</button>
          <button type="button" class="btn btn-ghost" onclick="closeExpressTbi()">✕ Fermer (Échap)</button>
        </div>
      </div>
      <div style="flex:1; display:flex; align-items:center; justify-content:center; padding:28px 36px; overflow-y:auto;">
        <div id="expProjBody" style="width:100%; max-width:1060px; background:#ffffff; color:#0f172a; border-radius:20px; padding:30px 36px; box-shadow:0 22px 60px rgba(0,0,0,0.45); font-size:${(expState.zoom * 1.45).toFixed(2)}rem; line-height:1.65; font-weight:700;">
          ${formatExpressMarkup(expState.text)}
        </div>
      </div>`;
  }

  function printExpressPromptPdf() {
    const bodyHtml = formatExpressMarkup(expState.text);
    const block = `
      <div class="exp-card">
        <div class="exp-hdr"><strong>✍️ ${esc(expState.title)}</strong> <span>Collège Paul Hermann • 4<sup>e</sup>${expState.timerMin ? ` • ⏱️ ${expState.timerMin} min` : ''}</span></div>
        <div class="exp-txt">${bodyHtml}</div>
      </div>`;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(expState.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 11mm; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 11pt; line-height: 1.55; }
        .exp-card { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 14px 16px; margin-bottom: 12px; page-break-inside: avoid; }
        .exp-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 6px; margin-bottom: 10px; color: #1e3a8a; font-size: 10.5pt; }
        .exp-txt { font-size: 11pt; }
        .cut { border-top: 1.5px dashed #64748b; text-align: center; font-size: 8.5pt; color: #64748b; margin: 14px 0; padding-top: 3px; }
        .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 3px; line-height: 1.1; font-weight: 700; }
        .frac .num { border-bottom: 1.5px solid #0f172a; padding: 0 3px; }
        .frac .den { padding: 0 3px; }
        .exp-mini-tbl { width: auto; border-collapse: collapse; margin: 8px auto; }
        .exp-mini-tbl td { border: 1.5px solid #334155; padding: 5px 16px; text-align: center; font-weight: 800; }
      </style></head><body>
      ${block}
      ${expState.twoUp ? `<div class="cut">✂️ Découper ici (2 énoncés par feuille A4)</div>${block}` : ''}
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderExpressPromptModal() {
    const body = document.getElementById('expressPromptModalBody');
    if (!body) return;
    const btns = [
      ['²', '²'], ['³', '³'], ['√', '√'], ['×', '×'], ['÷', '÷'], ['−', '−'],
      ['π', 'π'], ['°', '°'], ['≠', '≠'], ['≤', '≤'], ['≥', '≥'],
      ['a/b Fraction', '[[frac:3|4]]'],
      ['⊞ Tableau 2×2', '\n[[tab:4|10|6|x]]\n']
    ];
    body.innerHTML = `
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <div style="flex:1; min-width:220px;">
          <label style="font-size:0.78rem; font-weight:800; color:var(--text-secondary);">📝 Titre de l’énoncé</label>
          <input type="text" class="hub-input" style="width:100%;" value="${esc(expState.title)}" oninput="expSetField('title', this.value)">
        </div>
        <div style="width:130px;">
          <label style="font-size:0.78rem; font-weight:800; color:var(--text-secondary);">⏱️ Durée (min)</label>
          <input type="number" min="0" max="60" class="hub-input" style="width:100%;" value="${expState.timerMin}" oninput="expSetField('timer', Number(this.value))">
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:5px;">
        ${btns.map(([lbl, tok]) => `<button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.82rem; font-weight:900;" onclick="expInsertToken(${JSON.stringify(tok).replace(/"/g, '&quot;')})">${esc(lbl)}</button>`).join('')}
      </div>

      <textarea id="expPromptTextarea" class="hub-input" rows="5" style="width:100%; font-size:0.92rem; line-height:1.45;" oninput="expSetField('text', this.value)">${esc(expState.text)}</textarea>

      <div style="background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:11px; padding:10px 13px;">
        <div style="font-size:0.74rem; font-weight:900; color:var(--text-muted); text-transform:uppercase; margin-bottom:4px;">👀 Aperçu en direct</div>
        <div id="expLivePreview" style="font-size:0.96rem; line-height:1.5;">${formatExpressMarkup(expState.text)}</div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <label style="font-size:0.84rem; font-weight:800; cursor:pointer;"><input type="checkbox" ${expState.twoUp ? 'checked' : ''} onchange="expSetField('twoUp', this.checked)"> ✂️ 2 exemplaires par feuille A4</label>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" onclick="projectExpressTbi()">🖥️ Projeter en plein écran TBI</button>
          <button type="button" class="btn btn-success" onclick="printExpressPromptPdf()">🖨️ Imprimer / PDF</button>
        </div>
      </div>`;
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('expressTbiOverlay');
      if (ov && ov.style.display === 'flex') closeExpressTbi();
    }
  });

  // Expose minimal clean API on window
  window.openCupIslandsModal = openCupIslandsModal;
  window.closeCupIslandsModal = closeCupIslandsModal;
  window.cupAddPoints = cupAddPoints;
  window.cupRenameTeam = cupRenameTeam;
  window.cupSetPeriod = cupSetPeriod;
  window.cupChangeTeamCount = cupChangeTeamCount;
  window.cupResetScores = cupResetScores;
  window.cupCelebrate = cupCelebrate;

  window.renderTcxUI = renderTcxUI;
  window.selectTcxProblem = selectTcxProblem;
  window.answerTcxChoice = answerTcxChoice;
  window.checkTcxCalc = checkTcxCalc;
  window.nextTcxStep = nextTcxStep;
  window.copyTcxCode = copyTcxCode;
  window.tcxSetCalc = (v) => { tcxState.calcInput = v; };

  window.openNeedGroupsModal = openNeedGroupsModal;
  window.closeNeedGroupsModal = closeNeedGroupsModal;
  window.loadRadarDemo = loadRadarDemo;
  window.copyNeedGroupsSummary = copyNeedGroupsSummary;
  window.printNeedGroupsPdf = printNeedGroupsPdf;
  window.radarSetText = (v) => { radarRawText = v; renderNeedGroupsModal(); };

  window.openExpressPromptModal = openExpressPromptModal;
  window.closeExpressPromptModal = closeExpressPromptModal;
  window.expInsertToken = expInsertToken;
  window.projectExpressTbi = projectExpressTbi;
  window.closeExpressTbi = closeExpressTbi;
  window.printExpressPromptPdf = printExpressPromptPdf;
  window.expProjZoom = (d) => { expState.zoom = Math.max(0.7, Math.min(2.2, expState.zoom + d)); renderExpressProjection(); };
  window.expSetField = (k, v) => {
    if (k === 'title') expState.title = v;
    else if (k === 'timer') expState.timerMin = v;
    else if (k === 'twoUp') expState.twoUp = !!v;
    else {
      expState.text = v;
      const pv = document.getElementById('expLivePreview');
      if (pv) pv.innerHTML = formatExpressMarkup(expState.text);
    }
  };
})();;
/* --- END js/v156_modules.js --- */

/* --- BEGIN js/v158_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v158 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. ⚖️ Atelier « Balance d'Équations » interactive (TBI & Élèves + PH-BAL)
 *   2. 🔍 Mode « Copie d'Élève : Trouve la ligne fausse » (12 copies + PH-ERR)
 *   3. ⏱️ Rituel « 5 Questions / 5 Minutes » enchaînées (Plein écran TBI)
 *   4. 📈 « Mon Bilan de Progrès » imprimable (Portail Élèves — A4 sans about:blank)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  function beep(freq, dur) {
    if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
    else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.45);
  }

  /* ========================================================================
   * 1. ⚖️ ATELIER « BALANCE D'ÉQUATIONS » INTERACTIVE (TBI & ÉLÈVES + PH-BAL)
   *    Représente a·x + b = c·x + d et applique la même opération aux 2 membres
   * ======================================================================== */
  const balState = {
    isStudent: false,
    targetId: 'balanceEqModalBody',
    level: 1, // 1: ax + b = d | 2: ax + b = cx + d
    a: 3, b: 5, c: 0, d: 17,
    sol: 4,
    history: [],
    solvedCount: 0,
    solved: false,
    fb: '',
    fbType: 'info',
    valCode: ''
  };

  function fmtSide(coefX, cst) {
    const parts = [];
    if (coefX !== 0) {
      if (coefX === 1) parts.push('x');
      else if (coefX === -1) parts.push('−x');
      else parts.push(`${coefX < 0 ? '−' + Math.abs(coefX) : coefX}x`);
    }
    if (cst !== 0 || !parts.length) {
      if (!parts.length) parts.push(cst < 0 ? `−${Math.abs(cst)}` : String(cst));
      else parts.push(cst > 0 ? `+ ${cst}` : `− ${Math.abs(cst)}`);
    }
    return parts.join(' ');
  }

  function newBalanceEq(lvl) {
    if (lvl !== undefined) balState.level = lvl;
    const sol = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8]);
    let a, b, c, d;
    if (balState.level === 1) {
      a = pick([2, 3, 4, 5, 6]);
      c = 0;
      b = pick([-12, -9, -7, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9]);
      d = a * sol + b;
    } else {
      c = pick([1, 2, 3, 4]);
      a = c + pick([2, 3, 4]);
      b = pick([-10, -7, -5, -3, 3, 4, 5, 8, 9]);
      d = (a - c) * sol + b;
    }
    balState.a = a; balState.b = b; balState.c = c; balState.d = d; balState.sol = sol;
    balState.history = [{ eq: `${fmtSide(a, b)} = ${fmtSide(c, d)}`, op: 'Équation de départ' }];
    balState.solved = false;
    balState.fb = 'Applique la MÊME opération des deux côtés de la balance pour isoler x.';
    balState.fbType = 'info';
    renderBalanceUI();
  }

  function startBalanceEq(isStudent, targetId) {
    balState.isStudent = !!isStudent;
    balState.targetId = targetId || (isStudent ? 'stuBalWrap' : 'balanceEqModalBody');
    balState.solvedCount = 0;
    balState.valCode = '';
    newBalanceEq(balState.level);
  }

  function openBalanceEqModal() {
    if (typeof window.openManipLab === 'function') {
      window.openManipLab('eqbal');
      return;
    }
    startBalanceEq(false, 'balanceEqModalBody');
    const m = document.getElementById('balanceEqModal');
    if (m) m.classList.add('open');
  }
  function closeBalanceEqModal() {
    const m = document.getElementById('balanceEqModal');
    if (m) m.classList.remove('open');
  }

  function applyBalanceOp(kind, val) {
    if (balState.solved) return;
    let opLabel = '';
    if (kind === 'addC') {
      balState.b += val;
      balState.d += val;
      opLabel = val >= 0 ? `+ ${val} aux deux membres` : `− ${Math.abs(val)} aux deux membres`;
    } else if (kind === 'addX') {
      balState.a += val;
      balState.c += val;
      opLabel = val >= 0 ? `+ ${val === 1 ? '' : val}x aux deux membres` : `− ${Math.abs(val) === 1 ? '' : Math.abs(val)}x aux deux membres`;
    } else if (kind === 'div') {
      if (!val || val === 0) return;
      if (balState.a % val !== 0 || balState.b % val !== 0 || balState.c % val !== 0 || balState.d % val !== 0) {
        balState.fb = `⚠️ Isolons d’abord les x d’un côté et les nombres de l’autre avant de diviser par ${val} (sinon cela crée des fractions !).`;
        balState.fbType = 'warn';
        beep(240, 0.12);
        renderBalanceUI();
        return;
      }
      balState.a /= val; balState.b /= val; balState.c /= val; balState.d /= val;
      opLabel = `÷ ${val} des deux côtés`;
    }

    const eqStr = `${fmtSide(balState.a, balState.b)} = ${fmtSide(balState.c, balState.d)}`;
    balState.history.push({ eq: eqStr, op: opLabel });

    // Vérifier si résolue (x = sol ou sol = x)
    if ((balState.a === 1 && balState.b === 0 && balState.c === 0) || (balState.c === 1 && balState.d === 0 && balState.a === 0)) {
      balState.solved = true;
      balState.solvedCount++;
      balState.fb = `🎉 Bravo ! La balance reste parfaitement équilibrée : x = ${balState.sol < 0 ? '−' + Math.abs(balState.sol) : balState.sol} !`;
      balState.fbType = 'ok';
      beep(880, 0.14);
      if (balState.isStudent) {
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_balance_eq_4e', 15, 100);
        if (typeof window.buildAutoValidationCode === 'function') balState.valCode = window.buildAutoValidationCode(balState.solvedCount, Math.max(3, balState.solvedCount), 'BAL');
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
      }
    } else {
      balState.fb = `✅ Opération équilibrée (${opLabel}) ! Continue pour isoler x tout seul.`;
      balState.fbType = 'info';
      beep(620, 0.06);
    }
    renderBalanceUI();
  }

  function copyBalCode() {
    if (!balState.valCode) return;
    const txt = `⚖️ Balance d’Équations 4e (${balState.solvedCount} résolue(s)) — Code : ${balState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyBalCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderBalanceSvg(leftTxt, rightTxt) {
    return `
      <svg viewBox="0 0 560 175" style="width:100%; max-width:540px; height:auto; display:block; margin:0 auto;" aria-label="Balance d'équations">
        <defs>
          <linearGradient id="balBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
        </defs>
        <!-- Socle -->
        <polygon points="245,165 315,165 292,115 268,115" fill="#475569"/>
        <rect x="220" y="162" width="120" height="10" rx="5" fill="#1e293b"/>
        <!-- Fléau horizontal (toujours équilibré !) -->
        <rect x="75" y="106" width="410" height="10" rx="5" fill="url(#balBeam)"/>
        <circle cx="280" cy="111" r="10" fill="#f59e0b" stroke="#0f172a" stroke-width="2.5"/>
        <!-- Plateau gauche -->
        <line x1="125" y1="111" x2="125" y2="80" stroke="#64748b" stroke-width="3"/>
        <rect x="28" y="24" width="194" height="56" rx="13" fill="#eef2ff" stroke="#4f46e5" stroke-width="2.5"/>
        <text x="125" y="59" text-anchor="middle" font-size="22" font-weight="900" fill="#1e1b4b" font-family="Segoe UI, Arial, sans-serif">${esc(leftTxt)}</text>
        <!-- Symbole = au centre -->
        <circle cx="280" cy="52" r="21" fill="#16a34a"/>
        <text x="280" y="61" text-anchor="middle" font-size="26" font-weight="900" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif">=</text>
        <!-- Plateau droit -->
        <line x1="435" y1="111" x2="435" y2="80" stroke="#64748b" stroke-width="3"/>
        <rect x="338" y="24" width="194" height="56" rx="13" fill="#ecfdf5" stroke="#16a34a" stroke-width="2.5"/>
        <text x="435" y="59" text-anchor="middle" font-size="22" font-weight="900" fill="#14532d" font-family="Segoe UI, Arial, sans-serif">${esc(rightTxt)}</text>
      </svg>`;
  }

  function renderBalanceUI() {
    const box = document.getElementById(balState.targetId);
    if (!box) return;
    const leftTxt = fmtSide(balState.a, balState.b);
    const rightTxt = fmtSide(balState.c, balState.d);

    // Proposer des boutons d'opérations intelligents (dont les bons et quelques distracteurs)
    const actions = [];
    if (balState.c !== 0) {
      actions.push({ label: balState.c > 0 ? `− ${balState.c === 1 ? '' : balState.c}x` : `+ ${Math.abs(balState.c) === 1 ? '' : Math.abs(balState.c)}x`, kind: 'addX', val: -balState.c });
      actions.push({ label: balState.c > 0 ? `+ ${balState.c === 1 ? '' : balState.c}x` : `− ${Math.abs(balState.c) === 1 ? '' : Math.abs(balState.c)}x`, kind: 'addX', val: balState.c });
    }
    if (balState.b !== 0) {
      actions.push({ label: balState.b > 0 ? `− ${balState.b}` : `+ ${Math.abs(balState.b)}`, kind: 'addC', val: -balState.b });
      actions.push({ label: balState.b > 0 ? `+ ${balState.b}` : `− ${Math.abs(balState.b)}`, kind: 'addC', val: balState.b });
    }
    if (balState.a !== 1 && balState.a !== 0) {
      actions.push({ label: `÷ ${balState.a}`, kind: 'div', val: balState.a });
    }
    if (balState.a > 1 && balState.a !== 2) {
      actions.push({ label: `− ${balState.a}`, kind: 'addC', val: -balState.a });
    }

    const fbStyle = balState.fbType === 'ok'
      ? 'background:#f0fdf4; border-color:#16a34a; color:#14532d;'
      : (balState.fbType === 'warn' ? 'background:#fef3c7; border-color:#f59e0b; color:#92400e;' : 'background:#eef2ff; border-color:#818cf8; color:#1e1b4b;');

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${balState.level === 1 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="newBalanceEq(1)">Niveau 1 (ax + b = c)</button>
          <button type="button" class="btn ${balState.level === 2 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="newBalanceEq(2)">Niveau 2 (ax + b = cx + d)</button>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">✅ Résolues : ${balState.solvedCount}</span>
          <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.82rem;" onclick="newBalanceEq()">🎲 Nouvelle équation</button>
        </div>
      </div>

      <div style="background:var(--bg-subtle, #f8fafc); border:1.5px solid var(--border-color, #cbd5e1); border-radius:16px; padding:12px;">
        ${renderBalanceSvg(leftTxt, rightTxt)}
      </div>

      <div style="border:1.5px solid; border-radius:11px; padding:9px 13px; font-weight:800; font-size:0.88rem; ${fbStyle}">
        ${esc(balState.fb)}
      </div>

      ${!balState.solved ? `
        <div style="display:flex; flex-direction:column; gap:7px;">
          <div style="font-size:0.82rem; font-weight:900; color:var(--text-secondary, #475569);">⚡ Choisis l’opération à appliquer AUX DEUX PLATEAUX :</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${actions.map(act => `
              <button type="button" class="btn btn-primary" style="padding:9px 16px; font-size:0.95rem; font-weight:900;" onclick="applyBalanceOp('${act.kind}', ${act.val})">
                ${esc(act.label)} (des 2 côtés)
              </button>`).join('')}
          </div>
        </div>` : `
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <button type="button" class="btn btn-success" style="padding:10px 20px; font-size:0.95rem;" onclick="newBalanceEq()">➡️ Équation suivante</button>
          ${balState.valCode ? `<span class="auto-code-box" style="margin:0; padding:6px 12px;">${esc(balState.valCode)}</span><button type="button" id="btnCopyBalCode" class="btn btn-secondary" onclick="copyBalCode()">📋 Copier mon code (Pronote)</button>` : ''}
        </div>`}

      <div style="background:var(--bg-subtle, #f8fafc); border:1.5px solid var(--border-color, #cbd5e1); border-radius:12px; padding:10px 13px;">
        <div style="font-size:0.78rem; font-weight:900; color:var(--text-muted, #64748b); text-transform:uppercase; margin-bottom:5px;">📝 Rédaction des étapes équivalentes</div>
        <div style="display:flex; flex-direction:column; gap:4px; font-size:0.9rem;">
          ${balState.history.map((h, i) => `
            <div style="display:flex; justify-content:space-between; gap:10px; padding:3px 6px; border-radius:6px; background:${i === balState.history.length - 1 ? 'rgba(79,70,229,0.08)' : 'transparent'};">
              <strong style="font-family:monospace; font-size:0.95rem;">${esc(h.eq)}</strong>
              <span style="font-size:0.78rem; color:#4f46e5; font-weight:800;">${esc(h.op)}</span>
            </div>`).join('')}
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🔍 MODE « COPIE D'ÉLÈVE : TROUVE LA LIGNE FAUSSE » (12 COPIES + PH-ERR)
   * ======================================================================== */
  const COPY_ERR_BANK_4E = [
    {
      id: 'err_pyth', theme: '📐 Pythagore', student: 'Copie de Nathan (4e)',
      prompt: 'ABC est rectangle en A avec AB = 6 cm et BC = 10 cm. Calculer AC.',
      lines: [
        'Le triangle ABC est rectangle en A, son hypoténuse est [BC].',
        'D’après le théorème de Pythagore : BC² = AB² + AC².',
        'Donc AC² = 10² + 6² = 100 + 36 = 136.',
        'AC = √136 ≈ 11,7 cm.'
      ],
      errLine: 2,
      whyOpts: [
        'On cherche un côté de l’angle droit [AC], il fallait SOUSTRAIRE : AC² = 10² − 6² = 64.',
        'L’hypoténuse est [AC] et non [BC].',
        '10² vaut 20 et non 100.'
      ],
      okWhy: 0,
      correction: 'AC² = BC² − AB² = 10² − 6² = 100 − 36 = 64, donc AC = √64 = 8 cm.'
    },
    {
      id: 'err_rel', theme: '± Relatifs', student: 'Copie de Chloé (4e)',
      prompt: 'Calculer A = −5 + 3 × (−4).',
      lines: [
        'A = −5 + 3 × (−4)',
        'A = (−2) × (−4)',
        'A = +8',
        'Le résultat est donc 8.'
      ],
      errLine: 1,
      whyOpts: [
        '−5 + 3 vaut −8 et non −2.',
        'La multiplication est PRIORITAIRE sur l’addition : il fallait calculer 3 × (−4) = −12 d’abord !',
        'Le produit de deux nombres négatifs est négatif.'
      ],
      okWhy: 1,
      correction: 'A = −5 + 3 × (−4) = −5 + (−12) = −17.'
    },
    {
      id: 'err_frac', theme: '🍰 Fractions', student: 'Copie de Enzo (4e)',
      prompt: 'Calculer B = 2/3 + 1/4.',
      lines: [
        'On veut additionner les deux fractions 2/3 et 1/4.',
        'B = (2 + 1) / (3 + 4)',
        'B = 3/7',
        'La fraction 3/7 est irréductible.'
      ],
      errLine: 1,
      whyOpts: [
        'On n’additionne JAMAIS les dénominateurs : il faut mettre au même dénominateur (12).',
        'Il fallait multiplier 2 × 1 et 3 × 4.',
        '3/7 peut se simplifier par 3.'
      ],
      okWhy: 0,
      correction: 'B = 8/12 + 3/12 = 11/12.'
    },
    {
      id: 'err_dist', theme: '🔤 Calcul littéral', student: 'Copie de Lina (4e)',
      prompt: 'Développer C = 4(2x − 5).',
      lines: [
        'C = 4(2x − 5)',
        'C = 4 × 2x − 5',
        'C = 8x − 5',
        'L’expression développée est 8x − 5.'
      ],
      errLine: 1,
      whyOpts: [
        '4 × 2x vaut 6x et non 8x.',
        'L’élève a oublié de distribuer le facteur 4 sur le −5 : il fallait faire 4 × (−5) = −20.',
        'On ne peut pas développer une parenthèse avec un signe moins.'
      ],
      okWhy: 1,
      correction: 'C = 4 × 2x − 4 × 5 = 8x − 20.'
    },
    {
      id: 'err_eq', theme: '⚖️ Équations', student: 'Copie de Théo (4e)',
      prompt: 'Résoudre l’équation 5x = 20.',
      lines: [
        'On cherche la valeur de x telle que 5x = 20.',
        'x = 20 − 5',
        'x = 15',
        'La solution de l’équation est 15.'
      ],
      errLine: 1,
      whyOpts: [
        'Entre 5 et x il y a une MULTIPLICATION : pour isoler x, on DIVISE par 5 (x = 20 ÷ 5).',
        'Il fallait ajouter 5 : x = 20 + 5 = 25.',
        '20 − 5 vaut 25.'
      ],
      okWhy: 0,
      correction: '5x = 20 → x = 20 ÷ 5 = 4 (vérification : 5 × 4 = 20).'
    },
    {
      id: 'err_pui', theme: '🔟 Puissances', student: 'Copie de Sarah (4e)',
      prompt: 'Écrire 0,0045 en notation scientifique.',
      lines: [
        'On décale la virgule de 3 rangs vers la droite pour obtenir 4,5.',
        'Le nombre 4,5 est bien compris entre 1 et 10.',
        'Donc 0,0045 = 4,5 × 10³.',
        'C’est son écriture scientifique.'
      ],
      errLine: 2,
      whyOpts: [
        '0,0045 est un petit nombre (< 1) : l’exposant doit être NÉGATIF (10⁻³), pas +3 !',
        'Il fallait écrire 45 × 10⁻⁴.',
        'Il fallait décaler la virgule de 4 rangs.'
      ],
      okWhy: 0,
      correction: '0,0045 = 4,5 × 10⁻³.'
    },
    {
      id: 'err_pct', theme: '🏷️ Pourcentages & Durées', student: 'Copie de Lucas (4e)',
      prompt: 'Un pull de 40 € augmente de 10 % puis baisse de 10 %. Quel est son prix final ?',
      lines: [
        'Le pull augmente de 10 % puis baisse de 10 %.',
        '+10 % − 10 % = 0 %, donc les variations s’annulent.',
        'Le prix final reste égal à 40 €.',
        'Le prix n’a pas changé.'
      ],
      errLine: 1,
      whyOpts: [
        'La baisse de 10 % s’applique sur le prix AUGMENTÉ (44 €) et non sur 40 € !',
        'Augmenter de 10 % revient à ajouter 10 €.',
        'Le prix final est supérieur à 40 €.'
      ],
      okWhy: 0,
      correction: '40 × 1,10 = 44 €, puis 44 × 0,90 = 39,60 € (baisse globale de 1 %).'
    },
    {
      id: 'err_carre', theme: '± Relatifs', student: 'Copie de Maëlys (4e)',
      prompt: 'Calculer D = (−6)².',
      lines: [
        'D = (−6)²',
        'D = −(6 × 6)',
        'D = −36',
        'Le carré de −6 vaut −36.'
      ],
      errLine: 1,
      whyOpts: [
        '6 × 6 vaut 12 et non 36.',
        'Les parenthèses incluent le signe « − » : (−6)² = (−6) × (−6) = +36 !',
        'On ne peut pas mettre un nombre négatif au carré.'
      ],
      okWhy: 1,
      correction: 'D = (−6) × (−6) = +36 (positif !).'
    },
    {
      id: 'err_duree', theme: '🏷️ Pourcentages & Durées', student: 'Copie de Noa (4e)',
      prompt: 'Convertir 2 h 30 min en heures décimales.',
      lines: [
        'Il y a 2 heures entières et 30 minutes.',
        'On met une virgule entre les heures et les minutes.',
        'Donc 2 h 30 min = 2,30 h.',
        'La durée est de 2,3 heures.'
      ],
      errLine: 2,
      whyOpts: [
        '1 heure = 60 minutes (pas 100) ! 30 min = 30 ÷ 60 = 0,5 h → donc 2,5 h.',
        'Il fallait diviser 30 par 100.',
        '2 h 30 min = 230 h.'
      ],
      okWhy: 0,
      correction: '30 min = 0,5 h, donc 2 h 30 min = 2,5 h.'
    },
    {
      id: 'err_vol', theme: '🧊 Volumes', student: 'Copie de Yasmine (4e)',
      prompt: 'Calculer le volume d’un cône de rayon r = 3 cm et de hauteur h = 5 cm.',
      lines: [
        'L’aire de la base circulaire vaut π × r² = π × 3² = 9π cm².',
        'Je multiplie par la hauteur : V = 9π × 5 = 45π cm³.',
        'Avec π ≈ 3,14, on obtient V ≈ 141,3 cm³.',
        'Le volume du cône est d’environ 141,3 cm³.'
      ],
      errLine: 1,
      whyOpts: [
        'Pour un cône (solide pointu), l’élève a oublié de DIVISER PAR 3 : V = (π × r² × h) ÷ 3 !',
        'L’aire du disque est 2 × π × r.',
        'Il fallait multiplier par 3 au lieu de diviser.'
      ],
      okWhy: 0,
      correction: 'V = (9π × 5) ÷ 3 = 15π ≈ 47,1 cm³.'
    },
    {
      id: 'err_cos', theme: '📐 Thalès & Cosinus', student: 'Copie de Ethan (4e)',
      prompt: 'Dans DEF rectangle en D, DE = 4 cm et EF = 5 cm. Calculer cos(Ê).',
      lines: [
        'Le triangle DEF est rectangle en D, son hypoténuse est [EF] = 5 cm.',
        'Le côté adjacent à l’angle Ê est [DE] = 4 cm.',
        'cos(Ê) = Hypoténuse ÷ Adjacent = 5 ÷ 4 = 1,25.',
        'Donc cos(Ê) = 1,25.'
      ],
      errLine: 2,
      whyOpts: [
        'La formule est inversée ! cos(Ê) = Adjacent ÷ Hypoténuse = 4 ÷ 5 = 0,8 (toujours ≤ 1).',
        'L’hypoténuse est [DE].',
        '5 ÷ 4 vaut 0,8.'
      ],
      okWhy: 0,
      correction: 'cos(Ê) = DE ÷ EF = 4 ÷ 5 = 0,8.'
    },
    {
      id: 'err_lit', theme: '🔤 Calcul littéral', student: 'Copie de Inès (4e)',
      prompt: 'Réduire l’expression E = 3x + 4x.',
      lines: [
        'On additionne 3x et 4x.',
        '3 + 4 = 7 et x + x = x².',
        'Donc E = 7x².',
        'L’expression réduite est 7x².'
      ],
      errLine: 1,
      whyOpts: [
        'En addition, on ne change PAS l’exposant : 3x + 4x = 7x (c’est x × x qui donne x²).',
        '3x + 4x ne peut pas se réduire.',
        '3 + 4 vaut 12.'
      ],
      okWhy: 0,
      correction: 'E = (3 + 4)x = 7x.'
    },
    {
      id: 'err_pyth2', theme: '📐 Pythagore', student: 'Copie de Kylian (4e)',
      prompt: 'Dans DEF rectangle en D, DF = 5 cm et EF = 13 cm. Calculer DE.',
      lines: [
        'DEF est rectangle en D, donc [EF] est l’hypoténuse.',
        'D’après le théorème de Pythagore : DE² = EF² + DF².',
        'DE² = 13² + 5² = 169 + 25 = 194.',
        'DE = √194 ≈ 13,9 cm.'
      ],
      errLine: 1,
      whyOpts: [
        'On connaît l’hypoténuse EF : pour trouver un côté de l’angle droit, on doit SOUSTRAIRE (DE² = EF² − DF²).',
        'L’hypoténuse est [DF].',
        '13² vaut 26.'
      ],
      okWhy: 0,
      correction: 'EF² = DE² + DF² donc DE² = 13² − 5² = 169 − 25 = 144, d’où DE = √144 = 12 cm.'
    },
    {
      id: 'err_pyth3', theme: '📐 Pythagore', student: 'Copie de Jade (4e)',
      prompt: 'Dans IJK, IJ = 6 cm, IK = 8 cm et JK = 10 cm. Le triangle IJK est-il rectangle ?',
      lines: [
        'Le plus grand côté est [JK].',
        'D’après le théorème de Pythagore : JK² = IJ² + IK².',
        'JK² = 10² = 100 et IJ² + IK² = 6² + 8² = 36 + 64 = 100.',
        'Donc IJK est rectangle en I.'
      ],
      errLine: 1,
      whyOpts: [
        'On ne sait PAS encore que le triangle est rectangle : on doit calculer JK² et IJ² + IK² SÉPARÉMENT puis utiliser la réciproque.',
        '6² + 8² vaut 28.',
        'Le triangle est rectangle en J.'
      ],
      okWhy: 0,
      correction: 'D’une part JK² = 10² = 100 ; d’autre part IJ² + IK² = 6² + 8² = 100. Comme JK² = IJ² + IK², d’après la réciproque de Pythagore, IJK est rectangle en I.'
    },
    {
      id: 'err_rel2', theme: '± Relatifs', student: 'Copie de Gabriel (4e)',
      prompt: 'Calculer B = −4 + 3 × (−5).',
      lines: [
        'B = −4 + 3 × (−5)',
        'B = −1 × (−5)',
        'B = +5'
      ],
      errLine: 1,
      whyOpts: [
        'La multiplication est PRIORITAIRE sur l’addition : il faut d’abord calculer 3 × (−5) = −15.',
        '−4 + 3 vaut −7.',
        '(−1) × (−5) vaut −5.'
      ],
      okWhy: 0,
      correction: 'B = −4 + (−15) = −19.'
    },
    {
      id: 'err_rel3', theme: '± Relatifs', student: 'Copie de Sofia (4e)',
      prompt: 'Calculer C = (−2) × (−3) × (−4).',
      lines: [
        'Il n’y a que des nombres négatifs multipliés entre eux.',
        'Moins par moins fait plus, donc le produit est positif.',
        'C = +(2 × 3 × 4) = +24.'
      ],
      errLine: 1,
      whyOpts: [
        'Il y a 3 facteurs négatifs (nombre IMPAIR) : le produit final est donc NÉGATIF (−24).',
        '2 × 3 × 4 vaut 18.',
        'On doit additionner les nombres.'
      ],
      okWhy: 0,
      correction: '3 facteurs négatifs (impair) → signe −. C = −(2 × 3 × 4) = −24.'
    },
    {
      id: 'err_rel4', theme: '± Relatifs', student: 'Copie de Rayan (4e)',
      prompt: 'Calculer D = 8 − (−5).',
      lines: [
        'D = 8 − (−5)',
        'D = 8 − 5',
        'D = 3'
      ],
      errLine: 1,
      whyOpts: [
        'Soustraire un nombre négatif revient à AJOUTER son opposé : 8 − (−5) = 8 + 5 = 13.',
        '8 − 5 vaut −3.',
        'Il faut multiplier 8 par −5.'
      ],
      okWhy: 0,
      correction: 'D = 8 + (+5) = 13.'
    },
    {
      id: 'err_frac2', theme: '🍰 Fractions', student: 'Copie de Aïcha (4e)',
      prompt: 'Calculer F = 2/3 × 4/5.',
      lines: [
        'Je mets sur le même dénominateur (15) :',
        'F = 10/15 × 12/15',
        'F = 120/15 = 8'
      ],
      errLine: 2,
      whyOpts: [
        'Pour multiplier deux fractions, on multiplie numérateurs entre eux ET dénominateurs entre eux (pas besoin de dénominateur commun !).',
        '10 × 12 vaut 22.',
        '2/3 ne vaut pas 10/15.'
      ],
      okWhy: 0,
      correction: 'F = (2 × 4)/(3 × 5) = 8/15.'
    },
    {
      id: 'err_frac3', theme: '🍰 Fractions', student: 'Copie de Nolan (4e)',
      prompt: 'Calculer G = 3/4 ÷ 2/5.',
      lines: [
        'Diviser par une fraction, c’est multiplier par son inverse.',
        'G = 4/3 × 2/5',
        'G = 8/15'
      ],
      errLine: 1,
      whyOpts: [
        'On doit prendre l’inverse de la DEUXIÈME fraction (2/5 → 5/2), jamais de la première !',
        '4 × 2 vaut 6.',
        'Il faut additionner 3/4 et 5/2.'
      ],
      okWhy: 0,
      correction: 'G = 3/4 × 5/2 = 15/8.'
    },
    {
      id: 'err_frac4', theme: '🍰 Fractions', student: 'Copie de Maël (4e)',
      prompt: 'Calculer H = 1/2 + 1/3 × 3/5.',
      lines: [
        'H = (1/2 + 1/3) × 3/5',
        'H = 5/6 × 3/5',
        'H = 15/30 = 1/2'
      ],
      errLine: 0,
      whyOpts: [
        'La multiplication est PRIORITAIRE : on doit d’abord calculer 1/3 × 3/5 = 1/5, puis ajouter 1/2.',
        '1/2 + 1/3 vaut 2/5.',
        '15/30 ne se simplifie pas.'
      ],
      okWhy: 0,
      correction: 'H = 1/2 + (1×3)/(3×5) = 1/2 + 1/5 = 5/10 + 2/10 = 7/10.'
    },
    {
      id: 'err_dist2', theme: '🔤 Calcul littéral', student: 'Copie de Bastien (4e)',
      prompt: 'Développer et réduire A = 3(x − 4) − 2(x − 5).',
      lines: [
        'A = 3x − 12 − 2x − 10',
        'A = (3x − 2x) + (−12 − 10)',
        'A = x − 22'
      ],
      errLine: 0,
      whyOpts: [
        'Attention au signe devant le 2e facteur : (−2) × (−5) = +10 (et non −10) !',
        '3 × (−4) vaut +12.',
        '3x − 2x vaut 1.'
      ],
      okWhy: 0,
      correction: 'A = 3x − 12 − 2x + 10 = x − 2.'
    },
    {
      id: 'err_lit2', theme: '🔤 Calcul littéral', student: 'Copie de Liam (4e)',
      prompt: 'Réduire l’expression B = 5x + 3.',
      lines: [
        'B = 5x + 3',
        'B = 8x'
      ],
      errLine: 1,
      whyOpts: [
        'On ne peut PAS additionner des termes en x et des nombres seuls : 5x + 3 est déjà réduit au maximum !',
        '5 + 3 vaut 15.',
        'Le résultat est 8x².'
      ],
      okWhy: 0,
      correction: '5x et 3 ne sont pas de la même famille : B = 5x + 3 ne peut pas se réduire davantage.'
    },
    {
      id: 'err_lit3', theme: '🔤 Calcul littéral', student: 'Copie de Chloé (4e)',
      prompt: 'Factoriser C = 6x + 6.',
      lines: [
        'Le facteur commun est 6.',
        'C = 6(x)',
        'C = 6x'
      ],
      errLine: 1,
      whyOpts: [
        '6 tout seul s’écrit 6 × 1 : il faut garder le « + 1 » dans la parenthèse → 6(x + 1).',
        'Le facteur commun est x.',
        '6x + 6 vaut 12x.'
      ],
      okWhy: 0,
      correction: 'C = 6 × x + 6 × 1 = 6(x + 1).'
    },
    {
      id: 'err_eq2', theme: '⚖️ Équations', student: 'Copie de Victor (4e)',
      prompt: 'Résoudre l’équation 4x = 12.',
      lines: [
        '4x = 12',
        'x = 12 − 4',
        'x = 8'
      ],
      errLine: 1,
      whyOpts: [
        'Entre 4 et x c’est une MULTIPLICATION : pour isoler x, on doit DIVISER par 4 (et non soustraire 4).',
        '12 − 4 vaut 6.',
        'Il faut multiplier par 4.'
      ],
      okWhy: 0,
      correction: '4x = 12 → x = 12 ÷ 4 = 3.'
    },
    {
      id: 'err_eq3', theme: '⚖️ Équations', student: 'Copie de Yanis (4e)',
      prompt: 'Résoudre 5x − 3 = 2x + 9.',
      lines: [
        'Je regroupe les x à gauche : 5x + 2x − 3 = 9',
        '7x = 12',
        'x = 12/7'
      ],
      errLine: 0,
      whyOpts: [
        'Pour éliminer 2x à droite, on doit SOUSTRAIRE 2x des deux côtés : 5x − 2x = 3x (et non 5x + 2x).',
        '9 + 3 vaut 6.',
        'On ne peut pas regrouper les x.'
      ],
      okWhy: 0,
      correction: '5x − 2x = 9 + 3 → 3x = 12 → x = 4.'
    },
    {
      id: 'err_pui2', theme: '🔟 Puissances', student: 'Copie de Sarah (4e)',
      prompt: 'Calculer P = 10³ × 10⁴.',
      lines: [
        'P = 10³ × 10⁴',
        'P = 10^(3 × 4)',
        'P = 10¹²'
      ],
      errLine: 1,
      whyOpts: [
        'Pour multiplier deux puissances de 10, on ADDITIONNE les exposants : 10^(3+4) = 10⁷ (on ne les multiplie pas !).',
        'Il faut faire 10 × 10 = 100.',
        '3 × 4 vaut 7.'
      ],
      okWhy: 0,
      correction: 'P = 10^(3 + 4) = 10⁷.'
    },
    {
      id: 'err_pui3', theme: '🔟 Puissances', student: 'Copie de Fatima (4e)',
      prompt: 'Écrire 45 000 en notation scientifique.',
      lines: [
        'Je repère le nombre 45 suivi de trois zéros.',
        '45 000 = 45 × 10³.',
        'C’est donc la notation scientifique.'
      ],
      errLine: 1,
      whyOpts: [
        'En notation scientifique a × 10ⁿ, le nombre a doit être compris entre 1 et 10 (strictement inférieur à 10) : ici 4,5 × 10⁴.',
        'Il y a quatre zéros dans 45 000.',
        'L’exposant doit être négatif.'
      ],
      okWhy: 0,
      correction: '45 000 = 4,5 × 10⁴ (car 1 ≤ 4,5 < 10).'
    },
    {
      id: 'err_pui4', theme: '🔟 Puissances', student: 'Copie de Dylan (4e)',
      prompt: 'Calculer Q = 10⁻².',
      lines: [
        'L’exposant est négatif (−2).',
        'Donc 10⁻² = −100.'
      ],
      errLine: 1,
      whyOpts: [
        'Un exposant négatif ne rend PAS le nombre négatif : 10⁻² = 1/10² = 1/100 = 0,01.',
        '10⁻² vaut −20.',
        '10⁻² vaut 0,1.'
      ],
      okWhy: 0,
      correction: '10⁻² = 1/100 = 0,01 (positif et inférieur à 1).'
    },
    {
      id: 'err_pct2', theme: '🏷️ Pourcentages & Durées', student: 'Copie de Inès (4e)',
      prompt: 'Une veste à 80 € est soldée à −25 %. Quel est son nouveau prix ?',
      lines: [
        'Réduction : 80 × 25 ÷ 100 = 20 €.',
        'Le nouveau prix de la veste est donc 20 €.'
      ],
      errLine: 1,
      whyOpts: [
        '20 € est le montant de la RÉDUCTION : il faut ensuite la soustraire au prix initial (80 − 20 = 60 €).',
        '25 % de 80 € vaut 25 €.',
        'Il faut ajouter 20 €.'
      ],
      okWhy: 0,
      correction: 'Réduction = 20 €, donc nouveau prix = 80 − 20 = 60 €.'
    },
    {
      id: 'err_duree2', theme: '🏷️ Pourcentages & Durées', student: 'Copie de Enzo (4e)',
      prompt: 'Un coureur parcourt 15 km en 1 h 30 min. Quelle est sa vitesse moyenne en km/h ?',
      lines: [
        '1 h 30 min s’écrit 1,30 h.',
        'v = d ÷ t = 15 ÷ 1,30 ≈ 11,5 km/h.'
      ],
      errLine: 0,
      whyOpts: [
        'Une heure vaut 60 minutes (pas 100) ! 30 min = 0,5 h, donc 1 h 30 min = 1,5 h.',
        'La formule de la vitesse est d × t.',
        '15 ÷ 1,5 vaut 12.'
      ],
      okWhy: 0,
      correction: '1 h 30 min = 1,5 h, donc v = 15 ÷ 1,5 = 10 km/h.'
    },
    {
      id: 'err_cos2', theme: '📐 Thalès & Cosinus', student: 'Copie de Théo (4e)',
      prompt: 'Dans ABC rectangle en A, AB = 5 cm et BC = 10 cm. Calculer cos(B̂).',
      lines: [
        'Le côté adjacent à B̂ est AB = 5 cm et l’hypoténuse est BC = 10 cm.',
        'cos(B̂) = BC ÷ AB = 10 ÷ 5 = 2.'
      ],
      errLine: 1,
      whyOpts: [
        'CAH = Adjacent ÷ Hypoténuse (et un cosinus est TOUJOURS compris entre 0 et 1, jamais égal à 2 !).',
        'L’hypoténuse est AB.',
        '10 ÷ 5 vaut 0,5.'
      ],
      okWhy: 0,
      correction: 'cos(B̂) = AB ÷ BC = 5 ÷ 10 = 0,5 (donc B̂ = 60°).'
    },
    {
      id: 'err_thales1', theme: '📐 Thalès & Cosinus', student: 'Copie de Lina (4e)',
      prompt: 'Dans ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). AM = 3, AB = 6, MN = 4. Calculer BC.',
      lines: [
        'D’après le théorème de Thalès : AM / AB = BC / MN.',
        '3 / 6 = BC / 4.',
        'BC = (3 × 4) ÷ 6 = 2 cm.'
      ],
      errLine: 0,
      whyOpts: [
        'Le 3e rapport est inversé ! On doit garder Petit / Grand partout : AM / AB = MN / BC (et BC doit être plus grand que MN).',
        '(3 × 4) ÷ 6 vaut 8.',
        'Il faut utiliser Pythagore.'
      ],
      okWhy: 0,
      correction: 'AM / AB = MN / BC → 3 / 6 = 4 / BC → BC = (6 × 4) ÷ 3 = 8 cm.'
    },
    {
      id: 'err_vol2', theme: '🧊 Volumes', student: 'Copie de Yasmine (4e)',
      prompt: 'Calculer le volume d’un cône de rayon 3 cm et de hauteur 10 cm (π ≈ 3,14).',
      lines: [
        'Aire de la base : π × r² = 3,14 × 3² = 28,26 cm².',
        'Volume du cône : V = Aire base × hauteur = 28,26 × 10 = 282,6 cm³.'
      ],
      errLine: 1,
      whyOpts: [
        'Pour un CÔNE ou une PYRAMIDE, il faut toujours DIVISER PAR 3 : V = (Aire base × h) ÷ 3 !',
        'L’aire du disque est 2 × π × r.',
        '3² vaut 6.'
      ],
      okWhy: 0,
      correction: 'V = (28,26 × 10) ÷ 3 = 94,2 cm³.'
    },
    {
      id: 'err_vol3', theme: '🧊 Volumes', student: 'Copie de Lucas (4e)',
      prompt: 'Convertir 2,5 m³ en litres.',
      lines: [
        'Je sais que 1 m = 100 cm.',
        'Donc 2,5 m³ = 250 L.'
      ],
      errLine: 1,
      whyOpts: [
        '1 m³ = 1 000 dm³ = 1 000 L (en volume, on multiplie par 1 000 à chaque unité, pas par 100).',
        '1 m³ = 10 L.',
        '2,5 × 100 vaut 25.'
      ],
      okWhy: 0,
      correction: '1 m³ = 1 000 L, donc 2,5 m³ = 2,5 × 1 000 = 2 500 L.'
    },
    {
      id: 'err_stat1', theme: '📊 Stats & Probas', student: 'Copie de Maëlys (4e)',
      prompt: 'Déterminer la médiane de la série : 14 ; 8 ; 19 ; 10 ; 12.',
      lines: [
        'Il y a 5 valeurs dans la série.',
        'La valeur du milieu est la 3e valeur, donc la médiane est 19.'
      ],
      errLine: 1,
      whyOpts: [
        'Avant de chercher le milieu, il faut TOUJOURS ranger la série dans l’ordre croissant : 8 ; 10 ; 12 ; 14 ; 19 → médiane = 12.',
        'Il faut faire la moyenne des 5 notes.',
        'La médiane est 19 − 8 = 11.'
      ],
      okWhy: 0,
      correction: 'Série rangée : 8 ; 10 ; 12 ; 14 ; 19. La valeur centrale (3e) est 12.'
    },
    {
      id: 'err_proba1', theme: '📊 Stats & Probas', student: 'Copie de Noa (4e)',
      prompt: 'Un sac contient 3 billes rouges et 5 billes bleues. Quelle est la probabilité de tirer une bille rouge ?',
      lines: [
        'Il y a 3 billes rouges et 5 billes bleues.',
        'La probabilité de tirer une rouge est donc 3/5.'
      ],
      errLine: 1,
      whyOpts: [
        'Le dénominateur doit être le nombre TOTAL de billes (3 + 5 = 8), pas le nombre de billes bleues !',
        'La probabilité est 5/3.',
        'La probabilité est 3/15.'
      ],
      okWhy: 0,
      correction: 'Total = 3 + 5 = 8 billes, donc P(rouge) = 3/8.'
    }
  ];

  const copyErrState = {
    isStudent: false,
    targetId: 'copyErrModalBody',
    themeFilter: 'all',
    activeList: [],
    idx: 0,
    phase: 'line', // line | why | done_item | summary
    pickedLine: -1,
    pickedWhy: -1,
    score: 0,
    valCode: ''
  };

  function getCopyErrThemes() {
    return Array.from(new Set(COPY_ERR_BANK_4E.map(it => it.theme)));
  }

  function buildCopyErrList(themeFilter, doShuffle) {
    let list = (themeFilter && themeFilter !== 'all')
      ? COPY_ERR_BANK_4E.filter(it => it.theme === themeFilter)
      : COPY_ERR_BANK_4E.slice();
    if (!list.length) list = COPY_ERR_BANK_4E.slice();
    if (doShuffle) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    return list;
  }

  function fmtCopyErrMath(s) {
    const safe = esc(s);
    return (typeof window.formatFractionsInHtml === 'function') ? window.formatFractionsInHtml(safe) : safe;
  }

  function startCopyErr(isStudent, targetId, themeFilter, doShuffle) {
    copyErrState.isStudent = !!isStudent;
    copyErrState.targetId = targetId || (isStudent ? 'stuCopyErrWrap' : 'copyErrModalBody');
    if (themeFilter !== undefined) copyErrState.themeFilter = themeFilter;
    copyErrState.activeList = buildCopyErrList(copyErrState.themeFilter, !!doShuffle);
    copyErrState.idx = 0;
    copyErrState.phase = 'line';
    copyErrState.pickedLine = -1;
    copyErrState.pickedWhy = -1;
    copyErrState.score = 0;
    copyErrState.valCode = '';
    renderCopyErrUI();
  }

  function openCopyErrModal() {
    startCopyErr(false, 'copyErrModalBody', copyErrState.themeFilter || 'all', false);
    const m = document.getElementById('copyErrModal');
    if (m) m.classList.add('open');
  }
  function closeCopyErrModal() {
    const m = document.getElementById('copyErrModal');
    if (m) m.classList.remove('open');
  }

  function setCopyErrTheme(themeVal) {
    startCopyErr(copyErrState.isStudent, copyErrState.targetId, themeVal || 'all', false);
  }

  function shuffleCopyErrList() {
    startCopyErr(copyErrState.isStudent, copyErrState.targetId, copyErrState.themeFilter || 'all', true);
  }

  function pickCopyErrLine(lineIdx) {
    if (copyErrState.phase !== 'line') return;
    const item = copyErrState.activeList[copyErrState.idx];
    if (!item) return;
    copyErrState.pickedLine = lineIdx;
    if (lineIdx === item.errLine) {
      copyErrState.phase = 'why';
      beep(740, 0.08);
    } else {
      beep(220, 0.12);
    }
    renderCopyErrUI();
  }

  function pickCopyErrWhy(whyIdx) {
    if (copyErrState.phase !== 'why') return;
    const item = copyErrState.activeList[copyErrState.idx];
    if (!item) return;
    copyErrState.pickedWhy = whyIdx;
    copyErrState.phase = 'done_item';
    if (whyIdx === item.okWhy) {
      copyErrState.score++;
      beep(880, 0.12);
    } else {
      beep(220, 0.14);
      if (copyErrState.isStudent && typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `copyerr_${item.id}`,
          source: `🔍 Copie d’Élève (${item.theme})`,
          title: item.theme,
          question: item.prompt,
          answer: item.correction,
          detail: item.whyOpts[item.okWhy]
        });
      }
    }
    renderCopyErrUI();
  }

  function nextCopyErrItem() {
    const total = copyErrState.activeList.length;
    if (copyErrState.idx < total - 1) {
      copyErrState.idx++;
      copyErrState.phase = 'line';
      copyErrState.pickedLine = -1;
      copyErrState.pickedWhy = -1;
    } else {
      copyErrState.phase = 'summary';
      if (copyErrState.isStudent && total > 0) {
        const pct = Math.round((copyErrState.score / total) * 100);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_copie_eleve_4e', copyErrState.score * 6 + 15, pct);
        if (typeof window.buildAutoValidationCode === 'function') copyErrState.valCode = window.buildAutoValidationCode(copyErrState.score, total, 'ERR');
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
        if (typeof window.renderCoachRattrapage === 'function') window.renderCoachRattrapage();
      }
    }
    renderCopyErrUI();
  }

  function copyErrCode() {
    if (!copyErrState.valCode) return;
    const total = copyErrState.activeList.length || COPY_ERR_BANK_4E.length;
    const txt = `🔍 Copie d’Élève 4e : ${copyErrState.score}/${total} — Code : ${copyErrState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyErrCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderCopyErrUI() {
    const box = document.getElementById(copyErrState.targetId);
    if (!box) return;
    if (!copyErrState.activeList.length) copyErrState.activeList = buildCopyErrList(copyErrState.themeFilter, false);
    const total = copyErrState.activeList.length;
    const themes = getCopyErrThemes();

    const filterBarHtml = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:8px 12px;">
        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap; flex:1;">
          <strong style="font-size:0.8rem; color:#334155;">🎯 Notion :</strong>
          <select class="${copyErrState.isStudent ? 'auto-select' : 'hub-select'}" style="flex:1; min-width:190px; max-width:300px; font-weight:800;" onchange="setCopyErrTheme(this.value)">
            <option value="all" ${copyErrState.themeFilter === 'all' ? 'selected' : ''}>📚 Tous les thèmes (${COPY_ERR_BANK_4E.length} copies)</option>
            ${themes.map(th => {
              const cnt = COPY_ERR_BANK_4E.filter(it => it.theme === th).length;
              return `<option value="${esc(th)}" ${copyErrState.themeFilter === th ? 'selected' : ''}>${esc(th)} (${cnt})</option>`;
            }).join('')}
          </select>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="shuffleCopyErrList()" title="Mélanger l’ordre des copies">🔀 Mélanger</button>
      </div>`;

    if (copyErrState.phase === 'summary') {
      const pct = total ? Math.round((copyErrState.score / total) * 100) : 0;
      box.innerHTML = `
        ${filterBarHtml}
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.4rem;">🔍🏆</div>
          <div style="font-size:1.3rem; font-weight:900; color:#1e1b4b;">Œil de Correcteur : ${copyErrState.score} / ${total} (${pct} %)</div>
          ${copyErrState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(copyErrState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyErrCode" onclick="copyErrCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <button type="button" class="btn btn-primary" onclick="startCopyErr(${copyErrState.isStudent}, '${copyErrState.targetId}', '${esc(copyErrState.themeFilter)}', true)">🔄 Recommencer (${total} copies)</button>
        </div>`;
      return;
    }

    const item = copyErrState.activeList[copyErrState.idx];
    const wrongLineAlert = (copyErrState.phase === 'line' && copyErrState.pickedLine !== -1 && copyErrState.pickedLine !== item.errLine);

    box.innerHTML = `
      ${filterBarHtml}
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill">🔍 Copie ${copyErrState.idx + 1} / ${total} • ${esc(item.theme)}</span>
        <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${copyErrState.score}</span>
      </div>

      <div style="background:#fffbeb; border:1.5px solid #f59e0b; border-radius:12px; padding:10px 14px; font-weight:800; color:#78350f; font-size:0.94rem;">
        📝 Énoncé : ${fmtCopyErrMath(item.prompt)}
      </div>

      <div style="background:#ffffff; border:2px solid #cbd5e1; border-radius:14px; padding:14px 16px; box-shadow:0 4px 14px rgba(15,23,42,0.06);">
        <div style="font-size:0.78rem; font-weight:900; color:#475569; text-transform:uppercase; margin-bottom:8px;">
          📄 ${esc(item.student)} — ${copyErrState.phase === 'line' ? '👆 Clique sur la LIGNE qui contient l’erreur :' : '✅ Ligne fausse repérée !'}
        </div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${item.lines.map((ln, i) => {
            const isFoundErr = (copyErrState.phase !== 'line' && i === item.errLine);
            const isWrongTry = (copyErrState.phase === 'line' && copyErrState.pickedLine === i);
            const bg = isFoundErr ? '#fef2f2' : (isWrongTry ? '#fef3c7' : '#f8fafc');
            const bd = isFoundErr ? '#dc2626' : (isWrongTry ? '#f59e0b' : '#cbd5e1');
            return `
              <button type="button" ${copyErrState.phase !== 'line' ? 'disabled' : ''} onclick="pickCopyErrLine(${i})" style="text-align:left; padding:10px 13px; border-radius:10px; border:2px solid ${bd}; background:${bg}; color:#0f172a; font-weight:800; font-size:0.92rem; cursor:${copyErrState.phase === 'line' ? 'pointer' : 'default'}; font-family:inherit; display:flex; gap:10px; align-items:center;">
                <span style="background:${isFoundErr ? '#dc2626' : '#334155'}; color:#ffffff; border-radius:6px; padding:2px 8px; font-size:0.76rem; flex-shrink:0;">L${i + 1}</span>
                <span>${fmtCopyErrMath(ln)}</span>
              </button>`;
          }).join('')}
        </div>
        ${wrongLineAlert ? `<div style="margin-top:8px; font-size:0.84rem; font-weight:800; color:#b45309;">🔎 La ligne L${copyErrState.pickedLine + 1} est correcte (ou ne fait que reprendre l’erreur précédente). Cherche la première ligne fausse !</div>` : ''}
      </div>

      ${copyErrState.phase === 'why' ? `
        <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:14px; padding:13px 15px; display:flex; flex-direction:column; gap:8px;">
          <div style="font-weight:900; color:#1e1b4b; font-size:0.92rem;">🧠 Étape 2 — Explique pourquoi la ligne L${item.errLine + 1} est fausse :</div>
          ${item.whyOpts.map((opt, j) => `
            <button type="button" onclick="pickCopyErrWhy(${j})" style="text-align:left; padding:9px 12px; border-radius:9px; border:1.5px solid #818cf8; background:#ffffff; color:#0f172a; font-weight:800; font-size:0.88rem; cursor:pointer; font-family:inherit;">
              ${String.fromCharCode(65 + j)}. ${fmtCopyErrMath(opt)}
            </button>`).join('')}
        </div>` : ''}

      ${copyErrState.phase === 'done_item' ? `
        <div style="background:${copyErrState.pickedWhy === item.okWhy ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${copyErrState.pickedWhy === item.okWhy ? '#16a34a' : '#dc2626'}; border-radius:14px; padding:13px 15px; display:flex; flex-direction:column; gap:8px;">
          <div style="font-weight:900; color:${copyErrState.pickedWhy === item.okWhy ? '#14532d' : '#991b1b'};">
            ${copyErrState.pickedWhy === item.okWhy ? '🎉 Excellente analyse !' : '💡 Explication attendue :'} ${fmtCopyErrMath(item.whyOpts[item.okWhy])}
          </div>
          <div style="background:#ffffff; border:1.5px solid #16a34a; border-radius:9px; padding:9px 12px; color:#14532d; font-weight:800; font-size:0.9rem;">
            ✅ <strong>Rédaction corrigée :</strong> ${fmtCopyErrMath(item.correction)}
          </div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="btn btn-primary" onclick="nextCopyErrItem()">${copyErrState.idx < total - 1 ? 'Copie suivante →' : 'Voir le bilan 🏆'}</button>
          </div>
        </div>` : ''}`;
  }

  /* ========================================================================
   * 3. ⏱️ RITUEL « 5 QUESTIONS / 5 MINUTES » ENCHAÎNÉES (PLEIN ÉCRAN TBI)
   * ======================================================================== */
  const fiveQState = {
    selectedIds: [], // vide = Mix 4e
    secPerQ: 60,
    questions: [],
    idx: 0,
    secsLeft: 60,
    running: false,
    paused: false,
    showSummary: false,
    timerId: null
  };

  function stopFiveQTimer() {
    if (fiveQState.timerId) { clearInterval(fiveQState.timerId); fiveQState.timerId = null; }
  }

  function openFiveQSetupModal() {
    renderFiveQSetupModal();
    const m = document.getElementById('fiveQModal');
    if (m) m.classList.add('open');
  }
  function closeFiveQSetupModal() {
    const m = document.getElementById('fiveQModal');
    if (m) m.classList.remove('open');
  }

  function toggleFiveQChapter(chId) {
    const idx = fiveQState.selectedIds.indexOf(chId);
    if (idx !== -1) fiveQState.selectedIds.splice(idx, 1);
    else {
      if (fiveQState.selectedIds.length >= 3) fiveQState.selectedIds.shift();
      fiveQState.selectedIds.push(chId);
    }
    renderFiveQSetupModal();
  }

  function launchFiveQRitual() {
    const chapters = getChapters();
    const poolCh = fiveQState.selectedIds.length
      ? chapters.filter(c => fiveQState.selectedIds.includes(c.id))
      : chapters;
    const gens = [];
    poolCh.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) {
        ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, fn }));
      }
    });
    const qs = [];
    let guard = 0;
    while (qs.length < 5 && guard < 60 && gens.length) {
      guard++;
      const g = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = g.fn();
        if (it && it.question && it.answer) {
          qs.push({ chTitle: g.chTitle, cat: it.category || g.chTitle, question: it.question, answer: String(it.answer), detail: it.detail || '' });
        }
      } catch (e) {}
    }
    if (!qs.length) return;

    closeFiveQSetupModal();
    fiveQState.questions = qs;
    fiveQState.idx = 0;
    fiveQState.secsLeft = fiveQState.secPerQ;
    fiveQState.running = true;
    fiveQState.paused = false;
    fiveQState.showSummary = false;

    let ov = document.getElementById('fiveQOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'fiveQOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:350; background:#0f172a; color:#f8fafc; flex-direction:column;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    startFiveQTick();
    renderFiveQOverlay();
  }

  function startFiveQTick() {
    stopFiveQTimer();
    fiveQState.timerId = setInterval(() => {
      if (!fiveQState.running || fiveQState.paused || fiveQState.showSummary) return;
      fiveQState.secsLeft--;
      if (fiveQState.secsLeft <= 0) {
        beep(660, 0.2);
        if (fiveQState.idx < fiveQState.questions.length - 1) {
          fiveQState.idx++;
          fiveQState.secsLeft = fiveQState.secPerQ;
        } else {
          fiveQState.showSummary = true;
          stopFiveQTimer();
          beep(880, 0.3);
        }
      }
      renderFiveQOverlay();
    }, 1000);
  }

  function closeFiveQOverlay() {
    stopFiveQTimer();
    fiveQState.running = false;
    const ov = document.getElementById('fiveQOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderFiveQOverlay() {
    const ov = document.getElementById('fiveQOverlay');
    if (!ov || !fiveQState.running) return;

    if (fiveQState.showSummary) {
      ov.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 22px; background:rgba(15,23,42,0.96); border-bottom:1px solid rgba(148,163,184,0.3);">
          <strong style="font-size:1.05rem;">✅ CORRECTION EXPRESS — 5 QUESTIONS / 5 MINUTES</strong>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-primary" onclick="launchFiveQRitual()">🔄 Nouvelle série</button>
            <button type="button" class="btn btn-ghost" onclick="closeFiveQOverlay()">✕ Quitter (Échap)</button>
          </div>
        </div>
        <div style="flex:1; overflow-y:auto; padding:22px 30px; display:flex; flex-direction:column; gap:12px; max-width:1100px; width:100%; margin:0 auto;">
          ${fiveQState.questions.map((q, i) => `
            <div style="background:#ffffff; color:#0f172a; border-radius:14px; padding:14px 18px; display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; border-left:6px solid #16a34a;">
              <div style="flex:1; min-width:260px;">
                <div style="font-size:0.78rem; font-weight:900; color:#4f46e5;">Q${i + 1} • ${esc(q.cat)}</div>
                <div style="font-size:1.12rem; font-weight:800; margin-top:2px;">${q.question}</div>
              </div>
              <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:11px; padding:8px 16px; text-align:right; min-width:160px;">
                <div style="font-size:1.25rem; font-weight:900; color:#14532d;">${q.answer}</div>
                ${q.detail ? `<div style="font-size:0.78rem; color:#166534; font-weight:700;">${q.detail}</div>` : ''}
              </div>
            </div>`).join('')}
        </div>`;
      return;
    }

    const q = fiveQState.questions[fiveQState.idx];
    const pct = Math.max(0, Math.round((fiveQState.secsLeft / Math.max(1, fiveQState.secPerQ)) * 100));
    const urgent = fiveQState.secsLeft <= 10;

    ov.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 22px; background:rgba(15,23,42,0.96); border-bottom:1px solid rgba(148,163,184,0.3);">
        <div style="display:flex; align-items:center; gap:12px;">
          <strong style="font-size:1.05rem;">⏱️ 5 QUESTIONS / 5 MINUTES</strong>
          <span style="background:#f59e0b; color:#0f172a; padding:3px 12px; border-radius:999px; font-weight:900; font-size:0.86rem;">Question ${fiveQState.idx + 1} / ${fiveQState.questions.length}</span>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button type="button" class="btn btn-ghost" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('fiveQStageTxt'), this)">🔊 Lire</button>
          <button type="button" class="btn btn-ghost" onclick="fiveQTogglePause()">${fiveQState.paused ? '▶️ Reprendre' : '⏸️ Pause'}</button>
          <button type="button" class="btn btn-ghost" onclick="fiveQNextNow()">⏭️ ${fiveQState.idx < 4 ? 'Suivante' : 'Corrigé'}</button>
          <button type="button" class="btn btn-ghost" onclick="closeFiveQOverlay()">✕ Quitter</button>
        </div>
      </div>

      <div style="height:10px; background:rgba(255,255,255,0.14); width:100%;">
        <div style="height:100%; width:${pct}%; background:${urgent ? '#ef4444' : 'linear-gradient(90deg,#38bdf8,#4ade80)'}; transition:width 0.9s linear;"></div>
      </div>

      <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:26px 36px; gap:20px;">
        <div style="font-family:monospace; font-size:clamp(2.4rem, 5vw, 3.6rem); font-weight:900; padding:6px 26px; border-radius:16px; background:${urgent ? '#dc2626' : '#1e293b'}; color:#ffffff; border:2px solid ${urgent ? '#fca5a5' : '#475569'};">
          ⏱️ ${String(Math.floor(fiveQState.secsLeft / 60)).padStart(2, '0')}:${String(fiveQState.secsLeft % 60).padStart(2, '0')}
        </div>
        <div style="width:100%; max-width:1020px; background:#ffffff; color:#0f172a; border-radius:22px; padding:32px 36px; box-shadow:0 24px 60px rgba(0,0,0,0.45); text-align:center;">
          <div style="font-size:0.9rem; font-weight:900; color:#4f46e5; text-transform:uppercase; margin-bottom:10px;">${esc(q.cat)}</div>
          <div id="fiveQStageTxt" style="font-size:clamp(1.5rem, 3.2vw, 2.3rem); font-weight:900; line-height:1.45;">${q.question}</div>
        </div>
      </div>`;
  }

  function renderFiveQSetupModal() {
    const body = document.getElementById('fiveQModalBody');
    if (!body) return;
    const chapters = getChapters();
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:11px;">
        <div style="font-size:0.86rem; font-weight:700; color:var(--text-secondary);">
          Enchaîne automatiquement <strong>5 questions flash</strong> en plein écran au début du cours, puis affiche la <strong>diapo récapitulative des 5 réponses</strong> pour corriger les ardoises en 30 secondes.
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; font-weight:800; font-size:0.86rem;">
          <span>⏱️ Temps par question :</span>
          ${[30, 45, 60].map(s => `<button type="button" class="btn ${fiveQState.secPerQ === s ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px;" onclick="fiveQSetSec(${s})">${s} sec</button>`).join('')}
        </div>
        <div>
          <div style="font-size:0.82rem; font-weight:900; margin-bottom:6px;">📚 Thèmes (${fiveQState.selectedIds.length ? fiveQState.selectedIds.length + '/3 chapitres choisis' : '🔀 Mix automatique sur tout le programme 4e'}) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(205px, 1fr)); gap:6px; max-height:220px; overflow-y:auto; padding:4px;">
            ${chapters.map(ch => {
              const on = fiveQState.selectedIds.includes(ch.id);
              return `<button type="button" onclick="toggleFiveQChapter('${ch.id}')" style="text-align:left; padding:6px 9px; border-radius:9px; border:1.5px solid ${on ? '#4f46e5' : 'var(--border-color)'}; background:${on ? '#eef2ff' : 'var(--bg-subtle)'}; color:${on ? '#1e1b4b' : 'var(--text-main)'}; font-weight:800; font-size:0.78rem; cursor:pointer; font-family:inherit;">${on ? '✅' : '⬜'} ${esc(ch.tag)} — ${esc(ch.title)}</button>`;
            }).join('')}
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:10px 20px; font-size:0.95rem;" onclick="launchFiveQRitual()">🚀 Lancer le 5 Questions / 5 Minutes (Plein écran)</button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 4. 📈 « MON BILAN DE PROGRÈS » IMPRIMABLE (PORTAIL ÉLÈVES — A4 PROPRE)
   * ======================================================================== */
  function collectStudentReportData() {
    const exList = (typeof EXERCICEURS !== 'undefined' && Array.isArray(EXERCICEURS)) ? EXERCICEURS : [];
    const readStats = (id) => (typeof window.readLocalExStats === 'function') ? window.readLocalExStats(id) : { xp: 0, bestScore: 0 };

    let totalXp = 0;
    const rows = exList.map(ex => {
      const s = readStats(ex.id);
      totalXp += s.xp;
      return { title: ex.title || ex.id, xp: s.xp, best: s.bestScore };
    });

    const bonusModules = [
      { id: 'ex_automatismes_4e', title: '⚡ Automatismes 4e' },
      { id: 'ex_dnb_auto', title: '🎓 Épreuve DNB /6' },
      { id: 'ex_ds_blanc_4e', title: '📝 DS Blanc Express (/20)' },
      { id: 'ex_vrai_faux_4e', title: '⚡ Vrai ou Faux Éclair' },
      { id: 'ex_tache_complexe_4e', title: '🧩 Tâches Complexes Guidées' },
      { id: 'ex_balance_eq_4e', title: '⚖️ Balance d’Équations' },
      { id: 'ex_copie_eleve_4e', title: '🔍 Copie d’Élève (Erreurs)' },
      { id: 'ex_prepare_ds', title: '📘 Je prépare mon D.S. (Mode Seul)' },
      { id: 'ex_prepare_ds_repair', title: '🛠️ Micro-questions de réparation' },
      { id: 'ex_ds_blanc_hybride', title: '📝 D.S. Blancs Hybrides (A/B)' },
      { id: 'ex_tache_complexe', title: '🧠 Tâches Complexes (38 défis)' },
      { id: 'ex_devoir_commun_50', title: '📄 Devoirs Communs 4e (/50)' }
    ];
    const bonusRows = bonusModules.map(b => {
      const s = readStats(b.id);
      totalXp += s.xp;
      return { title: b.title, xp: s.xp, best: s.bestScore };
    });

    let fcMastered = 0;
    try {
      const m = JSON.parse(localStorage.getItem('ph_maths4e_fc_mastery_v1') || '{}') || {};
      fcMastered = Object.values(m).filter(v => v === 3).length;
    } catch (e) {}

    let errPending = 0;
    try {
      const arr = JSON.parse(localStorage.getItem('ph_maths4e_error_notebook_v1') || '[]') || [];
      errPending = Array.isArray(arr) ? arr.length : 0;
    } catch (e) {}

    const rank = (typeof window.getRankFromXp === 'function') ? window.getRankFromXp(totalXp) : 'Apprenti 4e';
    const doneEx = rows.filter(r => r.xp > 0 || r.best > 0).length;
    const adv = (typeof window.getAdventureSummary === 'function') ? window.getAdventureSummary() : { totalStars: 0, maxStars: 57, badgesUnlocked: 0, totalBadges: 12 };
    const prepDs = { soloDone: 0, soloOk: 0, dsCount: 0, dsAvg20: null, tcCount: 0, dcBest50: null, dcCount: 0, chRows: [] };
    try {
      const pMap = JSON.parse(localStorage.getItem('ph_maths4e_prepare_ds_v1') || '{}') || {};
      const dsVals = [];
      Object.keys(pMap).forEach(cid => {
        const c = pMap[cid] || {};
        let cD = 0, cO = 0;
        Object.values(c.parts || {}).forEach(p => { cD += Number(p && p.done) || 0; cO += Number(p && p.ok) || 0; });
        prepDs.soloDone += cD; prepDs.soloOk += cO;
        const tcN = (c.tcDone ? 1 : 0) + (c.tc2Done ? 1 : 0);
        prepDs.tcCount += tcN;
        const hasN = c.dsNote !== null && c.dsNote !== undefined && !isNaN(Number(c.dsNote));
        if (hasN) { prepDs.dsCount++; dsVals.push(Number(c.dsNote)); }
        if (cD > 0 || hasN || tcN > 0) {
          const chObj = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS.find(x => x.id === cid) : null;
          const chLabel = chObj ? `${chObj.tag} — ${chObj.title}` : cid;
          prepDs.chRows.push({ cid, label: chLabel, done: cD, ok: cO, dsNote: hasN ? Number(c.dsNote) : null, dsSub: c.dsSub || 'A', tcN });
        }
      });
      if (dsVals.length) prepDs.dsAvg20 = Math.round((dsVals.reduce((a, b) => a + b, 0) / dsVals.length) * 10) / 10;
      const dcMap = JSON.parse(localStorage.getItem('ph_maths4e_dc50_v1') || '{}') || {};
      const dcVals = Object.values(dcMap).map(Number).filter(v => !isNaN(v) && v > 0);
      prepDs.dcCount = dcVals.length;
      if (dcVals.length) prepDs.dcBest50 = Math.max(...dcVals);
    } catch (e) {}
    return { totalXp, rank, doneEx, totalEx: rows.length, rows, bonusRows, fcMastered, errPending, adv, prepDs };
  }

  function openStudentProgressReport() {
    let ov = document.getElementById('stuReportOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'stuReportOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:360; background:rgba(15,23,42,0.72); align-items:center; justify-content:center; padding:16px;';
      document.body.appendChild(ov);
    }
    const d = collectStudentReportData();
    ov.style.display = 'flex';
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:780px; width:100%; max-height:88vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.4); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📈 Mon Bilan de Progrès — Maths 4<sup>e</sup></strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeStudentProgressReport()">✕ Fermer</button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:8px;">
          <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:11px; padding:10px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#4338ca;">RANG ACTUEL</div>
            <div style="font-size:1rem; font-weight:900; color:#1e1b4b; margin-top:3px;">${esc(d.rank)}</div>
          </div>
          <div style="background:#fef3c7; border:1.5px solid #fcd34d; border-radius:11px; padding:10px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#92400e;">EXPÉRIENCE</div>
            <div style="font-size:1.15rem; font-weight:900; color:#78350f; margin-top:3px;">⭐ ${d.totalXp} XP</div>
          </div>
          <div style="background:#dcfce7; border:1.5px solid #86efac; border-radius:11px; padding:10px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#166534;">EXERCISEURS</div>
            <div style="font-size:1.15rem; font-weight:900; color:#14532d; margin-top:3px;">${d.doneEx} / ${d.totalEx}</div>
          </div>
          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:11px; padding:10px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#475569;">FLASHCARDS / ERREURS</div>
            <div style="font-size:0.95rem; font-weight:900; color:#0f172a; margin-top:3px;">🧠 ${d.fcMastered} • 📓 ${d.errPending}</div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:0.84rem;">
          <div style="border:1.5px solid #e2e8f0; border-radius:12px; padding:10px 12px;">
            <strong style="color:#1e3a8a;">🎮 Mes Exerciseurs</strong>
            <div style="margin-top:6px; display:flex; flex-direction:column; gap:4px;">
              ${d.rows.map(r => `<div style="display:flex; justify-content:space-between;"><span>${esc(r.title)}</span><strong>${r.best ? r.best + ' %' : '—'}</strong></div>`).join('')}
            </div>
          </div>
          <div style="border:1.5px solid #e2e8f0; border-radius:12px; padding:10px 12px;">
            <strong style="color:#1e3a8a;">👑 Mes Défis &amp; Ateliers</strong>
            <div style="margin-top:6px; display:flex; flex-direction:column; gap:4px;">
              ${d.bonusRows.map(r => `<div style="display:flex; justify-content:space-between;"><span>${esc(r.title)}</span><strong>${r.xp > 0 ? r.xp + ' XP' : '—'}</strong></div>`).join('')}
            </div>
          </div>
        </div>

        ${(d.prepDs && (d.prepDs.chRows.length || d.prepDs.dcCount)) ? `
          <div style="background:#f5f3ff; border:1.5px solid #c4b5fd; border-left:5px solid #6d28d9; border-radius:12px; padding:10px 12px; font-size:0.83rem;">
            <strong style="color:#4c1d95;">📘 Mon suivi « Je prépare mon D.S. », Tâches Complexes &amp; Devoirs Communs</strong>
            <div style="display:flex; gap:10px; flex-wrap:wrap; margin:5px 0; font-weight:800; color:#1e1b4b;">
              <span>✅ Exos seul : ${d.prepDs.soloOk}/${d.prepDs.soloDone}</span>
              <span>📝 D.S. blancs : ${d.prepDs.dsAvg20 !== null ? `moy. ${String(d.prepDs.dsAvg20).replace('.', ',')}/20 (${d.prepDs.dsCount})` : '—'}</span>
              <span>🧠 Tâches complexes : ${d.prepDs.tcCount}/38</span>
              <span>📄 Devoir Commun : ${d.prepDs.dcBest50 !== null ? `meilleur ${String(d.prepDs.dcBest50).replace('.', ',')}/50` : '—'}</span>
            </div>
            ${d.prepDs.chRows.length ? `<div style="display:flex; flex-wrap:wrap; gap:5px;">${d.prepDs.chRows.map(c => `<span style="background:#ffffff; border:1px solid #ddd6fe; border-radius:7px; padding:2px 8px; font-size:0.75rem; font-weight:800;">${esc(c.label || c.cid)} : ${c.ok}/${c.done}${c.dsNote !== null ? ` • D.S. ${String(c.dsNote).replace('.', ',')}/20` : ''}${c.tcN ? ` • 🧠 ${c.tcN}/2` : ''}</span>`).join('')}</div>` : ''}
          </div>` : ''}
        ${window.PH_SOCLE6 && window.PH_SOCLE6.renderWidgetHtml ? `<div style="border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 12px;"><strong style="font-size:0.84rem; color:#1e3a8a; display:block; margin-bottom:6px;">🎓 Mes 6 Compétences du Socle (Échelle LSU)</strong>${window.PH_SOCLE6.renderWidgetHtml(null, { compact: true })}</div>` : ''}
        ${window.PH_HEATMAP && window.PH_HEATMAP.renderHtml ? window.PH_HEATMAP.renderHtml(null, { weeks: 12, compact: false }) : ''}

        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn-secondary" style="padding:9px 14px;" onclick="closeStudentProgressReport(); window.PH_V245 && window.PH_V245.openMementoPdf(false);">📖 Mémento de Poche 4e (PDF)</button>
          <button type="button" class="btn btn-secondary" style="padding:9px 14px;" onclick="closeStudentProgressReport(); window.PH_LIVRET_264 && window.PH_LIVRET_264.open({scope:'unlocked'});">☀️ Cahier de Vacances (PDF)</button>
          <button type="button" class="btn btn-primary" style="padding:9px 18px;" onclick="printStudentProgressReport()">🖨️ Imprimer mon bilan (A4 — Cahier / Parents)</button>
        </div>
      </div>`;
  }

  function closeStudentProgressReport() {
    const ov = document.getElementById('stuReportOverlay');
    if (ov) ov.style.display = 'none';
  }

  function printStudentProgressReport() {
    const d = collectStudentReportData();
    const today = new Date().toLocaleDateString('fr-FR');
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Mon Bilan de Progrès — Maths 4e</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 12mm; font-size: 10pt; line-height: 1.4; }
        .hdr { background: linear-gradient(135deg,#0f172a,#1e3a8a); color:#fff; border-radius: 12px; padding: 12px 16px; display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px; }
        .kpi { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom: 12px; }
        .kpi-card { background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:9px; padding:8px; text-align:center; }
        table { width:100%; border-collapse:collapse; margin-bottom: 12px; font-size:9.2pt; }
        th, td { border:1.3px solid #334155; padding:5px 8px; text-align:left; }
        th { background:#e2e8f0; font-weight:900; }
        .sign { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-top:14px; }
        .sign-box { border:1.3px dashed #64748b; border-radius:9px; padding:10px; min-height:58px; font-size:8.8pt; color:#475569; }
        .no-print { text-align:right; margin-bottom:10px; }
        @media print { .no-print { display:none !important; } }
      </style></head><body>
      <div class="no-print"><button onclick="window.print()" style="padding:8px 16px; font-weight:900; background:#2563eb; color:#fff; border:none; border-radius:8px; cursor:pointer;">🖨️ Imprimer / Enregistrer en PDF</button></div>
      <div class="hdr">
        <div>
          <div style="font-size:14pt; font-weight:900;">📈 Mon Bilan de Progrès — Mathématiques 4<sup>e</sup></div>
          <div style="font-size:9pt; color:#cbd5e1;">Collège Paul Hermann • Édité le ${esc(today)}</div>
        </div>
        <div style="background:#f59e0b; color:#0f172a; font-weight:900; padding:4px 12px; border-radius:999px; font-size:9pt;">${esc(d.rank)}</div>
      </div>
      <div style="margin-bottom:10px; font-weight:800;">👤 Prénom &amp; Nom : _______________________________ &nbsp;&nbsp; 🏫 Classe : 4<sup>e</sup> ___</div>
      <div class="kpi">
        <div class="kpi-card"><div style="font-size:7.8pt; color:#475569; font-weight:800;">XP CUMULÉS</div><div style="font-size:13pt; font-weight:900;">⭐ ${d.totalXp}</div></div>
        <div class="kpi-card"><div style="font-size:7.8pt; color:#475569; font-weight:800;">EXERCISEURS</div><div style="font-size:13pt; font-weight:900;">${d.doneEx} / ${d.totalEx}</div></div>
        <div class="kpi-card"><div style="font-size:7.8pt; color:#475569; font-weight:800;">FLASHCARDS MAÎTRISÉES</div><div style="font-size:13pt; font-weight:900;">🧠 ${d.fcMastered}</div></div>
        <div class="kpi-card"><div style="font-size:7.8pt; color:#475569; font-weight:800;">CARTE AVENTURE &amp; BADGES</div><div style="font-size:11.5pt; font-weight:900;">⭐ ${d.adv.totalStars}/${d.adv.maxStars} • 🏅 ${d.adv.badgesUnlocked}/${d.adv.totalBadges}</div></div>
      </div>
      <table>
        <thead><tr><th>🎮 Exerciseurs interactifs 4e</th><th style="width:90px; text-align:center;">XP</th><th style="width:120px; text-align:center;">Meilleur score</th></tr></thead>
        <tbody>${d.rows.map(r => `<tr><td>${esc(r.title)}</td><td style="text-align:center;">${r.xp}</td><td style="text-align:center; font-weight:800;">${r.best ? r.best + ' %' : 'À démarrer'}</td></tr>`).join('')}</tbody>
      </table>
      <table>
        <thead><tr><th>👑 Défis &amp; Ateliers d’autonomie</th><th style="width:90px; text-align:center;">XP</th><th style="width:120px; text-align:center;">Meilleur score</th></tr></thead>
        <tbody>${d.bonusRows.map(r => `<tr><td>${esc(r.title)}</td><td style="text-align:center;">${r.xp}</td><td style="text-align:center; font-weight:800;">${r.best ? r.best + ' %' : 'À démarrer'}</td></tr>`).join('')}</tbody>
      </table>
      ${(d.prepDs && (d.prepDs.chRows.length || d.prepDs.dcCount)) ? `
        <table>
          <thead><tr><th>📘 Je prépare mon D.S. — Chapitre</th><th style="width:110px; text-align:center;">Exos seul</th><th style="width:120px; text-align:center;">D.S. Blanc /20</th><th style="width:110px; text-align:center;">Tâches (/2)</th></tr></thead>
          <tbody>
            ${d.prepDs.chRows.map(c => `<tr><td>${esc(c.label || c.cid)}</td><td style="text-align:center;">${c.ok}/${c.done}</td><td style="text-align:center;">${c.dsNote !== null ? `${String(c.dsNote).replace('.', ',')}/20 (${esc(c.dsSub)})` : '—'}</td><td style="text-align:center;">${c.tcN}/2</td></tr>`).join('')}
            ${d.prepDs.dcBest50 !== null ? `<tr><td><strong>📄 Devoir Bilan Commun 4e</strong></td><td colspan="3" style="text-align:center;"><strong>Meilleur score : ${String(d.prepDs.dcBest50).replace('.', ',')} / 50 (${d.prepDs.dcCount} épreuve${d.prepDs.dcCount > 1 ? 's' : ''})</strong></td></tr>` : ''}
          </tbody>
        </table>` : ''}
      <div class="sign">
        <div class="sign-box"><strong>Signature des parents :</strong></div>
        <div class="sign-box"><strong>Mot / Visa du professeur :</strong></div>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (fiveQState.running) closeFiveQOverlay();
      closeStudentProgressReport();
    }
  });

  // Auto-registration in Ctrl+K Command Palette (no more editing v145_modules.js in future!)
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_bal',   cat: '⚖️ Atelier', icon: '⚖️', label: 'Balance d’Équations interactive (TBI)', kw: 'balance equation resoudre membre x', run: openBalanceEqModal });
    window.registerCmdTool({ id: 'tool_cerr',  cat: '🔍 Rituel',  icon: '🔍', label: 'Copie d’Élève : Trouve la ligne fausse (36 • par thème)', kw: 'copie eleve erreur ligne fausse corriger', run: openCopyErrModal });
    window.registerCmdTool({ id: 'tool_fiveq', cat: '⏱️ Rituel',  icon: '⏱️', label: '5 Questions / 5 Minutes enchaînées (Plein écran TBI)', kw: '5 questions 5 minutes chrono auto debut heure', run: openFiveQSetupModal });
  }

  // Expose minimal clean API on window
  window.openBalanceEqModal = openBalanceEqModal;
  window.closeBalanceEqModal = closeBalanceEqModal;
  window.startBalanceEq = startBalanceEq;
  window.newBalanceEq = newBalanceEq;
  window.applyBalanceOp = applyBalanceOp;
  window.copyBalCode = copyBalCode;

  window.openCopyErrModal = openCopyErrModal;
  window.closeCopyErrModal = closeCopyErrModal;
  window.startCopyErr = startCopyErr;
  window.pickCopyErrLine = pickCopyErrLine;
  window.pickCopyErrWhy = pickCopyErrWhy;
  window.nextCopyErrItem = nextCopyErrItem;
  window.copyErrCode = copyErrCode;
  window.setCopyErrTheme = setCopyErrTheme;
  window.shuffleCopyErrList = shuffleCopyErrList;

  window.openFiveQSetupModal = openFiveQSetupModal;
  window.closeFiveQSetupModal = closeFiveQSetupModal;
  window.toggleFiveQChapter = toggleFiveQChapter;
  window.fiveQSetSec = (s) => { fiveQState.secPerQ = s; renderFiveQSetupModal(); };
  window.launchFiveQRitual = launchFiveQRitual;
  window.closeFiveQOverlay = closeFiveQOverlay;
  window.fiveQTogglePause = () => { fiveQState.paused = !fiveQState.paused; renderFiveQOverlay(); };
  window.fiveQNextNow = () => {
    if (fiveQState.idx < fiveQState.questions.length - 1) {
      fiveQState.idx++;
      fiveQState.secsLeft = fiveQState.secPerQ;
    } else {
      fiveQState.showSummary = true;
      stopFiveQTimer();
    }
    renderFiveQOverlay();
  };

  window.openStudentProgressReport = openStudentProgressReport;
  window.closeStudentProgressReport = closeStudentProgressReport;
  window.printStudentProgressReport = printStudentProgressReport;
})();;
/* --- END js/v158_modules.js --- */
