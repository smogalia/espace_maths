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
  const hmWrap = document.getElementById('hubMoreWrap');
  if (hmWrap && !hmWrap.contains(e.target)) closeHubMoreMenu();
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
function updateBoardBgButtons() {
  const activeBg = getActiveBoardPage().bgMode;
  ['transparent', 'white', 'grid', 'axes'].forEach(m => {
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
  if (mode === 'grid' || mode === 'axes') {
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
    if (s.points.length < 2) return;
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


/* ==================== CALCULATRICE COLLÈGE PLUS SOLAIRE (100 % HORS-LIGNE — v100) ==================== */
let calcInput = '';
let calcCursor = 0;
let calc2ndMode = false;
let calcSciMode = false;
let calcPreferDecimal = false;
let calcJustEvaluated = false;
let calcVarX = null; // null ou { kind, n, d, val }
let calcSavedOp = ''; // ex: '×1,2' ou '+5' pour touche op / déf op
let calcLastAns = { kind: 'frac', n: 0n, d: 1n, val: 0 };
let calcLastResult = null;
let calcHist = [];
let calcHistIdx = -1;
let calcKeyTrail = [];

function toggleCalc(forceState) {
  const widget = document.getElementById('calcWidget');
  if (!widget) return;
  const open = typeof forceState === 'boolean' ? forceState : !widget.classList.contains('open');
  widget.classList.toggle('open', open);
  const b1 = document.getElementById('btnCalc');
  const b2 = document.getElementById('btnHubCalc');
  if (b1) b1.classList.toggle('active-tool', open);
  if (b2) b2.classList.toggle('active-tool', open);
  if (open) calcUpdateScreenDisplay();
}

const CALC_SCALE_KEY = 'paul_hermann_calc_scale_v1';
let calcScale = 0.8;

function applyCalcScale(newScale, persist = true) {
  const widget = document.getElementById('calcWidget');
  const lbl = document.getElementById('calcScaleLabel');
  calcScale = Math.max(0.6, Math.min(1.35, Math.round(Number(newScale || 0.8) * 100) / 100));
  if (widget) {
    widget.style.setProperty('--cs', String(calcScale));
    if (widget.style.left && widget.style.left !== 'auto') {
      const rect = widget.getBoundingClientRect();
      const maxLeft = Math.max(0, window.innerWidth - rect.width);
      const maxTop = Math.max(0, window.innerHeight - rect.height);
      if (rect.left > maxLeft) widget.style.left = maxLeft + 'px';
      if (rect.top > maxTop) widget.style.top = maxTop + 'px';
    }
  }
  if (lbl) lbl.textContent = `${Math.round(calcScale * 100)}%`;
  if (persist) {
    try { localStorage.setItem(CALC_SCALE_KEY, String(calcScale)); } catch (e) {}
  }
}

function adjustCalcScale(delta) {
  applyCalcScale(calcScale + delta, true);
}

function cycleCalcScalePreset() {
  if (calcScale < 0.72) applyCalcScale(0.8, true);
  else if (calcScale < 0.98) applyCalcScale(1.05, true);
  else applyCalcScale(0.65, true);
}

function loadSavedCalcScale() {
  try {
    const raw = localStorage.getItem(CALC_SCALE_KEY);
    if (raw) {
      const parsed = parseFloat(raw);
      if (Number.isFinite(parsed) && parsed >= 0.6 && parsed <= 1.35) {
        applyCalcScale(parsed, false);
        return;
      }
    }
  } catch (e) {}
  const autoScale = window.innerHeight < 760 ? 0.7 : 0.8;
  applyCalcScale(autoScale, false);
}

function toggleCalcKeyTrail() {
  const tr = document.getElementById('tiKeyTrail');
  if (!tr) return;
  tr.classList.toggle('hidden-trail');
}

function pushCalcKeyTrail(label, kind = 'teal') {
  calcKeyTrail.push({ label, kind });
  if (calcKeyTrail.length > 9) calcKeyTrail = calcKeyTrail.slice(-9);
  const tr = document.getElementById('tiKeyTrail');
  if (!tr) return;
  tr.innerHTML = calcKeyTrail.map((k, idx) =>
    `${idx > 0 ? '<span class="ti-kt-arrow">›</span>' : ''}<span class="ti-kt-chip kt-${k.kind}">${escapeHtml(k.label)}</span>`
  ).join('');
  tr.scrollLeft = tr.scrollWidth;
}

function setCalc2nd(active) {
  calc2ndMode = !!active;
  const sh = document.getElementById('tiShell');
  if (sh) sh.classList.toggle('is-2nd', calc2ndMode);
}

function calcToggle2nd() {
  setCalc2nd(!calc2ndMode);
  if (calc2ndMode) pushCalcKeyTrail('2nde', '2nd');
}

function calcFormatSciFr(num) {
  if (!Number.isFinite(num)) return 'Erreur';
  if (Math.abs(num) < 1e-12) return '0';
  const expStr = num.toExponential(6).replace(/\.?0+e/, 'e');
  const [m, e] = expStr.split('e');
  const expInt = parseInt(e, 10);
  const mClean = m.replace('-', '−').replace('.', ',');
  return `${mClean} × 10${calcToSuperscript(expInt)}`;
}

function calcFormatNumberFr(num) {
  if (!Number.isFinite(num)) return 'Erreur';
  if (Math.abs(num) < 1e-12) return '0';
  if (calcSciMode || Math.abs(num) >= 1e10 || (Math.abs(num) > 0 && Math.abs(num) < 1e-5)) {
    return calcFormatSciFr(num);
  }
  const rounded = Math.round(num * 1e10) / 1e10;
  const parts = String(rounded).split('.');
  parts[0] = parts[0].replace('-', '−').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return parts.join(',');
}

function calcFormatBigInt(bi) {
  const neg = bi < 0n;
  const s = (neg ? -bi : bi).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + s;
}

function calcBigGcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) { const t = b; b = a % b; a = t; }
  return a === 0n ? 1n : a;
}

function calcMakeFrac(n, d = 1n) {
  if (d === 0n) throw new Error('Division par zéro');
  if (d < 0n) { n = -n; d = -d; }
  if (n === 0n) return { kind: 'frac', n: 0n, d: 1n, val: 0 };
  const g = calcBigGcd(n, d);
  n /= g; d /= g;
  if (n.toString().length > 36 || d.toString().length > 36) {
    const v = Number(n) / Number(d);
    if (!Number.isFinite(v)) throw new Error('Débordement');
    return { kind: 'num', val: v };
  }
  return { kind: 'frac', n, d, val: Number(n) / Number(d) };
}

function calcNumObj(v) {
  if (!Number.isFinite(v)) throw new Error('Math');
  return { kind: 'num', val: v };
}

function calcFracFromDecimalStr(str) {
  const clean = str.replace(',', '.');
  if (!clean.includes('.')) return calcMakeFrac(BigInt(clean), 1n);
  const [ip, fp] = clean.split('.');
  const decLen = fp.length;
  if (decLen > 12) return calcNumObj(parseFloat(clean));
  const scale = 10n ** BigInt(decLen);
  const num = BigInt((ip || '0') + fp);
  return calcMakeFrac(num, scale);
}

function calcBigIntSqrtExact(n) {
  if (n < 0n) return null;
  if (n < 2n) return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while ((x + 1n) * (x + 1n) <= n) x++;
  while (x * x > n) x--;
  return (x * x === n) ? x : null;
}

function calcSimplifySurd(nInt) {
  if (!Number.isInteger(nInt) || nInt < 2 || nInt > 100000) return null;
  let out = 1, rem = nInt;
  for (let p = 2; p * p <= rem; p++) {
    while (rem % (p * p) === 0) {
      out *= p;
      rem /= (p * p);
    }
  }
  if (rem === 1) return { k: out, m: 1 };
  return { k: out, m: rem };
}

function calcToSuperscript(num) {
  const map = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻','−':'⁻' };
  return String(num).split('').map(c => map[c] || c).join('');
}

/* ---------- TOKENIZER & PARSER RÉCURSIF DESCENDANT ---------- */
function calcTokenize(raw) {
  const s = String(raw || '').replace(/\s+/g, '');
  const tokens = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/[0-9,.]/.test(ch)) {
      let j = i;
      while (j < s.length && /[0-9,.]/.test(s[j])) j++;
      const numStr = s.slice(i, j);
      if ((numStr.match(/[,.]/g) || []).length > 1) throw new Error('Syntaxe');
      tokens.push({ type: 'num', val: numStr });
      i = j;
      continue;
    }
    if (s.startsWith('arccos', i)) { tokens.push({ type: 'fn', val: 'arccos' }); i += 6; continue; }
    if (s.startsWith('arcsin', i)) { tokens.push({ type: 'fn', val: 'arcsin' }); i += 6; continue; }
    if (s.startsWith('arctan', i)) { tokens.push({ type: 'fn', val: 'arctan' }); i += 6; continue; }
    if (s.startsWith('cos', i))    { tokens.push({ type: 'fn', val: 'cos' });    i += 3; continue; }
    if (s.startsWith('sin', i))    { tokens.push({ type: 'fn', val: 'sin' });    i += 3; continue; }
    if (s.startsWith('tan', i))    { tokens.push({ type: 'fn', val: 'tan' });    i += 3; continue; }
    if (s.startsWith('rép', i) || s.startsWith('Ans', i)) { tokens.push({ type: 'ans' }); i += 3; continue; }
    if (s.startsWith('ˣ√', i))     { tokens.push({ type: 'op', val: 'nroot' });  i += 2; continue; }
    if (ch === '√')                { tokens.push({ type: 'fn', val: 'sqrt' });   i += 1; continue; }
    if (ch === 'π')                { tokens.push({ type: 'pi' });                i += 1; continue; }
    if (ch === 'x')                { tokens.push({ type: 'varx' });              i += 1; continue; }
    if (ch === '²')                { tokens.push({ type: 'sq' });                i += 1; continue; }
    if (ch === '%')                { tokens.push({ type: 'pct' });               i += 1; continue; }
    if (ch === '⁄')                { tokens.push({ type: 'op', val: '⁄' });      i += 1; continue; }
    if (ch === '+' || ch === '-' || ch === '−') {
      tokens.push({ type: 'op', val: ch === '+' ? '+' : '-' }); i += 1; continue;
    }
    if (ch === '*' || ch === '×') { tokens.push({ type: 'op', val: '*' }); i += 1; continue; }
    if (ch === '/' || ch === '÷') { tokens.push({ type: 'op', val: '/' }); i += 1; continue; }
    if (ch === '^')               { tokens.push({ type: 'op', val: '^' }); i += 1; continue; }
    if (ch === '(' || ch === ')') { tokens.push({ type: ch });             i += 1; continue; }
    throw new Error('Syntaxe');
  }
  let depth = 0;
  tokens.forEach(t => { if (t.type === '(') depth++; else if (t.type === ')') depth--; });
  while (depth > 0) { tokens.push({ type: ')' }); depth--; }
  return tokens;
}

