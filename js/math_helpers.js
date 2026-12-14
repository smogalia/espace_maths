/* ==================== SÉCURITÉ HTML, RECHERCHE SANS ACCENTS & MATHML->CANVAS ==================== */
function escapeHtml(str) {
  return String(str === null || str === undefined ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normSearch(str) {
  return String(str === null || str === undefined ? '' : str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function mathMLNodeToCanvasHtml(node) {
  if (!node) return '';
  if (node.nodeType === 3) return escapeHtml(node.textContent || '');
  if (node.nodeType !== 1) return '';
  const tag = node.tagName.toLowerCase();
  const kids = Array.from(node.childNodes);
  const elKids = kids.filter(n => n.nodeType === 1);
  if (tag === 'mfrac' && elKids.length >= 2) {
    return `<span class="frac"><span class="num">${mathMLNodeToCanvasHtml(elKids[0])}</span><span class="den">${mathMLNodeToCanvasHtml(elKids[1])}</span></span>`;
  }
  if (tag === 'msqrt') {
    const inner = kids.map(mathMLNodeToCanvasHtml).join('');
    return `<span class="sqrt-cv"><span class="sqrt-cv-sym">√</span><span class="sqrt-cv-rad">${inner}</span></span>`;
  }
  if (tag === 'msup' && elKids.length >= 2) {
    return `${mathMLNodeToCanvasHtml(elKids[0])}<sup>${mathMLNodeToCanvasHtml(elKids[1])}</sup>`;
  }
  if (tag === 'mi') {
    const txt = escapeHtml(node.textContent || '');
    return node.classList.contains('math-x') ? `<span class="x-var">${txt}</span>` : `<em>${txt}</em>`;
  }
  if (tag === 'mn' || tag === 'mo' || tag === 'mtext') {
    return escapeHtml(node.textContent || '');
  }
  return kids.map(mathMLNodeToCanvasHtml).join('');
}

function convertMathMLForCanvas(rootEl) {
  if (!rootEl) return;
  const maths = Array.from(rootEl.querySelectorAll('math'));
  maths.forEach(mEl => {
    const wrap = document.createElement('span');
    wrap.className = 'math-cv-wrap';
    wrap.innerHTML = mathMLNodeToCanvasHtml(mEl);
    mEl.replaceWith(wrap);
  });
}

/* ==================== HELPERS MATHÉMATIQUES & SVG ==================== */
function toMathMLNodes(input) {
  let s = String(input === null || input === undefined ? '' : input).trim();
  if (!s) return '<mtext></mtext>';
  s = s.replace(/<math[^>]*>([\s\S]*?)<\/math>/gi, '$1');

  const mTokens = [];
  const stash = (xml) => {
    const id = `§T${mTokens.length}§`;
    mTokens.push(xml);
    return id;
  };

  s = s.replace(/<span[^>]*class=["'][^"']*x-var[^"']*["'][^>]*>([^<]+)<\/span>/gi, (_, v) => stash(`<mi class="math-x">${v}</mi>`));
  s = s.replace(/<span[^>]*class=["']([^"']*text-amber[^"']*)["'][^>]*>([^<]+)<\/span>/gi, (_, _c, v) => {
    const inner = v.trim();
    return stash(/^\d+$/.test(inner) ? `<mn class="text-amber-300">${inner}</mn>` : `<mo class="text-amber-300">${inner}</mo>`);
  });

  const makeAtom = (tok) => {
    const t = tok.trim();
    if (!t) return '';
    if (/^§T\d+§$/.test(t)) return mTokens[parseInt(t.slice(2, -1), 10)] || '';
    if (/^\d+(?:[.,\s\u00a0]\d+)*$/.test(t)) return `<mn>${t}</mn>`;
    if (/^[+\-−×÷=≈<>≤≥(),?…]$/.test(t)) return `<mo>${t}</mo>`;
    if (/^[xyabcnkrhgπα]$/.test(t)) return `<mi>${t}</mi>`;
    return `<mtext>${t}</mtext>`;
  };

  const makeExpNode = (expStr) => {
    const e = expStr.trim();
    if (/^[-−]/.test(e)) return `<mrow><mo>−</mo><mn>${e.replace(/^[-−]/, '')}</mn></mrow>`;
    return toMathMLNodes(e);
  };

  // Convert nested <sup>...</sup> iteratively from inside out
  const supRe = /(\([^()]+\)|§T\d+§|[0-9]+(?:[.,][0-9]+)?|[A-Za-zÀ-ÿ]+)<sup>([^<]+)<\/sup>/i;
  for (let pass = 0; pass < 6 && supRe.test(s); pass++) {
    s = s.replace(supRe, (_, base, exp) => {
      const b = base.trim();
      const baseNode = b.startsWith('(')
        ? `<mrow><mo>(</mo>${toMathMLNodes(b.slice(1, -1).replace(/§T(\d+)§/g, (__, i) => mTokens[Number(i)]))}<mo>)</mo></mrow>`
        : makeAtom(b);
      return stash(`<msup>${baseNode}${makeExpNode(exp)}</msup>`);
    });
  }

  // Convert common unicode superscripts ², ³
  s = s.replace(/(\([^()]+\)|§T\d+§|[0-9]+(?:[.,][0-9]+)?|[A-Za-zÀ-ÿ]+)([²³])/g, (_, base, supCh) => {
    const b = base.trim();
    const exp = supCh === '²' ? '2' : '3';
    const baseNode = b.startsWith('(')
      ? `<mrow><mo>(</mo>${toMathMLNodes(b.slice(1, -1).replace(/§T(\d+)§/g, (__, i) => mTokens[Number(i)]))}<mo>)</mo></mrow>`
      : makeAtom(b);
    return stash(`<msup>${baseNode}<mn>${exp}</mn></msup>`);
  });

  s = s.replace(/<\/?(?:b|strong|em|i|span|sup)[^>]*>/gi, '');

  const parts = s.split(/(§T\d+§|<m[a-z]+[^>]*>[\s\S]*?<\/m[a-z]+>|[+−×÷=≈<>≤≥(),?…])/g).map(p => p.trim()).filter(Boolean);
  if (parts.length === 0) return '<mtext></mtext>';

  const nodes = parts.map(p => {
    if (p.startsWith('<m')) return p;
    if (/^§T\d+§$/.test(p)) return mTokens[parseInt(p.slice(2, -1), 10)] || '';
    const negM = p.match(/^([-−])(\d+(?:[.,]\d+)?)$/);
    if (negM) return `<mo>−</mo><mn>${negM[2]}</mn>`;
    return makeAtom(p);
  }).join('');

  return parts.length > 1 ? `<mrow>${nodes}</mrow>` : nodes;
}
const frac = (n, d) => `<math class="math-native math-frac" display="inline"><mfrac>${toMathMLNodes(n)}${toMathMLNodes(d)}</mfrac></math>`;
const sqrt = (v) => `<math class="math-native math-sqrt" display="inline"><msqrt>${toMathMLNodes(v)}</msqrt></math>`;
const xVar = (t = 'x') => `<span class="x-var">${t}</span>`;
const eqAns = (res, sign = '=') => `<span class="eq-group"><span>${sign}</span><span class="ans-value">${res}</span></span>`;
const calcLine = (lhs, expr, res, sign = '=') =>
  `<div class="calc-formula-block"><span class="eq-group">${lhs ? `<span>${lhs}</span><span>=</span>` : ''}${expr}</span>${eqAns(res, sign)}</div>`;

const fmtFr = (n) => {
  const rounded = Math.round(n * 10000) / 10000;
  return String(rounded).replace('.', ',');
};

function renderBarModel(bm) {
  if (!bm) return '';
  const leftPct = bm.ratio ? Math.max(25, Math.min(75, Math.round(bm.ratio * 100))) : 50;
  const rightPct = 100 - leftPct;
  const cellContent = (c) => `${c.unknown ? '<span class="pyth-qmark">?</span>' : ''}<span>${c.label}</span>`;
  return `
    <div class="pyth-bar-model">
      <div class="pyth-bar-title">📊 Modèle en barres (carrés des longueurs)</div>
      <div class="pyth-bar-stack">
        <div class="pyth-bar-row">
          <div class="pyth-bar-cell pyth-bar-hyp ${bm.top.unknown ? 'pyth-bar-unknown' : ''} ${bm.top.solved ? 'pyth-bar-solved' : ''}">
            ${cellContent(bm.top)}
          </div>
        </div>
        <div class="pyth-bar-row">
          <div class="pyth-bar-cell pyth-bar-s1 ${bm.left.unknown ? 'pyth-bar-unknown' : ''} ${bm.left.solved ? 'pyth-bar-solved' : ''}" style="flex:${leftPct};">
            ${cellContent(bm.left)}
          </div>
          <div class="pyth-bar-cell pyth-bar-s2 ${bm.right.unknown ? 'pyth-bar-unknown' : ''} ${bm.right.solved ? 'pyth-bar-solved' : ''}" style="flex:${rightPct};">
            ${cellContent(bm.right)}
          </div>
        </div>
      </div>
      ${bm.note ? `<div class="pyth-bar-note">💡 ${bm.note}</div>` : ''}
    </div>`;
}

// Générateur strict de la rédaction en 5 étapes + diagrammes en barres pour Pythagore
function pythSteps(cfg) {
  const {
    tri, ra, hyp, s1, s2,
    vHyp = null, v1 = null, v2 = null,
    unit = 'cm', approx = false, decimals = 1,
    prefix = '', conclusion = '',
    extraBefore = [], extraAfter = []
  } = cfg;

  const findHyp = vHyp === null;
  const findS1 = v1 === null;
  const findS2 = v2 === null;
  const targetName = findHyp ? hyp : (findS1 ? s1 : s2);

  const sq = (v) => Math.round(v * v * 10000) / 10000;
  const sqHyp = findHyp ? Math.round((sq(v1) + sq(v2)) * 10000) / 10000 : sq(vHyp);
  const sq1 = findS1 ? Math.round((sq(vHyp) - sq(v2)) * 10000) / 10000 : sq(v1);
  const sq2 = findS2 ? Math.round((sq(vHyp) - sq(v1)) * 10000) / 10000 : sq(v2);
  const targetSq = findHyp ? sqHyp : (findS1 ? sq1 : sq2);

  const rawRoot = Math.sqrt(targetSq);
  const resVal = approx
    ? fmtFr(Number(rawRoot.toFixed(decimals)))
    : fmtFr(Math.round(rawRoot * 10000) / 10000);
  const sign = approx ? '≈' : '=';
  const ratio = sqHyp > 0 ? sq1 / sqHyp : 0.5;

  const sHypVal = findHyp ? `${hyp}²` : `${fmtFr(vHyp)}²`;
  const s1Val = findS1 ? `${s1}²` : `${fmtFr(v1)}²`;
  const s2Val = findS2 ? `${s2}²` : `${fmtFr(v2)}²`;

  const sHypSq = findHyp ? `${hyp}²` : fmtFr(sqHyp);
  const s1Sq = findS1 ? `${s1}²` : fmtFr(sq1);
  const s2Sq = findS2 ? `${s2}²` : fmtFr(sq2);

  const step1 = {
    title: `${prefix}Étape 1 — Rédaction & Égalité avec les lettres`,
    calc: `<div class="pyth-redac">
      <div>Le triangle <strong>${tri}</strong> est rectangle en <strong>${ra}</strong>.</div>
      <div>D'après le théorème de Pythagore :</div>
      <div class="pyth-eq">${hyp}² = ${s1}² + ${s2}²</div>
    </div>`,
    barModel: {
      top: { label: `${hyp}²`, unknown: findHyp },
      left: { label: `${s1}²`, unknown: findS1 },
      right: { label: `${s2}²`, unknown: findS2 },
      note: `En haut : l'hypoténuse au carré (${hyp}²). En dessous : les deux côtés de l'angle droit au carré.`
    }
  };

  const step2 = {
    title: `${prefix}Étape 2 — Remplacement par les valeurs`,
    calc: `<div class="pyth-redac"><div class="pyth-eq">${sHypVal} = ${s1Val} + ${s2Val}</div></div>`,
    barModel: {
      top: { label: sHypVal, unknown: findHyp },
      left: { label: s1Val, unknown: findS1 },
      right: { label: s2Val, unknown: findS2 },
      note: `On garde exactement la même disposition que l'égalité avec les lettres.`
    }
  };

  const step3 = {
    title: `${prefix}Étape 3 — Calcul des carrés`,
    calc: `<div class="pyth-redac"><div class="pyth-eq">${sHypSq} = ${s1Sq} + ${s2Sq}</div></div>`,
    barModel: {
      top: { label: sHypSq, unknown: findHyp },
      left: { label: s1Sq, unknown: findS1 },
      right: { label: s2Sq, unknown: findS2 },
      note: findHyp
        ? `On additionne les deux parties du bas pour trouver le total du haut.`
        : `On soustrait la partie connue au total du haut pour trouver la partie manquante.`
    }
  };

  const step4Calc = findHyp
    ? `<div class="pyth-redac"><div class="pyth-eq">${hyp}² = ${fmtFr(targetSq)}</div></div>`
    : `<div class="pyth-redac">
         <div class="pyth-eq">${targetName}² = ${fmtFr(sqHyp)} − ${fmtFr(findS1 ? sq2 : sq1)}</div>
         <div class="pyth-eq">${targetName}² = ${fmtFr(targetSq)}</div>
       </div>`;

  const step4 = {
    title: `${prefix}Étape 4 — ${findHyp ? 'Addition' : 'Soustraction et isolement'}`,
    calc: step4Calc,
    barModel: {
      top: { label: fmtFr(sqHyp), unknown: false, solved: findHyp },
      left: { label: fmtFr(sq1), unknown: false, solved: findS1 },
      right: { label: fmtFr(sq2), unknown: false, solved: findS2 },
      ratio,
      note: findHyp
        ? `On additionne les deux parties du bas : ${fmtFr(sq1)} + ${fmtFr(sq2)} = ${fmtFr(sqHyp)}.`
        : `On soustrait la partie connue au total du haut : ${fmtFr(sqHyp)} − ${fmtFr(findS1 ? sq2 : sq1)} = ${fmtFr(targetSq)}.`
    }
  };

  const step5 = {
    title: `${prefix}Étape 5 — Racine carrée & Conclusion`,
    calc: `<div class="pyth-redac">
      <div class="pyth-eq">${targetName} = ${sqrt(fmtFr(targetSq))}</div>
      <div class="pyth-eq">${targetName} ${sign} <span class="ans-value">${resVal} ${unit}</span></div>
    </div>`,
    response: conclusion || `La longueur ${targetName} mesure ${approx ? 'environ ' : ''}<strong>${resVal} ${unit}</strong>.`,
    barModel: {
      top: { label: findHyp ? `${hyp}² = ${fmtFr(sqHyp)} (${hyp} ${sign} ${resVal} ${unit})` : fmtFr(sqHyp), solved: findHyp },
      left: { label: findS1 ? `${s1}² = ${fmtFr(sq1)} (${s1} ${sign} ${resVal} ${unit})` : fmtFr(sq1), solved: findS1 },
      right: { label: findS2 ? `${s2}² = ${fmtFr(sq2)} (${s2} ${sign} ${resVal} ${unit})` : fmtFr(sq2), solved: findS2 },
      ratio
    }
  };

  return [...extraBefore, step1, step2, step3, step4, step5, ...extraAfter];
}

// Générateur SVG de triangle rectangle codé avec étiquettes placées automatiquement à l'extérieur (sans chevauchement)
function svgRightTri({ pA, pB, pC, lblA = 'A', lblB = 'B', lblC = 'C', sideAB = '', sideAC = '', sideBC = '', raCorner = 'A', caption = '' }) {
  const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const cx = (pA[0] + pB[0] + pC[0]) / 3;
  const cy = (pA[1] + pB[1] + pC[1]) / 3;

  // Décalage d'une étiquette de sommet vers l'extérieur du triangle
  const pushOut = (p, d = 14) => {
    const dx = p[0] - cx, dy = p[1] - cy;
    const len = Math.hypot(dx, dy) || 1;
    return [Math.round(p[0] + (dx / len) * d), Math.round(p[1] + (dy / len) * d)];
  };

  // Normale extérieure perpendiculaire au segment [p, q] (pointant à l'opposé du 3e sommet opp)
  const sideLabelPos = (p, q, opp, d = 14) => {
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    const ex = q[0] - p[0], ey = q[1] - p[1];
    const elen = Math.hypot(ex, ey) || 1;
    // Deux normales unitaires possibles : (-ey, ex) et (ey, -ex)
    let nx = -ey / elen, ny = ex / elen;
    // Choisir celle qui pointe à l'opposé de opp (produit scalaire > 0 avec (M - opp))
    if (nx * (mx - opp[0]) + ny * (my - opp[1]) < 0) {
      nx = -nx; ny = -ny;
    }
    let anchor = 'middle';
    let distOff = d;
    if (nx < -0.45) { anchor = 'end'; distOff = 10; }
    else if (nx > 0.45) { anchor = 'start'; distOff = 10; }
    else { anchor = 'middle'; distOff = 15; }
    return {
      x: Math.round(mx + nx * distOff),
      y: Math.round(my + ny * distOff),
      anchor
    };
  };

  // Sommet de l'angle droit et petit carré de codage
  const corners = { A: [pA, pB, pC], B: [pB, pA, pC], C: [pC, pA, pB] };
  const [R, P1, P2] = corners[raCorner] || corners.A;
  const s = 12;
  const d1 = dist(R, P1), d2 = dist(R, P2);
  const ux = (P1[0] - R[0]) / d1, uy = (P1[1] - R[1]) / d1;
  const vx = (P2[0] - R[0]) / d2, vy = (P2[1] - R[1]) / d2;
  const q1 = [R[0] + ux * s, R[1] + uy * s];
  const q2 = [q1[0] + vx * s, q1[1] + vy * s];
  const q3 = [R[0] + vx * s, R[1] + vy * s];

  const tA = pushOut(pA, 15), tB = pushOut(pB, 15), tC = pushOut(pC, 15);
  const mAB = sideLabelPos(pA, pB, pC);
  const mAC = sideLabelPos(pA, pC, pB);
  const mBC = sideLabelPos(pB, pC, pA);

  const halo = 'paint-order="stroke" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"';

  return `
    <div class="svg-box">
      <svg viewBox="-52 -8 334 176" width="276" height="146" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Triangle rectangle'}">
        <polygon points="${pA[0]},${pA[1]} ${pB[0]},${pB[1]} ${pC[0]},${pC[1]}" fill="#eef2ff" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <polyline points="${q1[0].toFixed(1)},${q1[1].toFixed(1)} ${q2[0].toFixed(1)},${q2[1].toFixed(1)} ${q3[0].toFixed(1)},${q3[1].toFixed(1)}" fill="none" stroke="#dc2626" stroke-width="2"/>
        <text x="${tA[0]}" y="${tA[1]}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="800" fill="#0f172a" ${halo}>${lblA}</text>
        <text x="${tB[0]}" y="${tB[1]}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="800" fill="#0f172a" ${halo}>${lblB}</text>
        <text x="${tC[0]}" y="${tC[1]}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="800" fill="#0f172a" ${halo}>${lblC}</text>
        ${sideAB ? `<text x="${mAB.x}" y="${mAB.y}" text-anchor="${mAB.anchor}" dominant-baseline="middle" font-size="12" font-weight="800" fill="#15803d" ${halo}>${sideAB}</text>` : ''}
        ${sideAC ? `<text x="${mAC.x}" y="${mAC.y}" text-anchor="${mAC.anchor}" dominant-baseline="middle" font-size="12" font-weight="800" fill="#4338ca" ${halo}>${sideAC}</text>` : ''}
        ${sideBC ? `<text x="${mBC.x}" y="${mBC.y}" text-anchor="${mBC.anchor}" dominant-baseline="middle" font-size="12" font-weight="800" fill="#dc2626" ${halo}>${sideBC}</text>` : ''}
      </svg>
      ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
    </div>`;
}

/* ==================== OUTILS ALÉATOIRES POUR EXERCICES D'AUTOMATISATION ==================== */
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
const fmtSp = (n) => {
  const parts = String(Math.round(n * 10000) / 10000).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return parts.join(',');
};

/* ==================== REGISTRE MODULAIRE DES CHAPITRES ==================== */
const CHAPTERS = [];
let SPIRAL_PROGRESSION = [];
let AUTOMATISMES_BANK = [];
let OBJECTIFS_4E = [];
let EXERCICEURS = [];
let ERROR_BANK = [];
window.MathTools = { frac, sqrt, xVar, eqAns, calcLine, fmtFr, fmtSp, randInt, pick, shuffle, renderBarModel, pythSteps, svgRightTri };
window.frac = frac;
window.sqrt = sqrt;
window.fmtFr = fmtFr;
window.registerChapter = function (chapter) {
  if (chapter && chapter.id) CHAPTERS.push(chapter);
};
window.registerSpiralProgression = function (list) {
  if (Array.isArray(list)) SPIRAL_PROGRESSION = list;
};
window.registerAutomatismesBank = function (list) {
  if (Array.isArray(list)) AUTOMATISMES_BANK = list;
};
window.registerObjectifs4e = function (list) {
  if (Array.isArray(list)) OBJECTIFS_4E = list;
};
function getObjectifsChapter(chapterId) {
  return (OBJECTIFS_4E || []).find(o => o.chapterId === chapterId) || null;
}
function getTotalObjectifsCount() {
  return (OBJECTIFS_4E || []).reduce((sum, ch) => sum + (Array.isArray(ch.items) ? ch.items.length : 0), 0);
}
window.registerExerciceurs = function (list) {
  if (Array.isArray(list)) EXERCICEURS = list;
};
window.registerErrorBank = function (list) {
  if (Array.isArray(list)) ERROR_BANK = list;
};
