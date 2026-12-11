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
  const stBadgeStyle = (st) => {
    if (st === 'red') return 'background:#fee2e2; border-color:#ef4444; color:#991b1b;';
    if (st === 'orange') return 'background:#fef3c7; border-color:#f59e0b; color:#92400e;';
    if (st === 'green') return 'background:#dcfce7; border-color:#22c55e; color:#166534;';
    return 'background:#fff; border-color:#cbd5e1; color:#334155;';
  };

  const remediationBanner = toFixCount > 0 ? `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; padding:8px 12px; background:#fef2f2; border:1.5px solid #fca5a5; border-radius:9px;">
      <span style="font-size:0.82rem; font-weight:800; color:#991b1b;">
        🎯 Suivi ${escapeHtml(cls.name)} : ${counts.red.length} 🔴 fragile${counts.red.length > 1 ? 's' : ''} • ${counts.orange.length} 🟠 en cours • ${counts.green.length} 🟢 acquis
      </span>
      <button type="button" class="btn btn-pdf" style="padding:5px 11px; font-size:0.8rem;" onclick="launchRemediationFlash(true)">⚡ Lancer Flash remédiation (${toFixCount})</button>
    </div>` : '';

  let innerHtml = '';
  if (!isCustom) {
    innerHtml = `
      ${remediationBanner}
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="font-size:0.82rem; font-weight:700; color:var(--slate-800);">Choisis la période de la progression :</span>
        ${flashState.autoPeriod !== 'all' ? `
          <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.82rem; font-weight:700; cursor:pointer; color:var(--slate-800);">
            <input type="checkbox" ${flashState.autoIncludePrev ? 'checked' : ''} onchange="setFlashConfig('autoIncludePrev', this.checked)">
            Inclure aussi les périodes précédentes (réactivation spiralée)
          </label>` : ''}
      </div>
      <div class="flash-pill-row">
        ${pBtns.map(p => `<button class="flash-pill ${flashState.autoPeriod === p.id ? 'selected' : ''}" onclick="setFlashConfig('autoPeriod', '${p.id}')">${p.label}</button>`).join('')}
      </div>
      <div style="font-size:0.82rem; color:var(--text-secondary); line-height:1.5;">
        <strong>${list.length} items actifs :</strong> ${list.map(it => {
          const st = getAutoItemStatus(it.n, cls);
          return `<span title="${it.title.replace(/"/g, '&quot;')}" style="display:inline-block; border:1.5px solid; border-radius:6px; padding:1px 7px; margin:2px; font-weight:800; cursor:help; ${stBadgeStyle(st)}">#${it.n}</span>`;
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
        <span style="font-size:0.84rem; font-weight:800; color:${selSet.size > 0 ? 'var(--green-700)' : '#b91c1c'};">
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
    <div class="flash-option-group" style="background:#eef2ff; border-color:#c7d2fe;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <span class="flash-option-label" style="color:var(--indigo-700);">🎯 39 Automatismes 4e (numéros alignés sur ton fichier de suivi)</span>
        <div style="display:inline-flex; background:#ffffff; border:1.5px solid #c7d2fe; border-radius:9px; padding:3px; gap:3px;">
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
          return `<div class="flash-option-group" style="background:#f0fdf4; border-color:#86efac;">
            <span class="flash-option-label" style="color:#15803d;">🌀 Réactivation spiralée automatique (${escapeHtml(cls.name)})</span>
            <div style="font-size:0.88rem; color:#14532d; font-weight:700;">
              Composition de la série : <strong>${chN} question${chN > 1 ? 's' : ''} du chapitre actif</strong> + <strong>${recN} rappel${recN > 1 ? 's' : ''} spiralé${recN > 1 ? 's' : ''}</strong>
              (${fragN > 0 ? `priorité aux <strong>${fragN} automatisme${fragN > 1 ? 's' : ''} 🔴/🟠</strong> et aux chapitres déjà vus` : 'piochés dans les chapitres déjà vus et les automatismes de la période'}).
            </div>
          </div>`;
        })() : ''}

        <div class="flash-summary-banner">
          <div style="font-size:0.95rem; font-weight:700; color:var(--indigo-700);">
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
        <h2 style="margin:0; font-size:1.3rem; color:var(--text-main);">✅ Correction des Questions Flash <span style="font-size:0.88rem; color:var(--indigo-700); font-weight:800;">(${escapeHtml(cls.name)})</span></h2>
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
                <div style="font-size:0.75rem; font-weight:800; color:var(--indigo-700); text-transform:uppercase; margin-bottom:2px;">${q.category}</div>
                <div>${q.question}</div>
              </div>
            </div>
            <div class="flash-review-a">
              ${isRev ? `
                <span class="ans-value" style="font-size:1.15rem;">${q.answer}</span>
                ${q.detail ? `<span style="font-size:0.86rem; color:var(--text-secondary); font-weight:600;">${q.detail}</span>` : ''}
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
          <strong style="font-size:1.12rem; color:var(--text-main);">${item.title}</strong>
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
          <div class="err-reflexe-box">💡 Réflexe à retenir : ${item.reflexe}</div>
        </div>` : ''}
    </div>`;
}



/* ==================== LABO D'ANIMATIONS VISUELLES (4 MODULES) ==================== */
let vlabTab = 'equations';

const vlabState = {
  equations: { a: 3, b: 5, c: 20, step: 0 },
  relatifs: { a: -3, op: '+', b: 5, step: 0 },
  pow10: { numStr: '4,25', exp: 2, step: 0 },
  fractions: { n1: 1, d1: 2, n2: 1, d2: 3, step: 0 },
  pythagore: { tripleIdx: 0, step: 0 },
  thales: { k: 0.5, ab: 10, ac: 8, bc: 6 },
  distrib: { k: 3, b: 4, step: 0 },
  prop: { mode: 'prop', step: 3 },
  cosinus: { angle: 40, hyp: 10 },
  transfo: { mode: 'translation', t: 0 },
  stats: { values: [8, 14, 11, 16, 11], sorted: false },
  probas: { red: 3, blue: 2, totalDraws: 0, redDraws: 0, lastColor: null },
  fonctions: { curveIdx: 0, mode: 'image', xVal: 2, yVal: 1 }
};

function openVisualLab(forceTab = null) {
  let target = forceTab;
  if (!target) {
    if (activeChapterId === 'calcul-litteral-equations') target = 'equations';
    else if (activeChapterId === 'modeles-en-barres') target = 'barres';
    else if (activeChapterId === 'nombres-relatifs') target = 'relatifs';
    else if (activeChapterId === 'puissances') target = 'pow10';
    else if (activeChapterId === 'fractions') target = 'fractions';
    else if (activeChapterId === 'pythagore') target = 'pythagore';
    else if (activeChapterId === 'thales') target = 'thales';
    else if (activeChapterId === 'produit-en-croix' || activeChapterId === 'grandeurs-composees') target = 'prop';
    else if (activeChapterId === 'notion-fonction') target = 'fonctions';
    else if (activeChapterId === 'cosinus') target = 'cosinus';
    else if (activeChapterId === 'transformations') target = 'transfo';
    else if (activeChapterId === 'statistiques') target = 'stats';
    else if (activeChapterId === 'probabilites') target = 'probas';
    else if (activeChapterId === 'espace-volumes') target = 'volumes';
    else if (activeChapterId === 'arithmetique') target = 'eratosthene';
    else if (activeChapterId === 'milieux-cercle-circonscrit' || activeChapterId === 'triangles-egaux') target = 'cercle';
    else if (activeChapterId === 'pensee-informatique-scratch') target = 'scratch';
    else target = vlabTab || 'equations';
  }
  vlabTab = target;
  document.getElementById('visualLabModal').classList.add('open');
  switchVisualLabTab(target);
}

function closeVisualLab() {
  document.getElementById('visualLabModal').classList.remove('open');
}

function switchVisualLabTab(tab) {
  vlabTab = tab;
  document.querySelectorAll('#visualLabTabs .modal-tab').forEach(b => b.classList.toggle('active', b.dataset.vlab === tab));
  renderVisualLab();
}

function renderVisualLab() {
  if (vlabTab === 'equations') renderVLabEquations();
  else if (vlabTab === 'relatifs') renderVLabRelatifs();
  else if (vlabTab === 'pow10') renderVLabPow10();
  else if (vlabTab === 'fractions') renderVLabFractions();
  else if (vlabTab === 'pythagore') renderVLabPythagore();
  else if (vlabTab === 'thales') renderVLabThales();
  else if (vlabTab === 'distrib') renderVLabDistrib();
  else if (vlabTab === 'prop') renderVLabProp();
  else if (vlabTab === 'cosinus') renderVLabCosinus();
  else if (vlabTab === 'transfo') renderVLabTransfo();
  else if (vlabTab === 'stats') renderVLabStats();
  else if (vlabTab === 'probas') renderVLabProbas();
  else if (vlabTab === 'fonctions') renderVLabFonctions();
  else if (vlabTab === 'volumes') renderVLabVolumes();
  else if (vlabTab === 'eratosthene') renderVLabEratosthene();
  else if (vlabTab === 'cercle') renderVLabCercle();
  else if (vlabTab === 'scratch') renderVLabScratch();
  else if (vlabTab === 'barres') renderVLabBarres();
}

/* ---------- 13. FONCTIONS (Lecture graphique interactive : image & antécédents) ---------- */
const VLAB_FUNC_CURVES = [
  {
    name: 'f(x) = 0,5x² − 1',
    fn: (x) => 0.5 * x * x - 1,
    xChoices: [-3, -2, -1, 0, 1, 2, 3],
    yChoices: [-2, -1, 1, 3.5],
    antecedents: (y) => {
      const v = 2 * (y + 1);
      if (v < -1e-9) return [];
      if (Math.abs(v) < 1e-9) return [0];
      const r = Math.round(Math.sqrt(v) * 100) / 100;
      return [-r, r];
    }
  },
  {
    name: 'g(x) = −0,5x² + 3',
    fn: (x) => -0.5 * x * x + 3,
    xChoices: [-3, -2, -1, 0, 1, 2, 3],
    yChoices: [-1.5, 1, 3, 4],
    antecedents: (y) => {
      const v = 2 * (3 - y);
      if (v < -1e-9) return [];
      if (Math.abs(v) < 1e-9) return [0];
      const r = Math.round(Math.sqrt(v) * 100) / 100;
      return [-r, r];
    }
  },
  {
    name: 'h(x) = x + 1',
    fn: (x) => x + 1,
    xChoices: [-3, -2, -1, 0, 1, 2, 3],
    yChoices: [-2, 0, 2, 4],
    antecedents: (y) => [Math.round((y - 1) * 100) / 100]
  }
];

function vlabFuncSetCurve(idx) {
  const c = VLAB_FUNC_CURVES[idx] || VLAB_FUNC_CURVES[0];
  vlabState.fonctions.curveIdx = idx;
  vlabState.fonctions.xVal = 2;
  vlabState.fonctions.yVal = c.yChoices[2] !== undefined ? c.yChoices[2] : 1;
  renderVLabFonctions();
}

function vlabFuncSetMode(m) {
  vlabState.fonctions.mode = m;
  renderVLabFonctions();
}

function vlabFuncSetX(x) {
  vlabState.fonctions.mode = 'image';
  vlabState.fonctions.xVal = Number(x);
  playPickerTone(540, 0.08, 0.4);
  renderVLabFonctions();
}

function vlabFuncSetY(y) {
  vlabState.fonctions.mode = 'antecedent';
  vlabState.fonctions.yVal = Number(y);
  playPickerTone(620, 0.08, 0.4);
  renderVLabFonctions();
}

function renderVLabFonctions() {
  const st = vlabState.fonctions;
  const curve = VLAB_FUNC_CURVES[st.curveIdx] || VLAB_FUNC_CURVES[0];
  const W = 680, H = 310;
  const xMin = -4, xMax = 4, yMin = -3, yMax = 5;
  const padL = 44, padR = 24, padT = 20, padB = 34;
  const sx = (x) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  let gridSvg = '';
  for (let gx = xMin; gx <= xMax; gx++) {
    const px = sx(gx);
    gridSvg += `<line x1="${px}" y1="${padT}" x2="${px}" y2="${H - padB}" stroke="${gx === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gx === 0 ? 2.2 : 1}"/>`;
    if (gx !== 0) gridSvg += `<text x="${px}" y="${sy(0) + 16}" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">${gx}</text>`;
  }
  for (let gy = yMin; gy <= yMax; gy++) {
    const py = sy(gy);
    gridSvg += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="${gy === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gy === 0 ? 2.2 : 1}"/>`;
    if (gy !== 0) gridSvg += `<text x="${sx(0) - 8}" y="${py + 4}" text-anchor="end" font-size="11" font-weight="700" fill="#475569">${gy}</text>`;
  }
  gridSvg += `<text x="${W - padR + 4}" y="${sy(0) + 4}" font-size="12" font-weight="900" fill="#0f172a">x</text>`;
  gridSvg += `<text x="${sx(0) + 8}" y="${padT + 8}" font-size="12" font-weight="900" fill="#0f172a">y</text>`;
  gridSvg += `<text x="${sx(0) - 8}" y="${sy(0) + 15}" text-anchor="end" font-size="11" font-weight="900" fill="#0f172a">0</text>`;

  // Smooth curve path
  let pts = [];
  for (let t = xMin; t <= xMax + 0.001; t += 0.1) {
    const y = curve.fn(t);
    if (y >= yMin - 0.5 && y <= yMax + 0.5) {
      pts.push(`${sx(t).toFixed(1)},${sy(y).toFixed(1)}`);
    }
  }
  const curveSvg = `<polyline points="${pts.join(' ')}" fill="none" stroke="#4f46e5" stroke-width="3.5" stroke-linecap="round"/>`;

  let overlaySvg = '';
  let explainHtml = '';
  if (st.mode === 'image') {
    const x = st.xVal;
    const y = Math.round(curve.fn(x) * 100) / 100;
    const px = sx(x), py = sy(y), x0 = sx(0), y0 = sy(0);
    overlaySvg += `<line x1="${px}" y1="${y0}" x2="${px}" y2="${py}" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="6,4"/>`;
    overlaySvg += `<line x1="${px}" y1="${py}" x2="${x0}" y2="${py}" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="6,4"/>`;
    overlaySvg += `<circle cx="${px}" cy="${y0}" r="5" fill="#2563eb"/>`;
    overlaySvg += `<circle cx="${px}" cy="${py}" r="6.5" fill="#4f46e5" stroke="#fff" stroke-width="2"/>`;
    overlaySvg += `<circle cx="${x0}" cy="${py}" r="5.5" fill="#16a34a"/>`;
    overlaySvg += `<text x="${px}" y="${y0 + (y >= 0 ? 28 : -10)}" text-anchor="middle" font-size="12" font-weight="900" fill="#1d4ed8">x = ${fmtFr(x)}</text>`;
    overlaySvg += `<text x="${x0 + (x >= 0 ? -12 : 12)}" y="${py - 8}" text-anchor="${x >= 0 ? 'end' : 'start'}" font-size="12" font-weight="900" fill="#15803d">y = ${fmtFr(y)}</text>`;
    explainHtml = `📘 <strong>Lire une image :</strong> on part de <strong style="color:#1d4ed8;">x = ${fmtFr(x)}</strong> sur l'axe horizontal (abscisses), on rejoint la courbe verticalement, puis on lit horizontalement sur l'axe vertical (ordonnées) : <strong style="color:#15803d;">l'image de ${fmtFr(x)} est ${fmtFr(y)}</strong>.`;
  } else {
    const y = st.yVal;
    const py = sy(y), x0 = sx(0), y0 = sy(0);
    const ants = curve.antecedents(y).filter(a => a >= xMin && a <= xMax);
    overlaySvg += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="7,4"/>`;
    overlaySvg += `<circle cx="${x0}" cy="${py}" r="5.5" fill="#dc2626"/>`;
    ants.forEach(a => {
      const px = sx(a);
      overlaySvg += `<line x1="${px}" y1="${py}" x2="${px}" y2="${y0}" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="6,4"/>`;
      overlaySvg += `<circle cx="${px}" cy="${py}" r="6.5" fill="#dc2626" stroke="#fff" stroke-width="2"/>`;
      overlaySvg += `<circle cx="${px}" cy="${y0}" r="5.5" fill="#16a34a"/>`;
      overlaySvg += `<text x="${px}" y="${y0 + 28}" text-anchor="middle" font-size="12" font-weight="900" fill="#15803d">${fmtFr(a)}</text>`;
    });
    if (ants.length === 0) {
      explainHtml = `🔍 <strong>Lire les antécédents de ${fmtFr(y)} :</strong> la droite horizontale <strong style="color:#dc2626;">y = ${fmtFr(y)}</strong> ne coupe pas la courbe ⇒ <strong>${fmtFr(y)} n'a aucun antécédent</strong> par cette fonction.`;
    } else {
      explainHtml = `🔍 <strong>Lire les antécédents de ${fmtFr(y)} :</strong> on trace la droite horizontale <strong style="color:#dc2626;">y = ${fmtFr(y)}</strong>, puis on redescend vers l'axe des abscisses à chaque point d'intersection ⇒ <strong>${ants.length} antécédent${ants.length > 1 ? 's' : ''} : ${ants.map(fmtFr).join(' et ')}</strong>.`;
    }
  }

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
        <span style="font-size:0.82rem; font-weight:800; color:#475569;">Courbe :</span>
        ${VLAB_FUNC_CURVES.map((c, i) => `<button type="button" class="btn ${st.curveIdx === i ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.8rem;" onclick="vlabFuncSetCurve(${i})">${c.name}</button>`).join('')}
      </div>
      <div style="display:inline-flex; gap:4px; background:#e2e8f0; padding:3px; border-radius:9px;">
        <button type="button" class="btn ${st.mode === 'image' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.8rem;" onclick="vlabFuncSetMode('image')">🔵 Lire une image</button>
        <button type="button" class="btn ${st.mode === 'antecedent' ? 'btn-pdf' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.8rem;" onclick="vlabFuncSetMode('antecedent')">🔴 Lire les antécédents</button>
      </div>
    </div>

    <div class="vlab-stage" style="padding:14px 16px;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:6px;">
        ${st.mode === 'image'
          ? `<span style="font-size:0.84rem; font-weight:800; color:#1d4ed8;">Choisir x :</span>` + curve.xChoices.map(xv => `<button type="button" class="btn ${st.xVal === xv ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.82rem;" onclick="vlabFuncSetX(${xv})">x = ${fmtFr(xv)}</button>`).join('')
          : `<span style="font-size:0.84rem; font-weight:800; color:#dc2626;">Choisir y :</span>` + curve.yChoices.map(yv => `<button type="button" class="btn ${st.yVal === yv ? 'btn-pdf' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.82rem;" onclick="vlabFuncSetY(${yv})">y = ${fmtFr(yv)}</button>`).join('')
        }
      </div>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-height:300px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Courbe représentative">
        ${gridSvg}
        ${curveSvg}
        ${overlaySvg}
      </svg>
      <div class="vlab-explain">${explainHtml}</div>
    </div>`;
}

/* ---------- 1. ÉQUATIONS (Balance visuelle ax + b = c) ---------- */
function vlabEqUpdate() {
  const a = Math.max(1, Math.min(8, parseInt(document.getElementById('vEqA').value, 10) || 2));
  const b = Math.max(-15, Math.min(15, parseInt(document.getElementById('vEqB').value, 10) || 0));
  const c = Math.max(-30, Math.min(60, parseInt(document.getElementById('vEqC').value, 10) || 10));
  vlabState.equations = { a, b, c, step: 0 };
  renderVLabEquations();
}

function vlabEqRandom() {
  const a = pick([2, 3, 4, 5]);
  const xSol = randInt(2, 9);
  const b = pick([-7, -5, -4, -3, 3, 4, 5, 6, 8]);
  vlabState.equations = { a, b, c: a * xSol + b, step: 0 };
  renderVLabEquations();
}

function vlabEqStep(delta) {
  const st = vlabState.equations;
  st.step = Math.max(0, Math.min(3, st.step + delta));
  if (st.step === 3) playPickerWinner();
  else playPickerTone(440 + st.step * 110, 0.09, 0.45);
  renderVLabEquations();
}

function renderVLabEquations() {
  const { a, b, c, step } = vlabState.equations;
  const rhsAfterB = c - b;
  const xSol = rhsAfterB / a;
  const bSign = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
  const invBOp = b >= 0 ? `− ${b}` : `+ ${Math.abs(b)}`;
  const xBlocks = Array.from({ length: a }, () => `<span class="vlab-x-block">${xVar()}</span>`).join('');

  let leftPan = '', rightPan = '', eqLine = '', explain = '';
  if (step === 0) {
    leftPan = `${xBlocks}${b !== 0 ? `<span class="vlab-unit-block ${b < 0 ? 'neg' : ''}">${bSign}</span>` : ''}`;
    rightPan = `<span class="vlab-unit-block ${c < 0 ? 'neg' : ''}">${c}</span>`;
    eqLine = `${a}${xVar()} ${b !== 0 ? bSign : ''} = ${c}`;
    explain = `La balance est en équilibre : ce qui est à gauche vaut exactement ce qui est à droite. Objectif : isoler un seul <strong>${xVar()}</strong> !`;
  } else if (step === 1) {
    leftPan = `${xBlocks}${b !== 0 ? `<span class="vlab-unit-block ${b < 0 ? 'neg' : ''}" style="opacity:0.45; text-decoration:line-through;">${bSign}</span><span class="vlab-op-pill">${invBOp}</span>` : ''}`;
    rightPan = `<span class="vlab-unit-block ${c < 0 ? 'neg' : ''}">${c}</span><span class="vlab-op-pill">${invBOp}</span>`;
    eqLine = `${a}${xVar()} ${b !== 0 ? `${bSign} <strong style="color:#dc2626;">${invBOp}</strong>` : ''} = ${c} ${b !== 0 ? `<strong style="color:#dc2626;">${invBOp}</strong>` : ''}`;
    explain = b !== 0
      ? `Étape 1 : On fait <strong>${invBOp}</strong> des <strong>deux côtés</strong> pour éliminer le nombre seul tout en gardant l'équilibre !`
      : `Il n'y a pas de nombre seul à côté de ${a}${xVar()}, on passe directement à la division.`;
  } else if (step === 2) {
    leftPan = `${xBlocks}<span class="vlab-op-pill" style="background:#0f766e;">÷ ${a}</span>`;
    rightPan = `<span class="vlab-unit-block ${rhsAfterB < 0 ? 'neg' : ''}">${rhsAfterB}</span><span class="vlab-op-pill" style="background:#0f766e;">÷ ${a}</span>`;
    eqLine = `${a}${xVar()} = ${rhsAfterB} &nbsp;⇒&nbsp; ${frac(`${a}${xVar()}`, String(a))} = ${frac(String(rhsAfterB), String(a))}`;
    explain = `Étape 2 : ${a} blocs ${xVar()} valent <strong>${rhsAfterB}</strong>. On <strong>divise par ${a}</strong> des deux côtés pour trouver la valeur d'un seul ${xVar()}.`;
  } else {
    leftPan = `<span class="vlab-x-block" style="background:#16a34a;">${xVar()}</span>`;
    rightPan = `<span class="vlab-unit-block" style="background:#dcfce7; border-color:#16a34a; color:#14532d; font-size:1.3rem;">${fmtFr(xSol)}</span>`;
    eqLine = `${xVar()} = <span class="ans-value">${fmtFr(xSol)}</span>`;
    explain = `✅ Solution trouvée : <strong>${xVar()} = ${fmtFr(xSol)}</strong> &nbsp;•&nbsp; Vérification : ${a} × ${fmtFr(xSol)} ${b !== 0 ? bSign : ''} = <strong>${fmtFr(a * xSol + b)}</strong> ✓`;
  }

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <input type="number" id="vEqA" class="vlab-num-in" value="${a}" min="1" max="8" onchange="vlabEqUpdate()">
        <span>${xVar()} +</span>
        <input type="number" id="vEqB" class="vlab-num-in" value="${b}" min="-15" max="15" onchange="vlabEqUpdate()">
        <span>=</span>
        <input type="number" id="vEqC" class="vlab-num-in" value="${c}" min="-30" max="60" onchange="vlabEqUpdate()">
      </div>
      <button type="button" class="btn btn-regen" onclick="vlabEqRandom()">🎲 Autre équation</button>
    </div>

    <div class="vlab-stage">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="vlab-step-badge">Étape ${step} / 3</span>
        <div style="font-size:1.35rem; font-weight:900; color:#0f172a;">${eqLine}</div>
      </div>
      <div class="vlab-balance-wrap">
        <div class="vlab-balance-pans">
          <div class="vlab-pan">${leftPan}</div>
          <div class="vlab-pan-eq">=</div>
          <div class="vlab-pan">${rightPan}</div>
        </div>
        <div style="width:76%; height:6px; background:#334155; border-radius:4px;"></div>
        <div style="width:0; height:0; border-left:18px solid transparent; border-right:18px solid transparent; border-bottom:22px solid #334155;"></div>
      </div>
      <div class="vlab-explain">${explain}</div>
    </div>

    <div class="sqrt-anim-controls">
      <button type="button" class="btn btn-secondary" onclick="vlabEqStep(-1)" ${step === 0 ? 'disabled' : ''}>← Étape préc.</button>
      <button type="button" class="btn btn-success" onclick="vlabEqStep(1)" ${step === 3 ? 'disabled' : ''}>⏭ Étape suivante</button>
      <button type="button" class="btn btn-secondary" onclick="vlabState.equations.step=0; renderVLabEquations();">↺ Recommencer</button>
    </div>`;
}

/* ---------- 2. RELATIFS (Droite graduée animée) ---------- */
function vlabRelUpdate() {
  const a = Math.max(-10, Math.min(10, parseInt(document.getElementById('vRelA').value, 10) || 0));
  const op = document.getElementById('vRelOp').value;
  const b = Math.max(-10, Math.min(10, parseInt(document.getElementById('vRelB').value, 10) || 0));
  vlabState.relatifs = { a, op, b, step: 0 };
  renderVLabRelatifs();
}

function vlabRelRandom() {
  const a = randInt(-7, 6);
  const op = pick(['+', '−']);
  let b = randInt(-7, 7);
  while (b === 0) b = randInt(-7, 7);
  const res = op === '+' ? a + b : a - b;
  if (Math.abs(res) > 10) return vlabRelRandom();
  vlabState.relatifs = { a, op, b, step: 0 };
  renderVLabRelatifs();
}

function vlabRelStep(delta) {
  const st = vlabState.relatifs;
  st.step = Math.max(0, Math.min(2, st.step + delta));
  if (st.step === 2) playPickerWinner();
  else playPickerTone(480 + st.step * 120, 0.09, 0.45);
  renderVLabRelatifs();
}

function renderVLabRelatifs() {
  const { a, op, b, step } = vlabState.relatifs;
  const effMove = op === '+' ? b : -b;
  const res = a + effMove;
  const minX = Math.min(-10, a - 1, res - 1);
  const maxX = Math.max(10, a + 1, res + 1);
  const W = 760, pad = 34;
  const xPos = (v) => pad + ((v - minX) / (maxX - minX)) * (W - 2 * pad);

  let ticks = '';
  for (let v = minX; v <= maxX; v++) {
    const x = xPos(v);
    const isZero = v === 0;
    ticks += `<line x1="${x}" y1="${isZero ? 82 : 88}" x2="${x}" y2="${isZero ? 110 : 104}" stroke="${isZero ? '#dc2626' : '#334155'}" stroke-width="${isZero ? 3 : 1.5}"/>`;
    ticks += `<text x="${x}" y="126" text-anchor="middle" font-size="${isZero ? 13 : 11}" font-weight="${isZero ? 900 : 700}" fill="${isZero ? '#dc2626' : '#334155'}">${v}</text>`;
  }

  let overlays = '';
  if (step >= 1) {
    const xa = xPos(a);
    overlays += `<circle cx="${xa}" cy="96" r="8" fill="#2563eb" stroke="#fff" stroke-width="2.5"/>`;
    overlays += `<text x="${xa}" y="72" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">Départ : ${a}</text>`;
  }
  if (step >= 2) {
    const xa = xPos(a), xr = xPos(res);
    const mid = (xa + xr) / 2;
    const arcY = 26;
    const col = effMove >= 0 ? '#16a34a' : '#dc2626';
    overlays += `<path d="M ${xa},86 Q ${mid},${arcY} ${xr},86" fill="none" stroke="${col}" stroke-width="3.5" stroke-dasharray="6,3"/>`;
    overlays += `<circle cx="${xr}" cy="96" r="9" fill="${col}" stroke="#fff" stroke-width="2.5"/>`;
    overlays += `<text x="${mid}" y="22" text-anchor="middle" font-size="13.5" font-weight="900" fill="${col}">${effMove >= 0 ? `+ ${effMove} (vers la droite →)` : `− ${Math.abs(effMove)} (← vers la gauche)`}</text>`;
    overlays += `<text x="${xr}" y="150" text-anchor="middle" font-size="14" font-weight="900" fill="${col}">Arrivée : ${res}</text>`;
  }

  const fRel = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const fOp2 = (n) => (n < 0 ? `(−${Math.abs(n)})` : String(n));
  const exprStr = `${fRel(a)} ${op} ${fOp2(b)}`;
  let explain = '';
  if (step === 0) {
    explain = op === '−'
      ? `Soustraire ${fOp2(b)}, c'est <strong>ajouter son opposé</strong> : ${fRel(a)} − ${fOp2(b)} = ${fRel(a)} + ${fOp2(-b)}. Clique sur « Étape suivante » pour placer le départ.`
      : `Addition de relatifs : on va partir de <strong>${fRel(a)}</strong>, puis se déplacer de <strong>${effMove >= 0 ? `+${effMove} vers la droite` : `−${Math.abs(effMove)} vers la gauche`}</strong>.`;
  } else if (step === 1) {
    explain = `Étape 1 : On place le point de départ sur <strong>${fRel(a)}</strong> sur la droite graduée.`;
  } else {
    explain = `✅ Étape 2 : On se déplace de <strong>${Math.abs(effMove)}</strong> unité${Math.abs(effMove) > 1 ? 's' : ''} vers la <strong>${effMove >= 0 ? 'droite (+)' : 'gauche (−)'}</strong> → On arrive sur <strong>${fRel(res)}</strong> ! Donc <strong>${exprStr} = ${fRel(res)}</strong>.`;
  }

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <input type="number" id="vRelA" class="vlab-num-in" value="${a}" min="-10" max="10" onchange="vlabRelUpdate()">
        <select id="vRelOp" class="hub-select" style="font-weight:900; font-size:1.05rem;" onchange="vlabRelUpdate()">
          <option value="+" ${op === '+' ? 'selected' : ''}>+</option>
          <option value="−" ${op === '−' ? 'selected' : ''}>−</option>
        </select>
        ${b < 0 ? '<span>(</span>' : ''}
        <input type="number" id="vRelB" class="vlab-num-in" value="${b}" min="-10" max="10" onchange="vlabRelUpdate()">
        ${b < 0 ? '<span>)</span>' : ''}
      </div>
      <button type="button" class="btn btn-regen" onclick="vlabRelRandom()">🎲 Autre calcul</button>
    </div>

    <div class="vlab-stage">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="vlab-step-badge">Étape ${step} / 2</span>
        <div style="font-size:1.35rem; font-weight:900;">${exprStr} ${step === 2 ? `= <span class="ans-value">${fRel(res)}</span>` : '= ?'}</div>
      </div>
      <svg viewBox="0 0 ${W} 162" style="width:100%; height:auto; display:block;" role="img" aria-label="Droite graduée">
        <line x1="16" y1="96" x2="${W - 16}" y2="96" stroke="#1e293b" stroke-width="2.5"/>
        <polygon points="${W - 10},96 ${W - 22},90 ${W - 22},102" fill="#1e293b"/>
        ${ticks}
        ${overlays}
      </svg>
      <div class="vlab-explain">${explain}</div>
    </div>

    <div class="sqrt-anim-controls">
      <button type="button" class="btn btn-secondary" onclick="vlabRelStep(-1)" ${step === 0 ? 'disabled' : ''}>← Étape préc.</button>
      <button type="button" class="btn btn-success" onclick="vlabRelStep(1)" ${step === 2 ? 'disabled' : ''}>⏭ Étape suivante</button>
      <button type="button" class="btn btn-secondary" onclick="vlabState.relatifs.step=0; renderVLabRelatifs();">↺ Recommencer</button>
    </div>`;
}

/* ---------- 3. PUISSANCES DE 10 (Tableau de numération glissant) ---------- */
function vlabPowUpdate() {
  const raw = (document.getElementById('vPowNum').value || '4,25').trim().replace('.', ',');
  const exp = Math.max(-4, Math.min(4, parseInt(document.getElementById('vPowExp').value, 10) || 0));
  vlabState.pow10 = { numStr: raw, exp, step: 0 };
  renderVLabPow10();
}

function vlabPowRandom() {
  const numStr = pick(['3,5', '4,25', '12,4', '0,7', '8,6', '25', '6,08']);
  const exp = pick([-3, -2, -1, 1, 2, 3]);
  vlabState.pow10 = { numStr, exp, step: 0 };
  renderVLabPow10();
}

function vlabPowStep(delta) {
  const st = vlabState.pow10;
  const maxS = Math.abs(st.exp);
  st.step = Math.max(0, Math.min(maxS, st.step + delta));
  if (st.step === maxS) playPickerWinner();
  else playPickerTone(420 + st.step * 90, 0.08, 0.45);
  renderVLabPow10();
}

function renderVLabPow10() {
  const { numStr, exp, step } = vlabState.pow10;
  const maxS = Math.abs(exp);
  const shift = exp >= 0 ? step : -step; // >0 = vers la gauche (rangs + grands), <0 = vers la droite
  const valNum = parseFloat(numStr.replace(',', '.')) || 0;
  const curVal = Number((valNum * Math.pow(10, shift)).toPrecision(12));
  const curFmt = String(curVal).replace('.', ',');

  // Colonnes de 10^5 (index 5) jusqu'à 10^-4 (index -4)
  const cols = [
    { p: 5, lbl: '100 000' }, { p: 4, lbl: '10 000' }, { p: 3, lbl: '1 000' },
    { p: 2, lbl: '100' }, { p: 1, lbl: '10' }, { p: 0, lbl: '1 (unités)' },
    { p: -1, lbl: '0,1' }, { p: -2, lbl: '0,01' }, { p: -3, lbl: '0,001' }, { p: -4, lbl: '0,0001' }
  ];

  // Extraire les chiffres de numStr avec leur rang de puissance de 10
  const clean = numStr.replace(/\s+/g, '').replace('.', ',');
  const [intP = '0', decP = ''] = clean.split(',');
  const digitMap = {};
  for (let i = 0; i < intP.length; i++) {
    const ch = intP[intP.length - 1 - i];
    if (/\d/.test(ch)) digitMap[i + shift] = { ch, moved: step > 0 };
  }
  for (let i = 0; i < decP.length; i++) {
    const ch = decP[i];
    if (/\d/.test(ch)) digitMap[-(i + 1) + shift] = { ch, moved: step > 0 };
  }

  // Compléter par des zéros entre le chiffre le plus à gauche/droite et la colonne des unités (p=0)
  const keys = Object.keys(digitMap).map(Number);
  const maxP = Math.max(0, ...keys);
  const minP = Math.min(0, ...keys);
  for (let p = minP; p <= maxP; p++) {
    if (!digitMap[p]) digitMap[p] = { ch: '0', zeroAdded: true };
  }

  const dirTxt = exp > 0
    ? `Multiplier par 10<sup>${exp}</sup> décale les chiffres de <strong>${exp} rang${exp > 1 ? 's' : ''} vers la GAUCHE</strong> (le nombre devient plus grand).`
    : (exp < 0
      ? `Multiplier par 10<sup>${exp}</sup> décale les chiffres de <strong>${Math.abs(exp)} rang${Math.abs(exp) > 1 ? 's' : ''} vers la DROITE</strong> (le nombre devient plus petit).`
      : `Multiplier par 10<sup>0</sup> = 1 ne change pas le nombre.`);

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <input type="text" id="vPowNum" class="vlab-num-in" style="width:92px;" value="${numStr}" onchange="vlabPowUpdate()">
        <span>× 10<sup></span>
        <input type="number" id="vPowExp" class="vlab-num-in" value="${exp}" min="-4" max="4" onchange="vlabPowUpdate()">
        <span></sup></span>
      </div>
      <button type="button" class="btn btn-regen" onclick="vlabPowRandom()">🎲 Autre exemple</button>
    </div>

    <div class="vlab-stage">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="vlab-step-badge">Décalage : ${step} / ${maxS} rang${maxS > 1 ? 's' : ''}</span>
        <div style="font-size:1.35rem; font-weight:900;">${numStr} × 10<sup>${shift}</sup> = <span class="ans-value">${curFmt}</span></div>
      </div>

      <table class="vlab-pow10-table">
        <thead>
          <tr>${cols.map(c => `<th>${c.lbl}</th>`).join('')}</tr>
        </thead>
        <tbody>
          <tr>
            ${cols.map(c => {
              const info = digitMap[c.p];
              const cls = [
                c.p === 0 ? 'unit-col' : '',
                info && info.zeroAdded ? 'zero-added' : '',
                info && info.moved ? 'moved-digit' : ''
              ].join(' ');
              return `<td class="${cls}">${info ? info.ch : ''}</td>`;
            }).join('')}
          </tr>
        </tbody>
      </table>
      <div style="text-align:center; font-size:0.8rem; font-weight:800; color:#dc2626;">▲ Le trait rouge marque la virgule (juste après les unités)</div>
      <div class="vlab-explain">${dirTxt}</div>
    </div>

    <div class="sqrt-anim-controls">
      <button type="button" class="btn btn-secondary" onclick="vlabPowStep(-1)" ${step === 0 ? 'disabled' : ''}>← 1 rang en arrière</button>
      <button type="button" class="btn btn-success" onclick="vlabPowStep(1)" ${step === maxS ? 'disabled' : ''}>⏭ Décaler d'1 rang</button>
      <button type="button" class="btn btn-secondary" onclick="vlabState.pow10.step=0; renderVLabPow10();">↺ Recommencer</button>
    </div>`;
}

