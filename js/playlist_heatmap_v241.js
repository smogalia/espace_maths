/* ==========================================================================
 * HEATMAP D'ASSIDUITÉ 12 SEMAINES + PLAYLIST SUR-MESURE 10 MIN + LIVE POLL
 * Collège Paul Hermann (Maths 4e — v241)
 * ========================================================================== */
(function () {
  'use strict';

  const HEAT_KEY = 'ph_maths4e_activity_days_v1';
  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function todayIsoLocal(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  /* ==========================================================================
   * 1. 🗓️ CALENDRIER D'ASSIDUITÉ (HEATMAP 12 SEMAINES = 84 JOURS FAÇON GITHUB)
   * ========================================================================== */
  function loadActivityDaysMap() {
    try {
      const raw = localStorage.getItem(HEAT_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') return p;
      }
    } catch (e) {}
    return {};
  }

  function recordActivityDay(weight) {
    try {
      const map = loadActivityDaysMap();
      const k = todayIsoLocal();
      map[k] = (Number(map[k]) || 0) + (Number(weight) || 1);
      // Garder 120 derniers jours max pour garder un JSON ultra-léger
      const keys = Object.keys(map).sort();
      if (keys.length > 120) {
        keys.slice(0, keys.length - 120).forEach(oldK => { delete map[oldK]; });
      }
      localStorage.setItem(HEAT_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function buildHeatmapHtml(daysMapOverride, opts) {
    const map = (daysMapOverride && typeof daysMapOverride === 'object') ? daysMapOverride : loadActivityDaysMap();
    const weeks = (opts && opts.weeks) || 12;
    const totalDays = weeks * 7;
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    // Aligner la fin de la grille sur le dimanche courant (ou aujourd'hui en dernière colonne)
    const cells = [];
    let activeDaysCount = 0;
    let weekActive = 0;
    let totalActions = 0;
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      const iso = todayIsoLocal(d);
      const cnt = Number(map[iso]) || 0;
      if (cnt > 0) {
        activeDaysCount++;
        totalActions += cnt;
        if (i < 7) weekActive++;
      }
      const lvl = cnt === 0 ? 0 : (cnt === 1 ? 1 : (cnt <= 3 ? 2 : (cnt <= 6 ? 3 : 4)));
      const dFr = d.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit' });
      cells.push({ iso, cnt, lvl, title: `${dFr} : ${cnt === 0 ? 'repos' : `${cnt} activité${cnt > 1 ? 's' : ''}`}` });
    }

    // Regrouper par colonnes de 7 jours
    const cols = [];
    for (let w = 0; w < weeks; w++) {
      cols.push(cells.slice(w * 7, (w + 1) * 7));
    }

    const compact = !!(opts && opts.compact);
    return `
      <div class="ph-heatmap-card ${compact ? 'is-compact' : ''}">
        <div class="ph-hm-head">
          <div>
            <strong style="font-size:${compact ? '0.82rem' : '0.88rem'};">🗓️ Calendrier d’assiduité (${weeks} dernières semaines)</strong>
            <div style="font-size:0.74rem; opacity:0.8; font-weight:700;">
              <strong>${activeDaysCount} jour${activeDaysCount > 1 ? 's' : ''}</strong> actif${activeDaysCount > 1 ? 's' : ''} (${totalActions} activité${totalActions > 1 ? 's' : ''}) • Cette semaine : <strong>${weekActive} j</strong>
            </div>
          </div>
          <div class="ph-hm-legend" aria-hidden="true">
            <span>Moins</span>
            <i class="ph-hm-cell l-0"></i><i class="ph-hm-cell l-1"></i><i class="ph-hm-cell l-2"></i><i class="ph-hm-cell l-3"></i><i class="ph-hm-cell l-4"></i>
            <span>Plus</span>
          </div>
        </div>
        <div class="ph-hm-grid" role="img" aria-label="Assiduité : ${activeDaysCount} jours actifs sur ${weeks} semaines">
          ${cols.map(col => `
            <div class="ph-hm-col">
              ${col.map(c => `<span class="ph-hm-cell l-${c.lvl}" title="${esc(c.title)}"></span>`).join('')}
            </div>`).join('')}
        </div>
      </div>`;
  }

  /* ==========================================================================
   * 2. 🧭 PLAYLIST « MA SÉANCE SUR-MESURE (10 MIN) » (CÔTÉ ÉLÈVE)
   * ========================================================================== */
  const CH_TO_MANIP_P = {
    'produit-en-croix': 'propgraph', 'pythagore': 'pythagore', 'nombres-relatifs': 'tokens',
    'fractions': 'frac_cutter', 'calcul-litteral-equations': 'eqbal', 'puissances': 'scale_pow10',
    'thales': 'thales', 'statistiques': 'medetendue', 'probabilites': 'probas',
    'espace-volumes': 'patrons_3d', 'cosinus': 'trigocercle', 'transformations': 'trans',
    'grandeurs-composees': 'vitesse', 'arithmetique': 'carrelage', 'triangles-egaux': 'triangles_egaux',
    'notion-fonction': 'fonctions', 'milieux-cercle-circonscrit': 'cercle',
    'pensee-informatique-scratch': 'prog_factory', 'modeles-en-barres': 'barres'
  };

  function buildSmartPlaylistItems() {
    const items = [];
    const isChOk = (id) => !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(id);
    const isModOk = (m) => !(window.PH_ACCESS && window.PH_ACCESS.isModuleUnlocked) || window.PH_ACCESS.isModuleUnlocked(m);

    // 1. Priorité Prof (Mini-éval non rendue ou Mission) OU Piège n°1 diagnostiqué
    const fe = (window.PH_ACCESS && window.PH_ACCESS.getFlashEval) ? window.PH_ACCESS.getFlashEval() : null;
    let feDone = false;
    try {
      const feMap = JSON.parse(localStorage.getItem('ph_maths4e_flash_evals_v1') || '{}') || {};
      feDone = !!(fe && feMap[fe.id]);
    } catch (e) {}

    if (fe && fe.active && !feDone) {
      items.push({
        step: 1, dur: `${fe.durationMin || 8} min`, icon: '🎯',
        tag: 'Priorité du professeur',
        title: `Mini-éval Flash : ${fe.title}`,
        desc: 'À faire en priorité pour ta classe — transmis automatiquement au professeur.',
        btn: '▶ Démarrer l’épreuve',
        runJs: "window.PH_SMART_PLAYLIST.close(); window.PH_FLASH_EVAL && window.PH_FLASH_EVAL.start();"
      });
    } else {
      // Chercher le piège n°1 dans ph_maths4e_diag_counts_v1
      let topTrap = null;
      try {
        const dc = JSON.parse(localStorage.getItem('ph_maths4e_diag_counts_v1') || '{}') || {};
        const sorted = Object.entries(dc).sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0));
        if (sorted.length && Number(sorted[0][1]) > 0) topTrap = { tag: sorted[0][0], cnt: Number(sorted[0][1]) };
      } catch (e) {}
      if (topTrap && typeof window.mapDiagTagToManip === 'function') {
        const br = window.mapDiagTagToManip(topTrap.tag);
        if (br) {
          items.push({
            step: 1, dur: '2 min', icon: '🛠️',
            tag: `Ton piège n°1 (${topTrap.cnt}×)`,
            title: `Débloquer : ${topTrap.tag}`,
            desc: `Visualise la règle en 2 minutes avec ${br.label} pour ne plus tomber dans ce piège.`,
            btn: `🧱 Ouvrir ${br.label}`,
            runJs: `window.PH_SMART_PLAYLIST.close(); window.openManipLab && window.openManipLab('${br.manipId}');`
          });
        }
      }
      if (!items.length) {
        items.push({
          step: 1, dur: '3 min', icon: '⚡',
          tag: 'Échauffement rapide',
          title: 'Flashcards Swipe (Formules & Méthodes)',
          desc: 'Glisse 10 cartes essentielles pour réactiver ta mémoire avant de calculer.',
          btn: '🃏 Lancer Swipe',
          runJs: "window.PH_SMART_PLAYLIST.close(); defisSubTab='fc_swipe'; switchStudentTab('defis'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#stuSwipeFcWrap', '⚡ Flashcards Swipe ouvertes !');"
        });
      }
    }

    // 2. Routine quotidienne : Défi du jour (si pas fait) OU Carnet d'erreurs OU Flashcards
    let dailyDoneToday = false;
    try {
      const dd = JSON.parse(localStorage.getItem('ph_maths4e_daily_done_v1') || '{}') || {};
      dailyDoneToday = (dd.date === todayIsoLocal());
    } catch (e) {}
    let bugsN = 0;
    try {
      const nb = JSON.parse(localStorage.getItem('ph_maths4e_error_notebook_v1') || '[]') || [];
      bugsN = Array.isArray(nb) ? nb.length : 0;
    } catch (e) {}

    if (isModOk('defi_jour') && !dailyDoneToday) {
      items.push({
        step: 2, dur: '3 min', icon: '📅',
        tag: 'Routine du jour',
        title: 'Défi du jour (3 questions)',
        desc: 'Entretiens ta régularité quotidienne et allume la case d’aujourd’hui dans ta Heatmap !',
        btn: '📅 Lancer les 3 Q',
        runJs: "window.PH_SMART_PLAYLIST.close(); openStudentDailyChallenge(); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#defisPanel', '📅 Défi du jour lancé !');"
      });
    } else if (bugsN > 0) {
      items.push({
        step: 2, dur: '3 min', icon: '🧹',
        tag: 'Réparation ciblée',
        title: `Réparer ${Math.min(2, bugsN)} erreur${bugsN > 1 ? 's' : ''} du Carnet`,
        desc: `Tu as ${bugsN} notion(s) en cours de réparation : 2 réussites de suite pour les valider !`,
        btn: '🧹 Ouvrir le Carnet',
        runJs: "window.PH_SMART_PLAYLIST.close(); defisSubTab='errors'; prepareErrCleanItem(); switchStudentTab('defis'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#defisPanel', '🧹 Carnet d’erreurs ouvert !');"
      });
    } else {
      items.push({
        step: 2, dur: '3 min', icon: '📐',
        tag: 'Réflexe géométrie',
        title: 'Lire les codages d’une figure (Pièges SVG)',
        desc: 'Entraîne ton œil à distinguer ce qui est vraiment codé de ce qu’on croit voir.',
        btn: '📐 Tester 3 figures',
        runJs: "window.PH_SMART_PLAYLIST.close(); defisSubTab='codages'; switchStudentTab('defis'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#stuCodagesWrap', '📐 Atelier Codages ouvert !');"
      });
    }

    // 3. Action de fond : Prochaine Ceinture OU Parcours Express 10 min sur un chapitre ouvert
    const unlockedChs = (typeof CHAPTERS !== 'undefined' ? CHAPTERS : []).filter(c => isChOk(c.id));
    let objMap = {};
    try { objMap = JSON.parse(localStorage.getItem('ph_maths4e_student_objectifs_v1') || '{}') || {}; } catch (e) {}
    let targetCh = unlockedChs[0] || null;
    if (typeof OBJECTIFS_4E !== 'undefined' && unlockedChs.length) {
      const scored = unlockedChs.map(ch => {
        const oCh = OBJECTIFS_4E.find(o => o.chapterId === ch.id);
        const its = (oCh && oCh.items) || [];
        const acq = its.filter(it => Number(objMap[it.id]) === 2).length;
        const pct = its.length ? acq / its.length : 1;
        return { ch, pct };
      }).sort((a, b) => a.pct - b.pct);
      if (scored[0]) targetCh = scored[0].ch;
    }

    if (targetCh && window.PH_EXPRESS_10) {
      items.push({
        step: 3, dur: '5 min', icon: '⚡',
        tag: 'Chapitre à renforcer',
        title: `Parcours Express : ${targetCh.title}`,
        desc: 'Méthode + 5 questions ciblées + 1 copie anti-piège pour faire pousser ta Rosace !',
        btn: '⚡ Lancer le Parcours',
        runJs: `window.PH_SMART_PLAYLIST.close(); window.PH_EXPRESS_10.open('${targetCh.id}');`
      });
    } else if (isModOk('ceintures')) {
      items.push({
        step: 3, dur: '4 min', icon: '🥋',
        tag: 'Progression calcul',
        title: 'Avancer sur ta prochaine Ceinture de calcul',
        desc: 'Un entraînement libre ou un passage officiel pour décrocher ton prochain diplôme.',
        btn: '🥋 Ouvrir les Ceintures',
        runJs: "window.PH_SMART_PLAYLIST.close(); defisSubTab='belts'; switchStudentTab('defis'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#defisPanel', '🥋 Ceintures de calcul ouvertes !');"
      });
    }
    return items;
  }

  function openSmartPlaylistModal() {
    let ov = document.getElementById('phSmartPlaylistOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phSmartPlaylistOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:9540; background:rgba(15,23,42,0.82); backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:14px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeSmartPlaylistModal(); });
      document.body.appendChild(ov);
    }
    const items = buildSmartPlaylistItems();
    const hmHtml = buildHeatmapHtml(null, { weeks: 12, compact: true });
    ov.innerHTML = `
      <div class="ph-sp-card" style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:650px; width:100%; max-height:92vh; overflow:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:9px;">
          <div>
            <strong style="font-size:1.1rem; color:#1e3a8a;">🧭 Ma Séance Sur-Mesure (10 min)</strong>
            <div style="font-size:0.78rem; color:#475569; font-weight:700;">Calculée automatiquement d’après tes priorités, tes pièges et ta classe.</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="window.PH_SMART_PLAYLIST.close()">✕</button>
        </div>

        <div style="display:flex; flex-direction:column; gap:9px;">
          ${items.map(it => `
            <div class="ph-sp-step" style="background:#f8fafc; border:1.8px solid #cbd5e1; border-left:5px solid #4f46e5; border-radius:14px; padding:11px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <div style="flex:1; min-width:210px;">
                <div style="font-size:0.72rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Étape ${it.step} / ${items.length} • ${esc(it.tag)} • ⏱️ ${esc(it.dur)}</div>
                <div style="font-size:0.96rem; font-weight:900; color:#0f172a; margin-top:2px;">${it.icon} ${esc(it.title)}</div>
                <div style="font-size:0.79rem; color:#475569; font-weight:600; margin-top:2px;">${esc(it.desc)}</div>
              </div>
              <button type="button" class="btn btn-primary" style="padding:7px 13px; font-size:0.82rem; font-weight:900; white-space:nowrap;" onclick="${it.runJs}">${esc(it.btn)}</button>
            </div>`).join('')}
        </div>

        ${hmHtml}
      </div>`;
    ov.style.display = 'flex';
  }

  function closeSmartPlaylistModal() {
    const ov = document.getElementById('phSmartPlaylistOverlay');
    if (ov) ov.style.display = 'none';
  }

  /* ==========================================================================
   * 3. 🗳️ BANDEAU DE VOTE LIVE ÉLÈVE (SONDAGE FLASH DU PROFESSEUR AU TBI)
   * ========================================================================== */
  const POLL_VOTED_KEY = 'ph_maths4e_live_poll_voted_v1';

  function _getVotedMap() {
    try { return JSON.parse(localStorage.getItem(POLL_VOTED_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function _saveVoted(pollId, choiceIdx) {
    const m = _getVotedMap();
    m[pollId] = choiceIdx;
    try { localStorage.setItem(POLL_VOTED_KEY, JSON.stringify(m)); } catch (e) {}
  }

  function getStudentLivePollBannerHtml() {
    const poll = (window.PH_ACCESS && window.PH_ACCESS.getLivePoll) ? window.PH_ACCESS.getLivePoll() : null;
    if (!poll || !poll.active || !poll.id) return '';
    const votedMap = _getVotedMap();
    const myChoice = votedMap[poll.id];
    const hasVoted = myChoice !== undefined;
    const letters = ['A', 'B', 'C', 'D'];
    const opts = Array.isArray(poll.options) ? poll.options : [];

    return `
      <div class="ph-livepoll-banner" role="region" aria-label="Sondage Live du professeur">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; width:100%;">
          <span style="font-size:0.72rem; font-weight:900; letter-spacing:0.06em; text-transform:uppercase; color:#9a3412;">🗳️ SONDAGE FLASH LIVE AU TBI — VOTE ANONYME</span>
          <button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" onclick="window.PH_LIVE_POLL_STU.refresh()">🔄 Actualiser</button>
        </div>
        <div style="font-size:1.02rem; font-weight:900; color:#0f172a; line-height:1.35;">${esc(poll.question)}</div>
        ${hasVoted ? `
          <div style="background:#dcfce7; border:1.5px solid #16a34a; color:#14532d; border-radius:10px; padding:8px 12px; font-size:0.86rem; font-weight:900;">
            ✅ Ton vote (<strong>${letters[myChoice] || ''} — ${esc(opts[myChoice] || '')}</strong>) a été envoyé anonymement au TBI !
            ${poll.revealed && typeof poll.correctIdx === 'number' ? `<div style="margin-top:4px; color:#0f172a;">🎯 Réponse révélée au TBI : <strong>${letters[poll.correctIdx]} — ${esc(opts[poll.correctIdx] || '')}</strong></div>` : ''}
          </div>
        ` : `
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(145px, 1fr)); gap:7px; width:100%;">
            ${opts.map((opt, idx) => `
              <button type="button" class="btn btn-primary" style="padding:9px 11px; font-size:0.86rem; font-weight:900; text-align:left;" onclick="window.PH_LIVE_POLL_STU.vote('${esc(poll.id)}', ${idx})">
                <span style="display:inline-block; min-width:22px; background:rgba(255,255,255,0.22); border-radius:6px; text-align:center; margin-right:6px;">${letters[idx] || idx + 1}</span>${esc(opt)}
              </button>`).join('')}
          </div>`}
      </div>`;
  }

  function submitStudentLivePollVote(pollId, choiceIdx) {
    const poll = (window.PH_ACCESS && window.PH_ACCESS.getLivePoll) ? window.PH_ACCESS.getLivePoll() : null;
    if (!poll || poll.id !== pollId) return;
    const letters = ['A', 'B', 'C', 'D'];
    const opts = Array.isArray(poll.options) ? poll.options : [];
    const isOk = (typeof poll.correctIdx === 'number') ? (choiceIdx === poll.correctIdx) : true;
    _saveVoted(pollId, choiceIdx);
    recordActivityDay(1);
    try {
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
        window.PH_CLOUD.logActivity('LIVE_POLL', pollId, choiceIdx, opts.length, isOk ? 100 : 0, [letters[choiceIdx] || String(choiceIdx)]);
      }
      if (typeof window.flushPendingCloudSyncNow === 'function') window.flushPendingCloudSyncNow();
    } catch (e) {}
    if (typeof window.phUiToast === 'function') window.phUiToast('🗳️ Vote anonyme envoyé au TBI !');
    if (typeof window.renderStudentMissionCards === 'function') window.renderStudentMissionCards();
  }

  function refreshStudentLivePoll() {
    if (window.PH_ACCESS && window.PH_ACCESS.fetchStudentClassAccess) {
      window.PH_ACCESS.fetchStudentClassAccess().then(() => {
        if (typeof window.renderStudentMissionCards === 'function') window.renderStudentMissionCards();
      });
    }
  }

  // Vérification discrète toutes les 25 s si en ligne & connecté (pour voir apparaître un sondage Live lancé en classe)
  if (!document.getElementById('viewHub') && !document.getElementById('hubHomeView')) {
    setInterval(() => {
      if (document.hidden || !navigator.onLine) return;
      if (window.PH_CLOUD && window.PH_CLOUD.getStudentCode && window.PH_CLOUD.getStudentCode() && window.PH_ACCESS && window.PH_ACCESS.fetchStudentClassAccess) {
        window.PH_ACCESS.fetchStudentClassAccess().catch(() => {});
      }
    }, 25000);
  }

  window.PH_HEATMAP = {
    KEY: HEAT_KEY,
    load: loadActivityDaysMap,
    record: recordActivityDay,
    renderHtml: buildHeatmapHtml
  };
  window.PH_SMART_PLAYLIST = {
    open: openSmartPlaylistModal,
    close: closeSmartPlaylistModal,
    build: buildSmartPlaylistItems
  };
  window.PH_LIVE_POLL_STU = {
    getBannerHtml: getStudentLivePollBannerHtml,
    vote: submitStudentLivePollVote,
    refresh: refreshStudentLivePoll
  };
})();
