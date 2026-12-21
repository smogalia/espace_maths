/* ==========================================================================
 * CHAPITRE 9 : PROBABILITÉS (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  const gcd = (a, b) => {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  };
  const simpFrac = (n, d) => {
    const g = gcd(n, d);
    if (d / g === 1) return String(n / g);
    return frac(String(n / g), String(d / g));
  };

  // Générateur SVG d'un arbre de dénombrement à 2 épreuves (BO 2026)
  function svgProbTree({ lvl1, lvl2, caption = '' }) {
    const n1 = lvl1.length, n2 = lvl2.length, totalLeaves = n1 * n2;
    const rowH = 26, padY = 18;
    const H = Math.max(110, totalLeaves * rowH + padY * 2);
    const W = 310, x0 = 24, x1 = 112, x2 = 204;
    let lines = '', labels = '';
    const rootY = H / 2;
    lvl1.forEach((b1, i) => {
      const startIdx = i * n2;
      const y1 = padY + (startIdx + (n2 - 1) / 2) * rowH + rowH / 2;
      lines += `<line x1="${x0}" y1="${rootY.toFixed(1)}" x2="${x1 - 24}" y2="${y1.toFixed(1)}" stroke="#4f46e5" stroke-width="2"/>`;
      labels += `<rect x="${x1 - 24}" y="${(y1 - 10).toFixed(1)}" width="48" height="20" rx="6" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.3"/>`;
      labels += `<text x="${x1}" y="${(y1 + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#312e81">${b1}</text>`;
      lvl2.forEach((b2, j) => {
        const y2 = padY + (startIdx + j) * rowH + rowH / 2;
        lines += `<line x1="${x1 + 24}" y1="${y1.toFixed(1)}" x2="${x2 - 22}" y2="${y2.toFixed(1)}" stroke="#0284c7" stroke-width="1.7"/>`;
        labels += `<rect x="${x2 - 22}" y="${(y2 - 9).toFixed(1)}" width="44" height="18" rx="5" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.2"/>`;
        labels += `<text x="${x2}" y="${(y2 + 3.5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#075985">${b2}</text>`;
        labels += `<text x="${x2 + 30}" y="${(y2 + 3.5).toFixed(1)}" font-size="10" font-weight="700" fill="#334155">(${b1} ; ${b2})</text>`;
      });
    });
    return `
      <div class="svg-box" style="margin-top:8px;">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Arbre des issues'}">
          ${lines}
          <circle cx="${x0}" cy="${rootY.toFixed(1)}" r="4.5" fill="#1e293b"/>
          ${labels}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur SVG d'un diagramme de Venn (Intersection A ∩ B & Réunion A ∪ B — BO 2026)
  function svgVenn({ labelA = 'A', onlyA = '', inter = '', labelB = 'B', onlyB = '', outside = '', caption = '' }) {
    return `
      <div class="svg-box" style="margin-top:8px;">
        <svg viewBox="0 0 320 148" width="312" height="144" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Diagramme de Venn'}">
          <rect x="6" y="6" width="308" height="136" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
          <text x="16" y="22" font-size="10.5" font-weight="900" fill="#475569">Ω</text>
          <circle cx="122" cy="76" r="48" fill="rgba(59,130,246,0.18)" stroke="#2563eb" stroke-width="2"/>
          <circle cx="198" cy="76" r="48" fill="rgba(16,185,129,0.18)" stroke="#059669" stroke-width="2"/>
          <text x="86" y="24" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1d4ed8">${labelA}</text>
          <text x="234" y="24" text-anchor="middle" font-size="11.5" font-weight="900" fill="#047857">${labelB}</text>
          <text x="160" y="24" text-anchor="middle" font-size="10" font-weight="900" fill="#4338ca">${labelA} ∩ ${labelB}</text>
          <text x="100" y="80" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">${onlyA}</text>
          <text x="160" y="80" text-anchor="middle" font-size="12.5" font-weight="900" fill="#312e81">${inter}</text>
          <text x="220" y="80" text-anchor="middle" font-size="12" font-weight="800" fill="#065f46">${onlyB}</text>
          ${outside ? `<text x="304" y="132" text-anchor="end" font-size="10.5" font-weight="800" fill="#64748b">Hors ${labelA} ∪ ${labelB} : ${outside}</text>` : ''}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur SVG d'une urne contenant des boules colorées
  function svgUrn({ balls, caption = '' }) {
    // balls = [{ color: '#ef4444', label: 'R', count: 3 }, ...]
    const flat = [];
    balls.forEach(b => {
      for (let i = 0; i < b.count; i++) flat.push({ color: b.color, label: b.label });
    });
    const cols = 5;
    let circles = '';
    flat.forEach((b, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = 42 + col * 34;
      const cy = 112 - row * 30;
      circles += `<circle cx="${cx}" cy="${cy}" r="13" fill="${b.color}" stroke="#0f172a" stroke-width="1.5"/>`;
      circles += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">${b.label}</text>`;
    });
    return `
      <div class="svg-box">
        <svg viewBox="0 0 220 138" width="215" height="134" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Urne de boules'}">
          <path d="M22,22 L22,126 Q22,132 30,132 L190,132 Q198,132 198,126 L198,22" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="14" y1="22" x2="206" y2="22" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
          ${circles}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // Générateur SVG d'une roue de loterie équilibrée à n secteurs
  function svgWheel({ sectors, caption = '' }) {
    // sectors = [{ label: '1', color: '#dbeafe' }, ...]
    const n = sectors.length, cx = 80, cy = 80, r = 64;
    let paths = '';
    sectors.forEach((s, i) => {
      const a1 = (2 * Math.PI * i) / n - Math.PI / 2;
      const a2 = (2 * Math.PI * (i + 1)) / n - Math.PI / 2;
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      const mid = (a1 + a2) / 2;
      const tx = cx + (r * 0.64) * Math.cos(mid), ty = cy + (r * 0.64) * Math.sin(mid);
      const largeArc = (a2 - a1) > Math.PI ? 1 : 0;
      paths += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${largeArc},1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${s.color}" stroke="#1e293b" stroke-width="1.6"/>`;
      paths += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${s.label}</text>`;
    });
    return `
      <div class="svg-box">
        <svg viewBox="0 0 160 160" width="154" height="154" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Roue de loterie'}">
          ${paths}
          <polygon points="80,22 74,7 86,7" fill="#dc2626" stroke="#0f172a" stroke-width="1.2"/>
          <circle cx="80" cy="80" r="6" fill="#0f172a"/>
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'probabilites',
    tag: 'Chapitre 9',
    title: 'Probabilités',
    fullTitle: 'Chapitre 9 : Probabilités',
    description: '5 feuilles • 30 exercices avec schémas SVG : Équiprobabilité, Contraire, Simulations, 2 épreuves & Notations ensemblistes (BO 2026).',
    pronoteChapter: 'Organisation et gestion de données — Probabilités',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Probabilité (équiprobabilité) : P(A) = nombre d'issues favorables ÷ nombre total d'issues. Toujours comprise entre 0 et 1."];
      if (notionsArr.some(n => n.toLowerCase().includes('contraire'))) {
        lines.push("• Événement contraire : P(non A) = 1 − P(A). La somme des probabilités de toutes les issues vaut toujours 1.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('fréquence') || n.toLowerCase().includes('simulation'))) {
        lines.push("• Stabilisation des fréquences : lorsqu'on répète une expérience un très grand nombre de fois, la fréquence observée se rapproche de la probabilité théorique.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('arbre') || n.toLowerCase().includes('double entrée') || n.toLowerCase().includes('épreuves'))) {
        lines.push("• Expérience à 2 épreuves : on utilise un arbre ou un tableau à double entrée pour lister toutes les issues possibles.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('ensembl') || n.toLowerCase().includes('intersection') || n.toLowerCase().includes('réunion'))) {
        lines.push("• Notations ensemblistes : univers Ω = {issues}, intersection A ∩ B (« A et B »), réunion A ∪ B (« A ou B »), ensemble vide ∅ (événement impossible).");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>🎲 1. Vocabulaire &amp; Échelle de 0 à 1</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Issue :</strong> résultat possible • <strong>Univers Ω :</strong> ensemble de toutes les issues.</li>
            <li><strong>P(A) = 0</strong> (impossible, ∅) • <strong>P(A) = 1</strong> (certain).</li>
          </ul>
          <div class="method-formula">0 ≤ P(A) ≤ 1 &nbsp;<em>(fraction, décimal ou %)</em></div>
          <div class="method-example"><strong>💡 Exemple (dé à 6 faces) :</strong> Univers = {1 ; 2 ; 3 ; 4 ; 5 ; 6}. Obtenir « 7 » est <strong>impossible</strong> (P = 0) ; obtenir un nombre ≤ 6 est <strong>certain</strong> (P = 1).</div>
        </div>

        <div class="method-card">
          <h3>⚖️ 2. Situation d'équiprobabilité</h3>
          <p style="margin:0;">Lorsque toutes les issues ont la <strong>même chance</strong> de se produire :</p>
          <div class="method-formula">P(A) = ${frac("nombre d'issues favorables à A", "nombre total d'issues")}</div>
          <div class="method-example"><strong>💡 Exemple (dé équilibré) :</strong> Issues paires = {2 ; 4 ; 6} (3 issues sur 6) → P(pair) = ${frac('3', '6')} = <strong>${frac('1', '2')} = 0,5 = 50 %</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🔄 3. Événement contraire &amp; Somme = 1</h3>
          <p style="margin:0;">La somme des probabilités de toutes les issues vaut toujours <strong>1</strong>.</p>
          <div class="method-formula">P(non A) = 1 − P(A)</div>
          <div class="method-example"><strong>💡 Exemple :</strong> Si P(gagner) = ${frac('3', '10')} = 0,3, alors P(perdre) = 1 − ${frac('3', '10')} = <strong>${frac('7', '10')} = 0,7</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🌳 4. Fréquences &amp; Expériences à 2 épreuves</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Grands nombres :</strong> plus on répète l'expérience, plus la fréquence se rapproche de la probabilité.</li>
            <li><strong>2 épreuves :</strong> utiliser un <strong>tableau à double entrée</strong> ou un <strong>arbre</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Pièce (2 issues) + Dé (6 issues) = 2 × 6 = <strong>12 issues</strong> équiprobables → P(Pile et 6) = <strong>${frac('1', '12')}</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashUrn() {
        const r = randInt(2, 5), b = randInt(2, 6), tot = r + b;
        return {
          category: 'Tirage dans une urne',
          question: `Une urne contient <strong>${r} boules rouges</strong> et <strong>${b} boules bleues</strong>.<br>Quelle est la probabilité de tirer une boule rouge ?`,
          answer: simpFrac(r, tot),
          detail: `${frac(String(r), String(tot))}${gcd(r, tot) > 1 ? ` = ${simpFrac(r, tot)}` : ''}`
        };
      },
      function flashContrary() {
        const d = pick([5, 8, 10, 12, 20]);
        const n = randInt(1, d - 1);
        return {
          category: 'Événement contraire',
          question: `On sait que <strong>P(A) = ${frac(String(n), String(d))}</strong>.<br>Combien vaut <strong>P(non A)</strong> ?`,
          answer: simpFrac(d - n, d),
          detail: `1 − ${frac(String(n), String(d))} = ${frac(String(d - n), String(d))}`
        };
      },
      function flashContraryDec() {
        const p = pick([0.15, 0.2, 0.25, 0.35, 0.4, 0.65, 0.72, 0.85]);
        const q = Math.round((1 - p) * 100) / 100;
        return {
          category: 'Événement contraire (décimal)',
          question: `La probabilité de pluie demain est de <strong>${fmtFr(p)}</strong>.<br>Quelle est la probabilité qu'il ne pleuve pas ?`,
          answer: fmtFr(q),
          detail: `1 − ${fmtFr(p)} = ${fmtFr(q)} (${Math.round(q * 100)} %)`
        };
      },
      function flashDice() {
        const qs = [
          { q: 'obtenir un <strong>nombre pair</strong>', fav: 3, detail: 'Issues : 2 ; 4 ; 6 → 3/6 = 1/2' },
          { q: 'obtenir un <strong>multiple de 3</strong>', fav: 2, detail: 'Issues : 3 ; 6 → 2/6 = 1/3' },
          { q: 'obtenir un nombre <strong>strictement supérieur à 4</strong>', fav: 2, detail: 'Issues : 5 ; 6 → 2/6 = 1/3' },
          { q: 'obtenir <strong>7</strong>', fav: 0, detail: 'Événement impossible → 0' },
          { q: 'obtenir un nombre <strong>inférieur ou égal à 4</strong>', fav: 4, detail: 'Issues : 1 ; 2 ; 3 ; 4 → 4/6 = 2/3' }
        ];
        const it = pick(qs);
        return {
          category: 'Dé équilibré à 6 faces',
          question: `On lance un dé équilibré à 6 faces.<br>Quelle est la probabilité d'${it.q} ?`,
          answer: it.fav === 0 ? '0' : simpFrac(it.fav, 6),
          detail: it.detail
        };
      },
      function flashCards() {
        const qs = [
          { q: 'un <strong>as</strong>', fav: 4, d: 32 },
          { q: 'un <strong>cœur</strong>', fav: 8, d: 32 },
          { q: 'une <strong>carte rouge</strong>', fav: 16, d: 32 },
          { q: 'le <strong>roi de pique</strong>', fav: 1, d: 32 }
        ];
        const it = pick(qs);
        return {
          category: 'Jeu de 32 cartes',
          question: `On tire une carte au hasard dans un jeu de <strong>32 cartes</strong>.<br>Quelle est la probabilité de tirer ${it.q} ?`,
          answer: simpFrac(it.fav, it.d),
          detail: `${frac(String(it.fav), '32')} = ${simpFrac(it.fav, it.d)}`
        };
      },
      function flashInter() {
        return {
          category: 'Notation ensembliste (∩)',
          question: `On lance un dé à 6 faces. Soit <strong>A = {2 ; 4 ; 6}</strong> et <strong>B = {3 ; 6}</strong>.<br>Quel ensemble correspond à l'intersection <strong>A ∩ B</strong> ?`,
          answer: `{6}`,
          detail: `A ∩ B contient les issues appartenant à la fois à A ET à B : uniquement 6 (P = ${frac('1', '6')}).`
        };
      },
      function flashUnion() {
        return {
          category: 'Notation ensembliste (∪)',
          question: `On lance un dé à 6 faces. Soit <strong>A = {1 ; 2}</strong> et <strong>B = {2 ; 4 ; 6}</strong>.<br>Quel ensemble correspond à la réunion <strong>A ∪ B</strong> ?`,
          answer: `{1 ; 2 ; 4 ; 6}`,
          detail: `A ∪ B rassemble les issues appartenant à A OU à B (sans écrire 2 deux fois) → P = ${frac('4', '6')} = ${frac('2', '3')}.`
        };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : VOCABULAIRE, ISSUES & ÉQUIPROBABILITÉ
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Vocabulaire, Issues & Équiprobabilité',
        exercises: [
          {
            num: 1, title: 'Vocabulaire des expériences aléatoires', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Expérience aléatoire', 'Événement impossible, certain, probable'],
            hint: `• <strong>Impossible</strong> : P = 0.<br>• <strong>Certain</strong> : P = 1.<br>• <strong>Peu probable</strong> : proche de 0 ; <strong>Très probable</strong> : proche de 1.`,
            statement: `<p>On lance un dé équilibré à 6 faces numérotées de 1 à 6. Qualifie chaque événement (<em>impossible, peu probable, 1 chance sur 2, très probable, certain</em>) :</p>
              <ol>
                <li><strong>A :</strong> « Obtenir un nombre inférieur à 10 »</li>
                <li><strong>B :</strong> « Obtenir 0 »</li>
                <li><strong>C :</strong> « Obtenir un nombre impair »</li>
                <li><strong>D :</strong> « Obtenir 6 »</li>
                <li><strong>E :</strong> « Obtenir un nombre différent de 6 »</li>
              </ol>`,
            items: [
              { badge: 'A', html: `<span class="ans-value">Certain (P = 1)</span>` },
              { badge: 'B', html: `<span class="ans-value">Impossible (P = 0)</span>` },
              { badge: 'C', html: `<span class="ans-value">1 chance sur 2 (P = 0,5)</span>` },
              { badge: 'D', html: `<span class="ans-value">Peu probable (P = 1/6)</span>` },
              { badge: 'E', html: `<span class="ans-value">Très probable (P = 5/6)</span>` }
            ]
          },
          {
            num: 2, title: 'Dé équilibré à 6 faces — Premiers calculs', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Équiprobabilité', 'Calcul de probabilité simple'],
            hint: `Il y a <strong>6 issues</strong> au total : 1 ; 2 ; 3 ; 4 ; 5 ; 6. Compte celles qui vérifient l'événement et simplifie la fraction !`,
            statement: `<p>On lance un dé équilibré à 6 faces. Calcule la probabilité (en fraction simplifiée) de chaque événement :</p>
              <ol>
                <li><strong>A :</strong> « Obtenir 5 »</li>
                <li><strong>B :</strong> « Obtenir un nombre pair »</li>
                <li><strong>C :</strong> « Obtenir un multiple de 3 »</li>
                <li><strong>D :</strong> « Obtenir un nombre supérieur ou égal à 3 »</li>
              </ol>`,
            items: [
              { badge: 'P(A)', html: calcLine('P(A)', frac('1', '6'), frac('1', '6')) },
              { badge: 'P(B)', html: calcLine('P(B)', `${frac('3', '6')} (2 ; 4 ; 6)`, frac('1', '2')) },
              { badge: 'P(C)', html: calcLine('P(C)', `${frac('2', '6')} (3 ; 6)`, frac('1', '3')) },
              { badge: 'P(D)', html: calcLine('P(D)', `${frac('4', '6')} (3 ; 4 ; 5 ; 6)`, frac('2', '3')) }
            ]
          },
          {
            num: 3, title: "Cherche l'erreur ! (Probabilités impossibles)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Encadrement 0 ≤ P(A) ≤ 1'],
            hint: `Une probabilité est <strong>toujours comprise entre 0 et 1</strong> (ou entre 0 % et 100 %).`,
            statement: `<p>Dans un sac contenant <strong>3 billes rouges</strong> et <strong>5 billes vertes</strong>, trois élèves calculent la probabilité de tirer une bille rouge :</p>
              <ul>
                <li><strong>Kylian</strong> trouve <strong>${frac('3', '5')}</strong> ;</li>
                <li><strong>Sarah</strong> trouve <strong>${frac('8', '3')}</strong> ;</li>
                <li><strong>Enzo</strong> trouve <strong>−0,375</strong>.</li>
              </ul>
              <ol>
                <li>Explique l'erreur de chacun des trois élèves.</li>
                <li>Donne la vraie probabilité de tirer une bille rouge.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des 3 erreurs',
                response: `<strong>Kylian</strong> a divisé par les billes vertes (5) au lieu du <strong>total de billes (8)</strong>.<br><strong>Sarah</strong> a inversé la fraction : ${frac('8', '3')} &gt; 1, ce qui est impossible.<br><strong>Enzo</strong> a écrit un nombre <strong>négatif</strong>, ce qui est impossible.`
              },
              {
                title: 'Question 2 — Bonne probabilité',
                calc: calcLine('P(Rouge)', frac('3', '3 + 5'), `${frac('3', '8')} = 0,375 = 37,5 %`),
                response: `La probabilité de tirer une bille rouge est <strong>${frac('3', '8')}</strong> (soit <strong>37,5 %</strong>).`
              }
            ]
          },
          {
            num: 4, title: 'Tirage dans une urne de boules colorées', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Équiprobabilité', 'Tirage dans une urne'],
            hint: `Compte d'abord le <strong>nombre total de boules</strong> dans l'urne !`,
            statement: `<p>Une urne opaque contient des boules indiscernables au toucher : <strong>4 rouges (R)</strong>, <strong>3 bleues (B)</strong> et <strong>3 vertes (V)</strong>.</p>
              <div class="svg-row">${svgUrn({ balls: [{ color:'#ef4444', label:'R', count:4 }, { color:'#3b82f6', label:'B', count:3 }, { color:'#16a34a', label:'V', count:3 }], caption: 'Urne de 10 boules' })}</div>
              <p>On tire une boule au hasard. Calcule :</p>
              <ol>
                <li>P(Rouge) ;</li>
                <li>P(Bleue) ;</li>
                <li>P(Rouge ou Verte) ;</li>
                <li>P(Jaune).</li>
              </ol>`,
            items: [
              { badge: '1. Rouge', html: calcLine('P(R)', frac('4', '10'), `${frac('2', '5')} = 0,4`) },
              { badge: '2. Bleue', html: calcLine('P(B)', frac('3', '10'), '0,3 = 30 %') },
              { badge: '3. R ou V', html: calcLine('P(R ou V)', frac('4 + 3', '10'), `${frac('7', '10')} = 0,7`) },
              { badge: '4. Jaune', html: calcLine('P(J)', frac('0', '10'), '0 (impossible)') }
            ],
            generate() {
              const r = randInt(2, 5), b = randInt(2, 5), v = randInt(1, 4), tot = r + b + v;
              return {
                statement: `<p>Une urne opaque contient des boules indiscernables au toucher : <strong>${r} rouges (R)</strong>, <strong>${b} bleues (B)</strong> et <strong>${v} vertes (V)</strong>.</p>
                  <div class="svg-row">${svgUrn({ balls: [{ color:'#ef4444', label:'R', count:r }, { color:'#3b82f6', label:'B', count:b }, { color:'#16a34a', label:'V', count:v }], caption: `Urne de ${tot} boules` })}</div>
                  <p>On tire une boule au hasard. Calcule :</p>
                  <ol>
                    <li>P(Rouge) ;</li>
                    <li>P(Bleue) ;</li>
                    <li>P(Rouge ou Verte) ;</li>
                    <li>P(Jaune).</li>
                  </ol>`,
                items: [
                  { badge: '1. Rouge', html: calcLine('P(R)', frac(String(r), String(tot)), simpFrac(r, tot)) },
                  { badge: '2. Bleue', html: calcLine('P(B)', frac(String(b), String(tot)), simpFrac(b, tot)) },
                  { badge: '3. R ou V', html: calcLine('P(R ou V)', frac(String(r + v), String(tot)), simpFrac(r + v, tot)) },
                  { badge: '4. Jaune', html: calcLine('P(J)', frac('0', String(tot)), '0 (impossible)') }
                ]
              };
            }
          },
          {
            num: 5, title: 'La roue de loterie équilibrée', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Équiprobabilité', 'Roue à secteurs égaux'],
            hint: `Tous les secteurs ont la <strong>même aire</strong> : il y a donc équiprobabilité sur les <strong>8 secteurs</strong> !`,
            statement: `<p>On fait tourner la roue équilibrée ci-dessous partagée en <strong>8 secteurs identiques</strong> :</p>
              <div class="svg-row">${svgWheel({ sectors: [
                { label:'1', color:'#fee2e2' }, { label:'2', color:'#dbeafe' }, { label:'1', color:'#fee2e2' }, { label:'3', color:'#dcfce7' },
                { label:'2', color:'#dbeafe' }, { label:'1', color:'#fee2e2' }, { label:'4', color:'#fef3c7' }, { label:'2', color:'#dbeafe' }
              ], caption: 'Roue à 8 secteurs égaux' })}</div>
              <ol>
                <li>Quelle est la probabilité d'obtenir le numéro <strong>1</strong> ?</li>
                <li>Quelle est la probabilité d'obtenir un numéro <strong>pair</strong> (2 ou 4) ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Obtenir 1', calc: calcLine('P(1)', frac('3', '8'), '0,375 = 37,5 %'), response: `Le numéro 1 apparaît sur 3 secteurs sur 8 : <strong>P(1) = ${frac('3', '8')}</strong>.` },
              { title: 'Question 2 — Obtenir un numéro pair (2 ou 4)', calc: calcLine('P(pair)', `${frac('3 + 1', '8')} = ${frac('4', '8')}`, `${frac('1', '2')} = 50 %`), response: `La probabilité d'obtenir un numéro pair est <strong>${frac('1', '2')}</strong> (50 %).` }
            ],
            generate() {
              const cfg = pick([
                { c1: 3, c2: 3, c3: 1, c4: 1 },
                { c1: 2, c2: 3, c3: 2, c4: 1 },
                { c1: 4, c2: 2, c3: 1, c4: 1 },
                { c1: 3, c2: 2, c3: 1, c4: 2 }
              ]);
              const sectors = shuffle([
                ...Array.from({ length: cfg.c1 }, () => ({ label: '1', color: '#fee2e2' })),
                ...Array.from({ length: cfg.c2 }, () => ({ label: '2', color: '#dbeafe' })),
                ...Array.from({ length: cfg.c3 }, () => ({ label: '3', color: '#dcfce7' })),
                ...Array.from({ length: cfg.c4 }, () => ({ label: '4', color: '#fef3c7' }))
              ]);
              const pairCnt = cfg.c2 + cfg.c4;
              return {
                statement: `<p>On fait tourner la roue équilibrée ci-dessous partagée en <strong>8 secteurs identiques</strong> :</p>
                  <div class="svg-row">${svgWheel({ sectors, caption: 'Roue à 8 secteurs égaux' })}</div>
                  <ol>
                    <li>Quelle est la probabilité d'obtenir le numéro <strong>1</strong> ?</li>
                    <li>Quelle est la probabilité d'obtenir un numéro <strong>pair</strong> (2 ou 4) ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Obtenir 1', calc: calcLine('P(1)', frac(String(cfg.c1), '8'), `${simpFrac(cfg.c1, 8)} (${fmtFr((cfg.c1 * 100) / 8)} %)`), response: `Le numéro 1 apparaît sur ${cfg.c1} secteurs sur 8 : <strong>P(1) = ${simpFrac(cfg.c1, 8)}</strong>.` },
                  { title: 'Question 2 — Obtenir un numéro pair (2 ou 4)', calc: calcLine('P(pair)', `${frac(`${cfg.c2} + ${cfg.c4}`, '8')} = ${frac(String(pairCnt), '8')}`, `${simpFrac(pairCnt, 8)} (${fmtFr((pairCnt * 100) / 8)} %)`), response: `La probabilité d'obtenir un numéro pair est <strong>${simpFrac(pairCnt, 8)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 6, title: 'Tirage d’une lettre dans un mot', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Équiprobabilité', 'Dénombrement simple'],
            hint: `Compte bien le nombre total de lettres dans le mot <strong>REUNION</strong> (7 lettres) et repère les voyelles (A, E, I, O, U, Y).`,
            statement: `<p>On écrit chacune des lettres du mot <strong>R E U N I O N</strong> sur un carton identique, puis on en tire un au hasard.</p>
              <ol>
                <li>Quelle est la probabilité de tirer la lettre <strong>N</strong> ?</li>
                <li>Quelle est la probabilité de tirer une <strong>voyelle</strong> ?</li>
                <li>Quelle est la probabilité de tirer une <strong>consonne</strong> ?</li>
              </ol>`,
            items: [
              { badge: '1. Lettre N', html: calcLine('P(N)', frac('2', '7'), frac('2', '7')) },
              { badge: '2. Voyelle', html: calcLine('P(voyelle)', `${frac('4', '7')} (E, U, I, O)`, frac('4', '7')) },
              { badge: '3. Consonne', html: calcLine('P(consonne)', `${frac('3', '7')} (R, N, N)`, frac('3', '7')) }
            ],
            generate() {
              const cfg = pick([
                { word: 'REUNION', target: 'N', cntT: 2, voy: 4, cons: 3 },
                { word: 'CILAOS',  target: 'C', cntT: 1, voy: 3, cons: 3 },
                { word: 'HERMANN', target: 'N', cntT: 2, voy: 2, cons: 5 },
                { word: 'VOLCAN',  target: 'O', cntT: 1, voy: 2, cons: 4 }
              ]);
              const L = cfg.word.length;
              return {
                hint: `Compte bien le nombre total de lettres dans le mot <strong>${cfg.word}</strong> (${L} lettres) et repère les voyelles (A, E, I, O, U, Y).`,
                statement: `<p>On écrit chacune des lettres du mot <strong>${cfg.word.split('').join(' ')}</strong> sur un carton identique, puis on en tire un au hasard.</p>
                  <ol>
                    <li>Quelle est la probabilité de tirer la lettre <strong>${cfg.target}</strong> ?</li>
                    <li>Quelle est la probabilité de tirer une <strong>voyelle</strong> ?</li>
                    <li>Quelle est la probabilité de tirer une <strong>consonne</strong> ?</li>
                  </ol>`,
                items: [
                  { badge: `1. Lettre ${cfg.target}`, html: calcLine(`P(${cfg.target})`, frac(String(cfg.cntT), String(L)), simpFrac(cfg.cntT, L)) },
                  { badge: '2. Voyelle', html: calcLine('P(voyelle)', frac(String(cfg.voy), String(L)), simpFrac(cfg.voy, L)) },
                  { badge: '3. Consonne', html: calcLine('P(consonne)', frac(String(cfg.cons), String(L)), simpFrac(cfg.cons, L)) }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : ÉVÉNEMENT CONTRAIRE & SOMME DES PROBABILITÉS
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Événement contraire & Somme des probabilités',
        exercises: [
          {
            num: 7, title: 'Calculer la probabilité de l’événement contraire', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Événement contraire', 'P(non A) = 1 − P(A)'],
            hint: `Utilise la formule <strong>P(non A) = 1 − P(A)</strong> (ou 100 % − pourcentage).`,
            statement: `<p>Dans chaque situation, calcule la probabilité de l'événement contraire :</p>
              <ol>
                <li>P(gagner) = <strong>0,35</strong> → P(ne pas gagner) = ?</li>
                <li>P(pluie) = <strong>28 %</strong> → P(pas de pluie) = ?</li>
                <li>P(A) = <strong>${frac('3', '8')}</strong> → P(non A) = ?</li>
                <li>P(B) = <strong>${frac('5', '12')}</strong> → P(non B) = ?</li>
              </ol>`,
            items: [
              { badge: '1', html: calcLine('P', '1 − 0,35', '0,65') },
              { badge: '2', html: calcLine('P', '100 % − 28 %', '72 %') },
              { badge: '3', html: calcLine('P(non A)', `1 − ${frac('3', '8')}`, frac('5', '8')) },
              { badge: '4', html: calcLine('P(non B)', `1 − ${frac('5', '12')}`, frac('7', '12')) }
            ],
            generate() {
              const p1 = pick([0.15, 0.22, 0.35, 0.42, 0.68, 0.75]);
              const p2 = randInt(12, 85);
              const d3 = pick([5, 7, 8, 9]), n3 = randInt(1, d3 - 1);
              const d4 = pick([10, 12, 15]), n4 = randInt(1, d4 - 1);
              return {
                statement: `<p>Dans chaque situation, calcule la probabilité de l'événement contraire :</p>
                  <ol>
                    <li>P(gagner) = <strong>${fmtFr(p1)}</strong> → P(ne pas gagner) = ?</li>
                    <li>P(pluie) = <strong>${p2} %</strong> → P(pas de pluie) = ?</li>
                    <li>P(A) = <strong>${frac(String(n3), String(d3))}</strong> → P(non A) = ?</li>
                    <li>P(B) = <strong>${frac(String(n4), String(d4))}</strong> → P(non B) = ?</li>
                  </ol>`,
                items: [
                  { badge: '1', html: calcLine('P', `1 − ${fmtFr(p1)}`, fmtFr(1 - p1)) },
                  { badge: '2', html: calcLine('P', `100 % − ${p2} %`, `${100 - p2} %`) },
                  { badge: '3', html: calcLine('P(non A)', `1 − ${frac(String(n3), String(d3))}`, simpFrac(d3 - n3, d3)) },
                  { badge: '4', html: calcLine('P(non B)', `1 − ${frac(String(n4), String(d4))}`, simpFrac(d4 - n4, d4)) }
                ]
              };
            }
          },
          {
            num: 8, title: 'Compléter un tableau de probabilités (Somme = 1)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Somme des probabilités égale à 1'],
            hint: `La somme de toutes les probabilités d'une même expérience aléatoire vaut toujours <strong>1</strong> !`,
            statement: `<p>Dans chaque tableau, trouve la probabilité manquante ${xVar()} :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Tableau 1 (Couleur)</th><th>Rouge</th><th>Bleu</th><th>Vert</th></tr></thead>
                <tbody><tr><td class="row-label">Probabilité</td><td>0,45</td><td>0,30</td><td>${xVar()}</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th class="row-label">Tableau 2 (Lot)</th><th>Perdu</th><th>Stylo</th><th>Casquette</th><th>Bon d'achat</th></tr></thead>
                <tbody><tr><td class="row-label">Probabilité</td><td>${frac('1', '2')}</td><td>${frac('1', '4')}</td><td>${frac('1', '8')}</td><td>${xVar()}</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'Tableau 1', html: calcLine(xVar(), '1 − (0,45 + 0,30) = 1 − 0,75', '0,25') },
              { badge: 'Tableau 2', html: calcLine(xVar(), `1 − (${frac('4', '8')} + ${frac('2', '8')} + ${frac('1', '8')})`, frac('1', '8')) }
            ],
            generate() {
              const p1 = pick([0.2, 0.25, 0.3, 0.35, 0.4]);
              const p2 = pick([0.15, 0.2, 0.25, 0.3]);
              const p3 = Math.round((1 - p1 - p2) * 100) / 100;
              const n1 = pick([3, 4, 5]), n2 = pick([2, 3]), n3 = pick([1, 2]), n4 = 10 - n1 - n2 - n3;
              if (n4 < 1) return this.generate();
              return {
                statement: `<p>Dans chaque tableau, trouve la probabilité manquante ${xVar()} :</p>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Tableau 1 (Couleur)</th><th>Rouge</th><th>Bleu</th><th>Vert</th></tr></thead>
                    <tbody><tr><td class="row-label">Probabilité</td><td>${fmtFr(p1)}</td><td>${fmtFr(p2)}</td><td>${xVar()}</td></tr></tbody>
                  </table>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Tableau 2 (Lot)</th><th>Perdu</th><th>Stylo</th><th>Casquette</th><th>Bon</th></tr></thead>
                    <tbody><tr><td class="row-label">Probabilité</td><td>${simpFrac(n1, 10)}</td><td>${simpFrac(n2, 10)}</td><td>${simpFrac(n3, 10)}</td><td>${xVar()}</td></tr></tbody>
                  </table>`,
                items: [
                  { badge: 'Tableau 1', html: calcLine(xVar(), `1 − (${fmtFr(p1)} + ${fmtFr(p2)})`, fmtFr(p3)) },
                  { badge: 'Tableau 2', html: calcLine(xVar(), `1 − ${frac(String(n1 + n2 + n3), '10')}`, simpFrac(n4, 10)) }
                ]
              };
            }
          },
          {
            num: 9, title: 'Jeu de 32 cartes — Événements & Contraires', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Équiprobabilité', 'Événement contraire'],
            hint: `Un jeu de 32 cartes contient <strong>4 couleurs</strong> (8 cartes chacune : 7, 8, 9, 10, Valet, Dame, Roi, As) et <strong>12 figures</strong> (Valets, Dames, Rois).`,
            statement: `<p>On tire une carte au hasard dans un jeu bien battu de <strong>32 cartes</strong>. Calcule la probabilité (fraction simplifiée) de tirer :</p>
              <ol>
                <li>Un <strong>trèfle</strong> ;</li>
                <li>Une <strong>figure</strong> (Valet, Dame ou Roi) ;</li>
                <li>Une carte qui <strong>n'est pas un As</strong> ;</li>
                <li>Une carte <strong>qui n'est pas un cœur</strong>.</li>
              </ol>`,
            items: [
              { badge: '1. Trèfle', html: calcLine('P', frac('8', '32'), frac('1', '4')) },
              { badge: '2. Figure', html: calcLine('P', frac('12', '32'), frac('3', '8')) },
              { badge: '3. Non As', html: calcLine('P', `1 − ${frac('4', '32')} = ${frac('28', '32')}`, frac('7', '8')) },
              { badge: '4. Non cœur', html: calcLine('P', `1 − ${frac('1', '4')}`, frac('3', '4')) }
            ]
          },
          {
            num: 10, title: "Cherche l'erreur ! (Issues non équiprobables)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Équiprobabilité vs non-équiprobabilité'],
            hint: `Les couleurs ont-elles toutes le <strong>même nombre de billes</strong> dans le sac ?`,
            statement: `<p>Un sac contient <strong>9 billes blanches</strong> et <strong>1 bille noire</strong>. Maël affirme : « Comme il y a deux couleurs possibles (blanc ou noir), j'ai 1 chance sur 2 de tirer la bille noire ! »</p>
              <ol>
                <li>Explique pourquoi le raisonnement de Maël est faux.</li>
                <li>Quelle est la vraie probabilité de tirer la bille noire ? Et une bille blanche ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Pourquoi Maël a tort', response: `Les deux couleurs ne sont <strong>pas équiprobables</strong> : il y a beaucoup plus de billes blanches que de billes noires !` },
              {
                title: 'Question 2 — Vraies probabilités',
                calc: `${calcLine('P(Noire)', frac('1', '10'), '0,1 = 10 %')}<div style="margin-top:6px;">${calcLine('P(Blanche)', frac('9', '10'), '0,9 = 90 %')}</div>`,
                response: `P(Noire) = <strong>10 %</strong> et P(Blanche) = <strong>90 %</strong>.`
              }
            ]
          },
          {
            num: 11, title: 'L’urne mystère : retrouver le nombre de boules', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Probabilité et proportionnalité', 'Problème inverse'],
            hint: `Si P(Verte) = ${frac('1', '4')} sur un total de 20 boules, combien y a-t-il de boules vertes ?`,
            statement: `<p>Une urne contient <strong>20 boules</strong> au total : des rouges, des vertes et des bleues. On sait que <strong>P(Verte) = ${frac('1', '4')}</strong> et qu'il y a <strong>7 boules rouges</strong>.</p>
              <ol>
                <li>Combien y a-t-il de boules <strong>vertes</strong> dans cette urne ?</li>
                <li>Combien y a-t-il de boules <strong>bleues</strong> ? Quelle est la probabilité de tirer une boule bleue ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Nombre de boules vertes', calc: calcLine('Vertes', `${frac('1', '4')} × 20`, '5 boules'), response: `Il y a <strong>5 boules vertes</strong>.` },
              {
                title: 'Question 2 — Boules bleues & Probabilité',
                calc: `${calcLine('Bleues', '20 − (5 + 7)', '8 boules')}<div style="margin-top:6px;">${calcLine('P(Bleue)', frac('8', '20'), `${frac('2', '5')} = 40 %`)}</div>`,
                response: `Il y a <strong>8 boules bleues</strong>, soit une probabilité de <strong>${frac('2', '5')}</strong> (40 %).`
              }
            ],
            generate() {
              const tot = pick([20, 24, 30, 40]);
              const v = tot / 4;
              const r = randInt(4, Math.floor(tot / 2));
              const b = tot - v - r;
              return {
                statement: `<p>Une urne contient <strong>${tot} boules</strong> au total : des rouges, des vertes et des bleues. On sait que <strong>P(Verte) = ${frac('1', '4')}</strong> et qu'il y a <strong>${r} boules rouges</strong>.</p>
                  <ol>
                    <li>Combien y a-t-il de boules <strong>vertes</strong> dans cette urne ?</li>
                    <li>Combien y a-t-il de boules <strong>bleues</strong> ? Quelle est la probabilité de tirer une boule bleue ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Nombre de boules vertes', calc: calcLine('Vertes', `${frac('1', '4')} × ${tot}`, `${v} boules`), response: `Il y a <strong>${v} boules vertes</strong>.` },
                  { title: 'Question 2 — Boules bleues & Probabilité', calc: `${calcLine('Bleues', `${tot} − (${v} + ${r})`, `${b} boules`)}<div style="margin-top:6px;">${calcLine('P(Bleue)', frac(String(b), String(tot)), simpFrac(b, tot))}</div>`, response: `Il y a <strong>${b} boules bleues</strong>, soit P(Bleue) = <strong>${simpFrac(b, tot)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Défi : Le dé truqué', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Somme des probabilités égale à 1', 'Modélisation'],
            hint: `Si les faces 1, 2, 3, 4 et 5 ont chacune une probabilité de <strong>0,14</strong>, calcule d'abord leur somme totale.`,
            statement: `<p>Un dé à 6 faces est truqué : les faces 1, 2, 3, 4 et 5 ont toutes la même probabilité <strong>0,14</strong> d'apparaître.</p>
              <ol>
                <li>Quelle est la probabilité d'obtenir la face <strong>6</strong> ?</li>
                <li>Quelle est la probabilité d'obtenir un <strong>nombre pair</strong> (2, 4 ou 6) avec ce dé truqué ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Probabilité du 6', calc: calcLine('P(6)', '1 − (5 × 0,14) = 1 − 0,70', '0,30'), response: `La probabilité d'obtenir 6 est de <strong>0,30</strong> (30 %).` },
              { title: 'Question 2 — Probabilité d’un nombre pair', calc: calcLine('P(pair)', '0,14 + 0,14 + 0,30', '0,58 (58 %)'), response: `La probabilité d'obtenir un nombre pair est de <strong>0,58</strong> (58 %).` }
            ],
            generate() {
              const p = pick([0.12, 0.14, 0.15, 0.16]);
              const p6 = Math.round((1 - 5 * p) * 100) / 100;
              const pPair = Math.round((2 * p + p6) * 100) / 100;
              return {
                hint: `Si les faces 1 à 5 ont chacune une probabilité de <strong>${fmtFr(p)}</strong>, calcule d'abord 5 × ${fmtFr(p)}.`,
                statement: `<p>Un dé à 6 faces est truqué : les faces 1, 2, 3, 4 et 5 ont toutes la même probabilité <strong>${fmtFr(p)}</strong> d'apparaître.</p>
                  <ol>
                    <li>Quelle est la probabilité d'obtenir la face <strong>6</strong> ?</li>
                    <li>Quelle est la probabilité d'obtenir un <strong>nombre pair</strong> (2, 4 ou 6) avec ce dé truqué ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Probabilité du 6', calc: calcLine('P(6)', `1 − (5 × ${fmtFr(p)}) = 1 − ${fmtFr(5 * p)}`, fmtFr(p6)), response: `La probabilité d'obtenir 6 est de <strong>${fmtFr(p6)}</strong> (${Math.round(p6 * 100)} %).` },
                  { title: 'Question 2 — Probabilité d’un nombre pair', calc: calcLine('P(pair)', `${fmtFr(p)} + ${fmtFr(p)} + ${fmtFr(p6)}`, `${fmtFr(pPair)} (${Math.round(pPair * 100)} %)`), response: `La probabilité d'obtenir un nombre pair est de <strong>${fmtFr(pPair)}</strong>.` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : FRÉQUENCES, STABILISATION & COMPARAISON DE JEUX
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Fréquences, Simulations & Comparaison de jeux',
        exercises: [
          {
            num: 13, title: 'Fréquence observée vs Probabilité théorique', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Fréquence expérimentale', 'Fluctuation d’échantillonnage'],
            hint: `Sur un petit nombre de lancers, il est tout à fait normal que la fréquence observée s'éloigne un peu de 0,5.`,
            statement: `<p>Inès lance une pièce de monnaie équilibrée <strong>20 fois</strong> et obtient <strong>13 fois Pile</strong>.</p>
              <ol>
                <li>Quelle est la <strong>fréquence observée</strong> de Pile sur cette expérience ?</li>
                <li>Quelle est la <strong>probabilité théorique</strong> d'obtenir Pile ?</li>
                <li>Peut-on affirmer que la pièce est truquée ? Explique.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Fréquence observée', calc: calcLine('f(Pile)', frac('13', '20'), '0,65 (65 %)'), response: `La fréquence observée est de <strong>0,65</strong>.` },
              { title: 'Question 2 — Probabilité théorique', calc: calcLine('P(Pile)', frac('1', '2'), '0,5 (50 %)'), response: `La probabilité théorique est de <strong>0,5</strong>.` },
              { title: 'Question 3 — Pièce truquée ?', response: `<strong>Non</strong> : 20 lancers est un échantillon beaucoup trop petit. L'écart entre 0,65 et 0,5 est dû au hasard (fluctuation d'échantillonnage).` }
            ],
            generate() {
              const n = pick([20, 25, 40]);
              const k = n === 20 ? pick([12, 13, 14]) : (n === 25 ? pick([15, 16, 17]) : pick([24, 26, 27]));
              const f = Math.round((k / n) * 1000) / 1000;
              return {
                statement: `<p>Inès lance une pièce de monnaie équilibrée <strong>${n} fois</strong> et obtient <strong>${k} fois Pile</strong>.</p>
                  <ol>
                    <li>Quelle est la <strong>fréquence observée</strong> de Pile sur cette expérience ?</li>
                    <li>Quelle est la <strong>probabilité théorique</strong> d'obtenir Pile ?</li>
                    <li>Peut-on affirmer que la pièce est truquée ? Explique.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Fréquence observée', calc: calcLine('f(Pile)', frac(String(k), String(n)), `${fmtFr(f)} (${fmtFr(f * 100)} %)`), response: `La fréquence observée est de <strong>${fmtFr(f)}</strong>.` },
                  { title: 'Question 2 — Probabilité théorique', calc: calcLine('P(Pile)', frac('1', '2'), '0,5 (50 %)'), response: `La probabilité théorique est de <strong>0,5</strong>.` },
                  { title: 'Question 3 — Pièce truquée ?', response: `<strong>Non</strong> : ${n} lancers est un échantillon trop petit ; l'écart est dû à la fluctuation d'échantillonnage.` }
                ]
              };
            }
          },
          {
            num: 14, title: 'Loi des grands nombres (Simulation informatique)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Stabilisation des fréquences', 'Simulation'],
            hint: `Plus le nombre de lancers est grand, plus la fréquence se rapproche de la probabilité théorique <strong>${frac('1', '6')} ≈ 0,167</strong>.`,
            statement: `<p>On simule sur ordinateur le lancer d'un dé équilibré à 6 faces et on note la fréquence d'apparition du <strong>6</strong> :</p>
              <table class="math-table">
                <thead><tr><th>Nombre de lancers</th><th>10</th><th>100</th><th>1 000</th><th>10 000</th></tr></thead>
                <tbody><tr><td class="row-label">Fréquence du « 6 »</td><td>0,300</td><td>0,190</td><td>0,171</td><td>0,166</td></tr></tbody>
              </table>
              <ol>
                <li>Vers quelle valeur semble se stabiliser la fréquence du « 6 » ?</li>
                <li>Compare cette valeur à la fraction <strong>${frac('1', '6')}</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Observation', response: `Quand le nombre de lancers augmente, la fréquence se stabilise autour de <strong>0,166…</strong>.` },
              { title: 'Question 2 — Lien avec la probabilité', calc: calcLine(frac('1', '6'), '1 ÷ 6', '0,167', '≈'), response: `La fréquence observée se rapproche de la <strong>probabilité théorique ${frac('1', '6')}</strong> : c'est la loi des grands nombres.` }
            ]
          },
          {
            num: 15, title: 'Estimer une probabilité par expérience (Lancer de bouchon)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Estimation d’une probabilité par fréquence'],
            hint: `Pour un objet asymétrique (bouchon, punaise), on ne peut pas utiliser l'équiprobabilité : on utilise la fréquence sur un grand nombre de lancers !`,
            statement: `<p>Des élèves lancent un bouchon de bouteille en plastique <strong>500 fois</strong>. Il retombe <strong>315 fois</strong> sur le dos et <strong>185 fois</strong> sur le ventre.</p>
              <ol>
                <li>Calcule la fréquence d'apparition de chaque position.</li>
                <li>Quelle estimation peut-on donner de la probabilité que le bouchon retombe sur le dos ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Fréquences', calc: `${calcLine('Dos', frac('315', '500'), '0,63 (63 %)')}<div style="margin-top:6px;">${calcLine('Ventre', frac('185', '500'), '0,37 (37 %)')}</div>`, response: `Dos : <strong>63 %</strong> ; Ventre : <strong>37 %</strong>.` },
              { title: 'Question 2 — Estimation de P(Dos)', response: `Sur 500 lancers, on peut estimer que <strong>P(Dos) ≈ 0,63</strong>.` }
            ],
            generate() {
              const tot = 500, dos = pick([285, 295, 305, 315, 325, 335]), ventre = tot - dos;
              return {
                statement: `<p>Des élèves lancent un bouchon de bouteille en plastique <strong>500 fois</strong>. Il retombe <strong>${dos} fois</strong> sur le dos et <strong>${ventre} fois</strong> sur le ventre.</p>
                  <ol>
                    <li>Calcule la fréquence d'apparition de chaque position.</li>
                    <li>Quelle estimation peut-on donner de la probabilité que le bouchon retombe sur le dos ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Fréquences', calc: `${calcLine('Dos', frac(String(dos), '500'), `${fmtFr(dos / 500)} (${dos / 5} %)`)}<div style="margin-top:6px;">${calcLine('Ventre', frac(String(ventre), '500'), `${fmtFr(ventre / 500)} (${ventre / 5} %)`)}</div>`, response: `Dos : <strong>${dos / 5} %</strong> ; Ventre : <strong>${ventre / 5} %</strong>.` },
                  { title: 'Question 2 — Estimation de P(Dos)', response: `On estime que <strong>P(Dos) ≈ ${fmtFr(dos / 500)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 16, title: "Cherche l'erreur ! (Le hasard a-t-il une mémoire ?)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Indépendance des lancers'],
            hint: `Un dé équilibré n'a pas de mémoire : le 6<sup>e</sup> lancer est totalement indépendant des 5 précédents !`,
            statement: `<p>Victor lance un dé équilibré 5 fois de suite et n'obtient aucun 6. Avant le 6<sup>e</sup> lancer, il déclare : « Cette fois, j'ai beaucoup plus de chances de faire un 6 car il n'est pas encore sorti ! »</p>
              <p>Victor a-t-il raison ? Quelle est exactement sa probabilité de faire un 6 au 6<sup>e</sup> lancer ?</p>`,
            steps: [
              { title: 'Analyse & Réponse', response: `<strong>Victor a tort !</strong> Le hasard n'a <strong>aucune mémoire</strong> : les lancers sont indépendants. Au 6<sup>e</sup> lancer, la probabilité d'obtenir 6 reste exactement <strong>${frac('1', '6')}</strong>.` }
            ]
          },
          {
            num: 17, title: 'Quel sac choisir pour gagner ?', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Comparer deux probabilités', 'Fractions'],
            hint: `Calcule la probabilité de gagner dans chaque sac (en fraction ou en %), puis compare-les !`,
            statement: `<p>Pour gagner un lot, il faut tirer une bille <strong>dorée</strong>. Tu as le choix entre deux sacs :</p>
              <ul>
                <li><strong>Sac A :</strong> 3 billes dorées et 7 billes blanches ;</li>
                <li><strong>Sac B :</strong> 5 billes dorées et 15 billes blanches.</li>
              </ul>
              <p>Quel sac te donne le plus de chances de gagner ? Justifie par un calcul.</p>`,
            steps: [
              { title: 'Étape 1 — Probabilité dans chaque sac', calc: `${calcLine('Sac A', frac('3', '3 + 7'), `${frac('3', '10')} = 30 %`)}<div style="margin-top:6px;">${calcLine('Sac B', frac('5', '5 + 15'), `${frac('5', '20')} = 25 %`)}</div>`, response: `Sac A : <strong>30 %</strong> • Sac B : <strong>25 %</strong>.` },
              { title: 'Étape 2 — Choix optimal', response: `30 % &gt; 25 % : il faut choisir le <strong>Sac A</strong> (même s'il contient moins de billes dorées en nombre, la proportion y est plus grande !).` }
            ],
            generate() {
              const gA = randInt(2, 4), totA = 10, bA = totA - gA;
              const gB = randInt(4, 9), totB = 20, bB = totB - gB;
              const pA = gA * 10, pB = gB * 5;
              const win = pA > pB ? 'le Sac A' : (pB > pA ? 'le Sac B' : 'n’importe lequel (chances égales)');
              return {
                statement: `<p>Pour gagner un lot, il faut tirer une bille <strong>dorée</strong>. Tu as le choix entre deux sacs :</p>
                  <ul>
                    <li><strong>Sac A :</strong> ${gA} billes dorées et ${bA} billes blanches ;</li>
                    <li><strong>Sac B :</strong> ${gB} billes dorées et ${bB} billes blanches.</li>
                  </ul>
                  <p>Quel sac te donne le plus de chances de gagner ? Justifie.</p>`,
                steps: [
                  { title: 'Étape 1 — Probabilité dans chaque sac', calc: `${calcLine('Sac A', frac(String(gA), '10'), `${pA} %`)}<div style="margin-top:6px;">${calcLine('Sac B', frac(String(gB), '20'), `${pB} %`)}</div>`, response: `Sac A : <strong>${pA} %</strong> • Sac B : <strong>${pB} %</strong>.` },
                  { title: 'Étape 2 — Conclusion', response: `Il faut choisir <strong>${win}</strong>.` }
                ]
              };
            }
          },
          {
            num: 18, title: 'Prévoir le nombre de gagnants à la kermesse', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Application de la probabilité à un grand effectif'],
            hint: `Multiplie le nombre de participants (400) par la probabilité de gagner !`,
            statement: `<p>À la kermesse du collège, chaque joueur tire une boule dans une urne contenant <strong>3 boules gagnantes</strong> sur <strong>20 boules</strong> (puis la remet dans l'urne).</p>
              <p>On attend environ <strong>400 participants</strong> dans la journée. Combien de lots les organisateurs doivent-ils prévoir environ ?</p>`,
            steps: [
              { title: 'Étape 1 — Probabilité de gagner', calc: calcLine('P(Gagner)', frac('3', '20'), '0,15 (15 %)'), response: `Chaque joueur a <strong>15 %</strong> de chances de gagner.` },
              { title: 'Étape 2 — Estimation du nombre de lots', calc: calcLine('Lots', `400 × ${frac('3', '20')} = 400 × 0,15`, '60 lots'), response: `Les organisateurs doivent prévoir environ <strong>60 lots</strong> (un peu plus par sécurité).` }
            ],
            generate() {
              const cfg = pick([
                { win: 3, tot: 20, players: 400 },
                { win: 4, tot: 25, players: 500 },
                { win: 2, tot: 20, players: 350 },
                { win: 5, tot: 20, players: 320 }
              ]);
              const pct = (cfg.win * 100) / cfg.tot;
              const lots = (cfg.players * cfg.win) / cfg.tot;
              return {
                hint: `Multiplie le nombre de participants (${cfg.players}) par la probabilité de gagner (${cfg.win}/${cfg.tot}) !`,
                statement: `<p>À la kermesse du collège, chaque joueur tire une boule dans une urne contenant <strong>${cfg.win} boules gagnantes</strong> sur <strong>${cfg.tot} boules</strong> (puis la remet dans l'urne).</p>
                  <p>On attend environ <strong>${cfg.players} participants</strong> dans la journée. Combien de lots les organisateurs doivent-ils prévoir environ ?</p>`,
                steps: [
                  { title: 'Étape 1 — Probabilité de gagner', calc: calcLine('P(Gagner)', frac(String(cfg.win), String(cfg.tot)), `${fmtFr(cfg.win / cfg.tot)} (${fmtFr(pct)} %)`), response: `Chaque joueur a <strong>${fmtFr(pct)} %</strong> de chances de gagner.` },
                  { title: 'Étape 2 — Estimation du nombre de lots', calc: calcLine('Lots', `${cfg.players} × ${frac(String(cfg.win), String(cfg.tot))}`, `${lots} lots`), response: `Les organisateurs doivent prévoir environ <strong>${lots} lots</strong>.` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : EXPÉRIENCES À 2 ÉPREUVES (ARBRES, TABLEAUX & BREVET)
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Expériences à 2 épreuves (Arbres, Tableaux & Brevet)',
        exercises: [
          {
            num: 19, title: 'Lancer de deux pièces de monnaie', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Expérience à 2 épreuves', 'Arbre des issues'],
            hint: `Liste les <strong>4 issues équiprobables</strong> : (P ; P), (P ; F), (F ; P) et (F ; F) !`,
            statement: `<p>On lance <strong>deux pièces de monnaie équilibrées</strong> (une pièce de 1 € et une pièce de 2 €) et on note le côté obtenu (Pile ou Face) pour chacune.</p>
              <ol>
                <li>Liste toutes les issues possibles (il y en a 4).</li>
                <li>Quelle est la probabilité d'obtenir <strong>deux fois Pile</strong> ?</li>
                <li>Quelle est la probabilité d'obtenir <strong>exactement un Pile et un Face</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Arbre des 4 issues', calc: svgProbTree({ lvl1: ['P', 'F'], lvl2: ['P', 'F'], caption: 'Arbre des 4 issues équiprobables' }), response: `Les 4 issues équiprobables sont : <strong>(P ; P)</strong>, <strong>(P ; F)</strong>, <strong>(F ; P)</strong> et <strong>(F ; F)</strong>.` },
              { title: 'Question 2 — Deux fois Pile', calc: calcLine('P(P ; P)', frac('1', '4'), '0,25 = 25 %'), response: `P(deux fois Pile) = <strong>${frac('1', '4')}</strong>.` },
              { title: 'Question 3 — Un Pile et un Face', calc: calcLine('P(1 P et 1 F)', `${frac('2', '4')} ((P;F) et (F;P))`, `${frac('1', '2')} = 50 %`), response: `Il y a 2 issues favorables sur 4, donc P = <strong>${frac('1', '2')}</strong> (50 %).` }
            ],
            generate() {
              const target = pick(['Face', 'Pile']);
              const code = target === 'Pile' ? '(P ; P)' : '(F ; F)';
              return {
                statement: `<p>On lance <strong>deux pièces de monnaie équilibrées</strong> (une pièce de 1 € et une pièce de 2 €) et on note le côté obtenu (Pile ou Face) pour chacune.</p>
                  <ol>
                    <li>Construis l'arbre des issues possibles (il y en a 4).</li>
                    <li>Quelle est la probabilité d'obtenir <strong>deux fois ${target}</strong> ?</li>
                    <li>Quelle est la probabilité d'obtenir <strong>deux côtés différents</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Arbre des 4 issues', calc: svgProbTree({ lvl1: ['P', 'F'], lvl2: ['P', 'F'], caption: 'Arbre des 4 issues équiprobables' }), response: `Les 4 issues équiprobables sont : <strong>(P ; P)</strong>, <strong>(P ; F)</strong>, <strong>(F ; P)</strong> et <strong>(F ; F)</strong>.` },
                  { title: `Question 2 — Deux fois ${target}`, calc: calcLine(`P${code}`, frac('1', '4'), '0,25 = 25 %'), response: `P(deux fois ${target}) = <strong>${frac('1', '4')}</strong> (25 %).` },
                  { title: 'Question 3 — Deux côtés différents', calc: calcLine('P(différents)', `${frac('2', '4')} ((P;F) et (F;P))`, `${frac('1', '2')} = 50 %`), response: `P(deux côtés différents) = <strong>${frac('1', '2')}</strong> (50 %).` }
                ]
              };
            }
          },
          {
            num: 20, title: 'Tableau à double entrée : Somme de deux dés', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Tableau à double entrée', 'Expérience à 2 épreuves'],
            hint: `Avec 2 dés à 6 faces, il y a <strong>6 × 6 = 36 issues équiprobables</strong> !`,
            statement: `<p>On lance deux dés équilibrés à 6 faces et on <strong>additionne</strong> les deux nombres obtenus.</p>
              <table class="math-table" style="font-size:0.88em;">
                <thead><tr><th>+</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead>
                <tbody>
                  <tr><th>1</th><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td></tr>
                  <tr><th>2</th><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td></tr>
                  <tr><th>3</th><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td></tr>
                  <tr><th>4</th><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td><td>10</td></tr>
                  <tr><th>5</th><td>6</td><td>7</td><td>8</td><td>9</td><td>10</td><td>11</td></tr>
                  <tr><th>6</th><td>7</td><td>8</td><td>9</td><td>10</td><td>11</td><td>12</td></tr>
                </tbody>
              </table>
              <ol>
                <li>Quelle est la probabilité d'obtenir une somme égale à <strong>7</strong> ?</li>
                <li>Quelle est la probabilité d'obtenir une somme égale à <strong>10</strong> ?</li>
                <li>Quelle est la probabilité d'obtenir un <strong>double</strong> (même chiffre sur les deux dés) ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Somme égale à 7', calc: calcLine('P(7)', frac('6', '36'), frac('1', '6')), response: `Le 7 apparaît 6 fois sur 36 : <strong>P(7) = ${frac('1', '6')}</strong> (c'est la somme la plus probable).` },
              { title: 'Question 2 — Somme égale à 10', calc: calcLine('P(10)', `${frac('3', '36')} ((4;6), (5;5), (6;4))`, frac('1', '12')), response: `<strong>P(10) = ${frac('1', '12')}</strong>.` },
              { title: 'Question 3 — Obtenir un double', calc: calcLine('P(double)', frac('6', '36'), frac('1', '6')), response: `Il y a 6 doubles sur 36 issues : <strong>P(double) = ${frac('1', '6')}</strong>.` }
            ]
          },
          {
            num: 21, title: 'Tirage successif AVEC remise', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Tirage avec remise', 'Expérience à 2 épreuves'],
            hint: `Comme on <strong>remet</strong> la première boule dans le sac, il y a toujours <strong>3 boules</strong> au 2<sup>e</sup> tirage → 3 × 3 = <strong>9 issues</strong>.`,
            statement: `<p>Un sac contient <strong>3 jetons</strong> numérotés <strong>1</strong>, <strong>2</strong> et <strong>3</strong>. On tire un premier jeton, on note son numéro, on le <strong>remet dans le sac</strong>, puis on en tire un deuxième.</p>
              <ol>
                <li>Combien y a-t-il d'issues au total ?</li>
                <li>Quelle est la probabilité de tirer <strong>deux fois le même numéro</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Nombre total d’issues', calc: calcLine('Issues', '3 × 3', '9 issues'), response: `Les 9 issues sont : (1;1), (1;2), (1;3), (2;1), (2;2), (2;3), (3;1), (3;2), (3;3).` },
              { title: 'Question 2 — Deux fois le même numéro', calc: calcLine('P', `${frac('3', '9')} ((1;1), (2;2), (3;3))`, frac('1', '3')), response: `La probabilité est de <strong>${frac('1', '3')}</strong>.` }
            ],
            generate() {
              const n = pick([3, 4, 5]);
              const tot = n * n;
              const nums = Array.from({ length: n }, (_, i) => i + 1).join(', ');
              return {
                hint: `Comme on <strong>remet</strong> le premier jeton dans le sac, il y a toujours <strong>${n} jetons</strong> au 2<sup>e</sup> tirage → ${n} × ${n} = <strong>${tot} issues</strong>.`,
                statement: `<p>Un sac contient <strong>${n} jetons</strong> numérotés <strong>${nums}</strong>. On tire un premier jeton, on note son numéro, on le <strong>remet dans le sac</strong>, puis on en tire un deuxième.</p>
                  <ol>
                    <li>Combien y a-t-il d'issues au total ?</li>
                    <li>Quelle est la probabilité de tirer <strong>deux fois le même numéro</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Nombre total d’issues', calc: calcLine('Issues', `${n} × ${n}`, `${tot} issues`), response: `Il y a <strong>${tot} issues</strong> équiprobables.` },
                  { title: 'Question 2 — Deux fois le même numéro', calc: calcLine('P', frac(String(n), String(tot)), frac('1', String(n))), response: `Il y a ${n} doubles sur ${tot} issues, donc P = <strong>${frac('1', String(n))}</strong>.` }
                ]
              };
            }
          },
          {
            num: 22, title: 'Tirage successif SANS remise', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Tirage sans remise', 'Expérience à 2 épreuves'],
            hint: `Attention ! On ne remet <strong>pas</strong> le 1<sup>er</sup> jeton : il ne reste que <strong>2 jetons</strong> au 2<sup>e</sup> tirage → 3 × 2 = <strong>6 issues</strong> !`,
            statement: `<p>On reprend le même sac avec les 3 jetons <strong>1</strong>, <strong>2</strong> et <strong>3</strong>, mais cette fois on tire un jeton, on le garde de côté (<strong>sans remise</strong>), puis on en tire un second.</p>
              <ol>
                <li>Liste les 6 issues possibles.</li>
                <li>Quelle est la probabilité que la <strong>somme des deux jetons soit égale à 4</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Les 6 issues sans remise', response: `Les 6 issues sont : <strong>(1;2)</strong>, <strong>(1;3)</strong>, <strong>(2;1)</strong>, <strong>(2;3)</strong>, <strong>(3;1)</strong> et <strong>(3;2)</strong>.` },
              { title: 'Question 2 — Somme égale à 4', calc: calcLine('P(somme = 4)', `${frac('2', '6')} ((1;3) et (3;1))`, frac('1', '3')), response: `La probabilité que la somme vaille 4 est <strong>${frac('1', '3')}</strong>.` }
            ],
            generate() {
              const target = pick([3, 4, 5]);
              const pairsTxt = target === 3 ? '(1;2) et (2;1)' : (target === 4 ? '(1;3) et (3;1)' : '(2;3) et (3;2)');
              return {
                statement: `<p>On reprend le même sac avec les 3 jetons <strong>1</strong>, <strong>2</strong> et <strong>3</strong>, mais cette fois on tire un jeton, on le garde de côté (<strong>sans remise</strong>), puis on en tire un second.</p>
                  <ol>
                    <li>Liste les 6 issues possibles.</li>
                    <li>Quelle est la probabilité que la <strong>somme des deux jetons soit égale à ${target}</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Les 6 issues sans remise', response: `Les 6 issues sont : <strong>(1;2)</strong>, <strong>(1;3)</strong>, <strong>(2;1)</strong>, <strong>(2;3)</strong>, <strong>(3;1)</strong> et <strong>(3;2)</strong>.` },
                  { title: `Question 2 — Somme égale à ${target}`, calc: calcLine(`P(somme = ${target})`, `${frac('2', '6')} (${pairsTxt})`, frac('1', '3')), response: `La probabilité que la somme vaille ${target} est <strong>${frac('1', '3')}</strong>.` }
                ]
              };
            }
          },
          {
            num: 23, title: 'Dénombrement par arbre : Tenues de sport', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Arbre de choix', 'Équiprobabilité'],
            hint: `3 maillots × 2 shorts = <strong>6 tenues</strong> possibles au total !`,
            statement: `<p>Dans son sac de sport, Fatima a <strong>3 maillots</strong> (rouge, bleu, noir) et <strong>2 shorts</strong> (noir, blanc). Dans le noir, elle prend un maillot et un short au hasard.</p>
              <ol>
                <li>Combien de tenues différentes peut-elle obtenir ?</li>
                <li>Quelle est la probabilité qu'elle soit habillée <strong>tout en noir</strong> ?</li>
                <li>Quelle est la probabilité qu'elle porte un <strong>short blanc</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Arbre des 6 tenues', calc: calcLine('Tenues', '3 × 2', '6 tenues') + svgProbTree({ lvl1: ['Rouge', 'Bleu', 'Noir'], lvl2: ['Noir', 'Blanc'], caption: 'Arbre des 3 × 2 = 6 tenues possibles' }), response: `Il y a <strong>6 tenues</strong> équiprobables.` },
              { title: 'Question 2 — Tout en noir', calc: calcLine('P(Noir ; Noir)', frac('1', '6'), frac('1', '6')), response: `P(tout en noir) = <strong>${frac('1', '6')}</strong>.` },
              { title: 'Question 3 — Short blanc', calc: calcLine('P(Short blanc)', frac('3', '6'), `${frac('1', '2')} = 50 %`), response: `P(short blanc) = <strong>${frac('1', '2')}</strong> (50 %).` }
            ],
            generate() {
              const cfg = pick([
                { m: ['Rouge', 'Bleu', 'Noir'], s: ['Noir', 'Blanc'], match: 'Noir' },
                { m: ['Vert', 'Bleu', 'Noir', 'Blanc'], s: ['Noir', 'Gris'], match: 'Noir' },
                { m: ['Bleu', 'Rouge', 'Jaune'], s: ['Bleu', 'Noir', 'Blanc'], match: 'Bleu' }
              ]);
              const tot = cfg.m.length * cfg.s.length;
              const sTarget = cfg.s[cfg.s.length - 1];
              return {
                hint: `${cfg.m.length} maillots × ${cfg.s.length} shorts = <strong>${tot} tenues</strong> possibles au total !`,
                statement: `<p>Dans son sac de sport, Fatima a <strong>${cfg.m.length} maillots</strong> (${cfg.m.join(', ')}) et <strong>${cfg.s.length} shorts</strong> (${cfg.s.join(', ')}). Dans le noir, elle prend un maillot et un short au hasard.</p>
                  <ol>
                    <li>Combien de tenues différentes peut-elle obtenir ?</li>
                    <li>Quelle est la probabilité qu'elle soit habillée <strong>tout en ${cfg.match.toLowerCase()}</strong> ?</li>
                    <li>Quelle est la probabilité qu'elle porte un <strong>short ${sTarget.toLowerCase()}</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Arbre des ${tot} tenues`, calc: calcLine('Tenues', `${cfg.m.length} × ${cfg.s.length}`, `${tot} tenues`) + (tot <= 9 ? svgProbTree({ lvl1: cfg.m, lvl2: cfg.s, caption: `Arbre des ${tot} tenues possibles` }) : ''), response: `Il y a <strong>${tot} tenues</strong> équiprobables.` },
                  { title: `Question 2 — Tout en ${cfg.match.toLowerCase()}`, calc: calcLine(`P(${cfg.match} ; ${cfg.match})`, frac('1', String(tot)), frac('1', String(tot))), response: `P = <strong>${frac('1', String(tot))}</strong>.` },
                  { title: `Question 3 — Short ${sTarget.toLowerCase()}`, calc: calcLine(`P(Short ${sTarget.toLowerCase()})`, frac(String(cfg.m.length), String(tot)), simpFrac(cfg.m.length, tot)), response: `P(short ${sTarget.toLowerCase()}) = <strong>${simpFrac(cfg.m.length, tot)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 24, title: 'Tâche complexe (Brevet) : Le jeu des deux roues', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Tableau à double entrée & Probabilités'],
            hint: `Construis un tableau à double entrée <strong>4 × 3 = 12 cases</strong> en multipliant les deux numéros obtenus !`,
            statement: `<p>Pour la tombola du voyage scolaire, un jeu utilise <strong>deux roues équilibrées</strong> :</p>
              <ul>
                <li><strong>Roue 1 :</strong> 4 secteurs égaux numérotés <strong>1 ; 2 ; 3 ; 4</strong> ;</li>
                <li><strong>Roue 2 :</strong> 3 secteurs égaux numérotés <strong>1 ; 2 ; 3</strong>.</li>
              </ul>
              <p>On fait tourner les deux roues et on calcule le <strong>produit</strong> des deux nombres. Un joueur gagne un lot si le produit est <strong>supérieur ou égal à 6</strong>.</p>
              <ol>
                <li>Dresse le tableau à double entrée des 12 produits possibles.</li>
                <li>Quelle est la probabilité de <strong>gagner un lot</strong> ?</li>
                <li>Quelle est la probabilité de <strong>perdre</strong> ?</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Tableau des 12 produits',
                table: `<table class="math-table">
                  <thead><tr><th>×</th><th>1</th><th>2</th><th>3</th></tr></thead>
                  <tbody>
                    <tr><th>1</th><td>1</td><td>2</td><td>3</td></tr>
                    <tr><th>2</th><td>2</td><td>4</td><td class="found-cell">6</td></tr>
                    <tr><th>3</th><td>3</td><td class="found-cell">6</td><td class="found-cell">9</td></tr>
                    <tr><th>4</th><td>4</td><td class="found-cell">8</td><td class="found-cell">12</td></tr>
                  </tbody>
                </table>`,
                response: `Il y a <strong>12 issues équiprobables</strong>, dont <strong>5 produits ≥ 6</strong> (cases vertes).`
              },
              { title: 'Question 2 — Probabilité de gagner', calc: calcLine('P(Gagner)', frac('5', '12'), '≈ 41,7 %'), response: `La probabilité de gagner est <strong>${frac('5', '12')}</strong>.` },
              { title: 'Question 3 — Probabilité de perdre (contraire)', calc: calcLine('P(Perdre)', `1 − ${frac('5', '12')}`, frac('7', '12')), response: `La probabilité de perdre est <strong>${frac('7', '12')}</strong> (≈ 58,3 %).` }
            ]
          }
        ]
      },
      /* ====================================================================
       * FEUILLE 5 : NOTATIONS ENSEMBLISTES (Ω, ∩, ∪, ∅ — BO 2026)
       * ==================================================================== */
      {
        id: 5, shortName: 'F5', fullName: 'Feuille 5 : Notations ensemblistes (∩, ∪, ∅ — BO 2026)',
        exercises: [
          {
            num: 25, title: 'Univers, Événement et Complémentaire (Exemple BO 2026)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Notations ensemblistes', 'Univers et complémentaire'],
            hint: `Un événement s'écrit entre <strong>accolades { … }</strong> avec toutes les issues qui le réalisent !`,
            statement: `<p>On lance un dé équilibré à 6 faces. L'univers (ensemble des issues) est <strong>Ω = {1 ; 2 ; 3 ; 4 ; 5 ; 6}</strong>.</p>
              <p>On considère l'événement <strong>A : « Obtenir un multiple de 3 »</strong>.</p>
              <ol>
                <li>Écris l'événement <strong>A</strong> sous forme d'ensemble d'issues.</li>
                <li>Écris son <strong>complémentaire</strong> (événement contraire) sous forme d'ensemble.</li>
                <li>Calcule <strong>P(A)</strong> et <strong>P(complémentaire de A)</strong>.</li>
              </ol>`,
            items: [
              { badge: '1. Ensemble A', html: `<span class="ans-value">A = {3 ; 6}</span>` },
              { badge: '2. Complém.', html: `<span class="ans-value">{1 ; 2 ; 4 ; 5}</span>` },
              { badge: '3. Probas', html: `P(A) = <span class="ans-value">${frac('2', '6')} = ${frac('1', '3')}</span> &nbsp;•&nbsp; P(non A) = <span class="ans-value">${frac('2', '3')}</span>` }
            ],
            generate() {
              const cfg = pick([
                { desc: 'Obtenir un multiple de 3', A: [3, 6] },
                { desc: 'Obtenir un nombre pair', A: [2, 4, 6] },
                { desc: 'Obtenir un nombre supérieur ou égal à 5', A: [5, 6] },
                { desc: 'Obtenir un diviseur de 6', A: [1, 2, 3, 6] }
              ]);
              const comp = [1, 2, 3, 4, 5, 6].filter(x => !cfg.A.includes(x));
              return {
                statement: `<p>On lance un dé équilibré à 6 faces. L'univers est <strong>Ω = {1 ; 2 ; 3 ; 4 ; 5 ; 6}</strong>.</p>
                  <p>On considère l'événement <strong>A : « ${cfg.desc} »</strong>.</p>
                  <ol>
                    <li>Écris l'événement <strong>A</strong> sous forme d'ensemble d'issues.</li>
                    <li>Écris son <strong>complémentaire</strong> (événement contraire) sous forme d'ensemble.</li>
                    <li>Calcule <strong>P(A)</strong> et <strong>P(complémentaire de A)</strong>.</li>
                  </ol>`,
                items: [
                  { badge: '1. Ensemble A', html: `<span class="ans-value">A = {${cfg.A.join(' ; ')}}</span>` },
                  { badge: '2. Complém.', html: `<span class="ans-value">{${comp.join(' ; ')}}</span>` },
                  { badge: '3. Probas', html: `P(A) = <span class="ans-value">${simpFrac(cfg.A.length, 6)}</span> &nbsp;•&nbsp; P(non A) = <span class="ans-value">${simpFrac(comp.length, 6)}</span>` }
                ]
              };
            }
          },
          {
            num: 26, title: 'Intersection (A ∩ B) et Réunion (A ∪ B) — Exemple BO 2026', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Intersection A ∩ B', 'Réunion A ∪ B'],
            hint: `• <strong>A ∩ B</strong> (« A inter B ») = issues dans A <strong>ET</strong> dans B.<br>• <strong>A ∪ B</strong> (« A union B ») = issues dans A <strong>OU</strong> dans B.`,
            statement: `<p>On lance un dé équilibré à 6 faces. On note <strong>A = {3 ; 6}</strong> (« multiple de 3 ») et <strong>B = {2 ; 4 ; 6}</strong> (« nombre pair »).</p>
              <ol>
                <li>Détermine l'ensemble <strong>A ∩ B</strong>, verbalise cet événement et calcule <strong>P(A ∩ B)</strong>.</li>
                <li>Détermine l'ensemble <strong>A ∪ B</strong>, verbalise cet événement et calcule <strong>P(A ∪ B)</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Intersection A ∩ B (« A et B »)', calc: calcLine('P(A ∩ B)', 'A ∩ B = {6} (pair ET multiple de 3)', frac('1', '6')), response: `L'intersection est <strong>A ∩ B = {6}</strong> (« obtenir un nombre pair et multiple de 3 »), de probabilité <strong>${frac('1', '6')}</strong>.` },
              { title: 'Question 2 — Réunion A ∪ B (« A ou B »)', calc: calcLine('P(A ∪ B)', `A ∪ B = {2 ; 3 ; 4 ; 6} → ${frac('4', '6')}`, frac('2', '3')) + svgVenn({ labelA: 'A', onlyA: '3', inter: '6', labelB: 'B', onlyB: '2 ; 4', outside: '1 ; 5', caption: 'Diagramme de Venn de A = {3;6} et B = {2;4;6}' }), response: `La réunion est <strong>A ∪ B = {2 ; 3 ; 4 ; 6}</strong> (« obtenir un multiple de 3 ou un nombre pair »), de probabilité <strong>${frac('2', '3')}</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { dA: 'multiple de 3', A: [3, 6], dB: 'nombre pair', B: [2, 4, 6] },
                { dA: 'nombre ≥ 4', A: [4, 5, 6], dB: 'nombre pair', B: [2, 4, 6] },
                { dA: 'nombre ≤ 3', A: [1, 2, 3], dB: 'nombre impair', B: [1, 3, 5] }
              ]);
              const omega = [1, 2, 3, 4, 5, 6];
              const inter = cfg.A.filter(x => cfg.B.includes(x));
              const union = omega.filter(x => cfg.A.includes(x) || cfg.B.includes(x));
              const onlyA = cfg.A.filter(x => !cfg.B.includes(x));
              const onlyB = cfg.B.filter(x => !cfg.A.includes(x));
              const out = omega.filter(x => !union.includes(x));
              return {
                statement: `<p>On lance un dé équilibré à 6 faces. On note <strong>A = {${cfg.A.join(' ; ')}}</strong> (« ${cfg.dA} ») et <strong>B = {${cfg.B.join(' ; ')}}</strong> (« ${cfg.dB} »).</p>
                  <ol>
                    <li>Détermine l'ensemble <strong>A ∩ B</strong> et calcule <strong>P(A ∩ B)</strong>.</li>
                    <li>Détermine l'ensemble <strong>A ∪ B</strong> et calcule <strong>P(A ∪ B)</strong>.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Intersection A ∩ B (« A et B »)', calc: calcLine('P(A ∩ B)', `A ∩ B = {${inter.join(' ; ')}} → ${frac(String(inter.length), '6')}`, simpFrac(inter.length, 6)), response: `<strong>A ∩ B = {${inter.join(' ; ')}}</strong>, de probabilité <strong>${simpFrac(inter.length, 6)}</strong>.` },
                  { title: 'Question 2 — Réunion A ∪ B (« A ou B »)', calc: calcLine('P(A ∪ B)', `A ∪ B = {${union.join(' ; ')}} → ${frac(String(union.length), '6')}`, simpFrac(union.length, 6)) + svgVenn({ labelA: 'A', onlyA: onlyA.join(' ; ') || '∅', inter: inter.join(' ; '), labelB: 'B', onlyB: onlyB.join(' ; ') || '∅', outside: out.join(' ; ') || 'aucune', caption: 'Diagramme de Venn des événements A et B' }), response: `<strong>A ∪ B = {${union.join(' ; ')}}</strong>, de probabilité <strong>${simpFrac(union.length, 6)}</strong>.` }
                ]
              };
            }
          },
          {
            num: 27, title: "Cherche l'erreur ! (Calculer P(A ∪ B))", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Réunion et intersection'],
            hint: `L'issue <strong>6</strong> appartient-elle aux deux ensembles A et B à la fois ?`,
            statement: `<p>Dans l'exercice 26 (A = {3 ; 6} et B = {2 ; 4 ; 6}), Jade calcule P(A ∪ B) en additionnant directement : P(A) + P(B) = ${frac('2', '6')} + ${frac('3', '6')} = <strong>${frac('5', '6')}</strong>.</p>
              <ol>
                <li>Explique pourquoi le résultat de Jade (${frac('5', '6')}) est faux.</li>
                <li>Quelle formule corrigée relie P(A ∪ B), P(A), P(B) et P(A ∩ B) ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Jade', response: `Jade a compté l'issue <strong>6</strong> <strong>deux fois</strong> (une fois dans A et une fois dans B) !` },
              { title: 'Question 2 — Formule exacte', calc: calcLine('P(A ∪ B)', `P(A) + P(B) − P(A ∩ B) = ${frac('2', '6')} + ${frac('3', '6')} − ${frac('1', '6')}`, `${frac('4', '6')} = ${frac('2', '3')}`), response: `Il faut soustraire l'intersection comptée en double : <strong>P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</strong>.` }
            ]
          },
          {
            num: 28, title: 'Urne de 10 jetons numérotés : ∩, ∪ et complémentaire', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Notations ensemblistes', 'Intersection, réunion et complémentaire'],
            hint: `Écris d'abord la liste des numéros de A et de B parmi {1 ; 2 ; 3 ; 4 ; 5 ; 6 ; 7 ; 8 ; 9 ; 10}.`,
            statement: `<p>Une urne contient <strong>10 jetons</strong> numérotés de <strong>1 à 10</strong>. On tire un jeton au hasard. On note :</p>
              <ul>
                <li><strong>A :</strong> « Obtenir un nombre supérieur ou égal à 6 » ;</li>
                <li><strong>B :</strong> « Obtenir un nombre pair ».</li>
              </ul>
              <p>Détermine les ensembles et calcule les probabilités de : <strong>1) A ∩ B</strong> &nbsp;•&nbsp; <strong>2) A ∪ B</strong> &nbsp;•&nbsp; <strong>3) Complémentaire de A</strong>.</p>`,
            items: [
              { badge: '1. A ∩ B', html: `{6 ; 8 ; 10} → <span class="ans-value">${frac('3', '10')} = 0,3</span>` },
              { badge: '2. A ∪ B', html: `{2 ; 4 ; 6 ; 7 ; 8 ; 9 ; 10} → <span class="ans-value">${frac('7', '10')} = 0,7</span>` },
              { badge: '3. Non A', html: `{1 ; 2 ; 3 ; 4 ; 5} → <span class="ans-value">${frac('5', '10')} = 0,5</span>` }
            ],
            generate() {
              const s = pick([5, 6, 7, 8]);
              const A = []; for (let i = s; i <= 10; i++) A.push(i);
              const B = [2, 4, 6, 8, 10];
              const inter = A.filter(x => B.includes(x));
              const union = [...new Set([...A, ...B])].sort((x, y) => x - y);
              const compA = []; for (let i = 1; i < s; i++) compA.push(i);
              return {
                statement: `<p>Une urne contient <strong>10 jetons</strong> numérotés de <strong>1 à 10</strong>. On tire un jeton au hasard. On note :</p>
                  <ul>
                    <li><strong>A :</strong> « Obtenir un nombre supérieur ou égal à <strong>${s}</strong> » ;</li>
                    <li><strong>B :</strong> « Obtenir un nombre pair ».</li>
                  </ul>
                  <p>Détermine les ensembles et probabilités de : <strong>1) A ∩ B</strong> &nbsp;•&nbsp; <strong>2) A ∪ B</strong> &nbsp;•&nbsp; <strong>3) Complémentaire de A</strong>.</p>`,
                items: [
                  { badge: '1. A ∩ B', html: `{${inter.join(' ; ')}} → <span class="ans-value">${simpFrac(inter.length, 10)}</span>` },
                  { badge: '2. A ∪ B', html: `{${union.join(' ; ')}} → <span class="ans-value">${simpFrac(union.length, 10)}</span>` },
                  { badge: '3. Non A', html: `{${compA.join(' ; ')}} → <span class="ans-value">${simpFrac(compA.length, 10)}</span>` }
                ]
              };
            }
          },
          {
            num: 29, title: 'Ensemble vide (∅) et événements incompatibles (32 cartes)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Ensemble vide ∅', 'Événements incompatibles'],
            hint: `Deux événements sont <strong>incompatibles</strong> lorsqu'ils ne peuvent pas se réaliser en même temps : leur intersection est l'<strong>ensemble vide ∅</strong> !`,
            statement: `<p>On tire une carte au hasard dans un jeu de <strong>32 cartes</strong>. On considère les événements :</p>
              <ul>
                <li><strong>C :</strong> « Tirer un cœur » ;</li>
                <li><strong>P :</strong> « Tirer un pique » ;</li>
                <li><strong>R :</strong> « Tirer un Roi ».</li>
              </ul>
              <ol>
                <li>Que vaut <strong>C ∩ P</strong> ? Quelle est sa probabilité ?</li>
                <li>Décris l'événement <strong>C ∩ R</strong> et calcule <strong>P(C ∩ R)</strong>.</li>
                <li>Calcule <strong>P(C ∪ P)</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — C ∩ P (Ensemble vide)', calc: calcLine('P(C ∩ P)', 'C ∩ P = ∅ (impossible)', '0'), response: `Une carte ne peut pas être à la fois cœur et pique : <strong>C ∩ P = ∅</strong> et <strong>P(C ∩ P) = 0</strong> (événements incompatibles).` },
              { title: 'Question 2 — C ∩ R (Roi de cœur)', calc: calcLine('P(C ∩ R)', '1 seule carte : Roi de cœur', frac('1', '32')), response: `<strong>C ∩ R = {Roi de cœur}</strong>, donc P(C ∩ R) = <strong>${frac('1', '32')}</strong>.` },
              { title: 'Question 3 — C ∪ P', calc: calcLine('P(C ∪ P)', `${frac('8', '32')} + ${frac('8', '32')} = ${frac('16', '32')}`, frac('1', '2')), response: `Comme C et P sont incompatibles, P(C ∪ P) = <strong>${frac('1', '2')}</strong> (50 %).` }
            ]
          },
          {
            num: 30, title: 'Défi : Enquête au collège (Intersection & Réunion)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Intersection A ∩ B et Réunion A ∪ B'],
            hint: `Parmi les 25 élèves, <strong>4 pratiquent les deux activités</strong> : soustrais ces 4 élèves pour trouver ceux qui font <em>uniquement</em> du sport ou <em>uniquement</em> de la musique !`,
            statement: `<p>Dans une classe de <strong>25 élèves</strong>, on choisit un élève au hasard. On sait que :</p>
              <ul>
                <li><strong>14 élèves</strong> font du sport en club (événement <strong>S</strong>) ;</li>
                <li><strong>9 élèves</strong> font de la musique (événement <strong>M</strong>) ;</li>
                <li><strong>4 élèves</strong> pratiquent les deux activités (<strong>S ∩ M</strong>).</li>
              </ul>
              <ol>
                <li>Calcule <strong>P(S ∩ M)</strong>.</li>
                <li>Combien d'élèves pratiquent <strong>au moins l'une des deux activités</strong> (<strong>S ∪ M</strong>) ? Calcule <strong>P(S ∪ M)</strong>.</li>
                <li>Quelle est la probabilité que l'élève choisi ne pratique <strong>aucune</strong> des deux activités ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — P(S ∩ M)', calc: calcLine('P(S ∩ M)', frac('4', '25'), '0,16 (16 %)'), response: `<strong>P(S ∩ M) = ${frac('4', '25')} = 16 %</strong>.` },
              { title: 'Question 2 — Effectif et probabilité de S ∪ M', calc: `${calcLine('Effectif S ∪ M', '14 + 9 − 4', '19 élèves')}<div style="margin-top:6px;">${calcLine('P(S ∪ M)', frac('19', '25'), '0,76 (76 %)')}</div>`, response: `19 élèves font au moins une activité : <strong>P(S ∪ M) = 76 %</strong>.` },
              { title: 'Question 3 — Aucune activité (complémentaire)', calc: calcLine('P(aucune)', `1 − ${frac('19', '25')} = ${frac('6', '25')}`, '0,24 (24 %)') + svgVenn({ labelA: 'Sport (S)', onlyA: '10', inter: '4', labelB: 'Musique (M)', onlyB: '5', outside: '6', caption: 'Répartition des 25 élèves (10 + 4 + 5 + 6 = 25)' }), response: `<strong>24 %</strong> des élèves (6 élèves) ne pratiquent aucune des deux activités.` }
            ],
            generate() {
              const cfg = pick([
                { tot: 25, s: 14, m: 9, both: 4 },
                { tot: 25, s: 16, m: 10, both: 5 },
                { tot: 20, s: 12, m: 7, both: 3 },
                { tot: 20, s: 11, m: 8, both: 4 }
              ]);
              const onlyS = cfg.s - cfg.both, onlyM = cfg.m - cfg.both;
              const union = cfg.s + cfg.m - cfg.both, none = cfg.tot - union;
              return {
                hint: `Parmi les ${cfg.tot} élèves, <strong>${cfg.both} pratiquent les deux activités</strong> : n'oublie pas de les soustraire une fois pour ne pas les compter en double !`,
                statement: `<p>Dans une classe de <strong>${cfg.tot} élèves</strong>, on choisit un élève au hasard. On sait que :</p>
                  <ul>
                    <li><strong>${cfg.s} élèves</strong> font du sport en club (événement <strong>S</strong>) ;</li>
                    <li><strong>${cfg.m} élèves</strong> font de la musique (événement <strong>M</strong>) ;</li>
                    <li><strong>${cfg.both} élèves</strong> pratiquent les deux activités (<strong>S ∩ M</strong>).</li>
                  </ul>
                  <ol>
                    <li>Calcule <strong>P(S ∩ M)</strong>.</li>
                    <li>Combien d'élèves pratiquent <strong>au moins l'une des deux activités</strong> (<strong>S ∪ M</strong>) ? Calcule <strong>P(S ∪ M)</strong>.</li>
                    <li>Quelle est la probabilité que l'élève choisi ne pratique <strong>aucune</strong> des deux activités ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — P(S ∩ M)', calc: calcLine('P(S ∩ M)', frac(String(cfg.both), String(cfg.tot)), `${fmtFr((cfg.both * 100) / cfg.tot)} %`), response: `<strong>P(S ∩ M) = ${simpFrac(cfg.both, cfg.tot)} (${fmtFr((cfg.both * 100) / cfg.tot)} %)</strong>.` },
                  { title: 'Question 2 — Effectif et probabilité de S ∪ M', calc: `${calcLine('Effectif S ∪ M', `${cfg.s} + ${cfg.m} − ${cfg.both}`, `${union} élèves`)}<div style="margin-top:6px;">${calcLine('P(S ∪ M)', frac(String(union), String(cfg.tot)), `${fmtFr((union * 100) / cfg.tot)} %`)}</div>`, response: `${union} élèves font au moins une activité : <strong>P(S ∪ M) = ${fmtFr((union * 100) / cfg.tot)} %</strong>.` },
                  { title: 'Question 3 — Aucune activité (complémentaire)', calc: calcLine('P(aucune)', `1 − ${frac(String(union), String(cfg.tot))} = ${frac(String(none), String(cfg.tot))}`, `${fmtFr((none * 100) / cfg.tot)} %`) + svgVenn({ labelA: 'Sport (S)', onlyA: String(onlyS), inter: String(cfg.both), labelB: 'Musique (M)', onlyB: String(onlyM), outside: String(none), caption: `Répartition des ${cfg.tot} élèves (${onlyS} + ${cfg.both} + ${onlyM} + ${none} = ${cfg.tot})` }), response: `<strong>${fmtFr((none * 100) / cfg.tot)} %</strong> des élèves (${none} élèves) ne pratiquent aucune des deux activités.` }
                ]
              };
            }
          }
        ]
      }
    ]
  });
})();