/* ---------- 4. FRACTIONS (Mise au même dénominateur visuelle) ---------- */
function vlabFracRandom() {
  const [n1, d1, n2, d2] = pick([
    [1, 2, 1, 3], [1, 2, 1, 4], [2, 3, 1, 4], [1, 3, 1, 6], [1, 2, 1, 5], [1, 4, 1, 3]
  ]);
  vlabState.fractions = { n1, d1, n2, d2, step: 0 };
  renderVLabFractions();
}

function vlabFracStep(delta) {
  const st = vlabState.fractions;
  st.step = Math.max(0, Math.min(2, st.step + delta));
  if (st.step === 2) playPickerWinner();
  else playPickerTone(460 + st.step * 120, 0.09, 0.45);
  renderVLabFractions();
}

function renderVLabFractions() {
  const { n1, d1, n2, d2, step } = vlabState.fractions;
  const gcd = (x, y) => y ? gcd(y, x % y) : x;
  const den = (d1 * d2) / gcd(d1, d2);
  const m1 = den / d1, m2 = den / d2;
  const newN1 = n1 * m1, newN2 = n2 * m2;
  const sumN = newN1 + newN2;

  const drawBar = (num, d, fillClass) => `
    <div class="vlab-frac-bar">
      ${Array.from({ length: d }, (_, i) => `<div class="vlab-frac-cell ${i < num ? fillClass : ''}">${i < num ? '1/' + d : ''}</div>`).join('')}
    </div>`;

  let barsHtml = '', explain = '';
  if (step === 0) {
    barsHtml = `
      <div class="vlab-frac-row"><div class="vlab-frac-lbl">${frac(String(n1), String(d1))}</div>${drawBar(n1, d1, 'filled-a')}</div>
      <div class="vlab-frac-row"><div class="vlab-frac-lbl">${frac(String(n2), String(d2))}</div>${drawBar(n2, d2, 'filled-b')}</div>`;
    explain = `Les parts n'ont <strong>pas la même taille</strong> (des ${d1}<sup>es</sup> et des ${d2}<sup>es</sup>) : on ne peut pas encore les additionner !`;
  } else if (step === 1) {
    barsHtml = `
      <div class="vlab-frac-row"><div class="vlab-frac-lbl">${frac(String(n1), String(d1))} = ${frac(String(newN1), String(den))}</div>${drawBar(newN1, den, 'filled-a')}</div>
      <div class="vlab-frac-row"><div class="vlab-frac-lbl">${frac(String(n2), String(d2))} = ${frac(String(newN2), String(den))}</div>${drawBar(newN2, den, 'filled-b')}</div>`;
    explain = `Étape 1 : On redécoupe chaque barre en <strong>${den} parts égales</strong> (dénominateur commun = ${den}). Les parts ont maintenant la <strong>même taille</strong> !`;
  } else {
    barsHtml = `
      <div class="vlab-frac-row"><div class="vlab-frac-lbl">${frac(String(newN1), String(den))}</div>${drawBar(newN1, den, 'filled-a')}</div>
      <div class="vlab-frac-row"><div class="vlab-frac-lbl">${frac(String(newN2), String(den))}</div>${drawBar(newN2, den, 'filled-b')}</div>
      <div class="vlab-frac-row" style="border-top:2px dashed #cbd5e1; padding-top:10px;"><div class="vlab-frac-lbl" style="color:#4338ca;">Total : ${frac(String(sumN), String(den))}</div>${drawBar(Math.min(sumN, den), den, 'filled-res')}</div>`;
    explain = `✅ Étape 2 : On additionne simplement le nombre de parts : <strong>${newN1} + ${newN2} = ${sumN}</strong> parts de taille ${frac('1', String(den))} → <strong>${frac(String(sumN), String(den))}</strong> !`;
  }

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs" style="font-size:1.15rem;">
        <span>Additionner :</span> ${frac(String(n1), String(d1))} <span>+</span> ${frac(String(n2), String(d2))}
      </div>
      <button type="button" class="btn btn-regen" onclick="vlabFracRandom()">🎲 Autres fractions</button>
    </div>

    <div class="vlab-stage">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="vlab-step-badge">Étape ${step} / 2</span>
        <div style="font-size:1.25rem; font-weight:900;">${frac(String(n1), String(d1))} + ${frac(String(n2), String(d2))} ${step === 2 ? `= <span class="ans-value">${frac(String(sumN), String(den))}</span>` : ''}</div>
      </div>
      ${barsHtml}
      <div class="vlab-explain">${explain}</div>
    </div>

    <div class="sqrt-anim-controls">
      <button type="button" class="btn btn-secondary" onclick="vlabFracStep(-1)" ${step === 0 ? 'disabled' : ''}>← Étape préc.</button>
      <button type="button" class="btn btn-success" onclick="vlabFracStep(1)" ${step === 2 ? 'disabled' : ''}>⏭ Étape suivante</button>
      <button type="button" class="btn btn-secondary" onclick="vlabState.fractions.step=0; renderVLabFractions();">↺ Recommencer</button>
    </div>`;
}


/* ---------- 5. PYTHAGORE (Aires des 3 carrés) ---------- */
const VLAB_PYTH_TRIPLES = [
  { a: 3, b: 4, c: 5 },
  { a: 6, b: 8, c: 10 },
  { a: 5, b: 12, c: 13 }
];

function vlabPythStep(delta) {
  const st = vlabState.pythagore;
  st.step = Math.max(0, Math.min(3, st.step + delta));
  if (st.step === 3) playPickerWinner();
  else playPickerTone(440 + st.step * 100, 0.08, 0.45);
  renderVLabPythagore();
}

function renderVLabPythagore() {
  const st = vlabState.pythagore;
  const { a, b, c } = VLAB_PYTH_TRIPLES[st.tripleIdx % VLAB_PYTH_TRIPLES.length];
  const a2 = a * a, b2 = b * b, c2 = c * c;
  // Geometric scale for SVG (right angle at A=(160, 175), B=(160, 175 - h), C=(160 + w, 175))
  const scale = a === 5 ? 9 : (a === 6 ? 13 : 24);
  const h = a * scale, w = b * scale;
  const ax = 175, ay = 190;
  const bx = ax, by = ay - h;
  const cx = ax + w, cy = ay;
  // Hypotenuse square outward normal (from B to C: dx = w, dy = h -> outward normal = (h, -w))
  const h1x = bx + h, h1y = by - w;
  const h2x = cx + h, h2y = cy - w;

  const sqA = st.step >= 1
    ? `<rect x="${ax - h}" y="${by}" width="${h}" height="${h}" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
       <text x="${ax - h / 2}" y="${by + h / 2 + 5}" text-anchor="middle" font-size="14" font-weight="900" fill="#14532d">${a}² = ${a2}</text>`
    : '';
  const sqB = st.step >= 2
    ? `<rect x="${ax}" y="${ay}" width="${w}" height="${w}" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
       <text x="${ax + w / 2}" y="${ay + w / 2 + 5}" text-anchor="middle" font-size="14" font-weight="900" fill="#78350f">${b}² = ${b2}</text>`
    : '';
  const sqC = st.step >= 3
    ? `<polygon points="${bx},${by} ${cx},${cy} ${h2x},${h2y} ${h1x},${h1y}" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2.5"/>
       <text x="${(bx + cx + h2x + h1x) / 4}" y="${(by + cy + h2y + h1y) / 4 + 5}" text-anchor="middle" font-size="15" font-weight="900" fill="#312e81">${c}² = ${c2}</text>`
    : '';

  const explains = [
    `Triangle rectangle en A de côtés <strong>${a}</strong>, <strong>${b}</strong> et d'hypoténuse <strong>${c}</strong>. Construisons les carrés sur chaque côté !`,
    `Étape 1 : Sur le côté AB = ${a}, on construit un carré d'aire <strong>${a}² = ${a2}</strong>.`,
    `Étape 2 : Sur le côté AC = ${b}, on construit un carré d'aire <strong>${b}² = ${b2}</strong>.`,
    `✅ Étape 3 : L'aire du grand carré sur l'hypoténuse vaut <strong>${c}² = ${c2}</strong> = <strong>${a2} + ${b2}</strong> ! C'est le théorème de Pythagore.`
  ];

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <span>Triplet pythagoricien :</span>
        ${VLAB_PYTH_TRIPLES.map((t, i) => `<button type="button" class="btn ${st.tripleIdx === i ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;" onclick="vlabState.pythagore={tripleIdx:${i},step:0}; renderVLabPythagore();">(${t.a} ; ${t.b} ; ${t.c})</button>`).join('')}
      </div>
      <span class="vlab-step-badge">Étape ${st.step} / 3</span>
    </div>

    <div class="vlab-stage" style="align-items:center;">
      <svg viewBox="40 20 380 300" style="width:100%; max-width:440px; height:auto;">
        ${sqA}${sqB}${sqC}
        <polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>
        <rect x="${ax}" y="${ay - 12}" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="2"/>
        <text x="${ax - 12}" y="${ay + 14}" font-size="13" font-weight="900" fill="#0f172a">A</text>
        <text x="${bx - 12}" y="${by - 6}" font-size="13" font-weight="900" fill="#0f172a">B</text>
        <text x="${cx + 8}" y="${cy + 14}" font-size="13" font-weight="900" fill="#0f172a">C</text>
      </svg>
      <div class="vlab-explain" style="width:100%;">${explains[st.step]}</div>
    </div>

    <div class="sqrt-anim-controls">
      <button type="button" class="btn btn-secondary" onclick="vlabPythStep(-1)" ${st.step === 0 ? 'disabled' : ''}>← Étape préc.</button>
      <button type="button" class="btn btn-success" onclick="vlabPythStep(1)" ${st.step === 3 ? 'disabled' : ''}>⏭ Étape suivante</button>
      <button type="button" class="btn btn-secondary" onclick="vlabState.pythagore.step=0; renderVLabPythagore();">↺ Recommencer</button>
    </div>`;
}

/* ---------- 6. THALÈS (Curseur d'agrandissement / réduction) ---------- */
function vlabThalesSlide(val) {
  vlabState.thales.k = Number(val);
  renderVLabThales();
}

function renderVLabThales() {
  const { k, ab, ac, bc } = vlabState.thales;
  const am = Number((ab * k).toFixed(1));
  const an = Number((ac * k).toFixed(1));
  const mn = Number((bc * k).toFixed(1));
  // Coordinates of A, B, C
  const Ax = 70, Ay = 190, Bx = 390, By = 190, Cx = 290, Cy = 35;
  const Mx = Ax + (Bx - Ax) * k, My = Ay + (By - Ay) * k;
  const Nx = Ax + (Cx - Ax) * k, Ny = Ay + (Cy - Ay) * k;

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs" style="flex:1;">
        <span>Rapport de réduction <strong>k = ${fmtFr(k)}</strong></span>
        <input type="range" min="0.25" max="0.85" step="0.05" value="${k}" style="flex:1; min-width:140px;" oninput="vlabThalesSlide(this.value)">
      </div>
      <span class="vlab-step-badge">(MN) // (BC)</span>
    </div>

    <div class="vlab-stage" style="align-items:center;">
      <svg viewBox="20 15 410 205" style="width:100%; max-width:500px; height:auto;">
        <polygon points="${Ax},${Ay} ${Bx},${By} ${Cx},${Cy}" fill="#f1f5f9" stroke="#334155" stroke-width="2.5"/>
        <polygon points="${Ax},${Ay} ${Mx},${My} ${Nx},${Ny}" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/>
        <line x1="${Mx}" y1="${My}" x2="${Nx}" y2="${Ny}" stroke="#dc2626" stroke-width="3.5"/>
        <line x1="${Bx}" y1="${By}" x2="${Cx}" y2="${Cy}" stroke="#dc2626" stroke-width="3.5"/>
        <text x="${Ax - 14}" y="${Ay + 14}" font-size="14" font-weight="900">A</text>
        <text x="${Bx + 8}" y="${By + 14}" font-size="14" font-weight="900">B</text>
        <text x="${Cx + 8}" y="${Cy}" font-size="14" font-weight="900">C</text>
        <text x="${Mx}" y="${My + 18}" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">M</text>
        <text x="${Nx - 14}" y="${Ny - 6}" font-size="13" font-weight="900" fill="#1d4ed8">N</text>
      </svg>

      <div style="font-size:1.18rem; font-weight:800; text-align:center; display:flex; flex-wrap:wrap; justify-content:center; align-items:center; gap:10px;">
        <span>${frac('AM', 'AB')} = ${frac(fmtFr(am), String(ab))} = <span class="ans-value">${fmtFr(k)}</span></span>
        <span>•</span>
        <span>${frac('AN', 'AC')} = ${frac(fmtFr(an), String(ac))} = <span class="ans-value">${fmtFr(k)}</span></span>
        <span>•</span>
        <span>${frac('MN', 'BC')} = ${frac(fmtFr(mn), String(bc))} = <span class="ans-value">${fmtFr(k)}</span></span>
      </div>

      <div class="vlab-explain" style="width:100%;">
        💡 Fais glisser le curseur : les 3 longueurs du petit triangle AMN restent toujours <strong>proportionnelles</strong> à celles du grand triangle ABC (rapport <strong>k = ${fmtFr(k)}</strong>).
      </div>
    </div>`;
}

