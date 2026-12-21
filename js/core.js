/* ==================== PERSISTANCE GLOBALE (LOCALSTORAGE) ==================== */

function getChapterExoCount(ch) {
  return ch.sheets.reduce((sum, s) => sum + s.exercises.length, 0);
}

function chapterHasBarModels(ch) {
  if (!ch) return false;
  if (ch.hasBarModels) return true;
  return ch.sheets.some(s => s.exercises.some(e => e.steps && e.steps.some(st => st.barModel)));
}

function buildEmptyProgress() {
  const prog = {};
  CHAPTERS.forEach(ch => { prog[ch.id] = []; });
  return prog;
}

const APP_STORAGE_KEY = 'paul_hermann_maths_4e_hub_v1';
const DEFAULT_STUDENTS = [
  'Aïcha', 'Bastien', 'Chloé', 'Dylan', 'Enzo', 'Fatima',
  'Gabriel', 'Inès', 'Jade', 'Kylian', 'Liam', 'Maël',
  'Nolan', 'Rayan', 'Sarah', 'Sofia', 'Victor', 'Yanis'
];

let appState = {
  activeClassId: '4eA',
  prefs: {
    dysMode: false,
    zoomPercent: 100,
    soundOn: true,
    soundVolume: 90,
    defaultTimerMin: 5,
    withoutReplacement: true,
    showBarModels: true,
    hubViewMode: 'spiral'
  },
  classes: {
    '4eA': { name: '4e A', students: [...DEFAULT_STUDENTS], absent: [], passed: [], progress: buildEmptyProgress(), automatismes: {} },
    '4eB': { name: '4e B', students: [...DEFAULT_STUDENTS], absent: [], passed: [], progress: buildEmptyProgress(), automatismes: {} },
    '4eC': { name: '4e C', students: [...DEFAULT_STUDENTS], absent: [], passed: [], progress: buildEmptyProgress(), automatismes: {} }
  }
};

function loadAppState() {
  try {
    const raw = localStorage.getItem(APP_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.classes && Object.keys(parsed.classes).length > 0) {
        appState = parsed;
      }
    }
  } catch (e) {}
  // Garantir la structure de prefs, classes et schedule
  if (!appState.prefs || typeof appState.prefs !== 'object') {
    appState.prefs = { dysMode: false, zoomPercent: 100, soundOn: true, soundVolume: 90, defaultTimerMin: 5, withoutReplacement: true, showBarModels: true, hubViewMode: 'spiral' };
  }
  Object.values(appState.classes).forEach(c => {
    if (!c.progress) c.progress = {};
    CHAPTERS.forEach(ch => { if (!Array.isArray(c.progress[ch.id])) c.progress[ch.id] = []; });
    if (!Array.isArray(c.absent)) c.absent = [];
    if (!Array.isArray(c.passed)) c.passed = [];
    if (!c.automatismes || typeof c.automatismes !== 'object') c.automatismes = {};
    if (!Array.isArray(c.sessionLog)) c.sessionLog = [];
    if (c.lastSession === undefined) c.lastSession = null;
    if (c.lastExitTicket === undefined) c.lastExitTicket = null;
    if (!c.exRecords || typeof c.exRecords !== 'object') c.exRecords = {};
    if (!c.objectifsDone || typeof c.objectifsDone !== 'object') c.objectifsDone = {};
    if (!c.objectifsToday || typeof c.objectifsToday !== 'object') c.objectifsToday = {};
  });
  if (!Array.isArray(appState.schedule)) appState.schedule = [];
  // Nettoyer d'éventuels créneaux pointant vers une classe supprimée et normaliser la semaine
  appState.schedule.forEach(s => {
    if (s && s.classId && !appState.classes[s.classId]) s.classId = '';
    if (s && !['AB', 'A', 'B'].includes(s.week)) s.week = 'AB';
  });
  if (appState.prefs.showClock === undefined) appState.prefs.showClock = true;
  if (appState.prefs.slotRemindMin === undefined) appState.prefs.slotRemindMin = 5;
  if (appState.prefs.autoSwitchClass === undefined) appState.prefs.autoSwitchClass = true;
  if (!['A', 'B'].includes(appState.prefs.scheduleWeek)) appState.prefs.scheduleWeek = 'A';
  if (!appState.firstSeenAt) appState.firstSeenAt = Date.now();
  if (appState.lastBackupAt === undefined) appState.lastBackupAt = 0;
  if (appState.backupSnoozeUntil === undefined) appState.backupSnoozeUntil = 0;
}

function saveAppState() {
  try { localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(appState)); } catch (e) {}
}

function getActiveClass() {
  if (!appState.classes[appState.activeClassId]) {
    appState.activeClassId = Object.keys(appState.classes)[0];
  }
  return appState.classes[appState.activeClassId];
}


/* ==================== ÉTAT DE LA SÉANCE ACTIVE ==================== */
let activeChapterId = CHAPTERS.length ? CHAPTERS[0].id : '';
let activeSequence = null;
let activeHubPeriod = 'all';
let flatExercises = [];
let currentGlobalIdx = 0;
let activeFilter = 'all';
let activeLevelFilter = 'all';
let revealedSet = new Set();
let stepBarOverrides = {};
let hintVisible = false;
let sosLevel = 0; // 0: caché, 1: 1er déclic, 2: 2e déclic, 3: 1re étape amorcée
let zoom = 1;

function getChapterById(id) {
  return CHAPTERS.find(c => c.id === id) || CHAPTERS[0];
}

function getSequenceById(seqId) {
  return SPIRAL_PROGRESSION.find(s => s.id === seqId) || null;
}

function getActiveContextTitle() {
  const ch = getChapterById(activeChapterId);
  return activeSequence ? `${activeSequence.code} — ${activeSequence.title}` : ch.title;
}

function buildFlatExercises(chapter, seq = null) {
  const full = [];
  chapter.sheets.forEach((s, sIdx) => {
    s.exercises.forEach((e, eIdx) => {
      full.push({
        globalIdx: full.length,
        origGlobalIdx: full.length,
        sheetIdx: sIdx,
        exoIdx: eIdx,
        sheetId: s.id,
        sheetShort: s.shortName,
        sheetFull: s.fullName,
        exo: e
      });
    });
  });
  if (!seq || !Array.isArray(seq.exNums) || seq.exNums.length === 0) return full;
  const byNum = new Map(full.map(it => [it.exo.num, it]));
  const filtered = [];
  seq.exNums.forEach(num => {
    const found = byNum.get(num);
    if (found) {
      filtered.push({ ...found, globalIdx: filtered.length });
    }
  });
  return filtered.length ? filtered : full;
}

function getCompletedSet() {
  const cls = getActiveClass();
  if (!cls.progress[activeChapterId]) cls.progress[activeChapterId] = [];
  return cls.progress[activeChapterId];
}

function getStorageIdx(localIdx) {
  const item = flatExercises[localIdx];
  return item && item.origGlobalIdx !== undefined ? item.origGlobalIdx : localIdx;
}

function isItemDone(localIdx) {
  return getCompletedSet().includes(getStorageIdx(localIdx));
}

function toggleCompletedIdx(localIdx, forceAdd = false) {
  const arr = getCompletedSet();
  const sIdx = getStorageIdx(localIdx);
  const pos = arr.indexOf(sIdx);
  if (pos === -1) arr.push(sIdx);
  else if (!forceAdd) arr.splice(pos, 1);
  saveAppState();
}

function setHubViewMode(mode) {
  appState.prefs.hubViewMode = mode;
  saveAppState();
  renderHub();
}

function setHubPeriodFilter(p) {
  activeHubPeriod = p;
  renderHub();
}


/* ==================== VUE 1 : HUB ENSEIGNANT ==================== */
function renderHub() {
  const cls = getActiveClass();

  // Met à jour dynamiquement le compteur d'exercices dans la barre de recherche du Hub
  const searchInput = document.getElementById('hubGlobalSearchInput');
  if (searchInput && CHAPTERS.length > 0) {
    const totalExCount = CHAPTERS.reduce((sum, ch) => sum + (ch.sheets || []).reduce((s, sh) => s + (sh.exercises || []).length, 0), 0);
    searchInput.placeholder = `Rechercher un exercice parmi les ${totalExCount} (ex : vitesse, échelle, réciproque, Scratch, Pythagore...)`;
  }

  // Mode d'affichage : Progression Spiralée (P1->P5) ou Vue par Chapitres
  const mode = (appState.prefs.hubViewMode === 'chapters' || SPIRAL_PROGRESSION.length === 0) ? 'chapters' : 'spiral';
  const btnSpiral = document.getElementById('btnHubModeSpiral');
  const btnChapters = document.getElementById('btnHubModeChapters');
  const sec1Title = document.getElementById('hubSec1Title');
  const periodBar = document.getElementById('hubPeriodPills');
  if (btnSpiral) btnSpiral.classList.toggle('active', mode === 'spiral');
  if (btnChapters) btnChapters.classList.toggle('active', mode === 'chapters');

  const grid = document.getElementById('hubChaptersGrid');
  if (CHAPTERS.length === 0) {
    periodBar.style.display = 'none';
    grid.innerHTML = `<div class="settings-card" style="grid-column:1/-1; border-color:#fca5a5; background:#fef2f2; color:#991b1b;">
      <strong>⚠️ Aucun chapitre chargé.</strong> Vérifie que le dossier <code>chapitres/</code> se trouve bien dans le même dossier que <code>index.html</code>.
    </div>`;
  } else if (mode === 'spiral') {
    sec1Title.innerHTML = `📅 1. Progression spiralée 4<sup>e</sup> (${SPIRAL_PROGRESSION.length} micro-séquences REP+)`;
    periodBar.style.display = 'flex';
    const periods = [
      { id: 'all', label: 'Toute l’année (Août → Juil)' },
      { id: '1', label: 'P1 • Août–Oct' },
      { id: '2', label: 'P2 • Oct–Déc' },
      { id: '3', label: 'P3 • Jan–Mars' },
      { id: '4', label: 'P4 • Mars–Mai' },
      { id: '5', label: 'P5 • Mai–Juil' }
    ];
    periodBar.innerHTML = periods.map(p =>
      `<button type="button" class="period-pill ${String(activeHubPeriod) === p.id ? 'active' : ''}" onclick="setHubPeriodFilter('${p.id}')">${p.label}</button>`
    ).join('');

    let html = '';
    let lastPeriod = null;
    SPIRAL_PROGRESSION.forEach(seq => {
      if (activeHubPeriod !== 'all' && String(seq.period) !== String(activeHubPeriod)) return;
      const ch = getChapterById(seq.chapterId);
      if (!ch) return;
      const items = buildFlatExercises(ch, seq);
      const doneArr = cls.progress[ch.id] || [];
      const doneCount = items.filter(it => doneArr.includes(it.origGlobalIdx)).length;
      const totalExos = items.length;
      const pct = totalExos > 0 ? Math.round((doneCount / totalExos) * 100) : 0;

      if (seq.period !== lastPeriod) {
        const periodSeqs = SPIRAL_PROGRESSION.filter(s => s.period === seq.period);
        html += `<div class="period-heading"><span>📌 ${seq.periodLabel}</span><span style="font-size:0.82rem; font-weight:700; opacity:0.9;">${periodSeqs.length} séquences</span></div>`;
        lastPeriod = seq.period;
      }

      html += `
        <div class="chapter-card" onclick="openSequence('${seq.id}')">
          <div>
            <div class="seq-meta-row">
              <span class="chapter-tag">P${seq.period} • ${seq.code}</span>
              <span class="seq-duration-pill">⏱️ ${seq.duration}</span>
              <span class="seq-source-pill">${ch.title}</span>
            </div>
            <h2>${seq.title}</h2>
            <p class="chapter-desc">${seq.attendus}</p>
          </div>
          <div class="chapter-progress-wrap">
            <div class="chapter-progress-meta">
              <span>Avancement (${escapeHtml(cls.name)})</span>
              <span>${doneCount} / ${totalExos} exos (${pct} %)</span>
            </div>
            <div class="chapter-progress-bar">
              <div class="chapter-progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-primary" style="flex:1.4; padding:10px; font-size:0.95rem;" onclick="event.stopPropagation(); openSequence('${seq.id}')">
              🚀 Ouvrir (${totalExos} exos)
            </button>
            <button class="btn btn-flash" style="flex:1; padding:10px; font-size:0.92rem;" onclick="event.stopPropagation(); launchHubFlashSeq('${seq.id}')" title="Démarrer les Questions Flash de cette séquence">
              ⚡ Flash
            </button>
          </div>
        </div>`;
    });
    grid.innerHTML = html;
  } else {
    sec1Title.innerHTML = `📚 1. Vue par Chapitres (${CHAPTERS.length} thèmes complets)`;
    periodBar.style.display = 'none';
    grid.innerHTML = CHAPTERS.map(ch => {
      const totalExos = getChapterExoCount(ch);
      const doneCount = (cls.progress[ch.id] || []).length;
      const pct = totalExos > 0 ? Math.round((doneCount / totalExos) * 100) : 0;
      return `
        <div class="chapter-card" onclick="openChapter('${ch.id}')">
          <div>
            <span class="chapter-tag">${ch.tag}</span>
            <h2>${ch.fullTitle}</h2>
            <p class="chapter-desc">${ch.description}</p>
          </div>
          <div class="chapter-progress-wrap">
            <div class="chapter-progress-meta">
              <span>Avancement (${escapeHtml(cls.name)})</span>
              <span>${doneCount} / ${totalExos} faits (${pct} %)</span>
            </div>
            <div class="chapter-progress-bar">
              <div class="chapter-progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-primary" style="flex:1.4; padding:10px; font-size:0.95rem;" onclick="event.stopPropagation(); openChapter('${ch.id}')">
              🚀 Ouvrir la séance
            </button>
            <button class="btn btn-flash" style="flex:1; padding:10px; font-size:0.92rem;" onclick="event.stopPropagation(); launchHubFlash('${ch.id}')" title="Démarrer l'échauffement 5 min sur ce chapitre">
              ⚡ Questions Flash
            </button>
          </div>
        </div>`;
    }).join('');
  }

  // Select classe
  const sel = document.getElementById('hubClassSelect');
  sel.innerHTML = Object.entries(appState.classes)
    .map(([id, c]) => `<option value="${id}" ${id === appState.activeClassId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`)
    .join('');

  // Textarea et chips absents
  document.getElementById('hubStudentsTextarea').value = cls.students.join('\n');
  const chips = document.getElementById('hubStudentsChips');
  if (cls.students.length === 0) {
    chips.innerHTML = `<div style="color:var(--text-muted); font-size:0.84rem;">Aucun élève enregistré.</div>`;
  } else {
    chips.innerHTML = cls.students.map((name, idx) => {
      const isAbs = cls.absent.includes(name);
      return `
        <button type="button" class="student-chip ${isAbs ? 'is-absent' : ''}" onclick="toggleHubAbsent(${idx})">
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(name)}</span>
          <span>${isAbs ? '🚫' : '✓'}</span>
        </button>`;
    }).join('');
  }

  // Préférences
  document.getElementById('prefDys').checked = appState.prefs.dysMode;
  document.getElementById('prefZoom').value = appState.prefs.zoomPercent;
  document.getElementById('prefZoomLabel').textContent = `${appState.prefs.zoomPercent} %`;
  document.getElementById('prefSound').checked = appState.prefs.soundOn;
  const volVal = appState.prefs.soundVolume !== undefined ? appState.prefs.soundVolume : 90;
  document.getElementById('prefVolume').value = volVal;
  document.getElementById('prefVolLabel').textContent = `${volVal} %`;
  document.getElementById('prefBarModels').checked = appState.prefs.showBarModels !== false;
  document.getElementById('prefTimer').value = String(appState.prefs.defaultTimerMin);
  renderHubBackupBanner();
  renderHubTargetBanner();
  renderHubClassGoal();
  renderHubResumeBanner();
  renderHubAutoTracker();
  renderHubExerciceurs();
}

