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
  const base = k === 'R' ? '🔴 Rouge' : '🟡 Jaune';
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

function selectC4Column(col) {
  if (c4State.winner || c4State.currentQ) return;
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
  resolveC4Turn(optIdx === c4State.currentQ.correctIdx);
}

function resolveC4Turn(isRight) {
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
    c4State.lastFeedback = null;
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
        : `<div class="${optsClass}">${q.options.map((opt, idx) => `<button type="button" class="duel-opt" onclick="answerC4(${idx})">${opt}</button>`).join('')}</div>`}`;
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
            <option value="oral" ${c4State.answerMode === 'oral' ? 'selected' : ''}>📝 Ardoise</option>
          </select>
          <span class="ttt-player-chip" style="background:#fef2f2; color:#b91c1c; border:1px solid #fca5a5;">
            🔴 <select class="hub-select" style="padding:2px 5px; font-size:0.76rem;" onchange="c4State.p1Ilot=Number(this.value)">${ilotOpts(c4State.p1Ilot)}</select>
          </span>
          <span class="ttt-player-chip" style="background:#fefce8; color:#a16207; border:1px solid #fde047;">
            🟡 <select class="hub-select" style="padding:2px 5px; font-size:0.76rem;" onchange="c4State.p2Ilot=Number(this.value)">${ilotOpts(c4State.p2Ilot)}</select>
          </span>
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

  if (chId === 'nombres-relatifs') {
    const d1 = r(2, 9), d2 = r(1, 8), d3 = r(2, 9), d4 = r(1, 9);
    return [
      mk(d1, `Calcule : <strong>−4 + ${d1 + 4}</strong>`, 'Signes contraires : on soustrait les distances à zéro.'),
      mk(d2, `Calcule : <strong>${d2 - 5} − (−5)</strong>`, 'Soustraire (−5) revient à ajouter +5.'),
      mk(d3, `Calcule : <strong>−${d3 * 3} ÷ (−3)</strong>`, 'Mêmes signes → résultat positif.'),
      mk(d4, `Calcule : <strong>(−${d4})² − ${d4 * d4 - d4}</strong>`, 'Attention : (−a)² est positif !')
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
  if (chId === 'fractions') {
    const d1 = r(2, 7), d2 = r(3, 8), d3 = r(2, 6), d4 = r(2, 9);
    return [
      mk(d1, `Numérateur de <strong>${frac('1', '9')} + ${frac(String(d1 - 1), '9')}</strong>`, 'Même dénominateur : on additionne les numérateurs.'),
      mk(d2, `Calcule les <strong>${frac('1', '3')}</strong> de <strong>${d2 * 3}</strong>`, 'Divise par 3 !'),
      mk(d3, `Forme simplifiée de <strong>${frac(String(d3 * 4), '4')}</strong>`, 'Simplifie par 4.'),
      mk(d4, `Calcule <strong>${frac(String(d4), '5')} × 5</strong>`, 'Les deux 5 se simplifient !')
    ];
  }
  if (chId === 'calcul-litteral-equations') {
    const d1 = r(2, 8), d2 = r(2, 9), d3 = r(1, 8), d4 = r(2, 7);
    return [
      mk(d1, `Réduis <strong>${d1 - 1}x + x</strong> : coefficient devant x ?`, 'x tout seul vaut 1x.'),
      mk(d2, `Résous : <strong>3x = ${3 * d2}</strong>`, 'Divise par 3.'),
      mk(d3, `Résous : <strong>2x + 4 = ${2 * d3 + 4}</strong>`, 'Enlève 4 puis divise par 2.'),
      mk(d4, `Valeur de <strong>2x − 1</strong> pour <strong>x = ${(d4 + 1) / 2 === Math.floor((d4 + 1) / 2) ? (d4 + 1) / 2 : 4}</strong>`, 'Remplace x par sa valeur.').digit === d4
        ? mk(d4, `Valeur de <strong>2x − 1</strong> pour <strong>x = ${(d4 + 1) / 2}</strong>`, 'Remplace x puis calcule.')
        : mk(7, `Valeur de <strong>2x − 1</strong> pour <strong>x = 4</strong>`, '2 × 4 − 1 = 7.')
    ];
  }
  if (chId === 'puissances') {
    const d1 = r(3, 8), d2 = r(2, 7), d3 = r(2, 6), d4 = r(1, 9);
    return [
      mk(d1, `Exposant de 10 dans <strong>10<sup>2</sup> × 10<sup>${d1 - 2}</sup></strong>`, 'On additionne les exposants.'),
      mk(d2, `Exposant de 10 dans <strong>10<sup>${d2 + 3}</sup> ÷ 10<sup>3</sup></strong>`, 'On soustrait les exposants.'),
      mk(d3, `Exposant de 10 dans <strong>(10<sup>2</sup>)<sup>${Math.floor(d3 / 2) || 2}</sup></strong>`, 'On multiplie les exposants.').digit === (2 * (Math.floor(d3 / 2) || 2))
        ? mk(2 * (Math.floor(d3 / 2) || 2), `Exposant de 10 dans <strong>(10<sup>2</sup>)<sup>${Math.floor(d3 / 2) || 2}</sup></strong>`, 'On multiplie les exposants.')
        : mk(6, `Exposant de 10 dans <strong>(10<sup>2</sup>)<sup>3</sup></strong>`, '2 × 3 = 6.'),
      mk(d4, `Chiffre avant la virgule en notation scientifique de <strong>${d4} 500</strong>`, 'Un seul chiffre non nul avant la virgule.')
    ];
  }
  if (chId === 'produit-en-croix' || chId === 'grandeurs-composees') {
    const d1 = r(2, 8), d2 = r(2, 9), d3 = r(2, 7), d4 = r(2, 6);
    return [
      mk(d1, `<strong>10 %</strong> de <strong>${d1 * 10}</strong> = ?`, 'Divise par 10.'),
      mk(d2, `<strong>25 %</strong> de <strong>${d2 * 4}</strong> = ?`, 'Divise par 4.'),
      mk(d3, `À <strong>60 km/h</strong>, combien d'heures pour parcourir <strong>${d3 * 60} km</strong> ?`, 't = d ÷ v.'),
      mk(d4, `<strong>3 stylos</strong> coûtent <strong>${d4 * 3} €</strong>. Prix d'<strong>1 stylo</strong> ?`, 'Divise par 3.')
    ];
  }
  if (chId === 'thales' || chId === 'cosinus') {
    const d1 = r(3, 8), d2 = r(4, 9), d3 = r(3, 8);
    return [
      mk(d1, `(MN) // (BC) : AM = 2, AB = 6, BC = ${d1 * 3} → <strong>MN = ?</strong>`, 'Rapport 1/3 : divise BC par 3.'),
      mk(d2, `Dans un triangle rectangle, Hyp = <strong>${d2 * 2} cm</strong> et cos(60°) = 0,5 → <strong>Adjacent = ?</strong>`, 'Multiplie par 0,5 (moitié).'),
      mk(d3, `Triangle rectangle en A, angle B̂ = <strong>${90 - d3 * 10}°</strong> → chiffre des dizaines de <strong>Ĉ</strong> ?`, 'Ĉ = 90° − B̂.'),
      mk(6, `Angle (en dizaines de degrés) dont le cosinus vaut <strong>0,5</strong>`, 'cos(60°) = 0,5 → chiffre 6.')
    ];
  }
  if (chId === 'statistiques' || chId === 'probabilites') {
    const d1 = r(3, 8), d2 = r(4, 9), d3 = r(2, 8), d4 = r(1, 5);
    return [
      mk(d1, `Moyenne de la série : <strong>${d1 - 2} ; ${d1} ; ${d1 + 2}</strong>`, 'Somme ÷ 3.'),
      mk(d2, `Étendue de la série : <strong>3 ; 7 ; ${d2 + 3}</strong>`, 'Max − Min.'),
      mk(d3, `Médiane de : <strong>${d3 + 4} ; 1 ; ${d3}</strong>`, 'Range d’abord dans l’ordre croissant !'),
      mk(d4, `Urne de 10 billes dont <strong>${10 - d4}</strong> bleues. Combien de billes rouges ?`, '10 − bleues.')
    ];
  }
  if (chId === 'espace-volumes') {
    const d1 = r(2, 8), d2 = r(3, 9), d3 = r(2, 7);
    return [
      mk(d1, `Volume d'une pyramide : Aire = <strong>${d1} cm²</strong>, h = <strong>3 cm</strong>`, '(Aire × 3) ÷ 3 = Aire !'),
      mk(d2, `Combien de <strong>litres</strong> dans <strong>${d2} dm³</strong> ?`, '1 dm³ = 1 L.'),
      mk(8, `Solide agrandi par <strong>k = 2</strong> : son volume est multiplié par ?`, 'k³ = 2³ = 8.'),
      mk(d3, `Nombre de faces d'une pyramide à base à <strong>${d3 - 1} côtés</strong>`, '1 base + faces latérales.')
    ];
  }
  // Fallback universel propre pour Ch. 12, 14, 15, 16, 17, 18, 19
  const d1 = r(2, 8), d2 = r(2, 9), d3 = r(3, 8), d4 = r(2, 7);
  if (chId === 'arithmetique') {
    return [
      mk(2, `Quel est le seul <strong>nombre premier pair</strong> ?`, 'Il n’y en a qu’un seul !'),
      mk(d2 % 5 || 3, `Reste de la division euclidienne de <strong>${5 * 7 + (d2 % 5 || 3)}</strong> par <strong>5</strong>`, '5 × 7 = 35.'),
      mk(6, `Plus grand diviseur commun (PGCD) de <strong>12</strong> et <strong>18</strong>`, 'Diviseurs communs : 1, 2, 3, 6.'),
      mk(4, `Combien de diviseurs possède le nombre <strong>10</strong> ?`, '1, 2, 5 et 10.')
    ];
  }
  if (chId === 'milieux-cercle-circonscrit') {
    return [
      mk(d1, `I et J milieux de [AB] et [AC], <strong>BC = ${d1 * 2} cm</strong> → <strong>IJ = ?</strong>`, 'Moitié de BC.'),
      mk(d2, `Triangle rectangle d'hypoténuse <strong>${d2 * 2} cm</strong> → Rayon du cercle circonscrit ?`, 'Hypoténuse ÷ 2.'),
      mk(9, `Chiffre des dizaines de l'angle droit d'un triangle inscrit dans un demi-cercle`, '90° → chiffre 9.'),
      mk(d4, `Périmètre de ABC = <strong>${d4 * 2} cm</strong> → Périmètre du triangle des milieux IJK ?`, 'Divise par 2.')
    ];
  }
  if (chId === 'notion-fonction') {
    return [
      mk(d1, `Soit f(x) = x + 3. Image de <strong>${d1 - 3 >= 0 ? d1 - 3 : 2}</strong> ?`, 'Remplace x.').digit === ((d1 - 3 >= 0 ? d1 - 3 : 2) + 3)
        ? mk(d1, `Soit f(x) = x + 3. Image de <strong>${d1 - 3}</strong> ?`, 'Ajoute 3.')
        : mk(5, `Soit f(x) = x + 3. Image de <strong>2</strong> ?`, '2 + 3 = 5.'),
      mk(d2, `Soit f(x) = 2x. Antécédent de <strong>${d2 * 2}</strong> ?`, 'Divise par 2.'),
      mk(d3, `Soit f(x) = 3x + ${d3}. Calcule <strong>f(0)</strong>`, '3 × 0 + b = b.'),
      mk(d4, `Soit f(x) = x². Image de <strong>${d4 <= 3 ? d4 : 3}</strong> ?`, 'Mets au carré.').digit === Math.pow(d4 <= 3 ? d4 : 3, 2)
        ? mk(Math.pow(d4 <= 3 ? d4 : 3, 2), `Soit f(x) = x². Image de <strong>${d4 <= 3 ? d4 : 3}</strong> ?`, 'Mets au carré.')
        : mk(9, `Soit f(x) = x². Image de <strong>3</strong> ?`, '3² = 9.')
    ];
  }
  if (chId === 'pensee-informatique-scratch') {
    return [
      mk(d1, `Scratch : <code>x = 2</code> → <code>ajouter ${d1 - 2} à x</code> → Valeur de x ?`, 'Addition simple.'),
      mk(9, `Chiffre des dizaines de l'angle pour tracer un <strong>carré</strong> dans Scratch`, '360 ÷ 4 = 90° → 9.'),
      mk(6, `Chiffre des dizaines de l'angle pour tracer un <strong>hexagone</strong> (6 côtés)`, '360 ÷ 6 = 60° → 6.'),
      mk(d4, `Répéter <strong>${d4}</strong> fois : « ajouter 1 au score » (score part de 0) → Score final ?`, `${d4} tours × 1.`)
    ];
  }
  return [
    mk(d1, `Partage de <strong>${d1 * 3} €</strong> en 3 parts égales → Valeur d'<strong>1 part</strong> ?`, 'Divise par 3.'),
    mk(d2, `Total = <strong>${2 * d2 + 4} €</strong>, écart = 4 € → Petite part ?`, '(Total − 4) ÷ 2.'),
    mk(d3, `Triangle de périmètre <strong>${d3} cm</strong> après rotation : nouveau périmètre ?`, 'La rotation conserve les longueurs !'),
    mk(d4, `Résous : <strong>2x = ${d4 * 2}</strong>`, 'Divise par 2.')
  ];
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
        <button type="button" class="btn btn-primary" onclick="initPadlockTbi(padlockState.chapterId)">🔄 Nouveau cadenas</button>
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
  subjectB: []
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

