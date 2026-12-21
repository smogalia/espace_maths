/* ==========================================================================
 * PACK v270 — COLLÈGE PAUL HERMANN (Maths 4e)
 * Partagé entre index.html (TBI Prof) et eleves.html (Portail Élèves)
 *   1. 📅 Plan de Révision « Prochain Contrôle / DS » (lié à access_control.nextExam)
 *   2. 🃏 Générateur de Flashcards Papier A4 à découper (Pliable 1 face & Recto-Verso Miroir)
 *      • 60 Cartes Formules & Méthodes 4e (fractions .frac) + 114 Cartes DNL FR ⇄ EN
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const CH_TO_MANIP = {
    'produit-en-croix': 'propgraph', 'pythagore': 'pythagore', 'nombres-relatifs': 'tokens',
    'fractions': 'frac_cutter', 'calcul-litteral-equations': 'eqbal', 'puissances': 'scale_pow10',
    'thales': 'thales', 'statistiques': 'medetendue', 'probabilites': 'probas',
    'espace-volumes': 'patrons_3d', 'cosinus': 'trigocercle', 'transformations': 'trans',
    'grandeurs-composees': 'vitesse', 'arithmetique': 'carrelage', 'triangles-egaux': 'triangles_egaux',
    'notion-fonction': 'fonctions', 'milieux-cercle-circonscrit': 'cercle',
    'pensee-informatique-scratch': 'prog_factory', 'modeles-en-barres': 'barres'
  };

  /* ==========================================================================
   * 1. 📅 BANDEAU COMPTE À REBOURS + MODALE « PLAN RÉVISION PROCHAIN CONTRÔLE »
   * ========================================================================== */
  function _computeDaysLeft(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
    const parts = isoDate.split('-').map(Number);
    const target = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function _formatDateFr(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
    const p = isoDate.split('-').map(Number);
    const d = new Date(p[0], p[1] - 1, p[2], 12, 0, 0);
    return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function getNextExamBannerHtml() {
    const ex = (window.PH_ACCESS && window.PH_ACCESS.getNextExam) ? window.PH_ACCESS.getNextExam() : null;
    if (!ex || !ex.active || !ex.title) return '';
    const dLeft = _computeDaysLeft(ex.date);
    if (dLeft !== null && dLeft < -2) return ''; // Auto-masqué 2 jours après le DS

    const urgency = dLeft === null ? 'info' : (dLeft <= 1 ? 'urgent' : (dLeft <= 5 ? 'soon' : 'info'));
    const pillTxt = dLeft === null
      ? '📅 CONTRÔLE ANNONCÉ'
      : (dLeft < 0 ? '✅ CONTRÔLE PASSÉ' : (dLeft === 0 ? '🔥 JOUR J !' : (dLeft === 1 ? '⏰ DEMAIN (J−1)' : `⏳ J−${dLeft}`)));
    const dateFr = _formatDateFr(ex.date);
    const chList = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const chNames = (ex.chapters || []).map(cid => {
      const c = chList.find(x => x.id === cid);
      return c ? c.tag : '';
    }).filter(Boolean);

    return `
      <div class="ph-next-exam-banner is-${urgency}" role="region" aria-label="Prochain contrôle">
        <div style="display:flex; align-items:center; gap:9px; flex-wrap:wrap; flex:1; min-width:220px;">
          <span class="ph-ne-pill">${esc(pillTxt)}</span>
          <div>
            <div style="font-size:0.92rem; font-weight:900; line-height:1.25;">${esc(ex.title)}${dateFr ? ` <span style="font-weight:700; opacity:0.86;">(${esc(dateFr)})</span>` : ''}</div>
            ${chNames.length ? `<div style="font-size:0.75rem; font-weight:700; opacity:0.86;">Au programme : ${esc(chNames.join(' • '))}</div>` : ''}
          </div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.8rem; font-weight:900;" onclick="window.PH_V270 && window.PH_V270.openExamPlan()">🎯 Plan Révision DS →</button>
        </div>
      </div>`;
  }


  const RETRO_LS_KEY = 'ph_maths4e_exam_retro_v1';
  function _getRetroKey(ex) {
    return `${(ex && ex.title) || 'DS_4E'}|${(ex && ex.date) || 'SANS_DATE'}`;
  }
  function _loadRetroMap() {
    try {
      const p = JSON.parse(localStorage.getItem(RETRO_LS_KEY) || '{}');
      return (p && typeof p === 'object') ? p : {};
    } catch (e) { return {}; }
  }
  function _saveRetroMap(m) {
    try {
      localStorage.setItem(RETRO_LS_KEY, JSON.stringify(m));
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
    } catch (e) {}
  }
  function _toggleRetroStep(examKey, stepId) {
    const all = _loadRetroMap();
    if (!all[examKey] || typeof all[examKey] !== 'object') all[examKey] = {};
    all[examKey][stepId] = !all[examKey][stepId];
    _saveRetroMap(all);
    openExamRevisionPlanModal();
  }
  function _printRetroPlanPdf(exTitle, dateFr, chNames, steps) {
    const css = `@page{size:A4 portrait;margin:12mm;}body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;margin:0;font-size:10pt;line-height:1.45;}h1{color:#1e3a8a;font-size:16pt;margin:4px 0;}.step{border:1.6px solid #cbd5e1;border-left:5px solid #4f46e5;border-radius:10px;padding:10px 14px;margin-bottom:10px;display:flex;gap:12px;align-items:flex-start;}.chk{width:18px;height:18px;border:2px solid #334155;border-radius:4px;flex-shrink:0;margin-top:2px;}`;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Rétroplanning Révision DS</title><style>${css}</style></head><body>
      <div style="border-bottom:3px solid #1e3a8a;padding-bottom:8px;margin-bottom:12px;">
        <div style="font-size:8.5pt;font-weight:900;color:#4f46e5;text-transform:uppercase;">Collège Paul Hermann • Rétroplanning Révision 4<sup>e</sup> (10–15 min / jour)</div>
        <h1>📅 ${esc(exTitle)} ${dateFr ? `(${esc(dateFr)})` : ''}</h1>
        <div style="font-size:9pt;color:#475569;"><strong>Au programme :</strong> ${esc(chNames.join(' • ') || 'Chapitres ouverts')}</div>
      </div>
      ${steps.map(s => `<div class="step"><div class="chk"></div><div><strong>${esc(s.day)} — ${esc(s.title)} (${esc(s.dur)})</strong><div style="color:#334155;font-size:9pt;margin-top:2px;">${esc(s.desc)}</div></div></div>`).join('')}
    </body></html>`;
    const w = window.open('', '_blank', 'width=820,height=760');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 250); }
  }

  function openExamRevisionPlanModal() {
    const ex = (window.PH_ACCESS && window.PH_ACCESS.getNextExam) ? window.PH_ACCESS.getNextExam() : null;
    let ov = document.getElementById('phExamPlanOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phExamPlanOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:9560; background:rgba(15,23,42,0.84); backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }

    const chList = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const targetIds = (ex && Array.isArray(ex.chapters) && ex.chapters.length)
      ? ex.chapters
      : chList.filter(c => !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(c.id)).slice(0, 4).map(c => c.id);
    const targetChs = targetIds.map(cid => chList.find(c => c.id === cid)).filter(Boolean);
    const dLeft = ex ? _computeDaysLeft(ex.date) : null;
    const dateFr = ex ? _formatDateFr(ex.date) : '';

    ov.innerHTML = `
      <div class="ph-ep-card" style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:740px; width:100%; max-height:92vh; overflow:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:9px;">
          <div>
            <strong style="font-size:1.1rem; color:#1e3a8a;">🎯 Plan de Révision — ${esc((ex && ex.title) || 'Prochain Contrôle 4e')}</strong>
            <div style="font-size:0.78rem; color:#475569; font-weight:700;">
              ${dateFr ? `📅 Prévu le ${esc(dateFr)}${dLeft !== null && dLeft >= 0 ? ` (J−${dLeft})` : ''} • ` : ''}${targetChs.length} chapitre${targetChs.length > 1 ? 's' : ''} au programme
            </div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phExamPlanOverlay').style.display='none'">✕</button>
        </div>

        ${(() => {
          const examKey = _getRetroKey(ex);
          const doneObj = _loadRetroMap()[examKey] || {};
          const firstChId = targetIds[0] || 'pythagore';
          const firstEx = typeof getExForChapterId === 'function' ? getExForChapterId(firstChId) : null;
          const retroSteps = [
            { id: 'j5', day: 'J−5', dur: '10 min', title: 'Relire les Fiches Méthodes & Flashcards Swipe', desc: 'Révise les formules clés et pièges des chapitres du DS.', actLbl: '🃏 Swipe', actJs: `document.getElementById('phExamPlanOverlay').style.display='none'; defisSubTab='fc_swipe'; switchStudentTab('defis'); setTimeout(()=>{ window.PH_SWIPE_FC && window.PH_SWIPE_FC.init('${firstChId}'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#stuSwipeFcWrap'); }, 45);` },
            { id: 'j4', day: 'J−4', dur: '12 min', title: 'Réussir le Défi Interactif de chaque chapitre', desc: 'Valide au moins 5 questions sans erreur par chapitre.', actLbl: '🎯 Défi', actJs: `document.getElementById('phExamPlanOverlay').style.display='none'; window.openChapterDefiDirect && window.openChapterDefiDirect('${firstChId}');` },
            { id: 'j3', day: 'J−3', dur: '12 min', title: 'S’entraîner sur l’Exerciseur & Parcours 10 min', desc: 'Enchaîne les calculs guidés pour gagner en rapidité.', actLbl: '⚡ 10 min', actJs: `document.getElementById('phExamPlanOverlay').style.display='none'; window.PH_EXPRESS_10 && window.PH_EXPRESS_10.open('${firstChId}');` },
            { id: 'j2', day: 'J−2', dur: '10 min', title: 'Déjouer les pièges (Trouve l’erreur / Flashcards papier)', desc: 'Repère les erreurs classiques ou révise sans écran.', actLbl: '🖨️ Cartes A4', actJs: `document.getElementById('phExamPlanOverlay').style.display='none'; window.PH_V270.printFlashcardsPdf({ scope: 'exam', chapters: ${JSON.stringify(targetIds)}, layout: 'fold' });` },
            { id: 'j1', day: 'J−1', dur: '15 min', title: 'Répétition générale en conditions réelles', desc: 'Fais un Mini-Brevet /20 ou un Boss de chapitre sans aide.', actLbl: '📄 Mini-Brevet', actJs: `document.getElementById('phExamPlanOverlay').style.display='none'; defisSubTab='minibrevet'; switchStudentTab('defis'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#defisPanel');` }
          ];
          const doneCnt = retroSteps.filter(s => !!doneObj[s.id]).length;
          const pct = Math.round((doneCnt / retroSteps.length) * 100);
          window._phLastRetroPrint = { title: (ex && ex.title) || 'Prochain Contrôle 4e', dateFr, chNames: targetChs.map(c => c.tag + ' ' + c.title), steps: retroSteps };
          return `
            <div class="ph-retro-box" style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:13px; padding:11px 13px; display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <strong style="font-size:0.88rem; color:#14532d;">📅 Mon Rétroplanning J−5 → J−1 (${doneCnt} / ${retroSteps.length} étapes • ${pct} %)</strong>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="window.PH_V270._printRetro()">🖨️ Planning A4</button>
                  <button type="button" class="btn btn-success" style="padding:4px 9px; font-size:0.74rem; font-weight:900;" onclick="document.getElementById('phExamPlanOverlay').style.display='none'; window.PH_V270.printFlashcardsPdf({ scope: 'exam', chapters: ${JSON.stringify(targetIds)}, layout: 'fold' });">🃏 Flashcards DS</button>
                </div>
              </div>
              <div style="height:7px; background:#bbf7d0; border-radius:999px; overflow:hidden;"><div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#16a34a,#4f46e5);"></div></div>
              <div style="display:flex; flex-direction:column; gap:5px;">
                ${retroSteps.map(s => {
                  const ck = !!doneObj[s.id];
                  return `<div class="ph-retro-row" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; background:#ffffff; border:1.2px solid ${ck ? '#22c55e' : '#cbd5e1'}; border-radius:9px; padding:6px 9px;">
                    <label style="display:flex; align-items:center; gap:7px; cursor:pointer; flex:1; min-width:210px; font-size:0.8rem; font-weight:800; color:${ck ? '#15803d' : '#0f172a'}; text-decoration:${ck ? 'line-through' : 'none'};">
                      <input type="checkbox" ${ck ? 'checked' : ''} onchange="window.PH_V270._toggleRetro('${esc(examKey).replace(/'/g, "\'")}', '${s.id}')">
                      <span><strong>${s.day}</strong> (${s.dur}) : ${esc(s.title)}</span>
                    </label>
                    <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.72rem;" onclick="${s.actJs}">${s.actLbl}</button>
                  </div>`;
                }).join('')}
              </div>
            </div>`;
        })()}

        <div style="display:flex; flex-direction:column; gap:8px;">
          ${targetChs.map((ch, idx) => {
            const exObj = typeof getExForChapterId === 'function' ? getExForChapterId(ch.id) : null;
            const mId = CH_TO_MANIP[ch.id] || 'home';
            return `
              <div class="ph-ep-row" style="background:#f8fafc; border:1.5px solid #cbd5e1; border-left:5px solid #4f46e5; border-radius:13px; padding:10px 13px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                  <div style="font-size:0.72rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Chapitre ${idx + 1} / ${targetChs.length}</div>
                  <strong style="font-size:0.95rem; color:#0f172a;">${esc(ch.tag)} — ${esc(ch.title)}</strong>
                </div>
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.76rem;" onclick="document.getElementById('phExamPlanOverlay').style.display='none'; openStudentMethod('${ch.id}')">📖 Fiche</button>
                  <button type="button" class="btn btn-success" style="padding:5px 9px; font-size:0.76rem;" onclick="document.getElementById('phExamPlanOverlay').style.display='none'; window.PH_EXPRESS_10 && window.PH_EXPRESS_10.open('${ch.id}')">⚡ 10 min</button>
                  ${exObj && typeof buildStudentExUrl === 'function' ? `<a class="btn btn-primary" style="padding:5px 9px; font-size:0.76rem; text-decoration:none;" href="${esc(buildStudentExUrl(exObj.file))}">🎮 Exos</a>` : ''}
                  <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.76rem;" onclick="document.getElementById('phExamPlanOverlay').style.display='none'; window.openManipLab && window.openManipLab('${mId}')">🧱 Manip</button>
                  <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.76rem;" onclick="document.getElementById('phExamPlanOverlay').style.display='none'; defisSubTab='fc_swipe'; switchStudentTab('defis'); setTimeout(()=>{ window.PH_SWIPE_FC && window.PH_SWIPE_FC.init('${ch.id}'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#stuSwipeFcWrap'); }, 45);">🃏 Swipe</button>
                </div>
              </div>`;
          }).join('')}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-top:1px solid #e2e8f0; padding-top:9px;">
          <button type="button" class="btn btn-primary" style="padding:7px 14px; font-size:0.82rem; font-weight:900;" onclick="document.getElementById('phExamPlanOverlay').style.display='none'; defisSubTab='minibrevet'; switchStudentTab('defis'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#defisPanel');">📄 Tester mes acquis (Mini-Brevet /20)</button>
          <button type="button" class="btn btn-secondary" style="padding:7px 12px; font-size:0.8rem;" onclick="document.getElementById('phExamPlanOverlay').style.display='none'; window.PH_V245 && window.PH_V245.openMementoPdf(false);">📖 Mémento de Poche (PDF)</button>
        </div>
      </div>`;
    ov.style.display = 'flex';
  }

  /* ==========================================================================
   * 2. 🃏 GÉNÉRATEUR DE FLASHCARDS PAPIER A4 À DÉCOUPER (PLIABLE & RECTO-VERSO)
   * ========================================================================== */
  function _getCardsForPdf(opts) {
    const scope = (opts && opts.scope) || 'unlocked';
    const isTeacher = !!(document.getElementById('viewHub') || document.getElementById('hubHomeView'));
    const chList = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const chTagById = {};
    chList.forEach(c => { chTagById[c.id] = `${c.tag} • ${c.title}`; });

    if (scope === 'dnl') {
      const byCh = (window.PH_DNL_LEX && window.PH_DNL_LEX.BY_CHAPTER) ? window.PH_DNL_LEX.BY_CHAPTER : {};
      const out = [];
      Object.keys(byCh).forEach(cid => {
        const ok = isTeacher || !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(cid);
        if (!ok) return;
        const entry = byCh[cid];
        (entry.terms || []).slice(0, 4).forEach(t => {
          out.push({
            badge: `🇬🇧 DNL • ${entry.enTitle}`,
            q: `<div style="font-size:11.5pt; font-weight:900; color:#1e3a8a;">${esc(t.en)}</div><div style="font-size:8pt; color:#64748b; margin-top:4px;">Comment dit-on en français ?</div>`,
            a: `<div style="font-size:11pt; font-weight:900; color:#14532d;">🇫🇷 ${esc(t.fr)}</div><div style="font-size:8pt; color:#334155; margin-top:3px;">🇬🇧 ${esc(t.en)}</div>`
          });
        });
      });
      return { title: 'Flashcards Bilingues DNL (EN ⇄ FR)', cards: out.slice(0, 32) };
    }

    // Source : SWIPE_FC_60 (déjà aérées avec vraies fractions .frac) ou repli sur FLASHCARDS_4E
    let rawCards = (window.PH_SWIPE_FC && Array.isArray(window.PH_SWIPE_FC.cards)) ? window.PH_SWIPE_FC.cards : [];
    if (!rawCards.length && typeof FLASHCARDS_4E !== 'undefined' && Array.isArray(FLASHCARDS_4E)) {
      rawCards = FLASHCARDS_4E;
    }

    let filtered = rawCards;
    let title = 'Flashcards Formules & Méthodes 4e';
    if (scope === 'exam' && opts && Array.isArray(opts.chapters) && opts.chapters.length) {
      const set = new Set(opts.chapters);
      filtered = rawCards.filter(c => set.has(c.ch));
      title = 'Flashcards Ciblées — Prochain Contrôle';
    } else if (scope === 'chapter' && opts && opts.chapterId) {
      filtered = rawCards.filter(c => c.ch === opts.chapterId);
      title = `Flashcards — ${chTagById[opts.chapterId] || opts.chapterId}`;
    } else if (scope === 'unlocked' && !isTeacher) {
      filtered = rawCards.filter(c => !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(c.ch));
      title = 'Flashcards — Chapitres ouverts pour ma classe';
    } else {
      title = 'Pack Complet — 60 Flashcards Maths 4e';
    }
    if (!filtered.length) filtered = rawCards.slice(0, 16);

    const ff = (html) => (typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(html) : html);
    return {
      title,
      cards: filtered.map(c => ({
        badge: chTagById[c.ch] || 'Maths 4e',
        q: ff(c.q),
        a: ff(c.a)
      }))
    };
  }

  function printFlashcardsA4Pdf(opts) {
    const layout = (opts && opts.layout) === 'duplex' ? 'duplex' : 'fold';
    const scope  = (opts && opts.scope) || 'unlocked';
    const chapterId = (opts && opts.chapterId) || '';
    const chapters  = (opts && opts.chapters) || null;
    const { title, cards } = _getCardsForPdf({ scope, chapterId, chapters });

    if (!cards.length) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Aucune flashcard disponible pour ce filtre.', 'warn');
      return;
    }

    const today = new Date().toLocaleDateString('fr-FR');
    const css = `
      @page { size: A4 portrait; margin: 8mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; }
      .page { page-break-after: always; display: flex; flex-direction: column; height: 279mm; }
      .page:last-child { page-break-after: auto; }
      .page-hdr { display: flex; justify-content: space-between; align-items: center; font-size: 7.8pt; font-weight: 800; color: #475569; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 5px; }
      /* Mode Pliable (4 cartes par A4 : Question à gauche | trait de pliage | Réponse à droite) */
      .fold-grid { flex: 1; display: grid; grid-template-rows: repeat(4, 1fr); gap: 5mm; }
      .fold-row { display: grid; grid-template-columns: 1fr 1fr; border: 1.5px dashed #64748b; border-radius: 10px; overflow: hidden; }
      .fold-face { padding: 8px 11px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; position: relative; }
      .fold-face.is-q { background: #ffffff; border-right: 1.6px dotted #4f46e5; }
      .fold-face.is-a { background: #f0fdf4; }
      /* Mode Recto-Verso Miroir (8 cartes 2x4 par A4) */
      .dup-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); gap: 4mm; }
      .dup-card { border: 1.5px dashed #64748b; border-radius: 10px; padding: 8px 10px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; position: relative; }
      .dup-card.is-q { background: #ffffff; }
      .dup-card.is-a { background: #f0fdf4; border-color: #16a34a; }
      .c-badge { position: absolute; top: 5px; left: 8px; right: 8px; font-size: 6.8pt; font-weight: 900; color: #4338ca; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .c-body { font-size: 9.2pt; font-weight: 700; line-height: 1.38; margin-top: 10px; width: 100%; }
      .swfc-formula { display: inline-block; margin: 4px auto 2px; padding: 3px 9px; border-radius: 7px; background: #eef2ff; border: 1px solid #a5b4fc; color: #1e1b4b; font-weight: 900; font-size: 9.4pt; }
      .swfc-ex { display: block; margin-top: 4px; font-size: 8.2pt; color: #334155; }
      .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.05; font-size: 0.92em; }
      .frac .num { border-bottom: 1.3px solid #0f172a; padding: 0 3px 1px; white-space: nowrap; }
      .frac .den { padding: 1px 3px 0; white-space: nowrap; }
      @media print { .no-print { display: none !important; } }
    `;

    const optsJson = (newLayout, newScope) => JSON.stringify({ layout: newLayout, scope: newScope, chapterId, chapters }).replace(/"/g, '&quot;');
    const bar = `
      <div class="no-print" style="background:#0f172a; color:#fff; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
        <strong>🃏 ${esc(title)} (${cards.length} cartes • Mode ${layout === 'fold' ? '✂️ Pliable 1 face' : '🔄 Recto-Verso Miroir'})</strong>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" onclick="window.opener && window.opener.PH_V270.printFlashcardsPdf(${optsJson('fold', scope)}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:${layout === 'fold' ? '#2563eb' : '#1e293b'}; color:#fff; font-weight:800; cursor:pointer;">✂️ Pliable (1 face)</button>
          <button type="button" onclick="window.opener && window.opener.PH_V270.printFlashcardsPdf(${optsJson('duplex', scope)}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:${layout === 'duplex' ? '#2563eb' : '#1e293b'}; color:#fff; font-weight:800; cursor:pointer;">🔄 Recto-Verso Miroir</button>
          <button type="button" onclick="window.opener && window.opener.PH_V270.printFlashcardsPdf(${optsJson(layout, 'all')}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:${scope === 'all' ? '#4f46e5' : '#1e293b'}; color:#fff; font-weight:800; cursor:pointer;">🌐 60 Cartes</button>
          <button type="button" onclick="window.opener && window.opener.PH_V270.printFlashcardsPdf(${optsJson(layout, 'dnl')}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:${scope === 'dnl' ? '#4f46e5' : '#1e293b'}; color:#fff; font-weight:800; cursor:pointer;">🇬🇧 DNL</button>
          <button type="button" onclick="window.print()" style="padding:5px 13px; border-radius:7px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / PDF</button>
        </div>
      </div>`;

    let pagesHtml = '';
    if (layout === 'fold') {
      for (let i = 0; i < cards.length; i += 4) {
        const slice = cards.slice(i, i + 4);
        while (slice.length < 4) slice.push(null);
        pagesHtml += `
          <div class="page">
            <div class="page-hdr">
              <span>✂️ ${esc(title)} — Découper les lignes extérieures, plier sur le pointillé central</span>
              <span>Page ${Math.floor(i / 4) + 1} / ${Math.ceil(cards.length / 4)} • ${today}</span>
            </div>
            <div class="fold-grid">
              ${slice.map(c => c ? `
                <div class="fold-row">
                  <div class="fold-face is-q">
                    <div class="c-badge">❓ ${esc(c.badge)}</div>
                    <div class="c-body">${c.q}</div>
                  </div>
                  <div class="fold-face is-a">
                    <div class="c-badge" style="color:#15803d;">✅ Réponse — ${esc(c.badge)}</div>
                    <div class="c-body">${c.a}</div>
                  </div>
                </div>` : '<div class="fold-row" style="opacity:0.25;"><div class="fold-face is-q">Carte libre</div><div class="fold-face is-a">Réponse libre</div></div>').join('')}
            </div>
          </div>`;
      }
    } else {
      // Mode Recto-Verso Miroir (8 cartes 2x4 : chaque ligne [c0, c1] devient [c1, c0] au verso)
      for (let i = 0; i < cards.length; i += 8) {
        const slice = cards.slice(i, i + 8);
        while (slice.length < 8) slice.push(null);
        const mirrored = [];
        for (let r = 0; r < 8; r += 2) {
          mirrored.push(slice[r + 1], slice[r]);
        }
        const sheetNum = Math.floor(i / 8) + 1;
        const totSheets = Math.ceil(cards.length / 8);
        pagesHtml += `
          <div class="page">
            <div class="page-hdr">
              <span>RECTO (Questions) — ${esc(title)} (Imprimer en Recto-Verso bords longs)</span>
              <span>Planche ${sheetNum} / ${totSheets} — Recto • ${today}</span>
            </div>
            <div class="dup-grid">
              ${slice.map(c => c ? `
                <div class="dup-card is-q">
                  <div class="c-badge">❓ ${esc(c.badge)}</div>
                  <div class="c-body">${c.q}</div>
                </div>` : '<div class="dup-card" style="opacity:0.2;"></div>').join('')}
            </div>
          </div>
          <div class="page">
            <div class="page-hdr">
              <span>VERSO MIROIR (Réponses) — ${esc(title)}</span>
              <span>Planche ${sheetNum} / ${totSheets} — Verso • ${today}</span>
            </div>
            <div class="dup-grid">
              ${mirrored.map(c => c ? `
                <div class="dup-card is-a">
                  <div class="c-badge" style="color:#15803d;">✅ ${esc(c.badge)}</div>
                  <div class="c-body">${c.a}</div>
                </div>` : '<div class="dup-card" style="opacity:0.2;"></div>').join('')}
            </div>
          </div>`;
      }
    }

    const win = window.open('', '_blank', 'width=940,height=820');
    if (!win) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Autorise les pop-ups pour imprimer les Flashcards A4.', 'warn');
      return;
    }
    win.document.open();
    win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(title)} — A4</title><style>${css}</style></head><body>${bar}${pagesHtml}</body></html>`);
    win.document.close();
    win.focus();
  }

  window.PH_V270 = {
    getNextExamBannerHtml,
    openExamPlan: openExamRevisionPlanModal,
    printFlashcardsPdf: printFlashcardsA4Pdf,
    _toggleRetro: _toggleRetroStep,
    _printRetro: () => { const d = window._phLastRetroPrint; if (d) _printRetroPlanPdf(d.title, d.dateFr, d.chNames, d.steps); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_flashcards_pdf_v270',
      cat: '🖨️ PDF',
      icon: '🃏',
      label: 'Flashcards Papier A4 à découper (Pliables 1 face ou Recto-Verso Miroir)',
      kw: 'flashcards papier a4 decouper pliable recto verso miroir dnl formules pdf',
      run: () => printFlashcardsA4Pdf({ scope: 'all', layout: 'fold' })
    });
  }
})();
