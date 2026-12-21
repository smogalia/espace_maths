/* ==========================================================================
 * 📈 DÉFI NOTION DE FONCTION : IMAGE, ANTÉCÉDENT & TRACÉ — CH. 16 (v291 / v294)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Tableau de valeurs • Formule & Calcul • Lecture graphique
 *     interactive (clic + flèches de projection) • Placer 2 points & Tracer la droite
 *   • Anti-piège ciblé : inversion image/antécédent, oubli parenthèses (−a)²
 *   • Option 🇬🇧 DNL (OFF par défaut) avec audio en-GB, +25 XP, Heatmap & Cloud
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_fonctions_stats_v1';
  const MODES = [
    { id: 'mix',   label: '🔀 Mix (4 modes)' },
    { id: 'tab',   label: '📋 Tableau' },
    { id: 'calc',  label: '🧮 Formule f(x)' },
    { id: 'graph', label: '📉 Lecture graph.' },
    { id: 'plot',  label: '📏 Tracer droite' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtSigned = (n) => (n < 0 ? `−${String(Math.abs(n)).replace('.', ',')}` : String(n).replace('.', ','));

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3);
    } catch (e) {}
  }

  function announce(msg) {
    try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {}
  }

  function speakEn(txt) {
    try {
      if (window.PH_DNL_LEX && window.PH_DNL_LEX.speakEn) {
        window.PH_DNL_LEX.speakEn(txt);
        return;
      }
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(txt || ''));
      u.lang = 'en-GB';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') {
        return {
          ok: Number(p.ok) || 0,
          total: Number(p.total) || 0,
          bestStreak: Number(p.bestStreak) || 0
        };
      }
    } catch (e) {}
    return { ok: 0, total: 0, bestStreak: 0 };
  }

  function saveStats(s) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function normNum(s) {
    const clean = String(s == null ? '' : s)
      .trim()
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/−/g, '-')
      .replace(/^[xyfgh]\(?[^)]*\)?=/i, '');
    if (!clean || !/^-?\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function fmtAffineExpr(a, b) {
    let partA = '';
    if (a === 1) partA = 'x';
    else if (a === -1) partA = '−x';
    else if (a === 0.5) partA = '0,5x';
    else if (a === -0.5) partA = '−0,5x';
    else partA = `${fmtSigned(a)}x`;

    if (b === 0) return partA;
    return b > 0 ? `${partA} + ${b}` : `${partA} − ${Math.abs(b)}`;
  }

  const CURVE_PRESETS = [
    { pts: [[-4, -2], [-2, 2], [0, 0], [2, 2], [4, -1]] },
    { pts: [[-4, 3], [-2, 1], [0, -2], [2, 1], [4, 3]] },
    { pts: [[-4, -3], [-2, 0], [0, 3], [2, 0], [4, 2]] },
    { pts: [[-4, 1], [-2, -2], [0, 2], [2, 2], [4, -2]] },
    { pts: [[-4, 2], [-2, 2], [0, -1], [2, -3], [4, 1]] },
    { pts: [[-4, -1], [-2, 3], [0, 1], [2, -2], [4, 2]] }
  ];

  function evalPiecewise(pts, x) {
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] === x) return pts[i][1];
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      if (x > x1 && x < x2) {
        return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
      }
    }
    return null;
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['tab', 'calc', 'graph', 'plot']) : forcedMode;

    // 1. TABLEAU DE VALEURS
    if (m === 'tab') {
      const isQuad = Math.random() < 0.42;
      const xs = isQuad ? [-2, -1, 0, 1, 2, 3] : [-2, 0, 1, 3, 5];
      const fnName = pick(['f', 'g', 'h']);
      let ys = [];
      if (isQuad) {
        const c = rInt(-3, 2);
        ys = xs.map(x => x * x + c);
      } else {
        const a = pick([-2, 2, 3]);
        const b = rInt(-4, 4);
        ys = xs.map(x => a * x + b);
      }
      const askImage = Math.random() < 0.5;
      const idx = rInt(0, xs.length - 1);

      if (askImage) {
        const x0 = xs[idx];
        const y0 = ys[idx];
        const swapIdx = xs.indexOf(y0);
        const swapTrap = (swapIdx !== -1 && ys[swapIdx] !== y0) ? ys[swapIdx] : null;
        return {
          kind: 'tab',
          ask: 'image',
          fnName,
          xs, ys,
          targetX: x0,
          targetY: y0,
          answers: [y0],
          swapTrap,
          negSqTrap: null,
          promptFr: `À l’aide du tableau de valeurs, quelle est l’<strong>image</strong> de <strong>${fmtSigned(x0)}</strong> par la fonction <em>${fnName}</em> ?`,
          promptEn: `Using the table of values, find the output (image) ${fnName}(${x0}).`,
          hint: `L’image se lit sur la 2e ligne (${fnName}(x)) : cherche ${fmtSigned(x0)} sur la 1re ligne (x) et descends !`,
          explain: `Dans la colonne où <strong>x = ${fmtSigned(x0)}</strong>, on lit en dessous <strong>${fnName}(${fmtSigned(x0)}) = ${fmtSigned(y0)}</strong>.`
        };
      } else {
        const y0 = ys[idx];
        const validXs = xs.filter((xv, k) => ys[k] === y0);
        const xsFmt = validXs.map(fmtSigned).join(' et ');
        const swapIdx = xs.indexOf(y0);
        const swapTrap = (swapIdx !== -1 && !validXs.includes(ys[swapIdx])) ? ys[swapIdx] : null;
        return {
          kind: 'tab',
          ask: 'antecedent',
          fnName,
          xs, ys,
          targetX: validXs[0],
          targetY: y0,
          answers: validXs,
          swapTrap,
          negSqTrap: null,
          promptFr: validXs.length > 1
            ? `À l’aide du tableau, donne <strong>un antécédent</strong> de <strong>${fmtSigned(y0)}</strong> par la fonction <em>${fnName}</em> :`
            : `À l’aide du tableau, quel est l’<strong>antécédent</strong> de <strong>${fmtSigned(y0)}</strong> par la fonction <em>${fnName}</em> ?`,
          promptEn: `Using the table of values, find an input x such that ${fnName}(x) = ${y0}.`,
          hint: `Un antécédent se lit sur la 1re ligne (x) : cherche ${fmtSigned(y0)} sur la 2e ligne (${fnName}(x)) et remonte !`,
          explain: validXs.length > 1
            ? `On lit <strong>${fmtSigned(y0)}</strong> sur la ligne du bas dans plusieurs colonnes : les antécédents sont <strong>${xsFmt}</strong> !`
            : `On repère <strong>${fmtSigned(y0)}</strong> sur la ligne du bas (${fnName}(x)) et on lit au-dessus <strong>x = ${fmtSigned(validXs[0])}</strong>.`
        };
      }
    }

    // 2. MACHINE & FORMULE f(x)
    if (m === 'calc') {
      const fnName = pick(['f', 'g', 'h']);
      const useQuad = Math.random() < 0.38;
      if (useQuad) {
        const c = rInt(-5, 5);
        const x0 = pick([-4, -3, -2, -1, 2, 3, 4, 5]);
        const ans = x0 * x0 + c;
        const cTxt = c === 0 ? '' : (c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`);
        return {
          kind: 'calc',
          ask: 'image',
          fnName,
          formula: `${fnName}(x) = x²${cTxt}`,
          negSqTrap: x0 < 0 ? (-(x0 * x0) + c) : null,
          swapTrap: null,
          answers: [ans],
          promptFr: `Soit <strong>${fnName}(x) = x²${cTxt}</strong>. Calcule l’<strong>image de ${fmtSigned(x0)}</strong>, c’est-à-dire ${fnName}(${fmtSigned(x0)}) :`,
          promptEn: `Given ${fnName}(x) = x²${cTxt.replace('−', '-')}, calculate ${fnName}(${x0}).`,
          hint: x0 < 0
            ? `Remplace x par (${fmtSigned(x0)}) AVEC des parenthèses : (${fmtSigned(x0)})² = +${x0 * x0} !`
            : `Remplace x par ${x0} : ${x0}² = ${x0 * x0}${c !== 0 ? ', puis ajoute ' + fmtSigned(c) : ''}.`,
          explain: `${fnName}(${fmtSigned(x0)}) = (${fmtSigned(x0)})²${cTxt} = ${x0 * x0}${cTxt} = <strong>${fmtSigned(ans)}</strong>.`
        };
      }

      const a = pick([-3, -2, 2, 3, 4]);
      const b = rInt(-6, 6);
      const expr = fmtAffineExpr(a, b);
      const askImage = Math.random() < 0.55;
      const xSol = rInt(-4, 6);
      const ySol = a * xSol + b;

      if (askImage) {
        return {
          kind: 'calc',
          ask: 'image',
          fnName,
          formula: `${fnName}(x) = ${expr}`,
          negSqTrap: null,
          swapTrap: null,
          answers: [ySol],
          promptFr: `Soit <strong>${fnName}(x) = ${expr}</strong>. Calcule l’<strong>image de ${fmtSigned(xSol)}</strong> (${fnName}(${fmtSigned(xSol)})) :`,
          promptEn: `Given ${fnName}(x) = ${expr.replace('−', '-')}, work out the image of ${xSol}.`,
          hint: `Remplace x par ${fmtSigned(xSol)} : ${fmtSigned(a)} × (${fmtSigned(xSol)})${b === 0 ? '' : (b > 0 ? ' + ' + b : ' − ' + Math.abs(b))}.`,
          explain: `${fnName}(${fmtSigned(xSol)}) = ${fmtSigned(a)} × (${fmtSigned(xSol)})${b === 0 ? '' : (b > 0 ? ' + ' + b : ' − ' + Math.abs(b))} = ${fmtSigned(a * xSol)}${b === 0 ? '' : (b > 0 ? ' + ' + b : ' − ' + Math.abs(b))} = <strong>${fmtSigned(ySol)}</strong>.`
        };
      } else {
        return {
          kind: 'calc',
          ask: 'antecedent',
          fnName,
          formula: `${fnName}(x) = ${expr}`,
          negSqTrap: null,
          swapTrap: null,
          answers: [xSol],
          promptFr: `Soit <strong>${fnName}(x) = ${expr}</strong>. Quel est l’<strong>antécédent de ${fmtSigned(ySol)}</strong> (résous ${fnName}(x) = ${fmtSigned(ySol)}) ?`,
          promptEn: `Given ${fnName}(x) = ${expr.replace('−', '-')}, find x such that ${fnName}(x) = ${ySol}.`,
          hint: `Pose l’équation ${expr} = ${fmtSigned(ySol)}${b !== 0 ? `, puis ${b > 0 ? 'enlève ' + b : 'ajoute ' + Math.abs(b)} des 2 côtés` : ''}, puis divise par ${fmtSigned(a)} !`,
          explain: `${expr} = ${fmtSigned(ySol)} → ${fmtSigned(a)}x = ${fmtSigned(ySol - b)} → x = ${fmtSigned(ySol - b)} ÷ (${fmtSigned(a)}) = <strong>${fmtSigned(xSol)}</strong>.`
        };
      }
    }

    // 3. LECTURE GRAPHIQUE INTERACTIVE (CLIC SUR LA COURBE OU SAISIE)
    if (m === 'graph') {
      const preset = pick(CURVE_PRESETS);
      const pts = preset.pts;
      const askImage = Math.random() < 0.52;
      const nodePt = pick(pts);

      if (askImage) {
        const [x0, y0] = nodePt;
        return {
          kind: 'graph',
          ask: 'image',
          pts,
          targetX: x0,
          targetY: y0,
          negSqTrap: null,
          swapTrap: null,
          answers: [y0],
          promptFr: `Sur la courbe 𝒞<sub>f</sub> ci-dessous, lis l’<strong>image de ${fmtSigned(x0)}</strong> (clique le point sur la courbe ou tape y) :`,
          promptEn: `From the graph of f below, read the image f(${x0}).`,
          hint: `Pars de x = ${fmtSigned(x0)} sur l’axe horizontal, monte/descends jusqu’à la courbe, puis lis y sur l’axe vertical !`,
          explain: `Pour <strong>x = ${fmtSigned(x0)}</strong>, le point de la courbe est <strong>(${fmtSigned(x0)} ; ${fmtSigned(y0)})</strong> : donc <strong>f(${fmtSigned(x0)}) = ${fmtSigned(y0)}</strong>.`
        };
      } else {
        const y0 = nodePt[1];
        const validXs = [];
        for (let xv = -4; xv <= 4; xv++) {
          const yv = evalPiecewise(pts, xv);
          if (yv !== null && Math.abs(yv - y0) < 0.001) validXs.push(xv);
        }
        return {
          kind: 'graph',
          ask: 'antecedent',
          pts,
          targetX: validXs[0],
          targetY: y0,
          negSqTrap: null,
          swapTrap: null,
          answers: validXs,
          promptFr: validXs.length > 1
            ? `Sur la courbe 𝒞<sub>f</sub>, trouve <strong>un antécédent entier de ${fmtSigned(y0)}</strong> (clique sur la courbe à la hauteur y = ${fmtSigned(y0)} ou tape x) :`
            : `Sur la courbe 𝒞<sub>f</sub>, trouve l’<strong>antécédent de ${fmtSigned(y0)}</strong> (clique sur la courbe ou tape x) :`,
          promptEn: `From the graph of f below, find an integer input x such that f(x) = ${y0}.`,
          hint: `Pars de y = ${fmtSigned(y0)} sur l’axe vertical, trace mentalement l’horizontale jusqu’à la courbe, puis redescends lire x !`,
          explain: validXs.length > 1
            ? `La droite horizontale y = ${fmtSigned(y0)} coupe la courbe aux abscisses entières : <strong>${validXs.map(fmtSigned).join(' et ')}</strong>.`
            : `À la hauteur <strong>y = ${fmtSigned(y0)}</strong>, on lit l’abscisse <strong>x = ${fmtSigned(validXs[0])}</strong>.`
        };
      }
    }

    // 4. PLACER 2 POINTS & TRACER LA DROITE f(x) = ax + b
    const affinePresets = [
      { a: 1, b: 1 }, { a: 1, b: -2 }, { a: 1, b: 2 }, { a: 1, b: -1 },
      { a: -1, b: 2 }, { a: -1, b: 1 }, { a: -1, b: -1 },
      { a: 2, b: -1 }, { a: 2, b: 1 }, { a: -2, b: 1 },
      { a: 0.5, b: 1 }, { a: -0.5, b: 0 }, { a: 0.5, b: -1 }
    ];
    const cfg = pick(affinePresets);
    const expr = fmtAffineExpr(cfg.a, cfg.b);
    const samplePts = [];
    for (let x = -4; x <= 4; x++) {
      const y = cfg.a * x + cfg.b;
      if (Math.abs(y - Math.round(y)) < 0.001 && y >= -4 && y <= 4) {
        samplePts.push([x, Math.round(y)]);
      }
    }
    const pA = samplePts[0];
    const pB = samplePts[samplePts.length - 1];
    return {
      kind: 'plot',
      a: cfg.a,
      b: cfg.b,
      expr,
      samplePts,
      promptFr: `Place <strong>2 points distincts</strong> appartenant à la droite représentative de <strong>f(x) = ${expr}</strong> pour la tracer :`,
      promptEn: `Plot 2 distinct points on the line y = ${expr.replace('−', '-').replace(',', '.')} to draw its graph.`,
      hint: `Calcule f(0) = ${fmtSigned(cfg.b)} (point (0 ; ${fmtSigned(cfg.b)})) puis un second point facile comme (${fmtSigned(pB[0])} ; ${fmtSigned(pB[1])}) !`,
      explain: `Exemples de points sur la droite : <strong>(${fmtSigned(pA[0])} ; ${fmtSigned(pA[1])})</strong>, <strong>(0 ; ${fmtSigned(cfg.b)})</strong> et <strong>(${fmtSigned(pB[0])} ; ${fmtSigned(pB[1])})</strong>.`
    };
  }

  const ORIGIN = 170;
  const STEP = 32;
  const toX = (x) => ORIGIN + x * STEP;
  const toY = (y) => ORIGIN - y * STEP;

  function buildGraphSvg(task, clickable, clickedPts, checked, isOk) {
    let grid = '';
    for (let i = -4; i <= 4; i++) {
      const px = toX(i), py = toY(i);
      grid += `<line x1="${px}" y1="30" x2="${px}" y2="310" stroke="${i === 0 ? '#0f172a' : '#cbd5e1'}" stroke-width="${i === 0 ? 2.2 : 1}"/>`;
      grid += `<line x1="30" y1="${py}" x2="310" y2="${py}" stroke="${i === 0 ? '#0f172a' : '#cbd5e1'}" stroke-width="${i === 0 ? 2.2 : 1}"/>`;
      if (i !== 0) {
        grid += `<text x="${px}" y="${ORIGIN + 14}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">${i}</text>`;
        grid += `<text x="${ORIGIN - 9}" y="${py + 3.5}" text-anchor="end" font-size="9.5" font-weight="800" fill="#475569">${i}</text>`;
      }
    }

    let layers = '';
    if (task.kind === 'graph') {
      const poly = task.pts.map(([x, y]) => `${toX(x)},${toY(y)}`).join(' ');
      layers += `<polyline points="${poly}" fill="none" stroke="#2563eb" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
      task.pts.forEach(([x, y]) => {
        layers += `<circle cx="${toX(x)}" cy="${toY(y)}" r="3.4" fill="#1d4ed8"/>`;
      });
      if (!checked) {
        if (task.ask === 'image') {
          layers += `<line x1="${toX(task.targetX)}" y1="30" x2="${toX(task.targetX)}" y2="310" stroke="#ea580c" stroke-width="1.5" stroke-dasharray="5,4"/>`;
          layers += `<circle cx="${toX(task.targetX)}" cy="${ORIGIN}" r="5.5" fill="#ea580c" stroke="#ffffff" stroke-width="1.6"/>`;
        } else {
          layers += `<line x1="30" y1="${toY(task.targetY)}" x2="310" y2="${toY(task.targetY)}" stroke="#ea580c" stroke-width="1.5" stroke-dasharray="5,4"/>`;
          layers += `<circle cx="${ORIGIN}" cy="${toY(task.targetY)}" r="5.5" fill="#ea580c" stroke="#ffffff" stroke-width="1.6"/>`;
        }
      } else {
        const showXs = task.ask === 'image' ? [task.targetX] : task.answers;
        const yv = task.targetY;
        showXs.forEach(xv => {
          layers += `<line x1="${toX(xv)}" y1="${ORIGIN}" x2="${toX(xv)}" y2="${toY(yv)}" stroke="#16a34a" stroke-width="2.2" stroke-dasharray="4,3"/>`;
          layers += `<line x1="${toX(xv)}" y1="${toY(yv)}" x2="${ORIGIN}" y2="${toY(yv)}" stroke="#16a34a" stroke-width="2.2" stroke-dasharray="4,3"/>`;
          layers += `<circle cx="${toX(xv)}" cy="${toY(yv)}" r="6.5" fill="#16a34a" stroke="#ffffff" stroke-width="2"/>`;
        });
      }
    }

    if (task.kind === 'plot') {
      if (clickedPts.length === 2) {
        const [p1, p2] = clickedPts;
        if (p1.x !== p2.x) {
          const mSlope = (p2.y - p1.y) / (p2.x - p1.x);
          const lx1 = -4, ly1 = p1.y + mSlope * (lx1 - p1.x);
          const lx2 = 4,  ly2 = p1.y + mSlope * (lx2 - p1.x);
          layers += `<line x1="${toX(lx1)}" y1="${toY(ly1)}" x2="${toX(lx2)}" y2="${toY(ly2)}" stroke="${checked ? (isOk ? '#16a34a' : '#dc2626') : '#4f46e5'}" stroke-width="2.6" stroke-dasharray="${checked && !isOk ? '5,4' : 'none'}"/>`;
        } else {
          layers += `<line x1="${toX(p1.x)}" y1="30" x2="${toX(p1.x)}" y2="310" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="5,4"/>`;
        }
      }
      if (checked) {
        const x1 = -4, y1 = task.a * x1 + task.b;
        const x2 = 4,  y2 = task.a * x2 + task.b;
        layers += `<line x1="${toX(x1)}" y1="${toY(y1)}" x2="${toX(x2)}" y2="${toY(y2)}" stroke="#16a34a" stroke-width="3.2"/>`;
      }
    }

    clickedPts.forEach((pt, idx) => {
      const col = checked ? (isOk ? '#16a34a' : '#dc2626') : '#ea580c';
      layers += `<circle cx="${toX(pt.x)}" cy="${toY(pt.y)}" r="6" fill="${col}" stroke="#ffffff" stroke-width="2"/>`;
      if (task.kind === 'plot') {
        layers += `<text x="${toX(pt.x) + 8}" y="${toY(pt.y) - 8}" font-size="10" font-weight="900" fill="${col}">P${idx + 1}(${pt.x};${pt.y})</text>`;
      }
    });

    return `<svg id="phFoncSvg" viewBox="0 0 340 340" ${clickable ? 'onclick="window.PH_FONCTIONS_294._onSvgClick(event)"' : ''} style="width:100%; max-width:340px; height:auto; background:#ffffff; border:1.8px solid #94a3b8; border-radius:14px; display:block; margin:0 auto; ${clickable ? 'cursor:crosshair; touch-action:manipulation;' : ''}" role="img" aria-label="Repère cartésien de la fonction">
      ${grid}
      <polygon points="316,170 307,165 307,175" fill="#0f172a"/>
      <polygon points="170,24 165,33 175,33" fill="#0f172a"/>
      <text x="323" y="174" font-size="12" font-weight="900" fill="#0f172a">x</text>
      <text x="170" y="16" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0f172a">y = f(x)</text>
      <text x="${ORIGIN - 9}" y="${ORIGIN + 14}" text-anchor="end" font-size="10" font-weight="900" fill="#0f172a">O</text>
      ${layers}
    </svg>`;
  }

  function buildTableHtml(task) {
    return `<table class="fn-val-tbl">
      <thead><tr><th>x</th>${task.xs.map(x => `<td>${fmtSigned(x)}</td>`).join('')}</tr></thead>
      <tbody><tr><th>${task.fnName}(x)</th>${task.ys.map(y => `<td>${fmtSigned(y)}</td>`).join('')}</tr></tbody>
    </table>`;
  }

  const st = {
    targetId: 'stuFonctionsWrap',
    mode: 'mix',
    task: null,
    inputVal: '',
    clickedPts: [],
    checked: false,
    isOk: false,
    showHint: false,
    showEn: false,
    fb: '',
    streak: 0,
    stats: loadStats()
  };

  function newTask(mode) {
    if (mode) st.mode = mode;
    st.task = makeTask(st.mode);
    st.inputVal = '';
    st.clickedPts = [];
    st.checked = false;
    st.isOk = false;
    st.showHint = false;
    st.fb = '';
    renderUI();
  }

  function awardWin() {
    st.isOk = true;
    st.stats.ok++;
    st.streak++;
    st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
    beep(880, 0.13);
    announce('Bonne réponse !');
    try {
      if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_fonctions_ch16', 25, 100);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
        window.PH_CLOUD.logActivity('FONCTIONS_CH16', st.task.kind.toUpperCase(), 1, 1, 100);
      }
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
  }

  function checkAnswer() {
    if (!st.task || st.checked) return;
    const t = st.task;

    if (t.kind === 'plot') {
      if (st.clickedPts.length < 2) {
        st.fb = 'Clique d’abord 2 points distincts sur le quadrillage !';
        renderUI();
        return;
      }
      st.checked = true;
      st.stats.total++;
      const [p1, p2] = st.clickedPts;
      const onLine = (p) => Math.abs(p.y - (t.a * p.x + t.b)) < 0.01;
      if (onLine(p1) && onLine(p2) && (p1.x !== p2.x || p1.y !== p2.y)) {
        awardWin();
        st.fb = `🏆 Parfait (+25 XP) ! Ta droite est exacte : ${t.explain}`;
      } else {
        st.isOk = false;
        st.streak = 0;
        const bad = !onLine(p1) ? p1 : p2;
        const expY = t.a * bad.x + t.b;
        st.fb = `❌ Le point (${bad.x} ; ${bad.y}) n’est pas sur la droite (pour x = ${bad.x}, on a f(${bad.x}) = ${fmtSigned(expY)}). ${t.explain}`;
        beep(220, 0.14);
        announce('Incorrect, observe la droite verte corrigée.');
      }
      saveStats(st.stats);
      renderUI();
      return;
    }

    const inp = document.getElementById('phFoncInp');
    st.inputVal = inp ? inp.value.trim() : st.inputVal;
    let userVal = normNum(st.inputVal);

    if (t.kind === 'graph' && isNaN(userVal) && st.clickedPts.length) {
      const cp = st.clickedPts[st.clickedPts.length - 1];
      userVal = t.ask === 'image' ? cp.y : cp.x;
    }

    if (isNaN(userVal)) {
      st.fb = t.kind === 'graph' ? 'Clique sur la courbe ou écris un nombre avant de valider.' : 'Écris un nombre avant de valider.';
      renderUI();
      return;
    }

    st.checked = true;
    st.stats.total++;
    const matched = t.answers.some(ans => Math.abs(userVal - ans) < 0.01) &&
      (t.kind !== 'graph' || !st.clickedPts.length || (() => {
        const cp = st.clickedPts[st.clickedPts.length - 1];
        const yOnCurve = evalPiecewise(t.pts, cp.x);
        return yOnCurve !== null && Math.abs(yOnCurve - cp.y) < 0.05;
      })());

    if (matched) {
      awardWin();
      st.fb = `✅ Exact (+25 XP) ! ${t.explain}`;
    } else {
      st.isOk = false;
      st.streak = 0;
      let extraTrap = '';
      if (t.negSqTrap !== null && t.negSqTrap !== undefined && Math.abs(userVal - t.negSqTrap) < 0.01) {
        extraTrap = ' ⚠️ Piège des parenthèses : un carré est toujours positif → (−a)² > 0 !';
      } else if (t.swapTrap !== null && t.swapTrap !== undefined && Math.abs(userVal - t.swapTrap) < 0.01) {
        extraTrap = ' ⚠️ Attention : tu as inversé image (ligne du bas) et antécédent (ligne du haut) !';
      }
      st.fb = `❌ Pas tout à fait (réponse saisie : ${fmtSigned(userVal)}).${extraTrap} ${t.explain}`;
      beep(220, 0.14);
      announce('Incorrect, relis la correction.');
    }
    saveStats(st.stats);
    renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;
    const isGraphClick = t.kind === 'graph' || t.kind === 'plot';

    host.innerHTML = `
      <div class="fn-topbar">
        <div>
          <strong style="font-size:1.04rem;">📈 Défi Notion de Fonction — Ch. 16</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Images, antécédents, lecture graphique &amp; tracé de droite</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_FONCTIONS_294._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_FONCTIONS_294.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="fn-prompt-box">
        <div style="font-size:0.96rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="fn-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_FONCTIONS_294.speakEn()">🔊</button></div>` : ''}
      </div>

      ${t.kind === 'tab' ? `<div style="overflow-x:auto;">${buildTableHtml(t)}</div>` : ''}
      ${isGraphClick ? `<div style="text-align:center;">
        ${buildGraphSvg(t, !st.checked, st.clickedPts, st.checked, st.isOk)}
        <div style="font-size:0.78rem; font-weight:800; color:var(--text-muted,#475569); margin-top:5px;">
          ${t.kind === 'plot'
            ? `Points placés : ${st.clickedPts.length} / 2 ${st.clickedPts.map(p => `(${p.x} ; ${p.y})`).join(' • ')}`
            : (st.clickedPts.length ? `Point cliqué : (${st.clickedPts[0].x} ; ${st.clickedPts[0].y})` : '👆 Clique sur un point du repère ou saisis ta réponse ci-dessous')}
        </div>
      </div>` : ''}

      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
        ${t.kind !== 'plot' ? `<input type="text" id="phFoncInp" class="auto-draft-input" aria-label="Réponse numérique" style="max-width:170px;" ${st.checked ? 'disabled' : ''} placeholder="Ex : −2 ou 3" value="${esc(st.inputVal)}" oninput="window.PH_FONCTIONS_294._onType(this.value)" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_FONCTIONS_294.check(); }">` : ''}
        ${!st.checked
          ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_FONCTIONS_294.check()">✅ Vérifier</button>
             ${st.clickedPts.length ? `<button type="button" class="btn btn-secondary" onclick="window.PH_FONCTIONS_294._clearPts()">↺ Effacer pts</button>` : ''}
             <button type="button" class="btn btn-secondary" onclick="window.PH_FONCTIONS_294._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
          : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_FONCTIONS_294.next()">🎲 Question suivante →</button>`}
      </div>

      ${st.showHint && !st.checked ? `<div class="fn-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="fn-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phFonctionsOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.clickedPts = []; st.inputVal = ''; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phFonctionsOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phFonctionsOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Notion de Fonction');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:488; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card fn-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">📈 Défi Notion de Fonction — Ch. 16 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Fonctions" onclick="window.PH_FONCTIONS_294.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phFonctionsTbiHost" class="fn-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phFonctionsTbiHost');
  }

  window.PH_FONCTIONS_294 = {
    makeTask,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    check: checkAnswer,
    next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); },
    _onType: (val) => {
      st.inputVal = val;
      if (st.task && st.task.kind === 'graph' && st.clickedPts.length) st.clickedPts = [];
    },
    _clearPts: () => { st.clickedPts = []; if (st.task && st.task.kind === 'graph') st.inputVal = ''; renderUI(); },
    _onSvgClick: (ev) => {
      if (st.checked || !st.task) return;
      const svg = document.getElementById('phFoncSvg');
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const vx = ((ev.clientX - rect.left) / rect.width) * 340;
      const vy = ((ev.clientY - rect.top) / rect.height) * 340;
      const gx = Math.max(-4, Math.min(4, Math.round((vx - ORIGIN) / STEP)));
      const gy = Math.max(-4, Math.min(4, Math.round((ORIGIN - vy) / STEP)));
      if (st.task.kind === 'plot') {
        const exists = st.clickedPts.findIndex(p => p.x === gx && p.y === gy);
        if (exists !== -1) st.clickedPts.splice(exists, 1);
        else {
          if (st.clickedPts.length >= 2) st.clickedPts.shift();
          st.clickedPts.push({ x: gx, y: gy });
        }
      } else {
        st.clickedPts = [{ x: gx, y: gy }];
        st.inputVal = String(st.task.ask === 'image' ? gy : gx);
      }
      beep(540, 0.04);
      renderUI();
    }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_fonctions_defi_v294',
      cat: '📈 Fonct.',
      icon: '📈',
      label: 'Défi Notion de Fonction — Ch. 16 (Image, Antécédent, Lecture & Tracé)',
      kw: 'fonction image antecedent tableau lecture graphique tracer droite affine ch16',
      run: () => openTbiModal('mix')
    });
  }
})();
