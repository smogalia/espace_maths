/* ==================== UI HELPERS ==================== */
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('drawerBackdrop');
  if (window.innerWidth >= 1024) sidebar.classList.toggle('desktop-hidden');
  else {
    const isOpen = sidebar.classList.toggle('mobile-open');
    backdrop.classList.toggle('open', isOpen);
  }
}
function closeMobileDrawer() {
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.getElementById('drawerBackdrop').classList.remove('open');
}
function toggleMobileTools() {
  const wrap = document.getElementById('topbarTools');
  const open = wrap.classList.toggle('mobile-tools-open');
  document.getElementById('btnMobileTools').classList.toggle('active-tool', open);
}
function toggleFocusMode(forceState) {
  const next = typeof forceState === 'boolean' ? forceState : !document.body.classList.contains('focus-mode');
  document.body.classList.toggle('focus-mode', next);
  const btn = document.getElementById('btnFocusMode');
  if (btn) {
    btn.classList.toggle('active-tool', next);
    btn.textContent = next ? '🧘 Focus : ON' : '🧘 Focus';
  }
}

function formatMathForSpeech(raw) {
  return String(raw || '')
    .replace(/√\s*\(?([^\s),.;]+)\)?/g, ' racine carrée de $1 ')
    .replace(/²/g, ' au carré ')
    .replace(/³/g, ' au cube ')
    .replace(/×/g, ' fois ')
    .replace(/÷/g, ' divisé par ')
    .replace(/−/g, ' moins ')
    .replace(/≈/g, ' environ égal à ')
    .replace(/≠/g, ' différent de ')
    .replace(/≤/g, ' inférieur ou égal à ')
    .replace(/≥/g, ' supérieur ou égal à ')
    .replace(/=/g, ' égal ')
    .replace(/π/g, ' pi ')
    .replace(/°/g, ' degrés ')
    .replace(/%/g, ' pour cent ')
    .replace(/\s+/g, ' ')
    .trim();
}

function speakCurrentExercise() {
  if (!('speechSynthesis' in window)) return;
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    return;
  }
  const stmt = document.querySelector('#exoCard .statement');
  if (!stmt) return;
  const txt = formatMathForSpeech(stmt.innerText || stmt.textContent || '');
  if (!txt) return;
  const u = new SpeechSynthesisUtterance(txt.slice(0, 650));
  u.lang = 'fr-FR';
  u.rate = 0.93;
  window.speechSynthesis.speak(u);
}

function toggleDysMode() {
  appState.prefs.dysMode = !appState.prefs.dysMode;
  saveAppState();
  applyPrefsToUI();
}
function changeZoom(delta) {
  zoom = Math.min(1.5, Math.max(0.8, +(zoom + delta).toFixed(1)));
  document.documentElement.style.setProperty('--scale', zoom);
}
function toggleFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen().catch(() => {});
}


/* ==================== MINUTEUR ==================== */
let timerTotalSec = 300;
let timerRemSec = 300;
let timerInterval = null;
let timerSoundOn = true;

let sharedAudioCtx = null;
function getAudioCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!sharedAudioCtx) sharedAudioCtx = new AC();
  if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
  return sharedAudioCtx;
}

function getMasterVolume() {
  const pct = appState.prefs.soundVolume !== undefined ? appState.prefs.soundVolume : 90;
  return Math.max(0.15, Math.min(1, pct / 100));
}

function synthNote(freq, startOffset, duration, gainLevel, wave = 'triangle', addHarmonic = true) {
  const ac = getAudioCtx();
  if (!ac) return;
  const now = ac.currentTime + startOffset;
  const master = getMasterVolume();
  const comp = ac.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-8, now);
  comp.ratio.setValueAtTime(6, now);
  comp.connect(ac.destination);

  const osc1 = ac.createOscillator();
  const g1 = ac.createGain();
  osc1.type = wave;
  osc1.frequency.setValueAtTime(freq, now);
  g1.gain.setValueAtTime(0.001, now);
  g1.gain.linearRampToValueAtTime(Math.min(0.85, gainLevel * master), now + 0.012);
  g1.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc1.connect(g1); g1.connect(comp);
  osc1.start(now); osc1.stop(now + duration + 0.02);

  if (addHarmonic) {
    const osc2 = ac.createOscillator();
    const g2 = ac.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    g2.gain.setValueAtTime(0.001, now);
    g2.gain.linearRampToValueAtTime(Math.min(0.45, gainLevel * 0.45 * master), now + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.85);
    osc2.connect(g2); g2.connect(comp);
    osc2.start(now); osc2.stop(now + duration);
  }
}

function playBeep(forceTest = false) {
  if (!forceTest && !timerSoundOn) return;
  try {
    // Alarme claire de fin de minuteur : 3 coups de cloche brillants + note finale haute
    synthNote(880,  0.00, 0.24, 0.78, 'triangle', true);
    synthNote(1320, 0.00, 0.22, 0.42, 'sine', false);
    synthNote(880,  0.26, 0.24, 0.78, 'triangle', true);
    synthNote(1320, 0.26, 0.22, 0.42, 'sine', false);
    synthNote(880,  0.52, 0.24, 0.78, 'triangle', true);
    synthNote(1320, 0.52, 0.22, 0.42, 'sine', false);
    synthNote(1175, 0.80, 0.55, 0.82, 'triangle', true);
  } catch (e) {}
}



let chapterPopoverTab = 'chapters'; // 'chapters' | 'spiral'
let chapterPopoverQuery = '';

function renderChapterPopover() {
  const pop = document.getElementById('chapterPopover');
  if (!pop) return;
  const cls = getActiveClass();
  const q = normSearch(chapterPopoverQuery);
  const hasSpiral = Array.isArray(SPIRAL_PROGRESSION) && SPIRAL_PROGRESSION.length > 0;
  if (!hasSpiral) chapterPopoverTab = 'chapters';

  let listHtml = '';
  if (chapterPopoverTab === 'spiral' && hasSpiral) {
    let lastPeriod = null;
    SPIRAL_PROGRESSION.forEach(seq => {
      const ch = getChapterById(seq.chapterId);
      if (!ch) return;
      const hay = normSearch(`${seq.code} ${seq.title} ${seq.periodLabel} ${ch.title}`);
      if (q && !hay.includes(q)) return;
      if (seq.period !== lastPeriod) {
        listHtml += `<div class="chapter-popover-group">📌 ${seq.periodLabel}</div>`;
        lastPeriod = seq.period;
      }
      const items = buildFlatExercises(ch, seq);
      const doneArr = (cls.progress && cls.progress[ch.id]) || [];
      const doneCount = items.filter(it => doneArr.includes(it.origGlobalIdx)).length;
      const isAct = activeSequence && activeSequence.id === seq.id;
      listHtml += `
        <button type="button" class="chapter-popover-item ${isAct ? 'active' : ''}" onclick="quickSwitchSequence('${seq.id}')">
          <span class="chapter-popover-item-main">${isAct ? '✓ ' : ''}${seq.code} — ${seq.title}</span>
          <span class="chapter-popover-item-meta">${doneCount}/${items.length}</span>
        </button>`;
    });
  } else {
    CHAPTERS.forEach(ch => {
      const hay = normSearch(`${ch.tag} ${ch.title} ${ch.fullTitle}`);
      if (q && !hay.includes(q)) return;
      const totalExos = getChapterExoCount(ch);
      const doneCount = ((cls.progress && cls.progress[ch.id]) || []).length;
      const isAct = !activeSequence && activeChapterId === ch.id;
      listHtml += `
        <button type="button" class="chapter-popover-item ${isAct ? 'active' : ''}" onclick="quickSwitchChapter('${ch.id}')">
          <span class="chapter-popover-item-main">${isAct ? '✓ ' : ''}${ch.tag} : ${ch.title}</span>
          <span class="chapter-popover-item-meta">${doneCount}/${totalExos}</span>
        </button>`;
    });
  }

  if (!listHtml) {
    listHtml = `<div style="padding:14px 8px; text-align:center; font-size:0.8rem; color:#94a3b8;">Aucun résultat pour « ${escapeHtml(chapterPopoverQuery)} ».</div>`;
  }

  pop.innerHTML = `
    ${hasSpiral ? `
      <div class="chapter-popover-tabs">
        <button type="button" class="chapter-popover-tab ${chapterPopoverTab === 'chapters' ? 'active' : ''}" onclick="setChapterPopoverTab('chapters')">📚 Chapitres (${CHAPTERS.length})</button>
        <button type="button" class="chapter-popover-tab ${chapterPopoverTab === 'spiral' ? 'active' : ''}" onclick="setChapterPopoverTab('spiral')">📅 Séquences (P1→P5)</button>
      </div>` : ''}
    <input type="text" class="chapter-popover-search" id="chapterPopoverSearch" placeholder="🔎 Filtrer un chapitre ou une séquence..." value="${chapterPopoverQuery.replace(/"/g, '&quot;')}" oninput="onChapterPopoverSearch(this.value)">
    <div class="chapter-popover-list" id="chapterPopoverList">${listHtml}</div>`;

  // Auto-scroll active item into view when search is empty
  if (!q) {
    const actEl = pop.querySelector('.chapter-popover-item.active');
    if (actEl) actEl.scrollIntoView({ block: 'nearest' });
  }
}

function setChapterPopoverTab(tab) {
  chapterPopoverTab = tab;
  renderChapterPopover();
  const inp = document.getElementById('chapterPopoverSearch');
  if (inp) inp.focus();
}

function onChapterPopoverSearch(val) {
  chapterPopoverQuery = val;
  renderChapterPopover();
  const inp = document.getElementById('chapterPopoverSearch');
  if (inp) {
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  }
}

function toggleChapterMenu(ev) {
  if (ev) ev.stopPropagation();
  closeClassMenu();
  closeTimerMenu();
  const pop = document.getElementById('chapterPopover');
  if (!pop) return;
  const willOpen = !pop.classList.contains('open');
  if (willOpen) {
    chapterPopoverTab = activeSequence ? 'spiral' : 'chapters';
    chapterPopoverQuery = '';
    renderChapterPopover();
  }
  pop.classList.toggle('open', willOpen);
  if (willOpen) {
    const inp = document.getElementById('chapterPopoverSearch');
    if (inp) setTimeout(() => inp.focus(), 20);
  }
}

function closeChapterMenu() {
  const pop = document.getElementById('chapterPopover');
  if (pop) pop.classList.remove('open');
}

function quickSwitchChapter(chapterId) {
  closeChapterMenu();
  openChapter(chapterId, null);
}

function quickSwitchSequence(seqId) {
  closeChapterMenu();
  openSequence(seqId);
}

function updateSessionClassBadge() {
  const badge = document.getElementById('sessionClassBadge');
  if (badge) badge.textContent = `👥 ${getActiveClass().name} ▾`;
  if (typeof renderSessionObjectivesBanner === 'function') renderSessionObjectivesBanner();
}

function renderClassPopover() {
  const pop = document.getElementById('classPopover');
  if (!pop) return;
  const itemsHtml = Object.entries(appState.classes).map(([id, c]) => {
    const isActive = id === appState.activeClassId;
    const doneArr = (c.progress && c.progress[activeChapterId]) || [];
    const doneCount = flatExercises.filter(it => doneArr.includes(it.origGlobalIdx)).length;
    return `
      <button type="button" class="class-popover-item ${isActive ? 'active' : ''}" onclick="switchSessionClass('${id}')">
        <span>${isActive ? '✓ ' : ''}${escapeHtml(c.name)}</span>
        <span class="class-popover-meta">${doneCount}/${flatExercises.length} faits</span>
      </button>`;
  }).join('');
  pop.innerHTML = `
    <div class="class-popover-title">Changer de classe active</div>
    ${itemsHtml}
    <button type="button" class="class-popover-item" style="justify-content:center; margin-top:4px; background:rgba(255,255,255,0.1); font-size:0.78rem; color:#93c5fd;" onclick="closeClassMenu(); goToHub();">
      ⚙️ Gérer les classes à l'accueil
    </button>`;
}

function toggleClassMenu(ev) {
  if (ev) ev.stopPropagation();
  closeTimerMenu();
  closeChapterMenu();
  const pop = document.getElementById('classPopover');
  if (!pop) return;
  const willOpen = !pop.classList.contains('open');
  if (willOpen) renderClassPopover();
  pop.classList.toggle('open', willOpen);
}

function closeClassMenu() {
  const pop = document.getElementById('classPopover');
  if (pop) pop.classList.remove('open');
}

function switchSessionClass(classId) {
  if (!appState.classes[classId]) return;
  appState.activeClassId = classId;
  saveAppState();
  updateSessionClassBadge();
  renderSidebar();
  renderCard();
  if (document.getElementById('pickerModal').classList.contains('open')) renderPickerUI();
  closeClassMenu();
}

