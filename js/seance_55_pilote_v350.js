/* ==========================================================================
 * ⏱️ PILOTE DE SÉANCE CLÉ EN MAIN 55 MIN (4 PHASES LIVE + FLOATING DOCK + PDF A4 — v346 / v350)
 * Chargé à la demande sur index.html uniquement (zéro poids sur eleves.html)
 *   • Sélection parmi les 19 chapitres 4e + 4 profils (Découverte, Entraînement, Révision, Remplaçant)
 *   • Minuteur live par phase + barre globale 55 min + mini-dock flottant pendant la projection TBI
 *   • Boutons de lancement 1 clic reliés aux 19 Défis, Automatismes, Solveur, Buzzer, Sonomètre & Ticket
 *   • Impression Fiche de Préparation A4 (1 page) prête pour cahier journal / inspection / remplaçant
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.35);
    } catch (e) {}
  }

  const PROFILES = {
    decouverte: {
      label: '🌱 Découverte de notion',
      phases: [
        { name: '1. Rituel d’entrée & Prérequis', min: 8,  goal: 'Activer les automatismes et vérifier les prérequis sur ardoise.', actLbl: '⚡ 5 Questions / 5 Min', actKey: 'fiveq' },
        { name: '2. Activité & Institutionnalisation', min: 18, goal: 'Projeter la manipulation visuelle ou la construction pas-à-pas et noter la trace écrite.', actLbl: '🧱 Manipulateurs / Cours', actKey: 'manip' },
        { name: '3. Application guidée en îlots', min: 22, goal: 'Lancer le Défi interactif du chapitre puis 2 exercices différenciés au TBI.', actLbl: '🎯 Défi du Chapitre', actKey: 'defi' },
        { name: '4. Clôture & Ticket de sortie', min: 7,  goal: 'Vérifier l’acquis du jour (2 min) et donner la mission maison Pronote.', actLbl: '🎟️ Ticket & Mission', actKey: 'ticket' }
      ]
    },
    entrainement: {
      label: '🛠️ Entraînement & Îlots REP+',
      phases: [
        { name: '1. Flash Calcul & Formules', min: 7,  goal: 'Échauffement rapide (Sprint Formules ou Questions Flash).', actLbl: '⚡ Sprint 24 Formules', actKey: 'formules' },
        { name: '2. Modèle de rédaction au TBI', min: 13, goal: 'Dévoiler une rédaction modèle ligne par ligne avec le Solveur Pas-à-Pas.', actLbl: '🧮 Solveur Pas-à-Pas', actKey: 'solveur' },
        { name: '3. Ateliers en autonomie / Îlots', min: 28, goal: 'Travail en îlots sous Sonomètre + remédiation au tableau sur les erreurs fréquentes.', actLbl: '🎙️ Sonomètre + Erreurs', actKey: 'sono' },
        { name: '4. Synthèse & Défi collectif', min: 7,  goal: 'Question bilan rapide et crédit des points d’îlots.', actLbl: '🚨 Buzzer Express', actKey: 'buzzer' }
      ]
    },
    revision: {
      label: '🎯 Révision avant Contrôle',
      phases: [
        { name: '1. Chasse aux pièges du chapitre', min: 10, goal: 'Analyser 3 copies d’élèves (Trouve l’erreur) en classe entière.', actLbl: '🕵️ Trouve l’erreur', actKey: 'erreur' },
        { name: '2. Défi Interactif & Construction', min: 15, goal: 'Enchaîner les 4 modes du Défi du chapitre au TBI.', actLbl: '🎯 Défi du Chapitre', actKey: 'defi' },
        { name: '3. Grand Quiz Buzzer Multi-Îlots', min: 22, goal: 'Compétition par îlots sur les notions clés du contrôle (avec Vol & ×2).', actLbl: '🚨 Buzzer Multi-Îlots', actKey: 'buzzer' },
        { name: '4. Rétroplanning & QR Révision', min: 8,  goal: 'Projeter le QR Code Mission Pronote pour le Rétroplanning J−5 à la maison.', actLbl: '🎯 Mission Pronote', actKey: 'mission' }
      ]
    },
    remplacant: {
      label: '📋 Séance Autonome / Remplaçant',
      phases: [
        { name: '1. Automatismes guidés', min: 10, goal: 'Projeter 5 Questions Flash avec correction intégrée.', actLbl: '⚡ Questions Flash', actKey: 'fiveq' },
        { name: '2. Rappel Méthode & Rédaction', min: 12, goal: 'Projeter la Fiche Méthode et 1 exemple au Solveur Pas-à-Pas.', actLbl: '🧮 Solveur Pas-à-Pas', actKey: 'solveur' },
        { name: '3. Travail sur Fiche / Défi', min: 25, goal: 'Exécuter le Défi interactif au tableau ou distribuer la Fiche Leçon REP+.', actLbl: '🎯 Défi du Chapitre', actKey: 'defi' },
        { name: '4. Bilan & Motus Maths', min: 8,  goal: 'Clôturer avec le Motus Maths du jour (vocabulaire du chapitre).', actLbl: '🟩 Motus Maths', actKey: 'motus' }
      ]
    }
  };

  function getChapters() {
    return (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  }

  const st = {
    chId: '',
    profile: 'decouverte',
    phaseIdx: 0,
    remSec: 480,
    running: false,
    minimized: false,
    timerId: null,
    notes: ''
  };

  function _stopTimer() {
    if (st.timerId) { clearInterval(st.timerId); st.timerId = null; }
    st.running = false;
  }

  function _fmt(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function getCurProfile() {
    return PROFILES[st.profile] || PROFILES.decouverte;
  }

  function loadPhase(idx, autoStart) {
    _stopTimer();
    const phases = getCurProfile().phases;
    st.phaseIdx = Math.max(0, Math.min(phases.length - 1, idx));
    st.remSec = (phases[st.phaseIdx].min || 10) * 60;
    if (autoStart) toggleRun();
    else renderAll();
  }

  function toggleRun() {
    if (st.running) {
      _stopTimer();
      renderAll();
      return;
    }
    st.running = true;
    st.timerId = setInterval(() => {
      st.remSec = Math.max(0, st.remSec - 1);
      const big = document.getElementById('phS55BigClk');
      const mini = document.getElementById('phS55MiniClk');
      if (big) big.textContent = _fmt(st.remSec);
      if (mini) mini.textContent = _fmt(st.remSec);
      if (st.remSec <= 0) {
        _stopTimer();
        beep(880, 0.18);
        setTimeout(() => beep(1040, 0.22), 200);
        if (typeof window.phUiToast === 'function') {
          window.phUiToast(`🔔 Fin de phase ${st.phaseIdx + 1}/4 ! Passe à la phase suivante.`);
        }
        renderAll();
      }
    }, 1000);
    renderAll();
  }

  function launchPhaseAction(actKey) {
    // Minimiser en mini-dock flottant pour laisser le champ libre au TBI tout en gardant le chrono !
    st.minimized = true;
    renderAll();
    const cid = st.chId || (typeof activeChapterId !== 'undefined' ? activeChapterId : 'pythagore');
    try {
      if (typeof activeChapterId !== 'undefined' && cid) window.activeChapterId = cid;
    } catch (e) {}

    if (actKey === 'fiveq' && typeof window.openFiveQSetupModal === 'function') window.openFiveQSetupModal();
    else if (actKey === 'manip' && typeof window.openManipLab === 'function') window.openManipLab('home');
    else if (actKey === 'defi') {
      if (typeof window.launchActiveChapterDefiTbi === 'function') {
        const prev = typeof activeChapterId !== 'undefined' ? activeChapterId : null;
        try { if (typeof openChapter === 'function' && cid && prev !== cid) { /* keep current view */ } } catch (e) {}
        // Direct dispatch based on selected chapter
        const direct = {
          'produit-en-croix': () => window.PH_PROP_325 && window.PH_PROP_325.openTbi('mix'),
          'pythagore': () => window.PH_PYTHAGORE_325 && window.PH_PYTHAGORE_325.openTbi('mix'),
          'nombres-relatifs': () => window.PH_RELATIFS_325 && window.PH_RELATIFS_325.openTbi('mix'),
          'fractions': () => window.PH_BAT_FRAC && window.PH_BAT_FRAC.openTbi(2),
          'calcul-litteral-equations': () => window.PH_LITTERAL_325 && window.PH_LITTERAL_325.openTbi('mix'),
          'puissances': () => window.PH_PUISSANCES_320 && window.PH_PUISSANCES_320.openTbi('mix'),
          'thales': () => window.PH_THALES_325 && window.PH_THALES_325.openTbi('mix'),
          'statistiques': () => window.PH_STATS_308 && window.PH_STATS_308.openTbi('mix'),
          'probabilites': () => window.PH_PROBAS_304 && window.PH_PROBAS_304.openTbi('mix'),
          'espace-volumes': () => window.PH_VOLUMES_304 && window.PH_VOLUMES_304.openTbi('mix'),
          'cosinus': () => window.PH_COSINUS_320 && window.PH_COSINUS_320.openTbi('mix'),
          'transformations': () => window.PH_REPERAGE_278 && window.PH_REPERAGE_278.openTbi('mix'),
          'grandeurs-composees': () => window.PH_VITESSE_300 && window.PH_VITESSE_300.openTbi('mix'),
          'arithmetique': () => window.PH_ARITH_312 && window.PH_ARITH_312.openTbi('mix'),
          'triangles-egaux': () => window.PH_TRIANGLES_300 && window.PH_TRIANGLES_300.openTbi('mix'),
          'notion-fonction': () => window.PH_FONCTIONS_294 && window.PH_FONCTIONS_294.openTbi('mix'),
          'milieux-cercle-circonscrit': () => window.PH_CERCLE_294 && window.PH_CERCLE_294.openTbi('mix'),
          'pensee-informatique-scratch': () => window.PH_SCRATCH_TURTLE && window.PH_SCRATCH_TURTLE.openTbi(),
          'modeles-en-barres': () => window.PH_BARRES_290 && window.PH_BARRES_290.openTbi('mix')
        };
        if (direct[cid]) direct[cid]();
        else window.launchActiveChapterDefiTbi();
      }
    }
    else if (actKey === 'ticket' && typeof window.openTicketSortieModal === 'function') window.openTicketSortieModal(cid);
    else if (actKey === 'formules' && window.PH_FORMULES_345) window.PH_FORMULES_345.openTbi('sprint');
    else if (actKey === 'solveur' && window.PH_SOLVEUR_345) window.PH_SOLVEUR_345.openTbi('eq');
    else if (actKey === 'sono' && window.PH_TBI_256) window.PH_TBI_256.open();
    else if (actKey === 'buzzer' && window.PH_BUZZER_340) window.PH_BUZZER_340.open();
    else if (actKey === 'erreur' && typeof window.openErrorRitual === 'function') window.openErrorRitual('all');
    else if (actKey === 'mission' && typeof window.openMissionModal === 'function') window.openMissionModal();
    else if (actKey === 'motus' && window.PH_MOTUS_281) window.PH_MOTUS_281.openTbi('daily');
  }

  function printPrepSheetA4() {
    const chObj = getChapters().find(c => c.id === st.chId);
    const prof = getCurProfile();
    const clsName = (typeof window.getActiveClass === 'function' && window.getActiveClass()) ? window.getActiveClass().name : '4e';
    const today = new Date().toLocaleDateString('fr-FR');
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    let cumMin = 0;

    const css = `@page{size:A4 portrait;margin:11mm;}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;margin:0;font-size:9.5pt;line-height:1.45;}table{width:100%;border-collapse:collapse;margin-top:10px;}th,td{border:1.2px solid #94a3b8;padding:8px 10px;text-align:left;vertical-align:top;}th{background:#eef2ff;color:#1e1b4b;font-weight:900;}@media print{.no-print{display:none!important;}}`;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Préparation Séance 55 min</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a;color:#fff;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>📄 Fiche de Préparation Séance 55 min (1 page A4)</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:900;cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #4f46e5;padding-bottom:7px;">
        <div>
          <div style="font-size:8pt;font-weight:900;color:#4f46e5;text-transform:uppercase;">Collège Paul Hermann • Cahier Journal / Fiche de Préparation 55 min</div>
          <h1 style="margin:2px 0;font-size:14pt;color:#1e1b4b;">${esc(chObj ? chObj.tag + ' — ' + chObj.title : 'Mathématiques 4e')}</h1>
          <div style="font-size:8.6pt;color:#475569;font-weight:700;">Classe : ${esc(clsName)} • Profil : ${esc(prof.label)} • Date : ${today}</div>
        </div>
        <img src="${logoUrl}" alt="CPH" style="height:13mm;border-radius:4px;">
      </div>
      <table>
        <thead><tr><th style="width:18%;">Horaires</th><th style="width:26%;">Phase &amp; Durée</th><th>Objectif &amp; Déroulé enseignant</th><th style="width:20%;">Outil TBI</th></tr></thead>
        <tbody>
          ${prof.phases.map(p => {
            const start = cumMin; cumMin += p.min;
            return `<tr><td><strong>${start}′ → ${cumMin}′</strong><br><small>(${p.min} min)</small></td><td><strong>${esc(p.name)}</strong></td><td>${esc(p.goal)}</td><td>${esc(p.actLbl)}</td></tr>`;
          }).join('')}
        </tbody>
      </table>
      <div style="margin-top:12px;border:1.5px solid #cbd5e1;border-left:5px solid #16a34a;border-radius:9px;padding:10px 13px;background:#f8fafc;">
        <strong>📝 Notes personnelles / Devoirs &amp; Différenciation :</strong>
        <div style="min-height:26mm;margin-top:5px;white-space:pre-wrap;">${esc(st.notes || '• Groupe besoin : accompagnement étayé / barres visuelles.\n• Groupe rapide : Défi 4e + Passerelle Brevet.\n• Travail maison : Mission Pronote 10 min.')}</div>
      </div>
    </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); w.focus(); }
  }

  function renderMiniDock() {
    let dock = document.getElementById('phSeance55MiniDock');
    if (!st.minimized) {
      if (dock) dock.style.display = 'none';
      return;
    }
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'phSeance55MiniDock';
      dock.style.cssText = 'position:fixed; bottom:16px; right:16px; z-index:9380; background:#0f172a; color:#f8fafc; border:2px solid #6366f1; border-radius:999px; padding:6px 12px; display:flex; align-items:center; gap:8px; box-shadow:0 12px 30px rgba(0,0,0,0.45); font-size:0.8rem; font-weight:800;';
      document.body.appendChild(dock);
    }
    const phases = getCurProfile().phases;
    const cur = phases[st.phaseIdx];
    dock.style.display = 'flex';
    dock.innerHTML = `
      <span style="color:#a5b4fc;">⏱️ Ph.${st.phaseIdx + 1}/4</span>
      <span id="phS55MiniClk" style="font-family:monospace; font-size:0.95rem; color:#38bdf8;">${_fmt(st.remSec)}</span>
      <button type="button" class="ph-sh-btn ${st.running ? 'is-on' : ''}" onclick="window.PH_SEANCE55_350.toggleRun()" title="Démarrer / Pause">${st.running ? '⏸' : '▶'}</button>
      <button type="button" class="ph-sh-btn" onclick="window.PH_SEANCE55_350.restore()" title="Rouvrir le Pilote 55 min">↗ ${esc(cur.name.slice(0, 14))}…</button>
      <button type="button" class="ph-sh-btn is-close" aria-label="Fermer le mini-chrono" onclick="window.PH_SEANCE55_350.close()">✕</button>`;
  }

  function renderAll() {
    renderMiniDock();
    const ov = document.getElementById('phSeance55Overlay');
    if (!ov) return;
    if (st.minimized) {
      ov.style.display = 'none';
      return;
    }
    const chs = getChapters();
    if (!st.chId && chs.length) st.chId = (typeof activeChapterId !== 'undefined' && activeChapterId) || chs[0].id;
    const prof = getCurProfile();
    const phases = prof.phases;
    const cur = phases[st.phaseIdx];
    const totalMin = phases.reduce((s, p) => s + p.min, 0) || 55;
    const doneMin = phases.slice(0, st.phaseIdx).reduce((s, p) => s + p.min, 0) + Math.max(0, cur.min - st.remSec / 60);
    const pct = Math.min(100, Math.round((doneMin / totalMin) * 100));

    ov.style.display = 'flex';
    ov.innerHTML = `<div class="v195-modal-card s55-modal-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <div>
          <strong style="font-size:1.08rem;">⏱️ Pilote de Séance Clé en Main (55 min • 4 Phases)</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Minuteur par phase + mini-dock flottant TBI + fiche de préparation A4</div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_SEANCE55_350.minimize()">↘ Mini-dock</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Pilote 55 min" onclick="window.PH_SEANCE55_350.close()">✕ Fermer</button>
        </div>
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <select class="hub-select" style="flex:1.2; min-width:200px;" aria-label="Chapitre de la séance" onchange="window.PH_SEANCE55_350._setCh(this.value)">
          ${chs.map(c => `<option value="${c.id}" ${c.id === st.chId ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
        </select>
        <select class="hub-select" style="flex:1; min-width:190px;" aria-label="Profil de séance" onchange="window.PH_SEANCE55_350._setProf(this.value)">
          ${Object.entries(PROFILES).map(([k, v]) => `<option value="${k}" ${k === st.profile ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-secondary" style="font-weight:800;" onclick="window.PH_SEANCE55_350.print()">🖨️ Fiche Prép A4</button>
      </div>

      <div class="s55-hero">
        <div style="flex:1; min-width:210px;">
          <div style="font-size:0.74rem; font-weight:900; color:#4f46e5; text-transform:uppercase;">Phase en cours (${st.phaseIdx + 1} / 4 • ${cur.min} min)</div>
          <div style="font-size:1.12rem; font-weight:900; margin:2px 0;">${esc(cur.name)}</div>
          <div style="font-size:0.84rem; font-weight:600; opacity:0.88;">${esc(cur.goal)}</div>
        </div>
        <div style="display:flex; flex-direction:column; align-items:center; gap:6px;">
          <div id="phS55BigClk" class="s55-clock">${_fmt(st.remSec)}</div>
          <div style="display:flex; gap:5px;">
            <button type="button" class="btn ${st.running ? 'btn-flash' : 'btn-success'}" style="padding:5px 12px; font-weight:900;" onclick="window.PH_SEANCE55_350.toggleRun()">${st.running ? '⏸ Pause' : '▶ Démarrer'}</button>
            <button type="button" class="btn btn-secondary" style="padding:5px 10px;" onclick="window.PH_SEANCE55_350.goto(${st.phaseIdx}, false)">↺</button>
            ${st.phaseIdx < 3 ? `<button type="button" class="btn btn-primary" style="padding:5px 10px;" onclick="window.PH_SEANCE55_350.goto(${st.phaseIdx + 1}, false)">Suiv. →</button>` : ''}
          </div>
        </div>
      </div>

      <div>
        <div style="display:flex; justify-content:space-between; font-size:0.74rem; font-weight:800; color:var(--text-muted,#475569); margin-bottom:3px;">
          <span>Progression séance (55 min)</span><span>${pct} %</span>
        </div>
        <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden;"><div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#4f46e5,#16a34a);"></div></div>
      </div>

      <div class="s55-phases-grid">
        ${phases.map((p, idx) => `
          <div class="s55-phase-card ${idx === st.phaseIdx ? 'is-cur' : (idx < st.phaseIdx ? 'is-done' : '')}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <button type="button" style="background:none; border:none; padding:0; text-align:left; font:inherit; font-weight:900; font-size:0.86rem; cursor:pointer; color:inherit;" onclick="window.PH_SEANCE55_350.goto(${idx}, false)">${idx < st.phaseIdx ? '✅ ' : (idx === st.phaseIdx ? '▶ ' : '')}${esc(p.name)}</button>
              <span class="passport-pill" style="font-size:0.72rem;">${p.min} min</span>
            </div>
            <div style="font-size:0.78rem; opacity:0.86; line-height:1.35;">${esc(p.goal)}</div>
            <button type="button" class="btn btn-primary" style="padding:5px 10px; font-size:0.76rem; font-weight:800; align-self:flex-start;" onclick="window.PH_SEANCE55_350.launch('${p.actKey}')">🚀 ${esc(p.actLbl)}</button>
          </div>`).join('')}
      </div>

      <div>
        <label style="font-size:0.76rem; font-weight:800; display:block; margin-bottom:3px;">📝 Notes rapides / Devoirs (inclus dans la Fiche Prép A4) :</label>
        <textarea class="hub-input" rows="2" style="width:100%; font-size:0.82rem;" placeholder="Ex : Insister sur les parenthèses (−3)², devoir maison n°4 pour jeudi…" oninput="window.PH_SEANCE55_350._notes(this.value)">${esc(st.notes)}</textarea>
      </div>
    </div>`;
  }

  function closeModal() {
    _stopTimer();
    st.minimized = false;
    const ov = document.getElementById('phSeance55Overlay');
    if (ov) ov.style.display = 'none';
    const dock = document.getElementById('phSeance55MiniDock');
    if (dock) dock.style.display = 'none';
  }

  function openModal() {
    if (!st.chId && typeof activeChapterId !== 'undefined' && activeChapterId) st.chId = activeChapterId;
    st.minimized = false;
    let ov = document.getElementById('phSeance55Overlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phSeance55Overlay';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Pilote de Séance 55 minutes');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:513; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) { st.minimized = true; renderAll(); } });
      document.body.appendChild(ov);
    }
    renderAll();
  }

  window.PH_SEANCE55_350 = {
    open: openModal, close: closeModal, toggleRun, goto: loadPhase, launch: launchPhaseAction, print: printPrepSheetA4,
    minimize: () => { st.minimized = true; renderAll(); },
    restore: () => { st.minimized = false; renderAll(); },
    _setCh: (cid) => { st.chId = cid; renderAll(); },
    _setProf: (p) => { st.profile = p; loadPhase(0, false); },
    _notes: (v) => { st.notes = v; }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_seance55_pilote_v350',
      cat: '⏱️ Séance',
      icon: '⏱️',
      label: 'Pilote de Séance Clé en Main 55 min (4 Phases + Minuteur + Fiche Prép A4)',
      kw: 'seance 55 min pilote minuteur 4 phases deroule cahier journal remplacant preparation a4',
      run: openModal
    });
  }
})();
