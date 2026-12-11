/* ==========================================================================
 * SALLE DE JEUX ÉLÈVES & MODE CONTRE L'ORDINATEUR (IA 3 NIVEAUX) — 4e (v134)
 * Collège Paul Hermann • 100 % hors-ligne, 0 compte, 100 % RGPD
 *   1. ⭕ Morpion Maths (3×3 / 4×4) — 🤖 vs Ordinateur (3 niv.) ou 👥 2J
 *   2. 🔴🟡 Puissance 4 Maths (6×5 gravité) — 🤖 vs Ordinateur (3 niv.) ou 👥 2J
 *   3. 🚢 Bataille Navale (-3..+3) — 🤖 vs Ordinateur (2 grilles + IA chasseuse) ou 🎯 Solo
 *   4. ⚔️ Duel Chrono vs Ordinateur (5/7/10 Q, jauge IA en direct)
 *   5. 🏔️ La Pyramide des 4e (10 paliers ⭐→⭐⭐⭐ + 3 jokers)
 *   6. 🃏 Memory Équivalences (9 thèmes) — 🤖 vs Ordinateur (mémoire adaptative) ou 🎯 Solo
 * ========================================================================== */

const STU_GAMES_AI_KEY = 'ph_maths4e_games_ai_v1';
const STU_GAMES_STAT_ID = 'ex_jeux_ia';

const AI_LEVELS = {
  easy:   { id: 'easy',   label: '🟢 Facile', acc: 0.62, smart: 0.35, memRate: 0.35, duelMin: 6800, duelMax: 10800, xpWin: 35 },
  medium: { id: 'medium', label: '🟠 Moyen',  acc: 0.80, smart: 0.78, memRate: 0.70, duelMin: 4400, duelMax: 7400,  xpWin: 55 },
  hard:   { id: 'hard',   label: '🔴 Expert', acc: 0.94, smart: 0.98, memRate: 0.94, duelMin: 2400, duelMax: 4400,  xpWin: 80 }
};

const stuGameRoom = {
  activeGame: 'morpion', // 'morpion' | 'connect4' | 'battleship' | 'duel' | 'pyramid' | 'memory'
  soundOn: true
};

function stuGameBeep(freq, dur = 0.08, vol = 0.16) {
  if (!stuGameRoom.soundOn) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!window._stuGameAudioCtx) window._stuGameAudioCtx = new AC();
    const ctx = window._stuGameAudioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch (e) {}
}

function loadStuAiGamesStats() {
  try {
    const raw = localStorage.getItem(STU_GAMES_AI_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') return p;
    }
  } catch (e) {}
  return { wins: 0, played: 0, byGame: {} };
}

function saveStuAiGamesStats(data) {
  try { localStorage.setItem(STU_GAMES_AI_KEY, JSON.stringify(data || { wins: 0, played: 0, byGame: {} })); } catch (e) {}
}

function recordStuGameOutcome(gameId, won, xpGain, okCount, totalCount) {
  const st = loadStuAiGamesStats();
  st.played = (Number(st.played) || 0) + 1;
  if (won) {
    st.wins = (Number(st.wins) || 0) + 1;
    if (!st.byGame) st.byGame = {};
    st.byGame[gameId] = (Number(st.byGame[gameId]) || 0) + 1;
  }
  saveStuAiGamesStats(st);
  const pct = totalCount > 0 ? Math.round((okCount / totalCount) * 100) : (won ? 100 : 50);
  if (typeof saveLocalExStats === 'function') saveLocalExStats(STU_GAMES_STAT_ID, xpGain, pct);
  if (typeof renderPassportBar === 'function') renderPassportBar();
  const code = (typeof buildAutoValidationCode === 'function')
    ? buildAutoValidationCode(Math.max(1, okCount || (won ? 1 : 0)), Math.max(1, totalCount || 1), 'JEU')
    : '';
  return code;
}

function logStuGameMistake(qObj, sourceName) {
  if (!qObj || typeof addErrorNotebookItem !== 'function') return;
  const ans = qObj.options && qObj.options[qObj.correctIdx] ? qObj.options[qObj.correctIdx] : '';
  addErrorNotebookItem({
    key: `game_${sourceName}_${(qObj.cat || 'maths').slice(0, 18)}_${Date.now() % 1000}`,
    source: sourceName,
    title: qObj.cat || 'Calcul 4e',
    question: qObj.q,
    answer: ans,
    detail: qObj.explain || ''
  });
}

function getStuThemeOptionsHtml(selected) {
  const list = (typeof DUEL_THEMES !== 'undefined' && Array.isArray(DUEL_THEMES)) ? DUEL_THEMES : [{ id: 'mix', label: '🔀 Mix 4e' }];
  return list.map(t => `<option value="${t.id}" ${selected === t.id ? 'selected' : ''}>${t.label}</option>`).join('');
}

function copyStuGameCode(code, label, btnId) {
  if (!code) return;
  const txt = `🕹️ ${label} — Code : ${code}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById(btnId);
  if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
}

function stopAllStuGameTimers() {
  if (stuDuelAi.cpuTimer) { clearTimeout(stuDuelAi.cpuTimer); stuDuelAi.cpuTimer = null; }
  if (stuDuelAi.barInterval) { clearInterval(stuDuelAi.barInterval); stuDuelAi.barInterval = null; }
  if (stuDuelAi.nextTimer) { clearTimeout(stuDuelAi.nextTimer); stuDuelAi.nextTimer = null; }
  if (stuMorp.cpuTimer) { clearTimeout(stuMorp.cpuTimer); stuMorp.cpuTimer = null; }
  if (stuC4.cpuTimer) { clearTimeout(stuC4.cpuTimer); stuC4.cpuTimer = null; }
  if (stuBn.cpuTimer) { clearTimeout(stuBn.cpuTimer); stuBn.cpuTimer = null; }
  if (stuMemAi.cpuTimer) { clearTimeout(stuMemAi.cpuTimer); stuMemAi.cpuTimer = null; }
}

function openStudentGamesTab(gameKey = null) {
  if (gameKey) stuGameRoom.activeGame = gameKey;
  if (typeof currentTab !== 'undefined' && currentTab !== 'jeux' && typeof switchStudentTab === 'function') {
    switchStudentTab('jeux');
  } else {
    renderStudentGamesPanel();
  }
}

function switchStuGame(gameKey) {
  stopAllStuGameTimers();
  stuGameRoom.activeGame = gameKey;
  renderStudentGamesPanel();
}

/* ==========================================================================
 * JEU 1 : ⭕ MORPION MATHS (3×3 / 4×4 — 🤖 vs ORDINATEUR ou 👥 2J)
 * ========================================================================== */
const stuMorp = {
  theme: 'mix',
  diff: 0,
  grid: '3x3',    // '3x3' | '4x4'
  opp: 'cpu',     // 'cpu' | '2p'
  aiLevel: 'medium',
  board: Array(9).fill(null),
  turn: 'X',      // 'X' (Élève / J1) | 'O' (Ordinateur / J2)
  selCell: null,
  q: null,
  cpuThinking: false,
  cpuTimer: null,
  winner: null,
  winLine: [],
  feedback: '',
  status: '❌ À toi de jouer : clique sur une case libre !',
  okCount: 0,
  totCount: 0,
  valCode: ''
};

function getStuMorpWinLines(grid) {
  if (grid === '3x3') {
    return [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  }
  // 4x4 : aligner 3
  const lines = [];
  for (let r = 0; r < 4; r++) {
    lines.push([r*4, r*4+1, r*4+2], [r*4+1, r*4+2, r*4+3]);
  }
  for (let c = 0; c < 4; c++) {
    lines.push([c, c+4, c+8], [c+4, c+8, c+12]);
  }
  const diags = [
    [0,5,10],[5,10,15],[1,6,11],[4,9,14],
    [2,5,8],[3,6,9],[6,9,12],[7,10,13]
  ];
  return [...lines, ...diags];
}

function checkStuMorpWinner() {
  const lines = getStuMorpWinLines(stuMorp.grid);
  for (const l of lines) {
    const v = stuMorp.board[l[0]];
    if (v && l.every(i => stuMorp.board[i] === v)) {
      stuMorp.winLine = l;
      return v;
    }
  }
  if (stuMorp.board.every(Boolean)) { stuMorp.winLine = []; return 'draw'; }
  return null;
}

function resetStuMorp() {
  if (stuMorp.cpuTimer) { clearTimeout(stuMorp.cpuTimer); stuMorp.cpuTimer = null; }
  const size = stuMorp.grid === '3x3' ? 9 : 16;
  stuMorp.board = Array(size).fill(null);
  stuMorp.turn = 'X';
  stuMorp.selCell = null;
  stuMorp.q = null;
  stuMorp.cpuThinking = false;
  stuMorp.winner = null;
  stuMorp.winLine = [];
  stuMorp.feedback = '';
  stuMorp.okCount = 0;
  stuMorp.totCount = 0;
  stuMorp.valCode = '';
  stuMorp.status = stuMorp.opp === 'cpu'
    ? '❌ À toi de jouer contre l’Ordinateur : clique sur une case !'
    : '❌ Tour de Joueur 1 : clique sur une case !';
  renderStudentGamesPanel();
}

function clickStuMorpCell(idx) {
  if (stuMorp.winner || stuMorp.q || stuMorp.cpuThinking || stuMorp.board[idx]) return;
  stuMorp.selCell = idx;
  stuMorp.q = genDuelQuestion(stuMorp.theme, stuMorp.diff);
  stuMorp.feedback = '';
  stuGameBeep(520, 0.06);
  renderStudentGamesPanel();
}

function answerStuMorp(optIdx) {
  if (!stuMorp.q || stuMorp.winner) return;
  const q = stuMorp.q;
  const isRight = optIdx === q.correctIdx;
  const goodAns = q.options[q.correctIdx];
  const cell = stuMorp.selCell;
  const cur = stuMorp.turn;

  stuMorp.q = null;
  stuMorp.selCell = null;
  if (cur === 'X') {
    stuMorp.totCount++;
    if (isRight) stuMorp.okCount++;
  }

  if (isRight) {
    stuMorp.board[cell] = cur;
    stuGameBeep(760, 0.1);
    const w = checkStuMorpWinner();
    if (w) {
      stuMorp.winner = w;
      const aiCfg = AI_LEVELS[stuMorp.aiLevel] || AI_LEVELS.medium;
      if (w === 'X') {
        const xp = stuMorp.opp === 'cpu' ? aiCfg.xpWin : 30;
        stuMorp.valCode = recordStuGameOutcome('morpion', true, xp, stuMorp.okCount, stuMorp.totCount);
        stuMorp.status = stuMorp.opp === 'cpu'
          ? `🏆 VICTOIRE contre l'Ordinateur (${aiCfg.label}) ! +${xp} XP`
          : '🏆 Victoire de Joueur 1 (❌) !';
        stuGameBeep(920, 0.16);
      } else if (w === 'draw') {
        stuMorp.valCode = recordStuGameOutcome('morpion', false, 15, stuMorp.okCount, stuMorp.totCount);
        stuMorp.status = '🤝 Match nul ! (+15 XP)';
      } else {
        stuMorp.status = stuMorp.opp === 'cpu'
          ? '🤖 L’Ordinateur gagne cette manche ! Prends ta revanche !'
          : '🏆 Victoire de Joueur 2 (⭕) !';
      }
      renderStudentGamesPanel();
      return;
    }
    stuMorp.turn = cur === 'X' ? 'O' : 'X';
    stuMorp.feedback = `<div class="sg-fb ok">✅ Bravo ! Case #${cell + 1} validée.${q.explain ? ` <em>(${q.explain})</em>` : ''}</div>`;
  } else {
    stuGameBeep(220, 0.13);
    if (cur === 'X') logStuGameMistake(q, 'Morpion Maths');
    stuMorp.turn = cur === 'X' ? 'O' : 'X';
    stuMorp.feedback = `<div class="sg-fb err">❌ Raté ! La bonne réponse était <strong>${goodAns}</strong>.${q.explain ? `<br>💡 ${q.explain}` : ''}</div>`;
  }

  if (stuMorp.opp === 'cpu' && stuMorp.turn === 'O' && !stuMorp.winner) {
    runStuMorpCpu();
  } else {
    stuMorp.status = stuMorp.turn === 'X'
      ? (stuMorp.opp === 'cpu' ? '❌ À toi de jouer !' : '❌ Tour de Joueur 1')
      : '⭕ Tour de Joueur 2';
    renderStudentGamesPanel();
  }
}