function toggleTimerMenu(ev) {
  closeClassMenu();
  closeChapterMenu();
  if (ev) ev.stopPropagation();
  const pop = document.getElementById('timerPopover');
  if (pop) pop.classList.toggle('open');
}
function closeTimerMenu() {
  const pop = document.getElementById('timerPopover');
  if (pop) pop.classList.remove('open');
}
document.addEventListener('click', (e) => {
  const wrap = document.getElementById('timerDropdownWrap');
  if (wrap && !wrap.contains(e.target)) closeTimerMenu();
  const cWrap = document.getElementById('classDropdownWrap');
  if (cWrap && !cWrap.contains(e.target)) closeClassMenu();
  const chWrap = document.getElementById('chapterDropdownWrap');
  if (chWrap && !chWrap.contains(e.target)) closeChapterMenu();
  const hubWraps = [
    ['hubRituelsWrap', 'hubRituelsPopover'],
    ['hubDocsWrap', 'hubDocsPopover'],
    ['hubClassToolsWrap', 'hubClassToolsPopover'],
    ['hubMoreWrap', 'hubMorePopover']
  ];
  hubWraps.forEach(([wId, pId]) => {
    const w = document.getElementById(wId);
    const p = document.getElementById(pId);
    if (w && p && !w.contains(e.target)) p.classList.remove('open');
  });
  const saWrap = document.getElementById('sessionActWrap');
  if (saWrap && !saWrap.contains(e.target)) closeSessionActMenu();
  const seWrap = document.getElementById('sessionExpWrap');
  if (seWrap && !seWrap.contains(e.target)) closeSessionExpMenu();
});
function showTimerFinishedAlert() {
  document.body.classList.add('timer-expired-active');
  const b = document.getElementById('timerExpiredBanner');
  if (b) b.classList.add('open');
}
function dismissTimerAlert() {
  document.body.classList.remove('timer-expired-active');
  const b = document.getElementById('timerExpiredBanner');
  if (b) b.classList.remove('open');
}
function updateTimerUI() {
  const mins = Math.floor(timerRemSec / 60);
  const secs = timerRemSec % 60;
  const txt = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const disp = document.getElementById('timerDisplay');
  const popDisp = document.getElementById('timerPopoverDisplay');
  const compactBtn = document.getElementById('timerCompactBtn');
  const track = document.getElementById('timerTrack');
  const fill = document.getElementById('timerFill');
  if (disp) disp.textContent = txt;
  if (popDisp) popDisp.textContent = txt;
  const ratio = timerTotalSec > 0 ? timerRemSec / timerTotalSec : 0;
  fill.style.width = `${Math.max(0, ratio * 100)}%`;

  if (compactBtn) compactBtn.classList.remove('running', 'warning', 'danger');
  if (popDisp) popDisp.classList.remove('warning', 'danger');
  fill.classList.remove('orange', 'red', 'finished');

  if (timerRemSec === 0) {
    if (compactBtn) compactBtn.classList.add('danger');
    if (popDisp) popDisp.classList.add('danger');
    fill.classList.add('finished');
    fill.style.width = '100%';
  } else if (ratio <= 0.15) {
    if (compactBtn) compactBtn.classList.add('danger');
    if (popDisp) popDisp.classList.add('danger');
    fill.classList.add('red');
  } else if (ratio <= 0.35) {
    if (compactBtn) compactBtn.classList.add('warning');
    if (popDisp) popDisp.classList.add('warning');
    fill.classList.add('orange');
  } else if (timerInterval !== null) {
    if (compactBtn) compactBtn.classList.add('running');
  }

  track.classList.toggle('active', timerInterval !== null || timerRemSec < timerTotalSec);
  const tBtn = document.getElementById('timerToggleBtn');
  if (tBtn) tBtn.textContent = timerInterval ? '⏸ Pause' : '▶ Démarrer';
}
function setTimerPreset(minutes) {
  dismissTimerAlert();
  stopTimer();
  timerTotalSec = minutes * 60;
  timerRemSec = timerTotalSec;
  updateTimerUI();
}
function applyCustomTimer() {
  const val = parseInt(document.getElementById('customMinInput').value, 10);
  if (val > 0 && val <= 60) setTimerPreset(val);
}
function toggleTimer() {
  dismissTimerAlert();
  if (timerInterval) stopTimer();
  else {
    if (timerRemSec === 0) timerRemSec = timerTotalSec;
    closeTimerMenu();
    closeClassMenu();
    timerInterval = setInterval(() => {
      if (timerRemSec > 0) {
        timerRemSec--;
        updateTimerUI();
        if (timerRemSec === 0) {
          stopTimer();
          playBeep();
          showTimerFinishedAlert();
        }
      }
    }, 1000);
    updateTimerUI();
  }
}
function stopTimer() { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } updateTimerUI(); }
function resetTimer() {
  dismissTimerAlert();
  stopTimer();
  timerRemSec = timerTotalSec;
  document.getElementById('timerTrack').classList.remove('active');
  updateTimerUI();
}
function toggleTimerSound() {
  timerSoundOn = !timerSoundOn;
  appState.prefs.soundOn = timerSoundOn;
  saveAppState();
  document.getElementById('timerSoundBtn').textContent = timerSoundOn ? '🔔' : '🔕';
}


/* ==================== ANNOTATIONS CANVAS & TABLEAU BLANC TBI MULTI-PAGES (v98) ==================== */
const canvas = document.getElementById('annotationCanvas');
const ctx = canvas.getContext('2d');
let drawingActive = false, isDrawing = false, drawMode = 'pen', drawColor = '#DC2626';
let straightLineMode = false;
let boardPages = [{ strokes: [], bgMode: 'transparent' }];
let currentBoardPage = 0;
let currentStroke = null;

function getActiveBoardPage() {
  if (!boardPages[currentBoardPage]) {
    boardPages[currentBoardPage] = { strokes: [], bgMode: 'transparent' };
  }
  return boardPages[currentBoardPage];
}

function updateBoardPageUI() {
  const ind = document.getElementById('boardPageIndicator');
  const prevBtn = document.getElementById('btnBoardPrevPage');
  const nextBtn = document.getElementById('btnBoardNextPage');
  if (ind) ind.textContent = `Page ${currentBoardPage + 1}/${boardPages.length}`;
  if (prevBtn) prevBtn.disabled = currentBoardPage <= 0;
  if (nextBtn) nextBtn.disabled = currentBoardPage >= boardPages.length - 1;
}

function addBoardPage() {
  const curBg = getActiveBoardPage().bgMode;
  const nextBg = curBg === 'transparent' ? 'white' : curBg;
  boardPages.push({ strokes: [], bgMode: nextBg });
  currentBoardPage = boardPages.length - 1;
  updateBoardBgButtons();
  updateBoardPageUI();
  redrawAllStrokes();
}

function switchBoardPage(delta) {
  const nextIdx = currentBoardPage + delta;
  if (nextIdx < 0 || nextIdx >= boardPages.length) return;
  currentBoardPage = nextIdx;
  updateBoardBgButtons();
  updateBoardPageUI();
  redrawAllStrokes();
}

function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; redrawAllStrokes(); }
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function toggleDrawing(forceState) {
  drawingActive = typeof forceState === 'boolean' ? forceState : !drawingActive;
  if (!drawingActive) {
    const pg = getActiveBoardPage();
    if (pg.bgMode !== 'transparent') {
      pg.bgMode = 'transparent';
      updateBoardBgButtons();
    }
    toggleGeoTool('ruler', false);
    toggleGeoTool('protractor', false);
    toggleGeoTool('setsquare', false);
    toggleGeoTool('compass', false);
  } else {
    updateBoardBgButtons();
    updateBoardPageUI();
  }
  canvas.classList.toggle('drawing-active', drawingActive);
  document.getElementById('drawToolbar').classList.toggle('open', drawingActive);
  document.getElementById('btnAnnotate').classList.toggle('active-tool', drawingActive);
  const bErrAnn = document.getElementById('btnErrAnnotate');
  if (bErrAnn) bErrAnn.classList.toggle('active-tool', drawingActive);
  redrawAllStrokes();
}
function setDrawTool(mode, color, btnEl) {
  drawMode = mode; drawColor = color;
  document.querySelectorAll('.draw-toolbar .color-btn, #btnHighlighter').forEach(b => b.classList.remove('selected'));
  if (btnEl) btnEl.classList.add('selected');
}
function toggleStraightLine() {
  straightLineMode = !straightLineMode;
  const b = document.getElementById('btnStraightLine');
  if (b) b.classList.toggle('selected', straightLineMode);
}
function openQuickWhiteboard(bg = 'seyes') {
  if (!drawingActive) toggleDrawing(true);
  setBoardBg(bg);
}

function updateBoardBgButtons() {
  const activeBg = getActiveBoardPage().bgMode;
  ['transparent', 'white', 'grid', 'seyes', 'axes'].forEach(m => {
    const b = document.getElementById('bgBtn-' + m);
    if (b) b.classList.toggle('selected', activeBg === m);
  });
}
function setBoardBg(mode) {
  getActiveBoardPage().bgMode = mode;
  updateBoardBgButtons();
  redrawAllStrokes();
}
function drawBoardBackground() {
  const mode = getActiveBoardPage().bgMode;
  if (mode === 'transparent') return;
  const W = canvas.width, H = canvas.height;
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);
  if (mode === 'seyes') {
    const big = 40;
    const sub = 10;
    // Interlignes fins horizontaux (bleu ciel très pâle)
    ctx.strokeStyle = '#dbeafe';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let y = sub; y < H; y += sub) {
      if (y % big !== 0) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    }
    ctx.stroke();
    // Grands carreaux Seyès (violet-bleu doux)
    ctx.strokeStyle = '#a5b4fc';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let x = 0; x < W; x += big) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = 0; y < H; y += big) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
    // Marge rouge verticale à gauche
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(big * 2, 0); ctx.lineTo(big * 2, H);
    ctx.stroke();
  } else if (mode === 'grid' || mode === 'axes') {
    const step = 36;
    const ox = mode === 'axes' ? Math.round(W / 2) : 0;
    const oy = mode === 'axes' ? Math.round(H / 2) : 0;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = ox % step; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = oy % step; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    if (mode === 'axes') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(20, oy); ctx.lineTo(W - 20, oy);
      ctx.moveTo(ox, H - 20); ctx.lineTo(ox, 20);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.moveTo(W - 14, oy); ctx.lineTo(W - 26, oy - 6); ctx.lineTo(W - 26, oy + 6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(ox, 14); ctx.lineTo(ox - 6, 26); ctx.lineTo(ox + 6, 26); ctx.fill();
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'center';
      for (let i = -12; i <= 12; i++) {
        if (i === 0) continue;
        const gx = ox + i * step;
        if (gx > 35 && gx < W - 35) {
          ctx.fillRect(gx - 1, oy - 4, 2, 8);
          ctx.fillText(String(i), gx, oy + 18);
        }
        const gy = oy - i * step;
        if (gy > 35 && gy < H - 70) {
          ctx.fillRect(ox - 4, gy - 1, 8, 2);
          ctx.textAlign = 'right';
          ctx.fillText(String(i), ox - 8, gy + 4);
          ctx.textAlign = 'center';
        }
      }
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.fillText('O', ox - 12, oy + 16);
    }
  }
  ctx.restore();
}
function redrawAllStrokes() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBoardBackground();
  getActiveBoardPage().strokes.forEach(s => {
    if (s.type === 'arc') {
      ctx.save();
      ctx.beginPath();
      ctx.lineCap = 'round';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width || 3;
      ctx.arc(s.cx, s.cy, s.r, s.startAng, s.endAng);
      ctx.stroke();
      // Petit repère discret du centre
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.cx, s.cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    if (!s.points || s.points.length < 2) return;
    ctx.save(); ctx.beginPath(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = s.color; ctx.lineWidth = s.width;
    ctx.moveTo(s.points[0].x, s.points[0].y);
    for (let i = 1; i < s.points.length; i++) ctx.lineTo(s.points[i].x, s.points[i].y);
    ctx.stroke(); ctx.restore();
  });
}
function exportBoardPng() {
  const link = document.createElement('a');
  link.download = `tableau_maths_4e_p${currentBoardPage + 1}_${new Date().toISOString().slice(0, 10)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
canvas.addEventListener('pointerdown', e => {
  if (!drawingActive) return;
  isDrawing = true; canvas.setPointerCapture(e.pointerId);
  currentStroke = { color: drawColor, width: drawMode === 'highlighter' ? 22 : 4, line: straightLineMode, points: [{ x: e.clientX, y: e.clientY }] };
  getActiveBoardPage().strokes.push(currentStroke);
});
canvas.addEventListener('pointermove', e => {
  if (!isDrawing || !currentStroke) return;
  if (currentStroke.line) {
    currentStroke.points = [currentStroke.points[0], { x: e.clientX, y: e.clientY }];
  } else {
    currentStroke.points.push({ x: e.clientX, y: e.clientY });
  }
  redrawAllStrokes();
});
canvas.addEventListener('pointerup', () => { isDrawing = false; currentStroke = null; });
function undoStroke() { getActiveBoardPage().strokes.pop(); redrawAllStrokes(); }
function clearCanvas() { getActiveBoardPage().strokes = []; redrawAllStrokes(); }


/* Calculatrice Collège Plus Solaire externalisée dans js/calc_college.js (v102) */

/* ==================== TIRAGE AU SORT ==================== */
let isRolling = false, lastDrawnStudent = null;

function playPickerTone(freq, duration, vol = 0.45) {
  if (!appState.prefs.soundOn) return;
  try {
    // Boost automatique pour garantir une bonne audibilité en classe
    const boosted = Math.min(0.82, Math.max(0.45, vol * 4.2));
    synthNote(freq, 0, Math.max(0.07, duration), boosted, 'triangle', true);
  } catch (e) {}
}

function playPickerWinner(forceTest = false) {
  if (!forceTest && !appState.prefs.soundOn) return;
  try {
    // Fanfare claire et joyeuse (Do5 -> Mi5 -> Sol5 -> Do6)
    synthNote(523.25, 0.00, 0.14, 0.72, 'triangle', true);
    synthNote(659.25, 0.10, 0.14, 0.75, 'triangle', true);
    synthNote(783.99, 0.20, 0.16, 0.78, 'triangle', true);
    synthNote(1046.5, 0.31, 0.48, 0.84, 'triangle', true);
  } catch (e) {}
}

let pickerActiveTab = 'single';
let groupsState = { classId: null, mode: 'size', val: 4, groups: [], locked: [], swapFirst: null };
const GROUP_COLORS = ['#4f46e5', '#0284c7', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0d9488', '#db2777'];

function loadGroupsStateForActiveClass() {
  const cls = getActiveClass();
  const cId = appState.activeClassId;
  groupsState.classId = cId;
  groupsState.swapFirst = null;
  if (cls.savedGroups && Array.isArray(cls.savedGroups) && cls.savedGroups.length > 0) {
    groupsState.groups = cls.savedGroups.map(g => Array.isArray(g) ? [...g] : []);
    groupsState.locked = Array.isArray(cls.lockedGroups)
      ? cls.lockedGroups.slice(0, groupsState.groups.length)
      : groupsState.groups.map(() => false);
    while (groupsState.locked.length < groupsState.groups.length) groupsState.locked.push(false);
    groupsState.mode = (cls.groupsConfig && cls.groupsConfig.mode) || 'size';
    groupsState.val = (cls.groupsConfig && cls.groupsConfig.val) || 4;
  } else {
    groupsState.groups = [];
    groupsState.locked = [];
    groupsState.mode = 'size';
    groupsState.val = 4;
  }
}

function persistGroupsStateToClass() {
  const cls = getActiveClass();
  cls.savedGroups = groupsState.groups.map(g => [...g]);
  cls.lockedGroups = [...groupsState.locked];
  cls.groupsConfig = { mode: groupsState.mode, val: groupsState.val };
  saveAppState();
}

function openPickerModal(initialTab = 'single') {
  loadGroupsStateForActiveClass();
  renderPickerUI();
  document.getElementById('pickerModal').classList.add('open');
  switchPickerTab(initialTab);
}

function switchPickerTab(tab) {
  pickerActiveTab = tab;
  document.querySelectorAll('#pickerModalTabs .modal-tab').forEach(b => b.classList.toggle('active', b.dataset.pickertab === tab));
  const tSingle = document.getElementById('pickerTabSingle');
  const tWheel  = document.getElementById('pickerTabWheel');
  const tGroups = document.getElementById('pickerTabGroups');
  if (tSingle) tSingle.style.display = tab === 'single' ? 'block' : 'none';
  if (tWheel)  tWheel.style.display  = tab === 'wheel'  ? 'block' : 'none';
  if (tGroups) tGroups.style.display = tab === 'groups' ? 'block' : 'none';
  if (tab === 'groups') {
    if (groupsState.classId !== appState.activeClassId) loadGroupsStateForActiveClass();
    if (groupsState.groups.length === 0) generateClassGroups('size', groupsState.val || 4);
    else renderClassGroups();
  } else if (tab === 'wheel') {
    if (typeof renderStudentWheelUI === 'function') renderStudentWheelUI();
  }
}

function toggleLockGroup(gIdx) {
  if (gIdx < 0 || gIdx >= groupsState.groups.length) return;
  groupsState.locked[gIdx] = !groupsState.locked[gIdx];
  groupsState.swapFirst = null;
  persistGroupsStateToClass();
  playPickerTone(groupsState.locked[gIdx] ? 740 : 440, 0.06, 0.35);
  renderClassGroups();
  if (isGroupsFullscreenOpen()) renderGroupsFullscreen();
}

function unlockAllGroups() {
  groupsState.locked = groupsState.groups.map(() => false);
  persistGroupsStateToClass();
  renderClassGroups();
  if (isGroupsFullscreenOpen()) renderGroupsFullscreen();
}

function generateClassGroups(mode = groupsState.mode, val = groupsState.val, ignoreLocks = false) {
  const modeChanged = (mode !== groupsState.mode || Number(val) !== Number(groupsState.val));
  groupsState.mode = mode;
  groupsState.val = Number(val) || 4;
  groupsState.swapFirst = null;
  const cls = getActiveClass();
  const presentSet = new Set(cls.students.filter(s => !cls.absent.includes(s)));
  const presentAll = Array.from(presentSet);
  if (presentAll.length === 0) {
    groupsState.groups = [];
    groupsState.locked = [];
    persistGroupsStateToClass();
    renderClassGroups();
    if (isGroupsFullscreenOpen()) renderGroupsFullscreen();
    return;
  }

  let numGroups;
  if (mode === 'count') {
    numGroups = Math.max(2, Math.min(8, Math.min(presentAll.length, groupsState.val)));
  } else {
    const targetSize = Math.max(2, groupsState.val || 4);
    numGroups = Math.max(1, Math.round(presentAll.length / targetSize));
  }

  // Respecter les îlots verrouillés si le nombre d'îlots est identique et pas de changement de mode forcé
  const keepLocks = !ignoreLocks && !modeChanged && groupsState.groups.length === numGroups && groupsState.locked.some(Boolean);
  const groups = Array.from({ length: numGroups }, () => []);
  const nextLocked = Array.from({ length: numGroups }, () => false);
  const lockedStudents = new Set();

  if (keepLocks) {
    for (let i = 0; i < numGroups; i++) {
      if (groupsState.locked[i]) {
        const kept = (groupsState.groups[i] || []).filter(s => presentSet.has(s));
        groups[i] = kept;
        nextLocked[i] = kept.length > 0;
        kept.forEach(s => lockedStudents.add(s));
      }
    }
  }

  const remaining = shuffle(presentAll.filter(s => !lockedStudents.has(s)));
  const unlockedIndices = [];
  for (let i = 0; i < numGroups; i++) {
    if (!nextLocked[i]) unlockedIndices.push(i);
  }
  if (unlockedIndices.length === 0) {
    // Tous les îlots étaient verrouillés : distribuer d'éventuels nouveaux présents dans les plus petits îlots
    remaining.forEach(stu => {
      let minIdx = 0;
      for (let i = 1; i < numGroups; i++) {
        if (groups[i].length < groups[minIdx].length) minIdx = i;
      }
      groups[minIdx].push(stu);
    });
  } else {
    remaining.forEach((stu, idx) => {
      groups[unlockedIndices[idx % unlockedIndices.length]].push(stu);
    });
  }

  groupsState.groups = groups;
  groupsState.locked = nextLocked;
  persistGroupsStateToClass();
  playPickerTone(520, 0.08, 0.45);
  renderClassGroups();
  if (isGroupsFullscreenOpen()) renderGroupsFullscreen();
}

function clickGroupMember(gIdx, mIdx) {
  const first = groupsState.swapFirst;
  if (!first) {
    groupsState.swapFirst = { gIdx, mIdx };
    renderClassGroups();
    return;
  }
  if (first.gIdx === gIdx && first.mIdx === mIdx) {
    groupsState.swapFirst = null;
    renderClassGroups();
    return;
  }
  const tmp = groupsState.groups[first.gIdx][first.mIdx];
  groupsState.groups[first.gIdx][first.mIdx] = groupsState.groups[gIdx][mIdx];
  groupsState.groups[gIdx][mIdx] = tmp;
  groupsState.swapFirst = null;
  persistGroupsStateToClass();
  playPickerTone(660, 0.09, 0.45);
  renderClassGroups();
  if (isGroupsFullscreenOpen()) renderGroupsFullscreen();
}

function renderClassGroups() {
  const cls = getActiveClass();
  const presentCount = cls.students.filter(s => !cls.absent.includes(s)).length;
  const lockedCount = groupsState.locked.filter(Boolean).length;
  const infoEl = document.getElementById('groupsClassInfo');
  if (infoEl) {
    infoEl.textContent = `${cls.name} • ${presentCount} présent${presentCount > 1 ? 's' : ''}${lockedCount ? ` • 🔒 ${lockedCount} verrouillé${lockedCount > 1 ? 's' : ''}` : ''}`;
  }
  [2, 3, 4].forEach(sz => {
    const b = document.getElementById('grpBtn' + sz);
    if (b) b.className = (groupsState.mode === 'size' && groupsState.val === sz) ? 'btn btn-success' : 'btn btn-secondary';
  });
  const countSel = document.getElementById('grpCountSelect');
  if (countSel) {
    countSel.value = (groupsState.mode === 'count') ? String(groupsState.val) : '';
  }
  const hint = document.getElementById('groupsSwapHint');
  if (hint) {
    if (groupsState.swapFirst) {
      const selName = groupsState.groups[groupsState.swapFirst.gIdx][groupsState.swapFirst.mIdx];
      hint.innerHTML = `🔄 <strong>${escapeHtml(selName)}</strong> sélectionné(e) — clique sur un autre élève pour les échanger.`;
      hint.style.color = '#b45309';
    } else {
      hint.innerHTML = `💡 Clique sur <strong>deux élèves</strong> pour les échanger, ou clique sur <strong>🔓 / 🔒</strong> pour figer un îlot avant de remélanger. Composition sauvegardée automatiquement pour ${escapeHtml(cls.name)}.`;
      hint.style.color = '#475569';
    }
  }
  const grid = document.getElementById('groupsGridContainer');
  if (!grid) return;
  if (groupsState.groups.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:20px; color:#64748b; font-weight:700;">Aucun élève présent dans cette classe.</div>`;
    return;
  }
  grid.innerHTML = groupsState.groups.map((grp, gIdx) => {
    const col = GROUP_COLORS[gIdx % GROUP_COLORS.length];
    const isLocked = !!groupsState.locked[gIdx];
    return `
      <div class="group-card ${isLocked ? 'group-locked' : ''}" style="border-top-color:${col};">
        <div class="group-card-title">
          <span style="color:${col};">Îlot ${gIdx + 1}</span>
          <div style="display:flex; align-items:center; gap:5px;">
            <span style="font-size:0.74rem; color:#64748b;">${grp.length} él.</span>
            <button type="button" class="group-lock-btn ${isLocked ? 'locked' : ''}" onclick="toggleLockGroup(${gIdx})" title="${isLocked ? 'Déverrouiller cet îlot' : 'Verrouiller cet îlot lors du remélange'}">${isLocked ? '🔒' : '🔓'}</button>
          </div>
        </div>
        ${grp.map((name, mIdx) => {
          const isSel = groupsState.swapFirst && groupsState.swapFirst.gIdx === gIdx && groupsState.swapFirst.mIdx === mIdx;
          return `<button type="button" class="group-member-btn ${isSel ? 'swap-selected' : ''}" onclick="clickGroupMember(${gIdx}, ${mIdx})">${escapeHtml(name)}</button>`;
        }).join('')}
      </div>`;
  }).join('');
}

