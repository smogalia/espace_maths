/* ==================== RITUELS QUESTIONS FLASH (ÉCHAUFFEMENT 5 MIN) ==================== */
const GLOBAL_FLASH_GENERATORS = [
  function flashTables() {
    const a = pick([4, 6, 7, 8, 9, 12]);
    const b = pick([3, 4, 5, 6, 7, 8, 9]);
    return {
      category: 'Tables de multiplication',
      question: `Calcule mentalement : <strong>${a} × ${b}</strong>`,
      answer: `${a * b}`,
      detail: `${a} × ${b} = ${a * b}`
    };
  },
  function flashSquare() {
    const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15]);
    return {
      category: 'Carrés parfaits',
      question: `Calcule : <strong>${n}²</strong>`,
      answer: `${n * n}`,
      detail: `${n} × ${n} = ${n * n}`
    };
  },
  function flashSqrt() {
    const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    return {
      category: 'Racines carrées',
      question: `Calcule : <strong>${sqrt(String(n * n))}</strong>`,
      answer: `${n}`,
      detail: `car ${n}² = ${n * n}`
    };
  },
  function flashSimpleProp() {
    const a = pick([2, 3, 4, 5]);
    const k = pick([2, 3, 4, 5]);
    let b = pick([3, 4, 5, 6, 7, 8]);
    while (b === a) b = pick([3, 4, 5, 6, 7, 8]);
    const c = a * k, d = b * k;
    return {
      category: '4e proportionnelle',
      question: `<div>Trouve ${xVar()} dans ce tableau de proportionnalité :</div>
        <table class="flash-mini-table"><tr><td>${a}</td><td>${b}</td></tr><tr><td>${c}</td><td>${xVar()}</td></tr></table>`,
      answer: `${xVar()} = ${d}`,
      detail: `${frac(`${b} × ${c}`, String(a))} = ${d}`
    };
  },
  function flashPercent() {
    const p = pick([10, 20, 25, 50]);
    const base = p === 25 ? pick([20, 40, 60, 80, 120, 200]) : pick([30, 40, 50, 60, 80, 90, 120, 150, 200]);
    const res = (base * p) / 100;
    return {
      category: 'Pourcentages usuels',
      question: `Calcule <strong>${p} % de ${base} €</strong>`,
      answer: `${fmtFr(res)} €`,
      detail: `${frac(`${base} × ${p}`, '100')} = ${fmtFr(res)} €`
    };
  },
  function flashConversions() {
    const mode = pick(['hm', 'kg', 'km']);
    if (mode === 'hm') {
      const h = pick([1, 2]);
      const m = pick([15, 20, 30, 45]);
      return {
        category: 'Conversions de durées',
        question: `Convertis en minutes : <strong>${h} h ${m} min</strong>`,
        answer: `${h * 60 + m} min`,
        detail: `${h} × 60 + ${m} = ${h * 60 + m} min`
      };
    }
    if (mode === 'kg') {
      const kg = pick([1.5, 2.5, 0.4, 0.75, 1.2]);
      return {
        category: 'Conversions de masses',
        question: `Convertis en grammes : <strong>${fmtFr(kg)} kg</strong>`,
        answer: `${fmtSp(kg * 1000)} g`,
        detail: `${fmtFr(kg)} × 1 000 = ${fmtSp(kg * 1000)} g`
      };
    }
    const km = pick([1.5, 2.4, 0.6, 0.85, 3.2]);
    return {
      category: 'Conversions de longueurs',
      question: `Convertis en mètres : <strong>${fmtFr(km)} km</strong>`,
      answer: `${fmtSp(km * 1000)} m`,
      detail: `${fmtFr(km)} × 1 000 = ${fmtSp(km * 1000)} m`
    };
  }
];

let flashState = {
  phase: 'setup', // 'setup' | 'running' | 'review'
  count: 5,
  secPerQ: 45,
  source: 'chapter', // 'chapter' | 'automatismes' | 'mix'
  standaloneAuto: false, // true quand lancé depuis l'accueil via "⚡ Automatismes 4e (39 items)"
  autoMode: 'period', // 'period' | 'custom'
  autoPeriod: '1', // '1' | '2' | '3' | '4' | '5' | 'all'
  autoIncludePrev: false,
  selectedAutoNums: [], // liste des numéros #1..#39 cochés en mode à la carte
  mode: 'end', // 'end' (correction groupée à la fin) | 'each' (correction après chaque question)
  questions: [],
  currentIdx: 0,
  remSec: 45,
  paused: false,
  showingEachAnswer: false,
  revealedReview: new Set(),
  interval: null
};

function launchHubFlash(chapterId) {
  openChapter(chapterId);
  openFlashModal('chapter', false);
}

function launchAutomatismesFlash() {
  if (activeHubPeriod && activeHubPeriod !== 'all') flashState.autoPeriod = String(activeHubPeriod);
  openFlashModal('automatismes', true);
}

function openFlashModal(forceSource = null, isStandalone = false) {
  stopFlashTimer();
  stopTimer();
  flashState.standaloneAuto = !!isStandalone;
  if (forceSource) {
    flashState.source = forceSource;
  } else if (flashState.standaloneAuto) {
    flashState.source = 'automatismes';
  } else {
    // Ouvert depuis une séance de chapitre : revenir sur le chapitre si on sortait du mode standalone
    if (flashState.source === 'automatismes' && activeSequence) {
      flashState.autoPeriod = String(activeSequence.period);
    } else if (!forceSource) {
      flashState.source = 'chapter';
    }
  }
  const ch = getChapterById(activeChapterId);
  document.getElementById('flashChapterPill').textContent =
    (flashState.standaloneAuto || flashState.source === 'automatismes')
      ? '39 Automatismes 4e'
      : (ch ? ch.title : 'Maths 4e');
  flashState.phase = 'setup';
  flashState.questions = [];
  flashState.revealedReview = new Set();
  document.getElementById('flashOverlay').classList.add('open');
  renderFlashUI();
}

function reopenFlashSetup() {
  stopFlashTimer();
  flashState.phase = 'setup';
  renderFlashUI();
}

function closeFlashModal() {
  stopFlashTimer();
  document.getElementById('flashOverlay').classList.remove('open');
}

function stopFlashTimer() {
  if (flashState.interval) {
    clearInterval(flashState.interval);
    flashState.interval = null;
  }
}

function setFlashConfig(key, val) {
  flashState[key] = val;
  if (key === 'source') {
    const ch = getChapterById(activeChapterId);
    document.getElementById('flashChapterPill').textContent =
      val === 'automatismes' ? '39 Automatismes 4e' : (val === 'spiral' ? `Rappel spiralé (${getActiveClass().name})` : (ch ? ch.title : 'Maths 4e'));
  }
  renderFlashUI();
}

function toggleAutoItemNum(num) {
  const idx = flashState.selectedAutoNums.indexOf(num);
  if (idx === -1) flashState.selectedAutoNums.push(num);
  else flashState.selectedAutoNums.splice(idx, 1);
  flashState.selectedAutoNums.sort((a, b) => a - b);
  renderFlashUI();
}

function selectAutoPeriodPreset(p) {
  if (p === 'clear') {
    flashState.selectedAutoNums = [];
  } else {
    const pNum = Number(p);
    flashState.selectedAutoNums = AUTOMATISMES_BANK.filter(it => it.period === pNum).map(it => it.n);
  }
  renderFlashUI();
}

function getFilteredAutomatismes() {
  if (!AUTOMATISMES_BANK.length) return [];
  if (flashState.autoMode === 'custom') {
    const set = new Set(flashState.selectedAutoNums);
    return AUTOMATISMES_BANK.filter(it => set.has(it.n));
  }
  if (flashState.autoPeriod === 'all') return AUTOMATISMES_BANK;
  const pNum = Number(flashState.autoPeriod) || 1;
  if (flashState.autoIncludePrev) return AUTOMATISMES_BANK.filter(it => it.period <= pNum);
  return AUTOMATISMES_BANK.filter(it => it.period === pNum);
}

function buildSpiralRecallPool() {
  const cls = getActiveClass();
  const pool = [];
  // 1. Priorité aux items fragiles (rouges / oranges) de la classe active
  const counts = getAutoStatusCounts(cls);
  const fragileNums = [...counts.red, ...counts.orange];
  if (fragileNums.length > 0) {
    const fSet = new Set(fragileNums);
    AUTOMATISMES_BANK.filter(it => fSet.has(it.n)).forEach(it => {
      pool.push(() => {
        const q = it.gen();
        return { ...q, itemNum: it.n, category: `🌀 Rappel fragile #${it.n} — ${it.title}` };
      });
    });
  }
  // 2. Chapitres déjà commencés par la classe (hors chapitre actif)
  CHAPTERS.forEach(c => {
    if (c.id === activeChapterId) return;
    const doneCount = (cls.progress && cls.progress[c.id]) ? cls.progress[c.id].length : 0;
    if (doneCount > 0 && Array.isArray(c.flashGenerators) && c.flashGenerators.length > 0) {
      c.flashGenerators.forEach(fn => {
        pool.push(() => {
          const q = fn();
          return { ...q, category: `🌀 Rappel (${c.title}) — ${q.category}` };
        });
      });
    }
  });
  // 3. Secours : automatismes de la période courante / précédentes ou banques globales
  if (pool.length === 0) {
    const maxP = activeSequence ? Number(activeSequence.period) : 5;
    const fallbackAuto = AUTOMATISMES_BANK.filter(it => it.period <= maxP);
    (fallbackAuto.length ? fallbackAuto : AUTOMATISMES_BANK).forEach(it => {
      pool.push(() => {
        const q = it.gen();
        return { ...q, itemNum: it.n, category: `🌀 Rappel spiralé #${it.n} — ${it.title}` };
      });
    });
  }
  return pool.length ? pool : GLOBAL_FLASH_GENERATORS;
}

function generateFlashSeries() {
  if (flashState.source === 'automatismes' && AUTOMATISMES_BANK.length > 0) {
    const items = getFilteredAutomatismes();
    const chosen = shuffle(items.length ? items : AUTOMATISMES_BANK);
    const series = [];
    for (let i = 0; i < flashState.count; i++) {
      const it = chosen[i % chosen.length];
      const q = it.gen();
      series.push({
        ...q,
        itemNum: it.n,
        category: `Item #${it.n} (P${it.period}) — ${it.title}`
      });
    }
    return series;
  }

  const ch = getChapterById(activeChapterId);
  const chGens = (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length > 0)
    ? ch.flashGenerators
    : GLOBAL_FLASH_GENERATORS;

  if (flashState.source === 'spiral') {
    const recallCount = flashState.count >= 5 ? 2 : 1;
    const chapterCount = Math.max(1, flashState.count - recallCount);
    const chPool = shuffle(chGens);
    const recPool = shuffle(buildSpiralRecallPool());
    const series = [];
    for (let i = 0; i < chapterCount; i++) series.push(chPool[i % chPool.length]());
    for (let i = 0; i < recallCount; i++) series.push(recPool[i % recPool.length]());
    return shuffle(series);
  }

  const autoGens = AUTOMATISMES_BANK.map(it => () => {
    const q = it.gen();
    return { ...q, itemNum: it.n, category: `Item #${it.n} — ${it.title}` };
  });
  const pool = flashState.source === 'chapter'
    ? chGens
    : [...autoGens, ...chGens];

  const series = [];
  const shuffledPool = shuffle(pool);
  for (let i = 0; i < flashState.count; i++) {
    const gen = shuffledPool[i % shuffledPool.length];
    series.push(gen());
  }
  return series;
}

function startFlashSeries() {
  if (flashState.source === 'automatismes' && flashState.autoMode === 'custom' && flashState.selectedAutoNums.length === 0) {
    return;
  }
  stopFlashTimer();
  flashState.questions = generateFlashSeries();
  flashState.currentIdx = 0;
  flashState.remSec = flashState.secPerQ;
  flashState.paused = false;
  flashState.showingEachAnswer = false;
  flashState.revealedReview = new Set();
  flashState.phase = 'running';
  renderFlashUI();
  startFlashTick();
}

function startFlashTick() {
  stopFlashTimer();
  flashState.interval = setInterval(() => {
    if (flashState.paused || flashState.showingEachAnswer) return;
    if (flashState.remSec > 0) {
      flashState.remSec--;
      updateFlashCountdownDOM();
      if (flashState.remSec === 0) {
        onFlashQuestionTimeUp();
      }
    }
  }, 1000);
}

function onFlashQuestionTimeUp() {
  if (flashState.mode === 'each') {
    flashState.showingEachAnswer = true;
    playPickerTone(660, 0.16, 0.11);
    renderFlashUI();
    return;
  }
  if (flashState.currentIdx < flashState.questions.length - 1) {
    playPickerTone(520, 0.14, 0.1);
    flashState.currentIdx++;
    flashState.remSec = flashState.secPerQ;
    renderFlashUI();
  } else {
    finishFlashToReview();
  }
}

function finishFlashToReview() {
  stopFlashTimer();
  flashState.phase = 'review';
  flashState.revealedReview = new Set();
  playPickerWinner();
  renderFlashUI();
}

function toggleFlashPause() {
  flashState.paused = !flashState.paused;
  renderFlashUI();
}

function addFlashTime(sec) {
  flashState.remSec = Math.min(180, flashState.remSec + sec);
  updateFlashCountdownDOM();
}

function nextFlashQuestion() {
  if (flashState.currentIdx < flashState.questions.length - 1) {
    flashState.currentIdx++;
    flashState.remSec = flashState.secPerQ;
    flashState.showingEachAnswer = false;
    flashState.paused = false;
    renderFlashUI();
  } else {
    finishFlashToReview();
  }
}

function toggleFlashReviewItem(idx) {
  if (flashState.revealedReview.has(idx)) flashState.revealedReview.delete(idx);
  else flashState.revealedReview.add(idx);
  renderFlashUI();
}

function revealNextFlashAnswer() {
  for (let i = 0; i < flashState.questions.length; i++) {
    if (!flashState.revealedReview.has(i)) {
      flashState.revealedReview.add(i);
      renderFlashUI();
      return;
    }
  }
}

function revealAllFlashAnswers() {
  flashState.questions.forEach((_, i) => flashState.revealedReview.add(i));
  renderFlashUI();
}

function updateFlashCountdownDOM() {
  const cd = document.getElementById('flashCountdown');
  const bar = document.getElementById('flashProgressBar');
  if (!cd || !bar) return;
  const mins = Math.floor(flashState.remSec / 60);
  const secs = flashState.remSec % 60;
  cd.textContent = mins > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${secs} s`;
  const ratio = flashState.secPerQ > 0 ? flashState.remSec / flashState.secPerQ : 0;
  bar.style.width = `${Math.max(0, ratio * 100)}%`;
  cd.classList.remove('warning', 'danger');
  bar.classList.remove('orange', 'red');
  if (flashState.remSec <= 5) { cd.classList.add('danger'); bar.classList.add('red'); }
  else if (ratio <= 0.35) { cd.classList.add('warning'); bar.classList.add('orange'); }
}



/* ==================== SUIVI DES 39 AUTOMATISMES PAR CLASSE ==================== */
function getAutoStatusMap(cls = getActiveClass()) {
  if (!cls.automatismes || typeof cls.automatismes !== 'object') cls.automatismes = {};
  return cls.automatismes;
}

function getAutoItemStatus(num, cls = getActiveClass()) {
  return getAutoStatusMap(cls)[String(num)] || '';
}

function setAutoItemStatus(num, status) {
  const map = getAutoStatusMap();
  const key = String(num);
  if (!status || map[key] === status) delete map[key];
  else map[key] = status;
  saveAppState();
  if (document.getElementById('viewHub').classList.contains('active-view')) renderHubAutoTracker();
  if (document.getElementById('flashOverlay').classList.contains('open')) renderFlashUI();
}

function cycleAutoItemStatus(num) {
  const order = ['', 'red', 'orange', 'green'];
  const cur = getAutoItemStatus(num);
  const next = order[(order.indexOf(cur) + 1) % order.length];
  const map = getAutoStatusMap();
  if (!next) delete map[String(num)];
  else map[String(num)] = next;
  saveAppState();
  renderHubAutoTracker();
}

function getAutoStatusCounts(cls = getActiveClass()) {
  const map = getAutoStatusMap(cls);
  const red = [], orange = [], green = [];
  AUTOMATISMES_BANK.forEach(it => {
    const st = map[String(it.n)];
    if (st === 'red') red.push(it.n);
    else if (st === 'orange') orange.push(it.n);
    else if (st === 'green') green.push(it.n);
  });
  const total = AUTOMATISMES_BANK.length;
  return { red, orange, green, noneCount: Math.max(0, total - red.length - orange.length - green.length), total };
}

function launchRemediationFlash(includeOrange = true) {
  const counts = getAutoStatusCounts();
  let targets = includeOrange ? [...counts.red, ...counts.orange] : [...counts.red];
  if (targets.length === 0) targets = [...counts.red, ...counts.orange];
  if (targets.length === 0) {
    launchAutomatismesFlash();
    return;
  }
  flashState.source = 'automatismes';
  flashState.standaloneAuto = !document.getElementById('viewSession').classList.contains('active-view');
  flashState.autoMode = 'custom';
  flashState.selectedAutoNums = targets.sort((a, b) => a - b);
  document.getElementById('flashChapterPill').textContent = `Remédiation (${getActiveClass().name})`;
  document.getElementById('flashOverlay').classList.add('open');
  startFlashSeries();
}

function openCustomAutoFlash() {
  flashState.autoMode = 'custom';
  openFlashModal('automatismes', true);
}

function askResetAutoTracker() {
  const box = document.getElementById('resetAutoConfirmBox');
  if (box) box.classList.add('open');
}
function cancelResetAutoTracker() {
  const box = document.getElementById('resetAutoConfirmBox');
  if (box) box.classList.remove('open');
}
function confirmResetAutoTracker() {
  getActiveClass().automatismes = {};
  saveAppState();
  renderHubAutoTracker();
}

let hubAutoPeriodFilter = 'all';

function setHubAutoPeriodFilter(p) {
  hubAutoPeriodFilter = p;
  renderHubAutoTracker();
}

function exportAutomatismesCsv() {
  const cls = getActiveClass();
  const statusLabels = { '': 'Non évalué', red: 'Fragile', orange: 'En cours', green: 'Acquis' };
  const rows = [['Item', 'Période', 'Domaine', 'Intitulé', `Statut (${cls.name})`]];
  AUTOMATISMES_BANK.forEach(it => {
    if (hubAutoPeriodFilter !== 'all' && String(it.period) !== String(hubAutoPeriodFilter)) return;
    const st = getAutoItemStatus(it.n, cls);
    rows.push([`#${it.n}`, `P${it.period}`, it.domain || '', it.title || '', statusLabels[st] || 'Non évalué']);
  });
  const csv = '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bilan_automatismes_${cls.name.replace(/\s+/g, '')}_${hubAutoPeriodFilter === 'all' ? 'annee' : 'P' + hubAutoPeriodFilter}.csv`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function copyAutomatismesText() {
  const cls = getActiveClass();
  const items = AUTOMATISMES_BANK.filter(it => hubAutoPeriodFilter === 'all' || String(it.period) === String(hubAutoPeriodFilter));
  const red = [], orange = [], green = [], none = [];
  items.forEach(it => {
    const st = getAutoItemStatus(it.n, cls);
    const lbl = `#${it.n} ${it.title}`;
    if (st === 'red') red.push(lbl);
    else if (st === 'orange') orange.push(lbl);
    else if (st === 'green') green.push(lbl);
    else none.push(lbl);
  });
  const perLbl = hubAutoPeriodFilter === 'all' ? 'Toute l’année (39 items)' : `Période ${hubAutoPeriodFilter}`;
  const lines = [
    `BILAN AUTOMATISMES 4e — ${cls.name} (${perLbl})`,
    `🟢 Acquis (${green.length}) • 🟠 En cours (${orange.length}) • 🔴 Fragiles (${red.length}) • ⚪ Non évalués (${none.length})`,
    red.length ? `\n🔴 À retravailler en priorité :\n- ${red.join('\n- ')}` : '',
    orange.length ? `\n🟠 En cours d'acquisition :\n- ${orange.join('\n- ')}` : '',
    green.length ? `\n🟢 Acquis :\n- ${green.join('\n- ')}` : ''
  ].filter(Boolean).join('\n');

  const done = () => {
    const btn = document.getElementById('btnCopyAutoBilan');
    if (btn) {
      const prev = btn.textContent;
      btn.textContent = '✓ Bilan copié !';
      setTimeout(() => { btn.textContent = prev; }, 2000);
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lines).then(done).catch(() => {});
  } else {
    const ta = document.createElement('textarea');
    ta.value = lines; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta); done();
  }
}

