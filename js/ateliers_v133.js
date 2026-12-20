/* ==========================================================================
 * MODULE ATELIERS AUTONOMIE, CEINTURES & BATAILLE NAVALE — 4e (v133)
 *   1. 🥋 Ceintures de Calcul 4e (Blanche → Noire : Coupons A/B 4/page A4 PDF)
 *   2. 🌀 Labyrinthes Mathématiques PDF (grille 4×4, 6 thèmes, 2/A4 + Corrigé)
 *   3. 🎨 Pixel Art Mathématique PDF (5 motifs 8×8, 6 thèmes + Corrigé couleur)
 *   4. 🚢 Bataille Navale dans le Repère (11e jeu TBI : coordonnées (-3..+3))
 * ========================================================================== */

/* ==========================================================================
 * 1. 🥋 CEINTURES DE CALCUL 4e (COUPONS DE PASSAGE A/B — 4 PAR PAGE A4)
 * ========================================================================== */
const CALC_BELTS = [
  { id: 'blanche', name: 'Ceinture Blanche', emoji: '⬜', color: '#475569', bg: '#f8fafc', border: '#94a3b8', desc: 'Tables, divisions & calcul mental rapide', themes: ['tables'], diff: 1 },
  { id: 'jaune',   name: 'Ceinture Jaune',   emoji: '🟨', color: '#a16207', bg: '#fefce8', border: '#eab308', desc: 'Nombres relatifs : additions & soustractions', themes: ['relatifs_add'], diff: 1 },
  { id: 'orange',  name: 'Ceinture Orange',  emoji: '🟧', color: '#c2410c', bg: '#fff7ed', border: '#f97316', desc: 'Relatifs : ×, ÷, priorités & piège (−a)²', themes: ['relatifs_mul', 'relatifs'], diff: 2 },
  { id: 'verte',   name: 'Ceinture Verte',   emoji: '🟩', color: '#15803d', bg: '#f0fdf4', border: '#22c55e', desc: 'Fractions : +, −, ×, ÷ & simplifications', themes: ['fractions'], diff: 2 },
  { id: 'bleue',   name: 'Ceinture Bleue',   emoji: '🟦', color: '#1d4ed8', bg: '#eff6ff', border: '#3b82f6', desc: 'Puissances de 10, préfixes & carrés/racines', themes: ['puissances', 'carres'], diff: 2 },
  { id: 'marron',  name: 'Ceinture Marron',  emoji: '🟫', color: '#78350f', bg: '#fef3c7', border: '#92400e', desc: 'Calcul littéral (réduire, développer, factoriser) & équations', themes: ['litteral', 'equations'], diff: 2 },
  { id: 'noire',   name: 'Ceinture Noire',   emoji: '⬛', color: '#0f172a', bg: '#e2e8f0', border: '#0f172a', desc: 'Grand Mix Défi 4e (tout le programme)', themes: ['relatifs', 'fractions', 'puissances', 'litteral', 'equations', 'prop', 'pythagore', 'vitesses'], diff: 3 },
  { id: 'dan1',    name: '1er DAN',          emoji: '🥋', color: '#991b1b', bg: '#fef2f2', border: '#dc2626', desc: 'Confirmation Niveau 1 (15 Q • 4 min) : Blanche + Jaune + Orange', themes: ['tables', 'relatifs'], diff: 2, nbQ: 15, durationSec: 240, passScore: 12, isDan: true },
  { id: 'dan2',    name: '2e DAN',           emoji: '🔥', color: '#6d28d9', bg: '#f5f3ff', border: '#7c3aed', desc: 'Confirmation Niveau 2 (15 Q • 4 min) : Orange + Verte + Bleue', themes: ['fractions', 'puissances'], diff: 2, nbQ: 15, durationSec: 240, passScore: 12, isDan: true },
  { id: 'dan3',    name: '3e DAN',           emoji: '🏆', color: '#b45309', bg: '#fffbeb', border: '#f59e0b', desc: 'Confirmation Ultime 4e (20 Q • 5 min) : Marron + Noire + Mix 4e', themes: ['litteral', 'equations'], diff: 3, nbQ: 20, durationSec: 300, passScore: 16, isDan: true }
];

const beltsTbiState = {
  level: '4e',
  beltId: 'jaune',
  subjectA: [],
  subjectB: [],
  showPreview: false
};
let beltsTrackerLevel = '4e';

function getTbiBeltsForLevel(lvlId) {
  if (lvlId && lvlId !== '4e' && window.PH_BELT_LEVELS && window.PH_BELT_LEVELS.getBeltsForLevel) {
    return window.PH_BELT_LEVELS.getBeltsForLevel(lvlId);
  }
  return (window.CALC_BELTS_UNIFIED && window.CALC_BELTS_UNIFIED.length) ? window.CALC_BELTS_UNIFIED : CALC_BELTS;
}

function findAnyTbiBelt(id) {
  if (window.PH_BELT_LEVELS && window.PH_BELT_LEVELS.findBeltById) {
    const f = window.PH_BELT_LEVELS.findBeltById(id);
    if (f) return f;
  }
  return CALC_BELTS.find(b => b.id === id) || CALC_BELTS[0];
}

function selectBeltTbiLevel(lvlId) {
  beltsTbiState.level = lvlId || '4e';
  const list = getTbiBeltsForLevel(beltsTbiState.level);
  if (list.length) beltsTbiState.beltId = list[0].id;
  regenerateBeltsPreview();
}

function buildBelt10Questions(beltObj) {
  const b = beltObj || CALC_BELTS[0];
  if (typeof window.genUnifiedBelt10Questions === 'function') {
    return window.genUnifiedBelt10Questions(b.id);
  }
  return Array.from({ length: 10 }, (_, i) => {
    const th = b.themes[i % b.themes.length];
    const d = b.id === 'noire' ? 3 : (i < 4 ? Math.max(1, b.diff - 1) : b.diff);
    const q = genDuelQuestion(th, d);
    return { q: q.q, a: q.options[q.correctIdx], explain: q.explain || '' };
  });
}

function openBeltsModal() {
  const m = document.getElementById('beltsModal');
  if (!m) return;
  beltsTbiState.showPreview = false;
  regenerateBeltsPreview();
  m.classList.add('open');
}

function closeBeltsModal() {
  const m = document.getElementById('beltsModal');
  if (m) m.classList.remove('open');
}

function selectBeltTbi(id) {
  beltsTbiState.beltId = id;
  regenerateBeltsPreview();
}

function regenerateBeltsPreview() {
  const belt = findAnyTbiBelt(beltsTbiState.beltId);
  beltsTbiState.subjectA = buildBelt10Questions(belt);
  beltsTbiState.subjectB = buildBelt10Questions(belt);
  renderBeltsModalBody();
}

