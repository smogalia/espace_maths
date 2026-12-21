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
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : ÉGALITÉ, SIMPLIFICATION & COMPARAISON
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Égalité, Simplification & Comparaison',
        exercises: [
          {
            num: 1, title: 'Fractions égales à compléter', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Égalité de fractions', 'Multiples'],
            hint: `Cherche par quel nombre on a multiplié (ou divisé) le dénominateur, puis fais <strong>exactement la même opération</strong> au numérateur !`,
            statement: `<p>Complète les égalités suivantes pour trouver la valeur de ${xVar()} :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${frac('3', '4')} = ${frac(xVar(), '20')}</td>
                  <td>${frac('5', '6')} = ${frac('35', xVar())}</td>
                  <td>${frac('24', '30')} = ${frac(xVar(), '5')}</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>${frac('7', '3')} = ${frac(xVar(), '18')}</td>
                  <td>${frac('45', '36')} = ${frac('5', xVar())}</td>
                  <td>${frac('−2', '5')} = ${frac(xVar(), '25')}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine(xVar(), '3 × 5', '15') },
              { badge: 'B', html: calcLine(xVar(), '6 × 7', '42') },
              { badge: 'C', html: calcLine(xVar(), '24 ÷ 6', '4') },
              { badge: 'D', html: calcLine(xVar(), '7 × 6', '42') },
              { badge: 'E', html: calcLine(xVar(), '36 ÷ 9', '4') },
              { badge: 'F', html: calcLine(xVar(), '(−2) × 5', '−10') }
            ],
            generate() {
              const specs = [
                { badge: 'A', a: randInt(2, 5), b: randInt(3, 7), k: randInt(2, 6), mode: 'num' },
                { badge: 'B', a: randInt(2, 6), b: randInt(3, 7), k: randInt(2, 6), mode: 'den' },
                { badge: 'C', a: randInt(2, 5), b: randInt(3, 7), k: randInt(2, 5), mode: 'divNum' },
                { badge: 'D', a: randInt(2, 7), b: randInt(3, 6), k: randInt(2, 6), mode: 'num' },
                { badge: 'E', a: randInt(2, 5), b: randInt(3, 7), k: randInt(2, 6), mode: 'divDen' },
                { badge: 'F', a: -randInt(2, 5), b: randInt(3, 7), k: randInt(2, 5), mode: 'num' }
              ];
              const cases = specs.map(s => {
                if (s.mode === 'num') {
                  return { badge: s.badge, expr: `${rawF(s.a, s.b)} = ${frac(xVar(), String(s.b * s.k))}`, html: calcLine(xVar(), `${s.a < 0 ? `(−${Math.abs(s.a)})` : s.a} × ${s.k}`, s.a * s.k < 0 ? `−${Math.abs(s.a * s.k)}` : String(s.a * s.k)) };
                }
                if (s.mode === 'den') {
                  return { badge: s.badge, expr: `${frac(String(s.a), String(s.b))} = ${frac(String(s.a * s.k), xVar())}`, html: calcLine(xVar(), `${s.b} × ${s.k}`, String(s.b * s.k)) };
                }
                if (s.mode === 'divNum') {
                  return { badge: s.badge, expr: `${frac(String(s.a * s.k), String(s.b * s.k))} = ${frac(xVar(), String(s.b))}`, html: calcLine(xVar(), `${s.a * s.k} ÷ ${s.k}`, String(s.a)) };
                }
                return { badge: s.badge, expr: `${frac(String(s.a * s.k), String(s.b * s.k))} = ${frac(String(s.a), xVar())}`, html: calcLine(xVar(), `${s.b * s.k} ÷ ${s.k}`, String(s.b)) };
              });
              return {
                statement: `<p>Complète les égalités suivantes pour trouver la valeur de ${xVar()} :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 2, title: 'Simplifier au maximum (Fractions irréductibles)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Simplification de fractions', 'Critères de divisibilité'],
            hint: `Utilise les critères de divisibilité (par 2, 3, 5, 9 ou 10) ou les tables de multiplication pour trouver le plus grand diviseur commun.`,
            statement: `<p>Simplifie chaque fraction au maximum :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${frac('12', '18')}</td>
                  <td>${frac('25', '35')}</td>
                  <td>${frac('24', '32')}</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>${frac('27', '45')}</td>
                  <td>${frac('−16', '28')}</td>
                  <td>${frac('42', '63')}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', frac('12 ÷ 6', '18 ÷ 6'), frac('2', '3')) },
              { badge: 'B', html: calcLine('B', frac('25 ÷ 5', '35 ÷ 5'), frac('5', '7')) },
              { badge: 'C', html: calcLine('C', frac('24 ÷ 8', '32 ÷ 8'), frac('3', '4')) },
              { badge: 'D', html: calcLine('D', frac('27 ÷ 9', '45 ÷ 9'), frac('3', '5')) },
              { badge: 'E', html: calcLine('E', `−${frac('16 ÷ 4', '28 ÷ 4')}`, `−${frac('4', '7')}`) },
              { badge: 'F', html: calcLine('F', frac('42 ÷ 21', '63 ÷ 21'), frac('2', '3')) }
            ],
            generate() {
              const basePairs = shuffle([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 7], [3, 7], [4, 7], [5, 6], [5, 8]]).slice(0, 6);
              const badges = ['A', 'B', 'C', 'D', 'E', 'F'];
              const cases = basePairs.map(([a, b], i) => {
                const k = pick([3, 4, 5, 6, 7, 8, 9]);
                const neg = i === 4 ? -1 : 1;
                const n = neg * a * k, d = b * k;
                return {
                  badge: badges[i],
                  expr: rawF(n, d),
                  html: calcLine(badges[i], `${neg < 0 ? '−' : ''}${frac(`${a * k} ÷ ${k}`, `${b * k} ÷ ${k}`)}`, fmtF(n, d))
                };
              });
              return {
                statement: `<p>Simplifie chaque fraction au maximum :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Simplifications interdites)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Règles de simplification'],
            hint: `On ne peut barrer un nombre en haut et en bas <strong>que s'il est en facteur (multiplication)</strong>, jamais dans une addition !`,
            statement: `
              <p>Deux élèves ont voulu simplifier des fractions :</p>
              <ul>
                <li><strong>Léo</strong> écrit : ${frac('3 + 5', '3 + 7')} = ${frac('5', '7')} <em>(en barrant les deux 3)</em></li>
                <li><strong>Chloé</strong> écrit : ${frac('16', '64')} = ${frac('1', '4')} <em>(en barrant les deux chiffres 6)</em></li>
              </ul>
              <ol>
                <li>Explique pourquoi la méthode de Léo est fausse et donne la vraie valeur simplifiée de ${frac('3 + 5', '3 + 7')}.</li>
                <li>Le résultat de Chloé est-il juste ? Sa méthode est-elle valable pour autant ?</li>
              </ol>`,
            steps: [
              {
                title: "Question 1 — L'erreur de Léo",
                calc: calcLine(frac('3 + 5', '3 + 7'), `${frac('8', '10')} = ${frac('8 ÷ 2', '10 ÷ 2')}`, frac('4', '5')),
                response: `On ne peut <strong>jamais</strong> simplifier des termes d'une addition. La vraie valeur est ${frac('4', '5')} (et non ${frac('5', '7')}).`
              },
              {
                title: 'Question 2 — Le coup de chance de Chloé',
                calc: calcLine(frac('16', '64'), frac('16 ÷ 16', '64 ÷ 16'), frac('1', '4')),
                response: `Le résultat ${frac('1', '4')} est juste, mais la méthode est <strong>totalement fausse</strong> (c'est une coïncidence) : on doit diviser par 16, pas barrer des chiffres !`
              }
            ]
          },
          {
            num: 4, title: 'Comparer deux fractions', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Comparaison de fractions', 'Mise au même dénominateur'],
            hint: `Pour comparer deux fractions, mets-les au <strong>même dénominateur</strong> puis compare leurs numérateurs.`,
            statement: `<p>Compare les paires de fractions suivantes en utilisant les symboles &lt;, &gt; ou = :</p>
              <ol>
                <li>${frac('3', '4')} et ${frac('7', '8')}</li>
                <li>${frac('5', '6')} et ${frac('7', '9')}</li>
                <li>${frac('2', '3')} et ${frac('10', '15')}</li>
                <li>−${frac('3', '5')} et −${frac('7', '10')}</li>
              </ol>`,
            items: [
              { badge: '1', html: `${frac('3', '4')} = ${frac('6', '8')} &nbsp;→&nbsp; <span class="ans-value">${frac('3', '4')} &lt; ${frac('7', '8')}</span>` },
              { badge: '2', html: `${frac('15', '18')} et ${frac('14', '18')} &nbsp;→&nbsp; <span class="ans-value">${frac('5', '6')} &gt; ${frac('7', '9')}</span>` },
              { badge: '3', html: `${frac('2', '3')} = ${frac('10', '15')} &nbsp;→&nbsp; <span class="ans-value">${frac('2', '3')} = ${frac('10', '15')}</span>` },
              { badge: '4', html: `−${frac('6', '10')} et −${frac('7', '10')} &nbsp;→&nbsp; <span class="ans-value">−${frac('3', '5')} &gt; −${frac('7', '10')}</span>` }
            ],
            generate() {
              const d1 = pick([3, 4, 5]), k1 = pick([2, 3]), n1 = randInt(1, d1 - 1), n1b = randInt(1, d1 * k1 - 1);
              const sym1 = n1 * k1 < n1b ? '&lt;' : (n1 * k1 > n1b ? '&gt;' : '=');
              const n2a = randInt(2, 5), d2a = 6, n2b = randInt(2, 7), d2b = 9;
              const sym2 = n2a * 3 < n2b * 2 ? '&lt;' : (n2a * 3 > n2b * 2 ? '&gt;' : '=');
              const n3 = randInt(2, 5), d3 = pick([3, 4, 5, 7]), k3 = pick([3, 4, 5]);
              const n4a = -randInt(1, 4), d4a = 5, n4b = -randInt(2, 9), d4b = 10;
              const sym4 = n4a * 2 < n4b ? '&lt;' : (n4a * 2 > n4b ? '&gt;' : '=');
              return {
                statement: `<p>Compare les paires de fractions suivantes en utilisant les symboles &lt;, &gt; ou = :</p>
                  <ol>
                    <li>${frac(String(n1), String(d1))} et ${frac(String(n1b), String(d1 * k1))}</li>
                    <li>${frac(String(n2a), String(d2a))} et ${frac(String(n2b), String(d2b))}</li>
                    <li>${frac(String(n3), String(d3))} et ${frac(String(n3 * k3), String(d3 * k3))}</li>
                    <li>${rawF(n4a, d4a)} et ${rawF(n4b, d4b)}</li>
                  </ol>`,
                items: [
                  { badge: '1', html: `${frac(String(n1 * k1), String(d1 * k1))} et ${frac(String(n1b), String(d1 * k1))} → <span class="ans-value">${frac(String(n1), String(d1))} ${sym1} ${frac(String(n1b), String(d1 * k1))}</span>` },
                  { badge: '2', html: `${frac(String(n2a * 3), '18')} et ${frac(String(n2b * 2), '18')} → <span class="ans-value">${frac(String(n2a), String(d2a))} ${sym2} ${frac(String(n2b), String(d2b))}</span>` },
                  { badge: '3', html: `${frac(String(n3), String(d3))} = ${frac(String(n3 * k3), String(d3 * k3))} → <span class="ans-value">Égales (=)</span>` },
                  { badge: '4', html: `${rawF(n4a * 2, 10)} et ${rawF(n4b, 10)} → <span class="ans-value">${rawF(n4a, d4a)} ${sym4} ${rawF(n4b, d4b)}</span>` }
                ]
              };
            }
          },
          {
            num: 5, title: 'Qui a le meilleur taux de réussite au tir ?', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Comparaison de fractions', 'Problème concret'],
            hint: `Écris chaque performance sous forme de fraction (tirs réussis / tirs tentés), puis mets-les sur un même dénominateur (par exemple 60).`,
            statement: `<p>À l'entraînement de basket :</p>
              <ul>
                <li><strong>Aïcha</strong> réussit <strong>9 paniers sur 12</strong> ;</li>
                <li><strong>Yanis</strong> réussit <strong>11 paniers sur 15</strong> ;</li>
                <li><strong>Victor</strong> réussit <strong>14 paniers sur 20</strong>.</li>
              </ul>
              <p>Classe ces trois joueurs du plus précis au moins précis en justifiant à l'aide de fractions.</p>`,
            steps: [
              {
                title: 'Étape 1 — Mise au même dénominateur (60)',
                calc: `${calcLine('Aïcha', `${frac('9', '12')} = ${frac('3', '4')}`, frac('45', '60'))}<div style="margin-top:6px;">${calcLine('Yanis', frac('11 × 4', '15 × 4'), frac('44', '60'))}</div><div style="margin-top:6px;">${calcLine('Victor', frac('14 × 3', '20 × 3'), frac('42', '60'))}</div>`,
                response: `Sur 60, on obtient : Aïcha = <strong>${frac('45', '60')}</strong>, Yanis = <strong>${frac('44', '60')}</strong>, Victor = <strong>${frac('42', '60')}</strong>.`
              },
              {
                title: 'Étape 2 — Classement final',
                response: `<strong>Aïcha</strong> est la plus précise, suivie de <strong>Yanis</strong> puis de <strong>Victor</strong> (${frac('45', '60')} &gt; ${frac('44', '60')} &gt; ${frac('42', '60')}).`
              }
            ]
          },
          {
            num: 6, title: 'Stockage smartphone & Applications', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Simplification de fractions', 'Proportion'],
            hint: `Exprime chaque usage en fraction de <strong>128 Go</strong>, puis simplifie au maximum.`,
            statement: `<p>Le smartphone de Maël a une capacité totale de <strong>128 Go</strong>. Les jeux occupent <strong>48 Go</strong> et les vidéos/photos occupent <strong>32 Go</strong>.</p>
              <ol>
                <li>Quelle fraction simplifiée du stockage est occupée par les jeux ?</li>
                <li>Quelle fraction simplifiée est occupée par les vidéos/photos ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Fraction des jeux',
                calc: calcLine('Jeux', `${frac('48', '128')} = ${frac('48 ÷ 16', '128 ÷ 16')}`, frac('3', '8')),
                response: `Les jeux occupent <strong>${frac('3', '8')}</strong> du stockage.`
              },
              {
                title: 'Question 2 — Fraction des vidéos/photos',
                calc: calcLine('Vidéos', `${frac('32', '128')} = ${frac('32 ÷ 32', '128 ÷ 32')}`, frac('1', '4')),
                response: `Les vidéos et photos occupent <strong>${frac('1', '4')}</strong> du stockage.`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : ADDITION & SOUSTRACTION DE FRACTIONS
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Addition & Soustraction de fractions',
        exercises: [
          {
            num: 7, title: 'Dénominateurs égaux ou multiples', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Addition de fractions', 'Soustraction de fractions'],
            hint: `Transforme une seule des deux fractions pour obtenir le même dénominateur, puis simplifie le résultat si possible.`,
            statement: `<p>Calcule et simplifie si possible :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${frac('5', '9')} + ${frac('7', '9')}</td>
                  <td>${frac('3', '4')} + ${frac('5', '8')}</td>
                  <td>${frac('7', '10')} − ${frac('2', '5')}</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>${frac('5', '6')} − ${frac('1', '2')}</td>
                  <td>−${frac('3', '4')} + ${frac('5', '12')}</td>
                  <td>${frac('2', '3')} − ${frac('11', '9')}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', frac('12', '9'), frac('4', '3')) },
              { badge: 'B', html: calcLine('B', `${frac('6', '8')} + ${frac('5', '8')}`, frac('11', '8')) },
              { badge: 'C', html: calcLine('C', `${frac('7', '10')} − ${frac('4', '10')}`, frac('3', '10')) },
              { badge: 'D', html: calcLine('D', `${frac('5', '6')} − ${frac('3', '6')} = ${frac('2', '6')}`, frac('1', '3')) },
              { badge: 'E', html: calcLine('E', `−${frac('9', '12')} + ${frac('5', '12')} = −${frac('4', '12')}`, `−${frac('1', '3')}`) },
              { badge: 'F', html: calcLine('F', `${frac('6', '9')} − ${frac('11', '9')}`, `−${frac('5', '9')}`) }
            ],
            generate() {
              const makeCase = (badge, op, negFirst = false) => {
                const d1 = pick([2, 3, 4, 5]);
                const k = pick([2, 3]);
                const d2 = d1 * k;
                const n1 = (negFirst ? -1 : 1) * randInt(1, d1 + 1);
                const n2 = randInt(1, d2 - 1);
                const resN = op === '+' ? n1 * k + n2 : n1 * k - n2;
                const expr = `${rawF(n1, d1)} ${op} ${frac(String(n2), String(d2))}`;
                const step = `${rawF(n1 * k, d2)} ${op} ${frac(String(n2), String(d2))}`;
                return { badge, expr, html: calcLine(badge, step, fmtF(resN, d2)) };
              };
              const cases = [
                makeCase('A', '+'), makeCase('B', '+'), makeCase('C', '−'),
                makeCase('D', '−'), makeCase('E', '+', true), makeCase('F', '−')
              ];
              return {
                statement: `<p>Calcule et simplifie si possible :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 8, title: 'Dénominateurs quelconques', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Addition de fractions', 'Dénominateur commun'],
            hint: `Cherche un <strong>multiple commun</strong> aux deux dénominateurs (par exemple pour 3 et 4, prends 12 ; pour 4 et 6, prends 12).`,
            statement: `<p>Calcule et simplifie si possible :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${frac('2', '3')} + ${frac('1', '4')}</td>
                  <td>${frac('3', '5')} − ${frac('1', '2')}</td>
                  <td>${frac('5', '6')} + ${frac('3', '4')}</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>${frac('4', '5')} − ${frac('2', '3')}</td>
                  <td>−${frac('3', '4')} − ${frac('1', '6')}</td>
                  <td>−${frac('2', '5')} + ${frac('3', '7')}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `${frac('8', '12')} + ${frac('3', '12')}`, frac('11', '12')) },
              { badge: 'B', html: calcLine('B', `${frac('6', '10')} − ${frac('5', '10')}`, frac('1', '10')) },
              { badge: 'C', html: calcLine('C', `${frac('10', '12')} + ${frac('9', '12')}`, frac('19', '12')) },
              { badge: 'D', html: calcLine('D', `${frac('12', '15')} − ${frac('10', '15')}`, frac('2', '15')) },
              { badge: 'E', html: calcLine('E', `−${frac('9', '12')} − ${frac('2', '12')}`, `−${frac('11', '12')}`) },
              { badge: 'F', html: calcLine('F', `−${frac('14', '35')} + ${frac('15', '35')}`, frac('1', '35')) }
            ],
            generate() {
              const pairs = [[3, 4], [5, 2], [6, 4], [5, 3], [4, 6], [5, 7]];
              const ops = ['+', '−', '+', '−', '−', '+'];
              const negs = [false, false, false, false, true, true];
              const badges = ['A', 'B', 'C', 'D', 'E', 'F'];
              const cases = pairs.map(([d1, d2], i) => {
                const n1 = (negs[i] ? -1 : 1) * randInt(1, d1 - 1);
                const n2 = randInt(1, d2 - 1);
                const lcm = (d1 * d2) / gcd(d1, d2);
                const m1 = lcm / d1, m2 = lcm / d2;
                const resN = ops[i] === '+' ? n1 * m1 + n2 * m2 : n1 * m1 - n2 * m2;
                return {
                  badge: badges[i],
                  expr: `${rawF(n1, d1)} ${ops[i]} ${frac(String(n2), String(d2))}`,
                  html: calcLine(badges[i], `${rawF(n1 * m1, lcm)} ${ops[i]} ${frac(String(n2 * m2), String(lcm))}`, fmtF(resN, lcm))
                };
              });
              return {
                statement: `<p>Calcule et simplifie si possible :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 9, title: 'Additionner ou soustraire un nombre entier', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Addition d’un entier et d’une fraction', 'Soustraction'],
            hint: `Transforme le nombre entier en fraction de dénominateur 1, puis mets au même dénominateur (ex : 3 = ${frac('3', '1')} = ${frac('15', '5')}).`,
            statement: `<p>Calcule et donne le résultat sous forme d'une fraction simplifiée :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead>
                <tbody><tr>
                  <td>1 − ${frac('3', '7')}</td>
                  <td>3 + ${frac('2', '5')}</td>
                  <td>2 − ${frac('5', '4')}</td>
                  <td>−1 + ${frac('4', '9')}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `${frac('7', '7')} − ${frac('3', '7')}`, frac('4', '7')) },
              { badge: 'B', html: calcLine('B', `${frac('15', '5')} + ${frac('2', '5')}`, frac('17', '5')) },
              { badge: 'C', html: calcLine('C', `${frac('8', '4')} − ${frac('5', '4')}`, frac('3', '4')) },
              { badge: 'D', html: calcLine('D', `−${frac('9', '9')} + ${frac('4', '9')}`, `−${frac('5', '9')}`) }
            ],
            generate() {
              const specs = [
                { badge: 'A', k: 1, op: '−', d: pick([5, 7, 8, 9]) },
                { badge: 'B', k: randInt(2, 4), op: '+', d: pick([3, 4, 5, 7]) },
                { badge: 'C', k: randInt(2, 4), op: '−', d: pick([3, 4, 5, 6]) },
                { badge: 'D', k: -randInt(1, 3), op: '+', d: pick([4, 5, 7, 9]) }
              ];
              const cases = specs.map(s => {
                const n = randInt(1, s.d - 1);
                const resN = s.op === '+' ? s.k * s.d + n : s.k * s.d - n;
                const kStr = s.k < 0 ? `−${Math.abs(s.k)}` : String(s.k);
                return {
                  badge: s.badge,
                  expr: `${kStr} ${s.op} ${frac(String(n), String(s.d))}`,
                  html: calcLine(s.badge, `${rawF(s.k * s.d, s.d)} ${s.op} ${frac(String(n), String(s.d))}`, fmtF(resN, s.d))
                };
              });
              return {
                statement: `<p>Calcule et donne le résultat sous forme d'une fraction simplifiée :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td><td>${cases[3].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 10, title: "Cherche l'erreur ! (Addition de fractions)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Addition de fractions'],
            hint: `Pense à une demi-pizza plus une demi-pizza : ${frac('1', '2')} + ${frac('1', '2')} = 1 pizza entière, pas ${frac('2', '4')} !`,
            statement: `<p>Pour calculer ${frac('1', '2')} + ${frac('1', '3')}, Dylan écrit : ${frac('1', '2')} + ${frac('1', '3')} = ${frac('1 + 1', '2 + 3')} = ${frac('2', '5')}.</p>
              <ol>
                <li>Explique pourquoi le résultat de Dylan est impossible (compare ${frac('2', '5')} à ${frac('1', '2')}).</li>
                <li>Donne le bon calcul détaillé.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Pourquoi est-ce faux ?',
                response: `${frac('2', '5')} = 0,4 est <strong>plus petit</strong> que ${frac('1', '2')} = 0,5 ! En ajoutant un nombre positif à ${frac('1', '2')}, on ne peut pas obtenir moins que ${frac('1', '2')}. On n'additionne jamais les dénominateurs.`
              },
              {
                title: 'Question 2 — Bon calcul',
                calc: calcLine('', `${frac('1 × 3', '2 × 3')} + ${frac('1 × 2', '3 × 2')} = ${frac('3', '6')} + ${frac('2', '6')}`, frac('5', '6')),
                response: `La bonne somme est <strong>${frac('5', '6')}</strong>.`
              }
            ]
          },
          {
            num: 11, title: 'Budget argent de poche', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Addition & Soustraction de fractions', 'Fraction restante'],
            hint: `Le budget total représente l'unité <strong>1</strong>. Soustrais la fraction dépensée à <strong>1</strong>.`,
            statement: `<p>Ce mois-ci, Sofia dépense <strong>${frac('1', '3')}</strong> de son argent de poche en vêtements et <strong>${frac('2', '5')}</strong> en sorties avec ses amies. Elle économise le reste.</p>
              <ol>
                <li>Quelle fraction de son argent de poche a-t-elle dépensée au total ?</li>
                <li>Quelle fraction lui reste-t-il pour ses économies ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Fraction dépensée',
                calc: calcLine('Dépenses', `${frac('1', '3')} + ${frac('2', '5')} = ${frac('5', '15')} + ${frac('6', '15')}`, frac('11', '15')),
                response: `Sofia a dépensé <strong>${frac('11', '15')}</strong> de son argent de poche.`
              },
              {
                title: 'Question 2 — Fraction économisée',
                calc: calcLine('Reste', `1 − ${frac('11', '15')} = ${frac('15', '15')} − ${frac('11', '15')}`, frac('4', '15'))
                  + svgFracBar(15, [
                    { parts: 5, fill: '#bfdbfe', short: '5/15', label: 'Vêtements (1/3)' },
                    { parts: 6, fill: '#ddd6fe', short: '6/15', label: 'Sorties (2/5)' },
                    { parts: 4, fill: '#bbf7d0', short: '4/15', label: 'Économies' }
                  ], 'Budget total = 15/15 (1)'),
                response: `Il lui reste <strong>${frac('4', '15')}</strong> pour ses économies.`
              }
            ],
            generate() {
              const cfg = pick([
                { n1: 1, d1: 3, n2: 2, d2: 5, cd: 15, m1: 5, m2: 6 },
                { n1: 1, d1: 4, n2: 2, d2: 5, cd: 20, m1: 5, m2: 8 },
                { n1: 1, d1: 3, n2: 1, d2: 4, cd: 12, m1: 4, m2: 3 },
                { n1: 2, d1: 5, n2: 1, d2: 4, cd: 20, m1: 8, m2: 5 }
              ]);
              const spent = cfg.m1 + cfg.m2;
              const rem = cfg.cd - spent;
              return {
                statement: `<p>Ce mois-ci, Sofia dépense <strong>${frac(String(cfg.n1), String(cfg.d1))}</strong> de son argent de poche en vêtements et <strong>${frac(String(cfg.n2), String(cfg.d2))}</strong> en sorties avec ses amies. Elle économise le reste.</p>
                  <ol>
                    <li>Quelle fraction de son argent de poche a-t-elle dépensée au total ?</li>
                    <li>Quelle fraction lui reste-t-il pour ses économies ?</li>
                  </ol>`,
                steps: [
                  {
                    title: 'Question 1 — Fraction dépensée',
                    calc: calcLine('Dépenses', `${frac(String(cfg.n1), String(cfg.d1))} + ${frac(String(cfg.n2), String(cfg.d2))} = ${frac(String(cfg.m1), String(cfg.cd))} + ${frac(String(cfg.m2), String(cfg.cd))}`, fmtF(spent, cfg.cd)),
                    response: `Sofia a dépensé <strong>${fmtF(spent, cfg.cd)}</strong> de son argent de poche.`
                  },
                  {
                    title: 'Question 2 — Fraction économisée',
                    calc: calcLine('Reste', `1 − ${frac(String(spent), String(cfg.cd))} = ${frac(String(cfg.cd), String(cfg.cd))} − ${frac(String(spent), String(cfg.cd))}`, fmtF(rem, cfg.cd))
                      + svgFracBar(cfg.cd, [
                        { parts: cfg.m1, fill: '#bfdbfe', short: `${cfg.m1}/${cfg.cd}`, label: `Vêtements (${cfg.n1}/${cfg.d1})` },
                        { parts: cfg.m2, fill: '#ddd6fe', short: `${cfg.m2}/${cfg.cd}`, label: `Sorties (${cfg.n2}/${cfg.d2})` },
                        { parts: rem, fill: '#bbf7d0', short: `${rem}/${cfg.cd}`, label: 'Économies' }
                      ], `Budget total = ${cfg.cd}/${cfg.cd} (1)`),
                    response: `Il lui reste <strong>${fmtF(rem, cfg.cd)}</strong> pour ses économies.`
                  }
                ]
              };
            }
          },
          {
            num: 12, title: 'Randonnée au Piton de la Fournaise', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Addition & Soustraction de 3 fractions', 'Problème concret'],
            hint: `Choisis <strong>12</strong> comme dénominateur commun pour 4, 3 et 6.`,
            statement: `<p>Lors d'une randonnée de <strong>12 km</strong>, un groupe parcourt <strong>${frac('1', '4')}</strong> du trajet avant la première pause, puis <strong>${frac('1', '3')}</strong> avant le pique-nique, et enfin <strong>${frac('1', '6')}</strong> avant une dernière photo.</p>
              <ol>
                <li>Quelle fraction totale du trajet a déjà été parcourue ?</li>
                <li>Quelle fraction (et combien de kilomètres) reste-t-il à parcourir pour arriver ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Fraction parcourue',
                calc: calcLine('Parcouru', `${frac('1', '4')} + ${frac('1', '3')} + ${frac('1', '6')} = ${frac('3', '12')} + ${frac('4', '12')} + ${frac('2', '12')} = ${frac('9', '12')}`, frac('3', '4')),
                response: `Le groupe a déjà parcouru <strong>${frac('3', '4')}</strong> du trajet.`
              },
              {
                title: 'Question 2 — Reste à parcourir',
                calc: `${calcLine('Fraction', `1 − ${frac('3', '4')}`, frac('1', '4'))}<div style="margin-top:6px;">${calcLine('Distance', `${frac('1', '4')} × 12`, '3 km')}</div>`
                  + svgFracBar(12, [
                    { parts: 3, fill: '#bfdbfe', short: '3/12', label: '1re étape (1/4)' },
                    { parts: 4, fill: '#ddd6fe', short: '4/12', label: '2e étape (1/3)' },
                    { parts: 2, fill: '#fde68a', short: '2/12', label: '3e étape (1/6)' },
                    { parts: 3, fill: '#bbf7d0', short: '3/12 = 3 km', label: 'Reste' }
                  ], 'Trajet total = 12 km (12/12)'),
                response: `Il reste <strong>${frac('1', '4')}</strong> du trajet, soit <strong>3 km</strong>.`
              }
            ],
            generate() {
              const dist = pick([12, 16, 20, 24]);
              const remKm = dist / 4;
              return {
                statement: `<p>Lors d'une randonnée de <strong>${dist} km</strong> au volcan, un groupe parcourt <strong>${frac('1', '4')}</strong> du trajet avant la première pause, puis <strong>${frac('1', '3')}</strong> avant le pique-nique, et enfin <strong>${frac('1', '6')}</strong> avant une dernière photo.</p>
                  <ol>
                    <li>Quelle fraction totale du trajet a déjà été parcourue ?</li>
                    <li>Quelle fraction (et combien de kilomètres) reste-t-il à parcourir pour arriver ?</li>
                  </ol>`,
                steps: [
                  {
                    title: 'Question 1 — Fraction parcourue',
                    calc: calcLine('Parcouru', `${frac('1', '4')} + ${frac('1', '3')} + ${frac('1', '6')} = ${frac('3', '12')} + ${frac('4', '12')} + ${frac('2', '12')} = ${frac('9', '12')}`, frac('3', '4')),
                    response: `Le groupe a déjà parcouru <strong>${frac('3', '4')}</strong> du trajet.`
                  },
                  {
                    title: 'Question 2 — Reste à parcourir',
                    calc: `${calcLine('Fraction', `1 − ${frac('3', '4')}`, frac('1', '4'))}<div style="margin-top:6px;">${calcLine('Distance', `${frac('1', '4')} × ${dist}`, `${remKm} km`)}</div>`
                      + svgFracBar(12, [
                        { parts: 3, fill: '#bfdbfe', short: '3/12', label: '1re étape (1/4)' },
                        { parts: 4, fill: '#ddd6fe', short: '4/12', label: '2e étape (1/3)' },
                        { parts: 2, fill: '#fde68a', short: '2/12', label: '3e étape (1/6)' },
                        { parts: 3, fill: '#bbf7d0', short: `${remKm} km`, label: 'Reste (1/4)' }
                      ], `Trajet total = ${dist} km`),
                    response: `Il reste <strong>${frac('1', '4')}</strong> du trajet, soit <strong>${remKm} km</strong>.`
                  }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : MULTIPLICATION & DIVISION DE FRACTIONS
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Multiplication & Division de fractions',
        exercises: [
          {
            num: 13, title: 'Produits de deux fractions', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Multiplication de fractions', 'Simplification avant calcul'],
            hint: `Multiplie les numérateurs entre eux et les dénominateurs entre eux. Pense à <strong>simplifier</strong> le résultat !`,
            statement: `<p>Calcule les produits suivants et donne le résultat sous forme irréductible :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${frac('3', '5')} × ${frac('2', '7')}</td>
                  <td>${frac('4', '9')} × ${frac('3', '8')}</td>
                  <td>5 × ${frac('3', '10')}</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>−${frac('5', '6')} × ${frac('4', '15')}</td>
                  <td>(−${frac('7', '4')}) × (−${frac('8', '21')})</td>
                  <td>${frac('12', '25')} × ${frac('15', '16')}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', frac('3 × 2', '5 × 7'), frac('6', '35')) },
              { badge: 'B', html: calcLine('B', frac('12', '72'), frac('1', '6')) },
              { badge: 'C', html: calcLine('C', frac('15', '10'), frac('3', '2')) },
              { badge: 'D', html: calcLine('D', `−${frac('20', '90')}`, `−${frac('2', '9')}`) },
              { badge: 'E', html: calcLine('E', `+${frac('56', '84')}`, frac('2', '3')) },
              { badge: 'F', html: calcLine('F', frac('180', '400'), frac('9', '20')) }
            ],
            generate() {
              const specs = [
                { badge: 'A', a: randInt(2, 5), b: pick([5, 7]), c: randInt(1, 4), d: pick([3, 7, 9]) },
                { badge: 'B', a: 4, b: 9, c: 3, d: pick([8, 10, 12]) },
                { badge: 'C', a: pick([3, 4, 5, 6]), b: 1, c: randInt(2, 5), d: pick([6, 8, 10]) },
                { badge: 'D', a: -randInt(2, 5), b: 6, c: randInt(2, 5), d: pick([10, 15]) },
                { badge: 'E', a: -randInt(2, 5), b: 4, c: -randInt(2, 6), d: pick([9, 15]) },
                { badge: 'F', a: pick([6, 8, 12]), b: pick([15, 25]), c: pick([5, 10, 15]), d: pick([8, 12, 16]) }
              ];
              const cases = specs.map(s => {
                const expr = s.b === 1
                  ? `${s.a} × ${frac(String(s.c), String(s.d))}`
                  : `${s.a < 0 ? `(${rawF(s.a, s.b)})` : rawF(s.a, s.b)} × ${s.c < 0 ? `(${rawF(s.c, s.d)})` : rawF(s.c, s.d)}`;
                return {
                  badge: s.badge,
                  expr,
                  html: calcLine(s.badge, rawF(s.a * s.c, s.b * s.d), fmtF(s.a * s.c, s.b * s.d))
                };
              });
              return {
                statement: `<p>Calcule les produits suivants et donne le résultat sous forme irréductible :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 14, title: 'Divisions de fractions & Inverses', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Inverse d’une fraction', 'Division de fractions'],
            hint: `Règle d'or : <strong>diviser par une fraction, c'est multiplier par son inverse</strong> !`,
            statement: `<p>Calcule chaque quotient et simplifie si possible :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${frac('2', '5')} ÷ ${frac('3', '7')}</td>
                  <td>${frac('4', '3')} ÷ ${frac('8', '9')}</td>
                  <td>${frac('5', '6')} ÷ 3</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>4 ÷ ${frac('2', '3')}</td>
                  <td>−${frac('3', '4')} ÷ ${frac('9', '8')}</td>
                  <td>(−${frac('5', '7')}) ÷ (−${frac('10', '21')})</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `${frac('2', '5')} × ${frac('7', '3')}`, frac('14', '15')) },
              { badge: 'B', html: calcLine('B', `${frac('4', '3')} × ${frac('9', '8')} = ${frac('36', '24')}`, frac('3', '2')) },
              { badge: 'C', html: calcLine('C', `${frac('5', '6')} × ${frac('1', '3')}`, frac('5', '18')) },
              { badge: 'D', html: calcLine('D', `4 × ${frac('3', '2')} = ${frac('12', '2')}`, '6') },
              { badge: 'E', html: calcLine('E', `−${frac('3', '4')} × ${frac('8', '9')} = −${frac('24', '36')}`, `−${frac('2', '3')}`) },
              { badge: 'F', html: calcLine('F', `+${frac('5', '7')} × ${frac('21', '10')} = ${frac('105', '70')}`, frac('3', '2')) }
            ],
            generate() {
              const specs = [
                { badge: 'A', a: randInt(2, 5), b: pick([5, 7]), c: randInt(2, 5), d: pick([3, 7]) },
                { badge: 'B', a: pick([2, 4, 6]), b: 3, c: pick([4, 8]), d: 9 },
                { badge: 'C', a: randInt(2, 7), b: pick([4, 5, 6]), c: randInt(2, 5), d: 1 },
                { badge: 'D', a: randInt(2, 6), b: 1, c: pick([2, 3]), d: pick([3, 5, 7]) },
                { badge: 'E', a: -randInt(2, 5), b: 4, c: pick([3, 6, 9]), d: 8 },
                { badge: 'F', a: -randInt(2, 5), b: 7, c: -pick([5, 10]), d: 21 }
              ];
              const cases = specs.map(s => {
                const left = s.b === 1 ? String(s.a) : (s.a < 0 ? `(${rawF(s.a, s.b)})` : rawF(s.a, s.b));
                const right = s.d === 1 ? String(s.c) : (s.c < 0 ? `(${rawF(s.c, s.d)})` : rawF(s.c, s.d));
                return {
                  badge: s.badge,
                  expr: `${left} ÷ ${right}`,
                  html: calcLine(s.badge, `${left} × ${fmtF(s.d, s.c)}`, fmtF(s.a * s.d, s.b * s.c))
                };
              });
              return {
                statement: `<p>Calcule chaque quotient et simplifie si possible :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 15, title: "Prendre une fraction d'une quantité", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Fraction d’une quantité', 'Multiplication de fractions'],
            hint: `En mathématiques, le mot <strong>« de »</strong> se traduit par une <strong>multiplication (×)</strong> !`,
            statement: `<p>Calcule :</p>
              <ol>
                <li>Les <strong>${frac('3', '4')}</strong> de <strong>60 €</strong> ;</li>
                <li>Les <strong>${frac('2', '5')}</strong> de <strong>45 minutes</strong> ;</li>
                <li>Les <strong>${frac('2', '3')}</strong> des <strong>${frac('3', '5')}</strong> d'un gâteau ;</li>
                <li>La <strong>moitié</strong> des <strong>${frac('4', '7')}</strong> d'une récolte.</li>
              </ol>`,
            items: [
              { badge: '1', html: calcLine('', `${frac('3', '4')} × 60 = ${frac('180', '4')}`, '45 €') },
              { badge: '2', html: calcLine('', `${frac('2', '5')} × 45 = ${frac('90', '5')}`, '18 min') },
              { badge: '3', html: calcLine('', `${frac('2', '3')} × ${frac('3', '5')} = ${frac('6', '15')}`, frac('2', '5')) + svgFracSquare(5, 3, 3, 2, '6 cases sur 15 = 2/5 du carré') },
              { badge: '4', html: calcLine('', `${frac('1', '2')} × ${frac('4', '7')} = ${frac('4', '14')}`, frac('2', '7')) }
            ],
            generate() {
              const q1 = pick([20, 40, 60, 80, 120]), n1 = pick([1, 3]);
              const q2 = pick([25, 35, 45, 50, 60]), n2 = pick([2, 3, 4]);
              const d3 = pick([3, 4, 5]), n3a = randInt(1, d3 - 1), d3b = pick([5, 7, 9]);
              const n4 = pick([2, 4, 6]), d4 = pick([7, 9, 11]);
              return {
                statement: `<p>Calcule :</p>
                  <ol>
                    <li>Les <strong>${frac(String(n1), '4')}</strong> de <strong>${q1} €</strong> ;</li>
                    <li>Les <strong>${frac(String(n2), '5')}</strong> de <strong>${q2} minutes</strong> ;</li>
                    <li>Les <strong>${frac(String(n3a), String(d3))}</strong> des <strong>${frac(String(d3), String(d3b))}</strong> d'un gâteau ;</li>
                    <li>La <strong>moitié</strong> des <strong>${frac(String(n4), String(d4))}</strong> d'une récolte.</li>
                  </ol>`,
                items: [
                  { badge: '1', html: calcLine('', `${frac(String(n1), '4')} × ${q1}`, `${(n1 * q1) / 4} €`) },
                  { badge: '2', html: calcLine('', `${frac(String(n2), '5')} × ${q2}`, `${(n2 * q2) / 5} min`) },
                  { badge: '3', html: calcLine('', `${frac(String(n3a), String(d3))} × ${frac(String(d3), String(d3b))}`, fmtF(n3a, d3b)) + (d3b <= 7 ? svgFracSquare(d3b, d3, d3, n3a, `${n3a * d3} cases sur ${d3 * d3b}`) : '') },
                  { badge: '4', html: calcLine('', `${frac('1', '2')} × ${frac(String(n4), String(d4))}`, fmtF(n4, 2 * d4)) }
                ]
              };
            }
          },
          {
            num: 16, title: 'Cagnotte de classe (Fraction du reste)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Fraction du reste', 'Multiplication & Soustraction'],
            hint: `1) Calcule d'abord ce qui reste après le transport : 1 − ${frac('2', '5')}.<br>2) Multiplie ensuite ce reste par ${frac('1', '3')}.`,
            statement: `<p>Pour financer un voyage scolaire, une classe utilise <strong>${frac('2', '5')}</strong> de sa cagnotte pour le transport, puis <strong>${frac('1', '3')} du reste</strong> pour les visites.</p>
              <ol>
                <li>Quelle fraction de la cagnotte reste-t-il après avoir payé le transport ?</li>
                <li>Quelle fraction de la cagnotte totale représentent les visites ?</li>
                <li>Quelle fraction reste-t-il finalement pour les repas ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Reste après le transport',
                calc: calcLine('Reste', `1 − ${frac('2', '5')} = ${frac('5', '5')} − ${frac('2', '5')}`, frac('3', '5')),
                response: `Après le transport, il reste <strong>${frac('3', '5')}</strong> de la cagnotte.`
              },
              {
                title: 'Question 2 — Fraction pour les visites',
                calc: calcLine('Visites', `${frac('1', '3')} × ${frac('3', '5')} = ${frac('3', '15')}`, frac('1', '5')),
                response: `Les visites représentent <strong>${frac('1', '5')}</strong> de la cagnotte totale.`
              },
              {
                title: 'Question 3 — Fraction restante pour les repas',
                calc: calcLine('Repas', `1 − (${frac('2', '5')} + ${frac('1', '5')}) = 1 − ${frac('3', '5')}`, frac('2', '5'))
                  + svgFracBar(5, [
                    { parts: 2, fill: '#bfdbfe', short: '2/5', label: 'Transport (2/5)' },
                    { parts: 1, fill: '#fde68a', short: '1/5', label: 'Visites (1/3 du reste)' },
                    { parts: 2, fill: '#bbf7d0', short: '2/5', label: 'Repas (reste final)' }
                  ], 'Cagnotte totale = 5/5 (1/3 des 3 parts restantes = 1 part)'),
                response: `Il reste <strong>${frac('2', '5')}</strong> de la cagnotte pour les repas.`
              }
            ],
            generate() {
              const cfg = pick([
                { tN: 2, tD: 5, vN: 1, vD: 3 },
                { tN: 1, tD: 4, vN: 2, vD: 3 },
                { tN: 3, tD: 7, vN: 1, vD: 4 },
                { tN: 1, tD: 5, vN: 1, vD: 2 }
              ]);
              const rem1N = cfg.tD - cfg.tN;
              const visParts = (rem1N * cfg.vN) / cfg.vD;
              const finParts = cfg.tD - cfg.tN - visParts;
              return {
                statement: `<p>Pour financer un voyage scolaire, une classe utilise <strong>${frac(String(cfg.tN), String(cfg.tD))}</strong> de sa cagnotte pour le transport, puis <strong>${frac(String(cfg.vN), String(cfg.vD))} du reste</strong> pour les visites.</p>
                  <ol>
                    <li>Quelle fraction de la cagnotte reste-t-il après avoir payé le transport ?</li>
                    <li>Quelle fraction de la cagnotte totale représentent les visites ?</li>
                    <li>Quelle fraction reste-t-il finalement pour les repas ?</li>
                  </ol>`,
                steps: [
                  {
                    title: 'Question 1 — Reste après le transport',
                    calc: calcLine('Reste', `1 − ${frac(String(cfg.tN), String(cfg.tD))}`, fmtF(rem1N, cfg.tD)),
                    response: `Après le transport, il reste <strong>${fmtF(rem1N, cfg.tD)}</strong> de la cagnotte.`
                  },
                  {
                    title: 'Question 2 — Fraction pour les visites',
                    calc: calcLine('Visites', `${frac(String(cfg.vN), String(cfg.vD))} × ${frac(String(rem1N), String(cfg.tD))}`, fmtF(visParts, cfg.tD)),
                    response: `Les visites représentent <strong>${fmtF(visParts, cfg.tD)}</strong> de la cagnotte totale.`
                  },
                  {
                    title: 'Question 3 — Fraction restante pour les repas',
                    calc: calcLine('Repas', `1 − (${frac(String(cfg.tN), String(cfg.tD))} + ${frac(String(visParts), String(cfg.tD))})`, fmtF(finParts, cfg.tD))
                      + svgFracBar(cfg.tD, [
                        { parts: cfg.tN, fill: '#bfdbfe', short: `${cfg.tN}/${cfg.tD}`, label: 'Transport' },
                        { parts: visParts, fill: '#fde68a', short: `${visParts}/${cfg.tD}`, label: 'Visites' },
                        { parts: finParts, fill: '#bbf7d0', short: `${finParts}/${cfg.tD}`, label: 'Repas' }
                      ], `Cagnotte totale = ${cfg.tD}/${cfg.tD}`),
                    response: `Il reste <strong>${fmtF(finParts, cfg.tD)}</strong> de la cagnotte pour les repas.`
                  }
                ]
              };
            }
          },
          {
            num: 17, title: 'Partage de jus de fruits (Division)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Division de fractions', 'Problème concret'],
            hint: `Pour savoir combien de verres de ${frac('1', '5')} L on peut remplir avec 6 L, on <strong>divise</strong> 6 par ${frac('1', '5')}.`,
            statement: `<p>Pour la fête du collège, on dispose d'une fontaine contenant <strong>6 litres</strong> de jus de fruits. Chaque verre a une contenance de <strong>${frac('1', '5')} de litre</strong>.</p>
              <ol>
                <li>Combien de verres pleins peut-on servir avec cette fontaine ?</li>
                <li>Et si on utilise des gobelets de <strong>${frac('3', '10')} de litre</strong> ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Verres de 1/5 L',
                calc: calcLine('Verres', `6 ÷ ${frac('1', '5')} = 6 × 5`, '30 verres'),
                response: `On peut servir <strong>30 verres pleins</strong>.`
              },
              {
                title: 'Question 2 — Gobelets de 3/10 L',
                calc: calcLine('Gobelets', `6 ÷ ${frac('3', '10')} = 6 × ${frac('10', '3')} = ${frac('60', '3')}`, '20 gobelets'),
                response: `On peut servir <strong>20 gobelets pleins</strong>.`
              }
            ],
            generate() {
              const vol = pick([6, 9, 12]);
              const d1 = pick([4, 5]);
              const v1 = vol * d1;
              const v2 = (vol * 10) / 3;
              return {
                statement: `<p>Pour la fête du collège, on dispose d'une fontaine contenant <strong>${vol} litres</strong> de jus de fruits. Chaque verre a une contenance de <strong>${frac('1', String(d1))} de litre</strong>.</p>
                  <ol>
                    <li>Combien de verres pleins peut-on servir avec cette fontaine ?</li>
                    <li>Et si on utilise des gobelets de <strong>${frac('3', '10')} de litre</strong> ?</li>
                  </ol>`,
                steps: [
                  {
                    title: `Question 1 — Verres de 1/${d1} L`,
                    calc: calcLine('Verres', `${vol} ÷ ${frac('1', String(d1))} = ${vol} × ${d1}`, `${v1} verres`),
                    response: `On peut servir <strong>${v1} verres pleins</strong>.`
                  },
                  {
                    title: 'Question 2 — Gobelets de 3/10 L',
                    calc: calcLine('Gobelets', `${vol} ÷ ${frac('3', '10')} = ${vol} × ${frac('10', '3')} = ${frac(String(vol * 10), '3')}`, `${v2} gobelets`),
                    response: `On peut servir <strong>${v2} gobelets pleins</strong>.`
                  }
                ]
              };
            }
          },
          {
            num: 18, title: 'Découpage de ruban pour médailles', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Division de fractions', 'Problème concret'],
            hint: `Divise la longueur totale (${frac('9', '2')} m) par la longueur d'un ruban (${frac('3', '8')} m).`,
            statement: `<p>Un club sportif achète une bobine de ruban de <strong>${frac('9', '2')} mètres</strong> (4,5 m) pour fabriquer des tours de cou pour les médailles. Chaque médaille nécessite <strong>${frac('3', '8')} de mètre</strong> de ruban.</p>
              <p>Combien de médailles pourra-t-on équiper avec cette bobine ?</p>`,
            steps: [
              {
                title: 'Calcul du nombre de médailles',
                calc: calcLine('Nombre', `${frac('9', '2')} ÷ ${frac('3', '8')} = ${frac('9', '2')} × ${frac('8', '3')} = ${frac('72', '6')}`, '12 médailles'),
                response: `On pourra équiper exactement <strong>12 médailles</strong>.`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : PRIORITÉS OPÉRATOIRES, INTERDISCIPLINARITÉ & DÉFIS
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Priorités opératoires, Interdisciplinarité & Défis',
        exercises: [
          {
            num: 19, title: 'Priorités opératoires — Niveau 1', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Priorités opératoires', 'Multiplication & Addition de fractions'],
            hint: `La <strong>multiplication est prioritaire</strong> sur l'addition et la soustraction !`,
            statement: `<p>Calcule chaque expression et donne le résultat sous forme irréductible :</p>
              <ul>
                <li><strong>A =</strong> ${frac('1', '3')} + ${frac('2', '3')} × ${frac('5', '4')}</li>
                <li><strong>B =</strong> ${frac('7', '5')} − ${frac('2', '5')} × ${frac('3', '2')}</li>
              </ul>`,
            steps: [
              {
                title: 'Expression A',
                calc: calcLine('A', `${frac('1', '3')} + ${frac('10', '12')} = ${frac('1', '3')} + ${frac('5', '6')} = ${frac('2', '6')} + ${frac('5', '6')}`, frac('7', '6')),
                response: `<strong>A = ${frac('7', '6')}</strong>.`
              },
              {
                title: 'Expression B',
                calc: calcLine('B', `${frac('7', '5')} − ${frac('6', '10')} = ${frac('7', '5')} − ${frac('3', '5')}`, frac('4', '5')),
                response: `<strong>B = ${frac('4', '5')}</strong>.`
              }
            ],
            generate() {
              const dA = pick([3, 5]), nA1 = randInt(1, dA - 1), nA2 = randInt(1, dA - 1), nA3 = pick([3, 5]), dA3 = 2;
              const numA = nA1 * dA3 + nA2 * nA3, denA = dA * dA3;
              const dB = pick([4, 5, 7]), nB1 = randInt(2, dB + 2), nB2 = randInt(1, 3), nB3 = pick([1, 3]), dB3 = 2;
              const numB = nB1 * dB3 - nB2 * nB3, denB = dB * dB3;
              return {
                statement: `<p>Calcule chaque expression et donne le résultat sous forme irréductible :</p>
                  <ul>
                    <li><strong>A =</strong> ${frac(String(nA1), String(dA))} + ${frac(String(nA2), String(dA))} × ${frac(String(nA3), String(dA3))}</li>
                    <li><strong>B =</strong> ${frac(String(nB1), String(dB))} − ${frac(String(nB2), String(dB))} × ${frac(String(nB3), String(dB3))}</li>
                  </ul>`,
                steps: [
                  { title: 'Expression A', calc: calcLine('A', `${frac(String(nA1), String(dA))} + ${frac(String(nA2 * nA3), String(denA))}`, fmtF(numA, denA)), response: `<strong>A = ${fmtF(numA, denA)}</strong>.` },
                  { title: 'Expression B', calc: calcLine('B', `${frac(String(nB1), String(dB))} − ${frac(String(nB2 * nB3), String(denB))}`, fmtF(numB, denB)), response: `<strong>B = ${fmtF(numB, denB)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 20, title: 'Priorités avec parenthèses et divisions', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Priorités opératoires', 'Parenthèses & Division de fractions'],
            hint: `Calcule d'abord l'intérieur des <strong>parenthèses</strong>, puis transforme la division en multiplication par l'inverse.`,
            statement: `<p>Calcule et simplifie au maximum :</p>
              <ul>
                <li><strong>C =</strong> (${frac('1', '2')} + ${frac('1', '3')}) × ${frac('6', '5')}</li>
                <li><strong>D =</strong> (${frac('3', '4')} − ${frac('1', '2')}) ÷ ${frac('5', '8')}</li>
              </ul>`,
            steps: [
              {
                title: 'Expression C',
                calc: calcLine('C', `(${frac('3', '6')} + ${frac('2', '6')}) × ${frac('6', '5')} = ${frac('5', '6')} × ${frac('6', '5')}`, '1'),
                response: `<strong>C = 1</strong>.`
              },
              {
                title: 'Expression D',
                calc: calcLine('D', `(${frac('3', '4')} − ${frac('2', '4')}) ÷ ${frac('5', '8')} = ${frac('1', '4')} × ${frac('8', '5')} = ${frac('8', '20')}`, frac('2', '5')),
                response: `<strong>D = ${frac('2', '5')}</strong>.`
              }
            ],
            generate() {
              const c1 = randInt(1, 3), c2 = randInt(1, 2); // sur 2 et 3 -> /6
              const cSum = c1 * 3 + c2 * 2;
              const cM1 = pick([3, 6]), cM2 = pick([5, 7]);
              const d1 = pick([3, 5]), d2 = 1; // d1/4 - 1/2 = (d1-2)/4
              const dDiff = d1 - 2;
              const dDivN = pick([3, 5]), dDivD = pick([4, 8]);
              return {
                statement: `<p>Calcule et simplifie au maximum :</p>
                  <ul>
                    <li><strong>C =</strong> (${frac(String(c1), '2')} + ${frac(String(c2), '3')}) × ${frac(String(cM1), String(cM2))}</li>
                    <li><strong>D =</strong> (${frac(String(d1), '4')} − ${frac('1', '2')}) ÷ ${frac(String(dDivN), String(dDivD))}</li>
                  </ul>`,
                steps: [
                  { title: 'Expression C', calc: calcLine('C', `${frac(String(cSum), '6')} × ${frac(String(cM1), String(cM2))}`, fmtF(cSum * cM1, 6 * cM2)), response: `<strong>C = ${fmtF(cSum * cM1, 6 * cM2)}</strong>.` },
                  { title: 'Expression D', calc: calcLine('D', `${frac(String(dDiff), '4')} × ${frac(String(dDivD), String(dDivN))}`, fmtF(dDiff * dDivD, 4 * dDivN)), response: `<strong>D = ${fmtF(dDiff * dDivD, 4 * dDivN)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 21, title: 'Programme de calcul & Fractions', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Programme de calcul', 'Opérations sur les fractions'],
            hint: `Écris chaque étape clairement sous forme de fraction.`,
            statement: `<p>On considère le programme de calcul suivant :</p>
              <ul>
                <li>Choisir un nombre ;</li>
                <li>Ajouter <strong>${frac('1', '2')}</strong> ;</li>
                <li>Multiplier le résultat par <strong>${frac('4', '3')}</strong> ;</li>
                <li>Soustraire <strong>1</strong>.</li>
              </ul>
              <ol>
                <li>Quel résultat obtient-on en choisissant <strong>${frac('1', '4')}</strong> au départ ?</li>
                <li>Quel résultat obtient-on en choisissant <strong>2</strong> au départ ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Avec 1/4 au départ',
                calc: calcLine('Résultat', `(${frac('1', '4')} + ${frac('2', '4')}) × ${frac('4', '3')} − 1 = ${frac('3', '4')} × ${frac('4', '3')} − 1 = 1 − 1`, '0'),
                response: `Avec ${frac('1', '4')} au départ, on obtient <strong>0</strong>.`
              },
              {
                title: 'Question 2 — Avec 2 au départ',
                calc: calcLine('Résultat', `(2 + ${frac('1', '2')}) × ${frac('4', '3')} − 1 = ${frac('5', '2')} × ${frac('4', '3')} − 1 = ${frac('10', '3')} − ${frac('3', '3')}`, frac('7', '3')),
                response: `Avec 2 au départ, on obtient <strong>${frac('7', '3')}</strong>.`
              }
            ]
          },
          {
            num: 22, title: 'Géométrie — Aire et périmètre fractionnaires', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Aire et périmètre', 'Addition & Multiplication de fractions'],
            hint: `Aire = <strong>Longueur × largeur</strong> ; Périmètre = <strong>2 × (Longueur + largeur)</strong>.`,
            statement: `<p>Un rectangle a pour longueur <strong>${frac('7', '3')} cm</strong> et pour largeur <strong>${frac('5', '6')} cm</strong>.</p>
              <ol>
                <li>Calcule l'<strong>aire</strong> de ce rectangle (en cm²).</li>
                <li>Calcule le <strong>périmètre</strong> de ce rectangle (en cm).</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Aire du rectangle',
                calc: calcLine('Aire', `${frac('7', '3')} × ${frac('5', '6')}`, `${frac('35', '18')} cm²`),
                response: `L'aire du rectangle vaut <strong>${frac('35', '18')} cm²</strong>.`
              },
              {
                title: 'Question 2 — Périmètre du rectangle',
                calc: calcLine('Périmètre', `2 × (${frac('14', '6')} + ${frac('5', '6')}) = 2 × ${frac('19', '6')}`, `${frac('19', '3')} cm`),
                response: `Le périmètre du rectangle vaut <strong>${frac('19', '3')} cm</strong>.`
              }
            ]
          },
          {
            num: 23, title: 'Physique-Chimie : Résistances en dérivation', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Interdisciplinarité (Physique-Chimie)', 'Addition & Inverse de fractions'],
            hint: `Calcule d'abord ${frac('1', 'R')} en additionnant ${frac('1', '6')} + ${frac('1', '12')}, puis prends l'<strong>inverse</strong> pour trouver R !`,
            statement: `<p>En électricité, lorsqu'on branche deux résistances <em>R<sub>1</sub></em> et <em>R<sub>2</sub></em> en dérivation, la résistance équivalente <em>R</em> vérifie la formule :</p>
              <p style="text-align:center; font-weight:700;">${frac('1', 'R')} = ${frac('1', 'R₁')} + ${frac('1', 'R₂')}</p>
              <p>Calcule la résistance équivalente <em>R</em> (en Ohms, Ω) lorsque <strong>R<sub>1</sub> = 6 Ω</strong> et <strong>R<sub>2</sub> = 12 Ω</strong>.</p>`,
            steps: [
              {
                title: 'Étape 1 — Calcul de 1 / R',
                calc: calcLine(frac('1', 'R'), `${frac('1', '6')} + ${frac('1', '12')} = ${frac('2', '12')} + ${frac('1', '12')} = ${frac('3', '12')}`, frac('1', '4')),
                response: `On trouve ${frac('1', 'R')} = <strong>${frac('1', '4')}</strong>.`
              },
              {
                title: 'Étape 2 — Inverse pour trouver R',
                calc: calcLine('R', `inverse de ${frac('1', '4')}`, '4 Ω'),
                response: `La résistance équivalente vaut <strong>4 Ω</strong>.`
              }
            ]
          },
          {
            num: 24, title: 'Tâche complexe : Le tournoi sportif du collège', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Retrouver le total à partir d’une fraction'],
            hint: `1) Trouve la fraction des élèves inscrits en athlétisme.<br>2) Utilise le fait que cette fraction (${frac('9', '40')}) correspond à <strong>27 élèves</strong> (1 part = 27 ÷ 9).`,
            statement: `<p>Lors de la journée sportive du Collège Paul Hermann, <strong>${frac('2', '5')}</strong> des élèves de 4<sup>e</sup> choisissent le football, <strong>${frac('3', '8')}</strong> choisissent le basket, et les <strong>27 élèves restants</strong> choisissent l'athlétisme.</p>
              <ol>
                <li>Quelle fraction des élèves de 4<sup>e</sup> a choisi l'athlétisme ?</li>
                <li>Combien y a-t-il d'élèves de 4<sup>e</sup> au total dans ce tournoi ?</li>
              </ol>`,
            steps: [
              {
                title: "Question 1 — Fraction choisissant l'athlétisme",
                calc: `${calcLine('Foot + Basket', `${frac('2', '5')} + ${frac('3', '8')} = ${frac('16', '40')} + ${frac('15', '40')}`, frac('31', '40'))}<div style="margin-top:6px;">${calcLine('Athlétisme', `1 − ${frac('31', '40')}`, frac('9', '40'))}</div>`,
                response: `<strong>${frac('9', '40')}</strong> des élèves ont choisi l'athlétisme.`
              },
              {
                title: "Question 2 — Nombre total d'élèves",
                calc: calcLine('Total', `27 ÷ ${frac('9', '40')} = 27 × ${frac('40', '9')} = 3 × 40`, '120 élèves')
                  + svgFracBar(40, [
                    { parts: 16, fill: '#bfdbfe', short: '16/40', label: 'Foot (48 él.)' },
                    { parts: 15, fill: '#ddd6fe', short: '15/40', label: 'Basket (45 él.)' },
                    { parts: 9, fill: '#bbf7d0', short: '9/40 = 27 él.', label: 'Athlétisme' }
                  ], '9 parts = 27 élèves ⇒ 1 part = 3 élèves ⇒ 40 parts = 120 élèves'),
                response: `Il y a <strong>120 élèves de 4<sup>e</sup></strong> au total dans ce tournoi.`
              }
            ],
            generate() {
              const partVal = pick([2, 3, 4]);
              const athl = 9 * partVal;
              const tot = 40 * partVal;
              return {
                statement: `<p>Lors de la journée sportive du Collège Paul Hermann, <strong>${frac('2', '5')}</strong> des élèves de 4<sup>e</sup> choisissent le football, <strong>${frac('3', '8')}</strong> choisissent le basket, et les <strong>${athl} élèves restants</strong> choisissent l'athlétisme.</p>
                  <ol>
                    <li>Quelle fraction des élèves de 4<sup>e</sup> a choisi l'athlétisme ?</li>
                    <li>Combien y a-t-il d'élèves de 4<sup>e</sup> au total dans ce tournoi ?</li>
                  </ol>`,
                steps: [
                  {
                    title: "Question 1 — Fraction choisissant l'athlétisme",
                    calc: `${calcLine('Foot + Basket', `${frac('2', '5')} + ${frac('3', '8')} = ${frac('16', '40')} + ${frac('15', '40')}`, frac('31', '40'))}<div style="margin-top:6px;">${calcLine('Athlétisme', `1 − ${frac('31', '40')}`, frac('9', '40'))}</div>`,
                    response: `<strong>${frac('9', '40')}</strong> des élèves ont choisi l'athlétisme.`
                  },
                  {
                    title: "Question 2 — Nombre total d'élèves",
                    calc: calcLine('Total', `${athl} ÷ ${frac('9', '40')} = ${athl} × ${frac('40', '9')} = ${partVal} × 40`, `${tot} élèves`)
                      + svgFracBar(40, [
                        { parts: 16, fill: '#bfdbfe', short: '16/40', label: `Foot (${16 * partVal} él.)` },
                        { parts: 15, fill: '#ddd6fe', short: '15/40', label: `Basket (${15 * partVal} él.)` },
                        { parts: 9, fill: '#bbf7d0', short: `${athl} él.`, label: 'Athlétisme (9/40)' }
                      ], `9 parts = ${athl} élèves ⇒ 1 part = ${partVal} él. ⇒ Total = ${tot} élèves`),
                    response: `Il y a <strong>${tot} élèves de 4<sup>e</sup></strong> au total dans ce tournoi.`
                  }
                ]
              };
            }
          }
        ]
      }
    ]
  });
})();