function renderHubAutoTracker() {
  const sec = document.getElementById('hubAutoTrackerSection');
  const card = document.getElementById('hubAutoTrackerCard');
  const lbl = document.getElementById('hubAutoClassLabel');
  if (!sec || !card) return;
  if (!Array.isArray(AUTOMATISMES_BANK) || AUTOMATISMES_BANK.length === 0) {
    sec.style.display = 'none';
    return;
  }
  sec.style.display = 'block';
  const cls = getActiveClass();
  if (lbl) lbl.textContent = cls.name;
  const filtered = AUTOMATISMES_BANK.filter(it => hubAutoPeriodFilter === 'all' || String(it.period) === String(hubAutoPeriodFilter));
  const counts = { red: [], orange: [], green: [], noneCount: 0, total: filtered.length };
  filtered.forEach(it => {
    const st = getAutoItemStatus(it.n, cls);
    if (st === 'red') counts.red.push(it.n);
    else if (st === 'orange') counts.orange.push(it.n);
    else if (st === 'green') counts.green.push(it.n);
    else counts.noneCount++;
  });
  const tot = counts.total || 1;
  const pGreen = Math.round((counts.green.length / tot) * 100);
  const pOrange = Math.round((counts.orange.length / tot) * 100);
  const pRed = Math.round((counts.red.length / tot) * 100);
  const toFixCount = counts.red.length + counts.orange.length;

  const statusLabels = { '': 'Non évalué', red: 'Fragile', orange: 'En cours', green: 'Acquis' };
  const pFilters = [
    { id: 'all', lbl: 'Tous (39)' },
    { id: '1', lbl: 'P1' }, { id: '2', lbl: 'P2' }, { id: '3', lbl: 'P3' }, { id: '4', lbl: 'P4' }, { id: '5', lbl: 'P5' }
  ];

  card.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
      <div style="display:flex; flex-wrap:wrap; gap:5px;">
        ${pFilters.map(pf => `<button type="button" class="period-pill ${hubAutoPeriodFilter === pf.id ? 'active' : ''}" style="padding:4px 10px; font-size:0.78rem;" onclick="setHubAutoPeriodFilter('${pf.id}')">${pf.lbl}</button>`).join('')}
      </div>
      <div class="hub-row">
        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="exportAutomatismesCsv()" title="Exporter le bilan de ${cls.name} au format Excel / LibreOffice (.csv)">📊 Export .csv</button>
        <button type="button" id="btnCopyAutoBilan" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="copyAutomatismesText()" title="Copier le bilan texte pour Pronote ou conseil de classe">📋 Copier bilan</button>
      </div>
    </div>

    <div class="auto-tracker-top">
      <div class="auto-tracker-stats">
        <span class="auto-stat-pill auto-stat-red">🔴 ${counts.red.length} Fragile${counts.red.length > 1 ? 's' : ''}</span>
        <span class="auto-stat-pill auto-stat-orange">🟠 ${counts.orange.length} En cours</span>
        <span class="auto-stat-pill auto-stat-green">🟢 ${counts.green.length} Acquis</span>
        <span class="auto-stat-pill auto-stat-none">⚪ ${counts.noneCount} Non évalués</span>
      </div>
      <div class="hub-row">
        ${toFixCount > 0 ? `<button type="button" class="btn btn-pdf" style="padding:7px 12px;" onclick="launchRemediationFlash(true)" title="Lancer une série Questions Flash sur les items rouges et oranges de ${cls.name}">🎯 Flash remédiation (${toFixCount})</button>` : ''}
        <button type="button" class="btn btn-primary" style="padding:7px 12px;" onclick="openCustomAutoFlash()">⚡ Choisir à la carte</button>
        ${(counts.red.length + counts.orange.length + counts.green.length) > 0 ? `<button type="button" class="btn btn-secondary" style="padding:7px 10px;" onclick="askResetAutoTracker()" title="Effacer le suivi de ${cls.name}">↺</button>` : ''}
      </div>
    </div>

    <div id="resetAutoConfirmBox" class="inline-confirm-box">
      <span>Réinitialiser le suivi des 39 automatismes pour <strong>${escapeHtml(cls.name)}</strong> ?</span>
      <button type="button" class="btn btn-pdf" style="padding:4px 10px;" onclick="confirmResetAutoTracker()">Confirmer</button>
      <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="cancelResetAutoTracker()">Annuler</button>
    </div>

    <div class="auto-tracker-bar" aria-label="Répartition de la maîtrise des 39 automatismes">
      <div class="auto-bar-seg-green" style="width:${pGreen}%;"></div>
      <div class="auto-bar-seg-orange" style="width:${pOrange}%;"></div>
      <div class="auto-bar-seg-red" style="width:${pRed}%;"></div>
    </div>

    <div class="auto-tracker-grid">
      ${filtered.map(it => {
        const st = getAutoItemStatus(it.n, cls);
        const stClass = st ? `st-${st}` : '';
        const dot = st === 'red' ? '🔴' : (st === 'orange' ? '🟠' : (st === 'green' ? '🟢' : '⚪'));
        return `
          <button type="button" class="auto-cell-btn ${stClass}" onclick="cycleAutoItemStatus(${it.n})" title="#${it.n} (P${it.period}) — ${it.title.replace(/"/g, '&quot;')} • Statut : ${statusLabels[st]} (cliquer pour changer)">
            <span>#${it.n}</span>
            <span class="auto-cell-p">${dot} P${it.period}</span>
          </button>`;
      }).join('')}
    </div>`;
}

function selectAutoStatusPreset(mode) {
  const counts = getAutoStatusCounts();
  if (mode === 'red') flashState.selectedAutoNums = [...counts.red];
  else if (mode === 'fix') flashState.selectedAutoNums = [...counts.red, ...counts.orange].sort((a, b) => a - b);
  renderFlashUI();
}

function renderAutomatismesSelectorPanel() {
  const list = getFilteredAutomatismes();
  const isCustom = flashState.autoMode === 'custom';
  const pBtns = [
    { id: '1', label: 'P1 • Août–Oct' },
    { id: '2', label: 'P2 • Oct–Déc' },
    { id: '3', label: 'P3 • Jan–Mars' },
    { id: '4', label: 'P4 • Mars–Mai' },
    { id: '5', label: 'P5 • Mai–Juil' },
    { id: 'all', label: 'Tous (39)' }
  ];

  const cls = getActiveClass();
  const counts = getAutoStatusCounts(cls);
  const toFixCount = counts.red.length + counts.orange.length;
  const stBadgeCls = (st) => {
    if (st === 'red') return 'st-red';
    if (st === 'orange') return 'st-orange';
    if (st === 'green') return 'st-green';
    return 'st-none';
  };

  const remediationBanner = toFixCount > 0 ? `
    <div class="flash-auto-remed-banner">
      <span class="flash-auto-remed-text">
        🎯 Suivi ${escapeHtml(cls.name)} : ${counts.red.length} 🔴 fragile${counts.red.length > 1 ? 's' : ''} • ${counts.orange.length} 🟠 en cours • ${counts.green.length} 🟢 acquis
      </span>
      <button type="button" class="btn btn-pdf" style="padding:5px 11px; font-size:0.8rem;" onclick="launchRemediationFlash(true)">⚡ Lancer Flash remédiation (${toFixCount})</button>
    </div>` : '';

  let innerHtml = '';
  if (!isCustom) {
    innerHtml = `
      ${remediationBanner}
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-auto-sublabel">Choisis la période de la progression :</span>
        ${flashState.autoPeriod !== 'all' ? `
          <label class="flash-auto-sublabel" style="display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            <input type="checkbox" ${flashState.autoIncludePrev ? 'checked' : ''} onchange="setFlashConfig('autoIncludePrev', this.checked)">
            Inclure aussi les périodes précédentes (réactivation spiralée)
          </label>` : ''}
      </div>
      <div class="flash-pill-row">
        ${pBtns.map(p => `<button class="flash-pill ${flashState.autoPeriod === p.id ? 'selected' : ''}" onclick="setFlashConfig('autoPeriod', '${p.id}')">${p.label}</button>`).join('')}
      </div>
      <div class="flash-auto-active-line">
        <strong>${list.length} items actifs :</strong> ${list.map(it => {
          const st = getAutoItemStatus(it.n, cls);
          return `<span title="${it.title.replace(/"/g, '&quot;')}" class="flash-auto-num-badge ${stBadgeCls(st)}">#${it.n}</span>`;
        }).join('')}
      </div>`;
  } else {
    // Regrouper les 39 items par domaine
    const byDomain = [];
    const seen = new Map();
    AUTOMATISMES_BANK.forEach(it => {
      if (!seen.has(it.domain)) {
        const grp = { domain: it.domain, items: [] };
        seen.set(it.domain, grp);
        byDomain.push(grp);
      }
      seen.get(it.domain).items.push(it);
    });
    const selSet = new Set(flashState.selectedAutoNums);

    innerHtml = `
      ${remediationBanner}
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-auto-sel-status ${selSet.size > 0 ? 'is-ok' : 'is-empty'}">
          ${selSet.size > 0 ? `✓ ${selSet.size} item${selSet.size > 1 ? 's' : ''} sélectionné${selSet.size > 1 ? 's' : ''} : ${flashState.selectedAutoNums.map(n => '#' + n).join(', ')}` : '⚠️ Clique sur au moins 1 item ci-dessous (ex : ceux en rouge dans ton suivi)'}
        </span>
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          ${counts.red.length > 0 ? `<button type="button" class="btn btn-danger-soft" style="padding:4px 8px; font-size:0.75rem;" onclick="selectAutoStatusPreset('red')">🔴 Fragiles (${counts.red.length})</button>` : ''}
          ${toFixCount > 0 ? `<button type="button" class="btn btn-hint" style="padding:4px 8px; font-size:0.75rem;" onclick="selectAutoStatusPreset('fix')">🔴+🟠 À revoir (${toFixCount})</button>` : ''}
          ${[1, 2, 3, 4, 5].map(p => `<button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.75rem;" onclick="selectAutoPeriodPreset(${p})">P${p}</button>`).join('')}
          <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.75rem;" onclick="selectAutoPeriodPreset('clear')">Vider</button>
        </div>
      </div>
      <div class="auto-custom-box">
        ${byDomain.map(grp => `
          <div>
            <div class="auto-domain-title">${grp.domain}</div>
            <div class="auto-chips-grid">
              ${grp.items.map(it => {
                const isSel = selSet.has(it.n);
                const st = getAutoItemStatus(it.n, cls);
                return `
                  <button type="button" class="auto-item-chip ${isSel ? 'selected' : ''}" onclick="toggleAutoItemNum(${it.n})">
                    <span class="auto-dot-mini ${st ? 'st-' + st : ''}" title="Statut ${escapeHtml(cls.name)}"></span>
                    <span class="auto-chip-num">#${it.n}</span>
                    <span style="flex:1;">${it.title}</span>
                    <span class="auto-chip-p">P${it.period}</span>
                  </button>`;
              }).join('')}
            </div>
          </div>`).join('')}
      </div>`;
  }

  return `
    <div class="flash-option-group flash-auto-panel">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <span class="flash-option-label flash-auto-panel-title">🎯 39 Automatismes 4e (numéros alignés sur ton fichier de suivi)</span>
        <div class="flash-auto-mode-switch">
          <button type="button" class="flash-pill ${!isCustom ? 'selected' : ''}" style="padding:5px 12px; font-size:0.82rem; border:none;" onclick="setFlashConfig('autoMode', 'period')">📅 Par période (P1–P5)</button>
          <button type="button" class="flash-pill ${isCustom ? 'selected' : ''}" style="padding:5px 12px; font-size:0.82rem; border:none;" onclick="setFlashConfig('autoMode', 'custom')">🎯 À la carte (#1 à #39)</button>
        </div>
      </div>
      ${innerHtml}
    </div>`;
}

function renderFlashUI() {
  const container = document.getElementById('flashContainer');
  const ch = getChapterById(activeChapterId);

  if (flashState.phase === 'setup') {
    const totalSec = flashState.count * flashState.secPerQ;
    const totMin = Math.floor(totalSec / 60);
    const totRem = totalSec % 60;
    const durLabel = totMin > 0 ? `${totMin} min${totRem ? ` ${totRem} s` : ''}` : `${totRem} s`;
    const cannotLaunch = flashState.source === 'automatismes' && flashState.autoMode === 'custom' && flashState.selectedAutoNums.length === 0;

    container.innerHTML = `
      <div class="flash-setup-card">
        <div>
          <h2 style="margin:0 0 6px 0; font-size:1.4rem; color:var(--text-main);">
            ${flashState.standaloneAuto ? '⚡ Questions Flash — 39 Automatismes 4e' : '⚡ Configurer l’échauffement Questions Flash'}
          </h2>
          <p style="margin:0; color:var(--text-secondary); font-size:0.95rem;">
            ${flashState.standaloneAuto
              ? 'Lance un rituel rapide par période ou coche uniquement les numéros d’items à retravailler d’après ton fichier de suivi.'
              : 'Projette une série courte et chronométrée au tableau pour mettre la classe en route, avec correction immédiate à la fin du décompte.'}
          </p>
        </div>

        <div class="flash-setup-grid ${flashState.standaloneAuto ? 'three-cols' : ''}">
          <div class="flash-option-group">
            <span class="flash-option-label">1. Nombre de questions</span>
            <div class="flash-pill-row">
              ${[3, 4, 5].map(n => `<button class="flash-pill ${flashState.count === n ? 'selected' : ''}" onclick="setFlashConfig('count', ${n})">${n} questions</button>`).join('')}
            </div>
          </div>

          <div class="flash-option-group">
            <span class="flash-option-label">2. Temps par question</span>
            <div class="flash-pill-row">
              ${[20, 30, 45, 60].map(s => `<button class="flash-pill ${flashState.secPerQ === s ? 'selected' : ''}" onclick="setFlashConfig('secPerQ', ${s})">${s} s</button>`).join('')}
            </div>
          </div>

          ${!flashState.standaloneAuto ? `
          <div class="flash-option-group">
            <span class="flash-option-label">3. Thème des questions</span>
            <div class="flash-pill-row">
              <button class="flash-pill ${flashState.source === 'chapter' ? 'selected' : ''}" onclick="setFlashConfig('source', 'chapter')">📘 ${ch ? ch.title : 'Chapitre actif'}</button>
              <button class="flash-pill ${flashState.source === 'spiral' ? 'selected' : ''}" onclick="setFlashConfig('source', 'spiral')">🌀 Rappel spiralé</button>
              <button class="flash-pill ${flashState.source === 'automatismes' ? 'selected' : ''}" onclick="setFlashConfig('source', 'automatismes')">🎯 39 Automatismes</button>
              <button class="flash-pill ${flashState.source === 'mix' ? 'selected' : ''}" onclick="setFlashConfig('source', 'mix')">🔀 Mix Général</button>
            </div>
          </div>` : ''}

          <div class="flash-option-group">
            <span class="flash-option-label">${flashState.standaloneAuto ? '3' : '4'}. Affichage de la correction</span>
            <div class="flash-pill-row">
              <button class="flash-pill ${flashState.mode === 'end' ? 'selected' : ''}" onclick="setFlashConfig('mode', 'end')">✅ À la fin</button>
              <button class="flash-pill ${flashState.mode === 'each' ? 'selected' : ''}" onclick="setFlashConfig('mode', 'each')">👁️ Après chaque Q</button>
            </div>
          </div>
        </div>

        ${flashState.source === 'automatismes' ? renderAutomatismesSelectorPanel() : ''}
        ${flashState.source === 'spiral' ? (() => {
          const recN = flashState.count >= 5 ? 2 : 1;
          const chN = Math.max(1, flashState.count - recN);
          const cls = getActiveClass();
          const counts = getAutoStatusCounts(cls);
          const fragN = counts.red.length + counts.orange.length;
          return `<div class="flash-option-group flash-spiral-panel">
            <span class="flash-option-label flash-spiral-title">🌀 Réactivation spiralée automatique (${escapeHtml(cls.name)})</span>
            <div class="flash-spiral-body">
              Composition de la série : <strong>${chN} question${chN > 1 ? 's' : ''} du chapitre actif</strong> + <strong>${recN} rappel${recN > 1 ? 's' : ''} spiralé${recN > 1 ? 's' : ''}</strong>
              (${fragN > 0 ? `priorité aux <strong>${fragN} automatisme${fragN > 1 ? 's' : ''} 🔴/🟠</strong> et aux chapitres déjà vus` : 'piochés dans les chapitres déjà vus et les automatismes de la période'}).
            </div>
          </div>`;
        })() : ''}

        <div class="flash-summary-banner">
          <div class="flash-summary-text">
            ⏱️ Durée prévue : <strong>${flashState.count} × ${flashState.secPerQ} s = ${durLabel}</strong> (+ correction)
          </div>
          <button class="btn btn-flash" style="padding:12px 24px; font-size:1.05rem;" ${cannotLaunch ? 'disabled' : ''} onclick="startFlashSeries()">
            ▶ Lancer les Questions Flash
          </button>
        </div>
      </div>`;
    return;
  }

  if (flashState.phase === 'running') {
    const q = flashState.questions[flashState.currentIdx];
    const isLast = flashState.currentIdx === flashState.questions.length - 1;
    const mins = Math.floor(flashState.remSec / 60);
    const secs = flashState.remSec % 60;
    const cdText = mins > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${secs} s`;

    container.innerHTML = `
      <div class="flash-progress-wrap">
        <div class="flash-progress-bar" id="flashProgressBar"></div>
      </div>

      <div class="flash-stage-card">
        <div class="flash-stage-meta">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="flash-qnum-pill">Question ${flashState.currentIdx + 1} / ${flashState.questions.length}</span>
            <span class="flash-cat-pill">${q.category}</span>
          </div>
          <div class="flash-countdown" id="flashCountdown">${cdText}</div>
        </div>

        <div class="flash-question-text">
          <div class="flash-question-inner ${q.question.replace(/<[^>]+>/g, '').length > 62 || q.question.includes('<br') || q.question.includes('flash-ask') ? 'is-long' : ''}">${q.question}</div>
        </div>

        ${flashState.showingEachAnswer ? `
          <div class="flash-inline-answer">
            ✓ Réponse : ${q.answer}
            ${q.detail ? `<div style="font-size:0.65em; font-weight:600; color:var(--text-secondary); margin-top:6px;">${q.detail}</div>` : ''}
            ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(q.question, q.answer, q.detail, q.category || '', { compact: true }) : ''}
          </div>` : ''}

        <div class="flash-controls">
          ${!flashState.showingEachAnswer ? `
            <button class="btn btn-secondary" onclick="toggleFlashPause()">${flashState.paused ? '▶ Reprendre (Espace)' : '⏸ Pause (Espace)'}</button>
            <button class="btn btn-secondary" onclick="addFlashTime(10)">+10 s</button>
          ` : ''}
          <button class="btn btn-primary" onclick="nextFlashQuestion()">${isLast ? '✅ Passer à la correction →' : '⏭ Question suivante →'}</button>
          ${!isLast ? `<button class="btn btn-success" onclick="finishFlashToReview()">📋 Correction immédiate</button>` : ''}
        </div>
      </div>`;
    updateFlashCountdownDOM();
    return;
  }

  // Phase === 'review' (Correction immédiate à la fin du décompte)
  const revCount = flashState.revealedReview.size;
  const total = flashState.questions.length;
  const cls = getActiveClass();
  const hasRatedItems = flashState.questions.some(q => q.itemNum);
  container.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; background:var(--bg-card); padding:16px 20px; border-radius:14px; border:1.5px solid var(--border-color); box-shadow:var(--shadow-sm);">
      <div>
        <h2 style="margin:0; font-size:1.3rem; color:var(--text-main);">✅ Correction des Questions Flash <span class="flash-review-cls">(${escapeHtml(cls.name)})</span></h2>
        <div style="font-size:0.86rem; color:var(--text-muted); font-weight:600;">
          Clique sur une question ou appuie sur Espace pour révéler la réponse.${hasRatedItems ? ' Note la réussite de la classe (🔴 / 🟠 / 🟢) pour piloter les prochaines remédiations.' : ''}
        </div>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        ${revCount < total ? `<button class="btn btn-success" onclick="revealNextFlashAnswer()">▶ Réponse suivante (${revCount}/${total})</button>` : ''}
        ${revCount < total ? `<button class="btn btn-primary" onclick="revealAllFlashAnswers()">👁️ Tout afficher</button>` : ''}
        <button class="btn btn-regen" onclick="startFlashSeries()">🎲 Nouvelle série</button>
        <button class="btn btn-secondary" onclick="reopenFlashSetup()">⚙️ Réglages</button>
        <button class="btn btn-flash" onclick="closeFlashModal()">✓ ${flashState.standaloneAuto ? 'Retour à l’accueil' : 'Passer aux exercices'}</button>
      </div>
    </div>

    <div class="flash-review-list">
      ${flashState.questions.map((q, idx) => {
        const isRev = flashState.revealedReview.has(idx);
        const curSt = q.itemNum ? getAutoItemStatus(q.itemNum, cls) : '';
        const rateHtml = q.itemNum ? `
          <div class="flash-rate-row" onclick="event.stopPropagation();">
            <button type="button" class="flash-rate-btn ${curSt === 'red' ? 'active-red' : ''}" onclick="setAutoItemStatus(${q.itemNum}, 'red')" title="Marquer l'item #${q.itemNum} comme Fragile pour ${cls.name}">🔴 Fragile</button>
            <button type="button" class="flash-rate-btn ${curSt === 'orange' ? 'active-orange' : ''}" onclick="setAutoItemStatus(${q.itemNum}, 'orange')" title="Marquer l'item #${q.itemNum} En cours d'acquisition pour ${cls.name}">🟠 En cours</button>
            <button type="button" class="flash-rate-btn ${curSt === 'green' ? 'active-green' : ''}" onclick="setAutoItemStatus(${q.itemNum}, 'green')" title="Marquer l'item #${q.itemNum} comme Acquis pour ${cls.name}">🟢 Acquis</button>
          </div>` : '';
        return `
          <div class="flash-review-card ${isRev ? 'revealed' : ''}" onclick="toggleFlashReviewItem(${idx})">
            <div class="flash-review-q">
              <span class="item-badge">Q${idx + 1}</span>
              <div>
                <div class="flash-review-cat">${q.category}</div>
                <div>${q.question}</div>
              </div>
            </div>
            <div class="flash-review-a">
              ${isRev ? `
                <span class="ans-value" style="font-size:1.15rem;">${q.answer}</span>
                ${q.detail ? `<span style="font-size:0.86rem; color:var(--text-secondary); font-weight:600;">${q.detail}</span>` : ''}
                ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(q.question, q.answer, q.detail, q.category || '', { compact: true }) : ''}
              ` : `<span class="item-hidden-prompt">👁️ Cliquer pour dévoiler</span>`}
              ${rateHtml}
            </div>
          </div>`;
      }).join('')}
    </div>`;
}


/* ==================== ANIMATION ENCADREMENT RACINE CARRÉE ==================== */
// Phases :
//  - 'scanning'  : défilement 1², 2², ... jusqu'à sq > target
//  - 'over_found': on vient de dépasser target (maxK² > target) -> borne supérieure fixée, pause d'observation
//  - 'step_back' : on revient au carré précédent ((maxK - 1)² < target) -> borne inférieure fixée & encadrement complet
let sqrtAnimState = {
  target: 20,
  unitIdx: null,
  currentK: 0,
  maxK: 6,
  phase: 'scanning', // 'scanning' | 'over_found' | 'step_back'
  timer: null
};

function openSqrtAnimModal(targetN, unitIdx = null) {
  stopSqrtAnimTimer();
  const n = Math.max(2, Number(targetN) || 20);
  const highK = Math.floor(Math.sqrt(n)) + 1;
  sqrtAnimState = {
    target: n,
    unitIdx,
    currentK: 0,
    maxK: highK,
    phase: 'scanning',
    timer: null
  };
  document.getElementById('sqrtAnimTargetDisplay').innerHTML = `Encadrer ${sqrt(String(n))}`;
  document.getElementById('sqrtAnimGoalPill').textContent = `1) Dépasser ${n} → 2) Revenir au carré précédent`;
  document.getElementById('sqrtAnimModal').classList.add('open');
  renderSqrtAnimUI();
}

function closeSqrtAnimModal() {
  stopSqrtAnimTimer();
  document.getElementById('sqrtAnimModal').classList.remove('open');
}

function closeSqrtAnimAndReveal() {
  const idx = sqrtAnimState.unitIdx;
  closeSqrtAnimModal();
  if (idx !== null && !revealedSet.has(idx)) {
    toggleUnit(idx);
  }
}

function stopSqrtAnimTimer() {
  if (sqrtAnimState.timer) {
    clearTimeout(sqrtAnimState.timer);
    sqrtAnimState.timer = null;
  }
}

function resetSqrtAnim() {
  stopSqrtAnimTimer();
  sqrtAnimState.currentK = 0;
  sqrtAnimState.phase = 'scanning';
  renderSqrtAnimUI();
}

function getSqrtAnimDelay() {
  const sel = document.getElementById('sqrtAnimSpeed');
  return Number(sel && sel.value) || 700;
}

function scheduleNextAutoTick() {
  stopSqrtAnimTimer();
  if (sqrtAnimState.phase === 'step_back') return;
  const base = getSqrtAnimDelay();
  const delay = sqrtAnimState.phase === 'over_found' ? Math.round(base * 1.65) : base;
  sqrtAnimState.timer = setTimeout(() => {
    sqrtAnimState.timer = null;
    stepSqrtAnim(true);
    if (sqrtAnimState.phase !== 'step_back') {
      scheduleNextAutoTick();
    }
  }, delay);
}

function toggleSqrtAnimPlay() {
  if (sqrtAnimState.timer) {
    stopSqrtAnimTimer();
    renderSqrtAnimUI();
    return;
  }
  if (sqrtAnimState.phase === 'step_back') {
    sqrtAnimState.currentK = 0;
    sqrtAnimState.phase = 'scanning';
  }
  sqrtAnimState.timer = -1;
  stepSqrtAnim(true);
  if (sqrtAnimState.phase !== 'step_back') {
    scheduleNextAutoTick();
  } else {
    sqrtAnimState.timer = null;
  }
  renderSqrtAnimUI();
}

function stepSqrtAnim(fromAuto = false) {
  const { target, maxK, phase } = sqrtAnimState;
  const lowK = maxK - 1;

  if (phase === 'scanning') {
    sqrtAnimState.currentK++;
    const k = sqrtAnimState.currentK;
    const sq = k * k;
    if (sq > target) {
      sqrtAnimState.phase = 'over_found';
      playPickerTone(784, 0.16, 0.55);
    } else {
      playPickerTone(380 + k * 28, 0.08, 0.45);
    }
  } else if (phase === 'over_found') {
    sqrtAnimState.currentK = lowK;
    sqrtAnimState.phase = 'step_back';
    stopSqrtAnimTimer();
    playPickerWinner();
  } else {
    return;
  }

  renderSqrtAnimUI();
}

function renderSqrtAnimUI() {
  const { target, currentK, maxK, phase, timer, unitIdx } = sqrtAnimState;
  const lowK = maxK - 1;
  const lowSq = lowK * lowK;
  const highSq = maxK * maxK;
  const approxVal = fmtFr(Number(Math.sqrt(target).toFixed(1)));
  const isPlaying = timer !== null;

  const curEl = document.getElementById('sqrtAnimCurrent');
  if (currentK === 0) {
    curEl.innerHTML = `<span style="color:var(--text-muted); font-size:1.05rem; font-weight:700;">Clique sur « ▶ Lancer le défilement » ou « ⏭ Carré suivant » pour tester 1², 2², 3²…</span>`;
  } else if (phase === 'scanning') {
    const sq = currentK * currentK;
    curEl.innerHTML = `
      <span>${currentK}² = <strong style="color:#1d4ed8;">${sq}</strong></span>
      <span class="sqrt-status-tag sqrt-status-under">${sq} &lt; ${target} → On continue !</span>`;
  } else if (phase === 'over_found') {
    curEl.innerHTML = `
      <span>${maxK}² = <strong style="color:#dc2626;">${highSq}</strong></span>
      <span class="sqrt-status-tag sqrt-status-over">🎯 Cible dépassée (${highSq} &gt; ${target}) → Borne haute : ${maxK} !</span>
      <span style="font-size:0.86rem; color:#475569; font-weight:700;">Retour à ${lowK}² (${lowSq})…</span>`;
  } else {
    curEl.innerHTML = `
      <span>Retour à <strong>${lowK}² = <span style="color:#15803d;">${lowSq}</span></strong></span>
      <span class="sqrt-status-tag" style="background:#dcfce7; color:#15803d; border:1.5px solid #86efac;">✓ Borne basse : ${lowK} • Encadrement complet !</span>`;
  }

  const tilesEl = document.getElementById('sqrtAnimTiles');
  let tilesHtml = '';
  for (let k = 1; k <= maxK; k++) {
    let cls = 'sqrt-tile';
    if (phase === 'step_back') {
      if (k === lowK) cls += ' bracket-low';
      else if (k === maxK) cls += ' bracket-high';
      else cls += ' seen';
    } else if (phase === 'over_found') {
      if (k === maxK) cls += ' bracket-high';
      else if (k < maxK) cls += ' seen';
    } else {
      if (k === currentK) cls += ' active-step';
      else if (k < currentK) cls += ' seen';
    }
    tilesHtml += `
      <div class="${cls}">
        <div class="sqrt-tile-pow">${k}²</div>
        <div class="sqrt-tile-val">${k * k}</div>
      </div>`;
  }
  tilesEl.innerHTML = tilesHtml;

  const resEl = document.getElementById('sqrtAnimResult');
  if (phase === 'step_back') {
    resEl.classList.add('show');
    resEl.innerHTML = `
      <div style="font-size:0.84rem; font-weight:800; text-transform:uppercase; color:#15803d;">✅ Encadrement trouvé !</div>
      <div class="sqrt-anim-result-line">
        <strong>${lowSq} &lt; ${target} &lt; ${highSq}</strong>
        &nbsp;⇒&nbsp;
        <strong>${lowK}² &lt; ${target} &lt; ${maxK}²</strong>
      </div>
      <div class="sqrt-anim-result-line" style="font-size:clamp(1.25rem, 2.8vw, 1.65rem);">
        Donc : <span class="ans-value">${lowK} &lt; ${sqrt(String(target))} &lt; ${maxK}</span>
        <span style="font-size:0.78em; color:#334155; font-weight:700; margin-left:8px;">(${sqrt(String(target))} ≈ ${approxVal})</span>
      </div>`;
  } else {
    resEl.classList.remove('show');
    resEl.innerHTML = '';
  }

  const playBtn = document.getElementById('btnSqrtPlay');
  playBtn.textContent = isPlaying ? '⏸ Pause' : (phase === 'step_back' ? '▶ Rejouer' : '▶ Lancer le défilement');
  const stepBtn = document.getElementById('btnSqrtStep');
  stepBtn.disabled = phase === 'step_back';
  stepBtn.textContent = phase === 'over_found' ? `↩ Revenir à ${lowK}² (Espace)` : '⏭ Carré suivant (Espace)';

  const revBtn = document.getElementById('btnSqrtRevealCard');
  revBtn.style.display = (phase === 'step_back' && unitIdx !== null && !revealedSet.has(unitIdx)) ? 'inline-flex' : 'none';
}



/* ==================== RITUEL « TROUVE L'ERREUR ! » ==================== */
let errorRitualState = {
  filter: 'all', // 'all' | chapterId
  list: [],
  idx: 0,
  step: 0, // 0: copie seule, 1: erreur identifiée, 2: correction + réflexe
  currentItem: null
};

function resolveCurrentErrorCard() {
  const tpl = errorRitualState.list[errorRitualState.idx];
  if (!tpl) { errorRitualState.currentItem = null; return; }
  if (typeof tpl.generate === 'function') {
    errorRitualState.currentItem = { ...tpl, ...tpl.generate() };
  } else {
    errorRitualState.currentItem = tpl;
  }
}

function regenCurrentErrorCard() {
  clearCanvas();
  errorRitualState.step = 0;
  resolveCurrentErrorCard();
  renderErrorRitualUI();
}

function populateErrorFilterSelect() {
  const sel = document.getElementById('errorChapterFilter');
  if (!sel) return;
  const counts = {};
  ERROR_BANK.forEach(e => { counts[e.chapterId] = (counts[e.chapterId] || 0) + 1; });
  let html = `<option value="all">🔀 Tous les chapitres (${ERROR_BANK.length} copies)</option>`;
  CHAPTERS.forEach(ch => {
    if (counts[ch.id]) {
      html += `<option value="${ch.id}">📘 ${ch.title} (${counts[ch.id]})</option>`;
    }
  });
  sel.innerHTML = html;
  sel.value = errorRitualState.filter;
}

function buildErrorRitualList(filterVal) {
  errorRitualState.filter = filterVal;
  let items = filterVal === 'all'
    ? [...ERROR_BANK]
    : ERROR_BANK.filter(e => e.chapterId === filterVal);
  if (items.length === 0) {
    errorRitualState.filter = 'all';
    items = [...ERROR_BANK];
  }
  errorRitualState.list = items;
  errorRitualState.idx = 0;
  errorRitualState.step = 0;
  resolveCurrentErrorCard();
}

function openErrorRitual(mode = 'chapter') {
  if (!Array.isArray(ERROR_BANK) || ERROR_BANK.length === 0) return;
  clearCanvas();
  const targetFilter = (mode === 'chapter' && activeChapterId && ERROR_BANK.some(e => e.chapterId === activeChapterId))
    ? activeChapterId
    : 'all';
  buildErrorRitualList(targetFilter);
  populateErrorFilterSelect();
  document.getElementById('errorRitualOverlay').classList.add('open');
  renderErrorRitualUI();
}

function closeErrorRitual() {
  toggleDrawing(false);
  clearCanvas();
  document.getElementById('errorRitualOverlay').classList.remove('open');
}

function changeErrorRitualFilter(val) {
  clearCanvas();
  buildErrorRitualList(val);
  renderErrorRitualUI();
}

function nextErrorCard() {
  if (errorRitualState.list.length === 0) return;
  clearCanvas();
  errorRitualState.idx = (errorRitualState.idx + 1) % errorRitualState.list.length;
  errorRitualState.step = 0;
  resolveCurrentErrorCard();
  renderErrorRitualUI();
}

function prevErrorCard() {
  if (errorRitualState.list.length === 0) return;
  clearCanvas();
  errorRitualState.idx = (errorRitualState.idx - 1 + errorRitualState.list.length) % errorRitualState.list.length;
  errorRitualState.step = 0;
  resolveCurrentErrorCard();
  renderErrorRitualUI();
}

function randomErrorCard() {
  if (errorRitualState.list.length <= 1) return;
  clearCanvas();
  let nextIdx = errorRitualState.idx;
  while (nextIdx === errorRitualState.idx) {
    nextIdx = Math.floor(Math.random() * errorRitualState.list.length);
  }
  errorRitualState.idx = nextIdx;
  errorRitualState.step = 0;
  resolveCurrentErrorCard();
  renderErrorRitualUI();
}

function setErrorStep(s) {
  errorRitualState.step = s;
  renderErrorRitualUI();
}

function advanceErrorStep() {
  if (errorRitualState.step < 2) {
    errorRitualState.step++;
    renderErrorRitualUI();
  } else {
    nextErrorCard();
  }
}

function renderErrorRitualUI() {
  const container = document.getElementById('errorRitualContainer');
  if (!container) return;
  if (!errorRitualState.currentItem) resolveCurrentErrorCard();
  const item = errorRitualState.currentItem;
  if (!item) return;
  const step = errorRitualState.step;
  const total = errorRitualState.list.length;

  container.innerHTML = `
    <div class="err-card">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; border-bottom:1.5px solid var(--border-color); padding-bottom:12px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="flash-qnum-pill">Copie ${errorRitualState.idx + 1} / ${total}</span>
          <span class="flash-cat-pill">📘 ${item.chapterLabel}</span>
          <strong style="font-size:1.12rem; color:var(--text-main);">${step >= 1 ? item.title : '🔎 Enquête sur une copie — À toi de trouver l’erreur !'}</strong>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-regen" onclick="regenCurrentErrorCard()" title="Générer de nouvelles valeurs aléatoires sur ce même modèle d'erreur (R)">🎲 Nouvelles valeurs</button>
          <button type="button" class="btn btn-secondary" onclick="prevErrorCard()" ${total <= 1 ? 'disabled' : ''}>← Précédente</button>
          <button type="button" class="btn btn-secondary" onclick="randomErrorCard()" ${total <= 1 ? 'disabled' : ''}>🔀 Autre modèle</button>
          <button type="button" class="btn btn-secondary" onclick="nextErrorCard()" ${total <= 1 ? 'disabled' : ''}>Suivante →</button>
        </div>
      </div>

      <div class="err-enonce-box">
        <div class="err-enonce-label">📌 Énoncé de l'exercice</div>
        <div>${item.enonce}</div>
      </div>

      <div class="err-copie-sheet">
        <div class="err-copie-header">
          <span>📝 Copie de ${item.studentName} — Cherche l'erreur !</span>
          <span style="font-size:0.78rem; color:#64748b; font-weight:700; text-transform:none;">Astuce : utilise « ✏️ Annoter » en haut pour entourer l'erreur au tableau</span>
        </div>
        <div>${item.copieHtml}</div>
      </div>

      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${step === 0 ? `<button type="button" class="btn btn-error-ritual" style="padding:10px 18px; font-size:0.96rem;" onclick="setErrorStep(1)">🔍 1. Identifier l'erreur (Espace)</button>` : ''}
          ${step === 1 ? `<button type="button" class="btn btn-success" style="padding:10px 18px; font-size:0.96rem;" onclick="setErrorStep(2)">✅ 2. Voir la bonne démarche (Espace)</button>` : ''}
          ${step < 2 ? `<button type="button" class="btn btn-primary" onclick="setErrorStep(2)">👁️ Tout afficher</button>` : ''}
          ${step > 0 ? `<button type="button" class="btn btn-secondary" onclick="setErrorStep(0)">↺ Masquer</button>` : ''}
        </div>
        ${step === 2 ? `<button type="button" class="btn btn-primary" style="padding:10px 18px;" onclick="nextErrorCard()">⏭ Copie suivante →</button>` : ''}
      </div>

      ${step >= 1 ? `
        <div class="err-reveal-box err-reveal-diag">
          <div style="font-size:0.8rem; font-weight:800; text-transform:uppercase; letter-spacing:0.4px; margin-bottom:6px;">🔍 L'erreur à repérer</div>
          <div>${item.erreurHtml}</div>
        </div>` : ''}

      ${step >= 2 ? `
        <div class="err-reveal-box err-reveal-fix">
          <div style="font-size:0.8rem; font-weight:800; text-transform:uppercase; letter-spacing:0.4px; margin-bottom:6px;">✅ La bonne démarche</div>
          <div>${item.correctionHtml}</div>
          ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(item.enonce, item.correctionHtml, item.erreurHtml, (item.chapterLabel || '') + ' ' + (item.chapterId || '')) : ''}
          <div class="err-reflexe-box">💡 Réflexe à retenir : ${item.reflexe}</div>
        </div>` : ''}
    </div>`;
}



/* Labo d'animations visuelles (18 modules) mutualisé dans js/visual_lab.js (v136) */

/* ==================== VÉRIFICATEUR DE CODE ÉLÈVE (EXERCISEURS) ==================== */
const EX_CODE_LABELS = {
  FRA: 'Fractions', REL: 'Relatifs & Programmes de calcul', PYT: 'Théorème de Pythagore',
  LIT: 'Calcul littéral & Équations', PUI: 'Puissances & Notation scientifique',
  PRO: 'Proportionnalité & Pourcentages', THA: 'Thalès & Cosinus', STA: 'Statistiques & Probabilités',
  ESP: 'Espace & Volumes', ARI: 'Arithmétique', GEO: 'Géométrie plane', FSB: 'Fonctions, Scratch & Barres',
  AUT: 'Automatismes 4e (Portail Élèves)',
  DNB: 'Épreuve DNB — Automatismes (/6)',
  BOS: '👑 Boss de chapitre (Prêt pour l’éval)',
  CAD: '🔐 Cadenas Escape Game',
  DLY: '📅 Défi du jour commun',
  CAN: '🏃‍♂️ Course aux Nombres (30 Q / 9 min)',
  ERR: '🕵️ Trouve l’erreur (Portail Élèves)',
  CEI: '🥋 Ceintures de Calcul 4e',
  JEU: '🕹️ Salle de Jeux vs IA (Portail Élèves)',
  DIC: '🎙️ Calcul Mental Dicté (Audio)',
  DNL: '🇬🇧 Maths in English (DNL 4e)',
  ENI: '💡 Énigme de la Semaine',
  SCR: '🐱 Blocs Scratch dans l\'ordre',
  DIA: '🎯 Pièges Classiques 4e (Diagnostic)',
  DSB: '📝 DS Blanc Express 4e (/20)',
  REV: '🎯 Parcours Préparer mon contrôle (3 étapes)',
  VFX: '⚡ Défi Vrai ou Faux Éclair 4e',
  TCX: '🧩 Atelier Tâche Complexe Guidée 4e',
  BAL: '⚖️ Balance d’Équations interactive 4e',
  ERR: '🔍 Copie d’Élève (Trouve la ligne fausse)',
  OBJ: 'Mes Objectifs 4e (Auto-évaluation)'
};

function computeObjChecksum(scope, mastered, review, total, revList, dateKey) {
  const raw = `PH4E|OBJ|${scope}|${mastered}|${review}|${total}|${revList}|${dateKey}|HERMANN`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).toUpperCase().slice(0, 4).padStart(4, '0');
}

function getObjChapterByNum(numStr) {
  const norm = String(numStr || '').padStart(2, '0');
  return (typeof OBJECTIFS_4E !== 'undefined' ? OBJECTIFS_4E : []).find(c => String(c.num).padStart(2, '0') === norm) || null;
}

function computeStudentChecksum(exCode, okCount, pct, dateKey) {
  const raw = `PH4E|${exCode}|${okCount}|${pct}|${dateKey}|HERMANN`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).toUpperCase().slice(0, 4).padStart(4, '0');
}

let lastBatchVerificationRows = [];
let lastBatchClassReport = null;

function switchCodeVerifierTab(tab) {
  const isBatch = (tab === 'batch');
  const sEl = document.getElementById('verifierTabSingle');
  const bEl = document.getElementById('verifierTabBatch');
  if (sEl) sEl.style.display = isBatch ? 'none' : 'flex';
  if (bEl) bEl.style.display = isBatch ? 'flex' : 'none';
  document.querySelectorAll('#codeVerifierTabs .modal-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.vtab === (isBatch ? 'batch' : 'single'));
  });
  const clsLbl = document.getElementById('codeBatchActiveClassName');
  if (clsLbl && typeof getActiveClass === 'function') {
    clsLbl.textContent = getActiveClass().name;
  }
  setTimeout(() => {
    const focusEl = document.getElementById(isBatch ? 'codeBatchInput' : 'codeVerifierInput');
    if (focusEl) focusEl.focus();
  }, 40);
}

function openCodeVerifierModal(defaultTab = 'single') {
  const singleIn = document.getElementById('codeVerifierInput');
  const singleOut = document.getElementById('codeVerifierResult');
  if (singleIn) singleIn.value = '';
  if (singleOut) singleOut.innerHTML = '';
  const clsLbl = document.getElementById('codeBatchActiveClassName');
  if (clsLbl && typeof getActiveClass === 'function') {
    clsLbl.textContent = getActiveClass().name;
  }
  document.getElementById('codeVerifierModal').classList.add('open');
  if (typeof renderVerifiedCodeHist === 'function') renderVerifiedCodeHist();
  switchCodeVerifierTab(defaultTab === 'batch' ? 'batch' : 'single');
}

function closeCodeVerifierModal() {
  document.getElementById('codeVerifierModal').classList.remove('open');
}

function parseSingleValidationCode(rawStr) {
  const upper = String(rawStr || '').toUpperCase();

  // 1. Format Objectifs 4e : PH-OBJ-<ALL|01..19>-<M>M<R>R<T>T-<revList>-<DDMM>-<CHK4>
  const mo = upper.match(/PH-OBJ-(ALL|\d{2})-(\d+)M(\d+)R(\d+)T-([0-9.]+)-(\d{4})-([A-Z0-9]{4})/);
  if (mo) {
    const [fullCode, scope, mStr, rStr, tStr, revList, dKey, chk] = mo;
    const mastered = Number(mStr), review = Number(rStr), total = Number(tStr);
    const expected = computeObjChecksum(scope, mastered, review, total, revList, dKey);
    const valid = (chk === expected);
    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
    const revTokens = (revList && revList !== '0') ? revList.split('.').filter(Boolean) : [];
    const chObj = scope !== 'ALL' ? getObjChapterByNum(scope) : null;
    const exLabel = scope === 'ALL'
      ? '🎯 Mes Objectifs (Bilan global 4e)'
      : `🎯 Objectifs Ch. ${scope}${chObj ? ` — ${chObj.title}` : ''}`;

    const reviewDetails = [];
    if (scope === 'ALL') {
      revTokens.forEach(numTok => {
        const c = getObjChapterByNum(numTok);
        reviewDetails.push({
          key: `CH_${numTok.padStart(2, '0')}`,
          label: c ? `Ch. ${c.num} — ${c.title}` : `Chapitre ${numTok}`
        });
      });
    } else if (chObj && Array.isArray(chObj.items)) {
      revTokens.forEach(idxTok => {
        const idx = Number(idxTok) - 1;
        const item = chObj.items[idx];
        reviewDetails.push({
          key: `${chObj.num}_${idxTok}`,
          label: item ? `[Ch. ${chObj.num} #${idxTok}] ${item.text}` : `Objectif #${idxTok} (Ch. ${chObj.num})`
        });
      });
    }

    return {
      found: true,
      kind: 'obj',
      fullCode,
      exCode: scope === 'ALL' ? 'OBJ' : `OBJ${scope}`,
      exLabel,
      scope,
      okCount: mastered,
      reviewCount: review,
      totalCount: total,
      pct,
      revList,
      reviewDetails,
      dateFmt: `${dKey.slice(0, 2)}/${dKey.slice(2, 4)}`,
      valid
    };
  }

  // 2. Format Exerciseur / Automatismes / DNB : PH-<EX>-<ok>R-<pct>-<DDMM>-<CHK4>
  const m = upper.match(/PH-([A-Z0-9]{3})-(\d+)R-(\d{1,3})-(\d{4})-([A-Z0-9]{4})/);
  if (!m) return { found: false };
  const [fullCode, exCode, okStr, pctStr, dKey, chk] = m;
  const expected = computeStudentChecksum(exCode, Number(okStr), Number(pctStr), dKey);
  const valid = (chk === expected);
  return {
    found: true,
    kind: 'ex',
    fullCode,
    exCode,
    exLabel: EX_CODE_LABELS[exCode] || exCode,
    okCount: Number(okStr),
    pct: Number(pctStr),
    dateFmt: `${dKey.slice(0, 2)}/${dKey.slice(2, 4)}`,
    valid
  };
}

function verifyStudentCode() {
  const raw = (document.getElementById('codeVerifierInput').value || '').trim().toUpperCase();
  const out = document.getElementById('codeVerifierResult');
  if (!raw) { out.innerHTML = ''; return; }
  const parsed = parseSingleValidationCode(raw);
  if (!parsed.found) {
    out.innerHTML = `<div style="background:#fef2f2; border:1.5px solid #fca5a5; color:#991b1b; border-radius:10px; padding:12px; font-weight:700; font-size:0.9rem;">⚠️ Format non reconnu. Exemples attendus : <code>PH-PUI-12R-86-0312-A4F2</code> ou <code>PH-OBJ-02-4M2R6T-2.6-0912-K8P3</code></div>`;
    return;
  }
  if (!parsed.valid) {
    out.innerHTML = `<div style="background:#fef2f2; border:1.5px solid #ef4444; color:#991b1b; border-radius:10px; padding:12px; font-weight:800; font-size:0.92rem;">❌ Code invalide ou modifié ! La signature de contrôle ne correspond pas.</div>`;
    return;
  }
  if (parsed.kind === 'obj') {
    const revHtml = parsed.reviewDetails.length
      ? `<div style="margin-top:4px; background:#fffbeb; border:1px solid #fcd34d; border-radius:8px; padding:8px 10px; color:#92400e;">
           <div style="font-size:0.82rem; font-weight:900; margin-bottom:4px;">🟠 ${parsed.scope === 'ALL' ? 'Chapitres signalés « À retravailler »' : 'Objectifs signalés « À retravailler »'} (${parsed.reviewCount}) :</div>
           <ul style="margin:0; padding-left:18px; font-size:0.84rem; font-weight:700; line-height:1.45;">
             ${parsed.reviewDetails.map(d => `<li>${escapeHtml(d.label)}</li>`).join('')}
           </ul>
         </div>`
      : `<div style="font-size:0.84rem; font-weight:800; color:#15803d;">🟢 Aucun objectif signalé « À retravailler ».</div>`;
    out.innerHTML = `
      <div style="background:#f0fdf4; border:2px solid #22c55e; color:#14532d; border-radius:12px; padding:14px 16px; display:flex; flex-direction:column; gap:6px;">
        <div style="font-size:1rem; font-weight:900;">✅ Code d'auto-évaluation Objectifs vérifié !</div>
        <div style="font-size:0.9rem;"><strong>Périmètre :</strong> ${escapeHtml(parsed.exLabel)}</div>
        <div style="font-size:0.9rem;"><strong>Maîtrise déclarée :</strong> 🟢 <strong>${parsed.okCount} / ${parsed.totalCount}</strong> maîtrisés (<strong>${parsed.pct} %</strong>) • 🟠 <strong>${parsed.reviewCount}</strong> à retravailler</div>
        ${revHtml}
        <div style="font-size:0.84rem; color:#15803d;"><strong>Date :</strong> ${escapeHtml(parsed.dateFmt)}</div>
      </div>`;
    return;
  }
  out.innerHTML = `
    <div style="background:#f0fdf4; border:2px solid #22c55e; color:#14532d; border-radius:12px; padding:14px 16px; display:flex; flex-direction:column; gap:6px;">
      <div style="font-size:1rem; font-weight:900;">✅ Code authentique vérifié !</div>
      <div style="font-size:0.9rem;"><strong>Exerciseur :</strong> ${escapeHtml(parsed.exLabel)} (${escapeHtml(parsed.exCode)})</div>
      <div style="font-size:0.9rem;"><strong>Performance :</strong> ${parsed.okCount} réussite${parsed.okCount > 1 ? 's' : ''} • <strong>${parsed.pct} %</strong> de réussite</div>
      <div style="font-size:0.86rem; color:#15803d;"><strong>Date :</strong> ${escapeHtml(parsed.dateFmt)}</div>
    </div>`;
  if (typeof recordVerifiedCodeHist === 'function') recordVerifiedCodeHist(parsed, raw);
}

function clearBatchVerifier() {
  const ta = document.getElementById('codeBatchInput');
  if (ta) ta.value = '';
  lastBatchVerificationRows = [];
  lastBatchClassReport = null;
  const s = document.getElementById('codeBatchSummary');
  const r = document.getElementById('codeBatchResult');
  const cr = document.getElementById('codeBatchClassReport');
  const od = document.getElementById('codeBatchObjDiag');
  const ac = document.getElementById('codeBatchAntiCheat');
  if (s) s.innerHTML = '';
  if (od) od.innerHTML = '';
  if (ac) ac.innerHTML = '';
  const ng = document.getElementById('codeBatchNeedGroups');
  if (ng) ng.innerHTML = '';
  if (r) r.innerHTML = '';
  if (cr) cr.innerHTML = '';
  const bCsv = document.getElementById('btnExportBatchCsv');
  const bCopy = document.getElementById('btnCopyBatchSummary');
  const bSave = document.getElementById('btnSaveBatchToClass');
  const saveFeedback = document.getElementById('codeBatchSaveFeedback');
  if (bCsv) bCsv.style.display = 'none';
  if (bCopy) bCopy.style.display = 'none';
  if (bSave) bSave.style.display = 'none';
  if (saveFeedback) saveFeedback.textContent = '';
}

