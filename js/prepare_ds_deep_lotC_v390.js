/* ==========================================================================
 * 🏅 CONTENU EXCELLENCE ★★★ (v400) — LOT C (CH. 15, 16, 17, 18, 19)
 * Boucle l'intégralité du programme : 19 / 19 CHAPITRES AU STANDARD ★★ !
 *   1. Ch. 15 — Triangles égaux (5 parties • 7 sous-compétences • D.S. A/B 12 items)
 *   2. Ch. 16 — Notion de fonction (5 parties • 10 sous-compétences • D.S. A/B 14 items)
 *   3. Ch. 17 — Milieux & Cercle circonscrit (5 parties • 8 sous-compétences • D.S. A/B 12 items)
 *   4. Ch. 18 — Pensée informatique — Scratch (5 parties • 9 sous-compétences • D.S. A/B 12 items)
 *   5. Ch. 19 — Modèles en barres (5 parties • 9 sous-compétences • D.S. A/B 12 items)
 * ========================================================================== */
(function () {
  'use strict';

  const DATA = (window.PH_PREP_DS_DATA = window.PH_PREP_DS_DATA || {});

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const fmtFr = (n, dec = 2) => { const p = Math.pow(10, dec); return String(Math.round(n * p) / p).replace('.', ','); };
  const fmtS = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const fr = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;

  function svgTriPair(lbl1, lbl2, s1, s2, s3, a1, a2) {
    return `<svg viewBox="0 0 320 132" class="pds-svg" role="img" aria-label="Paire de triangles">
      <polygon points="28,108 134,108 66,26" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>
      <text x="16" y="114" font-size="11" font-weight="900">${lbl1[0]}</text>
      <text x="138" y="114" font-size="11" font-weight="900">${lbl1[1]}</text>
      <text x="64" y="20" font-size="11" font-weight="900">${lbl1[2]}</text>
      <text x="80" y="122" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">${s1}</text>
      <text x="34" y="64" font-size="10" font-weight="900" fill="#15803d">${s2}</text>
      <text x="108" y="64" font-size="10" font-weight="900" fill="#dc2626">${s3}</text>
      ${a1 ? `<text x="48" y="101" font-size="9.5" font-weight="900" fill="#ea580c">${a1}</text>` : ''}
      <polygon points="184,108 290,108 222,26" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/>
      <text x="172" y="114" font-size="11" font-weight="900">${lbl2[0]}</text>
      <text x="294" y="114" font-size="11" font-weight="900">${lbl2[1]}</text>
      <text x="220" y="20" font-size="11" font-weight="900">${lbl2[2]}</text>
      <text x="236" y="122" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">${s1}</text>
      <text x="190" y="64" font-size="10" font-weight="900" fill="#15803d">${s2}</text>
      <text x="264" y="64" font-size="10" font-weight="900" fill="#dc2626">${s3}</text>
      ${a2 ? `<text x="204" y="101" font-size="9.5" font-weight="900" fill="#ea580c">${a2}</text>` : ''}
    </svg>`;
  }

  function svgFuncCurve(pts) {
    const toX = (x) => 46 + x * 46, toY = (y) => 136 - y * 22;
    let grid = '';
    for (let x = 0; x <= 5; x++) {
      grid += `<line x1="${toX(x)}" y1="20" x2="${toX(x)}" y2="136" stroke="${x === 0 ? '#0f172a' : '#cbd5e1'}" stroke-width="${x === 0 ? 1.8 : 0.8}"/>`;
      grid += `<text x="${toX(x)}" y="150" text-anchor="middle" font-size="9.5" font-weight="800">${x}</text>`;
    }
    for (let y = 0; y <= 5; y++) {
      grid += `<line x1="46" y1="${toY(y)}" x2="276" y2="${toY(y)}" stroke="${y === 0 ? '#0f172a' : '#cbd5e1'}" stroke-width="${y === 0 ? 1.8 : 0.8}"/>`;
      grid += `<text x="36" y="${toY(y) + 3}" text-anchor="end" font-size="9.5" font-weight="800">${y}</text>`;
    }
    const poly = pts.map(([x, y]) => `${toX(x)},${toY(y)}`).join(' ');
    const dots = pts.map(([x, y]) => `<circle cx="${toX(x)}" cy="${toY(y)}" r="4.2" fill="#dc2626"/>`).join('');
    return `<svg viewBox="0 0 310 162" class="pds-svg" role="img" aria-label="Courbe représentative d'une fonction">
      ${grid}<polyline points="${poly}" fill="none" stroke="#2563eb" stroke-width="2.6"/>${dots}
      <text x="284" y="140" font-size="10" font-weight="900">x</text>
      <text x="22" y="15" font-size="10" font-weight="900">f(x)</text>
    </svg>`;
  }

  function svgCercleRect(hypTxt, medTxt, isMilieux) {
    if (isMilieux) {
      return `<svg viewBox="0 0 300 148" class="pds-svg" role="img" aria-label="Droite des milieux">
        <polygon points="150,18 54,126 246,126" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>
        <line x1="102" y1="72" x2="198" y2="72" stroke="#16a34a" stroke-width="2.6"/>
        <circle cx="102" cy="72" r="3.8" fill="#16a34a"/><circle cx="198" cy="72" r="3.8" fill="#16a34a"/>
        <text x="150" y="14" text-anchor="middle" font-size="11.5" font-weight="900">A</text>
        <text x="42" y="132" font-size="11.5" font-weight="900">B</text>
        <text x="252" y="132" font-size="11.5" font-weight="900">C</text>
        <text x="88" y="74" font-size="11" font-weight="900" fill="#15803d">I</text>
        <text x="206" y="74" font-size="11" font-weight="900" fill="#15803d">J</text>
        <text x="150" y="65" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">${medTxt}</text>
        <text x="150" y="141" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${hypTxt}</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 300 156" class="pds-svg" role="img" aria-label="Cercle circonscrit triangle rectangle">
      <circle cx="150" cy="82" r="58" fill="#f0fdf4" stroke="#16a34a" stroke-width="2.2"/>
      <polygon points="92,82 208,82 126,29" fill="rgba(59,130,246,0.14)" stroke="#1e3a8a" stroke-width="2"/>
      <line x1="150" y1="82" x2="126" y2="29" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
      <circle cx="150" cy="82" r="4" fill="#dc2626"/>
      <text x="80" y="86" font-size="11.5" font-weight="900">B</text>
      <text x="214" y="86" font-size="11.5" font-weight="900">C</text>
      <text x="122" y="21" font-size="11.5" font-weight="900">A</text>
      <text x="152" y="96" font-size="11" font-weight="900" fill="#dc2626">O</text>
      <text x="150" y="152" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${hypTxt}</text>
      <text x="152" y="54" font-size="10.5" font-weight="900" fill="#dc2626">${medTxt}</text>
    </svg>`;
  }

  function svgScratchBlocks(lines) {
    const h = 24 + lines.length * 28;
    const colors = { ev: '#f59e0b', var: '#f97316', rep: '#eab308', mot: '#2563eb', cond: '#d97706' };
    return `<svg viewBox="0 0 310 ${h}" class="pds-svg" role="img" aria-label="Script Scratch">
      ${lines.map((l, i) => `
        <rect x="${l.indent ? 24 : 10}" y="${10 + i * 27}" width="${l.indent ? 272 : 288}" height="23" rx="5" fill="${colors[l.c] || '#f97316'}" stroke="#0f172a" stroke-opacity="0.2"/>
        <text x="${l.indent ? 34 : 20}" y="${25 + i * 27}" font-size="11" font-weight="800" fill="#ffffff">${l.txt}</text>`).join('')}
    </svg>`;
  }

  function svgBarModel(rows, totalTxt) {
    const h = 26 + rows.length * 36 + (totalTxt ? 18 : 0);
    return `<svg viewBox="0 0 320 ${h}" class="pds-svg" role="img" aria-label="Modèle en barres">
      ${rows.map((r, i) => {
        const y = 12 + i * 36;
        let x = 78;
        const segs = r.segs.map(sg => {
          const out = `<rect x="${x}" y="${y}" width="${sg.w}" height="24" rx="4" fill="${sg.fill}" stroke="#1e293b" stroke-width="1.4"/>
            <text x="${x + sg.w / 2}" y="${y + 16}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${sg.txtCol || '#0f172a'}">${sg.txt}</text>`;
          x += sg.w;
          return out;
        }).join('');
        return `<text x="70" y="${y + 16}" text-anchor="end" font-size="11" font-weight="900" fill="#1e3a8a">${r.label}</text>${segs}`;
      }).join('')}
      ${totalTxt ? `<text x="160" y="${h - 6}" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">${totalTxt}</text>` : ''}
    </svg>`;
  }

  /* ========================================================================
   * 1. CHAPITRE 15 : TRIANGLES ÉGAUX (APPROFONDI ★★)
   *    5 parties • 7 sous-compétences • 4 sections cours • D.S. A/B (12 items / 20 pts)
   * ======================================================================== */
  DATA['triangles-egaux'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Deux triangles sont égaux (superposables) s’ils vérifient l’un des 3 cas : CCC (3 côtés), CAC (2 côtés et l’angle COMPRIS entre eux) ou ACA (1 côté et les 2 angles adjacents). Leurs sommets, côtés et angles homologues sont égaux.',
    piege: '1) AAA (3 angles égaux sans aucune longueur) NE PROUVE PAS l’égalité (les triangles sont seulement semblables !). 2) Dans CAC, l’angle DOIT être compris ENTRE les deux côtés connus (CCA ne suffit pas). 3) Ne jamais oublier de citer un côté commun ou des angles opposés par le sommet !',
    coursSections: [
      {
        title: '1. Définition & Éléments homologues',
        boxTitle: 'Définition',
        boxHtml: 'Deux triangles sont <strong>égaux</strong> (ou superposables) s’ils ont leurs côtés deux à deux de même longueur et leurs angles deux à deux de même mesure.<br>Les sommets, côtés et angles qui se superposent s’appellent les <strong>éléments homologues</strong>.',
        seyesTitle: 'Correspondance des sommets',
        seyesLines: [
          'Si ABC et DEF sont égaux avec A ↔ D, B ↔ E et C ↔ F :',
          'Côtés homologues : AB = DE, BC = EF, AC = DF • Angles : ∠A = ∠D, ∠B = ∠E, ∠C = ∠F.',
          'Conséquence : ils ont aussi exactement le même périmètre et la même aire !'
        ]
      },
      {
        title: '2. Les 3 cas d’égalité (et les 2 pièges qui ne suffisent pas)',
        boxTitle: 'Critères suffisants',
        boxHtml: 'Il suffit de vérifier <strong>3 égalités bien choisies</strong> (toujours avec au moins 1 longueur) :',
        tableHtml: `<table><tr><th>Cas</th><th>Données connues</th><th>Suffisant ?</th></tr><tr><td><strong>CCC</strong></td><td>3 côtés égaux deux à deux</td><td><strong>✅ Oui</strong></td></tr><tr><td><strong>CAC</strong></td><td>2 côtés égaux + l’angle <strong>COMPRIS entre eux</strong></td><td><strong>✅ Oui</strong></td></tr><tr><td><strong>ACA</strong></td><td>1 côté égal + les <strong>2 angles adjacents</strong> à ce côté</td><td><strong>✅ Oui</strong></td></tr><tr><td><strong>AAA</strong></td><td>3 angles égaux (aucune longueur)</td><td><strong>❌ Non (semblables)</strong></td></tr><tr><td><strong>CCA</strong></td><td>2 côtés + un angle NON compris entre eux</td><td><strong>❌ Non en général</strong></td></tr></table>`,
        counterEx: 'Un triangle équilatéral de côté 3 cm et un autre de côté 10 cm ont tous les deux leurs 3 angles égaux à 60° (AAA), mais ne sont évidemment PAS égaux !'
      },
      {
        title: '3. Indices géométriques cachés sur une figure',
        boxTitle: 'Les 3 arguments à repérer soi-même',
        boxHtml: '• <strong>Côté commun :</strong> si les deux triangles sont collés le long de [AC], alors AC = AC.<br>• <strong>Angles opposés par le sommet :</strong> deux droites sécantes en O forment deux paires d’angles égaux (∠AOC = ∠BOD).<br>• <strong>Somme des angles = 180° :</strong> permet de calculer un 3ᵉ angle manquant avant d’appliquer ACA.',
        seyesTitle: 'Exemple (Milieu commun)',
        seyesLines: [
          '[AB] et [CD] se coupent en leur milieu O → OA = OB, OC = OD et ∠AOC = ∠BOD (opposés par le sommet).',
          'D’après le cas CAC, les triangles OAC et OBD sont égaux (donc AC = BD !).'
        ]
      },
      {
        title: '4. Rédaction attendue au Brevet',
        boxTitle: 'Structure logique en 3 temps',
        boxHtml: '1) Lister les <strong>3 égalités</strong> précises (en précisant le cas CCC, CAC ou ACA).<br>2) Conclure que les deux triangles sont <strong>égaux</strong>.<br>3) En déduire l’égalité des <strong>côtés ou angles homologues</strong> recherchés.',
        brevetModel: '« Dans les triangles ABC et CDA : AB = CD, BC = AD (côtés opposés du parallélogramme) et [AC] est un côté commun.<br>Or deux triangles ayant leurs 3 côtés deux à deux égaux sont égaux (cas CCC).<br>Donc <strong>ABC et CDA sont égaux</strong>, et leurs angles homologues ∠B et ∠D ont la même mesure. »'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 1, title: '1. Cas CCC / CAC / ACA & Pièges',
        desc: 'Reconnaître les 3 cas valides et déjouer les pièges AAA et CCA.',
        retenir: 'CCC, CAC (angle compris entre les 2 côtés) et ACA suffisent ; AAA et CCA ne suffisent PAS.',
        subSkills: [
          {
            id: 's1', label: '1. Identifier CCC / CAC / ACA',
            gen: () => {
              const it = pick([
                { desc: 'AB = DE = 5 cm, BC = EF = 7 cm et AC = DF = 8 cm.', ans: 'Oui — Cas CCC', exp: '3 côtés égaux deux à deux → <strong>Cas CCC</strong>.' },
                { desc: 'AB = DE = 6 cm, AC = DF = 4 cm et l’angle compris ∠BAC = ∠EDF = 50°.', ans: 'Oui — Cas CAC', exp: '2 côtés et l’angle COMPRIS entre eux → <strong>Cas CAC</strong>.' },
                { desc: 'BC = EF = 9 cm, ∠B = ∠E = 35° et ∠C = ∠F = 80°.', ans: 'Oui — Cas ACA', exp: '1 côté et les 2 angles adjacents → <strong>Cas ACA</strong>.' },
                { desc: '∠A = ∠D = 50°, ∠B = ∠E = 60° et ∠C = ∠F = 70° (aucune longueur).', ans: 'Non — Piège AAA', exp: 'Aucune longueur donnée : triangles seulement semblables (piège AAA) !' }
              ]);
              const choices = ['Oui — Cas CCC', 'Oui — Cas CAC', 'Oui — Cas ACA', 'Non — Piège AAA'];
              return {
                enonce: `Deux triangles ABC et DEF vérifient : <strong>${it.desc}</strong>`,
                svg: svgTriPair('ABC', 'DEF', 'côté 1', 'côté 2', 'côté 3', '', ''),
                steps: [
                  { q: '1) L’énoncé donne-t-il au moins UNE égalité de longueur de côté ?', aide: 'Sans aucune longueur de côté (cas AAA), on ne peut jamais prouver l’égalité de deux triangles !', kind: 'select', choices: ['Oui (au moins 1 longueur donnée)', 'Non (uniquement des angles)'], ans: it.ans.startsWith('Oui') ? 'Oui (au moins 1 longueur donnée)' : 'Non (uniquement des angles)', exp: it.ans.startsWith('Oui') ? 'Oui, au moins un côté de même longueur est connu.' : 'Non : uniquement des angles (AAA ne suffit pas !).' },
                  { q: '2) Conclus avec le cas exact (ou repère le piège AAA) :', aide: '3 côtés → CCC • 2 côtés + angle compris → CAC • 1 côté + 2 angles adjacents → ACA • 3 angles seuls → Piège AAA.', kind: 'select', choices, ans: it.ans, exp: it.exp }
                ],
                finalQ: 'Conclusion exacte :',
                finalKind: 'select', finalChoices: choices, finalAns: it.ans,
                corrLines: [`Données : ${it.desc}`, it.exp],
                finalExp: it.exp
              };
            }
          },
          {
            id: 's2', label: '2. Pièges AAA & CCA',
            gen: () => {
              const it = pick([
                { q: 'Deux triangles équilatéraux quelconques sont-ils toujours égaux ?', ans: 'Non', why: 'Non : ils ont les mêmes angles (60°) mais peuvent avoir des côtés de longueurs différentes (piège AAA).' },
                { q: 'AB = DE = 6 cm, BC = EF = 5 cm et ∠A = ∠D = 40° (l’angle n’est PAS compris entre AB et BC). Le cas CAC s’applique-t-il ?', ans: 'Non', why: 'Non ! L’angle compris entre [AB] et [BC] est ∠B, pas ∠A (piège CCA).' },
                { q: 'Deux triangles ont un côté de 7 cm et les deux angles adjacents égaux à 40° et 65°. Sont-ils obligatoirement égaux ?', ans: 'Oui', why: 'Oui : 1 côté et les 2 angles adjacents → Cas ACA !' }
              ]);
              return {
                enonce: `<strong>${it.q}</strong>`,
                steps: [
                  { q: '1) Parmi les combinaisons suivantes, laquelle est la SEULE liste des 3 cas suffisants d’égalité ?', aide: 'AAA et CCA ne garantissent pas l’égalité.', kind: 'select', choices: ['CCC, CAC (angle compris) et ACA', 'AAA, CCA et CCC'], ans: 'CCC, CAC (angle compris) et ACA', exp: 'Seuls CCC, CAC (angle compris entre les 2 côtés) et ACA prouvent l’égalité.' },
                  { q: '2) Conclus pour la situation proposée : Oui ou Non ?', aide: 'Vérifie si l’un des 3 cas exacts s’applique.', kind: 'select', choices: ['Oui', 'Non'], ans: it.ans, exp: it.why }
                ],
                finalQ: 'Oui ou Non ?',
                finalKind: 'select', finalChoices: ['Oui', 'Non'], finalAns: it.ans,
                corrLines: [`Réponse : ${it.ans}.`, it.why],
                finalExp: it.why
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 0, title: '2. Éléments homologues',
        desc: 'Associer sommets, côtés, angles, périmètre et aire homologues.',
        retenir: 'L’ordre des sommets homologues donne directement toutes les égalités de longueurs et d’angles.',
        subSkills: [
          {
            id: 's1', label: '1. Côtés & angles homologues',
            gen: () => {
              const l1 = randInt(8, 22) / 2, l2 = randInt(4, 14), ang = randInt(28, 84);
              return {
                enonce: `<strong>ABC</strong> et <strong>DEF</strong> sont égaux avec <strong>A ↔ D</strong>, <strong>B ↔ E</strong> et <strong>C ↔ F</strong>. On donne <strong>AB = ${fmtFr(l1)} cm</strong>, <strong>BC = ${l2} cm</strong> et <strong>∠BAC = ${ang}°</strong>.`,
                svg: svgTriPair('ABC', 'DEF', `${fmtFr(l1)} cm`, '', `${l2} cm`, `${ang}°`, '?°'),
                steps: [
                  { q: 'Quel côté de DEF est homologue à [BC] ?', aide: 'B ↔ E et C ↔ F.', kind: 'select', choices: ['[EF]', '[DE]', '[DF]'], ans: '[EF]', exp: `Côté homologue : <strong>[EF]</strong> (= ${l2} cm).` },
                  { q: 'Quelle est la mesure de l’angle <strong>∠EDF</strong> (en °) ?', aide: '∠EDF correspond à ∠BAC (A ↔ D).', kind: 'num', ans: String(ang), unit: '°', exp: `∠EDF = <strong>${ang}°</strong>.` }
                ],
                finalQ: 'Mesure de ∠EDF (en °) :',
                finalKind: 'num', finalAns: String(ang), finalUnit: '°',
                corrLines: ['Les triangles ABC et DEF sont égaux (A ↔ D, B ↔ E, C ↔ F).', `Les angles homologues ont la même mesure : ∠EDF = ∠BAC = ${ang}° (et EF = BC = ${l2} cm).`],
                finalExp: `A↔D, B↔E, C↔F → ∠EDF = ∠BAC = <strong>${ang}°</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Périmètre & Aire',
            gen: () => {
              const a = randInt(4, 10), b = randInt(5, 11), c = randInt(Math.max(a, b), a + b - 2);
              const per = a + b + c;
              return {
                enonce: `<strong>ABC</strong> et <strong>MNP</strong> sont égaux. On sait que <strong>AB = ${a} cm</strong>, <strong>BC = ${b} cm</strong> et <strong>AC = ${c} cm</strong>. Quel est le <strong>périmètre</strong> de MNP ?`,
                steps: [
                  { q: '1) Comment se comparent les périmètres de deux triangles égaux ABC et MNP ?', aide: 'Leurs trois côtés sont deux à deux de même longueur.', kind: 'select', choices: ['Ils ont exactement le même périmètre', 'MNP a un périmètre deux fois plus grand'], ans: 'Ils ont exactement le même périmètre', exp: 'Deux triangles égaux ont toujours exactement le même périmètre et la même aire.' },
                  { q: `2) Calcule le périmètre (${a} + ${b} + ${c}, en cm) :`, aide: `Additionne ${a} + ${b} + ${c}.`, kind: 'num', ans: String(per), unit: 'cm', exp: `Périmètre(MNP) = ${a} + ${b} + ${c} = <strong>${per} cm</strong>.` }
                ],
                finalQ: 'Périmètre de MNP (en cm) :',
                finalKind: 'num', finalAns: String(per), finalUnit: 'cm',
                corrLines: ['ABC et MNP sont égaux, donc ils ont le même périmètre.', `Périmètre(MNP) = ${a} + ${b} + ${c} = ${per} cm.`],
                finalExp: `Périmètre = <strong>${per} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Indices cachés (Démonstration)',
        desc: 'Repérer un côté commun ou des angles opposés par le sommet.',
        retenir: 'Segment partagé = côté commun • Deux droites sécantes = angles opposés égaux.',
        subSkills: [
          {
            id: 's1', label: '1. Côté commun & Opposés',
            gen: () => {
              const it = pick([
                { q: 'Un parallélogramme ABCD est coupé par sa diagonale [AC]. On a AB = CD et BC = AD. Quelle est la 3ᵉ égalité prouvant que ABC et CDA sont égaux (CCC) ?', ans: '[AC] est un côté commun', choices: ['[AC] est un côté commun', 'Les angles valent 90°', 'AB + CD = 180°'], exp: '[AC] est un <strong>côté commun</strong> aux deux triangles → Cas CCC.' },
                { q: 'Deux segments [AB] et [CD] se coupent en leur milieu O (OA = OB et OC = OD). Pourquoi ∠AOC = ∠BOD ?', ans: 'Ils sont opposés par le sommet', choices: ['Ils sont opposés par le sommet', 'Ils sont complémentaires', 'O est un angle droit'], exp: 'Angles <strong>opposés par le sommet</strong> → égaux → Cas CAC.' }
              ]);
              return {
                enonce: it.q,
                steps: [
                  { q: '1) Combien d’égalités faut-il toujours réunir pour prouver que deux triangles sont égaux ?', aide: 'CCC, CAC ou ACA demandent toujours le même nombre de données.', kind: 'select', choices: ['3 égalités bien choisies', '2 égalités suffisent toujours'], ans: '3 égalités bien choisies', exp: 'Il faut toujours 3 égalités (c’est pourquoi repérer un côté commun ou des angles opposés par le sommet est essentiel !).' },
                  { q: '2) Identifie la 3ᵉ égalité cachée sur cette figure :', aide: 'Observe ce que les deux triangles partagent en commun.', kind: 'select', choices: it.choices, ans: it.ans, exp: it.exp }
                ],
                finalQ: 'Justification :',
                finalKind: 'select', finalChoices: it.choices, finalAns: it.ans,
                corrLines: [it.exp],
                finalExp: it.exp
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Angles manquants (180°)',
        desc: 'Calculer un 3e angle dans un triangle puis le transférer au triangle égal.',
        retenir: 'Dans tout triangle, la somme des 3 angles vaut 180°.',
        subSkills: [
          {
            id: 's1', label: '1. Somme 180° + Homologue',
            gen: () => {
              const a = randInt(25, 72), b = randInt(30, 80);
              const c = 180 - a - b;
              return {
                enonce: `<strong>ABC</strong> et <strong>MNP</strong> sont égaux (A↔M, B↔N, C↔P). Dans ABC, <strong>∠A = ${a}°</strong> et <strong>∠B = ${b}°</strong>. Calcule <strong>∠P</strong>.`,
                steps: [
                  { q: `Calcule d’abord ∠C = 180° − (${a}° + ${b}°) (en °) :`, aide: `180 − ${a + b}.`, kind: 'num', ans: String(c), unit: '°', exp: `∠C = <strong>${c}°</strong>.` },
                  { q: 'Déduis-en son angle homologue ∠P (en °) :', aide: 'C ↔ P.', kind: 'num', ans: String(c), unit: '°', exp: `∠P = ∠C = <strong>${c}°</strong>.` }
                ],
                finalQ: 'Mesure de ∠P (en °) :',
                finalKind: 'num', finalAns: String(c), finalUnit: '°',
                corrLines: ['Dans le triangle ABC, la somme des 3 angles vaut 180° :', `∠C = 180° − (${a}° + ${b}°) = 180° − ${a + b}° = ${c}°.`, `Or ABC et MNP sont égaux (C ↔ P), donc ∠P = ∠C = ${c}°.`],
                finalExp: `180° − (${a}° + ${b}°) = <strong>${c}°</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Quadrilatères & Isocèle',
        desc: 'Appliquer les triangles égaux au parallélogramme, losange et triangle isocèle.',
        retenir: 'Une diagonale de parallélogramme/losange ou la hauteur d’un isocèle crée deux triangles égaux.',
        subSkills: [
          {
            id: 's1', label: '1. Applications géométriques',
            gen: () => {
              const useIso = Math.random() < 0.5;
              const sc = useIso
                ? (() => { const baseA = randInt(52, 78), topH = 90 - baseA; return { q: `Un triangle isocèle ABC (AB = AC) a ses angles à la base égaux à <strong>${baseA}°</strong>. La hauteur [AH] le coupe en deux triangles rectangles égaux. Combien mesure <strong>∠BAH</strong> (en °) ?`, ans: topH, u: '°', exp: `Dans ABH rectangle en H : 90° − ${baseA}° = ${topH}°.` }; })()
                : (() => { const c1 = randInt(4, 11), c2 = randInt(5, 12), totA = c1 * c2; return { q: `Deux triangles rectangles égaux ont pour côtés droits <strong>${c1} cm et ${c2} cm</strong>. Quelle est l’aire TOTALE (en cm²) des deux triangles réunis ?`, ans: totA, u: 'cm²', exp: `2 × (${c1} × ${c2} ÷ 2) = ${c1} × ${c2} = ${totA} cm².` }; })();
              return {
                enonce: sc.q,
                steps: [
                  { q: '1) Quelle propriété des deux triangles égaux utilises-tu ici ?', aide: 'Deux triangles égaux ont mêmes angles et même aire.', kind: 'select', choices: ['Conservation des angles (90° − α) / aires identiques', 'On multiplie par 3'], ans: 'Conservation des angles (90° − α) / aires identiques', exp: 'Les deux triangles étant égaux, leurs mesures d’angles et leurs aires sont identiques.' },
                  { q: `2) Effectue le calcul (en ${sc.u}) :`, aide: 'Calcule avec soin en utilisant les données de l’énoncé.', kind: 'num', ans: String(sc.ans), unit: sc.u, exp: sc.exp }
                ],
                finalQ: `Réponse (en ${sc.u}) :`,
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: sc.u,
                corrLines: [sc.exp],
                finalExp: sc.exp
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Les 3 cas d’égalité & Pièges (4 pts)', kind: 'multi',
            intro: 'Questions de cours et d’analyse.',
            items: [
              { lbl: 'a)', q: 'Quels sont les 3 cas prouvant que deux triangles sont égaux ?', pts: 1.5, kind: 'choice', choices: ['CCC • CAC • ACA', 'AAA • CCC • CCA', 'CCC • AAA • ACA'], ans: 'CCC • CAC • ACA', corr: 'CCC, CAC (angle compris) et ACA.' },
              { lbl: 'b)', q: 'Deux triangles ont leurs angles égaux à 50°, 60° et 70° (sans aucune longueur donnée). Sont-ils obligatoirement égaux ?', pts: 1.25, kind: 'yn', ans: 'non', corr: 'Non : piège AAA (seulement semblables).' },
              { lbl: 'c)', q: 'AB = DE = 5 cm, AC = DF = 7 cm et ∠BAC = ∠EDF = 40°. Sont-ils égaux ?', pts: 1.25, kind: 'yn', ans: 'oui', corr: 'Oui : cas CAC (angle compris entre AB et AC).' }
            ]
          },
          {
            title: 'Exercice 2 • Éléments homologues (4 pts)', kind: 'multi',
            intro: 'ABC et IJK sont égaux avec A ↔ I, B ↔ J et C ↔ K. On donne AB = 5 cm, BC = 7 cm et AC = 9 cm.',
            items: [
              { lbl: 'a)', q: 'Quelle est la longueur du côté IK (en cm) ?', pts: 2, kind: 'num', ans: '9', unit: 'cm', corr: 'A↔I et C↔K → IK = AC = 9 cm.' },
              { lbl: 'b)', q: 'Quel est le périmètre du triangle IJK (en cm) ?', pts: 2, kind: 'num', ans: '21', unit: 'cm', corr: '5 + 7 + 9 = 21 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Somme des angles = 180° (4 pts)', kind: 'multi',
            intro: 'ABC et DEF sont égaux (A↔D, B↔E, C↔F) avec ∠A = 45° et ∠B = 75°.',
            items: [
              { lbl: 'a)', q: 'Calcule ∠C dans ABC (en °) :', pts: 2, kind: 'num', ans: '60', unit: '°', corr: '180 − (45 + 75) = 60°.' },
              { lbl: 'b)', q: 'Déduis-en la mesure de ∠F dans DEF (en °) :', pts: 2, kind: 'num', ans: '60', unit: '°', corr: 'C↔F → ∠F = ∠C = 60°.' }
            ]
          },
          {
            title: 'Exercice 4 • Démonstration dans un parallélogramme (4 pts)', kind: 'multi',
            intro: 'ABCD est un parallélogramme coupé par sa diagonale [AC]. Rédige sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Les triangles ABC et CDA sont-ils toujours égaux ?', pts: 2, kind: 'yn', ans: 'oui', corr: 'Oui : AB = CD, BC = AD et [AC] côté commun (cas CCC).' },
              { lbl: 'b)', q: 'Si ∠B = 115°, combien mesure son angle homologue ∠D (en °) ?', pts: 2, kind: 'num', ans: '115', unit: '°', corr: '∠D = ∠B = 115°.' }
            ]
          },
          {
            title: 'Exercice 5 • Milieu commun (4 pts)', kind: 'multi',
            intro: 'Deux segments [AB] et [CD] se coupent en leur milieu O.',
            items: [
              { lbl: 'a)', q: 'Les triangles OAC et OBD sont-ils égaux ?', pts: 2, kind: 'yn', ans: 'oui', corr: 'Oui : OA = OB, OC = OD et ∠AOC = ∠BOD (opposés par le sommet) → cas CAC.' },
              { lbl: 'b)', q: 'Si AC = 6,5 cm, combien mesure BD (en cm) ?', pts: 2, kind: 'num', ans: '6.5', unit: 'cm', corr: 'Côtés homologues → BD = AC = 6,5 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis géométriques :',
          items: [
            { lbl: '1.', q: 'Deux triangles rectangles égaux ont des côtés droits de 6 cm et 8 cm. Aire TOTALE des deux triangles réunis (en cm²) :', ans: '48', unit: 'cm²', corr: '2 × 24 = 48 cm².' },
            { lbl: '2.', q: 'Dans un triangle isocèle (angles à la base de 65°), combien mesure l’angle au sommet principal (en °) ?', ans: '50', unit: '°', corr: '180 − 2×65 = 50°.' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Cas d’égalité & Pièges (4 pts)', kind: 'multi',
            intro: 'Justifie chaque réponse sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'BC = EF = 9 cm, ∠B = ∠E = 35° et ∠C = ∠F = 80°. Les triangles ABC et DEF sont-ils égaux ?', pts: 1.5, kind: 'yn', ans: 'oui', corr: 'Oui : cas ACA.' },
              { lbl: 'b)', q: 'Deux triangles équilatéraux quelconques sont-ils toujours égaux ?', pts: 1.25, kind: 'yn', ans: 'non', corr: 'Non : piège AAA.' },
              { lbl: 'c)', q: 'Vrai ou Faux : dans le cas CAC, l’angle doit être compris ENTRE les deux côtés égaux.', pts: 1.25, kind: 'vf', ans: 'vrai', corr: 'Vrai.' }
            ]
          },
          {
            title: 'Exercice 2 • Éléments homologues (4 pts)', kind: 'multi',
            intro: 'ABC et MNP sont égaux (A↔M, B↔N, C↔P) avec AB = 4 cm, BC = 6 cm et AC = 7 cm.',
            items: [
              { lbl: 'a)', q: 'Quelle est la longueur du côté NP (en cm) ?', pts: 2, kind: 'num', ans: '6', unit: 'cm', corr: 'NP = BC = 6 cm.' },
              { lbl: 'b)', q: 'Quel est le périmètre de MNP (en cm) ?', pts: 2, kind: 'num', ans: '17', unit: 'cm', corr: '4 + 6 + 7 = 17 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Somme des angles (4 pts)', kind: 'multi',
            intro: 'ABC et MNP sont égaux (A↔M, B↔N, C↔P) avec ∠A = 52° et ∠C = 68°.',
            items: [
              { lbl: 'a)', q: 'Calcule ∠B dans ABC (en °) :', pts: 2, kind: 'num', ans: '60', unit: '°', corr: '180 − (52 + 68) = 60°.' },
              { lbl: 'b)', q: 'Déduis-en ∠N dans MNP (en °) :', pts: 2, kind: 'num', ans: '60', unit: '°', corr: '∠N = ∠B = 60°.' }
            ]
          },
          {
            title: 'Exercice 4 • Diagonale d’un losange (4 pts)', kind: 'multi',
            intro: 'ABCD est un losange coupé par sa diagonale [BD].',
            items: [
              { lbl: 'a)', q: 'Les triangles ABD et CBD sont-ils égaux ?', pts: 2, kind: 'yn', ans: 'oui', corr: 'Oui : 4 côtés égaux + [BD] commun (cas CCC).' },
              { lbl: 'b)', q: 'Si l’aire de ABD vaut 18 cm², quelle est l’aire TOTALE du losange ABCD (en cm²) ?', pts: 2, kind: 'num', ans: '36', unit: 'cm²', corr: '2 × 18 = 36 cm².' }
            ]
          },
          {
            title: 'Exercice 5 • Hauteur d’un triangle isocèle (4 pts)', kind: 'multi',
            intro: 'ABC est isocèle en A (AB = AC) avec ∠B = 70°. La hauteur [AH] le partage en deux triangles rectangles égaux ABH et ACH.',
            items: [
              { lbl: 'a)', q: 'Combien mesure l’angle ∠BAH (en °) ?', pts: 2, kind: 'num', ans: '20', unit: '°', corr: '90° − 70° = 20°.' },
              { lbl: 'b)', q: 'Déduis-en la mesure totale de ∠BAC (en °) :', pts: 2, kind: 'num', ans: '40', unit: '°', corr: '2 × 20° = 40° (et 40 + 70 + 70 = 180° ✓).' }
            ]
          }
        ],
        defi: {
          intro: 'Défis :',
          items: [
            { lbl: '1.', q: 'Combien de triangles équilatéraux égaux composent un hexagone régulier découpé depuis son centre O ?', ans: '6', unit: '', corr: '6 triangles équilatéraux égaux.' },
            { lbl: '2.', q: 'Deux triangles égaux ont chacun une aire de 14 cm². Quelle est l’aire de l’autre si on le fait tourner de 90° (en cm²) ?', ans: '14', unit: 'cm²', corr: '14 cm².' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 2. CHAPITRE 16 : NOTION DE FONCTION (APPROFONDI ★★)
   *    5 parties • 10 sous-compétences • 4 sections cours • D.S. A/B (14 items / 20 pts)
   * ======================================================================== */
  DATA['notion-fonction'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Une fonction f associe à chaque nombre x (antécédent) un UNIQUE nombre f(x) (son image). Image → remplacer x (haut→bas en tableau, horizontal→vertical sur graphique). Antécédent → résoudre f(x) = y (bas→haut, vertical→horizontal).',
    piege: '1) Ne JAMAIS confondre « calculer l’image de 4 » (f(4)) et « chercher un antécédent de 4 » (résoudre f(x) = 4) ! 2) Un nombre x n’a qu’UNE seule image, mais un nombre y peut avoir 0, 1 ou PLUSIEURS antécédents (ex : pour x², 9 a deux antécédents : 3 et −3).',
    coursSections: [
      {
        title: '1. Définition, Notation & Vocabulaire',
        boxTitle: 'Processus de calcul : f : x ↦ f(x)',
        boxHtml: 'Si <strong>f(3) = 7</strong>, on peut dire indifféremment :<br>• l’<strong>image</strong> de 3 par f est 7 ;<br>• 3 est un <strong>antécédent</strong> de 7 par f ;<br>• le point de coordonnées <strong>(3 ; 7)</strong> appartient à la courbe représentative de f.',
        remarques: [
          'Un nombre x possède au plus <strong>une seule image</strong> (on dit « L’image de x »).',
          'Un nombre y peut posséder <strong>0, 1 ou plusieurs antécédents</strong> (on dit « UN antécédent »).'
        ],
        counterEx: 'Pour g(x) = x², g(3) = 9 ET g(−3) = 9 : le nombre 9 a DEUX antécédents (3 et −3), tandis que −4 n’a AUCUN antécédent (un carré est toujours ≥ 0).'
      },
      {
        title: '2. Calculer une image & Chercher un antécédent par formule',
        boxTitle: 'Les 2 gestes algébriques',
        boxHtml: '• <strong>Image de a :</strong> on remplace x par <em>a</em> dans la formule (avec parenthèses si a &lt; 0 !).<br>• <strong>Antécédent de b :</strong> on résout l’équation <strong>f(x) = b</strong>.',
        seyesTitle: 'Exemples avec f(x) = 3x − 5 et g(x) = x² + 2',
        seyesLines: [
          'Image de −2 par f : f(−2) = 3 × (−2) − 5 = −6 − 5 = −11.',
          'Image de −3 par g : g(−3) = (−3)² + 2 = 9 + 2 = 11   (attention aux parenthèses !).',
          'Antécédent de 10 par f : 3x − 5 = 10 → 3x = 15 → x = 5.'
        ],
        calcMethod: 'Sur Casio fx-92 Collège : menu <strong>Tableau</strong> → saisis <code>f(x) = 3x − 5</code> → choisis Début, Fin et Pas → la calculatrice génère automatiquement tout le tableau de valeurs !'
      },
      {
        title: '3. Lire dans un tableau de valeurs',
        boxTitle: 'Sens de lecture',
        boxHtml: '1ʳᵉ ligne : les <strong>x</strong> (antécédents) • 2ᵉ ligne : les <strong>f(x)</strong> (images).<br>• Image : <strong>HAUT → BAS</strong> &nbsp;•&nbsp; Antécédent : <strong>BAS → HAUT</strong>.',
        tableHtml: `<table><tr><th>x</th><td>−3</td><td>−1</td><td>0</td><td>2</td><td>3</td></tr><tr><th>g(x) = x² + 2</th><td>11</td><td>3</td><td>2</td><td>6</td><td>11</td></tr></table>`,
        seyesTitle: 'Lectures sur ce tableau',
        seyesLines: ['g(−1) = 3 (image de −1).', 'Les antécédents de 11 dans ce tableau sont −3 et 3.']
      },
      {
        title: '4. Lecture graphique dans un repère',
        boxTitle: 'Astuce mémo infaillible',
        boxHtml: '• <strong>A comme Antécédent → Abscisse</strong> (axe horizontal).<br>• <strong>I comme Image → Ordonnée</strong> (axe vertical).<br>La courbe regroupe tous les points <strong>(x ; f(x))</strong>.',
        trap: 'Regarde toujours sur quel axe tu pars avant de tracer tes pointillés vers la courbe !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Vocabulaire f(a) = b',
        desc: 'Traduire une égalité f(a) = b et distinguer unicité de l’image / antécédents.',
        retenir: 'Dans f(a) = b : a = antécédent (entrée), b = image (sortie).',
        subSkills: [
          {
            id: 's1', label: '1. Traduire f(a) = b',
            gen: () => {
              const a = randInt(-8, 9) || 3; let b = randInt(-9, 14); while (b === a) b = randInt(-9, 14);
              const good = `L’image de ${fmtS(a)} est ${fmtS(b)} (et ${fmtS(a)} est un antécédent de ${fmtS(b)})`;
              const w1 = `L’image de ${fmtS(b)} est ${fmtS(a)}`;
              const w2 = `${fmtS(b)} est un antécédent de ${fmtS(a)}`;
              const choices = [good, w1, w2].sort(() => Math.random() - 0.5);
              return {
                enonce: `On sait que <strong>f(${fmtS(a)}) = ${fmtS(b)}</strong>.`,
                steps: [
                  { q: `1) Dans f(${fmtS(a)}) = ${fmtS(b)}, quel nombre est l’IMAGE (la sortie) ?`, aide: 'L’image est toujours le résultat situé après le signe =.', kind: 'num', ans: String(b), displayAns: fmtS(b), exp: `L’image est <strong>${fmtS(b)}</strong> (et ${fmtS(a)} est un antécédent).` },
                  { q: '2) Choisis donc la phrase exacte :', aide: 'Vérifie que l’image et l’antécédent ne sont pas inversés !', kind: 'select', choices, ans: good, exp: `<strong>${good}</strong>.` }
                ],
                finalQ: `Traduction de f(${fmtS(a)}) = ${fmtS(b)} :`,
                finalKind: 'select', finalChoices: choices, finalAns: good,
                corrLines: [`f(${fmtS(a)}) = ${fmtS(b)} signifie :`, `• L’image de ${fmtS(a)} par f est ${fmtS(b)}.`, `• ${fmtS(a)} est un antécédent de ${fmtS(b)} par f.`],
                finalExp: `<strong>${good}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Unicité (Vrai/Faux)',
            gen: () => {
              const it = pick([
                { q: 'Un nombre x peut-il avoir DEUX images différentes par une même fonction ?', ans: 'Non', why: 'Non : par définition, chaque nombre a au plus UNE seule image.' },
                { q: 'Un nombre y peut-il avoir DEUX antécédents différents (ex : f(x) = x² pour y = 9) ?', ans: 'Oui', why: 'Oui : 3 et −3 sont deux antécédents de 9 par x².' },
                { q: 'Si le point (4 ; 9) est sur la courbe de f, alors f(4) = 9.', ans: 'Oui', why: 'Oui : un point de la courbe a pour coordonnées (x ; f(x)).' }
              ]);
              return {
                enonce: `<strong>${it.q}</strong>`,
                steps: [
                  { q: '1) Rappel de cours : combien d’images au maximum possède un nombre x par une fonction ?', aide: 'Une machine à fonction renvoie une sortie UNIQUE pour chaque entrée x.', kind: 'select', choices: ['Au plus UNE seule image', 'Plusieurs images possibles'], ans: 'Au plus UNE seule image', exp: 'Chaque x a une image UNIQUE (mais un y peut avoir 0, 1 ou plusieurs antécédents).' },
                  { q: '2) Conclus pour l’affirmation proposée : Oui ou Non ?', aide: 'Applique ce principe de cours.', kind: 'select', choices: ['Oui', 'Non'], ans: it.ans, exp: it.why }
                ],
                finalQ: 'Oui ou Non ?',
                finalKind: 'select', finalChoices: ['Oui', 'Non'], finalAns: it.ans,
                corrLines: [`Réponse : ${it.ans}.`, it.why],
                finalExp: it.why
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Calculer une image f(x)',
        desc: 'Formules affines ax + b et formules quadratiques avec x² (négatifs).',
        retenir: 'Toujours mettre des parenthèses autour d’un x négatif : (−3)² = +9 !',
        subSkills: [
          {
            id: 's1', label: '1. Fonction affine ax + b',
            gen: () => {
              const a = (Math.random() < 0.35 ? -1 : 1) * randInt(2, 6), b = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 9), x = randInt(-5, 7) || 3;
              const ax = a * x, ans = ax + b;
              const expr = `${fmtS(a)}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}`;
              return {
                enonce: `Soit <strong>f(x) = ${expr}</strong>. Calcule <strong>f(${fmtS(x)})</strong>.`,
                steps: [
                  { q: `Calcule ${fmtS(a)} × (${fmtS(x)}) :`, aide: 'Règle des signes.', kind: 'num', ans: String(ax), exp: `${fmtS(ax)}.` },
                  { q: `Termine : ${fmtS(ax)} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} :`, aide: `Ajoute ${fmtS(b)}.`, kind: 'num', ans: String(ans), exp: `f(${fmtS(x)}) = <strong>${fmtS(ans)}</strong>.` }
                ],
                finalQ: `f(${fmtS(x)}) =`,
                finalKind: 'num', finalAns: String(ans),
                corrLines: [`f(x) = ${expr}`, `f(${fmtS(x)}) = ${fmtS(a)} × (${fmtS(x)}) ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}`, `f(${fmtS(x)}) = ${fmtS(ax)} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${fmtS(ans)}.`],
                finalExp: `f(${fmtS(x)}) = <strong>${fmtS(ans)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Fonction avec x² (négatifs)',
            gen: () => {
              const ca = pick([1, 2]), cb = (Math.random() < 0.45 ? -1 : 1) * randInt(1, 7), cx = -randInt(2, 5);
              const sq = cx * cx, ans = ca * sq + cb, trap = -ca * sq + cb;
              const expr = `${ca === 1 ? '' : ca}x² ${cb >= 0 ? '+ ' + cb : '− ' + Math.abs(cb)}`;
              const sc = { expr, x: cx, sq, ans, trap };
              return {
                enonce: `Soit <strong>g(x) = ${sc.expr}</strong>. Calcule l’image de <strong>${fmtS(sc.x)}</strong>.`,
                steps: [
                  { q: `Calcule d’abord (${fmtS(sc.x)})² (attention aux parenthèses !) :`, aide: `(${fmtS(sc.x)}) × (${fmtS(sc.x)}) est POSITIF !`, kind: 'num', ans: String(sc.sq), exp: `(${fmtS(sc.x)})² = <strong>+${sc.sq}</strong>.` },
                  { q: `Déduis-en g(${fmtS(sc.x)}) :`, aide: `Remplace x² par ${sc.sq} dans ${sc.expr}.`, kind: 'num', ans: String(sc.ans), exp: `g(${fmtS(sc.x)}) = <strong>${sc.ans}</strong>.` }
                ],
                finalQ: `g(${fmtS(sc.x)}) =`,
                finalKind: 'num', finalAns: String(sc.ans),
                finalTraps: [{ match: String(sc.trap), msg: `⚠️ Parenthèses oubliées ! (${fmtS(sc.x)})² = +${sc.sq} (et non −${sc.sq}) !` }],
                corrLines: [`g(x) = ${sc.expr}`, `On remplace x par (${fmtS(sc.x)}) avec des parenthèses : (${fmtS(sc.x)})² = +${sc.sq}.`, `g(${fmtS(sc.x)}) = ${sc.ans}.`],
                finalExp: `(${fmtS(sc.x)})² = ${sc.sq} → g(${fmtS(sc.x)}) = <strong>${sc.ans}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Tableau de valeurs',
        desc: 'Lire une image (haut→bas) ou tous les antécédents (bas→haut).',
        retenir: 'Image = haut → bas • Antécédents = bas → haut (il peut y en avoir plusieurs !).',
        subSkills: [
          {
            id: 's1', label: '1. Lire une image',
            gen: () => {
              const xs = [-2, 0, 2, 4], ys = Array.from({ length: 4 }, () => randInt(-4, 12));
              const i = pick([0, 1, 2, 3]);
              const tbl = `<div class="pds-course-tbl"><table><tr><th>x</th>${xs.map(v => `<td><strong>${fmtS(v)}</strong></td>`).join('')}</tr><tr><th>f(x)</th>${ys.map(v => `<td>${fmtS(v)}</td>`).join('')}</tr></table></div>`;
              return {
                enonce: `Tableau de f :${tbl}Quelle est l’<strong>image de ${fmtS(xs[i])}</strong> ?`,
                steps: [
                  { q: '1) Dans quel sens lit-on un tableau de valeurs pour trouver une IMAGE ?', aide: 'Les x (antécédents) sont en haut ; les f(x) (images) sont en bas.', kind: 'select', choices: ['De haut en bas (x → f(x))', 'De bas en haut (f(x) → x)'], ans: 'De haut en bas (x → f(x))', exp: 'Pour une image, on repère x en haut puis on lit f(x) en bas.' },
                  { q: `2) Lis l’image f(${fmtS(xs[i])}) dans la ligne du bas :`, aide: `Regarde la case sous x = ${fmtS(xs[i])}.`, kind: 'num', ans: String(ys[i]), displayAns: fmtS(ys[i]), exp: `f(${fmtS(xs[i])}) = <strong>${fmtS(ys[i])}</strong>.` }
                ],
                finalQ: `f(${fmtS(xs[i])}) =`,
                finalKind: 'num', finalAns: String(ys[i]),
                corrLines: [`Dans la colonne x = ${fmtS(xs[i])}, la ligne f(x) indique ${fmtS(ys[i])}.`, `Donc f(${fmtS(xs[i])}) = ${fmtS(ys[i])}.`],
                finalExp: `<strong>${fmtS(ys[i])}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Lire plusieurs antécédents',
            gen: () => {
              const sc = pick([
                { xs: [-3, -1, 0, 1, 3], ys: [11, 3, 2, 3, 11], target: 11, ants: [-3, 3] },
                { xs: [-2, -1, 0, 1, 2], ys: [4, 1, 0, 1, 4], target: 4, ants: [-2, 2] },
                { xs: [-2, 0, 2, 3, 5], ys: [6, 2, 5, 2, 8], target: 2, ants: [0, 3] }
              ]);
              const tbl = `<div class="pds-course-tbl"><table><tr><th>x</th>${sc.xs.map(v => `<td><strong>${fmtS(v)}</strong></td>`).join('')}</tr><tr><th>f(x)</th>${sc.ys.map(v => `<td>${fmtS(v)}</td>`).join('')}</tr></table></div>`;
              return {
                enonce: `Tableau de f :${tbl}Quels sont <strong>tous les antécédents de ${sc.target}</strong> dans ce tableau (séparés par ; ) ?`,
                steps: [
                  { q: '1) Dans quel sens lit-on un tableau pour trouver des ANTÉCÉDENTS ?', aide: 'On cherche la valeur donnée dans la ligne f(x) (en bas) puis on remonte.', kind: 'select', choices: ['De bas en haut (f(x) → x)', 'De haut en bas (x → f(x))'], ans: 'De bas en haut (f(x) → x)', exp: 'On cherche en bas (ligne f(x)) et on remonte vers x (en haut).' },
                  { q: `2) Écris TOUS les antécédents de ${sc.target} présents dans le tableau (séparés par ; ) :`, aide: 'Repère les deux colonnes où la ligne du bas vaut ' + sc.target + '.', kind: 'list', ans: sc.ants, displayAns: sc.ants.join(' ; '), placeholder: 'Ex : -3 ; 3', exp: `Antécédents de ${sc.target} : <strong>${sc.ants.join(' ; ')}</strong>.` }
                ],
                finalQ: `Antécédents de ${sc.target} (séparés par ; ) :`,
                finalKind: 'list', finalAns: sc.ants, finalPlaceholder: 'Ex : -3 ; 3',
                corrLines: [`On cherche ${sc.target} dans la ligne f(x) (en bas) et on remonte à x :`, `Les antécédents de ${sc.target} sont ${sc.ants.join(' et ')}.`],
                finalExp: `<strong>${sc.ants.join(' ; ')}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Lecture graphique (SVG)',
        desc: 'Lire une image (horizontal→vertical) et un antécédent (vertical→horizontal).',
        retenir: 'A comme Antécédent → Abscisse (horizontal) • I comme Image → Ordonnée (vertical).',
        subSkills: [
          {
            id: 's1', label: '1. Lire une image f(x)',
            gen: () => {
              const pts = pick([[[0, 1], [1, 3], [2, 4], [3, 2], [4, 5], [5, 0]], [[0, 2], [1, 4], [2, 1], [3, 5], [4, 3], [5, 0]]]);
              const pt = pick(pts.slice(1, 5));
              return {
                enonce: `Sur la courbe ci-dessous, lis l’<strong>image de ${pt[0]}</strong> : f(${pt[0]}).`,
                svg: svgFuncCurve(pts),
                steps: [
                  { q: `1) Pour lire l’image f(${pt[0]}), sur quel axe places-tu d’abord ${pt[0]} ?`, aide: 'Astuce mémo : A comme Antécédent → Abscisse (horizontal).', kind: 'select', choices: ['Axe horizontal (abscisses)', 'Axe vertical (ordonnées)'], ans: 'Axe horizontal (abscisses)', exp: `On part de x = ${pt[0]} sur l’axe horizontal.` },
                  { q: `2) Rejoins la courbe et lis l’ordonnée f(${pt[0]}) sur l’axe vertical :`, aide: `Lis la hauteur du point d’abscisse ${pt[0]}.`, kind: 'num', ans: String(pt[1]), exp: `Point (${pt[0]} ; ${pt[1]}) → f(${pt[0]}) = <strong>${pt[1]}</strong>.` }
                ],
                finalQ: `f(${pt[0]}) =`,
                finalKind: 'num', finalAns: String(pt[1]),
                corrLines: [`Le point de la courbe d’abscisse ${pt[0]} a pour ordonnée ${pt[1]}.`, `Donc f(${pt[0]}) = ${pt[1]}.`],
                finalExp: `<strong>f(${pt[0]}) = ${pt[1]}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Lire un antécédent',
            gen: () => {
              const pts = [[0, 1], [1, 3], [2, 4], [3, 2], [4, 5], [5, 0]];
              const pt = pick([[1, 3], [2, 4], [3, 2], [4, 5]]);
              return {
                enonce: `Sur la courbe ci-dessous, lis l’<strong>antécédent de ${pt[1]}</strong> par f.`,
                svg: svgFuncCurve(pts),
                steps: [
                  { q: 'Sur quel axe démarres-tu pour chercher un antécédent ?', aide: 'On connaît la hauteur f(x) = ' + pt[1] + ' sur l’axe vertical.', kind: 'select', choices: ['Axe vertical (ordonnées)', 'Axe horizontal (abscisses)'], ans: 'Axe vertical (ordonnées)', exp: `On part de ${pt[1]} sur l’axe vertical.` },
                  { q: `Rejoins la courbe puis descends lire l’abscisse x :`, aide: `Quel point rouge est à la hauteur ${pt[1]} ?`, kind: 'num', ans: String(pt[0]), exp: `Antécédent de ${pt[1]} = <strong>${pt[0]}</strong>.` }
                ],
                finalQ: `Antécédent de ${pt[1]} :`,
                finalKind: 'num', finalAns: String(pt[0]),
                corrLines: [`On part de ${pt[1]} sur l’axe vertical (ordonnées) jusqu’à la courbe.`, `On lit l’abscisse correspondante sur l’axe horizontal : x = ${pt[0]}.`],
                finalExp: `Point (${pt[0]} ; ${pt[1]}) → antécédent = <strong>${pt[0]}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 1, title: '5. Antécédent par équation & Tarifs',
        desc: 'Résoudre f(x) = y et exploiter une fonction de tarification.',
        retenir: 'Antécédent de y ⇔ résoudre l’équation f(x) = y.',
        subSkills: [
          {
            id: 's1', label: '1. Résoudre f(x) = y',
            gen: () => {
              const a = randInt(2, 6), b = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 9), x = randInt(-4, 8) || 3;
              const y = a * x + b;
              const expr = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}`;
              return {
                enonce: `Soit <strong>f(x) = ${expr}</strong>. Trouve l’<strong>antécédent de ${fmtS(y)}</strong> par f.`,
                steps: [
                  { q: `On résout ${expr} = ${fmtS(y)}. Que vaut ${a}x ?`, aide: `Calcule ${fmtS(y)} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)}.`, kind: 'num', ans: String(y - b), exp: `${a}x = <strong>${fmtS(y - b)}</strong>.` },
                  { q: `Divise par ${a} pour trouver x :`, aide: `${fmtS(y - b)} ÷ ${a}.`, kind: 'num', ans: String(x), exp: `Antécédent = <strong>${fmtS(x)}</strong>.` }
                ],
                finalQ: `Antécédent de ${fmtS(y)} :`,
                finalKind: 'num', finalAns: String(x),
                finalTraps: [{ match: String(a * y + b), msg: `⚠️ Tu as calculé l’IMAGE f(${fmtS(y)}) au lieu de résoudre f(x) = ${fmtS(y)} !` }],
                corrLines: [`Chercher l’antécédent de ${fmtS(y)}, c’est résoudre f(x) = ${fmtS(y)} :`, `${expr} = ${fmtS(y)}`, `${a}x = ${fmtS(y - b)}`, `x = ${fr(fmtS(y - b), a)} = ${fmtS(x)}.`],
                finalExp: `${expr} = ${fmtS(y)} → <strong>x = ${fmtS(x)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Fonction de tarif',
            gen: () => {
              const hasFix = Math.random() < 0.6;
              const sc = hasFix
                ? (() => { const fix = randInt(8, 25), unit = randInt(3, 7), x = randInt(4, 12), tot = unit * x + fix; return { q: `Une salle de sport demande <strong>${fix} € d’inscription + ${unit} € par séance</strong> : f(x) = ${unit}x + ${fix}. Pour <strong>${tot} €</strong>, combien de séances peut-on faire ?`, ans: x, u: 'séances', exp: `${unit}x + ${fix} = ${tot} → ${unit}x = ${tot - fix} → ${x} séances.` }; })()
                : (() => { const unit = randInt(6, 12), x = randInt(4, 12), tot = unit * x; return { q: `Un cinéma vend la place <strong>${unit} €</strong> : p(x) = ${unit}x. Quel est l’antécédent de <strong>${tot}</strong> ?`, ans: x, u: 'places', exp: `${unit}x = ${tot} → x = ${x} places.` }; })();
              return {
                enonce: sc.q,
                steps: [
                  { q: '1) Cherche-t-on une IMAGE (calcul direct) ou un ANTÉCÉDENT (résoudre f(x) = prix) ?', aide: 'On connaît le prix total (la sortie) et on cherche le nombre de séances/places x (l’entrée).', kind: 'select', choices: ['Un antécédent (résoudre f(x) = prix)', 'Une image (calcul direct)'], ans: 'Un antécédent (résoudre f(x) = prix)', exp: 'On connaît la sortie et on cherche l’entrée x : on résout une équation.' },
                  { q: '2) Résous l’équation pour trouver x :', aide: 'Isole x en divisant à la fin.', kind: 'num', ans: String(sc.ans), exp: sc.exp }
                ],
                finalQ: 'Nombre cherché :',
                finalKind: 'num', finalAns: String(sc.ans),
                corrLines: [sc.exp],
                finalExp: sc.exp
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Vocabulaire & Unicité (3 pts)', kind: 'multi',
            intro: 'Questions de cours sur la notion de fonction.',
            items: [
              { lbl: 'a)', q: 'On sait que f(3) = 7. Quelle phrase est exacte ?', pts: 1.5, kind: 'choice', choices: ['L’image de 3 est 7', 'L’image de 7 est 3', 'L’antécédent de 3 est 7'], ans: 'L’image de 3 est 7', corr: 'f(3) = 7 → image de 3 = 7.' },
              { lbl: 'b)', q: 'Vrai ou Faux : un nombre peut avoir DEUX antécédents différents par une même fonction.', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai (ex : 3 et −3 pour x² = 9).' }
            ]
          },
          {
            title: 'Exercice 2 • Calculs d’images avec f(x) = 3x − 5 (4 pts)', kind: 'multi',
            intro: 'Rédige chaque calcul sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Calcule f(4) :', pts: 2, kind: 'num', ans: '7', corr: '3×4 − 5 = 7.' },
              { lbl: 'b)', q: 'Calcule f(−2) :', pts: 2, kind: 'num', ans: '-11', corr: '3×(−2) − 5 = −6 − 5 = −11.' }
            ]
          },
          {
            title: 'Exercice 3 • Fonction avec carré g(x) = x² + 2 (4 pts)', kind: 'multi',
            intro: 'Attention aux parenthèses pour les négatifs !',
            items: [
              { lbl: 'a)', q: 'Calcule g(−3) :', pts: 2, kind: 'num', ans: '11', corr: '(−3)² + 2 = 9 + 2 = 11.' },
              { lbl: 'b)', q: 'Donne TOUS les antécédents de 11 par g (séparés par ; ) :', pts: 2, kind: 'list', ans: [-3, 3], placeholder: 'Ex : -3 ; 3', corr: 'x² = 9 → −3 et 3.' }
            ]
          },
          {
            title: 'Exercice 4 • Antécédents par équation avec f(x) = 3x − 5 (5 pts)', kind: 'multi',
            intro: 'Résous f(x) = y sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Antécédent de 10 par f :', pts: 2.5, kind: 'num', ans: '5', corr: '3x − 5 = 10 → 3x = 15 → x = 5.' },
              { lbl: 'b)', q: 'Antécédent de −8 par f :', pts: 2.5, kind: 'num', ans: '-1', corr: '3x − 5 = −8 → 3x = −3 → x = −1.' }
            ]
          },
          {
            title: 'Exercice 5 • Tarif de cinéma p(x) = 8x (4 pts)', kind: 'multi',
            intro: 'Une place coûte 8 € ; on note p(x) = 8x le prix de x places.',
            items: [
              { lbl: 'a)', q: 'Calcule l’image de 6 par p (en €) :', pts: 2, kind: 'num', ans: '48', unit: '€', corr: 'p(6) = 8 × 6 = 48 €.' },
              { lbl: 'b)', q: 'Quel est l’antécédent de 56 par p ?', pts: 2, kind: 'num', ans: '7', unit: 'places', corr: '8x = 56 → x = 7 places.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis fonctions :',
          items: [
            { lbl: '1.', q: 'Soit h(x) = 2(x + 3) − 1. Quel est l’antécédent de 17 par h ?', ans: '6', unit: '', corr: '2x + 5 = 17 → x = 6.' },
            { lbl: '2.', q: 'Pour g(x) = x² + 2, combien d’antécédents possède le nombre 0 (pense au signe de x² + 2) ?', ans: '0', unit: '', corr: 'x² + 2 ≥ 2 > 0 : aucun antécédent (0).' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Vocabulaire & Unicité (3 pts)', kind: 'multi',
            intro: 'Questions de cours.',
            items: [
              { lbl: 'a)', q: 'On sait que f(−2) = 5. Quelle phrase est exacte ?', pts: 1.5, kind: 'choice', choices: ['−2 est un antécédent de 5', '5 est un antécédent de −2', 'L’image de 5 est −2'], ans: '−2 est un antécédent de 5', corr: '−2 est un antécédent de 5.' },
              { lbl: 'b)', q: 'Vrai ou Faux : un nombre x peut avoir DEUX images différentes par une même fonction.', pts: 1.5, kind: 'vf', ans: 'faux', corr: 'Faux : l’image est toujours unique.' }
            ]
          },
          {
            title: 'Exercice 2 • Calculs d’images avec f(x) = 4x + 3 (4 pts)', kind: 'multi',
            intro: 'Rédige chaque calcul.',
            items: [
              { lbl: 'a)', q: 'Calcule f(5) :', pts: 2, kind: 'num', ans: '23', corr: '4×5 + 3 = 23.' },
              { lbl: 'b)', q: 'Calcule f(−3) :', pts: 2, kind: 'num', ans: '-9', corr: '4×(−3) + 3 = −12 + 3 = −9.' }
            ]
          },
          {
            title: 'Exercice 3 • Fonction avec carré g(x) = 2x² − 1 (4 pts)', kind: 'multi',
            intro: 'Surveille les signes !',
            items: [
              { lbl: 'a)', q: 'Calcule g(−2) :', pts: 2, kind: 'num', ans: '7', corr: '2×(−2)² − 1 = 8 − 1 = 7.' },
              { lbl: 'b)', q: 'Calcule g(0) :', pts: 2, kind: 'num', ans: '-1', corr: '2×0 − 1 = −1.' }
            ]
          },
          {
            title: 'Exercice 4 • Antécédents avec f(x) = 4x + 3 (5 pts)', kind: 'multi',
            intro: 'Résous chaque équation sur ta copie.',
            items: [
              { lbl: 'a)', q: 'Antécédent de 31 par f :', pts: 2.5, kind: 'num', ans: '7', corr: '4x + 3 = 31 → 4x = 28 → x = 7.' },
              { lbl: 'b)', q: 'Antécédent de −5 par f :', pts: 2.5, kind: 'num', ans: '-2', corr: '4x + 3 = −5 → 4x = −8 → x = −2.' }
            ]
          },
          {
            title: 'Exercice 5 • Abonnement sport f(x) = 3x + 12 (4 pts)', kind: 'multi',
            intro: '12 € d’inscription puis 3 € par séance.',
            items: [
              { lbl: 'a)', q: 'Prix pour 6 séances (en €) :', pts: 2, kind: 'num', ans: '30', unit: '€', corr: '3×6 + 12 = 30 €.' },
              { lbl: 'b)', q: 'Combien de séances peut-on faire avec 42 € ?', pts: 2, kind: 'num', ans: '10', unit: 'places', corr: '3x + 12 = 42 → 3x = 30 → 10 séances.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis fonctions :',
          items: [
            { lbl: '1.', q: 'Pour f(x) = x² − 4, quels sont TOUS les antécédents de 0 (séparés par ; ) ?', kind: 'list', ans: [-2, 2], corr: 'x² = 4 → −2 et 2.' },
            { lbl: '2.', q: 'Si le point A(5 ; 13) appartient à la courbe de f(x) = 2x + b, quelle est la valeur de b ?', ans: '3', unit: '', corr: '2×5 + b = 13 → b = 3.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 3. CHAPITRE 17 : MILIEUX & CERCLE CIRCONSCRIT (APPROFONDI ★★)
   *    5 parties • 8 sous-compétences • 4 sections cours • D.S. A/B (12 items / 20 pts)
   * ======================================================================== */
  DATA['milieux-cercle-circonscrit'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Droite des milieux : I milieu de [AB], J milieu de [AC] ⇒ (IJ)//(BC) et IJ = BC ÷ 2. Triangle ABC rectangle en A ⇒ centre du cercle circonscrit = milieu O de l’hypoténuse [BC], et OA = OB = OC = BC ÷ 2. Réciproque : A sur le cercle de diamètre [BC] ⇒ ABC rectangle en A.',
    piege: '1) Le RAYON vaut la MOITIÉ de l’hypoténuse (ne pas confondre rayon et diamètre !). 2) Pour la droite des milieux, il faut vérifier que les DEUX points sont des milieux. 3) La réciproque exige un DIAMÈTRE (passant par le centre O), pas une simple corde !',
    coursSections: [
      {
        title: '1. Théorème de la droite des milieux',
        boxTitle: 'Propriétés (Milieux de deux côtés d’un triangle)',
        boxHtml: 'Dans un triangle ABC, si <strong>I est le milieu de [AB]</strong> et <strong>J est le milieu de [AC]</strong>, alors :<br>• la droite <strong>(IJ) est parallèle à (BC)</strong> ;<br>• la longueur <strong>IJ = BC ÷ 2</strong> (et réciproquement <strong>BC = 2 × IJ</strong>).',
        seyesTitle: 'Conséquence (Triangle des milieux IJK)',
        seyesLines: [
          'Si I, J et K sont les milieux des 3 côtés de ABC : chaque côté de IJK vaut la moitié du côté opposé.',
          'Donc Périmètre(IJK) = Périmètre(ABC) ÷ 2 !'
        ],
        counterEx: 'Si seul I est milieu de [AB] et J est un point quelconque de [AC], (IJ) n’est PAS parallèle à (BC) !'
      },
      {
        title: '2. Cercle circonscrit à un triangle rectangle & Médiane',
        boxTitle: 'Propriétés directes (Triangle rectangle → Cercle)',
        boxHtml: 'Si un triangle <strong>ABC est rectangle en A</strong>, alors :<br>• le <strong>centre O</strong> de son cercle circonscrit est le <strong>milieu de son hypoténuse [BC]</strong> ;<br>• le <strong>rayon</strong> vaut <strong>R = BC ÷ 2</strong> ;<br>• la médiane issue de l’angle droit vérifie <strong>OA = OB = OC = BC ÷ 2</strong>.',
        brevetModel: '« Le triangle ABC est rectangle en A et O est le milieu de son hypoténuse [BC]. Or le centre du cercle circonscrit à un triangle rectangle est le milieu de son hypoténuse, donc OA = OB = OC = BC ÷ 2 = <strong>5 cm</strong>. »'
      },
      {
        title: '3. Réciproque (Cercle de diamètre [BC] → Angle droit)',
        boxTitle: 'Deux façons de prouver un angle droit sans Pythagore',
        boxHtml: '• <strong>Par le cercle :</strong> si A appartient au cercle de <strong>diamètre [BC]</strong> (A ≠ B, A ≠ C), alors <strong>ABC est rectangle en A</strong> (∠BAC = 90°).<br>• <strong>Par la médiane :</strong> si O est le milieu de [BC] et <strong>OA = OB = OC</strong>, alors <strong>ABC est rectangle en A</strong>.',
        remarques: ['<strong>Points cocycliques :</strong> si deux triangles rectangles ABC (en A) et DBC (en D) partagent la même hypoténuse [BC], alors les 4 points A, B, C et D sont sur le MÊME cercle de diamètre [BC] !']
      },
      {
        title: '4. Enchaînement type Brevet (Cercle + Pythagore)',
        boxTitle: 'Méthode en 2 temps',
        boxHtml: '1) Utiliser la <strong>réciproque du cercle circonscrit</strong> pour prouver que ABC est rectangle en A.<br>2) Appliquer ensuite le <strong>théorème de Pythagore</strong> (ou le cosinus) dans ce triangle rectangle !',
        seyesTitle: 'Exemple',
        seyesLines: [
          'A sur le cercle de diamètre [BC] = 10 cm, AB = 6 cm → ABC est rectangle en A.',
          'Par Pythagore : AC = √(10² − 6²) = √64 = 8 cm.'
        ]
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Droite des milieux (÷ 2 / × 2)',
        desc: 'Calculer IJ depuis BC, ou retrouver BC depuis IJ.',
        retenir: 'IJ = BC ÷ 2 et BC = 2 × IJ.',
        subSkills: [
          {
            id: 's1', label: '1. Calculer IJ (÷ 2)',
            gen: () => {
              const bc = randInt(5, 25), ij = bc / 2;
              return {
                enonce: `Dans ABC, I est le milieu de [AB] et J le milieu de [AC]. On donne <strong>BC = ${bc} cm</strong>. Calcule <strong>IJ</strong>.`,
                svg: svgCercleRect(`BC = ${bc} cm`, 'IJ = ?', true),
                steps: [
                  { q: '1) I est le milieu de [AB] et J le milieu de [AC]. Que vaut IJ par rapport à BC ?', aide: 'Théorème de la droite des milieux.', kind: 'select', choices: ['IJ = BC ÷ 2', 'IJ = BC × 2', 'IJ = BC ÷ 3'], ans: 'IJ = BC ÷ 2', exp: 'Le segment joignant les milieux de deux côtés mesure la moitié du 3ᵉ côté.' },
                  { q: `2) Calcule IJ = ${bc} ÷ 2 (en cm) :`, aide: `Moitié de ${bc}.`, kind: 'num', ans: String(ij), displayAns: fmtFr(ij), unit: 'cm', exp: `IJ = <strong>${fmtFr(ij)} cm</strong>.` }
                ],
                finalQ: 'Longueur IJ (en cm) :',
                finalKind: 'num', finalAns: String(ij), finalUnit: 'cm',
                corrLines: ['Dans le triangle ABC, I est le milieu de [AB] et J est le milieu de [AC].', 'D’après le théorème de la droite des milieux :', `IJ = ${fr('BC', 2)} = ${fr(bc, 2)} = ${fmtFr(ij)} cm.`],
                finalExp: `Droite des milieux → IJ = ${bc} ÷ 2 = <strong>${fmtFr(ij)} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Retrouver BC (× 2)',
            gen: () => {
              const ij = randInt(24, 98) / 10, bc = Math.round(ij * 2 * 10) / 10;
              return {
                enonce: `Dans ABC, I milieu de [AB], J milieu de [AC] et <strong>IJ = ${fmtFr(ij)} cm</strong>. Calcule <strong>BC</strong>.`,
                svg: svgCercleRect('BC = ?', `IJ = ${fmtFr(ij)} cm`, true),
                steps: [
                  { q: '1) Pour retrouver la grande base BC à partir du segment des milieux IJ, quelle relation utilise-t-on ?', aide: 'BC est deux fois plus long que IJ.', kind: 'select', choices: ['BC = 2 × IJ', 'BC = IJ ÷ 2'], ans: 'BC = 2 × IJ', exp: 'BC = 2 × IJ.' },
                  { q: `2) Calcule BC = 2 × ${fmtFr(ij)} (en cm) :`, aide: `Double de ${fmtFr(ij)}.`, kind: 'num', ans: String(bc), displayAns: fmtFr(bc), unit: 'cm', exp: `BC = <strong>${fmtFr(bc)} cm</strong>.` }
                ],
                finalQ: 'Longueur BC (en cm) :',
                finalKind: 'num', finalAns: String(bc), finalUnit: 'cm',
                corrLines: ['Dans ABC, I milieu de [AB] et J milieu de [AC].', 'D’après le théorème de la droite des milieux :', `BC = 2 × IJ = 2 × ${fmtFr(ij)} = ${fmtFr(bc)} cm.`],
                finalExp: `BC = 2 × ${fmtFr(ij)} = <strong>${fmtFr(bc)} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Centre & Rayon du cercle circonscrit',
        desc: 'Trouver le rayon directement ou après un calcul de Pythagore.',
        retenir: 'Centre = milieu de l’hypoténuse • Rayon R = Hypoténuse ÷ 2.',
        subSkills: [
          {
            id: 's1', label: '1. Rayon direct (Hyp ÷ 2)',
            gen: () => {
              const hyp = randInt(7, 27), rad = hyp / 2;
              return {
                enonce: `ABC est rectangle en A avec <strong>BC = ${hyp} cm</strong>. Quel est le <strong>rayon R</strong> de son cercle circonscrit ?`,
                svg: svgCercleRect(`BC = ${hyp} cm`, 'R = ?', false),
                steps: [
                  { q: 'Où est le centre O du cercle circonscrit ?', aide: 'Milieu de l’hypoténuse.', kind: 'select', choices: ['Milieu de [BC]', 'Sommet A', 'Milieu de [AB]'], ans: 'Milieu de [BC]', exp: 'Milieu de [BC].' },
                  { q: `Rayon R = ${hyp} ÷ 2 (en cm) :`, aide: '[BC] est un diamètre !', kind: 'num', ans: String(rad), unit: 'cm', exp: `R = <strong>${fmtFr(rad)} cm</strong>.` }
                ],
                finalQ: 'Rayon R (en cm) :',
                finalKind: 'num', finalAns: String(rad), finalUnit: 'cm',
                finalTraps: [{ match: String(hyp), msg: `⚠️ ${hyp} cm est le DIAMÈTRE ! Le rayon vaut ${hyp} ÷ 2 = ${fmtFr(rad)} cm.` }],
                corrLines: ['ABC est rectangle en A, donc le centre de son cercle circonscrit est le milieu de son hypoténuse [BC].', `Son rayon vaut R = ${fr('BC', 2)} = ${fr(hyp, 2)} = ${fmtFr(rad)} cm.`],
                finalExp: `R = ${hyp} ÷ 2 = <strong>${fmtFr(rad)} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Avec Pythagore d’abord',
            gen: () => {
              const btC = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), ktC = btC[0] === 3 ? randInt(2, 5) : 1; const sc = { a: btC[0] * ktC, b: btC[1] * ktC, h: btC[2] * ktC, r: (btC[2] * ktC) / 2 };
              return {
                enonce: `ABC est rectangle en A avec <strong>AB = ${sc.a} cm</strong> et <strong>AC = ${sc.b} cm</strong>. Quel est le <strong>rayon R</strong> de son cercle circonscrit ?`,
                steps: [
                  { q: `1) Calcule d’abord l’hypoténuse BC par Pythagore : √(${sc.a}² + ${sc.b}²) (en cm) :`, aide: `BC² = ${sc.a * sc.a} + ${sc.b * sc.b} = ${sc.h * sc.h}.`, kind: 'num', ans: String(sc.h), unit: 'cm', exp: `BC = <strong>${sc.h} cm</strong>.` },
                  { q: `2) Déduis-en le rayon R = BC ÷ 2 (en cm) :`, aide: `${sc.h} ÷ 2.`, kind: 'num', ans: String(sc.r), unit: 'cm', exp: `R = <strong>${fmtFr(sc.r)} cm</strong>.` }
                ],
                finalQ: 'Rayon R (en cm) :',
                finalKind: 'num', finalAns: String(sc.r), finalUnit: 'cm',
                corrLines: ['1) Dans ABC rectangle en A, d’après le théorème de Pythagore :', `BC² = ${sc.a}² + ${sc.b}² = ${sc.h * sc.h}, donc BC = ${sc.h} cm.`, `2) Rayon du cercle circonscrit : R = ${fr('BC', 2)} = ${fr(sc.h, 2)} = ${fmtFr(sc.r)} cm.`],
                finalExp: `Pythagore : BC = ${sc.h} cm → R = ${sc.h} ÷ 2 = <strong>${fmtFr(sc.r)} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Médiane issue de l’angle droit',
        desc: 'Exploiter OA = OB = OC dans un triangle rectangle.',
        retenir: 'O milieu de l’hypoténuse [BC] ⇒ OA = OB = OC = BC ÷ 2.',
        subSkills: [
          {
            id: 's1', label: '1. Calculer OA ou BC',
            gen: () => {
              const oa = randInt(5, 22) / 2, bc = oa * 2;
              return {
                enonce: `ABC est rectangle en A, O est le milieu de [BC] et <strong>OA = ${fmtFr(oa)} cm</strong>. Calcule l’hypoténuse <strong>BC</strong>.`,
                svg: svgCercleRect('BC = ?', `OA = ${fmtFr(oa)} cm`, false),
                steps: [
                  { q: '1) Dans ABC rectangle en A, O est le milieu de [BC]. Que représente OA pour le cercle circonscrit ?', aide: 'A, B et C sont tous à la même distance du centre O.', kind: 'select', choices: ['Un rayon (OA = OB = OC = BC ÷ 2)', 'Le diamètre entier'], ans: 'Un rayon (OA = OB = OC = BC ÷ 2)', exp: 'OA est un rayon du cercle circonscrit, donc BC = 2 × OA.' },
                  { q: `2) Calcule BC = 2 × ${fmtFr(oa)} (en cm) :`, aide: `Double de ${fmtFr(oa)}.`, kind: 'num', ans: String(bc), displayAns: fmtFr(bc), unit: 'cm', exp: `BC = <strong>${fmtFr(bc)} cm</strong>.` }
                ],
                finalQ: 'Longueur BC (en cm) :',
                finalKind: 'num', finalAns: String(bc), finalUnit: 'cm',
                corrLines: ['ABC est rectangle en A et O est le milieu de l’hypoténuse [BC].', 'Donc OA = OB = OC = BC ÷ 2.', `BC = 2 × OA = 2 × ${fmtFr(oa)} = ${fmtFr(bc)} cm.`],
                finalExp: `BC = 2 × ${fmtFr(oa)} = <strong>${fmtFr(bc)} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Réciproque (Diamètre → 90°)',
        desc: 'Prouver un angle droit, points cocycliques et enchaînement Pythagore.',
        retenir: 'A sur le cercle de diamètre [BC] (ou OA = OB = OC) ⇒ ABC rectangle en A.',
        subSkills: [
          {
            id: 's1', label: '1. Angle droit & Cocycliques',
            gen: () => {
              const it = pick([
                { q: 'Le point A appartient au cercle de diamètre [BC]. Quelle est la mesure exacte de ∠BAC (en °) ?', ans: '90', u: '°', exp: 'Triangle inscrit dans un cercle de diamètre [BC] → rectangle en A → <strong>90°</strong>.' },
                { q: 'Dans ABC, O est le milieu de [BC] et OA = OB = OC = 6 cm. Quelle est la mesure de ∠BAC (en °) ?', ans: '90', u: '°', exp: 'OA = OB = OC → A est sur le cercle de diamètre [BC] → <strong>90°</strong>.' }
              ]);
              return {
                enonce: it.q,
                steps: [
                  { q: '1) Quelle est la nature du triangle ABC dans cette configuration ?', aide: 'Un triangle inscrit dans un cercle dont un côté est un diamètre (ou tel que OA = OB = OC) est toujours rectangle.', kind: 'select', choices: ['Rectangle en A', 'Équilatéral', 'Quelconque'], ans: 'Rectangle en A', exp: 'ABC est rectangle en A (réciproque du cercle circonscrit).' },
                  { q: '2) Quelle est donc la mesure exacte de ∠BAC (en °) ?', aide: 'Angle droit.', kind: 'num', ans: it.ans, unit: it.u, exp: it.exp }
                ],
                finalQ: '∠BAC (en °) :',
                finalKind: 'num', finalAns: it.ans, finalUnit: it.u,
                corrLines: ['D’après la réciproque du cercle circonscrit, le triangle ABC est rectangle en A.', 'Donc ∠BAC = 90°.'],
                finalExp: it.exp
              };
            }
          },
          {
            id: 's2', label: '2. Cercle + Pythagore',
            gen: () => {
              const btP = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), ktP = btP[0] === 3 ? randInt(2, 5) : 1; const sc = { bc: btP[2] * ktP, ab: btP[0] * ktP, ac: btP[1] * ktP };
              return {
                enonce: `A appartient au cercle de <strong>diamètre [BC] = ${sc.bc} cm</strong> avec <strong>AB = ${sc.ab} cm</strong>. Calcule <strong>AC</strong>.`,
                svg: svgCercleRect(`Diamètre BC = ${sc.bc} cm`, `AB = ${sc.ab} cm`, false),
                steps: [
                  { q: 'En quel sommet ABC est-il rectangle ?', aide: 'Opposé au diamètre [BC].', kind: 'select', choices: ['Rectangle en A', 'Rectangle en B', 'Rectangle en C'], ans: 'Rectangle en A', exp: 'Rectangle en A (réciproque).' },
                  { q: `Calcule AC = √(${sc.bc}² − ${sc.ab}²) (en cm) :`, aide: `AC² = ${sc.bc * sc.bc - sc.ab * sc.ab}.`, kind: 'num', ans: String(sc.ac), unit: 'cm', exp: `AC = <strong>${sc.ac} cm</strong>.` }
                ],
                finalQ: 'Longueur AC (en cm) :',
                finalKind: 'num', finalAns: String(sc.ac), finalUnit: 'cm',
                corrLines: ['1) A appartient au cercle de diamètre [BC], donc le triangle ABC est rectangle en A.', '2) D’après le théorème de Pythagore :', `AC² = BC² − AB² = ${sc.bc}² − ${sc.ab}² = ${sc.ac * sc.ac}`, `AC = √${sc.ac * sc.ac} = ${sc.ac} cm.`],
                finalExp: `ABC rectangle en A → AC = √(${sc.bc}² − ${sc.ab}²) = <strong>${sc.ac} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 0, title: '5. Triangle des milieux (IJK)',
        desc: 'Périmètre du petit triangle joignant les 3 milieux.',
        retenir: 'Périmètre(IJK) = Périmètre(ABC) ÷ 2.',
        subSkills: [
          {
            id: 's1', label: '1. Périmètre IJK',
            gen: () => {
              const per = randInt(8, 25) * 2, half = per / 2;
              return {
                enonce: `ABC a un périmètre de <strong>${per} cm</strong>. On joint les milieux I, J et K de ses 3 côtés. Quel est le <strong>périmètre du triangle IJK</strong> (en cm) ?`,
                steps: [
                  { q: '1) Chaque côté du triangle des milieux IJK vaut quelle fraction du côté opposé de ABC ?', aide: 'On applique trois fois le théorème de la droite des milieux.', kind: 'select', choices: ['La moitié (÷ 2)', 'Le tiers (÷ 3)', 'Le double (× 2)'], ans: 'La moitié (÷ 2)', exp: 'Chaque côté est divisé par 2, donc le périmètre total est divisé par 2.' },
                  { q: `2) Calcule Périmètre(IJK) = ${per} ÷ 2 (en cm) :`, aide: `Divise ${per} par 2.`, kind: 'num', ans: String(half), unit: 'cm', exp: `Périmètre(IJK) = <strong>${half} cm</strong>.` }
                ],
                finalQ: 'Périmètre de IJK (en cm) :',
                finalKind: 'num', finalAns: String(half), finalUnit: 'cm',
                corrLines: ['Par le théorème de la droite des milieux appliqué aux 3 côtés :', `Périmètre(IJK) = ${fr('Périmètre(ABC)', 2)} = ${fr(per, 2)} = ${half} cm.`],
                finalExp: `${per} ÷ 2 = <strong>${half} cm</strong>.`
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Droite des milieux (4 pts)', kind: 'multi',
            intro: 'Dans ABC, I est le milieu de [AB] et J est le milieu de [AC].',
            items: [
              { lbl: 'a)', q: 'Si BC = 15 cm, calcule IJ (en cm) :', pts: 2, kind: 'num', ans: '7.5', unit: 'cm', corr: 'IJ = 15 ÷ 2 = 7,5 cm.' },
              { lbl: 'b)', q: 'Les droites (IJ) et (BC) sont-elles parallèles ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui (théorème de la droite des milieux).' },
              { lbl: 'c)', q: 'Vrai ou Faux : si seul I est milieu de [AB] et J quelconque sur [AC], alors (IJ) // (BC).', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : il faut les DEUX milieux.' }
            ]
          },
          {
            title: 'Exercice 2 • Cercle circonscrit & Médiane (4 pts)', kind: 'multi',
            intro: 'EFG est rectangle en E avec FG = 13 cm ; MNP est rectangle en M avec O milieu de [NP] et OM = 4,5 cm.',
            items: [
              { lbl: 'a)', q: 'Quel est le RAYON du cercle circonscrit à EFG (en cm) ?', pts: 2, kind: 'num', ans: '6.5', unit: 'cm', corr: '13 ÷ 2 = 6,5 cm.' },
              { lbl: 'b)', q: 'Combien mesure l’hypoténuse NP de MNP (en cm) ?', pts: 2, kind: 'num', ans: '9', unit: 'cm', corr: '2 × 4,5 = 9 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Réciproque (Cercle → Angle droit) (4 pts)', kind: 'multi',
            intro: 'A appartient au cercle de diamètre [BC].',
            items: [
              { lbl: 'a)', q: 'Quelle est la mesure exacte de ∠BAC (en °) ?', pts: 2, kind: 'num', ans: '90', unit: '°', corr: '90° (ABC rectangle en A).' },
              { lbl: 'b)', q: 'Si D est un autre point du même cercle de diamètre [BC], le triangle DBC est-il aussi rectangle en D ?', pts: 2, kind: 'yn', ans: 'oui', corr: 'Oui : A, B, C et D sont cocycliques.' }
            ]
          },
          {
            title: 'Exercice 4 • Enchaînement Cercle + Pythagore (4 pts)', kind: 'multi',
            intro: 'A appartient au cercle de diamètre [BC] = 10 cm et on mesure AB = 6 cm.',
            items: [
              { lbl: 'a)', q: 'Calcule la longueur AC (en cm) :', pts: 2.5, kind: 'num', ans: '8', unit: 'cm', corr: 'ABC rectangle en A → √(100 − 36) = 8 cm.' },
              { lbl: 'b)', q: 'Calcule l’aire du triangle ABC (en cm²) :', pts: 1.5, kind: 'num', ans: '24', unit: 'cm²', corr: '(6 × 8) ÷ 2 = 24 cm².' }
            ]
          },
          {
            title: 'Exercice 5 • Pythagore puis Rayon circonscrit (4 pts)', kind: 'multi',
            intro: 'RST est rectangle en R avec RS = 9 cm et RT = 12 cm.',
            items: [
              { lbl: 'a)', q: 'Calcule l’hypoténuse ST par Pythagore (en cm) :', pts: 2, kind: 'num', ans: '15', unit: 'cm', corr: '√(81 + 144) = 15 cm.' },
              { lbl: 'b)', q: 'Déduis-en le RAYON de son cercle circonscrit (en cm) :', pts: 2, kind: 'num', ans: '7.5', unit: 'cm', corr: '15 ÷ 2 = 7,5 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis géométrie du triangle :',
          items: [
            { lbl: '1.', q: 'ABC a un périmètre de 26 cm. Quel est le périmètre du triangle IJK formé par les milieux des 3 côtés (en cm) ?', ans: '13', unit: 'cm', corr: '26 ÷ 2 = 13 cm.' },
            { lbl: '2.', q: 'Dans ABC, O est le milieu de [BC] et OA = OB = OC = 6 cm. Mesure de ∠BAC (en °) ?', ans: '90', unit: '°', corr: '90° (réciproque de la médiane).' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Droite des milieux (4 pts)', kind: 'multi',
            intro: 'Dans ABC, I milieu de [AB] et J milieu de [AC].',
            items: [
              { lbl: 'a)', q: 'Si IJ = 4,8 cm, calcule BC (en cm) :', pts: 2, kind: 'num', ans: '9.6', unit: 'cm', corr: '2 × 4,8 = 9,6 cm.' },
              { lbl: 'b)', q: 'Si Périmètre(ABC) = 30 cm, quel est le périmètre du triangle des milieux IJK (en cm) ?', pts: 2, kind: 'num', ans: '15', unit: 'cm', corr: '30 ÷ 2 = 15 cm.' }
            ]
          },
          {
            title: 'Exercice 2 • Centre & Médiane (4 pts)', kind: 'multi',
            intro: 'RST rectangle en R ; ABC rectangle en A avec BC = 17 cm et O milieu de [BC].',
            items: [
              { lbl: 'a)', q: 'Où est le centre du cercle circonscrit à RST ?', pts: 2, kind: 'choice', choices: ['Milieu de [ST]', 'Sommet R', 'Milieu de [RS]'], ans: 'Milieu de [ST]', corr: 'Milieu de l’hypoténuse [ST].' },
              { lbl: 'b)', q: 'Dans ABC, calcule la médiane OA (en cm) :', pts: 2, kind: 'num', ans: '8.5', unit: 'cm', corr: '17 ÷ 2 = 8,5 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Points cocycliques (4 pts)', kind: 'multi',
            intro: 'ABC (rectangle en A) et DBC (rectangle en D) partagent la même hypoténuse [BC].',
            items: [
              { lbl: 'a)', q: 'Les 4 points A, B, C et D appartiennent-ils à un même cercle ?', pts: 2, kind: 'yn', ans: 'oui', corr: 'Oui : cercle de diamètre [BC].' },
              { lbl: 'b)', q: 'Si BC = 14 cm et O est le milieu de [BC], combien mesure OD (en cm) ?', pts: 2, kind: 'num', ans: '7', unit: 'cm', corr: 'OD est un rayon : 14 ÷ 2 = 7 cm.' }
            ]
          },
          {
            title: 'Exercice 4 • Cercle + Pythagore (4 pts)', kind: 'multi',
            intro: 'A appartient au cercle de diamètre [BC] = 13 cm et AB = 5 cm.',
            items: [
              { lbl: 'a)', q: 'Calcule AC (en cm) :', pts: 2.5, kind: 'num', ans: '12', unit: 'cm', corr: '√(169 − 25) = 12 cm.' },
              { lbl: 'b)', q: 'Calcule l’aire de ABC (en cm²) :', pts: 1.5, kind: 'num', ans: '30', unit: 'cm²', corr: '(5 × 12) ÷ 2 = 30 cm².' }
            ]
          },
          {
            title: 'Exercice 5 • Pythagore puis Rayon (4 pts)', kind: 'multi',
            intro: 'ABC est rectangle en A avec AB = 6 cm et AC = 8 cm.',
            items: [
              { lbl: 'a)', q: 'Calcule BC (en cm) :', pts: 2, kind: 'num', ans: '10', unit: 'cm', corr: '√(36 + 64) = 10 cm.' },
              { lbl: 'b)', q: 'Déduis-en le RAYON de son cercle circonscrit (en cm) :', pts: 2, kind: 'num', ans: '5', unit: 'cm', corr: '10 ÷ 2 = 5 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis :',
          items: [
            { lbl: '1.', q: 'Quel est le rapport d’aire entre le petit triangle des milieux IJK et le grand triangle ABC ? (IJK est 1/k de ABC : donne k)', ans: '4', unit: '', corr: 'Rapport longueurs 1/2 → rapport aires (1/2)² = 1/4 (k = 4).' },
            { lbl: '2.', q: 'Si les diagonales d’un rectangle mesurent 12 cm, quel est le rayon du cercle passant par ses 4 sommets (en cm) ?', ans: '6', unit: 'cm', corr: '12 ÷ 2 = 6 cm.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 4. CHAPITRE 18 : PENSÉE INFORMATIQUE — SCRATCH (APPROFONDI ★★)
   *    5 parties • 9 sous-compétences • 4 sections cours • D.S. A/B (12 items / 20 pts)
   * ======================================================================== */
  DATA['pensee-informatique-scratch'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Variable : « mettre x à a » ÉCRASE l’ancienne valeur ; « ajouter k à x » augmente x de k. Boucle « répéter n fois » répète uniquement les blocs À L’INTÉRIEUR. Polygone régulier à n côtés : angle EXTÉRIEUR = 360° ÷ n.',
    piege: '1) Ne JAMAIS confondre « mettre A à 12 » (remplace) et « ajouter 12 à A » (additionne) ! 2) Pour un triangle équilatéral (angles intérieurs 60°), le lutin tourne de 120° (= 360° ÷ 3), JAMAIS de 60° ! 3) Bien distinguer ce qui est DEDANS vs EN DEHORS d’une boucle répéter.',
    coursSections: [
      {
        title: '1. Variables : « mettre à » vs « ajouter à »',
        boxTitle: 'Exécution séquentielle (ligne par ligne)',
        boxHtml: 'Une <strong>variable</strong> est une case mémoire qui ne contient qu’UNE seule valeur à un instant donné :<br>• <strong>mettre [x] à 12</strong> : efface la valeur précédente et stocke 12.<br>• <strong>ajouter (−5) à [x]</strong> : prend la valeur actuelle et lui ajoute −5 (x ← x − 5).',
        seyesTitle: 'Exemple (Tableau de trace)',
        seyesLines: [
          'mettre A à 5  →  A = 5',
          'ajouter 4 à A  →  A = 9',
          'mettre A à 12  →  A = 12   (le 9 est écrasé !)',
          'ajouter 3 à A  →  A = 15.'
        ],
        counterEx: 'Dans « mettre A à 5 ; mettre A à 12 », la valeur finale est 12 et NON 17 !'
      },
      {
        title: '2. Boucles « répéter n fois » & Spirales',
        boxTitle: 'Répétition contrôlée',
        boxHtml: '• <strong>Boucle additive :</strong> <code>répéter n fois [ ajouter k à S ]</code> → S augmente au total de <strong>n × k</strong>.<br>• <strong>Boucle multiplicative :</strong> <code>répéter n fois [ mettre C à (C × 2) ]</code> → C est doublé n fois (× 2ⁿ).<br>• <strong>Spirale :</strong> si la longueur L augmente de +10 à chaque tour dans la boucle (20, 30, 40, 50), la longueur totale est la somme 20 + 30 + 40 + 50 = 140 pas.',
        trap: 'Vérifie toujours si un bloc est À L’INTÉRIEUR de la pince « répéter » ou placé APRÈS !'
      },
      {
        title: '3. Conditions « si … alors … sinon … »',
        boxTitle: 'Branchement conditionnel',
        boxHtml: '• Si la condition est <strong>VRAIE</strong> : Scratch exécute uniquement les blocs du <strong>« alors »</strong>.<br>• Si la condition est <strong>FAUSSE</strong> : Scratch exécute uniquement les blocs du <strong>« sinon »</strong>.<br>• Opérateurs logiques : <strong>ET</strong> (les 2 conditions vraies) • <strong>OU</strong> (au moins 1 vraie).',
        seyesTitle: 'Exemple',
        seyesLines: ['si (x > 8) alors [ R = x + 10 ] sinon [ R = x × 3 ] : pour x = 6 (faux) → R = 18 ; pour x = 14 (vrai) → R = 24.']
      },
      {
        title: '4. Géométrie Tortue / Lutin (Polygones réguliers)',
        boxTitle: 'Formule de l’angle extérieur',
        boxHtml: `Pour refermer un <strong>polygone régulier à n côtés</strong>, le lutin effectue un tour complet (360°). À chaque sommet, il doit donc tourner de l’<strong>angle extérieur</strong> :<br><strong style="font-size:1.05em;">Angle de rotation = ${fr('360°', 'n')}</strong>`,
        tableHtml: `<table><tr><th>Figure</th><th>Triangle équil. (3)</th><th>Carré (4)</th><th>Pentagone (5)</th><th>Hexagone (6)</th><th>Octogone (8)</th></tr><tr><td><strong>Angle intérieur</strong></td><td>60°</td><td>90°</td><td>108°</td><td>120°</td><td>135°</td></tr><tr><td><strong>Tourner de (360°÷n)</strong></td><td><strong>120°</strong></td><td><strong>90°</strong></td><td><strong>72°</strong></td><td><strong>60°</strong></td><td><strong>45°</strong></td></tr></table>`,
        counterEx: 'Si on écrit « répéter 3 fois [ avancer de 80 ; tourner de 60° ] », on n’obtient PAS un triangle mais la moitié d’un hexagone ! Il faut 180° − 60° = 120°.'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Variables (mettre vs ajouter)',
        desc: 'Suivre un script ligne par ligne et retrouver la valeur d’entrée.',
        retenir: '« mettre à » remplace ; « ajouter à » additionne. Pour retrouver x, remonter le script à l’envers !',
        subSkills: [
          {
            id: 's1', label: '1. Suivre un script',
            gen: () => {
              const x = randInt(2, 9), mul = randInt(2, 6), add = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 9);
              const s1 = x * mul, ans = s1 + add;
              return {
                enonce: `On exécute ce script avec <strong>x = ${x}</strong>. Quelle valeur finale contient <strong>Résultat</strong> ?`,
                svg: svgScratchBlocks([
                  { c: 'ev', txt: 'quand ⚑ est cliqué' },
                  { c: 'var', txt: `mettre [x] à ${x}` },
                  { c: 'var', txt: `mettre [Résultat] à (x × ${mul})` },
                  { c: 'var', txt: `ajouter (${fmtS(add)}) à [Résultat]` }
                ]),
                steps: [
                  { q: `Après « mettre [Résultat] à (x × ${mul}) », que vaut Résultat ?`, aide: `${x} × ${mul}.`, kind: 'num', ans: String(s1), exp: `<strong>${s1}</strong>.` },
                  { q: `Après « ajouter (${fmtS(add)}) à [Résultat] », valeur finale ?`, aide: `${s1} + (${fmtS(add)}).`, kind: 'num', ans: String(ans), exp: `<strong>${ans}</strong>.` }
                ],
                finalQ: 'Valeur finale de Résultat :',
                finalKind: 'num', finalAns: String(ans),
                corrLines: [`x = ${x}`, `Résultat = ${x} × ${mul} = ${s1}`, `Résultat = ${s1} + (${fmtS(add)}) = ${ans}.`],
                finalExp: `${x} × ${mul} + (${fmtS(add)}) = <strong>${ans}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Retrouver l’entrée x',
            gen: () => {
              const sm = randInt(2, 6), sx = randInt(2, 9), sa = (Math.random() < 0.55 ? -1 : 1) * randInt(2, 9);
              const sc = { mul: sm, add: sa, target: sm * sx + sa, x: sx };
              const back1 = sc.target - sc.add;
              return {
                enonce: `Ce script calcule <strong>Résultat = x × ${sc.mul} + (${fmtS(sc.add)})</strong>. Quel nombre <strong>x</strong> faut-il saisir au départ pour obtenir <strong>${sc.target}</strong> ?`,
                svg: svgScratchBlocks([
                  { c: 'ev', txt: 'demander [Choisis x] et attendre' },
                  { c: 'var', txt: `mettre [Résultat] à (x × ${sc.mul})` },
                  { c: 'var', txt: `ajouter (${fmtS(sc.add)}) à [Résultat]` }
                ]),
                steps: [
                  { q: `On résout ${sc.mul}x ${sc.add >= 0 ? '+ ' + sc.add : '− ' + Math.abs(sc.add)} = ${sc.target}. Que vaut ${sc.mul}x ?`, aide: `${sc.target} ${sc.add >= 0 ? '− ' + sc.add : '+ ' + Math.abs(sc.add)}.`, kind: 'num', ans: String(back1), exp: `${sc.mul}x = <strong>${back1}</strong>.` },
                  { q: `Divise par ${sc.mul} pour trouver x :`, aide: `${back1} ÷ ${sc.mul}.`, kind: 'num', ans: String(sc.x), exp: `<strong>x = ${sc.x}</strong>.` }
                ],
                finalQ: 'Nombre x à saisir au départ :',
                finalKind: 'num', finalAns: String(sc.x),
                corrLines: [`On traduit le script par l’équation : ${sc.mul}x ${sc.add >= 0 ? '+ ' + sc.add : '− ' + Math.abs(sc.add)} = ${sc.target}`, `${sc.mul}x = ${back1}`, `x = ${fr(back1, sc.mul)} = ${sc.x}.`],
                finalExp: `${sc.mul}x = ${back1} → <strong>x = ${sc.x}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Boucles « répéter n fois »',
        desc: 'Boucle additive, boucle multiplicative et spirale croissante.',
        retenir: 'Additive : départ + n × pas • Multiplicative : ×2 à chaque tour • Spirale : somme des longueurs.',
        subSkills: [
          {
            id: 's1', label: '1. Boucle additive',
            gen: () => {
              const st0 = randInt(2, 15), rep = randInt(3, 8), step = (Math.random() < 0.35 ? -1 : 1) * randInt(2, 6);
              const delta = rep * step, ans = st0 + delta;
              return {
                enonce: 'Quelle est la valeur finale de <strong>S</strong> après cette boucle ?',
                svg: svgScratchBlocks([
                  { c: 'var', txt: `mettre [S] à ${st0}` },
                  { c: 'rep', txt: `répéter (${rep}) fois` },
                  { c: 'var', txt: `ajouter (${fmtS(step)}) à [S]`, indent: true }
                ]),
                steps: [
                  { q: `Variation totale pendant les ${rep} tours (${rep} × ${fmtS(step)}) :`, aide: 'Multiplie le nombre de répétitions par l’ajout.', kind: 'num', ans: String(delta), exp: `<strong>${fmtS(delta)}</strong>.` },
                  { q: `Valeur finale S = ${st0} + (${fmtS(delta)}) :`, aide: `Ajoute à la valeur de départ ${st0}.`, kind: 'num', ans: String(ans), exp: `S = <strong>${ans}</strong>.` }
                ],
                finalQ: 'Valeur finale de S :',
                finalKind: 'num', finalAns: String(ans),
                corrLines: [`Valeur de départ : S = ${st0}.`, `La boucle ajoute ${fmtS(step)} exactement ${rep} fois : ${rep} × (${fmtS(step)}) = ${fmtS(delta)}.`, `Valeur finale : S = ${st0} + (${fmtS(delta)}) = ${ans}.`],
                finalExp: `${st0} + ${rep} × (${fmtS(step)}) = <strong>${ans}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Multiplicative & Spirale',
            gen: () => {
              const isMul = Math.random() < 0.4;
              const sc = isMul
                ? (() => { const c0 = randInt(1, 4), rep = randInt(3, 5); const seq = [c0]; for (let k = 0; k < rep; k++) seq.push(seq[seq.length - 1] * 2); return { q: `mettre C à ${c0} ; répéter ${rep} fois [ mettre C à (C × 2) ]. Valeur finale de C ?`, steps: seq.join(' → '), ans: seq[seq.length - 1], u: '' }; })()
                : (() => { const l0 = randInt(1, 3) * 10, stepL = pick([5, 10]), rep = randInt(4, 6); const segs = Array.from({ length: rep }, (_, i) => l0 + i * stepL); const tot = segs.reduce((a, b) => a + b, 0); return { q: `Spirale : mettre L à ${l0} ; répéter ${rep} fois [ avancer de L ; tourner de 90° ; ajouter ${stepL} à L ]. Longueur TOTALE tracée (en pas) ?`, steps: `${segs.join(' + ')} = ${tot}`, ans: tot, u: 'pas' }; })();
              return {
                enonce: sc.q,
                steps: [
                  { q: '1) Dans cette boucle, la variable change-t-elle à CHAQUE tour de boucle ?', aide: 'Le bloc de mise à jour est situé À L’INTÉRIEUR de la pince « répéter ».', kind: 'select', choices: ['Oui, à chaque tour de boucle', 'Non, une seule fois à la fin'], ans: 'Oui, à chaque tour de boucle', exp: 'Oui : il faut noter l’évolution tour par tour (Tour 1, Tour 2, Tour 3…).' },
                  { q: '2) Trace chaque tour sur ton brouillon et saisis le résultat final :', aide: 'Écris les valeurs successives (ex : 20, 30, 40, 50 ou 2, 4, 8, 16, 32).', kind: 'num', ans: String(sc.ans), unit: sc.u, exp: `${sc.steps} → <strong>${sc.ans} ${sc.u}</strong>.` }
                ],
                finalQ: `Résultat${sc.u ? ' (en ' + sc.u + ')' : ''} :`,
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: sc.u,
                corrLines: ['Trace tour par tour :', `${sc.steps}${sc.u ? ' ' + sc.u : ''}.`],
                finalExp: `${sc.steps} → <strong>${sc.ans} ${sc.u}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 3, title: '3. Tortue : Polygones (360° ÷ n)',
        desc: 'Angle extérieur, périmètre tracé et piège du triangle équilatéral (120°).',
        retenir: 'Angle de rotation = 360° ÷ n (triangle équilatéral = 120° et NON 60° !).',
        subSkills: [
          {
            id: 's1', label: '1. Angle extérieur & Périmètre',
            gen: () => {
              const sc = pick([
                { name: 'triangle équilatéral (3 côtés)', n: 3, ang: 120, trap: '60', l: 80 },
                { name: 'pentagone régulier (5 côtés)', n: 5, ang: 72, trap: '108', l: 50 },
                { name: 'hexagone régulier (6 côtés)', n: 6, ang: 60, trap: '120', l: 40 },
                { name: 'octogone régulier (8 côtés)', n: 8, ang: 45, trap: '135', l: 30 }
              ]);
              return {
                enonce: `Le lutin trace un <strong>${sc.name}</strong> de côté <strong>${sc.l} pas</strong>.`,
                svg: svgScratchBlocks([
                  { c: 'rep', txt: `répéter (${sc.n}) fois` },
                  { c: 'mot', txt: `avancer de (${sc.l}) pas`, indent: true },
                  { c: 'mot', txt: 'tourner ↻ de ( ? ) degrés', indent: true }
                ]),
                steps: [
                  { q: `Angle extérieur de rotation (360° ÷ ${sc.n}, en °) :`, aide: `Divise 360° par ${sc.n}.`, kind: 'num', ans: String(sc.ang), unit: '°', exp: `<strong>${sc.ang}°</strong>.` },
                  { q: `Périmètre total tracé (${sc.n} × ${sc.l}, en pas) :`, aide: `${sc.n} × ${sc.l}.`, kind: 'num', ans: String(sc.n * sc.l), unit: 'pas', exp: `<strong>${sc.n * sc.l} pas</strong>.` }
                ],
                finalQ: 'Angle de rotation manquant (en °) :',
                finalKind: 'num', finalAns: String(sc.ang), finalUnit: '°',
                finalTraps: [{ match: sc.trap, msg: `⚠️ ${sc.trap}° est l’angle INTÉRIEUR ! Le lutin tourne de 360° ÷ ${sc.n} = ${sc.ang}° !` }],
                corrLines: [`Pour un polygone régulier à ${sc.n} côtés :`, `Angle extérieur = 360° ÷ ${sc.n} = ${sc.ang}°.`, `Périmètre tracé = ${sc.n} × ${sc.l} = ${sc.n * sc.l} pas.`],
                finalExp: `360° ÷ ${sc.n} = <strong>${sc.ang}°</strong> (périmètre ${sc.n * sc.l} pas).`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Conditions « si … sinon … »',
        desc: 'Tester une condition simple ou composée (ET / OU).',
        retenir: 'VRAI → branche « alors » uniquement • FAUX → branche « sinon » uniquement.',
        subSkills: [
          {
            id: 's1', label: '1. Condition simple',
            gen: () => {
              const x = randInt(3, 18);
              const ok = x > 8, ans = ok ? (x + 10) : (x * 3);
              return {
                enonce: `On exécute ce bloc conditionnel avec <strong>x = ${x}</strong>. Quelle valeur obtient <strong>R</strong> ?`,
                svg: svgScratchBlocks([
                  { c: 'cond', txt: 'si (x > 8) alors' },
                  { c: 'var', txt: 'mettre [R] à (x + 10)', indent: true },
                  { c: 'cond', txt: 'sinon' },
                  { c: 'var', txt: 'mettre [R] à (x × 3)', indent: true }
                ]),
                steps: [
                  { q: `La condition « ${x} > 8 » est-elle VRAIE ou FAUSSE ?`, aide: `Compare ${x} et 8 (attention : 8 > 8 est FAUX !).`, kind: 'select', choices: ['VRAIE (alors)', 'FAUSSE (sinon)'], ans: ok ? 'VRAIE (alors)' : 'FAUSSE (sinon)', exp: ok ? 'VRAIE → x + 10.' : 'FAUSSE → x × 3.' },
                  { q: 'Valeur finale de R :', aide: ok ? `${x} + 10` : `${x} × 3`, kind: 'num', ans: String(ans), exp: `R = <strong>${ans}</strong>.` }
                ],
                finalQ: 'Valeur finale de R :',
                finalKind: 'num', finalAns: String(ans),
                corrLines: [`Test pour x = ${x} : la condition (${x} > 8) est ${ok ? 'VRAIE' : 'FAUSSE'}.`, ok ? `On exécute la branche « alors » : R = ${x} + 10 = ${ans}.` : `On exécute la branche « sinon » : R = ${x} × 3 = ${ans}.`],
                finalExp: ok ? `${x} > 8 → ${x} + 10 = <strong>${ans}</strong>.` : `${x} ≤ 8 → ${x} × 3 = <strong>${ans}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Condition composée (ET / OU)',
            gen: () => {
              const sc = pick([
                { q: 'Condition : <strong>(x > 5) ET (x < 10)</strong>. Pour <strong>x = 7</strong>, la condition est-elle vraie ?', ans: 'Oui', why: '7 > 5 est VRAI ET 7 < 10 est VRAI → Oui.' },
                { q: 'Condition : <strong>(x > 5) ET (x < 10)</strong>. Pour <strong>x = 12</strong>, la condition est-elle vraie ?', ans: 'Non', why: '12 < 10 est FAUX → avec ET, il faut les DEUX vraies → Non.' },
                { q: 'Condition : <strong>(x < 5) OU (x > 10)</strong>. Pour <strong>x = 12</strong>, la condition est-elle vraie ?', ans: 'Oui', why: '12 > 10 est VRAI → avec OU, une seule condition vraie suffit → Oui.' }
              ]);
              return {
                enonce: sc.q,
                steps: [
                  { q: '1) Rappel logique : pour que (A ET B) soit vraie, que faut-il ?', aide: 'Distingue bien ET (les deux ensemble) et OU (au moins une des deux).', kind: 'select', choices: ['Les DEUX conditions doivent être vraies', 'Une seule suffit'], ans: 'Les DEUX conditions doivent être vraies', exp: 'ET exige les deux vraies ; OU exige au moins une vraie.' },
                  { q: '2) Conclus pour la condition donnée : Oui ou Non ?', aide: 'Teste chaque partie avec la valeur de x.', kind: 'select', choices: ['Oui', 'Non'], ans: sc.ans, exp: sc.why }
                ],
                finalQ: 'Condition vraie ?',
                finalKind: 'select', finalChoices: ['Oui', 'Non'], finalAns: sc.ans,
                corrLines: [sc.why],
                finalExp: sc.why
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 0, title: '5. Pont Scratch ↔ Calcul littéral',
        desc: 'Traduire un script Scratch en expression algébrique en fonction de x.',
        retenir: 'Suivre la variable x comme une lettre à chaque bloc pour obtenir l’expression finale.',
        subSkills: [
          {
            id: 's1', label: '1. Traduire en expression',
            gen: () => {
              const sc = pick([
                { b1: 'mettre [R] à (x × 3)', b2: 'ajouter (−5) à [R]', good: '3x − 5', w1: '3(x − 5)', w2: '−5x + 3' },
                { b1: 'mettre [R] à (x + 4)', b2: 'mettre [R] à (R × 2)', good: '2(x + 4)', w1: '2x + 4', w2: 'x + 8' },
                { b1: 'mettre [R] à (x × 4)', b2: 'ajouter (−7) à [R]', good: '4x − 7', w1: '4(x − 7)', w2: '−3x' }
              ]);
              const choices = [sc.good, sc.w1, sc.w2].sort(() => Math.random() - 0.5);
              return {
                enonce: 'Quelle expression littérale correspond à ce script Scratch ?',
                svg: svgScratchBlocks([
                  { c: 'var', txt: 'mettre [x] à (réponse)' },
                  { c: 'var', txt: sc.b1 },
                  { c: 'var', txt: sc.b2 }
                ]),
                steps: [
                  { q: '1) Faut-il mettre des parenthèses dans l’expression finale ?', aide: 'Si on fait une addition AVANT une multiplication, il faut des parenthèses !', kind: 'select', choices: ['Oui (addition avant multiplication)', 'Non (multiplication avant addition)'], ans: sc.good.includes('(') ? 'Oui (addition avant multiplication)' : 'Non (multiplication avant addition)', exp: sc.good.includes('(') ? 'L’addition est faite en premier, donc il faut des parenthèses !' : 'La multiplication est faite en premier : pas besoin de parenthèses.' },
                  { q: '2) Choisis l’expression algébrique exacte :', aide: 'Suis les deux blocs dans l’ordre.', kind: 'select', choices, ans: sc.good, exp: `Expression : <strong>${sc.good}</strong>.` }
                ],
                finalQ: 'Expression littérale :',
                finalKind: 'select', finalChoices: choices, finalAns: sc.good,
                corrLines: [`Bloc 1 : ${sc.b1}`, `Bloc 2 : ${sc.b2}`, `Expression finale : ${sc.good}.`],
                finalExp: `<strong>${sc.good}</strong>.`
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Variables : « mettre » vs « ajouter » (3 pts)', kind: 'multi',
            intro: 'Suis chaque bloc dans l’ordre exact.',
            items: [
              { lbl: 'a)', q: 'mettre A à 5 ; ajouter 4 à A ; mettre A à 12 ; ajouter 3 à A. Valeur finale de A ?', pts: 1.5, kind: 'num', ans: '15', corr: '« mettre A à 12 » écrase le 9 → 12 + 3 = 15.' },
              { lbl: 'b)', q: 'Vrai ou Faux : « mettre A à 12 » ajoute 12 à l’ancienne valeur de A.', pts: 1.5, kind: 'vf', ans: 'faux', corr: 'Faux : « mettre à » REMPLACE l’ancienne valeur.' }
            ]
          },
          {
            title: 'Exercice 2 • Script programme de calcul (4 pts)', kind: 'multi',
            intro: 'Script : mettre R à (x × 3) ; ajouter (−5) à R.',
            items: [
              { lbl: 'a)', q: 'Si on saisit x = 4 au départ, quelle est la valeur finale de R ?', pts: 2, kind: 'num', ans: '7', corr: '4 × 3 − 5 = 7.' },
              { lbl: 'b)', q: 'Quel nombre x faut-il saisir au départ pour obtenir R = 10 ?', pts: 2, kind: 'num', ans: '5', corr: '3x − 5 = 10 → 3x = 15 → x = 5.' }
            ]
          },
          {
            title: 'Exercice 3 • Boucle « répéter » (3 pts)', kind: 'multi',
            intro: 'Script : mettre S à 6 ; répéter 5 fois [ ajouter 4 à S ].',
            items: [
              { lbl: 'a)', q: 'De combien S augmente-t-il au total pendant la boucle ?', pts: 1, kind: 'num', ans: '20', corr: '5 × 4 = 20.' },
              { lbl: 'b)', q: 'Quelle est la valeur finale de S ?', pts: 2, kind: 'num', ans: '26', corr: '6 + 20 = 26.' }
            ]
          },
          {
            title: 'Exercice 4 • Tortue Scratch : Triangle équilatéral (5 pts)', kind: 'multi',
            intro: 'On veut tracer un triangle équilatéral de côté 80 pas avec « répéter 3 fois [ avancer de 80 ; tourner de ?° ] ».',
            items: [
              { lbl: 'a)', q: 'Quel angle (en °) faut-il saisir dans « tourner de ?° » (attention au piège 60° !) ?', pts: 3, kind: 'num', ans: '120', unit: '°', corr: 'Angle extérieur = 360° ÷ 3 = 120°.' },
              { lbl: 'b)', q: 'Quel est le périmètre total tracé par le lutin (en pas) ?', pts: 2, kind: 'num', ans: '240', unit: 'pas', corr: '3 × 80 = 240 pas.' }
            ]
          },
          {
            title: 'Exercice 5 • Instruction conditionnelle si / sinon (5 pts)', kind: 'multi',
            intro: 'Script : si (x > 8) alors [ mettre R à (x + 10) ] sinon [ mettre R à (x × 3) ].',
            items: [
              { lbl: 'a)', q: 'Que vaut R si x = 6 ?', pts: 2.5, kind: 'num', ans: '18', corr: '6 > 8 est faux → branche sinon : 6 × 3 = 18.' },
              { lbl: 'b)', q: 'Que vaut R si x = 14 ?', pts: 2.5, kind: 'num', ans: '24', corr: '14 > 8 est vrai → branche alors : 14 + 10 = 24.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis Scratch :',
          items: [
            { lbl: '1.', q: 'Spirale : « mettre L à 20 ; répéter 4 fois [ avancer de L ; tourner de 90° ; ajouter 10 à L ] ». Longueur TOTALE tracée (en pas) ?', ans: '140', unit: 'pas', corr: '20 + 30 + 40 + 50 = 140 pas.' },
            { lbl: '2.', q: 'Pour tracer un octogone régulier (8 côtés), de quel angle extérieur (en °) tourne le lutin ?', ans: '45', unit: '°', corr: '360° ÷ 8 = 45°.' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Suivi de variable (3 pts)', kind: 'multi',
            intro: 'Exécute ligne par ligne.',
            items: [
              { lbl: 'a)', q: 'mettre B à 10 ; ajouter (−3) à B ; ajouter (−3) à B. Valeur finale de B ?', pts: 1.5, kind: 'num', ans: '4', corr: '10 − 3 − 3 = 4.' },
              { lbl: 'b)', q: 'Vrai ou Faux : dans « mettre R à (x + 4) ; mettre R à (R × 2) », R vaut 2(x + 4).', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai.' }
            ]
          },
          {
            title: 'Exercice 2 • Script programme de calcul (4 pts)', kind: 'multi',
            intro: 'Script : mettre R à (x × 4) ; ajouter (−7) à R.',
            items: [
              { lbl: 'a)', q: 'Si x = 3 au départ, que vaut R ?', pts: 2, kind: 'num', ans: '5', corr: '3 × 4 − 7 = 5.' },
              { lbl: 'b)', q: 'Quel nombre x choisir au départ pour obtenir R = 21 ?', pts: 2, kind: 'num', ans: '7', corr: '4x − 7 = 21 → 4x = 28 → x = 7.' }
            ]
          },
          {
            title: 'Exercice 3 • Boucle multiplicative (3 pts)', kind: 'multi',
            intro: 'Script : mettre C à 2 ; répéter 4 fois [ mettre C à (C × 2) ].',
            items: [
              { lbl: 'a)', q: 'Que vaut C après les 2 premiers tours ?', pts: 1, kind: 'num', ans: '8', corr: '2 → 4 → 8.' },
              { lbl: 'b)', q: 'Quelle est la valeur finale de C après les 4 tours ?', pts: 2, kind: 'num', ans: '32', corr: '2 → 4 → 8 → 16 → 32.' }
            ]
          },
          {
            title: 'Exercice 4 • Tortue Scratch : Pentagone régulier (5 pts)', kind: 'multi',
            intro: 'Le lutin trace un pentagone régulier (5 côtés) de côté 50 pas.',
            items: [
              { lbl: 'a)', q: 'De quel angle extérieur (en °) le lutin tourne-t-il à chaque sommet ?', pts: 3, kind: 'num', ans: '72', unit: '°', corr: '360° ÷ 5 = 72°.' },
              { lbl: 'b)', q: 'Quel est le périmètre total tracé (en pas) ?', pts: 2, kind: 'num', ans: '250', unit: 'pas', corr: '5 × 50 = 250 pas.' }
            ]
          },
          {
            title: 'Exercice 5 • Condition si / sinon (5 pts)', kind: 'multi',
            intro: 'Script : si (x ≥ 10) alors [ R = x − 4 ] sinon [ R = x × 2 ].',
            items: [
              { lbl: 'a)', q: 'Que vaut R si x = 15 ?', pts: 2.5, kind: 'num', ans: '11', corr: '15 ≥ 10 vrai → 15 − 4 = 11.' },
              { lbl: 'b)', q: 'Que vaut R si x = 7 ?', pts: 2.5, kind: 'num', ans: '14', corr: '7 ≥ 10 faux → 7 × 2 = 14.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis Scratch :',
          items: [
            { lbl: '1.', q: 'Combien de degrés au total le lutin a-t-il tourné après « répéter 6 fois [ avancer de 50 ; tourner de 60° ] » ?', ans: '360', unit: '°', corr: '6 × 60° = 360°.' },
            { lbl: '2.', q: 'Spirale : mettre L à 10 ; répéter 5 fois [ avancer de L ; tourner de 90° ; ajouter 10 à L ]. Longueur totale (en pas) ?', ans: '150', unit: 'pas', corr: '10 + 20 + 30 + 40 + 50 = 150 pas.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 5. CHAPITRE 19 : MODÈLES EN BARRES (APPROFONDI ★★)
   *    5 parties • 9 sous-compétences • 4 sections cours • D.S. A/B (12 items / 20 pts)
   * ======================================================================== */
  DATA['modeles-en-barres'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'La modélisation en barres (Singapour) transforme un problème en schéma visuel de parts ÉGALES : 1) Retirer l’écart/constante au total ; 2) Compter TOUTES les parts égales ; 3) Diviser pour trouver 1 part ; 4) Répondre à la question exacte (petite ou grande part !).',
    piege: '1) « A a 3 fois plus que B et ensemble ils ont 64 € » → 3 + 1 = 4 parts égales (JAMAIS 3 !). 2) « A a 4 fois plus que B et 27 DE PLUS que B » → l’écart vaut 4 − 1 = 3 parts égales ! 3) Toujours vérifier son résultat en recomptant l’énoncé.',
    coursSections: [
      {
        title: '1. Modèle Comparaison (« de plus / de moins »)',
        boxTitle: 'Méthode en 2 temps',
        boxHtml: 'Deux grandeurs ont un total T et un écart E :<br>1) On <strong>retire l’écart E au total</strong> → on obtient <strong>2 parts égales</strong> : <code>T − E</code>.<br>2) <strong>Petite part</strong> = (T − E) ÷ 2 &nbsp;•&nbsp; <strong>Grande part</strong> = Petite part + E.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Deux frères ont 46 € ensemble ; l’aîné a 8 € de plus que le cadet.',
          '2 parts égales = 46 − 8 = 38 € → Cadet = 38 ÷ 2 = 19 € → Aîné = 19 + 8 = 27 € (vérif. 19 + 27 = 46 € ✓).'
        ],
        counterEx: 'Faire 46 ÷ 2 = 23 puis 23 + 8 = 31 est FAUX : 23 + 31 = 54 ≠ 46 € !'
      },
      {
        title: '2. Modèle Multiplicatif (« k fois plus » : Somme vs Écart)',
        boxTitle: 'Bien distinguer TOTAL (k + 1) et ÉCART (k − 1)',
        boxHtml: 'Si A possède <strong>k fois plus</strong> que B (B = 1 part, A = k parts) :<br>• <strong>Si on connaît le TOTAL ensemble :</strong> il y a <strong>k + 1 parts égales</strong> → 1 part = Total ÷ (k + 1).<br>• <strong>Si on connaît l’ÉCART « de plus » :</strong> A dépasse B de <strong>k − 1 parts égales</strong> → 1 part = Écart ÷ (k − 1).',
        seyesTitle: 'Exemples comparés',
        seyesLines: [
          'Pull = 3 × Tee-shirt, TOTAL = 64 € → 3 + 1 = 4 parts → Tee-shirt = 64 ÷ 4 = 16 € (Pull = 48 €).',
          'Maya = 4 × Léo, et Maya a 27 billes DE PLUS → 4 − 1 = 3 parts = 27 → Léo = 27 ÷ 3 = 9 billes.'
        ]
      },
      {
        title: '3. Modèle Fractions de barre (Partage en parts égales)',
        boxTitle: 'Passer par 1 part (fraction unitaire 1/d)',
        boxHtml: 'Une barre découpée en <em>d</em> cases égales permet de retrouver le <strong>total</strong> ou le <strong>reste</strong> sans aucune formule compliquée :<br>1) Trouver la valeur d’<strong>une seule case</strong> (÷ numérateur).<br>2) Multiplier par le nombre de cases demandées (total = × d ; reste = × (d − n)).',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Les 3/5 d’un réservoir représentent 45 L → 3 cases = 45 L → 1 case = 45 ÷ 3 = 15 L.',
          'Total (5 cases) = 5 × 15 = 75 L • Partie vide (2 cases) = 2 × 15 = 30 L.'
        ]
      },
      {
        title: '4. Pont Modèles en barres ↔ Équations (ax + b = c)',
        boxTitle: 'Même raisonnement, écriture algébrique',
        boxHtml: 'Dessiner une barre de <em>n</em> cases « x » suivie d’un bloc constant « +b » donne visuellement l’équation <strong>nx + b = Total</strong> : on enlève b, puis on divise par n.',
        brevetModel: '« Soit x le prix d’un cahier. 4x + 7 = 23 → 4x = 23 − 7 = 16 → x = 16 ÷ 4 = <strong>4 €</strong>. Vérification : 4×4 + 7 = 23 € ✓. »'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Comparaison (« de plus »)',
        desc: 'Retirer l’écart pour trouver la petite part, puis la grande part.',
        retenir: '2 parts égales = Total − Écart → Petite = (Total − Écart) ÷ 2 • Grande = Petite + Écart.',
        subSkills: [
          {
            id: 's1', label: '1. Trouver la petite part',
            gen: () => {
              const sm = randInt(10, 38), diff = randInt(2, 12) * 2, tot = 2 * sm + diff;
              return {
                enonce: `Léo et Maya ont <strong>${tot} €</strong> ensemble. Maya a <strong>${diff} € de plus</strong> que Léo. Combien a <strong>Léo</strong> ?`,
                svg: svgBarModel([
                  { label: 'Léo', segs: [{ w: 120, fill: '#dbeafe', txt: '1 part (?)' }] },
                  { label: 'Maya', segs: [{ w: 120, fill: '#dbeafe', txt: '1 part' }, { w: 62, fill: '#fef3c7', txt: `+ ${diff} €` }] }
                ], `Total = ${tot} €`),
                steps: [
                  { q: `Retire l’écart (${diff} €) : combien valent les 2 parts égales (${tot} − ${diff}) ?`, aide: `Enlève le bloc jaune.`, kind: 'num', ans: String(tot - diff), unit: '€', exp: `2 parts = <strong>${tot - diff} €</strong>.` },
                  { q: `Divise par 2 pour trouver la part de Léo (en €) :`, aide: `${tot - diff} ÷ 2.`, kind: 'num', ans: String(sm), unit: '€', exp: `Léo a <strong>${sm} €</strong>.` }
                ],
                finalQ: 'Somme de Léo (en €) :',
                finalKind: 'num', finalAns: String(sm), finalUnit: '€',
                corrLines: [`On retire l’écart au total : ${tot} − ${diff} = ${tot - diff} € (2 parts égales).`, `Part de Léo = ${tot - diff} ÷ 2 = ${sm} € (et Maya a ${sm + diff} €).`],
                finalExp: `(${tot} − ${diff}) ÷ 2 = <strong>${sm} €</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Trouver la grande part',
            gen: () => {
              const sm = randInt(8, 32), diff = randInt(3, 20) * 2, big = sm + diff, tot = sm + big;
              return {
                enonce: `Une raquette et une balle coûtent <strong>${tot} €</strong>. La raquette coûte <strong>${diff} € de plus</strong> que la balle. Quel est le prix de la <strong>RAQUETTE</strong> ?`,
                svg: svgBarModel([
                  { label: 'Balle', segs: [{ w: 100, fill: '#dcfce7', txt: '1 part' }] },
                  { label: 'Raquette', segs: [{ w: 100, fill: '#dcfce7', txt: '1 part' }, { w: 84, fill: '#fef3c7', txt: `+ ${diff} €` }] }
                ], `Total = ${tot} €`),
                steps: [
                  { q: `Trouve d’abord la petite part (balle) = (${tot} − ${diff}) ÷ 2 (en €) :`, aide: `${tot - diff} ÷ 2.`, kind: 'num', ans: String(sm), unit: '€', exp: `Balle = <strong>${sm} €</strong>.` },
                  { q: `Ajoute l’écart (${diff} €) pour obtenir le prix de la RAQUETTE (en €) :`, aide: `${sm} + ${diff}.`, kind: 'num', ans: String(big), unit: '€', exp: `Raquette = <strong>${big} €</strong> (vérif. ${sm} + ${big} = ${tot} € ✓).` }
                ],
                finalQ: 'Prix de la raquette (en €) :',
                finalKind: 'num', finalAns: String(big), finalUnit: '€',
                finalTraps: [{ match: String(sm), msg: `⚠️ ${sm} € est le prix de la BALLE ! On demande la RAQUETTE (${sm} + ${diff} = ${big} €).` }],
                corrLines: [`2 parts égales = ${tot} − ${diff} = ${tot - diff} €.`, `Prix de la balle = ${tot - diff} ÷ 2 = ${sm} €.`, `Prix de la raquette = ${sm} + ${diff} = ${big} € (vérif. : ${sm} + ${big} = ${tot} €).`],
                finalExp: `Balle = ${sm} € → Raquette = ${sm} + ${diff} = <strong>${big} €</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Multiplicatif (« k fois plus »)',
        desc: 'Total connu (k + 1 parts) ET Écart connu (k − 1 parts).',
        retenir: 'Total connu → ÷ (k + 1) • Écart « de plus » connu → ÷ (k − 1) !',
        subSkills: [
          {
            id: 's1', label: '1. Total connu (k + 1 parts)',
            gen: () => {
              const k = randInt(2, 5), one = randInt(6, 28), parts = k + 1, tot = one * parts;
              return {
                enonce: `Un pull coûte <strong>${k} fois plus cher</strong> qu’un tee-shirt. Ensemble, ils coûtent <strong>${tot} €</strong>. Quel est le prix du <strong>tee-shirt</strong> ?`,
                svg: svgBarModel([
                  { label: 'Tee-shirt', segs: [{ w: 48, fill: '#dcfce7', txt: '1' }] },
                  { label: 'Pull', segs: Array.from({ length: k }, () => ({ w: 48, fill: '#dbeafe', txt: '1' })) }
                ], `Total = ${tot} € (${parts} parts égales)`),
                steps: [
                  { q: `Combien de parts égales au total (1 + ${k}) ?`, aide: 'N’oublie pas la part du tee-shirt !', kind: 'num', ans: String(parts), exp: `<strong>${parts} parts</strong>.` },
                  { q: `Prix du tee-shirt = ${tot} ÷ ${parts} (en €) :`, aide: `Divise ${tot} par ${parts}.`, kind: 'num', ans: String(one), unit: '€', exp: `Tee-shirt = <strong>${one} €</strong> (Pull = ${k * one} €).` }
                ],
                finalQ: 'Prix du tee-shirt (en €) :',
                finalKind: 'num', finalAns: String(one), finalUnit: '€',
                finalTraps: [{ match: String(Math.round((tot / k) * 10) / 10), msg: `⚠️ Il y a ${k} + 1 = ${parts} parts égales au total !` }],
                corrLines: [`Nombre total de parts égales : 1 + ${k} = ${parts} parts.`, `Prix du tee-shirt (1 part) = ${tot} ÷ ${parts} = ${one} € (et Pull = ${k * one} €).`],
                finalExp: `${tot} ÷ ${parts} = <strong>${one} €</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Écart connu (k − 1 parts)',
            retenir: 'Si A a k fois plus que B et E de plus que B, alors E = (k − 1) parts égales !',
            gen: () => {
              const k = randInt(3, 6), one = randInt(6, 35), diffParts = k - 1, diffVal = one * diffParts;
              return {
                enonce: `Maya a <strong>${k} fois plus</strong> de billes que Léo, et elle a <strong>${diffVal} billes DE PLUS</strong> que Léo. Combien Léo a-t-il de billes ?`,
                svg: svgBarModel([
                  { label: 'Léo', segs: [{ w: 44, fill: '#dcfce7', txt: '1' }] },
                  { label: 'Maya', segs: [{ w: 44, fill: '#dcfce7', txt: '1' }, ...Array.from({ length: diffParts }, () => ({ w: 44, fill: '#fef3c7', txt: '1' }))] }
                ], `Écart jaune (${diffParts} parts) = ${diffVal} billes`),
                steps: [
                  { q: `Combien de parts représentent les ${diffVal} billes DE PLUS (${k} − 1) ?`, aide: 'Compte uniquement les cases jaunes qui dépassent la barre de Léo.', kind: 'num', ans: String(diffParts), exp: `Écart = <strong>${diffParts} parts égales</strong>.` },
                  { q: `Calcule 1 part = ${diffVal} ÷ ${diffParts} (billes de Léo) :`, aide: `Divise ${diffVal} par ${diffParts}.`, kind: 'num', ans: String(one), unit: 'billes', exp: `Léo a <strong>${one} billes</strong> (et Maya en a ${k * one}).` }
                ],
                finalQ: 'Nombre de billes de Léo :',
                finalKind: 'num', finalAns: String(one), finalUnit: 'billes',
                finalTraps: [{ match: String(Math.round((diffVal / k) * 10) / 10), msg: `⚠️ L’écart « de plus » représente ${k} − 1 = ${diffParts} parts (pas ${k}) !` }],
                corrLines: [`L’écart « de plus » correspond à ${k} − 1 = ${diffParts} parts égales.`, `1 part (Léo) = ${diffVal} ÷ ${diffParts} = ${one} billes (et Maya = ${k * one} billes).`],
                finalExp: `${diffVal} ÷ ${diffParts} = <strong>${one} billes</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Fractions de barre',
        desc: 'Retrouver la capacité totale ou la partie restante via 1 case unitaire.',
        retenir: 'Diviser la quantité connue par ses cases, puis multiplier par les cases cherchées.',
        subSkills: [
          {
            id: 's1', label: '1. Retrouver le total',
            gen: () => {
              const den = randInt(4, 7), num = randInt(2, den - 1), one = randInt(5, 24);
              const known = num * one, tot = den * one;
              return {
                enonce: `Les <strong>${fr(num, den)}</strong> d’une citerne représentent <strong>${known} L</strong>. Quelle est sa capacité <strong>TOTALE</strong> (en L) ?`,
                svg: svgBarModel([
                  { label: 'Citerne', segs: Array.from({ length: den }, (_, i) => ({ w: Math.floor(210 / den), fill: i < num ? '#3b82f6' : '#e2e8f0', txt: '1/' + den, txtCol: i < num ? '#fff' : '#334155' })) }
                ], `${num} cases bleues = ${known} L → Total (${den} cases) = ?`),
                steps: [
                  { q: `Valeur d’1 seule case (${known} ÷ ${num}, en L) :`, aide: `Divise ${known} par ${num}.`, kind: 'num', ans: String(one), unit: 'L', exp: `1 case = <strong>${one} L</strong>.` },
                  { q: `Capacité totale (${den} × ${one}, en L) :`, aide: `Multiplie ${one} par ${den}.`, kind: 'num', ans: String(tot), unit: 'L', exp: `Total = <strong>${tot} L</strong>.` }
                ],
                finalQ: 'Capacité totale (en L) :',
                finalKind: 'num', finalAns: String(tot), finalUnit: 'L',
                corrLines: [`${num} cases représentent ${known} L, donc 1 case = ${known} ÷ ${num} = ${one} L.`, `Capacité totale (${den} cases) = ${den} × ${one} = ${tot} L.`],
                finalExp: `(${known} ÷ ${num}) × ${den} = <strong>${tot} L</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Trouver le reste',
            gen: () => {
              const den = 5, num = pick([2, 3]), one = randInt(4, 22), known = num * one, rem = (den - num) * one;
              return {
                enonce: `Un randonneur a déjà parcouru les <strong>${fr(num, den)}</strong> d’un sentier, soit <strong>${known} km</strong>. Combien de <strong>km lui reste-t-il</strong> à marcher ?`,
                svg: svgBarModel([
                  { label: 'Sentier', segs: Array.from({ length: den }, (_, i) => ({ w: 42, fill: i < num ? '#16a34a' : '#fef3c7', txt: '1/5', txtCol: i < num ? '#fff' : '#78350f' })) }
                ], `${num} cases vertes = ${known} km → Reste (${den - num} cases jaunes) = ?`),
                steps: [
                  { q: `Valeur d’1 case (${known} ÷ ${num}, en km) :`, aide: `${known} ÷ ${num}.`, kind: 'num', ans: String(one), unit: 'km', exp: `1 case = <strong>${one} km</strong>.` },
                  { q: `Il reste ${den - num} cases jaunes. Calcule la distance restante (${den - num} × ${one}, en km) :`, aide: `${den - num} × ${one}.`, kind: 'num', ans: String(rem), unit: 'km', exp: `Reste = <strong>${rem} km</strong>.` }
                ],
                finalQ: 'Distance restante (en km) :',
                finalKind: 'num', finalAns: String(rem), finalUnit: 'km',
                corrLines: [`${num} cases représentent ${known} km, donc 1 case = ${known} ÷ ${num} = ${one} km.`, `Il reste ${den - num} cases : ${den - num} × ${one} = ${rem} km.`],
                finalExp: `1 case = ${one} km → ${den - num} cases restantes = <strong>${rem} km</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Pont Barres ↔ Équations',
        desc: 'Passer du schéma en barres à l’équation ax + b = c.',
        retenir: 'n cases « x » + constante b = Total ⇔ nx + b = Total.',
        subSkills: [
          {
            id: 's1', label: '1. Résoudre ax + b = c',
            gen: () => {
              const n = randInt(3, 6), u = randInt(4, 15), ex = randInt(3, 14), tot = n * u + ex;
              return {
                enonce: `<strong>${n} articles identiques</strong> et 1 accessoire à <strong>${ex} €</strong> coûtent <strong>${tot} €</strong>. Prix d’1 article ?`,
                svg: svgBarModel([
                  { label: 'Achat', segs: [...Array.from({ length: n }, () => ({ w: 34, fill: '#dbeafe', txt: 'x' })), { w: 54, fill: '#fef3c7', txt: `+${ex}€` }] }
                ], `Équation : ${n}x + ${ex} = ${tot}`),
                steps: [
                  { q: `Enlève ${ex} € au total : que vaut ${n}x (${tot} − ${ex}) ?`, aide: `${tot} − ${ex}.`, kind: 'num', ans: String(tot - ex), unit: '€', exp: `${n}x = <strong>${tot - ex} €</strong>.` },
                  { q: `Divise par ${n} pour trouver x (en €) :`, aide: `${tot - ex} ÷ ${n}.`, kind: 'num', ans: String(u), unit: '€', exp: `<strong>x = ${u} €</strong>.` }
                ],
                finalQ: 'Prix d’un article (en €) :',
                finalKind: 'num', finalAns: String(u), finalUnit: '€',
                corrLines: [`Équation associée au schéma : ${n}x + ${ex} = ${tot}`, `${n}x = ${tot} − ${ex} = ${tot - ex}`, `x = ${tot - ex} ÷ ${n} = ${u} €.`],
                finalExp: `${n}x + ${ex} = ${tot} → <strong>x = ${u} €</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 2, title: '5. Problèmes en 2 étapes (Singapour)',
        desc: 'Remonter une dépense combinant fraction + montant fixe.',
        retenir: 'Reconstruire la barre par la fin (ce qui reste + montant fixe = fraction restante).',
        subSkills: [
          {
            id: 's1', label: '1. Remonter par la fin',
            gen: () => {
              const fD = pick([3, 4, 5]), remN = fD - 1, oneU = randInt(6, 18), sum2 = remN * oneU;
              const fixE = randInt(4, Math.min(14, sum2 - 4)), leftE = sum2 - fixE;
              const sc = { q: `Léo dépense <strong>1/${fD}</strong> de son argent de poche, puis encore <strong>${fixE} €</strong>. Il lui reste <strong>${leftE} €</strong>. Combien avait-il AU DÉPART (en €) ?`, remFracN: remN, remFracD: fD, sum2, one: oneU, ans: fD * oneU };
              return {
                enonce: sc.q,
                steps: [
                  { q: `Avant la 2ᵉ dépense fixe, quelle somme représentaient les ${sc.remFracN}/${sc.remFracD} restants ?`, aide: 'Additionne ce qui reste + la dépense fixe !', kind: 'num', ans: String(sc.sum2), unit: '€', exp: `${sc.remFracN}/${sc.remFracD} = <strong>${sc.sum2} €</strong>.` },
                  { q: `Donc 1/${sc.remFracD} vaut ${sc.sum2} ÷ ${sc.remFracN} = ${sc.one} €. Quelle était la somme TOTALE de départ (${sc.remFracD} × ${sc.one}, en €) ?`, aide: `Multiplie ${sc.one} € par ${sc.remFracD}.`, kind: 'num', ans: String(sc.ans), unit: '€', exp: `Somme de départ = <strong>${sc.ans} €</strong>.` }
                ],
                finalQ: 'Somme de départ (en €) :',
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: '€',
                corrLines: [`Les ${sc.remFracN}/${sc.remFracD} restants représentent ${sc.sum2} €.`, `Donc 1/${sc.remFracD} = ${sc.sum2} ÷ ${sc.remFracN} = ${sc.one} €.`, `Somme de départ (${sc.remFracD} parts) = ${sc.remFracD} × ${sc.one} = ${sc.ans} €.`],
                finalExp: `${sc.remFracN}/${sc.remFracD} = ${sc.sum2} € → 1/${sc.remFracD} = ${sc.one} € → Départ = <strong>${sc.ans} €</strong>.`
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Modèle Comparaison (4 pts)', kind: 'multi',
            intro: 'Deux frères ont 46 € ensemble. L’aîné a 8 € de plus que le cadet. Dessine le schéma en barres sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Quelle est la somme du CADET (en €) ?', pts: 2, kind: 'num', ans: '19', unit: '€', corr: '(46 − 8) ÷ 2 = 19 €.' },
              { lbl: 'b)', q: 'Quelle est la somme de l’AÎNÉ (en €) ?', pts: 2, kind: 'num', ans: '27', unit: '€', corr: '19 + 8 = 27 € (19 + 27 = 46 € ✓).' }
            ]
          },
          {
            title: 'Exercice 2 • Modèle Multiplicatif — Total connu (4 pts)', kind: 'multi',
            intro: 'Un pull coûte 3 fois plus cher qu’un tee-shirt. Ensemble, ils coûtent 64 €.',
            items: [
              { lbl: 'a)', q: 'Quel est le prix du TEE-SHIRT (en €) ?', pts: 2, kind: 'num', ans: '16', unit: '€', corr: '3 + 1 = 4 parts → 64 ÷ 4 = 16 €.' },
              { lbl: 'b)', q: 'Quel est le prix du PULL (en €) ?', pts: 2, kind: 'num', ans: '48', unit: '€', corr: '3 × 16 = 48 €.' }
            ]
          },
          {
            title: 'Exercice 3 • Modèle Fractions de barre (4 pts)', kind: 'multi',
            intro: `Les ${fr(3, 5)} d’un réservoir d’eau représentent 45 litres.`,
            items: [
              { lbl: 'a)', q: 'Quelle est la capacité TOTALE du réservoir (en L) ?', pts: 2, kind: 'num', ans: '75', unit: 'L', corr: '1/5 = 15 L → 5 × 15 = 75 L.' },
              { lbl: 'b)', q: 'Combien de litres manque-t-il pour le remplir complètement ?', pts: 2, kind: 'num', ans: '30', unit: 'L', corr: '2/5 × 75 = 30 L (ou 75 − 45).' }
            ]
          },
          {
            title: 'Exercice 4 • Modèle Multi-étapes ↔ Équation (4 pts)', kind: 'multi',
            intro: '4 cahiers identiques et une trousse à 7 € coûtent 23 €.',
            items: [
              { lbl: 'a)', q: 'Quelle équation correspond au schéma en barres ?', pts: 1.5, kind: 'choice', choices: ['4x + 7 = 23', '7x + 4 = 23', '4(x + 7) = 23'], ans: '4x + 7 = 23', corr: '4x + 7 = 23.' },
              { lbl: 'b)', q: 'Quel est le prix d’un cahier (en €) ?', pts: 2.5, kind: 'num', ans: '4', unit: '€', corr: '4x = 16 → x = 4 €.' }
            ]
          },
          {
            title: 'Exercice 5 • Écart multiplicatif (4 pts)', kind: 'multi',
            intro: 'Maya a 4 fois plus de billes que Léo. Elle a 27 billes DE PLUS que Léo.',
            items: [
              { lbl: 'a)', q: 'Combien Léo a-t-il de billes ?', pts: 2, kind: 'num', ans: '9', unit: 'billes', corr: '4 − 1 = 3 parts = 27 → Léo = 9 billes.' },
              { lbl: 'b)', q: 'Combien Maya a-t-elle de billes ?', pts: 2, kind: 'num', ans: '36', unit: 'billes', corr: '4 × 9 = 36 billes (vérif. 36 − 9 = 27 ✓).' }
            ]
          }
        ],
        defi: {
          intro: 'Dans un collège, il y a 3 fois plus de 4e que de 3e, et 20 élèves de 5e de plus que de 3e. Au total, ces trois niveaux comptent 270 élèves.',
          items: [
            { lbl: '1.', q: 'Combien y a-t-il d’élèves de 3e ?', ans: '50', unit: 'élèves', corr: '5 parts + 20 = 270 → 5 parts = 250 → 50 élèves de 3e.' },
            { lbl: '2.', q: 'Déduis-en le nombre d’élèves de 4e :', ans: '150', unit: 'élèves', corr: '3 × 50 = 150 élèves de 4e.' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Modèle Comparaison (4 pts)', kind: 'multi',
            intro: 'Une raquette et une balle coûtent 54 €. La raquette coûte 40 € de plus que la balle.',
            items: [
              { lbl: 'a)', q: 'Prix de la BALLE (en €) ?', pts: 2, kind: 'num', ans: '7', unit: '€', corr: '(54 − 40) ÷ 2 = 7 €.' },
              { lbl: 'b)', q: 'Prix de la RAQUETTE (en €) ?', pts: 2, kind: 'num', ans: '47', unit: '€', corr: '7 + 40 = 47 € (7 + 47 = 54 € ✓).' }
            ]
          },
          {
            title: 'Exercice 2 • Modèle Multiplicatif (4 pts)', kind: 'multi',
            intro: 'Un père est 4 fois plus âgé que son fils. La somme de leurs âges est 55 ans.',
            items: [
              { lbl: 'a)', q: 'Quel âge a le FILS (en ans) ?', pts: 2, kind: 'num', ans: '11', unit: 'ans', corr: '4 + 1 = 5 parts → 55 ÷ 5 = 11 ans.' },
              { lbl: 'b)', q: 'Quel âge a le PÈRE (en ans) ?', pts: 2, kind: 'num', ans: '44', unit: 'ans', corr: '4 × 11 = 44 ans.' }
            ]
          },
          {
            title: 'Exercice 3 • Modèle Fractions de barre (4 pts)', kind: 'multi',
            intro: `Les ${fr(2, 5)} d’un parcours de trail mesurent 14 km.`,
            items: [
              { lbl: 'a)', q: 'Longueur TOTALE du parcours (en km) ?', pts: 2, kind: 'num', ans: '35', unit: 'km', corr: '1/5 = 7 km → 5 × 7 = 35 km.' },
              { lbl: 'b)', q: 'Quelle distance reste-t-il à parcourir (en km) ?', pts: 2, kind: 'num', ans: '21', unit: 'km', corr: '3/5 × 35 = 21 km (35 − 14).' }
            ]
          },
          {
            title: 'Exercice 4 • Modèle Multi-étapes ↔ Équation (4 pts)', kind: 'multi',
            intro: '3 places de cinéma et un pop-corn à 6 € coûtent 33 €.',
            items: [
              { lbl: 'a)', q: 'Quelle équation traduit ce problème ?', pts: 1.5, kind: 'choice', choices: ['3x + 6 = 33', '6x + 3 = 33', '3(x + 6) = 33'], ans: '3x + 6 = 33', corr: '3x + 6 = 33.' },
              { lbl: 'b)', q: 'Prix d’une place de cinéma (en €) ?', pts: 2.5, kind: 'num', ans: '9', unit: '€', corr: '3x = 27 → x = 9 €.' }
            ]
          },
          {
            title: 'Exercice 5 • Écart multiplicatif (4 pts)', kind: 'multi',
            intro: 'Un vélo coûte 5 fois plus cher qu’un casque, et coûte 160 € DE PLUS que le casque.',
            items: [
              { lbl: 'a)', q: 'Prix du CASQUE (en €) ?', pts: 2, kind: 'num', ans: '40', unit: '€', corr: '5 − 1 = 4 parts = 160 € → 40 €.' },
              { lbl: 'b)', q: 'Prix du VÉLO (en €) ?', pts: 2, kind: 'num', ans: '200', unit: '€', corr: '5 × 40 = 200 € (200 − 40 = 160 € ✓).' }
            ]
          }
        ],
        defi: {
          intro: 'Défis Singapour :',
          items: [
            { lbl: '1.', q: 'Léo dépense 1/3 de son argent de poche puis encore 8 € : il lui reste 12 €. Combien avait-il AU DÉPART (en €) ?', ans: '30', unit: '€', corr: '2/3 = 20 € → 1/3 = 10 € → Départ = 30 €.' },
            { lbl: '2.', q: 'Un nombre augmenté de son double donne 45. Quel est ce nombre ?', ans: '15', unit: '', corr: '3 parts = 45 → 15.' }
          ]
        }
      }
    }
  };
})();
