/* ==========================================================================
 * 👨‍👩‍👧‍👦 VUE « ENTRETIEN PARENTS EXPRESS (5 MIN) » & CARTES FÉLICITATIONS A4 (v337 / v340)
 * Chargé à la demande sur index.html uniquement (zéro poids sur eleves.html)
 *   • Mode confidentiel : affiche 1 seul élève en grand (liste cachée devant la famille)
 *   • Agrège automatiquement Assistant Correction QR (`ph_maths4e_copy_grader_v1`) + liste classe
 *   • 3 points forts, 2 chapitres prioritaires, QR code géant scannable par les parents
 *   • Planche A4 de 4 Cartes « Félicitations / Progrès » + Compte-rendu Pronote 1 clic
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_parents_view_v1';
  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const CH_OPEN = {
    'produit-en-croix': 'prop', 'pythagore': 'pythagore', 'nombres-relatifs': 'relatifs',
    'fractions': 'bataille_frac', 'calcul-litteral-equations': 'litteral', 'puissances': 'puissances',
    'thales': 'thales', 'statistiques': 'stats', 'probabilites': 'probas', 'espace-volumes': 'volumes',
    'cosinus': 'cosinus', 'transformations': 'reperage', 'grandeurs-composees': 'vitesse',
    'arithmetique': 'arithmetique', 'triangles-egaux': 'triangles', 'notion-fonction': 'fonctions',
    'milieux-cercle-circonscrit': 'cercle', 'pensee-informatique-scratch': 'scratch_tortue',
    'modeles-en-barres': 'barres'
  };

  const STRENGTH_CHIPS = [
    'Participation orale active', 'Cahier soigné et rigoureux', 'Bons réflexes en calcul mental',
    'Persévérance face aux difficultés', 'Entraide positive en îlot', 'Progrès réguliers sur le trimestre',
    'Rédaction structurée (Pythagore/Thalès)', 'Autonomie sur les ateliers numériques'
  ];

  function getRoster() {
    try {
      const cls = typeof window.getActiveClass === 'function' ? window.getActiveClass() : null;
      if (cls && Array.isArray(cls.students) && cls.students.length) {
        return { clsName: cls.name || '4e', names: cls.students.map(s => (typeof s === 'string' ? s : (s.name || s.prenom || 'Élève'))) };
      }
    } catch (e) {}
    return { clsName: '4e', names: ['Élève 1', 'Élève 2', 'Élève 3'] };
  }

  function findGraderInfo(studentName) {
    try {
      const g = JSON.parse(localStorage.getItem('ph_maths4e_copy_grader_v1') || 'null');
      if (!g || !Array.isArray(g.students)) return null;
      const found = g.students.find(s => String(s.name || '').trim().toLowerCase() === String(studentName || '').trim().toLowerCase());
      if (!found) return null;
      const maxPts = (g.criteria || []).reduce((acc, c) => acc + (Number(c.pts) || 0), 0) || 20;
      let earned = 0, graded = 0, worst = null, wR = 2;
      (g.criteria || []).forEach((c, i) => {
        const r = found.scores && found.scores[i];
        if (r === null || r === undefined) return;
        graded++; earned += r * (Number(c.pts) || 0);
        if (r < wR) { wR = r; worst = c; }
      });
      if (!graded) return null;
      return { title: g.title || 'Dernier DS', note20: Math.round((earned / maxPts) * 20 * 2) / 2, worstCh: worst ? worst.ch : null };
    } catch (e) { return null; }
  }

  function loadNotesMap() {
    try { const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}'); return (p && typeof p === 'object') ? p : {}; } catch (e) { return {}; }
  }
  function saveNotesMap(m) { try { localStorage.setItem(LS_KEY, JSON.stringify(m)); } catch (e) {} }

  const st = {
    clsName: '4e',
    names: [],
    selIdx: 0,
    privacyMode: true, // Masque la liste des autres élèves devant les parents !
    notesMap: loadNotesMap()
  };

  function getCurData() {
    const nm = st.names[st.selIdx] || 'Élève';
    const key = `${st.clsName}|${nm}`;
    if (!st.notesMap[key]) {
      const gr = findGraderInfo(nm);
      st.notesMap[key] = {
        strengths: ['Participation orale active', 'Progrès réguliers sur le trimestre'],
        prio1: (gr && gr.worstCh) || 'pythagore',
        prio2: 'fractions',
        homePlan: '10 minutes × 3 fois par semaine sur le Défi du chapitre prioritaire + Flashcards.',
        badgeType: 'progres' // 'felicitations' | 'progres' | 'encouragements'
      };
    }
    return { key, name: nm, data: st.notesMap[key], grader: findGraderInfo(nm) };
  }

  function buildQrTarget(chId) {
    const op = CH_OPEN[chId];
    const rel = op ? `eleves.html?open=${encodeURIComponent(op)}` : 'eleves.html';
    try { return new URL(rel, window.location.href).href; } catch (e) { return rel; }
  }

  function copySummaryPronote() {
    const { name, data, grader } = getCurData();
    const chList = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const chTitle = (cid) => { const c = chList.find(x => x.id === cid); return c ? `${c.tag} (${c.title})` : cid; };
    const url = buildQrTarget(data.prio1);
    const lines = [
      `Bonjour,`,
      `Suite à notre entretien concernant ${name} (${st.clsName}) :`,
      grader ? `• Dernier devoir (${grader.title}) : ${String(grader.note20).replace('.', ',')} / 20` : '',
      data.strengths.length ? `• Points forts : ${data.strengths.join(' ; ')}.` : '',
      `• Priorités de travail : ${chTitle(data.prio1)}${data.prio2 && data.prio2 !== data.prio1 ? ' et ' + chTitle(data.prio2) : ''}.`,
      `• Objectif maison : ${data.homePlan}`,
      `• Accès direct à l’atelier d’entraînement gratuit (sans compte) : ${url}`,
      `Cordialement.`
    ].filter(Boolean).join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines).then(() => {
        if (typeof window.phUiToast === 'function') window.phUiToast(`✉️ Compte-rendu de ${name} copié pour Pronote !`);
      }).catch(() => {});
    }
  }

  function printPositiveCardsA4() {
    const { name, data } = getCurData();
    const badgeMeta = {
      felicitations: { ico: '🏆', title: 'CARTE FÉLICITATIONS', col: '#15803d', bg: '#f0fdf4', bd: '#22c55e', msg: 'Bravo pour ton sérieux, ta régularité et l’excellence de ton travail en Mathématiques !' },
      progres:       { ico: '🚀', title: 'CARTE BEAUX PROGRÈS', col: '#1d4ed8', bg: '#eff6ff', bd: '#3b82f6', msg: 'Bravo pour tes progrès visibles et ta persévérance : continue sur cette belle lancée !' },
      encouragements:{ ico: '🌟', title: 'CARTE ENCOURAGEMENTS',col: '#b45309', bg: '#fffbeb', bd: '#f59e0b', msg: 'Tes efforts portent leurs fruits : garde confiance, tu es sur la bonne voie !' }
    }[data.badgeType] || { ico: '🚀', title: 'CARTE BEAUX PROGRÈS', col: '#1d4ed8', bg: '#eff6ff', bd: '#3b82f6', msg: 'Bravo pour tes progrès !' };

    const url = buildQrTarget(data.prio1);
    const qr = typeof window.generateQrSvg === 'function' ? window.generateQrSvg(url, 86) : '';
    const today = new Date().toLocaleDateString('fr-FR');
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;

    const css = `@page{size:A4 landscape;margin:10mm;}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}body{font-family:'Segoe UI',Arial,sans-serif;margin:0;color:#0f172a;}.grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:8mm;height:188mm;}.card{border:2.5px solid ${badgeMeta.bd};border-radius:16px;background:${badgeMeta.bg};padding:14px 16px;display:flex;flex-direction:column;justify-content:space-between;position:relative;}@media print{.no-print{display:none!important;}}`;
    const singleCard = (nm) => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid ${badgeMeta.bd};padding-bottom:6px;">
          <div>
            <div style="font-size:7.5pt;font-weight:900;color:${badgeMeta.col};text-transform:uppercase;">Collège Paul Hermann • Maths 4<sup>e</sup> (${esc(st.clsName)})</div>
            <strong style="font-size:13pt;color:${badgeMeta.col};">${badgeMeta.ico} ${badgeMeta.title}</strong>
          </div>
          <img src="${logoUrl}" alt="CPH" style="height:12mm;border-radius:4px;">
        </div>
        <div style="display:grid;grid-template-columns:1fr 24mm;gap:10px;align-items:center;">
          <div>
            <div style="font-size:12pt;font-weight:900;margin-bottom:4px;">Décernée à : <span style="color:${badgeMeta.col};">${esc(nm)}</span></div>
            <p style="margin:0;font-size:9pt;font-weight:700;color:#1e293b;">${badgeMeta.msg}</p>
            ${data.strengths.length ? `<div style="margin-top:6px;font-size:8pt;color:#334155;"><strong>Points forts :</strong> ${esc(data.strengths.slice(0, 3).join(' • '))}</div>` : ''}
          </div>
          <div style="text-align:center;background:#fff;padding:4px;border-radius:8px;border:1px solid #cbd5e1;">
            ${qr}
            <div style="font-size:6pt;font-weight:900;">Mon défi ↗</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:7.8pt;color:#475569;font-weight:700;border-top:1px dashed ${badgeMeta.bd};padding-top:5px;">
          <span>Date : ${today}</span><span>Signature enseignant : …………………</span>
        </div>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Cartes Félicitations & Progrès — ${esc(name)}</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a;color:#fff;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>🏅 Planche 4 Cartes Positives à découper (1 pour ${esc(name)} + 3 vierges à compléter)</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:900;cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>
      <div class="grid">${singleCard(name)}${singleCard('................................')}${singleCard('................................')}${singleCard('................................')}</div>
    </body></html>`;
    const w = window.open('', '_blank', 'width=960,height=700');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); w.focus(); }
  }

  function closeModal() { const ov = document.getElementById('phParentsExpressOverlay'); if (ov) ov.style.display = 'none'; }

  function openModal() {
    const r = getRoster();
    st.clsName = r.clsName;
    st.names = r.names;
    if (st.selIdx >= st.names.length) st.selIdx = 0;
    let ov = document.getElementById('phParentsExpressOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phParentsExpressOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Entretien Parents Express');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:509; background:rgba(15,23,42,0.88); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    render();
  }

  function render() {
    const ov = document.getElementById('phParentsExpressOverlay');
    if (!ov) return;
    const { key, name, data, grader } = getCurData();
    const chList = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const qrUrl = buildQrTarget(data.prio1);
    const qrSvg = typeof window.generateQrSvg === 'function' ? window.generateQrSvg(qrUrl, 124) : '';
    const p1Obj = chList.find(c => c.id === data.prio1);

    ov.innerHTML = `<div class="v195-modal-card prt-modal-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <div>
          <strong style="font-size:1.08rem;">👨‍👩‍👧‍👦 Entretien Parents Express (5 min) — ${esc(st.clsName)}</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Mode confidentiel : aucune autre donnée de classe n’est affichée à l’écran</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center;">
          <button type="button" class="btn ${st.privacyMode ? 'btn-success' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem; font-weight:800;" onclick="window.PH_PARENTS_340._togglePriv()">${st.privacyMode ? '🔒 Liste masquée' : '👥 Changer d’élève'}</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Entretien Parents" onclick="window.PH_PARENTS_340.close()">✕ Fermer</button>
        </div>
      </div>

      ${!st.privacyMode ? `
        <div class="prt-picker-bar">
          <strong style="font-size:0.8rem;">Choisir l’élève (puis reclique 🔒 avant d’orienter l’écran vers la famille) :</strong>
          <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:6px;">
            ${st.names.map((nm, idx) => `<button type="button" class="btn ${idx === st.selIdx ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_PARENTS_340._pickStu(${idx})">${esc(nm)}</button>`).join('')}
          </div>
        </div>` : ''}

      <div class="prt-hero">
        <div style="flex:1; min-width:220px;">
          <div style="font-size:0.74rem; font-weight:900; color:#4f46e5; text-transform:uppercase;">Bilan Individuel de Mathématiques 4<sup>e</sup></div>
          <div style="font-size:1.45rem; font-weight:900; margin:2px 0 6px;">🎓 ${esc(name)}</div>
          ${grader ? `<div class="passport-pill" style="background:#dbeafe; color:#1e3a8a; font-size:0.84rem;">📝 ${esc(grader.title)} : <strong>${String(grader.note20).replace('.', ',')} / 20</strong></div>` : '<div style="font-size:0.8rem; opacity:0.75;">Saisis les points forts et priorités ci-dessous (sauvegardé localement).</div>'}
        </div>
        <div class="prt-qr-card">
          ${qrSvg}
          <div style="font-size:0.72rem; font-weight:900; color:#1e3a8a; margin-top:4px;">📱 À scanner par les parents</div>
          <div style="font-size:0.68rem; color:#475569; font-weight:700;">${esc(p1Obj ? p1Obj.tag : 'Portail 4e')} (100 % gratuit)</div>
        </div>
      </div>

      <div class="prt-sec">
        <strong style="font-size:0.86rem; color:#15803d;">✅ Points forts à valoriser (cliquer pour cocher/décocher) :</strong>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;">
          ${STRENGTH_CHIPS.map(ch => {
            const on = data.strengths.includes(ch);
            return `<button type="button" class="prt-chip ${on ? 'is-on' : ''}" onclick="window.PH_PARENTS_340._toggleStr('${esc(ch).replace(/'/g, "\\'")}')">${on ? '✓ ' : '+ '}${esc(ch)}</button>`;
          }).join('')}
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px;">
        <label style="display:flex; flex-direction:column; gap:4px; font-size:0.8rem; font-weight:800;">
          <span>🎯 Priorité n° 1 (liée au QR Code)</span>
          <select class="hub-select" onchange="window.PH_PARENTS_340._setField('prio1', this.value)">
            ${chList.map(c => `<option value="${c.id}" ${c.id === data.prio1 ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
        </label>
        <label style="display:flex; flex-direction:column; gap:4px; font-size:0.8rem; font-weight:800;">
          <span>📌 Priorité n° 2</span>
          <select class="hub-select" onchange="window.PH_PARENTS_340._setField('prio2', this.value)">
            ${chList.map(c => `<option value="${c.id}" ${c.id === data.prio2 ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
        </label>
      </div>

      <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end;">
        <label style="flex:1; min-width:220px; display:flex; flex-direction:column; gap:3px; font-size:0.8rem; font-weight:800;">
          <span>🏠 Contrat maison proposé aux parents</span>
          <input type="text" class="hub-input" value="${esc(data.homePlan)}" oninput="window.PH_PARENTS_340._setSilent('homePlan', this.value)">
        </label>
        <label style="display:flex; flex-direction:column; gap:3px; font-size:0.8rem; font-weight:800;">
          <span>🏅 Type de carte A4</span>
          <select class="hub-select" onchange="window.PH_PARENTS_340._setField('badgeType', this.value)">
            <option value="progres" ${data.badgeType === 'progres' ? 'selected' : ''}>🚀 Beaux Progrès</option>
            <option value="felicitations" ${data.badgeType === 'felicitations' ? 'selected' : ''}>🏆 Félicitations</option>
            <option value="encouragements" ${data.badgeType === 'encouragements' ? 'selected' : ''}>🌟 Encouragements</option>
          </select>
        </label>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-top:1.5px solid var(--border-color,#e2e8f0); padding-top:9px;">
        <button type="button" class="btn btn-primary" style="font-weight:800;" onclick="window.PH_PARENTS_340.copyPronote()">✉️ Copier compte-rendu Pronote</button>
        <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PARENTS_340.printCards()">🖨️ Imprimer Cartes Félicitations / Progrès (4/A4)</button>
      </div>
    </div>`;
  }

  window.PH_PARENTS_340 = {
    open: openModal, close: closeModal, copyPronote: copySummaryPronote, printCards: printPositiveCardsA4,
    _togglePriv: () => { st.privacyMode = !st.privacyMode; render(); },
    _pickStu: (i) => { st.selIdx = i; st.privacyMode = true; render(); },
    _toggleStr: (lbl) => {
      const { data } = getCurData();
      const idx = data.strengths.indexOf(lbl);
      if (idx === -1) data.strengths.push(lbl); else data.strengths.splice(idx, 1);
      saveNotesMap(st.notesMap); render();
    },
    _setField: (k, v) => { const { data } = getCurData(); data[k] = v; saveNotesMap(st.notesMap); render(); },
    _setSilent: (k, v) => { const { data } = getCurData(); data[k] = v; saveNotesMap(st.notesMap); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_entretien_parents_v340',
      cat: '👨‍👩‍👧‍👦 Suivi',
      icon: '👨‍👩‍👧‍👦',
      label: 'Entretien Parents Express (5 min • Confidentiel + QR + Cartes Progrès A4)',
      kw: 'entretien parents reunion famille bilan individuel cartes felicitations progres qr pronote',
      run: openModal
    });
  }
})();
