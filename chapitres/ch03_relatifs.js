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
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : ADDITIONS, SOUSTRACTIONS & RAPPEL 5e
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Additions, Soustractions & Rappel 5e',
        exercises: [
          {
            num: 1, title: 'Échauffement express (Additions & Soustractions)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Addition de nombres relatifs', 'Soustraction de nombres relatifs'],
            hint: `Rappel : soustraire un nombre négatif revient à <strong>ajouter son opposé</strong> (ex : 4 − (−6) = 4 + 6 = 10).`,
            statement: `<p>Calcule les expressions suivantes :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>−7 + (−5)</td><td>−8 + 13</td><td>6 − 14</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>−9 − 4</td><td>5 − (−7)</td><td>−11 − (−6)</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', '−7 + (−5)', '−12') },
              { badge: 'B', html: calcLine('B', '−8 + 13', '5') },
              { badge: 'C', html: calcLine('C', '6 − 14', '−8') },
              { badge: 'D', html: calcLine('D', '−9 − 4', '−13') },
              { badge: 'E', html: calcLine('E', '5 + 7', '12') },
              { badge: 'F', html: calcLine('F', '−11 + 6', '−5') }
            ],
            generate() {
              const specs = [
                { badge: 'A', a: -randInt(3, 12), b: -randInt(3, 12), op: '+' },
                { badge: 'B', a: -randInt(4, 14), b: randInt(5, 16), op: '+' },
                { badge: 'C', a: randInt(2, 9), b: randInt(10, 18), op: '−' },
                { badge: 'D', a: -randInt(4, 15), b: randInt(3, 11), op: '−' },
                { badge: 'E', a: randInt(3, 12), b: -randInt(3, 12), op: '−' },
                { badge: 'F', a: -randInt(6, 16), b: -randInt(3, 12), op: '−' }
              ];
              const cases = specs.map(s => {
                const expr = s.op === '+' ? `${fmtRel(s.a)} + ${pRel(s.b)}` : `${fmtRel(s.a)} − ${pRel(s.b)}`;
                const res = s.op === '+' ? s.a + s.b : s.a - s.b;
                const step = (s.op === '−' && s.b < 0) ? `${fmtRel(s.a)} + ${Math.abs(s.b)}` : expr;
                return { badge: s.badge, expr, html: calcLine(s.badge, step, fmtRel(res)) };
              });
              return {
                statement: `<p>Calcule les expressions suivantes :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 2, title: 'Sommes algébriques & Regroupements', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Somme algébrique', 'Regroupement de termes'],
            hint: `Astuce : regroupe tous les nombres <strong>positifs ensemble</strong> et tous les nombres <strong>négatifs ensemble</strong> avant de conclure !`,
            statement: `<p>Calcule chaque somme algébrique en regroupant astucieusement les termes :</p>
              <ul>
                <li><strong>A =</strong> −6 + 11 − 4 + 9</li>
                <li><strong>B =</strong> 15 − 22 + 7 − 10</li>
                <li><strong>C =</strong> −12 − 8 + 5 + 15</li>
                <li><strong>D =</strong> −3,5 + 8 − 6,5 + 2</li>
              </ul>`,
            items: [
              { badge: 'A', html: calcLine('A', '(11 + 9) + (−6 − 4) = 20 − 10', '10') },
              { badge: 'B', html: calcLine('B', '(15 + 7) + (−22 − 10) = 22 − 32', '−10') },
              { badge: 'C', html: calcLine('C', '(5 + 15) + (−12 − 8) = 20 − 20', '0') },
              { badge: 'D', html: calcLine('D', '(8 + 2) + (−3,5 − 6,5) = 10 − 10', '0') }
            ],
            generate() {
              const makeSum = (badge) => {
                const nums = [pick([-12, -9, -8, -7, -6, -5, -4]), randInt(4, 14), -randInt(3, 12), randInt(3, 13)];
                const posSum = nums.filter(v => v > 0).reduce((s, v) => s + v, 0);
                const negSum = nums.filter(v => v < 0).reduce((s, v) => s + v, 0);
                const total = posSum + negSum;
                const expr = nums.map((v, i) => (i === 0 ? fmtRel(v) : (v >= 0 ? ` + ${v}` : ` − ${Math.abs(v)}`))).join('');
                return {
                  badge,
                  expr,
                  html: calcLine(badge, `${posSum} − ${Math.abs(negSum)}`, fmtRel(total))
                };
              };
              const list = ['A', 'B', 'C', 'D'].map(makeSum);
              return {
                statement: `<p>Calcule chaque somme algébrique en regroupant astucieusement les termes :</p>
                  <ul>${list.map(c => `<li><strong>${c.badge} =</strong> ${c.expr}</li>`).join('')}</ul>`,
                items: list.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Additions & Soustractions)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Erreurs classiques sur les relatifs'],
            hint: `Pense à la météo : s'il fait <strong>−7 °C</strong> et que la température baisse encore de <strong>5 °C</strong>, il fait plus froid, pas plus chaud !`,
            statement: `
              <p>Trois élèves de 4<sup>e</sup> ont effectué des calculs avec des nombres relatifs :</p>
              <ul>
                <li><strong>Nolan</strong> écrit : −7 − 5 = <strong>+12</strong> <em>(« car moins et moins font plus »)</em></li>
                <li><strong>Sarah</strong> écrit : 4 − (−6) = <strong>−2</strong></li>
                <li><strong>Kylian</strong> écrit : −8 + 3 = <strong>−11</strong></li>
              </ul>
              <ol>
                <li>Explique pourquoi chacun de ces trois élèves s'est trompé.</li>
                <li>Donne le bon résultat pour chaque calcul.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des 3 erreurs',
                response: `<strong>Nolan</strong> confond l'addition/soustraction avec la multiplication : −7 − 5 = −7 + (−5), on perd 7 puis on perd 5.<br><strong>Sarah</strong> a fait 4 − 6 au lieu de transformer −(−6) en +6.<br><strong>Kylian</strong> a additionné 8 et 3 au lieu de soustraire leurs distances à zéro.`
              },
              {
                title: 'Question 2 — Les bons résultats',
                calc: `${calcLine('Nolan', '−7 − 5', '−12')}<div style="margin-top:6px;">${calcLine('Sarah', '4 − (−6) = 4 + 6', '10')}</div><div style="margin-top:6px;">${calcLine('Kylian', '−8 + 3', '−5')}</div>`,
                response: `Les bons résultats sont <strong>−12</strong>, <strong>10</strong> et <strong>−5</strong>.`
              }
            ]
          },
          {
            num: 4, title: 'Météo & Écarts de températures', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Soustraction de nombres relatifs', 'Écart entre deux nombres'],
            hint: `Pour calculer un écart (augmentation ou baisse), on fait : <strong>Température d'arrivée − Température de départ</strong>.`,
            statement: `<p>Voici les relevés de température dans 4 stations de montagne entre 6 h et 14 h :</p>
              <ul>
                <li><strong>Chamonix :</strong> −6 °C à 6 h → +4 °C à 14 h. Quelle est l'augmentation ?</li>
                <li><strong>Val Thorens :</strong> −11 °C à 6 h → −3 °C à 14 h. Quelle est l'augmentation ?</li>
                <li><strong>Piton des Neiges :</strong> +5 °C à 14 h → baisse de 8 °C la nuit. Quelle température la nuit ?</li>
                <li><strong>Montréal :</strong> −14 °C le matin → baisse encore de 7 °C le soir. Quelle température le soir ?</li>
              </ul>`,
            items: [
              { badge: 'Chamonix', html: calcLine('Écart', '4 − (−6) = 4 + 6', '+10 °C') + svgRelLine({ min: -10, max: 10, start: -6, end: 4, unit: '°C', caption: 'De −6 °C à +4 °C : saut de +10 °C' }) },
              { badge: 'Val Thorens', html: calcLine('Écart', '−3 − (−11) = −3 + 11', '+8 °C') },
              { badge: 'Piton', html: calcLine('Nuit', '5 − 8', '−3 °C') },
              { badge: 'Montréal', html: calcLine('Soir', '−14 − 7', '−21 °C') }
            ],
            generate() {
              const t1a = -randInt(3, 9), t1b = randInt(2, 8);
              const t2a = -randInt(10, 16), t2b = -randInt(2, 6);
              const t3a = randInt(2, 6), drop3 = randInt(t3a + 2, t3a + 7);
              const t4a = -randInt(8, 16), drop4 = randInt(4, 9);
              return {
                statement: `<p>Voici les relevés de température dans 4 stations entre 6 h et 14 h :</p>
                  <ul>
                    <li><strong>Chamonix :</strong> ${fmtRel(t1a)} °C à 6 h → +${t1b} °C à 14 h. Quelle est l'augmentation ?</li>
                    <li><strong>Val Thorens :</strong> ${fmtRel(t2a)} °C à 6 h → ${fmtRel(t2b)} °C à 14 h. Quelle est l'augmentation ?</li>
                    <li><strong>Piton des Neiges :</strong> +${t3a} °C à 14 h → baisse de ${drop3} °C la nuit. Quelle température la nuit ?</li>
                    <li><strong>Montréal :</strong> ${fmtRel(t4a)} °C le matin → baisse encore de ${drop4} °C le soir. Quelle température le soir ?</li>
                  </ul>`,
                items: [
                  { badge: 'Chamonix', html: calcLine('Écart', `${t1b} − ${pRel(t1a)}`, `+${t1b - t1a} °C`) + svgRelLine({ min: -10, max: 10, start: t1a, end: t1b, unit: '°C', caption: `De ${fmtRel(t1a)} °C à +${t1b} °C` }) },
                  { badge: 'Val Thorens', html: calcLine('Écart', `${fmtRel(t2b)} − ${pRel(t2a)}`, `+${t2b - t2a} °C`) },
                  { badge: 'Piton', html: calcLine('Nuit', `${t3a} − ${drop3}`, `${fmtRel(t3a - drop3)} °C`) },
                  { badge: 'Montréal', html: calcLine('Soir', `${fmtRel(t4a)} − ${drop4}`, `${fmtRel(t4a - drop4)} °C`) }
                ]
              };
            }
          },
          {
            num: 5, title: "L'ascenseur de la tour", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Somme algébrique', 'Problème concret'],
            hint: `Monter = <strong>+</strong> ; Descendre = <strong>−</strong> ; Sous-sol n°3 = <strong>étage −3</strong>.`,
            statement: `<p>Un livreur entre dans l'ascenseur au <strong>2<sup>e</sup> sous-sol (étage −2)</strong>. Il monte de <strong>9 étages</strong>, redescend de <strong>4 étages</strong>, monte de <strong>6 étages</strong>, puis redescend de <strong>12 étages</strong>.</p>
              <ol>
                <li>Écris une seule expression numérique représentant ce trajet.</li>
                <li>À quel étage le livreur arrive-t-il finalement ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Expression du trajet',
                calc: `<div class="calc-formula-block">E = −2 + 9 − 4 + 6 − 12</div>`,
                response: `Le trajet correspond à la somme algébrique <strong>−2 + 9 − 4 + 6 − 12</strong>.`
              },
              {
                title: "Question 2 — Étage d'arrivée",
                calc: calcLine('E', '(9 + 6) + (−2 − 4 − 12) = 15 − 18', '−3')
                  + svgVerticalScale({ theme: 'lift', items: [
                    { label: 'Étage max (+9)', val: '+9', yPct: 8, color: '#059669' },
                    { label: 'Rez-de-chaussée', val: '0', yPct: 58, color: '#0284c7', isZero: true },
                    { label: 'Départ (2e sous-sol)', val: '−2', yPct: 76, color: '#2563eb' },
                    { label: 'Arrivée (3e sous-sol)', val: '−3', yPct: 92, color: '#dc2626' }
                  ], caption: 'Trajet vertical de l’ascenseur' }),
                response: `Le livreur arrive au <strong>3<sup>e</sup> sous-sol (étage −3)</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { start: -2, m1: 9, d1: 4, m2: 6, d2: 12 }, // -3
                { start: -3, m1: 8, d1: 3, m2: 5, d2: 11 }, // -4
                { start: -1, m1: 7, d1: 5, m2: 4, d2: 8 },  // -3
                { start: -2, m1: 10, d1: 6, m2: 3, d2: 7 }  // -2
              ]);
              const posSum = cfg.m1 + cfg.m2;
              const negSum = Math.abs(cfg.start) + cfg.d1 + cfg.d2;
              const res = posSum - negSum;
              return {
                statement: `<p>Un livreur entre dans l'ascenseur au <strong>${Math.abs(cfg.start)}<sup>e</sup> sous-sol (étage ${fmtRel(cfg.start)})</strong>. Il monte de <strong>${cfg.m1} étages</strong>, redescend de <strong>${cfg.d1} étages</strong>, monte de <strong>${cfg.m2} étages</strong>, puis redescend de <strong>${cfg.d2} étages</strong>.</p>
                  <ol>
                    <li>Écris une seule expression numérique représentant ce trajet.</li>
                    <li>À quel étage le livreur arrive-t-il finalement ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Expression du trajet', calc: `<div class="calc-formula-block">E = ${fmtRel(cfg.start)} + ${cfg.m1} − ${cfg.d1} + ${cfg.m2} − ${cfg.d2}</div>`, response: `Le trajet correspond à <strong>${fmtRel(cfg.start)} + ${cfg.m1} − ${cfg.d1} + ${cfg.m2} − ${cfg.d2}</strong>.` },
                  { title: "Question 2 — Étage d'arrivée", calc: calcLine('E', `(${cfg.m1} + ${cfg.m2}) + (${fmtRel(cfg.start)} − ${cfg.d1} − ${cfg.d2}) = ${posSum} − ${negSum}`, fmtRel(res)), response: `Le livreur arrive au <strong>${Math.abs(res)}<sup>e</sup> sous-sol (étage ${fmtRel(res)})</strong>.` }
                ]
              };
            }
          },
          {
            num: 6, title: 'Gestion de compte & Achat gaming', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Somme algébrique', 'Nombres décimaux relatifs'],
            hint: `Un découvert de 15 € s'écrit <strong>−15 €</strong>. Un retrait ou achat est négatif, un dépôt est positif.`,
            statement: `<p>En début de mois, le compte d'Inès affiche un découvert de <strong>−15,50 €</strong>. Elle reçoit <strong>50 €</strong> pour son anniversaire, achète un jeu à <strong>39,90 €</strong>, puis vend un ancien jeu pour <strong>18 €</strong>.</p>
              <ol>
                <li>Quel est son nouveau solde ?</li>
                <li>Combien lui manque-t-il (ou lui reste-t-il) pour acheter une manette à <strong>45 €</strong> sans être à découvert ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Nouveau solde',
                calc: calcLine('Solde', '−15,50 + 50 − 39,90 + 18 = 68 − 55,40', '+12,60 €'),
                response: `Son nouveau solde est positif : <strong>+12,60 €</strong>.`
              },
              {
                title: 'Question 2 — Pour acheter la manette à 45 €',
                calc: calcLine('Manque', '45 − 12,60', '32,40 €'),
                response: `Il lui manque <strong>32,40 €</strong> pour acheter la manette sans passer à découvert.`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : MULTIPLICATION DE NOMBRES RELATIFS (NOUVEAUTÉ 4e)
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Multiplication de nombres relatifs',
        exercises: [
          {
            num: 7, title: 'Règle des signes — Produits de 2 facteurs', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Multiplication de nombres relatifs', 'Règle des signes'],
            hint: `1) Trouve d'abord le <strong>signe</strong> (même signe → + ; signes contraires → −).<br>2) Multiplie ensuite les deux nombres.`,
            statement: `<p>Calcule les produits suivants :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>(−4) × 7</td><td>(−6) × (−8)</td><td>9 × (−5)</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>(−12) × (−3)</td><td>(−2,5) × 4</td><td>(−1,5) × (−6)</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', '(−4) × 7', '−28') },
              { badge: 'B', html: calcLine('B', '(−6) × (−8)', '48') },
              { badge: 'C', html: calcLine('C', '9 × (−5)', '−45') },
              { badge: 'D', html: calcLine('D', '(−12) × (−3)', '36') },
              { badge: 'E', html: calcLine('E', '(−2,5) × 4', '−10') },
              { badge: 'F', html: calcLine('F', '(−1,5) × (−6)', '9') }
            ],
            generate() {
              const pairs = [
                { badge: 'A', a: -randInt(3, 9), b: randInt(3, 9) },
                { badge: 'B', a: -randInt(3, 9), b: -randInt(3, 9) },
                { badge: 'C', a: randInt(4, 9), b: -randInt(3, 9) },
                { badge: 'D', a: -pick([11, 12, 15]), b: -randInt(2, 5) },
                { badge: 'E', a: -pick([1.5, 2.5, 3.5]), b: pick([2, 4, 6]) },
                { badge: 'F', a: -pick([1.5, 2.5, 0.5]), b: -pick([4, 6, 8]) }
              ];
              const cases = pairs.map(p => {
                const expr = `${pRel(p.a)} × ${pRel(p.b)}`;
                const res = Math.round(p.a * p.b * 100) / 100;
                return { badge: p.badge, expr, html: calcLine(p.badge, expr, fmtRel(res)) };
              });
              return {
                statement: `<p>Calcule les produits suivants :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 8, title: 'Produit de plusieurs facteurs', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Produit de plusieurs facteurs', 'Règle des signes'],
            hint: `Compte les facteurs <strong>négatifs</strong> : nombre <strong>pair → +</strong>, nombre <strong>impair → −</strong>.`,
            statement: `<p>Détermine le signe puis calcule chaque produit :</p>
              <ul>
                <li><strong>A =</strong> (−2) × (−3) × (−5)</li>
                <li><strong>B =</strong> (−4) × 2 × (−5) × 3</li>
                <li><strong>C =</strong> (−1) × (−2) × (−3) × (−4)</li>
                <li><strong>D =</strong> (−5) × (−2) × 0 × (−7)</li>
              </ul>`,
            items: [
              { badge: 'A', html: calcLine('A', '3 négatifs (impair → −) ; 2×3×5', '−30') },
              { badge: 'B', html: calcLine('B', '2 négatifs (pair → +) ; 4×2×5×3', '120') },
              { badge: 'C', html: calcLine('C', '4 négatifs (pair → +) ; 1×2×3×4', '24') },
              { badge: 'D', html: calcLine('D', 'présence du facteur 0', '0') }
            ],
            generate() {
              const makeProd = (badge, arr) => {
                const neg = arr.filter(v => v < 0).length;
                const prod = arr.reduce((p, v) => p * v, 1);
                const expr = arr.map(pRel).join(' × ');
                const note = prod === 0 ? 'présence du facteur 0' : `${neg} négatif${neg > 1 ? 's' : ''} (${neg % 2 === 0 ? 'pair → +' : 'impair → −'})`;
                return { badge, expr, html: calcLine(badge, note, fmtRel(prod)) };
              };
              const list = [
                makeProd('A', [-pick([2, 3]), -pick([2, 4]), -pick([5, 3])]),
                makeProd('B', [-pick([2, 4, 5]), pick([2, 3]), -pick([5, 3]), pick([2, 4])]),
                makeProd('C', [-1, -2, -pick([3, 4]), -pick([2, 5])]),
                makeProd('D', [-randInt(2, 6), randInt(2, 5), 0, -randInt(2, 7)])
              ];
              return {
                statement: `<p>Détermine le signe puis calcule chaque produit :</p>
                  <ul>${list.map(c => `<li><strong>${c.badge} =</strong> ${c.expr}</li>`).join('')}</ul>`,
                items: list.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 9, title: 'Trouver le facteur manquant', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Multiplication à trou', 'Règle des signes'],
            hint: `Cherche d'abord le <strong>signe</strong> du nombre manquant (${xVar()}) pour obtenir le bon signe à droite, puis la valeur numérique.`,
            statement: `<p>Trouve le nombre relatif ${xVar()} qui complète chaque égalité :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>(−4) × ${xVar()} = 28</td><td>6 × ${xVar()} = −42</td><td>${xVar()} × (−9) = −36</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>(−5) × ${xVar()} = −45</td><td>(−8) × ${xVar()} = 56</td><td>${xVar()} × (−7) = 0</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine(xVar(), '', '−7') },
              { badge: 'B', html: calcLine(xVar(), '', '−7') },
              { badge: 'C', html: calcLine(xVar(), '', '4') },
              { badge: 'D', html: calcLine(xVar(), '', '9') },
              { badge: 'E', html: calcLine(xVar(), '', '−7') },
              { badge: 'F', html: calcLine(xVar(), '', '0') }
            ],
            generate() {
              const specs = [
                { badge: 'A', a: -randInt(3, 8), x: -randInt(3, 9), xLeft: false },
                { badge: 'B', a: randInt(3, 9), x: -randInt(3, 9), xLeft: false },
                { badge: 'C', a: -randInt(3, 9), x: randInt(3, 8), xLeft: true },
                { badge: 'D', a: -randInt(3, 8), x: randInt(3, 9), xLeft: false },
                { badge: 'E', a: -randInt(3, 9), x: -randInt(3, 8), xLeft: false },
                { badge: 'F', a: -randInt(3, 9), x: 0, xLeft: true }
              ];
              const cases = specs.map(s => {
                const res = s.a * s.x;
                const expr = s.xLeft ? `${xVar()} × ${pRel(s.a)} = ${fmtRel(res)}` : `${pRel(s.a)} × ${xVar()} = ${fmtRel(res)}`;
                return { badge: s.badge, expr, html: calcLine(xVar(), '', fmtRel(s.x)) };
              });
              return {
                statement: `<p>Trouve le nombre relatif ${xVar()} qui complète chaque égalité :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 10, title: "Cherche l'erreur ! (Addition vs Multiplication)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Confusion addition / multiplication'],
            hint: `Regarde bien le <strong>symbole d'opération</strong> (+ ou ×) avant d'appliquer la règle !`,
            statement: `
              <p>Dans son contrôle, Enzo a confondu les règles de l'addition et de la multiplication :</p>
              <ul>
                <li><strong>Calcul 1 :</strong> (−3) × (−5) = <strong>−15</strong></li>
                <li><strong>Calcul 2 :</strong> (−3) + (−5) = <strong>+8</strong></li>
                <li><strong>Calcul 3 :</strong> (−4) × (−1) × (−2) = <strong>+8</strong></li>
              </ul>
              <ol>
                <li>Explique l'erreur commise sur chaque calcul.</li>
                <li>Corrige les trois calculs.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Explication des erreurs',
                response: `<strong>Calcul 1 :</strong> produit de 2 nombres de même signe → résultat <strong>positif</strong>.<br><strong>Calcul 2 :</strong> c'est une <strong>addition</strong> de deux nombres négatifs → on garde le signe <strong>−</strong>.<br><strong>Calcul 3 :</strong> il y a <strong>3 facteurs négatifs</strong> (impair) → résultat <strong>négatif</strong>.`
              },
              {
                title: 'Question 2 — Corrections',
                calc: `${calcLine('1)', '(−3) × (−5)', '15')}<div style="margin-top:6px;">${calcLine('2)', '(−3) + (−5)', '−8')}</div><div style="margin-top:6px;">${calcLine('3)', '(−4) × (−1) × (−2)', '−8')}</div>`,
                response: `Les bons résultats sont <strong>15</strong>, <strong>−8</strong> et <strong>−8</strong>.`
              }
            ]
          },
          {
            num: 11, title: 'Tournoi Gaming & Pénalités', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Multiplication de relatifs', 'Somme algébrique'],
            hint: `Écris le score total sous la forme : (victoires × +15) + (défaites × −8) + (pénalités × −12).`,
            statement: `<p>Lors d'un tournoi Rocket League, chaque victoire rapporte <strong>+15 points</strong>, chaque défaite enlève <strong>8 points (−8)</strong> et chaque abandon coûte une pénalité de <strong>−12 points</strong>.</p>
              <p>L'équipe de Rayan fait <strong>4 victoires</strong>, <strong>7 défaites</strong> et <strong>2 abandons</strong>.</p>
              <ol>
                <li>Calcule les points rapportés par les victoires, puis ceux perdus par les défaites et les abandons.</li>
                <li>Quel est le score final de l'équipe ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Détail par catégorie',
                calc: `${calcLine('Victoires', '4 × 15', '+60')}<div style="margin-top:6px;">${calcLine('Défaites', '7 × (−8)', '−56')}</div><div style="margin-top:6px;">${calcLine('Abandons', '2 × (−12)', '−24')}</div>`,
                response: `Victoires : <strong>+60</strong> • Défaites : <strong>−56</strong> • Abandons : <strong>−24</strong>.`
              },
              {
                title: 'Question 2 — Score final',
                calc: calcLine('Total', '60 − 56 − 24 = 60 − 80', '−20 points'),
                response: `Le score final de l'équipe est de <strong>−20 points</strong>.`
              }
            ],
            generate() {
              const v = randInt(3, 6), d = randInt(4, 8), a = randInt(1, 3);
              const pv = v * 15, pd = d * -8, pa = a * -12;
              const tot = pv + pd + pa;
              return {
                statement: `<p>Lors d'un tournoi Rocket League, chaque victoire rapporte <strong>+15 points</strong>, chaque défaite enlève <strong>8 points (−8)</strong> et chaque abandon coûte une pénalité de <strong>−12 points</strong>.</p>
                  <p>L'équipe de Rayan fait <strong>${v} victoires</strong>, <strong>${d} défaites</strong> et <strong>${a} abandon${a > 1 ? 's' : ''}</strong>.</p>
                  <ol>
                    <li>Calcule les points rapportés par les victoires, puis ceux perdus par les défaites et les abandons.</li>
                    <li>Quel est le score final de l'équipe ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Détail par catégorie', calc: `${calcLine('Victoires', `${v} × 15`, `+${pv}`)}<div style="margin-top:6px;">${calcLine('Défaites', `${d} × (−8)`, fmtRel(pd))}</div><div style="margin-top:6px;">${calcLine('Abandons', `${a} × (−12)`, fmtRel(pa))}</div>`, response: `Victoires : <strong>+${pv}</strong> • Défaites : <strong>${fmtRel(pd)}</strong> • Abandons : <strong>${fmtRel(pa)}</strong>.` },
                  { title: 'Question 2 — Score final', calc: calcLine('Total', `${pv} − ${Math.abs(pd)} − ${Math.abs(pa)}`, `${tot > 0 ? '+' : ''}${fmtRel(tot)} points`), response: `Le score final de l'équipe est de <strong>${tot > 0 ? '+' : ''}${fmtRel(tot)} points</strong>.` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Carrés et cubes de nombres relatifs', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'grid',
            notions: ['Carré d’un nombre négatif', 'Piège des parenthèses'],
            hint: `<strong>(−5)²</strong> = (−5) × (−5) = +25, alors que <strong>−5²</strong> = −(5 × 5) = −25 !`,
            statement: `<p>Calcule attentivement chaque puissance en faisant attention aux parenthèses :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>(−6)²</td><td>−6²</td><td>(−2)³</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>(−1)⁴</td><td>(−1)⁵</td><td>−(−3)²</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('(−6)²', '(−6) × (−6)', '36') },
              { badge: 'B', html: calcLine('−6²', '−(6 × 6)', '−36') },
              { badge: 'C', html: calcLine('(−2)³', '(−2) × (−2) × (−2)', '−8') },
              { badge: 'D', html: calcLine('(−1)⁴', '4 négatifs (pair)', '1') },
              { badge: 'E', html: calcLine('(−1)⁵', '5 négatifs (impair)', '−1') },
              { badge: 'F', html: calcLine('−(−3)²', '−(+9)', '−9') }
            ],
            generate() {
              const a = pick([4, 5, 6, 7, 8, 9]);
              const c = pick([2, 3, 4]);
              const f = pick([2, 3, 4, 5]);
              const pEven = pick([4, 6, 8]), pOdd = pick([5, 7, 9]);
              return {
                statement: `<p>Calcule attentivement chaque puissance en faisant attention aux parenthèses :</p>
                  <table class="math-table">
                    <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                    <tbody><tr><td>(−${a})²</td><td>−${a}²</td><td>(−${c})³</td></tr></tbody>
                  </table>
                  <table class="math-table">
                    <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                    <tbody><tr><td>(−1)<sup>${pEven}</sup></td><td>(−1)<sup>${pOdd}</sup></td><td>−(−${f})²</td></tr></tbody>
                  </table>`,
                items: [
                  { badge: 'A', html: calcLine(`(−${a})²`, `(−${a}) × (−${a})`, String(a * a)) },
                  { badge: 'B', html: calcLine(`−${a}²`, `−(${a} × ${a})`, `−${a * a}`) },
                  { badge: 'C', html: calcLine(`(−${c})³`, `(−${c}) × (−${c}) × (−${c})`, `−${c * c * c}`) },
                  { badge: 'D', html: calcLine(`(−1)<sup>${pEven}</sup>`, `${pEven} négatifs (pair)`, '1') },
                  { badge: 'E', html: calcLine(`(−1)<sup>${pOdd}</sup>`, `${pOdd} négatifs (impair)`, '−1') },
                  { badge: 'F', html: calcLine(`−(−${f})²`, `−(+${f * f})`, `−${f * f}`) }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : DIVISION DE NOMBRES RELATIFS & FRACTIONS
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Division de nombres relatifs & Fractions',
        exercises: [
          {
            num: 13, title: 'Quotients de nombres relatifs', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Division de nombres relatifs', 'Règle des signes'],
            hint: `La règle des signes pour la <strong>division</strong> est exactement la même que pour la <strong>multiplication</strong> !`,
            statement: `<p>Calcule les quotients suivants :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>(−24) ÷ 6</td><td>(−45) ÷ (−9)</td><td>35 ÷ (−7)</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>(−54) ÷ (−6)</td><td>(−15) ÷ 2</td><td>(−18) ÷ (−4)</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', '(−24) ÷ 6', '−4') },
              { badge: 'B', html: calcLine('B', '(−45) ÷ (−9)', '5') },
              { badge: 'C', html: calcLine('C', '35 ÷ (−7)', '−5') },
              { badge: 'D', html: calcLine('D', '(−54) ÷ (−6)', '9') },
              { badge: 'E', html: calcLine('E', '(−15) ÷ 2', '−7,5') },
              { badge: 'F', html: calcLine('F', '(−18) ÷ (−4)', '4,5') }
            ],
            generate() {
              const makeDiv = (badge, d, q) => {
                const n = Math.round(d * q * 100) / 100;
                const expr = `${pRel(n)} ÷ ${pRel(d)}`;
                return { badge, expr, html: calcLine(badge, expr, fmtRel(q)) };
              };
              const cases = [
                makeDiv('A', randInt(3, 9), -randInt(3, 9)),
                makeDiv('B', -randInt(3, 9), randInt(3, 9)),
                makeDiv('C', -randInt(3, 9), -randInt(3, 9)),
                makeDiv('D', -randInt(4, 8), randInt(4, 9)),
                makeDiv('E', 2, -pick([3.5, 4.5, 5.5, 6.5, 7.5, 8.5])),
                makeDiv('F', -4, pick([1.5, 2.5, 3.5, 4.5]))
              ];
              return {
                statement: `<p>Calcule les quotients suivants :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${cases[0].expr}</td><td>${cases[1].expr}</td><td>${cases[2].expr}</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${cases[3].expr}</td><td>${cases[4].expr}</td><td>${cases[5].expr}</td></tr></tbody></table>`,
                items: cases.map(c => ({ badge: c.badge, html: c.html }))
              };
            }
          },
          {
            num: 14, title: 'Écritures fractionnaires & Signes', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Quotient sous forme fractionnaire', 'Règle des signes'],
            hint: `Une barre de fraction signifie <strong>diviser</strong>. S'il y a un signe « − » devant la fraction, il change le signe du résultat final.`,
            statement: `<p>Calcule chaque quotient écrit sous forme fractionnaire :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr>
                  <td>${frac('−32', '8')}</td>
                  <td>${frac('−42', '−7')}</td>
                  <td>${frac('27', '−3')}</td>
                </tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr>
                  <td>−${frac('−20', '5')}</td>
                  <td>−${frac('−18', '−6')}</td>
                  <td>${frac('−12 × 3', '−9')}</td>
                </tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('A', frac('−32', '8'), '−4') },
              { badge: 'B', html: calcLine('B', frac('−42', '−7'), '6') },
              { badge: 'C', html: calcLine('C', frac('27', '−3'), '−9') },
              { badge: 'D', html: calcLine('D', '−(−4)', '4') },
              { badge: 'E', html: calcLine('E', '−(+3)', '−3') },
              { badge: 'F', html: calcLine('F', frac('−36', '−9'), '4') }
            ],
            generate() {
              const q1 = -randInt(3, 9), d1 = randInt(3, 8);
              const q2 = randInt(3, 9), d2 = -randInt(3, 8);
              const q3 = -randInt(3, 9), d3 = -randInt(3, 8);
              const q4 = randInt(3, 8), d4 = randInt(2, 6);
              const q5 = randInt(2, 7), d5 = randInt(2, 6);
              const f6a = -randInt(3, 6), f6b = randInt(2, 5), d6 = -pick([2, 3]);
              const num6 = f6a * f6b * (Math.abs(d6) === 3 ? 3 : 2);
              const res6 = num6 / d6;
              return {
                statement: `<p>Calcule chaque quotient écrit sous forme fractionnaire :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr>
                    <td>${frac(fmtRel(q1 * d1), fmtRel(d1))}</td>
                    <td>${frac(fmtRel(q2 * d2), fmtRel(d2))}</td>
                    <td>${frac(fmtRel(q3 * d3), fmtRel(d3))}</td>
                  </tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr>
                    <td>−${frac(fmtRel(-q4 * d4), fmtRel(d4))}</td>
                    <td>−${frac(fmtRel(-q5 * d5), fmtRel(-d5))}</td>
                    <td>${frac(fmtRel(num6), fmtRel(d6))}</td>
                  </tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine('A', frac(fmtRel(q1 * d1), fmtRel(d1)), fmtRel(q1)) },
                  { badge: 'B', html: calcLine('B', frac(fmtRel(q2 * d2), fmtRel(d2)), fmtRel(q2)) },
                  { badge: 'C', html: calcLine('C', frac(fmtRel(q3 * d3), fmtRel(d3)), fmtRel(q3)) },
                  { badge: 'D', html: calcLine('D', `−(${fmtRel(-q4)})`, fmtRel(q4)) },
                  { badge: 'E', html: calcLine('E', `−(+${q5})`, fmtRel(-q5)) },
                  { badge: 'F', html: calcLine('F', frac(fmtRel(num6), fmtRel(d6)), fmtRel(res6)) }
                ]
              };
            }
          },
          {
            num: 15, title: 'Moyenne de températures hivernales', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Moyenne avec nombres relatifs', 'Division de relatifs'],
            hint: `Additionne d'abord les 5 températures, puis divise la somme (qui est négative) par <strong>5</strong>.`,
            statement: `<p>Voici les températures relevées à 7 h pendant 5 jours de suite en janvier :</p>
              <p style="text-align:center; font-weight:700;">−4 °C &nbsp;•&nbsp; −7 °C &nbsp;•&nbsp; +2 °C &nbsp;•&nbsp; −6 °C &nbsp;•&nbsp; −5 °C</p>
              <ol>
                <li>Calcule la somme de ces 5 températures.</li>
                <li>Calcule la température moyenne sur ces 5 jours.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Somme des 5 températures',
                calc: calcLine('S', '−4 − 7 + 2 − 6 − 5 = 2 − 22', '−20 °C'),
                response: `La somme des 5 températures vaut <strong>−20 °C</strong>.`
              },
              {
                title: 'Question 2 — Température moyenne',
                calc: calcLine('Moyenne', frac('−20', '5'), '−4 °C'),
                response: `La température moyenne sur ces 5 jours est de <strong>−4 °C</strong>.`
              }
            ]
          },
          {
            num: 16, title: 'Plongée sous-marine dans le lagon', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Division de relatifs', 'Problème concret'],
            hint: `Une profondeur de 36 m sous l'eau correspond à une altitude de <strong>−36 m</strong>.`,
            statement: `<p>Une plongeuse part de la surface (altitude <strong>0 m</strong>) et descend à vitesse constante jusqu'à l'altitude <strong>−36 m</strong> en <strong>6 minutes</strong>.</p>
              <ol>
                <li>Quelle est sa variation d'altitude par minute ?</li>
                <li>À quelle altitude se trouvait-elle au bout de <strong>4 minutes</strong> ?</li>
              </ol>`,
            steps: [
              {
                title: "Question 1 — Variation d'altitude par minute",
                calc: calcLine('Vitesse', frac('−36', '6'), '−6 m/min'),
                response: `Elle descend de <strong>6 m par minute</strong> (variation de <strong>−6 m/min</strong>).`
              },
              {
                title: 'Question 2 — Altitude au bout de 4 minutes',
                calc: calcLine('Altitude', '4 × (−6)', '−24 m')
                  + svgVerticalScale({ theme: 'dive', items: [
                    { label: 'Surface du lagon', val: '0 m', yPct: 14, color: '#0284c7', isZero: true },
                    { label: 'Après 4 min', val: '−24 m', yPct: 62, color: '#2563eb' },
                    { label: 'Fond atteint (6 min)', val: '−36 m', yPct: 90, color: '#1e3a8a' }
                  ], caption: 'Descente à −6 m/min dans le lagon' }),
                response: `Au bout de 4 minutes, elle se trouvait à <strong>−24 m</strong> (24 m de profondeur).`
              }
            ],
            generate() {
              const v = pick([4, 5, 6, 7]);
              const tTot = pick([5, 6, 8]);
              const tMid = randInt(2, tTot - 2);
              const depth = -v * tTot, mid = -v * tMid;
              return {
                hint: `Une profondeur de ${Math.abs(depth)} m sous l'eau correspond à une altitude de <strong>${fmtRel(depth)} m</strong>.`,
                statement: `<p>Une plongeuse part de la surface (altitude <strong>0 m</strong>) et descend à vitesse constante jusqu'à l'altitude <strong>${fmtRel(depth)} m</strong> en <strong>${tTot} minutes</strong>.</p>
                  <ol>
                    <li>Quelle est sa variation d'altitude par minute ?</li>
                    <li>À quelle altitude se trouvait-elle au bout de <strong>${tMid} minutes</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: "Question 1 — Variation d'altitude par minute", calc: calcLine('Vitesse', frac(fmtRel(depth), String(tTot)), `−${v} m/min`), response: `Elle descend de <strong>${v} m par minute</strong> (variation de <strong>−${v} m/min</strong>).` },
                  { title: `Question 2 — Altitude au bout de ${tMid} minutes`, calc: calcLine('Altitude', `${tMid} × (−${v})`, `${fmtRel(mid)} m`) + svgVerticalScale({ theme: 'dive', items: [{ label: 'Surface', val: '0 m', yPct: 14, color: '#0284c7', isZero: true }, { label: `Après ${tMid} min`, val: `${fmtRel(mid)} m`, yPct: Math.round(14 + (tMid / tTot) * 76), color: '#2563eb' }, { label: `Arrivée (${tTot} min)`, val: `${fmtRel(depth)} m`, yPct: 90, color: '#1e3a8a' }], caption: `Descente à −${v} m/min` }), response: `Au bout de ${tMid} minutes, elle se trouvait à <strong>${fmtRel(mid)} m</strong>.` }
                ]
              };
            }
          },
          {
            num: 17, title: 'Championnat de foot — Différence de buts', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Soustraction & Division de relatifs', 'Comparaison'],
            hint: `Différence de buts = <strong>Buts marqués − Buts encaissés</strong>.`,
            statement: `<p>Voici le bilan de deux équipes après 6 matchs :</p>
              <ul>
                <li><strong>Équipe A :</strong> 9 buts marqués, 15 buts encaissés.</li>
                <li><strong>Équipe B :</strong> 7 buts marqués, 19 buts encaissés.</li>
              </ul>
              <ol>
                <li>Calcule la différence de buts de chaque équipe.</li>
                <li>Quelle est la différence de buts moyenne par match de l'équipe B ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Différence de buts',
                calc: `${calcLine('Équipe A', '9 − 15', '−6')}<div style="margin-top:6px;">${calcLine('Équipe B', '7 − 19', '−12')}</div>`,
                response: `L'équipe A a une différence de <strong>−6</strong> et l'équipe B de <strong>−12</strong>.`
              },
              {
                title: "Question 2 — Moyenne par match de l'équipe B",
                calc: calcLine('Moyenne B', frac('−12', '6'), '−2 buts/match'),
                response: `En moyenne, l'équipe B encaisse <strong>2 buts de plus</strong> qu'elle n'en marque par match (<strong>−2</strong>).`
              }
            ]
          },
          {
            num: 18, title: 'Énigme des deux nombres mystères', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Raisonnement sur les signes', 'Somme et produit de relatifs'],
            hint: `Si le <strong>produit</strong> est négatif, les deux nombres sont de <strong>signes contraires</strong>. Cherche les paires de diviseurs de 24 !`,
            statement: `<p>Trouve deux nombres entiers relatifs vérifiant les deux conditions suivantes :</p>
              <ul>
                <li>Leur <strong>produit</strong> est égal à <strong>−24</strong> ;</li>
                <li>Leur <strong>somme</strong> est égale à <strong>−5</strong>.</li>
              </ul>`,
            steps: [
              {
                title: 'Étape 1 — Analyse des signes',
                response: `Le produit vaut −24 (négatif), donc les deux nombres sont de <strong>signes contraires</strong> (un positif et un négatif).`
              },
              {
                title: 'Étape 2 — Test des paires dont le produit vaut 24',
                calc: `<div class="calc-formula-block">Paires : (1 ; 24), (2 ; 12), <strong>(3 ; 8)</strong>, (4 ; 6) → 3 + (−8) = <strong>−5</strong> et 3 × (−8) = <strong>−24</strong></div>`,
                response: `Les deux nombres mystères sont <strong>3</strong> et <strong>−8</strong>.`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : PRIORITÉS OPÉRATOIRES, PROGRAMMES DE CALCUL & DÉFIS
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Priorités opératoires, Programmes & Défis',
        exercises: [
          {
            num: 19, title: 'Priorités opératoires — Niveau 1', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Priorités opératoires', 'Multiplication & Addition de relatifs'],
            hint: `Calcule toujours les <strong>multiplications et divisions en premier</strong> avant d'additionner ou de soustraire !`,
            statement: `<p>Calcule chaque expression en détaillant les étapes :</p>
              <ul>
                <li><strong>A =</strong> 5 + (−3) × 4</li>
                <li><strong>B =</strong> −8 − (−2) × 6</li>
                <li><strong>C =</strong> (−4) × (−5) + (−18) ÷ 3</li>
              </ul>`,
            steps: [
              { title: 'Expression A', calc: calcLine('A', '5 + (−12) = 5 − 12', '−7'), response: `<strong>A = −7</strong>.` },
              { title: 'Expression B', calc: calcLine('B', '−8 − (−12) = −8 + 12', '4'), response: `<strong>B = 4</strong>.` },
              { title: 'Expression C', calc: calcLine('C', '20 + (−6) = 20 − 6', '14'), response: `<strong>C = 14</strong>.` }
            ],
            generate() {
              const a1 = randInt(2, 9), a2 = -randInt(2, 6), a3 = randInt(2, 6);
              const resA = a1 + a2 * a3;
              const b1 = -randInt(4, 12), b2 = -randInt(2, 5), b3 = randInt(2, 6);
              const resB = b1 - b2 * b3;
              const c1 = -randInt(2, 6), c2 = -randInt(2, 6), c4 = randInt(2, 5), cQ = -randInt(2, 7), c3 = c4 * cQ;
              const resC = c1 * c2 + cQ;
              return {
                statement: `<p>Calcule chaque expression en détaillant les étapes :</p>
                  <ul>
                    <li><strong>A =</strong> ${a1} + ${pRel(a2)} × ${a3}</li>
                    <li><strong>B =</strong> ${fmtRel(b1)} − ${pRel(b2)} × ${b3}</li>
                    <li><strong>C =</strong> ${pRel(c1)} × ${pRel(c2)} + ${pRel(c3)} ÷ ${c4}</li>
                  </ul>`,
                steps: [
                  { title: 'Expression A', calc: calcLine('A', `${a1} + ${pRel(a2 * a3)}`, fmtRel(resA)), response: `<strong>A = ${fmtRel(resA)}</strong>.` },
                  { title: 'Expression B', calc: calcLine('B', `${fmtRel(b1)} − ${pRel(b2 * b3)} = ${fmtRel(b1)} + ${Math.abs(b2 * b3)}`, fmtRel(resB)), response: `<strong>B = ${fmtRel(resB)}</strong>.` },
                  { title: 'Expression C', calc: calcLine('C', `${c1 * c2} + ${pRel(cQ)}`, fmtRel(resC)), response: `<strong>C = ${fmtRel(resC)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 20, title: 'Priorités opératoires avec parenthèses', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Priorités opératoires', 'Calculs avec parenthèses'],
            hint: `Commence toujours par le calcul à l'<strong>intérieur des parenthèses</strong>.`,
            statement: `<p>Calcule chaque expression étape par étape :</p>
              <ul>
                <li><strong>D =</strong> (−7 + 3) × (−5)</li>
                <li><strong>E =</strong> 12 − (4 − 10) × 2</li>
                <li><strong>F =</strong> (−15 − 9) ÷ (−2 − 4)</li>
              </ul>`,
            steps: [
              { title: 'Expression D', calc: calcLine('D', '(−4) × (−5)', '20'), response: `<strong>D = 20</strong>.` },
              { title: 'Expression E', calc: calcLine('E', '12 − (−6) × 2 = 12 − (−12) = 12 + 12', '24'), response: `<strong>E = 24</strong>.` },
              { title: 'Expression F', calc: calcLine('F', '(−24) ÷ (−6)', '4'), response: `<strong>F = 4</strong>.` }
            ],
            generate() {
              const d1 = -randInt(6, 12), d2 = randInt(2, 5), d3 = -randInt(2, 6);
              const resD = (d1 + d2) * d3;
              const e1 = randInt(5, 15), e2 = randInt(2, 5), e3 = randInt(7, 13), e4 = randInt(2, 4);
              const ePar = e2 - e3, resE = e1 - ePar * e4;
              const fDen = -randInt(2, 6), fQ = randInt(2, 7);
              const fNum = fDen * fQ; // positif
              const fA = -randInt(4, 12), fB = fNum - fA;
              const fC = -randInt(1, Math.abs(fDen) - 1), fD = fDen - fC;
              return {
                statement: `<p>Calcule chaque expression étape par étape :</p>
                  <ul>
                    <li><strong>D =</strong> (${fmtRel(d1)} + ${d2}) × ${pRel(d3)}</li>
                    <li><strong>E =</strong> ${e1} − (${e2} − ${e3}) × ${e4}</li>
                    <li><strong>F =</strong> (${fmtRel(fA)} + ${fB}) ÷ (${fmtRel(fC)} − ${Math.abs(fD)})</li>
                  </ul>`,
                steps: [
                  { title: 'Expression D', calc: calcLine('D', `${pRel(d1 + d2)} × ${pRel(d3)}`, fmtRel(resD)), response: `<strong>D = ${fmtRel(resD)}</strong>.` },
                  { title: 'Expression E', calc: calcLine('E', `${e1} − ${pRel(ePar)} × ${e4} = ${e1} + ${Math.abs(ePar * e4)}`, fmtRel(resE)), response: `<strong>E = ${fmtRel(resE)}</strong>.` },
                  { title: 'Expression F', calc: calcLine('F', `${fNum} ÷ ${pRel(fDen)}`, fmtRel(-fQ)), response: `<strong>F = ${fmtRel(-fQ)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 21, title: 'Programme de calcul & Relatifs', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Programme de calcul', 'Opérations sur les relatifs'],
            hint: `Suis les étapes dans l'ordre, sans sauter de ligne.`,
            statement: `<p>On considère le programme de calcul suivant :</p>
              <ul>
                <li>Choisir un nombre ;</li>
                <li>Ajouter <strong>−5</strong> (ou soustraire 5) ;</li>
                <li>Multiplier le résultat par <strong>−3</strong> ;</li>
                <li>Ajouter <strong>10</strong>.</li>
              </ul>
              <ol>
                <li>Quel résultat obtient-on en choisissant <strong>2</strong> au départ ?</li>
                <li>Quel résultat obtient-on en choisissant <strong>−4</strong> au départ ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Avec 2 au départ',
                calc: calcLine('Résultat', '(2 − 5) × (−3) + 10 = (−3) × (−3) + 10 = 9 + 10', '19'),
                response: `Avec 2 au départ, on obtient <strong>19</strong>.`
              },
              {
                title: 'Question 2 — Avec −4 au départ',
                calc: calcLine('Résultat', '(−4 − 5) × (−3) + 10 = (−9) × (−3) + 10 = 27 + 10', '37'),
                response: `Avec −4 au départ, on obtient <strong>37</strong>.`
              }
            ]
          },
          {
            num: 22, title: 'Remplacer une lettre par un nombre négatif', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Substitution dans une expression littérale', 'Carré d’un négatif'],
            hint: `Mets toujours des <strong>parenthèses</strong> autour du nombre négatif quand tu remplaces ${xVar()} : par exemple, 3${xVar()} devient 3 × (−4).`,
            statement: `<p>Calcule les expressions suivantes pour <strong>${xVar()} = −4</strong> :</p>
              <ol>
                <li><strong>A =</strong> 3${xVar()} + 5</li>
                <li><strong>B =</strong> 7 − 2${xVar()}</li>
                <li><strong>C =</strong> ${xVar()}² − 2${xVar()}</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — A = 3x + 5', calc: calcLine('A', '3 × (−4) + 5 = −12 + 5', '−7'), response: `Pour x = −4, <strong>A = −7</strong>.` },
              { title: 'Question 2 — B = 7 − 2x', calc: calcLine('B', '7 − 2 × (−4) = 7 − (−8) = 7 + 8', '15'), response: `Pour x = −4, <strong>B = 15</strong>.` },
              { title: 'Question 3 — C = x² − 2x', calc: calcLine('C', '(−4)² − 2 × (−4) = 16 + 8', '24'), response: `Pour x = −4, <strong>C = 24</strong>.` }
            ],
            generate() {
              const x = -pick([2, 3, 4, 5, 6]);
              const a = 3 * x + 5;
              const b = 7 - 2 * x;
              const c = x * x - 2 * x;
              return {
                hint: `Mets toujours des <strong>parenthèses</strong> autour de ${fmtRel(x)} quand tu remplaces ${xVar()} !`,
                statement: `<p>Calcule les expressions suivantes pour <strong>${xVar()} = ${fmtRel(x)}</strong> :</p>
                  <ol>
                    <li><strong>A =</strong> 3${xVar()} + 5</li>
                    <li><strong>B =</strong> 7 − 2${xVar()}</li>
                    <li><strong>C =</strong> ${xVar()}² − 2${xVar()}</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — A = 3x + 5', calc: calcLine('A', `3 × ${pRel(x)} + 5 = ${fmtRel(3 * x)} + 5`, fmtRel(a)), response: `Pour x = ${fmtRel(x)}, <strong>A = ${fmtRel(a)}</strong>.` },
                  { title: 'Question 2 — B = 7 − 2x', calc: calcLine('B', `7 − 2 × ${pRel(x)} = 7 + ${Math.abs(2 * x)}`, fmtRel(b)), response: `Pour x = ${fmtRel(x)}, <strong>B = ${fmtRel(b)}</strong>.` },
                  { title: 'Question 3 — C = x² − 2x', calc: calcLine('C', `${pRel(x)}² − 2 × ${pRel(x)} = ${x * x} + ${Math.abs(2 * x)}`, fmtRel(c)), response: `Pour x = ${fmtRel(x)}, <strong>C = ${fmtRel(c)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 23, title: "Physique-SVT : Température et altitude", level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Interdisciplinarité (Physique / SVT)', 'Multiplication & Addition de relatifs'],
            hint: `Calcule d'abord combien de tranches de <strong>100 m</strong> séparent le départ du sommet : (3 000 − 1 000) ÷ 100 = 20.`,
            statement: `<p>En montagne, la température varie de <strong>−0,6 °C</strong> chaque fois que l'altitude augmente de <strong>100 m</strong>.</p>
              <p>Au départ d'une randonnée à <strong>1 000 m</strong> d'altitude, il fait <strong>+7 °C</strong>.</p>
              <ol>
                <li>Quelle sera la température au sommet situé à <strong>3 000 m</strong> d'altitude ?</li>
                <li>À quelle altitude la température atteint-elle exactement <strong>−2 °C</strong> ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Température à 3 000 m',
                calc: `${calcLine('Tranches de 100 m', frac('3 000 − 1 000', '100'), '20')}<div style="margin-top:6px;">${calcLine('Température', '7 + 20 × (−0,6) = 7 − 12', '−5 °C')}</div>`,
                response: `Au sommet à 3 000 m, il fait <strong>−5 °C</strong>.`
              },
              {
                title: 'Question 2 — Altitude pour −2 °C',
                calc: `${calcLine('Baisse totale', '−2 − 7', '−9 °C')}<div style="margin-top:6px;">${calcLine('Tranches de 100 m', frac('−9', '−0,6'), '15 → +1 500 m')}</div>`
                  + svgVerticalScale({ theme: 'mount', items: [
                    { label: 'Sommet (3 000 m)', val: '−5 °C', yPct: 12, color: '#2563eb' },
                    { label: 'Palier 2 500 m', val: '−2 °C', yPct: 40, color: '#4f46e5' },
                    { label: 'Départ (1 000 m)', val: '+7 °C', yPct: 86, color: '#059669', isZero: true }
                  ], caption: '−0,6 °C tous les +100 m d’altitude' }),
                response: `La température atteint −2 °C à 1 000 + 1 500 = <strong>2 500 m d'altitude</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { alt0: 1000, t0: 7, altTop: 3000, tTarget: -2 },  // top=-5, target=2500m
                { alt0: 1000, t0: 8, altTop: 2500, tTarget: -1 },  // top=-1, target=2500m -> let's pick distinct!
                { alt0: 500,  t0: 10, altTop: 2500, tTarget: -2 }, // top=-2 -> pick -5? Let's make exact distinct!
                { alt0: 1000, t0: 9, altTop: 3000, tTarget: 0 }    // top=-3, target=2500m
              ]);
              const alt0 = cfg.alt0, t0 = cfg.t0, altTop = cfg.altTop;
              const tranchesTop = (altTop - alt0) / 100;
              const tTop = Math.round((t0 + tranchesTop * -0.6) * 10) / 10;
              const tTarget = cfg.tTarget === tTop ? tTop + 3 : cfg.tTarget;
              const dropTarget = tTarget - t0;
              const trTarget = Math.round(dropTarget / -0.6);
              const altTarget = alt0 + trTarget * 100;
              return {
                hint: `Calcule combien de tranches de <strong>100 m</strong> séparent ${alt0} m de ${altTop} m : (${altTop} − ${alt0}) ÷ 100 = ${tranchesTop}.`,
                statement: `<p>En montagne, la température varie de <strong>−0,6 °C</strong> chaque fois que l'altitude augmente de <strong>100 m</strong>.</p>
                  <p>Au départ d'une randonnée à <strong>${alt0.toLocaleString('fr-FR')} m</strong> d'altitude, il fait <strong>+${t0} °C</strong>.</p>
                  <ol>
                    <li>Quelle sera la température au sommet situé à <strong>${altTop.toLocaleString('fr-FR')} m</strong> d'altitude ?</li>
                    <li>À quelle altitude la température atteint-elle exactement <strong>${fmtRel(tTarget)} °C</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Température à ${altTop.toLocaleString('fr-FR')} m`, calc: `${calcLine('Tranches de 100 m', frac(`${altTop} − ${alt0}`, '100'), String(tranchesTop))}<div style="margin-top:6px;">${calcLine('Température', `${t0} + ${tranchesTop} × (−0,6)`, `${fmtRel(tTop)} °C`)}</div>`, response: `Au sommet, il fait <strong>${fmtRel(tTop)} °C</strong>.` },
                  { title: `Question 2 — Altitude pour ${fmtRel(tTarget)} °C`, calc: `${calcLine('Baisse totale', `${fmtRel(tTarget)} − ${t0}`, `${fmtRel(dropTarget)} °C`)}<div style="margin-top:6px;">${calcLine('Tranches de 100 m', frac(fmtRel(dropTarget), '−0,6'), `${trTarget} → +${trTarget * 100} m`)}</div>`, response: `La température atteint ${fmtRel(tTarget)} °C à <strong>${altTarget.toLocaleString('fr-FR')} m d'altitude</strong>.` }
                ]
              };
            }
          },
          {
            num: 24, title: 'Tâche complexe : Le QCM à points négatifs', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Priorités opératoires & Relatifs'],
            hint: `Calcule le nombre de questions sans réponse pour chaque élève (total = 20 questions), puis applique le barème.`,
            statement: `<p>Un QCM de <strong>20 questions</strong> est noté selon ce barème : <strong>+3 points</strong> par bonne réponse, <strong>−1,5 point</strong> par mauvaise réponse et <strong>−0,5 point</strong> par absence de réponse.</p>
              <ul>
                <li><strong>Jade</strong> a 12 bonnes réponses, 6 mauvaises et ne répond pas aux autres.</li>
                <li><strong>Liam</strong> a 11 bonnes réponses, 3 mauvaises et ne répond pas aux autres.</li>
              </ul>
              <ol>
                <li>Calcule le score de Jade et celui de Liam.</li>
                <li>Qui a obtenu la meilleure note ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Scores de Jade et Liam',
                calc: `${calcLine('Jade (2 abs.)', '12 × 3 + 6 × (−1,5) + 2 × (−0,5) = 36 − 9 − 1', '26 points')}<div style="margin-top:6px;">${calcLine('Liam (6 abs.)', '11 × 3 + 3 × (−1,5) + 6 × (−0,5) = 33 − 4,5 − 3', '25,5 points')}</div>`,
                response: `Jade obtient <strong>26 points</strong> et Liam obtient <strong>25,5 points</strong>.`
              },
              {
                title: 'Question 2 — Comparaison',
                response: `26 &gt; 25,5 : <strong>Jade</strong> a obtenu la meilleure note (de 0,5 point).`
              }
            ],
            generate() {
              const cfg = pick([
                { jb: 12, jm: 6, lb: 11, lm: 3 },
                { jb: 14, jm: 4, lb: 13, lm: 2 },
                { jb: 10, jm: 8, lb: 9,  lm: 2 },
                { jb: 13, jm: 5, lb: 12, lm: 2 }
              ]);
              const ja = 20 - cfg.jb - cfg.jm, la = 20 - cfg.lb - cfg.lm;
              const sj = cfg.jb * 3 - cfg.jm * 1.5 - ja * 0.5;
              const sl = cfg.lb * 3 - cfg.lm * 1.5 - la * 0.5;
              const winner = sj > sl ? 'Jade' : (sl > sj ? 'Liam' : 'Égalité parfaite');
              return {
                statement: `<p>Un QCM de <strong>20 questions</strong> est noté selon ce barème : <strong>+3 points</strong> par bonne réponse, <strong>−1,5 point</strong> par mauvaise réponse et <strong>−0,5 point</strong> par absence de réponse.</p>
                  <ul>
                    <li><strong>Jade</strong> a ${cfg.jb} bonnes réponses, ${cfg.jm} mauvaises et ne répond pas aux autres.</li>
                    <li><strong>Liam</strong> a ${cfg.lb} bonnes réponses, ${cfg.lm} mauvaises et ne répond pas aux autres.</li>
                  </ul>
                  <ol>
                    <li>Calcule le score de Jade et celui de Liam.</li>
                    <li>Qui a obtenu la meilleure note ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Scores de Jade et Liam', calc: `${calcLine(`Jade (${ja} abs.)`, `${cfg.jb}×3 + ${cfg.jm}×(−1,5) + ${ja}×(−0,5)`, `${fmtFr(sj)} points`)}<div style="margin-top:6px;">${calcLine(`Liam (${la} abs.)`, `${cfg.lb}×3 + ${cfg.lm}×(−1,5) + ${la}×(−0,5)`, `${fmtFr(sl)} points`)}</div>`, response: `Jade obtient <strong>${fmtFr(sj)} points</strong> et Liam obtient <strong>${fmtFr(sl)} points</strong>.` },
                  { title: 'Question 2 — Comparaison', response: winner === 'Égalité parfaite' ? `<strong>Égalité parfaite</strong> (${fmtFr(sj)} points chacun) !` : `<strong>${winner}</strong> a obtenu la meilleure note.` }
                ]
              };
            }
          }
        ]
      }
    ]
  });
})();