function calcAdd(a, b) {
  if (a.kind === 'frac' && b.kind === 'frac') return calcMakeFrac(a.n * b.d + b.n * a.d, a.d * b.d);
  return calcNumObj(a.val + b.val);
}
function calcSub(a, b) {
  if (a.kind === 'frac' && b.kind === 'frac') return calcMakeFrac(a.n * b.d - b.n * a.d, a.d * b.d);
  return calcNumObj(a.val - b.val);
}
function calcMul(a, b) {
  if (a.kind === 'frac' && b.kind === 'frac') return calcMakeFrac(a.n * b.n, a.d * b.d);
  return calcNumObj(a.val * b.val);
}
function calcDiv(a, b) {
  if ((b.kind === 'frac' && b.n === 0n) || Math.abs(b.val) === 0) throw new Error('Division par zéro');
  if (a.kind === 'frac' && b.kind === 'frac') return calcMakeFrac(a.n * b.d, a.d * b.n);
  return calcNumObj(a.val / b.val);
}
function calcNeg(a) {
  if (a.kind === 'frac') return calcMakeFrac(-a.n, a.d);
  return calcNumObj(-a.val);
}
function calcPow(a, b) {
  if (a.kind === 'frac' && b.kind === 'frac' && b.d === 1n && b.n >= -30n && b.n <= 30n) {
    const exp = b.n;
    if (exp === 0n) return calcMakeFrac(1n, 1n);
    if (exp > 0n) return calcMakeFrac(a.n ** exp, a.d ** exp);
    if (a.n === 0n) throw new Error('Division par zéro');
    const pos = -exp;
    return calcMakeFrac(a.d ** pos, a.n ** pos);
  }
  const v = Math.pow(a.val, b.val);
  if (!Number.isFinite(v)) throw new Error('Math');
  return calcNumObj(v);
}

