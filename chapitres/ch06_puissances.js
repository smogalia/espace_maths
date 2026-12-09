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
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : DÉFINITION, CALCULS & PUISSANCES DE 10
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Définition, Calculs & Puissances de 10',
        exercises: [
          {
            num: 1, title: "Calculer des puissances d'entiers", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Définition d’une puissance', 'Calcul de puissances'],
            hint: `L'exposant indique <strong>combien de fois</strong> on multiplie le nombre par lui-même (ex : 2<sup>4</sup> = 2 × 2 × 2 × 2 = 16).`,
            statement: `<p>Calcule les puissances suivantes :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>2<sup>4</sup></td><td>3<sup>3</sup></td><td>5<sup>2</sup></td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>10<sup>5</sup></td><td>7<sup>0</sup></td><td>1<sup>12</sup></td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('2<sup>4</sup>', '2 × 2 × 2 × 2', '16') },
              { badge: 'B', html: calcLine('3<sup>3</sup>', '3 × 3 × 3', '27') },
              { badge: 'C', html: calcLine('5<sup>2</sup>', '5 × 5', '25') },
              { badge: 'D', html: calcLine('10<sup>5</sup>', '1 suivi de 5 zéros', '100 000') },
              { badge: 'E', html: calcLine('7<sup>0</sup>', 'par convention', '1') },
              { badge: 'F', html: calcLine('1<sup>12</sup>', '1 × 1 × … × 1', '1') }
            ],
            generate() {
              const aE = pick([3, 4, 5, 6]);
              const bE = pick([2, 3, 4]);
              const cB = pick([4, 5, 6, 7]), cE = cB <= 5 ? pick([2, 3]) : 2;
              const dE = randInt(3, 6);
              const eB = randInt(2, 15);
              const fE = randInt(5, 25);
              return {
                statement: `<p>Calcule les puissances suivantes :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${pow('2', aE)}</td><td>${pow('3', bE)}</td><td>${pow(String(cB), cE)}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${pow10(dE)}</td><td>${pow(String(eB), 0)}</td><td>${pow('1', fE)}</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine(pow('2', aE), Array(aE).fill('2').join(' × '), fmtSp(Math.pow(2, aE))) },
                  { badge: 'B', html: calcLine(pow('3', bE), Array(bE).fill('3').join(' × '), fmtSp(Math.pow(3, bE))) },
                  { badge: 'C', html: calcLine(pow(String(cB), cE), Array(cE).fill(String(cB)).join(' × '), fmtSp(Math.pow(cB, cE))) },
                  { badge: 'D', html: calcLine(pow10(dE), `1 suivi de ${dE} zéros`, decPow10(dE)) },
                  { badge: 'E', html: calcLine(pow(String(eB), 0), 'par convention', '1') },
                  { badge: 'F', html: calcLine(pow('1', fE), '1 multiplié par lui-même', '1') }
                ]
              };
            }
          },
          {
            num: 2, title: 'Puissances de 10 (Positives & Négatives)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Puissances de 10', 'Exposant négatif'],
            hint: `• 10<sup>n</sup> = 1 suivi de <em>n</em> zéros.<br>• 10<sup>−n</sup> = 0,0…01 avec <strong><em>n</em> zéros au total</strong> avant le 1.`,
            statement: `<p>Donne l'écriture décimale de chaque puissance de 10 :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>10<sup>3</sup></td><td>10<sup>6</sup></td><td>10<sup>0</sup></td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>10<sup>−1</sup></td><td>10<sup>−3</sup></td><td>10<sup>−5</sup></td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('10<sup>3</sup>', '', '1 000') },
              { badge: 'B', html: calcLine('10<sup>6</sup>', '', '1 000 000') },
              { badge: 'C', html: calcLine('10<sup>0</sup>', '', '1') },
              { badge: 'D', html: calcLine('10<sup>−1</sup>', frac('1', '10'), '0,1') },
              { badge: 'E', html: calcLine('10<sup>−3</sup>', frac('1', '1 000'), '0,001') },
              { badge: 'F', html: calcLine('10<sup>−5</sup>', frac('1', '100 000'), '0,00001') }
            ],
            generate() {
              const exps = [randInt(2, 4), randInt(5, 7), 0, -1, -randInt(2, 4), -randInt(5, 6)];
              const badges = ['A', 'B', 'C', 'D', 'E', 'F'];
              return {
                statement: `<p>Donne l'écriture décimale de chaque puissance de 10 :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${pow10(exps[0])}</td><td>${pow10(exps[1])}</td><td>${pow10(exps[2])}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${pow10(exps[3])}</td><td>${pow10(exps[4])}</td><td>${pow10(exps[5])}</td></tr></tbody></table>`,
                items: exps.map((e, i) => ({ badge: badges[i], html: calcLine(pow10(e), '', decPow10(e)) }))
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Les 3 pièges des puissances)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Pièges classiques des puissances'],
            hint: `Un exposant négatif ne rend <strong>pas</strong> le nombre négatif : 10<sup>−3</sup> = ${frac('1', '10³')} est un petit nombre <strong>positif</strong> !`,
            statement: `<p>Trois élèves de 4<sup>e</sup> ont calculé des puissances :</p>
              <ul>
                <li><strong>Enzo</strong> écrit : 2<sup>3</sup> = <strong>6</strong> <em>(car 2 × 3 = 6)</em></li>
                <li><strong>Sarah</strong> écrit : −5<sup>2</sup> = <strong>+25</strong></li>
                <li><strong>Kylian</strong> écrit : 10<sup>−3</sup> = <strong>−1 000</strong></li>
              </ul>
              <ol>
                <li>Explique pourquoi chacun de ces trois élèves s'est trompé.</li>
                <li>Donne le bon résultat pour chaque calcul.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des 3 erreurs',
                response: `<strong>Enzo</strong> a multiplié la base par l'exposant au lieu de multiplier 2 par lui-même 3 fois.<br><strong>Sarah</strong> a oublié que sans parenthèses, le carré ne porte que sur le 5 : −5² = −(5 × 5).<br><strong>Kylian</strong> confond exposant négatif et nombre négatif : 10<sup>−3</sup> est l'inverse de 10<sup>3</sup>.`
              },
              {
                title: 'Question 2 — Les bons résultats',
                calc: `${calcLine('2<sup>3</sup>', '2 × 2 × 2', '8')}<div style="margin-top:6px;">${calcLine('−5<sup>2</sup>', '−(5 × 5)', '−25')}</div><div style="margin-top:6px;">${calcLine('10<sup>−3</sup>', frac('1', '1 000'), '0,001')}</div>`,
                response: `Les bons résultats sont <strong>8</strong>, <strong>−25</strong> et <strong>0,001</strong>.`
              }
            ]
          },
          {
            num: 4, title: 'Puissances de relatifs & Exposants négatifs', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Puissance d’un nombre négatif', 'Exposant négatif'],
            hint: `• (−a)<sup>pair</sup> est <strong>positif</strong> ; (−a)<sup>impair</sup> est <strong>négatif</strong>.<br>• a<sup>−n</sup> = ${frac('1', 'a<sup>n</sup>')}.`,
            statement: `<p>Calcule (donne une valeur exacte, décimale ou fractionnaire) :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>(−3)<sup>2</sup></td><td>−3<sup>2</sup></td><td>(−2)<sup>3</sup></td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>2<sup>−1</sup></td><td>2<sup>−3</sup></td><td>5<sup>−2</sup></td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('(−3)<sup>2</sup>', '(−3) × (−3)', '9') },
              { badge: 'B', html: calcLine('−3<sup>2</sup>', '−(3 × 3)', '−9') },
              { badge: 'C', html: calcLine('(−2)<sup>3</sup>', '(−2) × (−2) × (−2)', '−8') },
              { badge: 'D', html: calcLine('2<sup>−1</sup>', frac('1', '2'), '0,5') },
              { badge: 'E', html: calcLine('2<sup>−3</sup>', frac('1', '2<sup>3</sup>'), `${frac('1', '8')} = 0,125`) },
              { badge: 'F', html: calcLine('5<sup>−2</sup>', frac('1', '5<sup>2</sup>'), `${frac('1', '25')} = 0,04`) }
            ],
            generate() {
              const a = randInt(2, 7), b = randInt(2, 8), c = pick([2, 3, 4]);
              const d = pick([2, 4, 5]), e = pick([2, 3]), f = pick([2, 4, 5, 10]);
              return {
                statement: `<p>Calcule (donne une valeur exacte, décimale ou fractionnaire) :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>(−${a})<sup>2</sup></td><td>−${b}<sup>2</sup></td><td>(−${c})<sup>3</sup></td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${d}<sup>−1</sup></td><td>2<sup>−${e}</sup></td><td>${f}<sup>−2</sup></td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine(`(−${a})<sup>2</sup>`, `(−${a}) × (−${a})`, String(a * a)) },
                  { badge: 'B', html: calcLine(`−${b}<sup>2</sup>`, `−(${b} × ${b})`, `−${b * b}`) },
                  { badge: 'C', html: calcLine(`(−${c})<sup>3</sup>`, `impair → −`, `−${c * c * c}`) },
                  { badge: 'D', html: calcLine(`${d}<sup>−1</sup>`, frac('1', String(d)), fmtFr(1 / d)) },
                  { badge: 'E', html: calcLine(`2<sup>−${e}</sup>`, frac('1', String(Math.pow(2, e))), fmtFr(1 / Math.pow(2, e))) },
                  { badge: 'F', html: calcLine(`${f}<sup>−2</sup>`, frac('1', String(f * f)), fmtFr(1 / (f * f))) }
                ]
              };
            }
          },
          {
            num: 5, title: 'Préfixes scientifiques & Informatique', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Préfixes scientifiques', 'Puissances de 10'],
            hint: `kilo = 10<sup>3</sup> • Méga = 10<sup>6</sup> • Giga = 10<sup>9</sup> • Téra = 10<sup>12</sup> • milli = 10<sup>−3</sup> • micro = 10<sup>−6</sup> • nano = 10<sup>−9</sup>.`,
            statement: `<p>Associe chaque unité à la puissance de 10 correspondante :</p>
              <ol>
                <li><strong>1 kilomètre (km)</strong> = 10<sup>?</sup> m</li>
                <li><strong>1 Gigaoctet (Go)</strong> = 10<sup>?</sup> octets</li>
                <li><strong>1 Téraoctet (To)</strong> = 10<sup>?</sup> octets</li>
                <li><strong>1 millimètre (mm)</strong> = 10<sup>?</sup> m</li>
                <li><strong>1 micromètre (µm)</strong> = 10<sup>?</sup> m</li>
                <li><strong>1 nanomètre (nm)</strong> = 10<sup>?</sup> m</li>
              </ol>`,
            items: [
              { badge: '1. km', html: calcLine('1 km', '', '10<sup>3</sup> m') },
              { badge: '2. Go', html: calcLine('1 Go', '', '10<sup>9</sup> octets') },
              { badge: '3. To', html: calcLine('1 To', '', '10<sup>12</sup> octets') },
              { badge: '4. mm', html: calcLine('1 mm', '', '10<sup>−3</sup> m') },
              { badge: '5. µm', html: calcLine('1 µm', '', '10<sup>−6</sup> m') },
              { badge: '6. nm', html: calcLine('1 nm', '', '10<sup>−9</sup> m') }
            ]
          },
          {
            num: 6, title: 'Vidéo virale sur TikTok (Croissance exponentielle)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Modélisation par une puissance', 'Puissances de 3'],
            hint: `À l'étape 1 : 3 personnes ; à l'étape 2 : 3 × 3 = 3<sup>2</sup> ; à l'étape <em>n</em> : <strong>3<sup>n</sup></strong>.`,
            statement: `<p>Maël publie une vidéo drôle et l'envoie à <strong>3 amis</strong> (étape 1). Chaque ami la partage à son tour à <strong>3 nouvelles personnes</strong> (étape 2), et ainsi de suite.</p>
              <ol>
                <li>Combien de nouvelles personnes reçoivent la vidéo à l'<strong>étape 3</strong> ? Écris le résultat sous forme d'une puissance de 3, puis calcule-le.</li>
                <li>Combien de nouvelles personnes la reçoivent à l'<strong>étape 6</strong> ?</li>
              </ol>`,
            steps: [
              {
                title: "Question 1 — À l'étape 3",
                calc: calcLine('Étape 3', '3<sup>3</sup> = 3 × 3 × 3', '27 personnes'),
                response: `À l'étape 3, <strong>27 nouvelles personnes</strong> reçoivent la vidéo.`
              },
              {
                title: "Question 2 — À l'étape 6",
                calc: calcLine('Étape 6', '3<sup>6</sup> = 3 × 3 × 3 × 3 × 3 × 3', '729 personnes'),
                response: `À l'étape 6, <strong>729 nouvelles personnes</strong> reçoivent la vidéo.`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : RÈGLES DE CALCUL SUR LES PUISSANCES
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Règles de calcul sur les puissances',
        exercises: [
          {
            num: 7, title: 'Produit de puissances (aᵐ × aⁿ)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Produit de puissances', 'Règles de calcul sur les puissances'],
            hint: `Pour multiplier deux puissances d'un <strong>même nombre</strong>, on <strong>additionne</strong> les exposants : a<sup>m</sup> × a<sup>n</sup> = a<sup>m + n</sup>.`,
            statement: `<p>Écris chaque produit sous la forme d'une seule puissance :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>10<sup>3</sup> × 10<sup>4</sup></td><td>10<sup>5</sup> × 10<sup>−2</sup></td><td>10<sup>−4</sup> × 10<sup>−3</sup></td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>2<sup>3</sup> × 2<sup>5</sup></td><td>5<sup>4</sup> × 5</td><td>7<sup>−2</sup> × 7<sup>6</sup></td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', '10<sup>3 + 4</sup>', '10<sup>7</sup>') },
              { badge: 'B', html: calcLine('B', '10<sup>5 + (−2)</sup>', '10<sup>3</sup>') },
              { badge: 'C', html: calcLine('C', '10<sup>−4 + (−3)</sup>', '10<sup>−7</sup>') },
              { badge: 'D', html: calcLine('D', '2<sup>3 + 5</sup>', '2<sup>8</sup>') },
              { badge: 'E', html: calcLine('E', '5<sup>4 + 1</sup>', '5<sup>5</sup>') },
              { badge: 'F', html: calcLine('F', '7<sup>−2 + 6</sup>', '7<sup>4</sup>') }
            ],
            generate() {
              const specs = [
                { b: 'A', base: '10', m: randInt(2, 6), n: randInt(2, 6) },
                { b: 'B', base: '10', m: randInt(4, 8), n: -randInt(2, 5) },
                { b: 'C', base: '10', m: -randInt(2, 6), n: -randInt(2, 5) },
                { b: 'D', base: '2', m: randInt(2, 5), n: randInt(2, 6) },
                { b: 'E', base: '5', m: randInt(3, 7), n: 1 },
                { b: 'F', base: '7', m: -randInt(2, 5), n: randInt(4, 9) }
              ];
              const cases = specs.map(s => ({
                b: s.b,
                expr: s.n === 1 ? `${pow(s.base, s.m)} × ${s.base}` : `${pow(s.base, s.m)} × ${pow(s.base, s.n)}`,
                html: calcLine(s.b, `${s.base}<sup>${fmtRel(s.m)} + (${fmtRel(s.n)})</sup>`, pow(s.base, s.m + s.n))
              }));
              return {
                statement: `<p>Écris chaque produit sous la forme d'une seule puissance :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.b, html: c.html }))
              };
            }
          },
          {
            num: 8, title: 'Quotient de puissances (aᵐ / aⁿ)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Quotient de puissances', 'Règles de calcul sur les puissances'],
            hint: `Pour diviser deux puissances d'un même nombre, on <strong>soustrait</strong> les exposants : ${frac('a<sup>m</sup>', 'a<sup>n</sup>')} = a<sup>m − n</sup>. Attention : <em>m − (−n) = m + n</em> !`,
            statement: `<p>Écris chaque quotient sous la forme d'une seule puissance :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${frac('10<sup>7</sup>', '10<sup>3</sup>')}</td>
                  <td>${frac('10<sup>4</sup>', '10<sup>9</sup>')}</td>
                  <td>${frac('10<sup>5</sup>', '10<sup>−2</sup>')}</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>${frac('10<sup>−3</sup>', '10<sup>−7</sup>')}</td>
                  <td>${frac('3<sup>8</sup>', '3<sup>5</sup>')}</td>
                  <td>${frac('6<sup>4</sup>', '6')}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', '10<sup>7 − 3</sup>', '10<sup>4</sup>') },
              { badge: 'B', html: calcLine('B', '10<sup>4 − 9</sup>', '10<sup>−5</sup>') },
              { badge: 'C', html: calcLine('C', '10<sup>5 − (−2)</sup> = 10<sup>5 + 2</sup>', '10<sup>7</sup>') },
              { badge: 'D', html: calcLine('D', '10<sup>−3 − (−7)</sup> = 10<sup>−3 + 7</sup>', '10<sup>4</sup>') },
              { badge: 'E', html: calcLine('E', '3<sup>8 − 5</sup>', '3<sup>3</sup>') },
              { badge: 'F', html: calcLine('F', '6<sup>4 − 1</sup>', '6<sup>3</sup>') }
            ],
            generate() {
              const specs = [
                { b: 'A', base: '10', m: randInt(5, 9), n: randInt(2, 4) },
                { b: 'B', base: '10', m: randInt(2, 5), n: randInt(6, 10) },
                { b: 'C', base: '10', m: randInt(2, 6), n: -randInt(2, 5) },
                { b: 'D', base: '10', m: -randInt(2, 5), n: -randInt(4, 8) },
                { b: 'E', base: '3', m: randInt(6, 10), n: randInt(2, 5) },
                { b: 'F', base: '6', m: randInt(3, 8), n: 1 }
              ];
              const cases = specs.map(s => ({
                b: s.b,
                expr: frac(pow(s.base, s.m), s.n === 1 ? s.base : pow(s.base, s.n)),
                html: calcLine(s.b, `${s.base}<sup>${fmtRel(s.m)} − (${fmtRel(s.n)})</sup>`, pow(s.base, s.m - s.n))
              }));
              return {
                statement: `<p>Écris chaque quotient sous la forme d'une seule puissance :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.b, html: c.html }))
              };
            }
          },
          {
            num: 9, title: "Puissance d'une puissance ((aᵐ)ⁿ)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Puissance d’une puissance', 'Règles de calcul sur les puissances'],
            hint: `Pour élever une puissance à une autre puissance, on <strong>multiplie</strong> les exposants : (a<sup>m</sup>)<sup>n</sup> = a<sup>m × n</sup>.`,
            statement: `<p>Écris sous la forme d'une seule puissance :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead>
                <tbody><tr>
                  <td>(10<sup>3</sup>)<sup>4</sup></td>
                  <td>(10<sup>−2</sup>)<sup>5</sup></td>
                  <td>(10<sup>−3</sup>)<sup>−2</sup></td>
                  <td>(2<sup>4</sup>)<sup>3</sup></td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', '10<sup>3 × 4</sup>', '10<sup>12</sup>') },
              { badge: 'B', html: calcLine('B', '10<sup>−2 × 5</sup>', '10<sup>−10</sup>') },
              { badge: 'C', html: calcLine('C', '10<sup>(−3) × (−2)</sup>', '10<sup>6</sup>') },
              { badge: 'D', html: calcLine('D', '2<sup>4 × 3</sup>', '2<sup>12</sup>') }
            ],
            generate() {
              const specs = [
                { b: 'A', base: '10', m: randInt(2, 5), n: randInt(2, 5) },
                { b: 'B', base: '10', m: -randInt(2, 4), n: randInt(2, 5) },
                { b: 'C', base: '10', m: -randInt(2, 4), n: -randInt(2, 4) },
                { b: 'D', base: pick(['2', '3', '5']), m: randInt(2, 5), n: randInt(2, 4) }
              ];
              const cases = specs.map(s => ({
                b: s.b,
                expr: `(${pow(s.base, s.m)})<sup>${fmtRel(s.n)}</sup>`,
                html: calcLine(s.b, `${s.base}<sup>${fmtRel(s.m)} × (${fmtRel(s.n)})</sup>`, pow(s.base, s.m * s.n))
              }));
              return {
                statement: `<p>Écris sous la forme d'une seule puissance :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td><td>${cases[3].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.b, html: c.html }))
              };
            }
          },
          {
            num: 10, title: "Cherche l'erreur ! (Règles sur les puissances)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Règles de calcul sur les puissances'],
            hint: `Rappelle-toi : on <strong>additionne</strong> les exposants pour un produit, on les <strong>multiplie</strong> pour une puissance de puissance, et il n'y a <strong>pas de règle</strong> pour l'addition !`,
            statement: `<p>Trois élèves ont simplifié des expressions avec des puissances de 10 :</p>
              <ul>
                <li><strong>Nolan</strong> : 10<sup>3</sup> × 10<sup>4</sup> = <strong>10<sup>12</sup></strong></li>
                <li><strong>Inès</strong> : (10<sup>3</sup>)<sup>2</sup> = <strong>10<sup>5</sup></strong></li>
                <li><strong>Liam</strong> : 10<sup>2</sup> + 10<sup>3</sup> = <strong>10<sup>5</sup></strong></li>
              </ul>
              <ol>
                <li>Explique l'erreur de chacun des trois élèves.</li>
                <li>Donne le bon résultat pour chaque calcul.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des erreurs',
                response: `<strong>Nolan</strong> a multiplié les exposants au lieu de les additionner.<br><strong>Inès</strong> a additionné les exposants au lieu de les multiplier.<br><strong>Liam</strong> a appliqué la règle du produit à une <strong>addition</strong> !`
              },
              {
                title: 'Question 2 — Corrections',
                calc: `${calcLine('Nolan', '10<sup>3 + 4</sup>', '10<sup>7</sup>')}<div style="margin-top:6px;">${calcLine('Inès', '10<sup>3 × 2</sup>', '10<sup>6</sup>')}</div><div style="margin-top:6px;">${calcLine('Liam', '100 + 1 000', '1 100')}</div>`,
                response: `Les bons résultats sont <strong>10<sup>7</sup></strong>, <strong>10<sup>6</sup></strong> et <strong>1 100</strong>.`
              }
            ]
          },
          {
            num: 11, title: 'Simplifier une expression avec des puissances de 10', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Enchaînement de règles sur les puissances de 10'],
            hint: `Simplifie d'abord le <strong>numérateur</strong>, puis le <strong>dénominateur</strong>, puis effectue le quotient final.`,
            statement: `<p>Écris chaque expression sous la forme d'une seule puissance de 10 :</p>
              <ul>
                <li><strong>A =</strong> ${frac('10<sup>5</sup> × 10<sup>3</sup>', '10<sup>4</sup>')}</li>
                <li><strong>B =</strong> ${frac('(10<sup>3</sup>)<sup>2</sup> × 10<sup>−4</sup>', '10<sup>−5</sup>')}</li>
              </ul>`,
            steps: [
              { title: 'Expression A', calc: calcLine('A', `${frac('10<sup>8</sup>', '10<sup>4</sup>')} = 10<sup>8 − 4</sup>`, '10<sup>4</sup>'), response: `<strong>A = 10<sup>4</sup></strong>.` },
              { title: 'Expression B', calc: calcLine('B', `${frac('10<sup>6</sup> × 10<sup>−4</sup>', '10<sup>−5</sup>')} = ${frac('10<sup>2</sup>', '10<sup>−5</sup>')} = 10<sup>2 − (−5)</sup>`, '10<sup>7</sup>'), response: `<strong>B = 10<sup>7</sup></strong>.` }
            ],
            generate() {
              const a1 = randInt(3, 7), a2 = randInt(2, 5), a3 = randInt(2, 6);
              const b1 = randInt(2, 4), b2 = randInt(2, 3), b3 = -randInt(2, 5), b4 = -randInt(2, 6);
              const resA = a1 + a2 - a3;
              const numB = b1 * b2 + b3, resB = numB - b4;
              return {
                statement: `<p>Écris chaque expression sous la forme d'une seule puissance de 10 :</p>
                  <ul>
                    <li><strong>A =</strong> ${frac(`${pow10(a1)} × ${pow10(a2)}`, pow10(a3))}</li>
                    <li><strong>B =</strong> ${frac(`(${pow10(b1)})<sup>${b2}</sup> × ${pow10(b3)}`, pow10(b4))}</li>
                  </ul>`,
                steps: [
                  { title: 'Expression A', calc: calcLine('A', `${frac(pow10(a1 + a2), pow10(a3))} = 10<sup>${a1 + a2} − ${a3}</sup>`, pow10(resA)), response: `<strong>A = ${pow10(resA)}</strong>.` },
                  { title: 'Expression B', calc: calcLine('B', `${frac(`${pow10(b1 * b2)} × ${pow10(b3)}`, pow10(b4))} = ${frac(pow10(numB), pow10(b4))}`, pow10(resB)), response: `<strong>B = ${pow10(resB)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 12, title: "Défi : Plier une feuille jusqu'à la Lune ?", level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Puissances de 2', 'Croissance exponentielle'],
            hint: `À chaque pliage, l'épaisseur est <strong>multipliée par 2</strong> : après <em>n</em> pliages, elle vaut <strong>0,1 × 2<sup>n</sup> mm</strong>.`,
            statement: `<p>Une feuille de papier mesure <strong>0,1 mm</strong> d'épaisseur. À chaque fois qu'on la plie en deux, son épaisseur double.</p>
              <ol>
                <li>Quelle est son épaisseur après <strong>10 pliages</strong> (en mm, puis en cm) ?</li>
                <li>Si on pouvait la plier <strong>20 fois</strong>, son épaisseur dépasserait-elle la hauteur d'un immeuble de <strong>100 m</strong> ? Justifie par un calcul.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Après 10 pliages',
                calc: calcLine('Épaisseur', '0,1 × 2<sup>10</sup> = 0,1 × 1 024 = 102,4 mm', '10,24 cm'),
                response: `Après 10 pliages, la feuille mesure déjà <strong>10,24 cm</strong> d'épaisseur.`
              },
              {
                title: 'Question 2 — Après 20 pliages',
                calc: calcLine('Épaisseur', '0,1 × 2<sup>20</sup> = 0,1 × 1 048 576 = 104 857,6 mm', '≈ 104,9 m'),
                response: `104,9 m &gt; 100 m : <strong>oui</strong>, elle dépasserait un immeuble de 100 m !`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : NOTATION SCIENTIFIQUE
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Notation scientifique',
        exercises: [
          {
            num: 13, title: 'Reconnaître une notation scientifique (Vrai / Faux)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Définition de la notation scientifique'],
            hint: `Vérifie que le nombre devant 10<sup>n</sup> est compris entre <strong>1 inclus et 10 exclu</strong> (un seul chiffre de 1 à 9 avant la virgule).`,
            statement: `<p>Les écritures suivantes sont-elles en <strong>notation scientifique</strong> ? Si non, corrige-les :</p>
              <ol>
                <li>3,4 × 10<sup>5</sup></li>
                <li>25 × 10<sup>4</sup></li>
                <li>0,7 × 10<sup>−3</sup></li>
                <li>8 × 10<sup>−6</sup></li>
              </ol>`,
            items: [
              { badge: '1', html: `<span class="ans-value">OUI</span> — Car 1 ≤ 3,4 &lt; 10.` },
              { badge: '2', html: `<span class="ans-value">NON</span> — 25 ≥ 10 → <strong>2,5 × 10<sup>5</sup></strong>.` },
              { badge: '3', html: `<span class="ans-value">NON</span> — 0,7 &lt; 1 → <strong>7 × 10<sup>−4</sup></strong>.` },
              { badge: '4', html: `<span class="ans-value">OUI</span> — Car 1 ≤ 8 &lt; 10.` }
            ]
          },
          {
            num: 14, title: 'Écrire en notation scientifique (Grands nombres)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Notation scientifique', 'Grands nombres'],
            hint: `Place la virgule juste après le <strong>premier chiffre</strong>, puis compte de combien de rangs tu as décalé la virgule.`,
            statement: `<p>Écris chaque nombre en notation scientifique :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>45 000</td><td>320 000</td><td>7 500 000</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>842</td><td>125 000 000</td><td>64 × 10<sup>5</sup></td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('45 000', '', '4,5 × 10<sup>4</sup>') },
              { badge: 'B', html: calcLine('320 000', '', '3,2 × 10<sup>5</sup>') },
              { badge: 'C', html: calcLine('7 500 000', '', '7,5 × 10<sup>6</sup>') },
              { badge: 'D', html: calcLine('842', '', '8,42 × 10<sup>2</sup>') },
              { badge: 'E', html: calcLine('125 000 000', '', '1,25 × 10<sup>8</sup>') },
              { badge: 'F', html: calcLine('64 × 10<sup>5</sup>', '6,4 × 10<sup>1</sup> × 10<sup>5</sup>', '6,4 × 10<sup>6</sup>') }
            ],
            generate() {
              const d = () => randInt(1, 9);
              const nA = [d(), d()], eA = randInt(3, 5);
              const nB = [d(), d()], eB = randInt(4, 6);
              const nC = [d(), d()], eC = randInt(6, 7);
              const nD = [d(), d(), d()];
              const nE = [d(), d(), d()], eE = randInt(7, 8);
              const nF = [d(), d()], eF = randInt(3, 7);
              const vA = (nA[0] * 10 + nA[1]) * Math.pow(10, eA - 1);
              const vB = (nB[0] * 10 + nB[1]) * Math.pow(10, eB - 1);
              const vC = (nC[0] * 10 + nC[1]) * Math.pow(10, eC - 1);
              const vD = nD[0] * 100 + nD[1] * 10 + nD[2];
              const vE = (nE[0] * 100 + nE[1] * 10 + nE[2]) * Math.pow(10, eE - 2);
              const vF = `${nF[0]}${nF[1]} × ${pow10(eF)}`;
              return {
                statement: `<p>Écris chaque nombre en notation scientifique :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${fmtSp(vA)}</td><td>${fmtSp(vB)}</td><td>${fmtSp(vC)}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${fmtSp(vD)}</td><td>${fmtSp(vE)}</td><td>${vF}</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine('A', '', `${nA[0]},${nA[1]} × ${pow10(eA)}`) },
                  { badge: 'B', html: calcLine('B', '', `${nB[0]},${nB[1]} × ${pow10(eB)}`) },
                  { badge: 'C', html: calcLine('C', '', `${nC[0]},${nC[1]} × ${pow10(eC)}`) },
                  { badge: 'D', html: calcLine('D', '', `${nD[0]},${nD[1]}${nD[2]} × ${pow10(2)}`) },
                  { badge: 'E', html: calcLine('E', '', `${nE[0]},${nE[1]}${nE[2]} × ${pow10(eE)}`) },
                  { badge: 'F', html: calcLine('F', `${nF[0]},${nF[1]} × 10<sup>1</sup> × ${pow10(eF)}`, `${nF[0]},${nF[1]} × ${pow10(eF + 1)}`) }
                ]
              };
            }
          },
          {
            num: 15, title: 'Écrire en notation scientifique (Petits nombres)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Notation scientifique', 'Petits nombres'],
            hint: `Pour un nombre compris entre 0 et 1, l'exposant de 10 est <strong>négatif</strong> : compte le nombre total de zéros avant le premier chiffre non nul !`,
            statement: `<p>Écris chaque nombre en notation scientifique :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>0,0045</td><td>0,0007</td><td>0,000083</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>0,052</td><td>0,0000019</td><td>0,35 × 10<sup>−4</sup></td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('0,0045', '', '4,5 × 10<sup>−3</sup>') },
              { badge: 'B', html: calcLine('0,0007', '', '7 × 10<sup>−4</sup>') },
              { badge: 'C', html: calcLine('0,000083', '', '8,3 × 10<sup>−5</sup>') },
              { badge: 'D', html: calcLine('0,052', '', '5,2 × 10<sup>−2</sup>') },
              { badge: 'E', html: calcLine('0,0000019', '', '1,9 × 10<sup>−6</sup>') },
              { badge: 'F', html: calcLine('0,35 × 10<sup>−4</sup>', '3,5 × 10<sup>−1</sup> × 10<sup>−4</sup>', '3,5 × 10<sup>−5</sup>') }
            ],
            generate() {
              const d = () => randInt(1, 9);
              const mkSmall = (z, digits) => `0,${'0'.repeat(z - 1)}${digits}`;
              const a1 = d(), a2 = d(), za = randInt(2, 4);
              const b1 = d(), zb = randInt(3, 5);
              const c1 = d(), c2 = d(), zc = randInt(4, 6);
              const d1 = d(), d2 = d(), zd = randInt(2, 3);
              const e1 = d(), e2 = d(), ze = randInt(5, 6);
              const f1 = d(), f2 = d(), ef = -randInt(2, 6);
              return {
                statement: `<p>Écris chaque nombre en notation scientifique :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${mkSmall(za, `${a1}${a2}`)}</td><td>${mkSmall(zb, `${b1}`)}</td><td>${mkSmall(zc, `${c1}${c2}`)}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${mkSmall(zd, `${d1}${d2}`)}</td><td>${mkSmall(ze, `${e1}${e2}`)}</td><td>0,${f1}${f2} × ${pow10(ef)}</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine('A', '', `${a1},${a2} × ${pow10(-za)}`) },
                  { badge: 'B', html: calcLine('B', '', `${b1} × ${pow10(-zb)}`) },
                  { badge: 'C', html: calcLine('C', '', `${c1},${c2} × ${pow10(-zc)}`) },
                  { badge: 'D', html: calcLine('D', '', `${d1},${d2} × ${pow10(-zd)}`) },
                  { badge: 'E', html: calcLine('E', '', `${e1},${e2} × ${pow10(-ze)}`) },
                  { badge: 'F', html: calcLine('F', `${f1},${f2} × 10<sup>−1</sup> × ${pow10(ef)}`, `${f1},${f2} × ${pow10(ef - 1)}`) }
                ]
              };
            }
          },
          {
            num: 16, title: "De la notation scientifique à l'écriture décimale", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Notation scientifique', 'Écriture décimale'],
            hint: `Exposant <strong>positif</strong> → on décale la virgule vers la <strong>droite</strong>. Exposant <strong>négatif</strong> → vers la <strong>gauche</strong>.`,
            statement: `<p>Donne l'écriture décimale de chaque nombre :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead>
                <tbody><tr>
                  <td>3,7 × 10<sup>4</sup></td>
                  <td>5,08 × 10<sup>5</sup></td>
                  <td>4,2 × 10<sup>−3</sup></td>
                  <td>9,1 × 10<sup>−5</sup></td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('3,7 × 10<sup>4</sup>', '', '37 000') },
              { badge: 'B', html: calcLine('5,08 × 10<sup>5</sup>', '', '508 000') },
              { badge: 'C', html: calcLine('4,2 × 10<sup>−3</sup>', '', '0,0042') },
              { badge: 'D', html: calcLine('9,1 × 10<sup>−5</sup>', '', '0,000091') }
            ]
          },
          {
            num: 17, title: 'Comparer et ranger en notation scientifique', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Comparaison en notation scientifique', 'Ordre croissant'],
            hint: `Compare <strong>d'abord les exposants de 10</strong> ! Si deux nombres ont le même exposant, compare alors les nombres devant 10<sup>n</sup>.`,
            statement: `<p>Range ces 4 nombres dans l'<strong>ordre croissant</strong> (du plus petit au plus grand) :</p>
              <p style="text-align:center; font-weight:700;">A = 4,8 × 10<sup>5</sup> &nbsp;•&nbsp; B = 9,2 × 10<sup>4</sup> &nbsp;•&nbsp; C = 3,5 × 10<sup>5</sup> &nbsp;•&nbsp; D = 1,7 × 10<sup>6</sup></p>`,
            steps: [
              {
                title: 'Étape 1 — Comparaison des exposants de 10',
                response: `On compare les exposants : 10<sup>4</sup> &lt; 10<sup>5</sup> &lt; 10<sup>6</sup>. Donc <strong>B</strong> est le plus petit et <strong>D</strong> est le plus grand.`
              },
              {
                title: 'Étape 2 — Départager A et C (même exposant 10⁵)',
                response: `Comme 3,5 &lt; 4,8, on a <strong>C &lt; A</strong>.<br>Ordre croissant : <strong>B &lt; C &lt; A &lt; D</strong>.`
              }
            ]
          },
          {
            num: 18, title: 'Encadrer par deux puissances de 10 consécutives', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'grid',
            notions: ['Encadrement par puissances de 10', 'Ordre de grandeur'],
            hint: `Si un nombre s'écrit <strong>a × 10<sup>n</sup></strong> (avec 1 ≤ a &lt; 10), alors il est toujours encadré par <strong>10<sup>n</sup></strong> et <strong>10<sup>n+1</sup></strong> !`,
            statement: `<p>Encadre chaque nombre par deux puissances de 10 consécutives :</p>
              <ol>
                <li>5,6 × 10<sup>4</sup></li>
                <li>780 000</li>
                <li>2,3 × 10<sup>−3</sup></li>
                <li>0,00045</li>
              </ol>`,
            items: [
              { badge: '1', html: `<span class="ans-value">10<sup>4</sup> &lt; 5,6 × 10<sup>4</sup> &lt; 10<sup>5</sup></span>` },
              { badge: '2', html: `7,8 × 10<sup>5</sup> → <span class="ans-value">10<sup>5</sup> &lt; 780 000 &lt; 10<sup>6</sup></span>` },
              { badge: '3', html: `<span class="ans-value">10<sup>−3</sup> &lt; 2,3 × 10<sup>−3</sup> &lt; 10<sup>−2</sup></span>` },
              { badge: '4', html: `4,5 × 10<sup>−4</sup> → <span class="ans-value">10<sup>−4</sup> &lt; 0,00045 &lt; 10<sup>−3</sup></span>` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : CALCULS EN NOTATION SCIENTIFIQUE, SCIENCES & DÉFIS
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Calculs en notation scientifique, Sciences & Défis',
        exercises: [
          {
            num: 19, title: 'Multiplier en notation scientifique', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Calculs en notation scientifique', 'Produit de puissances de 10'],
            hint: `Regroupe les <strong>nombres décimaux ensemble</strong> et les <strong>puissances de 10 ensemble</strong>, puis ajuste en notation scientifique si le résultat dépasse 10 !`,
            statement: `<p>Calcule et donne le résultat en notation scientifique :</p>
              <ul>
                <li><strong>A =</strong> (3 × 10<sup>4</sup>) × (2 × 10<sup>5</sup>)</li>
                <li><strong>B =</strong> (4 × 10<sup>6</sup>) × (5 × 10<sup>−2</sup>)</li>
              </ul>`,
            steps: [
              { title: 'Expression A', calc: calcLine('A', '(3 × 2) × (10<sup>4</sup> × 10<sup>5</sup>)', '6 × 10<sup>9</sup>'), response: `<strong>A = 6 × 10<sup>9</sup></strong>.` },
              { title: 'Expression B', calc: calcLine('B', '(4 × 5) × (10<sup>6</sup> × 10<sup>−2</sup>) = 20 × 10<sup>4</sup> = 2 × 10<sup>1</sup> × 10<sup>4</sup>', '2 × 10<sup>5</sup>'), response: `<strong>B = 2 × 10<sup>5</sup></strong>.` }
            ],
            generate() {
              const a1 = randInt(2, 4), a2 = randInt(2, Math.floor(9 / a1)), ea1 = randInt(2, 5), ea2 = randInt(2, 6);
              const b1 = pick([4, 5, 6, 8]), b2 = pick([3, 4, 5]), eb1 = randInt(4, 8), eb2 = -randInt(2, 5);
              const prodB = b1 * b2;
              const sciB = `${fmtFr(prodB / 10)} × ${pow10(eb1 + eb2 + 1)}`;
              return {
                statement: `<p>Calcule et donne le résultat en notation scientifique :</p>
                  <ul>
                    <li><strong>A =</strong> (${a1} × ${pow10(ea1)}) × (${a2} × ${pow10(ea2)})</li>
                    <li><strong>B =</strong> (${b1} × ${pow10(eb1)}) × (${b2} × ${pow10(eb2)})</li>
                  </ul>`,
                steps: [
                  { title: 'Expression A', calc: calcLine('A', `(${a1} × ${a2}) × (${pow10(ea1)} × ${pow10(ea2)})`, `${a1 * a2} × ${pow10(ea1 + ea2)}`), response: `<strong>A = ${a1 * a2} × ${pow10(ea1 + ea2)}</strong>.` },
                  { title: 'Expression B', calc: calcLine('B', `${prodB} × ${pow10(eb1 + eb2)}`, sciB), response: `<strong>B = ${sciB}</strong>.` }
                ]
              };
            }
          },
          {
            num: 20, title: 'Diviser en notation scientifique', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculs en notation scientifique', 'Quotient de puissances de 10'],
            hint: `Sépare en deux fractions : <strong>les nombres d'un côté, les puissances de 10 de l'autre</strong>.`,
            statement: `<p>Calcule et donne le résultat en notation scientifique :</p>
              <ul>
                <li><strong>C =</strong> ${frac('8 × 10<sup>7</sup>', '2 × 10<sup>3</sup>')}</li>
                <li><strong>D =</strong> ${frac('1,5 × 10<sup>4</sup>', '3 × 10<sup>−2</sup>')}</li>
              </ul>`,
            steps: [
              { title: 'Expression C', calc: calcLine('C', `${frac('8', '2')} × ${frac('10<sup>7</sup>', '10<sup>3</sup>')}`, '4 × 10<sup>4</sup>'), response: `<strong>C = 4 × 10<sup>4</sup></strong>.` },
              { title: 'Expression D', calc: calcLine('D', `${frac('1,5', '3')} × ${frac('10<sup>4</sup>', '10<sup>−2</sup>')} = 0,5 × 10<sup>6</sup>`, '5 × 10<sup>5</sup>'), response: `<strong>D = 5 × 10<sup>5</sup></strong>.` }
            ],
            generate() {
              const qC = randInt(2, 4), dC = randInt(2, 3), nC = qC * dC, ec1 = randInt(5, 9), ec2 = randInt(2, 4);
              const dD = pick([2, 4, 5]), nD = dD / 2, ed1 = randInt(3, 6), ed2 = -randInt(2, 4);
              return {
                statement: `<p>Calcule et donne le résultat en notation scientifique :</p>
                  <ul>
                    <li><strong>C =</strong> ${frac(`${nC} × ${pow10(ec1)}`, `${dC} × ${pow10(ec2)}`)}</li>
                    <li><strong>D =</strong> ${frac(`${fmtFr(nD)} × ${pow10(ed1)}`, `${dD} × ${pow10(ed2)}`)}</li>
                  </ul>`,
                steps: [
                  { title: 'Expression C', calc: calcLine('C', `${frac(String(nC), String(dC))} × ${pow10(ec1 - ec2)}`, `${qC} × ${pow10(ec1 - ec2)}`), response: `<strong>C = ${qC} × ${pow10(ec1 - ec2)}</strong>.` },
                  { title: 'Expression D', calc: calcLine('D', `0,5 × ${pow10(ed1 - ed2)}`, `5 × ${pow10(ed1 - ed2 - 1)}`), response: `<strong>D = 5 × ${pow10(ed1 - ed2 - 1)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 21, title: "Physique-SVT : L'infiniment petit", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Interdisciplinarité (Physique / SVT)', 'Notation scientifique'],
            hint: `Divise le diamètre du globule rouge par celui du virus en utilisant les règles sur les puissances de 10.`,
            statement: `<p>En SVT, un <strong>globule rouge</strong> a un diamètre d'environ <strong>7 × 10<sup>−6</sup> m</strong> et un <strong>virus</strong> a un diamètre d'environ <strong>1,4 × 10<sup>−7</sup> m</strong>.</p>
              <ol>
                <li>Convertis le diamètre du globule rouge en <strong>micromètres (µm)</strong> (rappel : 1 µm = 10<sup>−6</sup> m).</li>
                <li>Combien de fois le globule rouge est-il plus grand que ce virus ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — En micromètres', calc: calcLine('Diamètre', '7 × 10<sup>−6</sup> m', '7 µm'), response: `Un globule rouge mesure environ <strong>7 µm</strong>.` },
              { title: 'Question 2 — Rapport des diamètres', calc: calcLine('Rapport', `${frac('7 × 10<sup>−6</sup>', '1,4 × 10<sup>−7</sup>')} = 5 × 10<sup>1</sup>`, '50 fois'), response: `Le globule rouge est <strong>50 fois plus grand</strong> que ce virus.` }
            ]
          },
          {
            num: 22, title: 'Astronomie : Terre–Soleil & Vitesse de la lumière', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Interdisciplinarité (Astronomie)', 'Notation scientifique'],
            hint: `Temps = Distance ÷ Vitesse. Convertis ensuite les secondes en minutes et secondes.`,
            statement: `<p>La distance Terre–Soleil est d'environ <strong>1,5 × 10<sup>8</sup> km</strong>. La lumière voyage à la vitesse de <strong>3 × 10<sup>5</sup> km/s</strong>.</p>
              <ol>
                <li>Calcule le temps (en secondes) que met la lumière du Soleil pour arriver jusqu'à la Terre.</li>
                <li>Convertis cette durée en <strong>minutes et secondes</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Durée en secondes', calc: calcLine('Temps', `${frac('1,5 × 10<sup>8</sup>', '3 × 10<sup>5</sup>')} = 0,5 × 10<sup>3</sup>`, '500 s'), response: `La lumière met <strong>500 secondes</strong> pour nous parvenir.` },
              { title: 'Question 2 — En minutes et secondes', calc: calcLine('500 s', '8 × 60 + 20', '8 min 20 s'), response: `Cela correspond à <strong>8 minutes et 20 secondes</strong>.` }
            ]
          },
          {
            num: 23, title: 'Informatique : Capacité de stockage (Go & To)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Informatique & Préfixes', 'Quotient en notation scientifique'],
            hint: `Convertis tout en octets avec les puissances de 10 : 1 To = 10<sup>12</sup> octets ; 1 Mo = 10<sup>6</sup> octets.`,
            statement: `<p>Un disque dur externe a une capacité de <strong>2 To</strong> (2 × 10<sup>12</sup> octets). Une photo haute qualité pèse en moyenne <strong>4 Mo</strong> (4 × 10<sup>6</sup> octets).</p>
              <p>Combien de photos peut-on stocker sur ce disque dur ? Donne ta réponse en écriture décimale puis en notation scientifique.</p>`,
            steps: [
              {
                title: 'Calcul du nombre de photos',
                calc: calcLine('Photos', `${frac('2 × 10<sup>12</sup>', '4 × 10<sup>6</sup>')} = 0,5 × 10<sup>6</sup> = 500 000`, '5 × 10<sup>5</sup> photos'),
                response: `On peut stocker <strong>500 000 photos</strong>, soit <strong>5 × 10<sup>5</sup> photos</strong>.`
              }
            ]
          },
          {
            num: 24, title: 'Tâche complexe : Production solaire photovoltaïque', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Calculs en notation scientifique'],
            hint: `Calcule d'abord l'énergie produite en 1 an par un panneau (en Wh ou kWh), puis multiplie par le nombre de panneaux.`,
            statement: `<p>À La Réunion, un panneau solaire produit en moyenne <strong>6 × 10<sup>2</sup> kWh</strong> d'électricité par an. Une centrale solaire compte <strong>1,5 × 10<sup>4</sup> panneaux</strong>.</p>
              <ol>
                <li>Quelle énergie totale (en kWh) cette centrale produit-elle en 1 an ? <em>(Donne la réponse en notation scientifique.)</em></li>
                <li>Une famille consomme en moyenne <strong>4,5 × 10<sup>3</sup> kWh</strong> par an. Combien de familles cette centrale peut-elle alimenter ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Production annuelle de la centrale',
                calc: calcLine('Production', '(6 × 10<sup>2</sup>) × (1,5 × 10<sup>4</sup>) = 9 × 10<sup>6</sup>', '9 × 10<sup>6</sup> kWh'),
                response: `La centrale produit <strong>9 × 10<sup>6</sup> kWh</strong> (9 millions de kWh) par an.`
              },
              {
                title: 'Question 2 — Nombre de familles alimentées',
                calc: calcLine('Familles', `${frac('9 × 10<sup>6</sup>', '4,5 × 10<sup>3</sup>')} = 2 × 10<sup>3</sup>`, '2 000 familles'),
                response: `Cette centrale peut alimenter environ <strong>2 000 familles</strong>.`
              }
            ]
          }
        ]
      }
    ]
  });
})();
