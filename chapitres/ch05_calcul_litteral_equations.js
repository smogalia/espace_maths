/* ==========================================================================
 * CHAPITRE 5 : CALCUL LITTÉRAL & ÉQUATIONS (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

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
    description: '4 feuilles • 24 exercices : Réduction, Simple distributivité, Factorisation, Programmes de calcul & Équations du 1er degré.',
    pronoteChapter: 'Nombres et calculs — Calcul littéral & Équations du 1er degré',
    hasBarModels: false,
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
          <ul style="margin:4px 0 6px 18px; padding:0;">
            <li>On supprime le signe « × » devant une lettre ou une parenthèse : <strong>3 × ${xVar()} = 3${xVar()}</strong> et <strong>${xVar()} × ${xVar()} = ${xVar()}²</strong>.</li>
            <li>On additionne uniquement les termes de <strong>même famille</strong> (${xVar()}² avec ${xVar()}², ${xVar()} avec ${xVar()}, nombres seuls ensemble).</li>
          </ul>
          <div class="method-formula">5${xVar()} + 3 − 2${xVar()} + 4 = 3${xVar()} + 7</div>
          <div class="method-warn">⚠️ <strong>Interdit :</strong> 2${xVar()} + 3 ≠ 5${xVar()} et ${xVar()} + ${xVar()} = 2${xVar()} (pas ${xVar()}²) !</div>
        </div>

        <div class="method-card">
          <h3>↔️ 2. Développer &amp; Parenthèses</h3>
          <p style="margin:0;"><strong>Simple distributivité :</strong> on distribue le facteur devant la parenthèse à <strong>chaque terme</strong>.</p>
          <div class="method-formula">k(a + b) = ka + kb &nbsp;•&nbsp; −3(2${xVar()} − 5) = −6${xVar()} + 15</div>
          <p style="margin:4px 0 0 0; font-size:0.88rem; color:var(--text-secondary);"><strong>Signe « − » devant une parenthèse :</strong> on supprime les parenthèses en <strong>changeant tous les signes</strong> à l'intérieur.</p>
        </div>

        <div class="method-card">
          <h3>🧩 3. Factoriser &amp; Tester une égalité</h3>
          <p style="margin:0;"><strong>Factoriser</strong>, c'est transformer une somme en produit grâce au <strong>facteur commun</strong> :</p>
          <div class="method-formula">6${xVar()} + 15 = 3 × 2${xVar()} + 3 × 5 = 3(2${xVar()} + 5)</div>
          <p style="margin:4px 0 0 0; font-size:0.88rem; color:var(--text-secondary);"><strong>Tester une égalité :</strong> on calcule <em>séparément</em> le membre de gauche et le membre de droite, puis on compare.</p>
        </div>

        <div class="method-card">
          <h3>⚖️ 4. Résoudre une équation du 1<sup>er</sup> degré</h3>
          <p style="margin:0;">On fait la <strong>même opération des deux côtés</strong> pour isoler ${xVar()} :</p>
          <div class="method-formula" style="text-align:left; font-size:0.92rem;">
            <div>3${xVar()} + 5 = 20 &nbsp;<em>(on enlève 5 des deux côtés)</em></div>
            <div>3${xVar()} = 15 &nbsp;<em>(on divise par 3 des deux côtés)</em></div>
            <div><strong>${xVar()} = 5</strong> &nbsp;<em>(vérification : 3 × 5 + 5 = 20 ✓)</em></div>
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
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : SIMPLIFIER, RÉDUIRE & SUBSTITUER
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Simplifier, Réduire & Substituer',
        exercises: [
          {
            num: 1, title: 'Simplifier une écriture littérale', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Conventions d’écriture littérale', 'Simplifier un produit'],
            hint: `Supprime le signe « × » devant une lettre, place toujours le <strong>nombre devant la lettre</strong>, et rappelle-toi que <strong>${xVar()} × ${xVar()} = ${xVar()}²</strong>.`,
            statement: `<p>Simplifie au maximum l'écriture de chaque expression :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>5 × ${xVar()}</td><td>${xVar()} × 8</td><td>1 × ${xVar()}</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>${xVar()} × ${xVar()}</td><td>3 × ${xVar()} + 7</td><td>2 × ${xVar()} × 4</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `5 × ${xVar()}`, `5${xVar()}`) },
              { badge: 'B', html: calcLine('B', `${xVar()} × 8`, `8${xVar()}`) },
              { badge: 'C', html: calcLine('C', `1 × ${xVar()}`, xVar()) },
              { badge: 'D', html: calcLine('D', `${xVar()} × ${xVar()}`, `${xVar()}²`) },
              { badge: 'E', html: calcLine('E', `3 × ${xVar()} + 7`, `3${xVar()} + 7`) },
              { badge: 'F', html: calcLine('F', `2 × 4 × ${xVar()}`, `8${xVar()}`) }
            ],
            generate() {
              const a = randInt(2, 9), b = randInt(2, 9), e1 = randInt(2, 8), e2 = randInt(2, 9), f1 = randInt(2, 5), f2 = randInt(2, 6);
              return {
                statement: `<p>Simplifie au maximum l'écriture de chaque expression :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${a} × ${xVar()}</td><td>${xVar()} × ${b}</td><td>0 × ${xVar()} + 1 × ${xVar()}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${xVar()} × ${xVar()} × ${e1}</td><td>${e1} × ${xVar()} + ${e2}</td><td>${f1} × ${xVar()} × ${f2}</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine('A', `${a} × ${xVar()}`, `${a}${xVar()}`) },
                  { badge: 'B', html: calcLine('B', `${xVar()} × ${b}`, `${b}${xVar()}`) },
                  { badge: 'C', html: calcLine('C', `0 + 1${xVar()}`, xVar()) },
                  { badge: 'D', html: calcLine('D', `${e1} × ${xVar()}²`, `${e1}${xVar()}²`) },
                  { badge: 'E', html: calcLine('E', `${e1} × ${xVar()} + ${e2}`, `${e1}${xVar()} + ${e2}`) },
                  { badge: 'F', html: calcLine('F', `${f1} × ${f2} × ${xVar()}`, `${f1 * f2}${xVar()}`) }
                ]
              };
            }
          },
          {
            num: 2, title: 'Réduire une somme algébrique', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Réduire une expression littérale', 'Regroupement par famille'],
            hint: `Regroupe les termes de <strong>même famille</strong> : les ${xVar()}² avec les ${xVar()}², les ${xVar()} avec les ${xVar()}, et les nombres seuls ensemble.`,
            statement: `<p>Réduis au maximum chaque expression :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>3${xVar()} + 5${xVar()}</td>
                  <td>9${xVar()} − 4${xVar()}</td>
                  <td>7${xVar()} + 2 − 3${xVar()} + 5</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>6${xVar()} − 8 − 2${xVar()} + 3</td>
                  <td>2${xVar()}² + 5${xVar()} + 3${xVar()}² − 2${xVar()}</td>
                  <td>−4${xVar()} + 9 − 3${xVar()} − 12</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `(3 + 5)${xVar()}`, `8${xVar()}`) },
              { badge: 'B', html: calcLine('B', `(9 − 4)${xVar()}`, `5${xVar()}`) },
              { badge: 'C', html: calcLine('C', `(7 − 3)${xVar()} + (2 + 5)`, `4${xVar()} + 7`) },
              { badge: 'D', html: calcLine('D', `(6 − 2)${xVar()} + (−8 + 3)`, `4${xVar()} − 5`) },
              { badge: 'E', html: calcLine('E', `(2 + 3)${xVar()}² + (5 − 2)${xVar()}`, `5${xVar()}² + 3${xVar()}`) },
              { badge: 'F', html: calcLine('F', `(−4 − 3)${xVar()} + (9 − 12)`, `−7${xVar()} − 3`) }
            ],
            generate() {
              const a1 = randInt(2, 8), a2 = randInt(2, 9);
              const b1 = randInt(6, 14), b2 = randInt(2, 5);
              const c1 = randInt(4, 10), c2 = randInt(2, 8), c3 = -randInt(2, 6), c4 = randInt(2, 8);
              const d1 = randInt(5, 11), d2 = -randInt(4, 10), d3 = -randInt(2, 4), d4 = randInt(2, 6);
              const e1 = randInt(2, 5), e2 = randInt(3, 8), e3 = randInt(2, 6), e4 = -randInt(1, 5);
              const f1 = -randInt(2, 7), f2 = randInt(3, 9), f3 = -randInt(2, 6), f4 = -randInt(5, 12);
              const eA = `${a1}${xVar()} + ${a2}${xVar()}`;
              const eB = `${b1}${xVar()} − ${b2}${xVar()}`;
              const eC = `${c1}${xVar()} + ${c2} − ${Math.abs(c3)}${xVar()} + ${c4}`;
              const eD = `${d1}${xVar()} − ${Math.abs(d2)} − ${Math.abs(d3)}${xVar()} + ${d4}`;
              const eE = `${e1}${xVar()}² + ${e2}${xVar()} + ${e3}${xVar()}² − ${Math.abs(e4)}${xVar()}`;
              const eF = `−${Math.abs(f1)}${xVar()} + ${f2} − ${Math.abs(f3)}${xVar()} − ${Math.abs(f4)}`;
              return {
                statement: `<p>Réduis au maximum chaque expression :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${eA}</td><td>${eB}</td><td>${eC}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${eD}</td><td>${eE}</td><td>${eF}</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine('A', eA, fmtLin(a1 + a2, 0)) },
                  { badge: 'B', html: calcLine('B', eB, fmtLin(b1 - b2, 0)) },
                  { badge: 'C', html: calcLine('C', eC, fmtLin(c1 + c3, c2 + c4)) },
                  { badge: 'D', html: calcLine('D', eD, fmtLin(d1 + d3, d2 + d4)) },
                  { badge: 'E', html: calcLine('E', eE, fmtQuad(e1 + e3, e2 + e4, 0)) },
                  { badge: 'F', html: calcLine('F', eF, fmtLin(f1 + f3, f2 + f4)) }
                ]
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Les 3 pièges du calcul littéral)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Erreurs classiques de réduction'],
            hint: `Teste chaque égalité en remplaçant ${xVar()} par <strong>3</strong> : tu verras tout de suite pourquoi les résultats ne collent pas !`,
            statement: `<p>Trois élèves ont réduit des expressions littérales :</p>
              <ul>
                <li><strong>Maël</strong> écrit : 2${xVar()} + 3 = <strong>5${xVar()}</strong></li>
                <li><strong>Inès</strong> écrit : ${xVar()} + ${xVar()} = <strong>${xVar()}²</strong></li>
                <li><strong>Yanis</strong> écrit : 3${xVar()} × 2${xVar()} = <strong>6${xVar()}</strong></li>
              </ul>
              <ol>
                <li>Explique pourquoi chacun de ces trois élèves s'est trompé.</li>
                <li>Donne la bonne forme réduite pour chaque expression.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des 3 erreurs',
                response: `<strong>Maël</strong> a additionné des ${xVar()} et des nombres seuls (deux familles différentes).<br><strong>Inès</strong> a confondu addition (${xVar()} + ${xVar()} = 2${xVar()}) et multiplication (${xVar()} × ${xVar()} = ${xVar()}²).<br><strong>Yanis</strong> a oublié que ${xVar()} × ${xVar()} = ${xVar()}².`
              },
              {
                title: 'Question 2 — Bonnes réponses',
                calc: `${calcLine('Maël', `2${xVar()} + 3`, `ne se réduit pas !`)}<div style="margin-top:6px;">${calcLine('Inès', `${xVar()} + ${xVar()}`, `2${xVar()}`)}</div><div style="margin-top:6px;">${calcLine('Yanis', `3${xVar()} × 2${xVar()} = 3 × 2 × ${xVar()} × ${xVar()}`, `6${xVar()}²`)}</div>`,
                response: `On retient : <strong>2${xVar()} + 3</strong> reste tel quel, <strong>${xVar()} + ${xVar()} = 2${xVar()}</strong> et <strong>3${xVar()} × 2${xVar()} = 6${xVar()}²</strong>.`
              }
            ]
          },
          {
            num: 4, title: "Calculer la valeur d'une expression (Substitution)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Substitution', 'Priorités opératoires'],
            hint: `Remets le signe <strong>« × »</strong> caché (3${xVar()} = 3 × ${xVar()}) et mets des <strong>parenthèses</strong> autour des nombres négatifs !`,
            statement: `<p>Calcule chaque expression pour la valeur de ${xVar()} indiquée :</p>
              <table class="math-table">
                <thead><tr><th>A (pour ${xVar()} = 4)</th><th>B (pour ${xVar()} = 5)</th><th>C (pour ${xVar()} = 6)</th></tr></thead>
                <tbody><tr><td>3${xVar()} + 5</td><td>2${xVar()} − 7</td><td>${xVar()}² + 3</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D (pour ${xVar()} = −3)</th><th>E (pour ${xVar()} = −4)</th><th>F (pour ${xVar()} = −3)</th></tr></thead>
                <tbody><tr><td>4${xVar()} + 1</td><td>5 − 2${xVar()}</td><td>${xVar()}² − 2${xVar()}</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', '3 × 4 + 5 = 12 + 5', '17') },
              { badge: 'B', html: calcLine('B', '2 × 5 − 7 = 10 − 7', '3') },
              { badge: 'C', html: calcLine('C', '6² + 3 = 36 + 3', '39') },
              { badge: 'D', html: calcLine('D', '4 × (−3) + 1 = −12 + 1', '−11') },
              { badge: 'E', html: calcLine('E', '5 − 2 × (−4) = 5 + 8', '13') },
              { badge: 'F', html: calcLine('F', '(−3)² − 2 × (−3) = 9 + 6', '15') }
            ],
            generate() {
              const xA = randInt(2, 6), aA = randInt(2, 5), bA = randInt(2, 9);
              const xB = randInt(3, 7), aB = randInt(2, 4), bB = randInt(2, 8);
              const xC = randInt(3, 8), bC = randInt(2, 9);
              const xD = -randInt(2, 5), aD = randInt(2, 5), bD = randInt(1, 7);
              const xE = -randInt(2, 5), aE = randInt(2, 4), bE = randInt(3, 9);
              const xF = -randInt(2, 4), aF = randInt(2, 4);
              return {
                statement: `<p>Calcule chaque expression pour la valeur de ${xVar()} indiquée :</p>
                  <table class="math-table"><thead><tr><th>A (${xVar()} = ${xA})</th><th>B (${xVar()} = ${xB})</th><th>C (${xVar()} = ${xC})</th></tr></thead><tbody><tr><td>${aA}${xVar()} + ${bA}</td><td>${aB}${xVar()} − ${bB}</td><td>${xVar()}² + ${bC}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D (${xVar()} = ${fmtRel(xD)})</th><th>E (${xVar()} = ${fmtRel(xE)})</th><th>F (${xVar()} = ${fmtRel(xF)})</th></tr></thead><tbody><tr><td>${aD}${xVar()} + ${bD}</td><td>${bE} − ${aE}${xVar()}</td><td>${xVar()}² − ${aF}${xVar()}</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine('A', `${aA} × ${xA} + ${bA}`, fmtRel(aA * xA + bA)) },
                  { badge: 'B', html: calcLine('B', `${aB} × ${xB} − ${bB}`, fmtRel(aB * xB - bB)) },
                  { badge: 'C', html: calcLine('C', `${xC}² + ${bC}`, fmtRel(xC * xC + bC)) },
                  { badge: 'D', html: calcLine('D', `${aD} × (${fmtRel(xD)}) + ${bD}`, fmtRel(aD * xD + bD)) },
                  { badge: 'E', html: calcLine('E', `${bE} − ${aE} × (${fmtRel(xE)})`, fmtRel(bE - aE * xE)) },
                  { badge: 'F', html: calcLine('F', `(${fmtRel(xF)})² − ${aF} × (${fmtRel(xF)})`, fmtRel(xF * xF - aF * xF)) }
                ]
              };
            }
          },
          {
            num: 5, title: "Périmètre & Aire d'un rectangle en fonction de x", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Expression littérale en géométrie', 'Périmètre & Aire'],
            hint: `Périmètre = 2 × (Longueur + largeur) ; Aire = Longueur × largeur.`,
            statement: `<p>On considère le rectangle ci-dessous dont la longueur mesure <strong>${xVar()} + 5</strong> cm et la largeur mesure <strong>3 cm</strong>.</p>
              <div class="svg-row">${svgRectExpr('x + 5', '3 cm', 'Rectangle en fonction de x')}</div>
              <ol>
                <li>Exprime le <strong>périmètre</strong> <em>P</em> du rectangle en fonction de ${xVar()} (forme réduite).</li>
                <li>Exprime l'<strong>aire</strong> <em>A</em> du rectangle en fonction de ${xVar()} (forme développée).</li>
                <li>Calcule <em>P</em> et <em>A</em> lorsque <strong>${xVar()} = 4 cm</strong>.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Périmètre P',
                calc: calcLine('P', `2 × (${xVar()} + 5 + 3) = 2 × (${xVar()} + 8)`, `2${xVar()} + 16`),
                response: `Le périmètre mesure <strong>2${xVar()} + 16</strong> cm.`
              },
              {
                title: 'Question 2 — Aire A',
                calc: calcLine('A', `3 × (${xVar()} + 5)`, `3${xVar()} + 15`),
                response: `L'aire mesure <strong>3${xVar()} + 15</strong> cm².`
              },
              {
                title: 'Question 3 — Pour x = 4 cm',
                calc: `${calcLine('P', '2 × 4 + 16', '24 cm')}<div style="margin-top:6px;">${calcLine('A', '3 × 4 + 15', '27 cm²')}</div>`,
                response: `Pour ${xVar()} = 4 cm, le périmètre vaut <strong>24 cm</strong> et l'aire vaut <strong>27 cm²</strong>.`
              }
            ]
          },
          {
            num: 6, title: 'Modéliser un tarif de cinéma', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Produire une expression littérale', 'Substitution'],
            hint: `Le coût total = prix de la carte (fixe) + (nombre de séances × prix d'une séance).`,
            statement: `<p>Un cinéma propose une carte d'abonnement annuelle à <strong>12 €</strong> qui permet ensuite de payer chaque séance <strong>6 €</strong>. On note <strong>${xVar()}</strong> le nombre de séances vues dans l'année.</p>
              <ol>
                <li>Exprime le prix total payé (en €) en fonction de ${xVar()}.</li>
                <li>Combien paiera Sarah si elle va au cinéma <strong>5 fois</strong> ? Et <strong>10 fois</strong> ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Expression du prix total',
                calc: calcLine('Prix', `6 × ${xVar()} + 12`, `6${xVar()} + 12`),
                response: `Le prix total payé s'exprime par <strong>6${xVar()} + 12</strong>.`
              },
              {
                title: 'Question 2 — Calcul pour 5 et 10 séances',
                calc: `${calcLine('5 séances', '6 × 5 + 12', '42 €')}<div style="margin-top:6px;">${calcLine('10 séances', '6 × 10 + 12', '72 €')}</div>`,
                response: `Sarah paiera <strong>42 €</strong> pour 5 séances et <strong>72 €</strong> pour 10 séances.`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : DÉVELOPPER (SIMPLE DISTRIBUTIVITÉ & PARENTHÈSES)
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Développer (Simple distributivité & Parenthèses)',
        exercises: [
          {
            num: 7, title: 'Simple distributivité (Nombres positifs)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Simple distributivité', 'Développer une expression'],
            hint: `Multiplie le facteur devant la parenthèse par le <strong>1<sup>er</sup> terme</strong>, puis par le <strong>2<sup>e</sup> terme</strong> : k(a + b) = ka + kb.`,
            statement: `<p>Développe et réduis chaque expression :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>3(${xVar()} + 4)</td>
                  <td>5(2${xVar()} + 3)</td>
                  <td>4(3${xVar()} − 2)</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>7(${xVar()} − 5)</td>
                  <td>${xVar()}(${xVar()} + 6)</td>
                  <td>2${xVar()}(3${xVar()} − 4)</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `3 × ${xVar()} + 3 × 4`, `3${xVar()} + 12`) },
              { badge: 'B', html: calcLine('B', `5 × 2${xVar()} + 5 × 3`, `10${xVar()} + 15`) },
              { badge: 'C', html: calcLine('C', `4 × 3${xVar()} − 4 × 2`, `12${xVar()} − 8`) },
              { badge: 'D', html: calcLine('D', `7 × ${xVar()} − 7 × 5`, `7${xVar()} − 35`) },
              { badge: 'E', html: calcLine('E', `${xVar()} × ${xVar()} + ${xVar()} × 6`, `${xVar()}² + 6${xVar()}`) },
              { badge: 'F', html: calcLine('F', `2${xVar()} × 3${xVar()} − 2${xVar()} × 4`, `6${xVar()}² − 8${xVar()}`) }
            ],
            generate() {
              const kA = randInt(2, 7), bA = randInt(2, 8);
              const kB = randInt(2, 6), aB = randInt(2, 4), bB = randInt(2, 7);
              const kC = randInt(2, 6), aC = randInt(2, 4), bC = -randInt(2, 7);
              const kD = randInt(3, 8), bD = -randInt(2, 8);
              const bE = randInt(2, 9);
              const kF = randInt(2, 4), aF = randInt(2, 5), bF = -randInt(2, 6);
              return {
                statement: `<p>Développe et réduis chaque expression :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr>
                    <td>${kA}(${xVar()} + ${bA})</td>
                    <td>${kB}(${aB}${xVar()} + ${bB})</td>
                    <td>${kC}(${aC}${xVar()} − ${Math.abs(bC)})</td>
                  </tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr>
                    <td>${kD}(${xVar()} − ${Math.abs(bD)})</td>
                    <td>${xVar()}(${xVar()} + ${bE})</td>
                    <td>${kF}${xVar()}(${aF}${xVar()} − ${Math.abs(bF)})</td>
                  </tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine('A', `${kA}(${xVar()} + ${bA})`, fmtLin(kA, kA * bA)) },
                  { badge: 'B', html: calcLine('B', `${kB}(${aB}${xVar()} + ${bB})`, fmtLin(kB * aB, kB * bB)) },
                  { badge: 'C', html: calcLine('C', `${kC}(${aC}${xVar()} − ${Math.abs(bC)})`, fmtLin(kC * aC, kC * bC)) },
                  { badge: 'D', html: calcLine('D', `${kD}(${xVar()} − ${Math.abs(bD)})`, fmtLin(kD, kD * bD)) },
                  { badge: 'E', html: calcLine('E', `${xVar()}(${xVar()} + ${bE})`, fmtQuad(1, bE, 0)) },
                  { badge: 'F', html: calcLine('F', `${kF}${xVar()}(${aF}${xVar()} − ${Math.abs(bF)})`, fmtQuad(kF * aF, kF * bF, 0)) }
                ]
              };
            }
          },
          {
            num: 8, title: 'Développer avec des nombres relatifs', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Simple distributivité', 'Règle des signes'],
            hint: `Fais très attention à la <strong>règle des signes</strong> : (−) × (−) = <strong>+</strong> et (−) × (+) = <strong>−</strong> !`,
            statement: `<p>Développe et réduis chaque expression :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>−3(${xVar()} + 5)</td>
                  <td>−4(2${xVar()} − 3)</td>
                  <td>−2(−3${xVar()} + 7)</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>−5(−${xVar()} − 4)</td>
                  <td>−${xVar()}(3${xVar()} − 2)</td>
                  <td>−2${xVar()}(−4${xVar()} − 5)</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `−3(${xVar()} + 5)`, `−3${xVar()} − 15`) },
              { badge: 'B', html: calcLine('B', `−4(2${xVar()} − 3)`, `−8${xVar()} + 12`) },
              { badge: 'C', html: calcLine('C', `−2(−3${xVar()} + 7)`, `6${xVar()} − 14`) },
              { badge: 'D', html: calcLine('D', `−5(−${xVar()} − 4)`, `5${xVar()} + 20`) },
              { badge: 'E', html: calcLine('E', `−${xVar()}(3${xVar()} − 2)`, `−3${xVar()}² + 2${xVar()}`) },
              { badge: 'F', html: calcLine('F', `−2${xVar()}(−4${xVar()} − 5)`, `8${xVar()}² + 10${xVar()}`) }
            ],
            generate() {
              const kA = -randInt(2, 6), bA = randInt(2, 8);
              const kB = -randInt(2, 6), aB = randInt(2, 4), bB = -randInt(2, 7);
              const kC = -randInt(2, 5), aC = -randInt(2, 4), bC = randInt(2, 8);
              const kD = -randInt(2, 6), bD = -randInt(2, 7);
              const aE = randInt(2, 5), bE = -randInt(2, 6);
              const kF = -randInt(2, 4), aF = -randInt(2, 5), bF = -randInt(2, 6);
              const sA = `${fmtRel(kA)}(${xVar()} + ${bA})`;
              const sB = `${fmtRel(kB)}(${aB}${xVar()} − ${Math.abs(bB)})`;
              const sC = `${fmtRel(kC)}(${fmtLin(aC, bC)})`;
              const sD = `${fmtRel(kD)}(−${xVar()} − ${Math.abs(bD)})`;
              const sE = `−${xVar()}(${aE}${xVar()} − ${Math.abs(bE)})`;
              const sF = `${fmtRel(kF)}${xVar()}(${fmtLin(aF, bF)})`;
              return {
                statement: `<p>Développe et réduis chaque expression :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${sA}</td><td>${sB}</td><td>${sC}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${sD}</td><td>${sE}</td><td>${sF}</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine('A', sA, fmtLin(kA, kA * bA)) },
                  { badge: 'B', html: calcLine('B', sB, fmtLin(kB * aB, kB * bB)) },
                  { badge: 'C', html: calcLine('C', sC, fmtLin(kC * aC, kC * bC)) },
                  { badge: 'D', html: calcLine('D', sD, fmtLin(-kD, kD * bD)) },
                  { badge: 'E', html: calcLine('E', sE, fmtQuad(-aE, -bE, 0)) },
                  { badge: 'F', html: calcLine('F', sF, fmtQuad(kF * aF, kF * bF, 0)) }
                ]
              };
            }
          },
          {
            num: 9, title: 'Supprimer des parenthèses', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Suppression de parenthèses', 'Réduction'],
            hint: `• Signe <strong>« + »</strong> devant la parenthèse : on recopie sans rien changer.<br>• Signe <strong>« − »</strong> devant la parenthèse : on change <strong>tous les signes</strong> à l'intérieur !`,
            statement: `<p>Supprime les parenthèses puis réduis chaque expression :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th></tr></thead>
                <tbody><tr><td>5${xVar()} + (3${xVar()} − 4)</td><td>7${xVar()} − (2${xVar()} + 5)</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>C</th><th>D</th></tr></thead>
                <tbody><tr><td>4${xVar()} − (3${xVar()} − 8)</td><td>6 − (−2${xVar()} + 9)</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `5${xVar()} + 3${xVar()} − 4`, `8${xVar()} − 4`) },
              { badge: 'B', html: calcLine('B', `7${xVar()} − 2${xVar()} − 5`, `5${xVar()} − 5`) },
              { badge: 'C', html: calcLine('C', `4${xVar()} − 3${xVar()} + 8`, `${xVar()} + 8`) },
              { badge: 'D', html: calcLine('D', `6 + 2${xVar()} − 9`, `2${xVar()} − 3`) }
            ],
            generate() {
              const a1 = randInt(3, 8), a2 = randInt(2, 6), a3 = -randInt(2, 9);
              const b1 = randInt(5, 11), b2 = randInt(2, 4), b3 = randInt(2, 9);
              const c1 = randInt(4, 9), c2 = randInt(2, 3), c3 = -randInt(2, 9);
              const d1 = randInt(3, 8), d2 = -randInt(2, 6), d3 = randInt(5, 12);
              const sA = `${a1}${xVar()} + (${fmtLin(a2, a3)})`;
              const sB = `${b1}${xVar()} − (${fmtLin(b2, b3)})`;
              const sC = `${c1}${xVar()} − (${fmtLin(c2, c3)})`;
              const sD = `${d1} − (${fmtLin(d2, d3)})`;
              return {
                statement: `<p>Supprime les parenthèses puis réduis chaque expression :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>${sA}</td><td>${sB}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>C</th><th>D</th></tr></thead><tbody><tr><td>${sC}</td><td>${sD}</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine('A', sA, fmtLin(a1 + a2, a3)) },
                  { badge: 'B', html: calcLine('B', sB, fmtLin(b1 - b2, -b3)) },
                  { badge: 'C', html: calcLine('C', sC, fmtLin(c1 - c2, -c3)) },
                  { badge: 'D', html: calcLine('D', sD, fmtLin(-d2, d1 - d3)) }
                ]
              };
            }
          },
          {
            num: 10, title: "Cherche l'erreur ! (Distributivité & Signe −)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Simple distributivité'],
            hint: `Vérifie si le facteur a bien été distribué au <strong>deuxième terme</strong> et si les signes ont bien changé après un « − » !`,
            statement: `<p>Trois élèves ont développé ou réduit des expressions :</p>
              <ul>
                <li><strong>Lucas</strong> : 3(2${xVar()} + 5) = <strong>6${xVar()} + 5</strong></li>
                <li><strong>Jade</strong> : −2(${xVar()} − 4) = <strong>−2${xVar()} − 8</strong></li>
                <li><strong>Liam</strong> : 5${xVar()} − (2${xVar()} − 3) = <strong>3${xVar()} − 3</strong></li>
              </ul>
              <ol>
                <li>Repère l'erreur de chacun des trois élèves.</li>
                <li>Écris la bonne réponse pour chaque calcul.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des 3 erreurs',
                response: `<strong>Lucas</strong> a oublié de multiplier le 5 par 3.<br><strong>Jade</strong> a oublié la règle des signes : (−2) × (−4) = <strong>+8</strong>.<br><strong>Liam</strong> n'a pas changé le signe du −3 en supprimant les parenthèses précédées d'un « − ».`
              },
              {
                title: 'Question 2 — Corrections',
                calc: `${calcLine('Lucas', `3(2${xVar()} + 5)`, `6${xVar()} + 15`)}<div style="margin-top:6px;">${calcLine('Jade', `−2(${xVar()} − 4)`, `−2${xVar()} + 8`)}</div><div style="margin-top:6px;">${calcLine('Liam', `5${xVar()} − 2${xVar()} + 3`, `3${xVar()} + 3`)}</div>`,
                response: `Les bonnes réponses sont <strong>6${xVar()} + 15</strong>, <strong>−2${xVar()} + 8</strong> et <strong>3${xVar()} + 3</strong>.`
              }
            ]
          },
          {
            num: 11, title: 'Développer puis réduire une expression complète', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Développer et réduire', 'Simple distributivité'],
            hint: `Développe d'abord chaque bloc séparément, puis regroupe les familles à la ligne suivante.`,
            statement: `<p>Développe puis réduis chaque expression :</p>
              <ul>
                <li><strong>A =</strong> 3(${xVar()} + 4) + 2(${xVar()} − 1)</li>
                <li><strong>B =</strong> 5(2${xVar()} − 3) − 4(${xVar()} + 2)</li>
                <li><strong>C =</strong> 2${xVar()}(${xVar()} + 3) − ${xVar()}(${xVar()} − 4)</li>
              </ul>`,
            steps: [
              { title: 'Expression A', calc: calcLine('A', `3${xVar()} + 12 + 2${xVar()} − 2`, `5${xVar()} + 10`), response: `<strong>A = 5${xVar()} + 10</strong>.` },
              { title: 'Expression B', calc: calcLine('B', `10${xVar()} − 15 − 4${xVar()} − 8`, `6${xVar()} − 23`), response: `<strong>B = 6${xVar()} − 23</strong>.` },
              { title: 'Expression C', calc: calcLine('C', `2${xVar()}² + 6${xVar()} − ${xVar()}² + 4${xVar()}`, `${xVar()}² + 10${xVar()}`), response: `<strong>C = ${xVar()}² + 10${xVar()}</strong>.` }
            ],
            generate() {
              const a1 = randInt(2, 5), a2 = randInt(2, 6), a3 = randInt(2, 4), a4 = -randInt(1, 5);
              const b1 = randInt(3, 6), b2 = randInt(2, 3), b3 = -randInt(2, 5), b4 = -randInt(2, 5), b5 = randInt(2, 6);
              const c1 = randInt(2, 4), c2 = randInt(2, 6), c3 = -randInt(2, 5);
              const sA = `${a1}(${xVar()} + ${a2}) + ${a3}(${xVar()} − ${Math.abs(a4)})`;
              const sB = `${b1}(${b2}${xVar()} − ${Math.abs(b3)}) − ${Math.abs(b4)}(${xVar()} + ${b5})`;
              const sC = `${c1}${xVar()}(${xVar()} + ${c2}) − ${xVar()}(${xVar()} − ${Math.abs(c3)})`;
              return {
                statement: `<p>Développe puis réduis chaque expression :</p>
                  <ul>
                    <li><strong>A =</strong> ${sA}</li>
                    <li><strong>B =</strong> ${sB}</li>
                    <li><strong>C =</strong> ${sC}</li>
                  </ul>`,
                steps: [
                  { title: 'Expression A', calc: calcLine('A', `${fmtLin(a1, a1 * a2)} + ${fmtLin(a3, a3 * a4)}`, fmtLin(a1 + a3, a1 * a2 + a3 * a4)), response: `<strong>A = ${fmtLin(a1 + a3, a1 * a2 + a3 * a4)}</strong>.` },
                  { title: 'Expression B', calc: calcLine('B', `${fmtLin(b1 * b2, b1 * b3)} ${fmtLin(b4, b4 * b5)}`, fmtLin(b1 * b2 + b4, b1 * b3 + b4 * b5)), response: `<strong>B = ${fmtLin(b1 * b2 + b4, b1 * b3 + b4 * b5)}</strong>.` },
                  { title: 'Expression C', calc: calcLine('C', `${fmtQuad(c1, c1 * c2, 0)} − ${xVar()}² + ${Math.abs(c3)}${xVar()}`, fmtQuad(c1 - 1, c1 * c2 - c3, 0)), response: `<strong>C = ${fmtQuad(c1 - 1, c1 * c2 - c3, 0)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Même périmètre quelle que soit la valeur de x ?', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Preuve littérale', 'Développer et réduire'],
            hint: `Calcule et réduis le périmètre de chacune des deux figures en fonction de ${xVar()}, puis compare les deux expressions obtenues.`,
            statement: `<p>On considère deux figures où ${xVar()} désigne une longueur positive :</p>
              <ul>
                <li>Un <strong>carré</strong> de côté <strong>${xVar()} + 3</strong> ;</li>
                <li>Un <strong>rectangle</strong> de longueur <strong>${xVar()} + 5</strong> et de largeur <strong>${xVar()} + 1</strong>.</li>
              </ul>
              <p>Ces deux figures ont-elles <strong>toujours le même périmètre</strong>, quelle que soit la valeur de ${xVar()} ? Justifie.</p>`,
            steps: [
              {
                title: 'Étape 1 — Périmètre du carré',
                calc: calcLine('P carré', `4(${xVar()} + 3)`, `4${xVar()} + 12`),
                response: `Le périmètre du carré vaut <strong>4${xVar()} + 12</strong>.`
              },
              {
                title: 'Étape 2 — Périmètre du rectangle & Conclusion',
                calc: calcLine('P rectangle', `2(${xVar()} + 5) + 2(${xVar()} + 1) = 2${xVar()} + 10 + 2${xVar()} + 2`, `4${xVar()} + 12`),
                response: `Les deux expressions réduites sont identiques (<strong>4${xVar()} + 12</strong>) : <strong>oui</strong>, les deux figures ont toujours le même périmètre !`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : FACTORISER & TESTER UNE ÉGALITÉ
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Factoriser & Tester une égalité',
        exercises: [
          {
            num: 13, title: 'Factoriser — Facteur commun numérique', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Factoriser une expression', 'Facteur commun numérique'],
            hint: `Cherche le <strong>plus grand diviseur commun</strong> aux deux nombres (ex : 6${xVar()} + 9 = <strong>3</strong> × 2${xVar()} + <strong>3</strong> × 3 = 3(2${xVar()} + 3)).`,
            statement: `<p>Factorise au maximum chaque expression :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>3${xVar()} + 15</td>
                  <td>5${xVar()} − 20</td>
                  <td>6${xVar()} + 9</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>8${xVar()} − 12</td>
                  <td>14${xVar()} + 7</td>
                  <td>10${xVar()} − 25</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `3 × ${xVar()} + 3 × 5`, `3(${xVar()} + 5)`) },
              { badge: 'B', html: calcLine('B', `5 × ${xVar()} − 5 × 4`, `5(${xVar()} − 4)`) },
              { badge: 'C', html: calcLine('C', `3 × 2${xVar()} + 3 × 3`, `3(2${xVar()} + 3)`) },
              { badge: 'D', html: calcLine('D', `4 × 2${xVar()} − 4 × 3`, `4(2${xVar()} − 3)`) },
              { badge: 'E', html: calcLine('E', `7 × 2${xVar()} + 7 × 1`, `7(2${xVar()} + 1)`) },
              { badge: 'F', html: calcLine('F', `5 × 2${xVar()} − 5 × 5`, `5(2${xVar()} − 5)`) }
            ],
            generate() {
              const specs = [
                { badge: 'A', k: randInt(2, 6), a: 1, b: randInt(2, 7) },
                { badge: 'B', k: randInt(3, 7), a: 1, b: -randInt(2, 6) },
                { badge: 'C', k: pick([2, 3, 4, 5]), a: 2, b: 3 },
                { badge: 'D', k: pick([3, 4, 5, 6]), a: 2, b: -3 },
                { badge: 'E', k: randInt(3, 8), a: randInt(2, 3), b: 1 },
                { badge: 'F', k: pick([3, 4, 5]), a: 2, b: -5 }
              ];
              const cases = specs.map(s => ({
                badge: s.badge,
                expr: fmtLin(s.k * s.a, s.k * s.b),
                html: calcLine(s.badge, fmtLin(s.k * s.a, s.k * s.b), `${s.k}(${fmtLin(s.a, s.b)})`)
              }));
              return {
                statement: `<p>Factorise au maximum chaque expression :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 14, title: 'Factoriser — Facteur littéral ou mixte', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Factoriser une expression', 'Facteur commun littéral'],
            hint: `Rappelle-toi que ${xVar()}² = ${xVar()} × ${xVar()} ! Quand tout un terme est pris en facteur (ex : 5${xVar()}² + ${xVar()}), il reste <strong>1</strong> dans la parenthèse.`,
            statement: `<p>Factorise au maximum chaque expression :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${xVar()}² + 5${xVar()}</td>
                  <td>3${xVar()}² − 7${xVar()}</td>
                  <td>4${xVar()}² + 8${xVar()}</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>6${xVar()}² − 9${xVar()}</td>
                  <td>5${xVar()}² + ${xVar()}</td>
                  <td>12${xVar()}² − 18${xVar()}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', `${xVar()} × ${xVar()} + ${xVar()} × 5`, `${xVar()}(${xVar()} + 5)`) },
              { badge: 'B', html: calcLine('B', `${xVar()} × 3${xVar()} − ${xVar()} × 7`, `${xVar()}(3${xVar()} − 7)`) },
              { badge: 'C', html: calcLine('C', `4${xVar()} × ${xVar()} + 4${xVar()} × 2`, `4${xVar()}(${xVar()} + 2)`) },
              { badge: 'D', html: calcLine('D', `3${xVar()} × 2${xVar()} − 3${xVar()} × 3`, `3${xVar()}(2${xVar()} − 3)`) },
              { badge: 'E', html: calcLine('E', `${xVar()} × 5${xVar()} + ${xVar()} × 1`, `${xVar()}(5${xVar()} + 1)`) },
              { badge: 'F', html: calcLine('F', `6${xVar()} × 2${xVar()} − 6${xVar()} × 3`, `6${xVar()}(2${xVar()} − 3)`) }
            ],
            generate() {
              const bA = randInt(2, 8);
              const aB = pick([2, 3, 5]), bB = -pick([4, 7, 9]);
              const kC = randInt(2, 6), bC = randInt(2, 5);
              const kD = pick([2, 3, 4, 5]);
              const aE = randInt(2, 7);
              const kF = pick([4, 5, 6]);
              const cases = [
                { badge: 'A', expr: fmtQuad(1, bA, 0), ans: `${xVar()}(${xVar()} + ${bA})` },
                { badge: 'B', expr: fmtQuad(aB, bB, 0), ans: `${xVar()}(${fmtLin(aB, bB)})` },
                { badge: 'C', expr: fmtQuad(kC, kC * bC, 0), ans: `${kC}${xVar()}(${xVar()} + ${bC})` },
                { badge: 'D', expr: fmtQuad(kD * 2, -kD * 3, 0), ans: `${kD}${xVar()}(2${xVar()} − 3)` },
                { badge: 'E', expr: fmtQuad(aE, 1, 0), ans: `${xVar()}(${aE}${xVar()} + 1)` },
                { badge: 'F', expr: fmtQuad(kF * 2, -kF * 3, 0), ans: `${kF}${xVar()}(2${xVar()} − 3)` }
              ];
              return {
                statement: `<p>Factorise au maximum chaque expression :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: calcLine(c.badge, c.expr, c.ans) }))
              };
            }
          },
          {
            num: 15, title: 'Tester une égalité', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Tester une égalité', 'Substitution'],
            hint: `Calcule <strong>d'une part</strong> le membre de gauche et <strong>d'autre part</strong> le membre de droite, puis compare les deux résultats.`,
            statement: `<p>Indique si chaque égalité est <strong>vraie</strong> ou <strong>fausse</strong> pour la valeur de ${xVar()} proposée :</p>
              <ol>
                <li>3${xVar()} + 4 = 19 &nbsp; pour <strong>${xVar()} = 5</strong></li>
                <li>4${xVar()} − 3 = 2${xVar()} + 7 &nbsp; pour <strong>${xVar()} = 4</strong></li>
                <li>5${xVar()} − 2 = 3${xVar()} + 6 &nbsp; pour <strong>${xVar()} = 4</strong></li>
                <li>${xVar()}² + 2 = 11 &nbsp; pour <strong>${xVar()} = −3</strong></li>
              </ol>`,
            items: [
              { badge: '1', html: `Gauche : 3×5 + 4 = <strong>19</strong> ; Droite : <strong>19</strong> → <span class="ans-value">VRAIE</span>` },
              { badge: '2', html: `Gauche : 4×4 − 3 = <strong>13</strong> ; Droite : 2×4 + 7 = <strong>15</strong> → <span class="ans-value">FAUSSE</span>` },
              { badge: '3', html: `Gauche : 5×4 − 2 = <strong>18</strong> ; Droite : 3×4 + 6 = <strong>18</strong> → <span class="ans-value">VRAIE</span>` },
              { badge: '4', html: `Gauche : (−3)² + 2 = <strong>11</strong> ; Droite : <strong>11</strong> → <span class="ans-value">VRAIE</span>` }
            ],
            generate() {
              const makeTest = (idx, isTrue) => {
                const a = randInt(3, 6), c = randInt(1, a - 1), xv = randInt(2, 6);
                const b = randInt(1, 7);
                const d = isTrue ? (a - c) * xv + b : (a - c) * xv + b + pick([-2, 2, 3]);
                const lhs = a * xv + b, rhs = c * xv + d;
                return {
                  badge: String(idx),
                  stmt: `${fmtLin(a, b)} = ${fmtLin(c, d)} &nbsp; pour <strong>${xVar()} = ${xv}</strong>`,
                  html: `Gauche : <strong>${lhs}</strong> ; Droite : <strong>${rhs}</strong> → <span class="ans-value">${lhs === rhs ? 'VRAIE' : 'FAUSSE'}</span>`
                };
              };
              const flags = shuffle([true, true, false, false]);
              const list = flags.map((f, i) => makeTest(i + 1, f));
              return {
                statement: `<p>Indique si chaque égalité est <strong>vraie</strong> ou <strong>fausse</strong> pour la valeur de ${xVar()} proposée :</p>
                  <ol>${list.map(it => `<li>${it.stmt}</li>`).join('')}</ol>`,
                items: list.map(it => ({ badge: it.badge, html: it.html }))
              };
            }
          },
          {
            num: 16, title: 'Programme de calcul & Preuve littérale', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Programme de calcul', 'Preuve par le calcul littéral'],
            hint: `Pour prouver qu'une propriété est vraie pour <strong>tous les nombres</strong>, applique le programme à la lettre <strong>${xVar()}</strong>.`,
            statement: `<p>On considère le programme de calcul suivant :</p>
              <ul>
                <li>Choisir un nombre ;</li>
                <li>Ajouter <strong>4</strong> ;</li>
                <li>Multiplier le résultat par <strong>3</strong> ;</li>
                <li>Soustraire <strong>12</strong>.</li>
              </ul>
              <ol>
                <li>Teste ce programme avec <strong>5</strong>, puis avec <strong>−2</strong>. Que remarques-tu ?</li>
                <li>Prouve cette conjecture pour n'importe quel nombre de départ <strong>${xVar()}</strong>.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Tests numériques',
                calc: `${calcLine('Avec 5', '(5 + 4) × 3 − 12 = 27 − 12', '15')}<div style="margin-top:6px;">${calcLine('Avec −2', '(−2 + 4) × 3 − 12 = 6 − 12', '−6')}</div>`,
                response: `On remarque qu'on obtient toujours le <strong>triple</strong> du nombre de départ (5 × 3 = 15 et −2 × 3 = −6).`
              },
              {
                title: 'Question 2 — Preuve avec x',
                calc: calcLine('Résultat', `3(${xVar()} + 4) − 12 = 3${xVar()} + 12 − 12`, `3${xVar()}`),
                response: `Pour tout nombre ${xVar()}, le programme donne <strong>3${xVar()}</strong>, c'est-à-dire le triple du nombre choisi.`
              }
            ]
          },
          {
            num: 17, title: 'Expliquer un tour de magie mathématique', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Programme de calcul', 'Preuve littérale'],
            hint: `Diviser (2${xVar()} + 10) par 2 donne <strong>${xVar()} + 5</strong> !`,
            statement: `<p>Un magicien demande à un spectateur :</p>
              <ul>
                <li>Choisis un nombre secret ;</li>
                <li>Multiplie-le par <strong>2</strong> ;</li>
                <li>Ajoute <strong>10</strong> ;</li>
                <li>Divise le tout par <strong>2</strong> ;</li>
                <li>Soustrais ton nombre secret de départ.</li>
              </ul>
              <ol>
                <li>Vérifie ce que donne ce tour si le spectateur choisit <strong>7</strong>.</li>
                <li>En notant <strong>${xVar()}</strong> le nombre secret, prouve que le magicien peut toujours annoncer le résultat final à l'avance.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Essai avec 7',
                calc: calcLine('Résultat', '(7 × 2 + 10) ÷ 2 − 7 = 24 ÷ 2 − 7 = 12 − 7', '5'),
                response: `Avec 7, le résultat final est <strong>5</strong>.`
              },
              {
                title: 'Question 2 — Preuve avec x',
                calc: calcLine('Résultat', `${frac(`2${xVar()} + 10`, '2')} − ${xVar()} = (${xVar()} + 5) − ${xVar()}`, '5'),
                response: `Les ${xVar()} s'annulent : quel que soit le nombre choisi, le résultat vaut toujours <strong>5</strong> !`
              }
            ]
          },
          {
            num: 18, title: 'Factoriser pour calculer de tête', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Factorisation numérique', 'Calcul astucieux'],
            hint: `Repère le facteur qui se répète deux fois et mets-le devant une parenthèse pour faire apparaître <strong>100</strong> !`,
            statement: `<p>Calcule astucieusement <strong>sans calculatrice</strong> en factorisant d'abord :</p>
              <ol>
                <li><strong>A =</strong> 17 × 43 + 17 × 57</li>
                <li><strong>B =</strong> 24 × 138 − 24 × 38</li>
                <li><strong>C =</strong> 3,5 × 19 + 3,5 × 81</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — A', calc: calcLine('A', '17 × (43 + 57) = 17 × 100', '1 700'), response: `<strong>A = 1 700</strong>.` },
              { title: 'Question 2 — B', calc: calcLine('B', '24 × (138 − 38) = 24 × 100', '2 400'), response: `<strong>B = 2 400</strong>.` },
              { title: 'Question 3 — C', calc: calcLine('C', '3,5 × (19 + 81) = 3,5 × 100', '350'), response: `<strong>C = 350</strong>.` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : RÉSOUDRE UNE ÉQUATION DU 1er DEGRÉ & PROBLÈMES
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Résoudre une équation du 1er degré & Problèmes',
        exercises: [
          {
            num: 19, title: 'Équations express (1 étape)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Résoudre une équation simple', 'Opération réciproque'],
            hint: `Pour isoler ${xVar()}, effectue l'<strong>opération inverse</strong> des deux côtés (+ ↔ − et × ↔ ÷).`,
            statement: `<p>Résous chaque équation :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${xVar()} + 7 = 15</td>
                  <td>${xVar()} − 4 = 9</td>
                  <td>${xVar()} + 12 = 5</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>4${xVar()} = 28</td>
                  <td>−3${xVar()} = 21</td>
                  <td>5${xVar()} = −18</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine(xVar(), '15 − 7', '8') },
              { badge: 'B', html: calcLine(xVar(), '9 + 4', '13') },
              { badge: 'C', html: calcLine(xVar(), '5 − 12', '−7') },
              { badge: 'D', html: calcLine(xVar(), frac('28', '4'), '7') },
              { badge: 'E', html: calcLine(xVar(), frac('21', '−3'), '−7') },
              { badge: 'F', html: calcLine(xVar(), frac('−18', '5'), '−3,6') }
            ],
            generate() {
              const sA = randInt(3, 12), aA = randInt(3, 9);
              const sB = randInt(6, 15), aB = randInt(3, 8);
              const sC = -randInt(2, 9), aC = randInt(5, 14);
              const sD = randInt(3, 9), aD = randInt(2, 7);
              const sE = -randInt(2, 9), aE = -randInt(2, 6);
              const aF = pick([2, 4, 5]), sF = -pick([1.5, 2.5, 3.5, 4.5, 1.2, 2.4]);
              const rF = Math.round(aF * sF * 10) / 10;
              const eqs = [
                { b: 'A', eq: `${xVar()} + ${aA} = ${sA + aA}`, html: calcLine(xVar(), `${sA + aA} − ${aA}`, String(sA)) },
                { b: 'B', eq: `${xVar()} − ${aB} = ${sB - aB}`, html: calcLine(xVar(), `${sB - aB} + ${aB}`, String(sB)) },
                { b: 'C', eq: `${xVar()} + ${aC} = ${fmtRel(sC + aC)}`, html: calcLine(xVar(), `${fmtRel(sC + aC)} − ${aC}`, fmtRel(sC)) },
                { b: 'D', eq: `${aD}${xVar()} = ${aD * sD}`, html: calcLine(xVar(), frac(String(aD * sD), String(aD)), String(sD)) },
                { b: 'E', eq: `${fmtRel(aE)}${xVar()} = ${fmtRel(aE * sE)}`, html: calcLine(xVar(), frac(fmtRel(aE * sE), fmtRel(aE)), fmtRel(sE)) },
                { b: 'F', eq: `${aF}${xVar()} = ${fmtRel(rF)}`, html: calcLine(xVar(), frac(fmtRel(rF), String(aF)), fmtRel(sF)) }
              ];
              return {
                statement: `<p>Résous chaque équation :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${eqs[0].eq}</td><td>${eqs[1].eq}</td><td>${eqs[2].eq}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${eqs[3].eq}</td><td>${eqs[4].eq}</td><td>${eqs[5].eq}</td></tr></tbody></table>`,
                items: eqs.map(e => ({ badge: e.b, html: e.html }))
              };
            }
          },
          {
            num: 20, title: 'Équations en 2 étapes (ax + b = c)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Résoudre une équation ax + b = c'],
            hint: `1) Neutralise d'abord le nombre seul (+ ou −).<br>2) Divise ensuite par le coefficient devant ${xVar()}.`,
            statement: `<p>Résous chaque équation en détaillant les étapes :</p>
              <ul>
                <li><strong>(E<sub>1</sub>) :</strong> 3${xVar()} + 5 = 20</li>
                <li><strong>(E<sub>2</sub>) :</strong> 4${xVar()} − 7 = 13</li>
                <li><strong>(E<sub>3</sub>) :</strong> 2${xVar()} + 9 = 3</li>
              </ul>`,
            steps: [
              { title: 'Équation (E1) : 3x + 5 = 20', calc: `<div class="pyth-redac"><div class="pyth-eq">3${xVar()} = 20 − 5 = 15</div><div class="pyth-eq">${xVar()} = ${frac('15', '3')} = <span class="ans-value">5</span></div></div>`, response: `La solution de (E<sub>1</sub>) est <strong>5</strong>.` },
              { title: 'Équation (E2) : 4x − 7 = 13', calc: `<div class="pyth-redac"><div class="pyth-eq">4${xVar()} = 13 + 7 = 20</div><div class="pyth-eq">${xVar()} = ${frac('20', '4')} = <span class="ans-value">5</span></div></div>`, response: `La solution de (E<sub>2</sub>) est <strong>5</strong>.` },
              { title: 'Équation (E3) : 2x + 9 = 3', calc: `<div class="pyth-redac"><div class="pyth-eq">2${xVar()} = 3 − 9 = −6</div><div class="pyth-eq">${xVar()} = ${frac('−6', '2')} = <span class="ans-value">−3</span></div></div>`, response: `La solution de (E<sub>3</sub>) est <strong>−3</strong>.` }
            ],
            generate() {
              const makeE = (idx, sol) => {
                const a = randInt(2, 6);
                const b = pick([-9, -7, -5, -3, 3, 4, 6, 8]);
                const c = a * sol + b;
                const eq = `${fmtLin(a, b)} = ${fmtRel(c)}`;
                const rhs1 = c - b;
                return {
                  eq,
                  step: {
                    title: `Équation (E${idx}) : ${eq}`,
                    calc: `<div class="pyth-redac"><div class="pyth-eq">${a}${xVar()} = ${fmtRel(c)} ${b < 0 ? `+ ${Math.abs(b)}` : `− ${b}`} = ${fmtRel(rhs1)}</div><div class="pyth-eq">${xVar()} = ${frac(fmtRel(rhs1), String(a))} = <span class="ans-value">${fmtRel(sol)}</span></div></div>`,
                    response: `La solution de (E<sub>${idx}</sub>) est <strong>${fmtRel(sol)}</strong>.`
                  }
                };
              };
              const list = [makeE(1, randInt(2, 8)), makeE(2, randInt(3, 9)), makeE(3, -randInt(2, 6))];
              return {
                statement: `<p>Résous chaque équation en détaillant les étapes :</p>
                  <ul>${list.map((e, i) => `<li><strong>(E<sub>${i + 1}</sub>) :</strong> ${e.eq}</li>`).join('')}</ul>`,
                steps: list.map(e => e.step)
              };
            }
          },
          {
            num: 21, title: 'Équations avec x des deux côtés (ax + b = cx + d)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Résoudre une équation ax + b = cx + d'],
            hint: `Regroupe tous les termes en <strong>${xVar()}</strong> d'un même côté et tous les <strong>nombres seuls</strong> de l'autre côté.`,
            statement: `<p>Résous chaque équation :</p>
              <ul>
                <li><strong>(E<sub>1</sub>) :</strong> 5${xVar()} + 3 = 2${xVar()} + 15</li>
                <li><strong>(E<sub>2</sub>) :</strong> 7${xVar()} − 4 = 3${xVar()} + 12</li>
                <li><strong>(E<sub>3</sub>) :</strong> 4${xVar()} + 11 = 9${xVar()} − 4</li>
              </ul>`,
            steps: [
              { title: 'Équation (E1) : 5x + 3 = 2x + 15', calc: `<div class="pyth-redac"><div class="pyth-eq">5${xVar()} − 2${xVar()} = 15 − 3</div><div class="pyth-eq">3${xVar()} = 12</div><div class="pyth-eq">${xVar()} = ${frac('12', '3')} = <span class="ans-value">4</span></div></div>`, response: `La solution est <strong>4</strong>.` },
              { title: 'Équation (E2) : 7x − 4 = 3x + 12', calc: `<div class="pyth-redac"><div class="pyth-eq">7${xVar()} − 3${xVar()} = 12 + 4</div><div class="pyth-eq">4${xVar()} = 16</div><div class="pyth-eq">${xVar()} = ${frac('16', '4')} = <span class="ans-value">4</span></div></div>`, response: `La solution est <strong>4</strong>.` },
              { title: 'Équation (E3) : 4x + 11 = 9x − 4', calc: `<div class="pyth-redac"><div class="pyth-eq">11 + 4 = 9${xVar()} − 4${xVar()}</div><div class="pyth-eq">15 = 5${xVar()}</div><div class="pyth-eq">${xVar()} = ${frac('15', '5')} = <span class="ans-value">3</span></div></div>`, response: `La solution est <strong>3</strong>.` }
            ],
            generate() {
              const makeBoth = (idx) => {
                const diff = randInt(2, 5), c = randInt(2, 5), a = c + diff;
                const sol = pick([-3, -2, 2, 3, 4, 5, 6]);
                const b = pick([-7, -5, -3, 3, 4, 6]);
                const d = (a - c) * sol + b;
                const eq = `${fmtLin(a, b)} = ${fmtLin(c, d)}`;
                return {
                  eq,
                  step: {
                    title: `Équation (E${idx}) : ${eq}`,
                    calc: `<div class="pyth-redac"><div class="pyth-eq">${a}${xVar()} − ${c}${xVar()} = ${fmtRel(d)} ${b < 0 ? `+ ${Math.abs(b)}` : `− ${b}`}</div><div class="pyth-eq">${diff}${xVar()} = ${fmtRel(d - b)}</div><div class="pyth-eq">${xVar()} = ${frac(fmtRel(d - b), String(diff))} = <span class="ans-value">${fmtRel(sol)}</span></div></div>`,
                    response: `La solution est <strong>${fmtRel(sol)}</strong>.`
                  }
                };
              };
              const list = [makeBoth(1), makeBoth(2), makeBoth(3)];
              return {
                statement: `<p>Résous chaque équation :</p>
                  <ul>${list.map((e, i) => `<li><strong>(E<sub>${i + 1}</sub>) :</strong> ${e.eq}</li>`).join('')}</ul>`,
                steps: list.map(e => e.step)
              };
            }
          },
          {
            num: 22, title: 'Mise en équation — Boutique Gaming', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Mise en équation', 'Résolution de problème'],
            hint: `Note <strong>${xVar()}</strong> le prix d'une carte cadeau, puis traduis « 3 cartes cadeaux + 35 € = 95 € ».`,
            statement: `<p>Pour son anniversaire, Nolan achète <strong>3 cartes cadeaux identiques</strong> et un casque gaming à <strong>35 €</strong>. Il paie <strong>95 €</strong> au total.</p>
              <ol>
                <li>En notant <strong>${xVar()}</strong> le prix d'une carte cadeau, écris une équation traduisant cette situation.</li>
                <li>Résous cette équation pour trouver le prix d'une carte cadeau.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Mise en équation',
                calc: `<div class="calc-formula-block">3${xVar()} + 35 = 95</div>`,
                response: `L'équation traduisant le problème est <strong>3${xVar()} + 35 = 95</strong>.`
              },
              {
                title: 'Question 2 — Résolution & Conclusion',
                calc: `<div class="pyth-redac"><div class="pyth-eq">3${xVar()} = 95 − 35 = 60</div><div class="pyth-eq">${xVar()} = ${frac('60', '3')} = <span class="ans-value">20 €</span></div></div>`,
                response: `Une carte cadeau coûte <strong>20 €</strong>.`
              }
            ]
          },
          {
            num: 23, title: 'Géométrie & Équation — Périmètres égaux', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Mise en équation en géométrie', 'Équation ax + b = cx + d'],
            hint: `Exprime d'abord le périmètre du triangle (3 fois son côté) et celui du rectangle, puis pose l'égalité !`,
            statement: `<p>On considère :</p>
              <ul>
                <li>Un <strong>triangle équilatéral</strong> de côté <strong>${xVar()} + 4</strong> cm ;</li>
                <li>Un <strong>rectangle</strong> de longueur <strong>${xVar()} + 2</strong> cm et de largeur <strong>5 cm</strong>.</li>
              </ul>
              <p>Pour quelle valeur de <strong>${xVar()}</strong> ces deux figures ont-elles exactement le même périmètre ? Quelle est alors la valeur de ce périmètre ?</p>`,
            steps: [
              {
                title: 'Étape 1 — Périmètres en fonction de x',
                calc: `${calcLine('Triangle', `3(${xVar()} + 4)`, `3${xVar()} + 12`)}<div style="margin-top:6px;">${calcLine('Rectangle', `2(${xVar()} + 2) + 2 × 5 = 2${xVar()} + 4 + 10`, `2${xVar()} + 14`)}</div>`,
                response: `On doit résoudre l'équation <strong>3${xVar()} + 12 = 2${xVar()} + 14</strong>.`
              },
              {
                title: 'Étape 2 — Résolution & Périmètre commun',
                calc: `<div class="pyth-redac"><div class="pyth-eq">3${xVar()} − 2${xVar()} = 14 − 12</div><div class="pyth-eq">${xVar()} = <span class="ans-value">2 cm</span></div></div>`,
                response: `Les deux figures ont le même périmètre pour <strong>${xVar()} = 2 cm</strong>. Ce périmètre vaut alors 3 × 2 + 12 = <strong>18 cm</strong>.`
              }
            ]
          },
          {
            num: 24, title: 'Tâche complexe : Comparer deux abonnements sport', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Comparaison de tarifs par équation'],
            hint: `Écris les deux tarifs en fonction du nombre de séances ${xVar()}, puis résous <strong>Tarif A = Tarif B</strong>.`,
            statement: `<p>Une salle de sport propose deux formules :</p>
              <ul>
                <li><strong>Tarif A :</strong> <strong>15 €</strong> de frais d'inscription puis <strong>4 €</strong> par séance ;</li>
                <li><strong>Tarif B :</strong> aucun frais d'inscription, <strong>7 €</strong> par séance.</li>
              </ul>
              <ol>
                <li>Quel tarif est le plus avantageux pour <strong>4 séances</strong> ?</li>
                <li>Pour quel nombre de séances <strong>${xVar()}</strong> les deux tarifs reviennent-ils exactement au même prix ?</li>
                <li>À partir de combien de séances le <strong>Tarif A</strong> devient-il plus intéressant ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Comparaison pour 4 séances',
                calc: `${calcLine('Tarif A', '4 × 4 + 15', '31 €')}<div style="margin-top:6px;">${calcLine('Tarif B', '7 × 4', '28 €')}</div>`,
                response: `Pour 4 séances, le <strong>Tarif B</strong> est le plus avantageux (28 € &lt; 31 €).`
              },
              {
                title: 'Question 2 — Nombre de séances pour un prix égal',
                calc: `<div class="pyth-redac"><div class="pyth-eq">4${xVar()} + 15 = 7${xVar()}</div><div class="pyth-eq">15 = 7${xVar()} − 4${xVar()} = 3${xVar()}</div><div class="pyth-eq">${xVar()} = ${frac('15', '3')} = <span class="ans-value">5 séances</span></div></div>`,
                response: `Pour <strong>5 séances</strong>, les deux tarifs coûtent exactement le même prix (35 €).`
              },
              {
                title: 'Question 3 — Seuil de rentabilité du Tarif A',
                response: `À partir de <strong>6 séances</strong>, le <strong>Tarif A</strong> devient plus intéressant.`
              }
            ]
          }
        ]
      }
    ]
  });
})();