function calcApplyFunc(fnName, arg) {
  const v = arg.val;
  if (fnName === 'sqrt') {
    if (v < -1e-12) throw new Error('Racine négative');
    if (arg.kind === 'frac' && arg.n >= 0n) {
      const sn = calcBigIntSqrtExact(arg.n);
      const sd = calcBigIntSqrtExact(arg.d);
      if (sn !== null && sd !== null) return calcMakeFrac(sn, sd);
      if (arg.d === 1n && arg.n <= 100000n) {
        const surd = calcSimplifySurd(Number(arg.n));
        if (surd && surd.m > 1) return { kind: 'surd', k: surd.k, m: surd.m, val: Math.sqrt(Math.max(0, v)) };
      }
    }
    return calcNumObj(Math.sqrt(Math.max(0, v)));
  }
  const DEG = Math.PI / 180;
  if (fnName === 'cos') {
    const r = Math.cos(v * DEG);
    if (Math.abs(r) < 1e-12) return calcMakeFrac(0n, 1n);
    if (Math.abs(r - 0.5) < 1e-12) return calcMakeFrac(1n, 2n);
    if (Math.abs(r + 0.5) < 1e-12) return calcMakeFrac(-1n, 2n);
    if (Math.abs(r - 1) < 1e-12) return calcMakeFrac(1n, 1n);
    if (Math.abs(r + 1) < 1e-12) return calcMakeFrac(-1n, 1n);
    return calcNumObj(r);
  }
  if (fnName === 'sin') {
    const r = Math.sin(v * DEG);
    if (Math.abs(r) < 1e-12) return calcMakeFrac(0n, 1n);
    if (Math.abs(r - 0.5) < 1e-12) return calcMakeFrac(1n, 2n);
    if (Math.abs(r + 0.5) < 1e-12) return calcMakeFrac(-1n, 2n);
    if (Math.abs(r - 1) < 1e-12) return calcMakeFrac(1n, 1n);
    if (Math.abs(r + 1) < 1e-12) return calcMakeFrac(-1n, 1n);
    return calcNumObj(r);
  }
  if (fnName === 'tan') {
    const mod = ((v % 180) + 180) % 180;
    if (Math.abs(mod - 90) < 1e-9) throw new Error('Non défini');
    const r = Math.tan(v * DEG);
    if (Math.abs(r) < 1e-12) return calcMakeFrac(0n, 1n);
    if (Math.abs(r - 1) < 1e-12) return calcMakeFrac(1n, 1n);
    if (Math.abs(r + 1) < 1e-12) return calcMakeFrac(-1n, 1n);
    return calcNumObj(r);
  }
  if (fnName === 'arccos') {
    if (v < -1 - 1e-12 || v > 1 + 1e-12) throw new Error('Domaine [-1;1]');
    const deg = Math.acos(Math.max(-1, Math.min(1, v))) / DEG;
    const rounded = Math.round(deg * 1e9) / 1e9;
    return Number.isInteger(rounded) ? calcMakeFrac(BigInt(rounded), 1n) : calcNumObj(rounded);
  }
  if (fnName === 'arcsin') {
    if (v < -1 - 1e-12 || v > 1 + 1e-12) throw new Error('Domaine [-1;1]');
    const deg = Math.asin(Math.max(-1, Math.min(1, v))) / DEG;
    const rounded = Math.round(deg * 1e9) / 1e9;
    return Number.isInteger(rounded) ? calcMakeFrac(BigInt(rounded), 1n) : calcNumObj(rounded);
  }
  if (fnName === 'arctan') {
    const deg = Math.atan(v) / DEG;
    const rounded = Math.round(deg * 1e9) / 1e9;
    return Number.isInteger(rounded) ? calcMakeFrac(BigInt(rounded), 1n) : calcNumObj(rounded);
  }
  throw new Error('Fonction');
}

