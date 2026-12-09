/* ==========================================================================
 * CHAPITRE 7 : LE THÉORÈME DE THALÈS (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  // Générateur SVG de configuration de Thalès (triangles emboîtés)
  function svgThales({
    lblA = 'A', lblB = 'B', lblC = 'C', lblM = 'M', lblN = 'N',
    sAM = '', sAB = '', sAN = '', sAC = '', sMN = '', sBC = '',
    caption = ''
  }) {
    // A=(115, 22), B=(32, 136), C=(208, 136), M on [AB] at t=0.52, N on [AC] at t=0.52
    const t = 0.52;
    const A = [115, 22], B = [32, 136], C = [208, 136];
    const M = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    const N = [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t];
    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 162" width="232" height="156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Configuration de Thalès'}">
          <polygon points="${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]}" fill="#eef2ff" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <line x1="${M[0].toFixed(1)}" y1="${M[1].toFixed(1)}" x2="${N[0].toFixed(1)}" y2="${N[1].toFixed(1)}" stroke="#dc2626" stroke-width="2.3"/>
          <line x1="${B[0]}" y1="${B[1]}" x2="${C[0]}" y2="${C[1]}" stroke="#dc2626" stroke-width="2.3"/>
          <!-- Petits chevrons de parallélisme -->
          <polyline points="116,${(M[1]-4).toFixed(1)} 122,${M[1].toFixed(1)} 116,${(M[1]+4).toFixed(1)}" fill="none" stroke="#dc2626" stroke-width="1.8"/>
          <polyline points="116,132 122,136 116,140" fill="none" stroke="#dc2626" stroke-width="1.8"/>
          <!-- Sommets -->
          <text x="${A[0]}" y="${A[1] - 9}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblA}</text>
          <text x="${B[0] - 11}" y="${B[1] + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblB}</text>
          <text x="${C[0] + 11}" y="${C[1] + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblC}</text>
          <text x="${(M[0] - 12).toFixed(1)}" y="${(M[1] + 2).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#dc2626">${lblM}</text>
          <text x="${(N[0] + 12).toFixed(1)}" y="${(N[1] + 2).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#dc2626">${lblN}</text>
          <!-- Longueurs -->
          ${sAM ? `<text x="72" y="47" text-anchor="end" font-size="11.5" font-weight="700" fill="#4338ca">${sAM}</text>` : ''}
          ${sAB ? `<text x="42" y="106" text-anchor="end" font-size="11.5" font-weight="700" fill="#15803d">${sAB}</text>` : ''}
          ${sAN ? `<text x="160" y="47" text-anchor="start" font-size="11.5" font-weight="700" fill="#4338ca">${sAN}</text>` : ''}
          ${sAC ? `<text x="192" y="106" text-anchor="start" font-size="11.5" font-weight="700" fill="#15803d">${sAC}</text>` : ''}
          ${sMN ? `<text x="115" y="${(M[1] - 7).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">${sMN}</text>` : ''}
          ${sBC ? `<text x="115" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">${sBC}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur de rédaction type Thalès en 3 étapes
  function thalesSteps({
    tri = 'ABC', lblA = 'A', lblB = 'B', lblC = 'C', lblM = 'M', lblN = 'N',
    r1Num, r1Den, r2Num, r2Den, r3Num, r3Den,
    usedEqHtml, calcExprHtml, resVal, unit = 'cm', approx = false, targetName, conclusion
  }) {
    const sign = approx ? '≈' : '=';
    return [
      {
        title: 'Étape 1 — Conditions & Égalité de Thalès',
        calc: `<div class="pyth-redac">
          <div>Dans le triangle <strong>${tri}</strong>, ${lblM} ∈ [${lblA}${lblB}], ${lblN} ∈ [${lblA}${lblC}] et <strong>(${lblM}${lblN}) // (${lblB}${lblC})</strong>.</div>
          <div>D'après le théorème de Thalès :</div>
          <div class="pyth-eq">${frac(r1Num, r1Den)} = ${frac(r2Num, r2Den)} = ${frac(r3Num, r3Den)}</div>
        </div>`
      },
      {
        title: 'Étape 2 — Remplacement par les valeurs',
        calc: `<div class="pyth-redac"><div class="pyth-eq">${usedEqHtml}</div></div>`
      },
      {
        title: 'Étape 3 — Produit en croix & Conclusion',
        calc: calcLine(targetName, calcExprHtml, `${resVal} ${unit}`, sign),
        response: conclusion || `La longueur <strong>${targetName}</strong> mesure ${approx ? 'environ ' : ''}<strong>${resVal} ${unit}</strong>.`
      }
    ];
  }

  window.registerChapter({
    id: 'thales',
    tag: 'Chapitre 7',
    title: 'Le théorème de Thalès',
    fullTitle: 'Chapitre 7 : Le théorème de Thalès',
    description: '4 feuilles • 24 exercices avec schémas SVG : Égalité des rapports, Calcul de longueurs, Agrandissement-Réduction & Problèmes.',
    pronoteChapter: 'Géométrie — Le théorème de Thalès (triangles emboîtés)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Théorème de Thalès : dans un triangle ABC, si M ∈ [AB], N ∈ [AC] et (MN) // (BC), alors AM/AB = AN/AC = MN/BC."];
      if (notionsArr.some(n => n.toLowerCase().includes('calculer') || n.toLowerCase().includes('longueur'))) {
        lines.push("• Calculer une longueur : on écrit les 3 rapports égaux, on remplace par les valeurs connues, puis on utilise le produit en croix.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('agrandissement') || n.toLowerCase().includes('réduction'))) {
        lines.push("• Agrandissement / Réduction : les longueurs du petit triangle et du grand triangle sont proportionnelles (rapport k).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('parallèles') || n.toLowerCase().includes('contraposée'))) {
        lines.push("• Tester le parallélisme : on compare séparément les rapports AM/AB et AN/AC.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>📐 1. Configuration de Thalès (Triangles emboîtés)</h3>
          <p style="margin:0;">On vérifie toujours <strong>les conditions</strong> avant d'écrire l'égalité :</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Points <strong>A, M, B</strong> et <strong>A, N, C</strong> alignés ;</li>
            <li>Droites <strong>(MN) et (BC) parallèles</strong>.</li>
          </ul>
          <div class="svg-row" style="margin:4px 0;">
            ${svgThales({ lblA:'A', lblB:'B', lblC:'C', lblM:'M', lblN:'N', caption:'(MN) // (BC)' })}
          </div>
          <div class="method-example"><strong>💡 Exemple de rédaction :</strong> Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). D'après le théorème de Thalès…</div>
        </div>

        <div class="method-card">
          <h3>⚖️ 2. Écrire l'égalité des 3 rapports</h3>
          <p style="margin:0;">On part toujours du <strong>sommet commun (A)</strong> : <em>petit triangle sur grand triangle</em> !</p>
          <div class="method-formula">${frac('AM', 'AB')} = ${frac('AN', 'AC')} = ${frac('MN', 'BC')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si AM = 3 cm et MB = 6 cm, le grand côté vaut AB = 3 + 6 = <strong>9 cm</strong>, donc le rapport est ${frac('3', '9')}.</div>
          <div class="method-warn">⚠️ <strong>Piège :</strong> on écrit <strong>AM / AB</strong> (jamais AM / MB) !</div>
        </div>

        <div class="method-card">
          <h3>✖️ 3. Calculer une longueur (Produit en croix)</h3>
          <ol style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Écrire les 3 rapports avec les lettres puis remplacer par les valeurs connues.</li>
            <li>Garder les <strong>2 rapports utiles</strong> et faire le <strong>produit en croix</strong>.</li>
          </ol>
          <div class="method-example"><strong>💡 Exemple :</strong> ${frac('3', '9')} = ${frac('MN', '12')} ⇒ MN = ${frac('3 × 12', '9')} = ${frac('36', '9')} = <strong>4 cm</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🔍 4. Réduction &amp; Non-parallélisme</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>AMN est une <strong>réduction</strong> de ABC de rapport <em>k = ${frac('AM', 'AB')}</em>.</li>
            <li>Si ${frac('AM', 'AB')} ≠ ${frac('AN', 'AC')}, alors les droites <strong>ne sont pas parallèles</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> ${frac('AM', 'AB')} = ${frac('2', '5')} = 0,4 et ${frac('AN', 'AC')} = ${frac('3', '7')} ≈ 0,43 → rapports différents ⇒ <strong>(MN) et (BC) ne sont pas parallèles</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashWriteThales() {
        const sets = [
          { tri: 'ABC', a: 'A', b: 'B', c: 'C', m: 'M', n: 'N' },
          { tri: 'DEF', a: 'D', b: 'E', c: 'F', m: 'I', n: 'J' },
          { tri: 'RST', a: 'R', b: 'S', c: 'T', m: 'U', n: 'V' },
          { tri: 'IJK', a: 'I', b: 'J', c: 'K', m: 'P', n: 'Q' }
        ];
        const s = pick(sets);
        return {
          category: 'Égalité de Thalès',
          question: `Dans le triangle <strong>${s.tri}</strong>, ${s.m} ∈ [${s.a}${s.b}], ${s.n} ∈ [${s.a}${s.c}] et (${s.m}${s.n}) // (${s.b}${s.c}).<br>Écris l'égalité de Thalès.`,
          answer: `${frac(s.a + s.m, s.a + s.b)} = ${frac(s.a + s.n, s.a + s.c)} = ${frac(s.m + s.n, s.b + s.c)}`,
          detail: `Sommet commun : ${s.a} (petit triangle ${s.a}${s.m}${s.n} sur grand triangle ${s.tri}).`
        };
      },
      function flashCrossSimple() {
        const a = pick([2, 3, 4, 5]), k = pick([2, 3, 4]);
        const b = a * k;
        const c = pick([3, 4, 5, 6, 7]);
        const d = c * k;
        return {
          category: 'Produit en croix (Thalès)',
          question: `Calcule ${xVar()} : &nbsp; ${frac(String(a), String(b))} = ${frac(String(c), xVar())}`,
          answer: `${xVar()} = ${d}`,
          detail: `${xVar()} = ${frac(`${b} × ${c}`, String(a))} = ${d}`
        };
      },
      function flashRatio() {
        const k = pick([2, 3, 4, 5]);
        const am = randInt(2, 5), ab = am * k;
        return {
          category: 'Rapport de réduction',
          question: `Dans un triangle ABC (avec (MN) // (BC)), on a <strong>AM = ${am} cm</strong> et <strong>AB = ${ab} cm</strong>.<br>Quel est le rapport de réduction ${frac('AM', 'AB')} ?`,
          answer: frac('1', String(k)),
          detail: `${frac(String(am), String(ab))} = ${frac('1', String(k))} (les longueurs sont divisées par ${k}).`
        };
      },
      function flashMentalMN() {
        const k = pick([2, 3, 4]);
        const mn = randInt(2, 6), bc = mn * k;
        return {
          category: 'Calcul mental (Thalès)',
          question: `Le petit triangle AMN est une réduction de ABC de rapport <strong>${frac('1', String(k))}</strong>.<br>Si <strong>BC = ${bc} cm</strong>, combien mesure <strong>MN</strong> ?`,
          answer: `${mn} cm`,
          detail: `MN = ${bc} ÷ ${k} = ${mn} cm`
        };
      },
      function flashSegmentSum() {
        const am = randInt(2, 6), mb = randInt(3, 8);
        return {
          category: 'Piège AM + MB = AB',
          question: `M appartient au segment [AB] avec <strong>AM = ${am} cm</strong> et <strong>MB = ${mb} cm</strong>.<br>Combien mesure le grand côté <strong>AB</strong> ?`,
          answer: `${am + mb} cm`,
          detail: `AB = AM + MB = ${am} + ${mb} = ${am + mb} cm.`
        };
      }
      ,
      function flashThalesScale() {
        const k = pick([0.5, 1.5, 2, 2.5, 3, 4]);
        const len = pick([4, 6, 8, 10]);
        const isRed = k < 1;
        return {
          category: 'Agrandissement / Réduction',
          question: `On applique un rapport <strong>k = ${fmtFr(k)}</strong> à un segment de <strong>${len} cm</strong>.<br>Est-ce un agrandissement ou une réduction, et quelle est la nouvelle longueur ?`,
          answer: `${isRed ? 'Réduction' : 'Agrandissement'} • ${fmtFr(len * k)} cm`,
          detail: `k ${isRed ? '<' : '>'} 1 → ${isRed ? 'réduction' : 'agrandissement'} ; ${len} × ${fmtFr(k)} = ${fmtFr(len * k)} cm.`
        };
      },
      function flashThalesParallel() {
        const ok = Math.random() < 0.5;
        const [a, b, c, d] = ok
          ? pick([[2, 6, 3, 9], [3, 6, 4, 8], [2, 5, 4, 10], [3, 12, 2, 8]])
          : pick([[2, 5, 3, 8], [3, 7, 4, 9], [2, 6, 4, 10], [3, 8, 2, 5]]);
        return {
          category: 'Test de parallélisme',
          question: `Dans ABC (M ∈ [AB], N ∈ [AC]), on trouve ${frac('AM', 'AB')} = ${frac(String(a), String(b))} et ${frac('AN', 'AC')} = ${frac(String(c), String(d))}.<br>Les droites (MN) et (BC) sont-elles parallèles ?`,
          answer: ok ? 'OUI (rapports égaux)' : 'NON (rapports différents)',
          detail: `${a} × ${d} = ${a * d} ${ok ? '=' : '≠'} ${b} × ${c} = ${b * c}.`
        };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : RECONNAÎTRE LA CONFIGURATION & ÉCRIRE LES RAPPORTS
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Configuration de Thalès & Égalité des rapports',
        exercises: [
          {
            num: 1, title: "Écrire l'égalité de Thalès", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Configuration de Thalès', 'Écrire les 3 rapports égaux'],
            hint: `Repère le <strong>sommet commun</strong> aux deux triangles emboîtés, puis écris toujours : <em>petit côté / grand côté</em>.`,
            statement: `<p>Dans chaque figure, les droites rouges sont parallèles. Écris l'égalité des 3 rapports donnée par le théorème de Thalès :</p>
              <div class="svg-row">
                ${svgThales({ lblA:'A', lblB:'B', lblC:'C', lblM:'M', lblN:'N', caption:'1) (MN) // (BC)' })}
                ${svgThales({ lblA:'D', lblB:'E', lblC:'F', lblM:'I', lblN:'J', caption:'2) (IJ) // (EF)' })}
                ${svgThales({ lblA:'R', lblB:'S', lblC:'T', lblM:'U', lblN:'V', caption:'3) (UV) // (ST)' })}
              </div>`,
            items: [
              { badge: '1. ABC', html: `<span class="ans-value">${frac('AM', 'AB')} = ${frac('AN', 'AC')} = ${frac('MN', 'BC')}</span>` },
              { badge: '2. DEF', html: `<span class="ans-value">${frac('DI', 'DE')} = ${frac('DJ', 'DF')} = ${frac('IJ', 'EF')}</span>` },
              { badge: '3. RST', html: `<span class="ans-value">${frac('RU', 'RS')} = ${frac('RV', 'RT')} = ${frac('UV', 'ST')}</span>` }
            ]
          },
          {
            num: 2, title: 'Compléter un tableau de proportionnalité de Thalès', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Proportionnalité des longueurs', 'Produit en croix'],
            hint: `Les longueurs du petit triangle AMN et du grand triangle ABC sont <strong>proportionnelles</strong> !`,
            statement: `<p>Dans un triangle ABC avec M ∈ [AB], N ∈ [AC] et (MN) // (BC), complète le tableau de proportionnalité pour trouver <strong>AN</strong> et <strong>BC</strong> :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Petit triangle AMN (cm)</th><th>AM = 3</th><th>AN = ${xVar()}</th><th>MN = 5</th></tr></thead>
                <tbody><tr><td class="row-label">Grand triangle ABC (cm)</td><td>AB = 9</td><td>AC = 12</td><td>BC = ${xVar('y')}</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'AN', html: calcLine('AN', frac('3 × 12', '9'), '4 cm') },
              { badge: 'BC', html: calcLine('BC', frac('9 × 5', '3'), '15 cm') }
            ],
            generate() {
              const k = pick([2, 3, 4]);
              const am = randInt(2, 5), ab = am * k;
              const an = randInt(3, 6), ac = an * k;
              const mn = randInt(3, 7), bc = mn * k;
              return {
                statement: `<p>Dans un triangle ABC avec M ∈ [AB], N ∈ [AC] et (MN) // (BC), complète le tableau de proportionnalité pour trouver <strong>AN</strong> et <strong>BC</strong> :</p>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Petit triangle AMN (cm)</th><th>AM = ${am}</th><th>AN = ${xVar()}</th><th>MN = ${mn}</th></tr></thead>
                    <tbody><tr><td class="row-label">Grand triangle ABC (cm)</td><td>AB = ${ab}</td><td>AC = ${ac}</td><td>BC = ${xVar('y')}</td></tr></tbody>
                  </table>`,
                items: [
                  { badge: 'AN', html: calcLine('AN', frac(`${am} × ${ac}`, String(ab)), `${an} cm`) },
                  { badge: 'BC', html: calcLine('BC', frac(`${ab} × ${mn}`, String(am)), `${bc} cm`) }
                ]
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Les 3 pièges de Thalès)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Pièges classiques de Thalès'],
            hint: `Vérifie que les 3 rapports mettent bien tous le <strong>petit triangle en haut</strong> et le <strong>grand triangle en bas</strong> !`,
            statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). Trois élèves écrivent l'égalité de Thalès :</p>
              <ul>
                <li><strong>Kylian</strong> écrit : ${frac('AM', 'MB')} = ${frac('AN', 'NC')} = ${frac('MN', 'BC')}</li>
                <li><strong>Inès</strong> écrit : ${frac('AM', 'AB')} = ${frac('AC', 'AN')} = ${frac('MN', 'BC')}</li>
                <li><strong>Léo</strong> écrit : ${frac('AB', 'AM')} = ${frac('AC', 'AN')} = ${frac('MN', 'BC')}</li>
              </ul>
              <ol>
                <li>Explique l'erreur de chacun des trois élèves.</li>
                <li>Écris la bonne égalité de Thalès.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des 3 erreurs',
                response: `<strong>Kylian</strong> a mis MB et NC au lieu des grands côtés entiers AB et AC.<br><strong>Inès</strong> a inversé le 2<sup>e</sup> rapport (grand sur petit au lieu de petit sur grand).<br><strong>Léo</strong> a mis grand/petit pour les 2 premiers rapports, mais petit/grand pour le 3<sup>e</sup> !`
              },
              {
                title: 'Question 2 — Bonne égalité',
                calc: `<div class="calc-formula-block"><span class="ans-value">${frac('AM', 'AB')} = ${frac('AN', 'AC')} = ${frac('MN', 'BC')}</span></div>`,
                response: `Tous les numérateurs appartiennent au petit triangle AMN et tous les dénominateurs au grand triangle ABC.`
              }
            ]
          },
          {
            num: 4, title: 'Peut-on appliquer le théorème de Thalès ? (Vrai / Faux)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Conditions d’application du théorème de Thalès'],
            hint: `Pour appliquer Thalès, il faut impérativement savoir que les deux droites sont <strong>parallèles</strong> !`,
            statement: `<p>Indique si chaque affirmation est <strong>Vraie</strong> ou <strong>Fausse</strong> :</p>
              <ol>
                <li>Si (MN) et (BC) ne sont pas parallèles, on peut quand même appliquer Thalès.</li>
                <li>Si deux droites sont perpendiculaires à une même troisième droite, alors elles sont parallèles.</li>
                <li>Si M ∈ [AB] avec AM = 4 cm et MB = 6 cm, alors AB = 10 cm.</li>
                <li>Dans le théorème de Thalès, les angles du petit triangle et du grand triangle sont égaux.</li>
              </ol>`,
            items: [
              { badge: '1', html: `<span class="ans-value">FAUX</span> — Le parallélisme est indispensable.` },
              { badge: '2', html: `<span class="ans-value">VRAI</span> — Propriété très utile pour prouver que deux droites sont parallèles !` },
              { badge: '3', html: `<span class="ans-value">VRAI</span> — AB = AM + MB = 4 + 6 = 10 cm.` },
              { badge: '4', html: `<span class="ans-value">VRAI</span> — C'est une réduction/agrandissement : les angles sont conservés.` }
            ]
          },
          {
            num: 5, title: 'Premier calcul guidé (Côté parallèle MN)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer une longueur avec Thalès', 'Produit en croix'],
            hint: `Écris les 3 rapports, remplace par les valeurs, puis garde ${frac('AM', 'AB')} = ${frac('MN', 'BC')}.`,
            statement: `<p>Dans le triangle ABC ci-dessous, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. Calcule la longueur <strong>MN</strong>.</p>
              <div class="svg-row">
                ${svgThales({ lblA:'A', lblB:'B', lblC:'C', lblM:'M', lblN:'N', sAM:'4 cm', sAB:'AB = 10 cm', sMN:'MN = ?', sBC:'BC = 15 cm', caption:'(MN) // (BC)' })}
              </div>`,
            steps: thalesSteps({
              tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
              usedEqHtml: `${frac('4', '10')} = ${frac('AN', 'AC')} = ${frac('MN', '15')}`,
              calcExprHtml: frac('4 × 15', '10'), resVal: '6', targetName: 'MN'
            }),
            generate() {
              const am = randInt(2, 6), k = pick([2, 2.5, 3]);
              const ab = Math.round(am * k * 10) / 10;
              const mn = randInt(3, 8), bc = Math.round(mn * k * 10) / 10;
              return {
                statement: `<p>Dans le triangle ABC ci-dessous, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. Calcule la longueur <strong>MN</strong>.</p>
                  <div class="svg-row">
                    ${svgThales({ lblA:'A', lblB:'B', lblC:'C', lblM:'M', lblN:'N', sAM:`${fmtFr(am)} cm`, sAB:`AB = ${fmtFr(ab)} cm`, sMN:'MN = ?', sBC:`BC = ${fmtFr(bc)} cm`, caption:'(MN) // (BC)' })}
                  </div>`,
                steps: thalesSteps({
                  tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                  usedEqHtml: `${frac(fmtFr(am), fmtFr(ab))} = ${frac('AN', 'AC')} = ${frac('MN', fmtFr(bc))}`,
                  calcExprHtml: frac(`${fmtFr(am)} × ${fmtFr(bc)}`, fmtFr(ab)), resVal: fmtFr(mn), targetName: 'MN'
                })
              };
            }
          },
          {
            num: 6, title: 'Calculer un côté latéral (AN)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer une longueur avec Thalès', 'Produit en croix'],
            hint: `Garde les deux premiers rapports : ${frac('AM', 'AB')} = ${frac('AN', 'AC')}.`,
            statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. On donne <strong>AM = 3 cm</strong>, <strong>AB = 12 cm</strong> et <strong>AC = 16 cm</strong>. Calcule <strong>AN</strong>.</p>
              <div class="svg-row">
                ${svgThales({ lblA:'A', lblB:'B', lblC:'C', lblM:'M', lblN:'N', sAM:'3 cm', sAB:'AB = 12 cm', sAN:'AN = ?', sAC:'AC = 16 cm', caption:'(MN) // (BC)' })}
              </div>`,
            steps: thalesSteps({
              tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
              usedEqHtml: `${frac('3', '12')} = ${frac('AN', '16')} = ${frac('MN', 'BC')}`,
              calcExprHtml: frac('3 × 16', '12'), resVal: '4', targetName: 'AN'
            }),
            generate() {
              const am = randInt(2, 5), k = pick([2, 3, 4]);
              const ab = am * k, an = randInt(3, 7), ac = an * k;
              return {
                statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${am} cm</strong>, <strong>AB = ${ab} cm</strong> et <strong>AC = ${ac} cm</strong>. Calcule <strong>AN</strong>.</p>
                  <div class="svg-row">
                    ${svgThales({ lblA:'A', lblB:'B', lblC:'C', lblM:'M', lblN:'N', sAM:`${am} cm`, sAB:`AB = ${ab} cm`, sAN:'AN = ?', sAC:`AC = ${ac} cm`, caption:'(MN) // (BC)' })}
                  </div>`,
                steps: thalesSteps({
                  tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                  usedEqHtml: `${frac(String(am), String(ab))} = ${frac('AN', String(ac))} = ${frac('MN', 'BC')}`,
                  calcExprHtml: frac(`${am} × ${ac}`, String(ab)), resVal: String(an), targetName: 'AN'
                })
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : CALCULER UNE LONGUEUR (TOUS LES CAS)
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Calculer une longueur avec Thalès',
        exercises: [
          {
            num: 7, title: 'Calculer une grande longueur (BC)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Calculer une longueur avec Thalès', 'Produit en croix'],
            hint: `Ici l'inconnue <strong>BC</strong> est au <strong>dénominateur</strong> !`,
            statement: `<p>Dans le triangle DEF, I ∈ [DE], J ∈ [DF] et <strong>(IJ) // (EF)</strong>. On donne <strong>DI = 5 cm</strong>, <strong>DE = 15 cm</strong> et <strong>IJ = 4 cm</strong>. Calcule <strong>EF</strong>.</p>
              <div class="svg-row">
                ${svgThales({ lblA:'D', lblB:'E', lblC:'F', lblM:'I', lblN:'J', sAM:'5 cm', sAB:'DE = 15 cm', sMN:'4 cm', sBC:'EF = ?', caption:'(IJ) // (EF)' })}
              </div>`,
            steps: thalesSteps({
              tri: 'DEF', lblA: 'D', lblB: 'E', lblC: 'F', lblM: 'I', lblN: 'J',
              r1Num: 'DI', r1Den: 'DE', r2Num: 'DJ', r2Den: 'DF', r3Num: 'IJ', r3Den: 'EF',
              usedEqHtml: `${frac('5', '15')} = ${frac('DJ', 'DF')} = ${frac('4', 'EF')}`,
              calcExprHtml: frac('15 × 4', '5'), resVal: '12', targetName: 'EF'
            }),
            generate() {
              const di = randInt(2, 6), k = pick([2, 3, 4]), de = di * k, ij = randInt(3, 7), ef = ij * k;
              return {
                statement: `<p>Dans le triangle DEF, I ∈ [DE], J ∈ [DF] et <strong>(IJ) // (EF)</strong>. On donne <strong>DI = ${di} cm</strong>, <strong>DE = ${de} cm</strong> et <strong>IJ = ${ij} cm</strong>. Calcule <strong>EF</strong>.</p>
                  <div class="svg-row">
                    ${svgThales({ lblA:'D', lblB:'E', lblC:'F', lblM:'I', lblN:'J', sAM:`${di} cm`, sAB:`DE = ${de} cm`, sMN:`${ij} cm`, sBC:'EF = ?', caption:'(IJ) // (EF)' })}
                  </div>`,
                steps: thalesSteps({
                  tri: 'DEF', lblA: 'D', lblB: 'E', lblC: 'F', lblM: 'I', lblN: 'J',
                  r1Num: 'DI', r1Den: 'DE', r2Num: 'DJ', r2Den: 'DF', r3Num: 'IJ', r3Den: 'EF',
                  usedEqHtml: `${frac(String(di), String(de))} = ${frac('DJ', 'DF')} = ${frac(String(ij), 'EF')}`,
                  calcExprHtml: frac(`${de} × ${ij}`, String(di)), resVal: String(ef), targetName: 'EF'
                })
              };
            }
          },
          {
            num: 8, title: 'Calculer d’abord le grand côté (AM + MB = AB)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer une longueur avec Thalès', 'Addition de segments'],
            hint: `Attention ! On te donne <strong>AM = 3 cm</strong> et <strong>MB = 6 cm</strong> : commence par calculer <strong>AB = 3 + 6 = 9 cm</strong> !`,
            statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. On donne <strong>AM = 3 cm</strong>, <strong>MB = 6 cm</strong> et <strong>BC = 12 cm</strong>.</p>
              <div class="svg-row">${svgThales({ sAM: '3 cm', sAB: 'MB = 6 cm', sMN: '?', sBC: '12 cm', caption: 'Attention : AB = AM + MB !' })}</div>
              <ol>
                <li>Calcule la longueur <strong>AB</strong>.</li>
                <li>Calcule la longueur <strong>MN</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Calcul de AB', calc: calcLine('AB', 'AM + MB = 3 + 6', '9 cm'), response: `Le grand côté AB mesure <strong>9 cm</strong>.` },
              ...thalesSteps({
                tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                usedEqHtml: `${frac('3', '9')} = ${frac('AN', 'AC')} = ${frac('MN', '12')}`,
                calcExprHtml: frac('3 × 12', '9'), resVal: '4', targetName: 'MN'
              })
            ],
            generate() {
              const am = randInt(2, 5), mb = am * pick([2, 3]);
              const ab = am + mb, k = ab / am;
              const mn = randInt(3, 6), bc = mn * k;
              return {
                hint: `Commence par calculer <strong>AB = AM + MB = ${am} + ${mb} = ${ab} cm</strong> !`,
                statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${am} cm</strong>, <strong>MB = ${mb} cm</strong> et <strong>BC = ${bc} cm</strong>.</p>
                  <div class="svg-row">${svgThales({ sAM: `${am} cm`, sAB: `MB = ${mb} cm`, sMN: '?', sBC: `${bc} cm`, caption: 'Attention : AB = AM + MB !' })}</div>
                  <ol>
                    <li>Calcule la longueur <strong>AB</strong>.</li>
                    <li>Calcule la longueur <strong>MN</strong>.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Calcul de AB', calc: calcLine('AB', `${am} + ${mb}`, `${ab} cm`), response: `Le grand côté AB mesure <strong>${ab} cm</strong>.` },
                  ...thalesSteps({
                    tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                    usedEqHtml: `${frac(String(am), String(ab))} = ${frac('AN', 'AC')} = ${frac('MN', String(bc))}`,
                    calcExprHtml: frac(`${am} × ${bc}`, String(ab)), resVal: String(mn), targetName: 'MN'
                  })
                ]
              };
            }
          },
          {
            num: 9, title: 'Calculer deux longueurs dans la même figure', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer deux longueurs avec Thalès'],
            hint: `Utilise le rapport connu ${frac('RU', 'RS')} = ${frac('4', '10')} pour calculer <strong>RV</strong> puis <strong>ST</strong>.`,
            statement: `<p>Dans le triangle RST, U ∈ [RS], V ∈ [RT] et <strong>(UV) // (ST)</strong>. On donne <strong>RU = 4 cm</strong>, <strong>RS = 10 cm</strong>, <strong>RT = 15 cm</strong> et <strong>UV = 5 cm</strong>.</p>
              <div class="svg-row">${svgThales({ lblA: 'R', lblB: 'S', lblC: 'T', lblM: 'U', lblN: 'V', sAM: '4 cm', sAB: 'RS = 10', sAN: '?', sAC: 'RT = 15', sMN: '5 cm', sBC: 'ST = ?', caption: '(UV) // (ST)' })}</div>
              <ol>
                <li>Calcule la longueur <strong>RV</strong>.</li>
                <li>Calcule la longueur <strong>ST</strong>.</li>
              </ol>`,
            steps: [
              {
                title: 'Égalité de Thalès',
                calc: `<div class="pyth-redac"><div>(UV) // (ST), donc d'après Thalès : ${frac('RU', 'RS')} = ${frac('RV', 'RT')} = ${frac('UV', 'ST')} → ${frac('4', '10')} = ${frac('RV', '15')} = ${frac('5', 'ST')}</div></div>`
              },
              { title: 'Question 1 — Calcul de RV', calc: calcLine('RV', frac('4 × 15', '10'), '6 cm'), response: `<strong>RV = 6 cm</strong>.` },
              { title: 'Question 2 — Calcul de ST', calc: calcLine('ST', frac('10 × 5', '4'), '12,5 cm'), response: `<strong>ST = 12,5 cm</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { ru: 4, rs: 10, rt: 15, uv: 5 }, // rv=6, st=12.5
                { ru: 3, rs: 9,  rt: 12, uv: 4 }, // rv=4, st=12
                { ru: 4, rs: 8,  rt: 14, uv: 6 }, // rv=7, st=12
                { ru: 3, rs: 12, rt: 16, uv: 4 }  // rv=4, st=16
              ]);
              const rv = fmtFr((cfg.ru * cfg.rt) / cfg.rs);
              const st = fmtFr((cfg.rs * cfg.uv) / cfg.ru);
              return {
                hint: `Utilise le rapport connu ${frac('RU', 'RS')} = ${frac(String(cfg.ru), String(cfg.rs))} pour calculer <strong>RV</strong> puis <strong>ST</strong>.`,
                statement: `<p>Dans le triangle RST, U ∈ [RS], V ∈ [RT] et <strong>(UV) // (ST)</strong>. On donne <strong>RU = ${cfg.ru} cm</strong>, <strong>RS = ${cfg.rs} cm</strong>, <strong>RT = ${cfg.rt} cm</strong> et <strong>UV = ${cfg.uv} cm</strong>.</p>
                  <div class="svg-row">${svgThales({ lblA: 'R', lblB: 'S', lblC: 'T', lblM: 'U', lblN: 'V', sAM: `${cfg.ru} cm`, sAB: `RS = ${cfg.rs}`, sAN: '?', sAC: `RT = ${cfg.rt}`, sMN: `${cfg.uv} cm`, sBC: 'ST = ?', caption: '(UV) // (ST)' })}</div>
                  <ol>
                    <li>Calcule la longueur <strong>RV</strong>.</li>
                    <li>Calcule la longueur <strong>ST</strong>.</li>
                  </ol>`,
                steps: [
                  { title: 'Égalité de Thalès', calc: `<div class="pyth-redac"><div>(UV) // (ST), donc d'après Thalès : ${frac('RU', 'RS')} = ${frac('RV', 'RT')} = ${frac('UV', 'ST')} → ${frac(String(cfg.ru), String(cfg.rs))} = ${frac('RV', String(cfg.rt))} = ${frac(String(cfg.uv), 'ST')}</div></div>` },
                  { title: 'Question 1 — Calcul de RV', calc: calcLine('RV', frac(`${cfg.ru} × ${cfg.rt}`, String(cfg.rs)), `${rv} cm`), response: `<strong>RV = ${rv} cm</strong>.` },
                  { title: 'Question 2 — Calcul de ST', calc: calcLine('ST', frac(`${cfg.rs} × ${cfg.uv}`, String(cfg.ru)), `${st} cm`), response: `<strong>ST = ${st} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 10, title: 'Thalès et valeur approchée au dixième', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer une longueur avec Thalès', 'Arrondir au dixième'],
            hint: `Le quotient ne tombe pas juste : arrondis le résultat au <strong>dixième de cm</strong> (1 chiffre après la virgule).`,
            statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. On donne <strong>AM = 4 cm</strong>, <strong>AB = 7 cm</strong> et <strong>BC = 10 cm</strong>. Calcule <strong>MN</strong> <em>(arrondir au dixième)</em>.</p>`,
            steps: thalesSteps({
              tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
              usedEqHtml: `${frac('4', '7')} = ${frac('AN', 'AC')} = ${frac('MN', '10')}`,
              calcExprHtml: frac('4 × 10', '7'), resVal: '5,7', approx: true, targetName: 'MN'
            }),
            generate() {
              const am = randInt(2, 5), ab = pick([7, 9, 11]), bc = randInt(8, 14);
              const val = fmtFr(Number(((am * bc) / ab).toFixed(1)));
              return {
                statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${am} cm</strong>, <strong>AB = ${ab} cm</strong> et <strong>BC = ${bc} cm</strong>. Calcule <strong>MN</strong> <em>(arrondir au dixième)</em>.</p>`,
                steps: thalesSteps({
                  tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                  usedEqHtml: `${frac(String(am), String(ab))} = ${frac('AN', 'AC')} = ${frac('MN', String(bc))}`,
                  calcExprHtml: frac(`${am} × ${bc}`, String(ab)), resVal: val, approx: true, targetName: 'MN'
                })
              };
            }
          },
          {
            num: 11, title: 'Calculer un morceau de segment (NC)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer une longueur avec Thalès', 'Soustraction de segments'],
            hint: `Calcule d'abord <strong>AN</strong> avec Thalès, puis fais <strong>NC = AC − AN</strong> !`,
            statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. On donne <strong>AM = 3 cm</strong>, <strong>AB = 8 cm</strong> et <strong>AC = 12 cm</strong>.</p>
              <div class="svg-row">${svgThales({ sAM: '3 cm', sAB: 'AB = 8', sAN: 'AN = ?', sAC: 'AC = 12', caption: 'Calculer AN puis NC = AC − AN' })}</div>
              <ol>
                <li>Calcule la longueur <strong>AN</strong>.</li>
                <li>Déduis-en la longueur <strong>NC</strong>.</li>
              </ol>`,
            steps: [
              ...thalesSteps({
                tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                usedEqHtml: `${frac('3', '8')} = ${frac('AN', '12')} = ${frac('MN', 'BC')}`,
                calcExprHtml: frac('3 × 12', '8'), resVal: '4,5', targetName: 'AN'
              }),
              { title: 'Question 2 — Calcul de NC', calc: calcLine('NC', 'AC − AN = 12 − 4,5', '7,5 cm'), response: `Le segment NC mesure <strong>7,5 cm</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { am: 3, ab: 8,  ac: 12 }, // AN=4.5, NC=7.5
                { am: 3, ab: 10, ac: 15 }, // AN=4.5, NC=10.5
                { am: 4, ab: 10, ac: 15 }, // AN=6,   NC=9
                { am: 2, ab: 5,  ac: 15 }  // AN=6,   NC=9
              ]);
              const an = (cfg.am * cfg.ac) / cfg.ab;
              const nc = cfg.ac - an;
              return {
                statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${cfg.am} cm</strong>, <strong>AB = ${cfg.ab} cm</strong> et <strong>AC = ${cfg.ac} cm</strong>.</p>
                  <div class="svg-row">${svgThales({ sAM: `${cfg.am} cm`, sAB: `AB = ${cfg.ab}`, sAN: 'AN = ?', sAC: `AC = ${cfg.ac}`, caption: 'Calculer AN puis NC = AC − AN' })}</div>
                  <ol>
                    <li>Calcule la longueur <strong>AN</strong>.</li>
                    <li>Déduis-en la longueur <strong>NC</strong>.</li>
                  </ol>`,
                steps: [
                  ...thalesSteps({
                    tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                    usedEqHtml: `${frac(String(cfg.am), String(cfg.ab))} = ${frac('AN', String(cfg.ac))} = ${frac('MN', 'BC')}`,
                    calcExprHtml: frac(`${cfg.am} × ${cfg.ac}`, String(cfg.ab)), resVal: fmtFr(an), targetName: 'AN'
                  }),
                  { title: 'Question 2 — Calcul de NC', calc: calcLine('NC', `AC − AN = ${cfg.ac} − ${fmtFr(an)}`, `${fmtFr(nc)} cm`), response: `Le segment NC mesure <strong>${fmtFr(nc)} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Prouver le parallélisme avant d’appliquer Thalès', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Droites perpendiculaires à une même droite', 'Théorème de Thalès'],
            hint: `Si (MN) ⊥ (AB) et (BC) ⊥ (AB), alors les deux droites (MN) et (BC) sont <strong>parallèles</strong> !`,
            statement: `<p>Dans un triangle ABC rectangle en B, on place M ∈ [AB] et N ∈ [AC] tels que <strong>(MN) ⊥ (AB)</strong>. On donne <strong>AM = 6 cm</strong>, <strong>AB = 15 cm</strong> et <strong>BC = 10 cm</strong>.</p>
              <ol>
                <li>Justifie que les droites <strong>(MN)</strong> et <strong>(BC)</strong> sont parallèles.</li>
                <li>Calcule la longueur <strong>MN</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Justification du parallélisme', response: `Les droites (MN) et (BC) sont toutes les deux <strong>perpendiculaires à la même droite (AB)</strong>, donc elles sont <strong>parallèles</strong> : (MN) // (BC).` },
              ...thalesSteps({
                tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                usedEqHtml: `${frac('6', '15')} = ${frac('AN', 'AC')} = ${frac('MN', '10')}`,
                calcExprHtml: frac('6 × 10', '15'), resVal: '4', targetName: 'MN'
              })
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : AGRANDISSEMENT, RÉDUCTION & PARALLÉLISME
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Agrandissement, Réduction & Parallélisme',
        exercises: [
          {
            num: 13, title: 'Rapport d’agrandissement ou de réduction', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Agrandissement et réduction', 'Coefficient k'],
            hint: `• Si <em>k &gt; 1</em> : c'est un <strong>agrandissement</strong>.<br>• Si <em>0 &lt; k &lt; 1</em> : c'est une <strong>réduction</strong>.`,
            statement: `<p>Un triangle T<sub>1</sub> a pour côtés <strong>4 cm</strong>, <strong>5 cm</strong> et <strong>7 cm</strong>.</p>
              <ol>
                <li>On construit un agrandissement T<sub>2</sub> de rapport <strong>k = 2,5</strong>. Quelles sont les longueurs des 3 côtés de T<sub>2</sub> ?</li>
                <li>On construit une réduction T<sub>3</sub> de rapport <strong>k = 0,5</strong>. Quelles sont les longueurs des 3 côtés de T<sub>3</sub> ?</li>
              </ol>`,
            items: [
              { badge: 'T2 (× 2,5)', html: `<span class="ans-value">10 cm ; 12,5 cm ; 17,5 cm</span>` },
              { badge: 'T3 (× 0,5)', html: `<span class="ans-value">2 cm ; 2,5 cm ; 3,5 cm</span>` }
            ],
            generate() {
              const a = randInt(4, 8), b = a + 2, c = a + 4;
              const k1 = pick([1.5, 2, 2.5, 3]), k2 = pick([0.5, 0.25]);
              return {
                statement: `<p>Un triangle T<sub>1</sub> a pour côtés <strong>${a} cm</strong>, <strong>${b} cm</strong> et <strong>${c} cm</strong>.</p>
                  <ol>
                    <li>On construit un agrandissement T<sub>2</sub> de rapport <strong>k = ${fmtFr(k1)}</strong>. Quelles sont les longueurs des 3 côtés de T<sub>2</sub> ?</li>
                    <li>On construit une réduction T<sub>3</sub> de rapport <strong>k = ${fmtFr(k2)}</strong>. Quelles sont les longueurs des 3 côtés de T<sub>3</sub> ?</li>
                  </ol>`,
                items: [
                  { badge: `T2 (× ${fmtFr(k1)})`, html: `<span class="ans-value">${fmtFr(a * k1)} cm ; ${fmtFr(b * k1)} cm ; ${fmtFr(c * k1)} cm</span>` },
                  { badge: `T3 (× ${fmtFr(k2)})`, html: `<span class="ans-value">${fmtFr(a * k2)} cm ; ${fmtFr(b * k2)} cm ; ${fmtFr(c * k2)} cm</span>` }
                ]
              };
            }
          },
          {
            num: 14, title: 'Les droites sont-elles parallèles ? (Test des rapports)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Tester le parallélisme', 'Contraposée / Réciproque de Thalès'],
            hint: `Calcule <strong>séparément</strong> ${frac('AM', 'AB')} et ${frac('AN', 'AC')} (ou compare leurs produits en croix). S'ils sont différents, les droites ne sont pas parallèles !`,
            statement: `<p>Dans le triangle ABC, M ∈ [AB] et N ∈ [AC]. Les droites (MN) et (BC) sont-elles parallèles dans chacun des cas ?</p>
              <ol>
                <li>AM = 3 ; AB = 9 ; AN = 4 ; AC = 12</li>
                <li>AM = 2 ; AB = 5 ; AN = 3 ; AC = 7</li>
                <li>AM = 4 ; AB = 10 ; AN = 6 ; AC = 15</li>
                <li>AM = 5 ; AB = 8 ; AN = 6 ; AC = 10</li>
              </ol>`,
            items: [
              { badge: '1', html: `${frac('3', '9')} = ${frac('1', '3')} et ${frac('4', '12')} = ${frac('1', '3')} → <span class="ans-value">OUI (parallèles)</span>` },
              { badge: '2', html: `${frac('2', '5')} = 0,4 ≠ ${frac('3', '7')} ≈ 0,43 → <span class="ans-value">NON (non parallèles)</span>` },
              { badge: '3', html: `${frac('4', '10')} = 0,4 et ${frac('6', '15')} = 0,4 → <span class="ans-value">OUI (parallèles)</span>` },
              { badge: '4', html: `${frac('5', '8')} = 0,625 ≠ ${frac('6', '10')} = 0,6 → <span class="ans-value">NON (non parallèles)</span>` }
            ],
            generate() {
              const makeCase = (ok) => {
                const am = randInt(2, 5), k = pick([2, 3, 4]), ab = am * k;
                const an = randInt(3, 6), ac = ok ? an * k : an * k + pick([-1, 1, 2]);
                return { am, ab, an, ac, ok };
              };
              const list = shuffle([makeCase(true), makeCase(true), makeCase(false), makeCase(false)]);
              return {
                statement: `<p>Dans le triangle ABC, M ∈ [AB] et N ∈ [AC]. Les droites (MN) et (BC) sont-elles parallèles ?</p>
                  <ol>${list.map(c => `<li>AM = ${c.am} ; AB = ${c.ab} ; AN = ${c.an} ; AC = ${c.ac}</li>`).join('')}</ol>`,
                items: list.map((c, i) => ({
                  badge: String(i + 1),
                  html: `${c.am}×${c.ac} = <strong>${c.am * c.ac}</strong> ${c.ok ? '=' : '≠'} ${c.ab}×${c.an} = <strong>${c.ab * c.an}</strong> → <span class="ans-value">${c.ok ? 'OUI (parallèles)' : 'NON (non parallèles)'}</span>`
                }))
              };
            }
          },
          {
            num: 15, title: 'La table à repasser est-elle horizontale ?', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Tester le parallélisme', 'Problème concret'],
            hint: `Compare les rapports ${frac('AM', 'AB')} et ${frac('AN', 'AC')} (à partir du point de croisement ou du sommet).`,
            statement: `<p>Sur un support triangulaire ABC posé au sol (BC), une barre [MN] est fixée avec M ∈ [AB] et N ∈ [AC]. On mesure <strong>AM = 30 cm</strong>, <strong>AB = 75 cm</strong>, <strong>AN = 36 cm</strong> et <strong>AC = 90 cm</strong>.</p>
              <div class="svg-row">${svgThales({ sAM: '30', sAB: 'AB = 75', sAN: '36', sAC: 'AC = 90', caption: '(MN) est-elle parallèle au sol (BC) ?' })}</div>
              <p>La barre [MN] est-elle bien parallèle au sol (BC) ? Justifie.</p>`,
            steps: [
              {
                title: 'Étape 1 — Calcul séparé des deux rapports',
                calc: `${calcLine(frac('AM', 'AB'), frac('30', '75'), '0,4')}<div style="margin-top:6px;">${calcLine(frac('AN', 'AC'), frac('36', '90'), '0,4')}</div>`,
                response: `Les deux rapports sont égaux (${frac('AM', 'AB')} = ${frac('AN', 'AC')} = 0,4).`
              },
              {
                title: 'Étape 2 — Conclusion',
                response: `Les points A, M, B et A, N, C étant alignés dans le même ordre, la barre <strong>(MN) est bien parallèle au sol (BC)</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { am: 30, ab: 75, an: 36, ac: 90, ok: true },
                { am: 24, ab: 60, an: 32, ac: 80, ok: true },
                { am: 30, ab: 75, an: 35, ac: 80, ok: false },
                { am: 25, ab: 50, an: 30, ac: 65, ok: false }
              ]);
              const r1 = fmtFr(Math.round((cfg.am / cfg.ab) * 1000) / 1000);
              const r2 = fmtFr(Math.round((cfg.an / cfg.ac) * 1000) / 1000);
              return {
                statement: `<p>Sur un support triangulaire ABC posé au sol (BC), une barre [MN] est fixée avec M ∈ [AB] et N ∈ [AC]. On mesure <strong>AM = ${cfg.am} cm</strong>, <strong>AB = ${cfg.ab} cm</strong>, <strong>AN = ${cfg.an} cm</strong> et <strong>AC = ${cfg.ac} cm</strong>.</p>
                  <div class="svg-row">${svgThales({ sAM: String(cfg.am), sAB: `AB = ${cfg.ab}`, sAN: String(cfg.an), sAC: `AC = ${cfg.ac}`, caption: '(MN) est-elle parallèle au sol (BC) ?' })}</div>
                  <p>La barre [MN] est-elle bien parallèle au sol (BC) ? Justifie.</p>`,
                steps: [
                  { title: 'Étape 1 — Calcul séparé des deux rapports', calc: `${calcLine(frac('AM', 'AB'), frac(String(cfg.am), String(cfg.ab)), r1, cfg.ok ? '=' : '≈')}<div style="margin-top:6px;">${calcLine(frac('AN', 'AC'), frac(String(cfg.an), String(cfg.ac)), r2, cfg.ok ? '=' : '≈')}</div>`, response: cfg.ok ? `Les deux rapports sont <strong>égaux</strong> (${r1}).` : `Les deux rapports sont <strong>différents</strong> (${r1} ≠ ${r2}).` },
                  { title: 'Étape 2 — Conclusion', response: cfg.ok ? `Les points A, M, B et A, N, C étant alignés dans le même ordre, <strong>(MN) est parallèle au sol (BC)</strong>.` : `D'après la contraposée du théorème de Thalès, la barre <strong>(MN) n'est pas parallèle au sol (BC)</strong>.` }
                ]
              };
            }
          },
          {
            num: 16, title: 'Maquette de voiture à l’échelle', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Réduction', 'Échelle'],
            hint: `Une réduction à l'échelle 1/18 signifie que toutes les longueurs réelles sont <strong>divisées par 18</strong>.`,
            statement: `<p>Une voiture réelle mesure <strong>4,50 m de long</strong> (450 cm) et <strong>1,80 m de large</strong> (180 cm). On en fabrique une maquette réduite à l'échelle <strong>${frac('1', '18')}</strong>.</p>
              <ol>
                <li>Quelles sont la longueur et la largeur de la maquette (en cm) ?</li>
                <li>La roue de la maquette a un diamètre de <strong>3,5 cm</strong>. Quel est le diamètre réel de la roue (en cm) ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Dimensions de la maquette',
                calc: `${calcLine('Longueur', frac('450', '18'), '25 cm')}<div style="margin-top:6px;">${calcLine('Largeur', frac('180', '18'), '10 cm')}</div>`,
                response: `La maquette mesure <strong>25 cm de long</strong> sur <strong>10 cm de large</strong>.`
              },
              {
                title: 'Question 2 — Diamètre réel de la roue',
                calc: calcLine('Diamètre réel', '3,5 × 18', '63 cm'),
                response: `La roue réelle a un diamètre de <strong>63 cm</strong>.`
              }
            ],
            generate() {
              const cfg = pick([
                { L: 450, l: 180, k: 18, roueM: 3.5 },
                { L: 440, l: 180, k: 20, roueM: 3.2 },
                { L: 480, l: 192, k: 24, roueM: 2.5 },
                { L: 450, l: 180, k: 15, roueM: 4.2 }
              ]);
              const mL = fmtFr(cfg.L / cfg.k), ml = fmtFr(cfg.l / cfg.k);
              const roueR = fmtFr(Math.round(cfg.roueM * cfg.k * 10) / 10);
              return {
                hint: `Une réduction à l'échelle 1/${cfg.k} signifie que toutes les longueurs réelles sont <strong>divisées par ${cfg.k}</strong>.`,
                statement: `<p>Une voiture réelle mesure <strong>${fmtFr(cfg.L / 100)} m de long</strong> (${cfg.L} cm) et <strong>${fmtFr(cfg.l / 100)} m de large</strong> (${cfg.l} cm). On en fabrique une maquette réduite à l'échelle <strong>${frac('1', String(cfg.k))}</strong>.</p>
                  <ol>
                    <li>Quelles sont la longueur et la largeur de la maquette (en cm) ?</li>
                    <li>La roue de la maquette a un diamètre de <strong>${fmtFr(cfg.roueM)} cm</strong>. Quel est le diamètre réel de la roue (en cm) ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Dimensions de la maquette', calc: `${calcLine('Longueur', frac(String(cfg.L), String(cfg.k)), `${mL} cm`)}<div style="margin-top:6px;">${calcLine('Largeur', frac(String(cfg.l), String(cfg.k)), `${ml} cm`)}</div>`, response: `La maquette mesure <strong>${mL} cm</strong> sur <strong>${ml} cm</strong>.` },
                  { title: 'Question 2 — Diamètre réel de la roue', calc: calcLine('Diamètre réel', `${fmtFr(cfg.roueM)} × ${cfg.k}`, `${roueR} cm`), response: `La roue réelle a un diamètre de <strong>${roueR} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 17, title: 'Aire et périmètre d’un agrandissement', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Agrandissement', 'Effet sur le périmètre et l’aire'],
            hint: `Quand les longueurs sont multipliées par <em>k</em>, le périmètre est multiplié par <strong><em>k</em></strong>, mais l'aire est multipliée par <strong><em>k</em>²</strong> !`,
            statement: `<p>Un rectangle mesure <strong>4 cm sur 3 cm</strong>. On réalise un agrandissement de rapport <strong>k = 3</strong>.</p>
              <ol>
                <li>Calcule le périmètre et l'aire du petit rectangle.</li>
                <li>Calcule les nouvelles dimensions, puis le périmètre et l'aire du grand rectangle.</li>
                <li>Par combien le périmètre a-t-il été multiplié ? Et l'aire ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Petit rectangle', calc: `${calcLine('P1', '2 × (4 + 3)', '14 cm')}<div style="margin-top:6px;">${calcLine('A1', '4 × 3', '12 cm²')}</div>`, response: `Périmètre = <strong>14 cm</strong> ; Aire = <strong>12 cm²</strong>.` },
              { title: 'Question 2 — Grand rectangle (12 cm × 9 cm)', calc: `${calcLine('P2', '2 × (12 + 9)', '42 cm')}<div style="margin-top:6px;">${calcLine('A2', '12 × 9', '108 cm²')}</div>`, response: `Périmètre = <strong>42 cm</strong> ; Aire = <strong>108 cm²</strong>.` },
              { title: 'Question 3 — Bilan', response: `Le périmètre a été multiplié par <strong>3</strong> (14 × 3 = 42), mais l'aire a été multipliée par <strong>3² = 9</strong> (12 × 9 = 108) !` }
            ]
          },
          {
            num: 18, title: 'Double configuration de Thalès', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Enchaînement de théorèmes de Thalès'],
            hint: `Applique d'abord Thalès dans le triangle ABC pour trouver <strong>AN</strong>, puis utilise AN dans le deuxième triangle !`,
            statement: `<p>Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong> avec <strong>AM = 4 cm</strong>, <strong>AB = 12 cm</strong> et <strong>AC = 15 cm</strong>. On place ensuite P ∈ [AC] tel que <strong>AP = 10 cm</strong> et on trace la parallèle à (BC) passant par P, qui coupe [AB] en Q.</p>
              <ol>
                <li>Calcule <strong>AN</strong>.</li>
                <li>Calcule <strong>AQ</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Calcul de AN', calc: calcLine('AN', frac('4 × 15', '12'), '5 cm'), response: `<strong>AN = 5 cm</strong>.` },
              { title: 'Question 2 — Calcul de AQ (avec (QP) // (BC))', calc: calcLine('AQ', `${frac('AQ', '12')} = ${frac('10', '15')} ⇒ ${frac('12 × 10', '15')}`, '8 cm'), response: `<strong>AQ = 8 cm</strong>.` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : PROBLÈMES CONCRETS, OMBRES & DÉFIS (BREVET)
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Problèmes concrets, Ombres & Défis (Brevet)',
        exercises: [
          {
            num: 19, title: "Mesurer la hauteur d'un palmier avec son ombre", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Modélisation par Thalès', 'Ombres et rayons du soleil'],
            hint: `Les rayons du soleil sont parallèles, le bâton et le palmier sont tous les deux verticaux → on obtient une configuration de Thalès !`,
            statement: `<p>Un bâton vertical [MN] de <strong>1,5 m</strong> plante son ombre [AM] de <strong>2 m</strong> sur le sol. Au même moment, un palmier [BC] projette une ombre [AB] de <strong>10 m</strong> (avec A, M, B alignés et A, N, C alignés).</p>
              <div class="svg-row">${svgThales({ sAM: '2 m', sAB: 'AB = 10 m', sMN: '1,5 m', sBC: 'Palmier = ?', caption: 'Ombres alignées : (MN) // (BC)' })}</div>
              <p>Calcule la hauteur <strong>BC</strong> du palmier.</p>`,
            steps: thalesSteps({
              tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
              usedEqHtml: `${frac('2', '10')} = ${frac('AN', 'AC')} = ${frac('1,5', 'BC')}`,
              calcExprHtml: frac('10 × 1,5', '2'), resVal: '7,5', unit: 'm', targetName: 'BC',
              conclusion: `Le palmier mesure <strong>7,5 m</strong> de haut.`
            }),
            generate() {
              const cfg = pick([
                { baton: 1.5, ombB: 2,   ombP: 10 }, // 7.5 m
                { baton: 1.6, ombB: 2,   ombP: 12 }, // 9.6 m
                { baton: 1.5, ombB: 2.5, ombP: 15 }, // 9 m
                { baton: 1.8, ombB: 3,   ombP: 14 }  // 8.4 m
              ]);
              const hP = fmtFr(Math.round(((cfg.ombP * cfg.baton) / cfg.ombB) * 10) / 10);
              return {
                statement: `<p>Un bâton vertical [MN] de <strong>${fmtFr(cfg.baton)} m</strong> plante son ombre [AM] de <strong>${fmtFr(cfg.ombB)} m</strong> sur le sol. Au même moment, un palmier [BC] projette une ombre [AB] de <strong>${cfg.ombP} m</strong> (avec A, M, B alignés et A, N, C alignés).</p>
                  <div class="svg-row">${svgThales({ sAM: `${fmtFr(cfg.ombB)} m`, sAB: `AB = ${cfg.ombP} m`, sMN: `${fmtFr(cfg.baton)} m`, sBC: 'Palmier = ?', caption: 'Ombres alignées : (MN) // (BC)' })}</div>
                  <p>Calcule la hauteur <strong>BC</strong> du palmier.</p>`,
                steps: thalesSteps({
                  tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                  usedEqHtml: `${frac(fmtFr(cfg.ombB), String(cfg.ombP))} = ${frac('AN', 'AC')} = ${frac(fmtFr(cfg.baton), 'BC')}`,
                  calcExprHtml: frac(`${cfg.ombP} × ${fmtFr(cfg.baton)}`, fmtFr(cfg.ombB)), resVal: hP, unit: 'm', targetName: 'BC',
                  conclusion: `Le palmier mesure <strong>${hP} m</strong> de haut.`
                })
              };
            }
          },
          {
            num: 20, title: 'La méthode historique de Thalès (Pyramide de Khéops)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Histoire des maths', 'Théorème de Thalès'],
            hint: `Même configuration que le palmier : ${frac('ombre bâton', 'ombre pyramide')} = ${frac('hauteur bâton', 'hauteur pyramide')}.`,
            statement: `<p>Selon la légende, Thalès a mesuré la hauteur de la pyramide de Khéops en plantant un bâton vertical de <strong>2 m</strong> qui faisait une ombre de <strong>2,5 m</strong>. Au même instant, l'ombre totale depuis le centre de la pyramide mesurait <strong>182,5 m</strong>.</p>
              <p>Quelle hauteur <strong>H</strong> Thalès a-t-il trouvée pour la pyramide ?</p>`,
            steps: thalesSteps({
              tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
              usedEqHtml: `${frac('2,5', '182,5')} = ${frac('2', 'H')}`,
              calcExprHtml: frac('182,5 × 2', '2,5'), resVal: '146', unit: 'm', targetName: 'H',
              conclusion: `Thalès a trouvé une hauteur de <strong>146 m</strong> pour la pyramide de Khéops.`
            })
          },
          {
            num: 21, title: 'Hauteur d’un panier de basket (Visée)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Théorème de Thalès', 'Problème concret'],
            hint: `Calcule d'abord la distance totale au sol AB = 2 + 4 = <strong>6 m</strong>.`,
            statement: `<p>Pour estimer la hauteur d'un mât [BC], on place un piquet vertical [MN] de <strong>1,2 m</strong> à <strong>2 m</strong> d'un point d'observation A au sol, et à <strong>4 m</strong> devant le mât (donc MB = 4 m). Les points A, N et C sont alignés.</p>
              <p>Calcule la hauteur <strong>BC</strong> du mât.</p>`,
            steps: [
              { title: 'Préparation — Distance totale AB', calc: calcLine('AB', '2 + 4', '6 m'), response: `La distance AB mesure <strong>6 m</strong>.` },
              ...thalesSteps({
                tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                usedEqHtml: `${frac('2', '6')} = ${frac('1,2', 'BC')}`,
                calcExprHtml: frac('6 × 1,2', '2'), resVal: '3,6', unit: 'm', targetName: 'BC',
                conclusion: `Le mât mesure <strong>3,6 m</strong> de haut.`
              })
            ]
          },
          {
            num: 22, title: 'Largeur d’une rivière sans se mouiller', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Théorème de Thalès', 'Soustraction finale'],
            hint: `Calcule d'abord la grande distance AB avec Thalès, puis enlève AM pour trouver la largeur MB de la rivière !`,
            statement: `<p>Pour mesurer la largeur <strong>MB</strong> d'une rivière, des géomètres réalisent une configuration de Thalès avec (MN) // (BC). Ils mesurent sur la berge <strong>AM = 12 m</strong>, <strong>MN = 9 m</strong> et <strong>BC = 24 m</strong>.</p>
              <ol>
                <li>Calcule la longueur totale <strong>AB</strong>.</li>
                <li>Déduis-en la largeur <strong>MB</strong> de la rivière.</li>
              </ol>`,
            steps: [
              ...thalesSteps({
                tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                usedEqHtml: `${frac('12', 'AB')} = ${frac('9', '24')}`,
                calcExprHtml: frac('12 × 24', '9'), resVal: '32', unit: 'm', targetName: 'AB'
              }),
              { title: 'Question 2 — Largeur de la rivière', calc: calcLine('MB', 'AB − AM = 32 − 12', '20 m'), response: `La rivière mesure <strong>20 m</strong> de large.` }
            ]
          },
          {
            num: 23, title: 'Éclairage de voiture (Feux de croisement — Brevet)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Problème de Brevet', 'Théorème de Thalès'],
            hint: `Le mur vertical et le phare vertical sont parallèles ! Attention aux unités : convertis tout en <strong>mètres</strong> (75 cm = 0,75 m ; 60 cm = 0,60 m).`,
            statement: `<p>Un phare de voiture [BC] est situé à <strong>75 cm</strong> (0,75 m) du sol. On place un mur [MN] à <strong>6 m</strong> devant la voiture (MB = 6 m). Le faisceau lumineux touche le mur à <strong>60 cm</strong> (0,60 m) du sol (MN = 0,60 m) et atteint le sol en A.</p>
              <p>On note <em>d</em> = AM la distance entre le mur et le point d'impact A au sol. Sachant que la portée totale AB doit être comprise entre 30 m et 45 m, vérifie si <strong>AB = 30 m</strong> donne bien MN = 0,60 m.</p>`,
            steps: [
              { title: 'Étape 1 — Calcul de AM si AB = 30 m', calc: calcLine('AM', 'AB − MB = 30 − 6', '24 m'), response: `Si la portée vaut 30 m, alors AM = <strong>24 m</strong>.` },
              ...thalesSteps({
                tri: 'ABC', r1Num: 'AM', r1Den: 'AB', r2Num: 'AN', r2Den: 'AC', r3Num: 'MN', r3Den: 'BC',
                usedEqHtml: `${frac('24', '30')} = ${frac('MN', '0,75')}`,
                calcExprHtml: frac('24 × 0,75', '30'), resVal: '0,6', unit: 'm', targetName: 'MN',
                conclusion: `On retrouve exactement <strong>0,60 m (60 cm)</strong> : les phares sont bien réglés sur une portée de <strong>30 m</strong> !`
              })
            ]
          },
          {
            num: 24, title: 'Tâche complexe : Pythagore + Thalès (Brevet)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Théorème de Pythagore puis Thalès'],
            hint: `1) Utilise <strong>Pythagore</strong> dans le triangle ABC rectangle en B pour trouver AC.<br>2) Utilise ensuite <strong>Thalès</strong> pour trouver AN et MN !`,
            statement: `<p>Dans le triangle ABC <strong>rectangle en B</strong>, on donne <strong>AB = 8 cm</strong> et <strong>BC = 6 cm</strong>. On place le point M sur [AB] tel que <strong>AM = 4 cm</strong>, et N sur [AC] tel que <strong>(MN) // (BC)</strong>.</p>
              <ol>
                <li>Calcule la longueur <strong>AC</strong> à l'aide du théorème de Pythagore.</li>
                <li>Calcule les longueurs <strong>AN</strong> et <strong>MN</strong> à l'aide du théorème de Thalès.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Calcul de AC (Pythagore)',
                calc: `<div class="pyth-redac"><div class="pyth-eq">AC² = AB² + BC² = 8² + 6² = 64 + 36 = 100</div><div class="pyth-eq">AC = 10 cm</div></div>`,
                response: `L'hypoténuse AC mesure <strong>10 cm</strong>.`
              },
              {
                title: 'Question 2 — Calcul de AN et MN (Thalès)',
                calc: `${calcLine('AN', `${frac('4', '8')} = ${frac('AN', '10')} ⇒ ${frac('4 × 10', '8')}`, '5 cm')}<div style="margin-top:6px;">${calcLine('MN', `${frac('4', '8')} = ${frac('MN', '6')} ⇒ ${frac('4 × 6', '8')}`, '3 cm')}</div>`,
                response: `D'après le théorème de Thalès, <strong>AN = 5 cm</strong> et <strong>MN = 3 cm</strong>.`
              }
            ]
          }
        ]
      }
    ]
  });
})();
