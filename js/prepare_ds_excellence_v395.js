/* ==========================================================================
 * 🏅 CONTENU EXCELLENCE ★★★ (v395) — TRIO CALCULATOIRE INTÉGRAL
 *   1. Ch. 3 — Nombres relatifs (7 sections cours • 5 parties • 13 sous-compétences paramétriques)
 *   2. Ch. 5 — Calcul littéral & Équations (Saisie algébrique libre • 6 parties • 14 sous-compétences)
 *   3. Ch. 4 — Fractions (Entiers & Relatifs • 6 parties • 13 sous-compétences paramétriques)
 * Chaque exercice dispose de :
 *   • Générateur paramétrique infini (entiers & décimaux)
 *   • 3 à 4 micro-étapes cognitives (menus déroulants + saisie libre + 2 essais)
 *   • Bloc « Correction rédigée » en colonne (style copie double sur Seyès)
 * ========================================================================== */
(function () {
  'use strict';

  const DATA = (window.PH_PREP_DS_DATA = window.PH_PREP_DS_DATA || {});

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const lcm = (a, b) => (a && b) ? Math.abs(a * b) / gcd(a, b) : 1;
  const round2 = (n) => Math.round(n * 100) / 100;
  const fmtFr = (n, dec = 2) => {
    const p = Math.pow(10, dec);
    return String(Math.round(n * p) / p).replace('.', ',');
  };
  const fmtS = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const fmtPlusS = (n) => (n > 0 ? `+${fmtFr(n)}` : (n < 0 ? `−${fmtFr(Math.abs(n))}` : '0'));
  const parPlus = (n) => (n > 0 ? `(+${fmtFr(n)})` : (n < 0 ? `(−${fmtFr(Math.abs(n))})` : '0'));
  const parNeg = (n) => (n < 0 ? `(−${fmtFr(Math.abs(n))})` : fmtFr(n));
  const fr = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const frPlain = (n, d) => { const g = gcd(n, d); const sn = n / g, sd = d / g; return sd === 1 ? String(sn) : `${sn}/${sd}`; };
  const frSimp = (n, d) => {
    const g = gcd(n, d);
    const sn = n / g, sd = d / g;
    if (sd === 1) return fmtS(sn);
    return (sn < 0 ? '−' : '') + fr(Math.abs(sn), sd);
  };

  function fmtLinPoly(a, b, c) {
    // Formats ax² + bx + c cleanly in French math typography
    const parts = [];
    if (a) parts.push(a === 1 ? 'x²' : (a === -1 ? '−x²' : `${fmtS(a)}x²`));
    if (b) {
      const absB = Math.abs(b);
      const bTerm = absB === 1 ? 'x' : `${fmtFr(absB)}x`;
      if (!parts.length) parts.push(b < 0 ? `−${bTerm}` : bTerm);
      else parts.push(b < 0 ? `− ${bTerm}` : `+ ${bTerm}`);
    }
    if (c || !parts.length) {
      if (!parts.length) parts.push(fmtS(c));
      else parts.push(c < 0 ? `− ${fmtFr(Math.abs(c))}` : `+ ${fmtFr(c)}`);
    }
    return parts.join(' ');
  }

  /* ========================================================================
   * 1. CHAPITRE 3 : NOMBRES RELATIFS (EXCELLENCE ★★★)
   *    7 sections cours • 5 parties • 13 sous-compétences paramétriques • D.S. A/B (18 items)
   * ======================================================================== */
  function genAddRel(isDec) {
    const sameSign = Math.random() < 0.45;
    let a, b;
    if (isDec) {
      const m1 = randInt(12, 95) / 10;
      let m2 = randInt(12, 95) / 10;
      while (Math.abs(m1 - m2) < 0.5) m2 = randInt(12, 95) / 10;
      if (sameSign) {
        const s = Math.random() < 0.65 ? -1 : 1;
        a = round2(s * m1); b = round2(s * m2);
      } else {
        const s = Math.random() < 0.5 ? -1 : 1;
        a = round2(s * m1); b = round2(-s * m2);
      }
    } else {
      const m1 = randInt(3, 18);
      let m2 = randInt(3, 18);
      while (m1 === m2) m2 = randInt(3, 18);
      if (sameSign) {
        const s = Math.random() < 0.6 ? -1 : 1;
        a = s * m1; b = s * m2;
      } else {
        const s = Math.random() < 0.5 ? -1 : 1;
        a = s * m1; b = -s * m2;
      }
    }
    const da = round2(Math.abs(a)), db = round2(Math.abs(b));
    const res = round2(a + b);
    const dist = round2(Math.abs(res));
    const isPos = res > 0;
    const big = da > db ? a : b;
    const bigD = Math.max(da, db), smD = Math.min(da, db);
    const signWord = isPos ? 'positif' : 'négatif';
    const relWord = sameSign ? 'de même signe' : 'de signes contraires';

    const corrLine = sameSign
      ? `${parPlus(a)} + ${parPlus(b)} = ${isPos ? '+' : '−'}(${fmtFr(da)} + ${fmtFr(db)}) = ${parPlus(res)}`
      : `${parPlus(a)} + ${parPlus(b)} = ${isPos ? '+' : '−'}(${fmtFr(bigD)} − ${fmtFr(smD)}) = ${parPlus(res)}`;

    return {
      enonce: `Calcule <strong>${parPlus(a)} + ${parPlus(b)}</strong>.`,
      steps: [
        {
          q: `Les nombres ${parPlus(a)} et ${parPlus(b)} sont-ils de même signe ou de signes contraires ?`,
          aide: 'Regarde le signe écrit devant chacun des deux nombres.',
          kind: 'select', choices: ['de même signe', 'de signes contraires'], ans: relWord,
          exp: `${parPlus(a)} est ${a > 0 ? 'positif' : 'négatif'} et ${parPlus(b)} est ${b > 0 ? 'positif' : 'négatif'}, donc ils sont <strong>${relWord}</strong>.`
        },
        {
          q: sameSign
            ? 'On additionne les distances à zéro. Quelle est la distance à zéro du résultat ?'
            : 'On soustrait les distances à zéro, la plus grande moins la plus petite. Quelle est la distance à zéro du résultat ?',
          aide: sameSign
            ? `Les distances à zéro sont ${fmtFr(da)} et ${fmtFr(db)}. Additionne-les.`
            : `Les distances à zéro sont ${fmtFr(da)} et ${fmtFr(db)}. Calcule ${fmtFr(bigD)} − ${fmtFr(smD)}.`,
          kind: 'num', ans: String(dist), displayAns: fmtFr(dist),
          exp: sameSign ? `${fmtFr(da)} + ${fmtFr(db)} = <strong>${fmtFr(dist)}</strong>.` : `${fmtFr(bigD)} − ${fmtFr(smD)} = <strong>${fmtFr(dist)}</strong>.`
        },
        {
          q: 'Quel est le signe du résultat ?',
          aide: sameSign
            ? 'Le résultat a le signe commun aux deux nombres.'
            : 'Le résultat prend le signe du nombre qui a la plus grande distance à zéro.',
          kind: 'select', choices: ['positif', 'négatif'], ans: signWord,
          exp: sameSign
            ? `Les deux nombres sont ${signWord}s, donc le résultat est <strong>${signWord}</strong>.`
            : `${parPlus(big)} a la plus grande distance à zéro, donc le résultat est <strong>${signWord}</strong>.`
        },
        {
          q: `Quel est le résultat de ${parPlus(a)} + ${parPlus(b)} ?`,
          aide: 'Écris la distance à zéro trouvée, précédée du signe trouvé.',
          kind: 'num', ans: String(res), displayAns: fmtS(res),
          exp: `${parPlus(a)} + ${parPlus(b)} = <strong>${parPlus(res)}</strong>.`
        }
      ],
      finalQ: 'Quel est le résultat ?',
      finalKind: 'num', finalAns: String(res),
      finalTraps: [
        { match: String(-res), msg: '⚠️ Vérifie le signe du résultat (signe commun si même signe, ou signe du plus éloigné de 0 si signes contraires) !' }
      ],
      corrLines: [corrLine],
      finalExp: corrLine
    };
  }

  function genSubRel(isDec) {
    let a, b;
    if (isDec) {
      a = round2((Math.random() < 0.55 ? -1 : 1) * randInt(14, 92) / 10);
      b = round2((Math.random() < 0.65 ? -1 : 1) * randInt(14, 92) / 10);
      while (Math.abs(a - b) < 0.4) b = round2(-b);
    } else {
      a = (Math.random() < 0.55 ? -1 : 1) * randInt(3, 16);
      b = (Math.random() < 0.65 ? -1 : 1) * randInt(3, 16);
      while (a === b) b = -b;
    }
    const oppB = round2(-b);
    const res = round2(a - b);
    const simpStr = `${fmtS(a)} ${oppB >= 0 ? '+ ' + fmtFr(oppB) : '− ' + fmtFr(Math.abs(oppB))}`;
    return {
      enonce: `Calcule <strong>${parPlus(a)} − ${parPlus(b)}</strong>.`,
      steps: [
        {
          q: `Pour soustraire ${parPlus(b)}, on ajoute son opposé. Quel est l’opposé de ${parPlus(b)} ?`,
          aide: 'L’opposé a la même distance à zéro mais le signe contraire.',
          kind: 'num', ans: String(oppB), displayAns: fmtPlusS(oppB),
          exp: `L’opposé de ${parPlus(b)} est <strong>${parPlus(oppB)}</strong>.`
        },
        {
          q: `Écris le calcul simplifié <strong>sans parenthèses</strong> :`,
          aide: `Transforme en ${parPlus(a)} + ${parPlus(oppB)}, puis supprime le + d’addition, les parenthèses et un éventuel + en début de calcul.`,
          kind: 'simp', ans: simpStr, displayAns: simpStr,
          exp: `L’écriture simplifiée est <strong>${simpStr}</strong>.`
        },
        {
          q: `Calcule maintenant <strong>${simpStr}</strong> :`,
          aide: `Additionne ${parPlus(a)} et ${parPlus(oppB)}.`,
          kind: 'num', ans: String(res), displayAns: fmtS(res),
          exp: `${simpStr} = <strong>${fmtS(res)}</strong>.`
        }
      ],
      finalQ: 'Quel est le résultat ?',
      finalKind: 'num', finalAns: String(res),
      finalTraps: [{ match: String(round2(a + b)), msg: `⚠️ Attention : soustraire ${parPlus(b)} revient à AJOUTER ${parPlus(oppB)} !` }],
      corrLines: [
        `${parPlus(a)} − ${parPlus(b)} = ${parPlus(a)} + ${parPlus(oppB)}`,
        `= ${simpStr}`,
        `= ${fmtS(res)}`
      ],
      finalExp: `${parPlus(a)} − ${parPlus(b)} = ${parPlus(a)} + ${parPlus(oppB)} = <strong>${fmtS(res)}</strong>.`
    };
  }

  function genAlgSum(isDec) {
    // 4 or 5 terms: A = (±t0) op1 (±t1) op2 (±t2) op3 (±t3)
    const count = 4;
    const vals = [];
    const ops = [];
    const rawNums = [];
    // Ensure at least 2 positives and 2 negatives in final simplified sum
    const signs = [1, 1, -1, -1].sort(() => Math.random() - 0.5);
    for (let i = 0; i < count; i++) {
      const mag = isDec ? (randInt(15, 95) / 10) : randInt(2, 14);
      const effVal = round2(signs[i] * mag);
      vals.push(effVal);
      if (i === 0) {
        ops.push('');
        rawNums.push(effVal);
      } else {
        const useSub = Math.random() < 0.55;
        ops.push(useSub ? '−' : '+');
        rawNums.push(useSub ? round2(-effVal) : effVal);
      }
    }
    const exprFull = rawNums.map((v, i) => (i === 0 ? parPlus(v) : `${ops[i]} ${parPlus(v)}`)).join(' ');
    const simpExpr = vals.map((v, i) => (i === 0 ? fmtS(v) : (v >= 0 ? `+ ${fmtFr(v)}` : `− ${fmtFr(Math.abs(v))}`))).join(' ');

    const posList = vals.filter(v => v > 0);
    const negAbsList = vals.filter(v => v < 0).map(v => round2(Math.abs(v)));
    const sumPos = round2(posList.reduce((s, v) => s + v, 0));
    const sumNegAbs = round2(negAbsList.reduce((s, v) => s + v, 0));
    const res = round2(sumPos - sumNegAbs);

    const groupLine = `${posList.map((v, i) => (i === 0 ? fmtFr(v) : `+ ${fmtFr(v)}`)).join(' ')} ${negAbsList.map(v => `− ${fmtFr(v)}`).join(' ')}`;
    const parGroupLine = `(${posList.map(v => fmtFr(v)).join(' + ')}) − (${negAbsList.map(v => fmtFr(v)).join(' + ')})`;

    return {
      enonce: `Calcule <strong>A = ${exprFull}</strong> en détaillant les étapes.`,
      steps: [
        {
          q: 'Transforme les soustractions en additions, puis écris l’expression <strong>sans parenthèses</strong>. Quelle écriture obtiens-tu ?',
          aide: '−(+a) devient −a, −(−a) devient +a, +(+a) devient +a, +(−a) devient −a. Supprime le + au tout début s’il y en a un.',
          kind: 'simp', ans: simpExpr, displayAns: simpExpr, placeholder: 'Ex : 4 − 11 − 6 + 10',
          exp: `A = <strong>${simpExpr}</strong>.`
        },
        {
          q: 'Quelle est la <strong>somme des nombres positifs</strong> ?',
          aide: `Additionne les termes positifs : ${posList.map(v => fmtFr(v)).join(' + ')}.`,
          kind: 'num', ans: String(sumPos), displayAns: fmtFr(sumPos),
          exp: `${posList.map(v => fmtFr(v)).join(' + ')} = <strong>${fmtFr(sumPos)}</strong>.`
        },
        {
          q: 'Additionne les <strong>distances à zéro des nombres précédés du signe −</strong>. Quel nombre obtiens-tu ?',
          aide: `Additionne ${negAbsList.map(v => fmtFr(v)).join(' + ')} (sans le signe −).`,
          kind: 'num', ans: String(sumNegAbs), displayAns: fmtFr(sumNegAbs),
          exp: `${negAbsList.map(v => fmtFr(v)).join(' + ')} = <strong>${fmtFr(sumNegAbs)}</strong>.`
        },
        {
          q: `On a maintenant <strong>A = ${fmtFr(sumPos)} − ${fmtFr(sumNegAbs)}</strong>. Quelle est la valeur de A ?`,
          aide: `Calcule ${fmtFr(sumPos)} − ${fmtFr(sumNegAbs)} (positif si ${fmtFr(sumPos)} > ${fmtFr(sumNegAbs)}, négatif sinon).`,
          kind: 'num', ans: String(res), displayAns: fmtS(res),
          exp: `A = ${fmtFr(sumPos)} − ${fmtFr(sumNegAbs)} = <strong>${fmtS(res)}</strong>.`
        }
      ],
      finalQ: 'Quelle est la valeur de A ?',
      finalKind: 'num', finalAns: String(res),
      corrLines: [
        `A = ${exprFull}`,
        `A = ${simpExpr}`,
        `A = ${groupLine}`,
        `A = ${parGroupLine}`,
        `A = ${fmtFr(sumPos)} − ${fmtFr(sumNegAbs)}`,
        `A = ${fmtS(res)}`
      ],
      finalExp: `A = ${simpExpr} = ${fmtFr(sumPos)} − ${fmtFr(sumNegAbs)} = <strong>${fmtS(res)}</strong>.`
    };
  }

  DATA['nombres-relatifs'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Pour chaque opération, on s’occupe d’abord du signe du résultat, puis de sa distance à zéro. Dans un long calcul, on respecte les priorités opératoires : parenthèses/crochets intérieurs → carrés → × et ÷ → + et −.',
    piege: '1) La règle « moins par moins = plus » ne vaut QUE pour × et ÷ (jamais pour une addition : (−4) + (−5) = −9 !). 2) (−6)² = +36 mais −6² = −36 ! 3) On ne divise jamais par 0.',
    coursSections: [
      {
        title: '1. Additionner deux nombres relatifs',
        domain: 'La <strong>distance à zéro</strong> d’un nombre relatif, c’est le nombre sans son signe (celle de −7 est 7, celle de +3 est 3).',
        boxTitle: 'Règles d’addition',
        boxHtml: '• <strong>Deux nombres de même signe :</strong> 1) on <strong>additionne</strong> les distances à zéro ; 2) on garde le <strong>signe commun</strong>.<br>• <strong>Deux nombres de signes contraires :</strong> 1) on <strong>soustrait</strong> les distances à zéro (la plus grande moins la plus petite) ; 2) on donne au résultat le <strong>signe du nombre ayant la plus grande distance à zéro</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '(−4) + (−2) = −(4 + 2) = (−6)   •   (+3) + (+7) = +(3 + 7) = (+10)',
          '(+3) + (−7) = −(7 − 3) = (−4)   •   (−5) + (+8) = +(8 − 5) = (+3)'
        ],
        remarques: ['La somme de deux nombres opposés est toujours égale à 0 : <strong>(−7) + (+7) = 0</strong>.'],
        counterEx: '(−4) + (−2) = −6 et JAMAIS +6 : c’est une addition, pas une multiplication !'
      },
      {
        title: '2. Soustraire un nombre relatif',
        boxTitle: 'Règle',
        boxHtml: 'Pour <strong>soustraire</strong> un nombre relatif, on <strong>ajoute son opposé</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '(+7) − (−4) = (+7) + (+4) = (+11)',
          '(−8) − (+5) = (−8) + (−5) = (−13)'
        ]
      },
      {
        title: '3. Simplifier l’écriture (sans parenthèses)',
        boxTitle: 'Méthode en 3 étapes',
        boxHtml: '1) On transforme les soustractions en additions.<br>2) On supprime les signes + des additions et les parenthèses autour des nombres.<br>3) On supprime le signe + d’un nombre placé en début de calcul.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '(−5) + (+3) = −5 + 3 = −2',
          '(−7) − (+2) = (−7) + (−2) = −7 − 2 = −9',
          '(+4) − (−6) = (+4) + (+6) = 4 + 6 = 10'
        ],
        remarques: ['Dans une écriture simplifiée, <strong>7 − 13</strong> signifie (+7) + (−13), et <strong>−4 − 5</strong> signifie (−4) + (−5).']
      },
      {
        title: '4. Calculer une somme algébrique',
        boxTitle: 'Méthode en 3 temps',
        boxHtml: 'Une <strong>somme algébrique</strong> est une suite d’additions et de soustractions :<br>1) Transformer en écriture sans parenthèses.<br>2) Regrouper les nombres positifs d’un côté et les nombres négatifs de l’autre.<br>3) Calculer chaque groupe, puis terminer la soustraction.',
        seyesTitle: 'Exemple rédigé en colonne',
        seyesLines: [
          'A = (−7) + (+5) − (−9) + (+2) − (+6)',
          'A = −7 + 5 + 9 + 2 − 6',
          'A = 5 + 9 + 2 − 7 − 6',
          'A = (5 + 9 + 2) − (7 + 6)',
          'A = 16 − 13',
          'A = 3'
        ],
        remarques: ['<strong>Astuce :</strong> si l’expression contient deux nombres opposés (ex. +7 et −7), on peut les <strong>barrer</strong> immédiatement car leur somme vaut 0 !']
      },
      {
        title: '5. Multiplier et diviser deux nombres relatifs',
        domain: 'La division se note avec le signe <strong>:</strong> ou le signe <strong>÷</strong>. On ne divise <strong>jamais par 0</strong>.',
        boxTitle: 'Règle des signes',
        boxHtml: 'On multiplie (ou divise) les distances à zéro, puis on applique la règle des signes :<br>• Deux nombres de <strong>même signe</strong> donnent un résultat <strong>positif (+)</strong>.<br>• Deux nombres de <strong>signes contraires</strong> donnent un résultat <strong>négatif (−)</strong>.',
        seyesTitle: 'Exemples (entiers et décimaux)',
        seyesLines: [
          '(−4) × (−2,5) = +(4 × 2,5) = 10',
          '0,2 × (−14) = −(0,2 × 14) = −2,8',
          '65 : (−5) = −(65 : 5) = −13'
        ]
      },
      {
        title: '6. Produit de plusieurs facteurs & Nombre manquant',
        boxTitle: 'Compter les facteurs négatifs',
        boxHtml: '• <strong>Signe d’un produit :</strong> on compte les facteurs négatifs non nuls. Nombre <strong>pair → positif</strong> • Nombre <strong>impair → négatif</strong>.<br>• <strong>Nombre manquant (4 × … = −20) :</strong> on trouve d’abord son <strong>signe</strong> avec la règle des signes, puis sa <strong>distance à zéro</strong> par division (20 : 4 = 5 → −5).',
        seyesTitle: 'Exemple',
        seyesLines: [
          'H = (−6) × 7 × (−8) × (−9)',
          'H contient 3 facteurs négatifs. 3 est impair, donc H est négatif.'
        ]
      },
      {
        title: '7. Priorités opératoires (Parenthèses, Crochets & Carrés)',
        boxTitle: 'Ordre obligatoire des calculs',
        boxHtml: '1) Les calculs entre <strong>parenthèses ou entre crochets</strong>, en commençant par les plus intérieurs.<br>2) Les <strong>carrés</strong>.<br>3) Les <strong>multiplications et divisions</strong>, de gauche à droite.<br>4) Les <strong>additions et soustractions</strong>, de gauche à droite.',
        seyesTitle: 'Exemples en colonne',
        seyesLines: [
          '14 − 10 × 2 = 14 − 20 = −6',
          '[9 − (2 + 4)] × (−3) = [9 − 6] × (−3) = 3 × (−3) = −9'
        ],
        remarques: ['Le carré d’un nombre négatif est toujours positif : <strong>(−6)² = (−6) × (−6) = 36</strong> (mais attention : −6² = −36 !).'],
        calcMethod: 'Pour saisir un nombre négatif sur calculatrice, utilise la touche <strong>(−)</strong> et mets des parenthèses autour d’une base négative avant d’appuyer sur <strong>x²</strong>.'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Additionner',
        desc: 'Même signe ou signes contraires, avec des entiers puis des décimaux (en 4 micro-étapes).',
        retenir: 'Pour deux nombres de même signe, on additionne les distances à zéro et on garde le signe commun. Pour deux nombres de signes contraires, on soustrait les distances à zéro et on prend le signe du nombre qui a la plus grande distance à zéro.',
        subSkills: [
          { id: 's1', label: '1. Nombres entiers', gen: () => genAddRel(false) },
          { id: 's2', label: '2. Nombres décimaux', gen: () => genAddRel(true) }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Soustraire et simplifier',
        desc: 'Ajouter l’opposé (entiers & décimaux), puis écrire le calcul sans parenthèses.',
        retenir: 'Pour soustraire un nombre relatif, on ajoute son opposé. Puis on supprime les + d’addition et les parenthèses.',
        subSkills: [
          { id: 's1', label: '1. Soustraire (entiers)', gen: () => genSubRel(false) },
          { id: 's2', label: '2. Soustraire (décimaux)', gen: () => genSubRel(true) },
          {
            id: 's3', label: '3. Simplifier l’écriture', courseIdx: 2,
            retenir: '−(+a) → −a • −(−a) → +a • +(+a) → +a • +(−a) → −a • Pas de signe + tout au début.',
            gen: () => {
              const a = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 12);
              const bEff = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 12);
              const cEff = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 12);
              const op1 = Math.random() < 0.55 ? '−' : '+', bRaw = op1 === '−' ? -bEff : bEff;
              const op2 = Math.random() < 0.55 ? '−' : '+', cRaw = op2 === '−' ? -cEff : cEff;
              const full = `${parPlus(a)} ${op1} ${parPlus(bRaw)} ${op2} ${parPlus(cRaw)}`;
              const simp = `${fmtS(a)} ${bEff >= 0 ? '+ ' + bEff : '− ' + Math.abs(bEff)} ${cEff >= 0 ? '+ ' + cEff : '− ' + Math.abs(cEff)}`;
              const res = a + bEff + cEff;
              return {
                enonce: `Simplifie l’écriture (sans parenthèses), puis calcule : <strong>B = ${full}</strong>.`,
                steps: [
                  {
                    q: 'Écris B <strong>sans parenthèses</strong> (et sans + au début) :',
                    aide: 'Transforme d’abord chaque soustraction en addition de l’opposé, puis enlève parenthèses et + d’addition.',
                    kind: 'simp', ans: simp, displayAns: simp, placeholder: 'Ex : −7 + 4 − 9',
                    exp: `B = <strong>${simp}</strong>.`
                  },
                  {
                    q: `Calcule maintenant <strong>${simp}</strong> :`,
                    aide: 'Regroupe les positifs et les négatifs, puis termine.',
                    kind: 'num', ans: String(res), displayAns: fmtS(res),
                    exp: `B = <strong>${fmtS(res)}</strong>.`
                  }
                ],
                finalQ: 'Écriture simplifiée sans parenthèses de B :',
                finalKind: 'simp', finalAns: simp, finalPlaceholder: 'Ex : −7 + 4 − 9',
                corrLines: [`B = ${full}`, `B = ${simp}`, `B = ${fmtS(res)}`],
                finalExp: `B = <strong>${simp}</strong> (= ${fmtS(res)}).`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 3, title: '3. Sommes algébriques',
        desc: 'Plusieurs additions et soustractions à la suite (entiers puis décimaux).',
        retenir: 'On écrit l’expression sans parenthèses, on regroupe les nombres positifs et les nombres négatifs, puis on termine le calcul.',
        subSkills: [
          { id: 's1', label: '1. Nombres entiers', gen: () => genAlgSum(false) },
          { id: 's2', label: '2. Nombres décimaux', gen: () => genAlgSum(true) }
        ]
      },
      {
        id: 'p4', courseIdx: 4, title: '4. Multiplier et diviser',
        desc: 'Règle des signes (entiers & décimaux), signe de plusieurs facteurs et nombre manquant.',
        retenir: 'Mêmes signes → positif (+) • Signes contraires → négatif (−). Produit de plusieurs facteurs : pair de « − » → +, impair → −.',
        subSkills: [
          {
            id: 's1', label: '1. Produits & Quotients (décimaux)',
            gen: () => {
              const mode = pick(['mul_int', 'mul_dec', 'div']);
              let expr, a, b, dist, res, opSym;
              if (mode === 'mul_int') {
                a = (Math.random() < 0.6 ? -1 : 1) * randInt(3, 12);
                b = (Math.random() < 0.6 ? -1 : 1) * randInt(2, 9);
                if (a > 0 && b > 0) a = -a;
                res = a * b; dist = Math.abs(res); opSym = '×';
                expr = `${parNeg(a)} × ${parNeg(b)}`;
              } else if (mode === 'mul_dec') {
                const pr = pick([[4, 2.5], [2, 3.5], [0.2, 14], [0.5, 18], [5, 1.6], [0.4, 15], [8, 1.5], [0.5, 24]]);
                const s1 = Math.random() < 0.6 ? -1 : 1;
                const s2 = s1 > 0 ? -1 : (Math.random() < 0.55 ? -1 : 1);
                a = round2(s1 * pr[0]); b = round2(s2 * pr[1]);
                res = round2(a * b); dist = round2(Math.abs(res)); opSym = '×';
                expr = `${parNeg(a)} × ${parNeg(b)}`;
              } else {
                const bv = pick([3, 4, 5, 6, 7, 8, 9]), qv = randInt(4, 15);
                const s1 = Math.random() < 0.6 ? -1 : 1;
                const s2 = s1 > 0 ? -1 : (Math.random() < 0.5 ? -1 : 1);
                b = s2 * bv; res = (s1 * s2) * qv; a = res * b; dist = qv; opSym = ':';
                expr = `${parNeg(a)} : ${parNeg(b)}`;
              }
              const isPos = res > 0, sw = isPos ? 'positif' : 'négatif';
              return {
                enonce: `Calcule <strong>${expr}</strong>.`,
                steps: [
                  {
                    q: 'Quel est le signe du résultat ?',
                    aide: isPos ? 'Les deux nombres ont le même signe.' : 'Les deux nombres sont de signes contraires.',
                    kind: 'select', choices: ['positif', 'négatif'], ans: sw,
                    exp: isPos ? 'Mêmes signes → résultat <strong>positif</strong>.' : 'Signes contraires → résultat <strong>négatif</strong>.'
                  },
                  {
                    q: `Quelle est la distance à zéro du résultat (${fmtFr(Math.abs(a))} ${opSym} ${fmtFr(Math.abs(b))}) ?`,
                    aide: `Effectue ${fmtFr(Math.abs(a))} ${opSym} ${fmtFr(Math.abs(b))} sans t’occuper des signes.`,
                    kind: 'num', ans: String(dist), displayAns: fmtFr(dist),
                    exp: `${fmtFr(Math.abs(a))} ${opSym} ${fmtFr(Math.abs(b))} = <strong>${fmtFr(dist)}</strong>.`
                  },
                  {
                    q: `Quel est donc le résultat final de ${expr} ?`,
                    aide: `Assemble le signe (${sw}) et la distance à zéro (${fmtFr(dist)}).`,
                    kind: 'num', ans: String(res), displayAns: fmtS(res),
                    exp: `${expr} = <strong>${fmtS(res)}</strong>.`
                  }
                ],
                finalQ: 'Quel est le résultat ?',
                finalKind: 'num', finalAns: String(res),
                finalTraps: [{ match: String(-res), msg: '⚠️ Erreur de signe ! Relis la règle des signes pour × et ÷.' }],
                corrLines: [`${expr} = ${isPos ? '+' : '−'}(${fmtFr(Math.abs(a))} ${opSym} ${fmtFr(Math.abs(b))}) = ${fmtS(res)}`],
                finalExp: `${expr} = <strong>${fmtS(res)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Signe de plusieurs facteurs', courseIdx: 5,
            gen: () => {
              const nFac = pick([4, 5]);
              const negCnt = randInt(1, nFac);
              const signs = [...Array(negCnt).fill(-1), ...Array(nFac - negCnt).fill(1)].sort(() => Math.random() - 0.5);
              const facs = signs.map(s => s * randInt(2, 12));
              const expr = facs.map(v => parNeg(v)).join(' × ');
              const isEven = negCnt % 2 === 0;
              const sw = isEven ? 'positif' : 'négatif';
              return {
                enonce: `Sans calculer le produit, détermine le <strong>signe</strong> de : <strong>H = ${expr}</strong>.`,
                steps: [
                  {
                    q: 'Combien de facteurs <strong>négatifs</strong> contient ce produit H ?',
                    aide: 'Compte uniquement les nombres précédés d’un signe −.',
                    kind: 'num', ans: String(negCnt),
                    exp: `H contient <strong>${negCnt} facteur(s) négatif(s)</strong>.`
                  },
                  {
                    q: `Le nombre ${negCnt} est-il pair ou impair ?`,
                    aide: 'Pairs : 0, 2, 4, 6… • Impairs : 1, 3, 5, 7…',
                    kind: 'select', choices: ['pair', 'impair'], ans: isEven ? 'pair' : 'impair',
                    exp: `${negCnt} est <strong>${isEven ? 'pair' : 'impair'}</strong>.`
                  },
                  {
                    q: 'Déduis-en le signe du produit H :',
                    aide: 'Pair → positif • Impair → négatif.',
                    kind: 'select', choices: ['positif', 'négatif'], ans: sw,
                    exp: `Donc H est <strong>${sw}</strong>.`
                  }
                ],
                finalQ: 'Quel est le signe de H ?',
                finalKind: 'select', finalChoices: ['positif', 'négatif'], finalAns: sw,
                corrLines: [
                  `H = ${expr}`,
                  `H contient ${negCnt} facteur(s) négatif(s).`,
                  `${negCnt} est ${isEven ? 'pair' : 'impair'}, donc H est ${sw}.`
                ],
                finalExp: `${negCnt} facteurs négatifs (${isEven ? 'pair' : 'impair'}) → H est <strong>${sw}</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Nombre manquant (a × … = c)', courseIdx: 5,
            gen: () => {
              const a = (Math.random() < 0.5 ? -1 : 1) * randInt(3, 9);
              const x = (Math.random() < 0.65 ? -1 : 1) * randInt(2, 9);
              const c = a * x;
              const xPos = x > 0, sw = xPos ? 'positif' : 'négatif';
              return {
                enonce: `Trouve le <strong>nombre manquant</strong> dans l’égalité : <strong>${parNeg(a)} × … = ${fmtS(c)}</strong>.`,
                steps: [
                  {
                    q: 'Quel est le <strong>signe</strong> du nombre manquant ?',
                    aide: `Le facteur connu est ${a > 0 ? 'positif' : 'négatif'} et le produit est ${c > 0 ? 'positif' : 'négatif'}.`,
                    kind: 'select', choices: ['positif', 'négatif'], ans: sw,
                    exp: `Pour obtenir un résultat ${c > 0 ? 'positif' : 'négatif'} à partir d’un nombre ${a > 0 ? 'positif' : 'négatif'}, le nombre manquant est <strong>${sw}</strong>.`
                  },
                  {
                    q: `Quelle est sa <strong>distance à zéro</strong> (${Math.abs(c)} : ${Math.abs(a)}) ?`,
                    aide: `Divise ${Math.abs(c)} par ${Math.abs(a)}.`,
                    kind: 'num', ans: String(Math.abs(x)),
                    exp: `${Math.abs(c)} : ${Math.abs(a)} = <strong>${Math.abs(x)}</strong>.`
                  },
                  {
                    q: 'Quel est donc le nombre manquant ?',
                    aide: `Signe ${sw} + distance à zéro ${Math.abs(x)}.`,
                    kind: 'num', ans: String(x), displayAns: fmtS(x),
                    exp: `${parNeg(a)} × ${parNeg(x)} = ${fmtS(c)} → le nombre manquant est <strong>${fmtS(x)}</strong>.`
                  }
                ],
                finalQ: 'Nombre manquant :',
                finalKind: 'num', finalAns: String(x),
                finalTraps: [{ match: String(-x), msg: '⚠️ Erreur de signe sur le nombre manquant ! Vérifie en multipliant.' }],
                corrLines: [
                  `${parNeg(a)} × … = ${fmtS(c)}`,
                  `Signe : ${sw}  •  Distance à zéro : ${Math.abs(c)} : ${Math.abs(a)} = ${Math.abs(x)}`,
                  `Le nombre manquant est ${fmtS(x)}.`
                ],
                finalExp: `${parNeg(a)} × ${parNeg(x)} = ${fmtS(c)} → <strong>${fmtS(x)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 6, title: '5. Priorités opératoires',
        desc: 'Parenthèses et crochets, carrés (−a)², multiplications/divisions puis additions/soustractions.',
        retenir: 'Ordre : 1) Parenthèses & crochets intérieurs → 2) Carrés → 3) × et ÷ → 4) + et −.',
        subSkills: [
          {
            id: 's1', label: '1. × / ÷ avant + / −',
            gen: () => {
              const a = randInt(5, 18) * (Math.random() < 0.4 ? -1 : 1);
              const b = randInt(2, 9), c = randInt(2, 6) * (Math.random() < 0.5 ? -1 : 1);
              const sub = Math.random() < 0.5;
              const prod = b * c;
              const res = sub ? (a - prod) : (a + prod);
              const expr = `${fmtS(a)} ${sub ? '−' : '+'} ${b} × ${parNeg(c)}`;
              const line2 = sub
                ? (prod < 0 ? `${fmtS(a)} + ${Math.abs(prod)}` : `${fmtS(a)} − ${prod}`)
                : (prod < 0 ? `${fmtS(a)} − ${Math.abs(prod)}` : `${fmtS(a)} + ${prod}`);
              return {
                enonce: `Calcule <strong>C = ${expr}</strong> en respectant les priorités.`,
                steps: [
                  {
                    q: 'Quelle opération doit-on effectuer en PREMIER ?',
                    aide: 'La multiplication et la division sont prioritaires sur l’addition et la soustraction.',
                    kind: 'select', choices: ['La multiplication', sub ? 'La soustraction' : 'L’addition'], ans: 'La multiplication',
                    exp: 'On commence toujours par <strong>la multiplication</strong>.'
                  },
                  {
                    q: `Calcule le produit prioritaire : <strong>${b} × ${parNeg(c)}</strong> :`,
                    aide: 'Applique la règle des signes.',
                    kind: 'num', ans: String(prod), displayAns: fmtS(prod),
                    exp: `${b} × ${parNeg(c)} = <strong>${fmtS(prod)}</strong>.`
                  },
                  {
                    q: `Termine le calcul : <strong>${line2}</strong> :`,
                    aide: `Effectue ${line2}.`,
                    kind: 'num', ans: String(res), displayAns: fmtS(res),
                    exp: `C = <strong>${fmtS(res)}</strong>.`
                  }
                ],
                finalQ: 'Valeur de C :',
                finalKind: 'num', finalAns: String(res),
                corrLines: [`C = ${expr}`, `C = ${line2}`, `C = ${fmtS(res)}`],
                finalExp: `C = ${line2} = <strong>${fmtS(res)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Parenthèses & Crochets',
            gen: () => {
              const p1 = randInt(2, 6), p2 = randInt(2, 6), parSum = p1 + p2;
              const outer = parSum + randInt(2, 6) * (Math.random() < 0.5 ? 1 : -1);
              const brVal = outer - parSum;
              const k = -randInt(2, 5);
              const res = brVal * k;
              const expr = `[${outer} − (${p1} + ${p2})] × ${parNeg(k)}`;
              return {
                enonce: `Calcule <strong>D = ${expr}</strong>.`,
                steps: [
                  {
                    q: `1) Parenthèse la plus intérieure : calcule <strong>${p1} + ${p2}</strong> :`,
                    aide: 'On commence toujours par la parenthèse la plus à l’intérieur des crochets.',
                    kind: 'num', ans: String(parSum),
                    exp: `${p1} + ${p2} = <strong>${parSum}</strong>.`
                  },
                  {
                    q: `2) Calcul dans les crochets : calcule <strong>${outer} − ${parSum}</strong> :`,
                    aide: `Calcule [${outer} − ${parSum}].`,
                    kind: 'num', ans: String(brVal), displayAns: fmtS(brVal),
                    exp: `[${outer} − ${parSum}] = <strong>${fmtS(brVal)}</strong>.`
                  },
                  {
                    q: `3) Multiplication finale : calcule <strong>${parNeg(brVal)} × ${parNeg(k)}</strong> :`,
                    aide: 'Applique la règle des signes.',
                    kind: 'num', ans: String(res), displayAns: fmtS(res),
                    exp: `D = <strong>${fmtS(res)}</strong>.`
                  }
                ],
                finalQ: 'Valeur de D :',
                finalKind: 'num', finalAns: String(res),
                corrLines: [
                  `D = ${expr}`,
                  `D = [${outer} − ${parSum}] × ${parNeg(k)}`,
                  `D = ${parNeg(brVal)} × ${parNeg(k)}`,
                  `D = ${fmtS(res)}`
                ],
                finalExp: `D = ${parNeg(brVal)} × ${parNeg(k)} = <strong>${fmtS(res)}</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Avec carrés (−a)²',
            gen: () => {
              const base = -randInt(3, 7), sq = base * base;
              const b = randInt(2, 6), c = -randInt(2, 6), prod = b * c;
              const sub = Math.random() < 0.5;
              const res = sub ? (sq - prod) : (sq + prod);
              const expr = `${parNeg(base)}² ${sub ? '−' : '+'} ${b} × ${parNeg(c)}`;
              const line2 = sub ? `${sq} + ${Math.abs(prod)}` : `${sq} − ${Math.abs(prod)}`;
              return {
                enonce: `Calcule <strong>E = ${expr}</strong>.`,
                steps: [
                  {
                    q: `1) Priorité au carré : calcule <strong>${parNeg(base)}²</strong> :`,
                    aide: `Le carré d’un nombre négatif est toujours POSITIF : ${parNeg(base)} × ${parNeg(base)}.`,
                    kind: 'num', ans: String(sq),
                    traps: [{ match: String(-sq), msg: `⚠️ Parenthèses présentes : ${parNeg(base)} × ${parNeg(base)} = +${sq} !` }],
                    exp: `${parNeg(base)}² = <strong>${sq}</strong>.`
                  },
                  {
                    q: `2) Priorité à la multiplication : calcule <strong>${b} × ${parNeg(c)}</strong> :`,
                    aide: 'Signes contraires → produit négatif.',
                    kind: 'num', ans: String(prod), displayAns: fmtS(prod),
                    exp: `${b} × ${parNeg(c)} = <strong>${fmtS(prod)}</strong>.`
                  },
                  {
                    q: `3) Termine le calcul : <strong>${line2}</strong> :`,
                    aide: sub ? `Soustraire (${fmtS(prod)}) revient à ajouter +${Math.abs(prod)}.` : `Calcule ${sq} − ${Math.abs(prod)}.`,
                    kind: 'num', ans: String(res), displayAns: fmtS(res),
                    exp: `E = <strong>${fmtS(res)}</strong>.`
                  }
                ],
                finalQ: 'Valeur de E :',
                finalKind: 'num', finalAns: String(res),
                corrLines: [
                  `E = ${expr}`,
                  `E = ${sq} ${sub ? '−' : '+'} ${parNeg(prod)}`,
                  `E = ${line2}`,
                  `E = ${fmtS(res)}`
                ],
                finalExp: `E = ${line2} = <strong>${fmtS(res)}</strong>.`
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '55 min', calc: 'Calculatrice interdite',
        exos: [
          {
            title: 'Exercice 1 • Additions & Soustractions (entiers et décimaux) (4 pts)', kind: 'multi',
            intro: 'Calcule sans calculatrice en détaillant sur ta feuille.',
            items: [
              { lbl: 'a)', q: '(−9) + (+4) =', pts: 0.75, kind: 'num', ans: '-5', corr: '−(9 − 4) = −5.' },
              { lbl: 'b)', q: '(−7) + (−8) =', pts: 0.75, kind: 'num', ans: '-15', corr: '−(7 + 8) = −15.' },
              { lbl: 'c)', q: '(−3,4) + (+7,2) =', pts: 0.75, kind: 'num', ans: '3.8', corr: '+(7,2 − 3,4) = 3,8.' },
              { lbl: 'd)', q: '(+7) − (−4) =', pts: 0.5, kind: 'num', ans: '11', corr: '7 + 4 = 11.' },
              { lbl: 'e)', q: '(−8) − (+5) =', pts: 0.5, kind: 'num', ans: '-13', corr: '−8 − 5 = −13.' },
              { lbl: 'f)', q: '(−2,5) − (−6,8) =', pts: 0.75, kind: 'num', ans: '4.3', corr: '−2,5 + 6,8 = 4,3.' }
            ]
          },
          {
            title: 'Exercice 2 • Simplification & Sommes algébriques (4 pts)', kind: 'multi',
            intro: 'Rédige en colonne sur ta feuille en regroupant positifs et négatifs.',
            items: [
              { lbl: 'a)', q: 'Écris A = (+4) − (+11) + (−6) − (−10) <strong>sans parenthèses</strong> :', pts: 1.5, kind: 'simp', ans: '4 - 11 - 6 + 10', placeholder: 'Ex : 4 − 11 − 6 + 10', corr: 'A = 4 − 11 − 6 + 10.' },
              { lbl: 'b)', q: 'Calcule la valeur finale de A :', pts: 1, kind: 'num', ans: '-3', corr: '(4 + 10) − (11 + 6) = 14 − 17 = −3.' },
              { lbl: 'c)', q: 'Calcule B = (−7) + (+5) − (−9) + (+2) − (+6) :', pts: 1.5, kind: 'num', ans: '3', corr: '−7 + 5 + 9 + 2 − 6 = 16 − 13 = 3.' }
            ]
          },
          {
            title: 'Exercice 3 • Multiplications, Divisions & Nombre manquant (5 pts)', kind: 'multi',
            intro: 'Applique la règle des signes (avec décimaux).',
            items: [
              { lbl: 'a)', q: '(−4) × (−2,5) =', pts: 1, kind: 'num', ans: '10', corr: '+(4 × 2,5) = 10.' },
              { lbl: 'b)', q: '0,2 × (−14) =', pts: 1, kind: 'num', ans: '-2.8', corr: '−(0,2 × 14) = −2,8.' },
              { lbl: 'c)', q: '65 : (−5) =', pts: 1, kind: 'num', ans: '-13', corr: '−(65 : 5) = −13.' },
              { lbl: 'd)', q: 'Signe du produit H = (−6) × 7 × (−8) × (−9) :', pts: 1, kind: 'select', choices: ['positif', 'négatif'], ans: 'négatif', corr: '3 facteurs négatifs (impair) → négatif.' },
              { lbl: 'e)', q: 'Nombre manquant dans 4 × … = −20 :', pts: 1, kind: 'num', ans: '-5', corr: '−5 (signe négatif et 20 : 4 = 5).' }
            ]
          },
          {
            title: 'Exercice 4 • Priorités opératoires : Crochets & Carrés (7 pts)', kind: 'multi',
            intro: 'Détaille chaque ligne en colonne sur ta feuille.',
            items: [
              { lbl: 'a)', q: '14 − 10 × 2 =', pts: 2, kind: 'num', ans: '-6', corr: '14 − 20 = −6.' },
              { lbl: 'b)', q: '[9 − (2 + 4)] × (−3) =', pts: 2.5, kind: 'num', ans: '-9', corr: '[9 − 6] × (−3) = 3 × (−3) = −9.' },
              { lbl: 'c)', q: '(−6)² − 5 × (−4) =', pts: 2.5, kind: 'num', ans: '56', corr: '36 − (−20) = 36 + 20 = 56.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis de relatifs :',
          items: [
            { lbl: '1.', q: 'Quel est le résultat du produit de 2027 facteurs tous égaux à (−1) ?', ans: '-1', unit: '', corr: '2027 est impair → −1.' },
            { lbl: '2.', q: 'Deux entiers ont pour produit −24 et pour somme +5. Quel est le PLUS GRAND des deux ?', ans: '8', unit: '', corr: '8 et −3 (8 × (−3) = −24 et 8 + (−3) = +5).' }
          ]
        }
      },
      B: {
        dur: '55 min', calc: 'Calculatrice interdite',
        exos: [
          {
            title: 'Exercice 1 • Additions & Soustractions (entiers et décimaux) (4 pts)', kind: 'multi',
            intro: 'Calcule sans calculatrice.',
            items: [
              { lbl: 'a)', q: '(−11) + (+6) =', pts: 0.75, kind: 'num', ans: '-5', corr: '−(11 − 6) = −5.' },
              { lbl: 'b)', q: '(−5) + (−9) =', pts: 0.75, kind: 'num', ans: '-14', corr: '−(5 + 9) = −14.' },
              { lbl: 'c)', q: '(−4,6) + (+2,1) =', pts: 0.75, kind: 'num', ans: '-2.5', corr: '−(4,6 − 2,1) = −2,5.' },
              { lbl: 'd)', q: '(+6) − (−9) =', pts: 0.5, kind: 'num', ans: '15', corr: '6 + 9 = 15.' },
              { lbl: 'e)', q: '(−7) − (+6) =', pts: 0.5, kind: 'num', ans: '-13', corr: '−7 − 6 = −13.' },
              { lbl: 'f)', q: '(−1,8) − (+4,7) =', pts: 0.75, kind: 'num', ans: '-6.5', corr: '−1,8 − 4,7 = −6,5.' }
            ]
          },
          {
            title: 'Exercice 2 • Simplification & Sommes algébriques (4 pts)', kind: 'multi',
            intro: 'Rédige en colonne sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Écris C = (−5) − (−12) + (−8) − (+3) <strong>sans parenthèses</strong> :', pts: 1.5, kind: 'simp', ans: '-5 + 12 - 8 - 3', placeholder: 'Ex : −5 + 12 − 8 − 3', corr: 'C = −5 + 12 − 8 − 3.' },
              { lbl: 'b)', q: 'Calcule la valeur finale de C :', pts: 1, kind: 'num', ans: '-4', corr: '12 − (5 + 8 + 3) = 12 − 16 = −4.' },
              { lbl: 'c)', q: 'Calcule D = (+8) − (+13) − (−6) + (−4) + (+5) :', pts: 1.5, kind: 'num', ans: '2', corr: '8 − 13 + 6 − 4 + 5 = 19 − 17 = 2.' }
            ]
          },
          {
            title: 'Exercice 3 • Multiplications, Divisions & Nombre manquant (5 pts)', kind: 'multi',
            intro: 'Applique la règle des signes.',
            items: [
              { lbl: 'a)', q: '(−5) × (−1,6) =', pts: 1, kind: 'num', ans: '8', corr: '+(5 × 1,6) = 8.' },
              { lbl: 'b)', q: '(−0,5) × 18 =', pts: 1, kind: 'num', ans: '-9', corr: '−(0,5 × 18) = −9.' },
              { lbl: 'c)', q: '(−72) : (−8) =', pts: 1, kind: 'num', ans: '9', corr: '+(72 : 8) = 9.' },
              { lbl: 'd)', q: 'Signe du produit K = (−2) × (−4) × 5 × (−3) × (−1) :', pts: 1, kind: 'select', choices: ['positif', 'négatif'], ans: 'positif', corr: '4 facteurs négatifs (pair) → positif.' },
              { lbl: 'e)', q: 'Nombre manquant dans (−6) × … = 42 :', pts: 1, kind: 'num', ans: '-7', corr: '−7 (car (−6) × (−7) = +42).' }
            ]
          },
          {
            title: 'Exercice 4 • Priorités opératoires : Crochets & Carrés (7 pts)', kind: 'multi',
            intro: 'Détaille les étapes sur ta copie.',
            items: [
              { lbl: 'a)', q: '12 − 7 × 3 =', pts: 2, kind: 'num', ans: '-9', corr: '12 − 21 = −9.' },
              { lbl: 'b)', q: '[11 − (3 + 5)] × (−4) =', pts: 2.5, kind: 'num', ans: '-12', corr: '[11 − 8] × (−4) = 3 × (−4) = −12.' },
              { lbl: 'c)', q: '(−5)² + 3 × (−6) =', pts: 2.5, kind: 'num', ans: '7', corr: '25 + (−18) = 7.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis relatifs :',
          items: [
            { lbl: '1.', q: 'Quelle est la SOMME de 100 termes tous égaux à (−1) ?', ans: '-100', unit: '', corr: '100 × (−1) = −100.' },
            { lbl: '2.', q: 'Deux entiers ont pour produit +18 et pour somme −9. Quel est le PLUS PETIT des deux ?', ans: '-6', unit: '', corr: '−6 et −3.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 2. CHAPITRE 5 : CALCUL LITTÉRAL & ÉQUATIONS (EXCELLENCE ★★★ — SAISIE ALGÉBRIQUE LIBRE !)
   *    5 sections cours • 6 parties • 14 sous-compétences paramétriques • D.S. A/B (15 items)
   * ======================================================================== */
  DATA['calcul-litteral-equations'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Réduire = regrouper les termes de même famille (x², x, nombres) sans les mélanger. Développer : k(a + b) = ka + kb. Équation : effectuer la même opération dans les deux membres pour isoler x, puis vérifier sa solution.',
    piege: '1) 5x + 3 est DÉJÀ réduite (jamais 8x !). 2) x + x = 2x MAIS x × x = x² ! 3) −4(2x − 3) = −8x + 12 (attention au double moins !). 4) Pour 3x = 12, on DIVISE par 3 (x = 4), on ne soustrait pas 3.',
    coursSections: [
      {
        title: '1. Conventions d’écriture & Substitution',
        boxTitle: 'Règles d’écriture et substitution',
        boxHtml: 'On peut supprimer le signe × devant une lettre ou une parenthèse : <strong>3 × x = 3x</strong>, <strong>1 × x = x</strong>, <strong>x × x = x²</strong>.<br>Pour <strong>substituer</strong> (remplacer x par un nombre), on <strong>réintroduit le signe ×</strong> et on met des <strong>parenthèses autour d’un nombre négatif</strong>.',
        seyesTitle: 'Exemples en colonne (A = −4(2x − 3))',
        seyesLines: [
          'Pour x = −5 :  A = −4 × (2 × (−5) − 3) = −4 × (−10 − 3) = −4 × (−13) = 52.',
          `Pour x = ${fr(3, 2)} :  A = −4 × (2 × ${fr(3, 2)} − 3) = −4 × (3 − 3) = −4 × 0 = 0.`
        ],
        counterEx: 'Pour x = 5, l’expression 3x vaut 3 × 5 = 15 (et JAMAIS 35 !).'
      },
      {
        title: '2. Réduire une expression (Somme vs Produit)',
        boxTitle: 'Règle des familles',
        boxHtml: '• Dans une <strong>somme</strong>, on regroupe uniquement les termes de <strong>même famille</strong> : les <strong>x²</strong> entre eux, les <strong>x</strong> entre eux et les <strong>nombres seuls</strong> entre eux.<br>• Dans un <strong>produit</strong>, on multiplie les nombres entre eux et les lettres entre elles : <strong>3x × 4x = 12x²</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '3x + 5 + 2x − 1 = (3x + 2x) + (5 − 1) = 5x + 4.',
          '2x² − 3x + x² + 5x − 4 = 3x² + 2x − 4.',
          'x + x = 2x   MAIS   x × x = x².'
        ],
        counterEx: '5x + 3 NE SE RÉDUIT PAS en 8x (pour x = 2 : 5×2 + 3 = 13 ≠ 8×2 = 16 !).'
      },
      {
        title: '3. Développer (Distributivité simple) & Signe « − » devant parenthèses',
        boxTitle: 'Formules',
        boxHtml: '• <strong>k(a + b) = ka + kb</strong> &nbsp;et&nbsp; <strong>k(a − b) = ka − kb</strong>.<br>• <strong>Signe « − » devant une parenthèse :</strong> on supprime les parenthèses en <strong>changeant TOUS les signes à l’intérieur</strong> : −(3x − 5) = −3x + 5.',
        seyesTitle: 'Exemples en colonne',
        seyesLines: [
          'A = −4(2x − 3) = (−4) × 2x + (−4) × (−3) = −8x + 12.',
          'B = 5x − (2x − 7) = 5x − 2x + 7 = 3x + 7.'
        ],
        trap: 'Pense à distribuer le facteur k sur les DEUX termes de la parenthèse (surtout quand k est négatif) !'
      },
      {
        title: '4. Tester une égalité & Résoudre une équation',
        boxTitle: 'Principe de la balance',
        boxHtml: 'On conserve les solutions d’une équation si on ajoute, soustrait, multiplie ou divise (par un nombre ≠ 0) les <strong>deux membres par un même nombre</strong>.',
        brevetModel: `« Résoudre 5x + 3 = 2x + 15 :<br>5x − 2x + 3 = 15<br>3x + 3 = 15<br>3x = 15 − 3 = 12<br>x = ${fr(12, 3)} = <strong>4</strong>.<br>Vérification : 5×4 + 3 = 23 et 2×4 + 15 = 23 ✓. La solution de l’équation est 4. »`,
        remarques: ['Une solution d’équation peut être une fraction irréductible (ex : 3x = 5 → x = 5/3).', 'Cas limites : 0x = 0 (tout nombre est solution) • 0x = 5 (aucune solution).']
      },
      {
        title: '5. Mettre un problème en équation (4 étapes)',
        boxTitle: 'Méthode Brevet',
        boxHtml: '1) Choix de l’inconnue (« Soit x… ») • 2) Mise en équation • 3) Résolution • 4) Vérification & phrase réponse avec unité.',
        seyesTitle: 'Exemple',
        seyesLines: [
          '« Je multiplie x par 3 et j’ajoute −5 : j’obtiens 10. »',
          '3x − 5 = 10 → 3x = 15 → x = 5.'
        ]
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Substituer & Tester',
        desc: 'Calculer une expression pour un entier négatif ou une fraction, et tester une égalité.',
        retenir: 'Réintroduire le signe ×, mettre des parenthèses autour d’un x négatif et calculer gauche et droite SÉPARÉMENT.',
        subSkills: [
          {
            id: 's1', label: '1. Entier négatif',
            gen: () => {
              const k = -randInt(2, 5), a = randInt(2, 4), b = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 6);
              const x = -randInt(2, 6);
              const prodAx = a * x, inside = prodAx + b, ans = k * inside;
              const expr = `${fmtS(k)}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`;
              return {
                enonce: `Soit <strong>A = ${expr}</strong>. Calcule A pour <strong>x = ${fmtS(x)}</strong>.`,
                steps: [
                  { q: `1) Calcule d’abord le produit ${a} × (${fmtS(x)}) dans la parenthèse :`, aide: 'Signes contraires → produit négatif.', kind: 'num', ans: String(prodAx), displayAns: fmtS(prodAx), exp: `${a} × (${fmtS(x)}) = <strong>${fmtS(prodAx)}</strong>.` },
                  { q: `2) Termine le calcul de la parenthèse : ${fmtS(prodAx)} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} :`, aide: `Calcule ${fmtS(prodAx)} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}.`, kind: 'num', ans: String(inside), displayAns: fmtS(inside), exp: `Parenthèse = <strong>${fmtS(inside)}</strong>.` },
                  { q: `3) Multiplie par ${fmtS(k)} : ${fmtS(k)} × (${fmtS(inside)}) :`, aide: 'Applique la règle des signes.', kind: 'num', ans: String(ans), displayAns: fmtS(ans), exp: `A = <strong>${fmtS(ans)}</strong>.` }
                ],
                finalQ: `Quelle est la valeur de A pour x = ${fmtS(x)} ?`,
                finalKind: 'num', finalAns: String(ans),
                corrLines: [
                  `A = ${expr}`,
                  `A = ${fmtS(k)} × (${a} × (${fmtS(x)}) ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`,
                  `A = ${fmtS(k)} × (${fmtS(prodAx)} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`,
                  `A = ${fmtS(k)} × (${fmtS(inside)})`,
                  `A = ${fmtS(ans)}`
                ],
                finalExp: `A = ${fmtS(k)} × (${fmtS(inside)}) = <strong>${fmtS(ans)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Substituer une fraction',
            gen: () => {
              const den = pick([2, 3, 4, 5]), num = pick([1, 2, 3, 5].filter(v => v % den !== 0));
              const k = pick([-4, -3, 2, 4, 5]); let b = -num + pick([0, 2, -2]); if (b === 0) b = -num;
              const prod = num, inside = prod + b, ans = k * inside;
              const expr = `${fmtS(k)}(${den}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`;
              return {
                enonce: `Calcule <strong>A = ${expr}</strong> pour <strong>x = ${fr(num, den)}</strong>.`,
                steps: [
                  { q: `1) Calcule ${den} × (${num}/${den}) (le dénominateur se simplifie !) :`, aide: `Multiplier par ${den} et diviser par ${den} s’annulent.`, kind: 'num', ans: String(prod), exp: `${den} × ${fr(num, den)} = <strong>${prod}</strong>.` },
                  { q: `2) Calcule la parenthèse : ${prod} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} :`, aide: `Effectue ${prod} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}.`, kind: 'num', ans: String(inside), displayAns: fmtS(inside), exp: `Parenthèse = <strong>${fmtS(inside)}</strong>.` },
                  { q: `3) Calcule A = ${fmtS(k)} × (${fmtS(inside)}) :`, aide: 'Multiplie en faisant attention au signe.', kind: 'num', ans: String(ans), displayAns: fmtS(ans), exp: `A = <strong>${fmtS(ans)}</strong>.` }
                ],
                finalQ: 'Valeur exacte de A :',
                finalKind: 'num', finalAns: String(ans),
                corrLines: [
                  `A = ${fmtS(k)} × (${den} × ${fr(num, den)} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`,
                  `A = ${fmtS(k)} × (${prod} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`,
                  `A = ${fmtS(k)} × (${fmtS(inside)})`,
                  `A = ${fmtS(ans)}`
                ],
                finalExp: `A = <strong>${fmtS(ans)}</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Tester une égalité',
            gen: () => {
              const a = randInt(3, 6), b = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 7);
              const x = randInt(2, 6), ok = Math.random() < 0.55;
              const c = a - randInt(1, 2), lhs = a * x + b;
              const d = ok ? (lhs - c * x) : (lhs - c * x + pick([2, -3, 4]));
              const rhs = c * x + d;
              const fE = (co, cs) => `${co === 1 ? 'x' : co + 'x'}${cs === 0 ? '' : (cs > 0 ? ' + ' + cs : ' − ' + Math.abs(cs))}`;
              return {
                enonce: `Teste si <strong>x = ${x}</strong> est solution de l’égalité : <strong>${fE(a, b)} = ${fE(c, d)}</strong>.`,
                steps: [
                  { q: `1) Calcule le <strong>membre de gauche</strong> (${fE(a, b)}) pour x = ${x} :`, aide: `Calcule ${a} × ${x} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}.`, kind: 'num', ans: String(lhs), displayAns: fmtS(lhs), exp: `Membre de gauche = <strong>${fmtS(lhs)}</strong>.` },
                  { q: `2) Calcule le <strong>membre de droite</strong> (${fE(c, d)}) pour x = ${x} :`, aide: `Calcule ${c} × ${x} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}.`, kind: 'num', ans: String(rhs), displayAns: fmtS(rhs), exp: `Membre de droite = <strong>${fmtS(rhs)}</strong>.` },
                  { q: `3) Compare ${fmtS(lhs)} et ${fmtS(rhs)}. x = ${x} est-il solution ?`, aide: 'Égaux → oui ; différents → non.', kind: 'select', choices: ['oui', 'non'], ans: ok ? 'oui' : 'non', exp: ok ? `${fmtS(lhs)} = ${fmtS(rhs)} → <strong>oui</strong>, x = ${x} est solution.` : `${fmtS(lhs)} ≠ ${fmtS(rhs)} → <strong>non</strong>, l’égalité est fausse.` }
                ],
                finalQ: `x = ${x} est-il solution ?`,
                finalKind: 'select', finalChoices: ['oui', 'non'], finalAns: ok ? 'oui' : 'non',
                corrLines: [
                  `Membre de gauche : ${a} × ${x} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${fmtS(lhs)}`,
                  `Membre de droite : ${c} × ${x} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)} = ${fmtS(rhs)}`,
                  ok ? `${fmtS(lhs)} = ${fmtS(rhs)}, donc x = ${x} est solution.` : `${fmtS(lhs)} ≠ ${fmtS(rhs)}, donc x = ${x} n’est pas solution.`
                ],
                finalExp: `Gauche = ${fmtS(lhs)}, Droite = ${fmtS(rhs)} → <strong>${ok ? 'oui' : 'non'}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Réduire (Saisie libre)',
        desc: 'Regrouper les familles (x, nombres, x²) et réduire les produits — en vraie saisie libre !',
        retenir: 'On regroupe les x² entre eux, les x entre eux et les nombres entre eux. x + x = 2x mais x × x = x² !',
        subSkills: [
          {
            id: 's1', label: '1. Sommes (x et nombres)',
            gen: () => {
              const a = randInt(2, 9); let c = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 7); if (a + c === 0) c = -c;
              const b = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 8);
              let d = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 8); if (b + d === 0) d = -d;
              const sx = a + c, sn = b + d;
              const expr = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} ${c >= 0 ? '+ ' + c + 'x' : '− ' + Math.abs(c) + 'x'} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}`;
              const ansPoly = fmtLinPoly(0, sx, sn);
              return {
                enonce: `Réduis l’expression : <strong>A = ${expr}</strong>.`,
                steps: [
                  { q: `1) Famille des x : combien vaut ${a} + (${fmtS(c)}) ?`, aide: `Additionne les coefficients devant x : ${a} et ${fmtS(c)}.`, kind: 'num', ans: String(sx), displayAns: fmtS(sx), exp: `Famille des x : <strong>${sx === 0 ? '0' : fmtLinPoly(0, sx, 0)}</strong>.` },
                  { q: `2) Famille des nombres : combien vaut ${fmtS(b)} + (${fmtS(d)}) ?`, aide: `Calcule ${fmtS(b)} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}.`, kind: 'num', ans: String(sn), displayAns: fmtS(sn), exp: `Famille des nombres : <strong>${fmtS(sn)}</strong>.` },
                  { q: '3) Écris l’expression réduite finale (sans mélanger x et nombres) :', aide: 'Saisis directement l’expression, ex : 5x + 4 ou −2x − 3.', kind: 'expr', ans: ansPoly, displayAns: ansPoly, placeholder: 'Ex : 5x + 4', traps: [{ match: `${sx + sn}x`, msg: '⚠️ Ne mélange JAMAIS les x avec les nombres seuls !' }], exp: `A = <strong>${ansPoly}</strong>.` }
                ],
                finalQ: 'Écris l’expression réduite de A (saisie libre) :',
                finalKind: 'expr', finalAns: ansPoly, finalPlaceholder: 'Ex : 5x + 4',
                finalTraps: [{ match: `${sx + sn}x`, msg: '⚠️ Tu as additionné les x avec les nombres ! Ils ne sont pas de la même famille.' }],
                corrLines: [
                  `A = ${expr}`,
                  `A = (${a}x ${c >= 0 ? '+ ' + c + 'x' : '− ' + Math.abs(c) + 'x'}) + (${fmtS(b)} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)})`,
                  `A = ${ansPoly}`
                ],
                finalExp: `A = <strong>${ansPoly}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Sommes avec x²',
            gen: () => {
              const a1 = randInt(2, 5); let a2 = (Math.random() < 0.45 ? -1 : 1) * randInt(1, 3); if (a1 + a2 === 0) a2 = -a2;
              const b1 = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 6); let b2 = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 6); if (b1 + b2 === 0) b2 = -b2;
              const sa = a1 + a2, sb = b1 + b2;
              const tA2 = a2 === 1 ? '+ x²' : (a2 === -1 ? '− x²' : (a2 > 0 ? `+ ${a2}x²` : `− ${Math.abs(a2)}x²`));
              const expr = `${a1}x² ${b1 >= 0 ? '+ ' + b1 + 'x' : '− ' + Math.abs(b1) + 'x'} ${tA2} ${b2 >= 0 ? '+ ' + b2 + 'x' : '− ' + Math.abs(b2) + 'x'}`;
              const ansPoly = fmtLinPoly(sa, sb, 0);
              return {
                enonce: `Réduis l’expression : <strong>B = ${expr}</strong>.`,
                steps: [
                  { q: `1) Famille des x² : combien vaut ${a1} + (${fmtS(a2)}) ?`, aide: 'Rappel : x² = 1x² et −x² = −1x².', kind: 'num', ans: String(sa), displayAns: fmtS(sa), exp: `Famille des x² : <strong>${sa === 0 ? '0' : fmtLinPoly(sa, 0, 0)}</strong>.` },
                  { q: `2) Famille des x : combien vaut ${fmtS(b1)} + (${fmtS(b2)}) ?`, aide: `Calcule ${fmtS(b1)} ${b2 >= 0 ? '+ ' + b2 : '− ' + Math.abs(b2)}.`, kind: 'num', ans: String(sb), displayAns: fmtS(sb), exp: `Famille des x : <strong>${sb === 0 ? '0' : fmtLinPoly(0, sb, 0)}</strong>.` },
                  { q: '3) Écris la forme réduite finale (tape x^2 ou x²) :', aide: 'Les x² et les x ne s’additionnent pas ensemble !', kind: 'expr', ans: ansPoly, displayAns: ansPoly, placeholder: 'Ex : 3x² + 2x (ou 3x^2 + 2x)', exp: `B = <strong>${ansPoly}</strong>.` }
                ],
                finalQ: 'Forme réduite de B (tape x² ou x^2) :',
                finalKind: 'expr', finalAns: ansPoly, finalPlaceholder: 'Ex : 3x² + 2x',
                corrLines: [
                  `B = ${expr}`,
                  `B = (${a1}x² ${tA2}) + (${fmtS(b1)}x ${b2 >= 0 ? '+ ' + b2 + 'x' : '− ' + Math.abs(b2) + 'x'})`,
                  `B = ${ansPoly}`
                ],
                finalExp: `B = <strong>${ansPoly}</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Produits (ax × bx)',
            gen: () => {
              const a = (Math.random() < 0.35 ? -1 : 1) * randInt(2, 6);
              const b = (Math.random() < 0.35 ? -1 : 1) * randInt(2, 6);
              const p = a * b, ansPoly = `${fmtS(p)}x²`;
              const expr = `${fmtS(a)}x × ${b < 0 ? `(${fmtS(b)}x)` : `${b}x`}`;
              return {
                enonce: `Réduis le produit : <strong>C = ${expr}</strong>.`,
                steps: [
                  { q: `1) Multiplie les nombres entre eux : ${fmtS(a)} × (${fmtS(b)}) :`, aide: 'Applique la règle des signes.', kind: 'num', ans: String(p), displayAns: fmtS(p), exp: `${fmtS(a)} × (${fmtS(b)}) = <strong>${fmtS(p)}</strong>.` },
                  { q: '2) Et que vaut x × x ?', aide: 'Ne confonds pas x + x (= 2x) et x × x !', kind: 'select', choices: ['x²', '2x'], ans: 'x²', exp: 'x × x = <strong>x²</strong>.' },
                  { q: '3) Écris le produit réduit final (tape x² ou x^2) :', aide: `Assemble ${fmtS(p)} et x².`, kind: 'expr', ans: ansPoly, displayAns: ansPoly, placeholder: 'Ex : 12x² (ou 12x^2)', traps: [{ match: `${p}x`, msg: '⚠️ Tu as oublié le carré ! x × x = x².' }], exp: `C = <strong>${ansPoly}</strong>.` }
                ],
                finalQ: 'Produit réduit de C (tape x² ou x^2) :',
                finalKind: 'expr', finalAns: ansPoly, finalPlaceholder: 'Ex : 12x²',
                finalTraps: [{ match: `${p}x`, msg: '⚠️ x × x = x² (pas x) !' }],
                corrLines: [`C = ${expr}`, `C = (${fmtS(a)} × ${parNeg(b)}) × (x × x)`, `C = ${ansPoly}`],
                finalExp: `C = <strong>${ansPoly}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Développer (Saisie libre)',
        desc: 'Distributivité simple k(a+b), signe − devant parenthèses et développer + réduire.',
        retenir: 'k(a + b) = ka + kb • −(a − b) = −a + b.',
        subSkills: [
          {
            id: 's1', label: '1. Distributivité k(ax + b)',
            gen: () => {
              const k = (Math.random() < 0.6 ? -1 : 1) * randInt(2, 6);
              const a = randInt(2, 5), b = (Math.random() < 0.55 ? -1 : 1) * randInt(2, 7);
              const ka = k * a, kb = k * b;
              const expr = `${fmtS(k)}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`;
              const ansPoly = fmtLinPoly(0, ka, kb);
              return {
                enonce: `Développe et réduis : <strong>A = ${expr}</strong>.`,
                steps: [
                  { q: `1) 1er produit : calcule ${fmtS(k)} × ${a} (coefficient devant x) :`, aide: `Multiplie ${fmtS(k)} par ${a}.`, kind: 'num', ans: String(ka), displayAns: fmtS(ka), exp: `${fmtS(k)} × ${a}x = <strong>${fmtS(ka)}x</strong>.` },
                  { q: `2) 2e produit : calcule ${fmtS(k)} × (${fmtS(b)}) :`, aide: 'Surveille la règle des signes !', kind: 'num', ans: String(kb), displayAns: fmtS(kb), exp: `${fmtS(k)} × (${fmtS(b)}) = <strong>${fmtS(kb)}</strong>.` },
                  { q: '3) Écris l’expression développée finale (saisie libre) :', aide: `Assemble ${fmtS(ka)}x et ${fmtS(kb)}.`, kind: 'expr', ans: ansPoly, displayAns: ansPoly, placeholder: 'Ex : -8x + 12', exp: `A = <strong>${ansPoly}</strong>.` }
                ],
                finalQ: `Développement de A = ${expr} (saisie libre) :`,
                finalKind: 'expr', finalAns: ansPoly, finalPlaceholder: 'Ex : -8x + 12',
                finalTraps: [
                  { match: fmtLinPoly(0, ka, b), msg: `⚠️ Tu as oublié de multiplier ${fmtS(k)} par le DEUXIÈME terme (${fmtS(b)}) !` },
                  { match: fmtLinPoly(0, ka, -kb), msg: `⚠️ Erreur de signe sur le 2e terme : ${fmtS(k)} × (${fmtS(b)}) = ${fmtS(kb)} !` }
                ],
                corrLines: [
                  `A = ${expr}`,
                  `A = ${fmtS(k)} × ${a}x + ${parNeg(k)} × ${parNeg(b)}`,
                  `A = ${ansPoly}`
                ],
                finalExp: `A = <strong>${ansPoly}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Signe − devant parenthèses',
            gen: () => {
              const p = randInt(4, 9); let a = randInt(2, 6); if (p === a) a = a === 6 ? 5 : a + 1; const b = (Math.random() < 0.6 ? -1 : 1) * randInt(2, 8);
              const sx = p - a, sn = -b;
              const expr = `${p}x − (${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`;
              const ansPoly = fmtLinPoly(0, sx, sn);
              return {
                enonce: `Supprime les parenthèses puis réduis : <strong>B = ${expr}</strong>.`,
                steps: [
                  { q: `1) Avec le signe « − » devant la parenthèse, que devient ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} ?`, aide: 'Un signe − devant des parenthèses inverse TOUS les signes à l’intérieur.', kind: 'num', ans: String(sn), displayAns: fmtPlusS(sn), exp: `Il devient <strong>${fmtPlusS(sn)}</strong>.` },
                  { q: `2) Écris l’expression réduite finale de ${p}x − ${a}x ${sn >= 0 ? '+ ' + sn : '− ' + Math.abs(sn)} :`, aide: `Calcule (${p} − ${a})x puis garde ${fmtPlusS(sn)}.`, kind: 'expr', ans: ansPoly, displayAns: ansPoly, placeholder: 'Ex : 3x + 7', traps: [{ match: fmtLinPoly(0, sx, b), msg: '⚠️ N’oublie pas de changer AUSSI le signe du 2e terme dans la parenthèse !' }], exp: `B = <strong>${ansPoly}</strong>.` }
                ],
                finalQ: `Forme réduite de B = ${expr} (saisie libre) :`,
                finalKind: 'expr', finalAns: ansPoly, finalPlaceholder: 'Ex : 3x + 7',
                finalTraps: [{ match: fmtLinPoly(0, sx, b), msg: '⚠️ Tu as oublié de changer le signe du 2e terme !' }],
                corrLines: [
                  `B = ${expr}`,
                  `B = ${p}x − ${a}x ${sn >= 0 ? '+ ' + sn : '− ' + Math.abs(sn)}`,
                  `B = ${ansPoly}`
                ],
                finalExp: `B = <strong>${ansPoly}</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Développer puis réduire',
            gen: () => {
              const k = randInt(2, 4), a = randInt(2, 4), b = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 6);
              let extraX = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 5); if (k * a + extraX === 0) extraX = -extraX;
              const ka = k * a, kb = k * b, sx = ka + extraX;
              const expr = `${k}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}) ${extraX >= 0 ? '+ ' + extraX + 'x' : '− ' + Math.abs(extraX) + 'x'}`;
              const devLine = `${ka}x ${kb >= 0 ? '+ ' + kb : '− ' + Math.abs(kb)} ${extraX >= 0 ? '+ ' + extraX + 'x' : '− ' + Math.abs(extraX) + 'x'}`;
              const ansPoly = fmtLinPoly(0, sx, kb);
              return {
                enonce: `Développe puis réduis : <strong>C = ${expr}</strong>.`,
                steps: [
                  { q: `1) Développe d’abord ${k}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}) :`, aide: `Multiplie ${k} par ${a}x et par ${fmtS(b)}.`, kind: 'expr', ans: fmtLinPoly(0, ka, kb), displayAns: fmtLinPoly(0, ka, kb), placeholder: 'Ex : 6x + 12', exp: `${k}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}) = <strong>${fmtLinPoly(0, ka, kb)}</strong>.` },
                  { q: `2) Regroupe maintenant les x (${ka}x ${extraX >= 0 ? '+ ' + extraX + 'x' : '− ' + Math.abs(extraX) + 'x'}) et écris C réduit :`, aide: 'Additionne les coefficients devant x et garde la constante.', kind: 'expr', ans: ansPoly, displayAns: ansPoly, placeholder: 'Ex : x + 12', exp: `C = <strong>${ansPoly}</strong>.` }
                ],
                finalQ: `Forme développée et réduite de C :`,
                finalKind: 'expr', finalAns: ansPoly, finalPlaceholder: 'Ex : x + 12',
                corrLines: [`C = ${expr}`, `C = ${devLine}`, `C = ${ansPoly}`],
                finalExp: `C = ${devLine} = <strong>${ansPoly}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Équations ax + b = c',
        desc: 'Résoudre en 2 étapes (solutions entières et solutions fractionnaires).',
        retenir: 'Éliminer b par +/− des deux côtés, puis diviser par a.',
        subSkills: [
          {
            id: 's1', label: '1. Solutions entières',
            gen: () => {
              const a = randInt(2, 7), x = (Math.random() < 0.4 ? -1 : 1) * randInt(2, 8);
              const b = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 9), c = a * x + b, rhs = c - b;
              const eq = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${fmtS(c)}`;
              return {
                enonce: `Résous l’équation : <strong>${eq}</strong>.`,
                steps: [
                  { q: `1) Pour éliminer ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}, quelle opération fait-on des deux côtés ? Que vaut <strong>${a}x</strong> ?`, aide: `Calcule ${fmtS(c)} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)}.`, kind: 'num', ans: String(rhs), displayAns: fmtS(rhs), exp: `${a}x = <strong>${fmtS(rhs)}</strong>.` },
                  { q: `2) Divise les deux membres par ${a} pour trouver <strong>x</strong> :`, aide: `x = ${fmtS(rhs)} ÷ ${a}.`, kind: 'num', ans: String(x), displayAns: fmtS(x), exp: `x = <strong>${fmtS(x)}</strong>.` }
                ],
                finalQ: 'Solution x :',
                finalKind: 'num', finalAns: String(x),
                corrLines: [eq, `${a}x = ${fmtS(c)} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)}`, `${a}x = ${fmtS(rhs)}`, `x = ${fr(fmtS(rhs), a)} = ${fmtS(x)}`],
                finalExp: `${a}x = ${fmtS(rhs)} ⇒ <strong>x = ${fmtS(x)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Équations ax + b = cx + d',
        desc: 'Solutions entières, fractionnaires exactes et équations avec parenthèses.',
        retenir: 'Développer si besoin, regrouper les x à gauche et les constantes à droite, puis diviser.',
        subSkills: [
          {
            id: 's1', label: '1. Solutions entières',
            gen: () => {
              const c = randInt(2, 5), diff = randInt(2, 5), a = c + diff;
              const x = (Math.random() < 0.4 ? -1 : 1) * randInt(2, 7);
              const b = (Math.random() < 0.5 ? -1 : 1) * randInt(2, 8);
              const d = a * x + b - c * x, rhs = d - b;
              const eq = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${c}x${d === 0 ? '' : (d > 0 ? ' + ' + d : ' − ' + Math.abs(d))}`;
              return {
                enonce: `Résous l’équation : <strong>${eq}</strong>.`,
                steps: [
                  { q: `1) Retire ${c}x des deux membres : combien reste-t-il de x à gauche ?`, aide: `${a} − ${c}.`, kind: 'num', ans: String(diff), exp: `Il reste <strong>${diff}x</strong>.` },
                  { q: `2) Passe la constante à droite : que vaut ${diff}x ?`, aide: `Calcule ${fmtS(d)} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)}.`, kind: 'num', ans: String(rhs), displayAns: fmtS(rhs), exp: `${diff}x = <strong>${fmtS(rhs)}</strong>.` },
                  { q: `3) Divise par ${diff} pour trouver x :`, aide: `${fmtS(rhs)} ÷ ${diff}.`, kind: 'num', ans: String(x), displayAns: fmtS(x), exp: `<strong>x = ${fmtS(x)}</strong>.` }
                ],
                finalQ: 'Solution x :',
                finalKind: 'num', finalAns: String(x),
                corrLines: [eq, `${diff}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${fmtS(d)}`, `${diff}x = ${fmtS(rhs)}`, `x = ${fr(fmtS(rhs), diff)} = ${fmtS(x)}`],
                finalExp: `${diff}x = ${fmtS(rhs)} ⇒ <strong>x = ${fmtS(x)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Solutions fractionnaires',
            gen: () => {
              const c = randInt(1, 3), diff = pick([2, 3, 4, 5]), a = c + diff;
              const rhs = pick([3, 5, 7, 9].filter(v => v % diff !== 0));
              const b = randInt(1, 5), d = rhs + b;
              const simp = frPlain(rhs, diff), dec = String(Math.round((rhs / diff) * 1000) / 1000);
              const eq = `${a}x + ${b} = ${c === 1 ? 'x' : c + 'x'} + ${d}`;
              return {
                enonce: `Résous et donne la solution exacte (forme <strong>a/b</strong>) : <strong>${eq}</strong>.`,
                steps: [
                  { q: `1) Regroupe les x à gauche et les nombres à droite : ${diff}x = ?`, aide: `${d} − ${b}.`, kind: 'num', ans: String(rhs), exp: `${diff}x = <strong>${rhs}</strong>.` },
                  { q: `2) Divise par ${diff} et donne la fraction exacte (ex : 5/3) :`, aide: `x = ${rhs}/${diff}.`, kind: 'num', ans: [simp, dec], displayAns: simp, exp: `x = <strong>${frSimp(rhs, diff)}</strong>.` }
                ],
                finalQ: 'Solution exacte x (forme a/b) :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [eq, `${diff}x = ${d} − ${b} = ${rhs}`, `x = ${frSimp(rhs, diff)}`],
                finalExp: `x = <strong>${frSimp(rhs, diff)}</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Avec distributivité',
            gen: () => {
              const k = pick([2, 3]), a = pick([2, 3]), c = k * a - pick([2, 3]);
              const x = randInt(2, 7), b = -randInt(2, 5);
              const kb = k * b, diff = k * a - c;
              const d = diff * x + kb, rhs = d - kb;
              const cTerm = c === 1 ? 'x' : `${c}x`;
              const rhsExpr = d === 0 ? cTerm : `${cTerm} ${d > 0 ? '+ ' + d : '− ' + Math.abs(d)}`;
              const eq = `${k}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}) = ${rhsExpr}`;
              const devL = fmtLinPoly(0, k * a, kb);
              return {
                enonce: `Résous l’équation avec parenthèses : <strong>${eq}</strong>.`,
                steps: [
                  { q: `1) Développe d’abord le membre de gauche ${k}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}) :`, aide: 'Distribue ' + k + ' sur les deux termes.', kind: 'expr', ans: devL, displayAns: devL, placeholder: 'Ex : 6x − 8', exp: `Membre gauche = <strong>${devL}</strong>.` },
                  { q: `2) Regroupe les x à gauche et les constantes à droite : que vaut ${diff}x ?`, aide: `${fmtS(d)} ${kb >= 0 ? '− ' + kb : '+ ' + Math.abs(kb)}.`, kind: 'num', ans: String(rhs), displayAns: fmtS(rhs), exp: `${diff}x = <strong>${fmtS(rhs)}</strong>.` },
                  { q: `3) Divise par ${diff} pour trouver x :`, aide: `${fmtS(rhs)} ÷ ${diff}.`, kind: 'num', ans: String(x), exp: `<strong>x = ${x}</strong>.` }
                ],
                finalQ: 'Solution x :',
                finalKind: 'num', finalAns: String(x),
                corrLines: [eq, `${devL} = ${rhsExpr}`, `${diff}x = ${fmtS(rhs)}`, `x = ${x}`],
                finalExp: `${devL} = ${rhsExpr} ⇒ <strong>x = ${x}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p6', courseIdx: 4, title: '6. Mise en équation',
        desc: 'Traduire un programme de calcul ou un périmètre en équation.',
        retenir: '1) Choisir x • 2) Traduire en équation • 3) Résoudre • 4) Vérifier.',
        subSkills: [
          {
            id: 's1', label: '1. Programme & Géométrie',
            gen: () => {
              const x = randInt(3, 9), e = randInt(2, 6), per = 4 * x + 2 * e;
              return {
                enonce: `Un rectangle a pour largeur <strong>x</strong> cm et pour longueur <strong>(x + ${e})</strong> cm. Son périmètre vaut <strong>${per} cm</strong>. Trouve sa largeur <strong>x</strong>.`,
                steps: [
                  { q: `1) Exprime le périmètre réduit 2 × (x + x + ${e}) en fonction de x :`, aide: `2 × (2x + ${e}) = 4x + ${2 * e}.`, kind: 'expr', ans: `4x + ${2 * e}`, displayAns: `4x + ${2 * e}`, placeholder: 'Ex : 4x + 8', exp: `Périmètre = <strong>4x + ${2 * e}</strong>.` },
                  { q: `2) Résous 4x + ${2 * e} = ${per} : que vaut 4x ?`, aide: `${per} − ${2 * e}.`, kind: 'num', ans: String(4 * x), exp: `4x = <strong>${4 * x}</strong>.` },
                  { q: `3) Divise par 4 pour trouver x (en cm) :`, aide: `${4 * x} ÷ 4.`, kind: 'num', ans: String(x), unit: 'cm', exp: `<strong>x = ${x} cm</strong> (longueur = ${x + e} cm).` }
                ],
                finalQ: 'Largeur x (en cm) :',
                finalKind: 'num', finalAns: String(x), finalUnit: 'cm',
                corrLines: [`Périmètre : 2(x + x + ${e}) = 4x + ${2 * e}`, `4x + ${2 * e} = ${per}`, `4x = ${4 * x}`, `x = ${x} cm`],
                finalExp: `4x + ${2 * e} = ${per} ⇒ <strong>x = ${x} cm</strong>.`
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Substitution (entier négatif & fraction) (4 pts)', kind: 'multi',
            intro: 'Soit A = −4(2x − 3). Calcule A pour chacune des deux valeurs :',
            items: [
              { lbl: 'a)', q: 'Pour x = −5 :', pts: 2, kind: 'num', ans: '52', corr: '−4 × (−10 − 3) = 52.' },
              { lbl: 'b)', q: `Pour x = ${fr(3, 2)} :`, pts: 2, kind: 'num', ans: '0', corr: '−4 × (3 − 3) = 0.' }
            ]
          },
          {
            title: 'Exercice 2 • Réduire en saisie libre (sommes & produits) (3 pts)', kind: 'multi',
            intro: 'Écris directement la forme réduite (utilise x² ou x^2 pour les carrés).',
            items: [
              { lbl: 'a)', q: '3x + 5 + 2x − 1 =', pts: 1, kind: 'expr', ans: '5x + 4', placeholder: 'Ex : 5x + 4', corr: '5x + 4.' },
              { lbl: 'b)', q: '4x × 3x =', pts: 1, kind: 'expr', ans: '12x²', placeholder: 'Ex : 12x²', corr: '12x².' },
              { lbl: 'c)', q: '2x² − 3x + x² + 5x =', pts: 1, kind: 'expr', ans: '3x² + 2x', placeholder: 'Ex : 3x² + 2x', corr: '3x² + 2x.' }
            ]
          },
          {
            title: 'Exercice 3 • Développer & Parenthèses (saisie libre) (4 pts)', kind: 'multi',
            intro: 'Développe et réduis sur ta feuille puis saisis le résultat final :',
            items: [
              { lbl: 'a)', q: 'A = −4(2x − 3) =', pts: 2, kind: 'expr', ans: '-8x + 12', placeholder: 'Ex : -8x + 12', corr: '−8x + 12.' },
              { lbl: 'b)', q: 'B = 5x − (2x − 7) =', pts: 2, kind: 'expr', ans: '3x + 7', placeholder: 'Ex : 3x + 7', corr: '5x − 2x + 7 = 3x + 7.' }
            ]
          },
          {
            title: 'Exercice 4 • Tester une égalité (2 pts)', kind: 'multi',
            intro: 'Calcule chaque membre séparément sur ta copie.',
            items: [
              { lbl: 'a)', q: 'x = 4 est-il solution de 3x + 2 = 2x + 6 ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 14 = 14.' },
              { lbl: 'b)', q: 'x = 2 est-il solution de 5x − 1 = 3x + 4 ?', pts: 1, kind: 'yn', ans: 'non', corr: 'Non : 9 ≠ 10.' }
            ]
          },
          {
            title: 'Exercice 5 • Résoudre des équations (4 pts)', kind: 'multi',
            intro: 'Donne chaque solution exacte (fraction irréductible a/b si besoin).',
            items: [
              { lbl: 'a)', q: '5x + 3 = 2x + 15 → x =', pts: 1.5, kind: 'num', ans: '4', corr: '3x = 12 → x = 4.' },
              { lbl: 'b)', q: '3x + 2 = x + 7 → x =', pts: 1.5, kind: 'num', ans: ['5/2', '2.5'], corr: '2x = 5 → x = 5/2 (= 2,5).' },
              { lbl: 'c)', q: '2(3x − 4) = 4x + 6 → x =', pts: 1, kind: 'num', ans: '7', corr: '6x − 8 = 4x + 6 → 2x = 14 → x = 7.' }
            ]
          },
          {
            title: 'Exercice 6 • Mise en équation (3 pts)', kind: 'multi',
            intro: 'Résous sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Je choisis x, je multiplie par 3 et j’ajoute −5 : j’obtiens 10. Que vaut x ?', pts: 1.5, kind: 'num', ans: '5', corr: '3x − 5 = 10 → x = 5.' },
              { lbl: 'b)', q: 'Un carré de côté (x + 2) cm a un périmètre de 28 cm. Que vaut x (en cm) ?', pts: 1.5, kind: 'num', ans: '5', unit: 'cm', corr: '4(x + 2) = 28 → x = 5 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis algébriques :',
          items: [
            { lbl: '1.', q: 'Trois entiers consécutifs ont pour somme 75. Quel est le PLUS PETIT des trois ?', ans: '24', unit: '', corr: '3x + 3 = 75 → x = 24.' },
            { lbl: '2.', q: 'Développe et réduis (saisie libre) : 3(2x + 4) − 2(x − 5) =', kind: 'expr', ans: '4x + 22', corr: '6x + 12 − 2x + 10 = 4x + 22.' }
          ]
        }
      },
      B: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Substitution (4 pts)', kind: 'multi',
            intro: 'Soit B = −3(2x − 5). Calcule B pour :',
            items: [
              { lbl: 'a)', q: 'Pour x = −4 :', pts: 2, kind: 'num', ans: '39', corr: '−3 × (−13) = 39.' },
              { lbl: 'b)', q: `Pour x = ${fr(5, 2)} :`, pts: 2, kind: 'num', ans: '0', corr: '−3 × (5 − 5) = 0.' }
            ]
          },
          {
            title: 'Exercice 2 • Réduire en saisie libre (3 pts)', kind: 'multi',
            intro: 'Écris directement la forme réduite.',
            items: [
              { lbl: 'a)', q: '7x − 2 − 4x + 9 =', pts: 1, kind: 'expr', ans: '3x + 7', placeholder: 'Ex : 3x + 7', corr: '3x + 7.' },
              { lbl: 'b)', q: '5x × 2x =', pts: 1, kind: 'expr', ans: '10x²', placeholder: 'Ex : 10x²', corr: '10x².' },
              { lbl: 'c)', q: '4x² + 2x − x² − 5x =', pts: 1, kind: 'expr', ans: '3x² - 3x', placeholder: 'Ex : 3x² - 3x', corr: '3x² − 3x.' }
            ]
          },
          {
            title: 'Exercice 3 • Développer & Parenthèses (saisie libre) (4 pts)', kind: 'multi',
            intro: 'Développe et réduis puis saisis le résultat :',
            items: [
              { lbl: 'a)', q: 'B = −3(2x − 5) =', pts: 2, kind: 'expr', ans: '-6x + 15', placeholder: 'Ex : -6x + 15', corr: '−6x + 15.' },
              { lbl: 'b)', q: 'C = 3(2x + 4) − 5x =', pts: 2, kind: 'expr', ans: 'x + 12', placeholder: 'Ex : x + 12', corr: '6x + 12 − 5x = x + 12.' }
            ]
          },
          {
            title: 'Exercice 4 • Tester une égalité (2 pts)', kind: 'multi',
            intro: 'Justifie sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'x = 3 est-il solution de 5x − 2 = 3x + 6 ?', pts: 1, kind: 'yn', ans: 'non', corr: 'Non : 13 ≠ 15.' },
              { lbl: 'b)', q: 'x = −2 est-il solution de 4x + 10 = −x ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 2 = 2.' }
            ]
          },
          {
            title: 'Exercice 5 • Résoudre des équations (4 pts)', kind: 'multi',
            intro: 'Solutions exactes (a/b si fraction).',
            items: [
              { lbl: 'a)', q: '7x − 5 = 3x − 17 → x =', pts: 1.5, kind: 'num', ans: '-3', corr: '4x = −12 → x = −3.' },
              { lbl: 'b)', q: '5x − 1 = 2x + 4 → x =', pts: 1.5, kind: 'num', ans: '5/3', corr: '3x = 5 → x = 5/3.' },
              { lbl: 'c)', q: '3(x + 2) = 2(x + 7) → x =', pts: 1, kind: 'num', ans: '8', corr: '3x + 6 = 2x + 14 → x = 8.' }
            ]
          },
          {
            title: 'Exercice 6 • Mise en équation (3 pts)', kind: 'multi',
            intro: 'Pose et résous sur ta copie.',
            items: [
              { lbl: 'a)', q: '4x − 7 = 21 → x =', pts: 1.5, kind: 'num', ans: '7', corr: '4x = 28 → x = 7.' },
              { lbl: 'b)', q: 'Rectangle de largeur x et longueur (x + 4) de périmètre 28 cm. Que vaut x (en cm) ?', pts: 1.5, kind: 'num', ans: '5', unit: 'cm', corr: '4x + 8 = 28 → x = 5 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis algébriques :',
          items: [
            { lbl: '1.', q: 'Quel nombre ajouté à son double et à son triple donne 42 ?', ans: '7', unit: '', corr: '6x = 42 → x = 7.' },
            { lbl: '2.', q: 'Développe et réduis (saisie libre) : 5(x − 2) − 3(2x − 4) =', kind: 'expr', ans: '-x + 2', corr: '5x − 10 − 6x + 12 = −x + 2.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 3. CHAPITRE 4 : LES FRACTIONS (EXCELLENCE ★★★ — GÉNÉRATEURS PARAMÉTRIQUES & RELATIFS)
   *    4 sections cours • 6 parties • 13 sous-compétences paramétriques • D.S. A/B (15 items)
   * ======================================================================== */
  DATA['fractions'] = {
    isExcellence: true,
    isDeep: true,
    retenir: 'Addition/Soustraction : MÊME dénominateur obligatoire. Multiplication : num × num et dén × dén (simplifier avant !). Division : multiplier par l’INVERSE de la 2ᵉ fraction. Priorités : parenthèses → × / ÷ → + / −.',
    piege: '1) On n’additionne JAMAIS les dénominateurs : 1/2 + 1/3 ≠ 2/5 ! 2) On ne simplifie JAMAIS par addition/soustraction ! 3) 0 n’a PAS d’inverse ! 4) Ne pas confondre opposé (−2/3) et inverse (3/2).',
    coursSections: [
      {
        title: '1. Égalité, Simplification & Signes d’une fraction',
        domain: 'Une fraction a/b n’existe que si le <strong>dénominateur b ≠ 0</strong>.',
        boxTitle: 'Propriétés fondamentales',
        boxHtml: `• On ne change pas la valeur d’une fraction en multipliant ou divisant numérateur et dénominateur par un même nombre non nul.<br>• <strong>Signes :</strong> ${fr('−a', 'b')} = ${fr('a', '−b')} = −${fr('a', 'b')} &nbsp;et&nbsp; ${fr('−a', '−b')} = ${fr('a', 'b')}.`,
        seyesTitle: 'Exemples',
        seyesLines: [
          `${fr(36, 48)} = ${fr('36 ÷ 12', '48 ÷ 12')} = ${fr(3, 4)}   •   ${fr('−12', '−18')} = ${fr(12, 18)} = ${fr(2, 3)}.`
        ],
        counterEx: `${fr('3 + 2', '5 + 2')} = ${fr(5, 7)} ≠ ${fr(3, 5)} : on ne simplifie JAMAIS par une addition !`
      },
      {
        title: '2. Additionner et soustraire des fractions',
        boxTitle: 'Méthode (Même dénominateur, Multiples, Entier ± fraction, Quelconques)',
        boxHtml: '1) Chercher un <strong>dénominateur commun</strong> (PPCM).<br>2) Transformer les fractions (ou l’entier : 3 = 12/4).<br>3) Additionner ou soustraire <strong>uniquement les numérateurs</strong>.<br>4) Simplifier le résultat au maximum.',
        seyesTitle: 'Exemples en colonne',
        seyesLines: [
          `A = ${fr(3, 4)} + ${fr(5, 12)} = ${fr(9, 12)} + ${fr(5, 12)} = ${fr(14, 12)} = ${fr(7, 6)}.`,
          `B = 3 − ${fr(5, 4)} = ${fr(12, 4)} − ${fr(5, 4)} = ${fr(7, 4)}.`
        ],
        counterEx: `${fr(1, 2)} + ${fr(1, 3)} = ${fr(5, 6)} et JAMAIS ${fr(2, 5)} !`
      },
      {
        title: '3. Multiplier, Inverse & Diviser',
        boxTitle: 'Règles',
        boxHtml: `• <strong>Produit :</strong> ${fr('a', 'b')} × ${fr('c', 'd')} = ${fr('a × c', 'b × d')} (simplifier avant de multiplier !).<br>• <strong>Inverse :</strong> l’inverse de ${fr('a', 'b')} (a ≠ 0) est ${fr('b', 'a')} (leur produit vaut 1 ; même signe !).<br>• <strong>Division :</strong> ${fr('a', 'b')} ÷ ${fr('c', 'd')} = ${fr('a', 'b')} × ${fr('d', 'c')}.`,
        seyesTitle: 'Exemples en colonne',
        seyesLines: [
          `C = ${fr(7, 5)} × ${fr(15, 14)} = ${fr('7 × 5 × 3', '5 × 7 × 2')} = ${fr(3, 2)}.`,
          `D = ${fr(3, 4)} ÷ ${fr(9, 8)} = ${fr(3, 4)} × ${fr(8, 9)} = ${fr(24, 36)} = ${fr(2, 3)}.`
        ],
        remarques: ['<strong>0 n’a PAS d’inverse.</strong>', 'Opposé de 2/3 = −2/3 (somme = 0) • Inverse de 2/3 = 3/2 (produit = 1).'],
        calcMethod: 'Utilise la touche fraction <strong>□/□</strong> pour vérifier la forme irréductible, puis <strong>S⇔D</strong> pour le décimal.'
      },
      {
        title: '4. Priorités opératoires & Problèmes du reste',
        boxTitle: 'Ordre des calculs',
        boxHtml: '1) Parenthèses • 2) Multiplications et divisions • 3) Additions et soustractions.<br>Pour « fraction du reste », calculer d’abord <strong>1 − p</strong> puis <strong>multiplier</strong> par la 2ᵉ fraction.',
        brevetModel: `« On boit ${fr(3, 5)} de 150 cL → il reste ${fr(2, 5)} × 150 = 60 cL. Puis ${fr(1, 4)} du reste → il reste ${fr(3, 4)} × 60 = <strong>45 cL</strong>. »`
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Simplifier & Comparer',
        desc: 'Simplifier par PGCD, comparer deux fractions et gérer les signes (−a)/(−b).',
        retenir: 'Diviser haut et bas par le PGCD • (−a)/(−b) = a/b.',
        subSkills: [
          {
            id: 's1', label: '1. Simplifier (PGCD)',
            gen: () => {
              const base = pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [5, 7], [7, 5], [7, 6]]);
              const k = randInt(3, 12), n = base[0] * k, d = base[1] * k;
              const simp = `${base[0]}/${base[1]}`;
              return {
                enonce: `Rends irréductible la fraction <strong>${fr(n, d)}</strong> (forme <strong>a/b</strong>).`,
                steps: [
                  { q: `1) Quel est le plus grand diviseur commun PGCD(${n} ; ${d}) ?`, aide: `Trouve le plus grand entier qui divise ${n} et ${d}.`, kind: 'num', ans: String(k), exp: `PGCD(${n} ; ${d}) = <strong>${k}</strong>.` },
                  { q: `2) Divise ${n} et ${d} par ${k} (forme a/b) :`, aide: `${n} ÷ ${k} sur ${d} ÷ ${k}.`, kind: 'num', ans: simp, displayAns: simp, exp: `${fr(n, d)} = <strong>${fr(base[0], base[1])}</strong>.` }
                ],
                finalQ: 'Fraction irréductible (a/b) :',
                finalKind: 'num', finalAns: simp,
                corrLines: [`${fr(n, d)} = ${fr(`${n} ÷ ${k}`, `${d} ÷ ${k}`)} = ${fr(base[0], base[1])}`],
                finalExp: `${fr(n, d)} = <strong>${fr(base[0], base[1])}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Comparer (<, =, >)',
            gen: () => {
              const d1 = pick([3, 4, 5, 6]), d2 = pick([4, 6, 8, 9, 10].filter(v => v !== d1));
              const n1 = randInt(1, d1 + 2), n2 = randInt(1, d2 + 2);
              const cd = lcm(d1, d2), e1 = n1 * (cd / d1), e2 = n2 * (cd / d2);
              const sym = e1 < e2 ? '<' : (e1 > e2 ? '>' : '=');
              return {
                enonce: `Compare <strong>${fr(n1, d1)}</strong> et <strong>${fr(n2, d2)}</strong>.`,
                steps: [
                  { q: `1) Quel est le plus petit dénominateur commun à ${d1} et ${d2} ?`, aide: `PPCM(${d1} ; ${d2}).`, kind: 'num', ans: String(cd), exp: `Dénominateur commun = <strong>${cd}</strong>.` },
                  { q: `2) Transforme la 1ʳᵉ fraction sur ${cd} : ${fr(n1, d1)} = ? / ${cd}. Quel est le numérateur ?`, aide: `Multiplie ${n1} par ${cd / d1}.`, kind: 'num', ans: String(e1), exp: `${fr(n1, d1)} = ${fr(e1, cd)} (et ${fr(n2, d2)} = ${fr(e2, cd)}).` },
                  { q: `3) Complète : ${fr(n1, d1)} … ${fr(n2, d2)}`, aide: `Compare les numérateurs ${e1} et ${e2}.`, kind: 'select', choices: ['<', '=', '>'], ans: sym, exp: `${e1} ${sym} ${e2} ⇒ ${fr(n1, d1)} <strong>${sym}</strong> ${fr(n2, d2)}.` }
                ],
                finalQ: `Symbole entre ${fr(n1, d1)} et ${fr(n2, d2)} :`,
                finalKind: 'select', finalChoices: ['<', '=', '>'], finalAns: sym,
                corrLines: [`${fr(n1, d1)} = ${fr(e1, cd)}  et  ${fr(n2, d2)} = ${fr(e2, cd)}`, `Comme ${e1} ${sym} ${e2}, on a ${fr(n1, d1)} ${sym} ${fr(n2, d2)}.`],
                finalExp: `${fr(e1, cd)} <strong>${sym}</strong> ${fr(e2, cd)}.`
              };
            }
          },
          {
            id: 's3', label: '3. Signes (−a)/(−b)',
            gen: () => {
              const base = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]);
              const k = randInt(3, 8);
              const s1 = Math.random() < 0.7 ? -1 : 1, s2 = s1 > 0 ? -1 : (Math.random() < 0.5 ? -1 : 1);
              const n = s1 * base[0] * k, d = s2 * base[1] * k;
              const isPos = (s1 * s2) > 0;
              const ans = (isPos ? '' : '-') + `${base[0]}/${base[1]}`;
              return {
                enonce: `Simplifie avec les signes : <strong>${fr(fmtS(n), fmtS(d))}</strong> (forme <strong>a/b</strong> ou <strong>−a/b</strong>).`,
                steps: [
                  { q: '1) Quel est le signe de ce quotient ?', aide: 'Mêmes signes → positif ; signes contraires → négatif.', kind: 'select', choices: ['positif', 'négatif'], ans: isPos ? 'positif' : 'négatif', exp: isPos ? '(−)/(−) → <strong>positif</strong>.' : 'Signes contraires → <strong>négatif</strong>.' },
                  { q: '2) Donne la fraction irréductible finale (avec le bon signe) :', aide: `Simplifie ${Math.abs(n)}/${Math.abs(d)} par ${k}.`, kind: 'num', ans, displayAns: ans, exp: `<strong>${ans}</strong>.` }
                ],
                finalQ: 'Fraction irréductible :',
                finalKind: 'num', finalAns: ans,
                corrLines: [`${fr(fmtS(n), fmtS(d))} = ${isPos ? '' : '−'}${fr(Math.abs(n), Math.abs(d))} = ${isPos ? '' : '−'}${fr(base[0], base[1])}`],
                finalExp: `<strong>${ans}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Addition & Soustraction',
        desc: 'Dénominateurs multiples, entier ± fraction et dénominateurs quelconques (avec relatifs).',
        retenir: 'Même dénominateur obligatoire avant d’additionner ou soustraire les numérateurs.',
        subSkills: [
          {
            id: 's1', label: '1. Dénominateurs multiples',
            gen: () => {
              const d1 = pick([3, 4, 5, 6]), mult = pick([2, 3, 4]), d2 = d1 * mult;
              const n1 = randInt(1, d1 + 2), n2 = randInt(1, d2 - 1), op = pick(['+', '−']);
              const e1 = n1 * mult, rn = op === '+' ? (e1 + n2) : (e1 - n2);
              const simp = frPlain(rn, d2), dec = String(Math.round((rn / d2) * 10000) / 10000);
              return {
                enonce: `Calcule <strong>A = ${fr(n1, d1)} ${op} ${fr(n2, d2)}</strong> (forme irréductible <strong>a/b</strong>).`,
                steps: [
                  { q: `1) Quel est le dénominateur commun (multiple de ${d1}) ?`, aide: `${d2} = ${d1} × ${mult}.`, kind: 'num', ans: String(d2), exp: `Dénominateur commun = <strong>${d2}</strong>.` },
                  { q: `2) Transforme ${fr(n1, d1)} sur ${d2} : quel est son nouveau numérateur (${n1} × ${mult}) ?`, aide: `Multiplie haut et bas par ${mult}.`, kind: 'num', ans: String(e1), exp: `${fr(n1, d1)} = ${fr(e1, d2)}.` },
                  { q: `3) Calcule ${e1} ${op} ${n2} puis simplifie au maximum (forme a/b) :`, aide: `${rn}/${d2} (PGCD = ${gcd(rn, d2)}).`, kind: 'num', ans: [simp, dec], displayAns: simp, exp: `A = <strong>${frSimp(rn, d2)}</strong>.` }
                ],
                finalQ: 'Résultat irréductible (a/b) :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [
                  `A = ${fr(n1, d1)} ${op} ${fr(n2, d2)}`,
                  `A = ${fr(e1, d2)} ${op} ${fr(n2, d2)}`,
                  `A = ${fr(fmtS(rn), d2)}${gcd(rn, d2) > 1 || d2 === 1 ? ` = ${frSimp(rn, d2)}` : ''}`
                ],
                finalExp: `A = <strong>${frSimp(rn, d2)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Entier ± fraction',
            gen: () => {
              const k = randInt(2, 5), d = pick([3, 4, 5, 6]), n = randInt(1, d + 2), op = pick(['+', '−']);
              const kd = k * d, rn = op === '+' ? (kd + n) : (kd - n);
              const simp = frPlain(rn, d), dec = String(Math.round((rn / d) * 10000) / 10000);
              return {
                enonce: `Calcule <strong>B = ${k} ${op} ${fr(n, d)}</strong> (forme irréductible <strong>a/b</strong>).`,
                steps: [
                  { q: `1) Écris l’entier ${k} sur le dénominateur ${d} : ${k} = ? / ${d}`, aide: `${k} × ${d}.`, kind: 'num', ans: String(kd), exp: `${k} = ${fr(kd, d)}.` },
                  { q: `2) Calcule ${fr(kd, d)} ${op} ${fr(n, d)} et simplifie (a/b) :`, aide: `(${kd} ${op} ${n}) / ${d}.`, kind: 'num', ans: [simp, dec], displayAns: simp, exp: `B = <strong>${frSimp(rn, d)}</strong>.` }
                ],
                finalQ: 'Résultat irréductible (a/b) :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [`B = ${k} ${op} ${fr(n, d)}`, `B = ${fr(kd, d)} ${op} ${fr(n, d)}`, `B = ${frSimp(rn, d)}`],
                finalExp: `B = <strong>${frSimp(rn, d)}</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Dénominateurs quelconques',
            gen: () => {
              const pr = pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6], [6, 9]]);
              const d1 = pr[0], d2 = pr[1], cd = lcm(d1, d2);
              const n1 = (Math.random() < 0.35 ? -1 : 1) * randInt(1, d1 + 1);
              const n2 = randInt(1, d2 - 1), op = pick(['+', '−']);
              const e1 = n1 * (cd / d1), e2 = n2 * (cd / d2);
              const rn = op === '+' ? (e1 + e2) : (e1 - e2);
              const simp = frPlain(rn, cd), dec = String(Math.round((rn / cd) * 10000) / 10000);
              return {
                enonce: `Calcule <strong>C = ${fr(fmtS(n1), d1)} ${op} ${fr(n2, d2)}</strong> (forme irréductible <strong>a/b</strong>).`,
                steps: [
                  { q: `1) Quel est le plus petit dénominateur commun à ${d1} et ${d2} ?`, aide: `PPCM(${d1} ; ${d2}).`, kind: 'num', ans: String(cd), exp: `Dénominateur commun = <strong>${cd}</strong>.` },
                  { q: `2) Après mise sur ${cd}, calcule le numérateur : ${fmtS(e1)} ${op} ${e2} :`, aide: `${fr(fmtS(e1), cd)} ${op} ${fr(e2, cd)}.`, kind: 'num', ans: String(rn), displayAns: fmtS(rn), exp: `Numérateur = <strong>${fmtS(rn)}</strong>.` },
                  { q: '3) Écris la fraction irréductible finale (a/b) :', aide: `Simplifie ${fmtS(rn)}/${cd} par ${gcd(rn, cd)}.`, kind: 'num', ans: [simp, dec], displayAns: simp, exp: `C = <strong>${frSimp(rn, cd)}</strong>.` }
                ],
                finalQ: 'Résultat irréductible (a/b) :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [
                  `C = ${fr(fmtS(n1), d1)} ${op} ${fr(n2, d2)}`,
                  `C = ${fr(fmtS(e1), cd)} ${op} ${fr(e2, cd)}`,
                  `C = ${fr(fmtS(rn), cd)}${gcd(rn, cd) > 1 ? ` = ${frSimp(rn, cd)}` : ''}`
                ],
                finalExp: `C = <strong>${frSimp(rn, cd)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Multiplier des fractions',
        desc: 'Produits de fractions positives et négatives avec simplification.',
        retenir: '(a/b) × (c/d) = (a × c) / (b × d) — toujours simplifier au maximum !',
        subSkills: [
          {
            id: 's1', label: '1. Positives (simplification croisée)',
            gen: () => {
              const p1 = pick([2, 3, 5, 7]), p2 = pick([2, 3, 5].filter(v => v !== p1));
              const a = p1 * randInt(1, 3), d = p1 * randInt(2, 4);
              const c = p2 * randInt(1, 3), b = p2 * randInt(1, 3);
              const rn = a * c, rd = b * d, simp = frPlain(rn, rd), dec = String(Math.round((rn / rd) * 10000) / 10000);
              return {
                enonce: `Calcule <strong>D = ${fr(a, b)} × ${fr(c, d)}</strong> (forme irréductible <strong>a/b</strong>).`,
                steps: [
                  { q: `1) Produit des numérateurs (${a} × ${c}) :`, aide: 'Pas besoin de dénominateur commun !', kind: 'num', ans: String(rn), exp: `${a} × ${c} = <strong>${rn}</strong>.` },
                  { q: `2) Produit des dénominateurs (${b} × ${d}) :`, aide: `${b} × ${d}.`, kind: 'num', ans: String(rd), exp: `${b} × ${d} = <strong>${rd}</strong>.` },
                  { q: `3) Simplifie ${fr(rn, rd)} au maximum (forme a/b) :`, aide: `Divise par PGCD = ${gcd(rn, rd)}.`, kind: 'num', ans: [simp, dec], displayAns: simp, exp: `D = <strong>${frSimp(rn, rd)}</strong>.` }
                ],
                finalQ: 'Produit irréductible (a/b) :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [`D = ${fr(a, b)} × ${fr(c, d)}`, `D = ${fr(rn, rd)}`, `D = ${frSimp(rn, rd)}`],
                finalExp: `D = <strong>${frSimp(rn, rd)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Avec relatifs négatifs',
            gen: () => {
              const s1 = Math.random() < 0.7 ? -1 : 1, s2 = s1 > 0 ? -1 : (Math.random() < 0.5 ? -1 : 1);
              const n1 = s1 * pick([3, 4, 5, 6, 7]), d1 = pick([4, 6, 8, 9]);
              const n2 = s2 * pick([2, 3, 4, 9]), d2 = pick([5, 7, 10, 14]);
              const rn = n1 * n2, rd = d1 * d2, isPos = rn > 0;
              const simp = frPlain(rn, rd), dec = String(Math.round((rn / rd) * 10000) / 10000);
              return {
                enonce: `Calcule <strong>E = ${fr(fmtS(n1), d1)} × ${fr(fmtS(n2), d2)}</strong> (forme irréductible).`,
                steps: [
                  { q: '1) Quel est le signe du produit ?', aide: isPos ? '(−) × (−) = +' : 'Signes contraires → −.', kind: 'select', choices: ['positif', 'négatif'], ans: isPos ? 'positif' : 'négatif', exp: isPos ? 'Produit <strong>positif</strong>.' : 'Produit <strong>négatif</strong>.' },
                  { q: `2) Donne la fraction irréductible finale (ex : ${simp}) :`, aide: `Simplifie ${fmtS(rn)}/${rd} par ${gcd(rn, rd)}.`, kind: 'num', ans: [simp, dec], displayAns: simp, exp: `E = <strong>${frSimp(rn, rd)}</strong>.` }
                ],
                finalQ: 'Produit irréductible :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [`E = ${fr(fmtS(n1), d1)} × ${fr(fmtS(n2), d2)}`, `E = ${fr(fmtS(rn), rd)} = ${frSimp(rn, rd)}`],
                finalExp: `E = <strong>${frSimp(rn, rd)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Inverse & Division',
        desc: 'Opposé vs Inverse (saisie libre) et division de fractions positives ou relatives.',
        retenir: 'Inverse de a/b = b/a (même signe !). Diviser = multiplier par l’inverse de la 2ᵉ fraction.',
        subSkills: [
          {
            id: 's1', label: '1. Inverse (saisie libre)',
            gen: () => {
              const s = Math.random() < 0.5 ? -1 : 1;
              const copPr = pick([[2, 3], [2, 5], [2, 7], [2, 9], [3, 4], [3, 5], [3, 7], [3, 8], [4, 5], [4, 7], [4, 9], [5, 6], [5, 7], [5, 8], [5, 9], [6, 7], [7, 8], [7, 9], [8, 9]]);
              const flip = Math.random() < 0.5;
              const na = flip ? copPr[1] : copPr[0], nb = flip ? copPr[0] : copPr[1];
              const ans = (s < 0 ? '-' : '') + `${nb}/${na}`;
              return {
                enonce: `Quel est l’<strong>inverse</strong> de <strong>${s < 0 ? '−' : ''}${fr(na, nb)}</strong> (écris sous forme <strong>a/b</strong>) ?`,
                steps: [
                  { q: '1) L’inverse garde-t-il le même signe ou change-t-il de signe ?', aide: 'Le produit d’un nombre par son inverse vaut +1 (donc ils ont le MÊME signe !).', kind: 'select', choices: ['même signe', 'signe contraire'], ans: 'même signe', exp: 'Ils ont toujours le <strong>même signe</strong>.' },
                  { q: '2) Écris l’inverse en échangeant numérateur et dénominateur :', aide: `Retourne ${na}/${nb} en gardant le signe.`, kind: 'num', ans, displayAns: ans, exp: `Inverse = <strong>${ans}</strong>.` }
                ],
                finalQ: 'Inverse (forme a/b) :',
                finalKind: 'num', finalAns: ans,
                finalTraps: [{ match: (s < 0 ? '' : '-') + `${na}/${nb}`, msg: '⚠️ Tu as donné l’OPPOSÉ au lieu de l’INVERSE !' }],
                corrLines: [`Inverse de ${s < 0 ? '−' : ''}${fr(na, nb)} = ${s < 0 ? '−' : ''}${fr(nb, na)}  (car leur produit vaut 1)`],
                finalExp: `Inverse = <strong>${ans}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Diviser deux fractions',
            gen: () => {
              const n1 = (Math.random() < 0.35 ? -1 : 1) * randInt(2, 7), d1 = pick([3, 4, 5, 6]);
              const n2 = randInt(2, 7), d2 = pick([3, 4, 5, 8, 9]);
              const rn = n1 * d2, rd = d1 * n2, simp = frPlain(rn, rd), dec = String(Math.round((rn / rd) * 10000) / 10000);
              return {
                enonce: `Calcule <strong>F = ${fr(fmtS(n1), d1)} ÷ ${fr(n2, d2)}</strong> (forme irréductible <strong>a/b</strong>).`,
                steps: [
                  { q: `1) Quel est l’inverse de la 2ᵉ fraction ${fr(n2, d2)} (forme a/b) ?`, aide: 'Retourne uniquement la 2ᵉ fraction.', kind: 'num', ans: `${d2}/${n2}`, displayAns: `${d2}/${n2}`, exp: `Inverse = <strong>${fr(d2, n2)}</strong>.` },
                  { q: `2) Calcule ${fr(fmtS(n1), d1)} × ${fr(d2, n2)} et donne la fraction irréductible :`, aide: `(${fmtS(n1)}×${d2}) / (${d1}×${n2}) = ${fmtS(rn)}/${rd}, simplifie par ${gcd(rn, rd)}.`, kind: 'num', ans: [simp, dec], displayAns: simp, exp: `F = <strong>${frSimp(rn, rd)}</strong>.` }
                ],
                finalQ: 'Quotient irréductible (a/b) :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [`F = ${fr(fmtS(n1), d1)} ÷ ${fr(n2, d2)}`, `F = ${fr(fmtS(n1), d1)} × ${fr(d2, n2)}`, `F = ${fr(fmtS(rn), rd)} = ${frSimp(rn, rd)}`],
                finalExp: `F = <strong>${frSimp(rn, rd)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Priorités opératoires',
        desc: 'Priorité × avant +/− et calculs avec parenthèses.',
        retenir: '1) Parenthèses • 2) × et ÷ • 3) + et −.',
        subSkills: [
          {
            id: 's1', label: '1. Priorité × avant + / −',
            gen: () => {
              const d1 = pick([4, 6]), a = randInt(2, d1 - 1), op = pick(['+', '−']);
              const b = randInt(1, 3), c = pick([2, 3]), d2 = pick([5, 6]);
              // a/d1 op (b/d1)*(c/d2)
              const pN = b * c, pD = d1 * d2, prodSimp = frPlain(pN, pD);
              const aScaled = a * d2, resN = op === '+' ? (aScaled + pN) : (aScaled - pN);
              const simp = frPlain(resN, pD), dec = String(Math.round((resN / pD) * 10000) / 10000);
              return {
                enonce: `Calcule <strong>G = ${fr(a, d1)} ${op} ${fr(b, d1)} × ${fr(c, d2)}</strong> (forme irréductible).`,
                steps: [
                  { q: '1) Quelle opération effectue-t-on en PREMIER ?', aide: 'Règle des priorités.', kind: 'select', choices: ['La multiplication', op === '+' ? 'L’addition' : 'La soustraction'], ans: 'La multiplication', exp: 'Toujours <strong>la multiplication</strong> en premier !' },
                  { q: `2) Calcule le produit prioritaire ${fr(b, d1)} × ${fr(c, d2)} (forme a/b) :`, aide: `${pN}/${pD} à simplifier si possible.`, kind: 'num', ans: [prodSimp, `${pN}/${pD}`], displayAns: prodSimp, exp: `Produit = <strong>${frSimp(pN, pD)}</strong>.` },
                  { q: `3) Termine G = ${fr(a, d1)} ${op} ${frSimp(pN, pD)} (forme irréductible a/b) :`, aide: `Mets sur ${pD} puis simplifie par ${gcd(resN, pD)}.`, kind: 'num', ans: [simp, dec], displayAns: simp, exp: `G = <strong>${frSimp(resN, pD)}</strong>.` }
                ],
                finalQ: 'Résultat irréductible (a/b) :',
                finalKind: 'num', finalAns: [simp, dec],
                corrLines: [
                  `G = ${fr(a, d1)} ${op} ${fr(b, d1)} × ${fr(c, d2)}`,
                  `G = ${fr(a, d1)} ${op} ${fr(pN, pD)}`,
                  `G = ${fr(aScaled, pD)} ${op} ${fr(pN, pD)}`,
                  `G = ${fr(fmtS(resN), pD)} = ${frSimp(resN, pD)}`
                ],
                finalExp: `G = <strong>${frSimp(resN, pD)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p6', courseIdx: 3, title: '6. Problèmes de reste (2 étapes)',
        desc: 'Fraction d’une quantité puis fraction du reste.',
        retenir: 'Reste = 1 − p ; puis on multiplie le reste par la 2ᵉ fraction.',
        subSkills: [
          {
            id: 's1', label: '1. Fraction du reste',
            gen: () => {
              const d1 = pick([3, 4, 5]), n1 = randInt(1, d1 - 1);
              const d2 = pick([3, 4, 5]), n2 = randInt(1, d2 - 1);
              const mult = randInt(2, 6), tot = d1 * d2 * mult;
              const r1 = tot * (d1 - n1) / d1, r2 = r1 * (d2 - n2) / d2;
              return {
                enonce: `Sur une réserve de <strong>${tot} L</strong>, on utilise <strong>${fr(n1, d1)}</strong> le matin, puis <strong>${fr(n2, d2)} DU RESTE</strong> l’après-midi. Combien de litres reste-t-il le soir ?`,
                steps: [
                  { q: `1) Après le matin, quelle fraction de la réserve reste-t-il (1 − ${n1}/${d1}) ?`, aide: `(${d1} − ${n1}) / ${d1}.`, kind: 'num', ans: `${d1 - n1}/${d1}`, displayAns: `${d1 - n1}/${d1}`, exp: `Il reste <strong>${fr(d1 - n1, d1)}</strong>.` },
                  { q: `2) Combien de litres cela représente-t-il ((${d1 - n1}/${d1}) × ${tot}, en L) ?`, aide: `(${tot} ÷ ${d1}) × ${d1 - n1}.`, kind: 'num', ans: String(r1), unit: 'L', exp: `1er reste = <strong>${r1} L</strong>.` },
                  { q: `3) On utilise ${n2}/${d2} de ces ${r1} L. Combien de litres reste-t-il finalement (en L) ?`, aide: `Il reste (${d2 - n2}/${d2}) × ${r1}.`, kind: 'num', ans: String(r2), unit: 'L', exp: `Reste final = <strong>${r2} L</strong>.` }
                ],
                finalQ: 'Volume restant le soir (en L) :',
                finalKind: 'num', finalAns: String(r2), finalUnit: 'L',
                corrLines: [
                  `Reste après le matin : ${fr(d1 - n1, d1)} × ${tot} = ${r1} L`,
                  `Reste le soir : ${fr(d2 - n2, d2)} × ${r1} = ${r2} L`
                ],
                finalExp: `Reste final = <strong>${r2} L</strong>.`
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice interdite',
        exos: [
          {
            title: 'Exercice 1 • Simplification & Vocabulaire (3 pts)', kind: 'multi',
            intro: 'Donne chaque fraction sous forme irréductible a/b et réponds aux questions.',
            items: [
              { lbl: 'a)', q: `Simplifie ${fr(36, 48)} :`, pts: 1, kind: 'num', ans: '3/4', corr: '÷ 12 → 3/4.' },
              { lbl: 'b)', q: `Simplifie ${fr(42, 70)} :`, pts: 1, kind: 'num', ans: '3/5', corr: '÷ 14 → 3/5.' },
              { lbl: 'c)', q: 'Vrai ou Faux : le nombre 0 possède un inverse.', pts: 0.5, kind: 'vf', ans: 'faux', corr: 'Faux : 0 n’a pas d’inverse.' },
              { lbl: 'd)', q: `Quel est l’inverse de −${fr(3, 5)} ?`, pts: 0.5, kind: 'num', ans: '-5/3', corr: '−5/3.' }
            ]
          },
          {
            title: 'Exercice 2 • Additions & Soustractions (4 pts)', kind: 'multi',
            intro: 'Rédige en colonne sur ta feuille (réponse irréductible a/b).',
            items: [
              { lbl: 'a)', q: `${fr(3, 4)} + ${fr(5, 12)} =`, pts: 1.5, kind: 'num', ans: '7/6', corr: '9/12 + 5/12 = 14/12 = 7/6.' },
              { lbl: 'b)', q: `${fr(2, 3)} − ${fr(1, 5)} =`, pts: 1.5, kind: 'num', ans: '7/15', corr: '10/15 − 3/15 = 7/15.' },
              { lbl: 'c)', q: `3 − ${fr(5, 4)} =`, pts: 1, kind: 'num', ans: '7/4', corr: '12/4 − 5/4 = 7/4.' }
            ]
          },
          {
            title: 'Exercice 3 • Multiplications (3 pts)', kind: 'multi',
            intro: 'Simplifie avant de multiplier si possible.',
            items: [
              { lbl: 'a)', q: `${fr(7, 5)} × ${fr(15, 14)} =`, pts: 1.5, kind: 'num', ans: ['3/2', '1.5'], corr: '3/2.' },
              { lbl: 'b)', q: `${fr('−4', 9)} × ${fr(3, 10)} =`, pts: 1.5, kind: 'num', ans: '-2/15', corr: '−2/15.' }
            ]
          },
          {
            title: 'Exercice 4 • Divisions (3 pts)', kind: 'multi',
            intro: 'Multiplie par l’inverse de la 2ᵉ fraction.',
            items: [
              { lbl: 'a)', q: `${fr(4, 5)} ÷ ${fr(2, 5)} =`, pts: 1.5, kind: 'num', ans: '2', corr: '2.' },
              { lbl: 'b)', q: `${fr(3, 4)} ÷ ${fr(9, 8)} =`, pts: 1.5, kind: 'num', ans: '2/3', corr: '2/3.' }
            ]
          },
          {
            title: 'Exercice 5 • Priorités opératoires (4 pts)', kind: 'multi',
            intro: 'Rédige en colonne sur ta feuille.',
            items: [
              { lbl: 'a)', q: `${fr(3, 4)} − ${fr(1, 4)} × ${fr(2, 5)} =`, pts: 2, kind: 'num', ans: ['13/20', '0.65'], corr: '15/20 − 2/20 = 13/20.' },
              { lbl: 'b)', q: `(${fr(1, 2)} + ${fr(1, 3)}) × ${fr(6, 5)} =`, pts: 2, kind: 'num', ans: '1', corr: '(5/6) × (6/5) = 1.' }
            ]
          },
          {
            title: 'Exercice 6 • Problème en 2 étapes (3 pts)', kind: 'multi',
            intro: 'Une bouteille contient 150 cL. Léo en boit 3/5 le matin, puis 1/4 DU RESTE le midi.',
            items: [
              { lbl: 'a)', q: 'Combien de cL reste-t-il après le matin ?', pts: 1.5, kind: 'num', ans: '60', unit: 'cL', corr: '60 cL.' },
              { lbl: 'b)', q: 'Combien de cL reste-t-il après le midi ?', pts: 1.5, kind: 'num', ans: '45', unit: 'cL', corr: '45 cL.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis fractions :',
          items: [
            { lbl: '1.', q: 'Quelle est la moitié du tiers du quart de 120 ?', ans: '5', unit: '', corr: '120 ÷ 24 = 5.' },
            { lbl: '2.', q: 'On boit la moitié d’une carafe, puis le tiers du reste. Quelle fraction (a/b) reste-t-il ?', ans: '1/3', unit: '', corr: '(2/3) × (1/2) = 1/3.' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice interdite',
        exos: [
          {
            title: 'Exercice 1 • Simplification & Vocabulaire (3 pts)', kind: 'multi',
            intro: 'Simplifie au maximum.',
            items: [
              { lbl: 'a)', q: `Simplifie ${fr(45, 60)} :`, pts: 1, kind: 'num', ans: '3/4', corr: '3/4.' },
              { lbl: 'b)', q: `Simplifie ${fr(56, 40)} :`, pts: 1, kind: 'num', ans: '7/5', corr: '7/5.' },
              { lbl: 'c)', q: `Vrai ou Faux : ${fr('3 + 4', '5 + 4')} = ${fr(3, 5)}.`, pts: 0.5, kind: 'vf', ans: 'faux', corr: 'Faux : 7/9 ≠ 3/5.' },
              { lbl: 'd)', q: 'Inverse de −4 (forme −a/b) :', pts: 0.5, kind: 'num', ans: '-1/4', corr: '−1/4.' }
            ]
          },
          {
            title: 'Exercice 2 • Additions & Soustractions (4 pts)', kind: 'multi',
            intro: 'Forme irréductible a/b.',
            items: [
              { lbl: 'a)', q: `${fr(2, 3)} + ${fr(5, 6)} =`, pts: 1.5, kind: 'num', ans: ['3/2', '1.5'], corr: '3/2.' },
              { lbl: 'b)', q: `${fr(3, 4)} − ${fr(2, 5)} =`, pts: 1.5, kind: 'num', ans: ['7/20', '0.35'], corr: '7/20.' },
              { lbl: 'c)', q: `2 + ${fr(3, 5)} =`, pts: 1, kind: 'num', ans: ['13/5', '2.6'], corr: '13/5.' }
            ]
          },
          {
            title: 'Exercice 3 • Multiplications (3 pts)', kind: 'multi',
            intro: 'Simplifie avant de multiplier.',
            items: [
              { lbl: 'a)', q: `${fr(9, 4)} × ${fr(8, 3)} =`, pts: 1.5, kind: 'num', ans: '6', corr: '6.' },
              { lbl: 'b)', q: `${fr('−5', 6)} × ${fr('−9', 10)} =`, pts: 1.5, kind: 'num', ans: ['3/4', '0.75'], corr: '3/4.' }
            ]
          },
          {
            title: 'Exercice 4 • Divisions (3 pts)', kind: 'multi',
            intro: 'Multiplie par l’inverse.',
            items: [
              { lbl: 'a)', q: `6 ÷ ${fr(3, 2)} =`, pts: 1.5, kind: 'num', ans: '4', corr: '4.' },
              { lbl: 'b)', q: `${fr(5, 6)} ÷ ${fr(5, 12)} =`, pts: 1.5, kind: 'num', ans: '2', corr: '2.' }
            ]
          },
          {
            title: 'Exercice 5 • Priorités opératoires (4 pts)', kind: 'multi',
            intro: 'Rédige en colonne sur ta feuille.',
            items: [
              { lbl: 'a)', q: `${fr(5, 6)} − ${fr(1, 6)} × ${fr(3, 5)} =`, pts: 2, kind: 'num', ans: '11/15', corr: '11/15.' },
              { lbl: 'b)', q: `(${fr(2, 3)} − ${fr(1, 6)}) ÷ ${fr(5, 4)} =`, pts: 2, kind: 'num', ans: ['2/5', '0.4'], corr: '2/5.' }
            ]
          },
          {
            title: 'Exercice 6 • Problème en 2 étapes (3 pts)', kind: 'multi',
            intro: 'Maya lit 2/3 d’un roman de 180 pages la 1ʳᵉ semaine, puis 1/5 DU RESTE le dimanche.',
            items: [
              { lbl: 'a)', q: 'Pages restantes après la 1ʳᵉ semaine :', pts: 1.5, kind: 'num', ans: '60', unit: 'pages', corr: '60 pages.' },
              { lbl: 'b)', q: 'Pages restantes après dimanche :', pts: 1.5, kind: 'num', ans: '48', unit: 'pages', corr: '48 pages.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis :',
          items: [
            { lbl: '1.', q: `Calcule ${fr(1, 2)} + ${fr(1, 4)} + ${fr(1, 8)} (a/b) :`, ans: '7/8', unit: '', corr: '7/8.' },
            { lbl: '2.', q: 'Quel nombre a pour inverse 0,25 ?', ans: '4', unit: '', corr: '4.' }
          ]
        }
      }
    }
  };
})();
