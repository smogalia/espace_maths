/* ==========================================================================
 * LABO D'ANIMATIONS VISUELLES — 18 MODULES (100 % PROGRAMME 4e — v136)
 * Partagé entre index.html (TBI Enseignant) et eleves.html (Portail Élèves)
 * ========================================================================== */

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

function mapChapterToVLabTab(chId) {
  if (chId === 'calcul-litteral-equations') return 'equations';
  if (chId === 'modeles-en-barres') return 'barres';
  if (chId === 'nombres-relatifs') return 'relatifs';
  if (chId === 'puissances') return 'pow10';
  if (chId === 'fractions') return 'fractions';
  if (chId === 'pythagore') return 'pythagore';
  if (chId === 'thales') return 'thales';
  if (chId === 'produit-en-croix' || chId === 'grandeurs-composees') return 'prop';
  if (chId === 'notion-fonction') return 'fonctions';
  if (chId === 'cosinus') return 'cosinus';
  if (chId === 'transformations') return 'transfo';
  if (chId === 'statistiques') return 'stats';
  if (chId === 'probabilites') return 'probas';
  if (chId === 'espace-volumes') return 'volumes';
  if (chId === 'arithmetique') return 'eratosthene';
  if (chId === 'milieux-cercle-circonscrit' || chId === 'triangles-egaux') return 'cercle';
  if (chId === 'pensee-informatique-scratch') return 'scratch';
  return '';
}

function openVisualLab(forceTab = null) {
  let target = forceTab;
  if (!target) {
    const chId = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : '';
    target = mapChapterToVLabTab(chId) || vlabTab || 'equations';
  }
  vlabTab = target;
  const m = document.getElementById('visualLabModal');
  if (m) m.classList.add('open');
  switchVisualLabTab(target);
}

function openVisualLabForChapter(chId) {
  openVisualLab(mapChapterToVLabTab(chId) || 'equations');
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
  else if (vlabTab === 'tableur' && typeof renderVLabTableur === 'function') renderVLabTableur();
  else if (vlabTab === 'conversions' && typeof renderVLabConversions === 'function') renderVLabConversions();
  else if (vlabTab === 'droite' && typeof renderVLabDroite === 'function') renderVLabDroite();
  else if (vlabTab === 'diagrammes' && typeof renderVLabDiagrammes === 'function') renderVLabDiagrammes();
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
  if (typeof playPickerTone === 'function') playPickerTone(540, 0.08, 0.4);
  renderVLabFonctions();
}

function vlabFuncSetY(y) {
  vlabState.fonctions.mode = 'antecedent';
  vlabState.fonctions.yVal = Number(y);
  if (typeof playPickerTone === 'function') playPickerTone(620, 0.08, 0.4);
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
  if (st.step === 3) if (typeof playPickerWinner === 'function') playPickerWinner();
  else if (typeof playPickerTone === 'function') playPickerTone(440 + st.step * 110, 0.09, 0.45);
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
  if (st.step === 2) if (typeof playPickerWinner === 'function') playPickerWinner();
  else if (typeof playPickerTone === 'function') playPickerTone(480 + st.step * 120, 0.09, 0.45);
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
  if (st.step === maxS) if (typeof playPickerWinner === 'function') playPickerWinner();
  else if (typeof playPickerTone === 'function') playPickerTone(420 + st.step * 90, 0.08, 0.45);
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
  if (st.step === 2) if (typeof playPickerWinner === 'function') playPickerWinner();
  else if (typeof playPickerTone === 'function') playPickerTone(460 + st.step * 120, 0.09, 0.45);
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
  if (st.step === 3) if (typeof playPickerWinner === 'function') playPickerWinner();
  else if (typeof playPickerTone === 'function') playPickerTone(440 + st.step * 100, 0.08, 0.45);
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
  if (st.step === 2) if (typeof playPickerWinner === 'function') playPickerWinner();
  else if (typeof playPickerTone === 'function') playPickerTone(460 + st.step * 120, 0.08, 0.45);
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
  if (count === 1) if (typeof playPickerTone === 'function') playPickerTone(st.lastColor === 'red' ? 620 : 440, 0.08, 0.45);
  else if (typeof playPickerWinner === 'function') playPickerWinner();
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
