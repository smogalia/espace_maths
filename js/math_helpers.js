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
  if (Array.isArray(list)) { ERROR_BANK = list; window.ERROR_BANK = list; }
};


/* ==================== MOTEUR UNIFIÉ « RÉPONSE LIBRE » & RAPPEL UNITÉS/PRÉFIXES (v185) ==================== */
function extractMathPlainText(html) {
  let s = String(html || '');
  // Convertir les fractions MathML <mfrac> en a/b propre
  s = s.replace(/<mfrac>\s*(?:<mrow>)?([\s\S]*?)(?:<\/mrow>)?\s*(?:<mrow>)?([\s\S]*?)(?:<\/mrow>)?\s*<\/mfrac>/gi, (_, num, den) => {
    const clean = (x) => String(x || '').replace(/<[^>]+>/g, '').replace(/\s+/g, '').trim();
    return `${clean(num)}/${clean(den)}`;
  });
  // Convertir <msup> en ^
  s = s.replace(/<msup>\s*([\s\S]*?)\s*(<mn>[^<]*<\/mn>|<mrow>[\s\S]*?<\/mrow>)\s*<\/msup>/gi, (_, base, exp) => {
    const clean = (x) => String(x || '').replace(/<[^>]+>/g, '').replace(/\s+/g, '').trim();
    return `${clean(base)}^${clean(exp)}`;
  });
  // Convertir <msqrt> en √
  s = s.replace(/<msqrt>([\s\S]*?)<\/msqrt>/gi, (_, inner) => `√${String(inner || '').replace(/<[^>]+>/g, '').trim()}`);
  // Convertir <sup> en ^
  s = s.replace(/<sup>([^<]+)<\/sup>/gi, '^$1');
  // Nettoyer les autres balises et entités
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&nbsp;/g, ' ').replace(/&times;/g, '×').replace(/&divide;/g, '÷').replace(/&minus;/g, '−').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  return s.replace(/\s+/g, ' ').trim();
}

function isFreeAnswerEligible(expectedHtml) {
  const plain = extractMathPlainText(expectedHtml);
  if (!plain || plain.length > 26) return false;
  if (/^(oui|non|vrai|faux|positif|négatif|negatif|entre\s|translation|rotation|symétrie|symetrie|hypoténuse|hypotenuse|adjacent|opposé|oppose|rectangle|isocèle|isocele|équilatéral|equilateral|parallélogramme|losange|carré|carre|cube|pavé|cylindre|cône|cone|pyramide|prisme|médiane|mediane|hauteur|médiatrice|mediatrice|bissectrice|ccc|cac|aca)/i.test(plain)) {
    return false;
  }
  if (!/\d/.test(plain) && !/^[−+-]?\d*x(?:\^2|²)?$/i.test(plain.replace(/\s+/g, ''))) {
    return false;
  }
  const strippedUnits = plain.replace(/\b(cm²|cm³|cm2|cm3|m²|m³|m2|m3|km\/h|m\/s|cm|mm|dm|km|min|euros?|degrés?|degres?|h|m|s|g|kg|l|cl|ml|dl)\b/gi, '');
  if (/[a-zà-ÿ]{3,}\s+[a-zà-ÿ]{3,}/i.test(strippedUnits)) return false;
  return true;
}

function parseMathPrefixAndUnit(rawStr) {
  let s = String(rawStr || '').trim();
  s = s.replace(/−|–|—/g, '-').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

  let prefix = '';
  const pm = s.match(/^([a-zA-Z](?:\([a-zA-Z]\))?\s*=\s*)/);
  if (pm) {
    prefix = pm[1].replace(/\s+/g, ' ').trim();
    s = s.slice(pm[0].length).trim();
  }

  let unit = '';
  const unitRe = /(?:\s|^)(km\/h|m\/s|cm²|cm³|cm2|cm3|mm²|mm³|m²|m³|m2|m3|dm³|dm3|cm|mm|dm|km|min|euros|euro|€|%|°|h|m|s|kg|g|cL|mL|dL|L)\s*$/i;
  const um = s.match(unitRe);
  if (um) {
    unit = um[1].trim();
    s = s.slice(0, s.length - um[0].length).trim();
  }
  return { prefix, core: s, unit };
}

function normalizeMathCoreExpr(expr) {
  let s = String(expr || '').trim().toLowerCase();
  const supMap = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '^' + m.split('').map(ch => supMap[ch] || ch).join(''));
  s = s.replace(/−|–|—/g, '-');
  s = s.replace(/,/g, '.');
  s = s.replace(/×|·|\*/g, '*');
  s = s.replace(/\s+/g, '');
  s = s.replace(/^\+/, '');
  s = s.replace(/(^|[+-])1x\b/g, '$1x');
  s = s.replace(/(\d)x(10\^)/g, '$1*$2');
  return s;
}

function tryEvalSimpleNumeric(norm) {
  if (!norm) return null;
  let m = norm.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (m) {
    const den = parseFloat(m[2]);
    return den !== 0 ? parseFloat(m[1]) / den : null;
  }
  m = norm.match(/^(?:(-?\d+(?:\.\d+)?)\*)?(-?\d+(?:\.\d+)?)\^(-?\d+)$/);
  if (m) {
    const coef = m[1] !== undefined ? parseFloat(m[1]) : 1;
    const base = parseFloat(m[2]);
    const exp = parseInt(m[3], 10);
    if (Math.abs(exp) <= 15) return coef * Math.pow(base, exp);
  }
  if (/^-?\d+(?:\.\d+)?$/.test(norm)) {
    return parseFloat(norm);
  }
  return null;
}

function splitLinearTerms(norm) {
  if (!norm || /[()*/]/.test(norm)) return null;
  const withPlus = norm[0] === '-' || norm[0] === '+' ? norm : ('+' + norm);
  const parts = withPlus.match(/[+-][^+-]+/g);
  return parts ? parts.sort().join('') : null;
}

function normalizeUnitCanonical(u) {
  return String(u || '').toLowerCase()
    .replace('²', '2').replace('³', '3')
    .replace(/^euros?$/, '€')
    .replace(/^degrés?$/, '°')
    .trim();
}

function checkFreeMathAnswer(userRaw, expectedHtml) {
  const expectedPlain = extractMathPlainText(expectedHtml);
  const expParts = parseMathPrefixAndUnit(expectedPlain);
  const usrParts = parseMathPrefixAndUnit(userRaw);

  const expNorm = normalizeMathCoreExpr(expParts.core);
  const usrNorm = normalizeMathCoreExpr(usrParts.core);

  let ok = false;
  if (usrNorm && expNorm) {
    if (usrNorm === expNorm) {
      ok = true;
    } else {
      const uNum = tryEvalSimpleNumeric(usrNorm);
      const eNum = tryEvalSimpleNumeric(expNorm);
      if (uNum !== null && eNum !== null && Math.abs(uNum - eNum) <= Math.max(1e-4, Math.abs(eNum) * 1e-4)) {
        ok = true;
      } else {
        const uTerms = splitLinearTerms(usrNorm);
        const eTerms = splitLinearTerms(expNorm);
        if (uTerms && eTerms && uTerms === eTerms) ok = true;
      }
    }
  }

  let missingNote = null;
  if (ok) {
    const expPrefixNorm = expParts.prefix.replace(/\s+/g, '').toLowerCase();
    const usrPrefixNorm = usrParts.prefix.replace(/\s+/g, '').toLowerCase();
    const missingPrefix = !!expPrefixNorm && !usrPrefixNorm;

    const expUnitNorm = normalizeUnitCanonical(expParts.unit);
    const usrUnitNorm = normalizeUnitCanonical(usrParts.unit);
    const missingUnit = !!expUnitNorm && !usrUnitNorm;
    const wrongUnit = !!expUnitNorm && !!usrUnitNorm && expUnitNorm !== usrUnitNorm;

    if (wrongUnit) {
      missingNote = `⚠️ Bonne valeur numérique, mais attention à l’unité : tu as écrit « ${usrParts.unit} » au lieu de « ${expParts.unit} » (réponse attendue : ${expectedPlain}).`;
    } else if (missingPrefix && missingUnit) {
      missingNote = `⚠️ Bonne valeur ! Pense à préciser « ${expParts.prefix} » et l’unité « ${expParts.unit} » (→ ${expectedPlain}) : au contrôle et au DNB, c’est indispensable !`;
    } else if (missingUnit) {
      missingNote = `⚠️ Bonne valeur ! Pense toutefois à préciser l’unité « ${expParts.unit} » (→ ${expectedPlain}) : au contrôle et au DNB, elle est indispensable !`;
    } else if (missingPrefix) {
      missingNote = `⚠️ Bonne valeur ! Pense à conclure avec « ${expParts.prefix} » (→ ${expectedPlain}) pour une rédaction complète.`;
    }
  }

  return { ok, missingNote, expectedPlain };
}

function freeKeyInsert(inputId, token) {
  const inp = document.getElementById(inputId);
  if (!inp || inp.disabled) return;
  const start = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
  const end = inp.selectionEnd != null ? inp.selectionEnd : inp.value.length;
  inp.value = inp.value.slice(0, start) + token + inp.value.slice(end);
  const pos = start + token.length;
  inp.focus();
  try { inp.setSelectionRange(pos, pos); } catch (e) {}
}

function freeKeyBackspace(inputId) {
  const inp = document.getElementById(inputId);
  if (!inp || inp.disabled) return;
  const start = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
  const end = inp.selectionEnd != null ? inp.selectionEnd : inp.value.length;
  if (start !== end) {
    inp.value = inp.value.slice(0, start) + inp.value.slice(end);
    inp.focus();
    try { inp.setSelectionRange(start, start); } catch (e) {}
  } else if (start > 0) {
    inp.value = inp.value.slice(0, start - 1) + inp.value.slice(start);
    inp.focus();
    try { inp.setSelectionRange(start - 1, start - 1); } catch (e) {}
  }
}

function renderFreeAnswerBoxHtml(opts) {
  const inputId = opts.inputId || 'freeAnsInput';
  const submitJs = opts.submitJs || '';
  const disabled = !!opts.disabled;
  const placeholder = opts.placeholder || 'Ta réponse (ex : −12, 3/4, 15 cm, x = 5)…';
  const compact = !!opts.compact;
  const keys = compact
    ? ['−', ',', '/', '²', 'x', '=', ' cm', ' %', ' €', '°']
    : ['−', ',', '/', '²', '^', 'x', '=', ' cm', ' cm²', ' %', ' €', '°'];

  return `
    <div class="free-ans-wrap ${compact ? 'is-compact' : ''}">
      <div class="free-ans-row">
        <input type="text" id="${inputId}" class="free-ans-input" autocomplete="off" autocapitalize="off" spellcheck="false"
          placeholder="${placeholder}" ${disabled ? 'disabled' : ''}
          onkeydown="if(event.key==='Enter'){event.preventDefault(); ${submitJs}}">
        <button type="button" class="btn btn-success free-ans-submit" ${disabled ? 'disabled' : ''} onclick="${submitJs}">✅ Valider</button>
      </div>
      <div class="free-keypad">
        ${keys.map(k => `<button type="button" class="free-key-btn" ${disabled ? 'disabled' : ''} onpointerdown="event.preventDefault();" onclick="freeKeyInsert('${inputId}', '${k}')">${k.trim()}</button>`).join('')}
        <button type="button" class="free-key-btn is-del" ${disabled ? 'disabled' : ''} onpointerdown="event.preventDefault();" onclick="freeKeyBackspace('${inputId}')" title="Effacer">⌫</button>
      </div>
    </div>`;
}

