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
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : VOCABULAIRE, FORMULE & VALEUR DU COSINUS
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Vocabulaire, Formule & Valeur du cosinus',
        exercises: [
          {
            num: 1, title: 'Identifier hypoténuse et côté adjacent', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Hypoténuse', 'Côté adjacent à un angle aigu'],
            hint: `L'hypoténuse est en face de l'angle droit. Le côté adjacent relie l'<strong>angle droit</strong> à l'<strong>angle aigu étudié</strong>.`,
            statement: `<p>On considère le triangle ABC rectangle en A ci-dessous :</p>
              <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', angleAt:'B', caption:'ABC rectangle en A' })}</div>
              <ol>
                <li>Quelle est l'<strong>hypoténuse</strong> de ce triangle ?</li>
                <li>Quel est le <strong>côté adjacent</strong> à l'angle ${ang('B')} ?</li>
                <li>Quel est le <strong>côté adjacent</strong> à l'angle ${ang('C')} ?</li>
                <li>Écris la formule de <strong>cos(${ang('B')})</strong> puis de <strong>cos(${ang('C')})</strong>.</li>
              </ol>`,
            items: [
              { badge: '1. Hypoténuse', html: `<span class="ans-value">[BC]</span> (en face de l'angle droit A)` },
              { badge: '2. Adj. à B', html: `<span class="ans-value">[AB]</span>` },
              { badge: '3. Adj. à C', html: `<span class="ans-value">[AC]</span>` },
              { badge: '4. Formules', html: `cos(${ang('B')}) = <span class="ans-value">${frac('AB', 'BC')}</span> &nbsp;•&nbsp; cos(${ang('C')}) = <span class="ans-value">${frac('AC', 'BC')}</span>` }
            ]
          },
          {
            num: 2, title: 'Calculer la valeur du cosinus (Fraction & Décimal)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Définition du cosinus', 'Calcul du rapport'],
            hint: `Divise la longueur du <strong>côté adjacent</strong> par la longueur de l'<strong>hypoténuse</strong>.`,
            statement: `<p>Dans un triangle ABC rectangle en A, on donne <strong>AB = 8 cm</strong>, <strong>AC = 6 cm</strong> et <strong>BC = 10 cm</strong>.</p>
              <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAB:'8 cm', sideAC:'6 cm', sideBC:'10 cm', angleAt:'B', caption:'ABC rectangle en A' })}</div>
              <ol>
                <li>Calcule la valeur exacte de <strong>cos(${ang('B')})</strong>.</li>
                <li>Calcule la valeur exacte de <strong>cos(${ang('C')})</strong>.</li>
              </ol>`,
            items: [
              { badge: 'cos(B)', html: calcLine(`cos(${ang('B')})`, `${frac('AB', 'BC')} = ${frac('8', '10')}`, '0,8') },
              { badge: 'cos(C)', html: calcLine(`cos(${ang('C')})`, `${frac('AC', 'BC')} = ${frac('6', '10')}`, '0,6') }
            ],
            generate() {
              const triples = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [5, 12, 13], [8, 15, 17]];
              const [ac, ab, bc] = pick(triples);
              return {
                statement: `<p>Dans un triangle ABC rectangle en A, on donne <strong>AB = ${ab} cm</strong>, <strong>AC = ${ac} cm</strong> et <strong>BC = ${bc} cm</strong>.</p>
                  <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAB:`${ab} cm`, sideAC:`${ac} cm`, sideBC:`${bc} cm`, angleAt:'B', caption:'ABC rectangle en A' })}</div>
                  <ol>
                    <li>Calcule <strong>cos(${ang('B')})</strong> (en fraction et arrondi au centième si besoin).</li>
                    <li>Calcule <strong>cos(${ang('C')})</strong> (en fraction et arrondi au centième si besoin).</li>
                  </ol>`,
                items: [
                  { badge: 'cos(B)', html: calcLine(`cos(${ang('B')})`, frac(String(ab), String(bc)), fmtFr(Number((ab / bc).toFixed(2))), ab / bc === Number((ab / bc).toFixed(2)) ? '=' : '≈') },
                  { badge: 'cos(C)', html: calcLine(`cos(${ang('C')})`, frac(String(ac), String(bc)), fmtFr(Number((ac / bc).toFixed(2))), ac / bc === Number((ac / bc).toFixed(2)) ? '=' : '≈') }
                ]
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Les 3 pièges du cosinus)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Pièges classiques du cosinus'],
            hint: `Rappel : le cosinus est <strong>toujours compris entre 0 et 1</strong>, et l'hypoténuse est toujours au <strong>dénominateur</strong> !`,
            statement: `<p>Dans un triangle ABC rectangle en A (AB = 4 cm, AC = 3 cm, BC = 5 cm), trois élèves calculent cos(${ang('B')}) :</p>
              <ul>
                <li><strong>Dylan</strong> écrit : cos(${ang('B')}) = ${frac('5', '4')} = <strong>1,25</strong></li>
                <li><strong>Chloé</strong> écrit : cos(${ang('B')}) = ${frac('3', '5')} = <strong>0,6</strong></li>
                <li><strong>Liam</strong> trouve cos(60°) = −0,952 sur sa calculatrice.</li>
              </ul>
              <ol>
                <li>Explique l'erreur ou le problème rencontré par chacun des trois élèves.</li>
                <li>Donne les bonnes valeurs de cos(${ang('B')}) et de cos(60°).</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des 3 erreurs',
                response: `<strong>Dylan</strong> a inversé la fraction (hypoténuse en haut) : un cosinus ne peut <strong>jamais dépasser 1</strong>.<br><strong>Chloé</strong> a utilisé le côté <em>opposé</em> (AC = 3) au lieu du côté <em>adjacent</em> (AB = 4).<br><strong>Liam</strong> a laissé sa calculatrice en mode <strong>RADIANS</strong> au lieu de <strong>DEGRÉS</strong> !`
              },
              {
                title: 'Question 2 — Bonnes valeurs',
                calc: `${calcLine(`cos(${ang('B')})`, frac('4', '5'), '0,8')}<div style="margin-top:6px;">${calcLine('cos(60°)', 'en mode DEGRÉS', '0,5')}</div>`,
                response: `On a <strong>cos(${ang('B')}) = 0,8</strong> et <strong>cos(60°) = 0,5</strong>.`
              }
            ]
          },
          {
            num: 4, title: 'Calculatrice : cos et arccos (Mode DEGRÉS)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Utilisation de la calculatrice', 'cos et arccos'],
            hint: `Vérifie le petit <strong>D</strong> ou <strong>DEG</strong> en haut de l'écran de ta calculatrice !`,
            statement: `<p>À l'aide de la calculatrice (en mode DEGRÉS), donne :</p>
              <ol>
                <li><strong>cos(30°)</strong> (arrondi au centième) ;</li>
                <li><strong>cos(45°)</strong> (arrondi au centième) ;</li>
                <li>La mesure de l'angle aigu tel que <strong>cos(Â) = 0,5</strong> ;</li>
                <li>La mesure de l'angle aigu tel que <strong>cos(Â) = 0,8</strong> (arrondi au degré près).</li>
              </ol>`,
            items: [
              { badge: '1. cos(30°)', html: calcLine('cos(30°)', '', '0,87', '≈') },
              { badge: '2. cos(45°)', html: calcLine('cos(45°)', '', '0,71', '≈') },
              { badge: '3. arccos(0,5)', html: calcLine('Â', 'arccos(0,5)', '60°') },
              { badge: '4. arccos(0,8)', html: calcLine('Â', 'arccos(0,8)', '37°', '≈') }
            ]
          },
          {
            num: 5, title: 'Choisir la bonne formule dans un triangle tourné', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Identifier hypoténuse et adjacent', 'Écrire le cosinus'],
            hint: `Commence toujours par repérer la lettre de l'<strong>angle droit</strong> : l'hypoténuse est le segment formé par les <strong>deux autres lettres</strong> !`,
            statement: `<p>Écris l'égalité du cosinus demandée dans chacun des triangles rectangles suivants :</p>
              <ol>
                <li>Triangle <strong>DEF</strong> rectangle en <strong>E</strong> → écris <strong>cos(${ang('D')})</strong> ;</li>
                <li>Triangle <strong>IJK</strong> rectangle en <strong>K</strong> → écris <strong>cos(${ang('J')})</strong> ;</li>
                <li>Triangle <strong>MNP</strong> rectangle en <strong>M</strong> → écris <strong>cos(${ang('P')})</strong> ;</li>
                <li>Triangle <strong>RST</strong> rectangle en <strong>S</strong> → écris <strong>cos(${ang('T')})</strong>.</li>
              </ol>`,
            items: [
              { badge: '1. DEF (E)', html: calcLine(`cos(${ang('D')})`, '', frac('DE', 'DF')) },
              { badge: '2. IJK (K)', html: calcLine(`cos(${ang('J')})`, '', frac('JK', 'IJ')) },
              { badge: '3. MNP (M)', html: calcLine(`cos(${ang('P')})`, '', frac('MP', 'NP')) },
              { badge: '4. RST (S)', html: calcLine(`cos(${ang('T')})`, '', frac('ST', 'RT')) }
            ]
          },
          {
            num: 6, title: 'Premier calcul mental avec cos(60°) = 0,5', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer le côté adjacent', 'Valeur remarquable cos(60°)'],
            hint: `Sans calculatrice : utilise <strong>cos(60°) = 0,5</strong> !`,
            statement: `<p>Le triangle ABC est rectangle en A avec <strong>BC = 14 cm</strong> et <strong>${ang('B')} = 60°</strong>.</p>
              <p>Calcule mentalement la longueur <strong>AB</strong> en utilisant <strong>cos(60°) = 0,5</strong>.</p>`,
            steps: cosSteps({
              tri: 'ABC', ra: 'A', angleName: 'B', adjName: 'AB', hypName: 'BC',
              eqValHtml: `cos(60°) = ${frac('AB', '14')} &nbsp;⇒&nbsp; 0,5 = ${frac('AB', '14')}`,
              calcHtml: '14 × 0,5', resVal: '7', unit: 'cm', approx: false, targetName: 'AB'
            }),
            generate() {
              const hyp = pick([8, 10, 12, 14, 16, 18, 20]);
              const adj = hyp / 2;
              return {
                statement: `<p>Le triangle ABC est rectangle en A avec <strong>BC = ${hyp} cm</strong> et <strong>${ang('B')} = 60°</strong>.</p>
                  <p>Calcule mentalement la longueur <strong>AB</strong> en utilisant <strong>cos(60°) = 0,5</strong>.</p>`,
                steps: cosSteps({
                  tri: 'ABC', ra: 'A', angleName: 'B', adjName: 'AB', hypName: 'BC',
                  eqValHtml: `cos(60°) = ${frac('AB', String(hyp))} &nbsp;⇒&nbsp; 0,5 = ${frac('AB', String(hyp))}`,
                  calcHtml: `${hyp} × 0,5`, resVal: String(adj), unit: 'cm', approx: false, targetName: 'AB'
                })
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : CALCULER UNE LONGUEUR AVEC LE COSINUS
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Calculer une longueur avec le cosinus',
        exercises: [
          {
            num: 7, title: 'Calculer le côté adjacent (Produit)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Calculer le côté adjacent', 'Cosinus d’un angle aigu'],
            hint: `Écris ${frac('cos(35°)', '1')} = ${frac('AB', '10')}, donc <strong>AB = 10 × cos(35°)</strong> !`,
            statement: `<p>Dans le triangle ABC rectangle en A ci-dessous, on donne <strong>BC = 10 cm</strong> et <strong>${ang('B')} = 35°</strong>. Calcule la longueur <strong>AB</strong> <em>(arrondir au dixième)</em>.</p>
              <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAB:'AB = ?', sideBC:'10 cm', angleLbl:'35°', angleAt:'B', caption:'ABC rectangle en A' })}</div>`,
            steps: cosSteps({
              tri: 'ABC', ra: 'A', angleName: 'B', adjName: 'AB', hypName: 'BC',
              eqValHtml: `cos(35°) = ${frac('AB', '10')}`,
              calcHtml: '10 × cos(35°)', resVal: '8,2', unit: 'cm', approx: true, targetName: 'AB'
            }),
            generate() {
              const hyp = randInt(6, 15), angle = pick([25, 30, 35, 40, 42, 50, 55, 65]);
              const val = fmtFr(Number((hyp * cosDeg(angle)).toFixed(1)));
              return {
                hint: `Écris ${frac(`cos(${angle}°)`, '1')} = ${frac('AB', String(hyp))}, donc <strong>AB = ${hyp} × cos(${angle}°)</strong> !`,
                statement: `<p>Dans le triangle ABC rectangle en A ci-dessous, on donne <strong>BC = ${hyp} cm</strong> et <strong>${ang('B')} = ${angle}°</strong>. Calcule la longueur <strong>AB</strong> <em>(arrondir au dixième)</em>.</p>
                  <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAB:'AB = ?', sideBC:`${hyp} cm`, angleLbl:`${angle}°`, angleAt:'B', caption:'ABC rectangle en A' })}</div>`,
                steps: cosSteps({
                  tri: 'ABC', ra: 'A', angleName: 'B', adjName: 'AB', hypName: 'BC',
                  eqValHtml: `cos(${angle}°) = ${frac('AB', String(hyp))}`,
                  calcHtml: `${hyp} × cos(${angle}°)`, resVal: val, unit: 'cm', approx: true, targetName: 'AB'
                })
              };
            }
          },
          {
            num: 8, title: 'Calculer l’hypoténuse (Quotient)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Calculer l’hypoténuse', 'Cosinus d’un angle aigu'],
            hint: `Ici l'inconnue <strong>BC</strong> est au <strong>dénominateur</strong> : BC = <strong>7 ÷ cos(40°)</strong> !`,
            statement: `<p>Dans le triangle ABC rectangle en A ci-dessous, on donne <strong>AB = 7 cm</strong> et <strong>${ang('B')} = 40°</strong>. Calcule l'hypoténuse <strong>BC</strong> <em>(arrondir au dixième)</em>.</p>
              <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAB:'7 cm', sideBC:'BC = ?', angleLbl:'40°', angleAt:'B', caption:'ABC rectangle en A' })}</div>`,
            steps: cosSteps({
              tri: 'ABC', ra: 'A', angleName: 'B', adjName: 'AB', hypName: 'BC',
              eqValHtml: `cos(40°) = ${frac('7', 'BC')}`,
              calcHtml: frac('7', 'cos(40°)'), resVal: '9,1', unit: 'cm', approx: true, targetName: 'BC'
            }),
            generate() {
              const adj = randInt(5, 12), angle = pick([28, 32, 38, 40, 48, 52, 58]);
              const val = fmtFr(Number((adj / cosDeg(angle)).toFixed(1)));
              return {
                hint: `L'inconnue BC est au dénominateur : <strong>BC = ${adj} ÷ cos(${angle}°)</strong> !`,
                statement: `<p>Dans le triangle ABC rectangle en A ci-dessous, on donne <strong>AB = ${adj} cm</strong> et <strong>${ang('B')} = ${angle}°</strong>. Calcule l'hypoténuse <strong>BC</strong> <em>(arrondir au dixième)</em>.</p>
                  <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAB:`${adj} cm`, sideBC:'BC = ?', angleLbl:`${angle}°`, angleAt:'B', caption:'ABC rectangle en A' })}</div>`,
                steps: cosSteps({
                  tri: 'ABC', ra: 'A', angleName: 'B', adjName: 'AB', hypName: 'BC',
                  eqValHtml: `cos(${angle}°) = ${frac(String(adj), 'BC')}`,
                  calcHtml: frac(String(adj), `cos(${angle}°)`), resVal: val, unit: 'cm', approx: true, targetName: 'BC'
                })
              };
            }
          },
          {
            num: 9, title: 'Savoir choisir : Multiplier ou Diviser ?', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Calculer une longueur avec le cosinus', 'Produit en croix'],
            hint: `Vérifie la cohérence : l'<strong>hypoténuse doit toujours être plus grande</strong> que le côté adjacent !`,
            statement: `<p>Dans chaque triangle rectangle, calcule la longueur demandée <em>(arrondir au dixième)</em> :</p>
              <ol>
                <li><strong>DEF</strong> rectangle en D : EF = 12 cm et ${ang('E')} = 50°. Calcule <strong>DE</strong>.</li>
                <li><strong>IJK</strong> rectangle en I : IJ = 6 cm et ${ang('J')} = 25°. Calcule <strong>JK</strong>.</li>
                <li><strong>RST</strong> rectangle en R : ST = 9 cm et ${ang('T')} = 62°. Calcule <strong>RT</strong>.</li>
                <li><strong>MNP</strong> rectangle en M : MP = 8 cm et ${ang('P')} = 55°. Calcule <strong>NP</strong>.</li>
              </ol>`,
            items: [
              { badge: '1. DE (adj)', html: calcLine('DE', '12 × cos(50°)', '7,7 cm', '≈') },
              { badge: '2. JK (hyp)', html: calcLine('JK', frac('6', 'cos(25°)'), '6,6 cm', '≈') },
              { badge: '3. RT (adj)', html: calcLine('RT', '9 × cos(62°)', '4,2 cm', '≈') },
              { badge: '4. NP (hyp)', html: calcLine('NP', frac('8', 'cos(55°)'), '13,9 cm', '≈') }
            ],
            generate() {
              const h1 = pick([10, 12, 14, 15]), a1 = pick([35, 40, 50, 55]);
              const r1 = fmtFr(Math.round(h1 * cosDeg(a1) * 10) / 10);
              const adj2 = pick([5, 6, 7, 8]), a2 = pick([25, 30, 35, 40]);
              const r2 = fmtFr(Math.round((adj2 / cosDeg(a2)) * 10) / 10);
              const h3 = pick([8, 9, 11, 13]), a3 = pick([52, 58, 62, 65]);
              const r3 = fmtFr(Math.round(h3 * cosDeg(a3) * 10) / 10);
              const adj4 = pick([6, 7, 8, 9]), a4 = pick([45, 50, 55, 60]);
              const r4 = fmtFr(Math.round((adj4 / cosDeg(a4)) * 10) / 10);
              return {
                statement: `<p>Dans chaque triangle rectangle, calcule la longueur demandée <em>(arrondir au dixième)</em> :</p>
                  <ol>
                    <li><strong>DEF</strong> rectangle en D : EF = ${h1} cm et ${ang('E')} = ${a1}°. Calcule <strong>DE</strong>.</li>
                    <li><strong>IJK</strong> rectangle en I : IJ = ${adj2} cm et ${ang('J')} = ${a2}°. Calcule <strong>JK</strong>.</li>
                    <li><strong>RST</strong> rectangle en R : ST = ${h3} cm et ${ang('T')} = ${a3}°. Calcule <strong>RT</strong>.</li>
                    <li><strong>MNP</strong> rectangle en M : MP = ${adj4} cm et ${ang('P')} = ${a4}°. Calcule <strong>NP</strong>.</li>
                  </ol>`,
                items: [
                  { badge: '1. DE (adj)', html: calcLine('DE', `${h1} × cos(${a1}°)`, `${r1} cm`, '≈') },
                  { badge: '2. JK (hyp)', html: calcLine('JK', frac(String(adj2), `cos(${a2}°)`), `${r2} cm`, '≈') },
                  { badge: '3. RT (adj)', html: calcLine('RT', `${h3} × cos(${a3}°)`, `${r3} cm`, '≈') },
                  { badge: '4. NP (hyp)', html: calcLine('NP', frac(String(adj4), `cos(${a4}°)`), `${r4} cm`, '≈') }
                ]
              };
            }
          },
          {
            num: 10, title: "Cherche l'erreur ! (Multiplication au lieu de division)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Cohérence de l’hypoténuse'],
            hint: `Compare le résultat d'Inès (4,6 cm) avec le côté adjacent (6 cm) : l'hypoténuse peut-elle être <strong>plus petite</strong> qu'un côté de l'angle droit ?`,
            statement: `<p>Dans un triangle ABC rectangle en A avec <strong>AB = 6 cm</strong> et <strong>${ang('B')} = 40°</strong>, Inès cherche l'hypoténuse BC et écrit : BC = 6 × cos(40°) ≈ <strong>4,6 cm</strong>.</p>
              <ol>
                <li>Sans même refaire le calcul, comment voir immédiatement que 4,6 cm est impossible ?</li>
                <li>Corrige le calcul d'Inès (arrondir au dixième).</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Contrôle de cohérence', response: `4,6 cm &lt; 6 cm : c'est <strong>impossible</strong> car l'hypoténuse BC est toujours le <strong>plus grand côté</strong> du triangle rectangle !` },
              { title: 'Question 2 — Bon calcul', calc: calcLine('BC', frac('6', 'cos(40°)'), '7,8 cm', '≈'), response: `L'hypoténuse BC mesure environ <strong>7,8 cm</strong> (bien supérieur à 6 cm ✓).` }
            ],
            generate() {
              const adj = pick([5, 6, 7, 8, 9]), angle = pick([35, 40, 45, 50]);
              const wrong = fmtFr(Math.round(adj * cosDeg(angle) * 10) / 10);
              const right = fmtFr(Math.round((adj / cosDeg(angle)) * 10) / 10);
              return {
                hint: `Compare le résultat d'Inès (${wrong} cm) avec le côté adjacent (${adj} cm) : l'hypoténuse peut-elle être <strong>plus petite</strong> qu'un côté de l'angle droit ?`,
                statement: `<p>Dans un triangle ABC rectangle en A avec <strong>AB = ${adj} cm</strong> et <strong>${ang('B')} = ${angle}°</strong>, Inès cherche l'hypoténuse BC et écrit : BC = ${adj} × cos(${angle}°) ≈ <strong>${wrong} cm</strong>.</p>
                  <ol>
                    <li>Sans même refaire le calcul, comment voir immédiatement que ${wrong} cm est impossible ?</li>
                    <li>Corrige le calcul d'Inès (arrondir au dixième).</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Contrôle de cohérence', response: `${wrong} cm &lt; ${adj} cm : c'est <strong>impossible</strong> car l'hypoténuse BC est toujours le <strong>plus grand côté</strong> du triangle rectangle !` },
                  { title: 'Question 2 — Bon calcul', calc: calcLine('BC', frac(String(adj), `cos(${angle}°)`), `${right} cm`, '≈'), response: `L'hypoténuse BC mesure environ <strong>${right} cm</strong> (bien supérieur à ${adj} cm ✓).` }
                ]
              };
            }
          },
          {
            num: 11, title: 'Calculer l’angle complémentaire avant le cosinus', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Angles complémentaires (90°)', 'Cosinus d’un angle aigu'],
            hint: `Le côté AC est adjacent à l'angle <strong>${ang('C')}</strong> (et non à ${ang('B')}) ! Commence par calculer <strong>${ang('C')} = 90° − 32°</strong>.`,
            statement: `<p>Dans le triangle ABC rectangle en A, on donne <strong>BC = 10 cm</strong> et <strong>${ang('B')} = 32°</strong>. On veut calculer la longueur <strong>AC</strong>.</p>
              <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAC:'AC = ?', sideBC:'10 cm', angleLbl:'32°', angleAt:'B', caption:'Calculer AC' })}</div>
              <ol>
                <li>Calcule la mesure de l'angle <strong>${ang('C')}</strong>.</li>
                <li>En utilisant <strong>cos(${ang('C')})</strong>, calcule la longueur <strong>AC</strong> <em>(arrondir au dixième)</em>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Angle C', calc: calcLine(ang('C'), '90° − 32°', '58°'), response: `L'angle ${ang('C')} mesure <strong>58°</strong>.` },
              ...cosSteps({
                tri: 'ABC', ra: 'A', angleName: 'C', adjName: 'AC', hypName: 'BC',
                eqValHtml: `cos(58°) = ${frac('AC', '10')}`,
                calcHtml: '10 × cos(58°)', resVal: '5,3', unit: 'cm', approx: true, targetName: 'AC'
              })
            ],
            generate() {
              const hyp = pick([8, 10, 12, 14]), angB = pick([28, 32, 36, 42]);
              const angC = 90 - angB;
              const res = fmtFr(Math.round(hyp * cosDeg(angC) * 10) / 10);
              return {
                hint: `Le côté AC est adjacent à l'angle <strong>${ang('C')}</strong> ! Commence par calculer <strong>${ang('C')} = 90° − ${angB}°</strong>.`,
                statement: `<p>Dans le triangle ABC rectangle en A, on donne <strong>BC = ${hyp} cm</strong> et <strong>${ang('B')} = ${angB}°</strong>. On veut calculer la longueur <strong>AC</strong>.</p>
                  <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAC:'AC = ?', sideBC:`${hyp} cm`, angleLbl:`${angB}°`, angleAt:'B', caption:'Calculer AC' })}</div>
                  <ol>
                    <li>Calcule la mesure de l'angle <strong>${ang('C')}</strong>.</li>
                    <li>En utilisant <strong>cos(${ang('C')})</strong>, calcule la longueur <strong>AC</strong> <em>(arrondir au dixième)</em>.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Angle C', calc: calcLine(ang('C'), `90° − ${angB}°`, `${angC}°`), response: `L'angle ${ang('C')} mesure <strong>${angC}°</strong>.` },
                  ...cosSteps({
                    tri: 'ABC', ra: 'A', angleName: 'C', adjName: 'AC', hypName: 'BC',
                    eqValHtml: `cos(${angC}°) = ${frac('AC', String(hyp))}`,
                    calcHtml: `${hyp} × cos(${angC}°)`, resVal: res, unit: 'cm', approx: true, targetName: 'AC'
                  })
                ]
              };
            }
          },
          {
            num: 12, title: 'Hauteur d’un cerf-volant (Problème concret)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Modélisation par le cosinus', 'Calculer le côté adjacent'],
            hint: `La corde tendue (40 m) est l'<strong>hypoténuse</strong> et la hauteur verticale <em>h</em> est le <strong>côté adjacent</strong> à l'angle de 55° : utilise <strong>cos(55°) = h / 40</strong>.`,
            statement: `<p>Sur la plage de Saint-Pierre, Nolan fait voler un cerf-volant au bout d'une corde tendue de <strong>40 m</strong> qui fait un angle de <strong>55° avec la verticale</strong>.</p>
              <div class="svg-row">${svgCosTri({ lblA: 'H', lblB: 'N', lblC: 'C', sideAC: 'h = ?', sideBC: '40 m', angleAt: 'C', angleLbl: '55°', caption: 'Cerf-volant C • Main de Nolan N' })}</div>
              <p>Calcule la hauteur <em>h</em> du cerf-volant au-dessus de la main de Nolan <em>(arrondir au dixième de mètre)</em>.</p>`,
            steps: cosSteps({
              tri: 'CHN', ra: 'H', angleName: ang('HCN'), adjName: 'CH', hypName: 'CN',
              eqValHtml: `cos(55°) = ${frac('h', '40')}`,
              calcHtml: '40 × cos(55°)', resVal: '22,9', unit: 'm', approx: true, targetName: 'h',
              conclusion: `Le cerf-volant vole à environ <strong>22,9 m</strong> au-dessus de la main de Nolan.`
            }),
            generate() {
              const corde = pick([30, 35, 40, 45, 50]);
              const angle = pick([40, 45, 50, 55, 60]);
              const hVal = fmtFr(Math.round(corde * cosDeg(angle) * 10) / 10);
              return {
                statement: `<p>Sur la plage de Saint-Pierre, Nolan fait voler un cerf-volant au bout d'une corde tendue de <strong>${corde} m</strong> qui fait un angle de <strong>${angle}° avec la verticale</strong>.</p>
                  <div class="svg-row">${svgCosTri({ lblA: 'H', lblB: 'N', lblC: 'C', sideAC: 'h = ?', sideBC: `${corde} m`, angleAt: 'C', angleLbl: `${angle}°`, caption: 'Cerf-volant C • Main de Nolan N' })}</div>
                  <p>Calcule la hauteur <em>h</em> du cerf-volant au-dessus de la main de Nolan <em>(arrondir au dixième de mètre)</em>.</p>`,
                steps: cosSteps({
                  tri: 'CHN', ra: 'H', angleName: ang('HCN'), adjName: 'CH', hypName: 'CN',
                  eqValHtml: `cos(${angle}°) = ${frac('h', String(corde))}`,
                  calcHtml: `${corde} × cos(${angle}°)`, resVal: hVal, unit: 'm', approx: true, targetName: 'h',
                  conclusion: `Le cerf-volant vole à environ <strong>${hVal} m</strong> au-dessus de la main de Nolan.`
                })
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : CALCULER LA MESURE D'UN ANGLE AIGU (ARCCOS)
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Calculer la mesure d’un angle aigu (arccos)',
        exercises: [
          {
            num: 13, title: 'Calculer un angle aigu avec arccos', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Calculer un angle avec arccos', 'Cosinus d’un angle aigu'],
            hint: `Écris cos(${ang('B')}) = ${frac('5', '8')}, puis tape <strong>arccos(5 ÷ 8)</strong> sur ta calculatrice !`,
            statement: `<p>Dans le triangle ABC rectangle en A ci-dessous, on donne <strong>AB = 5 cm</strong> et <strong>BC = 8 cm</strong>. Calcule la mesure de l'angle <strong>${ang('B')}</strong> <em>(arrondir au degré près)</em>.</p>
              <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAB:'5 cm', sideBC:'8 cm', angleLbl:'?', angleAt:'B', caption:'ABC rectangle en A' })}</div>`,
            steps: cosSteps({
              tri: 'ABC', ra: 'A', angleName: 'B', adjName: 'AB', hypName: 'BC',
              eqValHtml: `cos(${ang('B')}) = ${frac('5', '8')} = 0,625`,
              calcHtml: `arccos(${frac('5', '8')})`, resVal: '51°', unit: '', approx: true, targetName: ang('B'),
              conclusion: `L'angle ${ang('B')} mesure environ <strong>51°</strong>.`
            }),
            generate() {
              const adj = randInt(4, 9), hyp = randInt(adj + 2, adj + 7);
              const val = Math.round(acosDeg(adj / hyp));
              return {
                hint: `Écris cos(${ang('B')}) = ${frac(String(adj), String(hyp))}, puis tape <strong>arccos(${adj} ÷ ${hyp})</strong> !`,
                statement: `<p>Dans le triangle ABC rectangle en A ci-dessous, on donne <strong>AB = ${adj} cm</strong> et <strong>BC = ${hyp} cm</strong>. Calcule la mesure de l'angle <strong>${ang('B')}</strong> <em>(arrondir au degré près)</em>.</p>
                  <div class="svg-row">${svgCosTri({ lblA:'A', lblB:'B', lblC:'C', sideAB:`${adj} cm`, sideBC:`${hyp} cm`, angleLbl:'?', angleAt:'B', caption:'ABC rectangle en A' })}</div>`,
                steps: cosSteps({
                  tri: 'ABC', ra: 'A', angleName: 'B', adjName: 'AB', hypName: 'BC',
                  eqValHtml: `cos(${ang('B')}) = ${frac(String(adj), String(hyp))}`,
                  calcHtml: `arccos(${frac(String(adj), String(hyp))})`, resVal: `${val}°`, unit: '', approx: true, targetName: ang('B'),
                  conclusion: `L'angle ${ang('B')} mesure environ <strong>${val}°</strong>.`
                })
              };
            }
          },
          {
            num: 14, title: 'Calculer les deux angles aigus d’un triangle rectangle', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Calculer un angle avec arccos', 'Somme des angles'],
            hint: `Calcule d'abord <strong>${ang('E')}</strong> avec arccos, puis déduis <strong>${ang('F')} = 90° − ${ang('E')}</strong> !`,
            statement: `<p>Le triangle DEF est rectangle en D avec <strong>DE = 9 cm</strong> et <strong>EF = 12 cm</strong>.</p>
              <ol>
                <li>Calcule la mesure de l'angle <strong>${ang('E')}</strong> <em>(arrondir au degré près)</em>.</li>
                <li>Déduis-en la mesure de l'angle <strong>${ang('F')}</strong>.</li>
              </ol>`,
            steps: [
              ...cosSteps({
                tri: 'DEF', ra: 'D', angleName: 'E', adjName: 'DE', hypName: 'EF',
                eqValHtml: `cos(${ang('E')}) = ${frac('9', '12')} = 0,75`,
                calcHtml: 'arccos(0,75)', resVal: '41°', unit: '', approx: true, targetName: ang('E')
              }),
              { title: 'Question 2 — Angle F', calc: calcLine(ang('F'), '90° − 41°', '49°', '≈'), response: `L'angle ${ang('F')} mesure environ <strong>49°</strong>.` }
            ],
            generate() {
              const adj = randInt(5, 11), hyp = randInt(adj + 2, adj + 6);
              const aE = Math.round(acosDeg(adj / hyp)), aF = 90 - aE;
              return {
                statement: `<p>Le triangle DEF est rectangle en D avec <strong>DE = ${adj} cm</strong> et <strong>EF = ${hyp} cm</strong>.</p>
                  <ol>
                    <li>Calcule la mesure de l'angle <strong>${ang('E')}</strong> <em>(arrondir au degré près)</em>.</li>
                    <li>Déduis-en la mesure de l'angle <strong>${ang('F')}</strong>.</li>
                  </ol>`,
                steps: [
                  ...cosSteps({
                    tri: 'DEF', ra: 'D', angleName: 'E', adjName: 'DE', hypName: 'EF',
                    eqValHtml: `cos(${ang('E')}) = ${frac(String(adj), String(hyp))}`,
                    calcHtml: `arccos(${frac(String(adj), String(hyp))})`, resVal: `${aE}°`, unit: '', approx: true, targetName: ang('E')
                  }),
                  { title: 'Question 2 — Angle F', calc: calcLine(ang('F'), `90° − ${aE}°`, `${aF}°`, '≈'), response: `L'angle ${ang('F')} mesure environ <strong>${aF}°</strong>.` }
                ]
              };
            }
          },
          {
            num: 15, title: 'Série express : 4 angles à trouver', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Calculer un angle avec arccos'],
            hint: `Utilise <strong>arccos(adjacent ÷ hypoténuse)</strong> et arrondis chaque angle au degré près.`,
            statement: `<p>Calcule la mesure au degré près de chaque angle aigu :</p>
              <ol>
                <li>cos(Â) = ${frac('3', '4')}</li>
                <li>cos(${ang('B')}) = ${frac('7', '10')}</li>
                <li>cos(${ang('C')}) = ${frac('4', '9')}</li>
                <li>cos(${ang('D')}) = ${frac('11', '12')}</li>
              </ol>`,
            items: [
              { badge: '1. Â', html: calcLine('Â', 'arccos(0,75)', '41°', '≈') },
              { badge: '2. B', html: calcLine(ang('B'), 'arccos(0,7)', '46°', '≈') },
              { badge: '3. C', html: calcLine(ang('C'), `arccos(${frac('4', '9')})`, '64°', '≈') },
              { badge: '4. D', html: calcLine(ang('D'), `arccos(${frac('11', '12')})`, '24°', '≈') }
            ],
            generate() {
              const pairs = [
                pick([[3, 4], [2, 3], [3, 5]]),
                pick([[7, 10], [3, 8], [5, 8]]),
                pick([[4, 9], [5, 9], [5, 11]]),
                pick([[11, 12], [7, 12], [9, 13]])
              ];
              const degs = pairs.map(([a, h]) => Math.round(acosDeg(a / h)));
              return {
                statement: `<p>Calcule la mesure au degré près de chaque angle aigu :</p>
                  <ol>
                    <li>cos(Â) = ${frac(String(pairs[0][0]), String(pairs[0][1]))}</li>
                    <li>cos(${ang('B')}) = ${frac(String(pairs[1][0]), String(pairs[1][1]))}</li>
                    <li>cos(${ang('C')}) = ${frac(String(pairs[2][0]), String(pairs[2][1]))}</li>
                    <li>cos(${ang('D')}) = ${frac(String(pairs[3][0]), String(pairs[3][1]))}</li>
                  </ol>`,
                items: [
                  { badge: '1. Â', html: calcLine('Â', `arccos(${frac(String(pairs[0][0]), String(pairs[0][1]))})`, `${degs[0]}°`, '≈') },
                  { badge: '2. B', html: calcLine(ang('B'), `arccos(${frac(String(pairs[1][0]), String(pairs[1][1]))})`, `${degs[1]}°`, '≈') },
                  { badge: '3. C', html: calcLine(ang('C'), `arccos(${frac(String(pairs[2][0]), String(pairs[2][1]))})`, `${degs[2]}°`, '≈') },
                  { badge: '4. D', html: calcLine(ang('D'), `arccos(${frac(String(pairs[3][0]), String(pairs[3][1]))})`, `${degs[3]}°`, '≈') }
                ]
              };
            }
          },
          {
            num: 16, title: 'Sécurité : inclinaison d’une échelle', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer un angle avec arccos', 'Problème concret'],
            hint: `L'échelle (4 m) est l'hypoténuse ; la distance au pied du mur (1,2 m) est le côté adjacent à l'angle formé avec le sol !`,
            statement: `<p>Pour qu'une échelle posée contre un mur vertical soit sécurisée, l'angle qu'elle forme avec le sol horizontal doit être compris entre <strong>70° et 75°</strong>.</p>
              <p>On pose une échelle de <strong>4 m</strong> dont le pied est à <strong>1,2 m</strong> du mur. Cette échelle est-elle bien positionnée ? Justifie.</p>`,
            steps: [
              ...cosSteps({
                tri: 'rectangle', ra: 'M', angleName: 'Sol', adjName: '1,2', hypName: '4',
                eqValHtml: `cos(angle) = ${frac('1,2', '4')} = 0,3`,
                calcHtml: 'arccos(0,3)', resVal: '72,5°', unit: '', approx: true, targetName: 'Angle',
                conclusion: `70° ≤ 72,5° ≤ 75° : <strong>oui</strong>, l'échelle est parfaitement positionnée en sécurité !`
              })
            ],
            generate() {
              const cfg = pick([
                { L: 4, d: 1.2 },  // 72.5° -> oui
                { L: 5, d: 1.5 },  // 72.5° -> oui
                { L: 4, d: 1.6 },  // 66.4° -> non (trop couchée)
                { L: 5, d: 1.0 }   // 78.5° -> non (trop verticale)
              ]);
              const ratio = Math.round((cfg.d / cfg.L) * 1000) / 1000;
              const deg = Math.round(acosDeg(cfg.d / cfg.L) * 10) / 10;
              const ok = deg >= 70 && deg <= 75;
              return {
                hint: `L'échelle (${cfg.L} m) est l'hypoténuse ; la distance au mur (${fmtFr(cfg.d)} m) est le côté adjacent à l'angle avec le sol !`,
                statement: `<p>Pour qu'une échelle posée contre un mur vertical soit sécurisée, l'angle qu'elle forme avec le sol horizontal doit être compris entre <strong>70° et 75°</strong>.</p>
                  <p>On pose une échelle de <strong>${cfg.L} m</strong> dont le pied est à <strong>${fmtFr(cfg.d)} m</strong> du mur. Cette échelle est-elle bien positionnée ? Justifie.</p>`,
                steps: cosSteps({
                  tri: 'rectangle', ra: 'M', angleName: 'Sol', adjName: fmtFr(cfg.d), hypName: String(cfg.L),
                  eqValHtml: `cos(angle) = ${frac(fmtFr(cfg.d), String(cfg.L))} = ${fmtFr(ratio)}`,
                  calcHtml: `arccos(${fmtFr(ratio)})`, resVal: `${fmtFr(deg)}°`, unit: '', approx: true, targetName: 'Angle',
                  conclusion: ok
                    ? `70° ≤ ${fmtFr(deg)}° ≤ 75° : <strong>oui</strong>, l'échelle est parfaitement positionnée en sécurité !`
                    : `${fmtFr(deg)}° n'est pas entre 70° et 75° : <strong>non</strong>, l'échelle n'est pas sécurisée !`
                })
              };
            }
          },
          {
            num: 17, title: 'Rampe d’accès PMR (Norme d’inclinaison)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer un angle avec arccos', 'Problème concret'],
            hint: `La longueur de la rampe (5 m) est l'hypoténuse ; la distance horizontale au sol (4,98 m) est le côté adjacent.`,
            statement: `<p>Pour être conforme aux normes PMR, une rampe d'accès doit former avec le sol horizontal un angle <strong>inférieur ou égal à 5°</strong>.</p>
              <p>Une rampe mesure <strong>5 m de long</strong> et couvre une distance horizontale au sol de <strong>4,98 m</strong>. Est-elle conforme ?</p>`,
            steps: cosSteps({
              tri: 'rectangle', ra: 'H', angleName: 'Pente', adjName: '4,98', hypName: '5',
              eqValHtml: `cos(angle) = ${frac('4,98', '5')} = 0,996`,
              calcHtml: 'arccos(0,996)', resVal: '5,1°', unit: '', approx: true, targetName: 'Angle',
              conclusion: `5,1° &gt; 5° : <strong>non</strong>, la pente est très légèrement trop raide pour être conforme.`
            })
          },
          {
            num: 18, title: 'Pythagore puis Cosinus (Calculer un angle sans l’hypoténuse)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Théorème de Pythagore', 'Calculer un angle avec arccos'],
            hint: `1) Calcule d'abord l'hypoténuse <strong>BC</strong> avec Pythagore.<br>2) Utilise ensuite <strong>cos(${ang('B')}) = AB / BC</strong> !`,
            statement: `<p>Le triangle ABC est rectangle en A avec <strong>AB = 8 cm</strong> et <strong>AC = 6 cm</strong>.</p>
              <ol>
                <li>Calcule la longueur de l'hypoténuse <strong>BC</strong>.</li>
                <li>Calcule la mesure de l'angle <strong>${ang('B')}</strong> <em>(arrondir au degré près)</em>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Hypoténuse BC (Pythagore)', calc: `<div class="pyth-redac"><div class="pyth-eq">BC² = AB² + AC² = 8² + 6² = 64 + 36 = 100 ⇒ BC = 10 cm</div></div>`, response: `L'hypoténuse BC mesure <strong>10 cm</strong>.` },
              ...cosSteps({
                tri: 'ABC', ra: 'A', angleName: 'B', adjName: 'AB', hypName: 'BC',
                eqValHtml: `cos(${ang('B')}) = ${frac('8', '10')} = 0,8`,
                calcHtml: 'arccos(0,8)', resVal: '37°', unit: '', approx: true, targetName: ang('B')
              })
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : PROBLÈMES CONCRETS, SYNTHÈSE & DÉFIS BREVET
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Problèmes concrets, Synthèse & Défis (Brevet)',
        exercises: [
          {
            num: 19, title: 'La tyrolienne du parc d’aventures', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Calculer l’hypoténuse', 'Problème concret'],
            hint: `La distance horizontale (120 m) est le côté adjacent à l'angle de 15° ; le câble de la tyrolienne est l'<strong>hypoténuse</strong>.`,
            statement: `<p>Une tyrolienne relie deux plateformes séparées par une distance horizontale de <strong>120 m</strong>. Le câble tendu fait un angle de <strong>15°</strong> avec l'horizontale.</p>
              <p>Calcule la longueur <em>L</em> du câble de la tyrolienne <em>(arrondir au mètre près)</em>.</p>`,
            steps: cosSteps({
              tri: 'rectangle', ra: 'H', angleName: '15°', adjName: '120', hypName: 'L',
              eqValHtml: `cos(15°) = ${frac('120', 'L')}`,
              calcHtml: frac('120', 'cos(15°)'), resVal: '124', unit: 'm', approx: true, targetName: 'L',
              conclusion: `Le câble mesure environ <strong>124 m</strong>.`
            }),
            generate() {
              const d = pick([90, 120, 150, 180]), a = pick([12, 15, 18, 20]);
              const L = Math.round(d / cosDeg(a));
              return {
                hint: `La distance horizontale (${d} m) est le côté adjacent à l'angle de ${a}° ; le câble est l'<strong>hypoténuse</strong>.`,
                statement: `<p>Une tyrolienne relie deux plateformes séparées par une distance horizontale de <strong>${d} m</strong>. Le câble tendu fait un angle de <strong>${a}°</strong> avec l'horizontale.</p>
                  <p>Calcule la longueur <em>L</em> du câble de la tyrolienne <em>(arrondir au mètre près)</em>.</p>`,
                steps: cosSteps({
                  tri: 'rectangle', ra: 'H', angleName: `${a}°`, adjName: String(d), hypName: 'L',
                  eqValHtml: `cos(${a}°) = ${frac(String(d), 'L')}`,
                  calcHtml: frac(String(d), `cos(${a}°)`), resVal: String(L), unit: 'm', approx: true, targetName: 'L',
                  conclusion: `Le câble mesure environ <strong>${L} m</strong>.`
                })
              };
            }
          },
          {
            num: 20, title: 'Piste de ski & Dénivelé (Cosinus + Pythagore)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Cosinus d’un angle aigu', 'Théorème de Pythagore'],
            hint: `1) Calcule la distance horizontale avec le cosinus.<br>2) Calcule le dénivelé (hauteur) avec Pythagore !`,
            statement: `<p>Une piste de ski rectiligne mesure <strong>500 m de long</strong> (hypoténuse) et forme un angle de <strong>20°</strong> avec l'horizontale.</p>
              <ol>
                <li>Calcule la distance horizontale <em>d</em> parcourue <em>(arrondir au mètre près)</em>.</li>
                <li>À l'aide du théorème de Pythagore, calcule le dénivelé vertical <em>h</em> de cette piste <em>(arrondir au mètre près)</em>.</li>
              </ol>`,
            steps: [
              ...cosSteps({
                tri: 'rectangle', ra: 'H', angleName: '20°', adjName: 'd', hypName: '500',
                eqValHtml: `cos(20°) = ${frac('d', '500')}`,
                calcHtml: '500 × cos(20°)', resVal: '470', unit: 'm', approx: true, targetName: 'd'
              }),
              {
                title: 'Question 2 — Dénivelé h (Pythagore)',
                calc: `<div class="pyth-redac"><div class="pyth-eq">h² = 500² − 470² = 250 000 − 220 900 = 29 100</div><div class="pyth-eq">h ≈ <span class="ans-value">171 m</span></div></div>`,
                response: `Le dénivelé vertical de la piste est d'environ <strong>171 m</strong>.`
              }
            ]
          },
          {
            num: 21, title: 'Aire d’un rectangle à partir de sa diagonale', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Cosinus dans un rectangle', 'Pythagore & Aire'],
            hint: `La diagonale [BD] coupe le rectangle ABCD en deux triangles rectangles : utilise cos(35°) pour trouver AB, puis cos(55°) ou Pythagore pour AD !`,
            statement: `<p>Un rectangle ABCD a une diagonale <strong>BD = 10 cm</strong> qui forme un angle <strong>${ang('ABD')} = 35°</strong> avec le côté [AB].</p>
              <ol>
                <li>Calcule la longueur <strong>AB</strong> <em>(arrondir au dixième)</em>.</li>
                <li>Calcule la largeur <strong>AD</strong> (à l'aide de ${ang('ADB')} = 55°), puis l'aire du rectangle.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Longueur AB', calc: calcLine('AB', '10 × cos(35°)', '8,2 cm', '≈'), response: `<strong>AB ≈ 8,2 cm</strong>.` },
              {
                title: 'Question 2 — Largeur AD & Aire',
                calc: `${calcLine('AD', '10 × cos(55°)', '5,7 cm', '≈')}<div style="margin-top:6px;">${calcLine('Aire', '8,2 × 5,7', '46,7 cm²', '≈')}</div>`,
                response: `La largeur vaut environ <strong>5,7 cm</strong> et l'aire environ <strong>46,7 cm²</strong>.`
              }
            ]
          },
          {
            num: 22, title: 'Navigation : cap d’un voilier', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Cosinus d’un angle aigu', 'Problème concret'],
            hint: `Le voilier parcourt 25 km en ligne droite (hypoténuse) et avance de 20 km vers l'Est (côté adjacent).`,
            statement: `<p>Un voilier quitte le port de Saint-Pierre et parcourt <strong>25 km</strong> en ligne droite. Par rapport à la direction plein Est, il a avancé de <strong>20 km vers l'Est</strong>.</p>
              <p>Quel angle (au degré près) sa trajectoire fait-elle avec la direction plein Est ?</p>`,
            steps: cosSteps({
              tri: 'rectangle', ra: 'H', angleName: 'Cap', adjName: '20', hypName: '25',
              eqValHtml: `cos(angle) = ${frac('20', '25')} = 0,8`,
              calcHtml: 'arccos(0,8)', resVal: '37°', unit: '', approx: true, targetName: 'Angle',
              conclusion: `Sa trajectoire forme un angle d'environ <strong>37°</strong> avec la direction plein Est.`
            })
          },
          {
            num: 23, title: 'Charpente de toit symétrique (Triangle isocèle)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Hauteur d’un triangle isocèle', 'Cosinus d’un angle aigu'],
            hint: `La hauteur centrale coupe le toit symétrique en <strong>deux triangles rectangles identiques</strong> de base <strong>8 ÷ 2 = 4 m</strong> !`,
            statement: `<p>La charpente d'une maison de <strong>8 m de large</strong> est formée d'un triangle isocèle ABC (AB = AC) dont chaque versant fait un angle de <strong>30°</strong> avec l'horizontale.</p>
              <ol>
                <li>Quelle est la longueur de la demi-base [BH] ?</li>
                <li>Calcule la longueur d'un versant de toit <strong>AB</strong> <em>(arrondir au centimètre près)</em>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Demi-base BH', calc: calcLine('BH', frac('8', '2'), '4 m'), response: `La demi-base mesure <strong>4 m</strong>.` },
              ...cosSteps({
                tri: 'ABH', ra: 'H', angleName: 'B', adjName: 'BH', hypName: 'AB',
                eqValHtml: `cos(30°) = ${frac('4', 'AB')}`,
                calcHtml: frac('4', 'cos(30°)'), resVal: '4,62', unit: 'm', approx: true, targetName: 'AB',
                conclusion: `Chaque versant de toit mesure environ <strong>4,62 m</strong>.`
              })
            ]
          },
          {
            num: 24, title: 'Tâche complexe (Brevet) : Descente d’avion vers Pierrefonds', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Cosinus, conversions & vitesse'],
            hint: `1) Calcule la distance de vol (hypoténuse) avec cos(3°).<br>2) Temps = Distance ÷ Vitesse (en heures, puis en minutes).`,
            statement: `<p>Un avion entame sa descente finale vers l'aéroport de Pierrefonds à <strong>20 km</strong> de la piste (distance horizontale au sol) selon un angle de descente de <strong>3°</strong>.</p>
              <ol>
                <li>Calcule la longueur réelle <em>D</em> de la trajectoire de descente <em>(arrondir au centième de km)</em>.</li>
                <li>Sachant que l'avion descend à la vitesse moyenne de <strong>240 km/h</strong>, combien de <strong>minutes</strong> dure cette approche finale ?</li>
              </ol>`,
            steps: [
              ...cosSteps({
                tri: 'rectangle', ra: 'H', angleName: '3°', adjName: '20', hypName: 'D',
                eqValHtml: `cos(3°) = ${frac('20', 'D')}`,
                calcHtml: frac('20', 'cos(3°)'), resVal: '20,03', unit: 'km', approx: true, targetName: 'D',
                conclusion: `La trajectoire mesure environ <strong>20,03 km</strong> (très proche de 20 km car l'angle de 3° est très faible).`
              }),
              {
                title: 'Question 2 — Durée de l’approche à 240 km/h',
                calc: calcLine('Temps', `${frac('20', '240')} h = ${frac('20 × 60', '240')} min`, '5 minutes'),
                response: `L'approche finale dure environ <strong>5 minutes</strong>.`
              }
            ]
          }
        ]
      }
    ]
  });
})();
