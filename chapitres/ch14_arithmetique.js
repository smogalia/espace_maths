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
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : DIVISIBILITÉ, MULTIPLES & DIVISEURS
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Divisibilité, Multiples & Diviseurs',
        exercises: [
          {
            num: 1, title: 'Critères de divisibilité (2, 3, 5, 9, 10)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Critères de divisibilité'],
            hint: `• Par 2 : chiffre pair. • Par 5 : finit par 0 ou 5. • Par 3 ou 9 : additionne les chiffres !`,
            statement: `<p>Pour chacun des 4 nombres suivants, indique par quels nombres parmi <strong>2 ; 3 ; 5 ; 9 ; 10</strong> il est divisible :</p>
              <ol>
                <li><strong>135</strong></li>
                <li><strong>240</strong></li>
                <li><strong>414</strong></li>
                <li><strong>705</strong></li>
              </ol>`,
            items: [
              { badge: '135', html: `<span class="ans-value">3 ; 5 ; 9</span> (1+3+5 = 9)` },
              { badge: '240', html: `<span class="ans-value">2 ; 3 ; 5 ; 10</span> (2+4+0 = 6)` },
              { badge: '414', html: `<span class="ans-value">2 ; 3 ; 9</span> (4+1+4 = 9)` },
              { badge: '705', html: `<span class="ans-value">3 ; 5</span> (7+0+5 = 12)` }
            ],
            generate() {
              const pool = shuffle([120, 135, 162, 180, 225, 270, 312, 405, 510, 612]).slice(0, 4);
              const check = (n) => [2, 3, 5, 9, 10].filter(d => n % d === 0).join(' ; ');
              return {
                statement: `<p>Pour chacun des 4 nombres suivants, indique par quels nombres parmi <strong>2 ; 3 ; 5 ; 9 ; 10</strong> il est divisible :</p>
                  <ol>${pool.map(n => `<li><strong>${n}</strong></li>`).join('')}</ol>`,
                items: pool.map(n => ({ badge: String(n), html: `<span class="ans-value">${check(n)}</span>` }))
              };
            }
          },
          {
            num: 2, title: 'Trouver tous les diviseurs d’un entier', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Liste des diviseurs', 'Multiples et diviseurs'],
            hint: `Écris le nombre sous forme de tous les produits possibles (ex : 18 = 1×18 = 2×9 = 3×6) pour n'oublier aucun diviseur !`,
            statement: `<p>Écris la liste complète de tous les diviseurs de chacun des 4 nombres :</p>
              <ol>
                <li><strong>18</strong></li>
                <li><strong>24</strong></li>
                <li><strong>36</strong></li>
                <li><strong>45</strong></li>
              </ol>`,
            items: [
              { badge: '18', html: `<span class="ans-value">1 ; 2 ; 3 ; 6 ; 9 ; 18</span> (6 diviseurs)` },
              { badge: '24', html: `<span class="ans-value">1 ; 2 ; 3 ; 4 ; 6 ; 8 ; 12 ; 24</span> (8 div.)` },
              { badge: '36', html: `<span class="ans-value">1 ; 2 ; 3 ; 4 ; 6 ; 9 ; 12 ; 18 ; 36</span> (9 div.)` },
              { badge: '45', html: `<span class="ans-value">1 ; 3 ; 5 ; 9 ; 15 ; 45</span> (6 diviseurs)` }
            ],
            generate() {
              const pool = shuffle([16, 20, 28, 30, 32, 40, 42, 48, 50]).slice(0, 4);
              return {
                statement: `<p>Écris la liste complète de tous les diviseurs de chacun des 4 nombres :</p>
                  <ol>${pool.map(n => `<li><strong>${n}</strong></li>`).join('')}</ol>`,
                items: pool.map(n => {
                  const d = listDivisors(n);
                  return { badge: String(n), html: `<span class="ans-value">${d.join(' ; ')}</span> (${d.length} div.)` };
                })
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Multiple vs Diviseur)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Vocabulaire multiple et diviseur'],
            hint: `Dans <strong>35 = 5 × 7</strong>, le plus grand nombre (35) est le <strong>multiple</strong>, et les plus petits (5 et 7) sont les <strong>diviseurs</strong>.`,
            statement: `<p>À partir de l'égalité <strong>35 = 5 × 7</strong>, trois élèves écrivent une phrase :</p>
              <ul>
                <li><strong>Aïcha :</strong> « 5 est un multiple de 35. »</li>
                <li><strong>Victor :</strong> « 35 est un diviseur de 7. »</li>
                <li><strong>Inès :</strong> « 7 divise 35 et 35 est divisible par 5. »</li>
              </ul>
              <ol>
                <li>Quelle élève a raison ?</li>
                <li>Corrige les phrases d'Aïcha et de Victor.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Bonne réponse', response: `C'est <strong>Inès</strong> qui a parfaitement utilisé le vocabulaire.` },
              { title: 'Question 2 — Corrections', response: `<strong>Aïcha :</strong> « 5 est un <strong>diviseur</strong> de 35 » (ou 35 est un multiple de 5).<br><strong>Victor :</strong> « 35 est un <strong>multiple</strong> de 7 » (ou 7 est un diviseur de 35).` }
            ]
          },
          {
            num: 4, title: 'Division euclidienne & Problème de rangement', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Division euclidienne', 'Modélisation'],
            hint: `Pose la division euclidienne de <strong>185 par 12</strong> : combien de boîtes pleines ? Combien reste-t-il de balles ?`,
            statement: `<p>Le professeur d'EPS doit ranger <strong>185 balles de tennis</strong> dans des tubes pouvant contenir chacun <strong>12 balles</strong>.</p>
              <ol>
                <li>Écris l'égalité de la division euclidienne de 185 par 12.</li>
                <li>Combien de tubes seront <strong>entièrement pleins</strong> ?</li>
                <li>Combien de tubes faut-il prévoir au total pour ranger <strong>toutes</strong> les balles ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Division euclidienne', calc: calcLine('185', '12 × 15 + 5', 'q = 15 ; r = 5'), response: `185 = <strong>12 × 15 + 5</strong>.` },
              { title: 'Question 2 — Tubes pleins', response: `<strong>15 tubes</strong> seront entièrement pleins (et il restera 5 balles).` },
              { title: 'Question 3 — Nombre total de tubes', response: `Pour ranger les 5 balles restantes, il faut 1 tube supplémentaire, soit <strong>16 tubes au total</strong>.` }
            ],
            generate() {
              const cap = pick([6, 8, 12, 15]);
              const q = randInt(11, 24);
              const r = randInt(1, cap - 1);
              const n = cap * q + r;
              return {
                hint: `Pose la division euclidienne de <strong>${n} par ${cap}</strong> : combien de tubes pleins ? Combien reste-t-il de balles ?`,
                statement: `<p>Le professeur d'EPS doit ranger <strong>${n} balles de tennis</strong> dans des tubes pouvant contenir chacun <strong>${cap} balles</strong>.</p>
                  <ol>
                    <li>Écris l'égalité de la division euclidienne de ${n} par ${cap}.</li>
                    <li>Combien de tubes seront <strong>entièrement pleins</strong> ?</li>
                    <li>Combien de tubes faut-il prévoir au total pour ranger <strong>toutes</strong> les balles ?</li>
                  </ol>`,
                steps: [
                  { title: '1. Division euclidienne', calc: calcLine(String(n), `${cap} × ${q} + ${r}`, `${n} = ${cap} × ${q} + ${r}`), response: `Quotient = <strong>${q}</strong> et reste = <strong>${r}</strong> (avec ${r} < ${cap}).` },
                  { title: '2. Nombre de tubes pleins', response: `Il y aura <strong>${q} tubes entièrement pleins</strong> (et ${r} balle${r > 1 ? 's' : ''} restante${r > 1 ? 's' : ''}).` },
                  { title: '3. Nombre total de tubes', calc: calcLine('Total', `${q} + 1`, `${q + 1} tubes`), response: `Pour ranger aussi les ${r} balle${r > 1 ? 's' : ''} restante${r > 1 ? 's' : ''}, il faut prévoir <strong>${q + 1} tubes</strong>.` }
                ]
              };
            }
          },
          {
            num: 5, title: 'Partage équitable : les sachets de samoussas', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Diviseurs communs', 'Problème concret'],
            hint: `Le nombre de barquettes doit être un <strong>diviseur commun de 36 et de 48</strong> !`,
            statement: `<p>Pour la vente de financement du voyage en Sicile, les élèves ont préparé <strong>36 samoussas au fromage</strong> et <strong>48 bouchons</strong>. Ils veulent composer des barquettes toutes identiques en utilisant tout le stock.</p>
              <ol>
                <li>Peuvent-ils faire <strong>8 barquettes</strong> ? Et <strong>6 barquettes</strong> ? Justifie.</li>
                <li>Quel est le <strong>nombre maximal</strong> de barquettes identiques qu'ils peuvent préparer, et quelle sera la composition de chacune ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Test de 8 et de 6', response: `• <strong>8 : Non</strong>, car 36 n'est pas divisible par 8 (36 = 8 × 4 + 4).<br>• <strong>6 : Oui</strong>, car 36 = 6 × 6 et 48 = 6 × 8.` },
              { title: 'Question 2 — Nombre maximal de barquettes', calc: calcLine('Plus grand diviseur commun', 'div. de 36 et 48', '12 barquettes'), response: `Ils peuvent faire au maximum <strong>12 barquettes</strong>, contenant chacune <strong>3 samoussas</strong> (36 ÷ 12) et <strong>4 bouchons</strong> (48 ÷ 12).` }
            ],
            generate() {
              const [a, b, g, testBad, testOk] = pick([
                [36, 48, 12, 8, 6],
                [30, 45, 15, 6, 5],
                [24, 36, 12, 8, 6],
                [40, 60, 20, 15, 10],
                [28, 42, 14, 6, 7]
              ]);
              return {
                hint: `Le nombre de barquettes doit être un <strong>diviseur commun de ${a} et de ${b}</strong> !`,
                statement: `<p>Pour la vente de financement du voyage, les élèves ont préparé <strong>${a} samoussas au fromage</strong> et <strong>${b} bouchons</strong>. Ils veulent composer des barquettes toutes identiques en utilisant tout le stock.</p>
                  <ol>
                    <li>Peuvent-ils faire <strong>${testBad} barquettes</strong> ? Et <strong>${testOk} barquettes</strong> ? Justifie.</li>
                    <li>Quel est le <strong>nombre maximal</strong> de barquettes identiques qu'ils peuvent préparer, et quelle sera la composition de chacune ?</li>
                  </ol>`,
                steps: [
                  { title: `1. Tests pour ${testBad} et ${testOk} barquettes`, response: `• <strong>${testBad} barquettes : NON</strong>, car ${testBad} ne divise pas à la fois ${a} et ${b}.<br>• <strong>${testOk} barquettes : OUI</strong>, car ${a} = ${testOk} × ${a / testOk} et ${b} = ${testOk} × ${b / testOk}.` },
                  { title: '2. Nombre maximal de barquettes', calc: calcLine('PGCD', `Plus grand diviseur commun de ${a} et ${b}`, `${g} barquettes`), response: `Ils peuvent préparer au maximum <strong>${g} barquettes</strong>, contenant chacune <strong>${a / g} samoussas</strong> et <strong>${b / g} bouchons</strong>.` }
                ]
              };
            }
          },
          {
            num: 6, title: 'Multiples communs : les deux bus au terminus', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Multiples communs', 'Problème de périodicité'],
            hint: `Liste les premiers multiples de <strong>12</strong> et les premiers multiples de <strong>18</strong> pour trouver le premier multiple commun !`,
            statement: `<p>À la gare routière de Saint-Pierre, la ligne A passe toutes les <strong>12 minutes</strong> et la ligne B toutes les <strong>18 minutes</strong>. Les deux bus partent ensemble à <strong>8 h 00</strong>.</p>
              <p>À quelle heure les deux bus partiront-ils de nouveau <strong>en même temps</strong> ?</p>`,
            steps: [
              { title: 'Étape 1 — Premier multiple commun de 12 et 18', response: `Multiples de 12 : 12 ; 24 ; <strong>36</strong> ; 48…<br>Multiples de 18 : 18 ; <strong>36</strong> ; 54…<br>Le premier multiple commun est <strong>36 minutes</strong>.` },
              { title: 'Étape 2 — Heure du prochain départ simultané', calc: calcLine('Heure', '8 h 00 + 36 min', '8 h 36'), response: `Les deux bus repartiront ensemble à <strong>8 h 36</strong>.` }
            ],
            generate() {
              const [t1, t2, ppcm] = pick([[12, 18, 36], [10, 15, 30], [15, 20, 60], [8, 12, 24], [12, 16, 48]]);
              const h0 = pick([7, 8, 9]);
              const hEnd = h0 + Math.floor(ppcm / 60);
              const mEnd = ppcm % 60;
              const heureStr = `${hEnd} h ${String(mEnd).padStart(2, '0')}`;
              return {
                hint: `Liste les premiers multiples de <strong>${t1}</strong> et les premiers multiples de <strong>${t2}</strong> pour trouver le premier multiple commun !`,
                statement: `<p>À la gare routière de Saint-Pierre, la ligne A passe toutes les <strong>${t1} minutes</strong> et la ligne B toutes les <strong>${t2} minutes</strong>. Les deux bus partent ensemble à <strong>${h0} h 00</strong>.</p>
                  <p>À quelle heure les deux bus partiront-ils de nouveau <strong>en même temps</strong> ?</p>`,
                steps: [
                  { title: `Étape 1 — Premier multiple commun de ${t1} et ${t2}`, response: `Le plus petit multiple commun de ${t1} et ${t2} est <strong>${ppcm}</strong> (${t1} × ${ppcm / t1} = ${ppcm} et ${t2} × ${ppcm / t2} = ${ppcm}).` },
                  { title: 'Étape 2 — Heure de rencontre', calc: calcLine('Heure', `${h0} h 00 + ${ppcm} min`, heureStr), response: `Les deux bus partiront de nouveau ensemble à <strong>${heureStr}</strong>.` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : NOMBRES PREMIERS, DÉCOMPOSITION & FRACTIONS IRRÉDUCTIBLES
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Nombres premiers, Décomposition & Fractions',
        exercises: [
          {
            num: 7, title: 'Reconnaître un nombre premier (Crible < 100)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Nombres premiers inférieurs à 100'],
            hint: `Teste si le nombre est divisible par 2, 3, 5 ou 7 ! S'il a un autre diviseur que 1 et lui-même, il n'est pas premier.`,
            statement: `<p>Indique si chacun des 6 nombres suivants est <strong>premier</strong> ou <strong>non premier</strong> (en justifiant s'il n'est pas premier) :</p>
              <p style="text-align:center; font-weight:800; font-size:1.1em;">13 &nbsp;•&nbsp; 27 &nbsp;•&nbsp; 31 &nbsp;•&nbsp; 49 &nbsp;•&nbsp; 57 &nbsp;•&nbsp; 71</p>`,
            items: [
              { badge: '13', html: `<span class="ans-value">Premier</span>` },
              { badge: '27', html: `<span class="ans-value">Non premier</span> (27 = 3 × 9)` },
              { badge: '31', html: `<span class="ans-value">Premier</span>` },
              { badge: '49', html: `<span class="ans-value">Non premier</span> (49 = 7 × 7)` },
              { badge: '57', html: `<span class="ans-value">Non premier</span> (57 = 3 × 19)` },
              { badge: '71', html: `<span class="ans-value">Premier</span>` }
            ],
            generate() {
              const primes = shuffle([13, 17, 19, 23, 29, 31, 37, 41, 43, 53, 59, 61, 67, 71, 73, 79, 83, 89]).slice(0, 3);
              const comps = shuffle([
                [21, '3 × 7'], [27, '3 × 9'], [33, '3 × 11'], [39, '3 × 13'],
                [49, '7 × 7'], [51, '3 × 17'], [57, '3 × 19'], [63, '7 × 9'],
                [69, '3 × 23'], [77, '7 × 11'], [87, '3 × 29'], [91, '7 × 13']
              ]).slice(0, 3);
              const list = shuffle([
                ...primes.map(p => ({ n: p, prime: true, why: '' })),
                ...comps.map(([n, why]) => ({ n, prime: false, why }))
              ]).sort((a, b) => a.n - b.n);
              return {
                statement: `<p>Indique si chacun des 6 nombres suivants est <strong>premier</strong> ou <strong>non premier</strong> (en justifiant s'il n'est pas premier) :</p>
                  <p style="text-align:center; font-weight:800; font-size:1.1em;">${list.map(x => x.n).join(' &nbsp;•&nbsp; ')}</p>`,
                items: list.map(x => ({
                  badge: String(x.n),
                  html: x.prime
                    ? `<span class="ans-value">Premier</span>`
                    : `<span class="ans-value">Non premier</span> (${x.n} = ${x.why})`
                }))
              };
            }
          },
          {
            num: 8, title: 'Décomposer un entier en produit de facteurs premiers', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Décomposition en produit de facteurs premiers'],
            hint: `Divise par 2 tant que c'est pair, puis par 3, puis par 5, puis par 7… jusqu'à arriver à 1 !`,
            statement: `<p>Décompose chacun des 4 nombres suivants en produit de facteurs premiers :</p>
              <ol>
                <li><strong>36</strong></li>
                <li><strong>60</strong></li>
                <li><strong>84</strong></li>
                <li><strong>120</strong></li>
              </ol>`,
            items: [
              { badge: '36', html: calcLine('36', '2 × 2 × 3 × 3', '2² × 3²') },
              { badge: '60', html: calcLine('60', '2 × 2 × 3 × 5', '2² × 3 × 5') },
              { badge: '84', html: calcLine('84', '2 × 2 × 3 × 7', '2² × 3 × 7') },
              { badge: '120', html: calcLine('120', '2 × 2 × 2 × 3 × 5', '2³ × 3 × 5') }
            ],
            generate() {
              const pool = shuffle([24, 30, 42, 45, 48, 54, 72, 75, 90, 96, 108]).slice(0, 4);
              return {
                statement: `<p>Décompose chacun des 4 nombres suivants en produit de facteurs premiers :</p>
                  <ol>${pool.map(n => `<li><strong>${n}</strong></li>`).join('')}</ol>`,
                items: pool.map(n => {
                  const f = primeFactors(n);
                  return { badge: String(n), html: calcLine(String(n), '', f.join(' × ')) };
                })
              };
            }
          },
          {
            num: 9, title: "Cherche l'erreur ! (Décomposition incomplète)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Décomposition en produit de facteurs premiers'],
            hint: `Vérifie si <strong>tous les facteurs</strong> écrits par Liam sont bien des nombres premiers !`,
            statement: `<p>Pour décomposer <strong>90</strong> en produit de facteurs premiers, Liam écrit : <strong>90 = 2 × 5 × 9</strong>.</p>
              <ol>
                <li>Le produit 2 × 5 × 9 vaut bien 90, pourtant la réponse de Liam est refusée. Pourquoi ?</li>
                <li>Donne la vraie décomposition en produit de facteurs premiers de 90.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Liam', response: `<strong>9 n'est pas un nombre premier</strong> (9 = 3 × 3) ! Tous les facteurs doivent être des nombres premiers.` },
              { title: 'Question 2 — Bonne décomposition', calc: calcLine('90', '2 × 3 × 3 × 5', '2 × 3² × 5'), response: `La décomposition de 90 est <strong>2 × 3² × 5</strong>.` }
            ]
          },
          {
            num: 10, title: 'Rendre une fraction irréductible grâce aux nombres premiers', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Fractions irréductibles', 'Décomposition en produit de facteurs premiers'],
            hint: `Décompose le numérateur et le dénominateur en produit de facteurs premiers, puis barre les facteurs communs !`,
            statement: `<p>Rends la fraction <strong>${frac('84', '126')}</strong> irréductible en utilisant la décomposition en produit de facteurs premiers.</p>`,
            steps: [
              { title: 'Étape 1 — Décompositions de 84 et 126', calc: `${calcLine('84', '', '2 × 2 × 3 × 7')}<div style="margin-top:6px;">${calcLine('126', '', '2 × 3 × 3 × 7')}</div>`, response: `84 = 2 × 2 × 3 × 7 et 126 = 2 × 3 × 3 × 7.` },
              { title: 'Étape 2 — Simplification', calc: calcLine(frac('84', '126'), frac('2 × 2 × 3 × 7', '2 × 3 × 3 × 7'), frac('2', '3')), response: `En simplifiant par 2 × 3 × 7 (= 42), on obtient la fraction irréductible <strong>${frac('2', '3')}</strong>.` }
            ],
            generate() {
              const [num, den, decN, decD, redN, redD] = pick([
                [84, 126, '2 × 2 × 3 × 7', '2 × 3 × 3 × 7', 2, 3],
                [60, 84, '2 × 2 × 3 × 5', '2 × 2 × 3 × 7', 5, 7],
                [90, 120, '2 × 3 × 3 × 5', '2 × 2 × 2 × 3 × 5', 3, 4],
                [72, 108, '2 × 2 × 2 × 3 × 3', '2 × 2 × 3 × 3 × 3', 2, 3],
                [42, 70, '2 × 3 × 7', '2 × 5 × 7', 3, 5]
              ]);
              return {
                statement: `<p>Rends la fraction <strong>${frac(String(num), String(den))}</strong> irréductible en utilisant la décomposition en produit de facteurs premiers.</p>`,
                steps: [
                  { title: `Étape 1 — Décompositions de ${num} et ${den}`, calc: `${calcLine(String(num), '', decN)}<div style="margin-top:6px;">${calcLine(String(den), '', decD)}</div>`, response: `${num} = ${decN} et ${den} = ${decD}.` },
                  { title: 'Étape 2 — Simplification', calc: calcLine(frac(String(num), String(den)), frac(decN, decD), frac(String(redN), String(redD))), response: `La fraction irréductible est <strong>${frac(String(redN), String(redD))}</strong>.` }
                ]
              };
            }
          },
          {
            num: 11, title: 'Engrenages : combien de tours pour revenir au départ ?', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Problème d’engrenages (Brevet)', 'Multiples communs & Facteurs premiers'],
            hint: `Cherche le plus petit multiple commun de <strong>12</strong> et <strong>15</strong> (nombre de dents qui doivent passer).`,
            statement: `<p>Un mécanisme comporte deux roues dentées qui s'engrènent : la petite roue A possède <strong>12 dents</strong> et la grande roue B possède <strong>15 dents</strong>. On marque un repère au point de contact.</p>
              <ol>
                <li>Combien de dents doivent passer au minimum pour que les deux repères se retrouvent en contact ?</li>
                <li>Combien de tours complets aura alors effectué chaque roue ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Plus petit multiple commun de 12 et 15', calc: calcLine('PPCM(12 ; 15)', '12 = 2²×3 ; 15 = 3×5 → 2²×3×5', '60 dents'), response: `Il doit passer au minimum <strong>60 dents</strong>.` },
              { title: 'Question 2 — Nombre de tours de chaque roue', calc: `${calcLine('Roue A', frac('60', '12'), '5 tours')}<div style="margin-top:6px;">${calcLine('Roue B', frac('60', '15'), '4 tours')}</div>`, response: `La petite roue A aura fait <strong>5 tours</strong> et la grande roue B aura fait <strong>4 tours</strong>.` }
            ],
            generate() {
              const [dA, dB, ppcm] = pick([[12, 15, 60], [10, 14, 70], [12, 18, 36], [8, 12, 24], [15, 20, 60]]);
              return {
                hint: `Cherche le plus petit multiple commun de <strong>${dA}</strong> et <strong>${dB}</strong> (nombre de dents qui doivent passer).`,
                statement: `<p>Un mécanisme comporte deux roues dentées qui s'engrènent : la petite roue A possède <strong>${dA} dents</strong> et la grande roue B possède <strong>${dB} dents</strong>. On marque un repère au point de contact.</p>
                  <ol>
                    <li>Combien de dents doivent passer au minimum pour que les deux repères se retrouvent en contact ?</li>
                    <li>Combien de tours complets aura alors effectué chaque roue ?</li>
                  </ol>`,
                steps: [
                  { title: '1. Plus petit multiple commun', calc: calcLine('PPCM', `Multiple commun de ${dA} et ${dB}`, `${ppcm} dents`), response: `Il doit passer au minimum <strong>${ppcm} dents</strong>.` },
                  { title: '2. Nombre de tours de chaque roue', calc: `${calcLine('Roue A', `${ppcm} ÷ ${dA}`, `${ppcm / dA} tours`)}<div style="margin-top:6px;">${calcLine('Roue B', `${ppcm} ÷ ${dB}`, `${ppcm / dB} tours`)}</div>`, response: `La roue A aura effectué <strong>${ppcm / dA} tours</strong> et la roue B <strong>${ppcm / dB} tours</strong>.` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Tâche complexe (Brevet) : Les coffrets de macarons', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Décomposition en facteurs premiers & Partage maximal'],
            hint: `Décompose <strong>180</strong> et <strong>126</strong> en produit de facteurs premiers pour trouver leur plus grand diviseur commun !`,
            statement: `<p>Un pâtissier dispose de <strong>180 macarons au chocolat</strong> et <strong>126 macarons à la vanille</strong>. Il souhaite préparer le plus grand nombre possible de coffrets identiques en utilisant tous ses macarons.</p>
              <ol>
                <li>Décompose 180 et 126 en produit de facteurs premiers.</li>
                <li>Quel est le nombre maximal de coffrets qu'il peut réaliser ?</li>
                <li>Combien de macarons de chaque parfum y aura-t-il dans un coffret ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Décompositions', calc: `${calcLine('180', '', '2² × 3² × 5')}<div style="margin-top:6px;">${calcLine('126', '', '2 × 3² × 7')}</div>`, response: `180 = 2² × 3² × 5 et 126 = 2 × 3² × 7.` },
              { title: 'Question 2 — Nombre maximal de coffrets', calc: calcLine('PGCD', '2 × 3² = 2 × 9', '18 coffrets'), response: `Les facteurs communs donnent 2 × 3² = <strong>18 coffrets</strong> au maximum.` },
              { title: 'Question 3 — Composition d’un coffret', calc: `${calcLine('Chocolat', frac('180', '18'), '10 macarons')}<div style="margin-top:6px;">${calcLine('Vanille', frac('126', '18'), '7 macarons')}</div>`, response: `Chaque coffret contiendra <strong>10 macarons au chocolat</strong> et <strong>7 macarons à la vanille</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { a: 180, da: '2² × 3² × 5', b: 126, db: '2 × 3² × 7', g: 18, dg: '2 × 3²' },
                { a: 120, da: '2³ × 3 × 5', b: 84,  db: '2² × 3 × 7', g: 12, dg: '2² × 3' },
                { a: 150, da: '2 × 3 × 5²', b: 90,  db: '2 × 3² × 5', g: 30, dg: '2 × 3 × 5' },
                { a: 168, da: '2³ × 3 × 7', b: 120, db: '2³ × 3 × 5', g: 24, dg: '2³ × 3' }
              ]);
              return {
                hint: `Décompose <strong>${cfg.a}</strong> et <strong>${cfg.b}</strong> en produit de facteurs premiers pour trouver leur plus grand diviseur commun !`,
                statement: `<p>Un pâtissier dispose de <strong>${cfg.a} macarons au chocolat</strong> et <strong>${cfg.b} macarons à la vanille</strong>. Il souhaite préparer le plus grand nombre possible de coffrets identiques en utilisant tous ses macarons.</p>
                  <ol>
                    <li>Décompose ${cfg.a} et ${cfg.b} en produit de facteurs premiers.</li>
                    <li>Quel est le nombre maximal de coffrets qu'il peut réaliser ?</li>
                    <li>Combien de macarons de chaque parfum y aura-t-il dans un coffret ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Décompositions', calc: `${calcLine(String(cfg.a), '', cfg.da)}<div style="margin-top:6px;">${calcLine(String(cfg.b), '', cfg.db)}</div>`, response: `${cfg.a} = ${cfg.da} et ${cfg.b} = ${cfg.db}.` },
                  { title: 'Question 2 — Nombre maximal de coffrets', calc: calcLine('PGCD', cfg.dg, `${cfg.g} coffrets`), response: `Il peut réaliser au maximum <strong>${cfg.g} coffrets</strong> identiques.` },
                  { title: 'Question 3 — Composition d’un coffret', calc: `${calcLine('Chocolat', frac(String(cfg.a), String(cfg.g)), `${cfg.a / cfg.g} macarons`)}<div style="margin-top:6px;">${calcLine('Vanille', frac(String(cfg.b), String(cfg.g)), `${cfg.b / cfg.g} macarons`)}</div>`, response: `Chaque coffret contiendra <strong>${cfg.a / cfg.g} macarons au chocolat</strong> et <strong>${cfg.b / cfg.g} macarons à la vanille</strong>.` }
                ]
              };
            }
          }
        ]
      },
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Problèmes de PGCD / PPCM, Carrelage & Preuves (Brevet)',
        exercises: [
          {
            num: 13, title: 'Critères de divisibilité combinés (4, 6, 12 et 15)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Critères de divisibilité combinés'],
            hint: `• Divisible par <strong>6</strong> ⇔ divisible par <strong>2 ET par 3</strong>.<br>• Divisible par <strong>15</strong> ⇔ divisible par <strong>3 ET par 5</strong>.`,
            statement: `<p>En utilisant les critères de divisibilité (sans calculatrice), réponds par <strong>OUI</strong> ou <strong>NON</strong> en justifiant :</p>
              <ol>
                <li><strong>432</strong> est-il divisible par <strong>6</strong> ?</li>
                <li><strong>514</strong> est-il divisible par <strong>6</strong> ?</li>
                <li><strong>735</strong> est-il divisible par <strong>15</strong> ?</li>
                <li><strong>824</strong> est-il divisible par <strong>4</strong> ?</li>
              </ol>`,
            items: [
              { badge: '1. 432 ÷ 6', html: `<span class="ans-value">OUI</span> : pair (÷2) et 4+3+2 = 9 (÷3)` },
              { badge: '2. 514 ÷ 6', html: `<span class="ans-value">NON</span> : pair (÷2) mais 5+1+4 = 10 (pas ÷3)` },
              { badge: '3. 735 ÷ 15', html: `<span class="ans-value">OUI</span> : finit par 5 (÷5) et 7+3+5 = 15 (÷3)` },
              { badge: '4. 824 ÷ 4', html: `<span class="ans-value">OUI</span> : les 2 derniers chiffres forment 24 = 4 × 6` }
            ],
            generate() {
              const n1 = pick([234, 342, 432, 516, 624]);
              const n2 = pick([314, 412, 514, 622, 718]);
              const n3 = pick([435, 525, 645, 735, 825]);
              const n4 = pick([516, 628, 732, 824, 936]);
              const sDig = (n) => String(n).split('').reduce((a, b) => a + Number(b), 0);
              return {
                statement: `<p>En utilisant les critères de divisibilité (sans calculatrice), réponds par <strong>OUI</strong> ou <strong>NON</strong> en justifiant :</p>
                  <ol>
                    <li><strong>${n1}</strong> est-il divisible par <strong>6</strong> ?</li>
                    <li><strong>${n2}</strong> est-il divisible par <strong>6</strong> ?</li>
                    <li><strong>${n3}</strong> est-il divisible par <strong>15</strong> ?</li>
                    <li><strong>${n4}</strong> est-il divisible par <strong>4</strong> ?</li>
                  </ol>`,
                items: [
                  { badge: `1. ${n1} ÷ 6`, html: `<span class="ans-value">OUI</span> : pair (÷2) et somme = ${sDig(n1)} (÷3)` },
                  { badge: `2. ${n2} ÷ 6`, html: `<span class="ans-value">NON</span> : pair (÷2) mais somme = ${sDig(n2)} (pas ÷3)` },
                  { badge: `3. ${n3} ÷ 15`, html: `<span class="ans-value">OUI</span> : finit par 5 (÷5) et somme = ${sDig(n3)} (÷3)` },
                  { badge: `4. ${n4} ÷ 4`, html: `<span class="ans-value">OUI</span> : les 2 derniers chiffres forment ${n4 % 100} (multiple de 4)` }
                ]
              };
            }
          },
          {
            num: 14, title: 'Simplifier de grandes fractions par décomposition', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Décomposition en facteurs premiers', 'Fractions irréductibles'],
            hint: `Décompose le numérateur et le dénominateur en produit de facteurs premiers, puis barre tous les facteurs communs !`,
            statement: `<p>Rends irréductibles les deux fractions suivantes à l'aide de la décomposition en produit de facteurs premiers :</p>
              <ol>
                <li><strong>A = ${frac('126', '210')}</strong></li>
                <li><strong>B = ${frac('180', '252')}</strong></li>
              </ol>`,
            steps: [
              { title: 'Fraction A = 126 / 210', calc: calcLine('A', `${frac('2 × 3 × 3 × 7', '2 × 3 × 5 × 7')}`, frac('3', '5')), response: `On barre 2, 3 et 7 : <strong>A = ${frac('3', '5')}</strong>.` },
              { title: 'Fraction B = 180 / 252', calc: calcLine('B', `${frac('2 × 2 × 3 × 3 × 5', '2 × 2 × 3 × 3 × 7')}`, frac('5', '7')), response: `On barre 2², 3² : <strong>B = ${frac('5', '7')}</strong>.` }
            ],
            generate() {
              const p1 = pick([
                { n: 126, dn: '2 × 3 × 3 × 7', d: 210, dd: '2 × 3 × 5 × 7', rn: 3, rd: 5 },
                { n: 84,  dn: '2 × 2 × 3 × 7', d: 140, dd: '2 × 2 × 5 × 7', rn: 3, rd: 5 },
                { n: 90,  dn: '2 × 3 × 3 × 5', d: 126, dd: '2 × 3 × 3 × 7', rn: 5, rd: 7 }
              ]);
              const p2 = pick([
                { n: 180, dn: '2 × 2 × 3 × 3 × 5', d: 252, dd: '2 × 2 × 3 × 3 × 7', rn: 5, rd: 7 },
                { n: 120, dn: '2 × 2 × 2 × 3 × 5', d: 168, dd: '2 × 2 × 2 × 3 × 7', rn: 5, rd: 7 },
                { n: 108, dn: '2 × 2 × 3 × 3 × 3', d: 180, dd: '2 × 2 × 3 × 3 × 5', rn: 3, rd: 5 }
              ]);
              return {
                statement: `<p>Rends irréductibles les deux fractions suivantes à l'aide de la décomposition en produit de facteurs premiers :</p>
                  <ol>
                    <li><strong>A = ${frac(String(p1.n), String(p1.d))}</strong></li>
                    <li><strong>B = ${frac(String(p2.n), String(p2.d))}</strong></li>
                  </ol>`,
                steps: [
                  { title: `Fraction A = ${p1.n} / ${p1.d}`, calc: calcLine('A', frac(p1.dn, p1.dd), frac(String(p1.rn), String(p1.rd))), response: `<strong>A = ${frac(String(p1.rn), String(p1.rd))}</strong>.` },
                  { title: `Fraction B = ${p2.n} / ${p2.d}`, calc: calcLine('B', frac(p2.dn, p2.dd), frac(String(p2.rn), String(p2.rd))), response: `<strong>B = ${frac(String(p2.rn), String(p2.rd))}</strong>.` }
                ]
              };
            }
          },
          {
            num: 15, title: 'Nombres premiers entre eux', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Diviseurs communs', 'Fractions irréductibles'],
            hint: `Deux entiers sont <strong>premiers entre eux</strong> s'ils n'ont aucun diviseur commun autre que <strong>1</strong> (la fraction formée est déjà irréductible).`,
            statement: `<p>Pour chaque paire de nombres, indique s'ils n'ont <strong>que 1 comme diviseur commun</strong> (premiers entre eux) :</p>
              <ol>
                <li><strong>14</strong> et <strong>25</strong></li>
                <li><strong>21</strong> et <strong>35</strong></li>
                <li><strong>15</strong> et <strong>28</strong></li>
                <li><strong>27</strong> et <strong>45</strong></li>
              </ol>`,
            items: [
              { badge: '1. (14 ; 25)', html: `<span class="ans-value">OUI</span> : 14 = 2×7 et 25 = 5² (aucun facteur commun)` },
              { badge: '2. (21 ; 35)', html: `<span class="ans-value">NON</span> : tous deux divisibles par <strong>7</strong>` },
              { badge: '3. (15 ; 28)', html: `<span class="ans-value">OUI</span> : 15 = 3×5 et 28 = 2²×7 (aucun facteur commun)` },
              { badge: '4. (27 ; 45)', html: `<span class="ans-value">NON</span> : tous deux divisibles par <strong>9</strong> (et 3)` }
            ]
          },
          {
            num: 16, title: 'Carrelage d’une pièce : dalles carrées maximales (Brevet)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Partage maximal (PGCD)', 'Problème géométrique d’arithmétique'],
            hint: `Le côté d'une dalle carrée doit diviser à la fois la longueur (<strong>420 cm</strong>) et la largeur (<strong>300 cm</strong>) pour éviter toute découpe !`,
            statement: `<p>Un artisan veut carreler une terrasse rectangulaire de <strong>4,20 m de long</strong> (420 cm) sur <strong>3 m de large</strong> (300 cm) avec des dalles <strong>carrées identiques</strong> les plus grandes possibles, sans aucune découpe.</p>
              <ol>
                <li>Décompose <strong>420</strong> et <strong>300</strong> en produit de facteurs premiers.</li>
                <li>Quelle est la longueur maximale (en cm) du côté d'une dalle carrée ?</li>
                <li>Combien de dalles carrées faudra-t-il au total pour recouvrir toute la terrasse ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Décompositions', calc: `${calcLine('420', '', '2² × 3 × 5 × 7')}<div style="margin-top:6px;">${calcLine('300', '', '2² × 3 × 5²')}</div>`, response: `420 = 2² × 3 × 5 × 7 et 300 = 2² × 3 × 5².` },
              { title: 'Question 2 — Côté maximal d’une dalle', calc: calcLine('Côté (PGCD)', '2² × 3 × 5 = 4 × 15', '60 cm'), response: `Chaque dalle carrée mesurera <strong>60 cm de côté</strong>.` },
              { title: 'Question 3 — Nombre total de dalles', calc: calcLine('Dalles', `${frac('420', '60')} × ${frac('300', '60')} = 7 × 5`, '35 dalles'), response: `Il faudra <strong>35 dalles carrées</strong> au total.` }
            ],
            generate() {
              const cfg = pick([
                { L: 420, dL: '2² × 3 × 5 × 7', l: 300, dl: '2² × 3 × 5²', g: 60, dg: '2² × 3 × 5' },
                { L: 360, dL: '2³ × 3² × 5',    l: 270, dl: '2 × 3³ × 5',  g: 90, dg: '2 × 3² × 5' },
                { L: 480, dL: '2⁵ × 3 × 5',     l: 360, dl: '2³ × 3² × 5', g: 120, dg: '2³ × 3 × 5' },
                { L: 350, dL: '2 × 5² × 7',     l: 250, dl: '2 × 5³',      g: 50, dg: '2 × 5²' }
              ]);
              const nL = cfg.L / cfg.g, nl = cfg.l / cfg.g;
              return {
                hint: `Le côté d'une dalle doit diviser à la fois <strong>${cfg.L} cm</strong> et <strong>${cfg.l} cm</strong>.`,
                statement: `<p>Un artisan veut carreler une terrasse rectangulaire de <strong>${fmtFr(cfg.L / 100)} m de long</strong> (${cfg.L} cm) sur <strong>${fmtFr(cfg.l / 100)} m de large</strong> (${cfg.l} cm) avec des dalles <strong>carrées identiques</strong> les plus grandes possibles, sans découpe.</p>
                  <ol>
                    <li>Décompose <strong>${cfg.L}</strong> et <strong>${cfg.l}</strong> en produit de facteurs premiers.</li>
                    <li>Quelle est la longueur maximale (en cm) du côté d'une dalle carrée ?</li>
                    <li>Combien de dalles carrées faudra-t-il au total ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Décompositions', calc: `${calcLine(String(cfg.L), '', cfg.dL)}<div style="margin-top:6px;">${calcLine(String(cfg.l), '', cfg.dl)}</div>`, response: `${cfg.L} = ${cfg.dL} et ${cfg.l} = ${cfg.dl}.` },
                  { title: 'Question 2 — Côté maximal', calc: calcLine('Côté (PGCD)', cfg.dg, `${cfg.g} cm`), response: `Chaque dalle mesurera <strong>${cfg.g} cm de côté</strong>.` },
                  { title: 'Question 3 — Nombre de dalles', calc: calcLine('Dalles', `${nL} × ${nl}`, `${nL * nl} dalles`), response: `Il faudra <strong>${nL * nl} dalles</strong> au total.` }
                ]
              };
            }
          },
          {
            num: 17, title: 'Les deux phares côtiers (Multiples communs)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Plus petit multiple commun (PPCM)', 'Problème concret'],
            hint: `Cherche le plus petit <strong>multiple commun</strong> à 18 et 24 (en listant leurs multiples ou par décomposition en facteurs premiers).`,
            statement: `<p>Sur la côte réunionnaise, le phare de Sainte-Suzanne émet un flash toutes les <strong>18 secondes</strong> et une balise portuaire clignote toutes les <strong>24 secondes</strong>. À <strong>20 h 00 min 00 s</strong>, ils clignotent exactement ensemble.</p>
              <ol>
                <li>Au bout de combien de secondes clignoteront-ils de nouveau ensemble pour la première fois ?</li>
                <li>À quelle heure précise aura lieu ce prochain flash simultané ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Plus petit multiple commun', calc: `Multiples de 18 : 18 ; 36 ; 54 ; <strong>72</strong>… &nbsp;•&nbsp; Multiples de 24 : 24 ; 48 ; <strong>72</strong>…`, response: `Ils clignoteront de nouveau ensemble au bout de <strong>72 secondes</strong>.` },
              { title: 'Question 2 — Heure précise', calc: calcLine('72 s', '60 s + 12 s', '1 min 12 s'), response: `Prochain flash simultané à <strong>20 h 01 min 12 s</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { a: 18, b: 24, ppcm: 72 },
                { a: 15, b: 20, ppcm: 60 },
                { a: 12, b: 18, ppcm: 36 },
                { a: 16, b: 24, ppcm: 48 }
              ]);
              const mn = Math.floor(cfg.ppcm / 60), rem = cfg.ppcm % 60;
              const hStr = `20 h ${String(mn).padStart(2, '0')} min ${String(rem).padStart(2, '0')} s`;
              return {
                hint: `Cherche le plus petit <strong>multiple commun</strong> à ${cfg.a} et ${cfg.b} !`,
                statement: `<p>Un phare émet un flash toutes les <strong>${cfg.a} secondes</strong> et une balise clignote toutes les <strong>${cfg.b} secondes</strong>. À <strong>20 h 00 min 00 s</strong>, ils clignotent ensemble.</p>
                  <ol>
                    <li>Au bout de combien de secondes clignoteront-ils de nouveau ensemble ?</li>
                    <li>À quelle heure précise aura lieu ce prochain flash simultané ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Plus petit multiple commun', calc: calcLine('PPCM', `PPCM(${cfg.a} ; ${cfg.b})`, `${cfg.ppcm} secondes`), response: `Ils clignoteront ensemble au bout de <strong>${cfg.ppcm} secondes</strong>.` },
                  { title: 'Question 2 — Heure précise', response: `Prochain flash simultané à <strong>${hStr}</strong>.` }
                ]
              };
            }
          },
          {
            num: 18, title: 'Défi (BO 2026) : Preuves de divisibilité par le calcul littéral', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Démonstration algébrique (BO 2026)', 'Multiples et factorisation'],
            hint: `Pour prouver qu'une expression est un multiple de <strong>k</strong>, factorise-la sous la forme <strong>k × (un entier)</strong> !`,
            statement: `<p>Soit <strong><em>n</em></strong> un nombre entier quelconque. Démontre chacune des propriétés suivantes :</p>
              <ol>
                <li>Le nombre <strong>6<em>n</em> + 9</strong> est toujours un multiple de <strong>3</strong>.</li>
                <li>La somme de <strong>deux multiples de 5</strong> (écrits 5<em>a</em> et 5<em>b</em>) est toujours un multiple de <strong>5</strong>.</li>
                <li>Le produit de <strong>deux nombres pairs consécutifs</strong> 2<em>n</em> × (2<em>n</em> + 2) est toujours divisible par <strong>4</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — 6n + 9 multiple de 3', calc: calcLine('6n + 9', '3 × 2n + 3 × 3', '3(2n + 3)'), response: `Comme 2<em>n</em> + 3 est un entier, <strong>6n + 9 = 3(2n + 3)</strong> est toujours un multiple de 3.` },
              { title: 'Question 2 — Somme de deux multiples de 5', calc: calcLine('5a + 5b', '', '5(a + b)'), response: `Comme <em>a + b</em> est un entier, <strong>5(a + b)</strong> est toujours un multiple de 5.` },
              { title: 'Question 3 — Produit de 2 pairs consécutifs', calc: calcLine('Produit', '2n × 2(n + 1)', '4 × n(n + 1)'), response: `Comme <em>n(n + 1)</em> est un entier, le produit vaut <strong>4 × n(n + 1)</strong> : il est toujours divisible par 4 !` }
            ]
          }
        ]
      }
    ]
  });
})();