function selectActiveClass(classId) {
  appState.activeClassId = classId;
  saveAppState();
  if (typeof loadGroupsStateForActiveClass === 'function') loadGroupsStateForActiveClass();
  renderHub();
}

function openNewClassForm() {
  document.getElementById('newClassForm').style.display = 'flex';
  document.getElementById('newClassNameInput').value = '';
  document.getElementById('newClassNameInput').focus();
}
function closeNewClassForm() { document.getElementById('newClassForm').style.display = 'none'; }

function confirmNewClass() {
  const name = document.getElementById('newClassNameInput').value.trim();
  if (!name) return;
  const id = 'cls_' + Date.now();
  appState.classes[id] = { name, students: [], absent: [], passed: [], progress: buildEmptyProgress(), automatismes: {}, exRecords: {}, objectifsDone: {}, objectifsToday: {} };
  appState.activeClassId = id;
  saveAppState();
  closeNewClassForm();
  renderHub();
}

function askDeleteClass() {
  const keys = Object.keys(appState.classes);
  const msg = document.getElementById('hubStatusMsg');
  if (keys.length <= 1) {
    msg.textContent = 'Impossible de supprimer la dernière classe.';
    return;
  }
  document.getElementById('deleteClassMsg').textContent = `Supprimer la classe « ${getActiveClass().name} » ?`;
  document.getElementById('deleteClassConfirm').classList.add('open');
}
function cancelDeleteClass() { document.getElementById('deleteClassConfirm').classList.remove('open'); }
function confirmDeleteClass() {
  const deletedId = appState.activeClassId;
  delete appState.classes[deletedId];
  if (Array.isArray(appState.schedule)) {
    appState.schedule.forEach(s => {
      if (s && s.classId === deletedId) s.classId = '';
    });
  }
  appState.activeClassId = Object.keys(appState.classes)[0];
  saveAppState();
  cancelDeleteClass();
  renderHub();
  updateClockAndSchedule();
}

function saveHubStudentList() {
  const raw = document.getElementById('hubStudentsTextarea').value;
  const unique = [...new Set(raw.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean))];
  const cls = getActiveClass();
  cls.students = unique;
  cls.absent = cls.absent.filter(s => unique.includes(s));
  cls.passed = cls.passed.filter(s => unique.includes(s));
  saveAppState();
  renderHub();
  document.getElementById('hubStatusMsg').textContent = `✓ ${unique.length} élève(s) enregistré(s).`;
}

function toggleHubAbsent(idx) {
  const cls = getActiveClass();
  const name = cls.students[idx];
  if (!name) return;
  if (cls.absent.includes(name)) cls.absent = cls.absent.filter(s => s !== name);
  else cls.absent.push(name);
  saveAppState();
  renderHub();
}

function clearAbsentsCurrentClass() {
  getActiveClass().absent = [];
  saveAppState();
  renderHub();
}

function updatePref(key, value) {
  appState.prefs[key] = value;
  saveAppState();
  applyPrefsToUI();
  if (key === 'zoomPercent') document.getElementById('prefZoomLabel').textContent = `${value} %`;
  if (key === 'soundVolume') document.getElementById('prefVolLabel').textContent = `${value} %`;
}

function applyPrefsToUI() {
  document.body.classList.toggle('dys-mode', !!appState.prefs.dysMode);
  const btnDys = document.getElementById('btnDys');
  if (btnDys) btnDys.classList.toggle('active-tool', !!appState.prefs.dysMode);

  zoom = (appState.prefs.zoomPercent || 100) / 100;
  document.documentElement.style.setProperty('--scale', zoom);

  timerSoundOn = !!appState.prefs.soundOn;
  const sBtn = document.getElementById('timerSoundBtn');
  if (sBtn) sBtn.textContent = timerSoundOn ? '🔔' : '🔕';
}


/* ==================== EXPORT / IMPORT JSON ==================== */
const BACKUP_REMINDER_DAYS = 15;

function renderHubBackupBanner() {
  const sec = document.getElementById('hubBackupSection');
  const prefInfo = document.getElementById('prefBackupInfo');
  const lastAt = Number(appState.lastBackupAt) || 0;
  const refAt = lastAt || Number(appState.firstSeenAt) || Date.now();
  const daysSince = Math.floor((Date.now() - refAt) / 86400000);

  if (prefInfo) {
    if (lastAt > 0) {
      const d = new Date(lastAt);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = d.getFullYear();
      prefInfo.textContent = `Dernière sauvegarde : ${dd}/${mm}/${yyyy} (il y a ${daysSince} j)`;
      prefInfo.style.color = daysSince >= BACKUP_REMINDER_DAYS ? '#b45309' : 'var(--green-700)';
    } else {
      prefInfo.textContent = 'Aucune sauvegarde exportée pour le moment';
      prefInfo.style.color = 'var(--text-muted)';
    }
  }

  if (!sec) return;
  const snoozed = Date.now() < (Number(appState.backupSnoozeUntil) || 0);
  if (daysSince < BACKUP_REMINDER_DAYS || snoozed) {
    sec.style.display = 'none';
    sec.innerHTML = '';
    return;
  }

  sec.style.display = 'block';
  const msg = lastAt > 0
    ? `Ta dernière sauvegarde <strong>.json</strong> date d'il y a <strong>${daysSince} jours</strong>.`
    : `Tu utilises l'application depuis <strong>${daysSince} jours</strong> sans avoir encore exporté de sauvegarde <strong>.json</strong>.`;
  sec.innerHTML = `
    <div class="backup-reminder-banner">
      <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:240px;">
        <span style="font-size:1.55rem;">💾</span>
        <div>
          <div style="font-size:0.94rem; font-weight:900; color:#78350f;">Sauvegarde de sécurité conseillée (anti-perte navigateur)</div>
          <div style="font-size:0.84rem; font-weight:600; color:#92400e;">${msg} Exporte tes classes, ton EDT et le suivi des 39 automatismes en 1 clic.</div>
        </div>
      </div>
      <div class="hub-row">
        <button type="button" class="btn btn-primary" style="padding:8px 14px;" onclick="exportBackupJson()">💾 Sauvegarder (.json)</button>
        <button type="button" class="btn btn-secondary" style="padding:8px 12px;" onclick="snoozeBackupReminder()">Plus tard (7 j)</button>
      </div>
    </div>`;
}

function snoozeBackupReminder() {
  appState.backupSnoozeUntil = Date.now() + 7 * 86400000;
  saveAppState();
  renderHubBackupBanner();
}

function exportBackupJson() {
  appState.lastBackupAt = Date.now();
  appState.backupSnoozeUntil = 0;
  saveAppState();
  const dateTag = new Date().toISOString().slice(0, 10);
  let extraData = {};
  try {
    const pRaw = localStorage.getItem('ph_maths4e_prog_timeline_v1');
    const fRaw = localStorage.getItem('ph_maths4e_tbi_favs_v1');
    const cRaw = localStorage.getItem('ph_maths4e_cup_islands_v1');
    if (pRaw) extraData.annualProg = JSON.parse(pRaw);
    if (fRaw) extraData.tbiFavs = JSON.parse(fRaw);
    if (cRaw) extraData.cupIslands = JSON.parse(cRaw);
  } catch (e) {}
  const payload = Object.assign({}, appState, { extraData });
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `reglages_maths_4e_paul_hermann_${dateTag}.json`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  renderHubBackupBanner();
  const msg = document.getElementById('hubStatusMsg');
  if (msg) msg.textContent = '✓ Sauvegarde .json exportée avec succès !';
}

function importBackupJson(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (parsed && parsed.classes && Object.keys(parsed.classes).length > 0) {
        if (parsed.extraData) {
          try {
            if (parsed.extraData.annualProg) localStorage.setItem('ph_maths4e_prog_timeline_v1', JSON.stringify(parsed.extraData.annualProg));
            if (Array.isArray(parsed.extraData.tbiFavs)) localStorage.setItem('ph_maths4e_tbi_favs_v1', JSON.stringify(parsed.extraData.tbiFavs));
            if (parsed.extraData.cupIslands) localStorage.setItem('ph_maths4e_cup_islands_v1', JSON.stringify(parsed.extraData.cupIslands));
          } catch (e) {}
          delete parsed.extraData;
        }
        appState = parsed;
        if (!appState.lastBackupAt) appState.lastBackupAt = Date.now();
        saveAppState();
        loadAppState();
        applyPrefsToUI();
        renderHub();
        if (typeof window.renderHubFavoritesBar === 'function') window.renderHubFavoritesBar();
        updateClockAndSchedule();
        document.getElementById('hubStatusMsg').textContent = '✓ Sauvegarde complète (classes, progression & favoris) importée !';
      }
    } catch (e) {
      document.getElementById('hubStatusMsg').textContent = '⚠️ Fichier JSON invalide.';
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}


/* ==================== NAVIGATION HUB <-> SÉANCE ==================== */
function openChapter(chapterId, seq = null, startIdx = 0) {
  activeChapterId = chapterId;
  activeSequence = seq;
  const chapter = getChapterById(chapterId);
  flatExercises = buildFlatExercises(chapter, seq);
  currentGlobalIdx = Math.max(0, Math.min(flatExercises.length - 1, Number(startIdx) || 0));
  activeFilter = 'all';
  activeLevelFilter = 'all';
  revealedSet = new Set();
  stepBarOverrides = {};
  evalSelection = {};
  hintVisible = false;
  sosLevel = 0;
  clearCanvas();

  applyPrefsToUI();
  setTimerPreset(appState.prefs.defaultTimerMin || 5);

  const label = seq ? `${seq.code} — ${seq.title}` : `${chapter.tag} : ${chapter.title}`;
  const titleEl = document.getElementById('sessionBrandTitle');
  const titleLbl = document.getElementById('sessionBrandLabel');
  if (titleLbl) titleLbl.textContent = label;
  else titleEl.textContent = label;
  titleEl.title = (seq ? `${seq.periodLabel} • ${seq.code} — ${seq.title}` : chapter.fullTitle) + ' (cliquer pour changer)';
  updateSessionClassBadge();

  document.getElementById('viewHub').classList.remove('active-view');
  document.getElementById('viewSession').classList.add('active-view');

  updateSessionExerciceurBtn();
  if (typeof renderSessionObjectivesBanner === 'function') renderSessionObjectivesBanner();
  renderFilters();
  renderSidebar();
  renderCard();
  recordClassLastSession();
  document.getElementById('mainStage').scrollTop = 0;
}

function getExerciceurForChapter(chapterId) {
  return EXERCICEURS.find(ex => ex.status === 'ready' && Array.isArray(ex.chapterIds) && ex.chapterIds.includes(chapterId)) || null;
}

function updateSessionExerciceurBtn() {
  const btn = document.getElementById('btnChapterExerciceur');
  if (!btn) return;
  const ex = getExerciceurForChapter(activeChapterId);
  if (ex) {
    btn.style.display = 'inline-flex';
    btn.title = `Ouvrir l'exerciseur : ${ex.title}`;
  } else {
    btn.style.display = 'none';
  }
}

function launchExerciceur(file) {
  if (!file) return;
  if (window.PH_ACCESS && window.PH_ACCESS.markTbiLaunch) window.PH_ACCESS.markTbiLaunch();
  const sep = file.includes('?') ? '&' : '?';
  window.open(`${file}${sep}from=espace`, '_blank');
}

function openActiveChapterExerciceur() {
  const ex = getExerciceurForChapter(activeChapterId);
  if (ex) launchExerciceur(ex.file);
}

function renderHubExerciceurs() {
  const sec = document.getElementById('hubExerciceursSection');
  const grid = document.getElementById('hubExerciceursGrid');
  if (!sec || !grid) return;
  if (!Array.isArray(EXERCICEURS) || EXERCICEURS.length === 0) {
    sec.style.display = 'none';
    return;
  }
  sec.style.display = 'block';
  grid.innerHTML = EXERCICEURS.map(ex => {
    let savedXp = 0, savedBest = 0;
    try {
      const raw = localStorage.getItem('paul_hermann_exerciceur_v1_' + ex.id);
      if (raw) {
        const parsed = JSON.parse(raw);
        savedXp = Number(parsed.xp) || 0;
        savedBest = Number(parsed.bestScore) || 0;
      }
    } catch (e) {}
    return `
      <div class="exerciceur-card">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="chapter-tag" style="background:#dcfce7; color:#166534;">${ex.icon} ${ex.badge}</span>
            ${savedXp > 0 || savedBest > 0 ? `<span style="font-size:0.76rem; font-weight:800; color:#b45309; background:#fef3c7; padding:3px 9px; border-radius:999px;">⭐ ${savedXp} XP • 🏆 ${savedBest} pts</span>` : ''}
          </div>
          <h3>${ex.title}</h3>
          <p class="chapter-desc">${ex.subtitle}</p>
        </div>
        <div class="ex-tags-row">
          ${(ex.tags || []).map(t => `<span class="ex-tag-chip">${t}</span>`).join('')}
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-exerciceur" style="flex:1.4; padding:10px; font-size:0.94rem;" onclick="launchExerciceur('${ex.file}')">
            🎮 Lancer l'exerciseur
          </button>
          <button type="button" class="btn btn-secondary" style="padding:10px 11px; font-size:0.86rem; font-weight:800;" onclick="openMissionModal('${ex.id}')" title="Créer une Mission Pronote ciblée (onglet, niveau, objectif + QR Code)">
            🎯 Mission
          </button>
          <button type="button" class="btn btn-secondary" style="padding:10px 11px; font-size:0.86rem; font-weight:800;" data-qrfile="${ex.file}" data-qrtitle="${ex.title.replace(/"/g, '&quot;')}" onclick="openQrModal(this.dataset.qrfile, this.dataset.qrtitle)" title="Afficher le QR Code en grand au TBI pour les élèves">
            📱 QR
          </button>
        </div>
      </div>`;
  }).join('');
}

function openSequence(seqId) {
  const seq = getSequenceById(seqId);
  if (!seq) return;
  openChapter(seq.chapterId, seq);
}

function launchHubFlashSeq(seqId) {
  openSequence(seqId);
  openFlashModal();
}

function goToHub() {
  dismissTimerAlert();
  closeTimerMenu();
  closeClassMenu();
  closeChapterMenu();
  closeSessionActMenu();
  closeSessionExpMenu();
  setClimateMode(0);
  stopTimer();
  toggleDrawing(false);
  toggleCalc(false);
  document.getElementById('viewSession').classList.remove('active-view');
  document.getElementById('viewHub').classList.add('active-view');
  renderHub();
}


/* ==================== VUE 2 : RENDU EXERCICES & CORRECTIONS ==================== */
function getTotalUnits(exo) {
  return exo.displayType === 'grid' ? exo.items.length : exo.steps.length;
}

function renderFilters() {
  const chapter = getChapterById(activeChapterId);
  const container = document.getElementById('sheetFilters');
  const presentSheetIds = new Set(flatExercises.map(it => it.sheetId));
  const sheetsToShow = chapter.sheets.filter(s => presentSheetIds.has(s.id));
  if (sheetsToShow.length <= 1) {
    container.style.display = 'none';
    container.innerHTML = '';
  } else {
    container.style.display = 'flex';
    const filters = [{ id: 'all', label: 'Toutes' }, ...sheetsToShow.map(s => ({ id: String(s.id), label: s.shortName }))];
    container.innerHTML = filters.map(f =>
      `<button class="filter-pill ${activeFilter === f.id ? 'active' : ''}" onclick="setFilter('${f.id}')">${f.label}</button>`
    ).join('');
  }

  const lvlContainer = document.getElementById('levelFilters');
  if (lvlContainer) {
    const levels = [
      { id: 'all', label: 'Tous', cls: 'active-all' },
      { id: 'Mise en route', label: 'Mise en route', cls: 'active-route' },
      { id: 'En action', label: 'En action', cls: 'active-action' },
      { id: 'Défi bonus', label: 'Défi bonus', cls: 'active-defi' }
    ];
    lvlContainer.innerHTML = levels.map(l =>
      `<button class="level-pill ${activeLevelFilter === l.id ? l.cls : ''}" onclick="setLevelFilter('${l.id}')">${l.label}</button>`
    ).join('');
  }
}

