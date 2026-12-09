/* ==========================================================================
 * CHAPITRE 17 : DROITE DES MILIEUX & CERCLE CIRCONSCRIT (4e — BO 2026)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, sqrt, calcLine, fmtFr, randInt, pick } = window.MathTools;

  // SVG Triangle ABC avec droite des milieux (IJ) et codages de milieux
  function svgMidlineTri({
    lblA = 'A', lblB = 'B', lblC = 'C', lblI = 'I', lblJ = 'J',
    sideBC = '', sideIJ = '', showTicksI = true, showTicksJ = true,
    showPar = false, caption = ''
  }) {
    // A=(115, 22), B=(34, 132), C=(206, 132) -> I=(74.5, 77), J=(160.5, 77)
    const ticksI = showTicksI ? `
      <line x1="90" y1="47" x2="100" y2="53" stroke="#15803d" stroke-width="2"/>
      <line x1="50" y1="102" x2="60" y2="108" stroke="#15803d" stroke-width="2"/>` : '';
    const ticksJ = showTicksJ ? `
      <line x1="133" y1="53" x2="143" y2="47" stroke="#4338ca" stroke-width="2"/>
      <line x1="136" y1="57" x2="146" y2="51" stroke="#4338ca" stroke-width="2"/>
      <line x1="179" y1="108" x2="189" y2="102" stroke="#4338ca" stroke-width="2"/>
      <line x1="182" y1="112" x2="192" y2="106" stroke="#4338ca" stroke-width="2"/>` : '';
    const parMarks = showPar ? `
      <text x="118" y="73" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">//</text>
      <text x="118" y="128" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">//</text>` : '';

    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 158" width="234" height="154" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Triangle et droite des milieux'}">
          <polygon points="115,22 34,132 206,132" fill="#eef2ff" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <line x1="74.5" y1="77" x2="160.5" y2="77" stroke="#dc2626" stroke-width="2.3"/>
          <circle cx="74.5" cy="77" r="3.4" fill="#dc2626"/>
          <circle cx="160.5" cy="77" r="3.4" fill="#dc2626"/>
          ${ticksI}
          ${ticksJ}
          ${parMarks}
          <text x="115" y="14" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblA}</text>
          <text x="23" y="140" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblB}</text>
          <text x="217" y="140" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblC}</text>
          <text x="62" y="78" text-anchor="end" font-size="12.5" font-weight="800" fill="#dc2626">${lblI}</text>
          <text x="172" y="78" text-anchor="start" font-size="12.5" font-weight="800" fill="#dc2626">${lblJ}</text>
          ${sideIJ ? `<text x="118" y="69" text-anchor="middle" font-size="11.5" font-weight="800" fill="#dc2626">${sideIJ}</text>` : ''}
          ${sideBC ? `<text x="120" y="149" text-anchor="middle" font-size="11.5" font-weight="800" fill="#15803d">${sideBC}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG Cercle circonscrit / Demi-cercle de diamètre [AB] avec triangle rectangle ABC
  function svgSemiCircleTri({
    lblA = 'A', lblB = 'B', lblC = 'C', lblO = 'O',
    dLbl = '', rLbl = '', showRightAngle = false, showMedian = false, caption = ''
  }) {
    // Centre O=(118, 92), rayon R=66 -> A=(52, 92), B=(184, 92), C=(96, 30) (approx sur cercle: dx=-22, dy=-62.2 -> r=66)
    const cx = 118, cy = 92, r = 66;
    const ax = cx - r, ay = cy, bx = cx + r, by = cy;
    const px = 86, py = 34; // (-32)^2 + (-58)^2 = 1024 + 3364 = 4388 ≈ 66.2²
    const medSvg = showMedian ? `
      <line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#15803d" stroke-width="2" stroke-dasharray="4,3"/>
      <line x1="82" y1="87" x2="82" y2="97" stroke="#15803d" stroke-width="2"/>
      <line x1="151" y1="87" x2="151" y2="97" stroke="#15803d" stroke-width="2"/>
      <line x1="97" y1="66" x2="107" y2="60" stroke="#15803d" stroke-width="2"/>` : '';
    const raSvg = showRightAngle ? `
      <path d="M 79,46 L 91,53 L 98,41" fill="none" stroke="#dc2626" stroke-width="2"/>` : '';

    return `
      <div class="svg-box">
        <svg viewBox="0 0 236 168" width="228" height="162" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Cercle circonscrit au triangle rectangle'}">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4,3"/>
          <path d="M ${ax},${ay} A ${r},${r} 0 0,1 ${bx},${by}" fill="rgba(79,70,229,0.06)" stroke="#4f46e5" stroke-width="2"/>
          <polygon points="${ax},${ay} ${bx},${by} ${px},${py}" fill="rgba(79,70,229,0.12)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          ${medSvg}
          ${raSvg}
          <circle cx="${cx}" cy="${cy}" r="3.4" fill="#dc2626"/>
          <text x="${ax - 10}" y="${ay + 4}" text-anchor="end" font-size="13" font-weight="800" fill="#0f172a">${lblA}</text>
          <text x="${bx + 10}" y="${by + 4}" text-anchor="start" font-size="13" font-weight="800" fill="#0f172a">${lblB}</text>
          <text x="${px - 4}" y="${py - 8}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblC}</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="12" font-weight="800" fill="#dc2626">${lblO}</text>
          ${dLbl ? `<text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#4338ca">${dLbl}</text>` : ''}
          ${rLbl ? `<text x="114" y="61" text-anchor="start" font-size="11.5" font-weight="800" fill="#15803d">${rLbl}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG Exemple officiel du BO 2026 : A, B, C alignés et BA = BC = BD -> ADC rectangle en D
  function svgBoMedianRight() {
    // A=(28, 120), B=(118, 120), C=(208, 120), D=(86, 36) -> dist(B,D) ≈ 90 = AB = BC
    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 144" width="236" height="142" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Triangle ADC avec BA = BC = BD">
          <polygon points="28,120 208,120 86,36" fill="#eef2ff" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <line x1="118" y1="120" x2="86" y2="36" stroke="#dc2626" stroke-width="2"/>
          <!-- Codages doubles sur BA, BC, BD -->
          <line x1="70" y1="115" x2="70" y2="125" stroke="#dc2626" stroke-width="2"/>
          <line x1="75" y1="115" x2="75" y2="125" stroke="#dc2626" stroke-width="2"/>
          <line x1="160" y1="115" x2="160" y2="125" stroke="#dc2626" stroke-width="2"/>
          <line x1="165" y1="115" x2="165" y2="125" stroke="#dc2626" stroke-width="2"/>
          <line x1="97" y1="80" x2="107" y2="75" stroke="#dc2626" stroke-width="2"/>
          <line x1="99" y1="85" x2="109" y2="80" stroke="#dc2626" stroke-width="2"/>
          <circle cx="118" cy="120" r="3" fill="#dc2626"/>
          <text x="20" y="132" font-size="12.5" font-weight="800" fill="#0f172a">A</text>
          <text x="118" y="136" text-anchor="middle" font-size="12.5" font-weight="800" fill="#dc2626">B</text>
          <text x="213" y="132" font-size="12.5" font-weight="800" fill="#0f172a">C</text>
          <text x="84" y="26" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">D</text>
        </svg>
        <div class="svg-caption">A, B, C alignés et BA = BC = BD</div>
      </div>`;
  }

  window.registerChapter({
    id: 'milieux-cercle-circonscrit',
    tag: 'Chapitre 17',
    title: 'Milieux & Cercle circonscrit',
    fullTitle: 'Chapitre 17 : Droite des milieux & Cercle circonscrit',
    description: '3 feuilles • 18 exercices avec schémas SVG (BO 2026) : Droite des milieux, Trapèze IJCB, Cercle circonscrit & Pythagore, Centre à l’équerre & Points cocycliques.',
    pronoteChapter: 'Espace et géométrie — Droite des milieux et cercle circonscrit au triangle rectangle',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = [];
      if (notionsArr.some(n => n.toLowerCase().includes('milieu') || n.toLowerCase().includes('varignon'))) {
        lines.push("• Droite des milieux (3 théorèmes) : dans un triangle, la droite passant par les milieux de 2 côtés est parallèle au 3e côté, et le segment mesure la moitié du 3e côté. Réciproquement, une parallèle passant par le milieu d'un côté coupe le 3e côté en son milieu.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('cercle') || n.toLowerCase().includes('médiane') || n.toLowerCase().includes('rectangle'))) {
        lines.push("• Cercle circonscrit au triangle rectangle : le centre du cercle circonscrit est le milieu de l'hypoténuse, et la médiane issue de l'angle droit mesure la moitié de l'hypoténuse.");
        lines.push("• Réciproque (demi-cercle) : si un triangle est inscrit dans un cercle ayant pour diamètre l'un de ses côtés, alors ce triangle est rectangle.");
      }
      return lines.length ? lines.join('\n') : "• Mobilisation des propriétés de la droite des milieux et du cercle circonscrit au triangle rectangle.";
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>📐 1. Droite des milieux — Parallélisme &amp; Longueur</h3>
          <p style="margin:0;">Dans un triangle ABC, si <strong>I</strong> est le milieu de [AB] et <strong>J</strong> le milieu de [AC], alors :</p>
          <div class="method-formula" style="font-size:0.94rem;">(IJ) // (BC) &nbsp;&nbsp;et&nbsp;&nbsp; IJ = ${frac('BC', '2')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si BC = 10 cm, alors (IJ) // (BC) et IJ = ${frac('10', '2')} = <strong>5 cm</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🎯 2. Troisième théorème (Montrer un milieu)</h3>
          <p style="margin:0;">Dans un triangle ABC, si une droite passe par le <strong>milieu I de [AB]</strong> et est <strong>parallèle à (BC)</strong>, alors :</p>
          <div class="method-formula" style="font-size:0.9rem;">elle coupe le 3<sup>e</sup> côté [AC] en son milieu J !</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si AC = 8 cm et que la parallèle à (BC) passant par le milieu I coupe [AC] en J, alors J est le milieu de [AC] et <strong>AJ = 4 cm</strong>.</div>
        </div>

        <div class="method-card">
          <h3>⭕ 3. Cercle circonscrit d’un triangle rectangle</h3>
          <p style="margin:0;">Si un triangle ABC est <strong>rectangle en C</strong>, alors :</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>le centre <strong>O</strong> du cercle circonscrit est le <strong>milieu de l'hypoténuse [AB]</strong> ;</li>
            <li>le rayon vaut <strong>OA = OB = OC = ${frac('AB', '2')}</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Si ABC est rectangle en C avec AB = 12 cm, la médiane issue de C vaut OC = ${frac('12', '2')} = <strong>6 cm</strong>.</div>
        </div>

        <div class="method-card">
          <h3>✅ 4. Démontrer qu’un triangle est rectangle</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Demi-cercle :</strong> si C est sur le cercle de diamètre [AB], alors ABC est <strong>rectangle en C</strong>.</li>
            <li><strong>Médiane :</strong> si O milieu de [AB] et <strong>OC = OA = OB</strong>, alors ABC est <strong>rectangle en C</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Un cercle de diamètre [AB] = 10 cm et un point M sur ce cercle ⇒ <strong>AMB est rectangle en M</strong> (permet de tracer un rectangle sans équerre !).</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashMidLen() {
        const bc = pick([6, 8, 10, 12, 14, 15, 18, 22]);
        return {
          category: 'Droite des milieux',
          question: `Dans un triangle ABC, I est le milieu de [AB] et J est le milieu de [AC].<br>Si <strong>BC = ${bc} cm</strong>, combien mesure <strong>IJ</strong> ?`,
          answer: `${fmtFr(bc / 2)} cm`,
          detail: `IJ = ${frac('BC', '2')} = ${frac(String(bc), '2')} = ${fmtFr(bc / 2)} cm`
        };
      },
      function flashMidDouble() {
        const ij = pick([2.5, 3, 3.5, 4, 4.5, 5.5, 6, 7]);
        return {
          category: 'Droite des milieux (inverse)',
          question: `Dans un triangle ABC, I est le milieu de [AB] et J est le milieu de [AC].<br>Si <strong>IJ = ${fmtFr(ij)} cm</strong>, combien mesure <strong>BC</strong> ?`,
          answer: `${fmtFr(ij * 2)} cm`,
          detail: `BC = 2 × IJ = 2 × ${fmtFr(ij)} = ${fmtFr(ij * 2)} cm`
        };
      },
      function flashCircRadius() {
        const hyp = pick([6, 8, 10, 12, 13, 15, 16]);
        return {
          category: 'Cercle circonscrit',
          question: `Un triangle ABC est rectangle en A et son hypoténuse mesure <strong>BC = ${hyp} cm</strong>.<br>Quel est le <strong>rayon</strong> de son cercle circonscrit ?`,
          answer: `${fmtFr(hyp / 2)} cm`,
          detail: `Le diamètre est l'hypoténuse BC, donc R = ${frac(String(hyp), '2')} = ${fmtFr(hyp / 2)} cm.`
        };
      },
      function flashSemiCircle() {
        return {
          category: 'Inscription dans un demi-cercle',
          question: `Un point M appartient au cercle de diamètre <strong>[EF]</strong> (M ≠ E et M ≠ F).<br>Quelle est la nature du triangle <strong>EMF</strong> ?`,
          answer: `Rectangle en M`,
          detail: `Un triangle inscrit dans un demi-cercle de diamètre [EF] est rectangle au sommet M.`
        };
      }
      ,
      function flashMidPerim() {
        const p = pick([18, 22, 24, 28, 30, 36]);
        return {
          category: 'Triangle des milieux',
          question: `Le triangle ABC a un périmètre de <strong>${p} cm</strong>. I, J et K sont les milieux des 3 côtés.<br>Quel est le périmètre du triangle <strong>IJK</strong> ?`,
          answer: `${p / 2} cm`,
          detail: `Chaque côté de IJK mesure la moitié du côté opposé de ABC : P(IJK) = ${p} ÷ 2 = ${p / 2} cm.`
        };
      },
      function flashMedianeHyp() {
        const hyp = pick([8, 10, 12, 14, 16, 18]);
        return {
          category: 'Médiane & Angle droit',
          question: `ABC est rectangle en C avec <strong>AB = ${hyp} cm</strong>. O est le milieu de l'hypoténuse [AB].<br>Combien mesure la médiane <strong>OC</strong> ?`,
          answer: `${hyp / 2} cm`,
          detail: `O est le centre du cercle circonscrit : OC = OA = OB = ${frac(String(hyp), '2')} = ${hyp / 2} cm.`
        };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : LES 3 THÉORÈMES DE LA DROITE DES MILIEUX
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Les 3 théorèmes de la droite des milieux',
        exercises: [
          {
            num: 1, title: 'Théorème 1 : Prouver que deux droites sont parallèles', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Droite des milieux (Théorème 1)', 'Parallélisme'],
            hint: `Cite les <strong>deux milieux</strong> dans le triangle ABC, puis applique le théorème de la droite des milieux !`,
            statement: `<p>Sur la figure ci-dessous, on a tracé un triangle ABC ainsi que les points I et J codés :</p>
              <div class="svg-row">${svgMidlineTri({ caption: 'Triangle ABC avec I et J' })}</div>
              <ol>
                <li>Que représentent les points I et J d'après les codages ?</li>
                <li>Démontre que les droites <strong>(IJ)</strong> et <strong>(BC)</strong> sont parallèles.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Lecture des codages', response: `D'après les codages, <strong>I est le milieu de [AB]</strong> et <strong>J est le milieu de [AC]</strong>.` },
              { title: 'Question 2 — Rédaction de la preuve', response: `Dans le triangle ABC, la droite (IJ) passe par les milieux de deux côtés ([AB] et [AC]).<br>Or, la droite qui passe par les milieux de deux côtés d'un triangle est <strong>parallèle au troisième côté</strong>.<br>Donc <strong>(IJ) // (BC)</strong>.` }
            ]
          },
          {
            num: 2, title: 'Théorème 2 : Calculer une longueur (Moitié ou Double)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Droite des milieux (Théorème 2)', 'Calcul de longueur'],
            hint: `Le segment reliant les milieux mesure exactement la <strong>moitié</strong> du troisième côté : <strong>IJ = BC ÷ 2</strong> (et donc BC = 2 × IJ).`,
            statement: `<p>Dans le triangle ABC ci-dessous, I est le milieu de [AB] et J est le milieu de [AC] :</p>
              <div class="svg-row">${svgMidlineTri({ sideBC: 'BC = 11 cm', sideIJ: 'IJ = ?', caption: 'Calculer la longueur IJ' })}</div>
              <ol>
                <li>Si <strong>BC = 11 cm</strong>, calcule <strong>IJ</strong>.</li>
                <li>Dans un autre triangle DEF (M milieu de [DE], N milieu de [DF]), si <strong>MN = 4,7 cm</strong>, calcule <strong>EF</strong>.</li>
              </ol>`,
            items: [
              { badge: '1. IJ', html: calcLine('IJ', frac('BC', '2') + ' = ' + frac('11', '2'), '5,5 cm') },
              { badge: '2. EF', html: calcLine('EF', '2 × MN = 2 × 4,7', '9,4 cm') }
            ],
            generate() {
              const bc = pick([7, 9, 11, 13, 15, 16, 18]);
              const mn = pick([2.8, 3.4, 4.2, 4.7, 5.5, 6.3]);
              return {
                statement: `<p>Dans le triangle ABC ci-dessous, I est le milieu de [AB] et J est le milieu de [AC] :</p>
                  <div class="svg-row">${svgMidlineTri({ sideBC: `BC = ${bc} cm`, sideIJ: 'IJ = ?', caption: 'Calculer la longueur IJ' })}</div>
                  <ol>
                    <li>Si <strong>BC = ${bc} cm</strong>, calcule <strong>IJ</strong>.</li>
                    <li>Dans un autre triangle DEF (M milieu de [DE], N milieu de [DF]), si <strong>MN = ${fmtFr(mn)} cm</strong>, calcule <strong>EF</strong>.</li>
                  </ol>`,
                items: [
                  { badge: '1. IJ', html: calcLine('IJ', frac(String(bc), '2'), `${fmtFr(bc / 2)} cm`) },
                  { badge: '2. EF', html: calcLine('EF', `2 × ${fmtFr(mn)}`, `${fmtFr(mn * 2)} cm`) }
                ]
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Conditions oubliées)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Hypothèses des théorèmes des milieux'],
            hint: `Pour conclure que (IJ) // (BC), il faut que I ET J soient <strong>tous les deux</strong> des milieux !`,
            statement: `<p>Dans un triangle ABC, on sait uniquement que <strong>I est le milieu de [AB]</strong> et que <strong>J est un point du segment [AC]</strong>. Enzo affirme : « Donc (IJ) est parallèle à (BC) et IJ = BC ÷ 2 ! »</p>
              <ol>
                <li>Explique pourquoi Enzo n'a pas le droit d'appliquer le théorème.</li>
                <li>Quelle information manque-t-il pour pouvoir conclure ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur d’Enzo', response: `On ne sait pas si <strong>J est le milieu de [AC]</strong> (ni si (IJ) est parallèle à (BC)). Le point J peut être placé n'importe où sur [AC] !` },
              { title: 'Question 2 — Condition manquante', response: `Il faut savoir soit que <strong>J est le milieu de [AC]</strong>, soit que <strong>(IJ) // (BC)</strong>.` }
            ]
          },
          {
            num: 4, title: 'Théorème 3 : Démontrer qu’un point est un milieu', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Droite des milieux (Théorème 3)', 'Démonstration'],
            hint: `Tu as deux informations : <strong>I milieu de [AB]</strong> ET <strong>(IJ) // (BC)</strong>. Que peut-on en déduire pour le point J ?`,
            statement: `<p>Dans le triangle ABC ci-dessous, <strong>I est le milieu de [AB]</strong> et la droite passant par I <strong>parallèle à (BC)</strong> coupe le côté [AC] en J. On donne <strong>AC = 9,6 cm</strong>.</p>
              <div class="svg-row">${svgMidlineTri({ showTicksI: true, showTicksJ: false, showPar: true, caption: 'I milieu de [AB] et (IJ) // (BC)' })}</div>
              <ol>
                <li>Démontre que <strong>J est le milieu du segment [AC]</strong>.</li>
                <li>Déduis-en la longueur <strong>AJ</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Preuve que J est le milieu de [AC]', response: `Dans le triangle ABC, la droite (IJ) passe par le milieu I du côté [AB] et est <strong>parallèle au côté (BC)</strong>.<br>Or, la droite qui passe par le milieu d'un côté d'un triangle parallèlement à un deuxième côté <strong>coupe le troisième côté en son milieu</strong>.<br>Donc <strong>J est le milieu de [AC]</strong>.` },
              { title: 'Question 2 — Longueur AJ', calc: calcLine('AJ', frac('9,6', '2'), '4,8 cm'), response: `Comme J est le milieu de [AC], <strong>AJ = 4,8 cm</strong>.` }
            ],
            generate() {
              const ac = pick([7.4, 8.6, 9.6, 10.8, 11.4, 12.6]);
              const aj = Math.round((ac / 2) * 10) / 10;
              return {
                statement: `<p>Dans le triangle ABC ci-dessous, <strong>I est le milieu de [AB]</strong> et la droite passant par I <strong>parallèle à (BC)</strong> coupe le côté [AC] en J. On donne <strong>AC = ${fmtFr(ac)} cm</strong>.</p>
                  <div class="svg-row">${svgMidlineTri({ showTicksI: true, showTicksJ: false, showPar: true, caption: 'I milieu de [AB] et (IJ) // (BC)' })}</div>
                  <ol>
                    <li>Démontre que <strong>J est le milieu du segment [AC]</strong>.</li>
                    <li>Déduis-en la longueur <strong>AJ</strong>.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Preuve que J est le milieu de [AC]', response: `Dans le triangle ABC, la droite (IJ) passe par le milieu I du côté [AB] et est <strong>parallèle au côté (BC)</strong>.<br>Or, la droite qui passe par le milieu d'un côté parallèlement à un deuxième côté <strong>coupe le troisième côté en son milieu</strong>.<br>Donc <strong>J est le milieu de [AC]</strong>.` },
                  { title: 'Question 2 — Longueur AJ', calc: calcLine('AJ', frac(fmtFr(ac), '2'), `${fmtFr(aj)} cm`), response: `Comme J est le milieu de [AC], <strong>AJ = ${fmtFr(aj)} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 5, title: 'Périmètre du triangle des milieux', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Droite des milieux (Théorème 2)', 'Périmètre'],
            hint: `Chaque côté du petit triangle IJK vaut la <strong>moitié</strong> du côté opposé dans ABC !`,
            statement: `<p>Un triangle ABC a pour dimensions <strong>AB = 8 cm</strong>, <strong>BC = 10 cm</strong> et <strong>AC = 12 cm</strong>. On place les milieux respectifs <strong>I</strong> de [AB], <strong>J</strong> de [AC] et <strong>K</strong> de [BC].</p>
              <ol>
                <li>Calcule les longueurs des trois côtés du triangle <strong>IJK</strong>.</li>
                <li>Compare le périmètre de IJK avec le périmètre de ABC.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Les 3 côtés de IJK', calc: `${calcLine('IJ', frac('10', '2'), '5 cm')} ${calcLine('IK', frac('12', '2'), '6 cm')} ${calcLine('JK', frac('8', '2'), '4 cm')}`, response: `IJ = <strong>5 cm</strong>, IK = <strong>6 cm</strong> et JK = <strong>4 cm</strong>.` },
              { title: 'Question 2 — Comparaison des périmètres', calc: `${calcLine('P(ABC)', '8 + 10 + 12', '30 cm')}<div style="margin-top:6px;">${calcLine('P(IJK)', '5 + 6 + 4', '15 cm')}</div>`, response: `Le périmètre du triangle des milieux IJK est exactement la <strong>moitié</strong> de celui de ABC.` }
            ],
            generate() {
              const a = pick([6, 8, 10]), b = pick([8, 10, 12]), c = pick([10, 12, 14]);
              if (a + b <= c) return this.generate();
              const p1 = a + b + c;
              return {
                statement: `<p>Un triangle ABC a pour dimensions <strong>AB = ${a} cm</strong>, <strong>BC = ${b} cm</strong> et <strong>AC = ${c} cm</strong>. On place les milieux respectifs <strong>I</strong> de [AB], <strong>J</strong> de [AC] et <strong>K</strong> de [BC].</p>
                  <ol>
                    <li>Calcule les longueurs des trois côtés du triangle <strong>IJK</strong>.</li>
                    <li>Compare le périmètre de IJK avec le périmètre de ABC.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Les 3 côtés de IJK', response: `IJ = <strong>${fmtFr(b / 2)} cm</strong>, IK = <strong>${fmtFr(c / 2)} cm</strong> et JK = <strong>${fmtFr(a / 2)} cm</strong>.` },
                  { title: 'Question 2 — Périmètres', calc: calcLine('P(IJK)', `${frac(String(p1), '2')}`, `${fmtFr(p1 / 2)} cm`), response: `P(ABC) = ${p1} cm et P(IJK) = <strong>${fmtFr(p1 / 2)} cm</strong> (la moitié).` }
                ]
              };
            }
          },
          {
            num: 6, title: 'Défi (Prolongement BO 2026) : Le théorème de Varignon', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Théorème de Varignon', 'Droite des milieux & Parallélogramme'],
            hint: `Trace la diagonale <strong>[AC]</strong> du quadrilatère ABCD : elle partage ABCD en deux triangles <strong>ABC</strong> et <strong>ADC</strong> !`,
            statement: `<p>ABCD est un quadrilatère quelconque. On place les milieux <strong>I</strong> de [AB], <strong>J</strong> de [BC], <strong>K</strong> de [CD] et <strong>L</strong> de [DA].</p>
              <ol>
                <li>En travaillant dans le triangle <strong>ABC</strong>, que peux-tu dire de la droite (IJ) par rapport à la diagonale (AC) ?</li>
                <li>De même dans le triangle <strong>ADC</strong>, que peux-tu dire de (LK) par rapport à (AC) ?</li>
                <li>Quelle est donc la nature exacte du quadrilatère <strong>IJKL</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Dans le triangle ABC', response: `I milieu de [AB] et J milieu de [BC] ⇒ <strong>(IJ) // (AC)</strong> et <strong>IJ = AC ÷ 2</strong>.` },
              { title: 'Question 2 — Dans le triangle ADC', response: `L milieu de [AD] et K milieu de [DC] ⇒ <strong>(LK) // (AC)</strong> et <strong>LK = AC ÷ 2</strong>.` },
              { title: 'Question 3 — Nature de IJKL', response: `Les côtés opposés [IJ] et [LK] sont <strong>parallèles et de même longueur</strong> : <strong>IJKL est toujours un parallélogramme</strong> (c'est le théorème de Varignon) !` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : CERCLE CIRCONSCRIT AU TRIANGLE RECTANGLE & DEMI-CERCLE
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Cercle circonscrit au triangle rectangle',
        exercises: [
          {
            num: 7, title: 'Centre et rayon du cercle circonscrit à un triangle rectangle', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Cercle circonscrit au triangle rectangle', 'Hypoténuse'],
            hint: `Pour un triangle rectangle, le centre du cercle circonscrit est toujours le <strong>milieu de l'hypoténuse</strong> !`,
            statement: `<p>Le triangle ABC est rectangle en C avec <strong>AC = 6 cm</strong>, <strong>BC = 8 cm</strong> et <strong>AB = 10 cm</strong>.</p>
              <div class="svg-row">${svgSemiCircleTri({ dLbl: 'AB = 10 cm', showRightAngle: true, caption: 'ABC rectangle en C' })}</div>
              <ol>
                <li>Où se situe exactement le centre <strong>O</strong> du cercle circonscrit au triangle ABC ?</li>
                <li>Quel est le <strong>rayon</strong> de ce cercle ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Position du centre O', response: `ABC est rectangle en C : son hypoténuse est [AB], donc le centre O du cercle circonscrit est le <strong>milieu de [AB]</strong>.` },
              { title: 'Question 2 — Rayon du cercle', calc: calcLine('R', frac('AB', '2') + ' = ' + frac('10', '2'), '5 cm'), response: `Le rayon du cercle circonscrit mesure <strong>5 cm</strong>.` }
            ],
            generate() {
              const triples = [[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
              const [a, b, c] = pick(triples);
              return {
                statement: `<p>Le triangle ABC est rectangle en C avec <strong>AC = ${a} cm</strong>, <strong>BC = ${b} cm</strong> et <strong>AB = ${c} cm</strong>.</p>
                  <div class="svg-row">${svgSemiCircleTri({ dLbl: `AB = ${c} cm`, showRightAngle: true, caption: 'ABC rectangle en C' })}</div>
                  <ol>
                    <li>Où se situe exactement le centre <strong>O</strong> du cercle circonscrit au triangle ABC ?</li>
                    <li>Quel est le <strong>rayon</strong> de ce cercle ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Position du centre O', response: `Le centre O du cercle circonscrit est le <strong>milieu de l'hypoténuse [AB]</strong>.` },
                  { title: 'Question 2 — Rayon du cercle', calc: calcLine('R', frac(String(c), '2'), `${fmtFr(c / 2)} cm`), response: `Le rayon mesure <strong>${fmtFr(c / 2)} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 8, title: 'Triangle inscrit dans un demi-cercle : démontrer un angle droit', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Inscription dans un demi-cercle', 'Démonstration triangle rectangle'],
            hint: `Repère que le côté <strong>[AB] est un diamètre</strong> du cercle et que le 3<sup>e</sup> sommet C appartient au cercle !`,
            statement: `<p>On trace un cercle de centre O et de <strong>diamètre [AB]</strong>. On place un point <strong>C</strong> sur ce cercle (distinct de A et de B).</p>
              <div class="svg-row">${svgSemiCircleTri({ showRightAngle: false, caption: 'C appartient au cercle de diamètre [AB]' })}</div>
              <p>Démontre que le triangle <strong>ABC</strong> est rectangle en C.</p>`,
            steps: [
              { title: 'Rédaction de la démonstration', response: `Le triangle ABC est <strong>inscrit dans le cercle de diamètre [AB]</strong> (l'un de ses côtés est un diamètre du cercle).<br>Or, si un triangle est inscrit dans un cercle ayant pour diamètre l'un de ses côtés, alors ce triangle est rectangle.<br>Donc le triangle <strong>ABC est rectangle en C</strong>.` }
            ]
          },
          {
            num: 9, title: "Cherche l'erreur ! (Diamètre ou simple corde ?)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Condition du diamètre'],
            hint: `Pour être sûr qu'un triangle inscrit dans un cercle est rectangle, le côté doit absolument passer par le <strong>centre O</strong> (être un diamètre) !`,
            statement: `<p>Maël place trois points E, F et G au hasard sur un cercle de centre O et affirme : « Comme E, F et G sont sur le même cercle, le triangle EFG est forcément rectangle ! »</p>
              <p>Maël a-t-il raison ? Explique quelle condition indispensable manque.</p>`,
            steps: [
              { title: 'Analyse & Correction', response: `<strong>Maël a tort !</strong> Tout triangle possède un cercle circonscrit (même un triangle équilatéral !). Pour que EFG soit rectangle, il faut que l'un de ses côtés soit un <strong>diamètre du cercle</strong> (passe par le centre O).` }
            ]
          },
          {
            num: 10, title: 'Longueur de la médiane issue de l’angle droit', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Médiane issue de l’angle droit', 'Cercle circonscrit'],
            hint: `O est le centre du cercle circonscrit : [OA], [OB] et <strong>[OC]</strong> sont trois <strong>rayons</strong> du même cercle !`,
            statement: `<p>ABC est un triangle rectangle en C tel que <strong>AB = 13 cm</strong>. On note <strong>O</strong> le milieu de l'hypoténuse [AB].</p>
              <div class="svg-row">${svgSemiCircleTri({ dLbl: 'AB = 13 cm', rLbl: 'OC = ?', showRightAngle: true, showMedian: true, caption: 'Médiane [OC] issue de l’angle droit' })}</div>
              <p>Calcule en justifiant la longueur de la médiane <strong>OC</strong>.</p>`,
            steps: [
              { title: 'Justification & Calcul', calc: calcLine('OC', frac('AB', '2') + ' = ' + frac('13', '2'), '6,5 cm'), response: `ABC est rectangle en C, donc le milieu O de l'hypoténuse [AB] est le centre de son cercle circonscrit. Les segments [OA], [OB] et [OC] sont des rayons, donc <strong>OC = 6,5 cm</strong>.` }
            ],
            generate() {
              const ab = pick([7, 9, 11, 13, 15, 17, 19]);
              return {
                statement: `<p>ABC est un triangle rectangle en C tel que <strong>AB = ${ab} cm</strong>. On note <strong>O</strong> le milieu de l'hypoténuse [AB].</p>
                  <div class="svg-row">${svgSemiCircleTri({ dLbl: `AB = ${ab} cm`, rLbl: 'OC = ?', showRightAngle: true, showMedian: true, caption: 'Médiane [OC] issue de l’angle droit' })}</div>
                  <p>Calcule en justifiant la longueur de la médiane <strong>OC</strong>.</p>`,
                steps: [
                  { title: 'Justification & Calcul', calc: calcLine('OC', frac(String(ab), '2'), `${fmtFr(ab / 2)} cm`), response: `O est le centre du cercle circonscrit à ABC, donc <strong>OC = ${fmtFr(ab / 2)} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 11, title: 'Exemple officiel BO 2026 : Justifier qu’un triangle est rectangle', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Caractérisation du triangle rectangle', 'Cercle de diamètre [AC]'],
            hint: `Puisque <strong>BA = BC = BD</strong>, les trois points A, C et D sont à la même distance du point B : ils appartiennent tous au <strong>cercle de centre B et de diamètre [AC]</strong> !`,
            statement: `<p>Sur la figure ci-dessous, les points <strong>A, B et C sont alignés</strong> et les codages indiquent que <strong>BA = BC = BD</strong>.</p>
              <div class="svg-row">${svgBoMedianRight()}</div>
              <p>Justifie que le triangle <strong>ADC</strong> est un triangle rectangle (précise en quel sommet).</p>`,
            steps: [
              { title: 'Étape 1 — Cercle de centre B', response: `Comme <strong>BA = BC = BD</strong>, les points A, C et D appartiennent tous au <strong>cercle de centre B et de rayon BA</strong>.` },
              { title: 'Étape 2 — Conclusion', response: `De plus, A, B et C sont alignés avec BA = BC, donc <strong>[AC] est un diamètre</strong> de ce cercle.<br>Le triangle ADC est inscrit dans le cercle de diamètre [AC] : il est donc <strong>rectangle en D</strong>.` }
            ]
          },
          {
            num: 12, title: 'Défi (Attendu BO 2026) : Construire un rectangle sans équerre', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Construire un rectangle sans équerre', 'Cercle circonscrit & Diagonales'],
            hint: `Trace un cercle de centre O, puis trace <strong>deux diamètres différents [AC] et [BD]</strong> ! Que vaut chacun des 4 angles du quadrilatère ABCD ?`,
            statement: `<p>Tu ne disposes que d'un <strong>compas</strong> et d'une <strong>règle non graduée</strong> (pas d'équerre !). Explique comment construire un <strong>rectangle ABCD</strong> en utilisant la propriété du demi-cercle, puis justifie que ta construction donne bien un rectangle.</p>`,
            steps: [
              { title: 'Étape 1 — Programme de construction', response: `1) Tracer un cercle de centre O.<br>2) Tracer <strong>deux diamètres</strong> quelconques [AC] et [BD] de ce cercle.<br>3) Relier les quatre extrémités A, B, C et D dans l'ordre.` },
              { title: 'Étape 2 — Justification', response: `Les triangles ABC et ADC sont inscrits dans le cercle de diamètre [AC] → angles droits en <strong>B</strong> et en <strong>D</strong>.<br>Les triangles BAD et BCD sont inscrits dans le cercle de diamètre [BD] → angles droits en <strong>A</strong> et en <strong>C</strong>.<br>ABCD a 4 angles droits : c'est donc un <strong>rectangle</strong> !` }
            ]
          }
        ]
      },
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Approfondissements, Pythagore & Problèmes de synthèse (Brevet)',
        exercises: [
          {
            num: 13, title: 'Double application : milieux successifs dans un triangle', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Droite des milieux (Théorème 2)', 'Enchaînement de propriétés'],
            hint: `Applique d'abord le théorème des milieux dans le grand triangle <strong>ABC</strong> pour trouver IJ, puis une seconde fois dans le petit triangle <strong>AIJ</strong> !`,
            statement: `<p>Dans le triangle ABC ci-dessous, on donne <strong>BC = 16 cm</strong>. I est le milieu de [AB] et J est le milieu de [AC]. On place ensuite M milieu de [AI] et N milieu de [AJ].</p>
              <div class="svg-row">${svgMidlineTri({ sideBC: 'BC = 16 cm', sideIJ: 'IJ = ?', caption: 'I milieu de [AB], J milieu de [AC]' })}</div>
              <ol>
                <li>Calcule la longueur <strong>IJ</strong>.</li>
                <li>Calcule la longueur <strong>MN</strong>. Quelle fraction de BC représente MN ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Longueur IJ', calc: calcLine('IJ', frac('BC', '2') + ' = ' + frac('16', '2'), '8 cm'), response: `D'après le théorème des milieux dans ABC, <strong>IJ = 8 cm</strong>.` },
              { title: 'Question 2 — Longueur MN', calc: calcLine('MN', frac('IJ', '2') + ' = ' + frac('8', '2'), '4 cm'), response: `Dans le triangle AIJ, M et N sont les milieux de [AI] et [AJ], donc <strong>MN = 4 cm</strong> (soit ${frac('1', '4')} de BC !).` }
            ],
            generate() {
              const bc = pick([12, 16, 20, 24, 28]);
              return {
                statement: `<p>Dans le triangle ABC ci-dessous, on donne <strong>BC = ${bc} cm</strong>. I est le milieu de [AB] et J est le milieu de [AC]. On place ensuite M milieu de [AI] et N milieu de [AJ].</p>
                  <div class="svg-row">${svgMidlineTri({ sideBC: `BC = ${bc} cm`, sideIJ: 'IJ = ?', caption: 'I milieu de [AB], J milieu de [AC]' })}</div>
                  <ol>
                    <li>Calcule la longueur <strong>IJ</strong>.</li>
                    <li>Calcule la longueur <strong>MN</strong>. Quelle fraction de BC représente MN ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Longueur IJ', calc: calcLine('IJ', frac(String(bc), '2'), `${bc / 2} cm`), response: `<strong>IJ = ${bc / 2} cm</strong>.` },
                  { title: 'Question 2 — Longueur MN', calc: calcLine('MN', frac(String(bc / 2), '2'), `${bc / 4} cm`), response: `<strong>MN = ${bc / 4} cm</strong> (soit ${frac('1', '4')} de BC).` }
                ]
              };
            }
          },
          {
            num: 14, title: 'Périmètre du trapèze IJCB (Droite des milieux)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Droite des milieux', 'Périmètre d’un quadrilatère'],
            hint: `Les 4 côtés du trapèze IJCB sont <strong>[IJ]</strong> (moitié de BC), <strong>[JC]</strong> (moitié de AC), <strong>[CB]</strong> et <strong>[BI]</strong> (moitié de AB) !`,
            statement: `<p>Dans un triangle ABC, on donne <strong>AB = 10 cm</strong>, <strong>AC = 8 cm</strong> et <strong>BC = 12 cm</strong>. Les points I et J sont les milieux respectifs de [AB] et [AC].</p>
              <div class="svg-row">${svgMidlineTri({ sideBC: '12 cm', sideIJ: 'IJ', caption: 'Trapèze IJCB (car (IJ) // (BC))' })}</div>
              <ol>
                <li>Calcule les longueurs <strong>IB</strong>, <strong>JC</strong> et <strong>IJ</strong>.</li>
                <li>Calcule le <strong>périmètre du quadrilatère IJCB</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Longueurs IB, JC et IJ', calc: `IB = ${frac('10', '2')} = <strong>5 cm</strong> • JC = ${frac('8', '2')} = <strong>4 cm</strong> • IJ = ${frac('12', '2')} = <strong>6 cm</strong>.`, response: `IB = 5 cm, JC = 4 cm et IJ = 6 cm (théorème des milieux).` },
              { title: 'Question 2 — Périmètre de IJCB', calc: calcLine('P(IJCB)', 'IJ + JC + CB + BI = 6 + 4 + 12 + 5', '27 cm'), response: `Le périmètre du trapèze IJCB vaut <strong>27 cm</strong>.` }
            ],
            generate() {
              const ab = pick([8, 10, 12, 14]), ac = pick([6, 8, 10, 12]), bc = pick([10, 12, 14, 16]);
              const ib = ab / 2, jc = ac / 2, ij = bc / 2, perim = ib + jc + ij + bc;
              return {
                statement: `<p>Dans un triangle ABC, on donne <strong>AB = ${ab} cm</strong>, <strong>AC = ${ac} cm</strong> et <strong>BC = ${bc} cm</strong>. Les points I et J sont les milieux respectifs de [AB] et [AC].</p>
                  <div class="svg-row">${svgMidlineTri({ sideBC: `${bc} cm`, sideIJ: 'IJ', caption: 'Trapèze IJCB' })}</div>
                  <ol>
                    <li>Calcule les longueurs <strong>IB</strong>, <strong>JC</strong> et <strong>IJ</strong>.</li>
                    <li>Calcule le <strong>périmètre du quadrilatère IJCB</strong>.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Longueurs IB, JC et IJ', calc: `IB = <strong>${ib} cm</strong> • JC = <strong>${jc} cm</strong> • IJ = <strong>${ij} cm</strong>.`, response: `IB = ${ib} cm, JC = ${jc} cm et IJ = ${ij} cm.` },
                  { title: 'Question 2 — Périmètre de IJCB', calc: calcLine('P(IJCB)', `${ij} + ${jc} + ${bc} + ${ib}`, `${perim} cm`), response: `Le périmètre de IJCB vaut <strong>${perim} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 15, title: 'Cercle circonscrit & Théorème de Pythagore', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Cercle circonscrit', 'Théorème de Pythagore'],
            hint: `1) Calcule d'abord l'hypoténuse [AB] avec Pythagore.<br>2) Le rayon du cercle circonscrit vaut exactement la <strong>moitié de l'hypoténuse</strong> !`,
            statement: `<p>Le triangle <strong>ABC</strong> est rectangle en <strong>C</strong> avec <strong>AC = 6 cm</strong> et <strong>BC = 8 cm</strong>.</p>
              <div class="svg-row">${svgSemiCircleTri({ showRightAngle: true, showMedian: true, dLbl: 'AB = ?', rLbl: 'R = ?', caption: 'ABC rectangle en C' })}</div>
              <ol>
                <li>Calcule la longueur de l'hypoténuse <strong>AB</strong>.</li>
                <li>Déduis-en la position du centre O et le <strong>rayon R</strong> du cercle circonscrit au triangle ABC.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Hypoténuse AB (Pythagore)', calc: `<div class="pyth-redac"><div class="pyth-eq">AB² = AC² + BC² = 6² + 8² = 36 + 64 = 100</div><div class="pyth-eq">AB = ${sqrt('100')} = <span class="ans-value">10 cm</span></div></div>`, response: `L'hypoténuse AB mesure <strong>10 cm</strong>.` },
              { title: 'Question 2 — Centre O et Rayon R', calc: calcLine('Rayon R', frac('AB', '2') + ' = ' + frac('10', '2'), '5 cm'), response: `Le centre O est le <strong>milieu de [AB]</strong> et le rayon du cercle circonscrit vaut <strong>5 cm</strong>.` }
            ],
            generate() {
              const [a, b, c] = pick([[6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
              const r = c / 2;
              return {
                statement: `<p>Le triangle <strong>ABC</strong> est rectangle en <strong>C</strong> avec <strong>AC = ${a} cm</strong> et <strong>BC = ${b} cm</strong>.</p>
                  <div class="svg-row">${svgSemiCircleTri({ showRightAngle: true, showMedian: true, dLbl: 'AB = ?', rLbl: 'R = ?', caption: 'ABC rectangle en C' })}</div>
                  <ol>
                    <li>Calcule la longueur de l'hypoténuse <strong>AB</strong>.</li>
                    <li>Déduis-en la position du centre O et le <strong>rayon R</strong> du cercle circonscrit à ABC.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Hypoténuse AB', calc: `<div class="pyth-redac"><div class="pyth-eq">AB² = ${a}² + ${b}² = ${c * c}</div><div class="pyth-eq">AB = ${sqrt(String(c * c))} = <span class="ans-value">${c} cm</span></div></div>`, response: `AB = <strong>${c} cm</strong>.` },
                  { title: 'Question 2 — Centre O et Rayon R', calc: calcLine('Rayon R', frac(String(c), '2'), `${fmtFr(r)} cm`), response: `Le centre O est le milieu de [AB] et le rayon vaut <strong>${fmtFr(r)} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 16, title: 'Retrouver le centre d’une assiette ronde avec une équerre (BO 2026)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Problème pratique (BO 2026)', 'Angle droit inscrit dans un cercle'],
            hint: `Si tu places le sommet de l'angle droit de ton équerre sur le bord du cercle, les deux bords de l'équerre coupent le cercle aux deux extrémités d'un <strong>diamètre</strong> !`,
            statement: `<p>Un potier a tracé un grand cercle au compas mais a effacé le point marquant son <strong>centre</strong>. Il ne dispose plus que d'une <strong>équerre</strong> et d'un crayon.</p>
              <ol>
                <li>Il place le sommet de l'angle droit de son équerre sur un point C du cercle : les deux côtés de l'équerre coupent le cercle en A et B. Que représente le segment <strong>[AB]</strong> pour le cercle ? Justifie.</li>
                <li>Comment le potier peut-il retrouver exactement le <strong>centre O</strong> du cercle en recommençant une deuxième fois ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Nature du segment [AB]', response: `Le triangle ABC est <strong>rectangle en C</strong> et ses 3 sommets appartiennent au cercle : c'est donc le cercle circonscrit à ABC, dont le diamètre est l'hypoténuse <strong>[AB]</strong> !` },
              { title: 'Question 2 — Retrouver le centre O', response: `En déplaçant l'équerre en un autre point D du cercle, il trace un <strong>second diamètre [EF]</strong>. Deux diamètres d'un cercle se coupent toujours en son <strong>centre O</strong> !` }
            ]
          },
          {
            num: 17, title: 'Quatre points sur un même cercle (Même hypoténuse)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Points cocycliques', 'Cercle circonscrit commun'],
            hint: `Les deux triangles rectangles <strong>ABC</strong> et <strong>ABD</strong> ont exactement la <strong>même hypoténuse [AB]</strong> : quel est le cercle circonscrit de chacun ?`,
            statement: `<p>On considère un segment <strong>[AB]</strong> de longueur <strong>10 cm</strong> et son milieu <strong>O</strong>. On construit deux points C et D (de part et d'autre de (AB)) tels que le triangle <strong>ABC soit rectangle en C</strong> et le triangle <strong>ABD soit rectangle en D</strong>.</p>
              <ol>
                <li>Calcule les longueurs <strong>OA</strong>, <strong>OB</strong>, <strong>OC</strong> et <strong>OD</strong>.</li>
                <li>Justifie que les quatre points <strong>A, B, C et D appartiennent tous à un même cercle</strong> (précise son centre et son rayon).</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Calcul des 4 longueurs', calc: calcLine('OA = OB = OC = OD', frac('10', '2'), '5 cm'), response: `O est le milieu de l'hypoténuse [AB] dans les deux triangles rectangles ABC et ABD, donc <strong>OA = OB = OC = OD = 5 cm</strong>.` },
              { title: 'Question 2 — Même cercle', response: `Les 4 points A, B, C et D sont tous situés à la même distance (5 cm) du point O : ils appartiennent donc tous au <strong>cercle de centre O et de rayon 5 cm</strong> (de diamètre [AB]).` }
            ],
            generate() {
              const ab = pick([8, 10, 12, 14, 16]);
              const r = ab / 2;
              return {
                statement: `<p>On considère un segment <strong>[AB]</strong> de longueur <strong>${ab} cm</strong> et son milieu <strong>O</strong>. On construit deux points C et D tels que <strong>ABC soit rectangle en C</strong> et <strong>ABD soit rectangle en D</strong>.</p>
                  <ol>
                    <li>Calcule les longueurs <strong>OA</strong>, <strong>OB</strong>, <strong>OC</strong> et <strong>OD</strong>.</li>
                    <li>Justifie que les quatre points <strong>A, B, C et D appartiennent à un même cercle</strong> (centre et rayon).</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Les 4 longueurs', calc: calcLine('OA = OB = OC = OD', frac(String(ab), '2'), `${r} cm`), response: `<strong>OA = OB = OC = OD = ${r} cm</strong>.` },
                  { title: 'Question 2 — Cercle commun', response: `Les 4 points sont tous à ${r} cm de O : ils appartiennent au <strong>cercle de centre O et de rayon ${r} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 18, title: 'Défi (Brevet) : Demi-cercle, Pythagore & Aire du triangle', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe (Brevet)', 'Demi-cercle, Pythagore & Aire'],
            hint: `1) Prouve d'abord que ABC est rectangle en C.<br>2) Utilise Pythagore pour calculer BC (l'hypoténuse AB vaut 2 × rayon).<br>3) Aire = (AC × BC) ÷ 2 !`,
            statement: `<p>On trace un cercle de centre <strong>O</strong> et de rayon <strong>6,5 cm</strong>, ainsi qu'un diamètre <strong>[AB]</strong>. On place un point <strong>C</strong> sur ce cercle tel que <strong>AC = 5 cm</strong>.</p>
              <div class="svg-row">${svgSemiCircleTri({ showRightAngle: false, showMedian: false, dLbl: 'Diamètre AB = 13 cm', caption: 'C appartient au cercle de rayon 6,5 cm' })}</div>
              <ol>
                <li>Quelle est la longueur du diamètre <strong>AB</strong> ? Démontre que le triangle <strong>ABC</strong> est rectangle en C.</li>
                <li>Calcule la longueur <strong>BC</strong>.</li>
                <li>Calcule l'<strong>aire</strong> du triangle ABC.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Diamètre AB & Nature de ABC', calc: calcLine('AB', '2 × 6,5', '13 cm'), response: `ABC est inscrit dans le cercle de diamètre [AB] : donc <strong>ABC est rectangle en C</strong>.` },
              { title: 'Question 2 — Longueur BC (Pythagore)', calc: `<div class="pyth-redac"><div class="pyth-eq">BC² = AB² − AC² = 13² − 5² = 169 − 25 = 144</div><div class="pyth-eq">BC = ${sqrt('144')} = <span class="ans-value">12 cm</span></div></div>`, response: `Le côté BC mesure <strong>12 cm</strong>.` },
              { title: 'Question 3 — Aire du triangle ABC', calc: calcLine('Aire', frac('AC × BC', '2') + ' = ' + frac('5 × 12', '2'), '30 cm²'), response: `L'aire du triangle ABC vaut <strong>30 cm²</strong>.` }
            ],
            generate() {
              const [ac, bc, ab] = pick([[5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]]);
              const r = ab / 2, aire = (ac * bc) / 2;
              return {
                statement: `<p>On trace un cercle de centre <strong>O</strong> et de rayon <strong>${fmtFr(r)} cm</strong>, ainsi qu'un diamètre <strong>[AB]</strong>. On place un point <strong>C</strong> sur ce cercle tel que <strong>AC = ${ac} cm</strong>.</p>
                  <div class="svg-row">${svgSemiCircleTri({ showRightAngle: false, showMedian: false, dLbl: `Diamètre AB = ${ab} cm`, caption: `C sur le cercle de rayon ${fmtFr(r)} cm` })}</div>
                  <ol>
                    <li>Quelle est la longueur du diamètre <strong>AB</strong> ? Démontre que <strong>ABC</strong> est rectangle en C.</li>
                    <li>Calcule la longueur <strong>BC</strong>.</li>
                    <li>Calcule l'<strong>aire</strong> du triangle ABC.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Diamètre & Angle droit', calc: calcLine('AB', `2 × ${fmtFr(r)}`, `${ab} cm`), response: `ABC est inscrit dans le cercle de diamètre [AB] ⇒ <strong>rectangle en C</strong>.` },
                  { title: 'Question 2 — Longueur BC', calc: `<div class="pyth-redac"><div class="pyth-eq">BC² = ${ab}² − ${ac}² = ${bc * bc}</div><div class="pyth-eq">BC = ${sqrt(String(bc * bc))} = <span class="ans-value">${bc} cm</span></div></div>`, response: `<strong>BC = ${bc} cm</strong>.` },
                  { title: 'Question 3 — Aire de ABC', calc: calcLine('Aire', frac(`${ac} × ${bc}`, '2'), `${aire} cm²`), response: `L'aire vaut <strong>${aire} cm²</strong>.` }
                ]
              };
            }
          }
        ]
      }
    ]
  });
})();
