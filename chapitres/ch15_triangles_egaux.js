/* ==========================================================================
 * CHAPITRE 15 : TRIANGLES ÉGAUX (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { calcLine, fmtFr, randInt, pick } = window.MathTools;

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
    description: '2 feuilles • 12 exercices avec schémas SVG : Définition, Sommets homologues, les 3 cas d’égalité (CCC, CAC, ACA) & Démonstrations.',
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
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : RECONNAÎTRE DES TRIANGLES ÉGAUX & LES 3 CAS D'ÉGALITÉ
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Reconnaître des triangles égaux & les 3 cas',
        exercises: [
          {
            num: 1, title: 'Repérer les sommets et côtés homologues', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Sommets et côtés homologues', 'Définition triangles égaux'],
            hint: `Repère les côtés qui portent la <strong>même longueur</strong> : les sommets en face de ces côtés sont homologues !`,
            statement: `<p>Les deux triangles <strong>ABC</strong> et <strong>DEF</strong> ci-dessous sont égaux :</p>
              <div class="svg-row">${svgTwoTriangles({
                t1: { A:'A', B:'B', C:'C', ab:'7 cm', ac:'4 cm', bc:'6 cm' },
                t2: { A:'D', B:'E', C:'F', ab:'7 cm', ac:'6 cm', bc:'4 cm' },
                caption: 'Triangles ABC et DEF égaux'
              })}</div>
              <ol>
                <li>Quel est le sommet homologue de <strong>A</strong> ?</li>
                <li>Quel est le sommet homologue de <strong>B</strong> ?</li>
                <li>Quel est le sommet homologue de <strong>C</strong> ?</li>
                <li>Si l'angle <strong>Â = 52°</strong>, quel angle de DEF mesure aussi <strong>52°</strong> ?</li>
              </ol>`,
            items: [
              { badge: '1. Homol. de A', html: `A (entre 4 et 7) ↔ <span class="ans-value">E</span>` },
              { badge: '2. Homol. de B', html: `B (entre 6 et 7) ↔ <span class="ans-value">D</span>` },
              { badge: '3. Homol. de C', html: `C (entre 4 et 6) ↔ <span class="ans-value">F</span>` },
              { badge: '4. Angle 52°', html: `<span class="ans-value">Angle Ê = 52°</span>` }
            ],
            generate() {
              const [s1, s2, s3] = pick([[4, 6, 7], [5, 7, 9], [4, 5, 8], [6, 8, 10]]);
              const angA = pick([46, 52, 58, 64]);
              return {
                statement: `<p>Les deux triangles <strong>ABC</strong> et <strong>DEF</strong> ci-dessous sont égaux :</p>
                  <div class="svg-row">${svgTwoTriangles({
                    t1: { A:'A', B:'B', C:'C', ab:`${s3} cm`, ac:`${s1} cm`, bc:`${s2} cm` },
                    t2: { A:'D', B:'E', C:'F', ab:`${s3} cm`, ac:`${s2} cm`, bc:`${s1} cm` },
                    caption: 'Triangles ABC et DEF égaux'
                  })}</div>
                  <ol>
                    <li>Quel est le sommet homologue de <strong>A</strong> ?</li>
                    <li>Quel est le sommet homologue de <strong>B</strong> ?</li>
                    <li>Quel est le sommet homologue de <strong>C</strong> ?</li>
                    <li>Si l'angle <strong>Â = ${angA}°</strong>, quel angle de DEF mesure aussi <strong>${angA}°</strong> ?</li>
                  </ol>`,
                items: [
                  { badge: '1. Homol. de A', html: `A (entre ${s1} et ${s3}) ↔ <span class="ans-value">E</span>` },
                  { badge: '2. Homol. de B', html: `B (entre ${s2} et ${s3}) ↔ <span class="ans-value">D</span>` },
                  { badge: '3. Homol. de C', html: `C (entre ${s1} et ${s2}) ↔ <span class="ans-value">F</span>` },
                  { badge: `4. Angle ${angA}°`, html: `<span class="ans-value">Angle Ê = ${angA}°</span>` }
                ]
              };
            }
          },
          {
            num: 2, title: 'Appliquer les 3 cas d’égalité (CCC, CAC, ACA)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Les 3 cas d’égalité des triangles'],
            hint: `Vérifie quel cas s'applique : <strong>CCC</strong> (3 côtés), <strong>CAC</strong> (angle compris entre 2 côtés) ou <strong>ACA</strong> (côté compris entre 2 angles).`,
            statement: `<p>Dans chaque situation, indique si les triangles ABC et RST sont égaux et précise le cas d'égalité utilisé :</p>
              <ol>
                <li>AB = RS = 5 cm ; BC = ST = 6 cm ; AC = RT = 8 cm.</li>
                <li>AB = RS = 7 cm ; AC = RT = 4 cm ; Â = R̂ = 65°.</li>
                <li>BC = ST = 9 cm ; B̂ = Ŝ = 40° ; Ĉ = T̂ = 55°.</li>
                <li>Â = R̂ = 50° ; B̂ = Ŝ = 60° ; Ĉ = T̂ = 70°.</li>
              </ol>`,
            items: [
              { badge: '1', html: `<span class="ans-value">OUI — Cas CCC</span> (3 côtés égaux)` },
              { badge: '2', html: `<span class="ans-value">OUI — Cas CAC</span> (angle compris entre 2 côtés)` },
              { badge: '3', html: `<span class="ans-value">OUI — Cas ACA</span> (côté compris entre 2 angles)` },
              { badge: '4', html: `<span class="ans-value">NON (insuffisant)</span> : aucune longueur connue` }
            ]
          },
          {
            num: 3, title: "Cherche l'erreur ! (Le piège des 3 angles égaux)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Contre-exemple'],
            hint: `Pense à deux <strong>triangles équilatéraux</strong> : l'un de côté 3 cm et l'autre de côté 6 cm !`,
            statement: `<p>Dylan affirme : « Deux triangles qui ont les trois mêmes angles (par exemple 60°, 60° et 60°) sont forcément égaux ! »</p>
              <ol>
                <li>Explique pourquoi Dylan a tort en donnant un contre-exemple simple.</li>
                <li>Quelle information supplémentaire suffirait pour être sûr qu'ils sont égaux ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Contre-exemple', response: `Un triangle équilatéral de côté <strong>3 cm</strong> et un triangle équilatéral de côté <strong>6 cm</strong> ont tous les deux trois angles de 60°, mais ils ne sont <strong>pas superposables</strong> (pas égaux) !` },
              { title: 'Question 2 — Information suffisante', response: `Il suffit qu'<strong>un côté homologue</strong> ait la même longueur dans les deux triangles (Cas ACA).` }
            ]
          },
          {
            num: 4, title: 'Calculer le 3e angle avant de conclure (Cas ACA)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Somme des angles d’un triangle (180°)', 'Cas d’égalité ACA'],
            hint: `Calcule d'abord l'angle manquant <strong>Ĉ</strong> dans ABC grâce à la somme des angles égale à <strong>180°</strong> !`,
            statement: `<p>On considère deux triangles :</p>
              <ul>
                <li><strong>ABC :</strong> AB = 6 cm, Â = 50° et Ĉ = 70° ;</li>
                <li><strong>DEF :</strong> DE = 6 cm, D̂ = 50° et Ê = 60°.</li>
              </ul>
              <ol>
                <li>Calcule la mesure de l'angle <strong>B̂</strong> dans le triangle ABC.</li>
                <li>Démontre que les triangles ABC et DEF sont égaux.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Calcul de l’angle B', calc: calcLine('B̂', '180° − (50° + 70°)', '60°'), response: `L'angle B̂ mesure <strong>60°</strong>.` },
              { title: 'Question 2 — Preuve d’égalité (Cas ACA)', response: `On a <strong>AB = DE = 6 cm</strong>, <strong>Â = D̂ = 50°</strong> et <strong>B̂ = Ê = 60°</strong> : un côté de même longueur compris entre deux angles égaux deux à deux, donc <strong>ABC et DEF sont égaux</strong>.` }
            ],
            generate() {
              const a = randInt(35, 65), b = randInt(40, 70), c = 180 - a - b, side = randInt(5, 9);
              return {
                statement: `<p>On considère deux triangles :</p>
                  <ul>
                    <li><strong>ABC :</strong> AB = ${side} cm, Â = ${a}° et Ĉ = ${c}° ;</li>
                    <li><strong>DEF :</strong> DE = ${side} cm, D̂ = ${a}° et Ê = ${b}°.</li>
                  </ul>
                  <ol>
                    <li>Calcule la mesure de l'angle <strong>B̂</strong> dans le triangle ABC.</li>
                    <li>Démontre que les triangles ABC et DEF sont égaux.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Calcul de l’angle B', calc: calcLine('B̂', `180° − (${a}° + ${c}°)`, `${b}°`), response: `L'angle B̂ mesure <strong>${b}°</strong>.` },
                  { title: 'Question 2 — Preuve d’égalité (Cas ACA)', response: `AB = DE = ${side} cm, Â = D̂ = ${a}° et B̂ = Ê = ${b}° : d'après le <strong>cas ACA</strong>, les triangles ABC et DEF sont égaux.` }
                ]
              };
            }
          },
          {
            num: 5, title: 'Cas CAC : attention à l’angle compris entre les 2 côtés', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Cas d’égalité CAC', 'Lecture de figure'],
            hint: `Vérifie que l'angle de 45° est bien situé <strong>entre</strong> les côtés de 5 cm et 7 cm dans les deux triangles !`,
            statement: `<p>On observe les deux triangles suivants :</p>
              <div class="svg-row">${svgTwoTriangles({
                t1: { A:'A', B:'B', C:'C', ab:'7 cm', ac:'5 cm', bc:'', ang:'45°' },
                t2: { A:'D', B:'E', C:'F', ab:'7 cm', ac:'', bc:'5 cm', ang:'45°' },
                caption: 'Deux triangles avec un angle de 45°'
              })}</div>
              <ol>
                <li>Démontre que les triangles ABC et DEF sont égaux.</li>
                <li>Si <strong>BC = 5,1 cm</strong>, quelle est la longueur du segment <strong>[DF]</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Preuve (Cas CAC)', response: `Dans ABC et DEF : <strong>AB = DE = 7 cm</strong>, <strong>AC = EF = 5 cm</strong> et les angles compris entre ces côtés sont égaux (<strong>Â = Ê = 45°</strong>). D'après le cas CAC, les deux triangles sont <strong>égaux</strong>.` },
              { title: 'Question 2 — Longueur DF', calc: calcLine('DF', 'BC (côtés homologues)', '5,1 cm'), response: `Les côtés [BC] et [DF] sont homologues (en face de l'angle de 45°), donc <strong>DF = 5,1 cm</strong>.` }
            ],
            generate() {
              const s1 = randInt(4, 7), s2 = randInt(5, 9), ang = pick([35, 40, 45, 50, 55, 65]);
              return {
                statement: `<p>On considère deux triangles ABC et DEF tels que : <strong>AB = DE = ${s1} cm</strong>, <strong>AC = DF = ${s2} cm</strong> et <strong>∠BAC = ∠EDF = ${ang}°</strong>.</p>
                  <p>Les triangles ABC et DEF sont-ils égaux ? Justifie précisément en citant le cas d'égalité utilisé.</p>`,
                steps: [
                  { title: '1. Vérification des données', response: `Les deux triangles ont deux côtés de même longueur deux à deux (AB = DE = ${s1} cm et AC = DF = ${s2} cm) et l'angle <strong>compris entre ces deux côtés</strong> est égal (∠BAC = ∠EDF = ${ang}°).` },
                  { title: '2. Conclusion (Cas CAC)', response: `D'après le <strong>2<sup>e</sup> cas d'égalité (Côté–Angle–Côté)</strong>, les triangles <strong>ABC et DEF sont égaux</strong>.` }
                ]
              };
            }
          },
          {
            num: 6, title: 'Construction unique d’un triangle (Lien avec les cas d’égalité)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Construction de triangles', 'Inégalité triangulaire'],
            hint: `Pour qu'un triangle existe avec 3 longueurs données, la plus grande longueur doit être <strong>strictement inférieure</strong> à la somme des deux autres !`,
            statement: `<p>Indique si tous les élèves de la classe construiront un <strong>triangle exactement identique</strong> (superposable) avec ces consignes :</p>
              <ol>
                <li>Tracer ABC avec AB = 6 cm, BC = 5 cm et AC = 4 cm.</li>
                <li>Tracer DEF avec DE = 8 cm, EF = 3 cm et DF = 4 cm.</li>
                <li>Tracer IJK avec IJ = 7 cm, Î = 40° et Ĵ = 80°.</li>
              </ol>`,
            items: [
              { badge: '1. ABC', html: `<span class="ans-value">OUI (Cas CCC)</span> : 6 &lt; 5 + 4, triangle constructible et unique` },
              { badge: '2. DEF', html: `<span class="ans-value">IMPOSSIBLE !</span> Car 8 &gt; 3 + 4 (inégalité triangulaire)` },
              { badge: '3. IJK', html: `<span class="ans-value">OUI (Cas ACA)</span> : 40° + 80° &lt; 180°, triangle unique` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : DÉMONSTRATIONS, QUADRILATÈRES & PROBLÈMES
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Démonstrations, Quadrilatères & Problèmes',
        exercises: [
          {
            num: 7, title: 'Diagonale d’un parallélogramme', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Démonstration', 'Parallélogramme & Cas CCC'],
            hint: `Dans un parallélogramme ABCD, les côtés opposés ont la <strong>même longueur</strong> et la diagonale <strong>[AC] est commune</strong> aux deux triangles !`,
            statement: `<p>ABCD est un parallélogramme. On trace la diagonale <strong>[AC]</strong> qui partage le parallélogramme en deux triangles <strong>ABC</strong> et <strong>CDA</strong>.</p>
              <p>Démontre que les triangles <strong>ABC</strong> et <strong>CDA</strong> sont égaux.</p>`,
            steps: [
              { title: 'Étape 1 — Les 3 égalités de longueurs', response: `Dans le parallélogramme ABCD, les côtés opposés sont égaux : <strong>AB = CD</strong> et <strong>BC = DA</strong>. De plus, le côté <strong>[AC] est commun</strong> aux deux triangles.` },
              { title: 'Étape 2 — Conclusion (Cas CCC)', response: `Les triangles ABC et CDA ont leurs trois côtés deux à deux de même longueur : ils sont donc <strong>égaux</strong>.` }
            ]
          },
          {
            num: 8, title: 'Angles opposés par le sommet (Configuration en papillon)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Angles opposés par le sommet', 'Cas d’égalité CAC'],
            hint: `Deux segments [AD] et [BC] qui se coupent en leur milieu O forment des <strong>angles opposés par le sommet</strong> (donc égaux) !`,
            statement: `<p>Deux segments <strong>[AD]</strong> et <strong>[BC]</strong> se coupent en leur milieu <strong>O</strong>.</p>
              <ol>
                <li>Démontre que les triangles <strong>OAB</strong> et <strong>ODC</strong> sont égaux.</li>
                <li>Déduis-en que <strong>AB = CD</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Preuve (Cas CAC)', response: `• O est le milieu de [AD] et [BC], donc <strong>OA = OD</strong> et <strong>OB = OC</strong>.<br>• Les angles AOB et DOC sont <strong>opposés par le sommet</strong>, donc égaux.<br>• D'après le cas CAC, les triangles <strong>OAB et ODC sont égaux</strong>.` },
              { title: 'Question 2 — Longueurs homologues', response: `Puisque OAB et ODC sont égaux, leurs côtés homologues [AB] et [CD] ont la même longueur : <strong>AB = CD</strong>.` }
            ]
          },
          {
            num: 9, title: 'Médiatrice d’un segment & Triangles égaux', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Médiatrice', 'Cas d’égalité CAC'],
            hint: `La médiatrice d'un segment [AB] passe par son <strong>milieu I</strong> (IA = IB) et lui est <strong>perpendiculaire</strong> (angles de 90°) !`,
            statement: `<p>La droite <em>(d)</em> est la médiatrice du segment [AB] et coupe [AB] en son milieu <strong>I</strong>. Soit <strong>M</strong> un point de <em>(d)</em> distinct de I.</p>
              <ol>
                <li>Démontre que les triangles <strong>MIA</strong> et <strong>MIB</strong> sont égaux.</li>
                <li>Quelle propriété célèbre de la médiatrice retrouve-t-on ainsi ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Preuve (Cas CAC)', response: `• I est le milieu de [AB] ⇒ <strong>IA = IB</strong>.<br>• Le côté <strong>[MI] est commun</strong>.<br>• (d) ⊥ (AB) ⇒ les angles MIA et MIB valent tous les deux <strong>90°</strong>.<br>D'après le cas CAC, les triangles <strong>MIA et MIB sont égaux</strong>.` },
              { title: 'Question 2 — Propriété retrouvée', response: `Les hypoténuses homologues sont égales : <strong>MA = MB</strong> (tout point de la médiatrice est équidistant des extrémités du segment).` }
            ]
          },
          {
            num: 10, title: 'Triangle isocèle : prouver l’égalité des angles à la base', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Triangle isocèle', 'Cas d’égalité CCC'],
            hint: `Trace la médiane [AI] où I est le milieu de la base [BC], puis compare les triangles ABI et ACI !`,
            statement: `<p>ABC est un triangle isocèle en A (<strong>AB = AC</strong>) et <strong>I</strong> est le milieu de la base [BC].</p>
              <ol>
                <li>Démontre que les triangles <strong>ABI</strong> et <strong>ACI</strong> sont égaux.</li>
                <li>Déduis-en que les angles à la base <strong>B̂</strong> et <strong>Ĉ</strong> ont la même mesure.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Preuve (Cas CCC)', response: `On a <strong>AB = AC</strong> (isocèle), <strong>BI = CI</strong> (I milieu de [BC]) et <strong>[AI] est commun</strong>. D'après le cas CCC, <strong>ABI et ACI sont égaux</strong>.` },
              { title: 'Question 2 — Angles homologues', response: `Les angles B̂ et Ĉ sont homologues dans deux triangles égaux, donc <strong>B̂ = Ĉ</strong>.` }
            ]
          },
          {
            num: 11, title: 'Découpage de tissu : voiles triangulaires identiques', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Problème concret', 'Aire et périmètre de triangles égaux'],
            hint: `Deux triangles égaux ont exactement le <strong>même périmètre</strong> et la <strong>même aire</strong> !`,
            statement: `<p>Un voilier de compétition possède deux voiles triangulaires égales ABC et DEF. La voile ABC est rectangle en A avec <strong>AB = 3 m</strong>, <strong>AC = 4 m</strong> et <strong>BC = 5 m</strong>.</p>
              <ol>
                <li>Calcule le <strong>périmètre</strong> de la voile DEF (pour acheter le ruban de bordure).</li>
                <li>Calcule l'<strong>aire totale de tissu</strong> nécessaire pour fabriquer les deux voiles.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Périmètre de DEF', calc: calcLine('P', '3 + 4 + 5', '12 m'), response: `Comme DEF et ABC sont égaux, DEF a le même périmètre : <strong>12 m</strong>.` },
              { title: 'Question 2 — Aire totale des 2 voiles', calc: calcLine('Aire totale', '2 × (3 × 4 ÷ 2) = 2 × 6', '12 m²'), response: `Il faut <strong>12 m²</strong> de tissu au total.` }
            ],
            generate() {
              const b = randInt(3, 6), h = randInt(4, 8), hyp = Number(Math.hypot(b, h).toFixed(1));
              const aire = (b * h) / 2;
              return {
                statement: `<p>Un voilier possède deux voiles triangulaires rectangles identiques (triangles égaux) dont les côtés de l'angle droit mesurent <strong>${b} m</strong> et <strong>${h} m</strong>.</p>
                  <ol>
                    <li>Pourquoi ces deux voiles ont-elles exactement la même aire ?</li>
                    <li>Calcule l'aire totale de tissu nécessaire pour les deux voiles.</li>
                  </ol>`,
                steps: [
                  { title: '1. Propriété des triangles égaux', response: `Deux triangles égaux sont superposables : ils ont donc exactement la <strong>même aire</strong>.` },
                  { title: '2. Aire totale des deux voiles', calc: `${calcLine('1 voile', frac(`${b} × ${h}`, '2'), `${fmtFr(aire)} m²`)}<div style="margin-top:6px;">${calcLine('2 voiles', `2 × ${fmtFr(aire)}`, `${fmtFr(2 * aire)} m²`)}</div>`, response: `Il faut <strong>${fmtFr(2 * aire)} m²</strong> de tissu au total.` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Tâche complexe : Mesurer la largeur d’un étang (Méthode de Thalès/Napoléon)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Triangles égaux & Modélisation'],
            hint: `Prouve que les deux triangles rectangles construits de part et d'autre du point O sont égaux (Cas ACA) !`,
            statement: `<p>Pour mesurer la largeur <strong>AB</strong> d'un étang sans le traverser, un géomètre place un piquet en <strong>O</strong> au bord de l'eau tel que l'angle OAB = 90°. Il prolonge [AO] d'une même longueur jusqu'en <strong>C</strong> (donc <strong>OC = OA</strong>), puis se déplace perpendiculairement jusqu'au point <strong>D</strong> aligné avec O et B.</p>
              <ol>
                <li>Démontre que les triangles <strong>OAB</strong> et <strong>OCD</strong> sont égaux.</li>
                <li>Le géomètre mesure <strong>CD = 42 m</strong> sur la terre ferme. Quelle est la largeur <strong>AB</strong> de l'étang ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Preuve (Cas ACA)', response: `• <strong>OA = OC</strong> par construction.<br>• Les angles OAB et OCD valent <strong>90°</strong>.<br>• Les angles AOB et COD sont <strong>opposés par le sommet</strong>, donc égaux.<br>D'après le cas ACA, les triangles <strong>OAB et OCD sont égaux</strong>.` },
              { title: 'Question 2 — Largeur de l’étang', calc: calcLine('AB', 'CD (côtés homologues)', '42 m'), response: `L'étang mesure exactement <strong>42 m</strong> de large !` }
            ],
            generate() {
              const cd = pick([28, 35, 42, 48, 54]);
              return {
                statement: `<p>Pour mesurer la largeur <strong>AB</strong> d'un étang sans le traverser, un géomètre place un piquet en <strong>O</strong> au bord de l'eau tel que l'angle OAB = 90°. Il prolonge [AO] d'une même longueur jusqu'en <strong>C</strong> (donc <strong>OC = OA</strong>), puis se déplace perpendiculairement jusqu'au point <strong>D</strong> aligné avec O et B.</p>
                  <ol>
                    <li>Démontre que les triangles <strong>OAB</strong> et <strong>OCD</strong> sont égaux.</li>
                    <li>Le géomètre mesure <strong>CD = ${cd} m</strong> sur la terre ferme. Quelle est la largeur <strong>AB</strong> de l'étang ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Preuve (Cas ACA)', response: `• <strong>OA = OC</strong> par construction.<br>• Les angles OAB et OCD valent <strong>90°</strong>.<br>• Les angles AOB et COD sont <strong>opposés par le sommet</strong>, donc égaux.<br>D'après le cas ACA, les triangles <strong>OAB et OCD sont égaux</strong>.` },
                  { title: 'Question 2 — Largeur de l’étang', calc: calcLine('AB', 'CD (côtés homologues)', `${cd} m`), response: `L'étang mesure exactement <strong>${cd} m</strong> de large !` }
                ]
              };
            }
          }
        ]
      }
    ]
  });
})();