/* ---------- 7. DISTRIBUTIVITÉ (Aire du rectangle k(x + b)) ---------- */
function vlabDistUpdate() {
  const k = Math.max(2, Math.min(9, parseInt(document.getElementById('vDistK').value, 10) || 3));
  const b = Math.max(1, Math.min(12, parseInt(document.getElementById('vDistB').value, 10) || 4));
  vlabState.distrib = { k, b, step: 0 };
  renderVLabDistrib();
}

function vlabDistStep(delta) {
  const st = vlabState.distrib;
  st.step = Math.max(0, Math.min(2, st.step + delta));
  if (st.step === 2) playPickerWinner();
  else playPickerTone(460 + st.step * 120, 0.08, 0.45);
  renderVLabDistrib();
}

function renderVLabDistrib() {
  const { k, b, step } = vlabState.distrib;
  const gap = step >= 1 ? 24 : 0;
  const explains = [
    `Un grand rectangle de largeur <strong>${k}</strong> et de longueur <strong>(${xVar()} + ${b})</strong> a pour aire : <strong>${k}(${xVar()} + ${b})</strong>.`,
    `Étape 1 : On sépare le grand rectangle en <strong>deux rectangles</strong> de même largeur <strong>${k}</strong> : on distribue ${k} à ${xVar()} ET à ${b} !`,
    `✅ Étape 2 : Aire totale = Aire 1 + Aire 2 = <strong>${k} × ${xVar()} + ${k} × ${b} = ${k}${xVar()} + ${k * b}</strong>.`
  ];

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <input type="number" id="vDistK" class="vlab-num-in" value="${k}" min="2" max="9" onchange="vlabDistUpdate()">
        <span>( ${xVar()} +</span>
        <input type="number" id="vDistB" class="vlab-num-in" value="${b}" min="1" max="12" onchange="vlabDistUpdate()">
        <span>)</span>
      </div>
      <span class="vlab-step-badge">Étape ${step} / 2</span>
    </div>

    <div class="vlab-stage" style="align-items:center;">
      <div style="font-size:1.35rem; font-weight:900;">
        ${k}(${xVar()} + ${b}) ${step === 2 ? `= <span class="ans-value">${k}${xVar()} + ${k * b}</span>` : (step === 1 ? `= ${k} × ${xVar()} + ${k} × ${b}` : '')}
      </div>
      <svg viewBox="0 0 460 155" style="width:100%; max-width:480px; height:auto;">
        <text x="26" y="92" text-anchor="middle" font-size="16" font-weight="900" fill="#4338ca">${k}</text>
        <rect x="50" y="45" width="180" height="86" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/>
        <text x="140" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#1d4ed8">x</text>
        <text x="140" y="94" text-anchor="middle" font-size="16" font-weight="900" fill="#1e3a8a">${step >= 1 ? `${k} × x = ${k}x` : '?'}</text>

        <rect x="${230 + gap}" y="45" width="145" height="86" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
        <text x="${302 + gap}" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#b45309">${b}</text>
        <text x="${302 + gap}" y="94" text-anchor="middle" font-size="16" font-weight="900" fill="#78350f">${step >= 1 ? `${k} × ${b} = ${k * b}` : '?'}</text>
      </svg>
      <div class="vlab-explain" style="width:100%;">${explains[step]}</div>
    </div>

    <div class="sqrt-anim-controls">
      <button type="button" class="btn btn-secondary" onclick="vlabDistStep(-1)" ${step === 0 ? 'disabled' : ''}>← Étape préc.</button>
      <button type="button" class="btn btn-success" onclick="vlabDistStep(1)" ${step === 2 ? 'disabled' : ''}>⏭ Étape suivante</button>
      <button type="button" class="btn btn-secondary" onclick="vlabState.distrib.step=0; renderVLabDistrib();">↺ Recommencer</button>
    </div>`;
}

/* ---------- 8. PROPORTIONNALITÉ (Graphique : Droite par l'origine vs Non-proportionnel) ---------- */
function renderVLabProp() {
  const { mode } = vlabState.prop;
  const isProp = mode === 'prop';
  const pts = isProp
    ? [[0, 0], [1, 2], [2, 4], [3, 6], [4, 8]]
    : (mode === 'affine' ? [[0, 2], [1, 3.5], [2, 5], [3, 6.5], [4, 8]] : [[0, 0], [1, 1], [2, 3], [3, 6], [4, 9]]);

  const ox = 55, oy = 185, sx = 72, sy = 17;
  const toSvg = ([x, y]) => [ox + x * sx, oy - y * sy];
  const polyPts = pts.map(p => toSvg(p).join(',')).join(' ');
  const dots = pts.map(([x, y]) => {
    const [px, py] = toSvg([x, y]);
    return `<circle cx="${px}" cy="${py}" r="5.5" fill="${isProp ? '#16a34a' : '#dc2626'}" stroke="#fff" stroke-width="2"/>`;
  }).join('');

  const msg = isProp
    ? `✅ <strong>Situation proportionnelle (y = 2x) :</strong> tous les points sont <strong>alignés sur une droite qui passe par l'origine O(0 ; 0)</strong> !`
    : (mode === 'affine'
      ? `❌ <strong>Non proportionnel (y = 1,5x + 2) :</strong> les points sont alignés, mais la droite <strong>ne passe PAS par l'origine (0 ; 0)</strong> (il y a des frais fixes de 2 €).`
      : `❌ <strong>Non proportionnel :</strong> la courbe passe par l'origine, mais les points <strong>ne sont PAS alignés</strong> (ce n'est pas une droite).`);

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <button type="button" class="btn ${mode === 'prop' ? 'btn-success' : 'btn-secondary'}" onclick="vlabState.prop.mode='prop'; renderVLabProp();">✅ Proportionnel</button>
        <button type="button" class="btn ${mode === 'affine' ? 'btn-pdf' : 'btn-secondary'}" onclick="vlabState.prop.mode='affine'; renderVLabProp();">❌ Droite hors origine</button>
        <button type="button" class="btn ${mode === 'curve' ? 'btn-pdf' : 'btn-secondary'}" onclick="vlabState.prop.mode='curve'; renderVLabProp();">❌ Courbe (non alignés)</button>
      </div>
    </div>

    <div class="vlab-stage" style="align-items:center;">
      <svg viewBox="10 10 380 210" style="width:100%; max-width:460px; height:auto;">
        <line x1="${ox}" y1="20" x2="${ox}" y2="${oy}" stroke="#0f172a" stroke-width="2.2"/>
        <line x1="${ox}" y1="${oy}" x2="365" y2="${oy}" stroke="#0f172a" stroke-width="2.2"/>
        ${[1, 2, 3, 4].map(x => `<line x1="${ox + x * sx}" y1="24" x2="${ox + x * sx}" y2="${oy}" stroke="#e2e8f0"/><text x="${ox + x * sx}" y="${oy + 16}" text-anchor="middle" font-size="11" font-weight="700">${x}</text>`).join('')}
        ${[2, 4, 6, 8].map(y => `<line x1="${ox}" y1="${oy - y * sy}" x2="355" y2="${oy - y * sy}" stroke="#e2e8f0"/><text x="${ox - 12}" y="${oy - y * sy + 4}" text-anchor="end" font-size="11" font-weight="700">${y}</text>`).join('')}
        <text x="${ox - 10}" y="${oy + 15}" text-anchor="end" font-size="11" font-weight="900" fill="#4338ca">0</text>
        <polyline points="${polyPts}" fill="none" stroke="${isProp ? '#16a34a' : '#dc2626'}" stroke-width="3"/>
        ${dots}
      </svg>
      <div class="vlab-explain" style="width:100%; ${isProp ? '' : 'background:#fef2f2; border-color:#fca5a5; border-left-color:#dc2626; color:#7f1d1d;'}">${msg}</div>
    </div>`;
}



/* ---------- 9. COSINUS (Triangle rectangle + curseur d'angle) ---------- */
function vlabCosSlide(val) {
  vlabState.cosinus.angle = Number(val);
  renderVLabCosinus();
}

function renderVLabCosinus() {
  const { angle, hyp } = vlabState.cosinus;
  const rad = (angle * Math.PI) / 180;
  const cosVal = Math.cos(rad);
  const sinVal = Math.sin(rad);
  const adj = Number((hyp * cosVal).toFixed(2));
  const opp = Number((hyp * sinVal).toFixed(2));

  // SVG coordinates: A=(80, 185), Hypotenuse length in px = 210
  const L = 210;
  const Ax = 85, Ay = 185;
  const Bx = Ax + L * cosVal, By = Ay;
  const Cx = Bx, Cy = Ay - L * sinVal;
  const arcR = 34;
  const arcX = Ax + arcR * cosVal, arcY = Ay - arcR * sinVal;

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs" style="flex:1;">
        <span>Angle <strong>Â = ${angle}°</strong></span>
        <input type="range" min="15" max="75" step="1" value="${angle}" style="flex:1; min-width:150px;" oninput="vlabCosSlide(this.value)">
        <span>Hypoténuse AC = <strong>${hyp} cm</strong></span>
      </div>
    </div>

    <div class="vlab-stage" style="align-items:center;">
      <svg viewBox="20 15 340 205" style="width:100%; max-width:440px; height:auto;">
        <polygon points="${Ax},${Ay} ${Bx.toFixed(1)},${By} ${Cx.toFixed(1)},${Cy.toFixed(1)}" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="${Ax}" y1="${Ay}" x2="${Bx.toFixed(1)}" y2="${By}" stroke="#2563eb" stroke-width="4.5"/>
        <line x1="${Ax}" y1="${Ay}" x2="${Cx.toFixed(1)}" y2="${Cy.toFixed(1)}" stroke="#dc2626" stroke-width="4.5"/>
        <line x1="${Bx.toFixed(1)}" y1="${By}" x2="${Cx.toFixed(1)}" y2="${Cy.toFixed(1)}" stroke="#64748b" stroke-width="2" stroke-dasharray="4,3"/>
        <rect x="${(Bx - 12).toFixed(1)}" y="${By - 12}" width="12" height="12" fill="none" stroke="#334155" stroke-width="2"/>
        <path d="M ${Ax + arcR},${Ay} A ${arcR},${arcR} 0 0,0 ${arcX.toFixed(1)},${arcY.toFixed(1)}" fill="none" stroke="#16a34a" stroke-width="3"/>
        <text x="${Ax + 40}" y="${Ay - 10}" font-size="13" font-weight="900" fill="#15803d">${angle}°</text>
        <text x="${Ax - 14}" y="${Ay + 14}" font-size="14" font-weight="900">A</text>
        <text x="${(Bx + 8).toFixed(1)}" y="${By + 14}" font-size="14" font-weight="900">B</text>
        <text x="${(Cx + 8).toFixed(1)}" y="${(Cy - 4).toFixed(1)}" font-size="14" font-weight="900">C</text>
        <text x="${((Ax + Bx) / 2).toFixed(1)}" y="${Ay + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1d4ed8">Adjacent = ${fmtFr(adj)} cm</text>
        <text x="${((Ax + Cx) / 2 - 14).toFixed(1)}" y="${((Ay + Cy) / 2 - 10).toFixed(1)}" text-anchor="end" font-size="12.5" font-weight="900" fill="#dc2626">Hyp. = ${hyp} cm</text>
      </svg>

      <div style="font-size:1.25rem; font-weight:900; text-align:center;">
        cos(${angle}°) = ${frac('<span style="color:#1d4ed8;">Adjacent</span>', '<span style="color:#dc2626;">Hypoténuse</span>')} = ${frac(fmtFr(adj), String(hyp))} ≈ <span class="ans-value">${fmtFr(Number(cosVal.toFixed(3)))}</span>
      </div>

      <div class="vlab-explain" style="width:100%;">
        💡 Fais varier l'angle Â : plus l'angle est <strong>petit</strong>, plus le côté adjacent se rapproche de l'hypoténuse (cos → 1). Plus l'angle se rapproche de 90°, plus cos(Â) se rapproche de 0 !
      </div>
    </div>`;
}

/* ---------- 10. TRANSFORMATIONS (Translation & Rotation animées) ---------- */
function vlabTransfoSet(mode) {
  vlabState.transfo = { mode, t: 0 };
  renderVLabTransfo();
}
function vlabTransfoSlide(val) {
  vlabState.transfo.t = Number(val);
  renderVLabTransfo();
}

function renderVLabTransfo() {
  const { mode, t } = vlabState.transfo;
  const isTrans = mode === 'translation';
  // Base flag polygon
  const basePts = [[70, 150], [70, 95], [115, 112], [70, 128]];
  let movedPts = [];
  let guideSvg = '';
  let infoTxt = '';

  if (isTrans) {
    const dx = 180 * t, dy = -35 * t;
    movedPts = basePts.map(([x, y]) => [x + dx, y + dy]);
    guideSvg = `
      <defs><marker id="vlabArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#dc2626"/></marker></defs>
      <line x1="70" y1="150" x2="${70 + 180}" y2="${150 - 35}" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="5,4" marker-end="url(#vlabArr)"/>
      <text x="165" y="152" font-size="12" font-weight="900" fill="#dc2626">Glissement (Translation)</text>`;
    infoTxt = `💡 <strong>Translation (${Math.round(t * 100)} %) :</strong> la figure glisse sans tourner ni se retourner. Les longueurs, les angles et l'orientation sont <strong>conservés</strong> !`;
  } else {
    const ox = 200, oy = 120;
    const deg = Math.round(t * 180);
    const rad = (deg * Math.PI) / 180;
    const rot = ([x, y]) => {
      const rx = x - ox, ry = y - oy;
      return [ox + rx * Math.cos(rad) - ry * Math.sin(rad), oy + rx * Math.sin(rad) + ry * Math.cos(rad)];
    };
    movedPts = basePts.map(rot);
    guideSvg = `
      <circle cx="${ox}" cy="${oy}" r="5" fill="#dc2626"/>
      <text x="${ox + 8}" y="${oy - 8}" font-size="13" font-weight="900" fill="#dc2626">Centre O</text>
      <circle cx="${ox}" cy="${oy}" r="${Math.hypot(70 - ox, 150 - oy).toFixed(1)}" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>`;
    infoTxt = `💡 <strong>Rotation de centre O et d'angle ${deg}° (sens horaire) :</strong> la figure tourne autour de O en gardant exactement la même forme et la même taille !`;
  }

  const toPoly = (arr) => arr.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs" style="flex:1;">
        <button type="button" class="btn ${isTrans ? 'btn-primary' : 'btn-secondary'}" onclick="vlabTransfoSet('translation')">➡️ Translation</button>
        <button type="button" class="btn ${!isTrans ? 'btn-primary' : 'btn-secondary'}" onclick="vlabTransfoSet('rotation')">🔄 Rotation (0° → 180°)</button>
        <input type="range" min="0" max="1" step="0.02" value="${t}" style="flex:1; min-width:130px;" oninput="vlabTransfoSlide(this.value)">
      </div>
      <span class="vlab-step-badge">${isTrans ? `${Math.round(t * 100)} %` : `${Math.round(t * 180)}°`}</span>
    </div>

    <div class="vlab-stage" style="align-items:center;">
      <svg viewBox="20 20 360 190" style="width:100%; max-width:480px; height:auto; background:#f8fafc; border-radius:10px; border:1px solid #cbd5e1;">
        ${guideSvg}
        <polygon points="${toPoly(basePts)}" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5" opacity="0.75"/>
        <polygon points="${toPoly(movedPts)}" fill="#bbf7d0" stroke="#16a34a" stroke-width="3"/>
      </svg>
      <div class="vlab-explain" style="width:100%;">${infoTxt}</div>
    </div>`;
}

/* ---------- 11. STATISTIQUES (Moyenne vs Médiane & Valeur extrême) ---------- */
function vlabStatsSetPreset(arr) {
  vlabState.stats = { values: [...arr], sorted: false };
  renderVLabStats();
}
function vlabStatsChangeVal(idx, val) {
  const n = Math.max(0, Math.min(20, Number(val) || 0));
  vlabState.stats.values[idx] = n;
  renderVLabStats();
}

function renderVLabStats() {
  const st = vlabState.stats;
  const arr = st.sorted ? [...st.values].sort((a, b) => a - b) : [...st.values];
  const sortedArr = [...st.values].sort((a, b) => a - b);
  const sum = sortedArr.reduce((s, v) => s + v, 0);
  const mean = Number((sum / sortedArr.length).toFixed(2));
  const midIdx = Math.floor(sortedArr.length / 2);
  const med = sortedArr.length % 2 === 1 ? sortedArr[midIdx] : (sortedArr[midIdx - 1] + sortedArr[midIdx]) / 2;

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <button type="button" class="btn btn-secondary" onclick="vlabStatsSetPreset([8, 14, 11, 16, 11])">Notes équilibrées</button>
        <button type="button" class="btn btn-hint" onclick="vlabStatsSetPreset([2, 12, 13, 14, 14])">⚠️ Effet d'un 2/20</button>
        <button type="button" class="btn ${st.sorted ? 'btn-success' : 'btn-primary'}" onclick="vlabState.stats.sorted=!vlabState.stats.sorted; renderVLabStats();">
          ${st.sorted ? '✓ Série rangée par ordre croissant' : '🔀 Ranger dans l\'ordre croissant'}
        </button>
      </div>
    </div>

    <div class="vlab-stage" style="align-items:center;">
      <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:10px;">
        ${arr.map((v, i) => {
          const isMedCell = st.sorted && i === midIdx;
          return `
            <div style="display:flex; flex-direction:column; align-items:center; gap:4px; padding:10px 14px; border-radius:12px; border:2.5px solid ${isMedCell ? '#16a34a' : '#cbd5e1'}; background:${isMedCell ? '#dcfce7' : '#f8fafc'};">
              <span style="font-size:0.72rem; font-weight:800; color:${isMedCell ? '#15803d' : '#64748b'};">${isMedCell ? '🎯 MÉDIANE' : `Note ${i + 1}`}</span>
              ${!st.sorted
                ? `<input type="number" class="vlab-num-in" min="0" max="20" value="${v}" onchange="vlabStatsChangeVal(${i}, this.value)">`
                : `<span style="font-size:1.5rem; font-weight:900; color:${isMedCell ? '#14532d' : '#0f172a'};">${v}</span>`}
            </div>`;
        }).join('')}
      </div>

      <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:16px; font-size:1.15rem; font-weight:900;">
        <span>Moyenne = ${frac(String(sum), String(sortedArr.length))} = <span class="ans-value">${fmtFr(mean)}</span></span>
        <span>•</span>
        <span>Médiane = <span class="ans-value" style="background:#eef2ff; border-color:#818cf8; color:#3730a3;">${fmtFr(med)}</span></span>
      </div>

      <div class="vlab-explain" style="width:100%;">
        ${st.sorted
          ? `✅ Une fois la série rangée, la <strong>médiane (${fmtFr(med)})</strong> est la valeur du milieu (2 notes avant, 2 notes après). Contrairement à la moyenne, elle n'est pas sensible aux valeurs extrêmes !`
          : `💡 Clique sur <strong>« Ranger dans l'ordre croissant »</strong> pour repérer immédiatement la médiane au milieu de la série.`}
      </div>
    </div>`;
}

/* ---------- 12. PROBABILITÉS (Urne & Loi des grands nombres) ---------- */
function vlabProbDraw(count) {
  const st = vlabState.probas;
  const totBalls = st.red + st.blue;
  for (let i = 0; i < count; i++) {
    const isRed = Math.random() < (st.red / totBalls);
    st.totalDraws++;
    if (isRed) st.redDraws++;
    st.lastColor = isRed ? 'red' : 'blue';
  }
  if (count === 1) playPickerTone(st.lastColor === 'red' ? 620 : 440, 0.08, 0.45);
  else playPickerWinner();
  renderVLabProbas();
}

function vlabProbReset() {
  vlabState.probas.totalDraws = 0;
  vlabState.probas.redDraws = 0;
  vlabState.probas.lastColor = null;
  renderVLabProbas();
}

function renderVLabProbas() {
  const st = vlabState.probas;
  const totBalls = st.red + st.blue;
  const pTheo = Math.round((st.red / totBalls) * 1000) / 10;
  const fObs = st.totalDraws > 0 ? Math.round((st.redDraws / st.totalDraws) * 1000) / 10 : 0;

  const ballsHtml = [
    ...Array.from({ length: st.red }, () => `<span style="display:inline-block; width:28px; height:28px; border-radius:50%; background:#ef4444; border:2px solid #991b1b;"></span>`),
    ...Array.from({ length: st.blue }, () => `<span style="display:inline-block; width:28px; height:28px; border-radius:50%; background:#3b82f6; border:2px solid #1d4ed8;"></span>`)
  ].join('');

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <span>Urne :</span>
        <strong style="color:#dc2626;">${st.red} rouges</strong>
        <span>et</span>
        <strong style="color:#2563eb;">${st.blue} bleues</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 8px;" onclick="vlabState.probas.red=Math.max(1,(vlabState.probas.red%5)+1); vlabProbReset();">Changer rouges</button>
      </div>
      <div class="vlab-inputs">
        <button type="button" class="btn btn-primary" onclick="vlabProbDraw(1)">🎲 +1 tirage</button>
        <button type="button" class="btn btn-success" onclick="vlabProbDraw(20)">⚡ +20 tirages</button>
        <button type="button" class="btn btn-flash" onclick="vlabProbDraw(200)">🚀 +200 tirages</button>
        <button type="button" class="btn btn-secondary" onclick="vlabProbReset()">↺ Zéro</button>
      </div>
    </div>

    <div class="vlab-stage" style="align-items:center;">
      <div style="display:flex; align-items:center; gap:10px; padding:10px 18px; background:#f8fafc; border:2px solid #cbd5e1; border-radius:14px;">
        ${ballsHtml}
      </div>

      <div style="width:100%; max-width:560px; display:flex; flex-direction:column; gap:10px;">
        <div>
          <div style="display:flex; justify-content:space-between; font-size:0.88rem; font-weight:800;">
            <span>Probabilité théorique P(Rouge) = ${frac(String(st.red), String(totBalls))}</span>
            <span style="color:#4338ca;">${fmtFr(pTheo)} %</span>
          </div>
          <div style="height:16px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin-top:4px;">
            <div style="height:100%; width:${pTheo}%; background:#4f46e5;"></div>
          </div>
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; font-size:0.88rem; font-weight:800;">
            <span>Fréquence observée (${st.redDraws} rouges / ${st.totalDraws} tirages)</span>
            <span style="color:#dc2626;">${st.totalDraws > 0 ? `${fmtFr(fObs)} %` : '—'}</span>
          </div>
          <div style="height:16px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin-top:4px;">
            <div style="height:100%; width:${fObs}%; background:#ef4444; transition:width 0.25s ease;"></div>
          </div>
        </div>
      </div>

      <div class="vlab-explain" style="width:100%;">
        💡 Lance 1 tirage, puis +20, puis +200 : plus le nombre de tirages est <strong>grand</strong>, plus la <strong>fréquence observée</strong> se stabilise autour de la <strong>probabilité théorique (${fmtFr(pTheo)} %)</strong> !
      </div>
    </div>`;
}



/* ---------- 14. VOLUMES 3D (PYRAMIDE & CÔNE — FACTEUR ÷3 & AGRANDISSEMENT k³ — v129) ---------- */
const vlabVolState = { solid: 'pyramide', base: 4, h: 6, k: 1 };

