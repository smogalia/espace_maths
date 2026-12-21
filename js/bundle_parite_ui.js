/* ==================== js/bundle_parite_ui.js (v209 — 2 modules regroupés) ==================== */

/* --- BEGIN js/v189_games_parity.js --- */
/* ==========================================================================
 * PARITÉ COMPLÈTE DES 19 JEUX — TBI & PORTAIL ÉLÈVES (v189)
 * Partagé entre index.html (Coin Jeux TBI) et eleves.html (Portail Élèves)
 *   - Côté TBI (+4 jeux dans Coin Jeux) : Pixel Art, Labyrinthe, Mots Mêlés, Tarsia
 *   - Côté Élèves (+5 jeux dans Salle de Jeux) : Taboo, Bingo, Quiz Express, Relais, Tournoi
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuf = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function beep(freq, dur) {
    if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
    else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.45);
  }

  function genQ(theme, diff) {
    if (typeof window.genDuelQuestion === 'function') return window.genDuelQuestion(theme || 'mix', diff || 0);
    return { cat: 'Maths 4e', q: 'Calcule −4 + 9', options: ['5', '−5', '13', '−13'], correctIdx: 0, explain: '−4 + 9 = 5.' };
  }

  function themeSelectOptions(cur) {
    const list = (typeof window.DUEL_THEMES !== 'undefined' && Array.isArray(window.DUEL_THEMES))
      ? window.DUEL_THEMES
      : [{ id: 'mix', label: '🔀 Mix 4e' }, { id: 'relatifs', label: '± Relatifs' }, { id: 'fractions', label: '🍰 Fractions' }, { id: 'equations', label: '⚖️ Équations' }, { id: 'pythagore', label: '📐 Pythagore' }, { id: 'puissances', label: '🔟 Puissances' }];
    return list.map(t => `<option value="${esc(t.id)}" ${cur === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('');
  }

  function awardTbiIlot(ilotIdx, pts) {
    if (typeof window.ensureClassScores === 'function' && typeof window.addScoreToTeam === 'function') {
      const sc = window.ensureClassScores();
      while (sc.length <= ilotIdx) sc.push(0);
      window.addScoreToTeam(ilotIdx, pts);
      if (typeof window.toggleScoreboard === 'function') window.toggleScoreboard(true);
    }
  }

  function renderQcmOrFreeBox(mode, q, btnJsFn, inputId, freeJsFn, disabled) {
    const expected = q && q.options ? q.options[q.correctIdx] : '';
    if (mode === 'free' && typeof window.isFreeAnswerEligible === 'function' && window.isFreeAnswerEligible(expected) && typeof window.renderFreeAnswerBoxHtml === 'function') {
      return window.renderFreeAnswerBoxHtml({ inputId, submitJs: freeJsFn, disabled: !!disabled, placeholder: 'Ta réponse…' });
    }
    const badge = mode === 'free' ? `<div style="text-align:center;"><span class="free-auto-qcm-badge">🎯 QCM auto (question verbale)</span></div>` : '';
    return `${badge}<div class="duel-opts-grid">${q.options.map((o, i) => `<button type="button" class="duel-opt" ${disabled ? 'disabled' : ''} onclick="${btnJsFn}(${i})">${o}</button>`).join('')}</div>`;
  }

  /* ========================================================================
   * PARTIE A : 4 JEUX INTERACTIFS POUR LE COIN JEUX TBI (#gamesContainer)
   * ======================================================================== */

  /* --- A1. 🎨 PIXEL ART MYSTÈRE (TBI) --- */
  const TBI_PA_MOTIFS = {
    volcan: {
      name: '🌋 Piton de la Fournaise',
      palette: { 0: '#e0f2fe', 1: '#38bdf8', 2: '#78350f', 3: '#451a03', 4: '#ef4444', 5: '#facc15', 6: '#16a34a' },
      grid: [
        [0,0,0,5,4,0,0,0],[0,0,5,4,5,0,0,0],[0,0,0,4,4,0,0,0],[0,0,2,4,2,2,0,0],
        [0,2,2,3,2,2,2,0],[2,2,3,2,2,3,2,2],[6,6,2,2,2,2,6,6],[1,1,6,6,6,6,1,1]
      ]
    },
    tortue: {
      name: '🐢 Tortue du Lagon',
      palette: { 0: '#bae6fd', 1: '#0284c7', 2: '#15803d', 3: '#166534', 4: '#86efac', 5: '#0f172a' },
      grid: [
        [0,0,0,0,0,0,0,0],[0,4,0,2,2,0,4,0],[0,4,2,3,3,2,4,0],[0,0,2,3,3,2,2,4],
        [0,0,2,3,3,2,5,4],[0,4,2,2,2,2,0,0],[0,4,0,0,0,0,4,0],[1,1,1,1,1,1,1,1]
      ]
    },
    fusee: {
      name: '🚀 Fusée Spatiale',
      palette: { 0: '#0f172a', 1: '#f8fafc', 2: '#dc2626', 3: '#38bdf8', 4: '#facc15', 5: '#f97316' },
      grid: [
        [0,0,0,2,2,0,0,0],[0,0,2,1,1,2,0,0],[0,0,1,3,3,1,0,0],[0,0,1,3,3,1,0,0],
        [0,2,1,1,1,1,2,0],[2,2,1,1,1,1,2,2],[0,0,5,4,4,5,0,0],[0,0,0,4,5,0,0,0]
      ]
    },
    coeur: {
      name: '❤️ Cœur Maths',
      palette: { 0: '#fdf2f8', 1: '#ec4899', 2: '#db2777', 3: '#f472b6' },
      grid: [
        [0,0,0,0,0,0,0,0],[0,1,1,0,0,1,1,0],[1,3,1,1,1,1,2,1],[1,1,1,1,1,1,2,1],
        [0,1,1,1,1,2,2,0],[0,0,1,1,2,2,0,0],[0,0,0,2,2,0,0,0],[0,0,0,0,0,0,0,0]
      ]
    },
    etoile: {
      name: '⭐ Étoile d’Or',
      palette: { 0: '#1e1b4b', 1: '#facc15', 2: '#eab308', 3: '#fef08a' },
      grid: [
        [0,0,0,1,1,0,0,0],[0,0,0,1,1,0,0,0],[1,1,1,3,1,1,1,1],[0,1,1,3,1,1,2,0],
        [0,0,1,1,1,2,0,0],[0,1,1,0,0,2,2,0],[1,1,0,0,0,0,2,2],[0,0,0,0,0,0,0,0]
      ]
    }
  };

  const tbiPix = {
    motif: 'volcan', theme: 'mix', answerMode: 'qcm', fastMode: true,
    revealed: {}, selKey: null, q: null, ok: 0, tot: 0, fb: '', won: false, teamIdx: 0, awarded: false
  };

  function getPixBlockKeys(r, c) {
    if (!tbiPix.fastMode) return [`${r},${c}`];
    const br = Math.floor(r / 2) * 2, bc = Math.floor(c / 2) * 2;
    return [`${br},${bc}`, `${br},${bc+1}`, `${br+1},${bc}`, `${br+1},${bc+1}`];
  }

  function resetTbiPixelArt() {
    tbiPix.revealed = {}; tbiPix.selKey = null; tbiPix.q = null;
    tbiPix.ok = 0; tbiPix.tot = 0; tbiPix.fb = ''; tbiPix.won = false; tbiPix.awarded = false;
    renderTbiPixelArtUI();
  }

  function clickTbiPixelCell(r, c) {
    if (tbiPix.won || tbiPix.q || tbiPix.revealed[`${r},${c}`]) return;
    tbiPix.selKey = `${r},${c}`;
    tbiPix.q = genQ(tbiPix.theme, 0);
    beep(540, 0.06);
    renderTbiPixelArtUI();
  }

  function answerTbiPixel(optIdx, missingNote) {
    if (!tbiPix.q || !tbiPix.selKey) return;
    const q = tbiPix.q;
    const isRight = optIdx === q.correctIdx;
    const good = q.options[q.correctIdx];
    const [r, c] = tbiPix.selKey.split(',').map(Number);
    tbiPix.q = null; tbiPix.selKey = null; tbiPix.tot++;
    if (isRight) {
      tbiPix.ok++;
      getPixBlockKeys(r, c).forEach(k => { tbiPix.revealed[k] = true; });
      beep(800, 0.1);
      const revN = Object.keys(tbiPix.revealed).length;
      if (revN >= 64) {
        tbiPix.won = true;
        tbiPix.fb = `<div class="ttt-feedback-box bonus">🎨 <strong>DESSIN DÉVOILÉ !</strong> C’était : <strong>${TBI_PA_MOTIFS[tbiPix.motif].name}</strong> !</div>`;
        beep(960, 0.18);
      } else {
        tbiPix.fb = `<div class="ttt-feedback-box bonus">✅ Bien joué ! ${Math.round((revN / 64) * 100)} % révélé.${missingNote ? `<div class="unit-reminder-pill">${esc(missingNote)}</div>` : ''}</div>`;
      }
    } else {
      beep(220, 0.12);
      tbiPix.fb = `<div class="ttt-feedback-box err">❌ Raté ! Bonne réponse : <strong>${good}</strong>.${q.explain ? ` 💡 ${q.explain}` : ''}</div>`;
    }
    renderTbiPixelArtUI();
  }

  function answerTbiPixelFree() {
    const inp = document.getElementById('tbiPixFreeIn');
    if (!inp || !inp.value.trim() || !tbiPix.q) return;
    const res = typeof window.checkFreeMathAnswer === 'function'
      ? window.checkFreeMathAnswer(inp.value, tbiPix.q.options[tbiPix.q.correctIdx])
      : { ok: false, missingNote: null };
    answerTbiPixel(res.ok ? tbiPix.q.correctIdx : -1, res.missingNote);
  }

  function renderTbiPixelArtUI() {
    const c = document.getElementById('gamesContainer');
    if (!c) return;
    const m = TBI_PA_MOTIFS[tbiPix.motif] || TBI_PA_MOTIFS.volcan;
    const revN = Object.keys(tbiPix.revealed).length;
    const pct = Math.round((revN / 64) * 100);
    const selSet = new Set(tbiPix.selKey ? getPixBlockKeys(...tbiPix.selKey.split(',').map(Number)) : []);
    const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${tbiPix.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');

    let right = '';
    if (tbiPix.won) {
      right = `<div style="text-align:center; display:flex; flex-direction:column; align-items:center; gap:12px; padding:18px; background:var(--bg-card); border:2px solid #22c55e; border-radius:16px;">
        <div style="font-size:2.8rem;">🎨🏆</div>
        <div style="font-size:1.25rem; font-weight:900;">Dessin mystère dévoilé : ${m.name} !</div>
        <div style="font-weight:700; color:var(--text-muted);">Calculs réussis : ${tbiPix.ok} / ${tbiPix.tot}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn ${tbiPix.awarded ? 'btn-success' : 'btn-flash'}" ${tbiPix.awarded ? 'disabled' : ''} onclick="tbiPixAward()">${tbiPix.awarded ? '✓ Crédité !' : '🏆 +3 pts au compteur'}</button>
          <button type="button" class="btn btn-primary" onclick="resetTbiPixelArt()">🔄 Nouveau dessin</button>
        </div>
      </div>`;
    } else if (tbiPix.q) {
      right = `<div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:16px; padding:16px; display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <span class="flash-qnum-pill">🎨 Colorier ${tbiPix.fastMode ? 'ce bloc 2×2' : 'ce pixel'}</span>
          <span class="flash-cat-pill">${tbiPix.q.cat}</span>
        </div>
        <div class="duel-q-box" style="min-height:90px;"><div>${tbiPix.q.q}</div></div>
        ${renderQcmOrFreeBox(tbiPix.answerMode, tbiPix.q, 'answerTbiPixel', 'tbiPixFreeIn', 'answerTbiPixelFree()', false)}
      </div>`;
    } else {
      right = `<div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:16px; padding:18px; text-align:center; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:2.2rem;">🎨</div>
        <div style="font-size:1.05rem; font-weight:900;">Clique sur une case « ? » de la grille pour colorier le dessin caché !</div>
        <div style="height:10px; background:#e2e8f0; border-radius:999px; overflow:hidden;"><div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#6366f1,#22c55e);"></div></div>
        <div style="font-size:0.84rem; font-weight:800; color:#4338ca;">Progression : ${pct} % (${revN}/64 pixels)</div>
        ${tbiPix.fb}
      </div>`;
    }

    c.innerHTML = `<div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; gap:7px; align-items:center;">
          <select class="hub-select" onchange="tbiPixSet('motif',this.value)">
            ${Object.entries(TBI_PA_MOTIFS).map(([k, v], i) => `<option value="${k}" ${tbiPix.motif === k ? 'selected' : ''}>Motif mystère #${i + 1}${tbiPix.won && tbiPix.motif === k ? ' (' + v.name + ')' : ''}</option>`).join('')}
          </select>
          <select class="hub-select" onchange="tbiPixSet('theme',this.value)">${themeSelectOptions(tbiPix.theme)}</select>
          <select class="hub-select" onchange="tbiPixSet('fastMode',this.value==='fast')">
            <option value="fast" ${tbiPix.fastMode ? 'selected' : ''}>⚡ Rapide (16 blocs 2×2)</option>
            <option value="full" ${!tbiPix.fastMode ? 'selected' : ''}>🎯 Complet (64 pixels)</option>
          </select>
          <select class="hub-select" onchange="tbiPixSet('answerMode',this.value)">
            <option value="qcm" ${tbiPix.answerMode !== 'free' ? 'selected' : ''}>🎯 QCM (4 choix)</option>
            <option value="free" ${tbiPix.answerMode === 'free' ? 'selected' : ''}>✍️ Réponse libre</option>
          </select>
          <select class="hub-select" onchange="tbiPixSet('teamIdx',Number(this.value))">${ilotOpts}</select>
        </div>
        <button type="button" class="btn btn-secondary" onclick="resetTbiPixelArt()">↺ Recommencer</button>
      </div>
      <div style="display:grid; grid-template-columns:minmax(260px,380px) 1fr; gap:16px; align-items:start;">
        <div style="display:grid; grid-template-columns:repeat(8,1fr); gap:2px; background:#0f172a; padding:4px; border-radius:12px;">
          ${m.grid.map((row, r) => row.map((cid, col) => {
            const k = `${r},${col}`;
            const isRev = !!tbiPix.revealed[k];
            const isSel = selSet.has(k);
            const bg = isRev ? m.palette[cid] : (isSel ? '#fef08a' : '#ffffff');
            return `<button type="button" style="aspect-ratio:1/1; border:none; border-radius:3px; background:${bg}; font-weight:900; font-size:0.78rem; color:#94a3b8; cursor:${isRev || tbiPix.won || tbiPix.q ? 'default' : 'pointer'};" ${(isRev || tbiPix.won || tbiPix.q) ? 'disabled' : ''} onclick="clickTbiPixelCell(${r},${col})">${isRev ? '' : '?'}</button>`;
          }).join('')).join('')}
        </div>
        <div>${right}</div>
      </div>
    </div>`;
  }

  /* --- A2. 🌀 LABYRINTHE INTERACTIF (TBI) --- */
  const tbiMaze = {
    theme: 'mix', answerMode: 'qcm', pos: 0, visited: [0], hearts: 3,
    target: null, q: null, fb: '', won: false, lost: false, teamIdx: 0, awarded: false
  };

  function resetTbiMaze() {
    tbiMaze.pos = 0; tbiMaze.visited = [0]; tbiMaze.hearts = 3;
    tbiMaze.target = null; tbiMaze.q = null; tbiMaze.fb = '';
    tbiMaze.won = false; tbiMaze.lost = false; tbiMaze.awarded = false;
    renderTbiMazeUI();
  }

  function isMazeAdj(a, b) {
    const ra = Math.floor(a / 4), ca = a % 4, rb = Math.floor(b / 4), cb = b % 4;
    return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
  }

  function clickTbiMazeCell(idx) {
    if (tbiMaze.won || tbiMaze.lost || tbiMaze.q || !isMazeAdj(tbiMaze.pos, idx)) return;
    tbiMaze.target = idx;
    tbiMaze.q = genQ(tbiMaze.theme, idx >= 10 ? 2 : 0);
    beep(520, 0.06);
    renderTbiMazeUI();
  }

  function answerTbiMaze(optIdx, missingNote) {
    if (!tbiMaze.q || tbiMaze.target === null) return;
    const q = tbiMaze.q;
    const isRight = optIdx === q.correctIdx;
    const good = q.options[q.correctIdx];
    const dest = tbiMaze.target;
    tbiMaze.q = null; tbiMaze.target = null;
    if (isRight) {
      tbiMaze.pos = dest;
      if (!tbiMaze.visited.includes(dest)) tbiMaze.visited.push(dest);
      beep(780, 0.1);
      if (dest === 15) {
        tbiMaze.won = true;
        tbiMaze.fb = `<div class="ttt-feedback-box bonus">🏆 <strong>SORTIE ATTEINTE !</strong> Labyrinthe réussi avec ${tbiMaze.hearts} ❤️ !</div>`;
        beep(960, 0.18);
      } else {
        tbiMaze.fb = `<div class="ttt-feedback-box bonus">✅ Porte ouverte ! Choisis la case adjacente suivante.${missingNote ? `<div class="unit-reminder-pill">${esc(missingNote)}</div>` : ''}</div>`;
      }
    } else {
      tbiMaze.hearts--;
      beep(220, 0.14);
      if (tbiMaze.hearts <= 0) {
        tbiMaze.lost = true;
        tbiMaze.fb = `<div class="ttt-feedback-box err">💔 Plus de cœurs ! Réponse : <strong>${good}</strong>. Recommence le parcours !</div>`;
      } else {
        tbiMaze.fb = `<div class="ttt-feedback-box err">❌ Porte verrouillée (−1 ❤️) ! Réponse : <strong>${good}</strong>.${q.explain ? ` 💡 ${q.explain}` : ''}</div>`;
      }
    }
    renderTbiMazeUI();
  }

  function answerTbiMazeFree() {
    const inp = document.getElementById('tbiMazeFreeIn');
    if (!inp || !inp.value.trim() || !tbiMaze.q) return;
    const res = typeof window.checkFreeMathAnswer === 'function'
      ? window.checkFreeMathAnswer(inp.value, tbiMaze.q.options[tbiMaze.q.correctIdx])
      : { ok: false, missingNote: null };
    answerTbiMaze(res.ok ? tbiMaze.q.correctIdx : -1, res.missingNote);
  }

  function renderTbiMazeUI() {
    const c = document.getElementById('gamesContainer');
    if (!c) return;
    const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${tbiMaze.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');
    let right = '';
    if (tbiMaze.won || tbiMaze.lost) {
      right = `<div style="background:var(--bg-card); border:2px solid ${tbiMaze.won ? '#22c55e' : '#ef4444'}; border-radius:16px; padding:18px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:12px;">
        <div style="font-size:2.8rem;">${tbiMaze.won ? '🏆' : '💔'}</div>
        ${tbiMaze.fb}
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          ${tbiMaze.won ? `<button type="button" class="btn ${tbiMaze.awarded ? 'btn-success' : 'btn-flash'}" ${tbiMaze.awarded ? 'disabled' : ''} onclick="tbiMazeAward()">${tbiMaze.awarded ? '✓ Crédité !' : '🏆 +2 pts au compteur'}</button>` : ''}
          <button type="button" class="btn btn-primary" onclick="resetTbiMaze()">🔄 Nouveau labyrinthe</button>
        </div>
      </div>`;
    } else if (tbiMaze.q) {
      right = `<div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:16px; padding:16px; display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <span class="flash-qnum-pill">🌀 Ouvrir la salle #${tbiMaze.target + 1}</span>
          <span class="flash-cat-pill">${tbiMaze.q.cat}</span>
        </div>
        <div class="duel-q-box" style="min-height:90px;"><div>${tbiMaze.q.q}</div></div>
        ${renderQcmOrFreeBox(tbiMaze.answerMode, tbiMaze.q, 'answerTbiMaze', 'tbiMazeFreeIn', 'answerTbiMazeFree()', false)}
      </div>`;
    } else {
      right = `<div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:16px; padding:18px; text-align:center; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:1.5rem;">${'❤️'.repeat(tbiMaze.hearts)}${'🖤'.repeat(Math.max(0, 3 - tbiMaze.hearts))}</div>
        <div style="font-size:1.05rem; font-weight:900;">Clique sur une case jaune adjacente pour avancer vers la sortie 🏆 !</div>
        ${tbiMaze.fb}
      </div>`;
    }

    c.innerHTML = `<div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; gap:7px; align-items:center;">
          <select class="hub-select" onchange="tbiMazeSet('theme',this.value)">${themeSelectOptions(tbiMaze.theme)}</select>
          <select class="hub-select" onchange="tbiMazeSet('answerMode',this.value)">
            <option value="qcm" ${tbiMaze.answerMode !== 'free' ? 'selected' : ''}>🎯 QCM (4 choix)</option>
            <option value="free" ${tbiMaze.answerMode === 'free' ? 'selected' : ''}>✍️ Réponse libre</option>
          </select>
          <select class="hub-select" onchange="tbiMazeSet('teamIdx',Number(this.value))">${ilotOpts}</select>
        </div>
        <button type="button" class="btn btn-secondary" onclick="resetTbiMaze()">↺ Recommencer</button>
      </div>
      <div style="display:grid; grid-template-columns:minmax(260px,360px) 1fr; gap:16px; align-items:start;">
        <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px; background:#e2e8f0; padding:10px; border-radius:16px;">
          ${Array.from({ length: 16 }, (_, idx) => {
            const isCur = idx === tbiMaze.pos;
            const isAdj = !tbiMaze.won && !tbiMaze.lost && !tbiMaze.q && isMazeAdj(tbiMaze.pos, idx);
            const isVis = tbiMaze.visited.includes(idx);
            const bg = isCur ? '#4f46e5' : (idx === 15 ? '#dcfce7' : (isAdj ? '#fef08a' : (isVis ? '#dbeafe' : '#ffffff')));
            const col = isCur ? '#ffffff' : '#0f172a';
            const icon = isCur ? '🧭' : (idx === 15 ? '🏆' : (idx === 0 ? '🟢' : (isVis ? '✓' : `#${idx + 1}`)));
            return `<button type="button" style="aspect-ratio:1/1; border:2px solid ${isAdj ? '#d97706' : '#cbd5e1'}; border-radius:12px; background:${bg}; color:${col}; font-weight:900; font-size:1.15rem; cursor:${isAdj ? 'pointer' : 'default'};" ${!isAdj ? 'disabled' : ''} onclick="clickTbiMazeCell(${idx})">${icon}</button>`;
          }).join('')}
        </div>
        <div>${right}</div>
      </div>
    </div>`;
  }

  /* --- A3. 🔤 MOTS MÊLÉS VOCABULAIRE (TBI) --- */
  const TBI_WS_THEMES = {
    geo: { label: '📐 Géométrie 4e', words: ['HYPOTENUSE', 'PYTHAGORE', 'THALES', 'COSINUS', 'RECTANGLE', 'ROTATION', 'TRANSLATION', 'MEDIATRICE'] },
    calc: { label: '🔢 Calcul & Algèbre', words: ['EQUATION', 'FRACTION', 'PUISSANCE', 'RELATIF', 'INVERSE', 'EXPOSANT', 'FACTORISER', 'PRODUIT'] },
    stat: { label: '📊 Stats, Probas & Fonctions', words: ['MEDIANE', 'MOYENNE', 'ETENDUE', 'EFFECTIF', 'FONCTION', 'IMAGE', 'PROBABILITE', 'ISSUE'] }
  };

  const tbiWs = { theme: 'geo', grid: [], words: [], placed: [], found: [], selStart: null, showSol: false, showDefs: false, showEn: false, teamIdx: 0, awarded: false };

  function initTbiWordSearch() {
    const th = TBI_WS_THEMES[tbiWs.theme] || TBI_WS_THEMES.geo;
    const N = 11;
    const grid = Array.from({ length: N }, () => Array(N).fill(''));
    const placed = [];
    const dirs = [[0, 1], [1, 0], [1, 1]];
    th.words.forEach(w => {
      for (let tries = 0; tries < 80; tries++) {
        const [dr, dc] = pick(dirs);
        const maxR = dr ? N - w.length : N - 1;
        const maxC = dc ? N - w.length : N - 1;
        if (maxR < 0 || maxC < 0) continue;
        const r0 = Math.floor(Math.random() * (maxR + 1));
        const c0 = Math.floor(Math.random() * (maxC + 1));
        let ok = true;
        const cells = [];
        for (let k = 0; k < w.length; k++) {
          const r = r0 + dr * k, c = c0 + dc * k;
          if (grid[r][c] && grid[r][c] !== w[k]) { ok = false; break; }
          cells.push(`${r},${c}`);
        }
        if (ok) {
          for (let k = 0; k < w.length; k++) grid[r0 + dr * k][c0 + dc * k] = w[k];
          placed.push({ word: w, cells });
          break;
        }
      }
    });
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!grid[r][c]) grid[r][c] = alpha[Math.floor(Math.random() * 26)];
    tbiWs.grid = grid; tbiWs.placed = placed; tbiWs.found = []; tbiWs.selStart = null; tbiWs.showSol = false; tbiWs.awarded = false;
    renderTbiWordSearchUI();
  }

  function clickTbiWsCell(r, c) {
    const key = `${r},${c}`;
    if (!tbiWs.selStart) {
      tbiWs.selStart = key;
      beep(500, 0.05);
      renderTbiWordSearchUI();
      return;
    }
    const startKey = tbiWs.selStart;
    tbiWs.selStart = null;
    const hit = tbiWs.placed.find(p =>
      !tbiWs.found.includes(p.word) &&
      ((p.cells[0] === startKey && p.cells[p.cells.length - 1] === key) ||
       (p.cells[0] === key && p.cells[p.cells.length - 1] === startKey))
    );
    if (hit) {
      tbiWs.found.push(hit.word);
      beep(820, 0.12);
    } else {
      beep(240, 0.08);
    }
    renderTbiWordSearchUI();
  }

  function renderTbiWordSearchUI() {
    const c = document.getElementById('gamesContainer');
    if (!c) return;
    if (!tbiWs.grid.length) { initTbiWordSearch(); return; }
    const foundCells = new Set();
    const solCells = new Set();
    tbiWs.placed.forEach(p => {
      if (tbiWs.found.includes(p.word)) p.cells.forEach(k => foundCells.add(k));
      if (tbiWs.showSol) p.cells.forEach(k => solCells.add(k));
    });
    const allFound = tbiWs.found.length === tbiWs.placed.length && tbiWs.placed.length > 0;
    const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${tbiWs.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');

    c.innerHTML = `<div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; gap:7px; align-items:center;">
          <select class="hub-select" onchange="tbiWsSetTheme(this.value)">
            ${Object.entries(TBI_WS_THEMES).map(([k, v]) => `<option value="${k}" ${tbiWs.theme === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <select class="hub-select" onchange="tbiWs.teamIdx=Number(this.value)">${ilotOpts}</select>
          <span class="flash-cat-pill">✅ ${tbiWs.found.length} / ${tbiWs.placed.length} mots trouvés</span>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn ${tbiWs.showDefs ? 'btn-primary' : 'btn-secondary'}" onclick="tbiWsToggleDefs()" title="Masquer la liste des mots et projeter uniquement leurs définitions">${tbiWs.showDefs ? '📖 Définitions ON' : '📖 Définitions'}</button>
          ${tbiWs.showDefs ? `<button type="button" class="btn ${tbiWs.showEn ? 'btn-primary' : 'btn-secondary'}" onclick="tbiWsToggleEn()" title="Afficher ou masquer l’indice anglais DNL (masqué par défaut)">🇬🇧 ${tbiWs.showEn ? 'EN ON' : 'EN OFF'}</button>` : ''}
          <button type="button" class="btn btn-secondary" onclick="tbiWsToggleSol()">${tbiWs.showSol ? '🙈 Masquer corrigé' : '👁️ Corrigé'}</button>
          <button type="button" class="btn btn-primary" onclick="initTbiWordSearch()">🔀 Nouvelle grille</button>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:minmax(290px,460px) 1fr; gap:16px; align-items:start;">
        <div style="display:grid; grid-template-columns:repeat(11,1fr); gap:3px; background:#0f172a; padding:6px; border-radius:14px;">
          ${tbiWs.grid.map((row, r) => row.map((ch, col) => {
            const k = `${r},${col}`;
            const isSel = tbiWs.selStart === k;
            const isF = foundCells.has(k);
            const isS = solCells.has(k) && !isF;
            const bg = isSel ? '#facc15' : (isF ? '#22c55e' : (isS ? '#fde68a' : '#ffffff'));
            const colTxt = isF ? '#ffffff' : '#0f172a';
            return `<button type="button" class="tbi-ws-cell" aria-label="Case ligne ${r + 1} colonne ${col + 1} lettre ${ch}" style="aspect-ratio:1/1; border:none; border-radius:5px; background:${bg}; color:${colTxt}; font-weight:900; font-size:0.9rem; cursor:pointer;" onclick="clickTbiWsCell(${r},${col})">${ch}</button>`;
          }).join('')).join('')}
        </div>
        <div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:16px; padding:16px; display:flex; flex-direction:column; gap:10px;">
          <strong style="font-size:0.98rem;">👆 Clique sur la 1<sup>re</sup> lettre puis la dernière lettre d’un mot :</strong>
          <div style="${tbiWs.showDefs ? 'display:flex; flex-direction:column; gap:6px;' : 'display:flex; flex-wrap:wrap; gap:7px;'}">
            ${tbiWs.placed.map((p, idx) => {
              const ok = tbiWs.found.includes(p.word);
              if (tbiWs.showDefs) {
                const gl = (typeof GLOSSARY_4E !== 'undefined' && Array.isArray(GLOSSARY_4E)) ? GLOSSARY_4E.find(g => g.word === p.word) : null;
                return `<div class="tbi-ws-def-card ${ok ? 'is-found' : ''}">
                  <div style="display:flex; justify-content:space-between; gap:6px; font-weight:900;">
                    <span>${ok ? '✅ ' + p.word : `Mot #${idx + 1} (${p.word.length} lettres)`}</span>
                    ${(gl && (ok || tbiWs.showEn)) ? `<span class="tbi-ws-en">🇬🇧 ${escapeHtml(gl.en)}</span>` : ''}
                  </div>
                  <div class="tbi-ws-def-txt">${gl ? escapeHtml(gl.def) : `Terme de vocabulaire de 4e (${p.word.length} lettres)`}</div>
                </div>`;
              }
              return `<span class="tbi-ws-pill ${ok ? 'is-found' : ''}">${ok ? '✓ ' : ''}${p.word}</span>`;
            }).join('')}
          </div>
          ${allFound ? `<div class="ttt-feedback-box bonus">🏆 Tous les mots de vocabulaire 4e ont été trouvés !
            <div style="margin-top:8px;"><button type="button" class="btn ${tbiWs.awarded ? 'btn-success' : 'btn-flash'}" ${tbiWs.awarded ? 'disabled' : ''} onclick="tbiWsAward()">${tbiWs.awarded ? '✓ Crédité !' : '🏆 +2 pts au compteur'}</button></div></div>` : ''}
        </div>
      </div>
    </div>`;
  }

  /* --- A4. 🔺 TARSIA INTERACTIF (TBI) --- */
  const TBI_TARSIA_BANK = {
    relatifs: [
      ['−5 + 8', '3'], ['−4 − 7', '−11'], ['(−3) × (−6)', '18'], ['(−24) ÷ 4', '−6'],
      ['5 − (−3)', '8'], ['−2 × 7', '−14'], ['−9 + 2', '−7'], ['(−5)²', '25']
    ],
    puissances: [
      ['10² × 10³', '10⁵'], ['10⁶ ÷ 10²', '10⁴'], ['10⁻²', '0,01'], ['2³', '8'],
      ['5²', '25'], ['10⁰', '1'], ['3,5 × 10³', '3 500'], ['10⁻¹', '0,1']
    ],
    litteral: [
      ['3x + 5x', '8x'], ['2(x + 4)', '2x + 8'], ['5x − x', '4x'], ['3(x − 2)', '3x − 6'],
      ['x × x', 'x²'], ['4x = 20', 'x = 5'], ['x + 7 = 12', 'x = 5 '], ['2x − 1 = 9', 'x = 5  ']
    ],
    pythagore: [
      ['√49', '7'], ['√81', '9'], ['3² + 4²', '25'], ['6² + 8²', '100'],
      ['√144', '12'], ['13² − 5²', '144'], ['√169', '13'], ['√64', '8']
    ]
  };

  const tbiTarsia = { theme: 'relatifs', cards: [], sel: null, matched: [], errPair: null, teamIdx: 0, awarded: false };

  function initTbiTarsia() {
    const pairs = TBI_TARSIA_BANK[tbiTarsia.theme] || TBI_TARSIA_BANK.relatifs;
    const cards = [];
    pairs.forEach(([a, b], idx) => {
      cards.push({ id: `a_${idx}`, pid: idx, txt: a, side: 'Q' });
      cards.push({ id: `b_${idx}`, pid: idx, txt: b, side: 'R' });
    });
    tbiTarsia.cards = shuf(cards);
    tbiTarsia.sel = null; tbiTarsia.matched = []; tbiTarsia.errPair = null; tbiTarsia.awarded = false;
    renderTbiTarsiaUI();
  }

  function clickTbiTarsiaCard(idx) {
    const card = tbiTarsia.cards[idx];
    if (!card || tbiTarsia.matched.includes(card.pid)) return;
    tbiTarsia.errPair = null;
    if (tbiTarsia.sel === null) {
      tbiTarsia.sel = idx;
      beep(520, 0.05);
      renderTbiTarsiaUI();
      return;
    }
    if (tbiTarsia.sel === idx) { tbiTarsia.sel = null; renderTbiTarsiaUI(); return; }
    const first = tbiTarsia.cards[tbiTarsia.sel];
    if (first.pid === card.pid) {
      tbiTarsia.matched.push(card.pid);
      tbiTarsia.sel = null;
      beep(820, 0.12);
    } else {
      tbiTarsia.errPair = [tbiTarsia.sel, idx];
      tbiTarsia.sel = null;
      beep(220, 0.12);
    }
    renderTbiTarsiaUI();
  }

  function renderTbiTarsiaUI() {
    const c = document.getElementById('gamesContainer');
    if (!c) return;
    if (!tbiTarsia.cards.length) { initTbiTarsia(); return; }
    const totalPairs = tbiTarsia.cards.length / 2;
    const won = tbiTarsia.matched.length === totalPairs;
    const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${tbiTarsia.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');

    c.innerHTML = `<div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; gap:7px; align-items:center;">
          <select class="hub-select" onchange="tbiTarsiaSetTheme(this.value)">
            <option value="relatifs" ${tbiTarsia.theme === 'relatifs' ? 'selected' : ''}>± Relatifs</option>
            <option value="puissances" ${tbiTarsia.theme === 'puissances' ? 'selected' : ''}>🔟 Puissances</option>
            <option value="litteral" ${tbiTarsia.theme === 'litteral' ? 'selected' : ''}>🔤 Calcul littéral</option>
            <option value="pythagore" ${tbiTarsia.theme === 'pythagore' ? 'selected' : ''}>📐 Pythagore & √</option>
          </select>
          <select class="hub-select" onchange="tbiTarsia.teamIdx=Number(this.value)">${ilotOpts}</select>
          <span class="flash-cat-pill">🔺 ${tbiTarsia.matched.length} / ${totalPairs} paires assemblées</span>
        </div>
        <button type="button" class="btn btn-primary" onclick="initTbiTarsia()">🔀 Mélanger</button>
      </div>
      ${won ? `<div class="ttt-feedback-box bonus" style="text-align:center;">🏆 <strong>PUZZLE TARSIA ASSEMBLÉ !</strong>
        <div style="margin-top:8px;"><button type="button" class="btn ${tbiTarsia.awarded ? 'btn-success' : 'btn-flash'}" ${tbiTarsia.awarded ? 'disabled' : ''} onclick="tbiTarsiaAward()">${tbiTarsia.awarded ? '✓ Crédité !' : '🏆 +2 pts au compteur'}</button></div></div>` : ''}
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:10px;">
        ${tbiTarsia.cards.map((card, i) => {
          const isM = tbiTarsia.matched.includes(card.pid);
          const isS = tbiTarsia.sel === i;
          const isE = tbiTarsia.errPair && tbiTarsia.errPair.includes(i);
          const bg = isM ? '#dcfce7' : (isS ? '#fef08a' : (isE ? '#fee2e2' : '#ffffff'));
          const bd = isM ? '#16a34a' : (isS ? '#d97706' : (isE ? '#dc2626' : '#cbd5e1'));
          return `<button type="button" ${isM ? 'disabled' : ''} onclick="clickTbiTarsiaCard(${i})" style="padding:16px 10px; border-radius:14px; border:2.5px solid ${bd}; background:${bg}; color:#0f172a; font-weight:900; font-size:1.08rem; cursor:${isM ? 'default' : 'pointer'}; opacity:${isM ? 0.65 : 1};">${esc(card.txt.trim())}</button>`;
        }).join('')}
      </div>
    </div>`;
  }

  /* ========================================================================
   * PARTIE B : 5 JEUX AJOUTÉS AU PORTAIL ÉLÈVES (#jeuxPanel)
   * ======================================================================== */

  function finishStuParityGame(gameId, won, xp, ok, tot) {
    if (typeof window.recordStuGameOutcome === 'function') {
      return window.recordStuGameOutcome(gameId, won, xp, ok, tot);
    }
    return '';
  }

  /* --- B1. 🗣️ TABOO MATHS (ÉLÈVES) --- */
  const FALLBACK_TABOO = [
    { word: 'HYPOTÉNUSE', forbidden: ['Triangle', 'Rectangle', 'Long', 'Pythagore'], ch: 'Pythagore' },
    { word: 'MOYENNE', forbidden: ['Somme', 'Diviser', 'Notes', 'Total'], ch: 'Statistiques' },
    { word: 'MÉDIANE', forbidden: ['Milieu', 'Croissant', 'Moitié', 'Série'], ch: 'Statistiques' },
    { word: 'ÉQUATION', forbidden: ['Égal', 'Inconnue', 'Résoudre', 'Balance'], ch: 'Équations' },
    { word: 'FRACTION', forbidden: ['Numérateur', 'Dénominateur', 'Diviser', 'Barre'], ch: 'Fractions' },
    { word: 'INVERSE', forbidden: ['Multiplier', 'Échanger', 'Diviser', '1'], ch: 'Fractions' },
    { word: 'COSINUS', forbidden: ['Adjacent', 'Hypoténuse', 'Angle', 'CAH'], ch: 'Cosinus' },
    { word: 'TRANSLATION', forbidden: ['Glisser', 'Flèche', 'Déplacer', 'Parallèle'], ch: 'Transformations' },
    { word: 'EXPOSANT', forbidden: ['Puissance', 'Haut', 'Petit', 'Multiplier'], ch: 'Puissances' },
    { word: 'PROBABILITÉ', forbidden: ['Chance', 'Hasard', 'Dé', 'Pourcentage'], ch: 'Probabilités' }
  ];

  const stuTaboo = { deck: [], idx: 0, score: 0, skipped: 0, secs: 60, timer: null, running: false, done: false, valCode: '' };

  function stopStuTabooTimer() {
    if (stuTaboo.timer) { clearInterval(stuTaboo.timer); stuTaboo.timer = null; }
    stuTaboo.running = false;
  }

  function startStuTaboo() {
    stopStuTabooTimer();
    const src = (typeof window.TABOO_CARDS !== 'undefined' && Array.isArray(window.TABOO_CARDS) && window.TABOO_CARDS.length) ? window.TABOO_CARDS : FALLBACK_TABOO;
    stuTaboo.deck = shuf(src);
    stuTaboo.idx = 0; stuTaboo.score = 0; stuTaboo.skipped = 0; stuTaboo.secs = 60; stuTaboo.done = false; stuTaboo.valCode = '';
    stuTaboo.running = true;
    stuTaboo.timer = setInterval(() => {
      stuTaboo.secs--;
      const el = document.getElementById('stuTabooClock');
      if (el) el.textContent = `⏱️ ${stuTaboo.secs} s`;
      if (stuTaboo.secs <= 0) {
        stopStuTabooTimer();
        stuTaboo.done = true;
        stuTaboo.valCode = finishStuParityGame('taboo', stuTaboo.score >= 3, Math.max(15, stuTaboo.score * 10), stuTaboo.score, stuTaboo.score + stuTaboo.skipped);
        beep(880, 0.16);
        if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
      }
    }, 1000);
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function stuTabooNext(found) {
    if (!stuTaboo.running) return;
    if (found) { stuTaboo.score++; beep(800, 0.1); } else { stuTaboo.skipped++; beep(300, 0.08); }
    stuTaboo.idx = (stuTaboo.idx + 1) % stuTaboo.deck.length;
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function renderStuTabooHtml() {
    if (stuTaboo.done) {
      return `<div class="sg-end-card" style="max-width:620px; margin:0 auto;">
        <div style="font-size:2.6rem;">🗣️🏆</div>
        <div style="font-size:1.25rem; font-weight:900;">Temps écoulé ! ${stuTaboo.score} mot(s) fait(s) deviner !</div>
        ${stuTaboo.valCode ? `<div class="auto-code-box">${esc(stuTaboo.valCode)}</div><button type="button" class="btn btn-secondary" id="btnCopyTabooCode" onclick="copyStuGameCode('${esc(stuTaboo.valCode)}','Taboo Maths','btnCopyTabooCode')">📋 Copier mon code (Pronote)</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="startStuTaboo()">🔄 Rejouer (60 s)</button>
      </div>`;
    }
    if (!stuTaboo.running) {
      return `<div class="sg-end-card" style="max-width:620px; margin:0 auto;">
        <div style="font-size:2.4rem;">🗣️</div>
        <div style="font-size:1.2rem; font-weight:900;">Taboo Maths 4<sup>e</sup> (Solo ou à 2)</div>
        <div style="font-size:0.88rem; color:#475569; font-weight:600;">Fais deviner le maximum de mots mathématiques en <strong>60 secondes</strong> sans prononcer les mots interdits !</div>
        <button type="button" class="btn btn-primary" style="padding:11px 24px;" onclick="startStuTaboo()">▶ Lancer le chrono (60 s)</button>
      </div>`;
    }
    const card = stuTaboo.deck[stuTaboo.idx] || FALLBACK_TABOO[0];
    return `<div class="sg-q-card" style="max-width:560px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="passport-pill" id="stuTabooClock" style="background:#fef3c7; color:#92400e; font-size:0.95rem;">⏱️ ${stuTaboo.secs} s</span>
        <span class="passport-pill" style="background:#dcfce7; color:#15803d;">✅ ${stuTaboo.score} trouvé(s)</span>
        <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="stopStuTabooTimer(); renderStudentGamesPanel();">✕ Stop</button>
      </div>
      <div style="background:linear-gradient(135deg,#1e3a8a,#4f46e5); color:#ffffff; border-radius:14px; padding:16px; font-size:1.45rem; font-weight:900; letter-spacing:0.5px;">${esc(card.word)}</div>
      <div style="background:#fef2f2; border:2px solid #fca5a5; border-radius:12px; padding:12px;">
        <div style="font-size:0.76rem; font-weight:900; color:#b91c1c; text-transform:uppercase; margin-bottom:6px;">🚫 Mots interdits :</div>
        <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center;">
          ${(card.forbidden || []).map(f => `<span style="background:#ffffff; border:1.5px solid #f87171; color:#991b1b; padding:4px 10px; border-radius:999px; font-weight:800; font-size:0.86rem;">${esc(f)}</span>`).join('')}
        </div>
      </div>
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
        <button type="button" class="btn btn-success" style="padding:11px 22px;" onclick="stuTabooNext(true)">✅ Mot deviné (+1)</button>
        <button type="button" class="btn btn-secondary" style="padding:11px 18px;" onclick="stuTabooNext(false)">⏭ Passer</button>
      </div>
    </div>`;
  }

  /* --- B2. 🎱 BINGO MATHS SOLO (ÉLÈVES) --- */
  const stuBingo = { theme: 'mix', cells: [], marked: [], curIdx: 0, order: [], ok: 0, tot: 0, fb: '', won: false, valCode: '' };

  function resetStuBingo() {
    const cells = [];
    const seen = new Set();
    let guard = 0;
    while (cells.length < 9 && guard < 80) {
      guard++;
      const q = genQ(stuBingo.theme, 0);
      const ans = q.options[q.correctIdx];
      if (!seen.has(ans)) { seen.add(ans); cells.push({ q: q.q, ans, cat: q.cat, explain: q.explain }); }
    }
    stuBingo.cells = cells;
    stuBingo.marked = Array(9).fill(false);
    stuBingo.order = shuf([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    stuBingo.curIdx = 0; stuBingo.ok = 0; stuBingo.tot = 0; stuBingo.fb = ''; stuBingo.won = false; stuBingo.valCode = '';
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function clickStuBingoCell(idx) {
    if (stuBingo.won || stuBingo.marked[idx]) return;
    const targetIdx = stuBingo.order[stuBingo.curIdx];
    stuBingo.tot++;
    if (idx === targetIdx) {
      stuBingo.marked[idx] = true;
      stuBingo.ok++;
      beep(820, 0.1);
      const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      const hasLine = lines.some(l => l.every(i => stuBingo.marked[i]));
      if (hasLine) {
        stuBingo.won = true;
        stuBingo.valCode = finishStuParityGame('bingo', true, 40, stuBingo.ok, stuBingo.tot);
        stuBingo.fb = '<div class="sg-fb ok">🎱 <strong>BINGO !</strong> Tu as aligné 3 bonnes réponses ! (+40 XP)</div>';
        beep(960, 0.18);
      } else {
        stuBingo.curIdx++;
        stuBingo.fb = '<div class="sg-fb ok">✅ Case cochée ! Question suivante…</div>';
      }
    } else {
      beep(220, 0.12);
      stuBingo.fb = '<div class="sg-fb err">❌ Ce n’est pas la bonne case sur ta grille, réessaie !</div>';
    }
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function renderStuBingoHtml() {
    if (!stuBingo.cells.length) resetStuBingo();
    const curCell = stuBingo.cells[stuBingo.order[stuBingo.curIdx]];
    return `<div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="stuBingo.theme=this.value; resetStuBingo();">${themeSelectOptions(stuBingo.theme)}</select>
        <span class="passport-pill">🎱 Aligne 3 cases (ligne, colonne ou diagonale)</span>
      </div>
      <button type="button" class="btn btn-secondary" onclick="resetStuBingo()">↺ Nouvelle grille</button>
    </div>
    <div class="sg-split">
      <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; background:#e2e8f0; padding:10px; border-radius:16px;">
        ${stuBingo.cells.map((cell, i) => `
          <button type="button" ${stuBingo.marked[i] || stuBingo.won ? 'disabled' : ''} onclick="clickStuBingoCell(${i})" style="min-height:76px; border:2px solid ${stuBingo.marked[i] ? '#16a34a' : '#cbd5e1'}; border-radius:12px; background:${stuBingo.marked[i] ? '#dcfce7' : '#ffffff'}; color:#0f172a; font-weight:900; font-size:0.98rem; cursor:${stuBingo.marked[i] || stuBingo.won ? 'default' : 'pointer'};">
            ${stuBingo.marked[i] ? '✅ ' : ''}${cell.ans}
          </button>`).join('')}
      </div>
      <div>
        ${stuBingo.won ? `<div class="sg-end-card">
          <div style="font-size:2.5rem;">🎱🏆</div>
          ${stuBingo.fb}
          ${stuBingo.valCode ? `<div class="auto-code-box">${esc(stuBingo.valCode)}</div><button type="button" class="btn btn-secondary" id="btnCopyBingoCode" onclick="copyStuGameCode('${esc(stuBingo.valCode)}','Bingo Maths','btnCopyBingoCode')">📋 Copier mon code</button>` : ''}
          <button type="button" class="btn btn-primary" onclick="resetStuBingo()">🔄 Rejouer</button>
        </div>` : `<div class="sg-q-card">
          <span class="passport-pill" style="background:#eef2ff; color:#3730a3; align-self:center;">${curCell ? curCell.cat : 'Bingo'}</span>
          <div class="sg-q-text">${curCell ? curCell.q : ''}</div>
          <div style="font-size:0.82rem; font-weight:700; color:#475569;">👆 Clique sur la bonne réponse dans ta grille de Bingo à gauche !</div>
          ${stuBingo.fb}
        </div>`}
      </div>
    </div>`;
  }

  /* --- B3. ⚡ QUIZ EXPRESS (ÉLÈVES) --- */
  const stuRally = { theme: 'mix', answerMode: 'qcm', qs: [], idx: 0, score: 0, combo: 0, fb: '', done: false, valCode: '' };

  function resetStuRally() {
    stuRally.qs = Array.from({ length: 10 }, () => genQ(stuRally.theme, 0));
    stuRally.idx = 0; stuRally.score = 0; stuRally.combo = 0; stuRally.fb = ''; stuRally.done = false; stuRally.valCode = '';
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function answerStuRally(optIdx, missingNote) {
    if (stuRally.done) return;
    const q = stuRally.qs[stuRally.idx];
    const ok = optIdx === q.correctIdx;
    if (ok) {
      stuRally.score++; stuRally.combo++;
      beep(800, 0.09);
      stuRally.fb = `<div class="sg-fb ok">✅ Juste ! ${stuRally.combo >= 3 ? `🔥 Combo ×${stuRally.combo} !` : ''}${missingNote ? `<div class="unit-reminder-pill">${esc(missingNote)}</div>` : ''}</div>`;
    } else {
      stuRally.combo = 0;
      beep(220, 0.12);
      stuRally.fb = `<div class="sg-fb err">❌ Raté ! Réponse : <strong>${q.options[q.correctIdx]}</strong>.${q.explain ? ` 💡 ${q.explain}` : ''}</div>`;
    }
    if (stuRally.idx < stuRally.qs.length - 1) {
      stuRally.idx++;
    } else {
      stuRally.done = true;
      stuRally.valCode = finishStuParityGame('rally', stuRally.score >= 7, stuRally.score * 6 + 10, stuRally.score, 10);
    }
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function answerStuRallyFree() {
    const inp = document.getElementById('stuRallyFreeIn');
    if (!inp || !inp.value.trim() || stuRally.done) return;
    const q = stuRally.qs[stuRally.idx];
    const res = typeof window.checkFreeMathAnswer === 'function' ? window.checkFreeMathAnswer(inp.value, q.options[q.correctIdx]) : { ok: false, missingNote: null };
    answerStuRally(res.ok ? q.correctIdx : -1, res.missingNote);
  }

  function renderStuRallyHtml() {
    if (!stuRally.qs.length) resetStuRally();
    if (stuRally.done) {
      return `<div class="sg-end-card" style="max-width:620px; margin:0 auto;">
        <div style="font-size:2.6rem;">⚡🏆</div>
        <div style="font-size:1.25rem; font-weight:900;">Quiz Express terminé : ${stuRally.score} / 10 !</div>
        ${stuRally.fb}
        ${stuRally.valCode ? `<div class="auto-code-box">${esc(stuRally.valCode)}</div><button type="button" class="btn btn-secondary" id="btnCopyRallyCode" onclick="copyStuGameCode('${esc(stuRally.valCode)}','Quiz Express','btnCopyRallyCode')">📋 Copier mon code</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="resetStuRally()">🔄 Nouveau Quiz</button>
      </div>`;
    }
    const q = stuRally.qs[stuRally.idx];
    return `<div style="max-width:720px; margin:0 auto; display:flex; flex-direction:column; gap:10px;">
      <div class="sg-bar">
        <div class="sg-bar-group">
          <select class="auto-select" onchange="stuRally.theme=this.value; resetStuRally();">${themeSelectOptions(stuRally.theme)}</select>
          <select class="auto-select" onchange="stuRally.answerMode=this.value; renderStudentGamesPanel();">
            <option value="qcm" ${stuRally.answerMode !== 'free' ? 'selected' : ''}>🎯 QCM (4 choix)</option>
            <option value="free" ${stuRally.answerMode === 'free' ? 'selected' : ''}>✍️ Réponse libre</option>
          </select>
        </div>
        <span class="passport-pill">Question ${stuRally.idx + 1}/10 • ✅ ${stuRally.score}</span>
      </div>
      <div class="sg-q-card">
        <span class="passport-pill" style="background:#eef2ff; color:#3730a3; align-self:center;">${q.cat}</span>
        <div class="sg-q-text">${q.q}</div>
        ${renderQcmOrFreeBox(stuRally.answerMode, q, 'answerStuRally', 'stuRallyFreeIn', 'answerStuRallyFree()', false)}
        ${stuRally.fb}
      </div>
    </div>`;
  }

  /* --- B4. 🏁 RELAIS CHRONO 5 ÉTAPES (ÉLÈVES) --- */
  const stuRelay = { theme: 'mix', answerMode: 'qcm', qs: [], step: 0, startAt: 0, elapsed: 0, fb: '', done: false, valCode: '' };

  function resetStuRelay() {
    stuRelay.qs = [1, 1, 2, 2, 3].map(d => genQ(stuRelay.theme, d));
    stuRelay.step = 0; stuRelay.startAt = Date.now(); stuRelay.elapsed = 0; stuRelay.fb = ''; stuRelay.done = false; stuRelay.valCode = '';
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function answerStuRelay(optIdx, missingNote) {
    if (stuRelay.done) return;
    const q = stuRelay.qs[stuRelay.step];
    if (optIdx === q.correctIdx) {
      beep(820, 0.1);
      if (stuRelay.step >= 4) {
        stuRelay.done = true;
        stuRelay.elapsed = Math.round((Date.now() - stuRelay.startAt) / 1000);
        stuRelay.valCode = finishStuParityGame('relay', true, 45, 5, 5);
        stuRelay.fb = `<div class="sg-fb ok">🏁 <strong>RELAIS BOUCLÉ en ${stuRelay.elapsed} s !</strong> (+45 XP)</div>`;
      } else {
        stuRelay.step++;
        stuRelay.fb = `<div class="sg-fb ok">✅ Témoin passé ! Étape ${stuRelay.step + 1}/5.${missingNote ? `<div class="unit-reminder-pill">${esc(missingNote)}</div>` : ''}</div>`;
      }
    } else {
      beep(220, 0.13);
      stuRelay.fb = `<div class="sg-fb err">❌ Faux ! Tu restes à l’étape ${stuRelay.step + 1}, nouvelle question… (Réponse : <strong>${q.options[q.correctIdx]}</strong>)</div>`;
      stuRelay.qs[stuRelay.step] = genQ(stuRelay.theme, stuRelay.step >= 4 ? 3 : (stuRelay.step >= 2 ? 2 : 1));
    }
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function answerStuRelayFree() {
    const inp = document.getElementById('stuRelayFreeIn');
    if (!inp || !inp.value.trim() || stuRelay.done) return;
    const q = stuRelay.qs[stuRelay.step];
    const res = typeof window.checkFreeMathAnswer === 'function' ? window.checkFreeMathAnswer(inp.value, q.options[q.correctIdx]) : { ok: false, missingNote: null };
    answerStuRelay(res.ok ? q.correctIdx : -1, res.missingNote);
  }

  function renderStuRelayHtml() {
    if (!stuRelay.qs.length) resetStuRelay();
    if (stuRelay.done) {
      return `<div class="sg-end-card" style="max-width:620px; margin:0 auto;">
        <div style="font-size:2.6rem;">🏁🏆</div>
        ${stuRelay.fb}
        ${stuRelay.valCode ? `<div class="auto-code-box">${esc(stuRelay.valCode)}</div><button type="button" class="btn btn-secondary" id="btnCopyRelayCode" onclick="copyStuGameCode('${esc(stuRelay.valCode)}','Relais Chrono','btnCopyRelayCode')">📋 Copier mon code</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="resetStuRelay()">🔄 Nouveau Relais</button>
      </div>`;
    }
    const q = stuRelay.qs[stuRelay.step];
    return `<div style="max-width:720px; margin:0 auto; display:flex; flex-direction:column; gap:10px;">
      <div class="sg-bar">
        <div class="sg-bar-group">
          <select class="auto-select" onchange="stuRelay.theme=this.value; resetStuRelay();">${themeSelectOptions(stuRelay.theme)}</select>
          <select class="auto-select" onchange="stuRelay.answerMode=this.value; renderStudentGamesPanel();">
            <option value="qcm" ${stuRelay.answerMode !== 'free' ? 'selected' : ''}>🎯 QCM</option>
            <option value="free" ${stuRelay.answerMode === 'free' ? 'selected' : ''}>✍️ Réponse libre</option>
          </select>
        </div>
        <div style="display:flex; gap:5px;">
          ${[0,1,2,3,4].map(i => `<span style="padding:3px 9px; border-radius:999px; font-weight:900; font-size:0.78rem; background:${i < stuRelay.step ? '#22c55e' : (i === stuRelay.step ? '#4f46e5' : '#e2e8f0')}; color:${i <= stuRelay.step ? '#fff' : '#475569'};">E${i+1}</span>`).join('')}
        </div>
      </div>
      <div class="sg-q-card">
        <span class="passport-pill" style="background:#fef3c7; color:#92400e; align-self:center;">🏁 Étape ${stuRelay.step + 1} / 5 • ${q.cat}</span>
        <div class="sg-q-text">${q.q}</div>
        ${renderQcmOrFreeBox(stuRelay.answerMode, q, 'answerStuRelay', 'stuRelayFreeIn', 'answerStuRelayFree()', false)}
        ${stuRelay.fb}
      </div>
    </div>`;
  }

  /* --- B5. 🏆 TOURNOI COUPE VS IA (ÉLÈVES) --- */
  const STU_TOURN_ROUNDS = [
    { name: 'Quart de finale', opp: '🤖 Bot Quart (⭐)', diff: 1, aiScore: 1 },
    { name: 'Demi-finale', opp: '🤖 Bot Demi (⭐⭐)', diff: 2, aiScore: 2 },
    { name: '🏆 FINALE', opp: '🤖 Boss Finale (⭐⭐⭐)', diff: 3, aiScore: 2 }
  ];
  const stuTourn = { theme: 'mix', answerMode: 'qcm', round: 0, qIdx: 0, pPts: 0, qs: [], fb: '', done: false, won: false, valCode: '' };

  function startStuTournRound(rIdx) {
    stuTourn.round = rIdx;
    stuTourn.qIdx = 0; stuTourn.pPts = 0;
    const r = STU_TOURN_ROUNDS[rIdx];
    stuTourn.qs = Array.from({ length: 3 }, () => genQ(stuTourn.theme, r.diff));
  }

  function resetStuTourney() {
    stuTourn.fb = ''; stuTourn.done = false; stuTourn.won = false; stuTourn.valCode = '';
    startStuTournRound(0);
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function answerStuTourney(optIdx, missingNote) {
    if (stuTourn.done) return;
    const q = stuTourn.qs[stuTourn.qIdx];
    const ok = optIdx === q.correctIdx;
    if (ok) { stuTourn.pPts++; beep(800, 0.1); stuTourn.fb = `<div class="sg-fb ok">✅ But marqué !${missingNote ? `<div class="unit-reminder-pill">${esc(missingNote)}</div>` : ''}</div>`; }
    else { beep(220, 0.12); stuTourn.fb = `<div class="sg-fb err">❌ Raté ! Réponse : <strong>${q.options[q.correctIdx]}</strong>.</div>`; }

    if (stuTourn.qIdx < 2) {
      stuTourn.qIdx++;
    } else {
      const r = STU_TOURN_ROUNDS[stuTourn.round];
      if (stuTourn.pPts >= r.aiScore) {
        if (stuTourn.round >= 2) {
          stuTourn.done = true; stuTourn.won = true;
          stuTourn.valCode = finishStuParityGame('tournament', true, 75, 9, 9);
          beep(960, 0.2);
        } else {
          stuTourn.fb = `<div class="sg-fb ok">🎉 ${r.name} remporté (${stuTourn.pPts}–${r.aiScore - 1}) ! Place à : <strong>${STU_TOURN_ROUNDS[stuTourn.round + 1].name}</strong> !</div>`;
          startStuTournRound(stuTourn.round + 1);
        }
      } else {
        stuTourn.done = true; stuTourn.won = false;
        stuTourn.valCode = finishStuParityGame('tournament', false, 15 + stuTourn.round * 15, stuTourn.pPts, 3);
      }
    }
    if (typeof window.renderStudentGamesPanel === 'function') window.renderStudentGamesPanel();
  }

  function answerStuTourneyFree() {
    const inp = document.getElementById('stuTournFreeIn');
    if (!inp || !inp.value.trim() || stuTourn.done) return;
    const q = stuTourn.qs[stuTourn.qIdx];
    const res = typeof window.checkFreeMathAnswer === 'function' ? window.checkFreeMathAnswer(inp.value, q.options[q.correctIdx]) : { ok: false, missingNote: null };
    answerStuTourney(res.ok ? q.correctIdx : -1, res.missingNote);
  }

  function renderStuTourneyHtml() {
    if (!stuTourn.qs.length) resetStuTourney();
    const r = STU_TOURN_ROUNDS[stuTourn.round];
    if (stuTourn.done) {
      return `<div class="sg-end-card" style="max-width:620px; margin:0 auto;">
        <div style="font-size:2.8rem;">${stuTourn.won ? '🏆' : '🤖'}</div>
        <div style="font-size:1.25rem; font-weight:900;">${stuTourn.won ? 'CHAMPION DU TOURNOI 4e ! (+75 XP)' : `Éliminé en ${r.name} ! Prends ta revanche !`}</div>
        ${stuTourn.valCode ? `<div class="auto-code-box">${esc(stuTourn.valCode)}</div><button type="button" class="btn btn-secondary" id="btnCopyTournCode" onclick="copyStuGameCode('${esc(stuTourn.valCode)}','Tournoi Coupe 4e','btnCopyTournCode')">📋 Copier mon code</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="resetStuTourney()">🔄 Nouveau Tournoi</button>
      </div>`;
    }
    const q = stuTourn.qs[stuTourn.qIdx];
    return `<div style="max-width:720px; margin:0 auto; display:flex; flex-direction:column; gap:10px;">
      <div class="sg-bar">
        <div class="sg-bar-group">
          <select class="auto-select" onchange="stuTourn.theme=this.value; resetStuTourney();">${themeSelectOptions(stuTourn.theme)}</select>
          <select class="auto-select" onchange="stuTourn.answerMode=this.value; renderStudentGamesPanel();">
            <option value="qcm" ${stuTourn.answerMode !== 'free' ? 'selected' : ''}>🎯 QCM</option>
            <option value="free" ${stuTourn.answerMode === 'free' ? 'selected' : ''}>✍️ Réponse libre</option>
          </select>
        </div>
        <span class="passport-pill" style="background:#fef3c7; color:#92400e;">${r.name} • vs ${r.opp}</span>
      </div>
      <div class="sg-q-card">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
          <span class="passport-pill">Question ${stuTourn.qIdx + 1}/3</span>
          <span class="passport-pill" style="background:#dcfce7; color:#15803d;">Score : ${stuTourn.pPts} (objectif ≥ ${r.aiScore})</span>
        </div>
        <div class="sg-q-text">${q.q}</div>
        ${renderQcmOrFreeBox(stuTourn.answerMode, q, 'answerStuTourney', 'stuTournFreeIn', 'answerStuTourneyFree()', false)}
        ${stuTourn.fb}
      </div>
    </div>`;
  }

  /* EXPOSITIONS GLOBALES */
  window.renderTbiPixelArtUI = renderTbiPixelArtUI;
  window.resetTbiPixelArt = resetTbiPixelArt;
  window.clickTbiPixelCell = clickTbiPixelCell;
  window.answerTbiPixel = answerTbiPixel;
  window.answerTbiPixelFree = answerTbiPixelFree;
  window.tbiPixSet = (k, v) => { tbiPix[k] = v; if (k === 'motif' || k === 'fastMode') resetTbiPixelArt(); else renderTbiPixelArtUI(); };
  window.tbiPixAward = () => { if (!tbiPix.awarded) { awardTbiIlot(tbiPix.teamIdx, 3); tbiPix.awarded = true; renderTbiPixelArtUI(); } };

  window.renderTbiMazeUI = renderTbiMazeUI;
  window.resetTbiMaze = resetTbiMaze;
  window.clickTbiMazeCell = clickTbiMazeCell;
  window.answerTbiMaze = answerTbiMaze;
  window.answerTbiMazeFree = answerTbiMazeFree;
  window.tbiMazeSet = (k, v) => { tbiMaze[k] = v; renderTbiMazeUI(); };
  window.tbiMazeAward = () => { if (!tbiMaze.awarded) { awardTbiIlot(tbiMaze.teamIdx, 2); tbiMaze.awarded = true; renderTbiMazeUI(); } };

  window.renderTbiWordSearchUI = renderTbiWordSearchUI;
  window.initTbiWordSearch = initTbiWordSearch;
  window.clickTbiWsCell = clickTbiWsCell;
  window.tbiWs = tbiWs;
  window.tbiWsSetTheme = (v) => { tbiWs.theme = v; initTbiWordSearch(); };
  window.tbiWsToggleSol = () => { tbiWs.showSol = !tbiWs.showSol; renderTbiWordSearchUI(); };
  window.tbiWsToggleDefs = () => { tbiWs.showDefs = !tbiWs.showDefs; renderTbiWordSearchUI(); };
  window.tbiWsToggleEn = () => { tbiWs.showEn = !tbiWs.showEn; renderTbiWordSearchUI(); };
  window.tbiWsAward = () => { if (!tbiWs.awarded) { awardTbiIlot(tbiWs.teamIdx, 2); tbiWs.awarded = true; renderTbiWordSearchUI(); } };

  window.renderTbiTarsiaUI = renderTbiTarsiaUI;
  window.initTbiTarsia = initTbiTarsia;
  window.clickTbiTarsiaCard = clickTbiTarsiaCard;
  window.tbiTarsia = tbiTarsia;
  window.tbiTarsiaSetTheme = (v) => { tbiTarsia.theme = v; initTbiTarsia(); };
  window.tbiTarsiaAward = () => { if (!tbiTarsia.awarded) { awardTbiIlot(tbiTarsia.teamIdx, 2); tbiTarsia.awarded = true; renderTbiTarsiaUI(); } };

  window.renderStuTabooHtml = renderStuTabooHtml;
  window.startStuTaboo = startStuTaboo;
  window.stopStuTabooTimer = stopStuTabooTimer;
  window.stuTabooNext = stuTabooNext;

  window.renderStuBingoHtml = renderStuBingoHtml;
  window.resetStuBingo = resetStuBingo;
  window.clickStuBingoCell = clickStuBingoCell;
  window.stuBingo = stuBingo;

  window.renderStuRallyHtml = renderStuRallyHtml;
  window.resetStuRally = resetStuRally;
  window.answerStuRally = answerStuRally;
  window.answerStuRallyFree = answerStuRallyFree;
  window.stuRally = stuRally;

  window.renderStuRelayHtml = renderStuRelayHtml;
  window.resetStuRelay = resetStuRelay;
  window.answerStuRelay = answerStuRelay;
  window.answerStuRelayFree = answerStuRelayFree;
  window.stuRelay = stuRelay;

  window.renderStuTourneyHtml = renderStuTourneyHtml;
  window.resetStuTourney = resetStuTourney;
  window.answerStuTourney = answerStuTourney;
  window.answerStuTourneyFree = answerStuTourneyFree;
  window.stuTourn = stuTourn;
})();;
/* --- END js/v189_games_parity.js --- */

/* --- BEGIN js/v195_modules.js --- */
/* ==========================================================================
 * MODULES v195 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. 📌 Barre de Favoris Épinglés personnalisable (Hub Prof TBI)
 *   2. 🧩 Lanceurs unifiés « Esprit Critique (4 modes) » & « Oral & Débat (4 modes) »
 *   3. 🎯 Parcours « Préparer mon contrôle » en 3 étapes (Portail Élèves + PH-REV)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  /* ========================================================================
   * 1. 📌 FAVORIS ÉPINGLÉS SUR LE HUB PROF (index.html)
   * ======================================================================== */
  const FAV_KEY = 'ph_maths4e_hub_favs_v1';
  const FAV_CATALOG = [
    { id: 'fiveq',   label: '⏱️ 5 Q / 5 min',        run: () => window.openFiveQSetupModal && window.openFiveQSetupModal() },
    { id: 'err',     label: '🕵️ Trouve l’erreur',    run: () => window.openErrorRitual && window.openErrorRitual('all') },
    { id: 'morpion', label: '⭕ Morpion TBI',         run: () => window.openGamesModal && window.openGamesModal('morpion') },
    { id: 'manip',   label: '🧱 Manipulateurs',       run: () => window.openManipLab && window.openManipLab('home') },
    { id: 'can',     label: '🏃‍♂️ Course Nombres',    run: () => window.openCourseNombresModal && window.openCourseNombresModal() },
    { id: 'crit',    label: '⚡ Esprit Critique',     run: () => openEspritCritiqueHub() },
    { id: 'oral',    label: '🎤 Oral & Débat',        run: () => openOralDebatHub() },
    { id: 'belts',   label: '🥋 Ceintures',           run: () => window.openBeltsModal && window.openBeltsModal() },
    { id: 'copie',   label: '🔍 Copie (Ligne fausse)',run: () => window.openCopyErrModal && window.openCopyErrModal() },
    { id: 'diff',    label: '🎯 Difficulté (Préreq.)',run: () => window.openDiffTreeModal && window.openDiffTreeModal() },
    { id: 'taches',  label: '🧩 Tâches Complexes',    run: () => window.openComplexTasksModal && window.openComplexTasksModal() },
    { id: 'duel',    label: '⚔️ Duel TBI',            run: () => window.openDuelModal && window.openDuelModal('hub') },
    { id: 'ruche',   label: '🐝 La Ruche',            run: () => window.openRucheModal && window.openRucheModal() },
    { id: 'roue',    label: '🎡 Roue TBI',            run: () => window.openWheelModal && window.openWheelModal('students') },
    { id: 'anim',    label: '🎬 Labo Animations',     run: () => window.openVisualLab && window.openVisualLab() },
    { id: 'dnb',     label: '🎓 Épreuve DNB /6',      run: () => window.openDnbModal && window.openDnbModal() },
    { id: 'bilan',   label: '📊 Bilan Séance',        run: () => window.openSessionBilanModal && window.openSessionBilanModal() },
    { id: 'ticket',  label: '🎟️ Ticket Sortie',       run: () => window.openTicketSortieModal && window.openTicketSortieModal() }
  ];
  const DEFAULT_FAVS = ['fiveq', 'err', 'morpion', 'manip', 'can'];

  function loadFavs() {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr.filter(id => FAV_CATALOG.some(f => f.id === id));
      }
    } catch (e) {}
    return DEFAULT_FAVS.slice();
  }

  function saveFavs(arr) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function renderHubFavBar() {
    const container = document.querySelector('#viewHub .hub-container');
    if (!container) return;
    let bar = document.getElementById('hubFavBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'hubFavBar';
      bar.className = 'hub-fav-bar';
      container.insertBefore(bar, container.firstChild);
    }
    const favIds = loadFavs();
    const items = favIds.map(id => FAV_CATALOG.find(f => f.id === id)).filter(Boolean);
    bar.innerHTML = `
      <span class="hub-fav-label">📌 Favoris :</span>
      <div class="hub-fav-list">
        ${items.map(it => `<button type="button" class="hub-fav-chip" onclick="window.runHubFav('${it.id}')">${esc(it.label)}</button>`).join('')}
      </div>
      <button type="button" class="hub-fav-edit-btn" onclick="window.openHubFavEditor()" title="Choisir tes outils épinglés (jusqu’à 8)">⚙️ Épingler</button>`;
  }

  function openHubFavEditor() {
    let ov = document.getElementById('hubFavEditorOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'hubFavEditorOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:420; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    const favs = new Set(loadFavs());
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:620px; width:100%; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.05rem;">📌 Personnaliser mes Favoris du Hub (max 8)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('hubFavEditorOverlay').style.display='none'">✕</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(175px, 1fr)); gap:7px; max-height:56vh; overflow-y:auto;">
          ${FAV_CATALOG.map(f => {
            const on = favs.has(f.id);
            return `<button type="button" class="btn ${on ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start; padding:8px 10px; font-size:0.82rem;" onclick="window.toggleHubFavId('${f.id}')">${on ? '✓ ' : ''}${esc(f.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.8rem;" onclick="window.resetHubFavs()">↺ Par défaut</button>
          <button type="button" class="btn btn-primary" style="padding:7px 16px;" onclick="document.getElementById('hubFavEditorOverlay').style.display='none'">✓ Terminer</button>
        </div>
      </div>`;
    ov.style.display = 'flex';
  }

  window.runHubFav = (id) => {
    const f = FAV_CATALOG.find(x => x.id === id);
    if (f && typeof f.run === 'function') f.run();
  };
  window.openHubFavEditor = openHubFavEditor;
  window.toggleHubFavId = (id) => {
    let arr = loadFavs();
    if (arr.includes(id)) {
      if (arr.length > 1) arr = arr.filter(x => x !== id);
    } else if (arr.length < 8) {
      arr.push(id);
    }
    saveFavs(arr);
    renderHubFavBar();
    openHubFavEditor();
  };
  window.resetHubFavs = () => {
    saveFavs(DEFAULT_FAVS.slice());
    renderHubFavBar();
    openHubFavEditor();
  };

  /* ========================================================================
   * 2. 🧩 LANCEURS UNIFIÉS : ESPRIT CRITIQUE (4 MODES) & ORAL/DÉBAT (4 MODES)
   * ======================================================================== */
  function openUnifiedRitualHub(title, subtitle, cards) {
    let ov = document.getElementById('v195RitualHubOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'v195RitualHubOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:415; background:rgba(15,23,42,0.8); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    window._v195HubCards = cards;
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:660px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <div>
            <strong style="font-size:1.12rem;">${esc(title)}</strong>
            <div style="font-size:0.82rem; color:#475569; font-weight:600; margin-top:2px;">${esc(subtitle)}</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:5px 11px;" onclick="document.getElementById('v195RitualHubOverlay').style.display='none'">✕ Fermer</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:10px;">
          ${cards.map((c, i) => `
            <button type="button" onclick="window._runV195HubCard(${i})" style="text-align:left; padding:14px; border-radius:14px; border:2px solid #cbd5e1; background:#f8fafc; color:#0f172a; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; gap:5px; transition:transform 0.12s ease;">
              <div style="font-size:1rem; font-weight:900;">${esc(c.title)}</div>
              <div style="font-size:0.82rem; color:#475569; font-weight:600;">${esc(c.desc)}</div>
            </button>`).join('')}
        </div>
      </div>`;
    ov.style.display = 'flex';
  }

  window._runV195HubCard = (i) => {
    const ov = document.getElementById('v195RitualHubOverlay');
    if (ov) ov.style.display = 'none';
    const c = window._v195HubCards && window._v195HubCards[i];
    if (c && typeof c.run === 'function') c.run();
  };

  function openEspritCritiqueHub() {
    openUnifiedRitualHub(
      '⚡ Esprit Critique & Vrai/Faux (4 modes)',
      'Choisis le rituel adapté à ta séance (5 min au TBI) :',
      [
        { title: '⚡ Vrai ou Faux Éclair (30 Q)', desc: 'Affirmations rapides de 4e avec justification immédiate.', run: () => window.openVfxModal && window.openVfxModal() },
        { title: '🔄 Vrai / Faux & Contre-Exemple', desc: 'Trouver un contre-exemple numérique pour réfuter une règle fausse.', run: () => window.openVfCounterExampleModal && window.openVfCounterExampleModal() },
        { title: '🧠 Piège ou Astuce ? (16 Q)', desc: 'Repérer les erreurs classiques de calcul avant de tomber dedans.', run: () => window.openPiegeAstuceModal && window.openPiegeAstuceModal() },
        { title: '🔍 Résultat Plausible ? (32+ Q)', desc: 'Estimer l’ordre de grandeur pour valider ou rejeter un résultat.', run: () => window.openPlausibilityModal && window.openPlausibilityModal() }
      ]
    );
  }

  function openOralDebatHub() {
    openUnifiedRitualHub(
      '🎤 Rituels Oral & Débat (4 modes)',
      'Faire verbaliser la démarche mathématique en classe entière :',
      [
        { title: '🎤 Oral Maths 2 min (20 cartes)', desc: 'Expliquer une notion ou une méthode à l’oral en 2 minutes.', run: () => window.openOralRitualModal && window.openOralRitualModal() },
        { title: '🎤 Justification à l’Oral (16 cartes)', desc: 'S’appuyer sur les connecteurs logiques (Or / Donc / Car).', run: () => window.openOralJustifModal && window.openOralJustifModal() },
        { title: '🗣️ Débat « Qui a raison ? » (15)', desc: 'Départager 2 élèves aux démarches opposées au tableau.', run: () => window.openDebateModal && window.openDebateModal() },
        { title: '🎲 Complète la Phrase (12 cartes)', desc: 'Compléter une propriété ou un théorème de 4e à l’oral.', run: () => window.openSentenceCompleteModal && window.openSentenceCompleteModal() }
      ]
    );
  }

  window.openEspritCritiqueHub = openEspritCritiqueHub;
  window.openOralDebatHub = openOralDebatHub;

  /* ========================================================================
   * 3. 🎯 PARCOURS « PRÉPARER MON CONTRÔLE » (PORTAIL ÉLÈVES — 3 ÉTAPES + PH-REV)
   * ======================================================================== */
  const CH_TO_THEME = {
    'produit-en-croix': 'proportionnalite', 'pythagore': 'pythagore', 'nombres-relatifs': 'relatifs',
    'fractions': 'fractions', 'calcul-litteral-equations': 'equations', 'puissances': 'puissances',
    'thales': 'thales', 'statistiques': 'stats', 'probabilites': 'probas', 'espace-volumes': 'volumes',
    'cosinus': 'cosinus', 'transformations': 'transformations', 'grandeurs-composees': 'vitesse'
  };

  const prepDs = {
    selectedChIds: ['pythagore', 'nombres-relatifs'],
    phase: 'setup',
    s1Qs: [], s1Idx: 0, s1Score: 0,
    s2Copies: [], s2Idx: 0, s2Rev: false, s2Score: 0,
    s3Qs: [], s3Idx: 0, s3Score: 0,
    fb: '', valCode: ''
  };

  function togglePrepDsCh(chId) {
    const i = prepDs.selectedChIds.indexOf(chId);
    if (i !== -1) {
      if (prepDs.selectedChIds.length > 1) prepDs.selectedChIds.splice(i, 1);
    } else if (prepDs.selectedChIds.length < 3) {
      prepDs.selectedChIds.push(chId);
    }
    renderPrepDsUI();
  }

  function startPrepDsRun() {
    if ((!window.ERROR_BANK || !window.ERROR_BANK.length) && window.PH_LAZY && window.PH_LAZY.ensureErrorBank) {
      window.PH_LAZY.ensureErrorBank().then(() => startPrepDsRun());
      return;
    }
    const ids = prepDs.selectedChIds.length ? prepDs.selectedChIds : ['pythagore'];
    const themes = ids.map(id => CH_TO_THEME[id] || 'mix');
    const mkQ = (i, diff) => (typeof window.genDuelQuestion === 'function')
      ? window.genDuelQuestion(themes[i % themes.length], diff)
      : { cat: 'Maths 4e', q: 'Calcule −5 + 12', options: ['7', '−7', '17', '−17'], correctIdx: 0, explain: '−5 + 12 = 7.' };

    prepDs.s1Qs = Array.from({ length: 5 }, (_, i) => mkQ(i, 1));
    prepDs.s1Idx = 0; prepDs.s1Score = 0;

    const bank = (typeof window.ERROR_BANK !== 'undefined' && Array.isArray(window.ERROR_BANK)) ? window.ERROR_BANK : [];
    const matching = bank.filter(m => ids.includes(m.chapterId));
    const pool = matching.length >= 2 ? matching : bank;
    const picked = pool.slice().sort(() => Math.random() - 0.5).slice(0, 2);
    prepDs.s2Copies = picked.map(m => Object.assign({ chapterLabel: m.chapterLabel, title: m.title }, m.generate()));
    prepDs.s2Idx = 0; prepDs.s2Rev = false; prepDs.s2Score = 0;

    prepDs.s3Qs = Array.from({ length: 3 }, (_, i) => mkQ(i, 2));
    prepDs.s3Idx = 0; prepDs.s3Score = 0;

    prepDs.fb = ''; prepDs.valCode = '';
    prepDs.phase = 'step1';
    renderPrepDsUI();
  }

  function answerPrepDsQ(stepNum, optIdx) {
    const arr = stepNum === 1 ? prepDs.s1Qs : prepDs.s3Qs;
    const idx = stepNum === 1 ? prepDs.s1Idx : prepDs.s3Idx;
    const q = arr[idx];
    if (!q) return;
    const ok = optIdx === q.correctIdx;
    if (ok) {
      if (stepNum === 1) prepDs.s1Score++; else prepDs.s3Score++;
      prepDs.fb = '<div class="sg-fb ok">✅ Exact ! Continue comme ça !</div>';
    } else {
      prepDs.fb = `<div class="sg-fb err">❌ Raté ! Réponse : <strong>${q.options[q.correctIdx]}</strong>.${q.explain ? ` 💡 ${q.explain}` : ''}</div>`;
    }
    if (stepNum === 1) {
      if (prepDs.s1Idx < 4) prepDs.s1Idx++;
      else { prepDs.phase = prepDs.s2Copies.length ? 'step2' : 'step3'; prepDs.fb = ''; }
    } else {
      if (prepDs.s3Idx < 2) prepDs.s3Idx++;
      else finishPrepDs();
    }
    renderPrepDsUI();
  }

  function recordPrepDsErr(found) {
    if (found) prepDs.s2Score++;
    prepDs.s2Rev = false;
    if (prepDs.s2Idx < prepDs.s2Copies.length - 1) {
      prepDs.s2Idx++;
    } else {
      prepDs.phase = 'step3';
      prepDs.fb = '';
    }
    renderPrepDsUI();
  }

  function finishPrepDs() {
    prepDs.phase = 'summary';
    const tot = 5 + prepDs.s2Copies.length + 3;
    const score = prepDs.s1Score + prepDs.s2Score + prepDs.s3Score;
    const pct = Math.round((score / tot) * 100);
    if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_prep_ds_4e', score * 8 + 20, pct);
    if (typeof window.buildAutoValidationCode === 'function') prepDs.valCode = window.buildAutoValidationCode(score, tot, 'REV');
    if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
  }

  function renderPrepDsUI(targetId) {
    const box = document.getElementById(targetId || 'stuPrepDsWrap');
    if (!box) return;
    const chs = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

    if (prepDs.phase === 'setup') {
      box.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div>
            <strong style="font-size:1.08rem; color:#1e1b4b;">🎯 Parcours « Préparer mon contrôle » (10 min • 3 étapes)</strong>
            <div style="font-size:0.84rem; color:#475569; font-weight:600; margin-top:3px;">Coche <strong>1 à 3 chapitres</strong> de ton prochain contrôle : l’appli enchaîne 5 automatismes → 2 copies à corriger → 3 questions bilan avec un code Pronote unique.</div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(190px, 1fr)); gap:7px;">
            ${chs.map(ch => {
              const on = prepDs.selectedChIds.includes(ch.id);
              return `<button type="button" class="btn ${on ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start; text-align:left; padding:8px 10px; font-size:0.8rem;" onclick="window.togglePrepDsCh('${ch.id}')">${on ? '✓ ' : ''}${esc(ch.tag)} • ${esc(ch.title)}</button>`;
            }).join('')}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span class="passport-pill">📌 ${prepDs.selectedChIds.length} / 3 chapitre(s) sélectionné(s)</span>
            <button type="button" class="btn btn-primary" style="padding:10px 22px; font-size:0.95rem;" onclick="window.startPrepDsRun()">🚀 Lancer mon parcours révision</button>
          </div>
        </div>`;
      return;
    }

    if (prepDs.phase === 'step1' || prepDs.phase === 'step3') {
      const isS1 = prepDs.phase === 'step1';
      const q = isS1 ? prepDs.s1Qs[prepDs.s1Idx] : prepDs.s3Qs[prepDs.s3Idx];
      const num = isS1 ? `${prepDs.s1Idx + 1}/5` : `${prepDs.s3Idx + 1}/3`;
      box.innerHTML = `
        <div class="sg-q-card" style="max-width:720px; margin:0 auto;">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
            <span class="passport-pill" style="background:#eef2ff; color:#312e81;">${isS1 ? '⚡ Étape 1/3 : Automatismes' : '🎓 Étape 3/3 : Mini-Quiz Bilan'} (${num})</span>
            <span class="passport-pill">${q.cat}</span>
          </div>
          <div class="sg-q-text">${q.q}</div>
          <div class="duel-opts-grid">
            ${q.options.map((o, i) => `<button type="button" class="duel-opt" onclick="window.answerPrepDsQ(${isS1 ? 1 : 3}, ${i})">${o}</button>`).join('')}
          </div>
          ${prepDs.fb}
        </div>`;
      return;
    }

    if (prepDs.phase === 'step2') {
      const cur = prepDs.s2Copies[prepDs.s2Idx];
      box.innerHTML = `
        <div class="sg-q-card" style="max-width:720px; margin:0 auto; text-align:left;">
          <span class="passport-pill" style="background:#fef3c7; color:#92400e; align-self:flex-start;">🕵️ Étape 2/3 : Trouve l’erreur (${prepDs.s2Idx + 1}/${prepDs.s2Copies.length}) • ${esc(cur.chapterLabel)}</span>
          <div style="font-size:0.95rem; font-weight:700;">${cur.enonce}</div>
          <div class="err-copy-sheet" style="width:100%;">
            <div style="font-size:0.8rem; font-weight:900; color:#92400e; margin-bottom:6px;">📝 Copie de ${esc(cur.studentName)} :</div>
            ${cur.copieHtml}
          </div>
          ${!prepDs.s2Rev ? `
            <button type="button" class="btn btn-primary" style="align-self:center; padding:10px 22px;" onclick="window.revealPrepDsErr()">👁️ Révéler l’erreur &amp; la correction</button>` : `
            <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:10px; padding:10px; font-size:0.88rem; color:#991b1b;"><strong>❌ L’erreur :</strong> ${cur.erreurHtml}</div>
            <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:10px; padding:10px; font-size:0.88rem; color:#14532d;"><strong>✅ Correction :</strong> ${cur.correctionHtml}</div>
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
              <button type="button" class="btn btn-success" onclick="window.recordPrepDsErr(true)">✅ J’avais trouvé l’erreur !</button>
              <button type="button" class="btn btn-danger" onclick="window.recordPrepDsErr(false)">❌ Je n’avais pas vu → Suite</button>
            </div>`}
        </div>`;
      return;
    }

    const tot = 5 + prepDs.s2Copies.length + 3;
    const score = prepDs.s1Score + prepDs.s2Score + prepDs.s3Score;
    box.innerHTML = `
      <div class="sg-end-card" style="max-width:640px; margin:0 auto;">
        <div style="font-size:2.6rem;">🎯🏆</div>
        <div style="font-size:1.25rem; font-weight:900;">Parcours Contrôle terminé : ${score} / ${tot} !</div>
        <div style="font-size:0.88rem; font-weight:700; color:#475569;">⚡ Automatismes : ${prepDs.s1Score}/5 • 🕵️ Copies : ${prepDs.s2Score}/${prepDs.s2Copies.length} • 🎓 Bilan : ${prepDs.s3Score}/3</div>
        ${prepDs.valCode ? `
          <div class="auto-code-box">${esc(prepDs.valCode)}</div>
          <button type="button" class="btn btn-secondary" id="btnCopyPrepDsCode" onclick="window.copyPrepDsCode()">📋 Copier mon code (Pronote)</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="window.resetPrepDs()">🔄 Préparer un autre contrôle</button>
      </div>`;
  }

  window.renderPrepDsUI = renderPrepDsUI;
  window.togglePrepDsCh = togglePrepDsCh;
  window.startPrepDsRun = startPrepDsRun;
  window.answerPrepDsQ = answerPrepDsQ;
  window.revealPrepDsErr = () => { prepDs.s2Rev = true; renderPrepDsUI(); };
  window.recordPrepDsErr = recordPrepDsErr;
  window.resetPrepDs = () => { prepDs.phase = 'setup'; renderPrepDsUI(); };
  window.copyPrepDsCode = () => {
    if (!prepDs.valCode) return;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(`🎯 Préparer mon contrôle 4e — Code : ${prepDs.valCode}`).catch(() => {});
    const b = document.getElementById('btnCopyPrepDsCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'hub_crit', cat: '⚡ Rituel', icon: '⚡', label: 'Esprit Critique & Vrai/Faux (4 modes unifiés)', kw: 'esprit critique vrai faux contre exemple piege astuce plausible', run: openEspritCritiqueHub });
    window.registerCmdTool({ id: 'hub_oral', cat: '🎤 Rituel', icon: '🎤', label: 'Rituels Oral & Débat (4 modes unifiés)', kw: 'oral debat justification qui a raison complete phrase', run: openOralDebatHub });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const a = document.getElementById('hubFavEditorOverlay'); if (a) a.style.display = 'none';
      const b = document.getElementById('v195RitualHubOverlay'); if (b) b.style.display = 'none';
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderHubFavBar);
  else renderHubFavBar();
})();;
/* --- END js/v195_modules.js --- */