function isGroupsFullscreenOpen() {
  const ov = document.getElementById('groupsFullscreenOverlay');
  return !!(ov && ov.classList.contains('open'));
}

function openGroupsFullscreen() {
  if (groupsState.classId !== appState.activeClassId) loadGroupsStateForActiveClass();
  if (groupsState.groups.length === 0) generateClassGroups('size', groupsState.val || 4);
  renderGroupsFullscreen();
  const ov = document.getElementById('groupsFullscreenOverlay');
  if (ov) ov.classList.add('open');
}

function closeGroupsFullscreen() {
  const ov = document.getElementById('groupsFullscreenOverlay');
  if (ov) ov.classList.remove('open');
}

function renderGroupsFullscreen() {
  const grid = document.getElementById('groupsFsGrid');
  const titleEl = document.getElementById('groupsFsTitle');
  if (!grid) return;
  const cls = getActiveClass();
  const presentCount = cls.students.filter(s => !cls.absent.includes(s)).length;
  if (titleEl) {
    titleEl.textContent = `👥 Îlots du jour — ${cls.name} (${presentCount} présents • ${groupsState.groups.length} îlots)`;
  }
  grid.innerHTML = groupsState.groups.map((grp, gIdx) => {
    const col = GROUP_COLORS[gIdx % GROUP_COLORS.length];
    const isLocked = !!groupsState.locked[gIdx];
    return `
      <div class="groups-fs-card" style="border-top:6px solid ${col};">
        <div class="groups-fs-card-head">
          <span style="color:${col};">Îlot ${gIdx + 1}</span>
          <button type="button" class="group-lock-btn ${isLocked ? 'locked' : ''}" onclick="toggleLockGroup(${gIdx})" title="${isLocked ? 'Déverrouiller' : 'Verrouiller'}">${isLocked ? '🔒' : '🔓'}</button>
        </div>
        <div class="groups-fs-members">
          ${grp.map(name => `<div class="groups-fs-member">${escapeHtml(name)}</div>`).join('')}
        </div>
      </div>`;
  }).join('');
}
function closePickerModal() {
  const m = document.getElementById('pickerModal');
  if (m) {
    m.classList.remove('open');
    m.classList.remove('wheel-fs-mode');
  }
  if (typeof stopWheelConfetti === 'function') stopWheelConfetti();
}

function renderPickerUI() {
  const cls = getActiveClass();
  document.getElementById('pickerClassLabel').textContent = `Classe active : ${cls.name}`;
  document.getElementById('chkWithoutReplacement').checked = !!appState.prefs.withoutReplacement;
  const present = cls.students.filter(s => !cls.absent.includes(s));
  const passedPres = cls.passed.filter(s => present.includes(s));
  document.getElementById('pickerCounterBadge').textContent = `${passedPres.length} / ${present.length} passés`;
}

function toggleWithoutReplacement() {
  appState.prefs.withoutReplacement = document.getElementById('chkWithoutReplacement').checked;
  saveAppState();
}

function resetPickerTour() {
  getActiveClass().passed = [];
  lastDrawnStudent = null;
  saveAppState();
  document.getElementById('btnMarkAbsent').style.display = 'none';
  document.getElementById('pickerBadgeWrap').innerHTML = '';
  document.getElementById('pickerStage').className = 'picker-stage';
  document.getElementById('pickerNameDisplay').textContent = 'Tour réinitialisé !';
  renderPickerUI();
}

function startStudentDraw() {
  if (isRolling) return;
  const cls = getActiveClass();
  const present = cls.students.filter(s => !cls.absent.includes(s));
  if (present.length === 0) {
    document.getElementById('pickerNameDisplay').textContent = 'Liste vide';
    document.getElementById('pickerSubinfo').textContent = 'Ajoute des élèves depuis la page d’accueil.';
    return;
  }
  let pool = appState.prefs.withoutReplacement ? present.filter(s => !cls.passed.includes(s)) : [...present];
  if (pool.length === 0) { cls.passed = []; pool = [...present]; }
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  isRolling = true; lastDrawnStudent = null;
  const stage = document.getElementById('pickerStage');
  const nameEl = document.getElementById('pickerNameDisplay');
  const absBtn = document.getElementById('btnMarkAbsent');
  const launchBtn = document.getElementById('btnLaunchDraw');

  stage.className = 'picker-stage rolling';
  document.getElementById('pickerBadgeWrap').innerHTML = '';
  absBtn.style.display = 'none';
  launchBtn.disabled = true;

  let tick = 0;
  function step() {
    tick++;
    if (tick < 16) {
      nameEl.textContent = present[Math.floor(Math.random() * present.length)];
      playPickerTone(360 + tick * 22, 0.065, 0.55);
      setTimeout(step, 45 + Math.pow(tick, 1.85));
    } else {
      isRolling = false; lastDrawnStudent = chosen;
      if (appState.prefs.withoutReplacement && !cls.passed.includes(chosen)) cls.passed.push(chosen);
      saveAppState();
      stage.className = 'picker-stage winner';
      document.getElementById('pickerBadgeWrap').innerHTML = `<span class="picker-badge-result">🎯 Pour corriger / Au tableau !</span>`;
      nameEl.textContent = chosen;
      document.getElementById('pickerSubinfo').textContent = `Classe : ${cls.name}`;
      absBtn.style.display = 'inline-flex';
      launchBtn.disabled = false;
      renderPickerUI();
      playPickerWinner();
    }
  }
  step();
}

function markDrawnAbsentAndRedraw() {
  if (!lastDrawnStudent || isRolling) return;
  const cls = getActiveClass();
  if (!cls.absent.includes(lastDrawnStudent)) cls.absent.push(lastDrawnStudent);
  cls.passed = cls.passed.filter(s => s !== lastDrawnStudent);
  lastDrawnStudent = null;
  saveAppState();
  renderPickerUI();
  startStudentDraw();
}


/* ==================== RACCOURCIS CLAVIER ==================== */
function closeTopOpenModal() {
  const modalClosers = [
    ['sqrtAnimModal', closeSqrtAnimModal],
    ['visualLabModal', closeVisualLab],
    ['methodModal', closeMethodModal],
    ['evalModal', closeEvalModal],
    ['objectifsTbiOverlay', closeObjectifsTbiOverlay],
    ['objectifsModal', closeObjectifsModal],
    ['dnbProjectOverlay', closeDnbProjection],
    ['dnbModal', closeDnbModal],
    ['pdtModal', closePdtModal],
    ['pdfModal', closePdfModal],
    ['flashcardsModal', closeFlashcardsModal],
    ['groupsFullscreenOverlay', closeGroupsFullscreen],
    ['pickerModal', closePickerModal],
    ['journalModal', closeJournalModal],
    ['calcGuideModal', closeCalcGuideModal],
    ['rgpdModal', closeRgpdModal],
    ['classBilanModal', closeClassBilanModal],
    ['exitTicketModal', closeExitTicketModal],
    ['qrModal', closeQrModal],
    ['missionModal', closeMissionModal],
    ['interroFlashModal', closeInterroFlashModal],
    ['seatingModal', closeSeatingModal],
    ['dailyChallengeTbiModal', closeDailyChallengeTbiModal],
    ['courseNombresModal', closeCourseNombresModal],
    ['crossNumbersModal', closeCrossNumbersModal],
    ['revisionPackModal', closeRevisionPackModal],
    ['beltsModal', closeBeltsModal],
    ['mazeModal', closeMazeModal],
    ['pixelArtModal', closePixelArtModal],
    ['dictationModal', closeDictationModal],
    ['wheelModal', closeWheelModal],
    ['glossaryModal', closeGlossaryModal],
    ['tachesComplexesModal', closeComplexTasksModal],
    ['tarsiaModal', closeTarsiaModal],
    ['dmGeneratorModal', closeDmGeneratorModal],
    ['bulletinModal', closeBulletinModal],
    ['rotationModal', closeRotationModal],
    ['dnlModal', closeDnlModal],
    ['dominoModal', closeDominoModal],
    ['enigmaModal', closeEnigmaModal],
    ['comparatorModal', closeComparatorModal],
    ['endSessionModal', closeEndSessionModal],
    ['scratchOrderModal', closeScratchOrderModal],
    ['poll4Modal', closePoll4Modal],
    ['cmdPaletteModal', closeCmdPalette],
    ['revSheetModal', closeRevSheetModal],
    ['annualProgModal', closeAnnualProgModal],
    ['oralRitualModal', closeOralRitualModal],
    ['vfxModal', closeVfxModal],
    ['cmChronoModal', closeCmChronoModal],
    ['cupIslandsModal', closeCupIslandsModal],
    ['needGroupsModal', closeNeedGroupsModal],
    ['expressPromptModal', closeExpressPromptModal],
    ['balanceEqModal', closeBalanceEqModal],
    ['copyErrModal', closeCopyErrModal],
    ['fiveQModal', closeFiveQSetupModal],
    ['codeVerifierModal', closeCodeVerifierModal],
    ['hubSettingsModal', closeSettingsModal],
    ['scheduleModal', closeScheduleModal],
    ['pronoteModal', closePronoteModal]
  ];
  for (const [id, fn] of modalClosers) {
    const el = document.getElementById(id);
    if (el && el.classList.contains('open')) {
      fn();
      return true;
    }
  }
  return false;
}