window.extractMathPlainText = extractMathPlainText;
window.isFreeAnswerEligible = isFreeAnswerEligible;
window.checkFreeMathAnswer = checkFreeMathAnswer;
window.renderFreeAnswerBoxHtml = renderFreeAnswerBoxHtml;
window.freeKeyInsert = freeKeyInsert;
window.freeKeyBackspace = freeKeyBackspace;


/* ==================== SON WEBAUDIO UNIFIÉ & RESPECT DU MODE MUET (v246) ==================== */
function stuGameBeep(freq, dur = 0.08, vol = 0.16) {
  try {
    if (window.__phStudentMuted || localStorage.getItem('ph_maths4e_student_mute_v1') === '1') return;
    if (typeof stuGameRoom !== 'undefined' && stuGameRoom && stuGameRoom.soundOn === false) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!window._stuGameAudioCtx) window._stuGameAudioCtx = new AC();
    const ctx = window._stuGameAudioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = Number(freq) || 520;
    g.gain.setValueAtTime(Number(vol) || 0.16, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (Number(dur) || 0.08));
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (Number(dur) || 0.08));
  } catch (e) {}
}
window.stuGameBeep = stuGameBeep;


/* ==========================================================================
 * MOTEUR UNIVERSEL DE SCHÉMAS CORRIGÉS PYTHAGORE & THALÈS (SVG — v251)
 * Analyse dynamiquement l'énoncé + le corrigé pour tracer le triangle exact
 * (sommets réels, angle droit / parallèles, longueurs données & résultat vert)
 * ========================================================================== */