function runStuMorpCpu() {
  stuMorp.cpuThinking = true;
  stuMorp.status = '🤖 L’Ordinateur choisit une case et résout son calcul...';
  renderStudentGamesPanel();
  stuMorp.cpuTimer = setTimeout(() => {
    stuMorp.cpuThinking = false;
    stuMorp.cpuTimer = null;
    if (stuMorp.winner || stuMorp.turn !== 'O') return;
    const ai = AI_LEVELS[stuMorp.aiLevel] || AI_LEVELS.medium;
    const empties = [];
    stuMorp.board.forEach((v, i) => { if (!v) empties.push(i); });
    if (!empties.length) return;

    const lines = getStuMorpWinLines(stuMorp.grid);
    let target = null;
    if (Math.random() < ai.smart) {
      // 1. Gagner immédiatement
      for (const l of lines) {
        const vals = l.map(i => stuMorp.board[i]);
        if (vals.filter(v => v === 'O').length === l.length - 1 && vals.includes(null)) {
          target = l[vals.indexOf(null)]; break;
        }
      }
      // 2. Bloquer l'élève
      if (target === null) {
        for (const l of lines) {
          const vals = l.map(i => stuMorp.board[i]);
          if (vals.filter(v => v === 'X').length === l.length - 1 && vals.includes(null)) {
            target = l[vals.indexOf(null)]; break;
          }
        }
      }
      // 3. Centre / coins
      if (target === null) {
        const pref = stuMorp.grid === '3x3' ? [4, 0, 2, 6, 8] : [5, 6, 9, 10, 0, 3, 12, 15];
        const good = pref.filter(i => !stuMorp.board[i]);
        if (good.length) target = good[0];
      }
    }
    if (target === null) target = empties[Math.floor(Math.random() * empties.length)];

    const cpuQ = genDuelQuestion(stuMorp.theme, stuMorp.diff);
    const cpuOk = Math.random() < ai.acc;
    if (cpuOk) {
      stuMorp.board[target] = 'O';
      stuGameBeep(460, 0.08);
      const w = checkStuMorpWinner();
      if (w) {
        stuMorp.winner = w;
        if (w === 'draw') {
          stuMorp.valCode = recordStuGameOutcome('morpion', false, 15, stuMorp.okCount, stuMorp.totCount);
          stuMorp.status = '🤝 Match nul contre l’Ordinateur ! (+15 XP)';
        } else {
          recordStuGameOutcome('morpion', false, 10, stuMorp.okCount, stuMorp.totCount);
          stuMorp.status = `🤖 L’Ordinateur (${ai.label}) remporte la manche ! Prends ta revanche !`;
        }
        renderStudentGamesPanel();
        return;
      }
      stuMorp.turn = 'X';
      stuMorp.feedback = `<div class="sg-fb ai">🤖 L’Ordinateur a réussi <em>(${cpuQ.cat})</em> et prend la <strong>case #${target + 1}</strong> ! À toi !</div>`;
      stuMorp.status = '❌ À toi de jouer : clique sur une case libre !';
    } else {
      stuMorp.turn = 'X';
      stuGameBeep(680, 0.08);
      stuMorp.feedback = `<div class="sg-fb ok">🎉 L’Ordinateur s’est trompé sur son calcul <em>(${cpuQ.cat})</em> : la case #${target + 1} reste libre ! Profites-en !</div>`;
      stuMorp.status = '❌ L’Ordinateur a raté ! À toi de jouer !';
    }
    renderStudentGamesPanel();
  }, 850);
}

function renderStuMorpHtml() {
  const cols = stuMorp.grid === '3x3' ? 3 : 4;
  let right = '';
  if (stuMorp.winner) {
    right = `
      <div class="sg-end-card">
        <div style="font-size:2.6rem;">${stuMorp.winner === 'X' ? '🏆' : (stuMorp.winner === 'draw' ? '🤝' : '🤖')}</div>
        <div style="font-size:1.15rem; font-weight:900;">${stuMorp.status}</div>
        <div style="font-size:0.86rem; color:#475569; font-weight:700;">Tes calculs justes : ${stuMorp.okCount} / ${stuMorp.totCount}</div>
        ${stuMorp.valCode ? `<div class="auto-code-box">${escapeHtml(stuMorp.valCode)}</div><button type="button" class="btn btn-secondary" id="btnCopyMorpCode" onclick="copyStuGameCode('${escapeHtml(stuMorp.valCode)}','Morpion Maths','btnCopyMorpCode')">📋 Copier mon code (Pronote)</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="resetStuMorp()">🔄 Rejouer</button>
      </div>`;
  } else if (stuMorp.q) {
    right = `
      <div class="sg-q-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="passport-pill">Case #${stuMorp.selCell + 1}</span>
          <span class="passport-pill" style="background:#eef2ff; color:#3730a3;">${stuMorp.q.cat}</span>
        </div>
        <div class="sg-q-text">${stuMorp.q.q}</div>
        <div class="sg-opts-grid">
          ${stuMorp.q.options.map((o, i) => `<button type="button" class="sg-opt-btn" onclick="answerStuMorp(${i})">${o}</button>`).join('')}
        </div>
      </div>`;
  } else {
    right = `
      <div class="sg-idle-card">
        <div style="font-size:2.2rem;">${stuMorp.cpuThinking ? '🤖' : (stuMorp.turn === 'X' ? '❌' : '⭕')}</div>
        <div style="font-size:1.05rem; font-weight:900; color:#0f172a;">${stuMorp.status}</div>
        ${stuMorp.feedback}
        <div style="font-size:0.82rem; color:#64748b; font-weight:600;">Clique sur une case de la grille puis réponds juste pour poser ton symbole !</div>
      </div>`;
  }

  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="stuMorp.opp=this.value; resetStuMorp();">
          <option value="cpu" ${stuMorp.opp === 'cpu' ? 'selected' : ''}>🤖 Contre l'Ordinateur</option>
          <option value="2p" ${stuMorp.opp === '2p' ? 'selected' : ''}>👥 2 joueurs (même écran)</option>
        </select>
        ${stuMorp.opp === 'cpu' ? `
          <select class="auto-select" onchange="stuMorp.aiLevel=this.value; resetStuMorp();">
            ${Object.values(AI_LEVELS).map(l => `<option value="${l.id}" ${stuMorp.aiLevel === l.id ? 'selected' : ''}>IA : ${l.label}</option>`).join('')}
          </select>` : ''}
        <select class="auto-select" onchange="stuMorp.grid=this.value; resetStuMorp();">
          <option value="3x3" ${stuMorp.grid === '3x3' ? 'selected' : ''}>Grille 3×3</option>
          <option value="4x4" ${stuMorp.grid === '4x4' ? 'selected' : ''}>Grille 4×4 (Aligner 3)</option>
        </select>
        <select class="auto-select" style="max-width:210px;" onchange="stuMorp.theme=this.value; resetStuMorp();">${getStuThemeOptionsHtml(stuMorp.theme)}</select>
        <select class="auto-select" onchange="stuMorp.diff=Number(this.value);">
          <option value="0" ${stuMorp.diff === 0 ? 'selected' : ''}>🔀 Mixte</option>
          <option value="1" ${stuMorp.diff === 1 ? 'selected' : ''}>⭐ Découv.</option>
          <option value="2" ${stuMorp.diff === 2 ? 'selected' : ''}>⭐⭐ 4e</option>
          <option value="3" ${stuMorp.diff === 3 ? 'selected' : ''}>⭐⭐⭐ Défi</option>
        </select>
      </div>
      <button type="button" class="btn btn-secondary" onclick="resetStuMorp()">↺ Zéro</button>
    </div>
    <div class="sg-split">
      <div class="sg-ttt-board cols-${cols}">
        ${stuMorp.board.map((v, i) => {
          const isSel = stuMorp.selCell === i;
          const isWin = stuMorp.winLine.includes(i);
          return `<button type="button" class="sg-ttt-cell ${v === 'X' ? 'is-x' : (v === 'O' ? 'is-o' : '')} ${isSel ? 'is-sel' : ''} ${isWin ? 'is-win' : ''}" ${(v || stuMorp.winner || stuMorp.q || stuMorp.cpuThinking) ? 'disabled' : ''} onclick="clickStuMorpCell(${i})">${v === 'X' ? '❌' : (v === 'O' ? (stuMorp.opp === 'cpu' ? '🤖' : '⭕') : `<span style="opacity:0.25; font-size:0.85rem;">${i + 1}</span>`)}</button>`;
        }).join('')}
      </div>
      <div>${right}</div>
    </div>`;
}

/* ==========================================================================
 * JEU 2 : 🔴🟡 PUISSANCE 4 MATHS (6×5 GRAVITÉ — 🤖 vs ORDINATEUR ou 👥 2J)
 * ========================================================================== */
const STU_C4_R = 5, STU_C4_C = 6;
const stuC4 = {
  theme: 'mix',
  diff: 0,
  opp: 'cpu',
  aiLevel: 'medium',
  board: Array.from({ length: 5 }, () => Array(6).fill(null)),
  turn: 'R',
  selCol: null,
  q: null,
  cpuThinking: false,
  cpuTimer: null,
  winner: null,
  winCells: [],
  feedback: '',
  status: '🔴 À toi de jouer : clique sur une colonne !',
  okCount: 0,
  totCount: 0,
  valCode: ''
};

function findStuC4Row(col) {
  for (let r = STU_C4_R - 1; r >= 0; r--) if (stuC4.board[r][col] === null) return r;
  return -1;
}

function checkStuC4Winner() {
  const dirs = [[0,1],[1,0],[1,1],[1,-1]];
  for (let r = 0; r < STU_C4_R; r++) {
    for (let c = 0; c < STU_C4_C; c++) {
      const s = stuC4.board[r][c];
      if (!s) continue;
      for (const [dr, dc] of dirs) {
        const cells = [`${r},${c}`];
        let ok = true;
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k, nc = c + dc * k;
          if (nr < 0 || nr >= STU_C4_R || nc < 0 || nc >= STU_C4_C || stuC4.board[nr][nc] !== s) { ok = false; break; }
          cells.push(`${nr},${nc}`);
        }
        if (ok) return { winner: s, cells };
      }
    }
  }
  return stuC4.board[0].every(v => v !== null) ? { winner: 'draw', cells: [] } : null;
}