document.addEventListener('keydown', e => {
  // Ne jamais bloquer les raccourcis navigateur (Ctrl+C, Ctrl+F, Ctrl+R, Cmd+...)
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  const duelOpen = document.getElementById('duelOverlay').classList.contains('open');
  const gamesOpen = document.getElementById('gamesOverlay').classList.contains('open');
  const errRitualOpen = document.getElementById('errorRitualOverlay').classList.contains('open');
  const flashOpen = document.getElementById('flashOverlay').classList.contains('open');
  const inSession = document.getElementById('viewSession').classList.contains('active-view');

  // Touche Échap : fonctionne partout (Hub comme Séance) pour fermer modales, menus et overlays
  if (e.key === 'Escape') {
    dismissTimerAlert();
    dismissSlotReminder();
    closeTimerMenu();
    closeClassMenu();
    closeChapterMenu();
    closeHubMoreMenu();
    closeSessionActMenu();
    closeSessionExpMenu();
    if (closeTopOpenModal()) { e.preventDefault(); return; }
    if (gamesOpen) { e.preventDefault(); closeGamesModal(); return; }
    if (duelOpen) { e.preventDefault(); closeDuelModal(); return; }
    if (errRitualOpen) { e.preventDefault(); if (drawingActive) toggleDrawing(false); else closeErrorRitual(); return; }
    if (flashOpen) { e.preventDefault(); closeFlashModal(); return; }
    if (drawingActive) { e.preventDefault(); toggleDrawing(false); return; }
    return;
  }

  const tag = document.activeElement ? document.activeElement.tagName : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) return;

  if (gamesOpen) return;

  if (duelOpen) {
    if (duelState.phase === 'playing' && duelState.answerMode !== 'free') {
      const k = e.key.toLowerCase();
      const leftMap = { a: 0, z: 1, q: 2, s: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
      const rightMap = { o: 0, p: 1, l: 2, m: 3, '7': 0, '8': 1, '9': 2, '0': 3 };
      if (leftMap[k] !== undefined) { e.preventDefault(); answerDuel(1, leftMap[k]); return; }
      if (rightMap[k] !== undefined) { e.preventDefault(); answerDuel(2, rightMap[k]); return; }
    }
    return;
  }

  if (errRitualOpen) {
    if (e.code === 'Space') { e.preventDefault(); advanceErrorStep(); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); nextErrorCard(); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prevErrorCard(); return; }
    if (e.code === 'KeyD') { e.preventDefault(); toggleDrawing(); return; }
    if (e.code === 'KeyR') { e.preventDefault(); regenCurrentErrorCard(); return; }
    return;
  }

  if (flashOpen) {
    if (e.code === 'Space') {
      e.preventDefault();
      if (flashState.phase === 'running') toggleFlashPause();
      else if (flashState.phase === 'review') revealNextFlashAnswer();
      return;
    }
    if (e.key === 'ArrowRight' && flashState.phase === 'running') { e.preventDefault(); nextFlashQuestion(); return; }
    return;
  }

  if (document.getElementById('sqrtAnimModal').classList.contains('open')) {
    if (e.code === 'Space' || e.key === 'ArrowRight') { e.preventDefault(); stepSqrtAnim(); }
    return;
  }

  if (document.getElementById('pickerModal').classList.contains('open')) {
    if (pickerActiveTab === 'single' && (e.code === 'Space' || e.code === 'KeyT')) { e.preventDefault(); startStudentDraw(); }
    return;
  }

  // Bloquer les raccourcis de séance si une quelconque modale est ouverte
  if (document.querySelector('.modal-overlay.open')) return;
  if (!inSession) return;

  if (e.key === 'ArrowRight') { e.preventDefault(); nextExo(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); prevExo(); }
  else if (e.code === 'Space') { e.preventDefault(); revealNext(); }
  else if (e.code === 'KeyH') { e.preventDefault(); toggleHint(); }
  else if (e.code === 'KeyD') { e.preventDefault(); toggleDrawing(); }
  else if (e.code === 'KeyC') { e.preventDefault(); toggleCalc(); }
  else if (e.code === 'KeyT') { e.preventDefault(); openPickerModal(); }
  else if (e.code === 'KeyR') { e.preventDefault(); regenerateCurrentExo(); }
  else if (e.code === 'KeyF') { e.preventDefault(); openFlashModal(); }
  else if (e.code === 'KeyL') { e.preventDefault(); openErrorRitual('chapter'); }
  else if (e.code === 'KeyA') { e.preventDefault(); openVisualLab(); }
  else if (e.code === 'KeyM') { e.preventDefault(); openMethodModal(); }
  else if (e.code === 'KeyZ') { e.preventDefault(); toggleFocusMode(); }
  else if (e.code === 'KeyW') { e.preventDefault(); cycleClimateMode(); }
  else if (e.code === 'KeyE') { e.preventDefault(); openEvalModal(); }
});


/* ==================== COMPTEUR DE POINTS PAR ÎLOTS (TBI) ==================== */
let sbPodiumMode = false;

function ensureClassScores() {
  const cls = getActiveClass();
  if (!Array.isArray(cls.ilotScores) || cls.ilotScores.length < 2) {
    const n = (groupsState && groupsState.groups && groupsState.groups.length >= 2) ? groupsState.groups.length : 4;
    cls.ilotScores = Array(n).fill(0);
  }
  return cls.ilotScores;
}

function syncScoreboardFromGroups() {
  if (groupsState.classId !== appState.activeClassId) loadGroupsStateForActiveClass();
  const cls = getActiveClass();
  if (groupsState && groupsState.groups && groupsState.groups.length >= 2) {
    const n = groupsState.groups.length;
    const prev = Array.isArray(cls.ilotScores) ? cls.ilotScores : [];
    cls.ilotScores = Array.from({ length: n }, (_, i) => prev[i] || 0);
    saveAppState();
  }
  sbPodiumMode = false;
  renderScoreboard();
}

function toggleScoreboard(forceState) {
  const widget = document.getElementById('scoreboardWidget');
  if (!widget) return;
  const open = typeof forceState === 'boolean' ? forceState : !widget.classList.contains('open');
  widget.classList.toggle('open', open);
  const btn = document.getElementById('btnScoreboard');
  if (btn) btn.classList.toggle('active-tool', open);
  if (open) {
    sbPodiumMode = false;
    renderScoreboard();
  }
}

function changeScoreboardTeamCount(delta) {
  const cls = getActiveClass();
  const scores = ensureClassScores();
  const nextLen = Math.max(2, Math.min(8, scores.length + delta));
  while (scores.length < nextLen) scores.push(0);
  while (scores.length > nextLen) scores.pop();
  cls.ilotScores = scores;
  saveAppState();
  sbPodiumMode = false;
  renderScoreboard();
}

function addScoreToTeam(idx, pts) {
  const cls = getActiveClass();
  const scores = ensureClassScores();
  if (idx < 0 || idx >= scores.length) return;
  scores[idx] = Math.max(0, (scores[idx] || 0) + pts);
  saveAppState();
  if (pts > 0) playPickerTone(520 + pts * 120, 0.08, 0.45);
  renderScoreboard();
}

function resetScoreboard() {
  const cls = getActiveClass();
  const scores = ensureClassScores();
  cls.ilotScores = scores.map(() => 0);
  saveAppState();
  sbPodiumMode = false;
  renderScoreboard();
}

function toggleScoreboardPodium() {
  sbPodiumMode = !sbPodiumMode;
  if (sbPodiumMode) playPickerWinner();
  renderScoreboard();
}

function renderScoreboard() {
  const body = document.getElementById('sbBody');
  const title = document.getElementById('sbHeaderTitle');
  const podBtn = document.getElementById('sbPodiumBtn');
  if (!body) return;
  const cls = getActiveClass();
  const scores = ensureClassScores();
  if (title) title.textContent = `🏆 Scores — ${cls.name} (${scores.length} îlots)`;
  if (podBtn) podBtn.textContent = sbPodiumMode ? '← Scores' : '🏆 Podium';

  if (sbPodiumMode) {
    const ranked = scores.map((sc, i) => ({
      idx: i,
      name: `Îlot ${i + 1}`,
      score: sc,
      members: (groupsState.groups && groupsState.groups[i]) ? groupsState.groups[i].join(', ') : ''
    })).sort((a, b) => b.score - a.score);
    const medals = ['🥇 1er', '🥈 2e', '🥉 3e'];
    body.innerHTML = `
      <div class="sb-podium">
        <div style="font-size:0.8rem; font-weight:800; color:#94a3b8; text-transform:uppercase;">Classement de ${escapeHtml(cls.name)}</div>
        ${ranked.map((r, pos) => `
          <div class="sb-podium-item ${pos < 3 ? 'sb-podium-' + (pos + 1) : ''}" title="${r.members}">
            <span>${medals[pos] || `${pos + 1}e`} — ${r.name}</span>
            <span style="font-family:'Courier New',monospace; font-size:1.1rem;">${r.score} pt${r.score > 1 ? 's' : ''}</span>
          </div>`).join('')}
      </div>`;
    return;
  }

  body.innerHTML = scores.map((sc, i) => {
    const col = GROUP_COLORS[i % GROUP_COLORS.length];
    const members = (groupsState.groups && groupsState.groups[i]) ? groupsState.groups[i].join(', ') : `Îlot ${i + 1}`;
    return `
      <div class="sb-row" style="border-left-color:${col};" title="${members}">
        <span class="sb-team-name">Îlot ${i + 1}</span>
        <span class="sb-score">${sc}</span>
        <div class="sb-btns">
          <button type="button" class="sb-pt-btn minus" onclick="addScoreToTeam(${i}, -1)">−1</button>
          <button type="button" class="sb-pt-btn plus1" onclick="addScoreToTeam(${i}, 1)">+1</button>
          <button type="button" class="sb-pt-btn plus2" onclick="addScoreToTeam(${i}, 2)">+2</button>
        </div>
      </div>`;
  }).join('');
}

(function initScoreboardDrag() {
  const widget = document.getElementById('scoreboardWidget');
  const handle = document.getElementById('sbDragHandle');
  if (!widget || !handle) return;
  let dragging = false, offsetX = 0, offsetY = 0;
  handle.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    dragging = true;
    const rect = widget.getBoundingClientRect();
    offsetX = e.clientX - rect.left; offsetY = e.clientY - rect.top;
    widget.style.bottom = 'auto';
    widget.style.left = rect.left + 'px'; widget.style.top = rect.top + 'px';
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', e => {
    if (!dragging) return;
    widget.style.left = Math.max(0, Math.min(window.innerWidth - widget.offsetWidth, e.clientX - offsetX)) + 'px';
    widget.style.top = Math.max(0, Math.min(window.innerHeight - widget.offsetHeight, e.clientY - offsetY)) + 'px';
  });
  handle.addEventListener('pointerup', () => { dragging = false; });
})();


/* ==================== INSTRUMENTS DE GÉOMÉTRIE VIRTUELS (RÈGLE & RAPPORTEUR) ==================== */
const geoToolsState = {
  ruler: { open: false, angle: 0, flip: 1 },
  protractor: { open: false, angle: 0, flip: 1 },
  setsquare: { open: false, angle: 0, flip: 1 },
  compass: { open: false, angle: 0, flip: 1, radiusCm: 4 }
};

function buildGeoSetSquareSvg() {
  // Triangle rectangle en (20, 240), base 280px (0..10 cm à 28px/cm), hauteur 220px (0..7,8 cm)
  let ticks = '';
  for (let mm = 0; mm <= 100; mm += 2) {
    const x = 20 + mm * 2.8;
    const isCm = mm % 10 === 0;
    const h = isCm ? 16 : 8;
    ticks += `<line x1="${x.toFixed(1)}" y1="240" x2="${x.toFixed(1)}" y2="${240 - h}" stroke="#0f172a" stroke-width="${isCm ? 1.5 : 0.8}"/>`;
    if (isCm && mm > 0 && mm < 100) {
      ticks += `<text x="${x.toFixed(1)}" y="218" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">${mm / 10}</text>`;
    }
  }
  for (let mm = 0; mm <= 75; mm += 2) {
    const y = 240 - mm * 2.8;
    const isCm = mm % 10 === 0;
    const w = isCm ? 16 : 8;
    ticks += `<line x1="20" y1="${y.toFixed(1)}" x2="${20 + w}" y2="${y.toFixed(1)}" stroke="#0f172a" stroke-width="${isCm ? 1.5 : 0.8}"/>`;
    if (isCm && mm > 0 && mm <= 70) {
      ticks += `<text x="45" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">${mm / 10}</text>`;
    }
  }
  return `<svg viewBox="0 0 320 260" width="320" height="260" xmlns="http://www.w3.org/2000/svg">
    <polygon points="20,240 300,240 20,20" fill="rgba(209, 250, 229, 0.78)" stroke="#059669" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="62,202 186,202 62,104" fill="rgba(255, 255, 255, 0.42)" stroke="#10b981" stroke-width="1.3"/>
    <rect x="20" y="220" width="20" height="20" fill="none" stroke="#dc2626" stroke-width="2.2"/>
    <text x="86" y="190" font-size="11.5" font-weight="900" fill="#065f46">ÉQUERRE 90°</text>
    ${ticks}
  </svg>`;
}

