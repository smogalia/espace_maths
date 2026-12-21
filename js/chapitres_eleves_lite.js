/* ==========================================================================
 * BUNDLE ALLÉGÉ DES 19 CHAPITRES — PORTAIL ÉLÈVES (v267)
 * Généré automatiquement depuis chapitres/ch01..ch19.js :
 *   • Conserve 100 % des métadonnées, Fiches Méthodes & 130+ flashGenerators
 *   • Retire 100 % des exercices & corrigés de classe (sheets: [])
 *   • Gain mobile : -1,18 Mo (-85 %) et -18 requêtes HTTP !
 * ========================================================================== */

/* --- ch01_produit_en_croix.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 1 : LE PRODUIT EN CROIX (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, sqrt, xVar, eqAns, calcLine, fmtFr, fmtSp, randInt, pick, shuffle } = window.MathTools;

  // Tableau de proportionnalité compact pour les corrections (valeur trouvée surlignée en vert)
  function propTbl(r1Label, r1Vals, r2Label, r2Vals, foundCoords = []) {
    const isFound = (r, c) => foundCoords.some(([fr, fc]) => fr === r && fc === c);
    const r1 = r1Vals.map((v, c) => `<td${isFound(0, c) ? ' class="found-cell"' : ''}>${v}</td>`).join('');
    const r2 = r2Vals.map((v, c) => `<td${isFound(1, c) ? ' class="found-cell"' : ''}>${v}</td>`).join('');
    return `<table class="math-table"><tbody><tr><td class="row-label">${r1Label}</td>${r1}</tr><tr><td class="row-label">${r2Label}</td>${r2}</tr></tbody></table>`;
  }

  // Générateur SVG de diagramme en barres pour les partages proportionnels (ratios)
  function svgRatioBar({ parts, totalLabel = '', caption = '' }) {
    // parts = [{ label: 'Simon', count: 5, color: '#dbeafe', stroke: '#2563eb' }, ...]
    const tot = parts.reduce((s, p) => s + p.count, 0);
    const W = 310, padX = 14, barY = 30, barH = 30;
    const usableW = W - 2 * padX;
    const cellW = usableW / tot;
    let x = padX;
    let rects = '', labels = '';
    parts.forEach(p => {
      const w = p.count * cellW;
      for (let i = 0; i < p.count; i++) {
        rects += `<rect x="${(x + i * cellW).toFixed(1)}" y="${barY}" width="${cellW.toFixed(1)}" height="${barH}" fill="${p.color}" stroke="${p.stroke}" stroke-width="1.4"/>`;
      }
      const mid = x + w / 2;
      labels += `<text x="${mid.toFixed(1)}" y="${barY + barH + 16}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${p.stroke}">${p.label} (${p.count})</text>`;
      x += w;
    });
    const brace = totalLabel ? `
      <line x1="${padX}" y1="20" x2="${W - padX}" y2="20" stroke="#0f172a" stroke-width="1.5"/>
      <line x1="${padX}" y1="16" x2="${padX}" y2="24" stroke="#0f172a" stroke-width="1.5"/>
      <line x1="${W - padX}" y1="16" x2="${W - padX}" y2="24" stroke="#0f172a" stroke-width="1.5"/>
      <text x="${W / 2}" y="14" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${totalLabel}</text>` : '';
    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} 88" width="${W}" height="88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Diagramme en barres ratio'}">
          ${brace}
          ${rects}
          ${labels}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }


  // Génère un quadruplet proportionnel propre (a/c = b/d) et place x à la position voulue
  function makePropCase(pos, useDecimal = false) {
    let a, b, c, d;
    if (!useDecimal) {
      const m = pick([2, 3, 4, 5, 6, 7, 8, 9]);
      const p = pick([2, 3, 4, 5, 6, 7]);
      let q = pick([2, 3, 4, 5, 6, 7, 8, 9]);
      while (q === p) q = pick([2, 3, 4, 5, 6, 7, 8, 9]);
      let k = pick([2, 3, 4, 5]);
      a = m; c = m * k; b = p; d = p * k;
      if (Math.random() < 0.5) { a = p * k; b = q * k; c = p * m; d = q * m; }
    } else {
      const base = pick([1.5, 2.5, 3.5, 1.2, 1.8, 2.4]);
      const k1 = pick([2, 3, 4, 5]);
      let k2 = pick([2, 3, 4, 5]);
      while (k2 === k1) k2 = pick([2, 3, 4, 5]);
      const mult = pick([2, 3, 4]);
      a = Math.round(base * 10) / 10;
      b = Math.round(base * k2 * 10) / 10;
      c = k1 * mult;
      d = k1 * mult * k2;
      if (Math.random() < 0.5) {
        a = Math.round(base * 10) / 10;
        c = pick([2, 4, 5]);
        d = pick([5, 6, 8, 10, 12]);
        while (d === c) d = pick([5, 6, 8, 10, 12]);
        b = Math.round((a * d / c) * 100) / 100;
      }
    }
    const fa = fmtFr(a), fb = fmtFr(b), fc = fmtFr(c), fd = fmtFr(d);
    if (pos === 'br') return { tl: fa, tr: fb, bl: fc, br: xVar(), calc: calcLine(xVar(), frac(`${fb} × ${fc}`, fa), fd) };
    if (pos === 'tr') return { tl: fa, tr: xVar(), bl: fc, br: fd, calc: calcLine(xVar(), frac(`${fa} × ${fd}`, fc), fb) };
    if (pos === 'tl') return { tl: xVar(), tr: fb, bl: fc, br: fd, calc: calcLine(xVar(), frac(`${fb} × ${fc}`, fd), fa) };
    return { tl: fa, tr: fb, bl: xVar(), br: fd, calc: calcLine(xVar(), frac(`${fa} × ${fd}`, fb), fc) };
  }


  // SVG : 4 mini-graphiques pour reconnaître une situation de proportionnalité
  function svgPropGraphs4() {
    const mini = (title, pathHtml) => `
      <div class="svg-box" style="padding:8px 10px;">
        <svg viewBox="0 0 130 110" width="124" height="105" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}">
          <!-- Grille légère -->
          <line x1="20" y1="20" x2="115" y2="20" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="20" y1="45" x2="115" y2="45" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="20" y1="70" x2="115" y2="70" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="45" y1="15" x2="45" y2="95" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="70" y1="15" x2="70" y2="95" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="95" y1="15" x2="95" y2="95" stroke="#e2e8f0" stroke-width="1"/>
          <!-- Axes -->
          <line x1="20" y1="12" x2="20" y2="95" stroke="#1e293b" stroke-width="1.8"/>
          <line x1="20" y1="95" x2="118" y2="95" stroke="#1e293b" stroke-width="1.8"/>
          <text x="12" y="104" font-size="9.5" font-weight="800" fill="#475569">0</text>
          ${pathHtml}
        </svg>
        <div class="svg-caption">${title}</div>
      </div>`;

    return `
      <div class="svg-row">
        ${mini('Graphique A', '<line x1="20" y1="95" x2="108" y2="22" stroke="#4f46e5" stroke-width="2.6"/><circle cx="20" cy="95" r="3.2" fill="#dc2626"/><circle cx="64" cy="58.5" r="3" fill="#4f46e5"/><circle cx="108" cy="22" r="3" fill="#4f46e5"/>')}
        ${mini('Graphique B', '<line x1="20" y1="70" x2="110" y2="25" stroke="#0d9488" stroke-width="2.6"/><circle cx="20" cy="70" r="3.2" fill="#dc2626"/><circle cx="65" cy="47.5" r="3" fill="#0d9488"/><circle cx="110" cy="25" r="3" fill="#0d9488"/>')}
        ${mini('Graphique C', '<path d="M 20,95 Q 70,92 108,20" fill="none" stroke="#d97706" stroke-width="2.6"/><circle cx="20" cy="95" r="3.2" fill="#dc2626"/><circle cx="68" cy="76" r="3" fill="#d97706"/><circle cx="108" cy="20" r="3" fill="#d97706"/>')}
        ${mini('Graphique D', '<polyline points="20,95 62,48 110,48" fill="none" stroke="#9333ea" stroke-width="2.6"/><circle cx="20" cy="95" r="3.2" fill="#dc2626"/><circle cx="62" cy="48" r="3" fill="#9333ea"/><circle cx="110" cy="48" r="3" fill="#9333ea"/>')}
      </div>`;
  }

  // SVG : Tableau avec flèche ligne à ligne (× k)
  function svgArrowTable({ row1Label, row2Label, vals1, vals2, coeffLabel = '× ?' }) {
    return `
      <div style="display:flex; align-items:center; justify-content:center; gap:10px; flex-wrap:wrap; margin:10px 0;">
        <table class="math-table" style="width:auto; min-width:300px; margin:0;">
          <tbody>
            <tr><td class="row-label">${row1Label}</td>${vals1.map(v => `<td style="min-width:52px; font-weight:700;">${v}</td>`).join('')}</tr>
            <tr><td class="row-label">${row2Label}</td>${vals2.map(v => `<td style="min-width:52px; font-weight:700;">${v}</td>`).join('')}</tr>
          </tbody>
        </table>
        <div style="display:flex; align-items:center; gap:5px; color:#dc2626; font-weight:800;">
          <svg width="34" height="58" viewBox="0 0 34 58" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M 4,10 C 26,10 26,48 6,48" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/>
            <polyline points="12,42 5,48 12,54" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span style="background:#fee2e2; border:1.5px solid #fca5a5; padding:3px 9px; border-radius:999px; font-size:0.92rem;">${coeffLabel}</span>
        </div>
      </div>`;
  }

  window.registerChapter({
    id: 'produit-en-croix',
    tag: 'Chapitre 1',
    title: 'La proportionnalité',
    fullTitle: 'Chapitre 1 : La proportionnalité (Méthodes, Produit en croix, %, Ratios)',
    description: '7 feuilles • 42 exercices : Reconnaître (tableaux & graphiques), 4 méthodes, Produit en croix, Notes & %, Ratios & Coefficient multiplicateur (BO 2026).',
    pronoteChapter: 'Proportionnalité — Reconnaissance, procédures, produit en croix, pourcentages et ratios',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Reconnaître la proportionnalité : dans un tableau, tous les quotients (ligne 2 ÷ ligne 1) sont égaux au même coefficient k ; sur un graphique, les points sont alignés avec l'origine (0 ; 0)."];
      lines.push("• Les 4 méthodes de calcul : coefficient de proportionnalité (flèche × k), linéarité (multiplier ou additionner des colonnes), passage à l'unité, et produit en croix.");
      if (notionsArr.some(n => n.toLowerCase().includes('note sur 20'))) lines.push("• Note sur 20 : on utilise une colonne « Total = 20 ».");
      if (notionsArr.some(n => n.toLowerCase().includes('pourcentage') || n.includes('100 %'))) lines.push("• Pourcentages : on utilise une colonne « Total = 100 » ou le coefficient multiplicateur (1 ± t/100).");
      if (notionsArr.some(n => n.toLowerCase().includes('ratio') || n.toLowerCase().includes('partage'))) lines.push("• Partage selon un ratio a:b : on additionne le nombre total de parts, on calcule la valeur d'1 part, puis on multiplie.");
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>🔎 1. Reconnaître la proportionnalité</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Tableau :</strong> tous les quotients <em>(ligne 2 ÷ ligne 1)</em> sont égaux au même coefficient <strong>k</strong>.</li>
            <li><strong>Graphique :</strong> les points sont alignés sur une <strong>droite passant par l'origine (0 ; 0)</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> 3 kg coûtent 7,50 € et 5 kg coûtent 12,50 €. Comme 7,50 ÷ 3 = <strong>2,5</strong> et 12,50 ÷ 5 = <strong>2,5</strong>, c'est proportionnel (k = 2,5 €/kg).</div>
          <div class="method-warn">⚠️ Frais fixes, abonnement ou promo « 2+1 offert » ⇒ <strong>pas proportionnel</strong> !</div>
        </div>

        <div class="method-card">
          <h3>🧭 2. Choisir parmi les 4 méthodes</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Coefficient k :</strong> multiplier la 1<sup>re</sup> ligne par <strong>k</strong>.</li>
            <li><strong>Linéarité :</strong> multiplier ou additionner deux colonnes.</li>
            <li><strong>Passage à l'unité :</strong> trouver d'abord la valeur pour <strong>1</strong>.</li>
            <li><strong>Produit en croix :</strong> multiplier en diagonale et diviser par le 3<sup>e</sup> nombre.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> 4 cahiers coûtent 6 €. Combien coûtent 7 cahiers ?<br>Produit en croix : ${frac('6 × 7', '4')} = ${frac('42', '4')} = <strong>10,50 €</strong>.</div>
        </div>

        <div class="method-card">
          <h3>💯 3. Pourcentages &amp; Coefficient multiplicateur</h3>
          <div class="method-formula" style="font-size:0.92rem;">
            <div><strong>Augmenter de t %</strong> → × (1 + ${frac('t', '100')})</div>
            <div style="margin-top:5px;"><strong>Diminuer de t %</strong> → × (1 − ${frac('t', '100')})</div>
          </div>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• Un article à 60 € augmente de 15 % → 60 × 1,15 = <strong>69 €</strong>.<br>• Un vélo à 200 € baisse de 20 % → 200 × 0,80 = <strong>160 €</strong>.</div>
        </div>

        <div class="method-card">
          <h3>⚖️ 4. Partage selon un ratio a : b (BO 2026)</h3>
          <p style="margin:0;">Pour partager un total dans le ratio <strong>a : b</strong> :</p>
          <ol style="margin:4px 0 4px 18px; padding:0; font-size:0.9rem;">
            <li>Compter le total de parts : <strong>a + b</strong>.</li>
            <li>Calculer <strong>1 part = Total ÷ (a + b)</strong>, puis multiplier par a et par b.</li>
          </ol>
          <div class="method-example"><strong>💡 Exemple :</strong> Partager 45 € dans le ratio <strong>2 : 3</strong> → 2 + 3 = 5 parts ; 1 part = 45 ÷ 5 = 9 € → parts de <strong>18 €</strong> et <strong>27 €</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashPropTable() {
        const c = makePropCase(pick(['br', 'tr', 'bl']), false);
        const ansMatch = c.calc.match(/<span class="ans-value">(.*?)<\/span>/);
        const ansVal = ansMatch ? ansMatch[1] : '';
        return {
          category: '4e proportionnelle',
          question: `<div>Calcule ${xVar()} dans ce tableau de proportionnalité :</div>
            <table class="flash-mini-table"><tr><td>${c.tl}</td><td>${c.tr}</td></tr><tr><td>${c.bl}</td><td>${c.br}</td></tr></table>`,
          answer: `${xVar()} = ${ansVal}`,
          detail: c.calc
        };
      },
      function flashEqualFractions() {
        const a = pick([2, 3, 4, 5]);
        let b = pick([3, 4, 5, 6, 7]);
        while (b === a) b = pick([3, 4, 5, 6, 7]);
        const k = pick([2, 3, 4, 5]);
        if (Math.random() < 0.5) {
          return {
            category: 'Fractions égales',
            question: `Trouve ${xVar()} : &nbsp; ${frac(String(a), String(b))} = ${frac(xVar(), String(b * k))}`,
            answer: `${xVar()} = ${a * k}`,
            detail: `${frac(`${a} × ${b * k}`, String(b))} = ${a * k}`
          };
        }
        return {
          category: 'Fractions égales',
          question: `Trouve ${xVar()} : &nbsp; ${frac(String(a), String(b))} = ${frac(String(a * k), xVar())}`,
          answer: `${xVar()} = ${b * k}`,
          detail: `${frac(`${b} × ${a * k}`, String(a))} = ${b * k}`
        };
      },
      function flashNoteSur20() {
        const max = pick([10, 25, 40, 50]);
        const minN = Math.ceil(max * 0.5);
        const maxN = Math.floor(max * 0.9);
        const note = randInt(minN, maxN);
        const sur20 = Math.round(((note * 20) / max) * 10) / 10;
        return {
          category: 'Note sur 20',
          question: `Ramène sur 20 la note : <strong>${note} / ${max}</strong>`,
          answer: `${fmtFr(sur20)} / 20`,
          detail: `${frac(`${note} × 20`, String(max))} = ${fmtFr(sur20)} / 20`
        };
      },
      function flashPercent() {
        const p = pick([10, 20, 25, 50, 75]);
        const base = (p === 25 || p === 75) ? pick([20, 40, 60, 80, 120, 200]) : pick([30, 50, 60, 80, 100, 120, 150, 200]);
        const res = (base * p) / 100;
        return {
          category: 'Pourcentage',
          question: `Calcule <strong>${p} % de ${base} €</strong>`,
          answer: `${fmtFr(res)} €`,
          detail: `${frac(`${base} × ${p}`, '100')} = ${fmtFr(res)} €`
        };
      },
      function flashTables() {
        const a = pick([4, 6, 7, 8, 9, 12]);
        const b = pick([3, 4, 5, 6, 7, 8, 9]);
        return {
          category: 'Tables & Calcul mental',
          question: `Calcule mentalement : <strong>${a} × ${b}</strong>`,
          answer: `${a * b}`,
          detail: `${a} × ${b} = ${a * b}`
        };
      },
      function flashRatio() {
        const a = pick([2, 3, 4]), b = pick([3, 5, 7]);
        const unit = randInt(3, 8);
        const tot = (a + b) * unit;
        return {
          category: 'Partage selon un ratio',
          question: `On partage <strong>${tot} €</strong> entre deux personnes dans le ratio <strong>${a} : ${b}</strong>.<br>Combien reçoit la 1<sup>re</sup> personne ?`,
          answer: `${a * unit} €`,
          detail: `${a} + ${b} = ${a + b} parts → 1 part = ${tot} ÷ ${a + b} = ${unit} € → ${a} × ${unit} = ${a * unit} €.`
        };
      },
      function flashCoeffMult() {
        const t = pick([5, 10, 15, 20, 25, 30, 40]);
        const isUp = Math.random() < 0.5;
        const cm = isUp ? 1 + t / 100 : 1 - t / 100;
        return {
          category: 'Coefficient multiplicateur',
          question: `Par quel <strong>coefficient multiplicateur</strong> multiplie-t-on une grandeur qui <strong>${isUp ? 'augmente' : 'diminue'} de ${t} %</strong> ?`,
          answer: `× ${fmtFr(cm)}`,
          detail: `1 ${isUp ? '+' : '−'} ${frac(String(t), '100')} = ${fmtFr(cm)}`
        };
      },
      function flashIsPropTable() {
        const isProp = Math.random() < 0.5;
        const k = pick([2, 3, 4, 5]);
        const a = pick([2, 3, 4]), b = pick([5, 6, 7]);
        const c = a * k;
        const d = isProp ? b * k : b * k + pick([-2, 2, 3]);
        return {
          category: 'Reconnaître la proportionnalité',
          question: `<div>Ce tableau est-il un <strong>tableau de proportionnalité</strong> ?</div>
            <table class="flash-mini-table"><tr><td>${a}</td><td>${b}</td></tr><tr><td>${c}</td><td>${d}</td></tr></table>`,
          answer: isProp ? `OUI (× ${k})` : 'NON',
          detail: isProp ? `${c} ÷ ${a} = ${k} et ${d} ÷ ${b} = ${k}` : `${c} ÷ ${a} = ${k} mais ${d} ÷ ${b} ≠ ${k}`
        };
      },
      function flashPropGraph() {
        const items = [
          { q: 'Une droite passant par l’origine (0 ; 0)', a: 'OUI', d: 'Droite passant par (0 ; 0) ⇔ proportionnalité.' },
          { q: 'Une droite qui coupe l’axe vertical à 4', a: 'NON', d: 'Ne passe pas par l’origine (0 ; 0).' },
          { q: 'Une courbe qui passe par (0 ; 0)', a: 'NON', d: 'Les points ne sont pas alignés.' }
        ];
        const it = pick(items);
        return {
          category: 'Graphique & Proportionnalité',
          question: `Ce graphique représente-t-il une situation de proportionnalité ?<br><strong>${it.q}</strong>`,
          answer: it.a,
          detail: it.d
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch02_pythagore.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 2 : LE THÉORÈME DE PYTHAGORE (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, sqrt, xVar, eqAns, calcLine, fmtFr, randInt, pick, shuffle, renderBarModel, pythSteps, svgRightTri } = window.MathTools;

  const PYTH_TRIPLES = [
    [3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15],
    [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]
  ];
  const TRI_NAMES = [
    { tri: 'ABC', ra: 'A', b: 'B', c: 'C' },
    { tri: 'DEF', ra: 'E', b: 'D', c: 'F' },
    { tri: 'IJK', ra: 'K', b: 'I', c: 'J' },
    { tri: 'MNP', ra: 'P', b: 'M', c: 'N' },
    { tri: 'RST', ra: 'S', b: 'R', c: 'T' },
    { tri: 'UVW', ra: 'U', b: 'V', c: 'W' }
  ];

  window.registerChapter({
    id: 'pythagore',
    tag: 'Chapitre 2',
    title: 'Le théorème de Pythagore',
    fullTitle: 'Chapitre 2 : Le théorème de Pythagore',
    description: '4 feuilles • 24 exercices avec schémas SVG, rédaction stricte en 5 étapes et diagrammes en barres interactifs.',
    pronoteChapter: 'Géométrie — Le théorème de Pythagore',
    hasBarModels: true,
    buildMethodSummary(notionsArr) {
      const lines = ["• Théorème de Pythagore : dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés."];
      if (notionsArr.some(n => n.includes("côté de l'angle droit"))) lines.push("• Pour calculer un côté de l'angle droit, on soustrait le carré du côté connu au carré de l'hypoténuse, puis on prend la racine carrée.");
      if (notionsArr.some(n => n.includes('Réciproque') || n.includes('Contraposée'))) lines.push("• Pour savoir si un triangle est rectangle, on calcule séparément le carré du plus grand côté (d'une part) et la somme des carrés des deux autres côtés (d'autre part).");
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>📐 1. Repérer l'hypoténuse</h3>
          <p style="margin:0;">Dans un triangle rectangle, l'<strong>hypoténuse</strong> est toujours :</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>le côté <strong>en face de l'angle droit</strong> (le <strong>plus long côté</strong>) ;</li>
            <li>le côté écrit <strong>seul</strong> à gauche du signe <strong>=</strong>.</li>
          </ul>
          <div class="svg-row" style="margin:4px 0;">
            ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:'A', lblB:'B', lblC:'C', sideAB:'côté', sideAC:'côté', sideBC:'HYPOTÉNUSE', raCorner:'A', caption:'ABC rectangle en A' })}
          </div>
          <div class="method-formula">BC² = AB² + AC²</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si DEF est rectangle en E, l'angle droit est en E donc l'hypoténuse est <strong>[DF]</strong> et <strong>DF² = DE² + EF²</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📊 2. Calculer une longueur (5 étapes &amp; Barres)</h3>
          <div class="pyth-redac" style="font-size:0.89rem;">
            <div><strong>1.</strong> Le triangle ABC est rectangle en A. D'après le théorème de Pythagore : <strong>BC² = AB² + AC²</strong>.</div>
            <div><strong>2.</strong> On remplace par les valeurs et on calcule les carrés.</div>
            <div><strong>3.</strong> <strong>Addition</strong> (on cherche l'hypoténuse) ou <strong>Soustraction</strong> (on cherche un côté droit), puis ${sqrt('...')}.</div>
          </div>
          ${renderBarModel({
            top: { label: 'Hypoténuse² (Total)' },
            left: { label: 'Côté 1²' },
            right: { label: 'Côté 2²' },
            note: 'En haut : hypoténuse². En bas : les 2 côtés de l’angle droit au carré.'
          })}
          <div class="method-example"><strong>💡 Exemple :</strong> AB = 6 cm, AC = 8 cm → BC² = 6² + 8² = 36 + 64 = 100 → BC = ${sqrt('100')} = <strong>10 cm</strong>.</div>
        </div>

        <div class="method-card">
          <h3>⚖️ 3. Réciproque ou Contraposée ?</h3>
          <p style="margin:0;">On connaît les 3 longueurs : on calcule <strong>séparément</strong> :</p>
          <div class="method-formula" style="text-align:left; font-size:0.9rem;">
            <div>• <strong>D'une part :</strong> (plus grand côté)²</div>
            <div>• <strong>D'autre part :</strong> (côté 1)² + (côté 2)²</div>
          </div>
          <ul style="margin:4px 0 4px 18px; padding:0; font-size:0.88rem;">
            <li><strong>Égaux</strong> → rectangle (<em>réciproque</em>) • <strong>Différents</strong> → pas rectangle (<em>contraposée</em>).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple (3 ; 4 ; 5) :</strong> 5² = 25 et 3² + 4² = 9 + 16 = 25. Égalité vraie ⇒ triangle <strong>rectangle</strong> (réciproque).</div>
        </div>

        <div class="method-card">
          <h3>🔢 4. Carrés parfaits &amp; Encadrement de racine</h3>
          <div class="method-squares-grid">
            ${[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(n => `<div class="method-sq-pill">${n}² = ${n*n}</div>`).join('')}
          </div>
          <div class="method-example"><strong>💡 Exemple :</strong> Comme 4² = 16 &lt; 20 &lt; 25 = 5², on a <strong>4 &lt; ${sqrt('20')} &lt; 5</strong> (et ${sqrt('20')} ≈ 4,5).</div>
          <div class="method-warn">⚠️ Attention : <strong>7² = 7 × 7 = 49</strong> (et non 7 × 2 = 14) !</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashCarreParfait() {
        const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
        return {
          category: 'Carrés parfaits',
          question: `Calcule : <strong>${n}²</strong>`,
          answer: `${n * n}`,
          detail: `${n} × ${n} = ${n * n}`
        };
      },
      function flashRacineExacte() {
        const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
        return {
          category: 'Racines carrées',
          question: `Calcule : <strong>${sqrt(String(n * n))}</strong>`,
          answer: `${n}`,
          detail: `car ${n}² = ${n * n}`
        };
      },
      function flashEncadrementRacine() {
        const low = randInt(3, 11);
        const n = randInt(low * low + 1, (low + 1) * (low + 1) - 1);
        return {
          category: 'Encadrer une racine',
          question: `Entre quels deux entiers consécutifs se trouve <strong>${sqrt(String(n))}</strong> ?`,
          answer: `${low} &lt; ${sqrt(String(n))} &lt; ${low + 1}`,
          detail: `car ${low}² = ${low * low} et ${low + 1}² = ${(low + 1) * (low + 1)}`
        };
      },
      function flashHypotenuse() {
        const t = pick(TRI_NAMES);
        const hyp = t.b + t.c, s1 = t.ra + t.b, s2 = t.ra + t.c;
        return {
          category: 'Hypoténuse & Égalité',
          question: `<p class="flash-lead">Le triangle <strong>${t.tri}</strong> est rectangle en <strong>${t.ra}</strong>.</p><p class="flash-ask">1) Nomme l'hypoténuse.<br>2) Écris l'égalité de Pythagore.</p>`,
          answer: `Hypoténuse : [${hyp}] &nbsp;•&nbsp; ${hyp}² = ${s1}² + ${s2}²`,
          detail: `L'hypoténuse [${hyp}] est le côté en face de l'angle droit (${t.ra}).`
        };
      },
      function flashSommeCarres() {
        const [a, b, c] = pick(PYTH_TRIPLES.slice(0, 5));
        if (Math.random() < 0.5) {
          return {
            category: 'Somme de carrés',
            question: `Calcule : <strong>${a}² + ${b}²</strong>`,
            answer: `${c * c}`,
            detail: `${a * a} + ${b * b} = ${c * c} (et ${sqrt(String(c * c))} = ${c})`
          };
        }
        return {
          category: 'Différence de carrés',
          question: `Calcule : <strong>${c}² − ${a}²</strong>`,
          answer: `${b * b}`,
          detail: `${c * c} − ${a * a} = ${b * b} (et ${sqrt(String(b * b))} = ${b})`
        };
      }
      ,
      function flashPythOp() {
        const hyp = Math.random() < 0.5;
        return {
          category: 'Réflexe Pythagore (+ ou −)',
          question: hyp
            ? `Dans un triangle rectangle, on cherche l'<strong>hypoténuse</strong>.<br>Faut-il <strong>additionner</strong> ou <strong>soustraire</strong> les carrés ?`
            : `Dans un triangle rectangle, on cherche un <strong>côté de l'angle droit</strong>.<br>Faut-il <strong>additionner</strong> ou <strong>soustraire</strong> les carrés ?`,
          answer: hyp ? 'Additionner (+)' : 'Soustraire (−)',
          detail: hyp
            ? `L'hypoténuse est le plus grand côté : Hyp² = Côté 1² + Côté 2².`
            : `On connaît le plus grand côté : Côté² = Hyp² − Autre côté².`
        };
      },
      function flashPythTriple() {
        const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
        return {
          category: 'Triplet pythagoricien',
          question: `Un triangle rectangle a pour côtés de l'angle droit <strong>${a} cm</strong> et <strong>${b} cm</strong>.<br>Combien mesure son hypoténuse ?`,
          answer: `${c} cm`,
          detail: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, et ${sqrt(String(c * c))} = ${c} cm.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch03_relatifs.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 3 : LES NOMBRES RELATIFS (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  // Formatage propre d'un relatif : signe moins typographique (−) et parenthèses si besoin
  const fmtRel = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const pRel = (n) => (n < 0 ? `(−${fmtFr(Math.abs(n))})` : fmtFr(n));
  const signWord = (n) => (n >= 0 ? 'positif (+)' : 'négatif (−)');

  // Droite graduée / thermomètre horizontal SVG pour visualiser écarts et sauts relatifs
  function svgRelLine({ min = -10, max = 10, start = -6, end = 4, unit = '°C', caption = '' }) {
    const W = 340, H = 76, xL = 26, xR = 314, yAxis = 44;
    const toX = (v) => xL + ((v - min) / (max - min)) * (xR - xL);
    const step = (max - min) <= 16 ? 2 : 5;
    let ticks = '';
    for (let v = Math.ceil(min / step) * step; v <= max; v += step) {
      const tx = toX(v);
      const isZ = v === 0;
      ticks += `<line x1="${tx.toFixed(1)}" y1="${yAxis - (isZ ? 7 : 4)}" x2="${tx.toFixed(1)}" y2="${yAxis + (isZ ? 7 : 4)}" stroke="${isZ ? '#0f172a' : '#64748b'}" stroke-width="${isZ ? 2.2 : 1.2}"/>`;
      ticks += `<text x="${tx.toFixed(1)}" y="${yAxis + 19}" text-anchor="middle" font-size="9.5" font-weight="${isZ ? '900' : '700'}" fill="${isZ ? '#0f172a' : '#475569'}">${v < 0 ? '−' + Math.abs(v) : v}</text>`;
    }
    const xs = toX(start), xe = toX(end), xm = (xs + xe) / 2;
    const delta = end - start;
    const col = delta >= 0 ? '#059669' : '#dc2626';
    const dLbl = `${delta >= 0 ? '+' : '−'}${Math.abs(delta)} ${unit}`;
    return `
      <div class="svg-box" style="margin-top:8px;">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Droite graduée des relatifs'}">
          <line x1="${xL - 8}" y1="${yAxis}" x2="${xR + 10}" y2="${yAxis}" stroke="#1e293b" stroke-width="2"/>
          <polyline points="${xR + 5},${yAxis - 4} ${xR + 11},${yAxis} ${xR + 5},${yAxis + 4}" fill="none" stroke="#1e293b" stroke-width="2"/>
          ${ticks}
          <path d="M ${xs.toFixed(1)},${yAxis - 6} Q ${xm.toFixed(1)},12 ${xe.toFixed(1)},${yAxis - 6}" fill="none" stroke="${col}" stroke-width="2.2" stroke-dasharray="4,2"/>
          <circle cx="${xs.toFixed(1)}" cy="${yAxis}" r="4.5" fill="#2563eb"/>
          <circle cx="${xe.toFixed(1)}" cy="${yAxis}" r="4.8" fill="${col}"/>
          <text x="${xm.toFixed(1)}" y="14" text-anchor="middle" font-size="10.5" font-weight="900" fill="${col}">${dLbl}</text>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Échelle verticale SVG (ascenseur, plongée sous-marine ou altitude montagne)
  function svgVerticalScale({ items, theme = 'dive', caption = '' }) {
    // items = [{ label: 'Surface', val: '0 m', yPct: 15, color: '#0284c7' }, ...]
    const W = 250, H = 132, axX = 76;
    const bgTop = theme === 'dive' ? '#e0f2fe' : (theme === 'mount' ? '#eff6ff' : '#f8fafc');
    const bgBot = theme === 'dive' ? '#bae6fd' : (theme === 'mount' ? '#dcfce7' : '#f1f5f9');
    const zeroItem = items.find(it => it.isZero);
    const splitY = zeroItem ? (16 + (zeroItem.yPct / 100) * 96) : 64;
    let marks = '';
    items.forEach(it => {
      const y = 16 + (it.yPct / 100) * 96;
      marks += `<line x1="${axX - 6}" y1="${y.toFixed(1)}" x2="${axX + 6}" y2="${y.toFixed(1)}" stroke="${it.color}" stroke-width="2.4"/>`;
      marks += `<circle cx="${axX}" cy="${y.toFixed(1)}" r="4.2" fill="${it.color}"/>`;
      marks += `<text x="${axX - 12}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="900" fill="${it.color}">${it.val}</text>`;
      marks += `<text x="${axX + 14}" y="${(y + 4).toFixed(1)}" font-size="10.2" font-weight="800" fill="#1e293b">${it.label}</text>`;
    });
    return `
      <div class="svg-box" style="margin-top:8px;">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Échelle verticale'}">
          <rect x="6" y="6" width="${W - 12}" height="${(splitY - 6).toFixed(1)}" rx="6" fill="${bgTop}"/>
          <rect x="6" y="${splitY.toFixed(1)}" width="${W - 12}" height="${(H - 6 - splitY).toFixed(1)}" rx="6" fill="${bgBot}"/>
          <line x1="12" y1="${splitY.toFixed(1)}" x2="${W - 12}" y2="${splitY.toFixed(1)}" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="4,3"/>
          <line x1="${axX}" y1="14" x2="${axX}" y2="${H - 14}" stroke="#1e293b" stroke-width="2.2"/>
          ${marks}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'nombres-relatifs',
    tag: 'Chapitre 3',
    title: 'Les nombres relatifs',
    fullTitle: 'Chapitre 3 : Les nombres relatifs',
    description: '4 feuilles • 24 exercices : Additions/Soustractions, Multiplication, Division, Priorités opératoires & Défis.',
    pronoteChapter: 'Nombres et calculs — Les nombres relatifs',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Addition & Soustraction : soustraire un nombre relatif revient à ajouter son opposé."];
      if (notionsArr.some(n => n.toLowerCase().includes('multiplication') || n.toLowerCase().includes('signes'))) {
        lines.push("• Multiplication & Division : même signe → résultat POSITIF (+) ; signes contraires → résultat NÉGATIF (−).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('facteurs'))) {
        lines.push("• Produit de plusieurs facteurs : on compte les facteurs négatifs (nombre pair → +, nombre impair → −).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('priorités') || n.toLowerCase().includes('expression'))) {
        lines.push("• Priorités opératoires : 1) Parenthèses, 2) Multiplications et divisions, 3) Additions et soustractions.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>➕ 1. Addition &amp; Soustraction (Rappel 5e)</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Même signe :</strong> on garde le signe commun et on <strong>additionne</strong> les distances à zéro.</li>
            <li><strong>Signes contraires :</strong> on garde le signe du plus grand et on <strong>soustrait</strong>.</li>
            <li><strong>Soustraire</strong> un nombre, c'est <strong>ajouter son opposé</strong> : <em>a − (−b) = a + b</em>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• −7 − 5 = <strong>−12</strong> &nbsp;•&nbsp; −8 + 3 = <strong>−5</strong> &nbsp;•&nbsp; 4 − (−6) = 4 + 6 = <strong>10</strong>.</div>
        </div>

        <div class="method-card">
          <h3>✖️ 2. Règle des signes (Multiplication &amp; Division)</h3>
          <table class="math-table" style="margin:4px 0;">
            <thead><tr><th>Signes des 2 nombres</th><th>Signe du résultat</th><th>Exemple</th></tr></thead>
            <tbody>
              <tr><td>(+) et (+)</td><td style="background:#dcfce7; color:#166534; font-weight:800;">POSITIF (+)</td><td>3 × 5 = 15</td></tr>
              <tr><td>(−) et (−)</td><td style="background:#dcfce7; color:#166534; font-weight:800;">POSITIF (+)</td><td>(−3) × (−5) = +15</td></tr>
              <tr><td>(+) et (−) ou (−) et (+)</td><td style="background:#fee2e2; color:#991b1b; font-weight:800;">NÉGATIF (−)</td><td>(−18) ÷ 3 = −6</td></tr>
            </tbody>
          </table>
          <div class="method-warn">⚠️ <strong>Ne pas confondre :</strong> (−3) + (−5) = <strong>−8</strong>, mais (−3) × (−5) = <strong>+15</strong> !</div>
        </div>

        <div class="method-card">
          <h3>🔢 3. Produit de plusieurs facteurs</h3>
          <p style="margin:0;">On compte le nombre de <strong>facteurs négatifs</strong> :</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Nombre <strong>PAIR</strong> (2, 4, 6…) → résultat <strong>POSITIF (+)</strong>.</li>
            <li>Nombre <strong>IMPAIR</strong> (1, 3, 5…) → résultat <strong>NÉGATIF (−)</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> (−2) × (−3) × (−5) = <strong>−30</strong> <em>(3 facteurs négatifs → impair → signe −)</em>.</div>
        </div>

        <div class="method-card">
          <h3>🎯 4. Priorités opératoires &amp; Carrés</h3>
          <ol style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Les calculs entre <strong>parenthèses</strong>.</li>
            <li>Les <strong>multiplications et divisions</strong>.</li>
            <li>Les <strong>additions et soustractions</strong>.</li>
          </ol>
          <div class="method-example"><strong>💡 Exemple :</strong> −3 + (−4) × 5 = −3 + (−20) = <strong>−23</strong> <em>(on commence par la multiplication !)</em>.</div>
          <div class="method-warn">⚠️ <strong>Piège :</strong> (−5)² = <strong>+25</strong>, mais −5² = −(5 × 5) = <strong>−25</strong> !</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashAddSub() {
        const a = pick([-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7]);
        const b = pick([-9, -8, -7, -6, -5, -4, -3, 4, 5, 6, 7, 8]);
        const op = pick(['+', '−']);
        const res = op === '+' ? a + b : a - b;
        const expr = op === '+' ? `${fmtRel(a)} + ${pRel(b)}` : `${fmtRel(a)} − ${pRel(b)}`;
        return {
          category: 'Addition / Soustraction',
          question: `Calcule : <strong>${expr}</strong>`,
          answer: fmtRel(res),
          detail: `${expr} = ${fmtRel(res)}`
        };
      },
      function flashMult() {
        const a = pick([-9, -8, -7, -6, -5, -4, -3, 4, 6, 7, 8]);
        const b = pick([-9, -8, -7, -6, -5, -4, -3, 3, 5, 7]);
        const res = a * b;
        return {
          category: 'Multiplication de relatifs',
          question: `Calcule : <strong>${fmtRel(a)} × ${pRel(b)}</strong>`,
          answer: fmtRel(res),
          detail: `${(a < 0) === (b < 0) ? 'Même signe → +' : 'Signes contraires → −'} ; ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(res)}`
        };
      },
      function flashDiv() {
        const d = pick([-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8]);
        const q = pick([-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8]);
        const num = d * q;
        return {
          category: 'Division de relatifs',
          question: `Calcule : <strong>${fmtRel(num)} ÷ ${pRel(d)}</strong>`,
          answer: fmtRel(q),
          detail: `${frac(fmtRel(num), fmtRel(d))} = ${fmtRel(q)}`
        };
      },
      function flashSignMulti() {
        const factors = [pick([-4, -3, -2, 2, 3]), pick([-5, -2, -1, 4]), pick([-3, -2, 5]), pick([-2, -1, 3])];
        const negCount = factors.filter(v => v < 0).length;
        const isPos = negCount % 2 === 0;
        const expr = factors.map((v, i) => (i === 0 ? fmtRel(v) : pRel(v))).join(' × ');
        return {
          category: 'Signe d’un produit',
          question: `Sans calculer, quel est le <strong>signe</strong> de :<br>${expr} ?`,
          answer: isPos ? 'POSITIF (+)' : 'NÉGATIF (−)',
          detail: `${negCount} facteur${negCount > 1 ? 's' : ''} négatif${negCount > 1 ? 's' : ''} (${isPos ? 'pair → +' : 'impair → −'}).`
        };
      },
      function flashPrio() {
        const a = pick([-8, -6, -4, 3, 5, 7]);
        const b = pick([-5, -4, -3, -2, 3, 4]);
        const c = pick([-6, -4, -3, 2, 4, 5]);
        const res = a + b * c;
        return {
          category: 'Priorités opératoires',
          question: `Calcule : <strong>${fmtRel(a)} + ${pRel(b)} × ${pRel(c)}</strong>`,
          answer: fmtRel(res),
          detail: `${fmtRel(a)} + ${pRel(b * c)} = ${fmtRel(res)}`
        };
      }
      ,
      function flashSquareTrap() {
        const a = pick([3, 4, 5, 6, 7, 8, 9]);
        const withParen = Math.random() < 0.5;
        return {
          category: 'Piège des carrés',
          question: withParen
            ? `Calcule : <strong>(−${a})²</strong>`
            : `Calcule : <strong>−${a}²</strong>`,
          answer: withParen ? `+${a * a}` : `−${a * a}`,
          detail: withParen
            ? `(−${a}) × (−${a}) = +${a * a} (le signe − est dans la parenthèse).`
            : `−(${a} × ${a}) = −${a * a} (le carré ne porte que sur ${a} !).`
        };
      },
      function flashSubNeg() {
        const a = randInt(-9, 9);
        const b = randInt(2, 12);
        const res = a + b;
        return {
          category: 'Soustraire un négatif',
          question: `Calcule : <strong>${fmtRel(a)} − (−${b})</strong>`,
          answer: fmtRel(res),
          detail: `Soustraire (−${b}) revient à ajouter +${b} : ${fmtRel(a)} + ${b} = ${fmtRel(res)}.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch04_fractions.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 4 : LES FRACTIONS (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  const gcd = (a, b) => {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  };
  const simp = (n, d) => {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    return [n / g, d / g];
  };
  const fmtF = (n, d) => {
    const [sn, sd] = simp(n, d);
    if (sd === 1) return sn < 0 ? `−${Math.abs(sn)}` : String(sn);
    return sn < 0 ? `−${frac(String(Math.abs(sn)), String(sd))}` : frac(String(sn), String(sd));
  };
  const rawF = (n, d) => (n < 0 ? `−${frac(String(Math.abs(n)), String(d))}` : frac(String(n), String(d)));

  // Carré-unité quadrillé (BO mars 2026) pour visualiser la fraction d'une fraction
  function svgFracSquare(cols, rows, colsFill, rowsFill, caption = '') {
    const W = 190, H = 135, padL = 22, padT = 18, gw = 146, gh = 92;
    const cw = gw / cols, ch = gh / rows;
    let cells = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let fill = '#f8fafc';
        if (c < colsFill && r < rowsFill) fill = '#4f46e5';
        else if (c < colsFill) fill = '#dbeafe';
        cells += `<rect x="${(padL + c * cw).toFixed(1)}" y="${(padT + r * ch).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" fill="${fill}" stroke="#334155" stroke-width="1.2"/>`;
      }
    }
    return `
      <div class="svg-box" style="margin-top:8px;">
        <svg viewBox="0 0 ${W} ${H}" width="186" height="132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Carré-unité fraction'}">
          ${cells}
          <rect x="${padL}" y="${padT}" width="${gw}" height="${gh}" fill="none" stroke="#0f172a" stroke-width="2"/>
          <text x="${(padL + (colsFill * cw) / 2).toFixed(1)}" y="13" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1d4ed8">${colsFill}/${cols}</text>
          <text x="11" y="${(padT + (rowsFill * ch) / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#4338ca">${rowsFill}/${rows}</text>
          ${caption ? `<text x="${W / 2}" y="${H - 5}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#334155">${caption}</text>` : ''}
        </svg>
      </div>`;
  }

  // Schéma en barres fractionnaires colorées (BO 2026 / REP+)
  function svgFracBar(totalParts, segments, caption = '') {
    const W = 380, pad = 14, bw = W - 2 * pad, bh = 32, y0 = 18;
    let x = pad;
    let rects = '';
    let legend = '';
    segments.forEach((seg, idx) => {
      const w = (seg.parts / totalParts) * bw;
      rects += `<rect x="${x.toFixed(1)}" y="${y0}" width="${w.toFixed(1)}" height="${bh}" fill="${seg.fill}" stroke="#0f172a" stroke-width="1.4"/>`;
      if (w >= 38) {
        rects += `<text x="${(x + w / 2).toFixed(1)}" y="${y0 + 20}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${seg.text || '#0f172a'}">${seg.short || `${seg.parts}/${totalParts}`}</text>`;
      }
      x += w;
      const lx = pad + idx * (bw / segments.length);
      legend += `<rect x="${lx.toFixed(1)}" y="${y0 + bh + 10}" width="10" height="10" rx="2" fill="${seg.fill}" stroke="#334155" stroke-width="1"/>`;
      legend += `<text x="${(lx + 14).toFixed(1)}" y="${y0 + bh + 19}" font-size="9.6" font-weight="700" fill="#1e293b">${seg.label}</text>`;
    });
    let ticks = '';
    if (totalParts <= 20) {
      for (let i = 1; i < totalParts; i++) {
        const tx = pad + (i / totalParts) * bw;
        ticks += `<line x1="${tx.toFixed(1)}" y1="${y0}" x2="${tx.toFixed(1)}" y2="${y0 + bh}" stroke="rgba(15,23,42,0.28)" stroke-width="0.9" stroke-dasharray="2,2"/>`;
      }
    }
    return `
      <div class="svg-box" style="margin-top:8px;">
        <svg viewBox="0 0 ${W} 82" width="370" height="80" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Modèle en barres fractionnaire'}">
          <text x="${W / 2}" y="12" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">${caption || `Total = 1 (${totalParts}/${totalParts})`}</text>
          ${rects}
          ${ticks}
          ${legend}
        </svg>
      </div>`;
  }

  window.registerChapter({
    id: 'fractions',
    tag: 'Chapitre 4',
    title: 'Les fractions',
    fullTitle: 'Chapitre 4 : Les fractions',
    description: '4 feuilles • 24 exercices : Simplification, Addition/Soustraction, Multiplication, Division, Priorités & Défis.',
    pronoteChapter: 'Nombres et calculs — Opérations sur les fractions',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Simplifier une fraction : on divise le numérateur et le dénominateur par un même nombre non nul."];
      if (notionsArr.some(n => n.toLowerCase().includes('addition') || n.toLowerCase().includes('soustraction'))) {
        lines.push("• Addition & Soustraction : il faut d'abord mettre les fractions au même dénominateur, puis additionner ou soustraire les numérateurs.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('multiplication') || n.toLowerCase().includes('produit'))) {
        lines.push("• Multiplication : on multiplie les numérateurs entre eux et les dénominateurs entre eux (en pensant à simplifier).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('division') || n.toLowerCase().includes('inverse'))) {
        lines.push("• Division : diviser par une fraction non nulle revient à multiplier par son inverse.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>⚖️ 1. Simplifier &amp; Opposé</h3>
          <p style="margin:0;">On divise le numérateur et le dénominateur par un <strong>même nombre non nul</strong>.</p>
          <div class="method-example"><strong>💡 Exemple :</strong> ${frac('18', '24')} = ${frac('18 ÷ 6', '24 ÷ 6')} = <strong>${frac('3', '4')}</strong> &nbsp;•&nbsp; Opposé de ${frac('4', '3')} : ${frac('−4', '3')} = −${frac('4', '3')}.</div>
          <div class="method-warn">⚠️ On ne simplifie <strong>jamais</strong> avec une addition : ${frac('3 + 5', '3 + 7')} ≠ ${frac('5', '7')} !</div>
        </div>

        <div class="method-card">
          <h3>➕ 2. Additionner &amp; Soustraire</h3>
          <ol style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Mettre les deux fractions au <strong>même dénominateur</strong>.</li>
            <li>Additionner ou soustraire les <strong>numérateurs</strong> et <strong>garder</strong> le dénominateur commun.</li>
          </ol>
          <div class="method-example"><strong>💡 Exemple :</strong> ${frac('2', '3')} + ${frac('5', '6')} = ${frac('4', '6')} + ${frac('5', '6')} = ${frac('9', '6')} = <strong>${frac('3', '2')}</strong>.</div>
          <div class="method-warn">⚠️ On n'additionne <strong>jamais</strong> les dénominateurs entre eux !</div>
        </div>

        <div class="method-card">
          <h3>✖️ 3. Multiplier deux fractions</h3>
          <p style="margin:0;">On multiplie les numérateurs entre eux et les dénominateurs entre eux :</p>
          <div class="method-formula">${frac('a', 'b')} × ${frac('c', 'd')} = ${frac('a × c', 'b × d')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> ${frac('3', '5')} × ${frac('2', '7')} = <strong>${frac('6', '35')}</strong> &nbsp;•&nbsp; Les ${frac('2', '3')} de ${frac('4', '5')} : ${frac('2', '3')} × ${frac('4', '5')} = <strong>${frac('8', '15')}</strong>.</div>
        </div>

        <div class="method-card">
          <h3>➗ 4. Diviser par une fraction (Inverse)</h3>
          <p style="margin:0;">L'<strong>inverse</strong> de ${frac('a', 'b')} est ${frac('b', 'a')}. Diviser revient à <strong>multiplier par l'inverse</strong> :</p>
          <div class="method-formula">${frac('a', 'b')} ÷ ${frac('c', 'd')} = ${frac('a', 'b')} × ${frac('d', 'c')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> ${frac('2', '5')} ÷ ${frac('3', '7')} = ${frac('2', '5')} × ${frac('7', '3')} = <strong>${frac('14', '15')}</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashSimp() {
        const pairs = [[1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [2, 5], [3, 7]];
        const [a, b] = pick(pairs);
        const k = pick([2, 3, 4, 5, 6]);
        return {
          category: 'Simplification',
          question: `Simplifie au maximum : &nbsp; ${frac(String(a * k), String(b * k))}`,
          answer: frac(String(a), String(b)),
          detail: `On divise par ${k} : ${frac(`${a * k} ÷ ${k}`, `${b * k} ÷ ${k}`)} = ${frac(String(a), String(b))}`
        };
      },
      function flashAddMultDen() {
        const d1 = pick([2, 3, 4, 5]);
        const k = pick([2, 3]);
        const d2 = d1 * k;
        const n1 = randInt(1, d1 - 1);
        const n2 = randInt(1, d2 - 1);
        const num = n1 * k + n2;
        return {
          category: 'Addition de fractions',
          question: `Calcule : &nbsp; ${frac(String(n1), String(d1))} + ${frac(String(n2), String(d2))}`,
          answer: fmtF(num, d2),
          detail: `${frac(String(n1 * k), String(d2))} + ${frac(String(n2), String(d2))} = ${frac(String(num), String(d2))}`
        };
      },
      function flashMultFrac() {
        const a = randInt(1, 5), b = randInt(2, 7), c = randInt(1, 5), d = randInt(2, 7);
        return {
          category: 'Multiplication de fractions',
          question: `Calcule : &nbsp; ${frac(String(a), String(b))} × ${frac(String(c), String(d))}`,
          answer: fmtF(a * c, b * d),
          detail: `${frac(`${a} × ${c}`, `${b} × ${d}`)} = ${frac(String(a * c), String(b * d))}`
        };
      },
      function flashInverse() {
        const a = pick([-5, -3, -2, 2, 3, 4, 5, 7]);
        let b = pick([2, 3, 4, 5, 6, 7, 9]);
        while (Math.abs(a) === b) b = pick([2, 3, 4, 5, 6, 7, 9]);
        return {
          category: 'Inverse d’une fraction',
          question: `Quel est l'<strong>inverse</strong> de &nbsp; ${rawF(a, b)} ?`,
          answer: fmtF(b, a),
          detail: `On échange le numérateur et le dénominateur en gardant le signe.`
        };
      },
      function flashDivFrac() {
        const a = randInt(1, 4), b = pick([3, 5, 7]), c = randInt(1, 4), d = pick([2, 3, 5]);
        return {
          category: 'Division de fractions',
          question: `Calcule : &nbsp; ${frac(String(a), String(b))} ÷ ${frac(String(c), String(d))}`,
          answer: fmtF(a * d, b * c),
          detail: `${frac(String(a), String(b))} × ${frac(String(d), String(c))} = ${fmtF(a * d, b * c)}`
        };
      }
      ,
      function flashFracOfQty() {
        const d = pick([3, 4, 5, 6, 10]);
        const n = randInt(1, d - 1);
        const k = randInt(2, 10);
        const qty = d * k;
        return {
          category: 'Fraction d’une quantité',
          question: `Calcule les <strong>${frac(String(n), String(d))}</strong> de <strong>${qty} €</strong>.`,
          answer: `${n * k} €`,
          detail: `${qty} ÷ ${d} = ${k} (pour ${frac('1', String(d))}), puis ${k} × ${n} = ${n * k} €.`
        };
      },
      function flashFracRest() {
        const d = pick([4, 5, 6, 7, 8, 9, 10, 12]);
        const n = randInt(1, d - 1);
        return {
          category: 'Fraction restante (1 − a/b)',
          question: `On dépense les <strong>${frac(String(n), String(d))}</strong> d'un budget.<br>Quelle fraction reste-t-il ?`,
          answer: fmtF(d - n, d),
          detail: `1 − ${frac(String(n), String(d))} = ${frac(String(d), String(d))} − ${frac(String(n), String(d))} = ${fmtF(d - n, d)}.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch05_calcul_litteral_equations.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 5 : CALCUL LITTÉRAL & ÉQUATIONS (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle, renderBarModel } = window.MathTools;

  const fmtRel = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const fmtTerm = (coef, varHtml = '', isFirst = false) => {
    if (coef === 0) return '';
    const abs = Math.abs(coef);
    const sign = coef < 0 ? (isFirst ? '−' : ' − ') : (isFirst ? '' : ' + ');
    if (varHtml) {
      return `${sign}${abs === 1 ? '' : fmtFr(abs)}${varHtml}`;
    }
    return `${sign}${fmtFr(abs)}`;
  };
  const fmtLin = (a, b) => {
    const t1 = fmtTerm(a, xVar(), true);
    const t2 = fmtTerm(b, '', !t1);
    return (t1 + t2) || '0';
  };
  const fmtQuad = (a, b, c = 0) => {
    const t1 = fmtTerm(a, `${xVar()}²`, true);
    const t2 = fmtTerm(b, xVar(), !t1);
    const t3 = fmtTerm(c, '', !t1 && !t2);
    return (t1 + t2 + t3) || '0';
  };

  function svgMatchsticks(n = 3, caption = '') {
    const s = 44, padX = 24, padY = 22;
    const W = Math.max(210, padX * 2 + n * s + 16), H = 96;
    let lines = '';
    for (let i = 0; i <= n; i++) {
      const x = padX + i * s;
      lines += `<line x1="${x}" y1="${padY}" x2="${x}" y2="${padY + s}" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>`;
      lines += `<circle cx="${x}" cy="${padY}" r="3.2" fill="#dc2626"/>`;
    }
    for (let i = 0; i < n; i++) {
      const x = padX + i * s;
      lines += `<line x1="${x + 4}" y1="${padY}" x2="${x + s - 4}" y2="${padY}" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>`;
      lines += `<line x1="${x + 4}" y1="${padY + s}" x2="${x + s - 4}" y2="${padY + s}" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>`;
      lines += `<text x="${x + s / 2}" y="${padY + s / 2 + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">${i + 1}</text>`;
    }
    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Carrés en allumettes'}">
          ${lines}
          ${caption ? `<text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155">${caption}</text>` : ''}
        </svg>
      </div>`;
  }

  function svgBorderedSquare(n = 3, caption = '') {
    const tot = n + 2, cell = 22, pad = 16;
    const W = tot * cell + pad * 2, H = tot * cell + pad * 2 + 16;
    let cells = '';
    for (let r = 0; r < tot; r++) {
      for (let c = 0; c < tot; c++) {
        const isBorder = r === 0 || r === tot - 1 || c === 0 || c === tot - 1;
        cells += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell}" height="${cell}" fill="${isBorder ? '#6366f1' : '#f8fafc'}" stroke="#1e293b" stroke-width="1.2"/>`;
      }
    }
    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Carré bordé'}">
          ${cells}
          <text x="${W / 2}" y="${H - 4}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155">${caption || `Carré central de côté n = ${n}`}</text>
        </svg>
      </div>`;
  }

  function svgRectExpr(longLbl, largLbl, caption = '') {
    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 130" width="230" height="124" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Rectangle'}">
          <rect x="42" y="34" width="156" height="72" fill="#eef2ff" stroke="#1e293b" stroke-width="2.2" rx="2"/>
          <polyline points="42,46 54,46 54,34" fill="none" stroke="#dc2626" stroke-width="1.8"/>
          <polyline points="186,34 186,46 198,46" fill="none" stroke="#dc2626" stroke-width="1.8"/>
          <polyline points="42,94 54,94 54,106" fill="none" stroke="#dc2626" stroke-width="1.8"/>
          <polyline points="186,106 186,94 198,94" fill="none" stroke="#dc2626" stroke-width="1.8"/>
          <text x="120" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#4338ca">${longLbl}</text>
          <text x="20" y="74" text-anchor="middle" font-size="13" font-weight="800" fill="#15803d">${largLbl}</text>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'calcul-litteral-equations',
    tag: 'Chapitre 5',
    title: 'Calcul littéral & Équations',
    fullTitle: 'Chapitre 5 : Calcul littéral & Équations',
    description: '5 feuilles • 30 exercices : Réduction, Simple distributivité, Factorisation, Équations, Preuves (2n / 2n+1), Contre-exemple & Tableur (BO 2026).',
    pronoteChapter: 'Nombres et calculs — Calcul littéral & Équations du 1er degré',
    hasBarModels: true,
    buildMethodSummary(notionsArr) {
      const lines = ["• Réduire une expression : on regroupe les termes de même famille (les x² ensemble, les x ensemble, les nombres seuls ensemble)."];
      if (notionsArr.some(n => n.toLowerCase().includes('distributivité') || n.toLowerCase().includes('développer'))) {
        lines.push("• Simple distributivité : k(a + b) = ka + kb et k(a − b) = ka − kb.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('factoriser'))) {
        lines.push("• Factoriser : on repère le facteur commun k puis on écrit ka + kb = k(a + b).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('équation'))) {
        lines.push("• Résoudre une équation : on conserve l'égalité en effectuant la même opération dans chaque membre afin d'isoler x.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>✂️ 1. Simplifier &amp; Réduire</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>On supprime « × » devant une lettre : <strong>3 × ${xVar()} = 3${xVar()}</strong> et <strong>${xVar()} × ${xVar()} = ${xVar()}²</strong>.</li>
            <li>On regroupe uniquement les termes de <strong>même famille</strong> (${xVar()}² avec ${xVar()}², ${xVar()} avec ${xVar()}, nombres seuls).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> 5${xVar()} + 3 − 2${xVar()} + 4 = <strong>3${xVar()} + 7</strong>.</div>
          <div class="method-warn">⚠️ <strong>Interdit :</strong> 2${xVar()} + 3 ≠ 5${xVar()} et ${xVar()} + ${xVar()} = 2${xVar()} (pas ${xVar()}²) !</div>
        </div>

        <div class="method-card">
          <h3>↔️ 2. Développer &amp; Parenthèses</h3>
          <p style="margin:0;"><strong>Simple distributivité :</strong> on distribue le facteur à <strong>chaque terme</strong>.</p>
          <div class="method-formula">k(a + b) = ka + kb</div>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• −3(2${xVar()} − 5) = <strong>−6${xVar()} + 15</strong>.<br>• −(4${xVar()} − 2) = <strong>−4${xVar()} + 2</strong> <em>(le signe « − » change tous les signes)</em>.</div>
        </div>

        <div class="method-card">
          <h3>🧩 3. Factoriser &amp; Tester une égalité</h3>
          <p style="margin:0;"><strong>Factoriser</strong>, c'est mettre un <strong>facteur commun</strong> devant la parenthèse.</p>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• <strong>Factoriser :</strong> 6${xVar()} + 15 = 3×2${xVar()} + 3×5 = <strong>3(2${xVar()} + 5)</strong>.<br>• <strong>Tester ${xVar()} = 4 dans 2${xVar()} + 1 = 9 :</strong> gauche = 2×4 + 1 = 9 ; droite = 9 → <strong>Vrai</strong>.</div>
        </div>

        <div class="method-card">
          <h3>⚖️ 4. Résoudre une équation du 1<sup>er</sup> degré</h3>
          <p style="margin:0;">On fait la <strong>même opération des deux côtés</strong> pour isoler ${xVar()} :</p>
          <div class="method-example">
            <div><strong>💡 Exemple : résoudre 3${xVar()} + 5 = 20</strong></div>
            <div>• 3${xVar()} = 20 − 5 = 15 &nbsp;<em>(on enlève 5 des deux côtés)</em></div>
            <div>• <strong>${xVar()} = 15 ÷ 3 = 5</strong> &nbsp;<em>(vérif. : 3 × 5 + 5 = 20 ✓)</em></div>
          </div>
        </div>
      </div>`,
    flashGenerators: [
      function flashReduce() {
        const a = randInt(3, 9), b = pick([-7, -5, -4, -3, -2, 2, 3, 4, 5]);
        const c = randInt(2, 8), d = pick([-9, -6, -5, -3, 2, 4, 6]);
        const resA = a + b, resB = c + d;
        const expr = `${a}${xVar()} + ${c} ${b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`}${xVar()} ${d < 0 ? `− ${Math.abs(d)}` : `+ ${d}`}`;
        return {
          category: 'Réduire une expression',
          question: `Réduis : <strong>${expr}</strong>`,
          answer: fmtLin(resA, resB),
          detail: `(${a} ${b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`})${xVar()} + (${c} ${d < 0 ? `− ${Math.abs(d)}` : `+ ${d}`}) = ${fmtLin(resA, resB)}`
        };
      },
      function flashSubst() {
        const a = pick([2, 3, 4, 5]), b = pick([-7, -5, -3, 3, 4, 6]);
        const xv = pick([-3, -2, 2, 3, 4, 5]);
        const res = a * xv + b;
        return {
          category: 'Substitution',
          question: `Calcule <strong>${fmtLin(a, b)}</strong> pour <strong>${xVar()} = ${fmtRel(xv)}</strong>`,
          answer: fmtRel(res),
          detail: `${a} × ${xv < 0 ? `(${fmtRel(xv)})` : xv} ${b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`} = ${fmtRel(res)}`
        };
      },
      function flashDevelop() {
        const k = pick([-4, -3, -2, 2, 3, 4, 5]);
        const a = pick([1, 2, 3]), b = pick([-6, -5, -4, -3, 2, 3, 4, 5]);
        const expr = `${fmtRel(k)}(${fmtLin(a, b)})`;
        return {
          category: 'Développer',
          question: `Développe : <strong>${expr}</strong>`,
          answer: fmtLin(k * a, k * b),
          detail: `${fmtRel(k)} × ${a === 1 ? xVar() : `${a}${xVar()}`} + ${fmtRel(k)} × (${fmtRel(b)}) = ${fmtLin(k * a, k * b)}`
        };
      },
      function flashFactor() {
        const k = pick([2, 3, 4, 5, 6]);
        const a = pick([1, 2, 3]), b = pick([2, 3, 4, 5]);
        const op = pick(['+', '−']);
        const bSigned = op === '+' ? b : -b;
        const expr = fmtLin(k * a, k * bSigned);
        return {
          category: 'Factoriser',
          question: `Factorise par ${k} : <strong>${expr}</strong>`,
          answer: `${k}(${fmtLin(a, bSigned)})`,
          detail: `${k} × ${a === 1 ? xVar() : `${a}${xVar()}`} ${op} ${k} × ${b} = ${k}(${fmtLin(a, bSigned)})`
        };
      },
      function flashEq() {
        const a = pick([2, 3, 4, 5]);
        const sol = pick([-4, -3, -2, 2, 3, 4, 5, 6]);
        const b = pick([-9, -7, -5, -3, 3, 4, 5, 7]);
        const c = a * sol + b;
        return {
          category: 'Résoudre une équation',
          question: `Résous : <strong>${fmtLin(a, b)} = ${fmtRel(c)}</strong>`,
          answer: `${xVar()} = ${fmtRel(sol)}`,
          detail: `${a}${xVar()} = ${fmtRel(c - b)} donc ${xVar()} = ${frac(fmtRel(c - b), String(a))} = ${fmtRel(sol)}`
        };
      }
      ,
      function flashPairImpair() {
        const bank = [
          { q: `Comment écrit-on un <strong>nombre pair</strong> quelconque en fonction d'un entier <em>n</em> ?`, a: '2n', d: 'Un nombre pair est un multiple de 2 : 2 × n = 2n.' },
          { q: `Comment écrit-on un <strong>nombre impair</strong> quelconque en fonction d'un entier <em>n</em> ?`, a: '2n + 1', d: 'Un nombre impair suit immédiatement un pair : 2n + 1 (ou 2n − 1).' },
          { q: `Quel est le <strong>successeur</strong> (l'entier suivant) de l'entier <em>n</em> ?`, a: 'n + 1', d: 'On ajoute 1 à n : n + 1.' },
          { q: `Réduis la somme de 3 entiers consécutifs : <strong>n + (n + 1) + (n + 2)</strong>`, a: '3n + 3', d: '3n + 3 = 3(n + 1) : c’est toujours un multiple de 3 !' }
        ];
        const it = pick(bank);
        return { category: 'Formules (BO 2026)', question: it.q, answer: it.a, detail: it.d };
      },
      function flashTestEq() {
        const a = pick([2, 3, 4, 5]), b = randInt(1, 7), x = randInt(2, 6);
        const isTrue = Math.random() < 0.5;
        const rhs = isTrue ? a * x + b : a * x + b + pick([-2, 2, 3]);
        return {
          category: 'Tester une égalité',
          question: `L'égalité <strong>${a}${xVar()} + ${b} = ${rhs}</strong> est-elle vraie pour <strong>${xVar()} = ${x}</strong> ?`,
          answer: isTrue ? 'VRAIE' : 'FAUSSE',
          detail: `Membre de gauche : ${a} × ${x} + ${b} = ${a * x + b} ${isTrue ? '=' : '≠'} ${rhs}.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch06_puissances.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 6 : LES PUISSANCES (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, calcLine, fmtFr, fmtSp, randInt, pick, shuffle } = window.MathTools;

  const pow = (base, exp) => `${base}<sup>${exp < 0 ? `−${Math.abs(exp)}` : exp}</sup>`;
  const pow10 = (exp) => pow('10', exp);
  const fmtRel = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));

  function decPow10(exp) {
    if (exp === 0) return '1';
    if (exp > 0) return fmtSp(Math.pow(10, exp));
    return `0,${'0'.repeat(Math.abs(exp) - 1)}1`;
  }

  // Échelle visuelle des puissances de 10 et préfixes scientifiques (10⁻⁹ → 10¹²)
  function svgPow10Scale({ highlights = [], caption = '' }) {
    const stops = [
      { e: -9, p: 'nano (n)' },
      { e: -6, p: 'micro (µ)' },
      { e: -3, p: 'milli (m)' },
      { e: 0,  p: 'unité (1)' },
      { e: 3,  p: 'kilo (k)' },
      { e: 6,  p: 'Méga (M)' },
      { e: 9,  p: 'Giga (G)' },
      { e: 12, p: 'Téra (T)' }
    ];
    const W = 420, H = 82, xL = 28, xR = 392, y = 40;
    const step = (xR - xL) / (stops.length - 1);
    let nodes = '';
    stops.forEach((st, i) => {
      const x = xL + i * step;
      const hi = highlights.includes(st.e);
      const col = hi ? '#4f46e5' : (st.e < 0 ? '#0284c7' : (st.e === 0 ? '#0f172a' : '#059669'));
      const expTxt = st.e < 0 ? `−${Math.abs(st.e)}` : String(st.e);
      nodes += `<line x1="${x.toFixed(1)}" y1="${y - 6}" x2="${x.toFixed(1)}" y2="${y + 6}" stroke="${col}" stroke-width="${hi ? 2.6 : 1.6}"/>`;
      nodes += `<circle cx="${x.toFixed(1)}" cy="${y}" r="${hi ? 5.2 : 3.4}" fill="${hi ? '#4f46e5' : '#ffffff'}" stroke="${col}" stroke-width="2"/>`;
      nodes += `<text x="${x.toFixed(1)}" y="${y - 14}" text-anchor="middle" font-size="${hi ? '10.8' : '9.6'}" font-weight="900" fill="${col}">10<tspan dy="-4" font-size="7.5">${expTxt}</tspan></text>`;
      nodes += `<text x="${x.toFixed(1)}" y="${y + 21}" text-anchor="middle" font-size="8.4" font-weight="${hi ? '900' : '700'}" fill="${hi ? '#312e81' : '#475569'}">${st.p}</text>`;
    });
    return `
      <div class="svg-box" style="margin-top:8px;">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Échelle des puissances de 10'}">
          <defs>
            <linearGradient id="powGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#0284c7"/>
              <stop offset="45%" stop-color="#334155"/>
              <stop offset="100%" stop-color="#059669"/>
            </linearGradient>
          </defs>
          <line x1="${xL - 10}" y1="${y}" x2="${xR + 12}" y2="${y}" stroke="url(#powGrad)" stroke-width="2.4"/>
          <polyline points="${xR + 7},${y - 4} ${xR + 13},${y} ${xR + 7},${y + 4}" fill="none" stroke="#059669" stroke-width="2.2"/>
          ${nodes}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'puissances',
    tag: 'Chapitre 6',
    title: 'Les puissances',
    fullTitle: 'Chapitre 6 : Les puissances',
    description: '4 feuilles • 24 exercices : Définition, Puissances de 10, Règles de calcul, Notation scientifique & Sciences.',
    pronoteChapter: 'Nombres et calculs — Les puissances et la notation scientifique',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Définition : aⁿ = a × a × ... × a (n facteurs égaux à a). Par convention, a⁰ = 1 et a⁻ⁿ = 1 / aⁿ."];
      if (notionsArr.some(n => n.toLowerCase().includes('puissances de 10'))) {
        lines.push("• Puissances de 10 : 10ⁿ = 1 suivi de n zéros ; 10⁻ⁿ = 0,0...01 (n zéros au total avant le 1).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('règles') || n.toLowerCase().includes('produit') || n.toLowerCase().includes('quotient'))) {
        lines.push("• Règles de calcul : aᵐ × aⁿ = aᵐ⁺ⁿ ; aᵐ / aⁿ = aᵐ⁻ⁿ ; (aᵐ)ⁿ = aᵐˣⁿ.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('scientifique'))) {
        lines.push("• Notation scientifique : a × 10ⁿ avec 1 ≤ a < 10 (un seul chiffre non nul avant la virgule) et n entier relatif.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>🔢 1. Définition &amp; Exposants négatifs</h3>
          <p style="margin:0;">Pour <em>n</em> entier positif : <strong>a<sup>n</sup> = a × a × … × a</strong> (<em>n</em> facteurs).</p>
          <div class="method-formula">a<sup>0</sup> = 1 &nbsp;•&nbsp; a<sup>1</sup> = a &nbsp;•&nbsp; a<sup>−n</sup> = ${frac('1', 'a<sup>n</sup>')}</div>
          <div class="method-example"><strong>💡 Exemples :</strong> 2<sup>3</sup> = 2 × 2 × 2 = <strong>8</strong> &nbsp;•&nbsp; 5<sup>−2</sup> = ${frac('1', '5²')} = ${frac('1', '25')} = <strong>0,04</strong>.</div>
          <div class="method-warn">⚠️ (−5)<sup>2</sup> = <strong>+25</strong> mais −5<sup>2</sup> = <strong>−25</strong> !</div>
        </div>

        <div class="method-card">
          <h3>🔟 2. Puissances de 10 &amp; Préfixes</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>10<sup>n</sup></strong> = 1 suivi de <em>n</em> zéros • <strong>10<sup>−n</sup></strong> = 0,0…01 (<em>n</em> zéros au total).</li>
          </ul>
          <div class="method-formula" style="font-size:0.85rem;">
            <div>kilo (10<sup>3</sup>) • Méga (10<sup>6</sup>) • Giga (10<sup>9</sup>)</div>
            <div style="margin-top:3px;">milli (10<sup>−3</sup>) • micro (10<sup>−6</sup>) • nano (10<sup>−9</sup>)</div>
          </div>
          <div class="method-example"><strong>💡 Exemples :</strong> 4 Mo = <strong>4 × 10<sup>6</sup> octets</strong> &nbsp;•&nbsp; 3 mm = <strong>3 × 10<sup>−3</sup> m</strong> = 0,003 m.</div>
        </div>

        <div class="method-card">
          <h3>⚙️ 3. Les 3 règles de calcul</h3>
          <div class="method-formula" style="text-align:left; font-size:0.92rem;">
            <div>• <strong>Produit :</strong> a<sup>m</sup> × a<sup>n</sup> = <strong>a<sup>m + n</sup></strong></div>
            <div>• <strong>Quotient :</strong> ${frac('a<sup>m</sup>', 'a<sup>n</sup>')} = <strong>a<sup>m − n</sup></strong></div>
            <div>• <strong>Puissance :</strong> (a<sup>m</sup>)<sup>n</sup> = <strong>a<sup>m × n</sup></strong></div>
          </div>
          <div class="method-example"><strong>💡 Exemples :</strong> 10<sup>5</sup> × 10<sup>−2</sup> = <strong>10<sup>3</sup></strong> &nbsp;•&nbsp; ${frac('10<sup>7</sup>', '10<sup>4</sup>')} = <strong>10<sup>3</sup></strong> &nbsp;•&nbsp; (10<sup>2</sup>)<sup>3</sup> = <strong>10<sup>6</sup></strong>.</div>
        </div>

        <div class="method-card">
          <h3>🚀 4. Notation scientifique</h3>
          <p style="margin:0;">Forme <strong>a × 10<sup>n</sup></strong> avec <strong>1 ≤ a &lt; 10</strong> (un seul chiffre non nul avant la virgule).</p>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• 45 000 = <strong>4,5 × 10<sup>4</sup></strong> <em>(grand nombre → exposant +)</em><br>• 0,0032 = <strong>3,2 × 10<sup>−3</sup></strong> <em>(petit nombre → exposant −)</em></div>
        </div>
      </div>`,
    flashGenerators: [
      function flashSimplePow() {
        const cases = [[2, 3, 8], [2, 4, 16], [2, 5, 32], [3, 2, 9], [3, 3, 27], [4, 2, 16], [5, 2, 25], [5, 3, 125], [7, 0, 1], [10, 4, 10000]];
        const [b, e, res] = pick(cases);
        return {
          category: 'Calcul de puissance',
          question: `Calcule : <strong>${pow(String(b), e)}</strong>`,
          answer: fmtSp(res),
          detail: e === 0 ? `Tout nombre non nul à la puissance 0 vaut 1.` : `${Array(e).fill(b).join(' × ')} = ${fmtSp(res)}`
        };
      },
      function flashPow10() {
        const e = pick([-4, -3, -2, -1, 2, 3, 4, 5, 6]);
        return {
          category: 'Puissances de 10',
          question: `Donne l'écriture décimale de : <strong>${pow10(e)}</strong>`,
          answer: decPow10(e),
          detail: `${pow10(e)} = ${decPow10(e)}`
        };
      },
      function flashProdPow10() {
        const m = pick([-5, -3, -2, 2, 3, 4, 5, 6]);
        const n = pick([-4, -2, 2, 3, 4, 5]);
        return {
          category: 'Produit de puissances',
          question: `Écris sous forme d'une seule puissance de 10 : <strong>${pow10(m)} × ${pow10(n)}</strong>`,
          answer: pow10(m + n),
          detail: `${pow10(m)} × ${pow10(n)} = 10<sup>${fmtRel(m)} + (${fmtRel(n)})</sup> = ${pow10(m + n)}`
        };
      },
      function flashQuotPow10() {
        const m = pick([2, 3, 5, 7, 8, -2]);
        const n = pick([-3, -2, 2, 3, 4, 5]);
        return {
          category: 'Quotient de puissances',
          question: `Écris sous forme d'une seule puissance de 10 : &nbsp; ${frac(pow10(m), pow10(n))}`,
          answer: pow10(m - n),
          detail: `10<sup>${fmtRel(m)} − (${fmtRel(n)})</sup> = ${pow10(m - n)}`
        };
      },
      function flashSciNot() {
        if (Math.random() < 0.5) {
          const d1 = randInt(1, 9), d2 = randInt(1, 9), exp = randInt(3, 6);
          const num = (d1 * 10 + d2) * Math.pow(10, exp - 1);
          return {
            category: 'Notation scientifique',
            question: `Écris en notation scientifique : <strong>${fmtSp(num)}</strong>`,
            answer: `${d1},${d2} × ${pow10(exp)}`,
            detail: `On place la virgule après le ${d1} : ${d1},${d2} × ${pow10(exp)}`
          };
        }
        const d1 = randInt(1, 9), d2 = randInt(1, 9), exp = randInt(2, 4);
        const dec = `0,${'0'.repeat(exp - 1)}${d1}${d2}`;
        return {
          category: 'Notation scientifique',
          question: `Écris en notation scientifique : <strong>${dec}</strong>`,
          answer: `${d1},${d2} × ${pow10(-exp)}`,
          detail: `Petit nombre (&lt; 1) → exposant négatif : ${d1},${d2} × ${pow10(-exp)}`
        };
      }
      ,
      function flashPrefix() {
        const it = pick([
          { name: 'kilo (k)', exp: 3 }, { name: 'Méga (M)', exp: 6 },
          { name: 'Giga (G)', exp: 9 }, { name: 'Téra (T)', exp: 12 },
          { name: 'milli (m)', exp: -3 }, { name: 'micro (µ)', exp: -6 }, { name: 'nano (n)', exp: -9 }
        ]);
        return {
          category: 'Préfixes scientifiques',
          question: `À quelle puissance de 10 correspond le préfixe <strong>${it.name}</strong> ?`,
          answer: pow10(it.exp),
          detail: `1 ${it.name.split(' ')[0]} = ${pow10(it.exp)} unité(s).`
        };
      },
      function flashPowPow() {
        const m = pick([-3, -2, 2, 3, 4, 5]), n = pick([2, 3, 4]);
        return {
          category: 'Puissance de puissance',
          question: `Écris sous la forme d'une seule puissance de 10 : <strong>(${pow10(m)})<sup>${n}</sup></strong>`,
          answer: pow10(m * n),
          detail: `On multiplie les exposants : (${m < 0 ? `−${Math.abs(m)}` : m}) × ${n} = ${m * n < 0 ? `−${Math.abs(m * n)}` : m * n}.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch07_thales.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 7 : LE THÉORÈME DE THALÈS (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  // Générateur SVG de configuration de Thalès (triangles emboîtés)
  function svgThales({
    lblA = 'A', lblB = 'B', lblC = 'C', lblM = 'M', lblN = 'N',
    sAM = '', sAB = '', sAN = '', sAC = '', sMN = '', sBC = '',
    caption = ''
  }) {
    // A=(115, 22), B=(32, 136), C=(208, 136), M on [AB] at t=0.52, N on [AC] at t=0.52
    const t = 0.52;
    const A = [115, 22], B = [32, 136], C = [208, 136];
    const M = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    const N = [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t];
    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 162" width="232" height="156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Configuration de Thalès'}">
          <polygon points="${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]}" fill="#eef2ff" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <line x1="${M[0].toFixed(1)}" y1="${M[1].toFixed(1)}" x2="${N[0].toFixed(1)}" y2="${N[1].toFixed(1)}" stroke="#dc2626" stroke-width="2.3"/>
          <line x1="${B[0]}" y1="${B[1]}" x2="${C[0]}" y2="${C[1]}" stroke="#dc2626" stroke-width="2.3"/>
          <!-- Petits chevrons de parallélisme -->
          <polyline points="116,${(M[1]-4).toFixed(1)} 122,${M[1].toFixed(1)} 116,${(M[1]+4).toFixed(1)}" fill="none" stroke="#dc2626" stroke-width="1.8"/>
          <polyline points="116,132 122,136 116,140" fill="none" stroke="#dc2626" stroke-width="1.8"/>
          <!-- Sommets -->
          <text x="${A[0]}" y="${A[1] - 9}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblA}</text>
          <text x="${B[0] - 11}" y="${B[1] + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblB}</text>
          <text x="${C[0] + 11}" y="${C[1] + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblC}</text>
          <text x="${(M[0] - 12).toFixed(1)}" y="${(M[1] + 2).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#dc2626">${lblM}</text>
          <text x="${(N[0] + 12).toFixed(1)}" y="${(N[1] + 2).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#dc2626">${lblN}</text>
          <!-- Longueurs -->
          ${sAM ? `<text x="72" y="47" text-anchor="end" font-size="11.5" font-weight="700" fill="#4338ca">${sAM}</text>` : ''}
          ${sAB ? `<text x="42" y="106" text-anchor="end" font-size="11.5" font-weight="700" fill="#15803d">${sAB}</text>` : ''}
          ${sAN ? `<text x="160" y="47" text-anchor="start" font-size="11.5" font-weight="700" fill="#4338ca">${sAN}</text>` : ''}
          ${sAC ? `<text x="192" y="106" text-anchor="start" font-size="11.5" font-weight="700" fill="#15803d">${sAC}</text>` : ''}
          ${sMN ? `<text x="115" y="${(M[1] - 7).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">${sMN}</text>` : ''}
          ${sBC ? `<text x="115" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">${sBC}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur de rédaction type Thalès en 3 étapes
  function thalesSteps({
    tri = 'ABC', lblA = 'A', lblB = 'B', lblC = 'C', lblM = 'M', lblN = 'N',
    r1Num, r1Den, r2Num, r2Den, r3Num, r3Den,
    usedEqHtml, calcExprHtml, resVal, unit = 'cm', approx = false, targetName, conclusion
  }) {
    const sign = approx ? '≈' : '=';
    return [
      {
        title: 'Étape 1 — Conditions & Égalité de Thalès',
        calc: `<div class="pyth-redac">
          <div>Dans le triangle <strong>${tri}</strong>, ${lblM} ∈ [${lblA}${lblB}], ${lblN} ∈ [${lblA}${lblC}] et <strong>(${lblM}${lblN}) // (${lblB}${lblC})</strong>.</div>
          <div>D'après le théorème de Thalès :</div>
          <div class="pyth-eq">${frac(r1Num, r1Den)} = ${frac(r2Num, r2Den)} = ${frac(r3Num, r3Den)}</div>
        </div>`
      },
      {
        title: 'Étape 2 — Remplacement par les valeurs',
        calc: `<div class="pyth-redac"><div class="pyth-eq">${usedEqHtml}</div></div>`
      },
      {
        title: 'Étape 3 — Produit en croix & Conclusion',
        calc: calcLine(targetName, calcExprHtml, `${resVal} ${unit}`, sign),
        response: conclusion || `La longueur <strong>${targetName}</strong> mesure ${approx ? 'environ ' : ''}<strong>${resVal} ${unit}</strong>.`
      }
    ];
  }

  window.registerChapter({
    id: 'thales',
    tag: 'Chapitre 7',
    title: 'Le théorème de Thalès',
    fullTitle: 'Chapitre 7 : Le théorème de Thalès',
    description: '4 feuilles • 24 exercices avec schémas SVG : Égalité des rapports, Calcul de longueurs, Agrandissement-Réduction & Problèmes.',
    pronoteChapter: 'Géométrie — Le théorème de Thalès (triangles emboîtés)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Théorème de Thalès : dans un triangle ABC, si M ∈ [AB], N ∈ [AC] et (MN) // (BC), alors AM/AB = AN/AC = MN/BC."];
      if (notionsArr.some(n => n.toLowerCase().includes('calculer') || n.toLowerCase().includes('longueur'))) {
        lines.push("• Calculer une longueur : on écrit les 3 rapports égaux, on remplace par les valeurs connues, puis on utilise le produit en croix.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('agrandissement') || n.toLowerCase().includes('réduction'))) {
        lines.push("• Agrandissement / Réduction : les longueurs du petit triangle et du grand triangle sont proportionnelles (rapport k).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('parallèles') || n.toLowerCase().includes('contraposée'))) {
        lines.push("• Tester le parallélisme : on compare séparément les rapports AM/AB et AN/AC.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>📐 1. Configuration de Thalès (Triangles emboîtés)</h3>
          <p style="margin:0;">On vérifie toujours <strong>les conditions</strong> avant d'écrire l'égalité :</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Points <strong>A, M, B</strong> et <strong>A, N, C</strong> alignés ;</li>
            <li>Droites <strong>(MN) et (BC) parallèles</strong>.</li>
          </ul>
          <div class="svg-row" style="margin:4px 0;">
            ${svgThales({ lblA:'A', lblB:'B', lblC:'C', lblM:'M', lblN:'N', caption:'(MN) // (BC)' })}
          </div>
          <div class="method-example"><strong>💡 Exemple de rédaction :</strong> Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). D'après le théorème de Thalès…</div>
        </div>

        <div class="method-card">
          <h3>⚖️ 2. Écrire l'égalité des 3 rapports</h3>
          <p style="margin:0;">On part toujours du <strong>sommet commun (A)</strong> : <em>petit triangle sur grand triangle</em> !</p>
          <div class="method-formula">${frac('AM', 'AB')} = ${frac('AN', 'AC')} = ${frac('MN', 'BC')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si AM = 3 cm et MB = 6 cm, le grand côté vaut AB = 3 + 6 = <strong>9 cm</strong>, donc le rapport est ${frac('3', '9')}.</div>
          <div class="method-warn">⚠️ <strong>Piège :</strong> on écrit <strong>AM / AB</strong> (jamais AM / MB) !</div>
        </div>

        <div class="method-card">
          <h3>✖️ 3. Calculer une longueur (Produit en croix)</h3>
          <ol style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Écrire les 3 rapports avec les lettres puis remplacer par les valeurs connues.</li>
            <li>Garder les <strong>2 rapports utiles</strong> et faire le <strong>produit en croix</strong>.</li>
          </ol>
          <div class="method-example"><strong>💡 Exemple :</strong> ${frac('3', '9')} = ${frac('MN', '12')} ⇒ MN = ${frac('3 × 12', '9')} = ${frac('36', '9')} = <strong>4 cm</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🔍 4. Réduction &amp; Non-parallélisme</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>AMN est une <strong>réduction</strong> de ABC de rapport <em>k = ${frac('AM', 'AB')}</em>.</li>
            <li>Si ${frac('AM', 'AB')} ≠ ${frac('AN', 'AC')}, alors les droites <strong>ne sont pas parallèles</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> ${frac('AM', 'AB')} = ${frac('2', '5')} = 0,4 et ${frac('AN', 'AC')} = ${frac('3', '7')} ≈ 0,43 → rapports différents ⇒ <strong>(MN) et (BC) ne sont pas parallèles</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashWriteThales() {
        const sets = [
          { tri: 'ABC', a: 'A', b: 'B', c: 'C', m: 'M', n: 'N' },
          { tri: 'DEF', a: 'D', b: 'E', c: 'F', m: 'I', n: 'J' },
          { tri: 'RST', a: 'R', b: 'S', c: 'T', m: 'U', n: 'V' },
          { tri: 'IJK', a: 'I', b: 'J', c: 'K', m: 'P', n: 'Q' }
        ];
        const s = pick(sets);
        return {
          category: 'Égalité de Thalès',
          question: `Dans le triangle <strong>${s.tri}</strong>, ${s.m} ∈ [${s.a}${s.b}], ${s.n} ∈ [${s.a}${s.c}] et (${s.m}${s.n}) // (${s.b}${s.c}).<br>Écris l'égalité de Thalès.`,
          answer: `${frac(s.a + s.m, s.a + s.b)} = ${frac(s.a + s.n, s.a + s.c)} = ${frac(s.m + s.n, s.b + s.c)}`,
          detail: `Sommet commun : ${s.a} (petit triangle ${s.a}${s.m}${s.n} sur grand triangle ${s.tri}).`
        };
      },
      function flashCrossSimple() {
        const a = pick([2, 3, 4, 5]), k = pick([2, 3, 4]);
        const b = a * k;
        const c = pick([3, 4, 5, 6, 7]);
        const d = c * k;
        return {
          category: 'Produit en croix (Thalès)',
          question: `Calcule ${xVar()} : &nbsp; ${frac(String(a), String(b))} = ${frac(String(c), xVar())}`,
          answer: `${xVar()} = ${d}`,
          detail: `${xVar()} = ${frac(`${b} × ${c}`, String(a))} = ${d}`
        };
      },
      function flashRatio() {
        const k = pick([2, 3, 4, 5]);
        const am = randInt(2, 5), ab = am * k;
        return {
          category: 'Rapport de réduction',
          question: `Dans un triangle ABC (avec (MN) // (BC)), on a <strong>AM = ${am} cm</strong> et <strong>AB = ${ab} cm</strong>.<br>Quel est le rapport de réduction ${frac('AM', 'AB')} ?`,
          answer: frac('1', String(k)),
          detail: `${frac(String(am), String(ab))} = ${frac('1', String(k))} (les longueurs sont divisées par ${k}).`
        };
      },
      function flashMentalMN() {
        const k = pick([2, 3, 4]);
        const mn = randInt(2, 6), bc = mn * k;
        return {
          category: 'Calcul mental (Thalès)',
          question: `Le petit triangle AMN est une réduction de ABC de rapport <strong>${frac('1', String(k))}</strong>.<br>Si <strong>BC = ${bc} cm</strong>, combien mesure <strong>MN</strong> ?`,
          answer: `${mn} cm`,
          detail: `MN = ${bc} ÷ ${k} = ${mn} cm`
        };
      },
      function flashSegmentSum() {
        const am = randInt(2, 6), mb = randInt(3, 8);
        return {
          category: 'Piège AM + MB = AB',
          question: `M appartient au segment [AB] avec <strong>AM = ${am} cm</strong> et <strong>MB = ${mb} cm</strong>.<br>Combien mesure le grand côté <strong>AB</strong> ?`,
          answer: `${am + mb} cm`,
          detail: `AB = AM + MB = ${am} + ${mb} = ${am + mb} cm.`
        };
      }
      ,
      function flashThalesScale() {
        const k = pick([0.5, 1.5, 2, 2.5, 3, 4]);
        const len = pick([4, 6, 8, 10]);
        const isRed = k < 1;
        return {
          category: 'Agrandissement / Réduction',
          question: `On applique un rapport <strong>k = ${fmtFr(k)}</strong> à un segment de <strong>${len} cm</strong>.<br>Est-ce un agrandissement ou une réduction, et quelle est la nouvelle longueur ?`,
          answer: `${isRed ? 'Réduction' : 'Agrandissement'} • ${fmtFr(len * k)} cm`,
          detail: `k ${isRed ? '<' : '>'} 1 → ${isRed ? 'réduction' : 'agrandissement'} ; ${len} × ${fmtFr(k)} = ${fmtFr(len * k)} cm.`
        };
      },
      function flashThalesParallel() {
        const ok = Math.random() < 0.5;
        const [a, b, c, d] = ok
          ? pick([[2, 6, 3, 9], [3, 6, 4, 8], [2, 5, 4, 10], [3, 12, 2, 8]])
          : pick([[2, 5, 3, 8], [3, 7, 4, 9], [2, 6, 4, 10], [3, 8, 2, 5]]);
        return {
          category: 'Test de parallélisme',
          question: `Dans ABC (M ∈ [AB], N ∈ [AC]), on trouve ${frac('AM', 'AB')} = ${frac(String(a), String(b))} et ${frac('AN', 'AC')} = ${frac(String(c), String(d))}.<br>Les droites (MN) et (BC) sont-elles parallèles ?`,
          answer: ok ? 'OUI (rapports égaux)' : 'NON (rapports différents)',
          detail: `${a} × ${d} = ${a * d} ${ok ? '=' : '≠'} ${b} × ${c} = ${b * c}.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch08_statistiques.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 8 : STATISTIQUES (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  // Générateur SVG de diagramme en bâtons propre et lisible
  function svgBarChart({ labels, values, yMax, title = '', yUnit = '' }) {
    const W = 310, H = 175, padL = 34, padR = 14, padT = 20, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxV = yMax || Math.max(...values, 1);
    const n = labels.length;
    const stepX = plotW / n;
    const barW = Math.min(28, stepX * 0.54);

    let gridLines = '';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = Math.round((maxV * i) / ticks);
      const y = padT + plotH - (plotH * i) / ticks;
      gridLines += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
      gridLines += `<text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="#64748b">${val}</text>`;
    }

    let bars = '';
    values.forEach((v, i) => {
      const h = (v / maxV) * plotH;
      const cx = padL + stepX * i + stepX / 2;
      const x = cx - barW / 2;
      const y = padT + plotH - h;
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="#4f46e5"/>`;
      bars += `<text x="${cx.toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#1e293b">${v}</text>`;
      bars += `<text x="${cx.toFixed(1)}" y="${H - 14}" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${labels[i]}</text>`;
    });

    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title || 'Diagramme en bâtons'}">
          ${gridLines}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#1e293b" stroke-width="1.8"/>
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#1e293b" stroke-width="1.8"/>
          ${bars}
          ${yUnit ? `<text x="${padL + 2}" y="12" font-size="9.5" font-weight="800" fill="#475569">${yUnit}</text>` : ''}
        </svg>
        ${title ? `<div class="svg-caption">${title}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'statistiques',
    tag: 'Chapitre 8',
    title: 'Statistiques',
    fullTitle: 'Chapitre 8 : Statistiques',
    description: '4 feuilles • 24 exercices : Effectifs, Fréquences, Diagrammes, Moyenne pondérée, Médiane, Étendue & Comparaison de séries.',
    pronoteChapter: 'Organisation et gestion de données — Statistiques',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Fréquence : f = effectif de la valeur ÷ effectif total (comprise entre 0 et 1, ou entre 0 % et 100 %)."];
      if (notionsArr.some(n => n.toLowerCase().includes('moyenne'))) {
        lines.push("• Moyenne pondérée : somme des (valeur × effectif) divisée par l'effectif total.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('médiane'))) {
        lines.push("• Médiane : après avoir rangé la série dans l'ordre croissant, c'est la valeur qui partage la série en deux groupes de même effectif.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('étendue'))) {
        lines.push("• Étendue : Étendue = valeur maximale − valeur minimale (mesure la dispersion).");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>📊 1. Effectifs &amp; Fréquences</h3>
          <p style="margin:0;">L'<strong>effectif total</strong> <em>N</em> est la somme de tous les effectifs.</p>
          <div class="method-formula">
            <div>Fréquence = ${frac('effectif de la valeur', 'effectif total')}</div>
            <div style="margin-top:6px;">Fréquence en % = Fréquence × 100</div>
          </div>
          <div class="method-example"><strong>💡 Exemple :</strong> Sur 25 élèves, 6 jouent au foot :<br>Fréquence = ${frac('6', '25')} = <strong>0,24</strong>, soit 0,24 × 100 = <strong>24 %</strong>.</div>
          <p style="margin:0; font-size:0.86rem; color:var(--text-secondary);">La somme de toutes les fréquences vaut toujours <strong>1</strong> (soit <strong>100 %</strong>).</p>
        </div>

        <div class="method-card">
          <h3>➗ 2. Moyenne simple &amp; Moyenne pondérée</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Moyenne simple :</strong> somme des valeurs ÷ nombre de valeurs.</li>
            <li><strong>Moyenne pondérée :</strong> somme des <em>(valeur × effectif)</em> ÷ <strong>effectif total</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• <strong>Simple (10 ; 14 ; 12) :</strong> ${frac('10 + 14 + 12', '3')} = <strong>12</strong>.<br>• <strong>Pondérée (trois 10 et deux 15) :</strong> ${frac('3 × 10 + 2 × 15', '3 + 2')} = ${frac('60', '5')} = <strong>12</strong>.</div>
          <div class="method-warn">⚠️ On divise toujours par l'<strong>effectif total</strong>, jamais par le nombre de colonnes !</div>
        </div>

        <div class="method-card">
          <h3>🎯 3. Médiane (Toujours trier d'abord !)</h3>
          <ol style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Ranger</strong> toutes les valeurs dans l'<strong>ordre croissant</strong>.</li>
            <li><strong>Effectif impair :</strong> la valeur exactement au milieu.</li>
            <li><strong>Effectif pair :</strong> la moyenne des deux valeurs centrales.</li>
          </ol>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• <strong>Impair (5 val.) :</strong> 8 ; 11 ; <strong>13</strong> ; 15 ; 18 → Médiane = <strong>13</strong>.<br>• <strong>Pair (4 val.) :</strong> 7 ; <strong>10 ; 14</strong> ; 19 → Médiane = ${frac('10 + 14', '2')} = <strong>12</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📏 4. Étendue &amp; Interprétation</h3>
          <div class="method-formula">Étendue = Valeur maximale − Valeur minimale</div>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Moyenne &amp; Médiane</strong> mesurent le <em>niveau global</em>.</li>
            <li><strong>Étendue</strong> mesure la <em>dispersion</em> (petite étendue = série <strong>régulière / homogène</strong>).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Températures à Saint-Pierre (16 ; 21 ; 25 ; 23 ; 20 °C) :<br>Étendue = 25 − 16 = <strong>9 °C</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashFreq() {
        const tot = pick([10, 20, 25, 50]);
        const eff = randInt(2, tot - 2);
        const pct = (eff * 100) / tot;
        return {
          category: 'Fréquence en %',
          question: `Dans une classe de <strong>${tot} élèves</strong>, <strong>${eff}</strong> pratiquent un sport en club.<br>Quelle est la fréquence en <strong>%</strong> ?`,
          answer: `${fmtFr(pct)} %`,
          detail: `${frac(String(eff), String(tot))} × 100 = ${fmtFr(pct)} %`
        };
      },
      function flashRange() {
        const minV = randInt(4, 11);
        const ext = randInt(6, 13);
        const maxV = minV + ext;
        const vals = shuffle([minV, maxV, randInt(minV + 1, maxV - 1), randInt(minV + 1, maxV - 1), randInt(minV + 1, maxV - 1)]);
        return {
          category: 'Étendue',
          question: `Quelle est l'<strong>étendue</strong> de la série :<br><strong>${vals.join(' ; ')}</strong> ?`,
          answer: String(ext),
          detail: `Max − Min = ${maxV} − ${minV} = ${ext}`
        };
      },
      function flashMean() {
        const m = randInt(9, 15);
        const d1 = randInt(1, 3), d2 = randInt(1, 3);
        const vals = shuffle([m - d1, m + d1, m - d2, m + d2]);
        return {
          category: 'Moyenne mentale',
          question: `Calcule la <strong>moyenne</strong> de :<br><strong>${vals.join(' ; ')}</strong>`,
          answer: String(m),
          detail: `${frac(vals.join(' + '), '4')} = ${frac(String(4 * m), '4')} = ${m}`
        };
      },
      function flashMedianOdd() {
        const base = [randInt(5, 8), randInt(9, 11), randInt(12, 14), randInt(15, 17), randInt(18, 20)];
        const shown = shuffle(base);
        return {
          category: 'Médiane (impair)',
          question: `Quelle est la <strong>médiane</strong> de la série :<br><strong>${shown.join(' ; ')}</strong> ?`,
          answer: String(base[2]),
          detail: `Ordre croissant : ${base.join(' ; ')} → la 3ᵉ valeur est ${base[2]}.`
        };
      },
      function flashMedianEven() {
        const a = randInt(6, 9), b = randInt(10, 12), c = b + pick([2, 4]), d = randInt(c + 1, 20);
        const shown = shuffle([a, b, c, d]);
        const med = (b + c) / 2;
        return {
          category: 'Médiane (pair)',
          question: `Quelle est la <strong>médiane</strong> de la série :<br><strong>${shown.join(' ; ')}</strong> ?`,
          answer: fmtFr(med),
          detail: `Ordre croissant : ${a} ; ${b} ; ${c} ; ${d} → (${b} + ${c}) ÷ 2 = ${fmtFr(med)}.`
        };
      }
      ,
      function flashWeightedMean() {
        const cfg = pick([
          { v1: 10, e1: 3, v2: 15, e2: 2, mean: 12 },
          { v1: 8,  e1: 2, v2: 14, e2: 2, mean: 11 },
          { v1: 12, e1: 4, v2: 17, e2: 1, mean: 13 },
          { v1: 10, e1: 2, v2: 16, e2: 4, mean: 14 }
        ]);
        const totE = cfg.e1 + cfg.e2;
        const totV = cfg.v1 * cfg.e1 + cfg.v2 * cfg.e2;
        return {
          category: 'Moyenne pondérée',
          question: `Un élève a <strong>${cfg.e1} fois la note ${cfg.v1}</strong> et <strong>${cfg.e2} fois la note ${cfg.v2}</strong>.<br>Quelle est sa moyenne ?`,
          answer: String(cfg.mean),
          detail: `${frac(`${cfg.e1}×${cfg.v1} + ${cfg.e2}×${cfg.v2}`, `${cfg.e1} + ${cfg.e2}`)} = ${frac(String(totV), String(totE))} = ${cfg.mean}.`
        };
      },
      function flashSpreadsheet() {
        const it = pick([
          { q: `Quelle formule de tableur calcule la <strong>moyenne</strong> des cellules <strong>B2 à G2</strong> ?`, a: '=MOYENNE(B2:G2)', d: 'Toute formule commence par « = ».' },
          { q: `Quelle formule de tableur calcule la <strong>médiane</strong> des cellules <strong>B2 à G2</strong> ?`, a: '=MEDIANE(B2:G2)', d: 'Sans accent dans le tableur : =MEDIANE(B2:G2).' },
          { q: `Quelle formule de tableur calcule l'<strong>étendue</strong> des cellules <strong>B2 à G2</strong> ?`, a: '=MAX(B2:G2)-MIN(B2:G2)', d: 'Étendue = Valeur maximale − Valeur minimale.' },
          { q: `Quelle formule de tableur compte le <strong>nombre de valeurs</strong> (effectif) en <strong>B2 à G2</strong> ?`, a: '=NB(B2:G2)', d: 'La fonction NB compte les cellules numériques (BO 2026).' }
        ]);
        return { category: 'Tableur (BO 2026)', question: it.q, answer: it.a, detail: it.d };
      }
    ],
    sheets: []
  });
})();


/* --- ch09_probabilites.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 9 : PROBABILITÉS (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  const gcd = (a, b) => {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  };
  const simpFrac = (n, d) => {
    const g = gcd(n, d);
    if (d / g === 1) return String(n / g);
    return frac(String(n / g), String(d / g));
  };

  // Générateur SVG d'un arbre de dénombrement à 2 épreuves (BO 2026)
  function svgProbTree({ lvl1, lvl2, caption = '' }) {
    const n1 = lvl1.length, n2 = lvl2.length, totalLeaves = n1 * n2;
    const rowH = 26, padY = 18;
    const H = Math.max(110, totalLeaves * rowH + padY * 2);
    const W = 310, x0 = 24, x1 = 112, x2 = 204;
    let lines = '', labels = '';
    const rootY = H / 2;
    lvl1.forEach((b1, i) => {
      const startIdx = i * n2;
      const y1 = padY + (startIdx + (n2 - 1) / 2) * rowH + rowH / 2;
      lines += `<line x1="${x0}" y1="${rootY.toFixed(1)}" x2="${x1 - 24}" y2="${y1.toFixed(1)}" stroke="#4f46e5" stroke-width="2"/>`;
      labels += `<rect x="${x1 - 24}" y="${(y1 - 10).toFixed(1)}" width="48" height="20" rx="6" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.3"/>`;
      labels += `<text x="${x1}" y="${(y1 + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#312e81">${b1}</text>`;
      lvl2.forEach((b2, j) => {
        const y2 = padY + (startIdx + j) * rowH + rowH / 2;
        lines += `<line x1="${x1 + 24}" y1="${y1.toFixed(1)}" x2="${x2 - 22}" y2="${y2.toFixed(1)}" stroke="#0284c7" stroke-width="1.7"/>`;
        labels += `<rect x="${x2 - 22}" y="${(y2 - 9).toFixed(1)}" width="44" height="18" rx="5" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.2"/>`;
        labels += `<text x="${x2}" y="${(y2 + 3.5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#075985">${b2}</text>`;
        labels += `<text x="${x2 + 30}" y="${(y2 + 3.5).toFixed(1)}" font-size="10" font-weight="700" fill="#334155">(${b1} ; ${b2})</text>`;
      });
    });
    return `
      <div class="svg-box" style="margin-top:8px;">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Arbre des issues'}">
          ${lines}
          <circle cx="${x0}" cy="${rootY.toFixed(1)}" r="4.5" fill="#1e293b"/>
          ${labels}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur SVG d'un diagramme de Venn (Intersection A ∩ B & Réunion A ∪ B — BO 2026)
  function svgVenn({ labelA = 'A', onlyA = '', inter = '', labelB = 'B', onlyB = '', outside = '', caption = '' }) {
    return `
      <div class="svg-box" style="margin-top:8px;">
        <svg viewBox="0 0 320 148" width="312" height="144" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Diagramme de Venn'}">
          <rect x="6" y="6" width="308" height="136" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
          <text x="16" y="22" font-size="10.5" font-weight="900" fill="#475569">Ω</text>
          <circle cx="122" cy="76" r="48" fill="rgba(59,130,246,0.18)" stroke="#2563eb" stroke-width="2"/>
          <circle cx="198" cy="76" r="48" fill="rgba(16,185,129,0.18)" stroke="#059669" stroke-width="2"/>
          <text x="86" y="24" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1d4ed8">${labelA}</text>
          <text x="234" y="24" text-anchor="middle" font-size="11.5" font-weight="900" fill="#047857">${labelB}</text>
          <text x="160" y="24" text-anchor="middle" font-size="10" font-weight="900" fill="#4338ca">${labelA} ∩ ${labelB}</text>
          <text x="100" y="80" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">${onlyA}</text>
          <text x="160" y="80" text-anchor="middle" font-size="12.5" font-weight="900" fill="#312e81">${inter}</text>
          <text x="220" y="80" text-anchor="middle" font-size="12" font-weight="800" fill="#065f46">${onlyB}</text>
          ${outside ? `<text x="304" y="132" text-anchor="end" font-size="10.5" font-weight="800" fill="#64748b">Hors ${labelA} ∪ ${labelB} : ${outside}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur SVG d'une urne contenant des boules colorées
  function svgUrn({ balls, caption = '' }) {
    // balls = [{ color: '#ef4444', label: 'R', count: 3 }, ...]
    const flat = [];
    balls.forEach(b => {
      for (let i = 0; i < b.count; i++) flat.push({ color: b.color, label: b.label });
    });
    const cols = 5;
    let circles = '';
    flat.forEach((b, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = 42 + col * 34;
      const cy = 112 - row * 30;
      circles += `<circle cx="${cx}" cy="${cy}" r="13" fill="${b.color}" stroke="#0f172a" stroke-width="1.5"/>`;
      circles += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">${b.label}</text>`;
    });
    return `
      <div class="svg-box">
        <svg viewBox="0 0 220 138" width="215" height="134" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Urne de boules'}">
          <path d="M22,22 L22,126 Q22,132 30,132 L190,132 Q198,132 198,126 L198,22" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="14" y1="22" x2="206" y2="22" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
          ${circles}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur SVG d'une roue de loterie équilibrée à n secteurs
  function svgWheel({ sectors, caption = '' }) {
    // sectors = [{ label: '1', color: '#dbeafe' }, ...]
    const n = sectors.length, cx = 80, cy = 80, r = 64;
    let paths = '';
    sectors.forEach((s, i) => {
      const a1 = (2 * Math.PI * i) / n - Math.PI / 2;
      const a2 = (2 * Math.PI * (i + 1)) / n - Math.PI / 2;
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      const mid = (a1 + a2) / 2;
      const tx = cx + (r * 0.64) * Math.cos(mid), ty = cy + (r * 0.64) * Math.sin(mid);
      const largeArc = (a2 - a1) > Math.PI ? 1 : 0;
      paths += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${largeArc},1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${s.color}" stroke="#1e293b" stroke-width="1.6"/>`;
      paths += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${s.label}</text>`;
    });
    return `
      <div class="svg-box">
        <svg viewBox="0 0 160 160" width="154" height="154" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Roue de loterie'}">
          ${paths}
          <polygon points="80,22 74,7 86,7" fill="#dc2626" stroke="#0f172a" stroke-width="1.2"/>
          <circle cx="80" cy="80" r="6" fill="#0f172a"/>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'probabilites',
    tag: 'Chapitre 9',
    title: 'Probabilités',
    fullTitle: 'Chapitre 9 : Probabilités',
    description: '5 feuilles • 30 exercices avec schémas SVG : Équiprobabilité, Contraire, Simulations, 2 épreuves & Notations ensemblistes (BO 2026).',
    pronoteChapter: 'Organisation et gestion de données — Probabilités',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Probabilité (équiprobabilité) : P(A) = nombre d'issues favorables ÷ nombre total d'issues. Toujours comprise entre 0 et 1."];
      if (notionsArr.some(n => n.toLowerCase().includes('contraire'))) {
        lines.push("• Événement contraire : P(non A) = 1 − P(A). La somme des probabilités de toutes les issues vaut toujours 1.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('fréquence') || n.toLowerCase().includes('simulation'))) {
        lines.push("• Stabilisation des fréquences : lorsqu'on répète une expérience un très grand nombre de fois, la fréquence observée se rapproche de la probabilité théorique.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('arbre') || n.toLowerCase().includes('double entrée') || n.toLowerCase().includes('épreuves'))) {
        lines.push("• Expérience à 2 épreuves : on utilise un arbre ou un tableau à double entrée pour lister toutes les issues possibles.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('ensembl') || n.toLowerCase().includes('intersection') || n.toLowerCase().includes('réunion'))) {
        lines.push("• Notations ensemblistes : univers Ω = {issues}, intersection A ∩ B (« A et B »), réunion A ∪ B (« A ou B »), ensemble vide ∅ (événement impossible).");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>🎲 1. Vocabulaire &amp; Échelle de 0 à 1</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Issue :</strong> résultat possible • <strong>Univers Ω :</strong> ensemble de toutes les issues.</li>
            <li><strong>P(A) = 0</strong> (impossible, ∅) • <strong>P(A) = 1</strong> (certain).</li>
          </ul>
          <div class="method-formula">0 ≤ P(A) ≤ 1 &nbsp;<em>(fraction, décimal ou %)</em></div>
          <div class="method-example"><strong>💡 Exemple (dé à 6 faces) :</strong> Univers = {1 ; 2 ; 3 ; 4 ; 5 ; 6}. Obtenir « 7 » est <strong>impossible</strong> (P = 0) ; obtenir un nombre ≤ 6 est <strong>certain</strong> (P = 1).</div>
        </div>

        <div class="method-card">
          <h3>⚖️ 2. Situation d'équiprobabilité</h3>
          <p style="margin:0;">Lorsque toutes les issues ont la <strong>même chance</strong> de se produire :</p>
          <div class="method-formula">P(A) = ${frac("nombre d'issues favorables à A", "nombre total d'issues")}</div>
          <div class="method-example"><strong>💡 Exemple (dé équilibré) :</strong> Issues paires = {2 ; 4 ; 6} (3 issues sur 6) → P(pair) = ${frac('3', '6')} = <strong>${frac('1', '2')} = 0,5 = 50 %</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🔄 3. Événement contraire &amp; Somme = 1</h3>
          <p style="margin:0;">La somme des probabilités de toutes les issues vaut toujours <strong>1</strong>.</p>
          <div class="method-formula">P(non A) = 1 − P(A)</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si P(gagner) = ${frac('3', '10')} = 0,3, alors P(perdre) = 1 − ${frac('3', '10')} = <strong>${frac('7', '10')} = 0,7</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🌳 4. Fréquences &amp; Expériences à 2 épreuves</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Grands nombres :</strong> plus on répète l'expérience, plus la fréquence se rapproche de la probabilité.</li>
            <li><strong>2 épreuves :</strong> utiliser un <strong>tableau à double entrée</strong> ou un <strong>arbre</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Pièce (2 issues) + Dé (6 issues) = 2 × 6 = <strong>12 issues</strong> équiprobables → P(Pile et 6) = <strong>${frac('1', '12')}</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashUrn() {
        const r = randInt(2, 5), b = randInt(2, 6), tot = r + b;
        return {
          category: 'Tirage dans une urne',
          question: `Une urne contient <strong>${r} boules rouges</strong> et <strong>${b} boules bleues</strong>.<br>Quelle est la probabilité de tirer une boule rouge ?`,
          answer: simpFrac(r, tot),
          detail: `${frac(String(r), String(tot))}${gcd(r, tot) > 1 ? ` = ${simpFrac(r, tot)}` : ''}`
        };
      },
      function flashContrary() {
        const d = pick([5, 8, 10, 12, 20]);
        const n = randInt(1, d - 1);
        return {
          category: 'Événement contraire',
          question: `On sait que <strong>P(A) = ${frac(String(n), String(d))}</strong>.<br>Combien vaut <strong>P(non A)</strong> ?`,
          answer: simpFrac(d - n, d),
          detail: `1 − ${frac(String(n), String(d))} = ${frac(String(d - n), String(d))}`
        };
      },
      function flashContraryDec() {
        const p = pick([0.15, 0.2, 0.25, 0.35, 0.4, 0.65, 0.72, 0.85]);
        const q = Math.round((1 - p) * 100) / 100;
        return {
          category: 'Événement contraire (décimal)',
          question: `La probabilité de pluie demain est de <strong>${fmtFr(p)}</strong>.<br>Quelle est la probabilité qu'il ne pleuve pas ?`,
          answer: fmtFr(q),
          detail: `1 − ${fmtFr(p)} = ${fmtFr(q)} (${Math.round(q * 100)} %)`
        };
      },
      function flashDice() {
        const qs = [
          { q: 'obtenir un <strong>nombre pair</strong>', fav: 3, detail: 'Issues : 2 ; 4 ; 6 → 3/6 = 1/2' },
          { q: 'obtenir un <strong>multiple de 3</strong>', fav: 2, detail: 'Issues : 3 ; 6 → 2/6 = 1/3' },
          { q: 'obtenir un nombre <strong>strictement supérieur à 4</strong>', fav: 2, detail: 'Issues : 5 ; 6 → 2/6 = 1/3' },
          { q: 'obtenir <strong>7</strong>', fav: 0, detail: 'Événement impossible → 0' },
          { q: 'obtenir un nombre <strong>inférieur ou égal à 4</strong>', fav: 4, detail: 'Issues : 1 ; 2 ; 3 ; 4 → 4/6 = 2/3' }
        ];
        const it = pick(qs);
        return {
          category: 'Dé équilibré à 6 faces',
          question: `On lance un dé équilibré à 6 faces.<br>Quelle est la probabilité d'${it.q} ?`,
          answer: it.fav === 0 ? '0' : simpFrac(it.fav, 6),
          detail: it.detail
        };
      },
      function flashCards() {
        const qs = [
          { q: 'un <strong>as</strong>', fav: 4, d: 32 },
          { q: 'un <strong>cœur</strong>', fav: 8, d: 32 },
          { q: 'une <strong>carte rouge</strong>', fav: 16, d: 32 },
          { q: 'le <strong>roi de pique</strong>', fav: 1, d: 32 }
        ];
        const it = pick(qs);
        return {
          category: 'Jeu de 32 cartes',
          question: `On tire une carte au hasard dans un jeu de <strong>32 cartes</strong>.<br>Quelle est la probabilité de tirer ${it.q} ?`,
          answer: simpFrac(it.fav, it.d),
          detail: `${frac(String(it.fav), '32')} = ${simpFrac(it.fav, it.d)}`
        };
      },
      function flashInter() {
        return {
          category: 'Notation ensembliste (∩)',
          question: `On lance un dé à 6 faces. Soit <strong>A = {2 ; 4 ; 6}</strong> et <strong>B = {3 ; 6}</strong>.<br>Quel ensemble correspond à l'intersection <strong>A ∩ B</strong> ?`,
          answer: `{6}`,
          detail: `A ∩ B contient les issues appartenant à la fois à A ET à B : uniquement 6 (P = ${frac('1', '6')}).`
        };
      },
      function flashUnion() {
        return {
          category: 'Notation ensembliste (∪)',
          question: `On lance un dé à 6 faces. Soit <strong>A = {1 ; 2}</strong> et <strong>B = {2 ; 4 ; 6}</strong>.<br>Quel ensemble correspond à la réunion <strong>A ∪ B</strong> ?`,
          answer: `{1 ; 2 ; 4 ; 6}`,
          detail: `A ∪ B rassemble les issues appartenant à A OU à B (sans écrire 2 deux fois) → P = ${frac('4', '6')} = ${frac('2', '3')}.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch10_espace_volumes.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 10 : GÉOMÉTRIE DANS L'ESPACE & VOLUMES (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, sqrt, calcLine, fmtFr, fmtSp, randInt, pick, shuffle } = window.MathTools;

  // SVG Patron d'une pyramide régulière à base carrée
  function svgPyramidNet({ baseLbl = '4 cm', triHLbl = '5 cm', caption = 'Patron d’une pyramide à base carrée' }) {
    // Carré central: x=85..135, y=60..110 (côté 50)
    // 4 triangles isocèles vers haut (110,12), bas (110,158), gauche (37,85), droite (183,85)
    return `
      <div class="svg-box">
        <svg viewBox="0 0 220 170" width="212" height="164" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}">
          <rect x="85" y="60" width="50" height="50" fill="#dbeafe" stroke="#1e293b" stroke-width="2"/>
          <polygon points="85,60 135,60 110,14" fill="#eef2ff" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/>
          <polygon points="85,110 135,110 110,156" fill="#eef2ff" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/>
          <polygon points="85,60 85,110 39,85" fill="#eef2ff" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/>
          <polygon points="135,60 135,110 181,85" fill="#eef2ff" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/>
          <!-- Hauteur d'une face latérale -->
          <line x1="110" y1="14" x2="110" y2="60" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="3,3"/>
          <text x="115" y="42" font-size="10.5" font-weight="800" fill="#dc2626">${triHLbl}</text>
          <text x="110" y="89" text-anchor="middle" font-size="11" font-weight="800" fill="#1d4ed8">${baseLbl}</text>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG Patron d'un cône de révolution (secteur circulaire + disque de base)
  function svgConeNet({ gLbl = 'g = 6 cm', rLbl = 'r = 2 cm', angLbl = 'α = ?', caption = 'Patron d’un cône de révolution' }) {
    // Secteur de centre S=(96, 86), rayon R=66, angle 120° (-60° à +60°)
    const cx = 96, cy = 86, R = 66;
    const x1 = cx + R * Math.cos(-Math.PI / 3), y1 = cy + R * Math.sin(-Math.PI / 3);
    const x2 = cx + R * Math.cos(Math.PI / 3),  y2 = cy + R * Math.sin(Math.PI / 3);
    // Disque de base tangent à droite du secteur : centre (186, 86), rayon 24
    return `
      <div class="svg-box">
        <svg viewBox="0 0 232 162" width="224" height="156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}">
          <path d="M ${cx},${cy} L ${x1.toFixed(1)},${y1.toFixed(1)} A ${R},${R} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="#eef2ff" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
          <path d="M ${cx + 16},${cy - 27.7} A 32,32 0 0,1 ${cx + 16},${cy + 27.7}" fill="none" stroke="#dc2626" stroke-width="2"/>
          <circle cx="186" cy="${cy}" r="24" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
          <line x1="186" y1="${cy}" x2="210" y2="${cy}" stroke="#15803d" stroke-width="1.8"/>
          <circle cx="${cx}" cy="${cy}" r="3" fill="#0f172a"/>
          <text x="${cx - 10}" y="${cy + 4}" text-anchor="end" font-size="12" font-weight="800" fill="#0f172a">S</text>
          <text x="${cx + 36}" y="${cy + 4}" text-anchor="start" font-size="11.5" font-weight="800" fill="#dc2626">${angLbl}</text>
          <text x="104" y="42" text-anchor="end" font-size="11" font-weight="800" fill="#4338ca">${gLbl}</text>
          <text x="186" y="125" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">${rLbl}</text>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }


  // SVG Pyramide à base rectangulaire / carrée en perspective cavalière
  function svgPyramid({ lblS = 'S', lblH = 'H', baseL = '', baseW = '', hLbl = '', caption = '' }) {
    // Base ABCD: A=(46,124), B=(156,124), C=(194,92), D=(84,92), Center H=(120,108), Apex S=(120,22)
    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 156" width="230" height="150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Pyramide'}">
          <!-- Face arrière cachée -->
          <line x1="120" y1="22" x2="84" y2="92" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4,4"/>
          <line x1="46" y1="124" x2="84" y2="92" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4,4"/>
          <line x1="84" y1="92" x2="194" y2="92" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4,4"/>
          <!-- Hauteur SH -->
          <line x1="120" y1="22" x2="120" y2="108" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
          <polyline points="120,100 128,100 128,108" fill="none" stroke="#dc2626" stroke-width="1.6"/>
          <!-- Arêtes visibles -->
          <polygon points="120,22 46,124 156,124" fill="rgba(79,70,229,0.08)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <polygon points="120,22 156,124 194,92" fill="rgba(79,70,229,0.16)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <!-- Sommets -->
          <text x="120" y="15" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblS}</text>
          <text x="111" y="116" text-anchor="end" font-size="11.5" font-weight="800" fill="#dc2626">${lblH}</text>
          <circle cx="120" cy="108" r="2.5" fill="#dc2626"/>
          <!-- Étiquettes -->
          ${hLbl ? `<text x="126" y="68" text-anchor="start" font-size="11.5" font-weight="800" fill="#dc2626">${hLbl}</text>` : ''}
          ${baseL ? `<text x="101" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">${baseL}</text>` : ''}
          ${baseW ? `<text x="184" y="116" text-anchor="start" font-size="11.5" font-weight="700" fill="#4338ca">${baseW}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG Cône de révolution en perspective cavalière
  function svgCone({ rLbl = '', hLbl = '', gLbl = '', caption = '' }) {
    // Apex S=(115,20), Center O=(115,116), rx=64, ry=20
    return `
      <div class="svg-box">
        <svg viewBox="0 0 230 154" width="222" height="148" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Cône de révolution'}">
          <!-- Demi-ellipse arrière (pointillés) -->
          <path d="M51,116 A64,20 0 0,1 179,116" fill="none" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4,4"/>
          <!-- Surface conique -->
          <path d="M115,20 L51,116 A64,20 0 0,0 179,116 Z" fill="rgba(79,70,229,0.10)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <!-- Hauteur SO et rayon OA -->
          <line x1="115" y1="20" x2="115" y2="116" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
          <line x1="115" y1="116" x2="179" y2="116" stroke="#15803d" stroke-width="2"/>
          <polyline points="115,108 123,108 123,116" fill="none" stroke="#dc2626" stroke-width="1.6"/>
          <circle cx="115" cy="116" r="2.5" fill="#dc2626"/>
          <!-- Sommets -->
          <text x="115" y="13" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">S</text>
          <text x="106" y="122" text-anchor="end" font-size="11.5" font-weight="800" fill="#dc2626">O</text>
          <!-- Étiquettes -->
          ${hLbl ? `<text x="108" y="72" text-anchor="end" font-size="11.5" font-weight="800" fill="#dc2626">${hLbl}</text>` : ''}
          ${rLbl ? `<text x="147" y="111" text-anchor="middle" font-size="11.5" font-weight="800" fill="#15803d">${rLbl}</text>` : ''}
          ${gLbl ? `<text x="158" y="64" text-anchor="start" font-size="11.5" font-weight="700" fill="#4338ca">${gLbl}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'espace-volumes',
    tag: 'Chapitre 10',
    title: 'Espace & Volumes',
    fullTitle: 'Chapitre 10 : Géométrie dans l’espace & Volumes',
    description: '5 feuilles • 30 exercices avec schémas 3D & patrons SVG : Pyramides, Cônes, Conversions, Agrandissement (k³) & Patrons (BO 2026).',
    pronoteChapter: 'Espace et géométrie — Pyramides, cônes de révolution et volumes',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Volume d'une pyramide ou d'un cône : V = (Aire de la base × hauteur) ÷ 3."];
      if (notionsArr.some(n => n.toLowerCase().includes('cône'))) {
        lines.push("• Cône de révolution : Aire de la base = π × r², donc V = (π × r² × h) ÷ 3.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('conversion') || n.toLowerCase().includes('litre'))) {
        lines.push("• Conversions clés : 1 dm³ = 1 L ; 1 m³ = 1 000 L ; 1 cm³ = 1 mL.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('agrandissement') || n.toLowerCase().includes('réduction'))) {
        lines.push("• Agrandissement / Réduction de rapport k : longueurs × k, aires × k², volumes × k³.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>🔺 1. La pyramide</h3>
          <p style="margin:0;">Base polygonale + faces latérales triangulaires qui se rejoignent au <strong>sommet S</strong>. La <strong>hauteur h</strong> est perpendiculaire à la base.</p>
          <div class="method-formula">V<sub>pyramide</sub> = ${frac('Aire de la base × h', '3')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Base carrée de côté 6 cm (Aire = 36 cm²) et hauteur h = 5 cm :<br>V = ${frac('36 × 5', '3')} = <strong>60 cm³</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🍦 2. Le cône de révolution</h3>
          <p style="margin:0;">Sa base est un <strong>disque</strong> de rayon <em>r</em> (Aire = π × r²).</p>
          <div class="method-formula">V<sub>cône</sub> = ${frac('π × r² × h', '3')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Rayon r = 3 cm, hauteur h = 10 cm :<br>V = ${frac('π × 3² × 10', '3')} = <strong>30π cm³ ≈ 94,2 cm³</strong>.</div>
          <div class="method-warn">⚠️ Si on donne le <strong>diamètre</strong>, divise par 2 pour trouver <em>r</em> !</div>
        </div>

        <div class="method-card">
          <h3>💧 3. Conversions de volumes &amp; Capacités</h3>
          <div class="method-formula" style="font-size:0.92rem;">
            <div><strong>1 dm³ = 1 L</strong> &nbsp;•&nbsp; <strong>1 m³ = 1 000 L</strong> &nbsp;•&nbsp; <strong>1 cm³ = 1 mL</strong></div>
          </div>
          <p style="margin:0; font-size:0.86rem; color:var(--text-secondary);">D'une unité de volume à la suivante (m³ → dm³ → cm³), on multiplie ou divise par <strong>1 000</strong>.</p>
          <div class="method-example"><strong>💡 Exemples :</strong> 2,5 L = <strong>2,5 dm³ = 2 500 cm³</strong> &nbsp;•&nbsp; 450 cm³ = <strong>0,45 L</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🔍 4. Effet d'un agrandissement / réduction (k)</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Longueurs :</strong> × <strong>k</strong> &nbsp;•&nbsp; <strong>Aires :</strong> × <strong>k²</strong> &nbsp;•&nbsp; <strong>Volumes :</strong> × <strong>k³</strong></li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Un cube de volume 10 cm³ dont on double les arêtes (k = 2) a un nouveau volume de 10 × 2³ = 10 × 8 = <strong>80 cm³</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashPyrVol() {
        const c = pick([3, 4, 5, 6]);
        const h = pick([3, 6, 9, 12]);
        const vol = (c * c * h) / 3;
        return {
          category: 'Volume d’une pyramide',
          question: `Pyramide à base <strong>carrée de côté ${c} cm</strong> et de hauteur <strong>${h} cm</strong>.<br>Quel est son volume ?`,
          answer: `${vol} cm³`,
          detail: `${frac(`${c}² × ${h}`, '3')} = ${frac(`${c * c} × ${h}`, '3')} = ${vol} cm³`
        };
      },
      function flashConePi() {
        const r = pick([2, 3, 4, 5]);
        const h = pick([3, 6, 9]);
        const coef = (r * r * h) / 3;
        return {
          category: 'Volume d’un cône (valeur exacte)',
          question: `Cône de rayon <strong>${r} cm</strong> et de hauteur <strong>${h} cm</strong>.<br>Quel est son volume exact (en fonction de π) ?`,
          answer: `${coef}π cm³`,
          detail: `${frac(`π × ${r}² × ${h}`, '3')} = ${coef}π cm³`
        };
      },
      function flashConvL() {
        const modes = [
          () => { const v = pick([2, 3.5, 4, 7.5, 12]); return { q: `Convertis <strong>${fmtFr(v)} dm³</strong> en litres (L).`, a: `${fmtFr(v)} L`, d: `1 dm³ = 1 L` }; },
          () => { const v = pick([2, 3, 5, 1.5, 0.8]); return { q: `Convertis <strong>${fmtFr(v)} m³</strong> en litres (L).`, a: `${fmtSp(v * 1000)} L`, d: `1 m³ = 1 000 L` }; },
          () => { const v = pick([250, 500, 750, 1500, 2000]); return { q: `Convertis <strong>${fmtSp(v)} cm³</strong> en litres (L).`, a: `${fmtFr(v / 1000)} L`, d: `1 000 cm³ = 1 dm³ = 1 L` }; }
        ];
        const m = pick(modes)();
        return { category: 'Conversions volumes / L', question: m.q, answer: m.a, detail: m.d };
      },
      function flashFacesPyr() {
        const bases = [
          { name: 'triangulaire', n: 3 },
          { name: 'carrée', n: 4 },
          { name: 'pentagonale (5 côtés)', n: 5 },
          { name: 'hexagonale (6 côtés)', n: 6 }
        ];
        const b = pick(bases);
        return {
          category: 'Vocabulaire des pyramides',
          question: `Combien de <strong>faces</strong> possède au total une pyramide à base <strong>${b.name}</strong> ?`,
          answer: `${b.n + 1} faces`,
          detail: `1 base + ${b.n} faces latérales triangulaires = ${b.n + 1} faces.`
        };
      },
      function flashScaleVol() {
        const k = pick([2, 3, 4]);
        const v1 = pick([5, 10, 20]);
        return {
          category: 'Agrandissement (k³)',
          question: `Un solide a un volume de <strong>${v1} cm³</strong>. On multiplie toutes ses longueurs par <strong>${k}</strong>.<br>Quel est son nouveau volume ?`,
          answer: `${fmtSp(v1 * k * k * k)} cm³`,
          detail: `Volume × ${k}³ = ${v1} × ${k * k * k} = ${fmtSp(v1 * k * k * k)} cm³`
        };
      },
      function flashConeAngle() {
        const cases = [
          { r: 2, g: 6, a: 120 },
          { r: 3, g: 6, a: 180 },
          { r: 2, g: 8, a: 90 },
          { r: 3, g: 9, a: 120 },
          { r: 4, g: 8, a: 180 },
          { r: 1, g: 6, a: 60 }
        ];
        const c = pick(cases);
        return {
          category: 'Patron d’un cône (BO 2026)',
          question: `Un cône de révolution a un rayon <strong>r = ${c.r} cm</strong> et une génératrice <strong>g = ${c.g} cm</strong>.<br>Quel est l'<strong>angle au sommet α</strong> du secteur de son patron ?`,
          answer: `${c.a}°`,
          detail: `α = ${frac(String(c.r), String(c.g))} × 360° = ${c.a}°`
        };
      },
      function flashPyrNet() {
        return {
          category: 'Patron d’une pyramide',
          question: `De quelles figures planes est composé le patron d'une <strong>pyramide régulière à base carrée</strong> ?`,
          answer: `1 carré et 4 triangles isocèles identiques`,
          detail: `1 base carrée + 4 faces latérales triangulaires isocèles.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch11_cosinus.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 11 : COSINUS D'UN ANGLE AIGU (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  // Helpers trigonométriques en degrés
  const degToRad = (d) => (d * Math.PI) / 180;
  const radToDeg = (r) => (r * 180) / Math.PI;
  const cosDeg = (d) => Math.cos(degToRad(d));
  const acosDeg = (val) => radToDeg(Math.acos(val));
  const ang = (s) => `<span style="display:inline-block; position:relative; padding-top:0.15em;">${s}<span style="position:absolute; top:-0.32em; left:50%; transform:translateX(-50%); font-size:0.75em; line-height:1;">^</span></span>`;

  // Générateur SVG d'un triangle rectangle avec angle droit rouge et arc d'angle aigu bleu
  function svgCosTri({
    lblA = 'A', lblB = 'B', lblC = 'C',
    sideAB = '', sideAC = '', sideBC = '',
    angleLbl = '', angleAt = 'B', caption = ''
  }) {
    // Triangle rectangle en A : A=(48, 126), B=(196, 126), C=(48, 28)
    const A = [48, 126], B = [196, 126], C = [48, 28];
    let arcSvg = '';
    if (angleAt === 'B') {
      // Arc à B=(196,126) entre BA (gauche, 180°) et BC (vers (48,28))
      const r = 28;
      const dx = C[0] - B[0], dy = C[1] - B[1];
      const len = Math.hypot(dx, dy);
      const ex = B[0] + (dx / len) * r, ey = B[1] + (dy / len) * r;
      const sx = B[0] - r, sy = B[1];
      const mx = B[0] - 42, my = B[1] - 11;
      arcSvg = `
        <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} A ${r},${r} 0 0,1 ${ex.toFixed(1)},${ey.toFixed(1)}" fill="rgba(79,70,229,0.18)" stroke="#4f46e5" stroke-width="2"/>
        ${angleLbl ? `<text x="${mx}" y="${my}" text-anchor="end" font-size="11.5" font-weight="800" fill="#4338ca">${angleLbl}</text>` : ''}`;
    } else if (angleAt === 'C') {
      // Arc à C=(48,28) entre CA (bas, 90°) et CB (vers (196,126))
      const r = 26;
      const dx = B[0] - C[0], dy = B[1] - C[1];
      const len = Math.hypot(dx, dy);
      const ex = C[0] + (dx / len) * r, ey = C[1] + (dy / len) * r;
      const sx = C[0], sy = C[1] + r;
      const mx = C[0] + 15, my = C[1] + 38;
      arcSvg = `
        <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} A ${r},${r} 0 0,0 ${ex.toFixed(1)},${ey.toFixed(1)}" fill="rgba(79,70,229,0.18)" stroke="#4f46e5" stroke-width="2"/>
        ${angleLbl ? `<text x="${mx}" y="${my}" text-anchor="start" font-size="11.5" font-weight="800" fill="#4338ca">${angleLbl}</text>` : ''}`;
    }

    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 156" width="232" height="150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Triangle rectangle'}">
          <polygon points="${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]}" fill="#eef2ff" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
          <!-- Angle droit en A -->
          <polyline points="48,114 60,114 60,126" fill="none" stroke="#dc2626" stroke-width="2"/>
          ${arcSvg}
          <!-- Sommets -->
          <text x="36" y="138" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblA}</text>
          <text x="208" y="136" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblB}</text>
          <text x="38" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblC}</text>
          <!-- Côtés -->
          ${sideAB ? `<text x="122" y="144" text-anchor="middle" font-size="12" font-weight="700" fill="#15803d">${sideAB}</text>` : ''}
          ${sideAC ? `<text x="36" y="78" text-anchor="end" font-size="12" font-weight="700" fill="#0f766e">${sideAC}</text>` : ''}
          ${sideBC ? `<text x="132" y="66" text-anchor="start" font-size="12" font-weight="700" fill="#dc2626">${sideBC}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Rédaction type Cosinus en 3 étapes
  function cosSteps({ tri, ra, angleName, adjName, hypName, eqValHtml, calcHtml, resVal, unit = 'cm', approx = true, targetName, conclusion }) {
    const sign = approx ? '≈' : '=';
    return [
      {
        title: 'Étape 1 — Rédaction & Formule du cosinus',
        calc: `<div class="pyth-redac">
          <div>Le triangle <strong>${tri}</strong> est rectangle en <strong>${ra}</strong>.</div>
          <div class="pyth-eq">cos(${ang(angleName)}) = ${frac('côté adjacent', 'hypoténuse')} = ${frac(adjName, hypName)}</div>
        </div>`
      },
      {
        title: 'Étape 2 — Remplacement par les valeurs',
        calc: `<div class="pyth-redac"><div class="pyth-eq">${eqValHtml}</div></div>`
      },
      {
        title: 'Étape 3 — Calcul & Conclusion',
        calc: calcLine(targetName, calcHtml, `${resVal}${unit ? ` ${unit}` : ''}`, sign),
        response: conclusion || `On trouve <strong>${targetName} ${sign} ${resVal}${unit ? ` ${unit}` : ''}</strong>.`
      }
    ];
  }

  window.registerChapter({
    id: 'cosinus',
    tag: 'Chapitre 11',
    title: 'Cosinus d’un angle aigu',
    fullTitle: 'Chapitre 11 : Cosinus d’un angle aigu',
    description: '4 feuilles • 24 exercices avec schémas SVG : Côté adjacent & hypoténuse, Calcul de longueurs, Calcul d’angle (arccos) & Problèmes.',
    pronoteChapter: 'Géométrie — Cosinus d’un angle aigu dans un triangle rectangle',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Définition : dans un triangle rectangle, cos(angle) = longueur du côté adjacent ÷ longueur de l'hypoténuse."];
      if (notionsArr.some(n => n.toLowerCase().includes('longueur') || n.toLowerCase().includes('adjacent') || n.toLowerCase().includes('hypoténuse'))) {
        lines.push("• Calculer une longueur : on écrit cos(angle) / 1 = adjacent / hypoténuse puis on applique le produit en croix (adjacent = hyp × cos ; hyp = adj ÷ cos).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('angle') || n.toLowerCase().includes('arccos'))) {
        lines.push("• Calculer un angle : on calcule le quotient adjacent ÷ hypoténuse puis on utilise la touche arccos (ou cos⁻¹) de la calculatrice en mode DEGRÉS.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>📐 1. Repérer l'hypoténuse et le côté adjacent</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>L'<strong>hypoténuse</strong> est en face de l'angle droit (plus grand côté).</li>
            <li>Le <strong>côté adjacent</strong> « touche » à la fois l'angle aigu et l'angle droit.</li>
          </ul>
          <div class="method-formula">cos(angle) = ${frac('côté adjacent', 'hypoténuse')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Dans ABC rectangle en A, pour l'angle B̂ : hypoténuse = <strong>[BC]</strong>, côté adjacent = <strong>[AB]</strong> → cos(B̂) = ${frac('AB', 'BC')}.</div>
        </div>

        <div class="method-card">
          <h3>📏 2. Calculer une longueur (Produit en croix)</h3>
          <div class="method-formula" style="text-align:left; font-size:0.9rem;">
            <div>• <strong>Chercher l'adjacent :</strong> Adj = Hyp × cos(angle)</div>
            <div style="margin-top:4px;">• <strong>Chercher l'hypoténuse :</strong> Hyp = ${frac('Adj', 'cos(angle)')}</div>
          </div>
          <div class="method-example"><strong>💡 Exemple :</strong> Hypoténuse BC = 10 cm et B̂ = 60° → AB = 10 × cos(60°) = 10 × 0,5 = <strong>5 cm</strong>.</div>
          <div class="method-warn">⚠️ Calculatrice toujours en mode <strong>DEGRÉS (DEG / D)</strong> !</div>
        </div>

        <div class="method-card">
          <h3>🎯 3. Calculer la mesure d'un angle (arccos)</h3>
          <ol style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Écrire <strong>cos(angle) = ${frac('adjacent', 'hypoténuse')}</strong>.</li>
            <li>Utiliser <strong>arccos</strong> (ou <strong>cos⁻¹</strong> / <strong>2nde cos</strong>) à la calculatrice.</li>
          </ol>
          <div class="method-example"><strong>💡 Exemple :</strong> cos(Â) = ${frac('4', '8')} = 0,5 ⇒ Â = arccos(0,5) = <strong>60°</strong>.</div>
        </div>

        <div class="method-card">
          <h3>✅ 4. Propriétés &amp; Vérifications rapides</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Pour tout angle aigu : <strong>0 &lt; cos(angle) &lt; 1</strong> (jamais &gt; 1 !).</li>
            <li>Dans un triangle rectangle, les deux angles aigus sont <strong>complémentaires</strong> (somme = <strong>90°</strong>).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Si B̂ = 35° dans ABC rectangle en A, alors Ĉ = 90° − 35° = <strong>55°</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashWriteCos() {
        const sets = [
          { tri: 'ABC', ra: 'A', ang: 'B', adj: 'AB', hyp: 'BC' },
          { tri: 'ABC', ra: 'A', ang: 'C', adj: 'AC', hyp: 'BC' },
          { tri: 'DEF', ra: 'D', ang: 'E', adj: 'DE', hyp: 'EF' },
          { tri: 'RST', ra: 'R', ang: 'T', adj: 'RT', hyp: 'ST' }
        ];
        const s = pick(sets);
        return {
          category: 'Formule du cosinus',
          question: `Le triangle <strong>${s.tri}</strong> est rectangle en <strong>${s.ra}</strong>.<br>Exprime <strong>cos(${ang(s.ang)})</strong> à l'aide des côtés du triangle.`,
          answer: frac(s.adj, s.hyp),
          detail: `Côté adjacent à ${ang(s.ang)} : ${s.adj} • Hypoténuse : ${s.hyp}.`
        };
      },
      function flashCosValue() {
        const cases = [
          { adj: 3, hyp: 6, res: '0,5', angle: '60°' },
          { adj: 4, hyp: 8, res: '0,5', angle: '60°' },
          { adj: 5, hyp: 10, res: '0,5', angle: '60°' },
          { adj: 3, hyp: 5, res: '0,6', angle: '≈ 53°' },
          { adj: 4, hyp: 5, res: '0,8', angle: '≈ 37°' },
          { adj: 6, hyp: 10, res: '0,6', angle: '≈ 53°' }
        ];
        const c = pick(cases);
        return {
          category: 'Valeur du cosinus',
          question: `Dans un triangle rectangle, le côté adjacent à ${ang('B')} mesure <strong>${c.adj} cm</strong> et l'hypoténuse <strong>${c.hyp} cm</strong>.<br>Combien vaut <strong>cos(${ang('B')})</strong> ?`,
          answer: c.res,
          detail: `${frac(String(c.adj), String(c.hyp))} = ${c.res} (angle ${c.angle})`
        };
      },
      function flashCos60() {
        const hyp = pick([6, 8, 10, 12, 14, 16, 20]);
        return {
          category: 'Valeur remarquable cos(60°) = 0,5',
          question: `Dans un triangle rectangle, l'hypoténuse mesure <strong>${hyp} cm</strong> et l'angle aigu vaut <strong>60°</strong>.<br>Sachant que <strong>cos(60°) = 0,5</strong>, combien mesure le côté adjacent ?`,
          answer: `${hyp / 2} cm`,
          detail: `Adjacent = ${hyp} × cos(60°) = ${hyp} × 0,5 = ${hyp / 2} cm`
        };
      },
      function flashPossible() {
        const vals = [
          { v: '1,25', ok: false, reason: 'Un cosinus est toujours strictement inférieur à 1.' },
          { v: '0,72', ok: true, reason: '0 < 0,72 < 1 : valeur possible.' },
          { v: '−0,4', ok: false, reason: 'Le cosinus d’un angle aigu est toujours positif.' },
          { v: '0,5', ok: true, reason: 'cos(60°) = 0,5 : valeur possible.' },
          { v: '2,1', ok: false, reason: 'Un cosinus ne peut jamais dépasser 1.' }
        ];
        const it = pick(vals);
        return {
          category: 'Esprit critique (0 < cos < 1)',
          question: `Le cosinus d'un angle aigu peut-il être égal à <strong>${it.v}</strong> ?`,
          answer: it.ok ? 'OUI' : 'NON (impossible)',
          detail: it.reason
        };
      },
      function flashCompAngle() {
        const a = randInt(18, 72);
        return {
          category: 'Angles d’un triangle rectangle',
          question: `Dans un triangle ABC rectangle en A, l'angle ${ang('B')} mesure <strong>${a}°</strong>.<br>Combien mesure l'angle ${ang('C')} ?`,
          answer: `${90 - a}°`,
          detail: `90° − ${a}° = ${90 - a}°`
        };
      }
      ,
      function flashCosAdjHyp() {
        const sets = [['A', 'B', 'C'], ['D', 'E', 'F'], ['R', 'S', 'T']];
        const [ra, p1, p2] = pick(sets);
        return {
          category: 'Côté adjacent',
          question: `Triangle <strong>${ra}${p1}${p2}</strong> rectangle en <strong>${ra}</strong>.<br>Quel est le <strong>côté adjacent</strong> à l'angle ${ang(p1)} ?`,
          answer: `[${ra}${p1}]`,
          detail: `Le côté adjacent touche l'angle aigu ${ang(p1)} et l'angle droit ${ra} : c'est [${ra}${p1}] (l'hypoténuse est [${p1}${p2}]).`
        };
      },
      function flashCosHyp60() {
        const adj = pick([3, 4, 5, 6, 7, 8, 9]);
        return {
          category: 'Hypoténuse avec cos(60°)',
          question: `Dans un triangle rectangle, <strong>cos(60°) = 0,5</strong> et le côté adjacent mesure <strong>${adj} cm</strong>.<br>Combien mesure l'hypoténuse ?`,
          answer: `${adj * 2} cm`,
          detail: `Hyp = ${frac(String(adj), '0,5')} = ${adj} × 2 = ${adj * 2} cm.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch12_transformations.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 12 : TRANSLATION & ROTATION (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  // Générateur SVG d'un quadrillage avec points nommés et flèche de translation optionnelle
  function svgGrid({
    cols = 8, rows = 5,
    points = [], // [{ x, y, label, color }]
    arrow = null, // { x1, y1, x2, y2, label }
    poly = null, // [{ x, y }, ...]
    caption = ''
  }) {
    const step = 28;
    const pad = 22;
    const W = cols * step + pad * 2;
    const H = rows * step + pad * 2;

    let gridSvg = '';
    for (let c = 0; c <= cols; c++) {
      const x = pad + c * step;
      gridSvg += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${pad + rows * step}" stroke="#cbd5e1" stroke-width="1"/>`;
    }
    for (let r = 0; r <= rows; r++) {
      const y = pad + r * step;
      gridSvg += `<line x1="${pad}" y1="${y}" x2="${pad + cols * step}" y2="${y}" stroke="#cbd5e1" stroke-width="1"/>`;
    }

    let polySvg = '';
    if (poly && poly.length >= 3) {
      const pts = poly.map(p => `${pad + p.x * step},${pad + p.y * step}`).join(' ');
      polySvg = `<polygon points="${pts}" fill="rgba(79,70,229,0.14)" stroke="#4f46e5" stroke-width="2" stroke-linejoin="round"/>`;
    }

    let arrowSvg = '';
    if (arrow) {
      const x1 = pad + arrow.x1 * step, y1 = pad + arrow.y1 * step;
      const x2 = pad + arrow.x2 * step, y2 = pad + arrow.y2 * step;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = 9;
      const ax1 = x2 - head * Math.cos(angle - Math.PI / 6);
      const ay1 = y2 - head * Math.sin(angle - Math.PI / 6);
      const ax2 = x2 - head * Math.cos(angle + Math.PI / 6);
      const ay2 = y2 - head * Math.sin(angle + Math.PI / 6);
      arrowSvg = `
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/>
        <polygon points="${x2},${y2} ${ax1.toFixed(1)},${ay1.toFixed(1)} ${ax2.toFixed(1)},${ay2.toFixed(1)}" fill="#dc2626"/>
        ${arrow.label ? `<text x="${((x1 + x2) / 2).toFixed(1)}" y="${((y1 + y2) / 2 - 8).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#dc2626">${arrow.label}</text>` : ''}`;
    }

    let ptsSvg = '';
    points.forEach(p => {
      const cx = pad + p.x * step;
      const cy = pad + p.y * step;
      const col = p.color || '#0f172a';
      const dy = p.dy !== undefined ? p.dy : -8;
      const dx = p.dx !== undefined ? p.dx : 0;
      ptsSvg += `<circle cx="${cx}" cy="${cy}" r="3.8" fill="${col}"/>`;
      ptsSvg += `<text x="${cx + dx}" y="${cy + dy}" text-anchor="middle" font-size="12" font-weight="800" fill="${col}">${p.label}</text>`;
    });

    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${Math.min(W, 290)}" height="${Math.round(H * Math.min(W, 290) / W)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Quadrillage'}">
          <rect x="${pad}" y="${pad}" width="${cols * step}" height="${rows * step}" fill="#ffffff" stroke="#94a3b8" stroke-width="1.3"/>
          ${gridSvg}
          ${polySvg}
          ${arrowSvg}
          ${ptsSvg}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur SVG d'une rosace / hexagone régulier de centre O pour les rotations
  function svgHexWheel({ caption = 'Hexagone régulier ABCDEF de centre O' }) {
    const cx = 105, cy = 90, r = 68;
    const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
    // A en haut (-90°), sens horaire : +60° à chaque sommet
    const pts = labels.map((lbl, i) => {
      const a = ((-90 + i * 60) * Math.PI) / 180;
      return {
        lbl,
        x: cx + r * Math.cos(a),
        y: cy + r * Math.sin(a),
        tx: cx + (r + 14) * Math.cos(a),
        ty: cy + (r + 14) * Math.sin(a) + 4
      };
    });
    const polyStr = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const spokes = pts.map(p => `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="3,3"/>`).join('');
    const texts = pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="#1e293b"/><text x="${p.tx.toFixed(1)}" y="${p.ty.toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">${p.lbl}</text>`).join('');
    return `
      <div class="svg-box">
        <svg viewBox="0 0 210 180" width="205" height="175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}">
          <polygon points="${polyStr}" fill="rgba(79,70,229,0.10)" stroke="#1e293b" stroke-width="2.1"/>
          ${spokes}
          <circle cx="${cx}" cy="${cy}" r="3.5" fill="#dc2626"/>
          <text x="${cx - 10}" y="${cy + 14}" font-size="12" font-weight="800" fill="#dc2626">O</text>
          ${texts}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'transformations',
    tag: 'Chapitre 12',
    title: 'Translation & Rotation',
    fullTitle: 'Chapitre 12 : Translation & Rotation',
    description: '4 feuilles • 24 exercices avec quadrillages SVG : Translation, Rotation, Propriétés de conservation, Frises & Pavages.',
    pronoteChapter: 'Espace et géométrie — Transformations du plan (translation et rotation)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Translation : glissement rectiligne défini par une direction, un sens et une longueur (sans tourner ni déformer la figure)."];
      if (notionsArr.some(n => n.toLowerCase().includes('rotation'))) {
        lines.push("• Rotation : pivotement autour d'un centre O selon un angle donné et un sens (horaire ou antihoraire).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('conservation') || n.toLowerCase().includes('longueur') || n.toLowerCase().includes('aire'))) {
        lines.push("• Conservation : la translation et la rotation conservent les longueurs, l'alignement, le parallélisme, les angles et les aires.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('frise') || n.toLowerCase().includes('pavage'))) {
        lines.push("• Frises et pavages : motifs répétés par translations (et parfois rotations ou symétries).");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>➡️ 1. La translation (Glissement)</h3>
          <p style="margin:0;">Une <strong>translation</strong> fait glisser une figure en ligne droite (sans la tourner), définie par une <strong>direction</strong>, un <strong>sens</strong> (de A vers B) et une <strong>longueur</strong> (AB).</p>
          <div class="method-formula" style="font-size:0.89rem;">M' image de M par la translation A → B ⇔ <strong>ABM'M est un parallélogramme</strong></div>
          <div class="method-example"><strong>💡 Exemple sur quadrillage :</strong> De A vers B : « 4 carreaux à droite, 2 vers le haut » → chaque sommet glisse de (+4 ; +2).</div>
        </div>

        <div class="method-card">
          <h3>🔄 2. La rotation (Pivotement)</h3>
          <p style="margin:0;">Fait tourner une figure autour d'un <strong>centre O</strong> selon un <strong>angle</strong> et un <strong>sens</strong> : <strong>horaire (↻)</strong> ou <strong>antihoraire (↺)</strong>.</p>
          <div class="method-formula" style="font-size:0.89rem;">OM' = OM &nbsp;et&nbsp; angle MOM' = angle de rotation</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Sur une horloge, passer de 12 h à 3 h est une rotation de centre O, d'angle <strong>90°</strong>, sens <strong>horaire (↻)</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🛡️ 3. Propriétés de conservation</h3>
          <p style="margin:0;">Translation et rotation produisent une figure <strong>superposable</strong>. Elles conservent :</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>les <strong>longueurs</strong>, <strong>périmètres</strong> et <strong>aires</strong> ;</li>
            <li>l'<strong>alignement</strong>, le <strong>parallélisme</strong> et les <strong>angles</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> L'image d'un carré de côté 4 cm (aire 16 cm²) par translation est un carré de côté <strong>4 cm</strong> et d'aire <strong>16 cm²</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🧩 4. Cas particuliers &amp; Frises / Pavages</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Rotation de <strong>180°</strong> = <strong>symétrie centrale</strong> (demi-tour).</li>
            <li>Polygone régulier à <em>n</em> côtés : angle au centre = <strong>360° ÷ n</strong>.</li>
            <li>Une <strong>frise</strong> répète un motif par <strong>translation</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Dans un hexagone régulier (6 côtés), l'angle au centre vaut 360° ÷ 6 = <strong>60°</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashTransGrid() {
        const dx = pick([2, 3, 4, -2, -3]);
        const dy = pick([1, 2, 3, -1, -2]);
        const dirX = dx > 0 ? `${dx} carreaux vers la droite` : `${Math.abs(dx)} carreaux vers la gauche`;
        const dirY = dy > 0 ? `${dy} carreaux vers le haut` : `${Math.abs(dy)} carreaux vers le bas`;
        const x0 = 4, y0 = 4;
        return {
          category: 'Translation sur quadrillage',
          question: `Une translation déplace un point de <strong>${dirX}</strong> et <strong>${dirY}</strong>.<br>Si le point M est en <strong>(${x0} ; ${y0})</strong>, quelles sont les coordonnées de son image M' ?`,
          answer: `(${x0 + dx} ; ${y0 + dy})`,
          detail: `Abscisse : ${x0} ${dx >= 0 ? `+ ${dx}` : `− ${Math.abs(dx)}`} = ${x0 + dx} • Ordonnée : ${y0} ${dy >= 0 ? `+ ${dy}` : `− ${Math.abs(dy)}`} = ${y0 + dy}.`
        };
      },
      function flashPolyAngle() {
        const shapes = [
          { name: 'triangle équilatéral (3 côtés)', n: 3, ang: 120 },
          { name: 'carré (4 côtés)', n: 4, ang: 90 },
          { name: 'pentagone régulier (5 côtés)', n: 5, ang: 72 },
          { name: 'hexagone régulier (6 côtés)', n: 6, ang: 60 },
          { name: 'octogone régulier (8 côtés)', n: 8, ang: 45 }
        ];
        const s = pick(shapes);
        return {
          category: 'Angle de rotation',
          question: `Dans un <strong>${s.name}</strong> de centre O, quel est l'angle de rotation permettant de passer d'un sommet au sommet voisin ?`,
          answer: `${s.ang}°`,
          detail: `${frac('360°', String(s.n))} = ${s.ang}°`
        };
      },
      function flashConservation() {
        const area = pick([12, 18, 24, 30, 45]);
        const angle = pick([35, 48, 62, 75, 110]);
        if (Math.random() < 0.5) {
          return {
            category: 'Propriété de conservation',
            question: `Un triangle a une aire de <strong>${area} cm²</strong>. On construit son image par une rotation de 90°.<br>Quelle est l'aire du triangle image ?`,
            answer: `${area} cm²`,
            detail: `La rotation conserve les aires : l'aire reste ${area} cm².`
          };
        }
        return {
          category: 'Propriété de conservation',
          question: `Un angle mesure <strong>${angle}°</strong>. On construit son image par une translation.<br>Quelle est la mesure de l'angle image ?`,
          answer: `${angle}°`,
          detail: `La translation conserve les mesures d'angles : l'angle mesure toujours ${angle}°.`
        };
      },
      function flashRot180() {
        return {
          category: 'Rotation particulière',
          question: `À quelle transformation vue en 5<sup>e</sup> correspond une <strong>rotation de centre O et d'angle 180°</strong> ?`,
          answer: `La symétrie centrale de centre O`,
          detail: `Un demi-tour (180°) autour de O est exactement la symétrie centrale de centre O.`
        };
      },
      function flashClock() {
        const mins = pick([5, 10, 15, 20, 30]);
        const deg = mins * 6;
        return {
          category: 'Rotation & Horloge',
          question: `De quel angle tourne la grande aiguille d'une horloge en <strong>${mins} minutes</strong> ?`,
          answer: `${deg}° (sens horaire)`,
          detail: `En 60 min → 360°, donc 1 min → 6° ; ${mins} × 6° = ${deg}°.`
        };
      }
      ,
      function flashTransCoord() {
        const x = randInt(-4, 5), y = randInt(-3, 5);
        const dx = pick([-3, -2, 2, 3, 4]), dy = pick([-3, -2, 2, 3]);
        const fmtN = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
        return {
          category: 'Translation & Coordonnées',
          question: `Un point A(${fmtN(x)} ; ${fmtN(y)}) subit la translation de déplacement <strong>(${dx > 0 ? '+' + dx : fmtN(dx)} ; ${dy > 0 ? '+' + dy : fmtN(dy)})</strong>.<br>Quelles sont les coordonnées de son image A' ?`,
          answer: `(${fmtN(x + dx)} ; ${fmtN(y + dy)})`,
          detail: `x' = ${fmtN(x)} ${dx > 0 ? '+' : '−'} ${Math.abs(dx)} = ${fmtN(x + dx)} et y' = ${fmtN(y)} ${dy > 0 ? '+' : '−'} ${Math.abs(dy)} = ${fmtN(y + dy)}.`
        };
      },
      function flashRotConservation() {
        const area = pick([12, 18, 24, 30, 36]);
        return {
          category: 'Propriétés de conservation',
          question: `Un triangle a une aire de <strong>${area} cm²</strong>. On construit son image par une <strong>rotation de 90°</strong>.<br>Quelle est l'aire du triangle image ?`,
          answer: `${area} cm²`,
          detail: `La rotation (comme la translation) conserve les longueurs, les angles et les aires.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch13_grandeurs_composees.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 13 : GRANDEURS COMPOSÉES — VITESSE, DISTANCE & TEMPS (4e)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, calcLine, fmtFr, fmtSp, randInt, pick, shuffle } = window.MathTools;

  // Formatage propre d'une durée en heures et minutes à partir d'un nombre de minutes
  function fmtHM(totalMin) {
    const mRound = Math.round(totalMin);
    const h = Math.floor(mRound / 60);
    const m = mRound % 60;
    if (h === 0) return `${m} min`;
    if (m === 0) return `${h} h`;
    return `${h} h ${String(m).padStart(2, '0')} min`;
  }

  // SVG du triangle magique D / (v × t)
  function svgSpeedTriangle() {
    return `
      <div class="svg-box">
        <svg viewBox="0 0 220 156" width="212" height="150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Triangle des formules D, v, t">
          <polygon points="110,16 26,138 194,138" fill="#eef2ff" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="65" y1="82" x2="155" y2="82" stroke="#dc2626" stroke-width="2.2"/>
          <line x1="110" y1="82" x2="110" y2="138" stroke="#dc2626" stroke-width="2.2"/>
          <text x="110" y="62" text-anchor="middle" font-size="22" font-weight="900" fill="#dc2626">d</text>
          <text x="76" y="120" text-anchor="middle" font-size="21" font-weight="900" fill="#4338ca">v</text>
          <text x="110" y="119" text-anchor="middle" font-size="16" font-weight="800" fill="#64748b">×</text>
          <text x="144" y="120" text-anchor="middle" font-size="21" font-weight="900" fill="#15803d">t</text>
        </svg>
        <div class="svg-caption">d = v × t &nbsp;•&nbsp; v = d ÷ t &nbsp;•&nbsp; t = d ÷ v</div>
      </div>`;
  }

  // SVG d'un graphique distance-temps (trajet avec arrêt)
  function svgDistanceTimeGraph() {
    // Axes : t de 0 à 4 h (stepX=52), d de 0 à 180 km (180 km -> 108 px, 0.6 px/km)
    // Points : (0h, 0km) -> (1.5h, 90km) -> (2h, 90km) -> (3.5h, 180km)
    const ox = 44, oy = 132;
    const px = (h) => ox + h * 54;
    const py = (km) => oy - km * 0.6;
    return `
      <div class="svg-box">
        <svg viewBox="0 0 265 166" width="258" height="162" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graphique distance-temps">
          <!-- Grille -->
          <line x1="${ox}" y1="${py(60)}" x2="245" y2="${py(60)}" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="${ox}" y1="${py(90)}" x2="245" y2="${py(90)}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3,3"/>
          <line x1="${ox}" y1="${py(120)}" x2="245" y2="${py(120)}" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="${ox}" y1="${py(180)}" x2="245" y2="${py(180)}" stroke="#e2e8f0" stroke-width="1"/>
          ${[1, 2, 3].map(h => `<line x1="${px(h)}" y1="18" x2="${px(h)}" y2="${oy}" stroke="#e2e8f0" stroke-width="1"/>`).join('')}
          <!-- Axes -->
          <line x1="${ox}" y1="16" x2="${ox}" y2="${oy}" stroke="#1e293b" stroke-width="1.8"/>
          <line x1="${ox}" y1="${oy}" x2="248" y2="${oy}" stroke="#1e293b" stroke-width="1.8"/>
          <!-- Courbe -->
          <polyline points="${px(0)},${py(0)} ${px(1.5)},${py(90)} ${px(2)},${py(90)} ${px(3.5)},${py(180)}" fill="none" stroke="#4f46e5" stroke-width="2.6" stroke-linejoin="round"/>
          <circle cx="${px(1.5)}" cy="${py(90)}" r="3.8" fill="#dc2626"/>
          <circle cx="${px(2)}" cy="${py(90)}" r="3.8" fill="#dc2626"/>
          <circle cx="${px(3.5)}" cy="${py(180)}" r="3.8" fill="#dc2626"/>
          <!-- Labels Y -->
          <text x="${ox - 6}" y="${oy + 3}" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">0</text>
          <text x="${ox - 6}" y="${py(60) + 3}" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">60</text>
          <text x="${ox - 6}" y="${py(90) + 3}" text-anchor="end" font-size="9.5" font-weight="800" fill="#dc2626">90</text>
          <text x="${ox - 6}" y="${py(120) + 3}" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">120</text>
          <text x="${ox - 6}" y="${py(180) + 3}" text-anchor="end" font-size="9.5" font-weight="800" fill="#dc2626">180</text>
          <text x="6" y="13" font-size="9.5" font-weight="800" fill="#0f172a">d (km)</text>
          <!-- Labels X -->
          <text x="${px(1)}" y="${oy + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">1 h</text>
          <text x="${px(2)}" y="${oy + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">2 h</text>
          <text x="${px(3)}" y="${oy + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">3 h</text>
          <text x="242" y="${oy + 24}" text-anchor="end" font-size="9.5" font-weight="800" fill="#0f172a">Temps t (h)</text>
        </svg>
        <div class="svg-caption">Trajet d'une voiture en fonction du temps</div>
      </div>`;
  }

  window.registerChapter({
    id: 'grandeurs-composees',
    tag: 'Chapitre 13',
    title: 'Grandeurs composées (Vitesse)',
    fullTitle: 'Chapitre 13 : Grandeurs composées (Vitesse, Distance & Temps)',
    description: '4 feuilles • 24 exercices avec schémas SVG : Conversions de durées, Vitesse moyenne (km/h & m/s), Distance, Temps & Débit / Énergie.',
    pronoteChapter: 'Grandeurs et mesures — Grandeurs composées (Vitesse moyenne, distance, durée)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Vitesse moyenne : v = d ÷ t (en km/h si d est en km et t en h, ou en m/s si d est en m et t en s)."];
      if (notionsArr.some(n => n.toLowerCase().includes('durée') || n.toLowerCase().includes('conversion'))) {
        lines.push("• Conversions de durées : 1 h = 60 min (donc 30 min = 0,5 h ; 15 min = 0,25 h ; 45 min = 0,75 h).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('distance') || n.toLowerCase().includes('temps'))) {
        lines.push("• Distance et durée : d = v × t et t = d ÷ v.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('m/s') || n.toLowerCase().includes('km/h'))) {
        lines.push("• Convertir km/h ↔ m/s : on divise par 3,6 pour passer de km/h à m/s ; on multiplie par 3,6 pour passer de m/s à km/h.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>⏱️ 1. Conversions de durées (Piège n°1 !)</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Minutes → Heures décimales :</strong> diviser par <strong>60</strong>.</li>
            <li><strong>Heures décimales → Minutes :</strong> multiplier la partie décimale par <strong>60</strong>.</li>
          </ul>
          <div class="method-formula" style="font-size:0.89rem;">15 min = 0,25 h &nbsp;•&nbsp; 30 min = 0,5 h &nbsp;•&nbsp; 45 min = 0,75 h</div>
          <div class="method-example"><strong>💡 Exemples :</strong> 2 h 15 min = <strong>2,25 h</strong> &nbsp;•&nbsp; 1,4 h = 1 h + 0,4 × 60 min = <strong>1 h 24 min</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🚀 2. Les 3 formules : Vitesse, Distance, Temps</h3>
          <div style="display:flex; align-items:center; justify-content:space-around; gap:10px; flex-wrap:wrap;">
            ${svgSpeedTriangle()}
            <div style="font-size:0.92rem; line-height:1.8;">
              <div>• <strong>Vitesse :</strong> v = ${frac('d', 't')}</div>
              <div>• <strong>Distance :</strong> d = v × t</div>
              <div>• <strong>Durée :</strong> t = ${frac('d', 'v')}</div>
            </div>
          </div>
          <div class="method-example"><strong>💡 Exemple :</strong> 180 km parcourus en 2 h 30 min (2,5 h) → v = ${frac('180', '2,5')} = <strong>72 km/h</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🔄 3. Convertir km/h ↔ m/s</h3>
          <p style="margin:0;">Facteur de passage : <strong>3,6</strong> (car 1 km = 1 000 m et 1 h = 3 600 s) :</p>
          <div class="method-formula" style="font-size:0.92rem;">
            <div><strong>km/h &nbsp;—[ ÷ 3,6 ]→&nbsp; m/s</strong></div>
            <div style="margin-top:4px;"><strong>m/s &nbsp;—[ × 3,6 ]→&nbsp; km/h</strong></div>
          </div>
          <div class="method-example"><strong>💡 Exemples :</strong> 36 km/h = 36 ÷ 3,6 = <strong>10 m/s</strong> &nbsp;•&nbsp; 20 m/s = 20 × 3,6 = <strong>72 km/h</strong>.</div>
        </div>

        <div class="method-card">
          <h3>⚡ 4. Autres grandeurs composées</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Débit :</strong> Q = ${frac('Volume', 'Temps')} (L/min) • <strong>Masse volumique :</strong> ρ = ${frac('Masse', 'Volume')} (g/cm³).</li>
            <li><strong>Énergie électrique :</strong> E = Puissance × Temps (kWh).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Un bloc de 270 g et de volume 100 cm³ a une masse volumique ρ = ${frac('270', '100')} = <strong>2,7 g/cm³</strong> (aluminium).</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashDurToDec() {
        const cases = [
          { txt: '1 h 30 min', ans: '1,5 h', det: '1 + 30 ÷ 60 = 1,5 h' },
          { txt: '2 h 15 min', ans: '2,25 h', det: '2 + 15 ÷ 60 = 2,25 h' },
          { txt: '45 min', ans: '0,75 h', det: '45 ÷ 60 = 0,75 h' },
          { txt: '1 h 12 min', ans: '1,2 h', det: '1 + 12 ÷ 60 = 1,2 h' },
          { txt: '2 h 45 min', ans: '2,75 h', det: '2 + 45 ÷ 60 = 2,75 h' },
          { txt: '20 min', ans: frac('1', '3') + ' h', det: '20 ÷ 60 = 1/3 h' }
        ];
        const c = pick(cases);
        return {
          category: 'Conversion de durée',
          question: `Convertis en heures : <strong>${c.txt}</strong>`,
          answer: c.ans,
          detail: c.det
        };
      },
      function flashDecToHM() {
        const cases = [
          { txt: '1,5 h', ans: '1 h 30 min', det: '0,5 × 60 = 30 min' },
          { txt: '2,25 h', ans: '2 h 15 min', det: '0,25 × 60 = 15 min' },
          { txt: '1,75 h', ans: '1 h 45 min', det: '0,75 × 60 = 45 min' },
          { txt: '0,4 h', ans: '24 min', det: '0,4 × 60 = 24 min' },
          { txt: '1,2 h', ans: '1 h 12 min', det: '0,2 × 60 = 12 min' }
        ];
        const c = pick(cases);
        return {
          category: 'Heures décimales → h min',
          question: `Convertis en heures et minutes : <strong>${c.txt}</strong>`,
          answer: c.ans,
          detail: c.det
        };
      },
      function flashSpeedMental() {
        const cases = [
          { d: '120 km', t: '2 h', ans: '60 km/h', det: '120 ÷ 2 = 60 km/h' },
          { d: '150 km', t: '1 h 30 min', ans: '100 km/h', det: '150 ÷ 1,5 = 100 km/h' },
          { d: '45 km', t: '30 min', ans: '90 km/h', det: '45 ÷ 0,5 = 90 km/h' },
          { d: '240 km', t: '3 h', ans: '80 km/h', det: '240 ÷ 3 = 80 km/h' },
          { d: '20 km', t: '15 min', ans: '80 km/h', det: '20 ÷ 0,25 = 80 km/h' }
        ];
        const c = pick(cases);
        return {
          category: 'Vitesse moyenne',
          question: `Une voiture parcourt <strong>${c.d}</strong> en <strong>${c.t}</strong>.<br>Quelle est sa vitesse moyenne ?`,
          answer: c.ans,
          detail: c.det
        };
      },
      function flashDistMental() {
        const cases = [
          { v: '80 km/h', t: '1 h 30 min', ans: '120 km', det: '80 × 1,5 = 120 km' },
          { v: '90 km/h', t: '20 min', ans: '30 km', det: '90 × (1/3) = 30 km' },
          { v: '60 km/h', t: '2 h 15 min', ans: '135 km', det: '60 × 2,25 = 135 km' },
          { v: '100 km/h', t: '45 min', ans: '75 km', det: '100 × 0,75 = 75 km' }
        ];
        const c = pick(cases);
        return {
          category: 'Calcul de distance',
          question: `Un véhicule roule à <strong>${c.v}</strong> pendant <strong>${c.t}</strong>.<br>Quelle distance parcourt-il ?`,
          answer: c.ans,
          detail: c.det
        };
      },
      function flashKmhMs() {
        const pairs = [[36, 10], [54, 15], [72, 20], [90, 25], [108, 30]];
        const [kmh, ms] = pick(pairs);
        if (Math.random() < 0.5) {
          return {
            category: 'Conversion km/h → m/s',
            question: `Convertis <strong>${kmh} km/h</strong> en <strong>m/s</strong>.`,
            answer: `${ms} m/s`,
            detail: `${kmh} ÷ 3,6 = ${ms} m/s`
          };
        }
        return {
          category: 'Conversion m/s → km/h',
          question: `Convertis <strong>${ms} m/s</strong> en <strong>km/h</strong>.`,
          answer: `${kmh} km/h`,
          detail: `${ms} × 3,6 = ${kmh} km/h`
        };
      }
      ,
      function flashTimeMental() {
        const cfg = pick([
          { d: 180, v: 60, t: '3 h' }, { d: 150, v: 100, t: '1 h 30 min (1,5 h)' },
          { d: 45, v: 90, t: '30 min (0,5 h)' }, { d: 120, v: 80, t: '1 h 30 min (1,5 h)' },
          { d: 210, v: 70, t: '3 h' }
        ]);
        return {
          category: 'Durée mentale (t = d ÷ v)',
          question: `Combien de temps faut-il pour parcourir <strong>${cfg.d} km</strong> à la vitesse moyenne de <strong>${cfg.v} km/h</strong> ?`,
          answer: cfg.t,
          detail: `t = ${frac(String(cfg.d), String(cfg.v))} = ${cfg.t}.`
        };
      },
      function flashEnergyKwh() {
        const p = pick([2, 3, 4, 5, 7]), h = pick([2, 3, 4, 5]);
        return {
          category: 'Énergie électrique (kWh)',
          question: `Un appareil d'une puissance de <strong>${p} kW</strong> fonctionne pendant <strong>${h} heures</strong>.<br>Quelle énergie (en kWh) consomme-t-il ?`,
          answer: `${p * h} kWh`,
          detail: `E = Puissance × Durée = ${p} × ${h} = ${p * h} kWh.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch14_arithmetique.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 14 : ARITHMÉTIQUE & NOMBRES PREMIERS (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  function primeFactors(n) {
    const res = [];
    let d = 2, x = n;
    while (d * d <= x) {
      while (x % d === 0) { res.push(d); x = Math.floor(x / d); }
      d++;
    }
    if (x > 1) res.push(x);
    return res;
  }

  function listDivisors(n) {
    const divs = [];
    for (let i = 1; i <= n; i++) if (n % i === 0) divs.push(i);
    return divs;
  }

  window.registerChapter({
    id: 'arithmetique',
    tag: 'Chapitre 14',
    title: 'Arithmétique & Nombres premiers',
    fullTitle: 'Chapitre 14 : Arithmétique & Nombres premiers',
    description: '3 feuilles • 18 exercices : Divisibilité, Nombres premiers, Décomposition, Fractions irréductibles, Carrelage (PGCD), PPCM & Preuves littérales.',
    pronoteChapter: 'Nombres et calculs — Arithmétique, divisibilité et nombres premiers',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Divisibilité : un entier a est divisible par b si le reste de la division euclidienne de a par b est nul (a = b × q)."];
      if (notionsArr.some(n => n.toLowerCase().includes('critère'))) {
        lines.push("• Critères de divisibilité : par 2 (pair), par 5 (finit par 0 ou 5), par 10 (finit par 0), par 3 ou 9 (somme des chiffres divisible par 3 ou 9).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('premier') || n.toLowerCase().includes('décomposition'))) {
        lines.push("• Nombre premier : entier qui possède exactement 2 diviseurs (1 et lui-même). Ex : 2, 3, 5, 7, 11, 13, 17, 19, 23, 29.");
        lines.push("• Décomposition en produit de facteurs premiers : permet de simplifier une fraction ou de résoudre des problèmes de partage.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>➗ 1. Multiple, Diviseur &amp; Division euclidienne</h3>
          <div class="method-formula" style="font-size:0.9rem;">Dividende = Diviseur × Quotient + Reste &nbsp;(Reste &lt; Diviseur)</div>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Si le reste vaut <strong>0</strong> : <em>Dividende</em> est un <strong>multiple</strong> du <em>Diviseur</em>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• <strong>42 = 6 × 7</strong> (reste 0) ⇒ 42 est multiple de 6 ; 6 divise 42.<br>• <strong>53 = 8 × 6 + 5</strong> (quotient 6, reste 5 &lt; 8).</div>
        </div>

        <div class="method-card">
          <h3>🔎 2. Critères de divisibilité</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Par 2 :</strong> chiffre des unités pair (0 ; 2 ; 4 ; 6 ; 8).</li>
            <li><strong>Par 5 :</strong> se termine par 0 ou 5 (par 10 : se termine par 0).</li>
            <li><strong>Par 3 (ou 9) :</strong> la <strong>somme des chiffres</strong> est divisible par 3 (ou 9).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple (234) :</strong> pair (÷2 ✓), somme = 2 + 3 + 4 = 9 (÷3 ✓ et ÷9 ✓), ne finit ni par 0 ni par 5 (÷5 ✗).</div>
        </div>

        <div class="method-card">
          <h3>⭐ 3. Nombres premiers (&lt; 30 à connaître)</h3>
          <p style="margin:0;">Un nombre premier admet <strong>exactement deux diviseurs</strong> : 1 et lui-même.</p>
          <div class="method-formula" style="font-size:0.92rem;">2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29</div>
          <div class="method-example"><strong>💡 Exemple :</strong> <strong>17</strong> est premier (diviseurs : 1 et 17), mais <strong>21 = 3 × 7</strong> ne l'est pas.</div>
          <div class="method-warn">⚠️ <strong>1 n'est pas premier</strong> et <strong>2 est le seul nombre premier pair</strong> !</div>
        </div>

        <div class="method-card">
          <h3>🧩 4. Décomposition &amp; Fraction irréductible</h3>
          <p style="margin:0;">On divise successivement par les nombres premiers (2, 3, 5, 7…) :</p>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• 60 = 2 × 2 × 3 × 5 = <strong>2² × 3 × 5</strong>.<br>• ${frac('42', '60')} = ${frac('2 × 3 × 7', '2 × 2 × 3 × 5')} = <strong>${frac('7', '10')}</strong> <em>(irréductible)</em>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashDivCrit() {
        const n = pick([126, 135, 204, 315, 420, 513, 702]);
        const d = pick([2, 3, 5, 9]);
        const ok = n % d === 0;
        const sumD = String(n).split('').reduce((s, c) => s + Number(c), 0);
        const det = (d === 3 || d === 9)
          ? `Somme des chiffres = ${sumD} → ${ok ? 'multiple' : 'non multiple'} de ${d}.`
          : `Chiffre des unités = ${n % 10} → ${ok ? 'oui' : 'non'}.`;
        return {
          category: 'Critères de divisibilité',
          question: `Le nombre <strong>${n}</strong> est-il divisible par <strong>${d}</strong> ?`,
          answer: ok ? 'OUI' : 'NON',
          detail: det
        };
      },
      function flashIsPrime() {
        const items = [
          { n: 17, ok: true, d: 'Diviseurs : 1 et 17 seulement.' },
          { n: 21, ok: false, d: '21 = 3 × 7 (non premier).' },
          { n: 23, ok: true, d: 'Diviseurs : 1 et 23 seulement.' },
          { n: 27, ok: false, d: '27 = 3 × 9 (non premier).' },
          { n: 29, ok: true, d: 'Diviseurs : 1 et 29 seulement.' },
          { n: 1, ok: false, d: '1 n’a qu’un seul diviseur (il en faut exactement 2).' },
          { n: 51, ok: false, d: '5 + 1 = 6, donc 51 = 3 × 17 (non premier).' }
        ];
        const it = pick(items);
        return {
          category: 'Nombres premiers',
          question: `Le nombre <strong>${it.n}</strong> est-il un <strong>nombre premier</strong> ?`,
          answer: it.ok ? 'OUI' : 'NON',
          detail: it.d
        };
      },
      function flashDecomp() {
        const n = pick([12, 18, 20, 24, 28, 30, 36, 45, 50]);
        const f = primeFactors(n);
        return {
          category: 'Décomposition en facteurs premiers',
          question: `Décompose <strong>${n}</strong> en produit de facteurs premiers.`,
          answer: f.join(' × '),
          detail: `${n} = ${f.join(' × ')}`
        };
      },
      function flashDivisors() {
        const n = pick([12, 16, 18, 20, 24]);
        const divs = listDivisors(n);
        return {
          category: 'Liste des diviseurs',
          question: `Combien de diviseurs possède le nombre <strong>${n}</strong> ?`,
          answer: `${divs.length} diviseurs`,
          detail: `Diviseurs de ${n} : ${divs.join(' ; ')}`
        };
      }
      ,
      function flashEuclDiv() {
        const b = pick([6, 7, 8, 9]), q = randInt(4, 9), r = randInt(1, b - 1);
        const a = b * q + r;
        return {
          category: 'Division euclidienne',
          question: `Dans la division euclidienne de <strong>${a}</strong> par <strong>${b}</strong>, quels sont le <strong>quotient</strong> et le <strong>reste</strong> ?`,
          answer: `Quotient = ${q} • Reste = ${r}`,
          detail: `${a} = ${b} × ${q} + ${r} (avec ${r} < ${b}).`
        };
      },
      function flashMultDivVocab() {
        const b = pick([4, 6, 7, 8, 9]), c = pick([5, 6, 7, 8]);
        const a = b * c;
        return {
          category: 'Multiple ou Diviseur ?',
          question: `Sachant que <strong>${a} = ${b} × ${c}</strong>, complète :<br>« ${a} est un …… de ${b}, et ${b} est un …… de ${a}. »`,
          answer: `multiple ; diviseur`,
          detail: `Le plus grand (${a}) est le multiple ; le plus petit (${b}) est le diviseur.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch15_triangles_egaux.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 15 : TRIANGLES ÉGAUX (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, sqrt, calcLine, fmtFr, randInt, pick } = window.MathTools;

  // SVG de deux triangles côte à côte pour les cas d'égalité
  function svgTwoTriangles({
    t1 = { A: 'A', B: 'B', C: 'C', ab: '5 cm', ac: '4 cm', bc: '6 cm', ang: '' },
    t2 = { A: 'D', B: 'E', C: 'F', ab: '5 cm', ac: '4 cm', bc: '6 cm', ang: '' },
    caption = ''
  }) {
    return `
      <div class="svg-box">
        <svg viewBox="0 0 320 132" width="310" height="128" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Deux triangles'}">
          <!-- Triangle 1 -->
          <polygon points="24,104 134,104 68,26" fill="#eef2ff" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
          <text x="15" y="114" font-size="12" font-weight="800" fill="#0f172a">${t1.A}</text>
          <text x="139" y="114" font-size="12" font-weight="800" fill="#0f172a">${t1.B}</text>
          <text x="68" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${t1.C}</text>
          ${t1.ab ? `<text x="79" y="120" text-anchor="middle" font-size="10.5" font-weight="700" fill="#15803d">${t1.ab}</text>` : ''}
          ${t1.ac ? `<text x="38" y="60" text-anchor="end" font-size="10.5" font-weight="700" fill="#4338ca">${t1.ac}</text>` : ''}
          ${t1.bc ? `<text x="108" y="60" text-anchor="start" font-size="10.5" font-weight="700" fill="#dc2626">${t1.bc}</text>` : ''}
          ${t1.ang ? `<text x="48" y="96" font-size="10.5" font-weight="800" fill="#d97706">${t1.ang}</text>` : ''}
          <!-- Triangle 2 (légèrement tourné / miroir visuel) -->
          <polygon points="186,104 296,104 252,26" fill="#f0fdf4" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
          <text x="177" y="114" font-size="12" font-weight="800" fill="#0f172a">${t2.A}</text>
          <text x="301" y="114" font-size="12" font-weight="800" fill="#0f172a">${t2.B}</text>
          <text x="252" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${t2.C}</text>
          ${t2.ab ? `<text x="241" y="120" text-anchor="middle" font-size="10.5" font-weight="700" fill="#15803d">${t2.ab}</text>` : ''}
          ${t2.ac ? `<text x="212" y="60" text-anchor="end" font-size="10.5" font-weight="700" fill="#dc2626">${t2.ac}</text>` : ''}
          ${t2.bc ? `<text x="282" y="60" text-anchor="start" font-size="10.5" font-weight="700" fill="#4338ca">${t2.bc}</text>` : ''}
          ${t2.ang ? `<text x="272" y="96" text-anchor="end" font-size="10.5" font-weight="800" fill="#d97706">${t2.ang}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'triangles-egaux',
    tag: 'Chapitre 15',
    title: 'Triangles égaux',
    fullTitle: 'Chapitre 15 : Triangles égaux',
    description: '3 feuilles • 18 exercices avec schémas SVG : Sommets homologues, Cas CCC / CAC / ACA, Piège CCA, Cerf-volant, Triangles rectangles & Brevet.',
    pronoteChapter: 'Espace et géométrie — Triangles égaux et cas d’égalité',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Définition : deux triangles sont égaux s'ils sont superposables (côtés deux à deux de même longueur et angles deux à deux de même mesure)."];
      lines.push("• Les 3 cas d'égalité : (1) 3 côtés égaux deux à deux (CCC) ; (2) 1 angle égal compris entre 2 côtés égaux (CAC) ; (3) 1 côté égal compris entre 2 angles égaux (ACA).");
      if (notionsArr.some(n => n.toLowerCase().includes('homologue') || n.toLowerCase().includes('démonstration'))) {
        lines.push("• Conséquence : si deux triangles sont égaux, alors leurs côtés homologues ont la même longueur et leurs angles homologues ont la même mesure.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>🔺 1. Définition &amp; Éléments homologues</h3>
          <p style="margin:0;">Deux triangles sont <strong>égaux</strong> s'ils sont <strong>superposables</strong>. Les sommets, côtés et angles qui se superposent sont <strong>homologues</strong>.</p>
          <div class="method-formula" style="font-size:0.9rem;">Triangles égaux ⇔ mêmes longueurs, mêmes angles, même aire</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si ABC et DEF sont égaux avec A↔D, B↔E, C↔F, alors <strong>AB = DE</strong> et <strong>Â = D̂</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📏 2. Cas n°1 : Côté – Côté – Côté (CCC)</h3>
          <p style="margin:0;">Si deux triangles ont leurs <strong>trois côtés deux à deux de même longueur</strong>, alors ils sont égaux.</p>
          <div class="method-formula" style="font-size:0.9rem;">AB = DE &nbsp;•&nbsp; BC = EF &nbsp;•&nbsp; AC = DF</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Un triangle de côtés 4 cm, 5 cm, 6 cm et un autre de côtés 6 cm, 4 cm, 5 cm sont <strong>égaux (CCC)</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📐 3. Cas n°2 (CAC) &amp; Cas n°3 (ACA)</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>CAC :</strong> un <strong>angle égal compris entre</strong> deux côtés égaux.</li>
            <li><strong>ACA :</strong> un <strong>côté égal compris entre</strong> deux angles égaux.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple (CAC) :</strong> AB = DE = 5 cm, AC = DF = 7 cm et Â = D̂ = 40° ⇒ triangles égaux.</div>
          <div class="method-warn">⚠️ Avoir les <strong>3 mêmes angles (AAA)</strong> ne suffit PAS !</div>
        </div>

        <div class="method-card">
          <h3>✍️ 4. Comment rédiger une preuve ?</h3>
          <ol style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Citer les <strong>3 égalités</strong> (données ou codage).</li>
            <li>Conclure que les triangles sont <strong>égaux</strong> (préciser CCC, CAC ou ACA).</li>
            <li>En déduire l'égalité du côté ou de l'angle homologue.</li>
          </ol>
          <div class="method-example"><strong>💡 Exemple :</strong> « AB = DE, AC = DF et Â = D̂ donc ABC et DEF sont égaux (CAC). Par suite, leurs côtés homologues <strong>BC et EF sont égaux</strong>. »</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashCase() {
        const items = [
          { q: 'AB = DE = 5 cm, BC = EF = 7 cm et AC = DF = 8 cm.', a: 'OUI (Cas 1 : CCC)', d: '3 côtés deux à deux de même longueur.' },
          { q: 'AB = DE = 6 cm, AC = DF = 4 cm et angle Â = angle D̂ = 50°.', a: 'OUI (Cas 2 : CAC)', d: '1 angle égal compris entre 2 côtés égaux.' },
          { q: 'BC = EF = 8 cm, angle B̂ = angle Ê = 40° et angle Ĉ = angle F̂ = 70°.', a: 'OUI (Cas 3 : ACA)', d: '1 côté égal compris entre 2 angles égaux.' },
          { q: 'Angle Â = D̂ = 50°, B̂ = Ê = 60° et Ĉ = F̂ = 70° (aucune longueur connue).', a: 'NON (insuffisant)', d: '3 angles égaux donnent des triangles semblables, pas forcément égaux !' }
        ];
        const it = pick(items);
        return {
          category: 'Cas d’égalité des triangles',
          question: `Les triangles ABC et DEF sont-ils forcément égaux ?<br><strong>${it.q}</strong>`,
          answer: it.a,
          detail: it.d
        };
      },
      function flashThirdAngle() {
        const a = randInt(35, 75), b = randInt(35, 75);
        const c = 180 - a - b;
        return {
          category: 'Somme des angles (180°)',
          question: `Dans un triangle ABC, Â = <strong>${a}°</strong> et B̂ = <strong>${b}°</strong>.<br>Combien mesure le 3<sup>e</sup> angle Ĉ ?`,
          answer: `${c}°`,
          detail: `180° − (${a}° + ${b}°) = ${c}°`
        };
      },
      function flashHomologue() {
        const len = randInt(4, 12);
        return {
          category: 'Côtés homologues',
          question: `ABC et MNP sont deux triangles égaux tels que A↔M, B↔N et C↔P.<br>Si <strong>BC = ${len} cm</strong>, quel segment de MNP mesure aussi ${len} cm ?`,
          answer: `[NP]`,
          detail: `B correspond à N et C correspond à P, donc NP = BC = ${len} cm.`
        };
      }
      ,
      function flashTrapAAA() {
        return {
          category: 'Piège AAA',
          question: `Deux triangles ont leurs <strong>trois angles deux à deux égaux</strong> (40°, 60° et 80°).<br>Peut-on affirmer qu'ils sont forcément <strong>égaux</strong> ?`,
          answer: 'NON (ils peuvent être de tailles différentes)',
          detail: `AAA ne garantit pas les mêmes longueurs : il faut au moins une longueur égale (CCC, CAC ou ACA).`
        };
      },
      function flashIsoAngles() {
        const top = pick([40, 50, 60, 70, 80, 100]);
        const base = (180 - top) / 2;
        return {
          category: 'Triangle isocèle',
          question: `ABC est isocèle en A avec <strong>Â = ${top}°</strong>.<br>Combien mesure chacun des deux angles à la base (B̂ et Ĉ) ?`,
          answer: `${base}°`,
          detail: `(180° − ${top}°) ÷ 2 = ${180 - top}° ÷ 2 = ${base}°.`
        };
      },
      function flashPerimHomologue() {
        const a = randInt(4, 7), b = randInt(5, 8), c = randInt(6, 9);
        return {
          category: 'Conservation périmètre',
          question: `ABC et DEF sont deux triangles <strong>égaux</strong>. Les côtés de ABC mesurent <strong>${a} cm</strong>, <strong>${b} cm</strong> et <strong>${c} cm</strong>.<br>Quel est le périmètre de DEF ?`,
          answer: `${a + b + c} cm`,
          detail: `Deux triangles égaux sont superposables : ils ont les mêmes longueurs et le même périmètre (${a} + ${b} + ${c} = ${a + b + c} cm).`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch16_notion_fonction.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 16 : NOTION DE FONCTION (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick } = window.MathTools;

  // SVG graphique générique lisible avec courbe / ligne brisée et grille
  function svgFuncGraph({ xLabels, yTicks, yMax, pts, xTitle = 'x', yTitle = 'y', caption = '' }) {
    const W = 285, H = 174, ox = 42, oy = 136, plotW = 220, plotH = 112;
    const nX = xLabels.length - 1;
    const px = (idx) => ox + (idx * plotW) / nX;
    const py = (val) => oy - (val * plotH) / yMax;

    let grid = '';
    yTicks.forEach(v => {
      const y = py(v);
      grid += `<line x1="${ox}" y1="${y.toFixed(1)}" x2="${ox + plotW}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<text x="${ox - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">${v}</text>`;
    });
    xLabels.forEach((lbl, i) => {
      const x = px(i);
      grid += `<line x1="${x.toFixed(1)}" y1="${oy - plotH}" x2="${x.toFixed(1)}" y2="${oy}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<text x="${x.toFixed(1)}" y="${oy + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">${lbl}</text>`;
    });

    const polyStr = pts.map(([xi, yv]) => `${px(xi).toFixed(1)},${py(yv).toFixed(1)}`).join(' ');
    const dots = pts.map(([xi, yv]) => `<circle cx="${px(xi).toFixed(1)}" cy="${py(yv).toFixed(1)}" r="3.6" fill="#dc2626"/>`).join('');

    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Graphique'}">
          ${grid}
          <line x1="${ox}" y1="${oy - plotH - 6}" x2="${ox}" y2="${oy}" stroke="#1e293b" stroke-width="1.8"/>
          <line x1="${ox}" y1="${oy}" x2="${ox + plotW + 8}" y2="${oy}" stroke="#1e293b" stroke-width="1.8"/>
          <polyline points="${polyStr}" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linejoin="round"/>
          ${dots}
          <text x="6" y="14" font-size="9.5" font-weight="800" fill="#0f172a">${yTitle}</text>
          <text x="${ox + plotW + 4}" y="${oy + 28}" text-anchor="end" font-size="9.5" font-weight="800" fill="#0f172a">${xTitle}</text>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'notion-fonction',
    tag: 'Chapitre 16',
    title: 'Notion de fonction',
    fullTitle: 'Chapitre 16 : Notion de fonction (Dépendance de 2 grandeurs)',
    description: '3 feuilles • 18 exercices avec graphiques SVG : Tableaux, Formules, Images & antécédents, Géométrie variable & Tâches complexes (Brevet).',
    pronoteChapter: 'Organisation et gestion de données — Notion de fonction (dépendance de deux grandeurs)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Dépendance de deux grandeurs : lorsqu'une grandeur y dépend d'une grandeur x, on peut représenter cette relation par un tableau de valeurs, une formule ou un graphique."];
      lines.push("• Lecture graphique : l'axe horizontal est l'axe des abscisses (x, valeur de départ) et l'axe vertical est l'axe des ordonnées (y, valeur obtenue).");
      if (notionsArr.some(n => n.toLowerCase().includes('proportionnalité'))) {
        lines.push("• Situation de proportionnalité : son graphique est une droite qui passe par l'origine (0 ; 0).");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>⚙️ 1. Qu'est-ce qu'une fonction ?</h3>
          <p style="margin:0;">Une <strong>fonction</strong> associe à chaque nombre de départ <strong>x</strong> un <strong>unique</strong> nombre d'arrivée <strong>y = f(x)</strong> (son <em>image</em>).</p>
          <div class="method-formula">x &nbsp;—[ Programme / Formule ]→&nbsp; f(x)</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Pour f(x) = 2x + 3 : l'image de 4 est f(4) = 2 × 4 + 3 = <strong>11</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📋 2. Les 3 façons de décrire une dépendance</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Un tableau de valeurs</strong> (ligne x et ligne f(x)).</li>
            <li><strong>Une formule</strong> littérale • <strong>Un graphique</strong> dans un repère.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple (Cinéma : 5 € la carte + 3 € / film) :</strong><br>Formule : <strong>Prix(x) = 3x + 5</strong> → Pour x = 4 films : <strong>17 €</strong> (point (4 ; 17)).</div>
        </div>

        <div class="method-card">
          <h3>📈 3. Bien lire un graphique (Axes)</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Axe horizontal (abscisses) :</strong> grandeur de départ <strong>x</strong> (antécédent).</li>
            <li><strong>Axe vertical (ordonnées) :</strong> grandeur obtenue <strong>y</strong> (image).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Si la courbe passe par le point <strong>(3 ; 12)</strong>, l'image de 3 est <strong>12</strong> et un antécédent de 12 est <strong>3</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📐 4. Reconnaître la proportionnalité</h3>
          <p style="margin:0;">Deux grandeurs sont <strong>proportionnelles</strong> si et seulement si les points du graphique sont <strong>alignés avec l'origine (0 ; 0)</strong>.</p>
          <div class="method-formula" style="font-size:0.89rem;">Droite passant par (0 ; 0) ⇔ Proportionnalité</div>
          <div class="method-example"><strong>💡 Exemple :</strong> f(x) = 3x passe par (0 ; 0) → <strong>proportionnel</strong>. Mais g(x) = 3x + 5 passe par (0 ; 5) → <strong>non proportionnel</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashFormula() {
        const a = pick([2, 3, 4, 5]), b = pick([1, 2, 3, 5, -2]);
        const x = randInt(2, 6);
        const res = a * x + b;
        const bStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
        return {
          category: 'Calcul avec une formule',
          question: `On considère la formule <strong>y = ${a}x ${bStr}</strong>.<br>Quelle est la valeur de <strong>y</strong> pour <strong>x = ${x}</strong> ?`,
          answer: String(res),
          detail: `${a} × ${x} ${bStr} = ${res}`
        };
      },
      function flashSquareFunc() {
        const x = randInt(2, 9);
        return {
          category: 'Aire d’un carré en fonction du côté',
          question: `L'aire d'un carré de côté <em>c</em> est donnée par <strong>A = c²</strong>.<br>Quelle est l'aire pour <strong>c = ${x} cm</strong> ?`,
          answer: `${x * x} cm²`,
          detail: `${x}² = ${x * x} cm²`
        };
      },
      function flashPropGraph() {
        const items = [
          { q: 'Une droite qui passe par l’origine (0 ; 0).', a: 'OUI (proportionnel)', d: 'C’est la caractérisation graphique de la proportionnalité.' },
          { q: 'Une droite qui coupe l’axe vertical à 5 (ne passe pas par 0).', a: 'NON', d: 'Ne passe pas par l’origine (0 ; 0).' },
          { q: 'Une courbe qui monte de plus en plus vite (parabole).', a: 'NON', d: 'Les points ne sont pas alignés.' }
        ];
        const it = pick(items);
        return {
          category: 'Graphique & Proportionnalité',
          question: `Ce graphique représente-t-il une situation de proportionnalité ?<br><strong>${it.q}</strong>`,
          answer: it.a,
          detail: it.d
        };
      }
      ,
      function flashAntecedent() {
        const a = pick([2, 3, 4, 5]), b = pick([1, 2, 3, 4]), x = randInt(2, 7);
        const y = a * x + b;
        return {
          category: 'Trouver x (antécédent)',
          question: `On donne la formule <strong>f(${xVar()}) = ${a}${xVar()} + ${b}</strong>.<br>Quelle valeur de <strong>${xVar()}</strong> donne pour image <strong>${y}</strong> ?`,
          answer: `${xVar()} = ${x}`,
          detail: `${a}${xVar()} + ${b} = ${y} ⇒ ${a}${xVar()} = ${y - b} ⇒ ${xVar()} = ${x}.`
        };
      },
      function flashTableRead() {
        const xs = [0, 2, 5, 8];
        const ys = [3, 7, 13, 19];
        const idx = pick([1, 2, 3]);
        return {
          category: 'Lecture de tableau',
          question: `Tableau : x = 0 ; 2 ; 5 ; 8 → f(x) = 3 ; 7 ; 13 ; 19.<br>Quelle est l'<strong>image</strong> de <strong>${xs[idx]}</strong> ?`,
          answer: String(ys[idx]),
          detail: `En lisant sous x = ${xs[idx]}, on trouve f(${xs[idx]}) = ${ys[idx]}.`
        };
      },
      function flashAffineZero() {
        const a = pick([2, 3, 4, 5]), b = randInt(2, 9);
        return {
          category: 'Image de 0',
          question: `Soit <strong>f(${xVar()}) = ${a}${xVar()} + ${b}</strong>.<br>Calcule <strong>f(0)</strong>. Le graphique passe-t-il par l'origine (0 ; 0) ?`,
          answer: `f(0) = ${b} • Non`,
          detail: `f(0) = ${a} × 0 + ${b} = ${b} ≠ 0 : la droite passe par (0 ; ${b}) et non par (0 ; 0).`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch17_milieux_cercle_circonscrit.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 17 : DROITE DES MILIEUX & CERCLE CIRCONSCRIT (4e — BO 2026)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, sqrt, calcLine, fmtFr, randInt, pick } = window.MathTools;

  // SVG Triangle ABC avec droite des milieux (IJ) et codages de milieux
  function svgMidlineTri({
    lblA = 'A', lblB = 'B', lblC = 'C', lblI = 'I', lblJ = 'J',
    sideBC = '', sideIJ = '', showTicksI = true, showTicksJ = true,
    showPar = false, caption = ''
  }) {
    // A=(115, 22), B=(34, 132), C=(206, 132) -> I=(74.5, 77), J=(160.5, 77)
    const ticksI = showTicksI ? `
      <line x1="90" y1="47" x2="100" y2="53" stroke="#15803d" stroke-width="2"/>
      <line x1="50" y1="102" x2="60" y2="108" stroke="#15803d" stroke-width="2"/>` : '';
    const ticksJ = showTicksJ ? `
      <line x1="133" y1="53" x2="143" y2="47" stroke="#4338ca" stroke-width="2"/>
      <line x1="136" y1="57" x2="146" y2="51" stroke="#4338ca" stroke-width="2"/>
      <line x1="179" y1="108" x2="189" y2="102" stroke="#4338ca" stroke-width="2"/>
      <line x1="182" y1="112" x2="192" y2="106" stroke="#4338ca" stroke-width="2"/>` : '';
    const parMarks = showPar ? `
      <text x="118" y="73" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">//</text>
      <text x="118" y="128" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">//</text>` : '';

    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 158" width="234" height="154" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Triangle et droite des milieux'}">
          <polygon points="115,22 34,132 206,132" fill="#eef2ff" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <line x1="74.5" y1="77" x2="160.5" y2="77" stroke="#dc2626" stroke-width="2.3"/>
          <circle cx="74.5" cy="77" r="3.4" fill="#dc2626"/>
          <circle cx="160.5" cy="77" r="3.4" fill="#dc2626"/>
          ${ticksI}
          ${ticksJ}
          ${parMarks}
          <text x="115" y="14" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblA}</text>
          <text x="23" y="140" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblB}</text>
          <text x="217" y="140" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblC}</text>
          <text x="62" y="78" text-anchor="end" font-size="12.5" font-weight="800" fill="#dc2626">${lblI}</text>
          <text x="172" y="78" text-anchor="start" font-size="12.5" font-weight="800" fill="#dc2626">${lblJ}</text>
          ${sideIJ ? `<text x="118" y="69" text-anchor="middle" font-size="11.5" font-weight="800" fill="#dc2626">${sideIJ}</text>` : ''}
          ${sideBC ? `<text x="120" y="149" text-anchor="middle" font-size="11.5" font-weight="800" fill="#15803d">${sideBC}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG Cercle circonscrit / Demi-cercle de diamètre [AB] avec triangle rectangle ABC
  function svgSemiCircleTri({
    lblA = 'A', lblB = 'B', lblC = 'C', lblO = 'O',
    dLbl = '', rLbl = '', showRightAngle = false, showMedian = false, caption = ''
  }) {
    // Centre O=(118, 92), rayon R=66 -> A=(52, 92), B=(184, 92), C=(96, 30) (approx sur cercle: dx=-22, dy=-62.2 -> r=66)
    const cx = 118, cy = 92, r = 66;
    const ax = cx - r, ay = cy, bx = cx + r, by = cy;
    const px = 86, py = 34; // (-32)^2 + (-58)^2 = 1024 + 3364 = 4388 ≈ 66.2²
    const medSvg = showMedian ? `
      <line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#15803d" stroke-width="2" stroke-dasharray="4,3"/>
      <line x1="82" y1="87" x2="82" y2="97" stroke="#15803d" stroke-width="2"/>
      <line x1="151" y1="87" x2="151" y2="97" stroke="#15803d" stroke-width="2"/>
      <line x1="97" y1="66" x2="107" y2="60" stroke="#15803d" stroke-width="2"/>` : '';
    const raSvg = showRightAngle ? `
      <path d="M 79,46 L 91,53 L 98,41" fill="none" stroke="#dc2626" stroke-width="2"/>` : '';

    return `
      <div class="svg-box">
        <svg viewBox="0 0 236 168" width="228" height="162" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Cercle circonscrit au triangle rectangle'}">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4,3"/>
          <path d="M ${ax},${ay} A ${r},${r} 0 0,1 ${bx},${by}" fill="rgba(79,70,229,0.06)" stroke="#4f46e5" stroke-width="2"/>
          <polygon points="${ax},${ay} ${bx},${by} ${px},${py}" fill="rgba(79,70,229,0.12)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          ${medSvg}
          ${raSvg}
          <circle cx="${cx}" cy="${cy}" r="3.4" fill="#dc2626"/>
          <text x="${ax - 10}" y="${ay + 4}" text-anchor="end" font-size="13" font-weight="800" fill="#0f172a">${lblA}</text>
          <text x="${bx + 10}" y="${by + 4}" text-anchor="start" font-size="13" font-weight="800" fill="#0f172a">${lblB}</text>
          <text x="${px - 4}" y="${py - 8}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblC}</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="12" font-weight="800" fill="#dc2626">${lblO}</text>
          ${dLbl ? `<text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#4338ca">${dLbl}</text>` : ''}
          ${rLbl ? `<text x="114" y="61" text-anchor="start" font-size="11.5" font-weight="800" fill="#15803d">${rLbl}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG Exemple officiel du BO 2026 : A, B, C alignés et BA = BC = BD -> ADC rectangle en D
  function svgBoMedianRight() {
    // A=(28, 120), B=(118, 120), C=(208, 120), D=(86, 36) -> dist(B,D) ≈ 90 = AB = BC
    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 144" width="236" height="142" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Triangle ADC avec BA = BC = BD">
          <polygon points="28,120 208,120 86,36" fill="#eef2ff" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <line x1="118" y1="120" x2="86" y2="36" stroke="#dc2626" stroke-width="2"/>
          <!-- Codages doubles sur BA, BC, BD -->
          <line x1="70" y1="115" x2="70" y2="125" stroke="#dc2626" stroke-width="2"/>
          <line x1="75" y1="115" x2="75" y2="125" stroke="#dc2626" stroke-width="2"/>
          <line x1="160" y1="115" x2="160" y2="125" stroke="#dc2626" stroke-width="2"/>
          <line x1="165" y1="115" x2="165" y2="125" stroke="#dc2626" stroke-width="2"/>
          <line x1="97" y1="80" x2="107" y2="75" stroke="#dc2626" stroke-width="2"/>
          <line x1="99" y1="85" x2="109" y2="80" stroke="#dc2626" stroke-width="2"/>
          <circle cx="118" cy="120" r="3" fill="#dc2626"/>
          <text x="20" y="132" font-size="12.5" font-weight="800" fill="#0f172a">A</text>
          <text x="118" y="136" text-anchor="middle" font-size="12.5" font-weight="800" fill="#dc2626">B</text>
          <text x="213" y="132" font-size="12.5" font-weight="800" fill="#0f172a">C</text>
          <text x="84" y="26" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">D</text>
        </svg>
        <div class="svg-caption">A, B, C alignés et BA = BC = BD</div>
      </div>`;
  }

  window.registerChapter({
    id: 'milieux-cercle-circonscrit',
    tag: 'Chapitre 17',
    title: 'Milieux & Cercle circonscrit',
    fullTitle: 'Chapitre 17 : Droite des milieux & Cercle circonscrit',
    description: '3 feuilles • 18 exercices avec schémas SVG (BO 2026) : Droite des milieux, Trapèze IJCB, Cercle circonscrit & Pythagore, Centre à l’équerre & Points cocycliques.',
    pronoteChapter: 'Espace et géométrie — Droite des milieux et cercle circonscrit au triangle rectangle',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = [];
      if (notionsArr.some(n => n.toLowerCase().includes('milieu') || n.toLowerCase().includes('varignon'))) {
        lines.push("• Droite des milieux (3 théorèmes) : dans un triangle, la droite passant par les milieux de 2 côtés est parallèle au 3e côté, et le segment mesure la moitié du 3e côté. Réciproquement, une parallèle passant par le milieu d'un côté coupe le 3e côté en son milieu.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('cercle') || n.toLowerCase().includes('médiane') || n.toLowerCase().includes('rectangle'))) {
        lines.push("• Cercle circonscrit au triangle rectangle : le centre du cercle circonscrit est le milieu de l'hypoténuse, et la médiane issue de l'angle droit mesure la moitié de l'hypoténuse.");
        lines.push("• Réciproque (demi-cercle) : si un triangle est inscrit dans un cercle ayant pour diamètre l'un de ses côtés, alors ce triangle est rectangle.");
      }
      return lines.length ? lines.join('\n') : "• Mobilisation des propriétés de la droite des milieux et du cercle circonscrit au triangle rectangle.";
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>📐 1. Droite des milieux — Parallélisme &amp; Longueur</h3>
          <p style="margin:0;">Dans un triangle ABC, si <strong>I</strong> est le milieu de [AB] et <strong>J</strong> le milieu de [AC], alors :</p>
          <div class="method-formula" style="font-size:0.94rem;">(IJ) // (BC) &nbsp;&nbsp;et&nbsp;&nbsp; IJ = ${frac('BC', '2')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si BC = 10 cm, alors (IJ) // (BC) et IJ = ${frac('10', '2')} = <strong>5 cm</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🎯 2. Troisième théorème (Montrer un milieu)</h3>
          <p style="margin:0;">Dans un triangle ABC, si une droite passe par le <strong>milieu I de [AB]</strong> et est <strong>parallèle à (BC)</strong>, alors :</p>
          <div class="method-formula" style="font-size:0.9rem;">elle coupe le 3<sup>e</sup> côté [AC] en son milieu J !</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si AC = 8 cm et que la parallèle à (BC) passant par le milieu I coupe [AC] en J, alors J est le milieu de [AC] et <strong>AJ = 4 cm</strong>.</div>
        </div>

        <div class="method-card">
          <h3>⭕ 3. Cercle circonscrit d’un triangle rectangle</h3>
          <p style="margin:0;">Si un triangle ABC est <strong>rectangle en C</strong>, alors :</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>le centre <strong>O</strong> du cercle circonscrit est le <strong>milieu de l'hypoténuse [AB]</strong> ;</li>
            <li>le rayon vaut <strong>OA = OB = OC = ${frac('AB', '2')}</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Si ABC est rectangle en C avec AB = 12 cm, la médiane issue de C vaut OC = ${frac('12', '2')} = <strong>6 cm</strong>.</div>
        </div>

        <div class="method-card">
          <h3>✅ 4. Démontrer qu’un triangle est rectangle</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Demi-cercle :</strong> si C est sur le cercle de diamètre [AB], alors ABC est <strong>rectangle en C</strong>.</li>
            <li><strong>Médiane :</strong> si O milieu de [AB] et <strong>OC = OA = OB</strong>, alors ABC est <strong>rectangle en C</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Un cercle de diamètre [AB] = 10 cm et un point M sur ce cercle ⇒ <strong>AMB est rectangle en M</strong> (permet de tracer un rectangle sans équerre !).</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashMidLen() {
        const bc = pick([6, 8, 10, 12, 14, 15, 18, 22]);
        return {
          category: 'Droite des milieux',
          question: `Dans un triangle ABC, I est le milieu de [AB] et J est le milieu de [AC].<br>Si <strong>BC = ${bc} cm</strong>, combien mesure <strong>IJ</strong> ?`,
          answer: `${fmtFr(bc / 2)} cm`,
          detail: `IJ = ${frac('BC', '2')} = ${frac(String(bc), '2')} = ${fmtFr(bc / 2)} cm`
        };
      },
      function flashMidDouble() {
        const ij = pick([2.5, 3, 3.5, 4, 4.5, 5.5, 6, 7]);
        return {
          category: 'Droite des milieux (inverse)',
          question: `Dans un triangle ABC, I est le milieu de [AB] et J est le milieu de [AC].<br>Si <strong>IJ = ${fmtFr(ij)} cm</strong>, combien mesure <strong>BC</strong> ?`,
          answer: `${fmtFr(ij * 2)} cm`,
          detail: `BC = 2 × IJ = 2 × ${fmtFr(ij)} = ${fmtFr(ij * 2)} cm`
        };
      },
      function flashCircRadius() {
        const hyp = pick([6, 8, 10, 12, 13, 15, 16]);
        return {
          category: 'Cercle circonscrit',
          question: `Un triangle ABC est rectangle en A et son hypoténuse mesure <strong>BC = ${hyp} cm</strong>.<br>Quel est le <strong>rayon</strong> de son cercle circonscrit ?`,
          answer: `${fmtFr(hyp / 2)} cm`,
          detail: `Le diamètre est l'hypoténuse BC, donc R = ${frac(String(hyp), '2')} = ${fmtFr(hyp / 2)} cm.`
        };
      },
      function flashSemiCircle() {
        return {
          category: 'Inscription dans un demi-cercle',
          question: `Un point M appartient au cercle de diamètre <strong>[EF]</strong> (M ≠ E et M ≠ F).<br>Quelle est la nature du triangle <strong>EMF</strong> ?`,
          answer: `Rectangle en M`,
          detail: `Un triangle inscrit dans un demi-cercle de diamètre [EF] est rectangle au sommet M.`
        };
      }
      ,
      function flashMidPerim() {
        const p = pick([18, 22, 24, 28, 30, 36]);
        return {
          category: 'Triangle des milieux',
          question: `Le triangle ABC a un périmètre de <strong>${p} cm</strong>. I, J et K sont les milieux des 3 côtés.<br>Quel est le périmètre du triangle <strong>IJK</strong> ?`,
          answer: `${p / 2} cm`,
          detail: `Chaque côté de IJK mesure la moitié du côté opposé de ABC : P(IJK) = ${p} ÷ 2 = ${p / 2} cm.`
        };
      },
      function flashMedianeHyp() {
        const hyp = pick([8, 10, 12, 14, 16, 18]);
        return {
          category: 'Médiane & Angle droit',
          question: `ABC est rectangle en C avec <strong>AB = ${hyp} cm</strong>. O est le milieu de l'hypoténuse [AB].<br>Combien mesure la médiane <strong>OC</strong> ?`,
          answer: `${hyp / 2} cm`,
          detail: `O est le centre du cercle circonscrit : OC = OA = OB = ${frac(String(hyp), '2')} = ${hyp / 2} cm.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch18_pensee_informatique_scratch.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 18 : PENSÉE INFORMATIQUE / SCRATCH (4e — BO 2026)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick } = window.MathTools;

  // Rendu visuel fidèle de blocs Scratch 3.0 (compatible vidéoprojection ET export PDF)
  const SCRATCH_COLORS = {
    event:   { bg: '#eab308', bd: '#ca8a04', fg: '#ffffff' },
    motion:  { bg: '#3b82f6', bd: '#2563eb', fg: '#ffffff' },
    looks:   { bg: '#9333ea', bd: '#7e22ce', fg: '#ffffff' },
    sensing: { bg: '#06b6d4', bd: '#0891b2', fg: '#ffffff' },
    control: { bg: '#f97316', bd: '#ea580c', fg: '#ffffff' },
    var:     { bg: '#ea580c', bd: '#c2410c', fg: '#ffffff' },
    pen:     { bg: '#0d9488', bd: '#0f766e', fg: '#ffffff' }
  };

  const sPill = (txt, bg = '#ffffff', fg = '#0f172a') =>
    `<span style="display:inline-block; background:${bg}; color:${fg}; padding:1px 7px; border-radius:999px; font-weight:800; font-size:0.9em; margin:0 2px; border:1px solid rgba(0,0,0,0.18);">${txt}</span>`;
  const sOp = (txt) =>
    `<span style="display:inline-block; background:#22c55e; color:#ffffff; padding:1px 8px; border-radius:999px; font-weight:800; font-size:0.9em; margin:0 2px; border:1px solid #15803d;">${txt}</span>`;
  const sVar = (txt) =>
    `<span style="display:inline-block; background:#ea580c; color:#ffffff; padding:1px 8px; border-radius:999px; font-weight:800; font-size:0.9em; margin:0 2px; border:1px solid #9a3412;">${txt}</span>`;
  const sSens = (txt) =>
    `<span style="display:inline-block; background:#06b6d4; color:#ffffff; padding:1px 8px; border-radius:999px; font-weight:800; font-size:0.9em; margin:0 2px; border:1px solid #0e7490;">${txt}</span>`;

  function scratchScript(lines, caption = '') {
    // lines: [{ type, text, indent }]
    const htmlLines = lines.map(l => {
      const c = SCRATCH_COLORS[l.type] || SCRATCH_COLORS.control;
      const ml = (l.indent || 0) * 20;
      const br = l.type === 'event' ? '14px 14px 6px 6px' : '6px';
      return `<div style="margin-left:${ml}px; margin-bottom:3px; padding:5px 11px; border-radius:${br}; background:${c.bg}; border:1.5px solid ${c.bd}; color:${c.fg}; font-family:'Segoe UI',system-ui,sans-serif; font-size:0.88em; font-weight:700; width:fit-content; max-width:100%; box-shadow:0 1px 2px rgba(0,0,0,0.12);">${l.text}</div>`;
    }).join('');
    return `
      <div class="svg-box" style="align-items:flex-start; background:#f8fafc; padding:12px 16px;">
        <div style="display:flex; flex-direction:column; align-items:flex-start;">${htmlLines}</div>
        ${caption ? `<div class="svg-caption" style="align-self:center; margin-top:4px;">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'pensee-informatique-scratch',
    tag: 'Chapitre 18',
    title: 'Pensée informatique (Scratch)',
    fullTitle: 'Chapitre 18 : Pensée informatique & Algorithmique (Scratch)',
    description: '3 feuilles • 18 exercices avec blocs Scratch visuels (BO 2026) : Conditions (et/ou), Boucles, Variables, Géométrie, Calcul littéral & Brevet.',
    pronoteChapter: 'Algorithmique et programmation — Pensée informatique (Scratch)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Instruction conditionnelle : « si <condition> alors ... sinon ... » exécute un bloc différent selon que la condition (<, >, =) est Vraie ou Fausse."];
      if (notionsArr.some(n => n.toLowerCase().includes('variable') || n.toLowerCase().includes('compteur'))) {
        lines.push("• Variable : espace mémoire nommé dont la valeur peut être initialisée (« mettre x à 0 ») puis modifiée (« ajouter 1 à x ») dans une boucle.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('polygone') || n.toLowerCase().includes('boucle'))) {
        lines.push("• Tracé de polygone régulier à n côtés : on répète n fois « avancer de L pas » puis « tourner de 360 / n degrés ».");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>🔀 1. Conditions &amp; « si … alors … sinon »</h3>
          <p style="margin:0;">Une condition utilise <strong>&lt;</strong>, <strong>&gt;</strong> ou <strong>=</strong> et renvoie <em>Vrai</em> ou <em>Faux</em>.</p>
          <div class="method-formula" style="font-size:0.87rem; text-align:left;">
            • Condition <strong>Vraie</strong> → bloc <strong>alors</strong>.<br>
            • Condition <strong>Fausse</strong> → bloc <strong>sinon</strong>.
          </div>
          <div class="method-example"><strong>💡 Exemple :</strong> <em>si réponse &lt; 100 alors dire « &lt; 3 chiffres » sinon dire « ≥ 3 chiffres »</em>.<br>Si l'utilisateur saisit <strong>125</strong>, la condition est fausse → le lutin dit <strong>« ≥ 3 chiffres »</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📦 2. Variable &amp; Compteur dans une boucle</h3>
          <p style="margin:0;">Une <strong>variable</strong> est une boîte nommée qui stocke une valeur modifiable.</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Initialiser :</strong> « mettre <em>compteur</em> à 0 » <strong>avant</strong> la boucle.</li>
            <li><strong>Incrémenter :</strong> « ajouter 1 à <em>compteur</em> » <strong>dans</strong> la boucle.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Pour compter le nombre de « 6 » sur 100 lancers : <em>mettre nb_six à 0</em>, puis <em>répéter 100 fois : si dé = 6 alors ajouter 1 à nb_six</em>.</div>
        </div>

        <div class="method-card">
          <h3>🔷 3. Tracer un polygone régulier (n côtés)</h3>
          <p style="margin:0;">Pour fermer un polygone régulier à <em>n</em> côtés, le lutin tourne au total de <strong>360°</strong> :</p>
          <div class="method-formula" style="font-size:0.9rem;">répéter <strong>n</strong> fois : avancer de L pas, tourner de <strong>360 ÷ n</strong> degrés</div>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• <strong>Carré (n = 4) :</strong> répéter 4 fois, tourner de 360 ÷ 4 = <strong>90°</strong>.<br>• <strong>Pentagone (n = 5) :</strong> répéter 5 fois, tourner de 360 ÷ 5 = <strong>72°</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🐛 4. Pièges classiques à éviter</h3>
          <div class="method-warn">⚠️ Mettre « mettre compteur à 0 » <strong>à l'intérieur</strong> de la boucle remet le compteur à zéro à chaque tour !</div>
          <div class="method-example"><strong>💡 Exemple (Triangle équilatéral, n = 3) :</strong> le lutin doit tourner de l'angle extérieur 360 ÷ 3 = <strong>120°</strong> (et surtout pas 60° !).</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashCond() {
        const a = randInt(10, 140), seuil = 100;
        const isLess = a < seuil;
        return {
          category: 'Condition (<, >, =)',
          question: `On teste la condition <strong>réponse &lt; 100</strong>.<br>Si l'utilisateur saisit <strong>${a}</strong>, la condition est-elle <strong>Vraie</strong> ou <strong>Fausse</strong> ?`,
          answer: isLess ? 'VRAIE' : 'FAUSSE',
          detail: `${a} ${isLess ? '<' : '≥'} 100 → ${isLess ? 'bloc « alors » exécuté' : 'bloc « sinon » exécuté'}.`
        };
      },
      function flashPolyTurn() {
        const n = pick([3, 4, 5, 6, 8, 9, 10, 12]);
        return {
          category: 'Polygone régulier (Scratch)',
          question: `Pour tracer un polygone régulier à <strong>${n} côtés</strong> dans Scratch, de quel angle le lutin doit-il tourner à chaque sommet ?`,
          answer: `${360 / n}°`,
          detail: `360° ÷ ${n} = ${360 / n}°`
        };
      },
      function flashVarLoop() {
        const start = pick([0, 2, 5]);
        const step = pick([2, 3, 4, 5]);
        const reps = pick([4, 5, 6]);
        return {
          category: 'Variable dans une boucle',
          question: `On met <strong>score</strong> à <strong>${start}</strong>, puis on répète <strong>${reps} fois</strong> : « ajouter <strong>${step}</strong> à score ».<br>Quelle est la valeur finale de <strong>score</strong> ?`,
          answer: String(start + step * reps),
          detail: `${start} + ${reps} × ${step} = ${start + step * reps}`
        };
      },
      function flashRandom() {
        return {
          category: 'Aléatoire & Simulation',
          question: `Dans Scratch, que simule le bloc <strong>« nombre aléatoire entre 1 et 6 »</strong> ?`,
          answer: `Le lancer d'un dé équilibré à 6 faces`,
          detail: `Chaque entier 1, 2, 3, 4, 5, 6 a la même probabilité (${frac('1', '6')}) d'être choisi.`
        };
      }
      ,
      function flashVarTrace() {
        const a = randInt(2, 6), add = randInt(2, 5), mul = pick([2, 3]);
        const res = (a + add) * mul;
        return {
          category: 'Suivi de variable',
          question: `Scratch : « mettre x à <strong>${a}</strong> » → « ajouter <strong>${add}</strong> à x » → « mettre x à <strong>x × ${mul}</strong> ».<br>Quelle est la valeur finale de <strong>x</strong> ?`,
          answer: String(res),
          detail: `${a} → ${a} + ${add} = ${a + add} → ${a + add} × ${mul} = ${res}.`
        };
      },
      function flashIfElse() {
        const lim = pick([10, 12, 14, 15]);
        const val = lim + pick([-2, -1, 0, 2]);
        const isLt = val < lim;
        return {
          category: 'Si … alors … sinon',
          question: `Script : « si <strong>note &lt; ${lim}</strong> alors dire <em>A</em> sinon dire <em>B</em> ».<br>Qu'affiche le lutin pour <strong>note = ${val}</strong> ?`,
          answer: isLt ? 'A' : 'B',
          detail: `${val} < ${lim} est ${isLt ? 'Vrai → branche alors (A)' : 'Faux → branche sinon (B)'}.`
        };
      }
    ],
    sheets: []
  });
})();


/* --- ch19_modeles_en_barres.js (lite) --- */
/* ==========================================================================
 * CHAPITRE 19 : MODÈLES EN BARRES — ÉGALITÉS & RÉSOLUTION (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, sqrt, xVar, calcLine, fmtFr, randInt, pick, shuffle, renderBarModel } = window.MathTools;

  // SVG : Diagramme en barres générique (total en haut + N cases en bas)
  function svgMultiBar({ topLabel, parts, caption = '' }) {
    // parts = [{ label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb', unknown: false }, ...]
    const W = 340, padX = 12, topY = 12, barH = 30, gap = 6;
    const usableW = W - 2 * padX;
    const totalFlex = parts.reduce((s, p) => s + (p.flex || 1), 0);
    let x = padX;
    let bottomCells = '';
    parts.forEach(p => {
      const w = ((p.flex || 1) / totalFlex) * usableW;
      const fill = p.unknown ? '#ffffff' : (p.color || '#dcfce7');
      const stroke = p.stroke || '#16a34a';
      const dash = p.unknown ? 'stroke-dasharray="5,3"' : '';
      bottomCells += `<rect x="${x.toFixed(1)}" y="${topY + barH + gap}" width="${w.toFixed(1)}" height="${barH}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash}/>`;
      bottomCells += `<text x="${(x + w / 2).toFixed(1)}" y="${topY + barH + gap + 19}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${p.unknown ? '#4338ca' : '#0f172a'}">${p.label}</text>`;
      x += w;
    });
    const topUnknown = topLabel.includes('?');
    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} 92" width="${W}" height="92" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Modèle en barres'}">
          <rect x="${padX}" y="${topY}" width="${usableW}" height="${barH}" rx="5" fill="${topUnknown ? '#ffffff' : '#e0e7ff'}" stroke="#4f46e5" stroke-width="2.1" ${topUnknown ? 'stroke-dasharray="5,3"' : ''}/>
          <text x="${W / 2}" y="${topY + 19}" text-anchor="middle" font-size="12" font-weight="800" fill="${topUnknown ? '#4338ca' : '#312e81'}">${topLabel}</text>
          ${bottomCells}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG : Diagramme en barres de comparaison (2 ou 3 lignes empilées + accolade de total à droite)
  function svgCompareBars({ rows, totalLabel = '', caption = '' }) {
    // rows = [{ name: 'Jade', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }] }, ...]
    const W = 370, leftX = 76, barW = 210, rowH = 28, rowGap = 10, startY = 14;
    const maxFlex = Math.max(...rows.map(r => r.segs.reduce((s, sg) => s + (sg.flex || 1), 0)));
    const H = startY + rows.length * (rowH + rowGap) + 8;
    let body = '';
    rows.forEach((r, idx) => {
      const y = startY + idx * (rowH + rowGap);
      body += `<text x="${leftX - 8}" y="${y + 18}" text-anchor="end" font-size="11.5" font-weight="800" fill="#1e293b">${r.name}</text>`;
      let x = leftX;
      r.segs.forEach(sg => {
        const w = ((sg.flex || 1) / maxFlex) * barW;
        body += `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${rowH}" rx="4" fill="${sg.color || '#dbeafe'}" stroke="${sg.stroke || '#2563eb'}" stroke-width="1.8"/>`;
        body += `<text x="${(x + w / 2).toFixed(1)}" y="${y + 18}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">${sg.label}</text>`;
        x += w;
      });
    });
    if (totalLabel) {
      const bx = leftX + barW + 12;
      const y1 = startY + 2;
      const y2 = startY + rows.length * (rowH + rowGap) - rowGap - 2;
      const ym = (y1 + y2) / 2;
      body += `<path d="M ${bx},${y1} L ${bx + 8},${y1} L ${bx + 8},${y2} L ${bx},${y2}" fill="none" stroke="#0f172a" stroke-width="1.8"/>`;
      body += `<text x="${bx + 14}" y="${ym + 4}" text-anchor="start" font-size="11.5" font-weight="800" fill="#dc2626">${totalLabel}</text>`;
    }
    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Diagramme de comparaison'}">
          ${body}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'modeles-en-barres',
    tag: 'Chapitre 19',
    title: 'Modèles en barres',
    fullTitle: 'Chapitre 19 : Modèles en barres — Égalités & Résolution de problèmes',
    description: '3 feuilles • 18 exercices avec schémas SVG : Égalités ↔ Barres, Fractions & Pourcentages inverses, Transferts, Équations ax+b = cx+d, Ratios 3 parts & Brevet.',
    pronoteChapter: 'Modélisation — Schémas en barres, égalités et résolution de problèmes',
    hasBarModels: true,
    buildMethodSummary(notionsArr) {
      const lines = ["• Modèle en barres additif : le total est placé dans la barre du haut, les parties dans la barre du bas. Chercher le haut → addition ; chercher une partie en bas → soustraction."];
      if (notionsArr.some(n => n.toLowerCase().includes('multiplicatif') || n.toLowerCase().includes('parts'))) {
        lines.push("• Modèle multiplicatif (parts égales) : si n parts égales valent T, alors 1 part = T ÷ n.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('mixte') || n.toLowerCase().includes('équation'))) {
        lines.push("• Modèle mixte (ax + b = c) : on enlève d'abord la partie fixe (soustraction), puis on divise par le nombre de parts égales.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('comparaison'))) {
        lines.push("• Modèle de comparaison : on aligne les barres à gauche, on retire l'écart fixe au total, puis on divise par le nombre de parts égales.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>➕ 1. Modèle additif (Tout / Parties)</h3>
          <p style="margin:0;">En <strong>haut</strong> : le <strong>total</strong>. En <strong>bas</strong> : les <strong>parties</strong>.</p>
          ${renderBarModel({
            top: { label: 'Total (Tout)' },
            left: { label: 'Partie 1' },
            right: { label: 'Partie 2' },
            note: 'On cherche le haut → Addition (+) • On cherche en bas → Soustraction (−).'
          })}
          <div class="method-example"><strong>💡 Exemple :</strong> Un livre a 120 pages, Léa en lit 45. Il reste 120 − 45 = <strong>75 pages</strong>.</div>
        </div>

        <div class="method-card">
          <h3>✖️ 2. Modèle multiplicatif (Parts égales)</h3>
          <p style="margin:0;">Lorsque plusieurs cases sont <strong>identiques</strong> (même lettre ${xVar()} ou même « 1 part ») :</p>
          <div class="method-formula">4 × ${xVar()} = 28 &nbsp;⇒&nbsp; ${xVar()} = 28 ÷ 4 = 7</div>
          <div class="method-example"><strong>💡 Exemple :</strong> 5 paquets identiques pèsent 350 g au total → 1 paquet pèse 350 ÷ 5 = <strong>70 g</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🎯 3. Modèle mixte (Équation ax + b = c)</h3>
          <p style="margin:0;">On retire d'abord la partie fixe au total, puis on divise par le nombre de parts égales :</p>
          <div class="method-example"><strong>💡 Exemple (3${xVar()} + 5 = 26) :</strong><br>1. Retirer la partie fixe : 26 − 5 = <strong>21</strong> (pour 3 parts).<br>2. Diviser par 3 : ${xVar()} = 21 ÷ 3 = <strong>7</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📐 4. Passerelle vers Pythagore &amp; Ratios</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Pythagore :</strong> en haut <strong>Hypoténuse²</strong>, en bas <strong>Côté 1²</strong> et <strong>Côté 2²</strong>.</li>
            <li><strong>Ratio a : b :</strong> <strong>a + b parts égales</strong>, 1 part = Total ÷ (a + b).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple (Ratio 3 : 5 pour 40 billes) :</strong> 3 + 5 = 8 parts → 1 part = 40 ÷ 8 = 5 billes → <strong>15 billes</strong> et <strong>25 billes</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashBarAddSub() {
        const a = randInt(12, 35), b = randInt(14, 42), tot = a + b;
        if (Math.random() < 0.5) {
          return {
            category: 'Modèle en barres (additif)',
            question: `Dans un diagramme en barres, les deux cases du bas valent <strong>${a}</strong> et <strong>${b}</strong>.<br>Combien vaut la barre du haut ?`,
            answer: String(tot),
            detail: `On cherche le total : ${a} + ${b} = ${tot}.`
          };
        }
        return {
          category: 'Modèle en barres (soustractif)',
          question: `Dans un diagramme en barres, le total en haut vaut <strong>${tot}</strong> et une partie en bas vaut <strong>${a}</strong>.<br>Combien vaut l'autre partie ?`,
          answer: String(b),
          detail: `On cherche une partie : ${tot} − ${a} = ${b}.`
        };
      },
      function flashBarEq() {
        const k = pick([2, 3, 4, 5]), x = randInt(3, 9), b = randInt(2, 12), tot = k * x + b;
        return {
          category: 'Modèle mixte (ax + b = c)',
          question: `Un total de <strong>${tot}</strong> est formé de <strong>${k} parts égales (${xVar()})</strong> et d'une partie fixe de <strong>${b}</strong>.<br>Combien vaut <strong>1 part (${xVar()})</strong> ?`,
          answer: `${xVar()} = ${x}`,
          detail: `1) ${tot} − ${b} = ${k * x} • 2) ${k * x} ÷ ${k} = ${x}.`
        };
      },
      function flashBarMult() {
        const k = pick([3, 4, 5, 6]), u = randInt(4, 12);
        return {
          category: 'Modèle en parts égales',
          question: `<strong>${k} parts égales</strong> représentent un total de <strong>${k * u} €</strong>.<br>Quelle est la valeur d'<strong>1 seule part</strong> ?`,
          answer: `${u} €`,
          detail: `${k * u} ÷ ${k} = ${u} €.`
        };
      },
      function flashBarDouble() {
        const u = randInt(5, 16), tot = 3 * u;
        return {
          category: 'Problème « double » par les barres',
          question: `Léo a le <strong>double</strong> des billes de Jade. Ensemble, ils ont <strong>${tot} billes</strong>.<br>Combien de billes a Jade ?`,
          answer: `${u} billes`,
          detail: `Jade = 1 part, Léo = 2 parts → 3 parts = ${tot} → 1 part = ${tot} ÷ 3 = ${u}.`
        };
      }
      ,
      function flashBarRatio() {
        const a = pick([2, 3]), b = pick([3, 5]);
        const u = randInt(3, 8), tot = (a + b) * u;
        return {
          category: 'Barres & Ratio',
          question: `On partage <strong>${tot} €</strong> dans le ratio <strong>${a} : ${b}</strong>.<br>Combien vaut <strong>1 part</strong> ?`,
          answer: `${u} €`,
          detail: `${a} + ${b} = ${a + b} parts égales → 1 part = ${tot} ÷ ${a + b} = ${u} €.`
        };
      },
      function flashBarPyth() {
        const findHyp = Math.random() < 0.5;
        return {
          category: 'Barres & Pythagore',
          question: findHyp
            ? `Dans un modèle en barres de Pythagore, on connaît les deux cases du <strong>bas</strong> (9 et 16).<br>Que vaut la case du <strong>haut</strong> (Hypoténuse²) ?`
            : `Dans un modèle en barres de Pythagore, la barre du <strong>haut</strong> vaut 100 et une case du <strong>bas</strong> vaut 36.<br>Que vaut l'autre case du bas ?`,
          answer: findHyp ? '25' : '64',
          detail: findHyp ? `On additionne : 9 + 16 = 25 (soit Hyp = 5).` : `On soustrait : 100 − 36 = 64 (soit Côté = 8).`
        };
      }
    ],
    sheets: []
  });
})();