function resetStuC4() {
  if (stuC4.cpuTimer) { clearTimeout(stuC4.cpuTimer); stuC4.cpuTimer = null; }
  stuC4.board = Array.from({ length: STU_C4_R }, () => Array(STU_C4_C).fill(null));
  stuC4.turn = 'R';
  stuC4.selCol = null;
  stuC4.q = null;
  stuC4.cpuThinking = false;
  stuC4.winner = null;
  stuC4.winCells = [];
  stuC4.feedback = '';
  stuC4.okCount = 0;
  stuC4.totCount = 0;
  stuC4.valCode = '';
  stuC4.status = stuC4.opp === 'cpu' ? '🔴 À toi de jouer contre l’Ordinateur : choisis une colonne !' : '🔴 Tour de Joueur 1 : choisis une colonne !';
  renderStudentGamesPanel();
}

function clickStuC4Col(col) {
  if (stuC4.winner || stuC4.q || stuC4.cpuThinking || findStuC4Row(col) === -1) return;
  stuC4.selCol = col;
  stuC4.q = genDuelQuestion(stuC4.theme, stuC4.diff);
  stuC4.feedback = '';
  stuGameBeep(520, 0.06);
  renderStudentGamesPanel();
}

function answerStuC4(optIdx) {
  if (!stuC4.q || stuC4.winner) return;
  const q = stuC4.q;
  const isRight = optIdx === q.correctIdx;
  const goodAns = q.options[q.correctIdx];
  const col = stuC4.selCol;
  const cur = stuC4.turn;
  stuC4.q = null;
  stuC4.selCol = null;
  if (cur === 'R') { stuC4.totCount++; if (isRight) stuC4.okCount++; }

  if (isRight) {
    const r = findStuC4Row(col);
    if (r !== -1) stuC4.board[r][col] = cur;
    stuGameBeep(760, 0.1);
    const res = checkStuC4Winner();
    if (res) {
      stuC4.winner = res.winner;
      stuC4.winCells = res.cells;
      const ai = AI_LEVELS[stuC4.aiLevel] || AI_LEVELS.medium;
      if (res.winner === 'R') {
        const xp = stuC4.opp === 'cpu' ? ai.xpWin + 10 : 35;
        stuC4.valCode = recordStuGameOutcome('connect4', true, xp, stuC4.okCount, stuC4.totCount);
        stuC4.status = stuC4.opp === 'cpu' ? `🏆 PUISSANCE 4 ! Tu bats l’Ordinateur (${ai.label}) ! +${xp} XP` : '🏆 Victoire de Joueur 1 (🔴) !';
        stuGameBeep(940, 0.16);
      } else if (res.winner === 'draw') {
        stuC4.valCode = recordStuGameOutcome('connect4', false, 15, stuC4.okCount, stuC4.totCount);
        stuC4.status = '🤝 Match nul ! (+15 XP)';
      } else {
        stuC4.status = '🏆 Victoire de Joueur 2 (🟡) !';
      }
      renderStudentGamesPanel();
      return;
    }
    stuC4.turn = cur === 'R' ? 'Y' : 'R';
    stuC4.feedback = `<div class="sg-fb ok">✅ Jeton placé en colonne ${col + 1} !${q.explain ? ` <em>(${q.explain})</em>` : ''}</div>`;
  } else {
    stuGameBeep(220, 0.13);
    if (cur === 'R') logStuGameMistake(q, 'Puissance 4');
    stuC4.turn = cur === 'R' ? 'Y' : 'R';
    stuC4.feedback = `<div class="sg-fb err">❌ Raté ! Le jeton ne tombe pas. Réponse : <strong>${goodAns}</strong>.${q.explain ? `<br>💡 ${q.explain}` : ''}</div>`;
  }

  if (stuC4.opp === 'cpu' && stuC4.turn === 'Y' && !stuC4.winner) {
    runStuC4Cpu();
  } else {
    stuC4.status = stuC4.turn === 'R' ? '🔴 Tour de Joueur 1' : '🟡 Tour de Joueur 2';
    renderStudentGamesPanel();
  }
}

function runStuC4Cpu() {
  stuC4.cpuThinking = true;
  stuC4.status = '🤖 L’Ordinateur analyse le plateau et calcule...';
  renderStudentGamesPanel();
  stuC4.cpuTimer = setTimeout(() => {
    stuC4.cpuThinking = false;
    stuC4.cpuTimer = null;
    if (stuC4.winner || stuC4.turn !== 'Y') return;
    const ai = AI_LEVELS[stuC4.aiLevel] || AI_LEVELS.medium;
    const validCols = [];
    for (let c = 0; c < STU_C4_C; c++) if (findStuC4Row(c) !== -1) validCols.push(c);
    if (!validCols.length) return;

    const simWin = (col, sym) => {
      const r = findStuC4Row(col);
      if (r === -1) return false;
      stuC4.board[r][col] = sym;
      const w = checkStuC4Winner();
      stuC4.board[r][col] = null;
      return !!(w && w.winner === sym);
    };
    const givesOppWin = (col) => {
      const r = findStuC4Row(col);
      if (r <= 0) return false;
      stuC4.board[r][col] = 'Y';
      const bad = simWin(col, 'R');
      stuC4.board[r][col] = null;
      return bad;
    };

    let col = null;
    if (Math.random() < ai.smart) {
      col = validCols.find(c => simWin(c, 'Y'));
      if (col === undefined) col = validCols.find(c => simWin(c, 'R'));
      if (col === undefined) {
        const safeCols = validCols.filter(c => !givesOppWin(c));
        const pool = safeCols.length ? safeCols : validCols;
        const centerPref = [2, 3, 1, 4, 0, 5].filter(c => pool.includes(c));
        col = centerPref.length ? centerPref[0] : pool[0];
      }
    }
    if (col === null || col === undefined) col = validCols[Math.floor(Math.random() * validCols.length)];

    const cpuQ = genDuelQuestion(stuC4.theme, stuC4.diff);
    if (Math.random() < ai.acc) {
      const r = findStuC4Row(col);
      stuC4.board[r][col] = 'Y';
      stuGameBeep(460, 0.08);
      const res = checkStuC4Winner();
      if (res) {
        stuC4.winner = res.winner;
        stuC4.winCells = res.cells;
        if (res.winner === 'draw') {
          stuC4.valCode = recordStuGameOutcome('connect4', false, 15, stuC4.okCount, stuC4.totCount);
          stuC4.status = '🤝 Match nul ! (+15 XP)';
        } else {
          recordStuGameOutcome('connect4', false, 10, stuC4.okCount, stuC4.totCount);
          stuC4.status = `🤖 PUISSANCE 4 pour l’Ordinateur (${ai.label}) ! Revanche ?`;
        }
        renderStudentGamesPanel();
        return;
      }
      stuC4.turn = 'R';
      stuC4.feedback = `<div class="sg-fb ai">🤖 L’Ordinateur réussit <em>(${cpuQ.cat})</em> et lâche son jeton en <strong>colonne ${col + 1}</strong> !</div>`;
      stuC4.status = '🔴 À toi de jouer !';
    } else {
      stuC4.turn = 'R';
      stuGameBeep(680, 0.08);
      stuC4.feedback = `<div class="sg-fb ok">🎉 L’Ordinateur s’est trompé sur son calcul <em>(${cpuQ.cat})</em> : aucun jeton posé ! À toi !</div>`;
      stuC4.status = '🔴 L’Ordinateur a raté ! À toi !';
    }
    renderStudentGamesPanel();
  }, 850);
}

