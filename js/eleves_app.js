/* ==========================================================================
 * PORTAIL ÉLÈVES — APPLICATION PRINCIPALE (js/eleves_app.js — v209)
 * Extrait de eleves.html pour chargement 100 % defer & mise en cache PWA.
 * ========================================================================== */
const EX_STORAGE_PREFIX = 'paul_hermann_exerciceur_v1_';

    /* ==================== HELPERS ACCÈS PAR CLASSE (v211) ==================== */
    function _accChOk(chId) {
      return !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(chId);
    }
    function _accExOk(ex) {
      return !(window.PH_ACCESS && window.PH_ACCESS.isExerciceurUnlocked) || window.PH_ACCESS.isExerciceurUnlocked(ex);
    }
    function _accAutoOk(it) {
      return !(window.PH_ACCESS && window.PH_ACCESS.isAutomatismeUnlocked) || window.PH_ACCESS.isAutomatismeUnlocked(it);
    }
    function _accModOk(modKey) {
      return !(window.PH_ACCESS && window.PH_ACCESS.isModuleUnlocked) || window.PH_ACCESS.isModuleUnlocked(modKey);
    }
    function _accIsRestricted() {
      return !!(window.PH_ACCESS && window.PH_ACCESS.getRuleForClass && window.PH_ACCESS.getRuleForClass().restricted);
    }
    function _accLockedNotice(label) {
      if (window.PH_ACCESS && window.PH_ACCESS.showLockedNotice) window.PH_ACCESS.showLockedNotice(label);
    }
    function _accLockedBoxHtml(icon, title, sub) {
      return `
        <div class="ph-module-locked-box">
          <div style="font-size:2.6rem;">${icon || '🔒'}</div>
          <strong>🔒 ${escapeHtml(title || 'Bientôt disponible en classe')}</strong>
          <div style="font-size:0.88rem; font-weight:600; line-height:1.45;">${escapeHtml(sub || 'Ton professeur débloquera cet atelier dès que le chapitre sera abordé en classe.')}</div>
        </div>`;
    }

    const AUTO_STAT_ID = 'ex_automatismes';
    const DNB_STAT_ID = 'ex_dnb_automatismes';
    const STUDENT_OBJ_KEY = 'ph_maths4e_student_objectifs_v1';
    const LEITNER_KEY = 'ph_maths4e_leitner_v1';
    const LEITNER_INTERVALS = { 1: 1, 2: 3, 3: 7, 4: 15, 5: 30 };

    function getLocalDateKey(offsetDays = 0) {
      const d = new Date();
      d.setHours(12, 0, 0, 0);
      if (offsetDays) d.setDate(d.getDate() + offsetDays);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }

    function loadLeitnerData() {
      try {
        const raw = localStorage.getItem(LEITNER_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && typeof p === 'object') {
            return {
              streak: Number(p.streak) || 0,
              lastDay: String(p.lastDay || ''),
              ritualsDone: Number(p.ritualsDone) || 0,
              boxes: (p.boxes && typeof p.boxes === 'object') ? p.boxes : {}
            };
          }
        }
      } catch (e) {}
      return { streak: 0, lastDay: '', ritualsDone: 0, boxes: {} };
    }

    function saveLeitnerData(data) {
      try { localStorage.setItem(LEITNER_KEY, JSON.stringify(data)); } catch (e) {}
    }

    function updateLeitnerItem(itemNum, isCorrect) {
      const data = loadLeitnerData();
      const key = String(itemNum);
      const cur = data.boxes[key] || { box: 1, nextDue: '', ok: 0, err: 0 };
      const prevBox = Number(cur.box) || 1;
      const newBox = isCorrect ? Math.min(5, prevBox + 1) : 1;
      const nextDays = LEITNER_INTERVALS[newBox] || 1;
      data.boxes[key] = {
        box: newBox,
        nextDue: getLocalDateKey(nextDays),
        ok: (Number(cur.ok) || 0) + (isCorrect ? 1 : 0),
        err: (Number(cur.err) || 0) + (isCorrect ? 0 : 1)
      };
      saveLeitnerData(data);
      return { prevBox, newBox, nextDays };
    }

    function recordDailyRitualCompletion() {
      const data = loadLeitnerData();
      const today = getLocalDateKey(0);
      const yesterday = getLocalDateKey(-1);
      if (data.lastDay === today) {
        data.ritualsDone++;
      } else if (data.lastDay === yesterday) {
        data.streak = (Number(data.streak) || 0) + 1;
        data.lastDay = today;
        data.ritualsDone++;
      } else {
        data.streak = 1;
        data.lastDay = today;
        data.ritualsDone++;
      }
      saveLeitnerData(data);
      return data;
    }

    function getLeitnerSummary() {
      const data = loadLeitnerData();
      const today = getLocalDateKey(0);
      const bank = (AUTOMATISMES_BANK || []).filter(it => _accAutoOk(it));
      const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      let dueCount = 0, unseenCount = 0;
      bank.forEach(it => {
        const entry = data.boxes[String(it.n)];
        if (!entry) {
          unseenCount++;
        } else {
          const b = Math.min(5, Math.max(1, Number(entry.box) || 1));
          counts[b]++;
          if (!entry.nextDue || entry.nextDue <= today) dueCount++;
        }
      });
      const doneToday = data.lastDay === today;
      const streakActive = (data.lastDay === today || data.lastDay === getLocalDateKey(-1)) ? data.streak : 0;
      return { counts, dueCount, unseenCount, masteredLong: counts[4] + counts[5], doneToday, streak: streakActive, ritualsDone: data.ritualsDone };
    }

    function pickLeitnerRitualItems(count = 5) {
      const data = loadLeitnerData();
      const today = getLocalDateKey(0);
      const bank = AUTOMATISMES_BANK || [];
      const due = [];
      const unseen = [];
      const future = [];

      bank.forEach(it => {
        const entry = data.boxes[String(it.n)];
        if (!entry) unseen.push(it);
        else if (!entry.nextDue || entry.nextDue <= today) due.push({ it, box: Number(entry.box) || 1, due: entry.nextDue || '' });
        else future.push({ it, box: Number(entry.box) || 1, due: entry.nextDue || '' });
      });

      due.sort((a, b) => a.box - b.box || a.due.localeCompare(b.due));
      future.sort((a, b) => a.box - b.box || a.due.localeCompare(b.due));
      const shuffledUnseen = shuffle(unseen);

      const ordered = [
        ...due.map(x => ({ it: x.it, box: x.box, reason: x.box === 1 ? '🔴 À consolider' : `🔁 Révision B${x.box}` })),
        ...shuffledUnseen.map(it => ({ it, box: 0, reason: '✨ Nouvel automatisme' })),
        ...future.map(x => ({ it: x.it, box: x.box, reason: `📦 Boîte ${x.box}` }))
      ];
      return ordered.slice(0, Math.min(count, ordered.length));
    }

    function renderRitualHeroBar() {
      const el = document.getElementById('ritualHeroBar');
      if (!el) return;
      const st = getLeitnerSummary();
      const dueText = st.dueCount > 0
        ? `<strong>${st.dueCount} notion${st.dueCount > 1 ? 's' : ''} à réviser aujourd'hui</strong> (sélection automatique selon ta mémoire)`
        : (st.doneToday
          ? `Bravo ! Ton rituel du jour est validé — tu peux faire une série bonus quand tu veux.`
          : `5 questions rapides ciblées sur tes points à renforcer (Boîtes de mémoire 1 → 5).`);
      el.innerHTML = `
        <div class="ritual-hero-left">
          <div class="ritual-title">
            <span>🧠 Rituel « 5 min / jour » — Répétition espacée</span>
            ${st.streak > 0 ? `<span style="background:rgba(245,158,11,0.22); border:1px solid #fbbf24; color:#fde68a; padding:2px 9px; border-radius:999px; font-size:0.78rem;">🔥 ${st.streak} jour${st.streak > 1 ? 's' : ''} d'affilée</span>` : ''}
            ${st.doneToday ? `<span style="background:rgba(34,197,94,0.22); border:1px solid #4ade80; color:#bbf7d0; padding:2px 9px; border-radius:999px; font-size:0.78rem;">✅ Fait aujourd'hui</span>` : ''}
          </div>
          <div class="ritual-sub">${dueText}</div>
          <div class="leitner-mini-row" title="Boîte 1 = demain • Boîte 2 = 3 j • Boîte 3 = 7 j • Boîte 4 = 15 j • Boîte 5 = 30 j">
            <span class="leitner-box-pill" style="border-color:#f87171;">🔴 B1 (1j) : ${st.counts[1]}</span>
            <span class="leitner-box-pill" style="border-color:#fbbf24;">🟠 B2 (3j) : ${st.counts[2]}</span>
            <span class="leitner-box-pill" style="border-color:#38bdf8;">🔵 B3 (7j) : ${st.counts[3]}</span>
            <span class="leitner-box-pill" style="border-color:#818cf8;">🟣 B4 (15j) : ${st.counts[4]}</span>
            <span class="leitner-box-pill" style="border-color:#4ade80;">🟢 B5 (30j) : ${st.counts[5]}</span>
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn-ritual-go ${st.doneToday ? 'done' : ''}" onclick="launchDailyRitual5Min()">
            ${st.doneToday ? '🔄 Rituel bonus (5 Q.)' : '🧠 Lancer mon Rituel 5 min'}
          </button>
          <button type="button" class="btn-ritual-go" style="background:#38bdf8; color:#0f172a; box-shadow:0 4px 14px rgba(56,189,248,0.35);" onclick="openStudentDailyChallenge()">
            📅 Défi du jour (3 Q.)
          </button>
        </div>`;
    }

    function launchDailyRitual5Min() {
      switchStudentTab('automatismes');
      startAutoSeries('ritual');
    }
    let currentTab = 'accueil';
    let activeMethodChapter = null;

    /* -------------------- LECTURE PROGRESSION LOCALE (PASSEPORT 4e) -------------------- */
    function readLocalExStats(exId) {
      try {
        const raw = localStorage.getItem(EX_STORAGE_PREFIX + exId);
        if (raw) {
          const p = JSON.parse(raw);
          return { xp: Number(p.xp) || 0, bestScore: Number(p.bestScore) || 0 };
        }
      } catch (e) {}
      return { xp: 0, bestScore: 0 };
    }

    function saveLocalExStats(exId, addXp, scoreVal) {
      try {
        const prev = readLocalExStats(exId);
        const next = {
          xp: prev.xp + Math.max(0, Number(addXp) || 0),
          bestScore: Math.max(prev.bestScore, Number(scoreVal) || 0),
          updatedAt: new Date().toISOString()
        };
        localStorage.setItem(EX_STORAGE_PREFIX + exId, JSON.stringify(next));
        try { if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush(false); } catch (e) {}
        return next;
      } catch (e) {
        return { xp: 0, bestScore: 0 };
      }
    }

    function getRankFromXp(totalXp) {
      if (totalXp >= 1500) return '👑 Maître 4e';
      if (totalXp >= 800)  return '🏆 Expert 4e';
      if (totalXp >= 350)  return '🚀 Confirmé';
      if (totalXp >= 100)  return '⭐ Apprenti';
      return '🧭 Explorateur';
    }

    function renderPassportBar() {
      const bar = document.getElementById('passportBar');
      if (!bar) return;
      let totalXp = 0;
      let activeModules = 0;
      const list = EXERCICEURS || [];
      list.forEach(ex => {
        const s = readLocalExStats(ex.id);
        totalXp += s.xp;
        if (s.xp > 0 || s.bestScore > 0) activeModules++;
      });
      const autoStats = readLocalExStats(AUTO_STAT_ID);
      const dnbStats = readLocalExStats(DNB_STAT_ID);
      totalXp += autoStats.xp + dnbStats.xp;
      const pctModules = list.length ? Math.round((activeModules / list.length) * 100) : 0;
      const rank = getRankFromXp(totalXp);
      const dnbBestStr = dnbStats.bestScore ? `${((dnbStats.bestScore / 100) * 6).toFixed(1).replace('.', ',')} / 6` : 'À tester';
      const objCounts = getStudentObjectifsSummary();

      const lastAct = typeof loadLastStudentActivity === 'function' ? loadLastStudentActivity() : null;
      const suiviOpen = document.getElementById('studentSuiviDrawer') && document.getElementById('studentSuiviDrawer').classList.contains('open');
      bar.innerHTML = `
        <div class="passport-left">
          <span class="passport-rank-badge">${rank}</span>
          <div class="passport-stats">
            <span class="passport-pill">⭐ ${totalXp} XP</span>
            <button type="button" class="passport-pill" id="stuCloudSyncPill" style="display:none; cursor:pointer; font-weight:900;" onclick="window.openStudentCloudCodeModal && window.openStudentCloudCodeModal()" title="Synchroniser ma progression avec mon code anonyme">🔑 Mon code classe</button>
            <button type="button" class="passport-pill" id="btnToggleSuiviDrawer" style="background:#f1f5f9; color:#1e293b; border-color:#94a3b8; cursor:pointer; font-weight:900;" onclick="toggleStudentSuiviDrawer()">📊 Mon suivi ${suiviOpen ? '▴' : '▾'}</button>
          </div>
        </div>`;
      const extraBox = document.getElementById('studentSuiviExtraStats');
      if (extraBox) {
        extraBox.innerHTML = `
          <span class="passport-pill" style="background:#eef2ff; color:#312e81; border-color:#c7d2fe;">🎓 DNB /6 : ${dnbBestStr}</span>
          <span class="passport-pill" style="background:#fef3c7; color:#92400e; border-color:#fcd34d; cursor:pointer;" onclick="defisSubTab='boss'; switchStudentTab('defis')">👑 Boss : ${Object.keys(loadBossProgress().beaten || {}).length}/${(CHAPTERS || []).length}</span>
          <span class="passport-pill" style="background:#ede9fe; color:#5b21b6; border-color:#c4b5fd; cursor:pointer;" onclick="switchStudentTab('jeux')">🕹️ Victoires IA : ${typeof loadStuAiGamesStats === 'function' ? (loadStuAiGamesStats().wins || 0) : 0}</span>
          <span class="passport-pill" style="background:#fef9c3; color:#713f12; border-color:#facc15; cursor:pointer;" onclick="defisSubTab='belts'; switchStudentTab('defis')">🥋 ${getStudentHighestBeltLabel()} • ${getBeltTitleFromCount(Object.keys(loadStudentBelts()).length)}</span>
          <span class="passport-pill" style="background:#ecfdf5; color:#065f46; border-color:#6ee7b7; cursor:pointer;" onclick="defisSubTab='padlock'; switchStudentTab('defis')">🔓 Cadenas : ${Object.keys(loadPadlockProgress()).length}/${(CHAPTERS || []).length}</span>
          <span class="passport-pill" style="background:#ffedd5; color:#9a3412; border-color:#fdba74; cursor:pointer;" onclick="openStudentDailyChallenge()">🔥 Flamme : ${loadDailyStreak().streak || 0} j</span>
          <span class="passport-pill" style="background:#fef2f2; color:#991b1b; border-color:#fca5a5; cursor:pointer;" onclick="defisSubTab='errors'; switchStudentTab('defis')">🛠️ Bugs à réparer : ${loadErrorNotebook().length}</span>
          <span class="passport-pill" style="background:#dbeafe; color:#1e3a8a; border-color:#60a5fa; cursor:pointer; font-weight:900;" onclick="window.openStudentProgressReport && window.openStudentProgressReport()">📈 Mon Bilan</span>`;
      }
      bar.innerHTML += `
        <div class="passport-progress-wrap">
          <div style="display:flex; justify-content:space-between; font-size:0.74rem; font-weight:800; color:#475569;">
            <span>Passeport 4<sup>e</sup></span>
            <span>${pctModules} %</span>
          </div>
          <div class="passport-progress-track">
            <div class="passport-progress-fill" style="width:${pctModules}%;"></div>
          </div>
        </div>`;
      try { if (window.PH_CLOUD && window.PH_CLOUD.updateBadge) window.PH_CLOUD.updateBadge(); } catch (e) {}
      try { if (typeof window.renderStudentMissionCards === 'function') window.renderStudentMissionCards(); } catch (e) {}
    }

    function getExForChapterId(chId) {
      return (EXERCICEURS || []).find(ex => Array.isArray(ex.chapterIds) && ex.chapterIds.includes(chId)) || null;
    }

    function buildStudentExUrl(file) {
      if (!file) return 'eleves.html';
      return file + (file.includes('?') ? '&' : '?') + 'from=eleves';
    }

    function toggleStudentDys() {
      const isDys = document.body.classList.toggle('dys-mode');
      const btn = document.getElementById('btnDysToggle');
      if (btn) btn.classList.toggle('active', isDys);
      try { localStorage.setItem('ph_maths4e_student_dys', isDys ? '1' : '0'); } catch (e) {}
    }


    function scrollToStudentWorkspace(selector, toastMsg) {
      if (toastMsg && typeof window.phUiToast === 'function') {
        window.phUiToast(toastMsg);
      }
      setTimeout(() => {
        const el = (selector && document.querySelector(selector))
          || document.getElementById('defisPanel')
          || document.getElementById('autoPanel')
          || document.getElementById('aventurePanel')
          || document.getElementById('portalGrid');
        if (!el || el.style.display === 'none') return;
        try {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (e) {
          el.scrollIntoView();
        }
        el.classList.remove('ph-focus-flash');
        void el.offsetWidth;
        el.classList.add('ph-focus-flash');
        setTimeout(() => el.classList.remove('ph-focus-flash'), 1400);
      }, 75);
    }
    window.scrollToStudentWorkspace = scrollToStudentWorkspace;

    function switchStudentTab(tab) {
      currentTab = tab || 'accueil';
      const isAteliersFamily = ['exerciceurs', 'methodes', 'objectifs', 'jeux', 'defis'].includes(currentTab);
      const isWorkTab = currentTab !== 'accueil';
      if (document.body) {
        document.body.classList.toggle('stu-work-tab', isWorkTab);
        document.body.classList.remove('stu-home-expanded');
      }
      if (typeof saveLastStudentTab === 'function') saveLastStudentTab(currentTab);
      const tabsMap = [
        ['tabBtnHome', currentTab === 'accueil'],
        ['tabBtnAdv',  currentTab === 'aventure'],
        ['tabBtnAuto', currentTab === 'automatismes'],
        ['tabBtnEx',   isAteliersFamily]
      ];
      tabsMap.forEach(([id, active]) => {
        const el = document.getElementById(id);
        if (el) {
          el.classList.toggle('active', active);
          el.setAttribute('aria-selected', active ? 'true' : 'false');
        }
      });
      document.querySelectorAll('#phMobileBottomNav .mob-nav-btn').forEach(btn => {
        const tKey = btn.dataset.tab;
        const isAct = (tKey === currentTab) || (tKey === 'exerciceurs' && isAteliersFamily);
        btn.classList.toggle('active', isAct);
        btn.setAttribute('aria-current', isAct ? 'page' : 'false');
      });
      const atNav = document.getElementById('stuAteliersNav');
      if (atNav) {
        atNav.style.display = isAteliersFamily ? 'flex' : 'none';
        const curAt = currentTab === 'defis'
          ? (defisSubTab === 'redaction' ? 'redaction' : (defisSubTab === 'trouve_erreur' ? 'trouve_erreur' : 'defis'))
          : currentTab;
        atNav.querySelectorAll('.stu-at-pill').forEach(b => b.classList.toggle('active', b.dataset.at === curAt));
      }

      const searchWrap = document.getElementById('studentSearchWrap');
      const advPanel = document.getElementById('aventurePanel');
      const grid = document.getElementById('portalGrid');
      const autoPanel = document.getElementById('autoPanel');
      const objPanel = document.getElementById('objPanel');
      const jeuxPanel = document.getElementById('jeuxPanel');
      const defisPanel = document.getElementById('defisPanel');

      if (tab !== 'automatismes' && autoQuiz.phase === 'playing') {
        stopAutoTimer();
        autoQuiz.phase = 'setup';
      }
      if (tab !== 'defis' && typeof stuCan !== 'undefined' && stuCan.phase === 'playing') {
        stopStuCanTimer();
        stuCan.phase = 'setup';
      }
      if (tab !== 'defis' && typeof stuBelt !== 'undefined' && stuBelt.phase === 'playing') {
        stopStuBeltTimer();
        stuBelt.phase = 'list';
      }
      if (tab !== 'defis' && typeof stopDictationAudioAndTimer === 'function' && typeof dictState !== 'undefined' && dictState.phase === 'playing') {
        stopDictationAudioAndTimer();
        dictState.phase = 'setup';
      }
      if (tab !== 'jeux' && typeof stopAllStuGameTimers === 'function') {
        stopAllStuGameTimers();
      }
      if (window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop();
      syncStudentCalcLock();

      if (advPanel) advPanel.style.display = 'none';
      if (currentTab === 'accueil') {
        if (searchWrap) searchWrap.style.display = 'none';
        if (grid) grid.style.display = 'none';
        if (autoPanel) autoPanel.style.display = 'none';
        if (objPanel) objPanel.style.display = 'none';
        if (jeuxPanel) jeuxPanel.style.display = 'none';
        if (defisPanel) defisPanel.style.display = 'none';
        renderPassportBar();
        if (typeof window.renderStudentMissionCards === 'function') window.renderStudentMissionCards();
      } else if (currentTab === 'aventure') {
        if (searchWrap) searchWrap.style.display = 'block';
        if (grid) grid.style.display = 'none';
        if (autoPanel) autoPanel.style.display = 'none';
        if (objPanel) objPanel.style.display = 'none';
        if (jeuxPanel) jeuxPanel.style.display = 'none';
        if (defisPanel) defisPanel.style.display = 'none';
        if (advPanel) advPanel.style.display = 'flex';
        if (typeof window.renderAventurePanel === 'function') window.renderAventurePanel();
      } else if (tab === 'automatismes') {
        if (searchWrap) searchWrap.style.display = 'block';
        if (grid) grid.style.display = 'none';
        if (autoPanel) autoPanel.style.display = 'block';
        if (objPanel) objPanel.style.display = 'none';
        if (jeuxPanel) jeuxPanel.style.display = 'none';
        if (defisPanel) defisPanel.style.display = 'none';
        renderAutoPanel();
      } else if (tab === 'objectifs') {
        if (searchWrap) searchWrap.style.display = 'block';
        if (grid) grid.style.display = 'none';
        if (autoPanel) autoPanel.style.display = 'none';
        if (objPanel) objPanel.style.display = 'flex';
        if (jeuxPanel) jeuxPanel.style.display = 'none';
        if (defisPanel) defisPanel.style.display = 'none';
        renderObjectifsPanel();
      } else if (tab === 'jeux') {
        if (searchWrap) searchWrap.style.display = 'block';
        if (grid) grid.style.display = 'none';
        if (autoPanel) autoPanel.style.display = 'none';
        if (objPanel) objPanel.style.display = 'none';
        if (jeuxPanel) jeuxPanel.style.display = 'flex';
        if (defisPanel) defisPanel.style.display = 'none';
        if (!_accModOk('jeux')) {
          if (jeuxPanel) jeuxPanel.innerHTML = _accLockedBoxHtml('🕹️', 'Jeux vs IA — Bientôt en classe', 'Ton professeur n’a pas encore activé la salle de jeux pour ta classe.');
        } else if (typeof renderStudentGamesPanel === 'function') {
          renderStudentGamesPanel();
        }
      } else if (tab === 'defis') {
        if (searchWrap) searchWrap.style.display = 'block';
        if (grid) grid.style.display = 'none';
        if (autoPanel) autoPanel.style.display = 'none';
        if (objPanel) objPanel.style.display = 'none';
        if (jeuxPanel) jeuxPanel.style.display = 'none';
        if (defisPanel) defisPanel.style.display = 'flex';
        renderDefisPanel();
      } else {
        if (searchWrap) searchWrap.style.display = 'block';
        if (grid) grid.style.display = 'grid';
        if (autoPanel) autoPanel.style.display = 'none';
        if (objPanel) objPanel.style.display = 'none';
        if (jeuxPanel) jeuxPanel.style.display = 'none';
        if (defisPanel) defisPanel.style.display = 'none';
        renderStudentPortal();
      }
    }


    /* ==================== 🔍 RECHERCHE UNIFIÉE « TOUT-EN-UN » PORTAIL ÉLÈVES (v258) ==================== */

    /* ==================== TABLE CANONIQUE DÉFIS PAR CHAPITRE (v313) ==================== */

    /* ==================== STYLE CAHIER SEYÈS APAISANT (v356) ==================== */
    const CAHIER_LS_KEY = 'ph_maths4e_cahier_mode_v1';
    function applyStudentCahierMode(on) {
      document.body.classList.toggle('cahier-mode', !!on);
      const b1 = document.getElementById('btnStudentCahier');
      if (b1) b1.innerHTML = `<span>📓 Style Cahier (Seyès) : ${on ? 'ON' : 'OFF'}</span>`;
      const b2 = document.getElementById('btnStuCahierStyle');
      if (b2) {
        b2.className = on ? 'btn btn-indigo' : 'btn btn-secondary';
        b2.textContent = on ? '📓 Style Cahier : ON' : '📓 Style Cahier';
      }
    }
    window.toggleStudentCahierMode = function () {
      const next = !document.body.classList.contains('cahier-mode');
      try { localStorage.setItem(CAHIER_LS_KEY, next ? '1' : '0'); } catch (e) {}
      applyStudentCahierMode(next);
    };
    try { if (localStorage.getItem(CAHIER_LS_KEY) === '1') applyStudentCahierMode(true); } catch (e) {}

    const PH_CHAPTER_DEFI_MAP = {
      'produit-en-croix':            { sub: 'prop_ch01',      wrap: '#stuPropWrap',          label: '📊 Défi Proportionnalité' },
      'pythagore':                   { sub: 'pythagore_ch02', wrap: '#stuPythagoreWrap',     label: '📐 Défi Pythagore' },
      'nombres-relatifs':            { sub: 'relatifs_ch03',  wrap: '#stuRelatifsWrap',      label: '± Défi Relatifs' },
      'fractions':                   { sub: 'bataille_frac',  wrap: '#stuBatailleFracWrap',  label: '🃏 Bataille Fractions' },
      'calcul-litteral-equations':   { sub: 'litteral_ch05',  wrap: '#stuLitteralWrap',      label: '🔤 Défi Littéral & Éq.' },
      'puissances':                  { sub: 'puissances_ch06',wrap: '#stuPuissancesWrap',    label: '⚡ Défi Puissances' },
      'thales':                      { sub: 'thales_ch07',    wrap: '#stuThalesWrap',        label: '🔺 Défi Thalès' },
      'statistiques':                { sub: 'stats_ch08',     wrap: '#stuStatsWrap',         label: '📊 Défi Stats 360°' },
      'probabilites':                { sub: 'probas_ch09',    wrap: '#stuProbasWrap',        label: '🎲 Défi Probas' },
      'espace-volumes':              { sub: 'volumes_ch10',   wrap: '#stuVolumesWrap',       label: '📦 Défi Volumes' },
      'cosinus':                     { sub: 'cosinus_ch11',   wrap: '#stuCosinusWrap',       label: '📐 Défi Cosinus' },
      'transformations':             { sub: 'reperage',       wrap: '#stuReperageWrap',      label: '📍 Défi Repérage' },
      'grandeurs-composees':         { sub: 'vitesse_ch13',   wrap: '#stuVitesseWrap',       label: '🚗 Défi Vitesse' },
      'arithmetique':                { sub: 'arith_ch14',     wrap: '#stuArithWrap',         label: '🔢 Défi Arithmétique' },
      'triangles-egaux':             { sub: 'triangles_ch15', wrap: '#stuTrianglesWrap',     label: '🧩 Défi Triangles' },
      'notion-fonction':             { sub: 'fonctions_ch16', wrap: '#stuFonctionsWrap',     label: '📈 Défi Fonctions' },
      'milieux-cercle-circonscrit':  { sub: 'cercle_ch17',    wrap: '#stuCercleWrap',        label: '⭕ Défi Cercle' },
      'pensee-informatique-scratch': { sub: 'scratch_tortue', wrap: '#stuScratchTurtleWrap', label: '🐢 Scratch Tortue' },
      'modeles-en-barres':           { sub: 'barres_ch19',    wrap: '#stuBarresWrap',        label: '🧱 Défi Barres' }
    };
    window.PH_CHAPTER_DEFI_MAP = PH_CHAPTER_DEFI_MAP;
    window.openChapterDefiDirect = function (chId) {
      const entry = PH_CHAPTER_DEFI_MAP[chId];
      if (!entry) return false;
      if (!_accChOk(chId)) {
        const ch = (CHAPTERS || []).find(c => c.id === chId);
        _accLockedNotice(ch ? ch.title : 'Ce chapitre');
        return false;
      }
      defisSubTab = entry.sub;
      switchStudentTab('defis');
      scrollToStudentWorkspace(entry.wrap || '#defisPanel');
      return true;
    };

    const _GS_CH_TO_MANIP = {
      'produit-en-croix': 'propgraph', 'pythagore': 'pythagore', 'nombres-relatifs': 'tokens',
      'fractions': 'frac_cutter', 'calcul-litteral-equations': 'eqbal', 'puissances': 'scale_pow10',
      'thales': 'thales', 'statistiques': 'medetendue', 'probabilites': 'probas',
      'espace-volumes': 'patrons_3d', 'cosinus': 'trigocercle', 'transformations': 'trans',
      'grandeurs-composees': 'vitesse', 'arithmetique': 'carrelage', 'triangles-egaux': 'triangles_egaux',
      'notion-fonction': 'fonctions', 'milieux-cercle-circonscrit': 'cercle',
      'pensee-informatique-scratch': 'prog_factory', 'modeles-en-barres': 'barres'
    };
    const _GS_PREREQ_CHS = new Set(['produit-en-croix', 'pythagore', 'nombres-relatifs', 'fractions', 'calcul-litteral-equations', 'puissances', 'thales', 'statistiques', 'espace-volumes', 'cosinus']);
    const _GS_QUICK_TOOLS = [
      { kw: 'tableur excel calc formule somme moyenne brevet', icon: '📊', label: 'Mini-Tableur Interactif Brevet', run: "clearStudentGlobalSearch(); defisSubTab='tableur'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuTableurWrap');" },
      { kw: 'calculatrice casio ti touches missions arccos', icon: '🧮', label: '15 Missions Calculatrice (Casio/TI)', run: "clearStudentGlobalSearch(); defisSubTab='calc'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuCalcMissionsWrap');" },
      { kw: 'codages figure geometrie piege angle droit', icon: '📐', label: 'Lire les codages d’une figure (20)', run: "clearStudentGlobalSearch(); defisSubTab='codages'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuCodagesWrap');" },
      { kw: 'decortiquer probleme lecture enonce ordre grandeur', icon: '🖍️', label: 'Décortiquer un problème (12)', run: "clearStudentGlobalSearch(); defisSubTab='decortiquer'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuDecortWrap');" },
      { kw: 'oral expliquer micro justification dnb', icon: '🎙️', label: 'Expliquer à l’oral (18 sujets)', run: "clearStudentGlobalSearch(); defisSubTab='oral_studio'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuOralWrap');" },
      { kw: 'brevet ds blanc examen controle note 20', icon: '📄', label: 'Examens Blancs : Mini-Brevet & DS (/20)', run: "clearStudentGlobalSearch(); defisSubTab='minibrevet'; switchStudentTab('defis'); scrollToStudentWorkspace('#defisPanel');" },
      { kw: 'dnl english anglais vocabulaire audio bilingue', icon: '🇬🇧', label: 'Maths in English (Parcours DNL)', run: "clearStudentGlobalSearch(); defisSubTab='dnl'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuDnlWrap');" },
      { kw: 'ceintures calcul mental tables cm1 cm2 6e 5e 4e dan', icon: '🥋', label: 'Ceintures de Calcul Multi-Niveaux', run: "clearStudentGlobalSearch(); defisSubTab='belts'; switchStudentTab('defis'); scrollToStudentWorkspace('#defisPanel');" },
      { kw: 'flashcards swipe anki cartes formules memoire', icon: '🃏', label: 'Flashcards Swipe & 3D', run: "clearStudentGlobalSearch(); defisSubTab='fc_swipe'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuSwipeFcWrap');" },
      { kw: 'redaction guidee demonstration pythagore thales cosinus', icon: '✍️', label: 'Rédaction guidée (18 modèles + Tri Utiles/Intrus)', run: "clearStudentGlobalSearch(); defisSubTab='redaction'; switchStudentTab('defis'); scrollToStudentWorkspace('#defisPanel');" },
      { kw: 'duel duo 2 joueurs binome tablette', icon: '⚔️', label: 'Duel Local Duo (2 Joueurs)', run: "clearStudentGlobalSearch(); window.PH_V245 && window.PH_V245.openDuo();" },
      { kw: 'memento poche formulaire pdf imprimer cahier', icon: '📖', label: 'Mémento de Poche 4e (PDF A4)', run: "clearStudentGlobalSearch(); window.PH_V245 && window.PH_V245.openMementoPdf(false);" },
      { kw: 'cahier vacances livret revision 5 seances pdf imprimer brevet', icon: '☀️', label: 'Cahier de Vacances / Livret Révision (PDF)', run: "clearStudentGlobalSearch(); window.PH_LIVRET_264 && window.PH_LIVRET_264.open({scope:'unlocked'});" },
      { kw: 'escape game piton fournaise volcan reunion mission 6 balises aventure', icon: '🌋', label: 'Grand Escape Game : Piton de la Fournaise', run: "clearStudentGlobalSearch(); window.PH_ESCAPE_267 && window.PH_ESCAPE_267.open('full');" },
      { kw: 'flashcards papier a4 decouper pliable recto verso imprimer dnl', icon: '🃏', label: 'Flashcards Papier A4 à découper (PDF)', run: "clearStudentGlobalSearch(); window.PH_V270 && window.PH_V270.printFlashcardsPdf({scope:'unlocked', layout:'fold'});" },
      { kw: 'histoire mathematiciens euler pythagore thales quiz qui suis je portraits', icon: '🏛️', label: 'Galerie Histoire des Maths (57 fiches + Quiz)', run: "window.location.href='mathematiciens.html';" },
      { kw: 'scratch tortue lutin polygone angle exterieur triangle equilateral 120 etoile spirale', icon: '🐢', label: 'Simulateur Scratch Tortue (8 Défis Brevet)', run: "clearStudentGlobalSearch(); defisSubTab='scratch_tortue'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuScratchTurtleWrap');" },
      { kw: 'reperage coordonnees abscisse ordonnee placer point symetrie axiale centrale translation quadrillage', icon: '📍', label: 'Repérage & Transformations sur Quadrillage', run: "clearStudentGlobalSearch(); defisSubTab='reperage'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuReperageWrap');" },
      { kw: 'motus sutom wordle vocabulaire definitions mots mysteres lettres 4e', icon: '🟩', label: 'Motus Maths 4e (Déduction + Mot du jour)', run: "clearStudentGlobalSearch(); defisSubTab='motus'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuMotusWrap');" },
      { kw: 'bataille fractions comparer plus grand denominateur barres negatifs jeu 4e', icon: '🃏', label: 'Bataille de Fractions (Solo / 2 Joueurs)', run: "clearStudentGlobalSearch(); defisSubTab='bataille_frac'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuBatailleFracWrap');" },
      { kw: 'modeles en barres schema singapour partage ecart fraction equation dnl ch19 probleme', icon: '🧱', label: 'Défi Modèles en Barres (Ch. 19 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='barres_ch19'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuBarresWrap');" },
      { kw: 'fonction image antecedent tableau lecture graphique tracer droite affine dnl ch16', icon: '📈', label: 'Défi Notion de Fonction (Ch. 16 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='fonctions_ch16'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuFonctionsWrap');" },
      { kw: 'cercle circonscrit diametre hypotenuse rayon droite milieux cocycliques equerre ch17', icon: '⭕', label: 'Défi Cercle Circonscrit & Milieux (Ch. 17 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='cercle_ch17'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuCercleWrap');" },
      { kw: 'vitesse distance duree decimale heure minute ms kmh debit energie kwh grandeurs composees ch13', icon: '🚗', label: 'Défi Vitesse, Durées & Conversions (Ch. 13 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='vitesse_ch13'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuVitesseWrap');" },
      { kw: 'triangles egaux ccc cac aca aaa cca homologues cerf volant semblables ch15', icon: '🧩', label: 'Défi Triangles Égaux (Ch. 15 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='triangles_ch15'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuTrianglesWrap');" },
      { kw: 'probabilites urne roue contraire 2 epreuves tableau intersection union venn ch09', icon: '🎲', label: 'Défi Probabilités (Ch. 9 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='probas_ch09'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuProbasWrap');" },
      { kw: 'volumes espace pyramide cone cylindre pave litres dm3 agrandissement k3 patron ch10', icon: '📦', label: 'Défi Espace & Volumes (Ch. 10 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='volumes_ch10'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuVolumesWrap');" },
      { kw: 'statistiques moyenne ponderee mediane etendue frequence 360 diagramme circulaire batons ch08', icon: '📊', label: 'Défi Statistiques & 360° (Ch. 8 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='stats_ch08'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuStatsWrap');" },
      { kw: 'arithmetique nombres premiers decomposition facteurs pgcd ppcm engrenages divisibilite ch14', icon: '🔢', label: 'Défi Arithmétique & Premiers (Ch. 14 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='arith_ch14'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuArithWrap');" },
      { kw: 'puissances exposant notation scientifique prefixes kilo mega giga milli micro nano ch06', icon: '⚡', label: 'Défi Puissances & Notation Scientifique (Ch. 6 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='puissances_ch06'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuPuissancesWrap');" },
      { kw: 'cosinus trigonometrie hypotenuse adjacent oppose arccos angle longueur ch11', icon: '📐', label: 'Défi Cosinus & Trigonométrie (Ch. 11 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='cosinus_ch11'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuCosinusWrap');" },
      { kw: 'proportionnalite produit en croix pourcentages ratios echelle carte ch01', icon: '📊', label: 'Défi Proportionnalité, %, Ratios & Échelles (Ch. 1 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='prop_ch01'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuPropWrap');" },
      { kw: 'pythagore hypotenuse reciproque contraposee triangle rectangle ch02', icon: '📐', label: 'Défi Pythagore & Réciproque (Ch. 2 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='pythagore_ch02'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuPythagoreWrap');" },
      { kw: 'nombres relatifs addition soustraction multiplication division signes priorites programme calcul ch03', icon: '±', label: 'Défi Nombres Relatifs & Priorités (Ch. 3 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='relatifs_ch03'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuRelatifsWrap');" },
      { kw: 'calcul litteral reduire developper distributivite tester egalite equation balance ch05', icon: '🔤', label: 'Défi Calcul Littéral & Équations (Ch. 5 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='litteral_ch05'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuLitteralWrap');" },
      { kw: 'thales rapports emboitee papillon reciproque contraposee paralleles ch07', icon: '🔺', label: 'Défi Thalès & Réciproque (Ch. 7 + DNL)', run: "clearStudentGlobalSearch(); defisSubTab='thales_ch07'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuThalesWrap');" },
      { kw: 'escape game mafate lagon cyclone episode 2 thales cosinus volumes probas stats scratch', icon: '🌀', label: 'Escape Game Ép. 2 : Mission Mafate & Lagon', run: "clearStudentGlobalSearch(); window.PH_ESCAPE_MAFATE_330 && window.PH_ESCAPE_MAFATE_330.open('full');" },
      { kw: 'studio dnl anglais english audio ecoute sprint chrono fiche bilingue a4', icon: '🎧', label: 'Studio DNL Maths–Anglais (Audio, Sprint & Fiche A4)', run: "clearStudentGlobalSearch(); defisSubTab='studio_dnl'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuStudioDnlWrap');" },
      { kw: 'retroplanning revision controle ds j-5 j-7 planning agenda', icon: '📅', label: 'Rétroplanning Révision DS (J−5 → J−1)', run: "clearStudentGlobalSearch(); window.PH_V270 && window.PH_V270.openExamPlan();" },
      { kw: 'passerelle 3e brevet dnb multi chapitres transfert problemes complexes volcan gymnase cilaos', icon: '🎓', label: 'Parcours Passerelle 4e → 3e / Brevet (10 scénarios)', run: "clearStudentGlobalSearch(); defisSubTab='passerelle_dnb'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuPasserelleWrap');" },
      { kw: 'solveur redacteur pas a pas equation pythagore fractions thales pgcd ppcm verifier devoir', icon: '🧮', label: 'Rédacteur & Solveur Pas-à-Pas 4e (5 modes)', run: "clearStudentGlobalSearch(); defisSubTab='solveur_4e'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuSolveurWrap');" },
      { kw: 'formules theoremes sprint 60s revision formulaire ultime a4 plastifier 4e', icon: '⚡', label: 'Sprint des 24 Formules 4e (+ Formulaire A4)', run: "clearStudentGlobalSearch(); defisSubTab='formules_4e'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuFormulesWrap');" },
      { kw: 'constructions geometriques regle equerre compas mediatrice triangle cercle circonscrit parallele translation rotation', icon: '📐', label: 'Atelier Constructions Géométriques (Règle & Compas)', run: "clearStudentGlobalSearch(); defisSubTab='geo_const'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuGeoConstWrap');" },
      { kw: 'je prepare mon ds blanc sujet a b cahier seyes exemple aide seul mon travail', icon: '📘', label: 'Je prépare mon D.S. (Cahier Seyès + D.S. Blanc A/B)', run: "clearStudentGlobalSearch(); window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open('', 'sommaire');" },
      { kw: 'devoir commun bilan 50 points 1h30 sujet corrige pdf 2025 2026 trottinette', icon: '📄', label: 'Préparer le Devoir Commun 4e (1h30 • /50 pts PDF)', run: "clearStudentGlobalSearch(); window.PH_DC50_356 && window.PH_DC50_356.open();" }
    ];

    function clearStudentGlobalSearch() {
      const inp = document.getElementById('studentSearch');
      const panel = document.getElementById('stuGlobalSearchPanel');
      if (inp) inp.value = '';
      if (panel) { panel.style.display = 'none'; panel.innerHTML = ''; }
      if (currentTab === 'exerciceurs' || currentTab === 'methodes') renderStudentPortal();
    }

    function onStudentGlobalSearchInput() {
      const inp = document.getElementById('studentSearch');
      const panel = document.getElementById('stuGlobalSearchPanel');
      const rawQ = inp ? inp.value.trim() : '';
      const q = normSearch(rawQ);

      if (currentTab === 'exerciceurs' || currentTab === 'methodes') {
        renderStudentPortal();
      }
      if (!panel) return;
      if (q.length < 2) {
        panel.style.display = 'none';
        panel.innerHTML = '';
        return;
      }

      const tokens = q.split(/\s+/).filter(Boolean);
      const matchStr = (hay) => tokens.every(tok => normSearch(hay).includes(tok));

      const matchedChs = (CHAPTERS || []).filter(ch => {
        const dnl = (window.PH_DNL_LEX && window.PH_DNL_LEX.BY_CHAPTER && window.PH_DNL_LEX.BY_CHAPTER[ch.id]) || null;
        const ex = getExForChapterId(ch.id);
        const hay = `${ch.tag} ${ch.title} ${ch.description || ''} ${ch.id} ${ex ? ex.title : ''} ${dnl ? dnl.enTitle + ' ' + dnl.terms.map(t => t.en + ' ' + t.fr).join(' ') : ''}`;
        return matchStr(hay);
      }).slice(0, 6);

      const matchedTools = _GS_QUICK_TOOLS.filter(t => matchStr(t.label + ' ' + t.kw)).slice(0, 5);

      if (!matchedChs.length && !matchedTools.length) {
        panel.innerHTML = `
          <div class="stu-gsearch-hdr">
            <span>🔍 Recherche « <strong>${escapeHtml(rawQ)}</strong> » — aucun thème trouvé</span>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="clearStudentGlobalSearch()">✕ Effacer</button>
          </div>`;
        panel.style.display = 'flex';
        return;
      }

      panel.innerHTML = `
        <div class="stu-gsearch-hdr">
          <span>🔍 Accès direct tout-en-un pour « <strong>${escapeHtml(rawQ)}</strong> » (${matchedChs.length + matchedTools.length} résultat${matchedChs.length + matchedTools.length > 1 ? 's' : ''})</span>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="clearStudentGlobalSearch()">✕ Fermer</button>
        </div>
        ${matchedChs.length ? `
          <div class="stu-gsearch-list">
            ${matchedChs.map(ch => {
              const unlocked = _accChOk(ch.id);
              const ex = getExForChapterId(ch.id);
              const mId = _GS_CH_TO_MANIP[ch.id] || 'home';
              const hasPre = _GS_PREREQ_CHS.has(ch.id);
              return `
                <div class="stu-gsearch-row ${unlocked ? '' : 'is-locked'}">
                  <div class="stu-gsearch-ch-info">
                    <strong>${unlocked ? '' : '🔒 '}${escapeHtml(ch.tag)} — ${escapeHtml(ch.title)}</strong>
                    ${!unlocked ? '<span style="font-size:0.72rem; color:#92400e; font-weight:800;">Bientôt ouvert en classe</span>' : ''}
                  </div>
                  ${unlocked ? `
                    <div class="stu-gsearch-actions">
                      <button type="button" class="btn btn-secondary" onclick="clearStudentGlobalSearch(); openStudentMethod('${ch.id}')">📖 Fiche</button>
                      <button type="button" class="btn btn-primary" style="background:#15803d; border-color:#15803d;" onclick="clearStudentGlobalSearch(); window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open('${ch.id}', 'sommaire')">📘 Prép. D.S.</button>
                      <button type="button" class="btn btn-success" onclick="clearStudentGlobalSearch(); window.PH_EXPRESS_10 && window.PH_EXPRESS_10.open('${ch.id}')">⚡ 10 min</button>
                      ${PH_CHAPTER_DEFI_MAP[ch.id] ? `<button type="button" class="btn btn-indigo" onclick="clearStudentGlobalSearch(); window.openChapterDefiDirect('${ch.id}')">${PH_CHAPTER_DEFI_MAP[ch.id].label}</button>` : ''}
                      ${ex ? `<a class="btn btn-primary" style="text-decoration:none;" href="${escapeHtml(buildStudentExUrl(ex.file))}">🎮 Exerciseur</a>` : ''}
                      <button type="button" class="btn btn-secondary" onclick="clearStudentGlobalSearch(); window.openManipLab && window.openManipLab('${mId}')">🧱 Manip</button>
                      <button type="button" class="btn btn-secondary" onclick="clearStudentGlobalSearch(); defisSubTab='fc_swipe'; switchStudentTab('defis'); setTimeout(()=>{ window.PH_SWIPE_FC && window.PH_SWIPE_FC.init('${ch.id}'); scrollToStudentWorkspace('#stuSwipeFcWrap'); }, 40);">🃏 Swipe</button>
                      ${hasPre ? `<button type="button" class="btn btn-secondary" onclick="clearStudentGlobalSearch(); defisSubTab='prereq'; switchStudentTab('defis'); scrollToStudentWorkspace('#stuPrereqWrap');">🧭 Prérequis</button>` : ''}
                    </div>` : ''}
                </div>`;
            }).join('')}
          </div>` : ''}
        ${matchedTools.length ? `
          <div class="stu-gsearch-tools">
            <span style="font-size:0.74rem; font-weight:900; color:var(--text-muted,#64748b); align-self:center;">🛠️ Ateliers :</span>
            ${matchedTools.map(t => `<button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="${t.run}">${t.icon} ${escapeHtml(t.label)}</button>`).join('')}
          </div>` : ''}`;
      panel.style.display = 'flex';
    }
    window.onStudentGlobalSearchInput = onStudentGlobalSearchInput;
    window.clearStudentGlobalSearch = clearStudentGlobalSearch;

    function renderStudentPortal() {
      const grid = document.getElementById('portalGrid');
      const q = normSearch(document.getElementById('studentSearch').value || '');
      const _allEx = EXERCICEURS || [];
      const _allAuto = AUTOMATISMES_BANK || [];
      const _allCh = CHAPTERS || [];
      const _exOpenN = _allEx.filter(e => _accExOk(e)).length;
      const _autoOpenN = _allAuto.filter(it => _accAutoOk(it)).length;
      const _chOpenN = _allCh.filter(c => _accChOk(c.id)).length;
      const _isRestr = _accIsRestricted();
      const _cEx = document.getElementById('countEx'); if (_cEx) _cEx.textContent = _isRestr ? `${_exOpenN}/${_allEx.length}` : _allEx.length;
      const _cAuto = document.getElementById('countAuto'); if (_cAuto) _cAuto.textContent = _isRestr ? `${_autoOpenN}/${_allAuto.length}` : _allAuto.length;
      const _cMeth = document.getElementById('countMeth'); if (_cMeth) _cMeth.textContent = _isRestr ? `${_chOpenN}/${_allCh.length}` : _allCh.length;
      const cObjEl = document.getElementById('countObj');
      if (cObjEl) cObjEl.textContent = getStudentObjectifsSummary().total;
      renderPassportBar();
      renderRevisionPackBanner();
      renderRitualHeroBar();

      if (currentTab === 'exerciceurs') {
        const list = (EXERCICEURS || []).filter(ex => {
          if (!q) return true;
          const hay = normSearch([ex.title, ex.subtitle, ex.badge, ...(ex.tags || [])].join(' '));
          return hay.includes(q);
        });
        if (!list.length) {
          grid.innerHTML = `<div class="empty-state">Aucun exerciseur ne correspond à « ${escapeHtml(document.getElementById('studentSearch').value)} ».</div>`;
          return;
        }
        grid.innerHTML = list.map(ex => {
          const unlocked = _accExOk(ex);
          const firstCh = (ex.chapterIds || []).map(id => CHAPTERS.find(c => c.id === id)).find(c => c && _accChOk(c.id));
          const st = readLocalExStats(ex.id);
          const hasStats = st.xp > 0 || st.bestScore > 0;
          const progHtml = unlocked
            ? (hasStats
                ? `<div class="card-progress-pill active">⭐ ${st.xp} XP${st.bestScore ? ` • 🏆 Record : ${st.bestScore}` : ''}</div>`
                : `<div class="card-progress-pill new">🆕 Pas encore pratiqué sur cet appareil</div>`)
            : `<div class="card-progress-pill new">🔒 Bientôt débloqué en classe</div>`;
          const safeTitle = escapeHtml(ex.title).replace(/'/g, "\'");
          return `
            <article class="card ${unlocked ? '' : 'is-locked'}">
              <div class="card-top">
                <div class="card-icon">${unlocked ? (ex.icon || '🎮') : '🔒'}</div>
                <span class="card-badge">${unlocked ? escapeHtml(ex.badge || '4e') : '🔒 Bientôt en classe'}</span>
              </div>
              <h2 class="card-title">${escapeHtml(ex.title)}</h2>
              <p class="card-sub">${escapeHtml(ex.subtitle || '')}</p>
              ${progHtml}
              <div class="tags-row">
                ${(ex.tags || []).map(t => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('')}
              </div>
              <div class="card-actions">
                ${unlocked ? `
                  <a class="btn btn-primary" href="${escapeHtml(buildStudentExUrl(ex.file))}">▶ S'entraîner</a>
                  ${firstCh ? `<button type="button" class="btn btn-secondary" onclick="openStudentMethod('${firstCh.id}')">📖 Fiche méthode</button>` : ''}
                ` : `
                  <button type="button" class="ph-lock-btn" onclick="_accLockedNotice('${safeTitle}')">🔒 Bientôt en classe</button>
                `}
              </div>
            </article>`;
        }).join('');
      } else if (currentTab === 'methodes') {
        const list = (CHAPTERS || []).filter(ch => {
          if (!q) return true;
          const hay = normSearch([ch.title, ch.subtitle, ch.id, ch.period].join(' '));
          return hay.includes(q);
        });
        if (!list.length) {
          grid.innerHTML = `<div class="empty-state">Aucune fiche méthode ne correspond à « ${escapeHtml(document.getElementById('studentSearch').value)} ».</div>`;
          return;
        }
        grid.innerHTML = list.map((ch, idx) => {
          const unlocked = _accChOk(ch.id);
          const ex = getExForChapterId(ch.id);
          const safeTitle = escapeHtml(ch.title).replace(/'/g, "\'");
          return `
            <article class="card ${unlocked ? '' : 'is-locked'}">
              <div class="card-top">
                <div class="card-icon">${unlocked ? (ch.icon || '📘') : '🔒'}</div>
                <span class="card-badge">${unlocked ? (`${(window.PH_ACCESS && window.PH_ACCESS.getCurrentChapter && window.PH_ACCESS.getCurrentChapter() === ch.id) ? '📍 En cours • ' : ''}Chapitre ${idx + 1}${(window.PH_ACCESS && window.PH_ACCESS.isNewChapter && window.PH_ACCESS.isNewChapter(ch.id)) ? ' • Nouveau' : ''}`) : '🔒 Bientôt en classe'}</span>
              </div>
              <h2 class="card-title">${escapeHtml(ch.title)}</h2>
              <p class="card-sub">${escapeHtml(ch.subtitle || "Rappels essentiels, méthodes pas-à-pas et pièges à éviter.")}</p>
              <div class="card-actions">
                ${unlocked ? `
                  <button type="button" class="btn btn-indigo" onclick="openStudentMethod('${ch.id}')">📖 Lire la fiche</button>
                  ${ex && _accExOk(ex) ? `<a class="btn btn-secondary" href="${escapeHtml(buildStudentExUrl(ex.file))}">🎮 Exerciseur</a>` : ''}
                ` : `
                  <button type="button" class="ph-lock-btn" onclick="_accLockedNotice('${safeTitle}')">🔒 Fiche verrouillée — Bientôt en classe</button>
                `}
              </div>
            </article>`;
        }).join('');
      }
    }

    /* -------------------- ENTRAÎNEMENT AUTONOME AUX 39 AUTOMATISMES + SIMULATION DNB -------------------- */
    let autoQuiz = {
      phase: 'setup', // 'setup' | 'playing' | 'summary'
      mode: 'free',   // 'free' | 'dnb'
      period: 'all',
      count: 10,
      questions: [],
      idx: 0,
      revealed: false,
      draftValue: '',
      autoMatched: false,
      evalRes: null,
      hintLvl: 0,
      okCount: 0,
      history: [],
      startTime: 0,
      elapsedSec: 0,
      remainingSec: 1200,
      timedOut: false,
      timerHandle: null,
      validationCode: '',
      streak: 0,
      revengeMode: false,
      revengeWon: 0
    };

    function computeAutoChecksum(exCode, okCount, pct, dateKey) {
      const raw = `PH4E|${exCode}|${okCount}|${pct}|${dateKey}|HERMANN`;
      let h = 2166136261;
      for (let i = 0; i < raw.length; i++) {
        h ^= raw.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return (h >>> 0).toString(36).toUpperCase().slice(0, 4).padStart(4, '0');
    }

    function buildAutoValidationCode(okCount, total, codePrefix = 'AUT') {
      const pct = total > 0 ? Math.round((okCount / total) * 100) : 0;
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dKey = `${dd}${mm}`;
      const chk = computeAutoChecksum(codePrefix, okCount, pct, dKey);
      return `PH-${codePrefix}-${okCount}R-${pct}-${dKey}-${chk}`;
    }

    function stripHtmlToPlain(htmlStr) {
      const tmp = document.createElement('div');
      tmp.innerHTML = String(htmlStr || '');
      tmp.querySelectorAll('mfrac').forEach(mf => {
        const kids = Array.from(mf.children);
        if (kids.length >= 2) {
          mf.replaceWith(document.createTextNode(`${kids[0].textContent.trim()}/${kids[1].textContent.trim()}`));
        }
      });
      return (tmp.textContent || '').trim();
    }

    function normMathAnswer(str) {
      return normSearch(str)
        .replace(/,/g, '.')
        .replace(/−|–/g, '-')
        .replace(/×/g, '*')
        .replace(/\b(cm2|cm3|cm²|cm³|cm|m|€|%|eleves|eleve|°)\b/g, '')
        .replace(/[\s()]+/g, '');
    }

    window.isCalcBlocked = function () {
      const inDnb = !!(autoQuiz && autoQuiz.phase === 'playing' && autoQuiz.mode === 'dnb');
      const inCan = !!(typeof stuCan !== 'undefined' && stuCan && stuCan.phase === 'playing');
      const inBelt = !!(typeof stuBelt !== 'undefined' && stuBelt && stuBelt.phase === 'playing');
      const inFlashEval = !!(window.PH_FLASH_EVAL && window.PH_FLASH_EVAL.isCalcLocked && window.PH_FLASH_EVAL.isCalcLocked());
      const inMiniBrevet = !!(window.PH_MINI_BREVET && window.PH_MINI_BREVET.isCalcLocked && window.PH_MINI_BREVET.isCalcLocked());
      return inDnb || inCan || inBelt || inFlashEval || inMiniBrevet;
    };

    function syncStudentCalcLock() {
      const blocked = window.isCalcBlocked();
      const btn = document.getElementById('btnStudentCalc');
      if (blocked && typeof toggleCalc === 'function') {
        toggleCalc(false);
      }
      if (btn) {
        btn.disabled = blocked;
        btn.classList.toggle('calc-locked', blocked);
        if (blocked) {
          btn.innerHTML = '🚫 Sans calculatrice';
          btn.title = 'Calculatrice interdite pendant l’épreuve DNB ou la Course aux Nombres';
        } else {
          btn.innerHTML = '🧮 Calculatrice';
          btn.title = 'Ouvrir la calculatrice Collège Plus Solaire';
        }
      }
    }

    function stopAutoTimer() {
      if (autoQuiz.timerHandle) {
        clearInterval(autoQuiz.timerHandle);
        autoQuiz.timerHandle = null;
      }
    }

    function finishAutoSeries(timedOut = false) {
      stopAutoTimer();
      autoQuiz.timedOut = timedOut;
      autoQuiz.elapsedSec = Math.max(1, Math.floor((Date.now() - autoQuiz.startTime) / 1000));
      // Compléter les questions non traitées en cas de fin de temps DNB
      while (autoQuiz.history.length < autoQuiz.questions.length) {
        const q = autoQuiz.questions[autoQuiz.history.length];
        autoQuiz.history.push({ ...q, ok: false, draft: 'Temps écoulé' });
      }
      autoQuiz.phase = 'summary';
      const total = autoQuiz.questions.length;
      const pct = total > 0 ? Math.round((autoQuiz.okCount / total) * 100) : 0;
      const isDnb = autoQuiz.mode === 'dnb';
      const isRitual = autoQuiz.mode === 'ritual';
      autoQuiz.validationCode = buildAutoValidationCode(autoQuiz.okCount, total, isDnb ? 'DNB' : 'AUT');
      const xpGain = isRitual ? (autoQuiz.okCount * 15 + 20) : (autoQuiz.okCount * (isDnb ? 15 : 10));
      autoQuiz.lastXpGain = xpGain;
      if (isRitual) recordDailyRitualCompletion();
      saveLocalExStats(isDnb ? DNB_STAT_ID : AUTO_STAT_ID, xpGain, pct);
      try {
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity(isDnb ? 'DNB' : (isRitual ? 'RITUEL' : 'AUTO'), isDnb ? 'dnb_auto' : `auto_p${autoQuiz.period}`, autoQuiz.okCount, total, pct, []);
        }
      } catch (e) {}
      renderPassportBar();
      renderRitualHeroBar();
      renderAutoPanel();
    }

    function startAutoSeries(forcedMode = null) {
      const pSel = document.getElementById('autoPeriodSel');
      const cSel = document.getElementById('autoCountSel');
      if (pSel) autoQuiz.period = pSel.value;
      if (forcedMode) autoQuiz.mode = forcedMode;
      const isDnb = autoQuiz.mode === 'dnb';
      const isRitual = autoQuiz.mode === 'ritual';
      autoQuiz.count = isDnb ? 12 : (isRitual ? 5 : (cSel ? Number(cSel.value) || 10 : autoQuiz.count));

      const picked = [];
      if (isRitual) {
        const ritualList = pickLeitnerRitualItems(5);
        if (!ritualList.length) { _accLockedNotice('Rituel Automatismes'); return; }
        ritualList.forEach(({ it, box, reason }) => {
          const q = it.gen();
          picked.push({
            n: it.n,
            period: it.period,
            domain: it.domain,
            title: it.title,
            question: q.question,
            answer: q.answer,
            detail: q.detail || '',
            leitnerReason: reason,
            prevBox: box
          });
        });
      } else {
        const bank = (AUTOMATISMES_BANK || []).filter(it =>
          _accAutoOk(it) && (autoQuiz.period === 'all' || String(it.period) === String(autoQuiz.period))
        );
        if (!bank.length) {
          _accLockedNotice('Aucun automatisme débloqué dans cette période');
          return;
        }
        let pool = shuffle(bank);
        while (picked.length < autoQuiz.count) {
          if (!pool.length) pool = shuffle(bank);
          const item = pool.pop();
          const q = item.gen();
          picked.push({
            n: item.n,
            period: item.period,
            domain: item.domain,
            title: item.title,
            question: q.question,
            answer: q.answer,
            detail: q.detail || ''
          });
        }
      }

      stopAutoTimer();
      autoQuiz.phase = 'playing';
      autoQuiz.questions = picked;
      autoQuiz.idx = 0;
      autoQuiz.revealed = false;
      autoQuiz.draftValue = '';
      autoQuiz.autoMatched = false;
      autoQuiz.okCount = 0;
      autoQuiz.history = [];
      autoQuiz.startTime = Date.now();
      autoQuiz.elapsedSec = 0;
      autoQuiz.remainingSec = 1200; // 20 min pour le DNB
      autoQuiz.timedOut = false;
      autoQuiz.validationCode = '';
      autoQuiz.streak = 0;
      autoQuiz.revengeMode = false;
      autoQuiz.revengeWon = 0;

      autoQuiz.timerHandle = setInterval(() => {
        autoQuiz.elapsedSec = Math.floor((Date.now() - autoQuiz.startTime) / 1000);
        const tEl = document.getElementById('autoChronoText');
        if (autoQuiz.mode === 'dnb') {
          autoQuiz.remainingSec = Math.max(0, 1200 - autoQuiz.elapsedSec);
          if (tEl) {
            tEl.textContent = formatChrono(autoQuiz.remainingSec);
            tEl.style.color = autoQuiz.remainingSec <= 180 ? '#dc2626' : '';
          }
          if (autoQuiz.remainingSec <= 0) {
            finishAutoSeries(true);
          }
        } else {
          if (tEl) tEl.textContent = formatChrono(autoQuiz.elapsedSec);
        }
      }, 500);

      renderAutoPanel();
    }

    function formatChrono(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function revealAutoAnswer(isIdk = false) {
      const inp = document.getElementById('autoDraftInput');
      autoQuiz.draftValue = isIdk ? '' : (inp ? inp.value.trim() : '');
      const q = autoQuiz.questions[autoQuiz.idx];
      if (typeof window.evaluateStudentTypedAnswer === 'function') {
        autoQuiz.evalRes = window.evaluateStudentTypedAnswer(autoQuiz.draftValue, q.answer, q, q.title || q.domain);
        autoQuiz.autoMatched = !!(autoQuiz.evalRes && autoQuiz.evalRes.ok);
      } else {
        const expectedPlain = stripHtmlToPlain(q.answer);
        const normUser = normMathAnswer(autoQuiz.draftValue);
        const normExp = normMathAnswer(expectedPlain);
        autoQuiz.autoMatched = !!(normUser && normExp && (normUser === normExp || (normExp.startsWith('x=') && normUser === normExp.slice(2))));
        autoQuiz.evalRes = null;
      }
      autoQuiz.revealed = true;
      renderAutoPanel();
    }

    function insertAutoQuickSym(sym) {
      const inp = document.getElementById('autoDraftInput');
      if (!inp || inp.disabled) return;
      const start = typeof inp.selectionStart === 'number' ? inp.selectionStart : inp.value.length;
      const end = typeof inp.selectionEnd === 'number' ? inp.selectionEnd : inp.value.length;
      let nextVal = inp.value, nextPos = start;
      if (sym === '__BS__') {
        if (start !== end) { nextVal = inp.value.slice(0, start) + inp.value.slice(end); nextPos = start; }
        else if (start > 0) { nextVal = inp.value.slice(0, start - 1) + inp.value.slice(end); nextPos = start - 1; }
      } else {
        nextVal = inp.value.slice(0, start) + sym + inp.value.slice(end);
        nextPos = start + sym.length;
      }
      inp.value = nextVal;
      inp.focus();
      try { inp.setSelectionRange(nextPos, nextPos); } catch (e) {}
    }

    function takeAutoRevenge() {
      const cur = autoQuiz.questions[autoQuiz.idx];
      if (!cur || autoQuiz.mode === 'dnb' || cur._hadRevenge) return;
      const tpl = (AUTOMATISMES_BANK || []).find(it => Number(it.n) === Number(cur.n));
      if (!tpl || typeof tpl.gen !== 'function') return;
      let fresh = tpl.gen();
      for (let t = 0; t < 4 && fresh.question === cur.question; t++) fresh = tpl.gen();
      autoQuiz.questions[autoQuiz.idx] = {
        ...cur,
        question: fresh.question,
        answer: fresh.answer,
        detail: fresh.detail || '',
        _hadRevenge: true
      };
      autoQuiz.revengeMode = true;
      autoQuiz.revealed = false;
      autoQuiz.draftValue = '';
      autoQuiz.autoMatched = false;
      autoQuiz.evalRes = null;
      autoQuiz.hintLvl = 0;
      if (window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop();
      renderAutoPanel();
    }

    function recordAutoResult(isCorrect) {
      const q = autoQuiz.questions[autoQuiz.idx];
      const wasRevenge = !!autoQuiz.revengeMode;
      if (isCorrect) {
        autoQuiz.okCount++;
        autoQuiz.streak = (autoQuiz.streak || 0) + 1;
        if (wasRevenge) {
          autoQuiz.revengeWon = (autoQuiz.revengeWon || 0) + 1;
          try {
            if (typeof saveLocalExStats === 'function') saveLocalExStats('ex_auto_revenge', 15, 100);
            if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('AUTO_REVENGE', `AUTO_${q.n}`, 1, 1, 100);
            if (typeof renderPassportBar === 'function') renderPassportBar();
          } catch (e) {}
        }
      } else {
        autoQuiz.streak = 0;
      }
      const lMove = updateLeitnerItem(q.n, !!isCorrect);
      if (!isCorrect) addErrorNotebookItem({ key: `auto_${q.n}`, source: `Automatisme #${q.n}`, title: q.title, autoNum: q.n, question: q.question, answer: q.answer, detail: q.detail || '' });
      autoQuiz.history.push({ ...q, ok: !!isCorrect, revenge: wasRevenge && !!isCorrect, draft: autoQuiz.draftValue, lMove });
      autoQuiz.idx++;
      autoQuiz.revealed = false;
      autoQuiz.revengeMode = false;
      autoQuiz.draftValue = '';
      autoQuiz.autoMatched = false;
      autoQuiz.evalRes = null;
      autoQuiz.hintLvl = 0;
      if (window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop();

      if (autoQuiz.idx >= autoQuiz.questions.length) {
        finishAutoSeries(false);
        return;
      }
      renderAutoPanel();
    }

    function copyAutoValidationCode() {
      const code = autoQuiz.validationCode;
      if (!code) return;
      const total = autoQuiz.questions.length;
      const pct = total ? Math.round((autoQuiz.okCount / total) * 100) : 0;
      const note6 = (autoQuiz.okCount * 0.5).toFixed(1).replace('.', ',');
      const txt = autoQuiz.mode === 'dnb'
        ? `Épreuve DNB Automatismes 4e : ${note6}/6 (${autoQuiz.okCount}/${total} • ${pct} %) — Code : ${code}`
        : `Automatismes 4e : ${autoQuiz.okCount}/${total} (${pct} %) — Code : ${code}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(() => {});
      }
      const btn = document.getElementById('btnCopyAutoCode');
      if (btn) {
        btn.textContent = '✓ Copié pour Pronote !';
        btn.className = 'btn btn-success';
        setTimeout(() => {
          btn.textContent = '📋 Copier le bilan pour Pronote';
          btn.className = 'btn btn-primary';
        }, 1800);
      }
    }

    function renderAutoPanel() {
      syncStudentCalcLock();
      const panel = document.getElementById('autoPanel');
      if (!panel) return;
      const bank = AUTOMATISMES_BANK || [];
      if (!_accModOk('automatismes')) {
        panel.innerHTML = _accLockedBoxHtml('⚡', 'Automatismes — Bientôt en classe', 'Ton professeur débloquera les automatismes pour ta classe prochainement.');
        return;
      }

      if (autoQuiz.phase === 'setup') {
        const filtered = bank.filter(it => autoQuiz.period === 'all' || String(it.period) === String(autoQuiz.period));
        const unlockedFiltered = filtered.filter(it => _accAutoOk(it));
        panel.innerHTML = `
          <div style="background:linear-gradient(135deg,#fffbeb 0%,#fef3c7 100%); border:1.5px solid #f59e0b; border-radius:12px; padding:14px 16px; margin-bottom:12px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
            <div>
              <div style="font-size:1rem; font-weight:900; color:#78350f;">🧠 Rituel « 5 min / jour » — Boîte de mémoire intelligente (Leitner)</div>
              <div style="font-size:0.85rem; font-weight:600; color:#92400e; margin-top:2px;">5 questions choisies automatiquement : une erreur revient <strong>demain</strong>, une réussite s'espace à <strong>3 j → 7 j → 15 j → 30 j</strong>.</div>
            </div>
            <button type="button" class="btn btn-primary" style="background:#d97706; padding:10px 18px; font-size:0.92rem;" onclick="startAutoSeries('ritual')">🧠 Lancer mon Rituel (5 Q.)</button>
          </div>
          <div style="background:linear-gradient(135deg,#ecfdf5 0%,#d1fae5 100%); border:1.5px solid #10b981; border-radius:12px; padding:14px 16px; margin-bottom:12px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
            <div>
              <div style="font-size:1rem; font-weight:900; color:#065f46;">🏃‍♂️ Course aux Nombres 4<sup>e</sup> — Concours officiel (30 questions • 9 min)</div>
              <div style="font-size:0.85rem; font-weight:600; color:#047857; margin-top:2px;">30 questions rapides • Compte à rebours <strong>9 min</strong> • <strong>Sans calculatrice</strong> • Score <strong>/30</strong> • Code Pronote <code>PH-CAN-...</code></div>
            </div>
            <button type="button" class="btn btn-success" style="padding:10px 18px; font-size:0.92rem;" onclick="openStudentCourseNombres()">🏃‍♂️ Lancer la Course (/30)</button>
          </div>
          <div style="background:linear-gradient(135deg,#eef2ff 0%,#e0f2fe 100%); border:1.5px solid #93c5fd; border-radius:12px; padding:14px 16px; margin-bottom:16px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
            <div>
              <div style="font-size:1rem; font-weight:900; color:#1e3a8a;">🎓 Simulation Épreuve DNB — Automatismes (Nouveau Brevet)</div>
              <div style="font-size:0.86rem; font-weight:600; color:#334155; margin-top:2px;">12 questions • Compte à rebours <strong>20 min</strong> • <strong>Sans calculatrice</strong> • Note sur <strong>6 points</strong> (0,5 pt / question) • Code Pronote <code>PH-DNB-...</code></div>
            </div>
            <button type="button" class="btn btn-indigo" style="padding:11px 20px; font-size:0.94rem;" onclick="startAutoSeries('dnb')">🎓 Lancer une épreuve DNB (/6)</button>
          </div>

          <div class="auto-config-grid">
            <div class="auto-field">
              <label for="autoPeriodSel">Période du programme</label>
              <select id="autoPeriodSel" class="auto-select" onchange="autoQuiz.period=this.value; renderAutoPanel();">
                <option value="all" ${autoQuiz.period === 'all' ? 'selected' : ''}>Toutes les périodes (39 automatismes)</option>
                <option value="1" ${autoQuiz.period === '1' ? 'selected' : ''}>Période 1 (Août → Octobre)</option>
                <option value="2" ${autoQuiz.period === '2' ? 'selected' : ''}>Période 2 (Octobre → Décembre)</option>
                <option value="3" ${autoQuiz.period === '3' ? 'selected' : ''}>Période 3 (Janvier → Mars)</option>
                <option value="4" ${autoQuiz.period === '4' ? 'selected' : ''}>Période 4 (Mars → Mai)</option>
                <option value="5" ${autoQuiz.period === '5' ? 'selected' : ''}>Période 5 (Mai → Juillet)</option>
              </select>
            </div>
            <div class="auto-field">
              <label for="autoCountSel">Entraînement libre</label>
              <select id="autoCountSel" class="auto-select" onchange="autoQuiz.count=Number(this.value);">
                <option value="5" ${autoQuiz.count === 5 ? 'selected' : ''}>5 questions (Échauffement)</option>
                <option value="10" ${autoQuiz.count === 10 ? 'selected' : ''}>10 questions (Série complète)</option>
                <option value="15" ${autoQuiz.count === 15 ? 'selected' : ''}>15 questions (Défi)</option>
              </select>
            </div>
            <button type="button" class="btn btn-primary" style="padding:10px 18px; font-size:0.92rem;" onclick="startAutoSeries('free')">⚡ Lancer l'entraînement libre</button>
          </div>
          <div style="font-size:0.9rem; color:#334155; font-weight:600;">
            🎯 <strong>${unlockedFiltered.length} / ${filtered.length} automatisme(s)</strong> débloqué(s) pour ta classe dans cette sélection${_accIsRestricted() ? ' (les items grisés 🔒 seront ouverts au fil de l’année)' : ''}.
          </div>
          <div class="auto-items-pills">
            ${filtered.map(it => {
              const ok = _accAutoOk(it);
              return `<span class="auto-item-chip ${ok ? '' : 'is-locked'}" title="${ok ? 'Disponible' : 'Bientôt en classe'}">${ok ? '' : '🔒 '}<strong>#${it.n}</strong> (P${it.period}) ${escapeHtml(it.title)}</span>`;
            }).join('')}
          </div>`;
        return;
      }

      if (autoQuiz.phase === 'playing') {
        const q = autoQuiz.questions[autoQuiz.idx];
        const isDnb = autoQuiz.mode === 'dnb';
        const pctProg = Math.round(((autoQuiz.idx) / autoQuiz.questions.length) * 100);
        const timerLabel = isDnb ? `⏳ Restant : <strong id="autoChronoText">${formatChrono(autoQuiz.remainingSec)}</strong>` : `⏱️ <strong id="autoChronoText">${formatChrono(autoQuiz.elapsedSec)}</strong>`;
        const scoreLabel = isDnb ? `${(autoQuiz.okCount * 0.5).toFixed(1).replace('.', ',')} / 6 pts` : `${autoQuiz.okCount} / ${autoQuiz.idx}`;
        panel.innerHTML = `
          <div class="auto-stage">
            <div class="auto-meta-bar">
              <span>${isDnb ? '🎓 <strong>Épreuve DNB (Sans calculatrice)</strong> • ' : (autoQuiz.mode === 'ritual' ? '🧠 <strong>Rituel 5 min</strong> • ' : '')}Question <strong>${autoQuiz.idx + 1} / ${autoQuiz.questions.length}</strong> • Item #${q.n} (P${q.period})${q.leitnerReason ? ` • <em style="color:#4f46e5;">${q.leitnerReason}</em>` : ''}</span>
              <span>✅ ${scoreLabel}${autoQuiz.streak >= 2 ? ` &nbsp;<span class="auto-streak-pill">🔥 ${autoQuiz.streak} d’affilée !</span>` : ''} &nbsp;|&nbsp; ${timerLabel}</span>
              <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="stopAutoTimer(); if(window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop(); autoQuiz.phase='setup'; renderAutoPanel();">✕ Quitter</button>
            </div>
            <div class="auto-progress-bar"><div class="auto-progress-fill" style="width:${pctProg}%;"></div></div>
            ${autoQuiz.revengeMode ? `<div class="auto-revenge-banner">🔁 <strong>MODE REVANCHE (+15 XP)</strong> — Même notion, nouveaux nombres : montre que tu as compris le truc !</div>` : ''}
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; width:100%; max-width:680px;">
              <div style="font-size:0.8rem; font-weight:800; color:#4f46e5; text-transform:uppercase;">${escapeHtml(q.title)}</div>
              <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#autoQuestionSpeakBox', this)">🔊 Écouter</button>
            </div>
            <div id="autoQuestionSpeakBox" class="auto-question-box">${q.question}</div>

            ${!autoQuiz.revealed ? `
              ${(!isDnb && typeof window.renderGraduatedHintsBlock === 'function') ? window.renderGraduatedHintsBlock('auto', q, q.title || q.domain, autoQuiz.hintLvl, 'autoQuiz.hintLvl=(autoQuiz.hintLvl||0)+1; renderAutoPanel();') : ''}
              <div class="auto-draft-row">
                <input type="text" id="autoDraftInput" ${!/[a-z]/i.test(stripHtmlToPlain(q.answer || '')) ? 'inputmode="decimal"' : ''} class="auto-draft-input" placeholder="Ta réponse (sans calculatrice)" onkeydown="if(event.key==='Enter') revealAutoAnswer();">
                <button type="button" class="btn btn-primary" onclick="revealAutoAnswer()">✓ Vérifier</button>
              </div>
              <div class="pds-math-kb" style="justify-content:center;" role="group" aria-label="Touches mathématiques rapides">
                <span class="pds-math-kb-lbl">Touches :</span>
                ${[['−', '−'], [',', ','], ['/', '/'], ['x', 'x'], ['x²', 'x²'], ['+', '+'], ['__BS__', '⌫']].map(([v, l]) => `<button type="button" class="pds-math-key" onmousedown="event.preventDefault()" onclick="insertAutoQuickSym('${v}')">${l}</button>`).join('')}
              </div>
              <div class="ph-zap-helper-row">
                <button type="button" class="ph-idk-link" onclick="revealAutoAnswer(true)">Je ne sais pas</button>
                ${!isDnb ? `<button type="button" class="ph-ex-help-btn" onclick="window.openWorkedExampleDrawer && window.openWorkedExampleDrawer({ kind: 'auto', autoNum: ${q.n}, currentQ: autoQuiz.questions[autoQuiz.idx].question })">❓ Exemple corrigé</button>` : ''}
              </div>
            ` : `
              <div class="auto-answer-card">
                <div style="font-size:0.8rem; font-weight:800; text-transform:uppercase; color:#15803d;">Réponse attendue</div>
                <div style="font-size:1.35rem; font-weight:900;">${q.answer}</div>
                ${q.detail ? `<div style="font-size:0.9rem; color:#166534;">💡 ${q.detail}</div>` : ''}
                ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(q.question, q.answer, q.detail, q.title || q.category || '') : ''}
                ${autoQuiz.draftValue ? `<div style="font-size:0.84rem; margin-top:4px; padding-top:6px; border-top:1px solid #bbf7d0;">Ta proposition : <strong>${escapeHtml(autoQuiz.draftValue)}</strong> ${autoQuiz.autoMatched ? '— ✨ Bravo, c’est validé automatiquement !' : '— ❌ À corriger'}</div>` : ''}
                ${autoQuiz.evalRes && autoQuiz.evalRes.missingNote ? `<div class="unit-reminder-pill">${escapeHtml(autoQuiz.evalRes.missingNote)}</div>` : ''}
              </div>
              ${autoQuiz.evalRes && autoQuiz.evalRes.diag ? (typeof window.renderDiagRepairCard === 'function' ? window.renderDiagRepairCard(autoQuiz.evalRes.diag) : `<div class="ph-diag-card"><strong>🔎 Diagnostic (${escapeHtml(autoQuiz.evalRes.diag.tag)}) :</strong> ${escapeHtml(autoQuiz.evalRes.diag.msg)}</div>`) : ''}
              <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                ${autoQuiz.autoMatched
                  ? `<button type="button" class="btn btn-success" style="padding:11px 24px; font-size:0.95rem; font-weight:900;" onclick="recordAutoResult(true)">${autoQuiz.revengeMode ? '🏆 Revanche réussie (+15 XP) ! Suivante →' : `✅ Validé ! Question suivante ${isDnb ? '(+0,5 pt)' : '→'}`}</button>`
                  : (autoQuiz.evalRes && autoQuiz.evalRes.checked && !autoQuiz.evalRes.allowSelfOverride
                    ? `${(!isDnb && !q._hadRevenge) ? `<button type="button" class="btn btn-primary" style="background:#6d28d9; border-color:#6d28d9; padding:11px 22px; font-size:0.95rem; font-weight:900;" onclick="takeAutoRevenge()">🔁 Prendre ma revanche (+15 XP)</button>` : ''}
                       <button type="button" class="btn btn-danger" style="padding:11px 20px; font-size:0.92rem;" onclick="recordAutoResult(false)">📌 Compris, suivante →</button>
                       <button type="button" class="btn btn-secondary" style="padding:9px 14px; font-size:0.8rem;" onclick="recordAutoResult(true)">Ma réponse était équivalente</button>`
                    : `<button type="button" class="btn btn-success" style="padding:11px 22px; font-size:0.95rem;" onclick="recordAutoResult(true)">✅ J'avais juste ${isDnb ? '(+0,5 pt)' : ''}</button>
                       ${(!isDnb && !q._hadRevenge) ? `<button type="button" class="btn btn-primary" style="background:#6d28d9; border-color:#6d28d9; padding:11px 20px; font-size:0.94rem; font-weight:900;" onclick="takeAutoRevenge()">🔁 Prendre ma revanche (+15 XP)</button>` : ''}
                       <button type="button" class="btn btn-danger" style="padding:11px 20px; font-size:0.92rem;" onclick="recordAutoResult(false)">❌ Je me suis trompé(e)</button>`)}
              </div>
            `}
          </div>`;
        if (!autoQuiz.revealed) {
          setTimeout(() => {
            const inp = document.getElementById('autoDraftInput');
            if (inp) inp.focus();
          }, 30);
        }
        return;
      }

      // Summary phase
      const total = autoQuiz.questions.length;
      const pct = total ? Math.round((autoQuiz.okCount / total) * 100) : 0;
      const isDnb = autoQuiz.mode === 'dnb';
      const isRitual = autoQuiz.mode === 'ritual';
      const lSum = getLeitnerSummary();
      const note6 = (autoQuiz.okCount * 0.5).toFixed(1).replace('.', ',');
      const missed = autoQuiz.history.filter(h => !h.ok);
      const leitnerRecapHtml = isRitual ? `
        <div style="width:100%; max-width:720px; text-align:left; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:11px 14px;">
          <div style="font-size:0.84rem; font-weight:900; color:#312e81; margin-bottom:6px;">🧠 Progression dans tes boîtes de mémoire (Leitner) :</div>
          ${autoQuiz.history.map(h => {
            const mv = h.lMove || { prevBox: 1, newBox: 1, nextDays: 1 };
            const badge = h.ok
              ? `<span style="background:#dcfce7; color:#166534; padding:2px 8px; border-radius:999px; font-weight:800; font-size:0.75rem;">⬆️ Boîte ${mv.newBox} (prochain rappel dans ${mv.nextDays} j)</span>`
              : `<span style="background:#fee2e2; color:#991b1b; padding:2px 8px; border-radius:999px; font-weight:800; font-size:0.75rem;">🔁 Boîte 1 (revient demain)</span>`;
            return `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; padding:5px 0; border-bottom:1px solid #e2e8f0; font-size:0.82rem;"><span><strong>#${h.n}</strong> ${escapeHtml(h.title)}</span>${badge}</div>`;
          }).join('')}
        </div>` : '';
      panel.innerHTML = `
        <div class="auto-stage">
          <div style="font-size:1.35rem; font-weight:900; color:#0f172a;">${isDnb ? '🎓 Épreuve DNB Automatismes terminée !' : (isRitual ? '🧠 Rituel 5 min du jour validé !' : '🏁 Série d\'automatismes terminée !')}</div>
          ${autoQuiz.timedOut ? `<div style="font-size:0.86rem; font-weight:800; color:#b91c1c;">⏰ Les 20 minutes réglementaires sont écoulées.</div>` : ''}
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            ${isDnb ? `<span class="passport-pill" style="background:#eef2ff; color:#312e81; border-color:#818cf8; font-size:0.95rem;">🎓 Note DNB : ${note6} / 6</span>` : ''}
            ${isRitual && lSum.streak > 0 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e; border-color:#f59e0b;">🔥 Série : ${lSum.streak} jour${lSum.streak > 1 ? 's' : ''}</span>` : ''}
            <span class="passport-pill" style="background:#dcfce7; color:#166534; border-color:#86efac;">✅ ${autoQuiz.okCount} / ${total} (${pct} %)</span>
            <span class="passport-pill">⏱️ Durée : ${formatChrono(autoQuiz.elapsedSec)}</span>
            <span class="passport-pill" style="background:#e0e7ff; color:#3730a3;">⭐ +${autoQuiz.lastXpGain || autoQuiz.okCount * (isDnb ? 15 : 10)} XP</span>
          </div>
          ${leitnerRecapHtml}
          <div style="font-size:0.84rem; font-weight:700; color:#334155;">Code de validation authentique à envoyer sur Pronote :</div>
          <div class="auto-code-box">${escapeHtml(autoQuiz.validationCode)}</div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-primary" id="btnCopyAutoCode" onclick="copyAutoValidationCode()">📋 Copier le bilan pour Pronote</button>
            <button type="button" class="btn btn-indigo" onclick="startAutoSeries('${autoQuiz.mode}')">🔄 ${isDnb ? 'Nouveau sujet DNB' : 'Refaire une série'}</button>
            <button type="button" class="btn btn-secondary" onclick="autoQuiz.phase='setup'; renderAutoPanel();">⚙️ Réglages</button>
          </div>
          ${missed.length ? `
            <div style="width:100%; max-width:720px; text-align:left; background:#fff; border:1.5px solid #fca5a5; border-radius:12px; padding:12px 14px; margin-top:6px;">
              <div style="font-size:0.85rem; font-weight:900; color:#991b1b; margin-bottom:8px;">📌 À retravailler (${missed.length}) :</div>
              ${missed.map(m => `
                <div style="padding:6px 0; border-bottom:1px solid #fee2e2; font-size:0.86rem;">
                  <strong>#${m.n} — ${escapeHtml(m.title)}</strong> : Réponse = <strong>${m.answer}</strong>
                  ${m.detail ? `<span style="color:#475569;"> (${m.detail})</span>` : ''}
                </div>`).join('')}
            </div>` : `<div style="font-weight:800; color:#166534;">🌟 Sans faute ! Tous les automatismes de cette épreuve sont maîtrisés.</div>`}
        </div>`;
    }

    /* -------------------- MES OBJECTIFS D'APPRENTISSAGE 4e (v104) -------------------- */
    let objFilterQuery = '';
    let objFilterPeriod = 'all';
    let objFilterStatus = 'all'; // 'all' | 'review' | 'todo' | 'done'
    let objFilterDomain = 'all';

    function selectObjDomainFilter(domKey) {
      const next = (domKey === objFilterDomain && domKey !== 'all') ? 'all' : (domKey || 'all');
      objFilterDomain = next;
      if (currentTab !== 'objectifs') {
        switchStudentTab('objectifs');
      } else {
        renderObjectifsPanel();
      }
    }
    window.selectObjDomainFilter = selectObjDomainFilter;
    let objExpandedSet = new Set();

    function loadStudentObjectifsMap() {
      try {
        const raw = localStorage.getItem(STUDENT_OBJ_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      } catch (e) {}
      return {};
    }

    function saveStudentObjectifsMap(map) {
      try { localStorage.setItem(STUDENT_OBJ_KEY, JSON.stringify(map)); } catch (e) {}
    }

    function getStudentObjectifsSummary() {
      const map = loadStudentObjectifsMap();
      let total = 0, mastered = 0, review = 0;
      (OBJECTIFS_4E || []).forEach(ch => {
        (ch.items || []).forEach(it => {
          total++;
          const st = Number(map[it.id]) || 0;
          if (st === 2) mastered++;
          else if (st === 1) review++;
        });
      });
      return { total, mastered, review, pct: total ? Math.round((mastered / total) * 100) : 0 };
    }

    function cycleStudentObjectif(objId) {
      const map = loadStudentObjectifsMap();
      const cur = Number(map[objId]) || 0;
      const next = (cur + 1) % 3; // 0: pas encore vu -> 1: à retravailler -> 2: maîtrisé
      if (next === 0) delete map[objId];
      else map[objId] = next;
      saveStudentObjectifsMap(map);
      renderPassportBar();
      renderObjectifsPanel();
    }

    function toggleObjAccordion(chId) {
      if (!_accChOk(chId)) {
        const ch = (OBJECTIFS_4E || []).find(c => c.chapterId === chId);
        _accLockedNotice(ch ? ch.title : 'Ce chapitre');
        return;
      }
      if (objExpandedSet.has(chId)) objExpandedSet.delete(chId);
      else objExpandedSet.add(chId);
      renderObjectifsPanel();
    }

    function expandAllObjAccordions(openAll) {
      if (openAll) {
        objExpandedSet = new Set((OBJECTIFS_4E || []).filter(c => _accChOk(c.chapterId)).map(c => c.chapterId));
      } else {
        objExpandedSet = new Set();
      }
      renderObjectifsPanel();
    }

    async function resetChapterObjectifs(chId) {
      const ch = (OBJECTIFS_4E || []).find(c => c.chapterId === chId);
      if (!ch) return;
      const ok = typeof window.phUiConfirm === 'function'
        ? await window.phUiConfirm(`Réinitialiser ton auto-évaluation pour « ${ch.title} » ?`, { title: '↺ Réinitialiser le chapitre', danger: true })
        : true;
      if (!ok) return;
      const map = loadStudentObjectifsMap();
      (ch.items || []).forEach(it => { delete map[it.id]; });
      saveStudentObjectifsMap(map);
      renderPassportBar();
      renderObjectifsPanel();
    }

    async function resetAllStudentObjectifs() {
      const ok = typeof window.phUiConfirm === 'function'
        ? await window.phUiConfirm("Réinitialiser toute ton auto-évaluation des objectifs de 4e sur cet appareil ?", { title: '↺ Tout réinitialiser', danger: true })
        : true;
      if (!ok) return;
      saveStudentObjectifsMap({});
      renderPassportBar();
      renderObjectifsPanel();
    }

    function renderObjectifsPanel() {
      const panel = document.getElementById('objPanel');
      if (!panel) return;
      const map = loadStudentObjectifsMap();
      const sum = getStudentObjectifsSummary();
      const cObjEl = document.getElementById('countObj');
      if (cObjEl) cObjEl.textContent = sum.total;
      renderPassportBar();

      const q = normSearch(objFilterQuery || '');
      const chapters = (OBJECTIFS_4E || []).filter(ch => {
        if (objFilterDomain !== 'all' && ch.domain !== objFilterDomain) return false;
        if (objFilterPeriod !== 'all' && !(ch.periods || []).includes(Number(objFilterPeriod))) return false;
        if (!q) return true;
        const hay = normSearch([ch.num, ch.title, ch.domain, ...(ch.items || []).map(i => i.text)].join(' '));
        return hay.includes(q);
      });

      if (objExpandedSet.size === 0 && !q && objFilterStatus === 'all' && chapters.length > 0) {
        // Ouvrir le premier chapitre si aucun n'est encore ouvert à la première visite
        if (!window._objInitOpened) {
          window._objInitOpened = true;
          const firstOpen = chapters.find(c => _accChOk(c.chapterId));
          if (firstOpen) objExpandedSet.add(firstOpen.chapterId);
        }
      }

      const cardsHtml = chapters.map(ch => {
        const allItems = ch.items || [];
        const masteredCnt = allItems.filter(it => Number(map[it.id]) === 2).length;
        const reviewCnt = allItems.filter(it => Number(map[it.id]) === 1).length;
        const chPct = allItems.length ? Math.round((masteredCnt / allItems.length) * 100) : 0;
        const isDone = allItems.length > 0 && masteredCnt === allItems.length;

        const visibleItems = allItems.filter(it => {
          const st = Number(map[it.id]) || 0;
          if (objFilterStatus === 'review' && st !== 1) return false;
          if (objFilterStatus === 'todo' && st === 2) return false;
          if (objFilterStatus === 'done' && st !== 2) return false;
          if (q && !normSearch(ch.title + ' ' + ch.domain).includes(q)) {
            return normSearch(it.text).includes(q);
          }
          return true;
        });
        if ((objFilterStatus !== 'all' || q) && visibleItems.length === 0) return '';

        const unlocked = _accChOk(ch.chapterId);
        const isOpen = unlocked && (objExpandedSet.has(ch.chapterId) || !!q || objFilterStatus !== 'all');
        const ex = getExForChapterId(ch.chapterId);
        const periodBadges = (ch.periods || []).map(p => `P${p}`).join(' · ');

        return `
          <article class="obj-acc-card ${!unlocked ? 'is-locked' : (isDone ? 'completed' : '')}" id="objCard_${ch.chapterId}">
            <button type="button" class="obj-acc-head" onclick="toggleObjAccordion('${ch.chapterId}')" aria-expanded="${isOpen ? 'true' : 'false'}">
              <div style="display:flex; align-items:center; gap:11px; min-width:0; flex:1;">
                <span class="obj-num-pill">${unlocked ? escapeHtml(ch.num) : '🔒'}</span>
                <div style="min-width:0; flex:1;">
                  <div style="font-size:1.02rem; font-weight:900; color:var(--text);">${escapeHtml(ch.title)}</div>
                  <div style="font-size:0.78rem; font-weight:700; color:var(--muted);">${escapeHtml(ch.domain)} • ${periodBadges}</div>
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:8px; flex-shrink:0; flex-wrap:wrap;">
                ${unlocked ? `
                  ${(() => {
                    const bossDone = !!(loadBossProgress().beaten && loadBossProgress().beaten[ch.chapterId]);
                    if (bossDone) return `<span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:800;" title="Maîtrise confirmée par le Boss du chapitre">👑 Confirmé</span>`;
                    if (chPct >= 75) return `<span style="background:#eef2ff; color:#4338ca; border:1px solid #c7d2fe; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:800;" title="Tu t’es évalué prêt : affronte le Boss pour confirmer !">⚔️ Teste le Boss</span>`;
                    return '';
                  })()}
                  ${reviewCnt ? `<span style="background:#fef3c7; color:#92400e; border:1px solid #fcd34d; padding:2px 8px; border-radius:999px; font-size:0.74rem; font-weight:800;">🟠 ${reviewCnt}</span>` : ''}
                  ${typeof window.renderSegmentedBarHtml === 'function' ? window.renderSegmentedBarHtml(allItems, map, 8) : ''}
                  <span style="font-size:0.84rem; font-weight:900; color:${isDone ? '#15803d' : '#0f4c5c'};">${masteredCnt}/${allItems.length} acquis</span>
                  <span style="font-size:1rem; font-weight:900; color:#64748b;">${isOpen ? '−' : '+'}</span>
                ` : `<span class="ph-lock-pill">🔒 Bientôt en classe</span>`}
              </div>
            </button>

            ${isOpen ? `
              <div class="obj-acc-body">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:10px;">
                  <span style="font-size:0.86rem; font-weight:800; color:#0f172a;">À la fin du chapitre, je dois être capable de :</span>
                  <span style="font-size:0.76rem; font-weight:800; color:#047857;">${chPct} %</span>
                </div>
                <div style="height:7px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
                  <div style="height:100%; width:${chPct}%; background:linear-gradient(90deg, #059669, #16a34a); transition:width 0.25s ease;"></div>
                </div>
                <div style="display:flex; flex-direction:column; gap:7px; margin-top:2px;">
                  ${visibleItems.map(it => {
                    const st = Number(map[it.id]) || 0;
                    const chip = st === 2 ? '🟢 Je sais faire seul' : (st === 1 ? '🟠 À retravailler' : '⚪ À voir');
                    return `
                      <button type="button" class="obj-item-row st-${st}" onclick="cycleStudentObjectif('${it.id}')" title="Clique pour changer ton niveau de maîtrise">
                        <span class="obj-status-chip">${chip}</span>
                        <span class="obj-item-text">${escapeHtml(it.text)}</span>
                      </button>`;
                  }).join('')}
                </div>
                <div class="obj-remediation-box">
                  <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                    <span style="font-size:0.8rem; font-weight:800; color:#065f46;">💡 Pour réviser ce chapitre :</span>
                    <button type="button" class="btn btn-success" style="padding:6px 12px; font-size:0.8rem; font-weight:900;" onclick="window.PH_EXPRESS_10 && window.PH_EXPRESS_10.open('${ch.chapterId}')">⚡ Réviser 10 min</button>
                    <button type="button" class="btn btn-indigo" style="padding:6px 12px; font-size:0.8rem;" onclick="openStudentMethod('${ch.chapterId}')">📖 Fiche Méthode</button>
                    ${ex ? `<a class="btn btn-primary" style="padding:6px 12px; font-size:0.8rem;" href="${escapeHtml(buildStudentExUrl(ex.file))}">🎮 Exerciseur</a>` : ''}
                    <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.8rem;" onclick="switchStudentTab('automatismes')">⚡ Automatismes</button>
                  </div>
                  <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary" style="padding:5px 10px; font-size:0.76rem; background:#059669; border-color:#059669;" onclick="openStudentObjCodeModal('${escapeHtml(ch.num)}')" title="Générer un code Pronote uniquement pour ce chapitre">🏷️ Code Pronote</button>
                    <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.76rem;" onclick="resetChapterObjectifs('${ch.chapterId}')">↺ Réinitialiser</button>
                  </div>
                </div>
              </div>` : ''}
          </article>`;
      }).filter(Boolean).join('');

      const rosetteHtml = (typeof window.renderStudentMasteryRosetteHtml === 'function')
        ? window.renderStudentMasteryRosetteHtml(objFilterDomain, { compact: false })
        : '';
      panel.innerHTML = `
        ${rosetteHtml}
        <div class="obj-guide-card">
          <div>
            <div style="font-size:1rem; font-weight:900; color:#064e3b;">🎯 Mes objectifs d'apprentissage — Quatrième (Programme BO 2026)</div>
            <div style="font-size:0.86rem; color:#334155; font-weight:600; margin-top:2px;">
              Je prépare mon évaluation en vérifiant ce que je sais faire seul, sans aide. Clique sur un objectif pour alterner :
              <strong>⚪ À voir</strong> → <strong>🟠 À retravailler</strong> → <strong>🟢 Je sais faire seul</strong>.
            </div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:7px; align-items:center;">
            <button type="button" class="btn btn-indigo" style="padding:7px 12px; font-size:0.82rem; background:#d97706; border-color:#d97706;" onclick="openStudentRevisionSheet()" title="Afficher et imprimer uniquement tes objectifs à retravailler">📋 Ma fiche de révision (${sum.review})</button>
            <button type="button" class="btn btn-primary" style="padding:7px 12px; font-size:0.82rem; background:#059669; border-color:#059669;" onclick="openStudentObjCodeModal('ALL')" title="Générer un code de suivi de ton auto-évaluation à coller dans Pronote">🏷️ Mon code Pronote</button>
            <button type="button" class="btn btn-secondary" style="padding:7px 11px; font-size:0.8rem;" onclick="resetAllStudentObjectifs()">↺ Tout réinitialiser</button>
          </div>
        </div>

        <div class="obj-controls-row">
          <input type="search" id="objSearchInput" class="search-input" style="flex:1; min-width:220px; padding-left:14px;" placeholder="🔍 Rechercher un chapitre ou un objectif (Pythagore, ratio, médiane...)" value="${escapeHtml(objFilterQuery)}" oninput="objFilterQuery=this.value; renderObjectifsPanel();">
          <select class="auto-select" onchange="objFilterPeriod=this.value; renderObjectifsPanel();" aria-label="Filtrer par période">
            <option value="all" ${objFilterPeriod === 'all' ? 'selected' : ''}>Toutes périodes</option>
            <option value="1" ${objFilterPeriod === '1' ? 'selected' : ''}>Période 1</option>
            <option value="2" ${objFilterPeriod === '2' ? 'selected' : ''}>Période 2</option>
            <option value="3" ${objFilterPeriod === '3' ? 'selected' : ''}>Période 3</option>
            <option value="4" ${objFilterPeriod === '4' ? 'selected' : ''}>Période 4</option>
            <option value="5" ${objFilterPeriod === '5' ? 'selected' : ''}>Période 5</option>
          </select>
          <select class="auto-select" onchange="objFilterStatus=this.value; renderObjectifsPanel();" aria-label="Filtrer par statut">
            <option value="all" ${objFilterStatus === 'all' ? 'selected' : ''}>Tous les objectifs</option>
            <option value="review" ${objFilterStatus === 'review' ? 'selected' : ''}>🟠 À retravailler (${sum.review})</option>
            <option value="todo" ${objFilterStatus === 'todo' ? 'selected' : ''}>⚪ Non maîtrisés (${sum.total - sum.mastered})</option>
            <option value="done" ${objFilterStatus === 'done' ? 'selected' : ''}>🟢 Maîtrisés (${sum.mastered})</option>
          </select>
          <button type="button" class="btn btn-secondary" style="padding:8px 11px; font-size:0.82rem;" onclick="expandAllObjAccordions(true)">Tout développer</button>
          <button type="button" class="btn btn-secondary" style="padding:8px 11px; font-size:0.82rem;" onclick="expandAllObjAccordions(false)">Tout réduire</button>
        </div>

        <div class="obj-global-bar">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; font-size:0.86rem; font-weight:800; color:#0f172a;">
            <span><strong>${sum.mastered} objectif${sum.mastered > 1 ? 's' : ''} acquis sur ${sum.total}</strong> • ${sum.pct} %</span>
            <span style="color:#b45309;">${sum.review ? `🟠 ${sum.review} objectif${sum.review > 1 ? 's' : ''} à retravailler` : 'Progression enregistrée sur cet appareil'}</span>
          </div>
          <div style="height:9px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
            <div style="height:100%; width:${sum.pct}%; background:linear-gradient(90deg, #059669, #2563eb); transition:width 0.3s ease;"></div>
          </div>
        </div>

        ${cardsHtml || `<div class="empty-state">Aucun objectif ne correspond à ce filtre.</div>`}`;

      // Restaurer le focus si l'élève est en train de taper dans la recherche
      if (document.activeElement && document.activeElement.id === 'objSearchInput') {
        const inp = document.getElementById('objSearchInput');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }
    }

    /* -------------------- FEUILLE DE RÉVISION CIBLÉE & CODE PRONOTE OBJECTIFS (v108) -------------------- */
    let studentRevMode = 'review'; // 'review' (🟠) | 'todo' (⚪ + 🟠)
    let studentObjCodeScope = 'ALL'; // 'ALL' | '01'..'19'
    let lastStudentObjPronoteMsg = '';

    function computeStudentObjChecksum(scope, mastered, review, total, revList, dateKey) {
      const raw = `PH4E|OBJ|${scope}|${mastered}|${review}|${total}|${revList}|${dateKey}|HERMANN`;
      let h = 2166136261;
      for (let i = 0; i < raw.length; i++) {
        h ^= raw.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return (h >>> 0).toString(36).toUpperCase().slice(0, 4).padStart(4, '0');
    }

    function openStudentRevisionSheet(forcedMode = null) {
      const sum = getStudentObjectifsSummary();
      if (forcedMode) studentRevMode = forcedMode;
      else studentRevMode = sum.review > 0 ? 'review' : 'todo';
      renderStudentRevisionSheet();
      const modal = document.getElementById('studentRevisionModal');
      if (modal) modal.classList.add('open');
    }

    function closeStudentRevisionSheet() {
      const modal = document.getElementById('studentRevisionModal');
      if (modal) modal.classList.remove('open');
    }

    function getStudentRevisionGroups(mode) {
      const map = loadStudentObjectifsMap();
      const groups = [];
      (OBJECTIFS_4E || []).forEach(ch => {
        const items = (ch.items || []).filter(it => {
          const st = Number(map[it.id]) || 0;
          return mode === 'review' ? st === 1 : st !== 2;
        });
        if (items.length) groups.push({ ch, items, map });
      });
      return groups;
    }

    function renderStudentRevisionSheet() {
      const body = document.getElementById('studentRevisionBody');
      const btns = document.getElementById('studentRevFilterBtns');
      if (!body) return;
      const sum = getStudentObjectifsSummary();
      const todoCount = sum.total - sum.mastered;

      if (btns) {
        btns.innerHTML = `
          <button type="button" class="btn ${studentRevMode === 'review' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem; ${studentRevMode === 'review' ? 'background:#d97706; border-color:#d97706;' : ''}" onclick="studentRevMode='review'; renderStudentRevisionSheet();">🟠 À retravailler (${sum.review})</button>
          <button type="button" class="btn ${studentRevMode === 'todo' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="studentRevMode='todo'; renderStudentRevisionSheet();">⚪ Tous les non maîtrisés (${todoCount})</button>`;
      }

      const groups = getStudentRevisionGroups(studentRevMode);
      if (!groups.length) {
        body.innerHTML = `
          <div style="text-align:center; padding:24px 16px; background:#f0fdf4; border:1.5px solid #86efac; border-radius:12px; color:#166534;">
            <div style="font-size:2rem; margin-bottom:6px;">${studentRevMode === 'review' ? '🟠' : '🎉'}</div>
            <div style="font-size:1rem; font-weight:900; margin-bottom:4px;">
              ${studentRevMode === 'review' ? 'Aucun objectif marqué « 🟠 À retravailler » pour le moment.' : 'Bravo ! Tous tes objectifs de 4e sont marqués maîtrisés !'}
            </div>
            <div style="font-size:0.86rem; font-weight:600; color:#334155;">
              ${studentRevMode === 'review' ? 'Clique sur un objectif dans ta liste pour le passer en 🟠 À retravailler, ou bascule sur « ⚪ Tous les non maîtrisés ».' : 'Tu peux imprimer ton bilan ou générer ton code Pronote.'}
            </div>
          </div>`;
        return;
      }

      const totalItems = groups.reduce((s, g) => s + g.items.length, 0);
      body.innerHTML = `
        <div style="background:#fffbeb; border:1px solid #fcd34d; border-radius:10px; padding:10px 12px; font-size:0.85rem; font-weight:700; color:#92400e;">
          🎯 <strong>${totalItems} objectif${totalItems > 1 ? 's' : ''}</strong> à réviser réparti${totalItems > 1 ? 's' : ''} sur <strong>${groups.length} chapitre${groups.length > 1 ? 's' : ''}</strong>. Utilise les boutons ci-dessous pour revoir chaque méthode et t'entraîner avant ton évaluation.
        </div>
        ${groups.map(g => {
          const ex = getExForChapterId(g.ch.chapterId);
          return `
            <div style="background:#ffffff; border:1.5px solid #e2e8f0; border-left:5px solid #d97706; border-radius:12px; padding:12px 14px; display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                <div style="font-size:0.98rem; font-weight:900; color:#0f172a;">Ch. ${escapeHtml(g.ch.num)} — ${escapeHtml(g.ch.title)}</div>
                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                  <button type="button" class="btn btn-indigo" style="padding:5px 10px; font-size:0.78rem;" onclick="closeStudentRevisionSheet(); openStudentMethod('${g.ch.chapterId}');">📖 Fiche Méthode</button>
                  ${ex ? `<a class="btn btn-primary" style="padding:5px 10px; font-size:0.78rem;" href="${escapeHtml(buildStudentExUrl(ex.file))}">🎮 Exerciseur</a>` : ''}
                </div>
              </div>
              <div style="display:flex; flex-direction:column; gap:5px;">
                ${g.items.map(it => {
                  const st = Number(g.map[it.id]) || 0;
                  return `
                    <div style="display:flex; align-items:center; gap:8px; padding:7px 10px; border-radius:8px; background:${st === 1 ? '#fffbeb' : '#f8fafc'}; border:1px solid ${st === 1 ? '#fde68a' : '#e2e8f0'}; font-size:0.88rem; font-weight:600; color:#0f172a;">
                      <span>${st === 1 ? '🟠' : '⚪'}</span>
                      <span style="flex:1;">${escapeHtml(it.text)}</span>
                    </div>`;
                }).join('')}
              </div>
            </div>`;
        }).join('')}`;
    }

    function printStudentRevisionSheet() {
      const groups = getStudentRevisionGroups(studentRevMode);
      if (!groups.length) return;
      const today = new Date().toLocaleDateString('fr-FR');
      const win = window.open('', '_blank', 'width=860,height=740');
      if (!win) { window.print(); return; }
      const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Ma fiche de révision — Maths 4e</title>
        <style>
          @page { size: A4 portrait; margin: 12mm; }
          body { font-family: 'Segoe UI', system-ui, Arial, sans-serif; color: #0f172a; margin: 0; font-size: 10pt; line-height: 1.45; }
          .head { border: 1.5px solid #d97706; border-left: 5px solid #d97706; border-radius: 8px; padding: 10px 14px; background: #fffbeb; margin-bottom: 12px; }
          .ch { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; page-break-inside: avoid; }
          .ch-title { font-weight: 900; font-size: 10.5pt; color: #0f172a; margin-bottom: 6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
          .row { display: flex; gap: 8px; padding: 4px 0; border-bottom: 1px dashed #e2e8f0; }
          .row:last-child { border-bottom: none; }
        </style></head><body>
        <div class="head">
          <div style="font-size:8pt; font-weight:800; color:#92400e; text-transform:uppercase;">Collège Paul Hermann • Mathématiques 4e • Éditée le ${today}</div>
          <div style="font-size:13pt; font-weight:900; margin-top:2px;">📋 Ma fiche de révision ciblée (${studentRevMode === 'review' ? 'Objectifs à retravailler' : 'Objectifs non maîtrisés'})</div>
          <div style="font-size:8.6pt; color:#334155; margin-top:3px;">Coche la case devant chaque objectif dès que tu arrives à le refaire seul, sans aide.</div>
        </div>
        ${groups.map(g => `
          <div class="ch">
            <div class="ch-title">Ch. ${escapeHtml(g.ch.num)} — ${escapeHtml(g.ch.title)}</div>
            ${g.items.map(it => `<div class="row"><span>☐</span><span>${escapeHtml(it.text)}</span></div>`).join('')}
          </div>`).join('')}
      </body></html>`;
      win.document.open(); win.document.write(html); win.document.close(); win.focus();
      setTimeout(() => win.print(), 300);
    }

    function openStudentObjCodeModal(scope = 'ALL') {
      studentObjCodeScope = scope || 'ALL';
      renderStudentObjCodeModal();
      const modal = document.getElementById('studentObjCodeModal');
      if (modal) modal.classList.add('open');
    }

    function closeStudentObjCodeModal() {
      const modal = document.getElementById('studentObjCodeModal');
      if (modal) modal.classList.remove('open');
    }

    function buildStudentObjPronoteData(scope) {
      const map = loadStudentObjectifsMap();
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dateKey = `${dd}${mm}`;
      let mastered = 0, review = 0, total = 0;
      let revTokens = [];
      let scopeLabel = 'Bilan global 4e';

      if (scope === 'ALL') {
        (OBJECTIFS_4E || []).forEach(ch => {
          let chHasRev = false;
          (ch.items || []).forEach(it => {
            total++;
            const st = Number(map[it.id]) || 0;
            if (st === 2) mastered++;
            else if (st === 1) { review++; chHasRev = true; }
          });
          if (chHasRev) revTokens.push(String(ch.num).padStart(2, '0'));
        });
      } else {
        const ch = (OBJECTIFS_4E || []).find(c => String(c.num).padStart(2, '0') === String(scope).padStart(2, '0'));
        if (ch) {
          scopeLabel = `Ch. ${ch.num} — ${ch.title}`;
          (ch.items || []).forEach((it, idx) => {
            total++;
            const st = Number(map[it.id]) || 0;
            if (st === 2) mastered++;
            else if (st === 1) { review++; revTokens.push(String(idx + 1)); }
          });
        }
      }

      const revList = revTokens.length ? revTokens.slice(0, 12).join('.') : '0';
      const chk = computeStudentObjChecksum(scope, mastered, review, total, revList, dateKey);
      const code = `PH-OBJ-${scope}-${mastered}M${review}R${total}T-${revList}-${dateKey}-${chk}`;
      const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
      return { code, scope, scopeLabel, mastered, review, total, pct };
    }

    function renderStudentObjCodeModal() {
      const body = document.getElementById('studentObjCodeBody');
      if (!body) return;
      const d = buildStudentObjPronoteData(studentObjCodeScope);
      lastStudentObjPronoteMsg = `Objectifs 4e (${d.scopeLabel}) : ${d.mastered}/${d.total} maîtrisés (${d.pct} %), ${d.review} à revoir — Code : ${d.code}`;

      body.innerHTML = `
        <div style="font-size:0.86rem; color:#334155; font-weight:600;">
          Choisis le bilan à envoyer à ton professeur dans <strong>Pronote</strong> (100 % anonyme et hors-ligne, le code indique uniquement ton avancement et tes points à retravailler avant l'évaluation).
        </div>
        <div style="display:flex; flex-direction:column; gap:5px;">
          <label for="studentObjCodeScopeSel" style="font-size:0.8rem; font-weight:800; color:#065f46;">Périmètre du bilan :</label>
          <select id="studentObjCodeScopeSel" class="auto-select" style="width:100%;" onchange="studentObjCodeScope=this.value; renderStudentObjCodeModal();">
            <option value="ALL" ${studentObjCodeScope === 'ALL' ? 'selected' : ''}>📚 Tous les chapitres (Bilan global 4e)</option>
            ${(OBJECTIFS_4E || []).map(ch => `<option value="${escapeHtml(ch.num)}" ${studentObjCodeScope === ch.num ? 'selected' : ''}>Ch. ${escapeHtml(ch.num)} — ${escapeHtml(ch.title)}</option>`).join('')}
          </select>
        </div>

        <div style="background:#f0fdf4; border:2px solid #22c55e; border-radius:12px; padding:14px; text-align:center; display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:0.82rem; font-weight:800; color:#15803d;">
            🟢 ${d.mastered} / ${d.total} maîtrisés (${d.pct} %) &nbsp;•&nbsp; 🟠 ${d.review} à retravailler
          </div>
          <div style="font-family:ui-monospace,Consolas,monospace; font-size:1.05rem; font-weight:900; color:#0f172a; background:#ffffff; border:1.5px dashed #16a34a; border-radius:9px; padding:10px 12px; word-break:break-all; user-select:all;">
            ${escapeHtml(d.code)}
          </div>
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin-top:2px;">
            <button type="button" class="btn btn-primary" id="btnCopyStudentObjCode" style="background:#059669; border-color:#059669;" onclick="copyStudentObjPronote(true)">📋 Copier le message Pronote</button>
            <button type="button" class="btn btn-secondary" id="btnCopyStudentObjCodeOnly" onclick="copyStudentObjPronote(false)">📄 Copier le code seul</button>
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-secondary" onclick="closeStudentObjCodeModal()">Fermer</button>
        </div>`;
    }

    function copyStudentObjPronote(fullMessage) {
      const d = buildStudentObjPronoteData(studentObjCodeScope);
      const txt = fullMessage ? lastStudentObjPronoteMsg : d.code;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(() => {});
      }
      const btn = document.getElementById(fullMessage ? 'btnCopyStudentObjCode' : 'btnCopyStudentObjCodeOnly');
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = '✅ Copié !';
        setTimeout(() => { btn.textContent = prev; }, 1600);
      }
    }




    /* ==================== 🥋 PARCOURS CEINTURES DE CALCUL 4e (v133) ==================== */
    const BELTS_STORAGE_KEY = 'ph_maths4e_belts_v1';
    const BELTS_STAT_ID = 'ex_ceintures_calcul';
    const STU_BELTS = [
      { id: 'blanche', name: 'Blanche', emoji: '⬜', color: '#475569', bg: '#f8fafc', border: '#94a3b8', desc: 'Tables, doubles, divisions & calcul mental' },
      { id: 'jaune',   name: 'Jaune',   emoji: '🟨', color: '#a16207', bg: '#fefce8', border: '#eab308', desc: 'Relatifs : additions & soustractions' },
      { id: 'orange',  name: 'Orange',  emoji: '🟧', color: '#c2410c', bg: '#fff7ed', border: '#f97316', desc: 'Relatifs : ×, ÷, priorités & (−a)²' },
      { id: 'verte',   name: 'Verte',   emoji: '🟩', color: '#15803d', bg: '#f0fdf4', border: '#22c55e', desc: 'Fractions : +, −, ×, ÷ & simplifications' },
      { id: 'bleue',   name: 'Bleue',   emoji: '🟦', color: '#1d4ed8', bg: '#eff6ff', border: '#3b82f6', desc: 'Puissances de 10 & carrés / racines' },
      { id: 'marron',  name: 'Marron',  emoji: '🟫', color: '#78350f', bg: '#fef3c7', border: '#92400e', desc: 'Calcul littéral (réduire, développer) & équations' },
      { id: 'noire',   name: 'Noire',   emoji: '⬛', color: '#0f172a', bg: '#e2e8f0', border: '#0f172a', desc: 'Grand Mix Défi 4e (tous chapitres)' },
      { id: 'dan1',    name: '1er DAN', emoji: '🥋', color: '#991b1b', bg: '#fef2f2', border: '#dc2626', desc: 'Confirmation Niveau 1 (15 Q • 4 min) : Blanche + Jaune + Orange', nbQ: 15, durationSec: 240, passScore: 12, isDan: true },
      { id: 'dan2',    name: '2e DAN',  emoji: '🔥', color: '#6d28d9', bg: '#f5f3ff', border: '#7c3aed', desc: 'Confirmation Niveau 2 (15 Q • 4 min) : Orange + Verte + Bleue', nbQ: 15, durationSec: 240, passScore: 12, isDan: true },
      { id: 'dan3',    name: '3e DAN',  emoji: '🏆', color: '#b45309', bg: '#fffbeb', border: '#f59e0b', desc: 'Confirmation Ultime 4e (20 Q • 5 min) : Marron + Noire + Mix 4e', nbQ: 20, durationSec: 300, passScore: 16, isDan: true }
    ];

    function loadStudentBelts() {
      try {
        const raw = localStorage.getItem(BELTS_STORAGE_KEY);
        if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') return p; }
      } catch (e) {}
      return {};
    }
    function saveStudentBelts(map) {
      try { localStorage.setItem(BELTS_STORAGE_KEY, JSON.stringify(map || {})); } catch (e) {}
    }
    function _findAnyStuBelt(beltId) {
      if (window.PH_BELT_LEVELS && window.PH_BELT_LEVELS.findBeltById) {
        const f = window.PH_BELT_LEVELS.findBeltById(beltId);
        if (f) return f;
      }
      return STU_BELTS.find(b => b.id === beltId) || STU_BELTS[0];
    }
    function _formatStuBeltLabel(b) {
      if (window.PH_BELT_LEVELS && window.PH_BELT_LEVELS.formatBeltFullName) {
        return window.PH_BELT_LEVELS.formatBeltFullName(b);
      }
      return b ? (b.isDan ? b.name : 'Ceinture ' + b.name) : 'Ceinture';
    }
    function _isBeltLvlOk(lvlId) {
      return !(window.PH_ACCESS && window.PH_ACCESS.isBeltLevelUnlocked) || window.PH_ACCESS.isBeltLevelUnlocked(lvlId);
    }
    function _getStuBeltListForLevel(lvlId) {
      if (lvlId && lvlId !== '4e' && window.PH_BELT_LEVELS && window.PH_BELT_LEVELS.getBeltsForLevel) {
        return window.PH_BELT_LEVELS.getBeltsForLevel(lvlId);
      }
      return STU_BELTS;
    }
    function selectStudentBeltLevel(lvlId) {
      if (!_isBeltLvlOk(lvlId)) {
        const lm = (window.BELT_LEVELS_META || []).find(x => x.id === lvlId);
        _accLockedNotice(`Ceintures niveau ${lm ? lm.label : lvlId}`);
        return;
      }
      stuBelt.level = lvlId;
      try { localStorage.setItem('ph_maths4e_stu_belt_lvl_v1', lvlId); } catch (e) {}
      renderDefisPanel();
    }
    function getStudentHighestBeltLabel() {
      const m = loadStudentBelts();
      const all = (window.PH_BELT_LEVELS && window.PH_BELT_LEVELS.getAllBelts) ? window.PH_BELT_LEVELS.getAllBelts() : STU_BELTS;
      let best = null;
      all.forEach(b => { if (m[b.id]) best = b; });
      return best ? `${best.emoji} ${_formatStuBeltLabel(best)}` : 'Ceintures : 0/10';
    }

    function genStudentBeltQuestion(beltId) {
      const r = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
      const pk = (arr) => arr[Math.floor(Math.random() * arr.length)];
      const fR = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
      const f2 = (n) => (n < 0 ? `(−${Math.abs(n)})` : String(n));

      if (beltId === 'noire') return genStudentBeltQuestion(pk(['jaune', 'orange', 'verte', 'bleue', 'marron']));
      if (beltId === 'blanche') {
        const mode = pk(['mul', 'div', 'comp', 'half']);
        if (mode === 'mul') { const a = pk([6,7,8,9,12]), b = pk([4,5,6,7,8,9]); return { q: `${a} × ${b} = ?`, a: String(a * b) }; }
        if (mode === 'div') { const b = pk([4,6,7,8,9]), q = pk([4,5,6,7,8,9]); return { q: `${b * q} ÷ ${b} = ?`, a: String(q) }; }
        if (mode === 'comp') { const a = pk([27,34,38,46,53,67,72,84]); return { q: `100 − ${a} = ?`, a: String(100 - a) }; }
        const n = pk([24,36,48,60,72,84,96]); return { q: `Quart de ${n} (÷ 4) = ?`, a: String(n / 4) };
      }
      if (beltId === 'jaune') {
        const mode = pk(['add', 'sub', 'subNeg']);
        if (mode === 'subNeg') { const a = pk([-7,-4,-2,3,5,8]), b = -pk([3,4,5,6,7]); return { q: `${fR(a)} − ${f2(b)} = ?`, a: fR(a - b) }; }
        if (mode === 'sub') { const a = pk([-8,-5,-3,2,4]), b = pk([5,6,7,8,9]); return { q: `${fR(a)} − ${b} = ?`, a: fR(a - b) }; }
        const a = pk([-11,-8,-6,-4,5,7]), b = pk([-9,-7,-5,4,6]); return { q: `${fR(a)} + ${f2(b)} = ?`, a: fR(a + b) };
      }
      if (beltId === 'orange') {
        const mode = pk(['mul', 'div', 'sq', 'prio']);
        if (mode === 'mul') { const a = pk([-8,-6,-5,-4,3,7]), b = -pk([2,3,4,5,6]); return { q: `${fR(a)} × ${f2(b)} = ?`, a: fR(a * b) }; }
        if (mode === 'div') { const d = -pk([3,4,5,6,7]), q = pk([-7,-5,-3,4,6]); return { q: `${fR(d * q)} ÷ ${f2(d)} = ?`, a: fR(q) }; }
        if (mode === 'sq') { const a = pk([3,4,5,6,7,8]); const par = Math.random() < 0.5; return { q: par ? `(−${a})² = ?` : `−${a}² = ?`, a: fR(par ? a * a : -(a * a)) }; }
        const a = pk([-5,-3,2,4]), b = pk([-3,-2,3]), c = pk([-4,-2,3]); return { q: `${fR(a)} + ${f2(b)} × ${f2(c)} = ?`, a: fR(a + b * c) };
      }
      if (beltId === 'verte') {
        const mode = pk(['add', 'ofQty', 'mul', 'dec']);
        if (mode === 'ofQty') { const d = pk([3,4,5]), n = r(1, d - 1), k = pk([4,5,6,8]); return { q: `Les ${n}/${d} de ${d * k} = ?`, a: String(n * k) }; }
        if (mode === 'dec') { const it = pk([['1/2','0,5'],['1/4','0,25'],['3/4','0,75'],['3/2','1,5'],['2/5','0,4'],['4/5','0,8']]); return { q: `Écriture décimale de ${it[0]} = ?`, a: it[1] }; }
        if (mode === 'mul') { const a = pk([2,3,4]), b = pk([3,5]), c = pk([2,3]); return { q: `${a}/${b} × ${b * c} = ?`, a: String(a * c) }; }
        const d = pk([5,7,9]), a = r(1, d - 2), b = r(1, d - a); return { q: `${a}/${d} + ${b}/${d} = ? (ex: 4/7)`, a: a + b === d ? '1' : `${a + b}/${d}` };
      }
      if (beltId === 'bleue') {
        const mode = pk(['sq', 'sqrt', 'p10']);
        if (mode === 'sq') { const n = pk([6,7,8,9,11,12,13,15]); return { q: `${n}² = ?`, a: String(n * n) }; }
        if (mode === 'sqrt') { const n = pk([4,5,6,7,8,9,10,11,12,13]); return { q: `√${n * n} = ?`, a: String(n) }; }
        const it = pk([['10³', '1000'], ['10⁴', '10000'], ['10⁻¹', '0,1'], ['10⁻²', '0,01'], ['10⁰', '1'], ['2³', '8'], ['2⁴', '16'], ['3³', '27']]);
        return { q: `Valeur décimale de ${it[0]} = ?`, a: it[1] };
      }
      // marron : équations & calcul littéral
      const mode = pk(['eq1', 'eq2', 'eq3', 'subst']);
      if (mode === 'eq1') { const a = pk([3,4,5,6,7]), x = r(2, 9); return { q: `Résous : ${a}x = ${a * x} (valeur de x)`, a: String(x) }; }
      if (mode === 'eq2') { const a = pk([2,3,4]), x = r(2, 7), b = r(2, 8); return { q: `Résous : ${a}x + ${b} = ${a * x + b} (valeur de x)`, a: String(x) }; }
      if (mode === 'eq3') { const c = pk([2,3]), dA = pk([2,3]), x = r(2, 6), b = r(1, 5); return { q: `Résous : ${c + dA}x + ${b} = ${c}x + ${dA * x + b} (valeur de x)`, a: String(x) }; }
      const a = pk([2,3,4]), b = r(1, 6), x = r(2, 5); return { q: `Calcule ${a}x + ${b} pour x = ${x}`, a: String(a * x + b) };
    }


    /* ==================== GAMIFICATION CEINTURES : BADGES, COMBO, THÈMES, QUÊTES & DIPLÔME (v202) ==================== */
    const BELT_GAMIF_KEY = 'ph_maths4e_belt_gamif_v1';
    const STU_THEME_KEY = 'ph_maths4e_stu_theme_v1';
    const STU_NAME_KEY = 'ph_maths4e_student_name_v1';

    const BELT_BADGES_DEF = [
      { id: 'sniper',    emoji: '🎯', name: 'Sniper',    desc: 'Sans-faute (100 % de bonnes réponses)' },
      { id: 'stratege',  emoji: '🧠', name: 'Stratège',  desc: 'Lire la fiche 💡 Astuces avant de valider' },
      { id: 'phenix',    emoji: '🔥', name: 'Phénix',    desc: 'Progresser de +3 pts après un essai raté' },
      { id: 'eclair',    emoji: '⚡', name: 'Éclair',    desc: 'Valider en moins de la moitié du temps' },
      { id: 'rigoureux', emoji: '📏', name: 'Rigoureux', desc: 'Valider sans aucun oubli d’unité/préfixe' },
      { id: 'first_try', emoji: '🥇', name: '1er Coup',   desc: 'Valider une ceinture dès le 1er essai' },
      { id: 'mecanicien', emoji: '🛠️', name: 'Mécanicien', desc: 'Réparer 3 bugs dans le Carnet d’erreurs (+30 XP)' }
    ];

    const STU_THEMES = [
      { id: 'classic', emoji: '🌊', name: 'Classique', req: 0 },
      { id: 'lagon',   emoji: '🏝️', name: 'Lagon',     req: 2 },
      { id: 'neon',    emoji: '⚡', name: 'Néon',      req: 4 },
      { id: 'volcan',  emoji: '🌋', name: 'Volcan',    req: 6 },
      { id: 'or',      emoji: '👑', name: 'Or',        req: 8 }
    ];

    function getBeltTitleFromCount(n) {
      if (n >= 10) return '👑 Légende 3e DAN';
      if (n >= 8)  return '🔥 Maître DAN';
      if (n >= 6)  return '🥷 Sensei Maths';
      if (n >= 4)  return '⚡ Maître des Fractions';
      if (n >= 2)  return '🧮 Apprenti Calculateur';
      return '🥋 Recrue 4e';
    }

    function loadBeltGamif() {
      const def = { badges: {}, tipsRead: {}, attempts: {}, bestCombo: 0, errSolved: 0, questsDone: {} };
      try {
        const raw = localStorage.getItem(BELT_GAMIF_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && typeof p === 'object') return { ...def, ...p };
        }
      } catch (e) {}
      return def;
    }

    window.loadBeltGamif = loadBeltGamif;
    function saveBeltGamif(g) {
      try { localStorage.setItem(BELT_GAMIF_KEY, JSON.stringify(g)); } catch (e) {}
    }
    window.saveBeltGamif = saveBeltGamif;

    window.markBeltTipRead = function (beltId) {
      if (!beltId) return;
      const g = loadBeltGamif();
      g.tipsRead[beltId] = Date.now();
      saveBeltGamif(g);
    };

    function applySavedStudentTheme() {
      let tid = 'classic';
      try { tid = localStorage.getItem(STU_THEME_KEY) || 'classic'; } catch (e) {}
      document.documentElement.setAttribute('data-stu-theme', tid);
      return tid;
    }

    function selectStudentTheme(themeId) {
      const doneN = Object.keys(loadStudentBelts()).length;
      const th = STU_THEMES.find(t => t.id === themeId);
      if (!th || doneN < th.req) return;
      try { localStorage.setItem(STU_THEME_KEY, th.id); } catch (e) {}
      document.documentElement.setAttribute('data-stu-theme', th.id);
      renderDefisPanel();
    }

    function getStudentQuestsList(g) {
      const bMap = loadStudentBelts();
      const q1Done = !!(g.questsDone.q_tip_belt || Object.keys(bMap).some(id => !!g.tipsRead[id]));
      const q2Done = !!(g.questsDone.q_err2 || (g.errSolved || 0) >= 2);
      const q3Done = !!(g.questsDone.q_combo5 || (g.bestCombo || 0) >= 5);
      let changed = false;
      [['q_tip_belt', q1Done], ['q_err2', q2Done], ['q_combo5', q3Done]].forEach(([qid, done]) => {
        if (done && !g.questsDone[qid]) {
          g.questsDone[qid] = true;
          changed = true;
          saveLocalExStats(BELTS_STAT_ID, 25, 100);
        }
      });
      if (changed) saveBeltGamif(g);
      return [
        { id: 'q_tip_belt', emoji: '🧠', label: 'Lire 1 fiche 💡 Astuces puis valider une ceinture', done: q1Done, prog: q1Done ? '1/1' : '0/1', xp: '+25 XP' },
        { id: 'q_err2',     emoji: '🕵️', label: 'Trouver l’erreur sur 2 copies (« Trouve l’erreur »)', done: q2Done, prog: `${Math.min(2, g.errSolved || 0)}/2`, xp: '+25 XP' },
        { id: 'q_combo5',   emoji: '🔥', label: 'Réussir 5 bonnes réponses d’affilée (Combo ×5)', done: q3Done, prog: `${Math.min(5, g.bestCombo || 0)}/5`, xp: '+25 XP' }
      ];
    }

    function openBeltDiplomaModal(beltId) {
      const bObj = _findAnyStuBelt(beltId);
      const bMap = loadStudentBelts();
      const info = bMap[beltId];
      if (!info) return;
      const doneN = Object.keys(bMap).length;
      const titleLbl = getBeltTitleFromCount(doneN);
      let savedName = '';
      try { savedName = localStorage.getItem(STU_NAME_KEY) || ''; } catch (e) {}
      const badges = Array.isArray(info.badges) ? info.badges : [];
      const bTags = badges.map(id => {
        const d = BELT_BADGES_DEF.find(x => x.id === id);
        return d ? `${d.emoji} ${d.name}` : '';
      }).filter(Boolean);

      let ov = document.getElementById('beltDiplomaOverlay');
      if (!ov) {
        ov = document.createElement('div');
        ov.id = 'beltDiplomaOverlay';
        ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:470; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
        ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
        document.body.appendChild(ov);
      }

      const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
      const renderCard = () => {
        const stuName = savedName || 'Élève de 4e';
        ov.innerHTML = `
          <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:560px; width:100%; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-size:1rem;">🏅 Diplôme de Ceinture — Collège Paul Hermann</strong>
              <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('beltDiplomaOverlay').style.display='none'">✕</button>
            </div>
            <div style="display:flex; gap:6px; align-items:center;">
              <input type="text" id="dipStuNameInp" class="auto-draft-input" style="flex:1; padding:6px 10px; font-size:0.88rem;" value="${escapeHtml(savedName)}" placeholder="Ton prénom et nom (pour le diplôme)">
              <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.8rem;" onclick="const v=document.getElementById('dipStuNameInp').value.trim(); try{localStorage.setItem('${STU_NAME_KEY}',v);}catch(e){} openBeltDiplomaModal('${beltId}');">✓ Appliquer</button>
            </div>
            <div id="beltDiplomaPrintCard" style="border:4px double ${bObj.border}; background:linear-gradient(135deg, ${bObj.bg}, #ffffff); border-radius:16px; padding:16px 20px 20px; text-align:center; display:flex; flex-direction:column; gap:7px;">
              <img src="${logoUrl}" alt="Collège Paul Hermann" style="width:100%; max-height:110px; object-fit:cover; border-radius:10px; border:1px solid #cbd5e1; margin-bottom:2px;">
              <div style="font-size:0.72rem; font-weight:900; letter-spacing:0.12em; text-transform:uppercase; color:#64748b;">Mathématiques • Parcours Ceintures de Calcul Mental (${escapeHtml(bObj.levelLabel || '4e')})</div>
              <div style="font-size:2.4rem; line-height:1;">${bObj.emoji}</div>
              <div style="font-size:1.35rem; font-weight:900; color:${bObj.color};">DIPLÔME — ${_formatStuBeltLabel(bObj).toUpperCase()}</div>
              <div style="font-size:0.88rem; color:#475569; font-weight:700;">Décerné officiellement à</div>
              <div style="font-size:1.45rem; font-weight:900; color:#0f172a; border-bottom:2px solid ${bObj.border}; display:inline-block; margin:0 auto; padding:2px 18px;">${escapeHtml(stuName)}</div>
              <div style="font-size:0.9rem; font-weight:800; color:#15803d; margin-top:4px;">Score validé : ${info.score} / ${bObj.nbQ || 10} &nbsp;•&nbsp; Grade : ${titleLbl}</div>
              ${bTags.length ? `<div style="display:flex; justify-content:center; flex-wrap:wrap; gap:6px; margin-top:4px;">${bTags.map(t => `<span style="background:#fffbeb; border:1px solid #f59e0b; color:#92400e; padding:3px 9px; border-radius:999px; font-size:0.76rem; font-weight:900;">${t}</span>`).join('')}</div>` : ''}
              <div style="font-size:0.76rem; color:#64748b; font-weight:700; margin-top:6px;">Validée le ${escapeHtml(info.date || '')}</div>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <button type="button" class="btn btn-secondary" onclick="document.getElementById('beltDiplomaOverlay').style.display='none'">Fermer</button>
              <button type="button" class="btn btn-primary" onclick="printBeltDiplomaCard()">🖨️ Imprimer / PDF</button>
            </div>
          </div>`;
      };
      renderCard();
      ov.style.display = 'flex';
    }

    function printBeltDiplomaCard() {
      const card = document.getElementById('beltDiplomaPrintCard');
      if (!card) return;
      const win = window.open('', '_blank', 'width=760,height=560');
      if (!win) return;
      win.document.open();
      win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Diplôme Ceinture Maths 4e</title><style>@page{size:A5 landscape;margin:10mm;}body{font-family:Arial,sans-serif;margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;}</style></head><body>${card.outerHTML}</body></html>`);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 450);
    }


    /* ==================== FLAMME DÉFI DU JOUR + BOUCLIER HEBDO (v204) ==================== */
    const DAILY_STREAK_KEY = 'ph_maths4e_daily_streak_v1';

    function getIsoWeekKey(dateStr) {
      const parts = String(dateStr || '').split('-').map(Number);
      const d = (parts.length === 3) ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])) : new Date();
      const dayNum = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      const wk = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
      return `${d.getUTCFullYear()}-W${String(wk).padStart(2, '0')}`;
    }

    function diffCalendarDays(d1Str, d2Str) {
      const p1 = String(d1Str || '').split('-').map(Number);
      const p2 = String(d2Str || '').split('-').map(Number);
      if (p1.length !== 3 || p2.length !== 3) return 999;
      const t1 = Date.UTC(p1[0], p1[1] - 1, p1[2]);
      const t2 = Date.UTC(p2[0], p2[1] - 1, p2[2]);
      return Math.round((t2 - t1) / 86400000);
    }

    function loadDailyStreak() {
      const def = { streak: 0, bestStreak: 0, lastDoneDate: '', shieldUsedWeek: '', totalDays: 0, shieldSavedToday: false };
      try {
        const raw = localStorage.getItem(DAILY_STREAK_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && typeof p === 'object') return { ...def, ...p };
        }
      } catch (e) {}
      return def;
    }

    function saveDailyStreak(st) {
      try { localStorage.setItem(DAILY_STREAK_KEY, JSON.stringify(st)); } catch (e) {}
    }

    function recordDailyStreakCompletion(todayStr) {
      const st = loadDailyStreak();
      const curWeek = getIsoWeekKey(todayStr);
      if (st.lastDoneDate === todayStr) return st;
      st.shieldSavedToday = false;
      if (!st.lastDoneDate) {
        st.streak = 1;
      } else {
        const gap = diffCalendarDays(st.lastDoneDate, todayStr);
        if (gap === 1) {
          st.streak = (st.streak || 0) + 1;
        } else if (gap === 2 && st.shieldUsedWeek !== curWeek) {
          st.shieldUsedWeek = curWeek;
          st.shieldSavedToday = true;
          st.streak = (st.streak || 0) + 1;
        } else {
          st.streak = 1;
        }
      }
      st.lastDoneDate = todayStr;
      st.totalDays = (st.totalDays || 0) + 1;
      if (st.streak > (st.bestStreak || 0)) st.bestStreak = st.streak;
      if (st.streak === 3 || st.streak === 7 || st.streak === 14) {
        saveLocalExStats(DAILY_STAT_ID, 25, 100);
      }
      saveDailyStreak(st);
      return st;
    }

    /* ==================== CARTES DE MATHÉMATICIENS À COLLECTIONNER (v204) ==================== */
    const MATH_CARDS_DEF = [
      { id: 'brahmagupta',  beltId: 'brahmagupta',  reqBelts: 1, rarity: 'Bronze',     emoji: '0️⃣', name: 'Brahmagupta',    dates: '598 – vers 668',     topic: 'Nombres Relatifs & Zéro',       color: '#0f766e', anecdote: 'Il établit dès le VIIe siècle les règles d’addition et de multiplication avec zéro et les nombres négatifs (« dettes » et « fortunes »).' },
      { id: 'eratosthene',  beltId: 'eratosthene',  reqBelts: 2, rarity: 'Bronze',     emoji: '🌍', name: 'Ératosthène',    dates: '276 – 194 av. J.-C.', topic: 'Nombres Premiers & Terre',       color: '#0d9488', anecdote: 'Il invente le célèbre crible pour repérer les nombres premiers et calcule la circonférence de la Terre avec l’ombre d’un bâton.' },
      { id: 'germain',      beltId: 'germain',      reqBelts: 3, rarity: 'Argent',     emoji: '🔢', name: 'Sophie Germain', dates: '1776 – 1831',         topic: 'Arithmétique & Nombres Premiers', color: '#a23e70', anecdote: 'Passionnée dès l’adolescence, elle découvre une famille célèbre de nombres premiers p tels que 2p + 1 soit aussi premier.' },
      { id: 'fibonacci',    beltId: 'fibonacci',    reqBelts: 4, rarity: 'Argent',     emoji: '🐇', name: 'Fibonacci',      dates: '1170 – 1250',         topic: 'Fractions & Suites',             color: '#059669', anecdote: 'Il popularise les chiffres indo-arabes et la barre de fraction horizontale en Europe dans son Liber Abaci (1202).' },
      { id: 'pythagore',    beltId: 'pythagore',    reqBelts: 5, rarity: 'Argent',     emoji: '📐', name: 'Pythagore',      dates: '570 – 495 av. J.-C.', topic: 'Triangles Rectangles & Racines', color: '#1d4ed8', anecdote: 'Les arpenteurs utilisaient déjà la corde à 12 nœuds (3-4-5) pour tracer un angle droit parfait : 3² + 4² = 5².' },
      { id: 'al-khwarizmi', beltId: 'al-khwarizmi', reqBelts: 6, rarity: 'Or',         emoji: '📜', name: 'Al-Khwarizmi',   dates: '780 – 850',           topic: 'Algèbre & Équations',            color: '#167987', anecdote: 'Son traité « Al-Jabr » a donné le mot « algèbre » et son nom latinisé a donné le mot « algorithme ».' },
      { id: 'archimede',    beltId: 'archimede',    reqBelts: 7, rarity: 'Or',         emoji: '⚖️', name: 'Archimède',      dates: '287 – 212 av. J.-C.', topic: 'Aires, Volumes & Leviers',       color: '#087f8c', anecdote: 'Il démontre que le volume d’un cône ou d’une pyramide vaut exactement le tiers (÷ 3) du cylindre ou du prisme correspondant.' },
      { id: 'hypatie',      beltId: 'hypatie',      reqBelts: 8, rarity: 'Or',         emoji: '🧭', name: 'Hypatie',        dates: '355 – 415',           topic: 'Géométrie & Transmission',       color: '#8752a2', anecdote: 'Première mathématicienne célèbre d’Alexandrie, elle enseigne la géométrie et perfectionne l’astrolabe pour les astronomes.' },
      { id: 'viete',        beltId: 'viete',        reqBelts: 9, rarity: 'Légendaire', emoji: '🔤', name: 'François Viète', dates: '1540 – 1603',         topic: 'Calcul Littéral & Lettres',      color: '#4338ca', anecdote: 'Il a l’idée géniale d’utiliser des lettres pour représenter des inconnues et des paramètres, fondant le calcul littéral moderne.' },
      { id: 'noether',      beltId: 'noether',      reqBelts: 10, rarity: 'Légendaire', emoji: '⚖️', name: 'Emmy Noether',  dates: '1882 – 1935',         topic: 'Algèbre Moderne & Symétries',    color: '#be123c', anecdote: 'Considérée comme l’une des plus grandes algébristes de l’histoire, elle relie symétries géométriques et lois de conservation.' }
    ];

    applySavedStudentTheme();

    const stuBelt = {
      phase: 'list', mode: 'exam', level: (localStorage.getItem('ph_maths4e_stu_belt_lvl_v1') || '4e'), beltId: 'blanche', questions: [], idx: 0, ok: 0,
      combo: 0, maxCombo: 0, comboBonusXp: 0, lastTrainFeedback: null,
      remSec: 180, durationSec: 180, passScore: 8, startTs: 0, elapsedSec: 0,
      timer: null, history: [], code: '', passed: false, earnedBadges: []
    };

    function stopStuBeltTimer() {
      if (stuBelt.timer) { clearInterval(stuBelt.timer); stuBelt.timer = null; }
    }

    function startStudentBelt(beltId, mode = 'exam') {
      const targetLvl = (window.PH_BELT_LEVELS && window.PH_BELT_LEVELS.getLevelForBeltId) ? window.PH_BELT_LEVELS.getLevelForBeltId(beltId) : '4e';
      if (!_isBeltLvlOk(targetLvl)) {
        _accLockedNotice(`Ceintures niveau ${targetLvl.toUpperCase()}`);
        return;
      }
      stopStuBeltTimer();
      stuBelt.level = targetLvl;
      stuBelt.beltId = beltId;
      stuBelt.mode = (mode === 'train') ? 'train' : 'exam';
      stuBelt.questions = (typeof window.genUnifiedBelt10Questions === 'function')
        ? window.genUnifiedBelt10Questions(beltId)
        : Array.from({ length: 10 }, () => genStudentBeltQuestion(beltId));
      const bMeta = _findAnyStuBelt(beltId) || {};
      const durSec = bMeta.durationSec || 180;
      stuBelt.durationSec = durSec;
      stuBelt.passScore = bMeta.passScore || 8;
      stuBelt.idx = 0;
      stuBelt.ok = 0;
      stuBelt.combo = 0;
      stuBelt.maxCombo = 0;
      stuBelt.comboBonusXp = 0;
      stuBelt.lastTrainFeedback = null;
      stuBelt.remSec = durSec;
      stuBelt.startTs = Date.now();
      stuBelt.elapsedSec = 0;
      stuBelt.history = [];
      stuBelt.code = '';
      stuBelt.passed = false;
      stuBelt.earnedBadges = [];
      stuBelt.phase = 'playing';
      syncStudentCalcLock();
      if (stuBelt.mode === 'exam') {
        stuBelt.timer = setInterval(() => {
          const elap = Math.floor((Date.now() - stuBelt.startTs) / 1000);
          stuBelt.remSec = Math.max(0, durSec - elap);
          const clk = document.getElementById('stuBeltClock');
          if (clk) clk.textContent = formatChrono(stuBelt.remSec);
          if (stuBelt.remSec <= 0) finishStudentBelt();
        }, 500);
      }
      renderDefisPanel();
    }

    function nextStuBeltTrainStep() {
      if (stuBelt.phase !== 'playing' || !stuBelt.lastTrainFeedback) return;
      stuBelt.lastTrainFeedback = null;
      stuBelt.idx++;
      if (stuBelt.idx >= stuBelt.questions.length) { finishStudentBelt(); return; }
      renderDefisPanel();
    }

    function submitStuBeltAnswer(skip = false, directChoice = null) {
      if (stuBelt.phase !== 'playing') return;
      if (stuBelt.mode === 'train' && stuBelt.lastTrainFeedback) { nextStuBeltTrainStep(); return; }
      const inp = document.getElementById('stuBeltInput');
      const uVal = skip ? '' : (directChoice !== null ? String(directChoice).trim() : (inp ? inp.value.trim() : ''));
      const cur = stuBelt.questions[stuBelt.idx];
      let isOk = false;
      let missingNote = null;
      if (!skip && uVal) {
        if (typeof window.checkFreeMathAnswer === 'function') {
          const chk = window.checkFreeMathAnswer(uVal, cur.a);
          isOk = !!chk.ok;
          missingNote = chk.missingNote || null;
        }
        if (!isOk) {
          const nu = normMathAnswer(uVal), ne = normMathAnswer(cur.a);
          isOk = !!(nu && ne && (nu === ne || (ne.startsWith('x=') && nu === ne.slice(2))));
        }
      }
      if (isOk) {
        stuBelt.ok++;
        stuBelt.combo++;
        if (stuBelt.combo > stuBelt.maxCombo) stuBelt.maxCombo = stuBelt.combo;
        if (stuBelt.combo === 3) stuBelt.comboBonusXp += 5;
        else if (stuBelt.combo === 5) stuBelt.comboBonusXp += 10;
        else if (stuBelt.combo === 10) stuBelt.comboBonusXp += 20;
      } else {
        stuBelt.combo = 0;
      }
      let diag = null;
      if (!isOk && !skip && uVal && typeof window.diagnoseMathError4e === 'function') {
        try {
          const bTopic = _formatStuBeltLabel(_findAnyStuBelt(stuBelt.beltId));
          diag = window.diagnoseMathError4e(cur.q, uVal, cur.a, bTopic);
        } catch (e) {}
      }
      const entry = { ...cur, userVal: uVal || 'Passée', ok: isOk, missingNote, diag };
      stuBelt.history.push(entry);

      if (stuBelt.mode === 'train') {
        stuBelt.lastTrainFeedback = entry;
        renderDefisPanel();
        return;
      }

      stuBelt.idx++;
      if (stuBelt.idx >= stuBelt.questions.length) { finishStudentBelt(); return; }
      renderDefisPanel();
    }

    function finishStudentBelt() {
      stopStuBeltTimer();
      stuBelt.elapsedSec = Math.max(1, Math.floor((Date.now() - stuBelt.startTs) / 1000));
      while (stuBelt.history.length < stuBelt.questions.length) {
        const q = stuBelt.questions[stuBelt.history.length];
        stuBelt.history.push({ ...q, userVal: 'Temps écoulé', ok: false });
      }
      try {
        const bMetaErr = _findAnyStuBelt(stuBelt.beltId);
        stuBelt.history.filter(h => !h.ok && h.userVal !== 'Temps écoulé').slice(0, 4).forEach((h, k) => {
          addErrorNotebookItem({
            key: `belt_${stuBelt.beltId}_${Date.now()}_${k}`,
            source: _formatStuBeltLabel(bMetaErr),
            title: stripHtmlToPlain(h.q).slice(0, 65),
            question: h.q,
            answer: h.a,
            detail: h.explain || ''
          });
        });
      } catch (e) {}
      const totQ = stuBelt.questions.length || 10;
      const passS = stuBelt.passScore || 8;
      stuBelt.phase = 'summary';
      const pct = Math.round((stuBelt.ok / totQ) * 100);
      const g = loadBeltGamif();
      if (stuBelt.maxCombo > (g.bestCombo || 0)) g.bestCombo = stuBelt.maxCombo;

      if (stuBelt.mode === 'train') {
        stuBelt.passed = false;
        stuBelt.code = '';
        stuBelt.earnedBadges = [];
        saveLocalExStats(BELTS_STAT_ID, stuBelt.ok * 2, pct);
        saveBeltGamif(g);
        getStudentQuestsList(g);
        syncStudentCalcLock();
        renderPassportBar();
        renderDefisPanel();
        return;
      }

      stuBelt.passed = stuBelt.ok >= passS;
      stuBelt.code = buildAutoValidationCode(stuBelt.ok, totQ, 'CEI');

      const att = g.attempts[stuBelt.beltId] || { count: 0, lastFailScore: null };
      att.count++;
      const earned = [];

      if (stuBelt.passed) {
        if (stuBelt.ok === totQ) earned.push('sniper');
        if (g.tipsRead[stuBelt.beltId]) earned.push('stratege');
        if (att.lastFailScore !== null && stuBelt.ok >= att.lastFailScore + 3) earned.push('phenix');
        if (stuBelt.elapsedSec <= Math.floor((stuBelt.durationSec || 180) / 2)) earned.push('eclair');
        if (!stuBelt.history.some(h => !!h.missingNote)) earned.push('rigoureux');
        if (att.count === 1) earned.push('first_try');

        earned.forEach(bid => { g.badges[bid] = (g.badges[bid] || 0) + 1; });
        const m = loadStudentBelts();
        const prevBadges = (m[stuBelt.beltId] && Array.isArray(m[stuBelt.beltId].badges)) ? m[stuBelt.beltId].badges : [];
        m[stuBelt.beltId] = {
          score: Math.max(stuBelt.ok, (m[stuBelt.beltId] && m[stuBelt.beltId].score) || 0),
          date: getLocalDateKey(0),
          badges: Array.from(new Set([...prevBadges, ...earned]))
        };
        saveStudentBelts(m);
        saveLocalExStats(BELTS_STAT_ID, 40 + stuBelt.comboBonusXp + earned.length * 10, pct);
      } else {
        att.lastFailScore = stuBelt.ok;
        saveLocalExStats(BELTS_STAT_ID, stuBelt.ok * 2 + stuBelt.comboBonusXp, pct);
      }

      g.attempts[stuBelt.beltId] = att;
      stuBelt.earnedBadges = earned;
      saveBeltGamif(g);
      getStudentQuestsList(g);
      try {
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('CEINTURE', stuBelt.beltId, stuBelt.ok, totQ, pct, earned);
        }
      } catch (e) {}
      syncStudentCalcLock();
      renderPassportBar();
      renderDefisPanel();
    }

    function copyStuBeltCode() {
      if (!stuBelt.code) return;
      const bObj = _findAnyStuBelt(stuBelt.beltId);
      const exploits = (stuBelt.earnedBadges || []).map(id => {
        const d = BELT_BADGES_DEF.find(x => x.id === id);
        return d ? `${d.emoji} ${d.name}` : '';
      }).filter(Boolean);
      const expStr = exploits.length ? ` — Exploits : ${exploits.join(', ')}` : '';
      const txt = `🥋 ${bObj.isDan ? bObj.name : 'Ceinture ' + bObj.name} (${stuBelt.passed ? 'VALIDÉE' : 'Essai'}) : ${stuBelt.ok}/${stuBelt.questions.length || 10}${expStr} — Code : ${stuBelt.code}`;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
      const b = document.getElementById('btnCopyBeltCode');
      if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
    }

    /* ==================== PACK RÉVISION CONTRÔLE & TROUVE L'ERREUR (v129) ==================== */
    const REV_PACK_KEY = 'ph_maths4e_rev_pack_v1';
    const ERR_GAME_STAT_ID = 'ex_trouve_erreur';

    function loadActiveRevisionPack() {
      try {
        const raw = localStorage.getItem(REV_PACK_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && Array.isArray(p.ids) && p.ids.length) return p;
        }
      } catch (e) {}
      return null;
    }

    function dismissRevisionPack() {
      try { localStorage.removeItem(REV_PACK_KEY); } catch (e) {}
      renderRevisionPackBanner();
    }

    function renderRevisionPackBanner() {
      const box = document.getElementById('revisionPackBanner');
      if (!box) return;
      const pack = loadActiveRevisionPack();
      if (!pack || !pack.ids.length) {
        box.classList.remove('open');
        box.innerHTML = '';
        return;
      }
      const chs = pack.ids.map(id => (CHAPTERS || []).find(c => c.id === id)).filter(Boolean);
      if (!chs.length) { box.classList.remove('open'); return; }
      const bossMap = (loadBossProgress().beaten || {});
      const padMap = loadPadlockProgress();
      let doneSteps = 0, totSteps = chs.length * 2;
      chs.forEach(ch => {
        if (bossMap[ch.id]) doneSteps++;
        if (padMap[ch.id]) doneSteps++;
      });
      const pct = totSteps ? Math.round((doneSteps / totSteps) * 100) : 0;

      box.classList.add('open');
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <div style="font-size:0.78rem; font-weight:900; text-transform:uppercase; color:#4338ca;">📦 Objectif Contrôle — Pack Révision guidé ${pack.date ? `• 📅 ${escapeHtml(pack.date)}` : ''}</div>
            <div style="font-size:1.05rem; font-weight:900; color:#1e1b4b;">${escapeHtml(pack.title || 'Révisions du prochain contrôle')} — Préparation : ${pct} % (${doneSteps}/${totSteps} défis validés)</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="dismissRevisionPack()" title="Retirer ce pack une fois le contrôle passé">✕ Masquer le pack</button>
        </div>
        <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
          <div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#4f46e5,#16a34a); transition:width .3s ease;"></div>
        </div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${chs.map(ch => {
            const ex = getExForChapterId(ch.id);
            const hasBoss = !!bossMap[ch.id];
            const hasPad = !!padMap[ch.id];
            return `
              <div class="rev-pack-row">
                <div style="font-weight:900; font-size:0.9rem; color:#0f172a;">
                  <span style="color:#4f46e5;">${escapeHtml(ch.tag)}</span> — ${escapeHtml(ch.title)}
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="openStudentMethod('${escapeHtml(ch.id)}')">📖 Fiche Méthode</button>
                  <button type="button" class="btn ${hasPad ? 'btn-success' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="defisSubTab='padlock'; switchStudentTab('defis'); launchStudentPadlock('${escapeHtml(ch.id)}');">${hasPad ? '✅ 🔓 Cadenas' : '🔐 Cadenas'}</button>
                  <button type="button" class="btn ${hasBoss ? 'btn-success' : 'btn-primary'}" style="padding:5px 10px; font-size:0.78rem; ${hasBoss ? '' : 'background:#d97706;'}" onclick="launchChapterBoss('${escapeHtml(ch.id)}')">${hasBoss ? '✅ 👑 Boss' : '👑 Boss'}</button>
                  ${ex ? `<a class="btn btn-indigo" style="padding:5px 10px; font-size:0.78rem; text-decoration:none;" href="${escapeHtml(buildStudentExUrl(ex.file))}">🎮 Exerciseur</a>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>`;
    }

    /* ---------- 🕵️ TROUVE L'ERREUR INTERACTIF (153 COPIES CLIQUABLES — v209) ---------- */
    const stuErrGame = {
      chFilter: 'all', cur: null, revealed: false,
      solved: 0, tries: 0, code: '',
      lines: [], wrongIdx: -1, clickedIdx: -1,
      quizChoices: [], pickedTitle: '', autoOutcome: null, scoredCur: false
    };

    function parseStuErrLines(copieHtml) {
      try {
        const tmp = document.createElement('div');
        tmp.innerHTML = String(copieHtml || '');
        const divs = Array.from(tmp.children).filter(el => el.tagName === 'DIV');
        if (divs.length >= 2) {
          const wIdx = divs.findIndex(d => d.classList.contains('err-line') || !!d.querySelector('.err-line'));
          if (wIdx !== -1) {
            return { lines: divs.map(d => d.innerHTML), wrongIdx: wIdx };
          }
        }
      } catch (e) {}
      return { lines: [], wrongIdx: -1 };
    }

    function nextStuErrCopy(chId) {
      if (chId !== undefined) stuErrGame.chFilter = chId;
      if ((typeof ERROR_BANK === 'undefined' || !ERROR_BANK.length) && window.PH_LAZY && window.PH_LAZY.ensureErrorBank) {
        window.PH_LAZY.ensureErrorBank().then(() => nextStuErrCopy(chId));
        return;
      }
      const bank = ((typeof ERROR_BANK !== 'undefined' && Array.isArray(ERROR_BANK)) ? ERROR_BANK : []).filter(e => _accChOk(e.chapterId));
      if (stuErrGame.chFilter !== 'all' && !_accChOk(stuErrGame.chFilter)) stuErrGame.chFilter = 'all';
      const pool = stuErrGame.chFilter === 'all' ? bank : bank.filter(e => e.chapterId === stuErrGame.chFilter);
      if (!pool.length) { stuErrGame.cur = null; return; }
      const tpl = pool[Math.floor(Math.random() * pool.length)];
      const inst = tpl.generate();
      stuErrGame.cur = { ...inst, chapterLabel: tpl.chapterLabel, title: tpl.title, chapterId: tpl.chapterId };
      const parsed = parseStuErrLines(inst.copieHtml);
      stuErrGame.lines = parsed.lines;
      stuErrGame.wrongIdx = parsed.wrongIdx;
      stuErrGame.clickedIdx = -1;
      stuErrGame.pickedTitle = '';
      stuErrGame.autoOutcome = null;
      stuErrGame.scoredCur = false;
      // Si la copie n'a qu'1 seule ligne, propose 3 diagnostics à choisir activement
      if (!parsed.lines.length) {
        const others = shuffle(bank.filter(x => x.title !== tpl.title)).slice(0, 2).map(x => x.title);
        stuErrGame.quizChoices = shuffle([tpl.title, ...others]);
      } else {
        stuErrGame.quizChoices = [];
      }
      stuErrGame.revealed = false;
      renderDefisPanel();
    }

    function _creditStuErrWin(isWin) {
      if (stuErrGame.scoredCur) return;
      stuErrGame.scoredCur = true;
      stuErrGame.tries++;
      if (isWin) {
        stuErrGame.solved++;
        try { const _g = loadBeltGamif(); _g.errSolved = (_g.errSolved || 0) + 1; saveBeltGamif(_g); getStudentQuestsList(_g); } catch (e) {}
        saveLocalExStats(ERR_GAME_STAT_ID, 15, Math.round((stuErrGame.solved / stuErrGame.tries) * 100));
        stuErrGame.code = buildAutoValidationCode(stuErrGame.solved, stuErrGame.tries, 'ERR');
        renderPassportBar();
      }
    }

    function pickStuErrLine(idx) {
      if (stuErrGame.revealed || !stuErrGame.lines.length) return;
      stuErrGame.clickedIdx = idx;
      const isRight = (idx === stuErrGame.wrongIdx);
      stuErrGame.autoOutcome = isRight ? 'ok' : 'err';
      stuErrGame.revealed = true;
      _creditStuErrWin(isRight);
      renderDefisPanel();
    }

    function pickStuErrDiagnostic(titleStr) {
      if (stuErrGame.revealed || !stuErrGame.cur) return;
      stuErrGame.pickedTitle = titleStr;
      const isRight = (titleStr === stuErrGame.cur.title);
      stuErrGame.autoOutcome = isRight ? 'ok' : 'err';
      stuErrGame.revealed = true;
      _creditStuErrWin(isRight);
      renderDefisPanel();
    }

    function recordStuErrChoice(found) {
      _creditStuErrWin(!!found);
      nextStuErrCopy();
    }

    function copyStuErrCode() {
      if (!stuErrGame.code) return;
      const pct = stuErrGame.tries ? Math.round((stuErrGame.solved / stuErrGame.tries) * 100) : 0;
      const txt = `🕵️ Trouve l'erreur 4e : ${stuErrGame.solved}/${stuErrGame.tries} (${pct} %) — Code : ${stuErrGame.code}`;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
      const b = document.getElementById('btnCopyErrCode');
      if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
    }

    /* ==================== NOUVEAUX ATELIERS PORTAIL ÉLÈVES (v126) ==================== */
    const ERROR_NB_KEY = 'ph_maths4e_error_notebook_v1';
    const DAILY_CH_KEY = 'ph_maths4e_daily_done_v1';
    const DAILY_STAT_ID = 'ex_defi_jour';
    const CADENAS_STAT_ID = 'ex_cadenas_escape';
    const CALC_STAT_ID = 'ex_defi_calculatrice';

    /* ---------- A. CARNET D'ERREURS (2 RÉUSSITES DE SUITE POUR NETTOYER) ---------- */
    function loadErrorNotebook() {
      try {
        const raw = localStorage.getItem(ERROR_NB_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) return arr;
        }
      } catch (e) {}
      return [];
    }

    function saveErrorNotebook(arr) {
      try { localStorage.setItem(ERROR_NB_KEY, JSON.stringify((arr || []).slice(0, 12))); } catch (e) {}
    }

    function addErrorNotebookItem(entry) {
      if (!entry || !entry.question) return;
      const list = loadErrorNotebook();
      const idx = list.findIndex(x => x.key === entry.key);
      const item = {
        key: entry.key || `err_${Date.now()}`,
        source: entry.source || 'Entraînement',
        title: entry.title || 'Notion à revoir',
        autoNum: entry.autoNum || null,
        question: entry.question,
        answer: entry.answer,
        detail: entry.detail || '',
        streakOk: 0,
        savedAt: getLocalDateKey(0)
      };
      if (idx !== -1) list[idx] = item;
      else list.unshift(item);
      saveErrorNotebook(list);
    }

    const errCleanState = { activeIdx: 0, revealed: false, draft: '', freshQ: null };

    function prepareErrCleanItem() {
      const list = loadErrorNotebook();
      if (!list.length) { errCleanState.freshQ = null; return; }
      if (errCleanState.activeIdx >= list.length) errCleanState.activeIdx = 0;
      const cur = list[errCleanState.activeIdx];
      // Si c'est un automatisme officiel, on régénère un exemple neuf du même type !
      if (cur.autoNum && typeof AUTOMATISMES_BANK !== 'undefined') {
        const it = AUTOMATISMES_BANK.find(x => Number(x.n) === Number(cur.autoNum));
        if (it && typeof it.gen === 'function') {
          const g = it.gen();
          errCleanState.freshQ = { question: g.question, answer: g.answer, detail: g.detail || '' };
          errCleanState.revealed = false;
          errCleanState.draft = '';
          return;
        }
      }
      errCleanState.freshQ = { question: cur.question, answer: cur.answer, detail: cur.detail || '' };
      errCleanState.revealed = false;
      errCleanState.draft = '';
    }

    function answerErrorNotebook(isOk) {
      const list = loadErrorNotebook();
      if (!list.length) return;
      const idx = Math.min(errCleanState.activeIdx, list.length - 1);
      const item = list[idx];
      if (isOk) {
        item.streakOk = (Number(item.streakOk) || 0) + 1;
        if (item.streakOk >= 2) {
          list.splice(idx, 1);
          saveLocalExStats(AUTO_STAT_ID, 15, 100);
          try {
            const g = loadBeltGamif();
            g.repairedCount = (g.repairedCount || 0) + 1;
            if (g.repairedCount % 3 === 0) {
              g.badges.mecanicien = (g.badges.mecanicien || 0) + 1;
              saveLocalExStats(BELTS_STAT_ID, 30, 100);
            }
            saveBeltGamif(g);
            renderPassportBar();
          } catch (e) {}
        } else {
          errCleanState.activeIdx = (idx + 1) % list.length;
        }
      } else {
        item.streakOk = 0;
        errCleanState.activeIdx = (idx + 1) % list.length;
      }
      saveErrorNotebook(list);
      prepareErrCleanItem();
      renderPassportBar();
      renderDefisPanel();
    }

    /* ---------- B. DÉFI DU JOUR COMMUN (MÊME PRNG PAR DATE QUE LE TBI ENSEIGNANT) ---------- */
    function generateStudentDailyChallenge(dateStr) {
      let h = 2166136261;
      for (let i = 0; i < dateStr.length; i++) {
        h ^= dateStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      let s = h >>> 0;
      const seededRand = () => {
        s += 0x6D2B79F5;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      const _rawDailyBank = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK : [];
      const _unlkDaily = _rawDailyBank.filter(it => _accAutoOk(it));
      const bank = _unlkDaily.length ? _unlkDaily : _rawDailyBank;
      if (!bank.length) return [];
      const origRand = Math.random;
      Math.random = seededRand;
      const res = [];
      try {
        const used = new Set();
        let tries = 0;
        while (res.length < 3 && tries < 60) {
          tries++;
          const idx = Math.floor(Math.random() * bank.length);
          if (used.has(idx)) continue;
          used.add(idx);
          const it = bank[idx];
          const q = it.gen();
          res.push({ n: it.n, period: it.period, title: it.title, question: q.question, answer: q.answer, detail: q.detail || '' });
        }
      } finally {
        Math.random = origRand;
      }
      return res;
    }

    const dailyState = { dateStr: '', items: [], idx: 0, revealed: false, draft: '', autoMatched: false, evalRes: null, hintLvl: 0, okCount: 0, done: false, code: '' };

    function openStudentDailyChallenge() {
      const today = getLocalDateKey(0);
      if (dailyState.dateStr !== today || !dailyState.items.length) {
        dailyState.dateStr = today;
        dailyState.items = generateStudentDailyChallenge(today);
        dailyState.idx = 0;
        dailyState.revealed = false;
        dailyState.draft = '';
        dailyState.okCount = 0;
        dailyState.done = false;
        dailyState.code = '';
        try {
          const saved = JSON.parse(localStorage.getItem(DAILY_CH_KEY) || '{}');
          if (saved && saved.date === today) {
            dailyState.done = true;
            dailyState.okCount = Number(saved.ok) || 0;
            dailyState.code = String(saved.code || '');
          }
        } catch (e) {}
      }
      defisSubTab = 'daily';
      if (currentTab !== 'defis') switchStudentTab('defis');
      else renderDefisPanel();
    }

    function revealDailyAnswer(isIdk = false) {
      const inp = document.getElementById('dailyDraftInput');
      dailyState.draft = isIdk ? '' : (inp ? inp.value.trim() : '');
      const q = dailyState.items[dailyState.idx];
      if (typeof window.evaluateStudentTypedAnswer === 'function') {
        dailyState.evalRes = window.evaluateStudentTypedAnswer(dailyState.draft, q.answer, q, q.title);
        dailyState.autoMatched = !!(dailyState.evalRes && dailyState.evalRes.ok);
      } else {
        const nu = normMathAnswer(dailyState.draft), ne = normMathAnswer(stripHtmlToPlain(q.answer));
        dailyState.autoMatched = !!(nu && ne && (nu === ne || (ne.startsWith('x=') && nu === ne.slice(2))));
        dailyState.evalRes = null;
      }
      dailyState.revealed = true;
      renderDefisPanel();
    }

    function recordDailyAnswer(isOk) {
      const q = dailyState.items[dailyState.idx];
      if (isOk) dailyState.okCount++;
      else if (q) addErrorNotebookItem({ key: `auto_${q.n}`, source: 'Défi du jour', title: q.title, autoNum: q.n, question: q.question, answer: q.answer, detail: q.detail || '' });
      if (q) updateLeitnerItem(q.n, !!isOk);
      dailyState.revealed = false;
      dailyState.draft = '';
      dailyState.evalRes = null;
      dailyState.hintLvl = 0;
      dailyState.idx++;
      if (dailyState.idx >= dailyState.items.length) {
        dailyState.done = true;
        const pct = Math.round((dailyState.okCount / dailyState.items.length) * 100);
        dailyState.code = buildAutoValidationCode(dailyState.okCount, dailyState.items.length, 'DLY');
        try { localStorage.setItem(DAILY_CH_KEY, JSON.stringify({ date: dailyState.dateStr, ok: dailyState.okCount, code: dailyState.code })); } catch (e) {}
        recordDailyStreakCompletion(dailyState.dateStr);
        saveLocalExStats(DAILY_STAT_ID, 30, pct);
        try {
          if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
            window.PH_CLOUD.logActivity('DEFI_JOUR', dailyState.dateStr, dailyState.okCount, dailyState.items.length, pct, []);
          }
        } catch (e) {}
        renderPassportBar();
        renderRitualHeroBar();
      }
      renderDefisPanel();
    }

    function copyDailyCode() {
      if (!dailyState.code) return;
      const txt = `📅 Défi du jour (${dailyState.dateStr}) : ${dailyState.okCount}/3 — Code : ${dailyState.code}`;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
      const b = document.getElementById('btnCopyDailyCode');
      if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
    }

    /* ---------- C. CADENAS À 4 CHIFFRES (19 CHAPITRES SUR-MESURE + SUIVI LOCAL — v128) ---------- */
    const PADLOCK_STORAGE_KEY = 'ph_maths4e_padlock_v1';
    const CAN_STAT_ID = 'ex_course_nombres';
    const CEB_STAT_ID = 'ex_compte_est_bon';

    function loadPadlockProgress() {
      try {
        const raw = localStorage.getItem(PADLOCK_STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && typeof p === 'object') return p;
        }
      } catch (e) {}
      return {};
    }
    function savePadlockProgress(map) {
      try { localStorage.setItem(PADLOCK_STORAGE_KEY, JSON.stringify(map || {})); } catch (e) {}
    }

    const stuPadlock = { chId: '', chTitle: '', clues: [], code: '', digits: [0, 0, 0, 0], triesLeft: 3, status: 'pick', msg: '', valCode: '' };

    function buildStudentPadlockClues(chId) {
      const mk = (digit, q, hint) => ({ digit: ((Number(digit) % 10) + 10) % 10, q, hint });
      const r = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
      const d1 = r(2, 8), d2 = r(2, 8), d3 = r(2, 8), d4 = r(2, 8);
      if (chId === 'produit-en-croix') return [
        mk(d1, `<strong>10 %</strong> de <strong>${d1 * 10}</strong> = ?`, 'Divise par 10.'),
        mk(d2, `<strong>25 %</strong> de <strong>${d2 * 4}</strong> = ?`, 'Divise par 4.'),
        mk(d3, `<strong>3 cahiers</strong> coûtent <strong>${d3 * 3} €</strong>. Prix d'1 cahier ?`, 'Divise par 3.'),
        mk(d4, `Partage de <strong>${d4 * 5} €</strong> dans le ratio <strong>1 : 4</strong> → petite part ?`, '5 parts égales.')
      ];
      if (chId === 'pythagore') return [
        mk(5, `Hypoténuse d'un triangle rectangle de côtés <strong>3 cm</strong> et <strong>4 cm</strong>`, '3² + 4² = 25.'),
        mk(8, `Hypoténuse <strong>10 cm</strong>, un côté <strong>6 cm</strong> → Autre côté ?`, '10² − 6² = 64.'),
        mk(7, `Calcule <strong>√49</strong>`, '7 × 7 = 49.'),
        mk(3, `Entier juste avant <strong>√14</strong>`, '3² = 9 < 14 < 16 = 4².')
      ];
      if (chId === 'nombres-relatifs') return [
        mk(d1, `Calcule : <strong>−5 + ${d1 + 5}</strong>`, 'Signes contraires : on soustrait.'),
        mk(d2, `Calcule : <strong>${d2 - 4} − (−4)</strong>`, 'Soustraire (−4) = ajouter +4.'),
        mk(d3, `Calcule : <strong>−${d3 * 2} ÷ (−2)</strong>`, 'Mêmes signes → positif.'),
        mk(9, `Calcule : <strong>(−3)²</strong>`, '(−3) × (−3) = +9.')
      ];
      if (chId === 'fractions') return [
        mk(d1, `Numérateur de <strong>1/9 + ${d1 - 1}/9</strong>`, 'Même dénominateur : additionne les numérateurs.'),
        mk(d2, `Les <strong>1/3</strong> de <strong>${d2 * 3}</strong> = ?`, 'Divise par 3.'),
        mk(d3, `Forme entière de <strong>${d3 * 4}/4</strong>`, 'Simplifie par 4.'),
        mk(d4, `Calcule <strong>(${d4}/5) × 5</strong>`, 'Simplifie par 5.')
      ];
      if (chId === 'calcul-litteral-equations') return [
        mk(d1, `Résous : <strong>4x = ${4 * d1}</strong>`, 'Divise par 4.'),
        mk(d2, `Résous : <strong>x + 6 = ${d2 + 6}</strong>`, 'Soustrais 6.'),
        mk(d3, `Résous : <strong>2x + 3 = ${2 * d3 + 3}</strong>`, 'Enlève 3 puis divise par 2.'),
        mk(d4, `Coefficient de x dans <strong>${d4 - 2}x + 2x</strong>`, 'Additionne les coefficients.')
      ];
      if (chId === 'puissances') return [
        mk(d1, `Exposant de 10 dans <strong>10² × 10<sup>${d1 - 2}</sup></strong>`, 'Additionne les exposants.'),
        mk(d2, `Exposant de 10 dans <strong>10<sup>${d2 + 2}</sup> ÷ 10²</strong>`, 'Soustrais les exposants.'),
        mk(6, `Exposant de 10 du préfixe <strong>Méga (M)</strong>`, '1 Mo = 10⁶ octets.'),
        mk(d4, `Chiffre avant la virgule en écriture scientifique de <strong>${d4} 200</strong>`, '1 chiffre non nul avant la virgule.')
      ];
      if (chId === 'thales') return [
        mk(d1, `(MN) // (BC) : AM = 2, AB = 6, BC = ${d1 * 3} → <strong>MN = ?</strong>`, 'Divise BC par 3.'),
        mk(d2, `(MN) // (BC) : AM = 4, AB = 8, BC = ${d2 * 2} → <strong>MN = ?</strong>`, 'Moitié de BC.'),
        mk(3, `AM = 3, AB = 9 : grand triangle = <strong>? fois</strong> le petit`, '9 ÷ 3.'),
        mk(d4, `AM/AB = 1/2 et BC = ${d4 * 2} cm → <strong>MN = ?</strong>`, 'MN = BC ÷ 2.')
      ];
      if (chId === 'statistiques') return [
        mk(d1, `Moyenne de <strong>${d1 - 2} ; ${d1} ; ${d1 + 2}</strong>`, 'Somme ÷ 3.'),
        mk(d2, `Étendue de <strong>4 ; 9 ; ${d2 + 4}</strong>`, 'Max − Min.'),
        mk(d3, `Médiane de <strong>${d3 + 5} ; 1 ; ${d3}</strong>`, 'Trie d’abord la série !'),
        mk(5, `Effectif de la série : <strong>7 ; 9 ; 11 ; 13 ; 16</strong>`, 'Compte les valeurs.')
      ];
      if (chId === 'probabilites') return [
        mk(d1, `Urne de 10 billes dont <strong>${10 - d1}</strong> bleues → combien de rouges ?`, '10 − bleues.'),
        mk(6, `Nombre d'issues d'un <strong>dé équilibré à 6 faces</strong>`, 'Faces 1 à 6.'),
        mk(3, `Nombre de faces <strong>paires</strong> sur un dé à 6 faces`, '2, 4, 6.'),
        mk(4, `Nombre de <strong>voyelles</strong> dans le mot <strong>REUNION</strong>`, 'E, U, I, O.')
      ];
      if (chId === 'espace-volumes') return [
        mk(d1, `Pyramide : Aire = <strong>${d1} cm²</strong>, h = <strong>3 cm</strong> → Volume ?`, '(Aire × 3) ÷ 3.'),
        mk(d2, `Combien de <strong>litres</strong> dans <strong>${d2} dm³</strong> ?`, '1 dm³ = 1 L.'),
        mk(8, `Solide agrandi par <strong>k = 2</strong> → volume multiplié par ?`, '2³ = 8.'),
        mk(5, `Nombre de faces d'une pyramide à <strong>base carrée</strong>`, '1 base + 4 faces.')
      ];
      if (chId === 'cosinus') return [
        mk(d1, `Hyp = <strong>${d1 * 2} cm</strong> et cos(60°) = 0,5 → <strong>Adjacent = ?</strong>`, 'Moitié de l’hypoténuse.'),
        mk(6, `Chiffre des dizaines de l'angle vérifiant <strong>cos(angle) = 0,5</strong>`, '60° → 6.'),
        mk(d3, `Triangle rectangle en A, B̂ = <strong>${90 - d3 * 10}°</strong> → dizaines de <strong>Ĉ</strong> ?`, '90° − B̂.'),
        mk(1, `Un cosinus d'angle aigu est toujours inférieur à <strong>?</strong>`, '0 < cos < 1.')
      ];
      if (chId === 'transformations') return [
        mk(d1, `Point A(${d1 - 2} ; 3) translaté de <strong>+2 à droite</strong> → abscisse ?`, 'Ajoute 2.'),
        mk(6, `Chiffre des dizaines de l'angle d'une rosace à <strong>6 pétales</strong>`, '360 ÷ 6 = 60° → 6.'),
        mk(9, `Chiffre des dizaines d'un <strong>quart de tour</strong>`, '90° → 9.'),
        mk(d4, `Segment de <strong>${d4} cm</strong> après rotation → nouvelle longueur ?`, 'Conservation des longueurs.')
      ];
      if (chId === 'grandeurs-composees') return [
        mk(d1, `À <strong>60 km/h</strong>, combien d'heures pour <strong>${d1 * 60} km</strong> ?`, 't = d ÷ v.'),
        mk(5, `Chiffre des dixièmes de <strong>30 min</strong> en heures décimales`, '0,5 h → 5.'),
        mk(3, `10 m/s = 36 km/h → chiffre des dizaines ?`, '36 → 3.'),
        mk(d4, `À <strong>${d4} km/h</strong> pendant 1 h → distance ?`, 'd = v × t.')
      ];
      if (chId === 'arithmetique') return [
        mk(2, `Seul <strong>nombre premier pair</strong> ?`, 'Il est unique !'),
        mk(3, `Reste de la division euclidienne de <strong>38</strong> par <strong>5</strong>`, '38 = 5 × 7 + 3.'),
        mk(6, `PGCD de <strong>12</strong> et <strong>18</strong>`, 'Plus grand diviseur commun.'),
        mk(4, `Nombre de diviseurs de <strong>10</strong>`, '1, 2, 5, 10.')
      ];
      if (chId === 'triangles-egaux') return [
        mk(3, `Nombre de <strong>cas d'égalité</strong> de triangles (CCC, CAC, ACA)`, '3 cas.'),
        mk(d2, `ABC et DEF sont égaux, AB = <strong>${d2} cm</strong> → côté homologue DE ?`, 'Mêmes longueurs.'),
        mk(6, `Chiffre des dizaines d'un angle d'un <strong>triangle équilatéral</strong>`, '60° → 6.'),
        mk(d4, `Périmètre de ABC = <strong>${d4} cm</strong> → périmètre de DEF ?`, 'Même périmètre.')
      ];
      if (chId === 'notion-fonction') return [
        mk(5, `Soit f(x) = x + 3 → <strong>f(2)</strong> = ?`, '2 + 3.'),
        mk(d2, `Soit f(x) = 2x → antécédent de <strong>${d2 * 2}</strong> ?`, 'Divise par 2.'),
        mk(d3, `Soit f(x) = 4x + ${d3} → <strong>f(0)</strong> = ?`, '4×0 + b.'),
        mk(9, `Soit f(x) = x² → <strong>f(3)</strong> = ?`, '3².')
      ];
      if (chId === 'milieux-cercle-circonscrit') return [
        mk(d1, `I et J milieux de [AB] et [AC], <strong>BC = ${d1 * 2} cm</strong> → <strong>IJ</strong> ?`, 'BC ÷ 2.'),
        mk(d2, `Triangle rectangle, hypoténuse <strong>${d2 * 2} cm</strong> → Rayon circonscrit ?`, 'Hyp ÷ 2.'),
        mk(9, `Dizaines de l'angle droit inscrit dans un demi-cercle`, '90° → 9.'),
        mk(d4, `Périmètre de ABC = <strong>${d4 * 2} cm</strong> → périmètre triangle des milieux ?`, 'Divise par 2.')
      ];
      if (chId === 'pensee-informatique-scratch') return [
        mk(d1, `Scratch : x = 2, ajouter <strong>${d1 - 2}</strong> à x → x = ?`, 'Addition simple.'),
        mk(9, `Dizaines de l'angle pour tracer un <strong>carré</strong> dans Scratch`, '90° → 9.'),
        mk(6, `Dizaines de l'angle pour tracer un <strong>hexagone</strong>`, '60° → 6.'),
        mk(d4, `Répéter <strong>${d4}</strong> fois « ajouter 1 au score » (départ 0)`, `${d4} × 1.`)
      ];
      return [
        mk(d1, `Barre totale = <strong>${d1 * 3} €</strong> en 3 parts égales → <strong>1 part</strong> ?`, 'Divise par 3.'),
        mk(d2, `Total = <strong>${2 * d2 + 4} €</strong>, écart = 4 € → Petite part ?`, '(Total − 4) ÷ 2.'),
        mk(d3, `Les <strong>2/5</strong> valent <strong>${d3 * 2} €</strong> → <strong>1 part</strong> ?`, 'Divise par 2.'),
        mk(d4, `Deux barres égales : <strong>3x + 2 = 2x + ${d4 + 2}</strong> → x = ?`, 'Retire 2x et 2.')
      ];
    }

    function launchStudentPadlock(chId) {
      const ch = (CHAPTERS || []).find(c => c.id === chId);
      if (!ch) return;
      if (!_accChOk(chId)) { _accLockedNotice(ch.title); return; }
      stuPadlock.chId = ch.id;
      stuPadlock.chTitle = ch.title;
      stuPadlock.clues = buildStudentPadlockClues(ch.id);
      stuPadlock.code = stuPadlock.clues.map(c => String(c.digit)).join('');
      stuPadlock.digits = [0, 0, 0, 0];
      stuPadlock.triesLeft = 3;
      stuPadlock.status = 'playing';
      stuPadlock.msg = 'Trouve les 4 chiffres et ouvre le cadenas en 3 essais maximum !';
      stuPadlock.valCode = '';
      defisSubTab = 'padlock';
      renderDefisPanel();
    }

    function spinStuPadlock(idx, delta) {
      if (stuPadlock.status !== 'playing') return;
      stuPadlock.digits[idx] = (stuPadlock.digits[idx] + delta + 10) % 10;
      renderDefisPanel();
    }

    function testStudentPadlock() {
      if (stuPadlock.status !== 'playing') return;
      const entered = stuPadlock.digits.join('');
      if (entered === stuPadlock.code) {
        stuPadlock.status = 'won';
        stuPadlock.valCode = buildAutoValidationCode(4, 4, 'CAD');
        stuPadlock.msg = `🔓 CADENAS OUVERT ! Code exact : ${stuPadlock.code} (+35 XP) !`;
        const pm = loadPadlockProgress();
        pm[stuPadlock.chId] = { date: getLocalDateKey(0), tries: 4 - stuPadlock.triesLeft };
        savePadlockProgress(pm);
        saveLocalExStats(CADENAS_STAT_ID, 35, 100);
        try {
          if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
            window.PH_CLOUD.logActivity('CADENAS', String(stuPadlock.chId || 'cadenas'), 4, 4, 100, []);
          }
        } catch (e) {}
        renderPassportBar();
        renderRevisionPackBanner();
      } else {
        stuPadlock.triesLeft--;
        let good = 0;
        for (let i = 0; i < 4; i++) if (entered[i] === stuPadlock.code[i]) good++;
        if (stuPadlock.triesLeft <= 0) {
          stuPadlock.status = 'lost';
          stuPadlock.msg = `🔒 Cadenas bloqué ! Le code secret était ${stuPadlock.code}.`;
        } else {
          stuPadlock.msg = `❌ Code faux (${good} chiffre${good > 1 ? 's' : ''} bien placé${good > 1 ? 's' : ''}). Encore ${stuPadlock.triesLeft} essai${stuPadlock.triesLeft > 1 ? 's' : ''} !`;
        }
      }
      renderDefisPanel();
    }

    /* ---------- C2. 🏃‍♂️ COURSE AUX NOMBRES (30 QUESTIONS • 9 MIN • SANS CALCULATRICE — v128) ---------- */
    const stuCan = {
      phase: 'setup', // 'setup' | 'playing' | 'summary'
      questions: [],
      idx: 0,
      okCount: 0,
      remSec: 540,
      startTime: 0,
      elapsedSec: 0,
      timerHandle: null,
      history: [],
      valCode: '',
      timedOut: false
    };

    function stopStuCanTimer() {
      if (stuCan.timerHandle) { clearInterval(stuCan.timerHandle); stuCan.timerHandle = null; }
    }

    function openStudentCourseNombres() {
      defisSubTab = 'can';
      if (currentTab !== 'defis') switchStudentTab('defis');
      else renderDefisPanel();
    }

    function startStudentCourseNombres() {
      stopStuCanTimer();
      const bank = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK : [];
      if (!bank.length) return;
      let pool = shuffle([...bank]);
      const qs = [];
      while (qs.length < 30) {
        if (!pool.length) pool = shuffle([...bank]);
        const it = pool.pop();
        const g = it.gen();
        qs.push({ n: it.n, title: it.title, question: g.question, answer: g.answer, detail: g.detail || '' });
      }
      stuCan.phase = 'playing';
      stuCan.questions = qs;
      stuCan.idx = 0;
      stuCan.okCount = 0;
      stuCan.remSec = 540;
      stuCan.startTime = Date.now();
      stuCan.elapsedSec = 0;
      stuCan.history = [];
      stuCan.valCode = '';
      stuCan.timedOut = false;
      syncStudentCalcLock();
      stuCan.timerHandle = setInterval(() => {
        stuCan.elapsedSec = Math.floor((Date.now() - stuCan.startTime) / 1000);
        stuCan.remSec = Math.max(0, 540 - stuCan.elapsedSec);
        const el = document.getElementById('stuCanClock');
        if (el) {
          el.textContent = formatChrono(stuCan.remSec);
          el.style.color = stuCan.remSec <= 60 ? '#dc2626' : '';
        }
        if (stuCan.remSec <= 0) finishStudentCourseNombres(true);
      }, 500);
      renderDefisPanel();
    }

    function submitStuCanAnswer(skip = false) {
      if (stuCan.phase !== 'playing') return;
      const inp = document.getElementById('stuCanInput');
      const userVal = skip ? '' : (inp ? inp.value.trim() : '');
      const q = stuCan.questions[stuCan.idx];
      const nu = normMathAnswer(userVal);
      const ne = normMathAnswer(stripHtmlToPlain(q.answer));
      const isOk = !!(nu && ne && (nu === ne || (ne.startsWith('x=') && nu === ne.slice(2))));
      if (isOk) stuCan.okCount++;
      else addErrorNotebookItem({ key: `auto_${q.n}`, source: 'Course aux Nombres', title: q.title, autoNum: q.n, question: q.question, answer: q.answer, detail: q.detail || '' });
      stuCan.history.push({ ...q, userVal: userVal || 'Passée', ok: isOk });
      stuCan.idx++;
      if (stuCan.idx >= stuCan.questions.length) {
        finishStudentCourseNombres(false);
        return;
      }
      renderDefisPanel();
    }

    function finishStudentCourseNombres(timedOut = false) {
      stopStuCanTimer();
      stuCan.timedOut = timedOut;
      stuCan.elapsedSec = Math.max(1, Math.floor((Date.now() - stuCan.startTime) / 1000));
      while (stuCan.history.length < stuCan.questions.length) {
        const q = stuCan.questions[stuCan.history.length];
        stuCan.history.push({ ...q, userVal: 'Temps écoulé', ok: false });
      }
      stuCan.phase = 'summary';
      const pct = Math.round((stuCan.okCount / 30) * 100);
      stuCan.valCode = buildAutoValidationCode(stuCan.okCount, 30, 'CAN');
      saveLocalExStats(CAN_STAT_ID, stuCan.okCount * 5 + 20, pct);
      try {
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('CAN', 'course_nombres', stuCan.okCount, 30, pct, []);
        }
      } catch (e) {}
      syncStudentCalcLock();
      renderPassportBar();
      renderDefisPanel();
    }

    function copyStuCanCode() {
      if (!stuCan.valCode) return;
      const pct = Math.round((stuCan.okCount / 30) * 100);
      const txt = `🏃‍♂️ Course aux Nombres 4e : ${stuCan.okCount}/30 (${pct} %) en ${formatChrono(stuCan.elapsedSec)} — Code : ${stuCan.valCode}`;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
      const b = document.getElementById('btnCopyCanCode');
      if (b) { b.textContent = '✓ Copié pour Pronote !'; b.className = 'btn btn-success'; setTimeout(() => { b.textContent = '📋 Copier mon bilan (Pronote)'; b.className = 'btn btn-primary'; }, 1800); }
    }

    /* ---------- C3. 🔢 LE COMPTE EST BON SUR TABLETTE (CLASSIQUE & RELATIFS — v128) ---------- */
    const stuCeb = { mode: 'classic', target: 0, init: [], plates: [], steps: [], selA: null, selOp: null, msg: '', sol: '', showSol: false, won: false };

    function solveStuCeb(platesArr, target, allowNeg) {
      let bestDiff = Infinity, bestSteps = [], bestVal = null, nodes = 0;
      const fN = (x) => (x < 0 ? `−${Math.abs(x)}` : String(x));
      const f2 = (x) => (x < 0 ? `(−${Math.abs(x)})` : String(x));
      function dfs(items, steps) {
        if (nodes > 12000 || bestDiff === 0) return;
        nodes++;
        for (const it of items) {
          const d = Math.abs(it - target);
          if (d < bestDiff) { bestDiff = d; bestVal = it; bestSteps = steps.slice(); if (d === 0) return; }
        }
        if (items.length <= 1) return;
        for (let i = 0; i < items.length; i++) {
          for (let j = i + 1; j < items.length; j++) {
            const a = items[i], b = items[j];
            const rest = items.filter((_, k) => k !== i && k !== j);
            const cands = [{ v: a + b, t: `${fN(a)} + ${f2(b)} = ${fN(a + b)}` }];
            if (a !== 1 && b !== 1 && a !== 0 && b !== 0 && Math.abs(a * b) <= 9999) cands.push({ v: a * b, t: `${fN(a)} × ${f2(b)} = ${fN(a * b)}` });
            if (allowNeg || a >= b) cands.push({ v: a - b, t: `${fN(a)} − ${f2(b)} = ${fN(a - b)}` });
            if (allowNeg || b > a)  cands.push({ v: b - a, t: `${fN(b)} − ${f2(a)} = ${fN(b - a)}` });
            if (b !== 0 && b !== 1 && b !== -1 && a % b === 0) cands.push({ v: a / b, t: `${fN(a)} ÷ ${f2(b)} = ${fN(a / b)}` });
            if (a !== 0 && a !== 1 && a !== -1 && b % a === 0) cands.push({ v: b / a, t: `${fN(b)} ÷ ${f2(a)} = ${fN(b / a)}` });
            for (const c of cands) {
              if (!allowNeg && c.v <= 0) continue;
              if (Math.abs(c.v) > 9999) continue;
              dfs([...rest, c.v], [...steps, c.t]);
              if (bestDiff === 0 || nodes > 12000) return;
            }
          }
        }
      }
      dfs(platesArr, []);
      return { exact: bestDiff === 0, val: bestVal, diff: bestDiff, steps: bestSteps };
    }

    function initStuCeb(mode) {
      if (mode) stuCeb.mode = mode;
      if (stuCeb.mode === 'relatifs') {
        const pool = [-10, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        stuCeb.init = shuffle(pool).slice(0, 6);
        if (!stuCeb.init.some(x => x < 0)) stuCeb.init[0] = -stuCeb.init[0];
        let t = Math.floor(Math.random() * 191) - 95;
        if (Math.abs(t) < 12) t = -38;
        stuCeb.target = t;
      } else {
        const small = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 2, 4, 6, 8];
        const big = [25, 50, 75, 100];
        stuCeb.init = [...shuffle(big).slice(0, 2), ...shuffle(small).slice(0, 4)];
        stuCeb.target = Math.floor(Math.random() * 750) + 120;
      }
      stuCeb.plates = stuCeb.init.map(v => ({ val: v, used: false }));
      stuCeb.steps = [];
      stuCeb.selA = null;
      stuCeb.selOp = null;
      stuCeb.sol = '';
      stuCeb.showSol = false;
      stuCeb.won = false;
      stuCeb.msg = 'Clique sur une plaque, choisis une opération (+, −, ×, ÷), puis clique sur une 2e plaque !';
      renderDefisPanel();
    }

    function clickStuCebPlate(idx) {
      const p = stuCeb.plates[idx];
      if (!p || p.used) return;
      if (stuCeb.selA === null || stuCeb.selOp === null) { stuCeb.selA = idx; renderDefisPanel(); return; }
      if (stuCeb.selA === idx) { stuCeb.selA = null; stuCeb.selOp = null; renderDefisPanel(); return; }
      const a = stuCeb.plates[stuCeb.selA].val, b = p.val, op = stuCeb.selOp;
      let res = null;
      if (op === '+') res = a + b;
      else if (op === '−') {
        if (stuCeb.mode === 'classic' && a - b < 0) { stuCeb.msg = '⚠️ Résultat positif requis en mode classique !'; renderDefisPanel(); return; }
        res = a - b;
      } else if (op === '×') res = a * b;
      else if (op === '÷') {
        if (b === 0 || a % b !== 0) { stuCeb.msg = '⚠️ Division non exacte !'; renderDefisPanel(); return; }
        res = a / b;
      }
      stuCeb.plates[stuCeb.selA].used = true;
      stuCeb.plates[idx].used = true;
      stuCeb.plates.push({ val: res, used: false });
      stuCeb.steps.push({ a, op, b, res, idxA: stuCeb.selA, idxB: idx });
      stuCeb.selA = null; stuCeb.selOp = null;
      if (res === stuCeb.target && !stuCeb.won) {
        stuCeb.won = true;
        stuCeb.msg = `🏆 LE COMPTE EST BON ! Cible atteinte exactement (+30 XP) !`;
        saveLocalExStats(CEB_STAT_ID, 30, 100);
        renderPassportBar();
      } else {
        stuCeb.msg = `Écart actuel : ${Math.abs(res - stuCeb.target)}.`;
      }
      renderDefisPanel();
    }

    function undoStuCeb() {
      if (!stuCeb.steps.length) return;
      const last = stuCeb.steps.pop();
      stuCeb.plates.pop();
      stuCeb.plates[last.idxA].used = false;
      stuCeb.plates[last.idxB].used = false;
      stuCeb.selA = null; stuCeb.selOp = null;
      renderDefisPanel();
    }

    function showStuCebSolution() {
      if (!stuCeb.sol) {
        const s = solveStuCeb(stuCeb.init, stuCeb.target, stuCeb.mode === 'relatifs');
        stuCeb.sol = s.steps.length ? `${s.exact ? '✅ Compte exact' : `🎯 Approche (${s.val})`} : ` + s.steps.join(' • ') : 'Déjà sur une plaque !';
      }
      stuCeb.showSol = true;
      renderDefisPanel();
    }

    /* ---------- D. ATELIER DÉFI CALCULATRICE COLLÈGE (CASIO / TI) ---------- */
    const CALC_CHALLENGES = [
      { title: 'Racine carrée (arrondi au dixième)', q: 'Calcule <strong>√52</strong> arrondi au <strong>dixième</strong> (0,1 près).', ans: 7.2, tol: 0.06, casio: 'SHIFT + x² → 52 → EXE → S⇔D', ti: '2nde + x² → 52 → entrer → <>' },
      { title: 'Piège des parenthèses : (−7)²', q: 'Calcule <strong>(−7)²</strong> avec ta calculatrice (attention aux parenthèses !).', ans: 49, tol: 0.01, casio: '( → (-) → 7 → ) → x² → EXE', ti: '( → (-) → 7 → ) → x² → entrer' },
      { title: 'Cosinus en mode DEGRÉS', q: 'Calcule <strong>10 × cos(35°)</strong> arrondi au <strong>dixième</strong> (vérifie le mode DEG/D !).', ans: 8.2, tol: 0.08, casio: '10 → × → cos → 35 → ) → EXE', ti: '10 → × → cos → 35 → ) → entrer' },
      { title: 'Trouver un angle avec arccos', q: 'Calcule l’angle <strong>arccos(4 ÷ 5)</strong> arrondi au <strong>degré près</strong>.', ans: 37, tol: 1.0, casio: 'SHIFT → cos → 4 → ÷ → 5 → ) → EXE', ti: '2nde → cos → 4 → ÷ → 5 → ) → entrer' },
      { title: 'Volume d’un cône avec π', q: 'Calcule <strong>(π × 3² × 5) ÷ 3</strong> arrondi au <strong>dixième</strong>.', ans: 47.1, tol: 0.12, casio: '( → SHIFT+×10ˣ → × → 3 → x² → × → 5 → ) → ÷ → 3 → EXE', ti: '( → π → × → 3 → x² → × → 5 → ) → ÷ → 3 → entrer' },
      { title: 'Notation scientifique (×10ˣ)', q: 'Calcule <strong>(3 × 10⁴) × (2,5 × 10²)</strong> ÷ <strong>10⁵</strong>.', ans: 75, tol: 0.05, casio: 'Utilise la touche ×10ˣ (en bas)', ti: 'Utilise la touche ×10ⁿ' },
      { title: 'Hypoténuse de Pythagore', q: 'Calcule <strong>√(7² + 9²)</strong> arrondi au <strong>dixième</strong>.', ans: 11.4, tol: 0.08, casio: 'SHIFT+x² → 7 → x² → + → 9 → x² → EXE → S⇔D', ti: '2nde+x² → 7 → x² → + → 9 → x² → entrer → <>' },
      { title: 'Puissance d’un négatif impair', q: 'Calcule <strong>(−4)³</strong>.', ans: -64, tol: 0.01, casio: '( → (-) → 4 → ) → x■ → 3 → EXE', ti: '( → (-) → 4 → ) → ^ → 3 → entrer' }
    ];
    const calcDefiState = { idx: 0, feedback: '', solvedCount: 0 };

    function checkCalcChallenge() {
      const inp = document.getElementById('calcDefiInput');
      if (!inp) return;
      const raw = inp.value.trim().replace(',', '.').replace('−', '-');
      const val = parseFloat(raw);
      const cur = CALC_CHALLENGES[calcDefiState.idx % CALC_CHALLENGES.length];
      if (isNaN(val)) return;
      if (Math.abs(val - cur.ans) <= cur.tol) {
        calcDefiState.solvedCount++;
        saveLocalExStats(CALC_STAT_ID, 15, 100);
        renderPassportBar();
        calcDefiState.feedback = `<div style="background:#dcfce7; border:1.5px solid #22c55e; color:#14532d; border-radius:10px; padding:10px 12px; font-weight:800;">✅ Bravo ! Réponse exacte : <strong>${String(cur.ans).replace('.', ',')}</strong> (+15 XP) !</div>`;
      } else {
        calcDefiState.feedback = `<div style="background:#fef2f2; border:1.5px solid #fca5a5; color:#991b1b; border-radius:10px; padding:10px 12px; font-weight:700;">❌ Ce n'est pas ${escapeHtml(inp.value)} — vérifie ta saisie :<br>• <strong>Casio fx-92 :</strong> <span class="calc-key-pill">${cur.casio}</span><br>• <strong>TI-Collège Plus :</strong> <span class="calc-key-pill">${cur.ti}</span></div>`;
      }
      renderDefisPanel();
    }

    /* ---------- E. TRANSFERT GLOBAL DU PORTAIL (PH-PORTAIL-... — 100 % RGPD) ---------- */
    function computePortalTransferChk(str) {
      let h = 5381;
      for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
      return (h % 1679616).toString(36).toUpperCase().padStart(4, '0');
    }

    function buildPortalTransferCode() {
      const payload = {
        v: 1,
        lt: loadLeitnerData(),
        bs: loadBossProgress(),
        ob: loadStudentObjectifsMap(),
        er: loadErrorNotebook().slice(0, 8),
        pd: loadPadlockProgress(),
        bl: loadStudentBelts(),
        gm: typeof loadStuAiGamesStats === 'function' ? loadStuAiGamesStats() : null,
        au: readLocalExStats(AUTO_STAT_ID),
        dn: readLocalExStats(DNB_STAT_ID)
      };
      const jsonStr = JSON.stringify(payload);
      const b64 = btoa(unescape(encodeURIComponent(jsonStr))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const chk = computePortalTransferChk(b64);
      return `PH-PORTAIL-${b64}-${chk}`;
    }

    function restorePortalTransferCode(rawCode) {
      const clean = String(rawCode || '').trim();
      const m = clean.match(/^PH-PORTAIL-([A-Za-z0-9_-]+)-([A-Z0-9]{4})$/i);
      if (!m) return { ok: false, msg: '❌ Format invalide (doit commencer par PH-PORTAIL-...).' };
      const [, b64, chk] = m;
      if (computePortalTransferChk(b64) !== chk.toUpperCase()) return { ok: false, msg: '❌ Code incomplet ou modifié : vérifie que tu as tout copié.' };
      try {
        const pad = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
        const jsonStr = decodeURIComponent(escape(atob(pad)));
        const data = JSON.parse(jsonStr);
        if (data.lt) saveLeitnerData(data.lt);
        if (data.bs) saveBossProgress(data.bs);
        if (data.pd) savePadlockProgress(data.pd);
        if (data.bl) saveStudentBelts(data.bl);
        if (data.gm && typeof saveStuAiGamesStats === 'function') saveStuAiGamesStats(data.gm);
        if (data.ob) saveStudentObjectifsMap(data.ob);
        if (Array.isArray(data.er)) saveErrorNotebook(data.er);
        if (data.au) saveLocalExStats(AUTO_STAT_ID, 0, data.au.bestScore || 0);
        if (data.dn) saveLocalExStats(DNB_STAT_ID, 0, data.dn.bestScore || 0);
        renderPassportBar();
        renderRitualHeroBar();
        if (currentTab === 'defis') renderDefisPanel();
        if (currentTab === 'objectifs') renderObjectifsPanel();
        return { ok: true, msg: '✅ Tout ton parcours Portail 4e (Leitner, Boss, Badges, Objectifs & Carnet) a été restauré !' };
      } catch (e) {
        return { ok: false, msg: '❌ Impossible de décoder ce code de transfert.' };
      }
    }

    function openPortalTransferModal() {
      const m = document.getElementById('studentPortalTransferModal');
      const body = document.getElementById('studentPortalTransferBody');
      if (!m || !body) return;
      const code = buildPortalTransferCode();
      const qrSvg = (code.length <= 210 && typeof window.generateQrSvg === 'function') ? window.generateQrSvg(code, 168) : '';
      body.innerHTML = `
        <div style="font-size:0.86rem; color:#334155; font-weight:600; line-height:1.45;">
          🔒 <strong>100 % RGPD (sans compte) :</strong> ce code rassemble tes boîtes Leitner, tes Boss vaincus, tes Badges, tes Objectifs et ton Carnet d'erreurs pour les retrouver sur une autre tablette ou à la maison.
        </div>
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px;">
          <div style="font-size:0.8rem; font-weight:900; color:#0f766e; margin-bottom:6px;">📤 1. Ton code de transfert actuel :</div>
          <textarea id="portalTransferOut" rows="3" readonly style="width:100%; font-family:monospace; font-size:0.76rem; padding:8px; border:1.5px dashed #0d9488; border-radius:8px; background:#fff; word-break:break-all;">${escapeHtml(code)}</textarea>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
            <button type="button" class="btn btn-primary" id="btnCopyPortalCode" onclick="copyPortalTransferCode()">📋 Copier mon code</button>
            <button type="button" class="btn btn-secondary" onclick="downloadPortalTransferFile()">⬇️ Enregistrer (.txt)</button>
          </div>
          ${qrSvg ? `<div style="margin-top:10px; text-align:center;"><div style="display:inline-block; background:#fff; padding:8px; border:1px solid #cbd5e1; border-radius:10px;">${qrSvg}</div></div>` : ''}
        </div>
        <div style="background:#f0f9ff; border:1.5px solid #bae6fd; border-radius:12px; padding:12px;">
          <div style="font-size:0.8rem; font-weight:900; color:#0369a1; margin-bottom:6px;">📥 2. Restaurer un parcours existant sur cet appareil :</div>
          <textarea id="portalTransferIn" rows="2" placeholder="Colle ici ton code PH-PORTAIL-..." style="width:100%; font-family:monospace; font-size:0.78rem; padding:8px; border:1.5px solid #7dd3fc; border-radius:8px;"></textarea>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:8px;">
            <button type="button" class="btn btn-success" onclick="applyPortalTransferInput()">↺ Restaurer mon parcours</button>
            <button type="button" class="btn btn-secondary" onclick="document.getElementById('portalTransferFileIn').click()">📂 Importer (.txt)</button>
            <input type="file" id="portalTransferFileIn" accept=".txt" style="display:none;" onchange="importPortalTransferFile(event)">
          </div>
          <div id="portalTransferMsg" style="font-size:0.82rem; font-weight:800; margin-top:6px;"></div>
        </div>`;
      m.classList.add('open');
    }

    function closePortalTransferModal() {
      const m = document.getElementById('studentPortalTransferModal');
      if (m) m.classList.remove('open');
    }

    function copyPortalTransferCode() {
      const ta = document.getElementById('portalTransferOut');
      if (!ta) return;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).catch(() => {});
      const b = document.getElementById('btnCopyPortalCode');
      if (b) { b.textContent = '✓ Code copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code'; }, 1800); }
    }

    function downloadPortalTransferFile() {
      const ta = document.getElementById('portalTransferOut');
      if (!ta) return;
      const blob = new Blob([ta.value], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `mon_parcours_maths4e_${getLocalDateKey(0)}.txt`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function applyPortalTransferInput() {
      const inp = document.getElementById('portalTransferIn');
      const msgEl = document.getElementById('portalTransferMsg');
      const res = restorePortalTransferCode(inp ? inp.value : '');
      if (msgEl) { msgEl.style.color = res.ok ? '#15803d' : '#b91c1c'; msgEl.textContent = res.msg; }
    }

    function importPortalTransferFile(event) {
      const f = event && event.target && event.target.files ? event.target.files[0] : null;
      if (!f) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const inp = document.getElementById('portalTransferIn');
        if (inp) { inp.value = String(e.target.result || '').trim(); applyPortalTransferInput(); }
      };
      reader.readAsText(f, 'utf-8');
      event.target.value = '';
    }

    /* ==================== ONGLET DÉFIS & JEUX : BOSS, MEMORY, BADGES & CARTE PITON (v122) ==================== */
    const BOSS_STORAGE_KEY = 'ph_maths4e_boss_v1';
    const BOSS_STAT_ID = 'ex_boss_chapitre';
    const MEM_STAT_ID = 'ex_memory_tablette';
    let defisSubTab = 'boss'; // 'boss' | 'memory' | 'badges'

    function loadBossProgress() {
      try {
        const raw = localStorage.getItem(BOSS_STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && typeof p === 'object') {
            return {
              beaten: (p.beaten && typeof p.beaten === 'object') ? p.beaten : {},
              rebounds: Number(p.rebounds) || 0,
              memWins: Number(p.memWins) || 0
            };
          }
        }
      } catch (e) {}
      return { beaten: {}, rebounds: 0, memWins: 0 };
    }

    function saveBossProgress(data) {
      try { localStorage.setItem(BOSS_STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
    }

    /* ---------- 1. BOSS DE FIN DE CHAPITRE (PRÊT POUR L'ÉVAL ?) ---------- */
    const bossQuiz = {
      phase: 'pick', // 'pick' | 'playing' | 'victory' | 'defeat'
      chId: '',
      chTitle: '',
      questions: [],
      idx: 0,
      hearts: 3,
      shieldLeft: 1,
      shieldShown: false,
      revealed: false,
      draftValue: '',
      autoMatched: false,
      evalRes: null,
      hintLvl: 0,
      okCount: 0,
      errCount: 0,
      hadErrBeforeOk: false,
      validationCode: ''
    };

    function launchChapterBoss(chId) {
      const ch = (CHAPTERS || []).find(c => c.id === chId);
      if (!ch) return;
      if (!_accChOk(chId)) { _accLockedNotice(ch.title); return; }
      const gens = (Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) ? ch.flashGenerators : [];
      if (!gens.length) return;
      const qs = [];
      let pool = shuffle(gens);
      while (qs.length < 5) {
        if (!pool.length) pool = shuffle(gens);
        const fn = pool.pop();
        const q = fn();
        qs.push({
          category: q.category || ch.title,
          question: q.question,
          answer: q.answer,
          detail: q.detail || ''
        });
      }
      bossQuiz.phase = 'playing';
      bossQuiz.chId = ch.id;
      bossQuiz.chTitle = ch.title;
      bossQuiz.questions = qs;
      bossQuiz.idx = 0;
      bossQuiz.hearts = 3;
      bossQuiz.shieldLeft = 1;
      bossQuiz.shieldShown = false;
      bossQuiz.revealed = false;
      bossQuiz.draftValue = '';
      bossQuiz.autoMatched = false;
      bossQuiz.okCount = 0;
      bossQuiz.errCount = 0;
      bossQuiz.hadErrBeforeOk = false;
      bossQuiz.validationCode = '';
      defisSubTab = 'boss';
      if (currentTab !== 'defis') switchStudentTab('defis');
      else renderDefisPanel();
    }

    function useBossShield() {
      if (bossQuiz.shieldLeft <= 0 || bossQuiz.shieldShown) return;
      bossQuiz.shieldLeft = 0;
      bossQuiz.shieldShown = true;
      renderDefisPanel();
    }

    function revealBossAnswer(isIdk = false) {
      const inp = document.getElementById('bossDraftInput');
      bossQuiz.draftValue = isIdk ? '' : (inp ? inp.value.trim() : '');
      const q = bossQuiz.questions[bossQuiz.idx];
      if (typeof window.evaluateStudentTypedAnswer === 'function') {
        bossQuiz.evalRes = window.evaluateStudentTypedAnswer(bossQuiz.draftValue, q.answer, q, bossQuiz.chTitle + ' ' + (q.category || ''));
        bossQuiz.autoMatched = !!(bossQuiz.evalRes && bossQuiz.evalRes.ok);
      } else {
        const normU = normMathAnswer(bossQuiz.draftValue);
        const normE = normMathAnswer(stripHtmlToPlain(q.answer));
        bossQuiz.autoMatched = !!(normU && normE && (normU === normE || (normE.startsWith('x=') && normU === normE.slice(2))));
        bossQuiz.evalRes = null;
      }
      bossQuiz.revealed = true;
      renderDefisPanel();
    }

    function recordBossResult(isOk) {
      const curBossQ = bossQuiz.questions[bossQuiz.idx];
      if (isOk) {
        if (bossQuiz.errCount > 0) bossQuiz.hadErrBeforeOk = true;
        bossQuiz.okCount++;
      } else {
        bossQuiz.errCount++;
        bossQuiz.hearts = Math.max(0, bossQuiz.hearts - 1);
        if (curBossQ) addErrorNotebookItem({ key: `boss_${bossQuiz.chId}_${curBossQ.category}`, source: `Boss ${bossQuiz.chTitle}`, title: curBossQ.category, question: curBossQ.question, answer: curBossQ.answer, detail: curBossQ.detail || '' });
      }
      bossQuiz.revealed = false;
      bossQuiz.draftValue = '';
      bossQuiz.autoMatched = false;
      bossQuiz.evalRes = null;
      bossQuiz.hintLvl = 0;
      bossQuiz.shieldShown = false;

      if (bossQuiz.hearts <= 0) {
        bossQuiz.phase = 'defeat';
        renderDefisPanel();
        return;
      }
      bossQuiz.idx++;
      if (bossQuiz.idx >= bossQuiz.questions.length) {
        bossQuiz.phase = 'victory';
        const tot = bossQuiz.questions.length;
        const pct = Math.round((bossQuiz.okCount / tot) * 100);
        bossQuiz.validationCode = buildAutoValidationCode(bossQuiz.okCount, tot, 'BOS');
        const bp = loadBossProgress();
        bp.beaten[bossQuiz.chId] = { date: getLocalDateKey(0), pct, ok: bossQuiz.okCount };
        if (bossQuiz.hadErrBeforeOk) bp.rebounds = (Number(bp.rebounds) || 0) + 1;
        saveBossProgress(bp);
        saveLocalExStats(BOSS_STAT_ID, 40, pct);
        try {
          if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
            window.PH_CLOUD.logActivity('BOSS', String(bossQuiz.chId || 'boss'), bossQuiz.okCount, tot, pct, []);
          }
        } catch (e) {}
        renderPassportBar();
        renderRevisionPackBanner();
      }
      renderDefisPanel();
    }

    function copyBossValidationCode() {
      if (!bossQuiz.validationCode) return;
      const pct = Math.round((bossQuiz.okCount / bossQuiz.questions.length) * 100);
      const txt = `👑 Boss validé (${bossQuiz.chTitle}) : ${bossQuiz.okCount}/5 (${pct} %) — Code : ${bossQuiz.validationCode}`;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
      const b = document.getElementById('btnCopyBossCode');
      if (b) { b.textContent = '✓ Copié pour Pronote !'; b.className = 'btn btn-success'; setTimeout(() => { b.textContent = '📋 Copier mon diplôme (Pronote)'; b.className = 'btn btn-primary'; }, 1800); }
    }

    /* ---------- 2. JEU MEMORY TABLETTE (5 THÈMES) ---------- */
    const STU_MEMORY_BANK = {
      fractions: [['1/2', '50 %'], ['1/4', '0,25'], ['3/4', '75 %'], ['1/5', '0,2'], ['2/5', '40 %'], ['3/5', '0,6'], ['4/5', '80 %'], ['1/10', '10 %'], ['3/2', '1,5'], ['5/4', '1,25'], ['1/8', '0,125'], ['12/18', '2/3']],
      puissances: [['10²', '100'], ['10³', 'kilo (k)'], ['10⁶', 'Méga (M)'], ['10⁹', 'Giga (G)'], ['10¹²', 'Téra (T)'], ['10⁻³', 'milli (m)'], ['10⁻⁶', 'micro (µ)'], ['10⁻⁹', 'nano (n)'], ['10⁰', '1'], ['2³', '8'], ['2⁴', '16'], ['3³', '27']],
      litteral: [['3(x + 2)', '3x + 6'], ['4(x − 3)', '4x − 12'], ['5(2x + 1)', '10x + 5'], ['x(x + 4)', 'x² + 4x'], ['6x + 6', '6(x + 1)'], ['−2(x − 5)', '−2x + 10'], ['7x − 2x', '5x'], ['4x × 2x', '8x²'], ['5x − 5', '5(x − 1)'], ['−3(x + 4)', '−3x − 12'], ['2n', 'Pair'], ['2n + 1', 'Impair']],
      carres: [['√4', '2'], ['√9', '3'], ['√16', '4'], ['√25', '5'], ['√36', '6'], ['√49', '7'], ['√64', '8'], ['√81', '9'], ['√100', '10'], ['√121', '11'], ['√144', '12'], ['√169', '13']],
      geometrie: [['Triangle rectangle', 'Pythagore'], ['(MN) // (BC)', 'Thalès'], ['cos(60°)', '0,5'], ['Volume pyramide', '(A × h) ÷ 3'], ['2 milieux', 'Parallèle & Moitié'], ['1/2-cercle', 'Angle droit (90°)'], ['3 côtés égaux', 'Cas CCC'], ['Agrandir ×k', 'Volume ×k³'], ['2 côtés + angle entre', 'Cas CAC'], ['Rayon circonscrit', 'Hypoténuse ÷ 2']],
      pourcentages: [['+10 %', '× 1,1'], ['+20 %', '× 1,2'], ['+25 %', '× 1,25'], ['+50 %', '× 1,5'], ['+5 %', '× 1,05'], ['+100 %', '× 2'], ['−10 %', '× 0,9'], ['−20 %', '× 0,8'], ['−25 %', '× 0,75'], ['−50 %', '× 0,5'], ['−15 %', '× 0,85'], ['−5 %', '× 0,95']],
      relatifs: [['(−5)²', '25'], ['−5²', '−25'], ['4 − (−6)', '10'], ['−7 − 5', '−12'], ['−8 + 3', '−5'], ['(−3) × (−4)', '12'], ['−6 × 3', '−18'], ['−24 ÷ (−6)', '4'], ['35 ÷ (−7)', '−5'], ['(−2)³', '−8'], ['−10 + 17', '7'], ['−3 − (−9)', '6']],
      equations: [['3x = 21', 'x = 7'], ['5x = −30', 'x = −6'], ['x + 9 = 14', 'x = 5'], ['x − 4 = 11', 'x = 15'], ['2x + 3 = 11', 'x = 4'], ['3x − 1 = 8', 'x = 3'], ['4x + 5 = 13', 'x = 2'], ['5x − 2 = 3x + 8', 'x = 5'], ['4x = 2x + 18', 'x = 9'], ['2x + 7 = 1', 'x = −3'], ['6x = 48', 'x = 8'], ['7x − 6 = 1', 'x = 1']],
      conversions: [['1 h 30 min', '1,5 h'], ['1 h 15 min', '1,25 h'], ['45 min', '0,75 h'], ['2 h 30 min', '2,5 h'], ['10 m/s', '36 km/h'], ['20 m/s', '72 km/h'], ['25 m/s', '90 km/h'], ['30 m/s', '108 km/h'], ['1 m³', '1 000 L'], ['1 dm³', '1 L'], ['500 cm³', '0,5 L'], ['2,5 m³', '2 500 L']]
    };
    const stuMem = { theme: 'mix', pairCount: 6, cards: [], flipped: [], lock: false, moves: 0, matchedPairs: 0, won: false };

    function initStudentMemory() {
      const pool = stuMem.theme === 'mix'
        ? Object.values(STU_MEMORY_BANK).flat()
        : [...(STU_MEMORY_BANK[stuMem.theme] || STU_MEMORY_BANK.fractions)];
      const chosen = [];
      const seenL = new Set();
      for (const p of shuffle(pool)) {
        if (!seenL.has(p[0]) && !seenL.has(p[1])) {
          chosen.push(p); seenL.add(p[0]); seenL.add(p[1]);
        }
        if (chosen.length >= stuMem.pairCount) break;
      }
      stuMem.cards = shuffle(chosen.flatMap(([a, b], idx) => [
        { pairId: idx, label: a, matched: false },
        { pairId: idx, label: b, matched: false }
      ]));
      stuMem.flipped = [];
      stuMem.lock = false;
      stuMem.moves = 0;
      stuMem.matchedPairs = 0;
      stuMem.won = false;
      renderDefisPanel();
    }

    function flipStudentMemoryCard(idx) {
      if (stuMem.lock || stuMem.won) return;
      const c = stuMem.cards[idx];
      if (!c || c.matched || stuMem.flipped.includes(idx)) return;
      stuMem.flipped.push(idx);
      if (stuMem.flipped.length < 2) { renderDefisPanel(); return; }
      stuMem.moves++;
      stuMem.lock = true;
      const [i1, i2] = stuMem.flipped;
      const same = stuMem.cards[i1].pairId === stuMem.cards[i2].pairId;
      renderDefisPanel();
      if (same) {
        setTimeout(() => {
          stuMem.cards[i1].matched = true;
          stuMem.cards[i2].matched = true;
          stuMem.flipped = [];
          stuMem.lock = false;
          stuMem.matchedPairs++;
          if (stuMem.matchedPairs >= stuMem.pairCount) {
            stuMem.won = true;
            const bp = loadBossProgress();
            bp.memWins = (Number(bp.memWins) || 0) + 1;
            saveBossProgress(bp);
            saveLocalExStats(MEM_STAT_ID, 25, 100);
            renderPassportBar();
          }
          renderDefisPanel();
        }, 380);
      } else {
        setTimeout(() => {
          stuMem.flipped = [];
          stuMem.lock = false;
          renderDefisPanel();
        }, 850);
      }
    }

    /* ---------- 3. BADGES DE PERSÉVÉRANCE & CARTE LAGON → PITON DES NEIGES ---------- */
    function computeStudentBadges() {
      const bp = loadBossProgress();
      const lt = getLeitnerSummary();
      const obj = getStudentObjectifsSummary();
      const dnb = readLocalExStats(DNB_STAT_ID);
      const can = readLocalExStats(CAN_STAT_ID);
      const errS = readLocalExStats(ERR_GAME_STAT_ID);
      const fcS = readLocalExStats(FC_STAT_ID);
      const bossCount = Object.keys(bp.beaten || {}).length;
      const beltsCount = Object.keys(loadStudentBelts()).length;
      const padCount = Object.keys(loadPadlockProgress()).length;
      const aiWins = typeof loadStuAiGamesStats === 'function' ? (loadStuAiGamesStats().wins || 0) : 0;
      let exPracticed = 0;
      (EXERCICEURS || []).forEach(ex => {
        const s = readLocalExStats(ex.id);
        if (s.xp > 0 || s.bestScore > 0) exPracticed++;
      });
      return [
        { icon: '🌱', name: 'Premier pas', desc: 'Lancer au moins 1 entraînement ou rituel', ok: exPracticed >= 1 || lt.ritualsDone >= 1 || bossCount >= 1 },
        { icon: '🔥', name: 'Régulier (3 jours)', desc: 'Tenir 3 jours de Rituel 5 min d’affilée', ok: lt.streak >= 3 },
        { icon: '💪', name: 'Esprit Rebond', desc: 'Vaincre un Boss après une erreur en cours de route', ok: bp.rebounds >= 1 },
        { icon: '🧠', name: 'Mémoire longue', desc: 'Faire passer 5 automatismes en Boîte 3 ou plus', ok: (lt.counts[3] + lt.counts[4] + lt.counts[5]) >= 5 },
        { icon: '👑', name: 'Chasseur de Boss', desc: 'Vaincre au moins 3 Boss de chapitre', ok: bossCount >= 3 },
        { icon: '🃏', name: 'As du Memory', desc: 'Terminer une grille de Memory (Solo ou vs IA)', ok: bp.memWins >= 1 || (typeof loadStuAiGamesStats === 'function' && (loadStuAiGamesStats().byGame && loadStuAiGamesStats().byGame.memory >= 1)) },
        { icon: '🎯', name: 'Pilote de progrès', desc: 'Valider au moins 10 objectifs dans Mes Objectifs', ok: obj.mastered >= 10 },
        { icon: '🎓', name: 'Prêt pour le DNB', desc: 'Réussir au moins 4/6 à l’épreuve DNB Automatismes', ok: dnb.bestScore >= 66 },
        { icon: '🥋', name: 'Maître des Ceintures', desc: 'Valider au moins 3 Ceintures de Calcul 4e', ok: beltsCount >= 3 },
        { icon: '🤖', name: 'Tombeur d’IA', desc: 'Remporter au moins 3 victoires contre l’Ordinateur', ok: aiWins >= 3 },
        { icon: '🔐', name: 'Roi de l’Escape', desc: 'Ouvrir au moins 3 Cadenas Escape Game', ok: padCount >= 3 },
        { icon: '🏃‍♂️', name: 'Sprinter 30 Q', desc: 'Atteindre au moins 20/30 à la Course aux Nombres', ok: can.bestScore >= 66 },
        { icon: '🕵️', name: 'Œil de Lynx', desc: 'Démasquer des erreurs dans Trouve l’erreur !', ok: errS.xp >= 30 },
        { icon: '✨', name: 'Mémoire 3D', desc: 'Maîtriser un paquet complet de Flashcards 3D', ok: fcS.xp >= 25 }
      ];
    }

    function computeStudentDomainScores() {
      const bp = loadBossProgress().beaten || {};
      const pm = loadPadlockProgress();
      const domains = [
        { label: 'Nombres & Calculs', exIds: ['ex_relatifs_prog', 'ex_fractions', 'ex_puissances', 'ex_arithmetique'], chIds: ['nombres-relatifs', 'fractions', 'puissances', 'arithmetique'] },
        { label: 'Algèbre & Fonctions', exIds: ['ex_calcul_litteral', 'ex_fonctions_scratch_barres'], chIds: ['calcul-litteral-equations', 'notion-fonction', 'modeles-en-barres'] },
        { label: 'Géométrie', exIds: ['ex_pythagore', 'ex_thales_cosinus', 'ex_geometrie_plane'], chIds: ['pythagore', 'thales', 'cosinus', 'transformations', 'triangles-egaux', 'milieux-cercle-circonscrit'] },
        { label: 'Grandeurs & Prop.', exIds: ['ex_proportionnalite', 'ex_espace_volumes'], chIds: ['produit-en-croix', 'grandeurs-composees', 'espace-volumes'] },
        { label: 'Données & Algo', exIds: ['ex_stats_probas', 'ex_fonctions_scratch_barres'], chIds: ['statistiques', 'probabilites', 'pensee-informatique-scratch'] }
      ];
      return domains.map(d => {
        let pts = 0, maxPts = 0;
        d.exIds.forEach(eid => {
          maxPts += 100;
          const s = readLocalExStats(eid);
          pts += Math.min(100, Math.max(s.bestScore || 0, Math.min(80, (s.xp || 0) * 1.2)));
        });
        d.chIds.forEach(cid => {
          maxPts += 40;
          if (bp[cid]) pts += 25;
          if (pm[cid]) pts += 15;
        });
        const pct = maxPts > 0 ? Math.min(100, Math.round((pts / maxPts) * 100)) : 0;
        return { label: d.label, pct };
      });
    }

    function buildStudentRadarSvg(domains) {
      const cx = 165, cy = 148, R = 96;
      const N = domains.length;
      const pt = (i, ratio) => {
        const a = (-Math.PI / 2) + (i * 2 * Math.PI) / N;
        return [cx + R * ratio * Math.cos(a), cy + R * ratio * Math.sin(a)];
      };
      const rings = [0.25, 0.5, 0.75, 1].map(r => {
        const poly = domains.map((_, i) => pt(i, r).map(v => v.toFixed(1)).join(',')).join(' ');
        return `<polygon points="${poly}" fill="none" stroke="#cbd5e1" stroke-width="${r === 1 ? 1.8 : 1}" stroke-dasharray="${r === 1 ? '' : '3,3'}"/>`;
      }).join('');
      const axes = domains.map((_, i) => {
        const [x, y] = pt(i, 1);
        return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#cbd5e1" stroke-width="1.2"/>`;
      }).join('');
      const dataPoly = domains.map((d, i) => pt(i, Math.max(0.08, d.pct / 100)).map(v => v.toFixed(1)).join(',')).join(' ');
      const dots = domains.map((d, i) => {
        const [x, y] = pt(i, Math.max(0.08, d.pct / 100));
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#4f46e5" stroke="#ffffff" stroke-width="1.8"/>`;
      }).join('');
      const labels = domains.map((d, i) => {
        const [lx, ly] = pt(i, 1.24);
        const anc = Math.abs(lx - cx) < 12 ? 'middle' : (lx > cx ? 'start' : 'end');
        return `<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="${anc}" font-size="10.2" font-weight="900" fill="#1e293b">${escapeHtml(d.label)}</text>
                <text x="${lx.toFixed(1)}" y="${(ly + 15).toFixed(1)}" text-anchor="${anc}" font-size="9.5" font-weight="800" fill="#4f46e5">${d.pct} %</text>`;
      }).join('');

      return `<svg viewBox="0 0 330 296" width="100%" style="max-width:330px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graphique radar des 5 domaines de 4e">
        ${rings}${axes}
        <polygon points="${dataPoly}" fill="rgba(79, 70, 229, 0.24)" stroke="#4f46e5" stroke-width="2.6" stroke-linejoin="round"/>
        ${dots}${labels}
      </svg>`;
    }

    async function printStudentBilanCertificate() {
      const defFn = (window.PH_CLOUD && window.PH_CLOUD.getStudentFirstName && window.PH_CLOUD.getStudentFirstName()) || localStorage.getItem('ph_maths4e_student_name_v1') || '';
      const entered = typeof window.phUiPrompt === 'function'
        ? await window.phUiPrompt("Prénom (facultatif) à inscrire sur ton Bilan / Diplôme imprimable :", defFn, { title: '🎓 Bilan imprimable', placeholder: 'Ton prénom', okLabel: 'Imprimer' })
        : defFn;
      if (entered === null) return;
      const stuName = entered.trim() || "Élève de 4e";
      const badges = computeStudentBadges();
      const unlocked = badges.filter(b => b.ok);
      const domains = computeStudentDomainScores();
      const radarSvg = buildStudentRadarSvg(domains);
      const bp = loadBossProgress();
      const bossN = Object.keys(bp.beaten || {}).length;
      const beltsN = Object.keys(loadStudentBelts()).length;
      const padN = Object.keys(loadPadlockProgress()).length;
      const aiWins = typeof loadStuAiGamesStats === 'function' ? (loadStuAiGamesStats().wins || 0) : 0;
      const lt = getLeitnerSummary();
      const obj = getStudentObjectifsSummary();
      const today = new Date().toLocaleDateString('fr-FR');

      const css = `
        @page { size: A4 portrait; margin: 12mm; }
        body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
        .cert { border: 4px double #1e3a8a; border-radius: 14px; padding: 18px 22px; }
        .hdr { text-align: center; border-bottom: 2px solid #cbd5e1; padding-bottom: 10px; margin-bottom: 14px; }
        .hdr h1 { margin: 4px 0; font-size: 18pt; color: #1e3a8a; }
        .kpi-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px; }
        .kpi { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 8px; text-align: center; background: #f8fafc; }
        .kpi b { display: block; font-size: 14pt; color: #4f46e5; }
        .mid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: center; margin-bottom: 14px; }
        .bdg-list { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 8.4pt; }
        .bdg { border: 1px solid #cbd5e1; border-radius: 7px; padding: 5px 7px; }
        .bdg.ok { background: #f0fdf4; border-color: #16a34a; font-weight: 800; }
        .foot { margin-top: 14px; display: flex; justify-content: space-between; font-size: 8.5pt; color: #475569; border-top: 1px solid #cbd5e1; padding-top: 8px; }
      `;
      const body = `
        <div class="cert">
          <div class="hdr">
            <div style="font-size:9pt; font-weight:800; color:#475569;">COLLÈGE PAUL HERMANN • MATHÉMATIQUES 4<sup>e</sup></div>
            <h1>🎓 Bilan de Progression &amp; Diplôme d’Autonomie</h1>
            <div style="font-size:11pt; font-weight:800; color:#1e1b4b;">${escapeHtml(stuName)} — Édité le ${today}</div>
          </div>
          <div class="kpi-row">
            <div class="kpi"><b>👑 ${bossN} / 19</b>Boss de chapitres vaincus</div>
            <div class="kpi"><b>🥋 ${beltsN} / 10</b>Ceintures &amp; DAN validés</div>
            <div class="kpi"><b>🔓 ${padN} / 19</b>Cadenas Escape ouverts</div>
            <div class="kpi"><b>🕹️ ${aiWins}</b>Victoires contre l’Ordinateur</div>
            <div class="kpi"><b>🔥 ${lt.streak} j</b>Série Rituel 5 min</div>
            <div class="kpi"><b>🎯 ${obj.mastered} / ${obj.total}</b>Objectifs maîtrisés</div>
          </div>
          <div class="mid">
            <div>${radarSvg}</div>
            <div>
              <h3 style="margin:0 0 8px 0; color:#1e3a8a; font-size:11pt;">📊 Profil par grand domaine :</h3>
              ${domains.map(d => `<div style="margin-bottom:6px; font-size:9.2pt;"><strong>${escapeHtml(d.label)} :</strong> ${d.pct} %</div>`).join('')}
              <p style="font-size:8.4pt; color:#475569; margin-top:10px;">Ce bilan reflète uniquement l'entraînement enregistré sur l'appareil de l'élève (0 donnée envoyée sur serveur).</p>
            </div>
          </div>
          <h3 style="margin:0 0 6px 0; color:#1e3a8a; font-size:11pt;">🏆 Badges débloqués (${unlocked.length} / ${badges.length}) :</h3>
          <div class="bdg-list">
            ${badges.map(b => `<div class="bdg ${b.ok ? 'ok' : ''}">${b.icon} ${escapeHtml(b.name)} ${b.ok ? '✅' : '🔒'}</div>`).join('')}
          </div>
          <div class="foot"><span>Signature des parents : .................................</span><span>Portail Élèves Maths 4<sup>e</sup> — Collège Paul Hermann</span></div>
        </div>`;
      const win = window.open('', '_blank', 'width=940,height=780');
      if (!win) { window.print(); return; }
      win.document.open();
      win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Bilan Maths 4e — ${escapeHtml(stuName)}</title><style>${css}</style></head><body>${body}</body></html>`);
      win.document.close(); win.focus();
      setTimeout(() => win.print(), 300);
    }

    /* ==================== 🃏 FLASHCARDS 3D INTERACTIVES (76 CARTES — v135) ==================== */
    const FC_STAT_ID = 'ex_flashcards_3d';
    const stuFc = { chFilter: 'all', queue: [], mastered: 0, total: 0, flipped: false, done: false };

    const FC_MASTERY_KEY = 'ph_maths4e_fc_mastery_v1';
    function loadFcMastery() { try { return JSON.parse(localStorage.getItem(FC_MASTERY_KEY) || '{}') || {}; } catch (e) { return {}; } }
    function saveFcMastery(m) { try { localStorage.setItem(FC_MASTERY_KEY, JSON.stringify(m)); } catch (e) {} }
    function fcCardKey(c) { return `${c.ch}_${String(c.q || '').slice(0, 26)}`; }

    function initStuFlashcards(chId) {
      if (chId !== undefined) stuFc.chFilter = chId;
      const bank = ((typeof FLASHCARDS_4E !== 'undefined' && Array.isArray(FLASHCARDS_4E)) ? FLASHCARDS_4E : []).filter(c => _accChOk(c.ch));
      if (stuFc.chFilter !== 'all' && stuFc.chFilter !== 'review' && !_accChOk(stuFc.chFilter)) stuFc.chFilter = 'all';
      const mastery = loadFcMastery();
      let pool;
      if (stuFc.chFilter === 'review') {
        pool = shuffle(bank.filter(c => (mastery[fcCardKey(c)] || 0) < 3)).slice(0, 12);
      } else if (stuFc.chFilter === 'all') {
        pool = shuffle([...bank]).slice(0, 12);
      } else {
        pool = shuffle(bank.filter(c => c.ch === stuFc.chFilter));
      }
      stuFc.queue = pool.map(c => ({ ...c }));
      stuFc.mastered = 0;
      stuFc.total = stuFc.queue.length;
      stuFc.flipped = false;
      stuFc.done = stuFc.queue.length === 0;
      renderDefisPanel();
    }

    function rateStuFlashcard(level) {
      if (!stuFc.queue.length) return;
      const cur = stuFc.queue.shift();
      const lvl = (level === true || level === 3) ? 3 : (level === 2 ? 2 : 1);
      const mastery = loadFcMastery();
      mastery[fcCardKey(cur)] = lvl;
      saveFcMastery(mastery);
      if (lvl === 3) {
        stuFc.mastered++;
      } else if (lvl === 2) {
        // « Presque » : revient en fin de paquet
        stuFc.queue.push(cur);
      } else {
        // « À revoir » : revient vite (2 cartes plus loin)
        stuFc.queue.splice(Math.min(2, stuFc.queue.length), 0, cur);
      }
      stuFc.flipped = false;
      if (!stuFc.queue.length) {
        stuFc.done = true;
        saveLocalExStats(FC_STAT_ID, 25, 100);
        renderPassportBar();
      }
      renderDefisPanel();
    }

    function renderDefisPanel() {
      const panel = document.getElementById('defisPanel');
      if (!panel) return;
      const bp = loadBossProgress();
      const beatenMap = bp.beaten || {};
      const beatenCount = Object.keys(beatenMap).length;

      let inner = '';
      if (defisSubTab === 'boss') {
        if (bossQuiz.phase === 'pick') {
          inner = `
            <div class="boss-card">
              <div>
                <div style="font-size:1.05rem; font-weight:900; color:#1e1b4b;">👑 Mode Boss de chapitre — « Prêt pour le contrôle ? »</div>
                <div style="font-size:0.86rem; color:#475569; font-weight:600; margin-top:2px;">Choisis un chapitre : relève un défi de <strong>5 questions</strong> avec <strong>3 cœurs (❤️❤️❤️)</strong> et <strong>1 bouclier Méthode (🛡️)</strong> pour décrocher ton diplôme + code Pronote <code>PH-BOS-...</code> !</div>
              </div>
              <div class="boss-grid">
                ${(CHAPTERS || []).map(ch => {
                  const unlocked = _accChOk(ch.id);
                  const done = beatenMap[ch.id];
                  return `
                    <button type="button" class="boss-ch-tile ${!unlocked ? 'is-locked' : (done ? 'beaten' : '')}" onclick="launchChapterBoss('${escapeHtml(ch.id)}')">
                      <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
                        <span style="font-size:0.72rem; font-weight:900; color:${unlocked ? '#4f46e5' : '#64748b'};">${escapeHtml(ch.tag)}</span>
                        <span style="font-size:0.75rem; font-weight:900; color:${!unlocked ? '#64748b' : (done ? '#15803d' : '#b45309')};">${!unlocked ? '🔒 Bientôt' : (done ? `👑 Vaincu (${done.pct}%)` : '⚔️ Défier')}</span>
                      </div>
                      <div style="font-size:0.88rem; font-weight:800; color:#0f172a;">${escapeHtml(ch.title)}</div>
                    </button>`;
                }).join('')}
              </div>
            </div>`;
        } else if (bossQuiz.phase === 'playing') {
          const q = bossQuiz.questions[bossQuiz.idx];
          const heartsStr = '❤️'.repeat(bossQuiz.hearts) + '🖤'.repeat(Math.max(0, 3 - bossQuiz.hearts));
          const chObj = (CHAPTERS || []).find(c => c.id === bossQuiz.chId);
          inner = `
            <div class="auto-stage">
              <div class="auto-meta-bar">
                <span>👑 <strong>Boss : ${escapeHtml(bossQuiz.chTitle)}</strong> • Question <strong>${bossQuiz.idx + 1} / 5</strong></span>
                <span style="font-size:1rem;">${heartsStr}</span>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-secondary" ${bossQuiz.shieldLeft <= 0 ? 'disabled' : ''} style="padding:4px 10px; font-size:0.78rem;" onclick="useBossShield()">🛡️ Bouclier Méthode (${bossQuiz.shieldLeft})</button>
                  <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="bossQuiz.phase='pick'; renderDefisPanel();">✕ Quitter</button>
                </div>
              </div>
              <div style="font-size:0.8rem; font-weight:800; color:#4f46e5; text-transform:uppercase;">${escapeHtml(q.category)}</div>
              ${bossQuiz.shieldShown ? `
                <div style="width:100%; max-width:680px; background:#eef2ff; border:1.5px solid #818cf8; border-radius:12px; padding:10px 14px; font-size:0.84rem; color:#312e81; text-align:left;">
                  <strong>🛡️ Bouclier Méthode activé :</strong> ${q.detail ? q.detail : 'Relis la propriété clé du chapitre avant de répondre !'}
                  ${chObj ? `<div style="margin-top:6px;"><button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="openStudentMethod('${escapeHtml(chObj.id)}')">📖 Ouvrir la Fiche Méthode</button></div>` : ''}
                </div>` : ''}
              <div class="auto-question-box">${q.question}</div>
              ${!bossQuiz.revealed ? `
                ${typeof window.renderGraduatedHintsBlock === 'function' ? window.renderGraduatedHintsBlock('boss', q, bossQuiz.chTitle + ' ' + (q.category || ''), bossQuiz.hintLvl, 'bossQuiz.hintLvl=(bossQuiz.hintLvl||0)+1; renderDefisPanel();') : ''}
                <div class="auto-draft-row">
                  <input type="text" id="bossDraftInput" class="auto-draft-input" placeholder="Ta réponse au Boss" onkeydown="if(event.key==='Enter') revealBossAnswer();">
                  <button type="button" class="btn btn-primary" onclick="revealBossAnswer()">⚔️ Vérifier</button>
                </div>
                <div class="ph-zap-helper-row">
                  <button type="button" class="ph-idk-link" onclick="revealBossAnswer(true)">Je ne sais pas</button>
                  <button type="button" class="ph-ex-help-btn" onclick="window.openWorkedExampleDrawer && window.openWorkedExampleDrawer({ kind: 'boss', chapterId: bossQuiz.chId, currentQ: bossQuiz.questions[bossQuiz.idx].question })">❓ Exemple corrigé</button>
                </div>` : `
                <div class="auto-answer-card">
                  <div style="font-size:0.8rem; font-weight:800; text-transform:uppercase; color:#15803d;">Réponse attendue</div>
                  <div style="font-size:1.3rem; font-weight:900;">${q.answer}</div>
                  ${q.detail ? `<div style="font-size:0.88rem; color:#166534;">💡 ${q.detail}</div>` : ''}
                  ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(q.question, q.answer, q.detail, (bossQuiz.chTitle || '') + ' ' + (q.category || '')) : ''}
                  ${bossQuiz.draftValue ? `<div style="font-size:0.82rem; margin-top:4px;">Ta proposition : <strong>${escapeHtml(bossQuiz.draftValue)}</strong> ${bossQuiz.autoMatched ? '— ✨ Coup réussi (validé automatiquement) !' : '— ❌ Le Boss bloque ce coup'}</div>` : ''}
                  ${bossQuiz.evalRes && bossQuiz.evalRes.missingNote ? `<div class="unit-reminder-pill">${escapeHtml(bossQuiz.evalRes.missingNote)}</div>` : ''}
                </div>
                ${bossQuiz.evalRes && bossQuiz.evalRes.diag ? (typeof window.renderDiagRepairCard === 'function' ? window.renderDiagRepairCard(bossQuiz.evalRes.diag) : `<div class="ph-diag-card"><strong>🔎 Diagnostic (${escapeHtml(bossQuiz.evalRes.diag.tag)}) :</strong> ${escapeHtml(bossQuiz.evalRes.diag.msg)}</div>`) : ''}
                <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                  ${bossQuiz.autoMatched
                    ? `<button type="button" class="btn btn-success" style="padding:10px 22px;" onclick="recordBossResult(true)">⚔️ Coup réussi ! Suite →</button>`
                    : (bossQuiz.evalRes && bossQuiz.evalRes.checked && !bossQuiz.evalRes.allowSelfOverride
                      ? `<button type="button" class="btn btn-danger" style="padding:10px 20px;" onclick="recordBossResult(false)">💔 Je perds 1 cœur (continuer)</button>
                         <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="recordBossResult(true)">Ma réponse était équivalente</button>`
                      : `<button type="button" class="btn btn-success" style="padding:10px 20px;" onclick="recordBossResult(true)">✅ J'ai réussi ce coup !</button>
                         <button type="button" class="btn btn-danger" style="padding:10px 20px;" onclick="recordBossResult(false)">💔 Je perds 1 cœur</button>`)}
                </div>`}
            </div>`;
        } else if (bossQuiz.phase === 'victory') {
          const pct = Math.round((bossQuiz.okCount / bossQuiz.questions.length) * 100);
          inner = `
            <div class="auto-stage" style="background:linear-gradient(135deg,#fffbeb,#f0fdf4); border:2px solid #22c55e;">
              <div style="font-size:1.45rem; font-weight:900; color:#14532d;">👑 BOSS VAINCU — PRÊT POUR L'ÉVALUATION !</div>
              <div style="font-size:0.95rem; font-weight:700; color:#334155;">Chapitre validé : <strong>${escapeHtml(bossQuiz.chTitle)}</strong> • ${bossQuiz.okCount}/5 (${pct} %) • ${'❤️'.repeat(bossQuiz.hearts)} restants • <strong>+40 XP</strong></div>
              <div class="auto-code-box">${escapeHtml(bossQuiz.validationCode)}</div>
              <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                <button type="button" class="btn btn-primary" id="btnCopyBossCode" onclick="copyBossValidationCode()">📋 Copier mon diplôme (Pronote)</button>
                <button type="button" class="btn btn-indigo" onclick="bossQuiz.phase='pick'; renderDefisPanel();">👑 Choisir un autre Boss</button>
              </div>
            </div>`;
        } else {
          const ex = getExForChapterId(bossQuiz.chId);
          inner = `
            <div class="auto-stage" style="background:#fef2f2; border:2px solid #fca5a5;">
              <div style="font-size:1.3rem; font-weight:900; color:#991b1b;">💔 Plus de cœurs — Le Boss résiste encore !</div>
              <div style="font-size:0.92rem; font-weight:700; color:#7f1d1d;">Pas de panique : relis la fiche méthode de <strong>${escapeHtml(bossQuiz.chTitle)}</strong>, entraîne-toi 3 minutes puis reviens prendre ta revanche !</div>
              <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                <button type="button" class="btn btn-primary" onclick="openStudentMethod('${escapeHtml(bossQuiz.chId)}')">📖 Relire la Fiche Méthode</button>
                ${ex ? `<a class="btn btn-indigo" href="${escapeHtml(buildStudentExUrl(ex.file))}">🎮 S'entraîner dans l'exerciseur</a>` : ''}
                <button type="button" class="btn btn-success" onclick="launchChapterBoss('${escapeHtml(bossQuiz.chId)}')">🔄 Retenter le Boss</button>
                <button type="button" class="btn btn-secondary" onclick="bossQuiz.phase='pick'; renderDefisPanel();">Autres chapitres</button>
              </div>
            </div>`;
        }
      } else if (defisSubTab === 'memory') {
        if (!stuMem.cards.length) initStudentMemory();
        const wrongPair = stuMem.flipped.length === 2 && stuMem.cards[stuMem.flipped[0]].pairId !== stuMem.cards[stuMem.flipped[1]].pairId;
        inner = `
          <div class="boss-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                <strong style="font-size:0.86rem;">🃏 Thème :</strong>
                <select class="auto-select" style="padding:5px 9px;" onchange="stuMem.theme=this.value; initStudentMemory();">
                  <option value="mix" ${stuMem.theme === 'mix' ? 'selected' : ''}>🔀 Mix 4e</option>
                  <option value="fractions" ${stuMem.theme === 'fractions' ? 'selected' : ''}>½ Fractions ↔ %</option>
                  <option value="puissances" ${stuMem.theme === 'puissances' ? 'selected' : ''}>10ⁿ Puissances &amp; Préfixes</option>
                  <option value="litteral" ${stuMem.theme === 'litteral' ? 'selected' : ''}>x Développé ↔ Factorisé</option>
                  <option value="carres" ${stuMem.theme === 'carres' ? 'selected' : ''}>√ Carrés ↔ Racines</option>
                  <option value="geometrie" ${stuMem.theme === 'geometrie' ? 'selected' : ''}>📐 Géométrie &amp; Théorèmes</option>
                  <option value="pourcentages" ${stuMem.theme === 'pourcentages' ? 'selected' : ''}>🏷️ Pourcentages ↔ Coeff. mult.</option>
                  <option value="relatifs" ${stuMem.theme === 'relatifs' ? 'selected' : ''}>± Relatifs &amp; Pièges</option>
                  <option value="equations" ${stuMem.theme === 'equations' ? 'selected' : ''}>⚖️ Équations ↔ Solutions</option>
                  <option value="conversions" ${stuMem.theme === 'conversions' ? 'selected' : ''}>⏱️ Durées, Vitesses &amp; Volumes</option>
                </select>
                <span class="passport-pill">Coups : ${stuMem.moves} • Paires : ${stuMem.matchedPairs}/${stuMem.pairCount}</span>
              </div>
              <button type="button" class="btn btn-secondary" onclick="initStudentMemory()">🎲 Nouvelle grille</button>
            </div>
            ${stuMem.won ? `<div style="background:#dcfce7; border:1.5px solid #22c55e; border-radius:10px; padding:10px 14px; text-align:center; font-weight:900; color:#14532d;">🏆 Bravo ! Toutes les paires trouvées en ${stuMem.moves} coups (+25 XP) !</div>` : ''}
            <div class="stu-mem-grid">
              ${stuMem.cards.map((c, idx) => {
                const isF = stuMem.flipped.includes(idx);
                const show = c.matched || isF;
                const cls = c.matched ? 'matched' : (isF ? (wrongPair ? 'wrong' : 'open') : '');
                return `<button type="button" class="stu-mem-card ${cls}" ${c.matched ? 'disabled' : ''} onclick="flipStudentMemoryCard(${idx})">${show ? c.label : '<span style="font-size:1.35rem; opacity:0.65;">?</span>'}</button>`;
              }).join('')}
            </div>
          </div>`;
      } else if (defisSubTab === 'daily' && !_accModOk('defi_jour')) {
        inner = _accLockedBoxHtml('📅', 'Défi du jour — Bientôt en classe', 'Ton professeur n’a pas encore activé le Défi du jour pour ta classe.');
      } else if (defisSubTab === 'daily') {
        const today = getLocalDateKey(0);
        if (dailyState.dateStr !== today || !dailyState.items.length) openStudentDailyChallenge();
        const stObj = loadDailyStreak();
        const curWk = getIsoWeekKey(today);
        const shieldAvail = stObj.shieldUsedWeek !== curWk;
        const streakBanner = `
          <div style="display:flex; justify-content:center; align-items:center; flex-wrap:wrap; gap:8px; width:100%;">
            <span class="passport-pill" style="background:#ffedd5; color:#9a3412; border-color:#fdba74; font-weight:900;">🔥 Flamme : ${stObj.streak || 0} jour${(stObj.streak || 0) > 1 ? 's' : ''} (record : ${stObj.bestStreak || 0})</span>
            <span class="passport-pill" style="background:${shieldAvail ? '#e0f2fe' : '#f1f5f9'}; color:${shieldAvail ? '#0369a1' : '#64748b'}; border-color:${shieldAvail ? '#7dd3fc' : '#cbd5e1'}; font-weight:800;">🛡️ Bouclier hebdo : ${shieldAvail ? 'Disponible (1 oubli protégé)' : 'Utilisé cette semaine'}</span>
          </div>`;
        if (dailyState.done) {
          inner = `
            <div class="auto-stage" style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #22c55e;">
              ${streakBanner}
              ${stObj.shieldSavedToday ? `<div style="background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; border-radius:10px; padding:6px 12px; font-size:0.82rem; font-weight:800;">🛡️ Ton bouclier de la semaine a sauvé ta flamme d’assiduité !</div>` : ''}
              <div style="font-size:1.35rem; font-weight:900; color:#14532d;">📅 Défi du jour (${dailyState.dateStr}) terminé !</div>
              <div style="font-size:0.95rem; font-weight:800; color:#334155;">Score : <strong>${dailyState.okCount} / 3</strong> • Ce sont exactement les 3 mêmes questions que le prof corrigera au TBI !</div>
              ${dailyState.code ? `<div class="auto-code-box">${escapeHtml(dailyState.code)}</div>` : ''}
              <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                ${dailyState.code ? `<button type="button" class="btn btn-primary" id="btnCopyDailyCode" onclick="copyDailyCode()">📋 Copier mon code (Pronote)</button>` : ''}
                <button type="button" class="btn btn-secondary" onclick="dailyState.done=false; dailyState.idx=0; dailyState.okCount=0; dailyState.revealed=false; renderDefisPanel();">🔄 Refaire le défi d'aujourd'hui</button>
              </div>
            </div>`;
        } else {
          const dq = dailyState.items[dailyState.idx];
          inner = dq ? `
            <div class="auto-stage">
              ${streakBanner}
              <div class="auto-meta-bar">
                <span>📅 <strong>Défi du jour commun (${dailyState.dateStr})</strong> • Question <strong>${dailyState.idx + 1} / 3</strong></span>
                <span>✅ ${dailyState.okCount} / ${dailyState.idx}</span>
              </div>
              <div style="font-size:0.8rem; font-weight:800; color:#4f46e5; text-transform:uppercase;">Item #${dq.n} — ${escapeHtml(dq.title)}</div>
              <div class="auto-question-box">${dq.question}</div>
              ${!dailyState.revealed ? `
                ${typeof window.renderGraduatedHintsBlock === 'function' ? window.renderGraduatedHintsBlock('daily', dq, dq.title, dailyState.hintLvl, 'dailyState.hintLvl=(dailyState.hintLvl||0)+1; renderDefisPanel();') : ''}
                <div class="auto-draft-row">
                  <input type="text" id="dailyDraftInput" class="auto-draft-input" placeholder="Tape ta réponse" onkeydown="if(event.key==='Enter') revealDailyAnswer();">
                  <button type="button" class="btn btn-primary" onclick="revealDailyAnswer()">✓ Vérifier</button>
                </div>
                <div class="ph-zap-helper-row">
                  <button type="button" class="ph-idk-link" onclick="revealDailyAnswer(true)">Je ne sais pas</button>
                  <button type="button" class="ph-ex-help-btn" onclick="window.openWorkedExampleDrawer && window.openWorkedExampleDrawer({ kind: 'auto', autoNum: ${dq.n}, currentQ: dailyState.items[dailyState.idx].question })">❓ Exemple corrigé</button>
                </div>` : `
                <div class="auto-answer-card">
                  <div style="font-size:1.3rem; font-weight:900;">${dq.answer}</div>
                  ${dq.detail ? `<div style="font-size:0.88rem; color:#166534;">💡 ${dq.detail}</div>` : ''}
                  ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(dq.question, dq.answer, dq.detail, dq.title || '') : ''}
                  ${dailyState.draft ? `<div style="font-size:0.82rem; margin-top:4px;">Ta proposition : <strong>${escapeHtml(dailyState.draft)}</strong> ${dailyState.autoMatched ? '— ✨ Exact (validé automatiquement) !' : '— ❌ À corriger'}</div>` : ''}
                  ${dailyState.evalRes && dailyState.evalRes.missingNote ? `<div class="unit-reminder-pill">${escapeHtml(dailyState.evalRes.missingNote)}</div>` : ''}
                </div>
                ${dailyState.evalRes && dailyState.evalRes.diag ? (typeof window.renderDiagRepairCard === 'function' ? window.renderDiagRepairCard(dailyState.evalRes.diag) : `<div class="ph-diag-card"><strong>🔎 Diagnostic (${escapeHtml(dailyState.evalRes.diag.tag)}) :</strong> ${escapeHtml(dailyState.evalRes.diag.msg)}</div>`) : ''}
                <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
                  ${dailyState.autoMatched
                    ? `<button type="button" class="btn btn-success" onclick="recordDailyAnswer(true)">✅ Validé ! Question suivante →</button>`
                    : (dailyState.evalRes && dailyState.evalRes.checked && !dailyState.evalRes.allowSelfOverride
                      ? `<button type="button" class="btn btn-danger" onclick="recordDailyAnswer(false)">📌 Compris, question suivante →</button>
                         <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="recordDailyAnswer(true)">Ma réponse était équivalente</button>`
                      : `<button type="button" class="btn btn-success" onclick="recordDailyAnswer(true)">✅ J'avais juste</button>
                         <button type="button" class="btn btn-danger" onclick="recordDailyAnswer(false)">❌ Je me suis trompé(e)</button>`)}
                </div>`}
            </div>` : '';
        }
      } else if (defisSubTab === 'errors') {
        const nbList = loadErrorNotebook();
        const gErr = loadBeltGamif();
        const repCnt = gErr.repairedCount || 0;
        const repStep = repCnt % 3;
        const mechLvl = Math.floor(repCnt / 3);
        const repairHeader = `
          <div style="width:100%; max-width:640px; background:#fffbeb; border:1.5px solid #fcd34d; border-radius:12px; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div style="text-align:left;">
              <div style="font-size:0.88rem; font-weight:900; color:#92400e;">🛠️ Atelier « Réparer mes erreurs » — Badge Mécanicien ${mechLvl > 0 ? `(Niveau ${mechLvl} ✅)` : ''}</div>
              <div style="font-size:0.78rem; color:#78350f; font-weight:700;">Réussis 2 fois de suite un bug pour le réparer • <strong>${repStep} / 3</strong> bugs réparés avant le prochain bonus <strong>+30 XP</strong> !</div>
            </div>
            <span class="passport-pill" style="background:#fef3c7; color:#92400e; font-weight:900;">🔧 Total réparés : ${repCnt}</span>
          </div>`;
        if (!nbList.length) {
          inner = `
            <div class="boss-card" style="align-items:center; text-align:center; padding:24px;">
              ${repairHeader}
              <div style="font-size:2.4rem;">✨</div>
              <div style="font-size:1.1rem; font-weight:900; color:#15803d;">Aucun bug à réparer — Ton Carnet d'erreurs est impeccable !</div>
              <div style="font-size:0.86rem; color:#475569; font-weight:600;">Dès que tu fais une erreur en Ceintures, Automatismes, Défi du jour ou Boss, elle apparaît ici comme un bug à réparer.</div>
            </div>`;
        } else {
          if (!errCleanState.freshQ) prepareErrCleanItem();
          const curItem = nbList[Math.min(errCleanState.activeIdx, nbList.length - 1)];
          const fq = errCleanState.freshQ || curItem;
          inner = `
            <div class="auto-stage">
              ${repairHeader}
              <div class="auto-meta-bar">
                <span>🛠️ <strong>Bugs à réparer</strong> (${nbList.length} notion${nbList.length > 1 ? 's' : ''})</span>
                <span style="background:#fef3c7; color:#92400e; padding:2px 9px; border-radius:999px; font-weight:900;">Réparation : ${curItem.streakOk || 0} / 2 réussites de suite</span>
              </div>
              <div style="font-size:0.8rem; font-weight:800; color:#b91c1c;">Origine : ${escapeHtml(curItem.source)} — ${escapeHtml(curItem.title)}</div>
              <div class="auto-question-box">${typeof window.phSanitizeMathHtml === 'function' ? window.phSanitizeMathHtml(fq.question) : escapeHtml(fq.question)}</div>
              ${!errCleanState.revealed ? `
                <button type="button" class="btn btn-primary" onclick="errCleanState.revealed=true; renderDefisPanel();">👁️ Voir la correction</button>` : `
                <div class="auto-answer-card">
                  <div style="font-size:1.3rem; font-weight:900;">${typeof window.phSanitizeMathHtml === 'function' ? window.phSanitizeMathHtml(fq.answer) : escapeHtml(fq.answer)}</div>
                  ${fq.detail ? `<div style="font-size:0.88rem; color:#166534;">💡 ${typeof window.phSanitizeMathHtml === 'function' ? window.phSanitizeMathHtml(fq.detail) : escapeHtml(fq.detail)}</div>` : ''}
                  ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(fq.question, fq.answer, fq.detail, (curItem.source || '') + ' ' + (curItem.title || '')) : ''}
                </div>
                <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
                  <button type="button" class="btn btn-success" onclick="answerErrorNotebook(true)">✅ Réussi (${(curItem.streakOk || 0) + 1}/2)</button>
                  <button type="button" class="btn btn-danger" onclick="answerErrorNotebook(false)">❌ Encore raté (0/2)</button>
                </div>`}
            </div>`;
        }
      } else if (defisSubTab === 'padlock') {
        if (stuPadlock.status === 'pick') {
          inner = `
            <div class="boss-card">
              <div>
                <div style="font-size:1.05rem; font-weight:900; color:#1e1b4b;">🔐 Cadenas à 4 chiffres — Mini Escape Game par chapitre</div>
                <div style="font-size:0.86rem; color:#475569; font-weight:600;">Choisis un chapitre : résous 4 énigmes pour trouver le code secret à 4 chiffres en 3 essais max (+35 XP &amp; code Pronote <code>PH-CAD-...</code>).</div>
              </div>
              <div class="boss-grid">
                ${(() => {
                  const pMap = loadPadlockProgress();
                  return (CHAPTERS || []).map(ch => {
                    const unlocked = _accChOk(ch.id);
                    const op = pMap[ch.id];
                    return `
                      <button type="button" class="boss-ch-tile ${!unlocked ? 'is-locked' : (op ? 'beaten' : '')}" onclick="launchStudentPadlock('${escapeHtml(ch.id)}')">
                        <div style="display:flex; justify-content:space-between; width:100%;">
                          <span style="font-size:0.72rem; font-weight:900; color:${unlocked ? '#4f46e5' : '#64748b'};">${escapeHtml(ch.tag)}</span>
                          <span style="font-size:0.74rem; font-weight:900; color:${!unlocked ? '#64748b' : (op ? '#15803d' : '#b45309')};">${!unlocked ? '🔒 Bientôt' : (op ? '🔓 Ouvert' : '🔐 À ouvrir')}</span>
                        </div>
                        <div style="font-size:0.88rem; font-weight:800; color:#0f172a;">${escapeHtml(ch.title)}</div>
                      </button>`;
                  }).join('');
                })()}
              </div>
            </div>`;
        } else {
          inner = `
            <div class="boss-card">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <strong style="font-size:1rem; color:#1e1b4b;">🔐 Cadenas : ${escapeHtml(stuPadlock.chTitle)}</strong>
                <div style="display:flex; gap:6px; align-items:center;">
                  <span class="passport-pill">Essais : ${'🔑'.repeat(stuPadlock.triesLeft)}${'⚫'.repeat(Math.max(0, 3 - stuPadlock.triesLeft))}</span>
                  <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="stuPadlock.status='pick'; renderDefisPanel();">Autres chapitres</button>
                </div>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:8px;">
                ${stuPadlock.clues.map((c, i) => `
                  <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-left:4px solid #4f46e5; border-radius:10px; padding:9px 11px;">
                    <div style="font-size:0.72rem; font-weight:900; color:#4f46e5;">CHIFFRE #${i + 1}</div>
                    <div style="font-size:0.94rem; font-weight:800; margin:4px 0;">${c.q}</div>
                    <div style="font-size:0.75rem; color:#64748b;">💡 ${c.hint}</div>
                  </div>`).join('')}
              </div>
              <div style="background:#0f172a; color:#f8fafc; border-radius:14px; padding:14px; text-align:center; display:flex; flex-direction:column; gap:10px; align-items:center;">
                <div style="font-weight:800; font-size:0.92rem;">${stuPadlock.msg}</div>
                <div class="stu-padlock-dials">
                  ${stuPadlock.digits.map((d, i) => `
                    <div class="stu-padlock-dial">
                      <button type="button" class="stu-dial-btn" ${stuPadlock.status !== 'playing' ? 'disabled' : ''} onclick="spinStuPadlock(${i}, 1)">▲</button>
                      <div class="stu-dial-num">${d}</div>
                      <button type="button" class="stu-dial-btn" ${stuPadlock.status !== 'playing' ? 'disabled' : ''} onclick="spinStuPadlock(${i}, -1)">▼</button>
                    </div>`).join('')}
                </div>
                ${stuPadlock.status === 'playing'
                  ? `<button type="button" class="btn btn-success" onclick="testStudentPadlock()">🔓 Tester ce code</button>`
                  : `<div style="display:flex; flex-direction:column; gap:8px; align-items:center;">
                       ${stuPadlock.valCode ? `<div class="auto-code-box" style="color:#0f172a;">${escapeHtml(stuPadlock.valCode)}</div>` : ''}
                       <button type="button" class="btn btn-primary" onclick="launchStudentPadlock('${escapeHtml(stuPadlock.chId)}')">🔄 Nouveau cadenas</button>
                     </div>`}
              </div>
            </div>`;
        }
      } else if (defisSubTab === 'can') {
        if (stuCan.phase === 'setup') {
          const canBest = readLocalExStats(CAN_STAT_ID);
          inner = `
            <div class="boss-card" style="text-align:center; padding:22px; gap:14px;">
              <div style="font-size:2.4rem;">🏃‍♂️</div>
              <div style="font-size:1.25rem; font-weight:900; color:#065f46;">Course aux Nombres 4<sup>e</sup> — 30 questions en 9 minutes</div>
              <div style="font-size:0.9rem; color:#334155; max-width:580px; margin:0 auto; font-weight:600; line-height:1.45;">
                Réponds à un maximum de questions <strong>sans calculatrice</strong> avant la fin du chrono officiel de <strong>09:00</strong>. Appuie sur <strong>Entrée</strong> pour enchaîner ultra vite !
              </div>
              ${canBest.bestScore > 0 ? `<div><span class="passport-pill" style="background:#dcfce7; color:#166534;">🏆 Meilleur record : ${Math.round((canBest.bestScore / 100) * 30)} / 30 (${canBest.bestScore} %)</span></div>` : ''}
              <div><button type="button" class="btn btn-success" style="padding:13px 28px; font-size:1.05rem;" onclick="startStudentCourseNombres()">🏁 Top départ (9 min • 30 Q.)</button></div>
            </div>`;
        } else if (stuCan.phase === 'playing') {
          const cq = stuCan.questions[stuCan.idx];
          const pctP = Math.round((stuCan.idx / 30) * 100);
          inner = `
            <div class="auto-stage">
              <div class="auto-meta-bar">
                <span>🏃‍♂️ <strong>Course aux Nombres</strong> • Question <strong>${stuCan.idx + 1} / 30</strong></span>
                <span>⏳ <strong id="stuCanClock" style="font-family:monospace; font-size:1.05rem;">${formatChrono(stuCan.remSec)}</strong></span>
                <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="stopStuCanTimer(); stuCan.phase='setup'; syncStudentCalcLock(); renderDefisPanel();">✕ Abandonner</button>
              </div>
              <div class="auto-progress-bar"><div class="auto-progress-fill" style="width:${pctP}%;"></div></div>
              <div style="font-size:0.78rem; font-weight:800; color:#059669; text-transform:uppercase;">Sans calculatrice • ${escapeHtml(cq.title)}</div>
              <div class="auto-question-box">${cq.question}</div>
              <div class="auto-draft-row">
                <input type="text" id="stuCanInput" class="auto-draft-input" placeholder="Réponse rapide + Entrée" onkeydown="if(event.key==='Enter') submitStuCanAnswer(false);">
                <button type="button" class="btn btn-success" onclick="submitStuCanAnswer(false)">Valider →</button>
                <button type="button" class="btn btn-secondary" onclick="submitStuCanAnswer(true)">Passer</button>
              </div>
              <div class="ph-zap-helper-row">
                <button type="button" class="ph-idk-link" onclick="submitStuCanAnswer(true)">Je ne sais pas (passer)</button>
              </div>
            </div>`;
          setTimeout(() => { const inp = document.getElementById('stuCanInput'); if (inp) inp.focus(); }, 25);
        } else {
          const pct = Math.round((stuCan.okCount / 30) * 100);
          const missed = stuCan.history.filter(h => !h.ok);
          inner = `
            <div class="auto-stage" style="background:linear-gradient(135deg,#ecfdf5,#eef2ff); border:2px solid #10b981;">
              <div style="font-size:1.4rem; font-weight:900; color:#065f46;">🏁 Course aux Nombres terminée !</div>
              ${stuCan.timedOut ? `<div style="font-weight:800; color:#b91c1c;">⏰ Les 9 minutes réglementaires sont écoulées.</div>` : ''}
              <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                <span class="passport-pill" style="background:#dcfce7; color:#166534; font-size:1rem;">🏆 Score : ${stuCan.okCount} / 30 (${pct} %)</span>
                <span class="passport-pill">⏱️ Temps : ${formatChrono(stuCan.elapsedSec)}</span>
                <span class="passport-pill" style="background:#e0e7ff; color:#3730a3;">⭐ +${stuCan.okCount * 5 + 20} XP</span>
              </div>
              <div class="auto-code-box">${escapeHtml(stuCan.valCode)}</div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
                <button type="button" class="btn btn-primary" id="btnCopyCanCode" onclick="copyStuCanCode()">📋 Copier mon bilan (Pronote)</button>
                <button type="button" class="btn btn-success" onclick="startStudentCourseNombres()">🔄 Rejouer (30 nouvelles Q.)</button>
              </div>
              ${missed.length ? `
                <div style="width:100%; max-width:720px; text-align:left; background:#fff; border:1.5px solid #fca5a5; border-radius:12px; padding:10px 14px;">
                  <div style="font-weight:900; color:#991b1b; font-size:0.84rem; margin-bottom:6px;">📌 Erreurs / passées (${missed.length}) :</div>
                  ${missed.slice(0, 12).map(m => `<div style="font-size:0.8rem; padding:4px 0; border-bottom:1px solid #fee2e2;"><strong>${escapeHtml(m.title)}</strong> → Réponse : <strong>${m.answer}</strong> <span style="color:#64748b;">(toi : ${escapeHtml(m.userVal)})</span></div>`).join('')}
                </div>` : ''}
            </div>`;
        }
      } else if (defisSubTab === 'ceb') {
        if (!stuCeb.plates.length) initStuCeb();
        const fN = (x) => (x < 0 ? `−${Math.abs(x)}` : String(x));
        const f2 = (x) => (x < 0 ? `(−${Math.abs(x)})` : String(x));
        inner = `
          <div class="boss-card" style="gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                <strong style="font-size:0.9rem;">🔢 Le Compte est Bon :</strong>
                <select class="auto-select" style="padding:5px 9px;" onchange="initStuCeb(this.value)">
                  <option value="classic" ${stuCeb.mode === 'classic' ? 'selected' : ''}>Classique (120–869)</option>
                  <option value="relatifs" ${stuCeb.mode === 'relatifs' ? 'selected' : ''}>± Spécial 4e Relatifs</option>
                </select>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary" onclick="showStuCebSolution()">💡 Voir une solution</button>
                <button type="button" class="btn btn-primary" onclick="initStuCeb()">🎲 Nouveau tirage</button>
              </div>
            </div>
            <div style="text-align:center;">
              <span style="display:inline-block; background:${stuCeb.won ? '#14532d' : '#0f172a'}; color:${stuCeb.won ? '#86efac' : '#38bdf8'}; border:2.5px solid ${stuCeb.won ? '#22c55e' : '#38bdf8'}; border-radius:12px; padding:6px 22px; font-family:monospace; font-size:2rem; font-weight:900;">🎯 ${fN(stuCeb.target)}</span>
            </div>
            <div class="stu-ceb-plates">
              ${stuCeb.plates.map((p, i) => `<button type="button" class="stu-ceb-plate ${p.used ? 'used' : ''} ${stuCeb.selA === i ? 'sel' : ''} ${i >= 6 ? 'derived' : ''}" ${p.used ? 'disabled' : ''} onclick="clickStuCebPlate(${i})">${fN(p.val)}</button>`).join('')}
            </div>
            <div style="display:flex; justify-content:center; gap:8px;">
              ${['+', '−', '×', '÷'].map(op => `<button type="button" class="btn ${stuCeb.selOp === op ? 'btn-primary' : 'btn-secondary'}" style="min-width:48px; font-size:1.15rem; font-weight:900;" ${stuCeb.selA === null ? 'disabled' : ''} onclick="stuCeb.selOp='${op}'; renderDefisPanel();">${op}</button>`).join('')}
            </div>
            <div style="text-align:center; font-size:0.86rem; font-weight:800; color:${stuCeb.won ? '#15803d' : '#334155'};">${stuCeb.msg}</div>
            ${stuCeb.steps.length ? `<div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:8px 12px; font-size:0.82rem; font-weight:700;">${stuCeb.steps.map((s, i) => `<div><strong>${i + 1}.</strong> ${fN(s.a)} ${s.op} ${f2(s.b)} = <strong>${fN(s.res)}</strong></div>`).join('')}</div>` : ''}
            <div style="display:flex; justify-content:center; gap:8px;">
              <button type="button" class="btn btn-secondary" ${!stuCeb.steps.length ? 'disabled' : ''} onclick="undoStuCeb()">↩️ Annuler</button>
              <button type="button" class="btn btn-secondary" ${!stuCeb.steps.length ? 'disabled' : ''} onclick="stuCeb.plates=stuCeb.init.map(v=>({val:v,used:false})); stuCeb.steps=[]; stuCeb.selA=null; stuCeb.selOp=null; renderDefisPanel();">↺ Effacer</button>
            </div>
            ${stuCeb.showSol ? `<div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:10px; padding:9px 12px; font-size:0.83rem; font-weight:700; color:#312e81;">${stuCeb.sol}</div>` : ''}
          </div>`;
      } else if (defisSubTab === 'trouve_erreur' && !_accModOk('trouve_erreur')) {
        inner = _accLockedBoxHtml('🕵️', 'Trouve l’erreur — Bientôt en classe', 'Ton professeur n’a pas encore activé cet atelier pour ta classe.');
      } else if (defisSubTab === 'trouve_erreur') {
        if (!stuErrGame.cur) nextStuErrCopy();
        const cur = stuErrGame.cur;
        inner = `
          <div class="boss-card" style="align-items:center; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; width:100%;">
              <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                <strong style="font-size:0.9rem;">🕵️ Trouve l'erreur !</strong>
                <select class="auto-select" style="padding:5px 9px;" onchange="nextStuErrCopy(this.value)">
                  <option value="all" ${stuErrGame.chFilter === 'all' ? 'selected' : ''}>🔀 Chapitres débloqués</option>
                  ${(CHAPTERS || []).map(ch => {
                    const ok = _accChOk(ch.id);
                    return `<option value="${ch.id}" ${stuErrGame.chFilter === ch.id ? 'selected' : ''} ${ok ? '' : 'disabled'}>${ok ? '' : '🔒 '}${ch.tag} — ${escapeHtml(ch.title)}${ok ? '' : ' (bientôt)'}</option>`;
                  }).join('')}
                </select>
                <span class="passport-pill">✅ ${stuErrGame.solved} / ${stuErrGame.tries} trouvées</span>
              </div>
              <button type="button" class="btn btn-secondary" onclick="nextStuErrCopy()">🎲 Autre copie</button>
            </div>
            ${cur ? `
              <div id="stuErrEnonceBox" style="width:100%; max-width:700px; text-align:left; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px 14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                  <div style="font-size:0.76rem; font-weight:900; color:#4f46e5; text-transform:uppercase;">${escapeHtml(cur.chapterLabel)} • ${stuErrGame.revealed ? escapeHtml(cur.title) : '🔎 Copie à analyser'}</div>
                  <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#stuErrEnonceBox', this)">🔊 Écouter</button>
                </div>
                <div style="font-size:0.95rem; font-weight:700; margin-top:4px;">${cur.enonce}</div>
              </div>
              <div class="err-copy-sheet ${stuErrGame.revealed ? 'is-revealed' : ''}">
                <div style="font-size:0.8rem; font-weight:900; color:#92400e; margin-bottom:6px;">📝 Copie de ${escapeHtml(cur.studentName)} ${stuErrGame.lines.length ? '(👆 clique directement sur la ligne fausse !)' : '(identifie son piège ci-dessous !)'} :</div>
                ${stuErrGame.lines.length ? `
                  <div style="display:flex; flex-direction:column; gap:6px;">
                    ${stuErrGame.lines.map((lnHtml, lIdx) => {
                      const isWrong = (lIdx === stuErrGame.wrongIdx);
                      const isPicked = (lIdx === stuErrGame.clickedIdx);
                      let cls = 'err-pick-line';
                      if (stuErrGame.revealed) {
                        if (isWrong) cls += ' is-faulty';
                        else if (isPicked) cls += ' is-wrong-pick';
                      }
                      return `<button type="button" class="${cls}" ${stuErrGame.revealed ? 'disabled' : ''} onclick="pickStuErrLine(${lIdx})"><span class="err-line-num">${lIdx + 1}</span><span style="flex:1; text-align:left;">${lnHtml}</span></button>`;
                    }).join('')}
                  </div>
                ` : cur.copieHtml}
              </div>
              ${!stuErrGame.revealed ? `
                ${stuErrGame.quizChoices.length ? `
                  <div style="width:100%; max-width:700px; display:flex; flex-direction:column; gap:7px;">
                    <div style="font-size:0.82rem; font-weight:900; color:#312e81;">🎯 Quelle erreur a commise ${escapeHtml(cur.studentName)} ?</div>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:7px;">
                      ${stuErrGame.quizChoices.map(chTxt => `<button type="button" class="btn btn-secondary" style="padding:10px 12px; font-size:0.84rem; text-align:left; border:1.5px solid #cbd5e1;" onclick="pickStuErrDiagnostic('${escapeHtml(chTxt).replace(/'/g, "\\'")}')">🔎 ${escapeHtml(chTxt)}</button>`).join('')}
                    </div>
                  </div>
                ` : ''}
                <button type="button" class="btn btn-secondary" style="padding:7px 14px; font-size:0.82rem;" onclick="stuErrGame.revealed=true; _creditStuErrWin(false); renderDefisPanel();">👁️ Je donne ma langue au chat (voir la correction)</button>
              ` : `
                ${stuErrGame.autoOutcome ? `
                  <div style="width:100%; max-width:700px; padding:9px 13px; border-radius:11px; font-weight:900; font-size:0.9rem; ${stuErrGame.autoOutcome === 'ok' ? 'background:#dcfce7; color:#14532d; border:1.5px solid #22c55e;' : 'background:#fef2f2; color:#991b1b; border:1.5px solid #fca5a5;'}">
                    ${stuErrGame.autoOutcome === 'ok' ? '🎉 Exact ! Tu as démasqué l’erreur (+15 XP validés automatiquement) !' : '🔎 Pas tout à fait — regarde ci-dessous où se cachait l’erreur :'}
                  </div>` : ''}
                <div style="width:100%; max-width:700px; text-align:left; display:flex; flex-direction:column; gap:8px;">
                  <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:12px; padding:10px 14px; font-size:0.88rem; color:#991b1b;">
                    <strong>❌ L'erreur :</strong> ${cur.erreurHtml}
                  </div>
                  <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:12px; padding:10px 14px; font-size:0.88rem; color:#14532d;">
                    <strong>✅ Correction juste :</strong> ${cur.correctionHtml}
                    ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(cur.enonce, cur.correctionHtml, cur.erreurHtml, (cur.chapterLabel || '') + ' ' + (cur.chapterId || '')) : ''}
                  </div>
                  <div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:10px; padding:8px 12px; font-size:0.84rem; font-weight:700; color:#312e81;">
                    🧠 <strong>Réflexe anti-erreur :</strong> ${cur.reflexe}
                  </div>
                </div>
                <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                  <button type="button" class="btn btn-primary" style="padding:10px 22px;" onclick="nextStuErrCopy()">🎲 Copie suivante →</button>
                </div>`}
              ${stuErrGame.code ? `
                <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:center; margin-top:4px;">
                  <span style="font-family:monospace; font-weight:900; background:#f8fafc; border:1px dashed #4f46e5; padding:4px 10px; border-radius:8px; font-size:0.82rem;">${escapeHtml(stuErrGame.code)}</span>
                  <button type="button" class="btn btn-secondary" id="btnCopyErrCode" style="padding:4px 10px; font-size:0.78rem;" onclick="copyStuErrCode()">📋 Copier mon code (Pronote)</button>
                </div>` : ''}
            ` : '<p>Aucune copie disponible.</p>'}
          </div>`;
      } else if (defisSubTab === 'belts' && !_accModOk('ceintures')) {
        inner = _accLockedBoxHtml('🥋', 'Ceintures de calcul — Bientôt en classe', 'Ton professeur n’a pas encore ouvert les Ceintures de calcul pour ta classe.');
      } else if (defisSubTab === 'belts') {
        const bMap = loadStudentBelts();
        const bObj = _findAnyStuBelt(stuBelt.beltId);
        const gamif = loadBeltGamif();
        if (stuBelt.phase === 'playing') {
          const cq = stuBelt.questions[stuBelt.idx];
          const isTrain = stuBelt.mode === 'train';
          const fb = stuBelt.lastTrainFeedback;
          inner = `
            <div class="auto-stage" style="border-top:5px solid ${bObj.border};">
              <div class="auto-meta-bar">
                <span>${bObj.emoji} <strong>${_formatStuBeltLabel(bObj)}</strong> ${isTrain ? '<span class="passport-pill" style="background:#e0f2fe; color:#0369a1;">🎯 Entraînement libre</span>' : '<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🏆 Passage officiel</span>'} • Q <strong>${stuBelt.idx + 1} / ${stuBelt.questions.length || 10}</strong></span>
                <div style="display:flex; align-items:center; gap:8px;">
                  ${stuBelt.combo >= 3 ? `<span class="combo-pill">🔥 Série ×${stuBelt.combo}</span>` : ''}
                  ${isTrain ? `<span style="font-size:0.84rem; font-weight:800; color:#0369a1;">Sans chrono</span>` : `<span>⏳ <strong id="stuBeltClock" style="font-family:monospace; font-size:1.05rem;">${formatChrono(stuBelt.remSec)}</strong></span>`}
                  <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="stopStuBeltTimer(); stuBelt.phase='list'; syncStudentCalcLock(); renderDefisPanel();">✕ Quitter</button>
                </div>
              </div>
              <div class="auto-progress-bar"><div class="auto-progress-fill" style="width:${Math.round((stuBelt.idx / (stuBelt.questions.length || 10)) * 100)}%;"></div></div>
              <div style="font-size:0.8rem; font-weight:800; color:${bObj.color};">${isTrain ? 'Mode Entraînement : correction immédiate après chaque calcul pour bien comprendre' : `Sans calculatrice • ⏳ Chrono : ${typeof window.formatBeltDurLabel === 'function' ? window.formatBeltDurLabel(stuBelt.durationSec) : formatChrono(stuBelt.durationSec)} • Seuil : ${stuBelt.passScore || 8} / ${stuBelt.questions.length || 10}`}</div>
              <div class="auto-question-box">${typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(cq.q) : cq.q}</div>
              ${fb ? `
                <div class="train-fb-box" style="background:${fb.ok ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${fb.ok ? '#22c55e' : '#ef4444'}; color:${fb.ok ? '#14532d' : '#991b1b'};">
                  <div style="font-weight:900; font-size:1rem;">${fb.ok ? '✅ Bravo, bonne réponse !' : `❌ Pas tout à fait — Réponse attendue : ${fb.a}`}</div>
                  ${fb.diag ? (typeof window.renderDiagRepairCard === 'function' ? window.renderDiagRepairCard(fb.diag, 'margin-top:4px;') : `<div class="ph-diag-card" style="margin-top:4px;"><strong>🔎 Diagnostic (${escapeHtml(fb.diag.tag)}) :</strong> ${escapeHtml(fb.diag.msg)}</div>`) : ''}
                  ${fb.explain ? `<div style="font-size:0.84rem; font-weight:700; color:#334155;">💡 ${typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(fb.explain) : fb.explain}</div>` : ''}
                  ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(cq.q, fb.expected || '', fb.explain || '', bObj ? bObj.name : '', { compact: true }) : ''}
                  ${fb.missingNote ? `<div class="unit-reminder-pill">${escapeHtml(fb.missingNote)}</div>` : ''}
                  <div style="display:flex; justify-content:flex-end; margin-top:4px;">
                    <button type="button" class="btn btn-primary" onclick="nextStuBeltTrainStep()">Question suivante →</button>
                  </div>
                </div>
              ` : (cq.quickChoices && cq.quickChoices.length ? `
                <div class="duel-opts-grid" style="width:100%; max-width:560px;">
                  ${cq.quickChoices.map(opt => `<button type="button" class="duel-opt" onclick="submitStuBeltAnswer(false, this.dataset.val)" data-val="${escapeHtml(typeof extractMathPlainText === 'function' ? extractMathPlainText(opt) : opt)}">${opt}</button>`).join('')}
                </div>
                <button type="button" class="btn btn-secondary" style="padding:5px 12px; font-size:0.8rem;" onclick="submitStuBeltAnswer(true)">Passer →</button>
              ` : `
                <div class="auto-draft-row">
                  <input type="text" id="stuBeltInput" class="auto-draft-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ta réponse (ex : −12, 3/4, 10^5, 5x)…" onkeydown="if(event.key==='Enter') submitStuBeltAnswer(false);">
                  <button type="button" class="btn btn-primary" onclick="submitStuBeltAnswer(false)">Valider →</button>
                  <button type="button" class="btn btn-secondary" onclick="submitStuBeltAnswer(true)">Passer</button>
                </div>
                <div class="ph-zap-helper-row">
                  <button type="button" class="ph-idk-link" onclick="submitStuBeltAnswer(true)">Je ne sais pas</button>
                  ${isTrain ? `<button type="button" class="ph-ex-help-btn" onclick="window.openWorkedExampleDrawer && window.openWorkedExampleDrawer({ kind: 'belt', beltId: stuBelt.beltId, label: _formatStuBeltLabel(_findAnyStuBelt(stuBelt.beltId)), currentQ: stuBelt.questions[stuBelt.idx].q })">❓ Exemple corrigé</button>` : ''}
                </div>
                <div class="free-keypad" style="justify-content:center; margin-top:2px;">
                  ${['−', ',', '/', '^', '²', 'x', '='].map(k => `<button type="button" class="free-key-btn" onclick="window.freeKeyInsert && window.freeKeyInsert('stuBeltInput','${k}')">${k}</button>`).join('')}
                  <button type="button" class="free-key-btn is-del" onclick="window.freeKeyBackspace && window.freeKeyBackspace('stuBeltInput')">⌫</button>
                </div>
              `)}
            </div>`;
          if (!fb) setTimeout(() => { const inp = document.getElementById('stuBeltInput'); if (inp) inp.focus(); }, 25);
        } else if (stuBelt.phase === 'summary') {
          const isTrain = stuBelt.mode === 'train';
          const earnedObjs = (stuBelt.earnedBadges || []).map(id => BELT_BADGES_DEF.find(x => x.id === id)).filter(Boolean);
          inner = `
            <div class="auto-stage" style="background:${isTrain ? '#f0f9ff' : (stuBelt.passed ? 'linear-gradient(135deg,#f0fdf4,#fef9c3)' : '#fef2f2')}; border:2px solid ${isTrain ? '#0284c7' : (stuBelt.passed ? '#16a34a' : '#fca5a5')};">
              <div style="font-size:1.42rem; font-weight:900; color:${isTrain ? '#0369a1' : (stuBelt.passed ? '#14532d' : '#991b1b')};">
                ${isTrain ? `🎯 Entraînement terminé — ${bObj.emoji} ${_formatStuBeltLabel(bObj)}` : (stuBelt.passed ? `🎉 ${bObj.emoji} ${_formatStuBeltLabel(bObj)} VALIDÉE !` : `💪 ${_formatStuBeltLabel(bObj)} : encore un petit effort !`)}
              </div>
              <div style="font-size:1rem; font-weight:800;">
                Score : <strong>${stuBelt.ok} / ${stuBelt.questions.length || 10}</strong>
                ${stuBelt.maxCombo >= 3 ? ` &nbsp;•&nbsp; <span class="combo-pill">🔥 Meilleur combo ×${stuBelt.maxCombo}</span>` : ''}
                ${!isTrain ? ` &nbsp;•&nbsp; Temps : ${formatChrono(stuBelt.elapsedSec)}` : ''}
              </div>
              ${earnedObjs.length ? `
                <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center;">
                  ${earnedObjs.map(bd => `<span class="gamif-badge-chip is-unlocked" title="${escapeHtml(bd.desc)}">${bd.emoji} <strong>${bd.name}</strong></span>`).join('')}
                </div>` : ''}
              ${!isTrain && stuBelt.code ? `<div class="auto-code-box">${escapeHtml(stuBelt.code)}</div>` : ''}
              <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
                ${!isTrain && stuBelt.code ? `<button type="button" class="btn btn-primary" id="btnCopyBeltCode" onclick="copyStuBeltCode()">📋 Copier mon code (Pronote)</button>` : ''}
                ${stuBelt.passed ? `<button type="button" class="btn btn-success" onclick="openBeltDiplomaModal('${bObj.id}')">🏅 Voir mon Diplôme</button>` : ''}
                ${isTrain ? `<button type="button" class="btn btn-primary" onclick="startStudentBelt('${bObj.id}', 'exam')">🏆 Passer l’officiel maintenant</button>` : ''}
                <button type="button" class="btn btn-secondary" onclick="window.openBeltTipsModal && window.openBeltTipsModal('${bObj.id}', true)">💡 Revoir les astuces</button>
                <button type="button" class="btn btn-secondary" onclick="startStudentBelt('${bObj.id}', '${isTrain ? 'train' : 'exam'}')">🔄 Recommencer</button>
                <button type="button" class="btn btn-secondary" onclick="stuBelt.phase='list'; renderDefisPanel();">🥋 Toutes les ceintures</button>
              </div>
              <div style="width:100%; max-width:640px; text-align:left; background:#fff; border:1px solid #cbd5e1; border-radius:10px; padding:10px 12px; font-size:0.82rem;">
                ${stuBelt.history.map((h, i) => `<div style="padding:5px 0; border-bottom:1px solid #f1f5f9;">${h.ok ? '✅' : '❌'} <strong>${i + 1}.</strong> ${h.q} → <strong>${h.a}</strong> ${!h.ok ? `<span style="color:#b91c1c;">(toi : ${escapeHtml(h.userVal)})</span>` : ''}${h.diag ? `<div style="margin-top:3px; font-size:0.76rem; color:#991b1b; background:#fef2f2; border-left:3px solid #dc2626; padding:3px 7px; border-radius:6px;"><strong>🔎 ${escapeHtml(h.diag.tag)} :</strong> ${escapeHtml(h.diag.msg)}</div>` : ''}${h.missingNote ? `<div class="unit-reminder-pill" style="margin-top:3px;">${escapeHtml(h.missingNote)}</div>` : ''}</div>`).join('')}
              </div>
            </div>`;
        } else {
          const allLevelsMeta = (window.BELT_LEVELS_META && window.BELT_LEVELS_META.length)
            ? window.BELT_LEVELS_META
            : [{ id: '4e', label: '4e', icon: '📕', title: 'Programme 4e + 3 DAN', sub: 'Parcours complet 4e', accent: '#4f46e5', bg: '#eef2ff', border: '#a5b4fc' }];
          if (!_isBeltLvlOk(stuBelt.level)) {
            const firstOkLvl = allLevelsMeta.find(l => _isBeltLvlOk(l.id));
            if (firstOkLvl) stuBelt.level = firstOkLvl.id;
          }
          const curLvlMeta = allLevelsMeta.find(l => l.id === stuBelt.level) || allLevelsMeta[allLevelsMeta.length - 1];
          const curBelts = _getStuBeltListForLevel(curLvlMeta.id);
          const lvlDoneN = curBelts.filter(b => !!bMap[b.id]).length;
          const totalDoneAll = Object.keys(bMap).length;
          const lvlPct = curBelts.length ? Math.round((lvlDoneN / curBelts.length) * 100) : 0;
          const quests = getStudentQuestsList(gamif);
          const curTheme = applySavedStudentTheme();
          const beltTitle = getBeltTitleFromCount(totalDoneAll);

          inner = `
            <div class="boss-card">
              <div>
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                  <div style="font-size:1.08rem; font-weight:900; color:#1e1b4b;">🥋 Ceintures de Calcul — ${curLvlMeta.icon} ${escapeHtml(curLvlMeta.title)} (${lvlDoneN} / ${curBelts.length})</div>
                  <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <span class="passport-pill" style="background:#fef3c7; color:#92400e; font-weight:900;">${beltTitle} (${totalDoneAll} total)</span>
                    <span class="passport-pill" style="background:#eef2ff; color:#312e81; font-weight:900;">📈 ${lvlPct} %</span>
                  </div>
                </div>
                <div style="font-size:0.84rem; color:#475569; font-weight:600; margin-top:2px;">Choisis ton niveau de départ pour consolider tes bases (<strong>Tables 2–10 → CE2–CM1 → CM2 → 6e → 5e → 4e</strong>), entraîne-toi librement puis valide le <strong>Passage officiel</strong> !</div>

                <div class="belt-lvl-bar">
                  ${allLevelsMeta.map(lv => {
                    const lvOk = _isBeltLvlOk(lv.id);
                    const lvList = _getStuBeltListForLevel(lv.id);
                    const lvCnt = lvList.filter(b => !!bMap[b.id]).length;
                    const isAct = (lv.id === curLvlMeta.id);
                    return `<button type="button" onclick="selectStudentBeltLevel('${lv.id}')" class="belt-lvl-pill ${isAct ? 'is-active' : ''} ${lvOk ? '' : 'ph-locked-card'}" style="--lv-accent:${lv.accent}; --lv-bg:${lv.bg}; --lv-border:${lv.border};">
                      <span>${lvOk ? lv.icon : '🔒'} ${escapeHtml(lv.label)}</span>
                      <span class="belt-lvl-cnt">${lvCnt}/${lvList.length}</span>
                    </button>`;
                  }).join('')}
                </div>

                <div class="belt-lvl-banner" style="--lv-accent:${curLvlMeta.accent}; --lv-bg:${curLvlMeta.bg}; --lv-border:${curLvlMeta.border};">
                  ${curLvlMeta.icon} <strong>${escapeHtml(curLvlMeta.title)} :</strong> ${escapeHtml(curLvlMeta.sub)}
                </div>

                <div class="belt-progress-box">
                  <div class="belt-progress-track">
                    <div style="height:100%; width:${lvlPct}%; background:linear-gradient(90deg,#22c55e,#3b82f6,#f59e0b); transition:width 0.3s ease;"></div>
                  </div>
                  <div class="belt-mini-strip">
                    ${curBelts.map((b, idx) => {
                      const ok = !!bMap[b.id];
                      const isNext = !ok && (idx === 0 || !!bMap[curBelts[idx - 1].id]);
                      const shortLbl = b.shortName || b.name.replace('Ceinture ', '');
                      return `<button type="button" class="belt-mini-btn ${ok ? 'is-done' : (isNext ? 'is-next' : '')}" onclick="startStudentBelt('${b.id}', 'exam')" title="${_formatStuBeltLabel(b)}${ok ? ' — Validée (' + bMap[b.id].score + '/' + (b.nbQ || 10) + ')' : ''}" style="--b-border:${ok ? '#16a34a' : (isNext ? '#4f46e5' : b.border)}; --b-bg:${ok ? '#dcfce7' : (isNext ? '#eef2ff' : b.bg)}; --b-color:${ok ? '#166534' : b.color};">
                        <span style="font-size:1rem;">${ok ? '✅' : b.emoji}</span>
                        <span class="belt-mini-lbl">${escapeHtml(shortLbl)}</span>
                      </button>`;
                    }).join('')}
                  </div>
                </div>
              </div>

              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:10px;">
                <div class="gamif-panel">
                  <div style="font-size:0.86rem; font-weight:900; color:#1e1b4b;">🏅 Mes Badges de démarche (${Object.keys(gamif.badges || {}).length}/${BELT_BADGES_DEF.length})</div>
                  <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${BELT_BADGES_DEF.map(bd => {
                      const cnt = (gamif.badges && gamif.badges[bd.id]) || 0;
                      return `<span class="gamif-badge-chip ${cnt > 0 ? 'is-unlocked' : ''}" title="${escapeHtml(bd.desc)}">${bd.emoji} ${bd.name}${cnt > 1 ? ` ×${cnt}` : ''}</span>`;
                    }).join('')}
                  </div>
                  <div style="font-size:0.8rem; font-weight:900; color:#1e1b4b; margin-top:4px;">🎨 Thèmes du Portail (débloqués par tes ceintures) :</div>
                  <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${STU_THEMES.map(th => {
                      const unlocked = totalDoneAll >= th.req;
                      return `<button type="button" class="theme-chip-btn ${curTheme === th.id ? 'is-active' : ''} ${!unlocked ? 'is-locked' : ''}" onclick="selectStudentTheme('${th.id}')" title="${unlocked ? 'Activer le thème ' + th.name : 'Débloqué dès ' + th.req + ' ceintures validées'}">${th.emoji} ${th.name}${!unlocked ? ` (🔒 ${th.req})` : ''}</button>`;
                    }).join('')}
                  </div>
                </div>

                <div class="gamif-panel">
                  <div style="font-size:0.86rem; font-weight:900; color:#1e1b4b;">🎯 Mini-quêtes de progression</div>
                  <div style="display:flex; flex-direction:column; gap:6px;">
                    ${quests.map(q => `
                      <div class="quest-row ${q.done ? 'is-done' : ''}">
                        <span>${q.done ? '✅' : q.emoji} ${q.label}</span>
                        <span style="font-size:0.74rem; font-weight:900; white-space:nowrap;">${q.done ? 'Terminée !' : `${q.prog} • ${q.xp}`}</span>
                      </div>`).join('')}
                  </div>
                </div>
              </div>

              <div class="boss-grid">
                ${curBelts.map((b, i) => {
                  const okInfo = bMap[b.id];
                  const prevOk = i === 0 || !!bMap[curBelts[i - 1].id];
                  const uInfo = (b.level === '4e' && window.CALC_BELTS_UNIFIED) ? (window.CALC_BELTS_UNIFIED.find(x => x.id === b.id) || b) : b;
                  return `
                    <div class="boss-ch-tile ${okInfo ? 'beaten' : ''}" style="border-left:5px solid ${b.border}; background:${okInfo ? '#f0fdf4' : b.bg};">
                      <div style="display:flex; justify-content:space-between; width:100%; align-items:center; gap:6px; flex-wrap:wrap;">
                        <strong style="font-size:0.94rem; color:${b.color};">${b.emoji} ${_formatStuBeltLabel(b)}</strong>
                        <div style="display:inline-flex; align-items:center; gap:5px;">
                          <span style="font-size:0.69rem; font-weight:900; padding:2px 7px; border-radius:999px; background:#fff1f2; border:1px solid #fecdd3; color:#be123c;" title="Temps imparti pour le passage officiel">⏳ ${typeof window.formatBeltDurLabel === 'function' ? window.formatBeltDurLabel(uInfo.durationSec || b.durationSec || 180) : '3 min'} • ${uInfo.nbQ || b.nbQ || 10} Q</span>
                          <span style="font-size:0.74rem; font-weight:900; color:${okInfo ? '#15803d' : (prevOk ? '#4338ca' : '#64748b')};">${okInfo ? `✅ ${okInfo.score}/${uInfo.nbQ || b.nbQ || 10}` : (prevOk ? '▶ Prêt' : '🔓 Libre')}</span>
                        </div>
                      </div>
                      <div style="font-size:0.78rem; color:#475569; font-weight:600; text-align:left;">${uInfo.desc || b.desc}</div>
                      ${(uInfo.skills && uInfo.skills.length) ? `<div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:4px; text-align:left;">${uInfo.skills.map(s => `<span style="font-size:0.68rem; font-weight:800; padding:2px 6px; border-radius:999px; background:rgba(255,255,255,0.85); border:1px solid ${b.border}; color:${b.color};">${s}</span>`).join('')}</div>` : ''}
                      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; width:100%; margin-top:6px; padding-top:6px; border-top:1px dashed rgba(148,163,184,0.45); gap:5px;">
                        <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.72rem;" onclick="window.openBeltTipsModal && window.openBeltTipsModal('${b.id}', true);">💡 Astuces</button>
                        <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.72rem; background:#e0f2fe; color:#0369a1; border-color:#7dd3fc;" onclick="startStudentBelt('${b.id}', 'train');">🎯 Entraîner</button>
                        ${okInfo ? `<button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.72rem; background:#fef9c3; color:#854d0e; border-color:#facc15;" onclick="openBeltDiplomaModal('${b.id}');">🏅 Diplôme</button>` : ''}
                        <button type="button" class="btn btn-primary" style="padding:3px 9px; font-size:0.72rem;" onclick="startStudentBelt('${b.id}', 'exam');">🏆 Passer</button>
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </div>`;
        }
      } else if (defisSubTab === 'fc_swipe') {
        inner = `
          <div class="boss-card" style="align-items:center; gap:12px;">
            <div class="stu-merge-switch" style="width:100%;">
              <strong style="font-size:0.84rem; color:#312e81;">🃏 Mode de Flashcards :</strong>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='fc_swipe'; renderDefisPanel();">⚡ Swipe Anki (60 formules)</button>
                <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='flashcards'; if(!stuFc.total) initStuFlashcards(); else renderDefisPanel();">🃏 Flashcards 3D (76)</button>
              </div>
            </div>
            <div id="stuSwipeFcWrap" style="width:100%; display:flex; flex-direction:column; gap:11px; align-items:center;"></div>
          </div>`;
        setTimeout(() => { if (window.PH_SWIPE_FC && window.PH_SWIPE_FC.render) window.PH_SWIPE_FC.render(); }, 15);
      } else if (defisSubTab === 'flashcards') {
        if (!stuFc.total) initStuFlashcards();
        const cur = stuFc.queue[0];
        const chObj = cur ? (CHAPTERS || []).find(c => c.id === cur.ch) : null;
        inner = `
          <div class="boss-card" style="align-items:center; gap:14px;">
            <div class="stu-merge-switch" style="width:100%;">
              <strong style="font-size:0.84rem; color:#312e81;">🃏 Mode de Flashcards :</strong>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='fc_swipe'; renderDefisPanel();">⚡ Swipe Anki (60 formules)</button>
                <button type="button" class="btn btn-primary" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='flashcards'; renderDefisPanel();">🃏 Flashcards 3D (76)</button>
              </div>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; width:100%;">
              <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                <strong style="font-size:0.9rem;">🃏 Flashcards 3D :</strong>
                <select class="auto-select" style="padding:5px 9px;" onchange="initStuFlashcards(this.value)">
                  <option value="all" ${stuFc.chFilter === 'all' ? 'selected' : ''}>🔀 Mix 4e (12 cartes tirées sur 76)</option>
                  <option value="review" ${stuFc.chFilter === 'review' ? 'selected' : ''}>🔴 Uniquement « À revoir / Non maîtrisées »</option>
                  ${(CHAPTERS || []).map(ch => {
                    const ok = _accChOk(ch.id);
                    return `<option value="${ch.id}" ${stuFc.chFilter === ch.id ? 'selected' : ''} ${ok ? '' : 'disabled'}>${ok ? '' : '🔒 '}${ch.tag} — ${escapeHtml(ch.title)}${ok ? '' : ' (bientôt)'}</option>`;
                  }).join('')}
                </select>
                <span class="passport-pill" style="background:#dcfce7; color:#166534;">✅ Maîtrisées : ${stuFc.mastered} / ${stuFc.total}</span>
              </div>
              <button type="button" class="btn btn-secondary" onclick="initStuFlashcards()">🎲 Nouveau paquet</button>
            </div>
            ${stuFc.done ? `
              <div style="text-align:center; padding:22px; display:flex; flex-direction:column; gap:10px; align-items:center;">
                <div style="font-size:2.6rem;">🎉</div>
                <div style="font-size:1.2rem; font-weight:900; color:#15803d;">Paquet 100 % maîtrisé (${stuFc.total}/${stuFc.total} cartes • +25 XP) !</div>
                <button type="button" class="btn btn-primary" onclick="initStuFlashcards()">🔄 Nouveau paquet de révision</button>
              </div>
            ` : (cur ? `
              <div class="fc3d-scene" onclick="stuFc.flipped=!stuFc.flipped; renderDefisPanel();" title="Clique sur la carte pour la retourner">
                <div class="fc3d-card ${stuFc.flipped ? 'flipped' : ''}">
                  <div class="fc3d-face fc3d-front">
                    <span class="passport-pill" style="background:#eef2ff; color:#3730a3;">${chObj ? `${escapeHtml(chObj.tag)} — ${escapeHtml(chObj.title)}` : 'Cours 4e'}</span>
                    <div style="font-size:1.18rem; font-weight:900; line-height:1.4;">${typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(cur.q) : cur.q}</div>
                    <div style="font-size:0.78rem; color:#64748b; font-weight:700;">👆 Clique sur la carte pour retourner et voir la réponse</div>
                  </div>
                  <div class="fc3d-face fc3d-back">
                    <span class="passport-pill" style="background:#16a34a; color:#ffffff;">✅ Réponse attendue</span>
                    <div style="font-size:1.12rem; font-weight:800; line-height:1.45;">${typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(cur.a) : cur.a}</div>
                  </div>
                </div>
              </div>
              <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                ${!stuFc.flipped
                  ? `<button type="button" class="btn btn-primary" onclick="stuFc.flipped=true; renderDefisPanel();">🔄 Retourner la carte</button>`
                  : `<button type="button" class="btn btn-danger" onclick="rateStuFlashcard(1)">🔴 À revoir</button>
                     <button type="button" class="btn btn-secondary" style="background:#fef3c7; color:#92400e; border-color:#f59e0b;" onclick="rateStuFlashcard(2)">🟠 Presque</button>
                     <button type="button" class="btn btn-success" onclick="rateStuFlashcard(3)">🟢 Maîtrisé</button>
                     <button type="button" class="btn btn-secondary" onclick="window.speakFrMath && window.speakFrMath(stuFc.queue[0] ? (stuFc.queue[0].q + ' . ' + stuFc.queue[0].a) : '', this)">🔊 Écouter</button>`}
              </div>
            ` : '')}
          </div>`;
      } else if (defisSubTab === 'enigma') {
        if (typeof renderStudentEnigmaHtml === 'function') {
          inner = renderStudentEnigmaHtml();
        } else {
          inner = `<div class="boss-card" style="text-align:center; padding:22px; font-weight:800; color:#475569;">⏳ Chargement de l’Énigme de la semaine…</div>`;
          if (window.PH_LAZY && window.PH_LAZY.ensureBundleOutils) window.PH_LAZY.ensureBundleOutils().then(() => renderDefisPanel());
        }
      } else if (defisSubTab === 'balance') {
        inner = `<div class="boss-card"><div id="stuBalWrap" style="display:flex; flex-direction:column; gap:12px;"></div></div>`;
        setTimeout(() => { if (typeof window.startBalanceEq === 'function') window.startBalanceEq(true, 'stuBalWrap'); }, 15);
      } else if (defisSubTab === 'copieerr') {
        inner = `<div class="boss-card"><div id="stuCopyErrWrap" style="display:flex; flex-direction:column; gap:12px;"></div></div>`;
        setTimeout(() => { if (typeof window.startCopyErr === 'function') window.startCopyErr(true, 'stuCopyErrWrap'); }, 15);
      } else if (defisSubTab === 'tachecomp') {
        inner = `<div class="boss-card"><div id="stuTcxWrap" style="display:flex; flex-direction:column; gap:12px;"></div></div>`;
        setTimeout(() => { if (typeof window.renderTcxUI === 'function') window.renderTcxUI(); }, 15);
      } else if (defisSubTab === 'vraifaux') {
        inner = `<div class="boss-card"><div id="stuVfxWrap" style="display:flex; flex-direction:column; gap:12px;"></div></div>`;
        setTimeout(() => { if (typeof window.startVfxGame === 'function') window.startVfxGame(true, 'stuVfxWrap'); }, 15);
      } else if (defisSubTab === 'minibrevet') {
        inner = `<div class="boss-card"><div id="stuMiniBrevetWrap" style="display:flex; flex-direction:column; gap:12px;"></div></div>`;
        setTimeout(() => { if (window.PH_MINI_BREVET && window.PH_MINI_BREVET.render) window.PH_MINI_BREVET.render(); }, 15);
      } else if (defisSubTab === 'dsblanc') {
        inner = `<div class="boss-card"><div id="stuDsbWrap" style="display:flex; flex-direction:column; gap:12px;"></div></div>`;
        setTimeout(() => { if (typeof window.renderDsbUI === 'function') window.renderDsbUI(); }, 15);
      } else if (defisSubTab === 'prepds') {
        inner = `<div class="boss-card"><div id="stuPrepDsWrap" style="display:flex; flex-direction:column; gap:12px;"></div></div>`;
        setTimeout(() => { if (typeof window.renderPrepDsUI === 'function') window.renderPrepDsUI('stuPrepDsWrap'); }, 15);
      } else if (defisSubTab === 'pieges') {
        inner = `<div class="boss-card"><div id="stuDiagWrap" style="display:flex; flex-direction:column; gap:12px;"></div></div>`;
        setTimeout(() => { if (typeof window.renderDiagUI === 'function') window.renderDiagUI(); }, 15);
      } else if (defisSubTab === 'redaction' && !_accModOk('redaction')) {
        inner = _accLockedBoxHtml('✍️', 'Rédaction guidée — Bientôt en classe', 'Ton professeur n’a pas encore ouvert cet atelier pour ta classe.');
      } else if (defisSubTab === 'redaction') {
        inner = `<div class="boss-card"><div id="stuRedacWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => { if (typeof window.startRedaction === 'function') window.startRedaction(null, true, 'stuRedacWrap'); }, 15);
      } else if (defisSubTab === 'scratch') {
        inner = `<div class="boss-card"><div id="stuScratchWrap" style="display:flex; flex-direction:column; gap:12px;"><div style="text-align:center; padding:18px; font-weight:800; color:#475569;">⏳ Chargement des Blocs Scratch…</div></div></div>`;
        const _runScr = () => {
          if (typeof loadScratchChallenge === 'function') {
            scratchOrdState.targetId = 'stuScratchWrap';
            scratchOrdState.isStudent = true;
            if (!scratchOrdState.order.length) loadScratchChallenge(0, true, 'stuScratchWrap');
            else renderScratchOrderUI();
          }
        };
        setTimeout(() => {
          if (typeof loadScratchChallenge === 'function') _runScr();
          else if (window.PH_LAZY && window.PH_LAZY.ensureBundleOutils) window.PH_LAZY.ensureBundleOutils().then(_runScr);
        }, 15);
      } else if (defisSubTab === 'scratch_tortue') {
        inner = `<div class="boss-card"><div id="stuScratchTurtleWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => { if (window.PH_SCRATCH_TURTLE && window.PH_SCRATCH_TURTLE.render) window.PH_SCRATCH_TURTLE.render('stuScratchTurtleWrap'); }, 15);
      } else if (defisSubTab === 'reperage') {
        inner = `<div class="boss-card"><div id="stuReperageWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => { if (window.PH_REPERAGE_278 && window.PH_REPERAGE_278.render) window.PH_REPERAGE_278.render('stuReperageWrap'); }, 15);
      } else if (defisSubTab === 'motus') {
        inner = `<div class="boss-card"><div id="stuMotusWrap" class="motus-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_MOTUS_281 && window.PH_MOTUS_281.render) window.PH_MOTUS_281.render('stuMotusWrap'); }, 15);
      } else if (defisSubTab === 'bataille_frac') {
        inner = `<div class="boss-card"><div id="stuBatailleFracWrap" class="bf-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_BAT_FRAC && window.PH_BAT_FRAC.render) window.PH_BAT_FRAC.render('stuBatailleFracWrap'); }, 15);
      } else if (defisSubTab === 'barres_ch19') {
        inner = `<div class="boss-card"><div id="stuBarresWrap" class="br-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_BARRES_290 && window.PH_BARRES_290.render) window.PH_BARRES_290.render('stuBarresWrap'); }, 15);
      } else if (defisSubTab === 'fonctions_ch16') {
        inner = `<div class="boss-card"><div id="stuFonctionsWrap" class="fn-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_FONCTIONS_294 && window.PH_FONCTIONS_294.render) window.PH_FONCTIONS_294.render('stuFonctionsWrap'); }, 15);
      } else if (defisSubTab === 'cercle_ch17') {
        inner = `<div class="boss-card"><div id="stuCercleWrap" class="cc-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_CERCLE_294 && window.PH_CERCLE_294.render) window.PH_CERCLE_294.render('stuCercleWrap'); }, 15);
      } else if (defisSubTab === 'vitesse_ch13') {
        inner = `<div class="boss-card"><div id="stuVitesseWrap" class="vt-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_VITESSE_300 && window.PH_VITESSE_300.render) window.PH_VITESSE_300.render('stuVitesseWrap'); }, 15);
      } else if (defisSubTab === 'triangles_ch15') {
        inner = `<div class="boss-card"><div id="stuTrianglesWrap" class="te-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_TRIANGLES_300 && window.PH_TRIANGLES_300.render) window.PH_TRIANGLES_300.render('stuTrianglesWrap'); }, 15);
      } else if (defisSubTab === 'probas_ch09') {
        inner = `<div class="boss-card"><div id="stuProbasWrap" class="pr-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_PROBAS_304 && window.PH_PROBAS_304.render) window.PH_PROBAS_304.render('stuProbasWrap'); }, 15);
      } else if (defisSubTab === 'volumes_ch10') {
        inner = `<div class="boss-card"><div id="stuVolumesWrap" class="vl-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_VOLUMES_304 && window.PH_VOLUMES_304.render) window.PH_VOLUMES_304.render('stuVolumesWrap'); }, 15);
      } else if (defisSubTab === 'stats_ch08') {
        inner = `<div class="boss-card"><div id="stuStatsWrap" class="st-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_STATS_308 && window.PH_STATS_308.render) window.PH_STATS_308.render('stuStatsWrap'); }, 15);
      } else if (defisSubTab === 'arith_ch14') {
        inner = `<div class="boss-card"><div id="stuArithWrap" class="ar-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_ARITH_312 && window.PH_ARITH_312.render) window.PH_ARITH_312.render('stuArithWrap'); }, 15);
      } else if (defisSubTab === 'puissances_ch06') {
        inner = `<div class="boss-card"><div id="stuPuissancesWrap" class="ps-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_PUISSANCES_320 && window.PH_PUISSANCES_320.render) window.PH_PUISSANCES_320.render('stuPuissancesWrap'); }, 15);
      } else if (defisSubTab === 'cosinus_ch11') {
        inner = `<div class="boss-card"><div id="stuCosinusWrap" class="co-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_COSINUS_320 && window.PH_COSINUS_320.render) window.PH_COSINUS_320.render('stuCosinusWrap'); }, 15);
      } else if (defisSubTab === 'prop_ch01') {
        inner = `<div class="boss-card"><div id="stuPropWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_PROP_325 && window.PH_PROP_325.render) window.PH_PROP_325.render('stuPropWrap'); }, 15);
      } else if (defisSubTab === 'pythagore_ch02') {
        inner = `<div class="boss-card"><div id="stuPythagoreWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_PYTHAGORE_325 && window.PH_PYTHAGORE_325.render) window.PH_PYTHAGORE_325.render('stuPythagoreWrap'); }, 15);
      } else if (defisSubTab === 'relatifs_ch03') {
        inner = `<div class="boss-card"><div id="stuRelatifsWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_RELATIFS_325 && window.PH_RELATIFS_325.render) window.PH_RELATIFS_325.render('stuRelatifsWrap'); }, 15);
      } else if (defisSubTab === 'litteral_ch05') {
        inner = `<div class="boss-card"><div id="stuLitteralWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_LITTERAL_325 && window.PH_LITTERAL_325.render) window.PH_LITTERAL_325.render('stuLitteralWrap'); }, 15);
      } else if (defisSubTab === 'thales_ch07') {
        inner = `<div class="boss-card"><div id="stuThalesWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_THALES_325 && window.PH_THALES_325.render) window.PH_THALES_325.render('stuThalesWrap'); }, 15);
      } else if (defisSubTab === 'studio_dnl') {
        inner = `<div class="boss-card"><div id="stuStudioDnlWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_STUDIO_DNL_330 && window.PH_STUDIO_DNL_330.render) window.PH_STUDIO_DNL_330.render('stuStudioDnlWrap'); }, 15);
      } else if (defisSubTab === 'passerelle_dnb') {
        inner = `<div class="boss-card"><div id="stuPasserelleWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_PASSERELLE_340 && window.PH_PASSERELLE_340.render) window.PH_PASSERELLE_340.render('stuPasserelleWrap'); }, 15);
      } else if (defisSubTab === 'solveur_4e') {
        inner = `<div class="boss-card"><div id="stuSolveurWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_SOLVEUR_345 && window.PH_SOLVEUR_345.render) window.PH_SOLVEUR_345.render('stuSolveurWrap'); }, 15);
      } else if (defisSubTab === 'formules_4e') {
        inner = `<div class="boss-card"><div id="stuFormulesWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_FORMULES_345 && window.PH_FORMULES_345.render) window.PH_FORMULES_345.render('stuFormulesWrap'); }, 15);
      } else if (defisSubTab === 'geo_const') {
        inner = `<div class="boss-card"><div id="stuGeoConstWrap" class="d325-wrap"></div></div>`;
        setTimeout(() => { if (window.PH_GEO_CONST_350 && window.PH_GEO_CONST_350.render) window.PH_GEO_CONST_350.render('stuGeoConstWrap'); }, 15);
      } else if (defisSubTab === 'tableur') {
        inner = `<div class="boss-card"><div id="stuTableurWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => { if (window.PH_ATELIERS_237 && window.PH_ATELIERS_237.renderTableur) window.PH_ATELIERS_237.renderTableur('stuTableurWrap'); }, 15);
      } else if (defisSubTab === 'decortiquer') {
        inner = `<div class="boss-card"><div id="stuDecortWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => { if (window.PH_ATELIERS_237 && window.PH_ATELIERS_237.renderDecortiquer) window.PH_ATELIERS_237.renderDecortiquer('stuDecortWrap'); }, 15);
      } else if (defisSubTab === 'codages') {
        inner = `<div class="boss-card"><div id="stuCodagesWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => { if (window.PH_V241 && window.PH_V241.renderCodages) window.PH_V241.renderCodages('stuCodagesWrap'); }, 15);
      } else if (defisSubTab === 'oral_studio') {
        inner = `<div class="boss-card"><div id="stuOralWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => { if (window.PH_V241 && window.PH_V241.renderOral) window.PH_V241.renderOral('stuOralWrap'); }, 15);
      } else if (defisSubTab === 'prereq') {
        inner = `<div class="boss-card"><div id="stuPrereqWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => { if (window.PH_V245 && window.PH_V245.renderPrereq) window.PH_V245.renderPrereq('stuPrereqWrap'); }, 15);
      } else if (defisSubTab === 'dnl') {
        inner = `<div class="boss-card"><div id="stuDnlWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => {
          if (window.PH_ATELIERS_237 && window.PH_ATELIERS_237.renderDnlV2) {
            window.PH_ATELIERS_237.renderDnlV2('stuDnlWrap');
          } else if (typeof startDnlSeries === 'function') {
            dnlState.targetId = 'stuDnlWrap'; dnlState.isStudent = true;
            if (!dnlState.questions.length) startDnlSeries('all', true, 'stuDnlWrap'); else renderDnlUI();
          }
        }, 15);
      } else if (defisSubTab === 'taches') {
        inner = `<div class="boss-card"><div id="stuTachesWrap" style="display:flex; flex-direction:column; gap:12px;"><div style="text-align:center; padding:18px; font-weight:800; color:#475569;">⏳ Chargement des Tâches Complexes…</div></div></div>`;
        const _runTc = () => { if (typeof tcState !== 'undefined') { tcState.isStudent = true; if (typeof renderComplexTasksUI === 'function') renderComplexTasksUI('stuTachesWrap'); } };
        setTimeout(() => {
          if (typeof renderComplexTasksUI === 'function') _runTc();
          else if (window.PH_LAZY && window.PH_LAZY.ensureBundleOutils) window.PH_LAZY.ensureBundleOutils().then(_runTc);
        }, 15);
      } else if (defisSubTab === 'dictation') {
        inner = `<div class="boss-card"><div id="stuDictationWrap"><div style="text-align:center; padding:18px; font-weight:800; color:#475569;">⏳ Chargement du Calcul Dicté Audio…</div></div></div>`;
        const _runDict = () => { if (typeof dictState !== 'undefined') { dictState.targetElId = 'stuDictationWrap'; dictState.isStudent = true; if (typeof renderDictationUI === 'function') renderDictationUI(); } };
        setTimeout(() => {
          if (typeof renderDictationUI === 'function') _runDict();
          else if (window.PH_LAZY && window.PH_LAZY.ensureBundleOutils) window.PH_LAZY.ensureBundleOutils().then(_runDict);
        }, 15);
      } else if (defisSubTab === 'calc') {
        inner = `<div class="boss-card"><div id="stuCalcMissionsWrap" style="display:flex; flex-direction:column; gap:11px;"></div></div>`;
        setTimeout(() => { if (window.PH_ATELIERS_237 && window.PH_ATELIERS_237.renderCalcMissions) window.PH_ATELIERS_237.renderCalcMissions('stuCalcMissionsWrap'); }, 15);
      } else {
        const badges = computeStudentBadges();
        const unlockedN = badges.filter(b => b.ok).length;
        const objMap = loadStudentObjectifsMap();
        const domainScores = computeStudentDomainScores();
        inner = `
          ${typeof window.renderUnifiedTrophyRoomHtml === 'function' ? window.renderUnifiedTrophyRoomHtml() : ''}
          <div class="boss-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <div style="font-size:1.04rem; font-weight:900; color:#1e1b4b;">${window.__stuRadarMode === 'socle6' ? '🎓 Mes 6 Compétences du Socle (LSU)' : '📊 Mon Profil Radar 4<sup>e</sup> (5 grands domaines)'}</div>
                <div style="display:inline-flex; gap:4px;">
                  <button type="button" class="btn ${window.__stuRadarMode !== 'socle6' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.75rem;" onclick="window.__stuRadarMode='domains'; renderDefisPanel();">📊 5 Domaines</button>
                  <button type="button" class="btn ${window.__stuRadarMode === 'socle6' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.75rem;" onclick="window.__stuRadarMode='socle6'; renderDefisPanel();">🎓 6 Compétences</button>
                </div>
              </div>
              <button type="button" class="btn btn-primary" style="padding:6px 13px; font-size:0.82rem;" onclick="printStudentBilanCertificate()">🖨️ Imprimer mon Bilan / Diplôme</button>
            </div>
            ${window.__stuRadarMode === 'socle6' && window.PH_SOCLE6 && window.PH_SOCLE6.renderWidgetHtml
              ? window.PH_SOCLE6.renderWidgetHtml()
              : `<div class="radar-layout">
                  <div>${buildStudentRadarSvg(domainScores)}</div>
                  <div style="display:flex; flex-direction:column; gap:8px;">
                    ${domainScores.map(d => `
                      <div>
                        <div style="display:flex; justify-content:space-between; font-size:0.83rem; font-weight:800; color:#1e293b;">
                          <span>${escapeHtml(d.label)}</span><span style="color:#4f46e5;">${d.pct} %</span>
                        </div>
                        <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin-top:3px;">
                          <div style="height:100%; width:${d.pct}%; background:linear-gradient(90deg,#6366f1,#22c55e);"></div>
                        </div>
                      </div>`).join('')}
                  </div>
                </div>`}
          </div>
          <div class="boss-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div style="font-size:1.02rem; font-weight:900; color:#1e1b4b;">🏅 Mes 14 Badges de persévérance &amp; de maîtrise (${unlockedN} / ${badges.length})</div>
              <span class="passport-pill" style="background:#fef3c7; color:#92400e;">👑 ${beatenCount} / 19 Boss vaincus</span>
            </div>
            <div class="badges-grid">
              ${badges.map(b => `
                <div class="badge-tile ${b.ok ? 'unlocked' : ''}">
                  <span style="font-size:1.6rem;">${b.icon}</span>
                  <div>
                    <div style="font-size:0.84rem; font-weight:900; color:#0f172a;">${b.name} ${b.ok ? '✅' : '🔒'}</div>
                    <div style="font-size:0.74rem; color:#475569; font-weight:600;">${b.desc}</div>
                  </div>
                </div>`).join('')}
            </div>
          </div>
          <div class="boss-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <div style="font-size:1.02rem; font-weight:900; color:#1e1b4b;">🃏 Album des Mathématiciens à collectionner (${Math.min(10, Object.keys(loadStudentBelts()).length)} / 10 cartes)</div>
                <div style="font-size:0.8rem; color:#475569; font-weight:600;">Débloque une nouvelle carte légendaire à chaque palier de Ceinture / DAN validé !</div>
              </div>
              <a href="mathematiciens.html" target="_blank" class="btn btn-secondary" style="padding:6px 12px; font-size:0.8rem; text-decoration:none;">🏛️ Galerie complète</a>
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(225px, 1fr)); gap:10px;">
              ${MATH_CARDS_DEF.map(mc => {
                const beltsCount = Object.keys(loadStudentBelts()).length;
                const unlocked = beltsCount >= mc.reqBelts;
                return `
                  <div style="border:2px solid ${unlocked ? mc.color : '#cbd5e1'}; background:${unlocked ? '#ffffff' : '#f8fafc'}; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:6px; opacity:${unlocked ? '1' : '0.72'};">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <span style="font-size:0.68rem; font-weight:900; text-transform:uppercase; padding:2px 8px; border-radius:999px; background:${unlocked ? '#fef3c7' : '#e2e8f0'}; color:${unlocked ? '#92400e' : '#64748b'};">${mc.rarity}</span>
                      <span style="font-size:0.72rem; font-weight:800; color:${unlocked ? '#15803d' : '#64748b'};">${unlocked ? '✅ Débloquée' : `🔒 ${mc.reqBelts} ceinture${mc.reqBelts > 1 ? 's' : ''}`}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:9px;">
                      <span style="font-size:1.9rem;">${unlocked ? mc.emoji : '❓'}</span>
                      <div>
                        <div style="font-size:0.92rem; font-weight:900; color:${unlocked ? mc.color : '#334155'};">${unlocked ? mc.name : 'Mathématicien mystère'}</div>
                        <div style="font-size:0.72rem; color:#64748b; font-weight:700;">${mc.dates} • ${mc.topic}</div>
                      </div>
                    </div>
                    <div style="font-size:0.76rem; color:#334155; font-weight:600; line-height:1.4;">${unlocked ? mc.anecdote : 'Valide encore des ceintures de calcul mental pour révéler son histoire et son défi !'}</div>
                    ${unlocked ? `<a href="mathematiciens.html?id=${mc.id}" target="_blank" class="btn btn-primary" style="padding:4px 10px; font-size:0.74rem; text-decoration:none; margin-top:auto;">📖 Sa fiche &amp; son défi</a>` : ''}
                  </div>`;
              }).join('')}
            </div>
          </div>
          <div class="boss-card">
            <div>
              <div style="font-size:1rem; font-weight:900; color:#1e1b4b;">🏔️ Parcours de l'année : du Lagon au Sommet du Piton des Neiges (19 étapes)</div>
              <div style="font-size:0.82rem; color:#475569; font-weight:600;">Chaque étape s'allume dès que tu travailles le chapitre, et passe en <strong>or (👑)</strong> dès que tu bats son Boss ! Clique sur une étape pour relever son Boss.</div>
            </div>
            <div class="piton-map">
              ${(CHAPTERS || []).map((ch, i) => {
                const isBeaten = !!beatenMap[ch.id];
                const ex = getExForChapterId(ch.id);
                const exS = ex ? readLocalExStats(ex.id) : { xp: 0 };
                const chObj = (OBJECTIFS_4E || []).find(o => o.chapterId === ch.id);
                const hasObj = chObj && (chObj.items || []).some(it => Number(objMap[it.id]) === 2);
                const unlocked = _accChOk(ch.id);
                const cls = !unlocked ? 'is-locked' : (isBeaten ? 'gold' : ((exS.xp > 0 || hasObj) ? 'lit' : ''));
                const alt = Math.round((i / Math.max(1, (CHAPTERS.length - 1))) * 3070);
                return `
                  <button type="button" class="piton-node ${cls}" onclick="launchChapterBoss('${escapeHtml(ch.id)}')">
                    <div style="display:flex; justify-content:space-between; width:100%; font-size:0.7rem; opacity:0.85;">
                      <span>Étape ${i + 1}</span><span>${unlocked ? `${alt} m` : '🔒'}</span>
                    </div>
                    <div style="text-align:left; font-size:0.8rem;">${!unlocked ? '🔒 ' : (isBeaten ? '👑 ' : (cls === 'lit' ? '⭐ ' : '⚪ '))}${escapeHtml(ch.title)}</div>
                  </button>`;
              }).join('')}
            </div>
          </div>`;
      }

      const defisCatMap = {
        daily: 'evals', prereq: 'evals', prepds: 'evals', boss: 'evals', belts: 'evals', can: 'evals', minibrevet: 'evals', dsblanc: 'evals', dictation: 'evals',
        trouve_erreur: 'erreurs', copieerr: 'erreurs', decortiquer: 'erreurs', codages: 'erreurs', taches: 'erreurs', tachecomp: 'erreurs', pieges: 'erreurs', vraifaux: 'erreurs', enigma: 'erreurs',
        prop_ch01: 'chapitres', pythagore_ch02: 'chapitres', relatifs_ch03: 'chapitres', bataille_frac: 'chapitres', litteral_ch05: 'chapitres', puissances_ch06: 'chapitres', thales_ch07: 'chapitres', stats_ch08: 'chapitres', probas_ch09: 'chapitres', volumes_ch10: 'chapitres', cosinus_ch11: 'chapitres', reperage: 'chapitres', vitesse_ch13: 'chapitres', arith_ch14: 'chapitres', triangles_ch15: 'chapitres', fonctions_ch16: 'chapitres', cercle_ch17: 'chapitres', scratch_tortue: 'chapitres', barres_ch19: 'chapitres',
        redaction: 'ateliers', tableur: 'ateliers', oral_studio: 'ateliers', flashcards: 'ateliers', fc_swipe: 'ateliers', motus: 'ateliers', scratch: 'ateliers', dnl: 'ateliers', studio_dnl: 'ateliers', passerelle_dnb: 'ateliers', solveur_4e: 'ateliers', formules_4e: 'ateliers', geo_const: 'ateliers', balance: 'ateliers', calc: 'ateliers', padlock: 'ateliers', ceb: 'ateliers',
        errors: 'suivi', badges: 'suivi'
      };
      const curDefisCat = defisCatMap[defisSubTab] || 'evals';
      const isTachesMerged = (defisSubTab === 'taches' || defisSubTab === 'tachecomp');
      const isCopiesMerged = (defisSubTab === 'trouve_erreur' || defisSubTab === 'copieerr');
      const isExamsMerged  = (defisSubTab === 'minibrevet' || defisSubTab === 'dsblanc');

      const mergedBanner = isTachesMerged ? `
        <div class="stu-merge-switch">
          <strong style="font-size:0.84rem; color:#312e81;">🧩 Tâches Complexes :</strong>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" style="background:#6d28d9; border-color:#6d28d9; padding:5px 11px; font-size:0.8rem; font-weight:900;" onclick="window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open((window.PH_ACCESS && window.PH_ACCESS.getCurrentChapter && window.PH_ACCESS.getCurrentChapter()) || 'nombres-relatifs', 'tache')">🧠 38 Tâches Complexes (Niv. 1 &amp; Brevet • 3 coups de pouce)</button>
            <button type="button" class="btn ${defisSubTab === 'tachecomp' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='tachecomp'; renderDefisPanel();">⚡ Parcours interactifs (6)</button>
            <button type="button" class="btn ${defisSubTab === 'taches' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='taches'; renderDefisPanel();">📚 Banque complète (24 • Coups de pouce)</button>
          </div>
        </div>` : (isCopiesMerged ? `
        <div class="stu-merge-switch">
          <strong style="font-size:0.84rem; color:#312e81;">🕵️ Analyser une Copie d’Élève (189 situations) :</strong>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn ${defisSubTab === 'trouve_erreur' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='trouve_erreur'; if(!stuErrGame.cur) nextStuErrCopy(); else renderDefisPanel();">🕵️ Trouve l’erreur (153 modèles)</button>
            <button type="button" class="btn ${defisSubTab === 'copieerr' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='copieerr'; renderDefisPanel();">🔍 Ligne fausse (36 copies • par thème)</button>
          </div>
        </div>` : (isExamsMerged ? `
        <div class="stu-merge-switch">
          <strong style="font-size:0.84rem; color:#312e81;">📄 Examens Blancs (/20 &amp; /50) :</strong>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" style="background:#15803d; border-color:#15803d; padding:5px 11px; font-size:0.8rem; font-weight:900;" onclick="window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open((window.PH_ACCESS && window.PH_ACCESS.getCurrentChapter && window.PH_ACCESS.getCurrentChapter()) || 'nombres-relatifs', 'ds')">📘 38 D.S. Blancs A/B + Adapté Dys (/20)</button>
            <button type="button" class="btn btn-secondary" style="border-color:#6d28d9; color:#5b21b6; padding:5px 11px; font-size:0.8rem; font-weight:800;" onclick="window.PH_DC50_356 && window.PH_DC50_356.open()">📄 Devoirs Communs 4e (/50)</button>
            <button type="button" class="btn ${defisSubTab === 'minibrevet' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='minibrevet'; renderDefisPanel();">📄 Mini-Brevet (/20)</button>
            <button type="button" class="btn ${defisSubTab === 'dsblanc' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="defisSubTab='dsblanc'; renderDefisPanel();">📝 DS Blanc par chapitre (/20)</button>
          </div>
        </div>` : ''));

      const catBtns = {
        evals: `
          <button type="button" class="defis-subbtn ${defisSubTab === 'daily' ? 'active' : ''}" onclick="openStudentDailyChallenge()">📅 Défi du jour (3 Q.)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'prereq' ? 'active' : ''}" onclick="defisSubTab='prereq'; renderDefisPanel();">🧭 Positionnement 5e→4e</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'prepds' ? 'active' : ''}" onclick="defisSubTab='prepds'; renderDefisPanel();">🎯 Préparer mon contrôle</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'boss' ? 'active' : ''}" onclick="defisSubTab='boss'; renderDefisPanel();">👑 Boss (${beatenCount}/19)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'belts' ? 'active' : ''}" onclick="defisSubTab='belts'; renderDefisPanel();">🥋 Ceintures (${Object.keys(loadStudentBelts()).length})</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'can' ? 'active' : ''}" onclick="openStudentCourseNombres()">🏃‍♂️ Course aux Nombres (/30)</button>
          <button type="button" class="defis-subbtn ${isExamsMerged ? 'active' : ''}" onclick="defisSubTab='minibrevet'; renderDefisPanel();">📄 Examens Blancs (/20)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'dictation' ? 'active' : ''}" onclick="defisSubTab='dictation'; renderDefisPanel();">🎙️ Calcul Dicté (Audio)</button>`,
        erreurs: `
          <button type="button" class="defis-subbtn ${isCopiesMerged ? 'active' : ''}" onclick="defisSubTab='trouve_erreur'; if(!stuErrGame.cur) nextStuErrCopy(); else renderDefisPanel();">🕵️ Analyser une Copie (189)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'codages' ? 'active' : ''}" onclick="defisSubTab='codages'; renderDefisPanel();">📐 Lire les codages (20)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'decortiquer' ? 'active' : ''}" onclick="defisSubTab='decortiquer'; renderDefisPanel();">🖍️ Décortiquer un problème (12)</button>
          <button type="button" class="defis-subbtn ${isTachesMerged ? 'active' : ''}" onclick="defisSubTab='tachecomp'; renderDefisPanel();">🧩 Tâches Complexes (38 + 30)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'pieges' ? 'active' : ''}" onclick="defisSubTab='pieges'; renderDefisPanel();">🎯 Pièges 4e (12)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'vraifaux' ? 'active' : ''}" onclick="defisSubTab='vraifaux'; renderDefisPanel();">⚡ Vrai / Faux (30)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'enigma' ? 'active' : ''}" onclick="defisSubTab='enigma'; renderDefisPanel();">💡 Énigme semaine</button>`,
        chapitres: `
          <button type="button" class="defis-subbtn ${defisSubTab === 'prop_ch01' ? 'active' : ''}" onclick="defisSubTab='prop_ch01'; renderDefisPanel();">📊 Prop. (Ch. 1)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'pythagore_ch02' ? 'active' : ''}" onclick="defisSubTab='pythagore_ch02'; renderDefisPanel();">📐 Pythagore (Ch. 2)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'relatifs_ch03' ? 'active' : ''}" onclick="defisSubTab='relatifs_ch03'; renderDefisPanel();">± Relatifs (Ch. 3)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'bataille_frac' ? 'active' : ''}" onclick="defisSubTab='bataille_frac'; renderDefisPanel();">🃏 Fractions (Ch. 4)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'litteral_ch05' ? 'active' : ''}" onclick="defisSubTab='litteral_ch05'; renderDefisPanel();">🔤 Littéral (Ch. 5)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'puissances_ch06' ? 'active' : ''}" onclick="defisSubTab='puissances_ch06'; renderDefisPanel();">⚡ Puissances (Ch. 6)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'thales_ch07' ? 'active' : ''}" onclick="defisSubTab='thales_ch07'; renderDefisPanel();">🔺 Thalès (Ch. 7)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'stats_ch08' ? 'active' : ''}" onclick="defisSubTab='stats_ch08'; renderDefisPanel();">📊 Stats (Ch. 8)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'probas_ch09' ? 'active' : ''}" onclick="defisSubTab='probas_ch09'; renderDefisPanel();">🎲 Probas (Ch. 9)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'volumes_ch10' ? 'active' : ''}" onclick="defisSubTab='volumes_ch10'; renderDefisPanel();">📦 Volumes (Ch. 10)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'cosinus_ch11' ? 'active' : ''}" onclick="defisSubTab='cosinus_ch11'; renderDefisPanel();">📐 Cosinus (Ch. 11)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'reperage' ? 'active' : ''}" onclick="defisSubTab='reperage'; renderDefisPanel();">📍 Repérage (Ch. 12)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'vitesse_ch13' ? 'active' : ''}" onclick="defisSubTab='vitesse_ch13'; renderDefisPanel();">🚗 Vitesse (Ch. 13)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'arith_ch14' ? 'active' : ''}" onclick="defisSubTab='arith_ch14'; renderDefisPanel();">🔢 Arithmétique (Ch. 14)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'triangles_ch15' ? 'active' : ''}" onclick="defisSubTab='triangles_ch15'; renderDefisPanel();">🧩 Triangles (Ch. 15)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'fonctions_ch16' ? 'active' : ''}" onclick="defisSubTab='fonctions_ch16'; renderDefisPanel();">📈 Fonctions (Ch. 16)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'cercle_ch17' ? 'active' : ''}" onclick="defisSubTab='cercle_ch17'; renderDefisPanel();">⭕ Cercle (Ch. 17)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'scratch_tortue' ? 'active' : ''}" onclick="defisSubTab='scratch_tortue'; renderDefisPanel();">🐢 Tortue (Ch. 18)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'barres_ch19' ? 'active' : ''}" onclick="defisSubTab='barres_ch19'; renderDefisPanel();">🧱 Barres (Ch. 19)</button>`,
        ateliers: `
          <button type="button" class="defis-subbtn ${defisSubTab === 'redaction' ? 'active' : ''}" onclick="defisSubTab='redaction'; renderDefisPanel();">✍️ Rédaction guidée (18)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'fc_swipe' || defisSubTab === 'flashcards' ? 'active' : ''}" onclick="defisSubTab='fc_swipe'; renderDefisPanel();">🃏 Flashcards Swipe &amp; 3D</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'motus' ? 'active' : ''}" onclick="defisSubTab='motus'; renderDefisPanel();">🟩 Motus Maths (42)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'scratch' ? 'active' : ''}" onclick="defisSubTab='scratch'; renderDefisPanel();">🐱 Blocs Scratch (10)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'tableur' ? 'active' : ''}" onclick="defisSubTab='tableur'; renderDefisPanel();">📊 Mini-Tableur Brevet</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'calc' ? 'active' : ''}" onclick="defisSubTab='calc'; renderDefisPanel();">🧮 15 Missions Calculatrice</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'oral_studio' ? 'active' : ''}" onclick="defisSubTab='oral_studio'; renderDefisPanel();">🎙️ Expliquer à l’oral (18)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'formules_4e' ? 'active' : ''}" onclick="defisSubTab='formules_4e'; renderDefisPanel();">⚡ Sprint Formules (24)</button>
          <button type="button" class="defis-subbtn" style="border-color:#15803d;" onclick="window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open('', 'sommaire')">📘 Je prépare mon D.S. (A/B)</button>
          <button type="button" class="defis-subbtn" style="border-color:#6d28d9;" onclick="window.PH_DC50_356 && window.PH_DC50_356.open()">📄 Devoir Commun (/50)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'geo_const' ? 'active' : ''}" onclick="defisSubTab='geo_const'; renderDefisPanel();">📐 Constructions (6)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'solveur_4e' ? 'active' : ''}" onclick="defisSubTab='solveur_4e'; renderDefisPanel();">🧮 Solveur Pas-à-Pas</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'passerelle_dnb' ? 'active' : ''}" onclick="defisSubTab='passerelle_dnb'; renderDefisPanel();">🎓 Passerelle 4e→3e (10)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'studio_dnl' ? 'active' : ''}" onclick="defisSubTab='studio_dnl'; renderDefisPanel();">🎧 Studio DNL Audio &amp; PDF</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'dnl' ? 'active' : ''}" onclick="defisSubTab='dnl'; renderDefisPanel();">🇬🇧 Maths in English (DNL)</button>`,
        suivi: `
          <button type="button" class="defis-subbtn ${defisSubTab === 'errors' ? 'active' : ''}" onclick="defisSubTab='errors'; prepareErrCleanItem(); renderDefisPanel();">🧹 Carnet erreurs (${loadErrorNotebook().length})</button>
          <button type="button" class="defis-subbtn" style="border-color:#fb923c;" onclick="window.PH_ESCAPE_267 && window.PH_ESCAPE_267.open('full')">🌋 Escape Game Piton</button>
          <button type="button" class="defis-subbtn" style="border-color:#38bdf8;" onclick="window.PH_ESCAPE_MAFATE_330 && window.PH_ESCAPE_MAFATE_330.open('full')">🌀 Escape Mafate &amp; Lagon</button>
          <button type="button" class="defis-subbtn" onclick="window.PH_V245 && window.PH_V245.openDuo()">⚔️ Duel Local Duo (2 J)</button>
          <button type="button" class="defis-subbtn" onclick="window.PH_V245 && window.PH_V245.openMementoPdf(false)">📖 Mémento Poche (PDF)</button>
          <button type="button" class="defis-subbtn ${defisSubTab === 'badges' ? 'active' : ''}" onclick="defisSubTab='badges'; renderDefisPanel();">🏔️ Badges &amp; Piton</button>`
      };

      const defisLabels = {
        daily: '📅 Défi du jour', prereq: '🧭 Positionnement 5e→4e', boss: '👑 Boss 4e', belts: '🥋 Ceintures', can: '🏃‍♂️ Course aux Nombres',
        minibrevet: '📄 Mini-Brevet (/20)', dsblanc: '📝 DS Blanc', dictation: '🎙️ Calcul Dicté', trouve_erreur: '🕵️ Trouve l’erreur',
        copieerr: '🔍 Copie Ligne fausse', taches: '🧩 Tâches Complexes', tachecomp: '🧩 Tâches Interactives',
        pieges: '🎯 Pièges 4e', vraifaux: '⚡ Vrai/Faux', enigma: '💡 Énigme', redaction: '✍️ Rédaction guidée', fc_swipe: '⚡ Flashcards Swipe', flashcards: '🃏 Flashcards',
        scratch_tortue: '🐢 Scratch Tortue', reperage: '📍 Repérage & Transf.', motus: '🟩 Motus Maths', bataille_frac: '🃏 Bataille Fractions', barres_ch19: '🧱 Barres Ch. 19', fonctions_ch16: '📈 Fonctions Ch. 16', cercle_ch17: '⭕ Cercle Ch. 17', vitesse_ch13: '🚗 Vitesse Ch. 13', triangles_ch15: '🧩 Triangles Ch. 15', probas_ch09: '🎲 Probas Ch. 9', volumes_ch10: '📦 Volumes Ch. 10', stats_ch08: '📊 Stats Ch. 8', arith_ch14: '🔢 Arithmétique Ch. 14', puissances_ch06: '⚡ Puissances Ch. 6', cosinus_ch11: '📐 Cosinus Ch. 11', prop_ch01: '📊 Prop. Ch. 1', pythagore_ch02: '📐 Pythagore Ch. 2', relatifs_ch03: '± Relatifs Ch. 3', litteral_ch05: '🔤 Littéral Ch. 5', thales_ch07: '🔺 Thalès Ch. 7', scratch: '🐱 Blocs Scratch', dnl: '🇬🇧 Maths in English', studio_dnl: '🎧 Studio DNL Audio', passerelle_dnb: '🎓 Passerelle Brevet', solveur_4e: '🧮 Solveur Pas-à-Pas', formules_4e: '⚡ Sprint Formules', geo_const: '📐 Constructions Géom.', balance: '⚖️ Balance Équations',
        tableur: '📊 Mini-Tableur Brevet', codages: '📐 Lire les codages (20)', oral_studio: '🎙️ Expliquer à l’oral', decortiquer: '🖍️ Décortiquer un problème', calc: '🧮 15 Missions Calculatrice', errors: '🧹 Carnet erreurs', badges: '🏔️ Badges', padlock: '🔐 Cadenas', ceb: '🔢 Compte est Bon'
      };
      if (typeof saveLastStudentActivity === 'function') {
        saveLastStudentActivity('defis', defisSubTab, '', defisLabels[defisSubTab] || '👑 Défis');
      }

      panel.innerHTML = `
        <div class="stu-cat-pills" style="margin-bottom:8px;">
          <button type="button" class="stu-cat-pill ${curDefisCat === 'evals' ? 'active' : ''}" onclick="defisSubTab='daily'; openStudentDailyChallenge();">🔥 Quotidiens &amp; Évals</button>
          <button type="button" class="stu-cat-pill ${curDefisCat === 'erreurs' ? 'active' : ''}" onclick="defisSubTab='trouve_erreur'; if(!stuErrGame.cur) nextStuErrCopy(); else renderDefisPanel();">🕵️ Erreurs &amp; Problèmes</button>
          <button type="button" class="stu-cat-pill ${curDefisCat === 'chapitres' ? 'active' : ''}" onclick="defisSubTab='prop_ch01'; renderDefisPanel();">🎯 Défis par Chapitre (19)</button>
          <button type="button" class="stu-cat-pill ${curDefisCat === 'ateliers' ? 'active' : ''}" onclick="defisSubTab='fc_swipe'; renderDefisPanel();">🛠️ Ateliers Brevet &amp; DNL</button>
          <button type="button" class="stu-cat-pill ${curDefisCat === 'suivi' ? 'active' : ''}" onclick="defisSubTab='errors'; prepareErrCleanItem(); renderDefisPanel();">🏅 Suivi &amp; Badges</button>
        </div>
        <div class="defis-subtabs">
          ${catBtns[curDefisCat] || catBtns.evals}
        </div>
        ${mergedBanner}
        ${inner}`;
    }

    /* -------------------- MODALE FICHE MÉTHODE + MODE AUTO-TEST ACTIF (v121) -------------------- */
    let stuMethodMode = 'normal'; // 'normal' | 'examples' | 'keywords'

    function updateStuMethodClozeStatus() {
      const body = document.getElementById('studentMethodBody');
      const stEl = document.getElementById('stuMethodClozeStatus');
      if (!body || !stEl) return;
      if (stuMethodMode === 'normal') {
        stEl.style.display = 'none';
        return;
      }
      const blanks = Array.from(body.querySelectorAll('.stu-cloze-blank'));
      const rev = blanks.filter(b => b.classList.contains('revealed')).length;
      stEl.style.display = 'inline-flex';
      stEl.textContent = rev === blanks.length && blanks.length > 0
        ? `🏆 ${rev}/${blanks.length} vérifiés !`
        : `👁️ ${rev} / ${blanks.length} révélés (clique pour vérifier)`;
    }

    function renderStudentMethodBody() {
      if (!activeMethodChapter) return;
      const body = document.getElementById('studentMethodBody');
      const raw = activeMethodChapter.methodSheetHtml || `<div class="method-card"><h3>📌 Rappel de cours</h3><p>Fiche méthode disponible prochainement.</p></div>`;

      const bEx = document.getElementById('btnStuHideEx');
      const bKw = document.getElementById('btnStuHideKw');
      const bMm = document.getElementById('btnStuMindMap');
      if (bEx) {
        bEx.className = stuMethodMode === 'examples' ? 'btn btn-indigo' : 'btn btn-secondary';
        bEx.textContent = stuMethodMode === 'examples' ? '👁️ Réafficher les exemples' : '🙈 Cacher les exemples';
      }
      if (bKw) {
        bKw.className = stuMethodMode === 'keywords' ? 'btn btn-indigo' : 'btn btn-secondary';
        bKw.textContent = stuMethodMode === 'keywords' ? '👁️ Réafficher le cours' : '📝 Auto-test mots-clés';
      }
      if (bMm) {
        bMm.className = stuMethodMode === 'mindmap' ? 'btn btn-indigo' : 'btn btn-secondary';
        bMm.textContent = stuMethodMode === 'mindmap' ? '📖 Revenir à la fiche' : '🧠 Carte mentale';
      }

      if (stuMethodMode === 'mindmap') {
        const svg = typeof buildChapterMindMapSvg === 'function' ? buildChapterMindMapSvg(activeMethodChapter.id) : '';
        body.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:10px; align-items:center;">
            ${svg}
            <button type="button" class="btn btn-primary" onclick="printChapterMindMapPdf('${escapeHtml(activeMethodChapter.id)}')">🖨️ Imprimer cette Carte Mentale (A4 paysage)</button>
          </div>`;
        updateStuMethodClozeStatus();
        return;
      }

      if (stuMethodMode === 'normal') {
        body.innerHTML = raw;
        updateStuMethodClozeStatus();
        return;
      }

      const wrap = document.createElement('div');
      wrap.innerHTML = raw;
      if (stuMethodMode === 'examples') {
        wrap.querySelectorAll('.method-example').forEach(ex => {
          const firstStrong = ex.querySelector('strong');
          const keepLabel = firstStrong && /exemple/i.test(firstStrong.textContent || '') ? firstStrong.outerHTML : '<strong>💡 Exemple :</strong>';
          const clone = ex.cloneNode(true);
          const cs = clone.querySelector('strong');
          if (cs && /exemple/i.test(cs.textContent || '')) cs.remove();
          const rest = clone.innerHTML.replace(/^\s*(?:<br\s*\/?>)+/i, '').trim();
          if (!rest) return;
          ex.innerHTML = `${keepLabel} <span class="stu-cloze-blank stu-cloze-ex" role="button" tabindex="0">${rest}</span>`;
        });
      } else if (stuMethodMode === 'keywords') {
        wrap.querySelectorAll('.method-card strong').forEach(st => {
          if (st.closest('h3') || st.closest('.method-example') || st.closest('svg')) return;
          const txt = (st.textContent || '').trim();
          if (!txt || txt.endsWith(':') || txt.length <= 1) return;
          const sp = document.createElement('span');
          sp.className = 'stu-cloze-blank';
          sp.setAttribute('role', 'button');
          sp.setAttribute('tabindex', '0');
          sp.innerHTML = st.outerHTML;
          st.replaceWith(sp);
        });
        wrap.querySelectorAll('.method-formula').forEach(fm => {
          fm.innerHTML = `<span class="stu-cloze-blank stu-cloze-ex" role="button" tabindex="0">${fm.innerHTML}</span>`;
        });
      }
      body.innerHTML = wrap.innerHTML;
      body.querySelectorAll('.stu-cloze-blank').forEach(el => {
        const flip = () => { el.classList.toggle('revealed'); updateStuMethodClozeStatus(); };
        el.addEventListener('click', flip);
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      });
      updateStuMethodClozeStatus();
    }

    function toggleStudentMethodMode(mode) {
      stuMethodMode = (stuMethodMode === mode) ? 'normal' : mode;
      renderStudentMethodBody();
    }

    function openStudentMethod(chId) {
      const ch = (CHAPTERS || []).find(c => c.id === chId);
      if (!ch) return;
      if (!_accChOk(chId)) { _accLockedNotice(ch.title); return; }
      activeMethodChapter = ch;
      stuMethodMode = 'normal';
      const dnlH = document.getElementById('stuMethodDnlHost');
      if (dnlH) { dnlH.style.display = 'none'; dnlH.innerHTML = ''; }
      const dnlB = document.getElementById('btnStuMethodDnl');
      if (dnlB) dnlB.classList.remove('btn-indigo');
      document.getElementById('studentMethodTitle').innerHTML = `📖 Fiche Méthode — ${escapeHtml(ch.title)}`;
      renderStudentMethodBody();
      const ex = getExForChapterId(ch.id);
      if (ex) {
        const quickTabs = (ex.tabs || []).filter(t => t.id !== 'chrono').slice(0, 4);
        const chipsHtml = quickTabs.length
          ? `<div class="stu-ex-tab-chips">
               <span style="font-size:0.75rem; font-weight:800; color:#475569; align-self:center;">🎯 Accès direct :</span>
               ${quickTabs.map(t => `<a class="stu-ex-tab-chip" href="${escapeHtml(buildStudentExUrl(ex.file))}&tab=${encodeURIComponent(t.id)}">${escapeHtml(t.label)}</a>`).join('')}
             </div>`
          : '';
        document.getElementById('studentMethodExLink').innerHTML = `
          <div style="display:flex; flex-direction:column; gap:4px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <a class="btn btn-indigo" href="${escapeHtml(buildStudentExUrl(ex.file))}">🎮 S'entraîner sur ce chapitre (${escapeHtml(ex.badge)})</a>
              <button type="button" class="btn btn-primary" style="background:#15803d; border-color:#15803d;" onclick="closeStudentMethod(); window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open('${escapeHtml(ch.id)}', 'sommaire')">📘 Je prépare mon D.S. (A/B)</button>
              ${(window.PH_CAPSULES_445 && window.PH_CAPSULES_445.hasChapter(ch.id)) ? `<button type="button" class="btn btn-primary" style="background:#7c3aed; border-color:#7c3aed;" onclick="window.PH_CAPSULES_445.open('${escapeHtml(ch.id)}', 'cours')">🎬 Vidéos &amp; Tutos (${window.PH_CAPSULES_445.countForChapter(ch.id)})</button>` : ''}
              ${PH_CHAPTER_DEFI_MAP[ch.id] ? `<button type="button" class="btn btn-success" onclick="closeStudentMethod(); window.openChapterDefiDirect('${escapeHtml(ch.id)}')">${PH_CHAPTER_DEFI_MAP[ch.id].label}</button>` : ''}
              <button type="button" class="btn btn-primary" style="background:#d97706;" onclick="closeStudentMethod(); launchChapterBoss('${escapeHtml(ch.id)}')">👑 Affronter le Boss du chapitre</button>
            </div>
            ${chipsHtml}
          </div>`;
      } else {
        document.getElementById('studentMethodExLink').innerHTML = `<span style="font-size:0.84rem; font-weight:700; color:#475569;">Collège Paul Hermann • Maths 4<sup>e</sup></span>`;
      }
      document.getElementById('studentMethodModal').classList.add('open');
    }

    function closeStudentMethod() {
      if (window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop();
      stuMethodMode = 'normal';
      document.getElementById('studentMethodModal').classList.remove('open');
    }

    function printStudentMethod() {
      if (!activeMethodChapter) return;
      const ch = activeMethodChapter;
      const ex = getExForChapterId(ch.id);
      let qrHtml = '';
      if (typeof window.generateQrSvg === 'function') {
        const rel = ex ? buildStudentExUrl(ex.file) : `eleves.html?tab=methodes&ch=${encodeURIComponent(ch.id)}`;
        let url = rel;
        try { url = new URL(rel, window.location.href).href; } catch (e) {}
        const svg = window.generateQrSvg(url, 66);
        if (svg) {
          qrHtml = `<div style="display:flex; flex-direction:column; align-items:center; gap:2px; border:1px solid #cbd5e1; border-radius:6px; padding:4px 6px; background:#fff; flex-shrink:0;">${svg}<span style="font-size:6.8pt; font-weight:800; color:#1e3a5f; text-align:center;">${ex ? 'Exerciseur' : 'Portail 4e'}</span></div>`;
        }
      }
      const pz = document.getElementById('printZone');
      pz.innerHTML = `
        <div style="border:1.5px solid #1e3a5f; border-left:5px solid #1e3a5f; background:#f8fafc; padding:10px 14px; margin-bottom:12px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
          <div style="flex:1;">
            <div style="font-size:9pt; color:#334155; font-weight:700;">COLLÈGE PAUL HERMANN • Mathématiques 4<sup>e</sup></div>
            <div style="font-size:13.5pt; font-weight:900; color:#1e3a5f; margin-top:3px;">Fiche Méthode — ${escapeHtml(ch.title)}</div>
          </div>
          ${qrHtml}
        </div>
        ${ch.methodSheetHtml || document.getElementById('studentMethodBody').innerHTML}`;
      window.print();
    }

    (function initStudentPortal() {
      try {
        if (localStorage.getItem('ph_maths4e_student_dys') === '1') {
          document.body.classList.add('dys-mode');
          const b = document.getElementById('btnDysToggle');
          if (b) b.classList.add('active');
        }
      } catch (e) {}

      const params = new URLSearchParams(window.location.search);
      const packParam = (params.get('pack') || '').trim();
      if (packParam) {
        const ids = packParam.split(',').map(s => s.trim()).filter(Boolean).slice(0, 3);
        if (ids.length) {
          try {
            localStorage.setItem(REV_PACK_KEY, JSON.stringify({
              ids,
              title: (params.get('ds') || 'Révisions du prochain contrôle').trim(),
              date: (params.get('date') || '').trim()
            }));
          } catch (e) {}
        }
      }
      renderRevisionPackBanner();
      const manipParam = (params.get('manip') || '').trim();
      if (manipParam) {
        setTimeout(() => { if (typeof window.openManipLab === 'function') window.openManipLab(manipParam); }, 180);
      }
      const openParam = (params.get('open') || '').trim().toLowerCase();
      if (openParam) {
        setTimeout(() => {
          if (openParam === 'escape' && window.PH_ESCAPE_267) window.PH_ESCAPE_267.open('full');
          else if (openParam === 'escape_express' && window.PH_ESCAPE_267) window.PH_ESCAPE_267.open('express');
          else if (openParam === 'duo' && window.PH_V245) window.PH_V245.openDuo();
          else if (openParam === 'memento' && window.PH_V245) window.PH_V245.openMementoPdf(false);
          else if (openParam === 'livret' && window.PH_LIVRET_264) window.PH_LIVRET_264.open({ scope: 'unlocked' });
          else if (openParam === 'flashcards_a4' && window.PH_V270) window.PH_V270.printFlashcardsPdf({ scope: 'unlocked', layout: 'fold' });
          else if (openParam === 'exam_plan' && window.PH_V270) window.PH_V270.openExamPlan();
          else if (openParam === 'reperage' && window.PH_REPERAGE_278) window.PH_REPERAGE_278.openTbi('mix');
          else if (openParam === 'motus' && window.PH_MOTUS_281) window.PH_MOTUS_281.openTbi('daily');
          else if (openParam === 'bataille_frac' && window.PH_BAT_FRAC) window.PH_BAT_FRAC.openTbi(2);
          else if (openParam === 'barres' && window.PH_BARRES_290) window.PH_BARRES_290.openTbi('mix');
          else if (openParam === 'fonctions' && window.PH_FONCTIONS_294) window.PH_FONCTIONS_294.openTbi('mix');
          else if (openParam === 'cercle' && window.PH_CERCLE_294) window.PH_CERCLE_294.openTbi('mix');
          else if (openParam === 'vitesse' && window.PH_VITESSE_300) window.PH_VITESSE_300.openTbi('mix');
          else if (openParam === 'triangles' && window.PH_TRIANGLES_300) window.PH_TRIANGLES_300.openTbi('mix');
          else if (openParam === 'probas' && window.PH_PROBAS_304) window.PH_PROBAS_304.openTbi('mix');
          else if (openParam === 'volumes' && window.PH_VOLUMES_304) window.PH_VOLUMES_304.openTbi('mix');
          else if (openParam === 'stats' && window.PH_STATS_308) window.PH_STATS_308.openTbi('mix');
          else if (openParam === 'arithmetique' && window.PH_ARITH_312) window.PH_ARITH_312.openTbi('mix');
          else if (openParam === 'puissances' && window.PH_PUISSANCES_320) window.PH_PUISSANCES_320.openTbi('mix');
          else if (openParam === 'cosinus' && window.PH_COSINUS_320) window.PH_COSINUS_320.openTbi('mix');
          else if (openParam === 'prop' && window.PH_PROP_325) window.PH_PROP_325.openTbi('mix');
          else if (openParam === 'pythagore' && window.PH_PYTHAGORE_325) window.PH_PYTHAGORE_325.openTbi('mix');
          else if (openParam === 'relatifs' && window.PH_RELATIFS_325) window.PH_RELATIFS_325.openTbi('mix');
          else if (openParam === 'litteral' && window.PH_LITTERAL_325) window.PH_LITTERAL_325.openTbi('mix');
          else if (openParam === 'thales' && window.PH_THALES_325) window.PH_THALES_325.openTbi('mix');
          else if (openParam === 'escape_mafate' && window.PH_ESCAPE_MAFATE_330) window.PH_ESCAPE_MAFATE_330.open('full');
          else if (openParam === 'escape_mafate_express' && window.PH_ESCAPE_MAFATE_330) window.PH_ESCAPE_MAFATE_330.open('express');
          else if (openParam === 'studio_dnl' && window.PH_STUDIO_DNL_330) window.PH_STUDIO_DNL_330.openTbi('audio');
          else if (openParam === 'passerelle' && window.PH_PASSERELLE_340) window.PH_PASSERELLE_340.openTbi(0);
          else if (openParam === 'formules' && window.PH_FORMULES_345) window.PH_FORMULES_345.openTbi('sprint');
          else if (openParam === 'solveur' && window.PH_SOLVEUR_345) window.PH_SOLVEUR_345.openTbi('eq');
          else if (openParam === 'constructions' && window.PH_GEO_CONST_350) window.PH_GEO_CONST_350.openTbi('demo');
          else if (openParam === 'prepare_ds' && window.PH_PREP_DS_356) window.PH_PREP_DS_356.open('', 'sommaire');
          else if (openParam === 'devoir_commun' && window.PH_DC50_356) window.PH_DC50_356.open();
        }, 260);
      }
      const tabParam = params.get('tab');
      const chParam = params.get('ch');
      const modeParam = params.get('mode');
      if (tabParam === 'jeux') {
        const gParam = (params.get('game') || '').trim();
        const thParam = (params.get('theme') || '').trim();
        const aiParam = (params.get('ai') || '').trim();
        if (typeof applyStuGameUrlParams === 'function') applyStuGameUrlParams(gParam, thParam, aiParam);
        switchStudentTab('jeux');
      } else if (tabParam === 'defis') {
        const subParam = (params.get('sub') || '').trim();
        const beltParam = (params.get('belt') || '').trim();
        if (subParam) defisSubTab = subParam;
        switchStudentTab('defis');
        if (subParam === 'belts' && beltParam && typeof startStudentBelt === 'function') {
          startStudentBelt(beltParam);
        }
        if (['scratch_tortue', 'prereq', 'codages', 'oral_studio', 'tableur', 'calc', 'decortiquer', 'dnl', 'fc_swipe', 'reperage', 'motus', 'bataille_frac', 'barres_ch19', 'fonctions_ch16', 'cercle_ch17', 'vitesse_ch13', 'triangles_ch15', 'probas_ch09', 'volumes_ch10', 'stats_ch08', 'arith_ch14', 'puissances_ch06', 'cosinus_ch11', 'prop_ch01', 'pythagore_ch02', 'relatifs_ch03', 'litteral_ch05', 'thales_ch07', 'studio_dnl', 'passerelle_dnb', 'solveur_4e', 'formules_4e', 'geo_const'].includes(subParam)) {
          scrollToStudentWorkspace('#defisPanel');
        }
      } else if (tabParam === 'automatismes') {
        if (modeParam === 'dnb') autoQuiz.mode = 'dnb';
        switchStudentTab('automatismes');
        if (modeParam === 'ritual') startAutoSeries('ritual');
      } else if (tabParam === 'objectifs') {
        if (chParam) {
          window._objInitOpened = true;
          objExpandedSet = new Set([chParam]);
        }
        switchStudentTab('objectifs');
        if (chParam) {
          setTimeout(() => {
            const targetCard = document.getElementById('objCard_' + chParam);
            if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }
      } else if (tabParam === 'methodes' || chParam) {
        switchStudentTab('methodes');
        if (chParam) openStudentMethod(chParam);
      } else {
        renderStudentPortal();
        switchStudentTab('accueil');
      }
      renderRitualHeroBar();
    })();

    // Actualiser le Passeport & le Rituel si l'élève revient d'un exerciseur
    window.addEventListener('focus', () => {
      renderPassportBar();
      renderRitualHeroBar();
      if (currentTab === 'exerciceurs') renderStudentPortal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeStudentMethod();
        closeStudentRevisionSheet();
        closeStudentObjCodeModal();
        closePortalTransferModal();
        if (typeof closeVisualLab === 'function') closeVisualLab();
        if (typeof closeGlossaryModal === 'function') closeGlossaryModal();
        if (typeof toggleCalc === 'function') toggleCalc(false);
      }
    });


    /* ==================== ERGONOMIE PORTAIL ÉLÈVES (v195) ==================== */
    const STU_LAST_TAB_KEY = 'ph_maths4e_stu_last_tab_v1';
    const STU_LAST_ACT_KEY = 'ph_maths4e_stu_last_act_v1';

    function closeStuHeaderMenus() {
      ['stuLabMenu', 'stuOptsMenu'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('open');
      });
    }

    function toggleStuHeaderMenu(menuId, ev) {
      if (ev) ev.stopPropagation();
      const el = document.getElementById(menuId);
      if (!el) return;
      const wasOpen = el.classList.contains('open');
      closeStuHeaderMenus();
      if (!wasOpen) el.classList.add('open');
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.stu-menu-wrap')) closeStuHeaderMenus();
    });

    function toggleStudentSuiviDrawer() {
      const dr = document.getElementById('studentSuiviDrawer');
      const btn = document.getElementById('btnToggleSuiviDrawer');
      if (!dr) return;
      const open = dr.classList.toggle('open');
      if (btn) btn.textContent = `📊 Mon suivi ${open ? '▴' : '▾'}`;
    }

    function saveLastStudentTab(tab) {
      try { localStorage.setItem(STU_LAST_TAB_KEY, String(tab || 'exerciceurs')); } catch (e) {}
    }

    function loadLastStudentTab() {
      try { return localStorage.getItem(STU_LAST_TAB_KEY) || ''; } catch (e) { return ''; }
    }

    function saveLastStudentActivity(tab, sub, game, label) {
      try {
        localStorage.setItem(STU_LAST_ACT_KEY, JSON.stringify({ tab, sub: sub || '', game: game || '', label: label || 'Reprendre' }));
      } catch (e) {}
    }
    window.saveLastStudentActivity = saveLastStudentActivity;

    function loadLastStudentActivity() {
      try {
        const raw = localStorage.getItem(STU_LAST_ACT_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    }

    function resumeLastStudentActivity() {
      const act = loadLastStudentActivity();
      if (!act || !act.tab) return;
      if (act.tab === 'jeux' && act.game && typeof openStudentGamesTab === 'function') {
        openStudentGamesTab(act.game);
      } else if (act.tab === 'defis') {
        if (act.sub) defisSubTab = act.sub;
        switchStudentTab('defis');
      } else {
        switchStudentTab(act.tab);
      }
    }

    // Bouton retour en haut discret sur mobile/longues listes
    (function initStuBackToTop() {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stu-back-top';
      btn.setAttribute('aria-label', 'Retour en haut');
      btn.title = 'Retour en haut';
      btn.textContent = '⬆️';
      btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
      document.body.appendChild(btn);
      window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 320);
      }, { passive: true });
    })();


    /* ==================== BANDEAU AUTO-HIDE AU SCROLL SUR MOBILE (v195) ==================== */
    (function initStuHeaderAutoHide() {
      const hdr = document.querySelector('.portal-header');
      if (!hdr) return;
      let lastY = window.scrollY || 0;
      let lastSH = document.documentElement.scrollHeight || 0;
      let upAccum = 0;
      let lastUserGestureTs = 0;
      let hideTimer = null;

      const markGesture = () => { lastUserGestureTs = Date.now(); };
      window.addEventListener('touchmove', markGesture, { passive: true });
      window.addEventListener('wheel', markGesture, { passive: true });

      function clearT() { if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; } }
      function hasOpenMenu() { return !!hdr.querySelector('.stu-dropdown.open'); }
      function scheduleHide() {
        clearT();
        hideTimer = setTimeout(() => {
          if (window.innerWidth > 820 || hasOpenMenu()) return;
          if ((window.scrollY || 0) > 48) hdr.classList.add('is-scroll-hidden');
        }, 3200);
      }

      window.addEventListener('scroll', () => {
        if (window.innerWidth > 820) {
          clearT();
          hdr.classList.remove('is-scroll-hidden');
          return;
        }
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        const sh = document.documentElement.scrollHeight || 0;
        if (lastSH && sh !== lastSH) {
          lastSH = sh;
          lastY = y;
          upAccum = 0;
          return;
        }
        lastSH = sh;

        const delta = y - lastY;
        lastY = y;
        if (y <= 16 || hasOpenMenu()) {
          clearT();
          upAccum = 0;
          hdr.classList.remove('is-scroll-hidden');
          return;
        }
        const isUserScrolling = (Date.now() - lastUserGestureTs) < 450;
        if (delta > 6 && y > 48) {
          upAccum = 0;
          clearT();
          hdr.classList.add('is-scroll-hidden');
        } else if (delta < 0 && isUserScrolling) {
          upAccum += (-delta);
          if (upAccum >= 28) {
            upAccum = 0;
            hdr.classList.remove('is-scroll-hidden');
            scheduleHide();
          }
        }
      }, { passive: true });

      hdr.addEventListener('touchstart', () => {
        if (window.innerWidth <= 820 && (window.scrollY || 0) > 48) scheduleHide();
      }, { passive: true });
    })();

    /* ==================== PARAMÈTRES REPLIABLES DANS SALLE DE JEUX ÉLÈVES (v195) ==================== */
    (function initStuGameParamsCollapse() {
      let collapsed = false;
      let lastGame = '';

      function decorateStuBar() {
        const panel = document.getElementById('jeuxPanel');
        if (!panel) return;
        const curGame = (typeof stuGameRoom !== 'undefined' && stuGameRoom) ? String(stuGameRoom.activeGame || '') : '';
        if (curGame && curGame !== lastGame) {
          lastGame = curGame;
          collapsed = false;
        }
        const bar = panel.querySelector('.sg-bar');
        if (!bar) return;

        bar.classList.toggle('is-params-collapsed', collapsed);
        let row = bar.querySelector('.game-params-toggle-row');
        if (!row) {
          row = document.createElement('div');
          row.className = 'game-params-toggle-row';
          bar.appendChild(row);
        }
        if (collapsed) {
          row.innerHTML = `
            <span class="game-params-chip">🎮 Partie en cours</span>
            <button type="button" class="btn btn-secondary" style="padding:4px 11px; font-size:0.78rem;" onclick="window.toggleStuGameParams(false)">⚙️ Paramètres ▾</button>`;
        } else {
          row.innerHTML = `
            <button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.8rem;" onclick="window.toggleStuGameParams(true)">▶ Jouer (masquer réglages)</button>`;
        }
      }

      window.toggleStuGameParams = function (forceState) {
        collapsed = (typeof forceState === 'boolean') ? forceState : !collapsed;
        decorateStuBar();
      };

      const panel = document.getElementById('jeuxPanel');
      if (panel) {
        const mo = new MutationObserver(() => {
          mo.disconnect();
          decorateStuBar();
          mo.observe(panel, { childList: true, subtree: true });
        });
        mo.observe(panel, { childList: true, subtree: true });

        panel.addEventListener('click', (e) => {
          if (collapsed) return;
          if (e.target.closest('.sg-bar') || e.target.closest('.stu-cat-pills') || e.target.closest('.defis-subtabs')) return;
          if (e.target.closest('button, input, select')) {
            collapsed = true;
            decorateStuBar();
          }
        }, true);
      }
    })();

    function showPortalUpdateBanner(worker) {
      if (document.getElementById('pwaUpdateBanner')) return;
      const div = document.createElement('div');
      div.id = 'pwaUpdateBanner';
      div.className = 'pwa-update-toast';
      div.innerHTML = `
        <span>🚀 Nouvelle version disponible !</span>
        <button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.82rem;" id="btnApplyPwaUpdate">Mettre à jour</button>
        <button type="button" style="background:none; border:none; color:#94a3b8; cursor:pointer; font-weight:900;" onclick="this.parentElement.remove()">✕</button>`;
      document.body.appendChild(div);
      document.getElementById('btnApplyPwaUpdate').onclick = () => {
        worker.postMessage({ type: 'SKIP_WAITING' });
      };
    }

    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then((reg) => {
          if (reg.waiting && navigator.serviceWorker.controller) showPortalUpdateBanner(reg.waiting);
          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                showPortalUpdateBanner(nw);
              }
            });
          });
        }).catch(() => {});
      });
    }

window.addEventListener('load', () => {
      if (window.PH_CLOUD) {
        window.PH_CLOUD.updateBadge();
      }
      const gateOk = !(window.PH_ACCESS && window.PH_ACCESS.ensureStudentLoginGate) || window.PH_ACCESS.ensureStudentLoginGate({ inExerciseur: false });
      if (gateOk && window.PH_CLOUD && window.PH_CLOUD.getStudentCode() && window.PH_CLOUD.isConfigured()) {
        window.PH_CLOUD.pullProfile();
        if (window.PH_ACCESS && window.PH_ACCESS.fetchStudentClassAccess) {
          window.PH_ACCESS.fetchStudentClassAccess();
        }
      }
    });
    window.addEventListener('focus', () => {
      if (window.PH_CLOUD && window.PH_CLOUD.getStudentCode() && window.PH_CLOUD.isConfigured()) {
        window.PH_CLOUD.schedulePush(false);
      }
    });

window.switchStudentTab = switchStudentTab;
