/* ==========================================================================
 * CHAPITRE 12 : TRANSLATION & ROTATION (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  // Générateur SVG d'un quadrillage avec points nommés et flèche de translation optionnelle
  function svgGrid({
    cols = 8, rows = 5,
    points = [], // [{ x, y, label, color }]
    arrow = null, // { x1, y1, x2, y2, label }
    poly = null, // [{ x, y }, ...]
    caption = ''
  }) {
    const step = 28;
    const pad = 22;
    const W = cols * step + pad * 2;
    const H = rows * step + pad * 2;

    let gridSvg = '';
    for (let c = 0; c <= cols; c++) {
      const x = pad + c * step;
      gridSvg += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${pad + rows * step}" stroke="#cbd5e1" stroke-width="1"/>`;
    }
    for (let r = 0; r <= rows; r++) {
      const y = pad + r * step;
      gridSvg += `<line x1="${pad}" y1="${y}" x2="${pad + cols * step}" y2="${y}" stroke="#cbd5e1" stroke-width="1"/>`;
    }

    let polySvg = '';
    if (poly && poly.length >= 3) {
      const pts = poly.map(p => `${pad + p.x * step},${pad + p.y * step}`).join(' ');
      polySvg = `<polygon points="${pts}" fill="rgba(79,70,229,0.14)" stroke="#4f46e5" stroke-width="2" stroke-linejoin="round"/>`;
    }

    let arrowSvg = '';
    if (arrow) {
      const x1 = pad + arrow.x1 * step, y1 = pad + arrow.y1 * step;
      const x2 = pad + arrow.x2 * step, y2 = pad + arrow.y2 * step;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = 9;
      const ax1 = x2 - head * Math.cos(angle - Math.PI / 6);
      const ay1 = y2 - head * Math.sin(angle - Math.PI / 6);
      const ax2 = x2 - head * Math.cos(angle + Math.PI / 6);
      const ay2 = y2 - head * Math.sin(angle + Math.PI / 6);
      arrowSvg = `
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/>
        <polygon points="${x2},${y2} ${ax1.toFixed(1)},${ay1.toFixed(1)} ${ax2.toFixed(1)},${ay2.toFixed(1)}" fill="#dc2626"/>
        ${arrow.label ? `<text x="${((x1 + x2) / 2).toFixed(1)}" y="${((y1 + y2) / 2 - 8).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#dc2626">${arrow.label}</text>` : ''}`;
    }

    let ptsSvg = '';
    points.forEach(p => {
      const cx = pad + p.x * step;
      const cy = pad + p.y * step;
      const col = p.color || '#0f172a';
      const dy = p.dy !== undefined ? p.dy : -8;
      const dx = p.dx !== undefined ? p.dx : 0;
      ptsSvg += `<circle cx="${cx}" cy="${cy}" r="3.8" fill="${col}"/>`;
      ptsSvg += `<text x="${cx + dx}" y="${cy + dy}" text-anchor="middle" font-size="12" font-weight="800" fill="${col}">${p.label}</text>`;
    });

    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${Math.min(W, 290)}" height="${Math.round(H * Math.min(W, 290) / W)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Quadrillage'}">
          <rect x="${pad}" y="${pad}" width="${cols * step}" height="${rows * step}" fill="#ffffff" stroke="#94a3b8" stroke-width="1.3"/>
          ${gridSvg}
          ${polySvg}
          ${arrowSvg}
          ${ptsSvg}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur SVG d'une rosace / hexagone régulier de centre O pour les rotations
  function svgHexWheel({ caption = 'Hexagone régulier ABCDEF de centre O' }) {
    const cx = 105, cy = 90, r = 68;
    const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
    // A en haut (-90°), sens horaire : +60° à chaque sommet
    const pts = labels.map((lbl, i) => {
      const a = ((-90 + i * 60) * Math.PI) / 180;
      return {
        lbl,
        x: cx + r * Math.cos(a),
        y: cy + r * Math.sin(a),
        tx: cx + (r + 14) * Math.cos(a),
        ty: cy + (r + 14) * Math.sin(a) + 4
      };
    });
    const polyStr = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const spokes = pts.map(p => `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="3,3"/>`).join('');
    const texts = pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="#1e293b"/><text x="${p.tx.toFixed(1)}" y="${p.ty.toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">${p.lbl}</text>`).join('');
    return `
      <div class="svg-box">
        <svg viewBox="0 0 210 180" width="205" height="175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}">
          <polygon points="${polyStr}" fill="rgba(79,70,229,0.10)" stroke="#1e293b" stroke-width="2.1"/>
          ${spokes}
          <circle cx="${cx}" cy="${cy}" r="3.5" fill="#dc2626"/>
          <text x="${cx - 10}" y="${cy + 14}" font-size="12" font-weight="800" fill="#dc2626">O</text>
          ${texts}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'transformations',
    tag: 'Chapitre 12',
    title: 'Translation & Rotation',
    fullTitle: 'Chapitre 12 : Translation & Rotation',
    description: '4 feuilles • 24 exercices avec quadrillages SVG : Translation, Rotation, Propriétés de conservation, Frises & Pavages.',
    pronoteChapter: 'Espace et géométrie — Transformations du plan (translation et rotation)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Translation : glissement rectiligne défini par une direction, un sens et une longueur (sans tourner ni déformer la figure)."];
      if (notionsArr.some(n => n.toLowerCase().includes('rotation'))) {
        lines.push("• Rotation : pivotement autour d'un centre O selon un angle donné et un sens (horaire ou antihoraire).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('conservation') || n.toLowerCase().includes('longueur') || n.toLowerCase().includes('aire'))) {
        lines.push("• Conservation : la translation et la rotation conservent les longueurs, l'alignement, le parallélisme, les angles et les aires.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('frise') || n.toLowerCase().includes('pavage'))) {
        lines.push("• Frises et pavages : motifs répétés par translations (et parfois rotations ou symétries).");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>➡️ 1. La translation (Glissement)</h3>
          <p style="margin:0;">Une <strong>translation</strong> fait glisser une figure en ligne droite (sans la tourner), définie par une <strong>direction</strong>, un <strong>sens</strong> (de A vers B) et une <strong>longueur</strong> (AB).</p>
          <div class="method-formula" style="font-size:0.89rem;">M' image de M par la translation A → B ⇔ <strong>ABM'M est un parallélogramme</strong></div>
          <div class="method-example"><strong>💡 Exemple sur quadrillage :</strong> De A vers B : « 4 carreaux à droite, 2 vers le haut » → chaque sommet glisse de (+4 ; +2).</div>
        </div>

        <div class="method-card">
          <h3>🔄 2. La rotation (Pivotement)</h3>
          <p style="margin:0;">Fait tourner une figure autour d'un <strong>centre O</strong> selon un <strong>angle</strong> et un <strong>sens</strong> : <strong>horaire (↻)</strong> ou <strong>antihoraire (↺)</strong>.</p>
          <div class="method-formula" style="font-size:0.89rem;">OM' = OM &nbsp;et&nbsp; angle MOM' = angle de rotation</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Sur une horloge, passer de 12 h à 3 h est une rotation de centre O, d'angle <strong>90°</strong>, sens <strong>horaire (↻)</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🛡️ 3. Propriétés de conservation</h3>
          <p style="margin:0;">Translation et rotation produisent une figure <strong>superposable</strong>. Elles conservent :</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>les <strong>longueurs</strong>, <strong>périmètres</strong> et <strong>aires</strong> ;</li>
            <li>l'<strong>alignement</strong>, le <strong>parallélisme</strong> et les <strong>angles</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> L'image d'un carré de côté 4 cm (aire 16 cm²) par translation est un carré de côté <strong>4 cm</strong> et d'aire <strong>16 cm²</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🧩 4. Cas particuliers &amp; Frises / Pavages</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li>Rotation de <strong>180°</strong> = <strong>symétrie centrale</strong> (demi-tour).</li>
            <li>Polygone régulier à <em>n</em> côtés : angle au centre = <strong>360° ÷ n</strong>.</li>
            <li>Une <strong>frise</strong> répète un motif par <strong>translation</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Dans un hexagone régulier (6 côtés), l'angle au centre vaut 360° ÷ 6 = <strong>60°</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashTransGrid() {
        const dx = pick([2, 3, 4, -2, -3]);
        const dy = pick([1, 2, 3, -1, -2]);
        const dirX = dx > 0 ? `${dx} carreaux vers la droite` : `${Math.abs(dx)} carreaux vers la gauche`;
        const dirY = dy > 0 ? `${dy} carreaux vers le haut` : `${Math.abs(dy)} carreaux vers le bas`;
        const x0 = 4, y0 = 4;
        return {
          category: 'Translation sur quadrillage',
          question: `Une translation déplace un point de <strong>${dirX}</strong> et <strong>${dirY}</strong>.<br>Si le point M est en <strong>(${x0} ; ${y0})</strong>, quelles sont les coordonnées de son image M' ?`,
          answer: `(${x0 + dx} ; ${y0 + dy})`,
          detail: `Abscisse : ${x0} ${dx >= 0 ? `+ ${dx}` : `− ${Math.abs(dx)}`} = ${x0 + dx} • Ordonnée : ${y0} ${dy >= 0 ? `+ ${dy}` : `− ${Math.abs(dy)}`} = ${y0 + dy}.`
        };
      },
      function flashPolyAngle() {
        const shapes = [
          { name: 'triangle équilatéral (3 côtés)', n: 3, ang: 120 },
          { name: 'carré (4 côtés)', n: 4, ang: 90 },
          { name: 'pentagone régulier (5 côtés)', n: 5, ang: 72 },
          { name: 'hexagone régulier (6 côtés)', n: 6, ang: 60 },
          { name: 'octogone régulier (8 côtés)', n: 8, ang: 45 }
        ];
        const s = pick(shapes);
        return {
          category: 'Angle de rotation',
          question: `Dans un <strong>${s.name}</strong> de centre O, quel est l'angle de rotation permettant de passer d'un sommet au sommet voisin ?`,
          answer: `${s.ang}°`,
          detail: `${frac('360°', String(s.n))} = ${s.ang}°`
        };
      },
      function flashConservation() {
        const area = pick([12, 18, 24, 30, 45]);
        const angle = pick([35, 48, 62, 75, 110]);
        if (Math.random() < 0.5) {
          return {
            category: 'Propriété de conservation',
            question: `Un triangle a une aire de <strong>${area} cm²</strong>. On construit son image par une rotation de 90°.<br>Quelle est l'aire du triangle image ?`,
            answer: `${area} cm²`,
            detail: `La rotation conserve les aires : l'aire reste ${area} cm².`
          };
        }
        return {
          category: 'Propriété de conservation',
          question: `Un angle mesure <strong>${angle}°</strong>. On construit son image par une translation.<br>Quelle est la mesure de l'angle image ?`,
          answer: `${angle}°`,
          detail: `La translation conserve les mesures d'angles : l'angle mesure toujours ${angle}°.`
        };
      },
      function flashRot180() {
        return {
          category: 'Rotation particulière',
          question: `À quelle transformation vue en 5<sup>e</sup> correspond une <strong>rotation de centre O et d'angle 180°</strong> ?`,
          answer: `La symétrie centrale de centre O`,
          detail: `Un demi-tour (180°) autour de O est exactement la symétrie centrale de centre O.`
        };
      },
      function flashClock() {
        const mins = pick([5, 10, 15, 20, 30]);
        const deg = mins * 6;
        return {
          category: 'Rotation & Horloge',
          question: `De quel angle tourne la grande aiguille d'une horloge en <strong>${mins} minutes</strong> ?`,
          answer: `${deg}° (sens horaire)`,
          detail: `En 60 min → 360°, donc 1 min → 6° ; ${mins} × 6° = ${deg}°.`
        };
      }
      ,
      function flashTransCoord() {
        const x = randInt(-4, 5), y = randInt(-3, 5);
        const dx = pick([-3, -2, 2, 3, 4]), dy = pick([-3, -2, 2, 3]);
        const fmtN = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
        return {
          category: 'Translation & Coordonnées',
          question: `Un point A(${fmtN(x)} ; ${fmtN(y)}) subit la translation de déplacement <strong>(${dx > 0 ? '+' + dx : fmtN(dx)} ; ${dy > 0 ? '+' + dy : fmtN(dy)})</strong>.<br>Quelles sont les coordonnées de son image A' ?`,
          answer: `(${fmtN(x + dx)} ; ${fmtN(y + dy)})`,
          detail: `x' = ${fmtN(x)} ${dx > 0 ? '+' : '−'} ${Math.abs(dx)} = ${fmtN(x + dx)} et y' = ${fmtN(y)} ${dy > 0 ? '+' : '−'} ${Math.abs(dy)} = ${fmtN(y + dy)}.`
        };
      },
      function flashRotConservation() {
        const area = pick([12, 18, 24, 30, 36]);
        return {
          category: 'Propriétés de conservation',
          question: `Un triangle a une aire de <strong>${area} cm²</strong>. On construit son image par une <strong>rotation de 90°</strong>.<br>Quelle est l'aire du triangle image ?`,
          answer: `${area} cm²`,
          detail: `La rotation (comme la translation) conserve les longueurs, les angles et les aires.`
        };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : COMPRENDRE ET UTILISER LA TRANSLATION
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Comprendre et utiliser la translation',
        exercises: [
          {
            num: 1, title: 'Lire une translation sur quadrillage', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Translation sur quadrillage', 'Déplacement horizontal et vertical'],
            hint: `Compte de combien de carreaux la flèche rouge se déplace <strong>horizontalement</strong> (droite/gauche) puis <strong>verticalement</strong> (haut/bas).`,
            statement: `<p>Sur le quadrillage ci-dessous, la flèche rouge représente la translation qui transforme <strong>A en B</strong> :</p>
              <div class="svg-row">${svgGrid({
                cols: 7, rows: 4,
                arrow: { x1: 1, y1: 3, x2: 4, y2: 1, label: '' },
                points: [
                  { x: 1, y: 3, label: 'A', color: '#dc2626', dy: 14 },
                  { x: 4, y: 1, label: 'B', color: '#dc2626', dy: -8 },
                  { x: 2, y: 3, label: 'C', color: '#0f172a', dy: 14 },
                  { x: 5, y: 1, label: 'D', color: '#15803d', dy: -8 },
                  { x: 3, y: 2, label: 'E', color: '#0f172a', dy: 14 },
                  { x: 6, y: 0, label: 'F', color: '#15803d', dy: 14 }
                ],
                caption: 'Translation de A vers B'
              })}</div>
              <ol>
                <li>Décris le déplacement de A vers B en carreaux (droite/gauche et haut/bas).</li>
                <li>Quelle est l'image du point <strong>C</strong> par cette translation ?</li>
                <li>Quelle est l'image du point <strong>E</strong> par cette translation ?</li>
              </ol>`,
            items: [
              { badge: '1. Déplacement', html: `<span class="ans-value">3 carreaux à droite et 2 carreaux vers le haut</span>` },
              { badge: '2. Image de C', html: `C → <span class="ans-value">D</span>` },
              { badge: '3. Image de E', html: `E → <span class="ans-value">F</span>` }
            ],
            generate() {
              const dx = randInt(2, 4), dy = randInt(1, 2);
              return {
                statement: `<p>Sur le quadrillage ci-dessous, la flèche rouge représente la translation qui transforme <strong>A en B</strong> :</p>
                  <div class="svg-row">${svgGrid({
                    cols: 7, rows: 4,
                    arrow: { x1: 1, y1: 3, x2: 1 + dx, y2: 3 - dy, label: '' },
                    points: [
                      { x: 1, y: 3, label: 'A', color: '#dc2626', dy: 14 },
                      { x: 1 + dx, y: 3 - dy, label: 'B', color: '#dc2626', dy: -8 },
                      { x: 2, y: 3, label: 'C', color: '#0f172a', dy: 14 },
                      { x: 2 + dx, y: 3 - dy, label: 'D', color: '#15803d', dy: -8 },
                      { x: 3, y: 2, label: 'E', color: '#0f172a', dy: 14 },
                      { x: 3 + dx, y: 2 - dy, label: 'F', color: '#15803d', dy: -8 }
                    ],
                    caption: 'Translation de A vers B'
                  })}</div>
                  <ol>
                    <li>Décris le déplacement de A vers B en carreaux (droite/gauche et haut/bas).</li>
                    <li>Quelle est l'image du point <strong>C</strong> par cette translation ?</li>
                    <li>Quelle est l'image du point <strong>E</strong> par cette translation ?</li>
                  </ol>`,
                items: [
                  { badge: '1. Déplacement', html: `<span class="ans-value">${dx} carreaux à droite et ${dy} carreau${dy > 1 ? 'x' : ''} vers le haut</span>` },
                  { badge: '2. Image de C', html: `C → <span class="ans-value">D</span>` },
                  { badge: '3. Image de E', html: `E → <span class="ans-value">F</span>` }
                ]
              };
            }
          },
          {
            num: 2, title: 'Images des sommets d’un triangle par translation', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Image d’une figure par translation', 'Quadrillage'],
            hint: `Applique exactement le même décalage (+4 carreaux à droite, +1 carreau vers le haut) à chacun des trois sommets.`,
            statement: `<p>Le triangle <strong>A'B'C'</strong> est l'image du triangle <strong>ABC</strong> par la translation qui déplace chaque point de <strong>4 carreaux vers la droite et 1 carreau vers le haut</strong>.</p>
              <p>On donne les coordonnées sur quadrillage : <strong>A(1 ; 2)</strong>, <strong>B(3 ; 1)</strong> et <strong>C(2 ; 4)</strong>.</p>
              <p>Donne les coordonnées des trois sommets images <strong>A'</strong>, <strong>B'</strong> et <strong>C'</strong>.</p>`,
            items: [
              { badge: "A'", html: calcLine("A'", '(1 + 4 ; 2 + 1)', '(5 ; 3)') },
              { badge: "B'", html: calcLine("B'", '(3 + 4 ; 1 + 1)', '(7 ; 2)') },
              { badge: "C'", html: calcLine("C'", '(2 + 4 ; 4 + 1)', '(6 ; 5)') }
            ],
            generate() {
              const dx = randInt(2, 5), dy = pick([-2, -1, 1, 2, 3]);
              const pts = [
                { name: 'A', x: randInt(2, 4), y: randInt(3, 5) },
                { name: 'B', x: randInt(4, 6), y: randInt(2, 4) },
                { name: 'C', x: randInt(2, 5), y: randInt(4, 6) }
              ];
              const dirY = dy > 0 ? `${dy} carreau${dy > 1 ? 'x' : ''} vers le haut` : `${Math.abs(dy)} carreau${Math.abs(dy) > 1 ? 'x' : ''} vers le bas`;
              return {
                statement: `<p>Le triangle <strong>A'B'C'</strong> est l'image du triangle <strong>ABC</strong> par la translation de <strong>${dx} carreaux vers la droite et ${dirY}</strong>.</p>
                  <p>On donne : <strong>A(${pts[0].x} ; ${pts[0].y})</strong>, <strong>B(${pts[1].x} ; ${pts[1].y})</strong> et <strong>C(${pts[2].x} ; ${pts[2].y})</strong>.</p>
                  <p>Donne les coordonnées des trois sommets images <strong>A'</strong>, <strong>B'</strong> et <strong>C'</strong>.</p>`,
                items: pts.map(p => ({
                  badge: `${p.name}'`,
                  html: calcLine(`${p.name}'`, `(${p.x} + ${dx} ; ${p.y} ${dy >= 0 ? `+ ${dy}` : `− ${Math.abs(dy)}`})`, `(${p.x + dx} ; ${p.y + dy})`)
                }))
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Les 3 critères d'une translation)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Direction, sens et longueur'],
            hint: `Pour que deux translations soient identiques, il faut la <strong>même direction</strong>, le <strong>même sens</strong> ET la <strong>même longueur</strong> !`,
            statement: `<p>Trois élèves décrivent la translation qui transforme A en B :</p>
              <ul>
                <li><strong>Nolan</strong> dit : « C'est la même translation que celle qui transforme B en A. »</li>
                <li><strong>Sarah</strong> dit : « Elle a la même direction que la droite (AB), le sens de A vers B et la longueur AB. »</li>
                <li><strong>Kylian</strong> dit : « Elle fait tourner la figure autour de A. »</li>
              </ul>
              <ol>
                <li>Quel élève a donné la bonne définition ?</li>
                <li>Explique l'erreur des deux autres élèves.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Bonne réponse', response: `C'est <strong>Sarah</strong> qui a donné la définition exacte (direction, sens et longueur).` },
              { title: 'Question 2 — Analyse des 2 erreurs', response: `<strong>Nolan</strong> confond les deux sens opposés (de B vers A est la translation réciproque).<br><strong>Kylian</strong> confond la translation (glissement rectiligne) avec la <strong>rotation</strong> (pivotement).` }
            ]
          },
          {
            num: 4, title: 'Lien entre translation et parallélogramme', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Translation et parallélogramme', 'Propriétés du parallélogramme'],
            hint: `Si M' est l'image de M par la translation qui transforme A en B, alors les segments [AB] et [MM'] sont <strong>parallèles et de même longueur</strong>.`,
            statement: `<p>On considère deux points A et B distants de <strong>6 cm</strong>, et un point M n'appartenant pas à la droite (AB). On construit le point <strong>M'</strong>, image de M par la translation qui transforme A en B.</p>
              <ol>
                <li>Quelle est la nature du quadrilatère <strong>ABM'M</strong> ? Justifie.</li>
                <li>Quelle est la longueur du segment <strong>[MM']</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Nature de ABM’M', response: `Par définition de la translation qui transforme A en B, les droites (AB) et (MM') sont parallèles et AB = MM', donc <strong>ABM'M est un parallélogramme</strong>.` },
              { title: 'Question 2 — Longueur MM’', calc: calcLine("MM'", 'AB', '6 cm'), response: `Le segment [MM'] mesure <strong>6 cm</strong>.` }
            ],
            generate() {
              const ab = pick([4.5, 5, 6, 7.5, 8, 9]);
              return {
                statement: `<p>On considère deux points A et B distants de <strong>${fmtFr(ab)} cm</strong>, et un point M n'appartenant pas à la droite (AB). On construit le point <strong>M'</strong>, image de M par la translation qui transforme A en B.</p>
                  <ol>
                    <li>Quelle est la nature du quadrilatère <strong>ABM'M</strong> ? Justifie.</li>
                    <li>Quelle est la longueur du segment <strong>[MM']</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Nature de ABM’M', response: `Par définition de la translation qui transforme A en B, les droites (AB) et (MM') sont parallèles et AB = MM', donc <strong>ABM'M est un parallélogramme</strong>.` },
                  { title: 'Question 2 — Longueur MM’', calc: calcLine("MM'", 'AB', `${fmtFr(ab)} cm`), response: `Le segment [MM'] mesure <strong>${fmtFr(ab)} cm</strong>.` }
                ]
              };
            }
          },
          {
            num: 5, title: 'Enchaîner deux translations successives', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Composition de translations', 'Quadrillage'],
            hint: `Additionne les déplacements horizontaux ensemble et les déplacements verticaux ensemble !`,
            statement: `<p>Un pion est placé sur un quadrillage. On lui applique une <strong>1<sup>re</sup> translation</strong> de <em>3 carreaux à droite et 2 carreaux vers le haut</em>, puis une <strong>2<sup>e</sup> translation</strong> de <em>2 carreaux à droite et 4 carreaux vers le bas</em>.</p>
              <ol>
                <li>Par quelle <strong>unique translation</strong> peut-on remplacer ces deux déplacements successifs ?</li>
                <li>Si le pion part du point <strong>P(1 ; 5)</strong>, quelles sont les coordonnées de sa position finale <strong>P''</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Translation résultante', response: `Horizontalement : 3 + 2 = <strong>5 carreaux à droite</strong>.<br>Verticalement : 2 − 4 = −2, soit <strong>2 carreaux vers le bas</strong>.` },
              { title: 'Question 2 — Position finale P’’', calc: calcLine("P''", '(1 + 5 ; 5 − 2)', '(6 ; 3)'), response: `Le pion arrive au point <strong>P''(6 ; 3)</strong>.` }
            ],
            generate() {
              const dx1 = randInt(2, 5), dy1 = randInt(1, 4);
              const dx2 = randInt(1, 4), dy2 = -randInt(2, 5);
              const dx = dx1 + dx2, dy = dy1 + dy2;
              const px = randInt(1, 4), py = randInt(4, 8);
              const vDir = dy >= 0 ? `${dy} carreau${dy > 1 ? 'x' : ''} vers le haut` : `${Math.abs(dy)} carreau${Math.abs(dy) > 1 ? 'x' : ''} vers le bas`;
              return {
                statement: `<p>Un pion est placé sur un quadrillage. On lui applique une <strong>1<sup>re</sup> translation</strong> de <em>${dx1} carreaux à droite et ${dy1} carreau${dy1 > 1 ? 'x' : ''} vers le haut</em>, puis une <strong>2<sup>e</sup> translation</strong> de <em>${dx2} carreau${dx2 > 1 ? 'x' : ''} à droite et ${Math.abs(dy2)} carreaux vers le bas</em>.</p>
                  <ol>
                    <li>Par quelle <strong>unique translation</strong> peut-on remplacer ces deux déplacements successifs ?</li>
                    <li>Si le pion part du point <strong>P(${px} ; ${py})</strong>, quelles sont les coordonnées de sa position finale <strong>P''</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Translation résultante', response: `Horizontalement : ${dx1} + ${dx2} = <strong>${dx} carreaux à droite</strong>.<br>Verticalement : ${dy1} − ${Math.abs(dy2)} = ${dy < 0 ? `−${Math.abs(dy)}` : dy}, soit <strong>${vDir}</strong>.` },
                  { title: 'Question 2 — Position finale P’’', calc: calcLine("P''", `(${px} + ${dx} ; ${py} ${dy < 0 ? `− ${Math.abs(dy)}` : `+ ${dy}`})`, `(${px + dx} ; ${py + dy})`), response: `Le pion arrive au point <strong>P''(${px + dx} ; ${py + dy})</strong>.` }
                ]
              };
            }
          },
          {
            num: 6, title: 'Programme Scratch & Translation', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Algorithmique & Scratch', 'Translation dans le plan repéré'],
            hint: `Dans Scratch, « ajouter 50 à x » déplace le lutin de 50 pixels vers la droite, et « ajouter −30 à y » le déplace de 30 pixels vers le bas.`,
            statement: `<p>Dans un script Scratch, un lutin situé au point de départ <strong>(−40 ; 60)</strong> exécute deux fois de suite le bloc suivant :</p>
              <div class="calc-formula-block" style="background:var(--indigo-50); padding:10px 14px; border-radius:8px; border:1px solid #c7d2fe;">
                <strong>ajouter 50 à x</strong> &nbsp;•&nbsp; <strong>ajouter −30 à y</strong>
              </div>
              <ol>
                <li>Quelles sont les coordonnées du lutin après la 1<sup>re</sup> exécution ?</li>
                <li>Quelles sont ses coordonnées finales après la 2<sup>e</sup> exécution ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Après 1 translation', calc: calcLine('Position 1', '(−40 + 50 ; 60 − 30)', '(10 ; 30)'), response: `Après la 1<sup>re</sup> exécution, le lutin est en <strong>(10 ; 30)</strong>.` },
              { title: 'Question 2 — Après 2 translations', calc: calcLine('Position 2', '(10 + 50 ; 30 − 30)', '(60 ; 0)'), response: `Après la 2<sup>e</sup> exécution, le lutin est en <strong>(60 ; 0)</strong>.` }
            ],
            generate() {
              const x0 = pick([-60, -40, -20, 10]), y0 = pick([40, 60, 80]);
              const dx = pick([30, 40, 50, 60]), dy = -pick([20, 25, 30]);
              const x1 = x0 + dx, y1 = y0 + dy;
              const x2 = x1 + dx, y2 = y1 + dy;
              const fmtN = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
              return {
                hint: `Dans Scratch, « ajouter ${dx} à x » déplace le lutin de ${dx} pixels vers la droite, et « ajouter −${Math.abs(dy)} à y » le déplace de ${Math.abs(dy)} pixels vers le bas.`,
                statement: `<p>Dans un script Scratch, un lutin situé au point de départ <strong>(${fmtN(x0)} ; ${fmtN(y0)})</strong> exécute deux fois de suite le bloc suivant :</p>
                  <div class="calc-formula-block" style="background:var(--indigo-50); padding:10px 14px; border-radius:8px; border:1px solid #c7d2fe;">
                    <strong>ajouter ${dx} à x</strong> &nbsp;•&nbsp; <strong>ajouter −${Math.abs(dy)} à y</strong>
                  </div>
                  <ol>
                    <li>Quelles sont les coordonnées du lutin après la 1<sup>re</sup> exécution ?</li>
                    <li>Quelles sont ses coordonnées finales après la 2<sup>e</sup> exécution ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Après 1 translation', calc: calcLine('Position 1', `(${fmtN(x0)} + ${dx} ; ${fmtN(y0)} − ${Math.abs(dy)})`, `(${fmtN(x1)} ; ${fmtN(y1)})`), response: `Après la 1<sup>re</sup> exécution, le lutin est en <strong>(${fmtN(x1)} ; ${fmtN(y1)})</strong>.` },
                  { title: 'Question 2 — Après 2 translations', calc: calcLine('Position 2', `(${fmtN(x1)} + ${dx} ; ${fmtN(y1)} − ${Math.abs(dy)})`, `(${fmtN(x2)} ; ${fmtN(y2)})`), response: `Après la 2<sup>e</sup> exécution, le lutin est en <strong>(${fmtN(x2)} ; ${fmtN(y2)})</strong>.` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : COMPRENDRE ET UTILISER LA ROTATION
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Comprendre et utiliser la rotation',
        exercises: [
          {
            num: 7, title: 'Rotations dans un hexagone régulier (Angles multiples de 60°)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Rotation de centre O', 'Sens horaire et antihoraire'],
            hint: `Dans cet hexagone régulier de centre O, passer d'un sommet au sommet voisin correspond à une rotation de <strong>360° ÷ 6 = 60°</strong> !`,
            statement: `<p>ABCDEF est un <strong>hexagone régulier de centre O</strong> (chaque secteur mesure <strong>60°</strong>) :</p>
              <div class="svg-row">${svgHexWheel({})}</div>
              <p>Donne l'image du point <strong>A</strong> par chacune des rotations de centre <strong>O</strong> suivantes :</p>
              <ol>
                <li>Angle <strong>60°</strong> dans le <strong>sens horaire</strong> (sens des aiguilles d'une montre) ;</li>
                <li>Angle <strong>120°</strong> dans le <strong>sens horaire</strong> ;</li>
                <li>Angle <strong>60°</strong> dans le <strong>sens antihoraire</strong> ;</li>
                <li>Angle <strong>180°</strong> dans le <strong>sens horaire</strong>.</li>
              </ol>`,
            items: [
              { badge: '1. 60° horaire', html: `A → <span class="ans-value">B</span>` },
              { badge: '2. 120° horaire', html: `A → <span class="ans-value">C</span> (2 × 60°)` },
              { badge: '3. 60° antihoraire', html: `A → <span class="ans-value">F</span>` },
              { badge: '4. 180° horaire', html: `A → <span class="ans-value">D</span> (symétrique par rapport à O)` }
            ]
          },
          {
            num: 8, title: 'Rotation de 90° sur quadrillage', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Rotation d’angle 90°', 'Quadrillage'],
            hint: `Relie le point au centre O, puis fais tourner ce segment d'un <strong>quart de tour (90°)</strong> en gardant la même longueur !`,
            statement: `<p>Sur le quadrillage ci-dessous de centre <strong>O(3 ; 2)</strong>, on place <strong>A(5 ; 2)</strong> (2 carreaux à droite de O) et <strong>B(3 ; 0)</strong> (2 carreaux au-dessus de O).</p>
              <div class="svg-row">${svgGrid({
                cols: 6, rows: 4,
                points: [
                  { x: 3, y: 2, label: 'O', color: '#dc2626', dy: 14 },
                  { x: 5, y: 2, label: 'A', color: '#4338ca', dy: -8 },
                  { x: 3, y: 0, label: 'B', color: '#15803d', dy: -8 },
                  { x: 3, y: 4, label: 'C', color: '#0f172a', dy: 14 },
                  { x: 1, y: 2, label: 'D', color: '#0f172a', dy: -8 }
                ],
                caption: 'Quart de tour autour de O'
              })}</div>
              <ol>
                <li>Quelle est l'image de <strong>A</strong> par la rotation de centre O et d'angle <strong>90° dans le sens antihoraire</strong> ?</li>
                <li>Quelle est l'image de <strong>A</strong> par la rotation de centre O et d'angle <strong>90° dans le sens horaire</strong> ?</li>
                <li>Quelle est l'image de <strong>A</strong> par la rotation de centre O et d'angle <strong>180°</strong> ?</li>
              </ol>`,
            items: [
              { badge: '1. 90° antihoraire', html: `A → <span class="ans-value">B</span>` },
              { badge: '2. 90° horaire', html: `A → <span class="ans-value">C</span>` },
              { badge: '3. 180°', html: `A → <span class="ans-value">D</span>` }
            ]
          },
          {
            num: 9, title: "Cherche l'erreur ! (Centre et sens de rotation)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Paramètres d’une rotation'],
            hint: `Pour définir complètement une rotation, il faut <strong>3 informations</strong> : le centre, l'angle ET le sens !`,
            statement: `<p>Un professeur demande : « Définis la rotation qui transforme le sommet B en sommet A dans l'hexagone régulier ABCDEF de centre O. »</p>
              <ul>
                <li><strong>Jade</strong> répond : « C'est une rotation d'angle 60°. »</li>
                <li><strong>Enzo</strong> répond : « C'est la rotation de centre O, d'angle 60° dans le sens horaire. »</li>
              </ul>
              <ol>
                <li>Pourquoi la réponse de Jade est-elle incomplète ?</li>
                <li>Pourquoi la réponse d'Enzo est-elle fausse ? Corrige-la.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Réponse incomplète de Jade', response: `Jade a oublié de préciser le <strong>centre (O)</strong> et le <strong>sens</strong> de la rotation.` },
              { title: 'Question 2 — Correction d’Enzo', response: `Dans l'hexagone, passer de B à A va dans le <strong>sens antihoraire</strong> : c'est la rotation de <strong>centre O, d'angle 60° dans le sens antihoraire</strong>.` }
            ]
          },
          {
            num: 10, title: 'La grande roue de la fête foraine', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Rotation', 'Partage d’un cercle en parts égales'],
            hint: `Un tour complet = <strong>360°</strong>. Divise 360° par le nombre de nacelles (12) !`,
            statement: `<p>Une grande roue possède <strong>12 nacelles</strong> régulièrement espacées autour de son axe central O, numérotées de 1 à 12 dans le sens horaire.</p>
              <ol>
                <li>De quel angle tourne la roue lorsqu'une nacelle avance d'<strong>1 cran</strong> ?</li>
                <li>La nacelle n°1 est tout en haut. Quelle nacelle prend sa place après une rotation de <strong>150° dans le sens antihoraire</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Angle entre deux nacelles', calc: calcLine('Angle', frac('360°', '12'), '30°'), response: `Chaque cran correspond à une rotation de <strong>30°</strong>.` },
              { title: 'Question 2 — Après 150° antihoraire', calc: calcLine('Crans', frac('150°', '30°'), '5 crans'), response: `En tournant de 5 crans dans le sens antihoraire, c'est la <strong>nacelle n°6</strong> qui arrive tout en haut !` }
            ],
            generate() {
              const n = pick([8, 10, 12, 18]);
              const stepDeg = 360 / n;
              const crans = randInt(2, Math.min(6, n - 1));
              const totDeg = stepDeg * crans;
              const target = 1 + crans;
              return {
                hint: `Un tour complet = <strong>360°</strong>. Divise 360° par le nombre de nacelles (${n}) !`,
                statement: `<p>Une grande roue possède <strong>${n} nacelles</strong> régulièrement espacées autour de son axe central O, numérotées de 1 à ${n} dans le sens horaire.</p>
                  <ol>
                    <li>De quel angle tourne la roue lorsqu'une nacelle avance d'<strong>1 cran</strong> ?</li>
                    <li>La nacelle n°1 est tout en haut. Quelle nacelle prend sa place après une rotation de <strong>${totDeg}° dans le sens antihoraire</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Angle pour 1 cran', calc: calcLine('Angle', frac('360°', String(n)), `${stepDeg}°`), response: `Chaque cran correspond à <strong>${stepDeg}°</strong>.` },
                  { title: `Question 2 — Après ${totDeg}° antihoraire`, calc: calcLine('Crans', frac(`${totDeg}°`, `${stepDeg}°`), `${crans} crans`), response: `C'est la <strong>nacelle n°${target}</strong> qui arrive tout en haut !` }
                ]
              };
            }
          },
          {
            num: 11, title: 'Rotation dans un carré', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Rotation de centre un sommet', 'Carré'],
            hint: `Dans un carré ABCD, les quatre angles valent <strong>90°</strong> et les quatre côtés sont de même longueur (AB = AD).`,
            statement: `<p>ABCD est un carré de côté <strong>5 cm</strong> (les sommets A, B, C, D se suivent dans le sens horaire).</p>
              <ol>
                <li>Quelle est l'image du point <strong>D</strong> par la rotation de <strong>centre A</strong> et d'angle <strong>90° dans le sens antihoraire</strong> ?</li>
                <li>Quelle est l'image du triangle <strong>ACD</strong> par la rotation de <strong>centre A</strong> et d'angle <strong>90° dans le sens antihoraire</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Image de D', response: `Comme AD = AB et l'angle DAB = 90° dans le sens antihoraire, l'image de D est le point <strong>B</strong>.` },
              { title: 'Question 2 — Image du triangle ACD', response: `A reste fixe, D va en B et C va en un point C' (au-dessus de B, avec BC' = 5 cm et angle ABC' = 90°) : l'image de ACD est le triangle rectangle isocèle <strong>AC'B</strong> (de même aire 12,5 cm²).` }
            ],
            generate() {
              const c = pick([4, 5, 6, 8]);
              const aire = (c * c) / 2;
              return {
                statement: `<p>ABCD est un carré de côté <strong>${c} cm</strong> (les sommets A, B, C, D se suivent dans le sens horaire).</p>
                  <ol>
                    <li>Quelle est l'image du point <strong>D</strong> par la rotation de <strong>centre A</strong> et d'angle <strong>90° dans le sens antihoraire</strong> ?</li>
                    <li>Quelle est l'aire du triangle image de <strong>ACD</strong> par cette même rotation ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Image de D', response: `Comme AD = AB et l'angle DAB = 90° dans le sens antihoraire, l'image de D est le point <strong>B</strong>.` },
                  { title: 'Question 2 — Aire du triangle image', calc: calcLine('Aire', frac(`${c} × ${c}`, '2'), `${fmtFr(aire)} cm²`), response: `La rotation conserve les aires : le triangle image a la même aire que ACD, soit <strong>${fmtFr(aire)} cm²</strong>.` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Défi : Retrouver le centre et l’angle d’une rotation', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Caractériser une rotation', 'Triangle équilatéral'],
            hint: `Dans un triangle équilatéral ABC, les 3 côtés sont égaux et chaque angle mesure <strong>60°</strong>.`,
            statement: `<p>ABC est un <strong>triangle équilatéral</strong> de côté 4 cm (A en haut, B en bas à gauche, C en bas à droite).</p>
              <ol>
                <li>Caractérise la rotation de <strong>centre A</strong> qui transforme <strong>B en C</strong> (angle et sens).</li>
                <li>Caractérise la rotation de <strong>centre B</strong> qui transforme <strong>C en A</strong> (angle et sens).</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Centre A, de B vers C', response: `AB = AC et angle BAC = 60° : c'est la rotation de <strong>centre A, d'angle 60° dans le sens antihoraire</strong>.` },
              { title: 'Question 2 — Centre B, de C vers A', response: `BC = BA et angle CBA = 60° : c'est la rotation de <strong>centre B, d'angle 60° dans le sens antihoraire</strong>.` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : PROPRIÉTÉS DE CONSERVATION & DÉMONSTRATIONS
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Propriétés de conservation & Rédaction',
        exercises: [
          {
            num: 13, title: 'Application directe des propriétés de conservation', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Conservation des longueurs, angles, périmètres et aires'],
            hint: `Une translation ou une rotation ne change <strong>ni les longueurs, ni les angles, ni les aires</strong> !`,
            statement: `<p>Un triangle ABC a pour dimensions <strong>AB = 5 cm</strong>, <strong>BC = 7 cm</strong>, un angle <strong>B̂ = 48°</strong> et une aire de <strong>13 cm²</strong>.</p>
              <p>On construit le triangle <strong>A'B'C'</strong>, image de ABC par une rotation de centre O et d'angle 115°. Donne en justifiant :</p>
              <ol>
                <li>La longueur <strong>A'B'</strong> ;</li>
                <li>La mesure de l'angle <strong>B̂'</strong> ;</li>
                <li>L'<strong>aire</strong> du triangle A'B'C'.</li>
              </ol>`,
            items: [
              { badge: "1. A'B'", html: `<span class="ans-value">5 cm</span> (conservation des longueurs)` },
              { badge: "2. Angle B'", html: `<span class="ans-value">48°</span> (conservation des angles)` },
              { badge: "3. Aire", html: `<span class="ans-value">13 cm²</span> (conservation des aires)` }
            ],
            generate() {
              const ab = randInt(4, 9), ang = randInt(32, 74), area = randInt(10, 28);
              return {
                statement: `<p>Un triangle ABC a pour côté <strong>AB = ${ab} cm</strong>, un angle <strong>B̂ = ${ang}°</strong> et une aire de <strong>${area} cm²</strong>.</p>
                  <p>On construit le triangle <strong>A'B'C'</strong>, image de ABC par une translation. Donne :</p>
                  <ol>
                    <li>La longueur <strong>A'B'</strong> ;</li>
                    <li>La mesure de l'angle <strong>B̂'</strong> ;</li>
                    <li>L'<strong>aire</strong> du triangle A'B'C'.</li>
                  </ol>`,
                items: [
                  { badge: "1. A'B'", html: `<span class="ans-value">${ab} cm</span> (conservation des longueurs)` },
                  { badge: "2. Angle B'", html: `<span class="ans-value">${ang}°</span> (conservation des angles)` },
                  { badge: "3. Aire", html: `<span class="ans-value">${area} cm²</span> (conservation des aires)` }
                ]
              };
            }
          },
          {
            num: 14, title: 'Démontrer qu’un triangle image est rectangle', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Conservation des mesures d’angles', 'Rédaction d’une démonstration'],
            hint: `Un triangle rectangle possède un angle droit (<strong>90°</strong>). Utilise la conservation des angles !`,
            statement: `<p>Le triangle <strong>RST</strong> est rectangle en <strong>R</strong> avec <strong>RS = 6 cm</strong> et <strong>RT = 8 cm</strong>.</p>
              <p>On construit le triangle <strong>R'S'T'</strong>, image de RST par la translation qui transforme A en B.</p>
              <ol>
                <li>Démontre que le triangle <strong>R'S'T'</strong> est rectangle en <strong>R'</strong>.</li>
                <li>Calcule l'aire du triangle <strong>R'S'T'</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Nature de R’S’T’', response: `R'S'T' est l'image de RST par une translation. Or la translation <strong>conserve les mesures d'angles</strong>, donc l'angle en R' vaut 90° : <strong>R'S'T' est rectangle en R'</strong>.` },
              { title: 'Question 2 — Aire de R’S’T’', calc: calcLine('Aire', frac('6 × 8', '2'), '24 cm²'), response: `La translation conserve les longueurs et les aires : l'aire de R'S'T' vaut <strong>24 cm²</strong>.` }
            ],
            generate() {
              const a = pick([4, 6, 8, 10]), b = pick([5, 7, 8, 9]);
              const area = (a * b) / 2;
              return {
                statement: `<p>Le triangle <strong>RST</strong> est rectangle en <strong>R</strong> avec <strong>RS = ${a} cm</strong> et <strong>RT = ${b} cm</strong>.</p>
                  <p>On construit le triangle <strong>R'S'T'</strong>, image de RST par la translation qui transforme A en B.</p>
                  <ol>
                    <li>Démontre que le triangle <strong>R'S'T'</strong> est rectangle en <strong>R'</strong>.</li>
                    <li>Calcule l'aire du triangle <strong>R'S'T'</strong>.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Nature de R’S’T’', response: `R'S'T' est l'image de RST par une translation. Or la translation <strong>conserve les mesures d'angles</strong>, donc l'angle en R' vaut 90° : <strong>R'S'T' est rectangle en R'</strong>.` },
                  { title: 'Question 2 — Aire de R’S’T’', calc: calcLine('Aire', frac(`${a} × ${b}`, '2'), `${area} cm²`), response: `La translation conserve les longueurs et les aires : l'aire de R'S'T' vaut <strong>${area} cm²</strong>.` }
                ]
              };
            }
          },
          {
            num: 15, title: 'Démontrer que deux droites sont parallèles', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Conservation du parallélisme', 'Propriétés des transformations'],
            hint: `Une translation et une rotation conservent le <strong>parallélisme</strong> !`,
            statement: `<p>ABCD est un rectangle. On construit <strong>A'B'C'D'</strong>, l'image du rectangle ABCD par la rotation de centre O et d'angle 70° dans le sens horaire.</p>
              <p>Démontre que les droites <strong>(A'B')</strong> et <strong>(C'D')</strong> sont parallèles.</p>`,
            steps: [
              { title: 'Démonstration en 3 lignes', response: `• Dans le rectangle ABCD, les côtés opposés (AB) et (CD) sont <strong>parallèles</strong>.<br>• Or (A'B') et (C'D') sont les images respectives de (AB) et (CD) par une rotation.<br>• Comme la rotation <strong>conserve le parallélisme</strong>, les droites <strong>(A'B') et (C'D') sont parallèles</strong>.` }
            ]
          },
          {
            num: 16, title: 'Image d’un cercle par translation ou rotation', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Image d’un cercle', 'Conservation des longueurs'],
            hint: `L'image d'un cercle de centre I et de rayon R est un cercle de centre <strong>I' (image de I)</strong> et de <strong>même rayon R</strong> !`,
            statement: `<p>On considère un cercle <em>(C)</em> de centre <strong>I</strong> et de rayon <strong>4 cm</strong>. On construit son image <em>(C')</em> par la rotation de centre O et d'angle 90°.</p>
              <ol>
                <li>Quel est le centre et quel est le rayon du cercle image <em>(C')</em> ?</li>
                <li>Calcule le périmètre exact de <em>(C')</em> (en fonction de π).</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Centre et rayon de (C’)', response: `La rotation conserve les distances : <em>(C')</em> est le cercle de centre <strong>I'</strong> (image de I) et de rayon <strong>4 cm</strong>.` },
              { title: 'Question 2 — Périmètre exact', calc: calcLine('P', '2 × π × 4', '8π cm'), response: `Le périmètre exact vaut <strong>8π cm</strong> (soit environ 25,1 cm).` }
            ],
            generate() {
              const r = pick([3, 4, 5, 6, 7]);
              const approx = fmtFr(Math.round(2 * Math.PI * r * 10) / 10);
              return {
                statement: `<p>On considère un cercle <em>(C)</em> de centre <strong>I</strong> et de rayon <strong>${r} cm</strong>. On construit son image <em>(C')</em> par la rotation de centre O et d'angle 90°.</p>
                  <ol>
                    <li>Quel est le centre et quel est le rayon du cercle image <em>(C')</em> ?</li>
                    <li>Calcule le périmètre exact de <em>(C')</em> (en fonction de π).</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Centre et rayon de (C’)', response: `La rotation conserve les distances : <em>(C')</em> est le cercle de centre <strong>I'</strong> (image de I) et de rayon <strong>${r} cm</strong>.` },
                  { title: 'Question 2 — Périmètre exact', calc: calcLine('P', `2 × π × ${r}`, `${2 * r}π cm`), response: `Le périmètre exact vaut <strong>${2 * r}π cm</strong> (soit environ ${approx} cm).` }
                ]
              };
            }
          },
          {
            num: 17, title: 'Reconnaître la transformation (Tableau bilan)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Reconnaître une transformation', 'Synthèse'],
            hint: `• Effet miroir → <strong>Symétrie axiale</strong>.<br>• Demi-tour (180°) → <strong>Symétrie centrale</strong>.<br>• Glissement → <strong>Translation</strong>.<br>• Pivotement d'angle α → <strong>Rotation</strong>.`,
            statement: `<p>Associe chaque mouvement de la vie courante à la transformation géométrique correspondante :</p>
              <ol>
                <li>Une cabine de téléphérique qui monte le long d'un câble rectiligne ;</li>
                <li>Une pale d'éolienne qui tourne autour de son moyeu ;</li>
                <li>Le reflet d'une montagne dans un lac calme ;</li>
                <li>Un tiroir que l'on ouvre en le tirant droit vers soi.</li>
              </ol>`,
            items: [
              { badge: '1. Téléphérique', html: `<span class="ans-value">Translation</span>` },
              { badge: '2. Éolienne', html: `<span class="ans-value">Rotation</span>` },
              { badge: '3. Reflet lac', html: `<span class="ans-value">Symétrie axiale</span>` },
              { badge: '4. Tiroir', html: `<span class="ans-value">Translation</span>` }
            ]
          },
          {
            num: 18, title: 'Défi : Aire d’une figure composée par découpage-rotation', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Conservation des aires', 'Calcul d’aire astucieux'],
            hint: `Fais pivoter la « bosse » qui dépasse à droite par une <strong>rotation de 90°</strong> pour la replacer dans le creux du haut : quelle figure simple obtiens-tu ?`,
            statement: `<p>On part d'un <strong>carré ABCD de côté 6 cm</strong>. On découpe un triangle rectangle sur le côté supérieur et on le déplace par une <strong>rotation de 90° autour du sommet B</strong> pour le coller sur le côté droit.</p>
              <p>Quelle est l'<strong>aire exacte</strong> de la nouvelle figure ainsi obtenue ? Justifie sans aucun calcul compliqué.</p>`,
            steps: [
              { title: 'Raisonnement par conservation des aires', calc: calcLine('Aire', '6 × 6', '36 cm²'), response: `La rotation <strong>conserve les aires</strong> : le morceau déplacé a exactement la même aire que le trou laissé en haut. L'aire totale reste donc égale à celle du carré de départ : <strong>36 cm²</strong> !` }
            ],
            generate() {
              const c = pick([5, 6, 7, 8, 9, 10]);
              return {
                statement: `<p>On part d'un <strong>carré ABCD de côté ${c} cm</strong>. On découpe un triangle rectangle sur le côté supérieur et on le déplace par une <strong>rotation de 90° autour du sommet B</strong> pour le coller sur le côté droit.</p>
                  <p>Quelle est l'<strong>aire exacte</strong> de la nouvelle figure ainsi obtenue ? Justifie sans calcul compliqué.</p>`,
                steps: [
                  { title: 'Raisonnement par conservation des aires', calc: calcLine('Aire', `${c} × ${c}`, `${c * c} cm²`), response: `La rotation <strong>conserve les aires</strong> : l'aire totale reste exactement celle du carré de départ, soit <strong>${c * c} cm²</strong> !` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : FRISES, ROSACES, PAVAGES & DÉFIS BREVET
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Frises, Rosaces, Pavages & Défis (Brevet)',
        exercises: [
          {
            num: 19, title: 'Analyser une frise (Motif élémentaire)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Frise géométrique', 'Translation'],
            hint: `Une frise est constituée d'un motif de base répété régulièrement par <strong>translation</strong> le long d'une bande.`,
            statement: `<p>Une frise décorative est formée de <strong>8 motifs identiques</strong> collés côte à côte. Chaque motif a une largeur de <strong>4,5 cm</strong>.</p>
              <ol>
                <li>Par quelle transformation passe-t-on du 1<sup>er</sup> motif au 2<sup>e</sup> motif ?</li>
                <li>Par quelle transformation passe-t-on directement du 1<sup>er</sup> motif au 5<sup>e</sup> motif (précise la longueur) ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Du 1er au 2e motif', response: `On passe du 1<sup>er</sup> au 2<sup>e</sup> motif par une <strong>translation horizontale vers la droite de longueur 4,5 cm</strong>.` },
              { title: 'Question 2 — Du 1er au 5e motif (4 pas)', calc: calcLine('Distance', '4 × 4,5', '18 cm'), response: `C'est une <strong>translation horizontale vers la droite de longueur 18 cm</strong>.` }
            ]
          },
          {
            num: 20, title: 'Rosaces et angles de rotation', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Rosace', 'Rotation autour d’un centre'],
            hint: `Divise <strong>360°</strong> par le nombre de pétales de la rosace pour trouver l'angle de la rotation élémentaire !`,
            statement: `<p>Pour construire une rosace régulière à partir d'un seul pétale que l'on fait tourner autour d'un centre O, quel <strong>angle de rotation</strong> faut-il programmer dans Scratch si la rosace comporte :</p>
              <ol>
                <li><strong>6 pétales</strong> ;</li>
                <li><strong>8 pétales</strong> ;</li>
                <li><strong>9 pétales</strong> ;</li>
                <li><strong>15 pétales</strong> ?</li>
              </ol>`,
            items: [
              { badge: '1. 6 pétales', html: calcLine('Angle', frac('360°', '6'), '60°') },
              { badge: '2. 8 pétales', html: calcLine('Angle', frac('360°', '8'), '45°') },
              { badge: '3. 9 pétales', html: calcLine('Angle', frac('360°', '9'), '40°') },
              { badge: '4. 15 pétales', html: calcLine('Angle', frac('360°', '15'), '24°') }
            ],
            generate() {
              const ns = shuffle([5, 6, 8, 9, 10, 12, 15, 18, 20]).slice(0, 4).sort((a, b) => a - b);
              return {
                statement: `<p>Pour construire une rosace régulière à partir d'un seul pétale que l'on fait tourner autour d'un centre O, quel <strong>angle de rotation</strong> faut-il programmer dans Scratch si la rosace comporte :</p>
                  <ol>
                    ${ns.map(n => `<li><strong>${n} pétales</strong> ;</li>`).join('')}
                  </ol>`,
                items: ns.map((n, i) => ({
                  badge: `${i + 1}. ${n} pétales`,
                  html: calcLine('Angle', frac('360°', String(n)), `${360 / n}°`)
                }))
              };
            }
          },
          {
            num: 21, title: 'Le pavage d’Escher (Brevet)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Pavage du plan', 'Translation et rotation'],
            hint: `Dans un pavage, les motifs recouvrent tout le plan <strong>sans trou ni chevauchement</strong>.`,
            statement: `<p>Un carreleur pose des carreaux en forme de losanges d'aire <strong>250 cm²</strong> pour recouvrir entièrement le sol d'une terrasse rectangulaire de <strong>5 m sur 3 m</strong> (sans perte).</p>
              <ol>
                <li>Quelle est l'aire de la terrasse en <strong>cm²</strong> ?</li>
                <li>Combien de carreaux (obtenus par translations du premier) faut-il poser au total ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Aire de la terrasse en cm²', calc: calcLine('Aire', '500 × 300', '150 000 cm²'), response: `La terrasse a une aire de <strong>150 000 cm²</strong> (soit 15 m²).` },
              { title: 'Question 2 — Nombre de carreaux', calc: calcLine('Carreaux', frac('150 000', '250'), '600 carreaux'), response: `Comme la translation conserve les aires, il faut poser exactement <strong>600 carreaux</strong>.` }
            ]
          },
          {
            num: 22, title: 'Éolienne & Vitesse de rotation', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Rotation', 'Proportionnalité et durée'],
            hint: `1 tour complet = <strong>360°</strong>. Calcule d'abord combien de tours l'éolienne fait en 1 seconde !`,
            statement: `<p>Le rotor d'une éolienne tourne à vitesse constante et effectue <strong>15 tours par minute</strong>.</p>
              <ol>
                <li>Combien de secondes met-elle pour faire <strong>1 tour complet (360°)</strong> ?</li>
                <li>De quel angle (en degrés) tourne une pale en <strong>1 seconde</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Durée d’un tour complet', calc: calcLine('Durée', frac('60 s', '15'), '4 secondes'), response: `Elle met <strong>4 secondes</strong> pour faire un tour complet (360°).` },
              { title: 'Question 2 — Angle parcouru en 1 seconde', calc: calcLine('Angle', frac('360°', '4'), '90°'), response: `En 1 seconde, chaque pale tourne d'un quart de tour, soit <strong>90°</strong>.` }
            ],
            generate() {
              const rpm = pick([10, 12, 15, 20, 30]);
              const secPerTurn = 60 / rpm;
              const degPerSec = 360 / secPerTurn;
              return {
                statement: `<p>Le rotor d'une éolienne tourne à vitesse constante et effectue <strong>${rpm} tours par minute</strong>.</p>
                  <ol>
                    <li>Combien de secondes met-elle pour faire <strong>1 tour complet (360°)</strong> ?</li>
                    <li>De quel angle (en degrés) tourne une pale en <strong>1 seconde</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Durée d’un tour complet', calc: calcLine('Durée', frac('60 s', String(rpm)), `${secPerTurn} secondes`), response: `Elle met <strong>${secPerTurn} secondes</strong> pour faire un tour complet (360°).` },
                  { title: 'Question 2 — Angle parcouru en 1 seconde', calc: calcLine('Angle', frac('360°', String(secPerTurn)), `${degPerSec}°`), response: `En 1 seconde, chaque pale tourne de <strong>${degPerSec}°</strong>.` }
                ]
              };
            }
          },
          {
            num: 23, title: 'Identifier la transformation entre deux triangles sur quadrillage', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Identifier une transformation', 'Coordonnées sur quadrillage'],
            hint: `Compare l'orientation des deux triangles : si les côtés restent parallèles et dans le même sens, c'est une <strong>translation</strong> ; s'ils ont tourné d'un quart de tour, c'est une <strong>rotation de 90°</strong> !`,
            statement: `<p>Dans un repère, on considère le triangle <strong>ABC</strong> de sommets <strong>A(1 ; 1)</strong>, <strong>B(4 ; 1)</strong> et <strong>C(1 ; 3)</strong> (rectangle en A).</p>
              <ul>
                <li>Le triangle <strong>T<sub>1</sub></strong> a pour sommets <strong>A<sub>1</sub>(5 ; 4)</strong>, <strong>B<sub>1</sub>(8 ; 4)</strong> et <strong>C<sub>1</sub>(5 ; 6)</strong>.</li>
                <li>Le triangle <strong>T<sub>2</sub></strong> a pour sommets <strong>A<sub>2</sub>(1 ; 1)</strong>, <strong>B<sub>2</sub>(1 ; 4)</strong> et <strong>C<sub>2</sub>(−1 ; 1)</strong>.</li>
              </ul>
              <ol>
                <li>Par quelle transformation passe-t-on de ABC à <strong>T<sub>1</sub></strong> ? Précise ses caractéristiques.</li>
                <li>Par quelle transformation passe-t-on de ABC à <strong>T<sub>2</sub></strong> ? Précise son centre, son angle et son sens.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — De ABC vers T1', response: `Tous les sommets ont été décalés de <strong>+4 en abscisse et +3 en ordonnée</strong> : c'est la <strong>translation qui transforme A(1 ; 1) en A<sub>1</sub>(5 ; 4)</strong>.` },
              { title: 'Question 2 — De ABC vers T2', response: `Le sommet A(1 ; 1) est fixe, le segment horizontal [AB] devient vertical vers le haut [A<sub>2</sub>B<sub>2</sub>] : c'est la <strong>rotation de centre A(1 ; 1), d'angle 90° dans le sens antihoraire</strong>.` }
            ]
          },
          {
            num: 24, title: 'Tâche complexe (Brevet) : Le logo du club sportif', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Rotation, Pythagore & Aire'],
            hint: `1) Calcule l'aire d'un triangle rectangle de base. 2) Le logo est formé de 4 triangles identiques obtenus par rotations de 90° autour de O !`,
            statement: `<p>Pour créer le logo du club sportif du Collège Paul Hermann, on part d'un triangle rectangle <strong>OAB</strong> rectangle en O avec <strong>OA = 3 cm</strong> et <strong>OB = 4 cm</strong>.</p>
              <p>On construit ensuite trois autres triangles en faisant tourner OAB autour de <strong>O</strong> par des rotations successives de <strong>90° dans le sens horaire</strong>.</p>
              <ol>
                <li>Calcule l'aire du triangle de départ <strong>OAB</strong>, puis déduis-en l'aire totale du logo formé par les 4 triangles.</li>
                <li>Calcule le périmètre extérieur du logo (formé par les 4 hypoténuses).</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Aire du logo (Conservation des aires)',
                calc: `${calcLine('Aire OAB', frac('3 × 4', '2'), '6 cm²')}<div style="margin-top:6px;">${calcLine('Aire logo', '4 × 6', '24 cm²')}</div>`,
                response: `La rotation conserve les aires : les 4 triangles ont chacun une aire de 6 cm², soit <strong>24 cm²</strong> au total.`
              },
              {
                title: 'Question 2 — Périmètre extérieur (Pythagore + Conservation des longueurs)',
                calc: `${calcLine('Hypoténuse AB', 'AB² = 3² + 4² = 25 ⇒ AB', '5 cm')}<div style="margin-top:6px;">${calcLine('Périmètre', '4 × 5', '20 cm')}</div>`,
                response: `La rotation conserve les longueurs : les 4 bords extérieurs mesurent 5 cm chacun, soit un périmètre de <strong>20 cm</strong>.`
              }
            ],
            generate() {
              const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
              const aire1 = (a * b) / 2, aireTot = 4 * aire1, perim = 4 * c;
              return {
                statement: `<p>Pour créer le logo du club sportif du Collège Paul Hermann, on part d'un triangle rectangle <strong>OAB</strong> rectangle en O avec <strong>OA = ${a} cm</strong> et <strong>OB = ${b} cm</strong>.</p>
                  <p>On construit ensuite trois autres triangles en faisant tourner OAB autour de <strong>O</strong> par des rotations successives de <strong>90° dans le sens horaire</strong>.</p>
                  <ol>
                    <li>Calcule l'aire du triangle de départ <strong>OAB</strong>, puis déduis-en l'aire totale du logo formé par les 4 triangles.</li>
                    <li>Calcule le périmètre extérieur du logo (formé par les 4 hypoténuses).</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Aire du logo', calc: `${calcLine('Aire OAB', frac(`${a} × ${b}`, '2'), `${aire1} cm²`)}<div style="margin-top:6px;">${calcLine('Aire logo', `4 × ${aire1}`, `${aireTot} cm²`)}</div>`, response: `L'aire totale du logo vaut <strong>${aireTot} cm²</strong>.` },
                  { title: 'Question 2 — Périmètre extérieur', calc: `${calcLine('Hypoténuse AB', `AB² = ${a}² + ${b}² = ${c * c} ⇒ AB`, `${c} cm`)}<div style="margin-top:6px;">${calcLine('Périmètre', `4 × ${c}`, `${perim} cm`)}</div>`, response: `Le périmètre extérieur du logo vaut <strong>${perim} cm</strong>.` }
                ]
              };
            }
          }
        ]
      }
    ]
  });
})();
