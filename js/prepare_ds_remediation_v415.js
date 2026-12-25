/* ==========================================================================
 * 🛠️ BANQUE DE REMÉDIATION CIBLÉE (19/19 CHAPITRES — v415)
 * Déclenchée automatiquement après une erreur en mode « Je m’entraîne seul » :
 *   • Génère une micro-question paramétrique de réparation (+15 XP) ciblant le piège
 *     classique exact du chapitre (ou du piège déclenché) pour ancrer le bon réflexe.
 *   • 100 % chargé à la demande avec « Je prépare mon D.S. » (0 Ko au démarrage).
 * ========================================================================== */
(function () {
  'use strict';

  const R = (window.PH_PREP_DS_REMED = window.PH_PREP_DS_REMED || {});
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const fmtFr = (n, dec = 2) => { const p = Math.pow(10, dec); return String(Math.round(n * p) / p).replace('.', ','); };
  const fmtS = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const fr = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;

  R['produit-en-croix'] = () => {
    if (Math.random() < 0.5) {
      const t = pick([10, 15, 20, 25, 30]), up = Math.random() < 0.5;
      const coef = Math.round((up ? 1 + t / 100 : 1 - t / 100) * 100) / 100;
      return {
        tag: 'Réflexe Coefficient multiplicateur',
        q: `Pour appliquer une <strong>${up ? `hausse de +${t} %` : `remise de −${t} %`}</strong>, par quel nombre décimal multiplie-t-on ?`,
        kind: 'num', ans: String(coef),
        exp: `1 ${up ? '+' : '−'} ${fmtFr(t / 100)} = <strong>${fmtFr(coef)}</strong>.`
      };
    }
    const a = randInt(2, 6), b = randInt(3, 7);
    return {
      tag: 'Réflexe Ratio a : b',
      q: `Dans un partage selon le ratio <strong>${a} : ${b}</strong>, combien y a-t-il de <strong>parts égales au total</strong> ?`,
      kind: 'num', ans: String(a + b),
      exp: `On additionne toujours les deux termes du ratio : ${a} + ${b} = <strong>${a + b} parts</strong>.`
    };
  };

  R['pythagore'] = () => {
    if (Math.random() < 0.5) {
      const n = randInt(5, 14), sq = n * n;
      return {
        tag: 'Réflexe Racine carrée √',
        q: `Tu as trouvé <strong>BC² = ${sq}</strong>. Quelle est la longueur <strong>BC</strong> (n’oublie pas √) ?`,
        kind: 'num', ans: String(n), unit: 'cm',
        exp: `BC = √${sq} = <strong>${n} cm</strong> (ne jamais s’arrêter à BC² !).`
      };
    }
    const askHyp = Math.random() < 0.5;
    return {
      tag: 'Réflexe Addition (+) vs Soustraction (−)',
      q: askHyp
        ? 'Dans un triangle rectangle, tu cherches l’<strong>hypoténuse</strong> (le plus grand côté). Dois-tu additionner ou soustraire les carrés ?'
        : 'Dans un triangle rectangle, tu cherches un <strong>côté de l’angle droit</strong> (plus petit que l’hypoténuse). Dois-tu additionner ou soustraire les carrés ?',
      kind: 'select', choices: ['Additionner les carrés (+)', 'Soustraire les carrés (−)'],
      ans: askHyp ? 'Additionner les carrés (+)' : 'Soustraire les carrés (−)',
      exp: askHyp ? 'Hypoténuse → on ADDITIONNE (+).' : 'Côté de l’angle droit → on SOUSTRAIT (−).'
    };
  };

  R['nombres-relatifs'] = () => {
    if (Math.random() < 0.5) {
      const a = -randInt(2, 9), b = -randInt(2, 9);
      return {
        tag: 'Réflexe Soustraction a − (−b)',
        q: `Soustraire <strong>(${fmtS(b)})</strong> revient à ajouter son opposé. Que vaut <strong>${fmtS(a)} − (${fmtS(b)})</strong> ?`,
        kind: 'num', ans: String(a - b),
        exp: `${fmtS(a)} − (${fmtS(b)}) = ${fmtS(a)} + ${Math.abs(b)} = <strong>${fmtS(a - b)}</strong>.`
      };
    }
    const a = -randInt(2, 8), b = -randInt(2, 8);
    return {
      tag: 'Réflexe Addition de deux négatifs',
      q: `Attention : c’est une ADDITION (pas une multiplication) ! Calcule <strong>(${fmtS(a)}) + (${fmtS(b)})</strong> :`,
      kind: 'num', ans: String(a + b),
      exp: `Deux nombres négatifs additionnés restent négatifs : <strong>${fmtS(a + b)}</strong>.`
    };
  };

  R['fractions'] = () => {
    if (Math.random() < 0.5) {
      const d = pick([3, 4, 5, 6]), k = randInt(2, 5);
      return {
        tag: 'Réflexe Entier en fraction',
        q: `Pour additionner ou soustraire <strong>${k}</strong> avec une fraction sur <strong>${d}</strong>, ${k} = <strong>?</strong> / ${d}. Quel est le numérateur ?`,
        kind: 'num', ans: String(k * d),
        exp: `${k} = ${fr(`${k} × ${d}`, d)} = <strong>${fr(k * d, d)}</strong>.`
      };
    }
    const a = pick([2, 3, 5, 7]), b = pick([3, 4, 5, 8].filter(v => v !== a));
    return {
      tag: 'Réflexe Inverse (Division)',
      q: `Pour diviser par <strong>−${fr(a, b)}</strong>, on multiplie par son inverse (même signe !). Quel est l’inverse de −${a}/${b} (forme −x/y) ?`,
      kind: 'num', ans: `-${b}/${a}`,
      exp: `L’inverse garde le même signe et échange numérateur et dénominateur : <strong>−${b}/${a}</strong>.`
    };
  };

  R['calcul-litteral-equations'] = () => {
    if (Math.random() < 0.5) {
      const k = -randInt(2, 5), b = -randInt(2, 6);
      return {
        tag: 'Réflexe Double moins en développant',
        q: `Dans <strong>${fmtS(k)}(x ${fmtS(b)})</strong>, que donne le produit du facteur par le 2ᵉ terme : <strong>${fmtS(k)} × (${fmtS(b)})</strong> ?`,
        kind: 'num', ans: String(k * b),
        exp: `(−) × (−) = + : ${fmtS(k)} × (${fmtS(b)}) = <strong>+${k * b}</strong>.`
      };
    }
    const a = randInt(2, 6), x = randInt(2, 7);
    return {
      tag: 'Réflexe Isoler x (Diviser par a)',
      q: `Pour résoudre <strong>${a}x = ${a * x}</strong>, que vaut <strong>x</strong> (pense à DIVISER par ${a}) ?`,
      kind: 'num', ans: String(x),
      exp: `x = ${a * x} ÷ ${a} = <strong>${x}</strong> (on ne soustrait pas ${a} !).`
    };
  };

  R['puissances'] = () => {
    if (Math.random() < 0.5) {
      const b = randInt(2, 7), withPar = Math.random() < 0.5;
      return {
        tag: 'Réflexe Parenthèses (−a)² vs −a²',
        q: withPar ? `Calcule <strong>(−${b})²</strong> (avec parenthèses) :` : `Calcule <strong>−${b}²</strong> (SANS parenthèses) :`,
        kind: 'num', ans: String(withPar ? b * b : -(b * b)),
        exp: withPar ? `(−${b}) × (−${b}) = <strong>+${b * b}</strong>.` : `−(${b} × ${b}) = <strong>−${b * b}</strong>.`
      };
    }
    const a = randInt(2, 6), b = -randInt(2, 5);
    return {
      tag: 'Réflexe Quotient 10ᵃ ÷ 10⁻ᵇ',
      q: `Dans ${fr(`10<sup>${a}</sup>`, `10<sup>${fmtS(b)}</sup>`)} = 10ⁿ, calcule l’exposant <strong>n = ${a} − (${fmtS(b)})</strong> :`,
      kind: 'num', ans: String(a - b),
      exp: `${a} − (${fmtS(b)}) = ${a} + ${Math.abs(b)} = <strong>${a - b}</strong>.`
    };
  };

  R['thales'] = () => {
    const am = randInt(2, 6), mb = randInt(3, 8);
    return {
      tag: 'Réflexe Piège AB = AM + MB',
      q: `M appartient au segment [AB] avec <strong>AM = ${am} cm</strong> et <strong>MB = ${mb} cm</strong>. Quelle longueur <strong>AB</strong> mets-tu au dénominateur dans AM / AB ?`,
      kind: 'num', ans: String(am + mb), unit: 'cm',
      exp: `Toujours le grand côté ENTIER depuis le sommet A : AB = ${am} + ${mb} = <strong>${am + mb} cm</strong> (jamais MB !).`
    };
  };

  R['statistiques'] = () => {
    if (Math.random() < 0.5) {
      const vals = Array.from({ length: 5 }, () => randInt(6, 19));
      const s = vals.slice().sort((a, b) => a - b);
      return {
        tag: 'Réflexe Trier avant la Médiane',
        q: `Range mentalement ces 5 notes <strong>${vals.join(' ; ')}</strong> dans l’ordre croissant. Quelle est la <strong>médiane</strong> ?`,
        kind: 'num', ans: String(s[2]),
        exp: `Série rangée : ${s.join(' ≤ ')} → 3ᵉ valeur = <strong>${s[2]}</strong>.`
      };
    }
    const pct = pick([10, 20, 25, 30, 50]);
    return {
      tag: 'Réflexe Angle sur 360°',
      q: `Une catégorie représente <strong>${pct} %</strong> d’un diagramme circulaire. Quel est son <strong>angle en degrés</strong> (${pct} % de 360°) ?`,
      kind: 'num', ans: String(Math.round(3.6 * pct)), unit: '°',
      exp: `${fmtFr(pct / 100)} × 360° = <strong>${Math.round(3.6 * pct)}°</strong> (un disque fait 360° !).`
    };
  };

  R['probabilites'] = () => {
    const p = randInt(15, 85) / 100, q = Math.round((1 - p) * 100) / 100;
    return {
      tag: 'Réflexe Événement contraire 1 − p(A)',
      q: `Si <strong>p(A) = ${fmtFr(p)}</strong>, que vaut la probabilité de l’événement contraire <strong>p(non A)</strong> ?`,
      kind: 'num', ans: String(q),
      exp: `p(non A) = 1 − ${fmtFr(p)} = <strong>${fmtFr(q)}</strong>.`
    };
  };

  R['espace-volumes'] = () => {
    if (Math.random() < 0.5) {
      const k = randInt(2, 4);
      return {
        tag: 'Réflexe Agrandissement k³',
        q: `Si on multiplie toutes les longueurs d’un solide par <strong>k = ${k}</strong>, par combien est multiplié son <strong>VOLUME</strong> ?`,
        kind: 'num', ans: String(k * k * k),
        exp: `Pour les volumes, on utilise k³ = ${k}³ = <strong>${k * k * k}</strong> (et non ${k} ni ${k * k} !).`
      };
    }
    const d = randInt(4, 14) * 2;
    return {
      tag: 'Réflexe Diamètre → Rayon',
      q: `Un cône a un <strong>DIAMÈTRE de ${d} cm</strong>. Quel <strong>rayon R</strong> dois-tu utiliser dans la formule (π × R² × h) ÷ 3 ?`,
      kind: 'num', ans: String(d / 2), unit: 'cm',
      exp: `R = Diamètre ÷ 2 = ${d} ÷ 2 = <strong>${d / 2} cm</strong>.`
    };
  };

  R['cosinus'] = () => {
    const hyp = randInt(4, 12) * 2;
    return {
      tag: 'Réflexe Valeur repère cos(60°) = 0,5',
      q: `Dans un triangle rectangle d’hypoténuse <strong>${hyp} cm</strong> avec un angle de <strong>60°</strong> (cos 60° = 0,5), combien mesure le <strong>côté adjacent</strong> ?`,
      kind: 'num', ans: String(hyp / 2), unit: 'cm',
      exp: `Adjacent = Hypoténuse × cos(60°) = ${hyp} × 0,5 = <strong>${hyp / 2} cm</strong>.`
    };
  };

  R['transformations'] = () => {
    const n = pick([3, 4, 5, 6, 8, 12]);
    return {
      tag: 'Réflexe Angle d’une rosace (360° ÷ n)',
      q: `Dans une rosace régulière à <strong>${n} branches identiques</strong>, quel est l’angle (en °) d’un seul cran autour du centre ?`,
      kind: 'num', ans: String(360 / n), unit: '°',
      exp: `Un tour complet vaut 360° → 360° ÷ ${n} = <strong>${360 / n}°</strong>.`
    };
  };

  R['grandeurs-composees'] = () => {
    if (Math.random() < 0.5) {
      const m = pick([15, 30, 45, 12, 24]), h = randInt(1, 3);
      const dec = Math.round((h + m / 60) * 100) / 100;
      return {
        tag: 'Réflexe Base 60 (min → h)',
        q: `Convertis <strong>${h} h ${m} min</strong> en <strong>heures décimales</strong> (divise les minutes par 60 !) :`,
        kind: 'num', ans: String(dec), unit: 'h',
        exp: `${h} + (${m} ÷ 60) = <strong>${fmtFr(dec)} h</strong> (et JAMAIS ${h},${m} h !).`
      };
    }
    const ms = pick([5, 10, 15, 20, 25]);
    return {
      tag: 'Réflexe Règle du 3,6',
      q: `Convertis <strong>${ms} m/s</strong> en <strong>km/h</strong> (rappel : × 3,6) :`,
      kind: 'num', ans: String(Math.round(ms * 3.6 * 10) / 10), unit: 'km/h',
      exp: `${ms} × 3,6 = <strong>${fmtFr(ms * 3.6)} km/h</strong>.`
    };
  };

  R['arithmetique'] = () => {
    if (Math.random() < 0.5) {
      const n = pick([51, 57, 87, 91, 1]);
      return {
        tag: 'Réflexe Faux amis des nombres premiers',
        q: `Attention au piège ! Le nombre <strong>${n}</strong> est-il un nombre premier ?`,
        kind: 'select', choices: ['Oui', 'Non'], ans: 'Non',
        exp: n === 1 ? '<strong>Non</strong> : 1 n’a qu’un seul diviseur (il en faut exactement 2).' : (n === 91 ? '<strong>Non</strong> : 91 = 7 × 13.' : `<strong>Non</strong> : ${n} est divisible par 3 !`)
      };
    }
    const cap = pick([10, 12, 15]), q = randInt(5, 12), r = randInt(2, cap - 1), tot = cap * q + r;
    return {
      tag: 'Réflexe Boîtes à remplir (+1)',
      q: `Division euclidienne : <strong>${tot} = ${cap} × ${q} + ${r}</strong>. Combien de boîtes de ${cap} faut-il pour ranger TOUS les ${tot} objets ?`,
      kind: 'num', ans: String(q + 1), unit: 'boîtes',
      exp: `Comme le reste (${r}) est non nul, il faut 1 boîte de plus : ${q} + 1 = <strong>${q + 1} boîtes</strong>.`
    };
  };

  R['triangles-egaux'] = () => ({
    tag: 'Réflexe Piège AAA vs CCC/CAC/ACA',
    q: 'Deux triangles ont exactement les mêmes 3 angles (50°, 60°, 70°) mais on ne connaît AUCUNE longueur. Peut-on affirmer qu’ils sont égaux ?',
    kind: 'select', choices: ['Oui', 'Non'], ans: 'Non',
    exp: '<strong>Non</strong> : AAA ne prouve pas l’égalité (ils peuvent être de tailles différentes). Il faut CCC, CAC (angle compris) ou ACA.'
  });

  R['notion-fonction'] = () => {
    const a = randInt(-6, 8) || 3; let b = randInt(-5, 12); while (b === a) b++;
    return {
      tag: 'Réflexe Image vs Antécédent',
      q: `Dans l’écriture <strong>f(${fmtS(a)}) = ${fmtS(b)}</strong>, quel nombre est l’<strong>IMAGE</strong> ?`,
      kind: 'num', ans: String(b),
      exp: `L’image est toujours le résultat après le signe = : <strong>${fmtS(b)}</strong> (et ${fmtS(a)} est l’antécédent).`
    };
  };

  R['milieux-cercle-circonscrit'] = () => {
    const hyp = randInt(4, 15) * 2;
    return {
      tag: 'Réflexe Rayon = Hypoténuse ÷ 2',
      q: `Un triangle ABC est rectangle en A avec une hypoténuse <strong>BC = ${hyp} cm</strong>. Quel est le <strong>RAYON</strong> de son cercle circonscrit ?`,
      kind: 'num', ans: String(hyp / 2), unit: 'cm',
      exp: `[BC] est le DIAMÈTRE du cercle circonscrit, donc le rayon vaut ${hyp} ÷ 2 = <strong>${hyp / 2} cm</strong>.`
    };
  };

  R['pensee-informatique-scratch'] = () => {
    const n = pick([3, 4, 5, 6]);
    const names = { 3: 'triangle équilatéral (3 côtés)', 4: 'carré (4 côtés)', 5: 'pentagone régulier (5 côtés)', 6: 'hexagone régulier (6 côtés)' };
    return {
      tag: 'Réflexe Angle extérieur Tortue (360° ÷ n)',
      q: `Pour tracer un <strong>${names[n]}</strong> dans Scratch, de quel angle extérieur (en °) le lutin doit-il tourner ?`,
      kind: 'num', ans: String(360 / n), unit: '°',
      exp: `Toujours 360° ÷ n : 360° ÷ ${n} = <strong>${360 / n}°</strong> (pour le triangle, c’est 120° et non 60° !).`
    };
  };

  R['modeles-en-barres'] = () => {
    const k = randInt(2, 5);
    return {
      tag: 'Réflexe Compter toutes les parts (k + 1)',
      q: `Maya a <strong>${k} fois plus</strong> d’argent que Léo. Ensemble, leurs deux barres représentent combien de <strong>parts égales au total</strong> ?`,
      kind: 'num', ans: String(k + 1), unit: 'parts',
      exp: `Léo = 1 part, Maya = ${k} parts → Ensemble : 1 + ${k} = <strong>${k + 1} parts égales</strong> !`
    };
  };
})();
