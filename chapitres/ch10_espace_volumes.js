/* ==========================================================================
 * CHAPITRE 10 : GÉOMÉTRIE DANS L'ESPACE & VOLUMES (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, sqrt, calcLine, fmtFr, fmtSp, randInt, pick, shuffle } = window.MathTools;

  // SVG Patron d'une pyramide régulière à base carrée
  function svgPyramidNet({ baseLbl = '4 cm', triHLbl = '5 cm', caption = 'Patron d’une pyramide à base carrée' }) {
    // Carré central: x=85..135, y=60..110 (côté 50)
    // 4 triangles isocèles vers haut (110,12), bas (110,158), gauche (37,85), droite (183,85)
    return `
      <div class="svg-box">
        <svg viewBox="0 0 220 170" width="212" height="164" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}">
          <rect x="85" y="60" width="50" height="50" fill="#dbeafe" stroke="#1e293b" stroke-width="2"/>
          <polygon points="85,60 135,60 110,14" fill="#eef2ff" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/>
          <polygon points="85,110 135,110 110,156" fill="#eef2ff" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/>
          <polygon points="85,60 85,110 39,85" fill="#eef2ff" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/>
          <polygon points="135,60 135,110 181,85" fill="#eef2ff" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/>
          <!-- Hauteur d'une face latérale -->
          <line x1="110" y1="14" x2="110" y2="60" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="3,3"/>
          <text x="115" y="42" font-size="10.5" font-weight="800" fill="#dc2626">${triHLbl}</text>
          <text x="110" y="89" text-anchor="middle" font-size="11" font-weight="800" fill="#1d4ed8">${baseLbl}</text>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG Patron d'un cône de révolution (secteur circulaire + disque de base)
  function svgConeNet({ gLbl = 'g = 6 cm', rLbl = 'r = 2 cm', angLbl = 'α = ?', caption = 'Patron d’un cône de révolution' }) {
    // Secteur de centre S=(96, 86), rayon R=66, angle 120° (-60° à +60°)
    const cx = 96, cy = 86, R = 66;
    const x1 = cx + R * Math.cos(-Math.PI / 3), y1 = cy + R * Math.sin(-Math.PI / 3);
    const x2 = cx + R * Math.cos(Math.PI / 3),  y2 = cy + R * Math.sin(Math.PI / 3);
    // Disque de base tangent à droite du secteur : centre (186, 86), rayon 24
    return `
      <div class="svg-box">
        <svg viewBox="0 0 232 162" width="224" height="156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}">
          <path d="M ${cx},${cy} L ${x1.toFixed(1)},${y1.toFixed(1)} A ${R},${R} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="#eef2ff" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
          <path d="M ${cx + 16},${cy - 27.7} A 32,32 0 0,1 ${cx + 16},${cy + 27.7}" fill="none" stroke="#dc2626" stroke-width="2"/>
          <circle cx="186" cy="${cy}" r="24" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
          <line x1="186" y1="${cy}" x2="210" y2="${cy}" stroke="#15803d" stroke-width="1.8"/>
          <circle cx="${cx}" cy="${cy}" r="3" fill="#0f172a"/>
          <text x="${cx - 10}" y="${cy + 4}" text-anchor="end" font-size="12" font-weight="800" fill="#0f172a">S</text>
          <text x="${cx + 36}" y="${cy + 4}" text-anchor="start" font-size="11.5" font-weight="800" fill="#dc2626">${angLbl}</text>
          <text x="104" y="42" text-anchor="end" font-size="11" font-weight="800" fill="#4338ca">${gLbl}</text>
          <text x="186" y="125" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">${rLbl}</text>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }


  // SVG Pyramide à base rectangulaire / carrée en perspective cavalière
  function svgPyramid({ lblS = 'S', lblH = 'H', baseL = '', baseW = '', hLbl = '', caption = '' }) {
    // Base ABCD: A=(46,124), B=(156,124), C=(194,92), D=(84,92), Center H=(120,108), Apex S=(120,22)
    return `
      <div class="svg-box">
        <svg viewBox="0 0 240 156" width="230" height="150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Pyramide'}">
          <!-- Face arrière cachée -->
          <line x1="120" y1="22" x2="84" y2="92" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4,4"/>
          <line x1="46" y1="124" x2="84" y2="92" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4,4"/>
          <line x1="84" y1="92" x2="194" y2="92" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4,4"/>
          <!-- Hauteur SH -->
          <line x1="120" y1="22" x2="120" y2="108" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
          <polyline points="120,100 128,100 128,108" fill="none" stroke="#dc2626" stroke-width="1.6"/>
          <!-- Arêtes visibles -->
          <polygon points="120,22 46,124 156,124" fill="rgba(79,70,229,0.08)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <polygon points="120,22 156,124 194,92" fill="rgba(79,70,229,0.16)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <!-- Sommets -->
          <text x="120" y="15" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${lblS}</text>
          <text x="111" y="116" text-anchor="end" font-size="11.5" font-weight="800" fill="#dc2626">${lblH}</text>
          <circle cx="120" cy="108" r="2.5" fill="#dc2626"/>
          <!-- Étiquettes -->
          ${hLbl ? `<text x="126" y="68" text-anchor="start" font-size="11.5" font-weight="800" fill="#dc2626">${hLbl}</text>` : ''}
          ${baseL ? `<text x="101" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">${baseL}</text>` : ''}
          ${baseW ? `<text x="184" y="116" text-anchor="start" font-size="11.5" font-weight="700" fill="#4338ca">${baseW}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG Cône de révolution en perspective cavalière
  function svgCone({ rLbl = '', hLbl = '', gLbl = '', caption = '' }) {
    // Apex S=(115,20), Center O=(115,116), rx=64, ry=20
    return `
      <div class="svg-box">
        <svg viewBox="0 0 230 154" width="222" height="148" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Cône de révolution'}">
          <!-- Demi-ellipse arrière (pointillés) -->
          <path d="M51,116 A64,20 0 0,1 179,116" fill="none" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4,4"/>
          <!-- Surface conique -->
          <path d="M115,20 L51,116 A64,20 0 0,0 179,116 Z" fill="rgba(79,70,229,0.10)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>
          <!-- Hauteur SO et rayon OA -->
          <line x1="115" y1="20" x2="115" y2="116" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
          <line x1="115" y1="116" x2="179" y2="116" stroke="#15803d" stroke-width="2"/>
          <polyline points="115,108 123,108 123,116" fill="none" stroke="#dc2626" stroke-width="1.6"/>
          <circle cx="115" cy="116" r="2.5" fill="#dc2626"/>
          <!-- Sommets -->
          <text x="115" y="13" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">S</text>
          <text x="106" y="122" text-anchor="end" font-size="11.5" font-weight="800" fill="#dc2626">O</text>
          <!-- Étiquettes -->
          ${hLbl ? `<text x="108" y="72" text-anchor="end" font-size="11.5" font-weight="800" fill="#dc2626">${hLbl}</text>` : ''}
          ${rLbl ? `<text x="147" y="111" text-anchor="middle" font-size="11.5" font-weight="800" fill="#15803d">${rLbl}</text>` : ''}
          ${gLbl ? `<text x="158" y="64" text-anchor="start" font-size="11.5" font-weight="700" fill="#4338ca">${gLbl}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'espace-volumes',
    tag: 'Chapitre 10',
    title: 'Espace & Volumes',
    fullTitle: 'Chapitre 10 : Géométrie dans l’espace & Volumes',
    description: '5 feuilles • 30 exercices avec schémas 3D & patrons SVG : Pyramides, Cônes, Conversions, Agrandissement (k³) & Patrons (BO 2026).',
    pronoteChapter: 'Espace et géométrie — Pyramides, cônes de révolution et volumes',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Volume d'une pyramide ou d'un cône : V = (Aire de la base × hauteur) ÷ 3."];
      if (notionsArr.some(n => n.toLowerCase().includes('cône'))) {
        lines.push("• Cône de révolution : Aire de la base = π × r², donc V = (π × r² × h) ÷ 3.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('conversion') || n.toLowerCase().includes('litre'))) {
        lines.push("• Conversions clés : 1 dm³ = 1 L ; 1 m³ = 1 000 L ; 1 cm³ = 1 mL.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('agrandissement') || n.toLowerCase().includes('réduction'))) {
        lines.push("• Agrandissement / Réduction de rapport k : longueurs × k, aires × k², volumes × k³.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>🔺 1. La pyramide</h3>
          <p style="margin:0;">Base polygonale + faces latérales triangulaires qui se rejoignent au <strong>sommet S</strong>. La <strong>hauteur h</strong> est perpendiculaire à la base.</p>
          <div class="method-formula">V<sub>pyramide</sub> = ${frac('Aire de la base × h', '3')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Base carrée de côté 6 cm (Aire = 36 cm²) et hauteur h = 5 cm :<br>V = ${frac('36 × 5', '3')} = <strong>60 cm³</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🍦 2. Le cône de révolution</h3>
          <p style="margin:0;">Sa base est un <strong>disque</strong> de rayon <em>r</em> (Aire = π × r²).</p>
          <div class="method-formula">V<sub>cône</sub> = ${frac('π × r² × h', '3')}</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Rayon r = 3 cm, hauteur h = 10 cm :<br>V = ${frac('π × 3² × 10', '3')} = <strong>30π cm³ ≈ 94,2 cm³</strong>.</div>
          <div class="method-warn">⚠️ Si on donne le <strong>diamètre</strong>, divise par 2 pour trouver <em>r</em> !</div>
        </div>

        <div class="method-card">
          <h3>💧 3. Conversions de volumes &amp; Capacités</h3>
          <div class="method-formula" style="font-size:0.92rem;">
            <div><strong>1 dm³ = 1 L</strong> &nbsp;•&nbsp; <strong>1 m³ = 1 000 L</strong> &nbsp;•&nbsp; <strong>1 cm³ = 1 mL</strong></div>
          </div>
          <p style="margin:0; font-size:0.86rem; color:var(--text-secondary);">D'une unité de volume à la suivante (m³ → dm³ → cm³), on multiplie ou divise par <strong>1 000</strong>.</p>
          <div class="method-example"><strong>💡 Exemples :</strong> 2,5 L = <strong>2,5 dm³ = 2 500 cm³</strong> &nbsp;•&nbsp; 450 cm³ = <strong>0,45 L</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🔍 4. Effet d'un agrandissement / réduction (k)</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Longueurs :</strong> × <strong>k</strong> &nbsp;•&nbsp; <strong>Aires :</strong> × <strong>k²</strong> &nbsp;•&nbsp; <strong>Volumes :</strong> × <strong>k³</strong></li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Un cube de volume 10 cm³ dont on double les arêtes (k = 2) a un nouveau volume de 10 × 2³ = 10 × 8 = <strong>80 cm³</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashPyrVol() {
        const c = pick([3, 4, 5, 6]);
        const h = pick([3, 6, 9, 12]);
        const vol = (c * c * h) / 3;
        return {
          category: 'Volume d’une pyramide',
          question: `Pyramide à base <strong>carrée de côté ${c} cm</strong> et de hauteur <strong>${h} cm</strong>.<br>Quel est son volume ?`,
          answer: `${vol} cm³`,
          detail: `${frac(`${c}² × ${h}`, '3')} = ${frac(`${c * c} × ${h}`, '3')} = ${vol} cm³`
        };
      },
      function flashConePi() {
        const r = pick([2, 3, 4, 5]);
        const h = pick([3, 6, 9]);
        const coef = (r * r * h) / 3;
        return {
          category: 'Volume d’un cône (valeur exacte)',
          question: `Cône de rayon <strong>${r} cm</strong> et de hauteur <strong>${h} cm</strong>.<br>Quel est son volume exact (en fonction de π) ?`,
          answer: `${coef}π cm³`,
          detail: `${frac(`π × ${r}² × ${h}`, '3')} = ${coef}π cm³`
        };
      },
      function flashConvL() {
        const modes = [
          () => { const v = pick([2, 3.5, 4, 7.5, 12]); return { q: `Convertis <strong>${fmtFr(v)} dm³</strong> en litres (L).`, a: `${fmtFr(v)} L`, d: `1 dm³ = 1 L` }; },
          () => { const v = pick([2, 3, 5, 1.5, 0.8]); return { q: `Convertis <strong>${fmtFr(v)} m³</strong> en litres (L).`, a: `${fmtSp(v * 1000)} L`, d: `1 m³ = 1 000 L` }; },
          () => { const v = pick([250, 500, 750, 1500, 2000]); return { q: `Convertis <strong>${fmtSp(v)} cm³</strong> en litres (L).`, a: `${fmtFr(v / 1000)} L`, d: `1 000 cm³ = 1 dm³ = 1 L` }; }
        ];
        const m = pick(modes)();
        return { category: 'Conversions volumes / L', question: m.q, answer: m.a, detail: m.d };
      },
      function flashFacesPyr() {
        const bases = [
          { name: 'triangulaire', n: 3 },
          { name: 'carrée', n: 4 },
          { name: 'pentagonale (5 côtés)', n: 5 },
          { name: 'hexagonale (6 côtés)', n: 6 }
        ];
        const b = pick(bases);
        return {
          category: 'Vocabulaire des pyramides',
          question: `Combien de <strong>faces</strong> possède au total une pyramide à base <strong>${b.name}</strong> ?`,
          answer: `${b.n + 1} faces`,
          detail: `1 base + ${b.n} faces latérales triangulaires = ${b.n + 1} faces.`
        };
      },
      function flashScaleVol() {
        const k = pick([2, 3, 4]);
        const v1 = pick([5, 10, 20]);
        return {
          category: 'Agrandissement (k³)',
          question: `Un solide a un volume de <strong>${v1} cm³</strong>. On multiplie toutes ses longueurs par <strong>${k}</strong>.<br>Quel est son nouveau volume ?`,
          answer: `${fmtSp(v1 * k * k * k)} cm³`,
          detail: `Volume × ${k}³ = ${v1} × ${k * k * k} = ${fmtSp(v1 * k * k * k)} cm³`
        };
      },
      function flashConeAngle() {
        const cases = [
          { r: 2, g: 6, a: 120 },
          { r: 3, g: 6, a: 180 },
          { r: 2, g: 8, a: 90 },
          { r: 3, g: 9, a: 120 },
          { r: 4, g: 8, a: 180 },
          { r: 1, g: 6, a: 60 }
        ];
        const c = pick(cases);
        return {
          category: 'Patron d’un cône (BO 2026)',
          question: `Un cône de révolution a un rayon <strong>r = ${c.r} cm</strong> et une génératrice <strong>g = ${c.g} cm</strong>.<br>Quel est l'<strong>angle au sommet α</strong> du secteur de son patron ?`,
          answer: `${c.a}°`,
          detail: `α = ${frac(String(c.r), String(c.g))} × 360° = ${c.a}°`
        };
      },
      function flashPyrNet() {
        return {
          category: 'Patron d’une pyramide',
          question: `De quelles figures planes est composé le patron d'une <strong>pyramide régulière à base carrée</strong> ?`,
          answer: `1 carré et 4 triangles isocèles identiques`,
          detail: `1 base carrée + 4 faces latérales triangulaires isocèles.`
        };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : PYRAMIDES — VOCABULAIRE, PATRONS & VOLUME
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Pyramides — Vocabulaire & Volume',
        exercises: [
          {
            num: 1, title: 'Décrire une pyramide (Faces, Arêtes, Sommets)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Vocabulaire de la pyramide', 'Faces, arêtes, sommets'],
            hint: `Pour une pyramide dont la base a <em>n</em> côtés : <strong>n + 1 faces</strong>, <strong>n + 1 sommets</strong> et <strong>2 × n arêtes</strong>.`,
            statement: `<p>Complète les caractéristiques de ces 3 pyramides :</p>
              <ol>
                <li><strong>Pyramide à base triangulaire</strong> (tétraèdre) : nombre de faces, sommets, arêtes ?</li>
                <li><strong>Pyramide à base carrée</strong> : nombre de faces, sommets, arêtes ?</li>
                <li><strong>Pyramide à base hexagonale</strong> (6 côtés) : nombre de faces, sommets, arêtes ?</li>
              </ol>`,
            items: [
              { badge: 'Base triang.', html: `<span class="ans-value">4 faces • 4 sommets • 6 arêtes</span>` },
              { badge: 'Base carrée', html: `<span class="ans-value">5 faces • 5 sommets • 8 arêtes</span>` },
              { badge: 'Base hexag.', html: `<span class="ans-value">7 faces • 7 sommets • 12 arêtes</span>` }
            ]
          },
          {
            num: 2, title: 'Volume d’une pyramide à base carrée ou rectangulaire', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Volume d’une pyramide', 'Aire de la base'],
            hint: `Calcule d'abord l'<strong>aire de la base</strong> (L × l), puis applique <strong>V = (Aire × h) ÷ 3</strong>.`,
            statement: `<p>Calcule le volume de la pyramide ci-dessous dont la base est un rectangle de <strong>6 cm sur 4 cm</strong> et la hauteur mesure <strong>9 cm</strong>.</p>
              <div class="svg-row">${svgPyramid({ baseL: '6 cm', baseW: '4 cm', hLbl: 'h = 9 cm', caption: 'Pyramide à base rectangulaire' })}</div>`,
            steps: [
              { title: 'Étape 1 — Aire de la base rectangulaire', calc: calcLine('A base', '6 × 4', '24 cm²'), response: `L'aire de la base vaut <strong>24 cm²</strong>.` },
              { title: 'Étape 2 — Volume de la pyramide', calc: calcLine('V', frac('24 × 9', '3'), '72 cm³'), response: `Le volume de cette pyramide est de <strong>72 cm³</strong>.` }
            ],
            generate() {
              const L = randInt(4, 9), l = randInt(3, L), h = pick([3, 6, 9, 12, 15]);
              const area = L * l, vol = (area * h) / 3;
              return {
                statement: `<p>Calcule le volume de la pyramide ci-dessous dont la base est un rectangle de <strong>${L} cm sur ${l} cm</strong> et la hauteur mesure <strong>${h} cm</strong>.</p>
                  <div class="svg-row">${svgPyramid({ baseL: `${L} cm`, baseW: `${l} cm`, hLbl: `h = ${h} cm`, caption: 'Pyramide à base rectangulaire' })}</div>`,
                steps: [
                  { title: 'Étape 1 — Aire de la base', calc: calcLine('A base', `${L} × ${l}`, `${area} cm²`), response: `L'aire de la base vaut <strong>${area} cm²</strong>.` },
                  { title: 'Étape 2 — Volume de la pyramide', calc: calcLine('V', frac(`${area} × ${h}`, '3'), `${vol} cm³`), response: `Le volume de cette pyramide est de <strong>${vol} cm³</strong>.` }
                ]
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Volume & Transvasement d'une pyramide)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Formule du volume & Transvasement (BO 2026)'],
            hint: `Par <strong>transvasement</strong> d'eau ou de sable, il faut exactement <strong>3 pyramides</strong> pour remplir 1 pavé droit de même base et de même hauteur !`,
            statement: `<p>Pour calculer le volume d'une pyramide à base carrée de côté <strong>5 cm</strong> et de hauteur <strong>6 cm</strong>, Bastien écrit : V = 5 × 5 × 6 = <strong>150 cm³</strong>.</p>
              <ol>
                <li>Quelle erreur Bastien a-t-il commise ? Combien de pyramides identiques faudrait-il transvaser pour remplir le pavé droit de volume 150 cm³ ?</li>
                <li>Calcule le vrai volume de la pyramide.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Bastien & Transvasement', response: `Bastien a oublié de <strong>diviser par 3</strong> ! 150 cm³ est le volume du pavé droit de même base et même hauteur : par transvasement, il faut exactement <strong>3 pyramides</strong> pour le remplir.` },
              { title: 'Question 2 — Vrai volume', calc: calcLine('V', frac('5 × 5 × 6', '3'), '50 cm³'), response: `Le vrai volume de la pyramide est <strong>50 cm³</strong>.` }
            ],
            generate() {
              const c = pick([4, 5, 6, 7]);
              const h = pick([6, 9, 12]);
              const pave = c * c * h;
              const pyr = pave / 3;
              return {
                statement: `<p>Pour calculer le volume d'une pyramide à base carrée de côté <strong>${c} cm</strong> et de hauteur <strong>${h} cm</strong>, Bastien écrit : V = ${c} × ${c} × ${h} = <strong>${pave} cm³</strong>.</p>
                  <ol>
                    <li>Quelle erreur Bastien a-t-il commise ? Combien de pyramides faudrait-il transvaser pour remplir ce pavé droit ?</li>
                    <li>Calcule le vrai volume de la pyramide.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Erreur & Transvasement', response: `Bastien a oublié de <strong>diviser par 3</strong> : ${pave} cm³ est le volume du pavé droit, qui correspond à <strong>3 pyramides</strong> par transvasement.` },
                  { title: 'Question 2 — Vrai volume', calc: calcLine('V', frac(`${c} × ${c} × ${h}`, '3'), `${pyr} cm³`), response: `Le vrai volume de la pyramide est <strong>${pyr} cm³</strong>.` }
                ]
              };
            }
          },
          {
            num: 4, title: 'Volume d’une pyramide à base triangulaire', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Volume d’une pyramide', 'Aire d’un triangle rectangle'],
            hint: `Aire d'un triangle rectangle = <strong>(côté 1 × côté 2) ÷ 2</strong> !`,
            statement: `<p>Une pyramide a pour base un <strong>triangle rectangle</strong> dont les côtés de l'angle droit mesurent <strong>6 cm</strong> et <strong>8 cm</strong>. La hauteur de la pyramide est <strong>10 cm</strong>.</p>
              <ol>
                <li>Calcule l'aire du triangle de base.</li>
                <li>Calcule le volume de cette pyramide.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Aire de la base triangulaire', calc: calcLine('A base', frac('6 × 8', '2'), '24 cm²'), response: `L'aire de la base vaut <strong>24 cm²</strong>.` },
              { title: 'Question 2 — Volume de la pyramide', calc: calcLine('V', frac('24 × 10', '3'), '80 cm³'), response: `Le volume de cette pyramide est de <strong>80 cm³</strong>.` }
            ],
            generate() {
              const a = pick([4, 6, 8, 10]), b = pick([3, 6, 9]), h = pick([5, 7, 10, 12]);
              const area = (a * b) / 2, vol = (area * h) / 3;
              return {
                statement: `<p>Une pyramide a pour base un <strong>triangle rectangle</strong> dont les côtés de l'angle droit mesurent <strong>${a} cm</strong> et <strong>${b} cm</strong>. La hauteur de la pyramide est <strong>${h} cm</strong>.</p>
                  <ol>
                    <li>Calcule l'aire du triangle de base.</li>
                    <li>Calcule le volume de cette pyramide.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Aire de la base', calc: calcLine('A base', frac(`${a} × ${b}`, '2'), `${area} cm²`), response: `L'aire de la base vaut <strong>${area} cm²</strong>.` },
                  { title: 'Question 2 — Volume de la pyramide', calc: calcLine('V', frac(`${area} × ${h}`, '3'), `${vol} cm³`), response: `Le volume de cette pyramide est de <strong>${vol} cm³</strong>.` }
                ]
              };
            }
          },
          {
            num: 5, title: 'La Pyramide du Louvre (Architecture)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Volume d’une pyramide', 'Problème concret'],
            hint: `Base carrée : Aire = 35 × 35 m². Arrondis le volume final à l'unité.`,
            statement: `<p>La Pyramide du Louvre à Paris est une pyramide régulière à base carrée de côté <strong>35 m</strong> et de hauteur <strong>21,6 m</strong>.</p>
              <p>Calcule le volume d'air contenu sous la Pyramide du Louvre (en m³).</p>`,
            steps: [
              { title: 'Étape 1 — Aire de la base carrée', calc: calcLine('A base', '35 × 35', '1 225 m²'), response: `La base couvre <strong>1 225 m²</strong>.` },
              { title: 'Étape 2 — Volume de la pyramide', calc: calcLine('V', frac('1 225 × 21,6', '3'), '8 820 m³'), response: `La Pyramide du Louvre renferme <strong>8 820 m³</strong> d'air.` }
            ]
          },
          {
            num: 6, title: 'Retrouver la hauteur d’une pyramide', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Volume d’une pyramide', 'Problème inverse'],
            hint: `Puisque V = (Aire × h) ÷ 3, on a <strong>Aire × h = 3 × V</strong> !`,
            statement: `<p>Une pyramide à base carrée de côté <strong>6 cm</strong> a un volume de <strong>96 cm³</strong>.</p>
              <p>Quelle est la <strong>hauteur h</strong> de cette pyramide ?</p>`,
            steps: [
              { title: 'Étape 1 — Aire de la base', calc: calcLine('A base', '6 × 6', '36 cm²'), response: `L'aire de la base vaut <strong>36 cm²</strong>.` },
              { title: 'Étape 2 — Calcul de la hauteur h', calc: calcLine('h', `${frac('3 × 96', '36')} = ${frac('288', '36')}`, '8 cm'), response: `La hauteur de cette pyramide est de <strong>8 cm</strong>.` }
            ],
            generate() {
              const c = pick([4, 5, 6, 9]);
              const h = pick([6, 8, 9, 12]);
              const area = c * c;
              const vol = (area * h) / 3;
              if (!Number.isInteger(vol)) return this.generate();
              return {
                statement: `<p>Une pyramide à base carrée de côté <strong>${c} cm</strong> a un volume de <strong>${vol} cm³</strong>.</p>
                  <p>Quelle est la <strong>hauteur h</strong> de cette pyramide ?</p>`,
                steps: [
                  { title: 'Étape 1 — Aire de la base', calc: calcLine('A base', `${c} × ${c}`, `${area} cm²`), response: `L'aire de la base vaut <strong>${area} cm²</strong>.` },
                  { title: 'Étape 2 — Calcul de la hauteur h', calc: calcLine('h', `${frac(`3 × ${vol}`, String(area))} = ${frac(String(3 * vol), String(area))}`, `${h} cm`), response: `La hauteur de cette pyramide est de <strong>${h} cm</strong>.` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : CÔNES DE RÉVOLUTION — VOCABULAIRE, PYTHAGORE & VOLUME
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Cônes de révolution — Génératrice & Volume',
        exercises: [
          {
            num: 7, title: 'Volume d’un cône (Valeur exacte et approchée)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Volume d’un cône de révolution', 'Valeur exacte en fonction de π'],
            hint: `Applique <strong>V = (π × r² × h) ÷ 3</strong>, puis utilise la touche π de la calculatrice pour arrondir au dixième.`,
            statement: `<p>Calcule le volume du cône de révolution ci-dessous de rayon <strong>r = 4 cm</strong> et de hauteur <strong>h = 9 cm</strong> (valeur exacte en fonction de π, puis valeur arrondie au dixième).</p>
              <div class="svg-row">${svgCone({ rLbl: 'r = 4 cm', hLbl: 'h = 9 cm', caption: 'Cône de révolution' })}</div>`,
            steps: [
              { title: 'Étape 1 — Valeur exacte (en fonction de π)', calc: calcLine('V', frac('π × 4² × 9', '3'), '48π cm³'), response: `Le volume exact vaut <strong>48π cm³</strong>.` },
              { title: 'Étape 2 — Valeur approchée au dixième', calc: calcLine('V', '48 × π', '150,8 cm³', '≈'), response: `Le volume est d'environ <strong>150,8 cm³</strong>.` }
            ],
            generate() {
              const r = randInt(2, 6), h = pick([3, 6, 9, 12]);
              const coef = (r * r * h) / 3;
              const approx = fmtFr(Number((coef * Math.PI).toFixed(1)));
              return {
                statement: `<p>Calcule le volume du cône de révolution ci-dessous de rayon <strong>r = ${r} cm</strong> et de hauteur <strong>h = ${h} cm</strong> (valeur exacte en fonction de π, puis arrondie au dixième).</p>
                  <div class="svg-row">${svgCone({ rLbl: `r = ${r} cm`, hLbl: `h = ${h} cm`, caption: 'Cône de révolution' })}</div>`,
                steps: [
                  { title: 'Étape 1 — Valeur exacte', calc: calcLine('V', frac(`π × ${r}² × ${h}`, '3'), `${coef}π cm³`), response: `Le volume exact vaut <strong>${coef}π cm³</strong>.` },
                  { title: 'Étape 2 — Valeur approchée au dixième', calc: calcLine('V', `${coef} × π`, `${approx} cm³`, '≈'), response: `Le volume est d'environ <strong>${approx} cm³</strong>.` }
                ]
              };
            }
          },
          {
            num: 8, title: 'Attention au diamètre !', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Volume d’un cône de révolution', 'Rayon et diamètre'],
            hint: `On te donne le <strong>diamètre = 10 cm</strong> : commence par calculer le <strong>rayon r = 10 ÷ 2 = 5 cm</strong> !`,
            statement: `<p>Un cône de révolution a une base de <strong>diamètre 10 cm</strong> et une hauteur de <strong>12 cm</strong>.</p>
              <ol>
                <li>Quel est le rayon <em>r</em> de la base ?</li>
                <li>Calcule le volume exact du cône (en fonction de π), puis son arrondi à l'unité.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Rayon de la base', calc: calcLine('r', frac('10', '2'), '5 cm'), response: `Le rayon mesure <strong>5 cm</strong>.` },
              { title: 'Question 2 — Volume du cône', calc: calcLine('V', `${frac('π × 5² × 12', '3')} = 100π`, '314 cm³', '≈'), response: `Le volume vaut exactement <strong>100π cm³</strong>, soit environ <strong>314 cm³</strong>.` }
            ],
            generate() {
              const r = randInt(3, 7), d = 2 * r, h = pick([3, 6, 9, 12]);
              const coef = (r * r * h) / 3, approx = Math.round(coef * Math.PI);
              return {
                hint: `Commence par calculer le <strong>rayon r = ${d} ÷ 2 = ${r} cm</strong> !`,
                statement: `<p>Un cône de révolution a une base de <strong>diamètre ${d} cm</strong> et une hauteur de <strong>${h} cm</strong>.</p>
                  <ol>
                    <li>Quel est le rayon <em>r</em> de la base ?</li>
                    <li>Calcule le volume exact du cône (en fonction de π), puis son arrondi à l'unité.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Rayon de la base', calc: calcLine('r', frac(String(d), '2'), `${r} cm`), response: `Le rayon mesure <strong>${r} cm</strong>.` },
                  { title: 'Question 2 — Volume du cône', calc: calcLine('V', `${frac(`π × ${r}² × ${h}`, '3')} = ${coef}π`, `${approx} cm³`, '≈'), response: `Le volume vaut exactement <strong>${coef}π cm³</strong>, soit environ <strong>${approx} cm³</strong>.` }
                ]
              };
            }
          },
          {
            num: 9, title: 'Calculer la génératrice d’un cône (Pythagore)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Cône de révolution', 'Théorème de Pythagore dans l’espace'],
            hint: `Le triangle SOA (Sommet, Centre O, point A du cercle) est <strong>rectangle en O</strong> ! La génératrice SA est son hypoténuse.`,
            statement: `<p>Un cône de révolution a un rayon <strong>OA = 6 cm</strong> et une hauteur <strong>SO = 8 cm</strong>.</p>
              <div class="svg-row">${svgCone({ rLbl: '6 cm', hLbl: '8 cm', gLbl: 'SA = ?', caption: 'Triangle rectangle SOA' })}</div>
              <p>Calcule la longueur de la génératrice <strong>SA</strong>.</p>`,
            steps: [
              {
                title: 'Application du théorème de Pythagore dans SOA',
                calc: `<div class="pyth-redac"><div class="pyth-eq">Le triangle SOA est rectangle en O : SA² = SO² + OA²</div><div class="pyth-eq">SA² = 8² + 6² = 64 + 36 = 100</div><div class="pyth-eq">SA = ${sqrt('100')} = <span class="ans-value">10 cm</span></div></div>`,
                response: `La génératrice SA mesure <strong>10 cm</strong>.`
              }
            ],
            generate() {
              const [r, h, g] = pick([[6, 8, 10], [3, 4, 5], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
              return {
                statement: `<p>Un cône de révolution a un rayon <strong>OA = ${r} cm</strong> et une hauteur <strong>SO = ${h} cm</strong>.</p>
                  <div class="svg-row">${svgCone({ rLbl: `${r} cm`, hLbl: `${h} cm`, gLbl: 'SA = ?', caption: 'Triangle rectangle SOA' })}</div>
                  <p>Calcule la longueur de la génératrice <strong>SA</strong>.</p>`,
                steps: [
                  { title: 'Application du théorème de Pythagore dans SOA', calc: `<div class="pyth-redac"><div class="pyth-eq">Le triangle SOA est rectangle en O : SA² = SO² + OA²</div><div class="pyth-eq">SA² = ${h}² + ${r}² = ${h * h} + ${r * r} = ${g * g}</div><div class="pyth-eq">SA = ${sqrt(String(g * g))} = <span class="ans-value">${g} cm</span></div></div>`, response: `La génératrice SA mesure <strong>${g} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 10, title: "Cherche l'erreur ! (Rayon vs Diamètre dans un cône)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Volume d’un cône de révolution'],
            hint: `Vérifie le nombre que Sofia a mis au carré : est-ce le rayon ou le diamètre ?`,
            statement: `<p>Pour calculer le volume d'un cône de <strong>diamètre 6 cm</strong> et de hauteur <strong>10 cm</strong>, Sofia écrit : V = ${frac('π × 6² × 10', '3')} = <strong>120π cm³</strong>.</p>
              <ol>
                <li>Explique l'erreur de Sofia.</li>
                <li>Calcule le vrai volume exact (en fonction de π). Par combien son résultat était-il trop grand ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Sofia', response: `Sofia a utilisé le <strong>diamètre (6 cm)</strong> au lieu du <strong>rayon (3 cm)</strong> dans la formule π × r² × h ÷ 3.` },
              { title: 'Question 2 — Vrai volume', calc: calcLine('V', frac('π × 3² × 10', '3'), '30π cm³'), response: `Le vrai volume est <strong>30π cm³</strong> : le résultat de Sofia (120π) était <strong>4 fois trop grand</strong> (car 2² = 4) !` }
            ],
            generate() {
              const r = pick([3, 6]), d = 2 * r, h = pick([9, 10, 12]);
              const vWrong = (d * d * h) / 3;
              const vRight = (r * r * h) / 3;
              return {
                statement: `<p>Pour calculer le volume d'un cône de <strong>diamètre ${d} cm</strong> et de hauteur <strong>${h} cm</strong>, Sofia écrit : V = ${frac(`π × ${d}² × ${h}`, '3')} = <strong>${vWrong}π cm³</strong>.</p>
                  <ol>
                    <li>Explique l'erreur de Sofia.</li>
                    <li>Calcule le vrai volume exact (en fonction de π). Par combien son résultat était-il trop grand ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Erreur de Sofia', response: `Sofia a utilisé le <strong>diamètre (${d} cm)</strong> au lieu du <strong>rayon (${r} cm)</strong>.` },
                  { title: 'Question 2 — Vrai volume', calc: calcLine('V', frac(`π × ${r}² × ${h}`, '3'), `${vRight}π cm³`), response: `Le vrai volume est <strong>${vRight}π cm³</strong> : son résultat était <strong>4 fois trop grand</strong> (car 2² = 4) !` }
                ]
              };
            }
          },
          {
            num: 11, title: 'Le cornet de glace & Transvasement (Cône / Cylindre)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Volume d’un cône de révolution', 'Transvasement cône ↔ cylindre (BO 2026)'],
            hint: `1) Diamètre = 6 cm → rayon r = 3 cm.<br>2) Un cône et un cylindre de <strong>même base et même hauteur</strong> ont un rapport de volume exact de <strong>1 pour 3</strong> !`,
            statement: `<p>Un cornet de glace a la forme d'un cône de révolution de <strong>diamètre 6 cm</strong> et de <strong>hauteur 12 cm</strong>.</p>
              <ol>
                <li>Calcule le volume de glace (en cm³, arrondi à l'unité) nécessaire pour le remplir exactement à ras bord.</li>
                <li>On fait fondre ce cornet dans un verre <strong>cylindrique</strong> de même diamètre (6 cm) et de même hauteur (12 cm). Quelle fraction du verre est remplie ? Combien de cornets faudrait-il transvaser pour remplir le verre cylindrique à ras bord ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Volume du cornet', calc: calcLine('V', `${frac('π × 3² × 12', '3')} = 36π`, '113 cm³', '≈'), response: `Il faut environ <strong>113 cm³</strong> de glace (soit environ 11,3 cL).` },
              { title: 'Question 2 — Transvasement dans le cylindre', calc: calcLine('V cylindre', 'π × 3² × 12 = 108π = 3 × (36π)', '3 cornets'), response: `Un cornet remplit exactement <strong>${frac('1', '3')}</strong> du cylindre : il faut transvaser exactement <strong>3 cornets</strong> pour remplir le verre cylindrique !` }
            ],
            generate() {
              const r = pick([3, 4]), d = 2 * r, h = pick([9, 12, 15]);
              const coef = (r * r * h) / 3;
              const vApprox = Math.round(coef * Math.PI);
              return {
                hint: `Diamètre = ${d} cm → rayon r = ${r} cm. Un cône occupe exactement 1/3 du cylindre de même base et même hauteur.`,
                statement: `<p>Un cornet de glace a la forme d'un cône de révolution de <strong>diamètre ${d} cm</strong> et de <strong>hauteur ${h} cm</strong>.</p>
                  <ol>
                    <li>Calcule le volume de glace (en cm³, arrondi à l'unité) pour le remplir à ras bord.</li>
                    <li>Combien de cornets identiques faut-il transvaser pour remplir exactement un pot <strong>cylindrique</strong> de même diamètre (${d} cm) et même hauteur (${h} cm) ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Volume du cornet', calc: calcLine('V', `${frac(`π × ${r}² × ${h}`, '3')} = ${coef}π`, `${vApprox} cm³`, '≈'), response: `Il faut environ <strong>${vApprox} cm³</strong> de glace.` },
                  { title: 'Question 2 — Transvasement dans le cylindre', calc: calcLine('V cylindre', `${3 * coef}π = 3 × (${coef}π)`, '3 cornets'), response: `Il faut exactement <strong>3 cornets</strong> pour remplir le cylindre de même base et même hauteur !` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Trouver la hauteur d’un cône avec Pythagore puis son volume', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Théorème de Pythagore', 'Volume d’un cône de révolution'],
            hint: `1) Utilise <strong>Pythagore</strong> dans le triangle SOA rectangle en O pour trouver la hauteur SO.<br>2) Calcule ensuite le volume du cône !`,
            statement: `<p>Un cône de révolution a un rayon <strong>OA = 5 cm</strong> et une génératrice <strong>SA = 13 cm</strong>.</p>
              <ol>
                <li>Calcule la hauteur <strong>SO</strong> de ce cône.</li>
                <li>Calcule son volume exact (en fonction de π), puis son arrondi à l'unité.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Hauteur SO (Pythagore)',
                calc: `<div class="pyth-redac"><div class="pyth-eq">SO² = SA² − OA² = 13² − 5² = 169 − 25 = 144</div><div class="pyth-eq">SO = ${sqrt('144')} = <span class="ans-value">12 cm</span></div></div>`,
                response: `La hauteur SO mesure <strong>12 cm</strong>.`
              },
              {
                title: 'Question 2 — Volume du cône',
                calc: calcLine('V', `${frac('π × 5² × 12', '3')} = 100π`, '314 cm³', '≈'),
                response: `Le volume du cône vaut <strong>100π cm³</strong>, soit environ <strong>314 cm³</strong>.`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : CONVERSIONS DE VOLUMES, CAPACITÉS (L) & PROBLÈMES
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Conversions de volumes, Capacités (L) & Problèmes',
        exercises: [
          {
            num: 13, title: 'Convertir volumes et capacités (m³, dm³, cm³, L)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Conversions de volumes', 'Correspondance dm³ et Litre'],
            hint: `Retiens les 3 repères : <strong>1 dm³ = 1 L</strong> • <strong>1 m³ = 1 000 L</strong> • <strong>1 L = 1 000 cm³</strong>.`,
            statement: `<p>Effectue les conversions suivantes :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>4,5 dm³ = … L</td><td>2,3 m³ = … L</td><td>750 cm³ = … L</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>1,5 L = … cm³</td><td>350 mL = … cm³</td><td>0,04 m³ = … dm³</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('4,5 dm³', '', '4,5 L') },
              { badge: 'B', html: calcLine('2,3 m³', '2,3 × 1 000', '2 300 L') },
              { badge: 'C', html: calcLine('750 cm³', '750 ÷ 1 000', '0,75 L') },
              { badge: 'D', html: calcLine('1,5 L', '1,5 × 1 000', '1 500 cm³') },
              { badge: 'E', html: calcLine('350 mL', '1 mL = 1 cm³', '350 cm³') },
              { badge: 'F', html: calcLine('0,04 m³', '0,04 × 1 000', '40 dm³') }
            ],
            generate() {
              const a = pick([2.5, 3.8, 6.2, 8.5]);
              const b = pick([1.2, 2.5, 3.4, 4.8]);
              const c = pick([250, 400, 650, 800, 1250]);
              const d = pick([0.5, 1.2, 2.5, 3]);
              const e = pick([150, 250, 330, 500]);
              const f = pick([0.02, 0.05, 0.12, 0.35]);
              return {
                statement: `<p>Effectue les conversions suivantes :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${fmtFr(a)} dm³ = … L</td><td>${fmtFr(b)} m³ = … L</td><td>${fmtSp(c)} cm³ = … L</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${fmtFr(d)} L = … cm³</td><td>${e} mL = … cm³</td><td>${fmtFr(f)} m³ = … dm³</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine(`${fmtFr(a)} dm³`, '', `${fmtFr(a)} L`) },
                  { badge: 'B', html: calcLine(`${fmtFr(b)} m³`, '', `${fmtSp(b * 1000)} L`) },
                  { badge: 'C', html: calcLine(`${fmtSp(c)} cm³`, '', `${fmtFr(c / 1000)} L`) },
                  { badge: 'D', html: calcLine(`${fmtFr(d)} L`, '', `${fmtSp(d * 1000)} cm³`) },
                  { badge: 'E', html: calcLine(`${e} mL`, '', `${e} cm³`) },
                  { badge: 'F', html: calcLine(`${fmtFr(f)} m³`, '', `${fmtFr(f * 1000)} dm³`) }
                ]
              };
            }
          },
          {
            num: 14, title: 'Remplir une piscine (Pavé droit & Litres)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Volume d’un pavé droit', 'Conversion m³ en Litres'],
            hint: `Calcule le volume en m³ (L × l × h), puis multiplie par <strong>1 000</strong> pour obtenir des litres !`,
            statement: `<p>Une piscine rectangulaire mesure <strong>6 m de long</strong>, <strong>3 m de large</strong> et on la remplit sur une hauteur d'eau de <strong>1,5 m</strong>.</p>
              <ol>
                <li>Quel est le volume d'eau dans la piscine en <strong>m³</strong>, puis en <strong>litres</strong> ?</li>
                <li>Avec un tuyau d'un débit de <strong>30 L/min</strong>, combien d'heures faut-il pour la remplir ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Volume en m³ et en L', calc: calcLine('V', '6 × 3 × 1,5 = 27 m³', '27 000 L'), response: `La piscine contient <strong>27 m³</strong>, soit <strong>27 000 litres</strong> d'eau.` },
              { title: 'Question 2 — Durée de remplissage', calc: calcLine('Durée', `${frac('27 000', '30')} = 900 min = ${frac('900', '60')}`, '15 heures'), response: `Il faudra <strong>15 heures</strong> pour remplir la piscine.` }
            ],
            generate() {
              const cfg = pick([
                { L: 6, l: 3, h: 1.5, q: 30 }, // 27 m3, 15 h
                { L: 8, l: 3, h: 1.5, q: 30 }, // 36 m3, 20 h
                { L: 6, l: 4, h: 1.5, q: 40 }, // 36 m3, 15 h
                { L: 5, l: 3, h: 1.2, q: 30 }  // 18 m3, 10 h
              ]);
              const vM3 = Math.round(cfg.L * cfg.l * cfg.h * 10) / 10;
              const vL = Math.round(vM3 * 1000);
              const mins = vL / cfg.q;
              const hrs = mins / 60;
              return {
                statement: `<p>Une piscine rectangulaire mesure <strong>${cfg.L} m de long</strong>, <strong>${cfg.l} m de large</strong> et on la remplit sur une hauteur d'eau de <strong>${fmtFr(cfg.h)} m</strong>.</p>
                  <ol>
                    <li>Quel est le volume d'eau dans la piscine en <strong>m³</strong>, puis en <strong>litres</strong> ?</li>
                    <li>Avec un tuyau d'un débit de <strong>${cfg.q} L/min</strong>, combien d'heures faut-il pour la remplir ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Volume en m³ et en L', calc: calcLine('V', `${cfg.L} × ${cfg.l} × ${fmtFr(cfg.h)} = ${fmtFr(vM3)} m³`, `${vL.toLocaleString('fr-FR')} L`), response: `La piscine contient <strong>${fmtFr(vM3)} m³</strong>, soit <strong>${vL.toLocaleString('fr-FR')} litres</strong>.` },
                  { title: 'Question 2 — Durée de remplissage', calc: calcLine('Durée', `${frac(String(vL), String(cfg.q))} = ${mins} min = ${frac(String(mins), '60')}`, `${hrs} heures`), response: `Il faudra <strong>${hrs} heures</strong> pour la remplir.` }
                ]
              };
            }
          },
          {
            num: 15, title: 'Le verre à cocktail conique (en cL)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Volume d’un cône de révolution', 'Conversion cm³ en cL'],
            hint: `Rappel : <strong>1 cL = 10 cm³</strong> (car 1 L = 100 cL = 1 000 cm³).`,
            statement: `<p>Un verre à cocktail sans alcool a la forme d'un cône de révolution de <strong>rayon 4 cm</strong> et de <strong>hauteur 9 cm</strong>.</p>
              <ol>
                <li>Calcule la contenance maximale de ce verre en <strong>cm³</strong> (arrondie à l'unité), puis en <strong>cL</strong>.</li>
                <li>Peut-on y verser entièrement une canette de <strong>20 cL</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Contenance en cm³ et en cL', calc: calcLine('V', `${frac('π × 4² × 9', '3')} = 48π ≈ 151 cm³`, '≈ 15,1 cL'), response: `Le verre a une contenance d'environ <strong>15,1 cL</strong>.` },
              { title: 'Question 2 — Canette de 20 cL ?', response: `15,1 cL &lt; 20 cL : <strong>non</strong>, le verre déborderait !` }
            ],
            generate() {
              const cfg = pick([
                { r: 4, h: 9, can: 20 },  // 151 cm3 = 15.1 cL -> non
                { r: 5, h: 9, can: 20 },  // 236 cm3 = 23.6 cL -> oui
                { r: 4, h: 12, can: 25 }, // 201 cm3 = 20.1 cL -> non
                { r: 5, h: 12, can: 25 }  // 314 cm3 = 31.4 cL -> oui
              ]);
              const coef = (cfg.r * cfg.r * cfg.h) / 3;
              const vCm3 = Math.round(coef * Math.PI);
              const vCl = fmtFr(Math.round(vCm3) / 10);
              const ok = (vCm3 / 10) >= cfg.can;
              return {
                statement: `<p>Un verre à cocktail sans alcool a la forme d'un cône de révolution de <strong>rayon ${cfg.r} cm</strong> et de <strong>hauteur ${cfg.h} cm</strong>.</p>
                  <ol>
                    <li>Calcule la contenance maximale de ce verre en <strong>cm³</strong> (arrondie à l'unité), puis en <strong>cL</strong>.</li>
                    <li>Peut-on y verser entièrement une canette de <strong>${cfg.can} cL</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Contenance en cm³ et en cL', calc: calcLine('V', `${frac(`π × ${cfg.r}² × ${cfg.h}`, '3')} = ${coef}π ≈ ${vCm3} cm³`, `≈ ${vCl} cL`), response: `Le verre a une contenance d'environ <strong>${vCl} cL</strong>.` },
                  { title: `Question 2 — Canette de ${cfg.can} cL ?`, response: ok ? `${vCl} cL ≥ ${cfg.can} cL : <strong>oui</strong>, toute la canette tient dans le verre !` : `${vCl} cL &lt; ${cfg.can} cL : <strong>non</strong>, le verre déborderait !` }
                ]
              };
            }
          },
          {
            num: 16, title: 'Flacon de parfum pyramidal (en mL)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Volume d’une pyramide', 'Conversion cm³ en mL'],
            hint: `Rappel : <strong>1 cm³ = 1 mL</strong> !`,
            statement: `<p>Un flacon de parfum a la forme d'une pyramide à base carrée de côté <strong>6 cm</strong> et de hauteur <strong>10 cm</strong>.</p>
              <ol>
                <li>Calcule le volume intérieur du flacon en <strong>cm³</strong>, puis en <strong>mL</strong>.</li>
                <li>Le flacon n'est rempli qu'aux <strong>${frac('3', '4')}</strong> de sa capacité. Quelle quantité de parfum (en mL) contient-il ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Capacité totale', calc: calcLine('V', frac('6 × 6 × 10', '3'), '120 cm³ = 120 mL'), response: `Le flacon a une capacité totale de <strong>120 mL</strong>.` },
              { title: 'Question 2 — Quantité de parfum (3/4)', calc: calcLine('Parfum', `${frac('3', '4')} × 120`, '90 mL'), response: `Le flacon contient <strong>90 mL</strong> de parfum.` }
            ],
            generate() {
              const cfg = pick([
                { c: 6, h: 10, n: 3, d: 4 }, // 120 mL -> 90 mL
                { c: 6, h: 12, n: 3, d: 4 }, // 144 mL -> 108 mL
                { c: 6, h: 8, n: 3, d: 4 },  // 96 mL -> 72 mL
                { c: 5, h: 12, n: 4, d: 5 }  // 100 mL -> 80 mL
              ]);
              const v = (cfg.c * cfg.c * cfg.h) / 3;
              const q = (v * cfg.n) / cfg.d;
              return {
                statement: `<p>Un flacon de parfum a la forme d'une pyramide à base carrée de côté <strong>${cfg.c} cm</strong> et de hauteur <strong>${cfg.h} cm</strong>.</p>
                  <ol>
                    <li>Calcule le volume intérieur du flacon en <strong>cm³</strong>, puis en <strong>mL</strong>.</li>
                    <li>Le flacon n'est rempli qu'aux <strong>${frac(String(cfg.n), String(cfg.d))}</strong> de sa capacité. Quelle quantité de parfum (en mL) contient-il ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Capacité totale', calc: calcLine('V', frac(`${cfg.c} × ${cfg.c} × ${cfg.h}`, '3'), `${v} cm³ = ${v} mL`), response: `Le flacon a une capacité totale de <strong>${v} mL</strong>.` },
                  { title: `Question 2 — Quantité de parfum (${cfg.n}/${cfg.d})`, calc: calcLine('Parfum', `${frac(String(cfg.n), String(cfg.d))} × ${v}`, `${q} mL`), response: `Le flacon contient <strong>${q} mL</strong> de parfum.` }
                ]
              };
            }
          },
          {
            num: 17, title: 'Silo à grains : Cylindre + Cône', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Solide composé', 'Volume cylindre + cône'],
            hint: `Calcule séparément le volume du <strong>cylindre</strong> (π × r² × h) et le volume du <strong>cône</strong> (π × r² × h ÷ 3), puis additionne-les !`,
            statement: `<p>Un silo agricole est composé d'un <strong>cylindre</strong> de rayon <strong>2 m</strong> et de hauteur <strong>5 m</strong>, surmonté d'un <strong>cône</strong> de même rayon <strong>2 m</strong> et de hauteur <strong>3 m</strong>.</p>
              <p>Calcule le volume total du silo (en valeur exacte en fonction de π, puis arrondi au m³ près).</p>`,
            steps: [
              { title: 'Étape 1 — Volume du cylindre', calc: calcLine('V cyl.', 'π × 2² × 5', '20π m³'), response: `Le cylindre a un volume de <strong>20π m³</strong>.` },
              { title: 'Étape 2 — Volume du cône', calc: calcLine('V cône', frac('π × 2² × 3', '3'), '4π m³'), response: `Le cône a un volume de <strong>4π m³</strong>.` },
              { title: 'Étape 3 — Volume total', calc: calcLine('V total', '20π + 4π = 24π', '75 m³', '≈'), response: `Le silo a un volume total de <strong>24π m³</strong>, soit environ <strong>75 m³</strong>.` }
            ],
            generate() {
              const r = pick([2, 3]), hCyl = pick([4, 5, 6]), hCone = pick([3, 6]);
              const vCyl = r * r * hCyl, vCone = (r * r * hCone) / 3, vTot = vCyl + vCone;
              const approx = Math.round(vTot * Math.PI);
              return {
                statement: `<p>Un silo agricole est composé d'un <strong>cylindre</strong> de rayon <strong>${r} m</strong> et de hauteur <strong>${hCyl} m</strong>, surmonté d'un <strong>cône</strong> de même rayon <strong>${r} m</strong> et de hauteur <strong>${hCone} m</strong>.</p>
                  <p>Calcule le volume total du silo (en valeur exacte en fonction de π, puis arrondi au m³ près).</p>`,
                steps: [
                  { title: 'Étape 1 — Volume du cylindre', calc: calcLine('V cyl.', `π × ${r}² × ${hCyl}`, `${vCyl}π m³`), response: `Le cylindre a un volume de <strong>${vCyl}π m³</strong>.` },
                  { title: 'Étape 2 — Volume du cône', calc: calcLine('V cône', frac(`π × ${r}² × ${hCone}`, '3'), `${vCone}π m³`), response: `Le cône a un volume de <strong>${vCone}π m³</strong>.` },
                  { title: 'Étape 3 — Volume total', calc: calcLine('V total', `${vCyl}π + ${vCone}π = ${vTot}π`, `${approx} m³`, '≈'), response: `Le silo a un volume total de <strong>${vTot}π m³</strong>, soit environ <strong>${approx} m³</strong>.` }
                ]
              };
            }
          },
          {
            num: 18, title: 'Masse d’un presse-papier en verre (Volume & Masse volumique)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Interdisciplinarité (Physique-Chimie)', 'Volume d’une pyramide & Masse volumique'],
            hint: `Masse = <strong>Volume (en cm³) × Masse volumique (en g/cm³)</strong>.`,
            statement: `<p>Un presse-papier en verre plein a la forme d'une pyramide à base carrée de côté <strong>6 cm</strong> et de hauteur <strong>8 cm</strong>. La masse volumique du verre est de <strong>2,5 g/cm³</strong>.</p>
              <ol>
                <li>Calcule le volume de ce presse-papier (en cm³).</li>
                <li>Calcule sa masse en grammes.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Volume', calc: calcLine('V', frac('6 × 6 × 8', '3'), '96 cm³'), response: `Le volume est de <strong>96 cm³</strong>.` },
              { title: 'Question 2 — Masse', calc: calcLine('Masse', '96 × 2,5', '240 g'), response: `Ce presse-papier pèse <strong>240 g</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { c: 6, h: 8,  rho: 2.5 },
                { c: 6, h: 10, rho: 2.5 },
                { c: 5, h: 12, rho: 2.7 },
                { c: 6, h: 9,  rho: 2.5 }
              ]);
              const v = (cfg.c * cfg.c * cfg.h) / 3;
              const m = Math.round(v * cfg.rho * 10) / 10;
              return {
                statement: `<p>Un presse-papier en verre plein a la forme d'une pyramide à base carrée de côté <strong>${cfg.c} cm</strong> et de hauteur <strong>${cfg.h} cm</strong>. Sa masse volumique est de <strong>${fmtFr(cfg.rho)} g/cm³</strong>.</p>
                  <ol>
                    <li>Calcule le volume de ce presse-papier (en cm³).</li>
                    <li>Calcule sa masse en grammes.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Volume', calc: calcLine('V', frac(`${cfg.c} × ${cfg.c} × ${cfg.h}`, '3'), `${v} cm³`), response: `Le volume est de <strong>${v} cm³</strong>.` },
                  { title: 'Question 2 — Masse', calc: calcLine('Masse', `${v} × ${fmtFr(cfg.rho)}`, `${fmtFr(m)} g`), response: `Ce presse-papier pèse <strong>${fmtFr(m)} g</strong>.` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : SECTIONS, AGRANDISSEMENT-RÉDUCTION (k³) & DÉFIS BREVET
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Sections, Agrandissement-Réduction (k³) & Défis',
        exercises: [
          {
            num: 19, title: 'Effet d’un agrandissement sur le volume (k³)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Agrandissement et réduction', 'Effet sur les volumes (k³)'],
            hint: `Lorsque toutes les longueurs sont multipliées par <em>k</em>, le volume est multiplié par <strong>k³</strong> !`,
            statement: `<p>Un flacon a un volume de <strong>50 cm³</strong>. Calcule son nouveau volume si l'on multiplie toutes ses dimensions par :</p>
              <ol>
                <li><strong>k = 2</strong> (agrandissement) ;</li>
                <li><strong>k = 3</strong> (agrandissement) ;</li>
                <li><strong>k = 0,5</strong> (réduction de moitié).</li>
              </ol>`,
            items: [
              { badge: '1. k = 2', html: calcLine('V’', '50 × 2³ = 50 × 8', '400 cm³') },
              { badge: '2. k = 3', html: calcLine('V’', '50 × 3³ = 50 × 27', '1 350 cm³') },
              { badge: '3. k = 0,5', html: calcLine('V’', '50 × 0,5³ = 50 × 0,125', '6,25 cm³') }
            ],
            generate() {
              const v = pick([20, 40, 80, 100]);
              return {
                statement: `<p>Un flacon a un volume de <strong>${v} cm³</strong>. Calcule son nouveau volume si l'on multiplie toutes ses dimensions par :</p>
                  <ol>
                    <li><strong>k = 2</strong> (agrandissement) ;</li>
                    <li><strong>k = 3</strong> (agrandissement) ;</li>
                    <li><strong>k = 0,5</strong> (réduction de moitié).</li>
                  </ol>`,
                items: [
                  { badge: '1. k = 2', html: calcLine('V’', `${v} × 2³ = ${v} × 8`, `${fmtSp(v * 8)} cm³`) },
                  { badge: '2. k = 3', html: calcLine('V’', `${v} × 3³ = ${v} × 27`, `${fmtSp(v * 27)} cm³`) },
                  { badge: '3. k = 0,5', html: calcLine('V’', `${v} × 0,5³ = ${v} ÷ 8`, `${fmtFr(v / 8)} cm³`) }
                ]
              };
            }
          },
          {
            num: 20, title: 'Section d’une pyramide parallèlement à sa base', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Section d’une pyramide', 'Réduction de rapport k'],
            hint: `La petite pyramide obtenue en coupant à mi-hauteur est une <strong>réduction de rapport k = 1/2</strong> de la grande pyramide !`,
            statement: `<p>On coupe une pyramide à base carrée (de volume <strong>160 cm³</strong>) par un plan parallèle à sa base, exactement à <strong>mi-hauteur</strong> (k = ${frac('1', '2')}).</p>
              <ol>
                <li>Quelle est la nature de la section obtenue ?</li>
                <li>Quel est le volume de la <strong>petite pyramide</strong> située au sommet ?</li>
                <li>Quel est le volume du <strong>tronc de pyramide</strong> (la partie du bas) ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Nature de la section', response: `La section d'une pyramide par un plan parallèle à sa base est une réduction de la base : c'est donc un <strong>carré</strong>.` },
              { title: 'Question 2 — Volume de la petite pyramide', calc: calcLine('V petite', `160 × (${frac('1', '2')})³ = 160 × ${frac('1', '8')}`, '20 cm³'), response: `La petite pyramide a un volume de <strong>20 cm³</strong>.` },
              { title: 'Question 3 — Volume du tronc de pyramide', calc: calcLine('V tronc', '160 − 20', '140 cm³'), response: `Le tronc de pyramide a un volume de <strong>140 cm³</strong>.` }
            ]
          },
          {
            num: 21, title: 'Remplir un verre conique à mi-hauteur', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Réduction d’un cône', 'Esprit critique'],
            hint: `Si la hauteur de liquide est divisée par 2 (k = 1/2), par combien le <strong>volume</strong> de liquide est-il divisé ?`,
            statement: `<p>Un verre conique plein contient <strong>16 cL</strong> de jus. Rayan remplit ce verre exactement à <strong>mi-hauteur</strong> et pense avoir versé <strong>8 cL</strong> (la moitié).</p>
              <p>Rayan a-t-il raison ? Quelle quantité exacte de jus (en cL) a-t-il réellement versée ?</p>`,
            steps: [
              { title: 'Calcul du volume à mi-hauteur', calc: calcLine('V liquide', `16 × (${frac('1', '2')})³ = 16 ÷ 8`, '2 cL'), response: `<strong>Rayan a tort !</strong> À mi-hauteur, le cône de liquide est une réduction de rapport ${frac('1', '2')}, donc son volume est divisé par <strong>2³ = 8</strong> : il n'a versé que <strong>2 cL</strong> !` }
            ]
          },
          {
            num: 22, title: 'Imprimante 3D : Maquette de pyramide', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Réduction à l’échelle', 'Volume & Impression 3D'],
            hint: `Calcule d'abord le volume du modèle 1, puis multiplie par <strong>k³</strong> pour le modèle agrandi.`,
            statement: `<p>Avec une imprimante 3D, on imprime une petite pyramide pleine à base carrée de côté <strong>4 cm</strong> et de hauteur <strong>6 cm</strong>.</p>
              <ol>
                <li>Calcule le volume de plastique utilisé (en cm³).</li>
                <li>On imprime ensuite la même pyramide en agrandissant toutes ses dimensions d'un facteur <strong>k = 1,5</strong>. Quel volume de plastique faut-il pour cette grande pyramide ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Petite pyramide', calc: calcLine('V1', frac('4 × 4 × 6', '3'), '32 cm³'), response: `La petite pyramide nécessite <strong>32 cm³</strong> de plastique.` },
              { title: 'Question 2 — Grande pyramide (k = 1,5)', calc: calcLine('V2', '32 × 1,5³ = 32 × 3,375', '108 cm³'), response: `La grande pyramide nécessite <strong>108 cm³</strong> de plastique.` }
            ],
            generate() {
              const cfg = pick([
                { c: 4, h: 6, k: 1.5 }, // V1=32, V2=108
                { c: 3, h: 6, k: 2 },   // V1=18, V2=144
                { c: 6, h: 5, k: 2 },   // V1=60, V2=480
                { c: 4, h: 9, k: 1.5 }  // V1=48, V2=162
              ]);
              const v1 = (cfg.c * cfg.c * cfg.h) / 3;
              const k3 = Math.round(cfg.k * cfg.k * cfg.k * 1000) / 1000;
              const v2 = Math.round(v1 * k3 * 100) / 100;
              return {
                statement: `<p>Avec une imprimante 3D, on imprime une petite pyramide pleine à base carrée de côté <strong>${cfg.c} cm</strong> et de hauteur <strong>${cfg.h} cm</strong>.</p>
                  <ol>
                    <li>Calcule le volume de plastique utilisé (en cm³).</li>
                    <li>On imprime ensuite la même pyramide en agrandissant toutes ses dimensions d'un facteur <strong>k = ${fmtFr(cfg.k)}</strong>. Quel volume de plastique faut-il ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Petite pyramide', calc: calcLine('V1', frac(`${cfg.c} × ${cfg.c} × ${cfg.h}`, '3'), `${v1} cm³`), response: `La petite pyramide nécessite <strong>${v1} cm³</strong> de plastique.` },
                  { title: `Question 2 — Grande pyramide (k = ${fmtFr(cfg.k)})`, calc: calcLine('V2', `${v1} × ${fmtFr(cfg.k)}³ = ${v1} × ${fmtFr(k3)}`, `${fmtFr(v2)} cm³`), response: `La grande pyramide nécessite <strong>${fmtFr(v2)} cm³</strong> de plastique.` }
                ]
              };
            }
          },
          {
            num: 23, title: 'Repérage dans un pavé droit (Coordonnées 3D)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'grid',
            notions: ['Repérage dans l’espace', 'Abscisse, ordonnée, altitude'],
            hint: `Un point dans un pavé droit est repéré par 3 coordonnées : <strong>(abscisse ; ordonnée ; altitude)</strong>.`,
            statement: `<p>Dans un pavé droit ABCDEFGH de longueur <strong>AB = 5</strong> (axe des abscisses), de profondeur <strong>AD = 3</strong> (axe des ordonnées) et de hauteur <strong>AE = 4</strong> (axe des altitudes), l'origine est le sommet <strong>A(0 ; 0 ; 0)</strong>.</p>
              <p>Donne les coordonnées des sommets suivants :</p>
              <ol>
                <li><strong>B</strong> et <strong>D</strong> ;</li>
                <li><strong>C</strong> (sur la face du bas) ;</li>
                <li><strong>E</strong> (au-dessus de A) ;</li>
                <li><strong>G</strong> (le sommet opposé à A).</li>
              </ol>`,
            items: [
              { badge: '1. B et D', html: `<span class="ans-value">B(5 ; 0 ; 0) &nbsp;•&nbsp; D(0 ; 3 ; 0)</span>` },
              { badge: '2. C', html: `<span class="ans-value">C(5 ; 3 ; 0)</span>` },
              { badge: '3. E', html: `<span class="ans-value">E(0 ; 0 ; 4)</span>` },
              { badge: '4. G', html: `<span class="ans-value">G(5 ; 3 ; 4)</span>` }
            ]
          },
          {
            num: 24, title: 'Tâche complexe (Brevet) : Le sablier', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Volume d’un cône, réduction & débit'],
            hint: `1) Calcule le volume du grand cône (diamètre 6 cm → r = 3 cm, h = 6 cm).<br>2) Le sable remplit une réduction de rapport k = 2/3 (h = 4 cm sur 6 cm) → multiplie par (2/3)³ !`,
            statement: `<p>Un sablier est formé de deux cônes identiques de <strong>diamètre 6 cm</strong> et de <strong>hauteur 6 cm</strong>. Le cône du haut est rempli de sable jusqu'à une hauteur de <strong>4 cm</strong> (soit les ${frac('2', '3')} de la hauteur).</p>
              <ol>
                <li>Calcule le volume total d'un cône (valeur exacte en fonction de π).</li>
                <li>Déduis-en le volume de sable (arrondi au dixième de cm³) à l'aide du rapport de réduction <strong>k = ${frac('2', '3')}</strong>.</li>
                <li>Le sable s'écoule au débit de <strong>0,5 cm³/s</strong>. Combien de secondes met-il pour s'écouler entièrement ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Volume d’un cône', calc: calcLine('V cône', frac('π × 3² × 6', '3'), '18π cm³'), response: `Un cône a un volume exact de <strong>18π cm³</strong>.` },
              { title: 'Question 2 — Volume de sable (k = 2/3)', calc: calcLine('V sable', `18π × (${frac('2', '3')})³ = 18π × ${frac('8', '27')} = ${frac('16', '3')}π`, '16,8 cm³', '≈'), response: `Il y a environ <strong>16,8 cm³</strong> de sable.` },
              { title: 'Question 3 — Temps d’écoulement', calc: calcLine('Temps', frac('16,8', '0,5'), '≈ 33,6 s'), response: `Le sablier met environ <strong>34 secondes</strong> pour s'écouler entièrement.` }
            ]
          }
        ]
      },
      /* ====================================================================
       * FEUILLE 5 : PATRONS DE PYRAMIDES & DE CÔNES DE RÉVOLUTION (BO 2026)
       * ==================================================================== */
      {
        id: 5, shortName: 'F5', fullName: 'Feuille 5 : Patrons de pyramides & de cônes (BO 2026)',
        exercises: [
          {
            num: 25, title: 'Analyser le patron d’une pyramide à base carrée', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Patron d’une pyramide', 'Aire totale'],
            hint: `Le patron comporte <strong>1 carré</strong> (côté 4 cm) et <strong>4 triangles isocèles</strong> identiques (base 4 cm, hauteur 5 cm).`,
            statement: `<p>On considère le patron d'une pyramide régulière à base carrée ci-dessous :</p>
              <div class="svg-row">${svgPyramidNet({ baseLbl: '4 cm', triHLbl: '5 cm', caption: 'Patron de pyramide régulière' })}</div>
              <ol>
                <li>Quelle est l'aire de la <strong>base carrée</strong> ?</li>
                <li>Quelle est l'aire d'<strong>une face latérale triangulaire</strong> ?</li>
                <li>Quelle est l'<strong>aire totale</strong> de carton nécessaire pour fabriquer cette pyramide ?</li>
              </ol>`,
            items: [
              { badge: '1. Base', html: calcLine('A base', '4 × 4', '16 cm²') },
              { badge: '2. 1 triangle', html: calcLine('A tri.', frac('4 × 5', '2'), '10 cm²') },
              { badge: '3. Aire totale', html: calcLine('A totale', '16 + 4 × 10', '56 cm²') }
            ]
          },
          {
            num: 26, title: 'Patron d’une pyramide & Théorème de Pythagore (BO 2026)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Patron d’une pyramide', 'Théorème de Pythagore dans l’espace'],
            hint: `Pour tracer les triangles du patron, il faut connaître la hauteur d'une face latérale <strong>SM</strong> : utilise Pythagore dans le triangle <strong>SHM</strong> rectangle en H (avec HM = côté ÷ 2) !`,
            statement: `<p>On veut construire le patron d'une pyramide régulière à base carrée de côté <strong>6 cm</strong> et de hauteur <strong>SH = 4 cm</strong>. On note <strong>M</strong> le milieu d'un côté du carré de base (donc <strong>HM = 3 cm</strong>).</p>
              <ol>
                <li>En appliquant le théorème de Pythagore dans le triangle SHM rectangle en H, calcule la hauteur <strong>SM</strong> d'une face triangulaire.</li>
                <li>Quelles dimensions auront les 4 triangles isocèles du patron ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Calcul de SM (Pythagore)', calc: `<div class="pyth-redac"><div class="pyth-eq">SM² = SH² + HM² = 4² + 3² = 16 + 9 = 25</div><div class="pyth-eq">SM = ${sqrt('25')} = <span class="ans-value">5 cm</span></div></div>`, response: `La hauteur d'une face triangulaire mesure <strong>5 cm</strong>.` },
              { title: 'Question 2 — Dimensions du patron', response: `Le patron se compose d'un <strong>carré de 6 cm</strong> entouré de <strong>4 triangles isocèles</strong> de base 6 cm et de hauteur <strong>5 cm</strong>.` }
            ],
            generate() {
              const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13]];
              const [hm, sh, sm] = pick(triples);
              const side = 2 * hm;
              return {
                statement: `<p>On veut construire le patron d'une pyramide régulière à base carrée de côté <strong>${side} cm</strong> et de hauteur <strong>SH = ${sh} cm</strong>. On note <strong>M</strong> le milieu d'un côté du carré (donc <strong>HM = ${hm} cm</strong>).</p>
                  <ol>
                    <li>Calcule la hauteur <strong>SM</strong> d'une face triangulaire avec Pythagore.</li>
                    <li>Quelles dimensions auront les 4 triangles isocèles du patron ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Calcul de SM', calc: `<div class="pyth-redac"><div class="pyth-eq">SM² = ${sh}² + ${hm}² = ${sh * sh + hm * hm} ⇒ SM = <span class="ans-value">${sm} cm</span></div></div>`, response: `La hauteur SM vaut <strong>${sm} cm</strong>.` },
                  { title: 'Question 2 — Dimensions du patron', response: `1 carré de <strong>${side} cm</strong> + 4 triangles isocèles de base ${side} cm et hauteur <strong>${sm} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 27, title: "Cherche l'erreur ! (Un patron impossible à fermer)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Condition de fermeture d’un patron'],
            hint: `Imagine que tu plies les deux triangles opposés vers le centre du carré de côté <strong>6 cm</strong> : pour qu'ils se touchent, chaque triangle doit avoir une hauteur <strong>strictement supérieure à 3 cm</strong> !`,
            statement: `<p>Pour fabriquer une pyramide à base carrée de côté <strong>6 cm</strong>, Dylan dessine 4 triangles isocèles de hauteur <strong>2,5 cm</strong> autour du carré. Au moment du pliage, il n'arrive pas à fermer sa pyramide !</p>
              <p>Explique mathématiquement pourquoi ce patron est impossible à fermer.</p>`,
            steps: [
              { title: 'Explication', response: `La demi-largeur du carré vaut <strong>6 ÷ 2 = 3 cm</strong>. Comme les triangles ne mesurent que <strong>2,5 cm</strong> de haut (2,5 &lt; 3), leurs sommets ne peuvent même pas atteindre le centre du carré ! Il faut impérativement une hauteur <strong>strictement supérieure à 3 cm</strong>.` }
            ]
          },
          {
            num: 28, title: 'Patron d’un cône : calculer l’angle au sommet (BO 2026)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Patron d’un cône de révolution', 'Proportionnalité & Simplification par π'],
            hint: `La longueur de l'arc du secteur doit être égale au périmètre du disque de base (<strong>2πr</strong>). Par proportionnalité : <strong>α = (2πr ÷ 2πg) × 360° = (r ÷ g) × 360°</strong> !`,
            statement: `<p>On veut tracer le patron d'un cône de révolution de <strong>rayon r = 2 cm</strong> et de <strong>génératrice g = 6 cm</strong>.</p>
              <div class="svg-row">${svgConeNet({ gLbl: 'g = 6 cm', rLbl: 'r = 2 cm', angLbl: 'α = ?', caption: 'Patron du cône' })}</div>
              <ol>
                <li>Exprime le périmètre de la base (en fonction de π), puis le périmètre du grand cercle complet de rayon g = 6 cm.</li>
                <li>En simplifiant la fraction par π, calcule la mesure de l'<strong>angle au sommet α</strong> du secteur circulaire.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Périmètres (en fonction de π)', calc: `${calcLine('P base', '2 × π × 2', '4π cm')} &nbsp; ${calcLine('P grand cercle', '2 × π × 6', '12π cm')}`, response: `L'arc doit mesurer <strong>4π cm</strong> sur un grand cercle de <strong>12π cm</strong>.` },
              { title: 'Question 2 — Angle au sommet α', calc: calcLine('α', `${frac('4π', '12π')} × 360° = ${frac('1', '3')} × 360°`, '120°'), response: `L'angle au sommet du secteur circulaire mesure exactement <strong>120°</strong>.` }
            ],
            generate() {
              const cases = [[2, 6, 120], [3, 6, 180], [2, 8, 90], [3, 9, 120], [4, 10, 144], [3, 12, 90]];
              const [r, g, a] = pick(cases);
              return {
                statement: `<p>On veut tracer le patron d'un cône de révolution de <strong>rayon r = ${r} cm</strong> et de <strong>génératrice g = ${g} cm</strong>.</p>
                  <div class="svg-row">${svgConeNet({ gLbl: `g = ${g} cm`, rLbl: `r = ${r} cm`, angLbl: 'α = ?', caption: 'Patron du cône' })}</div>
                  <ol>
                    <li>Exprime le périmètre de la base et celui du grand cercle de rayon g = ${g} cm (en fonction de π).</li>
                    <li>Calcule la mesure de l'<strong>angle au sommet α</strong> du secteur circulaire.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Périmètres', calc: `${calcLine('P base', `2 × π × ${r}`, `${2 * r}π cm`)} &nbsp; ${calcLine('P grand cercle', `2 × π × ${g}`, `${2 * g}π cm`)}`, response: `Arc = <strong>${2 * r}π cm</strong> ; Grand cercle = <strong>${2 * g}π cm</strong>.` },
                  { title: 'Question 2 — Angle au sommet α', calc: calcLine('α', `${frac(`${2 * r}π`, `${2 * g}π`)} × 360° = ${frac(String(r), String(g))} × 360°`, `${a}°`), response: `L'angle au sommet vaut <strong>${a}°</strong>.` }
                ]
              };
            }
          },
          {
            num: 29, title: 'Retrouver le rayon de la base à partir du patron du cône', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Patron d’un cône de révolution', 'Problème inverse'],
            hint: `Un angle de <strong>120°</strong> représente <strong>${frac('120', '360')} = ${frac('1', '3')}</strong> du grand cercle !`,
            statement: `<p>Un patron de cône est constitué d'un secteur circulaire de <strong>rayon g = 9 cm</strong> et d'<strong>angle α = 120°</strong>.</p>
              <p>Quel doit être le <strong>rayon r</strong> du disque de base pour que le patron se ferme parfaitement ?</p>`,
            steps: [
              { title: 'Calcul du rayon r de la base', calc: calcLine('r', `g × ${frac('α', '360°')} = 9 × ${frac('120', '360')} = 9 × ${frac('1', '3')}`, '3 cm'), response: `Le disque de base doit avoir un rayon de <strong>3 cm</strong>.` }
            ]
          },
          {
            num: 30, title: 'Défi : Fabriquer un chapeau de fête conique', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Pythagore + Patron de cône'],
            hint: `1) Calcule la génératrice <strong>g</strong> avec Pythagore (r = 9 cm, h = 12 cm).<br>2) Calcule l'angle <strong>α = (r ÷ g) × 360°</strong> !`,
            statement: `<p>Pour un anniversaire, on veut découper dans du carton le patron d'un chapeau conique (sans fond) de <strong>rayon r = 9 cm</strong> et de <strong>hauteur h = 12 cm</strong>.</p>
              <ol>
                <li>Calcule la longueur de la génératrice <strong>g</strong> (le rayon du secteur à tracer au compas).</li>
                <li>Calcule l'<strong>angle au sommet α</strong> du secteur circulaire à découper.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Génératrice g (Pythagore)', calc: `<div class="pyth-redac"><div class="pyth-eq">g² = 12² + 9² = 144 + 81 = 225 ⇒ g = ${sqrt('225')} = <span class="ans-value">15 cm</span></div></div>`, response: `Il faut régler le compas sur un rayon de <strong>15 cm</strong>.` },
              { title: 'Question 2 — Angle au sommet α', calc: calcLine('α', `${frac('9', '15')} × 360° = ${frac('3', '5')} × 360°`, '216°'), response: `L'angle du secteur circulaire à découper mesure <strong>216°</strong>.` }
            ]
          }
        ]
      }
    ]
  });
})();