(function () {
  'use strict';

  function _ptStrip(html) {
    return String(html || '')
      .replace(/<span[^>]*class="num"[^>]*>(.*?)<\/span>\s*<span[^>]*class="den"[^>]*>(.*?)<\/span>/gi, '$1/$2')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&times;/g, '×')
      .replace(/&divide;/g, '÷')
      .replace(/&minus;/g, '−')
      .replace(/&isin;/g, '∈')
      .replace(/&ne;/g, '≠')
      .replace(/&asymp;/g, '≈')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function _ptEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function _segKey(a, b) {
    a = String(a || '').toUpperCase();
    b = String(b || '').toUpperCase();
    return a < b ? (a + b) : (b + a);
  }

  function _extractSegLengths(txt) {
    const map = {};
    const rx = /\b([A-Z]{2})\s*(?:=|≈)\s*(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?\b/g;
    let m;
    while ((m = rx.exec(txt)) !== null) {
      const pair = m[1];
      if (pair[0] === pair[1]) continue;
      // Ignore obvious non-segment 2-letter acronyms
      if (/^(CM|DM|MM|KM|OK|XP|Q1|Q2|Q3|Q4|Q5|DS|TV)$/.test(pair)) continue;
      const k = _segKey(pair[0], pair[1]);
      const valStr = m[2].replace('.', ',');
      const unit = m[3] || '';
      const num = parseFloat(m[2].replace(',', '.'));
      if (!isNaN(num) && num > 0 && num < 100000) {
        map[k] = { raw: valStr + (unit ? ' ' + unit : ''), num, unit };
      }
    }
    return map;
  }

  function _extractSingleNumAnswer(ansTxt) {
    // Match e.g. "10 cm", "≈ 7,8 cm", "BC = 10 cm", "MN = 4,5", "5"
    const m = String(ansTxt || '').match(/(?:=|≈|^|\s)(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?(?:\s|$|\.|;|\))/i);
    if (!m) return null;
    const num = parseFloat(m[1].replace(',', '.'));
    if (isNaN(num) || num <= 0) return null;
    const unit = m[2] || '';
    return { raw: m[1].replace('.', ',') + (unit ? ' ' + unit : ''), num, unit };
  }

  function _detectThalesVsPyth(q, a, d, meta) {
    const all = `${q} ${a} ${d} ${meta || ''}`;
    const low = all.toLowerCase();
    const qLow = q.toLowerCase();

    // Exclure les calculs purs sans figure (carrés purs, racines pures, produits en croix purs)
    const isPureSqOrSqrt = /^(?:calcule|calculer|encadre|entre quels deux entiers)[\s:]+(?:[\d.,]+\s*[²²]|\√\d+|\d+²\s*\+\s*\d+²)/i.test(q.trim());
    if (isPureSqOrSqrt && !/triangle|rectangle|hypot|parall|\/\//i.test(all)) return null;
    if (/^\s*calcule[rz]?\s+x\s*[:]/i.test(q) && !/triangle|parall|\/\//i.test(q)) return null;

    // 1. Thalès ?
    const hasParSym = /\([A-Z]{2}\)\s*(?:\/\/|et\s*\([A-Z]{2}\)\s*sont\s*parall)/i.test(all) || /\/\//.test(q);
    const mentionsThales = /thal[eè]s/i.test(all);
    const hasThalesGeo = hasParSym || /papillon|embo[iî]t|∈\s*\[[A-Z]{2}\]|petit triangle|grand triangle|ombre.*b[aâ]ton|b[aâ]ton.*ombre|phare/i.test(all);
    if (hasParSym || (mentionsThales && (hasThalesGeo || /\b[A-Z]{2}\s*=\s*\d/.test(all) || /triangle\s+[A-Z]{3}/i.test(all)))) {
      return 'thales';
    }

    // 2. Cosinus (Ch. 11) ?
    const isPureCos = /\bcos(?:inus)?\b|\barccos\b/i.test(all) && !/pythagore/i.test(all);
    if (isPureCos && (/triangle|rectangle|adjacent|hypot|°|arccos/i.test(all))) return 'cosinus';

    const mentionsPyth = /pythagore|r[eé]ciproque|contrapos[eé]e|hypot[eé]nuse/i.test(all);
    const hasRectTri = /rectangle\s+en\s+[A-Z]\b|triangle\s+rectangle|est-il\s+rectangle|c[oô]t[eé]s?\s+de\s+l['’]angle\s+droit/i.test(all);
    const hasConcretePyth = /(?:[eé]chelle|diagonale|t[eé]l[eé]viseur|portail|m[aâ]t|voile)/i.test(qLow) && (mentionsPyth || /√|\b\d+(?:[.,]\d+)?²/.test(a + ' ' + d));

    if ((mentionsPyth || hasRectTri || hasConcretePyth) && (hasRectTri || /triangle|hypot[eé]nuse|c[oô]t[eé]|[eé]chelle|diagonale|t[eé]l[eé]viseur|portail|\b[A-Z]{2}\s*=/.test(all))) {
      return 'pythagore';
    }

    // 3. Volumes / Solides (Ch. 10) ?
    if (/\b(pyramide|c[oô]ne|cylindre|pav[eé]\s+droit|prisme\s+droit)\b/i.test(all) && /volume|cm³|dm³|m³|litre|hauteur|rayon|base/i.test(all)) {
      return 'volume';
    }

    // 4. Pourcentages d'évolution (hausse / baisse / réduction / soldes — Ch. 1) ?
    if (/\d+(?:[,.]\d+)?\s*%/.test(q) && /r[eé]duction|remise|baisse|sold[eé]|augmentation|hausse|augment[eé]|diminu/i.test(all)) {
      return 'pourcentage';
    }

    // 5. Équations du 1er degré (Balance visuelle — Ch. 5) ?
    if (/r[eé]sou|[eé]quation|valeur\s+de\s+x|trouve(?:r)?\s+x/i.test(all) && /[-+−]?\s*\d*\s*x[^=]{0,18}=[^=]{1,22}/i.test(q) && !/x²|x\^2/.test(q)) {
      return 'equation';
    }

    // 6. Probabilités (Roue / Secteurs proportionnels — Ch. 9) ?
    if (/probabilit[eé]|d[eé]\s+[eé]quilibr|urne|sac\s+contient|billes?|boules?|issue|tirer\s+au\s+hasard/i.test(all) && /\b\d{1,2}\s*\/\s*\d{1,2}\b/.test(`${a} ${d}`)) {
      return 'probabilite';
    }

    // 7. Nombres relatifs + / − (Droite graduée fléchée — Ch. 3) ?
    if (!/[×*÷/²³^x]/.test(q) && /(?:^|[:\s])\(?[-−+]?\s*\d+(?:[.,]\d+)?\)?\s*[+\-−]\s*\(?[-−+]?\s*\d+(?:[.,]\d+)?\)?/.test(q) && (/[-−]/.test(q) || /relatif/i.test(meta || ''))) {
      return 'relatifs';
    }
    return null;
  }

  function _renderPythagoreSvg(q, a, d, meta) {
    const all = `${q} ${a} ${d}`;
    const qLens = _extractSegLengths(q);
    const ansLens = _extractSegLengths(`${a} ${d}`);

    // 1. Sommets du triangle
    let triLetters = ['A', 'B', 'C'];
    const mTri = all.match(/\btriangle\s+([A-Z]{3})\b/i) || all.match(/\b([A-Z]{3})\s+est\s+(?:un\s+triangle\s+)?rectangle/i) || all.match(/\bDans\s+([A-Z]{3})\b/);
    if (mTri) {
      const u = mTri[1].toUpperCase();
      if (u[0] !== u[1] && u[1] !== u[2] && u[0] !== u[2]) triLetters = [u[0], u[1], u[2]];
    } else {
      // Déduire des segments nommés (ex: RS, ST, RT)
      const pts = new Set();
      Object.keys({ ...qLens, ...ansLens }).forEach(k => { pts.add(k[0]); pts.add(k[1]); });
      if (pts.size === 3) triLetters = Array.from(pts).sort();
    }

    // 2. Sommet de l'angle droit
    let vRA = triLetters[0];
    const mRA = all.match(/rectangle\s+en\s+([A-Z])\b/i);
    if (mRA && triLetters.includes(mRA[1].toUpperCase())) {
      vRA = mRA[1].toUpperCase();
    }
    let others = triLetters.filter(l => l !== vRA);
    if (others.length < 2) { vRA = 'A'; others = ['B', 'C']; }
    let vTop = others[0], vRight = others[1];

    // Détection Réciproque / Contraposée (3 côtés donnés, on teste s'il est rectangle)
    const isRecip = /est-il\s+rectangle|r[eé]ciproque|contrapos[eé]e/i.test(`${q} ${a} ${d} ${meta || ''}`);
    let recipIsRect = true;
    if (isRecip) {
      const ansLow = `${a} ${d}`.toLowerCase();
      if (/\bnon\b|n['’]est pas|contrapos[eé]e|≠/.test(ansLow)) recipIsRect = false;
      // Si 3 longueurs nommées sont présentes, placer le plus grand côté en hypoténuse !
      const allMap = { ...qLens, ...ansLens };
      const k1 = _segKey(triLetters[0], triLetters[1]);
      const k2 = _segKey(triLetters[1], triLetters[2]);
      const k3 = _segKey(triLetters[0], triLetters[2]);
      const segs = [
        { k: k1, opp: triLetters[2], num: allMap[k1] ? allMap[k1].num : 0 },
        { k: k2, opp: triLetters[0], num: allMap[k2] ? allMap[k2].num : 0 },
        { k: k3, opp: triLetters[1], num: allMap[k3] ? allMap[k3].num : 0 }
      ].sort((x, y) => y.num - x.num);
      if (segs[0].num > 0) {
        vRA = segs[0].opp;
        others = triLetters.filter(l => l !== vRA);
        vTop = others[0];
        vRight = others[1];
      }
    }

    const kLeg1 = _segKey(vRA, vTop);     // côté vertical
    const kLeg2 = _segKey(vRA, vRight);   // côté horizontal
    const kHyp  = _segKey(vTop, vRight);  // hypoténuse

    // Récupérer les valeurs données & calculées
    const sideInfo = (k) => {
      if (qLens[k]) return { text: qLens[k].raw, num: qLens[k].num, found: false };
      if (ansLens[k]) return { text: ansLens[k].raw, num: ansLens[k].num, found: true };
      return { text: '', num: 0, found: false };
    };
    let s1 = sideInfo(kLeg1);
    let s2 = sideInfo(kLeg2);
    let sH = sideInfo(kHyp);

    // Cas anonymes (sans noms de segments : ex. "hypoténuse = 10 cm, un côté = 6 cm" ou "côtés 6 cm, 8 cm et 10 cm" ou "côtés de l'angle droit : 3 cm et 4 cm")
    if (!s1.num && !s2.num && !sH.num) {
      const m3 = q.match(/c[oô]t[eé]s?\s+(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?\s*,\s*(\d+(?:[.,]\d+)?)\s*(?:km|dm|cm|mm|m)?\s*et\s*(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?/i);
      const mLegs = q.match(/(?:c[oô]t[eé]s?\s+de\s+l['’]angle\s+droit|haut(?:eur)?[^0-9]{0,12}|largeur[^0-9]{0,12})[^0-9]{0,18}(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?[^0-9]{1,22}(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?/i);
      const mHyp = q.match(/(?:hypot[eé]nuse|[eé]chelle|diagonale)[^0-9]{0,18}(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?/i);
      const mOne = q.match(/(?:un\s+c[oô]t[eé]|pied|hauteur|largeur|base)[^0-9]{0,18}(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?/i);

      if (m3) {
        const u = m3[2] || m3[5] || '';
        const nums = [m3[1], m3[3], m3[4]].map(x => ({ raw: x.replace('.', ',') + (u ? ' ' + u : ''), num: parseFloat(x.replace(',', '.')) })).sort((x, y) => x.num - y.num);
        s1 = { ...nums[0], found: false };
        s2 = { ...nums[1], found: false };
        sH = { ...nums[2], found: false };
      } else if (mHyp && mOne) {
        const u = mHyp[2] || mOne[2] || '';
        const nh = parseFloat(mHyp[1].replace(',', '.'));
        const no = parseFloat(mOne[1].replace(',', '.'));
        if (nh > no) {
          sH = { raw: mHyp[1].replace('.', ',') + (u ? ' ' + u : ''), text: mHyp[1].replace('.', ',') + (u ? ' ' + u : ''), num: nh, found: false };
          s2 = { raw: mOne[1].replace('.', ',') + (u ? ' ' + u : ''), text: mOne[1].replace('.', ',') + (u ? ' ' + u : ''), num: no, found: false };
        }
      } else if (mLegs) {
        const u = mLegs[2] || mLegs[4] || '';
        s1 = { text: mLegs[1].replace('.', ',') + (u ? ' ' + u : ''), num: parseFloat(mLegs[1].replace(',', '.')), found: false };
        s2 = { text: mLegs[3].replace('.', ',') + (u ? ' ' + u : ''), num: parseFloat(mLegs[3].replace(',', '.')), found: false };
      }
    }

    // Affecter la réponse numérique unique au côté manquant
    const singleAns = _extractSingleNumAnswer(a);
    const defaultUnit = (s1.text.match(/\b(km|dm|cm|mm|m)\b/) || s2.text.match(/\b(km|dm|cm|mm|m)\b/) || sH.text.match(/\b(km|dm|cm|mm|m)\b/) || ['', ''])[1];
    const fmtFound = (obj) => {
      if (!obj) return '';
      return obj.unit ? obj.raw : (obj.raw + (defaultUnit ? ' ' + defaultUnit : ''));
    };

    if (!isRecip && singleAns) {
      if (s1.num && s2.num && !sH.num) sH = { text: fmtFound(singleAns), num: singleAns.num, found: true };
      else if (sH.num && s2.num && !s1.num) s1 = { text: fmtFound(singleAns), num: singleAns.num, found: true };
      else if (sH.num && s1.num && !s2.num) s2 = { text: fmtFound(singleAns), num: singleAns.num, found: true };
    }

    // Si question symbolique sur l'hypoténuse
    const asksHypName = /quelle est l['’]hypot[eé]nuse|nomme l['’]hypot[eé]nuse|quel c[oô]t[eé] est l['’]hypot/i.test(q);
    if (asksHypName && !sH.text) {
      sH = { text: `Hypoténuse [${vTop}${vRight}]`, num: 0, found: true };
    }

    // Proportions visuelles harmonieuses
    let hPx = 92, wPx = 148;
    if (s1.num > 0 && s2.num > 0) {
      const ratio = Math.max(0.45, Math.min(1.35, s1.num / s2.num));
      wPx = 148;
      hPx = Math.round(Math.max(68, Math.min(112, wPx * ratio)));
    }
    const x0 = 66, y0 = 132;
    const xTop = x0, yTop = y0 - hPx;
    const xRight = x0 + wPx, yRight = y0;

    // Angle droit (carré ou symbole ≠ 90°)
    const raSvg = isRecip
      ? (recipIsRect
        ? `<rect x="${x0}" y="${y0 - 14}" width="14" height="14" fill="rgba(22,163,74,0.22)" stroke="#15803d" stroke-width="2"/>
           <text x="${x0 + 19}" y="${y0 - 5}" font-size="10" font-weight="900" fill="#15803d">90° ✓</text>`
        : `<path d="M ${x0} ${y0 - 16} A 16 16 0 0 1 ${x0 + 16} ${y0}" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="3,2"/>
           <text x="${x0 + 20}" y="${y0 - 5}" font-size="10" font-weight="900" fill="#dc2626">≠ 90° ✗</text>`)
      : `<rect x="${x0}" y="${y0 - 13}" width="13" height="13" fill="rgba(37,99,235,0.12)" stroke="#1e3a8a" stroke-width="1.8"/>`;

    const pill = (x, y, txt, isFound, isHyp) => {
      if (!txt) return '';
      const bg = isFound ? '#dcfce7' : (isHyp ? '#fef2f2' : '#eff6ff');
      const bd = isFound ? '#16a34a' : (isHyp ? '#dc2626' : '#3b82f6');
      const fg = isFound ? '#14532d' : (isHyp ? '#991b1b' : '#1e3a8a');
      const bw = Math.max(46, Math.min(130, txt.length * 6.8 + 14));
      return `<g>
        <rect x="${(x - bw / 2).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="${bw.toFixed(1)}" height="19" rx="6" fill="${bg}" stroke="${bd}" stroke-width="${isFound ? 1.8 : 1.2}"/>
        <text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${fg}">${_ptEsc(isFound ? '✓ ' + txt : txt)}</text>
      </g>`;
    };

    const caption = isRecip
      ? (recipIsRect
        ? `Réciproque : ${vTop}${vRight}² = ${vRA}${vTop}² + ${vRA}${vRight}² → Rectangle en ${vRA}`
        : `Contraposée : ${vTop}${vRight}² ≠ ${vRA}${vTop}² + ${vRA}${vRight}² → Non rectangle`)
      : `Pythagore (rectangle en ${vRA}) : ${vTop}${vRight}² = ${vRA}${vTop}² + ${vRA}${vRight}²`;

    return `<svg viewBox="0 0 320 176" style="width:100%; max-width:320px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Schéma corrigé Pythagore triangle ${vRA}${vTop}${vRight}">
      <polygon points="${x0},${y0} ${xRight},${yRight} ${xTop},${yTop}" fill="rgba(59,130,246,0.09)" stroke="none"/>
      <line x1="${x0}" y1="${y0}" x2="${xTop}" y2="${yTop}" stroke="${s1.found ? '#16a34a' : '#2563eb'}" stroke-width="${s1.found ? 3.4 : 2.5}" stroke-linecap="round"/>
      <line x1="${x0}" y1="${y0}" x2="${xRight}" y2="${yRight}" stroke="${s2.found ? '#16a34a' : '#2563eb'}" stroke-width="${s2.found ? 3.4 : 2.5}" stroke-linecap="round"/>
      <line x1="${xTop}" y1="${yTop}" x2="${xRight}" y2="${yRight}" stroke="${sH.found ? '#16a34a' : '#dc2626'}" stroke-width="${sH.found ? 3.6 : 2.8}" stroke-linecap="round"/>
      ${raSvg}
      <circle cx="${x0}" cy="${y0}" r="3.2" fill="#0f172a"/>
      <circle cx="${xTop}" cy="${yTop}" r="3.2" fill="#0f172a"/>
      <circle cx="${xRight}" cy="${yRight}" r="3.2" fill="#0f172a"/>
      <text x="${x0 - 12}" y="${y0 + 12}" text-anchor="end" font-size="13" font-weight="900" fill="#0f172a">${vRA}</text>
      <text x="${xTop - 10}" y="${yTop + 4}" text-anchor="end" font-size="13" font-weight="900" fill="#0f172a">${vTop}</text>
      <text x="${xRight + 10}" y="${yRight + 12}" font-size="13" font-weight="900" fill="#0f172a">${vRight}</text>
      ${pill(x0 - 30, (y0 + yTop) / 2, s1.text || (asksHypName ? '' : `${vRA}${vTop}`), s1.found, false)}
      ${pill((x0 + xRight) / 2, y0 + 17, s2.text || (asksHypName ? '' : `${vRA}${vRight}`), s2.found, false)}
      ${pill((xTop + xRight) / 2 + 28, (yTop + yRight) / 2 - 12, sH.text || `${vTop}${vRight} (hyp.)`, sH.found, true)}
      <text x="160" y="168" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">${_ptEsc(caption)}</text>
    </svg>`;
  }

  function _renderThalesSvg(q, a, d, meta) {
    const all = `${q} ${a} ${d}`;
    const qLens = _extractSegLengths(q);
    const ansLens = _extractSegLengths(`${a} ${d}`);

    // 1. Droites parallèles (p1a p1b) // (p2a p2b)
    let m1 = 'M', n1 = 'N', b1 = 'B', c1 = 'C', vS = 'A';
    const mPar = all.match(/\(([A-Z]{2})\)\s*\/\/\s*\(([A-Z]{2})\)/) || all.match(/\(([A-Z]{2})\)\s*et\s*\(([A-Z]{2})\)\s*sont\s*parall/i);
    if (mPar) {
      m1 = mPar[1][0].toUpperCase(); n1 = mPar[1][1].toUpperCase();
      b1 = mPar[2][0].toUpperCase(); c1 = mPar[2][1].toUpperCase();
    }

    // 2. Sommet commun vS
    const mSom = all.match(/sommet\s+commun\s*[:]\s*([A-Z])\b/i) || all.match(/s[eé]cantes?\s+en\s+([A-Z])\b/i) || all.match(/coupent\s+en\s+([A-Z])\b/i);
    const mTri = all.match(/\btriangle\s+([A-Z]{3})\b/i);
    const parPts = new Set([m1, n1, b1, c1]);
    if (mSom && !parPts.has(mSom[1].toUpperCase())) {
      vS = mSom[1].toUpperCase();
    } else if (mTri) {
      const rem = mTri[1].toUpperCase().split('').find(ch => !parPts.has(ch));
      if (rem) vS = rem;
    } else {
      // Chercher une lettre fréquente dans les segments qui n'est pas dans les parallèles
      const freq = {};
      Object.keys({ ...qLens, ...ansLens }).forEach(k => {
        [k[0], k[1]].forEach(ch => { if (!parPts.has(ch)) freq[ch] = (freq[ch] || 0) + 1; });
      });
      const best = Object.entries(freq).sort((x, y) => y[1] - x[1])[0];
      if (best) vS = best[0];
    }

    // Alignement : vérifier si m1 ∈ [vS b1] ou [vS c1] pour ne pas croiser M et N
    const mIn1 = all.match(new RegExp(`\\b${m1}\\s*[∈e]\\s*\\[${vS}${c1}\\]`, 'i'));
    if (mIn1) { const tmp = b1; b1 = c1; c1 = tmp; }

    // 3. Configuration Papillon ou Emboîtée ?
    const isButterfly = /papillon|crois[eé]|s[eé]cantes?\s+en\s+[A-Z]/i.test(`${q} ${a} ${d} ${meta || ''}`) && !/embo[iî]t/i.test(q);

    // 4. Longueurs par segment clé
    const getInfo = (p, qPt) => {
      const k = _segKey(p, qPt);
      if (qLens[k]) return { text: qLens[k].raw, num: qLens[k].num, found: false };
      if (ansLens[k]) return { text: ansLens[k].raw, num: ansLens[k].num, found: true };
      return { text: '', num: 0, found: false };
    };
    let sSM = getInfo(vS, m1);
    let sSB = getInfo(vS, b1);
    let sMB = getInfo(m1, b1);
    let sSN = getInfo(vS, n1);
    let sSC = getInfo(vS, c1);
    let sNC = getInfo(n1, c1);
    let sMN = getInfo(m1, n1);
    let sBC = getInfo(b1, c1);

    // Affecter la réponse unique au segment demandé (ex: "Calculer MN", "BC = ?")
    const singleAns = _extractSingleNumAnswer(a);
    const mTarget = q.match(/(?:calculer|trouver|d[eé]terminer|longueur|→)\s*(?:la\s+longueur\s+)?([A-Z]{2})\b/i) || q.match(/\b([A-Z]{2})\s*=\s*\?/);
    if (singleAns && mTarget) {
      const tk = _segKey(mTarget[1][0], mTarget[1][1]);
      const anyUnit = Object.values(qLens).map(x => x.unit).find(Boolean) || '';
      const txt = singleAns.unit ? singleAns.raw : (singleAns.raw + (anyUnit ? ' ' + anyUnit : ''));
      const setIf = (p, qPt, cur) => (_segKey(p, qPt) === tk ? { text: txt, num: singleAns.num, found: true } : cur);
      sSM = setIf(vS, m1, sSM);
      sSB = setIf(vS, b1, sSB);
      sSN = setIf(vS, n1, sSN);
      sSC = setIf(vS, c1, sSC);
      sMN = setIf(m1, n1, sMN);
      sBC = setIf(b1, c1, sBC);
    }

    const badge = (x, y, txt, isFound, col) => {
      if (!txt) return '';
      const bg = isFound ? '#dcfce7' : '#ffffff';
      const bd = isFound ? '#16a34a' : (col || '#64748b');
      const fg = isFound ? '#14532d' : (col || '#0f172a');
      const bw = Math.max(38, Math.min(96, txt.length * 6.4 + 12));
      return `<g>
        <rect x="${(x - bw / 2).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="${bw.toFixed(1)}" height="18" rx="5" fill="${bg}" stroke="${bd}" stroke-width="${isFound ? 1.8 : 1.1}"/>
        <text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.8" font-weight="900" fill="${fg}">${_ptEsc(isFound ? '✓ ' + txt : txt)}</text>
      </g>`;
    };

    const eqCaption = `Thalès (${m1}${n1} // ${b1}${c1}) : ${vS}${m1}/${vS}${b1} = ${vS}${n1}/${vS}${c1} = ${m1}${n1}/${b1}${c1}`;

    if (isButterfly) {
      // Configuration papillon centrée en O (vS)
      const ox = 165, oy = 84;
      const ax = 92, ay = 30, bx = 232, by = 30;
      const cx = 248, cy = 142, dx = 82, dy = 142;
      return `<svg viewBox="0 0 330 180" style="width:100%; max-width:330px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Schéma corrigé Thalès papillon">
        <polygon points="${ox},${oy} ${ax},${ay} ${bx},${by}" fill="rgba(37,99,235,0.14)" stroke="#2563eb" stroke-width="2"/>
        <polygon points="${ox},${oy} ${cx},${cy} ${dx},${dy}" fill="rgba(217,119,6,0.12)" stroke="#b45309" stroke-width="2"/>
        <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#dc2626" stroke-width="2.6"/>
        <line x1="${dx}" y1="${dy}" x2="${cx}" y2="${cy}" stroke="#dc2626" stroke-width="2.6"/>
        <text x="${(ax + bx) / 2}" y="${ay + 4}" text-anchor="middle" font-size="10" font-weight="900" fill="#dc2626">»</text>
        <text x="${(dx + cx) / 2}" y="${dy + 4}" text-anchor="middle" font-size="10" font-weight="900" fill="#dc2626">»</text>
        <circle cx="${ox}" cy="${oy}" r="3.2" fill="#0f172a"/>
        <text x="${ox + 10}" y="${oy + 4}" font-size="12" font-weight="900" fill="#0f172a">${vS}</text>
        <text x="${ax - 12}" y="${ay + 4}" font-size="12" font-weight="900" fill="#1d4ed8">${m1}</text>
        <text x="${bx + 7}" y="${by + 4}" font-size="12" font-weight="900" fill="#1d4ed8">${n1}</text>
        <text x="${cx + 7}" y="${cy + 6}" font-size="12" font-weight="900" fill="#92400e">${b1}</text>
        <text x="${dx - 13}" y="${dy + 6}" font-size="12" font-weight="900" fill="#92400e">${c1}</text>
        ${badge((ax + bx) / 2, ay - 12, sMN.text, sMN.found, '#dc2626')}
        ${badge((dx + cx) / 2, dy + 15, sBC.text, sBC.found, '#dc2626')}
        ${badge((ox + ax) / 2 - 22, (oy + ay) / 2, sSM.text, sSM.found, '#2563eb')}
        ${badge((ox + bx) / 2 + 24, (oy + by) / 2, sSN.text, sSN.found, '#2563eb')}
        ${badge((ox + cx) / 2 + 26, (oy + cy) / 2, sSB.text, sSB.found, '#b45309')}
        ${badge((ox + dx) / 2 - 26, (oy + dy) / 2, sSC.text, sSC.found, '#b45309')}
        <text x="165" y="174" text-anchor="middle" font-size="9.6" font-weight="800" fill="#475569">${_ptEsc(eqCaption)}</text>
      </svg>`;
    }

    // Configuration emboîtée (grand triangle vS-b1-c1, petit triangle vS-m1-n1)
    let kRatio = 0.48;
    if (sSM.num > 0 && sSB.num > sSM.num) kRatio = Math.max(0.32, Math.min(0.72, sSM.num / sSB.num));
    else if (sSN.num > 0 && sSC.num > sSN.num) kRatio = Math.max(0.32, Math.min(0.72, sSN.num / sSC.num));
    else if (sSM.num > 0 && sMB.num > 0) kRatio = Math.max(0.32, Math.min(0.72, sSM.num / (sSM.num + sMB.num)));

    const ax = 152, ay = 20;
    const bx = 54,  by = 140;
    const cx = 276, cy = 140;
    const mx = ax + (bx - ax) * kRatio, my = ay + (by - ay) * kRatio;
    const nx = ax + (cx - ax) * kRatio, ny = ay + (cy - ay) * kRatio;

    return `<svg viewBox="0 0 330 182" style="width:100%; max-width:330px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Schéma corrigé Thalès emboîté">
      <polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="rgba(148,163,184,0.10)" stroke="#334155" stroke-width="2.1"/>
      <polygon points="${ax},${ay} ${mx.toFixed(1)},${my.toFixed(1)} ${nx.toFixed(1)},${ny.toFixed(1)}" fill="rgba(37,99,235,0.16)" stroke="#2563eb" stroke-width="2.2"/>
      <line x1="${mx.toFixed(1)}" y1="${my.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#dc2626" stroke-width="2.6"/>
      <line x1="${bx}" y1="${by}" x2="${cx}" y2="${cy}" stroke="#dc2626" stroke-width="2.6"/>
      <text x="${((mx + nx) / 2 - 22).toFixed(1)}" y="${(my + 3.5).toFixed(1)}" font-size="10" font-weight="900" fill="#dc2626">»</text>
      <text x="${((bx + cx) / 2 - 26).toFixed(1)}" y="${(by + 3.5).toFixed(1)}" font-size="10" font-weight="900" fill="#dc2626">»</text>
      <circle cx="${ax}" cy="${ay}" r="3" fill="#0f172a"/>
      <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="3" fill="#2563eb"/>
      <circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3" fill="#2563eb"/>
      <text x="${ax}" y="${ay - 6}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0f172a">${vS}</text>
      <text x="${(mx - 12).toFixed(1)}" y="${(my + 3).toFixed(1)}" text-anchor="end" font-size="12" font-weight="900" fill="#1d4ed8">${m1}</text>
      <text x="${(nx + 10).toFixed(1)}" y="${(ny + 3).toFixed(1)}" font-size="12" font-weight="900" fill="#1d4ed8">${n1}</text>
      <text x="${bx - 12}" y="${by + 6}" text-anchor="end" font-size="12.5" font-weight="900" fill="#0f172a">${b1}</text>
      <text x="${cx + 10}" y="${cy + 6}" font-size="12.5" font-weight="900" fill="#0f172a">${c1}</text>
      ${badge((ax + mx) / 2 - 26, (ay + my) / 2, sSM.text, sSM.found, '#2563eb')}
      ${sMB.text ? badge((mx + bx) / 2 - 28, (my + by) / 2, sMB.text, sMB.found, '#475569') : ''}
      ${sSB.text ? badge(bx - 14, (ay + by) / 2 + 12, `${vS}${b1}=${sSB.text}`, sSB.found, '#334155') : ''}
      ${badge((ax + nx) / 2 + 28, (ay + ny) / 2, sSN.text, sSN.found, '#2563eb')}
      ${sNC.text ? badge((nx + cx) / 2 + 28, (ny + cy) / 2, sNC.text, sNC.found, '#475569') : ''}
      ${sSC.text ? badge(cx + 12, (ay + cy) / 2 + 16, `${vS}${c1}=${sSC.text}`, sSC.found, '#334155') : ''}
      ${badge((mx + nx) / 2 + 6, my - 11, sMN.text, sMN.found, '#dc2626')}
      ${badge((bx + cx) / 2 + 6, by + 15, sBC.text, sBC.found, '#dc2626')}
      <text x="165" y="176" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">${_ptEsc(eqCaption)}</text>
    </svg>`;
  }

  function _renderCosinusSvg(q, a, d, meta) {
    const all = `${q} ${a} ${d}`;
    const qLens = _extractSegLengths(q);
    const ansLens = _extractSegLengths(`${a} ${d}`);

    let tri = ['A', 'B', 'C'];
    const mTri = all.match(/\btriangle\s+([A-Z]{3})\b/i) || all.match(/\b([A-Z]{3})\s+rectangle/i);
    if (mTri) {
      const u = mTri[1].toUpperCase();
      if (u[0] !== u[1] && u[1] !== u[2] && u[0] !== u[2]) tri = [u[0], u[1], u[2]];
    }
    let vRA = tri[0];
    const mRA = all.match(/rectangle\s+en\s+([A-Z])\b/i);
    if (mRA && tri.includes(mRA[1].toUpperCase())) vRA = mRA[1].toUpperCase();
    const others = tri.filter(l => l !== vRA);
    let vAngle = others[1] || 'B';
    let vTop   = others[0] || 'C';

    // Repérer le sommet de l'angle aigu (ex: B̂, Ŝ, cos(RŜT), angle ABC)
    const mAngVertex = all.match(/([A-Z])[̂^]/) || all.match(/cos\(\s*([A-Z])\s*\)/i);
    if (mAngVertex && others.includes(mAngVertex[1].toUpperCase())) {
      vAngle = mAngVertex[1].toUpperCase();
      vTop = others.find(l => l !== vAngle) || vTop;
    }

    const mDegQ = q.match(/(\d+(?:[.,]\d+)?)\s*°/);
    const mDegA = `${a} ${d}`.match(/(?:≈|=|^|\s)(\d+(?:[.,]\d+)?)\s*°/);
    const isFindAngle = !mDegQ && (/arccos|angle|mesure|°/i.test(`${q} ${a} ${d}`));
    const degTxt = mDegQ ? `${mDegQ[1]}°` : (mDegA ? `✓ ${mDegA[1]}°` : 'â');
    const degFound = !mDegQ && !!mDegA;

    const kAdj = _segKey(vRA, vAngle);
    const kHyp = _segKey(vTop, vAngle);
    const getS = (k) => qLens[k] ? { text: qLens[k].raw, found: false } : (ansLens[k] ? { text: ansLens[k].raw, found: true } : { text: '', found: false });
    let sAdj = getS(kAdj);
    let sHyp = getS(kHyp);
    const singleAns = _extractSingleNumAnswer(a);
    if (!isFindAngle && singleAns) {
      const u = (sAdj.text.match(/\b(km|dm|cm|mm|m)\b/) || sHyp.text.match(/\b(km|dm|cm|mm|m)\b/) || ['', ''])[1];
      const txt = singleAns.unit ? singleAns.raw : (singleAns.raw + (u ? ' ' + u : ''));
      if (sHyp.text && !sAdj.text) sAdj = { text: txt, found: true };
      else if (sAdj.text && !sHyp.text) sHyp = { text: txt, found: true };
    }

    const x0 = 56, y0 = 128, xTop = 56, yTop = 34, xRight = 232, yRight = 128;
    const pill = (x, y, txt, isFound, isHyp) => {
      if (!txt) return '';
      const bg = isFound ? '#dcfce7' : (isHyp ? '#fef2f2' : '#dbeafe');
      const bd = isFound ? '#16a34a' : (isHyp ? '#dc2626' : '#2563eb');
      const fg = isFound ? '#14532d' : (isHyp ? '#991b1b' : '#1e3a8a');
      const bw = Math.max(54, Math.min(130, txt.length * 6.5 + 14));
      return `<g><rect x="${(x - bw / 2).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="${bw.toFixed(1)}" height="19" rx="6" fill="${bg}" stroke="${bd}" stroke-width="${isFound ? 1.8 : 1.2}"/><text x="${x.toFixed(1)}" y="${(y + 3.2).toFixed(1)}" text-anchor="middle" font-size="10.2" font-weight="900" fill="${fg}">${_ptEsc(isFound ? '✓ ' + txt : txt)}</text></g>`;
    };

    return `<svg viewBox="0 0 320 176" style="width:100%; max-width:320px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Schéma corrigé Cosinus">
      <polygon points="${x0},${y0} ${xRight},${yRight} ${xTop},${yTop}" fill="rgba(59,130,246,0.08)" stroke="#94a3b8" stroke-width="1.6"/>
      <rect x="${x0}" y="${y0 - 13}" width="13" height="13" fill="none" stroke="#334155" stroke-width="1.8"/>
      <line x1="${x0}" y1="${y0}" x2="${xRight}" y2="${yRight}" stroke="${sAdj.found ? '#16a34a' : '#2563eb'}" stroke-width="3.6" stroke-linecap="round"/>
      <line x1="${xTop}" y1="${yTop}" x2="${xRight}" y2="${yRight}" stroke="${sHyp.found ? '#16a34a' : '#dc2626'}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M ${xRight - 36} ${yRight} A 36 36 0 0 1 ${xRight - 31} ${yRight - 17}" fill="none" stroke="${degFound ? '#16a34a' : '#ea580c'}" stroke-width="3"/>
      <text x="${xRight - 42}" y="${yRight - 10}" text-anchor="end" font-size="11.5" font-weight="900" fill="${degFound ? '#15803d' : '#c2410c'}">${_ptEsc(degTxt)}</text>
      <text x="${x0 - 10}" y="${y0 + 12}" text-anchor="end" font-size="13" font-weight="900" fill="#0f172a">${vRA}</text>
      <text x="${xTop - 10}" y="${yTop + 4}" text-anchor="end" font-size="13" font-weight="900" fill="#0f172a">${vTop}</text>
      <text x="${xRight + 10}" y="${yRight + 12}" font-size="13" font-weight="900" fill="#c2410c">${vAngle}</text>
      ${pill((x0 + xRight) / 2, y0 + 17, sAdj.text || `Adjacent [${vRA}${vAngle}]`, sAdj.found, false)}
      ${pill((xTop + xRight) / 2 + 26, (yTop + yRight) / 2 - 12, sHyp.text || `Hypoténuse [${vTop}${vAngle}]`, sHyp.found, true)}
      <text x="160" y="169" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">cos(${vAngle}̂) = ${vRA}${vAngle} (Adjacent) ÷ ${vTop}${vAngle} (Hypoténuse)${isFindAngle ? ' • Arccos' : ''}</text>
    </svg>`;
  }

  function _renderVolumeSvg(q, a, d, meta) {
    const all = `${q} ${a} ${d}`;
    const low = all.toLowerCase();
    const isCone = /c[oô]ne/.test(low);
    const isPyr  = /pyramide/.test(low);
    const isCyl  = /cylindre/.test(low);
    const hasLitre = /litre|\bdm³|\b\d+\s*L\b/.test(all);

    const mR = q.match(/rayon[^0-9]{0,14}(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?/i);
    const mH = q.match(/hauteur[^0-9]{0,14}(\d+(?:[.,]\d+)?)\s*(km|dm|cm|mm|m)?/i);
    const mB = q.match(/base[^0-9]{0,22}(\d+(?:[.,]\d+)?)\s*(cm²|dm²|m²|cm|dm|m)?/i);
    const ansClean = String(a || '').slice(0, 32);

    let solidSvg = '';
    let formula = '';
    if (isCone) {
      solidSvg = `
        <polygon points="105,22 52,120 158,120" fill="rgba(14,165,233,0.18)" stroke="#0284c7" stroke-width="2.2"/>
        <ellipse cx="105" cy="120" rx="53" ry="13" fill="rgba(2,132,199,0.22)" stroke="#0284c7" stroke-width="2"/>
        <line x1="105" y1="22" x2="105" y2="120" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
        <line x1="105" y1="120" x2="158" y2="120" stroke="#2563eb" stroke-width="2.2"/>
        ${mH ? `<text x="111" y="74" font-size="10.5" font-weight="900" fill="#dc2626">h = ${_ptEsc(mH[1])}${mH[2] ? ' ' + mH[2] : ''}</text>` : ''}
        ${mR ? `<text x="132" y="138" text-anchor="middle" font-size="10.5" font-weight="900" fill="#2563eb">r = ${_ptEsc(mR[1])}${mR[2] ? ' ' + mR[2] : ''}</text>` : ''}`;
      formula = 'Cône (pointu → ÷ 3) : V = (π × r² × h) ÷ 3';
    } else if (isPyr) {
      solidSvg = `
        <polygon points="105,20 46,118 126,128 164,98" fill="rgba(139,92,246,0.18)" stroke="#7c3aed" stroke-width="2.2"/>
        <line x1="105" y1="20" x2="126" y2="128" stroke="#7c3aed" stroke-width="2"/>
        <line x1="46" y1="118" x2="84" y2="92" stroke="#7c3aed" stroke-width="1.4" stroke-dasharray="4,3"/>
        <line x1="84" y1="92" x2="164" y2="98" stroke="#7c3aed" stroke-width="1.4" stroke-dasharray="4,3"/>
        <line x1="105" y1="20" x2="105" y2="108" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
        ${mH ? `<text x="111" y="72" font-size="10.5" font-weight="900" fill="#dc2626">h = ${_ptEsc(mH[1])}${mH[2] ? ' ' + mH[2] : ''}</text>` : ''}
        ${mB ? `<text x="105" y="142" text-anchor="middle" font-size="10" font-weight="900" fill="#6d28d9">Base : ${_ptEsc(mB[1])}${mB[2] ? ' ' + mB[2] : ''}</text>` : ''}`;
      formula = 'Pyramide (pointue → ÷ 3) : V = (Aire_base × h) ÷ 3';
    } else if (isCyl) {
      solidSvg = `
        <rect x="60" y="34" width="90" height="86" fill="rgba(16,185,129,0.15)" stroke="none"/>
        <line x1="60" y1="34" x2="60" y2="120" stroke="#059669" stroke-width="2.2"/>
        <line x1="150" y1="34" x2="150" y2="120" stroke="#059669" stroke-width="2.2"/>
        <ellipse cx="105" cy="34" rx="45" ry="12" fill="rgba(16,185,129,0.22)" stroke="#059669" stroke-width="2"/>
        <ellipse cx="105" cy="120" rx="45" ry="12" fill="rgba(16,185,129,0.18)" stroke="#059669" stroke-width="2"/>
        <line x1="105" y1="34" x2="150" y2="34" stroke="#2563eb" stroke-width="2"/>
        ${mR ? `<text x="127" y="29" text-anchor="middle" font-size="10" font-weight="900" fill="#2563eb">r=${_ptEsc(mR[1])}</text>` : ''}
        ${mH ? `<text x="156" y="80" font-size="10.5" font-weight="900" fill="#dc2626">h=${_ptEsc(mH[1])}</text>` : ''}`;
      formula = 'Cylindre : V = π × r² × h';
    } else {
      solidSvg = `
        <polygon points="48,54 134,54 162,32 76,32" fill="rgba(59,130,246,0.22)" stroke="#2563eb" stroke-width="2"/>
        <rect x="48" y="54" width="86" height="66" fill="rgba(59,130,246,0.14)" stroke="#2563eb" stroke-width="2"/>
        <polygon points="134,54 162,32 162,98 134,120" fill="rgba(37,99,235,0.24)" stroke="#2563eb" stroke-width="2"/>`;
      formula = 'Pavé / Prisme droit : V = Aire_base × h';
    }

    return `<svg viewBox="0 0 320 164" style="width:100%; max-width:320px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Schéma corrigé Volume">
      ${solidSvg}
      <rect x="186" y="40" width="122" height="58" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="1.8"/>
      <text x="247" y="58" text-anchor="middle" font-size="9.5" font-weight="900" fill="#166534">VOLUME CALCULÉ</text>
      <text x="247" y="79" text-anchor="middle" font-size="12" font-weight="900" fill="#14532d">✓ ${_ptEsc(ansClean)}</text>
      ${hasLitre ? '<rect x="192" y="106" width="110" height="22" rx="6" fill="#eef2ff" stroke="#6366f1" stroke-width="1.2"/><text x="247" y="121" text-anchor="middle" font-size="10" font-weight="900" fill="#312e81">💧 1 dm³ = 1 L</text>' : ''}
      <text x="160" y="156" text-anchor="middle" font-size="9.8" font-weight="800" fill="#475569">${_ptEsc(formula)}</text>
    </svg>`;
  }

  function _renderPercentBarCorrSvg(q, a, d, meta) {
    const mPct = q.match(/(\d+(?:[.,]\d+)?)\s*%/);
    if (!mPct) return '';
    const pct = parseFloat(mPct[1].replace(',', '.'));
    if (isNaN(pct) || pct <= 0 || pct >= 100) return '';
    const isDown = /r[eé]duction|remise|baisse|sold|diminu/i.test(`${q} ${a} ${d}`);
    const coeff = isDown ? (1 - pct / 100) : (1 + pct / 100);
    const coeffStr = String(Math.round(coeff * 1000) / 1000).replace('.', ',');
    const col = isDown ? '#dc2626' : '#16a34a';
    const wBase = 170;
    const wFinal = Math.max(48, Math.min(248, Math.round(wBase * coeff)));
    const ansClean = String(a || '').slice(0, 26);

    return `<svg viewBox="0 0 320 124" style="width:100%; max-width:320px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Schéma barre pourcentage">
      <text x="16" y="20" font-size="10" font-weight="900" fill="#334155">Prix initial (100 %)</text>
      <rect x="16" y="25" width="${wBase}" height="22" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
      <text x="${16 + wBase / 2}" y="40" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">100 %</text>

      <text x="16" y="64" font-size="10" font-weight="900" fill="${col}">Après ${isDown ? '−' : '+'}${mPct[1]} % (× ${coeffStr})</text>
      <rect x="16" y="69" width="${wFinal}" height="24" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
      <text x="${16 + wFinal / 2}" y="85" text-anchor="middle" font-size="11" font-weight="900" fill="#14532d">✓ ${_ptEsc(ansClean)}</text>

      <text x="160" y="114" text-anchor="middle" font-size="9.8" font-weight="800" fill="#475569">${isDown ? `Baisse de ${mPct[1]} % : on garde ${100 - pct} % → × ${coeffStr}` : `Hausse de ${mPct[1]} % : on obtient ${100 + pct} % → × ${coeffStr}`}</text>
    </svg>`;
  }

  function _renderEquationBalanceSvg(q, a, d, meta) {
    const mEq = q.match(/([-+−]?\s*\d*\s*x(?:\s*[+\-−]\s*\d+)?)\s*=\s*([-+−]?\s*\d*\s*x?(?:\s*[+\-−]\s*\d+)?)/i);
    if (!mEq) return '';
    const lhs = mEq[1].replace(/\s+/g, ' ').trim();
    const rhs = mEq[2].replace(/\s+/g, ' ').trim();
    const mAns = `${a} ${d}`.match(/x\s*=\s*([-−]?\d+(?:[.,]\d+)?(?:\/\d+)?)/i) || `${a}`.match(/^([-−]?\d+(?:[.,]\d+)?(?:\/\d+)?)$/);
    const ansTxt = mAns ? `x = ${mAns[1]}` : String(a || '').slice(0, 22);

    const mConst = lhs.match(/([+\-−])\s*(\d+)\s*$/);
    const stepOp = mConst
      ? (mConst[1] === '+' ? `− ${mConst[2]} des 2 côtés` : `+ ${mConst[2]} des 2 côtés`)
      : 'Même opération des 2 côtés';

    return `<svg viewBox="0 0 320 156" style="width:100%; max-width:320px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Balance visuelle équation">
      <polygon points="160,118 140,140 180,140" fill="#475569"/>
      <line x1="160" y1="54" x2="160" y2="118" stroke="#334155" stroke-width="3.5"/>
      <line x1="48" y1="56" x2="272" y2="56" stroke="#1e3a8a" stroke-width="4" stroke-linecap="round"/>
      <circle cx="160" cy="56" r="5" fill="#4f46e5"/>
      <rect x="20" y="22" width="114" height="30" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
      <text x="77" y="42" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1e3a8a">${_ptEsc(lhs)}</text>
      <rect x="186" y="22" width="114" height="30" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
      <text x="243" y="42" text-anchor="middle" font-size="12.5" font-weight="900" fill="#92400e">${_ptEsc(rhs)}</text>
      <rect x="74" y="66" width="172" height="21" rx="999" fill="#eef2ff" stroke="#6366f1" stroke-width="1.3"/>
      <text x="160" y="80" text-anchor="middle" font-size="9.8" font-weight="900" fill="#312e81">⚖️ ${_ptEsc(stepOp)}</text>
      <rect x="96" y="92" width="128" height="23" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.8"/>
      <text x="160" y="108" text-anchor="middle" font-size="11.5" font-weight="900" fill="#14532d">✓ ${_ptEsc(ansTxt)}</text>
      <text x="160" y="152" text-anchor="middle" font-size="9.4" font-weight="800" fill="#475569">Équation en équilibre : on isole x en gardant l’égalité</text>
    </svg>`;
  }

  function _renderRelatifsLineSvg(q, a, d, meta) {
    const cleanQ = q.replace(/−/g, '-').replace(/,/g, '.');
    const mOp = cleanQ.match(/(?:^|[:\s])\(\s*([+-]?\d+(?:\.\d+)?)\s*\)\s*([+-])\s*\(\s*([+-]?\d+(?:\.\d+)?)\s*\)/)
      || cleanQ.match(/(?:^|[:\s])([+-]?\d+(?:\.\d+)?)\s*([+-])\s*\(\s*([+-]?\d+(?:\.\d+)?)\s*\)/)
      || cleanQ.match(/(?:^|[:\s])\(\s*([+-]?\d+(?:\.\d+)?)\s*\)\s*([+-])\s*([+-]?\d+(?:\.\d+)?)(?=\s|$|=|\?)/)
      || cleanQ.match(/(?:^|[:\s])(-\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)(?=\s|$|=|\?)/);
    if (!mOp) return '';
    const v1 = parseFloat(mOp[1]);
    const op = mOp[2];
    const v2 = parseFloat(mOp[3]);
    if (isNaN(v1) || isNaN(v2)) return '';
    const delta = (op === '+') ? v2 : -v2;
    const res = Math.round((v1 + delta) * 100) / 100;
    if (Math.abs(v1) > 40 || Math.abs(res) > 40) return '';

    const lo = Math.min(0, v1, res) - 2;
    const hi = Math.max(0, v1, res) + 2;
    const span = Math.max(4, hi - lo);
    const mapX = (v) => 24 + ((v - lo) / span) * 272;
    const x0 = mapX(0), xStart = mapX(v1), xEnd = mapX(res);
    const fmt = (n) => (n < 0 ? '−' + String(Math.abs(n)).replace('.', ',') : String(n).replace('.', ','));
    const jumpCol = delta >= 0 ? '#16a34a' : '#dc2626';
    const jumpLbl = `${delta >= 0 ? '+' : '−'}${String(Math.abs(delta)).replace('.', ',')}`;
    const midX = (xStart + xEnd) / 2;

    return `<svg viewBox="0 0 320 128" style="width:100%; max-width:320px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Droite graduée nombres relatifs">
      <line x1="16" y1="84" x2="304" y2="84" stroke="#334155" stroke-width="2.4"/>
      <polygon points="304,84 296,79 296,89" fill="#334155"/>
      <line x1="${x0.toFixed(1)}" y1="76" x2="${x0.toFixed(1)}" y2="92" stroke="#0f172a" stroke-width="2.2"/>
      <text x="${x0.toFixed(1)}" y="105" text-anchor="middle" font-size="10.5" font-weight="900" fill="#64748b">0</text>
      <path d="M ${xStart.toFixed(1)} 78 Q ${midX.toFixed(1)} 28 ${xEnd.toFixed(1)} 78" fill="none" stroke="${jumpCol}" stroke-width="2.8" stroke-dasharray="5,3"/>
      <rect x="${(midX - 24).toFixed(1)}" y="18" width="48" height="20" rx="6" fill="${delta >= 0 ? '#dcfce7' : '#fee2e2'}" stroke="${jumpCol}" stroke-width="1.4"/>
      <text x="${midX.toFixed(1)}" y="32" text-anchor="middle" font-size="11" font-weight="900" fill="${delta >= 0 ? '#14532d' : '#991b1b'}">${jumpLbl} ${delta >= 0 ? '→' : '←'}</text>
      <circle cx="${xStart.toFixed(1)}" cy="84" r="5" fill="#2563eb" stroke="#ffffff" stroke-width="1.6"/>
      <text x="${xStart.toFixed(1)}" y="106" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${fmt(v1)}</text>
      <circle cx="${xEnd.toFixed(1)}" cy="84" r="6" fill="#16a34a" stroke="#ffffff" stroke-width="1.8"/>
      <rect x="${(xEnd - 24).toFixed(1)}" y="96" width="48" height="19" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
      <text x="${xEnd.toFixed(1)}" y="109" text-anchor="middle" font-size="11" font-weight="900" fill="#14532d">✓ ${fmt(res)}</text>
      <text x="160" y="124" text-anchor="middle" font-size="9.4" font-weight="800" fill="#475569">Départ en ${fmt(v1)}, puis déplacement de ${jumpLbl} → ${fmt(res)}</text>
    </svg>`;
  }

  function _renderProbaWheelSvg(q, a, d, meta) {
    const mF = `${a} ${d}`.match(/\b(\d{1,2})\s*\/\s*(\d{1,2})\b/);
    if (!mF) return '';
    const num = parseInt(mF[1], 10);
    const den = parseInt(mF[2], 10);
    if (!den || num < 0 || num > den || den > 36) return '';
    const pct = Math.round((num / den) * 1000) / 10;
    const cx = 86, cy = 76, R = 52;

    let sectorsSvg = '';
    if (den <= 12) {
      for (let i = 0; i < den; i++) {
        const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / den;
        const a2 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / den;
        const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
        const x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
        const large = (a2 - a1) > Math.PI ? 1 : 0;
        const isFav = i < num;
        sectorsSvg += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${isFav ? '#22c55e' : '#e2e8f0'}" fill-opacity="${isFav ? '0.82' : '0.85'}" stroke="#ffffff" stroke-width="1.8"/>`;
      }
    } else {
      const ang = (num / den) * 2 * Math.PI;
      const x2 = cx + R * Math.cos(-Math.PI / 2 + ang);
      const y2 = cy + R * Math.sin(-Math.PI / 2 + ang);
      const large = ang > Math.PI ? 1 : 0;
      sectorsSvg = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/>` +
        (num === den
          ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#22c55e" fill-opacity="0.82"/>`
          : (num > 0 ? `<path d="M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="#22c55e" fill-opacity="0.82" stroke="#ffffff" stroke-width="1.6"/>` : ''));
    }

    return `<svg viewBox="0 0 320 152" style="width:100%; max-width:320px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Roue des probabilités">
      ${sectorsSvg}
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#1e293b" stroke-width="2"/>
      <rect x="164" y="28" width="140" height="86" rx="11" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.8"/>
      <text x="234" y="48" text-anchor="middle" font-size="9.5" font-weight="900" fill="#166534">ISSUES FAVORABLES</text>
      <text x="234" y="72" text-anchor="middle" font-size="14" font-weight="900" fill="#14532d">✓ ${num} sur ${den}</text>
      <text x="234" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">≈ ${String(pct).replace('.', ',')} %</text>
      <text x="234" y="106" text-anchor="middle" font-size="8.8" font-weight="800" fill="#475569">0 ≤ p(A) ≤ 1</text>
      <text x="160" y="144" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">p(A) = issues favorables (${num}) ÷ total (${den})</text>
    </svg>`;
  }

  function buildPythThalesCorrectionSvg(qHtml, ansHtml, detailHtml, metaHint) {
    const q = _ptStrip(qHtml);
    const a = _ptStrip(ansHtml);
    const d = _ptStrip(detailHtml);
    const kind = _detectThalesVsPyth(q, a, d, metaHint);
    if (kind === 'thales') return _renderThalesSvg(q, a, d, metaHint);
    if (kind === 'pythagore') return _renderPythagoreSvg(q, a, d, metaHint);
    if (kind === 'cosinus') return _renderCosinusSvg(q, a, d, metaHint);
    if (kind === 'volume') return _renderVolumeSvg(q, a, d, metaHint);
    if (kind === 'pourcentage') return _renderPercentBarCorrSvg(q, a, d, metaHint);
    if (kind === 'equation') return _renderEquationBalanceSvg(q, a, d, metaHint);
    if (kind === 'relatifs') return _renderRelatifsLineSvg(q, a, d, metaHint);
    if (kind === 'probabilite') return _renderProbaWheelSvg(q, a, d, metaHint);
    return '';
  }

  function renderPythThalesCorrectionSvgHtml(qHtml, ansHtml, detailHtml, metaHint, opts) {
    const svg = buildPythThalesCorrectionSvg(qHtml, ansHtml, detailHtml, metaHint);
    if (!svg) return '';
    const compact = !!(opts && opts.compact);
    return `<div class="ph-geo-corr-svg ${compact ? 'is-compact' : ''}" style="margin:${compact ? '6px auto 2px' : '8px auto 4px'}; padding:${compact ? '6px 8px' : '8px 10px'}; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; max-width:${compact ? '300px' : '350px'}; text-align:center;">
      <div style="font-size:0.7rem; font-weight:900; color:#4338ca; text-transform:uppercase; letter-spacing:0.04em; margin-bottom:3px;">📐 Schéma de la situation</div>
      ${svg}
    </div>`;
  }

  window.buildPythThalesCorrectionSvg = buildPythThalesCorrectionSvg;
  window.renderPythThalesCorrectionSvgHtml = renderPythThalesCorrectionSvgHtml;
  window.buildGeoCorrectionSvg = buildPythThalesCorrectionSvg;
  window.renderGeoCorrectionSvgHtml = renderPythThalesCorrectionSvgHtml;
})();


/* ==================== FORMATAGE AUTOMATIQUE DES FRACTIONS HORIZONTALES (v252) ==================== */
function formatInlineFractionsHtml(html) {
  const s = String(html == null ? '' : html);
  if (!s.includes('/')) return s;
  const mkFrac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  // Ne transformer que les segments texte hors balises HTML (<...>)
  return s.split(/(<[^>]+>)/g).map((seg, idx) => {
    if (idx % 2 === 1) return seg; // balise HTML intacte
    let out = seg;
    // 1. Fractions entre parenthèses type (a×c)/(b×d) ou (18 + 6) / (10 − 4)
    out = out.replace(/\(([a-zA-Z0-9\s×+\-−]+)\)\s*\/\s*\(([a-zA-Z0-9\s×+\-−]+)\)/g, (_, n, d) => mkFrac(n.trim(), d.trim()));
    // 2. Rapports géométriques de Thalès (AM/AB, AN/AC, MN/BC)
    out = out.replace(/\b([A-Z]{2})\s*\/\s*([A-Z]{2})\b/g, (full, n, d) => {
      if (n === 'KM' || d === 'KM') return full;
      return mkFrac(n, d);
    });
    // 3. Fractions littérales simples (a/b, c/d, d/c, x/10, 1/10³)
    out = out.replace(/\b([a-z]|1)\s*\/\s*(10[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[a-z]|\d+)\b/g, (full, n, d) => {
      if ((n === 'm' || n === 'L' || n === 'g') && (d === 's' || d === 'L' || d === 'h' || d === 'm')) return full;
      if (n === 'L' && d === 's') return full;
      return mkFrac(n, d);
    });
    // 4. Fractions numériques simples (ex: 3/4, 1/2, 20/100, 42/56, 30/60) — protège les scores (/20, /100) et dates
    out = out.replace(/(^|[\s(×÷=+−\-:;«])(\d{1,3})\s*\/\s*(\d{1,3})(?=$|[\s),.;:!?»×÷=+−\-])/g, (full, pre, n, d, offset, whole) => {
      // Éviter de transformer les scores "8/10" ou "14/20" quand précédés de "score", "note", "≥"
      const ctxBefore = whole.slice(Math.max(0, offset - 14), offset).toLowerCase();
      if (/(?:score|note|≥|sur|q\d|question|étape|etape|sur\s)/.test(ctxBefore)) return full;
      return pre + mkFrac(n, d);
    });
    return out;
  }).join('');
}
window.formatInlineFractionsHtml = formatInlineFractionsHtml;


/* ==================== MODE SOMBRE & SYNTHÈSE MATHÉMATIQUE UNIFIÉS (v271) ==================== */
(function () {
  'use strict';
  const DM_KEY = 'ph_maths4e_dark_mode_v1';

  function _applyDark(isDark) {
    if (!document.body) return;
    document.body.classList.toggle('dark-mode', !!isDark);
    ['btnHubDark', 'btnSessionDark', 'btnStudentDark'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = (id === 'btnHubDark') ? (isDark ? '☀️' : '🌙') : (isDark ? '☀️ Clair' : '🌙 Sombre');
      el.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    });
  }

  function _toggleDark(forceVal) {
    const next = typeof forceVal === 'boolean' ? forceVal : !(document.body && document.body.classList.contains('dark-mode'));
    try { localStorage.setItem(DM_KEY, next ? '1' : '0'); } catch (e) {}
    _applyDark(next);
  }

  function _mathToSpeech(html) {
    let s = String(html || '');
    s = s.replace(/<span[^>]*class="num"[^>]*>(.*?)<\/span>\s*<span[^>]*class="den"[^>]*>(.*?)<\/span>/gi, '$1 sur $2');
    s = s.replace(/<mfrac>\s*<mn>([^<]+)<\/mn>\s*<mn>([^<]+)<\/mn>\s*<\/mfrac>/gi, (_, a, b) => `${a} sur ${b}`);
    s = s.replace(/<mfrac>\s*<mrow>([\s\S]*?)<\/mrow>\s*<mrow>([\s\S]*?)<\/mrow>\s*<\/mfrac>/gi, (_, a, b) => `${a} sur ${b}`);
    s = s.replace(/<sup>\s*2\s*<\/sup>/gi, ' au carré ');
    s = s.replace(/<sup>\s*3\s*<\/sup>/gi, ' au cube ');
    s = s.replace(/<sup>([^<]+)<\/sup>/gi, ' puissance $1 ');
    s = s.replace(/<[^>]+>/g, ' ');
    s = s.replace(/&nbsp;/g, ' ').replace(/&times;/g, ' fois ').replace(/&divide;/g, ' divisé par ').replace(/&minus;/g, ' moins ');
    s = s.replace(/√\s*(\d+)/g, 'racine carrée de $1');
    s = s.replace(/²/g, ' au carré ').replace(/³/g, ' au cube ');
    s = s.replace(/×/g, ' fois ').replace(/÷/g, ' divisé par ');
    s = s.replace(/(\d+)\s*\/\s*(\d+)/g, '$1 sur $2');
    s = s.replace(/[−–-]/g, ' moins ').replace(/\+/g, ' plus ').replace(/=/g, ' égale ');
    s = s.replace(/%/g, ' pour cent ').replace(/°/g, ' degrés ').replace(/€/g, ' euros ');
    return s.replace(/\s+/g, ' ').trim();
  }

  if (typeof window.applyDarkModeUI !== 'function') window.applyDarkModeUI = _applyDark;
  if (typeof window.toggleDarkMode !== 'function') window.toggleDarkMode = _toggleDark;
  if (typeof window.mathHtmlToFrenchSpeech !== 'function') window.mathHtmlToFrenchSpeech = _mathToSpeech;

  let saved = false;
  try { saved = localStorage.getItem(DM_KEY) === '1'; } catch (e) {}
  if (document.body) _applyDark(saved);
  else document.addEventListener('DOMContentLoaded', () => _applyDark(saved));
})();


/* ==================== FERMETURE CLAVIER ÉCHAP UNIVERSELLE MODALES v245–v278 ==================== */
(function () {
  'use strict';
  if (window.__PH_GLOBAL_ESC_BOUND) return;
  window.__PH_GLOBAL_ESC_BOUND = true;
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const isVis = (id) => {
      const el = document.getElementById(id);
      return !!(el && (el.classList.contains('open') || (el.style.display && el.style.display !== 'none')));
    };
    if (isVis('phDevoirCommunOverlay')) {
      if (window.PH_DC50_356 && window.PH_DC50_356.close) window.PH_DC50_356.close();
      else document.getElementById('phDevoirCommunOverlay').style.display = 'none';
      return;
    }
    if (isVis('phPrepareDsOverlay')) {
      if (window.PH_PREP_DS_356 && window.PH_PREP_DS_356.close) window.PH_PREP_DS_356.close();
      else document.getElementById('phPrepareDsOverlay').style.display = 'none';
      return;
    }
    if (isVis('phGeoConstOverlay')) {
      if (window.PH_GEO_CONST_350 && window.PH_GEO_CONST_350.closeTbi) window.PH_GEO_CONST_350.closeTbi();
      else document.getElementById('phGeoConstOverlay').style.display = 'none';
      return;
    }
    if (isVis('phSeance55Overlay')) {
      if (window.PH_SEANCE55_350 && window.PH_SEANCE55_350.minimize) window.PH_SEANCE55_350.minimize();
      else document.getElementById('phSeance55Overlay').style.display = 'none';
      return;
    }
    if (isVis('phFormulesOverlay')) {
      if (window.PH_FORMULES_345 && window.PH_FORMULES_345.closeTbi) window.PH_FORMULES_345.closeTbi();
      else document.getElementById('phFormulesOverlay').style.display = 'none';
      return;
    }
    if (isVis('phSolveurOverlay')) {
      if (window.PH_SOLVEUR_345 && window.PH_SOLVEUR_345.closeTbi) window.PH_SOLVEUR_345.closeTbi();
      else document.getElementById('phSolveurOverlay').style.display = 'none';
      return;
    }
    if (isVis('phPasserelleOverlay')) {
      if (window.PH_PASSERELLE_340 && window.PH_PASSERELLE_340.closeTbi) window.PH_PASSERELLE_340.closeTbi();
      else document.getElementById('phPasserelleOverlay').style.display = 'none';
      return;
    }
    if (isVis('phParentsExpressOverlay')) {
      if (window.PH_PARENTS_340 && window.PH_PARENTS_340.close) window.PH_PARENTS_340.close();
      else document.getElementById('phParentsExpressOverlay').style.display = 'none';
      return;
    }
    if (isVis('phBuzzerOverlay')) {
      if (window.PH_BUZZER_340 && window.PH_BUZZER_340.close) window.PH_BUZZER_340.close();
      else document.getElementById('phBuzzerOverlay').style.display = 'none';
      return;
    }
    if (isVis('phTbiShadeRoot')) {
      if (window.PH_TBI_SHADE && window.PH_TBI_SHADE.close) window.PH_TBI_SHADE.close();
      else document.getElementById('phTbiShadeRoot').style.display = 'none';
      return;
    }
    if (isVis('phOfflinePackOverlay')) {
      document.getElementById('phOfflinePackOverlay').style.display = 'none';
      return;
    }
    if (isVis('phStudioDnlOverlay')) {
      if (window.PH_STUDIO_DNL_330 && window.PH_STUDIO_DNL_330.closeTbi) window.PH_STUDIO_DNL_330.closeTbi();
      else document.getElementById('phStudioDnlOverlay').style.display = 'none';
      return;
    }
    if (isVis('phEscapeMafateOverlay')) {
      if (window.PH_ESCAPE_MAFATE_330 && window.PH_ESCAPE_MAFATE_330.close) window.PH_ESCAPE_MAFATE_330.close();
      else document.getElementById('phEscapeMafateOverlay').style.display = 'none';
      return;
    }
    if (isVis('phGraderOverlay')) {
      if (window.PH_GRADER_330 && window.PH_GRADER_330.close) window.PH_GRADER_330.close();
      else document.getElementById('phGraderOverlay').style.display = 'none';
      return;
    }
    if (isVis('phThalesOverlay')) {
      if (window.PH_THALES_325 && window.PH_THALES_325.closeTbi) window.PH_THALES_325.closeTbi();
      else document.getElementById('phThalesOverlay').style.display = 'none';
      return;
    }
    if (isVis('phLitteralOverlay')) {
      if (window.PH_LITTERAL_325 && window.PH_LITTERAL_325.closeTbi) window.PH_LITTERAL_325.closeTbi();
      else document.getElementById('phLitteralOverlay').style.display = 'none';
      return;
    }
    if (isVis('phRelatifsOverlay')) {
      if (window.PH_RELATIFS_325 && window.PH_RELATIFS_325.closeTbi) window.PH_RELATIFS_325.closeTbi();
      else document.getElementById('phRelatifsOverlay').style.display = 'none';
      return;
    }
    if (isVis('phPythagoreOverlay')) {
      if (window.PH_PYTHAGORE_325 && window.PH_PYTHAGORE_325.closeTbi) window.PH_PYTHAGORE_325.closeTbi();
      else document.getElementById('phPythagoreOverlay').style.display = 'none';
      return;
    }
    if (isVis('phPropOverlay')) {
      if (window.PH_PROP_325 && window.PH_PROP_325.closeTbi) window.PH_PROP_325.closeTbi();
      else document.getElementById('phPropOverlay').style.display = 'none';
      return;
    }
    if (isVis('phCosinusOverlay')) {
      if (window.PH_COSINUS_320 && window.PH_COSINUS_320.closeTbi) window.PH_COSINUS_320.closeTbi();
      else document.getElementById('phCosinusOverlay').style.display = 'none';
      return;
    }
    if (isVis('phPuissancesOverlay')) {
      if (window.PH_PUISSANCES_320 && window.PH_PUISSANCES_320.closeTbi) window.PH_PUISSANCES_320.closeTbi();
      else document.getElementById('phPuissancesOverlay').style.display = 'none';
      return;
    }
    if (isVis('phArithOverlay')) {
      if (window.PH_ARITH_312 && window.PH_ARITH_312.closeTbi) window.PH_ARITH_312.closeTbi();
      else document.getElementById('phArithOverlay').style.display = 'none';
      return;
    }
    if (isVis('phStatsOverlay')) {
      if (window.PH_STATS_308 && window.PH_STATS_308.closeTbi) window.PH_STATS_308.closeTbi();
      else document.getElementById('phStatsOverlay').style.display = 'none';
      return;
    }
    if (isVis('phVolumesOverlay')) {
      if (window.PH_VOLUMES_304 && window.PH_VOLUMES_304.closeTbi) window.PH_VOLUMES_304.closeTbi();
      else document.getElementById('phVolumesOverlay').style.display = 'none';
      return;
    }
    if (isVis('phProbasOverlay')) {
      if (window.PH_PROBAS_304 && window.PH_PROBAS_304.closeTbi) window.PH_PROBAS_304.closeTbi();
      else document.getElementById('phProbasOverlay').style.display = 'none';
      return;
    }
    if (isVis('phMoodleXmlOverlay')) {
      if (window.PH_MOODLE_XML_300 && window.PH_MOODLE_XML_300.close) window.PH_MOODLE_XML_300.close();
      else document.getElementById('phMoodleXmlOverlay').style.display = 'none';
      return;
    }
    if (isVis('phTrianglesOverlay')) {
      if (window.PH_TRIANGLES_300 && window.PH_TRIANGLES_300.closeTbi) window.PH_TRIANGLES_300.closeTbi();
      else document.getElementById('phTrianglesOverlay').style.display = 'none';
      return;
    }
    if (isVis('phVitesseOverlay')) {
      if (window.PH_VITESSE_300 && window.PH_VITESSE_300.closeTbi) window.PH_VITESSE_300.closeTbi();
      else document.getElementById('phVitesseOverlay').style.display = 'none';
      return;
    }
    if (isVis('phCercleOverlay')) {
      if (window.PH_CERCLE_294 && window.PH_CERCLE_294.closeTbi) window.PH_CERCLE_294.closeTbi();
      else document.getElementById('phCercleOverlay').style.display = 'none';
      return;
    }
    if (isVis('phFonctionsOverlay')) {
      if (window.PH_FONCTIONS_294 && window.PH_FONCTIONS_294.closeTbi) window.PH_FONCTIONS_294.closeTbi();
      else document.getElementById('phFonctionsOverlay').style.display = 'none';
      return;
    }
    if (isVis('phBarresOverlay')) {
      if (window.PH_BARRES_290 && window.PH_BARRES_290.closeTbi) window.PH_BARRES_290.closeTbi();
      else document.getElementById('phBarresOverlay').style.display = 'none';
      return;
    }
    if (isVis('phBatailleFracOverlay')) {
      if (window.PH_BAT_FRAC && window.PH_BAT_FRAC.closeTbi) window.PH_BAT_FRAC.closeTbi();
      else document.getElementById('phBatailleFracOverlay').style.display = 'none';
      return;
    }
    if (isVis('phMotusOverlay')) {
      if (window.PH_MOTUS_281 && window.PH_MOTUS_281.closeTbi) window.PH_MOTUS_281.closeTbi();
      else document.getElementById('phMotusOverlay').style.display = 'none';
      return;
    }
    if (isVis('phReperageOverlay')) {
      if (window.PH_REPERAGE_278 && window.PH_REPERAGE_278.closeTbi) window.PH_REPERAGE_278.closeTbi();
      else document.getElementById('phReperageOverlay').style.display = 'none';
      return;
    }
    if (isVis('phScratchTurtleOverlay')) {
      if (window.PH_SCRATCH_TURTLE && window.PH_SCRATCH_TURTLE.closeTbi) window.PH_SCRATCH_TURTLE.closeTbi();
      else document.getElementById('phScratchTurtleOverlay').style.display = 'none';
      return;
    }
    if (isVis('phDuoDuelOverlay')) {
      if (window.PH_V245 && window.PH_V245.closeDuo) window.PH_V245.closeDuo();
      else document.getElementById('phDuoDuelOverlay').style.display = 'none';
      return;
    }
    if (isVis('phPrereqTbiOverlay')) {
      document.getElementById('phPrereqTbiOverlay').style.display = 'none';
      return;
    }
    if (isVis('phSoundTimerTbiOverlay')) {
      if (window.PH_TBI_256 && window.PH_TBI_256.close) window.PH_TBI_256.close();
      else document.getElementById('phSoundTimerTbiOverlay').classList.remove('open');
      return;
    }
    if (isVis('phExamPlanOverlay')) {
      document.getElementById('phExamPlanOverlay').style.display = 'none';
      return;
    }
  });
})();


/* ==================== ANNONCEUR ARIA-LIVE RGAA (v280) ==================== */
window.phAnnounce = function (msg) {
  try {
    const el = document.getElementById('phLiveAnnounce');
    if (!el) return;
    el.textContent = '';
    setTimeout(() => { el.textContent = String(msg || ''); }, 20);
  } catch (e) {}
};