function setFilter(fId) { activeFilter = fId; renderFilters(); renderSidebar(); }
function setLevelFilter(lvl) { activeLevelFilter = lvl; renderFilters(); renderSidebar(); }

function renderSidebar() {
  const list = document.getElementById('exoList');
  const doneInView = flatExercises.filter((_, idx) => isItemDone(idx)).length;
  document.getElementById('progressBadge').textContent = `${doneInView} / ${flatExercises.length} faits`;

  let html = '';
  let lastSheetId = null;
  flatExercises.forEach(item => {
    if (activeFilter !== 'all' && String(item.sheetId) !== activeFilter) return;
    if (activeLevelFilter !== 'all' && item.exo.level !== activeLevelFilter) return;
    if (item.sheetId !== lastSheetId) {
      html += `<div class="sheet-group-label">${activeSequence ? `${activeSequence.code} (${activeSequence.duration}) — ${item.sheetShort}` : item.sheetFull}</div>`;
      lastSheetId = item.sheetId;
    }
    const isDone = isItemDone(item.globalIdx);
    const isActive = item.globalIdx === currentGlobalIdx;
    html += `
      <div class="exo-item ${isActive ? 'active' : ''}" onclick="selectGlobalExo(${item.globalIdx})">
        <button class="check-btn ${isDone ? 'done' : ''}" onclick="toggleDone(event, ${item.globalIdx})" title="Marquer comme fait">✓</button>
        <div class="exo-item-info">
          <div class="exo-item-meta">
            <span class="mini-dot ${item.exo.dotClass}"></span>
            Ex ${item.exo.num} • ${item.exo.level}
          </div>
          <div class="exo-item-title">${item.exo.title}</div>
        </div>
      </div>`;
  });
  list.innerHTML = html || `<div style="padding:14px 8px; text-align:center; font-size:0.84rem; color:var(--text-muted);">Aucun exercice pour ce filtre.</div>`;
}

