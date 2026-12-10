/* ==========================================================================
 * REGISTRE DES EXERCICEURS INTERACTIFS AUTONOMES — 4e (Collège Paul Hermann)
 * Couvre 100 % des 19 chapitres (12 exerciceurs interactifs 100 % hors-ligne)
 * Enrichi v120 : codes Pronote, onglets & sous-niveaux pour Missions Pronote
 * ========================================================================== */
window.registerExerciceurs([
  {
    id: 'ex_relatifs_prog',
    exCode: 'REL',
    chapterIds: ['nombres-relatifs'],
    title: 'Nombres Relatifs & Programmes de Calcul',
    subtitle: 'Additions, soustractions, produits/quotients (règle des signes), programmes de calcul, chasse à l’erreur, chrono & duel 2J.',
    icon: '🌡️',
    badge: 'Ch. 3 • Relatifs',
    file: 'exerciceurs/ex_relatifs_prog.html',
    tags: ['Thermomètre', 'Règle des signes', 'Programmes', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'pasapas', label: '🚀 Pas-à-pas', lvlFn: 'setDifficulty', levels: [{ v: '1', label: '⭐ Niv. 1' }, { v: '2', label: '⭐⭐ Niv. 2' }, { v: '3', label: '⭐⭐⭐ Défi' }] },
      { id: 'uneligne', label: '🧠 En 1 ligne', lvlFn: 'setDifficulty', levels: [{ v: '1', label: '⭐ Niv. 1' }, { v: '2', label: '⭐⭐ Niv. 2' }, { v: '3', label: '⭐⭐⭐ Défi' }] },
      { id: 'inverse', label: "⏪ À l'envers", lvlFn: 'setDifficulty', levels: [{ v: '1', label: '⭐ Niv. 1' }, { v: '2', label: '⭐⭐ Niv. 2' }, { v: '3', label: '⭐⭐⭐ Défi' }] },
      { id: 'magicien', label: '🎩 Magicien' },
      { id: 'compte', label: '🎯 Compte Relatif' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_fractions',
    exCode: 'FRA',
    chapterIds: ['fractions'],
    title: 'Fractions : Opérations & Problèmes',
    subtitle: 'Rappels 5e, pas-à-pas 4e, barres & gabarits, pyramide, problèmes, 3 termes, égalités à trous, chrono & duel 2J.',
    icon: '🍕',
    badge: 'Ch. 4 • Fractions',
    file: 'exerciceurs/ex_fractions.html',
    tags: ['Barres & Gabarit', 'Pyramide', 'Problèmes', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'rappels', label: '🔄 Rappels 5e', lvlFn: 'setRappelMode', levels: [{ v: '1', label: '1. Même dénom.' }, { v: '2', label: '2. Multiples' }, { v: '3', label: '3. Entier + Frac' }] },
      { id: 'visuel', label: '📊 Atelier Barres & Gabarit' },
      { id: 'pasapas', label: '🚀 Calculs Pas-à-pas 4e', lvlFn: 'setStepDifficulty', levels: [{ v: '1', label: '⭐ Multiples' }, { v: '2', label: '⭐⭐ 4e (Non-mult)' }, { v: '3', label: '⭐⭐⭐ Relatifs' }] },
      { id: 'troistermes', label: '🧮 Calculs à 3 termes', lvlFn: 'setThreeTermsMode', levels: [{ v: '1', label: '1. Avec parenthèses' }, { v: '2', label: '2. Enchaînement (3 fracs)' }] },
      { id: 'atrous', label: '🧩 Égalités à trous' },
      { id: 'problemes', label: '📖 Problèmes concrets' },
      { id: 'erreur', label: "🔍 Chasse à l'erreur" },
      { id: 'pyramide', label: '🧱 Pyramide additive' },
      { id: 'chrono', label: '⏱️ Chrono', lvlFn: 'setChronoLevel', levels: [{ v: '1', label: '5e (Même/Mult.)' }, { v: '2', label: '4e (Tous dénom.)' }] }
    ]
  },
  {
    id: 'ex_calcul_litteral',
    exCode: 'LIT',
    chapterIds: ['calcul-litteral-equations'],
    title: 'Calcul Littéral & Équations',
    subtitle: 'Réduire, développer k(a+b), factoriser, résoudre une équation ax + b = c / ax + b = cx + d, chasse à l’erreur, chrono & duel 2J.',
    icon: '🔤',
    badge: 'Ch. 5 • Littéral & Équations',
    file: 'exerciceurs/ex_calcul_litteral.html',
    tags: ['Distributivité', 'Factorisation', 'Équations', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'reduire', label: '🧩 Réduire', lvlFn: 'setRedLevel', levels: [{ v: '1', label: '⭐ Positifs' }, { v: '2', label: '⭐⭐ Relatifs' }, { v: '3', label: '⭐⭐⭐ Avec x²' }] },
      { id: 'developper', label: '🏹 Développer', lvlFn: 'setDevLevel', levels: [{ v: '1', label: '⭐ k positif' }, { v: '2', label: '⭐⭐ k négatif' }, { v: '3', label: '⭐⭐⭐ Facteur ax' }, { v: '4', label: '⭐⭐⭐⭐ Développer & réduire' }] },
      { id: 'factoriser', label: '📦 Factoriser', lvlFn: 'setFactLevel', levels: [{ v: '1', label: '⭐ Facteur numérique' }, { v: '2', label: '⭐⭐ Piège du +1 / −1' }, { v: '3', label: '⭐⭐⭐ Facteur littéral (x ou kx)' }] },
      { id: 'equations', label: '⚖️ Équations', lvlFn: 'setEqLevel', levels: [{ v: '1', label: '⭐ ax + b = c' }, { v: '2', label: '⭐⭐ ax − b = c (relatifs)' }, { v: '3', label: '⭐⭐⭐ ax + b = cx + d' }] },
      { id: 'eqdrill', label: '🧭 Drill Équations' },
      { id: 'formules', label: '🔄 Formules' },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_puissances',
    exCode: 'PUI',
    chapterIds: ['puissances'],
    title: 'Puissances & Notation scientifique',
    subtitle: 'Pièges (−a)ⁿ vs −aⁿ, règles sur les puissances de 10 (×, ÷, puissance), notation scientifique a × 10ⁿ, chrono & duel 2J.',
    icon: '⚡',
    badge: 'Ch. 6 • Puissances',
    file: 'exerciceurs/ex_puissances.html',
    tags: ['Signes (−a)ⁿ', 'Puissances 10', 'Scientifique', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'calcul', label: '⚡ Calcul & Signes', lvlFn: 'setCalcLevel', levels: [{ v: '1', label: '⭐ Bases positives' }, { v: '2', label: '⭐⭐ Pièges (−a)ⁿ vs −aⁿ' }, { v: '3', label: '⭐⭐⭐ Exposants 0 et 1' }] },
      { id: 'p10', label: '🔟 Puissances de 10', lvlFn: 'setP10Mode', levels: [{ v: 'mul', label: '× Produit' }, { v: 'div', label: '÷ Quotient' }, { v: 'pow', label: '(10ᵃ)ᵇ Puissance' }, { v: 'mix', label: '🔀 Mélange' }] },
      { id: 'scientifique', label: '🔬 Notation scientifique', lvlFn: 'setSciMode', levels: [{ v: 'big', label: 'Grands nombres (10⁺ⁿ)' }, { v: 'small', label: 'Petits nombres (10⁻ⁿ)' }, { v: 'mix', label: '🔀 Mélange' }, { v: 'toDec', label: '🔄 Scientifique → Décimale' }] },
      { id: 'drill', label: '🧭 Drill guidé' },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_pythagore',
    exCode: 'PYT',
    chapterIds: ['pythagore'],
    title: 'Théorème de Pythagore',
    subtitle: 'Hypoténuse (addition), côté droit (soustraction), modèles en barres, réciproque & contraposée, carrés/racines, chrono & duel 2J.',
    icon: '📐',
    badge: 'Ch. 2 • Pythagore',
    file: 'exerciceurs/ex_pythagore.html',
    tags: ['Triangles SVG', 'Barres Pythagore', 'Réciproque', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'drill', label: '🧭 Drill guidé' },
      { id: 'hyp', label: '📐 Hypoténuse', lvlFn: 'setHypMode', levels: [{ v: '1', label: '⭐ Valeurs exactes' }, { v: '2', label: '⭐⭐ Arrondi au dixième' }] },
      { id: 'cote', label: '📏 Côté droit', lvlFn: 'setCoteMode', levels: [{ v: '1', label: '⭐ Valeurs exactes' }, { v: '2', label: '⭐⭐ Arrondi au dixième' }] },
      { id: 'recip', label: '⚖️ Triangle rectangle ?' },
      { id: 'racines', label: '√ Racines carrées', lvlFn: 'setRacMode', levels: [{ v: 'parfaits', label: '⭐ Carrés parfaits (1²–15²)' }, { v: 'encadrer', label: '⭐⭐ Encadrer √n' }, { v: 'arrondi', label: '⭐⭐⭐ Arrondi au 0,1' }] },
      { id: 'comp', label: '🏗️ Figures composites' },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_proportionnalite',
    exCode: 'PRO',
    chapterIds: ['produit-en-croix', 'grandeurs-composees'],
    title: 'Proportionnalité, Pourcentages & Vitesse',
    subtitle: '4e proportionnelle (produit en croix), pourcentages & coefficient multiplicateur (BO 2026), vitesses, échelles, chrono & duel 2J.',
    icon: '⚖️',
    badge: 'Ch. 1 & 13 • Prop. & Vitesse',
    file: 'exerciceurs/ex_proportionnalite.html',
    tags: ['Produit en croix', 'Pourcentages', 'Vitesse d/t', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'croix', label: '✖️ Produit en croix' },
      { id: 'pct', label: '🏷️ Pourcentages', lvlFn: 'setPctMode', levels: [{ v: '1', label: '⭐ Appliquer p %' }, { v: '2', label: '⭐⭐ Soldes (−p % / +p %)' }, { v: '3', label: '⭐⭐⭐ Trouver le %' }, { v: '4', label: '⚡ Coeff. multiplicateur' }] },
      { id: 'vitesse', label: '🚗 Vitesses', lvlFn: 'setVitMode', levels: [{ v: 'v', label: '🚗 Vitesse (v = d ÷ t)' }, { v: 'd', label: '🛣️ Distance (d = v × t)' }, { v: 't', label: '⏱️ Durée (t = d ÷ v)' }] },
      { id: 'echelles', label: '🗺️ Échelles', lvlFn: 'setEchMode', levels: [{ v: 'reel', label: 'Distance réelle' }, { v: 'plan', label: 'Sur le plan' }, { v: 'scale', label: "Trouver l'échelle" }] },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_thales_cosinus',
    exCode: 'THA',
    chapterIds: ['thales', 'cosinus'],
    title: 'Théorème de Thalès & Cosinus',
    subtitle: 'Triangles emboîtés SVG (Thalès), calcul de côté adjacent ou hypoténuse (Cosinus), angle par arccos, chasse à l’erreur, chrono & duel 2J.',
    icon: '📐',
    badge: 'Ch. 7 & 11 • Thalès & Cosinus',
    file: 'exerciceurs/ex_thales_cosinus.html',
    tags: ['Thalès SVG', 'Cosinus', 'Arccos', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'drill', label: '🧭 Drill Thalès' },
      { id: 'cosdrill', label: '📐 Drill Cosinus' },
      { id: 'thales', label: '📐 Thalès' },
      { id: 'cos', label: '📏 Cosinus', lvlFn: 'setCosMode', levels: [{ v: 'adj', label: '📏 Côté adjacent' }, { v: 'hyp', label: '📐 Hypoténuse' }] },
      { id: 'angle', label: '🎯 Angle (arccos)' },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_stats_probas',
    exCode: 'STA',
    chapterIds: ['statistiques', 'probabilites'],
    title: 'Statistiques & Probabilités',
    subtitle: 'Moyenne & étendue, médiane (séries paires et impaires), urne SVG de probabilités & événement contraire, chasse à l’erreur, chrono & duel 2J.',
    icon: '📊',
    badge: 'Ch. 8 & 9 • Stats & Probas',
    file: 'exerciceurs/ex_stats_probas.html',
    tags: ['Moyenne & Médiane', 'Urne SVG', 'Contraire', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'moy', label: '📊 Moyenne & Étendue' },
      { id: 'med', label: '🎯 Médiane' },
      { id: 'proba', label: '🎲 Probabilités' },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_espace_volumes',
    exCode: 'ESP',
    chapterIds: ['espace-volumes'],
    title: 'Espace & Volumes (Pyramides & Cônes)',
    subtitle: 'Pyramides et cônes en 3D SVG, division par 3, conversions dm³/m³/L, agrandissement-réduction (k³), chrono & duel 2J.',
    icon: '🔺',
    badge: 'Ch. 10 • Espace & Volumes',
    file: 'exerciceurs/ex_espace_volumes.html',
    tags: ['Pyramide 3D', 'Cône 3D', 'Conversions & k³', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'pyr', label: '🔺 Pyramide' },
      { id: 'cone', label: '🍦 Cône' },
      { id: 'drill', label: '🧭 Drill guidé' },
      { id: 'conv', label: '💧 Conversions & k³' },
      { id: 'patrons', label: '📦 Patrons & k³', lvlFn: 'setPatMode', levels: [{ v: 'patron', label: '📦 Patrons de solides (SVG)' }, { v: 'scale', label: '🔍 Agrandissement (k, k², k³)' }] },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_geometrie_plane',
    exCode: 'GEO',
    chapterIds: ['transformations', 'triangles-egaux', 'milieux-cercle-circonscrit'],
    title: 'Transformations, Triangles égaux & Milieux',
    subtitle: 'Translations & rotations, cas d’égalité (CCC/CAC/ACA), droite des milieux et cercle circonscrit, chasse à l’erreur, chrono & duel 2J.',
    icon: '🔄',
    badge: 'Ch. 12, 15 & 17 • Géométrie',
    file: 'exerciceurs/ex_geometrie_plane.html',
    tags: ['Translation/Rotation', 'Triangles égaux', 'Milieux & Cercle', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'trans', label: '🔄 Transformations' },
      { id: 'egaux', label: '📐 Triangles égaux' },
      { id: 'milieu', label: '⭕ Milieux & Cercle' },
      { id: 'cas', label: '⭕ Cas & Cercle', lvlFn: 'setCasMode', levels: [{ v: 'egaux', label: '🔺 Triangles égaux (CCC/CAC/ACA)' }, { v: 'cercle', label: '⭕ Cercle circonscrit' }] },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_arithmetique',
    exCode: 'ARI',
    chapterIds: ['arithmetique'],
    title: 'Arithmétique & Nombres premiers',
    subtitle: 'Nombres premiers vs composés, décomposition interactive en facteurs premiers, division euclidienne (a = bq + r), chrono & duel 2J.',
    icon: '🔎',
    badge: 'Ch. 14 • Arithmétique',
    file: 'exerciceurs/ex_arithmetique.html',
    tags: ['Premiers', 'Décomposition', 'Div. euclidienne', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'prem', label: '🔎 Nombres premiers' },
      { id: 'decomp', label: '🧩 Décomposition' },
      { id: 'drill', label: '🧭 Drill guidé' },
      { id: 'eucl', label: '➗ Division euclidienne' },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  },
  {
    id: 'ex_fonctions_scratch_barres',
    exCode: 'FSB',
    chapterIds: ['notion-fonction', 'pensee-informatique-scratch', 'modeles-en-barres'],
    title: 'Fonctions, Scratch & Modèles en barres',
    subtitle: 'Images & antécédents, blocs visuels Scratch 3.0 (variables & boucles), schémas en barres de Singapour, chrono & duel 2J.',
    icon: '🐱',
    badge: 'Ch. 16, 18 & 19 • Fonctions & Scratch',
    file: 'exerciceurs/ex_fonctions_scratch_barres.html',
    tags: ['Fonctions', 'Blocs Scratch', 'Barres Singapour', 'Duel 2J'],
    status: 'ready',
    tabs: [
      { id: 'fonc', label: '📈 Fonctions' },
      { id: 'scratch', label: '🐱 Scratch' },
      { id: 'barres', label: '🧩 Modèles en barres' },
      { id: 'erreur', label: '🔍 Erreurs' },
      { id: 'chrono', label: '⏱️ Chrono' }
    ]
  }
]);