function renderStuC4Html() {
  let right = '';
  if (stuC4.winner) {
    right = `
      <div class="sg-end-card">
        <div style="font-size:2.6rem;">${stuC4.winner === 'R' ? '🏆' : (stuC4.winner === 'draw' ? '🤝' : '🤖')}</div>
        <div style="font-size:1.15rem; font-weight:900;">${stuC4.status}</div>
        <div style="font-size:0.86rem; color:#475569; font-weight:700;">Tes calculs justes : ${stuC4.okCount} / ${stuC4.totCount}</div>
        ${stuC4.valCode ? `<div class="auto-code-box">${escapeHtml(stuC4.valCode)}</div><button type="button" class="btn btn-secondary" id="btnCopyC4Code" onclick="copyStuGameCode('${escapeHtml(stuC4.valCode)}','Puissance 4 Maths','btnCopyC4Code')">📋 Copier mon code (Pronote)</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="resetStuC4()">🔄 Rejouer</button>
      </div>`;
  } else if (stuC4.q) {
    right = `
      <div class="sg-q-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="passport-pill">Colonne ${stuC4.selCol + 1}</span>
          <span class="passport-pill" style="background:#eef2ff; color:#3730a3;">${stuC4.q.cat}</span>
        </div>
        <div class="sg-q-text">${stuC4.q.q}</div>
        <div class="sg-opts-grid">
          ${stuC4.q.options.map((o, i) => `<button type="button" class="sg-opt-btn" onclick="answerStuC4(${i})">${o}</button>`).join('')}
        </div>
      </div>`;
  } else {
    right = `
      <div class="sg-idle-card">
        <div style="font-size:2.2rem;">${stuC4.cpuThinking ? '🤖' : (stuC4.turn === 'R' ? '🔴' : '🟡')}</div>
        <div style="font-size:1.05rem; font-weight:900; color:#0f172a;">${stuC4.status}</div>
        ${stuC4.feedback}
        <div style="font-size:0.82rem; color:#64748b; font-weight:600;">Clique sur une colonne : réponds juste pour faire tomber ton jeton et aligner 4 pions !</div>
      </div>`;
  }

  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="stuC4.opp=this.value; resetStuC4();">
          <option value="cpu" ${stuC4.opp === 'cpu' ? 'selected' : ''}>🤖 Contre l'Ordinateur</option>
          <option value="2p" ${stuC4.opp === '2p' ? 'selected' : ''}>👥 2 joueurs</option>
        </select>
        ${stuC4.opp === 'cpu' ? `
          <select class="auto-select" onchange="stuC4.aiLevel=this.value; resetStuC4();">
            ${Object.values(AI_LEVELS).map(l => `<option value="${l.id}" ${stuC4.aiLevel === l.id ? 'selected' : ''}>IA : ${l.label}</option>`).join('')}
          </select>` : ''}
        <select class="auto-select" style="max-width:210px;" onchange="stuC4.theme=this.value; resetStuC4();">${getStuThemeOptionsHtml(stuC4.theme)}</select>
        <select class="auto-select" onchange="stuC4.diff=Number(this.value);">
          <option value="0" ${stuC4.diff === 0 ? 'selected' : ''}>🔀 Mixte</option>
          <option value="1" ${stuC4.diff === 1 ? 'selected' : ''}>⭐ Découv.</option>
          <option value="2" ${stuC4.diff === 2 ? 'selected' : ''}>⭐⭐ 4e</option>
          <option value="3" ${stuC4.diff === 3 ? 'selected' : ''}>⭐⭐⭐ Défi</option>
        </select>
      </div>
      <button type="button" class="btn btn-secondary" onclick="resetStuC4()">↺ Zéro</button>
    </div>
    <div class="sg-split">
      <div class="sg-c4-wrap">
        <div class="sg-c4-btns">
          ${Array.from({ length: STU_C4_C }, (_, c) => `<button type="button" class="sg-c4-drop ${stuC4.selCol === c ? 'sel' : ''}" ${(findStuC4Row(c) === -1 || stuC4.winner || stuC4.q || stuC4.cpuThinking) ? 'disabled' : ''} onclick="clickStuC4Col(${c})">⬇ ${c + 1}</button>`).join('')}
        </div>
        <div class="sg-c4-board">
          ${stuC4.board.map((row, r) => row.map((cell, c) => {
            const win = stuC4.winCells.includes(`${r},${c}`);
            const cls = cell === 'R' ? 'tok-r' : (cell === 'Y' ? 'tok-y' : 'tok-e');
            return `<div class="sg-c4-slot ${cls} ${win ? 'tok-w' : ''}" onclick="${(!stuC4.winner && !stuC4.q && !stuC4.cpuThinking && findStuC4Row(c) !== -1) ? `clickStuC4Col(${c})` : ''}"></div>`;
          }).join('')).join('')}
        </div>
      </div>
      <div>${right}</div>
    </div>`;
}

/* ==========================================================================
 * JEU 3 : 🚢 BATAILLE NAVALE DANS LE REPÈRE (-3..+3 — 🤖 vs IA 2 GRILLES / SOLO)
 * ========================================================================== */
const stuBn = {
  theme: 'mix',
  diff: 0,
  mode: 'cpu', // 'cpu' (2 grilles) | 'solo'
  aiLevel: 'medium',
  aiShips: [],
  myShips: [],
  myShots: {},  // { 'x,y': 'hit'|'miss' } sur la grille de l'IA
  aiShots: {},  // { 'x,y': 'hit'|'miss' } sur ma grille
  selCoord: null,
  tx: 0, ty: 0,
  q: null,
  cpuThinking: false,
  cpuTimer: null,
  winner: null, // 'player' | 'cpu'
  feedback: '',
  status: '🎯 Choisis une coordonnée (x ; y) sur la grille de l’Ordinateur !',
  okCount: 0,
  totCount: 0,
  valCode: ''
};

function genStuFleet() {
  const specs = [{ name: 'Porte-avions (3)', len: 3 }, { name: 'Croiseur A (2)', len: 2 }, { name: 'Croiseur B (2)', len: 2 }, { name: 'Torpilleur (1)', len: 1 }];
  const occ = new Set(), ships = [];
  for (const s of specs) {
    for (let t = 0; t < 200; t++) {
      const horiz = Math.random() < 0.5;
      const x0 = Math.floor(Math.random() * (horiz ? (7 - s.len + 1) : 7)) - 3;
      const y0 = Math.floor(Math.random() * (horiz ? 7 : (7 - s.len + 1))) - 3 + (horiz ? 0 : s.len - 1);
      const cells = [];
      let ok = true;
      for (let k = 0; k < s.len; k++) {
        const cx = horiz ? x0 + k : x0, cy = horiz ? y0 : y0 - k;
        const key = `${cx},${cy}`;
        if (cx < -3 || cx > 3 || cy < -3 || cy > 3 || occ.has(key)) { ok = false; break; }
        cells.push(key);
      }
      if (ok) { cells.forEach(k => occ.add(k)); ships.push({ name: s.name, cells, sunk: false }); break; }
    }
  }
  return ships;
}

function fmtStuCoord(x, y) {
  return `(${x < 0 ? '−' + Math.abs(x) : x} ; ${y < 0 ? '−' + Math.abs(y) : y})`;
}

function resetStuBn() {
  if (stuBn.cpuTimer) { clearTimeout(stuBn.cpuTimer); stuBn.cpuTimer = null; }
  stuBn.aiShips = genStuFleet();
  stuBn.myShips = genStuFleet();
  stuBn.myShots = {};
  stuBn.aiShots = {};
  stuBn.selCoord = null;
  stuBn.q = null;
  stuBn.cpuThinking = false;
  stuBn.winner = null;
  stuBn.feedback = '';
  stuBn.okCount = 0;
  stuBn.totCount = 0;
  stuBn.valCode = '';
  stuBn.status = stuBn.mode === 'cpu'
    ? '🎯 Vise une coordonnée (x ; y) sur la grille de l’Ordinateur !'
    : '🎯 Mode Solo : coule les 4 navires cachés en un minimum de tirs !';
  renderStudentGamesPanel();
}

function clickStuBnCell(x, y) {
  if (stuBn.winner || stuBn.q || stuBn.cpuThinking) return;
  const key = `${x},${y}`;
  if (stuBn.myShots[key]) return;
  stuBn.tx = x; stuBn.ty = y;
  stuBn.selCoord = key;
  stuBn.q = genDuelQuestion(stuBn.theme, stuBn.diff);
  stuBn.feedback = '';
  stuGameBeep(520, 0.06);
  renderStudentGamesPanel();
}

function answerStuBn(optIdx) {
  if (!stuBn.q || stuBn.winner) return;
  const q = stuBn.q;
  const isRight = optIdx === q.correctIdx;
  const goodAns = q.options[q.correctIdx];
  const key = stuBn.selCoord;
  const cTxt = fmtStuCoord(stuBn.tx, stuBn.ty);
  stuBn.q = null;
  stuBn.selCoord = null;
  stuBn.totCount++;
  if (isRight) stuBn.okCount++;

  if (!isRight) {
    stuGameBeep(220, 0.13);
    logStuGameMistake(q, 'Bataille Navale');
    stuBn.feedback = `<div class="sg-fb err">❌ Tir en ${cTxt} annulé ! Bonne réponse : <strong>${goodAns}</strong>.${q.explain ? `<br>💡 ${q.explain}` : ''}</div>`;
    if (stuBn.mode === 'cpu') { runStuBnCpu(); return; }
    renderStudentGamesPanel();
    return;
  }

  const hitShip = stuBn.aiShips.find(s => s.cells.includes(key));
  if (hitShip) {
    stuBn.myShots[key] = 'hit';
    const sunk = hitShip.cells.every(c => stuBn.myShots[c] === 'hit');
    if (sunk) hitShip.sunk = true;
    stuGameBeep(sunk ? 900 : 760, 0.12);
    if (stuBn.aiShips.every(s => s.sunk)) {
      stuBn.winner = 'player';
      const ai = AI_LEVELS[stuBn.aiLevel] || AI_LEVELS.medium;
      const xp = stuBn.mode === 'cpu' ? ai.xpWin + 15 : 45;
      stuBn.valCode = recordStuGameOutcome('battleship', true, xp, stuBn.okCount, stuBn.totCount);
      stuBn.status = `🏆 FLOTTE ADVERSE COULÉE ! Victoire (+${xp} XP) !`;
      stuBn.feedback = `<div class="sg-fb ok">🔥 Touché coulé en ${cTxt} ! Tous les navires ennemis sont détruits !</div>`;
      renderStudentGamesPanel();
      return;
    }
    stuBn.feedback = `<div class="sg-fb ok">${sunk ? `🔥 TOUCHÉ COULÉ en ${cTxt} (${hitShip.name}) ! Tu rejoues !` : `💥 TOUCHÉ en ${cTxt} ! Tu rejoues !`}</div>`;
    stuBn.status = '💥 Bien joué ! Tire à nouveau dans le repère !';
    renderStudentGamesPanel();
  } else {
    stuBn.myShots[key] = 'miss';
    stuGameBeep(380, 0.09);
    stuBn.feedback = `<div class="sg-fb">🌊 Plouf ! À l'eau en ${cTxt}.</div>`;
    if (stuBn.mode === 'cpu') { runStuBnCpu(); return; }
    renderStudentGamesPanel();
  }
}

function runStuBnCpu() {
  stuBn.cpuThinking = true;
  stuBn.status = '🤖 L’Ordinateur vise une coordonnée sur ta flotte...';
  renderStudentGamesPanel();
  stuBn.cpuTimer = setTimeout(() => {
    stuBn.cpuThinking = false;
    stuBn.cpuTimer = null;
    if (stuBn.winner) return;
    const ai = AI_LEVELS[stuBn.aiLevel] || AI_LEVELS.medium;

    // Mode chasse intelligente autour des cases déjà touchées non coulées !
    const huntCands = [];
    if (Math.random() < ai.smart) {
      for (const s of stuBn.myShips) {
        if (s.sunk) continue;
        for (const cKey of s.cells) {
          if (stuBn.aiShots[cKey] === 'hit') {
            const [hx, hy] = cKey.split(',').map(Number);
            [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
              const nx = hx + dx, ny = hy + dy;
              const nk = `${nx},${ny}`;
              if (nx >= -3 && nx <= 3 && ny >= -3 && ny <= 3 && !stuBn.aiShots[nk]) huntCands.push([nx, ny]);
            });
          }
        }
      }
    }
    let tx, ty;
    if (huntCands.length) {
      [tx, ty] = huntCands[Math.floor(Math.random() * huntCands.length)];
    } else {
      const avail = [];
      for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) if (!stuBn.aiShots[`${x},${y}`]) avail.push([x, y]);
      if (!avail.length) return;
      [tx, ty] = avail[Math.floor(Math.random() * avail.length)];
    }
    const key = `${tx},${ty}`;
    const cTxt = fmtStuCoord(tx, ty);

    if (Math.random() >= ai.acc) {
      stuBn.feedback = `<div class="sg-fb ok">🎉 L’Ordinateur visait ${cTxt} mais s’est trompé sur son calcul ! Tir annulé !</div>`;
      stuBn.status = '🎯 À toi de tirer sur la grille de l’Ordinateur !';
      renderStudentGamesPanel();
      return;
    }

    const hitMe = stuBn.myShips.find(s => s.cells.includes(key));
    if (hitMe) {
      stuBn.aiShots[key] = 'hit';
      const sunk = hitMe.cells.every(c => stuBn.aiShots[c] === 'hit');
      if (sunk) hitMe.sunk = true;
      stuGameBeep(260, 0.14);
      if (stuBn.myShips.every(s => s.sunk)) {
        stuBn.winner = 'cpu';
        recordStuGameOutcome('battleship', false, 15, stuBn.okCount, stuBn.totCount);
        stuBn.status = `🤖 L’Ordinateur (${ai.label}) a coulé toute ta flotte ! Revanche ?`;
        renderStudentGamesPanel();
        return;
      }
      stuBn.feedback = `<div class="sg-fb err">💥 L’Ordinateur a touché ta flotte en <strong>${cTxt}</strong>${sunk ? ` (${hitMe.name} coulé !)` : ''} !</div>`;
    } else {
      stuBn.aiShots[key] = 'miss';
      stuBn.feedback = `<div class="sg-fb ai">🌊 L’Ordinateur tire en <strong>${cTxt}</strong> : à l'eau ! À toi !</div>`;
    }
    stuBn.status = '🎯 À toi de jouer : vise une coordonnée (x ; y) !';
    renderStudentGamesPanel();
  }, 850);
}

