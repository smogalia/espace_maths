/* ==========================================================================
 * MODULE JEUX PRO & OUTILS CLASSE — 4e (Collège Paul Hermann — v126)
 *   1. Loto / Bingo Mathématique (TBI + 30 cartons uniques PDF)
 *   2. Puissance 4 Mathématique (TBI 6×5 avec gravité, 30 thèmes, 3 niveaux)
 *   3. Cadenas à 4 chiffres — Mini Escape Game TBI (19 chapitres)
 *   4. Interro Flash 5 min (Sujet A / Sujet B — 4 coupons par page A4)
 *   5. Plan de classe interactif (glisser-déposer, absents, participation, tirage)
 *   6. Groupes de besoin automatiques depuis le Vérificateur de codes Pronote
 *   7. Correcteur TBI du « Défi du jour » commun (PRNG déterministe par date)
 * ========================================================================== */

/* ==========================================================================
 * 1. 🎱 LOTO / BINGO MATHÉMATIQUE (TBI + 30 CARTONS UNIQUES PDF)
 * ========================================================================== */
const BINGO_BANKS = {
  relatifs: {
    label: '± Nombres relatifs',
    items: [
      ['−8 + 3', '−5'], ['4 − 11', '−7'], ['−6 − 4', '−10'], ['3 − (−5)', '8'],
      ['−9 + 15', '6'], ['(−3) × (−4)', '12'], ['−5 × 3', '−15'], ['4 × (−2)', '−8'],
      ['−24 ÷ 6', '−4'], ['−18 ÷ (−2)', '9'], ['−2 + 5', '3'], ['7 − 10', '−3'],
      ['−6 + 6', '0'], ['(−4)²', '16'], ['−3²', '−9'], ['−12 + 1', '−11'],
      ['2 − (−12)', '14'], ['−36 ÷ (−2)', '18'], ['−7 − (−5)', '−2'], ['5 × (−4)', '−20']
    ]
  },
  tables: {
    label: '✖️ Tables & Calcul mental',
    items: [
      ['7 × 8', '56'], ['6 × 9', '54'], ['8 × 9', '72'], ['7 × 6', '42'],
      ['8 × 6', '48'], ['9 × 7', '63'], ['8 × 8', '64'], ['9 × 9', '81'],
      ['12 × 3', '36'], ['7 × 7', '49'], ['12 × 5', '60'], ['9 × 5', '45'],
      ['14 × 2', '28'], ['11 × 8', '88'], ['15 × 6', '90'], ['64 ÷ 2', '32'],
      ['100 − 25', '75'], ['18 × 2', '36*'], ['96 ÷ 4', '24'], ['12 × 7', '84']
    ].filter(x => x[1] !== '36*')
  },
  carres: {
    label: '√ Carrés & Racines carrées',
    items: [
      ['√4', '2'], ['√9', '3'], ['√16', '4'], ['√25', '5'],
      ['√36', '6'], ['√49', '7'], ['√64', '8'], ['√81', '9'],
      ['√100', '10'], ['√121', '11'], ['√144', '12'], ['√169', '13'],
      ['√196', '14'], ['√225', '15'], ['4²', '16'], ['6²', '36'],
      ['7²', '49'], ['9²', '81'], ['11²', '121'], ['12²', '144']
    ]
  },
  fractions: {
    label: '🍰 Fractions ↔ Décimaux & %',
    items: [
      ['1/2', '0,5'], ['1/4', '0,25'], ['3/4', '0,75'], ['1/5', '0,2'],
      ['2/5', '0,4'], ['3/5', '0,6'], ['4/5', '0,8'], ['1/10', '0,1'],
      ['3/10', '0,3'], ['7/10', '0,7'], ['9/10', '0,9'], ['3/2', '1,5'],
      ['5/4', '1,25'], ['9/4', '2,25'], ['1/8', '0,125'], ['3/8', '0,375'],
      ['1/20', '0,05'], ['5/2', '2,5']
    ]
  },
  equations: {
    label: '⚖️ Équations (Trouver x)',
    items: [
      ['2x = 6', '3'], ['3x = 12', '4'], ['5x = 25', '5'], ['4x = 24', '6'],
      ['3x = 21', '7'], ['6x = 48', '8'], ['2x = 18', '9'], ['4x = 40', '10'],
      ['x + 7 = 18', '11'], ['x − 3 = 9', '12'], ['2x + 1 = 3', '1'], ['3x − 2 = 4', '2'],
      ['2x + 5 = 5', '0'], ['x + 6 = 5', '−1'], ['3x = −6', '−2'], ['2x = −6', '−3'],
      ['x + 9 = 5', '−4'], ['4x = −20', '−5']
    ]
  },
  pourcentages: {
    label: '🏷️ Coeff. multiplicateur & %',
    items: [
      ['+10 %', '× 1,1'], ['+20 %', '× 1,2'], ['+25 %', '× 1,25'], ['+30 %', '× 1,3'],
      ['+50 %', '× 1,5'], ['+5 %', '× 1,05'], ['+15 %', '× 1,15'], ['+40 %', '× 1,4'],
      ['+100 %', '× 2'], ['−10 %', '× 0,9'], ['−20 %', '× 0,8'], ['−25 %', '× 0,75'],
      ['−30 %', '× 0,7'], ['−50 %', '× 0,5'], ['−15 %', '× 0,85'], ['−5 %', '× 0,95'],
      ['−40 %', '× 0,6'], ['−60 %', '× 0,4']
    ]
  },
  puissances: {
    label: '🔟 Puissances de 10 & Préfixes',
    items: [
      ['10⁰', '1'], ['10¹', '10'], ['10²', '100'], ['10³', '1 000'],
      ['10⁴', '10 000'], ['10⁵', '100 000'], ['10⁶', '1 000 000'], ['10⁻¹', '0,1'],
      ['10⁻²', '0,01'], ['10⁻³', '0,001'], ['2³', '8'], ['2⁴', '16'],
      ['2⁵', '32'], ['3³', '27'], ['5³', '125'], ['Préfixe kilo', '10³'],
      ['Préfixe Méga', '10⁶'], ['Préfixe Giga', '10⁹'], ['Préfixe milli', '10⁻³'], ['Préfixe micro', '10⁻⁶']
    ]
  },
  conversions: {
    label: '⏱️ Durées, Vitesses & Volumes',
    items: [
      ['30 min (en h)', '0,5 h'], ['15 min (en h)', '0,25 h'], ['45 min (en h)', '0,75 h'], ['1 h 30 (en h)', '1,5 h'],
      ['1 h 15 (en h)', '1,25 h'], ['2 h 30 (en h)', '2,5 h'], ['2 h 45 (en h)', '2,75 h'], ['5 m/s (km/h)', '18 km/h'],
      ['10 m/s (km/h)', '36 km/h'], ['15 m/s (km/h)', '54 km/h'], ['20 m/s (km/h)', '72 km/h'], ['25 m/s (km/h)', '90 km/h'],
      ['30 m/s (km/h)', '108 km/h'], ['1 dm³ (en L)', '1 L'], ['1 m³ (en L)', '1 000 L'], ['2,5 m³ (en L)', '2 500 L'],
      ['500 cm³ (en L)', '0,5 L'], ['250 cm³ (en L)', '0,25 L']
    ]
  }
};

const bingoState = {
  theme: 'relatifs',
  deck: [],
  called: [],      // [{ q, a }]
  current: null,   // { q, a }
  revealed: false,
  autoReveal: false
};

function getBingoPoolForTheme(theme) {
  const bank = BINGO_BANKS[theme] || BINGO_BANKS.relatifs;
  const seenAns = new Set();
  const clean = [];
  bank.items.forEach(([q, a]) => {
    if (!seenAns.has(a)) {
      seenAns.add(a);
      clean.push({ q, a });
    }
  });
  return clean;
}

function initBingoGame(theme) {
  if (theme) bingoState.theme = theme;
  bingoState.deck = shuffle(getBingoPoolForTheme(bingoState.theme));
  bingoState.called = [];
  bingoState.current = null;
  bingoState.revealed = false;
  if (gamesActiveTab === 'bingo') renderBingoUI();
}

function drawNextBingoCall() {
  if (!bingoState.deck.length && !bingoState.called.length) initBingoGame();
  if (!bingoState.deck.length) return;
  const next = bingoState.deck.pop();
  bingoState.current = next;
  bingoState.called.unshift(next);
  bingoState.revealed = !!bingoState.autoReveal;
  if (typeof playPickerTone === 'function') playPickerTone(620, 0.1, 0.5);
  renderBingoUI();
}

function revealBingoAnswer() {
  if (!bingoState.current) return;
  bingoState.revealed = true;
  if (typeof playPickerTone === 'function') playPickerTone(820, 0.1, 0.45);
  renderBingoUI();
}

function printBingoCards30() {
  const bank = BINGO_BANKS[bingoState.theme] || BINGO_BANKS.relatifs;
  const pool = getBingoPoolForTheme(bingoState.theme);
  const answers = pool.map(it => it.a);
  if (answers.length < 9) return;

  const cards = [];
  const usedSigs = new Set();
  let guard = 0;
  while (cards.length < 30 && guard < 800) {
    guard++;
    const grid = shuffle([...answers]).slice(0, 9);
    const sig = [...grid].sort().join('|');
    if (!usedSigs.has(sig) || guard > 300) {
      usedSigs.add(sig);
      cards.push(grid);
    }
  }

  const css = `
    @page { size: A4 portrait; margin: 8mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .bingo-page { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8mm; page-break-after: always; }
    .bingo-page:last-child { page-break-after: auto; }
    .b-card { border: 2px solid #1e3a8a; border-radius: 10px; padding: 8px 10px; page-break-inside: avoid; background: #fff; }
    .b-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 4px; }
    .b-title { font-size: 9.5pt; font-weight: 900; color: #1e3a8a; }
    .b-num { font-size: 8pt; font-weight: 800; background: #eef2ff; color: #312e81; padding: 2px 7px; border-radius: 999px; }
    .b-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
    .b-cell { border: 1.5px solid #64748b; border-radius: 6px; height: 42px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 11pt; background: #f8fafc; }
    .b-foot { font-size: 6.8pt; color: #64748b; margin-top: 4px; text-align: center; }
  `;

  let pagesHtml = '';
  for (let p = 0; p < cards.length; p += 6) {
    const slice = cards.slice(p, p + 6);
    pagesHtml += `<div class="bingo-page">` + slice.map((g, idx) => `
      <div class="b-card">
        <div class="b-head">
          <span class="b-title">🎱 BINGO 4<sup>e</sup> — ${escapeHtml(bank.label)}</span>
          <span class="b-num">Carton #${p + idx + 1}</span>
        </div>
        <div class="b-grid">${g.map(val => `<div class="b-cell">${escapeHtml(val)}</div>`).join('')}</div>
        <div class="b-foot">Collège Paul Hermann • Coche les résultats obtenus au TBI (Ligne = Quine • Grille = Bingo !)</div>
      </div>`).join('') + `</div>`;
  }

  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${css}</style>${pagesHtml}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Bingo 4e — 30 Cartons (${escapeHtml(bank.label)})</title><style>${css}</style></head><body>${pagesHtml}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

function renderBingoUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!bingoState.deck.length && !bingoState.called.length) initBingoGame();
  const total = bingoState.deck.length + bingoState.called.length;
  const cur = bingoState.current;

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <strong style="font-size:0.86rem;">Thème Bingo :</strong>
          <select class="hub-select" onchange="initBingoGame(this.value)">
            ${Object.entries(BINGO_BANKS).map(([k, v]) => `<option value="${k}" ${bingoState.theme === k ? 'selected' : ''}>${v.label} (${v.items.length})</option>`).join('')}
          </select>
          <span class="flash-cat-pill">Tirés : ${bingoState.called.length} / ${total}</span>
          <label class="ttt-check-pill">
            <input type="checkbox" ${bingoState.autoReveal ? 'checked' : ''} onchange="bingoState.autoReveal=this.checked;">
            <span>Afficher la réponse tout de suite</span>
          </label>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-success" onclick="printBingoCards30()" title="Génère 30 cartons 3×3 uniques (6 par page A4) à imprimer ou plastifier">🖨️ 30 cartons PDF</button>
          <button type="button" class="btn btn-secondary" onclick="initBingoGame()">↺ Nouveau tirage</button>
        </div>
      </div>

      <div class="bingo-layout">
        <div class="bingo-stage-card">
          ${cur ? `
            <div style="font-size:0.84rem; font-weight:900; text-transform:uppercase; color:#4f46e5;">🎱 Calcul tiré #${bingoState.called.length}</div>
            <div class="bingo-big-q">${cur.q}</div>
            ${bingoState.revealed
              ? `<div class="bingo-big-ans">✅ Résultat à cocher : <span>${escapeHtml(cur.a)}</span></div>`
              : `<button type="button" class="btn btn-secondary" style="padding:10px 22px; font-size:0.96rem;" onclick="revealBingoAnswer()">👁️ Révéler le résultat à cocher</button>`}
          ` : `
            <div style="font-size:3rem;">🎱</div>
            <div style="font-size:1.15rem; font-weight:900; color:var(--text-main);">Distribue les cartons puis lance le 1<sup>er</sup> tirage !</div>
            <div style="font-size:0.88rem; color:var(--text-secondary);">Toute la classe calcule en même temps et coche le résultat sur sa grille 3×3.</div>
          `}
          <div style="margin-top:8px;">
            <button type="button" class="btn btn-primary" style="padding:13px 28px; font-size:1.05rem;" ${bingoState.deck.length === 0 ? 'disabled' : ''} onclick="drawNextBingoCall()">
              ${bingoState.deck.length === 0 ? '🏁 Tous les calculs ont été tirés !' : `🎱 Tirer le calcul suivant (${bingoState.deck.length} restant${bingoState.deck.length > 1 ? 's' : ''})`}
            </button>
          </div>
        </div>

        <div class="bingo-history-card">
          <div style="font-size:0.84rem; font-weight:900; color:#1e293b; border-bottom:1.5px solid #e2e8f0; padding-bottom:6px; margin-bottom:8px;">
            📋 Vérification Quine / Bingo (${bingoState.called.length})
          </div>
          ${bingoState.called.length ? `
            <div class="bingo-hist-list">
              ${bingoState.called.map((it, i) => `
                <div class="bingo-hist-row ${i === 0 ? 'latest' : ''}">
                  <span><strong>${bingoState.called.length - i}.</strong> ${it.q}</span>
                  <span class="bingo-ans-chip">${i === 0 && !bingoState.revealed ? '?' : escapeHtml(it.a)}</span>
                </div>`).join('')}
            </div>` : `<div style="font-size:0.82rem; color:#64748b; text-align:center; padding:16px 0;">Aucun tirage pour le moment.</div>`}
        </div>
      </div>
    </div>`;
}

/* ==========================================================================
 * 2. 🔴🟡 PUISSANCE 4 MATHÉMATIQUE (TBI — GRILLE 6×5 AVEC GRAVITÉ)
 * ========================================================================== */
const C4_ROWS = 5;
const C4_COLS = 6;
const c4State = {
  theme: 'mix',
  difficulty: 0,
  answerMode: '4', // '4' | '6' | 'oral'
  board: Array.from({ length: C4_ROWS }, () => Array(C4_COLS).fill(null)), // null | 'R' | 'Y'
  turn: 'R', // 'R' (Rouge) | 'Y' (Jaune)
  vsCpu: false,
  cpuThinking: false,
  p1Ilot: 0,
  p2Ilot: 1,
  drawnPlayers: { R: '', Y: '' },
  selectedCol: null,
  currentQ: null,
  oralRevealed: false,
  lastFeedback: null,
  winner: null, // null | 'R' | 'Y' | 'draw'
  winCells: [], // ['r,c', ...]
  awarded: false,
  statusMsg: '🔴 Tour de Équipe Rouge : clique sur une colonne !'
};

function getC4TeamLabel(k) {
  if (c4State.vsCpu && k === 'Y') return '🤖 Ordinateur';
  const base = k === 'R' ? (c4State.vsCpu ? '🔴 Classe' : '🔴 Rouge') : '🟡 Jaune';
  const stu = c4State.drawnPlayers && c4State.drawnPlayers[k] ? ` (${c4State.drawnPlayers[k]})` : '';
  return base + stu;
}

function resetConnect4Game() {
  c4State.board = Array.from({ length: C4_ROWS }, () => Array(C4_COLS).fill(null));
  c4State.turn = 'R';
  c4State.selectedCol = null;
  c4State.currentQ = null;
  c4State.oralRevealed = false;
  c4State.lastFeedback = null;
  c4State.winner = null;
  c4State.winCells = [];
  c4State.awarded = false;
  c4State.statusMsg = `${getC4TeamLabel('R')} : choisis une colonne pour faire tomber ton jeton !`;
  renderConnect4UI();
}

function drawC4Players() {
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : null;
  const present = cls && Array.isArray(cls.students) ? cls.students.filter(s => !(cls.absent || []).includes(s)) : [];
  if (!present.length) return;
  const p = shuffle([...present]);
  c4State.drawnPlayers = { R: p[0] || '', Y: p[1] || p[0] || '' };
  if (!c4State.winner && !c4State.currentQ) c4State.statusMsg = `${getC4TeamLabel(c4State.turn)} : choisis une colonne !`;
  renderConnect4UI();
}

function findC4DropRow(col) {
  for (let r = C4_ROWS - 1; r >= 0; r--) {
    if (c4State.board[r][col] === null) return r;
  }
  return -1;
}

function runTbiC4CpuTurn() {
  if (!c4State.vsCpu || c4State.winner || c4State.turn !== 'Y') return;
  c4State.cpuThinking = true;
  c4State.statusMsg = "🤖 L'Ordinateur choisit sa colonne et calcule...";
  renderConnect4UI();
  setTimeout(() => {
    c4State.cpuThinking = false;
    if (!c4State.vsCpu || c4State.winner || c4State.turn !== 'Y') return;
    const validCols = [];
    for (let c = 0; c < C4_COLS; c++) if (findC4DropRow(c) !== -1) validCols.push(c);
    if (!validCols.length) return;
    const simWin = (col, sym) => {
      const r = findC4DropRow(col);
      if (r === -1) return false;
      c4State.board[r][col] = sym;
      const w = checkC4Winner();
      c4State.board[r][col] = null;
      return w && w.winner === sym;
    };
    let chosenCol = validCols.find(c => simWin(c, 'Y'));
    if (chosenCol === undefined) chosenCol = validCols.find(c => simWin(c, 'R'));
    if (chosenCol === undefined) {
      const pref = [2, 3, 1, 4, 0, 5].filter(c => validCols.includes(c));
      chosenCol = Math.random() < 0.7 ? pref[0] : pick(validCols);
    }
    if (Math.random() < 0.80) {
      const row = findC4DropRow(chosenCol);
      c4State.board[row][chosenCol] = 'Y';
      const res = checkC4Winner();
      if (res) {
        c4State.winner = res.winner;
        c4State.winCells = res.cells;
        c4State.statusMsg = res.winner === 'draw' ? '🤝 Match nul !' : '🤖 PUISSANCE 4 pour l’Ordinateur ! Revanche !';
        if (typeof playPickerTone === 'function') playPickerTone(260, 0.2, 0.5);
      } else {
        c4State.turn = 'R';
        c4State.lastFeedback = { kind: 'bonus', html: `🤖 L'Ordinateur réussit son calcul et joue en <strong>colonne ${chosenCol + 1}</strong> ! À la classe (🔴) !` };
        c4State.statusMsg = '🔴 À la classe de jouer : clique sur une colonne !';
        if (typeof playPickerTone === 'function') playPickerTone(560, 0.1, 0.45);
      }
    } else {
      c4State.turn = 'R';
      c4State.lastFeedback = { kind: 'bonus', html: `🤖 L'Ordinateur s'est trompé sur son calcul (colonne ${chosenCol + 1} annulée) ! À la classe !` };
      c4State.statusMsg = '🔴 L’Ordinateur a raté ! À la classe !';
      if (typeof playPickerTone === 'function') playPickerTone(780, 0.1, 0.45);
    }
    renderConnect4UI();
  }, 950);
}