function renderCorrectionContent(exo) {
  if (exo.displayType === 'grid') {
    return `
      <div class="items-correction-grid">
        ${exo.items.map((it, idx) => {
          const isRev = revealedSet.has(idx);
          const spanStyle = it.fullWidth ? 'style="grid-column: 1 / -1;"' : '';
          return `
            <div class="item-answer-card ${isRev ? 'revealed-card' : 'hidden-card'}" ${spanStyle} onclick="toggleUnit(${idx})" title="Cliquer pour dévoiler / masquer">
              <span class="item-badge">${it.badge}</span>
              ${isRev ? `<div style="flex:1; min-width:0;">${it.html}</div>` : `<div class="item-hidden-prompt" style="flex:1;">👁️ Cliquer pour dévoiler</div>`}
              ${it.sqrtAnim ? `<button type="button" class="btn-anim-mini" onclick="event.stopPropagation(); openSqrtAnimModal(${it.sqrtAnim}, ${idx})" title="Faire défiler les carrés parfaits pour encadrer √${it.sqrtAnim}">🎬 Animer</button>` : ''}
            </div>`;
        }).join('')}
      </div>`;
  }

  const _chMeta = (typeof activeChapterId !== 'undefined' ? activeChapterId : '') + ' ' + (exo.title || '');
  const _lastRevealed = revealedSet.size > 0;
  const _allStepsTxt = exo.steps.map(s => `${s.title || ''} ${s.calc || ''} ${s.response || ''}`).join(' ');
  const _geoCorrSvg = (_lastRevealed && typeof window.renderPythThalesCorrectionSvgHtml === 'function')
    ? window.renderPythThalesCorrectionSvgHtml(exo.statement || '', _allStepsTxt, exo.hint || '', _chMeta)
    : '';
  return `
    ${_geoCorrSvg}
    <div class="steps-stack">
      ${exo.steps.map((st, idx) => {
        const isRev = revealedSet.has(idx);
        if (!isRev) {
          return `
            <div class="notebook-card hidden-card" onclick="toggleUnit(${idx})" title="Cliquer pour dévoiler">
              <div class="notebook-header">
                <span class="notebook-qtitle">${st.title}</span>
                <span class="item-hidden-prompt">👁️ Cliquer pour dévoiler</span>
              </div>
            </div>`;
        }
        const hasBar = !!st.barModel;
        const barVisible = hasBar && (stepBarOverrides[idx] !== undefined ? stepBarOverrides[idx] : appState.prefs.showBarModels !== false);
        return `
          <div class="notebook-card revealed-card">
            <div class="notebook-header">
              <span class="notebook-qtitle">${st.title}</span>
              <div style="display:flex; align-items:center; gap:6px;">
                ${hasBar ? `<button class="btn btn-bar-toggle ${barVisible ? 'active-bar' : ''}" style="padding:3px 9px; font-size:0.75rem;" onclick="toggleStepBar(${idx})">📊 Diagramme</button>` : ''}
                <button class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="toggleUnit(${idx})">Masquer</button>
              </div>
            </div>
            <div class="notebook-body">
              ${st.table ? `<div class="nb-block"><span class="nb-label">Tableau</span><div>${st.table}</div></div>` : ''}
              ${st.calc ? `<div class="nb-block"><span class="nb-label">Calcul</span><div class="nb-calc-line">${st.calc}</div></div>` : ''}
              ${barVisible ? renderBarModel(st.barModel) : ''}
              ${st.response ? `<div class="nb-block"><span class="nb-label">Réponse</span><div class="nb-response"><span class="nb-check-icon">✓</span><div>${st.response}</div></div></div>` : ''}
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

function renderCard() {
  const item = flatExercises[currentGlobalIdx];
  const exo = item.exo;
  const total = getTotalUnits(exo);
  const revCount = revealedSet.size;
  const isDone = isItemDone(currentGlobalIdx);

  document.getElementById('breadcrumbText').textContent = `${item.sheetFull} • Exercice ${currentGlobalIdx + 1} / ${flatExercises.length}`;
  document.getElementById('headerBadge').innerHTML = `<span class="badge ${exo.levelClass}">${exo.level}</span>`;

  const markBtn = document.getElementById('markDoneBtn');
  markBtn.textContent = isDone ? '✓ Fait' : '○ Marquer comme fait';
  markBtn.className = isDone ? 'btn btn-success' : 'btn btn-secondary';

  document.getElementById('prevBtn').disabled = currentGlobalIdx === 0;
  document.getElementById('nextBtn').disabled = currentGlobalIdx === flatExercises.length - 1;
  document.getElementById('bottomCounter').textContent = `Ex. ${currentGlobalIdx + 1} / ${flatExercises.length}`;

  const hintHtml = hintVisible
    ? `<div class="hint-box"><div class="hint-title">💡 Coup de pouce</div><div>${exo.hint}</div></div>`
    : '';
  const sosHtml = sosLevel > 0 ? buildSosHelpHtml(exo, sosLevel) : '';

  const showGlobalBarBtn = exo.displayType === 'steps' && exo.steps.some(s => s.barModel);
  const barsOn = appState.prefs.showBarModels !== false;

  const canRegen = typeof exo.generate === 'function';
  const variantCount = exo._variantCount || 0;
  const regenControls = canRegen ? `
    <div class="card-header-actions">
      ${variantCount > 0 ? `<span class="variant-pill">Variante #${variantCount}</span>` : ''}
      <button class="btn btn-regen" onclick="regenerateCurrentExo()" title="Générer de nouvelles valeurs aléatoires (R)">🎲 Nouvelles valeurs</button>
      ${variantCount > 0 ? `<button class="btn btn-secondary" style="padding:6px 10px;" onclick="resetCurrentExoOriginal()" title="Revenir à l'énoncé d'origine (celui du PDF)">↺ Original</button>` : ''}
    </div>` : '';

  document.getElementById('exoCard').innerHTML = `
    <div class="card-header">
      <h2 class="card-title">Exercice ${exo.num} — ${exo.title}</h2>
      ${regenControls}
    </div>
    <div class="statement">${exo.statement}</div>
    <div class="pedago-section">
      <div class="pedago-toolbar">
        <div class="pedago-buttons">
          <button class="btn btn-secondary" onclick="speakCurrentExercise()" title="Lire l'énoncé à voix haute (synthèse vocale)">🔊 Écouter</button>
          <button class="btn btn-hint" onclick="toggleHint()">💡 ${hintVisible ? 'Masquer le coup de pouce' : 'Coup de pouce'}</button>
          <button class="btn btn-sos" onclick="advanceSosHelp()" title="Aide graduée en 3 niveaux pour élèves bloqués">🆘 ${sosLevel === 0 ? 'Aide pas à pas' : `Aide (${sosLevel}/3)`}</button>
          ${showGlobalBarBtn ? `<button class="btn btn-bar-toggle ${barsOn ? 'active-bar' : ''}" onclick="toggleGlobalBarModels()">📊 Diagrammes en barres : ${barsOn ? 'ON' : 'OFF'}</button>` : ''}
          ${revCount < total ? `<button class="btn btn-success" onclick="revealNext()">▶ Étape suivante (${revCount}/${total})</button>` : ''}
          ${revCount < total ? `<button class="btn btn-primary" onclick="revealAll()">👁️ Tout afficher</button>` : ''}
          ${revCount > 0 ? `<button class="btn btn-secondary" onclick="hideAll()">↺ Tout masquer</button>` : ''}
        </div>
        <span style="font-size:0.84rem; font-weight:700; color:var(--text-muted);">Correction : ${revCount} / ${total}</span>
      </div>
      ${hintHtml}
      ${sosHtml}
      ${renderCorrectionContent(exo)}
    </div>`;
}

function toggleGlobalBarModels() {
  appState.prefs.showBarModels = !(appState.prefs.showBarModels !== false);
  stepBarOverrides = {};
  saveAppState();
  renderCard();
}

function toggleStepBar(idx) {
  const current = stepBarOverrides[idx] !== undefined ? stepBarOverrides[idx] : (appState.prefs.showBarModels !== false);
  stepBarOverrides[idx] = !current;
  renderCard();
}

function selectGlobalExo(gIdx) {
  currentGlobalIdx = gIdx;
  revealedSet = new Set();
  stepBarOverrides = {};
  hintVisible = false;
  sosLevel = 0;
  clearCanvas();
  renderSidebar();
  renderCard();
  recordClassLastSession();
  document.getElementById('mainStage').scrollTop = 0;
  closeMobileDrawer();
}
function prevExo() { if (currentGlobalIdx > 0) selectGlobalExo(currentGlobalIdx - 1); }
function nextExo() { if (currentGlobalIdx < flatExercises.length - 1) selectGlobalExo(currentGlobalIdx + 1); }

function toggleUnit(idx) {
  const exo = flatExercises[currentGlobalIdx].exo;
  if (revealedSet.has(idx)) revealedSet.delete(idx);
  else revealedSet.add(idx);
  if (revealedSet.size === getTotalUnits(exo)) {
    toggleCompletedIdx(currentGlobalIdx, true);
    renderSidebar();
  }
  renderCard();
}

function revealNext() {
  const exo = flatExercises[currentGlobalIdx].exo;
  const total = getTotalUnits(exo);
  for (let i = 0; i < total; i++) {
    if (!revealedSet.has(i)) {
      revealedSet.add(i);
      if (revealedSet.size === total) { toggleCompletedIdx(currentGlobalIdx, true); renderSidebar(); }
      renderCard();
      return;
    }
  }
}

function revealAll() {
  const total = getTotalUnits(flatExercises[currentGlobalIdx].exo);
  for (let i = 0; i < total; i++) revealedSet.add(i);
  toggleCompletedIdx(currentGlobalIdx, true);
  renderSidebar();
  renderCard();
}

function hideAll() { revealedSet = new Set(); renderCard(); }

function toggleDone(ev, gIdx) {
  ev.stopPropagation();
  toggleCompletedIdx(gIdx, false);
  renderSidebar();
  if (gIdx === currentGlobalIdx) renderCard();
}
function toggleCurrentDone() { toggleCompletedIdx(currentGlobalIdx, false); renderSidebar(); renderCard(); }
function toggleHint() { hintVisible = !hintVisible; renderCard(); }

function regenerateCurrentExo() {
  const item = flatExercises[currentGlobalIdx];
  if (!item || !item.exo || typeof item.exo.generate !== 'function') return;
  const exo = item.exo;
  if (!exo._original) {
    exo._original = {
      statement: exo.statement,
      hint: exo.hint,
      items: exo.items ? [...exo.items] : undefined,
      steps: exo.steps ? [...exo.steps] : undefined
    };
  }
  const generated = exo.generate();
  if (!generated) return;
  if (generated.statement !== undefined) exo.statement = generated.statement;
  if (generated.hint !== undefined) exo.hint = generated.hint;
  if (generated.items !== undefined) exo.items = generated.items;
  if (generated.steps !== undefined) exo.steps = generated.steps;
  exo._variantCount = (exo._variantCount || 0) + 1;
  revealedSet = new Set();
  stepBarOverrides = {};
  clearCanvas();
  renderCard();
}

function resetCurrentExoOriginal() {
  const item = flatExercises[currentGlobalIdx];
  if (!item || !item.exo || !item.exo._original) return;
  const exo = item.exo;
  exo.statement = exo._original.statement;
  exo.hint = exo._original.hint;
  if (exo._original.items !== undefined) exo.items = [...exo._original.items];
  if (exo._original.steps !== undefined) exo.steps = [...exo._original.steps];
  exo._variantCount = 0;
  revealedSet = new Set();
  stepBarOverrides = {};
  clearCanvas();
  renderCard();
}


/* ==================== REPRISE EN 1 CLIC & JOURNAL DE BORD ==================== */
function formatFrenchDateTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (isNaN(d.getTime())) return '';
  const days = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
  const dayName = days[d.getDay()];
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dayName} ${dd}/${mm}/${yyyy} à ${hh}h${min}`;
}

function recordClassLastSession() {
  const cls = getActiveClass();
  const item = flatExercises[currentGlobalIdx];
  if (!cls || !item) return;
  cls.lastSession = {
    chapterId: activeChapterId,
    seqId: activeSequence ? activeSequence.id : null,
    globalIdx: currentGlobalIdx,
    exoNum: item.exo.num,
    exoTitle: item.exo.title,
    contextTitle: getActiveContextTitle(),
    timestamp: Date.now()
  };
  saveAppState();
}

function logCurrentSessionToJournal() {
  const cls = getActiveClass();
  const selected = getSelectedSlice();
  if (!cls || !selected.length) return;
  if (!Array.isArray(cls.sessionLog)) cls.sessionLog = [];
  const firstEx = selected[0].exo.num;
  const lastEx = selected[selected.length - 1].exo.num;
  const rangeStr = firstEx === lastEx ? `Ex ${firstEx}` : `Ex ${firstEx} → Ex ${lastEx}`;
  const hw = (document.getElementById('homeworkInput') && document.getElementById('homeworkInput').value.trim()) || '';
  const entry = {
    timestamp: Date.now(),
    chapterId: activeChapterId,
    seqId: activeSequence ? activeSequence.id : null,
    globalIdx: selected[selected.length - 1].globalIdx,
    contextTitle: getActiveContextTitle(),
    exoRange: rangeStr,
    count: selected.length,
    homework: hw
  };
  // Éviter les doublons immédiats (< 2 min sur même chapitre/plage)
  const prev = cls.sessionLog[0];
  if (prev && prev.chapterId === entry.chapterId && prev.exoRange === entry.exoRange && (entry.timestamp - prev.timestamp) < 120000) {
    cls.sessionLog[0] = entry;
  } else {
    cls.sessionLog.unshift(entry);
    cls.sessionLog = cls.sessionLog.slice(0, 30);
  }
  recordClassLastSession();
  saveAppState();
}

function resumeLastClassSession() {
  const cls = getActiveClass();
  const ls = cls && cls.lastSession;
  if (!ls || !ls.chapterId) return;
  const seq = ls.seqId ? getSequenceById(ls.seqId) : null;
  openChapter(ls.chapterId, seq, ls.globalIdx || 0);
}

function clearLastClassSession() {
  const cls = getActiveClass();
  if (!cls) return;
  cls.lastSession = null;
  saveAppState();
  renderHubResumeBanner();
}

function renderHubResumeBanner() {
  const box = document.getElementById('hubResumeSection');
  if (!box) return;
  const cls = getActiveClass();
  const ls = cls && cls.lastSession;
  const logCount = (cls && Array.isArray(cls.sessionLog)) ? cls.sessionLog.length : 0;
  if (!ls && logCount === 0) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  box.style.display = 'block';
  const dtStr = ls && ls.timestamp ? formatFrenchDateTime(ls.timestamp) : '';
  const et = cls && cls.lastExitTicket;
  let etPillHtml = '';
  if (et && et.level && (Date.now() - (et.timestamp || 0)) < 14 * 86400000) {
    const etMap = {
      green: { cls: 'et-green', txt: '🟢 Majorité réussie' },
      orange: { cls: 'et-orange', txt: '🟠 Mitigé — penser à 1 question flash de réactivation' },
      red: { cls: 'et-red', txt: '🔴 Fragile — reprendre la notion en début de séance' }
    };
    const info = etMap[et.level];
    if (info) {
      etPillHtml = `<div class="exit-ticket-meta-pill ${info.cls}">
        <span>🎫 Dernier ticket (${escapeHtml(et.contextTitle || '')}) : ${info.txt}</span>
        ${et.level !== 'green' ? `<button type="button" class="btn btn-flash" style="padding:2px 9px; font-size:0.74rem;" onclick="launchExitTicketReactivation()">⚡ Flash réactivation</button>` : ''}
      </div>`;
    }
  }
  box.innerHTML = `
    <div class="resume-banner">
      <div class="resume-banner-info">
        <div class="resume-banner-kicker">
          <span>⏱️ Reprise rapide — ${escapeHtml(cls.name)}</span>
          ${dtStr ? `<span class="journal-date-pill">📅 ${dtStr}</span>` : ''}
        </div>
        <div class="resume-banner-title">${ls ? `${ls.contextTitle} — Exercice ${ls.exoNum}` : `Historique de ${escapeHtml(cls.name)}`}</div>
        ${ls ? `<div class="resume-banner-meta">Dernier exercice ouvert : ${ls.exoTitle}</div>` : ''}
        ${etPillHtml}
      </div>
      <div class="hub-row">
        ${ls ? `<button type="button" class="btn btn-primary" style="padding:10px 18px; font-size:0.95rem;" onclick="resumeLastClassSession()">▶ Reprendre la séance</button>` : ''}
        <button type="button" class="btn btn-secondary" style="padding:10px 14px; font-size:0.9rem; font-weight:700;" onclick="openJournalModal()">📖 Journal de bord (${logCount})</button>
        ${ls ? `<button type="button" class="btn btn-danger-soft" style="padding:10px 12px; font-size:0.9rem; font-weight:700;" onclick="clearLastClassSession()" title="Annuler la reprise rapide pour ${escapeHtml(cls.name)}">✕ Annuler</button>` : ''}
      </div>
    </div>`;
}

function openJournalModal() {
  const cls = getActiveClass();
  document.getElementById('journalModalTitle').textContent = `📖 Journal de bord — ${cls.name}`;
  renderJournalList();
  document.getElementById('journalModal').classList.add('open');
}

function closeJournalModal() {
  document.getElementById('journalModal').classList.remove('open');
}

function openFromJournal(idx) {
  const cls = getActiveClass();
  const entry = cls.sessionLog && cls.sessionLog[idx];
  if (!entry) return;
  closeJournalModal();
  const seq = entry.seqId ? getSequenceById(entry.seqId) : null;
  openChapter(entry.chapterId, seq, entry.globalIdx || 0);
}

function clearClassJournal() {
  const cls = getActiveClass();
  cls.sessionLog = [];
  saveAppState();
  renderJournalList();
  renderHubResumeBanner();
}

function renderJournalList() {
  const cls = getActiveClass();
  const list = (cls && Array.isArray(cls.sessionLog)) ? cls.sessionLog : [];
  const container = document.getElementById('journalListContainer');
  if (!container) return;
  if (list.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding:24px; color:var(--text-muted); font-weight:700;">
      Aucune séance enregistrée pour <strong>${escapeHtml(cls.name)}</strong>.<br>
      <span style="font-size:0.84rem; font-weight:500;">Clique sur « 📋 Fin de séance (Pronote) → Copier pour Pronote » en fin de cours pour archiver automatiquement la séance avec le jour et l'heure.</span>
    </div>`;
    return;
  }
  container.innerHTML = list.map((e, i) => {
    const etCls = e.exitTicketLevel ? ` et-${e.exitTicketLevel}` : '';
    const isTicket = !!e.exitTicketLevel || String(e.exoRange || '').startsWith('🎫');
    const rangeTxt = isTicket ? e.exoRange : `${e.exoRange} (${e.count} exo${e.count > 1 ? 's' : ''})`;
    return `
    <div class="journal-entry${etCls}">
      <div style="display:flex; flex-direction:column; gap:4px; flex:1; min-width:220px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="journal-date-pill">📅 ${formatFrenchDateTime(e.timestamp)}</span>
          <strong style="color:var(--indigo-700); font-size:0.9rem;">${rangeTxt}</strong>
        </div>
        <div style="font-weight:800; color:var(--text-main); font-size:0.96rem;">${e.contextTitle}</div>
        ${e.homework ? `<div style="font-size:0.84rem; color:var(--amber-800); font-weight:700;">${isTicket ? '💡 Suite prévue :' : '🏠 Travail à faire :'} ${escapeHtml(e.homework)}</div>` : ''}
      </div>
      <button type="button" class="btn btn-primary" onclick="openFromJournal(${i})">▶ Reprendre</button>
    </div>`;
  }).join('');
}


/* ==================== AIDE GRADUÉE SOS (ÉLÈVES BLOQUÉS) ==================== */
function advanceSosHelp() {
  if (sosLevel < 3) {
    sosLevel++;
    playPickerTone(460 + sosLevel * 90, 0.08, 0.45);
  } else {
    sosLevel = 0;
  }
  renderCard();
}

function buildSosHelpHtml(exo, lvl) {
  const notionsTxt = Array.isArray(exo.notions) && exo.notions.length ? exo.notions.join(' • ') : 'Notion du chapitre';
  const plainHint = (exo.hint || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const sentences = plainHint.split(/(?<=[.!?])\s+/).filter(Boolean);
  const s1 = sentences[0] || `Relis l'énoncé calmement et repère les nombres donnés (${notionsTxt}).`;
  const s2 = sentences.slice(1).join(' ') || `Demande-toi : quel calcul ou quelle propriété permet d'avancer sur « ${exo.title} » ?`;

  let step1Preview = '';
  if (exo.displayType === 'steps' && Array.isArray(exo.steps) && exo.steps[0]) {
    const st0 = exo.steps[0];
    const rawCalc = (st0.calc || st0.response || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const shortCalc = rawCalc.length > 130 ? rawCalc.slice(0, 127) + '…' : rawCalc;
    step1Preview = `<div class="sos-step-line">🧩 <strong>Niveau 3 — Amorçage (${st0.title || 'Début'}) :</strong> ${shortCalc || 'Pose la première ligne de calcul.'}</div>`;
  } else if (exo.displayType === 'grid' && Array.isArray(exo.items) && exo.items[0]) {
    const it0 = exo.items[0];
    const rawIt = (it0.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const shortIt = rawIt.length > 110 ? rawIt.slice(0, 107) + '…' : rawIt;
    step1Preview = `<div class="sos-step-line">🧩 <strong>Niveau 3 — Exemple sur le 1er item (${it0.badge || '1'}) :</strong> ${shortIt}</div>`;
  } else {
    step1Preview = `<div class="sos-step-line">🧩 <strong>Niveau 3 — Amorçage :</strong> Écris les données de l'énoncé au brouillon et lance le premier calcul.</div>`;
  }

  return `
    <div class="sos-box">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <span class="sos-level-tag">🆘 Aide pas à pas • Niveau ${lvl} / 3</span>
        <div style="display:flex; gap:6px;">
          ${lvl < 3 ? `<button type="button" class="btn btn-sos" style="padding:3px 10px; font-size:0.76rem;" onclick="advanceSosHelp()">Niveau suivant (${lvl + 1}/3) →</button>` : ''}
          <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.76rem;" onclick="sosLevel=0; renderCard();">Masquer</button>
        </div>
      </div>
      <div class="sos-step-line">👀 <strong>Niveau 1 — Repérer la cible :</strong> ${s1}</div>
      ${lvl >= 2 ? `<div class="sos-step-line">🧭 <strong>Niveau 2 — Choisir la méthode :</strong> ${s2}</div>` : ''}
      ${lvl >= 3 ? step1Preview : ''}
    </div>`;
}

/* ---------- JEU 3 : QUIZ EXPRESS PAR ÎLOTS (HARMONISÉ 30 THÈMES & 3 NIVEAUX — v126) ---------- */
const rallyState = {
  theme: 'mix',
  difficulty: 0,
  q: null,
  revealed: false,
  qCount: 0,
  awardedSet: new Set()
};

function buildHarmonizedQuizQ(theme, diff) {
  if (theme === 'active_chapter') {
    const ch = (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getChapterById === 'function') ? getChapterById(activeChapterId) : CHAPTERS[0];
    if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
      const it = pick(ch.flashGenerators)();
      return { cat: ch.title, q: it.question, ans: it.answer, explain: it.detail || '' };
    }
  }
  if (/^p[1-5]$/.test(theme) && typeof AUTOMATISMES_BANK !== 'undefined') {
    const pNum = Number(theme.slice(1));
    const pool = AUTOMATISMES_BANK.filter(it => Number(it.period) === pNum);
    if (pool.length) {
      const it = pick(pool);
      const q = it.gen();
      return { cat: `Automatismes P${pNum} (#${it.n})`, q: q.question, ans: q.answer, explain: q.detail || '' };
    }
  }
  const q = genDuelQuestion(theme, diff);
  return { cat: q.cat, q: q.q, ans: q.options[q.correctIdx], explain: q.explain || '' };
}

function nextRallyQuestion() {
  rallyState.q = buildHarmonizedQuizQ(rallyState.theme, rallyState.difficulty);
  rallyState.revealed = false;
  rallyState.awardedSet = new Set();
  rallyState.qCount++;
  playPickerTone(560, 0.08, 0.45);
  renderRallyUI();
}

function revealRallyAnswer() {
  rallyState.revealed = true;
  playPickerWinner();
  renderRallyUI();
}

function awardRallyToIlot(ilotIdx) {
  if (rallyState.awardedSet.has(ilotIdx)) {
    addScoreToTeam(ilotIdx, -1);
    rallyState.awardedSet.delete(ilotIdx);
  } else {
    addScoreToTeam(ilotIdx, 1);
    rallyState.awardedSet.add(ilotIdx);
  }
  toggleScoreboard(true);
  renderRallyUI();
}

function renderRallyUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!rallyState.q) {
    rallyState.q = buildHarmonizedQuizQ(rallyState.theme, rallyState.difficulty);
    rallyState.qCount = 1;
  }
  const scores = ensureClassScores();
  const activeChObj = (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getChapterById === 'function') ? getChapterById(activeChapterId) : null;
  const activeChLabel = activeChObj ? `📌 Chapitre actif : ${activeChObj.title}` : '📌 Chapitre actif';

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <strong style="font-size:0.86rem;">Thème :</strong>
          <select class="hub-select" style="max-width:255px;" onchange="rallyState.theme=this.value; nextRallyQuestion();">
            <optgroup label="🎯 Spécial séance & périodes">
              <option value="active_chapter" ${rallyState.theme === 'active_chapter' ? 'selected' : ''}>${escapeHtml(activeChLabel)}</option>
              <option value="p1" ${rallyState.theme === 'p1' ? 'selected' : ''}>📅 Automatismes P1</option>
              <option value="p2" ${rallyState.theme === 'p2' ? 'selected' : ''}>📅 Automatismes P2</option>
              <option value="p3" ${rallyState.theme === 'p3' ? 'selected' : ''}>📅 Automatismes P3</option>
              <option value="p4" ${rallyState.theme === 'p4' ? 'selected' : ''}>📅 Automatismes P4</option>
              <option value="p5" ${rallyState.theme === 'p5' ? 'selected' : ''}>📅 Automatismes P5</option>
            </optgroup>
            <optgroup label="📚 Tous les thèmes 4e (24)">
              ${DUEL_THEMES.map(t => `<option value="${t.id}" ${rallyState.theme === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
            </optgroup>
          </select>
          <select class="hub-select" onchange="rallyState.difficulty=Number(this.value); nextRallyQuestion();">
            <option value="0" ${rallyState.difficulty === 0 ? 'selected' : ''}>🔀 Mixte</option>
            <option value="1" ${rallyState.difficulty === 1 ? 'selected' : ''}>⭐ Découverte</option>
            <option value="2" ${rallyState.difficulty === 2 ? 'selected' : ''}>⭐⭐ 4e</option>
            <option value="3" ${rallyState.difficulty === 3 ? 'selected' : ''}>⭐⭐⭐ Défi</option>
          </select>
          <span class="flash-qnum-pill">Défi #${rallyState.qCount}</span>
          <span class="flash-cat-pill">${rallyState.q.cat}</span>
        </div>
        <button type="button" class="btn btn-primary" onclick="nextRallyQuestion()">🎲 Question suivante →</button>
      </div>

      <div class="rally-card">
        <div style="font-size:0.86rem; font-weight:700; color:var(--text-muted); text-align:center;">
          ✍️ Tous les îlots cherchent sur l'ardoise / le cahier — puis on révèle et on crédite les îlots qui ont juste !
        </div>
        <div class="duel-q-box" style="min-height:135px; font-size:clamp(1.5rem, 3.2vw, 2.35rem);"><div>${rallyState.q.q}</div></div>

        ${!rallyState.revealed
          ? `<div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
               <button type="button" class="btn btn-success" style="padding:11px 22px; font-size:1rem;" onclick="revealRallyAnswer()">👁️ Révéler la réponse</button>
             </div>`
          : `<div class="rally-ans-box">
               <div style="text-align:center; font-size:1.45rem; font-weight:900; margin-bottom:6px;">
                 ✅ Réponse : <span class="ans-value" style="font-size:1.3rem;">${rallyState.q.ans}</span>
               </div>
               ${rallyState.q.explain ? `<div style="text-align:center; font-size:0.9rem; font-weight:700; color:#166534; margin-bottom:10px;">💡 ${rallyState.q.explain}</div>` : ''}
               <div style="font-size:0.8rem; font-weight:800; text-transform:uppercase; color:#166534; margin-bottom:8px; text-align:center;">
                 🏆 Clique sur chaque îlot ayant trouvé la bonne réponse (${rallyState.awardedSet.size} crédité${rallyState.awardedSet.size > 1 ? 's' : ''}) :
               </div>
               <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px;">
                 ${scores.map((_, idx) => {
                   const done = rallyState.awardedSet.has(idx);
                   return `<button type="button" class="btn ${done ? 'btn-success' : 'btn-flash'}" style="padding:7px 13px; font-size:0.85rem;" onclick="awardRallyToIlot(${idx})">${done ? '✓ ' : '+1 pt '}Îlot ${idx + 1}</button>`;
                 }).join('')}
               </div>
             </div>`
        }
      </div>
    </div>`;
}

/* ==================== CIBLE DU JOUR & SYNTHÈSE BILAN DE CLASSE ==================== */
function computeClassPriorityTarget(cls) {
  const et = cls && cls.lastExitTicket;
  if (et && et.level === 'red' && (Date.now() - (et.timestamp || 0)) < 7 * 86400000) {
    return {
      kicker: `🎫 Réactivation prioritaire • ${escapeHtml(cls.name)}`,
      title: `Ticket de sortie 🔴 sur « ${escapeHtml(et.contextTitle || 'le dernier chapitre')} »`,
      sub: `Noté à reprendre lors de la dernière séance${et.category ? ` (${escapeHtml(et.category)})` : ''} — démarre par 3 Questions Flash ciblées.`,
      ctaLabel: '⚡ Flash réactivation (3 Q)',
      ctaAction: 'launchExitTicketReactivation()'
    };
  }
  const counts = getAutoStatusCounts(cls);
  const toFix = [...counts.red, ...counts.orange];
  if (toFix.length > 0) {
    const sample = AUTOMATISMES_BANK.filter(it => toFix.includes(it.n)).slice(0, 4).map(it => `#${it.n}`).join(', ');
    return {
      kicker: `🎯 Priorité automatismes • ${escapeHtml(cls.name)}`,
      title: `Remédiation sur ${toFix.length} automatisme${toFix.length > 1 ? 's' : ''} fragile${toFix.length > 1 ? 's' : ''} (${sample})`,
      sub: `${counts.red.length} 🔴 fragile(s) et ${counts.orange.length} 🟠 en cours d'acquisition sur les 39 items officiels de 4e.`,
      ctaLabel: '⚡ Lancer Flash remédiation',
      ctaAction: 'launchRemediationFlash(true)'
    };
  }
  const nextSeq = SPIRAL_PROGRESSION.find(seq => {
    const ch = getChapterById(seq.chapterId);
    if (!ch) return false;
    const items = buildFlatExercises(ch, seq);
    const doneArr = (cls.progress && cls.progress[ch.id]) || [];
    return items.some(it => !doneArr.includes(it.origGlobalIdx));
  });
  if (nextSeq) {
    return {
      kicker: `📌 Prochaine étape spiralée • ${escapeHtml(cls.name)}`,
      title: `${nextSeq.code} (${nextSeq.periodLabel.split('—')[0].trim()}) — ${nextSeq.title}`,
      sub: nextSeq.attendus,
      ctaLabel: '🚀 Ouvrir cette séquence',
      ctaAction: `openSequence('${nextSeq.id}')`
    };
  }
  return {
    kicker: `🏆 Bravo • ${escapeHtml(cls.name)}`,
    title: 'Toutes les séquences et automatismes sont à jour !',
    sub: 'Tu peux lancer un Duel TBI ou un Quiz Îlots pour réviser.',
    ctaLabel: '🎮 Ouvrir le Coin Jeux',
    ctaAction: "openGamesModal('rally')"
  };
}


/* ==================== JAUGE COLLECTIVE COOPÉRATIVE DE CLASSE (v122) ==================== */
function ensureClassGoalObj(cls) {
  if (!cls) return { target: 150, bonus: 0, reward: "Relais d'îlots vendredi !" };
  if (!cls.collectiveGoal || typeof cls.collectiveGoal !== 'object') {
    cls.collectiveGoal = { target: 150, bonus: 0, reward: "Relais d'îlots vendredi !" };
  }
  return cls.collectiveGoal;
}

function getClassCollectiveSuccessCount(cls) {
  let fromCodes = 0;
  if (cls && cls.exRecords && typeof cls.exRecords === 'object') {
    Object.values(cls.exRecords).forEach(stuMap => {
      if (!stuMap || typeof stuMap !== 'object') return;
      Object.values(stuMap).forEach(rec => {
        fromCodes += Math.max(0, Number(rec && rec.okCount) || 0);
      });
    });
  }
  const g = ensureClassGoalObj(cls);
  const bonus = Math.max(0, Number(g.bonus) || 0);
  return { fromCodes, bonus, total: fromCodes + bonus, target: Math.max(10, Number(g.target) || 150), reward: g.reward || "Défi collectif débloqué !" };
}

function addClassCollectiveBonus(delta) {
  const cls = getActiveClass();
  const g = ensureClassGoalObj(cls);
  g.bonus = Math.max(0, (Number(g.bonus) || 0) + delta);
  saveAppState();
  renderHubClassGoal();
  if (delta > 0 && typeof playPickerTone === 'function') playPickerTone(660, 0.08, 0.45);
}

function editClassCollectiveGoal() {
  const cls = getActiveClass();
  const g = ensureClassGoalObj(cls);
  const newTarget = prompt(`Objectif collectif de réussites pour ${cls.name} :`, String(g.target || 150));
  if (newTarget === null) return;
  const n = parseInt(newTarget, 10);
  if (!isNaN(n) && n >= 10) g.target = n;
  const newReward = prompt(`Récompense / Défi collectif de ${cls.name} (optionnel) :`, g.reward || "Relais d'îlots vendredi !");
  if (newReward !== null) g.reward = newReward.trim() || "Défi collectif débloqué !";
  saveAppState();
  renderHubClassGoal();
}

function resetClassCollectiveBonus() {
  const cls = getActiveClass();
  const g = ensureClassGoalObj(cls);
  g.bonus = 0;
  saveAppState();
  renderHubClassGoal();
}

function renderHubClassGoal() {
  const sec = document.getElementById('hubClassGoalSection');
  if (!sec || typeof getActiveClass !== 'function') return;
  const cls = getActiveClass();
  const st = getClassCollectiveSuccessCount(cls);
  const pct = Math.min(100, Math.round((st.total / st.target) * 100));
  const reached = st.total >= st.target;
  sec.style.display = 'block';
  sec.innerHTML = `
    <div class="class-goal-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-size:0.78rem; font-weight:900; text-transform:uppercase; color:#15803d; letter-spacing:0.3px;">
            🤝 Jauge collective de classe — ${escapeHtml(cls.name)} ${reached ? '• 🏆 OBJECTIF ATTEINT !' : ''}
          </div>
          <div style="font-size:0.95rem; font-weight:800; color:#0f172a; margin-top:2px;">
            <strong>${st.total} / ${st.target} réussites</strong> (${pct} %)
            <span style="font-size:0.8rem; font-weight:700; color:#475569;">— ${st.fromCodes} via codes Pronote${st.bonus ? ` + ${st.bonus} bonus classe` : ''}</span>
            <span style="display:inline-block; margin-left:6px; background:#dcfce7; color:#166534; border:1px solid #86efac; padding:1px 8px; border-radius:999px; font-size:0.76rem; font-weight:800;">🎁 ${escapeHtml(st.reward)}</span>
          </div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-success" style="padding:5px 10px; font-size:0.78rem;" onclick="addClassCollectiveBonus(5)" title="Ajouter +5 réussites collectives en classe">+5 classe</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="openCodeVerifierModal('batch')" title="Créditer les codes Pronote de la classe">🔍 Créditer lot</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.78rem;" onclick="editClassCollectiveGoal()" title="Modifier l'objectif ou la récompense">⚙️</button>
          ${st.bonus > 0 ? `<button type="button" class="btn btn-secondary" style="padding:5px 8px; font-size:0.76rem;" onclick="resetClassCollectiveBonus()" title="Remettre le bonus classe à zéro">↺</button>` : ''}
        </div>
      </div>
      <div class="class-goal-track"><div class="class-goal-fill" style="width:${pct}%;"></div></div>
    </div>`;
}

function renderHubTargetBanner() {
  const sec = document.getElementById('hubTargetSection');
  if (!sec) return;
  const cls = getActiveClass();
  const t = computeClassPriorityTarget(cls);
  sec.style.display = 'block';
  sec.innerHTML = `
    <div class="target-banner">
      <div style="flex:1; min-width:240px;">
        <div class="target-banner-kicker">${t.kicker}</div>
        <div class="target-banner-title">${t.title}</div>
        <div class="target-banner-sub">${t.sub}</div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-flash" style="padding:10px 16px; font-size:0.92rem;" onclick="${t.ctaAction}">${t.ctaLabel}</button>
        <button type="button" class="btn btn-ghost" style="padding:10px 14px; font-size:0.88rem;" onclick="openClassBilanModal()">📊 Bilan complet</button>
      </div>
    </div>`;
}

function getClassObjectifsStats(cls) {
  const total = (typeof getTotalObjectifsCount === 'function') ? getTotalObjectifsCount() : 0;
  const doneMap = (cls && cls.objectifsDone && typeof cls.objectifsDone === 'object') ? cls.objectifsDone : {};
  let done = 0;
  (typeof OBJECTIFS_4E !== 'undefined' ? OBJECTIFS_4E : []).forEach(ch => {
    const arr = Array.isArray(doneMap[ch.chapterId]) ? doneMap[ch.chapterId] : [];
    const validIds = new Set((ch.items || []).map(it => it.id));
    done += arr.filter(id => validIds.has(id)).length;
  });
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

function openClassBilanModal() {
  const cls = getActiveClass();
  document.getElementById('classBilanTitle').innerHTML = `📊 Synthèse globale — ${escapeHtml(cls.name)}`;
  const totalExosAll = CHAPTERS.reduce((s, c) => s + getChapterExoCount(c), 0);
  const doneExosAll = CHAPTERS.reduce((s, c) => s + ((cls.progress && cls.progress[c.id]) ? cls.progress[c.id].length : 0), 0);
  const pctExos = totalExosAll > 0 ? Math.round((doneExosAll / totalExosAll) * 100) : 0;

  const autoCounts = getAutoStatusCounts(cls);
  const fragileItems = AUTOMATISMES_BANK.filter(it => autoCounts.red.includes(it.n) || autoCounts.orange.includes(it.n));

  const startedChapters = CHAPTERS.map(ch => {
    const tot = getChapterExoCount(ch);
    const done = (cls.progress && cls.progress[ch.id]) ? cls.progress[ch.id].length : 0;
    return { ch, tot, done, pct: tot > 0 ? Math.round((done / tot) * 100) : 0 };
  }).filter(x => x.done > 0).sort((a, b) => b.pct - a.pct);

  const presentCount = cls.students.filter(s => !cls.absent.includes(s)).length;
  const objStats = getClassObjectifsStats(cls);

  document.getElementById('classBilanBody').innerHTML = `
    <div style="display:flex; justify-content:flex-end; margin-bottom:4px;">
      <button type="button" class="btn btn-primary bilan-no-print" style="padding:6px 13px; font-size:0.82rem;" onclick="closeClassBilanModal(); openBulletinModal();">✍️ Aide aux Appréciations de Bulletin (Pronote)</button>
    </div>
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:10px; text-align:center;">
      <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:12px; padding:12px;">
        <div style="font-size:0.74rem; font-weight:800; color:#4338ca; text-transform:uppercase;">Exercices faits</div>
        <div style="font-size:1.35rem; font-weight:900; color:#1e1b4b;">${doneExosAll} / ${totalExosAll}</div>
        <div style="font-size:0.8rem; font-weight:700; color:#4338ca;">${pctExos} % du programme</div>
      </div>
      <div style="background:#ecfdf5; border:1.5px solid #6ee7b7; border-radius:12px; padding:12px; cursor:pointer;" onclick="closeClassBilanModal(); openObjectifsModal();" title="Ouvrir le suivi des objectifs BO 2026">
        <div style="font-size:0.74rem; font-weight:800; color:#047857; text-transform:uppercase;">Objectifs BO 2026</div>
        <div style="font-size:1.35rem; font-weight:900; color:#064e3b;">${objStats.done} / ${objStats.total}</div>
        <div style="font-size:0.8rem; font-weight:700; color:#047857;">${objStats.pct} % traités en cours</div>
      </div>
      <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:12px; padding:12px;">
        <div style="font-size:0.74rem; font-weight:800; color:#15803d; text-transform:uppercase;">Automatismes acquis</div>
        <div style="font-size:1.35rem; font-weight:900; color:#14532d;">${autoCounts.green.length} / ${autoCounts.total}</div>
        <div style="font-size:0.8rem; font-weight:700; color:#15803d;">${autoCounts.red.length} 🔴 • ${autoCounts.orange.length} 🟠</div>
      </div>
      <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-radius:12px; padding:12px;">
        <div style="font-size:0.74rem; font-weight:800; color:#b45309; text-transform:uppercase;">Effectif présent</div>
        <div style="font-size:1.35rem; font-weight:900; color:#78350f;">${presentCount} / ${cls.students.length}</div>
        <div style="font-size:0.8rem; font-weight:700; color:#b45309;">${cls.absent.length} absent${cls.absent.length > 1 ? 's' : ''}</div>
      </div>
    </div>

    <div class="rgpd-card" style="border-left-color:#dc2626;">
      <h3>🎯 Automatismes fragiles ou en cours (${fragileItems.length})</h3>
      ${fragileItems.length === 0
        ? '<p>Aucun automatisme marqué rouge ou orange pour cette classe.</p>'
        : `<p>${fragileItems.map(it => {
            const st = getAutoItemStatus(it.n, cls);
            const dot = st === 'red' ? '🔴' : '🟠';
            return `<span style="display:inline-block; margin:2px 4px 2px 0; font-weight:700;">${dot} #${it.n} ${it.title}</span>`;
          }).join('')}</p>`}
    </div>

    <div class="rgpd-card" style="border-left-color:#4f46e5;">
      <h3>📚 Chapitres entamés (${startedChapters.length})</h3>
      ${startedChapters.length === 0
        ? '<p>Aucun exercice coché pour le moment sur cette classe.</p>'
        : `<ul>${startedChapters.map(x => `<li><strong>${x.ch.title} :</strong> ${x.done} / ${x.tot} exercices (${x.pct} %)</li>`).join('')}</ul>`}
    </div>

    <div class="rgpd-card" style="border-left-color:#0284c7;">
      <h3>🏫 Comparateur multi-classes (${Object.keys(appState.classes).length} classes)</h3>
      <div style="overflow-x:auto;">
        <table class="cguide-table" style="font-size:0.84rem;">
          <thead>
            <tr>
              <th>Classe</th>
              <th>Exercices faits</th>
              <th>Objectifs BO 2026</th>
              <th>Automatismes (🟢 / 🟠 / 🔴)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(appState.classes).map(([cid, cObj]) => {
              const cDone = CHAPTERS.reduce((s, ch) => s + ((cObj.progress && cObj.progress[ch.id]) ? cObj.progress[ch.id].length : 0), 0);
              const cPct = totalExosAll > 0 ? Math.round((cDone / totalExosAll) * 100) : 0;
              const cAuto = getAutoStatusCounts(cObj);
              const cObjSt = getClassObjectifsStats(cObj);
              const isAct = cid === appState.activeClassId;
              return `<tr style="${isAct ? 'background:#eef2ff; font-weight:800;' : ''}">
                <td>${isAct ? '⭐ ' : ''}${cObj.name}</td>
                <td>${cDone} / ${totalExosAll} (${cPct} %)</td>
                <td>🎯 ${cObjSt.done} / ${cObjSt.total} (${cObjSt.pct} %)</td>
                <td>🟢 ${cAuto.green.length} &nbsp;•&nbsp; 🟠 ${cAuto.orange.length} &nbsp;•&nbsp; 🔴 ${cAuto.red.length}</td>
                <td>${isAct
                  ? '<span style="color:#4338ca; font-weight:800;">Active</span>'
                  : `<button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.76rem;" onclick="selectActiveClass('${cid}'); openClassBilanModal();">Basculer</button>`
                }</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>

    ${buildClassDnbAndRemediationHtml(cls)}
    ${buildClassExMatrixHtml(cls)}

    <div class="bilan-no-print" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
      ${fragileItems.length > 0 ? `<button type="button" class="btn btn-flash" onclick="closeClassBilanModal(); launchRemediationFlash(true);">⚡ Lancer une Flash remédiation</button>` : '<span></span>'}
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-success" onclick="exportClassMatrixCsv()">⬇️ Exporter bilan (.csv)</button>
        <button type="button" class="btn btn-secondary" onclick="printClassBilan()">🖨️ Imprimer / PDF</button>
        <button type="button" class="btn btn-primary" onclick="closeClassBilanModal()">✓ Fermer</button>
      </div>
    </div>`;

  document.getElementById('classBilanModal').classList.add('open');
}

function closeClassBilanModal() {
  document.getElementById('classBilanModal').classList.remove('open');
}

const EX_CODE_TO_CHAPTER_ID = {
  FRA: 'fractions',
  REL: 'nombres-relatifs',
  PYT: 'pythagore',
  LIT: 'calcul-litteral-equations',
  PUI: 'puissances',
  PRO: 'produit-en-croix',
  THA: 'thales',
  STA: 'statistiques',
  ESP: 'espace-volumes',
  ARI: 'arithmetique',
  GEO: 'transformations',
  FSB: 'notion-fonction'
};

function openPdtForChapterFromBilan(chId) {
  closeClassBilanModal();
  if (typeof openPdtModal === 'function') {
    openPdtModal('hub');
    const srcSel = document.getElementById('pdtSourceSelect');
    const chSel = document.getElementById('pdtChapterSelect');
    if (srcSel) srcSel.value = 'chapter';
    if (chSel) chSel.value = chId;
    if (typeof onPdtSourceChange === 'function') onPdtSourceChange();
  }
}

function buildClassDnbAndRemediationHtml(cls) {
  const recs = (cls && cls.exRecords && typeof cls.exRecords === 'object') ? cls.exRecords : {};
  const students = Array.isArray(cls.students) ? cls.students : [];
  const extraStudents = Object.keys(recs).filter(s => !students.includes(s));
  const allStudents = [...students, ...extraStudents];
  const labels = (typeof EX_CODE_LABELS !== 'undefined') ? EX_CODE_LABELS : {};

  // 1. Statistiques Épreuve DNB (/6)
  const dnbEntries = [];
  allStudents.forEach(stu => {
    const d = recs[stu] && recs[stu].DNB;
    if (d && typeof d.pct === 'number') {
      const note6 = Math.round((d.pct / 100) * 6 * 10) / 10;
      dnbEntries.push({ stu, pct: d.pct, note6, dateFmt: d.dateFmt || '' });
    }
  });

  // 2. Détection des modules d'exerciseurs en difficulté (< 65 % de moyenne)
  const codes = getClassExRecordCodes(cls).filter(c => c !== 'DNB');
  const weakModules = [];
  codes.forEach(code => {
    let sum = 0, cnt = 0;
    const lowStudents = [];
    allStudents.forEach(stu => {
      const e = recs[stu] && recs[stu][code];
      if (e && typeof e.pct === 'number') {
        sum += e.pct;
        cnt++;
        if (e.pct < 60) lowStudents.push(`${stu} (${e.pct}%)`);
      }
    });
    if (cnt > 0) {
      const avg = Math.round(sum / cnt);
      if (avg < 65 || lowStudents.length >= 2) {
        weakModules.push({
          code,
          label: labels[code] || code,
          avg,
          cnt,
          lowStudents,
          chId: EX_CODE_TO_CHAPTER_ID[code] || ''
        });
      }
    }
  });

  if (dnbEntries.length === 0 && weakModules.length === 0) return '';

  let dnbHtml = '';
  if (dnbEntries.length > 0) {
    const avg6 = (dnbEntries.reduce((s, x) => s + x.note6, 0) / dnbEntries.length).toFixed(1).replace('.', ',');
    const lowTier = dnbEntries.filter(x => x.note6 < 2.5).length;
    const midTier = dnbEntries.filter(x => x.note6 >= 2.5 && x.note6 < 4.5).length;
    const highTier = dnbEntries.filter(x => x.note6 >= 4.5).length;
    dnbHtml = `
      <div class="rgpd-card" style="border-left-color:#be123c; margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <h3 style="margin:0;">🎓 Tableau de bord Épreuve DNB — Automatismes (/6 pts)</h3>
          <button type="button" class="btn btn-dnb bilan-no-print" style="padding:4px 10px; font-size:0.78rem;" onclick="closeClassBilanModal(); openDnbModal();">🎓 Nouvelle épreuve DNB</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; text-align:center;">
          <div style="background:#fff1f2; border:1px solid #fecdd3; border-radius:8px; padding:8px;">
            <div style="font-size:0.72rem; font-weight:800; color:#9f1239; text-transform:uppercase;">Moyenne DNB</div>
            <div style="font-size:1.25rem; font-weight:900; color:#881337;">${avg6} / 6</div>
            <div style="font-size:0.72rem; color:#9f1239;">${dnbEntries.length} élève${dnbEntries.length > 1 ? 's' : ''}</div>
          </div>
          <div style="background:#fef2f2; border:1px solid #fca5a5; border-radius:8px; padding:8px;">
            <div style="font-size:0.72rem; font-weight:800; color:#991b1b;">🔴 &lt; 2,5 / 6</div>
            <div style="font-size:1.25rem; font-weight:900; color:#7f1d1d;">${lowTier}</div>
            <div style="font-size:0.72rem; color:#991b1b;">À reprendre</div>
          </div>
          <div style="background:#fffbeb; border:1px solid #fcd34d; border-radius:8px; padding:8px;">
            <div style="font-size:0.72rem; font-weight:800; color:#92400e;">🟠 2,5 à 4 / 6</div>
            <div style="font-size:1.25rem; font-weight:900; color:#78350f;">${midTier}</div>
            <div style="font-size:0.72rem; color:#92400e;">En cours</div>
          </div>
          <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:8px; padding:8px;">
            <div style="font-size:0.72rem; font-weight:800; color:#166534;">🟢 ≥ 4,5 / 6</div>
            <div style="font-size:1.25rem; font-weight:900; color:#14532d;">${highTier}</div>
            <div style="font-size:0.72rem; color:#166534;">Solide</div>
          </div>
        </div>
      </div>`;
  }

  let remHtml = '';
  if (weakModules.length > 0) {
    remHtml = `
      <div class="rgpd-card" style="border-left-color:#d97706;">
        <h3 style="margin:0 0 8px 0;">🧭 Remédiation ciblée recommandée (${weakModules.length} module${weakModules.length > 1 ? 's' : ''})</h3>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${weakModules.map(wm => `
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; background:#fffbeb; border:1px solid #fde68a; border-radius:8px; padding:7px 10px;">
              <div style="font-size:0.84rem;">
                <strong>${escapeHtml(wm.label)} (${wm.code})</strong> : moyenne <strong>${wm.avg} %</strong>
                ${wm.lowStudents.length ? `<span style="color:#92400e;"> • Fragiles : ${escapeHtml(wm.lowStudents.join(', '))}</span>` : ''}
              </div>
              <div class="bilan-no-print" style="display:flex; gap:6px; flex-wrap:wrap;">
                ${wm.chId ? `<button type="button" class="btn btn-pdt" style="padding:4px 9px; font-size:0.76rem;" onclick="openPdtForChapterFromBilan('${wm.chId}')">🗺️ Plan de travail</button>` : ''}
                ${wm.code === 'AUT' ? `<button type="button" class="btn btn-flash" style="padding:4px 9px; font-size:0.76rem;" onclick="closeClassBilanModal(); launchRemediationFlash(true);">⚡ Flash remédiation</button>` : ''}
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  return `${dnbHtml}${remHtml}`;
}

function getClassExRecordCodes(cls) {
  const recs = (cls && cls.exRecords && typeof cls.exRecords === 'object') ? cls.exRecords : {};
  const used = new Set();
  Object.values(recs).forEach(stuMap => {
    if (stuMap && typeof stuMap === 'object') {
      Object.keys(stuMap).forEach(code => used.add(code));
    }
  });
  const ordered = ['FRA', 'REL', 'PYT', 'LIT', 'PUI', 'PRO', 'THA', 'STA', 'ESP', 'ARI', 'GEO', 'FSB', 'AUT', 'DNB'];
  const list = ordered.filter(c => used.has(c));
  used.forEach(c => { if (!list.includes(c)) list.push(c); });
  return list;
}

function buildClassExMatrixHtml(cls) {
  const recs = (cls && cls.exRecords && typeof cls.exRecords === 'object') ? cls.exRecords : {};
  const codes = getClassExRecordCodes(cls);
  const students = Array.isArray(cls.students) ? cls.students : [];
  const extraStudents = Object.keys(recs).filter(s => !students.includes(s));
  const allStudents = [...students, ...extraStudents];
  const labels = (typeof EX_CODE_LABELS !== 'undefined') ? EX_CODE_LABELS : {};

  if (codes.length === 0) {
    return `
      <div class="rgpd-card" style="border-left-color:#16a34a;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h3 style="margin:0;">🎮 Suivi des exerciseurs &amp; DNB (Matrice Élèves × Modules)</h3>
          <button type="button" class="btn btn-secondary bilan-no-print" style="padding:4px 10px; font-size:0.78rem;" onclick="closeClassBilanModal(); openCodeVerifierModal('batch');">🔍 Importer un lot Pronote</button>
        </div>
        <p style="margin-top:6px;">Aucun code validé n'est encore enregistré pour <strong>${escapeHtml(cls.name)}</strong>. Ouvre le <strong>Vérificateur en lot Pronote</strong> puis clique sur <strong>« 💾 Enregistrer dans le suivi de la classe »</strong> pour alimenter automatiquement cette matrice.</p>
      </div>`;
  }

  const colStats = codes.map(code => {
    let sum = 0, cnt = 0;
    allStudents.forEach(stu => {
      const entry = recs[stu] && recs[stu][code];
      if (entry && typeof entry.pct === 'number') { sum += entry.pct; cnt++; }
    });
    return { code, avg: cnt ? Math.round(sum / cnt) : null, cnt };
  });

  return `
    <div class="rgpd-card" style="border-left-color:#16a34a;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
        <h3 style="margin:0;">🎮 Suivi des exerciseurs &amp; DNB (${codes.length} module${codes.length > 1 ? 's' : ''} • ${allStudents.length} élèves)</h3>
        <div class="bilan-no-print" style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="closeClassBilanModal(); openCodeVerifierModal('batch');">+ Ajouter un lot Pronote</button>
          <button type="button" class="btn btn-danger-soft" style="padding:4px 10px; font-size:0.76rem;" onclick="resetClassExRecords()">🗑️ Vider le suivi</button>
        </div>
      </div>
      <div style="overflow-x:auto; max-height:300px;">
        <table class="cguide-table" style="font-size:0.8rem;">
          <thead>
            <tr>
              <th style="min-width:130px;">Élève</th>
              ${codes.map(c => `<th style="text-align:center;" title="${escapeHtml(labels[c] || c)}">${escapeHtml(c)}</th>`).join('')}
              <th style="text-align:center;">Moy.</th>
            </tr>
          </thead>
          <tbody>
            ${allStudents.map(stu => {
              const stuMap = recs[stu] || {};
              let sSum = 0, sCnt = 0;
              const cells = codes.map(c => {
                const e = stuMap[c];
                if (!e || typeof e.pct !== 'number') {
                  return `<td style="text-align:center; color:#94a3b8;">—</td>`;
                }
                sSum += e.pct; sCnt++;
                const good = e.pct >= 75;
                const bg = good ? '#dcfce7' : '#fef3c7';
                const fg = good ? '#166534' : '#92400e';
                const title = `${labels[c] || c} : ${e.okCount || 0} réussites (${e.pct} %) le ${e.dateFmt || ''}`;
                return `<td style="text-align:center; background:${bg}; color:${fg}; font-weight:800;" title="${escapeHtml(title)}">${e.pct}%</td>`;
              }).join('');
              const sAvg = sCnt ? Math.round(sSum / sCnt) : null;
              return `<tr>
                <td style="font-weight:700; white-space:nowrap;">${escapeHtml(stu)}</td>
                ${cells}
                <td style="text-align:center; font-weight:900; background:#f8fafc;">${sAvg !== null ? sAvg + '%' : '—'}</td>
              </tr>`;
            }).join('')}
            <tr style="background:#eef2ff; font-weight:900;">
              <td>Moyenne classe</td>
              ${colStats.map(cs => `<td style="text-align:center; color:#312e81;">${cs.avg !== null ? `${cs.avg}%<div style="font-size:0.68rem; font-weight:700; color:#475569;">(${cs.cnt}/${allStudents.length})</div>` : '—'}</td>`).join('')}
              <td style="text-align:center;">—</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style="font-size:0.74rem; color:#475569; margin-top:6px;">
        Légende : <strong style="color:#166534;">Vert ≥ 75 %</strong> • <strong style="color:#92400e;">Orange &lt; 75 %</strong> • <strong>—</strong> Non fait. Survole une case pour voir la date et le nombre de réussites.
      </div>
    </div>`;
}

function resetClassExRecords() {
  const cls = getActiveClass();
  if (!confirm(`Effacer le suivi enregistré des exerciseurs pour ${cls.name} ?`)) return;
  cls.exRecords = {};
  saveAppState();
  openClassBilanModal();
}

function exportClassMatrixCsv() {
  const cls = getActiveClass();
  const recs = (cls && cls.exRecords && typeof cls.exRecords === 'object') ? cls.exRecords : {};
  const codes = getClassExRecordCodes(cls);
  const students = Array.isArray(cls.students) ? cls.students : [];
  const extraStudents = Object.keys(recs).filter(s => !students.includes(s));
  const allStudents = [...students, ...extraStudents];
  const labels = (typeof EX_CODE_LABELS !== 'undefined') ? EX_CODE_LABELS : {};
  const esc = (v) => `"${String(v === null || v === undefined ? '' : v).replace(/"/g, '""')}"`;

  const header = ['Classe', 'Eleve', ...codes.map(c => `${c} (${labels[c] || c})`), 'Moyenne (%)', 'Modules valides'];
  const lines = [header.map(esc).join(';')];
  allStudents.forEach(stu => {
    const stuMap = recs[stu] || {};
    let sSum = 0, sCnt = 0;
    const vals = codes.map(c => {
      const e = stuMap[c];
      if (!e || typeof e.pct !== 'number') return '';
      sSum += e.pct; sCnt++;
      return `${e.pct}%`;
    });
    const avg = sCnt ? `${Math.round(sSum / sCnt)}%` : '';
    lines.push([cls.name, stu, ...vals, avg, `${sCnt}/${codes.length}`].map(esc).join(';'));
  });
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = normSearch(cls.name).replace(/[^a-z0-9]+/g, '_');
  a.href = url;
  a.download = `suivi_exerciseurs_${slug || '4e'}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const HUB_POPOVER_IDS = ['hubRituelsPopover', 'hubDocsPopover', 'hubClassToolsPopover', 'hubMorePopover'];

function closeAllHubMenus(exceptId = null) {
  HUB_POPOVER_IDS.forEach(id => {
    if (id === exceptId) return;
    const pop = document.getElementById(id);
    if (pop) pop.classList.remove('open');
  });
}

function fitPopoverInViewport(pop) {
  if (!pop || !pop.classList.contains('open')) return;
  if (pop.closest('.hub-header') && pop.classList.contains('mega-popover')) {
    pop.style.left = '';
    pop.style.right = '';
    pop.style.top = '';
    pop.style.position = '';
    return;
  }
  const parent = pop.parentElement;
  if (!parent) return;
  requestAnimationFrame(() => {
    if (!pop.classList.contains('open')) return;
    const margin = 12;
    const vw = window.innerWidth || document.documentElement.clientWidth || 1200;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const pRect = parent.getBoundingClientRect();
    const w = Math.min(pop.offsetWidth || (pop.classList.contains('mega-popover') ? 600 : 260), vw - margin * 2);

    let targetLeft = pRect.left;
    if (targetLeft + w > vw - margin) targetLeft = vw - margin - w;
    if (targetLeft < margin) targetLeft = margin;

    const topY = Math.round(pRect.bottom + 8);
    const availH = Math.max(220, vh - topY - margin);

    pop.style.position = 'fixed';
    pop.style.top = topY + 'px';
    pop.style.left = Math.round(targetLeft) + 'px';
    pop.style.right = 'auto';
    pop.style.maxHeight = availH + 'px';
  });
}

window.addEventListener('resize', () => {
  document.querySelectorAll('.class-popover.open').forEach(fitPopoverInViewport);
});

function toggleHubMenu(popId, ev) {
  if (ev) ev.stopPropagation();
  closeAllHubMenus(popId);
  const pop = document.getElementById(popId);
  if (pop) {
    pop.classList.toggle('open');
    if (pop.classList.contains('open')) fitPopoverInViewport(pop);
  }
}

function toggleHubMoreMenu(ev) {
  toggleHubMenu('hubMorePopover', ev);
}
function closeHubMoreMenu() {
  closeAllHubMenus();
}

function toggleSessionActMenu(ev) {
  if (ev) ev.stopPropagation();
  closeSessionExpMenu();
  if (typeof closeSessionMoreMenu === 'function') closeSessionMoreMenu();
  const pop = document.getElementById('sessionActPopover');
  if (pop) {
    pop.classList.toggle('open');
    if (pop.classList.contains('open')) fitPopoverInViewport(pop);
  }
}
function closeSessionActMenu() {
  const pop = document.getElementById('sessionActPopover');
  if (pop) pop.classList.remove('open');
}
function toggleSessionExpMenu(ev) {
  if (ev) ev.stopPropagation();
  closeSessionActMenu();
  if (typeof closeSessionMoreMenu === 'function') closeSessionMoreMenu();
  const pop = document.getElementById('sessionExpPopover');
  if (pop) {
    pop.classList.toggle('open');
    if (pop.classList.contains('open')) fitPopoverInViewport(pop);
  }
}
function closeSessionExpMenu() {
  const pop = document.getElementById('sessionExpPopover');
  if (pop) pop.classList.remove('open');
}


/* ==================== RECHERCHE GLOBALE D'EXERCICES (HUB) ==================== */
function onHubGlobalSearch(rawQuery) {
  const q = normSearch(rawQuery);
  const resBox = document.getElementById('hubGlobalSearchResults');
  const clrBtn = document.getElementById('hubGlobalSearchClear');
  if (!resBox) return;
  if (clrBtn) clrBtn.style.display = q ? 'inline-flex' : 'none';
  if (q.length < 2) {
    resBox.style.display = 'none';
    resBox.innerHTML = '';
    return;
  }
  const terms = q.split(/\s+/).filter(Boolean);
  const hits = [];
  for (const ch of CHAPTERS) {
    let flatIdx = 0;
    for (const sh of ch.sheets) {
      for (const exo of sh.exercises) {
        const hay = normSearch(`${ch.title} ${exo.title} ${(exo.notions || []).join(' ')} ex ${exo.num}`);
        if (terms.every(t => hay.includes(t))) {
          hits.push({ chId: ch.id, chTitle: ch.title, flatIdx, num: exo.num, title: exo.title, level: exo.level, levelClass: exo.levelClass });
          if (hits.length >= 12) break;
        }
        flatIdx++;
      }
      if (hits.length >= 12) break;
    }
    if (hits.length >= 12) break;
  }
  resBox.style.display = 'block';
  if (hits.length === 0) {
    resBox.innerHTML = `<div style="font-size:0.86rem; font-weight:700; color:var(--text-muted); padding:6px 4px;">Aucun exercice trouvé pour « ${escapeHtml(rawQuery)} ».</div>`;
    return;
  }
  resBox.innerHTML = `
    <div style="font-size:0.78rem; font-weight:800; color:var(--indigo-700); margin-bottom:6px;">
      ${hits.length}${hits.length === 12 ? '+' : ''} résultat${hits.length > 1 ? 's' : ''} — clique pour ouvrir directement l'exercice :
    </div>
    <div class="hub-search-results">
      ${hits.map(h => `
        <button type="button" class="hub-search-hit" onclick="openChapter('${h.chId}', null, ${h.flatIdx})">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <span style="font-size:0.74rem; font-weight:800; color:var(--indigo-700);">${h.chTitle}</span>
            <span class="badge ${h.levelClass}" style="font-size:0.68rem; padding:2px 7px;">${h.level}</span>
          </div>
          <div style="font-size:0.9rem; font-weight:800; color:var(--text-main);">Ex ${h.num} — ${h.title}</div>
        </button>`).join('')}
    </div>`;
}

function clearHubGlobalSearch() {
  const inp = document.getElementById('hubGlobalSearchInput');
  if (inp) inp.value = '';
  onHubGlobalSearch('');
}


/* ==================== MODALE RÉGLAGES HUB, RENOMMAGE & IMPORT CSV PRONOTE (v185) ==================== */
let pendingPronoteCsvData = null; // { groups: { clsName: [ { last, first, raw } ] }, multiClass: bool, fileName: '' }

function openSettingsModal(tab = 'classes') {
  renderHub();
  switchSettingsTab(tab);
  const m = document.getElementById('hubSettingsModal');
  if (m) m.classList.add('open');
}

function closeSettingsModal() {
  const m = document.getElementById('hubSettingsModal');
  if (m) m.classList.remove('open');
}

function switchSettingsTab(tab = 'classes') {
  const isPrefs = (tab === 'prefs');
  const pCls = document.getElementById('settingsTabClasses');
  const pPrf = document.getElementById('settingsTabPrefs');
  if (pCls) pCls.style.display = isPrefs ? 'none' : 'flex';
  if (pPrf) pPrf.style.display = isPrefs ? 'flex' : 'none';
  document.querySelectorAll('#hubSettingsTabs .modal-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.stab === (isPrefs ? 'prefs' : 'classes'));
  });
}

function openRenameClassForm() {
  const box = document.getElementById('renameClassForm');
  const inp = document.getElementById('renameClassInput');
  if (!box || !inp) return;
  const cls = getActiveClass();
  inp.value = cls ? cls.name : '';
  box.style.display = 'flex';
  inp.focus();
  inp.select();
}

function closeRenameClassForm() {
  const box = document.getElementById('renameClassForm');
  if (box) box.style.display = 'none';
}

function confirmRenameClass() {
  const inp = document.getElementById('renameClassInput');
  if (!inp) return;
  const newName = inp.value.trim();
  if (!newName) return;
  const cls = getActiveClass();
  if (!cls) return;
  cls.name = newName;
  saveAppState();
  closeRenameClassForm();
  renderHub();
  if (typeof renderScheduleList === 'function') renderScheduleList();
  const msg = document.getElementById('hubStatusMsg');
  if (msg) msg.textContent = `✓ Classe renommée en « ${newName} ».`;
}

function parseCsvRowsSimple(text, sep) {
  const rows = [];
  let cur = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === sep) { cur.push(field.trim()); field = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        cur.push(field.trim());
        if (cur.some(c => c !== '')) rows.push(cur);
        cur = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  cur.push(field.trim());
  if (cur.some(c => c !== '')) rows.push(cur);
  return rows;
}

function splitPronoteFullName(raw) {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!s) return { last: '', first: '', raw: '' };
  // Format "NOM Prénom" ou "NOM COMPOSE Prénom-Composé"
  const tokens = s.split(' ');
  if (tokens.length === 1) return { last: '', first: tokens[0], raw: s };
  const upperTokens = [];
  const restTokens = [];
  let switched = false;
  for (const tk of tokens) {
    const letters = tk.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '');
    const isAllUpper = letters.length >= 2 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
    if (!switched && isAllUpper) {
      upperTokens.push(tk);
    } else {
      switched = true;
      restTokens.push(tk);
    }
  }
  if (upperTokens.length && restTokens.length) {
    return { last: upperTokens.join(' '), first: restTokens.join(' '), raw: s };
  }
  // Sinon : premier mot = NOM, reste = Prénom
  return { last: tokens[0], first: tokens.slice(1).join(' '), raw: s };
}

function formatStudentListFromRecords(records, mode) {
  const fmtMode = mode || 'first_auto';
  const cleaned = records.map(r => {
    const first = (r.first || r.raw || '').trim();
    const last = (r.last || '').trim();
    return { first, last, raw: (r.raw || `${last} ${first}`).trim() };
  }).filter(r => r.first || r.raw);

  if (fmtMode === 'full') {
    return [...new Set(cleaned.map(r => (r.last && r.first) ? `${r.last} ${r.first}` : r.raw))];
  }
  if (fmtMode === 'first_initial') {
    return [...new Set(cleaned.map(r => {
      if (!r.first) return r.raw;
      return r.last ? `${r.first} ${r.last[0].toUpperCase()}.` : r.first;
    }))];
  }
  // Par défaut : 'first_auto' -> Prénom seul, ou "Prénom N." uniquement en cas d'homonyme dans la classe
  const counts = {};
  cleaned.forEach(r => {
    const k = (r.first || r.raw).toLowerCase();
    counts[k] = (counts[k] || 0) + 1;
  });
  return [...new Set(cleaned.map(r => {
    const base = r.first || r.raw;
    if (counts[base.toLowerCase()] > 1 && r.last) {
      return `${base} ${r.last[0].toUpperCase()}.`;
    }
    return base;
  }))];
}

function handlePronoteCsvUpload(event) {
  const file = event && event.target && event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const buf = reader.result;
      let txt = new TextDecoder('utf-8').decode(buf);
      if (txt.includes('\uFFFD')) {
        try { txt = new TextDecoder('windows-1252').decode(buf); } catch (e) {}
      }
      txt = txt.replace(/^\uFEFF/, '');
      const firstLine = (txt.split(/\r?\n/)[0] || '');
      const semiN = (firstLine.match(/;/g) || []).length;
      const commaN = (firstLine.match(/,/g) || []).length;
      const tabN = (firstLine.match(/\t/g) || []).length;
      const sep = (tabN > semiN && tabN > commaN) ? '\t' : (semiN >= commaN ? ';' : ',');

      const rows = parseCsvRowsSimple(txt, sep);
      if (!rows.length) {
        renderCsvPreviewError('Le fichier CSV est vide.');
        return;
      }

      const normH = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const hdr = rows[0].map(normH);
      const hasHeader = hdr.some(h => /(eleve|nom|prenom|classe|div|groupe|etudiant|name)/.test(h));
      const dataRows = hasHeader ? rows.slice(1) : rows;

      let idxFull = -1, idxLast = -1, idxFirst = -1, idxClass = -1;
      if (hasHeader) {
        hdr.forEach((h, i) => {
          if (idxClass === -1 && /^(classe|classes|div|division|groupe|class)/.test(h)) idxClass = i;
          else if (idxFirst === -1 && /prenom/.test(h)) idxFirst = i;
          else if (idxLast === -1 && (/^nom$/.test(h) || /nom de famille|nom naissance|patronyme/.test(h))) idxLast = i;
          else if (idxFull === -1 && /(eleve|nom.*prenom|identite|etudiant|nom)/.test(h)) idxFull = i;
        });
      }
      if (idxLast === -1 && idxFirst === -1 && idxFull === -1) {
        idxFull = 0;
        if (rows[0].length >= 2 && !hasHeader) {
          // Tester si col 1 ressemble à un prénom ou à une classe (ex: 4eA, 402)
          const sample1 = rows[0][1] || '';
          if (/^[3456]\s*(e|ème|eme)?\s*[a-z0-9]?$/i.test(sample1) || /^[3456]\d{2}$/.test(sample1)) {
            idxClass = 1;
          } else {
            idxLast = 0; idxFirst = 1; idxFull = -1;
          }
        }
      }

      const groups = {};
      const activeName = getActiveClass() ? getActiveClass().name : 'Classe active';
      dataRows.forEach(r => {
        let rec = null;
        if (idxLast !== -1 && idxFirst !== -1) {
          const l = (r[idxLast] || '').trim();
          const f = (r[idxFirst] || '').trim();
          if (l || f) rec = { last: l, first: f, raw: `${l} ${f}`.trim() };
        } else {
          const col = idxFull !== -1 ? idxFull : (idxLast !== -1 ? idxLast : idxFirst);
          const v = (r[col] || '').trim();
          if (v) rec = splitPronoteFullName(v);
        }
        if (!rec) return;
        const clsName = (idxClass !== -1 && r[idxClass] && r[idxClass].trim()) ? r[idxClass].trim() : activeName;
        if (!groups[clsName]) groups[clsName] = [];
        groups[clsName].push(rec);
      });

      const clsKeys = Object.keys(groups);
      if (!clsKeys.length) {
        renderCsvPreviewError('Aucun élève détecté dans ce fichier CSV.');
        return;
      }

      pendingPronoteCsvData = {
        fileName: file.name,
        groups,
        selected: clsKeys.reduce((acc, k) => { acc[k] = true; return acc; }, {}),
        multiClass: idxClass !== -1 && clsKeys.length > 1
      };
      renderPronoteCsvPreview();
    } catch (err) {
      renderCsvPreviewError(`Erreur de lecture CSV : ${err.message}`);
    } finally {
      if (event && event.target) event.target.value = '';
    }
  };
  reader.readAsArrayBuffer(file);
}

function renderCsvPreviewError(msg) {
  const box = document.getElementById('pronoteCsvPreview');
  if (box) {
    box.style.display = 'block';
    box.innerHTML = `<div style="color:#b91c1c; font-weight:800; font-size:0.84rem;">⚠️ ${escapeHtml(msg)}</div>`;
  }
}

function renderPronoteCsvPreview() {
  const box = document.getElementById('pronoteCsvPreview');
  if (!box || !pendingPronoteCsvData) return;
  const fmtSel = document.getElementById('pronoteCsvFormatSel');
  const fmtMode = fmtSel ? fmtSel.value : 'first_auto';
  const keys = Object.keys(pendingPronoteCsvData.groups);

  box.style.display = 'flex';
  box.innerHTML = `
    <div style="font-size:0.8rem; font-weight:900; color:#4338ca;">
      📄 Aperçu de « ${escapeHtml(pendingPronoteCsvData.fileName)} » — ${keys.length} classe${keys.length > 1 ? 's' : ''} détectée${keys.length > 1 ? 's' : ''}
    </div>
    <div style="display:flex; flex-direction:column; gap:6px; max-height:175px; overflow-y:auto;">
      ${keys.map((k, idx) => {
        const list = formatStudentListFromRecords(pendingPronoteCsvData.groups[k], fmtMode);
        const on = !!pendingPronoteCsvData.selected[k];
        return `
          <label style="display:flex; flex-direction:column; gap:2px; padding:7px 9px; border-radius:9px; border:1.5px solid ${on ? '#6366f1' : 'var(--border-color)'}; background:var(--bg-card); cursor:pointer;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <span style="font-weight:900; font-size:0.84rem;">
                <input type="checkbox" ${on ? 'checked' : ''} onchange="toggleCsvPreviewClass(${idx}, this.checked)">
                ${escapeHtml(k)}
              </span>
              <span class="badge badge-route" style="font-size:0.72rem;">${list.length} élève${list.length > 1 ? 's' : ''}</span>
            </div>
            <div style="font-size:0.75rem; color:var(--text-muted); font-weight:600; padding-left:20px;">
              ${escapeHtml(list.slice(0, 6).join(', '))}${list.length > 6 ? ` … (+${list.length - 6})` : ''}
            </div>
          </label>`;
      }).join('')}
    </div>
    <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
      <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="cancelPronoteCsvImport()">Annuler</button>
      <button type="button" class="btn btn-success" style="padding:5px 13px; font-size:0.82rem;" onclick="applyPronoteCsvImport()">✅ Importer les classes cochées</button>
    </div>`;
}

function toggleCsvPreviewClass(idx, checked) {
  if (!pendingPronoteCsvData) return;
  const k = Object.keys(pendingPronoteCsvData.groups)[idx];
  if (k) pendingPronoteCsvData.selected[k] = !!checked;
  renderPronoteCsvPreview();
}

function cancelPronoteCsvImport() {
  pendingPronoteCsvData = null;
  const box = document.getElementById('pronoteCsvPreview');
  if (box) { box.style.display = 'none'; box.innerHTML = ''; }
}

function normalizeClassKeyName(name) {
  return String(name || '').toLowerCase().replace(/\s+/g, '').replace(/[èéê]/g, 'e').replace(/ème|eme/g, 'e');
}

function applyPronoteCsvImport() {
  if (!pendingPronoteCsvData) return;
  const fmtSel = document.getElementById('pronoteCsvFormatSel');
  const fmtMode = fmtSel ? fmtSel.value : 'first_auto';
  const keys = Object.keys(pendingPronoteCsvData.groups).filter(k => pendingPronoteCsvData.selected[k]);
  if (!keys.length) return;

  let created = 0, updated = 0, totalStu = 0;
  let lastTouchedId = appState.activeClassId;

  keys.forEach(clsLabel => {
    const formatted = formatStudentListFromRecords(pendingPronoteCsvData.groups[clsLabel], fmtMode);
    totalStu += formatted.length;
    const normTarget = normalizeClassKeyName(clsLabel);

    let targetId = null;
    if (!pendingPronoteCsvData.multiClass && keys.length === 1 && clsLabel === (getActiveClass() ? getActiveClass().name : '')) {
      targetId = appState.activeClassId;
    } else {
      targetId = Object.keys(appState.classes).find(cid => normalizeClassKeyName(appState.classes[cid].name) === normTarget) || null;
    }

    if (targetId && appState.classes[targetId]) {
      const c = appState.classes[targetId];
      c.students = formatted;
      c.absent = (c.absent || []).filter(s => formatted.includes(s));
      c.passed = (c.passed || []).filter(s => formatted.includes(s));
      updated++;
      lastTouchedId = targetId;
    } else {
      const newId = 'cls_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      appState.classes[newId] = {
        name: clsLabel,
        students: formatted,
        absent: [],
        passed: [],
        progress: buildEmptyProgress(),
        automatismes: {},
        sessionLog: [],
        lastSession: null,
        lastExitTicket: null,
        exRecords: {},
        objectifsDone: {},
        objectifsToday: {}
      };
      created++;
      lastTouchedId = newId;
    }
  });

  if (lastTouchedId && appState.classes[lastTouchedId]) {
    appState.activeClassId = lastTouchedId;
  }
  saveAppState();
  cancelPronoteCsvImport();
  renderHub();
  const msg = document.getElementById('hubStatusMsg');
  if (msg) {
    msg.textContent = `✓ Import CSV réussi : ${totalStu} élève(s) (${created ? `${created} classe(s) créée(s)` : ''}${created && updated ? ', ' : ''}${updated ? `${updated} mise(s) à jour` : ''}).`;
  }
}


/* ==================== POPOVERS À ONGLETS & MENU PLUS SÉANCE (v191) ==================== */
function switchPopoverTab(popId, tabId, ev) {
  if (ev) ev.stopPropagation();
  const pop = document.getElementById(popId);
  if (!pop) return;
  pop.classList.remove('is-filtering');
  const searchInp = pop.querySelector('.mega-search-bar input');
  if (searchInp && searchInp.value) {
    searchInp.value = '';
    pop.querySelectorAll('.class-popover-item').forEach(b => { b.style.display = ''; });
  }
  pop.querySelectorAll('.mega-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.ptab === tabId);
  });
  pop.querySelectorAll('.mega-tab-pane').forEach(pane => {
    pane.classList.toggle('active', pane.dataset.ptab === tabId);
  });
}

function _normMenuTxt(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function filterTabbedPopover(popId, query) {
  const pop = document.getElementById(popId);
  if (!pop) return;
  const q = _normMenuTxt(query).trim();
  pop.classList.toggle('is-filtering', !!q);
  pop.querySelectorAll('.class-popover-item, .mega-game-tile').forEach(btn => {
    const txt = _normMenuTxt(btn.textContent || '');
    btn.style.display = (!q || txt.includes(q)) ? '' : 'none';
  });
  pop.querySelectorAll('.mega-tab-pane').forEach(pane => {
    if (!q) {
      pane.style.display = '';
    } else {
      const hasVisible = Array.from(pane.querySelectorAll('.class-popover-item')).some(b => b.style.display !== 'none');
      pane.style.display = hasVisible ? 'flex' : 'none';
    }
  });
}

function closeSessionMoreMenu() {
  const pop = document.getElementById('sessionMorePopover');
  if (pop) pop.classList.remove('open');
}

function toggleSessionMoreMenu(ev) {
  if (ev) ev.stopPropagation();
  closeSessionActMenu();
  closeSessionExpMenu();
  const pop = document.getElementById('sessionMorePopover');
  if (pop) {
    pop.classList.toggle('open');
    if (pop.classList.contains('open')) fitPopoverInViewport(pop);
  }
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#sessionMoreWrap')) closeSessionMoreMenu();
});


/* ==================== BANDEAUX AUTO-HIDE AU SCROLL SUR MOBILE (v194) ==================== */
(function initMobileAutoHideHeaders() {
  const MOBILE_MAX_W = 820;
  const HIDE_DELAY_MS = 3200;
  const UP_SHOW_THRESHOLD = 28;

  function hasOpenPopoverInside(el) {
    if (!el) return false;
    return !!el.querySelector('.class-popover.open, .chapter-popover.open, .timer-popover.open');
  }

  function bindAutoHide(scroller, headerGetter, isWindow) {
    if (!scroller) return;
    let lastY = 0;
    let lastSH = 0;
    let upAccum = 0;
    let lastUserGestureTs = 0;
    let hideTimer = null;

    function getY() {
      return isWindow ? (window.scrollY || document.documentElement.scrollTop || 0) : (scroller.scrollTop || 0);
    }
    function getSH() {
      return isWindow ? (document.documentElement.scrollHeight || 0) : (scroller.scrollHeight || 0);
    }

    const markUserGesture = () => { lastUserGestureTs = Date.now(); };
    scroller.addEventListener('touchmove', markUserGesture, { passive: true });
    scroller.addEventListener('wheel', markUserGesture, { passive: true });

    function clearHideTimer() {
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    }

    function scheduleAutoHide(hdr) {
      clearHideTimer();
      hideTimer = setTimeout(() => {
        if (window.innerWidth > MOBILE_MAX_W) return;
        const h = headerGetter();
        if (!h || hasOpenPopoverInside(h)) return;
        if (getY() > 48) h.classList.add('is-scroll-hidden');
      }, HIDE_DELAY_MS);
    }

    scroller.addEventListener('scroll', () => {
      const hdr = headerGetter();
      if (!hdr) return;
      if (window.innerWidth > MOBILE_MAX_W) {
        clearHideTimer();
        hdr.classList.remove('is-scroll-hidden');
        return;
      }
      const y = getY();
      const sh = getSH();

      // Ignorer les micro-variations de scroll provoquées par un re-rendu du jeu (ex: réponse au Morpion)
      if (lastSH && sh !== lastSH) {
        lastSH = sh;
        lastY = y;
        upAccum = 0;
        return;
      }
      lastSH = sh;

      const delta = y - lastY;
      lastY = y;

      // Tout en haut : toujours visible
      if (y <= 16) {
        clearHideTimer();
        upAccum = 0;
        hdr.classList.remove('is-scroll-hidden');
        return;
      }

      // Ne jamais cacher tant qu'un menu déroulant du bandeau est ouvert
      if (hasOpenPopoverInside(hdr)) {
        clearHideTimer();
        hdr.classList.remove('is-scroll-hidden');
        return;
      }

      const isUserScrolling = (Date.now() - lastUserGestureTs) < 450;

      if (delta > 6 && y > 48) {
        // Scroll vers le bas : disparaît immédiatement
        upAccum = 0;
        clearHideTimer();
        hdr.classList.add('is-scroll-hidden');
      } else if (delta < 0 && isUserScrolling) {
        // Vrai geste de scroll vers le haut (>= 28 px) : réapparaît quelques instants
        upAccum += (-delta);
        if (upAccum >= UP_SHOW_THRESHOLD) {
          upAccum = 0;
          hdr.classList.remove('is-scroll-hidden');
          scheduleAutoHide(hdr);
        }
      }
    }, { passive: true });

    const keepAlive = () => {
      if (window.innerWidth > MOBILE_MAX_W) return;
      const hdr = headerGetter();
      if (!hdr || hdr.classList.contains('is-scroll-hidden')) return;
      if (getY() > 48) scheduleAutoHide(hdr);
    };
    if (!isWindow) {
      scroller.addEventListener('touchstart', (e) => {
        const hdr = headerGetter();
        if (hdr && hdr.contains(e.target)) keepAlive();
      }, { passive: true });
      scroller.addEventListener('click', (e) => {
        const hdr = headerGetter();
        if (hdr && hdr.contains(e.target)) keepAlive();
      });
    }
  }

  function setupAll() {
    document.querySelectorAll('.flash-overlay').forEach(ov => {
      if (ov.__v194AutoHideBound) return;
      ov.__v194AutoHideBound = true;
      bindAutoHide(ov, () => ov.querySelector('.flash-topbar'), false);
    });

    bindAutoHide(window, () => {
      const ses = document.getElementById('viewSession');
      if (ses && ses.classList.contains('active')) return document.getElementById('topbar');
      return document.querySelector('#viewHub .hub-header');
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupAll);
  } else {
    setupAll();
  }
})();

/* ==================== PARAMÈTRES REPLIABLES DANS COIN JEUX TBI (v194) ==================== */
(function initTbiGameParamsCollapse() {
  let collapsed = false;
  let lastTab = '';

  function decorateGamesBar() {
    const gc = document.getElementById('gamesContainer');
    if (!gc) return;
    const curTab = (typeof gamesActiveTab !== 'undefined') ? String(gamesActiveTab) : '';
    if (curTab && curTab !== lastTab) {
      lastTab = curTab;
      collapsed = false;
    }
    const bar = gc.querySelector('.games-bar');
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
        <button type="button" class="btn btn-secondary" style="padding:4px 11px; font-size:0.78rem;" onclick="window.toggleTbiGameParams(false)">⚙️ Paramètres ▾</button>`;
    } else {
      row.innerHTML = `
        <button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.8rem;" onclick="window.toggleTbiGameParams(true)">▶ Jouer (masquer réglages)</button>`;
    }
  }

  window.toggleTbiGameParams = function (forceState) {
    collapsed = (typeof forceState === 'boolean') ? forceState : !collapsed;
    decorateGamesBar();
  };

  function setup() {
    const gc = document.getElementById('gamesContainer');
    if (!gc || gc.__v194ParamsBound) return;
    gc.__v194ParamsBound = true;

    const mo = new MutationObserver(() => {
      mo.disconnect();
      decorateGamesBar();
      mo.observe(gc, { childList: true, subtree: true });
    });
    mo.observe(gc, { childList: true, subtree: true });

    // Dès que l'utilisateur clique sur le plateau ou répond à une question, on replie automatiquement les paramètres
    gc.addEventListener('click', (e) => {
      if (collapsed) return;
      if (e.target.closest('.games-bar')) return;
      if (e.target.closest('button, input, select')) {
        collapsed = true;
        decorateGamesBar();
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();


/* ==================== LANCEUR INTELLIGENT « DÉFI DU CHAPITRE ACTIF » (v311) ==================== */
function launchActiveChapterDefiTbi() {
  const cid = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : '';
  const map = {
    'produit-en-croix':            () => window.PH_PROP_325 && window.PH_PROP_325.openTbi('mix'),
    'pythagore':                   () => window.PH_PYTHAGORE_325 && window.PH_PYTHAGORE_325.openTbi('mix'),
    'nombres-relatifs':            () => window.PH_RELATIFS_325 && window.PH_RELATIFS_325.openTbi('mix'),
    'fractions':                   () => window.PH_BAT_FRAC && window.PH_BAT_FRAC.openTbi(2),
    'calcul-litteral-equations':   () => window.PH_LITTERAL_325 && window.PH_LITTERAL_325.openTbi('mix'),
    'puissances':                  () => window.PH_PUISSANCES_320 && window.PH_PUISSANCES_320.openTbi('mix'),
    'thales':                      () => window.PH_THALES_325 && window.PH_THALES_325.openTbi('mix'),
    'statistiques':                () => window.PH_STATS_308 && window.PH_STATS_308.openTbi('mix'),
    'probabilites':                () => window.PH_PROBAS_304 && window.PH_PROBAS_304.openTbi('mix'),
    'espace-volumes':              () => window.PH_VOLUMES_304 && window.PH_VOLUMES_304.openTbi('mix'),
    'cosinus':                     () => window.PH_COSINUS_320 && window.PH_COSINUS_320.openTbi('mix'),
    'transformations':             () => window.PH_REPERAGE_278 && window.PH_REPERAGE_278.openTbi('mix'),
    'grandeurs-composees':         () => window.PH_VITESSE_300 && window.PH_VITESSE_300.openTbi('mix'),
    'arithmetique':                () => window.PH_ARITH_312 && window.PH_ARITH_312.openTbi('mix'),
    'triangles-egaux':             () => window.PH_TRIANGLES_300 && window.PH_TRIANGLES_300.openTbi('mix'),
    'notion-fonction':             () => window.PH_FONCTIONS_294 && window.PH_FONCTIONS_294.openTbi('mix'),
    'milieux-cercle-circonscrit':  () => window.PH_CERCLE_294 && window.PH_CERCLE_294.openTbi('mix'),
    'pensee-informatique-scratch': () => window.PH_SCRATCH_TURTLE && window.PH_SCRATCH_TURTLE.openTbi(),
    'modeles-en-barres':           () => window.PH_BARRES_290 && window.PH_BARRES_290.openTbi('mix')
  };
  if (map[cid]) {
    map[cid]();
    return;
  }
  if (typeof openGamesModal === 'function') openGamesModal('defis_hub');
  else if (window.PH_MOTUS_281 && window.PH_MOTUS_281.openTbi) window.PH_MOTUS_281.openTbi('daily');
}
window.launchActiveChapterDefiTbi = launchActiveChapterDefiTbi;
window.PH_TBI_ACTIVE_DEFI_COUNT = 19;
if (typeof window.registerCmdTool === 'function') {
  window.registerCmdTool({
    id: 'tool_active_ch_defi_v311',
    cat: '🎯 TBI',
    icon: '🎯',
    label: 'Lancer le Défi Interactif du Chapitre actif',
    kw: 'defi chapitre actif lancer atelier interactif tbi',
    run: launchActiveChapterDefiTbi
  });
}