function buildGeoRulerSvg() {
  // 15 cm -> 32px par cm = 480px utiles, marges 20px de chaque côté -> viewBox 520 x 86
  let ticks = '';
  for (let mm = 0; mm <= 150; mm++) {
    const x = 20 + mm * 3.2;
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0 && !isCm;
    const h = isCm ? 24 : (isHalf ? 16 : 9);
    const sw = isCm ? 1.8 : 1;
    ticks += `<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${h}" stroke="#0f172a" stroke-width="${sw}"/>`;
    if (isCm) {
      ticks += `<text x="${x.toFixed(1)}" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${mm / 10}</text>`;
    }
  }
  return `<svg viewBox="0 0 520 86" width="520" height="86" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="518" height="84" rx="6" fill="rgba(254, 243, 199, 0.80)" stroke="#d97706" stroke-width="2"/>
    <line x1="20" y1="0" x2="500" y2="0" stroke="#0f172a" stroke-width="2"/>
    ${ticks}
    <text x="26" y="72" font-size="11" font-weight="800" fill="#92400e">RÈGLE GRADUÉE (cm) — Glisser pour déplacer</text>
  </svg>`;
}

function buildGeoProtractorSvg() {
  // Demi-cercle centre (190, 190), rayon extérieur 175, rayon intérieur 108
  const cx = 190, cy = 190, R = 175, Rin = 108;
  let ticks = '';
  for (let deg = 0; deg <= 180; deg += 1) {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    const is10 = deg % 10 === 0;
    const is5 = deg % 5 === 0 && !is10;
    const len = is10 ? 18 : (is5 ? 11 : 6);
    const x1 = cx + R * cos, y1 = cy - R * sin;
    const x2 = cx + (R - len) * cos, y2 = cy - (R - len) * sin;
    ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#0f172a" stroke-width="${is10 ? 1.6 : 0.8}"/>`;
    if (is10 && deg % 10 === 0) {
      // Graduation extérieure (0° à droite -> 180° à gauche)
      const lx1 = cx + (R - 29) * cos, ly1 = cy - (R - 29) * sin;
      ticks += `<text x="${lx1.toFixed(1)}" y="${(ly1 + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1e3a8a">${deg}</text>`;
      // Graduation intérieure (180° à droite -> 0° à gauche)
      if (deg > 0 && deg < 180) {
        const lx2 = cx + (R - 48) * cos, ly2 = cy - (R - 48) * sin;
        ticks += `<text x="${lx2.toFixed(1)}" y="${(ly2 + 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b91c1c">${180 - deg}</text>`;
      }
    }
  }
  return `<svg viewBox="0 0 380 210" width="380" height="210" xmlns="http://www.w3.org/2000/svg">
    <path d="M ${cx - R},${cy} A ${R},${R} 0 0,1 ${cx + R},${cy} L ${cx + Rin},${cy} A ${Rin},${Rin} 0 0,0 ${cx - Rin},${cy} Z" fill="rgba(224, 242, 254, 0.78)" stroke="#0284c7" stroke-width="2"/>
    <path d="M ${cx - Rin},${cy} A ${Rin},${Rin} 0 0,1 ${cx + Rin},${cy} Z" fill="rgba(255, 255, 255, 0.28)" stroke="#38bdf8" stroke-width="1.2"/>
    <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#0f172a" stroke-width="2"/>
    <!-- Viseur du centre -->
    <circle cx="${cx}" cy="${cy}" r="5" fill="none" stroke="#dc2626" stroke-width="2"/>
    <line x1="${cx - 12}" y1="${cy}" x2="${cx + 12}" y2="${cy}" stroke="#dc2626" stroke-width="1.8"/>
    <line x1="${cx}" y1="${cy - 12}" x2="${cx}" y2="${cy + 8}" stroke="#dc2626" stroke-width="1.8"/>
    ${ticks}
  </svg>`;
}


function buildGeoCompassSvg() {
  // Centre fixe en (160, 160), échelle 32 px = 1 cm (identique à la règle graduée !)
  const rCm = geoToolsState.compass.radiusCm || 4;
  const rPx = Math.round(rCm * 32);
  const cx = 160, cy = 160;
  const tipX = cx + rPx;
  const hingeX = cx + rPx / 2;
  const hingeY = Math.max(24, cy - Math.sqrt(Math.max(400, 140 * 140 - (rPx / 2) * (rPx / 2))) * 0.72);
  return `<svg viewBox="0 0 320 320" width="320" height="320" xmlns="http://www.w3.org/2000/svg">
    <circle cx="${cx}" cy="${cy}" r="${rPx}" fill="none" stroke="rgba(37, 99, 235, 0.35)" stroke-width="1.6" stroke-dasharray="5,4"/>
    <!-- Bras gauche (pointe sèche) & bras droit (mine) -->
    <line x1="${cx}" y1="${cy}" x2="${hingeX.toFixed(1)}" y2="${hingeY.toFixed(1)}" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
    <line x1="${tipX}" y1="${cy}" x2="${hingeX.toFixed(1)}" y2="${hingeY.toFixed(1)}" stroke="#2563eb" stroke-width="5" stroke-linecap="round"/>
    <circle cx="${hingeX.toFixed(1)}" cy="${hingeY.toFixed(1)}" r="8" fill="#475569" stroke="#f8fafc" stroke-width="2"/>
    <!-- Rayon horizontal gradué -->
    <line x1="${cx}" y1="${cy}" x2="${tipX}" y2="${cy}" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="3,2"/>
    <rect x="${(cx + rPx / 2 - 26).toFixed(1)}" y="${cy + 6}" width="52" height="19" rx="5" fill="rgba(255,255,255,0.9)" stroke="#94a3b8"/>
    <text x="${(cx + rPx / 2).toFixed(1)}" y="${cy + 19}" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">${fmtFr(rCm)} cm</text>
    <!-- Viseur pointe sèche (centre) -->
    <circle cx="${cx}" cy="${cy}" r="6" fill="none" stroke="#dc2626" stroke-width="2.2"/>
    <circle cx="${cx}" cy="${cy}" r="2.2" fill="#dc2626"/>
    <!-- Mine crayon -->
    <circle cx="${tipX}" cy="${cy}" r="5.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.8"/>
  </svg>`;
}

function adjustCompassRadius(deltaCm) {
  const next = Math.max(1, Math.min(4.8, Math.round(((geoToolsState.compass.radiusCm || 4) + deltaCm) * 10) / 10));
  geoToolsState.compass.radiusCm = next;
  const wrap = document.getElementById('geoCompassSvgWrap');
  if (wrap) wrap.innerHTML = buildGeoCompassSvg();
  const rLbl = document.getElementById('geoCompassRadLbl');
  if (rLbl) rLbl.textContent = `${fmtFr(next)} cm`;
}

function traceCompassShape(mode) {
  if (!drawingActive) toggleDrawing(true);
  const el = document.getElementById('geoCompass');
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rPx = (geoToolsState.compass.radiusCm || 4) * 32;
  const angRad = ((geoToolsState.compass.angle || 0) * Math.PI) / 180;
  const strokeObj = {
    type: 'arc',
    color: drawColor || '#2563EB',
    width: drawMode === 'highlighter' ? 8 : 3.5,
    cx,
    cy,
    r: rPx,
    startAng: mode === 'circle' ? 0 : angRad - Math.PI / 6,
    endAng: mode === 'circle' ? Math.PI * 2 : angRad + Math.PI / 6
  };
  getActiveBoardPage().strokes.push(strokeObj);
  redrawAllStrokes();
  if (typeof playPickerTone === 'function') playPickerTone(mode === 'circle' ? 760 : 620, 0.08, 0.45);
}

function getGeoToolDomIds(name) {
  if (name === 'ruler') return { el: 'geoRuler', btn: 'btnGeoRuler', lbl: 'geoRulerAngle' };
  if (name === 'setsquare') return { el: 'geoSetSquare', btn: 'btnGeoSetSquare', lbl: 'geoSetSquareAngle' };
  if (name === 'compass') return { el: 'geoCompass', btn: 'btnGeoCompass', lbl: 'geoCompassAngle' };
  return { el: 'geoProtractor', btn: 'btnGeoProtractor', lbl: 'geoProtractorAngle' };
}

function toggleGeoTool(name, forceState) {
  const st = geoToolsState[name];
  if (!st) return;
  const ids = getGeoToolDomIds(name);
  const el = document.getElementById(ids.el);
  const btn = document.getElementById(ids.btn);
  st.open = typeof forceState === 'boolean' ? forceState : !st.open;
  if (el) el.classList.toggle('open', st.open);
  if (btn) btn.classList.toggle('selected', st.open);
}

function applyGeoToolTransform(name) {
  const ids = getGeoToolDomIds(name);
  const el = document.getElementById(ids.el);
  const lbl = document.getElementById(ids.lbl);
  const ang = Math.round(geoToolsState[name].angle);
  const flip = geoToolsState[name].flip || 1;
  if (el) el.style.transform = `rotate(${ang}deg) scaleX(${flip})`;
  if (lbl) lbl.textContent = `${((ang % 360) + 360) % 360}°`;
}

function flipGeoTool(name) {
  if (!geoToolsState[name]) return;
  geoToolsState[name].flip = (geoToolsState[name].flip || 1) * -1;
  applyGeoToolTransform(name);
}

function resetGeoToolAngle(name) {
  geoToolsState[name].angle = 0;
  geoToolsState[name].flip = 1;
  applyGeoToolTransform(name);
}

(function initGeoTools() {
  const rWrap = document.getElementById('geoRulerSvgWrap');
  const pWrap = document.getElementById('geoProtractorSvgWrap');
  const sWrap = document.getElementById('geoSetSquareSvgWrap');
  if (rWrap) rWrap.innerHTML = buildGeoRulerSvg();
  if (pWrap) pWrap.innerHTML = buildGeoProtractorSvg();
  if (sWrap) sWrap.innerHTML = buildGeoSetSquareSvg();
  const cWrap = document.getElementById('geoCompassSvgWrap');
  if (cWrap) cWrap.innerHTML = buildGeoCompassSvg();

  function setupGeoInteraction(name, elId, rotHandleId) {
    const el = document.getElementById(elId);
    const rotHandle = document.getElementById(rotHandleId);
    if (!el || !rotHandle) return;

    let mode = null; // 'drag' | 'rotate'
    let startX = 0, startY = 0, startLeft = 0, startTop = 0;
    let centerX = 0, centerY = 0, startPointerAng = 0, startToolAng = 0;

    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      e.stopPropagation();
      if (e.target === rotHandle || rotHandle.contains(e.target)) {
        mode = 'rotate';
        const rect = el.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
        startPointerAng = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
        startToolAng = geoToolsState[name].angle;
        rotHandle.setPointerCapture(e.pointerId);
      } else {
        mode = 'drag';
        startX = e.clientX; startY = e.clientY;
        startLeft = parseFloat(el.style.left) || 200;
        startTop = parseFloat(el.style.top) || 200;
        el.setPointerCapture(e.pointerId);
      }
    });

    window.addEventListener('pointermove', e => {
      if (!mode) return;
      if (mode === 'drag') {
        el.style.left = (startLeft + (e.clientX - startX)) + 'px';
        el.style.top = (startTop + (e.clientY - startY)) + 'px';
      } else if (mode === 'rotate') {
        const curAng = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
        geoToolsState[name].angle = startToolAng + (curAng - startPointerAng);
        applyGeoToolTransform(name);
      }
    });

    window.addEventListener('pointerup', () => { mode = null; });
  }

  setupGeoInteraction('ruler', 'geoRuler', 'geoRulerRotHandle');
  setupGeoInteraction('protractor', 'geoProtractor', 'geoProtractorRotHandle');
  setupGeoInteraction('setsquare', 'geoSetSquare', 'geoSetSquareRotHandle');
  setupGeoInteraction('compass', 'geoCompass', 'geoCompassRotHandle');
})();


/* ==================== CLIMAT DE CLASSE VISUEL (SILENCE / CHUCHOTEMENT / TROP FORT) ==================== */
let climateLevel = 0; // 0: off, 1: silence, 2: whisper, 3: loud
function setClimateMode(lvl) {
  climateLevel = lvl;
  const pill = document.getElementById('climatePill');
  const icon = document.getElementById('climatePillIcon');
  const txt = document.getElementById('climatePillText');
  const btn = document.getElementById('btnClimate');
  if (!pill) return;
  pill.className = 'climate-pill';
  if (lvl === 0) {
    if (btn) { btn.classList.remove('active-tool'); btn.textContent = '🤫 Climat'; }
    return;
  }
  pill.classList.add('open');
  if (lvl === 1) {
    pill.classList.add('lvl-silence');
    icon.textContent = '🤫';
    txt.textContent = 'SILENCE — Recherche individuelle';
    if (btn) { btn.classList.add('active-tool'); btn.textContent = '🤫 Silence'; }
  } else if (lvl === 2) {
    pill.classList.add('lvl-whisper');
    icon.textContent = '🗣️';
    txt.textContent = 'CHUCHOTEMENT — Travail en îlots';
    if (btn) { btn.classList.add('active-tool'); btn.textContent = '🗣️ Îlots'; }
  } else {
    pill.classList.add('lvl-loud');
    icon.textContent = '📢';
    txt.textContent = 'TROP FORT ! — On baisse d’un ton';
    if (btn) { btn.classList.add('active-tool'); btn.textContent = '📢 Trop fort'; }
    playPickerTone(520, 0.14, 0.5);
  }
}
function cycleClimateMode() {
  setClimateMode((climateLevel + 1) % 4);
}


/* ==================== GUIDE CALCULATRICE COLLÈGE & MODALE RGPD ==================== */
let calcGuideCurrentTab = 'both';