function selectC4Column(col) {
  if (c4State.winner || c4State.currentQ || c4State.cpuThinking) return;
  if (findC4DropRow(col) === -1) return;
  c4State.selectedCol = col;
  c4State.oralRevealed = false;
  c4State.lastFeedback = null;
  // Réutilise le moteur unifié du Morpion (30 thèmes + 3 niveaux + 4/6/Oral)
  const prevDiff = tttState.difficulty;
  tttState.difficulty = c4State.difficulty;
  c4State.currentQ = genMorpionQuestion(c4State.theme, c4State.answerMode, false);
  tttState.difficulty = prevDiff;
  c4State.statusMsg = `${getC4TeamLabel(c4State.turn)} : réponds juste pour placer ton jeton en colonne ${col + 1} !`;
  if (typeof playPickerTone === 'function') playPickerTone(520, 0.08, 0.45);
  renderConnect4UI();
}

function checkC4Winner() {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      const sym = c4State.board[r][c];
      if (!sym) continue;
      for (const [dr, dc] of dirs) {
        const cells = [`${r},${c}`];
        let ok = true;
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k, nc = c + dc * k;
          if (nr < 0 || nr >= C4_ROWS || nc < 0 || nc >= C4_COLS || c4State.board[nr][nc] !== sym) {
            ok = false; break;
          }
          cells.push(`${nr},${nc}`);
        }
        if (ok) return { winner: sym, cells };
      }
    }
  }
  const full = c4State.board[0].every(v => v !== null);
  return full ? { winner: 'draw', cells: [] } : null;
}

function answerC4(optIdx) {
  if (!c4State.currentQ || c4State.winner) return;
  resolveC4Turn(optIdx === c4State.currentQ.correctIdx, null);
}

function answerC4Free() {
  if (!c4State.currentQ || c4State.winner) return;
  const inp = document.getElementById('c4FreeAnsInput');
  if (!inp || !inp.value.trim()) return;
  const q = c4State.currentQ;
  const expected = q.rawAnswer || (q.options && q.options[q.correctIdx]) || '';
  const res = typeof checkFreeMathAnswer === 'function'
    ? checkFreeMathAnswer(inp.value, expected)
    : { ok: false, missingNote: null };
  resolveC4Turn(res.ok, res.missingNote);
}

function resolveC4Turn(isRight, missingNote = null) {
  if (!c4State.currentQ || c4State.winner) return;
  const q = c4State.currentQ;
  const goodAns = q.oralOnly ? (q.rawAnswer || '') : (q.options[q.correctIdx] || '');
  const col = c4State.selectedCol;
  const cur = c4State.turn;

  c4State.currentQ = null;
  c4State.selectedCol = null;
  c4State.oralRevealed = false;

  if (isRight) {
    const row = findC4DropRow(col);
    if (row !== -1) c4State.board[row][col] = cur;
    c4State.lastFeedback = missingNote
      ? { kind: 'bonus', html: `✅ <strong>Jeton placé !</strong><div class="unit-reminder-pill">${escapeHtml(missingNote)}</div>` }
      : null;
    const res = checkC4Winner();
    if (res) {
      c4State.winner = res.winner;
      c4State.winCells = res.cells;
      const winIlot = res.winner === 'R' ? c4State.p1Ilot : c4State.p2Ilot;
      c4State.statusMsg = res.winner === 'draw'
        ? '🤝 Match nul ! Grille complète.'
        : `🏆 PUISSANCE 4 ! Victoire de ${getC4TeamLabel(res.winner)} (Îlot ${winIlot + 1}) !`;
      if (typeof playPickerWinner === 'function') playPickerWinner();
    } else {
      c4State.turn = cur === 'R' ? 'Y' : 'R';
      c4State.statusMsg = `✅ Jeton placé en colonne ${col + 1} ! Au tour de ${getC4TeamLabel(c4State.turn)}.`;
      if (typeof playPickerTone === 'function') playPickerTone(780, 0.12, 0.5);
    }
  } else {
    c4State.turn = cur === 'R' ? 'Y' : 'R';
    c4State.lastFeedback = {
      kind: 'err',
      html: `<strong>❌ Raté !</strong> Le jeton ne tombe pas. Bonne réponse : <strong>${goodAns}</strong>${q.explain ? `<div style="font-size:0.82rem; font-weight:600; margin-top:3px;">💡 ${q.explain}</div>` : ''}`
    };
    c4State.statusMsg = `Au tour de ${getC4TeamLabel(c4State.turn)} !`;
    if (typeof playPickerTone === 'function') playPickerTone(220, 0.14, 0.45);
  }
  renderConnect4UI();
  if (c4State.vsCpu && !c4State.winner && c4State.turn === 'Y') runTbiC4CpuTurn();
}

function awardC4ToScoreboard() {
  if (c4State.awarded || !c4State.winner) return;
  const scores = ensureClassScores();
  const maxI = Math.max(c4State.p1Ilot, c4State.p2Ilot);
  while (scores.length <= maxI) scores.push(0);
  if (c4State.winner === 'R') addScoreToTeam(c4State.p1Ilot, 2);
  else if (c4State.winner === 'Y') addScoreToTeam(c4State.p2Ilot, 2);
  else { addScoreToTeam(c4State.p1Ilot, 1); addScoreToTeam(c4State.p2Ilot, 1); }
  c4State.awarded = true;
  toggleScoreboard(true);
  renderConnect4UI();
}

function renderConnect4UI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  const ilotOpts = (sel) => Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');
  const activeChObj = (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getChapterById === 'function') ? getChapterById(activeChapterId) : null;
  const activeChLabel = activeChObj ? `📌 Chapitre actif : ${activeChObj.title}` : '📌 Chapitre actif';
  const periodThemes = [
    ['p1', '📅 Automatismes P1'], ['p2', '📅 Automatismes P2'], ['p3', '📅 Automatismes P3'],
    ['p4', '📅 Automatismes P4'], ['p5', '📅 Automatismes P5']
  ];
  const q = c4State.currentQ;
  const feedbackHtml = c4State.lastFeedback ? `<div class="ttt-feedback-box ${c4State.lastFeedback.kind}">${c4State.lastFeedback.html}</div>` : '';

  let rightPanel = '';
  if (c4State.winner) {
    const winIlot = c4State.winner === 'R' ? c4State.p1Ilot : c4State.p2Ilot;
    rightPanel = `
      <div style="text-align:center; display:flex; flex-direction:column; align-items:center; gap:14px;">
        <div style="font-size:3rem;">${c4State.winner === 'draw' ? '🤝' : '🏆'}</div>
        <div style="font-size:1.3rem; font-weight:900; color:var(--text-main);">${c4State.statusMsg}</div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn ${c4State.awarded ? 'btn-success' : 'btn-flash'}" ${c4State.awarded ? 'disabled' : ''} onclick="awardC4ToScoreboard()">
            ${c4State.awarded ? '✓ Points ajoutés !' : (c4State.winner === 'draw' ? '🏆 +1 pt aux 2 îlots' : `🏆 +2 pts à Îlot ${winIlot + 1}`)}
          </button>
          <button type="button" class="btn btn-primary" onclick="resetConnect4Game()">🔄 Nouvelle partie</button>
        </div>
      </div>`;
  } else if (q) {
    const isOral = !!q.oralOnly;
    const optsClass = (!isOral && q.options.length > 4) ? 'duel-opts-grid opts-6' : 'duel-opts-grid';
    rightPanel = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <span class="flash-qnum-pill">Colonne ${c4State.selectedCol + 1} • ${getC4TeamLabel(c4State.turn)}</span>
        <span class="flash-cat-pill">${q.cat}</span>
      </div>
      <div class="duel-q-box" style="min-height:105px;"><div>${q.q}</div></div>
      ${isOral ? `
        ${!c4State.oralRevealed
          ? `<div style="text-align:center;"><button type="button" class="btn btn-primary" style="padding:11px 22px;" onclick="c4State.oralRevealed=true; renderConnect4UI();">👁️ Voir la réponse</button></div>`
          : `<div style="background:#f0fdf4; border:2px solid #22c55e; border-radius:12px; padding:12px; text-align:center;">
               <div style="font-size:1.35rem; font-weight:900; color:#14532d;">${q.rawAnswer}</div>
               ${q.explain ? `<div style="font-size:0.84rem; color:#166534; margin-top:4px;">💡 ${q.explain}</div>` : ''}
             </div>
             <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
               <button type="button" class="btn btn-success" onclick="resolveC4Turn(true)">✅ Juste (Lâcher le jeton)</button>
               <button type="button" class="btn btn-danger" onclick="resolveC4Turn(false)">❌ Faux</button>
             </div>`}`
        : (q.freeMode && typeof renderFreeAnswerBoxHtml === 'function' ? renderFreeAnswerBoxHtml({
          inputId: 'c4FreeAnsInput',
          submitJs: 'answerC4Free()',
          placeholder: 'Saisis ta réponse exacte…'
        }) : `${q.freeAutoFallback ? `<div style="text-align:center;"><span class="free-auto-qcm-badge">🎯 QCM auto (question verbale)</span></div>` : ''}<div class="${optsClass}">${q.options.map((opt, idx) => `<button type="button" class="duel-opt" onclick="answerC4(${idx})">${opt}</button>`).join('')}</div>`)}`;
  } else {
    rightPanel = `
      <div style="text-align:center; padding:14px; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:2.4rem;">${c4State.turn === 'R' ? '🔴' : '🟡'}</div>
        <div style="font-size:1.12rem; font-weight:900; color:var(--text-main);">${c4State.statusMsg}</div>
        ${feedbackHtml}
        <div style="font-size:0.85rem; color:var(--text-secondary);">Clique sur un bouton <strong>⬇️ Col. 1 à 6</strong> au-dessus du plateau : le jeton tombe tout en bas. Aligne <strong>4 jetons</strong> pour gagner !</div>
      </div>`;
  }

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <strong style="font-size:0.84rem;">Thème :</strong>
          <select class="hub-select" style="max-width:240px;" onchange="c4State.theme=this.value; resetConnect4Game();">
            <optgroup label="🎯 Spécial séance">
              <option value="active_chapter" ${c4State.theme === 'active_chapter' ? 'selected' : ''}>${escapeHtml(activeChLabel)}</option>
              ${periodThemes.map(([v, l]) => `<option value="${v}" ${c4State.theme === v ? 'selected' : ''}>${l}</option>`).join('')}
            </optgroup>
            <optgroup label="📚 Tous les thèmes 4e (24)">
              ${DUEL_THEMES.map(t => `<option value="${t.id}" ${c4State.theme === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
            </optgroup>
          </select>
          <select class="hub-select" onchange="c4State.difficulty=Number(this.value)">
            <option value="0" ${c4State.difficulty === 0 ? 'selected' : ''}>🔀 Mixte</option>
            <option value="1" ${c4State.difficulty === 1 ? 'selected' : ''}>⭐ Découverte</option>
            <option value="2" ${c4State.difficulty === 2 ? 'selected' : ''}>⭐⭐ 4e</option>
            <option value="3" ${c4State.difficulty === 3 ? 'selected' : ''}>⭐⭐⭐ Défi</option>
          </select>
          <select class="hub-select" onchange="c4State.answerMode=this.value">
            <option value="4" ${c4State.answerMode === '4' ? 'selected' : ''}>4 choix</option>
            <option value="6" ${c4State.answerMode === '6' ? 'selected' : ''}>6 choix</option>
            <option value="free" ${c4State.answerMode === 'free' ? 'selected' : ''}>✍️ Réponse libre</option>
            <option value="oral" ${c4State.answerMode === 'oral' ? 'selected' : ''}>📝 Ardoise</option>
          </select>
          <span class="ttt-player-chip" style="background:#fef2f2; color:#b91c1c; border:1px solid #fca5a5;">
            🔴 <select class="hub-select" style="padding:2px 5px; font-size:0.76rem;" onchange="c4State.p1Ilot=Number(this.value)">${ilotOpts(c4State.p1Ilot)}</select>
          </span>
          <label class="ttt-check-pill" title="Toute la classe joue en équipe contre l'Ordinateur !">
            <input type="checkbox" ${c4State.vsCpu ? 'checked' : ''} onchange="c4State.vsCpu=this.checked; resetConnect4Game();">
            <span>🤖 vs Ordi</span>
          </label>
          ${!c4State.vsCpu ? `<span class="ttt-player-chip" style="background:#fefce8; color:#a16207; border:1px solid #fde047;">
            🟡 <select class="hub-select" style="padding:2px 5px; font-size:0.76rem;" onchange="c4State.p2Ilot=Number(this.value)">${ilotOpts(c4State.p2Ilot)}</select>
          </span>` : ''}
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="drawC4Players()">🎲 Élèves</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="resetConnect4Game()">↺ Zéro</button>
        </div>
      </div>

      <div class="c4-layout">
        <div class="c4-board-wrap">
          <div class="c4-col-btns">
            ${Array.from({ length: C4_COLS }, (_, col) => {
              const full = findC4DropRow(col) === -1;
              const sel = c4State.selectedCol === col;
              return `<button type="button" class="c4-drop-btn ${sel ? 'selected' : ''}" ${(full || c4State.winner || c4State.currentQ) ? 'disabled' : ''} onclick="selectC4Column(${col})">⬇️ ${col + 1}</button>`;
            }).join('')}
          </div>
          <div class="c4-board">
            ${c4State.board.map((row, r) => row.map((cell, c) => {
              const isWin = c4State.winCells.includes(`${r},${c}`);
              const cls = cell === 'R' ? 'tok-r' : (cell === 'Y' ? 'tok-y' : 'tok-empty');
              return `<div class="c4-slot ${cls} ${isWin ? 'tok-win' : ''}" onclick="${(!c4State.winner && !c4State.currentQ && findC4DropRow(c) !== -1) ? `selectC4Column(${c})` : ''}"></div>`;
            }).join('')).join('')}
          </div>
        </div>
        <div class="ttt-q-panel">${rightPanel}</div>
      </div>
    </div>`;
}

/* ==========================================================================
 * 3. 🔐 DÉFI « CADENAS À 4 CHIFFRES » (MINI ESCAPE GAME TBI — 19 CHAPITRES)
 * ========================================================================== */
const padlockState = {
  chapterId: 'nombres-relatifs',
  clues: [],      // [{ digit, q, hint }]
  code: '',       // '4729'
  digits: [0, 0, 0, 0],
  triesLeft: 3,
  elapsedSec: 0,
  timerHandle: null,
  status: 'playing', // 'playing' | 'won' | 'lost'
  teamIdx: 0,
  awarded: false,
  lastMsg: ''
};

function stopPadlockTimer() {
  if (padlockState.timerHandle) {
    clearInterval(padlockState.timerHandle);
    padlockState.timerHandle = null;
  }
}

function buildPadlockCluesForChapter(chId) {
  const mk = (digit, q, hint) => ({ digit: ((Number(digit) % 10) + 10) % 10, q, hint });
  const r = (min, max) => randInt(min, max);
  const d1 = r(2, 8), d2 = r(2, 8), d3 = r(2, 8), d4 = r(2, 8);

  if (chId === 'produit-en-croix') {
    return [
      mk(d1, `<strong>10 %</strong> de <strong>${d1 * 10}</strong> = ?`, 'Divise par 10.'),
      mk(d2, `<strong>25 %</strong> de <strong>${d2 * 4}</strong> = ?`, 'Divise par 4.'),
      mk(d3, `<strong>3 stylos</strong> coûtent <strong>${d3 * 3} €</strong>. Prix d'<strong>1 stylo</strong> ?`, 'Divise par 3.'),
      mk(d4, `Partage de <strong>${d4 * 5} €</strong> dans le ratio <strong>1 : 4</strong> → petite part ?`, '1 + 4 = 5 parts égales.')
    ];
  }
  if (chId === 'pythagore') {
    return [
      mk(5, `Triangle rectangle de côtés <strong>3 cm</strong> et <strong>4 cm</strong>. Hypoténuse = ?`, '3² + 4² = 25 ⇒ √25.'),
      mk(8, `Hypoténuse <strong>10 cm</strong>, un côté <strong>6 cm</strong>. Autre côté = ?`, '10² − 6² = 64 ⇒ √64.'),
      mk(9, `Calcule <strong>√81</strong>`, 'Quel nombre multiplié par lui-même donne 81 ?'),
      mk(4, `Encadrement : <strong>? &lt; √20 &lt; 5</strong> (chiffre manquant)`, '4² = 16 < 20 < 25 = 5².')
    ];
  }
  if (chId === 'nombres-relatifs') {
    return [
      mk(d1, `Calcule : <strong>−4 + ${d1 + 4}</strong>`, 'Signes contraires : on soustrait les distances à zéro.'),
      mk(d2, `Calcule : <strong>${d2 - 5} − (−5)</strong>`, 'Soustraire (−5) revient à ajouter +5.'),
      mk(d3, `Calcule : <strong>−${d3 * 3} ÷ (−3)</strong>`, 'Mêmes signes → résultat positif.'),
      mk(9, `Calcule : <strong>(−3)²</strong>`, '(−3) × (−3) = +9.')
    ];
  }
  if (chId === 'fractions') {
    return [
      mk(d1, `Numérateur de <strong>${frac('1', '9')} + ${frac(String(d1 - 1), '9')}</strong>`, 'Même dénominateur : on additionne les numérateurs.'),
      mk(d2, `Calcule les <strong>${frac('1', '3')}</strong> de <strong>${d2 * 3}</strong>`, 'Divise par 3.'),
      mk(d3, `Forme entière de <strong>${frac(String(d3 * 4), '4')}</strong>`, 'Simplifie par 4.'),
      mk(d4, `Calcule <strong>${frac(String(d4), '5')} × 5</strong>`, 'Les deux 5 se simplifient !')
    ];
  }
  if (chId === 'calcul-litteral-equations') {
    return [
      mk(d1, `Réduis <strong>${d1 - 1}x + x</strong> : coefficient devant x ?`, 'x tout seul vaut 1x.'),
      mk(d2, `Résous : <strong>3x = ${3 * d2}</strong>`, 'Divise par 3.'),
      mk(d3, `Résous : <strong>2x + 4 = ${2 * d3 + 4}</strong>`, 'Enlève 4 puis divise par 2.'),
      mk(7, `Valeur de <strong>2x − 1</strong> pour <strong>x = 4</strong>`, '2 × 4 − 1 = 7.')
    ];
  }
  if (chId === 'puissances') {
    return [
      mk(d1, `Exposant de 10 dans <strong>10<sup>2</sup> × 10<sup>${d1 - 2}</sup></strong>`, 'On additionne les exposants.'),
      mk(d2, `Exposant de 10 dans <strong>10<sup>${d2 + 3}</sup> ÷ 10<sup>3</sup></strong>`, 'On soustrait les exposants.'),
      mk(6, `Exposant de 10 dans <strong>(10<sup>2</sup>)<sup>3</sup></strong>`, 'On multiplie les exposants : 2 × 3.'),
      mk(d4, `Chiffre avant la virgule en notation scientifique de <strong>${d4} 500</strong>`, 'Un seul chiffre non nul avant la virgule.')
    ];
  }
  if (chId === 'thales') {
    return [
      mk(d1, `(MN) // (BC) : AM = 2, AB = 6, BC = ${d1 * 3} → <strong>MN = ?</strong>`, 'Rapport 1/3 : divise BC par 3.'),
      mk(d2, `(MN) // (BC) : AM = 4, AB = 8, BC = ${d2 * 2} → <strong>MN = ?</strong>`, 'Rapport 1/2 : divise BC par 2.'),
      mk(3, `AM = 3, AB = 9 : le grand triangle est <strong>? fois</strong> plus grand que le petit`, '9 ÷ 3 = 3.'),
      mk(d4, `(MN) // (BC) : AN = ${d4}, AC = ${d4 * 2}, BC = ${d4 * 2} → <strong>MN = ?</strong>`, 'MN = BC ÷ 2.')
    ];
  }
  if (chId === 'statistiques') {
    return [
      mk(d1, `Moyenne de la série : <strong>${d1 - 2} ; ${d1} ; ${d1 + 2}</strong>`, 'Somme ÷ 3.'),
      mk(d2, `Étendue de la série : <strong>3 ; 7 ; ${d2 + 3}</strong>`, 'Max − Min.'),
      mk(d3, `Médiane de : <strong>${d3 + 4} ; 1 ; ${d3}</strong>`, 'Range d’abord dans l’ordre croissant !'),
      mk(5, `Effectif total de la série : <strong>8 ; 12 ; 14 ; 15 ; 19</strong>`, 'Compte le nombre de valeurs.')
    ];
  }
  if (chId === 'probabilites') {
    return [
      mk(d1, `Urne de 10 billes dont <strong>${10 - d1}</strong> bleues. Combien de billes rouges ?`, '10 − bleues.'),
      mk(6, `Nombre d'issues possibles lorsqu'on lance un <strong>dé équilibré à 6 faces</strong>`, 'Faces 1 à 6.'),
      mk(3, `Dé à 6 faces : combien de faces portent un nombre <strong>pair</strong> ?`, '2, 4 et 6.'),
      mk(4, `Combien de <strong>voyelles</strong> contient le mot <strong>REUNION</strong> ?`, 'E, U, I, O.')
    ];
  }
  if (chId === 'espace-volumes') {
    return [
      mk(d1, `Volume d'une pyramide : Aire = <strong>${d1} cm²</strong>, h = <strong>3 cm</strong>`, '(Aire × 3) ÷ 3 = Aire !'),
      mk(d2, `Combien de <strong>litres</strong> dans <strong>${d2} dm³</strong> ?`, '1 dm³ = 1 L.'),
      mk(8, `Solide agrandi par <strong>k = 2</strong> : son volume est multiplié par ?`, 'k³ = 2³ = 8.'),
      mk(5, `Nombre total de faces d'une pyramide à <strong>base carrée</strong>`, '1 base + 4 faces triangulaires.')
    ];
  }
  if (chId === 'cosinus') {
    return [
      mk(d1, `Triangle rectangle : Hyp = <strong>${d1 * 2} cm</strong> et cos(60°) = 0,5 → <strong>Adjacent = ?</strong>`, 'Multiplie par 0,5 (moitié).'),
      mk(6, `Chiffre des dizaines de l'angle dont le cosinus vaut <strong>0,5</strong>`, 'cos(60°) = 0,5 → chiffre 6.'),
      mk(d3, `Triangle rectangle en A, angle B̂ = <strong>${90 - d3 * 10}°</strong> → chiffre des dizaines de <strong>Ĉ</strong> ?`, 'Ĉ = 90° − B̂.'),
      mk(1, `Un cosinus d'angle aigu est toujours strictement inférieur à <strong>?</strong>`, '0 < cos(angle) < 1.')
    ];
  }
  if (chId === 'transformations') {
    return [
      mk(d1, `Point A(${d1 - 2} ; 1) déplacé de <strong>+2 à droite</strong> → nouvelle abscisse ?`, 'Ajoute 2 à l’abscisse.'),
      mk(6, `Chiffre des dizaines de l'angle d'une rosace à <strong>6 pétales</strong>`, '360° ÷ 6 = 60° → 6.'),
      mk(9, `Chiffre des dizaines de l'angle d'un quart de tour (carré)`, '90° → 9.'),
      mk(d4, `Segment de <strong>${d4} cm</strong> après translation : nouvelle longueur ?`, 'Une translation conserve les longueurs !')
    ];
  }
  if (chId === 'grandeurs-composees') {
    return [
      mk(d1, `À <strong>60 km/h</strong>, combien d'heures pour parcourir <strong>${d1 * 60} km</strong> ?`, 't = d ÷ v.'),
      mk(5, `Chiffre des dixièmes de <strong>30 minutes</strong> converties en heure décimale`, '30 min = 0,5 h → 5.'),
      mk(3, `10 m/s = 36 km/h → chiffre des dizaines ?`, '10 × 3,6 = 36 → 3.'),
      mk(d4, `À <strong>${d4} km/h</strong> pendant <strong>1 heure</strong> → distance parcourue ?`, 'd = v × 1.')
    ];
  }
  if (chId === 'arithmetique') {
    return [
      mk(2, `Quel est le seul <strong>nombre premier pair</strong> ?`, 'Il n’y en a qu’un seul !'),
      mk(3, `Reste de la division euclidienne de <strong>38</strong> par <strong>5</strong>`, '38 = 5 × 7 + 3.'),
      mk(6, `Plus grand diviseur commun (PGCD) de <strong>12</strong> et <strong>18</strong>`, 'Diviseurs communs : 1, 2, 3, 6.'),
      mk(4, `Combien de diviseurs possède le nombre <strong>10</strong> ?`, '1, 2, 5 et 10.')
    ];
  }
  if (chId === 'triangles-egaux') {
    return [
      mk(3, `Nombre de <strong>cas d'égalité</strong> de triangles (CCC, CAC, ACA)`, 'Il y en a 3.'),
      mk(d2, `ABC et DEF sont égaux. Si AB = <strong>${d2} cm</strong>, longueur du côté homologue DE ?`, 'Mêmes longueurs !'),
      mk(6, `Chiffre des dizaines de chaque angle d'un <strong>triangle équilatéral</strong>`, '180° ÷ 3 = 60° → 6.'),
      mk(d4, `Périmètre de ABC = <strong>${d4} cm</strong> → périmètre du triangle égal DEF ?`, 'Deux triangles égaux ont le même périmètre.')
    ];
  }
  if (chId === 'notion-fonction') {
    return [
      mk(5, `Soit f(x) = x + 3. Image de <strong>2</strong> ?`, '2 + 3 = 5.'),
      mk(d2, `Soit f(x) = 2x. Antécédent de <strong>${d2 * 2}</strong> ?`, 'Divise par 2.'),
      mk(d3, `Soit f(x) = 3x + ${d3}. Calcule <strong>f(0)</strong>`, '3 × 0 + b = b.'),
      mk(9, `Soit f(x) = x². Image de <strong>3</strong> ?`, '3² = 9.')
    ];
  }
  if (chId === 'milieux-cercle-circonscrit') {
    return [
      mk(d1, `I et J milieux de [AB] et [AC], <strong>BC = ${d1 * 2} cm</strong> → <strong>IJ = ?</strong>`, 'Moitié de BC.'),
      mk(d2, `Triangle rectangle d'hypoténuse <strong>${d2 * 2} cm</strong> → Rayon du cercle circonscrit ?`, 'Hypoténuse ÷ 2.'),
      mk(9, `Chiffre des dizaines de l'angle droit inscrit dans un demi-cercle`, '90° → 9.'),
      mk(d4, `Périmètre de ABC = <strong>${d4 * 2} cm</strong> → Périmètre du triangle des milieux IJK ?`, 'Divise par 2.')
    ];
  }
  if (chId === 'pensee-informatique-scratch') {
    return [
      mk(d1, `Scratch : <code>x = 2</code> → <code>ajouter ${d1 - 2} à x</code> → Valeur de x ?`, 'Addition simple.'),
      mk(9, `Chiffre des dizaines de l'angle pour tracer un <strong>carré</strong> dans Scratch`, '360 ÷ 4 = 90° → 9.'),
      mk(6, `Chiffre des dizaines de l'angle pour tracer un <strong>hexagone</strong> (6 côtés)`, '360 ÷ 6 = 60° → 6.'),
      mk(d4, `Répéter <strong>${d4}</strong> fois : « ajouter 1 au score » (départ 0) → Score final ?`, `${d4} × 1.`)
    ];
  }
  return [
    mk(d1, `Barre totale = <strong>${d1 * 3} €</strong> découpée en 3 parts égales → <strong>1 part</strong> ?`, 'Divise par 3.'),
    mk(d2, `Total = <strong>${2 * d2 + 4} €</strong>, écart = 4 € → Petite part ?`, '(Total − 4) ÷ 2.'),
    mk(d3, `Les <strong>2/5</strong> d'une barre valent <strong>${d3 * 2} €</strong> → <strong>1 part (1/5)</strong> ?`, 'Divise par 2.'),
    mk(d4, `2 barres égales : <strong>3x + 2 = 2x + ${d4 + 2}</strong> → Valeur de x ?`, 'Enlève 2x et 2 des deux côtés.')
  ];
}