function renderSeatingModal() {
  const title = document.getElementById('seatingModalTitle');
  const body = document.getElementById('seatingModalBody');
  if (!body) return;
  const cls = getActiveClass();
  const plan = ensureClassSeatingPlan(cls);
  const absSet = new Set(cls.absent || []);
  const presentN = (cls.students || []).filter(s => !absSet.has(s)).length;
  if (title) title.textContent = `🪑 Plan de classe interactif — ${cls.name} (${presentN}/${(cls.students || []).length} présents)`;

  const winnerStu = seatingUIState.highlightedSeat !== null ? plan.seats[seatingUIState.highlightedSeat] : '';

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
        <div class="seat-name">${stu ? escapeHtml(stu) : '<span style="opacity:0.4;">Libre</span>'}</div>
        ${stu ? `
          <div class="seat-meta">
            <span>${isAbs ? '🚫 Absent' : (pts > 0 ? `⭐ ${pts}` : '✓')}</span>
            ${seatingUIState.mode === 'course' && !isAbs ? `<button type="button" class="seat-plus-btn" onclick="addSeatParticipation(event, '${stu.replace(/'/g, "\\'")}', 1)" title="+1 participation">+1</button>` : ''}
          </div>` : ''}
      </div>`;
  };

  let roomHtml = '';
  if (plan.layout === 'ilots') {
    roomHtml = `<div class="seating-ilots-grid">` + Array.from({ length: 6 }, (_, g) => {
      const base = g * 5;
      return `
        <div class="seating-ilot-cluster">
          <div style="font-size:0.78rem; font-weight:900; color:#4338ca; margin-bottom:6px;">👥 Îlot ${g + 1}</div>
          <div class="seating-ilot-seats">${[0, 1, 2, 3, 4].map(k => renderSeatTile(base + k)).join('')}</div>
        </div>`;
    }).join('') + `</div>`;
  } else {
    roomHtml = `<div class="seating-rows-grid">${Array.from({ length: 30 }, (_, i) => renderSeatTile(i)).join('')}</div>`;
  }

  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn ${seatingUIState.mode === 'course' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="seatingUIState.mode='course'; seatingUIState.selectedSeat=null; renderSeatingModal();">🎓 Mode Cours (Absents &amp; +1)</button>
        <button type="button" class="btn ${seatingUIState.mode === 'edit' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="seatingUIState.mode='edit'; renderSeatingModal();">✋ Déplacer / Échanger</button>
        <button type="button" class="btn ${plan.layout === 'rows' ? 'btn-success' : 'btn-secondary'}" style="padding:6px 10px; font-size:0.8rem;" onclick="setSeatingLayout('rows')">📏 Rangées</button>
        <button type="button" class="btn ${plan.layout === 'ilots' ? 'btn-success' : 'btn-secondary'}" style="padding:6px 10px; font-size:0.8rem;" onclick="setSeatingLayout('ilots')">👥 6 Îlots</button>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn btn-flash" style="padding:6px 14px; font-size:0.84rem;" onclick="drawRandomSeat()">🎲 Tirer au sort sur le plan</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="shuffleSeatingPlan()">🔀 Mélanger</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="syncSeatingWithClassStudents(true)" title="Réaligner sur l'ordre alphabétique de la classe">↺ Synchro</button>
      </div>
    </div>

    ${winnerStu ? `
      <div style="background:linear-gradient(135deg,#fef3c7,#dcfce7); border:2px solid #16a34a; border-radius:10px; padding:8px 14px; text-align:center; font-size:1rem; font-weight:900; color:#14532d;">
        🎯 Élève tiré(e) au sort : <strong>${escapeHtml(winnerStu)}</strong> !
      </div>` : `
      <div style="font-size:0.8rem; font-weight:700; color:#475569;">
        ${seatingUIState.mode === 'edit'
          ? '✋ Glisse-dépose une table sur une autre (ou clique sur 2 places au TBI) pour réorganiser la salle.'
          : '🎓 Clique sur un élève pour le marquer Absent/Présent (synchro automatique), ou clique sur « +1 » pour sa participation.'}
      </div>`}

    <div class="seating-board-bar">🖥️ TABLEAU / TBI — BUREAU PROFESSEUR</div>
    ${roomHtml}`;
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