function matchRowToClassStudent(studentLabel, classStudents) {
  const normRow = normSearch(studentLabel);
  if (!normRow) return null;
  const rowTokens = normRow.split(/[^a-z0-9]+/).filter(t => t.length >= 2);
  let best = null;
  let bestScore = 0;

  classStudents.forEach(stu => {
    const ns = normSearch(stu);
    if (!ns) return;
    if (normRow === ns) {
      best = stu; bestScore = 100;
      return;
    }
    const stuTokens = ns.split(/[^a-z0-9]+/).filter(t => t.length >= 2);
    if (!stuTokens.length) return;
    const allMatch = stuTokens.every(st => rowTokens.includes(st) || normRow.includes(st));
    if (allMatch) {
      const sc = 70 + stuTokens.length * 10;
      if (sc > bestScore) { bestScore = sc; best = stu; }
    } else if (stuTokens.length === 1 && rowTokens.includes(stuTokens[0])) {
      if (60 > bestScore) { bestScore = 60; best = stu; }
    }
  });
  return best;
}

function renderBatchClassReport() {
  const box = document.getElementById('codeBatchClassReport');
  const cb = document.getElementById('codeBatchCrossCheck');
  if (!box) return;
  if (!cb || !cb.checked || !lastBatchVerificationRows.length || typeof getActiveClass !== 'function') {
    lastBatchClassReport = null;
    box.innerHTML = '';
    return;
  }
  const cls = getActiveClass();
  const ignoreAbs = document.getElementById('codeBatchIgnoreAbsents') && document.getElementById('codeBatchIgnoreAbsents').checked;
  const targetStudents = (cls.students || []).filter(s => !ignoreAbs || !(cls.absent || []).includes(s));
  const matchedMap = new Map(); // stuName -> best valid row (or any row)

  lastBatchVerificationRows.forEach(row => {
    const matched = matchRowToClassStudent(row.student, targetStudents);
    row.matchedStudent = matched || '';
    if (matched) {
      const prev = matchedMap.get(matched);
      if (!prev || (row.statusKey === 'valid' && prev.statusKey !== 'valid')) {
        matchedMap.set(matched, row);
      }
    }
  });

  const validated = [];
  const problems = [];
  const missing = [];
  targetStudents.forEach(stu => {
    const r = matchedMap.get(stu);
    if (!r) missing.push(stu);
    else if (r.statusKey === 'valid') validated.push({ name: stu, row: r });
    else problems.push({ name: stu, row: r });
  });

  lastBatchClassReport = { className: cls.name, total: targetStudents.length, validated, problems, missing };
  const pctDone = targetStudents.length ? Math.round((validated.length / targetStudents.length) * 100) : 0;

  box.innerHTML = `
    <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-left:4px solid #4f46e5; border-radius:10px; padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
        <div style="font-size:0.86rem; font-weight:900; color:#1e293b;">
          👥 Pointage classe ${escapeHtml(cls.name)} : <span style="color:#166534;">${validated.length} / ${targetStudents.length} validés (${pctDone} %)</span>
          ${problems.length ? ` • <span style="color:#b45309;">${problems.length} à vérifier</span>` : ''}
          ${missing.length ? ` • <span style="color:#b91c1c;">${missing.length} manquant${missing.length > 1 ? 's' : ''}</span>` : ''}
        </div>
        ${missing.length ? `<button type="button" class="btn btn-secondary" id="btnCopyMissingStudents" style="padding:4px 10px; font-size:0.78rem;" onclick="copyMissingBatchStudents()">📋 Copier les manquants (Pronote)</button>` : ''}
      </div>
      <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
        <div style="height:100%; width:${pctDone}%; background:linear-gradient(90deg, #4f46e5, #16a34a);"></div>
      </div>
      ${missing.length ? `
        <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
          <span style="font-size:0.78rem; font-weight:800; color:#991b1b;">⏳ Manquants :</span>
          ${missing.map(s => `<span style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; padding:2px 8px; border-radius:999px; font-size:0.76rem; font-weight:800;">${escapeHtml(s)}</span>`).join('')}
        </div>` : `<div style="font-size:0.82rem; font-weight:800; color:#166534;">🎉 Toute la classe ${escapeHtml(cls.name)} a validé son travail !</div>`}
    </div>`;
}

function copyMissingBatchStudents() {
  if (!lastBatchClassReport || !lastBatchClassReport.missing.length) return;
  const txt = `Travail exerciseur non rendu (${lastBatchClassReport.className} — ${lastBatchClassReport.missing.length} élève${lastBatchClassReport.missing.length > 1 ? 's' : ''}) :\n` + lastBatchClassReport.missing.join(', ');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).catch(() => {});
  }
  const btn = document.getElementById('btnCopyMissingStudents');
  if (btn) {
    const prev = btn.textContent;
    btn.textContent = '✓ Liste copiée !';
    setTimeout(() => { btn.textContent = prev; }, 1600);
  }
}

function importBatchCodesFile(event) {
  const file = event && event.target && event.target.files ? event.target.files[0] : null;
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const ta = document.getElementById('codeBatchInput');
    if (ta) {
      ta.value = String(e.target.result || '');
      verifyStudentCodeBatch();
    }
  };
  reader.readAsText(file, 'utf-8');
  event.target.value = '';
}

function resetBatchMissionFilter() {
  const ex = document.getElementById('codeBatchExpEx');
  const ok = document.getElementById('codeBatchMinOk');
  const pct = document.getElementById('codeBatchMinPct');
  if (ex) ex.value = '';
  if (ok) ok.value = '';
  if (pct) pct.value = '';
  verifyStudentCodeBatch();
}