function renderStuBnGrid(isEnemy) {
  const ys = [3, 2, 1, 0, -1, -2, -3], xs = [-3, -2, -1, 0, 1, 2, 3];
  const ships = isEnemy ? stuBn.aiShips : stuBn.myShips;
  const shots = isEnemy ? stuBn.myShots : stuBn.aiShots;
  const shipSet = new Set(ships.flatMap(s => s.cells));
  return `
    <div class="sg-bn-grid ${isEnemy ? 'is-enemy' : 'is-mine'}">
      <div class="sg-bn-corner">y\\x</div>
      ${xs.map(x => `<div class="sg-bn-hdr ${x === 0 ? 'zero' : ''}">${x < 0 ? '−' + Math.abs(x) : x}</div>`).join('')}
      ${ys.map(y => `
        <div class="sg-bn-hdr ${y === 0 ? 'zero' : ''}">${y < 0 ? '−' + Math.abs(y) : y}</div>
        ${xs.map(x => {
          const k = `${x},${y}`;
          const st = shots[k];
          const hasS = shipSet.has(k);
          const isSel = isEnemy && stuBn.selCoord === k;
          let cls = 'sg-bn-cell';
          if (x === 0 || y === 0) cls += ' axis';
          if (st === 'hit') cls += ' hit';
          else if (st === 'miss') cls += ' miss';
          else if ((!isEnemy || stuBn.winner) && hasS) cls += ' ship';
          if (isSel) cls += ' sel';
          const icon = st === 'hit' ? '💥' : (st === 'miss' ? '•' : ((!isEnemy || stuBn.winner) && hasS ? '🚢' : (x === 0 && y === 0 ? 'O' : '')));
          return isEnemy
            ? `<button type="button" class="${cls}" ${(st || stuBn.winner || stuBn.q || stuBn.cpuThinking) ? 'disabled' : ''} onclick="clickStuBnCell(${x},${y})" title="Tirer en ${fmtStuCoord(x, y)}">${icon}</button>`
            : `<div class="${cls}">${icon}</div>`;
        }).join('')}
      `).join('')}
    </div>`;
}

