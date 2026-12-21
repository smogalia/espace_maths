/* ==========================================================================
 * 📝 ASSISTANT DE CORRECTION DE COPIES & ÉTIQUETTES QR DE REMÉDIATION (v327 / v330)
 * Chargé à la demande sur index.html uniquement (zéro poids sur eleves.html)
 *   • Barème interactif (clics MI / MF / MS / TBM) -> Note /20 + 6 Compétences LSU auto
 *   • Détection automatique du chapitre prioritaire à retravailler + appréciation éditable
 *   • Planche A4 d'étiquettes de remédiation à découper/coller sur copies avec QR Code SVG
 *     direct vers le Défi interactif du chapitre + Export CSV Pronote/Excel
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_copy_grader_v1';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const CH_OPEN_PARAM = {
    'produit-en-croix': 'prop',
    'pythagore': 'pythagore',
    'nombres-relatifs': 'relatifs',
    'fractions': 'bataille_frac',
    'calcul-litteral-equations': 'litteral',
    'puissances': 'puissances',
    'thales': 'thales',
    'statistiques': 'stats',
    'probabilites': 'probas',
    'espace-volumes': 'volumes',
    'cosinus': 'cosinus',
    'transformations': 'reperage',
    'grandeurs-composees': 'vitesse',
    'arithmetique': 'arithmetique',
    'triangles-egaux': 'triangles',
    'notion-fonction': 'fonctions',
    'milieux-cercle-circonscrit': 'cercle',
    'pensee-informatique-scratch': 'scratch_tortue',
    'modeles-en-barres': 'barres'
  };

  const COMP_LIST = [
    { id: 'CAL', label: 'Calculer' },
    { id: 'MOD', label: 'Modéliser' },
    { id: 'REP', label: 'Représenter' },
    { id: 'RAI', label: 'Raisonner' },
    { id: 'CHE', label: 'Chercher' },
    { id: 'COM', label: 'Communiquer' }
  ];

  const PRESETS = {
    pyth_rel: {
      title: 'DS — Relatifs & Pythagore',
      criteria: [
        { label: 'Ex. 1 : Relatifs & Priorités',   pts: 5, comp: 'CAL', ch: 'nombres-relatifs' },
        { label: 'Ex. 2 : Calcul hypoténuse (+)',  pts: 5, comp: 'CAL', ch: 'pythagore' },
        { label: 'Ex. 3 : Réciproque (Rédaction)', pts: 5, comp: 'RAI', ch: 'pythagore' },
        { label: 'Ex. 4 : Problème guidé',         pts: 5, comp: 'MOD', ch: 'modeles-en-barres' }
      ]
    },
    frac_lit: {
      title: 'DS — Fractions & Calcul littéral',
      criteria: [
        { label: 'Ex. 1 : Fractions (+ / × / ÷)',  pts: 6, comp: 'CAL', ch: 'fractions' },
        { label: 'Ex. 2 : Réduire & Développer',   pts: 5, comp: 'CAL', ch: 'calcul-litteral-equations' },
        { label: 'Ex. 3 : Résoudre une équation',  pts: 5, comp: 'MOD', ch: 'calcul-litteral-equations' },
        { label: 'Ex. 4 : Problème en barres',     pts: 4, comp: 'CHE', ch: 'modeles-en-barres' }
      ]
    },
    thal_cos: {
      title: 'DS — Thalès, Cosinus & Volumes',
      criteria: [
        { label: 'Ex. 1 : Théorème de Thalès',     pts: 6, comp: 'RAI', ch: 'thales' },
        { label: 'Ex. 2 : Cosinus (Longueur/Angle)', pts: 5, comp: 'REP', ch: 'cosinus' },
        { label: 'Ex. 3 : Volumes (÷ 3 & Litres)', pts: 5, comp: 'CAL', ch: 'espace-volumes' },
        { label: 'Ex. 4 : Rédaction & unités',     pts: 4, comp: 'COM', ch: 'grandeurs-composees' }
      ]
    },
    brevet5: {
      title: 'Brevet Blanc 4e (55 min)',
      criteria: [
        { label: 'Ex. 1 : QCM Automatismes',       pts: 4, comp: 'CAL', ch: 'puissances' },
        { label: 'Ex. 2 : Programme & Équation',   pts: 4, comp: 'MOD', ch: 'calcul-litteral-equations' },
        { label: 'Ex. 3 : Pythagore & Thalès',     pts: 4, comp: 'RAI', ch: 'thales' },
        { label: 'Ex. 4 : Stats, Tableur & Probas',pts: 4, comp: 'COM', ch: 'statistiques' },
        { label: 'Ex. 5 : Tâche complexe Volumes', pts: 4, comp: 'CHE', ch: 'espace-volumes' }
      ]
    }
  };

  const LVL_META = [
    { v: 0,    tag: '0',   lsu: 'MI',  col: '#dc2626', bg: '#fee2e2' },
    { v: 0.25, tag: '¼',   lsu: 'MI',  col: '#ea580c', bg: '#ffedd5' },
    { v: 0.5,  tag: '½',   lsu: 'MF',  col: '#d97706', bg: '#fef3c7' },
    { v: 0.75, tag: '¾',   lsu: 'MS',  col: '#2563eb', bg: '#dbeafe' },
    { v: 1,    tag: '✓',   lsu: 'TBM', col: '#16a34a', bg: '#dcfce7' }
  ];

  function getActiveClassStudents() {
    try {
      const cls = typeof window.getActiveClass === 'function' ? window.getActiveClass() : null;
      if (cls && Array.isArray(cls.students) && cls.students.length) {
        return { clsName: cls.name || '4e', names: cls.students.map(s => (typeof s === 'string' ? s : (s.name || s.prenom || 'Élève'))) };
      }
    } catch (e) {}
    return { clsName: '4e', names: ['Élève 1', 'Élève 2', 'Élève 3', 'Élève 4', 'Élève 5'] };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && Array.isArray(p.criteria) && Array.isArray(p.students) && p.criteria.length) return p;
      }
    } catch (e) {}
    const roster = getActiveClassStudents();
    const pr = PRESETS.pyth_rel;
    return {
      title: pr.title,
      clsName: roster.clsName,
      criteria: pr.criteria.map(c => ({ ...c })),
      students: roster.names.map(nm => ({ name: nm, scores: pr.criteria.map(() => null), noteOverride: '' })),
      selIdx: 0
    };
  }

  let st = loadState();

  function saveState() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function computeStudentSummary(stu) {
    const maxPts = st.criteria.reduce((s, c) => s + (Number(c.pts) || 0), 0) || 20;
    let earned = 0;
    let graded = 0;
    const compBuckets = {};
    let worstCrit = null;
    let worstRatio = 2;

    st.criteria.forEach((c, i) => {
      const r = stu.scores[i];
      if (r === null || r === undefined) return;
      graded++;
      earned += r * (Number(c.pts) || 0);
      compBuckets[c.comp] = compBuckets[c.comp] || [];
      compBuckets[c.comp].push(r);
      if (r < worstRatio) { worstRatio = r; worstCrit = c; }
    });

    const note20 = graded > 0 ? Math.round((earned / maxPts) * 20 * 2) / 2 : null;
    const comps = {};
    Object.keys(compBuckets).forEach(k => {
      const avg = compBuckets[k].reduce((a, b) => a + b, 0) / compBuckets[k].length;
      comps[k] = avg >= 0.85 ? 'TBM' : (avg >= 0.62 ? 'MS' : (avg >= 0.35 ? 'MF' : 'MI'));
    });

    let autoMsg = 'Copie non encore saisie.';
    if (note20 !== null) {
      if (note20 >= 16) autoMsg = 'Excellent travail, méthodes maîtrisées et rédaction soignée !';
      else if (note20 >= 13) autoMsg = `Bon ensemble ! Consolide encore « ${worstCrit ? worstCrit.label : 'tes automatismes'} » pour viser l’excellence.`;
      else if (note20 >= 9.5) autoMsg = `Des acquis encourageants. Reprends en priorité « ${worstCrit ? worstCrit.label : 'le chapitre ciblé'} » via le QR code.`;
      else autoMsg = `Devoir à reprendre étape par étape. Scanne le QR code pour t’entraîner sur « ${worstCrit ? worstCrit.label : 'les bases'} ».`;
    }

    return {
      earned: Math.round(earned * 10) / 10,
      maxPts,
      graded,
      note20,
      comps,
      worstCrit,
      autoMsg: stu.noteOverride && stu.noteOverride.trim() ? stu.noteOverride.trim() : autoMsg
    };
  }

  function buildStudentRemUrl(chId) {
    const op = CH_OPEN_PARAM[chId];
    const rel = op ? `eleves.html?open=${encodeURIComponent(op)}` : `eleves.html?ch=${encodeURIComponent(chId || 'pythagore')}`;
    try { return new URL(rel, window.location.href).href; } catch (e) { return rel; }
  }


  function computeClassStats() {
    const notes = st.students.map(s => computeStudentSummary(s).note20).filter(v => v !== null).sort((a, b) => a - b);
    if (!notes.length) return null;
    const mean = Math.round((notes.reduce((a, b) => a + b, 0) / notes.length) * 10) / 10;
    const mid = Math.floor(notes.length / 2);
    const med = notes.length % 2 === 1 ? notes[mid] : Math.round(((notes[mid - 1] + notes[mid]) / 2) * 10) / 10;
    return { count: notes.length, mean, med, min: notes[0], max: notes[notes.length - 1] };
  }

  function copyParentPronoteMsg() {
    const stu = st.students[st.selIdx];
    if (!stu) return;
    const sum = computeStudentSummary(stu);
    const chId = (sum.worstCrit && sum.worstCrit.ch) || (st.criteria[0] && st.criteria[0].ch) || 'pythagore';
    const url = buildStudentRemUrl(chId);
    const lsuStr = Object.entries(sum.comps).map(([k, v]) => `${k} : ${v}`).join(' • ');
    const msg = [
      `Bonjour,`,
      `Voici le bilan de ${stu.name} pour l’évaluation « ${st.title} » (${st.clsName}) :`,
      sum.note20 !== null ? `• Note : ${String(sum.note20).replace('.', ',')} / 20` : '',
      lsuStr ? `• Compétences LSU : ${lsuStr}` : '',
      `• Conseil : ${sum.autoMsg}`,
      `• Pour retravailler la notion prioritaire à la maison (10 min, gratuit et sans compte) : ${url}`,
      `Cordialement.`
    ].filter(Boolean).join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(() => {
        if (typeof window.phUiToast === 'function') window.phUiToast(`✉️ Mot aux Parents de ${stu.name} copié pour Pronote !`);
      }).catch(() => {});
    }
  }

  function printQrLabelsPdf() {
    const gradedStus = st.students.map((s, idx) => ({ stu: s, idx, sum: computeStudentSummary(s) })).filter(x => x.sum.graded > 0);
    if (!gradedStus.length) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Note au moins 1 élève avant d’imprimer les étiquettes QR.', 'warn');
      return;
    }
    const chList = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const chTitleById = (cid) => {
      const c = chList.find(x => x.id === cid);
      return c ? `${c.tag} — ${c.title}` : cid;
    };
    const today = new Date().toLocaleDateString('fr-FR');
    const css = `
      @page { size: A4 portrait; margin: 8mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 8.2pt; }
      .page { page-break-after: always; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(5, 53mm); gap: 3.5mm; }
      .page:last-child { page-break-after: auto; }
      .lbl { border: 1.5px dashed #64748b; border-left: 4.5px solid #4f46e5; border-radius: 9px; padding: 6px 8px; display: grid; grid-template-columns: 1fr 22mm; gap: 6px; align-items: center; background: #ffffff; overflow: hidden; }
      .lbl-head { display: flex; justify-content: space-between; align-items: baseline; gap: 4px; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; margin-bottom: 3px; }
      .note-pill { background: #1e3a8a; color: #ffffff; font-weight: 900; padding: 1px 6px; border-radius: 999px; font-size: 8.6pt; white-space: nowrap; }
      .lsu-row { display: flex; flex-wrap: wrap; gap: 3px; margin: 3px 0; }
      .lsu-b { font-size: 6.7pt; font-weight: 900; padding: 1px 4px; border-radius: 4px; border: 1px solid #cbd5e1; }
      .lsu-TBM { background: #dcfce7; color: #14532d; border-color: #16a34a; }
      .lsu-MS  { background: #dbeafe; color: #1e3a8a; border-color: #3b82f6; }
      .lsu-MF  { background: #fef3c7; color: #78350f; border-color: #f59e0b; }
      .lsu-MI  { background: #fee2e2; color: #991b1b; border-color: #ef4444; }
      .qr-box { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 2px; }
      .qr-box svg { width: 20mm; height: 20mm; display: block; }
      @media print { .no-print { display: none !important; } }
    `;

    let pagesHtml = '';
    for (let i = 0; i < gradedStus.length; i += 10) {
      const slice = gradedStus.slice(i, i + 10);
      pagesHtml += `<div class="page">${slice.map(({ stu, sum }) => {
        const chId = (sum.worstCrit && sum.worstCrit.ch) || (st.criteria[0] && st.criteria[0].ch) || 'pythagore';
        const url = buildStudentRemUrl(chId);
        const qrSvg = typeof window.generateQrSvg === 'function' ? window.generateQrSvg(url, 84) : '';
        return `<div class="lbl">
          <div>
            <div class="lbl-head">
              <strong style="font-size:8.9pt; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(stu.name)}</strong>
              <span class="note-pill">${String(sum.note20).replace('.', ',')} / 20</span>
            </div>
            <div style="font-size:6.8pt; color:#475569; font-weight:700;">${esc(st.title)} • ${esc(st.clsName)} • ${today}</div>
            <div class="lsu-row">
              ${Object.entries(sum.comps).map(([k, lvl]) => `<span class="lsu-b lsu-${lvl}">${k}:${lvl}</span>`).join('')}
            </div>
            <div style="font-size:7.4pt; line-height:1.25; color:#1e293b;">${esc(sum.autoMsg)}</div>
            <div style="font-size:6.8pt; font-weight:800; color:#4338ca; margin-top:2px;">🎯 Priorité : ${esc(chTitleById(chId))}</div>
          </div>
          <div class="qr-box">
            ${qrSvg}
            <span style="font-size:5.8pt; font-weight:900; color:#334155;">Défi ciblé ↗</span>
          </div>
        </div>`;
      }).join('')}</div>`;
    }

    const win = window.open('', '_blank', 'width=940,height=820');
    if (!win) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Autorise les pop-ups pour imprimer les étiquettes QR.', 'warn');
      return;
    }
    win.document.open();
    win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Étiquettes QR Remédiation — ${esc(st.title)}</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a; color:#fff; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <strong>✂️ Planche d’Étiquettes QR de Remédiation (${gradedStus.length} copies • 10 étiquettes / A4)</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px; border-radius:8px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>
      ${pagesHtml}
    </body></html>`);
    win.document.close(); win.focus();
  }

  function exportCsv() {
    const sep = ';';
    const headers = ['Élève', 'Note /20', ...st.criteria.map(c => c.label), ...COMP_LIST.map(c => c.id), 'Chapitre prioritaire', 'Appréciation'];
    const rows = st.students.map(stu => {
      const sum = computeStudentSummary(stu);
      return [
        stu.name,
        sum.note20 !== null ? String(sum.note20).replace('.', ',') : '',
        ...st.criteria.map((c, i) => stu.scores[i] !== null && stu.scores[i] !== undefined ? String(Math.round(stu.scores[i] * c.pts * 10) / 10).replace('.', ',') : ''),
        ...COMP_LIST.map(c => sum.comps[c.id] || ''),
        sum.worstCrit ? sum.worstCrit.ch : '',
        sum.autoMsg.replace(/;/g, ',')
      ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(sep);
    });
    const csv = '\uFEFF' + headers.join(sep) + '\n' + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `correction_${st.clsName.replace(/\s+/g, '_')}.csv`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 250);
    if (typeof window.phUiToast === 'function') window.phUiToast('📥 Export CSV Pronote téléchargé !');
  }

  function closeModal() { const ov = document.getElementById('phGraderOverlay'); if (ov) ov.style.display = 'none'; }

  function openModal() {
    let ov = document.getElementById('phGraderOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phGraderOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Assistant de correction de copies et étiquettes QR');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:505; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderModal();
  }

  function renderModal() {
    const ov = document.getElementById('phGraderOverlay');
    if (!ov) return;
    if (st.selIdx >= st.students.length) st.selIdx = Math.max(0, st.students.length - 1);
    const curStu = st.students[st.selIdx] || { name: 'Élève 1', scores: [], noteOverride: '' };
    const sum = computeStudentSummary(curStu);
    const gradedCount = st.students.filter(s => computeStudentSummary(s).graded > 0).length;
    const chList = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

    ov.innerHTML = `
      <div class="v195-modal-card gr-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <div>
            <strong style="font-size:1.08rem;">📝 Assistant Correction de Copies &amp; Étiquettes QR</strong>
            <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">${esc(st.clsName)} • ${gradedCount} / ${st.students.length} copies saisies${(() => { const cs = computeClassStats(); return cs ? ` • Moy. <strong>${String(cs.mean).replace('.', ',')}</strong>/20 • Méd. <strong>${String(cs.med).replace('.', ',')}</strong>/20` : ''; })()}</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Assistant Correction" onclick="window.PH_GRADER_330.close()">✕ Fermer</button>
        </div>

        <div class="gr-top-cfg">
          <input type="text" class="hub-input" style="flex:1.3; min-width:190px; font-weight:800;" value="${esc(st.title)}" placeholder="Titre du devoir" oninput="window.PH_GRADER_330._setTitle(this.value)">
          <select class="hub-select" onchange="window.PH_GRADER_330._applyPreset(this.value)">
            <option value="">📋 Charger un barème type…</option>
            ${Object.entries(PRESETS).map(([k, v]) => `<option value="${k}">${esc(v.title)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="window.PH_GRADER_330._syncRoster()">👥 Liste classe active</button>
        </div>

        <div class="gr-split">
          <!-- Colonne gauche : Liste des élèves -->
          <div class="gr-stu-col">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <strong style="font-size:0.82rem;">Copies (${st.students.length})</strong>
              <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.72rem;" onclick="window.PH_GRADER_330._addStudent()">+ Élève</button>
            </div>
            <div class="gr-stu-list">
              ${st.students.map((s, idx) => {
                const sm = computeStudentSummary(s);
                return `<button type="button" class="gr-stu-btn ${idx === st.selIdx ? 'is-active' : ''}" onclick="window.PH_GRADER_330._sel(${idx})">
                  <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(s.name)}</span>
                  <span class="gr-mini-note ${sm.note20 !== null ? 'is-ok' : ''}">${sm.note20 !== null ? String(sm.note20).replace('.', ',') : '—'}</span>
                </button>`;
              }).join('')}
            </div>
          </div>

          <!-- Colonne droite : Saisie rapide de la copie active -->
          <div class="gr-main-col">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div style="display:flex; align-items:center; gap:6px; flex:1;">
                <button type="button" class="btn btn-secondary" style="padding:4px 9px;" aria-label="Copie précédente" onclick="window.PH_GRADER_330._nav(-1)">←</button>
                <input type="text" class="hub-input" style="font-weight:900; max-width:210px;" value="${esc(curStu.name)}" oninput="window.PH_GRADER_330._renameStu(this.value)">
                <button type="button" class="btn btn-secondary" style="padding:4px 9px;" aria-label="Copie suivante" onclick="window.PH_GRADER_330._nav(1)">→</button>
              </div>
              <div class="gr-big-score">${sum.note20 !== null ? `${String(sum.note20).replace('.', ',')} / 20` : '— / 20'}</div>
            </div>

            <div style="display:flex; flex-direction:column; gap:7px;">
              ${st.criteria.map((c, ci) => {
                const curV = curStu.scores[ci];
                return `<div class="gr-crit-row">
                  <div style="flex:1; min-width:210px; display:flex; flex-direction:column; gap:4px;">
                    <div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap;">
                      <input type="text" class="hub-input" aria-label="Intitulé critère ${ci + 1}" style="flex:1; min-width:130px; padding:3px 7px; font-size:0.8rem; font-weight:800;" value="${esc(c.label)}" onchange="window.PH_GRADER_330._setCritField(${ci}, 'label', this.value)">
                      <input type="number" min="1" max="20" step="0.5" class="hub-input" aria-label="Points critère ${ci + 1}" style="width:54px; padding:3px 5px; font-size:0.78rem; font-weight:900; text-align:center;" value="${c.pts}" onchange="window.PH_GRADER_330._setCritField(${ci}, 'pts', Number(this.value) || 1)">
                      <select class="hub-select" aria-label="Compétence LSU critère ${ci + 1}" style="padding:3px 5px; font-size:0.74rem; font-weight:800;" onchange="window.PH_GRADER_330._setCritField(${ci}, 'comp', this.value)">
                        ${COMP_LIST.map(cm => `<option value="${cm.id}" ${cm.id === c.comp ? 'selected' : ''}>${cm.id}</option>`).join('')}
                      </select>
                      ${st.criteria.length > 1 ? `<button type="button" class="btn btn-secondary" style="padding:2px 6px; font-size:0.72rem;" title="Supprimer ce critère" aria-label="Supprimer critère ${ci + 1}" onclick="window.PH_GRADER_330._delCrit(${ci})">✕</button>` : ''}
                    </div>
                    <select class="hub-select" aria-label="Chapitre remédiation critère ${ci + 1}" style="padding:2px 6px; font-size:0.72rem; max-width:250px;" onchange="window.PH_GRADER_330._setCritCh(${ci}, this.value)">
                      ${chList.map(ch => `<option value="${ch.id}" ${ch.id === c.ch ? 'selected' : ''}>${esc(ch.tag)} — ${esc(ch.title.slice(0, 24))}</option>`).join('')}
                    </select>
                  </div>
                  <div style="display:flex; gap:4px; flex-wrap:wrap;">
                    ${LVL_META.map(lv => `<button type="button" class="gr-lvl-btn ${curV === lv.v ? 'is-sel' : ''}" style="${curV === lv.v ? `background:${lv.col}; color:#fff; border-color:${lv.col};` : ''}" onclick="window.PH_GRADER_330._setScore(${ci}, ${lv.v})">${lv.tag} <small>${lv.lsu}</small></button>`).join('')}
                  </div>
                </div>`;
              }).join('')}
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem; font-weight:800;" onclick="window.PH_GRADER_330._addCrit()">➕ Ajouter un critère au barème</button>
              <button type="button" class="btn btn-primary" style="padding:4px 10px; font-size:0.76rem; font-weight:800;" onclick="window.PH_GRADER_330.copyParentMsg()">✉️ Copier Mot aux Parents (Pronote)</button>
            </div>
            <div class="gr-lsu-bar">
              <strong style="font-size:0.76rem;">Socle LSU :</strong>
              ${Object.keys(sum.comps).length
                ? Object.entries(sum.comps).map(([k, lvl]) => `<span class="passport-pill" style="font-size:0.72rem;">${k} : <strong>${lvl}</strong></span>`).join('')
                : '<span style="font-size:0.76rem; opacity:0.7;">Clique les critères ci-dessus</span>'}
            </div>

            <div>
              <label style="font-size:0.76rem; font-weight:800; display:block; margin-bottom:3px;">💬 Appréciation sur l’étiquette QR (éditable) :</label>
              <input type="text" class="hub-input" style="width:100%; font-size:0.84rem;" value="${esc(curStu.noteOverride || '')}" placeholder="${esc(sum.autoMsg)}" oninput="window.PH_GRADER_330._setNoteOverride(this.value)">
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-top:1.5px solid var(--border-color,#e2e8f0); padding-top:9px;">
          <button type="button" class="btn btn-secondary" style="font-size:0.8rem;" onclick="window.PH_GRADER_330._clearScores()">🧹 Remettre notes à zéro</button>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" style="font-weight:800;" onclick="window.PH_GRADER_330.exportCsv()">📥 Export CSV Pronote</button>
            <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_GRADER_330.printLabels()">🖨️ Imprimer Étiquettes QR (10/A4)</button>
          </div>
        </div>
      </div>`;
  }

  window.PH_GRADER_330 = {
    open: openModal,
    close: closeModal,
    printLabels: printQrLabelsPdf,
    exportCsv,
    _sel: (i) => { st.selIdx = i; saveState(); renderModal(); },
    _nav: (d) => { st.selIdx = (st.selIdx + d + st.students.length) % st.students.length; saveState(); renderModal(); },
    _setTitle: (v) => { st.title = v; saveState(); },
    _renameStu: (v) => { if (st.students[st.selIdx]) { st.students[st.selIdx].name = v; saveState(); } },
    _setNoteOverride: (v) => { if (st.students[st.selIdx]) { st.students[st.selIdx].noteOverride = v; saveState(); } },
    _setScore: (ci, val) => { if (st.students[st.selIdx]) { st.students[st.selIdx].scores[ci] = val; saveState(); renderModal(); } },
    copyParentMsg: copyParentPronoteMsg,
    _setCritCh: (ci, chId) => { if (st.criteria[ci]) { st.criteria[ci].ch = chId; saveState(); } },
    _setCritField: (ci, k, v) => { if (st.criteria[ci]) { st.criteria[ci][k] = v; saveState(); renderModal(); } },
    _addCrit: () => {
      st.criteria.push({ label: `Ex. ${st.criteria.length + 1} : Nouveau critère`, pts: 4, comp: 'CAL', ch: 'pythagore' });
      st.students.forEach(s => s.scores.push(null));
      saveState(); renderModal();
    },
    _delCrit: (ci) => {
      if (st.criteria.length <= 1) return;
      st.criteria.splice(ci, 1);
      st.students.forEach(s => s.scores.splice(ci, 1));
      saveState(); renderModal();
    },
    _addStudent: () => { st.students.push({ name: `Élève ${st.students.length + 1}`, scores: st.criteria.map(() => null), noteOverride: '' }); st.selIdx = st.students.length - 1; saveState(); renderModal(); },
    _syncRoster: () => {
      const r = getActiveClassStudents();
      st.clsName = r.clsName;
      st.students = r.names.map(nm => ({ name: nm, scores: st.criteria.map(() => null), noteOverride: '' }));
      st.selIdx = 0; saveState(); renderModal();
    },
    _applyPreset: (k) => {
      if (!PRESETS[k]) return;
      st.title = PRESETS[k].title;
      st.criteria = PRESETS[k].criteria.map(c => ({ ...c }));
      st.students.forEach(s => { s.scores = st.criteria.map(() => null); });
      saveState(); renderModal();
    },
    _clearScores: () => {
      st.students.forEach(s => { s.scores = st.criteria.map(() => null); s.noteOverride = ''; });
      saveState(); renderModal();
    }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_copy_grader_qr_v330',
      cat: '📝 Évals',
      icon: '📝',
      label: 'Assistant Correction de Copies & Étiquettes QR de Remédiation (A4)',
      kw: 'correction copies bareme etiquettes qr code remediation lsu notes csv pronote',
      run: openModal
    });
  }
})();
