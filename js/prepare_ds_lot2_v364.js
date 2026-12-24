/* ==========================================================================
 * 📚 CONTENU RICHE LOT 2 (CH. 8 À 13) — « JE PRÉPARE MON D.S. » (v364)
 * Architecture d'enseignement explicite + Générateurs aléatoires infinis + SVG :
 *   • Ch. 8  : Statistiques (4 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 9  : Probabilités (4 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 10 : Espace & Volumes (5 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 11 : Cosinus d'un angle aigu (4 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 12 : Transformations : Translation & Rotation (4 parties + Cours Seyès + D.S. A & B /20)
 *   • Ch. 13 : Grandeurs composées : Vitesse, Durées & Débit (4 parties + Cours + D.S. A & B /20)
 * Total Lot 2 : 25 sous-notions aléatoires guidées en micro-étapes + 12 D.S. Blancs /20 !
 * ========================================================================== */
(function () {
  'use strict';

  const DATA = (window.PH_PREP_DS_DATA = window.PH_PREP_DS_DATA || {});

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const fmtFr = (n, dec = 2) => {
    const p = Math.pow(10, dec);
    return String(Math.round(n * p) / p).replace('.', ',');
  };
  const fmtS = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const fr = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const frPlain = (n, d) => {
    const g = gcd(n, d);
    const sn = n / g, sd = d / g;
    return sd === 1 ? String(sn) : `${sn}/${sd}`;
  };
  const frSimp = (n, d) => {
    const g = gcd(n, d);
    const sn = n / g, sd = d / g;
    if (sd === 1) return fmtS(sn);
    return (sn < 0 ? '−' : '') + fr(Math.abs(sn), sd);
  };

  function svgStatBars(pairs, title) {
    const maxV = Math.max(...pairs.map(p => p.eff), 1);
    const n = pairs.length;
    const barW = Math.min(44, Math.floor(230 / n));
    const gap = Math.floor((260 - n * barW) / (n + 1));
    let bars = '';
    pairs.forEach((p, i) => {
      const h = Math.round((p.eff / maxV) * 86);
      const x = 36 + gap + i * (barW + gap);
      const y = 118 - h;
      bars += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="#3b82f6"/>
        <text x="${x + barW / 2}" y="${y - 4}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${p.eff}</text>
        <text x="${x + barW / 2}" y="134" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">${p.val}</text>`;
    });
    return `<svg viewBox="0 0 320 148" class="pds-svg" role="img" aria-label="Diagramme en bâtons">
      <text x="160" y="16" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${title || 'Effectifs par valeur'}</text>
      <line x1="30" y1="118" x2="300" y2="118" stroke="#334155" stroke-width="1.8"/>
      <line x1="30" y1="24" x2="30" y2="118" stroke="#334155" stroke-width="1.8"/>
      ${bars}
    </svg>`;
  }

  function svgUrn(items) {
    // items = [{ col, fill, n, label }]
    let balls = '';
    let idx = 0;
    const total = items.reduce((s, it) => s + it.n, 0);
    items.forEach(it => {
      for (let k = 0; k < it.n; k++) {
        const col = idx % 6;
        const row = Math.floor(idx / 6);
        const cx = 86 + col * 28 + (row % 2 ? 6 : 0);
        const cy = 114 - row * 26;
        balls += `<circle cx="${cx}" cy="${cy}" r="10.5" fill="${it.fill}" stroke="#0f172a" stroke-width="1.4"/>`;
        idx++;
      }
    });
    const leg = items.map(it => `${it.n} ${it.label}`).join(' • ');
    return `<svg viewBox="0 0 320 148" class="pds-svg" role="img" aria-label="Urne de probabilités">
      <path d="M 66 30 L 66 122 Q 66 132 76 132 L 244 132 Q 254 132 254 122 L 254 30" fill="#f8fafc" stroke="#334155" stroke-width="2.4"/>
      ${balls}
      <text x="160" y="18" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">Urne (${total} boules) : ${leg}</text>
    </svg>`;
  }

  function svgSolid(kind, dim1, dim2) {
    if (kind === 'cone') {
      return `<svg viewBox="0 0 300 152" class="pds-svg" role="img" aria-label="Cône de révolution">
        <ellipse cx="150" cy="118" rx="68" ry="18" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
        <line x1="150" y1="22" x2="82" y2="118" stroke="#6d28d9" stroke-width="2.2"/>
        <line x1="150" y1="22" x2="218" y2="118" stroke="#6d28d9" stroke-width="2.2"/>
        <line x1="150" y1="22" x2="150" y2="118" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
        <line x1="150" y1="118" x2="218" y2="118" stroke="#2563eb" stroke-width="2.2"/>
        <rect x="150" y="107" width="11" height="11" fill="none" stroke="#dc2626" stroke-width="1.6"/>
        <text x="158" y="72" font-size="11" font-weight="900" fill="#dc2626">${dim2}</text>
        <text x="184" y="113" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">${dim1}</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 300 152" class="pds-svg" role="img" aria-label="Pyramide à base carrée">
      <polygon points="150,20 76,108 164,132 224,96" fill="#f0fdfa" stroke="#0f766e" stroke-width="2.2"/>
      <line x1="150" y1="20" x2="164" y2="132" stroke="#0f766e" stroke-width="2"/>
      <line x1="76" y1="108" x2="146" y2="80" stroke="#0f766e" stroke-width="1.4" stroke-dasharray="4,3"/>
      <line x1="146" y1="80" x2="224" y2="96" stroke="#0f766e" stroke-width="1.4" stroke-dasharray="4,3"/>
      <line x1="150" y1="20" x2="150" y2="104" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
      <text x="158" y="68" font-size="11" font-weight="900" fill="#dc2626">${dim2}</text>
      <text x="120" y="142" text-anchor="middle" font-size="11" font-weight="900" fill="#0f766e">${dim1}</text>
    </svg>`;
  }

  function svgCosTri(rL, aL, oL, adjTxt, hypTxt, angTxt) {
    return `<svg viewBox="0 0 310 154" class="pds-svg" role="img" aria-label="Triangle rectangle cosinus">
      <polygon points="62,124 246,124 62,28" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.1"/>
      <rect x="62" y="111" width="13" height="13" fill="rgba(220,38,38,0.14)" stroke="#dc2626" stroke-width="1.8"/>
      <path d="M 212 124 A 34 34 0 0 1 217 108" fill="rgba(234,88,12,0.2)" stroke="#ea580c" stroke-width="2"/>
      <text x="48" y="130" font-size="12" font-weight="900">${rL}</text>
      <text x="254" y="130" font-size="12" font-weight="900" fill="#ea580c">${aL}</text>
      <text x="48" y="26" font-size="12" font-weight="900">${oL}</text>
      <text x="200" y="118" text-anchor="end" font-size="11" font-weight="900" fill="#ea580c">${angTxt}</text>
      <text x="152" y="142" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${adjTxt}</text>
      <text x="172" y="66" font-size="11" font-weight="900" fill="#dc2626">${hypTxt}</text>
    </svg>`;
  }

  function svgGridPoint(px, py, qx, qy, lblP, lblQ, showArrow) {
    // Grid from -5 to +5
    const toX = (x) => 160 + x * 24;
    const toY = (y) => 92 - y * 16;
    let lines = '';
    for (let i = -5; i <= 5; i++) {
      lines += `<line x1="${toX(i)}" y1="12" x2="${toX(i)}" y2="172" stroke="${i === 0 ? '#1e293b' : '#cbd5e1'}" stroke-width="${i === 0 ? 1.8 : 0.8}"/>`;
      lines += `<line x1="40" y1="${toY(i)}" x2="280" y2="${toY(i)}" stroke="${i === 0 ? '#1e293b' : '#cbd5e1'}" stroke-width="${i === 0 ? 1.8 : 0.8}"/>`;
    }
    let arrow = '';
    if (showArrow && qx !== null && qy !== null) {
      arrow = `<line x1="${toX(px)}" y1="${toY(py)}" x2="${toX(qx)}" y2="${toY(qy)}" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,3"/>`;
    }
    return `<svg viewBox="0 0 320 184" class="pds-svg" role="img" aria-label="Repère quadrillé">
      ${lines}${arrow}
      <text x="284" y="96" font-size="10" font-weight="900">x</text>
      <text x="166" y="14" font-size="10" font-weight="900">y</text>
      <text x="184" y="104" font-size="9" font-weight="800" fill="#475569">1</text>
      <text x="148" y="80" font-size="9" font-weight="800" fill="#475569">1</text>
      <circle cx="${toX(px)}" cy="${toY(py)}" r="5" fill="#2563eb"/>
      <text x="${toX(px) + 8}" y="${toY(py) - 6}" font-size="11" font-weight="900" fill="#1d4ed8">${lblP}(${px};${py})</text>
      ${qx !== null && qy !== null ? `<circle cx="${toX(qx)}" cy="${toY(qy)}" r="5" fill="#16a34a"/><text x="${toX(qx) + 8}" y="${toY(qy) - 6}" font-size="11" font-weight="900" fill="#15803d">${lblQ}</text>` : ''}
    </svg>`;
  }

  /* ========================================================================
   * CHAPITRE 8 : STATISTIQUES (4 parties + Cours Seyès + D.S. A & B /20)
   * ======================================================================== */
  DATA['statistiques'] = {
    retenir: 'Moyenne pondérée = somme(valeur × effectif) ÷ effectif total. Médiane : valeur centrale de la série RANGÉE dans l’ordre croissant. Étendue = Max − Min. Diagramme circulaire : angle = (effectif ÷ total) × 360°.',
    piege: 'Ne JAMAIS calculer la médiane sans avoir d’abord RANGÉ les valeurs dans l’ordre croissant ! Et pour une moyenne pondérée, on divise par l’EFFECTIF TOTAL (somme des effectifs), pas par le nombre de colonnes.',
    coursSections: [
      {
        title: '1. Moyenne simple et moyenne pondérée',
        boxTitle: 'Formules',
        boxHtml: `• <strong>Moyenne simple :</strong> ${fr('Somme de toutes les valeurs', 'Nombre total de valeurs')}.<br>• <strong>Moyenne pondérée :</strong> ${fr('Somme des produits (valeur × effectif)', 'Effectif total N')}.`,
        seyesTitle: 'Exemple pondéré',
        seyesLines: [
          'Notes : 10 (effectif 2), 14 (effectif 3), 16 (effectif 5) → Effectif total N = 2 + 3 + 5 = 10.',
          'Somme pondérée = 10×2 + 14×3 + 16×5 = 20 + 42 + 80 = 142.',
          'Moyenne = 142 ÷ 10 = 14,2.'
        ],
        trap: 'Erreur classique : diviser par 3 (le nombre de notes différentes) au lieu de 10 (l’effectif total) !'
      },
      {
        title: '2. Médiane et Étendue',
        boxTitle: 'Définitions',
        boxHtml: '• <strong>Étendue</strong> = <strong>Valeur maximale − Valeur minimale</strong> (mesure la dispersion).<br>• <strong>Médiane :</strong> on range d’abord la série dans l’<strong>ordre croissant</strong> :<br>  – Si l’effectif N est <strong>impair</strong> : c’est la valeur exactement au milieu (rang (N+1)/2).<br>  – Si l’effectif N est <strong>pair</strong> : c’est la <strong>moyenne des deux valeurs centrales</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          'N = 5 (impair) : 8 ; 11 ; 12 ; 15 ; 19 → 3ᵉ valeur → Médiane = 12 ; Étendue = 19 − 8 = 11.',
          'N = 6 (pair) : 7 ; 9 ; 10 ; 14 ; 16 ; 18 → milieu entre 10 et 14 → (10 + 14) ÷ 2 = 12.'
        ],
        trap: 'La médiane partage la série en deux groupes de même effectif : au moins 50 % ≤ médiane et au moins 50 % ≥ médiane.'
      },
      {
        title: '3. Fréquences (%) et Diagramme circulaire (360°)',
        boxTitle: 'Proportionnalité des angles',
        boxHtml: `• <strong>Fréquence :</strong> ${fr('Effectif', 'Effectif total')} (en % : × 100). La somme des fréquences vaut 1 (ou 100 %).<br>• <strong>Angle au centre :</strong> <strong>${fr('Effectif', 'Effectif total')} × 360°</strong> (un disque complet mesure 360°).`,
        seyesTitle: 'Exemple',
        seyesLines: [
          'Sur 40 élèves, 10 préfèrent le basket → Fréquence = 10 ÷ 40 = 0,25 = 25 %.',
          'Angle du secteur : 0,25 × 360° = 90° (un quart de disque).'
        ],
        trap: 'Ne pas multiplier par 100° ou 180° : un diagramme circulaire complet fait toujours 360° !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Moyenne pondérée',
        desc: 'Calculer une moyenne à partir d’un tableau d’effectifs ou d’un diagramme.',
        retenir: 'Diviser la somme des (valeur × effectif) par l’effectif TOTAL.',
        gen: () => {
          const sc = pick([
            { pairs: [{ val: 8, eff: 2 }, { val: 12, eff: 3 }, { val: 14, eff: 5 }], tot: 10, sum: 122, avg: 12.2 },
            { pairs: [{ val: 10, eff: 4 }, { val: 14, eff: 2 }, { val: 16, eff: 4 }], tot: 10, sum: 132, avg: 13.2 },
            { pairs: [{ val: 9, eff: 2 }, { val: 12, eff: 4 }, { val: 15, eff: 4 }], tot: 10, sum: 126, avg: 12.6 },
            { pairs: [{ val: 6, eff: 1 }, { val: 10, eff: 3 }, { val: 16, eff: 4 }], tot: 8, sum: 100, avg: 12.5 },
            { pairs: [{ val: 11, eff: 3 }, { val: 13, eff: 2 }, { val: 17, eff: 3 }], tot: 8, sum: 110, avg: 13.75 }
          ]);
          const naiveAvg = Math.round((sc.pairs.reduce((s, p) => s + p.val, 0) / sc.pairs.length) * 10) / 10;
          return {
            enonce: `Voici les notes d’un groupe d’élèves avec leurs effectifs. Calcule la <strong>moyenne pondérée</strong>.`,
            svg: svgStatBars(sc.pairs, 'Notes (en bas) et Effectifs (en haut)'),
            steps: [
              { q: `Calcule d’abord l’<strong>effectif total N</strong> (somme des effectifs) :`, aide: `Additionne ${sc.pairs.map(p => p.eff).join(' + ')}.`, kind: 'num', ans: String(sc.tot), unit: 'élèves', exp: `Effectif total N = <strong>${sc.tot}</strong>.` },
              { q: `Calcule la <strong>somme pondérée</strong> (${sc.pairs.map(p => `${p.val}×${p.eff}`).join(' + ')}) :`, aide: 'Multiplie chaque note par son effectif, puis additionne.', kind: 'num', ans: String(sc.sum), exp: `Somme pondérée = <strong>${sc.sum}</strong>.` },
              { q: `Divise ${sc.sum} par l’effectif total ${sc.tot} pour trouver la <strong>moyenne</strong> :`, aide: `${sc.sum} ÷ ${sc.tot}.`, kind: 'num', ans: String(sc.avg), tol: 0.05, exp: `Moyenne = ${sc.sum} ÷ ${sc.tot} = <strong>${fmtFr(sc.avg)}</strong>.` }
            ],
            finalQ: 'Moyenne pondérée de cette série :',
            finalKind: 'num', finalAns: String(sc.avg), finalTol: 0.05,
            finalTraps: [{ match: String(naiveAvg), msg: `⚠️ Tu as fait la moyenne simple des 3 notes sans tenir compte des effectifs ! Pense à multiplier chaque valeur par son effectif et à diviser par ${sc.tot}.` }],
            finalExp: `Somme = ${sc.sum}, N = ${sc.tot} → Moyenne = <strong>${fmtFr(sc.avg)}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Médiane (impair & pair)',
        desc: 'Ranger une série puis déterminer la valeur médiane.',
        retenir: 'Toujours ranger dans l’ordre croissant ! Si N pair : moyenne des 2 valeurs centrales.',
        gen: () => {
          const isPair = Math.random() < 0.45;
          if (!isPair) {
            const sc = pick([
              { raw: [14, 7, 19, 11, 13], sorted: [7, 11, 13, 14, 19], med: 13 },
              { raw: [18, 9, 15, 6, 12], sorted: [6, 9, 12, 15, 18], med: 12 },
              { raw: [16, 10, 19, 8, 14, 11, 15], sorted: [8, 10, 11, 14, 15, 16, 19], med: 14 },
              { raw: [25, 12, 31, 18, 22], sorted: [12, 18, 22, 25, 31], med: 22 }
            ]);
            const rawMid = sc.raw[Math.floor(sc.raw.length / 2)];
            return {
              enonce: `Série de <strong>${sc.raw.length} valeurs</strong> (en désordre) : <strong>${sc.raw.join(' ; ')}</strong>. Détermine la <strong>médiane</strong>.`,
              steps: [
                { q: `Quelle est la <strong>plus petite valeur</strong> (Min) de la série ?`, aide: 'Repère le minimum pour commencer le tri croissant.', kind: 'num', ans: String(sc.sorted[0]), exp: `Minimum = <strong>${sc.sorted[0]}</strong> (série rangée : ${sc.sorted.join(' ≤ ')}).` },
                { q: `N = ${sc.raw.length} est impair : quelle est la valeur centrale (médiane) de <strong>${sc.sorted.join(' ; ')}</strong> ?`, aide: `Prends la ${(sc.raw.length + 1) / 2}ᵉ valeur dans la liste rangée.`, kind: 'num', ans: String(sc.med), exp: `Médiane = <strong>${sc.med}</strong>.` }
              ],
              finalQ: 'Médiane de la série :',
              finalKind: 'num', finalAns: String(sc.med),
              finalTraps: rawMid !== sc.med ? [{ match: String(rawMid), msg: `⚠️ ${rawMid} est le milieu de la liste NON RANGÉE ! Il faut d’abord trier : ${sc.sorted.join(' ≤ ')}.` }] : [],
              finalExp: `Série rangée : ${sc.sorted.join(' ≤ ')} → Médiane = <strong>${sc.med}</strong>.`
            };
          }
          const sc = pick([
            { raw: [16, 8, 12, 18, 10, 14], sorted: [8, 10, 12, 14, 16, 18], v1: 12, v2: 14, med: 13 },
            { raw: [19, 7, 15, 9, 11, 17], sorted: [7, 9, 11, 15, 17, 19], v1: 11, v2: 15, med: 13 },
            { raw: [20, 6, 14, 10, 15, 18], sorted: [6, 10, 14, 15, 18, 20], v1: 14, v2: 15, med: 14.5 },
            { raw: [13, 5, 17, 9, 10, 16], sorted: [5, 9, 10, 13, 16, 17], v1: 10, v2: 13, med: 11.5 }
          ]);
          return {
            enonce: `Série de <strong>6 valeurs</strong> (effectif PAIR) : <strong>${sc.raw.join(' ; ')}</strong>. Détermine la <strong>médiane</strong>.`,
            steps: [
              { q: `Série rangée : <strong>${sc.sorted.join(' ≤ ')}</strong>. Quelles sont les deux valeurs centrales ? (donne la plus petite des deux, 3ᵉ rang)`, aide: 'Partage en 3 valeurs à gauche et 3 valeurs à droite.', kind: 'num', ans: String(sc.v1), exp: `Les deux valeurs centrales sont <strong>${sc.v1}</strong> et <strong>${sc.v2}</strong>.` },
              { q: `Calcule la demi-somme (${sc.v1} + ${sc.v2}) ÷ 2 pour obtenir la <strong>médiane</strong> :`, aide: `Additionne ${sc.v1} et ${sc.v2}, puis divise par 2.`, kind: 'num', ans: String(sc.med), exp: `(${sc.v1} + ${sc.v2}) ÷ 2 = <strong>${fmtFr(sc.med)}</strong>.` }
            ],
            finalQ: 'Médiane de cette série paire :',
            finalKind: 'num', finalAns: String(sc.med),
            finalExp: `Série rangée : ${sc.sorted.join(' ≤ ')} → (${sc.v1} + ${sc.v2}) ÷ 2 = <strong>${fmtFr(sc.med)}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Étendue & Comparaison',
        desc: 'Calculer l’étendue Max − Min et interpréter la régularité.',
        retenir: 'Étendue = Max − Min. Plus l’étendue est petite, plus la série est homogène/régulière.',
        gen: () => {
          const vals = pick([
            [8, 14, 19, 6, 12, 15], [11, 17, 9, 14, 18, 12], [5, 16, 13, 19.5, 10], [22, 18, 31, 25, 19, 28]
          ]);
          const mn = Math.min(...vals), mx = Math.max(...vals), et = Math.round((mx - mn) * 10) / 10;
          return {
            enonce: `On relève les valeurs suivantes : <strong>${vals.map(v => fmtFr(v)).join(' ; ')}</strong>. Calcule l’<strong>étendue</strong>.`,
            steps: [
              { q: 'Quelle est la valeur <strong>maximale</strong> (Max) ?', aide: 'Repère le plus grand nombre de la liste.', kind: 'num', ans: String(mx), exp: `Max = <strong>${fmtFr(mx)}</strong>.` },
              { q: 'Quelle est la valeur <strong>minimale</strong> (Min) ?', aide: 'Repère le plus petit nombre de la liste.', kind: 'num', ans: String(mn), exp: `Min = <strong>${fmtFr(mn)}</strong>.` },
              { q: `Calcule l’étendue <strong>${fmtFr(mx)} − ${fmtFr(mn)}</strong> :`, aide: 'Soustrais le minimum au maximum.', kind: 'num', ans: String(et), exp: `Étendue = ${fmtFr(mx)} − ${fmtFr(mn)} = <strong>${fmtFr(et)}</strong>.` }
            ],
            finalQ: 'Étendue de la série :',
            finalKind: 'num', finalAns: String(et),
            finalExp: `Étendue = Max − Min = ${fmtFr(mx)} − ${fmtFr(mn)} = <strong>${fmtFr(et)}</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Fréquences % & Angles 360°',
        desc: 'Calculer une fréquence en % et l’angle d’un diagramme circulaire.',
        retenir: 'Fréquence % = (eff ÷ total) × 100 • Angle = (eff ÷ total) × 360°.',
        gen: () => {
          const sc = pick([
            { eff: 9, tot: 36, pct: 25, ang: 90 }, { eff: 12, tot: 40, pct: 30, ang: 108 },
            { eff: 6, tot: 30, pct: 20, ang: 72 }, { eff: 15, tot: 60, pct: 25, ang: 90 },
            { eff: 18, tot: 45, pct: 40, ang: 144 }, { eff: 9, tot: 60, pct: 15, ang: 54 }
          ]);
          return {
            enonce: `Dans une enquête sur <strong>${sc.tot} élèves</strong>, <strong>${sc.eff} élèves</strong> viennent au collège à vélo. Calcule l’<strong>angle en degrés</strong> sur un diagramme circulaire.`,
            steps: [
              { q: `Calcule d’abord la <strong>fréquence en %</strong> : (${sc.eff} ÷ ${sc.tot}) × 100 :`, aide: `Divise ${sc.eff} par ${sc.tot}, puis multiplie par 100.`, kind: 'num', ans: String(sc.pct), unit: '%', exp: `Fréquence = <strong>${sc.pct} %</strong>.` },
              { q: `Calcule l’<strong>angle du secteur</strong> sur 360° (${sc.pct} % de 360°) :`, aide: `Calcule (${sc.eff} ÷ ${sc.tot}) × 360° (ou ${fmtFr(sc.pct / 100)} × 360°).`, kind: 'num', ans: String(sc.ang), unit: '°', exp: `Angle = <strong>${sc.ang}°</strong>.` }
            ],
            finalQ: 'Angle du secteur (en °) :',
            finalKind: 'num', finalAns: String(sc.ang), finalUnit: '°',
            finalTraps: [{ match: String(sc.pct), msg: `⚠️ ${sc.pct} est la fréquence en %, pas l’angle en degrés ! Multiplie ${fmtFr(sc.pct / 100)} par 360°.` }],
            finalExp: `(${sc.eff} ÷ ${sc.tot}) × 360° = <strong>${sc.ang}°</strong> (fréquence ${sc.pct} %).`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Moyenne simple (3 pts)', pts: 3, kind: 'num', q: 'Voici 7 notes : 8 ; 12 ; 11 ; 15 ; 12 ; 14 ; 19. Calcule la moyenne exacte.', ans: '13', unit: '', corr: '(8+12+11+15+12+14+19) ÷ 7 = 91 ÷ 7 = 13.' },
          { title: 'Ex. 2 • Médiane impaire (3 pts)', pts: 3, kind: 'num', q: 'Pour cette même série (8 ; 12 ; 11 ; 15 ; 12 ; 14 ; 19), détermine la médiane.', ans: '12', unit: '', corr: 'Rangée : 8 ; 11 ; 12 ; 12 ; 14 ; 15 ; 19 → 4ᵉ valeur = 12.' },
          { title: 'Ex. 3 • Étendue (3 pts)', pts: 3, kind: 'num', q: 'Quelle est l’étendue de la série (8 ; 12 ; 11 ; 15 ; 12 ; 14 ; 19) ?', ans: '11', unit: '', corr: 'Max − Min = 19 − 8 = 11.' },
          { title: 'Ex. 4 • Médiane paire (4 pts)', pts: 4, kind: 'num', q: 'Détermine la médiane des 6 températures (°C) : 28 ; 24 ; 31 ; 25 ; 29 ; 30.', ans: '28.5', unit: '°C', corr: 'Rangée : 24 ; 25 ; 28 ; 29 ; 30 ; 31 → (28 + 29) ÷ 2 = 28,5 °C.' },
          { title: 'Ex. 5 • Moyenne pondérée (4 pts)', pts: 4, kind: 'num', q: 'Notes et effectifs : 10 (eff. 2), 14 (eff. 3), 16 (eff. 5). Calcule la moyenne pondérée.', ans: '14.2', unit: '', corr: '(20 + 42 + 80) ÷ 10 = 142 ÷ 10 = 14,2.' },
          { title: 'Ex. 6 • Diagramme circulaire (3 pts)', pts: 3, kind: 'num', q: 'Sur 40 élèves, 12 font du surf. Quel est l’angle (en °) du secteur « Surf » ?', ans: '108', unit: '°', corr: '(12 ÷ 40) × 360° = 0,3 × 360° = 108°.' }
        ],
        defi: { q: 'Maya a 13 de moyenne sur ses 4 premiers devoirs. Quelle note doit-elle obtenir au 5ᵉ devoir pour avoir exactement 14 de moyenne ?', ans: '18', unit: '', corr: 'Total actuel = 4 × 13 = 52. Total visé = 5 × 14 = 70 → 70 − 52 = 18.' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Moyenne simple (3 pts)', pts: 3, kind: 'num', q: 'Notes : 9 ; 13 ; 10 ; 16 ; 11 ; 15 ; 17. Calcule la moyenne exacte.', ans: '13', unit: '', corr: '91 ÷ 7 = 13.' },
          { title: 'Ex. 2 • Médiane impaire (3 pts)', pts: 3, kind: 'num', q: 'Détermine la médiane de la série (9 ; 13 ; 10 ; 16 ; 11 ; 15 ; 17).', ans: '13', unit: '', corr: 'Rangée : 9 ; 10 ; 11 ; 13 ; 15 ; 16 ; 17 → 13.' },
          { title: 'Ex. 3 • Étendue (3 pts)', pts: 3, kind: 'num', q: 'Quelle est l’étendue de cette série ?', ans: '8', unit: '', corr: '17 − 9 = 8.' },
          { title: 'Ex. 4 • Médiane paire (4 pts)', pts: 4, kind: 'num', q: 'Détermine la médiane des 6 temps (en s) : 18 ; 12 ; 15 ; 21 ; 14 ; 19.', ans: '16.5', unit: 's', corr: 'Rangée : 12 ; 14 ; 15 ; 18 ; 19 ; 21 → (15 + 18) ÷ 2 = 16,5 s.' },
          { title: 'Ex. 5 • Moyenne pondérée (4 pts)', pts: 4, kind: 'num', q: 'Notes et effectifs : 8 (eff. 2), 12 (eff. 3), 14 (eff. 5). Calcule la moyenne pondérée.', ans: '12.2', unit: '', corr: '(16 + 36 + 70) ÷ 10 = 122 ÷ 10 = 12,2.' },
          { title: 'Ex. 6 • Diagramme circulaire (3 pts)', pts: 3, kind: 'num', q: 'Sur 60 élèves, 15 font de la musique. Quel est l’angle (en °) du secteur « Musique » ?', ans: '90', unit: '°', corr: '(15 ÷ 60) × 360° = 90°.' }
        ],
        defi: { q: 'Sur 3 contrôles, Léo a eu 10 et 16 aux deux premiers et sa moyenne est 14. Quelle était sa 3ᵉ note ?', ans: '16', unit: '', corr: '3 × 14 = 42 → 42 − (10 + 16) = 16.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 9 : PROBABILITÉS (4 parties + Cours Seyès + D.S. A & B /20)
   * ======================================================================== */
  DATA['probabilites'] = {
    retenir: 'Une probabilité est toujours comprise entre 0 (impossible) et 1 (certain). En équiprobabilité : p(A) = (nombre d’issues favorables) ÷ (nombre total d’issues). Événement contraire : p(non A) = 1 − p(A).',
    piege: 'Une probabilité ne peut JAMAIS dépasser 1 (ni être négative) ! Et si on tire 2 fois de suite dans deux expériences indépendantes, on MULTIPLIE les probabilités le long des branches de l’arbre.',
    coursSections: [
      {
        title: '1. Expérience aléatoire & Équiprobabilité',
        boxTitle: 'Formule fondamentale',
        boxHtml: `Lorsque toutes les issues ont la même chance de se produire (équiprobabilité) :<br><strong>p(A) = ${fr('Nombre d’issues favorables à A', 'Nombre total d’issues')}</strong> &nbsp;et&nbsp; <strong>0 ≤ p(A) ≤ 1</strong>.`,
        seyesTitle: 'Exemple',
        seyesLines: [
          `Une urne contient 3 boules rouges, 5 bleues et 2 vertes (total = 10 boules).`,
          `p(Rouge) = ${fr(3, 10)} = 0,3 = 30 %   •   p(Bleue) = ${fr(5, 10)} = ${fr(1, 2)} = 0,5.`
        ],
        trap: 'Pense toujours à additionner TOUTES les boules pour trouver le dénominateur (nombre total d’issues) !'
      },
      {
        title: '2. Événement contraire & Réunion / Intersection',
        boxTitle: 'Propriétés',
        boxHtml: '• <strong>Événement contraire (non A) :</strong> <strong>p(non A) = 1 − p(A)</strong> (ou 100 % − p(A)).<br>• <strong>« A ou B » (réunion)</strong> pour événements incompatibles : <strong>p(A ou B) = p(A) + p(B)</strong>.<br>• <strong>« A et B » (intersection) :</strong> issues qui vérifient les DEUX conditions en même temps.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'La probabilité qu’il pleuve demain est 0,35 → p(il ne pleut pas) = 1 − 0,35 = 0,65.',
          'Dé à 6 faces : p(pair ET > 3) = p({4 ; 6}) = 2/6 = 1/3.'
        ],
        trap: 'Ne pas confondre « ET » (les deux conditions ensemble, souvent plus petit) et « OU » (l’une ou l’autre, plus grand) !'
      },
      {
        title: '3. Expérience à deux épreuves (Tableau à double entrée)',
        boxTitle: 'Méthode',
        boxHtml: 'Pour deux lancers (ex : 2 dés, ou 1 pièce + 1 dé), on compte le nombre total de couples possibles en faisant un <strong>tableau à double entrée</strong> (ou un arbre) : Total = n₁ × n₂.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Lancer 1 pièce (2 issues : P, F) puis 1 dé (6 issues) → 2 × 6 = 12 couples équiprobables.',
          `p(Pile et 6) = ${fr(1, 12)}.`
        ],
        trap: 'Avec 2 dés à 6 faces, il y a 6 × 6 = 36 couples (et non 12 !).'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Tirage dans une urne',
        desc: 'Calculer une probabilité simple sous forme fractionnaire ou décimale.',
        retenir: 'p(A) = issues favorables ÷ total des boules.',
        gen: () => {
          const r = pick([2, 3, 4, 5]), b = pick([3, 4, 5, 6]), v = pick([1, 2, 3, 4]);
          const tot = r + b + v;
          const ask = pick([{ lbl: 'rouge', n: r }, { lbl: 'bleue', n: b }, { lbl: 'verte', n: v }]);
          const simp = frPlain(ask.n, tot);
          const dec = String(Math.round((ask.n / tot) * 1000) / 1000);
          return {
            enonce: `On tire une boule au hasard dans cette urne indiscernable au toucher. Quelle est la probabilité d’obtenir une boule <strong>${ask.lbl}</strong> (forme <strong>a/b</strong>) ?`,
            svg: svgUrn([{ fill: '#ef4444', n: r, label: 'R' }, { fill: '#3b82f6', n: b, label: 'B' }, { fill: '#22c55e', n: v, label: 'V' }]),
            steps: [
              { q: `Combien y a-t-il de boules <strong>au total</strong> dans l’urne ?`, aide: `Additionne ${r} + ${b} + ${v}.`, kind: 'num', ans: String(tot), exp: `Total = ${r} + ${b} + ${v} = <strong>${tot} boules</strong>.` },
              { q: `Écris la probabilité p(${ask.lbl}) sous forme de fraction irréductible <strong>a/b</strong> :`, aide: `${ask.n} / ${tot}${gcd(ask.n, tot) > 1 ? ` (simplifie par ${gcd(ask.n, tot)})` : ''}.`, kind: 'num', ans: [simp, dec], exp: `p(${ask.lbl}) = ${fr(ask.n, tot)} = <strong>${frSimp(ask.n, tot)}</strong>.` }
            ],
            finalQ: `Probabilité p(${ask.lbl}) (ex : 3/10) :`,
            finalKind: 'num', finalAns: [simp, dec],
            finalExp: `${ask.n} boules ${ask.lbl}s sur ${tot} → <strong>${frSimp(ask.n, tot)}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Événement contraire 1 − p(A)',
        desc: 'Calculer p(non A) à partir de p(A) en décimal, % ou fraction.',
        retenir: 'p(non A) = 1 − p(A) (ou 100 % − p(A)).',
        gen: () => {
          const p = pick([0.15, 0.2, 0.25, 0.35, 0.4, 0.65, 0.72, 0.85]);
          const ans = Math.round((1 - p) * 100) / 100;
          return {
            enonce: `Lors d’une tombola, la probabilité de gagner un lot est <strong>p(G) = ${fmtFr(p)}</strong>. Quelle est la probabilité de l’événement contraire « <strong>ne pas gagner</strong> » ?`,
            steps: [
              { q: 'Quelle formule permet de calculer la probabilité de l’événement contraire ?', aide: 'La somme d’un événement et de son contraire vaut toujours 1.', kind: 'choice', choices: ['1 − p(G)', '1 + p(G)', '1 ÷ p(G)'], ans: '1 − p(G)', exp: 'p(non G) = <strong>1 − p(G)</strong>.' },
              { q: `Calcule <strong>1 − ${fmtFr(p)}</strong> :`, aide: `Complément à 1 de ${fmtFr(p)}.`, kind: 'num', ans: String(ans), exp: `1 − ${fmtFr(p)} = <strong>${fmtFr(ans)}</strong>.` }
            ],
            finalQ: 'Probabilité p(non G) (écriture décimale) :',
            finalKind: 'num', finalAns: String(ans),
            finalExp: `p(non G) = 1 − ${fmtFr(p)} = <strong>${fmtFr(ans)}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 1, title: '3. « A et B » vs « A ou B »',
        desc: 'Dénombrer les issues favorables sur un dé ou des cartes numérotées.',
        retenir: 'ET = les 2 conditions en même temps • OU = au moins l’une des 2.',
        gen: () => {
          const sc = pick([
            { maxN: 10, cond: 'un nombre <strong>pair ET supérieur à 5</strong>', favs: [6, 8, 10] },
            { maxN: 10, cond: 'un <strong>multiple de 3 OU égal à 10</strong>', favs: [3, 6, 9, 10] },
            { maxN: 12, cond: 'un <strong>multiple de 4 ET pair</strong>', favs: [4, 8, 12] },
            { maxN: 12, cond: 'un nombre <strong>impair ET inférieur à 8</strong>', favs: [1, 3, 5, 7] },
            { maxN: 8,  cond: 'un nombre <strong>≤ 3 OU égal à 8</strong>', favs: [1, 2, 3, 8] }
          ]);
          const simp = frPlain(sc.favs.length, sc.maxN);
          const dec = String(Math.round((sc.favs.length / sc.maxN) * 1000) / 1000);
          return {
            enonce: `On tire au hasard une carte numérotée de <strong>1 à ${sc.maxN}</strong>. Quelle est la probabilité d’obtenir ${sc.cond} ?`,
            steps: [
              { q: `Combien de nombres entre 1 et ${sc.maxN} vérifient cette condition ?`, aide: `Liste mentalement chaque nombre de 1 à ${sc.maxN} qui convient.`, kind: 'num', ans: String(sc.favs.length), exp: `Issues favorables : {${sc.favs.join(' ; ')}} → <strong>${sc.favs.length} issues</strong>.` },
              { q: `Donne la probabilité sous forme irréductible <strong>a/b</strong> :`, aide: `${sc.favs.length} / ${sc.maxN} à simplifier si possible.`, kind: 'num', ans: [simp, dec], exp: `${fr(sc.favs.length, sc.maxN)} = <strong>${frSimp(sc.favs.length, sc.maxN)}</strong>.` }
            ],
            finalQ: 'Probabilité (forme a/b) :',
            finalKind: 'num', finalAns: [simp, dec],
            finalExp: `{${sc.favs.join(' ; ')}} soit ${sc.favs.length} issues sur ${sc.maxN} → <strong>${frSimp(sc.favs.length, sc.maxN)}</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Deux épreuves (Tableau)',
        desc: 'Calculer une probabilité sur 2 lancers (pièces / dés).',
        retenir: 'Nombre total d’issues = n₁ × n₂.',
        gen: () => {
          const sc = pick([
            { ctx: 'On lance <strong>deux pièces équilibrées</strong> (Pile / Face). Probabilité d’obtenir <strong>2 fois Pile</strong> ?', n1: 2, n2: 2, fav: 1, expFav: '(P ; P)' },
            { ctx: 'On lance <strong>une pièce (2 faces) et un dé (6 faces)</strong>. Probabilité d’obtenir <strong>Pile et un nombre pair</strong> ?', n1: 2, n2: 6, fav: 3, expFav: '(P;2), (P;4), (P;6)' },
            { ctx: 'On lance <strong>deux dés équilibrés à 6 faces</strong>. Probabilité d’obtenir un <strong>double</strong> (même chiffre) ?', n1: 6, n2: 6, fav: 6, expFav: '(1;1), (2;2), (3;3), (4;4), (5;5), (6;6)' },
            { ctx: 'On lance <strong>deux dés à 6 faces</strong>. Probabilité que la <strong>somme vaille 12</strong> ?', n1: 6, n2: 6, fav: 1, expFav: '(6 ; 6)' }
          ]);
          const tot = sc.n1 * sc.n2;
          const simp = frPlain(sc.fav, tot);
          const dec = String(Math.round((sc.fav / tot) * 1000) / 1000);
          return {
            enonce: sc.ctx,
            steps: [
              { q: `Combien y a-t-il de <strong>couples possibles au total</strong> (${sc.n1} × ${sc.n2}) ?`, aide: `Multiplie ${sc.n1} par ${sc.n2}.`, kind: 'num', ans: String(tot), exp: `${sc.n1} × ${sc.n2} = <strong>${tot} issues</strong>.` },
              { q: `Combien de couples sont <strong>favorables</strong> ?`, aide: `Compte les cas exacts qui réalisent l’événement.`, kind: 'num', ans: String(sc.fav), exp: `${sc.expFav} → <strong>${sc.fav} issue(s)</strong>.` },
              { q: `Écris la probabilité irréductible <strong>a/b</strong> :`, aide: `${sc.fav} / ${tot} à simplifier.`, kind: 'num', ans: [simp, dec], exp: `p = ${fr(sc.fav, tot)} = <strong>${frSimp(sc.fav, tot)}</strong>.` }
            ],
            finalQ: 'Probabilité (forme a/b) :',
            finalKind: 'num', finalAns: [simp, dec],
            finalExp: `${sc.fav} cas sur ${tot} (${sc.expFav}) → <strong>${frSimp(sc.fav, tot)}</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Tirage dans une urne (3 pts)', pts: 3, kind: 'num', q: 'Une urne contient 3 boules rouges, 5 bleues et 2 vertes. Donne p(Rouge) en décimal (ou a/b).', ans: ['0.3', '3/10'], unit: '', corr: '3 / 10 = 0,3.' },
          { title: 'Ex. 2 • Événement contraire (3 pts)', pts: 3, kind: 'num', q: 'Dans cette même urne, donne la probabilité de NE PAS tirer une boule bleue (décimal ou a/b).', ans: ['0.5', '1/2'], unit: '', corr: '1 − 5/10 = 5/10 = 1/2 = 0,5.' },
          { title: 'Ex. 3 • Vocabulaire (2 pts)', pts: 2, kind: 'yn', q: 'Une probabilité peut-elle être égale à 1,2 ?', ans: 'non', corr: 'Non : toute probabilité est toujours comprise entre 0 et 1.' },
          { title: 'Ex. 4 • Cartes numérotées (4 pts)', pts: 4, kind: 'num', q: 'On tire une carte de 1 à 12. Probabilité d’obtenir un multiple de 3 (forme irréductible a/b) ?', ans: ['1/3'], unit: '', corr: 'Multiples de 3 : {3 ; 6 ; 9 ; 12} → 4/12 = 1/3.' },
          { title: 'Ex. 5 • Fréquence vs Probabilité (4 pts)', pts: 4, kind: 'num', q: 'Un dé équilibré à 6 faces est lancé. Quelle est la probabilité d’obtenir un nombre pair ET > 3 (forme a/b) ?', ans: ['1/3'], unit: '', corr: '{4 ; 6} → 2/6 = 1/3.' },
          { title: 'Ex. 6 • Deux dés à 6 faces (4 pts)', pts: 4, kind: 'num', q: 'On lance 2 dés à 6 faces. Quelle est la probabilité d’obtenir un double (forme a/b) ?', ans: ['1/6'], unit: '', corr: '6 doubles sur 36 couples → 6/36 = 1/6.' }
        ],
        defi: { q: 'Dans un sac de 20 bonbons, p(fraise) = 0,35 et p(citron) = 0,40 ; les autres sont à la menthe. Combien y a-t-il de bonbons à la MENTHE ?', ans: '5', unit: 'bonbons', corr: 'p(menthe) = 1 − (0,35 + 0,40) = 0,25 → 0,25 × 20 = 5 bonbons.' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Tirage dans une urne (3 pts)', pts: 3, kind: 'num', q: 'Une urne contient 4 boules jaunes, 6 noires et 10 blanches. Donne p(Jaune) en décimal (ou a/b).', ans: ['0.2', '1/5'], unit: '', corr: '4 / 20 = 1/5 = 0,2.' },
          { title: 'Ex. 2 • Événement contraire (3 pts)', pts: 3, kind: 'num', q: 'La probabilité de pluie est 28 %. Quelle est la probabilité (en %) qu’il ne pleuve PAS ?', ans: '72', unit: '%', corr: '100 % − 28 % = 72 %.' },
          { title: 'Ex. 3 • Événement impossible (2 pts)', pts: 2, kind: 'num', q: 'On lance un dé classique (1 à 6). Quelle est la probabilité d’obtenir 7 ?', ans: '0', unit: '', corr: 'Événement impossible → probabilité = 0.' },
          { title: 'Ex. 4 • Cartes numérotées (4 pts)', pts: 4, kind: 'num', q: 'On tire un jeton de 1 à 10. Probabilité d’obtenir un nombre premier ({2;3;5;7}) en décimal (ou a/b) ?', ans: ['0.4', '2/5'], unit: '', corr: '4 / 10 = 2/5 = 0,4.' },
          { title: 'Ex. 5 • Réunion OU (4 pts)', pts: 4, kind: 'num', q: 'Dans l’urne de l’Ex. 1 (4 J, 6 N, 10 B), quelle est p(Jaune OU Noire) en décimal (ou a/b) ?', ans: ['0.5', '1/2'], unit: '', corr: '(4 + 6) / 20 = 10/20 = 0,5.' },
          { title: 'Ex. 6 • Deux pièces (4 pts)', pts: 4, kind: 'num', q: 'On lance 2 pièces équilibrées. Quelle est la probabilité d’obtenir 1 Pile et 1 Face (dans n’importe quel ordre) ?', ans: ['0.5', '1/2'], unit: '', corr: '(P;F) et (F;P) : 2 cas sur 4 → 1/2 = 0,5.' }
        ],
        defi: { q: 'On lance deux dés à 6 faces. Quelle est la probabilité que la SOMME des deux dés soit égale à 7 (forme a/b) ?', ans: '1/6', unit: '', corr: '(1;6),(2;5),(3;4),(4;3),(5;2),(6;1) : 6 couples sur 36 → 1/6.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 10 : ESPACE & VOLUMES (5 parties + Cours Seyès + D.S. A & B /20)
   * ======================================================================== */
  DATA['espace-volumes'] = {
    retenir: 'Pyramide & Cône (solides pointus) : V = (Aire de la base × h) ÷ 3. Conversions : 1 dm³ = 1 L et 1 m³ = 1 000 L. Agrandissement/Réduction de rapport k : longueurs ×k, aires ×k², VOLUMES ×k³.',
    piege: '1) Ne JAMAIS oublier de DIVISER PAR 3 pour une pyramide ou un cône ! 2) Attention au DIAMÈTRE au lieu du RAYON dans un cône (R = D ÷ 2) ! 3) Pour un volume, on multiplie par k³ (et non k).',
    coursSections: [
      {
        title: '1. Volume d’une pyramide',
        boxTitle: 'Formule',
        boxHtml: `Pour toute pyramide de hauteur <em>h</em> :<br><strong style="font-size:1.05em;">V = ${fr('Aire de la base × h', '3')}</strong>`,
        seyesTitle: 'Exemple',
        seyesLines: [
          'Pyramide à base carrée de côté 6 cm et de hauteur 10 cm :',
          'Aire de la base = 6 × 6 = 36 cm².',
          'V = (36 × 10) ÷ 3 = 360 ÷ 3 = 120 cm³.'
        ],
        trap: 'Ne pas oublier la division par 3 : 36 × 10 = 360 cm³ serait le volume du pavé droit !'
      },
      {
        title: '2. Volume d’un cône de révolution',
        boxTitle: 'Formule',
        boxHtml: `Pour un cône de rayon <em>R</em> et de hauteur <em>h</em> :<br><strong style="font-size:1.05em;">V = ${fr('π × R² × h', '3')}</strong>`,
        seyesTitle: 'Exemple (piège diamètre)',
        seyesLines: [
          'Cône de DIAMÈTRE 12 cm et de hauteur 10 cm → Rayon R = 12 ÷ 2 = 6 cm !',
          'V = (π × 6² × 10) ÷ 3 = (360π) ÷ 3 = 120π cm³ ≈ 377 cm³.'
        ],
        trap: 'Si l’énoncé donne le DIAMÈTRE, divise-le par 2 AVANT de calculer R² !'
      },
      {
        title: '3. Conversions Volumes ⇄ Litres & Rapport k³',
        boxTitle: 'Repères essentiels',
        boxHtml: '• <strong>1 dm³ = 1 L</strong> &nbsp;•&nbsp; <strong>1 m³ = 1 000 L</strong> &nbsp;•&nbsp; <strong>1 000 cm³ = 1 L</strong> (tableau à 3 chiffres par colonne).<br>• <strong>Effet d’un agrandissement / réduction de rapport k :</strong><br>  Longueurs × <strong>k</strong> &nbsp;•&nbsp; Aires × <strong>k²</strong> &nbsp;•&nbsp; Volumes × <strong>k³</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '2,5 dm³ = 2,5 L = 2 500 cm³   •   0,4 m³ = 400 L.',
          'On multiplie les arêtes d’une pyramide par k = 3 → son volume est multiplié par 3³ = 27 !'
        ],
        trap: 'Doubler les côtés (k = 2) ne double PAS le volume : il est multiplié par 2³ = 8 !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Volume d’une pyramide',
        desc: 'Calculer l’aire de la base (carré ou rectangle) puis (A × h) ÷ 3.',
        retenir: 'V = (Aire de la base × hauteur) ÷ 3.',
        gen: () => {
          const c = pick([4, 5, 6, 7, 8, 9]), h = pick([6, 9, 12, 15]);
          const aire = c * c, vol = (aire * h) / 3;
          return {
            enonce: `Une pyramide à <strong>base carrée</strong> a un côté de <strong>${c} cm</strong> et une hauteur de <strong>${h} cm</strong>. Calcule son volume.`,
            svg: svgSolid('pyramide', `côté = ${c} cm`, `h = ${h} cm`),
            steps: [
              { q: `Calcule d’abord l’<strong>aire de la base carrée</strong> (${c} × ${c}, en cm²) :`, aide: `Aire d’un carré = côté × côté.`, kind: 'num', ans: String(aire), unit: 'cm²', exp: `Aire = ${c} × ${c} = <strong>${aire} cm²</strong>.` },
              { q: `Applique V = (${aire} × ${h}) ÷ 3 (en cm³) :`, aide: `N’oublie pas de DIVISER PAR 3 !`, kind: 'num', ans: String(vol), unit: 'cm³', exp: `V = (${aire} × ${h}) ÷ 3 = <strong>${vol} cm³</strong>.` }
            ],
            finalQ: 'Volume de la pyramide (en cm³) :',
            finalKind: 'num', finalAns: String(vol), finalUnit: 'cm³',
            finalTraps: [{ match: String(aire * h), msg: `⚠️ Tu as oublié de DIVISER PAR 3 ! Une pyramide est 3 fois plus petite que le pavé droit (${aire * h} ÷ 3 = ${vol}).` }],
            finalExp: `V = (${c}² × ${h}) ÷ 3 = <strong>${vol} cm³</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Volume d’un cône (avec π)',
        desc: 'Repérer le rayon (ou diamètre ÷ 2) puis calculer (π × R² × h) ÷ 3.',
        retenir: 'Si on donne le diamètre D, calculer d’abord R = D ÷ 2 !',
        gen: () => {
          const r = pick([3, 4, 5, 6, 9]), d = r * 2, h = pick([6, 9, 12, 15]);
          const kPi = (r * r * h) / 3;
          const approx = Math.round(kPi * Math.PI);
          return {
            enonce: `Un cône de révolution a un <strong>DIAMÈTRE de ${d} cm</strong> et une <strong>hauteur de ${h} cm</strong>. Donne son volume exact sous la forme <strong>k × π cm³</strong> (donne le nombre <em>k</em>).`,
            svg: svgSolid('cone', `D = ${d} cm`, `h = ${h} cm`),
            steps: [
              { q: `Attention au piège ! Quel est le <strong>rayon R</strong> du disque de base (en cm) ?`, aide: `Le diamètre vaut ${d} cm → R = ${d} ÷ 2.`, kind: 'num', ans: String(r), unit: 'cm', exp: `Rayon R = ${d} ÷ 2 = <strong>${r} cm</strong>.` },
              { q: `Calcule <strong>k = (R² × h) ÷ 3</strong> = (${r}² × ${h}) ÷ 3 :`, aide: `Calcule (${r * r} × ${h}) ÷ 3.`, kind: 'num', ans: String(kPi), exp: `V = <strong>${kPi}π cm³</strong> (≈ ${approx} cm³).` }
            ],
            finalQ: 'Donne le coefficient k devant π (V = kπ cm³) :',
            finalKind: 'num', finalAns: String(kPi),
            finalTraps: [
              { match: String((d * d * h) / 3), msg: `⚠️ Tu as utilisé le DIAMÈTRE (${d}) au lieu du RAYON (${r}) !` },
              { match: String(r * r * h), msg: `⚠️ Tu as oublié de DIVISER PAR 3 !` }
            ],
            finalExp: `R = ${r} cm → V = (π × ${r}² × ${h}) ÷ 3 = <strong>${kPi}π cm³</strong> (≈ ${approx} cm³).`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Conversions Volumes ⇄ Litres',
        desc: 'Passer entre m³, dm³, cm³ et Litres.',
        retenir: '1 dm³ = 1 L • 1 m³ = 1 000 L • 1 000 cm³ = 1 L.',
        gen: () => {
          const sc = pick([
            { q: 'Convertis <strong>3,5 dm³</strong> en <strong>litres (L)</strong> :', rule: '1 dm³ = 1 L', ans: '3.5', u: 'L' },
            { q: 'Convertis <strong>2,4 m³</strong> en <strong>litres (L)</strong> :', rule: '1 m³ = 1 000 L (× 1 000)', ans: '2400', u: 'L' },
            { q: 'Convertis <strong>4 500 cm³</strong> en <strong>litres (L)</strong> :', rule: '1 000 cm³ = 1 L (÷ 1 000)', ans: '4.5', u: 'L' },
            { q: 'Convertis <strong>0,75 L</strong> en <strong>cm³</strong> :', rule: '1 L = 1 000 cm³ (× 1 000)', ans: '750', u: 'cm³' },
            { q: 'Convertis <strong>180 L</strong> en <strong>m³</strong> :', rule: '1 000 L = 1 m³ (÷ 1 000)', ans: '0.18', u: 'm³' }
          ]);
          return {
            enonce: sc.q,
            steps: [
              { q: 'Quelle équivalence fondamentale utilises-tu ?', aide: 'Retiens : 1 dm³ = 1 L, et chaque saut de colonne vaut ×1 000 ou ÷1 000.', kind: 'choice', choices: ['1 dm³ = 1 L', '1 cm³ = 1 L', '1 m³ = 10 L'], ans: '1 dm³ = 1 L', exp: 'Repère clé : <strong>1 dm³ = 1 L</strong> (et 1 m³ = 1 000 L).' },
              { q: `Effectue la conversion (en ${sc.u}) :`, aide: sc.rule, kind: 'num', ans: sc.ans, unit: sc.u, exp: `Résultat : <strong>${sc.ans.replace('.', ',')} ${sc.u}</strong> (${sc.rule}).` }
            ],
            finalQ: `Résultat (en ${sc.u}) :`,
            finalKind: 'num', finalAns: sc.ans, finalUnit: sc.u,
            finalExp: `${sc.rule} → <strong>${sc.ans.replace('.', ',')} ${sc.u}</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Agrandissement & Rapport k³',
        desc: 'Calculer un nouveau volume après multiplication des dimensions par k.',
        retenir: 'Longueurs × k • Aires × k² • VOLUMES × k³.',
        gen: () => {
          const k = pick([2, 3, 4, 5]);
          const v0 = pick([10, 15, 20, 25, 30]);
          const k3 = k * k * k, v1 = v0 * k3;
          return {
            enonce: `Une pyramide a un volume de <strong>${v0} cm³</strong>. On réalise un agrandissement de rapport <strong>k = ${k}</strong>. Quel est le <strong>nouveau volume</strong> ?`,
            steps: [
              { q: `Par combien est multiplié le VOLUME lorsqu’on multiplie les longueurs par k = ${k} ? (calcule k³ = ${k}³)`, aide: `Pour un volume, on élève k au CUBE : ${k} × ${k} × ${k}.`, kind: 'num', ans: String(k3), exp: `k³ = ${k}³ = <strong>${k3}</strong>.` },
              { q: `Calcule le nouveau volume : <strong>${v0} × ${k3}</strong> (en cm³) :`, aide: `Multiplie ${v0} par ${k3}.`, kind: 'num', ans: String(v1), unit: 'cm³', exp: `${v0} × ${k3} = <strong>${v1} cm³</strong>.` }
            ],
            finalQ: 'Nouveau volume (en cm³) :',
            finalKind: 'num', finalAns: String(v1), finalUnit: 'cm³',
            finalTraps: [
              { match: String(v0 * k), msg: `⚠️ Tu as multiplié par k (${k}) au lieu de k³ (${k3}) !` },
              { match: String(v0 * k * k), msg: `⚠️ k² (${k * k}) sert pour les AIRES ! Pour les VOLUMES, il faut k³ (${k3}).` }
            ],
            finalExp: `V′ = ${v0} × ${k}³ = ${v0} × ${k3} = <strong>${v1} cm³</strong>.`
          };
        }
      },
      {
        id: 'p5', courseIdx: 0, title: '5. Repérage sur pavé & Patrons',
        desc: 'Reconnaître les faces d’une pyramide, d’un cône ou d’un tétraèdre.',
        retenir: 'Tétraèdre régulier = 4 triangles équilatéraux. Pyramide à base carrée = 1 carré + 4 triangles isocèles.',
        gen: () => {
          const it = pick([
            { q: 'Combien de faces triangulaires possède une <strong>pyramide à base carrée</strong> (en plus de sa base) ?', aide: 'Un carré a 4 côtés → 1 face latérale triangulaire par côté.', ans: '4', exp: '1 carré + <strong>4 triangles</strong> = 5 faces au total.' },
            { q: 'Combien d’<strong>arêtes</strong> possède au total une <strong>pyramide à base carrée</strong> ?', aide: '4 arêtes pour la base carrée + 4 arêtes latérales qui montent au sommet.', ans: '8', exp: '4 + 4 = <strong>8 arêtes</strong>.' },
            { q: 'Combien de <strong>faces</strong> (toutes triangulaires) possède un <strong>tétraèdre régulier</strong> ?', aide: '« Tétra » signifie 4 en grec.', ans: '4', exp: '<strong>4 faces</strong> (triangles équilatéraux).' },
            { q: 'Combien de <strong>sommets</strong> possède une pyramide à base carrée ?', aide: 'Les 4 sommets du carré de base + le sommet principal.', ans: '5', exp: '4 + 1 = <strong>5 sommets</strong>.' }
          ]);
          return {
            enonce: it.q,
            steps: [
              { q: 'Réponds en t’aidant de la forme de la base :', aide: it.aide, kind: 'num', ans: it.ans, exp: it.exp }
            ],
            finalQ: 'Ta réponse (nombre entier) :',
            finalKind: 'num', finalAns: it.ans,
            finalExp: it.exp
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Pyramide à base carrée (4 pts)', pts: 4, kind: 'num', q: 'Pyramide à base carrée de côté 6 cm et de hauteur 10 cm. Calcule son volume (en cm³).', ans: '120', unit: 'cm³', corr: '(6 × 6 × 10) ÷ 3 = 120 cm³.' },
          { title: 'Ex. 2 • Pyramide à base rectangulaire (3 pts)', pts: 3, kind: 'num', q: 'Pyramide de base 5 cm × 4 cm et de hauteur 9 cm. Calcule son volume (en cm³).', ans: '60', unit: 'cm³', corr: '(20 × 9) ÷ 3 = 60 cm³.' },
          { title: 'Ex. 3 • Cône avec diamètre (4 pts)', pts: 4, kind: 'num', q: 'Un cône a un DIAMÈTRE de 24 cm et une hauteur de 5 cm. Son volume vaut kπ cm³. Donne k.', ans: '240', unit: '', corr: 'R = 12 cm → (12² × 5) ÷ 3 = 720 ÷ 3 = 240 (soit 240π cm³).' },
          { title: 'Ex. 4 • Capacité en litres (3 pts)', pts: 3, kind: 'num', q: 'Un réservoir pyramidal contient 0,35 m³ d’eau. Combien de litres cela représente-t-il ?', ans: '350', unit: 'L', corr: '0,35 × 1 000 = 350 L.' },
          { title: 'Ex. 5 • Agrandissement k³ (3 pts)', pts: 3, kind: 'num', q: 'Un cône de 15 cm³ subit un agrandissement de rapport k = 2. Quel est le nouveau volume (en cm³) ?', ans: '120', unit: 'cm³', corr: '15 × 2³ = 15 × 8 = 120 cm³.' },
          { title: 'Ex. 6 • Géométrie du tétraèdre (3 pts)', pts: 3, kind: 'num', q: 'Combien d’arêtes possède un tétraèdre régulier (pyramide à base triangulaire) ?', ans: '6', unit: 'arêtes', corr: '3 arêtes à la base + 3 arêtes latérales = 6 arêtes.' }
        ],
        defi: { q: 'On réduit toutes les longueurs d’une pyramide de 80 cm³ par un rapport k = 0,5 (moitié). Quel est le volume de la petite pyramide (en cm³) ?', ans: '10', unit: 'cm³', corr: '80 × 0,5³ = 80 × 0,125 = 80 ÷ 8 = 10 cm³.' }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Pyramide à base carrée (4 pts)', pts: 4, kind: 'num', q: 'Pyramide à base carrée de côté 5 dm et de hauteur 12 dm. Quel est son volume en LITRES ?', ans: '100', unit: 'L', corr: '(25 × 12) ÷ 3 = 100 dm³ = 100 L.' },
          { title: 'Ex. 2 • Pyramide à base rectangulaire (3 pts)', pts: 3, kind: 'num', q: 'Pyramide de base 6 cm × 3 cm et de hauteur 11 cm. Calcule son volume (en cm³).', ans: '66', unit: 'cm³', corr: '(18 × 11) ÷ 3 = 66 cm³.' },
          { title: 'Ex. 3 • Cône avec diamètre (4 pts)', pts: 4, kind: 'num', q: 'Un cône a un DIAMÈTRE de 12 cm et une hauteur de 10 cm. Son volume vaut kπ cm³. Donne k.', ans: '120', unit: '', corr: 'R = 6 cm → (36 × 10) ÷ 3 = 120 (soit 120π cm³).' },
          { title: 'Ex. 4 • Conversions cm³ → L (3 pts)', pts: 3, kind: 'num', q: 'Un pichet contient 2 500 cm³ de jus. Combien de litres cela fait-il ?', ans: '2.5', unit: 'L', corr: '2 500 ÷ 1 000 = 2,5 L.' },
          { title: 'Ex. 5 • Agrandissement k³ (3 pts)', pts: 3, kind: 'num', q: 'Une maquette de 10 cm³ est agrandie à l’échelle k = 3. Quel est le nouveau volume (en cm³) ?', ans: '270', unit: 'cm³', corr: '10 × 3³ = 10 × 27 = 270 cm³.' },
          { title: 'Ex. 6 • Solides (3 pts)', pts: 3, kind: 'num', q: 'Combien de faces au TOTAL possède une pyramide à base hexagonale (6 côtés) ?', ans: '7', unit: 'faces', corr: '1 base hexagonale + 6 faces triangulaires = 7 faces.' }
        ],
        defi: { q: 'Une pyramide à base carrée de côté 6 cm a un volume de 96 cm³. Quelle est sa HAUTEUR (en cm) ?', ans: '8', unit: 'cm', corr: '(36 × h) ÷ 3 = 96 → 12h = 96 → h = 8 cm.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 11 : COSINUS D'UN ANGLE AIGU (4 parties + Cours + D.S. A & B)
   * ======================================================================== */
  DATA['cosinus'] = {
    retenir: 'Dans un triangle rectangle, pour un angle aigu α : cos(α) = (côté adjacent) ÷ (hypoténuse) [CAH]. Adjacent = Hyp × cos(α) • Hypoténuse = Adj ÷ cos(α) • Angle = arccos(Adj ÷ Hyp).',
    piege: '1) Vérifie que ta calculatrice est bien en mode DEGRÉS (D ou DEG) ! 2) Pour un angle, on utilise arccos (ou cos⁻¹), jamais cos ! 3) Le cosinus d’un angle aigu est toujours strictement compris entre 0 et 1.',
    coursSections: [
      {
        title: '1. Vocabulaire & Formule du cosinus (CAH)',
        boxTitle: 'Définition (Triangle rectangle)',
        boxHtml: `Dans un triangle <strong>ABC rectangle en A</strong>, pour l’angle aigu <strong>∠B</strong> :<br>• <strong>[BC]</strong> est l’<strong>hypoténuse</strong> (en face de l’angle droit A).<br>• <strong>[AB]</strong> est le <strong>côté adjacent</strong> à l’angle ∠B (il touche à la fois l’angle droit A et l’angle ∠B).<br><strong style="font-size:1.05em;">cos(∠B) = ${fr('Côté adjacent', 'Hypoténuse')} = ${fr('AB', 'BC')}</strong>`,
        seyesTitle: 'Exemple',
        seyesLines: [
          'ABC rectangle en A : pour l’angle ∠B, cos(∠B) = AB / BC.',
          'Pour l’angle ∠C, le côté adjacent change : c’est [AC] → cos(∠C) = AC / BC.'
        ],
        trap: 'Le côté adjacent dépend de l’angle aigu choisi ! Il touche toujours l’angle aigu ET l’angle droit.'
      },
      {
        title: '2. Calculer une longueur (× cos ou ÷ cos ?)',
        boxTitle: 'Méthode par produit en croix',
        boxHtml: `On écrit ${fr('cos(α)', '1')} = ${fr('Adjacent', 'Hypoténuse')}, puis on applique le produit en croix :<br>• <strong>Chercher le côté adjacent :</strong> <strong>Adj = Hyp × cos(α)</strong> (on multiplie).<br>• <strong>Chercher l’hypoténuse :</strong> <strong>Hyp = Adj ÷ cos(α)</strong> (on divise).`,
        seyesTitle: 'Exemples (avec cos 60° = 0,5)',
        seyesLines: [
          'BC = 14 cm et ∠B = 60° → AB = BC × cos(60°) = 14 × 0,5 = 7 cm.',
          'AB = 6 cm et ∠B = 60° → BC = AB ÷ cos(60°) = 6 ÷ 0,5 = 12 cm.'
        ],
        trap: 'Vérification anti-erreur : l’hypoténuse est TOUJOURS plus grande que le côté adjacent !'
      },
      {
        title: '3. Calculer la mesure d’un angle (arccos / cos⁻¹)',
        boxTitle: 'Méthode',
        boxHtml: `1) Écrire la formule : cos(∠B) = ${fr('AB', 'BC')}.<br>2) Utiliser la touche <strong>arccos</strong> (ou <strong>2nde / Shift + cos</strong>) sur la calculatrice en mode DEGRÉS.<br>3) Arrondir généralement au degré près.`,
        seyesTitle: 'Exemple',
        seyesLines: [
          `ABC rectangle en A avec AB = 6 cm et BC = 10 cm : cos(∠B) = ${fr(6, 10)} = 0,6.`,
          '∠B = arccos(0,6) ≈ 53° (arrondi au degré près).'
        ],
        trap: 'Ne jamais diviser le grand côté par le petit : si Adj ÷ Hyp > 1, la calculatrice affiche ERREUR !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Repérer Adjacent & Formule',
        desc: 'Identifier le côté adjacent à un angle aigu et écrire cos(α).',
        retenir: 'CAH : cos(angle) = Côté adjacent ÷ Hypoténuse.',
        gen: () => {
          const tri = pick([{ r: 'A', a: 'B', o: 'C' }, { r: 'E', a: 'F', o: 'G' }, { r: 'M', a: 'N', o: 'P' }]);
          const adj = `${tri.r}${tri.a}`, hyp = `${tri.a}${tri.o}`, opp = `${tri.r}${tri.o}`;
          const good = `${adj} / ${hyp}`;
          const choices = [good, `${hyp} / ${adj}`, `${opp} / ${hyp}`, `${adj} / ${opp}`].sort(() => Math.random() - 0.5);
          return {
            enonce: `Le triangle <strong>${tri.r}${tri.a}${tri.o}</strong> est rectangle en <strong>${tri.r}</strong>. On s’intéresse à l’angle aigu <strong>∠${tri.a}</strong>.`,
            svg: svgCosTri(tri.r, tri.a, tri.o, adj, hyp, `∠${tri.a}`),
            steps: [
              { q: `Quel côté est le <strong>côté adjacent</strong> à l’angle ∠${tri.a} ?`, aide: `Il relie l’angle droit ${tri.r} au sommet ${tri.a}.`, kind: 'choice', choices: [`[${adj}]`, `[${hyp}]`, `[${opp}]`], ans: `[${adj}]`, exp: `Le côté adjacent à ∠${tri.a} est <strong>[${adj}]</strong>.` },
              { q: `Quel quotient donne <strong>cos(∠${tri.a})</strong> ?`, aide: 'CAH : Adjacent ÷ Hypoténuse.', kind: 'choice', choices, ans: good, exp: `cos(∠${tri.a}) = <strong>${fr(adj, hyp)}</strong>.` }
            ],
            finalQ: `Formule de cos(∠${tri.a}) :`,
            finalKind: 'choice', finalChoices: choices, finalAns: good,
            finalExp: `Adjacent [${adj}] ÷ Hypoténuse [${hyp}] → <strong>${fr(adj, hyp)}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Calculer le côté adjacent (×)',
        desc: 'Calculer Adj = Hyp × cos(α) (valeurs exactes à 60° ou arrondies au 0,1).',
        retenir: 'On cherche le côté adjacent → Adj = Hyp × cos(α).',
        gen: () => {
          const sc = pick([
            { ang: 60, hyp: 10, adj: 5.0, cosHint: '0,5' }, { ang: 60, hyp: 14, adj: 7.0, cosHint: '0,5' },
            { ang: 60, hyp: 18, adj: 9.0, cosHint: '0,5' }, { ang: 30, hyp: 10, adj: 8.7, cosHint: '0,866' },
            { ang: 40, hyp: 10, adj: 7.7, cosHint: '0,766' }, { ang: 35, hyp: 12, adj: 9.8, cosHint: '0,819' },
            { ang: 50, hyp: 14, adj: 9.0, cosHint: '0,643' }, { ang: 45, hyp: 10, adj: 7.1, cosHint: '0,707' }
          ]);
          const trapDiv = Math.round((sc.hyp / Math.cos(sc.ang * Math.PI / 180)) * 10) / 10;
          return {
            enonce: `<strong>ABC</strong> est rectangle en <strong>A</strong> avec l’hypoténuse <strong>BC = ${sc.hyp} cm</strong> et <strong>∠B = ${sc.ang}°</strong>. Calcule le côté adjacent <strong>AB</strong> (arrondi au dixième si besoin).`,
            svg: svgCosTri('A', 'B', 'C', 'AB = ?', `${sc.hyp} cm`, `${sc.ang}°`),
            steps: [
              { q: 'Pour trouver le côté adjacent AB, doit-on <strong>multiplier</strong> ou <strong>diviser</strong> BC par cos(' + sc.ang + '°) ?', aide: 'cos(∠B) = AB / BC → AB = BC × cos(∠B) (produit en croix).', kind: 'choice', choices: [`Multiplier (${sc.hyp} × cos ${sc.ang}°)`, `Diviser (${sc.hyp} ÷ cos ${sc.ang}°)`], ans: `Multiplier (${sc.hyp} × cos ${sc.ang}°)`, exp: `AB = ${sc.hyp} × cos(${sc.ang}°).` },
              { q: `Calcule <strong>AB = ${sc.hyp} × cos(${sc.ang}°)</strong> (rappel cos(${sc.ang}°) ≈ ${sc.cosHint}, arrondi au 0,1 cm) :`, aide: `Effectue ${sc.hyp} × ${sc.cosHint} (ou à la calculatrice en DEG).`, kind: 'num', ans: String(sc.adj), tol: 0.12, unit: 'cm', exp: `AB ≈ <strong>${fmtFr(sc.adj, 1)} cm</strong>.` }
            ],
            finalQ: 'Longueur AB (en cm, au 0,1 près) :',
            finalKind: 'num', finalAns: String(sc.adj), finalTol: 0.12, finalUnit: 'cm',
            finalTraps: [{ match: String(trapDiv), msg: `⚠️ Tu as DIVISÉ au lieu de MULTIPLIER ! Un côté adjacent est toujours plus PETIT que l’hypoténuse (${sc.hyp} cm).` }],
            finalExp: `AB = ${sc.hyp} × cos(${sc.ang}°) ≈ <strong>${fmtFr(sc.adj, 1)} cm</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Calculer l’hypoténuse (÷)',
        desc: 'Calculer Hyp = Adj ÷ cos(α) par produit en croix.',
        retenir: 'On cherche l’hypoténuse (plus grand côté) → Hyp = Adj ÷ cos(α).',
        gen: () => {
          const sc = pick([
            { ang: 60, adj: 6, hyp: 12.0, cosHint: '0,5' }, { ang: 60, adj: 7, hyp: 14.0, cosHint: '0,5' },
            { ang: 60, adj: 4.5, hyp: 9.0, cosHint: '0,5' }, { ang: 40, adj: 8, hyp: 10.4, cosHint: '0,766' },
            { ang: 30, adj: 6, hyp: 6.9, cosHint: '0,866' }, { ang: 50, adj: 7, hyp: 10.9, cosHint: '0,643' }
          ]);
          const trapMul = Math.round((sc.adj * Math.cos(sc.ang * Math.PI / 180)) * 10) / 10;
          return {
            enonce: `<strong>ABC</strong> est rectangle en <strong>A</strong> avec le côté adjacent <strong>AB = ${fmtFr(sc.adj)} cm</strong> et <strong>∠B = ${sc.ang}°</strong>. Calcule l’hypoténuse <strong>BC</strong> (au 0,1 cm).`,
            svg: svgCosTri('A', 'B', 'C', `${fmtFr(sc.adj)} cm`, 'BC = ?', `${sc.ang}°`),
            steps: [
              { q: 'Pour trouver l’hypoténuse BC, doit-on <strong>multiplier</strong> ou <strong>diviser</strong> AB par cos(' + sc.ang + '°) ?', aide: 'cos(∠B) = AB / BC → BC = AB ÷ cos(∠B).', kind: 'choice', choices: [`Diviser (${fmtFr(sc.adj)} ÷ cos ${sc.ang}°)`, `Multiplier (${fmtFr(sc.adj)} × cos ${sc.ang}°)`], ans: `Diviser (${fmtFr(sc.adj)} ÷ cos ${sc.ang}°)`, exp: `BC = ${fmtFr(sc.adj)} ÷ cos(${sc.ang}°).` },
              { q: `Calcule <strong>BC = ${fmtFr(sc.adj)} ÷ cos(${sc.ang}°)</strong> (cos(${sc.ang}°) ≈ ${sc.cosHint}, en cm) :`, aide: `Divise ${fmtFr(sc.adj)} par ${sc.cosHint}.`, kind: 'num', ans: String(sc.hyp), tol: 0.15, unit: 'cm', exp: `BC ≈ <strong>${fmtFr(sc.hyp, 1)} cm</strong>.` }
            ],
            finalQ: 'Hypoténuse BC (en cm, au 0,1 près) :',
            finalKind: 'num', finalAns: String(sc.hyp), finalTol: 0.15, finalUnit: 'cm',
            finalTraps: [{ match: String(trapMul), msg: `⚠️ Tu as MULTIPLIÉ au lieu de DIVISER ! L’hypoténuse doit être PLUS GRANDE que AB (${fmtFr(sc.adj)} cm).` }],
            finalExp: `BC = ${fmtFr(sc.adj)} ÷ cos(${sc.ang}°) ≈ <strong>${fmtFr(sc.hyp, 1)} cm</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Trouver un angle (arccos)',
        desc: 'Calculer la mesure d’un angle aigu au degré près avec arccos.',
        retenir: 'cos(α) = Adj ÷ Hyp → α = arccos(Adj ÷ Hyp) en mode DEGRÉS.',
        gen: () => {
          const sc = pick([
            { adj: 5, hyp: 10, ratio: 0.5, ang: 60 }, { adj: 6, hyp: 10, ratio: 0.6, ang: 53 },
            { adj: 7, hyp: 10, ratio: 0.7, ang: 46 }, { adj: 8, hyp: 10, ratio: 0.8, ang: 37 },
            { adj: 9, hyp: 15, ratio: 0.6, ang: 53 }, { adj: 7, hyp: 14, ratio: 0.5, ang: 60 }
          ]);
          return {
            enonce: `<strong>ABC</strong> est rectangle en <strong>A</strong> avec <strong>AB = ${sc.adj} cm</strong> et <strong>BC = ${sc.hyp} cm</strong>. Calcule la mesure de l’angle <strong>∠B</strong> arrondie au degré près.`,
            svg: svgCosTri('A', 'B', 'C', `${sc.adj} cm`, `${sc.hyp} cm`, '∠B = ?°'),
            steps: [
              { q: `Calcule d’abord la valeur décimale de <strong>cos(∠B) = ${sc.adj} ÷ ${sc.hyp}</strong> :`, aide: `Divise le côté adjacent (${sc.adj}) par l’hypoténuse (${sc.hyp}).`, kind: 'num', ans: String(sc.ratio), exp: `cos(∠B) = ${sc.adj} ÷ ${sc.hyp} = <strong>${fmtFr(sc.ratio)}</strong>.` },
              { q: `Applique <strong>arccos(${fmtFr(sc.ratio)})</strong> (touche 2nde/Shift + cos en DEG, arrondi au degré) :`, aide: sc.ratio === 0.5 ? 'Valeur remarquable : arccos(0,5) = 60° !' : `Tape arccos(${fmtFr(sc.ratio)}) sur ta calculatrice.`, kind: 'num', ans: String(sc.ang), tol: 1, unit: '°', exp: `∠B = arccos(${fmtFr(sc.ratio)}) ≈ <strong>${sc.ang}°</strong>.` }
            ],
            finalQ: 'Mesure de l’angle ∠B (en °, au degré près) :',
            finalKind: 'num', finalAns: String(sc.ang), finalTol: 1, finalUnit: '°',
            finalTraps: [{ match: String(sc.ratio), msg: `⚠️ ${fmtFr(sc.ratio)} est cos(∠B), pas l’angle ! Utilise arccos(${fmtFr(sc.ratio)}) ≈ ${sc.ang}°.` }],
            finalExp: `cos(∠B) = ${sc.adj}/${sc.hyp} = ${fmtFr(sc.ratio)} → ∠B = arccos(${fmtFr(sc.ratio)}) ≈ <strong>${sc.ang}°</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice autorisée (mode DEG)',
        exos: [
          { title: 'Ex. 1 • Formule CAH (2 pts)', pts: 2, kind: 'choice', choices: ['EF / FG', 'EG / FG', 'FG / EF'], q: 'Dans le triangle EFG rectangle en E, quel rapport donne cos(∠F) ?', ans: 'EF / FG', corr: 'Adjacent à ∠F : [EF], Hypoténuse : [FG] → EF / FG.' },
          { title: 'Ex. 2 • Valeur exacte à 60° (3 pts)', pts: 3, kind: 'num', q: 'ABC est rectangle en A, BC = 16 cm et ∠B = 60° (cos 60° = 0,5). Calcule AB (en cm).', ans: '8', unit: 'cm', corr: 'AB = 16 × 0,5 = 8 cm.' },
          { title: 'Ex. 3 • Côté adjacent arrondi (4 pts)', pts: 4, kind: 'num', q: 'MNP est rectangle en M, NP = 10 cm et ∠N = 40°. Calcule MN arrondi au dixième (en cm).', ans: '7.7', unit: 'cm', corr: 'MN = 10 × cos(40°) ≈ 7,7 cm.' },
          { title: 'Ex. 4 • Hypoténuse (÷ cos) (4 pts)', pts: 4, kind: 'num', q: 'RST est rectangle en R, RS = 6 cm et ∠S = 60°. Calcule l’hypoténuse ST (en cm).', ans: '12', unit: 'cm', corr: 'ST = 6 ÷ cos(60°) = 6 ÷ 0,5 = 12 cm.' },
          { title: 'Ex. 5 • Calcul d’angle arccos (4 pts)', pts: 4, kind: 'num', q: 'ABC est rectangle en A, AB = 6 cm et BC = 10 cm. Calcule ∠B arrondi au degré près (en °).', ans: '53', unit: '°', corr: 'cos(∠B) = 0,6 → arccos(0,6) ≈ 53°.' },
          { title: 'Ex. 6 • Sens critique (3 pts)', pts: 3, kind: 'yn', q: 'Un élève écrit « cos(α) = 1,25 ». Ce résultat est-il possible pour un angle aigu ?', ans: 'non', corr: 'Non : le cosinus d’un angle aigu est toujours strictement inférieur à 1.' }
        ],
        defi: { q: 'Dans ABC rectangle en A, ∠B = 37°. Combien mesure l’autre angle aigu ∠C (en °) ?', ans: '53', unit: '°', corr: '90° − 37° = 53° (les deux angles aigus sont complémentaires).' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice autorisée (mode DEG)',
        exos: [
          { title: 'Ex. 1 • Formule CAH (2 pts)', pts: 2, kind: 'choice', choices: ['AC / BC', 'AB / BC', 'BC / AC'], q: 'Dans ABC rectangle en A, quel rapport donne cos(∠C) ?', ans: 'AC / BC', corr: 'Adjacent à ∠C : [AC], Hypoténuse : [BC] → AC / BC.' },
          { title: 'Ex. 2 • Valeur exacte à 60° (3 pts)', pts: 3, kind: 'num', q: 'EFG rectangle en E, FG = 22 cm et ∠F = 60°. Calcule EF (en cm).', ans: '11', unit: 'cm', corr: 'EF = 22 × 0,5 = 11 cm.' },
          { title: 'Ex. 3 • Côté adjacent arrondi (4 pts)', pts: 4, kind: 'num', q: 'ABC rectangle en A, BC = 12 cm et ∠B = 35°. Calcule AB arrondi au dixième (en cm).', ans: '9.8', unit: 'cm', corr: 'AB = 12 × cos(35°) ≈ 9,8 cm.' },
          { title: 'Ex. 4 • Hypoténuse (÷ cos) (4 pts)', pts: 4, kind: 'num', q: 'MNP rectangle en M, MN = 8 cm et ∠N = 40°. Calcule l’hypoténuse NP arrondie au dixième (en cm).', ans: '10.4', unit: 'cm', corr: 'NP = 8 ÷ cos(40°) ≈ 10,4 cm.' },
          { title: 'Ex. 5 • Calcul d’angle arccos (4 pts)', pts: 4, kind: 'num', q: 'IJK rectangle en I, IJ = 8 cm et JK = 10 cm. Calcule ∠J arrondi au degré près (en °).', ans: '37', unit: '°', corr: 'cos(∠J) = 0,8 → arccos(0,8) ≈ 37°.' },
          { title: 'Ex. 6 • Angle exact (3 pts)', pts: 3, kind: 'num', q: 'Dans un triangle rectangle, le côté adjacent vaut exactement la moitié de l’hypoténuse. Combien mesure l’angle aigu (en °) ?', ans: '60', unit: '°', corr: 'arccos(0,5) = 60°.' }
        ],
        defi: { q: 'Une échelle de 6 m forme un angle de 60° avec le sol horizontal. À quelle distance du mur (en m) se trouve le pied de l’échelle ?', ans: '3', unit: 'm', corr: 'd = 6 × cos(60°) = 6 × 0,5 = 3 m.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 12 : TRANSFORMATIONS : TRANSLATION & ROTATION (4 parties + Cours + D.S. A & B)
   * ======================================================================== */
  DATA['transformations'] = {
    retenir: 'Translation : glissement sans tourner (direction, sens, longueur) → (x + Δx ; y + Δy). Rotation de centre O : on tourne autour de O d’un angle donné dans le sens horaire (↻) ou anti-horaire (↺). Les deux conservent longueurs, angles, alignement et aires.',
    piege: 'Sens anti-horaire = sens INVERSE des aiguilles d’une montre (↺, sens trigonométrique). Attention à ne pas confondre symétrie centrale (= rotation de 180°) et symétrie axiale (pliage qui retourne la figure) !',
    coursSections: [
      {
        title: '1. La translation (Glissement sans tourner)',
        boxTitle: 'Définition',
        boxHtml: 'Une <strong>translation</strong> qui transforme A en B fait glisser toute figure parallèlement à la droite (AB), dans le sens de A vers B et d’une longueur égale à AB.<br>Sur quadrillage : si le glissement est <strong>(+Δx ; +Δy)</strong>, alors l’image de M(x ; y) est <strong>M′(x + Δx ; y + Δy)</strong>.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Translation (+4 vers la droite ; −2 vers le bas) appliquée à M(1 ; 3) :',
          'x′ = 1 + 4 = 5   et   y′ = 3 − 2 = 1   →   M′(5 ; 1).'
        ],
        trap: 'Une translation ne fait JAMAIS tourner ni retourner la figure : les côtés correspondants restent parallèles et de même longueur.'
      },
      {
        title: '2. La rotation (Tourner autour d’un centre O)',
        boxTitle: 'Les 3 éléments obligatoires d’une rotation',
        boxHtml: 'Pour définir une rotation, il faut toujours préciser :<br>1) le <strong>centre</strong> O (seul point fixe) ;<br>2) l’<strong>angle</strong> de rotation (ex : 90°, 60°, 180°) ;<br>3) le <strong>sens</strong> : <strong>horaire (↻)</strong> ou <strong>anti-horaire (↺)</strong>.<br>L’image M′ vérifie <strong>OM′ = OM</strong> et <strong>∠MOM′ = angle</strong>.',
        seyesTitle: 'Cas particuliers à connaître',
        seyesLines: [
          'Rotation de 180° autour de O = Symétrie centrale de centre O : M(x ; y) → M′(−x ; −y).',
          'Rotation de 90° anti-horaire (↺) autour de O(0;0) : M(x ; y) → M′(−y ; x).',
          'Rotation de 90° horaire (↻) autour de O(0;0) : M(x ; y) → M′(y ; −x).'
        ],
        trap: 'Dans un pavage ou une rosace à n branches identiques, l’angle de rotation élémentaire vaut 360° ÷ n !'
      },
      {
        title: '3. Propriétés de conservation (Isométries)',
        boxTitle: 'Propriété commune',
        boxHtml: 'Les symétries, translations et rotations sont des <strong>isométries</strong> : elles conservent toutes les <strong>longueurs</strong>, les <strong>mesures d’angles</strong>, le <strong>parallélisme</strong>, l’<strong>alignement</strong> et les <strong>aires</strong>.',
        seyesTitle: 'Exemple d’utilisation en démonstration',
        seyesLines: [
          'Le triangle A′B′C′ est l’image de ABC par une translation. Si AB = 5 cm et Aire(ABC) = 12 cm² :',
          'Or la translation conserve les longueurs et les aires, donc A′B′ = 5 cm et Aire(A′B′C′) = 12 cm².'
        ],
        trap: 'Ces transformations ne modifient JAMAIS la taille de la figure (contrairement à un agrandissement) !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Translation sur quadrillage',
        desc: 'Calculer les coordonnées de l’image M′ par une translation (Δx ; Δy).',
        retenir: 'x′ = x + Δx et y′ = y + Δy.',
        gen: () => {
          const x = pick([-3, -2, -1, 0, 1, 2]), y = pick([-2, -1, 0, 1, 2]);
          const dx = pick([-2, 2, 3, 4].filter(v => Math.abs(x + v) <= 5));
          const dy = pick([-3, -2, 2, 3].filter(v => Math.abs(y + v) <= 5));
          const nx = x + dx, ny = y + dy;
          const dirX = dx > 0 ? `+${dx} droite` : `${dx} gauche`;
          const dirY = dy > 0 ? `+${dy} haut` : `${dy} bas`;
          return {
            enonce: `On applique au point <strong>M(${x} ; ${y})</strong> la translation de déplacement <strong>(${dirX} ; ${dirY})</strong>. Trouve les coordonnées de l’image <strong>M′</strong>.`,
            svg: svgGridPoint(x, y, null, null, 'M', '', false),
            steps: [
              { q: `Calcule la nouvelle abscisse <strong>x′ = ${x} + (${dx})</strong> :`, aide: `Déplace-toi horizontalement de ${dx} depuis x = ${x}.`, kind: 'num', ans: String(nx), exp: `x′ = ${x} + (${dx}) = <strong>${nx}</strong>.` },
              { q: `Calcule la nouvelle ordonnée <strong>y′ = ${y} + (${dy})</strong> :`, aide: `Déplace-toi verticalement de ${dy} depuis y = ${y}.`, kind: 'num', ans: String(ny), exp: `y′ = ${y} + (${dy}) = <strong>${ny}</strong> → <strong>M′(${nx} ; ${ny})</strong>.` }
            ],
            finalQ: `Quelle est l’abscisse x′ de M′ ?`,
            finalKind: 'num', finalAns: String(nx),
            finalExp: `M(${x} ; ${y}) → <strong>M′(${nx} ; ${ny})</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Rotation & Angles de rosace',
        desc: 'Déterminer l’angle et le sens d’une rotation dans un polygone régulier.',
        retenir: 'Un tour complet vaut 360° → pour n branches égales, 1 cran = 360° ÷ n.',
        gen: () => {
          const sc = pick([
            { name: 'hexagone régulier (6 sommets)', n: 6, step: 60, crans: 2, ang: 120 },
            { name: 'carré (4 sommets)', n: 4, step: 90, crans: 1, ang: 90 },
            { name: 'octogone régulier (8 sommets)', n: 8, step: 45, crans: 3, ang: 135 },
            { name: 'pentagone régulier (5 sommets)', n: 5, step: 72, crans: 2, ang: 144 },
            { name: 'dodécagone / horloge (12 divisions)', n: 12, step: 30, crans: 4, ang: 120 }
          ]);
          return {
            enonce: `Dans un <strong>${sc.name}</strong> de centre O, on fait tourner un sommet de <strong>${sc.crans} cran(s)</strong> autour de O. Quel est l’<strong>angle de rotation</strong> (en °) ?`,
            steps: [
              { q: `Quel est l’angle d’<strong>un seul cran</strong> (360° ÷ ${sc.n}, en °) ?`, aide: `Divise un tour complet (360°) par ${sc.n}.`, kind: 'num', ans: String(sc.step), unit: '°', exp: `360° ÷ ${sc.n} = <strong>${sc.step}°</strong> par cran.` },
              { q: `Pour <strong>${sc.crans} cran(s)</strong>, quel est l’angle total (${sc.crans} × ${sc.step}°, en °) ?`, aide: `Multiplie ${sc.step}° par ${sc.crans}.`, kind: 'num', ans: String(sc.ang), unit: '°', exp: `${sc.crans} × ${sc.step}° = <strong>${sc.ang}°</strong>.` }
            ],
            finalQ: 'Angle de rotation (en °) :',
            finalKind: 'num', finalAns: String(sc.ang), finalUnit: '°',
            finalExp: `(360° ÷ ${sc.n}) × ${sc.crans} = <strong>${sc.ang}°</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Identifier la transformation',
        desc: 'Distinguer symétrie axiale, symétrie centrale, translation et rotation.',
        retenir: 'Glissement → Translation • Pliage → Axiale • Demi-tour 180° → Centrale • Pivot → Rotation.',
        gen: () => {
          const it = pick([
            { desc: 'Une télécabine glisse le long d’un câble droit sans jamais pivoter.', ans: 'Translation', exp: 'Glissement rectiligne sans pivoter = <strong>Translation</strong>.' },
            { desc: 'Les pales d’une éolienne tournent d’un tiers de tour (120°) autour de leur axe.', ans: 'Rotation', exp: 'Pivotement autour d’un centre fixe = <strong>Rotation</strong>.' },
            { desc: 'Un motif fait un demi-tour exact (180°) autour d’un point O.', ans: 'Symétrie centrale (Rotation 180°)', exp: 'Demi-tour de 180° = <strong>Symétrie centrale</strong>.' },
            { desc: 'Les deux ailes d’un papillon se superposent exactement par pliage le long de son corps.', ans: 'Symétrie axiale', exp: 'Superposition par pliage le long d’une droite = <strong>Symétrie axiale</strong>.' }
          ]);
          const choices = ['Translation', 'Rotation', 'Symétrie centrale (Rotation 180°)', 'Symétrie axiale'];
          return {
            enonce: `Quelle transformation géométrique correspond à cette situation ?<br><em>« ${it.desc} »</em>`,
            steps: [
              { q: 'Choisis la transformation exacte :', aide: 'Demande-toi si la figure glisse, pivote ou se plie.', kind: 'choice', choices, ans: it.ans, exp: it.exp }
            ],
            finalQ: 'Transformation correspondante :',
            finalKind: 'choice', finalChoices: choices, finalAns: it.ans,
            finalExp: it.exp
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Conservation (Longueurs & Aires)',
        desc: 'Utiliser les propriétés de conservation pour déduire une mesure sans calcul.',
        retenir: 'Translation et rotation conservent intégralement longueurs, angles et aires.',
        gen: () => {
          const l = pick([6, 7, 8, 9, 12]), aire = pick([15, 24, 30, 36]);
          const tr = pick(['une translation', 'une rotation de 90°', 'une symétrie centrale']);
          return {
            enonce: `Un triangle A′B′C′ est l’image d’un triangle ABC par <strong>${tr}</strong>. On sait que <strong>AB = ${l} cm</strong> et <strong>Aire(ABC) = ${aire} cm²</strong>.`,
            steps: [
              { q: `Quelle est la longueur du segment image <strong>A′B′</strong> (en cm) ?`, aide: 'Les isométries conservent exactement les longueurs !', kind: 'num', ans: String(l), unit: 'cm', exp: `Conservation des longueurs → A′B′ = AB = <strong>${l} cm</strong>.` },
              { q: `Quelle est l’<strong>aire</strong> du triangle image A′B′C′ (en cm²) ?`, aide: 'Les isométries conservent exactement les aires !', kind: 'num', ans: String(aire), unit: 'cm²', exp: `Conservation des aires → Aire(A′B′C′) = <strong>${aire} cm²</strong>.` }
            ],
            finalQ: 'Aire du triangle image A′B′C′ (en cm²) :',
            finalKind: 'num', finalAns: String(aire), finalUnit: 'cm²',
            finalExp: `Par conservation des aires, Aire(A′B′C′) = Aire(ABC) = <strong>${aire} cm²</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Translation abscisse (3 pts)', pts: 3, kind: 'num', q: 'Point M(−2 ; 3) translaté par (+5 droite ; −1 bas). Quelle est la nouvelle abscisse x′ de M′ ?', ans: '3', unit: '', corr: 'x′ = −2 + 5 = 3 (M′(3 ; 2)).' },
          { title: 'Ex. 2 • Translation ordonnée (3 pts)', pts: 3, kind: 'num', q: 'Pour ce même point M(−2 ; 3) translaté par (+5 ; −1), quelle est la nouvelle ordonnée y′ de M′ ?', ans: '2', unit: '', corr: 'y′ = 3 − 1 = 2.' },
          { title: 'Ex. 3 • Symétrie centrale = Rotation (3 pts)', pts: 3, kind: 'num', q: 'Une symétrie centrale correspond à une rotation de quel angle (en °) ?', ans: '180', unit: '°', corr: '180° (demi-tour).' },
          { title: 'Ex. 4 • Rosace à 6 branches (4 pts)', pts: 4, kind: 'num', q: 'Dans un hexagone régulier (6 sommets), de quel angle minimal (en °) tourne-t-on pour passer d’un sommet au suivant ?', ans: '60', unit: '°', corr: '360° ÷ 6 = 60°.' },
          { title: 'Ex. 5 • Conservation des aires (4 pts)', pts: 4, kind: 'num', q: 'Un carré d’aire 25 cm² subit une rotation de 90°. Quelle est l’aire de son image (en cm²) ?', ans: '25', unit: 'cm²', corr: 'La rotation conserve les aires → 25 cm².' },
          { title: 'Ex. 6 • Sens de rotation (3 pts)', pts: 3, kind: 'yn', q: 'La rotation d’une figure change-t-elle la mesure de ses angles ?', ans: 'non', corr: 'Non : la rotation conserve les mesures d’angles.' }
        ],
        defi: { q: 'Dans un repère, on applique une rotation de 90° dans le sens ANTI-HORAIRE (↺) autour de l’origine O(0;0) au point A(4 ; 0). Quelle est l’ORDONNÉE y′ de son image A′ ?', ans: '4', unit: '', corr: 'A(4 ; 0) tourne de +90° ↺ vers le haut → A′(0 ; 4) → ordonnée y′ = 4.' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Translation abscisse (3 pts)', pts: 3, kind: 'num', q: 'Point A(4 ; −1) translaté par (−6 gauche ; +3 haut). Quelle est la nouvelle abscisse x′ ?', ans: '-2', unit: '', corr: '4 − 6 = −2 (A′(−2 ; 2)).' },
          { title: 'Ex. 2 • Translation ordonnée (3 pts)', pts: 3, kind: 'num', q: 'Pour ce même point A(4 ; −1) translaté par (−6 ; +3), quelle est la nouvelle ordonnée y′ ?', ans: '2', unit: '', corr: '−1 + 3 = 2.' },
          { title: 'Ex. 3 • Horloge / Dodécagone (3 pts)', pts: 3, kind: 'num', q: 'Sur une horloge (12 heures), de quel angle (en °) tourne la grande aiguille en 15 minutes (quart d’heure) ?', ans: '90', unit: '°', corr: '360° ÷ 4 = 90°.' },
          { title: 'Ex. 4 • Octogone régulier (4 pts)', pts: 4, kind: 'num', q: 'Dans un octogone régulier (8 côtés), quel est l’angle au centre d’un côté (en °) ?', ans: '45', unit: '°', corr: '360° ÷ 8 = 45°.' },
          { title: 'Ex. 5 • Conservation périmètre (4 pts)', pts: 4, kind: 'num', q: 'Un triangle de périmètre 19 cm subit une translation. Quel est le périmètre de son image (en cm) ?', ans: '19', unit: 'cm', corr: 'La translation conserve les longueurs → 19 cm.' },
          { title: 'Ex. 6 • Parallélisme (3 pts)', pts: 3, kind: 'yn', q: 'L’image d’une droite (d) par une translation est-elle toujours parallèle à (d) ?', ans: 'oui', corr: 'Oui : une translation transforme toute droite en une droite parallèle.' }
        ],
        defi: { q: 'Si le point P(3 ; −2) subit une symétrie centrale de centre O(0 ; 0), quelle est l’ABSCISSE x′ de son image P′ ?', ans: '-3', unit: '', corr: 'Symétrie centrale de centre O : (x ; y) → (−x ; −y) → P′(−3 ; 2) → x′ = −3.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 13 : GRANDEURS COMPOSÉES (VITESSE, DURÉES, DÉBIT — 4 parties + D.S. A & B)
   * ======================================================================== */
  DATA['grandeurs-composees'] = {
    retenir: 'v = d ÷ t • d = v × t • t = d ÷ v. Durées : 1 h = 60 min (donc 1 h 30 = 1,5 h et JAMAIS 1,3 h !). Conversions : m/s → km/h (× 3,6) et km/h → m/s (÷ 3,6).',
    piege: 'PIÈGE N° 1 AU BREVET : 2 h 15 min = 2 + 15/60 = 2,25 h (et JAMAIS 2,15 h !). Et 1 h 45 min = 1,75 h.',
    coursSections: [
      {
        title: '1. Convertir les durées (Heures-minutes ⇄ Heures décimales)',
        boxTitle: 'Règle de conversion (Base 60 !)',
        boxHtml: `• <strong>Minutes → Heures décimales :</strong> on <strong>divise les minutes par 60</strong>.<br>• <strong>Heures décimales → Minutes :</strong> on <strong>multiplie la partie décimale par 60</strong>.`,
        tableHtml: `<table><tr><th>Durée h min</th><th>15 min</th><th>30 min</th><th>45 min</th><th>12 min</th><th>24 min</th><th>1 h 30</th><th>2 h 15</th></tr><tr><td><strong>Heures décimales</strong></td><td>0,25 h</td><td>0,5 h</td><td>0,75 h</td><td>0,2 h</td><td>0,4 h</td><td>1,5 h</td><td>2,25 h</td></tr></table>`,
        seyesTitle: 'Exemples',
        seyesLines: [
          '2 h 15 min = 2 + (15 ÷ 60) = 2 + 0,25 = 2,25 h.',
          '1,4 h = 1 h + (0,4 × 60 min) = 1 h 24 min.'
        ],
        trap: 'Ne JAMAIS écrire 1 h 30 = 1,3 h ni 2 h 15 = 2,15 h !'
      },
      {
        title: '2. Le triangle Vitesse / Distance / Temps',
        boxTitle: 'Les 3 formules cohérentes en unités',
        boxHtml: `• <strong>Vitesse :</strong> v = ${fr('d', 't')} &nbsp;•&nbsp; <strong>Distance :</strong> d = v × t &nbsp;•&nbsp; <strong>Durée :</strong> t = ${fr('d', 'v')}.<br>Cohérence des unités : km et h → <strong>km/h</strong> • m et s → <strong>m/s</strong>.`,
        seyesTitle: 'Exemple',
        seyesLines: [
          'Une voiture parcourt 180 km en 2 h 15 min (= 2,25 h).',
          'v = 180 ÷ 2,25 = 80 km/h.'
        ],
        trap: 'Si la distance est en km et le temps en minutes, convertis d’abord les minutes en heures décimales (÷ 60) !'
      },
      {
        title: '3. Convertir m/s ⇄ km/h & Autres grandeurs (Débit, Énergie)',
        boxTitle: 'Règle du 3,6 et Débit',
        boxHtml: `• <strong>m/s → km/h :</strong> multiplier par <strong>3,6</strong> (car 1 h = 3 600 s et 1 km = 1 000 m).<br>• <strong>km/h → m/s :</strong> diviser par <strong>3,6</strong>.<br>• <strong>Débit :</strong> D = ${fr('Volume', 'Durée')} (en L/min ou m³/h) • <strong>Énergie :</strong> E = P × t (en kWh).`,
        seyesTitle: 'Exemples',
        seyesLines: [
          'Trottinette à 6 m/s → 6 × 3,6 = 21,6 km/h (< 25 km/h ✓).',
          'Voiture à 90 km/h → 90 ÷ 3,6 = 25 m/s.'
        ],
        trap: 'Retiens un repère : 10 m/s = 36 km/h (le nombre en km/h est toujours PLUS GRAND qu’en m/s !).'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Durées décimales (Base 60)',
        desc: 'Convertir h min en heures décimales sans tomber dans le piège.',
        retenir: 'Diviser les minutes par 60 : h + (min ÷ 60).',
        gen: () => {
          const sc = pick([
            { h: 1, m: 30, dec: 1.5, trap: '1.3' }, { h: 2, m: 15, dec: 2.25, trap: '2.15' },
            { h: 1, m: 45, dec: 1.75, trap: '1.45' }, { h: 2, m: 30, dec: 2.5, trap: '2.3' },
            { h: 1, m: 12, dec: 1.2, trap: '1.12' }, { h: 2, m: 24, dec: 2.4, trap: '2.24' },
            { h: 3, m: 45, dec: 3.75, trap: '3.45' }
          ]);
          const fracM = Math.round((sc.m / 60) * 100) / 100;
          return {
            enonce: `Convertis la durée <strong>${sc.h} h ${sc.m} min</strong> en <strong>heures décimales</strong> :`,
            steps: [
              { q: `Convertis d’abord les <strong>${sc.m} minutes</strong> en heures (${sc.m} ÷ 60) :`, aide: `Divise ${sc.m} par 60 (1 h = 60 min).`, kind: 'num', ans: String(fracM), unit: 'h', exp: `${sc.m} ÷ 60 = <strong>${fmtFr(fracM)} h</strong>.` },
              { q: `Ajoute les ${sc.h} heures entières : <strong>${sc.h} + ${fmtFr(fracM)}</strong> (en h) :`, aide: `Additionne ${sc.h} et ${fmtFr(fracM)}.`, kind: 'num', ans: String(sc.dec), unit: 'h', exp: `${sc.h} h ${sc.m} min = <strong>${fmtFr(sc.dec)} h</strong>.` }
            ],
            finalQ: `Durée ${sc.h} h ${sc.m} min en heures décimales (h) :`,
            finalKind: 'num', finalAns: String(sc.dec), finalUnit: 'h',
            finalTraps: [{ match: sc.trap, msg: `⚠️ Piège classique ! 1 heure = 60 min (pas 100 min) : ${sc.m} ÷ 60 = ${fmtFr(fracM)}, donc ${fmtFr(sc.dec)} h !` }],
            finalExp: `${sc.h} + (${sc.m} ÷ 60) = ${sc.h} + ${fmtFr(fracM)} = <strong>${fmtFr(sc.dec)} h</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Calculer v, d ou t',
        desc: 'Appliquer v = d/t, d = v×t ou t = d/v avec conversion de durée.',
        retenir: 'v = d ÷ t • d = v × t • t = d ÷ v (toujours en heures décimales !).',
        gen: () => {
          const sc = pick([
            { ask: 'v', ctx: 'Une voiture parcourt <strong>180 km</strong> en <strong>2 h 15 min</strong>. Calcule sa vitesse moyenne (en km/h).', d: 180, h: 2, m: 15, tDec: 2.25, ans: 80, u: 'km/h' },
            { ask: 'v', ctx: 'Un bus parcourt <strong>210 km</strong> en <strong>2 h 30 min</strong>. Calcule sa vitesse moyenne (en km/h).', d: 210, h: 2, m: 30, tDec: 2.5, ans: 84, u: 'km/h' },
            { ask: 'v', ctx: 'Un cycliste parcourt <strong>42 km</strong> en <strong>1 h 45 min</strong>. Calcule sa vitesse moyenne (en km/h).', d: 42, h: 1, m: 45, tDec: 1.75, ans: 24, u: 'km/h' },
            { ask: 'd', ctx: 'Un train roule à <strong>120 km/h</strong> pendant <strong>1 h 30 min</strong>. Quelle distance (en km) parcourt-il ?', v: 120, h: 1, m: 30, tDec: 1.5, ans: 180, u: 'km' },
            { ask: 'd', ctx: 'Un bateau navigue à <strong>30 km/h</strong> pendant <strong>2 h 15 min</strong>. Quelle distance (en km) parcourt-il ?', v: 30, h: 2, m: 15, tDec: 2.25, ans: 67.5, u: 'km' }
          ]);
          return {
            enonce: sc.ctx,
            steps: [
              { q: `Convertis d’abord <strong>${sc.h} h ${sc.m} min</strong> en <strong>heures décimales</strong> :`, aide: `${sc.h} + (${sc.m} ÷ 60).`, kind: 'num', ans: String(sc.tDec), unit: 'h', exp: `t = <strong>${fmtFr(sc.tDec)} h</strong>.` },
              { q: sc.ask === 'v' ? `Calcule la vitesse <strong>v = ${sc.d} ÷ ${fmtFr(sc.tDec)}</strong> (en km/h) :` : `Calcule la distance <strong>d = ${sc.v} × ${fmtFr(sc.tDec)}</strong> (en km) :`, aide: sc.ask === 'v' ? 'v = d ÷ t.' : 'd = v × t.', kind: 'num', ans: String(sc.ans), unit: sc.u, exp: `Résultat = <strong>${fmtFr(sc.ans)} ${sc.u}</strong>.` }
            ],
            finalQ: `Réponse (en ${sc.u}) :`,
            finalKind: 'num', finalAns: String(sc.ans), finalUnit: sc.u,
            finalExp: `t = ${fmtFr(sc.tDec)} h → ${sc.ask === 'v' ? `${sc.d} ÷ ${fmtFr(sc.tDec)}` : `${sc.v} × ${fmtFr(sc.tDec)}`} = <strong>${fmtFr(sc.ans)} ${sc.u}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Convertir m/s ⇄ km/h',
        desc: 'Utiliser × 3,6 ou ÷ 3,6 pour comparer deux vitesses.',
        retenir: 'm/s → km/h : × 3,6 • km/h → m/s : ÷ 3,6.',
        gen: () => {
          const toKmh = Math.random() < 0.55;
          if (toKmh) {
            const ms = pick([5, 6, 8, 10, 15, 20, 25]);
            const kmh = Math.round(ms * 3.6 * 10) / 10;
            return {
              enonce: `Convertis une vitesse de <strong>${ms} m/s</strong> en <strong>km/h</strong> :`,
              steps: [
                { q: 'Pour passer de m/s en km/h, faut-il multiplier ou diviser par 3,6 ?', aide: '10 m/s = 36 km/h (le nombre en km/h est plus GRAND).', kind: 'choice', choices: ['Multiplier par 3,6', 'Diviser par 3,6'], ans: 'Multiplier par 3,6', exp: 'On multiplie par 3,6.' },
                { q: `Calcule <strong>${ms} × 3,6</strong> (en km/h) :`, aide: `Effectue ${ms} × 3,6.`, kind: 'num', ans: String(kmh), unit: 'km/h', exp: `${ms} × 3,6 = <strong>${fmtFr(kmh)} km/h</strong>.` }
              ],
              finalQ: `Vitesse de ${ms} m/s en km/h :`,
              finalKind: 'num', finalAns: String(kmh), finalUnit: 'km/h',
              finalExp: `${ms} × 3,6 = <strong>${fmtFr(kmh)} km/h</strong>.`
            };
          }
          const kmh = pick([18, 36, 54, 72, 90, 108]);
          const ms = kmh / 3.6;
          return {
            enonce: `Convertis une vitesse de <strong>${kmh} km/h</strong> en <strong>m/s</strong> :`,
            steps: [
              { q: 'Pour passer de km/h en m/s, faut-il multiplier ou diviser par 3,6 ?', aide: '36 km/h = 10 m/s (le nombre en m/s est plus PETIT).', kind: 'choice', choices: ['Diviser par 3,6', 'Multiplier par 3,6'], ans: 'Diviser par 3,6', exp: 'On divise par 3,6.' },
              { q: `Calcule <strong>${kmh} ÷ 3,6</strong> (en m/s) :`, aide: `Effectue ${kmh} ÷ 3,6.`, kind: 'num', ans: String(ms), unit: 'm/s', exp: `${kmh} ÷ 3,6 = <strong>${ms} m/s</strong>.` }
            ],
            finalQ: `Vitesse de ${kmh} km/h en m/s :`,
            finalKind: 'num', finalAns: String(ms), finalUnit: 'm/s',
            finalExp: `${kmh} ÷ 3,6 = <strong>${ms} m/s</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Débit & Énergie (kWh)',
        desc: 'Calculer un débit D = V ÷ t ou une consommation E = P × t.',
        retenir: 'Débit = Volume ÷ Temps • Énergie (kWh) = Puissance (kW) × Temps (h).',
        gen: () => {
          if (Math.random() < 0.55) {
            const d = pick([8, 12, 15, 20]), t = pick([5, 6, 8, 10]);
            const vol = d * t;
            return {
              enonce: `Un robinet remplit un bassin de <strong>${vol} litres</strong> avec un débit constant de <strong>${d} L/min</strong>. Combien de <strong>minutes</strong> faut-il pour le remplir ?`,
              steps: [
                { q: 'Quelle formule donne la durée t à partir du Volume V et du Débit D ?', aide: 'Comme pour la vitesse (t = d ÷ v), ici t = V ÷ D.', kind: 'choice', choices: ['t = V ÷ D', 't = V × D', 't = D ÷ V'], ans: 't = V ÷ D', exp: 'Durée = Volume ÷ Débit.' },
                { q: `Calcule <strong>${vol} ÷ ${d}</strong> (en min) :`, aide: `Divise ${vol} par ${d}.`, kind: 'num', ans: String(t), unit: 'min', exp: `${vol} ÷ ${d} = <strong>${t} min</strong>.` }
              ],
              finalQ: 'Durée de remplissage (en min) :',
              finalKind: 'num', finalAns: String(t), finalUnit: 'min',
              finalExp: `t = ${vol} ÷ ${d} = <strong>${t} min</strong>.`
            };
          }
          const pKw = pick([1.5, 2, 2.5, 3]), h = pick([2, 3, 4, 5]);
          const e = Math.round(pKw * h * 10) / 10;
          return {
            enonce: `Un appareil électrique d’une puissance de <strong>${fmtFr(pKw)} kW</strong> fonctionne pendant <strong>${h} heures</strong>. Quelle énergie (en <strong>kWh</strong>) consomme-t-il ?`,
            steps: [
              { q: 'Quelle formule donne l’énergie E en kWh ?', aide: 'kW × h = kWh !', kind: 'choice', choices: ['E = P × t', 'E = P ÷ t', 'E = P + t'], ans: 'E = P × t', exp: 'E = Puissance × Durée.' },
              { q: `Calcule <strong>${fmtFr(pKw)} × ${h}</strong> (en kWh) :`, aide: `Multiplie ${fmtFr(pKw)} par ${h}.`, kind: 'num', ans: String(e), unit: 'kWh', exp: `${fmtFr(pKw)} × ${h} = <strong>${fmtFr(e)} kWh</strong>.` }
            ],
            finalQ: 'Énergie consommée (en kWh) :',
            finalKind: 'num', finalAns: String(e), finalUnit: 'kWh',
            finalExp: `E = ${fmtFr(pKw)} × ${h} = <strong>${fmtFr(e)} kWh</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Durée décimale (3 pts)', pts: 3, kind: 'num', q: 'Convertis 2 h 15 min en heures décimales (en h).', ans: '2.25', unit: 'h', corr: '2 + 15/60 = 2,25 h.' },
          { title: 'Ex. 2 • Vitesse moyenne (4 pts)', pts: 4, kind: 'num', q: 'Un automobiliste parcourt 180 km en 2 h 15 min. Calcule sa vitesse moyenne (en km/h).', ans: '80', unit: 'km/h', corr: '180 ÷ 2,25 = 80 km/h.' },
          { title: 'Ex. 3 • Distance parcourue (3 pts)', pts: 3, kind: 'num', q: 'Un scooter roule à 45 km/h pendant 1 h 20 min (= 4/3 h). Quelle distance (en km) parcourt-il ?', ans: '60', unit: 'km', corr: '45 × (80/60) = 60 km.' },
          { title: 'Ex. 4 • Trottinette m/s → km/h (4 pts)', pts: 4, kind: 'num', q: 'Une trottinette roule à 6 m/s. Quelle est sa vitesse en km/h ?', ans: '21.6', unit: 'km/h', corr: '6 × 3,6 = 21,6 km/h.' },
          { title: 'Ex. 5 • Voiture km/h → m/s (3 pts)', pts: 3, kind: 'num', q: 'Sur la route des Tamarins, une voiture roule à 108 km/h. Quelle distance (en m) parcourt-elle en 1 seconde ?', ans: '30', unit: 'm/s', corr: '108 ÷ 3,6 = 30 m/s.' },
          { title: 'Ex. 6 • Débit d’eau (3 pts)', pts: 3, kind: 'num', q: 'Un tuyau remplit 120 L à un débit de 15 L/min. Combien de minutes faut-il ?', ans: '8', unit: 'min', corr: '120 ÷ 15 = 8 min.' }
        ],
        defi: { q: 'Un cycliste monte un col de 12 km à 12 km/h (1 h), puis redescend les mêmes 12 km à 36 km/h (20 min). Quelle est sa vitesse moyenne sur l’ALLER-RETOUR complet (en km/h) ?', ans: '18', unit: 'km/h', corr: 'Distance totale = 24 km ; Temps total = 1 h 20 min = 4/3 h → 24 ÷ (4/3) = 18 km/h (et non (12+36)/2 = 24 !).' }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Durée décimale (3 pts)', pts: 3, kind: 'num', q: 'Convertis 1 h 45 min en heures décimales (en h).', ans: '1.75', unit: 'h', corr: '1 + 45/60 = 1,75 h.' },
          { title: 'Ex. 2 • Vitesse moyenne (4 pts)', pts: 4, kind: 'num', q: 'Un bus parcourt 210 km en 2 h 30 min. Calcule sa vitesse moyenne (en km/h).', ans: '84', unit: 'km/h', corr: '210 ÷ 2,5 = 84 km/h.' },
          { title: 'Ex. 3 • Durée de trajet (3 pts)', pts: 3, kind: 'num', q: 'Combien de minutes faut-il pour parcourir 45 km à 90 km/h ?', ans: '30', unit: 'min', corr: '45 ÷ 90 = 0,5 h = 30 min.' },
          { title: 'Ex. 4 • Vélo m/s → km/h (4 pts)', pts: 4, kind: 'num', q: 'Un vélo roule à 5 m/s. Quelle est sa vitesse en km/h ?', ans: '18', unit: 'km/h', corr: '5 × 3,6 = 18 km/h.' },
          { title: 'Ex. 5 • km/h → m/s (3 pts)', pts: 3, kind: 'num', q: 'Convertis 72 km/h en m/s.', ans: '20', unit: 'm/s', corr: '72 ÷ 3,6 = 20 m/s.' },
          { title: 'Ex. 6 • Énergie électrique (3 pts)', pts: 3, kind: 'num', q: 'Un four de 2,5 kW fonctionne pendant 1 h 30 min (= 1,5 h). Quelle énergie (en kWh) consomme-t-il ?', ans: '3.75', unit: 'kWh', corr: '2,5 × 1,5 = 3,75 kWh.' }
        ],
        defi: { q: 'Convertis 1,35 h en minutes (nombre entier de minutes).', ans: '81', unit: 'min', corr: '1,35 × 60 = 81 min (= 1 h 21 min).' }
      }
    }
  };
})();