function renderBeltsModalBody() {
  const body = document.getElementById('beltsModalBody');
  if (!body) return;
  const levelsMeta = (window.BELT_LEVELS_META && window.BELT_LEVELS_META.length)
    ? window.BELT_LEVELS_META
    : [{ id: '4e', label: '4e', icon: '📕', accent: '#4f46e5', bg: '#eef2ff', border: '#a5b4fc' }];
  const levelBelts = getTbiBeltsForLevel(beltsTbiState.level);
  const belt = findAnyTbiBelt(beltsTbiState.beltId);
  const uMeta = belt;
  const nbQ = uMeta.nbQ || 10;
  const durSec = uMeta.durationSec || 180;
  const durLbl = (typeof window.formatBeltDurLabel === 'function') ? window.formatBeltDurLabel(durSec) : `${Math.round(durSec / 60)} min`;
  const passS = uMeta.passScore || 8;
  const mkCol = (lbl, extraCls, titleCls, list) => `
    <div class="can-preview-card ${extraCls}">
      <div class="${titleCls}">${lbl} (${nbQ} questions • ${durLbl} • Seuil ≥ ${passS}/${nbQ})</div>
      <ol style="margin:0; padding-left:18px; font-size:0.8rem; line-height:1.55;">
        ${list.map(it => `<li>${it.q} <strong class="can-preview-ans">→ ${it.a}</strong></li>`).join('')}
      </ol>
    </div>`;

  body.innerHTML = `
    <div class="belt-tbi-lvl-bar" style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; padding-bottom:6px; border-bottom:1px dashed var(--border-strong, #cbd5e1);">
      <span class="belt-tbi-lvl-label" style="font-size:0.78rem; font-weight:900; color:var(--text-secondary, #475569);">📚 Niveau :</span>
      ${levelsMeta.map(lv => {
        const active = lv.id === beltsTbiState.level;
        return `<button type="button" class="btn belt-tbi-lvl-btn ${active ? 'is-active' : ''}" data-lvl="${lv.id}" style="padding:4px 11px; font-size:0.78rem; font-weight:900; border:2px solid ${active ? lv.accent : lv.border}; background:${active ? lv.accent : lv.bg}; color:${active ? '#ffffff' : '#0f172a'}; border-radius:999px;" onclick="selectBeltTbiLevel('${lv.id}')">${lv.icon} ${lv.label}</button>`;
      }).join('')}
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:6px;">
      ${levelBelts.map(b => `
        <button type="button" class="btn belt-pill-btn ${b.id === belt.id ? 'is-active' : ''}" data-belt="${b.id}" style="background:${b.id === belt.id ? b.color : b.bg}; color:${b.id === belt.id ? '#ffffff' : b.color}; border-color:${b.border};" onclick="selectBeltTbi('${b.id}')">
          ${b.emoji} ${(b.shortName || b.name.replace('Ceinture ', ''))}
        </button>`).join('')}
    </div>
    <div class="belt-banner-box" data-belt="${belt.id}" style="background:${belt.bg}; border-color:${belt.border};">
      <div>
        <div class="belt-banner-title" style="color:${belt.color};">${belt.emoji} ${belt.name} — ${uMeta.desc || belt.desc}</div>
        <div class="belt-banner-sub">4 coupons par feuille A4 (2 Sujets A + 2 Sujets B) + corrigé enseignant compact — <strong>100 % aligné sur le Portail Élèves</strong> (code <code>PH-CEI-...</code>).</div>
        ${(uMeta.skills && uMeta.skills.length) ? `<div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:6px;">${uMeta.skills.map(s => `<span class="belt-skill-chip" style="font-size:0.72rem; font-weight:800; padding:2px 8px; border-radius:999px; background:#ffffff; border:1px solid ${belt.border}; color:${belt.color};">✓ ${s}</span>`).join('')}</div>` : ''}
      </div>
      <div style="display:flex; gap:7px; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" onclick="window.openBeltTipsModal && window.openBeltTipsModal('${belt.id}', false)">💡 Astuces</button>
        <button type="button" class="btn btn-secondary" onclick="window.openBeltsClassTrackerModal && window.openBeltsClassTrackerModal()">🏅 Suivi classe</button>
        <button type="button" class="btn btn-success" onclick="openBeltTbiProjection('A')">📺 Projeter au TBI (${durLbl})</button>
        <button type="button" class="btn btn-secondary" onclick="regenerateBeltsPreview()">🎲 Régénérer</button>
        <button type="button" class="btn btn-secondary" onclick="beltsTbiState.showPreview=!beltsTbiState.showPreview; renderBeltsModalBody();">${beltsTbiState.showPreview ? '🙈 Masquer l’aperçu prof' : '👁️ Aperçu prof (Sujets A/B)'}</button>
        <button type="button" class="btn btn-primary" onclick="printBeltCoupons4Up()">🖨️ Imprimer (${nbQ > 10 ? '2 coupons / A4' : '4 coupons / A4'} + Corrigé)</button>
      </div>
    </div>
    ${beltsTbiState.showPreview ? `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:10px; max-height:42vh; overflow:auto;">
      ${mkCol('📘 Sujet A', '', 'can-preview-title-a', beltsTbiState.subjectA)}
      ${mkCol('📗 Sujet B', 'can-preview-b', 'can-preview-title-b', beltsTbiState.subjectB)}
    </div>` : `
    <div style="padding:12px 14px; border-radius:12px; border:1.5px dashed var(--border-color, #cbd5e1); background:var(--bg-body, #f8fafc); color:var(--text-muted, #475569); font-size:0.84rem; font-weight:700; text-align:center;">
      🔒 Questions et corrigés masqués par défaut (mode TBI anti-spoiler). Clique sur <strong>« 📺 Projeter au TBI »</strong> pour lancer la séance, ou sur <strong>« 👁️ Aperçu prof »</strong> pour vérifier les sujets A/B.
    </div>`}`;
}

function printBeltCoupons4Up() {
  const belt = findAnyTbiBelt(beltsTbiState.beltId);
  const uMeta = belt;
  const nbQ = uMeta.nbQ || 10;
  const durSec = uMeta.durationSec || 180;
  const durLbl = (typeof window.formatBeltDurLabel === 'function') ? window.formatBeltDurLabel(durSec) : `${Math.round(durSec / 60)} min`;
  const passS = uMeta.passScore || 8;
  if (!beltsTbiState.subjectA.length) regenerateBeltsPreview();
  const clsName = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';
  const mkCoupon = (tag, list) => `
    <div class="bt-coupon" style="border-top:5px solid ${belt.border};">
      <div class="bt-head">
        <span><strong>${belt.emoji} ${belt.name} — Sujet ${tag}</strong> (${escapeHtml(clsName)})</span>
        <span>Nom : ........................</span>
      </div>
      <div class="bt-sub">${uMeta.desc || belt.desc} • ${durLbl} • Sans calculatrice • <strong>Validée si ≥ ${passS}/${nbQ}</strong></div>
      <ol class="bt-list ${nbQ > 10 ? 'is-dan' : ''}">
        ${list.map(it => `<li><span class="bt-q">${it.q}</span><span class="bt-ans">= .............</span></li>`).join('')}
      </ol>
      <div class="bt-foot">Score : ...... / ${nbQ} &nbsp;•&nbsp; ☐ Validée ! &nbsp; ☐ À retenter</div>
    </div>`;
  const css = `
    @page { size: A4 portrait; margin: 6mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; font-size: 8.2pt; }
    .bt-grid { display: grid; grid-template-columns: ${nbQ > 10 ? '1fr' : '1fr 1fr'}; gap: 5mm; page-break-after: always; }
    .bt-list.is-dan { display: grid; grid-template-columns: 1fr 1fr; column-gap: 8mm; row-gap: 4px; }
    .bt-coupon { border: 1.5px dashed #475569; border-radius: 8px; padding: 7px 9px; min-height: 132mm; display: flex; flex-direction: column; }
    .bt-head { display: flex; justify-content: space-between; font-size: 8.4pt; border-bottom: 1.4px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 3px; }
    .bt-sub { font-size: 7pt; color: #475569; margin-bottom: 5px; }
    .bt-list { margin: 0; padding-left: 15px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .bt-list li { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; border-bottom: 1px dotted #e2e8f0; padding-bottom: 2px; }
    .bt-q { flex: 1; }
    .bt-ans { white-space: nowrap; font-weight: 700; color: #334155; }
    .bt-foot { margin-top: 6px; padding-top: 4px; border-top: 1px solid #cbd5e1; text-align: right; font-weight: 800; font-size: 8pt; }
    .bt-corr { border: 2px solid #065f46; border-radius: 10px; padding: 10px 14px; }
    .bt-corr-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 8px; }
  `;
  const body = `
    <div class="bt-grid">
      ${mkCoupon('A', beltsTbiState.subjectA)}
      ${mkCoupon('B', beltsTbiState.subjectB)}
      ${nbQ > 10 ? '' : mkCoupon('A', beltsTbiState.subjectA) + mkCoupon('B', beltsTbiState.subjectB)}
    </div>
    <div class="bt-corr">
      <h2 style="margin:0; font-size:12pt; color:#065f46;">✅ CORRIGÉ — ${belt.emoji} ${belt.name} (${escapeHtml(clsName)})</h2>
      <div class="bt-corr-cols">
        <div><strong>📘 Sujet A :</strong><ol>${beltsTbiState.subjectA.map(it => `<li>${it.q} ➔ <strong>${it.a}</strong></li>`).join('')}</ol></div>
        <div><strong>📗 Sujet B :</strong><ol>${beltsTbiState.subjectB.map(it => `<li>${it.q} ➔ <strong>${it.a}</strong></li>`).join('')}</ol></div>
      </div>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`; window.print(); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${belt.name} — Coupons A/B</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 2. 🌀 GÉNÉRATEUR DE « LABYRINTHES MATHÉMATIQUES » (4×4 • 2/A4 + CORRIGÉ)
 * ========================================================================== */
const mazeState = { theme: 'relatifs', cells: [], path: [], themeLabel: '± Nombres relatifs' };

const MAZE_PRESET_PATHS = [
  [[0,0],[0,1],[1,1],[1,2],[0,2],[0,3],[1,3],[2,3],[2,2],[3,2],[3,3]],
  [[0,0],[1,0],[1,1],[2,1],[2,0],[3,0],[3,1],[3,2],[2,2],[2,3],[3,3]],
  [[0,0],[0,1],[0,2],[1,2],[2,2],[2,1],[1,1],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3]],
  [[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[0,2],[0,3],[1,3],[1,2],[2,2],[2,3],[3,3]],
  [[0,0],[0,1],[1,1],[2,1],[3,1],[3,2],[2,2],[1,2],[1,3],[2,3],[3,3]]
];

function buildMazeData(theme) {
  const path = pick(MAZE_PRESET_PATHS);
  const pathSet = new Set(path.map(([r, c]) => `${r},${c}`));
  const nextOf = {};
  for (let i = 0; i < path.length - 1; i++) {
    const [r1, c1] = path[i], [r2, c2] = path[i + 1];
    const dir = r2 > r1 ? 'D' : (r2 < r1 ? 'U' : (c2 > c1 ? 'R' : 'L'));
    nextOf[`${r1},${c1}`] = dir;
  }

  const cells = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const key = `${r},${c}`;
      const isStart = (r === 0 && c === 0);
      const isEnd = (r === 3 && c === 3);
      const qObj = genDuelQuestion(theme, 2);
      const good = qObj.options[qObj.correctIdx];
      const wrongs = qObj.options.filter((_, idx) => idx !== qObj.correctIdx);
      const trueDir = nextOf[key] || null;

      // Flèches sortantes (droite / bas / gauche / haut dans la grille)
      const validDirs = [];
      if (c < 3) validDirs.push('R');
      if (r < 3) validDirs.push('D');
      if (c > 0) validDirs.push('L');
      if (r > 0) validDirs.push('U');

      const arrows = {};
      if (!isEnd) {
        if (trueDir) {
          arrows[trueDir] = { label: good, isTrue: true };
          const decoyDirs = shuffle(validDirs.filter(d => d !== trueDir)).slice(0, 2);
          decoyDirs.forEach((d, idx) => { arrows[d] = { label: wrongs[idx % wrongs.length], isTrue: false }; });
        } else {
          // Case hors-chemin (impasse leurre)
          const dirs = shuffle(validDirs).slice(0, 2);
          dirs.forEach((d, idx) => { arrows[d] = { label: idx === 0 ? good : wrongs[0], isTrue: false }; });
        }
      }
      cells.push({ r, c, isStart, isEnd, onPath: pathSet.has(key), q: qObj.q, good, arrows, trueDir });
    }
  }
  return { cells, path };
}

function openMazeModal() {
  const m = document.getElementById('mazeModal');
  if (!m) return;
  regenerateMaze();
  m.classList.add('open');
}

function closeMazeModal() {
  const m = document.getElementById('mazeModal');
  if (m) m.classList.remove('open');
}

function regenerateMaze() {
  const sel = document.getElementById('mazeThemeSel');
  if (sel) {
    mazeState.theme = sel.value;
    mazeState.themeLabel = sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : sel.value;
  }
  const built = buildMazeData(mazeState.theme);
  mazeState.cells = built.cells;
  mazeState.path = built.path;
  renderMazePreview();
}

function buildMazeGridHtml(showSolution) {
  const arrowIcons = { R: '→', D: '↓', L: '←', U: '↑' };
  return `
    <div class="mz-grid">
      ${mazeState.cells.map(cell => {
        const cls = ['mz-cell'];
        if (cell.isStart) cls.push('is-start');
        if (cell.isEnd) cls.push('is-end');
        if (showSolution && cell.onPath) cls.push('is-path');
        const arrHtml = Object.entries(cell.arrows).map(([d, info]) => {
          const hi = showSolution && info.isTrue;
          return `<span class="mz-arr ${hi ? 'is-ok' : ''}">${arrowIcons[d]} ${info.label}</span>`;
        }).join('');
        return `
          <div class="${cls.join(' ')}">
            ${cell.isStart ? '<div class="mz-tag start">🚩 DÉPART</div>' : ''}
            ${cell.isEnd ? '<div class="mz-tag end">🏁 ARRIVÉE !</div>' : `
              <div class="mz-q">${cell.q}</div>
              <div class="mz-arrows">${arrHtml}</div>`}
          </div>`;
      }).join('')}
    </div>`;
}

function renderMazePreview() {
  const box = document.getElementById('mazePreview');
  if (!box) return;
  box.innerHTML = `
    <div style="font-size:0.8rem; font-weight:700; color:#475569; margin-bottom:6px;">
      Aperçu avec chemin corrigé en vert (${mazeState.path.length - 1} étapes de DÉPART à ARRIVÉE) — la fiche imprimée élève est vierge !
    </div>
    ${buildMazeGridHtml(true)}`;
}

function printMazePdf() {
  if (!mazeState.cells.length) regenerateMaze();
  const oneHalf = `
    <div class="mz-half">
      <div class="mz-head"><strong>🌀 Labyrinthe Maths 4<sup>e</sup> — ${escapeHtml(mazeState.themeLabel)}</strong><span>Nom : .............................</span></div>
      <div class="mz-sub">Pars de <strong>🚩 DÉPART</strong>, résous le calcul puis suis la flèche qui porte la bonne réponse jusqu'à <strong>🏁 ARRIVÉE</strong> !</div>
      ${buildMazeGridHtml(false)}
    </div>`;
  const css = `
    @page { size: A4 portrait; margin: 7mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .mz-sheet { display: flex; flex-direction: column; justify-content: space-between; min-height: 276mm; page-break-after: always; }
    .mz-half { border: 1.8px solid #1e3a8a; border-radius: 10px; padding: 8px 10px; }
    .mz-cut { border-top: 1.4px dashed #64748b; text-align: center; font-size: 7.5pt; color: #64748b; margin: 3mm 0; line-height: 0.1; }
    .mz-cut span { background: #fff; padding: 0 8px; }
    .mz-head { display: flex; justify-content: space-between; font-size: 9.5pt; color: #1e3a8a; border-bottom: 1.4px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 4px; }
    .mz-sub { font-size: 7.5pt; color: #475569; margin-bottom: 6px; }
    .mz-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
    .mz-cell { border: 1.4px solid #334155; border-radius: 7px; padding: 5px 6px; min-height: 24mm; display: flex; flex-direction: column; justify-content: space-between; background: #fff; font-size: 7.8pt; }
    .mz-cell.is-start { border: 2px solid #2563eb; background: #eff6ff; }
    .mz-cell.is-end { border: 2px solid #16a34a; background: #dcfce7; align-items: center; justify-content: center; }
    .mz-cell.is-path { background: #dcfce7; border-color: #16a34a; }
    .mz-tag { font-weight: 900; font-size: 7pt; padding: 1px 5px; border-radius: 4px; width: fit-content; }
    .mz-tag.start { background: #2563eb; color: #fff; }
    .mz-tag.end { background: #16a34a; color: #fff; font-size: 9pt; padding: 4px 8px; }
    .mz-q { font-weight: 800; line-height: 1.2; text-align: center; margin: 2px 0; }
    .mz-arrows { display: flex; flex-wrap: wrap; gap: 3px; justify-content: center; }
    .mz-arr { border: 1px solid #94a3b8; border-radius: 4px; padding: 1px 4px; font-size: 7pt; font-weight: 800; background: #f8fafc; }
    .mz-arr.is-ok { background: #16a34a; color: #fff; border-color: #15803d; }
  `;
  const body = `
    <div class="mz-sheet">${oneHalf}<div class="mz-cut"><span>✂ Découper (2 labyrinthes par feuille A4) ✂</span></div>${oneHalf}</div>
    <div class="mz-half" style="border-color:#16a34a;">
      <div class="mz-head" style="color:#065f46;"><strong>✅ CORRIGÉ ENSEIGNANT — Labyrinthe (${escapeHtml(mazeState.themeLabel)})</strong><span>Chemin en ${mazeState.path.length - 1} étapes</span></div>
      ${buildMazeGridHtml(true)}
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`; window.print(); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Labyrinthe Maths 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 3. 🎨 GÉNÉRATEUR DE « PIXEL ART MATHÉMATIQUE » (5 MOTIFS 8×8 • PDF + CORRIGÉ)
 * ========================================================================== */
const PIXEL_ART_MOTIFS = {
  volcan: {
    name: '🌋 Volcan (Piton de la Fournaise)',
    palette: [
      { id: 0, name: 'Bleu ciel', hex: '#bae6fd', txt: '#0369a1' },
      { id: 1, name: 'Rouge lave', hex: '#ef4444', txt: '#ffffff' },
      { id: 2, name: 'Marron / Gris', hex: '#78716c', txt: '#ffffff' },
      { id: 3, name: 'Vert forêt', hex: '#22c55e', txt: '#ffffff' }
    ],
    grid: [
      [0,0,0,1,1,0,0,0],
      [0,0,1,1,1,1,0,0],
      [0,0,0,1,1,0,0,0],
      [0,0,2,1,1,2,0,0],
      [0,2,2,2,1,2,2,0],
      [2,2,2,2,2,2,2,2],
      [3,2,2,2,2,2,2,3],
      [3,3,3,3,3,3,3,3]
    ]
  },
  tortue: {
    name: '🐢 Tortue marine (Lagon)',
    palette: [
      { id: 0, name: 'Bleu lagon', hex: '#7dd3fc', txt: '#0c4a6e' },
      { id: 1, name: 'Vert clair', hex: '#86efac', txt: '#14532d' },
      { id: 2, name: 'Vert foncé', hex: '#15803d', txt: '#ffffff' },
      { id: 3, name: 'Jaune sable', hex: '#fde047', txt: '#713f12' }
    ],
    grid: [
      [0,0,0,1,1,0,0,0],
      [0,1,0,1,1,0,1,0],
      [1,1,2,2,2,2,1,1],
      [0,2,2,3,3,2,2,0],
      [0,2,2,3,3,2,2,0],
      [1,1,2,2,2,2,1,1],
      [0,1,0,2,2,0,1,0],
      [0,0,0,1,1,0,0,0]
    ]
  },
  fusee: {
    name: '🚀 Fusée spatiale',
    palette: [
      { id: 0, name: 'Bleu nuit', hex: '#1e3a8a', txt: '#ffffff' },
      { id: 1, name: 'Gris clair', hex: '#e2e8f0', txt: '#0f172a' },
      { id: 2, name: 'Cyan hublot', hex: '#38bdf8', txt: '#0f172a' },
      { id: 3, name: 'Rouge / Feu', hex: '#ef4444', txt: '#ffffff' }
    ],
    grid: [
      [0,0,0,3,3,0,0,0],
      [0,0,1,1,1,1,0,0],
      [0,0,1,2,2,1,0,0],
      [0,0,1,2,2,1,0,0],
      [0,3,1,1,1,1,3,0],
      [3,3,1,1,1,1,3,3],
      [0,0,3,3,3,3,0,0],
      [0,0,0,3,3,0,0,0]
    ]
  },
  manette: {
    name: '🎮 Manette de jeu',
    palette: [
      { id: 0, name: 'Jaune pastel', hex: '#fef9c3', txt: '#713f12' },
      { id: 1, name: 'Gris foncé', hex: '#334155', txt: '#ffffff' },
      { id: 2, name: 'Bleu', hex: '#3b82f6', txt: '#ffffff' },
      { id: 3, name: 'Rouge', hex: '#ef4444', txt: '#ffffff' }
    ],
    grid: [
      [0,0,0,0,0,0,0,0],
      [0,1,1,1,1,1,1,0],
      [1,1,2,1,1,3,1,1],
      [1,2,2,2,1,1,3,1],
      [1,1,2,1,1,3,1,1],
      [1,1,1,0,0,1,1,1],
      [1,1,0,0,0,0,1,1],
      [0,0,0,0,0,0,0,0]
    ]
  },
  trophee: {
    name: '🏆 Trophée d’or',
    palette: [
      { id: 0, name: 'Bleu clair', hex: '#dbeafe', txt: '#1e3a8a' },
      { id: 1, name: 'Jaune or', hex: '#facc15', txt: '#713f12' },
      { id: 2, name: 'Orange foncé', hex: '#d97706', txt: '#ffffff' },
      { id: 3, name: 'Marron socle', hex: '#78350f', txt: '#ffffff' }
    ],
    grid: [
      [0,1,1,1,1,1,1,0],
      [2,1,1,1,1,1,1,2],
      [2,0,1,1,1,1,0,2],
      [0,0,1,1,1,1,0,0],
      [0,0,0,2,2,0,0,0],
      [0,0,0,2,2,0,0,0],
      [0,0,3,3,3,3,0,0],
      [0,3,3,3,3,3,3,0]
    ]
  }
};

const PIXEL_ART_THEMES = {
  relatifs: {
    label: '± Nombres relatifs',
    targets: [
      { ans: '−6', exprs: ['−2 − 4', '−10 + 4', '3 × (−2)', '−18 ÷ 3', '2 − 8', '−1 − 5', '12 ÷ (−2)', '−9 + 3'] },
      { ans: '−2', exprs: ['5 − 7', '−8 + 6', '−6 ÷ 3', '1 − 3', '−4 + 2', '10 ÷ (−5)', '−1 − 1', '4 − 6'] },
      { ans: '4',  exprs: ['−3 + 7', '−2 × (−2)', '−12 ÷ (−3)', '1 − (−3)', '10 − 6', '(−2)²', '−5 + 9', '−8 ÷ (−2)'] },
      { ans: '9',  exprs: ['(−3)²', '4 − (−5)', '−3 × (−3)', '−27 ÷ (−3)', '−1 + 10', '15 − 6', '2 − (−7)', '−4 + 13'] }
    ]
  },
  tables: {
    label: '✖️ Tables & Calcul mental',
    targets: [
      { ans: '24', exprs: ['3 × 8', '4 × 6', '48 ÷ 2', '12 × 2', '30 − 6', '16 + 8', '72 ÷ 3', '96 ÷ 4'] },
      { ans: '36', exprs: ['4 × 9', '6 × 6', '12 × 3', '72 ÷ 2', '6²', '40 − 4', '18 × 2', '27 + 9'] },
      { ans: '48', exprs: ['6 × 8', '4 × 12', '96 ÷ 2', '50 − 2', '16 × 3', '24 × 2', '40 + 8', '60 − 12'] },
      { ans: '60', exprs: ['6 × 10', '5 × 12', '15 × 4', '120 ÷ 2', '20 × 3', '45 + 15', '100 − 40', '30 × 2'] }
    ]
  },
  equations: {
    label: '⚖️ Équations (trouver x)',
    targets: [
      { ans: 'x = 2', exprs: ['3x = 6', 'x + 5 = 7', '2x + 1 = 5', '5x = 10', '4x − 2 = 6', 'x − 1 = 1', '6x = 12', '2x + 4 = 8'] },
      { ans: 'x = 4', exprs: ['3x = 12', 'x + 3 = 7', '2x + 1 = 9', '5x = 20', '2x − 3 = 5', 'x − 2 = 2', '4x = 16', '3x + 2 = 14'] },
      { ans: 'x = 5', exprs: ['3x = 15', 'x + 6 = 11', '2x + 3 = 13', '4x = 20', '3x − 5 = 10', '6x = 30', '2x − 1 = 9', 'x − 4 = 1'] },
      { ans: 'x = 7', exprs: ['2x = 14', 'x + 2 = 9', '3x + 1 = 22', '4x = 28', '2x − 4 = 10', '5x = 35', 'x − 3 = 4', '3x − 1 = 20'] }
    ]
  },
  fractions: {
    label: '🍰 Fractions ↔ Décimaux',
    targets: [
      { ans: '0,5',  exprs: ['1/2', '2/4', '3/6', '4/8', '5/10', '50 %', '1 − 1/2', '1/4 + 1/4'] },
      { ans: '0,25', exprs: ['1/4', '2/8', '3/12', '25 %', '1/2 ÷ 2', '5/20', '1 − 3/4', '1/2 × 1/2'] },
      { ans: '0,75', exprs: ['3/4', '6/8', '75 %', '1 − 1/4', '1/2 + 1/4', '9/12', '15/20', '3 × 1/4'] },
      { ans: '1,5',  exprs: ['3/2', '6/4', '1 + 1/2', '15/10', '9/6', '3 × 0,5', '2 − 1/2', '150 %'] }
    ]
  },
  puissances: {
    label: '🔟 Puissances & Carrés',
    targets: [
      { ans: '8',   exprs: ['2³', '√64', '2² × 2', '2⁴ ÷ 2', '10 − 2', '2³ × 10⁰', '4 × 2', '3² − 1'] },
      { ans: '16',  exprs: ['2⁴', '4²', '√256', '2³ × 2', '2⁵ ÷ 2', '4 × 2²', '10 + 6', '5² − 9'] },
      { ans: '25',  exprs: ['5²', '(−5)²', '100 ÷ 4', '5³ ÷ 5', '3² + 4²', '25 × 10⁰', '5 × 5', '√625'] },
      { ans: '100', exprs: ['10²', '10 × 10', '10³ ÷ 10', '10⁴ ÷ 10²', '(−10)²', '4 × 5²', '2² × 5²', '10⁻¹ × 10³'] }
    ]
  },
  pourcentages: {
    label: '🏷️ Pourcentages & Coeff.',
    targets: [
      { ans: '× 1,2',  exprs: ['+20 %', '1 + 0,2', '120 %', '1 + 20/100', '× 6/5', 'Hausse 20%', '1,0 + 0,2', '× 1,20'] },
      { ans: '× 0,8',  exprs: ['−20 %', '1 − 0,2', '80 %', '1 − 20/100', '× 4/5', 'Solde −20%', '1,0 − 0,2', '× 0,80'] },
      { ans: '× 0,75', exprs: ['−25 %', '1 − 0,25', '75 %', '1 − 1/4', '× 3/4', 'Solde −25%', '0,5 + 0,25', '−1/4'] },
      { ans: '× 1,5',  exprs: ['+50 %', '1 + 0,5', '150 %', '1 + 1/2', '× 3/2', 'Hausse 50%', '× 1,50', '+1/2'] }
    ]
  }
};

const pixelArtState = { motif: 'volcan', theme: 'relatifs', exprGrid: [] };

function openPixelArtModal() {
  const m = document.getElementById('pixelArtModal');
  if (!m) return;
  regeneratePixelArt();
  m.classList.add('open');
}

function closePixelArtModal() {
  const m = document.getElementById('pixelArtModal');
  if (m) m.classList.remove('open');
}

function regeneratePixelArt() {
  const mSel = document.getElementById('pixelMotifSel');
  const tSel = document.getElementById('pixelThemeSel');
  if (mSel) pixelArtState.motif = mSel.value;
  if (tSel) pixelArtState.theme = tSel.value;
  const motif = PIXEL_ART_MOTIFS[pixelArtState.motif] || PIXEL_ART_MOTIFS.volcan;
  const theme = PIXEL_ART_THEMES[pixelArtState.theme] || PIXEL_ART_THEMES.relatifs;
  pixelArtState.exprGrid = motif.grid.map(row => row.map(cid => pick(theme.targets[cid].exprs)));
  renderPixelArtPreview();
}

function renderPixelArtPreview() {
  const box = document.getElementById('pixelArtPreview');
  if (!box) return;
  const motif = PIXEL_ART_MOTIFS[pixelArtState.motif] || PIXEL_ART_MOTIFS.volcan;
  const theme = PIXEL_ART_THEMES[pixelArtState.theme] || PIXEL_ART_THEMES.relatifs;

  box.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; gap:16px; align-items:flex-start; justify-content:center;">
      <div>
        <div style="display:grid; grid-template-columns:repeat(8, 34px); border:2px solid #0f172a; width:fit-content;">
          ${motif.grid.map((row, r) => row.map((cid, c) => {
            const pal = motif.palette[cid];
            return `<div style="width:34px; height:34px; background:${pal.hex}; color:${pal.txt}; border:0.5px solid rgba(15,23,42,0.2); display:flex; align-items:center; justify-content:center; font-size:0.58rem; font-weight:800; text-align:center; line-height:1;">${pixelArtState.exprGrid[r][c]}</div>`;
          }).join('')).join('')}
        </div>
        <div style="font-size:0.74rem; color:#64748b; text-align:center; margin-top:4px;">Aperçu corrigé (grille blanche sur la fiche élève)</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px; min-width:220px;">
        <div style="font-weight:900; font-size:0.9rem; color:#1e1b4b;">🎨 Légende : ${motif.name}</div>
        ${motif.palette.map((pal, i) => `
          <div style="display:flex; align-items:center; gap:8px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:6px 10px;">
            <span style="width:24px; height:24px; border-radius:5px; background:${pal.hex}; border:1.5px solid #334155; display:inline-block;"></span>
            <strong style="font-size:0.86rem;">${pal.name}</strong>
            <span style="margin-left:auto; font-family:monospace; font-weight:900; background:#eef2ff; color:#312e81; padding:2px 8px; border-radius:6px;">${theme.targets[i].ans}</span>
          </div>`).join('')}
      </div>
    </div>`;
}

function printPixelArtPdf() {
  if (!pixelArtState.exprGrid.length) regeneratePixelArt();
  const motif = PIXEL_ART_MOTIFS[pixelArtState.motif] || PIXEL_ART_MOTIFS.volcan;
  const theme = PIXEL_ART_THEMES[pixelArtState.theme] || PIXEL_ART_THEMES.relatifs;

  const mkGrid = (colored) => `
    <table class="pa-tbl">
      ${motif.grid.map((row, r) => `<tr>${row.map((cid, c) => {
        const pal = motif.palette[cid];
        const st = colored ? `background:${pal.hex}; color:${pal.txt};` : '';
        return `<td style="${st}">${pixelArtState.exprGrid[r][c]}</td>`;
      }).join('')}</tr>`).join('')}
    </table>`;

  const legendHtml = `
    <div class="pa-leg">
      ${motif.palette.map((pal, i) => `<div class="pa-leg-item"><span class="pa-sw" style="background:${pal.hex};"></span><strong>${pal.name}</strong> = <b>${theme.targets[i].ans}</b></div>`).join('')}
    </div>`;

  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .pa-page { page-break-after: always; }
    .pa-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #1e3a8a; padding-bottom: 6px; margin-bottom: 10px; }
    .pa-head h1 { margin: 0; font-size: 14pt; color: #1e3a8a; }
    .pa-sub { font-size: 9pt; color: #475569; margin-bottom: 10px; }
    .pa-leg { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
    .pa-leg-item { border: 1.5px solid #94a3b8; border-radius: 8px; padding: 6px 8px; display: flex; align-items: center; gap: 6px; font-size: 9pt; background: #f8fafc; }
    .pa-sw { width: 16px; height: 16px; border-radius: 4px; border: 1px solid #334155; display: inline-block; flex-shrink: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .pa-tbl { border-collapse: collapse; margin: 0 auto; }
    .pa-tbl td { width: 21mm; height: 21mm; border: 1.4px solid #334155; text-align: center; font-weight: 800; font-size: 9pt; padding: 2px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  `;
  const body = `
    <div class="pa-page">
      <div class="pa-head"><h1>🎨 Pixel Art Mystère — ${escapeHtml(theme.label)} (4<sup>e</sup>)</h1><span>Nom : .............................</span></div>
      <div class="pa-sub">Calcule chaque case puis colorie-la selon la légende ci-dessous pour découvrir le dessin caché !</div>
      ${legendHtml}
      ${mkGrid(false)}
    </div>
    <div>
      <div class="pa-head"><h1 style="color:#065f46;">✅ CORRIGÉ COULEUR — ${escapeHtml(motif.name)}</h1><span>${escapeHtml(theme.label)}</span></div>
      ${legendHtml}
      ${mkGrid(true)}
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`; window.print(); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Pixel Art Maths 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 4. 🚢 BATAILLE NAVALE DANS LE REPÈRE (-3..+3 — 11e JEU DU COIN JEUX TBI)
 * ========================================================================== */
const bnState = {
  theme: 'mix',
  difficulty: 0,
  answerMode: '4', // '4' | '6' | 'oral'
  ships: [],       // [{ name, cells: ['x,y',...], sunk: false }]
  hits: {},        // { 'x,y': 'hit' | 'miss' }
  turn: 1,         // 1 (🔵 Îlot 1) | 2 (🟣 Îlot 2)
  vsCpu: false,
  cpuThinking: false,
  p1Ilot: 0,
  p2Ilot: 1,
  p1Score: 0,
  p2Score: 0,
  targetX: 0,
  targetY: 0,
  selectedCoord: null, // 'x,y'
  currentQ: null,
  oralRevealed: false,
  revealAll: false,
  finished: false,
  awarded: false,
  lastFeedback: null,
  statusMsg: '🔵 Équipe 1 : annonce ou clique sur des coordonnées (x ; y) dans le repère !'
};

function placeRandomFleet() {
  const sizes = [
    { name: 'Porte-avions (3)', len: 3 },
    { name: 'Croiseur A (2)', len: 2 },
    { name: 'Croiseur B (2)', len: 2 },
    { name: 'Torpilleur (1)', len: 1 }
  ];
  const occ = new Set();
  const ships = [];
  for (const s of sizes) {
    let placed = false;
    for (let tries = 0; tries < 200 && !placed; tries++) {
      const horiz = Math.random() < 0.5;
      const x0 = randInt(-3, horiz ? 3 - s.len + 1 : 3);
      const y0 = randInt(horiz ? -3 : -3 + s.len - 1, 3);
      const cells = [];
      let ok = true;
      for (let k = 0; k < s.len; k++) {
        const cx = horiz ? x0 + k : x0;
        const cy = horiz ? y0 : y0 - k;
        const key = `${cx},${cy}`;
        if (occ.has(key)) { ok = false; break; }
        cells.push(key);
      }
      if (ok) {
        cells.forEach(k => occ.add(k));
        ships.push({ name: s.name, cells, sunk: false });
        placed = true;
      }
    }
  }
  return ships;
}

function resetBattleshipGame() {
  bnState.ships = placeRandomFleet();
  bnState.hits = {};
  bnState.turn = 1;
  bnState.p1Score = 0;
  bnState.p2Score = 0;
  bnState.selectedCoord = null;
  bnState.currentQ = null;
  bnState.oralRevealed = false;
  bnState.revealAll = false;
  bnState.finished = false;
  bnState.awarded = false;
  bnState.lastFeedback = null;
  bnState.statusMsg = `🔵 Îlot ${bnState.p1Ilot + 1} : choisis une coordonnée (x ; y) à cibler dans le repère !`;
  renderBattleshipUI();
}

function fmtCoordFr(x, y) {
  const fx = x < 0 ? `−${Math.abs(x)}` : String(x);
  const fy = y < 0 ? `−${Math.abs(y)}` : String(y);
  return `(${fx} ; ${fy})`;
}

function runTbiBattleshipCpuTurn() {
  if (!bnState.vsCpu || bnState.finished || bnState.turn !== 2) return;
  bnState.cpuThinking = true;
  bnState.statusMsg = "🤖 L'Ordinateur choisit une coordonnée (x ; y) et calcule...";
  renderBattleshipUI();
  setTimeout(() => {
    bnState.cpuThinking = false;
    if (!bnState.vsCpu || bnState.finished || bnState.turn !== 2) return;
    // Chasse autour d'une case déjà touchée d'un navire non coulé
    const hunt = [];
    for (const s of bnState.ships) {
      if (s.sunk) continue;
      for (const ck of s.cells) {
        if (bnState.hits[ck] === 'hit') {
          const [hx, hy] = ck.split(',').map(Number);
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
            const nx = hx + dx, ny = hy + dy, nk = `${nx},${ny}`;
            if (nx >= -3 && nx <= 3 && ny >= -3 && ny <= 3 && !bnState.hits[nk]) hunt.push([nx, ny]);
          });
        }
      }
    }
    let tx, ty;
    if (hunt.length && Math.random() < 0.85) [tx, ty] = pick(hunt);
    else {
      const avail = [];
      for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) if (!bnState.hits[`${x},${y}`]) avail.push([x, y]);
      if (!avail.length) return;
      [tx, ty] = pick(avail);
    }
    const key = `${tx},${ty}`;
    const cTxt = fmtCoordFr(tx, ty);
    if (Math.random() >= 0.78) {
      bnState.turn = 1;
      bnState.lastFeedback = { kind: 'bonus', html: `🤖 L’Ordinateur visait ${cTxt} mais s’est trompé sur son calcul ! À la classe !` };
      bnState.statusMsg = `🔵 À la classe (Îlot ${bnState.p1Ilot + 1}) de viser une coordonnée !`;
      renderBattleshipUI();
      return;
    }
    const hitShip = bnState.ships.find(s => s.cells.includes(key));
    if (hitShip) {
      bnState.hits[key] = 'hit';
      const isNowSunk = hitShip.cells.every(c => bnState.hits[c] === 'hit');
      if (isNowSunk) hitShip.sunk = true;
      bnState.p2Score += isNowSunk ? 2 : 1;
      if (bnState.ships.every(s => s.sunk)) {
        bnState.finished = true; bnState.revealAll = true;
        bnState.statusMsg = bnState.p1Score >= bnState.p2Score
          ? `🏆 VICTOIRE DE LA CLASSE (${bnState.p1Score} – ${bnState.p2Score}) contre l'Ordinateur !`
          : `🤖 L'Ordinateur remporte la bataille (${bnState.p2Score} – ${bnState.p1Score}) !`;
        if (typeof playPickerWinner === 'function') playPickerWinner();
      } else {
        bnState.lastFeedback = { kind: 'err', html: `🤖 L’Ordinateur réussit son tir en <strong>${cTxt}</strong> : ${isNowSunk ? `🔥 ${hitShip.name} coulé (+2)` : '💥 Touché (+1)'} !` };
        bnState.turn = 1; // Rend la main à la classe pour garder du rythme au TBI !
        bnState.statusMsg = `🔵 À la classe de riposter dans le repère !`;
      }
    } else {
      bnState.hits[key] = 'miss';
      bnState.turn = 1;
      bnState.lastFeedback = { kind: 'bonus', html: `🤖 L’Ordinateur tire en <strong>${cTxt}</strong> : 🌊 À l’eau ! À la classe !` };
      bnState.statusMsg = `🔵 À la classe de viser une coordonnée (x ; y) !`;
    }
    renderBattleshipUI();
  }, 950);
}

function selectBattleshipCoord(x, y) {
  if (bnState.finished || bnState.currentQ || bnState.cpuThinking) return;
  const key = `${x},${y}`;
  if (bnState.hits[key]) return;
  bnState.targetX = x;
  bnState.targetY = y;
  bnState.selectedCoord = key;
  bnState.oralRevealed = false;
  bnState.lastFeedback = null;
  const prevDiff = tttState.difficulty;
  tttState.difficulty = bnState.difficulty;
  bnState.currentQ = genMorpionQuestion(bnState.theme, bnState.answerMode, false);
  tttState.difficulty = prevDiff;
  const teamLbl = bnState.turn === 1 ? `🔵 Îlot ${bnState.p1Ilot + 1}` : `🟣 Îlot ${bnState.p2Ilot + 1}`;
  bnState.statusMsg = `${teamLbl} vise <strong>${fmtCoordFr(x, y)}</strong> : réponds juste pour déclencher le tir !`;
  if (typeof playPickerTone === 'function') playPickerTone(520, 0.08, 0.45);
  renderBattleshipUI();
}

function answerBattleship(optIdx) {
  if (!bnState.currentQ || bnState.finished) return;
  resolveBattleshipTurn(optIdx === bnState.currentQ.correctIdx, null);
}

function answerBattleshipFree() {
  if (!bnState.currentQ || bnState.finished) return;
  const inp = document.getElementById('bnFreeAnsInput');
  if (!inp || !inp.value.trim()) return;
  const q = bnState.currentQ;
  const expected = q.rawAnswer || (q.options && q.options[q.correctIdx]) || '';
  const res = typeof checkFreeMathAnswer === 'function'
    ? checkFreeMathAnswer(inp.value, expected)
    : { ok: false, missingNote: null };
  resolveBattleshipTurn(res.ok, res.missingNote);
}

function resolveBattleshipTurn(isRight, missingNote = null) {
  if (!bnState.currentQ || bnState.finished) return;
  const q = bnState.currentQ;
  const goodAns = q.oralOnly ? (q.rawAnswer || '') : (q.options[q.correctIdx] || '');
  const key = bnState.selectedCoord;
  const coordTxt = fmtCoordFr(bnState.targetX, bnState.targetY);
  const curTurn = bnState.turn;
  const teamLbl = curTurn === 1 ? `🔵 Îlot ${bnState.p1Ilot + 1}` : `🟣 Îlot ${bnState.p2Ilot + 1}`;

  bnState.currentQ = null;
  bnState.selectedCoord = null;
  bnState.oralRevealed = false;

  if (!isRight) {
    bnState.turn = curTurn === 1 ? 2 : 1;
    bnState.lastFeedback = {
      kind: 'err',
      html: `<strong>❌ Tir annulé !</strong> Bonne réponse : <strong>${goodAns}</strong>${q.explain ? `<div style="font-size:0.82rem; font-weight:600; margin-top:3px;">💡 ${q.explain}</div>` : ''}`
    };
    bnState.statusMsg = `Au tour de ${bnState.turn === 1 ? `🔵 Îlot ${bnState.p1Ilot + 1}` : `🟣 Îlot ${bnState.p2Ilot + 1}`} !`;
    if (typeof playPickerTone === 'function') playPickerTone(220, 0.14, 0.45);
    renderBattleshipUI();
    if (bnState.vsCpu && bnState.turn === 2) runTbiBattleshipCpuTurn();
    return;
  }

  // Tir validé ! Vérifier si un navire occupe (x, y)
  const hitShip = bnState.ships.find(s => s.cells.includes(key));
  if (hitShip) {
    bnState.hits[key] = 'hit';
    const isNowSunk = hitShip.cells.every(c => bnState.hits[c] === 'hit');
    if (isNowSunk) hitShip.sunk = true;
    const gain = isNowSunk ? 2 : 1;
    if (curTurn === 1) bnState.p1Score += gain;
    else bnState.p2Score += gain;

    const allSunk = bnState.ships.every(s => s.sunk);
    if (allSunk) {
      bnState.finished = true;
      bnState.revealAll = true;
      const winLbl = bnState.p1Score > bnState.p2Score ? `🔵 Îlot ${bnState.p1Ilot + 1}` : (bnState.p2Score > bnState.p1Score ? `🟣 Îlot ${bnState.p2Ilot + 1}` : 'Égalité parfaite');
      bnState.statusMsg = `🏆 FLOTTE COULÉE ! Vainqueur : ${winLbl} (${bnState.p1Score} – ${bnState.p2Score}) !`;
      bnState.lastFeedback = { kind: 'bonus', html: `🔥 <strong>TOUCHÉ COULÉ en ${coordTxt} !</strong> Tous les navires ont été trouvés !` };
      if (typeof playPickerWinner === 'function') playPickerWinner();
    } else {
      bnState.lastFeedback = {
        kind: 'bonus',
        html: isNowSunk
          ? `🔥 <strong>TOUCHÉ COULÉ en ${coordTxt} !</strong> ${hitShip.name} détruit (+2 pts) — ${teamLbl} rejoue !`
          : `💥 <strong>TOUCHÉ en ${coordTxt} !</strong> (+1 pt) — ${teamLbl} rejoue !`
      };
      bnState.statusMsg = `💥 Bien joué ${teamLbl} ! Tu rejoues : choisis une nouvelle coordonnée !`;
      if (typeof playPickerTone === 'function') playPickerTone(isNowSunk ? 900 : 780, 0.13, 0.55);
    }
  } else {
    bnState.hits[key] = 'miss';
    bnState.turn = curTurn === 1 ? 2 : 1;
    bnState.lastFeedback = { kind: 'bonus', html: `🌊 <strong>PLOUF ! À l'eau en ${coordTxt} !</strong>` };
    bnState.statusMsg = `Au tour de ${bnState.turn === 1 ? `🔵 Îlot ${bnState.p1Ilot + 1}` : `🟣 Îlot ${bnState.p2Ilot + 1}`} !`;
    if (typeof playPickerTone === 'function') playPickerTone(380, 0.1, 0.4);
  }
  if (missingNote && bnState.lastFeedback) {
    bnState.lastFeedback.html += `<div class="unit-reminder-pill">${escapeHtml(missingNote)}</div>`;
  }
  renderBattleshipUI();
  if (bnState.vsCpu && !bnState.finished && bnState.turn === 2) runTbiBattleshipCpuTurn();
}

function awardBattleshipToScoreboard() {
  if (bnState.awarded) return;
  const scores = ensureClassScores();
  const maxI = Math.max(bnState.p1Ilot, bnState.p2Ilot);
  while (scores.length <= maxI) scores.push(0);
  if (bnState.p1Score > bnState.p2Score) addScoreToTeam(bnState.p1Ilot, 2);
  else if (bnState.p2Score > bnState.p1Score) addScoreToTeam(bnState.p2Ilot, 2);
  else { addScoreToTeam(bnState.p1Ilot, 1); addScoreToTeam(bnState.p2Ilot, 1); }
  bnState.awarded = true;
  toggleScoreboard(true);
  renderBattleshipUI();
}

function renderBattleshipUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!bnState.ships.length) resetBattleshipGame();
  const ilotOpts = (sel) => Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');
  const activeChObj = (typeof activeChapterId !== 'undefined' && activeChapterId && typeof getChapterById === 'function') ? getChapterById(activeChapterId) : null;
  const activeChLabel = activeChObj ? `📌 Chapitre actif : ${activeChObj.title}` : '📌 Chapitre actif';
  const shipCellsSet = new Set(bnState.ships.flatMap(s => s.cells));
  const sunkCount = bnState.ships.filter(s => s.sunk).length;
  const q = bnState.currentQ;
  const feedbackHtml = bnState.lastFeedback ? `<div class="ttt-feedback-box ${bnState.lastFeedback.kind}">${bnState.lastFeedback.html}</div>` : '';

  // Construction du Repère SVG / Grille 7×7 (x de -3 à +3, y de +3 à -3)
  const ys = [3, 2, 1, 0, -1, -2, -3];
  const xs = [-3, -2, -1, 0, 1, 2, 3];
  const gridHtml = `
    <div class="bn-repere-wrap">
      <div class="bn-grid">
        <div class="bn-axis-corner">y \ x</div>
        ${xs.map(x => `<div class="bn-axis-hdr ${x === 0 ? 'is-zero' : ''}">${x < 0 ? '−' + Math.abs(x) : x}</div>`).join('')}
        ${ys.map(y => `
          <div class="bn-axis-hdr ${y === 0 ? 'is-zero' : ''}">${y < 0 ? '−' + Math.abs(y) : y}</div>
          ${xs.map(x => {
            const key = `${x},${y}`;
            const st = bnState.hits[key];
            const isSel = bnState.selectedCoord === key;
            const hasShip = shipCellsSet.has(key);
            const isAxis = (x === 0 || y === 0);
            let cls = 'bn-cell';
            if (isAxis) cls += ' on-axis';
            if (st === 'hit') cls += ' is-hit';
            else if (st === 'miss') cls += ' is-miss';
            else if (bnState.revealAll && hasShip) cls += ' is-revealed';
            if (isSel) cls += ' is-selected';
            const icon = st === 'hit' ? '💥' : (st === 'miss' ? '•' : (bnState.revealAll && hasShip ? '🚢' : (x === 0 && y === 0 ? 'O' : '')));
            return `<button type="button" class="${cls}" ${(st || bnState.finished || bnState.currentQ) ? 'disabled' : ''} onclick="selectBattleshipCoord(${x}, ${y})" title="Cibler ${fmtCoordFr(x, y)}">${icon}</button>`;
          }).join('')}
        `).join('')}
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-top:8px; font-size:0.78rem; font-weight:800;">
        <span>🚢 Navires coulés : <strong>${sunkCount} / 4</strong></span>
        <div style="display:flex; gap:5px; align-items:center;">
          <span>Tir clavier : x=</span>
          <select class="hub-select" style="padding:2px 5px; font-size:0.76rem;" onchange="bnState.targetX=Number(this.value)">${xs.map(v => `<option value="${v}" ${bnState.targetX === v ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <span>y=</span>
          <select class="hub-select" style="padding:2px 5px; font-size:0.76rem;" onchange="bnState.targetY=Number(this.value)">${ys.map(v => `<option value="${v}" ${bnState.targetY === v ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <button type="button" class="btn btn-primary" style="padding:3px 9px; font-size:0.76rem;" ${(bnState.finished || bnState.currentQ) ? 'disabled' : ''} onclick="selectBattleshipCoord(bnState.targetX, bnState.targetY)">🎯 Viser</button>
        </div>
      </div>
    </div>`;

  let rightPanel = '';
  if (bnState.finished) {
    rightPanel = `
      <div style="text-align:center; display:flex; flex-direction:column; align-items:center; gap:12px;">
        <div style="font-size:3rem;">🏆</div>
        <div style="font-size:1.25rem; font-weight:900;">${bnState.statusMsg}</div>
        ${feedbackHtml}
        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn ${bnState.awarded ? 'btn-success' : 'btn-flash'}" ${bnState.awarded ? 'disabled' : ''} onclick="awardBattleshipToScoreboard()">${bnState.awarded ? '✓ Crédité !' : '🏆 Créditer au compteur'}</button>
          <button type="button" class="btn btn-primary" onclick="resetBattleshipGame()">🔄 Nouvelle bataille</button>
        </div>
      </div>`;
  } else if (q) {
    const isOral = !!q.oralOnly;
    const optsClass = (!isOral && q.options.length > 4) ? 'duel-opts-grid opts-6' : 'duel-opts-grid';
    rightPanel = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <span class="flash-qnum-pill">🎯 Cible ${fmtCoordFr(bnState.targetX, bnState.targetY)} • ${bnState.turn === 1 ? `🔵 Îlot ${bnState.p1Ilot + 1}` : `🟣 Îlot ${bnState.p2Ilot + 1}`}</span>
        <span class="flash-cat-pill">${q.cat}</span>
      </div>
      <div class="duel-q-box" style="min-height:105px;"><div>${q.q}</div></div>
      ${isOral ? `
        ${!bnState.oralRevealed
          ? `<div style="text-align:center;"><button type="button" class="btn btn-primary" onclick="bnState.oralRevealed=true; renderBattleshipUI();">👁️ Voir la réponse</button></div>`
          : `<div style="background:#f0fdf4; border:2px solid #22c55e; border-radius:12px; padding:12px; text-align:center;">
               <div style="font-size:1.35rem; font-weight:900; color:#14532d;">${q.rawAnswer}</div>
               ${q.explain ? `<div style="font-size:0.84rem; color:#166534; margin-top:4px;">💡 ${q.explain}</div>` : ''}
             </div>
             <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
               <button type="button" class="btn btn-success" onclick="resolveBattleshipTurn(true)">✅ Juste (Feu !)</button>
               <button type="button" class="btn btn-danger" onclick="resolveBattleshipTurn(false)">❌ Faux</button>
             </div>`}`
        : (q.freeMode && typeof renderFreeAnswerBoxHtml === 'function' ? renderFreeAnswerBoxHtml({
          inputId: 'bnFreeAnsInput',
          submitJs: 'answerBattleshipFree()',
          placeholder: 'Saisis ta réponse exacte…'
        }) : `${q.freeAutoFallback ? `<div style="text-align:center;"><span class="free-auto-qcm-badge">🎯 QCM auto (question verbale)</span></div>` : ''}<div class="${optsClass}">${q.options.map((opt, idx) => `<button type="button" class="duel-opt" onclick="answerBattleship(${idx})">${opt}</button>`).join('')}</div>`)}`;
  } else {
    rightPanel = `
      <div style="text-align:center; padding:14px; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:2.3rem;">${bnState.turn === 1 ? '🔵' : '🟣'}</div>
        <div style="font-size:1.1rem; font-weight:900; color:var(--text-main);">${bnState.statusMsg}</div>
        ${feedbackHtml}
        <div style="font-size:0.84rem; color:var(--text-secondary);">
          L'élève annonce <strong>l'abscisse x puis l'ordonnée y</strong> : ex. <em>« (−2 ; 1) »</em>. S'il résout le calcul, le tir part ! <strong>Touché = +1 pt &amp; rejoue</strong>, <strong>Coulé = +2 pts</strong>.
        </div>
      </div>`;
  }

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <select class="hub-select" style="max-width:235px;" onchange="bnState.theme=this.value;">
            <optgroup label="🎯 Spécial séance">
              <option value="active_chapter" ${bnState.theme === 'active_chapter' ? 'selected' : ''}>${escapeHtml(activeChLabel)}</option>
              <option value="p1" ${bnState.theme === 'p1' ? 'selected' : ''}>📅 Automatismes P1</option>
              <option value="p2" ${bnState.theme === 'p2' ? 'selected' : ''}>📅 Automatismes P2</option>
              <option value="p3" ${bnState.theme === 'p3' ? 'selected' : ''}>📅 Automatismes P3</option>
              <option value="p4" ${bnState.theme === 'p4' ? 'selected' : ''}>📅 Automatismes P4</option>
              <option value="p5" ${bnState.theme === 'p5' ? 'selected' : ''}>📅 Automatismes P5</option>
            </optgroup>
            <optgroup label="📚 Tous les thèmes 4e (24)">
              ${DUEL_THEMES.map(t => `<option value="${t.id}" ${bnState.theme === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
            </optgroup>
          </select>
          <select class="hub-select" onchange="bnState.difficulty=Number(this.value)">
            <option value="0" ${bnState.difficulty === 0 ? 'selected' : ''}>🔀 Mixte</option>
            <option value="1" ${bnState.difficulty === 1 ? 'selected' : ''}>⭐ Découv.</option>
            <option value="2" ${bnState.difficulty === 2 ? 'selected' : ''}>⭐⭐ 4e</option>
            <option value="3" ${bnState.difficulty === 3 ? 'selected' : ''}>⭐⭐⭐ Défi</option>
          </select>
          <select class="hub-select" onchange="bnState.answerMode=this.value">
            <option value="4" ${bnState.answerMode === '4' ? 'selected' : ''}>4 choix</option>
            <option value="6" ${bnState.answerMode === '6' ? 'selected' : ''}>6 choix</option>
            <option value="free" ${bnState.answerMode === 'free' ? 'selected' : ''}>✍️ Réponse libre</option>
            <option value="oral" ${bnState.answerMode === 'oral' ? 'selected' : ''}>📝 Ardoise</option>
          </select>
          <span class="ttt-player-chip" style="background:#eff6ff; color:#1d4ed8; border:1px solid #93c5fd;">
            🔵 <strong>${bnState.p1Score}</strong> : <select class="hub-select" style="padding:2px 5px; font-size:0.75rem;" onchange="bnState.p1Ilot=Number(this.value)">${ilotOpts(bnState.p1Ilot)}</select>
          </span>
          <label class="ttt-check-pill" title="La classe joue en coopération contre l'Ordinateur !">
            <input type="checkbox" ${bnState.vsCpu ? 'checked' : ''} onchange="bnState.vsCpu=this.checked; resetBattleshipGame();">
            <span>🤖 vs Ordi</span>
          </label>
          ${bnState.vsCpu
            ? `<span class="ttt-player-chip" style="background:#f3e8ff; color:#6b21a8; border:1px solid #d8b4fe;">🤖 Ordi : <strong>${bnState.p2Score}</strong></span>`
            : `<span class="ttt-player-chip" style="background:#fdf2f8; color:#be185d; border:1px solid #f9a8d4;">🟣 <strong>${bnState.p2Score}</strong> : <select class="hub-select" style="padding:2px 5px; font-size:0.75rem;" onchange="bnState.p2Ilot=Number(this.value)">${ilotOpts(bnState.p2Ilot)}</select></span>`}
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="bnState.revealAll=!bnState.revealAll; renderBattleshipUI();">${bnState.revealAll ? '🙈 Cacher' : '👁️ Flotte'}</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="resetBattleshipGame()">↺ Nouveau</button>
        </div>
      </div>

      <div class="bn-layout">
        ${gridHtml}
        <div class="ttt-q-panel">${rightPanel}</div>
      </div>
    </div>`;
}

/* ==========================================================================
 * 5. 🧱 JEU 12 : « PYRAMIDES DE CALCUL » (RELATIFS, FRACTIONS, LITTÉRAL — TBI v135)
 * ========================================================================== */
const calcPyrTbi = {
  mode: 'relatifs',   // 'relatifs' | 'relatifs_mul' | 'fractions' | 'litteral'
  rows: 3,            // 3 | 4
  holesMode: 'up',    // 'up' | 'mixed'
  data: null,
  inputs: {},         // { 'r,c': string }
  statusMap: {},      // { 'r,c': 'ok' | 'err' }
  solved: false,
  teamIdx: 0,
  awarded: false,
  msg: ''
};

function initCalcPyrTbi() {
  calcPyrTbi.data = buildCalcPyramidData(calcPyrTbi.mode, calcPyrTbi.rows, calcPyrTbi.holesMode);
  calcPyrTbi.inputs = {};
  calcPyrTbi.statusMap = {};
  calcPyrTbi.solved = false;
  calcPyrTbi.awarded = false;
  const opWord = calcPyrTbi.data.opSign === '×' ? 'le PRODUIT (×)' : 'la SOMME (+)';
  calcPyrTbi.msg = `Chaque brique vaut ${opWord} des deux briques juste en dessous !`;
  if (gamesActiveTab === 'calcpyr') renderCalcPyrTbiUI();
}

function checkCalcPyrTbi() {
  if (!calcPyrTbi.data) return;
  const { grid, givenSet, rows, mode } = calcPyrTbi.data;
  let totalMissing = 0, okCnt = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= r; c++) {
      const k = `${r},${c}`;
      if (givenSet.has(k)) continue;
      totalMissing++;
      const inp = document.getElementById(`tbiPyrIn_${r}_${c}`);
      const val = inp ? inp.value.trim() : (calcPyrTbi.inputs[k] || '');
      calcPyrTbi.inputs[k] = val;
      const uNorm = normalizeCalcPyrAnswer(val, mode);
      const eNorm = normalizeCalcPyrAnswer(grid[r][c].text, mode);
      if (uNorm && uNorm === eNorm) {
        calcPyrTbi.statusMap[k] = 'ok';
        okCnt++;
      } else {
        calcPyrTbi.statusMap[k] = 'err';
      }
    }
  }
  if (okCnt === totalMissing) {
    calcPyrTbi.solved = true;
    calcPyrTbi.msg = `🏆 PYRAMIDE COMPLÉTÉE À 100 % (${okCnt}/${totalMissing}) ! Bravo !`;
    if (typeof playPickerWinner === 'function') playPickerWinner();
  } else {
    calcPyrTbi.msg = `🔍 ${okCnt} / ${totalMissing} briques justes : corrige les briques encadrées en rouge !`;
    if (typeof playPickerTone === 'function') playPickerTone(320, 0.1, 0.45);
  }
  renderCalcPyrTbiUI();
}

function revealOneCalcPyrHint() {
  if (!calcPyrTbi.data || calcPyrTbi.solved) return;
  const { grid, givenSet, rows } = calcPyrTbi.data;
  for (let r = rows - 1; r >= 0; r--) {
    for (let c = 0; c <= r; c++) {
      const k = `${r},${c}`;
      if (!givenSet.has(k) && calcPyrTbi.statusMap[k] !== 'ok') {
        calcPyrTbi.inputs[k] = grid[r][c].text;
        calcPyrTbi.statusMap[k] = 'ok';
        calcPyrTbi.msg = `💡 Indice révélé : la brique vaut ${grid[r][c].text}.`;
        if (typeof playPickerTone === 'function') playPickerTone(660, 0.08, 0.4);
        renderCalcPyrTbiUI();
        return;
      }
    }
  }
}

function awardCalcPyrToScoreboard() {
  if (calcPyrTbi.awarded || !calcPyrTbi.solved) return;
  const scores = ensureClassScores();
  while (scores.length <= calcPyrTbi.teamIdx) scores.push(0);
  addScoreToTeam(calcPyrTbi.teamIdx, calcPyrTbi.rows === 4 ? 3 : 2);
  calcPyrTbi.awarded = true;
  toggleScoreboard(true);
  renderCalcPyrTbiUI();
}

function renderCalcPyrTbiUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!calcPyrTbi.data) initCalcPyrTbi();
  const { grid, givenSet, rows, opSign } = calcPyrTbi.data;
  const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${calcPyrTbi.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <select class="hub-select" onchange="calcPyrTbi.mode=this.value; initCalcPyrTbi();">
            <option value="relatifs" ${calcPyrTbi.mode === 'relatifs' ? 'selected' : ''}>± Relatifs (Somme +)</option>
            <option value="relatifs_mul" ${calcPyrTbi.mode === 'relatifs_mul' ? 'selected' : ''}>± Relatifs (Produit ×)</option>
            <option value="fractions" ${calcPyrTbi.mode === 'fractions' ? 'selected' : ''}>🍰 Fractions (Somme +)</option>
            <option value="litteral" ${calcPyrTbi.mode === 'litteral' ? 'selected' : ''}>🔤 Calcul littéral (Somme +)</option>
          </select>
          <select class="hub-select" onchange="calcPyrTbi.rows=Number(this.value); initCalcPyrTbi();">
            <option value="3" ${calcPyrTbi.rows === 3 ? 'selected' : ''}>3 étages (6 briques)</option>
            <option value="4" ${calcPyrTbi.rows === 4 ? 'selected' : ''}>4 étages (10 briques)</option>
          </select>
          <select class="hub-select" onchange="calcPyrTbi.holesMode=this.value; initCalcPyrTbi();">
            <option value="up" ${calcPyrTbi.holesMode === 'up' ? 'selected' : ''}>⬆️ Montante (base donnée)</option>
            <option value="mixed" ${calcPyrTbi.holesMode === 'mixed' ? 'selected' : ''}>↕️ À trous (monter &amp; redescendre)</option>
          </select>
          <select class="hub-select" onchange="calcPyrTbi.teamIdx=Number(this.value)">${ilotOpts}</select>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" ${calcPyrTbi.solved ? 'disabled' : ''} onclick="revealOneCalcPyrHint()">💡 1 Indice</button>
          <button type="button" class="btn btn-primary" onclick="initCalcPyrTbi()">🎲 Nouvelle pyramide</button>
        </div>
      </div>

      <div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:18px; padding:22px 16px; display:flex; flex-direction:column; align-items:center; gap:14px;">
        <div style="font-size:0.94rem; font-weight:800; color:${calcPyrTbi.solved ? '#15803d' : '#334155'}; text-align:center;">
          <span class="flash-cat-pill" style="margin-right:8px;">Règle : brique = Gauche <strong>${opSign}</strong> Droite</span> ${calcPyrTbi.msg}
        </div>

        <div class="calcpyr-stack">
          ${grid.map((row, r) => `
            <div class="calcpyr-row">
              ${row.map((cell, c) => {
                const k = `${r},${c}`;
                if (givenSet.has(k)) {
                  return `<div class="calcpyr-brick given">${escapeHtml(cell.text)}</div>`;
                }
                const st = calcPyrTbi.statusMap[k] || '';
                const val = calcPyrTbi.inputs[k] || '';
                return `<div class="calcpyr-brick edit ${st}">
                  <input type="text" id="tbiPyrIn_${r}_${c}" class="calcpyr-input" value="${escapeHtml(val)}" placeholder="?" oninput="calcPyrTbi.inputs['${k}']=this.value" onkeydown="if(event.key==='Enter') checkCalcPyrTbi();">
                </div>`;
              }).join('')}
            </div>`).join('')}
        </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
          ${!calcPyrTbi.solved
            ? `<button type="button" class="btn btn-success" style="padding:11px 24px; font-size:1rem;" onclick="checkCalcPyrTbi()">✅ Vérifier la pyramide</button>`
            : `<button type="button" class="btn ${calcPyrTbi.awarded ? 'btn-success' : 'btn-flash'}" ${calcPyrTbi.awarded ? 'disabled' : ''} onclick="awardCalcPyrToScoreboard()">${calcPyrTbi.awarded ? '✓ Crédité !' : `🏆 +${calcPyrTbi.rows === 4 ? 3 : 2} pts à Îlot ${calcPyrTbi.teamIdx + 1}`}</button>
               <button type="button" class="btn btn-primary" onclick="initCalcPyrTbi()">🎲 Rejouer</button>`}
        </div>
      </div>
    </div>`;
}

/* ==================== MODE PROJECTION TBI 3 MIN — CEINTURES DE CALCUL (v197) ==================== */
const beltProjState = {
  subject: 'A',
  showAns: false,
  revealedSet: new Set(),
  remSec: 180,
  running: false,
  timer: null
};

function getActiveBeltMeta() { return findAnyTbiBelt(beltsTbiState.beltId); }
function getActiveBeltDurSec() { return getActiveBeltMeta().durationSec || 180; }

function formatBeltClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function stopBeltTbiTimer() {
  if (beltProjState.timer) {
    clearInterval(beltProjState.timer);
    beltProjState.timer = null;
  }
  beltProjState.running = false;
}

function toggleBeltTbiTimer() {
  if (beltProjState.running) {
    stopBeltTbiTimer();
    renderBeltTbiProjection();
    return;
  }
  if (beltProjState.remSec <= 0) beltProjState.remSec = getActiveBeltDurSec();
  beltProjState.running = true;
  beltProjState.timer = setInterval(() => {
    beltProjState.remSec = Math.max(0, beltProjState.remSec - 1);
    const clk = document.getElementById('beltTbiClockDisplay');
    if (clk) {
      clk.textContent = formatBeltClock(beltProjState.remSec);
      clk.style.color = beltProjState.remSec <= 30 ? '#fca5a5' : '#fde047';
    }
    if (beltProjState.remSec <= 0) {
      stopBeltTbiTimer();
      try { if (typeof playBip === 'function') playBip(880, 0.25); } catch (e) {}
      renderBeltTbiProjection();
    }
  }, 1000);
  renderBeltTbiProjection();
}

function resetBeltTbiTimer() {
  stopBeltTbiTimer();
  beltProjState.remSec = getActiveBeltDurSec();
  renderBeltTbiProjection();
}

function openBeltTbiProjection(subj) {
  if (subj === 'A' || subj === 'B') beltProjState.subject = subj;
  if (!beltsTbiState.subjectA.length) regenerateBeltsPreview();
  stopBeltTbiTimer();
  beltProjState.remSec = getActiveBeltDurSec();
  beltProjState.showAns = false;
  beltProjState.revealedSet = new Set();

  let ov = document.getElementById('beltTbiOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'beltTbiOverlay';
    ov.className = 'flash-overlay';
    ov.style.zIndex = '430';
    document.body.appendChild(ov);
  }
  renderBeltTbiProjection();
  ov.classList.add('open');
}

function closeBeltTbiProjection() {
  stopBeltTbiTimer();
  const ov = document.getElementById('beltTbiOverlay');
  if (ov) ov.classList.remove('open');
}

function toggleBeltTbiItemAns(idx) {
  if (beltProjState.revealedSet.has(idx)) beltProjState.revealedSet.delete(idx);
  else beltProjState.revealedSet.add(idx);
  renderBeltTbiProjection();
}

function regenBeltTbiProjection() {
  stopBeltTbiTimer();
  beltProjState.remSec = getActiveBeltDurSec();
  beltProjState.showAns = false;
  beltProjState.revealedSet = new Set();
  regenerateBeltsPreview();
  renderBeltTbiProjection();
}

function renderBeltTbiProjection() {
  const ov = document.getElementById('beltTbiOverlay');
  if (!ov) return;
  const belt = findAnyTbiBelt(beltsTbiState.beltId);
  const uBelt = belt;
  const list = beltProjState.subject === 'B' ? beltsTbiState.subjectB : beltsTbiState.subjectA;
  const expired = beltProjState.remSec <= 0;

  ov.innerHTML = `
    <header class="flash-topbar" style="border-bottom:4px solid ${belt.border};">
      <div class="flash-topbar-title" style="flex-wrap:wrap; gap:10px;">
        <span>${belt.emoji} <strong>${belt.name}</strong> — Projection TBI</span>
        <div style="display:inline-flex; background:rgba(255,255,255,0.14); padding:3px; border-radius:9px; gap:3px;">
          <button type="button" onclick="beltProjState.subject='A'; beltProjState.revealedSet=new Set(); renderBeltTbiProjection();" style="border:none; border-radius:6px; padding:4px 10px; font-size:0.8rem; font-weight:800; cursor:pointer; background:${beltProjState.subject === 'A' ? '#ffffff' : 'transparent'}; color:${beltProjState.subject === 'A' ? '#0f172a' : '#e2e8f0'};">📘 Sujet A</button>
          <button type="button" onclick="beltProjState.subject='B'; beltProjState.revealedSet=new Set(); renderBeltTbiProjection();" style="border:none; border-radius:6px; padding:4px 10px; font-size:0.8rem; font-weight:800; cursor:pointer; background:${beltProjState.subject === 'B' ? '#ffffff' : 'transparent'}; color:${beltProjState.subject === 'B' ? '#0f172a' : '#e2e8f0'};">📗 Sujet B</button>
        </div>
        <span style="display:inline-flex; align-items:center; gap:6px; background:rgba(15,23,42,0.55); border:1.5px solid rgba(255,255,255,0.28); padding:4px 12px; border-radius:999px; font-family:monospace; font-size:1.25rem; font-weight:900; color:${beltProjState.remSec <= 30 ? '#fca5a5' : '#fde047'};">
          ⏳ <span id="beltTbiClockDisplay">${formatBeltClock(beltProjState.remSec)}</span>
        </span>
      </div>
      <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
        <button type="button" class="btn ${beltProjState.running ? 'btn-secondary' : 'btn-success'}" onclick="toggleBeltTbiTimer()">${beltProjState.running ? '⏸ Pause' : `▶ Démarrer ${(typeof window.formatBeltDurLabel === 'function') ? window.formatBeltDurLabel(getActiveBeltDurSec()) : formatBeltClock(getActiveBeltDurSec())}`}</button>
        <button type="button" class="btn btn-ghost" onclick="resetBeltTbiTimer()" title="Remettre le chrono au départ">↺ ${formatBeltClock(getActiveBeltDurSec())}</button>
        <button type="button" class="btn btn-primary" onclick="beltProjState.showAns=!beltProjState.showAns; renderBeltTbiProjection();">${beltProjState.showAns ? '🙈 Masquer corrigé' : '👁️ Corrigé TBI'}</button>
        <button type="button" class="btn btn-ghost" onclick="regenBeltTbiProjection()" title="Tirer 10 nouvelles questions">🎲 Nouveau</button>
        <button type="button" class="btn btn-pdf" onclick="closeBeltTbiProjection()">✕ Fermer</button>
      </div>
    </header>
    <div class="flash-body" style="padding:18px 22px 28px; width:100%;">
      <div style="width:100%; max-width:1180px; display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:var(--bg-card, #ffffff); border:2px solid ${belt.border}; border-radius:14px; padding:10px 16px;">
          <div style="font-size:0.96rem; font-weight:800; color:var(--text-main, #0f172a);">${uBelt.desc}</div>
          <div style="font-size:0.86rem; font-weight:900; color:${belt.color};">🚫 Sans calculatrice • 🎯 Validée dès ${uBelt.passScore || 8} / ${uBelt.nbQ || 10}</div>
        </div>
        ${expired ? `<div style="background:#dc2626; color:#ffffff; padding:12px 18px; border-radius:14px; font-size:1.15rem; font-weight:900; text-align:center;">⏰ TEMPS ÉCOULÉ ! Posez les stylos, on passe à la correction.</div>` : ''}
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(380px, 1fr)); gap:12px;">
          ${list.map((it, idx) => {
            const show = beltProjState.showAns || beltProjState.revealedSet.has(idx);
            return `
              <div onclick="toggleBeltTbiItemAns(${idx})" title="Cliquer pour révéler/masquer cette réponse" style="cursor:pointer; background:var(--bg-card, #ffffff); border:2px solid ${show ? '#16a34a' : 'var(--border-color, #cbd5e1)'}; border-radius:14px; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px; box-shadow:var(--shadow-sm);">
                <div style="display:flex; align-items:center; gap:12px; font-size:1.28rem; font-weight:700; color:var(--text-main, #0f172a); line-height:1.45;">
                  <span style="min-width:34px; height:34px; border-radius:50%; background:${belt.color}; color:#ffffff; display:inline-flex; align-items:center; justify-content:center; font-size:0.95rem; font-weight:900; flex-shrink:0;">${idx + 1}</span>
                  <span>${it.q}</span>
                </div>
                ${show ? `<span style="background:#dcfce7; color:#14532d; border:1.5px solid #16a34a; border-radius:10px; padding:5px 12px; font-size:1.15rem; font-weight:900; white-space:nowrap;">${it.a}</span>` : `<span style="font-size:0.78rem; color:var(--text-muted, #94a3b8); font-weight:800; white-space:nowrap;">👁️</span>`}
              </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const ov = document.getElementById('beltTbiOverlay');
    if (ov && ov.classList.contains('open')) closeBeltTbiProjection();
  }
});


/* ==================== SUIVI DES CEINTURES & 3 DAN PAR CLASSE (PROF — v201) ==================== */
const BELTS_TRACKER_KEY = 'ph_maths4e_belts_tracker_v1';

function loadBeltsClassTracker() {
  try {
    const raw = localStorage.getItem(BELTS_TRACKER_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') return p;
    }
  } catch (e) {}
  return {};
}

function saveBeltsClassTracker(data) {
  try { localStorage.setItem(BELTS_TRACKER_KEY, JSON.stringify(data || {})); } catch (e) {}
}

function getTrackerClassAndStudents() {
  const cls = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass() : { id: 'default', name: '4e', students: [] };
  const cid = cls.id || cls.name || 'default';
  const baseStudents = Array.isArray(cls.students) ? cls.students.map(s => (typeof s === 'string' ? s : (s && s.name) || '')).filter(Boolean) : [];
  const data = loadBeltsClassTracker();
  const extra = (data[cid] && Array.isArray(data[cid]._extraStudents)) ? data[cid]._extraStudents : [];
  const merged = Array.from(new Set([...baseStudents, ...extra]));
  return { cls, cid, students: merged, data };
}

function toggleStudentBeltTrack(studentName, beltId) {
  const { cid, data } = getTrackerClassAndStudents();
  if (!data[cid]) data[cid] = {};
  if (!data[cid][studentName]) data[cid][studentName] = {};
  if (data[cid][studentName][beltId]) delete data[cid][studentName][beltId];
  else data[cid][studentName][beltId] = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  saveBeltsClassTracker(data);
  renderBeltsClassTracker();
}

function addQuickStudentToBeltTracker() {
  const inp = document.getElementById('beltTrackerAddInp');
  const name = inp ? inp.value.trim() : '';
  if (!name) return;
  const { cid, data } = getTrackerClassAndStudents();
  if (!data[cid]) data[cid] = {};
  if (!Array.isArray(data[cid]._extraStudents)) data[cid]._extraStudents = [];
  if (!data[cid]._extraStudents.includes(name)) data[cid]._extraStudents.push(name);
  saveBeltsClassTracker(data);
  if (inp) inp.value = '';
  renderBeltsClassTracker();
}

function openBeltsClassTrackerModal() {
  let ov = document.getElementById('beltsTrackerOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'beltsTrackerOverlay';
    ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:455; background:rgba(15,23,42,0.8); align-items:center; justify-content:center; padding:12px;';
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
    document.body.appendChild(ov);
  }
  renderBeltsClassTracker();
  ov.style.display = 'flex';
}

function renderBeltsClassTracker() {
  const ov = document.getElementById('beltsTrackerOverlay');
  if (!ov) return;
  const { cls, cid, students, data } = getTrackerClassAndStudents();
  const belts = getTbiBeltsForLevel(beltsTrackerLevel);
  const trackerLvls = (window.BELT_LEVELS_META && window.BELT_LEVELS_META.length) ? window.BELT_LEVELS_META : [{ id: '4e', label: '4e', icon: '📕' }];
  const clsMap = data[cid] || {};
  let totalValid = 0;
  students.forEach(st => {
    const m = clsMap[st] || {};
    belts.forEach(b => { if (m[b.id]) totalValid++; });
  });
  const avg = students.length ? (totalValid / students.length).toFixed(1) : '0';

  ov.innerHTML = `
    <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:1080px; width:100%; max-height:92vh; overflow:hidden; padding:16px 18px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
        <div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:1.08rem;">🏅 Suivi des Ceintures (${escapeHtml((trackerLvls.find(l => l.id === beltsTrackerLevel) || { label: '4e' }).label)}) — Classe ${escapeHtml(cls.name || '4e')}</strong>
            <select class="hub-select" style="padding:3px 8px; font-size:0.78rem; font-weight:900;" onchange="beltsTrackerLevel=this.value; renderBeltsClassTracker();">
              ${trackerLvls.map(lv => `<option value="${lv.id}" ${lv.id === beltsTrackerLevel ? 'selected' : ''}>${lv.icon} Niveau ${lv.label}</option>`).join('')}
            </select>
          </div>
          <div style="font-size:0.78rem; color:#475569; font-weight:700;">${students.length} élève(s) • Moyenne : <strong>${avg} / ${belts.length}</strong> paliers validés • Clique sur une case pour valider/retirer une ceinture.</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="font-size:0.8rem;" onclick="window.openCloudSyncModal && window.openCloudSyncModal('dash')">☁️ Sync Cloud</button>
          <button type="button" class="btn btn-success" style="font-size:0.8rem;" onclick="openCollectiveBeltGaugeTbi()">🤝 Projeter la Jauge Collective TBI</button>
          <button type="button" class="btn btn-primary" style="font-size:0.8rem;" onclick="printBeltsClassTrackerPdf()">🖨️ Imprimer la grille</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 11px;" onclick="document.getElementById('beltsTrackerOverlay').style.display='none'">✕</button>
        </div>
      </div>

      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; background:#fffbeb; border:1.5px solid #fcd34d; border-radius:10px; padding:8px 11px;">
        <strong style="font-size:0.8rem; color:#92400e;">🤝 Objectif collectif :</strong>
        <input type="number" id="beltCollectiveGoalInp" class="hub-input" style="width:72px; padding:4px 7px; font-size:0.82rem; font-weight:800;" min="5" max="500" value="${Math.max(5, Number(clsMap._collectiveGoal) || Math.max(20, students.length * 3))}" onchange="updateCollectiveBeltSettings()">
        <span style="font-size:0.78rem; font-weight:700; color:#78350f;">ceintures → Récompense :</span>
        <input type="text" id="beltCollectiveRewardInp" class="hub-input" style="flex:1; min-width:180px; padding:4px 8px; font-size:0.82rem;" value="${escapeHtml(clsMap._collectiveReward || 'Séance Jeux Maths / Défi Escape Game')}" onchange="updateCollectiveBeltSettings()">
        <span style="font-size:0.78rem; font-weight:900; color:#15803d;">(${totalValid} / ${Math.max(5, Number(clsMap._collectiveGoal) || Math.max(20, students.length * 3))})</span>
      </div>

      <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
        <input type="text" id="beltTrackerAddInp" class="hub-input" style="flex:1; min-width:180px; max-width:280px; padding:6px 10px; font-size:0.84rem;" placeholder="Ajouter un élève (ex : Lucas M.)" onkeydown="if(event.key==='Enter') addQuickStudentToBeltTracker();">
        <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.8rem;" onclick="addQuickStudentToBeltTracker()">+ Ajouter</button>
        <span style="font-size:0.75rem; color:#64748b; font-weight:600;">Astuce : les élèves de ta classe active (Réglages → Classes) apparaissent automatiquement ici.</span>
      </div>

      <div style="overflow:auto; flex:1; border:1px solid #e2e8f0; border-radius:10px;">
        ${students.length ? `
          <table style="width:100%; border-collapse:collapse; font-size:0.78rem;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th style="text-align:left; padding:7px 10px; border-bottom:1.5px solid #cbd5e1; position:sticky; left:0; background:#f1f5f9;">Élève</th>
                ${belts.map(b => `<th style="padding:6px 4px; border-bottom:1.5px solid #cbd5e1; text-align:center; white-space:nowrap;" title="${escapeHtml(b.name)}">${b.emoji}<br><span style="font-size:0.65rem;">${escapeHtml((b.shortName || b.name).replace('Ceinture ', ''))}</span></th>`).join('')}
                <th style="padding:6px 8px; border-bottom:1.5px solid #cbd5e1; text-align:center;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${students.map(st => {
                const m = clsMap[st] || {};
                const cnt = belts.filter(b => !!m[b.id]).length;
                const pct = Math.round((cnt / belts.length) * 100);
                return `
                  <tr style="border-bottom:1px solid #e2e8f0;">
                    <td style="padding:6px 10px; font-weight:800; white-space:nowrap;">${escapeHtml(st)}</td>
                    ${belts.map(b => {
                      const dt = m[b.id];
                      return `<td style="text-align:center; padding:4px;">
                        <button type="button" onclick="toggleStudentBeltTrack('${escapeHtml(st).replace(/'/g, "\\'")}', '${b.id}')" title="${dt ? 'Validée le ' + dt : 'Cliquer pour valider'}" style="width:32px; height:28px; border-radius:7px; border:1.5px solid ${dt ? b.border : '#cbd5e1'}; background:${dt ? b.bg : 'transparent'}; cursor:pointer; font-size:0.85rem; font-weight:900;">${dt ? '✅' : '·'}</button>
                      </td>`;
                    }).join('')}
                    <td style="padding:6px 8px; text-align:center; font-weight:900; white-space:nowrap;">
                      ${cnt}/${belts.length} <span style="font-size:0.68rem; color:#64748b;">(${pct}%)</span>
                    </td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        ` : `<div style="padding:24px; text-align:center; color:#64748b; font-weight:700;">Aucun élève dans la classe active. Ajoute un élève ci-dessus ou importe ta classe dans ⚙️ Réglages → Classes.</div>`}
      </div>
    </div>`;
}

function printBeltsClassTrackerPdf() {
  const { cls, cid, students, data } = getTrackerClassAndStudents();
  const belts = getTbiBeltsForLevel(beltsTrackerLevel);
  const clsMap = data[cid] || {};
  const css = `
    @page { size: A4 landscape; margin: 8mm; }
    body { font-family: Arial, sans-serif; font-size: 8.5pt; color: #0f172a; margin: 0; }
    h1 { font-size: 12pt; margin: 0 0 8px 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #94a3b8; padding: 4px 5px; text-align: center; }
    th { background: #f1f5f9; font-size: 7.8pt; }
    td.nm { text-align: left; font-weight: 700; }
  `;
  const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
  const html = `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:8px;">
      <h1 style="margin:0;">🏅 Grille de suivi — Ceintures &amp; 3 DAN (${escapeHtml(cls.name || '4e')})</h1>
      <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:17mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
    </div>
    <table>
      <thead><tr><th>Élève</th>${belts.map(b => `<th>${b.emoji} ${escapeHtml((b.shortName || b.name).replace('Ceinture ', ''))}</th>`).join('')}<th>Total</th></tr></thead>
      <tbody>
        ${students.map(st => {
          const m = clsMap[st] || {};
          const cnt = belts.filter(b => !!m[b.id]).length;
          return `<tr><td class="nm">${escapeHtml(st)}</td>${belts.map(b => `<td>${m[b.id] ? '✓ ' + m[b.id] : ''}</td>`).join('')}<td><strong>${cnt}/${belts.length}</strong></td></tr>`;
        }).join('')}
      </tbody>
    </table>`;
  const win = window.open('', '_blank', 'width=1020,height=740');
  if (!win) return;
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Suivi Ceintures ${escapeHtml(cls.name || '4e')}</title><style>${css}</style></head><body>${html}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 450);
}

window.openBeltsClassTrackerModal = openBeltsClassTrackerModal;
window.toggleStudentBeltTrack = toggleStudentBeltTrack;
window.addQuickStudentToBeltTracker = addQuickStudentToBeltTracker;
window.printBeltsClassTrackerPdf = printBeltsClassTrackerPdf;


/* ==================== JAUGE COLLECTIVE DE CLASSE AU TBI (v204) ==================== */
function updateCollectiveBeltSettings() {
  const { cid, data } = getTrackerClassAndStudents();
  if (!data[cid]) data[cid] = {};
  const gInp = document.getElementById('beltCollectiveGoalInp');
  const rInp = document.getElementById('beltCollectiveRewardInp');
  if (gInp) data[cid]._collectiveGoal = Math.max(5, Math.min(500, parseInt(gInp.value, 10) || 40));
  if (rInp) data[cid]._collectiveReward = rInp.value.trim() || 'Séance Jeux Maths / Défi Escape Game';
  saveBeltsClassTracker(data);
  renderBeltsClassTracker();
}

function openCollectiveBeltGaugeTbi() {
  let ov = document.getElementById('collectiveBeltGaugeOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'collectiveBeltGaugeOverlay';
    ov.className = 'flash-overlay';
    ov.style.zIndex = '465';
    document.body.appendChild(ov);
  }
  renderCollectiveBeltGaugeTbi();
  ov.classList.add('open');
}

function closeCollectiveBeltGaugeTbi() {
  const ov = document.getElementById('collectiveBeltGaugeOverlay');
  if (ov) ov.classList.remove('open');
}

function renderCollectiveBeltGaugeTbi() {
  const ov = document.getElementById('collectiveBeltGaugeOverlay');
  if (!ov) return;
  const { cls, cid, students, data } = getTrackerClassAndStudents();
  const belts = (window.CALC_BELTS_UNIFIED && window.CALC_BELTS_UNIFIED.length) ? window.CALC_BELTS_UNIFIED : CALC_BELTS;
  const allKnownBelts = (window.PH_BELT_LEVELS && window.PH_BELT_LEVELS.getAllBelts) ? window.PH_BELT_LEVELS.getAllBelts() : belts;
  const clsMap = data[cid] || {};
  const goal = Math.max(5, Number(clsMap._collectiveGoal) || Math.max(20, students.length * 3));
  const reward = clsMap._collectiveReward || 'Séance Jeux Maths / Défi Escape Game';

  let totalValid = 0;
  const beltCounts = {};
  belts.forEach(b => { beltCounts[b.id] = 0; });
  students.forEach(st => {
    const m = clsMap[st] || {};
    allKnownBelts.forEach(b => {
      if (m[b.id]) {
        totalValid++;
        if (beltCounts[b.id] !== undefined) beltCounts[b.id] = (beltCounts[b.id] || 0) + 1;
      }
    });
  });

  const effortBonus = Math.max(0, Number(clsMap._collectiveEffortBonus) || 0);
  const effortDetail = clsMap._collectiveEffortDetail || {};
  const totalWithEffort = totalValid + effortBonus;
  const pct = Math.min(100, Math.round((totalWithEffort / goal) * 100));
  const remaining = Math.max(0, goal - totalWithEffort);
  const steps = [
    { p: 25, label: '25 % • Échauffement' },
    { p: 50, label: '50 % • Mi-parcours' },
    { p: 75, label: '75 % • Sprint final' },
    { p: 100, label: '100 % • Récompense !' }
  ];

  ov.innerHTML = `
    <header class="flash-topbar" style="border-bottom:4px solid #f59e0b;">
      <div class="flash-topbar-title">
        <span>🤝 <strong>Objectif Collectif de Classe</strong> — ${escapeHtml(cls.name || '4e')}</span>
      </div>
      <div style="display:flex; gap:8px; align-items:center;">
        <button type="button" class="btn btn-secondary" style="background:#fef3c7; color:#92400e; border-color:#f59e0b;" onclick="closeCollectiveBeltGaugeTbi(); window.openInterClassChallengeTbi && window.openInterClassChallengeTbi();">🏆 Défi Inter-Classes</button>
        <button type="button" class="btn btn-secondary" onclick="closeCollectiveBeltGaugeTbi(); openBeltsClassTrackerModal();">🏅 Modifier la grille</button>
        <button type="button" class="btn btn-pdf" onclick="closeCollectiveBeltGaugeTbi()">✕ Fermer</button>
      </div>
    </header>
    <div class="flash-body" style="padding:22px 26px; width:100%;">
      <div style="width:100%; max-width:1060px; display:flex; flex-direction:column; gap:18px;">
        <div style="background:var(--bg-card, #ffffff); border:2.5px solid #f59e0b; border-radius:20px; padding:22px 26px; box-shadow:0 16px 40px rgba(0,0,0,0.25); display:flex; flex-direction:column; gap:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
            <div>
              <div style="font-size:0.86rem; font-weight:900; text-transform:uppercase; letter-spacing:0.06em; color:#b45309;">🎁 Récompense collective à débloquer</div>
              <div style="font-size:1.55rem; font-weight:900; color:var(--text-main, #0f172a); margin-top:2px;">${escapeHtml(reward)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:2.4rem; font-weight:900; color:#15803d; line-height:1;">${totalWithEffort} <span style="font-size:1.25rem; color:#64748b;">/ ${goal}</span></div>
              <div style="font-size:0.84rem; font-weight:800; color:#475569; margin-top:3px;">
                ${effortBonus > 0 ? `<span style="color:#4f46e5;">(${totalValid} ceintures + ${effortBonus} pts d’effort collectif : 🔥 ${effortDetail.dailyDays || 0} défis, 🛠️ ${effortDetail.bugsRepaired || 0} bugs réparés)</span><br>` : ''}
                ${remaining === 0 ? '🎉 OBJECTIF ATTEINT ENSEMBLE !' : `Plus que <strong>${remaining}</strong> point${remaining > 1 ? 's' : ''} ensemble !`}
              </div>
            </div>
          </div>

          <div style="position:relative; height:34px; background:#e2e8f0; border-radius:999px; overflow:hidden; border:2px solid #cbd5e1;">
            <div style="height:100%; width:${pct}%; background:linear-gradient(90deg, #22c55e 0%, #3b82f6 55%, #f59e0b 100%); transition:width 0.5s ease; display:flex; align-items:center; justify-content:flex-end; padding-right:12px; color:#ffffff; font-weight:900; font-size:1rem;">
              ${pct >= 12 ? `${pct} %` : ''}
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px;">
            ${steps.map(st => {
              const reached = pct >= st.p;
              return `<div style="padding:8px 10px; border-radius:10px; text-align:center; font-size:0.82rem; font-weight:900; border:1.5px solid ${reached ? '#16a34a' : '#cbd5e1'}; background:${reached ? '#dcfce7' : '#f8fafc'}; color:${reached ? '#14532d' : '#64748b'};">
                ${reached ? '✅' : '🔒'} ${st.label}
              </div>`;
            }).join('')}
          </div>
        </div>

        <div style="background:var(--bg-card, #ffffff); border:1.5px solid var(--border-color, #cbd5e1); border-radius:16px; padding:16px 20px;">
          <div style="font-size:0.92rem; font-weight:900; color:var(--text-main, #0f172a); margin-bottom:10px;">🥋 Répartition des ceintures validées par la classe (${students.length} élèves)</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(110px, 1fr)); gap:8px;">
            ${belts.map(b => `
              <div style="border:1.5px solid ${b.border}; background:${b.bg}; border-radius:12px; padding:8px 10px; text-align:center;">
                <div style="font-size:1.25rem;">${b.emoji}</div>
                <div style="font-size:0.75rem; font-weight:900; color:${b.color};">${escapeHtml((b.shortName || b.name).replace('Ceinture ', ''))}</div>
                <div style="font-size:1.15rem; font-weight:900; color:#0f172a; margin-top:2px;">${beltCounts[b.id] || 0}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
}

window.updateCollectiveBeltSettings = updateCollectiveBeltSettings;
window.openCollectiveBeltGaugeTbi = openCollectiveBeltGaugeTbi;
window.closeCollectiveBeltGaugeTbi = closeCollectiveBeltGaugeTbi;

window.selectBeltTbiLevel = selectBeltTbiLevel;