function calcEvaluateAst(rawExpr, overrideX = null) {
  const tokens = calcTokenize(rawExpr);
  if (!tokens.length) throw new Error('Vide');
  let pos = 0;
  const peek = () => tokens[pos] || null;
  const next = () => tokens[pos++];

  function startsImplicitMul(tok) {
    return tok && (tok.type === '(' || tok.type === 'pi' || tok.type === 'ans' || tok.type === 'fn' || tok.type === 'varx');
  }

  function parseAddSub() {
    let left = parseMulDiv();
    while (peek() && peek().type === 'op' && (peek().val === '+' || peek().val === '-')) {
      const op = next().val;
      const right = parseMulDiv();
      left = op === '+' ? calcAdd(left, right) : calcSub(left, right);
    }
    return left;
  }

  function parseMulDiv() {
    let left = parseUnary();
    while (peek()) {
      const t = peek();
      if (t.type === 'op' && (t.val === '*' || t.val === '/')) {
        const op = next().val;
        const right = parseUnary();
        left = op === '*' ? calcMul(left, right) : calcDiv(left, right);
      } else if (startsImplicitMul(t)) {
        const right = parseUnary();
        left = calcMul(left, right);
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary() {
    const t = peek();
    if (t && t.type === 'op' && (t.val === '+' || t.val === '-')) {
      const op = next().val;
      const val = parseUnary();
      return op === '-' ? calcNeg(val) : val;
    }
    return parseFraction();
  }

  function parseFraction() {
    let left = parsePower();
    while (peek() && peek().type === 'op' && (peek().val === '⁄' || peek().val === 'nroot')) {
      const op = next().val;
      const right = parsePower();
      if (op === '⁄') {
        left = calcDiv(left, right);
      } else {
        // n ˣ√ x = x^(1/n)
        const nVal = left.val;
        if (Math.abs(nVal) < 1e-12) throw new Error('Indice ≠ 0');
        const rVal = right.val;
        if (rVal < 0 && Math.abs(nVal % 2) === 1) {
          left = calcNumObj(-Math.pow(-rVal, 1 / nVal));
        } else {
          const out = Math.pow(rVal, 1 / nVal);
          if (!Number.isFinite(out)) throw new Error('Math');
          const rnd = Math.round(out * 1e9) / 1e9;
          left = Number.isInteger(rnd) ? calcMakeFrac(BigInt(rnd), 1n) : calcNumObj(out);
        }
      }
    }
    return left;
  }

  function parsePower() {
    let base = parsePrimary();
    while (peek() && (peek().type === 'sq' || peek().type === 'pct')) {
      const t = next();
      if (t.type === 'sq') base = calcPow(base, calcMakeFrac(2n, 1n));
      else base = calcDiv(base, calcMakeFrac(100n, 1n));
    }
    if (peek() && peek().type === 'op' && peek().val === '^') {
      next();
      const exp = parseUnary();
      base = calcPow(base, exp);
    }
    return base;
  }

  function parsePrimary() {
    const t = peek();
    if (!t) throw new Error('Syntaxe');
    if (t.type === 'num')  { next(); return calcFracFromDecimalStr(t.val); }
    if (t.type === 'pi')   { next(); return calcNumObj(Math.PI); }
    if (t.type === 'ans')  { next(); return calcLastAns; }
    if (t.type === 'varx') {
      next();
      if (overrideX !== null) return overrideX;
      if (calcVarX !== null) return calcVarX;
      throw new Error('Stocke x avec sto►');
    }
    if (t.type === 'fn') {
      const fnName = next().val;
      let arg;
      if (peek() && peek().type === '(') {
        next();
        arg = parseAddSub();
        if (!peek() || peek().type !== ')') throw new Error('Parenthèse');
        next();
      } else {
        arg = parseUnary();
      }
      return calcApplyFunc(fnName, arg);
    }
    if (t.type === '(') {
      next();
      const val = parseAddSub();
      if (!peek() || peek().type !== ')') throw new Error('Parenthèse');
      next();
      return val;
    }
    throw new Error('Syntaxe');
  }

  const res = parseAddSub();
  if (pos < tokens.length) throw new Error('Syntaxe');
  return res;
}

function calcDetectPiMultiple(val, exprStr) {
  if (!exprStr.includes('π') || !Number.isFinite(val) || Math.abs(val) < 1e-12) return null;
  const ratio = val / Math.PI;
  for (let d = 1; d <= 24; d++) {
    const n = Math.round(ratio * d);
    if (n !== 0 && Math.abs(ratio - n / d) < 1e-10) {
      const g = Number(calcBigGcd(BigInt(Math.abs(n)), BigInt(d)));
      const sn = n / g, sd = d / g;
      const sign = sn < 0 ? '−' : '';
      const absN = Math.abs(sn);
      const numStr = absN === 1 ? 'π' : `${absN}π`;
      if (sd === 1) return { html: `${sign}${numStr}`, plain: `${sign}${numStr}` };
      return {
        html: `${sign}<span class="cfrac"><span class="cn">${numStr}</span><span class="cd">${sd}</span></span>`,
        plain: `${sign}${numStr}/${sd}`
      };
    }
  }
  return null;
}

function calcBuildDisplayFromResult(resObj, exprStr) {
  const decText = calcFormatNumberFr(resObj.val);
  let exactHtml = decText;
  let exactPlain = decText;
  let hasDistinctExact = false;
  let subnote = '';

  if (resObj.kind === 'frac') {
    if (resObj.d === 1n) {
      exactHtml = calcFormatBigInt(resObj.n);
      exactPlain = exactHtml;
    } else {
      const neg = resObj.n < 0n;
      const absN = neg ? -resObj.n : resObj.n;
      exactHtml = `${neg ? '−' : ''}<span class="cfrac"><span class="cn">${calcFormatBigInt(absN)}</span><span class="cd">${calcFormatBigInt(resObj.d)}</span></span>`;
      exactPlain = `${neg ? '−' : ''}${absN.toString()}/${resObj.d.toString()}`;
      hasDistinctExact = true;
      subnote = `≈ ${decText}  (touche ◄►)`;
    }
  } else if (resObj.kind === 'surd') {
    exactHtml = `${resObj.k > 1 ? resObj.k : ''}√${resObj.m}`;
    exactPlain = exactHtml;
    hasDistinctExact = true;
    subnote = `≈ ${decText}  (touche ◄►)`;
  } else {
    const piMult = calcDetectPiMultiple(resObj.val, exprStr);
    if (piMult) {
      exactHtml = piMult.html;
      exactPlain = piMult.plain;
      hasDistinctExact = true;
      subnote = `≈ ${decText}  (touche ◄►)`;
    }
  }

  return {
    exactHtml,
    decText,
    exactPlain,
    hasDistinctExact,
    subnote,
    rawAns: resObj.kind === 'frac' ? resObj : calcNumObj(resObj.val)
  };
}

function calcUpdateScreenDisplay() {
  const exprEl = document.getElementById('calcExpr');
  const resEl = document.getElementById('calcRes');
  const subEl = document.getElementById('calcSubnote');
  const modeEl = document.getElementById('calcModeBadge');
  const sciEl = document.getElementById('tiSciIndicator');
  const ansEl = document.getElementById('calcAnsBadge');

  calcCursor = Math.max(0, Math.min(calcInput.length, calcCursor));
  if (exprEl) {
    const left = escapeHtml(calcInput.slice(0, calcCursor));
    const right = escapeHtml(calcInput.slice(calcCursor));
    exprEl.innerHTML = `${left}<span class="ti-cursor">|</span>${right}`;
  }
  if (modeEl) modeEl.textContent = calcPreferDecimal ? 'DÉC' : 'MATH';
  if (sciEl) sciEl.classList.toggle('on', calcSciMode);
  if (ansEl) {
    const xPart = calcVarX !== null ? `x=${calcFormatNumberFr(calcVarX.val)}` : '';
    const opPart = calcSavedOp ? `op:${calcSavedOp}` : '';
    ansEl.textContent = [xPart, opPart].filter(Boolean).join(' • ');
  }
  if (!calcLastResult) return;

  if (calcLastResult.forceText) {
    if (resEl) resEl.innerHTML = calcLastResult.exactHtml;
    if (subEl) subEl.textContent = calcLastResult.customSubnote || '';
    return;
  }
  if (calcSciMode) {
    if (resEl) resEl.textContent = calcFormatSciFr(calcLastResult.rawAns.val);
    if (subEl) subEl.textContent = 'Notation scientifique (2nde + ) pour norm)';
  } else if (calcPreferDecimal) {
    if (resEl) resEl.textContent = calcFormatNumberFr(calcLastResult.rawAns.val);
    if (subEl) subEl.textContent = calcLastResult.hasDistinctExact ? `Exact : ${calcLastResult.exactPlain} (◄►)` : (calcLastResult.customSubnote || '');
  } else {
    if (resEl) resEl.innerHTML = calcLastResult.exactHtml;
    if (subEl) subEl.textContent = calcLastResult.customSubnote || calcLastResult.subnote || '';
  }
}

function calcInsertAtCursor(str, isOperator = false) {
  if (calcJustEvaluated) {
    if (isOperator) {
      calcInput = 'rép' + str;
      calcCursor = calcInput.length;
    } else {
      calcInput = str;
      calcCursor = str.length;
    }
    calcJustEvaluated = false;
  } else {
    calcInput = calcInput.slice(0, calcCursor) + str + calcInput.slice(calcCursor);
    calcCursor += str.length;
  }
  calcHistIdx = -1;
  calcUpdateScreenDisplay();
}

function calcDeleteAtCursor() {
  calcJustEvaluated = false;
  if (calcCursor <= 0) return;
  const before = calcInput.slice(0, calcCursor);
  const after = calcInput.slice(calcCursor);
  const multiTokens = ['arccos(', 'arcsin(', 'arctan(', ' ⊢ ', '×10^', 'cos(', 'sin(', 'tan(', 'rép', 'ˣ√(', '√('];
  for (const tok of multiTokens) {
    if (before.endsWith(tok)) {
      calcInput = before.slice(0, -tok.length) + after;
      calcCursor -= tok.length;
      calcUpdateScreenDisplay();
      return;
    }
  }
  calcInput = before.slice(0, -1) + after;
  calcCursor -= 1;
  calcUpdateScreenDisplay();
}

function calcArrow(dir) {
  if (dir === 'left') {
    calcJustEvaluated = false;
    calcCursor = Math.max(0, calcCursor - 1);
    calcUpdateScreenDisplay();
  } else if (dir === 'right') {
    calcJustEvaluated = false;
    calcCursor = Math.min(calcInput.length, calcCursor + 1);
    calcUpdateScreenDisplay();
  } else if (dir === 'up') {
    if (!calcHist.length) return;
    calcHistIdx = Math.min(calcHist.length - 1, calcHistIdx + 1);
    calcInput = calcHist[calcHistIdx].expr;
    calcCursor = calcInput.length;
    calcJustEvaluated = false;
    calcUpdateScreenDisplay();
  } else if (dir === 'down') {
    if (calcHistIdx <= 0) {
      calcHistIdx = -1;
      calcInput = '';
      calcCursor = 0;
    } else {
      calcHistIdx--;
      calcInput = calcHist[calcHistIdx].expr;
      calcCursor = calcInput.length;
    }
    calcJustEvaluated = false;
    calcUpdateScreenDisplay();
  }
}

function calcClearLine() {
  calcInput = '';
  calcCursor = 0;
  calcLastResult = null;
  calcJustEvaluated = false;
  calcHistIdx = -1;
  const resEl = document.getElementById('calcRes');
  const subEl = document.getElementById('calcSubnote');
  if (resEl) resEl.textContent = '0';
  if (subEl) subEl.textContent = '';
  calcUpdateScreenDisplay();
}

function calcFullReset() {
  calcVarX = null;
  calcSavedOp = '';
  calcLastAns = { kind: 'frac', n: 0n, d: 1n, val: 0 };
  calcHist = [];
  calcSciMode = false;
  calcPreferDecimal = false;
  calcKeyTrail = [];
  const tr = document.getElementById('tiKeyTrail');
  if (tr) tr.innerHTML = '<span class="ti-keytrail-empty">Mémoire réinitialisée</span>';
  calcClearLine();
  const subEl = document.getElementById('calcSubnote');
  if (subEl) subEl.textContent = 'Mémoire & variables effacées';
}

function calcPushHistory(exprLabel, resPlain) {
  calcHist.unshift({ expr: exprLabel, resPlain });
  calcHist = calcHist.slice(0, 12);
  calcHistIdx = -1;
}

function calcEval() {
  const expr = calcInput.trim();
  if (!expr) return;
  const resEl = document.getElementById('calcRes');
  const subEl = document.getElementById('calcSubnote');

  try {
    // Cas 1 : Division euclidienne TI (a ⊢ b)
    if (expr.includes('⊢')) {
      const parts = expr.split('⊢');
      if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) throw new Error('Syntaxe a ⊢ b');
      const aObj = calcEvaluateAst(parts[0]);
      const bObj = calcEvaluateAst(parts[1]);
      if (aObj.kind !== 'frac' || aObj.d !== 1n || bObj.kind !== 'frac' || bObj.d !== 1n) throw new Error('Entiers requis');
      if (bObj.n <= 0n) throw new Error('Diviseur > 0');
      const a = aObj.n, b = bObj.n;
      let q = a / b, r = a % b;
      if (r < 0n) { r += b; q -= 1n; }
      const qStr = calcFormatBigInt(q), rStr = calcFormatBigInt(r);
      const disp = `Q=${qStr} ; R=${rStr}`;
      const eqCheck = `${calcFormatBigInt(a)} = ${calcFormatBigInt(b)} × ${qStr} + ${rStr}`;
      calcLastAns = calcMakeFrac(q, 1n);
      calcLastResult = {
        exactHtml: escapeHtml(disp), decText: disp, exactPlain: disp,
        hasDistinctExact: false, customSubnote: eqCheck, forceText: true, rawAns: calcLastAns
      };
      calcJustEvaluated = true;
      calcPushHistory(expr, disp);
      calcUpdateScreenDisplay();
      return;
    }

    // Cas 2 : Série statistique séparée par ';' (ex : 12;15;18;9)
    if (expr.includes(';')) {
      calcComputeStatsList(expr);
      return;
    }

    const resObj = calcEvaluateAst(expr);
    const built = calcBuildDisplayFromResult(resObj, expr);
    calcLastAns = built.rawAns;
    calcLastResult = built;
    calcJustEvaluated = true;
    calcPushHistory(expr, calcPreferDecimal ? built.decText : built.exactPlain);
    calcUpdateScreenDisplay();
  } catch (e) {
    calcLastResult = null;
    if (resEl) resEl.textContent = 'Erreur';
    if (subEl) subEl.textContent = e && e.message ? e.message : 'Vérifie la syntaxe';
  }
}

function calcComputeStatsList(expr) {
  const parts = expr.split(';').map(p => p.trim()).filter(Boolean);
  if (parts.length < 2) throw new Error('Ex: 12;15;18;9');
  const vals = parts.map(p => calcEvaluateAst(p).val).sort((a, b) => a - b);
  const sum = vals.reduce((s, v) => s + v, 0);
  const mean = sum / vals.length;
  const mid = Math.floor(vals.length / 2);
  const med = (vals.length % 2 === 1) ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
  const range = vals[vals.length - 1] - vals[0];
  const disp = `Moy=${calcFormatNumberFr(mean)} ; Méd=${calcFormatNumberFr(med)}`;
  calcLastAns = calcNumObj(mean);
  calcLastResult = {
    exactHtml: `<span style="font-size:0.78em;">${escapeHtml(disp)}</span>`,
    decText: disp, exactPlain: disp, forceText: true,
    customSubnote: `n=${vals.length} • Étendue = ${calcFormatNumberFr(range)}`,
    rawAns: calcLastAns
  };
  calcJustEvaluated = true;
  calcPushHistory(expr, disp);
  calcUpdateScreenDisplay();
}

function calcPrimeFactor() {
  const resEl = document.getElementById('calcRes');
  const subEl = document.getElementById('calcSubnote');
  try {
    const targetObj = calcInput.trim() ? calcEvaluateAst(calcInput) : calcLastAns;
    if (targetObj.kind !== 'frac' || targetObj.d !== 1n) throw new Error('Entier ≥ 2 requis');
    const nBig = targetObj.n;
    if (nBig < 2n || nBig > 1000000000000n) throw new Error('Entier entre 2 et 10¹²');
    let n = Number(nBig);
    const factors = [];
    for (let p = 2; p * p <= n; p++) {
      if (n % p === 0) {
        let exp = 0;
        while (n % p === 0) { n = Math.floor(n / p); exp++; }
        factors.push({ p, exp });
      }
    }
    if (n > 1) factors.push({ p: n, exp: 1 });
    const isPrime = factors.length === 1 && factors[0].exp === 1;
    const factorStr = factors.map(f => f.exp > 1 ? `${f.p}${calcToSuperscript(f.exp)}` : String(f.p)).join('×');
    const disp = isPrime ? `${calcFormatBigInt(nBig)} (premier)` : factorStr;

    calcLastAns = calcMakeFrac(nBig, 1n);
    calcLastResult = {
      exactHtml: escapeHtml(disp), decText: disp, exactPlain: disp, forceText: true,
      customSubnote: isPrime ? 'Nombre premier !' : `${calcFormatBigInt(nBig)} = ${factorStr}`,
      rawAns: calcLastAns
    };
    calcJustEvaluated = true;
    calcPushHistory(`►décomp(${calcFormatBigInt(nBig)})`, disp);
    calcUpdateScreenDisplay();
  } catch (e) {
    if (resEl) resEl.textContent = 'Erreur';
    if (subEl) subEl.textContent = e && e.message ? e.message : 'Entier ≥ 2 requis';
  }
}

function calcEvalFxTable() {
  const resEl = document.getElementById('calcRes');
  const subEl = document.getElementById('calcSubnote');
  const expr = calcInput.trim();
  if (!expr || !expr.includes('x')) {
    if (subEl) subEl.textContent = 'Tape une expression en x (ex: 3x+2) puis f(x)';
    return;
  }
  try {
    const pts = [0, 1, 2, 3].map(xv => {
      const r = calcEvaluateAst(expr, calcMakeFrac(BigInt(xv), 1n));
      return `f(${xv})=${calcFormatNumberFr(r.val)}`;
    });
    const line1 = pts.slice(0, 2).join(' ; ');
    const line2 = pts.slice(2).join(' ; ');
    calcLastResult = {
      exactHtml: `<span style="font-size:0.68em;">${escapeHtml(line1)}</span>`,
      decText: line1, exactPlain: line1, forceText: true,
      customSubnote: line2,
      rawAns: calcLastAns
    };
    calcJustEvaluated = true;
    calcUpdateScreenDisplay();
  } catch (e) {
    if (resEl) resEl.textContent = 'Erreur';
    if (subEl) subEl.textContent = 'Ex: 2x+5 puis f(x)';
  }
}

/* ---------- GESTIONNAIRE UNIFIÉ DES TOUCHES TI-COLLÈGE PLUS ---------- */
function calcKey(id) {
  const is2nd = calc2ndMode;
  setCalc2nd(false);

  // Chiffres & ponctuation
  if (/^[0-9]$/.test(id)) {
    if (id === '0' && is2nd) {
      pushCalcKeyTrail('réinit', 'num');
      calcFullReset();
      return;
    }
    pushCalcKeyTrail(id, 'num');
    calcInsertAtCursor(id, false);
    return;
  }

  switch (id) {
    case 'comma':
      if (is2nd) { pushCalcKeyTrail(';', 'num'); calcInsertAtCursor(';', false); }
      else       { pushCalcKeyTrail(',', 'num'); calcInsertAtCursor(',', false); }
      return;
    case 'neg':
      if (is2nd) { pushCalcKeyTrail('rép', 'num'); calcInsertAtCursor('rép', false); }
      else       { pushCalcKeyTrail('(−)', 'num'); calcInsertAtCursor('−', false); }
      return;
    case 'add':
      pushCalcKeyTrail('+', 'op');
      calcInsertAtCursor('+', true);
      return;
    case 'sub':
      pushCalcKeyTrail('−', 'op');
      calcInsertAtCursor('−', true);
      return;
    case 'mul':
      pushCalcKeyTrail('×', 'op');
      calcInsertAtCursor('×', true);
      return;
    case 'div':
      if (is2nd) { pushCalcKeyTrail('⊢', 'op'); calcInsertAtCursor(' ⊢ ', true); }
      else       { pushCalcKeyTrail('÷', 'op'); calcInsertAtCursor('÷', true); }
      return;
    case 'enter':
      pushCalcKeyTrail('entrer', 'op');
      calcEval();
      return;
    case 'sd':
      pushCalcKeyTrail('◄►', 'op');
      calcSciMode = false;
      calcPreferDecimal = !calcPreferDecimal;
      if (calcLastResult) calcLastResult.forceText = false;
      calcUpdateScreenDisplay();
      return;
    case 'nd':
      if (is2nd) {
        pushCalcKeyTrail('f◄►d', 'teal');
        calcSciMode = false;
        calcPreferDecimal = !calcPreferDecimal;
        if (calcLastResult) calcLastResult.forceText = false;
        calcUpdateScreenDisplay();
      } else {
        pushCalcKeyTrail('n/d', 'teal');
        calcInsertAtCursor('⁄', true);
      }
      return;
    case 'sq':
      if (is2nd) { pushCalcKeyTrail('√', 'teal'); calcInsertAtCursor('√(', false); }
      else       { pushCalcKeyTrail('x²', 'teal'); calcInsertAtCursor('²', true); }
      return;
    case 'pow':
      if (is2nd) { pushCalcKeyTrail('ˣ√', 'teal'); calcInsertAtCursor('ˣ√(', true); }
      else       { pushCalcKeyTrail('xⁿ', 'teal'); calcInsertAtCursor('^', true); }
      return;
    case 'pow10':
      if (is2nd) { pushCalcKeyTrail('1/x', 'teal'); calcInsertAtCursor('^(−1)', true); }
      else       { pushCalcKeyTrail('×10ⁿ', 'teal'); calcInsertAtCursor('×10^', true); }
      return;
    case 'pct':
      if (is2nd) {
        pushCalcKeyTrail('►%', 'teal');
        const target = calcLastResult ? calcLastResult.rawAns.val : calcLastAns.val;
        const pctStr = `${calcFormatNumberFr(target * 100)} %`;
        calcLastResult = {
          exactHtml: escapeHtml(pctStr), decText: pctStr, exactPlain: pctStr, forceText: true,
          customSubnote: `${calcFormatNumberFr(target)} × 100 %`, rawAns: calcLastAns
        };
        calcUpdateScreenDisplay();
      } else {
        pushCalcKeyTrail('%', 'teal');
        calcInsertAtCursor('%', true);
      }
      return;
    case 'lparen':
      if (is2nd) {
        pushCalcKeyTrail('►a·10ⁿ', 'teal');
        calcSciMode = true;
        if (!calcLastResult && calcInput.trim()) calcEval();
        else calcUpdateScreenDisplay();
      } else {
        pushCalcKeyTrail('(', 'teal');
        calcInsertAtCursor('(', false);
      }
      return;
    case 'rparen':
      if (is2nd) {
        pushCalcKeyTrail('►norm', 'teal');
        calcSciMode = false;
        calcUpdateScreenDisplay();
      } else {
        pushCalcKeyTrail(')', 'teal');
        calcInsertAtCursor(')', false);
      }
      return;
    case 'pi':
      pushCalcKeyTrail('π', 'num');
      calcInsertAtCursor('π', false);
      return;
    case 'sin':
      pushCalcKeyTrail(is2nd ? 'arcsin' : 'sin', 'num');
      calcInsertAtCursor(is2nd ? 'arcsin(' : 'sin(', false);
      return;
    case 'cos':
      pushCalcKeyTrail(is2nd ? 'arccos' : 'cos', 'num');
      calcInsertAtCursor(is2nd ? 'arccos(' : 'cos(', false);
      return;
    case 'tan':
      pushCalcKeyTrail(is2nd ? 'arctan' : 'tan', 'num');
      calcInsertAtCursor(is2nd ? 'arctan(' : 'tan(', false);
      return;
    case 'simp':
      if (is2nd) {
        pushCalcKeyTrail('►décomp', 'teal');
        calcPrimeFactor();
      } else {
        pushCalcKeyTrail('►simp', 'teal');
        calcSciMode = false;
        calcPreferDecimal = false;
        if (calcInput.trim()) calcEval();
        else calcUpdateScreenDisplay();
      }
      return;
    case 'suppr':
      pushCalcKeyTrail('suppr', 'teal');
      calcDeleteAtCursor();
      return;
    case 'annul':
      pushCalcKeyTrail('annul', 'teal');
      calcClearLine();
      return;
    case 'on':
      if (is2nd) {
        pushCalcKeyTrail('off', 'teal');
        toggleCalc(false);
      } else {
        pushCalcKeyTrail('on', 'teal');
        calcClearLine();
      }
      return;
    case 'mode':
      if (is2nd) {
        pushCalcKeyTrail('quitter', 'teal');
        calcSciMode = false;
        calcPreferDecimal = false;
        calcUpdateScreenDisplay();
      } else {
        pushCalcKeyTrail('mode', 'teal');
        calcPreferDecimal = !calcPreferDecimal;
        calcUpdateScreenDisplay();
      }
      return;
    case 'var':
      if (is2nd) {
        pushCalcKeyTrail('eff var', 'teal');
        calcVarX = null;
        const subEl = document.getElementById('calcSubnote');
        if (subEl) subEl.textContent = 'Variable x effacée';
        calcUpdateScreenDisplay();
      } else {
        pushCalcKeyTrail('x', 'teal');
        calcInsertAtCursor('x', false);
      }
      return;
    case 'sto':
      if (is2nd) {
        pushCalcKeyTrail('rap var', 'teal');
        if (calcVarX !== null) {
          calcInsertAtCursor(calcFormatNumberFr(calcVarX.val).replace(/\s+/g, ''), false);
        } else {
          const subEl = document.getElementById('calcSubnote');
          if (subEl) subEl.textContent = 'Aucune variable x stockée';
        }
      } else {
        pushCalcKeyTrail('sto►', 'teal');
        try {
          const v = calcInput.trim() ? calcEvaluateAst(calcInput) : calcLastAns;
          calcVarX = v.kind === 'frac' ? v : calcNumObj(v.val);
          calcLastAns = calcVarX;
          const vStr = calcFormatNumberFr(calcVarX.val);
          calcLastResult = {
            exactHtml: escapeHtml(`x = ${vStr}`), decText: `x = ${vStr}`, exactPlain: vStr,
            forceText: true, customSubnote: 'Valeur stockée dans x', rawAns: calcVarX
          };
          calcJustEvaluated = true;
          calcUpdateScreenDisplay();
        } catch (e) {
          const subEl = document.getElementById('calcSubnote');
          if (subEl) subEl.textContent = 'Tape un nombre puis sto►';
        }
      }
      return;
    case 'op':
      if (is2nd) {
        pushCalcKeyTrail('déf op', 'teal');
        const txt = calcInput.trim();
        if (txt && /^[+−×÷^]/.test(txt)) {
          calcSavedOp = txt;
          calcClearLine();
          const subEl = document.getElementById('calcSubnote');
          if (subEl) subEl.textContent = `Opérateur mémorisé : ${calcSavedOp}`;
        } else {
          const subEl = document.getElementById('calcSubnote');
          if (subEl) subEl.textContent = 'Tape ex: ×1,2 puis 2nde + op';
        }
      } else {
        pushCalcKeyTrail('op', 'teal');
        if (calcSavedOp) {
          calcInsertAtCursor(calcSavedOp, true);
          calcEval();
        } else {
          const subEl = document.getElementById('calcSubnote');
          if (subEl) subEl.textContent = 'Définis un opérateur avec 2nde + op';
        }
      }
      return;
    case 'stats':
      pushCalcKeyTrail(is2nd ? 'stats calc' : 'stats', 'teal');
      if (calcInput.includes(';')) {
        try { calcComputeStatsList(calcInput); } catch (e) {
          const subEl = document.getElementById('calcSubnote');
          if (subEl) subEl.textContent = e.message;
        }
      } else {
        const subEl = document.getElementById('calcSubnote');
        if (subEl) subEl.textContent = 'Tape ex: 12;15;18;9 (2nde+, pour ;) puis stats';
      }
      return;
    case 'fx':
      pushCalcKeyTrail(is2nd ? 'expr' : 'f(x)', 'teal');
      calcEvalFxTable();
      return;
    case 'maths':
      pushCalcKeyTrail(is2nd ? 'système' : 'maths', 'teal');
      calcSciMode = !calcSciMode;
      calcUpdateScreenDisplay();
      return;
  }
}

/* ---------- CLAVIER PHYSIQUE QUAND LA CALCULATRICE EST OUVERTE ---------- */
document.addEventListener('keydown', (e) => {
  const widget = document.getElementById('calcWidget');
  if (!widget || !widget.classList.contains('open')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = document.activeElement ? document.activeElement.tagName : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) return;
  if (document.querySelector('.modal-overlay.open, .flash-overlay.open, .groups-fs-overlay.open')) return;

  if (/^[0-9]$/.test(e.key)) { e.preventDefault(); calcKey(e.key); }
  else if (e.key === ',' || e.key === '.') { e.preventDefault(); calcKey('comma'); }
  else if (e.key === ';') { e.preventDefault(); setCalc2nd(true); calcKey('comma'); }
  else if (e.key === '+') { e.preventDefault(); calcKey('add'); }
  else if (e.key === '-') { e.preventDefault(); calcKey('sub'); }
  else if (e.key === '*') { e.preventDefault(); calcKey('mul'); }
  else if (e.key === '/') { e.preventDefault(); calcKey('div'); }
  else if (e.key === '(') { e.preventDefault(); calcKey('lparen'); }
  else if (e.key === ')') { e.preventDefault(); calcKey('rparen'); }
  else if (e.key === '^') { e.preventDefault(); calcKey('pow'); }
  else if (e.key === '%') { e.preventDefault(); calcKey('pct'); }
  else if (e.key === 'x' || e.key === 'X') { e.preventDefault(); calcKey('var'); }
  else if (e.key === 'Backspace') { e.preventDefault(); calcKey('suppr'); }
  else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calcKey('enter'); }
  else if (e.key === 'ArrowLeft')  { e.preventDefault(); calcArrow('left'); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); calcArrow('right'); }
  else if (e.key === 'ArrowUp')    { e.preventDefault(); calcArrow('up'); }
  else if (e.key === 'ArrowDown')  { e.preventDefault(); calcArrow('down'); }
});

