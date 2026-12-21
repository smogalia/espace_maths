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
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : RECONNAÎTRE LA PROPORTIONNALITÉ (TABLEAUX, SITUATIONS & GRAPHIQUES)
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Reconnaître la proportionnalité (Tableaux & Graphiques)',
        exercises: [
          {
            num: 1, title: 'Tableau de proportionnalité ou non ?', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Reconnaître un tableau de proportionnalité', 'Coefficient de proportionnalité'],
            hint: `Calcule le quotient <strong>(ligne 2 ÷ ligne 1)</strong> pour chaque colonne : si tu obtiens toujours le <strong>même nombre</strong>, c'est un tableau de proportionnalité !`,
            statement: `<p>Indique si chacun des 3 tableaux suivants est un <strong>tableau de proportionnalité</strong> (en justifiant par les quotients) :</p>
              <div class="mini-tables-grid">
                <div class="mini-table-card"><div class="mini-table-title">Tableau A</div><table><tr><td>2</td><td>5</td><td>8</td></tr><tr><td>7</td><td>17,5</td><td>28</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">Tableau B</div><table><tr><td>3</td><td>6</td><td>10</td></tr><tr><td>12</td><td>24</td><td>35</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">Tableau C</div><table><tr><td>4</td><td>7</td><td>12</td></tr><tr><td>10</td><td>17,5</td><td>30</td></tr></table></div>
              </div>`,
            items: [
              { badge: 'Tableau A', html: `<span class="ans-value">OUI (× 3,5)</span> : 7÷2 = 17,5÷5 = 28÷8 = 3,5` },
              { badge: 'Tableau B', html: `<span class="ans-value">NON</span> : 12÷3 = 4 mais 35÷10 = 3,5 ≠ 4` },
              { badge: 'Tableau C', html: `<span class="ans-value">OUI (× 2,5)</span> : 10÷4 = 17,5÷7 = 30÷12 = 2,5` }
            ],
            generate() {
              const k1 = pick([1.5, 2.5, 3.5, 4]);
              const c1 = [2, 4, 6];
              const k2 = pick([3, 4, 5]);
              const c2 = [2, 5, 8];
              const bad = c2[2] * k2 + pick([-3, 2, 4]);
              const k3 = pick([1.2, 2, 3]);
              const c3 = [3, 5, 10];
              return {
                statement: `<p>Indique si chacun des 3 tableaux suivants est un <strong>tableau de proportionnalité</strong> (en justifiant par les quotients) :</p>
                  <div class="mini-tables-grid">
                    <div class="mini-table-card"><div class="mini-table-title">Tableau A</div><table><tr><td>${c1[0]}</td><td>${c1[1]}</td><td>${c1[2]}</td></tr><tr><td>${fmtFr(c1[0]*k1)}</td><td>${fmtFr(c1[1]*k1)}</td><td>${fmtFr(c1[2]*k1)}</td></tr></table></div>
                    <div class="mini-table-card"><div class="mini-table-title">Tableau B</div><table><tr><td>${c2[0]}</td><td>${c2[1]}</td><td>${c2[2]}</td></tr><tr><td>${c2[0]*k2}</td><td>${c2[1]*k2}</td><td>${bad}</td></tr></table></div>
                    <div class="mini-table-card"><div class="mini-table-title">Tableau C</div><table><tr><td>${c3[0]}</td><td>${c3[1]}</td><td>${c3[2]}</td></tr><tr><td>${fmtFr(c3[0]*k3)}</td><td>${fmtFr(c3[1]*k3)}</td><td>${fmtFr(c3[2]*k3)}</td></tr></table></div>
                  </div>`,
                items: [
                  { badge: 'Tableau A', html: `<span class="ans-value">OUI (× ${fmtFr(k1)})</span> : tous les quotients valent ${fmtFr(k1)}` },
                  { badge: 'Tableau B', html: `<span class="ans-value">NON</span> : ${c2[0]*k2}÷${c2[0]} = ${k2} mais ${bad}÷${c2[2]} ≠ ${k2}` },
                  { badge: 'Tableau C', html: `<span class="ans-value">OUI (× ${fmtFr(k3)})</span> : tous les quotients valent ${fmtFr(k3)}` }
                ]
              };
            }
          },
          {
            num: 2, title: 'Reconnaître la proportionnalité sur un graphique (4e)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Caractérisation graphique de la proportionnalité'],
            hint: `Un graphique représente une situation de proportionnalité <strong>si et seulement si</strong> c'est une <strong>droite qui passe par l'origine (0 ; 0)</strong> !`,
            statement: `<p>Parmi les 4 graphiques ci-dessous, indique pour chacun s'il représente une <strong>situation de proportionnalité</strong> en justifiant :</p>
              ${svgPropGraphs4()}`,
            items: [
              { badge: 'Graph. A', html: `<span class="ans-value">OUI</span> : droite qui passe par l'origine (0 ; 0)` },
              { badge: 'Graph. B', html: `<span class="ans-value">NON</span> : c'est une droite, mais elle ne passe pas par (0 ; 0)` },
              { badge: 'Graph. C', html: `<span class="ans-value">NON</span> : passe par (0 ; 0), mais ce n'est pas une droite` },
              { badge: 'Graph. D', html: `<span class="ans-value">NON</span> : ligne brisée (les points ne sont pas alignés)` }
            ]
          },
          {
            num: 3, title: "Cherche l'erreur ! (Les pièges de la fausse proportionnalité)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Proportionnalité ou non-proportionnalité'],
            hint: `Teste ce qui se passe quand on <strong>double</strong> la quantité : est-ce que le prix double aussi ?`,
            statement: `<p>Une pizzeria affiche : « <strong>1 pizza = 10 €</strong>, plus <strong>3 € de frais de livraison</strong> quelle que soit la commande. »</p>
              <p>Nolan calcule : « Pour 1 pizza je paie 13 €, donc pour 2 pizzas je vais payer le double : <strong>26 €</strong> ! »</p>
              <ol>
                <li>Explique pourquoi Nolan se trompe.</li>
                <li>Quel est le vrai prix à payer pour <strong>2 pizzas</strong> livrées ? Cette situation est-elle proportionnelle ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Nolan', response: `Nolan a multiplié les <strong>frais de livraison (3 €)</strong> par 2 alors qu'ils ne sont payés qu'une seule fois !` },
              { title: 'Question 2 — Vrai prix & Proportionnalité', calc: calcLine('Prix 2 pizzas', '2 × 10 + 3', '23 €'), response: `Il paiera <strong>23 €</strong> (et non 26 €). À cause des frais fixes de 3 €, le prix n'est <strong>pas proportionnel</strong> au nombre de pizzas.` }
            ]
          },
          {
            num: 4, title: 'Compléter un tableau avec la flèche ligne à ligne (× k)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Coefficient de proportionnalité', 'Flèche ligne à ligne'],
            hint: `Trouve d'abord le nombre dans la flèche rouge : par combien multiplie-t-on <strong>4</strong> pour obtenir <strong>10</strong> ? (10 ÷ 4 = <strong>2,5</strong>).`,
            statement: `<p>Dans un magasin de fruits à Saint-Pierre, le prix est proportionnel à la masse de letchis achetée :</p>
              ${svgArrowTable({ row1Label: 'Masse (en kg)', row2Label: 'Prix (en €)', vals1: ['4', '6', '10', xVar('y')], vals2: ['10', xVar('a'), xVar('b'), '35'], coeffLabel: '× ?' })}
              <ol>
                <li>Calcule le <strong>coefficient de proportionnalité</strong> (nombre de la flèche). Que représente-t-il concrètement ?</li>
                <li>Calcule les valeurs manquantes ${xVar('a')}, ${xVar('b')} et ${xVar('y')} à l'aide de la flèche (× pour descendre, ÷ pour remonter).</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Coefficient de proportionnalité', calc: calcLine('k', frac('10', '4'), '2,5 €/kg'), response: `Le coefficient vaut <strong>2,5</strong> : cela signifie que les letchis coûtent <strong>2,50 € le kilo</strong>.` },
              { title: 'Question 2 — Valeurs manquantes', calc: `${calcLine(xVar('a'), '6 × 2,5', '15 €')} &nbsp; ${calcLine(xVar('b'), '10 × 2,5', '25 €')}<div style="margin-top:6px;">${calcLine(xVar('y'), '35 ÷ 2,5', '14 kg')}</div>`, response: `6 kg coûtent <strong>15 €</strong>, 10 kg coûtent <strong>25 €</strong> et avec 35 € on achète <strong>14 kg</strong>.` }
            ],
            generate() {
              const k = pick([1.5, 2.5, 3.5, 4.5]);
              const m1 = pick([2, 4]), m2 = m1 + 2, m3 = 10, m4 = pick([8, 12, 14]);
              const p1 = m1 * k, p2 = m2 * k, p3 = m3 * k, p4 = m4 * k;
              return {
                hint: `Trouve d'abord le coefficient : <strong>${fmtFr(p1)} ÷ ${m1}</strong> !`,
                statement: `<p>Dans un magasin de fruits à Saint-Pierre, le prix est proportionnel à la masse de letchis achetée :</p>
                  ${svgArrowTable({ row1Label: 'Masse (en kg)', row2Label: 'Prix (en €)', vals1: [String(m1), String(m2), String(m3), xVar('y')], vals2: [fmtFr(p1), xVar('a'), xVar('b'), fmtFr(p4)], coeffLabel: '× ?' })}
                  <ol>
                    <li>Calcule le <strong>coefficient de proportionnalité</strong> (en €/kg).</li>
                    <li>Calcule ${xVar('a')}, ${xVar('b')} et ${xVar('y')} avec la flèche ligne à ligne.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Coefficient', calc: calcLine('k', frac(fmtFr(p1), String(m1)), `${fmtFr(k)} €/kg`), response: `Les letchis coûtent <strong>${fmtFr(k)} €/kg</strong>.` },
                  { title: 'Question 2 — Valeurs manquantes', calc: `${calcLine(xVar('a'), `${m2} × ${fmtFr(k)}`, `${fmtFr(p2)} €`)} &nbsp; ${calcLine(xVar('b'), `${m3} × ${fmtFr(k)}`, `${fmtFr(p3)} €`)}<div style="margin-top:6px;">${calcLine(xVar('y'), `${fmtFr(p4)} ÷ ${fmtFr(k)}`, `${m4} kg`)}</div>`, response: `a = <strong>${fmtFr(p2)} €</strong>, b = <strong>${fmtFr(p3)} €</strong> et y = <strong>${m4} kg</strong>.` }
                ]
              };
            }
          },
          {
            num: 5, title: 'Situations du quotidien : Proportionnel ou non ?', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Reconnaître une situation de proportionnalité'],
            hint: `Pose-toi la question : « Si je prends <strong>2 fois</strong> (ou 3 fois) plus de la 1<sup>re</sup> grandeur, est-ce que la 2<sup>e</sup> est forcément multipliée par 2 (ou 3) ? »`,
            statement: `<p>Pour chacune des 4 situations, indique s'il y a <strong>proportionnalité</strong> ou <strong>non</strong>, et justifie en une phrase :</p>
              <ol>
                <li><strong>Carburant :</strong> Le prix payé à la pompe en fonction du volume d'essence (1,75 €/L).</li>
                <li><strong>Croissance :</strong> La taille d'un élève en fonction de son âge.</li>
                <li><strong>Promo snack :</strong> « 1 barquette de samoussas = 4 €, 2 achetées = la 3<sup>e</sup> offerte ! »</li>
                <li><strong>Périmètre d'un carré :</strong> Le périmètre (4 × c) en fonction de la longueur du côté c.</li>
              </ol>`,
            items: [
              { badge: '1. Essence', html: `<span class="ans-value">OUI</span> : Prix = 1,75 × Volume (prix au litre fixe)` },
              { badge: '2. Taille/Âge', html: `<span class="ans-value">NON</span> : on ne double pas sa taille entre 10 ans et 20 ans` },
              { badge: '3. Promo', html: `<span class="ans-value">NON</span> : 1 barquette = 4 €, mais 3 barquettes = 8 € (≠ 12 €)` },
              { badge: '4. Périmètre', html: `<span class="ans-value">OUI</span> : P = 4 × c (coefficient constant × 4)` }
            ]
          },
          {
            num: 6, title: 'Vérifier la proportionnalité par un graphique (Rocket League)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Représentation graphique', 'Points alignés avec l’origine'],
            hint: `Vérifie d'abord les quotients dans le tableau, puis décris à quoi ressembleraient les points placés dans un repère !`,
            statement: `<p>Un joueur de Rocket League note le nombre de crédits achetés et le prix payé dans la boutique :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Crédits Rocket League</th><th>500</th><th>1 100</th><th>3 000</th></tr></thead>
                <tbody><tr><td class="row-label">Prix (en €)</td><td>5</td><td>10</td><td>25</td></tr></tbody>
              </table>
              <ol>
                <li>Le prix est-il proportionnel au nombre de crédits ? Justifie par deux quotients.</li>
                <li>Si l'on plaçait ces points dans un repère, seraient-ils alignés avec l'origine (0 ; 0) ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Test des quotients', calc: `${calcLine('Pack 1', frac('500', '5'), '100 crédits/€')} &nbsp; ${calcLine('Pack 2', frac('1 100', '10'), '110 crédits/€')}`, response: `<strong>Non !</strong> On reçoit plus de crédits par euro dans les gros packs (100 ≠ 110 ≠ 120) : ce n'est pas proportionnel.` },
              { title: 'Question 2 — Allure du graphique', response: `Comme il n'y a pas proportionnalité, les points placés dans un repère <strong>ne seront pas alignés avec l'origine (0 ; 0)</strong>.` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : LES 4 MÉTHODES (LINÉARITÉ, UNITÉ, COEFFICIENT & RAPPORTS)
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Les 4 méthodes (Linéarité, Unité, Coefficient & Rapports)',
        exercises: [
          {
            num: 7, title: 'Linéarité multiplicative et additive (Sans calculatrice)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Linéarité multiplicative', 'Linéarité additive'],
            hint: `• Pour passer de <strong>3</strong> à <strong>6</strong> : on multiplie par 2.<br>• Pour obtenir <strong>9</strong> : on additionne la colonne <strong>3</strong> et la colonne <strong>6</strong> (3 + 6 = 9) !`,
            statement: `<p>Chez le boulanger, <strong>3 pains au chocolat</strong> coûtent <strong>3,90 €</strong>. Complète ce tableau de proportionnalité <strong>sans calculatrice</strong> en utilisant les colonnes :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Nombre de pains au chocolat</th><th>3</th><th>6</th><th>9</th><th>15</th></tr></thead>
                <tbody><tr><td class="row-label">Prix (en €)</td><td>3,90</td><td>?</td><td>?</td><td>?</td></tr></tbody>
              </table>`,
            steps: [
              { title: 'Pour 6 pains (× 2)', calc: calcLine('6 pains', '3,90 × 2', '7,80 €'), response: `6 est le double de 3 : on multiplie par 2 → <strong>7,80 €</strong>.` },
              { title: 'Pour 9 pains (3 + 6)', calc: calcLine('9 pains', '3,90 + 7,80', '11,70 €'), response: `9 = 3 + 6 : on additionne les deux colonnes → <strong>11,70 €</strong>.` },
              { title: 'Pour 15 pains (6 + 9 ou 3 × 5)', calc: calcLine('15 pains', '7,80 + 11,70', '19,50 €'), response: `15 = 6 + 9 : on additionne → <strong>19,50 €</strong>.` }
            ],
            generate() {
              const p3 = pick([3.3, 3.6, 3.9, 4.2, 4.5]);
              return {
                statement: `<p>Chez le boulanger, <strong>3 pains au chocolat</strong> coûtent <strong>${fmtFr(p3)} €</strong>. Complète ce tableau de proportionnalité <strong>sans calculatrice</strong> en utilisant les colonnes :</p>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Nombre de pains au chocolat</th><th>3</th><th>6</th><th>9</th><th>15</th></tr></thead>
                    <tbody><tr><td class="row-label">Prix (en €)</td><td>${fmtFr(p3)}</td><td>?</td><td>?</td><td>?</td></tr></tbody>
                  </table>`,
                steps: [
                  { title: 'Pour 6 pains (× 2)', calc: calcLine('6 pains', `${fmtFr(p3)} × 2`, `${fmtFr(p3 * 2)} €`), response: `6 pains coûtent <strong>${fmtFr(p3 * 2)} €</strong>.` },
                  { title: 'Pour 9 pains (3 + 6)', calc: calcLine('9 pains', `${fmtFr(p3)} + ${fmtFr(p3 * 2)}`, `${fmtFr(p3 * 3)} €`), response: `9 pains coûtent <strong>${fmtFr(p3 * 3)} €</strong>.` },
                  { title: 'Pour 15 pains (6 + 9)', calc: calcLine('15 pains', `${fmtFr(p3 * 2)} + ${fmtFr(p3 * 3)}`, `${fmtFr(p3 * 5)} €`), response: `15 pains coûtent <strong>${fmtFr(p3 * 5)} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 8, title: 'La méthode du passage à l’unité', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Passage à l’unité', 'Proportionnalité'],
            hint: `Calcule d'abord le prix d'<strong>1 seul cahier</strong> (12,60 ÷ 7), puis multiplie par <strong>11</strong> !`,
            statement: `<p>Un lot de <strong>7 cahiers identiques</strong> coûte <strong>12,60 €</strong>.</p>
              <ol>
                <li>Quel est le prix d'<strong>1 seul cahier</strong> ?</li>
                <li>Déduis-en le prix de <strong>11 cahiers</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Prix d’1 cahier (Passage à l’unité)', table: propTbl('Nombre de cahiers', ['7', '1'], 'Prix (€)', ['12,60', '1,80'], [[1, 1]]), calc: calcLine('1 cahier', frac('12,60', '7'), '1,80 €'), response: `Un cahier coûte <strong>1,80 €</strong>.` },
              { title: 'Question 2 — Prix de 11 cahiers', table: propTbl('Nombre de cahiers', ['7', '1', '11'], 'Prix (€)', ['12,60', '1,80', '19,80'], [[1, 2]]), calc: calcLine('11 cahiers', '11 × 1,80', '19,80 €'), response: `11 cahiers coûtent <strong>19,80 €</strong>.` }
            ],
            generate() {
              const unit = pick([1.2, 1.4, 1.5, 1.8, 2.2, 2.5]);
              const n1 = pick([4, 5, 6, 7]), n2 = pick([9, 11, 12, 13]);
              const p1 = n1 * unit, p2 = n2 * unit;
              return {
                hint: `Calcule d'abord le prix d'<strong>1 seul cahier</strong> (${fmtFr(p1)} ÷ ${n1}), puis multiplie par <strong>${n2}</strong> !`,
                statement: `<p>Un lot de <strong>${n1} cahiers identiques</strong> coûte <strong>${fmtFr(p1)} €</strong>.</p>
                  <ol>
                    <li>Quel est le prix d'<strong>1 seul cahier</strong> ?</li>
                    <li>Déduis-en le prix de <strong>${n2} cahiers</strong>.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Passage à l’unité', table: propTbl('Nombre de cahiers', [String(n1), '1'], 'Prix (€)', [fmtFr(p1), fmtFr(unit)], [[1, 1]]), calc: calcLine('1 cahier', frac(fmtFr(p1), String(n1)), `${fmtFr(unit)} €`), response: `Un cahier coûte <strong>${fmtFr(unit)} €</strong>.` },
                  { title: `Question 2 — Prix de ${n2} cahiers`, table: propTbl('Nombre de cahiers', [String(n1), '1', String(n2)], 'Prix (€)', [fmtFr(p1), fmtFr(unit), fmtFr(p2)], [[1, 2]]), calc: calcLine(`${n2} cahiers`, `${n2} × ${fmtFr(unit)}`, `${fmtFr(p2)} €`), response: `${n2} cahiers coûtent <strong>${fmtFr(p2)} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 9, title: 'Choisir la méthode la plus rapide (BO 2026)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Choix de procédure', 'Linéarité, coefficient, produit en croix'],
            hint: `Le produit en croix n'est pas toujours le plus rapide ! Regarde si on peut simplement multiplier une colonne, multiplier une ligne, ou additionner deux colonnes.`,
            statement: `<p>Calcule ${xVar()} dans chacun des 4 tableaux de proportionnalité en choisissant la <strong>méthode la plus astucieuse</strong> :</p>
              <div class="mini-tables-grid">
                <div class="mini-table-card"><div class="mini-table-title">A (Colonne × 3)</div><table><tr><td>5</td><td>15</td></tr><tr><td>17</td><td>${xVar()}</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">B (Ligne × 4)</div><table><tr><td>7</td><td>11</td></tr><tr><td>28</td><td>${xVar()}</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">C (Addition)</div><table><tr><td>2</td><td>5</td><td>7</td></tr><tr><td>9</td><td>22,5</td><td>${xVar()}</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">D (Produit en croix)</div><table><tr><td>7</td><td>11</td></tr><tr><td>10,5</td><td>${xVar()}</td></tr></table></div>
              </div>`,
            items: [
              { badge: 'A (Linéarité)', html: calcLine(xVar(), '17 × 3 (car 5 × 3 = 15)', '51') },
              { badge: 'B (Coeff.)', html: calcLine(xVar(), '11 × 4 (car 7 × 4 = 28)', '44') },
              { badge: 'C (Somme)', html: calcLine(xVar(), '9 + 22,5 (car 2 + 5 = 7)', '31,5') },
              { badge: 'D (Croix)', html: calcLine(xVar(), frac('10,5 × 11', '7'), '16,5') }
            ]
          },
          {
            num: 10, title: 'Grandeurs quotients & Sens du coefficient (BO 2026)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Grandeurs quotients (€/kg, €/L)', 'Coefficient de proportionnalité'],
            hint: `Divise le <strong>prix (en €)</strong> par la <strong>quantité (en kg ou en L)</strong> pour trouver le prix unitaire !`,
            statement: `<p>Au marché forain de Saint-Pierre, voici deux achats :</p>
              <ul>
                <li><strong>Mangues :</strong> 3,2 kg payés <strong>11,20 €</strong> ;</li>
                <li><strong>Jus de canne :</strong> 1,5 L payé <strong>5,40 €</strong>.</li>
              </ul>
              <ol>
                <li>Calcule le coefficient de proportionnalité (en <strong>€/kg</strong>) pour les mangues, puis celui (en <strong>€/L</strong>) pour le jus de canne.</li>
                <li>Combien paiera-t-on pour <strong>2,5 L de jus de canne</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Grandeurs quotients (€/kg et €/L)', table: propTbl('Masse de mangues (kg)', ['3,2', '1'], 'Prix (€)', ['11,20', '3,50'], [[1, 1]]) + propTbl('Volume de jus (L)', ['1,5', '1'], 'Prix (€)', ['5,40', '3,60'], [[1, 1]]), calc: `${calcLine('Mangues', frac('11,20 €', '3,2 kg'), '3,50 €/kg')}<div style="margin-top:6px;">${calcLine('Jus de canne', frac('5,40 €', '1,5 L'), '3,60 €/L')}</div>`, response: `Les mangues coûtent <strong>3,50 €/kg</strong> et le jus de canne coûte <strong>3,60 €/L</strong>.` },
              { title: 'Question 2 — Prix de 2,5 L de jus de canne', table: propTbl('Volume de jus (L)', ['1,5', '1', '2,5'], 'Prix (€)', ['5,40', '3,60', '9'], [[1, 2]]), calc: calcLine('Prix', '2,5 × 3,60', '9 €'), response: `2,5 L de jus de canne coûtent <strong>9 €</strong>.` }
            ]
          },
          {
            num: 11, title: 'Égalités de rapports & Suites proportionnelles (BO 2026)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Égalité de rapports', 'Proportionnalité de deux suites de nombres'],
            hint: `Deux suites (a ; b ; c) et (2 ; 3 ; 7) sont proportionnelles signifie : <strong>${frac('a', '2')} = ${frac('b', '3')} = ${frac('c', '7')} = k</strong> !`,
            statement: `<p>On sait que trois nombres <strong>a</strong>, <strong>b</strong> et <strong>c</strong> sont proportionnels à <strong>2</strong>, <strong>3</strong> et <strong>7</strong>, c'est-à-dire :</p>
              <p style="text-align:center; font-size:1.12em;"><strong>${frac('a', '2')} = ${frac('b', '3')} = ${frac('c', '7')}</strong></p>
              <ol>
                <li>Sachant que <strong>b = 15</strong>, calcule la valeur commune de ces trois rapports (coefficient de proportionnalité).</li>
                <li>Déduis-en les valeurs exactes de <strong>a</strong> et de <strong>c</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Valeur commune des rapports', calc: calcLine('k', `${frac('b', '3')} = ${frac('15', '3')}`, '5'), response: `Les trois rapports valent tous <strong>5</strong>.` },
              { title: 'Question 2 — Calcul de a et c', calc: `${calcLine('a', '2 × 5', '10')} &nbsp; ${calcLine('c', '7 × 5', '35')}`, response: `On obtient <strong>a = 10</strong> et <strong>c = 35</strong> (vérif : ${frac('10', '2')} = ${frac('15', '3')} = ${frac('35', '7')} = 5 ✓).` }
            ]
          },
          {
            num: 12, title: 'Défi : Quel format est le plus économique ?', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Grandeurs quotients (€/kg)', 'Esprit critique & Consommation'],
            hint: `Ramène chaque paquet au <strong>prix pour 1 kg (1 000 g)</strong> ou au <strong>prix pour 100 g</strong> afin de les comparer !`,
            statement: `<p>Au supermarché, une même marque de céréales est vendue en trois formats :</p>
              <ul>
                <li><strong>Format S :</strong> 375 g pour <strong>2,70 €</strong> ;</li>
                <li><strong>Format M :</strong> 500 g pour <strong>3,40 €</strong> ;</li>
                <li><strong>Format XL :</strong> 750 g pour <strong>5,25 €</strong>.</li>
              </ul>
              <p>Quel format est réellement le plus économique au kilogramme ? Justifie par les calculs.</p>`,
            steps: [
              {
                title: 'Étape 1 — Prix au kilogramme (€/kg) de chaque format',
                table: propTbl('Format S : Masse (kg)', ['0,375', '1'], 'Prix (€)', ['2,70', '7,20'], [[1, 1]]) + propTbl('Format M : Masse (kg)', ['0,500', '1'], 'Prix (€)', ['3,40', '6,80'], [[1, 1]]) + propTbl('Format XL : Masse (kg)', ['0,750', '1'], 'Prix (€)', ['5,25', '7,00'], [[1, 1]]),
                calc: `${calcLine('Format S', frac('2,70', '0,375'), '7,20 €/kg')} &nbsp; ${calcLine('Format M', frac('3,40', '0,500'), '6,80 €/kg')}<div style="margin-top:6px;">${calcLine('Format XL', frac('5,25', '0,750'), '7,00 €/kg')}</div>`,
                response: `S = <strong>7,20 €/kg</strong> • M = <strong>6,80 €/kg</strong> • XL = <strong>7,00 €/kg</strong>.`
              },
              { title: 'Étape 2 — Conclusion', response: `Piège classique ! Le plus gros paquet n'est pas le moins cher : c'est le <strong>Format M (6,80 €/kg)</strong> qui est le plus économique !` }
            ]
          }
        ]
      },
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Produit en croix — Automatisation & Prise en main',
        exercises: [
          {
            num: 13, title: 'Échauffement express', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Quatrième proportionnelle', 'Produit en croix dans un tableau'],
            hint: `<strong>Schéma de la croix :</strong> Repère les deux nombres <strong>connus situés en diagonale</strong>, multiplie-les ensemble, puis divise par le troisième nombre restant.`,
            statement: `
              <p>Tous les tableaux ci-dessous sont des tableaux de proportionnalité. Calcule la valeur manquante (${xVar()}) en écrivant le calcul du produit en croix.</p>
              <div class="mini-tables-grid">
                <div class="mini-table-card"><div class="mini-table-title">Tableau A</div><table><tr><td>3</td><td>5</td></tr><tr><td>12</td><td>${xVar()}</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">Tableau B</div><table><tr><td>4</td><td>${xVar()}</td></tr><tr><td>10</td><td>35</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">Tableau C</div><table><tr><td>${xVar()}</td><td>7</td></tr><tr><td>18</td><td>21</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">Tableau D</div><table><tr><td>8</td><td>12</td></tr><tr><td>${xVar()}</td><td>15</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">Tableau E</div><table><tr><td>2,5</td><td>7,5</td></tr><tr><td>6</td><td>${xVar()}</td></tr></table></div>
                <div class="mini-table-card"><div class="mini-table-title">Tableau F</div><table><tr><td>1,5</td><td>${xVar()}</td></tr><tr><td>4</td><td>10</td></tr></table></div>
              </div>`,
            items: [
              { badge: 'A', html: calcLine(xVar(), frac('5 × 12', '3'), '20') },
              { badge: 'B', html: calcLine(xVar(), frac('4 × 35', '10'), '14') },
              { badge: 'C', html: calcLine(xVar(), frac('7 × 18', '21'), '6') },
              { badge: 'D', html: calcLine(xVar(), frac('8 × 15', '12'), '10') },
              { badge: 'E', html: calcLine(xVar(), frac('7,5 × 6', '2,5'), '18') },
              { badge: 'F', html: calcLine(xVar(), frac('1,5 × 10', '4'), '3,75') }
            ],
            generate() {
              const specs = [
                { badge: 'A', pos: 'br', dec: false },
                { badge: 'B', pos: 'tr', dec: false },
                { badge: 'C', pos: 'tl', dec: false },
                { badge: 'D', pos: 'bl', dec: false },
                { badge: 'E', pos: 'br', dec: true },
                { badge: 'F', pos: 'tr', dec: true }
              ];
              const cases = specs.map(s => ({ badge: s.badge, ...makePropCase(s.pos, s.dec) }));
              const cardsHtml = cases.map(c =>
                `<div class="mini-table-card"><div class="mini-table-title">Tableau ${c.badge}</div><table><tr><td>${c.tl}</td><td>${c.tr}</td></tr><tr><td>${c.bl}</td><td>${c.br}</td></tr></table></div>`
              ).join('');
              return {
                statement: `<p>Tous les tableaux ci-dessous sont des tableaux de proportionnalité. Calcule la valeur manquante (${xVar()}) en écrivant le calcul du produit en croix.</p><div class="mini-tables-grid">${cardsHtml}</div>`,
                items: cases.map(c => ({ badge: c.badge, html: c.calc }))
              };
            }
          },
          {
            num: 14, title: 'Fractions égales à compléter', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Égalité de fractions', 'Produit en croix'],
            hint: `Deux fractions égales forment un <strong>tableau de proportionnalité</strong> : les numérateurs sur la ligne 1, les dénominateurs sur la ligne 2.`,
            statement: `
              <p>À l'aide du produit en croix, trouve la valeur manquante (${xVar()}) pour que les deux fractions soient égales.</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${frac('3','4')} = ${frac(xVar(),'20')}</td>
                  <td>${frac('5','6')} = ${frac('25',xVar())}</td>
                  <td>${frac(xVar(),'9')} = ${frac('8','12')}</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>${frac('7',xVar())} = ${frac('21','15')}</td>
                  <td>${frac('2,5','4')} = ${frac(xVar(),'10')}</td>
                  <td>${frac('1,8','3')} = ${frac('4,2',xVar())}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine(xVar(), frac('3 × 20', '4'), '15') },
              { badge: 'B', html: calcLine(xVar(), frac('6 × 25', '5'), '30') },
              { badge: 'C', html: calcLine(xVar(), frac('9 × 8', '12'), '6') },
              { badge: 'D', html: calcLine(xVar(), frac('7 × 15', '21'), '5') },
              { badge: 'E', html: calcLine(xVar(), frac('2,5 × 10', '4'), '6,25') },
              { badge: 'F', html: calcLine(xVar(), frac('3 × 4,2', '1,8'), '7') }
            ],
            generate() {
              const specs = [
                { badge: 'A', pos: 'tr', dec: false },
                { badge: 'B', pos: 'br', dec: false },
                { badge: 'C', pos: 'tl', dec: false },
                { badge: 'D', pos: 'bl', dec: false },
                { badge: 'E', pos: 'tr', dec: true },
                { badge: 'F', pos: 'br', dec: true }
              ];
              const cases = specs.map(s => ({ badge: s.badge, ...makePropCase(s.pos, s.dec) }));
              const cell = (c) => `<td>${frac(c.tl, c.bl)} = ${frac(c.tr, c.br)}</td>`;
              return {
                statement: `
                  <p>À l'aide du produit en croix, trouve la valeur manquante (${xVar()}) pour que les deux fractions soient égales.</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr>${cell(cases[0])}${cell(cases[1])}${cell(cases[2])}</tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr>${cell(cases[3])}${cell(cases[4])}${cell(cases[5])}</tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.calc }))
              };
            }
          },
          {
            num: 15, title: "Cherche l'erreur !", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Erreurs classiques de proportionnalité'],
            hint: `Compare <strong>10 boosters</strong> à <strong>4 boosters</strong> : 10, c'est plus du double de 4 ! Le prix doit donc dépasser <strong>44 €</strong>.`,
            statement: `
              <p>Trois élèves de 4<sup>e</sup> ont voulu calculer le prix de 10 boosters Pokémon sachant que 4 boosters coûtent 22 € :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Nombre de boosters Pokémon</th><th>4</th><th>10</th></tr></thead>
                <tbody><tr><td class="row-label">Prix (en €)</td><td>22</td><td>${xVar()}</td></tr></tbody>
              </table>
              <ul>
                <li><strong>Kylian</strong> trouve <strong>8,8 €</strong> : ${frac('4 × 22','10')}</li>
                <li><strong>Inès</strong> trouve <strong>1,82 €</strong> : ${frac('4 × 10','22')}</li>
                <li><strong>Léo</strong> trouve <strong>28 €</strong> : 22 + 6 <em>(car 4 + 6 = 10)</em></li>
              </ul>
              <ol>
                <li>Explique pourquoi chacun de ces trois élèves s'est trompé.</li>
                <li>Donne le bon calcul et le bon prix pour 10 boosters.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des 3 erreurs',
                response: `<strong>Kylian</strong> a multiplié les nombres d'une même colonne (4 et 22).<br><strong>Inès</strong> a multiplié les nombres d'une même ligne (4 et 10).<br><strong>Léo</strong> a utilisé une addition (+ 6) : en proportionnalité, on multiplie ou on divise, on n'ajoute pas.`
              },
              {
                title: 'Question 2 — Bon calcul et prix final',
                table: `<table class="math-table"><thead><tr><th class="row-label">Nombre de boosters</th><th>4</th><th>10</th></tr></thead><tbody><tr><td class="row-label">Prix (en €)</td><td>22</td><td class="found-cell">55</td></tr></tbody></table>`,
                calc: calcLine(xVar(), `${frac('22 × 10', '4')} = ${frac('220', '4')}`, '55 €'),
                response: `Les 10 boosters Pokémon coûtent <strong>55 €</strong>.`
              }
            ]
          },
          {
            num: 16, title: 'Boutique Fortnite', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Compléter un tableau de proportionnalité', 'Produit en croix'],
            hint: `Ligne 1 : Nombre de quêtes (4 | 7 | ?)<br>Ligne 2 : Points d'XP (14 000 | ? | 38 500)`,
            statement: `
              <p>Dans un mode spécial, on gagne des points d'XP proportionnellement au nombre de quêtes réussies. En réussissant <strong>4 quêtes</strong>, Maël gagne <strong>14 000 XP</strong>.</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Nombre de quêtes réussies</th><th>4</th><th>7</th><th>${xVar('y')}</th></tr></thead>
                <tbody><tr><td class="row-label">Points d'XP gagnés</td><td>14 000</td><td>${xVar()}</td><td>38 500</td></tr></tbody>
              </table>
              <ol>
                <li>Combien d'XP gagne Maël s'il réussit <strong>7 quêtes</strong> ?</li>
                <li>Combien de quêtes doit-il réussir pour obtenir <strong>38 500 XP</strong> ?</li>
              </ol>`,
            steps: [
              {
                title: "Question 1 — Points d'XP pour 7 quêtes",
                calc: calcLine(xVar(), frac('14 000 × 7', '4'), '24 500 XP'),
                response: `S'il réussit 7 quêtes, Maël gagne <strong>24 500 XP</strong>.`
              },
              {
                title: 'Question 2 — Nombre de quêtes pour 38 500 XP',
                calc: calcLine(xVar('y'), frac('4 × 38 500', '14 000'), '11 quêtes'),
                response: `Pour obtenir 38 500 XP, Maël doit réussir <strong>11 quêtes</strong>.`
              }
            ],
            generate() {
              const q1 = pick([3, 4, 5, 6]);
              const xpUnit = pick([2000, 2500, 3000, 3500, 4000, 4500]);
              const xp1 = q1 * xpUnit;
              let q2 = pick([5, 6, 7, 8, 9]);
              while (q2 === q1) q2 = pick([5, 6, 7, 8, 9]);
              const xp2 = q2 * xpUnit;
              const q3 = pick([10, 11, 12, 13, 14, 15]);
              const xp3 = q3 * xpUnit;
              return {
                hint: `Ligne 1 : Nombre de quêtes (${q1} | ${q2} | ?)<br>Ligne 2 : Points d'XP (${fmtSp(xp1)} | ? | ${fmtSp(xp3)})`,
                statement: `
                  <p>Dans un mode spécial, on gagne des points d'XP proportionnellement au nombre de quêtes réussies. En réussissant <strong>${q1} quêtes</strong>, Maël gagne <strong>${fmtSp(xp1)} XP</strong>.</p>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Nombre de quêtes réussies</th><th>${q1}</th><th>${q2}</th><th>${xVar('y')}</th></tr></thead>
                    <tbody><tr><td class="row-label">Points d'XP gagnés</td><td>${fmtSp(xp1)}</td><td>${xVar()}</td><td>${fmtSp(xp3)}</td></tr></tbody>
                  </table>
                  <ol>
                    <li>Combien d'XP gagne Maël s'il réussit <strong>${q2} quêtes</strong> ?</li>
                    <li>Combien de quêtes doit-il réussir pour obtenir <strong>${fmtSp(xp3)} XP</strong> ?</li>
                  </ol>`,
                steps: [
                  {
                    title: `Question 1 — Points d'XP pour ${q2} quêtes`,
                    calc: calcLine(xVar(), frac(`${fmtSp(xp1)} × ${q2}`, String(q1)), `${fmtSp(xp2)} XP`),
                    response: `S'il réussit ${q2} quêtes, Maël gagne <strong>${fmtSp(xp2)} XP</strong>.`
                  },
                  {
                    title: `Question 2 — Nombre de quêtes pour ${fmtSp(xp3)} XP`,
                    calc: calcLine(xVar('y'), frac(`${q1} × ${fmtSp(xp3)}`, fmtSp(xp1)), `${q3} quêtes`),
                    response: `Pour obtenir ${fmtSp(xp3)} XP, Maël doit réussir <strong>${q3} quêtes</strong>.`
                  }
                ]
              };
            }
          },
          {
            num: 17, title: 'Forfait 5G & TikTok', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Mise en tableau autonome', 'Conversions de durées'],
            hint: `Convertis d'abord <strong>1 heure = 60 minutes</strong> avant de remplir ton tableau.`,
            statement: `
              <p>En regardant des vidéos sur TikTok en haute qualité, le téléphone de Sarah consomme <strong>600 Mo</strong> en <strong>40 minutes</strong>.</p>
              <ol>
                <li>Combien de Mo consomme-t-elle si elle reste <strong>1 heure</strong> (60 minutes) sur l'application ?</li>
                <li>Il ne lui reste que <strong>450 Mo</strong> sur son forfait. Combien de minutes peut-elle encore regarder TikTok ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Consommation en 1 heure (60 min)',
                table: `<table class="math-table"><thead><tr><th class="row-label">Consommation (Mo)</th><th>600</th><th class="found-cell">900</th></tr></thead><tbody><tr><td class="row-label">Durée (min)</td><td>40</td><td>60</td></tr></tbody></table>`,
                calc: calcLine(xVar(), frac('600 × 60', '40'), '900 Mo'),
                response: `En 1 heure, le téléphone de Sarah consomme <strong>900 Mo</strong>.`
              },
              {
                title: 'Question 2 — Durée restante avec 450 Mo',
                calc: calcLine(xVar('y'), frac('450 × 40', '600'), '30 min'),
                response: `Elle peut encore regarder TikTok pendant <strong>30 minutes</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { mo: 600, min: 40, rem: 450 },
                { mo: 480, min: 40, rem: 360 },
                { mo: 450, min: 30, rem: 300 },
                { mo: 360, min: 20, rem: 540 }
              ]);
              const mo1h = (cfg.mo * 60) / cfg.min;
              const minRem = (cfg.rem * cfg.min) / cfg.mo;
              return {
                statement: `<p>En regardant des vidéos sur TikTok en haute qualité, le téléphone de Sarah consomme <strong>${cfg.mo} Mo</strong> en <strong>${cfg.min} minutes</strong>.</p>
                  <ol>
                    <li>Combien de Mo consomme-t-elle si elle reste <strong>1 heure</strong> (60 minutes) sur l'application ?</li>
                    <li>Il ne lui reste que <strong>${cfg.rem} Mo</strong> sur son forfait. Combien de minutes peut-elle encore regarder TikTok ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Consommation en 1 heure (60 min)', table: propTbl('Consommation (Mo)', [String(cfg.mo), String(mo1h)], 'Durée (min)', [String(cfg.min), '60'], [[0, 1]]), calc: calcLine(xVar(), frac(`${cfg.mo} × 60`, String(cfg.min)), `${mo1h} Mo`), response: `En 1 heure, le téléphone consomme <strong>${mo1h} Mo</strong>.` },
                  { title: `Question 2 — Durée restante avec ${cfg.rem} Mo`, calc: calcLine(xVar('y'), frac(`${cfg.rem} × ${cfg.min}`, String(cfg.mo)), `${minRem} min`), response: `Elle peut encore regarder TikTok pendant <strong>${minRem} minutes</strong>.` }
                ]
              };
            }
          },
          {
            num: 18, title: 'Pancakes du dimanche', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Mise en tableau autonome', 'Produit en croix'],
            hint: `Fais deux produits en croix séparés (un pour la farine, un pour le lait) pour passer de 12 pancakes à 30 pancakes.`,
            statement: `
              <p>Pour préparer <strong>12 pancakes</strong>, il faut <strong>250 g de farine</strong> et <strong>300 mL de lait</strong>. Yanis veut préparer <strong>30 pancakes</strong>.</p>
              <ol>
                <li>Quelle masse de farine doit-il utiliser ?</li>
                <li>Quel volume de lait doit-il verser ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Farine pour 30 pancakes',
                table: propTbl('Nombre de pancakes', ['12', '30'], 'Farine (g)', ['250', '625'], [[1, 1]]),
                calc: calcLine(xVar(), frac('250 × 30', '12'), '625 g'),
                response: `Yanis doit utiliser <strong>625 g de farine</strong>.`
              },
              {
                title: 'Question 2 — Lait pour 30 pancakes',
                table: propTbl('Nombre de pancakes', ['12', '30'], 'Lait (mL)', ['300', '750'], [[1, 1]]),
                calc: calcLine(xVar('y'), frac('300 × 30', '12'), '750 mL'),
                response: `Yanis doit verser <strong>750 mL de lait</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { n1: 12, n2: 30, far: 250, lait: 300 },
                { n1: 12, n2: 18, far: 240, lait: 300 },
                { n1: 8,  n2: 20, far: 200, lait: 240 },
                { n1: 10, n2: 25, far: 220, lait: 260 }
              ]);
              const far2 = (cfg.far * cfg.n2) / cfg.n1;
              const lait2 = (cfg.lait * cfg.n2) / cfg.n1;
              return {
                hint: `Fais deux produits en croix séparés pour passer de ${cfg.n1} pancakes à ${cfg.n2} pancakes.`,
                statement: `<p>Pour préparer <strong>${cfg.n1} pancakes</strong>, il faut <strong>${cfg.far} g de farine</strong> et <strong>${cfg.lait} mL de lait</strong>. Yanis veut préparer <strong>${cfg.n2} pancakes</strong>.</p>
                  <ol>
                    <li>Quelle masse de farine doit-il utiliser ?</li>
                    <li>Quel volume de lait doit-il verser ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Farine pour ${cfg.n2} pancakes`, table: propTbl('Nombre de pancakes', [String(cfg.n1), String(cfg.n2)], 'Farine (g)', [String(cfg.far), String(far2)], [[1, 1]]), calc: calcLine(xVar(), frac(`${cfg.far} × ${cfg.n2}`, String(cfg.n1)), `${far2} g`), response: `Yanis doit utiliser <strong>${far2} g de farine</strong>.` },
                  { title: `Question 2 — Lait pour ${cfg.n2} pancakes`, table: propTbl('Nombre de pancakes', [String(cfg.n1), String(cfg.n2)], 'Lait (mL)', [String(cfg.lait), String(lait2)], [[1, 1]]), calc: calcLine(xVar('y'), frac(`${cfg.lait} × ${cfg.n2}`, String(cfg.n1)), `${lait2} mL`), response: `Yanis doit verser <strong>${lait2} mL de lait</strong>.` }
                ]
              };
            }
          }
        ]
      },
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Produit en croix — Applications & Quotidien',
        exercises: [
          {
            num: 19, title: 'Charge rapide de smartphone', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Mise en tableau autonome', 'Produit en croix'],
            hint: `Ligne 1 : Batterie récupérée (%) • Ligne 2 : Temps de charge (min).`,
            statement: `
              <p>Le smartphone de Mathis récupère <strong>36 %</strong> de batterie en <strong>15 minutes</strong> (charge régulière).</p>
              <ol>
                <li>Quel pourcentage de batterie récupère-t-il en <strong>25 minutes</strong> ?</li>
                <li>Combien de temps lui faut-il pour passer de 0 % à <strong>84 %</strong> ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Batterie en 25 min',
                table: propTbl('Batterie récupérée (%)', ['36', '60'], 'Temps (min)', ['15', '25'], [[0, 1]]),
                calc: calcLine(xVar(), frac('36 × 25', '15'), '60 %'),
                response: `En 25 minutes, il récupère <strong>60 % de batterie</strong>.`
              },
              {
                title: 'Question 2 — Temps pour atteindre 84 %',
                table: propTbl('Batterie récupérée (%)', ['36', '84'], 'Temps (min)', ['15', '35'], [[1, 1]]),
                calc: calcLine(xVar('y'), frac('84 × 15', '36'), '35 min'),
                response: `Il lui faut <strong>35 minutes</strong> pour atteindre 84 %.`
              }
            ],
            generate() {
              const cfg = pick([
                { p1: 36, t1: 15, t2: 25, p3: 84 },
                { p1: 24, t1: 10, t2: 25, p3: 72 },
                { p1: 30, t1: 12, t2: 20, p3: 75 },
                { p1: 40, t1: 16, t2: 24, p3: 85 }
              ]);
              const p2 = (cfg.p1 * cfg.t2) / cfg.t1;
              const t3 = (cfg.p3 * cfg.t1) / cfg.p1;
              return {
                statement: `<p>Le smartphone de Mathis récupère <strong>${cfg.p1} %</strong> de batterie en <strong>${cfg.t1} minutes</strong> (charge régulière).</p>
                  <ol>
                    <li>Quel pourcentage de batterie récupère-t-il en <strong>${cfg.t2} minutes</strong> ?</li>
                    <li>Combien de temps lui faut-il pour passer de 0 % à <strong>${cfg.p3} %</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Batterie en ${cfg.t2} min`, table: propTbl('Batterie récupérée (%)', [String(cfg.p1), String(p2)], 'Temps (min)', [String(cfg.t1), String(cfg.t2)], [[0, 1]]), calc: calcLine(xVar(), frac(`${cfg.p1} × ${cfg.t2}`, String(cfg.t1)), `${p2} %`), response: `En ${cfg.t2} minutes, il récupère <strong>${p2} % de batterie</strong>.` },
                  { title: `Question 2 — Temps pour atteindre ${cfg.p3} %`, table: propTbl('Batterie récupérée (%)', [String(cfg.p1), String(cfg.p3)], 'Temps (min)', [String(cfg.t1), String(t3)], [[1, 1]]), calc: calcLine(xVar('y'), frac(`${cfg.p3} × ${cfg.t1}`, String(cfg.p1)), `${t3} min`), response: `Il lui faut <strong>${t3} minutes</strong> pour atteindre ${cfg.p3} %.` }
                ]
              };
            }
          },
          {
            num: 20, title: 'Snack & Street Food', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Mise en tableau autonome', 'Arrondir un résultat'],
            hint: `Ligne 1 : Masse (en g) • Ligne 2 : Prix (en €).`,
            statement: `
              <p>Dans un stand de bonbons au poids, <strong>250 g</strong> coûtent <strong>4,50 €</strong>.</p>
              <ol>
                <li>Combien va payer Chloé pour un sachet de <strong>400 g</strong> ?</li>
                <li>Enzo a <strong>10 €</strong> en poche. Quelle masse maximale de bonbons peut-il acheter ? <em>(Arrondir au gramme près.)</em></li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Prix pour 400 g',
                table: propTbl('Masse (g)', ['250', '400'], 'Prix (€)', ['4,50', '7,20'], [[1, 1]]),
                calc: calcLine(xVar(), frac('4,50 × 400', '250'), '7,20 €'),
                response: `Chloé va payer <strong>7,20 €</strong>.`
              },
              {
                title: 'Question 2 — Masse maximale avec 10 €',
                table: propTbl('Masse (g)', ['250', '≈ 555,56'], 'Prix (€)', ['4,50', '10'], [[0, 1]]),
                calc: calcLine(xVar('y'), frac('250 × 10', '4,50'), '555,56 g', '≈'),
                response: `Enzo peut acheter au maximum <strong>555 g</strong> de bonbons.`
              }
            ],
            generate() {
              const cfg = pick([
                { g1: 250, p1: 4.5, g2: 400, budget: 10 },
                { g1: 200, p1: 3.6, g2: 350, budget: 9 },
                { g1: 250, p1: 4.0, g2: 450, budget: 10 },
                { g1: 300, p1: 5.4, g2: 500, budget: 12 }
              ]);
              const p2 = Math.round(((cfg.p1 * cfg.g2) / cfg.g1) * 100) / 100;
              const gMaxExact = (cfg.g1 * cfg.budget) / cfg.p1;
              const gMax = Math.floor(gMaxExact);
              const isExact = Math.abs(gMaxExact - Math.round(gMaxExact)) < 1e-6;
              return {
                statement: `<p>Dans un stand de bonbons au poids, <strong>${cfg.g1} g</strong> coûtent <strong>${fmtFr(cfg.p1)} €</strong>.</p>
                  <ol>
                    <li>Combien va payer Chloé pour un sachet de <strong>${cfg.g2} g</strong> ?</li>
                    <li>Enzo a <strong>${cfg.budget} €</strong> en poche. Quelle masse maximale entière de bonbons peut-il acheter ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Prix pour ${cfg.g2} g`, table: propTbl('Masse (g)', [String(cfg.g1), String(cfg.g2)], 'Prix (€)', [fmtFr(cfg.p1), fmtFr(p2)], [[1, 1]]), calc: calcLine(xVar(), frac(`${fmtFr(cfg.p1)} × ${cfg.g2}`, String(cfg.g1)), `${fmtFr(p2)} €`), response: `Chloé va payer <strong>${fmtFr(p2)} €</strong>.` },
                  { title: `Question 2 — Masse maximale avec ${cfg.budget} €`, calc: calcLine(xVar('y'), frac(`${cfg.g1} × ${cfg.budget}`, fmtFr(cfg.p1)), isExact ? `${Math.round(gMaxExact)} g` : `${fmtFr(Math.round(gMaxExact * 100) / 100)} g`, isExact ? '=' : '≈'), response: `Enzo peut acheter au maximum <strong>${isExact ? Math.round(gMaxExact) : gMax} g</strong> de bonbons.` }
                ]
              };
            }
          },
          {
            num: 21, title: 'Chaîne YouTube & Montage vidéo', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Conversions de durées', 'Produit en croix'],
            hint: `Convertis <strong>2 heures = 120 minutes</strong>.`,
            statement: `
              <p>Un créateur met <strong>45 minutes</strong> pour monter une vidéo de <strong>6 minutes</strong>.</p>
              <ol>
                <li>Combien de temps pour monter une vidéo de <strong>14 minutes</strong> ? <em>(En min, puis en h et min.)</em></li>
                <li>Il dispose de <strong>2 heures</strong> (120 min). Quelle durée de vidéo pourra-t-il monter ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Temps pour 14 min de vidéo',
                table: propTbl('Durée de vidéo (min)', ['6', '14'], 'Temps de montage (min)', ['45', '105'], [[1, 1]]),
                calc: calcLine(xVar(), frac('45 × 14', '6'), '105 min = 1 h 45 min'),
                response: `Il lui faudra <strong>105 minutes</strong>, soit <strong>1 h 45 min</strong>.`
              },
              {
                title: 'Question 2 — Durée montée en 2 h (120 min)',
                table: propTbl('Durée de vidéo (min)', ['6', '16'], 'Temps de montage (min)', ['45', '120'], [[0, 1]]),
                calc: calcLine(xVar('y'), frac('6 × 120', '45'), '16 min'),
                response: `En 2 heures, il pourra monter une vidéo de <strong>16 minutes</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { v1: 6, m1: 45, v2: 14, m3: 120 },
                { v1: 4, m1: 30, v2: 10, m3: 120 },
                { v1: 5, m1: 40, v2: 15, m3: 120 },
                { v1: 6, m1: 36, v2: 15, m3: 120 }
              ]);
              const m2 = (cfg.m1 * cfg.v2) / cfg.v1;
              const h2 = Math.floor(m2 / 60), rem2 = m2 % 60;
              const v3 = (cfg.v1 * cfg.m3) / cfg.m1;
              return {
                statement: `<p>Un créateur met <strong>${cfg.m1} minutes</strong> pour monter une vidéo de <strong>${cfg.v1} minutes</strong>.</p>
                  <ol>
                    <li>Combien de temps pour monter une vidéo de <strong>${cfg.v2} minutes</strong> ? <em>(En min, puis en h et min.)</em></li>
                    <li>Il dispose de <strong>2 heures</strong> (120 min). Quelle durée de vidéo pourra-t-il monter ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Temps pour ${cfg.v2} min de vidéo`, table: propTbl('Durée de vidéo (min)', [String(cfg.v1), String(cfg.v2)], 'Temps de montage (min)', [String(cfg.m1), String(m2)], [[1, 1]]), calc: calcLine(xVar(), frac(`${cfg.m1} × ${cfg.v2}`, String(cfg.v1)), `${m2} min = ${h2} h ${String(rem2).padStart(2, '0')} min`), response: `Il lui faudra <strong>${m2} minutes</strong>, soit <strong>${h2} h ${String(rem2).padStart(2, '0')} min</strong>.` },
                  { title: 'Question 2 — Durée montée en 2 h (120 min)', table: propTbl('Durée de vidéo (min)', [String(cfg.v1), String(v3)], 'Temps de montage (min)', [String(cfg.m1), '120'], [[0, 1]]), calc: calcLine(xVar('y'), frac(`${cfg.v1} × 120`, String(cfg.m1)), `${v3} min`), response: `En 2 heures, il pourra monter une vidéo de <strong>${v3} minutes</strong>.` }
                ]
              };
            }
          },
          {
            num: 22, title: 'Entraînement sur piste (EPS)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Conversions de durées', 'Vitesse constante'],
            hint: `Convertis <strong>6 min = 360 s</strong> pour garder les secondes dans tout le tableau.`,
            statement: `
              <p>Rayan court à vitesse constante : il parcourt <strong>600 m</strong> en <strong>168 secondes</strong> (2 min 48 s).</p>
              <ol>
                <li>Combien de secondes mettra-t-il pour courir <strong>1 000 m</strong> ? Convertis en minutes et secondes.</li>
                <li>Quelle distance aura-t-il parcourue en <strong>6 minutes</strong> (360 s) ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Temps pour 1 000 m',
                table: propTbl('Distance (m)', ['600', '1 000'], 'Temps (s)', ['168', '280'], [[1, 1]]),
                calc: calcLine(xVar(), frac('168 × 1 000', '600'), '280 s = 4 min 40 s'),
                response: `Rayan mettra <strong>280 secondes</strong>, soit <strong>4 min 40 s</strong>.`
              },
              {
                title: 'Question 2 — Distance en 6 min (360 s)',
                table: propTbl('Distance (m)', ['600', '≈ 1 286'], 'Temps (s)', ['168', '360'], [[0, 1]]),
                calc: calcLine(xVar('y'), frac('600 × 360', '168'), '1 286 m', '≈'),
                response: `Au bout de 6 minutes, il aura parcouru environ <strong>1 286 m</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { d1: 600, s1: 168 },
                { d1: 600, s1: 150 },
                { d1: 600, s1: 180 },
                { d1: 600, s1: 144 }
              ]);
              const s1000 = (cfg.s1 * 1000) / cfg.d1;
              const m1000 = Math.floor(s1000 / 60), r1000 = s1000 % 60;
              const d6min = Math.round((cfg.d1 * 360) / cfg.s1);
              return {
                statement: `<p>Rayan court à vitesse constante : il parcourt <strong>${cfg.d1} m</strong> en <strong>${cfg.s1} secondes</strong>.</p>
                  <ol>
                    <li>Combien de secondes mettra-t-il pour courir <strong>1 000 m</strong> ? Convertis en minutes et secondes.</li>
                    <li>Quelle distance aura-t-il parcourue en <strong>6 minutes</strong> (360 s) ? <em>(Arrondir au mètre.)</em></li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Temps pour 1 000 m', table: propTbl('Distance (m)', [String(cfg.d1), '1 000'], 'Temps (s)', [String(cfg.s1), String(s1000)], [[1, 1]]), calc: calcLine(xVar(), frac(`${cfg.s1} × 1 000`, String(cfg.d1)), `${s1000} s = ${m1000} min ${String(r1000).padStart(2, '0')} s`), response: `Rayan mettra <strong>${s1000} secondes</strong>, soit <strong>${m1000} min ${String(r1000).padStart(2, '0')} s</strong>.` },
                  { title: 'Question 2 — Distance en 6 min (360 s)', calc: calcLine(xVar('y'), frac(`${cfg.d1} × 360`, String(cfg.s1)), `${d6min} m`, '≈'), response: `Au bout de 6 minutes, il aura parcouru environ <strong>${d6min} m</strong>.` }
                ]
              };
            }
          },
          {
            num: 23, title: 'Atelier Impression 3D', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Conversions de masses', 'Produit en croix'],
            hint: `Pense à convertir <strong>1 kg = 1 000 g</strong>.`,
            statement: `
              <p>L'imprimante 3D utilise <strong>18 g de filament</strong> pour fabriquer <strong>4 porte-clés</strong>.</p>
              <ol>
                <li>Quelle masse de filament faut-il pour une classe de <strong>26 élèves</strong> ?</li>
                <li>Avec une bobine de <strong>1 kg</strong> (1 000 g), combien de porte-clés entiers peut-on imprimer ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Filament pour 26 élèves',
                table: propTbl('Nombre de porte-clés', ['4', '26'], 'Filament (g)', ['18', '117'], [[1, 1]]),
                calc: calcLine(xVar(), frac('18 × 26', '4'), '117 g'),
                response: `Il faut <strong>117 g de filament</strong>.`
              },
              {
                title: 'Question 2 — Porte-clés entiers avec 1 000 g',
                table: propTbl('Nombre de porte-clés', ['4', '≈ 222,22'], 'Filament (g)', ['18', '1 000'], [[0, 1]]),
                calc: calcLine(xVar('y'), frac('4 × 1 000', '18'), '222,22', '≈'),
                response: `On peut imprimer <strong>222 porte-clés entiers</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { g1: 18, n1: 4, n2: 26 },
                { g1: 15, n1: 3, n2: 28 },
                { g1: 24, n1: 4, n2: 25 },
                { g1: 22, n1: 4, n2: 28 }
              ]);
              const g2 = (cfg.g1 * cfg.n2) / cfg.n1;
              const nbExact = (cfg.n1 * 1000) / cfg.g1;
              const nbInt = Math.floor(nbExact);
              return {
                statement: `<p>L'imprimante 3D utilise <strong>${cfg.g1} g de filament</strong> pour fabriquer <strong>${cfg.n1} porte-clés</strong>.</p>
                  <ol>
                    <li>Quelle masse de filament faut-il pour une classe de <strong>${cfg.n2} élèves</strong> ?</li>
                    <li>Avec une bobine de <strong>1 kg</strong> (1 000 g), combien de porte-clés entiers peut-on imprimer ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Filament pour ${cfg.n2} élèves`, table: propTbl('Nombre de porte-clés', [String(cfg.n1), String(cfg.n2)], 'Filament (g)', [String(cfg.g1), fmtFr(g2)], [[1, 1]]), calc: calcLine(xVar(), frac(`${cfg.g1} × ${cfg.n2}`, String(cfg.n1)), `${fmtFr(g2)} g`), response: `Il faut <strong>${fmtFr(g2)} g de filament</strong>.` },
                  { title: 'Question 2 — Porte-clés entiers avec 1 000 g', calc: calcLine(xVar('y'), frac(`${cfg.n1} × 1 000`, String(cfg.g1)), fmtFr(Math.round(nbExact * 100) / 100), '≈'), response: `On peut imprimer <strong>${nbInt} porte-clés entiers</strong>.` }
                ]
              };
            }
          },
          {
            num: 24, title: 'Import de Sneakers', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Taux de change (devises)', 'Produit en croix'],
            hint: `Ligne 1 : Prix en euros (€) • Ligne 2 : Prix en dollars ($).`,
            statement: `
              <p>Le taux de change du jour indique que <strong>100 €</strong> valent <strong>108 $</strong>.</p>
              <ol>
                <li>Une paire de baskets coûte <strong>162 $</strong>. Quel est son prix en euros ?</li>
                <li>Nolan a un budget maximal de <strong>120 €</strong>. Quel prix maximal en dollars peut-il payer ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Prix en euros pour 162 $',
                table: propTbl('Prix en euros (€)', ['100', '150'], 'Prix en dollars ($)', ['108', '162'], [[0, 1]]),
                calc: calcLine(xVar(), frac('100 × 162', '108'), '150 €'),
                response: `La paire coûte <strong>150 €</strong>.`
              },
              {
                title: 'Question 2 — Budget de 120 € en dollars',
                table: propTbl('Prix en euros (€)', ['100', '120'], 'Prix en dollars ($)', ['108', '129,60'], [[1, 1]]),
                calc: calcLine(xVar('y'), frac('108 × 120', '100'), '129,60 $'),
                response: `Nolan peut commander une paire jusqu'à <strong>129,60 $</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { usd100: 108, pUsd: 162, budEur: 120 },
                { usd100: 110, pUsd: 165, budEur: 140 },
                { usd100: 105, pUsd: 147, budEur: 120 },
                { usd100: 112, pUsd: 168, budEur: 150 }
              ]);
              const pEur = (100 * cfg.pUsd) / cfg.usd100;
              const maxUsd = Math.round(((cfg.usd100 * cfg.budEur) / 100) * 100) / 100;
              return {
                statement: `<p>Le taux de change du jour indique que <strong>100 €</strong> valent <strong>${cfg.usd100} $</strong>.</p>
                  <ol>
                    <li>Une paire de baskets coûte <strong>${cfg.pUsd} $</strong>. Quel est son prix en euros ?</li>
                    <li>Nolan a un budget maximal de <strong>${cfg.budEur} €</strong>. Quel prix maximal en dollars peut-il payer ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Prix en euros pour ${cfg.pUsd} $`, table: propTbl('Prix en euros (€)', ['100', fmtFr(pEur)], 'Prix en dollars ($)', [String(cfg.usd100), String(cfg.pUsd)], [[0, 1]]), calc: calcLine(xVar(), frac(`100 × ${cfg.pUsd}`, String(cfg.usd100)), `${fmtFr(pEur)} €`), response: `La paire coûte <strong>${fmtFr(pEur)} €</strong>.` },
                  { title: `Question 2 — Budget de ${cfg.budEur} € en dollars`, table: propTbl('Prix en euros (€)', ['100', String(cfg.budEur)], 'Prix en dollars ($)', [String(cfg.usd100), fmtFr(maxUsd)], [[1, 1]]), calc: calcLine(xVar('y'), frac(`${cfg.usd100} × ${cfg.budEur}`, '100'), `${fmtFr(maxUsd)} $`), response: `Nolan peut commander une paire jusqu'à <strong>${fmtFr(maxUsd)} $</strong>.` }
                ]
              };
            }
          }
        ]
      },
      {
        id: 5, shortName: 'F5', fullName: 'Feuille 5 : Notes sur 20 & Pourcentages',
        exercises: [
          {
            num: 25, title: 'Quel est mon meilleur contrôle ?', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Ramener une note sur 20', 'Comparer des proportions'],
            hint: `Place <strong>20</strong> dans la colonne « Note maximale » et cherche la note équivalente.`,
            statement: `
              <p>Voici les notes de Sofia cette semaine : <strong>SVT :</strong> 11,5/15 • <strong>Anglais :</strong> 7,5/10 • <strong>Maths :</strong> 28/35 • <strong>Histoire-Géo :</strong> 31/40.</p>
              <ol>
                <li>Ramène chacune de ces notes sur <strong>20</strong> <em>(arrondir au dixième si besoin)</em>.</li>
                <li>Classe les matières de la meilleure à la moins bonne.</li>
              </ol>`,
            items: [
              { badge: 'SVT', html: propTbl('Note', ['11,5', '≈ 15,3'], 'Max', ['15', '20'], [[0, 1]]) + calcLine('', frac('11,5 × 20', '15'), '15,3 / 20', '≈') },
              { badge: 'Anglais', html: propTbl('Note', ['7,5', '15'], 'Max', ['10', '20'], [[0, 1]]) + calcLine('', frac('7,5 × 20', '10'), '15 / 20') },
              { badge: 'Maths', html: propTbl('Note', ['28', '16'], 'Max', ['35', '20'], [[0, 1]]) + calcLine('', frac('28 × 20', '35'), '16 / 20') },
              { badge: 'Hist-Géo', html: propTbl('Note', ['31', '15,5'], 'Max', ['40', '20'], [[0, 1]]) + calcLine('', frac('31 × 20', '40'), '15,5 / 20') },
              { badge: 'Classement', fullWidth: true, html: `<strong>Maths (16)</strong> &gt; <strong>Histoire-Géo (15,5)</strong> &gt; <strong>SVT (15,3)</strong> &gt; <strong>Anglais (15)</strong>` }
            ],
            generate() {
              const subjects = [
                { name: 'SVT', max: pick([15, 30]) },
                { name: 'Anglais', max: pick([10, 25]) },
                { name: 'Maths', max: pick([35, 40]) },
                { name: 'Histoire-Géo', max: pick([25, 40]) }
              ];
              const usedSur20 = new Set();
              const data = subjects.map(s => {
                let raw, sur20;
                for (let tries = 0; tries < 20; tries++) {
                  const minScore = Math.ceil(s.max * 0.55);
                  const maxScore = Math.floor(s.max * 0.92);
                  raw = randInt(minScore, maxScore) + (Math.random() < 0.35 ? 0.5 : 0);
                  if (raw > s.max) raw = s.max - 0.5;
                  sur20 = Math.round((raw * 20 / s.max) * 10) / 10;
                  if (!usedSur20.has(sur20)) break;
                }
                usedSur20.add(sur20);
                const exact = Math.abs(raw * 20 / s.max - sur20) < 1e-9;
                return { ...s, raw, sur20, exact };
              });
              const sorted = [...data].sort((a, b) => b.sur20 - a.sur20);
              const listStr = data.map(d => `<strong>${d.name} :</strong> ${fmtFr(d.raw)}/${d.max}`).join(' • ');
              const rankStr = sorted.map(d => `<strong>${d.name} (${fmtFr(d.sur20)})</strong>`).join(' &gt; ');
              return {
                statement: `
                  <p>Voici les notes de Sofia cette semaine : ${listStr}.</p>
                  <ol>
                    <li>Ramène chacune de ces notes sur <strong>20</strong> <em>(arrondir au dixième si besoin)</em>.</li>
                    <li>Classe les matières de la meilleure à la moins bonne.</li>
                  </ol>`,
                items: [
                  ...data.map(d => ({
                    badge: d.name === 'Histoire-Géo' ? 'Hist-Géo' : d.name,
                    html: propTbl('Note', [fmtFr(d.raw), (d.exact ? '' : '≈ ') + fmtFr(d.sur20)], 'Max', [String(d.max), '20'], [[0, 1]]) + calcLine('', frac(`${fmtFr(d.raw)} × 20`, String(d.max)), `${fmtFr(d.sur20)} / 20`, d.exact ? '=' : '≈')
                  })),
                  { badge: 'Classement', fullWidth: true, html: rankStr }
                ]
              };
            }
          },
          {
            num: 26, title: 'Objectif Brevet', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Ramener une note sur 20', 'Produit en croix'],
            hint: `Tableau : Note obtenue (${xVar()} | 14) sur Note maximale (32 | 20).`,
            statement: `<p>Un contrôle est noté sur <strong>32 points</strong>. Lucas veut avoir au moins <strong>14 / 20</strong>. Combien de points sur 32 doit-il obtenir au minimum ?</p>`,
            steps: [
              {
                title: 'Calcul du minimum de points sur 32',
                table: propTbl('Note obtenue', ['22,4', '14'], 'Note maximale', ['32', '20'], [[0, 0]]),
                calc: calcLine(xVar(), frac('14 × 32', '20'), '22,4 points'),
                response: `Lucas doit obtenir au moins <strong>22,5 points sur 32</strong>.`
              }
            ],
            generate() {
              const bar = pick([25, 30, 32, 35, 40]);
              const goal = pick([12, 14, 15, 16]);
              const pts = (goal * bar) / 20;
              const minHalf = Math.ceil(pts * 2) / 2;
              return {
                hint: `Tableau : Note obtenue (${xVar()} | ${goal}) sur Note maximale (${bar} | 20).`,
                statement: `<p>Un contrôle est noté sur <strong>${bar} points</strong>. Lucas veut avoir au moins <strong>${goal} / 20</strong>. Combien de points sur ${bar} doit-il obtenir au minimum ?</p>`,
                steps: [
                  { title: `Calcul du minimum de points sur ${bar}`, table: propTbl('Note obtenue', [fmtFr(pts), String(goal)], 'Note maximale', [String(bar), '20'], [[0, 0]]), calc: calcLine(xVar(), frac(`${goal} × ${bar}`, '20'), `${fmtFr(pts)} points`), response: `Lucas doit obtenir au moins <strong>${fmtFr(minHalf)} points sur ${bar}</strong>.` }
                ]
              };
            }
          },
          {
            num: 27, title: 'Stats Gaming & Sport', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Calculer un pourcentage'],
            hint: `Utilise une colonne <strong>« Total = 100 »</strong>.`,
            statement: `
              <ol>
                <li><strong>Basket :</strong> 18 tirs réussis sur 25 tentés. Quel pourcentage de réussite ?</li>
                <li><strong>Fortnite :</strong> 6 Top 1 sur 40 parties. Quel pourcentage de victoires ?</li>
                <li><strong>Brevet :</strong> 105 admis sur 125 élèves. Quel pourcentage de réussite ?</li>
              </ol>`,
            items: [
              { badge: '1. Basket', html: propTbl('Réussis', ['18', '72'], 'Total', ['25', '100'], [[0, 1]]) + calcLine('', frac('18 × 100', '25'), '72 %') },
              { badge: '2. Fortnite', html: propTbl('Top 1', ['6', '15'], 'Parties', ['40', '100'], [[0, 1]]) + calcLine('', frac('6 × 100', '40'), '15 %') },
              { badge: '3. Brevet', html: propTbl('Admis', ['105', '84'], 'Élèves', ['125', '100'], [[0, 1]]) + calcLine('', frac('105 × 100', '125'), '84 %') }
            ],
            generate() {
              const t1 = pick([20, 25]);
              const r1 = randInt(Math.ceil(t1 * 0.45), Math.floor(t1 * 0.88));
              const p1 = (r1 * 100) / t1;

              const t2 = pick([40, 50]);
              const r2 = t2 === 40 ? pick([4, 6, 8, 10, 12, 14, 16]) : randInt(5, 18);
              const p2 = (r2 * 100) / t2;

              const t3 = pick([125, 200, 250]);
              const mult3 = t3 === 125 ? 5 : (t3 === 200 ? 2 : 5);
              const p3 = randInt(72, 94);
              const r3 = Math.round((p3 * t3) / 100 / mult3) * mult3;
              const p3Final = Math.round(((r3 * 100) / t3) * 10) / 10;

              return {
                statement: `
                  <ol>
                    <li><strong>Basket :</strong> ${r1} tirs réussis sur ${t1} tentés. Quel pourcentage de réussite ?</li>
                    <li><strong>Fortnite :</strong> ${r2} Top 1 sur ${t2} parties. Quel pourcentage de victoires ?</li>
                    <li><strong>Brevet :</strong> ${r3} admis sur ${t3} élèves. Quel pourcentage de réussite ?</li>
                  </ol>`,
                items: [
                  { badge: '1. Basket', html: propTbl('Réussis', [String(r1), fmtFr(p1)], 'Total', [String(t1), '100'], [[0, 1]]) + calcLine('', frac(`${r1} × 100`, String(t1)), `${fmtFr(p1)} %`) },
                  { badge: '2. Fortnite', html: propTbl('Top 1', [String(r2), fmtFr(p2)], 'Parties', [String(t2), '100'], [[0, 1]]) + calcLine('', frac(`${r2} × 100`, String(t2)), `${fmtFr(p2)} %`) },
                  { badge: '3. Brevet', html: propTbl('Admis', [String(r3), fmtFr(p3Final)], 'Élèves', [String(t3), '100'], [[0, 1]]) + calcLine('', frac(`${r3} × 100`, String(t3)), `${fmtFr(p3Final)} %`) }
                ]
              };
            }
          },
          {
            num: 28, title: 'Soldes & Sneakers', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Appliquer un pourcentage', 'Calculer un prix soldé'],
            hint: `Calcule d'abord le montant de la réduction, puis soustrais-le au prix initial.`,
            statement: `
              <p>Une paire de sneakers à <strong>140 €</strong> bénéficie de <strong>−30 %</strong>.</p>
              <ol>
                <li>Calcule le montant de la réduction en euros.</li>
                <li>Calcule le nouveau prix.</li>
                <li><em>Bonus :</em> Un maillot à <strong>95 €</strong> est soldé à <strong>−20 %</strong>. Quel est son prix final ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Montant de la réduction',
                table: propTbl('Montant (€)', ['140', '42'], 'Pourcentage (%)', ['100', '30'], [[0, 1]]),
                calc: calcLine('Réduction', frac('140 × 30', '100'), '42 €'),
                response: `La réduction est de <strong>42 €</strong>.`
              },
              {
                title: 'Question 2 — Nouveau prix',
                calc: calcLine('Prix soldé', '140 − 42', '98 €'),
                response: `La paire coûte désormais <strong>98 €</strong>.`
              },
              {
                title: 'Question 3 — Bonus : Maillot 95 € (−20 %)',
                table: propTbl('Montant (€)', ['95', '19'], 'Pourcentage (%)', ['100', '20'], [[0, 1]]),
                calc: `${calcLine('Réduction', frac('95 × 20', '100'), '19 €')}<div style="margin-top:8px;">${calcLine('Prix final', '95 − 19', '76 €')}</div>`,
                response: `Le maillot coûte <strong>76 €</strong>.`
              }
            ],
            generate() {
              const p1 = pick([120, 140, 160, 180]), t1 = pick([20, 25, 30, 40]);
              const r1 = (p1 * t1) / 100, fin1 = p1 - r1;
              const p2 = pick([75, 85, 95, 110]), t2 = 20;
              const r2 = (p2 * t2) / 100, fin2 = p2 - r2;
              return {
                statement: `<p>Une paire de sneakers à <strong>${p1} €</strong> bénéficie de <strong>−${t1} %</strong>.</p>
                  <ol>
                    <li>Calcule le montant de la réduction en euros.</li>
                    <li>Calcule le nouveau prix.</li>
                    <li><em>Bonus :</em> Un maillot à <strong>${p2} €</strong> est soldé à <strong>−${t2} %</strong>. Quel est son prix final ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Montant de la réduction', table: propTbl('Montant (€)', [String(p1), fmtFr(r1)], 'Pourcentage (%)', ['100', String(t1)], [[0, 1]]), calc: calcLine('Réduction', frac(`${p1} × ${t1}`, '100'), `${fmtFr(r1)} €`), response: `La réduction est de <strong>${fmtFr(r1)} €</strong>.` },
                  { title: 'Question 2 — Nouveau prix', calc: calcLine('Prix soldé', `${p1} − ${fmtFr(r1)}`, `${fmtFr(fin1)} €`), response: `La paire coûte désormais <strong>${fmtFr(fin1)} €</strong>.` },
                  { title: `Question 3 — Bonus : Maillot ${p2} € (−${t2} %)`, calc: `${calcLine('Réduction', frac(`${p2} × ${t2}`, '100'), `${fmtFr(r2)} €`)}<div style="margin-top:8px;">${calcLine('Prix final', `${p2} − ${fmtFr(r2)}`, `${fmtFr(fin2)} €`)}</div>`, response: `Le maillot coûte <strong>${fmtFr(fin2)} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 29, title: 'Communauté TikTok', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Appliquer un pourcentage'],
            hint: `100 % correspond aux 2 400 abonnés.`,
            statement: `
              <p>Un compte TikTok compte <strong>2 400 abonnés</strong>. <strong>65 %</strong> ont moins de 18 ans et <strong>15 %</strong> ont commenté la dernière vidéo.</p>
              <ol>
                <li>Combien d'abonnés ont moins de 18 ans ?</li>
                <li>Combien de personnes ont commenté ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Abonnés de moins de 18 ans (65 %)',
                table: propTbl('Abonnés', ['2 400', '1 560'], 'Pourcentage (%)', ['100', '65'], [[0, 1]]),
                calc: calcLine(xVar(), frac('2 400 × 65', '100'), '1 560 abonnés'),
                response: `<strong>1 560 abonnés</strong> ont moins de 18 ans.`
              },
              {
                title: 'Question 2 — Commentaires (15 %)',
                table: propTbl('Abonnés', ['2 400', '360'], 'Pourcentage (%)', ['100', '15'], [[0, 1]]),
                calc: calcLine(xVar('y'), frac('2 400 × 15', '100'), '360 personnes'),
                response: `<strong>360 personnes</strong> ont commenté.`
              }
            ],
            generate() {
              const tot = pick([1600, 2000, 2400, 3200, 4000]);
              const p1 = pick([55, 60, 65, 70]), p2 = pick([12, 15, 18, 25]);
              const n1 = (tot * p1) / 100, n2 = (tot * p2) / 100;
              return {
                hint: `100 % correspond aux ${tot.toLocaleString('fr-FR')} abonnés.`,
                statement: `<p>Un compte TikTok compte <strong>${tot.toLocaleString('fr-FR')} abonnés</strong>. <strong>${p1} %</strong> ont moins de 18 ans et <strong>${p2} %</strong> ont commenté la dernière vidéo.</p>
                  <ol>
                    <li>Combien d'abonnés ont moins de 18 ans ?</li>
                    <li>Combien de personnes ont commenté ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Abonnés de moins de 18 ans (${p1} %)`, table: propTbl('Abonnés', [tot.toLocaleString('fr-FR'), n1.toLocaleString('fr-FR')], 'Pourcentage (%)', ['100', String(p1)], [[0, 1]]), calc: calcLine(xVar(), frac(`${tot} × ${p1}`, '100'), `${n1.toLocaleString('fr-FR')} abonnés`), response: `<strong>${n1.toLocaleString('fr-FR')} abonnés</strong> ont moins de 18 ans.` },
                  { title: `Question 2 — Commentaires (${p2} %)`, table: propTbl('Abonnés', [tot.toLocaleString('fr-FR'), n2.toLocaleString('fr-FR')], 'Pourcentage (%)', ['100', String(p2)], [[0, 1]]), calc: calcLine(xVar('y'), frac(`${tot} × ${p2}`, '100'), `${n2.toLocaleString('fr-FR')} personnes`), response: `<strong>${n2.toLocaleString('fr-FR')} personnes</strong> ont commenté.` }
                ]
              };
            }
          },
          {
            num: 30, title: 'Retrouver les 100 %', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Retrouver la valeur initiale (100 %)', 'Pourcentages'],
            hint: `Ici, l'inconnue ${xVar()} est en face de <strong>100 %</strong> !`,
            statement: `
              <ol>
                <li>Un jeu vidéo affiche une réduction de <strong>12 €</strong>, soit <strong>20 %</strong> de son prix initial. Quel était son prix avant les soldes ?</li>
                <li>Dans un collège, <strong>168 demi-pensionnaires</strong> représentent <strong>42 %</strong> des élèves. Combien y a-t-il d'élèves au total ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Prix initial du jeu',
                table: propTbl('Montant (€)', ['12', '60'], 'Pourcentage (%)', ['20', '100'], [[0, 1]]),
                calc: calcLine(xVar(), frac('12 × 100', '20'), '60 €'),
                response: `Le jeu coûtait <strong>60 €</strong> avant les soldes.`
              },
              {
                title: 'Question 2 — Effectif total du collège',
                table: propTbl('Élèves', ['168', '400'], 'Pourcentage (%)', ['42', '100'], [[0, 1]]),
                calc: calcLine(xVar('y'), frac('168 × 100', '42'), '400 élèves'),
                response: `Il y a <strong>400 élèves</strong> au total.`
              }
            ],
            generate() {
              const p1 = pick([15, 20, 25, 30]);
              const orig = pick([40, 60, 80, 120]);
              const red = (orig * p1) / 100;
              const p2 = pick([35, 40, 42, 45, 55]);
              const totEl = pick([300, 400, 500, 600]);
              const dp = (totEl * p2) / 100;
              return {
                statement: `<ol>
                    <li>Un jeu vidéo affiche une réduction de <strong>${fmtFr(red)} €</strong>, soit <strong>${p1} %</strong> de son prix initial. Quel était son prix avant les soldes ?</li>
                    <li>Dans un collège, <strong>${dp} demi-pensionnaires</strong> représentent <strong>${p2} %</strong> des élèves. Combien y a-t-il d'élèves au total ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Prix initial du jeu', table: propTbl('Montant (€)', [fmtFr(red), String(orig)], 'Pourcentage (%)', [String(p1), '100'], [[0, 1]]), calc: calcLine(xVar(), frac(`${fmtFr(red)} × 100`, String(p1)), `${orig} €`), response: `Le jeu coûtait <strong>${orig} €</strong> avant les soldes.` },
                  { title: 'Question 2 — Effectif total du collège', table: propTbl('Élèves', [String(dp), String(totEl)], 'Pourcentage (%)', [String(p2), '100'], [[0, 1]]), calc: calcLine(xVar('y'), frac(`${dp} × 100`, String(p2)), `${totEl} élèves`), response: `Il y a <strong>${totEl} élèves</strong> au total.` }
                ]
              };
            }
          }
        ]
      },
      {
        id: 6, shortName: 'F6', fullName: 'Feuille 6 : Ratios, Partages & Coefficient multiplicateur (BO 2026)',
        exercises: [
          {
            num: 31, title: 'Partage proportionnel dans un ratio a : b (BO 2026)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Ratio a : b', 'Partage proportionnel & Diagramme en barres'],
            hint: `1) Additionne le nombre total de parts : <strong>5 + 11 = 16 parts</strong>.<br>2) Calcule la valeur d'<strong>1 part</strong> (48 ÷ 16), puis multiplie !`,
            statement: `<p>Simon et Mandy se partagent <strong>48 macarons</strong> dans le <strong>ratio 5 : 11</strong> (proportionnellement à 5 et 11).</p>
              <div class="svg-row">${svgRatioBar({ parts: [{ label:'Simon', count:5, color:'#dbeafe', stroke:'#2563eb' }, { label:'Mandy', count:11, color:'#dcfce7', stroke:'#16a34a' }], totalLabel: '48 macarons (16 parts)', caption: 'Diagramme en barres du ratio 5 : 11' })}</div>
              <p>Combien de macarons reçoit chacun d'eux ?</p>`,
            steps: [
              { title: 'Étape 1 — Nombre total de parts & Valeur d’une part', calc: calcLine('1 part', frac('48', '5 + 11') + ' = ' + frac('48', '16'), '3 macarons'), response: `Chaque part correspond à <strong>3 macarons</strong>.` },
              { title: 'Étape 2 — Part de chacun', table: propTbl('Nombre de parts', ['16 (total)', '1', '5 (Simon)', '11 (Mandy)'], 'Macarons', ['48', '3', '15', '33'], [[1, 2], [1, 3]]), calc: `${calcLine('Simon', '5 × 3', '15 macarons')}<div style="margin-top:6px;">${calcLine('Mandy', '11 × 3', '33 macarons')}</div>`, response: `Simon reçoit <strong>15 macarons</strong> et Mandy reçoit <strong>33 macarons</strong> (vérif : 15 + 33 = 48 ✓).` }
            ],
            generate() {
              const a = pick([2, 3, 4, 5]), b = pick([5, 7, 9, 11]);
              const u = randInt(2, 6), tot = (a + b) * u;
              return {
                hint: `1) Total de parts = <strong>${a} + ${b} = ${a + b}</strong>.<br>2) Valeur d'1 part = ${tot} ÷ ${a + b} !`,
                statement: `<p>Simon et Mandy se partagent <strong>${tot} macarons</strong> dans le <strong>ratio ${a} : ${b}</strong>.</p>
                  <div class="svg-row">${svgRatioBar({ parts: [{ label:'Simon', count:a, color:'#dbeafe', stroke:'#2563eb' }, { label:'Mandy', count:b, color:'#dcfce7', stroke:'#16a34a' }], totalLabel: `${tot} macarons (${a + b} parts)`, caption: `Ratio ${a} : ${b}` })}</div>
                  <p>Combien de macarons reçoit chacun d'eux ?</p>`,
                steps: [
                  { title: 'Étape 1 — Valeur d’une part', calc: calcLine('1 part', frac(String(tot), String(a + b)), `${u} macarons`), response: `Une part vaut <strong>${u} macarons</strong>.` },
                  { title: 'Étape 2 — Part de chacun', table: propTbl('Nombre de parts', [`${a + b} (total)`, '1', `${a} (Simon)`, `${b} (Mandy)`], 'Macarons', [String(tot), String(u), String(a * u), String(b * u)], [[1, 2], [1, 3]]), calc: `${calcLine('Simon', `${a} × ${u}`, `${a * u} macarons`)}<div style="margin-top:6px;">${calcLine('Mandy', `${b} × ${u}`, `${b * u} macarons`)}</div>`, response: `Simon reçoit <strong>${a * u} macarons</strong> et Mandy <strong>${b * u} macarons</strong>.` }
                ]
              };
            }
          },
          {
            num: 32, title: 'Coefficient multiplicateur : Augmenter ou Diminuer de t %', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Coefficient multiplicateur', 'Pourcentages d’évolution'],
            hint: `• <strong>Augmenter de t %</strong> → multiplier par <strong>1 + t/100</strong>.<br>• <strong>Diminuer de t %</strong> → multiplier par <strong>1 − t/100</strong>.`,
            statement: `<p>Utilise un <strong>coefficient multiplicateur</strong> pour calculer le nouveau prix dans chacun des 4 cas :</p>
              <ol>
                <li>Un maillot à <strong>60 €</strong> augmente de <strong>15 %</strong> ;</li>
                <li>Un casque gaming à <strong>80 €</strong> baisse de <strong>20 %</strong> ;</li>
                <li>Un abonnement à <strong>25 €</strong> augmente de <strong>8 %</strong> ;</li>
                <li>Un vélo à <strong>300 €</strong> baisse de <strong>35 %</strong>.</li>
              </ol>`,
            items: [
              { badge: '1. +15 %', html: calcLine('Prix', '60 × 1,15', '69 €') },
              { badge: '2. −20 %', html: calcLine('Prix', '80 × 0,80', '64 €') },
              { badge: '3. +8 %', html: calcLine('Prix', '25 × 1,08', '27 €') },
              { badge: '4. −35 %', html: calcLine('Prix', '300 × 0,65', '195 €') }
            ],
            generate() {
              const p1 = pick([40, 60, 80, 120]), t1 = pick([10, 15, 20, 25]);
              const p2 = pick([50, 70, 90, 150]), t2 = pick([10, 20, 30, 40]);
              const p3 = pick([20, 50, 100]), t3 = pick([5, 8, 12]);
              const p4 = pick([200, 300, 400]), t4 = pick([15, 25, 35]);
              return {
                statement: `<p>Utilise un <strong>coefficient multiplicateur</strong> pour calculer le nouveau prix dans chacun des 4 cas :</p>
                  <ol>
                    <li>Un maillot à <strong>${p1} €</strong> augmente de <strong>${t1} %</strong> ;</li>
                    <li>Un casque gaming à <strong>${p2} €</strong> baisse de <strong>${t2} %</strong> ;</li>
                    <li>Un abonnement à <strong>${p3} €</strong> augmente de <strong>${t3} %</strong> ;</li>
                    <li>Un vélo à <strong>${p4} €</strong> baisse de <strong>${t4} %</strong>.</li>
                  </ol>`,
                items: [
                  { badge: `1. +${t1} %`, html: calcLine('Prix', `${p1} × ${fmtFr(1 + t1 / 100)}`, `${fmtFr(p1 * (1 + t1 / 100))} €`) },
                  { badge: `2. −${t2} %`, html: calcLine('Prix', `${p2} × ${fmtFr(1 - t2 / 100)}`, `${fmtFr(p2 * (1 - t2 / 100))} €`) },
                  { badge: `3. +${t3} %`, html: calcLine('Prix', `${p3} × ${fmtFr(1 + t3 / 100)}`, `${fmtFr(p3 * (1 + t3 / 100))} €`) },
                  { badge: `4. −${t4} %`, html: calcLine('Prix', `${p4} × ${fmtFr(1 - t4 / 100)}`, `${fmtFr(p4 * (1 - t4 / 100))} €`) }
                ]
              };
            }
          },
          {
            num: 33, title: "Cherche l'erreur ! (Coefficient multiplicateur)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Coefficient multiplicateur'],
            hint: `Si on multiplie par <strong>0,20</strong>, on calcule le montant de la réduction (pas le prix final) !`,
            statement: `<p>Une paire d'écouteurs à <strong>50 €</strong> est soldée à <strong>−20 %</strong>. Bastien multiplie 50 par 0,20 et trouve <strong>10 €</strong>.</p>
              <ol>
                <li>Que représente réellement le nombre 10 € trouvé par Bastien ?</li>
                <li>Par quel coefficient multiplicateur faut-il multiplier 50 € pour trouver directement le prix soldé ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Bastien', response: `10 € représente le <strong>montant de la réduction</strong> (20 % de 50 €), pas le prix à payer !` },
              { title: 'Question 2 — Bon coefficient multiplicateur', calc: calcLine('Prix soldé', '50 × (1 − 0,20) = 50 × 0,80', '40 €'), response: `Il faut multiplier par <strong>0,80</strong> : les écouteurs coûtent <strong>40 €</strong>.` }
            ],
            generate() {
              const p = pick([40, 50, 60, 80, 120]);
              const t = pick([15, 20, 25, 30]);
              const rem = (p * t) / 100;
              const cm = fmtFr(1 - t / 100);
              const cmWrong = fmtFr(t / 100);
              const finalP = fmtFr(p - rem);
              return {
                hint: `Si on multiplie par <strong>${cmWrong}</strong>, on calcule le montant de la réduction (pas le prix final) !`,
                statement: `<p>Une paire d'écouteurs à <strong>${p} €</strong> est soldée à <strong>−${t} %</strong>. Bastien multiplie ${p} par ${cmWrong} et trouve <strong>${fmtFr(rem)} €</strong>.</p>
                  <ol>
                    <li>Que représente réellement le nombre ${fmtFr(rem)} € trouvé par Bastien ?</li>
                    <li>Par quel coefficient multiplicateur faut-il multiplier ${p} € pour trouver directement le prix soldé ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Erreur de Bastien', response: `${fmtFr(rem)} € représente le <strong>montant de la réduction</strong> (${t} % de ${p} €), pas le prix à payer !` },
                  { title: 'Question 2 — Bon coefficient multiplicateur', calc: calcLine('Prix soldé', `${p} × (1 − ${cmWrong}) = ${p} × ${cm}`, `${finalP} €`), response: `Il faut multiplier par <strong>${cm}</strong> : les écouteurs coûtent <strong>${finalP} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 34, title: 'Ratio à 3 parts a : b : c (Exemple officiel BO 2026)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Ratio a : b : c', 'Partage proportionnel & Diagramme en barres'],
            hint: `Simon a <strong>3 parts</strong> qui représentent <strong>9 macarons</strong> : combien vaut <strong>1 seule part</strong> ?`,
            statement: `<p>Ahmed, Simon et Mandy se partagent des macarons dans le <strong>ratio 4 : 3 : 2</strong> (proportionnellement à 4, 3 et 2). On sait que <strong>Simon en a 9</strong>.</p>
              <div class="svg-row">${svgRatioBar({ parts: [{ label:'Ahmed', count:4, color:'#dbeafe', stroke:'#2563eb' }, { label:'Simon', count:3, color:'#fef3c7', stroke:'#d97706' }, { label:'Mandy', count:2, color:'#dcfce7', stroke:'#16a34a' }], caption: 'Ratio 4 : 3 : 2 (Simon = 9 macarons)' })}</div>
              <ol>
                <li>Combien de macarons représente <strong>1 part</strong> ?</li>
                <li>Combien de macarons ont <strong>Ahmed</strong> et <strong>Mandy</strong> ? Quel est le nombre total de macarons ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Valeur d’une part', calc: calcLine('1 part', frac('9', '3'), '3 macarons'), response: `Simon a 3 parts = 9 macarons, donc 1 part = <strong>3 macarons</strong>.` },
              { title: 'Question 2 — Parts d’Ahmed, de Mandy & Total', table: propTbl('Parts', ['4 (Ahmed)', '3 (Simon)', '2 (Mandy)', '9 (Total)'], 'Macarons', ['12', '9', '6', '27'], [[1, 0], [1, 2], [1, 3]]), calc: `${calcLine('Ahmed', '4 × 3', '12 macarons')} &nbsp; ${calcLine('Mandy', '2 × 3', '6 macarons')}<div style="margin-top:6px;">${calcLine('Total', '12 + 9 + 6', '27 macarons')}</div>`, response: `Ahmed en a <strong>12</strong>, Mandy en a <strong>6</strong>, soit <strong>27 macarons</strong> au total.` }
            ],
            generate() {
              const u = randInt(2, 7);
              return {
                statement: `<p>Ahmed, Simon et Mandy se partagent des macarons dans le <strong>ratio 4 : 3 : 2</strong>. On sait que <strong>Simon en a ${3 * u}</strong>.</p>
                  <div class="svg-row">${svgRatioBar({ parts: [{ label:'Ahmed', count:4, color:'#dbeafe', stroke:'#2563eb' }, { label:'Simon', count:3, color:'#fef3c7', stroke:'#d97706' }, { label:'Mandy', count:2, color:'#dcfce7', stroke:'#16a34a' }], caption: `Ratio 4 : 3 : 2 (Simon = ${3 * u})` })}</div>
                  <ol>
                    <li>Combien de macarons représente <strong>1 part</strong> ?</li>
                    <li>Combien de macarons ont <strong>Ahmed</strong> et <strong>Mandy</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Valeur d’une part', calc: calcLine('1 part', frac(String(3 * u), '3'), `${u} macarons`), response: `Une part vaut <strong>${u} macarons</strong>.` },
                  { title: 'Question 2 — Ahmed et Mandy', table: propTbl('Parts', ['4 (Ahmed)', '3 (Simon)', '2 (Mandy)', '9 (Total)'], 'Macarons', [String(4 * u), String(3 * u), String(2 * u), String(9 * u)], [[1, 0], [1, 2], [1, 3]]), calc: `${calcLine('Ahmed', `4 × ${u}`, `${4 * u}`)} &nbsp; ${calcLine('Mandy', `2 × ${u}`, `${2 * u}`)}`, response: `Ahmed en a <strong>${4 * u}</strong> et Mandy en a <strong>${2 * u}</strong> (total : ${9 * u}).` }
                ]
              };
            }
          },
          {
            num: 35, title: 'Pourcentage d’une réunion de deux groupes (BO 2026)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Pourcentages', 'Réunion de deux populations'],
            hint: `Attention, les deux groupes n'ont <strong>pas le même effectif</strong> : on ne peut pas faire la moyenne des pourcentages ! Calcule d'abord le nombre de filles puis le nombre de garçons musiciens.`,
            statement: `<p>Dans une classe de <strong>30 élèves</strong>, il y a <strong>20 filles</strong> et <strong>10 garçons</strong>. On sait que <strong>40 % des filles</strong> et <strong>10 % des garçons</strong> jouent d'un instrument de musique.</p>
              <ol>
                <li>Combien de filles jouent d'un instrument ? Combien de garçons ?</li>
                <li>Quel est le <strong>pourcentage d'élèves de toute la classe</strong> qui jouent d'un instrument ? <em>(Est-ce la moyenne de 40 % et 10 % ?)</em></li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Effectifs dans chaque groupe', table: propTbl('Filles', ['20', '8'], 'Pourcentage (%)', ['100', '40'], [[0, 1]]) + propTbl('Garçons', ['10', '1'], 'Pourcentage (%)', ['100', '10'], [[0, 1]]), calc: `${calcLine('Filles', '0,40 × 20', '8 filles')} &nbsp; ${calcLine('Garçons', '0,10 × 10', '1 garçon')}`, response: `Il y a <strong>8 filles</strong> et <strong>1 garçon</strong> musiciens, soit <strong>9 élèves</strong> au total.` },
              { title: 'Question 2 — Pourcentage global dans la classe', table: propTbl('Musiciens', ['9', '30'], 'Total classe', ['30', '100'], [[0, 1]]), calc: calcLine('Pourcentage', `${frac('9', '30')} × 100`, '30 %'), response: `<strong>30 % des élèves</strong> de la classe jouent d'un instrument (ce n'est <strong>pas</strong> 25 %, car il y a deux fois plus de filles que de garçons !).` }
            ],
            generate() {
              const cfg = pick([
                { f: 20, g: 10, pf: 40, pg: 10 }, // 8 + 1 = 9 / 30 = 30% (naive 25%)
                { f: 20, g: 10, pf: 50, pg: 20 }, // 10 + 2 = 12 / 30 = 40% (naive 35%)
                { f: 15, g: 10, pf: 40, pg: 20 }, // 6 + 2 = 8 / 25 = 32% (naive 30%)
                { f: 30, g: 20, pf: 60, pg: 10 }  // 18 + 2 = 20 / 50 = 40% (naive 35%)
              ]);
              const tot = cfg.f + cfg.g;
              const nf = (cfg.f * cfg.pf) / 100;
              const ng = (cfg.g * cfg.pg) / 100;
              const nTot = nf + ng;
              const pGlob = (nTot * 100) / tot;
              const naive = (cfg.pf + cfg.pg) / 2;
              return {
                hint: `Les deux groupes n'ont pas le même effectif (${cfg.f} et ${cfg.g}) : calcule le nombre de musiciens dans chaque groupe, additionne, puis divise par ${tot} !`,
                statement: `<p>Dans un groupe de <strong>${tot} élèves</strong>, il y a <strong>${cfg.f} filles</strong> et <strong>${cfg.g} garçons</strong>. On sait que <strong>${cfg.pf} % des filles</strong> et <strong>${cfg.pg} % des garçons</strong> jouent d'un instrument de musique.</p>
                  <ol>
                    <li>Combien de filles jouent d'un instrument ? Combien de garçons ?</li>
                    <li>Quel est le <strong>pourcentage global d'élèves</strong> qui jouent d'un instrument ? <em>(Est-ce la moyenne de ${cfg.pf} % et ${cfg.pg} % ?)</em></li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Effectifs dans chaque groupe', calc: `${calcLine('Filles', `${fmtFr(cfg.pf / 100)} × ${cfg.f}`, `${nf} filles`)} &nbsp; ${calcLine('Garçons', `${fmtFr(cfg.pg / 100)} × ${cfg.g}`, `${ng} garçon${ng > 1 ? 's' : ''}`)}`, response: `Il y a <strong>${nf} filles</strong> et <strong>${ng} garçon${ng > 1 ? 's' : ''}</strong>, soit <strong>${nTot} élèves</strong> au total.` },
                  { title: 'Question 2 — Pourcentage global', calc: calcLine('Pourcentage', `${frac(String(nTot), String(tot))} × 100`, `${fmtFr(pGlob)} %`), response: `<strong>${fmtFr(pGlob)} % des élèves</strong> jouent d'un instrument (et non la moyenne ${fmtFr(naive)} %, car les effectifs sont différents !).` }
                ]
              };
            }
          },
          {
            num: 36, title: 'Défi : Deux baisses successives (Soldes −20 % puis −10 %)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Évolutions successives', 'Coefficient multiplicateur'],
            hint: `Applique d'abord <strong>× 0,80</strong> (baisse de 20 %), puis applique <strong>× 0,90</strong> (baisse de 10 %) au nouveau prix !`,
            statement: `<p>Une paire de sneakers coûte <strong>100 €</strong>. Pendant la 1<sup>re</sup> démarque des soldes, son prix baisse de <strong>20 %</strong>. Pendant la 2<sup>e</sup> démarque, le nouveau prix baisse encore de <strong>10 %</strong>.</p>
              <ol>
                <li>Calcule le prix final après les deux baisses successives.</li>
                <li>La baisse globale est-elle égale à <strong>30 %</strong> ? Explique à l'aide du produit des coefficients multiplicateurs.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Prix final', table: propTbl('1re démarque (€)', ['100', '80'], 'Pourcentage (%)', ['100', '80'], [[0, 1]]) + propTbl('2e démarque (€)', ['80', '72'], 'Pourcentage (%)', ['100', '90'], [[0, 1]]), calc: calcLine('Prix final', '100 × 0,80 × 0,90 = 80 × 0,90', '72 €'), response: `Les sneakers coûtent finalement <strong>72 €</strong>.` },
              { title: 'Question 2 — Baisse globale réelle', calc: calcLine('Baisse globale', '0,80 × 0,90 = 0,72 = 1 − 0,28', '−28 %'), response: `<strong>Non !</strong> On n'additionne jamais deux pourcentages successifs : la baisse globale est de <strong>28 %</strong> (et non 30 %).` }
            ],
            generate() {
              const cfg = pick([
                { p: 100, t1: 20, t2: 10 },
                { p: 100, t1: 30, t2: 10 },
                { p: 100, t1: 20, t2: 25 },
                { p: 80, t1: 25, t2: 20 }
              ]);
              const c1 = 1 - cfg.t1 / 100;
              const c2 = 1 - cfg.t2 / 100;
              const cTot = Math.round(c1 * c2 * 10000) / 10000;
              const p1 = Math.round(cfg.p * c1 * 100) / 100;
              const pFin = Math.round(cfg.p * cTot * 100) / 100;
              const realDrop = Math.round((1 - cTot) * 1000) / 10;
              return {
                hint: `Applique d'abord <strong>× ${fmtFr(c1)}</strong> (−${cfg.t1} %), puis <strong>× ${fmtFr(c2)}</strong> (−${cfg.t2} %) au nouveau prix !`,
                statement: `<p>Une paire de sneakers coûte <strong>${cfg.p} €</strong>. Pendant la 1<sup>re</sup> démarque des soldes, son prix baisse de <strong>${cfg.t1} %</strong>. Pendant la 2<sup>e</sup> démarque, le nouveau prix baisse encore de <strong>${cfg.t2} %</strong>.</p>
                  <ol>
                    <li>Calcule le prix final après les deux baisses successives.</li>
                    <li>La baisse globale est-elle égale à <strong>${cfg.t1 + cfg.t2} %</strong> ? Explique à l'aide des coefficients multiplicateurs.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Prix final', calc: calcLine('Prix final', `${cfg.p} × ${fmtFr(c1)} × ${fmtFr(c2)} = ${fmtFr(p1)} × ${fmtFr(c2)}`, `${fmtFr(pFin)} €`), response: `Les sneakers coûtent finalement <strong>${fmtFr(pFin)} €</strong>.` },
                  { title: 'Question 2 — Baisse globale réelle', calc: calcLine('Baisse globale', `${fmtFr(c1)} × ${fmtFr(c2)} = ${fmtFr(cTot)} = 1 − ${fmtFr(1 - cTot)}`, `−${fmtFr(realDrop)} %`), response: `<strong>Non !</strong> La baisse globale réelle est de <strong>${fmtFr(realDrop)} %</strong> (et non ${cfg.t1 + cfg.t2} %).` }
                ]
              };
            }
          }
        ]
      },
      {
        id: 7, shortName: 'F7', fullName: 'Feuille 7 : Approfondissement, Physique-Chimie, Échelles & Défis',
        exercises: [
          {
            num: 37, title: "Vitesse d'une Formule 1", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Vitesse moyenne (Physique-Chimie)', 'Conversions de durées'],
            hint: `300 km/h signifie <strong>300 km en 60 minutes</strong>.`,
            statement: `
              <p>Une Formule 1 roule à <strong>300 km/h</strong> (300 km en 60 min).</p>
              <ol>
                <li>Quelle distance parcourt-elle en <strong>12 minutes</strong> ?</li>
                <li>Combien de minutes pour parcourir <strong>45 km</strong> ?</li>
                <li><em>Défi :</em> Une trottinette roule à <strong>25 km/h</strong>. Quelle distance en <strong>18 minutes</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Distance en 12 min', calc: calcLine(xVar(), frac('300 × 12', '60'), '60 km'), response: `Elle parcourt <strong>60 km</strong>.` },
              { title: 'Question 2 — Temps pour 45 km', calc: calcLine(xVar('y'), frac('45 × 60', '300'), '9 min'), response: `Il lui faut <strong>9 minutes</strong>.` },
              { title: 'Question 3 — Trottinette en 18 min', calc: calcLine('d', frac('25 × 18', '60'), '7,5 km'), response: `Elle parcourt <strong>7,5 km</strong>.` }
            ],
            generate() {
              const vF1 = pick([240, 300, 330, 360]);
              const t1 = pick([10, 12, 15, 20]);
              const d1 = (vF1 * t1) / 60;
              const t2 = pick([6, 9, 12]);
              const d2 = (vF1 * t2) / 60;
              const vT = pick([20, 25, 30]), t3 = pick([12, 18, 24]);
              const d3 = (vT * t3) / 60;
              return {
                hint: `${vF1} km/h signifie <strong>${vF1} km en 60 minutes</strong>.`,
                statement: `<p>Une Formule 1 roule à <strong>${vF1} km/h</strong> (${vF1} km en 60 min).</p>
                  <ol>
                    <li>Quelle distance parcourt-elle en <strong>${t1} minutes</strong> ?</li>
                    <li>Combien de minutes pour parcourir <strong>${fmtFr(d2)} km</strong> ?</li>
                    <li><em>Défi :</em> Une trottinette roule à <strong>${vT} km/h</strong>. Quelle distance en <strong>${t3} minutes</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Distance en ${t1} min`, calc: calcLine(xVar(), frac(`${vF1} × ${t1}`, '60'), `${fmtFr(d1)} km`), response: `Elle parcourt <strong>${fmtFr(d1)} km</strong>.` },
                  { title: `Question 2 — Temps pour ${fmtFr(d2)} km`, calc: calcLine(xVar('y'), frac(`${fmtFr(d2)} × 60`, String(vF1)), `${t2} min`), response: `Il lui faut <strong>${t2} minutes</strong>.` },
                  { title: `Question 3 — Trottinette en ${t3} min`, calc: calcLine('d', frac(`${vT} × ${t3}`, '60'), `${fmtFr(d3)} km`), response: `Elle parcourt <strong>${fmtFr(d3)} km</strong>.` }
                ]
              };
            }
          },
          {
            num: 38, title: 'Vrai ou faux bijou ?', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Masse volumique (Physique-Chimie)', 'Produit en croix'],
            hint: `Tableau : Volume (cm³ ou mL) ↔ Masse (g).`,
            statement: `
              <p><strong>1 cm<sup>3</sup> d'or pur</strong> pèse <strong>19,3 g</strong>.</p>
              <ol>
                <li>Une bague en or massif a un volume de <strong>2,5 cm<sup>3</sup></strong>. Quelle est sa masse ?</li>
                <li>Une chaîne de <strong>4 cm<sup>3</sup></strong> pèse <strong>35 g</strong>. Est-elle en or pur ?</li>
                <li><strong>1 L d'huile</strong> (1 000 mL) pèse <strong>920 g</strong>. Quelle est la masse de <strong>250 mL</strong> ? Quel volume pèse <strong>460 g</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Bague de 2,5 cm³', table: propTbl('Volume (cm³)', ['1', '2,5'], 'Masse (g)', ['19,3', '48,25'], [[1, 1]]), calc: calcLine('m', frac('19,3 × 2,5', '1'), '48,25 g'), response: `La bague pèse <strong>48,25 g</strong>.` },
              { title: 'Question 2 — Chaîne de 4 cm³', table: propTbl('Volume (cm³)', ['1', '4'], 'Masse or pur (g)', ['19,3', '77,2'], [[1, 1]]), calc: calcLine('m attendue', '19,3 × 4', '77,2 g'), response: `35 g ≠ 77,2 g : <strong>elle n'est pas en or pur</strong>.` },
              { title: 'Question 3 — Huile', table: propTbl('Volume (mL)', ['1 000', '250', '500'], 'Masse (g)', ['920', '230', '460'], [[1, 1], [0, 2]]), calc: `${calcLine('250 mL', frac('920 × 250', '1 000'), '230 g')}<div style="margin-top:8px;">${calcLine('460 g', frac('1 000 × 460', '920'), '500 mL')}</div>`, response: `250 mL pèsent <strong>230 g</strong> ; 460 g occupent <strong>500 mL</strong>.` }
            ],
            generate() {
              const vBague = pick([2, 2.5, 3, 3.5]);
              const mBague = Math.round(19.3 * vBague * 100) / 100;
              const vCh = pick([3, 4, 5]), mChFake = pick([28, 35, 42]);
              const mChPur = Math.round(19.3 * vCh * 10) / 10;
              const vH = pick([200, 250, 400]), mH = (920 * vH) / 1000;
              return {
                statement: `<p><strong>1 cm<sup>3</sup> d'or pur</strong> pèse <strong>19,3 g</strong>.</p>
                  <ol>
                    <li>Une bague en or massif a un volume de <strong>${fmtFr(vBague)} cm<sup>3</sup></strong>. Quelle est sa masse ?</li>
                    <li>Une chaîne de <strong>${vCh} cm<sup>3</sup></strong> pèse <strong>${mChFake} g</strong>. Est-elle en or pur ?</li>
                    <li><strong>1 L d'huile</strong> (1 000 mL) pèse <strong>920 g</strong>. Quelle est la masse de <strong>${vH} mL</strong> ? Quel volume pèse <strong>460 g</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Bague de ${fmtFr(vBague)} cm³`, calc: calcLine('m', `19,3 × ${fmtFr(vBague)}`, `${fmtFr(mBague)} g`), response: `La bague pèse <strong>${fmtFr(mBague)} g</strong>.` },
                  { title: `Question 2 — Chaîne de ${vCh} cm³`, calc: calcLine('m attendue', `19,3 × ${vCh}`, `${fmtFr(mChPur)} g`), response: `${mChFake} g ≠ ${fmtFr(mChPur)} g : <strong>elle n'est pas en or pur</strong>.` },
                  { title: 'Question 3 — Huile', calc: `${calcLine(`${vH} mL`, frac(`920 × ${vH}`, '1 000'), `${fmtFr(mH)} g`)}<div style="margin-top:8px;">${calcLine('460 g', frac('1 000 × 460', '920'), '500 mL')}</div>`, response: `${vH} mL pèsent <strong>${fmtFr(mH)} g</strong> ; 460 g occupent <strong>500 mL</strong>.` }
                ]
              };
            }
          },
          {
            num: 39, title: "Loi d'Ohm", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ["Loi d'Ohm (Physique-Chimie)", 'Produit en croix'],
            hint: `Tableau : Tension U (en V) ↔ Intensité I (en A).`,
            statement: `
              <p>Aux bornes d'une résistance, on mesure <strong>5 V</strong> pour <strong>0,2 A</strong>.</p>
              <ol>
                <li>Quelle tension <em>U</em> pour <strong>0,5 A</strong> ?</li>
                <li>Quelle intensité <em>I</em> pour <strong>15 V</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Tension pour 0,5 A', calc: calcLine('U', frac('5 × 0,5', '0,2'), '12,5 V'), response: `La tension vaut <strong>12,5 V</strong>.` },
              { title: 'Question 2 — Intensité pour 15 V', calc: calcLine('I', frac('0,2 × 15', '5'), '0,6 A'), response: `L'intensité vaut <strong>0,6 A</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { u1: 5, i1: 0.2, i2: 0.5, u3: 15 },
                { u1: 6, i1: 0.3, i2: 0.5, u3: 12 },
                { u1: 4, i1: 0.2, i2: 0.6, u3: 14 },
                { u1: 8, i1: 0.4, i2: 0.7, u3: 16 }
              ]);
              const u2 = Math.round(((cfg.u1 * cfg.i2) / cfg.i1) * 100) / 100;
              const i3 = Math.round(((cfg.i1 * cfg.u3) / cfg.u1) * 100) / 100;
              return {
                statement: `<p>Aux bornes d'une résistance, on mesure <strong>${cfg.u1} V</strong> pour <strong>${fmtFr(cfg.i1)} A</strong>.</p>
                  <ol>
                    <li>Quelle tension <em>U</em> pour <strong>${fmtFr(cfg.i2)} A</strong> ?</li>
                    <li>Quelle intensité <em>I</em> pour <strong>${cfg.u3} V</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Tension pour ${fmtFr(cfg.i2)} A`, calc: calcLine('U', frac(`${cfg.u1} × ${fmtFr(cfg.i2)}`, fmtFr(cfg.i1)), `${fmtFr(u2)} V`), response: `La tension vaut <strong>${fmtFr(u2)} V</strong>.` },
                  { title: `Question 2 — Intensité pour ${cfg.u3} V`, calc: calcLine('I', frac(`${fmtFr(cfg.i1)} × ${cfg.u3}`, String(cfg.u1)), `${fmtFr(i3)} A`), response: `L'intensité vaut <strong>${fmtFr(i3)} A</strong>.` }
                ]
              };
            }
          },
          {
            num: 40, title: 'Les échelles', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Échelles (Géographie)', 'Conversions de longueurs'],
            hint: `1 cm sur la carte = 250 m en réalité. Pense à convertir 1,5 km = 1 500 m.`,
            statement: `
              <p>Sur une carte au <strong>1 / 25 000</strong>, <strong>1 cm</strong> représente <strong>250 m</strong>.</p>
              <ol>
                <li>Distance sur la carte : <strong>8,4 cm</strong>. Quelle distance réelle en m, puis en km ?</li>
                <li>Distance réelle : <strong>1,5 km</strong> (1 500 m). Quelle distance sur la carte en cm ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Distance réelle', table: propTbl('Carte (cm)', ['1', '8,4'], 'Réalité (m)', ['250', '2 100'], [[1, 1]]), calc: calcLine('d', frac('250 × 8,4', '1'), '2 100 m = 2,1 km'), response: `La distance réelle est de <strong>2 100 m</strong>, soit <strong>2,1 km</strong>.` },
              { title: 'Question 2 — Distance sur la carte', table: propTbl('Carte (cm)', ['1', '6'], 'Réalité (m)', ['250', '1 500'], [[0, 1]]), calc: calcLine('d carte', frac('1 × 1 500', '250'), '6 cm'), response: `Sur la carte, cela mesure <strong>6 cm</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { ech: '25 000', mPerCm: 250, dCarte: 8.4, dKm: 1.5 },
                { ech: '25 000', mPerCm: 250, dCarte: 6.4, dKm: 2.0 },
                { ech: '50 000', mPerCm: 500, dCarte: 5.2, dKm: 3.5 },
                { ech: '20 000', mPerCm: 200, dCarte: 7.5, dKm: 1.8 }
              ]);
              const dRealM = Math.round(cfg.dCarte * cfg.mPerCm);
              const dRealKm = fmtFr(dRealM / 1000);
              const dM2 = Math.round(cfg.dKm * 1000);
              const cm2 = fmtFr(dM2 / cfg.mPerCm);
              return {
                hint: `1 cm sur la carte = ${cfg.mPerCm} m en réalité. Convertis ${fmtFr(cfg.dKm)} km = ${dM2.toLocaleString('fr-FR')} m.`,
                statement: `<p>Sur une carte au <strong>1 / ${cfg.ech}</strong>, <strong>1 cm</strong> représente <strong>${cfg.mPerCm} m</strong>.</p>
                  <ol>
                    <li>Distance sur la carte : <strong>${fmtFr(cfg.dCarte)} cm</strong>. Quelle distance réelle en m, puis en km ?</li>
                    <li>Distance réelle : <strong>${fmtFr(cfg.dKm)} km</strong> (${dM2.toLocaleString('fr-FR')} m). Quelle distance sur la carte en cm ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Distance réelle', table: propTbl('Carte (cm)', ['1', fmtFr(cfg.dCarte)], 'Réalité (m)', [String(cfg.mPerCm), dRealM.toLocaleString('fr-FR')], [[1, 1]]), calc: calcLine('d', `${cfg.mPerCm} × ${fmtFr(cfg.dCarte)}`, `${dRealM.toLocaleString('fr-FR')} m = ${dRealKm} km`), response: `La distance réelle est de <strong>${dRealM.toLocaleString('fr-FR')} m</strong>, soit <strong>${dRealKm} km</strong>.` },
                  { title: 'Question 2 — Distance sur la carte', table: propTbl('Carte (cm)', ['1', cm2], 'Réalité (m)', [String(cfg.mPerCm), dM2.toLocaleString('fr-FR')], [[0, 1]]), calc: calcLine('d carte', frac(String(dM2), String(cfg.mPerCm)), `${cm2} cm`), response: `Sur la carte, cela mesure <strong>${cm2} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 41, title: 'Téléchargement de mise à jour 24 Go', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Débit numérique & Conversions'],
            hint: `Compare les débits en 1 seconde, puis convertis <strong>24 Go = 24 000 Mo</strong>.`,
            statement: `
              <p>Une mise à jour pèse <strong>24 Go</strong> (24 000 Mo). <strong>Liam</strong> télécharge <strong>150 Mo en 2 s</strong> ; <strong>Jade</strong> télécharge <strong>400 Mo en 5 s</strong>.</p>
              <ol>
                <li>Qui a la connexion la plus rapide ?</li>
                <li>Combien de <strong>minutes</strong> faudra-t-il à Liam pour télécharger les 24 Go ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Débits en 1 seconde', table: propTbl('Liam : Données (Mo)', ['150', '75'], 'Temps (s)', ['2', '1'], [[0, 1]]) + propTbl('Jade : Données (Mo)', ['400', '80'], 'Temps (s)', ['5', '1'], [[0, 1]]), calc: `${calcLine('Liam', frac('150', '2'), '75 Mo/s')}<div style="margin-top:8px;">${calcLine('Jade', frac('400', '5'), '80 Mo/s')}</div>`, response: `<strong>Jade</strong> a la connexion la plus rapide (80 &gt; 75 Mo/s).` },
              { title: 'Question 2 — Temps pour Liam', table: propTbl('Données (Mo)', ['75', '24 000'], 'Temps (s)', ['1', '320'], [[1, 1]]), calc: calcLine('Temps', frac('24 000', '75'), '320 s = 5 min 20 s'), response: `Il faudra <strong>5 min 20 s</strong> à Liam.` }
            ],
            generate() {
              const cfg = pick([
                { go: 24, lMo: 150, lS: 2, jMo: 400, jS: 5 }, // L=75, J=80, tL=320s=5m20
                { go: 18, lMo: 120, lS: 2, jMo: 325, jS: 5 }, // L=60, J=65, tL=300s=5m00
                { go: 30, lMo: 150, lS: 2, jMo: 320, jS: 4 }, // L=75, J=80, tL=400s=6m40
                { go: 20, lMo: 160, lS: 2, jMo: 300, jS: 4 }  // L=80, J=75, tL=250s=4m10
              ]);
              const dL = cfg.lMo / cfg.lS, dJ = cfg.jMo / cfg.jS;
              const best = dJ > dL ? 'Jade' : 'Liam';
              const totMo = cfg.go * 1000;
              const sec = totMo / dL;
              const mn = Math.floor(sec / 60), rem = sec % 60;
              const durTxt = rem === 0 ? `${mn} min` : `${mn} min ${String(rem).padStart(2, '0')} s`;
              return {
                hint: `Compare les débits en 1 seconde, puis convertis <strong>${cfg.go} Go = ${totMo.toLocaleString('fr-FR')} Mo</strong>.`,
                statement: `<p>Une mise à jour pèse <strong>${cfg.go} Go</strong> (${totMo.toLocaleString('fr-FR')} Mo). <strong>Liam</strong> télécharge <strong>${cfg.lMo} Mo en ${cfg.lS} s</strong> ; <strong>Jade</strong> télécharge <strong>${cfg.jMo} Mo en ${cfg.jS} s</strong>.</p>
                  <ol>
                    <li>Qui a la connexion la plus rapide ?</li>
                    <li>Combien de <strong>minutes et secondes</strong> faudra-t-il à Liam pour télécharger les ${cfg.go} Go ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Débits en 1 seconde', calc: `${calcLine('Liam', frac(String(cfg.lMo), String(cfg.lS)), `${dL} Mo/s`)}<div style="margin-top:8px;">${calcLine('Jade', frac(String(cfg.jMo), String(cfg.jS)), `${dJ} Mo/s`)}</div>`, response: `<strong>${best}</strong> a la connexion la plus rapide (${Math.max(dL, dJ)} &gt; ${Math.min(dL, dJ)} Mo/s).` },
                  { title: 'Question 2 — Temps pour Liam', calc: calcLine('Temps', frac(String(totMo), String(dL)), `${sec} s = ${durTxt}`), response: `Il faudra <strong>${durTxt}</strong> à Liam.` }
                ]
              };
            }
          },
          {
            num: 42, title: "Le vrai coût d'un plein électrique", level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Enchaînement de produits en croix'],
            hint: `Enchaîne deux tableaux : Distance ↔ kWh, puis kWh ↔ Prix (€).`,
            statement: `
              <p>Une voiture électrique consomme <strong>16 kWh pour 100 km</strong>. L'électricité coûte <strong>0,25 € / kWh</strong>.</p>
              <ol>
                <li>Consommation en kWh pour <strong>350 km</strong> ?</li>
                <li>Coût en euros pour ces 350 km ?</li>
                <li>Distance maximale avec un budget de <strong>10 €</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Consommation pour 350 km', calc: calcLine('Énergie', frac('16 × 350', '100'), '56 kWh'), response: `La voiture consomme <strong>56 kWh</strong>.` },
              { title: 'Question 2 — Coût du trajet', calc: calcLine('Coût', '56 × 0,25', '14 €'), response: `Le trajet coûte <strong>14 €</strong>.` },
              { title: 'Question 3 — Distance avec 10 €', calc: `${calcLine('Énergie', frac('10 × 1', '0,25'), '40 kWh')}<div style="margin-top:8px;">${calcLine('Distance', frac('100 × 40', '16'), '250 km')}</div>`, response: `Avec 10 €, on peut parcourir <strong>250 km</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { conso: 16, prix: 0.25, d1: 350, bud: 10 }, // 56 kWh, 14 €, 40 kWh -> 250 km
                { conso: 15, prix: 0.20, d1: 300, bud: 9  }, // 45 kWh, 9 €, 45 kWh -> 300 km
                { conso: 16, prix: 0.20, d1: 250, bud: 8  }, // 40 kWh, 8 €, 40 kWh -> 250 km
                { conso: 20, prix: 0.25, d1: 320, bud: 15 }  // 64 kWh, 16 €, 60 kWh -> 300 km
              ]);
              const e1 = (cfg.conso * cfg.d1) / 100;
              const cost1 = Math.round(e1 * cfg.prix * 100) / 100;
              const eBud = cfg.bud / cfg.prix;
              const dBud = (100 * eBud) / cfg.conso;
              return {
                statement: `<p>Une voiture électrique consomme <strong>${cfg.conso} kWh pour 100 km</strong>. L'électricité coûte <strong>${fmtFr(cfg.prix)} € / kWh</strong>.</p>
                  <ol>
                    <li>Consommation en kWh pour <strong>${cfg.d1} km</strong> ?</li>
                    <li>Coût en euros pour ces ${cfg.d1} km ?</li>
                    <li>Distance maximale avec un budget de <strong>${cfg.bud} €</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Consommation pour ${cfg.d1} km`, calc: calcLine('Énergie', frac(`${cfg.conso} × ${cfg.d1}`, '100'), `${fmtFr(e1)} kWh`), response: `La voiture consomme <strong>${fmtFr(e1)} kWh</strong>.` },
                  { title: 'Question 2 — Coût du trajet', calc: calcLine('Coût', `${fmtFr(e1)} × ${fmtFr(cfg.prix)}`, `${fmtFr(cost1)} €`), response: `Le trajet coûte <strong>${fmtFr(cost1)} €</strong>.` },
                  { title: `Question 3 — Distance avec ${cfg.bud} €`, calc: `${calcLine('Énergie', frac(String(cfg.bud), fmtFr(cfg.prix)), `${fmtFr(eBud)} kWh`)}<div style="margin-top:8px;">${calcLine('Distance', frac(`100 × ${fmtFr(eBud)}`, String(cfg.conso)), `${fmtFr(dBud)} km`)}</div>`, response: `Avec ${cfg.bud} €, on peut parcourir <strong>${fmtFr(dBud)} km</strong>.` }
                ]
              };
            }
          }
        ]
      },
      /* ====================================================================
       * FEUILLE 5 : RATIOS, PARTAGES PROPORTIONNELS & COEFF. MULTIPLICATEUR (BO 2026)
       * ==================================================================== */
    ]
  });
})();
