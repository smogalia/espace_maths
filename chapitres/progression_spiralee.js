/* ==========================================================================
 * PROGRESSION SPIRALÉE 4e — ACADÉMIE DE LA RÉUNION (AOÛT → JUILLET)
 * 76 micro-séquences calibrées à 6 exercices (2h à 3h) — 100 % conforme BO 2026
 * Modifiable librement : réorganise l'ordre ou ajuste les numéros (exNums).
 * ========================================================================== */
(function () {
  window.registerSpiralProgression([
    /* ===================== PÉRIODE 1 — AOÛT → OCTOBRE (VACANCES D’OCTOBRE) ===================== */
    {
      id: 'p1_barres_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S1', duration: '2h',
      title: "Modèles en barres (1) : Passage Égalité ↔ Diagramme",
      chapterId: 'modeles-en-barres',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Traduire une égalité additive, multiplicative ou de Pythagore en diagramme en barres et inversement."
    },
    {
      id: 'p1_relatifs_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S2', duration: '3h',
      title: "Relatifs (1) : Sommes algébriques (Rappel 5e)",
      chapterId: 'nombres-relatifs',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Additionner et soustraire des nombres relatifs dans des calculs et des problèmes."
    },
    {
      id: 'p1_pythagore_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S3', duration: '2h',
      title: "Pythagore (1) : Carrés parfaits, Racine & Égalité",
      chapterId: 'pythagore',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Carrés parfaits (1 à 144), encadrement de racine carrée et égalité de Pythagore."
    },
    {
      id: 'p1_prop_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S4', duration: '2h',
      title: "Proportionnalité (1) : Reconnaître (Tableaux & Graphiques)",
      chapterId: 'produit-en-croix',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Reconnaître la proportionnalité dans un tableau, un énoncé ou sur un graphique."
    },
    {
      id: 'p1_translations',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S5', duration: '2h',
      title: "Translations : Quadrillage, Parallélogramme & Scratch",
      chapterId: 'transformations',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Comprendre l'effet d'une translation et faire le lien avec le parallélogramme."
    },
    {
      id: 'p1_arith_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S6', duration: '3h',
      title: "Arithmétique (1) : Divisibilité, Multiples & Diviseurs",
      chapterId: 'arithmetique',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Critères de divisibilité, division euclidienne, multiples et diviseurs communs."
    },
    {
      id: 'p1_litt_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S7', duration: '2h',
      title: "Calcul littéral (1) : Simplifier, Réduire & Substituer",
      chapterId: 'calcul-litteral-equations',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Simplifier une écriture littérale, réduire une somme et substituer une valeur."
    },
    {
      id: 'p1_prop_2',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S8', duration: '2h',
      title: "Proportionnalité (2) : Les 4 méthodes & Grandeurs quotients",
      chapterId: 'produit-en-croix',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Linéarité, passage à l'unité, flèche ligne à ligne, €/kg et égalités de rapports."
    },
    {
      id: 'p1_stats_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S9', duration: '2h',
      title: "Statistiques (1) : Effectifs, Fréquences & Diagrammes",
      chapterId: 'statistiques',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Calculer effectifs, fréquences et lire/construire des diagrammes."
    },
    {
      id: 'p1_relatifs_2',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S10', duration: '2h',
      title: "Relatifs (2) : Multiplication & Règle des signes",
      chapterId: 'nombres-relatifs',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Connaître le signe d'un produit et multiplier des nombres relatifs."
    },
    {
      id: 'p1_pythagore_2',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S11', duration: '2h',
      title: "Pythagore (2) : Calculer l'hypoténuse",
      chapterId: 'pythagore',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Calculer la longueur de l'hypoténuse dans un triangle rectangle (exact et arrondi)."
    },
    {
      id: 'p1_tri_egaux_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S12', duration: '2h',
      title: "Triangles égaux (1) : Homologues & 3 cas d'égalité",
      chapterId: 'triangles-egaux',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Identifier les sommets homologues et reconnaître les 3 cas (CCC, CAC, ACA)."
    },
    {
      id: 'p1_fractions_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S13', duration: '2h',
      title: "Fractions (1) : Égalité, Simplification & Comparaison",
      chapterId: 'fractions',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Simplifier une fraction, comparer et ranger des nombres rationnels."
    },
    {
      id: 'p1_scratch_1',
      period: 1, periodLabel: 'Période 1 — Août → Octobre (Vacances d’octobre)',
      code: 'S14', duration: '2h',
      title: "Scratch (1) : Conditions & « si… alors… sinon » (BO 2026)",
      chapterId: 'pensee-informatique-scratch',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Représenter des conditions (<, >, =) et utiliser les instructions conditionnelles."
    },
    /* ===================== PÉRIODE 2 — OCTOBRE → DÉCEMBRE (ÉTÉ AUSTRAL) ===================== */
    {
      id: 'p2_prop_3',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S15', duration: '2h',
      title: "Proportionnalité (3) : Produit en croix — Automatisation",
      chapterId: 'produit-en-croix',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Calculer une 4e proportionnelle par produit en croix et fractions égales."
    },
    {
      id: 'p2_relatifs_3',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S16', duration: '2h',
      title: "Relatifs (3) : Division & Écritures fractionnaires",
      chapterId: 'nombres-relatifs',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Diviser deux nombres relatifs et déterminer le signe d'un quotient."
    },
    {
      id: 'p2_pythagore_3',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S17', duration: '2h',
      title: "Pythagore (3) : Calculer un côté de l'angle droit",
      chapterId: 'pythagore',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Calculer un côté de l'angle droit par soustraction et racine carrée."
    },
    {
      id: 'p2_litt_2',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S18', duration: '2h',
      title: "Calcul littéral (2) : Simple distributivité & Parenthèses",
      chapterId: 'calcul-litteral-equations',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Développer avec la simple distributivité et supprimer des parenthèses."
    },
    {
      id: 'p2_prop_4',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S19', duration: '2h',
      title: "Proportionnalité (4) : Applications du quotidien",
      chapterId: 'produit-en-croix',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Résoudre des problèmes concrets (batterie, recettes, impression 3D, devises)."
    },
    {
      id: 'p2_espace_1',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S20', duration: '2h',
      title: "Espace (1) : Pyramides — Vocabulaire & Volume",
      chapterId: 'espace-volumes',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Décrire une pyramide et calculer son volume (V = Aire base × h ÷ 3)."
    },
    {
      id: 'p2_fractions_2',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S21', duration: '2h',
      title: "Fractions (2) : Addition & Soustraction",
      chapterId: 'fractions',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Additionner et soustraire deux fractions (dénominateurs multiples ou quelconques)."
    },
    {
      id: 'p2_stats_2',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S22', duration: '2h',
      title: "Statistiques (2) : Moyenne simple & Moyenne pondérée",
      chapterId: 'statistiques',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Calculer une moyenne simple ou pondérée et comprendre l'effet d'une valeur extrême."
    },
    {
      id: 'p2_tri_egaux_2',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S23', duration: '2h',
      title: "Triangles égaux (2) : Démonstrations & Problèmes",
      chapterId: 'triangles-egaux',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Utiliser les cas d'égalité pour démontrer des égalités de longueurs ou d'angles."
    },
    {
      id: 'p2_relatifs_4',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S24', duration: '2h',
      title: "Relatifs (4) : Priorités opératoires & Défis",
      chapterId: 'nombres-relatifs',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Calculer un enchaînement d'opérations avec des relatifs et des parenthèses."
    },
    {
      id: 'p2_puiss_1',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S25', duration: '2h',
      title: "Puissances (1) : Définition, Puissances de 10 & Préfixes",
      chapterId: 'puissances',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Calculer des puissances d'entiers, puissances de 10 et préfixes (nano à téra)."
    },
    {
      id: 'p2_probas_1',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S26', duration: '2h',
      title: "Probabilités (1) : Vocabulaire, Issues & Équiprobabilité",
      chapterId: 'probabilites',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Utiliser le vocabulaire des probabilités et calculer en situation d'équiprobabilité."
    },
    {
      id: 'p2_milieux',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S27', duration: '2h',
      title: "Droite des milieux : Les 3 théorèmes (BO 2026)",
      chapterId: 'milieux-cercle-circonscrit',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Prouver un parallélisme, calculer une moitié/double et montrer un milieu (Varignon)."
    },
    {
      id: 'p2_prop_5',
      period: 2, periodLabel: 'Période 2 — Octobre → Décembre (Été austral)',
      code: 'S28', duration: '2h',
      title: "Proportionnalité (5) : Notes sur 20 & Pourcentages",
      chapterId: 'produit-en-croix',
      exNums: [25, 26, 27, 28, 29, 30],
      attendus: "Ramener une note sur 20, calculer/appliquer un pourcentage et retrouver les 100 %."
    },
    /* ===================== PÉRIODE 3 — JANVIER → MARS (VACANCES DE MARS) ===================== */
    {
      id: 'p3_puiss_2',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S29', duration: '2h',
      title: "Puissances (2) : Règles de calcul sur les exposants",
      chapterId: 'puissances',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Utiliser les formules sur produits, quotients et puissances de puissances."
    },
    {
      id: 'p3_pythagore_4',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S30', duration: '2h',
      title: "Pythagore (4) : Réciproque, Contraposée & Défis",
      chapterId: 'pythagore',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Démontrer qu'un triangle est rectangle (réciproque) ou non (contraposée)."
    },
    {
      id: 'p3_arith_2',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S31', duration: '2h',
      title: "Arithmétique (2) : Nombres premiers & Décomposition",
      chapterId: 'arithmetique',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Nombres premiers < 100, décomposition en facteurs premiers, fractions et engrenages."
    },
    {
      id: 'p3_litt_3',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S32', duration: '2h',
      title: "Calcul littéral (3) : Factorisation & Tests d'égalité",
      chapterId: 'calcul-litteral-equations',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Factoriser une somme, tester une égalité et prouver avec un programme de calcul."
    },
    {
      id: 'p3_fractions_3',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S33', duration: '2h',
      title: "Fractions (3) : Multiplication & Division (Inverse)",
      chapterId: 'fractions',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Multiplier deux fractions, déterminer un inverse et diviser deux fractions."
    },
    {
      id: 'p3_probas_2',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S34', duration: '2h',
      title: "Probabilités (2) : Événement contraire & Somme = 1",
      chapterId: 'probabilites',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Calculer P(non A) = 1 − P(A) et compléter un tableau de probabilités."
    },
    {
      id: 'p3_cercle_rect',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S35', duration: '2h',
      title: "Cercle circonscrit au triangle rectangle (BO 2026)",
      chapterId: 'milieux-cercle-circonscrit',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Caractériser un triangle rectangle par son demi-cercle et la médiane (BO 2026)."
    },
    {
      id: 'p3_barres_2',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S36', duration: '2h',
      title: "Modèles en barres (2) : Résolution de problèmes (Comparaison, Ratios, Équations)",
      chapterId: 'modeles-en-barres',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Modéliser et résoudre un problème à étapes, de comparaison ou de partage à l'aide des modèles en barres."
    },
    {
      id: 'p3_prop_6',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S37', duration: '2h',
      title: "Proportionnalité (6) : Ratios & Coeff. multiplicateur (BO 2026)",
      chapterId: 'produit-en-croix',
      exNums: [31, 32, 33, 34, 35, 36],
      attendus: "Résoudre un partage proportionnel (ratio) et utiliser le coefficient multiplicateur."
    },
    {
      id: 'p3_espace_2',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S38', duration: '2h',
      title: "Espace (2) : Cônes de révolution — Génératrice & Volume",
      chapterId: 'espace-volumes',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Calculer le volume d'un cône (exact/approché) et utiliser Pythagore pour la génératrice."
    },
    {
      id: 'p3_stats_3',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S39', duration: '2h',
      title: "Statistiques (3) : Médiane & Étendue",
      chapterId: 'statistiques',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Déterminer et interpréter la médiane et l'étendue d'une série statistique."
    },
    {
      id: 'p3_grand_1',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S40', duration: '2h',
      title: "Grandeurs (1) : Conversions de durées & Vitesse moyenne",
      chapterId: 'grandeurs-composees',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Convertir h/min/s en heures décimales et calculer une vitesse moyenne."
    },
    {
      id: 'p3_thales_1',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S41', duration: '2h',
      title: "Thalès (1) : Configuration & Égalité des rapports",
      chapterId: 'thales',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Reconnaître une configuration de Thalès et écrire l'égalité des rapports."
    },
    {
      id: 'p3_scratch_2',
      period: 3, periodLabel: 'Période 3 — Janvier → Mars (Vacances de mars)',
      code: 'S42', duration: '2h',
      title: "Scratch (2) : Variables compteurs & Polygones (BO 2026)",
      chapterId: 'pensee-informatique-scratch',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Manipuler une variable compteur dans une boucle et tracer/modifier un polygone."
    },
    /* ===================== PÉRIODE 4 — MARS → MAI (VACANCES DE MAI) ===================== */
    {
      id: 'p4_equations',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S43', duration: '2h',
      title: "Équations du 1er degré & Mises en équation",
      chapterId: 'calcul-litteral-equations',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Résoudre ax + b = c et ax + b = cx + d, puis mettre un problème en équation."
    },
    {
      id: 'p4_puiss_3',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S44', duration: '2h',
      title: "Puissances (3) : Notation scientifique",
      chapterId: 'puissances',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Écrire, comparer et encadrer des grands et petits nombres en notation scientifique."
    },
    {
      id: 'p4_thales_2',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S45', duration: '2h',
      title: "Thalès (2) : Calculer une longueur (Triangles emboîtés)",
      chapterId: 'thales',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Calculer une longueur manquante avec le théorème de Thalès."
    },
    {
      id: 'p4_fractions_4',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S46', duration: '2h',
      title: "Fractions (4) : Priorités opératoires & Défis",
      chapterId: 'fractions',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Enchaîner les 4 opérations sur les fractions dans des calculs et problèmes."
    },
    {
      id: 'p4_espace_3',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S47', duration: '2h',
      title: "Espace (3) : Conversions de volumes & Capacités (L)",
      chapterId: 'espace-volumes',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Convertir m³, dm³, cm³, L, cL, mL et calculer des volumes de solides composés."
    },
    {
      id: 'p4_grand_2',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S48', duration: '2h',
      title: "Grandeurs (2) : Calculer une distance ou une durée",
      chapterId: 'grandeurs-composees',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Utiliser d = v × t et t = d ÷ v dans des trajets concrets."
    },
    {
      id: 'p4_probas_3',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S49', duration: '2h',
      title: "Probabilités (3) : Notations ensemblistes (∩, ∪, ∅ — BO 2026)",
      chapterId: 'probabilites',
      exNums: [25, 26, 27, 28, 29, 30],
      attendus: "Utiliser Ω, A ∩ B, A ∪ B, ∅ et complémentaire pour calculer des probabilités."
    },
    {
      id: 'p4_rotations',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S50', duration: '2h',
      title: "Rotations : Angles, Quadrillage & Centre",
      chapterId: 'transformations',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Construire ou reconnaître l'image d'une figure par rotation."
    },
    {
      id: 'p4_prop_7',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S51', duration: '2h',
      title: "Proportionnalité (7) : Physique-Chimie, Échelles & Défis",
      chapterId: 'produit-en-croix',
      exNums: [37, 38, 39, 40, 41, 42],
      attendus: "Appliquer la proportionnalité aux échelles, loi d'Ohm, masse volumique et débits."
    },
    {
      id: 'p4_cosinus_1',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S52', duration: '2h',
      title: "Cosinus (1) : Vocabulaire, Formule & Calculatrice",
      chapterId: 'cosinus',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Identifier côté adjacent et hypoténuse, écrire la formule du cosinus."
    },
    {
      id: 'p4_fonctions_1',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S53', duration: '2h',
      title: "Fonctions (1) : Tableaux de valeurs & Formules (BO 2026)",
      chapterId: 'notion-fonction',
      exNums: [1, 2, 3, 4, 5, 6],
      attendus: "Traduire la dépendance de deux grandeurs par un tableau de valeurs et une formule."
    },
    {
      id: 'p4_stats_4',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S54', duration: '2h',
      title: "Statistiques (4) : Comparer deux séries, Tableur & Brevet",
      chapterId: 'statistiques',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Comparer deux séries statistiques et utiliser les formules du tableur."
    },
    {
      id: 'p4_espace_4',
      period: 4, periodLabel: 'Période 4 — Mars → Mai (Vacances de mai)',
      code: 'S55', duration: '2h',
      title: "Espace (4) : Patrons de pyramides & de cônes (BO 2026)",
      chapterId: 'espace-volumes',
      exNums: [25, 26, 27, 28, 29, 30],
      attendus: "Mettre en relation perspective cavalière et patron (Pythagore et angle du cône)."
    },
    /* ===================== PÉRIODE 5 — MAI → JUILLET (HIVER AUSTRAL) ===================== */
    {
      id: 'p5_cosinus_2',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S56', duration: '2h',
      title: "Cosinus (2) : Calculer une longueur (Adjacent / Hypoténuse)",
      chapterId: 'cosinus',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Calculer une longueur dans un triangle rectangle à l'aide du cosinus."
    },
    {
      id: 'p5_grand_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S57', duration: '2h',
      title: "Grandeurs (3) : Conversions km/h ↔ m/s & Graphiques",
      chapterId: 'grandeurs-composees',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Convertir km/h en m/s et lire un graphique distance-temps."
    },
    {
      id: 'p5_puiss_4',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S58', duration: '2h',
      title: "Puissances (4) : Calculs scientifiques, Sciences & Défis",
      chapterId: 'puissances',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Multiplier/diviser en notation scientifique (astronomie, stockage, solaire)."
    },
    {
      id: 'p5_thales_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S59', duration: '2h',
      title: "Thalès (3) : Agrandissement, Réduction & Parallélisme",
      chapterId: 'thales',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Utiliser un rapport k et tester le parallélisme de deux droites."
    },
    {
      id: 'p5_probas_4',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S60', duration: '2h',
      title: "Probabilités (4) : Fréquences, Simulations & Comparaison",
      chapterId: 'probabilites',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Observer la stabilisation des fréquences (loi des grands nombres) et comparer des jeux."
    },
    {
      id: 'p5_transf_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S61', duration: '2h',
      title: "Transformations : Propriétés de conservation & Rédaction",
      chapterId: 'transformations',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Utiliser la conservation des longueurs, angles, parallélisme et aires."
    },
    {
      id: 'p5_fonctions_2',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S62', duration: '2h',
      title: "Fonctions (2) : Lecture graphique & Situations concrètes",
      chapterId: 'notion-fonction',
      exNums: [7, 8, 9, 10, 11, 12],
      attendus: "Lire et interpréter un graphique (abscisses, ordonnées, proportionnalité)."
    },
    {
      id: 'p5_espace_5',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S63', duration: '2h',
      title: "Espace (5) : Sections, Agrandissement (k³) & Repérage 3D",
      chapterId: 'espace-volumes',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Calculer l'effet d'un rapport k sur les volumes (k³) et se repérer dans un pavé droit."
    },
    {
      id: 'p5_cosinus_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S64', duration: '2h',
      title: "Cosinus (3) : Calculer un angle aigu (arccos)",
      chapterId: 'cosinus',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Déterminer la mesure d'un angle aigu avec arccos et résoudre des problèmes."
    },
    {
      id: 'p5_probas_5',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S65', duration: '2h',
      title: "Probabilités (5) : Expériences à 2 épreuves (Arbres/Tableaux)",
      chapterId: 'probabilites',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Dénombrer par arbre ou tableau à double entrée (avec ou sans remise)."
    },
    {
      id: 'p5_grand_4',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S66', duration: '2h',
      title: "Grandeurs (4) : Débit, Énergie, Masse volumique & Défis",
      chapterId: 'grandeurs-composees',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Manipuler les grandeurs quotients et produits (kWh, L/min, g/cm³, hab/km²)."
    },
    {
      id: 'p5_transf_4',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S67', duration: '2h',
      title: "Frises, Rosaces, Pavages & Défis Brevet",
      chapterId: 'transformations',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Analyser frises, rosaces et pavages d'Escher (translation et rotation)."
    },
    {
      id: 'p5_thales_4',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S68', duration: '2h',
      title: "Thalès (4) : Problèmes concrets, Ombres & Défis Brevet",
      chapterId: 'thales',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Résoudre des tâches complexes (ombres, visées, Pythagore + Thalès)."
    },
    {
      id: 'p5_cosinus_4',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S69', duration: '2h',
      title: "Cosinus (4) : Problèmes concrets & Synthèse Brevet",
      chapterId: 'cosinus',
      exNums: [19, 20, 21, 22, 23, 24],
      attendus: "Enchaîner Cosinus et Pythagore dans des situations complexes type Brevet."
    },
    {
      id: 'p5_litt_5',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S70', duration: '2h',
      title: "Calcul littéral (5) : Formules (2n/2n+1), Preuves, Contre-exemple & Tableur",
      chapterId: 'calcul-litteral-equations',
      exNums: [25, 26, 27, 28, 29, 30],
      attendus: "Produire des formules (2n, 2n+1, allumettes, carré bordé), invalider par contre-exemple et conjecturer au tableur (BO 2026)."
    },
    {
      id: 'p5_arith_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S71', duration: '2h',
      title: "Arithmétique (3) : Carrelage (PGCD), PPCM & Preuves de divisibilité",
      chapterId: 'arithmetique',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Résoudre des problèmes Brevet (carrelage, phares, fractions irréductibles) et prouver une divisibilité par le calcul littéral."
    },
    {
      id: 'p5_fonc_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S72', duration: '2h',
      title: "Fonctions (3) : Notation f(x), Antécédents & Modélisation Brevet",
      chapterId: 'notion-fonction',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Calculer images et antécédents, lire plusieurs antécédents sur un graphique et modéliser une situation concrète."
    },
    {
      id: 'p5_scratch_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S73', duration: '2h',
      title: "Scratch (3) : Conditions (et/ou), Boucle « répéter jusqu’à » & Brevet",
      chapterId: 'pensee-informatique-scratch',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Maîtriser les conditions composées, les boucles conditionnelles, le lien Scratch ↔ calcul littéral et les simulations."
    },
    {
      id: 'p5_tregaux_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S74', duration: '2h',
      title: "Triangles égaux (3) : Piège CCA, Cerf-volant, Rectangles & Brevet",
      chapterId: 'triangles-egaux',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Distinguer CAC et CCA, mobiliser les cas d'égalité avec Pythagore et les éléments homologues (périmètres et angles)."
    },
    {
      id: 'p5_milieux_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S75', duration: '2h',
      title: "Milieux & Cercle (3) : Trapèze, Centre à l’équerre & Points cocycliques",
      chapterId: 'milieux-cercle-circonscrit',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Enchaîner droite des milieux, cercle circonscrit, Pythagore et démonstrations type Brevet."
    },
    {
      id: 'p5_barres_3',
      period: 5, periodLabel: 'Période 5 — Mai → Juillet (Hiver austral)',
      code: 'S76', duration: '2h',
      title: "Modèles en barres (3) : Fractions, Pourcentages inverses, ax+b = cx+d & Brevet",
      chapterId: 'modeles-en-barres',
      exNums: [13, 14, 15, 16, 17, 18],
      attendus: "Résoudre par les barres des problèmes inverses (fractions, soldes), des transferts, des ratios à 3 parts et des équations."
    }
  ]);
})();