(function initCalcDragAndResize() {
  const widget = document.getElementById('calcWidget');
  const handle = document.getElementById('calcDragHandle');
  const resizeHandle = document.getElementById('calcResizeHandle');
  if (!widget) return;

  loadSavedCalcScale();

  if (handle) {
    let dragging = false, offsetX = 0, offsetY = 0;
    handle.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      dragging = true;
      const rect = widget.getBoundingClientRect();
      offsetX = e.clientX - rect.left; offsetY = e.clientY - rect.top;
      widget.style.right = 'auto'; widget.style.bottom = 'auto';
      widget.style.left = rect.left + 'px'; widget.style.top = rect.top + 'px';
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', e => {
      if (!dragging) return;
      widget.style.left = Math.max(0, Math.min(window.innerWidth - widget.offsetWidth, e.clientX - offsetX)) + 'px';
      widget.style.top = Math.max(0, Math.min(window.innerHeight - widget.offsetHeight, e.clientY - offsetY)) + 'px';
    });
    handle.addEventListener('pointerup', () => { dragging = false; });
  }

  if (resizeHandle) {
    let resizing = false, startX = 0, startY = 0, startW = 0;
    resizeHandle.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      resizing = true;
      const rect = widget.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      startW = rect.width;
      widget.style.right = 'auto'; widget.style.bottom = 'auto';
      widget.style.left = rect.left + 'px'; widget.style.top = rect.top + 'px';
      resizeHandle.setPointerCapture(e.pointerId);
    });
    resizeHandle.addEventListener('pointermove', e => {
      if (!resizing) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const delta = Math.abs(dx) > Math.abs(dy * 0.55) ? dx : dy * 0.55;
      const nextScale = (startW + delta) / 340;
      applyCalcScale(nextScale, false);
    });
    resizeHandle.addEventListener('pointerup', () => {
      if (!resizing) return;
      resizing = false;
      applyCalcScale(calcScale, true);
    });
  }
})();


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
  document.getElementById('pickerTabSingle').style.display = tab === 'single' ? 'block' : 'none';
  document.getElementById('pickerTabGroups').style.display = tab === 'groups' ? 'block' : 'none';
  if (tab === 'groups') {
    if (groupsState.classId !== appState.activeClassId) loadGroupsStateForActiveClass();
    if (groupsState.groups.length === 0) generateClassGroups('size', groupsState.val || 4);
    else renderClassGroups();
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
function closePickerModal() { document.getElementById('pickerModal').classList.remove('open'); }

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
    ['codeVerifierModal', closeCodeVerifierModal],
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
    if (duelState.phase === 'playing') {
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
  ruler: { open: false, angle: 0 },
  protractor: { open: false, angle: 0 }
};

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

function toggleGeoTool(name, forceState) {
  const st = geoToolsState[name];
  if (!st) return;
  const el = document.getElementById(name === 'ruler' ? 'geoRuler' : 'geoProtractor');
  const btn = document.getElementById(name === 'ruler' ? 'btnGeoRuler' : 'btnGeoProtractor');
  st.open = typeof forceState === 'boolean' ? forceState : !st.open;
  if (el) el.classList.toggle('open', st.open);
  if (btn) btn.classList.toggle('selected', st.open);
}

function applyGeoToolTransform(name) {
  const el = document.getElementById(name === 'ruler' ? 'geoRuler' : 'geoProtractor');
  const lbl = document.getElementById(name === 'ruler' ? 'geoRulerAngle' : 'geoProtractorAngle');
  const ang = Math.round(geoToolsState[name].angle);
  if (el) el.style.transform = `rotate(${ang}deg)`;
  if (lbl) lbl.textContent = `${((ang % 360) + 360) % 360}°`;
}

function resetGeoToolAngle(name) {
  geoToolsState[name].angle = 0;
  applyGeoToolTransform(name);
}

(function initGeoTools() {
  const rWrap = document.getElementById('geoRulerSvgWrap');
  const pWrap = document.getElementById('geoProtractorSvgWrap');
  if (rWrap) rWrap.innerHTML = buildGeoRulerSvg();
  if (pWrap) pWrap.innerHTML = buildGeoProtractorSvg();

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