const CALC_GUIDE_ROWS = [
  {
    op: 'Mettre au carré (ex : 7²)',
    casio: '<span class="ckey ckey-light">7</span> <span class="ckey">x²</span> <span class="ckey ckey-exe">EXE</span>',
    ti: '<span class="ckey ckey-light">7</span> <span class="ckey">x²</span> <span class="ckey ckey-exe">entrer</span>',
    tip: 'Donne 49'
  },
  {
    op: 'Racine carrée (ex : √45)',
    casio: '<span class="ckey ckey-shift">SECONDE</span> <span class="ckey">x²</span> <span class="ckey ckey-light">45</span> <span class="ckey ckey-exe">EXE</span>',
    ti: '<span class="ckey ckey-ti2nd">2nde</span> <span class="ckey">x²</span> <span class="ckey ckey-light">45</span> <span class="ckey ckey-exe">entrer</span>',
    tip: 'Puis S⇔D / <> pour l’arrondi (≈ 6,7)'
  },
  {
    op: 'Fraction (ex : 3/4 + 5/6)',
    casio: '<span class="ckey">□/□</span> <span class="ckey ckey-light">3</span> <span class="ckey">▼</span> <span class="ckey ckey-light">4</span> <span class="ckey">▶</span> <span class="ckey">+</span> …',
    ti: '<span class="ckey">n/d</span> <span class="ckey ckey-light">3</span> <span class="ckey">▼</span> <span class="ckey ckey-light">4</span> <span class="ckey">▶</span> <span class="ckey">+</span> …',
    tip: 'N’oublie pas ▶ pour sortir du dénominateur !'
  },
  {
    op: 'Passer de fraction / √ à décimal',
    casio: '<span class="ckey">S⇔D</span> (ou <span class="ckey">FORMAT</span> → Décimal)',
    ti: '<span class="ckey">&lt;&gt;</span> (ou <span class="ckey">f⇔d</span>)',
    tip: 'Indispensable après Pythagore ou Cosinus'
  },
  {
    op: 'Puissance quelconque (ex : 2⁵)',
    casio: '<span class="ckey ckey-light">2</span> <span class="ckey">x^□</span> <span class="ckey ckey-light">5</span> <span class="ckey ckey-exe">EXE</span>',
    ti: '<span class="ckey ckey-light">2</span> <span class="ckey">^</span> <span class="ckey ckey-light">5</span> <span class="ckey ckey-exe">entrer</span>',
    tip: 'Pour un exposant négatif : utilise (−)'
  },
  {
    op: 'Notation scientifique (ex : 3,5 × 10⁻⁴)',
    casio: '<span class="ckey ckey-light">3,5</span> <span class="ckey">×10ˣ</span> <span class="ckey">(−)</span> <span class="ckey ckey-light">4</span>',
    ti: '<span class="ckey ckey-light">3,5</span> <span class="ckey">×10ⁿ</span> <span class="ckey">(−)</span> <span class="ckey ckey-light">4</span>',
    tip: 'Plus sûr que de taper × 10 ^ …'
  },
  {
    op: 'Cosinus d’un angle (ex : cos(35°))',
    casio: '<span class="ckey">cos</span> <span class="ckey ckey-light">35</span> <span class="ckey">)</span> <span class="ckey ckey-exe">EXE</span>',
    ti: '<span class="ckey">cos</span> <span class="ckey ckey-light">35</span> <span class="ckey">)</span> <span class="ckey ckey-exe">entrer</span>',
    tip: 'Vérifie que « D » ou « DEG » est affiché en haut !'
  },
  {
    op: 'Retrouver un angle (Arccos)',
    casio: '<span class="ckey ckey-shift">SECONDE</span> <span class="ckey">cos</span> <span class="ckey">□/□</span> adj ▼ hyp <span class="ckey">)</span> <span class="ckey ckey-exe">EXE</span>',
    ti: '<span class="ckey ckey-ti2nd">2nde</span> <span class="ckey">cos</span> <span class="ckey">n/d</span> adj ▼ hyp <span class="ckey">)</span> <span class="ckey ckey-exe">entrer</span>',
    tip: 'Affiche Arccos(…) ou cos⁻¹(…)'
  },
  {
    op: 'Décomposer en facteurs premiers',
    casio: 'Taper le nombre <span class="ckey ckey-exe">EXE</span> puis <span class="ckey ckey-shift">SECONDE</span> <span class="ckey">DECOMP</span>',
    ti: 'Taper le nombre puis <span class="ckey">Simp</span> / <span class="ckey">décomp</span> <span class="ckey ckey-exe">entrer</span>',
    tip: 'Ex : 84 → 2² × 3 × 7 (vérification)'
  }
];

function openCalcGuideModal(tab = 'both') {
  calcGuideCurrentTab = tab;
  document.getElementById('calcGuideModal').classList.add('open');
  switchCalcGuideTab(tab);
}

function closeCalcGuideModal() {
  document.getElementById('calcGuideModal').classList.remove('open');
}