function renderVLabVolumes() {
  const st = vlabVolState;
  const isPyr = st.solid === 'pyramide';
  const baseArea = isPyr ? (st.base * st.base) : Math.round(Math.PI * st.base * st.base * 10) / 10;
  const volPrism = Math.round(baseArea * st.h * 10) / 10;
  const volPointy = Math.round((volPrism / 3) * 10) / 10;
  const k3 = Math.round(Math.pow(st.k, 3) * 100) / 100;
  const volScaled = Math.round(volPointy * k3 * 10) / 10;
  const scaleVis = 0.65 + (st.k - 1) * 0.25;
  const hPx = Math.min(115, 36 + st.h * 8);
  const wPx = Math.min(100, 32 + st.base * 9);
  const cx = 135, baseY = 152, topY = baseY - hPx;

  const svg = isPyr ? `
    <svg viewBox="0 0 280 180" width="275" height="175" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(${cx},${baseY}) scale(${scaleVis.toFixed(2)}) translate(${-cx},${-baseY})">
        <!-- Prisme fantôme (volume ×3) -->
        <polygon points="${cx - wPx/2},${baseY} ${cx + wPx/2},${baseY} ${cx + wPx/2 + 24},${baseY - 22} ${cx - wPx/2 + 24},${baseY - 22}" fill="rgba(148,163,184,0.16)" stroke="#94a3b8" stroke-dasharray="4,3"/>
        <polygon points="${cx - wPx/2},${topY} ${cx + wPx/2},${topY} ${cx + wPx/2 + 24},${topY - 22} ${cx - wPx/2 + 24},${topY - 22}" fill="none" stroke="#94a3b8" stroke-dasharray="4,3"/>
        <line x1="${cx - wPx/2}" y1="${baseY}" x2="${cx - wPx/2}" y2="${topY}" stroke="#94a3b8" stroke-dasharray="4,3"/>
        <line x1="${cx + wPx/2}" y1="${baseY}" x2="${cx + wPx/2}" y2="${topY}" stroke="#94a3b8" stroke-dasharray="4,3"/>
        <line x1="${cx + wPx/2 + 24}" y1="${baseY - 22}" x2="${cx + wPx/2 + 24}" y2="${topY - 22}" stroke="#94a3b8" stroke-dasharray="4,3"/>
        <!-- Pyramide colorée (1/3 du prisme) -->
        <polygon points="${cx - wPx/2},${baseY} ${cx + wPx/2},${baseY} ${cx + 12},${topY - 11}" fill="rgba(79,70,229,0.28)" stroke="#4f46e5" stroke-width="2.2"/>
        <polygon points="${cx + wPx/2},${baseY} ${cx + wPx/2 + 24},${baseY - 22} ${cx + 12},${topY - 11}" fill="rgba(79,70,229,0.45)" stroke="#312e81" stroke-width="2.2"/>
        <line x1="${cx + 12}" y1="${baseY - 11}" x2="${cx + 12}" y2="${topY - 11}" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,2"/>
        <text x="${cx + 18}" y="${(baseY + topY) / 2}" font-size="11" font-weight="800" fill="#dc2626">h = ${st.h}</text>
      </g>
    </svg>` : `
    <svg viewBox="0 0 280 180" width="275" height="175" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(${cx},${baseY}) scale(${scaleVis.toFixed(2)}) translate(${-cx},${-baseY})">
        <!-- Cylindre fantôme (×3) -->
        <ellipse cx="${cx}" cy="${topY}" rx="${wPx/2}" ry="11" fill="none" stroke="#94a3b8" stroke-dasharray="4,3"/>
        <line x1="${cx - wPx/2}" y1="${topY}" x2="${cx - wPx/2}" y2="${baseY - 10}" stroke="#94a3b8" stroke-dasharray="4,3"/>
        <line x1="${cx + wPx/2}" y1="${topY}" x2="${cx + wPx/2}" y2="${baseY - 10}" stroke="#94a3b8" stroke-dasharray="4,3"/>
        <!-- Cône (1/3 du cylindre) -->
        <polygon points="${cx - wPx/2},${baseY - 10} ${cx + wPx/2},${baseY - 10} ${cx},${topY}" fill="rgba(14,165,233,0.3)" stroke="#0284c7" stroke-width="2.2"/>
        <ellipse cx="${cx}" cy="${baseY - 10}" rx="${wPx/2}" ry="11" fill="rgba(14,165,233,0.45)" stroke="#0369a1" stroke-width="2"/>
        <line x1="${cx}" y1="${baseY - 10}" x2="${cx}" y2="${topY}" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,2"/>
        <text x="${cx + 7}" y="${(baseY + topY) / 2}" font-size="11" font-weight="800" fill="#dc2626">h = ${st.h}</text>
      </g>
    </svg>`;

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <button type="button" class="btn ${isPyr ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px;" onclick="vlabVolState.solid='pyramide'; renderVLabVolumes();">🔺 Pyramide</button>
        <button type="button" class="btn ${!isPyr ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px;" onclick="vlabVolState.solid='cone'; renderVLabVolumes();">🍦 Cône</button>
      </div>
      <div class="vlab-inputs" style="gap:12px;">
        <label style="font-size:0.82rem; font-weight:800;">${isPyr ? 'Côté c' : 'Rayon r'} = ${st.base} cm <input type="range" min="2" max="8" value="${st.base}" oninput="vlabVolState.base=Number(this.value); renderVLabVolumes();"></label>
        <label style="font-size:0.82rem; font-weight:800;">h = ${st.h} cm <input type="range" min="3" max="12" value="${st.h}" oninput="vlabVolState.h=Number(this.value); renderVLabVolumes();"></label>
        <label style="font-size:0.82rem; font-weight:800; color:#4f46e5;">Agrandissement k = ${st.k} <input type="range" min="1" max="3" step="0.5" value="${st.k}" oninput="vlabVolState.k=Number(this.value); renderVLabVolumes();"></label>
      </div>
    </div>
    <div class="vlab-stage" style="align-items:center;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:20px; width:100%;">
        ${svg}
        <div style="display:flex; flex-direction:column; gap:8px; min-width:260px;">
          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:10px 12px; font-size:0.88rem;">
            <strong>${isPyr ? 'Pavé droit' : 'Cylindre'} englobant (pointillés) :</strong><br>
            V<sub>englobant</sub> = ${fmtFr(baseArea)} × ${st.h} = <strong>${fmtFr(volPrism)} cm³</strong>
          </div>
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:10px; padding:10px 12px; font-size:0.94rem; color:#1e1b4b;">
            <strong>${isPyr ? 'Pyramide' : 'Cône'} (exactement ÷ 3) :</strong><br>
            V = ${frac(`${fmtFr(baseArea)} × ${st.h}`, '3')} = <span class="ans-value">${fmtFr(volPointy)} cm³</span>
          </div>
          ${st.k > 1 ? `
            <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:10px; padding:10px 12px; font-size:0.9rem; color:#14532d;">
              <strong>Après agrandissement k = ${fmtFr(st.k)} :</strong><br>
              V' = V × k³ = ${fmtFr(volPointy)} × <strong>${fmtFr(k3)}</strong> = <strong>${fmtFr(volScaled)} cm³</strong>
            </div>` : ''}
        </div>
      </div>
      <div class="vlab-explain" style="width:100%;">
        💡 Il faut exactement <strong>3 ${isPyr ? 'pyramides' : 'cônes'}</strong> identiques pour remplir le ${isPyr ? 'pavé droit' : 'cylindre'} de même base et même hauteur ! Et quand on multiplie les longueurs par <strong>k</strong>, le volume est multiplié par <strong>k³</strong> !
      </div>
    </div>`;
}

/* ---------- 15. CRIBLE D'ÉRATOSTHÈNE (1→100) + ARBRE DE FACTEURS PREMIERS (v129) ---------- */
const vlabEratState = { mode: 'sieve', step: 0, treeNum: 60 }; // step: 0=init, 1=×2, 2=×3, 3=×5, 4=×7 (terminé)

function buildFactorTreeHtml(n) {
  const primes = [];
  let cur = Math.max(2, Math.min(9999, Math.floor(Number(n) || 60)));
  const rows = [];
  for (let p = 2; p * p <= cur; p++) {
    while (cur % p === 0) {
      rows.push({ left: cur, div: p, next: cur / p });
      primes.push(p);
      cur = cur / p;
    }
  }
  if (cur > 1) {
    rows.push({ left: cur, div: cur, next: 1 });
    primes.push(cur);
  }
  const counts = {};
  primes.forEach(p => { counts[p] = (counts[p] || 0) + 1; });
  const hasPowers = Object.values(counts).some(e => e > 1);
  const powExpr = Object.entries(counts).map(([p, e]) => e > 1 ? `${p}<sup>${e}</sup>` : p).join(' × ');
  const isPrime = primes.length === 1;
  return { rows, powExpr, hasPowers, isPrime, primes };
}

function renderVLabEratosthene() {
  const st = vlabEratState;
  const stepPrimes = [2, 3, 5, 7];
  const activePrimes = stepPrimes.slice(0, st.step);

  let bodyHtml = '';
  if (st.mode === 'sieve') {
    const cells = Array.from({ length: 100 }, (_, i) => {
      const n = i + 1;
      let bg = '#ffffff', col = '#0f172a', bd = '#cbd5e1', dec = '';
      if (n === 1) { bg = '#e2e8f0'; col = '#94a3b8'; dec = 'text-decoration:line-through;'; }
      else {
        const crossedBy = activePrimes.find(p => n > p && n % p === 0);
        if (crossedBy === 2) { bg = '#fee2e2'; col = '#b91c1c'; dec = 'text-decoration:line-through; opacity:0.6;'; }
        else if (crossedBy === 3) { bg = '#ffedd5'; col = '#c2410c'; dec = 'text-decoration:line-through; opacity:0.65;'; }
        else if (crossedBy === 5) { bg = '#fef9c3'; col = '#a16207'; dec = 'text-decoration:line-through; opacity:0.7;'; }
        else if (crossedBy === 7) { bg = '#e0e7ff'; col = '#4338ca'; dec = 'text-decoration:line-through; opacity:0.7;'; }
        else if (st.step >= 4 || activePrimes.includes(n)) {
          bg = '#dcfce7'; col = '#14532d'; bd = '#16a34a';
        }
      }
      return `<div style="padding:4px 0; text-align:center; font-size:0.8rem; font-weight:900; border-radius:6px; background:${bg}; color:${col}; border:1px solid ${bd}; ${dec}">${n}</div>`;
    }).join('');
    const labels = [
      'Départ : 1 n’est pas premier (un seul diviseur). Clique sur « Rayer multiples de 2 » !',
      'Étape 1/4 : On garde 2 (premier) et on raye tous les autres multiples de 2.',
      'Étape 2/4 : On garde 3 (premier) et on raye les multiples de 3.',
      'Étape 3/4 : On garde 5 (premier) et on raye les multiples de 5.',
      '🎉 Terminé ! Après avoir rayé les multiples de 2, 3, 5 et 7, il reste exactement les 25 nombres premiers < 100 en vert !'
    ];
    bodyHtml = `
      <div style="display:grid; grid-template-columns:repeat(10, 1fr); gap:4px; width:100%; max-width:560px; margin:0 auto;">
        ${cells}
      </div>
      <div class="vlab-explain" style="width:100%;">${labels[st.step]}</div>`;
  } else {
    const numVal = Math.max(2, Math.min(9999, Math.floor(Number(st.treeNum) || 60)));
    st.treeNum = numVal;
    const t = buildFactorTreeHtml(numVal);
    bodyHtml = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:12px; width:100%;">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:center;">
          <strong>Nombre à décomposer :</strong>
          <input type="number" id="vlabTreeNumInput" min="2" max="9999" value="${numVal}" class="vlab-num-in" style="width:92px;" onchange="vlabEratState.treeNum=Math.max(2,Math.min(9999,Math.floor(Number(this.value)||60))); renderVLabEratosthene();" onkeydown="if(event.key==='Enter'){vlabEratState.treeNum=Math.max(2,Math.min(9999,Math.floor(Number(this.value)||60))); renderVLabEratosthene();}">
          <button type="button" class="btn btn-primary" style="padding:5px 10px; font-size:0.8rem;" onclick="const inp=document.getElementById('vlabTreeNumInput'); vlabEratState.treeNum=Math.max(2,Math.min(9999,Math.floor(Number(inp?inp.value:60)||60))); renderVLabEratosthene();">✓ OK</button>
          ${[36, 48, 60, 84, 85, 120, 180, 97].map(v => `<button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.78rem;" onclick="vlabEratState.treeNum=${v}; renderVLabEratosthene();">${v}</button>`).join('')}
        </div>
        ${t.isPrime
          ? `<div style="background:#dcfce7; border:2px solid #16a34a; border-radius:12px; padding:14px 20px; font-size:1.15rem; font-weight:900; color:#14532d;">🌟 ${numVal} est un NOMBRE PREMIER ! (divisible uniquement par 1 et ${numVal})</div>`
          : `<table style="border-collapse:collapse; font-family:monospace; font-size:1.18rem; font-weight:900; min-width:210px; table-layout:fixed;">
               ${t.rows.map(r => `<tr><td style="width:50%; text-align:right; padding:4px 14px; border-right:3px solid #1e293b;">${r.left}</td><td style="width:50%; text-align:left; padding:4px 14px; color:#4f46e5;">${r.div}</td></tr>`).join('')}
               <tr><td style="width:50%; text-align:right; padding:4px 14px; border-right:3px solid #1e293b; color:#16a34a;">1</td><td style="width:50%;"></td></tr>
             </table>
             <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:12px; padding:10px 18px; font-size:1.2rem; font-weight:900; color:#1e1b4b;">
               ${numVal} = ${t.hasPowers ? `${t.primes.join(' × ')} = ` : ''}<span class="ans-value">${t.powExpr}</span>
             </div>`}
      </div>`;
  }

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs">
        <button type="button" class="btn ${st.mode === 'sieve' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px;" onclick="vlabEratState.mode='sieve'; renderVLabEratosthene();">🔎 Crible 1 → 100</button>
        <button type="button" class="btn ${st.mode === 'tree' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px;" onclick="vlabEratState.mode='tree'; renderVLabEratosthene();">🌳 Décomposition en facteurs</button>
      </div>
      ${st.mode === 'sieve' ? `
        <div class="vlab-inputs">
          <button type="button" class="btn btn-secondary" ${st.step <= 0 ? 'disabled' : ''} onclick="vlabEratState.step=0; renderVLabEratosthene();">↺ Zéro</button>
          <button type="button" class="btn btn-primary" ${st.step >= 4 ? 'disabled' : ''} onclick="vlabEratState.step=Math.min(4,vlabEratState.step+1); renderVLabEratosthene();">
            ${st.step < 4 ? `▶ Rayer multiples de ${stepPrimes[st.step]}` : '✅ 25 premiers trouvés !'}
          </button>
        </div>` : ''}
    </div>
    <div class="vlab-stage" style="align-items:center;">${bodyHtml}</div>`;
}

/* ---------- 16. CERCLE CIRCONSCRIT & DEMI-CERCLE DYNAMIQUE (ANGLE 90° + MÉDIANE — v129) ---------- */
const vlabCercleState = { deg: 58, rCm: 5, showMed: true };

function renderVLabCercle() {
  const st = vlabCercleState;
  const cx = 190, cy = 158, R = 112;
  const rad = (st.deg * Math.PI) / 180;
  const ax = cx - R, ay = cy, bx = cx + R, by = cy;
  const px = cx - R * Math.cos(rad), py = cy - R * Math.sin(rad);
  // Vecteurs unitaires CA et CB pour tracer le carré d'angle droit exact en C !
  const vax = ax - px, vay = ay - py, lenA = Math.hypot(vax, vay) || 1;
  const vbx = bx - px, vby = by - py, lenB = Math.hypot(vbx, vby) || 1;
  const sq = 13;
  const uax = (vax / lenA) * sq, uay = (vay / lenA) * sq;
  const ubx = (vbx / lenB) * sq, uby = (vby / lenB) * sq;
  const raPath = `M ${(px + uax).toFixed(1)},${(py + uay).toFixed(1)} L ${(px + uax + ubx).toFixed(1)},${(py + uay + uby).toFixed(1)} L ${(px + ubx).toFixed(1)},${(py + uby).toFixed(1)}`;
  const acCm = Math.round(2 * st.rCm * Math.sin(rad / 2) * 10) / 10;
  const bcCm = Math.round(2 * st.rCm * Math.cos(rad / 2) * 10) / 10;

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs" style="gap:14px;">
        <label style="font-size:0.84rem; font-weight:800;">Déplacer le point C sur le cercle :
          <input type="range" min="18" max="162" value="${st.deg}" style="width:170px;" oninput="vlabCercleState.deg=Number(this.value); renderVLabCercle();">
        </label>
        <label style="font-size:0.84rem; font-weight:800;">Rayon R = ${st.rCm} cm (AB = ${st.rCm * 2} cm)
          <input type="range" min="3" max="8" value="${st.rCm}" oninput="vlabCercleState.rCm=Number(this.value); renderVLabCercle();">
        </label>
        <label style="font-size:0.82rem; font-weight:800; cursor:pointer;">
          <input type="checkbox" ${st.showMed ? 'checked' : ''} onchange="vlabCercleState.showMed=this.checked; renderVLabCercle();"> Afficher la médiane [OC]
        </label>
      </div>
    </div>
    <div class="vlab-stage" style="align-items:center;">
      <svg viewBox="0 0 380 205" width="375" height="200" xmlns="http://www.w3.org/2000/svg">
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#cbd5e1" stroke-width="1.6" stroke-dasharray="4,3"/>
        <path d="M ${ax},${ay} A ${R},${R} 0 0,1 ${bx},${by}" fill="rgba(79,70,229,0.06)" stroke="#4f46e5" stroke-width="2.2"/>
        <polygon points="${ax},${ay} ${bx},${by} ${px.toFixed(1)},${py.toFixed(1)}" fill="rgba(79,70,229,0.14)" stroke="#0f172a" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="${raPath}" fill="none" stroke="#dc2626" stroke-width="2.2"/>
        ${st.showMed ? `<line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#16a34a" stroke-width="2.3" stroke-dasharray="5,3"/>` : ''}
        <circle cx="${cx}" cy="${cy}" r="4.5" fill="#16a34a"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="#dc2626" stroke="#fff" stroke-width="1.8"/>
        <text x="${ax - 12}" y="${ay + 5}" text-anchor="end" font-size="14" font-weight="900" fill="#0f172a">A</text>
        <text x="${bx + 12}" y="${by + 5}" text-anchor="start" font-size="14" font-weight="900" fill="#0f172a">B</text>
        <text x="${px.toFixed(1)}" y="${(py - 12).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">C (90° !)</text>
        <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="13" font-weight="900" fill="#16a34a">O (milieu)</text>
        <text x="${cx}" y="${cy + 36}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#4338ca">Diamètre AB = ${st.rCm * 2} cm • OA = OB = OC = ${st.rCm} cm</text>
      </svg>
      <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; font-size:0.88rem; font-weight:800;">
        <span class="flash-cat-pill" style="background:#fee2e2; color:#991b1b;">Angle ACB = 90,0° (constant !)</span>
        <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Médiane OC = AB ÷ 2 = ${st.rCm} cm</span>
        <span class="flash-cat-pill">AC ≈ ${fmtFr(acCm)} cm • BC ≈ ${fmtFr(bcCm)} cm</span>
      </div>
      <div class="vlab-explain" style="width:100%;">
        💡 Fais glisser le point <strong>C</strong> n'importe où sur le demi-cercle de diamètre [AB] : le triangle ABC reste <strong>toujours rectangle en C</strong>, et la médiane <strong>OC</strong> reste toujours égale au rayon <strong>${st.rCm} cm</strong> !
      </div>
    </div>`;
}

/* ---------- 17. SIMULATEUR TORTUE SCRATCH (POLYGONES & BOUCLES PAS-À-PAS — v129) ---------- */
const vlabScratchState = { sides: 5, step: 5 };

function renderVLabScratch() {
  const st = vlabScratchState;
  const n = st.sides;
  const rotDeg = Math.round((360 / n) * 10) / 10;
  const shown = Math.min(n, st.step);
  const R = 74, cx = 155, cy = 105;
  // Construire les sommets du polygone régulier
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (-Math.PI / 2) + (i * 2 * Math.PI) / n;
    pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
  }
  let segs = '';
  for (let i = 0; i < shown; i++) {
    segs += `<line x1="${pts[i][0].toFixed(1)}" y1="${pts[i][1].toFixed(1)}" x2="${pts[i + 1][0].toFixed(1)}" y2="${pts[i + 1][1].toFixed(1)}" stroke="${i === shown - 1 ? '#dc2626' : '#2563eb'}" stroke-width="3.2" stroke-linecap="round"/>`;
    segs += `<circle cx="${pts[i][0].toFixed(1)}" cy="${pts[i][1].toFixed(1)}" r="3.5" fill="#1e293b"/>`;
  }
  const curPt = pts[shown];
  const polyNames = { 3: 'Triangle équilatéral', 4: 'Carré', 5: 'Pentagone régulier', 6: 'Hexagone régulier', 8: 'Octogone régulier', 9: 'Ennéagone', 10: 'Décagone', 12: 'Dodécagone' };

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs" style="gap:12px;">
        <label style="font-size:0.84rem; font-weight:800;">Nombre de côtés n = <strong>${n}</strong>
          <input type="range" min="3" max="12" value="${n}" oninput="vlabScratchState.sides=Number(this.value); vlabScratchState.step=Number(this.value); renderVLabScratch();">
        </label>
        <span class="flash-cat-pill">${polyNames[n] || `Polygone à ${n} côtés`}</span>
      </div>
      <div class="vlab-inputs">
        <button type="button" class="btn btn-secondary" onclick="vlabScratchState.step=0; renderVLabScratch();">↺ Départ</button>
        <button type="button" class="btn btn-primary" ${shown >= n ? 'disabled' : ''} onclick="vlabScratchState.step=Math.min(vlabScratchState.sides,vlabScratchState.step+1); renderVLabScratch();">▶ +1 étape (${shown}/${n})</button>
        <button type="button" class="btn btn-success" onclick="vlabScratchState.step=vlabScratchState.sides; renderVLabScratch();">⏩ Tout tracer</button>
      </div>
    </div>
    <div class="vlab-stage" style="align-items:center;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:20px; width:100%;">
        <div style="background:#fffbeb; border:2px solid #f59e0b; border-radius:14px; padding:14px 16px; min-width:255px; font-family:system-ui, sans-serif;">
          <div style="background:#eab308; color:#fff; font-weight:900; padding:6px 12px; border-radius:8px; font-size:0.86rem;">🚩 Quand le drapeau vert est cliqué</div>
          <div style="background:#f97316; color:#fff; font-weight:900; padding:6px 12px; border-radius:8px; font-size:0.86rem; margin-top:4px;">🔁 répéter <strong>${n}</strong> fois</div>
          <div style="border-left:5px solid #f97316; margin-left:10px; padding-left:10px; display:flex; flex-direction:column; gap:4px; margin-top:4px;">
            <div style="background:#3b82f6; color:#fff; font-weight:800; padding:5px 10px; border-radius:7px; font-size:0.84rem;">avancer de <strong>80</strong> pas</div>
            <div style="background:#3b82f6; color:#fff; font-weight:800; padding:5px 10px; border-radius:7px; font-size:0.84rem;">tourner ↻ de <strong>${fmtFr(rotDeg)}°</strong></div>
          </div>
          <div style="margin-top:8px; font-size:0.8rem; font-weight:800; color:#92400e;">Tour complet : ${n} × ${fmtFr(rotDeg)}° = <strong>360°</strong> ✓</div>
        </div>

        <svg viewBox="0 0 310 210" width="305" height="205" style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:14px;" xmlns="http://www.w3.org/2000/svg">
          ${segs}
          <text x="${curPt[0].toFixed(1)}" y="${(curPt[1] + 6).toFixed(1)}" text-anchor="middle" font-size="18">🐱</text>
          <text x="155" y="198" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">Étape ${shown} / ${n} • Angle extérieur = 360° ÷ ${n} = ${fmtFr(rotDeg)}°</text>
        </svg>
      </div>
      <div class="vlab-explain" style="width:100%;">
        💡 Pour fermer n'importe quel polygone régulier à <strong>n côtés</strong>, le lutin doit tourner en tout de <strong>360°</strong> : à chaque sommet il tourne donc de <strong>360° ÷ n = ${fmtFr(rotDeg)}°</strong> (et non de l'angle intérieur !).
      </div>
    </div>`;
}

/* ---------- 18. ATELIER MODÈLES EN BARRES DYNAMIQUE — ÉCHELLE FIXE & DÉROULÉ (v131) ---------- */
let vlabBarState = { a: 5, b: 4, c: 2, sol: 6, step: 0 };

function vlabBarUpdateInputs() {
  const aEl = document.getElementById('vBarA');
  const bEl = document.getElementById('vBarB');
  const cEl = document.getElementById('vBarC');
  const sEl = document.getElementById('vBarSol');
  let a = Math.max(2, Math.min(7, parseInt(aEl ? aEl.value : vlabBarState.a, 10) || 5));
  let c = Math.max(1, Math.min(a - 1, parseInt(cEl ? cEl.value : vlabBarState.c, 10) || 2));
  let b = Math.max(2, Math.min(18, parseInt(bEl ? bEl.value : vlabBarState.b, 10) || 4));
  let sol = Math.max(2, Math.min(12, parseInt(sEl ? sEl.value : vlabBarState.sol, 10) || 6));
  vlabBarState = { a, b, c, sol, step: 0 };
  renderVLabBarres();
}

function vlabBarRandom() {
  const c = pick([1, 2, 3]);
  const diff = pick([2, 3, 4]);
  const a = Math.min(7, c + diff);
  const sol = randInt(3, 9);
  const b = randInt(3, 9);
  vlabBarState = { a, b, c, sol, step: 0 };
  renderVLabBarres();
}

