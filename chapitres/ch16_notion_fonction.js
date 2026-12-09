/* ==========================================================================
 * CHAPITRE 16 : NOTION DE FONCTION (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick } = window.MathTools;

  // SVG graphique générique lisible avec courbe / ligne brisée et grille
  function svgFuncGraph({ xLabels, yTicks, yMax, pts, xTitle = 'x', yTitle = 'y', caption = '' }) {
    const W = 285, H = 174, ox = 42, oy = 136, plotW = 220, plotH = 112;
    const nX = xLabels.length - 1;
    const px = (idx) => ox + (idx * plotW) / nX;
    const py = (val) => oy - (val * plotH) / yMax;

    let grid = '';
    yTicks.forEach(v => {
      const y = py(v);
      grid += `<line x1="${ox}" y1="${y.toFixed(1)}" x2="${ox + plotW}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<text x="${ox - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">${v}</text>`;
    });
    xLabels.forEach((lbl, i) => {
      const x = px(i);
      grid += `<line x1="${x.toFixed(1)}" y1="${oy - plotH}" x2="${x.toFixed(1)}" y2="${oy}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<text x="${x.toFixed(1)}" y="${oy + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">${lbl}</text>`;
    });

    const polyStr = pts.map(([xi, yv]) => `${px(xi).toFixed(1)},${py(yv).toFixed(1)}`).join(' ');
    const dots = pts.map(([xi, yv]) => `<circle cx="${px(xi).toFixed(1)}" cy="${py(yv).toFixed(1)}" r="3.6" fill="#dc2626"/>`).join('');

    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Graphique'}">
          ${grid}
          <line x1="${ox}" y1="${oy - plotH - 6}" x2="${ox}" y2="${oy}" stroke="#1e293b" stroke-width="1.8"/>
          <line x1="${ox}" y1="${oy}" x2="${ox + plotW + 8}" y2="${oy}" stroke="#1e293b" stroke-width="1.8"/>
          <polyline points="${polyStr}" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linejoin="round"/>
          ${dots}
          <text x="6" y="14" font-size="9.5" font-weight="800" fill="#0f172a">${yTitle}</text>
          <text x="${ox + plotW + 4}" y="${oy + 28}" text-anchor="end" font-size="9.5" font-weight="800" fill="#0f172a">${xTitle}</text>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'notion-fonction',
    tag: 'Chapitre 16',
    title: 'Notion de fonction',
    fullTitle: 'Chapitre 16 : Notion de fonction (Dépendance de 2 grandeurs)',
    description: '2 feuilles • 12 exercices avec graphiques SVG : Tableaux de valeurs, Formules, Lecture graphique (abscisses & ordonnées) & Situations concrètes.',
    pronoteChapter: 'Organisation et gestion de données — Notion de fonction (dépendance de deux grandeurs)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Dépendance de deux grandeurs : lorsqu'une grandeur y dépend d'une grandeur x, on peut représenter cette relation par un tableau de valeurs, une formule ou un graphique."];
      lines.push("• Lecture graphique : l'axe horizontal est l'axe des abscisses (x, valeur de départ) et l'axe vertical est l'axe des ordonnées (y, valeur obtenue).");
      if (notionsArr.some(n => n.toLowerCase().includes('proportionnalité'))) {
        lines.push("• Situation de proportionnalité : son graphique est une droite qui passe par l'origine (0 ; 0).");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>⚙️ 1. Qu'est-ce qu'une fonction ?</h3>
          <p style="margin:0;">Une <strong>fonction</strong> associe à chaque nombre de départ <strong>x</strong> un <strong>unique</strong> nombre d'arrivée <strong>y = f(x)</strong> (son <em>image</em>).</p>
          <div class="method-formula">x &nbsp;—[ Programme / Formule ]→&nbsp; f(x)</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Pour f(x) = 2x + 3 : l'image de 4 est f(4) = 2 × 4 + 3 = <strong>11</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📋 2. Les 3 façons de décrire une dépendance</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Un tableau de valeurs</strong> (ligne x et ligne f(x)).</li>
            <li><strong>Une formule</strong> littérale • <strong>Un graphique</strong> dans un repère.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple (Cinéma : 5 € la carte + 3 € / film) :</strong><br>Formule : <strong>Prix(x) = 3x + 5</strong> → Pour x = 4 films : <strong>17 €</strong> (point (4 ; 17)).</div>
        </div>

        <div class="method-card">
          <h3>📈 3. Bien lire un graphique (Axes)</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Axe horizontal (abscisses) :</strong> grandeur de départ <strong>x</strong> (antécédent).</li>
            <li><strong>Axe vertical (ordonnées) :</strong> grandeur obtenue <strong>y</strong> (image).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Si la courbe passe par le point <strong>(3 ; 12)</strong>, l'image de 3 est <strong>12</strong> et un antécédent de 12 est <strong>3</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📐 4. Reconnaître la proportionnalité</h3>
          <p style="margin:0;">Deux grandeurs sont <strong>proportionnelles</strong> si et seulement si les points du graphique sont <strong>alignés avec l'origine (0 ; 0)</strong>.</p>
          <div class="method-formula" style="font-size:0.89rem;">Droite passant par (0 ; 0) ⇔ Proportionnalité</div>
          <div class="method-example"><strong>💡 Exemple :</strong> f(x) = 3x passe par (0 ; 0) → <strong>proportionnel</strong>. Mais g(x) = 3x + 5 passe par (0 ; 5) → <strong>non proportionnel</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashFormula() {
        const a = pick([2, 3, 4, 5]), b = pick([1, 2, 3, 5, -2]);
        const x = randInt(2, 6);
        const res = a * x + b;
        const bStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
        return {
          category: 'Calcul avec une formule',
          question: `On considère la formule <strong>y = ${a}x ${bStr}</strong>.<br>Quelle est la valeur de <strong>y</strong> pour <strong>x = ${x}</strong> ?`,
          answer: String(res),
          detail: `${a} × ${x} ${bStr} = ${res}`
        };
      },
      function flashSquareFunc() {
        const x = randInt(2, 9);
        return {
          category: 'Aire d’un carré en fonction du côté',
          question: `L'aire d'un carré de côté <em>c</em> est donnée par <strong>A = c²</strong>.<br>Quelle est l'aire pour <strong>c = ${x} cm</strong> ?`,
          answer: `${x * x} cm²`,
          detail: `${x}² = ${x * x} cm²`
        };
      },
      function flashPropGraph() {
        const items = [
          { q: 'Une droite qui passe par l’origine (0 ; 0).', a: 'OUI (proportionnel)', d: 'C’est la caractérisation graphique de la proportionnalité.' },
          { q: 'Une droite qui coupe l’axe vertical à 5 (ne passe pas par 0).', a: 'NON', d: 'Ne passe pas par l’origine (0 ; 0).' },
          { q: 'Une courbe qui monte de plus en plus vite (parabole).', a: 'NON', d: 'Les points ne sont pas alignés.' }
        ];
        const it = pick(items);
        return {
          category: 'Graphique & Proportionnalité',
          question: `Ce graphique représente-t-il une situation de proportionnalité ?<br><strong>${it.q}</strong>`,
          answer: it.a,
          detail: it.d
        };
      }
      ,
      function flashAntecedent() {
        const a = pick([2, 3, 4, 5]), b = pick([1, 2, 3, 4]), x = randInt(2, 7);
        const y = a * x + b;
        return {
          category: 'Trouver x (antécédent)',
          question: `On donne la formule <strong>f(${xVar()}) = ${a}${xVar()} + ${b}</strong>.<br>Quelle valeur de <strong>${xVar()}</strong> donne pour image <strong>${y}</strong> ?`,
          answer: `${xVar()} = ${x}`,
          detail: `${a}${xVar()} + ${b} = ${y} ⇒ ${a}${xVar()} = ${y - b} ⇒ ${xVar()} = ${x}.`
        };
      },
      function flashTableRead() {
        const xs = [0, 2, 5, 8];
        const ys = [3, 7, 13, 19];
        const idx = pick([1, 2, 3]);
        return {
          category: 'Lecture de tableau',
          question: `Tableau : x = 0 ; 2 ; 5 ; 8 → f(x) = 3 ; 7 ; 13 ; 19.<br>Quelle est l'<strong>image</strong> de <strong>${xs[idx]}</strong> ?`,
          answer: String(ys[idx]),
          detail: `En lisant sous x = ${xs[idx]}, on trouve f(${xs[idx]}) = ${ys[idx]}.`
        };
      },
      function flashAffineZero() {
        const a = pick([2, 3, 4, 5]), b = randInt(2, 9);
        return {
          category: 'Image de 0',
          question: `Soit <strong>f(${xVar()}) = ${a}${xVar()} + ${b}</strong>.<br>Calcule <strong>f(0)</strong>. Le graphique passe-t-il par l'origine (0 ; 0) ?`,
          answer: `f(0) = ${b} • Non`,
          detail: `f(0) = ${a} × 0 + ${b} = ${b} ≠ 0 : la droite passe par (0 ; ${b}) et non par (0 ; 0).`
        };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : TABLEAUX DE VALEURS, FORMULES & PROGRAMMES DE CALCUL
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Tableaux de valeurs, Formules & Dépendance',
        exercises: [
          {
            num: 1, title: 'Compléter un tableau de valeurs (Formule simple)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Tableau de valeurs', 'Formule'],
            hint: `Remplace ${xVar()} par chaque nombre de la 1<sup>re</sup> ligne dans la formule <strong>y = 3${xVar()} + 2</strong> !`,
            statement: `<p>Une grandeur <em>y</em> dépend d'un nombre ${xVar()} selon la formule <strong>y = 3${xVar()} + 2</strong>. Complète le tableau de valeurs :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Nombre de départ ${xVar()}</th><th>0</th><th>2</th><th>5</th><th>10</th></tr></thead>
                <tbody><tr><td class="row-label">Nombre obtenu y</td><td>?</td><td>?</td><td>?</td><td>?</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'x = 0', html: calcLine('y', '3 × 0 + 2', '2') },
              { badge: 'x = 2', html: calcLine('y', '3 × 2 + 2', '8') },
              { badge: 'x = 5', html: calcLine('y', '3 × 5 + 2', '17') },
              { badge: 'x = 10', html: calcLine('y', '3 × 10 + 2', '32') }
            ],
            generate() {
              const a = pick([2, 3, 4, 5]), b = pick([1, 3, 4, 5]);
              const xs = [0, 2, 4, 10];
              return {
                hint: `Remplace ${xVar()} par chaque nombre dans la formule <strong>y = ${a}${xVar()} + ${b}</strong> !`,
                statement: `<p>Une grandeur <em>y</em> dépend d'un nombre ${xVar()} selon la formule <strong>y = ${a}${xVar()} + ${b}</strong>. Complète le tableau de valeurs :</p>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Nombre de départ ${xVar()}</th>${xs.map(v => `<th>${v}</th>`).join('')}</tr></thead>
                    <tbody><tr><td class="row-label">Nombre obtenu y</td>${xs.map(() => `<td>?</td>`).join('')}</tr></tbody>
                  </table>`,
                items: xs.map(v => ({ badge: `x = ${v}`, html: calcLine('y', `${a} × ${v} + ${b}`, String(a * v + b)) }))
              };
            }
          },
          {
            num: 2, title: 'Aire d’un carré en fonction de son côté', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Dépendance géométrique', 'Proportionnalité ou non'],
            hint: `Aire = <strong>côté × côté = c²</strong>. Vérifie si le quotient Aire ÷ c est constant pour savoir si c'est proportionnel !`,
            statement: `<p>On note <strong>A</strong> l'aire (en cm²) d'un carré en fonction de la longueur <strong>c</strong> (en cm) de son côté.</p>
              <ol>
                <li>Calcule l'aire A pour <strong>c = 1 cm</strong>, <strong>c = 2 cm</strong>, <strong>c = 3 cm</strong> et <strong>c = 5 cm</strong>.</li>
                <li>L'aire d'un carré est-elle proportionnelle à la longueur de son côté ? Justifie.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Tableau de valeurs (A = c²)', response: `c = 1 → <strong>1 cm²</strong> • c = 2 → <strong>4 cm²</strong> • c = 3 → <strong>9 cm²</strong> • c = 5 → <strong>25 cm²</strong>.` },
              { title: 'Question 2 — Proportionnalité ?', response: `<strong>Non !</strong> Quand on double le côté (de 1 cm à 2 cm), l'aire ne double pas : elle est multipliée par 4 (de 1 cm² à 4 cm²).` }
            ],
            generate() {
              const c1 = randInt(2, 5), c2 = randInt(6, 9), c3 = randInt(10, 14);
              const targetC = pick([6, 7, 8, 9, 11, 12]);
              return {
                statement: `<p>On note <strong>A(${xVar()}) = ${xVar()}²</strong> l'aire (en cm²) d'un carré de côté <strong>${xVar()}</strong> cm.</p>
                  <ol>
                    <li>Calcule l'aire pour ${xVar()} = ${c1}, ${xVar()} = ${c2} et ${xVar()} = ${c3}.</li>
                    <li>Quel côté doit avoir un carré d'aire <strong>${targetC * targetC} cm²</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: '1. Calcul des aires', calc: `${calcLine(`A(${c1})`, `${c1}²`, `${c1 * c1} cm²`)}<div style="margin-top:6px;">${calcLine(`A(${c2})`, `${c2}²`, `${c2 * c2} cm²`)}</div><div style="margin-top:6px;">${calcLine(`A(${c3})`, `${c3}²`, `${c3 * c3} cm²`)}</div>`, response: `Les aires sont <strong>${c1 * c1} cm²</strong>, <strong>${c2 * c2} cm²</strong> et <strong>${c3 * c3} cm²</strong>.` },
                  { title: `2. Côté pour une aire de ${targetC * targetC} cm²`, calc: calcLine(xVar(), sqrt(String(targetC * targetC)), `${targetC} cm`), response: `Le carré doit avoir un côté de <strong>${targetC} cm</strong> (car ${targetC}² = ${targetC * targetC}).` }
                ]
              };
            }
          },
          {
            num: 3, title: 'Lire un tableau de valeurs dans les deux sens', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Lecture de tableau de valeurs', 'Image et antécédent (approche)'],
            hint: `• De la ligne du haut vers le bas → valeur obtenue.<br>• De la ligne du bas vers le haut → valeur(s) de départ !`,
            statement: `<p>Le tableau ci-dessous donne la température <em>T</em> (en °C) relevée à Saint-Pierre en fonction de l'heure <em>h</em> de la journée :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Heure h</th><th>6 h</th><th>9 h</th><th>12 h</th><th>15 h</th><th>18 h</th><th>21 h</th></tr></thead>
                <tbody><tr><td class="row-label">Température T (°C)</td><td>21</td><td>25</td><td>29</td><td>29</td><td>25</td><td>22</td></tr></tbody>
              </table>
              <ol>
                <li>Quelle température fait-il à <strong>12 h</strong> ?</li>
                <li>À quelle(s) heure(s) fait-il exactement <strong>25 °C</strong> ?</li>
                <li>Quelle est la température maximale relevée ?</li>
              </ol>`,
            items: [
              { badge: '1. À 12 h', html: `<span class="ans-value">29 °C</span>` },
              { badge: '2. Pour 25 °C', html: `<span class="ans-value">9 h et 18 h</span> (2 réponses !)` },
              { badge: '3. Maximum', html: `<span class="ans-value">29 °C</span> (à 12 h et 15 h)` }
            ],
            generate() {
              const cfg = pick([
                { temps: [21, 25, 29, 29, 25, 22], target: 25, maxT: 29, h12: 29 },
                { temps: [18, 22, 25, 25, 22, 19], target: 22, maxT: 25, h12: 25 },
                { temps: [20, 24, 28, 28, 24, 21], target: 24, maxT: 28, h12: 28 }
              ]);
              return {
                statement: `<p>Le tableau ci-dessous donne la température <em>T</em> (en °C) relevée à Saint-Pierre en fonction de l'heure <em>h</em> de la journée :</p>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Heure h</th><th>6 h</th><th>9 h</th><th>12 h</th><th>15 h</th><th>18 h</th><th>21 h</th></tr></thead>
                    <tbody><tr><td class="row-label">Température T (°C)</td>${cfg.temps.map(t => `<td>${t}</td>`).join('')}</tr></tbody>
                  </table>
                  <ol>
                    <li>Quelle température fait-il à <strong>12 h</strong> ?</li>
                    <li>À quelle(s) heure(s) fait-il exactement <strong>${cfg.target} °C</strong> ?</li>
                    <li>Quelle est la température maximale relevée ?</li>
                  </ol>`,
                items: [
                  { badge: '1. À 12 h', html: `<span class="ans-value">${cfg.h12} °C</span>` },
                  { badge: `2. Pour ${cfg.target} °C`, html: `<span class="ans-value">9 h et 18 h</span> (2 réponses !)` },
                  { badge: '3. Maximum', html: `<span class="ans-value">${cfg.maxT} °C</span> (à 12 h et 15 h)` }
                ]
              };
            }
          },
          {
            num: 4, title: 'Traduire un programme de calcul en formule et tableau', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Programme de calcul', 'Formule & Tableau de valeurs'],
            hint: `Applique les 3 étapes à la lettre ${xVar()} : choisir ${xVar()} → multiplier par 2 → soustraire 3.`,
            statement: `<p>Voici un programme de calcul : <em>« Choisir un nombre ${xVar()}, le multiplier par 2, puis soustraire 3. »</em></p>
              <ol>
                <li>Écris le résultat <em>R</em> sous forme d'une formule en fonction de ${xVar()}.</li>
                <li>Calcule <em>R</em> pour ${xVar()} = 0, ${xVar()} = 4 et ${xVar()} = −2.</li>
                <li>Quel nombre de départ ${xVar()} faut-il choisir pour obtenir <strong>R = 11</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Formule', calc: calcLine('R', `2${xVar()} − 3`, `2${xVar()} − 3`), response: `La formule est <strong>R = 2${xVar()} − 3</strong>.` },
              { title: 'Question 2 — Valeurs de R', response: `Pour x = 0 → <strong>−3</strong> • Pour x = 4 → <strong>5</strong> • Pour x = −2 → <strong>−7</strong>.` },
              { title: 'Question 3 — Retrouver x pour R = 11', calc: calcLine(xVar(), frac('11 + 3', '2'), '7'), response: `Il faut choisir <strong>${xVar()} = 7</strong> (vérif : 2 × 7 − 3 = 11 ✓).` }
            ],
            generate() {
              const m = pick([2, 3, 4, 5]);
              const b = pick([3, 4, 5, 6, 7]);
              const x1 = randInt(1, 5), x2 = randInt(6, 10);
              return {
                statement: `<p>On considère le programme de calcul : <em>« Choisir un nombre ${xVar()}, le multiplier par ${m}, puis soustraire ${b}. »</em></p>
                  <ol>
                    <li>Écris la formule donnant le résultat <strong>f(${xVar()})</strong> en fonction de ${xVar()}.</li>
                    <li>Calcule <strong>f(${x1})</strong> et <strong>f(${x2})</strong>.</li>
                  </ol>`,
                steps: [
                  { title: '1. Formule de la fonction', calc: calcLine(`f(${xVar()})`, '', `${m}${xVar()} − ${b}`), response: `<strong>f(${xVar()}) = ${m}${xVar()} − ${b}</strong>.` },
                  { title: `2. Images de ${x1} et ${x2}`, calc: `${calcLine(`f(${x1})`, `${m} × ${x1} − ${b}`, String(m * x1 - b))}<div style="margin-top:6px;">${calcLine(`f(${x2})`, `${m} × ${x2} − ${b}`, String(m * x2 - b))}</div>`, response: `f(${x1}) = <strong>${m * x1 - b}</strong> et f(${x2}) = <strong>${m * x2 - b}</strong>.` }
                ]
              };
            }
          },
          {
            num: 5, title: 'Location de trottinette électrique (Formule & Tarif)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Modélisation', 'Tarif fixe + variable'],
            hint: `Prix = <strong>1 € de déverrouillage + 0,20 € × nombre de minutes</strong>.`,
            statement: `<p>Pour louer une trottinette électrique, on paie <strong>1 € de déverrouillage</strong> puis <strong>0,20 € par minute</strong> d'utilisation.</p>
              <ol>
                <li>Exprime le prix <em>P</em> (en €) en fonction de la durée <em>t</em> (en minutes).</li>
                <li>Combien paie-t-on pour un trajet de <strong>15 minutes</strong> ?</li>
                <li>Le prix est-il proportionnel à la durée ? Explique.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Formule du prix', calc: calcLine('P', '0,20 × t + 1', '0,20t + 1'), response: `La formule est <strong>P = 0,20t + 1</strong>.` },
              { title: 'Question 2 — Trajet de 15 minutes', calc: calcLine('P', '0,20 × 15 + 1 = 3 + 1', '4 €'), response: `Un trajet de 15 min coûte <strong>4 €</strong>.` },
              { title: 'Question 3 — Proportionnalité ?', response: `<strong>Non</strong>, à cause du coût fixe de 1 € au départ (pour t = 0 min, P = 1 € ≠ 0 €).` }
            ],
            generate() {
              const base = pick([1, 1.5, 2]);
              const perMin = pick([0.15, 0.2, 0.25, 0.3]);
              const t1 = pick([10, 12, 15, 20]);
              const t2 = pick([25, 30, 40]);
              const p1 = Math.round((base + perMin * t1) * 100) / 100;
              const p2 = Math.round((base + perMin * t2) * 100) / 100;
              return {
                statement: `<p>Pour louer une trottinette électrique, on paie <strong>${fmtFr(base)} €</strong> de déverrouillage puis <strong>${fmtFr(perMin)} € par minute</strong> d'utilisation.</p>
                  <ol>
                    <li>Exprime le prix <strong>P(${xVar()})</strong> (en €) en fonction de la durée ${xVar()} (en minutes).</li>
                    <li>Calcule le prix pour un trajet de <strong>${t1} min</strong>, puis de <strong>${t2} min</strong>.</li>
                  </ol>`,
                steps: [
                  { title: '1. Expression du prix', calc: calcLine(`P(${xVar()})`, '', `${fmtFr(perMin)}${xVar()} + ${fmtFr(base)}`), response: `<strong>P(${xVar()}) = ${fmtFr(perMin)}${xVar()} + ${fmtFr(base)}</strong>.` },
                  { title: '2. Calcul des tarifs', calc: `${calcLine(`P(${t1})`, `${fmtFr(perMin)} × ${t1} + ${fmtFr(base)}`, `${fmtFr(p1)} €`)}<div style="margin-top:6px;">${calcLine(`P(${t2})`, `${fmtFr(perMin)} × ${t2} + ${fmtFr(base)}`, `${fmtFr(p2)} €`)}</div>`, response: `Un trajet de ${t1} min coûte <strong>${fmtFr(p1)} €</strong> et un trajet de ${t2} min coûte <strong>${fmtFr(p2)} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 6, title: 'Formule de tableur pour un tableau de valeurs', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Tableur', 'Tableau de valeurs'],
            hint: `En B1 se trouve la valeur de ${xVar()}. Pour calculer <strong>${xVar()}² + 4</strong> en B2, écris <code>=B1*B1+4</code> !`,
            statement: `<p>Dans un tableur, on veut calculer les valeurs de la formule <strong>y = ${xVar()}² + 4</strong> pour les valeurs de ${xVar()} placées dans la ligne 1 (cellules B1 à F1).</p>
              <ol>
                <li>Quelle formule doit-on saisir en cellule <strong>B2</strong> avant de l'étirer vers la droite ?</li>
                <li>Quelle valeur s'affichera si <strong>B1 = 3</strong> ? Et si <strong>C1 = −2</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Formule tableur en B2', calc: `<div class="calc-formula-block"><span class="ans-value">=B1*B1+4</span> &nbsp;ou&nbsp; <span class="ans-value">=B1^2+4</span></div>`, response: `On saisit <strong>=B1*B1+4</strong> en B2.` },
              { title: 'Question 2 — Valeurs affichées', response: `Pour B1 = 3 → 3² + 4 = <strong>13</strong>.<br>Pour C1 = −2 → (−2)² + 4 = 4 + 4 = <strong>8</strong>.` }
            ],
            generate() {
              const a = pick([2, 3, 4, 5]), b = pick([1, 2, 3, 5, 7]);
              const xVal = randInt(2, 8);
              return {
                statement: `<p>Dans un tableur, la cellule <strong>B1</strong> contient une valeur de ${xVar()} (par exemple <strong>${xVal}</strong>). On veut calculer <strong>g(${xVar()}) = ${a}${xVar()} + ${b}</strong> dans la cellule <strong>B2</strong>.</p>
                  <ol>
                    <li>Quelle formule doit-on saisir dans la cellule <strong>B2</strong> avant de l'étirer vers la droite ?</li>
                    <li>Quel résultat s'affichera en <strong>B2</strong> lorsque B1 vaut <strong>${xVal}</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: '1. Formule de tableur', calc: calcLine('Cellule B2', '', `=${a}*B1+${b}`), response: `Il faut saisir <strong>=${a}*B1+${b}</strong> (sans oublier le signe <strong>=</strong> et l'étoile <strong>*</strong>).` },
                  { title: `2. Valeur affichée pour B1 = ${xVal}`, calc: calcLine('B2', `${a} × ${xVal} + ${b}`, String(a * xVal + b)), response: `La cellule B2 affichera <strong>${a * xVal + b}</strong>.` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : LECTURE GRAPHIQUE & SITUATIONS CONCRÈTES
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Lecture graphique & Situations concrètes',
        exercises: [
          {
            num: 7, title: 'Lire un graphique : Hauteur d’un ballon de basket', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Lecture graphique', 'Axe des abscisses et des ordonnées'],
            hint: `• Abscisse (horizontal) = <strong>temps en secondes</strong>.<br>• Ordonnée (vertical) = <strong>hauteur en mètres</strong>.`,
            statement: `<p>Le graphique ci-dessous représente la hauteur d'un ballon lancé en l'air en fonction du temps :</p>
              <div class="svg-row">${svgFuncGraph({
                xLabels: ['0', '1', '2', '3', '4'],
                yTicks: [0, 2, 4, 6, 8],
                yMax: 8,
                pts: [[0, 2], [1, 6], [2, 8], [3, 6], [4, 2]],
                xTitle: 'Temps (s)',
                yTitle: 'Hauteur (m)',
                caption: 'Hauteur du ballon en fonction du temps'
              })}</div>
              <ol>
                <li>À quelle hauteur se trouve le ballon au départ (<strong>t = 0 s</strong>) ?</li>
                <li>Quelle est la <strong>hauteur maximale</strong> atteinte et au bout de combien de secondes ?</li>
                <li>À quels instants le ballon se trouve-t-il à exactement <strong>6 m</strong> de hauteur ?</li>
              </ol>`,
            items: [
              { badge: '1. Départ', html: `<span class="ans-value">2 m</span> (à t = 0 s)` },
              { badge: '2. Maximum', html: `<span class="ans-value">8 m</span> (au bout de 2 s)` },
              { badge: '3. Hauteur 6 m', html: `<span class="ans-value">t = 1 s et t = 3 s</span>` }
            ]
          },
          {
            num: 8, title: 'Lire un graphique : Niveau de batterie d’un smartphone', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Lecture graphique', 'Variations (croissance / décroissance)'],
            hint: `Repère quand la courbe descend (utilisation) et quand elle remonte (mise en charge) !`,
            statement: `<p>Ce graphique montre le pourcentage de batterie d'un smartphone au fil des heures :</p>
              <div class="svg-row">${svgFuncGraph({
                xLabels: ['0 h', '2 h', '4 h', '6 h', '8 h'],
                yTicks: [0, 20, 40, 60, 80, 100],
                yMax: 100,
                pts: [[0, 100], [1, 80], [2, 40], [3, 20], [4, 100]],
                xTitle: 'Temps écoulé',
                yTitle: 'Batterie (%)',
                caption: 'Évolution de la batterie'
              })}</div>
              <ol>
                <li>Quel est le niveau de batterie au bout de <strong>4 heures</strong> ?</li>
                <li>Au bout de combien d'heures le smartphone est-il mis en charge ?</li>
                <li>Combien de temps dure la recharge de 20 % jusqu'à 100 % ?</li>
              </ol>`,
            items: [
              { badge: '1. À 4 h', html: `<span class="ans-value">40 %</span>` },
              { badge: '2. Mise en charge', html: `<span class="ans-value">Au bout de 6 h</span> (à 20 %)` },
              { badge: '3. Durée recharge', html: `<span class="ans-value">2 heures</span> (de 6 h à 8 h)` }
            ]
          },
          {
            num: 9, title: "Cherche l'erreur ! (Confusion abscisse / ordonnée)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Abscisse et ordonnée'],
            hint: `Souviens-toi : <strong>Abscisse = Horizontal (x)</strong>, <strong>Ordonnée = Vertical (y)</strong>.`,
            statement: `<p>Sur le graphique de la batterie (Exercice 8), le point de coordonnées <strong>(4 ; 40)</strong> appartient à la courbe. Sofia dit : « Au bout de 40 heures, il reste 4 % de batterie ! »</p>
              <ol>
                <li>Quelle confusion Sofia a-t-elle faite ?</li>
                <li>Reformule correctement la signification du point (4 ; 40).</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Sofia', response: `Sofia a <strong>inversé l'axe des abscisses et l'axe des ordonnées</strong> !` },
              { title: 'Question 2 — Bonne interprétation', response: `Le point (4 ; 40) signifie : au bout de <strong>4 heures</strong> (abscisse), il reste <strong>40 %</strong> de batterie (ordonnée).` }
            ]
          },
          {
            num: 10, title: 'Graphique & Proportionnalité : Comparer deux forfaits', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Représentation graphique', 'Proportionnalité vs non-proportionnalité'],
            hint: `Calcule le prix de chaque forfait pour 0, 2, 4 et 6 séances, puis repère lequel passe par (0 ; 0) !`,
            statement: `<p>Une salle d'escalade propose deux tarifs :</p>
              <ul>
                <li><strong>Tarif A :</strong> <strong>8 € par séance</strong> (sans abonnement) ;</li>
                <li><strong>Tarif B :</strong> abonnement de <strong>15 €</strong> puis <strong>5 € par séance</strong>.</li>
              </ul>
              <ol>
                <li>Calcule le coût de chaque tarif pour <strong>3 séances</strong>, <strong>5 séances</strong> et <strong>8 séances</strong>.</li>
                <li>Lequel des deux tarifs a un graphique qui passe par l'origine (0 ; 0) ?</li>
                <li>À partir de combien de séances le <strong>Tarif B</strong> devient-il plus avantageux ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Comparaison des tarifs', response: `• 3 séances : A = <strong>24 €</strong> ; B = 30 €.<br>• 5 séances : A = <strong>40 €</strong> ; B = <strong>40 €</strong> (égalité !).<br>• 8 séances : A = 64 € ; B = <strong>55 €</strong>.` },
              { title: 'Question 2 — Origine (0 ; 0)', response: `C'est le <strong>Tarif A</strong> (car 8 × 0 = 0 € : c'est une situation de proportionnalité).` },
              { title: 'Question 3 — Seuil de rentabilité', response: `À partir de <strong>6 séances</strong>, le Tarif B est strictement moins cher que le Tarif A.` }
            ],
            generate() {
              const cfg = pick([
                { pa: 8, abo: 15, pb: 5, eq: 5 }, // 8x = 15 + 5x -> x=5
                { pa: 9, abo: 12, pb: 6, eq: 4 }, // 9x = 12 + 6x -> x=4
                { pa: 7, abo: 18, pb: 4, eq: 6 }  // 7x = 18 + 4x -> x=6
              ]);
              const s1 = cfg.eq - 2, s2 = cfg.eq, s3 = cfg.eq + 3;
              return {
                statement: `<p>Une salle d'escalade propose deux tarifs :</p>
                  <ul>
                    <li><strong>Tarif A :</strong> <strong>${cfg.pa} € par séance</strong> (sans abonnement) ;</li>
                    <li><strong>Tarif B :</strong> abonnement de <strong>${cfg.abo} €</strong> puis <strong>${cfg.pb} € par séance</strong>.</li>
                  </ul>
                  <ol>
                    <li>Calcule le coût de chaque tarif pour <strong>${s1} séances</strong>, <strong>${s2} séances</strong> et <strong>${s3} séances</strong>.</li>
                    <li>Lequel des deux tarifs a un graphique qui passe par l'origine (0 ; 0) ?</li>
                    <li>À partir de combien de séances le <strong>Tarif B</strong> devient-il plus avantageux ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Comparaison des tarifs', response: `• ${s1} séances : A = <strong>${cfg.pa * s1} €</strong> ; B = ${cfg.abo + cfg.pb * s1} €.<br>• ${s2} séances : A = <strong>${cfg.pa * s2} €</strong> ; B = <strong>${cfg.abo + cfg.pb * s2} €</strong> (égalité !).<br>• ${s3} séances : A = ${cfg.pa * s3} € ; B = <strong>${cfg.abo + cfg.pb * s3} €</strong>.` },
                  { title: 'Question 2 — Origine (0 ; 0)', response: `C'est le <strong>Tarif A</strong> (car ${cfg.pa} × 0 = 0 € : situation de proportionnalité).` },
                  { title: 'Question 3 — Seuil de rentabilité', response: `À partir de <strong>${cfg.eq + 1} séances</strong>, le Tarif B est strictement moins cher que le Tarif A.` }
                ]
              };
            }
          },
          {
            num: 11, title: 'Physique-Chimie : Refroidissement d’une eau chaude', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Lecture graphique', 'Interdisciplinarité (Physique-Chimie)'],
            hint: `Observe la courbe : la baisse de température est-elle plus rapide au début ou à la fin ?`,
            statement: `<p>On laisse refroidir un bécher d'eau chaude dans une salle de classe et on mesure sa température toutes les 5 minutes :</p>
              <div class="svg-row">${svgFuncGraph({
                xLabels: ['0', '5', '10', '15', '20'],
                yTicks: [0, 20, 40, 60, 80],
                yMax: 80,
                pts: [[0, 80], [1, 55], [2, 40], [3, 30], [4, 25]],
                xTitle: 'Temps (min)',
                yTitle: 'Temp. (°C)',
                caption: 'Refroidissement de l’eau'
              })}</div>
              <ol>
                <li>De combien de degrés l'eau refroidit-elle pendant les <strong>5 premières minutes</strong> ? Et entre <strong>15 min et 20 min</strong> ?</li>
                <li>Vers quelle température (température ambiante de la salle) la courbe semble-t-elle se stabiliser ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Comparaison des baisses', calc: `${calcLine('0 → 5 min', '80 − 55', '25 °C de baisse')}<div style="margin-top:6px;">${calcLine('15 → 20 min', '30 − 25', '5 °C de baisse')}</div>`, response: `L'eau refroidit beaucoup plus vite au début (−25 °C en 5 min) qu'à la fin (−5 °C en 5 min).` },
              { title: 'Question 2 — Température ambiante', response: `La courbe se stabilise autour de <strong>24–25 °C</strong> (température de la salle de classe).` }
            ]
          },
          {
            num: 12, title: 'Tâche complexe (Brevet) : Consommation d’une voiture selon la vitesse', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Lecture graphique & Proportionnalité'],
            hint: `Lis la consommation (en L pour 100 km) à <strong>70 km/h</strong> puis à <strong>130 km/h</strong>, calcule la différence pour 100 km, puis multiplie par 3 pour 300 km !`,
            statement: `<p>Le graphique ci-dessous donne la consommation d'essence (en L pour 100 km) d'une voiture en fonction de sa vitesse :</p>
              <div class="svg-row">${svgFuncGraph({
                xLabels: ['50', '70', '90', '110', '130'],
                yTicks: [0, 2, 4, 6, 8, 10],
                yMax: 10,
                pts: [[0, 6], [1, 5], [2, 5.5], [3, 6.5], [4, 8]],
                xTitle: 'Vitesse (km/h)',
                yTitle: 'Conso (L/100km)',
                caption: 'Consommation en fonction de la vitesse'
              })}</div>
              <ol>
                <li>À quelle vitesse la voiture consomme-t-elle le <strong>moins</strong> de carburant ?</li>
                <li>Quelle est sa consommation à <strong>130 km/h</strong> ?</li>
                <li>Pour un trajet de <strong>300 km</strong>, combien de litres d'essence économise-t-on en roulant à <strong>70 km/h</strong> plutôt qu'à <strong>130 km/h</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Vitesse la plus économique', response: `La consommation minimale est de <strong>5 L/100 km</strong> à la vitesse de <strong>70 km/h</strong>.` },
              { title: 'Question 2 — Consommation à 130 km/h', response: `À 130 km/h, la voiture consomme <strong>8 L/100 km</strong>.` },
              { title: 'Question 3 — Économie sur 300 km', calc: calcLine('Économie', '(8 − 5) × 3', '9 litres'), response: `On économise 3 L tous les 100 km, soit <strong>9 litres d'essence</strong> sur 300 km !` }
            ]
          }
        ]
      }
    ]
  });
})();