function switchCalcGuideTab(tab) {
  calcGuideCurrentTab = tab;
  document.querySelectorAll('#calcGuideTabs .modal-tab').forEach(b => b.classList.toggle('active', b.dataset.cgtab === tab));
  const body = document.getElementById('calcGuideBody');
  if (!body) return;

  if (tab === 'traps') {
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="rgpd-card" style="border-left-color:#dc2626; background:#fef2f2;">
          <h3>⚠️ Piège n°1 : Le signe négatif au carré : <code>(-3)²</code> ≠ <code>-3²</code></h3>
          <p>Sans parenthèses, la calculatrice calcule <code>-(3²) = -9</code>.<br>
          Pour mettre un nombre négatif au carré, il faut <strong>toujours mettre des parenthèses</strong> : <span class="ckey">(</span> <span class="ckey">(−)</span> <span class="ckey ckey-light">3</span> <span class="ckey">)</span> <span class="ckey">x²</span> → <strong>9</strong>.</p>
        </div>
        <div class="rgpd-card" style="border-left-color:#d97706; background:#fffbeb;">
          <h3>⚠️ Piège n°2 : La touche « négatif » <span class="ckey">(−)</span> vs la soustraction <span class="ckey">−</span></h3>
          <p>En début de calcul ou dans un exposant négatif (ex : <code>10⁻³</code>), utilise la touche <strong>petit moins</strong> <span class="ckey">(−)</span> et non le grand signe de soustraction <span class="ckey">−</span>, sinon la calculatrice affiche <em>Erreur syntaxe</em>.</p>
        </div>
        <div class="rgpd-card" style="border-left-color:#2563eb; background:#eff6ff;">
          <h3>⚠️ Piège n°3 : Mode Degrés obligatoire en Trigonométrie (Cosinus)</h3>
          <p>Vérifie toujours la présence du petit symbole <strong>D</strong> (Casio) ou <strong>DEG</strong> (TI) en haut de l'écran. Si tu vois <strong>R / RAD</strong> ou <strong>G / GRAD</strong>, tous tes calculs de cosinus seront faux !<br>
          <em>Test rapide :</em> tape <code>cos(60)</code> → la calculatrice doit afficher <strong>0,5</strong> (ou <code>1/2</code>).</p>
        </div>
        <div class="rgpd-card" style="border-left-color:#16a34a; background:#f0fdf4;">
          <h3>⚠️ Piège n°4 : Arrondir trop tôt dans Pythagore ou Cosinus</h3>
          <p>Garde la <strong>valeur exacte</strong> (fraction ou racine carrée) jusqu'à la dernière étape, et n'appuie sur <span class="ckey">S⇔D</span> / <span class="ckey">&lt;&gt;</span> qu'à la toute fin pour arrondir au dixième.</p>
        </div>
      </div>`;
    return;
  }

  const showCasio = tab === 'both' || tab === 'casio';
  const showTi = tab === 'both' || tab === 'ti';
  body.innerHTML = `
    <div style="overflow-x:auto;">
      <table class="cguide-table">
        <thead>
          <tr>
            <th style="width:24%;">Opération (4<sup>e</sup>)</th>
            ${showCasio ? '<th>🔵 Casio fx-92 Collège</th>' : ''}
            ${showTi ? '<th>🟢 TI-Collège Plus</th>' : ''}
            <th style="width:22%;">Astuce</th>
          </tr>
        </thead>
        <tbody>
          ${CALC_GUIDE_ROWS.map(r => `
            <tr>
              <td><strong>${r.op}</strong></td>
              ${showCasio ? `<td>${r.casio}</td>` : ''}
              ${showTi ? `<td>${r.ti}</td>` : ''}
              <td style="font-size:0.82rem; color:#475569; font-weight:600;">${r.tip}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function openRgpdModal() {
  document.getElementById('rgpdModal').classList.add('open');
}

function closeRgpdModal() {
  document.getElementById('rgpdModal').classList.remove('open');
}


/* ==================== HORLOGE, EMPLOI DU TEMPS (SEM. A/B) & RAPPEL FIN DE COURS ==================== */
const SCHED_DAYS = { 1: 'Lundi', 2: 'Mardi', 3: 'Mercredi', 4: 'Jeudi', 5: 'Vendredi', 6: 'Samedi' };
let remindedSlotKeys = new Set();
let autoSwitchedSlotKeys = new Set();
let autoClassToastTimer = null;
let editingScheduleSlotId = null;
let pendingNextSlot = null;

function showAutoClassToast(clsName, startStr, endStr, customText = null) {
  const el = document.getElementById('autoClassToast');
  if (!el) return;
  el.innerHTML = customText
    ? `<span>⏭️</span><span>${customText}</span>`
    : `<span>👥</span><span>Classe basculée automatiquement : <strong>${escapeHtml(clsName)}</strong> (${startStr}–${endStr})</span>`;
  el.classList.add('open');
  if (autoClassToastTimer) clearTimeout(autoClassToastTimer);
  autoClassToastTimer = setTimeout(() => { el.classList.remove('open'); }, 5000);
}

function timeToMin(hhmm) {
  const parts = String(hhmm || '').split(':');
  if (parts.length < 2) return -1;
  return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
}

function getClassNameById(cid) {
  if (!cid) return 'Toutes classes';
  return (appState.classes[cid] && appState.classes[cid].name) ? appState.classes[cid].name : cid;
}

function getActiveScheduleWeek() {
  return appState.prefs.scheduleWeek === 'B' ? 'B' : 'A';
}

function slotMatchesWeek(slot, wk = getActiveScheduleWeek()) {
  const w = (slot && slot.week) ? slot.week : 'AB';
  return w === 'AB' || w === wk;
}

function weeksOverlap(w1, w2) {
  const a = w1 || 'AB', b = w2 || 'AB';
  return a === 'AB' || b === 'AB' || a === b;
}

function hasAnyABSpecificSlot() {
  return (appState.schedule || []).some(s => s && (s.week === 'A' || s.week === 'B'));
}

function setScheduleActiveWeek(wk) {
  appState.prefs.scheduleWeek = wk === 'B' ? 'B' : 'A';
  autoSwitchedSlotKeys.clear();
  saveAppState();
  updateScheduleWeekButtons();
  renderScheduleList();
  updateClockAndSchedule();
}

function updateScheduleWeekButtons() {
  const wk = getActiveScheduleWeek();
  const bA = document.getElementById('btnSchedWeekA');
  const bB = document.getElementById('btnSchedWeekB');
  if (bA) bA.classList.toggle('active', wk === 'A');
  if (bB) bB.classList.toggle('active', wk === 'B');
}

function openScheduleModal() {
  editingScheduleSlotId = null;
  const selCls = document.getElementById('schedAddClass');
  if (selCls) {
    selCls.innerHTML = `<option value="">Toutes classes</option>` +
      Object.entries(appState.classes).map(([id, c]) => `<option value="${id}" ${id === appState.activeClassId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
  }
  const remSel = document.getElementById('schedRemindSelect');
  if (remSel) remSel.value = String(appState.prefs.slotRemindMin !== undefined ? appState.prefs.slotRemindMin : 5);
  const clkChk = document.getElementById('schedShowClockChk');
  if (clkChk) clkChk.checked = appState.prefs.showClock !== false;
  const autoChk = document.getElementById('schedAutoSwitchChk');
  if (autoChk) autoChk.checked = appState.prefs.autoSwitchClass !== false;
  const msgEl = document.getElementById('schedStatusMsg');
  if (msgEl) msgEl.textContent = '';
  updateScheduleWeekButtons();
  resetScheduleFormUI();
  renderScheduleList();
  document.getElementById('scheduleModal').classList.add('open');
}

function closeScheduleModal() {
  editingScheduleSlotId = null;
  document.getElementById('scheduleModal').classList.remove('open');
}

function updateSchedulePref(key, val) {
  appState.prefs[key] = val;
  saveAppState();
  updateClockAndSchedule();
}

function resetScheduleFormUI() {
  const titleEl = document.getElementById('schedFormTitle');
  const subBtn = document.getElementById('schedSubmitBtn');
  const cancelBtn = document.getElementById('schedCancelEditBtn');
  const wkSel = document.getElementById('schedAddWeek');
  if (titleEl) titleEl.textContent = '+ Ajouter un créneau de cours';
  if (subBtn) subBtn.textContent = '+ Ajouter';
  if (cancelBtn) cancelBtn.style.display = 'none';
  if (wkSel && !editingScheduleSlotId) wkSel.value = 'AB';
}

function startEditScheduleSlot(slotId) {
  const slot = (appState.schedule || []).find(s => s.id === slotId);
  if (!slot) return;
  editingScheduleSlotId = slotId;
  document.getElementById('schedAddDay').value = String(slot.day);
  document.getElementById('schedAddStart').value = slot.start;
  document.getElementById('schedAddEnd').value = slot.end;
  document.getElementById('schedAddClass').value = slot.classId || '';
  const wkSel = document.getElementById('schedAddWeek');
  if (wkSel) wkSel.value = slot.week || 'AB';

  const titleEl = document.getElementById('schedFormTitle');
  const subBtn = document.getElementById('schedSubmitBtn');
  const cancelBtn = document.getElementById('schedCancelEditBtn');
  if (titleEl) titleEl.textContent = `✏️ Modifier le créneau (${SCHED_DAYS[slot.day]} ${slot.start} → ${slot.end})`;
  if (subBtn) subBtn.textContent = '✓ Enregistrer';
  if (cancelBtn) cancelBtn.style.display = 'inline-flex';
  const msgEl = document.getElementById('schedStatusMsg');
  if (msgEl) msgEl.textContent = '';
  renderScheduleList();
}

function cancelEditScheduleSlot() {
  editingScheduleSlotId = null;
  resetScheduleFormUI();
  renderScheduleList();
}

function saveScheduleSlot() {
  const day = parseInt(document.getElementById('schedAddDay').value, 10);
  const start = document.getElementById('schedAddStart').value;
  const end = document.getElementById('schedAddEnd').value;
  const classId = document.getElementById('schedAddClass').value;
  const weekSel = document.getElementById('schedAddWeek');
  const week = (weekSel && ['AB', 'A', 'B'].includes(weekSel.value)) ? weekSel.value : 'AB';
  const msgEl = document.getElementById('schedStatusMsg');
  const sMin = timeToMin(start), eMin = timeToMin(end);

  if (!start || !end || sMin < 0 || eMin <= sMin) {
    if (msgEl) { msgEl.style.color = '#b91c1c'; msgEl.textContent = "⚠️ L'heure de fin doit être strictement après l'heure de début."; }
    return;
  }
  if (!Array.isArray(appState.schedule)) appState.schedule = [];

  const conflict = appState.schedule.find(s =>
    s.id !== editingScheduleSlotId &&
    s.day === day &&
    weeksOverlap(s.week, week) &&
    sMin < timeToMin(s.end) &&
    eMin > timeToMin(s.start)
  );
  if (conflict) {
    const cWk = conflict.week === 'AB' ? 'Sem. A & B' : `Sem. ${conflict.week}`;
    if (msgEl) { msgEl.style.color = '#b91c1c'; msgEl.textContent = `⚠️ Ce créneau chevauche déjà ${SCHED_DAYS[day]} ${conflict.start} → ${conflict.end} (${cWk}).`; }
    return;
  }

  if (editingScheduleSlotId) {
    const target = appState.schedule.find(s => s.id === editingScheduleSlotId);
    if (target) {
      target.day = day; target.start = start; target.end = end; target.classId = classId; target.week = week;
    }
    editingScheduleSlotId = null;
    resetScheduleFormUI();
    if (msgEl) { msgEl.style.color = '#15803d'; msgEl.textContent = `✓ Créneau mis à jour : ${SCHED_DAYS[day]} ${start} → ${end}.`; }
  } else {
    appState.schedule.push({ id: 'slot_' + Date.now() + '_' + Math.floor(Math.random() * 1000), day, start, end, classId, week });
    if (msgEl) { msgEl.style.color = '#15803d'; msgEl.textContent = `✓ Créneau ajouté : ${SCHED_DAYS[day]} ${start} → ${end}.`; }
  }

  appState.schedule.sort((a, b) => (a.day - b.day) || (timeToMin(a.start) - timeToMin(b.start)));
  saveAppState();
  renderScheduleList();
  updateClockAndSchedule();
}
function addScheduleSlot() { saveScheduleSlot(); }

function duplicateScheduleDay(fromDay, toDayVal) {
  const toDay = parseInt(toDayVal, 10);
  if (!toDay || toDay === fromDay) return;
  const srcSlots = (appState.schedule || []).filter(s => s.day === fromDay);
  let added = 0, skipped = 0;
  srcSlots.forEach((s, idx) => {
    const sMin = timeToMin(s.start), eMin = timeToMin(s.end);
    const conflict = appState.schedule.find(t =>
      t.day === toDay &&
      weeksOverlap(t.week, s.week) &&
      sMin < timeToMin(t.end) &&
      eMin > timeToMin(t.start)
    );
    if (conflict) { skipped++; return; }
    appState.schedule.push({
      id: 'slot_' + Date.now() + '_' + idx + '_' + Math.floor(Math.random() * 1000),
      day: toDay,
      start: s.start,
      end: s.end,
      classId: s.classId,
      week: s.week || 'AB'
    });
    added++;
  });
  appState.schedule.sort((a, b) => (a.day - b.day) || (timeToMin(a.start) - timeToMin(b.start)));
  saveAppState();
  const msgEl = document.getElementById('schedStatusMsg');
  if (msgEl) {
    msgEl.style.color = added > 0 ? '#15803d' : '#b45309';
    msgEl.textContent = added > 0
      ? `✓ ${added} créneau${added > 1 ? 'x' : ''} copié${added > 1 ? 's' : ''} de ${SCHED_DAYS[fromDay]} vers ${SCHED_DAYS[toDay]}${skipped ? ` (${skipped} ignoré${skipped > 1 ? 's' : ''} car déjà occupé${skipped > 1 ? 's' : ''})` : ''}.`
      : `⚠️ Tous les créneaux de ${SCHED_DAYS[fromDay]} chevauchent déjà ${SCHED_DAYS[toDay]}.`;
  }
  renderScheduleList();
  updateClockAndSchedule();
}

function deleteScheduleSlot(slotId) {
  if (editingScheduleSlotId === slotId) cancelEditScheduleSlot();
  appState.schedule = (appState.schedule || []).filter(s => s.id !== slotId);
  saveAppState();
  renderScheduleList();
  updateClockAndSchedule();
}

function renderScheduleList() {
  const box = document.getElementById('scheduleListContainer');
  if (!box) return;
  const list = appState.schedule || [];
  if (list.length === 0) {
    box.innerHTML = `<div style="text-align:center; padding:18px; color:#64748b; font-size:0.9rem; font-weight:600; background:#f8fafc; border-radius:10px; border:1.5px dashed #cbd5e1;">
      Aucun créneau enregistré pour le moment.<br>Ajoute tes heures de cours ci-dessus (Semaine A, B ou toutes semaines) : l'application affichera le temps restant et te proposera le <strong>Ticket de sortie</strong> avant la sonnerie.
    </div>`;
    return;
  }
  const now = new Date();
  const curDay = now.getDay();
  const curMin = now.getHours() * 60 + now.getMinutes();
  const actWk = getActiveScheduleWeek();

  let html = '';
  [1, 2, 3, 4, 5, 6].forEach(d => {
    const daySlots = list.filter(s => s.day === d);
    if (daySlots.length === 0) return;
    const otherDays = [1, 2, 3, 4, 5, 6].filter(x => x !== d);
    html += `<div class="sched-day-group">
      <div class="sched-day-head">
        <span>${SCHED_DAYS[d]} (${daySlots.length} cours)</span>
        <select class="sched-dup-select" onchange="duplicateScheduleDay(${d}, this.value); this.value='';" title="Dupliquer tous les créneaux de ${SCHED_DAYS[d]} vers un autre jour">
          <option value="">📋 Copier vers…</option>
          ${otherDays.map(od => `<option value="${od}">→ ${SCHED_DAYS[od]}</option>`).join('')}
        </select>
      </div>
      ${daySlots.map(s => {
        const wk = s.week || 'AB';
        const matchesNow = slotMatchesWeek(s, actWk);
        const isNow = (d === curDay && matchesNow && curMin >= timeToMin(s.start) && curMin < timeToMin(s.end));
        const isEd = editingScheduleSlotId === s.id;
        const wkLabel = wk === 'AB' ? 'A+B' : `Sem. ${wk}`;
        return `<div class="sched-slot-row ${isNow ? 'is-now' : ''} ${isEd ? 'is-editing' : ''}" style="${!matchesNow ? 'opacity:0.55;' : ''}">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-family:monospace; font-size:0.94rem; color:#0f172a;">${s.start} → ${s.end}</span>
            <span class="badge badge-route" style="font-size:0.74rem;">${escapeHtml(getClassNameById(s.classId))}</span>
            <span class="sched-week-pill wk-${wk}">${wkLabel}</span>
            ${isNow ? '<span class="badge badge-action" style="font-size:0.72rem;">● En cours</span>' : ''}
          </div>
          <div style="display:flex; gap:5px;">
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.78rem;" onclick="startEditScheduleSlot('${s.id}')" title="Modifier ce créneau">✏️</button>
            <button type="button" class="btn btn-danger-soft" style="padding:3px 9px; font-size:0.78rem;" onclick="deleteScheduleSlot('${s.id}')" title="Supprimer ce créneau">🗑️</button>
          </div>
        </div>`;
      }).join('')}
    </div>`;
  });
  box.innerHTML = html;
}

function findNextScheduledSlot(now = new Date(), afterMin = null) {
  const curDay = now.getDay();
  const minRef = afterMin !== null ? afterMin : (now.getHours() * 60 + now.getMinutes());
  const actWk = getActiveScheduleWeek();
  const list = (appState.schedule || [])
    .filter(s => s.day === curDay && slotMatchesWeek(s, actWk) && timeToMin(s.start) >= minRef)
    .sort((a, b) => timeToMin(a.start) - timeToMin(b.start));
  return list[0] || null;
}

function showSlotReminder(remMin, endStr, clsName, nextSlot = null) {
  const banner = document.getElementById('slotReminderBanner');
  if (!banner) return;
  pendingNextSlot = nextSlot;
  document.getElementById('slotReminderTitle').textContent = `Il reste ${remMin} min avant la fin du cours (${endStr})${clsName ? ' — ' + clsName : ''} !`;
  document.getElementById('slotReminderSub').textContent = nextSlot && nextSlot.classId
    ? `Cours suivant : ${getClassNameById(nextSlot.classId)} à ${nextSlot.start}. Lance le Ticket de sortie ou prépare déjà la classe suivante.`
    : `C'est le bon moment pour lancer le Ticket de sortie ou faire le bilan Pronote.`;

  const nextBtn = document.getElementById('slotReminderNextBtn');
  if (nextBtn) {
    if (nextSlot && nextSlot.classId && appState.classes[nextSlot.classId]) {
      nextBtn.style.display = 'inline-flex';
      nextBtn.textContent = `⏭ Préparer ${getClassNameById(nextSlot.classId)} (${nextSlot.start})`;
    } else {
      nextBtn.style.display = 'none';
    }
  }

  banner.classList.add('open');
  if (appState.prefs.soundOn) {
    try { synthNote(659.25, 0, 0.16, 0.45, 'triangle', false); synthNote(880, 0.18, 0.25, 0.5, 'triangle', false); } catch (e) {}
  }
}

function prepareNextScheduledClass() {
  dismissSlotReminder();
  if (!pendingNextSlot || !pendingNextSlot.classId || !appState.classes[pendingNextSlot.classId]) return;
  const targetId = pendingNextSlot.classId;
  const slotStart = pendingNextSlot.start;
  appState.activeClassId = targetId;
  saveAppState();
  const cls = getActiveClass();
  if (cls && cls.lastSession && cls.lastSession.chapterId) {
    resumeLastClassSession();
    showAutoClassToast(cls.name, slotStart, '', `Prêt pour <strong>${escapeHtml(cls.name)}</strong> (${slotStart}) — reprise au dernier exercice !`);
  } else {
    goToHub();
    showAutoClassToast(cls.name, slotStart, '', `Classe <strong>${escapeHtml(cls.name)}</strong> sélectionnée pour le cours de ${slotStart}.`);
  }
}

function dismissSlotReminder() {
  const banner = document.getElementById('slotReminderBanner');
  if (banner) banner.classList.remove('open');
}

function testSlotReminder() {
  const min = Number(appState.prefs.slotRemindMin) || 5;
  const nextSlot = findNextScheduledSlot(new Date());
  closeScheduleModal();
  showSlotReminder(min, 'fin du cours', getActiveClass().name, nextSlot);
}

function updateClockAndSchedule() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const timeStr = `${hh}:${mm}`;
  const curDay = now.getDay();
  const curMin = now.getHours() * 60 + now.getMinutes();
  const actWk = getActiveScheduleWeek();
  const wkTag = hasAnyABSpecificSlot() ? ` • Sem.${actWk}` : '';

  const showClock = appState.prefs.showClock !== false;
  const sessBtn = document.getElementById('sessionClockBtn');
  const sessTxt = document.getElementById('sessionClockText');
  const hubTxt = document.getElementById('hubClockText');

  if (hubTxt) hubTxt.textContent = `${timeStr}${wkTag}`;
  if (sessBtn) sessBtn.style.display = showClock ? 'inline-flex' : 'none';

  // Chercher un créneau actif compatible avec la semaine A/B en cours
  const list = appState.schedule || [];
  const activeSlot = list.find(s =>
    s.day === curDay &&
    slotMatchesWeek(s, actWk) &&
    curMin >= timeToMin(s.start) &&
    curMin < timeToMin(s.end)
  );
  const remindMin = Number(appState.prefs.slotRemindMin !== undefined ? appState.prefs.slotRemindMin : 5);

  if (activeSlot) {
    const remMin = timeToMin(activeSlot.end) - curMin;
    const isSoon = remindMin > 0 && remMin <= remindMin;
    if (sessTxt) sessTxt.textContent = `${timeStr}${wkTag} • −${remMin} min`;
    if (sessBtn) sessBtn.classList.toggle('clock-pill-soon', isSoon);

    const inSession = document.getElementById('viewSession').classList.contains('active-view');
    const todayKey = `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}_${actWk}_${activeSlot.id}`;
    // Bascule automatique sur la classe du créneau (1 seule fois par créneau et par jour)
    if (appState.prefs.autoSwitchClass !== false && activeSlot.classId && appState.classes[activeSlot.classId] && !autoSwitchedSlotKeys.has(todayKey)) {
      autoSwitchedSlotKeys.add(todayKey);
      if (appState.activeClassId !== activeSlot.classId) {
        appState.activeClassId = activeSlot.classId;
        saveAppState();
        if (inSession) {
          updateSessionClassBadge();
          renderSidebar();
          renderCard();
        } else {
          renderHub();
        }
        showAutoClassToast(getClassNameById(activeSlot.classId), activeSlot.start, activeSlot.end);
      }
    }
    if (isSoon && inSession && !remindedSlotKeys.has(todayKey)) {
      remindedSlotKeys.add(todayKey);
      const clsLabel = activeSlot.classId ? getClassNameById(activeSlot.classId) : '';
      const nextSlot = findNextScheduledSlot(now, timeToMin(activeSlot.end));
      showSlotReminder(remMin, activeSlot.end, clsLabel, nextSlot);
    }
  } else {
    if (sessTxt) sessTxt.textContent = `${timeStr}${wkTag}`;
    if (sessBtn) sessBtn.classList.remove('clock-pill-soon');
  }
}

/* ==================== SÉQUENCEUR DE SÉANCE « RYTHME 55 MIN » AU TBI (v122) ==================== */
const pacerState = {
  open: false,
  running: false,
  idx: 0,
  remSec: 300,
  interval: null,
  steps: [
    { id: 'flash', label: '⚡ Flash', min: 5, action: () => { if (typeof openFlashModal === 'function') openFlashModal(); } },
    { id: 'lecon', label: '📖 Leçon', min: 10, action: () => { if (typeof openMethodModal === 'function') openMethodModal('single'); } },
    { id: 'exos',  label: '✏️ Exercices', min: 25, action: null },
    { id: 'corr',  label: '✅ Correction', min: 10, action: null },
    { id: 'exit',  label: '🎫 Ticket', min: 5, action: () => { if (typeof openExitTicketModal === 'function') openExitTicketModal(); } }
  ]
};

function fmtPacerSec(s) {
  const sec = Math.max(0, Number(s) || 0);
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function toggleSessionPacer(forceState) {
  pacerState.open = (typeof forceState === 'boolean') ? forceState : !pacerState.open;
  const bar = document.getElementById('sessionPacerBar');
  const btn = document.getElementById('btnPacerToggle');
  if (bar) bar.classList.toggle('open', pacerState.open);
  if (btn) btn.classList.toggle('active', pacerState.open);
  if (pacerState.open) renderSessionPacer();
  else stopPacerTimer();
}

function stopPacerTimer() {
  if (pacerState.interval) {
    clearInterval(pacerState.interval);
    pacerState.interval = null;
  }
  pacerState.running = false;
}

function selectPacerStep(idx, autoStart = false) {
  if (idx < 0 || idx >= pacerState.steps.length) return;
  stopPacerTimer();
  pacerState.idx = idx;
  pacerState.remSec = pacerState.steps[idx].min * 60;
  if (autoStart) startPacerTimer();
  renderSessionPacer();
}

function startPacerTimer() {
  if (pacerState.running) return;
  pacerState.running = true;
  pacerState.interval = setInterval(() => {
    pacerState.remSec--;
    if (pacerState.remSec <= 0) {
      if (typeof playBeep === 'function') playBeep(false);
      if (pacerState.idx < pacerState.steps.length - 1) {
        pacerState.idx++;
        pacerState.remSec = pacerState.steps[pacerState.idx].min * 60;
      } else {
        pacerState.remSec = 0;
        stopPacerTimer();
      }
    }
    const clk = document.getElementById('pacerClockVal');
    if (clk) {
      clk.textContent = fmtPacerSec(pacerState.remSec);
      clk.classList.toggle('warn', pacerState.remSec <= 60);
    }
    if (pacerState.remSec === pacerState.steps[pacerState.idx].min * 60 || pacerState.remSec === 0) {
      renderSessionPacer();
    }
  }, 1000);
  renderSessionPacer();
}

function togglePacerRun() {
  if (pacerState.running) { stopPacerTimer(); renderSessionPacer(); }
  else startPacerTimer();
}

function nextPacerStep() {
  if (pacerState.idx < pacerState.steps.length - 1) {
    selectPacerStep(pacerState.idx + 1, pacerState.running);
  } else {
    selectPacerStep(0, false);
  }
}

function launchCurrentPacerTool() {
  const cur = pacerState.steps[pacerState.idx];
  if (cur && typeof cur.action === 'function') cur.action();
}

function customizePacerDurations() {
  const curStr = pacerState.steps.map(s => s.min).join(',');
  const ans = prompt("Durées en minutes des 5 étapes (Flash, Leçon, Exercices, Correction, Ticket) séparées par des virgules :", curStr);
  if (!ans) return;
  const vals = ans.split(',').map(x => parseInt(x.trim(), 10));
  if (vals.length === 5 && vals.every(v => !isNaN(v) && v >= 1 && v <= 55)) {
    vals.forEach((v, i) => { pacerState.steps[i].min = v; });
    selectPacerStep(pacerState.idx, false);
  }
}

function renderSessionPacer() {
  const bar = document.getElementById('sessionPacerBar');
  if (!bar) return;
  const cur = pacerState.steps[pacerState.idx];
  const totMin = pacerState.steps.reduce((s, st) => s + st.min, 0);
  bar.innerHTML = `
    <div class="pacer-steps">
      <span style="font-size:0.75rem; font-weight:900; color:#7dd3fc; margin-right:4px;">🧭 ${totMin} min :</span>
      ${pacerState.steps.map((st, i) => {
        const cls = i < pacerState.idx ? 'done' : (i === pacerState.idx ? 'active' : '');
        return `<button type="button" class="pacer-step ${cls}" onclick="selectPacerStep(${i})">${i < pacerState.idx ? '✓ ' : ''}${st.label} (${st.min}')</button>`;
      }).join('<span style="color:#64748b;">›</span>')}
    </div>
    <div class="pacer-controls">
      <span class="pacer-clock ${pacerState.remSec <= 60 ? 'warn' : ''}" id="pacerClockVal">${fmtPacerSec(pacerState.remSec)}</span>
      <button type="button" class="btn ${pacerState.running ? 'btn-danger' : 'btn-success'}" style="padding:4px 10px; font-size:0.77rem;" onclick="togglePacerRun()">${pacerState.running ? '⏸ Pause' : '▶ Go'}</button>
      <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.77rem;" onclick="nextPacerStep()" title="Passer à l'étape suivante">⏭ Suiv.</button>
      ${cur && cur.action ? `<button type="button" class="btn btn-primary" style="padding:4px 10px; font-size:0.77rem;" onclick="launchCurrentPacerTool()">🚀 Ouvrir ${cur.label}</button>` : ''}
      <button type="button" class="btn btn-ghost" style="padding:4px 8px; font-size:0.77rem; color:#e2e8f0;" onclick="customizePacerDurations()" title="Modifier les durées">⚙️</button>
      <button type="button" class="btn btn-ghost" style="padding:4px 8px; font-size:0.77rem; color:#94a3b8;" onclick="toggleSessionPacer(false)" title="Masquer le séquenceur">✕</button>
    </div>`;
}


/* ==================== 🎡 ROUE DES ÉLÈVES À CONFETTIS (TBI — v226) ==================== */
const wheelSt = {
  angle: 0,           // radians
  spinning: false,
  labelMode: 'names', // 'names' | 'numbers'
  lastWinner: null,
  lastTickSlice: -1,
  confettiRaf: null,
  confettiParts: [],
  fullscreen: false
};

function _getWheelPool() {
  const cls = getActiveClass();
  const present = (cls.students || []).filter(s => !(cls.absent || []).includes(s));
  const useNoRep = !!appState.prefs.withoutReplacement;
  const remaining = useNoRep ? present.filter(s => !(cls.passed || []).includes(s)) : [...present];
  return { cls, present, pool: remaining.length ? remaining : present, exhausted: useNoRep && present.length > 0 && remaining.length === 0 };
}

function _wheelDisplayText(name, presentList) {
  if (wheelSt.labelMode === 'numbers') {
    const idx = presentList.indexOf(name);
    return idx >= 0 ? String(idx + 1) : '?';
  }
  const clean = String(name || '').trim();
  const parts = clean.split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : clean;
}

function drawStudentWheelCanvas() {
  const canvas = document.getElementById('studentWheelCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;
  const R = Math.min(W, H) / 2 - 14;

  ctx.clearRect(0, 0, W, H);
  const { present, pool } = _getWheelPool();
  const n = pool.length;

  // Anneau doré extérieur
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 8, 0, Math.PI * 2);
  ctx.fillStyle = '#f59e0b';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fef08a';
  ctx.stroke();
  ctx.restore();

  if (n === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();
    return;
  }

  const slice = (Math.PI * 2) / n;
  for (let i = 0; i < n; i++) {
    const startA = wheelSt.angle + i * slice - Math.PI / 2;
    const endA = startA + slice;
    const hue = Math.round((i * 360) / n);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, startA, endA);
    ctx.closePath();
    ctx.fillStyle = `hsl(${hue}, 82%, 48%)`;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // Libellé du secteur
    const midA = startA + slice / 2;
    const lbl = _wheelDisplayText(pool[i], present);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(midA);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 3;
    const fSize = n > 24 ? 12 : (n > 16 ? 14 : (wheelSt.labelMode === 'numbers' ? 20 : 16));
    ctx.font = `900 ${fSize}px 'Segoe UI', system-ui, sans-serif`;
    ctx.fillText(lbl.slice(0, 14), R - 14, 0);
    ctx.restore();
  }

  // Petits clous dorés sur le pourtour
  for (let i = 0; i < n; i++) {
    const a = wheelSt.angle + i * slice - Math.PI / 2;
    const px = cx + (R + 3) * Math.cos(a);
    const py = cy + (R + 3) * Math.sin(a);
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

function renderStudentWheelUI() {
  const { cls, present } = _getWheelPool();
  const lbl = document.getElementById('wheelClassLabel');
  const cnt = document.getElementById('wheelCounterBadge');
  const chk = document.getElementById('chkWheelNoRep');
  const modeBtn = document.getElementById('btnWheelModeToggle');
  const histEl = document.getElementById('wheelHistoryChips');
  const fsBtn = document.getElementById('btnWheelFullscreen');

  const passedPres = (cls.passed || []).filter(s => present.includes(s));
  if (lbl) lbl.textContent = `Classe active : ${cls.name}`;
  if (cnt) cnt.textContent = `${passedPres.length} / ${present.length} passés`;
  if (chk) chk.checked = !!appState.prefs.withoutReplacement;
  if (modeBtn) modeBtn.textContent = wheelSt.labelMode === 'numbers' ? '🔢 Numéros (1→N)' : '👤 Prénoms';
  if (fsBtn) fsBtn.textContent = wheelSt.fullscreen ? '🗗 Réduire' : '📺 Plein écran TBI';

  if (histEl) {
    if (!passedPres.length) {
      histEl.innerHTML = '<span style="color:#94a3b8; font-weight:700;">Aucun tirage pour l’instant</span>';
    } else {
      histEl.innerHTML = passedPres.map(s => `<span class="wheel-hist-chip">${escapeHtml(_wheelDisplayText(s, present))}</span>`).join('');
    }
  }
  drawStudentWheelCanvas();
}

function toggleWheelLabelMode() {
  wheelSt.labelMode = wheelSt.labelMode === 'names' ? 'numbers' : 'names';
  if (wheelSt.lastWinner) {
    const { present } = _getWheelPool();
    const med = document.getElementById('wheelCenterLabel');
    if (med) med.textContent = _wheelDisplayText(wheelSt.lastWinner, present);
  }
  renderStudentWheelUI();
}

function toggleWheelNoRep(val) {
  appState.prefs.withoutReplacement = !!val;
  const chk1 = document.getElementById('chkWithoutReplacement');
  if (chk1) chk1.checked = !!val;
  saveAppState();
  renderStudentWheelUI();
}

function toggleWheelFullscreen() {
  wheelSt.fullscreen = !wheelSt.fullscreen;
  const m = document.getElementById('pickerModal');
  if (m) m.classList.toggle('wheel-fs-mode', wheelSt.fullscreen);
  renderStudentWheelUI();
}

function resetWheelTour() {
  if (wheelSt.spinning) return;
  getActiveClass().passed = [];
  wheelSt.lastWinner = null;
  saveAppState();
  stopWheelConfetti();
  const med = document.getElementById('wheelCenterLabel');
  if (med) { med.textContent = '🎡'; med.style.fontSize = ''; }
  const absBtn = document.getElementById('btnWheelAbsent');
  if (absBtn) absBtn.style.display = 'none';
  const spinBtn = document.getElementById('btnSpinWheel');
  if (spinBtn) spinBtn.textContent = '🎡 Lancer la roue';
  renderPickerUI();
  renderStudentWheelUI();
}

function stopWheelConfetti() {
  if (wheelSt.confettiRaf) {
    cancelAnimationFrame(wheelSt.confettiRaf);
    wheelSt.confettiRaf = null;
  }
  wheelSt.confettiParts = [];
  const c = document.getElementById('studentWheelConfettiCanvas');
  if (c) {
    const ctx = c.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, c.width, c.height);
  }
}

function launchWheelConfetti() {
  stopWheelConfetti();
  const c = document.getElementById('studentWheelConfettiCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const W = c.width, H = c.height;
  const colors = ['#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#a855f7', '#ec4899', '#eab308', '#06b6d4'];
  wheelSt.confettiParts = Array.from({ length: 120 }, () => {
    const ang = Math.random() * Math.PI * 2;
    const spd = 2.8 + Math.random() * 6.5;
    return {
      x: W / 2 + (Math.random() - 0.5) * 40,
      y: H / 2 + (Math.random() - 0.5) * 40,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 3.2,
      sz: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      col: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    };
  });

  function animConf() {
    ctx.clearRect(0, 0, W, H);
    let alive = 0;
    wheelSt.confettiParts.forEach(p => {
      if (p.life <= 0) return;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= 0.011;
      if (p.life > 0) {
        alive++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.sz / 2, -p.sz / 3, p.sz, p.sz * 0.65);
        ctx.restore();
      }
    });
    if (alive > 0) wheelSt.confettiRaf = requestAnimationFrame(animConf);
    else stopWheelConfetti();
  }
  wheelSt.confettiRaf = requestAnimationFrame(animConf);
}

function spinStudentWheel() {
  if (wheelSt.spinning) return;
  let stateInfo = _getWheelPool();
  if (stateInfo.present.length === 0) {
    const med = document.getElementById('wheelCenterLabel');
    if (med) med.textContent = 'Vide';
    return;
  }
  if (stateInfo.exhausted) {
    stateInfo.cls.passed = [];
    saveAppState();
    stateInfo = _getWheelPool();
  }

  const { cls, present, pool } = stateInfo;
  const n = pool.length;
  const chosenIdx = Math.floor(Math.random() * n);
  const chosenName = pool[chosenIdx];

  stopWheelConfetti();
  wheelSt.spinning = true;
  wheelSt.lastWinner = null;
  wheelSt.lastTickSlice = -1;

  const spinBtn = document.getElementById('btnSpinWheel');
  const absBtn = document.getElementById('btnWheelAbsent');
  const med = document.getElementById('wheelCenterLabel');
  if (spinBtn) spinBtn.disabled = true;
  if (absBtn) absBtn.style.display = 'none';

  // Angle cible pour que le milieu du secteur chosenIdx arrive exactement sous la flèche (12h = -PI/2)
  const slice = (Math.PI * 2) / n;
  const jitter = (Math.random() - 0.5) * slice * 0.55;
  const targetMod = (Math.PI * 2 - ((chosenIdx + 0.5) * slice + jitter) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  const curMod = ((wheelSt.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const deltaMod = (targetMod - curMod + Math.PI * 2) % (Math.PI * 2);
  const extraTurns = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
  const startAngle = wheelSt.angle;
  const totalDelta = extraTurns + deltaMod;
  const duration = 3600;
  const t0 = performance.now();

  function frame(now) {
    const elapsed = now - t0;
    const u = Math.min(1, elapsed / duration);
    // Ease-out quartic pour un suspense naturel en fin de course
    const eased = 1 - Math.pow(1 - u, 4);
    wheelSt.angle = startAngle + totalDelta * eased;
    drawStudentWheelCanvas();

    // Quel secteur est sous la flèche (12h) ?
    const normA = ((Math.PI * 2 - (wheelSt.angle % (Math.PI * 2))) + Math.PI * 2) % (Math.PI * 2);
    const curSlice = Math.floor(normA / slice) % n;
    if (curSlice !== wheelSt.lastTickSlice) {
      wheelSt.lastTickSlice = curSlice;
      if (med) {
        const txt = _wheelDisplayText(pool[curSlice], present);
        med.textContent = txt;
        med.style.fontSize = txt.length > 8 ? '1.35rem' : (txt.length > 4 ? '1.85rem' : '2.8rem');
      }
      if (u < 0.98) playPickerTone(520 + (curSlice % 6) * 45, 0.035, 0.35);
    }

    if (u < 1) {
      requestAnimationFrame(frame);
    } else {
      wheelSt.spinning = false;
      wheelSt.lastWinner = chosenName;
      if (appState.prefs.withoutReplacement && !cls.passed.includes(chosenName)) {
        cls.passed.push(chosenName);
      }
      saveAppState();
      if (med) {
        const winTxt = _wheelDisplayText(chosenName, present);
        med.textContent = winTxt;
        med.style.fontSize = winTxt.length > 8 ? '1.5rem' : (winTxt.length > 4 ? '2.05rem' : '3.2rem');
      }
      if (spinBtn) {
        spinBtn.disabled = false;
        spinBtn.textContent = '🎡 Tirage suivant';
      }
      if (absBtn) absBtn.style.display = 'inline-flex';
      renderPickerUI();
      renderStudentWheelUI();
      playPickerWinner();
      launchWheelConfetti();
    }
  }
  requestAnimationFrame(frame);
}

function markWheelWinnerAbsent() {
  if (!wheelSt.lastWinner || wheelSt.spinning) return;
  const cls = getActiveClass();
  if (!cls.absent.includes(wheelSt.lastWinner)) cls.absent.push(wheelSt.lastWinner);
  cls.passed = cls.passed.filter(s => s !== wheelSt.lastWinner);
  wheelSt.lastWinner = null;
  saveAppState();
  renderPickerUI();
  renderStudentWheelUI();
  spinStudentWheel();
}

if (typeof window.registerCmdTool === 'function') {
  window.registerCmdTool({
    id: 'tool_wheel_tbi',
    cat: '🎲 Classe',
    icon: '🎡',
    label: 'Roue des élèves au TBI (Confettis & Prénoms/Numéros)',
    kw: 'roue eleves roulette tirage au sort confettis hasard classe tbi',
    run: () => openPickerModal('wheel')
  });
}
