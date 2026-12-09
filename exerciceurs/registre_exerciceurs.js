/* ==========================================================================
 * REGISTRE DES EXERCICEURS INTERACTIFS AUTONOMES — 4e (Collège Paul Hermann)
 * Couvre 100 % des 19 chapitres (12 exerciceurs interactifs 100 % hors-ligne)
 * ========================================================================== */
window.registerExerciceurs([
  {
    id: 'ex_relatifs_prog',
    chapterIds: ['nombres-relatifs'],
    title: 'Nombres Relatifs & Programmes de Calcul',
    subtitle: 'Additions, soustractions, produits/quotients (règle des signes), programmes de calcul, chasse à l’erreur, chrono & duel 2J.',
    icon: '🌡️',
    badge: 'Ch. 3 • Relatifs',
    file: 'exerciceurs/ex_relatifs_prog.html',
    tags: ['Thermomètre', 'Règle des signes', 'Programmes', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_fractions',
    chapterIds: ['fractions'],
    title: 'Fractions : Opérations & Problèmes',
    subtitle: 'Rappels 5e, pas-à-pas 4e, barres & gabarits, pyramide, problèmes, 3 termes, égalités à trous, chrono & duel 2J.',
    icon: '🍕',
    badge: 'Ch. 4 • Fractions',
    file: 'exerciceurs/ex_fractions.html',
    tags: ['Barres & Gabarit', 'Pyramide', 'Problèmes', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_calcul_litteral',
    chapterIds: ['calcul-litteral-equations'],
    title: 'Calcul Littéral & Équations',
    subtitle: 'Réduire, développer k(a+b), factoriser, résoudre une équation ax + b = c / ax + b = cx + d, chasse à l’erreur, chrono & duel 2J.',
    icon: '🔤',
    badge: 'Ch. 5 • Littéral & Équations',
    file: 'exerciceurs/ex_calcul_litteral.html',
    tags: ['Distributivité', 'Factorisation', 'Équations', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_puissances',
    chapterIds: ['puissances'],
    title: 'Puissances & Notation scientifique',
    subtitle: 'Pièges (−a)ⁿ vs −aⁿ, règles sur les puissances de 10 (×, ÷, puissance), notation scientifique a × 10ⁿ, chrono & duel 2J.',
    icon: '⚡',
    badge: 'Ch. 6 • Puissances',
    file: 'exerciceurs/ex_puissances.html',
    tags: ['Signes (−a)ⁿ', 'Puissances 10', 'Scientifique', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_pythagore',
    chapterIds: ['pythagore'],
    title: 'Théorème de Pythagore',
    subtitle: 'Hypoténuse (addition), côté droit (soustraction), modèles en barres, réciproque & contraposée, carrés/racines, chrono & duel 2J.',
    icon: '📐',
    badge: 'Ch. 2 • Pythagore',
    file: 'exerciceurs/ex_pythagore.html',
    tags: ['Triangles SVG', 'Barres Pythagore', 'Réciproque', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_proportionnalite',
    chapterIds: ['produit-en-croix', 'grandeurs-composees'],
    title: 'Proportionnalité, Pourcentages & Vitesse',
    subtitle: '4e proportionnelle (produit en croix), pourcentages & coefficient multiplicateur (BO 2026), vitesses, échelles, chrono & duel 2J.',
    icon: '⚖️',
    badge: 'Ch. 1 & 13 • Prop. & Vitesse',
    file: 'exerciceurs/ex_proportionnalite.html',
    tags: ['Produit en croix', 'Pourcentages', 'Vitesse d/t', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_thales_cosinus',
    chapterIds: ['thales', 'cosinus'],
    title: 'Théorème de Thalès & Cosinus',
    subtitle: 'Triangles emboîtés SVG (Thalès), calcul de côté adjacent ou hypoténuse (Cosinus), angle par arccos, chasse à l’erreur, chrono & duel 2J.',
    icon: '📐',
    badge: 'Ch. 7 & 11 • Thalès & Cosinus',
    file: 'exerciceurs/ex_thales_cosinus.html',
    tags: ['Thalès SVG', 'Cosinus', 'Arccos', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_stats_probas',
    chapterIds: ['statistiques', 'probabilites'],
    title: 'Statistiques & Probabilités',
    subtitle: 'Moyenne & étendue, médiane (séries paires et impaires), urne SVG de probabilités & événement contraire, chasse à l’erreur, chrono & duel 2J.',
    icon: '📊',
    badge: 'Ch. 8 & 9 • Stats & Probas',
    file: 'exerciceurs/ex_stats_probas.html',
    tags: ['Moyenne & Médiane', 'Urne SVG', 'Contraire', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_espace_volumes',
    chapterIds: ['espace-volumes'],
    title: 'Espace & Volumes (Pyramides & Cônes)',
    subtitle: 'Pyramides et cônes en 3D SVG, division par 3, conversions dm³/m³/L, agrandissement-réduction (k³), chrono & duel 2J.',
    icon: '🔺',
    badge: 'Ch. 10 • Espace & Volumes',
    file: 'exerciceurs/ex_espace_volumes.html',
    tags: ['Pyramide 3D', 'Cône 3D', 'Conversions & k³', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_geometrie_plane',
    chapterIds: ['transformations', 'triangles-egaux', 'milieux-cercle-circonscrit'],
    title: 'Transformations, Triangles égaux & Milieux',
    subtitle: 'Translations & rotations, cas d’égalité (CCC/CAC/ACA), droite des milieux et cercle circonscrit, chasse à l’erreur, chrono & duel 2J.',
    icon: '🔄',
    badge: 'Ch. 12, 15 & 17 • Géométrie',
    file: 'exerciceurs/ex_geometrie_plane.html',
    tags: ['Translation/Rotation', 'Triangles égaux', 'Milieux & Cercle', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_arithmetique',
    chapterIds: ['arithmetique'],
    title: 'Arithmétique & Nombres premiers',
    subtitle: 'Nombres premiers vs composés, décomposition interactive en facteurs premiers, division euclidienne (a = bq + r), chrono & duel 2J.',
    icon: '🔎',
    badge: 'Ch. 14 • Arithmétique',
    file: 'exerciceurs/ex_arithmetique.html',
    tags: ['Premiers', 'Décomposition', 'Div. euclidienne', 'Duel 2J'],
    status: 'ready'
  },
  {
    id: 'ex_fonctions_scratch_barres',
    chapterIds: ['notion-fonction', 'pensee-informatique-scratch', 'modeles-en-barres'],
    title: 'Fonctions, Scratch & Modèles en barres',
    subtitle: 'Images & antécédents, blocs visuels Scratch 3.0 (variables & boucles), schémas en barres de Singapour, chrono & duel 2J.',
    icon: '🐱',
    badge: 'Ch. 16, 18 & 19 • Fonctions & Scratch',
    file: 'exerciceurs/ex_fonctions_scratch_barres.html',
    tags: ['Fonctions', 'Blocs Scratch', 'Barres Singapour', 'Duel 2J'],
    status: 'ready'
  }
]);