function printPadlockMissionPdf() {
  if (!padlockState.clues.length) initPadlockTbi();
  const ch = (typeof getChapterById === 'function') ? getChapterById(padlockState.chapterId) : null;
  const chTitle = ch ? `${ch.tag} — ${ch.title}` : 'Maths 4e';
  const oneCard = `
    <div class="esc-half">
      <div class="esc-head">
        <div>
          <div class="esc-meta">COLLÈGE PAUL HERMANN • Maths 4<sup>e</sup> • Atelier Escape Game en îlots</div>
          <div class="esc-title">🔐 Mission Cadenas à 4 chiffres — ${escapeHtml(chTitle)}</div>
        </div>
        <div class="esc-code-box"><span>CODE :</span><b>_</b><b>_</b><b>_</b><b>_</b></div>
      </div>
      <div class="esc-grid">
        ${padlockState.clues.map((c, i) => `
          <div class="esc-clue">
            <div class="esc-num">CHIFFRE #${i + 1}</div>
            <div class="esc-q">${c.q}</div>
            <div class="esc-hint">💡 ${c.hint}</div>
            <div class="esc-ans">Chiffre #${i + 1} = .........</div>
          </div>`).join('')}
      </div>
      <div class="esc-foot">Dès que votre îlot a trouvé les 4 chiffres, venez tester votre combinaison sur le cadenas géant au TBI !</div>
    </div>`;
  const css = `
    @page { size: A4 portrait; margin: 8mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .esc-sheet { display: flex; flex-direction: column; justify-content: space-between; min-height: 274mm; }
    .esc-half { border: 2px solid #1e3a8a; border-radius: 10px; padding: 10px 12px; page-break-inside: avoid; }
    .esc-cut { border-top: 1.5px dashed #64748b; text-align: center; font-size: 8pt; color: #64748b; margin: 4mm 0; line-height: 0.1; }
    .esc-cut span { background: #fff; padding: 0 8px; }
    .esc-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 6px; margin-bottom: 8px; }
    .esc-meta { font-size: 7.5pt; font-weight: 700; color: #475569; }
    .esc-title { font-size: 11pt; font-weight: 900; color: #1e3a8a; margin-top: 2px; }
    .esc-code-box { display: flex; align-items: center; gap: 4px; font-size: 8pt; font-weight: 900; color: #0f172a; }
    .esc-code-box b { display: inline-flex; width: 22px; height: 26px; border: 1.8px solid #1e3a8a; border-radius: 5px; align-items: center; justify-content: center; font-size: 11pt; }
    .esc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .esc-clue { border: 1px solid #cbd5e1; border-left: 4px solid #4f46e5; border-radius: 8px; padding: 7px 9px; background: #f8fafc; }
    .esc-num { font-size: 7.5pt; font-weight: 900; color: #4f46e5; }
    .esc-q { font-size: 9.8pt; font-weight: 700; margin: 4px 0; }
    .esc-hint { font-size: 7.6pt; color: #64748b; }
    .esc-ans { font-size: 8.5pt; font-weight: 800; color: #0f172a; margin-top: 6px; }
    .esc-foot { font-size: 7.8pt; font-weight: 700; color: #166534; text-align: center; margin-top: 8px; }
    .esc-key { font-size: 7.5pt; color: #64748b; text-align: right; margin-top: 4px; }
  `;
  const body = `<div class="esc-sheet">${oneCard}<div class="esc-cut"><span>✂ Découper (2 fiches Escape Game par A4) ✂</span></div>${oneCard}</div><div class="esc-key">🔑 Clé prof (ne pas distribuer) : ${padlockState.code}</div>`;
  const win = window.open('', '_blank', 'width=920,height=780');
  if (!win) { document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`; window.print(); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Escape Game — ${escapeHtml(chTitle)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

function initPadlockTbi(chId) {
  stopPadlockTimer();
  if (chId) padlockState.chapterId = chId;
  else if (typeof activeChapterId !== 'undefined' && activeChapterId) padlockState.chapterId = activeChapterId;
  padlockState.clues = buildPadlockCluesForChapter(padlockState.chapterId);
  padlockState.code = padlockState.clues.map(c => String(c.digit)).join('');
  padlockState.digits = [0, 0, 0, 0];
  padlockState.triesLeft = 3;
  padlockState.elapsedSec = 0;
  padlockState.status = 'playing';
  padlockState.awarded = false;
  padlockState.lastMsg = 'Résous les 4 énigmes en îlot pour trouver le code secret à 4 chiffres !';
  padlockState.timerHandle = setInterval(() => {
    padlockState.elapsedSec++;
    const el = document.getElementById('padlockClockSpan');
    if (el) el.textContent = fmtPacerSec(padlockState.elapsedSec);
  }, 1000);
  if (gamesActiveTab === 'padlock') renderPadlockTbiUI();
}

function spinPadlockDigit(idx, delta) {
  if (padlockState.status !== 'playing') return;
  padlockState.digits[idx] = (padlockState.digits[idx] + delta + 10) % 10;
  if (typeof playPickerTone === 'function') playPickerTone(480 + padlockState.digits[idx] * 25, 0.04, 0.35);
  renderPadlockTbiUI();
}

function checkTbiPadlock() {
  if (padlockState.status !== 'playing') return;
  const entered = padlockState.digits.join('');
  if (entered === padlockState.code) {
    stopPadlockTimer();
    padlockState.status = 'won';
    padlockState.lastMsg = `🔓 CADENAS OUVERT en ${fmtPacerSec(padlockState.elapsedSec)} ! Code exact : ${padlockState.code} !`;
    if (typeof playPickerWinner === 'function') playPickerWinner();
  } else {
    padlockState.triesLeft--;
    let goodPos = 0;
    for (let i = 0; i < 4; i++) if (entered[i] === padlockState.code[i]) goodPos++;
    if (padlockState.triesLeft <= 0) {
      stopPadlockTimer();
      padlockState.status = 'lost';
      padlockState.lastMsg = `🔒 Cadenas bloqué ! Le code secret était : ${padlockState.code}.`;
      if (typeof playPickerTone === 'function') playPickerTone(190, 0.25, 0.55);
    } else {
      padlockState.lastMsg = `❌ Code incorrect (${goodPos} chiffre${goodPos > 1 ? 's' : ''} bien placé${goodPos > 1 ? 's' : ''}) — Il reste ${padlockState.triesLeft} essai${padlockState.triesLeft > 1 ? 's' : ''} !`;
      if (typeof playPickerTone === 'function') playPickerTone(240, 0.14, 0.45);
    }
  }
  renderPadlockTbiUI();
}

function awardPadlockToScoreboard() {
  if (padlockState.awarded || padlockState.status !== 'won') return;
  const scores = ensureClassScores();
  while (scores.length <= padlockState.teamIdx) scores.push(0);
  addScoreToTeam(padlockState.teamIdx, 3);
  padlockState.awarded = true;
  toggleScoreboard(true);
  renderPadlockTbiUI();
}

function renderPadlockTbiUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!padlockState.clues.length) initPadlockTbi();
  const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${padlockState.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <strong style="font-size:0.86rem;">Chapitre :</strong>
          <select class="hub-select" style="max-width:265px;" onchange="initPadlockTbi(this.value)">
            ${CHAPTERS.map(ch => `<option value="${ch.id}" ${padlockState.chapterId === ch.id ? 'selected' : ''}>${ch.tag} — ${escapeHtml(ch.title)}</option>`).join('')}
          </select>
          <span class="flash-cat-pill">⏱️ <span id="padlockClockSpan">${fmtPacerSec(padlockState.elapsedSec)}</span></span>
          <span class="flash-cat-pill" style="background:#fef3c7; color:#92400e;">Essais : ${'🔑'.repeat(padlockState.triesLeft)}${'⚫'.repeat(Math.max(0, 3 - padlockState.triesLeft))}</span>
          <select class="hub-select" onchange="padlockState.teamIdx=Number(this.value)">${ilotOpts}</select>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-success" onclick="printPadlockMissionPdf()" title="Imprimer les 4 énigmes (2 fiches par A4) pour la recherche en îlots">🖨️ Fiche Escape (PDF)</button>
          <button type="button" class="btn btn-primary" onclick="initPadlockTbi(padlockState.chapterId)">🔄 Nouveau cadenas</button>
        </div>
      </div>

      <div class="padlock-layout">
        <div class="padlock-clues-grid">
          ${padlockState.clues.map((c, i) => `
            <div class="padlock-clue-card">
              <div style="font-size:0.76rem; font-weight:900; text-transform:uppercase; color:#4f46e5;">Chiffre #${i + 1}</div>
              <div style="font-size:1.12rem; font-weight:800; color:#0f172a; margin:6px 0;">${c.q}</div>
              <div style="font-size:0.78rem; color:#64748b; font-weight:600;">💡 ${c.hint}</div>
              ${padlockState.status !== 'playing' ? `<div style="margin-top:6px; font-weight:900; color:#15803d;">➔ Chiffre ${i + 1} = ${c.digit}</div>` : ''}
            </div>`).join('')}
        </div>

        <div class="padlock-dial-panel ${padlockState.status}">
          <div style="font-size:2.4rem;">${padlockState.status === 'won' ? '🔓' : '🔐'}</div>
          <div style="font-weight:900; font-size:0.96rem; text-align:center;">${padlockState.lastMsg}</div>
          <div class="padlock-dials-row">
            ${padlockState.digits.map((d, i) => `
              <div class="padlock-dial">
                <button type="button" class="padlock-spin-btn" ${padlockState.status !== 'playing' ? 'disabled' : ''} onclick="spinPadlockDigit(${i}, 1)">▲</button>
                <div class="padlock-digit-box">${d}</div>
                <button type="button" class="padlock-spin-btn" ${padlockState.status !== 'playing' ? 'disabled' : ''} onclick="spinPadlockDigit(${i}, -1)">▼</button>
                <span style="font-size:0.7rem; font-weight:800; color:#94a3b8;">#${i + 1}</span>
              </div>`).join('')}
          </div>
          ${padlockState.status === 'playing'
            ? `<button type="button" class="btn btn-success" style="padding:12px 26px; font-size:1rem;" onclick="checkTbiPadlock()">🔓 Tester ce code</button>`
            : `<div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
                 ${padlockState.status === 'won' ? `<button type="button" class="btn ${padlockState.awarded ? 'btn-success' : 'btn-flash'}" ${padlockState.awarded ? 'disabled' : ''} onclick="awardPadlockToScoreboard()">${padlockState.awarded ? '✓ Crédité !' : `🏆 +3 pts à Îlot ${padlockState.teamIdx + 1}`}</button>` : ''}
                 <button type="button" class="btn btn-primary" onclick="initPadlockTbi(padlockState.chapterId)">🔄 Rejouer</button>
               </div>`}
        </div>
      </div>
    </div>`;
}

/* ==========================================================================
 * 4. ⚡ GÉNÉRATEUR D'« INTERRO FLASH 5 MIN » (SUJET A / B — 4 COUPONS / A4)
 * ========================================================================== */
const interroFlashState = {
  scope: 'active_chapter',
  count: 5,
  difficulty: 0,
  subjectA: [],
  subjectB: [],
  showPreview: false
};

function openInterroFlashModal() {
  const modal = document.getElementById('interroFlashModal');
  const sel = document.getElementById('interroFlashScopeSel');
  if (!modal || !sel) return;
  const activeCh = (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getChapterById === 'function') ? getChapterById(activeChapterId) : null;
  sel.innerHTML = `
    <optgroup label="🎯 Spécial séance & périodes">
      <option value="active_chapter">${escapeHtml(activeCh ? `📌 Chapitre actif : ${activeCh.title}` : '📌 Chapitre actif (Ch. 1)')}</option>
      <option value="p1">📅 Automatismes Période 1</option>
      <option value="p2">📅 Automatismes Période 2</option>
      <option value="p3">📅 Automatismes Période 3</option>
      <option value="p4">📅 Automatismes Période 4</option>
      <option value="p5">📅 Automatismes Période 5</option>
    </optgroup>
    <optgroup label="📚 Tous les thèmes 4e (24)">
      ${DUEL_THEMES.map(t => `<option value="${t.id}">${t.label}</option>`).join('')}
    </optgroup>`;
  sel.value = interroFlashState.scope;
  generateInterroFlashPreview();
  modal.classList.add('open');
}

function closeInterroFlashModal() {
  const m = document.getElementById('interroFlashModal');
  if (m) m.classList.remove('open');
}

function buildOneInterroQuestion(scope, diff) {
  if (scope === 'active_chapter') {
    const ch = (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getChapterById === 'function') ? getChapterById(activeChapterId) : CHAPTERS[0];
    if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
      const item = pick(ch.flashGenerators)();
      return { q: item.question, a: item.answer, detail: item.detail || '' };
    }
  }
  if (/^p[1-5]$/.test(scope) && typeof AUTOMATISMES_BANK !== 'undefined') {
    const pNum = Number(scope.slice(1));
    const pool = AUTOMATISMES_BANK.filter(it => Number(it.period) === pNum);
    if (pool.length) {
      const it = pick(pool);
      const q = it.gen();
      return { q: q.question, a: q.answer, detail: q.detail || '' };
    }
  }
  const q = genDuelQuestion(scope, diff);
  return { q: q.q, a: q.options[q.correctIdx], detail: q.explain || '' };
}