// Parseur intelligent multi-lignes : supporte les bilans Pronote complets (👤 Élève + 🔐 Code),
// les paires 2 lignes (Nom sur ligne N / Code sur ligne N+1) et le format classique 1 ligne par élève.
function extractBatchEntries(rawText) {
  const rawLines = String(rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const entries = [];
  let pendingStudent = '';

  const isCodeLine = (l) => /PH-(?:OBJ-(?:ALL|\d{2})-[0-9MRT]+-[0-9.]+-\d{4}-[A-Z0-9]{4}|[A-Z0-9]{3}-\d+R-\d{1,3}-\d{4}-[A-Z0-9]{4})/i.test(l);
  const isMetaLine = (l) => /^(?:🏅|✅|⏱️|📊|🎯|📅|🔄|Bilan\s+Maths|Réussites\s*:|Durée\s*:|Score\s*:|Mission\s*:)/i.test(l);

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];

    // 1. Ligne « 👤 Élève : Prénom (Classe) » issue d'un copier-coller de bilan Pronote
    const mStu = line.match(/^(?:👤\s*)?(?:Élève|Eleve|Nom|Prénom|Prenom)\s*:\s*(.+)$/i);
    if (mStu && !isCodeLine(line)) {
      pendingStudent = mStu[1].trim();
      continue;
    }

    // 2. Ligne décorative d'un bilan Pronote sans code
    if (isMetaLine(line) && !isCodeLine(line)) {
      continue;
    }

    // 3. Ligne contenant un code de validation PH-...
    if (isCodeLine(line)) {
      const parsed = parseSingleValidationCode(line);
      let inlineLabel = line;
      if (parsed.found) {
        const codeRe = new RegExp(parsed.fullCode.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        inlineLabel = line
          .replace(codeRe, '')
          .replace(/🔐|Code\s+de\s+validation\s*:?|Code\s+Pronote\s*:?|Code\s*:?/gi, '')
          .replace(/[;\t|,:—–\-]+/g, ' ')
          .trim();
      }
      const student = inlineLabel || pendingStudent || `Élève ${entries.length + 1}`;
      pendingStudent = '';
      entries.push({ student, line, parsed });
      continue;
    }

    // 4. Ligne sans code : si la ligne suivante contient un code nu (format 2 lignes Pronote), on associe le nom
    const nextLine = rawLines[i + 1] || '';
    if (nextLine && isCodeLine(nextLine)) {
      const nextParsed = parseSingleValidationCode(nextLine);
      let nextInline = nextLine;
      if (nextParsed.found) {
        const nRe = new RegExp(nextParsed.fullCode.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        nextInline = nextLine
          .replace(nRe, '')
          .replace(/🔐|Code\s+de\s+validation\s*:?|Code\s+Pronote\s*:?|Code\s*:?/gi, '')
          .replace(/[;\t|,:—–\-]+/g, ' ')
          .trim();
      }
      if (!nextInline && line.length <= 55) {
        pendingStudent = line.replace(/^👤\s*/, '').trim();
        continue;
      }
    }

    // 5. Sinon ligne vraiment sans code
    pendingStudent = '';
    entries.push({ student: line, line, parsed: { found: false } });
  }
  return entries;
}

function verifyStudentCodeBatch() {
  const ta = document.getElementById('codeBatchInput');
  const summaryEl = document.getElementById('codeBatchSummary');
  const antiCheatEl = document.getElementById('codeBatchAntiCheat');
  const resEl = document.getElementById('codeBatchResult');
  const bCsv = document.getElementById('btnExportBatchCsv');
  const bCopy = document.getElementById('btnCopyBatchSummary');
  if (!ta || !summaryEl || !resEl) return;

  const entries = extractBatchEntries(ta.value);
  if (!entries.length) {
    clearBatchVerifier();
    return;
  }

  const expEx = (document.getElementById('codeBatchExpEx') && document.getElementById('codeBatchExpEx').value || '').trim().toUpperCase();
  const minOk = Math.max(0, parseInt(document.getElementById('codeBatchMinOk') && document.getElementById('codeBatchMinOk').value || '0', 10) || 0);
  const minPct = Math.max(0, parseInt(document.getElementById('codeBatchMinPct') && document.getElementById('codeBatchMinPct').value || '0', 10) || 0);
  const hasMissionFilter = Boolean(expEx || minOk > 0 || minPct > 0);

  const seenCodes = new Map(); // fullCode -> { lineNum, student, allStudents: [] }
  const dupGroups = new Map(); // fullCode -> [student1, student2, ...]
  const rows = [];
  let validCount = 0, partialCount = 0, dupCount = 0, invalidCount = 0, missingCount = 0;
  let validPctSum = 0, validPctN = 0, totalClassSuccesses = 0;

  entries.forEach((entry, idx) => {
    const parsed = entry.parsed;
    const studentLabel = entry.student || `Ligne ${idx + 1}`;

    let statusKey = 'missing';
    let statusLabel = '⚪ Sans code';
    let missionNote = '';
    let rowBg = '#f8fafc';
    let badgeStyle = 'background:#e2e8f0; color:#475569;';

    if (!parsed.found) {
      missingCount++;
    } else if (!parsed.valid) {
      statusKey = 'invalid';
      statusLabel = '❌ Signature invalide';
      rowBg = '#fef2f2';
      badgeStyle = 'background:#fee2e2; color:#991b1b;';
      invalidCount++;
    } else if (seenCodes.has(parsed.fullCode)) {
      const first = seenCodes.get(parsed.fullCode);
      if (!dupGroups.has(parsed.fullCode)) dupGroups.set(parsed.fullCode, [first.student]);
      dupGroups.get(parsed.fullCode).push(studentLabel);
      statusKey = 'duplicate';
      statusLabel = `⚠️ Doublon (= ${first.student})`;
      rowBg = '#fffbeb';
      badgeStyle = 'background:#fef3c7; color:#92400e;';
      dupCount++;
    } else {
      seenCodes.set(parsed.fullCode, { lineNum: idx + 1, student: studentLabel });
      validPctSum += Number(parsed.pct) || 0;
      validPctN++;
      if (parsed.kind !== 'obj') totalClassSuccesses += Number(parsed.okCount) || 0;

      // Contrôle des critères de Mission si renseignés
      const fails = [];
      if (expEx) {
        const matchesEx = expEx === 'OBJ' ? parsed.kind === 'obj' : (parsed.exCode === expEx);
        if (!matchesEx) fails.push(`Attendu ${expEx}, reçu ${parsed.exCode}`);
      }
      if (minOk > 0 && Number(parsed.okCount) < minOk) {
        fails.push(`${parsed.okCount}/${minOk} réuss.`);
      }
      if (minPct > 0 && Number(parsed.pct) < minPct) {
        fails.push(`${parsed.pct} % < ${minPct} %`);
      }

      if (hasMissionFilter && fails.length > 0) {
        statusKey = 'partial';
        missionNote = fails.join(' • ');
        statusLabel = `🟠 Partiel (${missionNote})`;
        rowBg = '#fff7ed';
        badgeStyle = 'background:#ffedd5; color:#9a3412;';
        partialCount++;
      } else {
        statusKey = 'valid';
        missionNote = hasMissionFilter ? 'Mission validée' : '';
        statusLabel = hasMissionFilter ? '✅ Mission validée' : '✅ Valide';
        rowBg = '#f0fdf4';
        badgeStyle = 'background:#dcfce7; color:#166534;';
        validCount++;
      }
    }

    rows.push({
      lineNum: idx + 1,
      student: studentLabel,
      code: parsed.found ? parsed.fullCode : '',
      exCode: parsed.found ? parsed.exCode : '',
      exLabel: parsed.found ? parsed.exLabel : '',
      kind: parsed.found ? (parsed.kind || 'ex') : '',
      okCount: parsed.found && parsed.valid ? parsed.okCount : '',
      totalCount: parsed.found && parsed.valid && parsed.kind === 'obj' ? parsed.totalCount : '',
      reviewCount: parsed.found && parsed.valid && parsed.kind === 'obj' ? parsed.reviewCount : '',
      reviewDetails: parsed.found && parsed.valid && parsed.kind === 'obj' ? (parsed.reviewDetails || []) : [],
      pct: parsed.found && parsed.valid ? parsed.pct : '',
      dateFmt: parsed.found && parsed.valid ? parsed.dateFmt : '',
      missionNote,
      statusKey,
      statusLabel,
      rowBg,
      badgeStyle
    });
  });

  lastBatchVerificationRows = rows;
  const bSave = document.getElementById('btnSaveBatchToClass');
  const saveFeedback = document.getElementById('codeBatchSaveFeedback');
  if (bCsv) bCsv.style.display = 'inline-flex';
  if (bCopy) bCopy.style.display = 'inline-flex';
  if (bSave) bSave.style.display = (validCount + partialCount) > 0 ? 'inline-flex' : 'none';
  if (saveFeedback) saveFeedback.textContent = '';

  const avgPct = validPctN > 0 ? Math.round(validPctSum / validPctN) : null;
  summaryEl.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; gap:8px; font-size:0.84rem; font-weight:800;">
      <span style="background:#f1f5f9; color:#0f172a; padding:5px 10px; border-radius:8px; border:1px solid #cbd5e1;">Total : ${rows.length}</span>
      <span style="background:#dcfce7; color:#166534; padding:5px 10px; border-radius:8px; border:1px solid #86efac;">✅ ${hasMissionFilter ? 'Mission validée' : 'Valides'} : ${validCount}</span>
      ${partialCount ? `<span style="background:#ffedd5; color:#9a3412; padding:5px 10px; border-radius:8px; border:1px solid #fdba74;">🟠 Objectif partiel : ${partialCount}</span>` : ''}
      ${dupCount ? `<span style="background:#fef3c7; color:#92400e; padding:5px 10px; border-radius:8px; border:1px solid #fcd34d;">⚠️ Doublons : ${dupCount}</span>` : ''}
      ${invalidCount ? `<span style="background:#fee2e2; color:#991b1b; padding:5px 10px; border-radius:8px; border:1px solid #fca5a5;">❌ Invalides : ${invalidCount}</span>` : ''}
      ${missingCount ? `<span style="background:#e2e8f0; color:#475569; padding:5px 10px; border-radius:8px; border:1px solid #cbd5e1;">⚪ Sans code : ${missingCount}</span>` : ''}
      ${avgPct !== null ? `<span style="background:#eef2ff; color:#312e81; padding:5px 10px; border-radius:8px; border:1px solid #c7d2fe;">📊 Moyenne : ${avgPct} %</span>` : ''}
      ${totalClassSuccesses > 0 ? `<span style="background:#ecfeff; color:#155e75; padding:5px 10px; border-radius:8px; border:1px solid #a5f3fc;">🔥 Cumul classe : ${totalClassSuccesses} réussites</span>` : ''}
    </div>`;

  if (antiCheatEl) {
    if (dupGroups.size > 0) {
      const items = Array.from(dupGroups.entries()).map(([code, stus]) =>
        `<li><code>${escapeHtml(code)}</code> partagé par : <strong>${stus.map(s => escapeHtml(s)).join(' &amp; ')}</strong></li>`
      ).join('');
      antiCheatEl.innerHTML = `
        <div style="background:#fef2f2; border:1.5px solid #f87171; border-left:4px solid #dc2626; border-radius:10px; padding:9px 12px; color:#991b1b; font-size:0.83rem;">
          <div style="font-weight:900; margin-bottom:4px;">🚨 Alerte anti-triche : ${dupGroups.size} code${dupGroups.size > 1 ? 's' : ''} identique${dupGroups.size > 1 ? 's' : ''} détecté${dupGroups.size > 1 ? 's' : ''} !</div>
          <ul style="margin:0; padding-left:18px; line-height:1.45; font-weight:700;">${items}</ul>
        </div>`;
    } else {
      antiCheatEl.innerHTML = '';
    }
  }

  resEl.innerHTML = `
    <table style="width:100%; border-collapse:collapse; font-size:0.83rem;">
      <thead>
        <tr style="background:#1e293b; color:#fff; text-align:left;">
          <th style="padding:7px 8px;">#</th>
          <th style="padding:7px 8px;">Élève / Libellé</th>
          <th style="padding:7px 8px;">Exerciseur</th>
          <th style="padding:7px 8px;">Réussites</th>
          <th style="padding:7px 8px;">Score</th>
          <th style="padding:7px 8px;">Date</th>
          <th style="padding:7px 8px;">Statut</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(r => `
          <tr style="background:${r.rowBg}; border-bottom:1px solid #e2e8f0;">
            <td style="padding:6px 8px; font-weight:700; color:#64748b;">${r.lineNum}</td>
            <td style="padding:6px 8px; font-weight:800; color:#0f172a;">${escapeHtml(r.student)}${r.code ? `<div style="font-family:monospace; font-size:0.74rem; font-weight:600; color:#475569;">${escapeHtml(r.code)}</div>` : ''}</td>
            <td style="padding:6px 8px;">${escapeHtml(r.exLabel || '—')}</td>
            <td style="padding:6px 8px; text-align:center; font-weight:700;">${r.okCount !== '' ? (r.kind === 'obj' ? `🟢 ${r.okCount}/${r.totalCount}${r.reviewCount ? ` • 🟠 ${r.reviewCount}` : ''}` : r.okCount) : '—'}</td>
            <td style="padding:6px 8px; text-align:center; font-weight:800;">${r.pct !== '' ? r.pct + ' %' : '—'}</td>
            <td style="padding:6px 8px; text-align:center;">${escapeHtml(r.dateFmt || '—')}</td>
            <td style="padding:6px 8px;"><span style="${r.badgeStyle} padding:3px 8px; border-radius:999px; font-weight:800; font-size:0.76rem; white-space:nowrap;">${escapeHtml(r.statusLabel)}</span></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
  renderBatchClassReport();
  if (typeof renderBatchNeedGroups === 'function') renderBatchNeedGroups(rows);
  renderBatchObjectivesDiagnostic(rows);
}

function renderBatchObjectivesDiagnostic(rows) {
  const box = document.getElementById('codeBatchObjDiag');
  if (!box) return;
  const validObjRows = (rows || []).filter(r => r.statusKey === 'valid' && r.kind === 'obj');
  if (!validObjRows.length) { box.innerHTML = ''; return; }

  const tally = new Map();
  validObjRows.forEach(r => {
    (r.reviewDetails || []).forEach(d => {
      const cur = tally.get(d.key) || { label: d.label, count: 0, students: [] };
      cur.count++;
      cur.students.push(r.matchedStudent || r.student);
      tally.set(d.key, cur);
    });
  });
  const ranked = Array.from(tally.values()).sort((a, b) => b.count - a.count);
  const avgPct = Math.round(validObjRows.reduce((s, r) => s + (Number(r.pct) || 0), 0) / validObjRows.length);

  box.innerHTML = `
    <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-left:4px solid #d97706; border-radius:10px; padding:10px 12px; display:flex; flex-direction:column; gap:7px;">
      <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px; font-size:0.86rem; font-weight:900; color:#92400e;">
        <span>🔥 Diagnostic « Notions qui coincent » (${validObjRows.length} bilan${validObjRows.length > 1 ? 's' : ''} d'objectifs)</span>
        <span style="color:#065f46;">Maîtrise moyenne déclarée : ${avgPct} %</span>
      </div>
      ${ranked.length ? `
        <div style="display:flex; flex-direction:column; gap:5px;">
          ${ranked.slice(0, 8).map(item => `
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px; background:#ffffff; border:1px solid #fde68a; border-radius:8px; padding:6px 9px; font-size:0.8rem;">
              <span style="font-weight:800; color:#0f172a; flex:1; min-width:220px;">🟠 ${escapeHtml(item.label)}</span>
              <span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:2px 8px; border-radius:999px; font-weight:900; white-space:nowrap;">${item.count} / ${validObjRows.length} élève${item.count > 1 ? 's' : ''}</span>
            </div>`).join('')}
        </div>` : `<div style="font-size:0.82rem; font-weight:800; color:#15803d;">🎉 Aucun point bloquant signalé par les élèves sur ce lot !</div>`}
    </div>`;
}

function copyBatchSummary() {
  if (!lastBatchVerificationRows.length) return;
  const lines = lastBatchVerificationRows.map(r =>
    `${r.student} | ${r.statusLabel}${r.pct !== '' ? ` | ${r.exLabel} : ${r.okCount} réussites (${r.pct} %) le ${r.dateFmt}` : ''}`
  );
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
  }
  const btn = document.getElementById('btnCopyBatchSummary');
  if (btn) {
    const prev = btn.textContent;
    btn.textContent = '✓ Résumé copié !';
    setTimeout(() => { btn.textContent = prev; }, 1600);
  }
}

function saveBatchResultsToActiveClass() {
  if (!lastBatchVerificationRows.length || typeof getActiveClass !== 'function') return;
  const cls = getActiveClass();
  if (!cls.exRecords || typeof cls.exRecords !== 'object') cls.exRecords = {};
  const classStudents = Array.isArray(cls.students) ? cls.students : [];
  let savedCount = 0;

  lastBatchVerificationRows.forEach(row => {
    if ((row.statusKey !== 'valid' && row.statusKey !== 'partial') || !row.exCode) return;
    const matched = row.matchedStudent || matchRowToClassStudent(row.student, classStudents) || row.student;
    if (!matched || /^Ligne\s+\d+$/i.test(matched)) return;
    if (!cls.exRecords[matched]) cls.exRecords[matched] = {};
    const prev = cls.exRecords[matched][row.exCode];
    const bestPct = prev ? Math.max(Number(prev.pct) || 0, Number(row.pct) || 0) : Number(row.pct) || 0;
    cls.exRecords[matched][row.exCode] = {
      pct: bestPct,
      lastPct: Number(row.pct) || 0,
      okCount: Number(row.okCount) || 0,
      dateFmt: row.dateFmt || '',
      code: row.code || '',
      savedAt: new Date().toISOString()
    };
    savedCount++;
  });

  saveAppState();
  if (typeof renderHubClassGoal === 'function') renderHubClassGoal();
  const fb = document.getElementById('codeBatchSaveFeedback');
  if (fb) {
    fb.innerHTML = savedCount > 0
      ? `<span style="color:#166534; font-weight:800;">✅ ${savedCount} résultat${savedCount > 1 ? 's' : ''} archivé${savedCount > 1 ? 's' : ''} dans le suivi de ${escapeHtml(cls.name)} (visible dans 📊 Bilan Classe).</span>`
      : `<span style="color:#b45309; font-weight:800;">⚠️ Aucun nom d'élève reconnu sur les lignes valides (ajoute le prénom/nom avant le code).</span>`;
  }
}

function exportBatchVerificationCsv() {
  if (!lastBatchVerificationRows.length) return;
  const esc = (v) => `"${String(v === null || v === undefined ? '' : v).replace(/"/g, '""')}"`;
  const hasClassCheck = !!(lastBatchClassReport && lastBatchClassReport.total > 0);
  const header = hasClassCheck
    ? ['Ligne', 'Eleve', 'Eleve classe', 'Code', 'Exerciseur', 'Reussites', 'Score (%)', 'Date', 'Mission', 'Statut']
    : ['Ligne', 'Eleve', 'Code', 'Exerciseur', 'Reussites', 'Score (%)', 'Date', 'Mission', 'Statut'];
  const csvLines = [header.map(esc).join(';')];
  lastBatchVerificationRows.forEach(r => {
    const cols = hasClassCheck
      ? [r.lineNum, r.student, r.matchedStudent || '', r.code, r.exLabel, r.okCount, r.pct, r.dateFmt, r.missionNote || '', r.statusLabel]
      : [r.lineNum, r.student, r.code, r.exLabel, r.okCount, r.pct, r.dateFmt, r.missionNote || '', r.statusLabel];
    csvLines.push(cols.map(esc).join(';'));
  });
  if (hasClassCheck && lastBatchClassReport.missing.length) {
    lastBatchClassReport.missing.forEach(stu => {
      csvLines.push(['', stu, stu, '', '', '', '', '', 'Non rendu', 'Manquant'].map(esc).join(';'));
    });
  }
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const activeClass = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';
  const slug = normSearch(activeClass).replace(/[^a-z0-9]+/g, '_');
  const today = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `bilan_codes_exerciseurs_${slug || '4e'}_${today}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}


/* ==================== MODE DUEL TBI SPLIT-SCREEN ==================== */
/* DUEL_THEMES mutualisé dans js/questions_jeux.js (v134) */

let duelState = {
  phase: 'setup', // 'setup' | 'playing' | 'finished'
  theme: 'mix',
  difficulty: 0,
  answerMode: '4', // '4' | 'free'
  totalQ: 7,
  vsCpu: false,
  cpuLevel: 'medium', // 'easy' | 'medium' | 'hard'
  cpuTimer: null,
  p1Name: 'Joueur 1',
  p2Name: 'Joueur 2',
  p1Ilot: 0, // index 0 -> Îlot 1
  p2Ilot: 1, // index 1 -> Îlot 2
  p1Score: 0,
  p2Score: 0,
  p1Correct: 0,
  p2Correct: 0,
  p1TotalTimeMs: 0,
  p2TotalTimeMs: 0,
  qStartTime: 0,
  liveClockInterval: null,
  questions: [],
  qIdx: 0,
  p1Locked: false,
  p2Locked: false,
  p1Choice: null,
  p2Choice: null,
  roundResolved: false,
  roundMsg: '',
  awardedToScoreboard: false,
  nextTimer: null
};

function computeDuelSpeedPoints(elapsedMs) {
  const sec = Math.max(0.1, elapsedMs / 1000);
  const bonus = Math.max(0, Math.round((10 - sec) * 10));
  return { pts: 100 + bonus, bonus, sec: sec.toFixed(1).replace('.', ',') };
}

function startDuelLiveClock() {
  if (duelState.liveClockInterval) clearInterval(duelState.liveClockInterval);
  duelState.qStartTime = performance.now();
  duelState.liveClockInterval = setInterval(() => {
    const el = document.getElementById('duelLiveChrono');
    if (!el || duelState.phase !== 'playing' || duelState.roundResolved) {
      clearInterval(duelState.liveClockInterval);
      duelState.liveClockInterval = null;
      return;
    }
    const s = ((performance.now() - duelState.qStartTime) / 1000).toFixed(1).replace('.', ',');
    el.textContent = `⏱️ ${s} s`;
  }, 100);
}

function stopDuelLiveClock() {
  if (duelState.liveClockInterval) {
    clearInterval(duelState.liveClockInterval);
    duelState.liveClockInterval = null;
  }
  if (duelState.cpuTimer) {
    clearTimeout(duelState.cpuTimer);
    duelState.cpuTimer = null;
  }
}

function scheduleTbiDuelCpuAnswer() {
  if (!duelState.vsCpu || duelState.phase !== 'playing' || duelState.roundResolved) return;
  if (duelState.cpuTimer) { clearTimeout(duelState.cpuTimer); duelState.cpuTimer = null; }
  const cfg = duelState.cpuLevel === 'easy'
    ? { min: 6500, max: 10200, acc: 0.65 }
    : (duelState.cpuLevel === 'hard'
      ? { min: 2400, max: 4300, acc: 0.94 }
      : { min: 4300, max: 7200, acc: 0.80 });
  const delay = cfg.min + Math.floor(Math.random() * (cfg.max - cfg.min));
  duelState.cpuTimer = setTimeout(() => {
    duelState.cpuTimer = null;
    if (!duelState.vsCpu || duelState.phase !== 'playing' || duelState.roundResolved || duelState.p2Locked) return;
    const q = duelState.questions[duelState.qIdx];
    if (!q) return;
    const isRight = Math.random() < cfg.acc;
    let choice = q.correctIdx;
    if (!isRight) {
      const wrongs = [0, 1, 2, 3].filter(i => i !== q.correctIdx);
      choice = pick(wrongs);
    }
    answerDuel(2, choice);
  }, delay);
}

/* makeUniqueChoices & genDuelQuestion mutualisés dans js/questions_jeux.js (v134) */

function guessDuelThemeFromChapter() {
  const map = {
    'produit-en-croix': 'prop',
    'grandeurs-composees': 'vitesses',
    'pythagore': 'pythagore',
    'nombres-relatifs': 'relatifs',
    'fractions': 'fractions',
    'calcul-litteral-equations': 'equations',
    'modeles-en-barres': 'equations',
    'notion-fonction': 'fonctions',
    'puissances': 'puissances',
    'thales': 'thales',
    'cosinus': 'cosinus',
    'statistiques': 'stats',
    'probabilites': 'probas',
    'espace-volumes': 'volumes',
    'transformations': 'transformations',
    'arithmetique': 'arithmetique',
    'triangles-egaux': 'triangles_egaux',
    'milieux-cercle-circonscrit': 'milieux_cercle',
    'pensee-informatique-scratch': 'scratch'
  };
  return map[activeChapterId] || 'mix';
}

function openDuelModal(origin = 'session') {
  if (duelState.nextTimer) { clearTimeout(duelState.nextTimer); duelState.nextTimer = null; }
  stopTimer();
  const cls = getActiveClass();
  const dp = document.getElementById('duelClassPill'); if (dp) dp.textContent = `👥 ${cls.name} ▾`;
  duelState.theme = origin === 'session' ? guessDuelThemeFromChapter() : 'mix';
  if (typeof p2pDuel !== 'undefined') p2pDuel.theme = duelState.theme;
  duelState.phase = 'setup';
  duelState.awardedToScoreboard = false;
  document.getElementById('duelOverlay').classList.add('open');
  renderDuelUI();
}

function closeDuelModal() {
  stopDuelLiveClock();
  if (duelState.nextTimer) { clearTimeout(duelState.nextTimer); duelState.nextTimer = null; }
  if (typeof cleanupRemoteDuel === 'function') cleanupRemoteDuel();
  document.getElementById('duelOverlay').classList.remove('open');
}

function pickRandomDuelStudent(playerNum) {
  const cls = getActiveClass();
  const present = cls.students.filter(s => !cls.absent.includes(s));
  if (present.length === 0) return;
  const otherName = playerNum === 1 ? duelState.p2Name : duelState.p1Name;
  const pool = present.length > 1 ? present.filter(n => n !== otherName) : present;
  const chosen = pick(pool);
  if (playerNum === 1) duelState.p1Name = chosen;
  else duelState.p2Name = chosen;
  playPickerTone(playerNum === 1 ? 520 : 640, 0.08, 0.45);
  renderDuelUI();
}

function pickTwoRandomDuelStudents() {
  const cls = getActiveClass();
  const present = shuffle(cls.students.filter(s => !cls.absent.includes(s)));
  if (present.length >= 2) {
    duelState.p1Name = present[0];
    duelState.p2Name = present[1];
  } else if (present.length === 1) {
    duelState.p1Name = present[0];
  }
  playPickerTone(580, 0.09, 0.45);
  renderDuelUI();
}

function startDuelGame() {
  if (duelState.nextTimer) { clearTimeout(duelState.nextTimer); duelState.nextTimer = null; }
  stopDuelLiveClock();
  const n1El = document.getElementById('duelP1Input');
  const n2El = document.getElementById('duelP2Input');
  if (n1El && n1El.value.trim()) duelState.p1Name = n1El.value.trim();
  if (duelState.vsCpu) {
    const lbl = duelState.cpuLevel === 'easy' ? 'Facile' : (duelState.cpuLevel === 'hard' ? 'Expert' : 'Moyen');
    duelState.p2Name = `🤖 Ordinateur (${lbl})`;
  } else if (n2El && n2El.value.trim()) {
    duelState.p2Name = n2El.value.trim();
  }

  duelState.p1Score = 0;
  duelState.p2Score = 0;
  duelState.p1Correct = 0;
  duelState.p2Correct = 0;
  duelState.p1TotalTimeMs = 0;
  duelState.p2TotalTimeMs = 0;
  duelState.questions = Array.from({ length: duelState.totalQ }, () => {
    if (duelState.theme === 'active_chapter' || /^p[1-5]$/.test(duelState.theme)) {
      const mq = genMorpionQuestion(duelState.theme, '4', false);
      if (!mq.oralOnly && mq.options && mq.options.length === 4) return mq;
      return genDuelQuestion(guessDuelThemeFromChapter(), duelState.difficulty);
    }
    return genDuelQuestion(duelState.theme, duelState.difficulty);
  });
  duelState.qIdx = 0;
  duelState.p1Locked = false;
  duelState.p2Locked = false;
  duelState.p1Choice = null;
  duelState.p2Choice = null;
  duelState.roundResolved = false;
  duelState.roundMsg = '⚡ 100 pts + jusqu’à +100 pts de bonus rapidité !';
  duelState.awardedToScoreboard = false;
  duelState.phase = 'playing';
  playPickerTone(660, 0.1, 0.5);
  renderDuelUI();
  startDuelLiveClock();
  scheduleTbiDuelCpuAnswer();
}

function resolveDuelResult(playerNum, isRight, choiceVal, missingNote = null) {
  if (duelState.phase !== 'playing' || duelState.roundResolved) return;
  if (playerNum === 1 && duelState.p1Locked) return;
  if (playerNum === 2 && duelState.p2Locked) return;

  const elapsedMs = Math.max(100, performance.now() - (duelState.qStartTime || performance.now()));
  const q = duelState.questions[duelState.qIdx];

  if (playerNum === 1) { duelState.p1Choice = choiceVal; duelState.p1Locked = true; }
  else { duelState.p2Choice = choiceVal; duelState.p2Locked = true; }

  if (isRight) {
    stopDuelLiveClock();
    const { pts, bonus, sec } = computeDuelSpeedPoints(elapsedMs);
    if (playerNum === 1) {
      duelState.p1Score += pts;
      duelState.p1Correct++;
      duelState.p1TotalTimeMs += elapsedMs;
    } else {
      duelState.p2Score += pts;
      duelState.p2Correct++;
      duelState.p2TotalTimeMs += elapsedMs;
    }
    duelState.roundResolved = true;
    const noteHtml = missingNote ? `<div class="unit-reminder-pill">${escapeHtml(missingNote)}</div>` : '';
    duelState.roundMsg = `✅ +${pts} pts pour ${playerNum === 1 ? duelState.p1Name : duelState.p2Name} (${sec} s${bonus > 0 ? ` • +${bonus} ⚡` : ''}) !${q.explain ? ` — 💡 ${q.explain}` : ''}${noteHtml}`;
    playPickerTone(playerNum === 1 ? 740 : 880, 0.14, 0.55);
    renderDuelUI();
    duelState.nextTimer = setTimeout(advanceDuelQuestion, missingNote ? 2500 : 1350);
  } else {
    playPickerTone(220, 0.12, 0.45);
    if (duelState.p1Locked && duelState.p2Locked) {
      stopDuelLiveClock();
      duelState.roundResolved = true;
      duelState.roundMsg = `❌ Personne ne marque ! Bonne réponse : ${q.options[q.correctIdx]}${q.explain ? ` — 💡 ${q.explain}` : ''}`;
      renderDuelUI();
      duelState.nextTimer = setTimeout(advanceDuelQuestion, 1550);
    } else {
      duelState.roundMsg = `❌ Raté pour ${playerNum === 1 ? duelState.p1Name : duelState.p2Name} — ${playerNum === 1 ? duelState.p2Name : duelState.p1Name} peut prendre les points !`;
      renderDuelUI();
    }
  }
}

function answerDuel(playerNum, optIdx) {
  if (duelState.phase !== 'playing' || duelState.roundResolved) return;
  const q = duelState.questions[duelState.qIdx];
  resolveDuelResult(playerNum, optIdx === q.correctIdx, optIdx, null);
}

function answerDuelFree(playerNum) {
  if (duelState.phase !== 'playing' || duelState.roundResolved) return;
  const inp = document.getElementById(`duelFreeIn_${playerNum}`);
  if (!inp || !inp.value.trim()) return;
  const q = duelState.questions[duelState.qIdx];
  const expected = q.options[q.correctIdx];
  const res = typeof checkFreeMathAnswer === 'function'
    ? checkFreeMathAnswer(inp.value, expected)
    : { ok: false, missingNote: null };
  resolveDuelResult(playerNum, res.ok, inp.value.trim(), res.missingNote);
}

function advanceDuelQuestion() {
  duelState.nextTimer = null;
  if (duelState.qIdx < duelState.questions.length - 1) {
    duelState.qIdx++;
    duelState.p1Locked = false;
    duelState.p2Locked = false;
    duelState.p1Choice = null;
    duelState.p2Choice = null;
    duelState.roundResolved = false;
    duelState.roundMsg = '⚡ 100 pts + jusqu’à +100 pts de bonus rapidité !';
    renderDuelUI();
    startDuelLiveClock();
    scheduleTbiDuelCpuAnswer();
  } else {
    stopDuelLiveClock();
    duelState.phase = 'finished';
    playPickerWinner();
    renderDuelUI();
  }
}

function awardDuelWinnerToScoreboard() {
  if (duelState.awardedToScoreboard) return;
  const scores = ensureClassScores();
  const maxIlot = Math.max(duelState.p1Ilot, duelState.p2Ilot);
  while (scores.length <= maxIlot) scores.push(0);
  if (duelState.p1Score > duelState.p2Score) {
    addScoreToTeam(duelState.p1Ilot, 2);
  } else if (duelState.p2Score > duelState.p1Score) {
    addScoreToTeam(duelState.p2Ilot, 2);
  } else {
    addScoreToTeam(duelState.p1Ilot, 1);
    addScoreToTeam(duelState.p2Ilot, 1);
  }
  duelState.awardedToScoreboard = true;
  toggleScoreboard(true);
  renderDuelUI();
}

function renderDuelUI() {
  const container = document.getElementById('duelContainer');
  if (!container) return;

  const ilotOptions = (selectedIdx) => Array.from({ length: 8 }, (_, i) =>
    `<option value="${i}" ${selectedIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`
  ).join('');

  if (duelState.phase === 'setup') {
    container.innerHTML = `
      <div class="duel-setup-wrap">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <h2 style="margin:0 0 4px 0; font-size:1.38rem; color:var(--text-main);">⚔️ Configurer le Duel TBI (Split-Screen)</h2>
            <div style="font-size:0.9rem; color:var(--text-secondary);">2 élèves au tableau face à la même question : le plus rapide qui tape juste marque le point !</div>
          </div>
          <button type="button" class="btn btn-primary" onclick="pickTwoRandomDuelStudents()">🎲 Tirer 2 élèves au hasard</button>
        </div>

        <div class="duel-players-setup">
          <div class="duel-player-card duel-p1-card">
            <div style="font-size:0.8rem; font-weight:900; text-transform:uppercase; color:#1d4ed8;">🔵 Joueur Gauche (Touches A-Z-E-R)</div>
            <div style="display:flex; gap:6px;">
              <input type="text" id="duelP1Input" class="hub-input" style="flex:1; background:#fff; font-weight:800;" value="${duelState.p1Name.replace(/"/g, '&quot;')}" oninput="duelState.p1Name=this.value">
              <button type="button" class="btn btn-primary" onclick="pickRandomDuelStudent(1)" title="Tirer un élève présent">🎲</button>
            </div>
            <div style="display:flex; align-items:center; gap:8px; font-size:0.84rem; font-weight:700; color:#1e3a8a;">
              <span>Représente :</span>
              <select class="hub-select" style="flex:1; background:#fff;" onchange="duelState.p1Ilot=Number(this.value)">${ilotOptions(duelState.p1Ilot)}</select>
            </div>
          </div>

          <div class="duel-vs-badge">VS</div>

          <div class="duel-player-card duel-p2-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
              <span style="font-size:0.8rem; font-weight:900; text-transform:uppercase; color:#be185d;">${duelState.vsCpu ? '🤖 Ordinateur (IA)' : '🟣 Joueur Droite (O-P-L-M)'}</span>
              <label style="display:inline-flex; align-items:center; gap:5px; font-size:0.78rem; font-weight:900; color:#6b21a8; cursor:pointer; background:#f3e8ff; padding:2px 8px; border-radius:999px; border:1px solid #d8b4fe;">
                <input type="checkbox" ${duelState.vsCpu ? 'checked' : ''} onchange="duelState.vsCpu=this.checked; renderDuelUI();">
                <span>🤖 Contre l'Ordi</span>
              </label>
            </div>
            ${duelState.vsCpu ? `
              <div style="display:flex; align-items:center; gap:8px; font-size:0.84rem; font-weight:700; color:#581c87; margin-top:4px;">
                <span>Niveau de l'IA :</span>
                <select class="hub-select" style="flex:1; background:#fff;" onchange="duelState.cpuLevel=this.value;">
                  <option value="easy" ${duelState.cpuLevel === 'easy' ? 'selected' : ''}>🟢 Facile (7–10 s • 65 %)</option>
                  <option value="medium" ${duelState.cpuLevel === 'medium' ? 'selected' : ''}>🟠 Moyen (4–7 s • 80 %)</option>
                  <option value="hard" ${duelState.cpuLevel === 'hard' ? 'selected' : ''}>🔴 Expert (2–4 s • 94 %)</option>
                </select>
              </div>
              <div style="font-size:0.78rem; color:#6b21a8; font-weight:600;">Un élève seul (ou toute la classe) affronte le robot en vitesse au TBI !</div>
            ` : `
              <div style="display:flex; gap:6px;">
                <input type="text" id="duelP2Input" class="hub-input" style="flex:1; background:#fff; font-weight:800;" value="${duelState.p2Name.replace(/"/g, '&quot;')}" oninput="duelState.p2Name=this.value">
                <button type="button" class="btn btn-duel" onclick="pickRandomDuelStudent(2)" title="Tirer un élève présent">🎲</button>
              </div>
              <div style="display:flex; align-items:center; gap:8px; font-size:0.84rem; font-weight:700; color:#831843;">
                <span>Représente :</span>
                <select class="hub-select" style="flex:1; background:#fff;" onchange="duelState.p2Ilot=Number(this.value)">${ilotOptions(duelState.p2Ilot)}</select>
              </div>
            `}
          </div>
        </div>

        <div class="flash-setup-grid">
          <div class="flash-option-group">
            <span class="flash-option-label">1. Thème du duel</span>
            <select class="hub-select" style="font-weight:800; background:#fff;" onchange="duelState.theme=this.value">
              <optgroup label="🎯 Spécial séance & périodes">
                <option value="active_chapter" ${duelState.theme === 'active_chapter' ? 'selected' : ''}>📌 Chapitre actif</option>
                <option value="p1" ${duelState.theme === 'p1' ? 'selected' : ''}>📅 Automatismes P1</option>
                <option value="p2" ${duelState.theme === 'p2' ? 'selected' : ''}>📅 Automatismes P2</option>
                <option value="p3" ${duelState.theme === 'p3' ? 'selected' : ''}>📅 Automatismes P3</option>
                <option value="p4" ${duelState.theme === 'p4' ? 'selected' : ''}>📅 Automatismes P4</option>
                <option value="p5" ${duelState.theme === 'p5' ? 'selected' : ''}>📅 Automatismes P5</option>
              </optgroup>
              <optgroup label="📚 Tous les thèmes 4e (24)">
                ${DUEL_THEMES.map(t => `<option value="${t.id}" ${duelState.theme === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
              </optgroup>
            </select>
          </div>
          <div class="flash-option-group">
            <span class="flash-option-label">2. Niveau de difficulté</span>
            <div class="flash-pill-row">
              ${[[0, '🔀 Mixte'], [1, '⭐ Découv.'], [2, '⭐⭐ 4e'], [3, '⭐⭐⭐ Défi']].map(([v, l]) => `<button type="button" class="flash-pill ${duelState.difficulty === v ? 'selected' : ''}" onclick="duelState.difficulty=${v}; renderDuelUI();">${l}</button>`).join('')}
            </div>
          </div>
          <div class="flash-option-group">
            <span class="flash-option-label">3. Nombre de questions</span>
            <div class="flash-pill-row">
              ${[5, 7, 10, 15].map(n => `<button type="button" class="flash-pill ${duelState.totalQ === n ? 'selected' : ''}" onclick="duelState.totalQ=${n}; renderDuelUI();">${n} Q</button>`).join('')}
            </div>
          </div>
          <div class="flash-option-group">
            <span class="flash-option-label">4. Mode de réponse</span>
            <div class="flash-pill-row">
              <button type="button" class="flash-pill ${duelState.answerMode !== 'free' ? 'selected' : ''}" onclick="duelState.answerMode='4'; renderDuelUI();">🎯 4 choix (QCM)</button>
              <button type="button" class="flash-pill ${duelState.answerMode === 'free' ? 'selected' : ''}" onclick="duelState.answerMode='free'; renderDuelUI();">✍️ Réponse libre</button>
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn btn-duel" style="padding:13px 28px; font-size:1.08rem;" onclick="startDuelGame()">⚔️ Lancer le Duel !</button>
        </div>
      </div>`;
    return;
  }

  if (duelState.phase === 'playing') {
    const q = duelState.questions[duelState.qIdx];
    const renderPane = (pNum) => {
      const isP1 = pNum === 1;
      const name = isP1 ? duelState.p1Name : duelState.p2Name;
      const ilot = (isP1 ? duelState.p1Ilot : duelState.p2Ilot) + 1;
      const score = isP1 ? duelState.p1Score : duelState.p2Score;
      const locked = isP1 ? duelState.p1Locked : duelState.p2Locked;
      const choice = isP1 ? duelState.p1Choice : duelState.p2Choice;
      const keys = isP1 ? ['A', 'Z', 'Q', 'S'] : ['O', 'P', 'L', 'M'];

      return `
        <div class="duel-pane ${isP1 ? 'p1' : 'p2'} ${locked && !duelState.roundResolved ? 'locked' : ''}">
          <div class="duel-pane-head">
            <div class="duel-pane-name">
              <span>${isP1 ? '🔵' : '🟣'} ${escapeHtml(name)}</span>
              <span style="font-size:0.75rem; background:var(--bg-subtle); border:1px solid var(--border-strong); color:var(--text-muted); padding:2px 8px; border-radius:999px;">Îlot ${ilot}</span>
            </div>
            <span class="duel-pane-score">${score}</span>
          </div>
          <div class="duel-q-box">
            <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--indigo-700); margin-bottom:6px;">${q.cat}</div>
            <div>${q.q}</div>
          </div>
          ${(duelState.answerMode === 'free' && typeof isFreeAnswerEligible === 'function' && isFreeAnswerEligible(q.options[q.correctIdx])) ? (
            (!isP1 && duelState.vsCpu)
              ? `<div style="padding:18px; text-align:center; font-weight:800; color:var(--text-muted); background:var(--bg-subtle); border:1.5px dashed var(--border-color); border-radius:12px;">
                   🤖 ${duelState.roundResolved ? `Réponse : <strong>${q.options[q.correctIdx]}</strong>` : 'L’Ordinateur calcule…'}
                 </div>`
              : (typeof renderFreeAnswerBoxHtml === 'function'
                  ? renderFreeAnswerBoxHtml({
                      inputId: `duelFreeIn_${pNum}`,
                      submitJs: `answerDuelFree(${pNum})`,
                      disabled: locked || duelState.roundResolved,
                      compact: true,
                      placeholder: `Réponse ${isP1 ? 'J1' : 'J2'}…`
                    })
                  : '')
          ) : `
          ${duelState.answerMode === 'free' ? `<div style="text-align:center;"><span class="free-auto-qcm-badge">🎯 QCM auto (question verbale)</span></div>` : ''}
          <div class="duel-opts-grid">
            ${q.options.map((opt, idx) => {
              let cls = 'duel-opt';
              if (duelState.roundResolved && idx === q.correctIdx) cls += ' is-correct';
              else if (choice === idx && idx !== q.correctIdx) cls += ' is-wrong';
              return `
                <button type="button" class="${cls}" ${(locked || duelState.roundResolved || (!isP1 && duelState.vsCpu)) ? 'disabled' : ''} onpointerdown="event.preventDefault(); if(!(${!isP1 && duelState.vsCpu})) answerDuel(${pNum}, ${idx})">
                  <span class="duel-key-hint">${keys[idx]}</span>
                  <span>${opt}</span>
                </button>`;
            }).join('')}
          </div>`}
        </div>`;
    };

    container.innerHTML = `
      <div class="duel-arena">
        <div class="duel-hud">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="flash-qnum-pill">Question ${duelState.qIdx + 1} / ${duelState.questions.length}</span>
            <span id="duelLiveChrono" class="flash-cat-pill" style="font-family:monospace; font-weight:900;">⏱️ 0,0 s</span>
          </div>
          <div class="duel-status-banner">${duelState.roundMsg}</div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" onclick="duelState.phase='setup'; stopDuelLiveClock(); if(duelState.nextTimer) clearTimeout(duelState.nextTimer); renderDuelUI();">⚙️ Quitter le duel</button>
          </div>
        </div>
        <div class="duel-split">
          ${renderPane(1)}
          ${renderPane(2)}
        </div>
      </div>`;
    return;
  }

  // Phase === 'finished'
  const p1Won = duelState.p1Score > duelState.p2Score;
  const p2Won = duelState.p2Score > duelState.p1Score;
  const winnerTxt = p1Won
    ? `🏆 Victoire de ${duelState.p1Name} (Îlot ${duelState.p1Ilot + 1}) !`
    : (p2Won ? `🏆 Victoire de ${duelState.p2Name} (Îlot ${duelState.p2Ilot + 1}) !` : `🤝 Égalité parfaite !`);
  const awardLabel = p1Won
    ? `🏆 +2 pts à Îlot ${duelState.p1Ilot + 1}`
    : (p2Won ? `🏆 +2 pts à Îlot ${duelState.p2Ilot + 1}` : `🏆 +1 pt aux 2 îlots`);

  container.innerHTML = `
    <div class="duel-podium-card">
      <div style="font-size:3rem;">${p1Won || p2Won ? '🏆' : '🤝'}</div>
      <h2 style="margin:0; font-size:clamp(1.5rem, 3vw, 2.1rem); color:var(--text-main);">${winnerTxt}</h2>
      <div class="duel-final-scores">
        <div class="duel-final-box" style="background:#eff6ff; border-color:${p1Won ? '#16a34a' : '#93c5fd'};">
          <span style="font-weight:800; color:#1d4ed8;">🔵 ${duelState.p1Name} (Îlot ${duelState.p1Ilot + 1})</span>
          <span style="font-size:2.4rem; font-weight:900; color:#0f172a;">${duelState.p1Score} pts</span>
          <span style="font-size:0.84rem; font-weight:700; color:#334155;">✅ ${duelState.p1Correct} / ${duelState.questions.length} bonnes rép.${duelState.p1Correct > 0 ? ` • ⏱️ ${(duelState.p1TotalTimeMs / duelState.p1Correct / 1000).toFixed(1).replace('.', ',')} s moy.` : ''}</span>
        </div>
        <div class="duel-final-box" style="background:#fdf2f8; border-color:${p2Won ? '#16a34a' : '#f472b6'};">
          <span style="font-weight:800; color:#be185d;">🟣 ${duelState.p2Name} (Îlot ${duelState.p2Ilot + 1})</span>
          <span style="font-size:2.4rem; font-weight:900; color:#0f172a;">${duelState.p2Score} pts</span>
          <span style="font-size:0.84rem; font-weight:700; color:#334155;">✅ ${duelState.p2Correct} / ${duelState.questions.length} bonnes rép.${duelState.p2Correct > 0 ? ` • ⏱️ ${(duelState.p2TotalTimeMs / duelState.p2Correct / 1000).toFixed(1).replace('.', ',')} s moy.` : ''}</span>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:10px; margin-top:6px;">
        <button type="button" class="btn ${duelState.awardedToScoreboard ? 'btn-success' : 'btn-flash'}" style="padding:11px 18px; font-size:0.96rem;" ${duelState.awardedToScoreboard ? 'disabled' : ''} onclick="awardDuelWinnerToScoreboard()">
          ${duelState.awardedToScoreboard ? '✓ Points ajoutés au compteur !' : awardLabel}
        </button>
        <button type="button" class="btn btn-duel" style="padding:11px 18px; font-size:0.96rem;" onclick="startDuelGame()">🔄 Revanche</button>
        <button type="button" class="btn btn-primary" style="padding:11px 16px;" onclick="duelState.phase='setup'; pickTwoRandomDuelStudents();">🎲 2 nouveaux élèves</button>
        <button type="button" class="btn btn-secondary" style="padding:11px 16px;" onclick="duelState.phase='setup'; renderDuelUI();">⚙️ Réglages</button>
      </div>
    </div>`;
}


/* ==================== DUEL À DISTANCE SANS SERVEUR (WebRTC / PeerJS) ==================== */
let duelNetMode = 'local'; // 'local' | 'remote'
let p2pDuel = {
  peer: null,
  conn: null,
  role: null, // 'host' | 'guest'
  roomCode: '',
  myName: 'Joueur',
  oppName: 'Adversaire',
  status: 'lobby', // 'lobby' | 'waiting' | 'connected' | 'playing' | 'finished'
  statusMsg: '',
  theme: 'mix',
  totalQ: 7,
  questions: [],
  qIdx: 0,
  myScore: 0,
  oppScore: 0,
  myLocked: false,
  oppLocked: false,
  myChoice: null,
  roundResolved: false,
  roundMsg: ''
};

function setDuelNetMode(mode) {
  duelNetMode = mode;
  const bL = document.getElementById('btnDuelModeLocal');
  const bR = document.getElementById('btnDuelModeRemote');
  if (bL) { bL.style.background = mode === 'local' ? '#ffffff' : 'transparent'; bL.style.color = mode === 'local' ? '#0f172a' : '#e2e8f0'; }
  if (bR) { bR.style.background = mode === 'remote' ? '#ffffff' : 'transparent'; bR.style.color = mode === 'remote' ? '#0f172a' : '#e2e8f0'; }
  if (mode === 'local') {
    cleanupRemoteDuel();
    renderDuelUI();
  } else {
    renderRemoteDuelUI();
  }
}

function cleanupRemoteDuel() {
  try { if (p2pDuel.conn) p2pDuel.conn.close(); } catch (e) {}
  try { if (p2pDuel.peer) p2pDuel.peer.destroy(); } catch (e) {}
  p2pDuel.conn = null;
  p2pDuel.peer = null;
  p2pDuel.role = null;
  p2pDuel.status = 'lobby';
  p2pDuel.statusMsg = '';
}

function ensurePeerJsLoaded(cb) {
  if (typeof window.Peer !== 'undefined') { cb(true); return; }
  const s = document.createElement('script');
  s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
  s.onload = () => cb(typeof window.Peer !== 'undefined');
  s.onerror = () => cb(false);
  document.head.appendChild(s);
}

function genRoomCode4() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function createRemoteDuelRoom() {
  const nameIn = document.getElementById('p2pMyName');
  if (nameIn && nameIn.value.trim()) p2pDuel.myName = nameIn.value.trim();
  p2pDuel.status = 'waiting';
  p2pDuel.statusMsg = '⏳ Connexion au relais PeerJS...';
  renderRemoteDuelUI();

  ensurePeerJsLoaded((ok) => {
    if (!ok) {
      p2pDuel.status = 'lobby';
      p2pDuel.statusMsg = '⚠️ Connexion Internet requise pour le mode à distance (PeerJS hors ligne). Utilise le mode TBI Split-Screen en local !';
      renderRemoteDuelUI();
      return;
    }
    cleanupRemoteDuel();
    const code = genRoomCode4();
    p2pDuel.role = 'host';
    p2pDuel.roomCode = code;
    p2pDuel.status = 'waiting';
    p2pDuel.statusMsg = `En attente d'un adversaire sur le code ${code}...`;
    const peer = new window.Peer(`ph4e-${code}`);
    p2pDuel.peer = peer;

    peer.on('open', () => {
      p2pDuel.statusMsg = `✅ Salon prêt ! Donne le code ${code} à ton adversaire.`;
      renderRemoteDuelUI();
    });
    peer.on('connection', (conn) => {
      p2pDuel.conn = conn;
      bindRemoteConn(conn);
    });
    peer.on('error', (err) => {
      p2pDuel.status = 'lobby';
      p2pDuel.statusMsg = `⚠️ Erreur réseau (${err.type || 'connexion'}). Réessaie dans un instant.`;
      renderRemoteDuelUI();
    });
    renderRemoteDuelUI();
  });
}

function joinRemoteDuelRoom() {
  const nameIn = document.getElementById('p2pMyName');
  const codeIn = document.getElementById('p2pJoinCode');
  if (nameIn && nameIn.value.trim()) p2pDuel.myName = nameIn.value.trim();
  const code = (codeIn ? codeIn.value : '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 4) {
    p2pDuel.statusMsg = '⚠️ Saisis un code à 4 caractères (ex : A7B2).';
    renderRemoteDuelUI();
    return;
  }
  p2pDuel.status = 'waiting';
  p2pDuel.statusMsg = `⏳ Connexion au salon ${code}...`;
  renderRemoteDuelUI();

  ensurePeerJsLoaded((ok) => {
    if (!ok) {
      p2pDuel.status = 'lobby';
      p2pDuel.statusMsg = '⚠️ Connexion Internet requise pour rejoindre un duel à distance.';
      renderRemoteDuelUI();
      return;
    }
    cleanupRemoteDuel();
    p2pDuel.role = 'guest';
    p2pDuel.roomCode = code;
    p2pDuel.status = 'waiting';
    const peer = new window.Peer();
    p2pDuel.peer = peer;
    peer.on('open', () => {
      const conn = peer.connect(`ph4e-${code}`, { reliable: true });
      p2pDuel.conn = conn;
      bindRemoteConn(conn);
    });
    peer.on('error', () => {
      p2pDuel.status = 'lobby';
      p2pDuel.statusMsg = `⚠️ Impossible de trouver le salon ${code}. Vérifie le code !`;
      renderRemoteDuelUI();
    });
  });
}

function bindRemoteConn(conn) {
  conn.on('open', () => {
    p2pDuel.status = 'connected';
    conn.send({ type: 'hello', name: p2pDuel.myName });
    renderRemoteDuelUI();
  });
  conn.on('data', (msg) => {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'hello') {
      p2pDuel.oppName = msg.name || 'Adversaire';
      renderRemoteDuelUI();
    } else if (msg.type === 'start') {
      p2pDuel.questions = msg.questions || [];
      p2pDuel.qIdx = 0;
      p2pDuel.myScore = 0;
      p2pDuel.oppScore = 0;
      p2pDuel.myLocked = false;
      p2pDuel.oppLocked = false;
      p2pDuel.myChoice = null;
      p2pDuel.roundResolved = false; p2pDuel.qStartTime = performance.now();
      p2pDuel.roundMsg = 'Le plus rapide qui répond juste marque +1 pt !';
      p2pDuel.status = 'playing';
      renderRemoteDuelUI();
    } else if (msg.type === 'ans') {
      handleRemoteOpponentAnswer(msg.correct, msg.pts, msg.sec);
    } else if (msg.type === 'next') {
      advanceRemoteQuestionLocal();
    }
  });
  conn.on('close', () => {
    p2pDuel.status = 'lobby';
    p2pDuel.statusMsg = 'ℹ️ Ton adversaire a quitté la partie.';
    renderRemoteDuelUI();
  });
}

function startRemoteDuelAsHost() {
  if (p2pDuel.role !== 'host' || !p2pDuel.conn) return;
  const qs = Array.from({ length: p2pDuel.totalQ }, () => genDuelQuestion(p2pDuel.theme));
  p2pDuel.questions = qs;
  p2pDuel.qIdx = 0;
  p2pDuel.myScore = 0;
  p2pDuel.oppScore = 0;
  p2pDuel.myLocked = false;
  p2pDuel.oppLocked = false;
  p2pDuel.myChoice = null;
  p2pDuel.roundResolved = false; p2pDuel.qStartTime = performance.now();
  p2pDuel.roundMsg = 'Le plus rapide qui répond juste marque +1 pt !';
  p2pDuel.status = 'playing';
  p2pDuel.conn.send({ type: 'start', questions: qs });
  renderRemoteDuelUI();
}

function answerRemoteDuel(optIdx) {
  if (p2pDuel.status !== 'playing' || p2pDuel.myLocked || p2pDuel.roundResolved) return;
  const elapsedMs = Math.max(100, performance.now() - (p2pDuel.qStartTime || performance.now()));
  const q = p2pDuel.questions[p2pDuel.qIdx];
  const isRight = optIdx === q.correctIdx;
  const { pts, bonus, sec } = computeDuelSpeedPoints(elapsedMs);
  p2pDuel.myLocked = true;
  p2pDuel.myChoice = optIdx;
  if (p2pDuel.conn) p2pDuel.conn.send({ type: 'ans', correct: isRight, pts, sec });

  if (isRight) {
    p2pDuel.myScore += pts;
    p2pDuel.roundResolved = true;
    p2pDuel.roundMsg = `✅ +${pts} pts pour toi (${sec} s${bonus > 0 ? ` • +${bonus} ⚡` : ''}) !`;
    playPickerTone(820, 0.14, 0.55);
    renderRemoteDuelUI();
    if (p2pDuel.role === 'host') setTimeout(hostPushNextRemote, 1300);
  } else {
    playPickerTone(220, 0.12, 0.45);
    if (p2pDuel.oppLocked) {
      p2pDuel.roundResolved = true;
      p2pDuel.roundMsg = `❌ Personne ne marque sur cette manche !`;
      if (p2pDuel.role === 'host') setTimeout(hostPushNextRemote, 1300);
    } else {
      p2pDuel.roundMsg = `❌ Raté ! En attente de ${p2pDuel.oppName}...`;
    }
    renderRemoteDuelUI();
  }
}

function handleRemoteOpponentAnswer(isRight, pts = 100, sec = '') {
  if (p2pDuel.status !== 'playing' || p2pDuel.roundResolved) return;
  p2pDuel.oppLocked = true;
  if (isRight) {
    p2pDuel.oppScore += (Number(pts) || 100);
    p2pDuel.roundResolved = true;
    p2pDuel.roundMsg = `⚡ +${Number(pts) || 100} pts pour ${p2pDuel.oppName}${sec ? ` (${sec} s)` : ''} !`;
    playPickerTone(520, 0.12, 0.45);
    renderRemoteDuelUI();
    if (p2pDuel.role === 'host') setTimeout(hostPushNextRemote, 1200);
  } else {
    if (p2pDuel.myLocked) {
      p2pDuel.roundResolved = true;
      p2pDuel.roundMsg = `❌ Personne ne marque sur cette manche !`;
      if (p2pDuel.role === 'host') setTimeout(hostPushNextRemote, 1300);
    } else {
      p2pDuel.roundMsg = `🔥 ${p2pDuel.oppName} s'est trompé(e) : à toi de prendre le point !`;
    }
    renderRemoteDuelUI();
  }
}

function hostPushNextRemote() {
  if (p2pDuel.conn) p2pDuel.conn.send({ type: 'next' });
  advanceRemoteQuestionLocal();
}

function advanceRemoteQuestionLocal() {
  if (p2pDuel.qIdx < p2pDuel.questions.length - 1) {
    p2pDuel.qIdx++;
    p2pDuel.myLocked = false;
    p2pDuel.oppLocked = false;
    p2pDuel.myChoice = null;
    p2pDuel.roundResolved = false; p2pDuel.qStartTime = performance.now();
    p2pDuel.roundMsg = 'Le plus rapide qui répond juste marque +1 pt !';
    renderRemoteDuelUI();
  } else {
    p2pDuel.status = 'finished';
    playPickerWinner();
    renderRemoteDuelUI();
  }
}

function renderRemoteDuelUI() {
  const container = document.getElementById('duelContainer');
  if (!container) return;

  if (p2pDuel.status === 'lobby' || p2pDuel.status === 'waiting') {
    container.innerHTML = `
      <div class="duel-setup-wrap" style="max-width:760px;">
        <div>
          <h2 style="margin:0 0 4px 0; font-size:1.35rem; color:var(--text-main);">🌐 Duel à distance Pair-à-Pair (sans compte, sans serveur)</h2>
          <div style="font-size:0.88rem; color:var(--text-secondary); display:flex; align-items:center; flex-wrap:wrap; gap:8px;">
            <span>Un élève crée un salon (code à 4 caractères), l'autre le rejoint depuis sa tablette ou son PC. 100 % RGPD-friendly (WebRTC / PeerJS).</span>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.78rem;" onclick="openRgpdModal()">🔒 Infos RGPD &amp; WebRTC</button>
          </div>
        </div>

        <div class="hub-row">
          <label style="font-size:0.86rem; font-weight:800;">Ton prénom :</label>
          <input type="text" id="p2pMyName" class="hub-input" style="flex:1; max-width:240px; font-weight:800;" value="${p2pDuel.myName.replace(/"/g, '&quot;')}">
        </div>

        ${p2pDuel.status === 'waiting' && p2pDuel.role === 'host' ? `
          <div style="background:#eef2ff; border:2px solid #6366f1; border-radius:14px; padding:18px; text-align:center;">
            <div style="font-size:0.8rem; font-weight:800; color:#4338ca; text-transform:uppercase;">Code du salon à communiquer</div>
            <div style="font-family:monospace; font-size:2.6rem; font-weight:900; letter-spacing:6px; color:#0f172a; margin:6px 0;">${p2pDuel.roomCode}</div>
            <div style="font-size:0.86rem; font-weight:700; color:#334155;">${p2pDuel.statusMsg}</div>
            <button type="button" class="btn btn-secondary" style="margin-top:10px;" onclick="cleanupRemoteDuel(); renderRemoteDuelUI();">Annuler</button>
          </div>
        ` : `
          <div class="duel-players-setup">
            <div class="duel-player-card duel-p1-card">
              <div style="font-size:0.82rem; font-weight:900; text-transform:uppercase; color:#1d4ed8;">1. Créer une partie</div>
              <div style="font-size:0.84rem; color:#334155;">Génère un code à 4 caractères et choisis le thème du duel.</div>
              <button type="button" class="btn btn-primary" style="padding:11px;" onclick="createRemoteDuelRoom()">✨ Créer un salon</button>
            </div>
            <div class="duel-vs-badge">OU</div>
            <div class="duel-player-card duel-p2-card">
              <div style="font-size:0.82rem; font-weight:900; text-transform:uppercase; color:#be185d;">2. Rejoindre une partie</div>
              <div style="display:flex; gap:6px;">
                <input type="text" id="p2pJoinCode" maxlength="4" class="hub-input" style="flex:1; background:#fff; font-family:monospace; font-size:1.1rem; font-weight:900; text-transform:uppercase; text-align:center; letter-spacing:3px;" placeholder="A7B2">
                <button type="button" class="btn btn-duel" onclick="joinRemoteDuelRoom()">Rejoindre →</button>
              </div>
            </div>
          </div>
        `}

        ${p2pDuel.statusMsg && !(p2pDuel.status === 'waiting' && p2pDuel.role === 'host') ? `<div style="font-size:0.88rem; font-weight:800; color:#b45309; background:#fffbeb; border:1px solid #fcd34d; padding:10px 14px; border-radius:10px;">${p2pDuel.statusMsg}</div>` : ''}
      </div>`;
    return;
  }

  if (p2pDuel.status === 'connected') {
    container.innerHTML = `
      <div class="duel-setup-wrap" style="max-width:720px; text-align:center;">
        <div style="font-size:2.4rem;">🤝</div>
        <h2 style="margin:0; font-size:1.4rem;">Connecté ! <strong>${p2pDuel.myName}</strong> vs <strong>${p2pDuel.oppName}</strong></h2>
        ${p2pDuel.role === 'host' ? `
          <div class="flash-setup-grid" style="text-align:left;">
            <div class="flash-option-group">
              <span class="flash-option-label">Thème</span>
              <select class="hub-select" style="font-weight:800; background:#fff;" onchange="p2pDuel.theme=this.value">
                ${DUEL_THEMES.map(t => `<option value="${t.id}" ${p2pDuel.theme === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
              </select>
            </div>
            <div class="flash-option-group">
              <span class="flash-option-label">Questions</span>
              <div class="flash-pill-row">
                ${[5, 7, 10].map(n => `<button type="button" class="flash-pill ${p2pDuel.totalQ === n ? 'selected' : ''}" onclick="p2pDuel.totalQ=${n}; renderRemoteDuelUI();">${n} Q</button>`).join('')}
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-duel" style="padding:13px 26px; font-size:1.05rem;" onclick="startRemoteDuelAsHost()">⚔️ Lancer la partie !</button>
        ` : `<div style="font-size:0.95rem; font-weight:700; color:var(--indigo-700);">⏳ En attente que ${p2pDuel.oppName} lance la partie...</div>`}
      </div>`;
    return;
  }

  if (p2pDuel.status === 'playing') {
    const q = p2pDuel.questions[p2pDuel.qIdx];
    container.innerHTML = `
      <div class="duel-arena" style="max-width:760px;">
        <div class="duel-hud">
          <span class="flash-qnum-pill">Q ${p2pDuel.qIdx + 1} / ${p2pDuel.questions.length}</span>
          <div style="display:flex; gap:12px; font-weight:900; font-size:1.05rem;">
            <span style="color:#1d4ed8;">🔵 ${p2pDuel.myName} : ${p2pDuel.myScore}</span>
            <span>vs</span>
            <span style="color:#be185d;">🟣 ${p2pDuel.oppName} : ${p2pDuel.oppScore}</span>
          </div>
        </div>
        <div class="duel-pane p1 ${p2pDuel.myLocked && !p2pDuel.roundResolved ? 'locked' : ''}">
          <div class="duel-status-banner">${p2pDuel.roundMsg}</div>
          <div class="duel-q-box">
            <div style="font-size:0.74rem; font-weight:800; text-transform:uppercase; color:var(--indigo-700); margin-bottom:6px;">${q.cat}</div>
            <div>${q.q}</div>
          </div>
          <div class="duel-opts-grid">
            ${q.options.map((opt, idx) => {
              let cls = 'duel-opt';
              if (p2pDuel.roundResolved && idx === q.correctIdx) cls += ' is-correct';
              else if (p2pDuel.myChoice === idx && idx !== q.correctIdx) cls += ' is-wrong';
              return `<button type="button" class="${cls}" ${(p2pDuel.myLocked || p2pDuel.roundResolved) ? 'disabled' : ''} onclick="answerRemoteDuel(${idx})">${opt}</button>`;
            }).join('')}
          </div>
        </div>
      </div>`;
    return;
  }

  // finished
  const won = p2pDuel.myScore > p2pDuel.oppScore;
  const tie = p2pDuel.myScore === p2pDuel.oppScore;
  container.innerHTML = `
    <div class="duel-podium-card">
      <div style="font-size:3rem;">${won ? '🏆' : (tie ? '🤝' : '👏')}</div>
      <h2 style="margin:0;">${won ? `Victoire de ${p2pDuel.myName} !` : (tie ? 'Égalité parfaite !' : `Victoire de ${p2pDuel.oppName} !`)}</h2>
      <div class="duel-final-scores">
        <div class="duel-final-box" style="background:#eff6ff; border-color:#3b82f6;">
          <strong>🔵 ${p2pDuel.myName}</strong>
          <span style="font-size:2.2rem; font-weight:900;">${p2pDuel.myScore} pts</span>
        </div>
        <div class="duel-final-box" style="background:#fdf2f8; border-color:#db2777;">
          <strong>🟣 ${p2pDuel.oppName}</strong>
          <span style="font-size:2.2rem; font-weight:900;">${p2pDuel.oppScore} pts</span>
        </div>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
        ${p2pDuel.role === 'host' ? `<button type="button" class="btn btn-duel" onclick="startRemoteDuelAsHost()">🔄 Revanche</button>` : ''}
        <button type="button" class="btn btn-secondary" onclick="cleanupRemoteDuel(); renderRemoteDuelUI();">Quitter le salon</button>
      </div>
    </div>`;
}


/* ==================== COIN JEUX TBI : MORPION MATHS & MEMORY ÉQUIVALENCES ==================== */
let gamesActiveTab = 'morpion';

const tttState = {
  theme: 'mix',
  gridMode: '3x3',       // '3x3' | '4x4_3' | '4x4_4'
  teamCount: 2,          // 2 (X/O) | 3 (X/O/▲)
  vsCpu: false,          // Mode coopératif Classe entière vs Ordinateur !
  cpuThinking: false,
  difficulty: 0,         // 0 (Mixte) | 1 (⭐) | 2 (⭐⭐) | 3 (⭐⭐⭐)
  answerMode: '4',       // '4' | '6' | 'oral'
  timerSec: 0,           // 0 (illimité) | 15 | 20 | 30
  allowSteal: false,     // ⚡ Vol de case adversaire sur défi
  enableMystery: true,   // 🎁 Cases mystères cachées (tour gratuit / bouclier / bonus +1 pt)
  board: Array(9).fill(null), // null | 'X' | 'O' | 'T'
  shields: {},           // { cellIdx: true }
  mysteryMap: {},        // { cellIdx: 'extra_turn' | 'shield' | 'double_pts' }
  revealedMystery: {},   // { cellIdx: 'extra_turn' | 'shield' | 'double_pts' }
  bonusPts: { X: 0, O: 0, T: 0 },
  turn: 'X',             // 'X' | 'O' | 'T'
  p1Ilot: 0,
  p2Ilot: 1,
  p3Ilot: 2,
  drawnPlayers: { X: '', O: '', T: '' },
  selectedCell: null,
  isStealAttempt: false,
  currentQ: null,
  oralRevealed: false,
  remSec: 0,
  timerHandle: null,
  lastFeedback: null,    // { kind: 'err' | 'bonus', html: '' }
  statusMsg: '🔵 Tour de Équipe X : clique sur une case libre !',
  winner: null,          // null | 'X' | 'O' | 'T' | 'draw'
  winLine: [],
  awarded: false
};

const memState = {
  theme: 'mix',
  mode: 'duo', // 'solo' | 'duo'
  pairCount: 6, // 6 (12 cartes) | 8 (16 cartes)
  cards: [], // { id, pairId, label, matched }
  flipped: [], // indices
  lock: false,
  turn: 1, // 1 | 2
  p1Score: 0,
  p2Score: 0,
  moves: 0,
  p1Ilot: 0,
  p2Ilot: 1,
  statusMsg: '',
  awarded: false
};

function openGamesModal(tab = 'morpion') {
  gamesActiveTab = tab;
  const pill = document.getElementById('gamesClassPill');
  if (pill) pill.textContent = `👥 ${getActiveClass().name} ▾`;
  document.getElementById('gamesOverlay').classList.add('open');
  if (memState.cards.length === 0) initMemoryGame();
  switchGamesTab(tab);
}

function closeGamesModal() {
  stopMorpionTimer();
  stopPyramidDiscussionTimer();
  stopRelayTimer();
  if (typeof stopPadlockTimer === 'function') stopPadlockTimer();
  if (typeof stopCebTimer === 'function') stopCebTimer();
  const gc = document.getElementById('gamesContainer');
  if (gc) gc.classList.remove('is-relay-fs');
  document.getElementById('gamesOverlay').classList.remove('open');
}

function switchGamesTab(tab) {
  gamesActiveTab = tab;
  if (tab !== 'morpion') stopMorpionTimer();
  if (tab !== 'pyramid') stopPyramidDiscussionTimer();
  if (tab !== 'relay') stopRelayTimer();
  const gcEl = document.getElementById('gamesContainer');
  if (gcEl) gcEl.classList.toggle('is-relay-fs', tab === 'relay');
  if (tab !== 'padlock' && typeof stopPadlockTimer === 'function') stopPadlockTimer();
  if (tab !== 'ceb' && typeof stopCebTimer === 'function') stopCebTimer();
  if (tab !== 'taboo' && typeof stopTabooTimer === 'function') stopTabooTimer();
  const map = [
    ['btnGameTabMorpion', 'morpion'],
    ['btnGameTabConnect4', 'connect4'],
    ['btnGameTabBingo', 'bingo'],
    ['btnGameTabPadlock', 'padlock'],
    ['btnGameTabMemory', 'memory'],
    ['btnGameTabRally', 'rally'],
    ['btnGameTabPyramid', 'pyramid'],
    ['btnGameTabRelay', 'relay'],
    ['btnGameTabCeb', 'ceb'],
    ['btnGameTabTourney', 'tournament'],
    ['btnGameTabBattleship', 'battleship'],
    ['btnGameTabCalcPyr', 'calcpyr'],
    ['btnGameTabMagicSudo', 'magicsudo'],
    ['btnGameTabTaboo', 'taboo'],
    ['btnGameTabPixelArt', 'pixelart'],
    ['btnGameTabMaze', 'maze'],
    ['btnGameTabWordSearch', 'wordsearch'],
    ['btnGameTabTarsia', 'tarsia']
  ];
  const tbiGameCatMap = {
    morpion: 'strategy', connect4: 'strategy', battleship: 'strategy', memory: 'strategy', bingo: 'strategy',
    rally: 'speed', pyramid: 'speed', relay: 'speed', tournament: 'speed', taboo: 'speed',
    pixelart: 'puzzle', maze: 'puzzle', calcpyr: 'puzzle', wordsearch: 'puzzle', tarsia: 'puzzle', magicsudo: 'puzzle', ceb: 'puzzle', padlock: 'puzzle',
    defis_hub: 'chapitres'
  };
  const activeCat = tbiGameCatMap[tab] || 'strategy';
  const stripEl = document.querySelector('#gamesOverlay .tbi-game-tabs-strip');
  if (stripEl) stripEl.style.display = (tab === 'defis_hub') ? 'none' : 'inline-flex';
  window._tbiGameActiveCat = activeCat;
  document.querySelectorAll('#tbiGameCatBar .tbi-game-cat-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.gcat === activeCat);
  });
  map.forEach(([id, key]) => {
    const b = document.getElementById(id);
    if (b) {
      b.style.display = (tbiGameCatMap[key] === activeCat) ? '' : 'none';
      b.style.background = tab === key ? '#ffffff' : 'transparent';
      b.style.color = tab === key ? '#0f172a' : '#e2e8f0';
    }
  });
  if (tab === 'morpion') renderMorpionUI();
  else if (tab === 'connect4' && typeof renderConnect4UI === 'function') renderConnect4UI();
  else if (tab === 'bingo' && typeof renderBingoUI === 'function') renderBingoUI();
  else if (tab === 'padlock' && typeof renderPadlockTbiUI === 'function') {
    if (!padlockState.clues.length) initPadlockTbi();
    else renderPadlockTbiUI();
  }
  else if (tab === 'memory') renderMemoryUI();
  else if (tab === 'pyramid') {
    if (!pyrState.currentQ && !pyrState.finished) startPyramidGame();
    else renderPyramidUI();
  } else if (tab === 'relay') {
    if (!relayState.teams.length) initRelayGame();
    else renderRelayUI();
  } else if (tab === 'ceb' && typeof renderCebUI === 'function') {
    if (!cebState.plates.length) initCebGame();
    else renderCebUI();
  } else if (tab === 'tournament' && typeof renderTournamentUI === 'function') {
    if (!tourneyState.matches.length) initTournament(tourneyState.size);
    else renderTournamentUI();
  } else if (tab === 'battleship' && typeof renderBattleshipUI === 'function') {
    if (!bnState.ships.length) resetBattleshipGame();
    else renderBattleshipUI();
  } else if (tab === 'calcpyr' && typeof renderCalcPyrTbiUI === 'function') {
    if (!calcPyrTbi.data) initCalcPyrTbi();
    else renderCalcPyrTbiUI();
  } else if (tab === 'magicsudo' && typeof renderMagicSudoTbiUI === 'function') {
    if (!magicSudoState.data) initMagicSudo(false);
    else renderMagicSudoTbiUI();
  } else if (tab === 'taboo' && typeof renderTabooTbiUI === 'function') {
    if (!tabooState.deck.length) initTabooTbi();
    else renderTabooTbiUI();
  } else if (tab === 'pixelart' && typeof renderTbiPixelArtUI === 'function') {
    renderTbiPixelArtUI();
  } else if (tab === 'maze' && typeof renderTbiMazeUI === 'function') {
    renderTbiMazeUI();
  } else if (tab === 'wordsearch' && typeof renderTbiWordSearchUI === 'function') {
    renderTbiWordSearchUI();
  } else if (tab === 'tarsia' && typeof renderTbiTarsiaUI === 'function') {
    renderTbiTarsiaUI();
  } else if (tab === 'defis_hub') {
    renderTbiDefisHubUI();
  } else {
    renderRallyUI();
  }
}

/* ---------- JEU 1 : MORPION MATHÉMATIQUE ENRICHI (v124) ---------- */
const TTT_TEAM_META = {
  X: { sym: 'X', icon: '🔵', label: 'Équipe X', color: '#1d4ed8', bg: '#eff6ff', border: '#2563eb' },
  O: { sym: 'O', icon: '🟣', label: 'Équipe O', color: '#be185d', bg: '#fdf2f8', border: '#db2777' },
  T: { sym: '▲', icon: '🟢', label: 'Équipe ▲', color: '#047857', bg: '#ecfdf5', border: '#059669' }
};

function getMorpionGridConfig() {
  if (tttState.gridMode === '4x4_4') return { size: 4, total: 16, winLen: 4 };
  if (tttState.gridMode === '4x4_3') return { size: 4, total: 16, winLen: 3 };
  return { size: 3, total: 9, winLen: 3 };
}

function getMorpionActiveTeams() {
  return tttState.teamCount === 3 ? ['X', 'O', 'T'] : ['X', 'O'];
}

function getMorpionTeamDisplay(key) {
  const m = TTT_TEAM_META[key] || TTT_TEAM_META.X;
  const stu = tttState.drawnPlayers && tttState.drawnPlayers[key] ? ` — ${tttState.drawnPlayers[key]}` : '';
  return `${m.icon} ${m.label}${stu}`;
}

function stopMorpionTimer() {
  if (tttState.timerHandle) {
    clearInterval(tttState.timerHandle);
    tttState.timerHandle = null;
  }
  tttState.remSec = 0;
}

function seedMorpionMysteryCells(totalCells) {
  tttState.mysteryMap = {};
  tttState.revealedMystery = {};
  tttState.shields = {};
  if (!tttState.enableMystery) return;
  const count = totalCells >= 16 ? 2 : 1;
  const types = shuffle(['extra_turn', 'shield', 'double_pts']);
  const indices = shuffle(Array.from({ length: totalCells }, (_, i) => i)).slice(0, count);
  indices.forEach((cellIdx, k) => {
    tttState.mysteryMap[cellIdx] = types[k % types.length];
  });
}

function resetMorpionGame() {
  stopMorpionTimer();
  const cfg = getMorpionGridConfig();
  tttState.board = Array(cfg.total).fill(null);
  tttState.turn = 'X';
  tttState.selectedCell = null;
  tttState.isStealAttempt = false;
  tttState.currentQ = null;
  tttState.oralRevealed = false;
  tttState.winner = null;
  tttState.winLine = [];
  tttState.awarded = false;
  tttState.lastFeedback = null;
  tttState.bonusPts = { X: 0, O: 0, T: 0 };
  seedMorpionMysteryCells(cfg.total);
  tttState.statusMsg = `${getMorpionTeamDisplay('X')} : clique sur une case libre !`;
  renderMorpionUI();
}

function setMorpionTeamCount(n) {
  if (n === 'cpu') {
    tttState.vsCpu = true;
    tttState.teamCount = 2;
  } else {
    tttState.vsCpu = false;
    tttState.teamCount = Number(n) === 3 ? 3 : 2;
    if (tttState.teamCount === 3 && tttState.gridMode === '3x3') {
      tttState.gridMode = '4x4_3';
    }
  }
  resetMorpionGame();
}

function runTbiMorpionCpuTurn() {
  if (!tttState.vsCpu || tttState.winner || tttState.turn !== 'O') return;
  tttState.cpuThinking = true;
  tttState.statusMsg = "🤖 L'Ordinateur réfléchit à son coup et calcule...";
  renderMorpionUI();
  setTimeout(() => {
    tttState.cpuThinking = false;
    if (!tttState.vsCpu || tttState.winner || tttState.turn !== 'O') return;
    const empties = [];
    tttState.board.forEach((v, i) => { if (!v) empties.push(i); });
    if (!empties.length) return;
    const lines = getMorpionWinLines(tttState.gridMode);
    let pickIdx = null;
    for (const line of lines) {
      const vals = line.map(i => tttState.board[i]);
      if (vals.filter(v => v === 'O').length === line.length - 1 && vals.includes(null)) {
        pickIdx = line[vals.indexOf(null)]; break;
      }
    }
    if (pickIdx === null) {
      for (const line of lines) {
        const vals = line.map(i => tttState.board[i]);
        if (vals.filter(v => v === 'X').length === line.length - 1 && vals.includes(null)) {
          pickIdx = line[vals.indexOf(null)]; break;
        }
      }
    }
    if (pickIdx === null) {
      const centers = tttState.gridMode === '3x3' ? [4] : [5, 6, 9, 10];
      const availCenter = centers.filter(i => !tttState.board[i]);
      pickIdx = availCenter.length ? pick(availCenter) : pick(empties);
    }
    if (Math.random() < 0.80) {
      tttState.board[pickIdx] = 'O';
      const w = checkMorpionWinner();
      if (w) {
        tttState.winner = w;
        tttState.statusMsg = w === 'draw' ? '🤝 Match nul contre l’Ordinateur !' : '🤖 L’Ordinateur remporte cette manche ! Revanche !';
        if (typeof playPickerTone === 'function') playPickerTone(260, 0.2, 0.5);
      } else {
        tttState.turn = 'X';
        tttState.lastFeedback = { kind: 'bonus', html: `🤖 L'Ordinateur réussit son calcul et prend la <strong>case #${pickIdx + 1}</strong> ! À la classe (❌) !` };
        tttState.statusMsg = '❌ À la classe de jouer : clique sur une case !';
        if (typeof playPickerTone === 'function') playPickerTone(540, 0.09, 0.45);
      }
    } else {
      tttState.turn = 'X';
      tttState.lastFeedback = { kind: 'bonus', html: `🤖 L'Ordinateur s'est trompé sur son calcul (case #${pickIdx + 1} non prise) ! À la classe d'en profiter !` };
      tttState.statusMsg = '❌ L’Ordinateur a raté ! À la classe de jouer !';
      if (typeof playPickerTone === 'function') playPickerTone(780, 0.1, 0.45);
    }
    renderMorpionUI();
  }, 950);
}

