/* ==========================================================================
 * MODULES PÉDAGOGIQUES v167 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🎯 Module « Partir d’une difficulté » (Arbre des Prérequis + Étape 0)
 *   2. 🔁 Atelier « Exercices Jumeaux & Variantes » (TBI & PDF A4)
 *   3. ⌨️ Clavier Maths Tactile (±, −, ,, /) dans Mini-Manches & Diagnostics
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function normVal(raw) {
    return String(raw || '').trim().toLowerCase()
      .replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*')
      .replace(/\s+/g, '').replace(/^\+/, '');
  }

  /* ========================================================================
   * 1. 🎯 MODULE « PARTIR D'UNE DIFFICULTÉ » (ARBRE DES PRÉREQUIS + ÉTAPE 0)
   * ======================================================================== */
  const DIFF_TREES_4E = [
    {
      id: 'pythagore',
      icon: '📐',
      title: 'Blocage sur Pythagore',
      quote: '« Il connaît la formule mais écrit 6² = 12 ou bloque sur √49 »',
      chId: 'pythagore',
      nodes: [
        {
          id: 'p_carre', label: 'Carrés parfaits', origin: 'Prérequis Calcul',
          q: 'Que vaut 6² (le carré de 6) ?', choices: ['12 (car 6 × 2)', '36 (car 6 × 6)', '8 (car 6 + 2)'], ok: 1,
          memo: 'Le carré d’un nombre est le produit de ce nombre par lui-même : a² = a × a (jamais a × 2 !).',
          drills: [
            { q: 'Calcule 7² (7 × 7) :', exp: '49', hint: '7 × 7 = 49' },
            { q: 'Calcule 9² (9 × 9) :', exp: '81', hint: '9 × 9 = 81' }
          ]
        },
        {
          id: 'p_hyp', label: 'Identifier l’hypoténuse', origin: 'Lecture de figure',
          q: 'Dans ABC rectangle en A, quel côté est l’hypoténuse ?', choices: ['[AB]', '[BC] (en face de A)', '[AC]'], ok: 1,
          memo: 'L’hypoténuse est toujours le plus long côté, situé EN FACE de l’angle droit.',
          drills: [
            { q: 'Si DEF est rectangle en E, quelle est l’hypoténuse (écris DF, DE ou EF) ?', exp: 'df', hint: 'En face de E, il reste D et F → DF.' }
          ]
        },
        {
          id: 'p_rac', label: 'Racine carrée (√)', origin: 'Sens de √a',
          q: 'On trouve BC² = 49. Combien mesure BC ?', choices: ['24,5 cm (49 ÷ 2)', '7 cm (car 7 × 7 = 49)', '49 cm'], ok: 1,
          memo: 'Pour passer de BC² à BC, on ne divise PAS par 2 : on cherche le nombre positif dont le carré vaut 49 (√49 = 7).',
          drills: [
            { q: 'Si BC² = 64, que vaut BC ?', exp: '8', hint: '8 × 8 = 64, donc √64 = 8.' },
            { q: 'Que vaut √100 ?', exp: '10', hint: '10 × 10 = 100.' }
          ]
        },
        {
          id: 'p_form', label: 'Appliquer la formule', origin: 'Compétence 4e',
          q: 'RST rectangle en R avec RS = 6 cm et RT = 8 cm. Longueur de ST ?', choices: ['14 cm', '10 cm (√100)', '28 cm'], ok: 1,
          memo: 'ST² = RS² + RT² = 6² + 8² = 36 + 64 = 100, donc ST = √100 = 10 cm.',
          drills: [
            { q: 'Dans IJK rectangle en I (IJ = 3 cm, IK = 4 cm), combien mesure JK ?', exp: '5', hint: '3² + 4² = 9 + 16 = 25 → √25 = 5.' }
          ]
        }
      ]
    },
    {
      id: 'relatifs',
      icon: '🌡️',
      title: 'Blocage sur les Relatifs',
      quote: '« Il confond −3 − 5 = −8 (ascenseur) et (−3) × (−5) = +15 »',
      chId: 'nombres-relatifs',
      nodes: [
        {
          id: 'r_asc', label: 'Ascenseur (+ / −)', origin: 'Prérequis 5e',
          q: 'Il fait −3 °C et la température baisse de 5 °C. Calcul :', choices: ['−3 − 5 = +8 °C', '−3 − 5 = −8 °C', '−3 − 5 = −2 °C'], ok: 1,
          memo: 'Sans signe ×, on utilise l’ascenseur : à −3, si on descend de 5 étages, on arrive à −8 (pas de « moins par moins » !).',
          drills: [
            { q: 'Calcule −4 − 5 :', exp: '-9', hint: 'Tu es à −4 et tu descends de 5 → −9.' },
            { q: 'Calcule −7 + 3 :', exp: '-4', hint: 'Tu es à −7 et tu montes de 3 → −4.' }
          ]
        },
        {
          id: 'r_prod', label: 'Règle des signes (× / ÷)', origin: 'Produit 4e',
          q: 'Combien vaut (−6) × (−4) ?', choices: ['−24', '−10', '+24'], ok: 2,
          memo: 'En multiplication/division : même signe → POSITIF (+) ; signes contraires → NÉGATIF (−).',
          drills: [
            { q: 'Calcule (−5) × (−3) :', exp: '15', hint: 'Deux négatifs multipliés → +15.' },
            { q: 'Calcule (−4) × 6 :', exp: '-24', hint: 'Signes contraires → −24.' }
          ]
        },
        {
          id: 'r_prio', label: 'Priorités opératoires', origin: 'Enchaînement 4e',
          q: 'Combien vaut −3 + 5 × (−2) ?', choices: ['−4 (gauche à droite)', '−13 (multiplication d’abord)', '+7'], ok: 1,
          memo: 'La multiplication est toujours prioritaire : 5 × (−2) = −10, puis −3 + (−10) = −13.',
          drills: [
            { q: 'Calcule −2 + 4 × (−3) :', exp: '-14', hint: '4 × (−3) = −12, puis −2 + (−12) = −14.' }
          ]
        },
        {
          id: 'r_inv', label: 'Marche arrière (Inverses)', origin: 'Programmes 4e',
          q: 'On multiplie un nombre par (−4) et on obtient 20. Quel était ce nombre ?', choices: ['5', '−5', '16'], ok: 1,
          memo: 'Pour remonter un programme, on fait l’opération inverse : 20 ÷ (−4) = −5.',
          drills: [
            { q: 'Un nombre multiplié par (−3) donne 18. Quel est ce nombre ?', exp: '-6', hint: '18 ÷ (−3) = −6.' }
          ]
        }
      ]
    },
    {
      id: 'fractions',
      icon: '🍍',
      title: 'Blocage sur les Fractions',
      quote: '« Il additionne les dénominateurs (1/2 + 1/3 = 2/5) ou met sur le même dénom. pour multiplier »',
      chId: 'fractions',
      nodes: [
        {
          id: 'f_same', label: 'Même dénominateur', origin: 'Prérequis 5e',
          q: 'Combien vaut 3/5 + 4/5 ?', choices: ['7/10', '7/5', '12/5'], ok: 1,
          memo: 'On additionne UNIQUEMENT les numérateurs et on garde le dénominateur commun : 3/5 + 4/5 = 7/5.',
          drills: [
            { q: 'Calcule 2/7 + 3/7 (écris sous forme a/b) :', exp: '5/7', hint: '(2 + 3)/7 = 5/7.' }
          ]
        },
        {
          id: 'f_mult', label: 'Dénominateurs multiples', origin: 'Prérequis 5e',
          q: 'Pour calculer 1/2 + 1/6, en quoi transforme-t-on 1/2 ?', choices: ['1/6', '3/6', '2/6'], ok: 1,
          memo: 'On multiplie en haut ET en bas par 3 : (1×3)/(2×3) = 3/6.',
          drills: [
            { q: 'Calcule 1/2 + 1/6 (écris 4/6 ou 2/3) :', exp: '2/3', alt: ['4/6'], hint: '3/6 + 1/6 = 4/6 = 2/3.' }
          ]
        },
        {
          id: 'f_prod', label: 'Produit sans dénom. commun', origin: 'Multiplication 4e',
          q: 'Combien vaut 2/3 × 4/5 ?', choices: ['8/15', '6/8', '10/12'], ok: 0,
          memo: 'Pour multiplier deux fractions, PAS besoin de dénominateur commun : on multiplie en haut (2×4) et en bas (3×5).',
          drills: [
            { q: 'Calcule 3/4 × 5/7 (écris a/b) :', exp: '15/28', hint: '3×5 = 15 et 4×7 = 28 → 15/28.' }
          ]
        },
        {
          id: 'f_inv', label: 'Diviser = × par l’inverse', origin: 'Quotient 4e',
          q: 'Diviser par 2/5 revient à multiplier par…', choices: ['−2/5', '5/2', '2/5'], ok: 1,
          memo: 'Diviser par une fraction non nulle, c’est multiplier par son INVERSE (on échange numérateur et dénominateur).',
          drills: [
            { q: 'Quel est l’inverse de 3/7 (écris a/b) ?', exp: '7/3', hint: 'On inverse haut et bas → 7/3.' }
          ]
        }
      ]
    },
    {
      id: 'prop',
      icon: '🛍️',
      title: 'Blocage sur la Proportionnalité',
      quote: '« Il ajoute l’écart (+2 €) au lieu d’utiliser le retour à l’unité ou le produit en croix »',
      chId: 'produit-en-croix',
      nodes: [
        {
          id: 'pr_add', label: 'Éviter le piège additif', origin: 'Prérequis 6e',
          q: '4 samoussas coûtent 2 €. Combien coûtent 6 samoussas ?', choices: ['4 € (+2 €)', '3 € (0,50 € pièce)', '6 €'], ok: 1,
          memo: 'En proportionnalité, on n’ajoute JAMAIS l’écart : on multiplie ou on divise ! 1 samoussa = 0,50 € → 6 × 0,50 € = 3 €.',
          drills: [
            { q: '3 cahiers coûtent 6 €. Combien coûtent 5 cahiers (en €) ?', exp: '10', hint: '1 cahier = 2 €, donc 5 cahiers = 10 €.' }
          ]
        },
        {
          id: 'pr_unit', label: 'Retour à l’unité', origin: 'Méthode clé',
          q: '4 kg de letchis coûtent 12 €. Combien coûte 1 kg ?', choices: ['3 €', '8 €', '48 €'], ok: 0,
          memo: 'Pour trouver le prix d’1 kg, on divise le prix total par la masse : 12 ÷ 4 = 3 €/kg.',
          drills: [
            { q: '5 ananas Victoria coûtent 15 €. Combien coûtent 7 ananas (en €) ?', exp: '21', hint: '1 ananas = 3 € → 7 × 3 = 21 €.' }
          ]
        },
        {
          id: 'pr_pct', label: 'Pourcentages (25%, 10%)', origin: 'Pourcentages 4e',
          q: 'Une remise de 25 % sur un pull de 40 € représente…', choices: ['25 €', '10 € (le quart)', '15 €'], ok: 1,
          memo: '25 % = un quart (÷ 4) ; 50 % = la moitié (÷ 2) ; 10 % = un dixième (÷ 10).',
          drills: [
            { q: 'Calcule 10 % de 80 € (en €) :', exp: '8', hint: '80 ÷ 10 = 8 €.' }
          ]
        }
      ]
    },
    {
      id: 'litteral',
      icon: '⚖️',
      title: 'Blocage sur le Calcul Littéral & Équations',
      quote: '« Il écrit 3x + 5x = 8x² ou oublie de distribuer sur le 2e terme »',
      chId: 'calcul-litteral-equations',
      nodes: [
        {
          id: 'l_red', label: 'Réduire une somme', origin: 'Prérequis 5e',
          q: 'Quelle est la forme réduite de 3x + 5x ?', choices: ['8x²', '8x', '15x'], ok: 1,
          memo: 'En addition, on additionne les coefficients sans changer la lettre : 3x + 5x = 8x (comme 3 letchis + 5 letchis = 8 letchis).',
          drills: [
            { q: 'Réduis 4x + 7x :', exp: '11x', hint: '4 + 7 = 11 → 11x.' },
            { q: 'Réduis 9x − 3x :', exp: '6x', hint: '9 − 3 = 6 → 6x.' }
          ]
        },
        {
          id: 'l_dist', label: 'Distributivité simple', origin: 'Calcul littéral 4e',
          q: 'Quelle est la forme développée de 4(x + 3) ?', choices: ['4x + 3', '4x + 12', '4x + 7'], ok: 1,
          memo: 'On distribue le facteur devant la parenthèse à TOUS les termes : k(a + b) = k×a + k×b.',
          drills: [
            { q: 'Développe 5(x + 2) (sans espaces, ex: 5x+10) :', exp: '5x+10', hint: '5×x + 5×2 = 5x + 10.' },
            { q: 'Développe 3(x − 4) (sans espaces) :', exp: '3x-12', hint: '3×x − 3×4 = 3x − 12.' }
          ]
        },
        {
          id: 'l_eq1', label: 'Isoler x (ax = b)', origin: 'Équations 4e',
          q: 'Quelle est la solution de 4x = 2 ?', choices: ['x = 2', 'x = 0,5', 'x = −2'], ok: 1,
          memo: 'Pour isoler x dans ax = b, on divise les deux membres par a : x = b ÷ a = 2 ÷ 4 = 0,5.',
          drills: [
            { q: 'Résous 5x = 35 (donne juste le nombre) :', exp: '7', hint: '35 ÷ 5 = 7.' },
            { q: 'Résous 3x + 4 = 19 (donne juste le nombre) :', exp: '5', hint: '3x = 19 − 4 = 15 → x = 15 ÷ 3 = 5.' }
          ]
        }
      ]
    },
    {
      id: 'puissances',
      icon: '🌋',
      title: 'Blocage sur les Puissances de 10',
      quote: '« Il confond 2³ avec 2 × 3 = 6 ou pense que 10⁻² est négatif »',
      chId: 'puissances',
      nodes: [
        {
          id: 'pu_def', label: 'Sens d’un exposant', origin: 'Définition 4e',
          q: 'Combien vaut 2³ ?', choices: ['6 (2 × 3)', '8 (2 × 2 × 2)', '9'], ok: 1,
          memo: 'L’exposant indique combien de fois on multiplie le nombre par lui-même : 2³ = 2 × 2 × 2 = 8.',
          drills: [
            { q: 'Calcule 3² :', exp: '9', hint: '3 × 3 = 9.' },
            { q: 'Calcule 10³ :', exp: '1000', hint: '10 × 10 × 10 = 1000.' }
          ]
        },
        {
          id: 'pu_neg', label: 'Exposant négatif (10⁻ⁿ)', origin: 'Puissances de 10',
          q: 'Combien vaut 10⁻² ?', choices: ['−100', '0,01', '−20'], ok: 1,
          memo: 'Un exposant négatif donne un PETIT nombre positif (inférieur à 1), jamais un nombre négatif ! 10⁻² = 1/100 = 0,01.',
          drills: [
            { q: 'Écris 10⁻¹ en écriture décimale :', exp: '0.1', hint: '10⁻¹ = 0,1.' },
            { q: 'Écris 10⁻³ en écriture décimale :', exp: '0.001', hint: '10⁻³ = 0,001.' }
          ]
        },
        {
          id: 'pu_prod', label: 'Produit 10ᵃ × 10ᵇ', origin: 'Règles de calcul 4e',
          q: 'Combien vaut 10⁴ × 10² ?', choices: ['10⁸', '10⁶', '100⁶'], ok: 1,
          memo: 'Pour multiplier deux puissances de 10, on ADDITIONNE les exposants : 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ.',
          drills: [
            { q: '10³ × 10⁵ = 10^? (donne juste l’exposant) :', exp: '8', hint: '3 + 5 = 8.' },
            { q: '10⁶ × 10⁻² = 10^? (donne juste l’exposant) :', exp: '4', hint: '6 + (−2) = 4.' }
          ]
        }
      ]
    }
  ];

  const diffTreeSt = {
    treeId: 'pythagore',
    mode: 'tree', // tree | quiz | step0
    statuses: {}, // { nodeId: 'green' | 'orange' | 'red' | 'pending' }
    quizIdx: 0,
    drillInputs: {},
    drillFb: {},
    dynamicDrills: {}
  };
  function fmtFracMl(n, d) {
    return (typeof window.frac === 'function') ? window.frac(n, d) : `${n}/${d}`;
  }
  function ri(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function pk(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function generateDrillsForNode(nodeId) {
    const out = [];
    if (nodeId === 'p_carre') {
      const nums = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].sort(() => Math.random() - 0.5).slice(0, 5);
      nums.forEach(n => out.push({ q: `Calcule ${n}² (${n} × ${n}) :`, exp: String(n * n), hint: `${n} × ${n} = ${n * n} (jamais ${n} × 2 !).` }));
    } else if (nodeId === 'p_hyp') {
      const tris = [
        ['ABC', 'A', 'BC'], ['DEF', 'E', 'DF'], ['MNP', 'P', 'MN'],
        ['RST', 'R', 'ST'], ['IJK', 'J', 'IK'], ['UVW', 'W', 'UV'], ['KLM', 'L', 'KM']
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      tris.forEach(([t, r, h]) => out.push({
        q: `Dans ${t} rectangle en ${r}, quelle est l’hypoténuse ? (écris 2 lettres)`,
        exp: h.toLowerCase(), alt: [h[1].toLowerCase() + h[0].toLowerCase()],
        hint: `Le côté en face de l’angle droit ${r} relie les 2 autres sommets → ${h}.`
      }));
    } else if (nodeId === 'p_rac') {
      const vals = [4, 5, 6, 7, 8, 9, 10, 11, 12].sort(() => Math.random() - 0.5).slice(0, 5);
      vals.forEach((v, i) => out.push({
        q: i % 2 === 0 ? `Si AB² = ${v * v}, combien mesure AB ?` : `Calcule √${v * v} :`,
        exp: String(v), hint: `${v} × ${v} = ${v * v}, donc √${v * v} = ${v}.`
      }));
    } else if (nodeId === 'p_form') {
      const trips = [
        [3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      trips.forEach(([a, b, c], i) => {
        if (i < 3) out.push({ q: `Triangle rectangle de côtés droits ${a} cm et ${b} cm. Longueur de l’hypoténuse ?`, exp: String(c), alt: [`${c}cm`], hint: `${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c} → √${c*c} = ${c}.` });
        else out.push({ q: `Hypoténuse = ${c} cm et un côté droit = ${a} cm. Longueur de l’autre côté droit ?`, exp: String(b), alt: [`${b}cm`], hint: `${c}² − ${a}² = ${c*c} − ${a*a} = ${b*b} → √${b*b} = ${b}.` });
      });
    } else if (nodeId === 'r_asc') {
      for (let i = 0; i < 5; i++) {
        const a = -ri(2, 9), b = i % 2 === 0 ? -ri(2, 8) : ri(2, 12);
        const s = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
        out.push({ q: `Calcule ${a} ${s} :`, exp: String(a + b), hint: `Tu pars de ${a} et tu ${b >= 0 ? 'montes' : 'descends'} de ${Math.abs(b)} → ${a + b}.` });
      }
    } else if (nodeId === 'r_prod') {
      for (let i = 0; i < 5; i++) {
        const s1 = i % 3 === 0 ? 1 : -1, s2 = i % 2 === 0 ? -1 : 1;
        const a = s1 * ri(2, 9), b = s2 * ri(2, 8);
        const fa = a < 0 ? `(${a})` : `${a}`, fb = b < 0 ? `(${b})` : `${b}`;
        out.push({ q: `Calcule ${fa} × ${fb} :`, exp: String(a * b), hint: `${(a * b >= 0) ? 'Mêmes signes → POSITIF' : 'Signes contraires → NÉGATIF'} : ${a * b}.` });
      }
    } else if (nodeId === 'r_prio') {
      for (let i = 0; i < 5; i++) {
        const a = pk([-6, -5, -4, -3, -2, 3, 4, 5]), b = ri(2, 6), c = -ri(2, 5);
        out.push({ q: `Calcule ${a} + ${b} × (${c}) :`, exp: String(a + b * c), hint: `D’abord ${b} × (${c}) = ${b * c}, puis ${a} + (${b * c}) = ${a + b * c}.` });
      }
    } else if (nodeId === 'r_inv') {
      for (let i = 0; i < 5; i++) {
        const k = pk([-5, -4, -3, -2, 3, 4]), x = pk([-6, -5, -4, -3, 2, 4, 5, 7]);
        out.push({ q: `Un nombre multiplié par (${k}) donne ${k * x}. Quel est ce nombre ?`, exp: String(x), hint: `${k * x} ÷ (${k}) = ${x}.` });
      }
    } else if (nodeId === 'f_same') {
      const dens = [5, 7, 9, 11, 13];
      dens.forEach((d, i) => {
        const a = ri(1, d - 2), b = ri(1, d - 1);
        if (i % 2 === 0) out.push({ q: `Calcule ${fmtFracMl(a, d)} + ${fmtFracMl(b, d)} (ex: 7/5) :`, html: true, exp: `${a + b}/${d}`, hint: `On garde le dénominateur ${d} : (${a}+${b})/${d} = ${a + b}/${d}.` });
        else {
          const big = Math.max(a, b) + 1, sm = Math.min(a, b);
          out.push({ q: `Calcule ${fmtFracMl(big, d)} − ${fmtFracMl(sm, d)} :`, html: true, exp: `${big - sm}/${d}`, hint: `On soustrait les numérateurs : (${big}−${sm})/${d} = ${big - sm}/${d}.` });
        }
      });
    } else if (nodeId === 'f_mult') {
      const cases = [
        [1, 2, 1, 4, 3, 4], [1, 3, 1, 6, 3, 6], [2, 5, 1, 10, 5, 10],
        [3, 4, 1, 8, 7, 8], [1, 2, 3, 8, 7, 8], [2, 3, 1, 9, 7, 9], [3, 5, 2, 15, 11, 15]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([n1, d1, n2, d2, rn, rd]) => {
        const k = d2 / d1;
        out.push({
          q: `Calcule ${fmtFracMl(n1, d1)} + ${fmtFracMl(n2, d2)} (écris a/b) :`, html: true,
          exp: `${rn}/${rd}`, alt: (rn % 3 === 0 && rd % 3 === 0) ? [`${rn/3}/${rd/3}`] : (rn % 5 === 0 && rd % 5 === 0 ? [`${rn/5}/${rd/5}`] : []),
          hint: `${n1}/${d1} = ${n1*k}/${d2}, puis ${n1*k}/${d2} + ${n2}/${d2} = ${rn}/${rd}.`
        });
      });
    } else if (nodeId === 'f_prod') {
      const cases = [
        [2, 3, 4, 5, 8, 15], [3, 4, 5, 7, 15, 28], [2, 5, 3, 7, 6, 35],
        [3, 5, 4, 7, 12, 35], [5, 6, 1, 4, 5, 24], [2, 7, 4, 5, 8, 35]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([a, b, c, d, rn, rd]) => out.push({
        q: `Calcule ${fmtFracMl(a, b)} × ${fmtFracMl(c, d)} :`, html: true,
        exp: `${rn}/${rd}`, hint: `Num × Num et Dén × Dén : (${a}×${c})/(${b}×${d}) = ${rn}/${rd}.`
      }));
    } else if (nodeId === 'f_inv') {
      const cases = [
        [2, 3, 5, 7, 14, 15], [3, 4, 2, 5, 15, 8], [4, 5, 3, 7, 28, 15],
        [1, 3, 2, 5, 5, 6], [2, 5, 3, 4, 8, 15], [5, 6, 7, 5, 25, 42]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([a, b, c, d, rn, rd]) => out.push({
        q: `Calcule ${fmtFracMl(a, b)} ÷ ${fmtFracMl(c, d)} :`, html: true,
        exp: `${rn}/${rd}`, hint: `On multiplie par l’inverse de la 2e : ${a}/${b} × ${d}/${c} = ${rn}/${rd}.`
      }));
    } else if (nodeId === 'pr_add') {
      for (let i = 0; i < 5; i++) {
        const u = ri(2, 6), n1 = ri(2, 4), k = ri(2, 4);
        const n2 = n1 * k;
        out.push({ q: `${n1} cahiers coûtent ${n1 * u} €. Combien coûtent ${n2} cahiers ?`, exp: String(n2 * u), alt: [`${n2*u}€`], hint: `${n2} c’est ${k} fois ${n1}, donc ${n1 * u} × ${k} = ${n2 * u} €.` });
      }
    } else if (nodeId === 'pr_unit') {
      for (let i = 0; i < 5; i++) {
        const u = ri(3, 8), n1 = ri(3, 5), n2 = n1 + ri(2, 4);
        out.push({ q: `${n1} kg de mangues coûtent ${n1 * u} €. Prix de ${n2} kg ?`, exp: String(n2 * u), alt: [`${n2*u}€`], hint: `1 kg coûte ${n1*u} ÷ ${n1} = ${u} €, donc ${n2} × ${u} = ${n2 * u} €.` });
      }
    } else if (nodeId === 'pr_pct') {
      const cases = [
        [10, 80, 8], [25, 60, 15], [50, 74, 37], [20, 45, 9], [10, 130, 13], [25, 120, 30], [50, 92, 46]
      ].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([p, base, res]) => out.push({
        q: `Calcule ${p} % de ${base} € :`, exp: String(res), alt: [`${res}€`],
        hint: p === 10 ? `10 % = ÷ 10 → ${res} €.` : (p === 25 ? `25 % = ÷ 4 → ${res} €.` : (p === 50 ? `50 % = ÷ 2 → ${res} €.` : `10 % = ${base/10}, donc 20 % = ${res} €.`))
      }));
    } else if (nodeId === 'l_red') {
      for (let i = 0; i < 5; i++) {
        const a = ri(2, 8), b = ri(2, 7);
        if (i % 2 === 0) out.push({ q: `Réduis ${a}x + ${b}x :`, exp: `${a + b}x`, hint: `Même famille (x) : (${a} + ${b})x = ${a + b}x (pas de x² !).` });
        else {
          const big = a + b;
          out.push({ q: `Réduis ${big}x − ${a}x :`, exp: `${b}x`, hint: `(${big} − ${a})x = ${b}x.` });
        }
      }
    } else if (nodeId === 'l_dist') {
      for (let i = 0; i < 5; i++) {
        const k = ri(2, 6), b = ri(2, 8);
        if (i % 2 === 0) out.push({ q: `Développe ${k}(x + ${b}) :`, exp: `${k}x+${k * b}`, hint: `${k}×x + ${k}×${b} = ${k}x + ${k * b}.` });
        else out.push({ q: `Développe ${k}(x − ${b}) :`, exp: `${k}x-${k * b}`, hint: `${k}×x − ${k}×${b} = ${k}x − ${k * b}.` });
      }
    } else if (nodeId === 'l_eq1') {
      for (let i = 0; i < 5; i++) {
        const a = ri(2, 7), x = ri(2, 9);
        if (i < 3) out.push({ q: `Résous ${a}x = ${a * x} (donne la valeur de x) :`, exp: String(x), alt: [`x=${x}`], hint: `On divise par ${a} : x = ${a * x} ÷ ${a} = ${x}.` });
        else {
          const b = ri(2, 8);
          out.push({ q: `Résous ${a}x + ${b} = ${a * x + b} (donne x) :`, exp: String(x), alt: [`x=${x}`], hint: `${a}x = ${a * x} puis x = ${a * x} ÷ ${a} = ${x}.` });
        }
      }
    } else if (nodeId === 'pu_def') {
      const cases = [[2, 3, 8], [2, 4, 16], [2, 5, 32], [3, 3, 27], [4, 3, 64], [5, 3, 125], [10, 4, 10000]].sort(() => Math.random() - 0.5).slice(0, 5);
      cases.forEach(([b, e, r]) => out.push({ q: `Calcule ${b}^${e} :`, exp: String(r), hint: `${b} multiplié par lui-même ${e} fois = ${r}.` }));
    } else if (nodeId === 'pu_neg') {
      const cases = [[-1, '0.1'], [-2, '0.01'], [-3, '0.001'], [-4, '0.0001'], [-5, '0.00001']];
      cases.forEach(([e, r]) => out.push({ q: `Écris 10^(${e}) en écriture décimale :`, exp: r, hint: `Exposant ${e} → ${Math.abs(e)} zéro(s) au total devant le 1 : ${r.replace('.', ',')}.` }));
    } else if (nodeId === 'pu_prod') {
      for (let i = 0; i < 5; i++) {
        const a = ri(2, 7), b = pk([-3, -2, 2, 3, 4, 5]);
        out.push({ q: `10^${a} × 10^(${b}) = 10^? (donne juste l’exposant) :`, exp: String(a + b), hint: `On additionne les exposants : ${a} + (${b}) = ${a + b}.` });
      }
    }
    return out;
  }

  function getNodeDrills(node) {
    if (!diffTreeSt.dynamicDrills) diffTreeSt.dynamicDrills = {};
    if (!diffTreeSt.dynamicDrills[node.id] || !diffTreeSt.dynamicDrills[node.id].length) {
      const gen = generateDrillsForNode(node.id);
      diffTreeSt.dynamicDrills[node.id] = gen.length ? gen : node.drills;
    }
    return diffTreeSt.dynamicDrills[node.id];
  }


  function getActiveDiffTree() {
    return DIFF_TREES_4E.find(t => t.id === diffTreeSt.treeId) || DIFF_TREES_4E[0];
  }

  function openDiffTreeModal(treeId) {
    if (treeId) diffTreeSt.treeId = treeId;
    diffTreeSt.mode = 'tree';
    let ov = document.getElementById('diffTreeOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'diffTreeOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:374; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeDiffTreeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDiffTreeModal();
  }

  function closeDiffTreeModal() {
    const ov = document.getElementById('diffTreeOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderDiffTreeModal() {
    const ov = document.getElementById('diffTreeOverlay');
    if (!ov || ov.style.display === 'none') return;
    const tree = getActiveDiffTree();
    const stIcon = (s) => s === 'green' ? '🟢' : (s === 'orange' ? '🟠' : (s === 'red' ? '🔴' : '⚪'));
    const blocked = tree.nodes.filter(n => diffTreeSt.statuses[n.id] === 'red' || diffTreeSt.statuses[n.id] === 'orange');

    let contentHtml = '';
    if (diffTreeSt.mode === 'quiz') {
      const node = tree.nodes[diffTreeSt.quizIdx];
      contentHtml = `
        <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:14px; padding:16px; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="flash-cat-pill">Test prérequis ${diffTreeSt.quizIdx + 1} / ${tree.nodes.length} • ${esc(node.label)}</span>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.78rem;" onclick="dtSetMode('tree')">← Voir l’arbre</button>
          </div>
          <div style="font-size:1.05rem; font-weight:900; color:#0f172a;">${esc(node.q)}</div>
          <div style="display:flex; flex-direction:column; gap:7px;">
            ${node.choices.map((ch, ci) => `
              <button type="button" onclick="dtAnswerQuiz(${ci})" style="text-align:left; padding:10px 13px; border-radius:10px; border:1.8px solid #94a3b8; background:#ffffff; color:#0f172a; font-weight:800; font-size:0.9rem; cursor:pointer; font-family:inherit;">
                ${String.fromCharCode(65 + ci)}. ${esc(ch)}
              </button>`).join('')}
          </div>
        </div>`;
    } else if (diffTreeSt.mode === 'step0') {
      const targetNodes = blocked.length ? blocked : tree.nodes;
      contentHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:0.95rem; color:#92400e;">🧱 Étape 0 — Débloquer les notions antérieures (${targetNodes.length} atelier${targetNodes.length > 1 ? 's' : ''})</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.8rem;" onclick="dtSetMode('tree')">← Retour à l’arbre</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:10px;">
          ${targetNodes.map(node => {
            const st = diffTreeSt.statuses[node.id] || 'pending';
            const drills = getNodeDrills(node);
            const okCnt = drills.filter((_, di) => {
              const k = `${node.id}_${di}`;
              return diffTreeSt.drillFb[k] && diffTreeSt.drillFb[k].ok;
            }).length;
            return `
              <div style="background:#fffbeb; border:2px solid ${st === 'green' ? '#16a34a' : '#f59e0b'}; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                  <strong style="font-size:0.9rem;">${stIcon(st)} ${esc(node.label)}</strong>
                  <div style="display:flex; gap:5px; align-items:center;">
                    <span style="font-size:0.72rem; font-weight:900; background:${okCnt === drills.length ? '#dcfce7' : '#ffffff'}; color:${okCnt === drills.length ? '#15803d' : '#334155'}; padding:2px 8px; border-radius:999px; border:1px solid #cbd5e1;">${okCnt}/${drills.length} ✓</span>
                    <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.74rem;" onclick="dtRegenNodeDrills('${node.id}')" title="Générer 5 nouveaux exercices d’application">🎲 Nouvelles valeurs</button>
                  </div>
                </div>
                <div style="font-size:0.8rem; background:#eef2ff; border:1px solid #c7d2fe; border-radius:9px; padding:7px 9px; color:#1e1b4b; font-weight:700;">
                  💡 ${esc(node.memo)}
                </div>
                ${drills.map((dr, di) => {
                  const key = `${node.id}_${di}`;
                  const fb = diffTreeSt.drillFb[key];
                  return `
                    <div style="background:#ffffff; border:1.4px solid ${fb && fb.ok ? '#86efac' : '#cbd5e1'}; border-radius:9px; padding:8px; display:flex; flex-direction:column; gap:6px;">
                      <div style="font-size:0.83rem; font-weight:800;">${di + 1}. ${dr.html ? dr.q : esc(dr.q)}</div>
                      <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                        <input type="text" class="dt-drill-input" data-k="${key}" value="${esc(diffTreeSt.drillInputs[key] || '')}" placeholder="Réponse..." style="width:120px; padding:4px 8px; border:1.8px solid #94a3b8; border-radius:8px; font-weight:900;" oninput="dtSetDrill('${key}', this.value)" onkeydown="if(event.key==='Enter') dtCheckDrill('${node.id}', ${di})">
                        <button type="button" class="btn btn-primary" style="padding:4px 10px; font-size:0.78rem;" onclick="dtCheckDrill('${node.id}', ${di})">Vérifier ✓</button>
                      </div>
                      ${fb ? `<div style="font-size:0.78rem; font-weight:800; color:${fb.ok ? '#15803d' : '#b91c1c'};">${esc(fb.msg)}</div>` : ''}
                    </div>`;
                }).join('')}
              </div>`;
          }).join('')}
        </div>`;
    } else {
      const recoMsg = blocked.length
        ? `Priorité : débloquer « ${blocked.map(n => n.label).join(' + ')} » avant de reprendre ${tree.title.replace('Blocage sur ', '')}.`
        : 'Clique sur « 🧪 Tester en 4 Q » (ou clique directement sur chaque pastille ⚪/🔴/🟢) pour localiser le blocage.';

      contentHtml = `
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:13px; padding:11px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="font-size:0.86rem; font-weight:800; color:#334155;">${esc(tree.quote)}</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.82rem;" onclick="dtStartQuiz()">🧪 Tester en ${tree.nodes.length} Q</button>
            <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.82rem;" onclick="dtSetMode('step0')">🧱 Ouvrir Étape 0</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:9px;">
          ${tree.nodes.map(n => {
            const st = diffTreeSt.statuses[n.id] || 'pending';
            const bg = st === 'green' ? '#f0fdf4' : (st === 'red' ? '#fef2f2' : (st === 'orange' ? '#fffbeb' : '#ffffff'));
            const bd = st === 'green' ? '#16a34a' : (st === 'red' ? '#dc2626' : (st === 'orange' ? '#f59e0b' : '#cbd5e1'));
            return `
              <button type="button" onclick="dtCycleNode('${n.id}')" style="text-align:left; padding:11px; border-radius:13px; border:2px solid ${bd}; background:${bg}; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; gap:5px;" title="Cliquer pour changer ⚪ → 🔴 → 🟠 → 🟢">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span style="font-size:0.68rem; font-weight:800; color:#475569; background:rgba(15,23,42,0.06); padding:2px 7px; border-radius:6px;">${esc(n.origin)}</span>
                  <span style="font-size:1.1rem;">${stIcon(st)}</span>
                </div>
                <strong style="font-size:0.86rem; color:#0f172a;">${esc(n.label)}</strong>
                <span style="font-size:0.72rem; color:#64748b; font-weight:700;">Cliquer pour basculer ↻</span>
              </button>`;
          }).join('')}
        </div>

        <div style="background:${blocked.length ? '#fef3c7' : '#eef2ff'}; border:1.8px solid ${blocked.length ? '#f59e0b' : '#818cf8'}; border-radius:12px; padding:11px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:0.86rem; color:${blocked.length ? '#92400e' : '#1e1b4b'};">💡 ${esc(recoMsg)}</strong>
          ${blocked.length ? `<button type="button" class="btn btn-primary" style="background:#d97706; border-color:#d97706; padding:6px 13px; font-size:0.82rem;" onclick="dtSetMode('step0')">🧱 Débloquer ces ${blocked.length} prérequis →</button>` : ''}
        </div>`;
    }

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:860px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">🎯 Partir d’une difficulté — Arbre des Prérequis &amp; Étape 0</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDiffTreeModal()">✕ Fermer</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${DIFF_TREES_4E.map(t => `<button type="button" class="btn ${t.id === tree.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="dtSelectTree('${t.id}')">${t.icon} ${esc(t.title)}</button>`).join('')}
        </div>
        ${contentHtml}
      </div>`;
  }

  /* ========================================================================
   * 2. 🔁 ATELIER « EXERCICES JUMEAUX & VARIANTES » (TBI & PDF A4)
   * ======================================================================== */
  const twinSt = {
    theme: 'relatifs', // relatifs | pythagore | fractions | equations
    mode: 'twin',      // twin | easier | harder | problem
    idx: 0,
    showSol: false
  };

  function buildTwinData() {
    const k = twinSt.idx;
    if (twinSt.theme === 'relatifs') {
      const pool = [
        { a: -7, b: 4, c: -3, ctx: 'Au sommet du Piton des Neiges, il fait −7 °C. La température baisse de 3 °C par heure pendant 4 heures.' },
        { a: -5, b: 6, c: -2, ctx: 'Un plongeur au large de Saint-Pierre est à −5 m et descend 6 paliers de −2 m.' },
        { a: -8, b: 3, c: -4, ctx: 'Un joueur a −8 points et tire 3 cartes malus de −4 points chacune.' }
      ];
      const v = pool[k % pool.length];
      const prod = v.b * v.c, ans = v.a + prod;
      const orig = { q: 'Calculer A = −3 + 5 × (−2)', a: 'A = −3 + (−10) = −13', struct: 'Enchaînement a + b × (−c) : priorité de la multiplication + règle des signes' };
      if (twinSt.mode === 'easier') return { orig, tag: '🟢 Version + Facile (Étape prioritaire soulignée)', q: `Calculer B = −2 + <u>3 × (−2)</u>`, hint: 'Calcule d’abord 3 × (−2) = −6, puis ajoute −2.', a: 'B = −2 + (−6) = −8' };
      if (twinSt.mode === 'harder') return { orig, tag: '🔴 Version + Difficile (Deux produits)', q: `Calculer B = ${v.a} + ${v.b} × (${v.c}) − (−2) × (−5)`, hint: 'Effectue les deux multiplications en priorité.', a: `B = ${v.a} + (${prod}) − 10 = ${ans - 10}` };
      if (twinSt.mode === 'problem') return { orig, tag: '📖 Transformé en Problème (Réunion)', q: `${v.ctx} Écrire le calcul en une seule ligne et déterminer la valeur finale.`, hint: `Départ (${v.a}) + ${v.b} × (${v.c}).`, a: `${v.a} + ${v.b} × (${v.c}) = ${ans}` };
      return { orig, tag: `🔁 Exercice Jumeau #${k + 1} (Même structure, valeurs ≠)`, q: `Calculer B = ${v.a} + ${v.b} × (${v.c})`, hint: 'Priorité à la multiplication avant l’addition.', a: `B = ${v.a} + (${prod}) = ${ans}` };
    }
    if (twinSt.theme === 'pythagore') {
      const pool = [
        { a: 6, b: 8, c: 10, s: 'RST', r: 'R', ctx: 'Un mât du port de Saint-Pierre mesure 8 m de haut ; un câble est fixé au sol à 6 m du pied.' },
        { a: 5, b: 12, c: 13, s: 'MNP', r: 'M', ctx: 'Une échelle est posée contre un mur de 12 m de haut, son pied étant à 5 m du mur.' },
        { a: 9, b: 12, c: 15, s: 'DEF', r: 'D', ctx: 'Un terrain rectangulaire mesure 12 m sur 9 m. On trace sa diagonale.' }
      ];
      const v = pool[k % pool.length];
      const orig = { q: 'ABC est rectangle en A avec AB = 3 cm et AC = 4 cm. Calculer BC.', a: 'BC² = 3² + 4² = 25 → BC = √25 = 5 cm.', struct: 'Calcul d’hypoténuse par Pythagore (triplet exact)' };
      if (twinSt.mode === 'easier') return { orig, tag: '🟢 Version + Facile (À trous)', q: `Dans ${v.s} rectangle en ${v.r} (${v.a} cm et ${v.b} cm), complète : Hyp² = ${v.a}² + ${v.b}² = ___ + ___ = ___ → Hyp = √___ = ___ cm.`, hint: `${v.a}² = ${v.a * v.a} et ${v.b}² = ${v.b * v.b}.`, a: `${v.a * v.a} + ${v.b * v.b} = ${v.c * v.c} → ${v.c} cm` };
      if (twinSt.mode === 'harder') return { orig, tag: '🔴 Version + Difficile (Côté de l’angle droit)', q: `${v.s} est rectangle en ${v.r} d’hypoténuse ${v.c} cm et de côté ${v.a} cm. Calculer le 2e côté de l’angle droit.`, hint: 'On connaît l’hypoténuse : il faut SOUSTRAIRE les carrés.', a: `${v.c}² − ${v.a}² = ${v.b * v.b} → ${v.b} cm` };
      if (twinSt.mode === 'problem') return { orig, tag: '📖 Transformé en Problème (Réunion)', q: `${v.ctx} Calculer la longueur inclinée (hypoténuse).`, hint: 'Repère l’angle droit puis applique Pythagore.', a: `√(${v.a}² + ${v.b}²) = √${v.c * v.c} = ${v.c} m` };
      return { orig, tag: `🔁 Exercice Jumeau #${k + 1} (Même structure, valeurs ≠)`, q: `${v.s} est rectangle en ${v.r} avec deux côtés de l’angle droit de ${v.a} cm et ${v.b} cm. Calculer l’hypoténuse.`, hint: 'Hypoténuse² = somme des carrés des deux autres côtés.', a: `√(${v.a * v.a} + ${v.b * v.b}) = √${v.c * v.c} = ${v.c} cm` };
    }
    if (twinSt.theme === 'fractions') {
      const pool = [
        { a: 1, d1: 3, b: 1, d2: 4, cd: 12, res: '7/12', ctx: 'Lors d’un repas à Saint-Pierre, 1/3 des samoussas sont au fromage et 1/4 au poulet.' },
        { a: 1, d1: 2, b: 2, d2: 5, cd: 10, res: '9/10', ctx: 'Un randonneur parcourt 1/2 du sentier le matin et 2/5 l’après-midi.' },
        { a: 2, d1: 3, b: 1, d2: 5, cd: 15, res: '13/15', ctx: 'On utilise 2/3 d’une récolte de letchis pour le marché et 1/5 pour la famille.' }
      ];
      const v = pool[k % pool.length];
      const orig = { q: 'Calculer A = 1/2 + 1/3.', a: 'A = 3/6 + 2/6 = 5/6.', struct: 'Somme de 2 fractions de dénominateurs premiers entre eux' };
      if (twinSt.mode === 'easier') return { orig, tag: '🟢 Version + Facile (Dénominateurs multiples)', q: 'Calculer B = 1/2 + 1/4 (mets sur 4).', hint: '1/2 = 2/4.', a: 'B = 2/4 + 1/4 = 3/4' };
      if (twinSt.mode === 'harder') return { orig, tag: '🔴 Version + Difficile (Soustraction & 3 termes)', q: `Calculer B = 1 − (${v.a}/${v.d1} + ${v.b}/${v.d2}).`, hint: `Calcule d’abord la parenthèse sur ${v.cd}, puis soustrais à ${v.cd}/${v.cd}.`, a: `1 − ${v.res} = ${v.cd - parseInt(v.res, 10)}/${v.cd}` };
      if (twinSt.mode === 'problem') return { orig, tag: '📖 Transformé en Problème (Réunion)', q: `${v.ctx} Quelle fraction totale cela représente-t-il ?`, hint: `Mets sur ${v.cd} avant d’additionner.`, a: `${v.a}/${v.d1} + ${v.b}/${v.d2} = ${v.res}` };
      return { orig, tag: `🔁 Exercice Jumeau #${k + 1} (Même structure, valeurs ≠)`, q: `Calculer B = ${v.a}/${v.d1} + ${v.b}/${v.d2}.`, hint: `Dénominateur commun : ${v.cd}.`, a: `B = ${v.res}` };
    }
    // equations
    const pool = [
      { a: 4, b: 7, c: 27, x: 5, ctx: '4 pots de miel de Paul Hermann plus 7 € de livraison coûtent 27 €.' },
      { a: 3, b: 8, c: 29, x: 7, ctx: '3 barquettes de letchis plus un ananas à 8 € coûtent 29 €.' },
      { a: 5, b: 4, c: 34, x: 6, ctx: '5 paquets de samoussas plus une boisson à 4 € coûtent 34 €.' }
    ];
    const v = pool[k % pool.length];
    const orig = { q: 'Résoudre l’équation 3x + 5 = 17.', a: '3x = 12 → x = 4.', struct: 'Équation du 1er degré ax + b = c (solution entière)' };
    if (twinSt.mode === 'easier') return { orig, tag: '🟢 Version + Facile (1 seule étape)', q: `Résoudre ${v.a}x = ${v.a * v.x}.`, hint: `Divise des deux côtés par ${v.a}.`, a: `x = ${v.x}` };
    if (twinSt.mode === 'harder') return { orig, tag: '🔴 Version + Difficile (x des deux côtés)', q: `Résoudre ${v.a + 2}x + ${v.b} = 2x + ${v.c}.`, hint: 'Enlève 2x des deux côtés d’abord.', a: `${v.a}x = ${v.c - v.b} → x = ${v.x}` };
    if (twinSt.mode === 'problem') return { orig, tag: '📖 Transformé en Problème (Réunion)', q: `${v.ctx} Quel est le prix unitaire x ?`, hint: `Écris l’équation ${v.a}x + ${v.b} = ${v.c}.`, a: `${v.a}x + ${v.b} = ${v.c} → x = ${v.x} €` };
    return { orig, tag: `🔁 Exercice Jumeau #${k + 1} (Même structure, valeurs ≠)`, q: `Résoudre l’équation ${v.a}x + ${v.b} = ${v.c}.`, hint: `Enlève ${v.b} puis divise par ${v.a}.`, a: `${v.a}x = ${v.c - v.b} → x = ${v.x}` };
  }

  function openTwinStudioModal() {
    let ov = document.getElementById('twinStudioOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'twinStudioOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:375; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTwinStudioModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderTwinStudioModal();
  }

  function closeTwinStudioModal() {
    const ov = document.getElementById('twinStudioOverlay');
    if (ov) ov.style.display = 'none';
  }

  function printTwinStudioPdf() {
    const d = buildTwinData();
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Modèle & Exercice Jumeau (4e)</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 11mm; font-size: 10pt; line-height: 1.48; }
        .box { border: 1.8px solid #cbd5e1; border-radius: 11px; padding: 12px 15px; margin-bottom: 12px; }
        .twin { border-color: #16a34a; background: #f0fdf4; }
        .corr { border-top: 2px dashed #64748b; margin-top: 18px; padding-top: 10px; }
      </style></head><body>
      <h1 style="margin:0 0 8px 0; font-size:14pt; color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">🔁 Fiche Modèle &amp; Exercice Jumeau — Maths 4<sup>e</sup> (Collège Paul Hermann)</h1>
      <div style="margin-bottom:10px; font-weight:800;">Nom &amp; Prénom : _______________________________ &nbsp;&nbsp; Classe : 4<sup>e</sup> ___</div>
      <div class="box">
        <div style="font-weight:900; color:#475569; margin-bottom:4px;">📌 Exercice Modèle (Travaillé ensemble)</div>
        <div style="font-size:11pt; font-weight:800;">${d.orig.q}</div>
        <div style="margin-top:8px; color:#64748b;">Correction / Méthode : _________________________________________________________________</div>
      </div>
      <div class="box twin">
        <div style="font-weight:900; color:#15803d; margin-bottom:4px;">${esc(d.tag)} (À faire en autonomie)</div>
        <div style="font-size:11pt; font-weight:800;">${d.q}</div>
        <div style="font-size:8.8pt; color:#166534; margin-top:4px;"><em>💡 Indice : ${esc(d.hint)}</em></div>
        <div style="margin-top:10px; color:#64748b; line-height:2.1;">Ta rédaction :<br>_______________________________________________________________________________________<br>_______________________________________________________________________________________</div>
      </div>
      <div class="corr">
        <strong style="color:#15803d;">✅ Corrigé Professeur :</strong><br>
        • Modèle : <strong>${esc(d.orig.a)}</strong><br>
        • Variante : <strong>${esc(d.a)}</strong>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=760');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderTwinStudioModal() {
    const ov = document.getElementById('twinStudioOverlay');
    if (!ov || ov.style.display === 'none') return;
    const d = buildTwinData();
    const themes = [['relatifs', '🌡️ Relatifs'], ['pythagore', '📐 Pythagore'], ['fractions', '🍍 Fractions'], ['equations', '⚖️ Équations']];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:880px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🔁 Atelier « Exercices Jumeaux &amp; Variantes » (TBI &amp; PDF)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeTwinStudioModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${themes.map(([id, lbl]) => `<button type="button" class="btn ${twinSt.theme === id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="twSetTheme('${id}')">${lbl}</button>`).join('')}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="twToggleSol()">${twinSt.showSol ? '🙈 Masquer corrigés' : '👁️ Voir corrigés'}</button>
            <button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.8rem;" onclick="printTwinStudioPdf()">🖨️ Fiche A4 (Modèle + Jumeau)</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:7px;">
          <button type="button" class="btn ${twinSt.mode === 'twin' ? 'btn-success' : 'btn-secondary'}" style="padding:8px;" onclick="twSetMode('twin')">🔁 Exercice Jumeau</button>
          <button type="button" class="btn ${twinSt.mode === 'easier' ? 'btn-primary' : 'btn-secondary'}" style="padding:8px;" onclick="twSetMode('easier')">🟢 Version + Facile</button>
          <button type="button" class="btn ${twinSt.mode === 'harder' ? 'btn-primary' : 'btn-secondary'}" style="padding:8px;" onclick="twSetMode('harder')">🔴 Version + Difficile</button>
          <button type="button" class="btn ${twinSt.mode === 'problem' ? 'btn-primary' : 'btn-secondary'}" style="padding:8px;" onclick="twSetMode('problem')">📖 En Problème</button>
        </div>

        <div style="font-size:0.8rem; font-weight:800; color:#475569; background:#f8fafc; border:1.2px solid #cbd5e1; border-radius:9px; padding:7px 11px;">
          🧠 Structure cognitive conservée : <strong>${esc(d.orig.struct)}</strong>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:12px;">
          <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:14px; padding:14px; display:flex; flex-direction:column; gap:8px;">
            <span style="font-size:0.74rem; font-weight:900; color:#475569; text-transform:uppercase;">📌 Exercice Modèle (Référence)</span>
            <div style="font-size:1.1rem; font-weight:900; color:#0f172a;">${d.orig.q}</div>
            ${twinSt.showSol ? `<div style="background:#e2e8f0; border-radius:8px; padding:7px 10px; font-weight:800; font-size:0.86rem;">✅ ${esc(d.orig.a)}</div>` : ''}
          </div>
          <div style="background:#f0fdf4; border:2.5px solid #16a34a; border-radius:14px; padding:14px; display:flex; flex-direction:column; gap:8px;">
            <span style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">${esc(d.tag)}</span>
            <div style="font-size:1.1rem; font-weight:900; color:#0f172a;">${d.q}</div>
            <div style="font-size:0.82rem; font-weight:700; color:#166534;">💡 ${esc(d.hint)}</div>
            ${twinSt.showSol ? `<div style="background:#dcfce7; border:1.4px solid #16a34a; border-radius:8px; padding:7px 10px; font-weight:900; font-size:0.88rem; color:#14532d;">✅ ${esc(d.a)}</div>` : ''}
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. ⌨️ CLAVIER MATHS TACTILE (±, −, ,, /) POUR MINI-MANCHES & DIAGNOSTICS
   * ======================================================================== */
  function attachTouchKeypadToInput(inp) {
    if (!inp || inp.dataset.phPadReady) return;
    inp.dataset.phPadReady = '1';
    const host = document.createElement('div');
    host.style.cssText = 'width:100%; margin-top:6px;';
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn btn-secondary';
    toggleBtn.style.cssText = 'padding:3px 9px; font-size:0.74rem; font-weight:800;';
    toggleBtn.textContent = '⌨️ Clavier Maths (± , /)';

    const pad = document.createElement('div');
    pad.style.cssText = 'display:none; grid-template-columns:repeat(4, 1fr); gap:5px; margin-top:6px; background:#0f172a; padding:8px; border-radius:12px; max-width:290px;';
    const keys = ['7','8','9','±','4','5','6','⌫','1','2','3','/','−','0',',','✓'];

    keys.forEach(k => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = k;
      const isOk = k === '✓', isDel = k === '⌫', isSign = k === '±' || k === '−' || k === '/';
      b.style.cssText = `height:36px; border-radius:8px; border:none; font-weight:900; font-size:0.95rem; cursor:pointer; font-family:monospace; background:${isOk ? '#16a34a' : (isDel ? '#dc2626' : (isSign ? '#4f46e5' : '#1e293b'))}; color:#ffffff;`;
      b.addEventListener('click', () => {
        let v = String(inp.value || '');
        if (k === '⌫') v = v.slice(0, -1);
        else if (k === '±') v = v.startsWith('-') ? v.slice(1) : '-' + v;
        else if (k === '−') v = v === '' ? '-' : v + '-';
        else if (k === '✓') {
          inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
          return;
        } else {
          v += k;
        }
        inp.value = v;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      });
      pad.appendChild(b);
    });

    toggleBtn.addEventListener('click', () => {
      pad.style.display = pad.style.display === 'none' ? 'grid' : 'none';
    });

    host.appendChild(toggleBtn);
    host.appendChild(pad);
    if (inp.parentElement) inp.parentElement.appendChild(host);
  }

  function installTouchKeypadObserver() {
    if (!document.getElementById('aventurePanel')) return;
    const obs = new MutationObserver(() => {
      ['mmAnsInput', 'stuDiagInput'].forEach(id => {
        const el = document.getElementById(id);
        if (el) attachTouchKeypadToInput(el);
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  function injectDiffButtonInParcours() {
    const panel = document.getElementById('aventurePanel');
    if (!panel) return;
    const pills = panel.querySelector('.adv-filter-pills');
    if (!pills || pills.querySelector('#btnDiffTreeStudent')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnDiffTreeStudent';
    btn.className = 'adv-pill';
    btn.style.cssText = 'background:#d97706; border-color:#fcd34d; color:#ffffff; font-weight:900;';
    btn.textContent = '🎯 Mes Blocages';
    btn.title = 'Identifier et débloquer tes prérequis antérieurs (Pythagore, Relatifs, Fractions, Proportionnalité)';
    btn.addEventListener('click', () => openDiffTreeModal());
    pills.appendChild(btn);
  }

  function initV167() {
    installTouchKeypadObserver();
    if (document.getElementById('aventurePanel') && typeof window.renderAventurePanel === 'function' && !window.renderAventurePanel.__v167Wrapped) {
      const origR = window.renderAventurePanel;
      const wrapped = function () {
        const res = origR.apply(this, arguments);
        injectDiffButtonInParcours();
        return res;
      };
      wrapped.__v167Wrapped = true;
      window.renderAventurePanel = wrapped;
      injectDiffButtonInParcours();
    }
  }

  // Auto-registration dans Ctrl+K (index.html)
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_difftree', cat: '🎯 AP',     icon: '🎯', label: 'Partir d’une difficulté (Arbre des Prérequis + Étape 0)', kw: 'difficulte blocage prerequis arbre etape 0 remediation ap', run: () => openDiffTreeModal() });
    window.registerCmdTool({ id: 'tool_twins',    cat: '🔁 Atelier', icon: '🔁', label: 'Atelier Exercices Jumeaux & Variantes (TBI & PDF A4)', kw: 'exercice jumeau variante facile difficile probleme anti copie dm', run: openTwinStudioModal });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDiffTreeModal();
      closeTwinStudioModal();
    }
  });

  // Expose minimal clean API
  window.openDiffTreeModal = openDiffTreeModal;
  window.closeDiffTreeModal = closeDiffTreeModal;
  window.dtSelectTree = (id) => { diffTreeSt.treeId = id; diffTreeSt.mode = 'tree'; renderDiffTreeModal(); };
  window.dtSetMode = (m) => { diffTreeSt.mode = m; renderDiffTreeModal(); };
  window.dtStartQuiz = () => { diffTreeSt.quizIdx = 0; diffTreeSt.mode = 'quiz'; renderDiffTreeModal(); };
  window.dtCycleNode = (id) => {
    const cur = diffTreeSt.statuses[id] || 'pending';
    const order = ['pending', 'red', 'orange', 'green'];
    diffTreeSt.statuses[id] = order[(order.indexOf(cur) + 1) % order.length];
    renderDiffTreeModal();
  };
  window.dtAnswerQuiz = (ci) => {
    const tree = getActiveDiffTree();
    const node = tree.nodes[diffTreeSt.quizIdx];
    diffTreeSt.statuses[node.id] = (ci === node.ok) ? 'green' : 'red';
    if (diffTreeSt.quizIdx < tree.nodes.length - 1) diffTreeSt.quizIdx++;
    else diffTreeSt.mode = 'tree';
    renderDiffTreeModal();
  };
  window.dtSetDrill = (k, v) => { diffTreeSt.drillInputs[k] = v; };
  window.dtRegenNodeDrills = (nodeId) => {
    if (!diffTreeSt.dynamicDrills) diffTreeSt.dynamicDrills = {};
    diffTreeSt.dynamicDrills[nodeId] = generateDrillsForNode(nodeId);
    for (let i = 0; i < 8; i++) {
      delete diffTreeSt.drillInputs[`${nodeId}_${i}`];
      delete diffTreeSt.drillFb[`${nodeId}_${i}`];
    }
    renderDiffTreeModal();
  };
  window.dtCheckDrill = (nodeId, di) => {
    const tree = getActiveDiffTree();
    const node = tree.nodes.find(n => n.id === nodeId);
    if (!node) return;
    const drills = getNodeDrills(node);
    if (!drills[di]) return;
    const dr = drills[di];
    const key = `${nodeId}_${di}`;
    const u = normVal(diffTreeSt.drillInputs[key]);
    const okList = [normVal(dr.exp), ...(dr.alt || []).map(normVal)];
    if (u && okList.includes(u)) {
      diffTreeSt.drillFb[key] = { ok: true, msg: '✅ Exact ! Bien joué !' };
      const allOk = drills.every((_, i) => {
        const k2 = `${nodeId}_${i}`;
        return diffTreeSt.drillFb[k2] && diffTreeSt.drillFb[k2].ok;
      });
      if (allOk) diffTreeSt.statuses[nodeId] = 'green';
    } else {
      diffTreeSt.drillFb[key] = { ok: false, msg: `❌ Indice : ${dr.hint}` };
    }
    renderDiffTreeModal();
  };

  window.openTwinStudioModal = openTwinStudioModal;
  window.closeTwinStudioModal = closeTwinStudioModal;
  window.twSetTheme = (t) => { twinSt.theme = t; twinSt.idx = 0; renderTwinStudioModal(); };
  window.twSetMode = (m) => { if (m === 'twin') twinSt.idx++; twinSt.mode = m; renderTwinStudioModal(); };
  window.twToggleSol = () => { twinSt.showSol = !twinSt.showSol; renderTwinStudioModal(); };
  window.printTwinStudioPdf = printTwinStudioPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV167, 170));
  } else {
    setTimeout(initV167, 170);
  }
})();