function buildVLabBarStepSvg(st, stepIdx) {
  const { a, b, c, sol } = st;
  const diff = a - c;
  const d = diff * sol + b;
  const rem = d - b; // = diff * sol
  const totalVal = a * sol + b; // = c * sol + d

  // Échelle STRICTEMENT FIXE sur toute la résolution : 1 unité mathématique = u pixels
  const W = 500;
  const X0 = 10;
  const USABLE = 480;
  const u = USABLE / totalVal;
  const wX = sol * u;
  const wB = b * u;
  const wD = d * u;
  const wRem = rem * u;
  const yTop = 8;
  const yBot = 48;
  const H = 34;
  const pad = 1.4;

  const drawBlock = (x, y, w, label, kind) => {
    const rx = x + pad;
    const rw = Math.max(6, w - pad * 2);
    const cx = rx + rw / 2;
    const cy = y + H / 2 + 5;
    let fill = '#dbeafe', stroke = '#2563eb', textCol = '#1e3a8a', dash = '', op = '1';
    if (kind === 'b') { fill = '#fef3c7'; stroke = '#d97706'; textCol = '#92400e'; }
    else if (kind === 'd' || kind === 'rem' || kind === 'sol') { fill = '#dcfce7'; stroke = '#16a34a'; textCol = '#14532d'; }
    else if (kind === 'removed') { fill = '#f1f5f9'; stroke = '#ef4444'; textCol = '#94a3b8'; dash = ' stroke-dasharray="4,3"'; op = '0.55'; }
    else if (kind === 'ghost') { fill = '#f8fafc'; stroke = '#cbd5e1'; textCol = '#cbd5e1'; dash = ' stroke-dasharray="3,3"'; op = '0.35'; }

    const fs = rw < 28 ? 10 : (rw < 42 ? 12 : 14);
    const cross = kind === 'removed'
      ? `<line x1="${(rx + 3).toFixed(1)}" y1="${(y + H - 4).toFixed(1)}" x2="${(rx + rw - 3).toFixed(1)}" y2="${(y + 4).toFixed(1)}" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/>`
      : '';
    return `<g opacity="${op}">
      <rect x="${rx.toFixed(1)}" y="${y}" width="${rw.toFixed(1)}" height="${H}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="2"${dash}/>
      <text x="${cx.toFixed(1)}" y="${cy}" text-anchor="middle" font-size="${fs}" font-weight="900" font-family="system-ui, sans-serif" fill="${textCol}">${label}</text>
      ${cross}
    </g>`;
  };

  let svgParts = '';

  // Lignes de repère verticales subtiles pour matérialiser l'alignement fixe des colonnes
  const xCutLeft = X0 + c * wX;
  const xCutRight = X0 + a * wX;
  if (stepIdx >= 1) {
    svgParts += `<line x1="${xCutLeft.toFixed(1)}" y1="2" x2="${xCutLeft.toFixed(1)}" y2="88" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,3"/>`;
  }
  if (stepIdx >= 2) {
    svgParts += `<line x1="${xCutRight.toFixed(1)}" y1="2" x2="${xCutRight.toFixed(1)}" y2="88" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,3"/>`;
  }

  // Barre du HAUT : c premiers x + diff x restants + constante b
  for (let i = 0; i < a; i++) {
    const xPos = X0 + i * wX;
    let kind = 'x';
    if (i < c) {
      if (stepIdx === 1) kind = 'removed';
      else if (stepIdx >= 2) kind = 'ghost';
    }
    const lbl = (kind === 'ghost') ? '' : 'x';
    svgParts += drawBlock(xPos, yTop, wX, lbl, kind);
  }
  const bKindTop = stepIdx <= 1 ? 'b' : (stepIdx === 2 ? 'removed' : 'ghost');
  svgParts += drawBlock(xCutRight, yTop, wB, bKindTop === 'ghost' ? '' : `+${b}`, bKindTop);

  // Barre du BAS : c premiers x + constante d (puis rem + b barré, puis diff parts égales sol)
  for (let i = 0; i < c; i++) {
    const xPos = X0 + i * wX;
    const kind = stepIdx === 0 ? 'x' : (stepIdx === 1 ? 'removed' : 'ghost');
    svgParts += drawBlock(xPos, yBot, wX, kind === 'ghost' ? '' : 'x', kind);
  }
  if (stepIdx <= 1) {
    svgParts += drawBlock(xCutLeft, yBot, wD, String(d), 'd');
  } else if (stepIdx === 2) {
    svgParts += drawBlock(xCutLeft, yBot, wRem, String(rem), 'rem');
    svgParts += drawBlock(xCutRight, yBot, wB, `+${b}`, 'removed');
  } else {
    for (let i = 0; i < diff; i++) {
      svgParts += drawBlock(xCutLeft + i * wX, yBot, wX, String(sol), 'sol');
    }
    svgParts += drawBlock(xCutRight, yBot, wB, '', 'ghost');
  }

  return `<svg viewBox="0 0 ${W} 90" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Modèle en barres étape ${stepIdx}">${svgParts}</svg>`;
}

function renderVLabBarres() {
  const st = vlabBarState;
  const diff = st.a - st.c;
  const d = diff * st.sol + st.b;
  const rem = d - st.b;
  const totalVal = st.a * st.sol + st.b;
  const xSym = xVar();
  const cTerm = st.c === 1 ? xSym : `${st.c}${xSym}`;
  const diffTerm = diff === 1 ? xSym : `${diff}${xSym}`;
  const maxStep = diff === 1 ? 2 : 3;
  if (st.step > maxStep) st.step = maxStep;

  const stepsData = [
    {
      idx: 0,
      title: 'Départ — Équation initiale (les deux barres ont la même longueur totale)',
      opPill: '',
      calcHtml: `Chaque bloc <strong style="color:#1e3a8a;">${xSym}</strong> a strictement la même largeur en haut et en bas.`,
      eqHtml: `${st.a}${xSym} + ${st.b} = ${cTerm} + ${d}`,
      isSol: false
    },
    {
      idx: 1,
      title: `Étape 1 — On retire ${cTerm} de chaque côté (blocs barrés à gauche)`,
      opPill: `− ${cTerm} des deux côtés`,
      calcHtml: `${st.a}${xSym} + ${st.b} <span style="color:#dc2626;">− ${cTerm}</span> = ${cTerm} + ${d} <span style="color:#dc2626;">− ${cTerm}</span>`,
      eqHtml: `${diffTerm} + ${st.b} = ${d}`,
      isSol: false
    },
    {
      idx: 2,
      title: `Étape 2 — On retire ${st.b} de chaque côté (bloc +${st.b} barré à droite)`,
      opPill: `− ${st.b} des deux côtés`,
      calcHtml: `${diffTerm} + ${st.b} <span style="color:#dc2626;">− ${st.b}</span> = ${d} <span style="color:#dc2626;">− ${st.b}</span>`,
      eqHtml: `${diffTerm} = ${rem}`,
      isSol: diff === 1
    }
  ];

  if (diff > 1) {
    stepsData.push({
      idx: 3,
      title: `Étape 3 — On partage ${rem} en ${diff} parts égales`,
      opPill: `÷ ${diff} des deux côtés`,
      opDiv: true,
      calcHtml: `${xSym} = ${frac(String(rem), String(diff))} = ${rem} ÷ ${diff}`,
      eqHtml: `${xSym} = ${st.sol}`,
      isSol: true
    });
  }

  const visibleSteps = stepsData.slice(0, st.step + 1);

  document.getElementById('visualLabBody').innerHTML = `
    <div class="vlab-controls-bar">
      <div class="vlab-inputs" style="gap:6px; font-size:0.86rem;">
        <input type="number" id="vBarA" class="vlab-num-in" style="width:50px;" min="2" max="7" value="${st.a}" onchange="vlabBarUpdateInputs()">
        <span>${xSym} +</span>
        <input type="number" id="vBarB" class="vlab-num-in" style="width:50px;" min="2" max="18" value="${st.b}" onchange="vlabBarUpdateInputs()">
        <span>=</span>
        <input type="number" id="vBarC" class="vlab-num-in" style="width:50px;" min="1" max="${st.a - 1}" value="${st.c}" onchange="vlabBarUpdateInputs()">
        <span>${xSym} + <strong>${d}</strong></span>
        <span style="font-size:0.78rem; color:#64748b; margin-left:4px;">(${xSym} cible :</span>
        <input type="number" id="vBarSol" class="vlab-num-in" style="width:50px;" min="2" max="12" value="${st.sol}" onchange="vlabBarUpdateInputs()">
        <span style="font-size:0.78rem; color:#64748b;">)</span>
        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="vlabBarRandom()">🎲 Autre</button>
      </div>
      <div class="vlab-inputs" style="gap:6px;">
        <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.8rem;" ${st.step <= 0 ? 'disabled' : ''} onclick="vlabBarState.step=0; renderVLabBarres();">↺ Début</button>
        <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.8rem;" ${st.step <= 0 ? 'disabled' : ''} onclick="vlabBarState.step=Math.max(0,vlabBarState.step-1); renderVLabBarres();">◀ Préc.</button>
        <button type="button" class="btn btn-primary" style="padding:5px 11px; font-size:0.82rem;" ${st.step >= maxStep ? 'disabled' : ''} onclick="vlabBarState.step=Math.min(${maxStep},vlabBarState.step+1); renderVLabBarres();">▶ Étape suiv. (${st.step}/${maxStep})</button>
        <button type="button" class="btn btn-success" style="padding:5px 10px; font-size:0.8rem;" ${st.step >= maxStep ? 'disabled' : ''} onclick="vlabBarState.step=${maxStep}; renderVLabBarres();">⏩ Tout</button>
      </div>
    </div>

    <div class="vlab-stage" style="padding:14px; gap:10px;">
      <div class="vlab-bar-timeline">
        ${visibleSteps.map(s => {
          const isCur = s.idx === st.step;
          const isFin = s.isSol;
          return `
            <div class="vlab-bar-step-card ${isFin ? 'is-final' : (isCur ? 'is-current' : '')}">
              <div class="vlab-bar-step-head">
                <span class="vlab-bar-step-title">${s.title}</span>
                ${s.opPill ? `<span class="vlab-bar-op-pill ${s.opDiv ? 'is-div' : ''}">${s.opPill}</span>` : ''}
              </div>
              <div class="vlab-bar-step-grid">
                <div class="vlab-bar-svg-box">${buildVLabBarStepSvg(st, s.idx)}</div>
                <div class="vlab-bar-eq-box">
                  <div class="vlab-bar-calc-line">${s.calcHtml}</div>
                  <div class="vlab-bar-eq-line ${isFin ? 'is-sol' : ''}">${isFin ? '✅ ' : '⇒ '}${s.eqHtml}</div>
                </div>
              </div>
            </div>`;
        }).join('')}
      </div>

      ${st.step >= maxStep ? `
        <div class="vlab-explain" style="width:100%;">
          ✅ <strong>Vérification pour ${xSym} = ${st.sol} :</strong>
          Membre de gauche = ${st.a} × ${st.sol} + ${st.b} = <strong>${totalVal}</strong> &nbsp;•&nbsp;
          Membre de droite = ${st.c} × ${st.sol} + ${d} = <strong>${totalVal}</strong>. Les deux barres font bien ${totalVal} ✓ !
        </div>` : `
        <div style="font-size:0.82rem; font-weight:700; color:#475569; text-align:center;">
          💡 Clique sur <strong>▶ Étape suiv.</strong> pour conserver chaque schéma à l'écran et observer comment la taille des blocs <strong>${xSym}</strong> reste strictement identique jusqu'à la solution.
        </div>`}
    </div>`;
}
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
const DUEL_THEMES = [
  { id: 'mix', label: '🔀 Mix 4e (Tous les thèmes)' },
  { id: 'tables', label: '✖️ Tables & Calcul mental' },
  { id: 'relatifs', label: '± Relatifs (Toutes opérations)' },
  { id: 'relatifs_add', label: '± Relatifs (+ et − uniquement)' },
  { id: 'relatifs_mul', label: '± Relatifs (× et ÷ uniquement)' },
  { id: 'fractions', label: '🍰 Fractions rapides' },
  { id: 'litteral', label: '🔤 Calcul littéral (Réduire / Développer)' },
  { id: 'equations', label: '⚖️ Équations simples' },
  { id: 'puissances', label: '🔟 Puissances de 10 & Préfixes' },
  { id: 'carres', label: '√ Carrés & Racines carrées' },
  { id: 'pythagore', label: '📐 Pythagore (Hypoténuse / + ou −)' },
  { id: 'thales', label: '🔺 Théorème de Thalès' },
  { id: 'cosinus', label: '📏 Cosinus & Angles' },
  { id: 'prop', label: '📊 Pourcentages & Proportionnalité' },
  { id: 'vitesses', label: '🚗 Vitesses & Grandeurs composées' },
  { id: 'stats', label: '📈 Statistiques (Moyenne / Médiane)' },
  { id: 'probas', label: '🎲 Probabilités' },
  { id: 'volumes', label: '🧊 Espace & Volumes' },
  { id: 'transformations', label: '🔄 Transformations (Translation / Rotation)' },
  { id: 'arithmetique', label: '🔢 Arithmétique (Diviseurs / Premiers)' },
  { id: 'triangles_egaux', label: '📐 Triangles égaux (CCC / CAC / ACA)' },
  { id: 'milieux_cercle', label: '⭕ Milieux & Cercle circonscrit' },
  { id: 'fonctions', label: '📉 Notion de fonction (Images / Antécédents)' },
  { id: 'scratch', label: '🐱 Scratch (Variables & Boucles)' }
];

let duelState = {
  phase: 'setup', // 'setup' | 'playing' | 'finished'
  theme: 'mix',
  difficulty: 0,
  totalQ: 7,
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
}

function makeUniqueChoices(correctStr, distractors, count = 4) {
  const target = Math.max(2, Number(count) || 4);
  const pool = [String(correctStr)];
  for (const d of distractors) {
    const s = String(d);
    if (s && !pool.includes(s)) pool.push(s);
    if (pool.length === target) break;
  }
  let fallbackN = 1;
  while (pool.length < target) {
    const cand = String(fallbackN++);
    if (!pool.includes(cand)) pool.push(cand);
  }
  const shuffled = shuffle(pool);
  return { options: shuffled, correctIdx: shuffled.indexOf(String(correctStr)) };
}