function renderStuBnHtml() {
  if (!stuBn.aiShips.length) { stuBn.aiShips = genStuFleet(); stuBn.myShips = genStuFleet(); }
  const aiSunk = stuBn.aiShips.filter(s => s.sunk).length;
  const mySunk = stuBn.myShips.filter(s => s.sunk).length;
  const canReplace = Object.keys(stuBn.myShots).length === 0 && Object.keys(stuBn.aiShots).length === 0 && !stuBn.q;

  let actionBox = '';
  if (stuBn.winner) {
    actionBox = `
      <div class="sg-end-card">
        <div style="font-size:2.4rem;">${stuBn.winner === 'player' ? '🏆' : '🤖'}</div>
        <div style="font-size:1.1rem; font-weight:900;">${stuBn.status}</div>
        ${stuBn.valCode ? `<div class="auto-code-box">${escapeHtml(stuBn.valCode)}</div><button type="button" class="btn btn-secondary" id="btnCopyBnCode" onclick="copyStuGameCode('${escapeHtml(stuBn.valCode)}','Bataille Navale Repère','btnCopyBnCode')">📋 Copier mon code (Pronote)</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="resetStuBn()">🔄 Nouvelle bataille</button>
      </div>`;
  } else if (stuBn.q) {
    actionBox = `
      <div class="sg-q-card">
        <div style="display:flex; justify-content:space-between; gap:6px; flex-wrap:wrap;">
          <span class="passport-pill">🎯 Tir en ${fmtStuCoord(stuBn.tx, stuBn.ty)}</span>
          <span class="passport-pill" style="background:#eef2ff; color:#3730a3;">${stuBn.q.cat}</span>
        </div>
        <div class="sg-q-text">${stuBn.q.q}</div>
        <div class="sg-opts-grid">
          ${stuBn.q.options.map((o, i) => `<button type="button" class="sg-opt-btn" onclick="answerStuBn(${i})">${o}</button>`).join('')}
        </div>
      </div>`;
  } else {
    actionBox = `<div class="sg-idle-card" style="padding:12px;"><div style="font-weight:900; font-size:0.96rem;">${stuBn.status}</div>${stuBn.feedback}</div>`;
  }

  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="stuBn.mode=this.value; resetStuBn();">
          <option value="cpu" ${stuBn.mode === 'cpu' ? 'selected' : ''}>🤖 Contre l'Ordinateur (2 repères)</option>
          <option value="solo" ${stuBn.mode === 'solo' ? 'selected' : ''}>🎯 Mode Solo</option>
        </select>
        ${stuBn.mode === 'cpu' ? `
          <select class="auto-select" onchange="stuBn.aiLevel=this.value; resetStuBn();">
            ${Object.values(AI_LEVELS).map(l => `<option value="${l.id}" ${stuBn.aiLevel === l.id ? 'selected' : ''}>IA : ${l.label}</option>`).join('')}
          </select>` : ''}
        <select class="auto-select" style="max-width:205px;" onchange="stuBn.theme=this.value; resetStuBn();">${getStuThemeOptionsHtml(stuBn.theme)}</select>
      </div>
      <div class="sg-bar-group">
        ${stuBn.mode === 'cpu' && canReplace ? `<button type="button" class="btn btn-secondary" onclick="stuBn.myShips=genStuFleet(); renderStudentGamesPanel();">🔀 Replacer ma flotte</button>` : ''}
        <button type="button" class="btn btn-secondary" onclick="resetStuBn()">↺ Nouveau</button>
      </div>
    </div>
    ${actionBox}
    <div class="sg-bn-boards ${stuBn.mode === 'solo' ? 'single' : ''}">
      <div class="sg-bn-box">
        <div class="sg-bn-title">🎯 Grille de l'Ordinateur — Clique pour tirer (Coulés : ${aiSunk}/4)</div>
        ${renderStuBnGrid(true)}
      </div>
      ${stuBn.mode === 'cpu' ? `
        <div class="sg-bn-box">
          <div class="sg-bn-title">🛡️ Ma flotte dans le repère (Coulés : ${mySunk}/4)</div>
          ${renderStuBnGrid(false)}
        </div>` : ''}
    </div>`;
}

/* ==========================================================================
 * JEU 4 : ⚔️ DUEL CHRONO CONTRE L'ORDINATEUR (TEMPS RÉEL)
 * ========================================================================== */
const stuDuelAi = {
  phase: 'setup', // 'setup' | 'playing' | 'done'
  theme: 'mix',
  diff: 0,
  aiLevel: 'medium',
  totalQ: 7,
  questions: [],
  idx: 0,
  pScore: 0,
  cpuScore: 0,
  pOk: 0,
  pLocked: false,
  cpuLocked: false,
  pChoice: null,
  resolved: false,
  qStart: 0,
  cpuDelayMs: 5000,
  cpuPct: 0,
  cpuTimer: null,
  barInterval: null,
  nextTimer: null,
  roundMsg: '',
  valCode: ''
};

function startStuDuelAi() {
  stopAllStuGameTimers();
  stuDuelAi.questions = Array.from({ length: stuDuelAi.totalQ }, () => genDuelQuestion(stuDuelAi.theme, stuDuelAi.diff));
  stuDuelAi.idx = 0;
  stuDuelAi.pScore = 0;
  stuDuelAi.cpuScore = 0;
  stuDuelAi.pOk = 0;
  stuDuelAi.valCode = '';
  stuDuelAi.phase = 'playing';
  launchStuDuelRound();
}

function launchStuDuelRound() {
  stopAllStuGameTimers();
  const ai = AI_LEVELS[stuDuelAi.aiLevel] || AI_LEVELS.medium;
  stuDuelAi.pLocked = false;
  stuDuelAi.cpuLocked = false;
  stuDuelAi.pChoice = null;
  stuDuelAi.resolved = false;
  stuDuelAi.qStart = Date.now();
  stuDuelAi.cpuDelayMs = ai.duelMin + Math.floor(Math.random() * (ai.duelMax - ai.duelMin));
  stuDuelAi.cpuPct = 0;
  stuDuelAi.roundMsg = '⚡ Réponds juste avant l’Ordinateur pour marquer les points !';
  renderStudentGamesPanel();

  stuDuelAi.barInterval = setInterval(() => {
    if (stuDuelAi.resolved || stuDuelAi.cpuLocked) return;
    const elap = Date.now() - stuDuelAi.qStart;
    stuDuelAi.cpuPct = Math.min(100, Math.round((elap / stuDuelAi.cpuDelayMs) * 100));
    const bar = document.getElementById('stuDuelAiBar');
    if (bar) bar.style.width = `${stuDuelAi.cpuPct}%`;
  }, 80);

  stuDuelAi.cpuTimer = setTimeout(() => {
    if (stuDuelAi.resolved || stuDuelAi.cpuLocked) return;
    stuDuelAi.cpuLocked = true;
    const aiOk = Math.random() < ai.acc;
    if (aiOk) {
      const bonus = Math.max(0, Math.round((10 - stuDuelAi.cpuDelayMs / 1000) * 10));
      const pts = 100 + bonus;
      stuDuelAi.cpuScore += pts;
      stuDuelAi.resolved = true;
      stopAllStuGameTimers();
      stuDuelAi.roundMsg = `🤖 L’Ordinateur a été plus rapide (+${pts} pts) ! Réponse : <strong>${stuDuelAi.questions[stuDuelAi.idx].options[stuDuelAi.questions[stuDuelAi.idx].correctIdx]}</strong>`;
      stuGameBeep(300, 0.12);
      renderStudentGamesPanel();
      stuDuelAi.nextTimer = setTimeout(advanceStuDuelRound, 1550);
    } else if (stuDuelAi.pLocked) {
      stuDuelAi.resolved = true;
      stopAllStuGameTimers();
      stuDuelAi.roundMsg = `❌ Personne ne marque ! Bonne réponse : <strong>${stuDuelAi.questions[stuDuelAi.idx].options[stuDuelAi.questions[stuDuelAi.idx].correctIdx]}</strong>`;
      renderStudentGamesPanel();
      stuDuelAi.nextTimer = setTimeout(advanceStuDuelRound, 1550);
    } else {
      stuDuelAi.roundMsg = '🎉 L’Ordinateur s’est trompé ! Tu as tout le temps pour prendre les points !';
      renderStudentGamesPanel();
    }
  }, stuDuelAi.cpuDelayMs);
}

function answerStuDuelAi(optIdx) {
  if (stuDuelAi.phase !== 'playing' || stuDuelAi.resolved || stuDuelAi.pLocked) return;
  stuDuelAi.pLocked = true;
  stuDuelAi.pChoice = optIdx;
  const q = stuDuelAi.questions[stuDuelAi.idx];
  const isRight = optIdx === q.correctIdx;

  if (isRight) {
    const sec = Math.max(0.2, (Date.now() - stuDuelAi.qStart) / 1000);
    const bonus = Math.max(0, Math.round((10 - sec) * 10));
    const pts = 100 + bonus;
    stuDuelAi.pScore += pts;
    stuDuelAi.pOk++;
    stuDuelAi.resolved = true;
    stopAllStuGameTimers();
    stuDuelAi.roundMsg = `✅ +${pts} pts (${sec.toFixed(1).replace('.', ',')} s • +${bonus} ⚡) !${q.explain ? ` <em>${q.explain}</em>` : ''}`;
    stuGameBeep(820, 0.12);
    renderStudentGamesPanel();
    stuDuelAi.nextTimer = setTimeout(advanceStuDuelRound, 1450);
  } else {
    stuGameBeep(220, 0.12);
    logStuGameMistake(q, 'Duel Chrono vs IA');
    if (stuDuelAi.cpuLocked) {
      stuDuelAi.resolved = true;
      stopAllStuGameTimers();
      stuDuelAi.roundMsg = `❌ Raté ! Réponse : <strong>${q.options[q.correctIdx]}</strong>.${q.explain ? ` 💡 ${q.explain}` : ''}`;
      renderStudentGamesPanel();
      stuDuelAi.nextTimer = setTimeout(advanceStuDuelRound, 1550);
    } else {
      stuDuelAi.roundMsg = '❌ Raté ! L’Ordinateur tente sa chance...';
      renderStudentGamesPanel();
    }
  }
}

function advanceStuDuelRound() {
  stuDuelAi.nextTimer = null;
  if (stuDuelAi.idx < stuDuelAi.questions.length - 1) {
    stuDuelAi.idx++;
    launchStuDuelRound();
  } else {
    stopAllStuGameTimers();
    stuDuelAi.phase = 'done';
    const won = stuDuelAi.pScore >= stuDuelAi.cpuScore;
    const ai = AI_LEVELS[stuDuelAi.aiLevel] || AI_LEVELS.medium;
    const xp = won ? ai.xpWin : Math.max(15, stuDuelAi.pOk * 5);
    stuDuelAi.valCode = recordStuGameOutcome('duel', won, xp, stuDuelAi.pOk, stuDuelAi.totalQ);
    if (won) stuGameBeep(940, 0.18);
    renderStudentGamesPanel();
  }
}

function renderStuDuelAiHtml() {
  const ai = AI_LEVELS[stuDuelAi.aiLevel] || AI_LEVELS.medium;
  if (stuDuelAi.phase === 'setup') {
    return `
      <div class="sg-end-card" style="max-width:680px; margin:0 auto;">
        <div style="font-size:2.4rem;">⚔️</div>
        <div style="font-size:1.25rem; font-weight:900; color:#1e1b4b;">Duel Chrono contre l'Ordinateur</div>
        <div style="font-size:0.88rem; color:#475569; font-weight:600;">Réponds juste plus vite que le robot ! Chaque manche rapporte <strong>100 pts + bonus rapidité</strong>.</div>
        <div class="sg-bar-group" style="justify-content:center; margin-top:6px;">
          <select class="auto-select" onchange="stuDuelAi.aiLevel=this.value; renderStudentGamesPanel();">
            ${Object.values(AI_LEVELS).map(l => `<option value="${l.id}" ${stuDuelAi.aiLevel === l.id ? 'selected' : ''}>Adversaire IA : ${l.label}</option>`).join('')}
          </select>
          <select class="auto-select" style="max-width:225px;" onchange="stuDuelAi.theme=this.value;">${getStuThemeOptionsHtml(stuDuelAi.theme)}</select>
          <select class="auto-select" onchange="stuDuelAi.totalQ=Number(this.value);">
            ${[5, 7, 10].map(n => `<option value="${n}" ${stuDuelAi.totalQ === n ? 'selected' : ''}>${n} questions</option>`).join('')}
          </select>
        </div>
        <button type="button" class="btn btn-primary" style="padding:12px 28px; font-size:1.05rem; margin-top:6px;" onclick="startStuDuelAi()">⚔️ Lancer le Duel vs IA !</button>
      </div>`;
  }
  if (stuDuelAi.phase === 'done') {
    const won = stuDuelAi.pScore >= stuDuelAi.cpuScore;
    return `
      <div class="sg-end-card" style="max-width:660px; margin:0 auto;">
        <div style="font-size:2.8rem;">${won ? '🏆' : '🤖'}</div>
        <div style="font-size:1.3rem; font-weight:900; color:${won ? '#15803d' : '#1e1b4b'};">${won ? `VICTOIRE contre l’Ordinateur (${ai.label}) !` : `L’Ordinateur (${ai.label}) l’emporte de peu !`}</div>
        <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center; font-size:1.05rem; font-weight:900;">
          <span class="passport-pill" style="background:#dbeafe; color:#1d4ed8;">👤 Toi : ${stuDuelAi.pScore} pts (${stuDuelAi.pOk}/${stuDuelAi.totalQ})</span>
          <span class="passport-pill" style="background:#f3e8ff; color:#7e22ce;">🤖 Ordinateur : ${stuDuelAi.cpuScore} pts</span>
        </div>
        ${stuDuelAi.valCode ? `<div class="auto-code-box">${escapeHtml(stuDuelAi.valCode)}</div><button type="button" class="btn btn-secondary" id="btnCopyDuelCode" onclick="copyStuGameCode('${escapeHtml(stuDuelAi.valCode)}','Duel Chrono vs IA','btnCopyDuelCode')">📋 Copier mon code (Pronote)</button>` : ''}
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn btn-primary" onclick="startStuDuelAi()">🔄 Revanche immédiate</button>
          <button type="button" class="btn btn-secondary" onclick="stuDuelAi.phase='setup'; renderStudentGamesPanel();">⚙️ Changer réglages</button>
        </div>
      </div>`;
  }
  const q = stuDuelAi.questions[stuDuelAi.idx];
  return `
    <div style="max-width:740px; margin:0 auto; display:flex; flex-direction:column; gap:12px;">
      <div class="sg-bar">
        <span class="passport-pill" style="background:#dbeafe; color:#1d4ed8; font-size:0.92rem;">👤 Toi : <strong>${stuDuelAi.pScore}</strong></span>
        <span class="passport-pill">Manche <strong>${stuDuelAi.idx + 1} / ${stuDuelAi.totalQ}</strong></span>
        <span class="passport-pill" style="background:#f3e8ff; color:#7e22ce; font-size:0.92rem;">🤖 IA (${ai.label}) : <strong>${stuDuelAi.cpuScore}</strong></span>
        <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="stopAllStuGameTimers(); stuDuelAi.phase='setup'; renderStudentGamesPanel();">✕ Quitter</button>
      </div>
      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:8px 12px;">
        <div style="display:flex; justify-content:space-between; font-size:0.76rem; font-weight:800; color:#6b21a8; margin-bottom:4px;">
          <span>🤖 Réflexion de l'Ordinateur...</span><span>${stuDuelAi.cpuLocked ? 'Réponse envoyée !' : 'En cours'}</span>
        </div>
        <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
          <div id="stuDuelAiBar" style="height:100%; width:${stuDuelAi.cpuPct}%; background:linear-gradient(90deg,#9333ea,#ec4899); transition:width 0.08s linear;"></div>
        </div>
      </div>
      <div class="sg-q-card">
        <div style="font-size:0.78rem; font-weight:900; color:#4f46e5; text-transform:uppercase; text-align:center;">${q.cat}</div>
        <div class="sg-q-text">${q.q}</div>
        <div class="sg-opts-grid">
          ${q.options.map((o, i) => {
            let cls = 'sg-opt-btn';
            if (stuDuelAi.resolved && i === q.correctIdx) cls += ' ok';
            else if (stuDuelAi.pChoice === i && i !== q.correctIdx) cls += ' err';
            return `<button type="button" class="${cls}" ${(stuDuelAi.pLocked || stuDuelAi.resolved) ? 'disabled' : ''} onclick="answerStuDuelAi(${i})">${o}</button>`;
          }).join('')}
        </div>
        <div style="text-align:center; font-weight:800; font-size:0.9rem; color:#1e293b;">${stuDuelAi.roundMsg}</div>
      </div>
    </div>`;
}

/* ==========================================================================
 * JEU 5 : 🏔️ LA PYRAMIDE DES 4e (10 PALIERS ⭐→⭐⭐⭐ + 3 JOKERS)
 * ========================================================================== */
const STU_PYR_STEPS = [
  { step: 1, pts: '100', diff: 1 }, { step: 2, pts: '200', diff: 1 }, { step: 3, pts: '500', diff: 1, safe: true },
  { step: 4, pts: '1 000', diff: 2 }, { step: 5, pts: '2 000', diff: 2 }, { step: 6, pts: '5 000', diff: 2 },
  { step: 7, pts: '10 000', diff: 2, safe: true }, { step: 8, pts: '50 000', diff: 3 }, { step: 9, pts: '250 000', diff: 3 },
  { step: 10, pts: '1 000 000', diff: 3, summit: true }
];

const stuPyr = {
  theme: 'mix',
  lvl: 0,
  q: null,
  eliminated: [],
  hint: '',
  j5050: false,
  jHint: false,
  jSwap: false,
  answered: null,
  right: null,
  finished: false,
  won: false,
  valCode: ''
};

function startStuPyramid() {
  stuPyr.lvl = 0;
  stuPyr.j5050 = false;
  stuPyr.jHint = false;
  stuPyr.jSwap = false;
  stuPyr.finished = false;
  stuPyr.won = false;
  stuPyr.valCode = '';
  loadStuPyramidQ();
}

function loadStuPyramidQ() {
  const diff = STU_PYR_STEPS[stuPyr.lvl] ? STU_PYR_STEPS[stuPyr.lvl].diff : 2;
  stuPyr.q = genDuelQuestion(stuPyr.theme, diff);
  stuPyr.eliminated = [];
  stuPyr.hint = '';
  stuPyr.answered = null;
  stuPyr.right = null;
  renderStudentGamesPanel();
}

function useStuPyr5050() {
  if (stuPyr.j5050 || stuPyr.answered !== null || !stuPyr.q) return;
  stuPyr.j5050 = true;
  const wrongs = [0,1,2,3].filter(i => i !== stuPyr.q.correctIdx);
  stuPyr.eliminated = shuffle(wrongs).slice(0, 2);
  stuGameBeep(600, 0.08);
  renderStudentGamesPanel();
}

function useStuPyrHint() {
  if (stuPyr.jHint || stuPyr.answered !== null || !stuPyr.q) return;
  stuPyr.jHint = true;
  stuPyr.hint = stuPyr.q.explain ? `💡 Indice méthode : ${stuPyr.q.explain.split('=')[0].trim()}…` : `💡 Relis bien les signes et vérifie l'ordre de grandeur !`;
  stuGameBeep(660, 0.08);
  renderStudentGamesPanel();
}

function useStuPyrSwap() {
  if (stuPyr.jSwap || stuPyr.answered !== null) return;
  stuPyr.jSwap = true;
  stuGameBeep(540, 0.08);
  loadStuPyramidQ();
}

function answerStuPyramid(idx) {
  if (stuPyr.answered !== null || !stuPyr.q) return;
  stuPyr.answered = idx;
  stuPyr.right = idx === stuPyr.q.correctIdx;
  if (stuPyr.right) {
    stuGameBeep(820, 0.12);
    if (stuPyr.lvl >= 9) {
      stuPyr.finished = true;
      stuPyr.won = true;
      stuPyr.valCode = recordStuGameOutcome('pyramid', true, 100, 10, 10);
      stuGameBeep(980, 0.2);
    }
  } else {
    stuGameBeep(220, 0.16);
    logStuGameMistake(stuPyr.q, 'Pyramide des 4e');
    stuPyr.finished = true;
    const xp = stuPyr.lvl >= 7 ? 50 : (stuPyr.lvl >= 3 ? 25 : 10);
    stuPyr.valCode = recordStuGameOutcome('pyramid', stuPyr.lvl >= 3, xp, stuPyr.lvl, 10);
  }
  renderStudentGamesPanel();
}

function renderStuPyramidHtml() {
  if (!stuPyr.q) { startStuPyramid(); return ''; }
  const cur = STU_PYR_STEPS[stuPyr.lvl];
  const letters = ['A', 'B', 'C', 'D'];
  const diffTxt = cur.diff === 1 ? '⭐ Découverte' : (cur.diff === 2 ? '⭐⭐ 4e' : '⭐⭐⭐ Défi');

  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" style="max-width:220px;" onchange="stuPyr.theme=this.value; startStuPyramid();">${getStuThemeOptionsHtml(stuPyr.theme)}</select>
        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" ${stuPyr.j5050 || stuPyr.answered !== null ? 'disabled' : ''} onclick="useStuPyr5050()">✂️ 50/50</button>
        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" ${stuPyr.jHint || stuPyr.answered !== null ? 'disabled' : ''} onclick="useStuPyrHint()">💡 Indice</button>
        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" ${stuPyr.jSwap || stuPyr.answered !== null ? 'disabled' : ''} onclick="useStuPyrSwap()">🔄 Changer</button>
      </div>
      <button type="button" class="btn btn-primary" onclick="startStuPyramid()">↺ Nouvelle ascension</button>
    </div>
    <div class="sg-pyr-layout">
      <div class="sg-q-card">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
          <span class="passport-pill" style="background:#fef3c7; color:#92400e;">🏔️ Palier ${cur.step}/10 (${cur.pts} pts) • ${diffTxt}</span>
          <span class="passport-pill">${stuPyr.q.cat}</span>
        </div>
        ${stuPyr.hint ? `<div class="sg-fb ai">${stuPyr.hint}</div>` : ''}
        <div class="sg-q-text">${stuPyr.q.q}</div>
        <div class="sg-opts-grid">
          ${stuPyr.q.options.map((o, i) => {
            const elim = stuPyr.eliminated.includes(i);
            let cls = 'sg-opt-btn';
            if (stuPyr.answered !== null) {
              if (i === stuPyr.q.correctIdx) cls += ' ok';
              else if (i === stuPyr.answered) cls += ' err';
            }
            return `<button type="button" class="${cls}" ${(elim || stuPyr.answered !== null) ? 'disabled' : ''} style="${elim ? 'opacity:0.18;' : ''}" onclick="answerStuPyramid(${i})"><strong>${letters[i]}.</strong> ${o}</button>`;
          }).join('')}
        </div>
        ${stuPyr.answered !== null ? `
          <div class="sg-fb ${stuPyr.right ? 'ok' : 'err'}">
            ${stuPyr.won ? '🏆 SOMMET ATTEINT ! 1 000 000 pts (+100 XP) !'
              : (stuPyr.right ? `✅ Bravo ! Palier ${cur.step} validé !${stuPyr.q.explain ? ` <em>(${stuPyr.q.explain})</em>` : ''}`
                : `❌ Raté ! La bonne réponse était ${letters[stuPyr.q.correctIdx]} (${stuPyr.q.options[stuPyr.q.correctIdx]}).${stuPyr.q.explain ? ` 💡 ${stuPyr.q.explain}` : ''}`)}
          </div>
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
            ${stuPyr.right && !stuPyr.finished ? `<button type="button" class="btn btn-success" onclick="stuPyr.lvl++; loadStuPyramidQ();">⬆️ Palier suivant (${STU_PYR_STEPS[stuPyr.lvl + 1].pts} pts)</button>` : ''}
            ${stuPyr.finished && stuPyr.valCode ? `<span class="auto-code-box" style="margin:0; padding:6px 12px; font-size:0.86rem;">${escapeHtml(stuPyr.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyPyrCode" onclick="copyStuGameCode('${escapeHtml(stuPyr.valCode)}','Pyramide des 4e','btnCopyPyrCode')">📋 Copier code</button>` : ''}
            ${stuPyr.finished ? `<button type="button" class="btn btn-primary" onclick="startStuPyramid()">🔄 Recommencer</button>` : ''}
          </div>` : ''}
      </div>
      <div class="sg-pyr-ladder">
        ${[...STU_PYR_STEPS].reverse().map(st => {
          const isCur = st.step - 1 === stuPyr.lvl;
          const isDone = st.step - 1 < stuPyr.lvl || stuPyr.won;
          return `<div class="sg-pyr-step ${isCur ? 'cur' : ''} ${isDone ? 'done' : ''} ${st.safe || st.summit ? 'safe' : ''}"><span>${st.summit ? '🏆' : (st.safe ? '🛡️' : '•')} #${st.step}</span><strong>${st.pts}</strong></div>`;
        }).join('')}
      </div>
    </div>`;
}

/* ==========================================================================
 * JEU 6 : 🃏 MEMORY ÉQUIVALENCES (🤖 vs ORDINATEUR MÉMOIRE ADAPTATIVE / SOLO)
 * ========================================================================== */
const stuMemAi = {
  theme: 'mix',
  mode: 'cpu', // 'cpu' | 'solo'
  aiLevel: 'medium',
  pairCount: 6,
  cards: [],
  flipped: [],
  seenMap: {}, // { idx: pairId } mémoire de l'IA !
  lock: false,
  turn: 'player', // 'player' | 'cpu'
  pScore: 0,
  cpuScore: 0,
  moves: 0,
  cpuTimer: null,
  status: 'Retourne 2 cartes équivalentes !',
  won: false,
  valCode: ''
};

function initStuMemAi() {
  if (stuMemAi.cpuTimer) { clearTimeout(stuMemAi.cpuTimer); stuMemAi.cpuTimer = null; }
  const bank = (typeof STU_MEMORY_BANK !== 'undefined') ? STU_MEMORY_BANK : {};
  const pool = stuMemAi.theme === 'mix' ? Object.values(bank).flat() : [...(bank[stuMemAi.theme] || bank.fractions || [])];
  const chosen = [], seenL = new Set();
  for (const p of shuffle(pool)) {
    if (!seenL.has(p[0]) && !seenL.has(p[1])) { chosen.push(p); seenL.add(p[0]); seenL.add(p[1]); }
    if (chosen.length >= stuMemAi.pairCount) break;
  }
  stuMemAi.cards = shuffle(chosen.flatMap(([a, b], idx) => [
    { pairId: idx, label: a, matched: false },
    { pairId: idx, label: b, matched: false }
  ]));
  stuMemAi.flipped = [];
  stuMemAi.seenMap = {};
  stuMemAi.lock = false;
  stuMemAi.turn = 'player';
  stuMemAi.pScore = 0;
  stuMemAi.cpuScore = 0;
  stuMemAi.moves = 0;
  stuMemAi.won = false;
  stuMemAi.valCode = '';
  stuMemAi.status = stuMemAi.mode === 'cpu' ? '👤 À toi de commencer contre l’Ordinateur : retourne 2 cartes !' : '🎯 Retourne 2 cartes équivalentes !';
  renderStudentGamesPanel();
}

function flipStuMemAiCard(idx) {
  if (stuMemAi.lock || stuMemAi.won || stuMemAi.turn !== 'player') return;
  const c = stuMemAi.cards[idx];
  if (!c || c.matched || stuMemAi.flipped.includes(idx)) return;
  stuMemAi.flipped.push(idx);
  const ai = AI_LEVELS[stuMemAi.aiLevel] || AI_LEVELS.medium;
  if (Math.random() < ai.memRate) stuMemAi.seenMap[idx] = c.pairId;
  stuGameBeep(540, 0.05);
  renderStudentGamesPanel();

  if (stuMemAi.flipped.length === 2) {
    stuMemAi.lock = true;
    stuMemAi.moves++;
    const [i1, i2] = stuMemAi.flipped;
    const match = stuMemAi.cards[i1].pairId === stuMemAi.cards[i2].pairId;
    if (match) {
      setTimeout(() => {
        stuMemAi.cards[i1].matched = true;
        stuMemAi.cards[i2].matched = true;
        delete stuMemAi.seenMap[i1]; delete stuMemAi.seenMap[i2];
        stuMemAi.flipped = [];
        stuMemAi.lock = false;
        stuMemAi.pScore++;
        stuGameBeep(820, 0.1);
        if (stuMemAi.cards.every(x => x.matched)) finishStuMemAi();
        else { stuMemAi.status = '✅ Paire trouvée ! Tu rejoues !'; renderStudentGamesPanel(); }
      }, 450);
    } else {
      setTimeout(() => {
        stuMemAi.flipped = [];
        stuMemAi.lock = false;
        if (stuMemAi.mode === 'cpu') {
          stuMemAi.turn = 'cpu';
          runStuMemAiCpuTurn();
        } else {
          stuMemAi.status = 'Continue, tu vas les retrouver !';
          renderStudentGamesPanel();
        }
      }, 850);
    }
  }
}

function runStuMemAiCpuTurn() {
  if (stuMemAi.won || stuMemAi.turn !== 'cpu') return;
  stuMemAi.lock = true;
  stuMemAi.status = '🤖 L’Ordinateur réfléchit...';
  renderStudentGamesPanel();
  stuMemAi.cpuTimer = setTimeout(() => {
    stuMemAi.cpuTimer = null;
    const avail = stuMemAi.cards.map((c, i) => (!c.matched ? i : -1)).filter(i => i !== -1);
    if (avail.length < 2) { stuMemAi.lock = false; return; }
    // Cherche une paire connue dans seenMap
    const byPid = {};
    for (const i of avail) {
      const pid = stuMemAi.seenMap[i];
      if (pid !== undefined) {
        if (!byPid[pid]) byPid[pid] = [];
        byPid[pid].push(i);
      }
    }
    let pickPair = null;
    for (const arr of Object.values(byPid)) if (arr.length >= 2) { pickPair = [arr[0], arr[1]]; break; }

    let i1, i2;
    if (pickPair) {
      [i1, i2] = pickPair;
    } else {
      const unseen = avail.filter(i => stuMemAi.seenMap[i] === undefined);
      i1 = unseen.length ? unseen[Math.floor(Math.random() * unseen.length)] : avail[Math.floor(Math.random() * avail.length)];
      const pid1 = stuMemAi.cards[i1].pairId;
      const knownMatch = avail.find(i => i !== i1 && stuMemAi.seenMap[i] === pid1);
      if (knownMatch !== undefined) i2 = knownMatch;
      else {
        const rest = avail.filter(i => i !== i1);
        i2 = rest[Math.floor(Math.random() * rest.length)];
      }
    }

    const ai = AI_LEVELS[stuMemAi.aiLevel] || AI_LEVELS.medium;
    if (Math.random() < ai.memRate) stuMemAi.seenMap[i1] = stuMemAi.cards[i1].pairId;
    if (Math.random() < ai.memRate) stuMemAi.seenMap[i2] = stuMemAi.cards[i2].pairId;
    stuMemAi.flipped = [i1, i2];
    renderStudentGamesPanel();

    const match = stuMemAi.cards[i1].pairId === stuMemAi.cards[i2].pairId;
    stuMemAi.cpuTimer = setTimeout(() => {
      stuMemAi.cpuTimer = null;
      if (match) {
        stuMemAi.cards[i1].matched = true;
        stuMemAi.cards[i2].matched = true;
        delete stuMemAi.seenMap[i1]; delete stuMemAi.seenMap[i2];
        stuMemAi.flipped = [];
        stuMemAi.cpuScore++;
        stuGameBeep(440, 0.08);
        if (stuMemAi.cards.every(x => x.matched)) finishStuMemAi();
        else { stuMemAi.status = '🤖 L’Ordinateur trouve une paire et rejoue !'; runStuMemAiCpuTurn(); }
      } else {
        stuMemAi.flipped = [];
        stuMemAi.lock = false;
        stuMemAi.turn = 'player';
        stuMemAi.status = '👤 À toi de jouer : retourne 2 cartes !';
        renderStudentGamesPanel();
      }
    }, 950);
  }, 650);
}

function finishStuMemAi() {
  stuMemAi.won = true;
  stuMemAi.lock = false;
  const ai = AI_LEVELS[stuMemAi.aiLevel] || AI_LEVELS.medium;
  const playerWon = stuMemAi.mode === 'solo' || stuMemAi.pScore >= stuMemAi.cpuScore;
  const xp = stuMemAi.mode === 'cpu' ? (playerWon ? ai.xpWin : 15) : 30;
  stuMemAi.valCode = recordStuGameOutcome('memory', playerWon, xp, stuMemAi.pScore, stuMemAi.pairCount);
  stuMemAi.status = stuMemAi.mode === 'solo'
    ? `🎉 Bravo ! Toutes les paires trouvées en ${stuMemAi.moves} coups (+30 XP) !`
    : (stuMemAi.pScore > stuMemAi.cpuScore ? `🏆 VICTOIRE ${stuMemAi.pScore}–${stuMemAi.cpuScore} contre l’Ordinateur (+${xp} XP) !`
      : (stuMemAi.pScore === stuMemAi.cpuScore ? `🤝 Égalité ${stuMemAi.pScore}–${stuMemAi.cpuScore} (+${xp} XP) !`
        : `🤖 L’Ordinateur gagne ${stuMemAi.cpuScore}–${stuMemAi.pScore} ! Prends ta revanche !`));
  if (playerWon) stuGameBeep(920, 0.16);
  renderStudentGamesPanel();
}

function renderStuMemAiHtml() {
  if (!stuMemAi.cards.length) { initStuMemAi(); return ''; }
  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="stuMemAi.mode=this.value; initStuMemAi();">
          <option value="cpu" ${stuMemAi.mode === 'cpu' ? 'selected' : ''}>🤖 Contre l'Ordinateur</option>
          <option value="solo" ${stuMemAi.mode === 'solo' ? 'selected' : ''}>🎯 Solo</option>
        </select>
        ${stuMemAi.mode === 'cpu' ? `
          <select class="auto-select" onchange="stuMemAi.aiLevel=this.value; initStuMemAi();">
            ${Object.values(AI_LEVELS).map(l => `<option value="${l.id}" ${stuMemAi.aiLevel === l.id ? 'selected' : ''}>IA : ${l.label}</option>`).join('')}
          </select>` : ''}
        <select class="auto-select" onchange="stuMemAi.theme=this.value; initStuMemAi();">
          <option value="mix" ${stuMemAi.theme === 'mix' ? 'selected' : ''}>🔀 Mix 4e</option>
          <option value="fractions" ${stuMemAi.theme === 'fractions' ? 'selected' : ''}>½ Fractions ↔ %</option>
          <option value="puissances" ${stuMemAi.theme === 'puissances' ? 'selected' : ''}>10ⁿ Puissances &amp; Préfixes</option>
          <option value="litteral" ${stuMemAi.theme === 'litteral' ? 'selected' : ''}>x Calcul littéral</option>
          <option value="carres" ${stuMemAi.theme === 'carres' ? 'selected' : ''}>√ Carrés ↔ Racines</option>
          <option value="geometrie" ${stuMemAi.theme === 'geometrie' ? 'selected' : ''}>📐 Géométrie</option>
          <option value="pourcentages" ${stuMemAi.theme === 'pourcentages' ? 'selected' : ''}>🏷️ Pourcentages ↔ Coeff.</option>
          <option value="relatifs" ${stuMemAi.theme === 'relatifs' ? 'selected' : ''}>± Relatifs &amp; Pièges</option>
          <option value="equations" ${stuMemAi.theme === 'equations' ? 'selected' : ''}>⚖️ Équations ↔ Solutions</option>
          <option value="conversions" ${stuMemAi.theme === 'conversions' ? 'selected' : ''}>⏱️ Durées &amp; Conversions</option>
        </select>
        <select class="auto-select" onchange="stuMemAi.pairCount=Number(this.value); initStuMemAi();">
          <option value="6" ${stuMemAi.pairCount === 6 ? 'selected' : ''}>12 cartes</option>
          <option value="8" ${stuMemAi.pairCount === 8 ? 'selected' : ''}>16 cartes</option>
        </select>
      </div>
      <div class="sg-bar-group">
        ${stuMemAi.mode === 'cpu'
          ? `<span class="passport-pill" style="background:#dbeafe; color:#1d4ed8;">👤 ${stuMemAi.pScore}</span><span class="passport-pill" style="background:#f3e8ff; color:#7e22ce;">🤖 ${stuMemAi.cpuScore}</span>`
          : `<span class="passport-pill">Coups : ${stuMemAi.moves} • ${stuMemAi.pScore}/${stuMemAi.pairCount}</span>`}
        <button type="button" class="btn btn-secondary" onclick="initStuMemAi()">🎲 Nouvelle grille</button>
      </div>
    </div>
    <div style="text-align:center; font-weight:900; font-size:0.95rem; color:${stuMemAi.won ? '#15803d' : '#1e293b'};">${stuMemAi.status}</div>
    ${stuMemAi.won && stuMemAi.valCode ? `<div style="display:flex; gap:8px; justify-content:center; align-items:center; flex-wrap:wrap;"><span class="auto-code-box" style="margin:0; padding:5px 12px; font-size:0.86rem;">${escapeHtml(stuMemAi.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyMemCode" onclick="copyStuGameCode('${escapeHtml(stuMemAi.valCode)}','Memory vs IA','btnCopyMemCode')">📋 Copier code</button></div>` : ''}
    <div class="mem-grid">
      ${stuMemAi.cards.map((c, idx) => {
        const rev = c.matched || stuMemAi.flipped.includes(idx);
        return `<button type="button" class="mem-card ${c.matched ? 'matched' : (rev ? 'revealed' : '')}" ${rev || stuMemAi.lock || stuMemAi.turn !== 'player' ? 'disabled' : ''} onclick="flipStuMemAiCard(${idx})">${rev ? c.label : '❓'}</button>`;
      }).join('')}
    </div>`;
}

/* ==========================================================================
 * RENDU PRINCIPAL DE LA SALLE DE JEUX ÉLÈVES (#jeuxPanel)
 * ========================================================================== */
function renderStudentGamesPanel() {
  const panel = document.getElementById('jeuxPanel');
  if (!panel) return;
  const stats = loadStuAiGamesStats();
  const g = stuGameRoom.activeGame;

  let bodyHtml = '';
  if (g === 'morpion') bodyHtml = renderStuMorpHtml();
  else if (g === 'connect4') bodyHtml = renderStuC4Html();
  else if (g === 'battleship') bodyHtml = renderStuBnHtml();
  else if (g === 'duel') bodyHtml = renderStuDuelAiHtml();
  else if (g === 'pyramid') bodyHtml = renderStuPyramidHtml();
  else bodyHtml = renderStuMemAiHtml();

  panel.innerHTML = `
    <div class="boss-card" style="gap:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-size:1.1rem; font-weight:900; color:#1e1b4b;">🕹️ Salle de Jeux Maths 4<sup>e</sup> — Joue contre l’Ordinateur (IA) ou à 2 !</div>
          <div style="font-size:0.82rem; color:#475569; font-weight:600;">Choisis ton jeu, ton thème et le niveau de l’IA (🟢 Facile • 🟠 Moyen • 🔴 Expert) pour gagner des XP et tes codes Pronote <code>PH-JEU-...</code>.</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center;">
          <span class="passport-pill" style="background:#fef3c7; color:#92400e;">🏆 ${stats.wins || 0} victoire${(stats.wins || 0) > 1 ? 's' : ''}</span>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="stuGameRoom.soundOn=!stuGameRoom.soundOn; renderStudentGamesPanel();">${stuGameRoom.soundOn ? '🔊 Son' : '🔇 Muet'}</button>
        </div>
      </div>

      <div class="defis-subtabs">
        <button type="button" class="defis-subbtn ${g === 'morpion' ? 'active' : ''}" onclick="switchStuGame('morpion')">⭕ Morpion vs IA</button>
        <button type="button" class="defis-subbtn ${g === 'connect4' ? 'active' : ''}" onclick="switchStuGame('connect4')">🔴 Puissance 4 vs IA</button>
        <button type="button" class="defis-subbtn ${g === 'battleship' ? 'active' : ''}" onclick="switchStuGame('battleship')">🚢 Bataille Navale vs IA</button>
        <button type="button" class="defis-subbtn ${g === 'duel' ? 'active' : ''}" onclick="switchStuGame('duel')">⚔️ Duel Chrono vs IA</button>
        <button type="button" class="defis-subbtn ${g === 'pyramid' ? 'active' : ''}" onclick="switchStuGame('pyramid')">🏔️ Pyramide 4e</button>
        <button type="button" class="defis-subbtn ${g === 'memory' ? 'active' : ''}" onclick="switchStuGame('memory')">🃏 Memory vs IA</button>
        <button type="button" class="defis-subbtn" style="background:#f8fafc;" onclick="defisSubTab='ceb'; switchStudentTab('defis');">🔢 Compte est Bon ↗</button>
        <button type="button" class="defis-subbtn" style="background:#f8fafc;" onclick="defisSubTab='padlock'; switchStudentTab('defis');">🔐 Cadenas Escape ↗</button>
      </div>

      ${bodyHtml}
    </div>`;
}