function generateInterroFlashPreview() {
  const scopeSel = document.getElementById('interroFlashScopeSel');
  const cntSel = document.getElementById('interroFlashCountSel');
  const diffSel = document.getElementById('interroFlashDiffSel');
  if (scopeSel) interroFlashState.scope = scopeSel.value;
  if (cntSel) interroFlashState.count = Number(cntSel.value) || 5;
  if (diffSel) interroFlashState.difficulty = Number(diffSel.value) || 0;

  interroFlashState.subjectA = Array.from({ length: interroFlashState.count }, () => buildOneInterroQuestion(interroFlashState.scope, interroFlashState.difficulty));
  interroFlashState.subjectB = Array.from({ length: interroFlashState.count }, () => buildOneInterroQuestion(interroFlashState.scope, interroFlashState.difficulty));

  const prev = document.getElementById('interroFlashPreview');
  if (!prev) return;
  const renderCol = (label, colBg, list) => `
    <div style="background:${colBg}; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px;">
      <div style="font-weight:900; font-size:0.9rem; color:#0f172a; margin-bottom:8px;">${label}</div>
      <ol style="margin:0; padding-left:18px; display:flex; flex-direction:column; gap:6px; font-size:0.86rem;">
        ${list.map(it => `<li><div>${it.q}</div><div style="font-size:0.78rem; color:#15803d; font-weight:800;">✓ ${it.a}</div></li>`).join('')}
      </ol>
    </div>`;
  prev.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px;">
    ${renderCol('📘 Sujet A (Rangée gauche)', '#f8fafc', interroFlashState.subjectA)}
    ${renderCol('📗 Sujet B (Rangée droite)', '#f0fdf4', interroFlashState.subjectB)}
  </div>`;
}

function printInterroFlash4Up() {
  if (!interroFlashState.subjectA.length) generateInterroFlashPreview();
  const scopeEl = document.getElementById('interroFlashScopeSel');
  const titleTxt = (scopeEl && scopeEl.selectedOptions[0]) ? scopeEl.selectedOptions[0].textContent.replace(/^[^\wÀ-ÿ]+/, '').trim() : 'Automatismes 4e';
  const clsName = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';
  const mkCoupon = (tag, list) => `
    <div class="if-coupon">
      <div class="if-head">
        <span><strong>⚡ Interro Flash — Sujet ${tag}</strong> (${escapeHtml(clsName)})</span>
        <span>Nom : ............................. &nbsp; <strong>/ ${list.length}</strong></span>
      </div>
      <div class="if-sub">${escapeHtml(titleTxt)} • 5 min • Sans calculatrice</div>
      <ol class="if-list">
        ${list.map(it => `<li><span class="if-q">${it.q}</span><span class="if-ans-line">Réponse : ........................</span></li>`).join('')}
      </ol>
    </div>`;

  const css = `
    @page { size: A4 portrait; margin: 7mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; }
    .if-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; page-break-after: always; }
    .if-coupon { border: 1.5px dashed #475569; border-radius: 8px; padding: 8px 10px; min-height: 128mm; display: flex; flex-direction: column; }
    .if-head { display: flex; justify-content: space-between; font-size: 8.5pt; border-bottom: 1.5px solid #1e3a8a; padding-bottom: 4px; margin-bottom: 4px; gap: 6px; flex-wrap: wrap; }
    .if-sub { font-size: 7.4pt; color: #475569; font-weight: 700; margin-bottom: 6px; }
    .if-list { margin: 0; padding-left: 16px; display: flex; flex-direction: column; gap: 11px; flex: 1; }
    .if-list li { line-height: 1.35; }
    .if-q { display: block; margin-bottom: 3px; }
    .if-ans-line { display: block; font-size: 8pt; color: #475569; }
    .if-corr { border: 2px solid #065f46; border-radius: 10px; padding: 12px 16px; }
    .if-corr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 8px; }
  `;

  const body = `
    <div class="if-grid">
      ${mkCoupon('A', interroFlashState.subjectA)}
      ${mkCoupon('B', interroFlashState.subjectB)}
      ${mkCoupon('A', interroFlashState.subjectA)}
      ${mkCoupon('B', interroFlashState.subjectB)}
    </div>
    <div class="if-corr">
      <h2 style="margin:0; font-size:12pt; color:#065f46;">✅ CORRIGÉ ENSEIGNANT — Interro Flash (${escapeHtml(titleTxt)})</h2>
      <div class="if-corr-grid">
        <div>
          <strong>📘 Sujet A :</strong>
          <ol>${interroFlashState.subjectA.map(it => `<li>${it.q} ➔ <strong>${it.a}</strong>${it.detail ? ` <em>(${it.detail})</em>` : ''}</li>`).join('')}</ol>
        </div>
        <div>
          <strong>📗 Sujet B :</strong>
          <ol>${interroFlashState.subjectB.map(it => `<li>${it.q} ➔ <strong>${it.a}</strong>${it.detail ? ` <em>(${it.detail})</em>` : ''}</li>`).join('')}</ol>
        </div>
      </div>
    </div>`;

  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Interro Flash A/B — ${escapeHtml(titleTxt)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

/* ==========================================================================
 * 5. 🪑 PLAN DE CLASSE INTERACTIF (GLISSER-DÉPOSER, ABSENTS, +1, TIRAGE TBI)
 * ========================================================================== */
const seatingUIState = {
  mode: 'course',     // 'course' (absents / +1 / tirage) | 'edit' (échanger / glisser)
  selectedSeat: null, // pour échange tactile au TBI sans souris
  highlightedSeat: null,
  dragFromIdx: null
};

function ensureClassSeatingPlan(cls) {
  if (!cls) return { layout: 'rows', seats: Array(30).fill(''), points: {} };
  if (!cls.seatingPlan || typeof cls.seatingPlan !== 'object') {
    const seats = Array(30).fill('');
    (cls.students || []).slice(0, 30).forEach((s, i) => { seats[i] = s; });
    cls.seatingPlan = { layout: 'rows', seats, points: {} };
  }
  if (!Array.isArray(cls.seatingPlan.seats) || cls.seatingPlan.seats.length !== 30) {
    const prev = Array.isArray(cls.seatingPlan.seats) ? cls.seatingPlan.seats : [];
    cls.seatingPlan.seats = Array.from({ length: 30 }, (_, i) => prev[i] || '');
  }
  if (!cls.seatingPlan.points || typeof cls.seatingPlan.points !== 'object') cls.seatingPlan.points = {};
  return cls.seatingPlan;
}

function openSeatingModal() {
  const modal = document.getElementById('seatingModal');
  if (!modal) return;
  seatingUIState.selectedSeat = null;
  seatingUIState.highlightedSeat = null;
  syncSeatingWithClassStudents(false);
  renderSeatingModal();
  modal.classList.add('open');
}

function closeSeatingModal() {
  const m = document.getElementById('seatingModal');
  if (m) m.classList.remove('open');
}

function syncSeatingWithClassStudents(forceRefill = false) {
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  const stuList = Array.isArray(cls.students) ? cls.students : [];
  if (forceRefill) {
    plan.seats = Array(30).fill('');
    stuList.slice(0, 30).forEach((s, i) => { plan.seats[i] = s; });
  } else {
    const validSet = new Set(stuList);
    plan.seats = plan.seats.map(s => (s && validSet.has(s) ? s : ''));
    const placed = new Set(plan.seats.filter(Boolean));
    stuList.forEach(s => {
      if (!placed.has(s)) {
        const emptyIdx = plan.seats.indexOf('');
        if (emptyIdx !== -1) { plan.seats[emptyIdx] = s; placed.add(s); }
      }
    });
  }
  saveAppState();
  if (forceRefill) renderSeatingModal();
}

function shuffleSeatingPlan() {
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  const stus = shuffle([...(cls.students || [])]);
  plan.seats = Array(30).fill('');
  stus.slice(0, 30).forEach((s, i) => { plan.seats[i] = s; });
  seatingUIState.selectedSeat = null;
  seatingUIState.highlightedSeat = null;
  saveAppState();
  if (typeof playPickerTone === 'function') playPickerTone(580, 0.08, 0.45);
  renderSeatingModal();
}

function setSeatingLayout(layout) {
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  plan.layout = layout === 'ilots' ? 'ilots' : 'rows';
  saveAppState();
  renderSeatingModal();
}

function swapSeats(idxA, idxB) {
  if (idxA === idxB || idxA < 0 || idxB < 0 || idxA >= 30 || idxB >= 30) return;
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  const tmp = plan.seats[idxA];
  plan.seats[idxA] = plan.seats[idxB];
  plan.seats[idxB] = tmp;
  saveAppState();
  renderSeatingModal();
}

function onSeatDragStart(idx) { seatingUIState.dragFromIdx = idx; }
function onSeatDragOver(e) { e.preventDefault(); }
function onSeatDrop(idx) {
  if (seatingUIState.dragFromIdx !== null) {
    swapSeats(seatingUIState.dragFromIdx, idx);
    seatingUIState.dragFromIdx = null;
  }
}

function onSeatClick(idx) {
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  const stu = plan.seats[idx];

  if (seatingUIState.mode === 'edit') {
    if (seatingUIState.selectedSeat === null) {
      seatingUIState.selectedSeat = idx;
      renderSeatingModal();
    } else {
      const from = seatingUIState.selectedSeat;
      seatingUIState.selectedSeat = null;
      swapSeats(from, idx);
    }
    return;
  }

  // Mode Cours : clic sur élève = bascule Absent / Présent (synchro directe avec cls.absent)
  if (!stu) return;
  if (!Array.isArray(cls.absent)) cls.absent = [];
  if (cls.absent.includes(stu)) cls.absent = cls.absent.filter(x => x !== stu);
  else cls.absent.push(stu);
  saveAppState();
  if (typeof renderHubStudentsChips === 'function') renderHubStudentsChips();
  renderSeatingModal();
}

function addSeatParticipation(e, stuName, delta) {
  e.stopPropagation();
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  plan.points[stuName] = Math.max(0, (Number(plan.points[stuName]) || 0) + delta);
  saveAppState();
  if (delta > 0 && typeof playPickerTone === 'function') playPickerTone(720, 0.06, 0.4);
  renderSeatingModal();
}

function drawRandomSeat() {
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  const absSet = new Set(cls.absent || []);
  const candidates = [];
  plan.seats.forEach((s, idx) => {
    if (s && !absSet.has(s)) candidates.push(idx);
  });
  if (!candidates.length) return;
  let step = 0;
  const maxSteps = 12;
  const iv = setInterval(() => {
    seatingUIState.highlightedSeat = pick(candidates);
    renderSeatingModal();
    if (typeof playPickerTone === 'function') playPickerTone(420 + step * 35, 0.04, 0.35);
    step++;
    if (step >= maxSteps) {
      clearInterval(iv);
      if (typeof playPickerWinner === 'function') playPickerWinner();
    }
  }, 85);
}

function toggleSeatingFlipView() {
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  plan.flipped = !plan.flipped;
  saveAppState();
  renderSeatingModal();
}

function launchRelayFromSeatingPlan() {
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  let activeIlots = 6;
  if (plan.layout === 'ilots') {
    let cnt = 0;
    for (let g = 0; g < 6; g++) {
      if (plan.seats.slice(g * 5, g * 5 + 5).some(Boolean)) cnt++;
    }
    activeIlots = Math.max(3, Math.min(8, cnt || 6));
  } else {
    const stuN = (cls.students || []).length;
    activeIlots = Math.max(3, Math.min(8, Math.ceil(stuN / 4) || 5));
  }
  closeSeatingModal();
  if (typeof openGamesModal === 'function') {
    openGamesModal('relay');
    if (typeof initRelayGame === 'function') initRelayGame(activeIlots);
  }
}

function printSeatingPlanPdf() {
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  const absSet = new Set(cls.absent || []);
  const flipped = !!plan.flipped;
  const viewLbl = flipped ? 'Vue TBI / Élèves (Tableau en bas)' : 'Vue Bureau Professeur (Tableau en haut)';
  const today = new Date().toLocaleDateString('fr-FR');

  const mkTile = (idx) => {
    const stu = plan.seats[idx];
    const isAbs = stu && absSet.has(stu);
    return `<div class="p-seat ${!stu ? 'empty' : ''} ${isAbs ? 'abs' : ''}">${stu ? escapeHtml(stu) : '—'}${isAbs ? ' <small>(Abs)</small>' : ''}</div>`;
  };

  let gridHtml = '';
  if (plan.layout === 'ilots') {
    const order = flipped ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5];
    gridHtml = `<div class="p-ilots">` + order.map(g => {
      const base = g * 5;
      return `<div class="p-ilot"><div class="p-ilot-t">Îlot ${g + 1}</div><div class="p-ilot-g">${[0, 1, 2, 3, 4].map(k => mkTile(base + k)).join('')}</div></div>`;
    }).join('') + `</div>`;
  } else {
    const indices = Array.from({ length: 30 }, (_, i) => i);
    const ordered = flipped ? [...indices].reverse() : indices;
    gridHtml = `<div class="p-rows">${ordered.map(mkTile).join('')}</div>`;
  }

  const boardBar = `<div class="p-board">🖥️ TABLEAU / TBI — BUREAU PROFESSEUR</div>`;
  const css = `
    @page { size: A4 landscape; margin: 10mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .p-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 10px; }
    h1 { margin: 0; font-size: 14pt; color: #1e3a8a; }
    .p-board { background: #1e293b; color: #fff; text-align: center; font-weight: 900; font-size: 9.5pt; padding: 6px; border-radius: 8px; margin: 8px 0; }
    .p-rows { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
    .p-ilots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .p-ilot { border: 1.5px solid #94a3b8; border-radius: 10px; padding: 8px; background: #f8fafc; }
    .p-ilot-t { font-weight: 900; font-size: 9.5pt; color: #312e81; margin-bottom: 6px; }
    .p-ilot-g { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
    .p-seat { border: 1.5px solid #475569; border-radius: 7px; padding: 8px 6px; text-align: center; font-weight: 800; font-size: 9.5pt; min-height: 22px; background: #fff; }
    .p-seat.empty { border-style: dashed; border-color: #cbd5e1; color: #94a3b8; font-weight: 400; }
    .p-seat.abs { background: #fef2f2; border-color: #ef4444; color: #991b1b; }
  `;
  const body = `
    <div class="p-head"><h1>🪑 Plan de classe — ${escapeHtml(cls.name)}</h1><span>${escapeHtml(viewLbl)} • ${today}</span></div>
    ${flipped ? `${gridHtml}${boardBar}` : `${boardBar}${gridHtml}`}`;
  const win = window.open('', '_blank', 'width=1020,height=740');
  if (!win) { document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`; window.print(); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Plan de classe — ${escapeHtml(cls.name)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}


/* === v263 : Placement Intelligent par Groupes de Besoin (Tutorat Hétérogène / Différenciation Homogène) === */
let seatingShowNeedDots = false;

function getStudentNeedTierMapForSeating(cls) {
  // Retourne { studentName: 'soutien' | 'stabilisation' | 'autonomie' }
  const map = {};
  const students = (cls && Array.isArray(cls.students)) ? cls.students : [];
  if (!students.length) return { map, source: 'none' };

  // 1. Priorité aux Groupes de Besoin Cloud si chargés
  try {
    if (typeof buildCloudNeedGroups === 'function' && typeof _getFilteredCloudDashRowsForGroups === 'function' && typeof phCloudLastDashData !== 'undefined' && phCloudLastDashData) {
      const ng = buildCloudNeedGroups(_getFilteredCloudDashRowsForGroups());
      let matched = 0;
      (ng || []).forEach(g => {
        (g.members || []).forEach(m => {
          if (m && m.name && students.includes(m.name)) {
            map[m.name] = g.id;
            matched++;
          }
        });
      });
      if (matched >= 2) return { map, source: 'cloud' };
    }
  } catch (e) {}

  // 2. Repli local : Suivi des Ceintures de calcul (ph_maths4e_belts_tracker_v1)
  try {
    const raw = localStorage.getItem('ph_maths4e_belts_tracker_v1');
    if (raw) {
      const allT = JSON.parse(raw) || {};
      const cid = (typeof appState !== 'undefined' && appState.activeClassId) ? appState.activeClassId : '';
      const clsT = allT[cid] || {};
      const scored = students.map(s => {
        const obj = clsT[s] || {};
        const cnt = Object.keys(obj).filter(k => !k.startsWith('_') && obj[k]).length;
        return { s, cnt };
      });
      const anyData = scored.some(x => x.cnt > 0);
      if (anyData) {
        scored.sort((a, b) => a.cnt - b.cnt);
        const n = scored.length;
        scored.forEach((x, idx) => {
          map[x.s] = idx < Math.ceil(n / 3) ? 'soutien' : (idx < Math.ceil((2 * n) / 3) ? 'stabilisation' : 'autonomie');
        });
        return { map, source: 'belts' };
      }
    }
  } catch (e) {}

  // 3. Repli ultime : répartition équilibrée en 3 tiers (pour tester ou préparer les îlots)
  students.forEach((s, idx) => {
    map[s] = idx % 3 === 0 ? 'soutien' : (idx % 3 === 1 ? 'stabilisation' : 'autonomie');
  });
  return { map, source: 'auto' };
}

function arrangeSeatingByNeedGroups(mode) {
  // mode = 'hetero' (Tutorat : mélange 🟢 + 🟠 + 🔴 dans chaque îlot) | 'homo' (Différenciation : regroupe par niveau)
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  plan.layout = 'ilots';
  const students = [...(cls.students || [])];
  if (!students.length) return;

  const { map, source } = getStudentNeedTierMapForSeating(cls);
  const shuf = (arr) => [...arr].sort(() => Math.random() - 0.5);
  const gAut = shuf(students.filter(s => map[s] === 'autonomie'));
  const gSta = shuf(students.filter(s => map[s] === 'stabilisation'));
  const gSou = shuf(students.filter(s => map[s] === 'soutien'));
  const gOth = shuf(students.filter(s => !map[s]));

  const numIlots = Math.min(6, Math.max(2, Math.ceil(students.length / 5)));
  const buckets = Array.from({ length: numIlots }, () => []);

  if (mode === 'hetero') {
    // Round-robin par palier : chaque îlot reçoit au moins un tuteur 🟢, un 🟠 et un 🔴
    let cur = 0;
    [...gAut, ...gSta, ...gSou, ...gOth].forEach(s => {
      buckets[cur % numIlots].push(s);
      cur++;
    });
  } else {
    // Homogène : remplir îlot par îlot en gardant ensemble 🔴, puis 🟠, puis 🟢
    const ordered = [...gSou, ...gSta, ...gOth, ...gAut];
    const perIlot = Math.min(5, Math.ceil(ordered.length / numIlots));
    ordered.forEach((s, idx) => {
      const bi = Math.min(numIlots - 1, Math.floor(idx / perIlot));
      buckets[bi].push(s);
    });
  }

  plan.seats = Array(30).fill(null);
  buckets.forEach((b, gIdx) => {
    b.slice(0, 5).forEach((s, k) => { plan.seats[gIdx * 5 + k] = s; });
  });
  seatingUIState.highlightedSeat = null;
  seatingUIState.selectedSeat = null;
  saveAppState();
  renderSeatingModal();
  const srcLbl = source === 'cloud' ? 'd’après les Groupes Cloud' : (source === 'belts' ? 'd’après les Ceintures locales' : 'répartition équilibrée');
  if (typeof window.phUiToast === 'function') {
    window.phUiToast(mode === 'hetero' ? `🧩 6 îlots Tutorat (hétérogènes) créés (${srcLbl}) !` : `🎯 Îlots par niveau de besoin créés (${srcLbl}) !`);
  }
}
window.arrangeSeatingByNeedGroups = arrangeSeatingByNeedGroups;

function renderSeatingModal() {
  const title = document.getElementById('seatingModalTitle');
  const body = document.getElementById('seatingModalBody');
  if (!body) return;
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  const absSet = new Set(cls.absent || []);
  const presentN = (cls.students || []).filter(s => !absSet.has(s)).length;
  const flipped = !!plan.flipped;
  if (title) title.textContent = `🪑 Plan de classe interactif — ${cls.name} (${presentN}/${(cls.students || []).length} présents)`;

  const winnerStu = seatingUIState.highlightedSeat !== null ? plan.seats[seatingUIState.highlightedSeat] : '';
  const needInfo = seatingShowNeedDots ? getStudentNeedTierMapForSeating(cls) : { map: {}, source: 'none' };
  const needDot = (stu) => {
    if (!seatingShowNeedDots || !stu) return '';
    const t = needInfo.map[stu];
    if (t === 'soutien') return '<span title="Soutien (prof uniquement)" style="font-size:0.7rem; margin-right:3px;">🔴</span>';
    if (t === 'stabilisation') return '<span title="Consolidation (prof uniquement)" style="font-size:0.7rem; margin-right:3px;">🟠</span>';
    if (t === 'autonomie') return '<span title="Approfondissement (prof uniquement)" style="font-size:0.7rem; margin-right:3px;">🟢</span>';
    return '';
  };

  const renderSeatTile = (idx) => {
    const stu = plan.seats[idx];
    const isAbs = stu && absSet.has(stu);
    const isSel = seatingUIState.selectedSeat === idx;
    const isHi = seatingUIState.highlightedSeat === idx;
    const pts = stu ? (Number(plan.points[stu]) || 0) : 0;
    let clsStr = 'seat-tile';
    if (!stu) clsStr += ' is-empty';
    if (isAbs) clsStr += ' is-absent';
    if (isSel) clsStr += ' is-selected';
    if (isHi) clsStr += ' is-winner';
    return `
      <div class="${clsStr}" draggable="true"
           ondragstart="onSeatDragStart(${idx})" ondragover="onSeatDragOver(event)" ondrop="onSeatDrop(${idx})"
           onclick="onSeatClick(${idx})"
           title="${seatingUIState.mode === 'edit' ? 'Glisser-déposer ou cliquer 2 places pour échanger' : (stu ? 'Cliquer pour marquer Absent / Présent' : 'Place libre')}">
        <div class="seat-name">${stu ? (needDot(stu) + escapeHtml(stu)) : '<span style="opacity:0.4;">Libre</span>'}</div>
        ${stu ? `
          <div class="seat-meta">
            <span>${isAbs ? '🚫 Absent' : (pts > 0 ? `⭐ ${pts}` : '✓')}</span>
            ${seatingUIState.mode === 'course' && !isAbs ? `<button type="button" class="seat-plus-btn" onclick="addSeatParticipation(event, '${stu.replace(/'/g, "\\'")}', 1)" title="+1 participation">+1</button>` : ''}
          </div>` : ''}
      </div>`;
  };

  let roomHtml = '';
  if (plan.layout === 'ilots') {
    const order = flipped ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5];
    roomHtml = `<div class="seating-ilots-grid">` + order.map(g => {
      const base = g * 5;
      return `
        <div class="seating-ilot-cluster">
          <div style="font-size:0.78rem; font-weight:900; color:#4338ca; margin-bottom:6px;">👥 Îlot ${g + 1}</div>
          <div class="seating-ilot-seats">${[0, 1, 2, 3, 4].map(k => renderSeatTile(base + k)).join('')}</div>
        </div>`;
    }).join('') + `</div>`;
  } else {
    const indices = Array.from({ length: 30 }, (_, i) => i);
    const ordered = flipped ? [...indices].reverse() : indices;
    roomHtml = `<div class="seating-rows-grid">${ordered.map(renderSeatTile).join('')}</div>`;
  }

  const boardBarHtml = `<div class="seating-board-bar">🖥️ TABLEAU / TBI — BUREAU PROFESSEUR (${flipped ? 'Vue TBI / Élèves 180°' : 'Vue Bureau Prof'})</div>`;

  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn ${seatingUIState.mode === 'course' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="seatingUIState.mode='course'; seatingUIState.selectedSeat=null; renderSeatingModal();">🎓 Cours (Absents &amp; +1)</button>
        <button type="button" class="btn ${seatingUIState.mode === 'edit' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="seatingUIState.mode='edit'; renderSeatingModal();">✋ Déplacer</button>
        <button type="button" class="btn ${plan.layout === 'rows' ? 'btn-success' : 'btn-secondary'}" style="padding:6px 9px; font-size:0.78rem;" onclick="setSeatingLayout('rows')">📏 Rangées</button>
        <button type="button" class="btn ${plan.layout === 'ilots' ? 'btn-success' : 'btn-secondary'}" style="padding:6px 9px; font-size:0.78rem;" onclick="setSeatingLayout('ilots')">👥 6 Îlots</button>
        <button type="button" class="btn ${flipped ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 9px; font-size:0.78rem;" onclick="toggleSeatingFlipView()" title="Inverser le plan à 180° entre vue prof et vue TBI élèves">🔄 ${flipped ? 'Vue TBI 180°' : 'Vue Bureau'}</button>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn btn-flash" style="padding:6px 12px; font-size:0.82rem;" onclick="drawRandomSeat()">🎲 Tirer au sort</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 9px; font-size:0.76rem; font-weight:800;" onclick="arrangeSeatingByNeedGroups('hetero')" title="Composer 6 îlots hétérogènes (tutorat entre pairs) d’après les Groupes de Besoin">🧩 Tutorat</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 9px; font-size:0.76rem; font-weight:800;" onclick="arrangeSeatingByNeedGroups('homo')" title="Regrouper par niveau de besoin (Soutien / Consolidation / Approfondissement) pour les Fiches 3 Niveaux">🎯 Par besoin</button>
        <button type="button" class="btn ${seatingShowNeedDots ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 8px; font-size:0.76rem;" onclick="seatingShowNeedDots=!seatingShowNeedDots; renderSeatingModal();" title="Afficher/Masquer les pastilles de besoin (vue prof uniquement)">${seatingShowNeedDots ? '👁️ Pastilles ON' : '🙈 Pastilles'}</button>
        <button type="button" class="btn btn-success" style="padding:6px 10px; font-size:0.78rem;" onclick="launchRelayFromSeatingPlan()" title="Ouvrir le Relais d'îlots calibré sur ces îlots">🏁 Relais îlots</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 9px; font-size:0.78rem;" onclick="printSeatingPlanPdf()" title="Imprimer le plan de classe en A4 paysage">🖨️ PDF</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 9px; font-size:0.78rem;" onclick="shuffleSeatingPlan()" title="Mélanger les places">🔀</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 9px; font-size:0.78rem;" onclick="syncSeatingWithClassStudents(true)" title="Réaligner sur l'ordre alphabétique">↺</button>
      </div>
    </div>

    ${winnerStu ? `
      <div style="background:linear-gradient(135deg,#fef3c7,#dcfce7); border:2px solid #16a34a; border-radius:10px; padding:8px 14px; text-align:center; font-size:1rem; font-weight:900; color:#14532d;">
        🎯 Élève tiré(e) au sort : <strong>${escapeHtml(winnerStu)}</strong> !
      </div>` : `
      <div style="font-size:0.79rem; font-weight:700; color:#475569;">
        ${seatingUIState.mode === 'edit'
          ? '✋ Glisse-dépose une table sur une autre (ou clique sur 2 places au TBI) pour réorganiser la salle.'
          : '🎓 Clique sur un élève pour le marquer Absent/Présent (synchro automatique), ou « +1 » pour la participation.'}
      </div>`}

    ${flipped ? `${roomHtml}${boardBarHtml}` : `${boardBarHtml}${roomHtml}`}`;
}

/* ==========================================================================
 * 6. 🎯 GROUPES DE BESOIN AUTOMATIQUES DEPUIS LES CODES PRONOTE
 * ========================================================================== */
let lastNeedGroupsData = null;

function renderBatchNeedGroups(rows) {
  const box = document.getElementById('codeBatchNeedGroups');
  if (!box) return;
  const validRows = (rows || []).filter(r => (r.statusKey === 'valid' || r.statusKey === 'partial') && r.pct !== '');
  if (validRows.length < 2) {
    lastNeedGroupsData = null;
    box.innerHTML = '';
    return;
  }

  const gConso = [], gEntrain = [], gDefi = [];
  const exCounts = {};
  validRows.forEach(r => {
    const name = r.matchedStudent || r.student;
    const pct = Number(r.pct) || 0;
    if (r.exCode) exCounts[r.exCode] = (exCounts[r.exCode] || 0) + 1;
    if (pct < 60) gConso.push({ name, pct });
    else if (pct < 85) gEntrain.push({ name, pct });
    else gDefi.push({ name, pct });
  });

  const mainExCode = Object.entries(exCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  lastNeedGroupsData = { conso: gConso, entrain: gEntrain, defi: gDefi, mainExCode };

  const mkCol = (key, title, bg, bd, col, list, rec) => `
    <div style="background:${bg}; border:1.5px solid ${bd}; border-radius:10px; padding:9px 11px; display:flex; flex-direction:column; gap:6px;">
      <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem; font-weight:900; color:${col};">
        <span>${title}</span><span>${list.length} élève${list.length > 1 ? 's' : ''}</span>
      </div>
      <div style="font-size:0.78rem; font-weight:700; color:#334155; min-height:22px;">
        ${list.length ? list.map(x => `${escapeHtml(x.name)} (${x.pct}%)`).join(', ') : '<em>Aucun élève</em>'}
      </div>
      ${list.length ? `
        <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:auto;">
          <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.72rem;" onclick="copyNeedGroupList('${key}')">📋 Copier liste</button>
          <button type="button" class="btn btn-primary" style="padding:3px 8px; font-size:0.72rem;" onclick="launchMissionForNeedGroup('${key}')">🎯 Mission (${rec})</button>
        </div>` : ''}
    </div>`;

  box.innerHTML = `
    <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-left:4px solid #7c3aed; border-radius:10px; padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
      <div style="font-size:0.86rem; font-weight:900; color:#4c1d95;">
        🎯 Groupes de besoin automatiques (Différenciation instantanée — ${validRows.length} élèves analysés)
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:8px;">
        ${mkCol('conso', '🔴 Consolidation (< 60 %)', '#fef2f2', '#fca5a5', '#991b1b', gConso, '5 Q • ≥60%')}
        ${mkCol('entrain', '🟠 Entraînement (60–84 %)', '#fffbeb', '#fcd34d', '#92400e', gEntrain, '8 Q • ≥70%')}
        ${mkCol('defi', '🟢 Défi (≥ 85 %)', '#f0fdf4', '#86efac', '#166534', gDefi, '10 Q • ≥80%')}
      </div>
    </div>`;
}

function copyNeedGroupList(groupKey) {
  if (!lastNeedGroupsData || !lastNeedGroupsData[groupKey]) return;
  const titles = { conso: 'Groupe Consolidation (<60%)', entrain: 'Groupe Entraînement (60-84%)', defi: 'Groupe Défi (≥85%)' };
  const txt = `${titles[groupKey]} :\n` + lastNeedGroupsData[groupKey].map(x => `- ${x.name} (${x.pct} %)`).join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
}

function launchMissionForNeedGroup(groupKey) {
  if (!lastNeedGroupsData) return;
  const exObj = (EXERCICEURS || []).find(e => e.exCode === lastNeedGroupsData.mainExCode) || EXERCICEURS[0];
  closeCodeVerifierModal();
  openMissionModal(exObj ? exObj.id : '');
  const goalSel = document.getElementById('missionGoalSelect');
  const minPctSel = document.getElementById('missionMinPctSelect');
  const msgIn = document.getElementById('missionMsgInput');
  if (groupKey === 'conso') {
    if (goalSel) goalSel.value = '5';
    if (minPctSel) minPctSel.value = '60';
    if (msgIn) msgIn.value = 'Groupe Consolidation (reprends la base)';
  } else if (groupKey === 'entrain') {
    if (goalSel) goalSel.value = '8';
    if (minPctSel) minPctSel.value = '70';
    if (msgIn) msgIn.value = 'Groupe Entraînement (4e)';
  } else {
    if (goalSel) goalSel.value = '10';
    if (minPctSel) minPctSel.value = '80';
    if (msgIn) msgIn.value = 'Groupe Défi / Approfondissement';
  }
  updateMissionPreview();
}

/* ==========================================================================
 * 7. 📅 CORRECTEUR TBI DU « DÉFI DU JOUR » COMMUN (PRNG DÉTERMINISTE PAR DATE)
 * ========================================================================== */
function getDailySeedDateStr(offsetDays = 0) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  if (offsetDays) d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateDeterministicDailyChallenge(dateStr) {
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
  const bank = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK : [];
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

const dailyTbiState = { offset: 0, revealed: [false, false, false], items: [] };

function openDailyChallengeTbiModal(offset = 0) {
  dailyTbiState.offset = offset;
  dailyTbiState.revealed = [false, false, false];
  const dateStr = getDailySeedDateStr(offset);
  dailyTbiState.items = generateDeterministicDailyChallenge(dateStr);
  renderDailyChallengeTbi();
  const m = document.getElementById('dailyChallengeTbiModal');
  if (m) m.classList.add('open');
}

function closeDailyChallengeTbiModal() {
  const m = document.getElementById('dailyChallengeTbiModal');
  if (m) m.classList.remove('open');
}

function renderDailyChallengeTbi() {
  const body = document.getElementById('dailyChallengeTbiBody');
  const title = document.getElementById('dailyChallengeTbiTitle');
  if (!body) return;
  const dateStr = getDailySeedDateStr(dailyTbiState.offset);
  const label = dailyTbiState.offset === 0 ? "Aujourd'hui" : (dailyTbiState.offset === -1 ? 'Hier' : dateStr);
  if (title) title.textContent = `📅 Défi du jour commun — ${label} (${dateStr})`;

  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div style="display:flex; gap:6px;">
        <button type="button" class="btn ${dailyTbiState.offset === -1 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="openDailyChallengeTbiModal(-1)">⬅️ Défi d'hier</button>
        <button type="button" class="btn ${dailyTbiState.offset === 0 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="openDailyChallengeTbiModal(0)">📅 Défi d'aujourd'hui</button>
      </div>
      <button type="button" class="btn btn-success" style="padding:5px 12px; font-size:0.82rem;" onclick="dailyTbiState.revealed=[true,true,true]; renderDailyChallengeTbi();">👁️ Tout corriger</button>
    </div>
    <div style="font-size:0.84rem; color:#475569; font-weight:700;">
      Ce sont exactement les <strong>3 mêmes questions</strong> que tous les élèves voient dans « 📅 Défi du jour » sur le Portail Élèves (sans serveur).
    </div>
    <div style="display:flex; flex-direction:column; gap:10px;">
      ${dailyTbiState.items.map((it, i) => `
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-left:4px solid #4f46e5; border-radius:12px; padding:12px 14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
            <span style="font-size:0.78rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Défi #${i + 1} • Item #${it.n} — ${escapeHtml(it.title)}</span>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.76rem;" onclick="dailyTbiState.revealed[${i}]=!dailyTbiState.revealed[${i}]; renderDailyChallengeTbi();">${dailyTbiState.revealed[i] ? '🙈 Masquer' : '👁️ Corrigé'}</button>
          </div>
          <div style="font-size:1.15rem; font-weight:800; color:#0f172a;">${it.question}</div>
          ${dailyTbiState.revealed[i] ? `
            <div style="margin-top:8px; background:#dcfce7; border:1px solid #86efac; border-radius:8px; padding:7px 10px; color:#14532d; font-weight:800;">
              ✅ Réponse : ${it.answer}${it.detail ? `<span style="font-weight:600; color:#166534;"> — 💡 ${it.detail}</span>` : ''}
            </div>` : ''}
        </div>`).join('')}
    </div>`;
}

/* ==========================================================================
 * 8. 🔢 « LE COMPTE EST BON » (CLASSIQUE & SPÉCIAL 4e RELATIFS + SOLVEUR — v128)
 * ========================================================================== */
const cebState = {
  mode: 'classic', // 'classic' | 'relatifs'
  target: 0,
  initialPlates: [],
  plates: [],
  steps: [],
  selA: null,
  selOp: null,
  remSec: 120,
  running: false,
  timerHandle: null,
  solutionText: '',
  showSolution: false,
  teamIdx: 0,
  awarded: false,
  msg: ''
};

function stopCebTimer() {
  if (cebState.timerHandle) { clearInterval(cebState.timerHandle); cebState.timerHandle = null; }
  cebState.running = false;
}

function solveCompteEstBon(platesArr, target, allowNegative = false) {
  let bestDiff = Infinity;
  let bestSteps = [];
  let bestVal = null;
  let nodes = 0;
  const MAX_NODES = 18000;

  function dfs(items, steps) {
    if (nodes > MAX_NODES || bestDiff === 0) return;
    nodes++;
    for (const it of items) {
      const d = Math.abs(it.v - target);
      if (d < bestDiff) {
        bestDiff = d; bestVal = it.v; bestSteps = steps.slice();
        if (d === 0) return;
      }
    }
    if (items.length <= 1) return;
    const n = items.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = items[i].v, b = items[j].v;
        const rest = items.filter((_, k) => k !== i && k !== j);
        const fN = (x) => (x < 0 ? `−${Math.abs(x)}` : String(x));
        const f2 = (x) => (x < 0 ? `(−${Math.abs(x)})` : String(x));
        const cands = [];
        cands.push({ v: a + b, txt: `${fN(a)} + ${f2(b)} = ${fN(a + b)}` });
        if (a !== 1 && b !== 1 && a !== 0 && b !== 0 && Math.abs(a * b) <= 9999) {
          cands.push({ v: a * b, txt: `${fN(a)} × ${f2(b)} = ${fN(a * b)}` });
        }
        if (allowNegative || a >= b) cands.push({ v: a - b, txt: `${fN(a)} − ${f2(b)} = ${fN(a - b)}` });
        if (allowNegative || b > a)  cands.push({ v: b - a, txt: `${fN(b)} − ${f2(a)} = ${fN(b - a)}` });
        if (b !== 0 && b !== 1 && b !== -1 && a % b === 0) cands.push({ v: a / b, txt: `${fN(a)} ÷ ${f2(b)} = ${fN(a / b)}` });
        if (a !== 0 && a !== 1 && a !== -1 && b % a === 0) cands.push({ v: b / a, txt: `${fN(b)} ÷ ${f2(a)} = ${fN(b / a)}` });
        for (const c of cands) {
          if (!allowNegative && c.v <= 0) continue;
          if (Math.abs(c.v) > 9999) continue;
          dfs([...rest, { v: c.v }], [...steps, c.txt]);
          if (bestDiff === 0 || nodes > MAX_NODES) return;
        }
      }
    }
  }
  dfs(platesArr.map(v => ({ v })), []);
  return { exact: bestDiff === 0, val: bestVal, diff: bestDiff, steps: bestSteps };
}

function initCebGame(forcedMode) {
  stopCebTimer();
  if (forcedMode) cebState.mode = forcedMode;
  if (cebState.mode === 'relatifs') {
    const pool = [-10, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    cebState.initialPlates = shuffle(pool).slice(0, 6);
    if (!cebState.initialPlates.some(x => x < 0)) cebState.initialPlates[0] = -cebState.initialPlates[0];
    let t = randInt(-95, 95);
    if (Math.abs(t) < 12) t = -47;
    cebState.target = t;
  } else {
    const small = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10];
    const big = [25, 50, 75, 100];
    const nbBig = pick([1, 2]);
    cebState.initialPlates = [...shuffle(big).slice(0, nbBig), ...shuffle(small).slice(0, 6 - nbBig)];
    cebState.target = randInt(101, 899);
  }
  cebState.plates = cebState.initialPlates.map(val => ({ val, used: false }));
  cebState.steps = [];
  cebState.selA = null;
  cebState.selOp = null;
  cebState.remSec = 120;
  cebState.showSolution = false;
  cebState.solutionText = '';
  cebState.awarded = false;
  cebState.msg = 'Clique sur une plaque, puis une opération (+, −, ×, ÷), puis une 2e plaque !';
  if (gamesActiveTab === 'ceb') renderCebUI();
}

function resetCebSteps() {
  cebState.plates = cebState.initialPlates.map(val => ({ val, used: false }));
  cebState.steps = [];
  cebState.selA = null;
  cebState.selOp = null;
  cebState.msg = 'Plaques réinitialisées : construis un nouveau chemin !';
  renderCebUI();
}

function undoCebStep() {
  if (!cebState.steps.length) return;
  const last = cebState.steps.pop();
  cebState.plates.pop();
  cebState.plates[last.idxA].used = false;
  cebState.plates[last.idxB].used = false;
  cebState.selA = null;
  cebState.selOp = null;
  cebState.msg = 'Dernière étape annulée.';
  renderCebUI();
}

function toggleCebTimer() {
  if (cebState.running) { stopCebTimer(); renderCebUI(); return; }
  cebState.running = true;
  cebState.timerHandle = setInterval(() => {
    cebState.remSec--;
    const el = document.getElementById('cebClockSpan');
    if (el) el.textContent = fmtPacerSec(cebState.remSec);
    if (cebState.remSec <= 0) {
      stopCebTimer();
      if (typeof playBeep === 'function') playBeep(false);
      renderCebUI();
    }
  }, 1000);
  renderCebUI();
}

function clickCebPlate(idx) {
  const pl = cebState.plates[idx];
  if (!pl || pl.used) return;
  if (cebState.selA === null || cebState.selOp === null) {
    cebState.selA = idx;
    renderCebUI();
    return;
  }
  if (cebState.selA === idx) { cebState.selA = null; cebState.selOp = null; renderCebUI(); return; }
  const a = cebState.plates[cebState.selA].val;
  const b = pl.val;
  const op = cebState.selOp;
  let res = null;
  if (op === '+') res = a + b;
  else if (op === '−') {
    if (cebState.mode === 'classic' && a - b < 0) { cebState.msg = '⚠️ En mode classique, le résultat doit rester positif !'; renderCebUI(); return; }
    res = a - b;
  } else if (op === '×') res = a * b;
  else if (op === '÷') {
    if (b === 0 || a % b !== 0) { cebState.msg = '⚠️ Division non exacte (uniquement des entiers) !'; renderCebUI(); return; }
    res = a / b;
  }
  cebState.plates[cebState.selA].used = true;
  cebState.plates[idx].used = true;
  const newIdx = cebState.plates.length;
  cebState.plates.push({ val: res, used: false });
  cebState.steps.push({ a, op, b, res, idxA: cebState.selA, idxB: idx, newIdx });
  cebState.selA = null;
  cebState.selOp = null;
  if (res === cebState.target) {
    stopCebTimer();
    cebState.msg = `🏆 LE COMPTE EST BON ! Cible ${cebState.target < 0 ? '−' + Math.abs(cebState.target) : cebState.target} atteinte exactement !`;
    if (typeof playPickerWinner === 'function') playPickerWinner();
  } else {
    cebState.msg = `✅ Étape ajoutée (écart actuel : ${Math.abs(res - cebState.target)}).`;
    if (typeof playPickerTone === 'function') playPickerTone(640, 0.06, 0.4);
  }
  renderCebUI();
}

function revealCebSolution() {
  if (!cebState.solutionText) {
    const sol = solveCompteEstBon(cebState.initialPlates, cebState.target, cebState.mode === 'relatifs');
    const fN = (x) => (x < 0 ? `−${Math.abs(x)}` : String(x));
    cebState.solutionText = sol.steps.length
      ? `${sol.exact ? '✅ Compte exact trouvé' : `🎯 Meilleure approche (${fN(sol.val)}, écart ${sol.diff})`} :<br>` + sol.steps.map((s, i) => `<strong>${i + 1})</strong> ${s}`).join(' &nbsp;•&nbsp; ')
      : `La cible est déjà sur une plaque !`;
  }
  cebState.showSolution = true;
  renderCebUI();
}

function awardCebToScoreboard() {
  if (cebState.awarded) return;
  const exact = cebState.plates.some(p => p.val === cebState.target);
  const pts = exact ? 3 : 1;
  const scores = ensureClassScores();
  while (scores.length <= cebState.teamIdx) scores.push(0);
  addScoreToTeam(cebState.teamIdx, pts);
  cebState.awarded = true;
  toggleScoreboard(true);
  renderCebUI();
}

function renderCebUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!cebState.plates.length) initCebGame();
  const fN = (x) => (x < 0 ? `−${Math.abs(x)}` : String(x));
  const f2 = (x) => (x < 0 ? `(−${Math.abs(x)})` : String(x));
  const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${cebState.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');
  const reached = cebState.plates.some(p => p.val === cebState.target);

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <select class="hub-select" onchange="initCebGame(this.value)">
            <option value="classic" ${cebState.mode === 'classic' ? 'selected' : ''}>🔢 Classique (101–899)</option>
            <option value="relatifs" ${cebState.mode === 'relatifs' ? 'selected' : ''}>± Spécial 4e Relatifs (−95 à +95)</option>
          </select>
          <span style="font-family:monospace; font-size:1rem; font-weight:900; background:#0f172a; color:#38bdf8; padding:4px 11px; border-radius:9px;">⏱️ <span id="cebClockSpan">${fmtPacerSec(cebState.remSec)}</span></span>
          <button type="button" class="btn ${cebState.running ? 'btn-danger' : 'btn-success'}" style="padding:5px 11px; font-size:0.82rem;" onclick="toggleCebTimer()">${cebState.running ? '⏸ Pause' : '▶ Chrono 2 min'}</button>
          <select class="hub-select" onchange="cebState.teamIdx=Number(this.value)">${ilotOpts}</select>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" onclick="revealCebSolution()">💡 Voir une solution</button>
          <button type="button" class="btn btn-primary" onclick="initCebGame()">🎲 Nouveau tirage</button>
        </div>
      </div>

      <div class="ceb-layout">
        <div class="ceb-main-card">
          <div style="display:flex; align-items:center; justify-content:center; gap:14px; flex-wrap:wrap;">
            <span style="font-size:0.9rem; font-weight:900; text-transform:uppercase; color:#475569;">Cible à atteindre :</span>
            <span class="ceb-target-box ${reached ? 'reached' : ''}">${fN(cebState.target)}</span>
          </div>
          <div class="ceb-plates-row">
            ${cebState.plates.map((p, i) => `
              <button type="button" class="ceb-plate ${p.used ? 'used' : ''} ${cebState.selA === i ? 'sel' : ''} ${i >= 6 ? 'derived' : ''}" ${p.used ? 'disabled' : ''} onclick="clickCebPlate(${i})">${fN(p.val)}</button>
            `).join('')}
          </div>
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
            ${['+', '−', '×', '÷'].map(op => `
              <button type="button" class="btn ${cebState.selOp === op ? 'btn-primary' : 'btn-secondary'}" style="min-width:54px; font-size:1.25rem; font-weight:900; padding:6px 14px;" ${cebState.selA === null ? 'disabled' : ''} onclick="cebState.selOp='${op}'; renderCebUI();">${op}</button>
            `).join('')}
          </div>
          <div style="text-align:center; font-weight:800; font-size:0.92rem; color:${reached ? '#15803d' : '#334155'};">${cebState.msg}</div>
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" ${!cebState.steps.length ? 'disabled' : ''} onclick="undoCebStep()">↩️ Annuler</button>
            <button type="button" class="btn btn-secondary" ${!cebState.steps.length ? 'disabled' : ''} onclick="resetCebSteps()">↺ Effacer étapes</button>
            <button type="button" class="btn ${cebState.awarded ? 'btn-success' : 'btn-flash'}" ${cebState.awarded ? 'disabled' : ''} onclick="awardCebToScoreboard()">${cebState.awarded ? '✓ Crédité !' : `🏆 Créditer Îlot ${cebState.teamIdx + 1} (${reached ? '+3' : '+1'} pt)`}</button>
          </div>
          ${cebState.showSolution ? `<div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:10px; padding:10px 12px; font-size:0.86rem; color:#312e81; line-height:1.5;">${cebState.solutionText}</div>` : ''}
        </div>

        <div class="bingo-history-card">
          <div style="font-size:0.84rem; font-weight:900; color:#1e293b; border-bottom:1.5px solid #e2e8f0; padding-bottom:6px; margin-bottom:8px;">🧮 Étapes construites (${cebState.steps.length})</div>
          ${cebState.steps.length ? cebState.steps.map((s, i) => `
            <div class="bingo-hist-row"><span><strong>${i + 1}.</strong> ${fN(s.a)} ${s.op} ${f2(s.b)}</span><span class="bingo-ans-chip">${fN(s.res)}</span></div>
          `).join('') : `<div style="font-size:0.82rem; color:#64748b; text-align:center; padding:16px 0;">Aucune opération posée.</div>`}
        </div>
      </div>
    </div>`;
}

/* ==========================================================================
 * 9. 🏃‍♂️ MODULE « COURSE AUX NOMBRES » (30 QUESTIONS • 9 MIN — TBI + PDF A/B)
 * ========================================================================== */
const canState = {
  scopeMode: 'period', // 'period' | 'chapters'
  period: 'all',
  selectedChIds: [],
  remSec: 540,
  running: false,
  timerHandle: null,
  subjectA: [],
  subjectB: []
};

const CAN_CHAPTER_MAP = {
  'produit-en-croix':           { auto: [17, 18, 19], duel: ['prop'] },
  'pythagore':                  { auto: [10], duel: ['pythagore', 'carres'] },
  'nombres-relatifs':           { auto: [3, 9, 14, 20], duel: ['relatifs'] },
  'fractions':                  { auto: [4, 5, 6, 8], duel: ['fractions'] },
  'calcul-litteral-equations':  { auto: [12, 13, 15, 16], duel: ['litteral', 'equations'] },
  'puissances':                 { auto: [7], duel: ['puissances'] },
  'thales':                     { auto: [23], duel: ['thales'] },
  'statistiques':               { auto: [35, 36, 37, 38, 39], duel: ['stats'] },
  'probabilites':               { auto: [34], duel: ['probas'] },
  'espace-volumes':             { auto: [25, 26, 27, 28], duel: ['volumes'] },
  'cosinus':                    { auto: [23], duel: ['cosinus'] },
  'transformations':            { auto: [29, 30], duel: ['transformations'] },
  'grandeurs-composees':        { auto: [24], duel: ['vitesses'] },
  'arithmetique':               { auto: [2, 11], duel: ['arithmetique', 'tables'] },
  'triangles-egaux':            { auto: [22, 23, 31, 32], duel: ['triangles_egaux'] },
  'notion-fonction':            { auto: [21, 39], duel: ['fonctions'] },
  'milieux-cercle-circonscrit': { auto: [31, 32, 33], duel: ['milieux_cercle'] },
  'pensee-informatique-scratch':{ auto: [1], duel: ['scratch'] },
  'modeles-en-barres':          { auto: [18, 19, 6], duel: ['prop', 'equations'] }
};

function stopCanTbiTimer() {
  if (canState.timerHandle) { clearInterval(canState.timerHandle); canState.timerHandle = null; }
  canState.running = false;
}

function setCanScopeMode(mode) {
  canState.scopeMode = (mode === 'chapters') ? 'chapters' : 'period';
  if (canState.scopeMode === 'chapters' && !canState.selectedChIds.length && typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) {
    canState.selectedChIds = CHAPTERS.slice(0, 4).map(c => c.id);
  }
  regenerateCourseNombres();
}

function toggleCanChapter(chId) {
  const idx = canState.selectedChIds.indexOf(chId);
  if (idx !== -1) canState.selectedChIds.splice(idx, 1);
  else canState.selectedChIds.push(chId);
  regenerateCourseNombres();
}

function selectAllCanChapters(allOn) {
  if (allOn && typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) {
    canState.selectedChIds = CHAPTERS.map(c => c.id);
  } else {
    canState.selectedChIds = [];
  }
  regenerateCourseNombres();
}

function buildCan30Questions(period) {
  const out = [];
  const allAuto = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK : [];
  const allCh = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  if (canState.scopeMode === 'chapters' && canState.selectedChIds.length > 0) {
    const chGens = [];
    const autoNums = new Set();
    const duelSet = new Set();

    canState.selectedChIds.forEach(id => {
      const ch = allCh.find(c => c.id === id);
      if (ch && Array.isArray(ch.flashGenerators)) {
        ch.flashGenerators.forEach(fn => chGens.push(fn));
      }
      const m = CAN_CHAPTER_MAP[id];
      if (m) {
        (m.auto || []).forEach(n => autoNums.add(n));
        (m.duel || []).forEach(t => duelSet.add(t));
      }
    });

    const autoPool = allAuto.filter(it => autoNums.has(Number(it.n)));
    const duelThemes = Array.from(duelSet);

    for (let i = 0; i < 30; i++) {
      const diff = i < 10 ? 1 : (i < 22 ? 2 : 3);
      let pushed = false;
      const bucket = i % 3;

      if (bucket === 0 && chGens.length) {
        try {
          const it = chGens[(i + randInt(0, chGens.length - 1)) % chGens.length]();
          if (it && it.question && it.answer) {
            out.push({ q: it.question, a: String(it.answer) });
            pushed = true;
          }
        } catch (e) {}
      }
      if (!pushed && bucket === 1 && autoPool.length) {
        try {
          const it = autoPool[(i * 3 + randInt(0, autoPool.length - 1)) % autoPool.length];
          const q = it.gen();
          out.push({ q: q.question, a: q.answer });
          pushed = true;
        } catch (e) {}
      }
      if (!pushed && duelThemes.length) {
        const q = genDuelQuestion(duelThemes[i % duelThemes.length], diff);
        out.push({ q: q.q, a: q.options[q.correctIdx] });
        pushed = true;
      }
      if (!pushed && chGens.length) {
        try {
          const it = chGens[randInt(0, chGens.length - 1)]();
          if (it && it.question && it.answer) {
            out.push({ q: it.question, a: String(it.answer) });
            pushed = true;
          }
        } catch (e) {}
      }
      if (!pushed && autoPool.length) {
        const q = autoPool[randInt(0, autoPool.length - 1)].gen();
        out.push({ q: q.question, a: q.answer });
        pushed = true;
      }
      if (!pushed) {
        const q = genDuelQuestion('tables', diff);
        out.push({ q: q.q, a: q.options[q.correctIdx] });
      }
    }
    return out;
  }

  const autoPool = allAuto.filter(it => period === 'all' || Number(it.period) <= Number(period));
  const duelThemes = ['tables', 'relatifs', 'fractions', 'prop', 'carres', 'equations', 'puissances', 'litteral', 'pythagore', 'vitesses', 'stats', 'probas', 'volumes', 'arithmetique', 'milieux_cercle', 'fonctions'];
  for (let i = 0; i < 30; i++) {
    const diff = i < 10 ? 1 : (i < 22 ? 2 : 3);
    if (i % 2 === 0 && autoPool.length) {
      const it = autoPool[(i * 3 + randInt(0, autoPool.length - 1)) % autoPool.length];
      const q = it.gen();
      out.push({ q: q.question, a: q.answer });
    } else {
      const q = genDuelQuestion(duelThemes[i % duelThemes.length], diff);
      out.push({ q: q.q, a: q.options[q.correctIdx] });
    }
  }
  return out;
}

function openCourseNombresModal() {
  const m = document.getElementById('courseNombresModal');
  if (!m) return;
  canState.showPreview = false;
  if (!canState.subjectA.length) regenerateCourseNombres();
  renderCourseNombresModal();
  m.classList.add('open');
}

function closeCourseNombresModal() {
  stopCanTbiTimer();
  const m = document.getElementById('courseNombresModal');
  if (m) m.classList.remove('open');
}

function regenerateCourseNombres() {
  const sel = document.getElementById('canPeriodSel');
  if (sel) canState.period = sel.value;
  canState.subjectA = buildCan30Questions(canState.period);
  canState.subjectB = buildCan30Questions(canState.period);
  renderCourseNombresModal();
}

function toggleCanTbiTimer() {
  if (canState.running) { stopCanTbiTimer(); renderCourseNombresModal(); return; }
  if (canState.remSec <= 0) canState.remSec = 540;
  canState.running = true;
  canState.timerHandle = setInterval(() => {
    canState.remSec--;
    const el = document.getElementById('canBigClock');
    const bar = document.getElementById('canTimeBar');
    if (el) el.textContent = fmtPacerSec(canState.remSec);
    if (bar) bar.style.width = `${Math.round((canState.remSec / 540) * 100)}%`;
    if (canState.remSec === 60 && typeof playPickerTone === 'function') playPickerTone(720, 0.14, 0.5);
    if (canState.remSec <= 0) {
      stopCanTbiTimer();
      if (typeof playBeep === 'function') playBeep(false);
      renderCourseNombresModal();
    }
  }, 1000);
  renderCourseNombresModal();
}

function resetCanTbiTimer() {
  stopCanTbiTimer();
  canState.remSec = 540;
  renderCourseNombresModal();
}

function getCanScopeLabel() {
  if (canState.scopeMode === 'chapters' && canState.selectedChIds.length > 0 && typeof CHAPTERS !== 'undefined') {
    const tags = CHAPTERS.filter(c => canState.selectedChIds.includes(c.id)).map(c => c.tag.replace('Chapitre ', 'Ch. '));
    return tags.length > 5 ? `${tags.slice(0, 5).join(', ')} + ${tags.length - 5} autre(s)` : tags.join(', ');
  }
  return canState.period === 'all' ? 'Toute l’année de 4e (P1 → P5)' : `Jusqu’à Période ${canState.period}`;
}

function renderCourseNombresModal() {
  const body = document.getElementById('courseNombresBody');
  if (!body) return;
  const pct = Math.round((canState.remSec / 540) * 100);
  const allCh = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  body.innerHTML = `
    <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#fff; border-radius:14px; padding:14px 18px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
      <div>
        <div style="font-size:0.78rem; font-weight:800; color:#7dd3fc; text-transform:uppercase;">⏱️ Chronomètre officiel TBI — 30 questions sans calculatrice</div>
        <div id="canBigClock" style="font-family:monospace; font-size:2.6rem; font-weight:900; color:${canState.remSec <= 60 ? '#fca5a5' : '#ffffff'}; line-height:1.1;">${fmtPacerSec(canState.remSec)}</div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn ${canState.running ? 'btn-danger' : 'btn-success'}" style="padding:10px 20px; font-size:0.98rem;" onclick="toggleCanTbiTimer()">${canState.running ? '⏸ Pause' : '▶ Top départ (9 min)'}</button>
        <button type="button" class="btn btn-secondary" onclick="resetCanTbiTimer()">↺ 09:00</button>
      </div>
      <div style="width:100%; height:8px; background:rgba(255,255,255,0.16); border-radius:999px; overflow:hidden;">
        <div id="canTimeBar" style="height:100%; width:${pct}%; background:linear-gradient(90deg,#38bdf8,#22c55e); transition:width 0.5s linear;"></div>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; gap:9px; background:var(--bg-subtle, #f8fafc); border:1.5px solid var(--border-color, #cbd5e1); border-radius:12px; padding:10px 12px;">
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between;">
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <strong style="font-size:0.84rem;">Périmètre :</strong>
          <button type="button" class="btn ${canState.scopeMode === 'period' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="setCanScopeMode('period')">📅 Par période</button>
          <button type="button" class="btn ${canState.scopeMode === 'chapters' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="setCanScopeMode('chapters')">📚 Par chapitres${canState.scopeMode === 'chapters' && canState.selectedChIds.length ? ` (${canState.selectedChIds.length})` : ''}</button>
          ${canState.scopeMode === 'period' ? `
            <select id="canPeriodSel" class="hub-select" onchange="regenerateCourseNombres()">
              <option value="all" ${canState.period === 'all' ? 'selected' : ''}>Toute l'année de 4e (P1 → P5)</option>
              <option value="1" ${canState.period === '1' ? 'selected' : ''}>Jusqu'à Période 1</option>
              <option value="2" ${canState.period === '2' ? 'selected' : ''}>Jusqu'à Période 2</option>
              <option value="3" ${canState.period === '3' ? 'selected' : ''}>Jusqu'à Période 3</option>
              <option value="4" ${canState.period === '4' ? 'selected' : ''}>Jusqu'à Période 4</option>
            </select>` : `
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.75rem;" onclick="selectAllCanChapters(true)">✓ Tout</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.75rem;" onclick="selectAllCanChapters(false)">✕ Aucun</button>`}
          <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="regenerateCourseNombres()">🎲 Nouveau tirage A/B</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="canState.showPreview=!canState.showPreview; renderCourseNombresModal();">${canState.showPreview ? '🙈 Masquer l’aperçu prof' : '👁️ Aperçu prof (Sujets A/B)'}</button>
          <button type="button" class="btn btn-primary" onclick="printCourseNombresPdf()">🖨️ Imprimer Sujets A &amp; B + Corrigés (PDF)</button>
        </div>
      </div>

      ${canState.scopeMode === 'chapters' ? `
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(195px, 1fr)); gap:5px; max-height:132px; overflow-y:auto; padding:3px 2px;">
          ${allCh.map(ch => {
            const on = canState.selectedChIds.includes(ch.id);
            return `<button type="button" class="ritual-chip-btn ${on ? 'is-on' : ''}" style="text-align:left; border-radius:8px; padding:5px 8px;" onclick="toggleCanChapter('${ch.id}')">${on ? '✅' : '⬜'} ${escapeHtml(ch.tag.replace('Chapitre ', 'Ch. '))} — ${escapeHtml(ch.title)}</button>`;
          }).join('')}
        </div>
        <div style="font-size:0.74rem; color:var(--text-muted, #64748b); font-weight:700;">
          ${canState.selectedChIds.length ? `🎯 Tirage ciblé sur : <strong>${escapeHtml(getCanScopeLabel())}</strong>` : 'ℹ️ Aucun chapitre coché : tirage automatique sur toute l’année.'}
        </div>` : ''}
    </div>

    ${canState.showPreview ? `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:10px; max-height:36vh; overflow:auto;">
      <div class="can-preview-card">
        <div class="can-preview-title-a">📘 Aperçu Sujet A (30 questions)</div>
        <ol style="margin:0; padding-left:20px; font-size:0.8rem; line-height:1.48;">
          ${canState.subjectA.slice(0, 12).map(it => `<li>${it.q} <strong class="can-preview-ans">→ ${it.a}</strong></li>`).join('')}
          <li style="list-style:none; opacity:0.75; font-style:italic;">… + 18 autres questions incluses dans le PDF.</li>
        </ol>
      </div>
      <div class="can-preview-card can-preview-b">
        <div class="can-preview-title-b">📗 Aperçu Sujet B (30 questions)</div>
        <ol style="margin:0; padding-left:20px; font-size:0.8rem; line-height:1.48;">
          ${canState.subjectB.slice(0, 12).map(it => `<li>${it.q} <strong class="can-preview-ans">→ ${it.a}</strong></li>`).join('')}
          <li style="list-style:none; opacity:0.75; font-style:italic;">… + 18 autres questions incluses dans le PDF.</li>
        </ol>
      </div>
    </div>` : `
    <div style="padding:12px 14px; border-radius:12px; border:1.5px dashed var(--border-color, #cbd5e1); background:var(--bg-body, #f8fafc); color:var(--text-muted, #475569); font-size:0.84rem; font-weight:700; text-align:center;">
      🔒 Questions et corrigés masqués par défaut (mode TBI anti-spoiler). Clique sur <strong>« 👁️ Aperçu prof »</strong> pour vérifier les sujets A/B ou sur <strong>« 🖨️ Imprimer »</strong>.
    </div>`}`;
}

function printCourseNombresPdf() {
  if (!canState.subjectA.length) regenerateCourseNombres();
  const clsName = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';
  const scopeLbl = getCanScopeLabel();
  const mkPage = (tag, list) => `
    <div class="can-page">
      <div class="can-head">
        <div>
          <div class="can-meta">COLLÈGE PAUL HERMANN • Mathématiques 4<sup>e</sup> (${escapeHtml(clsName)}) • ${escapeHtml(scopeLbl)}</div>
          <div class="can-title">🏃‍♂️ Course aux Nombres — Sujet ${tag} (30 questions • 9 min • Sans calculatrice)</div>
        </div>
        <div class="can-id">Nom : ............................. &nbsp; <strong>Score : ...... / 30</strong></div>
      </div>
      <div class="can-cols">
        <table class="can-tbl">${list.slice(0, 15).map((it, i) => `<tr><td class="n">${i + 1}</td><td class="q">${it.q}</td><td class="a"></td></tr>`).join('')}</table>
        <table class="can-tbl">${list.slice(15, 30).map((it, i) => `<tr><td class="n">${i + 16}</td><td class="q">${it.q}</td><td class="a"></td></tr>`).join('')}</table>
      </div>
    </div>`;
  const css = `
    @page { size: A4 portrait; margin: 7mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; font-size: 8.4pt; }
    .can-page { page-break-after: always; }
    .can-head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 7px; gap: 10px; flex-wrap: wrap; }
    .can-meta { font-size: 7.5pt; color: #475569; font-weight: 700; }
    .can-title { font-size: 11pt; font-weight: 900; color: #1e3a8a; }
    .can-id { font-size: 8.6pt; font-weight: 700; }
    .can-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
    .can-tbl { width: 100%; border-collapse: collapse; }
    .can-tbl td { border: 1px solid #94a3b8; padding: 4px 5px; vertical-align: middle; height: 15.2mm; }
    .can-tbl td.n { width: 18px; text-align: center; font-weight: 900; background: #f1f5f9; }
    .can-tbl td.q { font-size: 8.2pt; line-height: 1.25; }
    .can-tbl td.a { width: 52px; background: #fff; }
    .can-corr { border: 2px solid #065f46; border-radius: 10px; padding: 10px 12px; }
    .can-corr-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 8px; }
    .can-corr ol { margin: 0; padding-left: 18px; columns: 2; font-size: 8pt; line-height: 1.45; }
  `;
  const body = `
    ${mkPage('A', canState.subjectA)}
    ${mkPage('B', canState.subjectB)}
    <div class="can-corr">
      <h2 style="margin:0; font-size:12pt; color:#065f46;">✅ CORRIGÉS ENSEIGNANT — Course aux Nombres 4<sup>e</sup> (${escapeHtml(scopeLbl)})</h2>
      <div class="can-corr-cols">
        <div><strong>📘 Sujet A :</strong><ol>${canState.subjectA.map(it => `<li>${it.a}</li>`).join('')}</ol></div>
        <div><strong>📗 Sujet B :</strong><ol>${canState.subjectB.map(it => `<li>${it.a}</li>`).join('')}</ol></div>
      </div>
    </div>`;
  const win = window.open('', '_blank', 'width=960,height=780');
  if (!win) { document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`; window.print(); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Course aux Nombres 4e — Sujets A & B</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

/* ==========================================================================
 * 10. 🧩 GÉNÉRATEUR DE « NOMBRES CROISÉS » (GRILLE VÉRIFIÉE + PDF + CORRIGÉ)
 * ========================================================================== */
const crossNumState = { theme: 'mix', grid: [], hClues: [], vClues: [] };

function makeClueForPositiveInt(val, theme) {
  const n = Number(val);
  const modes = theme === 'tables' ? ['mul', 'add']
    : (theme === 'carres' ? ['sq', 'mul']
    : (theme === 'equations' ? ['eq', 'add']
    : (theme === 'relatifs' ? ['rel', 'eq']
    : (theme === 'pourcentages' ? ['pct', 'mul'] : ['mul', 'rel', 'eq', 'pct', 'sq']))));
  const m = pick(modes);
  if (m === 'sq') {
    const r = Math.round(Math.sqrt(n));
    if (r * r === n) return `${r}²`;
  }
  if (m === 'mul') {
    for (let d = 9; d >= 2; d--) {
      if (n % d === 0 && n / d >= 2 && n / d <= 99) return `${d} × ${n / d}`;
    }
  }
  if (m === 'rel') {
    const k = randInt(5, 25);
    return pick([`${n - k} − (−${k})`, `−${k} + ${n + k}`, `(−${k}) × (−1) + ${n - k}`]);
  }
  if (m === 'eq') {
    const a = pick([2, 3, 4]), b = randInt(2, 12);
    return `Solution de ${a}x + ${b} = ${a * n + b}`;
  }
  if (m === 'pct' && n >= 10) {
    return pick([`10 % de ${n * 10}`, `25 % de ${n * 4}`, `50 % de ${n * 2}`]);
  }
  const b = randInt(11, Math.max(12, Math.floor(n / 2)));
  return `${n - b} + ${b}`;
}

function generateCrossNumberGrid(theme) {
  const d = () => randInt(1, 9);
  const g = [
    [d(), d(), d(), null, d()],
    [d(), null, d(), d(), d()],
    [d(), d(), d(), null, d()],
    [null, d(), null, d(), d()],
    [d(), d(), d(), d(), null]
  ];
  const hClues = [], vClues = [];
  const R = 5, C = 5;
  for (let r = 0; r < R; r++) {
    let c = 0;
    while (c < C) {
      if (g[r][c] !== null && (c === 0 || g[r][c - 1] === null)) {
        let numStr = '', k = c;
        while (k < C && g[r][k] !== null) { numStr += String(g[r][k]); k++; }
        if (numStr.length >= 2) hClues.push({ row: r + 1, col: c + 1, val: Number(numStr), clue: makeClueForPositiveInt(Number(numStr), theme) });
        c = k;
      } else c++;
    }
  }
  for (let c = 0; c < C; c++) {
    let r = 0;
    while (r < R) {
      if (g[r][c] !== null && (r === 0 || g[r - 1][c] === null)) {
        let numStr = '', k = r;
        while (k < R && g[k][c] !== null) { numStr += String(g[k][c]); k++; }
        if (numStr.length >= 2) vClues.push({ row: r + 1, col: c + 1, val: Number(numStr), clue: makeClueForPositiveInt(Number(numStr), theme) });
        r = k;
      } else r++;
    }
  }
  return { grid: g, hClues, vClues };
}

function openCrossNumbersModal() {
  const m = document.getElementById('crossNumbersModal');
  if (!m) return;
  regenerateCrossNumbers();
  m.classList.add('open');
}

function closeCrossNumbersModal() {
  const m = document.getElementById('crossNumbersModal');
  if (m) m.classList.remove('open');
}

function regenerateCrossNumbers() {
  const sel = document.getElementById('crossNumThemeSel');
  if (sel) crossNumState.theme = sel.value;
  const built = generateCrossNumberGrid(crossNumState.theme);
  crossNumState.grid = built.grid;
  crossNumState.hClues = built.hClues;
  crossNumState.vClues = built.vClues;
  renderCrossNumbersPreview();
}

function renderCrossNumbersPreview() {
  const box = document.getElementById('crossNumbersPreview');
  if (!box) return;
  const cols = ['A', 'B', 'C', 'D', 'E'];
  const gridHtml = `
    <table class="cn-grid">
      <thead><tr><th></th>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
      <tbody>
        ${crossNumState.grid.map((row, r) => `<tr><th>${r + 1}</th>${row.map(v => v === null ? '<td class="blk"></td>' : `<td>${v}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>`;
  box.innerHTML = `
    <div style="display:grid; grid-template-columns:220px 1fr; gap:14px; align-items:start;">
      <div>${gridHtml}<div style="font-size:0.74rem; color:#64748b; text-align:center; margin-top:4px;">Aperçu corrigé (grille vierge sur la fiche élève)</div></div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:0.83rem;">
        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:10px;">
          <strong style="color:#1e3a8a;">➡️ Horizontalement :</strong>
          <ul style="margin:6px 0 0 16px; padding:0; line-height:1.55;">
            ${crossNumState.hClues.map(x => `<li><strong>Ligne ${x.row} (${cols[x.col - 1]}) :</strong> ${x.clue} <em style="color:#15803d;">(${x.val})</em></li>`).join('')}
          </ul>
        </div>
        <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:10px; padding:10px;">
          <strong style="color:#166534;">⬇️ Verticalement :</strong>
          <ul style="margin:6px 0 0 16px; padding:0; line-height:1.55;">
            ${crossNumState.vClues.map(x => `<li><strong>Col. ${cols[x.col - 1]} (L${x.row}) :</strong> ${x.clue} <em style="color:#15803d;">(${x.val})</em></li>`).join('')}
          </ul>
        </div>
      </div>
    </div>`;
}

function printCrossNumbersPdf() {
  if (!crossNumState.grid.length) regenerateCrossNumbers();
  const cols = ['A', 'B', 'C', 'D', 'E'];
  const mkGrid = (showVal) => `
    <table class="cn-p-grid">
      <thead><tr><th></th>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
      <tbody>
        ${crossNumState.grid.map((row, r) => `<tr><th>${r + 1}</th>${row.map(v => v === null ? '<td class="blk"></td>' : `<td>${showVal ? v : ''}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>`;
  const oneHalf = `
    <div class="cn-half">
      <div class="cn-head"><strong>🧩 Nombres Croisés — Maths 4<sup>e</sup></strong><span>Nom : .............................</span></div>
      <div class="cn-body">
        ${mkGrid(false)}
        <div class="cn-clues">
          <div><strong>➡️ Horizontalement :</strong><ul>${crossNumState.hClues.map(x => `<li><b>L${x.row} (${cols[x.col - 1]}) :</b> ${x.clue}</li>`).join('')}</ul></div>
          <div><strong>⬇️ Verticalement :</strong><ul>${crossNumState.vClues.map(x => `<li><b>Col ${cols[x.col - 1]} (L${x.row}) :</b> ${x.clue}</li>`).join('')}</ul></div>
        </div>
      </div>
    </div>`;
  const css = `
    @page { size: A4 portrait; margin: 8mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; font-size: 8.6pt; }
    .cn-sheet { display: flex; flex-direction: column; justify-content: space-between; min-height: 274mm; page-break-after: always; }
    .cn-half { border: 1.8px solid #1e3a8a; border-radius: 10px; padding: 10px 12px; }
    .cn-cut { border-top: 1.4px dashed #64748b; text-align: center; font-size: 7.5pt; color: #64748b; margin: 4mm 0; line-height: 0.1; }
    .cn-cut span { background: #fff; padding: 0 8px; }
    .cn-head { display: flex; justify-content: space-between; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 5px; margin-bottom: 8px; font-size: 10pt; color: #1e3a8a; }
    .cn-body { display: grid; grid-template-columns: 185px 1fr; gap: 12px; align-items: start; }
    .cn-p-grid { border-collapse: collapse; }
    .cn-p-grid th { width: 22px; height: 22px; font-size: 8pt; color: #475569; text-align: center; }
    .cn-p-grid td { width: 30px; height: 30px; border: 1.6px solid #0f172a; text-align: center; font-weight: 900; font-size: 12pt; }
    .cn-p-grid td.blk { background: #1e293b; }
    .cn-clues { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 8.3pt; }
    .cn-clues ul { margin: 4px 0 0 14px; padding: 0; line-height: 1.5; }
    .cn-corr { border: 2px solid #065f46; border-radius: 10px; padding: 12px 16px; display: flex; gap: 16px; align-items: center; }
  `;
  const body = `
    <div class="cn-sheet">${oneHalf}<div class="cn-cut"><span>✂ Découper (2 grilles par feuille A4) ✂</span></div>${oneHalf}</div>
    <div class="cn-corr">
      <div>${mkGrid(true)}</div>
      <div><h2 style="margin:0 0 6px 0; color:#065f46; font-size:12pt;">✅ Corrigé Enseignant — Nombres Croisés</h2>
      <p style="margin:0; font-size:8.6pt;"><strong>H :</strong> ${crossNumState.hClues.map(x => `L${x.row}=${x.val}`).join(' • ')}<br><strong>V :</strong> ${crossNumState.vClues.map(x => `${cols[x.col - 1]}=${x.val}`).join(' • ')}</p></div>
    </div>`;
  const win = window.open('', '_blank', 'width=920,height=780');
  if (!win) { document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`; window.print(); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Nombres Croisés 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 11. 🏆 MODE « TOURNOI D'ÎLOTS » (ARBRE DE COMPÉTITION TBI — v129)
 * ========================================================================== */
const tourneyState = {
  size: 4,            // 4 (Demis -> Finale) | 8 (Quarts -> Demis -> Finale)
  gameType: 'morpion',// 'morpion' | 'connect4' | 'duel'
  matches: [],        // [{ id, round, label, a, b, winner }] (a, b = 0-based ilot idx or null)
  awarded: false
};

function initTournament(size = 4, randomize = false) {
  const n = Number(size) === 8 ? 8 : 4;
  tourneyState.size = n;
  tourneyState.awarded = false;
  let seeds = Array.from({ length: n }, (_, i) => i);
  if (randomize) seeds = shuffle(seeds);

  if (n === 4) {
    tourneyState.matches = [
      { id: 'sf1', round: 'sf', label: 'Demi-finale 1', a: seeds[0], b: seeds[1], winner: null },
      { id: 'sf2', round: 'sf', label: 'Demi-finale 2', a: seeds[2], b: seeds[3], winner: null },
      { id: 'fin', round: 'fin', label: '🏆 FINALE', a: null, b: null, winner: null }
    ];
  } else {
    tourneyState.matches = [
      { id: 'qf1', round: 'qf', label: 'Quart 1', a: seeds[0], b: seeds[1], winner: null },
      { id: 'qf2', round: 'qf', label: 'Quart 2', a: seeds[2], b: seeds[3], winner: null },
      { id: 'qf3', round: 'qf', label: 'Quart 3', a: seeds[4], b: seeds[5], winner: null },
      { id: 'qf4', round: 'qf', label: 'Quart 4', a: seeds[6], b: seeds[7], winner: null },
      { id: 'sf1', round: 'sf', label: 'Demi-finale 1', a: null, b: null, winner: null },
      { id: 'sf2', round: 'sf', label: 'Demi-finale 2', a: null, b: null, winner: null },
      { id: 'fin', round: 'fin', label: '🏆 FINALE', a: null, b: null, winner: null }
    ];
  }
  if (gamesActiveTab === 'tournament') renderTournamentUI();
}

function setTournamentWinner(matchId, winnerIlot) {
  const m = tourneyState.matches.find(x => x.id === matchId);
  if (!m || winnerIlot === null || winnerIlot === undefined) return;
  m.winner = winnerIlot;
  const byId = (id) => tourneyState.matches.find(x => x.id === id);

  if (matchId === 'qf1') { const s = byId('sf1'); if (s) { s.a = winnerIlot; s.winner = null; } }
  if (matchId === 'qf2') { const s = byId('sf1'); if (s) { s.b = winnerIlot; s.winner = null; } }
  if (matchId === 'qf3') { const s = byId('sf2'); if (s) { s.a = winnerIlot; s.winner = null; } }
  if (matchId === 'qf4') { const s = byId('sf2'); if (s) { s.b = winnerIlot; s.winner = null; } }
  if (matchId === 'sf1') { const f = byId('fin'); if (f) { f.a = winnerIlot; f.winner = null; } }
  if (matchId === 'sf2') { const f = byId('fin'); if (f) { f.b = winnerIlot; f.winner = null; } }

  if (matchId === 'fin') {
    if (typeof playPickerWinner === 'function') playPickerWinner();
  } else {
    if (typeof playPickerTone === 'function') playPickerTone(760, 0.1, 0.45);
  }
  renderTournamentUI();
}

function launchTournamentMatch(matchId) {
  const m = tourneyState.matches.find(x => x.id === matchId);
  if (!m || m.a === null || m.b === null) return;
  if (tourneyState.gameType === 'morpion') {
    tttState.p1Ilot = m.a;
    tttState.p2Ilot = m.b;
    tttState.teamCount = 2;
    resetMorpionGame();
    switchGamesTab('morpion');
  } else if (tourneyState.gameType === 'connect4') {
    c4State.p1Ilot = m.a;
    c4State.p2Ilot = m.b;
    resetConnect4Game();
    switchGamesTab('connect4');
  } else {
    closeGamesModal();
    if (typeof openDuelModal === 'function') {
      openDuelModal('session');
      duelState.p1Ilot = m.a;
      duelState.p2Ilot = m.b;
      duelState.p1Name = `Îlot ${m.a + 1}`;
      duelState.p2Name = `Îlot ${m.b + 1}`;
      renderDuelUI();
    }
  }
}

function awardTournamentPodium() {
  const fin = tourneyState.matches.find(m => m.id === 'fin');
  if (!fin || fin.winner === null || tourneyState.awarded) return;
  const champion = fin.winner;
  const runnerUp = fin.a === champion ? fin.b : fin.a;
  const sf1 = tourneyState.matches.find(m => m.id === 'sf1');
  const sf2 = tourneyState.matches.find(m => m.id === 'sf2');
  const thirdCandidates = [];
  if (sf1 && sf1.winner !== null) thirdCandidates.push(sf1.a === sf1.winner ? sf1.b : sf1.a);
  if (sf2 && sf2.winner !== null) thirdCandidates.push(sf2.a === sf2.winner ? sf2.b : sf2.a);

  const scores = ensureClassScores();
  while (scores.length < tourneyState.size) scores.push(0);
  addScoreToTeam(champion, 4);
  if (runnerUp !== null) addScoreToTeam(runnerUp, 2);
  thirdCandidates.forEach(idx => { if (idx !== null) addScoreToTeam(idx, 1); });
  tourneyState.awarded = true;
  toggleScoreboard(true);
  renderTournamentUI();
}

function renderTournamentUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!tourneyState.matches.length) initTournament(tourneyState.size);

  const fin = tourneyState.matches.find(m => m.id === 'fin');
  const champion = fin && fin.winner !== null ? fin.winner : null;
  const runnerUp = champion !== null ? (fin.a === champion ? fin.b : fin.a) : null;

  const renderMatchCard = (m) => {
    const ready = m.a !== null && m.b !== null;
    const lblA = m.a !== null ? `Îlot ${m.a + 1}` : 'En attente…';
    const lblB = m.b !== null ? `Îlot ${m.b + 1}` : 'En attente…';
    return `
      <div class="tourney-match ${m.round === 'fin' ? 'is-final' : ''} ${m.winner !== null ? 'is-done' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
          <span style="font-size:0.74rem; font-weight:900; text-transform:uppercase; color:${m.round === 'fin' ? '#b45309' : '#4f46e5'};">${m.label}</span>
          ${ready ? `<button type="button" class="btn btn-primary" style="padding:2px 8px; font-size:0.72rem;" onclick="launchTournamentMatch('${m.id}')" title="Lancer ce match dans le jeu choisi">▶ Jouer</button>` : ''}
        </div>
        <button type="button" class="tourney-team-btn ${m.winner === m.a && m.a !== null ? 'is-win' : ''}" ${!ready ? 'disabled' : ''} onclick="setTournamentWinner('${m.id}', ${m.a})">
          <span>🔵 ${lblA}</span><span>${m.winner === m.a && m.a !== null ? '👑' : (ready ? '✓ Vainqueur' : '')}</span>
        </button>
        <button type="button" class="tourney-team-btn ${m.winner === m.b && m.b !== null ? 'is-win' : ''}" ${!ready ? 'disabled' : ''} onclick="setTournamentWinner('${m.id}', ${m.b})">
          <span>🟣 ${lblB}</span><span>${m.winner === m.b && m.b !== null ? '👑' : (ready ? '✓ Vainqueur' : '')}</span>
        </button>
      </div>`;
  };

  const qfs = tourneyState.matches.filter(m => m.round === 'qf');
  const sfs = tourneyState.matches.filter(m => m.round === 'sf');

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <strong style="font-size:0.86rem;">Format :</strong>
          <select class="hub-select" onchange="initTournament(Number(this.value), false)">
            <option value="4" ${tourneyState.size === 4 ? 'selected' : ''}>4 Îlots (Demis → Finale)</option>
            <option value="8" ${tourneyState.size === 8 ? 'selected' : ''}>8 Îlots (Quarts → Demis → Finale)</option>
          </select>
          <strong style="font-size:0.86rem;">Jeu des matchs :</strong>
          <select class="hub-select" onchange="tourneyState.gameType=this.value">
            <option value="morpion" ${tourneyState.gameType === 'morpion' ? 'selected' : ''}>⭕ Morpion Maths</option>
            <option value="connect4" ${tourneyState.gameType === 'connect4' ? 'selected' : ''}>🔴 Puissance 4</option>
            <option value="duel" ${tourneyState.gameType === 'duel' ? 'selected' : ''}>⚔️ Duel TBI (2J)</option>
          </select>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" onclick="initTournament(tourneyState.size, true)">🎲 Tirage aléatoire</button>
          <button type="button" class="btn btn-secondary" onclick="initTournament(tourneyState.size, false)">↺ Réinitialiser</button>
        </div>
      </div>

      ${champion !== null ? `
        <div style="background:linear-gradient(135deg,#fef3c7,#dcfce7); border:2px solid #16a34a; border-radius:14px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="font-size:1.12rem; font-weight:900; color:#14532d;">
            🏆 CHAMPION DU TOURNOI : <strong>ÎLOT ${champion + 1}</strong> !
            ${runnerUp !== null ? `<span style="font-size:0.88rem; color:#334155; margin-left:8px;">🥈 Finaliste : Îlot ${runnerUp + 1}</span>` : ''}
          </div>
          <button type="button" class="btn ${tourneyState.awarded ? 'btn-success' : 'btn-flash'}" ${tourneyState.awarded ? 'disabled' : ''} onclick="awardTournamentPodium()">
            ${tourneyState.awarded ? '✓ Podium crédité !' : '🏆 Créditer le podium (+4 / +2 / +1)'}
          </button>
        </div>` : `
        <div style="font-size:0.84rem; font-weight:700; color:#475569; text-align:center;">
          💡 Clique sur <strong>▶ Jouer</strong> sur un match pour ouvrir directement le jeu avec les 2 îlots pré-réglés, puis clique sur le nom du <strong>vainqueur</strong> pour le faire avancer dans l'arbre !
        </div>`}

      <div class="tourney-bracket cols-${tourneyState.size === 8 ? '3' : '2'}">
        ${qfs.length ? `<div class="tourney-col"><div class="tourney-col-title">Quarts de finale</div>${qfs.map(renderMatchCard).join('')}</div>` : ''}
        <div class="tourney-col"><div class="tourney-col-title">Demi-finales</div>${sfs.map(renderMatchCard).join('')}</div>
        <div class="tourney-col"><div class="tourney-col-title">🏆 Finale</div>${fin ? renderMatchCard(fin) : ''}</div>
      </div>
    </div>`;
}

/* ==========================================================================
 * 12. 📦 GÉNÉRATEUR DE « PACK RÉVISION CONTRÔLE » (1 LIEN / QR -> PORTAIL — v129)
 * ========================================================================== */
let revPackSelected = new Set();
let lastRevPackState = { relUrl: '', fullUrl: '', qrSvg: '', pronoteText: '' };

function openRevisionPackModal() {
  const modal = document.getElementById('revisionPackModal');
  if (!modal) return;
  if (revPackSelected.size === 0) {
    if (typeof activeChapterId !== 'undefined' && activeChapterId) revPackSelected.add(activeChapterId);
    else if (CHAPTERS.length) revPackSelected.add(CHAPTERS[0].id);
  }
  renderRevisionPackChapterChips();
  updateRevisionPackPreview();
  modal.classList.add('open');
}

function closeRevisionPackModal() {
  const m = document.getElementById('revisionPackModal');
  if (m) m.classList.remove('open');
}

function toggleRevisionPackChapter(chId) {
  if (revPackSelected.has(chId)) {
    if (revPackSelected.size > 1) revPackSelected.delete(chId);
  } else {
    if (revPackSelected.size >= 3) {
      const first = revPackSelected.values().next().value;
      revPackSelected.delete(first);
    }
    revPackSelected.add(chId);
  }
  renderRevisionPackChapterChips();
  updateRevisionPackPreview();
}

function renderRevisionPackChapterChips() {
  const grid = document.getElementById('revPackChaptersGrid');
  if (!grid) return;
  grid.innerHTML = CHAPTERS.map(ch => {
    const sel = revPackSelected.has(ch.id);
    return `<label class="eval-ch-chip ${sel ? 'selected' : ''}" style="cursor:pointer;" onclick="event.preventDefault(); toggleRevisionPackChapter('${ch.id}')">
      <span>${sel ? '✅' : '⬜'} <strong>${ch.tag}</strong> — ${escapeHtml(ch.title)}</span>
    </label>`;
  }).join('');
}

function updateRevisionPackPreview() {
  const titleIn = document.getElementById('revPackTitleInput');
  const dateIn = document.getElementById('revPackDateInput');
  const dsTitle = (titleIn ? titleIn.value : '').trim() || 'Contrôle de Mathématiques';
  const dsDate = (dateIn ? dateIn.value : '').trim();
  const ids = Array.from(revPackSelected);
  const chObjs = ids.map(id => CHAPTERS.find(c => c.id === id)).filter(Boolean);

  const qs = new URLSearchParams();
  qs.set('pack', ids.join(','));
  if (dsTitle) qs.set('ds', dsTitle.slice(0, 42));
  if (dsDate) qs.set('date', dsDate);

  const relUrl = `eleves.html?${qs.toString()}`;
  let fullUrl = relUrl;
  try { fullUrl = new URL(relUrl, window.location.href).href; } catch (e) {}

  const qrSvg = (typeof window.generateQrSvg === 'function') ? window.generateQrSvg(fullUrl, 186) : '';
  const qrWrap = document.getElementById('revPackQrWrap');
  if (qrWrap) qrWrap.innerHTML = qrSvg || '<div style="font-size:0.78rem; color:#991b1b; font-weight:700;">Lien trop long pour QR (raccourcis le titre).</div>';
  const urlBox = document.getElementById('revPackUrlBox');
  if (urlBox) urlBox.textContent = fullUrl;

  const chListTxt = chObjs.map(c => `• ${c.tag} : ${c.title}`).join('\n');
  const pronoteTxt = [
    `📦 PACK RÉVISION — ${dsTitle}${dsDate ? ` (${dsDate})` : ''}`,
    `Chapitres au programme :`,
    chListTxt,
    `🔗 Ouvre ton parcours guidé (Fiches Méthodes + Cadenas + Boss + Exerciseurs) :`,
    fullUrl,
    `🎯 Objectif : valide au moins le Boss (👑) et le Cadenas (🔐) de chaque chapitre avant le contrôle !`
  ].join('\n');

  const ta = document.getElementById('revPackPronoteText');
  if (ta) ta.value = pronoteTxt;
  lastRevPackState = { relUrl, fullUrl, qrSvg, pronoteText: pronoteTxt };
}

function copyRevPackPronote() {
  if (!lastRevPackState.pronoteText) return;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastRevPackState.pronoteText).catch(() => {});
  const b = document.getElementById('btnCopyRevPack');
  if (b) { b.textContent = '✓ Texte Pronote copié !'; b.className = 'btn btn-success'; setTimeout(() => { b.textContent = '📋 Copier texte Pronote'; b.className = 'btn btn-primary'; }, 2000); }
}

function copyRevPackLink() {
  if (!lastRevPackState.fullUrl) return;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastRevPackState.fullUrl).catch(() => {});
  const b = document.getElementById('btnCopyRevPackLink');
  if (b) { b.textContent = '✓ Lien copié !'; setTimeout(() => { b.textContent = '🔗 Copier lien'; }, 1800); }
}

function testRevPackStudent() {
  if (lastRevPackState.relUrl) window.open(lastRevPackState.relUrl, '_blank', 'noopener');
}
