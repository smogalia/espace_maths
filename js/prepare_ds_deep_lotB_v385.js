/* ==========================================================================
 * 🏅 CONTENU EXCELLENCE ★★★ (v400) — LOT B (CH. 8, 9, 10, 12, 13)
 *   1. Ch. 8  — Statistiques (5 parties • 10 sous-compétences • D.S. A/B 14 items)
 *   2. Ch. 9  — Probabilités (5 parties • 10 sous-compétences • D.S. A/B 14 items)
 *   3. Ch. 10 — Espace & Volumes (5 parties • 10 sous-compétences • D.S. A/B 14 items)
 *   4. Ch. 12 — Transformations : Translation & Rotation (5 parties • 10 sous-compétences • D.S. A/B 13 items)
 *   5. Ch. 13 — Grandeurs composées : Vitesse, Durées & Débit (5 parties • 10 sous-compétences • D.S. A/B 14 items)
 * Chargé à la demande après Lot A : 0 Ko ajouté au démarrage TBI / Mobile !
 * ========================================================================== */
(function () {
  'use strict';

  const DATA = (window.PH_PREP_DS_DATA = window.PH_PREP_DS_DATA || {});

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const fmtFr = (n, dec = 2) => { const p = Math.pow(10, dec); return String(Math.round(n * p) / p).replace('.', ','); };
  const fmtS = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const fr = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const frPlain = (n, d) => { const g = gcd(n, d); const sn = n / g, sd = d / g; return sd === 1 ? String(sn) : `${sn}/${sd}`; };
  const frSimp = (n, d) => { const g = gcd(n, d); const sn = n / g, sd = d / g; if (sd === 1) return fmtS(sn); return (sn < 0 ? '−' : '') + fr(Math.abs(sn), sd); };

  function svgStatBars(pairs, title) {
    const maxV = Math.max(...pairs.map(p => p.eff), 1);
    const n = pairs.length;
    const barW = Math.min(44, Math.floor(230 / n));
    const gap = Math.floor((260 - n * barW) / (n + 1));
    let bars = '';
    pairs.forEach((p, i) => {
      const h = Math.round((p.eff / maxV) * 84);
      const x = 36 + gap + i * (barW + gap);
      const y = 116 - h;
      bars += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="#3b82f6"/>
        <text x="${x + barW / 2}" y="${y - 4}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${p.eff}</text>
        <text x="${x + barW / 2}" y="132" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">${p.val}</text>`;
    });
    return `<svg viewBox="0 0 320 146" class="pds-svg" role="img" aria-label="Diagramme en bâtons">
      <text x="160" y="16" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${title || 'Effectifs par valeur'}</text>
      <line x1="30" y1="116" x2="300" y2="116" stroke="#334155" stroke-width="1.8"/>
      <line x1="30" y1="24" x2="30" y2="116" stroke="#334155" stroke-width="1.8"/>
      ${bars}
    </svg>`;
  }

  function svgUrn(items) {
    let balls = '';
    let idx = 0;
    const total = items.reduce((s, it) => s + it.n, 0);
    items.forEach(it => {
      for (let k = 0; k < it.n; k++) {
        const col = idx % 6, row = Math.floor(idx / 6);
        const cx = 86 + col * 28 + (row % 2 ? 6 : 0), cy = 114 - row * 26;
        balls += `<circle cx="${cx}" cy="${cy}" r="10" fill="${it.fill}" stroke="#0f172a" stroke-width="1.4"/>`;
        idx++;
      }
    });
    const leg = items.map(it => `${it.n} ${it.label}`).join(' • ');
    return `<svg viewBox="0 0 320 146" class="pds-svg" role="img" aria-label="Urne de probabilités">
      <path d="M 66 28 L 66 122 Q 66 132 76 132 L 244 132 Q 254 132 254 122 L 254 28" fill="#f8fafc" stroke="#334155" stroke-width="2.4"/>
      ${balls}
      <text x="160" y="17" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">Urne (${total} boules) : ${leg}</text>
    </svg>`;
  }

  function svgSolid(kind, dim1, dim2) {
    if (kind === 'cone') {
      return `<svg viewBox="0 0 300 150" class="pds-svg" role="img" aria-label="Cône de révolution">
        <ellipse cx="150" cy="116" rx="68" ry="18" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
        <line x1="150" y1="20" x2="82" y2="116" stroke="#6d28d9" stroke-width="2.2"/>
        <line x1="150" y1="20" x2="218" y2="116" stroke="#6d28d9" stroke-width="2.2"/>
        <line x1="150" y1="20" x2="150" y2="116" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
        <line x1="150" y1="116" x2="218" y2="116" stroke="#2563eb" stroke-width="2.2"/>
        <rect x="150" y="105" width="11" height="11" fill="none" stroke="#dc2626" stroke-width="1.6"/>
        <text x="158" y="70" font-size="11" font-weight="900" fill="#dc2626">${dim2}</text>
        <text x="184" y="111" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">${dim1}</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 300 150" class="pds-svg" role="img" aria-label="Pyramide">
      <polygon points="150,20 76,106 164,130 224,94" fill="#f0fdfa" stroke="#0f766e" stroke-width="2.2"/>
      <line x1="150" y1="20" x2="164" y2="130" stroke="#0f766e" stroke-width="2"/>
      <line x1="76" y1="106" x2="146" y2="78" stroke="#0f766e" stroke-width="1.4" stroke-dasharray="4,3"/>
      <line x1="146" y1="78" x2="224" y2="94" stroke="#0f766e" stroke-width="1.4" stroke-dasharray="4,3"/>
      <line x1="150" y1="20" x2="150" y2="102" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
      <text x="158" y="66" font-size="11" font-weight="900" fill="#dc2626">${dim2}</text>
      <text x="120" y="141" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f766e">${dim1}</text>
    </svg>`;
  }

  function svgGridPoint(px, py, qx, qy, lblP, lblQ, showArrow) {
    const toX = (x) => 160 + x * 24, toY = (y) => 92 - y * 16;
    let lines = '';
    for (let i = -5; i <= 5; i++) {
      lines += `<line x1="${toX(i)}" y1="12" x2="${toX(i)}" y2="172" stroke="${i === 0 ? '#1e293b' : '#cbd5e1'}" stroke-width="${i === 0 ? 1.8 : 0.8}"/>`;
      lines += `<line x1="40" y1="${toY(i)}" x2="280" y2="${toY(i)}" stroke="${i === 0 ? '#1e293b' : '#cbd5e1'}" stroke-width="${i === 0 ? 1.8 : 0.8}"/>`;
    }
    const arrow = (showArrow && qx !== null && qy !== null)
      ? `<line x1="${toX(px)}" y1="${toY(py)}" x2="${toX(qx)}" y2="${toY(qy)}" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,3"/>` : '';
    return `<svg viewBox="0 0 320 184" class="pds-svg" role="img" aria-label="Repère quadrillé">
      ${lines}${arrow}
      <text x="284" y="96" font-size="10" font-weight="900">x</text><text x="166" y="14" font-size="10" font-weight="900">y</text>
      <text x="184" y="104" font-size="9" font-weight="800" fill="#475569">1</text><text x="148" y="80" font-size="9" font-weight="800" fill="#475569">1</text>
      <circle cx="${toX(px)}" cy="${toY(py)}" r="5" fill="#2563eb"/>
      <text x="${toX(px) + 8}" y="${toY(py) - 6}" font-size="11" font-weight="900" fill="#1d4ed8">${lblP}(${px};${py})</text>
      ${qx !== null && qy !== null ? `<circle cx="${toX(qx)}" cy="${toY(qy)}" r="5" fill="#16a34a"/><text x="${toX(qx) + 8}" y="${toY(qy) - 6}" font-size="11" font-weight="900" fill="#15803d">${lblQ}</text>` : ''}
    </svg>`;
  }

  /* ========================================================================
   * 1. CHAPITRE 8 : STATISTIQUES (APPROFONDI ★★)
   *    5 parties • 10 sous-compétences • 4 sections cours • D.S. A/B (14 items / 20 pts)
   * ======================================================================== */
  DATA['statistiques'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Moyenne pondérée = somme(valeur × effectif) ÷ effectif total N. Médiane = valeur centrale de la série RANGÉE dans l’ordre croissant (partage en deux moitiés égales). Étendue = Max − Min. Diagramme circulaire : angle = (eff ÷ N) × 360°.',
    piege: '1) Ne JAMAIS chercher la médiane sans avoir RANGÉ les valeurs dans l’ordre croissant ! 2) Pour la moyenne pondérée, diviser par l’EFFECTIF TOTAL (pas par le nombre de colonnes !). 3) La moyenne est très sensible aux valeurs extrêmes, pas la médiane.',
    coursSections: [
      {
        title: '1. Moyenne simple & Moyenne pondérée',
        boxTitle: 'Formules',
        boxHtml: `• <strong>Moyenne simple :</strong> ${fr('Somme des valeurs', 'Nombre de valeurs N')}.<br>• <strong>Moyenne pondérée :</strong> ${fr('Somme des produits (valeur × effectif)', 'Effectif total N')}.`,
        seyesTitle: 'Exemple pondéré (Notes & Effectifs)',
        seyesLines: [
          'Notes : 10 (eff. 2), 14 (eff. 3), 16 (eff. 5) → Effectif total N = 2 + 3 + 5 = 10.',
          'Somme pondérée = 10×2 + 14×3 + 16×5 = 20 + 42 + 80 = 142.',
          'Moyenne = 142 ÷ 10 = 14,2.'
        ],
        counterEx: 'Calculer (10 + 14 + 16) ÷ 3 = 13,33 est FAUX car le 16 compte 5 fois alors que le 10 ne compte que 2 fois !',
        calcMethod: 'Sur Casio fx-92 Collège : menu <strong>Statistiques → 1-Variable</strong>, active la colonne <strong>Eff (Fréq)</strong>, saisis valeurs et effectifs puis <strong>OPTN → Calculs 1-Var</strong> (<code>x̄</code> = moyenne, <code>Med</code> = médiane).'
      },
      {
        title: '2. Médiane (Effectif impair, pair & en tableau)',
        boxTitle: 'Définition & Méthode de calcul',
        boxHtml: 'On range TOUJOURS les N valeurs dans l’<strong>ordre croissant</strong> :<br>• <strong>Si N est impair :</strong> la médiane est la valeur exacte du milieu, au rang <strong>(N + 1) ÷ 2</strong>.<br>• <strong>Si N est pair :</strong> on partage en deux groupes de N/2 valeurs ; la médiane est la <strong>demi-somme des deux valeurs centrales</strong> (rangs N/2 et N/2 + 1).',
        seyesTitle: 'Exemples',
        seyesLines: [
          'N = 7 : 8 ; 11 ; 12 ; [12] ; 14 ; 15 ; 19 → 4ᵉ valeur → Médiane = 12.',
          'N = 6 : 24 ; 25 ; [28 | 29] ; 30 ; 31 → (28 + 29) ÷ 2 = 28,5.'
        ],
        brevetModel: '<strong>Interprétation obligatoire au Brevet :</strong> « La médiane est 12. Cela signifie qu’au moins la moitié (50 %) des notes sont inférieures ou égales à 12, et qu’au moins la moitié sont supérieures ou égales à 12. »',
        remarques: ['Si on remplace la plus grande note (19) par un 20, la moyenne augmente mais la médiane ne change PAS !']
      },
      {
        title: '3. Étendue & Comparaison de deux séries',
        boxTitle: 'Indicateur de dispersion',
        boxHtml: '<strong>Étendue = Valeur maximale − Valeur minimale</strong>.<br>L’étendue mesure la dispersion : plus l’étendue est <strong>petite</strong>, plus les résultats sont <strong>homogènes / réguliers</strong>.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Série A : 11 ; 12 ; 12 ; 13 (moy. 12, étendue = 2 → très régulier).',
          'Série B : 4 ; 12 ; 12 ; 20 (moy. 12, étendue = 16 → très dispersé).'
        ]
      },
      {
        title: '4. Fréquences (%) & Diagramme circulaire (360°)',
        boxTitle: 'Formules de proportionnalité',
        boxHtml: `• <strong>Fréquence :</strong> ${fr('Effectif', 'Effectif total N')} (en % : × 100). La somme des fréquences vaut toujours <strong>1</strong> (ou <strong>100 %</strong>).<br>• <strong>Angle du secteur :</strong> <strong>${fr('Effectif', 'Effectif total N')} × 360°</strong> (car un disque complet mesure 360°).`,
        seyesTitle: 'Exemple',
        seyesLines: ['Sur 40 élèves, 12 font du surf → Fréquence = 12/40 = 0,30 = 30 % → Angle = 0,30 × 360° = 108°.'],
        trap: 'Ne pas confondre la fréquence en % (30 %) et l’angle en degrés (108°), ni multiplier par 180° (qui correspondrait à un demi-disque) !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Moyenne simple & pondérée',
        desc: 'Calculer une moyenne simple, une moyenne pondérée et retrouver une note manquante.',
        retenir: 'Moyenne pondérée = somme(valeur × effectif) ÷ effectif total N.',
        subSkills: [
          {
            id: 's1', label: '1. Moyenne pondérée (SVG)',
            gen: () => {
              const v1 = randInt(6, 10), v2 = v1 + randInt(2, 4), v3 = v2 + randInt(2, 4);
              const e1 = randInt(1, 3), e2 = randInt(2, 4), e3 = 10 - e1 - e2;
              const sumW = v1 * e1 + v2 * e2 + v3 * e3;
              const sc = { pairs: [{ val: v1, eff: e1 }, { val: v2, eff: e2 }, { val: v3, eff: e3 }], tot: 10, sum: sumW, avg: Math.round((sumW / 10) * 100) / 100 };
              const naive = Math.round((sc.pairs.reduce((s, p) => s + p.val, 0) / sc.pairs.length) * 10) / 10;
              return {
                enonce: 'Calcule la <strong>moyenne pondérée</strong> de cette série :',
                svg: svgStatBars(sc.pairs, 'Valeurs (en bas) • Effectifs (en haut)'),
                steps: [
                  { q: `Effectif total N (${sc.pairs.map(p => p.eff).join(' + ')}) :`, aide: 'Additionne tous les effectifs.', kind: 'num', ans: String(sc.tot), exp: `N = <strong>${sc.tot}</strong>.` },
                  { q: `Somme pondérée (${sc.pairs.map(p => `${p.val}×${p.eff}`).join(' + ')}) :`, aide: 'Multiplie chaque valeur par son effectif puis additionne.', kind: 'num', ans: String(sc.sum), exp: `Somme = <strong>${sc.sum}</strong>.` },
                  { q: `Moyenne = ${sc.sum} ÷ ${sc.tot} :`, aide: `Divise ${sc.sum} par ${sc.tot}.`, kind: 'num', ans: String(sc.avg), tol: 0.05, exp: `Moyenne = <strong>${fmtFr(sc.avg)}</strong>.` }
                ],
                finalQ: 'Moyenne pondérée :',
                finalKind: 'num', finalAns: String(sc.avg), finalTol: 0.05,
                finalTraps: [{ match: String(naive), msg: `⚠️ Tu as oublié les effectifs ! Il faut diviser la somme pondérée (${sc.sum}) par l’effectif total (${sc.tot}).` }],
                corrLines: [`Effectif total : N = ${sc.pairs.map(p => p.eff).join(' + ')} = ${sc.tot}.`, `Somme pondérée = ${sc.pairs.map(p => `${p.val}×${p.eff}`).join(' + ')} = ${sc.sum}.`, `Moyenne = ${sc.sum} ÷ ${sc.tot} = ${fmtFr(sc.avg)}.`],
                finalExp: `${sc.sum} ÷ ${sc.tot} = <strong>${fmtFr(sc.avg)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Retrouver une note manquante',
            retenir: 'Total visé = (Nombre de notes) × (Moyenne visée). Note manquante = Total visé − Total actuel.',
            gen: () => {
              const nM = pick([3, 4]), curA = randInt(10, 14), tgtA = curA + 1;
              const sc = { n: nM, curAvg: curA, target: tgtA, ans: (nM + 1) * tgtA - nM * curA };
              const curTot = sc.n * sc.curAvg, tgtTot = (sc.n + 1) * sc.target;
              return {
                enonce: `Un élève a <strong>${sc.curAvg} de moyenne</strong> sur ses <strong>${sc.n} premiers devoirs</strong>. Quelle note doit-il obtenir au <strong>${sc.n + 1}ᵉ devoir</strong> pour avoir exactement <strong>${sc.target} de moyenne</strong> ?`,
                steps: [
                  { q: `Quelle est la somme actuelle de ses ${sc.n} notes (${sc.n} × ${sc.curAvg}) ?`, aide: `Multiplie ${sc.n} par ${sc.curAvg}.`, kind: 'num', ans: String(curTot), exp: `Total actuel = <strong>${curTot}</strong>.` },
                  { q: `Quelle somme totale faut-il sur ${sc.n + 1} notes pour avoir ${sc.target} de moyenne (${sc.n + 1} × ${sc.target}) ?`, aide: `Multiplie ${sc.n + 1} par ${sc.target}.`, kind: 'num', ans: String(tgtTot), exp: `Total visé = <strong>${tgtTot}</strong>.` },
                  { q: `Déduis-en la note nécessaire (${tgtTot} − ${curTot}) :`, aide: `Soustrais ${curTot} à ${tgtTot}.`, kind: 'num', ans: String(sc.ans), exp: `Il lui faut <strong>${sc.ans} / 20</strong>.` }
                ],
                finalQ: `Note nécessaire au ${sc.n + 1}ᵉ devoir :`,
                finalKind: 'num', finalAns: String(sc.ans),
                corrLines: [`Somme actuelle sur ${sc.n} devoirs : ${sc.n} × ${sc.curAvg} = ${curTot}.`, `Somme visée sur ${sc.n + 1} devoirs : ${sc.n + 1} × ${sc.target} = ${tgtTot}.`, `Note nécessaire = ${tgtTot} − ${curTot} = ${sc.ans}.`],
                finalExp: `${tgtTot} − ${curTot} = <strong>${sc.ans}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Médiane (Impair & Pair)',
        desc: 'Trier puis déterminer la médiane (effectif impair ou pair) et l’interpréter.',
        retenir: 'Toujours trier dans l’ordre croissant ! Pair → moyenne des 2 valeurs du milieu.',
        subSkills: [
          {
            id: 's1', label: '1. Effectif impair',
            gen: () => {
              const nImp = pick([5, 7]);
              const rawImp = Array.from({ length: nImp }, () => randInt(5, 20));
              const sImp = rawImp.slice().sort((a, b) => a - b);
              const sc = { raw: rawImp, s: sImp, med: sImp[(nImp - 1) / 2] };
              return {
                enonce: `Série en désordre (N = ${sc.raw.length}, impair) : <strong>${sc.raw.join(' ; ')}</strong>. Détermine la <strong>médiane</strong>.`,
                steps: [
                  { q: `Range d’abord mentalement. Quel est le rang de la valeur centrale (N+1)÷2 ?`, aide: `(${sc.raw.length} + 1) ÷ 2.`, kind: 'num', ans: String((sc.raw.length + 1) / 2), exp: `Rang ${(sc.raw.length + 1) / 2} dans la série rangée : ${sc.s.join(' ≤ ')}.` },
                  { q: `Quelle est donc la médiane ?`, aide: `Lis la ${(sc.raw.length + 1) / 2}ᵉ valeur triée.`, kind: 'num', ans: String(sc.med), exp: `Médiane = <strong>${sc.med}</strong>.` }
                ],
                finalQ: 'Médiane :',
                finalKind: 'num', finalAns: String(sc.med),
                corrLines: [`On range les ${sc.raw.length} valeurs dans l’ordre croissant :`, sc.s.join(' ≤ '), `N = ${sc.raw.length} (impair) : la médiane est la ${(sc.raw.length + 1) / 2}ᵉ valeur, soit ${sc.med}.`],
                finalExp: `Série rangée : ${sc.s.join(' ≤ ')} → Médiane = <strong>${sc.med}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Effectif pair',
            gen: () => {
              const rawP = Array.from({ length: 6 }, () => randInt(7, 28));
              const sP = rawP.slice().sort((a, b) => a - b);
              const sc = { raw: rawP, s: sP, v1: sP[2], v2: sP[3], med: (sP[2] + sP[3]) / 2 };
              return {
                enonce: `Série de <strong>6 valeurs</strong> (N pair) : <strong>${sc.raw.join(' ; ')}</strong>. Détermine la <strong>médiane</strong>.`,
                steps: [
                  { q: `Série rangée : ${sc.s.join(' ≤ ')}. Quelle est la 3ᵉ valeur ?`, aide: 'Coupe en 3 à gauche et 3 à droite.', kind: 'num', ans: String(sc.v1), exp: `Les deux valeurs centrales sont <strong>${sc.v1}</strong> et <strong>${sc.v2}</strong>.` },
                  { q: `Calcule la demi-somme (${sc.v1} + ${sc.v2}) ÷ 2 :`, aide: `(${sc.v1} + ${sc.v2}) ÷ 2.`, kind: 'num', ans: String(sc.med), exp: `Médiane = <strong>${fmtFr(sc.med)}</strong>.` }
                ],
                finalQ: 'Médiane :',
                finalKind: 'num', finalAns: String(sc.med),
                corrLines: ['On range les 6 valeurs dans l’ordre croissant :', sc.s.join(' ≤ '), `N = 6 (pair) : moyenne des 3ᵉ et 4ᵉ valeurs (${sc.v1} et ${sc.v2}) :`, `Médiane = (${sc.v1} + ${sc.v2}) ÷ 2 = ${fmtFr(sc.med)}.`],
                finalExp: `(${sc.v1} + ${sc.v2}) ÷ 2 = <strong>${fmtFr(sc.med)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Médiane dans un tableau',
        desc: 'Trouver la médiane d’une série donnée par effectifs (effectifs cumulés).',
        retenir: 'Compter les rangs cumulés dans le tableau déjà trié pour localiser la valeur centrale.',
        subSkills: [
          {
            id: 's1', label: '1. Tableau d’effectifs',
            gen: () => {
              const tv1 = randInt(7, 10), tv2 = tv1 + randInt(2, 4), tv3 = tv2 + randInt(2, 4);
              const isOddT = Math.random() < 0.45;
              const sc = isOddT
                ? { pairs: [{ val: tv1, eff: 3 }, { val: tv2, eff: 4 }, { val: tv3, eff: 2 }], N: 9, r1: 5, r2: 5, v1: tv2, v2: tv2, med: tv2 }
                : { pairs: [{ val: tv1, eff: 2 }, { val: tv2, eff: 3 }, { val: tv3, eff: 5 }], N: 10, r1: 5, r2: 6, v1: tv2, v2: tv3, med: (tv2 + tv3) / 2 };
              return {
                enonce: `Détermine la <strong>médiane</strong> de cette série donnée par effectifs (déjà triée par notes croissantes) :`,
                svg: svgStatBars(sc.pairs, 'Notes (en bas) • Effectifs (en haut)'),
                steps: [
                  { q: `Quel est l’effectif total N ?`, aide: 'Additionne les effectifs.', kind: 'num', ans: String(sc.N), exp: `N = <strong>${sc.N}</strong>.` },
                  { q: sc.N % 2 === 0 ? `N = ${sc.N} est pair : on prend la moyenne entre la ${sc.r1}ᵉ valeur (${sc.v1}) et la ${sc.r2}ᵉ valeur (${sc.v2}). Que vaut la médiane ?` : `N = ${sc.N} est impair : quelle est la ${sc.r1}ᵉ valeur ?`, aide: `Cumule les effectifs colonne par colonne !`, kind: 'num', ans: String(sc.med), exp: `Médiane = <strong>${sc.med}</strong>.` }
                ],
                finalQ: 'Médiane de la série :',
                finalKind: 'num', finalAns: String(sc.med),
                corrLines: [`Effectif total : N = ${sc.N}.`, sc.N % 2 === 0 ? `N est pair : moyenne des valeurs de rangs ${sc.r1} (${sc.v1}) et ${sc.r2} (${sc.v2}) :` : `N est impair : la médiane est la valeur de rang ${sc.r1} :`, `Médiane = ${sc.med}.`],
                finalExp: `N = ${sc.N} → Médiane = <strong>${sc.med}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Étendue & Régularité',
        desc: 'Calculer Max − Min et comparer la dispersion de deux séries.',
        retenir: 'Étendue = Max − Min. Plus elle est petite, plus la série est régulière.',
        subSkills: [
          {
            id: 's1', label: '1. Étendue Max − Min',
            gen: () => {
              const vals = Array.from({ length: 6 }, () => randInt(5, 34));
              const mn = Math.min(...vals), mx = Math.max(...vals), et = mx - mn;
              return {
                enonce: `Calcule l’<strong>étendue</strong> de la série : <strong>${vals.join(' ; ')}</strong>.`,
                steps: [
                  { q: 'Valeur maximale (Max) ?', aide: 'Plus grand nombre.', kind: 'num', ans: String(mx), exp: `Max = ${mx}.` },
                  { q: 'Valeur minimale (Min) ?', aide: 'Plus petit nombre.', kind: 'num', ans: String(mn), exp: `Min = ${mn}.` },
                  { q: `Étendue (${mx} − ${mn}) :`, aide: 'Max − Min.', kind: 'num', ans: String(et), exp: `Étendue = <strong>${et}</strong>.` }
                ],
                finalQ: 'Étendue :',
                finalKind: 'num', finalAns: String(et),
                corrLines: [`Valeur maximale : Max = ${mx}  •  Valeur minimale : Min = ${mn}.`, `Étendue = Max − Min = ${mx} − ${mn} = ${et}.`],
                finalExp: `${mx} − ${mn} = <strong>${et}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Fréquences % & Angles 360°',
        desc: 'Passer de l’effectif à la fréquence (%) puis à l’angle du diagramme circulaire.',
        retenir: 'Fréquence % = (eff ÷ N) × 100 • Angle = (eff ÷ N) × 360°.',
        subSkills: [
          {
            id: 's1', label: '1. Fréquence & Angle 360°',
            gen: () => {
              const totA = pick([20, 40, 60, 80, 120]), pctA = pick([15, 20, 25, 30, 35, 40, 45, 50, 60, 75].filter(v => (totA * v) % 100 === 0 && (360 * v) % 100 === 0));
              const sc = { eff: (totA * pctA) / 100, tot: totA, pct: pctA, ang: (360 * pctA) / 100 };
              return {
                enonce: `Sur <strong>${sc.tot} élèves</strong>, <strong>${sc.eff}</strong> choisissent l’option sport. Calcule l’<strong>angle</strong> sur un diagramme circulaire (360°).`,
                steps: [
                  { q: `Fréquence en % : (${sc.eff} ÷ ${sc.tot}) × 100 :`, aide: `Calcule (${sc.eff} ÷ ${sc.tot}) × 100.`, kind: 'num', ans: String(sc.pct), unit: '%', exp: `<strong>${sc.pct} %</strong>.` },
                  { q: `Angle du secteur : (${sc.eff} ÷ ${sc.tot}) × 360° (en °) :`, aide: `Multiplie ${fmtFr(sc.pct / 100)} par 360°.`, kind: 'num', ans: String(sc.ang), unit: '°', exp: `Angle = <strong>${sc.ang}°</strong>.` }
                ],
                finalQ: 'Angle du secteur (en °) :',
                finalKind: 'num', finalAns: String(sc.ang), finalUnit: '°',
                finalTraps: [{ match: String(sc.pct), msg: `⚠️ ${sc.pct} est la fréquence en %, pas l’angle ! Multiplie par 360°.` }],
                corrLines: [`Fréquence = ${fr(sc.eff, sc.tot)} = ${fmtFr(sc.pct / 100)} = ${sc.pct} %.`, `Angle du secteur = ${fmtFr(sc.pct / 100)} × 360° = ${sc.ang}°.`],
                finalExp: `(${sc.eff} ÷ ${sc.tot}) × 360° = <strong>${sc.ang}°</strong>.`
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
            title: 'Exercice 1 • Série impaire complète (4,5 pts)', kind: 'multi',
            intro: 'Voici 7 notes d’un élève : 8 ; 12 ; 11 ; 15 ; 12 ; 14 ; 19. Rédige les calculs et l’interprétation sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Calcule la moyenne exacte :', pts: 1.5, kind: 'num', ans: '13', corr: '91 ÷ 7 = 13.' },
              { lbl: 'b)', q: 'Détermine la médiane (pense à ranger !) :', pts: 1.5, kind: 'num', ans: '12', corr: '8 ; 11 ; 12 ; 12 ; 14 ; 15 ; 19 → 12.' },
              { lbl: 'c)', q: 'Calcule l’étendue :', pts: 1.5, kind: 'num', ans: '11', corr: '19 − 8 = 11.' }
            ]
          },
          {
            title: 'Exercice 2 • Série paire de températures (3,5 pts)', kind: 'multi',
            intro: 'Températures relevées (°C) : 28 ; 24 ; 31 ; 25 ; 29 ; 30.',
            items: [
              { lbl: 'a)', q: 'Détermine la médiane (en °C) :', pts: 2, kind: 'num', ans: '28.5', unit: '°C', corr: '24 ; 25 ; 28 ; 29 ; 30 ; 31 → (28+29)÷2 = 28,5 °C.' },
              { lbl: 'b)', q: 'Calcule l’étendue (en °C) :', pts: 1.5, kind: 'num', ans: '7', unit: '°C', corr: '31 − 24 = 7 °C.' }
            ]
          },
          {
            title: 'Exercice 3 • Moyenne & Médiane pondérées (5 pts)', kind: 'multi',
            intro: 'Tableau d’effectifs : note 10 (eff. 2) • note 14 (eff. 3) • note 16 (eff. 5).',
            items: [
              { lbl: 'a)', q: 'Quel est l’effectif total N ?', pts: 1, kind: 'num', ans: '10', corr: '2 + 3 + 5 = 10.' },
              { lbl: 'b)', q: 'Calcule la moyenne pondérée :', pts: 2, kind: 'num', ans: '14.2', corr: '(20 + 42 + 80) ÷ 10 = 14,2.' },
              { lbl: 'c)', q: 'Détermine la médiane de cette série pondérée :', pts: 2, kind: 'num', ans: '15', corr: '5ᵉ valeur = 14 et 6ᵉ valeur = 16 → (14+16)÷2 = 15.' }
            ]
          },
          {
            title: 'Exercice 4 • Fréquences & Diagramme circulaire (4 pts)', kind: 'multi',
            intro: 'Enquête sur 40 élèves : 12 font du surf, 10 du basket, 18 d’autres sports.',
            items: [
              { lbl: 'a)', q: 'Fréquence en % des élèves faisant du surf :', pts: 1, kind: 'num', ans: '30', unit: '%', corr: '(12 ÷ 40) × 100 = 30 %.' },
              { lbl: 'b)', q: 'Angle (en °) du secteur « Surf » sur un diagramme circulaire :', pts: 1.5, kind: 'num', ans: '108', unit: '°', corr: '0,30 × 360° = 108°.' },
              { lbl: 'c)', q: 'Angle (en °) du secteur « Basket » :', pts: 1.5, kind: 'num', ans: '90', unit: '°', corr: '(10 ÷ 40) × 360° = 90°.' }
            ]
          },
          {
            title: 'Exercice 5 • Sens critique (3 pts)', kind: 'multi',
            intro: 'Réponds par Vrai ou Faux.',
            items: [
              { lbl: 'a)', q: 'Dans une série, au moins la moitié des valeurs sont supérieures ou égales à la médiane.', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai (définition de la médiane).' },
              { lbl: 'b)', q: 'Deux séries ayant la même moyenne ont toujours la même étendue.', pts: 1.5, kind: 'vf', ans: 'faux', corr: 'Faux : l’étendue mesure la dispersion, indépendamment de la moyenne.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis statistiques :',
          items: [
            { lbl: '1.', q: 'Maya a 13 de moyenne sur 4 devoirs. Quelle note doit-elle obtenir au 5ᵉ devoir pour passer à 14 de moyenne ?', ans: '18', unit: '', corr: '5×14 − 4×13 = 70 − 52 = 18.' },
            { lbl: '2.', q: 'Dans une série de 5 notes (8 ; 10 ; 12 ; 14 ; 16), on remplace le 16 par 20. Quelle est la NOUVELLE médiane ?', ans: '12', unit: '', corr: 'La médiane reste 12 (insensible à une valeur extrême !).' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Série impaire complète (4,5 pts)', kind: 'multi',
            intro: 'Notes : 9 ; 13 ; 10 ; 16 ; 11 ; 15 ; 17.',
            items: [
              { lbl: 'a)', q: 'Calcule la moyenne exacte :', pts: 1.5, kind: 'num', ans: '13', corr: '91 ÷ 7 = 13.' },
              { lbl: 'b)', q: 'Détermine la médiane :', pts: 1.5, kind: 'num', ans: '13', corr: '9 ; 10 ; 11 ; 13 ; 15 ; 16 ; 17 → 13.' },
              { lbl: 'c)', q: 'Calcule l’étendue :', pts: 1.5, kind: 'num', ans: '8', corr: '17 − 9 = 8.' }
            ]
          },
          {
            title: 'Exercice 2 • Série paire de temps (3,5 pts)', kind: 'multi',
            intro: 'Temps de course (en s) : 18 ; 12 ; 15 ; 21 ; 14 ; 19.',
            items: [
              { lbl: 'a)', q: 'Détermine la médiane (en s) :', pts: 2, kind: 'num', ans: '16.5', unit: 's', corr: '12 ; 14 ; 15 ; 18 ; 19 ; 21 → (15+18)÷2 = 16,5 s.' },
              { lbl: 'b)', q: 'Calcule l’étendue (en s) :', pts: 1.5, kind: 'num', ans: '9', unit: 's', corr: '21 − 12 = 9 s.' }
            ]
          },
          {
            title: 'Exercice 3 • Série pondérée (5 pts)', kind: 'multi',
            intro: 'Tableau : note 8 (eff. 2) • note 12 (eff. 3) • note 14 (eff. 5).',
            items: [
              { lbl: 'a)', q: 'Quel est l’effectif total N ?', pts: 1, kind: 'num', ans: '10', corr: '2 + 3 + 5 = 10.' },
              { lbl: 'b)', q: 'Calcule la moyenne pondérée :', pts: 2, kind: 'num', ans: '12.2', corr: '(16 + 36 + 70) ÷ 10 = 12,2.' },
              { lbl: 'c)', q: 'Détermine la médiane de cette série :', pts: 2, kind: 'num', ans: '13', corr: '5ᵉ = 12, 6ᵉ = 14 → 13.' }
            ]
          },
          {
            title: 'Exercice 4 • Fréquences & Diagramme circulaire (4 pts)', kind: 'multi',
            intro: 'Sur 60 élèves : 15 font de la musique, 9 du théâtre, 36 du sport.',
            items: [
              { lbl: 'a)', q: 'Fréquence en % du club Musique :', pts: 1, kind: 'num', ans: '25', unit: '%', corr: '(15 ÷ 60) × 100 = 25 %.' },
              { lbl: 'b)', q: 'Angle (en °) du secteur « Musique » :', pts: 1.5, kind: 'num', ans: '90', unit: '°', corr: '0,25 × 360° = 90°.' },
              { lbl: 'c)', q: 'Angle (en °) du secteur « Théâtre » :', pts: 1.5, kind: 'num', ans: '54', unit: '°', corr: '(9 ÷ 60) × 360° = 54°.' }
            ]
          },
          {
            title: 'Exercice 5 • Sens critique (3 pts)', kind: 'multi',
            intro: 'Vrai ou Faux.',
            items: [
              { lbl: 'a)', q: 'La somme des fréquences de toutes les catégories d’un tableau vaut toujours 100 %.', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai.' },
              { lbl: 'b)', q: 'Une petite étendue indique des valeurs très regroupées (régulières).', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis :',
          items: [
            { lbl: '1.', q: 'Sur 3 contrôles, Léo a eu 10 et 16 aux deux premiers et sa moyenne est 14. Quelle était sa 3ᵉ note ?', ans: '16', unit: '', corr: '3×14 − (10+16) = 42 − 26 = 16.' },
            { lbl: '2.', q: 'La somme des angles de tous les secteurs d’un diagramme circulaire vaut combien de degrés ?', ans: '360', unit: '°', corr: '360°.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 2. CHAPITRE 9 : PROBABILITÉS (APPROFONDI ★★)
   *    5 parties • 10 sous-compétences • 4 sections cours • D.S. A/B (14 items / 20 pts)
   * ======================================================================== */
  DATA['probabilites'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Une probabilité est toujours comprise entre 0 (impossible) et 1 (certain). Équiprobabilité : p(A) = issues favorables ÷ issues totales. Événement contraire : p(non A) = 1 − p(A). Deux épreuves : n₁ × n₂ issues.',
    piege: '1) Une probabilité ne dépasse JAMAIS 1 et n’est JAMAIS négative ! 2) Avec 2 dés à 6 faces, il y a 6 × 6 = 36 issues (pas 12 !). 3) Ne pas confondre « A ET B » (les deux conditions ensemble) et « A OU B ».',
    coursSections: [
      {
        title: '1. Vocabulaire & Formule d’équiprobabilité',
        domain: 'Pour tout événement A : <strong>0 ≤ p(A) ≤ 1</strong> (ou entre 0 % et 100 %).',
        boxTitle: 'Formule & Cas particuliers',
        boxHtml: `En situation d’<strong>équiprobabilité</strong> (boules indiscernables, dé équilibré) :<br><strong style="font-size:1.05em;">p(A) = ${fr('Nombre d’issues favorables à A', 'Nombre total d’issues')}</strong><br>• Événement <strong>impossible</strong> : p = <strong>0</strong> &nbsp;•&nbsp; Événement <strong>certain</strong> : p = <strong>1</strong>.`,
        seyesTitle: 'Exemple',
        seyesLines: [
          `Urne : 3 rouges, 5 bleues, 2 vertes → Total = 10 boules.`,
          `p(Rouge) = ${fr(3, 10)} = 0,3 = 30 %   •   p(Jaune) = 0 (impossible).`
        ],
        counterEx: 'Trouver p(A) = 1,2 ou p(A) = 7/5 est forcément FAUX car 1,2 > 1 !'
      },
      {
        title: '2. Événement contraire, Réunion (OU) & Intersection (ET)',
        boxTitle: 'Propriétés',
        boxHtml: '• <strong>Contraire (non A) :</strong> <strong>p(non A) = 1 − p(A)</strong> (la somme des probabilités de toutes les issues vaut 1).<br>• <strong>Incompatibles (« A ou B ») :</strong> si A et B ne peuvent pas arriver en même temps, <strong>p(A ou B) = p(A) + p(B)</strong>.<br>• <strong>« A et B » :</strong> issues qui vérifient les DEUX critères simultanément.',
        seyesTitle: 'Exemples',
        seyesLines: [
          'p(Rouge) = 3/10 et p(Verte) = 2/10 → p(Rouge OU Verte) = 5/10 = 1/2.',
          'p(non Bleue) = 1 − 5/10 = 5/10 = 0,5.'
        ]
      },
      {
        title: '3. Expériences à deux épreuves (Tableau à double entrée / Arbre)',
        boxTitle: 'Dénombrement des couples',
        boxHtml: 'Lorsqu’on réalise deux épreuves successives (n₁ issues puis n₂ issues), un <strong>tableau à double entrée</strong> (ou un arbre) compte exactement <strong>n₁ × n₂ couples équiprobables</strong>.',
        seyesTitle: 'Exemples classiques Brevet',
        seyesLines: [
          `1 pièce (2) + 1 dé (6) → 2 × 6 = 12 couples → p(Pile et pair) = ${fr(3, 12)} = ${fr(1, 4)}.`,
          `2 dés à 6 faces → 6 × 6 = 36 couples → p(Double) = ${fr(6, 36)} = ${fr(1, 6)} ; p(Somme = 7) = ${fr(6, 36)} = ${fr(1, 6)}.`
        ],
        counterEx: 'Pour 2 dés, la somme 7 (6 façons) est 6 fois plus probable que la somme 12 (1 seule façon : 6+6) : les sommes ne sont PAS équiprobables !'
      },
      {
        title: '4. Lien entre Fréquence observée et Probabilité',
        boxTitle: 'Loi des grands nombres (Stabilisation)',
        boxHtml: 'Lorsqu’on répète une expérience aléatoire un <strong>très grand nombre de fois</strong>, la fréquence d’apparition observée d’un événement se <strong>stabilise autour de sa probabilité théorique</strong>.',
        remarques: ['Sur 10 lancers de pièce, on peut obtenir 7 Piles et 3 Faces (fluctuation) ; sur 10 000 lancers, la fréquence est très proche de 0,5.']
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Tirage simple (Urne SVG)',
        desc: 'Calculer une probabilité simple et retrouver un effectif inconnu.',
        retenir: 'p(A) = favorables ÷ total • Effectif = p(A) × Total.',
        subSkills: [
          {
            id: 's1', label: '1. Probabilité dans une urne',
            gen: () => {
              const r = randInt(2, 6), b = randInt(2, 6), v = randInt(1, 5);
              const tot = r + b + v;
              const ask = pick([{ lbl: 'rouge', n: r }, { lbl: 'bleue', n: b }, { lbl: 'verte', n: v }]);
              const simp = frPlain(ask.n, tot), dec = String(Math.round((ask.n / tot) * 1000) / 1000);
              return {
                enonce: `On tire 1 boule au hasard dans cette urne. Quelle est <strong>p(${ask.lbl})</strong> (forme <strong>a/b</strong>) ?`,
                svg: svgUrn([{ fill: '#ef4444', n: r, label: 'R' }, { fill: '#3b82f6', n: b, label: 'B' }, { fill: '#22c55e', n: v, label: 'V' }]),
                steps: [
                  { q: `Nombre total de boules (${r} + ${b} + ${v}) :`, aide: 'Additionne toutes les couleurs.', kind: 'num', ans: String(tot), exp: `Total = <strong>${tot} boules</strong>.` },
                  { q: `Probabilité irréductible p(${ask.lbl}) (a/b) :`, aide: `${ask.n}/${tot} à simplifier si possible.`, kind: 'num', ans: [simp, dec], exp: `<strong>${frSimp(ask.n, tot)}</strong>.` }
                ],
                finalQ: `p(${ask.lbl}) (a/b) :`,
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [`Nombre total de boules : ${r} + ${b} + ${v} = ${tot}.`, `Équiprobabilité : p(${ask.lbl}) = ${fr(ask.n, tot)} = ${frSimp(ask.n, tot)}.`],
                finalExp: `${ask.n}/${tot} = <strong>${frSimp(ask.n, tot)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Retrouver un effectif',
            gen: () => {
              const totB = pick([20, 40, 50, 60, 80, 100]);
              const pc1 = randInt(2, 4) * 10, pc2 = randInt(2, 4) * 10, pc3 = 100 - pc1 - pc2;
              const sc = { tot: totB, p1: pc1 / 100, p2: pc2 / 100, p3: pc3 / 100, ans: Math.round((totB * pc3) / 100) };
              return {
                enonce: `Un sac contient <strong>${sc.tot} bonbons</strong> : fraise (p = ${fmtFr(sc.p1)}), citron (p = ${fmtFr(sc.p2)}) et menthe (le reste). Combien y a-t-il de bonbons à la <strong>menthe</strong> ?`,
                steps: [
                  { q: `Calcule d’abord p(menthe) = 1 − (${fmtFr(sc.p1)} + ${fmtFr(sc.p2)}) :`, aide: 'La somme des probabilités vaut 1.', kind: 'num', ans: String(sc.p3), exp: `p(menthe) = <strong>${fmtFr(sc.p3)}</strong>.` },
                  { q: `Multiplie par le total (${fmtFr(sc.p3)} × ${sc.tot}) :`, aide: `Calcule ${fmtFr(sc.p3)} × ${sc.tot}.`, kind: 'num', ans: String(sc.ans), unit: 'bonbons', exp: `<strong>${sc.ans} bonbons</strong>.` }
                ],
                finalQ: 'Nombre de bonbons à la menthe :',
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: 'bonbons',
                corrLines: [`La somme des probabilités vaut 1 :`, `p(menthe) = 1 − (${fmtFr(sc.p1)} + ${fmtFr(sc.p2)}) = ${fmtFr(sc.p3)}.`, `Effectif = ${fmtFr(sc.p3)} × ${sc.tot} = ${sc.ans} bonbons.`],
                finalExp: `p(menthe) = ${fmtFr(sc.p3)} → ${fmtFr(sc.p3)} × ${sc.tot} = <strong>${sc.ans} bonbons</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Événement contraire 1 − p(A)',
        desc: 'Calculer p(non A) en décimal, en % ou en fraction.',
        retenir: 'p(non A) = 1 − p(A) (ou 100 % − p(A)).',
        subSkills: [
          {
            id: 's1', label: '1. En décimal ou %',
            gen: () => {
              const p = randInt(12, 88) / 100, ans = Math.round((1 - p) * 100) / 100;
              return {
                enonce: `La probabilité d’un événement A est <strong>p(A) = ${fmtFr(p)}</strong>. Calcule <strong>p(non A)</strong>.`,
                steps: [
                  { q: '1) Quelle formule relie un événement A et son contraire (non A) ?', aide: 'La somme des probabilités d’un événement et de son contraire vaut toujours 1.', kind: 'select', choices: ['p(non A) = 1 − p(A)', 'p(non A) = 1 + p(A)', 'p(non A) = 1 ÷ p(A)'], ans: 'p(non A) = 1 − p(A)', exp: 'p(non A) = 1 − p(A).' },
                  { q: `2) Calcule 1 − ${fmtFr(p)} :`, aide: `Complément à 1 de ${fmtFr(p)}.`, kind: 'num', ans: String(ans), displayAns: fmtFr(ans), exp: `p(non A) = <strong>${fmtFr(ans)}</strong>.` }
                ],
                finalQ: 'p(non A) :',
                finalKind: 'num', finalAns: String(ans),
                corrLines: ['Propriété de l’événement contraire :', `p(non A) = 1 − p(A) = 1 − ${fmtFr(p)} = ${fmtFr(ans)}.`],
                finalExp: `1 − ${fmtFr(p)} = <strong>${fmtFr(ans)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. En fraction',
            gen: () => {
              const fd = randInt(5, 15), fn = randInt(1, fd - 1); const sc = { n: fn, d: fd };
              const rn = sc.d - sc.n, ans = frPlain(rn, sc.d);
              return {
                enonce: `On sait que <strong>p(A) = ${fr(sc.n, sc.d)}</strong>. Donne <strong>p(non A)</strong> sous forme de fraction irréductible <strong>a/b</strong>.`,
                steps: [
                  { q: `1) Pour soustraire ${sc.n}/${sc.d} à 1, comment écris-tu 1 sous forme de fraction sur ${sc.d} ? (numérateur)`, aide: `1 = ${sc.d}/${sc.d}.`, kind: 'num', ans: String(sc.d), exp: `1 = ${fr(sc.d, sc.d)}.` },
                  { q: `2) Calcule ${fr(sc.d, sc.d)} − ${fr(sc.n, sc.d)} (forme irréductible a/b) :`, aide: `(${sc.d} − ${sc.n}) / ${sc.d}.`, kind: 'num', ans, displayAns: ans, exp: `p(non A) = <strong>${frSimp(rn, sc.d)}</strong>.` }
                ],
                finalQ: 'p(non A) (a/b) :',
                finalKind: 'num', finalAns: ans,
                corrLines: [`p(non A) = 1 − ${fr(sc.n, sc.d)} = ${fr(sc.d, sc.d)} − ${fr(sc.n, sc.d)} = ${frSimp(rn, sc.d)}.`],
                finalExp: `${fr(sc.d, sc.d)} − ${fr(sc.n, sc.d)} = <strong>${frSimp(rn, sc.d)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 1, title: '3. « A et B » vs « A ou B »',
        desc: 'Dénombrer précisément les issues sur cartes ou dé.',
        retenir: 'ET = les 2 conditions en même temps • OU = au moins l’une des deux.',
        subSkills: [
          {
            id: 's1', label: '1. Cartes numérotées',
            gen: () => {
              const sc = pick([
                { maxN: 12, cond: '<strong>pair ET supérieur à 6</strong>', favs: [8, 10, 12] },
                { maxN: 12, cond: '<strong>multiple de 3</strong>', favs: [3, 6, 9, 12] },
                { maxN: 10, cond: '<strong>impair ET ≤ 5</strong>', favs: [1, 3, 5] },
                { maxN: 10, cond: '<strong>nombre premier</strong>', favs: [2, 3, 5, 7] }
              ]);
              const simp = frPlain(sc.favs.length, sc.maxN), dec = String(Math.round((sc.favs.length / sc.maxN) * 1000) / 1000);
              return {
                enonce: `On tire une carte numérotée de <strong>1 à ${sc.maxN}</strong>. Probabilité d’obtenir un nombre ${sc.cond} ?`,
                steps: [
                  { q: `Écris la liste des issues favorables entre 1 et ${sc.maxN} (séparées par ; ) :`, aide: 'Vérifie chaque entier de 1 à ' + sc.maxN + '.', kind: 'list', ans: sc.favs, exp: `{${sc.favs.join(' ; ')}} → <strong>${sc.favs.length} issues</strong>.` },
                  { q: 'Donne la probabilité irréductible (a/b) :', aide: `${sc.favs.length}/${sc.maxN}.`, kind: 'num', ans: [simp, dec], exp: `<strong>${frSimp(sc.favs.length, sc.maxN)}</strong>.` }
                ],
                finalQ: 'Probabilité (a/b) :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [`Issues favorables : {${sc.favs.join(' ; ')}} (${sc.favs.length} issues sur ${sc.maxN}).`, `Probabilité = ${fr(sc.favs.length, sc.maxN)} = ${frSimp(sc.favs.length, sc.maxN)}.`],
                finalExp: `{${sc.favs.join(' ; ')}} → ${sc.favs.length}/${sc.maxN} = <strong>${frSimp(sc.favs.length, sc.maxN)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Deux épreuves (Tableau)',
        desc: 'Pièces, pièce + dé et deux dés à 6 faces (36 issues).',
        retenir: 'Total des couples = n₁ × n₂ (2 dés → 36 couples !).',
        subSkills: [
          {
            id: 's1', label: '1. Pièce(s) & Dé',
            gen: () => {
              const sc = pick([
                { q: 'On lance <strong>une pièce et un dé à 6 faces</strong>. Probabilité d’obtenir <strong>Pile ET un nombre pair</strong> (a/b) ?', tot: 12, fav: 3, expFav: '(P;2), (P;4), (P;6)' },
                { q: 'On lance <strong>deux pièces équilibrées</strong>. Probabilité d’obtenir <strong>1 Pile et 1 Face</strong> (a/b) ?', tot: 4, fav: 2, expFav: '(P;F), (F;P)' },
                { q: 'On lance <strong>deux dés à 6 faces</strong>. Probabilité d’obtenir un <strong>double</strong> (a/b) ?', tot: 36, fav: 6, expFav: '(1;1) à (6;6)' },
                { q: 'On lance <strong>deux dés à 6 faces</strong>. Probabilité que la <strong>somme vaille 7</strong> (a/b) ?', tot: 36, fav: 6, expFav: '(1;6),(2;5),(3;4),(4;3),(5;2),(6;1)' }
              ]);
              const simp = frPlain(sc.fav, sc.tot), dec = String(Math.round((sc.fav / sc.tot) * 1000) / 1000);
              return {
                enonce: sc.q,
                steps: [
                  { q: 'Combien y a-t-il de couples possibles au total ?', aide: 'Multiplie le nombre d’issues de la 1ʳᵉ épreuve par celui de la 2ᵉ.', kind: 'num', ans: String(sc.tot), exp: `Total = <strong>${sc.tot} couples</strong>.` },
                  { q: 'Combien de couples sont favorables ?', aide: 'Compte les couples qui réalisent l’événement.', kind: 'num', ans: String(sc.fav), exp: `${sc.expFav} → <strong>${sc.fav} cas</strong>.` },
                  { q: 'Probabilité irréductible (a/b) :', aide: `${sc.fav}/${sc.tot} simplifié.`, kind: 'num', ans: [simp, dec], exp: `<strong>${frSimp(sc.fav, sc.tot)}</strong>.` }
                ],
                finalQ: 'Probabilité (a/b) :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [`Nombre total de couples équiprobables : ${sc.tot}.`, `Couples favorables : ${sc.expFav} (${sc.fav} cas).`, `Probabilité = ${fr(sc.fav, sc.tot)} = ${frSimp(sc.fav, sc.tot)}.`],
                finalExp: `${sc.fav}/${sc.tot} = <strong>${frSimp(sc.fav, sc.tot)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Fréquence vs Probabilité',
        desc: 'Comprendre la stabilisation (grands nombres) et repérer les idées fausses.',
        retenir: 'Le hasard n’a PAS de mémoire ! Plus N est grand, plus la fréquence se rapproche de p.',
        subSkills: [
          {
            id: 's1', label: '1. Idées fausses & Grands nombres',
            gen: () => {
              const it = pick([
                { q: 'On vient d’obtenir 5 fois Pile d’affilée avec une pièce équilibrée. Au 6ᵉ lancer, Face a-t-il PLUS de chances de sortir que Pile ?', ans: 'Non', why: 'Non ! La pièce n’a pas de mémoire : p(Face) reste exactement 1/2.' },
                { q: 'Si on lance un dé équilibré 10 000 fois, la fréquence du 6 sera-t-elle très proche de 1/6 ?', ans: 'Oui', why: 'Oui : c’est la loi des grands nombres (stabilisation autour de la probabilité).' },
                { q: 'Peut-on obtenir une probabilité égale à 1,15 ?', ans: 'Non', why: 'Non : une probabilité est toujours comprise entre 0 et 1.' }
              ]);
              return {
                enonce: `<strong>${it.q}</strong>`,
                steps: [
                  { q: '1) Quelle règle fondamentale du cours s’applique ici ?', aide: 'Rappel : le hasard n’a pas de mémoire, 0 ≤ p ≤ 1, et la fréquence se stabilise pour un très grand nombre d’essais.', kind: 'select', choices: ['0 ≤ p ≤ 1 • Pas de mémoire • Loi des grands nombres', 'Les tirages passés influencent le tirage suivant'], ans: '0 ≤ p ≤ 1 • Pas de mémoire • Loi des grands nombres', exp: 'Une probabilité est toujours entre 0 et 1, les tirages indépendants n’ont pas de mémoire, et la fréquence se stabilise autour de p quand N est très grand.' },
                  { q: '2) Conclus : Oui ou Non ?', aide: 'Applique ce principe à la situation.', kind: 'select', choices: ['Oui', 'Non'], ans: it.ans, exp: it.why }
                ],
                finalQ: 'Oui ou Non ?',
                finalKind: 'select', finalChoices: ['Oui', 'Non'], finalAns: it.ans,
                corrLines: [`Réponse : ${it.ans}.`, it.why],
                finalExp: it.why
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
            title: 'Exercice 1 • Tirage dans une urne (4,5 pts)', kind: 'multi',
            intro: 'Une urne contient 3 boules rouges, 5 bleues et 2 vertes, indiscernables au toucher.',
            items: [
              { lbl: 'a)', q: 'Donne p(Rouge) (décimal ou a/b) :', pts: 1.5, kind: 'num', ans: ['0.3', '3/10'], corr: '3 / 10 = 0,3.' },
              { lbl: 'b)', q: 'Donne p(non Bleue) (décimal ou a/b) :', pts: 1.5, kind: 'num', ans: ['0.5', '1/2'], corr: '1 − 5/10 = 1/2 = 0,5.' },
              { lbl: 'c)', q: 'Donne p(Rouge OU Verte) (décimal ou a/b) :', pts: 1.5, kind: 'num', ans: ['0.5', '1/2'], corr: '(3 + 2) / 10 = 1/2 = 0,5.' }
            ]
          },
          {
            title: 'Exercice 2 • Vrai ou Faux — Règles de probabilité (3 pts)', kind: 'multi',
            intro: 'Justifie sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Une probabilité peut valoir 1,2.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : toujours ≤ 1.' },
              { lbl: 'b)', q: 'Après 4 Piles de suite, une pièce équilibrée a toujours 1 chance sur 2 de faire Face.', pts: 1, kind: 'vf', ans: 'vrai', corr: 'Vrai : le hasard n’a pas de mémoire.' },
              { lbl: 'c)', q: 'Un événement impossible a pour probabilité 0.', pts: 1, kind: 'vf', ans: 'vrai', corr: 'Vrai.' }
            ]
          },
          {
            title: 'Exercice 3 • Cartes numérotées de 1 à 12 (4 pts)', kind: 'multi',
            intro: 'On tire au hasard une carte parmi 12 cartes numérotées de 1 à 12.',
            items: [
              { lbl: 'a)', q: 'p(multiple de 3) (forme irréductible a/b) :', pts: 2, kind: 'num', ans: '1/3', corr: '{3;6;9;12} → 4/12 = 1/3.' },
              { lbl: 'b)', q: 'p(nombre pair ET supérieur à 6) (forme irréductible a/b) :', pts: 2, kind: 'num', ans: ['1/4', '0.25'], corr: '{8;10;12} → 3/12 = 1/4.' }
            ]
          },
          {
            title: 'Exercice 4 • Deux épreuves — 1 pièce et 1 dé (4 pts)', kind: 'multi',
            intro: 'On lance une pièce équilibrée puis un dé à 6 faces.',
            items: [
              { lbl: 'a)', q: 'Combien de couples possibles y a-t-il au total ?', pts: 1.5, kind: 'num', ans: '12', corr: '2 × 6 = 12 couples.' },
              { lbl: 'b)', q: 'Calcule p(Pile ET nombre pair) (forme a/b ou décimale) :', pts: 2.5, kind: 'num', ans: ['1/4', '0.25'], corr: '(P;2),(P;4),(P;6) → 3/12 = 1/4 = 0,25.' }
            ]
          },
          {
            title: 'Exercice 5 • Deux dés à 6 faces (4,5 pts)', kind: 'multi',
            intro: 'On lance deux dés équilibrés à 6 faces (36 couples équiprobables).',
            items: [
              { lbl: 'a)', q: 'Calcule p(obtenir un double) (forme irréductible a/b) :', pts: 2, kind: 'num', ans: '1/6', corr: '6 / 36 = 1/6.' },
              { lbl: 'b)', q: 'Calcule p(somme égale à 12) (forme a/b) :', pts: 2.5, kind: 'num', ans: '1/36', corr: 'Un seul couple (6 ; 6) → 1/36.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis de probabilités :',
          items: [
            { lbl: '1.', q: 'Dans un sac de 20 bonbons, p(fraise) = 0,35 et p(citron) = 0,40 ; les autres sont à la menthe. Combien y a-t-il de bonbons à la menthe ?', ans: '5', unit: 'bonbons', corr: 'p(menthe) = 0,25 → 0,25 × 20 = 5.' },
            { lbl: '2.', q: 'Avec 2 dés à 6 faces, quelle est p(somme = 7) (forme a/b) ?', ans: '1/6', unit: '', corr: '6 couples sur 36 → 1/6.' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Tirage dans une urne (4,5 pts)', kind: 'multi',
            intro: 'Urne de 20 boules : 4 jaunes, 6 noires et 10 blanches.',
            items: [
              { lbl: 'a)', q: 'p(Jaune) (décimal ou a/b) :', pts: 1.5, kind: 'num', ans: ['0.2', '1/5'], corr: '4/20 = 1/5 = 0,2.' },
              { lbl: 'b)', q: 'p(Jaune OU Noire) (décimal ou a/b) :', pts: 1.5, kind: 'num', ans: ['0.5', '1/2'], corr: '(4+6)/20 = 0,5.' },
              { lbl: 'c)', q: 'p(non Noire) (décimal ou a/b) :', pts: 1.5, kind: 'num', ans: ['0.7', '7/10'], corr: '14/20 = 7/10 = 0,7.' }
            ]
          },
          {
            title: 'Exercice 2 • Vrai ou Faux & Contraire (3 pts)', kind: 'multi',
            intro: 'Justifie sur feuille.',
            items: [
              { lbl: 'a)', q: 'Si p(pluie) = 28 %, alors p(pas de pluie) en % vaut :', pts: 1.5, kind: 'num', ans: '72', unit: '%', corr: '100 − 28 = 72 %.' },
              { lbl: 'b)', q: 'Avec un dé classique (1 à 6), l’événement « obtenir un nombre < 7 » a pour probabilité 1.', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai : événement certain (6/6 = 1).' }
            ]
          },
          {
            title: 'Exercice 3 • Jetons numérotés de 1 à 10 (4 pts)', kind: 'multi',
            intro: 'On tire un jeton au hasard parmi 1 à 10.',
            items: [
              { lbl: 'a)', q: 'p(nombre premier : 2, 3, 5 ou 7) en décimal ou a/b :', pts: 2, kind: 'num', ans: ['0.4', '2/5'], corr: '4/10 = 2/5 = 0,4.' },
              { lbl: 'b)', q: 'p(nombre impair ET ≤ 5) en décimal ou a/b :', pts: 2, kind: 'num', ans: ['0.3', '3/10'], corr: '{1;3;5} → 3/10 = 0,3.' }
            ]
          },
          {
            title: 'Exercice 4 • Deux pièces équilibrées (4 pts)', kind: 'multi',
            intro: 'On lance deux pièces équilibrées.',
            items: [
              { lbl: 'a)', q: 'p(obtenir 1 Pile et 1 Face) (a/b ou décimal) :', pts: 2, kind: 'num', ans: ['0.5', '1/2'], corr: '(P;F) et (F;P) → 2/4 = 0,5.' },
              { lbl: 'b)', q: 'p(obtenir 2 Faces) (a/b ou décimal) :', pts: 2, kind: 'num', ans: ['0.25', '1/4'], corr: '(F;F) → 1/4 = 0,25.' }
            ]
          },
          {
            title: 'Exercice 5 • Sac de billes mystère (4,5 pts)', kind: 'multi',
            intro: 'Un sac contient 40 billes : p(rouge) = 0,25 ; p(bleue) = 0,45 ; le reste est vert.',
            items: [
              { lbl: 'a)', q: 'Calcule p(verte) (décimal) :', pts: 2, kind: 'num', ans: '0.3', corr: '1 − (0,25 + 0,45) = 0,3.' },
              { lbl: 'b)', q: 'Combien y a-t-il de billes vertes dans le sac ?', pts: 2.5, kind: 'num', ans: '12', unit: 'billes', corr: '0,3 × 40 = 12 billes.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis :',
          items: [
            { lbl: '1.', q: 'Combien y a-t-il d’issues possibles si l’on lance 3 pièces équilibrées (2 × 2 × 2) ?', ans: '8', unit: '', corr: '2³ = 8 issues.' },
            { lbl: '2.', q: 'Sur 2 dés à 6 faces, quelle est p(somme = 11) (forme a/b) ?', ans: '1/18', unit: '', corr: '(5;6) et (6;5) → 2/36 = 1/18.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 3. CHAPITRE 10 : ESPACE & VOLUMES (APPROFONDI ★★)
   *    5 parties • 10 sous-compétences • 4 sections cours • D.S. A/B (14 items / 20 pts)
   * ======================================================================== */
  DATA['espace-volumes'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Solides pointus (Pyramide & Cône) : V = (Aire de la base × h) ÷ 3. Conversions : 1 dm³ = 1 L • 1 m³ = 1 000 L • 1 000 cm³ = 1 L. Agrandissement/Réduction de rapport k : longueurs ×k, aires ×k², VOLUMES ×k³.',
    piege: '1) Ne JAMAIS oublier de DIVISER PAR 3 ! 2) Attention au DIAMÈTRE dans un cône (R = D ÷ 2 avant de calculer R²) ! 3) Tableau de volumes = 3 chiffres par colonne ! 4) Doubler les côtés multiplie le volume par 2³ = 8 (pas 2 !).',
    coursSections: [
      {
        title: '1. Volume d’une pyramide (Base carrée, rectangulaire ou triangulaire)',
        boxTitle: 'Formule générale',
        boxHtml: `Pour toute pyramide de hauteur <em>h</em> (perpendiculaire à la base) :<br><strong style="font-size:1.05em;">V = ${fr('Aire de la base × h', '3')}</strong>`,
        seyesTitle: 'Exemples',
        seyesLines: [
          'Pyramide base carrée 6 cm × 6 cm, h = 10 cm : V = (36 × 10) ÷ 3 = 120 cm³.',
          'Pyramide base rectangulaire 5 cm × 4 cm, h = 9 cm : V = (20 × 9) ÷ 3 = 60 cm³.'
        ],
        counterEx: 'Oublier le « ÷ 3 » donne le volume du pavé droit (3 fois trop grand !).'
      },
      {
        title: '2. Volume d’un cône de révolution (Valeur exacte avec π et arrondi)',
        boxTitle: 'Formule',
        boxHtml: `Pour un cône de <strong>rayon R</strong> et de hauteur <em>h</em> :<br><strong style="font-size:1.05em;">V = ${fr('π × R² × h', '3')}</strong>`,
        seyesTitle: 'Exemple (Piège Diamètre !)',
        seyesLines: [
          'Cône de DIAMÈTRE 24 cm et hauteur 5 cm → Rayon R = 24 ÷ 2 = 12 cm !',
          'Valeur exacte : V = (π × 12² × 5) ÷ 3 = 720π ÷ 3 = 240π cm³.',
          'Valeur approchée : 240 × π ≈ 754 cm³.'
        ],
        calcMethod: 'Utilise la vraie touche <strong>π</strong> (<code>SHIFT + ×10ˣ</code>), pas 3,14, puis <strong>S⇔D</strong> pour la valeur approchée.'
      },
      {
        title: '3. Conversions Volumes ⇄ Capacités (Litres)',
        boxTitle: 'Tableau à 3 chiffres par colonne',
        boxHtml: 'Pour passer d’une unité de volume à la voisine, on multiplie ou divise par <strong>1 000</strong> (et non par 10 !).',
        tableHtml: `<table><tr><th>Repère</th><th>1 m³</th><th>1 dm³</th><th>1 000 cm³</th><th>1 cm³</th></tr><tr><td><strong>En litres</strong></td><td><strong>1 000 L</strong></td><td><strong>1 L</strong></td><td><strong>1 L</strong></td><td><strong>1 mL (= 0,001 L)</strong></td></tr></table>`,
        seyesTitle: 'Exemples',
        seyesLines: ['0,35 m³ = 350 L   •   4 500 cm³ = 4,5 L   •   100 dm³ = 100 L.']
      },
      {
        title: '4. Agrandissement / Réduction (k, k², k³) & Géométrie des solides',
        boxTitle: 'Effet d’un rapport k > 0',
        boxHtml: 'Si on multiplie toutes les longueurs d’un solide par <strong>k</strong> :<br>• les <strong>longueurs</strong> sont multipliées par <strong>k</strong> ;<br>• les <strong>aires</strong> sont multipliées par <strong>k²</strong> ;<br>• les <strong>volumes</strong> sont multipliés par <strong>k³</strong>.',
        seyesTitle: 'Exemples (Agrandissement & Réduction)',
        seyesLines: [
          'k = 2 → Volume × 2³ = × 8   •   k = 3 → Volume × 3³ = × 27.',
          'Réduction k = 0,5 (moitié) → Volume × 0,5³ = × 0,125 (divisé par 8 !).'
        ],
        remarques: ['<strong>Tétraèdre régulier :</strong> 4 faces (triangles équilatéraux), 4 sommets, 6 arêtes.', '<strong>Pyramide à base carrée :</strong> 5 faces (1 carré + 4 triangles), 5 sommets, 8 arêtes.']
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Volume d’une pyramide',
        desc: 'Base carrée, base rectangulaire et retrouver la hauteur h.',
        retenir: 'V = (Aire base × h) ÷ 3 • Pour retrouver h : h = (3 × V) ÷ Aire base.',
        subSkills: [
          {
            id: 's1', label: '1. Calcul direct',
            gen: () => {
              const l = randInt(3, 10), w = randInt(3, 9), h = randInt(2, 7) * 3;
              const aire = l * w, vol = (aire * h) / 3;
              return {
                enonce: `Pyramide à base rectangulaire <strong>${l} cm × ${w} cm</strong> et de hauteur <strong>h = ${h} cm</strong>. Calcule son volume.`,
                svg: svgSolid('pyramide', `base ${l}×${w} cm`, `h = ${h} cm`),
                steps: [
                  { q: `Aire de la base (${l} × ${w}, en cm²) :`, aide: 'Longueur × largeur.', kind: 'num', ans: String(aire), unit: 'cm²', exp: `Aire = <strong>${aire} cm²</strong>.` },
                  { q: `Volume = (${aire} × ${h}) ÷ 3 (en cm³) :`, aide: 'N’oublie pas de diviser par 3 !', kind: 'num', ans: String(vol), unit: 'cm³', exp: `V = <strong>${vol} cm³</strong>.` }
                ],
                finalQ: 'Volume (en cm³) :',
                finalKind: 'num', finalAns: String(vol), finalUnit: 'cm³',
                finalTraps: [{ match: String(aire * h), msg: '⚠️ Tu as oublié de DIVISER PAR 3 !' }],
                corrLines: [`Aire de la base rectangulaire = ${l} × ${w} = ${aire} cm².`, `Volume de la pyramide : V = ${fr('Aire base × h', 3)} = ${fr(`${aire} × ${h}`, 3)} = ${vol} cm³.`],
                finalExp: `(${aire} × ${h}) ÷ 3 = <strong>${vol} cm³</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Retrouver la hauteur h',
            gen: () => {
              const c = randInt(3, 9), h = randInt(2, 6) * 3;
              const aire = c * c, vol = (aire * h) / 3;
              return {
                enonce: `Une pyramide à base carrée de côté <strong>${c} cm</strong> a un volume de <strong>${vol} cm³</strong>. Quelle est sa <strong>hauteur h</strong> (en cm) ?`,
                svg: svgSolid('pyramide', `côté = ${c} cm`, 'h = ?'),
                steps: [
                  { q: `Aire de la base (${c}², en cm²) :`, aide: `${c} × ${c}.`, kind: 'num', ans: String(aire), unit: 'cm²', exp: `Aire = <strong>${aire} cm²</strong>.` },
                  { q: `Comme V = (${aire} × h) ÷ 3 = ${vol}, calcule d’abord <strong>3 × V</strong> (= ${aire} × h) :`, aide: `Multiplie ${vol} par 3.`, kind: 'num', ans: String(3 * vol), exp: `${aire} × h = <strong>${3 * vol}</strong>.` },
                  { q: `Divise par ${aire} pour trouver h (en cm) :`, aide: `${3 * vol} ÷ ${aire}.`, kind: 'num', ans: String(h), unit: 'cm', exp: `h = <strong>${h} cm</strong>.` }
                ],
                finalQ: 'Hauteur h (en cm) :',
                finalKind: 'num', finalAns: String(h), finalUnit: 'cm',
                corrLines: [`Aire de la base carrée = ${c}² = ${aire} cm².`, `On a ${fr(`${aire} × h`, 3)} = ${vol}, donc ${aire} × h = 3 × ${vol} = ${3 * vol}.`, `h = ${3 * vol} ÷ ${aire} = ${h} cm.`],
                finalExp: `(3 × ${vol}) ÷ ${aire} = <strong>${h} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Volume d’un cône',
        desc: 'Avec le rayon ou avec le piège du DIAMÈTRE (valeur exacte kπ).',
        retenir: 'Si on donne le diamètre D, toujours calculer R = D ÷ 2 AVANT R² !',
        subSkills: [
          {
            id: 's1', label: '1. Piège Diamètre → kπ',
            gen: () => {
              const r = randInt(1, 5) * 3, d = r * 2, h = randInt(4, 14);
              const kPi = (r * r * h) / 3;
              return {
                enonce: `Cône de <strong>DIAMÈTRE ${d} cm</strong> et de hauteur <strong>${h} cm</strong>. Son volume exact vaut <strong>k × π cm³</strong>. Trouve <em>k</em>.`,
                svg: svgSolid('cone', `D = ${d} cm`, `h = ${h} cm`),
                steps: [
                  { q: `Quel est le <strong>rayon R</strong> (${d} ÷ 2, en cm) ?`, aide: 'Rayon = Diamètre ÷ 2.', kind: 'num', ans: String(r), unit: 'cm', exp: `R = <strong>${r} cm</strong>.` },
                  { q: `Calcule k = (${r}² × ${h}) ÷ 3 :`, aide: `(${r * r} × ${h}) ÷ 3.`, kind: 'num', ans: String(kPi), exp: `V = <strong>${kPi}π cm³</strong>.` }
                ],
                finalQ: 'Valeur de k (V = kπ cm³) :',
                finalKind: 'num', finalAns: String(kPi),
                finalTraps: [{ match: String((d * d * h) / 3), msg: `⚠️ Tu as utilisé le DIAMÈTRE (${d}) au lieu du RAYON (${r}) !` }],
                corrLines: [`Rayon du disque de base : R = ${d} ÷ 2 = ${r} cm.`, `Volume du cône : V = ${fr('π × R² × h', 3)} = ${fr(`π × ${r}² × ${h}`, 3)} = ${kPi}π cm³.`],
                finalExp: `R = ${r} cm → (${r}² × ${h}) ÷ 3 = <strong>${kPi}</strong> (soit ${kPi}π cm³).`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Conversions Volumes ⇄ Litres',
        desc: 'Convertir entre m³, dm³, cm³ et Litres.',
        retenir: '1 dm³ = 1 L • 1 m³ = 1 000 L • 1 000 cm³ = 1 L.',
        subSkills: [
          {
            id: 's1', label: '1. m³ / cm³ ⇄ Litres',
            gen: () => {
              const cKind = pick(['m3_L', 'cm3_L', 'L_cm3']);
              const sc = cKind === 'm3_L'
                ? (() => { const v = randInt(12, 95) / 20; return { q: `Convertis <strong>${fmtFr(v)} m³</strong> en <strong>litres (L)</strong> :`, rule: '× 1 000', ans: String(Math.round(v * 1000)), u: 'L' }; })()
                : (cKind === 'cm3_L'
                  ? (() => { const v = randInt(12, 85) * 100; return { q: `Convertis <strong>${v.toLocaleString('fr-FR')} cm³</strong> en <strong>litres (L)</strong> :`, rule: '÷ 1 000', ans: String(v / 1000), u: 'L' }; })()
                  : (() => { const v = randInt(12, 65) / 10; return { q: `Convertis <strong>${fmtFr(v)} L</strong> en <strong>cm³</strong> :`, rule: '× 1 000', ans: String(Math.round(v * 1000)), u: 'cm³' }; })());
              return {
                enonce: sc.q,
                steps: [
                  { q: '1) Pour cette conversion entre unités de volume / capacité, quelle opération applique-t-on ?', aide: '1 m³ = 1 000 L • 1 dm³ = 1 L • 1 L = 1 000 cm³.', kind: 'select', choices: ['× 1 000', '÷ 1 000'], ans: sc.rule, exp: `On applique <strong>${sc.rule}</strong>.` },
                  { q: `2) Donne le résultat exact (en ${sc.u}) :`, aide: `Effectue le calcul avec ${sc.rule}.`, kind: 'num', ans: sc.ans, displayAns: sc.ans.replace('.', ','), unit: sc.u, exp: `<strong>${sc.ans.replace('.', ',')} ${sc.u}</strong>.` }
                ],
                finalQ: `Résultat (en ${sc.u}) :`,
                finalKind: 'num', finalAns: sc.ans, finalUnit: sc.u,
                corrLines: ['Repères : 1 m³ = 1 000 L  •  1 dm³ = 1 L  •  1 L = 1 000 cm³.', `Opération (${sc.rule}) : résultat = ${sc.ans.replace('.', ',')} ${sc.u}.`],
                finalExp: `${sc.rule} → <strong>${sc.ans.replace('.', ',')} ${sc.u}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Agrandissement & Réduction (k³)',
        desc: 'Appliquer k³ en agrandissement (k > 1) ET en réduction (k = 0,5).',
        retenir: 'Longueurs × k • Aires × k² • VOLUMES × k³.',
        subSkills: [
          {
            id: 's1', label: '1. Agrandissement (k > 1)',
            gen: () => {
              const k = randInt(2, 5), v0 = randInt(2, 9) * 5;
              const k3 = k * k * k, v1 = v0 * k3;
              return {
                enonce: `Un solide a un volume de <strong>${v0} cm³</strong>. On l’agrandit dans le rapport <strong>k = ${k}</strong>. Quel est le nouveau volume ?`,
                steps: [
                  { q: `Calcule k³ = ${k}³ :`, aide: `${k} × ${k} × ${k}.`, kind: 'num', ans: String(k3), exp: `k³ = <strong>${k3}</strong>.` },
                  { q: `Nouveau volume = ${v0} × ${k3} (en cm³) :`, aide: `Multiplie ${v0} par ${k3}.`, kind: 'num', ans: String(v1), unit: 'cm³', exp: `<strong>${v1} cm³</strong>.` }
                ],
                finalQ: 'Nouveau volume (en cm³) :',
                finalKind: 'num', finalAns: String(v1), finalUnit: 'cm³',
                finalTraps: [{ match: String(v0 * k), msg: `⚠️ Multiplie par k³ (${k3}), pas par k (${k}) !` }],
                corrLines: [`Dans un agrandissement de rapport k = ${k}, les volumes sont multipliés par k³ = ${k}³ = ${k3}.`, `V′ = ${v0} × ${k3} = ${v1} cm³.`],
                finalExp: `${v0} × ${k}³ = <strong>${v1} cm³</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Réduction (k = 0,5)',
            gen: () => {
              const v0 = randInt(3, 35) * 8, v1 = v0 / 8;
              return {
                enonce: `On réduit toutes les dimensions d’une pyramide de <strong>${v0} cm³</strong> par <strong>k = 0,5</strong> (on divise les longueurs par 2). Quel est le volume de la petite pyramide ?`,
                steps: [
                  { q: 'Que vaut 0,5³ (= (1/2)³) en décimal ?', aide: '0,5 × 0,5 × 0,5 = 1 ÷ 8.', kind: 'num', ans: '0.125', exp: '0,5³ = <strong>0,125</strong> (le volume est divisé par 8 !).' },
                  { q: `Calcule le volume réduit (${v0} ÷ 8, en cm³) :`, aide: `${v0} × 0,125 = ${v0} ÷ 8.`, kind: 'num', ans: String(v1), unit: 'cm³', exp: `<strong>${v1} cm³</strong>.` }
                ],
                finalQ: 'Volume réduit (en cm³) :',
                finalKind: 'num', finalAns: String(v1), finalUnit: 'cm³',
                finalTraps: [{ match: String(v0 / 2), msg: '⚠️ Diviser les longueurs par 2 divise le VOLUME par 2³ = 8 (pas par 2) !' }],
                corrLines: ['Dans une réduction de rapport k = 0,5, les volumes sont multipliés par 0,5³ = 0,125 (= 1/8).', `V′ = ${v0} × 0,125 = ${v0} ÷ 8 = ${v1} cm³.`],
                finalExp: `${v0} × 0,5³ = ${v0} ÷ 8 = <strong>${v1} cm³</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Faces, Arêtes & Patrons',
        desc: 'Compter faces, sommets et arêtes des pyramides et du tétraèdre.',
        retenir: 'Pyramide à base de n côtés : n+1 faces, n+1 sommets, 2n arêtes.',
        subSkills: [
          {
            id: 's1', label: '1. Géométrie des pyramides',
            gen: () => {
              const it = pick([
                { q: 'Combien d’<strong>arêtes</strong> possède un tétraèdre régulier (base triangulaire, n = 3) ?', ans: '6', exp: '2 × 3 = 6 arêtes.' },
                { q: 'Combien de <strong>faces</strong> au TOTAL possède une pyramide à base hexagonale (n = 6) ?', ans: '7', exp: '6 + 1 = 7 faces.' },
                { q: 'Combien d’<strong>arêtes</strong> possède une pyramide à base carrée (n = 4) ?', ans: '8', exp: '2 × 4 = 8 arêtes.' },
                { q: 'Combien de <strong>sommets</strong> possède une pyramide à base pentagonale (n = 5) ?', ans: '6', exp: '5 + 1 = 6 sommets.' }
              ]);
              return {
                enonce: it.q,
                steps: [
                  { q: '1) Pour une pyramide dont la base est un polygone à n côtés, quelle formule donne le nombre d’arêtes et de faces ?', aide: 'Il y a 1 sommet principal au-dessus de la base.', kind: 'select', choices: ['n+1 faces, n+1 sommets, 2n arêtes', 'n faces, n sommets, n arêtes'], ans: 'n+1 faces, n+1 sommets, 2n arêtes', exp: 'Une pyramide à base de n côtés possède n+1 faces, n+1 sommets et 2n arêtes.' },
                  { q: '2) Applique cette formule pour trouver le nombre demandé :', aide: 'Remplace n par le nombre de côtés de la base.', kind: 'num', ans: it.ans, exp: it.exp }
                ],
                finalQ: 'Réponse :',
                finalKind: 'num', finalAns: it.ans,
                corrLines: ['Pyramide à base de n côtés : n+1 faces, n+1 sommets, 2n arêtes.', it.exp],
                finalExp: it.exp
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
            title: 'Exercice 1 • Volumes de pyramides (4 pts)', kind: 'multi',
            intro: 'Rédige la formule et les calculs sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Pyramide à base carrée (côté 6 cm) et hauteur 10 cm. Volume (en cm³) :', pts: 2, kind: 'num', ans: '120', unit: 'cm³', corr: '(36 × 10) ÷ 3 = 120 cm³.' },
              { lbl: 'b)', q: 'Pyramide à base rectangulaire (5 cm × 4 cm) et hauteur 9 cm. Volume (en cm³) :', pts: 2, kind: 'num', ans: '60', unit: 'cm³', corr: '(20 × 9) ÷ 3 = 60 cm³.' }
            ]
          },
          {
            title: 'Exercice 2 • Volume d’un cône (Piège diamètre) (4 pts)', kind: 'multi',
            intro: 'Un cône a un DIAMÈTRE de 24 cm et une hauteur de 5 cm.',
            items: [
              { lbl: 'a)', q: 'Quel est le rayon R de sa base (en cm) ?', pts: 1, kind: 'num', ans: '12', unit: 'cm', corr: '24 ÷ 2 = 12 cm.' },
              { lbl: 'b)', q: 'Son volume exact vaut kπ cm³. Donne la valeur de k :', pts: 3, kind: 'num', ans: '240', corr: '(12² × 5) ÷ 3 = 240 (soit 240π cm³).' }
            ]
          },
          {
            title: 'Exercice 3 • Conversions Volumes ⇄ Litres (3 pts)', kind: 'multi',
            intro: 'Rappel : 1 dm³ = 1 L et 1 m³ = 1 000 L.',
            items: [
              { lbl: 'a)', q: '0,35 m³ = ? L', pts: 1.5, kind: 'num', ans: '350', unit: 'L', corr: '0,35 × 1 000 = 350 L.' },
              { lbl: 'b)', q: '4 500 cm³ = ? L', pts: 1.5, kind: 'num', ans: '4.5', unit: 'L', corr: '4 500 ÷ 1 000 = 4,5 L.' }
            ]
          },
          {
            title: 'Exercice 4 • Agrandissement & Réduction k³ (5 pts)', kind: 'multi',
            intro: 'Attention à l’exposant 3 pour les volumes !',
            items: [
              { lbl: 'a)', q: 'Un cône de 15 cm³ subit un agrandissement de rapport k = 2. Nouveau volume (en cm³) :', pts: 2.5, kind: 'num', ans: '120', unit: 'cm³', corr: '15 × 2³ = 15 × 8 = 120 cm³.' },
              { lbl: 'b)', q: 'Une pyramide de 80 cm³ subit une réduction de rapport k = 0,5. Nouveau volume (en cm³) :', pts: 2.5, kind: 'num', ans: '10', unit: 'cm³', corr: '80 × 0,5³ = 80 ÷ 8 = 10 cm³.' }
            ]
          },
          {
            title: 'Exercice 5 • Géométrie du tétraèdre (4 pts)', kind: 'multi',
            intro: 'Un tétraèdre régulier est une pyramide dont les 4 faces sont des triangles équilatéraux.',
            items: [
              { lbl: 'a)', q: 'Combien d’arêtes possède un tétraèdre régulier ?', pts: 2, kind: 'num', ans: '6', unit: 'arêtes', corr: '3 + 3 = 6 arêtes.' },
              { lbl: 'b)', q: 'Vrai ou Faux : pour un solide agrandi de rapport k = 3, son AIRE est multipliée par 9 et son VOLUME par 27.', pts: 2, kind: 'vf', ans: 'vrai', corr: 'Vrai : 3² = 9 et 3³ = 27.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis en géométrie dans l’espace :',
          items: [
            { lbl: '1.', q: 'Une pyramide à base carrée de côté 6 cm a un volume de 96 cm³. Quelle est sa HAUTEUR (en cm) ?', ans: '8', unit: 'cm', corr: '(3 × 96) ÷ 36 = 8 cm.' },
            { lbl: '2.', q: 'Un verre conique rempli à mi-hauteur (k = 0,5) contient quelle fraction (a/b) du volume total du verre ?', ans: '1/8', unit: '', corr: '(1/2)³ = 1/8 seulement !' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Volumes de pyramides (4 pts)', kind: 'multi',
            intro: 'Rédige sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Pyramide à base carrée (côté 5 dm) et hauteur 12 dm. Volume en LITRES :', pts: 2, kind: 'num', ans: '100', unit: 'L', corr: '(25 × 12) ÷ 3 = 100 dm³ = 100 L.' },
              { lbl: 'b)', q: 'Pyramide base 6 cm × 3 cm et hauteur 11 cm. Volume (en cm³) :', pts: 2, kind: 'num', ans: '66', unit: 'cm³', corr: '(18 × 11) ÷ 3 = 66 cm³.' }
            ]
          },
          {
            title: 'Exercice 2 • Volume d’un cône (4 pts)', kind: 'multi',
            intro: 'Un cône a un DIAMÈTRE de 12 cm et une hauteur de 10 cm.',
            items: [
              { lbl: 'a)', q: 'Rayon R de la base (en cm) :', pts: 1, kind: 'num', ans: '6', unit: 'cm', corr: '12 ÷ 2 = 6 cm.' },
              { lbl: 'b)', q: 'Volume exact = kπ cm³. Donne k :', pts: 3, kind: 'num', ans: '120', corr: '(36 × 10) ÷ 3 = 120 (120π cm³).' }
            ]
          },
          {
            title: 'Exercice 3 • Conversions (3 pts)', kind: 'multi',
            intro: 'Convertis en respectant les 3 chiffres par colonne.',
            items: [
              { lbl: 'a)', q: '2 500 cm³ = ? L', pts: 1.5, kind: 'num', ans: '2.5', unit: 'L', corr: '2,5 L.' },
              { lbl: 'b)', q: '1,8 m³ = ? L', pts: 1.5, kind: 'num', ans: '1800', unit: 'L', corr: '1 800 L.' }
            ]
          },
          {
            title: 'Exercice 4 • Rapport k³ & Hauteur (5 pts)', kind: 'multi',
            intro: 'Calcule avec soin.',
            items: [
              { lbl: 'a)', q: 'Maquette de 10 cm³ agrandie au rapport k = 3. Nouveau volume (en cm³) :', pts: 2.5, kind: 'num', ans: '270', unit: 'cm³', corr: '10 × 3³ = 270 cm³.' },
              { lbl: 'b)', q: 'Pyramide à base carrée de côté 6 cm et volume 96 cm³. Hauteur h (en cm) :', pts: 2.5, kind: 'num', ans: '8', unit: 'cm', corr: '(3 × 96) ÷ 36 = 8 cm.' }
            ]
          },
          {
            title: 'Exercice 5 • Pyramide hexagonale (4 pts)', kind: 'multi',
            intro: 'On considère une pyramide dont la base est un hexagone (6 côtés).',
            items: [
              { lbl: 'a)', q: 'Combien de faces au TOTAL possède-t-elle ?', pts: 2, kind: 'num', ans: '7', unit: 'faces', corr: '1 base + 6 triangles = 7 faces.' },
              { lbl: 'b)', q: 'Combien d’arêtes au TOTAL possède-t-elle ?', pts: 2, kind: 'num', ans: '12', unit: 'arêtes', corr: '6 + 6 = 12 arêtes.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis volumes :',
          items: [
            { lbl: '1.', q: 'Combien de cônes identiques d’eau faut-il verser pour remplir un cylindre de MÊME base et de MÊME hauteur ?', ans: '3', unit: '', corr: 'Exactement 3 (d’où le ÷ 3 dans la formule !).' },
            { lbl: '2.', q: 'Si un cube a une arête de 10 cm, quel est son volume en LITRES ?', ans: '1', unit: 'L', corr: '10³ = 1 000 cm³ = 1 dm³ = 1 L.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 4. CHAPITRE 12 : TRANSFORMATIONS — TRANSLATION & ROTATION (APPROFONDI ★★)
   *    5 parties • 10 sous-compétences • 4 sections cours • D.S. A/B (13 items / 20 pts)
   * ======================================================================== */
  DATA['transformations'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Translation : glissement rectiligne sans tourner → M(x ; y) ↦ M′(x + Δx ; y + Δy). Rotation : définie par un centre O, un angle et un sens (horaire ↻ ou anti-horaire ↺), avec OM′ = OM. Les isométries conservent longueurs, angles, parallélisme et aires.',
    piege: '1) Ne pas confondre sens HORAIRE (↻, aiguilles d’une montre) et ANTI-HORAIRE (↺, sens inverse) ! 2) Une symétrie centrale est une rotation de 180° (elle ne retourne pas la figure, contrairement à la symétrie axiale). 3) Pour revenir de M′ à M, on fait le déplacement OPPOSÉ (−Δx ; −Δy).',
    coursSections: [
      {
        title: '1. La translation (Glissement & Coordonnées)',
        boxTitle: 'Définition',
        boxHtml: 'La <strong>translation</strong> qui transforme A en B fait glisser toute figure suivant la <strong>direction</strong> de (AB), le <strong>sens</strong> de A vers B et la <strong>longueur</strong> AB.<br>Sur un quadrillage, si le glissement est <strong>(Δx ; Δy)</strong> :<br>• Image de M(x ; y) : <strong>M′(x + Δx ; y + Δy)</strong>.<br>• Retrouver l’antécédent M depuis M′ : <strong>M(x′ − Δx ; y′ − Δy)</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          'Translation (+5 droite ; −1 bas) sur M(−2 ; 3) → M′(−2 + 5 ; 3 − 1) = M′(3 ; 2).',
          'Quatre points A, B, M, M′ forment alors un parallélogramme ABM′M (avec [AM′] et [BM] de même milieu).'
        ],
        counterEx: 'Si un motif pivote ou se retourne comme dans un miroir, ce n’est JAMAIS une translation !'
      },
      {
        title: '2. La rotation (Centre, Angle, Sens & Rosaces)',
        boxTitle: 'Les 3 caractéristiques obligatoires',
        boxHtml: 'Une <strong>rotation</strong> est toujours définie par :<br>1) son <strong>centre O</strong> (seul point qui ne bouge pas) ;<br>2) son <strong>angle</strong> (en degrés) ;<br>3) son <strong>sens</strong> : <strong>horaire (↻)</strong> ou <strong>anti-horaire (↺)</strong>.<br>L’image M′ vérifie <strong>OM′ = OM</strong> et <strong>∠MOM′ = angle</strong>.',
        tableHtml: `<table><tr><th>Polygone / Rosace</th><th>Triangle (3)</th><th>Carré (4)</th><th>Pentagone (5)</th><th>Hexagone (6)</th><th>Octogone (8)</th><th>Horloge (12)</th></tr><tr><td><strong>Angle d’1 cran (360° ÷ n)</strong></td><td>120°</td><td>90°</td><td>72°</td><td>60°</td><td>45°</td><td>30°</td></tr></table>`,
        seyesTitle: 'Cas particuliers dans un repère (centre O(0 ; 0))',
        seyesLines: [
          'Rotation 180° (= Symétrie centrale de centre O) : M(x ; y) → M′(−x ; −y).',
          'Rotation +90° anti-horaire (↺) : M(x ; y) → M′(−y ; x)   (ex : (4 ; 0) → (0 ; 4)).',
          'Rotation 90° horaire (↻) : M(x ; y) → M′(y ; −x)   (ex : (4 ; 0) → (0 ; −4)).'
        ]
      },
      {
        title: '3. Distinguer les 4 transformations du collège',
        boxTitle: 'Tableau comparatif',
        boxHtml: 'Reconnaître immédiatement quelle transformation relie deux figures superposables.',
        tableHtml: `<table><tr><th>Transformation</th><th>Mouvement visuel</th><th>Élément caractéristique</th><th>Retourne la figure ?</th></tr><tr><td><strong>Symétrie axiale</strong></td><td>Pliage / Miroir</td><td>Axe (droite d)</td><td>Oui</td></tr><tr><td><strong>Symétrie centrale</strong></td><td>Demi-tour (180°)</td><td>Centre O</td><td>Non</td></tr><tr><td><strong>Translation</strong></td><td>Glissement rectiligne</td><td>Flèche (A → B)</td><td>Non</td></tr><tr><td><strong>Rotation</strong></td><td>Pivotement</td><td>Centre O, angle, sens</td><td>Non</td></tr></table>`
      },
      {
        title: '4. Propriétés de conservation (Rédaction Brevet)',
        boxTitle: 'Isométries',
        boxHtml: 'Les symétries, translations et rotations <strong>conservent toutes les longueurs, les mesures d’angles, le parallélisme, l’alignement et les aires</strong>.<br>De plus, l’image d’une droite par une translation ou une symétrie centrale est une <strong>droite parallèle</strong>.',
        brevetModel: '« Le triangle A′B′C′ est l’image de ABC par une rotation. Or une rotation conserve les longueurs et les aires, donc A′B′ = AB = 7 cm et Aire(A′B′C′) = Aire(ABC) = 24 cm². »'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Translation sur quadrillage',
        desc: 'Calculer l’image M′(x+Δx ; y+Δy) et retrouver le point de départ M.',
        retenir: 'Direct : +Δx, +Δy • Inverse (retrouver M) : −Δx, −Δy.',
        subSkills: [
          {
            id: 's1', label: '1. Trouver l’image M′',
            gen: () => {
              const x = randInt(-3, 2), y = randInt(-2, 2);
              const dx = pick([-3, -2, 2, 3, 4].filter(v => Math.abs(x + v) <= 5));
              const dy = pick([-3, -2, 2, 3].filter(v => Math.abs(y + v) <= 5));
              const nx = x + dx, ny = y + dy;
              return {
                enonce: `Point <strong>M(${x} ; ${y})</strong> translaté par <strong>(${dx > 0 ? '+' + dx : dx} ; ${dy > 0 ? '+' + dy : dy})</strong>. Trouve les coordonnées de <strong>M′</strong>.`,
                svg: svgGridPoint(x, y, null, null, 'M', '', false),
                steps: [
                  { q: `Nouvelle abscisse x′ = ${x} + (${dx}) :`, aide: `Déplacement horizontal de ${dx}.`, kind: 'num', ans: String(nx), exp: `x′ = <strong>${nx}</strong>.` },
                  { q: `Nouvelle ordonnée y′ = ${y} + (${dy}) :`, aide: `Déplacement vertical de ${dy}.`, kind: 'num', ans: String(ny), exp: `y′ = <strong>${ny}</strong> → M′(${nx} ; ${ny}).` }
                ],
                finalQ: 'Nouvelle abscisse x′ de M′ :',
                finalKind: 'num', finalAns: String(nx),
                corrLines: [`Translation (${dx > 0 ? '+' + dx : dx} ; ${dy > 0 ? '+' + dy : dy}) appliquée à M(${x} ; ${y}) :`, `x′ = ${x} + (${dx}) = ${nx}`, `y′ = ${y} + (${dy}) = ${ny}`, `Donc M′(${nx} ; ${ny}).`],
                finalExp: `<strong>M′(${nx} ; ${ny})</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Retrouver le départ M',
            gen: () => {
              const nx = randInt(-2, 5), ny = randInt(-3, 4);
              const dx = randInt(2, 7), dy = randInt(-4, 4) || 2;
              const x = nx - dx, y = ny - dy;
              return {
                enonce: `Par la translation <strong>(+${dx} ; ${dy > 0 ? '+' + dy : dy})</strong>, le point M a pour image <strong>M′(${nx} ; ${ny})</strong>. Retrouve l’abscisse <strong>x</strong> du point de départ M.`,
                steps: [
                  { q: `1) Pour revenir de l’image M′ vers le point de départ M, quel déplacement horizontal applique-t-on (inverse de +${dx}) ?`, aide: 'Le déplacement inverse change le signe.', kind: 'select', choices: [`−${dx} (vers la gauche)`, `+${dx} (vers la droite)`], ans: `−${dx} (vers la gauche)`, exp: `Pour revenir en arrière, on fait −${dx}.` },
                  { q: `2) Calcule donc l’abscisse x = ${nx} − ${dx} :`, aide: `Effectue ${nx} − ${dx}.`, kind: 'num', ans: String(x), displayAns: fmtS(x), exp: `x = <strong>${fmtS(x)}</strong> (et M(${x} ; ${y})).` }
                ],
                finalQ: 'Abscisse x du point de départ M :',
                finalKind: 'num', finalAns: String(x),
                corrLines: [`Déplacement inverse : (−${dx} ; ${-dy > 0 ? '+' + (-dy) : -dy}).`, `x = ${nx} − ${dx} = ${x}  et  y = ${ny} − (${dy}) = ${y}`, `Le point de départ est M(${x} ; ${y}).`],
                finalExp: `M(${nx} − ${dx} ; ${ny} − (${dy})) = <strong>M(${x} ; ${y})</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Rotations & Rosaces (360° ÷ n)',
        desc: 'Calculer l’angle de rotation sur une rosace, un pavage ou une horloge.',
        retenir: '1 cran = 360° ÷ n • k crans = k × (360° ÷ n).',
        subSkills: [
          {
            id: 's1', label: '1. Polygones & Rosaces',
            gen: () => {
              const poly = pick([
                { name: 'hexagone régulier (6 sommets)', n: 6, step: 60 },
                { name: 'octogone régulier (8 sommets)', n: 8, step: 45 },
                { name: 'pentagone régulier (5 sommets)', n: 5, step: 72 },
                { name: 'horloge (12 heures)', n: 12, step: 30 }
              ]);
              const crans = randInt(2, Math.min(5, poly.n - 1));
              const sc = { name: poly.name, n: poly.n, step: poly.step, crans, ang: crans * poly.step };
              return {
                enonce: `Dans un(e) <strong>${sc.name}</strong> de centre O, on fait tourner un motif de <strong>${sc.crans} crans</strong> autour de O. Quel est l’angle de rotation (en °) ?`,
                steps: [
                  { q: `Angle d’1 seul cran (360° ÷ ${sc.n}, en °) :`, aide: `Divise 360° par ${sc.n}.`, kind: 'num', ans: String(sc.step), unit: '°', exp: `1 cran = <strong>${sc.step}°</strong>.` },
                  { q: `Angle pour ${sc.crans} crans (${sc.crans} × ${sc.step}°, en °) :`, aide: `Multiplie ${sc.step}° par ${sc.crans}.`, kind: 'num', ans: String(sc.ang), unit: '°', exp: `<strong>${sc.ang}°</strong>.` }
                ],
                finalQ: 'Angle total (en °) :',
                finalKind: 'num', finalAns: String(sc.ang), finalUnit: '°',
                corrLines: [`Un tour complet mesure 360°.`, `Angle d’1 cran : 360° ÷ ${sc.n} = ${sc.step}°.`, `Pour ${sc.crans} crans : ${sc.crans} × ${sc.step}° = ${sc.ang}°.`],
                finalExp: `(360° ÷ ${sc.n}) × ${sc.crans} = <strong>${sc.ang}°</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Rotation 90° & 180° en repère',
            gen: () => {
              const rMode = pick(['sym180', 'rot90ccw', 'rot90cw']);
              const sc = rMode === 'sym180'
                ? (() => { const rx = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 7), ry = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 7); return { q: `On applique une <strong>symétrie centrale (180°)</strong> de centre O(0;0) au point P(${fmtS(rx)} ; ${fmtS(ry)}). Quelle est l’abscisse x′ de P′ ?`, ans: -rx, exp: `(x ; y) → (−x ; −y) → P′(${fmtS(-rx)} ; ${fmtS(-ry)}) → x′ = ${fmtS(-rx)}.` }; })()
                : (rMode === 'rot90ccw'
                  ? (() => { const ra = randInt(2, 8); return { q: `On applique une <strong>rotation de 90° anti-horaire (↺)</strong> autour de O(0;0) à A(${ra} ; 0). Quelle est l’ordonnée y′ de A′ ?`, ans: ra, exp: `A(${ra} ; 0) pivote de 90° vers le haut → A′(0 ; ${ra}) → y′ = ${ra}.` }; })()
                  : (() => { const ra = randInt(2, 8); return { q: `On applique une <strong>rotation de 90° horaire (↻)</strong> autour de O(0;0) à A(${ra} ; 0). Quelle est l’ordonnée y′ de A′ ?`, ans: -ra, exp: `A(${ra} ; 0) pivote de 90° vers le bas → A′(0 ; −${ra}) → y′ = −${ra}.` }; })());
              return {
                enonce: sc.q,
                steps: [
                  { q: '1) La coordonnée cherchée sera-t-elle positive ou négative ?', aide: 'Anti-horaire ↺ depuis +x monte vers +y ; horaire ↻ descend vers −y ; 180° inverse les deux signes.', kind: 'select', choices: ['positive (+)', 'négative (−)'], ans: sc.ans > 0 ? 'positive (+)' : 'négative (−)', exp: sc.ans > 0 ? 'Elle est positive (+).' : 'Elle est négative (−).' },
                  { q: '2) Donne sa valeur exacte :', aide: 'La distance à O est conservée (OM′ = OM) !', kind: 'num', ans: String(sc.ans), displayAns: fmtS(sc.ans), exp: sc.exp }
                ],
                finalQ: 'Coordonnée demandée :',
                finalKind: 'num', finalAns: String(sc.ans),
                corrLines: [sc.exp],
                finalExp: sc.exp
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Identifier la transformation',
        desc: 'Reconnaître translation, rotation, symétrie centrale et symétrie axiale.',
        retenir: 'Glisse → Translation • Pivote → Rotation • Demi-tour 180° → Centrale • Pliage → Axiale.',
        subSkills: [
          {
            id: 's1', label: '1. Reconnaître le mouvement',
            gen: () => {
              const it = pick([
                { desc: 'Un téléphérique glisse le long d’un câble tendu sans pivoter.', ans: 'Translation', exp: 'Glissement rectiligne sans pivoter → <strong>Translation</strong>.' },
                { desc: 'Les pales d’une éolienne tournent de 120° autour de leur axe.', ans: 'Rotation', exp: 'Pivotement autour d’un centre fixe → <strong>Rotation</strong>.' },
                { desc: 'Une figure fait un demi-tour exact (180°) autour d’un point O.', ans: 'Symétrie centrale (180°)', exp: 'Demi-tour = <strong>Symétrie centrale</strong>.' },
                { desc: 'Un motif est retourné comme dans un miroir par rapport à une droite (d).', ans: 'Symétrie axiale', exp: 'Retournement / pliage = <strong>Symétrie axiale</strong>.' }
              ]);
              const choices = ['Translation', 'Rotation', 'Symétrie centrale (180°)', 'Symétrie axiale'];
              return {
                enonce: `Quelle transformation décrit cette situation ?<br><em>« ${it.desc} »</em>`,
                steps: [
                  { q: '1) La figure est-elle retournée comme dans un miroir ?', aide: 'Seule la symétrie axiale retourne la figure.', kind: 'select', choices: ['Oui (retournée / pliage)', 'Non (pas retournée)'], ans: it.ans === 'Symétrie axiale' ? 'Oui (retournée / pliage)' : 'Non (pas retournée)', exp: it.ans === 'Symétrie axiale' ? 'Retournement / pliage → symétrie axiale.' : 'Pas de retournement : translation, rotation ou symétrie centrale.' },
                  { q: '2) Identifie précisément la transformation :', aide: 'Glissement rectiligne → Translation • Pivot → Rotation • 180° → Symétrie centrale • Pliage → Axiale.', kind: 'select', choices, ans: it.ans, exp: it.exp }
                ],
                finalQ: 'Transformation :',
                finalKind: 'select', finalChoices: choices, finalAns: it.ans,
                corrLines: [it.exp],
                finalExp: it.exp
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Conservation (Longueurs, Angles, Aires)',
        desc: 'Justifier une longueur, un périmètre ou une aire sans aucun calcul.',
        retenir: 'Toutes les isométries conservent longueurs, angles, alignement, parallélisme et aires.',
        subSkills: [
          {
            id: 's1', label: '1. Déduire par conservation',
            gen: () => {
              const per = randInt(14, 48), aire = randInt(12, 65);
              const tr = pick(['une translation', 'une rotation de 60°', 'une symétrie centrale']);
              return {
                enonce: `Un polygone F′ est l’image d’un polygone F par <strong>${tr}</strong>. F a un périmètre de <strong>${per} cm</strong> et une aire de <strong>${aire} cm²</strong>.`,
                steps: [
                  { q: 'Quel est le périmètre de F′ (en cm) ?', aide: 'Conservation des longueurs.', kind: 'num', ans: String(per), unit: 'cm', exp: `Périmètre = <strong>${per} cm</strong>.` },
                  { q: 'Quelle est l’aire de F′ (en cm²) ?', aide: 'Conservation des aires.', kind: 'num', ans: String(aire), unit: 'cm²', exp: `Aire = <strong>${aire} cm²</strong>.` }
                ],
                finalQ: 'Aire de l’image F′ (en cm²) :',
                finalKind: 'num', finalAns: String(aire), finalUnit: 'cm²',
                corrLines: [`F′ est l’image de F par ${tr}.`, 'Or cette transformation conserve les longueurs et les aires.', `Donc Périmètre(F′) = ${per} cm et Aire(F′) = ${aire} cm².`],
                finalExp: `Conservation des aires → <strong>${aire} cm²</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 0, title: '5. Translation & Parallélogramme',
        desc: 'Relier translation de A vers B et propriétés du parallélogramme.',
        retenir: 'Si M′ est l’image de M par la translation de A vers B, alors (MM′) // (AB) et MM′ = AB.',
        subSkills: [
          {
            id: 's1', label: '1. Propriétés géométriques',
            gen: () => {
              const ab = randInt(7, 24) / 2;
              return {
                enonce: `M′ est l’image de M par la translation qui transforme A en B, avec <strong>AB = ${fmtFr(ab)} cm</strong>.`,
                steps: [
                  { q: 'Que peut-on dire des droites (MM′) et (AB) ?', aide: 'Une translation glisse toujours parallèlement à (AB).', kind: 'select', choices: ['Elles sont parallèles', 'Elles sont perpendiculaires', 'Elles se coupent en O'], ans: 'Elles sont parallèles', exp: '(MM′) // (AB).' },
                  { q: `Quelle est la longueur MM′ (en cm) ?`, aide: 'M glisse de la même longueur que AB.', kind: 'num', ans: String(ab), unit: 'cm', exp: `MM′ = AB = <strong>${fmtFr(ab)} cm</strong>.` }
                ],
                finalQ: 'Longueur MM′ (en cm) :',
                finalKind: 'num', finalAns: String(ab), finalUnit: 'cm',
                corrLines: ['M′ est l’image de M par la translation qui transforme A en B.', `Donc (MM′) // (AB) et MM′ = AB = ${fmtFr(ab)} cm.`],
                finalExp: `(MM′) // (AB) et MM′ = AB = <strong>${fmtFr(ab)} cm</strong>.`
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
            title: 'Exercice 1 • Translation sur quadrillage (4 pts)', kind: 'multi',
            intro: 'On considère la translation T de déplacement (+5 vers la droite ; −1 vers le bas).',
            items: [
              { lbl: 'a)', q: 'Image M′ de M(−2 ; 3) par T : donne l’abscisse x′ de M′ :', pts: 1, kind: 'num', ans: '3', corr: '−2 + 5 = 3.' },
              { lbl: 'b)', q: 'Donne l’ordonnée y′ de M′ :', pts: 1, kind: 'num', ans: '2', corr: '3 − 1 = 2 (M′(3 ; 2)).' },
              { lbl: 'c)', q: 'Un point N a pour image N′(4 ; 1) par T. Retrouve l’abscisse x de N :', pts: 2, kind: 'num', ans: '-1', corr: '4 − 5 = −1 (N(−1 ; 2)).' }
            ]
          },
          {
            title: 'Exercice 2 • Rotations & Rosace hexagonale (4 pts)', kind: 'multi',
            intro: 'Une rosace régulière est composée de 6 pétales identiques autour d’un centre O.',
            items: [
              { lbl: 'a)', q: 'Angle minimal (en °) pour passer d’un pétale au pétale voisin :', pts: 2, kind: 'num', ans: '60', unit: '°', corr: '360° ÷ 6 = 60°.' },
              { lbl: 'b)', q: 'Angle (en °) pour avancer de 2 pétales :', pts: 2, kind: 'num', ans: '120', unit: '°', corr: '2 × 60° = 120°.' }
            ]
          },
          {
            title: 'Exercice 3 • Reconnaître les transformations (4 pts)', kind: 'multi',
            intro: 'Réponds par Vrai ou Faux ou choisis la bonne réponse.',
            items: [
              { lbl: 'a)', q: 'Une symétrie centrale correspond à une rotation de quel angle (en °) ?', pts: 1.5, kind: 'num', ans: '180', unit: '°', corr: '180° (demi-tour).' },
              { lbl: 'b)', q: 'Vrai ou Faux : la translation retourne la figure comme un miroir.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : seule la symétrie axiale retourne la figure.' },
              { lbl: 'c)', q: 'Vrai ou Faux : le centre d’une rotation est un point fixe (son image est lui-même).', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai.' }
            ]
          },
          {
            title: 'Exercice 4 • Propriétés de conservation (4 pts)', kind: 'multi',
            intro: 'Un carré ABCD de côté 5 cm (aire 25 cm²) subit une rotation de centre O et d’angle 90°.',
            items: [
              { lbl: 'a)', q: 'Quel est le périmètre de son image A′B′C′D′ (en cm) ?', pts: 2, kind: 'num', ans: '20', unit: 'cm', corr: '4 × 5 = 20 cm (conservation des longueurs).' },
              { lbl: 'b)', q: 'Quelle est l’aire de A′B′C′D′ (en cm²) ?', pts: 2, kind: 'num', ans: '25', unit: 'cm²', corr: '25 cm² (conservation des aires).' }
            ]
          },
          {
            title: 'Exercice 5 • Rotations particulières dans le repère (4 pts)', kind: 'multi',
            intro: 'Dans un repère orthonormé de centre O(0 ; 0) :',
            items: [
              { lbl: 'a)', q: 'Image A′ de A(4 ; 0) par la rotation de 90° ANTI-HORAIRE (↺) autour de O : donne l’ordonnée y′ de A′ :', pts: 2, kind: 'num', ans: '4', corr: 'A′(0 ; 4) → y′ = 4.' },
              { lbl: 'b)', q: 'Image P′ de P(3 ; −2) par la symétrie centrale de centre O : donne l’abscisse x′ de P′ :', pts: 2, kind: 'num', ans: '-3', corr: 'P′(−3 ; 2) → x′ = −3.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis de géométrie dynamique :',
          items: [
            { lbl: '1.', q: 'Combien de degrés au total tourne la grande aiguille d’une horloge en 20 minutes ?', ans: '120', unit: '°', corr: '(20 ÷ 60) × 360° = 120°.' },
            { lbl: '2.', q: 'Si on applique deux fois de suite la translation (+3 ; −2) au point O(0 ; 0), quelle est l’abscisse finale ?', ans: '6', unit: '', corr: '2 × (+3) = 6 (point (6 ; −4)).' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Translation sur quadrillage (4 pts)', kind: 'multi',
            intro: 'Translation T de déplacement (−6 vers la gauche ; +3 vers le haut).',
            items: [
              { lbl: 'a)', q: 'Image A′ de A(4 ; −1) par T : donne l’abscisse x′ de A′ :', pts: 1, kind: 'num', ans: '-2', corr: '4 − 6 = −2.' },
              { lbl: 'b)', q: 'Donne l’ordonnée y′ de A′ :', pts: 1, kind: 'num', ans: '2', corr: '−1 + 3 = 2 (A′(−2 ; 2)).' },
              { lbl: 'c)', q: 'Si B′(0 ; 5) est l’image de B par T, retrouve l’abscisse x de B :', pts: 2, kind: 'num', ans: '6', corr: '0 − (−6) = +6 (B(6 ; 2)).' }
            ]
          },
          {
            title: 'Exercice 2 • Octogone & Horloge (4 pts)', kind: 'multi',
            intro: 'Calcule les angles de rotation autour du centre O.',
            items: [
              { lbl: 'a)', q: 'Dans un octogone régulier (8 côtés), angle d’1 cran (en °) :', pts: 2, kind: 'num', ans: '45', unit: '°', corr: '360° ÷ 8 = 45°.' },
              { lbl: 'b)', q: 'Angle de rotation pour avancer de 3 crans dans cet octogone (en °) :', pts: 2, kind: 'num', ans: '135', unit: '°', corr: '3 × 45° = 135°.' }
            ]
          },
          {
            title: 'Exercice 3 • Vrai ou Faux (4 pts)', kind: 'multi',
            intro: 'Justifie sur feuille.',
            items: [
              { lbl: 'a)', q: 'L’image d’une droite (d) par une translation est toujours parallèle à (d).', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai.' },
              { lbl: 'b)', q: 'Une rotation modifie la mesure des angles d’un triangle.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : elle conserve les mesures d’angles.' },
              { lbl: 'c)', q: 'Sur une horloge, 15 minutes correspondent à une rotation de 90° dans le sens horaire.', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai : un quart de 360° = 90°.' }
            ]
          },
          {
            title: 'Exercice 4 • Conservation (4 pts)', kind: 'multi',
            intro: 'Un triangle ABC de périmètre 19 cm et d’aire 15 cm² subit une translation.',
            items: [
              { lbl: 'a)', q: 'Périmètre du triangle image A′B′C′ (en cm) :', pts: 2, kind: 'num', ans: '19', unit: 'cm', corr: '19 cm.' },
              { lbl: 'b)', q: 'Aire du triangle image A′B′C′ (en cm²) :', pts: 2, kind: 'num', ans: '15', unit: 'cm²', corr: '15 cm².' }
            ]
          },
          {
            title: 'Exercice 5 • Repère orthonormé (4 pts)', kind: 'multi',
            intro: 'Centre de rotation O(0 ; 0) :',
            items: [
              { lbl: 'a)', q: 'Image A′ de A(5 ; 0) par rotation de 90° HORAIRE (↻) : donne l’ordonnée y′ de A′ :', pts: 2, kind: 'num', ans: '-5', corr: 'A′(0 ; −5) → y′ = −5.' },
              { lbl: 'b)', q: 'Image M′ de M(−4 ; 2) par symétrie centrale de centre O : donne l’abscisse x′ de M′ :', pts: 2, kind: 'num', ans: '4', corr: 'M′(4 ; −2) → x′ = 4.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis :',
          items: [
            { lbl: '1.', q: 'Quel est l’angle (en °) d’une rotation qui enchaîne +70° anti-horaire puis +50° anti-horaire autour du même centre O ?', ans: '120', unit: '°', corr: '70° + 50° = 120°.' },
            { lbl: '2.', q: 'Combien de fois faut-il répéter une rotation de 40° autour de O pour revenir exactement au point de départ (360°) ?', ans: '9', unit: '', corr: '360 ÷ 40 = 9 fois.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 5. CHAPITRE 13 : GRANDEURS COMPOSÉES — VITESSE, DURÉES & DÉBIT (APPROFONDI ★★)
   *    5 parties • 10 sous-compétences • 4 sections cours • D.S. A/B (14 items / 20 pts)
   * ======================================================================== */
  DATA['grandeurs-composees'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'v = d ÷ t • d = v × t • t = d ÷ v. Durées (BASE 60 !) : min → h (÷ 60) et h décimale → min (× 60). Vitesses : m/s → km/h (× 3,6) et km/h → m/s (÷ 3,6). Débit D = V ÷ t • Énergie E = P × t (kWh).',
    piege: '1) PIÈGE N° 1 AU BREVET : 2 h 15 min = 2,25 h (JAMAIS 2,15 h !) et 1,4 h = 1 h 24 min (JAMAIS 1 h 40 min !). 2) Vitesse moyenne d’un aller-retour = Distance TOTALE ÷ Temps TOTAL (JAMAIS la moyenne des 2 vitesses !).',
    coursSections: [
      {
        title: '1. Convertir les durées dans les deux sens (Base 60)',
        boxTitle: 'Règles exactes',
        boxHtml: '• <strong>Heures-minutes → Heures décimales :</strong> diviser les minutes par <strong>60</strong> : <code>h + (min ÷ 60)</code>.<br>• <strong>Heures décimales → Heures-minutes :</strong> multiplier la <strong>partie décimale</strong> par <strong>60</strong>.',
        tableHtml: `<table><tr><th>Durée h min</th><th>12 min</th><th>15 min</th><th>24 min</th><th>30 min</th><th>45 min</th><th>1 h 24</th><th>2 h 15</th></tr><tr><td><strong>Heures décimales</strong></td><td>0,2 h</td><td>0,25 h</td><td>0,4 h</td><td>0,5 h</td><td>0,75 h</td><td>1,4 h</td><td>2,25 h</td></tr></table>`,
        seyesTitle: 'Exemples (2 sens)',
        seyesLines: [
          '2 h 15 min = 2 + 15 ÷ 60 = 2,25 h.',
          '1,4 h = 1 h + (0,4 × 60 min) = 1 h 24 min.'
        ],
        counterEx: '1,4 h NE VAUT PAS 1 h 40 min ! (0,4 × 60 = 24 min). Et 2 h 15 NE VAUT PAS 2,15 h !',
        calcMethod: 'Sur Casio Collège : touche <strong>ᵒ ′ ″</strong> ! Saisis <code>2 ᵒ′″ 15 ᵒ′″ =</code> puis appuie sur <strong>S⇔D</strong> pour lire <code>2,25</code> (et inversement).'
      },
      {
        title: '2. Le triangle Vitesse / Distance / Temps',
        boxTitle: 'Les 3 formules (unités cohérentes obligatoires !)',
        boxHtml: `• <strong>v = ${fr('d', 't')}</strong> &nbsp;•&nbsp; <strong>d = v × t</strong> &nbsp;•&nbsp; <strong>t = ${fr('d', 'v')}</strong>.<br>Si d est en <strong>km</strong> et t en <strong>h</strong> → v est en <strong>km/h</strong>. Si d est en <strong>m</strong> et t en <strong>s</strong> → v est en <strong>m/s</strong>.`,
        brevetModel: '« Durée : 2 h 15 min = 2 + 15/60 = 2,25 h.<br>Vitesse moyenne : v = d ÷ t = 180 ÷ 2,25 = <strong>80 km/h</strong>. »'
      },
      {
        title: '3. Convertir m/s ⇄ km/h (La règle du 3,6)',
        boxTitle: 'Pourquoi 3,6 ?',
        boxHtml: '1 km = 1 000 m et 1 h = 3 600 s, donc 1 m/s = 3 600 m/h = <strong>3,6 km/h</strong> :<br>• <strong>m/s → km/h :</strong> multiplier par <strong>3,6</strong>.<br>• <strong>km/h → m/s :</strong> diviser par <strong>3,6</strong>.',
        seyesTitle: 'Repères utiles',
        seyesLines: [
          '10 m/s = 36 km/h   •   20 m/s = 72 km/h   •   30 m/s = 108 km/h.',
          'Trottinette à 6 m/s → 6 × 3,6 = 21,6 km/h (< 25 km/h : réglementation respectée ✓).'
        ],
        trap: 'Le nombre en km/h est TOUJOURS plus grand que le nombre en m/s !'
      },
      {
        title: '4. Grandeurs quotients & produits (Débit, Énergie kWh)',
        boxTitle: 'Formules physiques utiles au Brevet',
        boxHtml: `• <strong>Débit :</strong> D = ${fr('Volume', 'Durée')} (en L/min ou m³/h) → t = V ÷ D et V = D × t.<br>• <strong>Énergie électrique :</strong> <strong>E = P × t</strong> (Puissance P en <strong>kW</strong> × Durée t en <strong>h</strong> = Énergie E en <strong>kWh</strong>).`,
        remarques: ['Pour une vitesse moyenne sur un trajet en 2 parties, on calcule TOUJOURS : <strong>v_moy = (d₁ + d₂) ÷ (t₁ + t₂)</strong> !']
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Durées (2 sens • Base 60)',
        desc: 'Convertir h min → heures décimales ET heures décimales → h min.',
        retenir: 'min → h : ÷ 60 • partie décimale → min : × 60.',
        subSkills: [
          {
            id: 's1', label: '1. h min → h décimales',
            gen: () => {
              const hh = randInt(1, 4), mm = pick([12, 15, 18, 24, 30, 36, 42, 45, 48]);
              const sc = { h: hh, m: mm, dec: Math.round((hh + mm / 60) * 100) / 100, trap: `${hh}.${mm}` };
              const fm = Math.round((sc.m / 60) * 100) / 100;
              return {
                enonce: `Convertis <strong>${sc.h} h ${sc.m} min</strong> en <strong>heures décimales</strong> :`,
                steps: [
                  { q: `Convertis ${sc.m} min en heures (${sc.m} ÷ 60) :`, aide: `Divise ${sc.m} par 60.`, kind: 'num', ans: String(fm), unit: 'h', exp: `${sc.m} ÷ 60 = <strong>${fmtFr(fm)} h</strong>.` },
                  { q: `Ajoute ${sc.h} h :`, aide: `${sc.h} + ${fmtFr(fm)}.`, kind: 'num', ans: String(sc.dec), unit: 'h', exp: `<strong>${fmtFr(sc.dec)} h</strong>.` }
                ],
                finalQ: `Durée en heures décimales (h) :`,
                finalKind: 'num', finalAns: String(sc.dec), finalUnit: 'h',
                finalTraps: [{ match: sc.trap, msg: `⚠️ Base 60 ! ${sc.m} ÷ 60 = ${fmtFr(fm)}, donc ${fmtFr(sc.dec)} h !` }],
                corrLines: [`1 heure = 60 minutes, donc ${sc.m} min = ${fr(sc.m, 60)} h = ${fmtFr(fm)} h.`, `${sc.h} h ${sc.m} min = ${sc.h} + ${fmtFr(fm)} = ${fmtFr(sc.dec)} h.`],
                finalExp: `${sc.h} + ${sc.m}/60 = <strong>${fmtFr(sc.dec)} h</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. h décimales → minutes',
            gen: () => {
              const hh2 = randInt(1, 4), rem2 = pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8]);
              const sc = { dec: Math.round((hh2 + rem2) * 100) / 100, h: hh2, rem: rem2, m: Math.round(rem2 * 60), trap: String(Math.round(rem2 * 100)) };
              return {
                enonce: `Convertis <strong>${fmtFr(sc.dec)} h</strong> en « ${sc.h} h <strong>?</strong> min ». Combien de minutes y a-t-il après ${sc.h} h ?`,
                steps: [
                  { q: `1) Pour convertir la partie décimale (${fmtFr(sc.rem)} h) en minutes, par quel nombre multiplie-t-on ?`, aide: '1 heure contient 60 minutes (pas 100 !).', kind: 'select', choices: ['× 60', '× 100', '÷ 60'], ans: '× 60', exp: 'On multiplie toujours par 60 (base 60).' },
                  { q: `2) Calcule ${fmtFr(sc.rem)} × 60 (en min) :`, aide: `Effectue ${fmtFr(sc.rem)} × 60.`, kind: 'num', ans: String(sc.m), unit: 'min', exp: `${fmtFr(sc.rem)} × 60 = <strong>${sc.m} min</strong>.` }
                ],
                finalQ: `Nombre de minutes après ${sc.h} h :`,
                finalKind: 'num', finalAns: String(sc.m), finalUnit: 'min',
                finalTraps: [{ match: sc.trap, msg: `⚠️ Piège décimal ! Multiplie ${fmtFr(sc.rem)} par 60 (pas par 100) → ${sc.m} min !` }],
                corrLines: [`${fmtFr(sc.dec)} h = ${sc.h} h + ${fmtFr(sc.rem)} h`, `${fmtFr(sc.rem)} × 60 = ${sc.m} min`, `Donc ${fmtFr(sc.dec)} h = ${sc.h} h ${sc.m} min.`],
                finalExp: `${fmtFr(sc.dec)} h = <strong>${sc.h} h ${sc.m} min</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Calculer v, d ou t',
        desc: 'Trouver une vitesse, une distance ou une durée en minutes.',
        retenir: 'v = d ÷ t • d = v × t • t = d ÷ v.',
        subSkills: [
          {
            id: 's1', label: '1. Vitesse v = d ÷ t',
            gen: () => {
              const hv = randInt(1, 3), mv = pick([15, 30, 45]), tv = hv + mv / 60, vv = randInt(5, 25) * 4;
              const sc = { d: Math.round(vv * tv), h: hv, m: mv, t: tv, v: vv };
              return {
                enonce: `Un véhicule parcourt <strong>${sc.d} km</strong> en <strong>${sc.h} h ${sc.m} min</strong>. Calcule sa vitesse moyenne (en km/h).`,
                steps: [
                  { q: `Convertis ${sc.h} h ${sc.m} min en heures décimales :`, aide: `${sc.h} + (${sc.m} ÷ 60).`, kind: 'num', ans: String(sc.t), unit: 'h', exp: `t = <strong>${fmtFr(sc.t)} h</strong>.` },
                  { q: `Calcule v = ${sc.d} ÷ ${fmtFr(sc.t)} (en km/h) :`, aide: 'v = d ÷ t.', kind: 'num', ans: String(sc.v), unit: 'km/h', exp: `v = <strong>${sc.v} km/h</strong>.` }
                ],
                finalQ: 'Vitesse moyenne (en km/h) :',
                finalKind: 'num', finalAns: String(sc.v), finalUnit: 'km/h',
                corrLines: [`Durée : ${sc.h} h ${sc.m} min = ${sc.h} + ${fr(sc.m, 60)} = ${fmtFr(sc.t)} h.`, `v = ${fr('d', 't')} = ${fr(sc.d, fmtFr(sc.t))} = ${sc.v} km/h.`],
                finalExp: `${sc.d} ÷ ${fmtFr(sc.t)} = <strong>${sc.v} km/h</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Distance d & Durée t',
            gen: () => {
              const askD = Math.random() < 0.45;
              const sc = askD
                ? (() => { const v = randInt(3, 10) * 12, mins = pick([75, 90, 105, 120, 150]), h = Math.floor(mins / 60), m = mins % 60, d = Math.round(v * mins / 60); return { ask: 'd', q: `Un véhicule roule à <strong>${v} km/h</strong> pendant <strong>${h} h ${m ? m + ' min' : ''}</strong>. Distance parcourue (en km) ?`, ans: d, u: 'km', exp: `${v} × (${mins}/60) = ${d} km.` }; })()
                : (() => { const v = randInt(4, 12) * 10, mins = pick([30, 45, 75, 90, 105]), d = Math.round(v * mins / 60); return { ask: 't', q: `Une voiture roule à <strong>${v} km/h</strong> sur <strong>${d} km</strong>. Combien de <strong>minutes</strong> dure le trajet ?`, ans: mins, u: 'min', exp: `${d} ÷ ${v} = ${fmtFr(mins / 60)} h = ${mins} min.` }; })();
              return {
                enonce: sc.q,
                steps: [
                  { q: '1) Quelle formule du triangle Vitesse / Distance / Temps utilises-tu ?', aide: 'Distance = v × t ; Durée = d ÷ v.', kind: 'select', choices: ['d = v × t', 't = d ÷ v', 'v = d ÷ t'], ans: sc.ask === 'd' ? 'd = v × t' : 't = d ÷ v', exp: sc.ask === 'd' ? 'On utilise d = v × t.' : 'On utilise t = d ÷ v (puis × 60 pour convertir en minutes).' },
                  { q: `2) Effectue le calcul (en ${sc.u}) :`, aide: sc.ask === 'd' ? 'Convertis d’abord la durée en heures puis multiplie par v.' : 'Calcule d ÷ v en heures, puis multiplie par 60.', kind: 'num', ans: String(sc.ans), unit: sc.u, exp: sc.exp }
                ],
                finalQ: `Réponse (en ${sc.u}) :`,
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: sc.u,
                corrLines: [sc.ask === 'd' ? 'Formule : d = v × t.' : 'Formule : t = d ÷ v (puis conversion en minutes par × 60).', sc.exp],
                finalExp: sc.exp
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Convertir m/s ⇄ km/h',
        desc: 'Passer dans les deux sens (× 3,6 et ÷ 3,6) et vérifier une limite de vitesse.',
        retenir: 'm/s → km/h : × 3,6 • km/h → m/s : ÷ 3,6.',
        subSkills: [
          {
            id: 's1', label: '1. m/s → km/h (× 3,6)',
            gen: () => {
              const ms = randInt(3, 30), kmh = Math.round(ms * 3.6 * 10) / 10;
              return {
                enonce: `Convertis <strong>${ms} m/s</strong> en <strong>km/h</strong> :`,
                steps: [
                  { q: '1) Pour passer de m/s en km/h, faut-il multiplier ou diviser par 3,6 ?', aide: 'Repère : 10 m/s = 36 km/h (le nombre en km/h est plus GRAND).', kind: 'select', choices: ['Multiplier par 3,6', 'Diviser par 3,6'], ans: 'Multiplier par 3,6', exp: 'm/s → km/h : on multiplie par 3,6.' },
                  { q: `2) Calcule ${ms} × 3,6 (en km/h) :`, aide: `Multiplie ${ms} par 3,6.`, kind: 'num', ans: String(kmh), displayAns: fmtFr(kmh), unit: 'km/h', exp: `<strong>${fmtFr(kmh)} km/h</strong>.` }
                ],
                finalQ: 'Vitesse en km/h :',
                finalKind: 'num', finalAns: String(kmh), finalUnit: 'km/h',
                corrLines: ['1 m/s = 3,6 km/h.', `${ms} m/s = ${ms} × 3,6 = ${fmtFr(kmh)} km/h.`],
                finalExp: `${ms} × 3,6 = <strong>${fmtFr(kmh)} km/h</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. km/h → m/s (÷ 3,6)',
            gen: () => {
              const ms = randInt(4, 32), kmh = Math.round(ms * 3.6 * 10) / 10;
              return {
                enonce: `Convertis <strong>${kmh} km/h</strong> en <strong>m/s</strong> :`,
                steps: [
                  { q: '1) Pour passer de km/h en m/s, faut-il multiplier ou diviser par 3,6 ?', aide: 'Repère : 36 km/h = 10 m/s (le nombre en m/s est plus PETIT).', kind: 'select', choices: ['Diviser par 3,6', 'Multiplier par 3,6'], ans: 'Diviser par 3,6', exp: 'km/h → m/s : on divise par 3,6.' },
                  { q: `2) Calcule ${kmh} ÷ 3,6 (en m/s) :`, aide: `Divise ${kmh} par 3,6.`, kind: 'num', ans: String(ms), unit: 'm/s', exp: `<strong>${ms} m/s</strong>.` }
                ],
                finalQ: 'Vitesse en m/s :',
                finalKind: 'num', finalAns: String(ms), finalUnit: 'm/s',
                corrLines: ['1 m/s = 3,6 km/h.', `${kmh} km/h = ${kmh} ÷ 3,6 = ${ms} m/s.`],
                finalExp: `${kmh} ÷ 3,6 = <strong>${ms} m/s</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Débit & Énergie (kWh)',
        desc: 'Calculer un débit L/min ou une consommation électrique E = P × t.',
        retenir: 'Débit = Volume ÷ Temps • Énergie (kWh) = Puissance (kW) × Temps (h).',
        subSkills: [
          {
            id: 's1', label: '1. Débit (L/min)',
            gen: () => {
              const d = randInt(6, 25), t = randInt(5, 20), vol = d * t;
              return {
                enonce: `Un tuyau remplit <strong>${vol} L</strong> avec un débit de <strong>${d} L/min</strong>. Combien de <strong>minutes</strong> faut-il ?`,
                steps: [
                  { q: '1) Quelle formule donne la durée t à partir du Volume V et du Débit D ?', aide: 'Comme t = d ÷ v pour la vitesse, ici t = V ÷ D.', kind: 'select', choices: ['t = V ÷ D', 't = V × D', 't = D ÷ V'], ans: 't = V ÷ D', exp: 'Durée = Volume ÷ Débit.' },
                  { q: `2) Calcule t = ${vol} ÷ ${d} (en min) :`, aide: `Divise ${vol} par ${d}.`, kind: 'num', ans: String(t), unit: 'min', exp: `<strong>${t} min</strong>.` }
                ],
                finalQ: 'Durée (en min) :',
                finalKind: 'num', finalAns: String(t), finalUnit: 'min',
                corrLines: [`t = ${fr('V', 'D')} = ${fr(vol, d)} = ${t} min.`],
                finalExp: `${vol} ÷ ${d} = <strong>${t} min</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Énergie électrique (kWh)',
            gen: () => {
              const p = randInt(2, 8) / 2, t = randInt(2, 10) / 2, e = Math.round(p * t * 100) / 100;
              return {
                enonce: `Un appareil de puissance <strong>${fmtFr(p)} kW</strong> fonctionne pendant <strong>${fmtFr(t)} h</strong>. Quelle énergie (en <strong>kWh</strong>) consomme-t-il ?`,
                steps: [
                  { q: '1) Quelle formule donne l’énergie électrique E en kWh ?', aide: 'kW × h = kWh !', kind: 'select', choices: ['E = P × t', 'E = P ÷ t', 'E = P + t'], ans: 'E = P × t', exp: 'E = Puissance (kW) × Durée (h).' },
                  { q: `2) Calcule E = ${fmtFr(p)} × ${fmtFr(t)} (en kWh) :`, aide: `Multiplie ${fmtFr(p)} par ${fmtFr(t)}.`, kind: 'num', ans: String(e), displayAns: fmtFr(e), unit: 'kWh', exp: `<strong>${fmtFr(e)} kWh</strong>.` }
                ],
                finalQ: 'Énergie (en kWh) :',
                finalKind: 'num', finalAns: String(e), finalUnit: 'kWh',
                corrLines: [`E = P × t = ${fmtFr(p)} × ${fmtFr(t)} = ${fmtFr(e)} kWh.`],
                finalExp: `${fmtFr(p)} × ${fmtFr(t)} = <strong>${fmtFr(e)} kWh</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Trajet en 2 étapes (Piège moyenne)',
        desc: 'Calculer une vitesse moyenne globale : Distance totale ÷ Temps total.',
        retenir: 'Toujours calculer Distance TOTALE et Temps TOTAL (JAMAIS la moyenne des 2 vitesses !).',
        subSkills: [
          {
            id: 's1', label: '1. Aller-retour / 2 tronçons',
            gen: () => {
              const k2s = randInt(1, 3);
              const sc = pick([
                { q: `Une voiture fait <strong>${60 * k2s} km à 30 km/h</strong> (${2 * k2s} h), puis <strong>${60 * k2s} km à 60 km/h</strong> (${k2s} h). Vitesse moyenne globale (en km/h) ?`, dt: 120 * k2s, tt: 3 * k2s, ans: 40, trap: '45' },
                { q: `Une voiture fait <strong>${120 * k2s} km à 60 km/h</strong> (${2 * k2s} h), puis <strong>${120 * k2s} km à 120 km/h</strong> (${k2s} h). Vitesse moyenne globale (en km/h) ?`, dt: 240 * k2s, tt: 3 * k2s, ans: 80, trap: '90' },
                { q: `Un cycliste monte <strong>${12 * k2s} km à 12 km/h</strong> (${k2s} h), puis redescend <strong>${12 * k2s} km à 36 km/h</strong> (${20 * k2s} min). Vitesse moyenne globale (en km/h) ?`, dt: 24 * k2s, tt: `${4 * k2s}/3`, ans: 18, trap: '24' }
              ]);
              return {
                enonce: sc.q,
                steps: [
                  { q: `Quelle est la <strong>distance totale</strong> parcourue (en km) ?`, aide: 'Additionne les deux distances.', kind: 'num', ans: String(sc.dt), unit: 'km', exp: `Distance totale = <strong>${sc.dt} km</strong>.` },
                  { q: 'Divise la distance totale par la durée totale (en km/h) :', aide: 'Attention : ne fais PAS la moyenne des deux vitesses !', kind: 'num', ans: String(sc.ans), unit: 'km/h', exp: `Vitesse moyenne = <strong>${sc.ans} km/h</strong>.` }
                ],
                finalQ: 'Vitesse moyenne globale (en km/h) :',
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: 'km/h',
                finalTraps: [{ match: sc.trap, msg: `⚠️ Piège classique ! On ne fait PAS la moyenne des deux vitesses (${sc.trap}) : on divise la distance totale (${sc.dt} km) par le temps total !` }],
                corrLines: ['Pour une vitesse moyenne globale, on divise toujours la distance TOTALE par le temps TOTAL :', `v = ${fr(sc.dt, sc.tt)} = ${sc.ans} km/h.`],
                finalExp: `Distance totale (${sc.dt} km) ÷ Temps total = <strong>${sc.ans} km/h</strong>.`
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
            title: 'Exercice 1 • Conversions de durées (Base 60) (3 pts)', kind: 'multi',
            intro: 'Attention au piège décimal !',
            items: [
              { lbl: 'a)', q: 'Convertis 2 h 15 min en heures décimales (en h) :', pts: 1.5, kind: 'num', ans: '2.25', unit: 'h', corr: '2 + 15/60 = 2,25 h.' },
              { lbl: 'b)', q: 'Convertis 1,4 h en minutes totales (ou donne le nombre de minutes après 1 h : 1 h ? min) — saisis les minutes totales :', pts: 1.5, kind: 'num', ans: '84', unit: 'min', corr: '1,4 × 60 = 84 min (= 1 h 24 min).' }
            ]
          },
          {
            title: 'Exercice 2 • Triangle Vitesse / Distance / Temps (5 pts)', kind: 'multi',
            intro: 'Rédige la formule et les conversions sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Une voiture parcourt 180 km en 2 h 15 min. Vitesse moyenne (en km/h) :', pts: 2, kind: 'num', ans: '80', unit: 'km/h', corr: '180 ÷ 2,25 = 80 km/h.' },
              { lbl: 'b)', q: 'Un scooter roule à 45 km/h pendant 1 h 20 min (= 4/3 h). Distance parcourue (en km) :', pts: 1.5, kind: 'num', ans: '60', unit: 'km', corr: '45 × (80/60) = 60 km.' },
              { lbl: 'c)', q: 'Combien de MINUTES faut-il pour parcourir 120 km à 80 km/h ?', pts: 1.5, kind: 'num', ans: '90', unit: 'min', corr: '120 ÷ 80 = 1,5 h = 90 min.' }
            ]
          },
          {
            title: 'Exercice 3 • Conversions m/s ⇄ km/h & Réglementation (5 pts)', kind: 'multi',
            intro: 'Rappel : 1 m/s = 3,6 km/h.',
            items: [
              { lbl: 'a)', q: 'Une trottinette roule à 6 m/s. Quelle est sa vitesse en km/h ?', pts: 2, kind: 'num', ans: '21.6', unit: 'km/h', corr: '6 × 3,6 = 21,6 km/h.' },
              { lbl: 'b)', q: 'Respecte-t-elle la limite réglementaire de 25 km/h ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 21,6 < 25 km/h.' },
              { lbl: 'c)', q: 'Sur la route des Tamarins, une voiture roule à 108 km/h. Convertis en m/s :', pts: 2, kind: 'num', ans: '30', unit: 'm/s', corr: '108 ÷ 3,6 = 30 m/s.' }
            ]
          },
          {
            title: 'Exercice 4 • Débit & Énergie électrique (4 pts)', kind: 'multi',
            intro: 'Deux autres grandeurs composées du programme.',
            items: [
              { lbl: 'a)', q: 'Un tuyau remplit un bassin de 120 L à 15 L/min. Durée (en min) :', pts: 2, kind: 'num', ans: '8', unit: 'min', corr: '120 ÷ 15 = 8 min.' },
              { lbl: 'b)', q: 'Un four de 2,5 kW fonctionne pendant 1 h 30 min (= 1,5 h). Énergie consommée (en kWh) :', pts: 2, kind: 'num', ans: '3.75', unit: 'kWh', corr: '2,5 × 1,5 = 3,75 kWh.' }
            ]
          },
          {
            title: 'Exercice 5 • Vrai ou Faux (3 pts)', kind: 'multi',
            intro: 'Justifie sur feuille.',
            items: [
              { lbl: 'a)', q: '1 h 30 min s’écrit 1,3 h en écriture décimale.', pts: 1.5, kind: 'vf', ans: 'faux', corr: 'Faux : 1 h 30 = 1,5 h.' },
              { lbl: 'b)', q: 'Une vitesse de 10 m/s est égale à 36 km/h.', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai : 10 × 3,6 = 36 km/h.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis de vitesse moyenne :',
          items: [
            { lbl: '1.', q: 'Un cycliste monte un col de 12 km à 12 km/h (1 h), puis redescend les mêmes 12 km à 36 km/h (20 min). Vitesse moyenne sur l’aller-retour (en km/h) ?', ans: '18', unit: 'km/h', corr: '24 km ÷ (4/3 h) = 18 km/h (et non 24 km/h !).' },
            { lbl: '2.', q: 'Convertis 1,35 h en minutes (nombre entier) :', ans: '81', unit: 'min', corr: '1,35 × 60 = 81 min.' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Conversions de durées (3 pts)', kind: 'multi',
            intro: 'Base 60.',
            items: [
              { lbl: 'a)', q: 'Convertis 1 h 45 min en heures décimales (en h) :', pts: 1.5, kind: 'num', ans: '1.75', unit: 'h', corr: '1 + 45/60 = 1,75 h.' },
              { lbl: 'b)', q: 'Convertis 2,2 h en minutes totales :', pts: 1.5, kind: 'num', ans: '132', unit: 'min', corr: '2,2 × 60 = 132 min (= 2 h 12 min).' }
            ]
          },
          {
            title: 'Exercice 2 • Vitesse, Distance & Durée (5 pts)', kind: 'multi',
            intro: 'Rédige sur ta copie.',
            items: [
              { lbl: 'a)', q: 'Un bus parcourt 210 km en 2 h 30 min. Vitesse moyenne (en km/h) :', pts: 2, kind: 'num', ans: '84', unit: 'km/h', corr: '210 ÷ 2,5 = 84 km/h.' },
              { lbl: 'b)', q: 'Combien de MINUTES faut-il pour parcourir 45 km à 90 km/h ?', pts: 1.5, kind: 'num', ans: '30', unit: 'min', corr: '45 ÷ 90 = 0,5 h = 30 min.' },
              { lbl: 'c)', q: 'Un train roule à 120 km/h pendant 1 h 30 min. Distance parcourue (en km) :', pts: 1.5, kind: 'num', ans: '180', unit: 'km', corr: '120 × 1,5 = 180 km.' }
            ]
          },
          {
            title: 'Exercice 3 • Conversions m/s ⇄ km/h & Dépassement (5 pts)', kind: 'multi',
            intro: 'Utilise la règle du 3,6.',
            items: [
              { lbl: 'a)', q: 'Une draisienne débridée roule à 8 m/s. Quelle est sa vitesse en km/h ?', pts: 2, kind: 'num', ans: '28.8', unit: 'km/h', corr: '8 × 3,6 = 28,8 km/h.' },
              { lbl: 'b)', q: 'Respecte-t-elle la limite réglementaire de 25 km/h ?', pts: 1, kind: 'yn', ans: 'non', corr: 'Non : 28,8 > 25 km/h.' },
              { lbl: 'c)', q: 'Convertis 72 km/h en m/s :', pts: 2, kind: 'num', ans: '20', unit: 'm/s', corr: '72 ÷ 3,6 = 20 m/s.' }
            ]
          },
          {
            title: 'Exercice 4 • Débit & Énergie (4 pts)', kind: 'multi',
            intro: 'Calcule avec les bonnes unités.',
            items: [
              { lbl: 'a)', q: 'Un robinet débite 12 L/min. Combien de minutes pour remplir 180 L ?', pts: 2, kind: 'num', ans: '15', unit: 'min', corr: '180 ÷ 12 = 15 min.' },
              { lbl: 'b)', q: 'Un radiateur de 3 kW fonctionne pendant 2 h 30 min (= 2,5 h). Énergie consommée (en kWh) :', pts: 2, kind: 'num', ans: '7.5', unit: 'kWh', corr: '3 × 2,5 = 7,5 kWh.' }
            ]
          },
          {
            title: 'Exercice 5 • Vrai ou Faux (3 pts)', kind: 'multi',
            intro: 'Justifie sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Pour passer de m/s en km/h, on divise par 3,6.', pts: 1.5, kind: 'vf', ans: 'faux', corr: 'Faux : on MULTIPLIE par 3,6.' },
              { lbl: 'b)', q: '2 h 24 min est égal à 2,4 h.', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai : 24 ÷ 60 = 0,4.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis :',
          items: [
            { lbl: '1.', q: 'Une voiture fait 120 km à 60 km/h (2 h), puis 120 km à 120 km/h (1 h). Vitesse moyenne sur les 240 km (en km/h) ?', ans: '80', unit: 'km/h', corr: '240 ÷ 3 = 80 km/h (et non 90 km/h !).' },
            { lbl: '2.', q: 'Un guépard court à 90 km/h. Quelle distance (en m) parcourt-il en 1 seconde ?', ans: '25', unit: 'm', corr: '90 ÷ 3,6 = 25 m/s → 25 m en 1 s.' }
          ]
        }
      }
    }
  };
})();