function drawMorpionPlayers() {
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : null;
  const present = cls && Array.isArray(cls.students)
    ? cls.students.filter(s => !(cls.absent || []).includes(s))
    : [];
  if (!present.length) {
    tttState.drawnPlayers = { X: '', O: '', T: '' };
    tttState.lastFeedback = { kind: 'bonus', html: `ℹ️ Ajoute des élèves dans ta classe (depuis l'Accueil) pour utiliser le tirage au sort.` };
    renderMorpionUI();
    return;
  }
  const pool = shuffle([...present]);
  const teams = getMorpionActiveTeams();
  tttState.drawnPlayers = { X: '', O: '', T: '' };
  teams.forEach((tk, i) => {
    tttState.drawnPlayers[tk] = pool[i % pool.length];
  });
  if (typeof playPickerTone === 'function') playPickerTone(660, 0.09, 0.45);
  if (!tttState.winner && !tttState.currentQ) {
    tttState.statusMsg = `${getMorpionTeamDisplay(tttState.turn)} : clique sur une case !`;
  }
  renderMorpionUI();
}

function expandOptionsToSix(q) {
  if (!q || !Array.isArray(q.options) || q.options.length >= 6) return q;
  const correctStr = String(q.options[q.correctIdx] || '');
  const plain = correctStr.replace(/<[^>]+>/g, '').trim();

  const m = plain.match(/^(x\s*=\s*)?([−-]?\d+(?:,\d+)?)(.*)$/);
  if (!m || /<sup|<math|frac/i.test(correctStr)) return q;
  const prefix = m[1] || '';
  const numVal = parseFloat(m[2].replace('−', '-').replace(',', '.'));
  const suffix = m[3] || '';
  if (isNaN(numVal)) return q;
  const isInt = Math.abs(numVal - Math.round(numVal)) < 1e-6;
  const fmtN = (v) => {
    const rounded = isInt ? Math.round(v) : Math.round(v * 100) / 100;
    const absStr = String(Math.abs(rounded)).replace('.', ',');
    return rounded < 0 ? `−${absStr}` : absStr;
  };
  const step = isInt ? (Math.abs(numVal) >= 25 ? 5 : 1) : 0.5;
  const extras = [
    numVal + step, numVal - step, numVal + step * 2, numVal - step * 2,
    numVal + step * 3, -numVal, numVal + 10, Math.max(0, numVal - 3)
  ].map(v => `${prefix ? `${xVar()} = ` : ''}${fmtN(v)}${suffix}`);

  const pool = [...q.options];
  for (const cand of extras) {
    if (!pool.includes(cand)) pool.push(cand);
    if (pool.length === 6) break;
  }
  const shuffled = shuffle(pool);
  return { ...q, options: shuffled, correctIdx: shuffled.indexOf(correctStr) };
}

function flashItemToMorpionQ(item, catFallback, choiceCount) {
  const ansStr = String(item.answer || '').trim();
  const plain = ansStr.replace(/<[^>]+>/g, '').trim();
  const baseQ = {
    cat: item.category || catFallback || 'Maths 4e',
    q: item.question || '',
    explain: item.detail || '',
    rawAnswer: ansStr
  };

  const m = plain.match(/^(x\s*=\s*)?([−-]?\d+(?:,\d+)?)(.*)$/);
  const hasHtmlAns = /<(?:math|div|table|span class="frac")/i.test(ansStr) || plain.length > 22;
  if (choiceCount === 'oral' || !m || hasHtmlAns) {
    return { ...baseQ, oralOnly: true, options: [], correctIdx: 0 };
  }

  const prefix = m[1] || '';
  const numVal = parseFloat(m[2].replace('−', '-').replace(',', '.'));
  const suffix = m[3] || '';
  if (isNaN(numVal)) return { ...baseQ, oralOnly: true, options: [], correctIdx: 0 };

  const isInt = Math.abs(numVal - Math.round(numVal)) < 1e-6;
  const fmtN = (v) => {
    const rounded = isInt ? Math.round(v) : Math.round(v * 100) / 100;
    const absStr = String(Math.abs(rounded)).replace('.', ',');
    return rounded < 0 ? `−${absStr}` : absStr;
  };
  const step = isInt ? (Math.abs(numVal) >= 30 ? 5 : (Math.abs(numVal) >= 12 ? 2 : 1)) : 0.5;
  const targetN = Number(choiceCount) === 6 ? 6 : 4;
  const cands = [
    numVal + step, numVal - step, numVal + step * 2,
    -numVal, numVal - step * 2, numVal + step * 3, numVal * 2
  ].filter(v => !(numVal >= 0 && v < 0 && suffix.includes('cm')))
   .map(v => `${prefix ? `${xVar()} = ` : ''}${fmtN(v)}${suffix}`);

  const cleanCorrect = `${prefix ? `${xVar()} = ` : ''}${fmtN(numVal)}${suffix}`;
  const { options, correctIdx } = makeUniqueChoices(cleanCorrect, cands, targetN);
  return { ...baseQ, options, correctIdx };
}

function genMorpionQuestion(theme, answerMode, isSteal) {
  const isFreeReq = (answerMode === 'free');
  const effectiveCount = answerMode === 'oral' ? 'oral' : (isFreeReq ? 4 : (isSteal && answerMode === '4' ? 6 : Number(answerMode) || 4));

  if (theme === 'active_chapter') {
    const ch = (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getChapterById === 'function')
      ? getChapterById(activeChapterId)
      : (Array.isArray(CHAPTERS) && CHAPTERS.length ? CHAPTERS[0] : null);
    if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
      const genFn = pick(ch.flashGenerators);
      const item = genFn();
      const fq = flashItemToMorpionQ(item, ch.title, effectiveCount);
      if (isFreeReq && fq) {
        const exp = fq.rawAnswer || (fq.options && fq.options[fq.correctIdx]) || '';
        const canFree = typeof isFreeAnswerEligible === 'function' && isFreeAnswerEligible(exp);
        if (canFree) return { ...fq, oralOnly: false, freeMode: true, rawAnswer: exp };
        return { ...fq, freeMode: false, freeAutoFallback: !fq.oralOnly };
      }
      return fq;
    }
  }

  if (/^p[1-5]$/.test(theme) && typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) {
    const pNum = Number(theme.slice(1));
    const pool = AUTOMATISMES_BANK.filter(it => Number(it.period) === pNum);
    if (pool.length) {
      const autoItem = pick(pool);
      const q = autoItem.gen();
      const aq = flashItemToMorpionQ({ category: `Automatismes P${pNum} (#${autoItem.n})`, question: q.question, answer: q.answer, detail: q.detail }, `Période ${pNum}`, effectiveCount);
      if (isFreeReq && aq) {
        const exp = aq.rawAnswer || (aq.options && aq.options[aq.correctIdx]) || '';
        const canFree = typeof isFreeAnswerEligible === 'function' && isFreeAnswerEligible(exp);
        if (canFree) return { ...aq, oralOnly: false, freeMode: true, rawAnswer: exp };
        return { ...aq, freeMode: false, freeAutoFallback: !aq.oralOnly };
      }
      return aq;
    }
  }

  const stealTheme = (isSteal && theme === 'mix')
    ? pick(['relatifs', 'equations', 'pythagore', 'thales', 'cosinus', 'vitesses', 'puissances', 'litteral', 'fonctions', 'scratch'])
    : theme;
  const effectiveDiff = isSteal ? 3 : (Number(tttState.difficulty) || 0);
  let q = genDuelQuestion(stealTheme, effectiveDiff);
  if (effectiveCount === 6) q = expandOptionsToSix(q);
  if (effectiveCount === 'oral') {
    q = { ...q, oralOnly: true, rawAnswer: q.options[q.correctIdx] };
  } else if (isFreeReq) {
    const expected = q.options[q.correctIdx];
    const canFree = typeof isFreeAnswerEligible === 'function' && isFreeAnswerEligible(expected);
    q = { ...q, freeMode: canFree, freeAutoFallback: !canFree, rawAnswer: expected };
  }
  return q;
}

function startMorpionCellTimer() {
  stopMorpionTimer();
  const limit = Number(tttState.timerSec) || 0;
  if (limit <= 0) return;
  tttState.remSec = limit;
  tttState.timerHandle = setInterval(() => {
    tttState.remSec--;
    const el = document.getElementById('tttTimerPill');
    if (el) {
      el.textContent = `⏱️ ${tttState.remSec} s`;
      el.classList.toggle('urgent', tttState.remSec <= 5);
    }
    if (tttState.remSec <= 0) {
      stopMorpionTimer();
      if (typeof playBeep === 'function') playBeep(false);
      resolveMorpionTurn(false, true);
    }
  }, 1000);
}

function selectMorpionCell(idx) {
  if (tttState.winner || tttState.currentQ || tttState.cpuThinking) return;
  const owner = tttState.board[idx];
  const isSteal = owner !== null && owner !== tttState.turn;
  if (owner === tttState.turn) return;
  if (isSteal && (!tttState.allowSteal || tttState.shields[idx])) return;

  tttState.selectedCell = idx;
  tttState.isStealAttempt = isSteal;
  tttState.oralRevealed = false;
  tttState.lastFeedback = null;
  tttState.currentQ = genMorpionQuestion(tttState.theme, tttState.answerMode, isSteal);
  tttState.statusMsg = isSteal
    ? `⚡ TENTATIVE DE VOL ! ${getMorpionTeamDisplay(tttState.turn)} tente de voler la case ${idx + 1} !`
    : `${getMorpionTeamDisplay(tttState.turn)} : réponds juste pour prendre la case ${idx + 1} !`;
  if (typeof playPickerTone === 'function') playPickerTone(isSteal ? 660 : 540, 0.08, 0.45);
  startMorpionCellTimer();
  renderMorpionUI();
}

function checkMorpionWinner(board, size, winLen) {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const sym = board[r * size + c];
      if (!sym) continue;
      for (const [dr, dc] of dirs) {
        const line = [r * size + c];
        let ok = true;
        for (let k = 1; k < winLen; k++) {
          const nr = r + dr * k, nc = c + dc * k;
          if (nr < 0 || nr >= size || nc < 0 || nc >= size || board[nr * size + nc] !== sym) {
            ok = false; break;
          }
          line.push(nr * size + nc);
        }
        if (ok) return { winner: sym, line };
      }
    }
  }
  if (board.every(cell => cell !== null)) return { winner: 'draw', line: [] };
  return null;
}

function nextMorpionTeam(cur) {
  const order = getMorpionActiveTeams();
  const i = order.indexOf(cur);
  return order[(i + 1) % order.length];
}

function revealMorpionOralAnswer() {
  stopMorpionTimer();
  tttState.oralRevealed = true;
  renderMorpionUI();
}

function answerMorpion(optIdx) {
  if (!tttState.currentQ || tttState.winner) return;
  const isRight = optIdx === tttState.currentQ.correctIdx;
  resolveMorpionTurn(isRight, false, null);
}

function answerMorpionFree() {
  if (!tttState.currentQ || tttState.winner) return;
  const inp = document.getElementById('tttFreeAnsInput');
  if (!inp || !inp.value.trim()) return;
  const q = tttState.currentQ;
  const expected = q.rawAnswer || (q.options && q.options[q.correctIdx]) || '';
  const res = typeof checkFreeMathAnswer === 'function'
    ? checkFreeMathAnswer(inp.value, expected)
    : { ok: false, missingNote: null };
  resolveMorpionTurn(res.ok, false, res.missingNote);
}

function resolveMorpionTurn(isRight, timedOut = false, missingNote = null) {
  if (!tttState.currentQ || tttState.winner) return;
  stopMorpionTimer();
  const q = tttState.currentQ;
  const goodAns = q.oralOnly ? (q.rawAnswer || '') : (q.options[q.correctIdx] || '');
  const cell = tttState.selectedCell;
  const curTurn = tttState.turn;
  const wasSteal = tttState.isStealAttempt;
  const cfg = getMorpionGridConfig();

  tttState.currentQ = null;
  tttState.selectedCell = null;
  tttState.isStealAttempt = false;
  tttState.oralRevealed = false;

  if (isRight) {
    tttState.board[cell] = curTurn;
    let extraTurn = false;

    const myst = tttState.mysteryMap[cell];
    if (myst) {
      delete tttState.mysteryMap[cell];
      tttState.revealedMystery[cell] = myst;
      if (myst === 'extra_turn') {
        extraTurn = true;
        tttState.lastFeedback = { kind: 'bonus', html: `🎁 <strong>CASE MYSTÈRE ! ⚡ +1 Tour gratuit !</strong> ${getMorpionTeamDisplay(curTurn)} rejoue immédiatement !` };
      } else if (myst === 'shield') {
        tttState.shields[cell] = true;
        tttState.lastFeedback = { kind: 'bonus', html: `🎁 <strong>CASE MYSTÈRE ! 🛡️ Bouclier activé</strong> sur la case ${cell + 1} (impossible à voler !).` };
      } else if (myst === 'double_pts') {
        tttState.bonusPts[curTurn] = (Number(tttState.bonusPts[curTurn]) || 0) + 1;
        tttState.lastFeedback = { kind: 'bonus', html: `🎁 <strong>CASE MYSTÈRE ! ⭐ +1 point bonus</strong> ajouté pour ${getMorpionTeamDisplay(curTurn)} !` };
      }
    } else if (wasSteal) {
      tttState.lastFeedback = { kind: 'bonus', html: `⚡ <strong>VOL RÉUSSI !</strong> ${getMorpionTeamDisplay(curTurn)} s'empare de la case ${cell + 1} !` };
    } else if (missingNote) {
      tttState.lastFeedback = { kind: 'bonus', html: `✅ <strong>Case ${cell + 1} validée !</strong><div class="unit-reminder-pill">${escapeHtml(missingNote)}</div>` };
    } else {
      tttState.lastFeedback = null;
    }
    if (missingNote && tttState.lastFeedback && !tttState.lastFeedback.html.includes('unit-reminder-pill')) {
      tttState.lastFeedback.html += `<div class="unit-reminder-pill">${escapeHtml(missingNote)}</div>`;
    }

    const res = checkMorpionWinner(tttState.board, cfg.size, cfg.winLen);
    if (res) {
      tttState.winner = res.winner;
      tttState.winLine = res.line;
      const winIlot = res.winner === 'X' ? tttState.p1Ilot : (res.winner === 'O' ? tttState.p2Ilot : tttState.p3Ilot);
      tttState.statusMsg = res.winner === 'draw'
        ? '🤝 Match nul ! Grille complète.'
        : `🏆 Victoire de ${getMorpionTeamDisplay(res.winner)} (Îlot ${winIlot + 1}) !`;
      if (typeof playPickerWinner === 'function') playPickerWinner();
    } else {
      if (!extraTurn) tttState.turn = nextMorpionTeam(curTurn);
      tttState.statusMsg = extraTurn
        ? `⚡ Tour bonus ! ${getMorpionTeamDisplay(tttState.turn)} rejoue !`
        : `✅ Case ${cell + 1} prise ! Au tour de ${getMorpionTeamDisplay(tttState.turn)}.`;
      if (typeof playPickerTone === 'function') playPickerTone(extraTurn ? 880 : 780, 0.12, 0.5);
    }
  } else {
    tttState.turn = nextMorpionTeam(curTurn);
    tttState.lastFeedback = {
      kind: 'err',
      html: `<strong>${timedOut ? '⏰ Temps écoulé !' : '❌ Raté !'}</strong> La bonne réponse était : <strong>${goodAns}</strong>${q.explain ? `<div style="font-size:0.82rem; font-weight:600; margin-top:3px; color:#7f1d1d;">💡 ${q.explain}</div>` : ''}`
    };
    tttState.statusMsg = `${wasSteal ? '🛡️ Vol manqué !' : 'Case restée libre.'} Au tour de ${getMorpionTeamDisplay(tttState.turn)}.`;
    if (typeof playPickerTone === 'function') playPickerTone(220, 0.14, 0.45);
  }
  renderMorpionUI();
  if (tttState.vsCpu && !tttState.winner && tttState.turn === 'O') runTbiMorpionCpuTurn();
}

function awardMorpionToScoreboard() {
  if (tttState.awarded || !tttState.winner) return;
  const scores = ensureClassScores();
  const maxI = Math.max(tttState.p1Ilot, tttState.p2Ilot, tttState.teamCount === 3 ? tttState.p3Ilot : 0);
  while (scores.length <= maxI) scores.push(0);
  if (tttState.winner === 'draw') {
    addScoreToTeam(tttState.p1Ilot, 1 + (tttState.bonusPts.X || 0));
    addScoreToTeam(tttState.p2Ilot, 1 + (tttState.bonusPts.O || 0));
    if (tttState.teamCount === 3) addScoreToTeam(tttState.p3Ilot, 1 + (tttState.bonusPts.T || 0));
  } else {
    const winIlot = tttState.winner === 'X' ? tttState.p1Ilot : (tttState.winner === 'O' ? tttState.p2Ilot : tttState.p3Ilot);
    addScoreToTeam(winIlot, 2 + (tttState.bonusPts[tttState.winner] || 0));
  }
  tttState.awarded = true;
  toggleScoreboard(true);
  renderMorpionUI();
}

function renderMorpionUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  const cfg = getMorpionGridConfig();
  if (tttState.board.length !== cfg.total) {
    tttState.board = Array(cfg.total).fill(null);
    seedMorpionMysteryCells(cfg.total);
  }

  const ilotOpts = (sel) => Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');
  const activeChObj = (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getChapterById === 'function') ? getChapterById(activeChapterId) : null;
  const activeChLabel = activeChObj ? `📌 Chapitre actif : ${activeChObj.title}` : '📌 Chapitre actif (Ch. 1 par défaut)';
  const periodThemes = [
    ['p1', '📅 Automatismes Période 1 (Août–Oct)'],
    ['p2', '📅 Automatismes Période 2 (Oct–Déc)'],
    ['p3', '📅 Automatismes Période 3 (Jan–Mars)'],
    ['p4', '📅 Automatismes Période 4 (Mars–Mai)'],
    ['p5', '📅 Automatismes Période 5 (Mai–Juil)']
  ];

  const feedbackHtml = tttState.lastFeedback
    ? `<div class="ttt-feedback-box ${tttState.lastFeedback.kind}">${tttState.lastFeedback.html}</div>`
    : '';

  const curMeta = TTT_TEAM_META[tttState.turn] || TTT_TEAM_META.X;
  const q = tttState.currentQ;
  let qPanelHtml = '';

  if (tttState.winner) {
    const winBonus = tttState.winner !== 'draw' ? (tttState.bonusPts[tttState.winner] || 0) : 0;
    const winIlot = tttState.winner === 'X' ? tttState.p1Ilot : (tttState.winner === 'O' ? tttState.p2Ilot : tttState.p3Ilot);
    qPanelHtml = `
      <div style="text-align:center; display:flex; flex-direction:column; align-items:center; gap:14px;">
        <div style="font-size:3rem;">${tttState.winner === 'draw' ? '🤝' : '🏆'}</div>
        <div style="font-size:1.3rem; font-weight:900; color:var(--text-main);">${tttState.statusMsg}</div>
        ${feedbackHtml}
        <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
          <button type="button" class="btn ${tttState.awarded ? 'btn-success' : 'btn-flash'}" ${tttState.awarded ? 'disabled' : ''} onclick="awardMorpionToScoreboard()">
            ${tttState.awarded ? '✓ Points ajoutés !' : (tttState.winner === 'draw' ? '🏆 +1 pt aux îlots' : `🏆 +${2 + winBonus} pts à Îlot ${winIlot + 1}`)}
          </button>
          <button type="button" class="btn btn-primary" onclick="resetMorpionGame()">🔄 Nouvelle partie</button>
        </div>
      </div>`;
  } else if (q) {
    const isOral = !!q.oralOnly;
    const optsClass = (!isOral && q.options.length > 4) ? 'duel-opts-grid opts-6' : 'duel-opts-grid';
    qPanelHtml = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <span class="flash-qnum-pill" style="${tttState.isStealAttempt ? 'background:#ffedd5; color:#9a3412; border-color:#fb923c;' : ''}">
          ${tttState.isStealAttempt ? '⚡ VOL Case ' : 'Case '}${tttState.selectedCell + 1} • ${getMorpionTeamDisplay(tttState.turn)}
        </span>
        <div style="display:flex; align-items:center; gap:6px;">
          ${tttState.timerSec > 0 ? `<span class="ttt-timer-pill ${tttState.remSec <= 5 ? 'urgent' : ''}" id="tttTimerPill">⏱️ ${tttState.remSec} s</span>` : ''}
          <span class="flash-cat-pill">${q.cat}</span>
        </div>
      </div>
      <div class="duel-q-box" style="min-height:105px;"><div>${q.q}</div></div>
      ${isOral ? `
        ${!tttState.oralRevealed ? `
          <div style="display:flex; flex-direction:column; align-items:center; gap:10px;">
            <div style="font-size:0.84rem; font-weight:700; color:var(--text-secondary);">📝 Mode Oral / Ardoise : les élèves répondent sur ardoise avant de révéler.</div>
            <button type="button" class="btn btn-primary" style="padding:12px 24px; font-size:1rem;" onclick="revealMorpionOralAnswer()">👁️ Voir la réponse</button>
          </div>
        ` : `
          <div style="background:#f0fdf4; border:2px solid #22c55e; border-radius:12px; padding:12px 16px; text-align:center;">
            <div style="font-size:0.75rem; font-weight:800; text-transform:uppercase; color:#15803d;">Réponse attendue</div>
            <div style="font-size:1.4rem; font-weight:900; color:#14532d; margin-top:2px;">${q.rawAnswer}</div>
            ${q.explain ? `<div style="font-size:0.85rem; color:#166534; margin-top:4px;">💡 ${q.explain}</div>` : ''}
          </div>
          <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-success" style="padding:11px 22px; font-size:0.98rem;" onclick="resolveMorpionTurn(true, false)">✅ Réponse juste (Prendre la case)</button>
            <button type="button" class="btn btn-danger" style="padding:11px 22px; font-size:0.98rem;" onclick="resolveMorpionTurn(false, false)">❌ Faux (Passer le tour)</button>
          </div>
        `}
      ` : (q.freeMode && typeof renderFreeAnswerBoxHtml === 'function' ? renderFreeAnswerBoxHtml({
        inputId: 'tttFreeAnsInput',
        submitJs: 'answerMorpionFree()',
        placeholder: 'Saisis ta réponse exacte…'
      }) : `
        ${q.freeAutoFallback ? `<div style="text-align:center;"><span class="free-auto-qcm-badge">🎯 QCM auto (question verbale)</span></div>` : ''}
        <div class="${optsClass}">
          ${q.options.map((opt, idx) => `<button type="button" class="duel-opt" onclick="answerMorpion(${idx})">${opt}</button>`).join('')}
        </div>
      `)}`;
  } else {
    qPanelHtml = `
      <div style="text-align:center; padding:14px 10px; display:flex; flex-direction:column; gap:10px; color:var(--text-secondary);">
        <div style="font-size:2.3rem;">${curMeta.icon}</div>
        <div style="font-size:1.12rem; font-weight:900; color:var(--text-main);">${tttState.statusMsg}</div>
        ${feedbackHtml}
        <div style="font-size:0.85rem;">
          Clique sur une case libre${tttState.allowSteal ? ' <strong>ou sur une case adverse pour tenter un vol ⚡</strong>' : ''} (aligner <strong>${cfg.winLen}</strong> pour gagner).
        </div>
      </div>`;
  }

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <strong style="font-size:0.84rem;">Thème :</strong>
          <select class="hub-select" style="max-width:265px;" onchange="tttState.theme=this.value; resetMorpionGame();">
            <optgroup label="🎯 Spécial séance & périodes">
              <option value="active_chapter" ${tttState.theme === 'active_chapter' ? 'selected' : ''}>${escapeHtml(activeChLabel)}</option>
              ${periodThemes.map(([v, l]) => `<option value="${v}" ${tttState.theme === v ? 'selected' : ''}>${l}</option>`).join('')}
            </optgroup>
            <optgroup label="📚 Tous les thèmes 4e (24 choix)">
              ${DUEL_THEMES.map(t => `<option value="${t.id}" ${tttState.theme === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
            </optgroup>
          </select>

          <span class="ttt-player-chip" style="background:#eff6ff; color:#1d4ed8; border:1px solid #93c5fd;">
            🔵 X${tttState.drawnPlayers.X ? ` (${escapeHtml(tttState.drawnPlayers.X)})` : ''} :
            <select class="hub-select" style="padding:2px 5px; font-size:0.76rem;" onchange="tttState.p1Ilot=Number(this.value)">${ilotOpts(tttState.p1Ilot)}</select>
          </span>
          <span class="ttt-player-chip" style="background:#fdf2f8; color:#be185d; border:1px solid #f9a8d4;">
            🟣 O${tttState.drawnPlayers.O ? ` (${escapeHtml(tttState.drawnPlayers.O)})` : ''} :
            <select class="hub-select" style="padding:2px 5px; font-size:0.76rem;" onchange="tttState.p2Ilot=Number(this.value)">${ilotOpts(tttState.p2Ilot)}</select>
          </span>
          ${tttState.teamCount === 3 ? `
            <span class="ttt-player-chip" style="background:#ecfdf5; color:#047857; border:1px solid #6ee7b7;">
              🟢 ▲${tttState.drawnPlayers.T ? ` (${escapeHtml(tttState.drawnPlayers.T)})` : ''} :
              <select class="hub-select" style="padding:2px 5px; font-size:0.76rem;" onchange="tttState.p3Ilot=Number(this.value)">${ilotOpts(tttState.p3Ilot)}</select>
            </span>` : ''}
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="drawMorpionPlayers()" title="Tirer au hasard un élève présent par équipe">🎲 Tirer élèves</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="resetMorpionGame()">↺ Recommencer</button>
        </div>
      </div>

      <div class="ttt-options-bar">
        <label style="display:inline-flex; align-items:center; gap:5px;">
          <span>Grille :</span>
          <select class="hub-select" style="padding:3px 7px; font-size:0.79rem;" onchange="tttState.gridMode=this.value; resetMorpionGame();">
            <option value="3x3" ${tttState.gridMode === '3x3' ? 'selected' : ''}>3×3 (Aligner 3)</option>
            <option value="4x4_3" ${tttState.gridMode === '4x4_3' ? 'selected' : ''}>4×4 (Aligner 3)</option>
            <option value="4x4_4" ${tttState.gridMode === '4x4_4' ? 'selected' : ''}>4×4 (Aligner 4)</option>
          </select>
        </label>
        <label style="display:inline-flex; align-items:center; gap:5px;">
          <span>Équipes :</span>
          <select class="hub-select" style="padding:3px 7px; font-size:0.79rem;" onchange="setMorpionTeamCount(this.value)">
            <option value="2" ${!tttState.vsCpu && tttState.teamCount === 2 ? 'selected' : ''}>2 équipes (X / O)</option>
            <option value="3" ${!tttState.vsCpu && tttState.teamCount === 3 ? 'selected' : ''}>3 équipes (X / O / ▲)</option>
            <option value="cpu" ${tttState.vsCpu ? 'selected' : ''}>🤖 Classe vs Ordinateur</option>
          </select>
        </label>
        <label style="display:inline-flex; align-items:center; gap:5px;">
          <span>Niveau :</span>
          <select class="hub-select" style="padding:3px 7px; font-size:0.79rem;" onchange="tttState.difficulty=Number(this.value);">
            <option value="0" ${tttState.difficulty === 0 ? 'selected' : ''}>🔀 Mixte</option>
            <option value="1" ${tttState.difficulty === 1 ? 'selected' : ''}>⭐ Découverte</option>
            <option value="2" ${tttState.difficulty === 2 ? 'selected' : ''}>⭐⭐ 4e standard</option>
            <option value="3" ${tttState.difficulty === 3 ? 'selected' : ''}>⭐⭐⭐ Défi / Pièges</option>
          </select>
        </label>
        <label style="display:inline-flex; align-items:center; gap:5px;">
          <span>Réponses :</span>
          <select class="hub-select" style="padding:3px 7px; font-size:0.79rem;" onchange="tttState.answerMode=this.value; if(!tttState.currentQ) renderMorpionUI();">
            <option value="4" ${tttState.answerMode === '4' ? 'selected' : ''}>4 choix (QCM)</option>
            <option value="6" ${tttState.answerMode === '6' ? 'selected' : ''}>6 choix (Anti-hasard)</option>
            <option value="free" ${tttState.answerMode === 'free' ? 'selected' : ''}>✍️ Réponse libre</option>
            <option value="oral" ${tttState.answerMode === 'oral' ? 'selected' : ''}>📝 Oral / Ardoise</option>
          </select>
        </label>
        <label style="display:inline-flex; align-items:center; gap:5px;">
          <span>⏱️ Chrono :</span>
          <select class="hub-select" style="padding:3px 7px; font-size:0.79rem;" onchange="tttState.timerSec=Number(this.value);">
            <option value="0" ${tttState.timerSec === 0 ? 'selected' : ''}>Illimité</option>
            <option value="15" ${tttState.timerSec === 15 ? 'selected' : ''}>15 s</option>
            <option value="20" ${tttState.timerSec === 20 ? 'selected' : ''}>20 s</option>
            <option value="30" ${tttState.timerSec === 30 ? 'selected' : ''}>30 s</option>
          </select>
        </label>
        <label class="ttt-check-pill" title="Permet de tenter de voler une case adverse (hors bouclier) sur une question défi">
          <input type="checkbox" ${tttState.allowSteal ? 'checked' : ''} onchange="tttState.allowSteal=this.checked; renderMorpionUI();">
          <span>⚡ Vol de case</span>
        </label>
        <label class="ttt-check-pill" title="Cache des cases mystères (+1 tour, bouclier 🛡️ ou +1 pt bonus)">
          <input type="checkbox" ${tttState.enableMystery ? 'checked' : ''} onchange="tttState.enableMystery=this.checked; resetMorpionGame();">
          <span>🎁 Cases Mystère</span>
        </label>
      </div>

      <div class="ttt-layout">
        <div class="ttt-grid ${cfg.size === 4 ? 'grid-4x4' : ''}">
          ${tttState.board.map((val, idx) => {
            const sym = val ? (TTT_TEAM_META[val] ? TTT_TEAM_META[val].sym : val) : '';
            const canStealThis = !tttState.winner && !tttState.currentQ && tttState.allowSteal && val !== null && val !== tttState.turn && !tttState.shields[idx];
            const isDisabled = tttState.winner || tttState.currentQ || (val !== null && !canStealThis);
            let cls = 'ttt-cell';
            if (val === 'X') cls += ' is-x';
            else if (val === 'O') cls += ' is-o';
            else if (val === 'T') cls += ' is-t';
            if (tttState.selectedCell === idx) cls += ' is-selected';
            if (tttState.winLine.includes(idx)) cls += ' is-win';
            if (canStealThis) cls += ' is-stealable';
            const badge = tttState.shields[idx] ? '🛡️' : (tttState.revealedMystery[idx] === 'double_pts' ? '⭐' : '');
            return `<button type="button" class="${cls}" ${isDisabled ? 'disabled' : ''} onclick="selectMorpionCell(${idx})">${badge ? `<span class="ttt-cell-badge">${badge}</span>` : ''}${sym ? sym : `<span style="font-size:1.05rem; opacity:0.45;">${idx + 1}</span>`}${canStealThis ? '<span class="ttt-cell-steal-tag">⚡ Voler</span>' : ''}</button>`;
          }).join('')}
        </div>
        <div class="ttt-q-panel">${qPanelHtml}</div>
      </div>
    </div>`;
}

/* ---------- JEU 2 : MEMORY D'ÉQUIVALENCES ---------- */
const MEMORY_PAIRS_BANK = {
  fractions: [
    ['1/2', '0,5'], ['1/4', '0,25'], ['3/4', '0,75'], ['1/5', '0,2'],
    ['2/5', '0,4'], ['3/5', '0,6'], ['4/5', '0,8'], ['1/10', '0,1'],
    ['3/2', '1,5'], ['5/4', '1,25'], ['1/8', '0,125'], ['7/10', '0,7'],
    ['9/4', '2,25'], ['12/18', '2/3']
  ],
  puissances: [
    ['10²', '100'], ['10³', '1 000'], ['10⁴', '10 000'], ['10⁻¹', '0,1'],
    ['10⁻²', '0,01'], ['10⁻³', '0,001'], ['10⁰', '1'], ['2³', '8'],
    ['2⁴', '16'], ['3³', '27'], ['10⁶', 'Méga (M)'], ['10⁹', 'Giga (G)'],
    ['10⁻⁶', 'micro (µ)'], ['10⁻⁹', 'nano (n)']
  ],
  litteral: [
    ['3(x + 2)', '3x + 6'], ['2(x − 5)', '2x − 10'], ['4(x + 3)', '4x + 12'],
    ['5(2x + 1)', '10x + 5'], ['x(x + 3)', 'x² + 3x'], ['3x + 5x', '8x'],
    ['7x − 2x', '5x'], ['−2(x − 4)', '−2x + 8'], ['6x + 6', '6(x + 1)'],
    ['4x × 2x', '8x²'], ['−3(x + 4)', '−3x − 12'], ['5x − 5', '5(x − 1)'],
    ['2n', 'Nombre pair'], ['2n + 1', 'Nombre impair']
  ],
  carres: [
    ['√4', '2'], ['√9', '3'], ['√16', '4'], ['√25', '5'],
    ['√36', '6'], ['√49', '7'], ['√64', '8'], ['√81', '9'],
    ['√100', '10'], ['√121', '11'], ['√144', '12'], ['√169', '13']
  ],
  geometrie: [
    ['Triangle rectangle', 'Pythagore / Cosinus'],
    ['Droites parallèles', 'Théorème de Thalès'],
    ['2 milieux de côtés', 'Parallèle & Moitié'],
    ['Inscrit dans 1/2-cercle', 'Angle droit (90°)'],
    ['cos(60°)', '0,5'],
    ['Volume pyramide', '(Aire × h) ÷ 3'],
    ['3 côtés égaux', 'Cas CCC'],
    ['Agrandissement ×k', 'Volume × k³'],
    ['2 côtés + angle compris', 'Cas CAC'],
    ['1 côté + 2 angles', 'Cas ACA'],
    ['Angles aigus tr. rect.', 'Somme = 90°'],
    ['Rayon cercle circonscrit', 'Hypoténuse ÷ 2']
  ],
  pourcentages: [
    ['+10 %', '× 1,1'], ['+20 %', '× 1,2'], ['+25 %', '× 1,25'], ['+50 %', '× 1,5'],
    ['+5 %', '× 1,05'], ['+100 %', '× 2'], ['−10 %', '× 0,9'], ['−20 %', '× 0,8'],
    ['−25 %', '× 0,75'], ['−50 %', '× 0,5'], ['−15 %', '× 0,85'], ['−5 %', '× 0,95']
  ],
  relatifs: [
    ['(−5)²', '25'], ['−5²', '−25'], ['4 − (−6)', '10'], ['−7 − 5', '−12'],
    ['−8 + 3', '−5'], ['(−3) × (−4)', '12'], ['−6 × 3', '−18'], ['−24 ÷ (−6)', '4'],
    ['35 ÷ (−7)', '−5'], ['(−2)³', '−8'], ['−10 + 17', '7'], ['−3 − (−9)', '6']
  ],
  equations: [
    ['3x = 21', 'x = 7'], ['5x = −30', 'x = −6'], ['x + 9 = 14', 'x = 5'], ['x − 4 = 11', 'x = 15'],
    ['2x + 3 = 11', 'x = 4'], ['3x − 1 = 8', 'x = 3'], ['4x + 5 = 13', 'x = 2'], ['5x − 2 = 3x + 8', 'x = 5'],
    ['4x = 2x + 18', 'x = 9'], ['2x + 7 = 1', 'x = −3'], ['6x = 48', 'x = 8'], ['7x − 6 = 1', 'x = 1']
  ],
  conversions: [
    ['1 h 30 min', '1,5 h'], ['1 h 15 min', '1,25 h'], ['45 min', '0,75 h'], ['2 h 30 min', '2,5 h'],
    ['10 m/s', '36 km/h'], ['20 m/s', '72 km/h'], ['25 m/s', '90 km/h'], ['30 m/s', '108 km/h'],
    ['1 m³', '1 000 L'], ['1 dm³', '1 L'], ['500 cm³', '0,5 L'], ['2,5 m³', '2 500 L']
  ]
};

function initMemoryGame() {
  let pool = [];
  if (memState.theme === 'mix') {
    pool = Object.values(MEMORY_PAIRS_BANK).flat();
  } else {
    pool = [...(MEMORY_PAIRS_BANK[memState.theme] || MEMORY_PAIRS_BANK.fractions)];
  }
  const chosen = [];
  const usedLabels = new Set();
  for (const pair of shuffle(pool)) {
    if (!usedLabels.has(pair[0]) && !usedLabels.has(pair[1])) {
      chosen.push(pair);
      usedLabels.add(pair[0]);
      usedLabels.add(pair[1]);
    }
    if (chosen.length >= memState.pairCount) break;
  }
  const deck = [];
  chosen.forEach(([a, b], idx) => {
    deck.push({ id: idx * 2, pairId: idx, label: a, matched: false });
    deck.push({ id: idx * 2 + 1, pairId: idx, label: b, matched: false });
  });
  memState.cards = shuffle(deck);
  memState.flipped = [];
  memState.lock = false;
  memState.turn = 1;
  memState.p1Score = 0;
  memState.p2Score = 0;
  memState.moves = 0;
  memState.awarded = false;
  memState.statusMsg = memState.mode === 'duo'
    ? '🔵 Tour de Joueur 1 : retourne 2 cartes équivalentes !'
    : 'Retourne 2 cartes équivalentes pour former toutes les paires !';
  if (gamesActiveTab === 'memory') renderMemoryUI();
}

function flipMemoryCard(idx) {
  if (memState.lock) return;
  const card = memState.cards[idx];
  if (!card || card.matched || memState.flipped.includes(idx)) return;
  memState.flipped.push(idx);
  playPickerTone(500 + memState.flipped.length * 90, 0.07, 0.4);
  renderMemoryUI();

  if (memState.flipped.length === 2) {
    memState.lock = true;
    memState.moves++;
    const [i1, i2] = memState.flipped;
    const c1 = memState.cards[i1], c2 = memState.cards[i2];
    if (c1.pairId === c2.pairId) {
      setTimeout(() => {
        c1.matched = true;
        c2.matched = true;
        if (memState.mode === 'duo') {
          if (memState.turn === 1) memState.p1Score++;
          else memState.p2Score++;
        } else {
          memState.p1Score++;
        }
        memState.flipped = [];
        memState.lock = false;
        const allDone = memState.cards.every(c => c.matched);
        if (allDone) {
          playPickerWinner();
          if (memState.mode === 'duo') {
            memState.statusMsg = memState.p1Score > memState.p2Score
              ? `🏆 Victoire de 🔵 Joueur 1 (${memState.p1Score} à ${memState.p2Score}) !`
              : (memState.p2Score > memState.p1Score
                ? `🏆 Victoire de 🟣 Joueur 2 (${memState.p2Score} à ${memState.p1Score}) !`
                : `🤝 Égalité parfaite (${memState.p1Score} à ${memState.p2Score}) !`);
          } else {
            memState.statusMsg = `🏆 Bravo ! Toutes les paires trouvées en ${memState.moves} coups !`;
          }
        } else {
          playPickerTone(840, 0.12, 0.5);
          memState.statusMsg = memState.mode === 'duo'
            ? `✅ Paire trouvée ! ${memState.turn === 1 ? '🔵 Joueur 1' : '🟣 Joueur 2'} rejoue !`
            : `✅ Paire trouvée (${c1.label} = ${c2.label}) !`;
        }
        renderMemoryUI();
      }, 450);
    } else {
      setTimeout(() => {
        memState.flipped = [];
        memState.lock = false;
        if (memState.mode === 'duo') {
          memState.turn = memState.turn === 1 ? 2 : 1;
          memState.statusMsg = `❌ Pas équivalentes ! Au tour de ${memState.turn === 1 ? '🔵 Joueur 1' : '🟣 Joueur 2'}.`;
        } else {
          memState.statusMsg = '❌ Pas équivalentes, essaie encore !';
        }
        renderMemoryUI();
      }, 950);
    }
  }
}

function awardMemoryToScoreboard() {
  if (memState.awarded) return;
  const scores = ensureClassScores();
  const maxI = Math.max(memState.p1Ilot, memState.p2Ilot);
  while (scores.length <= maxI) scores.push(0);
  if (memState.mode === 'solo' || memState.p1Score > memState.p2Score) addScoreToTeam(memState.p1Ilot, 2);
  else if (memState.p2Score > memState.p1Score) addScoreToTeam(memState.p2Ilot, 2);
  else { addScoreToTeam(memState.p1Ilot, 1); addScoreToTeam(memState.p2Ilot, 1); }
  memState.awarded = true;
  toggleScoreboard(true);
  renderMemoryUI();
}

function renderMemoryUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  const allDone = memState.cards.length > 0 && memState.cards.every(c => c.matched);
  const ilotOpts = (sel) => Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');
  const wrongPair = memState.flipped.length === 2 && memState.cards[memState.flipped[0]].pairId !== memState.cards[memState.flipped[1]].pairId;

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <select class="hub-select" onchange="memState.theme=this.value; initMemoryGame();">
            <option value="mix" ${memState.theme === 'mix' ? 'selected' : ''}>🔀 Mix 4e</option>
            <option value="fractions" ${memState.theme === 'fractions' ? 'selected' : ''}>½ Fractions ↔ Décimaux</option>
            <option value="puissances" ${memState.theme === 'puissances' ? 'selected' : ''}>10ⁿ Puissances</option>
            <option value="litteral" ${memState.theme === 'litteral' ? 'selected' : ''}>x Développements</option>
            <option value="carres" ${memState.theme === 'carres' ? 'selected' : ''}>√ Carrés ↔ Racines</option>
            <option value="geometrie" ${memState.theme === 'geometrie' ? 'selected' : ''}>📐 Géométrie ↔ Théorèmes</option>
            <option value="pourcentages" ${memState.theme === 'pourcentages' ? 'selected' : ''}>🏷️ Pourcentages ↔ Coeff. mult.</option>
            <option value="relatifs" ${memState.theme === 'relatifs' ? 'selected' : ''}>± Relatifs &amp; Pièges</option>
            <option value="equations" ${memState.theme === 'equations' ? 'selected' : ''}>⚖️ Équations ↔ Solutions</option>
            <option value="conversions" ${memState.theme === 'conversions' ? 'selected' : ''}>⏱️ Durées, Vitesses &amp; Volumes</option>
          </select>
          <select class="hub-select" onchange="memState.mode=this.value; initMemoryGame();">
            <option value="duo" ${memState.mode === 'duo' ? 'selected' : ''}>👥 Duo (2 Îlots)</option>
            <option value="solo" ${memState.mode === 'solo' ? 'selected' : ''}>🎯 Solo / Classe</option>
          </select>
          <select class="hub-select" onchange="memState.pairCount=Number(this.value); initMemoryGame();">
            <option value="6" ${memState.pairCount === 6 ? 'selected' : ''}>12 cartes (6 paires)</option>
            <option value="8" ${memState.pairCount === 8 ? 'selected' : ''}>16 cartes (8 paires)</option>
          </select>
          ${memState.mode === 'duo' ? `
            <span style="font-size:0.82rem; font-weight:800; color:#1d4ed8;">🔵 J1 (${memState.p1Score}) :</span>
            <select class="hub-select" onchange="memState.p1Ilot=Number(this.value)">${ilotOpts(memState.p1Ilot)}</select>
            <span style="font-size:0.82rem; font-weight:800; color:#be185d;">🟣 J2 (${memState.p2Score}) :</span>
            <select class="hub-select" onchange="memState.p2Ilot=Number(this.value)">${ilotOpts(memState.p2Ilot)}</select>
          ` : `<span class="flash-cat-pill">Coups : ${memState.moves} • Paires : ${memState.p1Score}/${memState.pairCount}</span>`}
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" onclick="printMemoryCardsSheet()" title="Imprimer cette grille en cartes Memory à découper pour vos ateliers en îlots">🖨️ Cartes Memory (PDF)</button>
          <button type="button" class="btn btn-success" onclick="printDominoLoopSheet()" title="Imprimer une boucle fermée de 12 dominos à découper pour vos ateliers en îlots">🁣 Dominos en boucle (PDF)</button>
          <button type="button" class="btn btn-secondary" onclick="initMemoryGame()">🎲 Nouvelle grille</button>
        </div>
      </div>

      <div class="games-bar" style="justify-content:center; background:${allDone ? '#f0fdf4' : 'var(--bg-card)'}; border-color:${allDone ? '#16a34a' : 'var(--border-color)'};">
        <span style="font-weight:800; font-size:0.96rem; color:var(--text-main);">${memState.statusMsg}</span>
        ${allDone ? `<button type="button" class="btn ${memState.awarded ? 'btn-success' : 'btn-flash'}" ${memState.awarded ? 'disabled' : ''} onclick="awardMemoryToScoreboard()">${memState.awarded ? '✓ Points ajoutés !' : '🏆 Créditer au compteur'}</button>` : ''}
      </div>

      <div class="mem-grid">
        ${memState.cards.map((c, idx) => {
          const isFlipped = memState.flipped.includes(idx);
          const showFace = c.matched || isFlipped;
          let cls = 'mem-card';
          if (c.matched) cls += ' is-matched';
          else if (isFlipped) cls += wrongPair ? ' is-wrong' : ' is-open';
          return `<button type="button" class="${cls}" ${c.matched ? 'disabled' : ''} onclick="flipMemoryCard(${idx})">${showFace ? c.label : '<span style="font-size:1.5rem; opacity:0.65;">?</span>'}</button>`;
        }).join('')}
      </div>
    </div>`;
}



function printMemoryCardsSheet() {
  const themeLblMap = {
    mix: 'Mix Maths 4e', fractions: 'Fractions ↔ Décimaux', puissances: 'Puissances & Préfixes',
    litteral: 'Calcul littéral', carres: 'Carrés ↔ Racines', geometrie: 'Géométrie ↔ Théorèmes',
    pourcentages: 'Pourcentages ↔ Coeff. mult.', relatifs: 'Relatifs & Pièges',
    equations: 'Équations ↔ Solutions', conversions: 'Durées, Vitesses & Volumes'
  };
  const pairsMap = new Map();
  (memState.cards || []).forEach(c => {
    if (!pairsMap.has(c.pairId)) pairsMap.set(c.pairId, []);
    pairsMap.get(c.pairId).push(c.label);
  });
  const pairs = Array.from(pairsMap.values()).filter(p => p.length === 2);
  if (!pairs.length) return;
  const flatCards = shuffle(pairs.flatMap(([a, b], idx) => [
    { side: 'A', txt: a, pair: idx + 1 },
    { side: 'B', txt: b, pair: idx + 1 }
  ]));
  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    h1 { font-size: 13pt; margin: 0 0 4px 0; color: #1e3a8a; }
    .sub { font-size: 8.5pt; color: #475569; margin-bottom: 10px; }
    .cut-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    .cut-card {
      border: 1.8px dashed #475569; border-radius: 10px; height: 92px;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; padding: 8px; font-weight: 800; font-size: 12pt;
      background: #f8fafc; page-break-inside: avoid;
    }
    .cut-card.side-B { background: #eef2ff; border-color: #4f46e5; color: #312e81; }
    .cut-tag { font-size: 6.5pt; color: #64748b; font-weight: 700; margin-top: 6px; text-transform: uppercase; }
    .sol-box { margin-top: 16px; border-top: 1.5px solid #cbd5e1; padding-top: 8px; font-size: 8.5pt; color: #334155; }
  `;
  const body = `
    <h1>🃏 Atelier Îlots — Cartes Memory / Paires à découper (${escapeHtml(themeLblMap[memState.theme] || 'Maths 4e')})</h1>
    <div class="sub">Collège Paul Hermann • Maths 4<sup>e</sup> • Découper le long des pointillés (1 jeu par îlot : associer chaque carte blanche à sa carte bleue équivalente).</div>
    <div class="cut-grid">
      ${flatCards.map(c => `<div class="cut-card side-${c.side}"><div>${c.txt}</div><div class="cut-tag">${c.side === 'A' ? 'Expression' : 'Équivalent'}</div></div>`).join('')}
    </div>
    <div class="sol-box"><strong>🔑 Corrigé enseignant (paires) :</strong> ${pairs.map(([a, b]) => `<strong>${a}</strong> = ${b}`).join(' &nbsp;•&nbsp; ')}</div>`;
  const win = window.open('', '_blank', 'width=900,height=760');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Cartes Memory 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}


function printDominoLoopSheet() {
  const themeLblMap = {
    mix: 'Mix Maths 4e', fractions: 'Fractions ↔ Décimaux', puissances: 'Puissances & Préfixes',
    litteral: 'Calcul littéral', carres: 'Carrés ↔ Racines', geometrie: 'Géométrie ↔ Théorèmes',
    pourcentages: 'Pourcentages ↔ Coeff. mult.', relatifs: 'Relatifs & Pièges',
    equations: 'Équations ↔ Solutions', conversions: 'Durées, Vitesses & Volumes'
  };
  const pool = memState.theme === 'mix'
    ? Object.values(MEMORY_PAIRS_BANK).flat()
    : [...(MEMORY_PAIRS_BANK[memState.theme] || MEMORY_PAIRS_BANK.fractions)];
  const uniquePairs = [];
  const seen = new Set();
  for (const p of shuffle(pool)) {
    if (!seen.has(p[0]) && !seen.has(p[1])) {
      uniquePairs.push(p);
      seen.add(p[0]); seen.add(p[1]);
    }
    if (uniquePairs.length >= 12) break;
  }
  if (uniquePairs.length < 4) return;

  // Construction d'une boucle fermée de N dominos :
  // Domino i porte à GAUCHE la réponse de la paire (i-1), et à DROITE l'énoncé de la paire i !
  const n = uniquePairs.length;
  const dominoes = uniquePairs.map((pair, i) => ({
    idx: i + 1,
    leftAns: uniquePairs[(i - 1 + n) % n][1],
    rightQ: pair[0]
  }));
  const printableDominoes = shuffle([...dominoes]);

  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    h1 { font-size: 13pt; margin: 0 0 4px 0; color: #065f46; }
    .sub { font-size: 8.5pt; color: #475569; margin-bottom: 12px; }
    .dom-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .dom-tile {
      display: grid; grid-template-columns: 1fr 1fr;
      border: 2px dashed #334155; border-radius: 10px; height: 74px;
      overflow: hidden; page-break-inside: avoid; background: #fff;
    }
    .dom-left {
      background: #ecfdf5; color: #065f46; border-right: 2px solid #0f172a;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 6px; font-weight: 900; font-size: 11.5pt; text-align: center;
    }
    .dom-right {
      background: #eef2ff; color: #1e1b4b;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 6px; font-weight: 900; font-size: 11.5pt; text-align: center;
    }
    .dom-cap { font-size: 6.2pt; text-transform: uppercase; opacity: 0.72; margin-top: 3px; font-weight: 800; }
    .sol-box { margin-top: 14px; border-top: 1.5px solid #cbd5e1; padding-top: 8px; font-size: 8pt; color: #334155; line-height: 1.5; }
  `;
  const body = `
    <h1>🁣 Atelier Îlots — Dominos en boucle fermée (${n} dominos • ${escapeHtml(themeLblMap[memState.theme] || 'Maths 4e')})</h1>
    <div class="sub">Collège Paul Hermann • Maths 4<sup>e</sup> • Découper les ${n} dominos. Départ libre : coller chaque case <strong>bleue (Calcul)</strong> face à la case <strong>verte (Réponse)</strong> du domino suivant jusqu'à fermer la boucle !</div>
    <div class="dom-grid">
      ${printableDominoes.map(d => `
        <div class="dom-tile">
          <div class="dom-left"><div>${d.leftAns}</div><div class="dom-cap">Réponse</div></div>
          <div class="dom-right"><div>${d.rightQ}</div><div class="dom-cap">Question suivante</div></div>
        </div>`).join('')}
    </div>
    <div class="sol-box">
      <strong>🔑 Corrigé enseignant (ordre de la boucle) :</strong><br>
      ${uniquePairs.map(([q, a]) => `<strong>${q}</strong> = ${a}`).join(' &nbsp;➔&nbsp; ')} &nbsp;➔&nbsp; <em>(retour au départ)</em>
    </div>`;
  const win = window.open('', '_blank', 'width=900,height=760');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Dominos en boucle 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ---------- JEU 4 : LA PYRAMIDE DES 4e (QUI VEUT GAGNER DES MATHS ? — v122) ---------- */
const PYRAMID_LEVELS = [
  { step: 1,  pts: '100 pts',       name: 'Lagon de Saint-Pierre', safe: false },
  { step: 2,  pts: '250 pts',       name: 'Plage de Terre-Sainte', safe: false },
  { step: 3,  pts: '500 pts',       name: 'Palier Sécurisé #1',    safe: true  },
  { step: 4,  pts: '1 000 pts',     name: 'Route des Tamarins',    safe: false },
  { step: 5,  pts: '2 500 pts',     name: 'Plaine des Cafres',     safe: false },
  { step: 6,  pts: '5 000 pts',     name: 'Cirque de Cilaos',      safe: false },
  { step: 7,  pts: '10 000 pts',    name: 'Palier Sécurisé #2',    safe: true  },
  { step: 8,  pts: '50 000 pts',    name: 'Pas de Bellecombe',     safe: false },
  { step: 9,  pts: '250 000 pts',   name: 'Piton de la Fournaise', safe: false },
  { step: 10, pts: '1 000 000 pts', name: '🏔️ Piton des Neiges',   safe: true  }
];

const pyrState = {
  theme: 'mix',
  answerMode: '4', // '4' | 'free'
  levelIdx: 0, // 0..9
  freeMissingNote: null,
  free5050Active: false,
  currentQ: null,
  eliminated: [],
  joker5050Used: false,
  jokerIlotUsed: false,
  jokerHintUsed: false,
  hintText: '',
  answeredIdx: null,
  answeredRight: null,
  finished: false,
  won: false,
  awarded: false,
  teamIdx: 0,
  ilotTimerSec: 0,
  ilotTimerHandle: null
};

function stopPyramidDiscussionTimer() {
  if (pyrState.ilotTimerHandle) {
    clearInterval(pyrState.ilotTimerHandle);
    pyrState.ilotTimerHandle = null;
  }
  pyrState.ilotTimerSec = 0;
}

function getPyramidThemeHint(cat) {
  const c = String(cat || '').toLowerCase();
  if (c.includes('pythagore') || c.includes('carré')) return '💡 Pense au carré de l’hypoténuse : Hyp² = Côté1² + Côté2² (addition pour l’hypoténuse, soustraction pour un côté droit).';
  if (c.includes('relatif')) return '💡 Soustraire = ajouter l’opposé. En multiplication/division : mêmes signes → (+), signes contraires → (−).';
  if (c.includes('fraction')) return '💡 Addition/soustraction : même dénominateur. Multiplication : num × num et dén × dén. Division : multiplier par l’inverse.';
  if (c.includes('puissance')) return '💡 10ᵐ × 10ⁿ = 10ᵐ⁺ⁿ • 10ᵐ / 10ⁿ = 10ᵐ⁻ⁿ • Attention aux parenthèses dans (−a)² !';
  if (c.includes('équation') || c.includes('littéral')) return '💡 On regroupe uniquement les termes de même famille et on applique l’opération inverse des deux côtés de l’égalité.';
  if (c.includes('thalès')) return '💡 Écris les rapports Petit triangle / Grand triangle à partir du sommet commun, puis produit en croix.';
  if (c.includes('cosinus')) return '💡 CAH : cos(angle) = Côté Adjacent ÷ Hypoténuse (l’hypoténuse est toujours le plus grand côté).';
  if (c.includes('proba')) return '💡 Une probabilité est toujours comprise entre 0 et 1, et P(non A) = 1 − P(A).';
  if (c.includes('stat')) return '💡 Médiane : toujours ranger la série dans l’ordre croissant ! Étendue = Max − Min.';
  if (c.includes('volume')) return '💡 Pyramide et cône : n’oublie jamais de diviser par 3 ! Et 1 dm³ = 1 L, 1 m³ = 1 000 L.';
  return '💡 Vérifie l’ordre de grandeur et élimine d’abord les réponses visiblement impossibles !';
}

function startPyramidGame() {
  stopPyramidDiscussionTimer();
  pyrState.levelIdx = 0;
  pyrState.joker5050Used = false;
  pyrState.jokerIlotUsed = false;
  pyrState.jokerHintUsed = false;
  pyrState.finished = false;
  pyrState.won = false;
  pyrState.awarded = false;
  loadNextPyramidQuestion();
}

function getPyramidDifficulty(levelIdx) {
  if (levelIdx <= 2) return 1;
  if (levelIdx <= 6) return 2;
  return 3;
}

function loadNextPyramidQuestion() {
  stopPyramidDiscussionTimer();
  pyrState.currentQ = genDuelQuestion(pyrState.theme, getPyramidDifficulty(pyrState.levelIdx));
  pyrState.eliminated = [];
  pyrState.hintText = '';
  pyrState.answeredIdx = null;
  pyrState.answeredRight = null;
  pyrState.freeMissingNote = null;
  pyrState.free5050Active = false;
  renderPyramidUI();
}

function usePyramid5050() {
  if (pyrState.joker5050Used || pyrState.answeredIdx !== null || !pyrState.currentQ) return;
  pyrState.joker5050Used = true;
  pyrState.free5050Active = true;
  const wrongs = [0, 1, 2, 3].filter(i => i !== pyrState.currentQ.correctIdx);
  pyrState.eliminated = shuffle(wrongs).slice(0, 2);
  if (typeof playPickerTone === 'function') playPickerTone(580, 0.09, 0.45);
  renderPyramidUI();
}

function usePyramidIlot() {
  if (pyrState.jokerIlotUsed || pyrState.answeredIdx !== null) return;
  pyrState.jokerIlotUsed = true;
  pyrState.ilotTimerSec = 30;
  if (typeof playPickerTone === 'function') playPickerTone(500, 0.1, 0.45);
  pyrState.ilotTimerHandle = setInterval(() => {
    pyrState.ilotTimerSec--;
    const el = document.getElementById('pyrIlotTimerSpan');
    if (el) el.textContent = `${pyrState.ilotTimerSec} s`;
    if (pyrState.ilotTimerSec <= 0) {
      stopPyramidDiscussionTimer();
      if (typeof playBeep === 'function') playBeep(false);
      renderPyramidUI();
    }
  }, 1000);
  renderPyramidUI();
}

function usePyramidHint() {
  if (pyrState.jokerHintUsed || pyrState.answeredIdx !== null || !pyrState.currentQ) return;
  pyrState.jokerHintUsed = true;
  pyrState.hintText = getPyramidThemeHint(pyrState.currentQ.cat);
  renderPyramidUI();
}

function resolvePyramidAnswer(isRight, answeredMarker, missingNote = null) {
  stopPyramidDiscussionTimer();
  pyrState.answeredIdx = answeredMarker;
  pyrState.answeredRight = isRight;
  pyrState.freeMissingNote = missingNote || null;
  if (isRight) {
    if (typeof playPickerWinner === 'function') playPickerWinner(false);
    if (pyrState.levelIdx >= PYRAMID_LEVELS.length - 1) {
      pyrState.finished = true;
      pyrState.won = true;
    }
  } else {
    if (typeof playPickerTone === 'function') playPickerTone(210, 0.25, 0.55);
    pyrState.finished = true;
    pyrState.won = false;
  }
  renderPyramidUI();
}

function answerPyramid(optIdx) {
  if (!pyrState.currentQ || pyrState.answeredIdx !== null || pyrState.eliminated.includes(optIdx)) return;
  resolvePyramidAnswer(optIdx === pyrState.currentQ.correctIdx, optIdx, null);
}

function answerPyramidFree() {
  if (!pyrState.currentQ || pyrState.answeredIdx !== null) return;
  const inp = document.getElementById('pyrFreeAnsInput');
  if (!inp || !inp.value.trim()) return;
  const expected = pyrState.currentQ.options[pyrState.currentQ.correctIdx];
  const res = typeof checkFreeMathAnswer === 'function'
    ? checkFreeMathAnswer(inp.value, expected)
    : { ok: false, missingNote: null };
  resolvePyramidAnswer(res.ok, 'free', res.missingNote);
}

function advancePyramidStep() {
  if (!pyrState.answeredRight || pyrState.finished) return;
  pyrState.levelIdx++;
  loadNextPyramidQuestion();
}

function awardPyramidToScoreboard() {
  if (pyrState.awarded) return;
  const pts = pyrState.won ? 5 : (pyrState.levelIdx >= 7 ? 3 : (pyrState.levelIdx >= 3 ? 2 : 1));
  const scores = ensureClassScores();
  while (scores.length <= pyrState.teamIdx) scores.push(0);
  addScoreToTeam(pyrState.teamIdx, pts);
  pyrState.awarded = true;
  toggleScoreboard(true);
  renderPyramidUI();
}

function renderPyramidUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  const q = pyrState.currentQ;
  const curLvl = PYRAMID_LEVELS[pyrState.levelIdx] || PYRAMID_LEVELS[0];
  const letters = ['A', 'B', 'C', 'D'];
  const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${pyrState.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');
  const safeEarned = pyrState.won ? '1 000 000 pts (Sommet !)' : (pyrState.levelIdx >= 7 ? '10 000 pts (Palier #2)' : (pyrState.levelIdx >= 3 ? '500 pts (Palier #1)' : '0 pt'));

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <strong style="font-size:0.86rem;">Thème :</strong>
          <select class="hub-select" onchange="pyrState.theme=this.value; startPyramidGame();">
            ${DUEL_THEMES.map(t => `<option value="${t.id}" ${pyrState.theme === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
          </select>
          <select class="hub-select" onchange="pyrState.answerMode=this.value; renderPyramidUI();">
            <option value="4" ${pyrState.answerMode !== 'free' ? 'selected' : ''}>🎯 4 choix (QCM)</option>
            <option value="free" ${pyrState.answerMode === 'free' ? 'selected' : ''}>✍️ Réponse libre</option>
          </select>
          <span style="font-size:0.82rem; font-weight:800; color:#4338ca;">Équipe active :</span>
          <select class="hub-select" onchange="pyrState.teamIdx=Number(this.value)">${ilotOpts}</select>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" ${pyrState.joker5050Used || pyrState.answeredIdx !== null ? 'disabled' : ''} onclick="usePyramid5050()" title="Éliminer 2 mauvaises réponses">✂️ 50/50</button>
          <button type="button" class="btn btn-secondary" ${pyrState.jokerIlotUsed || pyrState.answeredIdx !== null ? 'disabled' : ''} onclick="usePyramidIlot()" title="30 secondes de concertation en îlot">👥 Avis de l'îlot</button>
          <button type="button" class="btn btn-secondary" ${pyrState.jokerHintUsed || pyrState.answeredIdx !== null ? 'disabled' : ''} onclick="usePyramidHint()" title="Afficher un coup de pouce méthode">📖 Coup de pouce</button>
          <button type="button" class="btn btn-primary" onclick="startPyramidGame()">↺ Nouvelle ascension</button>
        </div>
      </div>

      <div class="pyr-layout">
        <div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:16px; padding:18px 20px; display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span class="flash-cat-pill">🏔️ Palier ${curLvl.step}/10 — ${curLvl.name} (${curLvl.pts}) • ${getPyramidDifficulty(pyrState.levelIdx) === 1 ? '⭐ Découverte' : (getPyramidDifficulty(pyrState.levelIdx) === 2 ? '⭐⭐ 4e' : '⭐⭐⭐ Défi')}</span>
            ${q ? `<span style="font-size:0.8rem; font-weight:800; color:#64748b;">Thème : ${escapeHtml(q.cat || 'Maths 4e')}</span>` : ''}
          </div>

          ${pyrState.ilotTimerSec > 0 ? `
            <div style="background:#fffbeb; border:2px solid #f59e0b; border-radius:10px; padding:10px 14px; font-weight:900; color:#92400e; text-align:center; font-size:0.95rem;">
              👥 Concertation de l'îlot en cours : <span id="pyrIlotTimerSpan" style="font-family:monospace; font-size:1.15rem;">${pyrState.ilotTimerSec} s</span>
            </div>` : ''}

          ${pyrState.hintText ? `
            <div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:10px; padding:10px 14px; font-size:0.88rem; font-weight:700; color:#312e81;">
              ${pyrState.hintText}
            </div>` : ''}

          ${q ? `
            <div style="background:#f8fafc; border:2px solid #e2e8f0; border-radius:14px; padding:22px 18px; text-align:center; font-size:1.55rem; font-weight:900; color:#0f172a;">
              ${q.q}
            </div>
            ${(pyrState.answerMode === 'free' && !pyrState.free5050Active && typeof isFreeAnswerEligible === 'function' && isFreeAnswerEligible(q.options[q.correctIdx]))
              ? (typeof renderFreeAnswerBoxHtml === 'function' ? renderFreeAnswerBoxHtml({
                  inputId: 'pyrFreeAnsInput',
                  submitJs: 'answerPyramidFree()',
                  disabled: pyrState.answeredIdx !== null,
                  placeholder: 'Saisis ta réponse exacte…'
                }) : '')
              : `
            ${(pyrState.answerMode === 'free' && !pyrState.free5050Active) ? `<div style="text-align:center;"><span class="free-auto-qcm-badge">🎯 QCM auto (question verbale)</span></div>` : ''}
            <div class="pyr-opts-grid">
              ${q.options.map((opt, idx) => {
                let cls = 'pyr-opt-btn';
                const isElim = pyrState.eliminated.includes(idx);
                if (isElim) cls += ' eliminated';
                if (pyrState.answeredIdx !== null) {
                  if (idx === q.correctIdx) cls += ' correct';
                  else if (idx === pyrState.answeredIdx) cls += ' wrong';
                }
                return `<button type="button" class="${cls}" ${isElim || pyrState.answeredIdx !== null ? 'disabled' : ''} onclick="answerPyramid(${idx})"><span style="background:#1e293b; color:#fff; width:28px; height:28px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; font-size:0.88rem; flex-shrink:0;">${letters[idx]}</span><span>${opt}</span></button>`;
              }).join('')}
            </div>`}` : ''}

          ${pyrState.answeredIdx !== null ? `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; border-radius:12px; background:${pyrState.answeredRight ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${pyrState.answeredRight ? '#22c55e' : '#ef4444'};">
              <div style="font-weight:900; font-size:0.98rem; color:${pyrState.answeredRight ? '#14532d' : '#991b1b'};">
                ${pyrState.won
                  ? '🏆 SOMMET DU PITON DES NEIGES ATTEINT ! 1 000 000 pts pour la classe !'
                  : (pyrState.answeredRight
                    ? `✅ Bonne réponse ! Palier ${curLvl.step} validé (${curLvl.pts}).${pyrState.freeMissingNote ? `<div class="unit-reminder-pill">${escapeHtml(pyrState.freeMissingNote)}</div>` : ''}`
                    : `❌ Dommage ! La bonne réponse était ${q.options[q.correctIdx]}${q.explain ? ` — 💡 ${q.explain}` : ''}. Score sécurisé : ${safeEarned}.`)}
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                ${!pyrState.finished ? `<button type="button" class="btn btn-success" onclick="advancePyramidStep()">⬆️ Palier suivant (${PYRAMID_LEVELS[pyrState.levelIdx + 1].pts})</button>` : ''}
                ${pyrState.finished ? `<button type="button" class="btn ${pyrState.awarded ? 'btn-success' : 'btn-flash'}" ${pyrState.awarded ? 'disabled' : ''} onclick="awardPyramidToScoreboard()">${pyrState.awarded ? '✓ Crédité !' : '🏆 Créditer au compteur'}</button>` : ''}
                ${pyrState.finished ? `<button type="button" class="btn btn-primary" onclick="startPyramidGame()">🔄 Rejouer</button>` : ''}
              </div>
            </div>` : ''}
        </div>

        <div class="pyr-ladder">
          ${PYRAMID_LEVELS.map((lv, i) => {
            const cls = (i < pyrState.levelIdx || (pyrState.won && i === pyrState.levelIdx))
              ? 'done'
              : (i === pyrState.levelIdx ? 'current' : (lv.safe ? 'safe' : ''));
            return `<div class="pyr-step ${cls}"><span>${lv.step}. ${lv.name}</span><span>${lv.pts}</span></div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
}

/* ---------- JEU 5 : RELAIS D'ÎLOTS CHRONOMÉTRÉ AU TBI (COURSE COOPÉRATIVE — v122) ---------- */
const RELAY_COLORS = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#db2777', '#4f46e5'];
const RELAY_ICONS = ['🏎️', '🚀', '🛸', '⚡', '🐉', '🦈', '🦅', '🔥'];

const relayState = {
  teamCount: 5,
  targetSteps: 8,
  teams: [],
  elapsedSec: 0,
  running: false,
  timerHandle: null,
  winnerIdx: null,
  awarded: false
};

function stopRelayTimer() {
  if (relayState.timerHandle) {
    clearInterval(relayState.timerHandle);
    relayState.timerHandle = null;
  }
  relayState.running = false;
}

function initRelayGame(customCount) {
  stopRelayTimer();
  if (customCount) relayState.teamCount = customCount;
  relayState.elapsedSec = 0;
  relayState.winnerIdx = null;
  relayState.awarded = false;
  relayState.teams = Array.from({ length: relayState.teamCount }, (_, i) => ({
    name: `Îlot ${i + 1}`,
    icon: RELAY_ICONS[i % RELAY_ICONS.length],
    color: RELAY_COLORS[i % RELAY_COLORS.length],
    score: 0
  }));
  renderRelayUI();
}

function toggleRelayTimer() {
  if (relayState.running) {
    stopRelayTimer();
    renderRelayUI();
  } else {
    relayState.running = true;
    relayState.timerHandle = setInterval(() => {
      relayState.elapsedSec++;
      const el = document.getElementById('relayClockSpan');
      if (el) el.textContent = fmtPacerSec(relayState.elapsedSec);
    }, 1000);
    renderRelayUI();
  }
}

function stepRelayTeam(idx, delta) {
  const t = relayState.teams[idx];
  if (!t) return;
  t.score = Math.max(0, Math.min(relayState.targetSteps, t.score + delta));
  if (delta > 0) {
    if (typeof playPickerTone === 'function') playPickerTone(540 + t.score * 45, 0.08, 0.45);
    if (t.score >= relayState.targetSteps && relayState.winnerIdx === null) {
      relayState.winnerIdx = idx;
      stopRelayTimer();
      if (typeof playPickerWinner === 'function') playPickerWinner(false);
    }
  }
  renderRelayUI();
}

function awardRelayPodium() {
  if (relayState.awarded) return;
  const ranked = relayState.teams.map((t, i) => ({ ...t, idx: i })).sort((a, b) => b.score - a.score);
  const scores = ensureClassScores();
  while (scores.length < relayState.teams.length) scores.push(0);
  if (ranked[0] && ranked[0].score > 0) addScoreToTeam(ranked[0].idx, 3);
  if (ranked[1] && ranked[1].score > 0) addScoreToTeam(ranked[1].idx, 2);
  if (ranked[2] && ranked[2].score > 0) addScoreToTeam(ranked[2].idx, 1);
  relayState.awarded = true;
  toggleScoreboard(true);
  renderRelayUI();
}

function renderRelayUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  container.classList.add('is-relay-fs');
  const ranked = relayState.teams.map((t, i) => ({ ...t, idx: i })).sort((a, b) => b.score - a.score);
  const winner = relayState.winnerIdx !== null ? relayState.teams[relayState.winnerIdx] : null;
  const n = relayState.teams.length || 5;
  const densityCls = n <= 4 ? 'relay-density-lg' : (n <= 6 ? 'relay-density-md' : 'relay-density-sm');
  const useRowMode = n >= 5;
  const ticksHtml = `<div class="relay-ticks">${Array.from({ length: relayState.targetSteps }, () => '<span></span>').join('')}</div>`;

  container.innerHTML = `
    <div class="games-wrap relay-fs-wrap ${densityCls}">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <strong style="font-size:0.86rem;">Îlots :</strong>
          <select class="hub-select" onchange="initRelayGame(Number(this.value))">
            ${[3, 4, 5, 6, 7, 8].map(cnt => `<option value="${cnt}" ${relayState.teamCount === cnt ? 'selected' : ''}>${cnt} îlots</option>`).join('')}
          </select>
          <strong style="font-size:0.86rem;">Arrivée :</strong>
          <select class="hub-select" onchange="relayState.targetSteps=Number(this.value); renderRelayUI();">
            ${[5, 6, 8, 10, 12].map(st => `<option value="${st}" ${relayState.targetSteps === st ? 'selected' : ''}>${st} exercices validés</option>`).join('')}
          </select>
          <span style="font-family:monospace; font-size:1.05rem; font-weight:900; background:#0f172a; color:#38bdf8; padding:4px 12px; border-radius:9px;">⏱️ <span id="relayClockSpan">${fmtPacerSec(relayState.elapsedSec)}</span></span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn ${relayState.running ? 'btn-danger' : 'btn-success'}" onclick="toggleRelayTimer()">${relayState.running ? '⏸ Pause chrono' : '▶ Démarrer le relais'}</button>
          <button type="button" class="btn ${relayState.awarded ? 'btn-success' : 'btn-flash'}" ${relayState.awarded ? 'disabled' : ''} onclick="awardRelayPodium()">${relayState.awarded ? '✓ Podium crédité !' : '🏆 Créditer le podium (+3/+2/+1)'}</button>
          <button type="button" class="btn btn-secondary" onclick="initRelayGame()">↺ Zéro</button>
        </div>
      </div>

      ${winner ? `
        <div style="flex-shrink:0; background:linear-gradient(135deg,#fef3c7,#dcfce7); border:2px solid #16a34a; border-radius:12px; padding:8px 14px; text-align:center; font-size:1.08rem; font-weight:900; color:#14532d;">
          🏁 VICTOIRE DE ${winner.icon} ${winner.name.toUpperCase()} en ${fmtPacerSec(relayState.elapsedSec)} !
          <span style="font-size:0.85rem; font-weight:800; color:#334155; margin-left:10px;">🥇 ${ranked[0].name} (${ranked[0].score}) ${ranked[1] ? `• 🥈 ${ranked[1].name} (${ranked[1].score})` : ''} ${ranked[2] ? `• 🥉 ${ranked[2].name} (${ranked[2].score})` : ''}</span>
        </div>` : `
        <div style="flex-shrink:0; font-size:0.82rem; font-weight:700; color:#475569; text-align:center;">
          💡 Chaque fois qu'un îlot fait valider un exercice au bureau, clique sur <strong>+1</strong> pour faire avancer son véhicule jusqu'à la ligne d'arrivée 🏁 !
        </div>`}

      <div class="relay-tracks-grid" style="--relay-n:${n}; --relay-steps:${relayState.targetSteps};">
        ${relayState.teams.map((t, idx) => {
          const pct = Math.max(7, Math.round((t.score / relayState.targetSteps) * 100));
          const isLead = ranked[0].score > 0 && t.score === ranked[0].score;
          const leadPill = isLead ? '<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:1px 7px; border-radius:999px; font-size:0.72rem; font-weight:900;">👑 1er</span>' : '';
          const btnsHtml = `
            <div style="display:flex; gap:6px; flex-shrink:0;">
              <button type="button" class="btn btn-secondary" style="padding:${n >= 7 ? '4px 9px' : '6px 12px'}; font-size:${n >= 7 ? '0.8rem' : '0.88rem'};" onclick="stepRelayTeam(${idx}, -1)" title="Reculer d'une case">−1</button>
              <button type="button" class="btn btn-success" style="padding:${n >= 7 ? '4px 13px' : '6px 18px'}; font-size:${n >= 7 ? '0.84rem' : '0.94rem'}; font-weight:900; background:${t.color}; border-color:${t.color};" onclick="stepRelayTeam(${idx}, 1)">${useRowMode ? '+1' : '+1 Exercice validé'}</button>
            </div>`;
          const laneHtml = `
            <div class="relay-lane">
              ${ticksHtml}
              <div class="relay-lane-fill" style="width:${pct}%; background:linear-gradient(90deg, ${t.color}cc, ${t.color});">${t.icon}</div>
              <span class="relay-flag">🏁</span>
            </div>`;

          if (useRowMode) {
            return `
              <div class="relay-track-card relay-row-mode" style="border-left:6px solid ${t.color};">
                <div class="relay-team-title">
                  <span>${t.icon} ${t.name}</span>
                  <span style="color:${t.color};">${t.score}/${relayState.targetSteps}</span>
                  ${leadPill}
                </div>
                ${laneHtml}
                ${btnsHtml}
              </div>`;
          }
          return `
            <div class="relay-track-card" style="border-left:6px solid ${t.color};">
              <div class="relay-team-head">
                <div class="relay-team-title">
                  <span>${t.icon} ${t.name}</span>
                  ${leadPill}
                  <span style="color:${t.color};">${t.score} / ${relayState.targetSteps}</span>
                </div>
                ${btnsHtml}
              </div>
              ${laneHtml}
            </div>`;
        }).join('')}
      </div>
    </div>`;
}

/* ==================== TICKET DE SORTIE (EXIT TICKET) ==================== */
const exitTicketState = {
  q: null,
  revealed: false,
  durationSec: 120,
  remSec: 120,
  rated: null, // 'green' | 'orange' | 'red'
  interval: null
};

function stopExitTicketTimer() {
  if (exitTicketState.interval) {
    clearInterval(exitTicketState.interval);
    exitTicketState.interval = null;
  }
}

function setExitTicketDuration(sec) {
  stopExitTicketTimer();
  exitTicketState.durationSec = sec;
  exitTicketState.remSec = sec;
  renderExitTicketUI();
}

function pickExitTicketQuestion() {
  const ch = getChapterById(activeChapterId);
  const pool = (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length > 0)
    ? ch.flashGenerators
    : GLOBAL_FLASH_GENERATORS;
  const gen = pool[Math.floor(Math.random() * pool.length)];
  exitTicketState.q = gen();
  exitTicketState.revealed = false;
  exitTicketState.rated = null;
  exitTicketState.remSec = exitTicketState.durationSec;
  stopExitTicketTimer();
  renderExitTicketUI();
}

function openExitTicketModal() {
  const ch = getChapterById(activeChapterId);
  document.getElementById('exitTicketTitle').innerHTML = `🎫 Ticket de sortie — ${ch ? ch.title : 'Maths 4e'}`;
  pickExitTicketQuestion();
  document.getElementById('exitTicketModal').classList.add('open');
}

function closeExitTicketModal() {
  stopExitTicketTimer();
  document.getElementById('exitTicketModal').classList.remove('open');
}

function toggleExitTicketTimer() {
  if (exitTicketState.interval) {
    stopExitTicketTimer();
    renderExitTicketUI();
    return;
  }
  if (exitTicketState.remSec <= 0) exitTicketState.remSec = exitTicketState.durationSec;
  exitTicketState.interval = setInterval(() => {
    if (exitTicketState.remSec > 0) {
      exitTicketState.remSec--;
      const cd = document.getElementById('exitTicketCountdown');
      if (cd) {
        const m = Math.floor(exitTicketState.remSec / 60);
        const s = exitTicketState.remSec % 60;
        cd.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      if (exitTicketState.remSec === 0) {
        stopExitTicketTimer();
        playBeep();
        renderExitTicketUI();
      }
    }
  }, 1000);
  renderExitTicketUI();
}

function revealExitTicketAnswer() {
  stopExitTicketTimer();
  exitTicketState.revealed = true;
  playPickerWinner();
  renderExitTicketUI();
}

function logExitTicketResult(level) {
  exitTicketState.rated = level;
  const cls = getActiveClass();
  if (cls) {
    if (!Array.isArray(cls.sessionLog)) cls.sessionLog = [];
    const labels = {
      green: '🟢 Majorité réussie',
      orange: '🟠 Mitigé (à consolider)',
      red: '🔴 À reprendre au prochain cours'
    };
    const nowTs = Date.now();
    const cat = (exitTicketState.q && exitTicketState.q.category) ? exitTicketState.q.category : '';
    cls.lastExitTicket = {
      level,
      timestamp: nowTs,
      chapterId: activeChapterId,
      seqId: activeSequence ? activeSequence.id : null,
      contextTitle: getActiveContextTitle(),
      category: cat
    };
    // Éviter de dupliquer si on change d'avis sur le même ticket dans les 2 minutes
    const prev = cls.sessionLog[0];
    const entry = {
      timestamp: nowTs,
      chapterId: activeChapterId,
      seqId: activeSequence ? activeSequence.id : null,
      globalIdx: currentGlobalIdx,
      contextTitle: getActiveContextTitle(),
      exoRange: `🎫 Ticket de sortie : ${labels[level] || level}`,
      count: 1,
      exitTicketLevel: level,
      homework: level === 'red'
        ? 'Reprendre la notion en Questions Flash au début de la prochaine séance.'
        : (level === 'orange' ? 'Prévoir 1 question flash de réactivation au prochain cours.' : '')
    };
    if (prev && prev.exitTicketLevel && prev.chapterId === entry.chapterId && (nowTs - prev.timestamp) < 120000) {
      cls.sessionLog[0] = entry;
    } else {
      cls.sessionLog.unshift(entry);
      cls.sessionLog = cls.sessionLog.slice(0, 40);
    }
    saveAppState();
  }
  renderExitTicketUI();
}

function launchExitTicketReactivation() {
  const cls = getActiveClass();
  const et = cls && cls.lastExitTicket;
  if (!et || !et.chapterId) return;
  const seq = et.seqId ? getSequenceById(et.seqId) : null;
  openChapter(et.chapterId, seq, (cls.lastSession && cls.lastSession.chapterId === et.chapterId) ? (cls.lastSession.globalIdx || 0) : 0);
  flashState.count = 3;
  openFlashModal('chapter', false);
}

function renderExitTicketUI() {
  const body = document.getElementById('exitTicketBody');
  if (!body || !exitTicketState.q) return;
  const m = Math.floor(exitTicketState.remSec / 60);
  const s = exitTicketState.remSec % 60;
  const cdStr = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const isRunning = !!exitTicketState.interval;

  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f0fdfa; border:1.5px solid #99f6e4; border-radius:12px; padding:10px 14px;">
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <span style="font-size:0.84rem; font-weight:800; color:#115e59;">⏱️ Durée :</span>
        ${[60, 120, 180].map(sec => `<button type="button" class="btn ${exitTicketState.durationSec === sec ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.78rem;" onclick="setExitTicketDuration(${sec})">${sec / 60} min</button>`).join('')}
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <span id="exitTicketCountdown" style="font-family:monospace; font-size:1.35rem; font-weight:900; padding:4px 12px; border-radius:8px; background:${exitTicketState.remSec === 0 ? '#dc2626' : '#0f172a'}; color:#ffffff;">${cdStr}</span>
        <button type="button" class="btn ${isRunning ? 'btn-secondary' : 'btn-success'}" onclick="toggleExitTicketTimer()">${isRunning ? '⏸ Pause' : '▶ Démarrer'}</button>
      </div>
    </div>

    <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:26px 22px; text-align:center;">
      <div style="font-size:0.78rem; font-weight:800; text-transform:uppercase; color:#4338ca; margin-bottom:10px;">${exitTicketState.q.category || 'Bilan du chapitre'}</div>
      <div style="font-size:clamp(1.35rem, 2.8vw, 2rem); font-weight:700; color:#0f172a; line-height:1.5;">${exitTicketState.q.question}</div>
    </div>

    ${exitTicketState.revealed
      ? `<div class="rally-ans-box" style="text-align:center;">
           <div style="font-size:1.35rem; font-weight:900;">✅ Réponse : <span class="ans-value">${exitTicketState.q.answer}</span></div>
           ${exitTicketState.q.detail ? `<div style="font-size:0.92rem; font-weight:700; margin-top:6px; color:#166534;">${exitTicketState.q.detail}</div>` : ''}
         </div>
         <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px 14px; text-align:center;">
           <div style="font-size:0.8rem; font-weight:800; color:#334155; text-transform:uppercase; margin-bottom:8px;">
             ${exitTicketState.rated ? '✓ Bilan enregistré dans le Journal de bord de ' + getActiveClass().name + ' !' : '📋 Noter le ressenti de la classe dans le Journal de bord :'}
           </div>
           <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
             <button type="button" class="btn ${exitTicketState.rated === 'green' ? 'btn-success' : 'btn-secondary'}" onclick="logExitTicketResult('green')">🟢 Majorité réussie</button>
             <button type="button" class="btn ${exitTicketState.rated === 'orange' ? 'btn-hint' : 'btn-secondary'}" onclick="logExitTicketResult('orange')">🟠 Mitigé</button>
             <button type="button" class="btn ${exitTicketState.rated === 'red' ? 'btn-pdf' : 'btn-secondary'}" onclick="logExitTicketResult('red')">🔴 À reprendre</button>
           </div>
         </div>`
      : ''
    }

    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px;">
      <button type="button" class="btn btn-regen" onclick="pickExitTicketQuestion()">🎲 Autre question</button>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${!exitTicketState.revealed ? `<button type="button" class="btn btn-success" onclick="revealExitTicketAnswer()">👁️ Révéler la réponse</button>` : ''}
        <button type="button" class="btn btn-secondary" onclick="closeExitTicketModal()">Fermer</button>
      </div>
    </div>`;
}


/* ==================== QR CODE 100 % HORS-LIGNE (SVG LOCAL) ==================== */
let lastGeneratedQrSvg = '';
let lastGeneratedQrLabel = '';

function openActiveChapterQrModal() {
  const ex = getExerciceurForChapter(activeChapterId);
  if (ex) {
    const sep = ex.file.includes('?') ? '&' : '?';
    openQrModal(`${ex.file}${sep}from=eleves`, ex.title);
  } else {
    openQrModal('eleves.html', 'Portail Élèves — Maths 4e');
  }
}

function openQrModal(relFile, label) {
  const modal = document.getElementById('qrModal');
  const body = document.getElementById('qrModalBody');
  const titleEl = document.getElementById('qrModalTitle');
  if (!modal || !body) return;

  const isLocal = window.location.protocol === 'file:';
  let targetRel = relFile;
  if (/exerciceurs\/ex_/i.test(targetRel) && !/[?&]from=/i.test(targetRel)) {
    targetRel += (targetRel.includes('?') ? '&' : '?') + 'from=eleves';
  }
  let fullUrl = '';
  try {
    fullUrl = new URL(targetRel, window.location.href).href;
  } catch (e) {
    fullUrl = targetRel;
  }

  titleEl.textContent = `📱 QR Code — ${label}`;
  const qrSvg = (typeof window.generateQrSvg === 'function') ? window.generateQrSvg(fullUrl, 248) : '';
  lastGeneratedQrSvg = qrSvg;
  lastGeneratedQrLabel = label;

  body.innerHTML = `
    <div style="font-size:0.9rem; font-weight:700; color:#334155;">
      Scanne ce QR Code avec une tablette ou un smartphone pour ouvrir directement : <strong>${escapeHtml(label)}</strong>
    </div>
    ${isLocal
      ? `<div style="background:#fffbeb; border:1.5px solid #fcd34d; color:#92400e; border-radius:10px; padding:10px 14px; font-size:0.82rem; font-weight:700; width:100%;">
           ⚠️ Tu ouvres actuellement l'application en local (<code>file://</code>). Héberge le dossier en ligne (GitHub Pages / Netlify) pour que le QR Code soit scannable par les élèves !
         </div>`
      : `<div style="background:#f0fdf4; border:1.5px solid #86efac; color:#166534; border-radius:10px; padding:6px 12px; font-size:0.78rem; font-weight:800;">
           ⚡ QR Code généré 100 % localement en SVG (aucun service externe)
         </div>`
    }
    <div style="background:#ffffff; border:2px solid #cbd5e1; border-radius:16px; padding:12px; display:inline-flex; align-items:center; justify-content:center; min-width:264px; min-height:264px;">
      ${qrSvg || '<div style="font-size:0.84rem; color:#991b1b; font-weight:700; max-width:220px;">URL trop longue pour un QR Code standard (max 213 caractères).</div>'}
    </div>
    <div style="width:100%; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:8px 12px; font-family:monospace; font-size:0.8rem; word-break:break-all; color:#0f172a;">
      ${escapeHtml(fullUrl)}
    </div>
    <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
      <button type="button" class="btn btn-primary" id="btnCopyQrLink" data-url="${fullUrl.replace(/"/g, '&quot;')}" onclick="copyQrLink(this.dataset.url)">📋 Copier le lien</button>
      ${qrSvg ? `<button type="button" class="btn btn-secondary" onclick="downloadQrSvg()">⬇️ Télécharger (.svg)</button>` : ''}
      <button type="button" class="btn btn-secondary" onclick="closeQrModal()">Fermer</button>
    </div>`;

  modal.classList.add('open');
}

function downloadQrSvg() {
  if (!lastGeneratedQrSvg) return;
  const slug = normSearch(lastGeneratedQrLabel || 'maths4e').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const blob = new Blob([lastGeneratedQrSvg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `qr_${slug || 'maths4e'}.svg`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function copyQrLink(url) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).catch(() => {});
  }
  const b = document.getElementById('btnCopyQrLink');
  if (b) {
    b.textContent = '✓ Lien copié !';
    b.className = 'btn btn-success';
    setTimeout(() => { b.textContent = '📋 Copier le lien'; b.className = 'btn btn-primary'; }, 2000);
  }
}

function closeQrModal() {
  document.getElementById('qrModal').classList.remove('open');
}

/* ==================== GÉNÉRATEUR DE MISSION PRONOTE EN 1 LIEN + QR CODE (v120) ==================== */
let lastMissionState = { url: '', qrSvg: '', pronoteText: '', exCode: '', goal: 8, minpct: 70, slug: 'mission_maths4e' };

function openMissionModal(preselectedExId = '') {
  const modal = document.getElementById('missionModal');
  const exSel = document.getElementById('missionExSelect');
  const typeSel = document.getElementById('missionTypeSelect');
  if (!modal || !exSel || !Array.isArray(EXERCICEURS) || !EXERCICEURS.length) return;

  if (typeSel) typeSel.value = 'exerciceur';

  exSel.innerHTML = EXERCICEURS.map(ex =>
    `<option value="${ex.id}">${ex.icon} ${escapeHtml(ex.title)} (${ex.exCode || ''})</option>`
  ).join('');

  if (preselectedExId && EXERCICEURS.some(e => e.id === preselectedExId)) {
    exSel.value = preselectedExId;
  } else if (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getExerciceurForChapter === 'function') {
    const activeEx = getExerciceurForChapter(activeChapterId);
    if (activeEx) exSel.value = activeEx.id;
  }

  const warn = document.getElementById('missionLocalWarn');
  if (warn) warn.style.display = window.location.protocol === 'file:' ? 'block' : 'none';

  onMissionTypeChange();
  modal.classList.add('open');
}

function closeMissionModal() {
  const m = document.getElementById('missionModal');
  if (m) m.classList.remove('open');
}

function onMissionTypeChange() {
  const typeSel = document.getElementById('missionTypeSelect');
  const mType = typeSel ? typeSel.value : 'exerciceur';
  const exWrap = document.getElementById('missionExFieldsWrap');
  const goalBar = document.getElementById('missionExGoalBar');
  const portalWrap = document.getElementById('missionPortalFieldsWrap');
  const beltWrap = document.getElementById('missionBeltWrap');
  const gameWrap = document.getElementById('missionGameWrap');
  const gameThemeSel = document.getElementById('missionGameThemeSelect');

  if (exWrap) exWrap.style.display = mType === 'exerciceur' ? 'grid' : 'none';
  if (goalBar) goalBar.style.display = mType === 'exerciceur' ? 'grid' : 'none';
  if (portalWrap) portalWrap.style.display = mType !== 'exerciceur' ? 'flex' : 'none';
  if (beltWrap) beltWrap.style.display = mType === 'belt' ? 'flex' : 'none';
  if (gameWrap) gameWrap.style.display = mType === 'game' ? 'grid' : 'none';

  if (mType === 'game' && gameThemeSel && gameThemeSel.options.length === 0 && typeof DUEL_THEMES !== 'undefined') {
    gameThemeSel.innerHTML = DUEL_THEMES.map(t => `<option value="${t.id}">${t.label}</option>`).join('');
  }
  if (mType === 'exerciceur') onMissionExChange();
  else updateMissionPreview();
}

function onMissionExChange() {
  const exSel = document.getElementById('missionExSelect');
  const tabSel = document.getElementById('missionTabSelect');
  if (!exSel || !tabSel) return;
  const ex = EXERCICEURS.find(e => e.id === exSel.value) || EXERCICEURS[0];
  const tabs = Array.isArray(ex.tabs) ? ex.tabs : [];
  tabSel.innerHTML = `<option value="">🏠 Accueil libre de l'exerciseur</option>` + tabs.map(t =>
    `<option value="${t.id}">${escapeHtml(t.label)}</option>`
  ).join('');
  if (tabs.length) tabSel.value = tabs[0].id;
  onMissionTabChange();
}

function onMissionTabChange() {
  const exSel = document.getElementById('missionExSelect');
  const tabSel = document.getElementById('missionTabSelect');
  const lvlWrap = document.getElementById('missionLvlWrap');
  const lvlSel = document.getElementById('missionLvlSelect');
  if (!exSel || !tabSel || !lvlWrap || !lvlSel) return;

  const ex = EXERCICEURS.find(e => e.id === exSel.value) || EXERCICEURS[0];
  const tabObj = (ex.tabs || []).find(t => t.id === tabSel.value);
  if (tabObj && tabObj.lvlFn && Array.isArray(tabObj.levels) && tabObj.levels.length) {
    lvlSel.innerHTML = tabObj.levels.map(l => `<option value="${l.v}">${escapeHtml(l.label)}</option>`).join('');
    lvlWrap.style.display = 'flex';
  } else {
    lvlSel.innerHTML = '';
    lvlWrap.style.display = 'none';
  }
  updateMissionPreview();
}

function updateMissionPreview() {
  const typeSel = document.getElementById('missionTypeSelect');
  const mType = typeSel ? typeSel.value : 'exerciceur';
  const msgIn = document.getElementById('missionMsgInput');
  const msg = (msgIn ? msgIn.value : '').trim();

  let relUrl = 'eleves.html';
  let pronoteLines = '';
  let titleDesc = '';

  if (mType === 'belt') {
    const bSel = document.getElementById('missionBeltSelect');
    const bId = bSel ? bSel.value : 'jaune';
    const bLbl = (bSel && bSel.selectedOptions[0]) ? bSel.selectedOptions[0].textContent : bId;
    relUrl = `eleves.html?tab=defis&sub=belts&belt=${encodeURIComponent(bId)}`;
    titleDesc = `Ceinture de Calcul — ${bLbl}`;
    let fullUrl = relUrl;
    try { fullUrl = new URL(relUrl, window.location.href).href; } catch (e) {}
    pronoteLines = [
      `🥋 MISSION CEINTURE 4e — ${bLbl}`,
      msg ? `📌 Consigne : ${msg}` : '',
      `✅ Objectif : obtenir au moins 8 / 10 en 3 minutes (sans calculatrice).`,
      `🔗 Lien direct : ${fullUrl}`,
      `🏅 À la fin, copie ton code PH-CEI-... et colle-le en réponse sur Pronote !`
    ].filter(Boolean).join('\n');
    renderMissionOutputs(relUrl, fullUrl, titleDesc, pronoteLines);
    return;
  }

  const QUICK_MISSIONS = {
    escape:         { url: 'eleves.html?open=escape',          title: '🌋 Escape Game : Piton de la Fournaise (6 balises)',       lines: ['🌋 MISSION ESCAPE GAME 4e — PITON DE LA FOURNAISE (6 balises)', '📌 Résous les 6 énigmes (Relatifs, Fractions, Pythagore, Équations, Puissances, Vitesse) pour trouver le code d’alerte final !', '🏅 Imprime ou montre ton Diplôme « Sauveur du Piton » en fin de partie.'] },
    escape_mafate:         { url: 'eleves.html?open=escape_mafate',         title: '🌀 Escape Game Ép. 2 : Mafate & Lagon (6 balises)',          lines: ['🌀 MISSION ESCAPE GAME ÉPISODE 2 — MAFATE & LAGON (6 balises)', '📌 Sécurise les 6 balises (Thalès, Cosinus, Volumes, Probabilités, Statistiques, Scratch) face au cyclone !'] },
    escape_mafate_express: { url: 'eleves.html?open=escape_mafate_express', title: '🌱 Escape Game Mafate Express (4 balises)',                   lines: ['🌱 MISSION ESCAPE GAME MAFATE EXPRESS (4 balises)', '📌 Sécurise Marla, Col des Bœufs, Saint-Gilles et Météo France !'] },
    prepare_ds:            { url: 'eleves.html?open=prepare_ds',            title: '📘 Je prépare mon D.S. (Cahier Seyès + D.S. Blanc A/B)',     lines: ['📘 MISSION « JE PRÉPARE MON D.S. » (4e)', '📌 1) Regarde un exemple • 2) Entraîne-toi avec aide puis seul • 3) Rédige le D.S. blanc sur feuille puis vérifie ta note /20 !'] },
    devoir_commun:         { url: 'eleves.html?open=devoir_commun',         title: '📄 Préparer le Devoir Commun 4e (1h30 • /50 pts PDF)',       lines: ['📄 MISSION DEVOIR BILAN COMMUN 4e (1h30 • /50 pts)', '📌 Télécharge le sujet complet (8 exercices), rédige sur feuille puis compare avec le corrigé détaillé !'] },
    constructions:         { url: 'eleves.html?open=constructions',         title: '📐 Atelier Constructions Géométriques (Règle & Compas)',     lines: ['📐 MISSION CONSTRUCTIONS GÉOMÉTRIQUES 4e', '📌 Observe les 6 constructions animées (médiatrice, triangle CCC, cercle circonscrit, parallèle, translation, rotation) puis réussis le Quiz Instruments !'] },
    formules:              { url: 'eleves.html?open=formules',              title: '⚡ Sprint des 24 Formules & Théorèmes 4e',                    lines: ['⚡ MISSION SPRINT FORMULES 4e (60 s)', '📌 Maîtrise les 24 propriétés et formules indispensables des 19 chapitres (et imprime ton Formulaire Ultime A4) !'] },
    passerelle:            { url: 'eleves.html?open=passerelle',            title: '🎓 Parcours Passerelle 4e → 3e / Brevet (6 scénarios)',      lines: ['🎓 MISSION PASSERELLE BREVET (Multi-Chapitres)', '📌 Résous au moins 2 scénarios transversaux en 3 étapes en croisant plusieurs chapitres de 4e !'] },
    studio_dnl:            { url: 'eleves.html?open=studio_dnl',            title: '🎧 Studio DNL Maths–Anglais (Audio & Sprint)',               lines: ['🇬🇧 MISSION STUDIO DNL MATHS IN ENGLISH', '📌 Entraîne-toi en Écoute pure (en-GB) puis bats ton record au Sprint Chrono 60 s !'] },
    escape_express: { url: 'eleves.html?open=escape_express',  title: '🌱 Escape Game Express (4 balises début d’année)',         lines: ['🌱 MISSION ESCAPE GAME EXPRESS 4e (4 balises)', '📌 Sécurise les 4 capteurs (Relatifs, Fractions, Pythagore, Équations).'] },
    scratch_tortue: { url: 'eleves.html?tab=defis&sub=scratch_tortue', title: '🐢 Simulateur Scratch Tortue (8 Défis Brevet)',    lines: ['🐢 MISSION SCRATCH TORTUE 4e (Ch. 18)', '📌 Valide au moins les 3 premiers défis (Carré, Triangle équilatéral piège 120°, Hexagone) !'] },
    reperage:       { url: 'eleves.html?tab=defis&sub=reperage', title: '📍 Repérage & Transformations sur Quadrillage',          lines: ['📍 MISSION REPÉRAGE & TRANSFORMATIONS 4e', '📌 Entraîne-toi directement sur le quadrillage interactif (Points, Symétries, Translation).'] },
    prereq:         { url: 'eleves.html?tab=defis&sub=prereq', title: '🧭 Tests de Positionnement Prérequis (5e → 4e)',           lines: ['🧭 MISSION POSITIONNEMENT PRÉREQUIS (5e → 4e)', '📌 Fais le diagnostic express en 5 questions (3 min) avant le prochain chapitre !'] },
    duo:            { url: 'eleves.html?open=duo',             title: '⚔️ Duel Local Duo (2 Joueurs sur un écran)',               lines: ['⚔️ DÉFI DUEL LOCAL DUO 4e (en binôme)', '📌 Choisissez un thème et jouez en mode Face-à-face 180° ou Côte-à-côte !'] },
    flashcards_a4:  { url: 'eleves.html?open=flashcards_a4',   title: '🃏 Flashcards Papier A4 à découper (PDF)',                 lines: ['🃏 RÉVISION SANS ÉCRAN — FLASHCARDS PAPIER A4', '📌 Imprime la planche (mode Pliable 1 face ou Recto-Verso Miroir), découpe et révise tes formules !'] },
    prop:           { url: 'eleves.html?open=prop',            title: '📊 Défi Proportionnalité — Ch. 1',                           lines: ['📊 MISSION PROPORTIONNALITÉ 4e (Ch. 1)', '📌 Produit en croix, pourcentages, ratios a:b et échelles de carte !'] },
    pythagore:      { url: 'eleves.html?open=pythagore',       title: '📐 Défi Pythagore & Réciproque — Ch. 2',                     lines: ['📐 MISSION PYTHAGORE 4e (Ch. 2)', '📌 Repère bien l’hypoténuse (+ pour l’hypoténuse, − pour un côté droit) et sépare les 2 calculs en réciproque !'] },
    relatifs:       { url: 'eleves.html?open=relatifs',        title: '± Défi Nombres Relatifs — Ch. 3',                            lines: ['± MISSION RELATIFS 4e (Ch. 3)', '📌 Attention au piège −(−b) = +b, à la règle des signes et aux priorités opératoires !'] },
    litteral:       { url: 'eleves.html?open=litteral',        title: '🔤 Défi Calcul Littéral & Équations — Ch. 5',                lines: ['🔤 MISSION LITTÉRAL & ÉQUATIONS 4e (Ch. 5)', '📌 Ne mélange jamais les x et les nombres, distribue sur les 2 termes et équilibre la balance !'] },
    thales:         { url: 'eleves.html?open=thales',          title: '🔺 Défi Thalès & Réciproque — Ch. 7',                        lines: ['🔺 MISSION THALÈS 4e (Ch. 7)', '📌 Pars toujours du sommet commun A : AM/AB (jamais AM/MB !), emboîtée, papillon et parallélisme !'] },
    puissances:     { url: 'eleves.html?open=puissances',      title: '⚡ Défi Puissances & Notation Scientifique — Ch. 6',         lines: ['⚡ MISSION PUISSANCES 4e (Ch. 6)', '📌 Attention aux parenthèses (−3)² ≠ −3², aux règles de 10ⁿ et à 1 ≤ a < 10 en notation scientifique !'] },
    cosinus:        { url: 'eleves.html?open=cosinus',         title: '📐 Défi Cosinus & Trigonométrie — Ch. 11',                  lines: ['📐 MISSION COSINUS 4e (Ch. 11)', '📌 Vérifie que ta calculatrice est en mode DEGRÉS et retiens CAH : cos(α) = Adjacent ÷ Hypoténuse !'] },
    arithmetique:   { url: 'eleves.html?open=arithmetique',    title: '🔢 Défi Arithmétique & Premiers — Ch. 14',                   lines: ['🔢 MISSION ARITHMÉTIQUE 4e (Ch. 14)', '📌 Attention aux pièges 51, 57, 87, 91, décompose en facteurs premiers et résous PGCD / engrenages !'] },
    stats:          { url: 'eleves.html?open=stats',           title: '📊 Défi Statistiques — Ch. 8',                               lines: ['📊 MISSION STATISTIQUES 4e (Ch. 8)', '📌 Pense à TOUJOURS ranger les valeurs avant la médiane, et ×360° pour le diagramme circulaire !'] },
    probas:         { url: 'eleves.html?open=probas',          title: '🎲 Défi Probabilités — Ch. 9',                                lines: ['🎲 MISSION PROBABILITÉS 4e (Ch. 9 — BO 2026)', '📌 Travaille équiprobabilité, événement contraire 1−p(A), tableaux à 2 épreuves et A∩B / A∪B !'] },
    volumes:        { url: 'eleves.html?open=volumes',         title: '📦 Défi Espace & Volumes — Ch. 10',                          lines: ['📦 MISSION ESPACE & VOLUMES 4e (Ch. 10 — BO 2026)', '📌 N’oublie pas ÷ 3 pour pyramides & cônes, 1 dm³ = 1 L et × k³ pour les volumes !'] },
    vitesse:        { url: 'eleves.html?open=vitesse',         title: '🚗 Défi Grandeurs Composées — Ch. 13',                       lines: ['🚗 MISSION VITESSE & DURÉES 4e (Ch. 13)', '📌 Attention au piège des durées décimales (1 h 30 = 1,5 h ≠ 1,3 h) et aux conversions m/s ⇄ km/h !'] },
    triangles:      { url: 'eleves.html?open=triangles',       title: '🧩 Défi Triangles Égaux — Ch. 15',                           lines: ['🧩 MISSION TRIANGLES ÉGAUX 4e (Ch. 15)', '📌 Reconnais les 3 cas (CCC, CAC, ACA) et déjoue les pièges AAA et CCA !'] },
    fonctions:      { url: 'eleves.html?open=fonctions',       title: '📈 Défi Notion de Fonction — Ch. 16',                        lines: ['📈 MISSION NOTION DE FONCTION 4e (Ch. 16)', '📌 Travaille images, antécédents, lecture graphique et tracé de droite !', '💡 Active le bouton 🇬🇧 DNL si tu veux lire aussi les consignes en anglais.'] },
    cercle:         { url: 'eleves.html?open=cercle',          title: '⭕ Défi Cercle Circonscrit & Milieux — Ch. 17',            lines: ['⭕ MISSION CERCLE CIRCONSCRIT & MILIEUX 4e (Ch. 17)', '📌 Vérifie les deux conditions (diamètre + sommet sur le cercle), le rayon et la droite des milieux !', '💡 Attention aux pièges visuels des figures !'] },
    barres:         { url: 'eleves.html?open=barres',          title: '🧱 Défi Modèles en Barres — Ch. 19',                       lines: ['🧱 MISSION MODÈLES EN BARRES 4e (Ch. 19 — Singapour)', '📌 Résous au moins 4 problèmes guidés en 2 étapes (schéma en barres puis calcul).', '💡 Essaie aussi l’option 🇬🇧 DNL pour t’entraîner sur les énoncés en anglais !'] },
    bataille_frac:  { url: 'eleves.html?open=bataille_frac',   title: '🃏 Bataille de Fractions (Solo / 2 Joueurs)',             lines: ['🃏 MISSION BATAILLE DE FRACTIONS 4e (Ch. 4)', '📌 Réussis au moins 8/10 au Niveau 2 (multiples) ou Niveau 3 (dénominateurs quelconques & négatifs) !', '💡 Observe bien les barres au même dénominateur lors de chaque correction.'] },
    motus:          { url: 'eleves.html?open=motus',           title: '🟩 Motus Maths 4e (Déduction vocabulaire)',                lines: ['🟩 MISSION MOTUS MATHS 4e (Défi vocabulaire)', '📌 Trouve le mot mathématique du jour en 6 essais sans traduction anglaise !', '🏅 Valide au moins 2 mots et retiens bien leurs définitions.'] },
    livret:         { url: 'eleves.html?open=livret',          title: '☀️ Cahier de Vacances / Livret de Révision (5 séances PDF)', lines: ['☀️ CAHIER DE RÉVISION 4e (5 séances × 15 min + Corrigé détachable)', '📌 Imprime ton livret sur mesure et réalise 1 séance tous les 2–3 jours.'] }
  };
  if (QUICK_MISSIONS[mType]) {
    const qm = QUICK_MISSIONS[mType];
    relUrl = qm.url;
    titleDesc = qm.title;
    let fullUrl = relUrl;
    try { fullUrl = new URL(relUrl, window.location.href).href; } catch (e) {}
    pronoteLines = [
      ...qm.lines,
      msg ? `💬 Message du prof : ${msg}` : '',
      `🔗 Lien direct : ${fullUrl}`
    ].filter(Boolean).join('\n');
    renderMissionOutputs(relUrl, fullUrl, titleDesc, pronoteLines);
    return;
  }

  if (mType === 'can') {
    relUrl = `eleves.html?tab=defis&sub=can`;
    titleDesc = 'Course aux Nombres (30 questions • 9 min)';
    let fullUrl = relUrl;
    try { fullUrl = new URL(relUrl, window.location.href).href; } catch (e) {}
    pronoteLines = [
      `🏃‍♂️ MISSION COURSE AUX NOMBRES 4e (30 questions • 9 min)`,
      msg ? `📌 Consigne : ${msg}` : '',
      `✅ Objectif : fais le meilleur score possible sur 30 sans calculatrice.`,
      `🔗 Lien direct : ${fullUrl}`,
      `🏅 À la fin, copie ton bilan + code PH-CAN-... et colle-le sur Pronote !`
    ].filter(Boolean).join('\n');
    renderMissionOutputs(relUrl, fullUrl, titleDesc, pronoteLines);
    return;
  }

  if (mType === 'game') {
    const gSel = document.getElementById('missionGameSelect');
    const thSel = document.getElementById('missionGameThemeSelect');
    const aiSel = document.getElementById('missionGameAiSelect');
    const gId = gSel ? gSel.value : 'morpion';
    const gLbl = (gSel && gSel.selectedOptions[0]) ? gSel.selectedOptions[0].textContent : gId;
    const thId = thSel ? thSel.value : 'mix';
    const thLbl = (thSel && thSel.selectedOptions[0]) ? thSel.selectedOptions[0].textContent : 'Mix 4e';
    const aiId = aiSel ? aiSel.value : 'medium';
    const aiLbl = (aiSel && aiSel.selectedOptions[0]) ? aiSel.selectedOptions[0].textContent : 'Moyen';
    const qs = new URLSearchParams({ tab: 'jeux', game: gId, theme: thId, ai: aiId });
    relUrl = `eleves.html?${qs.toString()}`;
    titleDesc = `Défi Jeu vs IA — ${gLbl} (${thLbl})`;
    let fullUrl = relUrl;
    try { fullUrl = new URL(relUrl, window.location.href).href; } catch (e) {}
    pronoteLines = [
      `🕹️ MISSION JEU MATHS 4e — ${gLbl}`,
      `📚 Thème : ${thLbl} • Niveau IA : ${aiLbl}`,
      msg ? `📌 Consigne : ${msg}` : '',
      `🔗 Lien direct : ${fullUrl}`,
      `🏅 Remporte la partie puis copie ton code PH-JEU-... sur Pronote !`
    ].filter(Boolean).join('\n');
    renderMissionOutputs(relUrl, fullUrl, titleDesc, pronoteLines);
    return;
  }

  // Mode classique : Exerciseur
  const exSel = document.getElementById('missionExSelect');
  const tabSel = document.getElementById('missionTabSelect');
  const lvlSel = document.getElementById('missionLvlSelect');
  const goalSel = document.getElementById('missionGoalSelect');
  const minPctSel = document.getElementById('missionMinPctSelect');
  const lockCb = document.getElementById('missionLockCheck');
  if (!exSel) return;

  const ex = EXERCICEURS.find(e => e.id === exSel.value) || EXERCICEURS[0];
  const tabId = tabSel ? tabSel.value : '';
  const tabObj = (ex.tabs || []).find(t => t.id === tabId);
  const lvlVal = (tabObj && tabObj.lvlFn && lvlSel) ? lvlSel.value : '';
  const lvlObj = (tabObj && Array.isArray(tabObj.levels)) ? tabObj.levels.find(l => l.v === lvlVal) : null;
  const goal = parseInt(goalSel ? goalSel.value : '8', 10) || 8;
  const minpct = parseInt(minPctSel ? minPctSel.value : '0', 10) || 0;
  const lock = !!(lockCb && lockCb.checked);

  const qs = new URLSearchParams();
  qs.set('from', 'eleves');
  if (tabId) qs.set('tab', tabId);
  if (tabObj && tabObj.lvlFn && lvlVal !== '') {
    qs.set('lfn', tabObj.lvlFn);
    qs.set('lvl', lvlVal);
  }
  qs.set('goal', String(goal));
  if (minpct > 0) qs.set('minpct', String(minpct));
  if (lock) qs.set('lock', '1');
  if (msg) qs.set('msg', msg);

  relUrl = `${ex.file}?${qs.toString()}`;
  let fullUrl = relUrl;
  try { fullUrl = new URL(relUrl, window.location.href).href; } catch (e) {}

  const activityDesc = [ex.title, tabObj ? tabObj.label : '', lvlObj ? lvlObj.label : ''].filter(Boolean).join(' → ');
  pronoteLines = [
    `🎯 MISSION MATHS 4e — ${activityDesc}`,
    msg ? `📌 Consigne : ${msg}` : '',
    `✅ Objectif : valider ${goal} réussites${minpct > 0 ? ` (avec au moins ${minpct} % de réussite)` : ''}.`,
    `🔗 Lien direct : ${fullUrl}`,
    `🏅 Une fois la mission terminée, clique sur « Bilan & Code » et colle ton bilan + code PH-${ex.exCode || 'XXX'}-... en réponse sur Pronote.`
  ].filter(Boolean).join('\n');

  renderMissionOutputs(relUrl, fullUrl, activityDesc, pronoteLines);
}

function renderMissionOutputs(relUrl, fullUrl, titleDesc, pronoteLines) {
  const qrSvg = (typeof window.generateQrSvg === 'function') ? window.generateQrSvg(fullUrl, 186) : '';
  const qrWrap = document.getElementById('missionQrWrap');
  if (qrWrap) {
    qrWrap.innerHTML = qrSvg || '<div style="font-size:0.78rem; color:#991b1b; font-weight:700; max-width:170px;">Lien trop long pour un QR Code (raccourcis la consigne).</div>';
  }
  const urlBox = document.getElementById('missionUrlBox');
  if (urlBox) urlBox.textContent = fullUrl;
  const lenEl = document.getElementById('missionUrlLen');
  if (lenEl) lenEl.textContent = String(fullUrl.length);
  const ta = document.getElementById('missionPronoteText');
  if (ta) ta.value = pronoteLines;

  lastMissionState = { relUrl, fullUrl, qrSvg, pronoteText: pronoteLines, titleDesc };
}

function copyMissionPronoteText() {
  if (!lastMissionState.pronoteText) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lastMissionState.pronoteText).catch(() => {});
  }
  const b = document.getElementById('btnCopyMissionPronote');
  if (b) {
    b.textContent = '✓ Texte Pronote copié !';
    b.className = 'btn btn-success';
    setTimeout(() => { b.textContent = '📋 Copier texte Pronote'; b.className = 'btn btn-primary'; }, 2000);
  }
}

function copyMissionLink() {
  if (!lastMissionState.url) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lastMissionState.url).catch(() => {});
  }
  const b = document.getElementById('btnCopyMissionLink');
  if (b) {
    b.textContent = '✓ Lien copié !';
    setTimeout(() => { b.textContent = '🔗 Copier lien'; }, 1800);
  }
}

function downloadMissionQrSvg() {
  if (!lastMissionState.qrSvg) return;
  const blob = new Blob([lastMissionState.qrSvg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${lastMissionState.slug || 'mission_maths4e'}.svg`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function testMissionStudent() {
  if (!lastMissionState.relUrl) return;
  window.open(lastMissionState.relUrl, '_blank', 'noopener');
}

function openVerifierForCurrentMission() {
  const st = lastMissionState;
  closeMissionModal();
  openCodeVerifierModal('batch');
  const exEl = document.getElementById('codeBatchExpEx');
  const okEl = document.getElementById('codeBatchMinOk');
  const pctEl = document.getElementById('codeBatchMinPct');
  if (exEl && st.exCode) exEl.value = st.exCode;
  if (okEl) okEl.value = String(st.goal || '');
  if (pctEl) pctEl.value = st.minpct > 0 ? String(st.minpct) : '';
  verifyStudentCodeBatch();
}



/* ==================== CHANGEMENT DE CLASSE DIRECT DANS LES JEUX & DUEL TBI (v188) ==================== */
function closeGamesClassMenus() {
  ['gamesClassPopover', 'duelClassPopover'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  });
}

function toggleGamesClassMenu(popId, ev) {
  if (ev) ev.stopPropagation();
  const pop = document.getElementById(popId);
  if (!pop) return;
  const wasOpen = pop.classList.contains('open');
  closeGamesClassMenus();
  if (wasOpen) return;

  const entries = Object.entries(appState.classes || {});
  pop.innerHTML = `
    <div class="class-popover-title">Changer de classe active</div>
    ${entries.map(([cid, c]) => {
      const active = cid === appState.activeClassId;
      const nb = Array.isArray(c.students) ? c.students.length : 0;
      return `<button type="button" class="class-popover-item ${active ? 'is-featured' : ''}" onclick="selectActiveClassFromGames('${cid}')">
        <span>${active ? '✓ ' : ''}👥 ${escapeHtml(c.name)}</span>
        <span style="font-size:0.72rem; opacity:0.78;">${nb} él.</span>
      </button>`;
    }).join('')}`;
  pop.classList.add('open');
}

function selectActiveClassFromGames(classId) {
  closeGamesClassMenus();
  if (!classId || !appState.classes || !appState.classes[classId]) return;
  appState.activeClassId = classId;
  saveAppState();
  const cls = getActiveClass();

  const gp = document.getElementById('gamesClassPill');
  if (gp) gp.textContent = `👥 ${cls.name} ▾`;
  const dp = document.getElementById('duelClassPill');
  if (dp) dp.textContent = `👥 ${cls.name} ▾`;

  if (typeof updateSessionClassBadge === 'function') updateSessionClassBadge();
  if (typeof renderHub === 'function') renderHub();
  if (typeof renderScoreboard === 'function') renderScoreboard();

  const gamesOpen = document.getElementById('gamesOverlay') && document.getElementById('gamesOverlay').classList.contains('open');
  const duelOpen = document.getElementById('duelOverlay') && document.getElementById('duelOverlay').classList.contains('open');
  if (gamesOpen && typeof switchGamesTab === 'function') switchGamesTab(gamesActiveTab || 'morpion');
  if (duelOpen && typeof renderDuelUI === 'function') renderDuelUI();
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#gamesClassWrap') && !e.target.closest('#duelClassWrap')) {
    closeGamesClassMenus();
  }
});

function selectTbiGameCat(catId) {
  const firstByCat = { strategy: 'morpion', speed: 'rally', puzzle: 'pixelart', chapitres: 'defis_hub' };
  const target = firstByCat[catId] || 'morpion';
  switchGamesTab(target);
}


/* ==================== HISTORIQUE DU VÉRIFICATEUR DE CODES PRONOTE (v201) ==================== */
const CODE_HIST_KEY = 'ph_maths4e_verified_codes_hist_v1';

function loadVerifiedCodeHist() {
  try {
    const raw = localStorage.getItem(CODE_HIST_KEY);
    if (raw) { const arr = JSON.parse(raw); if (Array.isArray(arr)) return arr; }
  } catch (e) {}
  return [];
}

function saveVerifiedCodeHist(arr) {
  try { localStorage.setItem(CODE_HIST_KEY, JSON.stringify((arr || []).slice(0, 150))); } catch (e) {}
}

function recordVerifiedCodeHist(parsed, rawCode) {
  if (!parsed || !parsed.valid) return;
  const hist = loadVerifiedCodeHist();
  const code = String(rawCode || '').trim().toUpperCase();
  const already = hist.some(x => x.code === code);
  if (!already) {
    const clsName = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';
    hist.unshift({
      code,
      cls: clsName,
      exCode: parsed.exCode || (parsed.kind === 'obj' ? 'OBJ' : 'EX'),
      exLabel: parsed.exLabel || '',
      score: `${parsed.okCount} (${parsed.pct}%)`,
      date: parsed.dateFmt || new Date().toLocaleDateString('fr-FR'),
      ts: Date.now()
    });
    saveVerifiedCodeHist(hist);
  }
  renderVerifiedCodeHist();
}

function clearVerifiedCodeHist() {
  saveVerifiedCodeHist([]);
  renderVerifiedCodeHist();
}

function renderVerifiedCodeHist() {
  const box = document.getElementById('codeVerifierHistory');
  if (!box) return;
  const hist = loadVerifiedCodeHist();
  if (!hist.length) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML = `
    <div style="margin-top:10px; border-top:1.5px solid var(--border-color, #e2e8f0); padding-top:10px; display:flex; flex-direction:column; gap:6px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <strong style="font-size:0.82rem; color:var(--text-main, #0f172a);">📋 Historique des codes vérifiés (${hist.length})</strong>
        <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.74rem;" onclick="clearVerifiedCodeHist()">🗑️ Vider</button>
      </div>
      <div style="max-height:170px; overflow-y:auto; display:flex; flex-direction:column; gap:4px;">
        ${hist.slice(0, 25).map(it => `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; background:var(--bg-subtle, #f8fafc); border:1px solid var(--border-color, #e2e8f0); border-radius:8px; padding:5px 9px; font-size:0.76rem;">
            <span><strong>[${escapeHtml(it.cls)}]</strong> ${escapeHtml(it.exLabel)} — <strong>${escapeHtml(it.score)}</strong></span>
            <span style="font-family:monospace; color:#475569;">${escapeHtml(it.code)} • ${escapeHtml(it.date)}</span>
          </div>`).join('')}
      </div>
    </div>`;
}
window.clearVerifiedCodeHist = clearVerifiedCodeHist;
window.renderVerifiedCodeHist = renderVerifiedCodeHist;

/* ==================== CATALOGUE VISUEL « 🎯 DÉFIS & ESCAPE (14) » AU COIN JEUX TBI (v305 -> v308) ==================== */
function renderTbiDefisHubUI() {
  const c = document.getElementById('gamesContainer');
  if (!c) return;
  const groups = [
    {
      title: '🌋 Aventures, Buzzer & Ateliers TBI (8)',
      accent: '#ea580c',
      items: [
        { ico: '🌋', title: 'Escape Game : Piton de la Fournaise', desc: '6 balises (ou 4 Express) • code secret + diplôme PDF', fn: "closeGamesModal(); window.PH_ESCAPE_267 && window.PH_ESCAPE_267.open('full');" },
        { ico: '🌀', title: 'Escape Game Ép. 2 : Mafate & Lagon', desc: '6 balises Cyclone (Thalès, Cosinus, Volumes, Probas, Stats, Scratch)', fn: "closeGamesModal(); window.PH_ESCAPE_MAFATE_330 && window.PH_ESCAPE_MAFATE_330.open('full');" },
        { ico: '🟩', title: 'Motus Maths 4e (Mot du jour)', desc: '42 mots de vocabulaire • clavier AZERTY • 0 spoiler EN', fn: "closeGamesModal(); window.PH_MOTUS_281 && window.PH_MOTUS_281.openTbi('daily');" },
        { ico: '🚨', title: 'Grand Quiz Buzzer Multi-Îlots', desc: 'Plateau TV 2 à 6 équipes • touches 1–6 • Vol & Joker ×2', fn: "closeGamesModal(); window.PH_BUZZER_340 && window.PH_BUZZER_340.open();" },
        { ico: '⚡', title: 'Sprint des 24 Formules 4e', desc: '60 s chrono sur les 19 chapitres + Formulaire A4', fn: "closeGamesModal(); window.PH_FORMULES_345 && window.PH_FORMULES_345.openTbi('sprint');" },
        { ico: '📐', title: 'Constructions Règle & Compas', desc: '6 animations pas-à-pas + Quiz d’instruments + Fiche A4', fn: "closeGamesModal(); window.PH_GEO_CONST_350 && window.PH_GEO_CONST_350.openTbi('demo');" },
        { ico: '🎓', title: 'Passerelle 4e → 3e / Brevet', desc: '6 grands problèmes croisant 3 chapitres (+ 🇬🇧 DNL)', fn: "closeGamesModal(); window.PH_PASSERELLE_340 && window.PH_PASSERELLE_340.openTbi(0);" },
        { ico: '⚔️', title: 'Duel Local Duo (2 Joueurs)', desc: 'Écran scindé 180° tablette ou côte-à-côte au TBI', fn: "closeGamesModal(); window.PH_V245 && window.PH_V245.openDuo();" }
      ]
    },
    {
      title: '🎯 Défis Interactifs par Chapitre (19 / 19 — 100 % Programme 4e + 🇬🇧 DNL)',
      accent: '#4f46e5',
      items: [
        { ico: '📊', title: 'Ch. 1 — Proportionnalité & %', desc: 'Produit en croix SVG, évolutions %, ratios a:b & échelles', fn: "closeGamesModal(); window.PH_PROP_325 && window.PH_PROP_325.openTbi('mix');" },
        { ico: '📐', title: 'Ch. 2 — Pythagore & Réciproque', desc: 'Égalité, hypoténuse (+), côté droit (−) & réciproque SVG', fn: "closeGamesModal(); window.PH_PYTHAGORE_325 && window.PH_PYTHAGORE_325.openTbi('mix');" },
        { ico: '±', title: 'Ch. 3 — Nombres Relatifs', desc: 'Droite graduée SVG, signes, priorités & programmes', fn: "closeGamesModal(); window.PH_RELATIFS_325 && window.PH_RELATIFS_325.openTbi('mix');" },
        { ico: '🃏', title: 'Ch. 4 — Bataille de Fractions', desc: 'Comparer 2 fractions (barres SVG synchronisées & négatifs)', fn: "closeGamesModal(); window.PH_BAT_FRAC && window.PH_BAT_FRAC.openTbi(2);" },
        { ico: '🔤', title: 'Ch. 5 — Littéral & Équations', desc: 'Réduire, développer k(a+b), tester & résoudre (balance SVG)', fn: "closeGamesModal(); window.PH_LITTERAL_325 && window.PH_LITTERAL_325.openTbi('mix');" },
        { ico: '⚡', title: 'Ch. 6 — Puissances & Scient.', desc: 'Signes (−3)², règles 10ⁿ, notation scientifique & préfixes SI', fn: "closeGamesModal(); window.PH_PUISSANCES_320 && window.PH_PUISSANCES_320.openTbi('mix');" },
        { ico: '🔺', title: 'Ch. 7 — Thalès & Réciproque', desc: '3 rapports égaux, emboîtée, papillon & parallélisme', fn: "closeGamesModal(); window.PH_THALES_325 && window.PH_THALES_325.openTbi('mix');" },
        { ico: '📊', title: 'Ch. 8 — Statistiques & 360°', desc: 'Moyenne pondérée, médiane, étendue, camembert & bâtons', fn: "closeGamesModal(); window.PH_STATS_308 && window.PH_STATS_308.openTbi('mix');" },
        { ico: '🎲', title: 'Ch. 9 — Probabilités (BO 2026)', desc: 'Urne SVG, contraire 1−p(A), 2 épreuves & A∩B / A∪B', fn: "closeGamesModal(); window.PH_PROBAS_304 && window.PH_PROBAS_304.openTbi('mix');" },
        { ico: '📦', title: 'Ch. 10 — Espace & Volumes', desc: 'Solides ÷3, conversions dm³⇄L, rapport k³ & patrons 3D', fn: "closeGamesModal(); window.PH_VOLUMES_304 && window.PH_VOLUMES_304.openTbi('mix');" },
        { ico: '📐', title: 'Ch. 11 — Cosinus & Trigo', desc: 'Côtés (4 orientations), formule cos(α), longueur & arccos', fn: "closeGamesModal(); window.PH_COSINUS_320 && window.PH_COSINUS_320.openTbi('mix');" },
        { ico: '📍', title: 'Ch. 12 — Repérage & Transf.', desc: 'Clic direct sur repère : points, symétries & translation', fn: "closeGamesModal(); window.PH_REPERAGE_278 && window.PH_REPERAGE_278.openTbi('mix');" },
        { ico: '🚗', title: 'Ch. 13 — Vitesse & Durées', desc: 'Durées décimales, triangle v/d/t, m/s⇄km/h & débit/kWh', fn: "closeGamesModal(); window.PH_VITESSE_300 && window.PH_VITESSE_300.openTbi('mix');" },
        { ico: '🔢', title: 'Ch. 14 — Arithmétique & Premiers', desc: 'Premiers (51/57/91), décomposition, PGCD & engrenages PPCM', fn: "closeGamesModal(); window.PH_ARITH_312 && window.PH_ARITH_312.openTbi('mix');" },
        { ico: '🧩', title: 'Ch. 15 — Triangles Égaux', desc: 'Cas CCC / CAC / ACA, pièges AAA/CCA & côté commun', fn: "closeGamesModal(); window.PH_TRIANGLES_300 && window.PH_TRIANGLES_300.openTbi('mix');" },
        { ico: '📈', title: 'Ch. 16 — Notion de Fonction', desc: 'Tableau, formule, lecture graphique cliquable & tracé', fn: "closeGamesModal(); window.PH_FONCTIONS_294 && window.PH_FONCTIONS_294.openTbi('mix');" },
        { ico: '⭕', title: 'Ch. 17 — Cercle & Milieux', desc: 'Triangle inscrit, rayon, droite des milieux & cocycliques', fn: "closeGamesModal(); window.PH_CERCLE_294 && window.PH_CERCLE_294.openTbi('mix');" },
        { ico: '🐢', title: 'Ch. 18 — Scratch Tortue', desc: '8 défis géométriques animés avec angle extérieur en direct', fn: "closeGamesModal(); window.PH_SCRATCH_TURTLE && window.PH_SCRATCH_TURTLE.openTbi();" },
        { ico: '🧱', title: 'Ch. 19 — Modèles en Barres', desc: 'Méthode Singapour guidée en 2 étapes (4 familles)', fn: "closeGamesModal(); window.PH_BARRES_290 && window.PH_BARRES_290.openTbi('mix');" }
      ]
    }
  ];

  c.innerHTML = `<div class="games-wrap">
    ${groups.map(g => `
      <div class="tbi-defis-hub-sec" style="border-top:4px solid ${g.accent};">
        <div class="tbi-defis-hub-title">${g.title}</div>
        <div class="tbi-defis-hub-grid">
          ${g.items.map(it => `
            <button type="button" class="tbi-defis-hub-card" onclick="${it.fn}">
              <span class="tbi-dh-ico">${it.ico}</span>
              <div>
                <div class="tbi-dh-name">${it.title}</div>
                <div class="tbi-dh-desc">${it.desc}</div>
              </div>
            </button>`).join('')}
        </div>
      </div>`).join('')}
  </div>`;
}
window.renderTbiDefisHubUI = renderTbiDefisHubUI;