function genDuelQuestion(theme, diff = 0) {
  const lvl = Number(diff) || 0; // 0 = Mixte, 1 = ⭐ Découverte, 2 = ⭐⭐ 4e, 3 = ⭐⭐⭐ Défi
  const pickByDiff = (l1, l2, l3) => {
    if (lvl === 1) return pick(l1);
    if (lvl === 2) return pick(l2);
    if (lvl === 3) return pick(l3);
    return pick([...l1, ...l2, ...l3]);
  };
  const fRel = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const fOp2 = (n) => (n < 0 ? `(−${Math.abs(n)})` : String(n));
  const gcd2 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const sFrac = (n, d) => {
    const sign = (n * d) < 0 ? '−' : '';
    const an = Math.abs(n), ad = Math.abs(d);
    const g = gcd2(an, ad);
    if (ad / g === 1) return `${sign}${an / g}`;
    return `${sign}${frac(String(an / g), String(ad / g))}`;
  };

  const realTheme = theme === 'mix'
    ? pick([
      'tables', 'relatifs', 'carres', 'pythagore', 'thales', 'cosinus',
      'puissances', 'equations', 'prop', 'vitesses', 'litteral', 'fractions',
      'stats', 'probas', 'volumes', 'transformations', 'arithmetique',
      'triangles_egaux', 'milieux_cercle', 'fonctions', 'scratch'
    ])
    : theme;

  /* ---------- 1. TABLES & CALCUL MENTAL (5 modèles) ---------- */
  if (realTheme === 'tables') {
    const mode = pickByDiff(['mul', 'dmq'], ['div', 'pow10', 'comp100'], ['decMul', 'div', 'comp100']);
    if (mode === 'mul') {
      const a = pick([4, 6, 7, 8, 9, 12]), b = pick([3, 4, 5, 6, 7, 8, 9]);
      const ans = a * b;
      const { options, correctIdx } = makeUniqueChoices(String(ans), [ans + a, ans - b, ans + 2, (a + 1) * b, Math.max(2, ans - a)].map(String));
      return { cat: 'Calcul mental', q: `<strong>${a} × ${b}</strong> = ?`, options, correctIdx, explain: `${a} × ${b} = ${ans}.` };
    }
    if (mode === 'dmq') {
      const kind = pick(['double', 'moitie', 'quart']);
      if (kind === 'double') {
        const n = pick([14, 17, 18, 23, 26, 28, 35, 45, 48]);
        const ans = n * 2;
        const { options, correctIdx } = makeUniqueChoices(String(ans), [ans + 2, ans - 2, ans + 10, n + 2].map(String));
        return { cat: 'Calcul mental', q: `Quel est le <strong>double</strong> de <strong>${n}</strong> ?`, options, correctIdx, explain: `2 × ${n} = ${ans}.` };
      }
      if (kind === 'moitie') {
        const n = pick([26, 34, 38, 46, 54, 68, 74, 86, 94]);
        const ans = n / 2;
        const { options, correctIdx } = makeUniqueChoices(String(ans), [ans + 1, ans - 1, ans + 5, ans - 2].map(String));
        return { cat: 'Calcul mental', q: `Quelle est la <strong>moitié</strong> de <strong>${n}</strong> ?`, options, correctIdx, explain: `${n} ÷ 2 = ${ans}.` };
      }
      const n = pick([24, 36, 48, 60, 72, 84, 96, 120]);
      const ans = n / 4;
      const { options, correctIdx } = makeUniqueChoices(String(ans), [n / 2, ans + 2, ans - 2, ans + 4].map(String));
      return { cat: 'Calcul mental', q: `Quel est le <strong>quart</strong> de <strong>${n}</strong> ?`, options, correctIdx, explain: `${n} ÷ 4 = ${ans} (la moitié de la moitié).` };
    }
    if (mode === 'div') {
      const b = pick([4, 6, 7, 8, 9]), qv = pick([4, 5, 6, 7, 8, 9, 12]);
      const a = b * qv;
      const { options, correctIdx } = makeUniqueChoices(String(qv), [qv + 1, qv - 1, qv + 2, Math.max(2, qv - 2)].map(String));
      return { cat: 'Calcul mental', q: `<strong>${a} ÷ ${b}</strong> = ?`, options, correctIdx, explain: `${b} × ${qv} = ${a}, donc ${a} ÷ ${b} = ${qv}.` };
    }
    if (mode === 'pow10') {
      const cfg = pick([
        { q: '3,4 × 100', ans: '340', bad: ['34', '3 400', '0,34'] },
        { q: '0,65 × 10', ans: '6,5', bad: ['65', '0,065', '650'] },
        { q: '42 ÷ 10', ans: '4,2', bad: ['0,42', '420', '4,02'] },
        { q: '7,5 ÷ 100', ans: '0,075', bad: ['0,75', '750', '0,0075'] },
        { q: '1,25 × 100', ans: '125', bad: ['12,5', '1 250', '0,125'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
      return { cat: 'Calcul mental', q: `<strong>${cfg.q}</strong> = ?`, options, correctIdx, explain: `Décalage de virgule : ${cfg.q} = ${cfg.ans}.` };
    }
    if (mode === 'comp100') {
      const a = pick([27, 34, 38, 43, 47, 56, 62, 68, 73, 84]);
      const ans = 100 - a;
      const { options, correctIdx } = makeUniqueChoices(String(ans), [ans + 10, Math.max(1, ans - 10), ans + 2, ans - 2].map(String));
      return { cat: 'Calcul mental', q: `<strong>100 − ${a}</strong> = ?`, options, correctIdx, explain: `${a} + ${ans} = 100.` };
    }
    const cfg = pick([
      { q: '18 × 0,5', ans: '9', bad: ['36', '18,5', '4,5'], ex: 'Multiplier par 0,5 revient à diviser par 2 : 18 ÷ 2 = 9.' },
      { q: '28 × 0,25', ans: '7', bad: ['14', '56', '6'], ex: 'Multiplier par 0,25 revient à diviser par 4 : 28 ÷ 4 = 7.' },
      { q: '12 ÷ 0,5', ans: '24', bad: ['6', '12,5', '48'], ex: 'Diviser par 0,5 revient à multiplier par 2 : 12 × 2 = 24.' },
      { q: '36 × 0,25', ans: '9', bad: ['18', '72', '12'], ex: '36 ÷ 4 = 9.' },
      { q: '15 ÷ 0,5', ans: '30', bad: ['7,5', '45', '3'], ex: 'Diviser par 0,5 = multiplier par 2 : 15 × 2 = 30.' }
    ]);
    const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
    return { cat: 'Calcul mental', q: `<strong>${cfg.q}</strong> = ?`, options, correctIdx, explain: cfg.ex };
  }

  /* ---------- 2. NOMBRES RELATIFS (7 modèles + filtres add/mul) ---------- */
  if (realTheme === 'relatifs' || realTheme === 'relatifs_add' || realTheme === 'relatifs_mul') {
    let type;
    if (realTheme === 'relatifs_add') type = pickByDiff(['add', 'sub'], ['add', 'sub', 'subNeg'], ['subNeg', 'sub']);
    else if (realTheme === 'relatifs_mul') type = pickByDiff(['mul'], ['mul', 'div'], ['mul', 'div', 'sign4', 'sqTrap']);
    else type = pickByDiff(['add', 'sub'], ['mul', 'div', 'subNeg'], ['prio', 'sqTrap', 'sign4']);

    if (type === 'mul') {
      let a = pick([-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7]);
      let b = pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5]);
      if (a > 0 && b > 0) b = -b;
      const ans = a * b;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [-ans, ans + b, ans - a, a + b].map(fRel));
      return { cat: 'Relatifs (×)', q: `<strong>${fRel(a)} × ${fOp2(b)}</strong> = ?`, options, correctIdx, explain: `${(a < 0) === (b < 0) ? 'Mêmes signes → (+)' : 'Signes contraires → (−)'} : ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(ans)} ⇒ ${fRel(ans)}.` };
    }
    if (type === 'div') {
      let d = pick([-8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7]);
      let qVal = pick([-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7]);
      if (d > 0 && qVal > 0) d = -d;
      const num = d * qVal;
      const { options, correctIdx } = makeUniqueChoices(fRel(qVal), [-qVal, qVal + 2, qVal - 2, -qVal + 1].map(fRel));
      return { cat: 'Relatifs (÷)', q: `<strong>${fRel(num)} ÷ ${fOp2(d)}</strong> = ?`, options, correctIdx, explain: `${(num < 0) === (d < 0) ? 'Mêmes signes → (+)' : 'Signes contraires → (−)'} : ${fRel(num)} ÷ ${fOp2(d)} = ${fRel(qVal)}.` };
    }
    if (type === 'subNeg') {
      const a = pick([-8, -5, -3, 2, 4, 6, 7]);
      const b = -pick([3, 4, 5, 6, 7, 8]);
      const ans = a - b;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [a + b, -ans, ans + 2, ans - 2].map(fRel));
      return { cat: 'Relatifs (−)', q: `<strong>${fRel(a)} − ${fOp2(b)}</strong> = ?`, options, correctIdx, explain: `Soustraire ${fOp2(b)}, c'est ajouter +${Math.abs(b)} : ${fRel(a)} + ${Math.abs(b)} = ${fRel(ans)}.` };
    }
    if (type === 'sub') {
      let a = pick([-9, -8, -7, -6, -5, -4, -3, 2, 3, 4, 5]);
      let b = pick([3, 4, 5, 6, 7, 8, 9]);
      if (a > 0 && a >= b) a = -a;
      const ans = a - b;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [a + b, -ans, ans + 2, ans - 2, b - a].map(fRel));
      return { cat: 'Relatifs (−)', q: `<strong>${fRel(a)} − ${b}</strong> = ?`, options, correctIdx, explain: `${fRel(a)} − ${b} = ${fRel(ans)}.` };
    }
    if (type === 'prio') {
      const a = pick([-7, -5, -3, 2, 4, 6]);
      const b = pick([-4, -3, -2, 3, 4]);
      const c = pick([-5, -3, -2, 3, 4]);
      const prod = b * c, ans = a + prod;
      const wrongNoPrio = (a + b) * c;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [wrongNoPrio, a - prod, -ans, ans + 2].map(fRel));
      return { cat: 'Priorités (Relatifs)', q: `<strong>${fRel(a)} + ${fOp2(b)} × ${fOp2(c)}</strong> = ?`, options, correctIdx, explain: `Multiplication prioritaire : ${fRel(b)} × ${fOp2(c)} = ${fRel(prod)}, puis ${fRel(a)} + ${fOp2(prod)} = ${fRel(ans)}.` };
    }
    if (type === 'sqTrap') {
      const a = pick([3, 4, 5, 6, 7, 8, 9]);
      const withParen = Math.random() < 0.5;
      const ans = withParen ? a * a : -(a * a);
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [fRel(-ans), fRel(a * 2), fRel(-a * 2), fRel(ans + a)]);
      return {
        cat: 'Piège des carrés',
        q: withParen ? `Calcule : <strong>(−${a})²</strong>` : `Calcule : <strong>−${a}²</strong>`,
        options, correctIdx,
        explain: withParen ? `(−${a}) × (−${a}) = +${a * a} (le signe − est dans la parenthèse).` : `−(${a} × ${a}) = −${a * a} (le carré ne porte que sur ${a} !).`
      };
    }
    if (type === 'sign4') {
      const fs = [pick([-4, -3, -2, 2, 3]), pick([-5, -2, -1, 4]), pick([-3, -2, 5]), pick([-2, -1, 3])];
      const negs = fs.filter(v => v < 0).length;
      const isPos = negs % 2 === 0;
      const expr = fs.map((v, i) => (i === 0 ? fRel(v) : fOp2(v))).join(' × ');
      const { options, correctIdx } = makeUniqueChoices(isPos ? 'POSITIF (+)' : 'NÉGATIF (−)', [isPos ? 'NÉGATIF (−)' : 'POSITIF (+)', 'NUL (0)', 'Impossible à savoir']);
      return { cat: 'Signe d’un produit', q: `Quel est le <strong>signe</strong> de : <strong>${expr}</strong> ?`, options, correctIdx, explain: `${negs} facteur${negs > 1 ? 's' : ''} négatif${negs > 1 ? 's' : ''} (${isPos ? 'pair → POSITIF' : 'impair → NÉGATIF'}).` };
    }
    let a = pick([-12, -10, -9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8]);
    let b = pick([-11, -9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8]);
    if (a > 0 && b > 0) b = -b;
    const ans = a + b;
    const { options, correctIdx } = makeUniqueChoices(fRel(ans), [a - b, -ans, ans + 2, ans - 2, -(Math.abs(a) + Math.abs(b))].map(fRel));
    return { cat: 'Relatifs (+)', q: `<strong>${fRel(a)} + ${fOp2(b)}</strong> = ?`, options, correctIdx, explain: `${fRel(a)} + ${fOp2(b)} = ${fRel(ans)}.` };
  }

  /* ---------- 3. CARRÉS & RACINES CARRÉES (3 modèles) ---------- */
  if (realTheme === 'carres') {
    const type = pickByDiff(['sq', 'sqrt'], ['sq', 'sqrt'], ['enc', 'sqrt']);
    if (type === 'sq') {
      const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15]);
      const ans = n * n;
      const { options, correctIdx } = makeUniqueChoices(String(ans), [n * 2, ans + n, ans - 1, (n + 1) * (n + 1)].map(String));
      return { cat: 'Carrés parfaits', q: `Calcule <strong>${n}²</strong>`, options, correctIdx, explain: `${n}² = ${n} × ${n} = ${ans}.` };
    }
    if (type === 'sqrt') {
      const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
      const sq = n * n;
      const { options, correctIdx } = makeUniqueChoices(String(n), [Math.round(sq / 2), n + 1, Math.max(1, n - 1), n + 2].map(String));
      return { cat: 'Racines carrées', q: `Calcule <strong>${sqrt(String(sq))}</strong>`, options, correctIdx, explain: `${n}² = ${sq}, donc ${sqrt(String(sq))} = ${n}.` };
    }
    const low = pick([3, 4, 5, 6, 7, 8, 9]);
    const val = randInt(low * low + 1, (low + 1) * (low + 1) - 1);
    const ans = `${low} et ${low + 1}`;
    const { options, correctIdx } = makeUniqueChoices(ans, [
      `${low - 1} et ${low}`,
      `${low + 1} et ${low + 2}`,
      `${Math.floor(val / 2)} et ${Math.floor(val / 2) + 1}`
    ]);
    return { cat: 'Encadrement', q: `Entre quels entiers est <strong>${sqrt(String(val))}</strong> ?`, options, correctIdx, explain: `${low}² = ${low * low} < ${val} < ${(low + 1) * (low + 1)} = ${low + 1}².` };
  }

  /* ---------- 4. PYTHAGORE (4 modèles) ---------- */
  if (realTheme === 'pythagore') {
    const type = pickByDiff(['hyp', 'op'], ['triple', 'op'], ['side', 'recip']);
    if (type === 'hyp') {
      const sets = [['A', 'B', 'C'], ['D', 'E', 'F'], ['I', 'J', 'K'], ['M', 'N', 'P'], ['R', 'S', 'T']];
      const [x, y, z] = pick(sets);
      const ra = pick([x, y, z]);
      const others = [x, y, z].filter(l => l !== ra);
      const ans = `[${others[0]}${others[1]}]`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`[${ra}${others[0]}]`, `[${ra}${others[1]}]`, `Le point ${ra}`]);
      return { cat: 'Pythagore', q: `Triangle <strong>${x}${y}${z}</strong> rectangle en <strong>${ra}</strong>.<br>Quelle est l'hypoténuse ?`, options, correctIdx, explain: `L'hypoténuse est toujours le côté opposé à l'angle droit ${ra} : c'est [${others[0]}${others[1]}].` };
    }
    if (type === 'op') {
      const findHyp = Math.random() < 0.5;
      const q = findHyp
        ? `Dans un triangle rectangle, on cherche l'<strong>hypoténuse</strong>.<br>Quelle opération fait-on avec les carrés ?`
        : `Dans un triangle rectangle, on cherche un <strong>côté de l'angle droit</strong>.<br>Quelle opération fait-on avec les carrés ?`;
      const ans = findHyp ? 'Addition (+)' : 'Soustraction (−)';
      const { options, correctIdx } = makeUniqueChoices(ans, [findHyp ? 'Soustraction (−)' : 'Addition (+)', 'Multiplication (×)', 'Division (÷)']);
      return { cat: 'Pythagore', q, options, correctIdx, explain: findHyp ? `Hyp² = Côté1² + Côté2² (addition).` : `Côté² = Hyp² − Autre côté² (soustraction).` };
    }
    if (type === 'side') {
      const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
      const { options, correctIdx } = makeUniqueChoices(`${b} cm`, [`${c - a} cm`, `${b + 2} cm`, `${c + a} cm`]);
      return { cat: 'Pythagore (Côté)', q: `Triangle rectangle : hypoténuse = <strong>${c} cm</strong>, un côté = <strong>${a} cm</strong>.<br>Autre côté de l'angle droit ?`, options, correctIdx, explain: `${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b} ⇒ √${b * b} = ${b} cm.` };
    }
    if (type === 'recip') {
      const isRight = Math.random() < 0.5;
      const [a, b, c] = isRight ? pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]) : pick([[4, 5, 7], [5, 6, 8], [6, 7, 10]]);
      const { options, correctIdx } = makeUniqueChoices(isRight ? 'OUI (rectangle)' : 'NON (pas rectangle)', [isRight ? 'NON (pas rectangle)' : 'OUI (rectangle)', 'Équilatéral', 'Impossible à savoir']);
      return { cat: 'Réciproque Pythagore', q: `Un triangle a pour côtés <strong>${a} cm, ${b} cm et ${c} cm</strong>.<br>Est-il rectangle ?`, options, correctIdx, explain: `${a}² + ${b}² = ${a * a + b * b} ${isRight ? '=' : '≠'} ${c}² (${c * c}).` };
    }
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
    const { options, correctIdx } = makeUniqueChoices(`${c} cm`, [`${a + b} cm`, `${c + 2} cm`, `${c - 1} cm`]);
    return { cat: 'Pythagore', q: `Côtés de l'angle droit : <strong>${a} cm</strong> et <strong>${b} cm</strong>.<br>Hypoténuse = ?`, options, correctIdx, explain: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} ⇒ √${c * c} = ${c} cm.` };
  }

  /* ---------- 5. PUISSANCES (6 modèles) ---------- */
  if (realTheme === 'puissances') {
    const type = pickByDiff(['mul', 'dec'], ['div', 'neg', 'prefix'], ['powPow', 'sciNot', 'div']);
    if (type === 'mul') {
      const a = randInt(2, 6), b = randInt(2, 5);
      const ans = `10<sup>${a + b}</sup>`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`10<sup>${a * b}</sup>`, `10<sup>${Math.abs(a - b) + 1}</sup>`, `100<sup>${a + b}</sup>`]);
      return { cat: 'Puissances de 10', q: `<strong>10<sup>${a}</sup> × 10<sup>${b}</sup></strong> = ?`, options, correctIdx, explain: `On additionne les exposants : ${a} + ${b} = ${a + b}.` };
    }
    if (type === 'div') {
      const a = randInt(5, 9), b = randInt(2, 4);
      const ans = `10<sup>${a - b}</sup>`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`10<sup>${a + b}</sup>`, `10<sup>${a * b}</sup>`, `10<sup>${b - a}</sup>`]);
      return { cat: 'Puissances de 10', q: `<strong>${frac(`10<sup>${a}</sup>`, `10<sup>${b}</sup>`)}</strong> = ?`, options, correctIdx, explain: `On soustrait les exposants : ${a} − ${b} = ${a - b}.` };
    }
    if (type === 'powPow') {
      const m = pick([-3, -2, 2, 3, 4]), n = pick([2, 3, 4]);
      const p = m * n;
      const fmtE = (e) => (e < 0 ? `−${Math.abs(e)}` : String(e));
      const ans = `10<sup>${fmtE(p)}</sup>`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`10<sup>${fmtE(m + n)}</sup>`, `10<sup>${fmtE(-p)}</sup>`, `10<sup>${fmtE(p + 1)}</sup>`]);
      return { cat: 'Puissances de 10', q: `<strong>(10<sup>${fmtE(m)}</sup>)<sup>${n}</sup></strong> = ?`, options, correctIdx, explain: `On multiplie les exposants : ${fmtE(m)} × ${n} = ${fmtE(p)}.` };
    }
    if (type === 'prefix') {
      const it = pick([
        { name: 'kilo (k)', e: '3', bad: ['10<sup>6</sup>', '10<sup>2</sup>', '10<sup>−3</sup>'] },
        { name: 'Méga (M)', e: '6', bad: ['10<sup>3</sup>', '10<sup>9</sup>', '10<sup>−6</sup>'] },
        { name: 'Giga (G)', e: '9', bad: ['10<sup>6</sup>', '10<sup>12</sup>', '10<sup>−9</sup>'] },
        { name: 'Téra (T)', e: '12', bad: ['10<sup>9</sup>', '10<sup>6</sup>', '10<sup>15</sup>'] },
        { name: 'milli (m)', e: '−3', bad: ['10<sup>3</sup>', '10<sup>−2</sup>', '10<sup>−6</sup>'] },
        { name: 'micro (µ)', e: '−6', bad: ['10<sup>−3</sup>', '10<sup>−9</sup>', '10<sup>6</sup>'] },
        { name: 'nano (n)', e: '−9', bad: ['10<sup>−6</sup>', '10<sup>−12</sup>', '10<sup>9</sup>'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(`10<sup>${it.e}</sup>`, it.bad);
      return { cat: 'Préfixes scientifiques', q: `Quelle puissance de 10 correspond au préfixe <strong>${it.name}</strong> ?`, options, correctIdx, explain: `Le préfixe ${it.name} vaut 10<sup>${it.e}</sup>.` };
    }
    if (type === 'sciNot') {
      const cfg = pick([
        { q: '45 000', ans: '4,5 × 10<sup>4</sup>', bad: ['45 × 10<sup>3</sup>', '4,5 × 10<sup>3</sup>', '0,45 × 10<sup>5</sup>'] },
        { q: '320 000', ans: '3,2 × 10<sup>5</sup>', bad: ['32 × 10<sup>4</sup>', '3,2 × 10<sup>4</sup>', '3,2 × 10<sup>6</sup>'] },
        { q: '0,0074', ans: '7,4 × 10<sup>−3</sup>', bad: ['7,4 × 10<sup>−4</sup>', '74 × 10<sup>−4</sup>', '7,4 × 10<sup>3</sup>'] },
        { q: '0,00051', ans: '5,1 × 10<sup>−4</sup>', bad: ['5,1 × 10<sup>−5</sup>', '51 × 10<sup>−5</sup>', '5,1 × 10<sup>4</sup>'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
      return { cat: 'Notation scientifique', q: `Écriture scientifique de <strong>${cfg.q}</strong> ?`, options, correctIdx, explain: `Un seul chiffre non nul avant la virgule (1 ≤ a < 10) : ${cfg.q} = ${cfg.ans}.` };
    }
    if (type === 'dec') {
      const base = pick([2.4, 3.5, 4.2, 6.8, 1.25]), p = pick([1, 2, 3]);
      const ans = fmtSp(base * Math.pow(10, p));
      const { options, correctIdx } = makeUniqueChoices(ans, [fmtSp(base * Math.pow(10, p + 1)), fmtSp(base * Math.pow(10, Math.max(0, p - 1))), fmtFr(base / Math.pow(10, p))]);
      return { cat: 'Puissances de 10', q: `<strong>${fmtFr(base)} × 10<sup>${p}</sup></strong> = ?`, options, correctIdx, explain: `On décale la virgule de ${p} rang${p > 1 ? 's' : ''} vers la droite : ${ans}.` };
    }
    const base = pick([45, 32, 7, 18, 6]), p = pick([1, 2]);
    const ans = fmtFr(base / Math.pow(10, p));
    const { options, correctIdx } = makeUniqueChoices(ans, [fmtSp(base * Math.pow(10, p)), fmtFr(base / Math.pow(10, p + 1)), fmtFr(base / Math.pow(10, Math.max(0, p - 1)))]);
    return { cat: 'Puissances de 10', q: `<strong>${base} × 10<sup>−${p}</sup></strong> = ?`, options, correctIdx, explain: `Exposant négatif → on décale la virgule de ${p} rang${p > 1 ? 's' : ''} vers la gauche : ${ans}.` };
  }

  /* ---------- 6. ÉQUATIONS (6 modèles) ---------- */
  if (realTheme === 'equations') {
    const type = pickByDiff(['mul', 'add'], ['two', 'test'], ['negSol', 'bothSides']);
    if (type === 'mul') {
      const a = pick([2, 3, 4, 5, 6, 7]), x = randInt(2, 9);
      const ans = `${xVar()} = ${x}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${a * x - a}`, `${xVar()} = ${x + 1}`, `${xVar()} = ${a * x + a}`]);
      return { cat: 'Équations', q: `Résous : <strong>${a}${xVar()} = ${a * x}</strong>`, options, correctIdx, explain: `On divise par ${a} : ${a * x} ÷ ${a} = ${x}.` };
    }
    if (type === 'add') {
      const b = randInt(3, 12), x = randInt(2, 12);
      const ans = `${xVar()} = ${x}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${x + 2 * b}`, `${xVar()} = ${x + 2}`, `${xVar()} = ${Math.max(1, x - 1)}`]);
      return { cat: 'Équations', q: `Résous : <strong>${xVar()} + ${b} = ${x + b}</strong>`, options, correctIdx, explain: `${x + b} − ${b} = ${x}.` };
    }
    if (type === 'test') {
      const a = pick([2, 3, 4]), b = randInt(1, 6), x = randInt(2, 6);
      const ok = Math.random() < 0.5;
      const rhs = ok ? a * x + b : a * x + b + pick([-2, 2, 3]);
      const { options, correctIdx } = makeUniqueChoices(ok ? 'OUI (solution)' : 'NON (pas solution)', [ok ? 'NON (pas solution)' : 'OUI (solution)', 'Seulement si x < 0', 'Impossible à savoir']);
      return { cat: 'Tester une équation', q: `<strong>${x}</strong> est-il solution de <strong>${a}${xVar()} + ${b} = ${rhs}</strong> ?`, options, correctIdx, explain: `${a} × ${x} + ${b} = ${a * x + b} ${ok ? '=' : '≠'} ${rhs}.` };
    }
    if (type === 'negSol') {
      const a = pick([2, 3, 4, 5]), x = -randInt(2, 6), b = randInt(3, 9);
      const c = a * x + b;
      const ans = `${xVar()} = ${fRel(x)}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${Math.abs(x)}`, `${xVar()} = ${fRel(x - 1)}`, `${xVar()} = ${fRel(x + 2)}`]);
      return { cat: 'Équations (Relatifs)', q: `Résous : <strong>${a}${xVar()} + ${b} = ${fRel(c)}</strong>`, options, correctIdx, explain: `${a}x = ${fRel(c)} − ${b} = ${fRel(c - b)} ⇒ x = ${fRel(x)}.` };
    }
    if (type === 'bothSides') {
      const c = pick([2, 3]), diffA = pick([2, 3]), a = c + diffA;
      const x = randInt(2, 7), b = randInt(1, 6), d = diffA * x + b;
      const ans = `${xVar()} = ${x}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${x + 1}`, `${xVar()} = ${Math.max(1, x - 1)}`, `${xVar()} = ${d - b}`]);
      return { cat: 'Équations (ax+b = cx+d)', q: `Résous : <strong>${a}${xVar()} + ${b} = ${c}${xVar()} + ${d}</strong>`, options, correctIdx, explain: `${a}x − ${c}x = ${d} − ${b} ⇒ ${diffA}x = ${d - b} ⇒ x = ${x}.` };
    }
    const a = pick([2, 3, 4]), x = randInt(2, 8), b = randInt(1, 7), c = a * x + b;
    const ans = `${xVar()} = ${x}`;
    const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${x + 1}`, `${xVar()} = ${Math.max(1, x - 1)}`, `${xVar()} = ${c - b}`]);
    return { cat: 'Équations', q: `Résous : <strong>${a}${xVar()} + ${b} = ${c}</strong>`, options, correctIdx, explain: `${a}x = ${c} − ${b} = ${c - b} ⇒ x = ${x}.` };
  }

  /* ---------- 7. PROPORTIONNALITÉ & POURCENTAGES (6 modèles) ---------- */
  if (realTheme === 'prop') {
    const mode = pickByDiff(['pct', 'cross'], ['cm', 'solde', 'findPct'], ['ratio', 'echelle', 'cm']);
    if (mode === 'cross') {
      const a = pick([2, 3, 4, 5]), k = pick([3, 4, 5, 6]), c = a * pick([2, 3]);
      const b = a * k, ans = c * k;
      const { options, correctIdx } = makeUniqueChoices(`${ans} €`, [`${ans + k} €`, `${Math.max(2, ans - k)} €`, `${b + c} €`]);
      return { cat: 'Proportionnalité', q: `<strong>${a} cahiers</strong> coûtent <strong>${b} €</strong>.<br>Combien coûtent <strong>${c} cahiers</strong> ?`, options, correctIdx, explain: `1 cahier = ${k} €, donc ${c} × ${k} = ${ans} €.` };
    }
    if (mode === 'cm') {
      const isUp = Math.random() < 0.5;
      const p = pick([5, 10, 15, 20, 25, 30, 40]);
      const cm = isUp ? (1 + p / 100) : (1 - p / 100);
      const ans = `× ${fmtFr(cm)}`;
      const bad = isUp
        ? [`× ${fmtFr(p / 100)}`, `× ${fmtFr(1 - p / 100)}`, `× ${fmtFr(1 + p / 10)}`]
        : [`× ${fmtFr(p / 100)}`, `× ${fmtFr(1 + p / 100)}`, `× ${fmtFr(Math.max(0.1, cm - 0.1))}`];
      const { options, correctIdx } = makeUniqueChoices(ans, bad);
      return { cat: 'Coeff. multiplicateur', q: `Par quel nombre multiplie-t-on pour <strong>${isUp ? `augmenter de +${p} %` : `réduire de −${p} %`}</strong> ?`, options, correctIdx, explain: `${isUp ? `1 + ${fmtFr(p / 100)}` : `1 − ${fmtFr(p / 100)}`} = ${fmtFr(cm)}.` };
    }
    if (mode === 'solde') {
      const base = pick([40, 50, 60, 80, 100, 120]), p = pick([10, 20, 25, 50]);
      const red = (base * p) / 100, fin = base - red;
      const { options, correctIdx } = makeUniqueChoices(`${fin} €`, [`${red} €`, `${base - p} €`, `${base + red} €`]);
      return { cat: 'Soldes', q: `Un article à <strong>${base} €</strong> est soldé à <strong>−${p} %</strong>.<br>Nouveau prix ?`, options, correctIdx, explain: `Réduction = ${red} €, donc ${base} − ${red} = ${fin} €.` };
    }
    if (mode === 'findPct') {
      const cfg = pick([
        { k: 6, n: 20, p: 30 }, { k: 9, n: 20, p: 45 }, { k: 12, n: 25, p: 48 },
        { k: 15, n: 25, p: 60 }, { k: 18, n: 20, p: 90 }, { k: 15, n: 50, p: 30 }
      ]);
      const { options, correctIdx } = makeUniqueChoices(`${cfg.p} %`, [`${cfg.k} %`, `${100 - cfg.p} %`, `${cfg.p + 10} %`]);
      return { cat: 'Pourcentages', q: `Dans un groupe de <strong>${cfg.n} élèves</strong>, <strong>${cfg.k}</strong> font du sport.<br>Quel pourcentage cela représente-t-il ?`, options, correctIdx, explain: `${cfg.k} ÷ ${cfg.n} × 100 = ${cfg.p} %.` };
    }
    if (mode === 'ratio') {
      const a = pick([2, 3]), b = pick([3, 5]), u = pick([4, 5, 6, 8]);
      const tot = (a + b) * u, partA = a * u;
      const { options, correctIdx } = makeUniqueChoices(`${partA} €`, [`${b * u} €`, `${u} €`, `${Math.round(tot / 2)} €`]);
      return { cat: 'Ratios (BO 2026)', q: `On partage <strong>${tot} €</strong> dans le ratio <strong>${a} : ${b}</strong>.<br>Combien vaut la 1<sup>re</sup> part (${a}) ?`, options, correctIdx, explain: `${a} + ${b} = ${a + b} parts → 1 part = ${u} € → ${a} × ${u} = ${partA} €.` };
    }
    if (mode === 'echelle') {
      const cfg = pick([
        { ech: '1 / 20 000', mPerCm: 200, cm: 4, ans: '800 m', bad: ['80 m', '8 km', '200 m'] },
        { ech: '1 / 25 000', mPerCm: 250, cm: 6, ans: '1 500 m', bad: ['150 m', '15 km', '750 m'] },
        { ech: '1 / 50 000', mPerCm: 500, cm: 3, ans: '1,5 km', bad: ['150 m', '15 km', '5 km'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
      return { cat: 'Échelles', q: `Carte au <strong>${cfg.ech}</strong> (1 cm = ${cfg.mPerCm} m).<br>Distance réelle pour <strong>${cfg.cm} cm</strong> sur la carte ?`, options, correctIdx, explain: `${cfg.cm} × ${cfg.mPerCm} m = ${cfg.ans}.` };
    }
    const p = pick([10, 20, 25, 50]);
    const base = p === 25 ? pick([20, 40, 60, 80, 120, 200]) : pick([30, 40, 50, 60, 80, 90, 120, 150, 200]);
    const res = (base * p) / 100;
    const ans = `${fmtFr(res)} €`;
    const { options, correctIdx } = makeUniqueChoices(ans, [`${fmtFr(res * 2)} €`, `${fmtFr(base - res)} €`, `${fmtFr(res / 2)} €`]);
    return { cat: 'Pourcentages', q: `<strong>${p} %</strong> de <strong>${base} €</strong> = ?`, options, correctIdx, explain: `(${base} × ${p}) ÷ 100 = ${fmtFr(res)} €.` };
  }

  /* ---------- 8. CALCUL LITTÉRAL (7 modèles) ---------- */
  if (realTheme === 'litteral') {
    const type = pickByDiff(['add', 'mul'], ['devPos', 'subst', 'pair'], ['devNeg', 'fact', 'substNeg']);
    if (type === 'add') {
      const a = randInt(2, 8), b = randInt(2, 7);
      const ans = `${a + b}${xVar()}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${a + b}${xVar()}²`, `${a * b}${xVar()}`, `${a + b}`]);
      return { cat: 'Calcul littéral', q: `Réduis : <strong>${a}${xVar()} + ${b}${xVar()}</strong>`, options, correctIdx, explain: `Même famille en x : (${a} + ${b})x = ${a + b}x (pas x² !).` };
    }
    if (type === 'mul') {
      const a = randInt(2, 6), b = randInt(2, 5);
      const ans = `${a * b}${xVar()}²`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${a * b}${xVar()}`, `${a + b}${xVar()}²`, `${a + b}${xVar()}`]);
      return { cat: 'Calcul littéral', q: `Réduis : <strong>${a}${xVar()} × ${b}${xVar()}</strong>`, options, correctIdx, explain: `${a} × ${b} = ${a * b} et x × x = x² ⇒ ${a * b}x².` };
    }
    if (type === 'devPos') {
      const k = pick([2, 3, 4, 5]), b = randInt(2, 7);
      const ans = `${k}${xVar()} + ${k * b}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${k}${xVar()} + ${b}`, `${k + b}${xVar()}`, `${k}${xVar()} + ${k + b}`]);
      return { cat: 'Développer', q: `Développe : <strong>${k}(${xVar()} + ${b})</strong>`, options, correctIdx, explain: `On distribue ${k} à chaque terme : ${k}×x + ${k}×${b} = ${k}x + ${k * b}.` };
    }
    if (type === 'devNeg') {
      const k = pick([2, 3, 4, 5]), b = randInt(2, 6);
      const ans = `−${k}${xVar()} + ${k * b}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`−${k}${xVar()} − ${k * b}`, `−${k}${xVar()} − ${b}`, `${k}${xVar()} − ${k * b}`]);
      return { cat: 'Développer (signe −)', q: `Développe : <strong>−${k}(${xVar()} − ${b})</strong>`, options, correctIdx, explain: `(−${k}) × (−${b}) = +${k * b} ⇒ −${k}x + ${k * b}.` };
    }
    if (type === 'fact') {
      const k = pick([3, 4, 5, 6, 7]);
      const trap1 = Math.random() < 0.5;
      if (trap1) {
        const ans = `${k}(${xVar()} + 1)`;
        const { options, correctIdx } = makeUniqueChoices(ans, [`${k}(${xVar()} + 0)`, `${k}${xVar()}`, `${k}(${xVar()} + ${k})`]);
        return { cat: 'Factoriser (Piège +1)', q: `Factorise : <strong>${k}${xVar()} + ${k}</strong>`, options, correctIdx, explain: `${k}x + ${k}×1 = ${k}(x + 1) : ne jamais oublier le « + 1 » !` };
      }
      const b = pick([2, 3, 4, 5]);
      const ans = `${k}(${xVar()} + ${b})`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${k}(${xVar()} + ${k * b})`, `${b}(${xVar()} + ${k})`, `${k + b}${xVar()}`]);
      return { cat: 'Factoriser', q: `Factorise : <strong>${k}${xVar()} + ${k * b}</strong>`, options, correctIdx, explain: `Facteur commun ${k} : ${k}×x + ${k}×${b} = ${k}(x + ${b}).` };
    }
    if (type === 'pair') {
      const it = pick([
        { q: `Quelle expression représente toujours un <strong>nombre pair</strong> (pour tout entier n) ?`, a: '2n', b: ['2n + 1', 'n + 2', 'n²'] },
        { q: `Quelle expression représente toujours un <strong>nombre impair</strong> (pour tout entier n) ?`, a: '2n + 1', b: ['2n', '3n', 'n + 1'] },
        { q: `La somme de 3 entiers consécutifs <strong>n + (n+1) + (n+2)</strong> vaut :`, a: '3n + 3', b: ['3n + 2', 'n³ + 3', '3n + 1'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(it.a, it.b);
      return { cat: 'Formules (BO 2026)', q: it.q, options, correctIdx, explain: `Pair = 2n ; Impair = 2n + 1 ; n + (n+1) + (n+2) = 3n + 3.` };
    }
    if (type === 'substNeg') {
      const a = pick([2, 3, 4]), b = randInt(2, 7), x = -pick([2, 3, 4]);
      const ans = a * x + b;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [a * Math.abs(x) + b, a * x - b, -ans, ans + 2].map(fRel));
      return { cat: 'Substitution', q: `Calcule <strong>${a}${xVar()} + ${b}</strong> pour <strong>${xVar()} = ${fRel(x)}</strong> :`, options, correctIdx, explain: `${a} × ${fOp2(x)} + ${b} = ${fRel(a * x)} + ${b} = ${fRel(ans)}.` };
    }
    const a = pick([2, 3, 4]), b = randInt(2, 7), x = randInt(2, 5);
    const ans = a * x + b;
    const { options, correctIdx } = makeUniqueChoices(String(ans), [a + x + b, a * (x + b), ans + a, ans - 2].map(String));
    return { cat: 'Substitution', q: `Calcule <strong>${a}${xVar()} + ${b}</strong> pour <strong>${xVar()} = ${x}</strong> :`, options, correctIdx, explain: `${a} × ${x} + ${b} = ${a * x} + ${b} = ${ans}.` };
  }

  /* ---------- 9. THALÈS (3 modèles + explications) ---------- */
  if (realTheme === 'thales') {
    const mode = pickByDiff(['eq', 'mn'], ['mn', 'bc'], ['bc', 'mn']);
    if (mode === 'mn' || mode === 'bc') {
      const k = pick([2, 3, 4]);
      const am = pick([2, 3, 4, 5]), ab = am * k, mn = pick([3, 4, 5, 6]), bc = mn * k;
      if (mode === 'mn') {
        const { options, correctIdx } = makeUniqueChoices(`${mn} cm`, [`${mn + 2} cm`, `${Math.round(bc / 2)} cm`, `${mn * 2} cm`, `${ab} cm`]);
        return { cat: 'Thalès', q: `(MN) // (BC) : AM = ${am}, AB = ${ab}, BC = ${bc} → <strong>MN = ?</strong>`, options, correctIdx, explain: `MN = (${am} × ${bc}) ÷ ${ab} = ${mn} cm.` };
      }
      const { options, correctIdx } = makeUniqueChoices(`${bc} cm`, [`${bc + k} cm`, `${mn + ab} cm`, `${bc - mn} cm`, `${am * mn} cm`]);
      return { cat: 'Thalès', q: `(MN) // (BC) : AM = ${am}, AB = ${ab}, MN = ${mn} → <strong>BC = ?</strong>`, options, correctIdx, explain: `BC = (${ab} × ${mn}) ÷ ${am} = ${bc} cm.` };
    }
    const { options, correctIdx } = makeUniqueChoices('AM / AB = AN / AC = MN / BC', [
      'AM / MB = AN / AC = MN / BC',
      'AB / AM = AN / AC = MN / BC',
      'AM / AC = AN / AB = MN / BC'
    ]);
    return { cat: 'Thalès', q: `Dans ABC avec (MN) // (BC), quelle égalité de Thalès est <strong>juste</strong> ?`, options, correctIdx, explain: `Toujours Petit côté / Grand côté à partir du sommet commun A.` };
  }

  /* ---------- 10. COSINUS (4 modèles + explications) ---------- */
  if (realTheme === 'cosinus') {
    const mode = pickByDiff(['formula', 'comp'], ['cos60', 'comp', 'bounds'], ['cos60Hyp', 'bounds']);
    if (mode === 'formula') {
      const { options, correctIdx } = makeUniqueChoices(frac('Adjacent', 'Hypoténuse'), [
        frac('Hypoténuse', 'Adjacent'), frac('Opposé', 'Hypoténuse'), frac('Adjacent', 'Opposé')
      ]);
      return { cat: 'Cosinus', q: `Dans un triangle rectangle, <strong>cos(angle) = ?</strong>`, options, correctIdx, explain: `CAH : cos(angle) = Côté Adjacent ÷ Hypoténuse.` };
    }
    if (mode === 'cos60') {
      const hyp = pick([6, 8, 10, 12, 14, 16]), adj = hyp / 2;
      const { options, correctIdx } = makeUniqueChoices(`${adj} cm`, [`${hyp} cm`, `${hyp * 2} cm`, `${adj + 2} cm`]);
      return { cat: 'Cosinus', q: `Hypoténuse = ${hyp} cm et cos(60°) = 0,5 → <strong>Côté adjacent = ?</strong>`, options, correctIdx, explain: `Adjacent = Hyp × cos(60°) = ${hyp} × 0,5 = ${adj} cm.` };
    }
    if (mode === 'cos60Hyp') {
      const adj = pick([4, 5, 6, 7, 8, 9]), hyp = adj * 2;
      const { options, correctIdx } = makeUniqueChoices(`${hyp} cm`, [`${fmtFr(adj / 2)} cm`, `${adj + 2} cm`, `${hyp + 2} cm`]);
      return { cat: 'Cosinus', q: `Côté adjacent = ${adj} cm et cos(60°) = 0,5 → <strong>Hypoténuse = ?</strong>`, options, correctIdx, explain: `Hyp = Adjacent ÷ 0,5 = ${adj} × 2 = ${hyp} cm.` };
    }
    if (mode === 'comp') {
      const a = pick([20, 25, 30, 35, 40, 50, 55, 65]), ans = 90 - a;
      const { options, correctIdx } = makeUniqueChoices(`${ans}°`, [`${180 - a}°`, `${ans + 10}°`, `${Math.abs(ans - 10)}°`]);
      return { cat: 'Cosinus', q: `ABC est rectangle en A avec B̂ = ${a}° → <strong>Ĉ = ?</strong>`, options, correctIdx, explain: `90° − ${a}° = ${ans}°.` };
    }
    const { options, correctIdx } = makeUniqueChoices('Jamais (0 < cos < 1)', ['Oui, si angle > 60°', 'Oui, toujours', 'Oui, si isocèle']);
    return { cat: 'Cosinus', q: `Le cosinus d'un angle aigu peut-il valoir <strong>1,25</strong> ?`, options, correctIdx, explain: `Un cosinus d'angle aigu est toujours strictement compris entre 0 et 1.` };
  }

  /* ---------- 11. STATISTIQUES (3 modèles + explications) ---------- */
  if (realTheme === 'stats') {
    const mode = pickByDiff(['range', 'mean'], ['mean', 'med'], ['med', 'mean']);
    if (mode === 'mean') {
      const m = pick([8, 10, 12, 14, 15]), d = pick([2, 3, 4]);
      const vals = shuffle([m - d, m, m + d]);
      const { options, correctIdx } = makeUniqueChoices(`${m}`, [`${m + 1}`, `${m - 1}`, `${m + 2}`]);
      return { cat: 'Statistiques', q: `Moyenne de la série : <strong>${vals.join(' ; ')}</strong> ?`, options, correctIdx, explain: `Somme = ${3 * m} ; ${3 * m} ÷ 3 = ${m}.` };
    }
    if (mode === 'med') {
      const base = pick([6, 8, 10, 12]);
      const v = [base, base + 2, base + 5, base + 9, base + 12];
      const disp = shuffle([...v]), med = v[2];
      const { options, correctIdx } = makeUniqueChoices(`${med}`, [`${v[1]}`, `${v[3]}`, `${disp[2] === med ? v[0] : disp[2]}`]);
      return { cat: 'Statistiques', q: `Médiane de la série : <strong>${disp.join(' ; ')}</strong> ?`, options, correctIdx, explain: `Série rangée : ${v.join(' ; ')} → valeur centrale = ${med}.` };
    }
    const minV = pick([4, 6, 7, 9]), et = pick([8, 10, 12, 14]), maxV = minV + et;
    const vals = shuffle([minV, minV + 3, minV + 5, maxV]);
    const { options, correctIdx } = makeUniqueChoices(`${et}`, [`${maxV + minV}`, `${et + 2}`, `${Math.max(1, et - 2)}`]);
    return { cat: 'Statistiques', q: `Étendue de la série : <strong>${vals.join(' ; ')}</strong> ?`, options, correctIdx, explain: `Étendue = Max − Min = ${maxV} − ${minV} = ${et}.` };
  }

  /* ---------- 12. PROBABILITÉS (6 modèles BO 2026) ---------- */
  if (realTheme === 'probas') {
    const mode = pickByDiff(['urn', 'cert'], ['comp', 'dice', 'word'], ['interUnion', 'comp']);
    if (mode === 'urn') {
      const r = pick([2, 3, 4]), b = pick([3, 5, 6]), tot = r + b;
      const ans = frac(String(r), String(tot));
      const { options, correctIdx } = makeUniqueChoices(ans, [frac(String(r), String(b)), frac(String(b), String(tot)), frac(String(tot), String(r))]);
      return { cat: 'Probabilités', q: `Sac avec <strong>${r} billes rouges</strong> et <strong>${b} bleues</strong> → P(Rouge) = ?`, options, correctIdx, explain: `Total = ${r} + ${b} = ${tot} billes → P(Rouge) = ${r}/${tot}.` };
    }
    if (mode === 'cert') {
      const isImp = Math.random() < 0.5;
      const { options, correctIdx } = makeUniqueChoices(isImp ? '0 (impossible)' : '1 (certain)', [isImp ? '1 (certain)' : '0 (impossible)', '1/6', '0,5']);
      return {
        cat: 'Probabilités',
        q: isImp ? `On lance un dé à 6 faces. Probabilité d'obtenir <strong>7</strong> ?` : `On lance un dé à 6 faces. Probabilité d'obtenir un nombre <strong>inférieur à 10</strong> ?`,
        options, correctIdx,
        explain: isImp ? `Événement impossible → P = 0.` : `Événement certain → P = 1.`
      };
    }
    if (mode === 'dice') {
      const it = pick([
        { q: `Dé à 6 faces : probabilité d'obtenir un <strong>multiple de 3</strong> (3 ou 6) ?`, a: frac('1', '3'), b: [frac('1', '2'), frac('1', '6'), frac('2', '3')], ex: '2 issues favorables sur 6 → 2/6 = 1/3.' },
        { q: `Dé à 6 faces : probabilité d'obtenir un nombre <strong>pair</strong> ?`, a: frac('1', '2'), b: [frac('1', '3'), frac('2', '3'), frac('1', '6')], ex: '3 faces paires (2, 4, 6) sur 6 → 3/6 = 1/2.' },
        { q: `Dé à 6 faces : probabilité d'obtenir un nombre <strong>≥ 5</strong> (5 ou 6) ?`, a: frac('1', '3'), b: [frac('1', '6'), frac('1', '2'), frac('5', '6')], ex: '2 issues (5 et 6) sur 6 → 2/6 = 1/3.' }
      ]);
      const { options, correctIdx } = makeUniqueChoices(it.a, it.b);
      return { cat: 'Probabilités', q: it.q, options, correctIdx, explain: it.ex };
    }
    if (mode === 'word') {
      const it = pick([
        { w: 'REUNION', q: 'une <strong>voyelle</strong>', a: frac('4', '7'), b: [frac('3', '7'), frac('2', '7'), frac('4', '3')], ex: '4 voyelles (E, U, I, O) sur 7 lettres.' },
        { w: 'CILAOS',  q: 'une <strong>consonne</strong>', a: frac('1', '2'), b: [frac('1', '3'), frac('2', '3'), frac('1', '6')], ex: '3 consonnes (C, L, S) sur 6 lettres = 1/2.' },
        { w: 'MATHS',   q: 'une <strong>voyelle</strong>', a: frac('1', '5'), b: [frac('2', '5'), frac('4', '5'), frac('1', '4')], ex: '1 seule voyelle (A) sur 5 lettres.' }
      ]);
      const { options, correctIdx } = makeUniqueChoices(it.a, it.b);
      return { cat: 'Probabilités', q: `On tire au hasard une lettre du mot <strong>${it.w}</strong>.<br>Probabilité de tirer ${it.q} ?`, options, correctIdx, explain: it.ex };
    }
    if (mode === 'interUnion') {
      const isInter = Math.random() < 0.5;
      const { options, correctIdx } = makeUniqueChoices(isInter ? '{6}' : '{2 ; 3 ; 4 ; 6}', isInter ? ['{2 ; 3 ; 4 ; 6}', '{3 ; 6}', '∅'] : ['{6}', '{2 ; 4}', '{1 ; 5}']);
      return {
        cat: 'Ensembles (BO 2026)',
        q: `Dé à 6 faces : A = {3 ; 6} et B = {2 ; 4 ; 6}.<br>Que vaut <strong>${isInter ? 'A ∩ B (A ET B)' : 'A ∪ B (A OU B)'}</strong> ?`,
        options, correctIdx,
        explain: isInter ? `Intersection = issues communes à A et B → {6}.` : `Réunion = issues dans A ou dans B → {2 ; 3 ; 4 ; 6}.`
      };
    }
    const p = pick([0.2, 0.3, 0.35, 0.4, 0.65, 0.7, 0.85]);
    const comp = Math.round((1 - p) * 100) / 100;
    const { options, correctIdx } = makeUniqueChoices(fmtFr(comp), [fmtFr(p), fmtFr(Math.round((1 + p) * 10) / 10), fmtFr(Math.round((comp / 2) * 100) / 100)]);
    return { cat: 'Probabilités', q: `Si P(A) = <strong>${fmtFr(p)}</strong>, alors P(contraire de A) = ?`, options, correctIdx, explain: `P(non A) = 1 − ${fmtFr(p)} = ${fmtFr(comp)}.` };
  }

  /* ---------- 13. VOLUMES (4 modèles + explications) ---------- */
  if (realTheme === 'volumes') {
    const mode = pickByDiff(['pave', 'conv'], ['pyr', 'conv'], ['scale', 'pyr']);
    if (mode === 'pave') {
      const L = pick([4, 5, 6]), l = pick([2, 3, 4]), h = pick([2, 3, 5]);
      const v = L * l * h;
      const { options, correctIdx } = makeUniqueChoices(`${v} cm³`, [`${L + l + h} cm³`, `${L * l} cm³`, `${v * 2} cm³`]);
      return { cat: 'Volumes', q: `Volume d'un pavé droit <strong>${L} cm × ${l} cm × ${h} cm</strong> ?`, options, correctIdx, explain: `V = L × l × h = ${L} × ${l} × ${h} = ${v} cm³.` };
    }
    if (mode === 'pyr') {
      const b = pick([6, 9, 12, 15, 18]), h = pick([4, 5, 6, 8]);
      const v = (b * h) / 3;
      const { options, correctIdx } = makeUniqueChoices(`${v} cm³`, [`${b * h} cm³`, `${(b * h) / 2} cm³`, `${v + 3} cm³`]);
      return { cat: 'Volumes', q: `Pyramide : aire de base = <strong>${b} cm²</strong>, hauteur = <strong>${h} cm</strong> → Volume ?`, options, correctIdx, explain: `V = (Aire × h) ÷ 3 = (${b} × ${h}) ÷ 3 = ${v} cm³.` };
    }
    if (mode === 'scale') {
      const v0 = pick([5, 8, 10, 12]), k = pick([2, 3]), k3 = k * k * k, v1 = v0 * k3;
      const { options, correctIdx } = makeUniqueChoices(`${v1} cm³`, [`${v0 * k} cm³`, `${v0 * k * k} cm³`, `${v0 + k3} cm³`]);
      return { cat: 'Agrandissement (k³)', q: `Solide de <strong>${v0} cm³</strong> agrandi par <strong>k = ${k}</strong>.<br>Nouveau volume ?`, options, correctIdx, explain: `Le volume est multiplié par k³ = ${k}³ = ${k3} ⇒ ${v0} × ${k3} = ${v1} cm³.` };
    }
    const l = pick([2, 3, 5, 1.5, 2.5]);
    const { options, correctIdx } = makeUniqueChoices(`${fmtFr(l)} dm³`, [`${fmtFr(l * 10)} dm³`, `${fmtFr(l * 1000)} dm³`, `${fmtFr(l / 10)} dm³`]);
    return { cat: 'Volumes', q: `Conversion : <strong>${fmtFr(l)} L</strong> = ? (rappel : 1 L = 1 dm³)`, options, correctIdx, explain: `1 L = 1 dm³, donc ${fmtFr(l)} L = ${fmtFr(l)} dm³.` };
  }

  /* ---------- 14. ARITHMÉTIQUE (4 modèles + explications) ---------- */
  if (realTheme === 'arithmetique') {
    const mode = pickByDiff(['div', 'prime'], ['prime', 'eucl'], ['decomp', 'eucl']);
    if (mode === 'prime') {
      const p = pick([13, 17, 19, 23, 29, 31]);
      const comps = shuffle([15, 21, 27, 33, 39, 49, 51]).slice(0, 3);
      const { options, correctIdx } = makeUniqueChoices(String(p), comps.map(String));
      return { cat: 'Arithmétique', q: `Lequel de ces nombres est un <strong>nombre premier</strong> ?`, options, correctIdx, explain: `${p} n'a que deux diviseurs : 1 et ${p}.` };
    }
    if (mode === 'div') {
      const d = pick([3, 4, 5, 9]);
      const ok = d * randInt(4, 9);
      const bads = [ok + 1, ok + 2, ok - 1].filter(x => x % d !== 0);
      const { options, correctIdx } = makeUniqueChoices(String(ok), bads.map(String));
      return { cat: 'Arithmétique', q: `Lequel de ces nombres est <strong>divisible par ${d}</strong> ?`, options, correctIdx, explain: `${ok} = ${d} × ${ok / d}.` };
    }
    if (mode === 'eucl') {
      const b = pick([5, 6, 7, 8]), qv = randInt(4, 8), r = randInt(1, b - 1), a = b * qv + r;
      const { options, correctIdx } = makeUniqueChoices(String(r), [String(qv), String((r + 1) % b || 1), String(b - r)].filter(x => x !== String(r)));
      return { cat: 'Division euclidienne', q: `Quel est le <strong>reste</strong> de la division euclidienne de <strong>${a}</strong> par <strong>${b}</strong> ?`, options, correctIdx, explain: `${a} = ${b} × ${qv} + ${r} (reste = ${r}).` };
    }
    const bank = [
      { n: 12, a: '2² × 3', t: ['2 × 6', '3 × 4', '2 × 3²'] },
      { n: 18, a: '2 × 3²', t: ['2 × 9', '2² × 3', '3 × 6'] },
      { n: 20, a: '2² × 5', t: ['4 × 5', '2 × 10', '2 × 5²'] },
      { n: 30, a: '2 × 3 × 5', t: ['3 × 10', '5 × 6', '2² × 5'] },
      { n: 45, a: '3² × 5', t: ['9 × 5', '3 × 15', '3 × 5²'] }
    ];
    const it = pick(bank);
    const { options, correctIdx } = makeUniqueChoices(it.a, it.t);
    return { cat: 'Arithmétique', q: `Décomposition en <strong>facteurs premiers</strong> de <strong>${it.n}</strong> ?`, options, correctIdx, explain: `Tous les facteurs doivent être premiers : ${it.n} = ${it.a}.` };
  }

  /* ---------- 15. VITESSES & GRANDEURS COMPOSÉES (4 modèles) ---------- */
  if (realTheme === 'vitesses') {
    const mode = pickByDiff(['speed', 'dist'], ['dur', 'speed', 'dist'], ['conv', 'dur']);
    if (mode === 'speed') {
      const cfg = pick([
        { d: 180, t: '2 h', v: 90 }, { d: 150, t: '3 h', v: 50 },
        { d: 240, t: '3 h', v: 80 }, { d: 45, t: '30 min', v: 90 },
        { d: 35, t: '30 min', v: 70 }, { d: 120, t: '1 h 30', v: 80 }
      ]);
      const { options, correctIdx } = makeUniqueChoices(`${cfg.v} km/h`, [`${cfg.v + 10} km/h`, `${cfg.v - 15} km/h`, `${Math.round(cfg.v / 2)} km/h`, `${cfg.v + 20} km/h`]);
      return { cat: 'Vitesses', q: `Distance <strong>${cfg.d} km</strong> en <strong>${cfg.t}</strong> → Vitesse moyenne ?`, options, correctIdx, explain: `v = d ÷ t = ${cfg.v} km/h.` };
    }
    if (mode === 'dist') {
      const v = pick([60, 80, 90, 100, 120]);
      const tCfg = pick([{ lbl: '30 min', h: 0.5 }, { lbl: '1 h 30', h: 1.5 }, { lbl: '2 h 30', h: 2.5 }, { lbl: '15 min', h: 0.25 }]);
      const d = Math.round(v * tCfg.h);
      const { options, correctIdx } = makeUniqueChoices(`${d} km`, [`${d + 15} km`, `${Math.max(5, d - 15)} km`, `${Math.round(v * 2)} km`, `${d + 30} km`]);
      return { cat: 'Vitesses', q: `À <strong>${v} km/h</strong> pendant <strong>${tCfg.lbl}</strong> → Distance parcourue ?`, options, correctIdx, explain: `d = v × t = ${v} × ${fmtFr(tCfg.h)} = ${d} km.` };
    }
    if (mode === 'dur') {
      const cfg = pick([
        { lbl: '1 h 30 min', ans: '1,5 h', bad: ['1,3 h', '1,30 h', '1,25 h'] },
        { lbl: '1 h 15 min', ans: '1,25 h', bad: ['1,15 h', '1,5 h', '1,75 h'] },
        { lbl: '2 h 45 min', ans: '2,75 h', bad: ['2,45 h', '2,5 h', '2,25 h'] },
        { lbl: '45 min', ans: '0,75 h', bad: ['0,45 h', '0,5 h', '0,25 h'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
      return { cat: 'Durées décimales', q: `Convertis <strong>${cfg.lbl}</strong> en heures décimales :`, options, correctIdx, explain: `On divise les minutes par 60 : ${cfg.lbl} = ${cfg.ans}.` };
    }
    const ms = pick([5, 10, 15, 20, 25, 30]), kmh = Math.round(ms * 3.6);
    const { options, correctIdx } = makeUniqueChoices(`${kmh} km/h`, [`${ms * 3} km/h`, `${ms * 6} km/h`, `${kmh + 18} km/h`]);
    return { cat: 'Conversions', q: `Convertis <strong>${ms} m/s</strong> en <strong>km/h</strong> :`, options, correctIdx, explain: `On multiplie par 3,6 : ${ms} × 3,6 = ${kmh} km/h.` };
  }

  /* ---------- 16. TRANSFORMATIONS (3 modèles) ---------- */
  if (realTheme === 'transformations') {
    const mode = pickByDiff(['conserve', 'coord'], ['rosace', 'coord'], ['rosace', 'coord']);
    if (mode === 'rosace') {
      const n = pick([4, 5, 6, 8, 9, 10, 12]), ang = 360 / n;
      const { options, correctIdx } = makeUniqueChoices(`${ang}°`, [`${Math.round(180 / n)}°`, `${ang + 15}°`, `${Math.max(10, ang - 15)}°`]);
      return { cat: 'Transformations', q: `Une rosace régulière a <strong>${n} pétales</strong>.<br>Quel est l'angle de rotation élémentaire ?`, options, correctIdx, explain: `360° ÷ ${n} = ${ang}°.` };
    }
    if (mode === 'coord') {
      const x = randInt(-3, 5), dx = pick([-4, -3, 2, 3, 4, 5]), nx = x + dx;
      const { options, correctIdx } = makeUniqueChoices(fRel(nx), [fRel(x - dx), fRel(nx + 2), fRel(nx - 2)]);
      return { cat: 'Translation', q: `Point A(${fRel(x)} ; 2) déplacé de <strong>${dx > 0 ? `+${dx} à droite` : `${Math.abs(dx)} à gauche`}</strong>.<br>Nouvelle abscisse x de A' ?`, options, correctIdx, explain: `${fRel(x)} ${dx > 0 ? '+' : '−'} ${Math.abs(dx)} = ${fRel(nx)}.` };
    }
    const aire = pick([14, 18, 24, 30, 36]);
    const { options, correctIdx } = makeUniqueChoices(`${aire} cm²`, [`${aire * 2} cm²`, `${aire / 2} cm²`, `${aire + 6} cm²`]);
    return { cat: 'Transformations', q: `Un triangle d'aire <strong>${aire} cm²</strong> subit une rotation de 90°.<br>Aire du triangle image ?`, options, correctIdx, explain: `La rotation conserve les longueurs et les aires (${aire} cm²).` };
  }

  /* ---------- 17. TRIANGLES ÉGAUX (3 modèles) ---------- */
  if (realTheme === 'triangles_egaux') {
    const mode = pickByDiff(['perim', 'cases'], ['cases', 'angle'], ['angle', 'cases']);
    if (mode === 'cases') {
      const it = pick([
        { q: `AB = DE = 5, BC = EF = 7, AC = DF = 8.<br>Quel cas d'égalité prouve que ABC et DEF sont égaux ?`, a: 'Cas CCC', b: ['Cas CAC', 'Cas ACA', 'Insuffisant (AAA)'] },
        { q: `AB = DE = 6, AC = DF = 4 et <strong>Â = D̂ = 50°</strong>.<br>Quel cas d'égalité s'applique ?`, a: 'Cas CAC', b: ['Cas CCC', 'Cas ACA', 'Insuffisant'] },
        { q: `BC = EF = 8, <strong>B̂ = Ê = 45°</strong> et <strong>Ĉ = F̂ = 60°</strong>.<br>Quel cas d'égalité s'applique ?`, a: 'Cas ACA', b: ['Cas CCC', 'Cas CAC', 'Insuffisant'] },
        { q: `Deux triangles ont les mêmes angles <strong>40°, 60°, 80°</strong> (aucune longueur connue). Sont-ils forcément égaux ?`, a: 'NON (cas AAA insuffisant)', b: ['OUI (Cas CCC)', 'OUI (Cas ACA)', 'OUI (Cas CAC)'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(it.a, it.b);
      return { cat: 'Triangles égaux', q: it.q, options, correctIdx, explain: `Cas d'égalité valides : CCC, CAC (angle compris) et ACA (côté compris).` };
    }
    if (mode === 'angle') {
      const a = pick([35, 40, 48, 52, 65]), b = pick([45, 55, 62, 70]), c = 180 - a - b;
      const { options, correctIdx } = makeUniqueChoices(`${c}°`, [`${c + 10}°`, `${Math.max(10, c - 10)}°`, `${a + b}°`]);
      return { cat: 'Triangles égaux', q: `ABC et DEF sont égaux avec Â = ${a}° et B̂ = ${b}°.<br>Mesure de l'angle homologue F̂ (= Ĉ) ?`, options, correctIdx, explain: `180° − (${a}° + ${b}°) = ${c}°.` };
    }
    const s1 = randInt(4, 7), s2 = randInt(5, 8), s3 = randInt(6, 9), p = s1 + s2 + s3;
    const { options, correctIdx } = makeUniqueChoices(`${p} cm`, [`${p + 3} cm`, `${p - 2} cm`, `${s1 * s2} cm`]);
    return { cat: 'Triangles égaux', q: `ABC et DEF sont égaux. Côtés de ABC : <strong>${s1} cm, ${s2} cm, ${s3} cm</strong>.<br>Périmètre de DEF ?`, options, correctIdx, explain: `Deux triangles égaux ont les mêmes longueurs : ${s1} + ${s2} + ${s3} = ${p} cm.` };
  }

  /* ---------- 18. MILIEUX & CERCLE CIRCONSCRIT (4 modèles) ---------- */
  if (realTheme === 'milieux_cercle') {
    const mode = pickByDiff(['mid', 'semi'], ['double', 'radius'], ['radius', 'double']);
    if (mode === 'mid') {
      const bc = pick([7, 8, 9, 10, 12, 14, 15, 16]), ij = bc / 2;
      const { options, correctIdx } = makeUniqueChoices(`${fmtFr(ij)} cm`, [`${bc * 2} cm`, `${bc} cm`, `${fmtFr(ij + 2)} cm`]);
      return { cat: 'Droite des milieux', q: `I milieu de [AB], J milieu de [AC] et <strong>BC = ${bc} cm</strong>.<br>Longueur <strong>IJ</strong> = ?`, options, correctIdx, explain: `Théorème des milieux : IJ = BC ÷ 2 = ${fmtFr(ij)} cm.` };
    }
    if (mode === 'double') {
      const ij = pick([3.5, 4, 4.5, 5, 6, 7.5]), bc = ij * 2;
      const { options, correctIdx } = makeUniqueChoices(`${fmtFr(bc)} cm`, [`${fmtFr(ij / 2)} cm`, `${fmtFr(bc + 2)} cm`, `${fmtFr(ij)} cm`]);
      return { cat: 'Droite des milieux', q: `I milieu de [AB], J milieu de [AC] et <strong>IJ = ${fmtFr(ij)} cm</strong>.<br>Longueur <strong>BC</strong> = ?`, options, correctIdx, explain: `BC = 2 × IJ = ${fmtFr(bc)} cm.` };
    }
    if (mode === 'radius') {
      const hyp = pick([6, 8, 10, 12, 13, 14, 15, 16]), r = hyp / 2;
      const { options, correctIdx } = makeUniqueChoices(`${fmtFr(r)} cm`, [`${hyp} cm`, `${hyp * 2} cm`, `${fmtFr(r + 1)} cm`]);
      return { cat: 'Cercle circonscrit', q: `ABC est rectangle en A avec hypoténuse <strong>BC = ${hyp} cm</strong>.<br>Rayon du cercle circonscrit ?`, options, correctIdx, explain: `L'hypoténuse est le diamètre, donc Rayon = ${hyp} ÷ 2 = ${fmtFr(r)} cm.` };
    }
    const { options, correctIdx } = makeUniqueChoices('Rectangle en M', ['Équilatéral', 'Isocèle en E', 'Quelconque']);
    return { cat: 'Demi-cercle', q: `M appartient au cercle de diamètre <strong>[EF]</strong> (M ≠ E, F).<br>Nature du triangle <strong>EMF</strong> ?`, options, correctIdx, explain: `Tout triangle inscrit dans un cercle ayant un côté pour diamètre est rectangle.` };
  }

  /* ---------- 19. FONCTIONS (3 modèles) ---------- */
  if (realTheme === 'fonctions') {
    const mode = pickByDiff(['image', 'orig'], ['image', 'ant'], ['ant', 'orig']);
    if (mode === 'image') {
      const a = pick([2, 3, 4, 5]), b = pick([-3, -2, 1, 2, 4]), x = pick([2, 3, 4, 5]), y = a * x + b;
      const bStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
      const { options, correctIdx } = makeUniqueChoices(String(y), [String(a * x - b), String(y + a), String(a + x + b)]);
      return { cat: 'Fonctions', q: `Soit <strong>f(${xVar()}) = ${a}${xVar()} ${bStr}</strong>.<br>Quelle est l'<strong>image de ${x}</strong> ?`, options, correctIdx, explain: `f(${x}) = ${a} × ${x} ${bStr} = ${y}.` };
    }
    if (mode === 'ant') {
      const a = pick([2, 3, 4]), b = pick([1, 2, 3, 5]), x = randInt(2, 7), y = a * x + b;
      const { options, correctIdx } = makeUniqueChoices(String(x), [String(a * y + b), String(x + 1), String(Math.max(1, x - 1))]);
      return { cat: 'Fonctions', q: `Soit <strong>f(${xVar()}) = ${a}${xVar()} + ${b}</strong>.<br>Quel est l'<strong>antécédent de ${y}</strong> ?`, options, correctIdx, explain: `${a}x + ${b} = ${y} ⇒ ${a}x = ${y - b} ⇒ x = ${x}.` };
    }
    const b = randInt(2, 7), isProp = Math.random() < 0.5;
    const { options, correctIdx } = makeUniqueChoices(isProp ? 'OUI (passe par (0;0))' : `NON (f(0) = ${b})`, isProp ? ['NON', 'Impossible à savoir', 'Seulement pour x > 0'] : ['OUI', 'Seulement si x = 0', 'Impossible à savoir']);
    return {
      cat: 'Fonctions & Prop.',
      q: isProp ? `La fonction <strong>f(${xVar()}) = ${b}${xVar()}</strong> représente-t-elle une situation de proportionnalité ?` : `La fonction <strong>f(${xVar()}) = 3${xVar()} + ${b}</strong> représente-t-elle une situation de proportionnalité ?`,
      options, correctIdx,
      explain: isProp ? `f(0) = 0 et f(x) = ${b}x : proportionnalité ✓.` : `f(0) = ${b} ≠ 0 : pas de proportionnalité.`
    };
  }

  /* ---------- 20. SCRATCH (3 modèles) ---------- */
  if (realTheme === 'scratch') {
    const mode = pickByDiff(['cond', 'var'], ['var', 'poly'], ['poly', 'var']);
    if (mode === 'var') {
      const x = randInt(2, 6), add = randInt(2, 5), mul = pick([2, 3]), res = (x + add) * mul;
      const { options, correctIdx } = makeUniqueChoices(String(res), [String(x + add * mul), String(x * mul + add), String(res + mul)]);
      return { cat: 'Scratch', q: `<strong>x = ${x}</strong> → ajouter <strong>${add}</strong> à x → multiplier x par <strong>${mul}</strong>.<br>Valeur finale de <strong>x</strong> ?`, options, correctIdx, explain: `(${x} + ${add}) × ${mul} = ${x + add} × ${mul} = ${res}.` };
    }
    if (mode === 'poly') {
      const cfg = pick([
        { name: 'triangle équilatéral (3 côtés)', n: 3, deg: 120, bad: ['60°', '90°', '45°'] },
        { name: 'carré (4 côtés)', n: 4, deg: 90, bad: ['45°', '60°', '120°'] },
        { name: 'pentagone régulier (5 côtés)', n: 5, deg: 72, bad: ['60°', '108°', '90°'] },
        { name: 'hexagone régulier (6 côtés)', n: 6, deg: 60, bad: ['120°', '45°', '90°'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(`${cfg.deg}°`, cfg.bad);
      return { cat: 'Scratch', q: `Pour tracer un <strong>${cfg.name}</strong> dans Scratch, de quel angle faut-il tourner à chaque sommet ?`, options, correctIdx, explain: `Angle extérieur = 360° ÷ ${cfg.n} = ${cfg.deg}°.` };
    }
    const lim = pick([10, 12, 14, 15]), val = lim + pick([-2, 0, 2]), isLt = val < lim;
    const { options, correctIdx } = makeUniqueChoices(isLt ? '« Gagné »' : '« Perdu »', isLt ? ['« Perdu »', 'Les deux', 'Rien'] : ['« Gagné »', 'Les deux', 'Rien']);
    return { cat: 'Scratch', q: `Si <strong>note &lt; ${lim}</strong> alors dire <em>Gagné</em> sinon dire <em>Perdu</em>.<br>Affichage pour <strong>note = ${val}</strong> ?`, options, correctIdx, explain: `${val} < ${lim} est ${isLt ? 'Vrai' : 'Faux'}.` };
  }

  /* ---------- 21. FRACTIONS (6 modèles complets 4e) ---------- */
  const fMode = pickByDiff(['sameAdd', 'sameSub', 'simp'], ['multDen', 'ofQty'], ['mulFrac', 'divFrac']);
  if (fMode === 'sameSub') {
    const d = pick([5, 7, 9, 11]), n1 = randInt(4, d - 1), n2 = randInt(1, n1 - 1);
    const ans = sFrac(n1 - n2, d);
    const { options, correctIdx } = makeUniqueChoices(ans, [sFrac(n1 + n2, d), frac(String(n1 - n2), String(d * 2)), sFrac(n1 - n2 + 1, d)]);
    return { cat: 'Fractions (−)', q: `${frac(String(n1), String(d))} − ${frac(String(n2), String(d))} = ?`, options, correctIdx, explain: `Même dénominateur : (${n1} − ${n2})/${d} = ${ans}.` };
  }
  if (fMode === 'simp') {
    const [n, d, rn, rd] = pick([[6, 8, 3, 4], [9, 12, 3, 4], [10, 15, 2, 3], [12, 18, 2, 3], [14, 21, 2, 3], [15, 20, 3, 4], [12, 16, 3, 4]]);
    const ans = frac(String(rn), String(rd));
    const { options, correctIdx } = makeUniqueChoices(ans, [frac(String(rn + 1), String(rd)), frac(String(rn), String(rd + 1)), frac(String(rd), String(rn))]);
    return { cat: 'Simplifier une fraction', q: `Forme irréductible de <strong>${frac(String(n), String(d))}</strong> ?`, options, correctIdx, explain: `On divise en haut et en bas par ${n / rn} : ${rn}/${rd}.` };
  }
  if (fMode === 'multDen') {
    const cfg = pick([
      { a: 1, b: 2, c: 1, d: 4, rn: 3, rd: 4 }, { a: 1, b: 2, c: 1, d: 6, rn: 2, rd: 3 },
      { a: 1, b: 3, c: 1, d: 6, rn: 1, rd: 2 }, { a: 2, b: 3, c: 1, d: 6, rn: 5, rd: 6 },
      { a: 3, b: 4, c: 1, d: 8, rn: 7, rd: 8 }, { a: 1, b: 5, c: 3, d: 10, rn: 1, rd: 2 }
    ]);
    const ans = frac(String(cfg.rn), String(cfg.rd));
    const { options, correctIdx } = makeUniqueChoices(ans, [frac(String(cfg.a + cfg.c), String(cfg.b + cfg.d)), frac(String(cfg.a + cfg.c), String(cfg.d)), frac(String(cfg.rn + 1), String(cfg.rd + 1))]);
    return { cat: 'Fractions (+)', q: `${frac(String(cfg.a), String(cfg.b))} + ${frac(String(cfg.c), String(cfg.d))} = ?`, options, correctIdx, explain: `On met au dénominateur ${cfg.d} puis on simplifie : ${cfg.rn}/${cfg.rd}.` };
  }
  if (fMode === 'ofQty') {
    const d = pick([3, 4, 5, 6]), n = randInt(1, d - 1), k = pick([4, 5, 6, 8, 10]), qty = d * k, res = n * k;
    const { options, correctIdx } = makeUniqueChoices(`${res} €`, [`${k} €`, `${res + k} €`, `${Math.max(2, qty - res)} €`]);
    return { cat: 'Fraction d’une quantité', q: `Combien font les <strong>${frac(String(n), String(d))}</strong> de <strong>${qty} €</strong> ?`, options, correctIdx, explain: `${qty} ÷ ${d} = ${k}, puis ${k} × ${n} = ${res} €.` };
  }
  if (fMode === 'mulFrac') {
    const a = pick([2, 3, 4]), b = pick([3, 5, 7]), c = pick([2, 3, 5]), d = pick([5, 7, 8]);
    const ans = sFrac(a * c, b * d);
    const { options, correctIdx } = makeUniqueChoices(ans, [sFrac(a + c, b + d), sFrac(a * d, b * c), sFrac(a * c + 1, b * d)]);
    return { cat: 'Fractions (×)', q: `${frac(String(a), String(b))} × ${frac(String(c), String(d))} = ?`, options, correctIdx, explain: `On multiplie les numérateurs entre eux et les dénominateurs entre eux : ${ans}.` };
  }
  if (fMode === 'divFrac') {
    const a = pick([2, 3, 4]), b = pick([3, 5, 7]), c = pick([2, 3, 5]), d = pick([3, 4, 5]);
    const ans = sFrac(a * d, b * c);
    const { options, correctIdx } = makeUniqueChoices(ans, [sFrac(a * c, b * d), sFrac(b * c, a * d), sFrac(a + d, b + c)]);
    return { cat: 'Fractions (÷)', q: `${frac(String(a), String(b))} ÷ ${frac(String(c), String(d))} = ?`, options, correctIdx, explain: `Diviser = multiplier par l'inverse : ${a}/${b} × ${d}/${c} = ${ans}.` };
  }
  const d = pick([3, 4, 5, 7, 8, 9]), n1 = randInt(1, d - 1), n2 = randInt(1, d - 1);
  const ans = sFrac(n1 + n2, d);
  const { options, correctIdx } = makeUniqueChoices(ans, [frac(String(n1 + n2), String(d * 2)), frac(String(n1 * n2), String(d)), frac(String(n1 + n2 + 1), String(d))]);
  return { cat: 'Fractions (+)', q: `${frac(String(n1), String(d))} + ${frac(String(n2), String(d))} = ?`, options, correctIdx, explain: `Même dénominateur : (${n1} + ${n2})/${d} = ${ans}.` };
}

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
  document.getElementById('duelClassPill').textContent = cls.name;
  duelState.theme = origin === 'session' ? guessDuelThemeFromChapter() : 'mix';
  if (typeof p2pDuel !== 'undefined') p2pDuel.theme = duelState.theme;
  duelState.phase = 'setup';
  duelState.awardedToScoreboard = false;
  document.getElementById('duelOverlay').classList.add('open');
  renderDuelUI();
}

function closeDuelModal() {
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
  if (n2El && n2El.value.trim()) duelState.p2Name = n2El.value.trim();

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
}

function answerDuel(playerNum, optIdx) {
  if (duelState.phase !== 'playing' || duelState.roundResolved) return;
  if (playerNum === 1 && duelState.p1Locked) return;
  if (playerNum === 2 && duelState.p2Locked) return;

  const elapsedMs = Math.max(100, performance.now() - (duelState.qStartTime || performance.now()));
  const q = duelState.questions[duelState.qIdx];
  const isRight = optIdx === q.correctIdx;

  if (playerNum === 1) { duelState.p1Choice = optIdx; duelState.p1Locked = true; }
  else { duelState.p2Choice = optIdx; duelState.p2Locked = true; }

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
    duelState.roundMsg = `✅ +${pts} pts pour ${playerNum === 1 ? duelState.p1Name : duelState.p2Name} (${sec} s${bonus > 0 ? ` • +${bonus} ⚡` : ''}) !${q.explain ? ` — 💡 ${q.explain}` : ''}`;
    playPickerTone(playerNum === 1 ? 740 : 880, 0.14, 0.55);
    renderDuelUI();
    duelState.nextTimer = setTimeout(advanceDuelQuestion, 1300);
  } else {
    playPickerTone(220, 0.12, 0.45);
    if (duelState.p1Locked && duelState.p2Locked) {
      stopDuelLiveClock();
      duelState.roundResolved = true;
      duelState.roundMsg = `❌ Personne ne marque ! Bonne réponse : ${q.options[q.correctIdx]}${q.explain ? ` — 💡 ${q.explain}` : ''}`;
      renderDuelUI();
      duelState.nextTimer = setTimeout(advanceDuelQuestion, 1450);
    } else {
      duelState.roundMsg = `❌ Raté pour ${playerNum === 1 ? duelState.p1Name : duelState.p2Name} — ${playerNum === 1 ? duelState.p2Name : duelState.p1Name} peut prendre les points !`;
      renderDuelUI();
    }
  }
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
            <div style="font-size:0.8rem; font-weight:900; text-transform:uppercase; color:#be185d;">🟣 Joueur Droite (Touches U-I-O-P)</div>
            <div style="display:flex; gap:6px;">
              <input type="text" id="duelP2Input" class="hub-input" style="flex:1; background:#fff; font-weight:800;" value="${duelState.p2Name.replace(/"/g, '&quot;')}" oninput="duelState.p2Name=this.value">
              <button type="button" class="btn btn-duel" onclick="pickRandomDuelStudent(2)" title="Tirer un élève présent">🎲</button>
            </div>
            <div style="display:flex; align-items:center; gap:8px; font-size:0.84rem; font-weight:700; color:#831843;">
              <span>Représente :</span>
              <select class="hub-select" style="flex:1; background:#fff;" onchange="duelState.p2Ilot=Number(this.value)">${ilotOptions(duelState.p2Ilot)}</select>
            </div>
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
          <div class="duel-opts-grid">
            ${q.options.map((opt, idx) => {
              let cls = 'duel-opt';
              if (duelState.roundResolved && idx === q.correctIdx) cls += ' is-correct';
              else if (choice === idx && idx !== q.correctIdx) cls += ' is-wrong';
              return `
                <button type="button" class="${cls}" ${(locked || duelState.roundResolved) ? 'disabled' : ''} onpointerdown="event.preventDefault(); answerDuel(${pNum}, ${idx})">
                  <span class="duel-key-hint">${keys[idx]}</span>
                  <span>${opt}</span>
                </button>`;
            }).join('')}
          </div>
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
  if (pill) pill.textContent = getActiveClass().name;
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
    ['btnGameTabBattleship', 'battleship']
  ];
  map.forEach(([id, key]) => {
    const b = document.getElementById(id);
    if (b) {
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
  tttState.teamCount = Number(n) === 3 ? 3 : 2;
  if (tttState.teamCount === 3 && tttState.gridMode === '3x3') {
    tttState.gridMode = '4x4_3';
  }
  resetMorpionGame();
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
  const effectiveCount = answerMode === 'oral' ? 'oral' : (isSteal && answerMode === '4' ? 6 : Number(answerMode) || 4);

  if (theme === 'active_chapter') {
    const ch = (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getChapterById === 'function')
      ? getChapterById(activeChapterId)
      : (Array.isArray(CHAPTERS) && CHAPTERS.length ? CHAPTERS[0] : null);
    if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
      const genFn = pick(ch.flashGenerators);
      const item = genFn();
      return flashItemToMorpionQ(item, ch.title, effectiveCount);
    }
  }

  if (/^p[1-5]$/.test(theme) && typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) {
    const pNum = Number(theme.slice(1));
    const pool = AUTOMATISMES_BANK.filter(it => Number(it.period) === pNum);
    if (pool.length) {
      const autoItem = pick(pool);
      const q = autoItem.gen();
      return flashItemToMorpionQ({ category: `Automatismes P${pNum} (#${autoItem.n})`, question: q.question, answer: q.answer, detail: q.detail }, `Période ${pNum}`, effectiveCount);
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
  if (tttState.winner || tttState.currentQ) return;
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
  resolveMorpionTurn(isRight, false);
}

function resolveMorpionTurn(isRight, timedOut = false) {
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
    } else {
      tttState.lastFeedback = null;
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
      ` : `
        <div class="${optsClass}">
          ${q.options.map((opt, idx) => `<button type="button" class="duel-opt" onclick="answerMorpion(${idx})">${opt}</button>`).join('')}
        </div>
      `}`;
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
            <option value="2" ${tttState.teamCount === 2 ? 'selected' : ''}>2 équipes (X / O)</option>
            <option value="3" ${tttState.teamCount === 3 ? 'selected' : ''}>3 équipes (X / O / ▲)</option>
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
  levelIdx: 0, // 0..9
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
  renderPyramidUI();
}

function usePyramid5050() {
  if (pyrState.joker5050Used || pyrState.answeredIdx !== null || !pyrState.currentQ) return;
  pyrState.joker5050Used = true;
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

function answerPyramid(optIdx) {
  if (!pyrState.currentQ || pyrState.answeredIdx !== null || pyrState.eliminated.includes(optIdx)) return;
  stopPyramidDiscussionTimer();
  pyrState.answeredIdx = optIdx;
  const isRight = optIdx === pyrState.currentQ.correctIdx;
  pyrState.answeredRight = isRight;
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
            </div>` : ''}

          ${pyrState.answeredIdx !== null ? `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 14px; border-radius:12px; background:${pyrState.answeredRight ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${pyrState.answeredRight ? '#22c55e' : '#ef4444'};">
              <div style="font-weight:900; font-size:0.98rem; color:${pyrState.answeredRight ? '#14532d' : '#991b1b'};">
                ${pyrState.won
                  ? '🏆 SOMMET DU PITON DES NEIGES ATTEINT ! 1 000 000 pts pour la classe !'
                  : (pyrState.answeredRight
                    ? `✅ Bonne réponse ! Palier ${curLvl.step} validé (${curLvl.pts}).`
                    : `❌ Dommage ! La bonne réponse était ${letters[q.correctIdx]} (${q.options[q.correctIdx]})${q.explain ? ` — 💡 ${q.explain}` : ''}. Score sécurisé : ${safeEarned}.`)}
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
  if (!modal || !exSel || !Array.isArray(EXERCICEURS) || !EXERCICEURS.length) return;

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

  onMissionExChange();
  modal.classList.add('open');
}

function closeMissionModal() {
  const m = document.getElementById('missionModal');
  if (m) m.classList.remove('open');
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
  const exSel = document.getElementById('missionExSelect');
  const tabSel = document.getElementById('missionTabSelect');
  const lvlSel = document.getElementById('missionLvlSelect');
  const goalSel = document.getElementById('missionGoalSelect');
  const minPctSel = document.getElementById('missionMinPctSelect');
  const lockCb = document.getElementById('missionLockCheck');
  const msgIn = document.getElementById('missionMsgInput');
  if (!exSel) return;

  const ex = EXERCICEURS.find(e => e.id === exSel.value) || EXERCICEURS[0];
  const tabId = tabSel ? tabSel.value : '';
  const tabObj = (ex.tabs || []).find(t => t.id === tabId);
  const lvlVal = (tabObj && tabObj.lvlFn && lvlSel) ? lvlSel.value : '';
  const lvlObj = (tabObj && Array.isArray(tabObj.levels)) ? tabObj.levels.find(l => l.v === lvlVal) : null;
  const goal = parseInt(goalSel ? goalSel.value : '8', 10) || 8;
  const minpct = parseInt(minPctSel ? minPctSel.value : '0', 10) || 0;
  const lock = !!(lockCb && lockCb.checked);
  const msg = (msgIn ? msgIn.value : '').trim();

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

  const relUrl = `${ex.file}?${qs.toString()}`;
  let fullUrl = relUrl;
  try { fullUrl = new URL(relUrl, window.location.href).href; } catch (e) {}

  const qrSvg = (typeof window.generateQrSvg === 'function') ? window.generateQrSvg(fullUrl, 186) : '';
  const qrWrap = document.getElementById('missionQrWrap');
  if (qrWrap) {
    qrWrap.innerHTML = qrSvg || '<div style="font-size:0.78rem; color:#991b1b; font-weight:700; max-width:170px;">Lien trop long pour un QR Code (raccourcis la consigne).</div>';
  }
  const urlBox = document.getElementById('missionUrlBox');
  if (urlBox) urlBox.textContent = fullUrl;
  const lenEl = document.getElementById('missionUrlLen');
  if (lenEl) lenEl.textContent = String(fullUrl.length);

  const activityDesc = [
    ex.title,
    tabObj ? tabObj.label : '',
    lvlObj ? lvlObj.label : ''
  ].filter(Boolean).join(' → ');

  const pronoteLines = [
    `🎯 MISSION MATHS 4e — ${activityDesc}`,
    msg ? `📌 Consigne : ${msg}` : '',
    `✅ Objectif : valider ${goal} réussites${minpct > 0 ? ` (avec au moins ${minpct} % de réussite)` : ''}.`,
    `🔗 Lien direct : ${fullUrl}`,
    `🏅 Une fois la mission terminée, clique sur « Bilan & Code » et colle ton bilan + code PH-${ex.exCode || 'XXX'}-... en réponse sur Pronote.`
  ].filter(Boolean).join('\n');

  const ta = document.getElementById('missionPronoteText');
  if (ta) ta.value = pronoteLines;

  lastMissionState = {
    relUrl,
    url: fullUrl,
    qrSvg,
    pronoteText: pronoteLines,
    exCode: ex.exCode || '',
    goal,
    minpct,
    slug: `mission_${(ex.exCode || '4e').toLowerCase()}_${tabId || 'libre'}`
  };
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

