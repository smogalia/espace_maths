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
    sheets: [
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Carrés, Racines & Égalité de Pythagore',
        exercises: [
          {
            num: 1, title: 'Carrés parfaits & Racines carrées', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Carré d’un nombre', 'Racine carrée'],
            hint: `Le carré d'un nombre, c'est le nombre multiplié par <strong>lui-même</strong> (7² = 7 × 7, pas 7 × 2 !).`,
            statement: `<p>Calcule les carrés et racines carrées suivants <em>(arrondir au dixième si nécessaire)</em> : <strong>7²</strong> • <strong>12²</strong> • <strong>2,5²</strong> • <strong>${sqrt('64')}</strong> • <strong>${sqrt('121')}</strong> • <strong>${sqrt('45')}</strong>.</p>`,
            items: [
              { badge: 'A', html: calcLine('7²', '7 × 7', '49') },
              { badge: 'B', html: calcLine('12²', '12 × 12', '144') },
              { badge: 'C', html: calcLine('2,5²', '2,5 × 2,5', '6,25') },
              { badge: 'D', html: calcLine(sqrt('64'), 'car 8² = 64', '8') },
              { badge: 'E', html: calcLine(sqrt('121'), 'car 11² = 121', '11') },
              { badge: 'F', html: calcLine(sqrt('45'), 'à la calculatrice', '6,7', '≈') }
            ],
            generate() {
              const ints = shuffle([3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]);
              const a = ints[0], b = ints[1];
              const dec = pick([1.5, 2.5, 3.5, 4.5, 5.5, 6.5]);
              const r1 = ints[2], r2 = ints[3];
              let approxN = randInt(18, 95);
              while (Number.isInteger(Math.sqrt(approxN))) approxN++;
              const approxRes = fmtFr(Number(Math.sqrt(approxN).toFixed(1)));
              return {
                statement: `<p>Calcule les carrés et racines carrées suivants <em>(arrondir au dixième si nécessaire)</em> : <strong>${a}²</strong> • <strong>${b}²</strong> • <strong>${fmtFr(dec)}²</strong> • <strong>${sqrt(String(r1 * r1))}</strong> • <strong>${sqrt(String(r2 * r2))}</strong> • <strong>${sqrt(String(approxN))}</strong>.</p>`,
                items: [
                  { badge: 'A', html: calcLine(`${a}²`, `${a} × ${a}`, String(a * a)) },
                  { badge: 'B', html: calcLine(`${b}²`, `${b} × ${b}`, String(b * b)) },
                  { badge: 'C', html: calcLine(`${fmtFr(dec)}²`, `${fmtFr(dec)} × ${fmtFr(dec)}`, fmtFr(dec * dec)) },
                  { badge: 'D', html: calcLine(sqrt(String(r1 * r1)), `car ${r1}² = ${r1 * r1}`, String(r1)) },
                  { badge: 'E', html: calcLine(sqrt(String(r2 * r2)), `car ${r2}² = ${r2 * r2}`, String(r2)) },
                  { badge: 'F', html: calcLine(sqrt(String(approxN)), 'à la calculatrice', approxRes, '≈') }
                ]
              };
            }
          },
          {
            num: 2, title: 'Encadrer une racine carrée', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Carrés parfaits', 'Estimation de racine carrée'],
            hint: `Cherche les deux carrés parfaits qui encadrent le nombre (ex : 36 &lt; 40 &lt; 49, donc ${sqrt('40')} est entre 6 et 7).`,
            statement: `<p>Encadre chaque racine carrée entre deux entiers consécutifs, puis donne sa valeur arrondie au dixième : <strong>${sqrt('20')}</strong> • <strong>${sqrt('52')}</strong> • <strong>${sqrt('85')}</strong> • <strong>${sqrt('130')}</strong>.</p>`,
            items: [
              { badge: sqrt('20'), sqrtAnim: 20, html: `<div>4 &lt; ${sqrt('20')} &lt; 5 &nbsp;•&nbsp; ${calcLine(sqrt('20'), '', '4,5', '≈')}</div>` },
              { badge: sqrt('52'), sqrtAnim: 52, html: `<div>7 &lt; ${sqrt('52')} &lt; 8 &nbsp;•&nbsp; ${calcLine(sqrt('52'), '', '7,2', '≈')}</div>` },
              { badge: sqrt('85'), sqrtAnim: 85, html: `<div>9 &lt; ${sqrt('85')} &lt; 10 &nbsp;•&nbsp; ${calcLine(sqrt('85'), '', '9,2', '≈')}</div>` },
              { badge: sqrt('130'), sqrtAnim: 130, html: `<div>11 &lt; ${sqrt('130')} &lt; 12 &nbsp;•&nbsp; ${calcLine(sqrt('130'), '', '11,4', '≈')}</div>` }
            ],
            generate() {
              const bases = [randInt(3, 5), randInt(6, 7), randInt(8, 10), randInt(11, 13)];
              const nums = bases.map(b => randInt(b * b + 1, (b + 1) * (b + 1) - 1));
              return {
                statement: `<p>Encadre chaque racine carrée entre deux entiers consécutifs, puis donne sa valeur arrondie au dixième : ${nums.map(n => `<strong>${sqrt(String(n))}</strong>`).join(' • ')}.</p>`,
                items: nums.map((n, idx) => {
                  const low = bases[idx], high = low + 1;
                  const val = fmtFr(Number(Math.sqrt(n).toFixed(1)));
                  return {
                    badge: sqrt(String(n)),
                    sqrtAnim: n,
                    html: `<div>${low} &lt; ${sqrt(String(n))} &lt; ${high} &nbsp;•&nbsp; ${calcLine(sqrt(String(n)), '', val, '≈')}</div>`
                  };
                })
              };
            }
          },
          {
            num: 3, title: "Repérer l'hypoténuse & écrire l'égalité", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ["Repérer l'hypoténuse", 'Écrire l’égalité de Pythagore'],
            hint: `L'<strong>hypoténuse</strong> est toujours le côté <strong>en face de l'angle droit</strong>. Elle est toujours <strong>seule d'un côté du signe =</strong>.`,
            statement: `
              <p>Pour chacun des 4 triangles rectangles ci-dessous, nomme l'hypoténuse puis écris l'égalité de Pythagore.</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[35,120], pB:[35,30], pC:[175,120], lblA:'A', lblB:'B', lblC:'C', raCorner:'A', caption:'1) ABC rectangle en A' })}
                ${svgRightTri({ pA:[175,120], pB:[175,30], pC:[35,120], lblA:'E', lblB:'D', lblC:'F', raCorner:'A', caption:'2) DEF rectangle en E' })}
                ${svgRightTri({ pA:[40,35], pB:[175,35], pC:[40,125], lblA:'K', lblB:'I', lblC:'J', raCorner:'A', caption:'3) IJK rectangle en K' })}
                ${svgRightTri({ pA:[170,35], pB:[40,35], pC:[170,125], lblA:'M', lblB:'N', lblC:'P', raCorner:'A', caption:'4) MNP rectangle en M' })}
              </div>`,
            items: [
              { badge: '1. ABC', html: `<div class="calc-formula-block">Hypoténuse <strong>[BC]</strong> : <span class="ans-value">BC² = AB² + AC²</span></div>` },
              { badge: '2. DEF', html: `<div class="calc-formula-block">Hypoténuse <strong>[DF]</strong> : <span class="ans-value">DF² = DE² + EF²</span></div>` },
              { badge: '3. IJK', html: `<div class="calc-formula-block">Hypoténuse <strong>[IJ]</strong> : <span class="ans-value">IJ² = IK² + JK²</span></div>` },
              { badge: '4. MNP', html: `<div class="calc-formula-block">Hypoténuse <strong>[NP]</strong> : <span class="ans-value">NP² = MN² + MP²</span></div>` }
            ]
          },
          {
            num: 4, title: 'Lire un diagramme en barres Pythagore', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Modèle en barres', 'Addition ou soustraction'],
            hint: `Si la case manquante est <strong>en haut</strong>, on <strong>additionne</strong> les deux cases du bas. Si elle est <strong>en bas</strong>, on <strong>soustrait</strong> la case connue au total du haut.`,
            statement: `
              <p>Dans un triangle rectangle, les aires des carrés construits sur les côtés vérifient le <strong>modèle en barres</strong> ci-dessous :</p>
              ${renderBarModel({
                top: { label: 'Hypoténuse²' },
                left: { label: '1er côté de l’angle droit²' },
                right: { label: '2e côté de l’angle droit²' },
                ratio: 0.5,
                note: 'Exemple complété : en haut le carré de l’hypoténuse, en bas la somme des carrés des deux autres côtés.'
              })}
              <p style="margin-top:12px;">En t'aidant de ce modèle, trouve la valeur manquante dans chaque cas :</p>
              <ol>
                <li>En bas : <strong>9</strong> et <strong>16</strong>. Quelle est la valeur en haut (hypoténuse²) ?</li>
                <li>En haut : <strong>100</strong> ; en bas à gauche : <strong>36</strong>. Quelle est la valeur manquante en bas à droite ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Trouver le total du haut',
                calc: `<div class="pyth-redac"><div class="pyth-eq">Total = 9 + 16 = <span class="ans-value">25</span></div></div>`,
                response: `La valeur du haut est <strong>25</strong> (soit une hypoténuse de ${sqrt('25')} = 5).`,
                barModel: { top: { label: '25', solved: true }, left: { label: '9' }, right: { label: '16' }, ratio: 9/25, note: 'On additionne les deux parties du bas : 9 + 16 = 25.' }
              },
              {
                title: 'Question 2 — Trouver la partie manquante en bas',
                calc: `<div class="pyth-redac"><div class="pyth-eq">Partie manquante = 100 − 36 = <span class="ans-value">64</span></div></div>`,
                response: `La valeur manquante en bas est <strong>64</strong> (soit un côté de ${sqrt('64')} = 8).`,
                barModel: { top: { label: '100' }, left: { label: '36' }, right: { label: '64', solved: true }, ratio: 36/100, note: 'On soustrait la partie connue au total du haut : 100 − 36 = 64.' }
              }
            ],
            generate() {
              const pair = shuffle(PYTH_TRIPLES).slice(0, 2);
              const [a1, b1, c1] = pair[0];
              const [a2, b2, c2] = pair[1];
              const sa1 = a1 * a1, sb1 = b1 * b1, sc1 = c1 * c1;
              const sa2 = a2 * a2, sb2 = b2 * b2, sc2 = c2 * c2;
              return {
                statement: `
                  <p>Dans un triangle rectangle, les aires des carrés construits sur les côtés vérifient le <strong>modèle en barres</strong> ci-dessous :</p>
                  ${renderBarModel({
                    top: { label: 'Hypoténuse²' },
                    left: { label: '1er côté de l’angle droit²' },
                    right: { label: '2e côté de l’angle droit²' },
                    ratio: 0.5,
                    note: 'Exemple complété : en haut le carré de l’hypoténuse, en bas la somme des carrés des deux autres côtés.'
                  })}
                  <p style="margin-top:12px;">En t'aidant de ce modèle, trouve la valeur manquante dans chaque cas :</p>
                  <ol>
                    <li>En bas : <strong>${sa1}</strong> et <strong>${sb1}</strong>. Quelle est la valeur en haut (hypoténuse²) ?</li>
                    <li>En haut : <strong>${sc2}</strong> ; en bas à gauche : <strong>${sa2}</strong>. Quelle est la valeur manquante en bas à droite ?</li>
                  </ol>`,
                steps: [
                  {
                    title: 'Question 1 — Trouver le total du haut',
                    calc: `<div class="pyth-redac"><div class="pyth-eq">Total = ${sa1} + ${sb1} = <span class="ans-value">${sc1}</span></div></div>`,
                    response: `La valeur du haut est <strong>${sc1}</strong> (soit une hypoténuse de ${sqrt(String(sc1))} = ${c1}).`,
                    barModel: { top: { label: String(sc1), solved: true }, left: { label: String(sa1) }, right: { label: String(sb1) }, ratio: sa1 / sc1, note: `On additionne les deux parties du bas : ${sa1} + ${sb1} = ${sc1}.` }
                  },
                  {
                    title: 'Question 2 — Trouver la partie manquante en bas',
                    calc: `<div class="pyth-redac"><div class="pyth-eq">Partie manquante = ${sc2} − ${sa2} = <span class="ans-value">${sb2}</span></div></div>`,
                    response: `La valeur manquante en bas est <strong>${sb2}</strong> (soit un côté de ${sqrt(String(sb2))} = ${b2}).`,
                    barModel: { top: { label: String(sc2) }, left: { label: String(sa2) }, right: { label: String(sb2), solved: true }, ratio: sa2 / sc2, note: `On soustrait la partie connue au total du haut : ${sc2} − ${sa2} = ${sb2}.` }
                  }
                ]
              };
            }
          },
          {
            num: 5, title: "Cherche l'erreur !", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Pièges classiques de Pythagore'],
            hint: `✏️ <strong>Commence par faire un dessin à main levée</strong> du triangle ABC rectangle en A (en plaçant AB = 6 cm et AC = 8 cm) pour bien repérer l'hypoténuse [BC] !<br>Ensuite, vérifie les 3 réflexes : 1) Mettre au <strong>carré</strong> ; 2) Ne pas oublier la <strong>racine carrée</strong> ; 3) Bien choisir addition ou soustraction.`,
            statement: `
              <p>Dans un triangle ABC rectangle en A, on donne <strong>AB = 6 cm</strong> et <strong>AC = 8 cm</strong>. Trois élèves calculent l'hypoténuse BC :</p>
              <ul>
                <li><strong>Élève 1 :</strong> BC = 6 + 8 = <strong>14 cm</strong></li>
                <li><strong>Élève 2 :</strong> BC² = 6² + 8² = 36 + 64 = 100, donc BC = <strong>100 cm</strong></li>
                <li><strong>Élève 3 :</strong> BC² = 8² − 6² = 64 − 36 = 28, donc BC ≈ <strong>5,3 cm</strong></li>
              </ul>
              <ol>
                <li>Explique l'erreur de chacun des trois élèves.</li>
                <li>Donne la bonne rédaction complète pour trouver BC.</li>
              </ol>`,
            steps: pythSteps({
              tri: 'ABC', ra: 'A', hyp: 'BC', s1: 'AB', s2: 'AC',
              vHyp: null, v1: 6, v2: 8, unit: 'cm',
              conclusion: `L'hypoténuse BC mesure exactement <strong>10 cm</strong>.`,
              extraBefore: [{
                title: 'Question 1 — Analyse des 3 erreurs',
                response: `<strong>Élève 1</strong> a oublié les carrés.<br><strong>Élève 2</strong> a oublié de prendre la racine carrée (100 est BC², pas BC).<br><strong>Élève 3</strong> a soustrait au lieu d'additionner alors qu'il cherchait l'hypoténuse.`
              }]
            })
          },
          {
            num: 6, title: 'Vrai ou Faux sur le théorème', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Vocabulaire', 'Propriétés du triangle rectangle'],
            hint: `Relis bien le nom du sommet de l'angle droit pour chaque affirmation.`,
            statement: `<p>Indique si chaque affirmation est <strong>Vraie</strong> ou <strong>Fausse</strong> et justifie oralement :</p>
              <ol>
                <li>Si RST est rectangle en S, alors RT² = RS² + ST².</li>
                <li>L'hypoténuse peut être plus petite qu'un côté de l'angle droit.</li>
                <li>Si EF² = 49, alors EF = 7.</li>
                <li>Dans un triangle rectangle en M, le côté [NP] est l'hypoténuse.</li>
              </ol>`,
            items: [
              { badge: '1', html: `<span class="ans-value">VRAI</span> — L'angle droit est en S, donc [RT] est l'hypoténuse.` },
              { badge: '2', html: `<span class="ans-value">FAUX</span> — L'hypoténuse est toujours le plus long côté.` },
              { badge: '3', html: `<span class="ans-value">VRAI</span> — Une longueur est positive, donc EF = ${sqrt('49')} = 7.` },
              { badge: '4', html: `<span class="ans-value">VRAI</span> — [NP] est le côté opposé au sommet M.` }
            ]
          }
        ]
      },
      {
        id: 2, shortName: 'F2', fullName: "Feuille 2 : Calculer la longueur de l'hypoténuse",
        exercises: [
          {
            num: 7, title: 'Premier calcul guidé (3 ; 4)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ["Calculer l'hypoténuse (théorème direct)"],
            hint: `On cherche l'hypoténuse [BC] : suis les 5 étapes de rédaction et vérifie avec le diagramme en barres.`,
            statement: `
              <p>Calcule la longueur de l'hypoténuse <strong>BC</strong> dans le triangle ABC rectangle en A ci-dessous.</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:'A', lblB:'B', lblC:'C', sideAB:'3 cm', sideAC:'4 cm', sideBC:'?', raCorner:'A', caption:'ABC rectangle en A' })}
              </div>`,
            steps: pythSteps({ tri: 'ABC', ra: 'A', hyp: 'BC', s1: 'AB', s2: 'AC', vHyp: null, v1: 3, v2: 4, unit: 'cm', conclusion: `L'hypoténuse BC mesure <strong>5 cm</strong>.` }),
            generate() {
              const t = pick(TRI_NAMES);
              const [v1, v2, vHyp] = pick(PYTH_TRIPLES);
              const hyp = t.b + t.c, s1 = t.ra + t.b, s2 = t.ra + t.c;
              return {
                hint: `On cherche l'hypoténuse [${hyp}] : suis les 5 étapes de rédaction et vérifie avec le diagramme en barres.`,
                statement: `
                  <p>Calcule la longueur de l'hypoténuse <strong>${hyp}</strong> dans le triangle ${t.tri} rectangle en ${t.ra} ci-dessous.</p>
                  <div class="svg-row">
                    ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:t.ra, lblB:t.b, lblC:t.c, sideAB:`${v1} cm`, sideAC:`${v2} cm`, sideBC:'?', raCorner:'A', caption:`${t.tri} rectangle en ${t.ra}` })}
                  </div>`,
                steps: pythSteps({ tri: t.tri, ra: t.ra, hyp, s1, s2, vHyp: null, v1, v2, unit: 'cm', conclusion: `L'hypoténuse ${hyp} mesure <strong>${vHyp} cm</strong>.` })
              };
            }
          },
          {
            num: 8, title: 'Calculer une hypoténuse entière (5 ; 12)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ["Calculer l'hypoténuse (théorème direct)"],
            hint: `L'angle droit est en E, donc l'hypoténuse est <strong>[DF]</strong>.`,
            statement: `
              <p>Calcule la longueur <strong>DF</strong> dans le triangle DEF rectangle en E.</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:'E', lblB:'D', lblC:'F', sideAB:'5 cm', sideAC:'12 cm', sideBC:'?', raCorner:'A', caption:'DEF rectangle en E' })}
              </div>`,
            steps: pythSteps({ tri: 'DEF', ra: 'E', hyp: 'DF', s1: 'DE', s2: 'EF', vHyp: null, v1: 5, v2: 12, unit: 'cm', conclusion: `L'hypoténuse DF mesure <strong>13 cm</strong>.` }),
            generate() {
              const [a, b, c] = pick([[5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25]]);
              return {
                statement: `<p>Calcule la longueur <strong>DF</strong> dans le triangle DEF rectangle en E.</p>
                  <div class="svg-row">${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:'E', lblB:'D', lblC:'F', sideAB:`${a} cm`, sideAC:`${b} cm`, sideBC:'?', raCorner:'A', caption:'DEF rectangle en E' })}</div>`,
                steps: pythSteps({ tri: 'DEF', ra: 'E', hyp: 'DF', s1: 'DE', s2: 'EF', vHyp: null, v1: a, v2: b, unit: 'cm', conclusion: `L'hypoténuse DF mesure <strong>${c} cm</strong>.` })
              };
            }
          },
          {
            num: 9, title: 'Hypoténuse et valeur approchée', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ["Calculer l'hypoténuse", 'Arrondir au dixième'],
            hint: `Le résultat de la racine carrée n'est pas entier : arrondis au dixième (1 chiffre après la virgule).`,
            statement: `
              <p>Calcule la longueur <strong>MN</strong> dans le triangle MNP rectangle en P <em>(arrondir au dixième de cm près)</em>.</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:'P', lblB:'M', lblC:'N', sideAB:'4 cm', sideAC:'7 cm', sideBC:'?', raCorner:'A', caption:'MNP rectangle en P' })}
              </div>`,
            steps: pythSteps({ tri: 'MNP', ra: 'P', hyp: 'MN', s1: 'PM', s2: 'PN', vHyp: null, v1: 4, v2: 7, unit: 'cm', approx: true, decimals: 1, conclusion: `L'hypoténuse MN mesure environ <strong>8,1 cm</strong>.` }),
            generate() {
              const t = pick(TRI_NAMES);
              let v1 = randInt(3, 9), v2 = randInt(4, 12);
              while (Number.isInteger(Math.sqrt(v1 * v1 + v2 * v2))) { v2 = randInt(4, 12); }
              const hyp = t.b + t.c, s1 = t.ra + t.b, s2 = t.ra + t.c;
              const approxVal = fmtFr(Number(Math.sqrt(v1 * v1 + v2 * v2).toFixed(1)));
              return {
                statement: `
                  <p>Calcule la longueur <strong>${hyp}</strong> dans le triangle ${t.tri} rectangle en ${t.ra} <em>(arrondir au dixième de cm près)</em>.</p>
                  <div class="svg-row">
                    ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:t.ra, lblB:t.b, lblC:t.c, sideAB:`${v1} cm`, sideAC:`${v2} cm`, sideBC:'?', raCorner:'A', caption:`${t.tri} rectangle en ${t.ra}` })}
                  </div>`,
                steps: pythSteps({ tri: t.tri, ra: t.ra, hyp, s1, s2, vHyp: null, v1, v2, unit: 'cm', approx: true, decimals: 1, conclusion: `L'hypoténuse ${hyp} mesure environ <strong>${approxVal} cm</strong>.` })
              };
            }
          },
          {
            num: 10, title: 'Terrain de foot & Passe en diagonale', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ["Diagonale d'un rectangle", "Calculer l'hypoténuse"],
            hint: `Modélise le demi-terrain par un triangle ABC rectangle en A avec AB = 30 m et AC = 40 m.`,
            statement: `<p>Sur un demi-terrain de football rectangulaire ABCD de <strong>40 m de long</strong> (AC) sur <strong>30 m de large</strong> (AB), un joueur fait une passe en diagonale de B vers C. Quelle est la longueur de cette passe ?</p>`,
            steps: pythSteps({ tri: 'ABC', ra: 'A', hyp: 'BC', s1: 'AB', s2: 'AC', vHyp: null, v1: 30, v2: 40, unit: 'm', conclusion: `La passe en diagonale mesure exactement <strong>50 m</strong>.` }),
            generate() {
              const [w, l, d] = pick([[30, 40, 50], [24, 32, 40], [18, 24, 30], [20, 48, 52]]);
              return {
                hint: `Modélise le demi-terrain par un triangle ABC rectangle en A avec AB = ${w} m et AC = ${l} m.`,
                statement: `<p>Sur un demi-terrain de football rectangulaire ABCD de <strong>${l} m de long</strong> (AC) sur <strong>${w} m de large</strong> (AB), un joueur fait une passe en diagonale de B vers C. Quelle est la longueur de cette passe ?</p>`,
                steps: pythSteps({ tri: 'ABC', ra: 'A', hyp: 'BC', s1: 'AB', s2: 'AC', vHyp: null, v1: w, v2: l, unit: 'm', conclusion: `La passe en diagonale mesure exactement <strong>${d} m</strong>.` })
              };
            }
          },
          {
            num: 11, title: "Taille d'un écran Gaming", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ["Diagonale d'un rectangle", 'Conversion pouces/cm'],
            hint: `Calcule la diagonale BC du triangle ABC rectangle en A (AB = 34 cm, AC = 60 cm), puis divise par 2,54.`,
            statement: `<p>Un écran PC rectangulaire mesure <strong>60 cm de large</strong> et <strong>34 cm de haut</strong>. Sachant que <strong>1 pouce = 2,54 cm</strong>, cet écran est-il bien un écran <strong>27 pouces</strong> ?</p>`,
            steps: pythSteps({
              tri: 'ABC', ra: 'A', hyp: 'BC', s1: 'AB', s2: 'AC', vHyp: null, v1: 34, v2: 60, unit: 'cm', approx: true, decimals: 1,
              conclusion: `La diagonale mesure environ <strong>69 cm</strong>.`,
              extraAfter: [{
                title: 'Étape 6 — Conversion en pouces',
                calc: calcLine('Taille', frac('69', '2,54'), '27,2 pouces', '≈'),
                response: `Oui, il s'agit bien d'un écran <strong>27 pouces</strong>.`
              }]
            }),
            generate() {
              const cfg = pick([
                { w: 60, h: 34, target: 27 },
                { w: 53, h: 30, target: 24 },
                { w: 71, h: 40, target: 32 },
                { w: 48, h: 27, target: 22 }
              ]);
              const diag = Math.round(Math.hypot(cfg.w, cfg.h) * 10) / 10;
              const inches = Math.round((diag / 2.54) * 10) / 10;
              return {
                hint: `Calcule la diagonale BC du triangle ABC rectangle en A (AB = ${cfg.h} cm, AC = ${cfg.w} cm), puis divise par 2,54.`,
                statement: `<p>Un écran PC rectangulaire mesure <strong>${cfg.w} cm de large</strong> et <strong>${cfg.h} cm de haut</strong>. Sachant que <strong>1 pouce = 2,54 cm</strong>, cet écran est-il bien un écran <strong>${cfg.target} pouces</strong> ?</p>`,
                steps: pythSteps({
                  tri: 'ABC', ra: 'A', hyp: 'BC', s1: 'AB', s2: 'AC', vHyp: null, v1: cfg.h, v2: cfg.w, unit: 'cm', approx: true, decimals: 1,
                  conclusion: `La diagonale mesure environ <strong>${fmtFr(diag)} cm</strong>.`,
                  extraAfter: [{
                    title: 'Étape 6 — Conversion en pouces',
                    calc: calcLine('Taille', frac(fmtFr(diag), '2,54'), `${fmtFr(inches)} pouces`, '≈'),
                    response: `Oui, il s'agit bien d'un écran <strong>${cfg.target} pouces</strong>.`
                  }]
                })
              };
            }
          },
          {
            num: 12, title: 'Tyrolienne au parc aventure', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Dénivelé', "Calculer l'hypoténuse"],
            hint: `Calcule d'abord le dénivelé HD = 14 − 2 = <strong>12 m</strong>, puis applique Pythagore dans le triangle HDA rectangle en H.`,
            statement: `
              <p>Une tyrolienne relie le sommet D d'une tour de <strong>14 m</strong> à une plateforme A située à <strong>2 m</strong> de hauteur. La distance horizontale HA est de <strong>35 m</strong>. Quelle est la longueur du câble DA ?</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[195,120], lblA:'H', lblB:'D', lblC:'A', sideAB:'14 − 2 = 12 m', sideAC:'35 m', sideBC:'DA = ?', raCorner:'A', caption:'Profil de la tyrolienne' })}
              </div>`,
            steps: pythSteps({
              tri: 'HDA', ra: 'H', hyp: 'DA', s1: 'HD', s2: 'HA', vHyp: null, v1: 12, v2: 35, unit: 'm',
              conclusion: `Le câble de la tyrolienne mesure exactement <strong>37 m</strong>.`,
              extraBefore: [{
                title: 'Préparation — Calcul du dénivelé HD',
                calc: calcLine('HD', '14 − 2', '12 m'),
                response: `Le côté vertical HD mesure <strong>12 m</strong>.`
              }]
            })
          }
        ]
      },
      {
        id: 3, shortName: 'F3', fullName: "Feuille 3 : Calculer un côté de l'angle droit",
        exercises: [
          {
            num: 13, title: 'Premier calcul guidé (6 ; 10)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ["Calculer un côté de l'angle droit"],
            hint: `Garde bien la même disposition à l'étape 2 : <strong>10² = 6² + AC²</strong>, puis observe le diagramme en barres pour voir la soustraction.`,
            statement: `
              <p>Calcule la longueur <strong>AC</strong> dans le triangle ABC rectangle en A ci-dessous.</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:'A', lblB:'B', lblC:'C', sideAB:'6 cm', sideAC:'?', sideBC:'10 cm', raCorner:'A', caption:'ABC rectangle en A' })}
              </div>`,
            steps: pythSteps({ tri: 'ABC', ra: 'A', hyp: 'BC', s1: 'AB', s2: 'AC', vHyp: 10, v1: 6, v2: null, unit: 'cm', conclusion: `Le côté AC mesure <strong>8 cm</strong>.` }),
            generate() {
              const t = pick(TRI_NAMES);
              const [v1, v2, vHyp] = pick(PYTH_TRIPLES);
              const hyp = t.b + t.c, s1 = t.ra + t.b, s2 = t.ra + t.c;
              return {
                hint: `Garde bien la même disposition à l'étape 2 : <strong>${vHyp}² = ${v1}² + ${s2}²</strong>, puis observe le diagramme en barres pour voir la soustraction.`,
                statement: `
                  <p>Calcule la longueur <strong>${s2}</strong> dans le triangle ${t.tri} rectangle en ${t.ra} ci-dessous.</p>
                  <div class="svg-row">
                    ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:t.ra, lblB:t.b, lblC:t.c, sideAB:`${v1} cm`, sideAC:'?', sideBC:`${vHyp} cm`, raCorner:'A', caption:`${t.tri} rectangle en ${t.ra}` })}
                  </div>`,
                steps: pythSteps({ tri: t.tri, ra: t.ra, hyp, s1, s2, vHyp, v1, v2: null, unit: 'cm', conclusion: `Le côté ${s2} mesure <strong>${v2} cm</strong>.` })
              };
            }
          },
          {
            num: 14, title: 'Côté entier (5 ; 13)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ["Calculer un côté de l'angle droit"],
            hint: `L'hypoténuse est [IJ] = 13 cm. Écris d'abord IJ² = IK² + KJ², puis remplace sans changer l'ordre.`,
            statement: `
              <p>Calcule la longueur <strong>KJ</strong> dans le triangle IJK rectangle en K.</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:'K', lblB:'I', lblC:'J', sideAB:'5 cm', sideAC:'?', sideBC:'13 cm', raCorner:'A', caption:'IJK rectangle en K' })}
              </div>`,
            steps: pythSteps({ tri: 'IJK', ra: 'K', hyp: 'IJ', s1: 'IK', s2: 'KJ', vHyp: 13, v1: 5, v2: null, unit: 'cm', conclusion: `Le côté KJ mesure <strong>12 cm</strong>.` }),
            generate() {
              const [a, b, c] = pick([[5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]]);
              return {
                hint: `L'hypoténuse est [IJ] = ${c} cm. Écris d'abord IJ² = IK² + KJ², puis remplace sans changer l'ordre.`,
                statement: `<p>Calcule la longueur <strong>KJ</strong> dans le triangle IJK rectangle en K.</p>
                  <div class="svg-row">${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:'K', lblB:'I', lblC:'J', sideAB:`${a} cm`, sideAC:'?', sideBC:`${c} cm`, raCorner:'A', caption:'IJK rectangle en K' })}</div>`,
                steps: pythSteps({ tri: 'IJK', ra: 'K', hyp: 'IJ', s1: 'IK', s2: 'KJ', vHyp: c, v1: a, v2: null, unit: 'cm', conclusion: `Le côté KJ mesure <strong>${b} cm</strong>.` })
              };
            }
          },
          {
            num: 15, title: 'Côté de l’angle droit et arrondi', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ["Calculer un côté de l'angle droit", 'Arrondir au dixième'],
            hint: `On connaît l'hypoténuse DF = 9 cm et DE = 5 cm. Arrondis EF au dixième.`,
            statement: `
              <p>Calcule la longueur <strong>EF</strong> dans le triangle DEF rectangle en E <em>(arrondir au dixième de cm près)</em>.</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:'E', lblB:'D', lblC:'F', sideAB:'5 cm', sideAC:'?', sideBC:'9 cm', raCorner:'A', caption:'DEF rectangle en E' })}
              </div>`,
            steps: pythSteps({ tri: 'DEF', ra: 'E', hyp: 'DF', s1: 'DE', s2: 'EF', vHyp: 9, v1: 5, v2: null, unit: 'cm', approx: true, decimals: 1, conclusion: `Le côté EF mesure environ <strong>7,5 cm</strong>.` }),
            generate() {
              const t = pick(TRI_NAMES);
              let v1 = randInt(3, 8), vHyp = randInt(v1 + 2, 15);
              while (Number.isInteger(Math.sqrt(vHyp * vHyp - v1 * v1))) { vHyp = randInt(v1 + 2, 15); }
              const hyp = t.b + t.c, s1 = t.ra + t.b, s2 = t.ra + t.c;
              const approxVal = fmtFr(Number(Math.sqrt(vHyp * vHyp - v1 * v1).toFixed(1)));
              return {
                hint: `On connaît l'hypoténuse ${hyp} = ${vHyp} cm et ${s1} = ${v1} cm. Arrondis ${s2} au dixième.`,
                statement: `
                  <p>Calcule la longueur <strong>${s2}</strong> dans le triangle ${t.tri} rectangle en ${t.ra} <em>(arrondir au dixième de cm près)</em>.</p>
                  <div class="svg-row">
                    ${svgRightTri({ pA:[35,120], pB:[35,35], pC:[175,120], lblA:t.ra, lblB:t.b, lblC:t.c, sideAB:`${v1} cm`, sideAC:'?', sideBC:`${vHyp} cm`, raCorner:'A', caption:`${t.tri} rectangle en ${t.ra}` })}
                  </div>`,
                steps: pythSteps({ tri: t.tri, ra: t.ra, hyp, s1, s2, vHyp, v1, v2: null, unit: 'cm', approx: true, decimals: 1, conclusion: `Le côté ${s2} mesure environ <strong>${approxVal} cm</strong>.` })
              };
            }
          },
          {
            num: 16, title: "L'échelle contre le mur", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ["Calculer un côté de l'angle droit", 'Modélisation'],
            hint: `L'échelle [SP] = 5 m est l'hypoténuse du triangle MSP rectangle en M.`,
            statement: `
              <p>Une échelle de <strong>5 m</strong> est posée contre un mur vertical. Son pied P est à <strong>1,4 m</strong> du mur M. À quelle hauteur MS le sommet de l'échelle touche-t-il le mur ?</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[45,130], pB:[45,25], pC:[145,130], lblA:'M', lblB:'S', lblC:'P', sideAB:'MS = ?', sideAC:'1,4 m', sideBC:'5 m', raCorner:'A', caption:'Mur vertical & échelle' })}
              </div>`,
            steps: pythSteps({ tri: 'MSP', ra: 'M', hyp: 'SP', s1: 'MS', s2: 'MP', vHyp: 5, v1: null, v2: 1.4, unit: 'm', conclusion: `Le sommet de l'échelle touche le mur à <strong>4,8 m</strong> de hauteur.` }),
            generate() {
              const [hyp, base, haut] = pick([[5, 1.4, 4.8], [5, 3, 4], [4, 2.4, 3.2], [6.5, 2.5, 6]]);
              return {
                hint: `L'échelle [SP] = ${fmtFr(hyp)} m est l'hypoténuse du triangle MSP rectangle en M.`,
                statement: `<p>Une échelle de <strong>${fmtFr(hyp)} m</strong> est posée contre un mur vertical. Son pied P est à <strong>${fmtFr(base)} m</strong> du mur M. À quelle hauteur MS le sommet de l'échelle touche-t-il le mur ?</p>
                  <div class="svg-row">${svgRightTri({ pA:[45,130], pB:[45,25], pC:[145,130], lblA:'M', lblB:'S', lblC:'P', sideAB:'MS = ?', sideAC:`${fmtFr(base)} m`, sideBC:`${fmtFr(hyp)} m`, raCorner:'A', caption:'Mur vertical & échelle' })}</div>`,
                steps: pythSteps({ tri: 'MSP', ra: 'M', hyp: 'SP', s1: 'MS', s2: 'MP', vHyp: hyp, v1: null, v2: base, unit: 'm', conclusion: `Le sommet de l'échelle touche le mur à <strong>${fmtFr(haut)} m</strong> de hauteur.` })
              };
            }
          },
          {
            num: 17, title: "Altitude d'un drone", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ["Calculer un côté de l'angle droit", 'Modélisation'],
            hint: `La distance directe pilote-drone PD = 50 m est l'hypoténuse du triangle HDP rectangle en H.`,
            statement: `
              <p>Un drone D se trouve à une distance directe de <strong>50 m</strong> de son pilote P et à une distance horizontale au sol HP de <strong>40 m</strong>. À quelle altitude HD vole le drone ?</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[175,120], pB:[175,30], pC:[35,120], lblA:'H', lblB:'D', lblC:'P', sideAB:'HD = ?', sideAC:'40 m', sideBC:'50 m', raCorner:'A', caption:'Pilote (P) et Drone (D)' })}
              </div>`,
            steps: pythSteps({ tri: 'HDP', ra: 'H', hyp: 'PD', s1: 'HD', s2: 'HP', vHyp: 50, v1: null, v2: 40, unit: 'm', conclusion: `Le drone vole à <strong>30 m</strong> d'altitude.` }),
            generate() {
              const [hyp, sol, alt] = pick([[50, 40, 30], [65, 60, 25], [85, 75, 40], [100, 80, 60]]);
              return {
                hint: `La distance directe pilote-drone PD = ${hyp} m est l'hypoténuse du triangle HDP rectangle en H.`,
                statement: `<p>Un drone D se trouve à une distance directe de <strong>${hyp} m</strong> de son pilote P et à une distance horizontale au sol HP de <strong>${sol} m</strong>. À quelle altitude HD vole le drone ?</p>
                  <div class="svg-row">${svgRightTri({ pA:[175,120], pB:[175,30], pC:[35,120], lblA:'H', lblB:'D', lblC:'P', sideAB:'HD = ?', sideAC:`${sol} m`, sideBC:`${hyp} m`, raCorner:'A', caption:'Pilote (P) et Drone (D)' })}</div>`,
                steps: pythSteps({ tri: 'HDP', ra: 'H', hyp: 'PD', s1: 'HD', s2: 'HP', vHyp: hyp, v1: null, v2: sol, unit: 'm', conclusion: `Le drone vole à <strong>${alt} m</strong> d'altitude.` })
              };
            }
          },
          {
            num: 18, title: "L'arbre cassé par le cyclone", level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ["Calculer un côté de l'angle droit", 'Modélisation'],
            hint: `La partie inclinée CS mesure <strong>9 − 3 = 6 m</strong>. Applique Pythagore dans le triangle PCS rectangle en P.`,
            statement: `
              <p>Un arbre de <strong>9 m de haut</strong> a été cassé par un cyclone à <strong>3 m du sol</strong> (PC). Sa cime S touche le sol. À quelle distance PS du tronc la cime touche-t-elle le sol ? <em>(Arrondir au dixième.)</em></p>
              <div class="svg-row">
                ${svgRightTri({ pA:[40,125], pB:[40,55], pC:[180,125], lblA:'P', lblB:'C', lblC:'S', sideAB:'3 m', sideAC:'PS = ?', sideBC:'9 − 3 = 6 m', raCorner:'A', caption:'Arbre cassé' })}
              </div>`,
            steps: pythSteps({
              tri: 'PCS', ra: 'P', hyp: 'CS', s1: 'PC', s2: 'PS', vHyp: 6, v1: 3, v2: null, unit: 'm', approx: true, decimals: 1,
              conclusion: `La cime touche le sol à environ <strong>5,2 m</strong> du tronc.`,
              extraBefore: [{
                title: 'Préparation — Longueur de la partie inclinée CS',
                calc: calcLine('CS', '9 − 3', '6 m'),
                response: `La partie inclinée CS mesure <strong>6 m</strong>.`
              }]
            })
          }
        ]
      },
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Réciproque, Contraposée & Défis',
        exercises: [
          {
            num: 19, title: 'Vrai ou faux triangle rectangle ?', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Réciproque de Pythagore', 'Contraposée de Pythagore'],
            hint: `Calcule <strong>séparément</strong> le carré du plus grand côté (<em>d'une part</em>) et la somme des carrés des deux autres côtés (<em>d'autre part</em>).`,
            statement: `
              <p>On donne les longueurs des trois côtés (en cm) de 4 triangles différents. Pour chacun, indique s'il est <strong>rectangle</strong> ou <strong>non</strong> en justifiant par un calcul :</p>
              <table class="math-table">
                <thead>
                  <tr><th>Triangle</th><th>Côté 1</th><th>Côté 2</th><th>Plus grand côté</th></tr>
                </thead>
                <tbody>
                  <tr><td><strong>1) Triangle ABC</strong></td><td>6 cm</td><td>8 cm</td><td><strong>10 cm</strong></td></tr>
                  <tr><td><strong>2) Triangle DEF</strong></td><td>5 cm</td><td>7 cm</td><td><strong>9 cm</strong></td></tr>
                  <tr><td><strong>3) Triangle IJK</strong></td><td>9 cm</td><td>12 cm</td><td><strong>15 cm</strong></td></tr>
                  <tr><td><strong>4) Triangle MNP</strong></td><td>4 cm</td><td>6 cm</td><td><strong>7 cm</strong></td></tr>
                </tbody>
              </table>`,
            items: [
              { badge: '1) 6;8;10', html: `<div>D'une part : 10² = <strong>100</strong><br>D'autre part : 6² + 8² = 36 + 64 = <strong>100</strong><br><span class="ans-value">100 = 100 → OUI (réciproque)</span></div>` },
              { badge: '2) 5;7;9', html: `<div>D'une part : 9² = <strong>81</strong><br>D'autre part : 5² + 7² = 25 + 49 = <strong>74</strong><br><span class="ans-value">81 ≠ 74 → NON (contraposée)</span></div>` },
              { badge: '3) 9;12;15', html: `<div>D'une part : 15² = <strong>225</strong><br>D'autre part : 9² + 12² = 81 + 144 = <strong>225</strong><br><span class="ans-value">225 = 225 → OUI (réciproque)</span></div>` },
              { badge: '4) 4;6;7', html: `<div>D'une part : 7² = <strong>49</strong><br>D'autre part : 4² + 6² = 16 + 36 = <strong>52</strong><br><span class="ans-value">49 ≠ 52 → NON (contraposée)</span></div>` }
            ],
            generate() {
              const rights = shuffle(PYTH_TRIPLES).slice(0, 2);
              const nonRights = shuffle([
                [4, 6, 7], [5, 7, 9], [6, 9, 11], [7, 10, 12], [8, 11, 14], [5, 8, 10], [6, 10, 12]
              ]).slice(0, 2);
              const all = shuffle([...rights, ...nonRights]);
              const names = ['ABC', 'DEF', 'IJK', 'MNP'];
              const rowsHtml = all.map((t, i) =>
                `<tr><td><strong>${i + 1}) Triangle ${names[i]}</strong></td><td>${t[0]} cm</td><td>${t[1]} cm</td><td><strong>${t[2]} cm</strong></td></tr>`
              ).join('');
              return {
                statement: `
                  <p>On donne les longueurs des trois côtés (en cm) de 4 triangles différents. Pour chacun, indique s'il est <strong>rectangle</strong> ou <strong>non</strong> en justifiant par un calcul :</p>
                  <table class="math-table">
                    <thead><tr><th>Triangle</th><th>Côté 1</th><th>Côté 2</th><th>Plus grand côté</th></tr></thead>
                    <tbody>${rowsHtml}</tbody>
                  </table>`,
                items: all.map((t, i) => {
                  const [a, b, c] = t;
                  const c2 = c * c, ab2 = a * a + b * b;
                  const ok = c2 === ab2;
                  return {
                    badge: `${i + 1}) ${a};${b};${c}`,
                    html: `<div>D'une part : ${c}² = <strong>${c2}</strong><br>D'autre part : ${a}² + ${b}² = ${a * a} + ${b * b} = <strong>${ab2}</strong><br><span class="ans-value">${c2} ${ok ? '=' : '≠'} ${ab2} → ${ok ? 'OUI (réciproque)' : 'NON (contraposée)'}</span></div>`
                  };
                })
              };
            }
          },
          {
            num: 20, title: "L'équerre du menuisier", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Réciproque de Pythagore', 'Vérifier un angle droit'],
            hint: `Le plus grand côté est la diagonale de 100 cm. Compare 100² et 60² + 80².`,
            statement: `<p>Un menuisier trace deux repères à <strong>60 cm</strong> et <strong>80 cm</strong> d'un coin de mur, puis mesure la diagonale entre les repères : <strong>100 cm</strong>. L'angle est-il droit ?</p>`,
            steps: [{
              title: 'Test par la réciproque de Pythagore',
              calc: `<div class="pyth-redac"><div>D'une part : 100² = <strong>10 000</strong></div><div>D'autre part : 60² + 80² = 3 600 + 6 400 = <strong>10 000</strong></div></div>`,
              response: `Comme 10 000 = 10 000, d'après la <strong>réciproque du théorème de Pythagore</strong>, l'angle est bien <strong>droit</strong>.`
            }],
            generate() {
              const [a, b, c] = pick([[30, 40, 50], [45, 60, 75], [60, 80, 100], [50, 120, 130]]);
              const c2 = c * c, a2 = a * a, b2 = b * b;
              return {
                hint: `Le plus grand côté est la diagonale de ${c} cm. Compare ${c}² et ${a}² + ${b}².`,
                statement: `<p>Un menuisier trace deux repères à <strong>${a} cm</strong> et <strong>${b} cm</strong> d'un coin de mur, puis mesure la diagonale entre les repères : <strong>${c} cm</strong>. L'angle est-il droit ?</p>`,
                steps: [{
                  title: 'Test par la réciproque de Pythagore',
                  calc: `<div class="pyth-redac"><div>D'une part : ${c}² = <strong>${c2}</strong></div><div>D'autre part : ${a}² + ${b}² = ${a2} + ${b2} = <strong>${a2 + b2}</strong></div></div>`,
                  response: `Comme ${c2} = ${a2 + b2}, d'après la <strong>réciproque du théorème de Pythagore</strong>, l'angle est bien <strong>droit</strong>.`
                }]
              };
            }
          },
          {
            num: 21, title: "L'étagère gaming est-elle horizontale ? (Raisonnement par l'absurde)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Contraposée de Pythagore', 'Raisonnement par l’absurde (BO 2026)'],
            hint: `Compare 39² (d'une part) avec 24² + 32² (d'autre part). <em>Si l'angle était droit, le théorème de Pythagore imposerait l'égalité…</em>`,
            statement: `<p>Une étagère est fixée sur un mur vertical. On mesure <strong>24 cm</strong> sur le mur, <strong>32 cm</strong> sous la planche et une diagonale de <strong>39 cm</strong>. L'étagère est-elle horizontale ?</p>`,
            steps: [{
              title: "Test par la contraposée (ou raisonnement par l'absurde)",
              calc: `<div class="pyth-redac"><div>D'une part : 39² = <strong>1 521</strong></div><div>D'autre part : 24² + 32² = 576 + 1 024 = <strong>1 600</strong></div></div>`,
              response: `<strong>Raisonnement par l'absurde / Contraposée :</strong> si l'étagère était horizontale (angle droit), d'après le théorème de Pythagore on aurait 39² = 24² + 32², soit 1 521 = 1 600, ce qui est <strong>absurde</strong> ! L'angle n'est donc pas droit et l'étagère <strong>n'est pas horizontale</strong>.`
            }],
            generate() {
              const [a, b, c] = pick([[24, 32, 39], [15, 20, 26], [18, 24, 31], [30, 40, 49]]);
              const c2 = c * c, a2 = a * a, b2 = b * b, sum = a2 + b2;
              return {
                hint: `Compare ${c}² (d'une part) avec ${a}² + ${b}² (d'autre part). Si l'angle était droit, on aurait égalité…`,
                statement: `<p>Une étagère est fixée sur un mur vertical. On mesure <strong>${a} cm</strong> sur le mur, <strong>${b} cm</strong> sous la planche et une diagonale de <strong>${c} cm</strong>. L'étagère est-elle horizontale ?</p>`,
                steps: [{
                  title: "Test par la contraposée (ou raisonnement par l'absurde)",
                  calc: `<div class="pyth-redac"><div>D'une part : ${c}² = <strong>${c2}</strong></div><div>D'autre part : ${a}² + ${b}² = ${a2} + ${b2} = <strong>${sum}</strong></div></div>`,
                  response: `Si l'angle était droit, d'après le théorème de Pythagore on aurait ${c2} = ${sum}, ce qui est <strong>absurde</strong> (contraposée). L'étagère <strong>n'est donc pas horizontale</strong>.`
                }]
              };
            }
          },
          {
            num: 22, title: 'Rampe de skatepark', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Réciproque de Pythagore', 'Nombres décimaux'],
            hint: `Compare 3,9² avec 1,5² + 3,6².`,
            statement: `
              <p>Une rampe de skatepark a une hauteur de <strong>1,5 m</strong>, une base de <strong>3,6 m</strong> et un plan incliné de <strong>3,9 m</strong>. Le montant est-il bien vertical ?</p>
              <div class="svg-row">
                ${svgRightTri({ pA:[35,120], pB:[35,45], pC:[185,120], lblA:'A', lblB:'B', lblC:'C', sideAB:'1,5 m', sideAC:'3,6 m', sideBC:'3,9 m', raCorner:'A', caption:'Rampe de skatepark' })}
              </div>`,
            steps: [{
              title: 'Vérification par la réciproque',
              calc: `<div class="pyth-redac"><div>D'une part : 3,9² = <strong>15,21</strong></div><div>D'autre part : 1,5² + 3,6² = 2,25 + 12,96 = <strong>15,21</strong></div></div>`,
              response: `15,21 = 15,21 : d'après la réciproque de Pythagore, le montant est bien <strong>vertical</strong>.`
            }],
            generate() {
              const [a, b, c] = pick([[1.5, 3.6, 3.9], [1.2, 1.6, 2.0], [0.9, 1.2, 1.5], [1.8, 2.4, 3.0]]);
              const a2 = Math.round(a * a * 100) / 100;
              const b2 = Math.round(b * b * 100) / 100;
              const c2 = Math.round(c * c * 100) / 100;
              return {
                hint: `Compare ${fmtFr(c)}² avec ${fmtFr(a)}² + ${fmtFr(b)}².`,
                statement: `
                  <p>Une rampe de skatepark a une hauteur de <strong>${fmtFr(a)} m</strong>, une base de <strong>${fmtFr(b)} m</strong> et un plan incliné de <strong>${fmtFr(c)} m</strong>. Le montant est-il bien vertical ?</p>
                  <div class="svg-row">
                    ${svgRightTri({ pA:[35,120], pB:[35,45], pC:[185,120], lblA:'A', lblB:'B', lblC:'C', sideAB:`${fmtFr(a)} m`, sideAC:`${fmtFr(b)} m`, sideBC:`${fmtFr(c)} m`, raCorner:'A', caption:'Rampe de skatepark' })}
                  </div>`,
                steps: [{
                  title: 'Vérification par la réciproque',
                  calc: `<div class="pyth-redac"><div>D'une part : ${fmtFr(c)}² = <strong>${fmtFr(c2)}</strong></div><div>D'autre part : ${fmtFr(a)}² + ${fmtFr(b)}² = ${fmtFr(a2)} + ${fmtFr(b2)} = <strong>${fmtFr(Math.round((a2 + b2) * 100) / 100)}</strong></div></div>`,
                  response: `${fmtFr(c2)} = ${fmtFr(c2)} : d'après la réciproque de Pythagore, le montant est bien <strong>vertical</strong>.`
                }]
              };
            }
          },
          {
            num: 23, title: 'Meuble à redresser sous plafond (Brevet)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Problème de Brevet', "Calculer l'hypoténuse"],
            hint: `Quand on redresse l'armoire, c'est sa diagonale BC qui doit rester inférieure à 2,20 m.`,
            statement: `<p>Une armoire rectangulaire mesure <strong>2,10 m de haut</strong> (AB) et <strong>0,65 m de profondeur</strong> (AC). Le plafond est à <strong>2,20 m</strong>. Peut-on redresser l'armoire sans toucher le plafond ?</p>`,
            steps: pythSteps({
              tri: 'ABC', ra: 'A', hyp: 'BC', s1: 'AB', s2: 'AC', vHyp: null, v1: 2.1, v2: 0.65, unit: 'm', approx: true, decimals: 3,
              conclusion: `2,198 m &lt; 2,20 m : <strong>oui, l'armoire passe tout juste</strong> (à 2 mm près) !`
            })
          },
          {
            num: 24, title: 'Enchaîner deux triangles (Direct + Réciproque)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Théorème direct puis réciproque', 'Tâche complexe'],
            hint: `1) Calcule BD dans ABD (théorème direct).<br>2) Teste ensuite BCD avec BD = 10, BC = 24 et CD = 26.`,
            statement: `
              <p>Dans le quadrilatère ABCD, le triangle ABD est rectangle en A avec <strong>AB = 6 cm</strong> et <strong>AD = 8 cm</strong>. On donne aussi <strong>BC = 24 cm</strong> et <strong>CD = 26 cm</strong>.</p>
              <ol>
                <li>Calcule la longueur <strong>BD</strong>.</li>
                <li>Le triangle <strong>BCD</strong> est-il rectangle ? Justifie.</li>
              </ol>`,
            steps: pythSteps({
              tri: 'ABD', ra: 'A', hyp: 'BD', s1: 'AB', s2: 'AD', vHyp: null, v1: 6, v2: 8, unit: 'cm',
              prefix: 'Q1 • ', conclusion: `La diagonale BD mesure <strong>10 cm</strong>.`,
              extraAfter: [{
                title: 'Q2 • Nature du triangle BCD (Réciproque)',
                calc: `<div class="pyth-redac"><div>D'une part : CD² = 26² = <strong>676</strong></div><div>D'autre part : BD² + BC² = 10² + 24² = 100 + 576 = <strong>676</strong></div></div>`,
                response: `676 = 676 : d'après la réciproque de Pythagore, le triangle BCD est <strong>rectangle en B</strong>.`
              }]
            })
          }
        ]
      }
    ]
  });
})();
