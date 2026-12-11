/* ==========================================================================
 * CARTES MENTALES SVG, FLASHCARDS 3D & PYRAMIDES DE CALCUL — 4e (v135)
 * Module partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 19 Cartes Mentales SVG radiales + impression A4 paysage
 *   2. 76 Flashcards de cours / théorèmes / pièges (4 par chapitre)
 *   3. Générateur de Pyramides de Calcul (Relatifs, Fractions & Littéral)
 * ========================================================================== */

const MINDMAPS_4E = {
  'produit-en-croix': {
    title: 'Proportionnalité',
    sub: 'Ch. 1 • Pourcentages & Ratios',
    rules: ['Produit en croix : d = (b × c) ÷ a', 'Augmenter de +p % → × (1 + p/100)', 'Réduire de −p % → × (1 − p/100)'],
    method: ['Repérer la diagonale complète', 'Multiplier la diagonale, diviser par le 3e', 'Ratio a : b → partager en (a + b) parts'],
    example: ['3 cahiers = 12 € → 5 cahiers ?', 'x = (12 × 5) ÷ 3 = 20 €', 'Solde −20 % sur 50 € → 50 × 0,8 = 40 €'],
    traps: ['Ne pas multiplier deux nombres en ligne', '−20 % puis +20 % ≠ prix de départ !', 'Vérifier si le graphique passe par (0 ; 0)']
  },
  'pythagore': {
    title: 'Théorème de Pythagore',
    sub: 'Ch. 2 • Triangles rectangles',
    rules: ['Hypoténuse² = Côté1² + Côté2²', 'Carrés parfaits : 1² à 15² (225)', 'Réciproque : si BC² = AB² + AC² → rect.'],
    method: ['1. Citer « triangle rectangle en … »', '2. Écrire l’égalité avec les lettres', '3. Addition (+) pour hyp., (−) pour côté'],
    example: ['AB = 3, AC = 4 (rect. en A)', 'BC² = 3² + 4² = 9 + 16 = 25', 'BC = √25 = 5 cm'],
    traps: ['Oublier la racine carrée √ à la fin !', 'Confondre + et − (côté < hypoténuse)', 'Dans la réciproque, calculer séparément !']
  },
  'nombres-relatifs': {
    title: 'Nombres relatifs',
    sub: 'Ch. 3 • + − × ÷ & Priorités',
    rules: ['Mêmes signes (× ou ÷) → POSITIF (+)', 'Signes contraires (× ou ÷) → NÉGATIF (−)', 'Soustraire b = ajouter l’opposé (−b)'],
    method: ['1. Parenthèses d’abord', '2. Multiplications et divisions', '3. Additions et soustractions'],
    example: ['(−3) × (−5) = +15', '4 − (−6) = 4 + 6 = 10', '−2 + 3 × (−4) = −2 + (−12) = −14'],
    traps: ['(−5)² = +25 mais −5² = −25 !', 'Ne pas appliquer la règle des signes à +', 'Compter les facteurs négatifs (pair = +)']
  },
  'fractions': {
    title: 'Fractions (4e)',
    sub: 'Ch. 4 • + − × ÷ & Inverse',
    rules: ['+ / − : même dénominateur obligatoire', '× : (a/b) × (c/d) = (a×c)/(b×d)', '÷ : multiplier par l’inverse (d/c)'],
    method: ['Mettre au même dénominateur pour + / −', 'Simplifier AVANT de multiplier si possible', 'Toujours rendre la fraction irréductible'],
    example: ['1/2 + 1/6 = 3/6 + 1/6 = 4/6 = 2/3', '3/4 × 2/5 = 6/20 = 3/10', '2/3 ÷ 5/7 = 2/3 × 7/5 = 14/15'],
    traps: ['JAMAIS additionner les dénominateurs !', 'Inverser la 2e fraction, pas la 1re', 'Penser à la priorité de × et ÷ sur + et −']
  },
  'calcul-litteral-equations': {
    title: 'Littéral & Équations',
    sub: 'Ch. 5 • Développer, Factoriser, x',
    rules: ['Distributivité : k(a + b) = ka + kb', 'Factorisation : ka + kb = k(a + b)', 'Équation : même opération des 2 côtés'],
    method: ['Regrouper par familles (x², x, nombres)', 'Isoler les x à gauche, nombres à droite', 'Vérifier la solution en remplaçant x'],
    example: ['−3(x − 4) = −3x + 12', '5x + 5 = 5(x + 1)', '3x + 2 = 14 ⇒ 3x = 12 ⇒ x = 4'],
    traps: ['3x + 2x = 5x (et PAS 5x² !)', 'Oublier le « + 1 » dans 5x + 5 = 5(x+1)', 'Attention au signe − devant parenthèse']
  },
  'puissances': {
    title: 'Puissances & 10ⁿ',
    sub: 'Ch. 6 • Préfixes & Scientifique',
    rules: ['10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ  |  10ᵃ ÷ 10ᵇ = 10ᵃ⁻ᵇ', '(10ᵃ)ᵇ = 10ᵃˣᵇ  |  10⁰ = 1', 'Scientifique : a × 10ⁿ avec 1 ≤ a < 10'],
    method: ['Compter le décalage de virgule', 'Grand nombre (> 1) → exposant positif', 'Petit nombre (0,00…) → exposant négatif'],
    example: ['45 000 = 4,5 × 10⁴', '0,0072 = 7,2 × 10⁻³', 'kilo = 10³ • Méga = 10⁶ • milli = 10⁻³'],
    traps: ['45 × 10³ n’est PAS scientifique (45 ≥ 10)', '10⁻³ = 0,001 (POSITIF, jamais négatif !)', 'Ne pas confondre 2³ (= 8) et 2 × 3 (= 6)']
  },
  'thales': {
    title: 'Théorème de Thalès',
    sub: 'Ch. 7 • Triangles emboîtés',
    rules: ['Condition clé : droites (MN) // (BC)', 'AM / AB = AN / AC = MN / BC', 'Rapports égaux = proportionnalité'],
    method: ['1. Citer points alignés + parallèles', '2. Écrire Petit côté / Grand côté', '3. Utiliser le produit en croix'],
    example: ['AM = 3, AB = 9, BC = 12', '3 / 9 = MN / 12', 'MN = (3 × 12) ÷ 9 = 4 cm'],
    traps: ['Toujours partir du SOMMET COMMUN A !', 'Jamais AM / MB (c’est AM / AB !)', 'Ne pas inverser un des trois rapports']
  },
  'statistiques': {
    title: 'Statistiques',
    sub: 'Ch. 8 • Moyenne, Médiane, Étendue',
    rules: ['Moyenne = Somme des valeurs ÷ Effectif', 'Médiane = valeur centrale (50 % / 50 %)', 'Étendue = Valeur Max − Valeur Min'],
    method: ['Moyenne pondérée : Σ(valeur × effectif) ÷ N', 'Médiane : TOUJOURS ranger par ordre croissant', 'Si N pair : moyenne des 2 valeurs centrales'],
    example: ['Série rangée : 6 ; 9 ; 12 ; 15 ; 18', 'Moyenne = 60 ÷ 5 = 12 • Médiane = 12', 'Étendue = 18 − 6 = 12'],
    traps: ['Oublier de trier avant la médiane !', 'Diviser par le nb de colonnes au lieu de N', 'Vérifier : Min ≤ Moyenne ≤ Max']
  },
  'probabilites': {
    title: 'Probabilités',
    sub: 'Ch. 9 • Hasard & Ensembles',
    rules: ['0 ≤ P(A) ≤ 1 (0 = impossible, 1 = certain)', 'Équiprobabilité : P(A) = cas fav. ÷ total', 'Contraire : P(non A) = 1 − P(A)'],
    method: ['Lister toutes les issues possibles', 'A ∩ B = dans A ET B • A ∪ B = A OU B', 'Plus on répète, plus f se rapproche de P'],
    example: ['Sac : 3 rouges + 5 bleues (8 total)', 'P(Rouge) = 3/8 = 0,375', 'P(non Rouge) = 1 − 3/8 = 5/8'],
    traps: ['Une probabilité ne dépasse JAMAIS 1 !', 'Diviser par le total, pas par les autres', 'Oublier de simplifier la fraction finale']
  },
  'espace-volumes': {
    title: 'Espace & Volumes',
    sub: 'Ch. 10 • Pyramides, Cônes & k³',
    rules: ['V(pyramide / cône) = (Aire base × h) ÷ 3', '1 L = 1 dm³  |  1 m³ = 1 000 L', 'Agrandissement ×k : Aire ×k², Vol. ×k³'],
    method: ['1. Calculer l’aire de la base (carré/disque)', '2. Multiplier par la hauteur h', '3. Diviser par 3 (solide pointu)'],
    example: ['Pyramide base carrée 4 cm, h = 6 cm', 'Aire = 16 cm² ⇒ V = (16 × 6) ÷ 3 = 32 cm³', 'Si k = 2 : V’ = 32 × 2³ = 256 cm³'],
    traps: ['Oublier le « ÷ 3 » pour pyramide/cône !', 'Confondre rayon r et diamètre D (πr²)', 'Multiplier le volume par k au lieu de k³']
  },
  'cosinus': {
    title: 'Cosinus d’un angle',
    sub: 'Ch. 11 • Trigonométrie (CAH)',
    rules: ['cos(angle) = Côté Adjacent ÷ Hypoténuse', 'Toujours : 0 < cos(angle aigu) < 1', 'Trouver l’angle : touche arccos / cos⁻¹'],
    method: ['1. Repérer l’hypoténuse et l’adjacent', '2. Écrire cos(B̂) = Adj / Hyp', '3. Produit en croix ou arccos(Adj/Hyp)'],
    example: ['AB = 6 (adj.), BC = 10 (hyp.)', 'cos(B̂) = 6/10 = 0,6', 'B̂ = arccos(0,6) ≈ 53°'],
    traps: ['Vérifier le mode DEG (D) sur calculatrice !', 'Jamais Hypoténuse ÷ Adjacent (> 1)', 'Garder la valeur exacte avant d’arrondir']
  },
  'transformations': {
    title: 'Transformations',
    sub: 'Ch. 12 • Translation & Rotation',
    rules: ['Translation : glissement (direction, sens, L)', 'Rotation : centre O, angle α, sens ↻ / ↺', 'Conservent longueurs, angles et aires'],
    method: ['Translation : reproduire le même vecteur', 'Rotation : compas (rayon) + rapporteur (α)', 'Rosace à n pétales : angle = 360° ÷ n'],
    example: ['A(2 ; 3) translaté de (−4 ; +1)', 'A’(2 − 4 ; 3 + 1) = A’(−2 ; 4)', 'Rosace 6 pétales → rotation de 60°'],
    traps: ['Confondre sens horaire ↻ et antihoraire ↺', 'Oublier que les aires sont conservées', 'Se tromper de signe sur les déplacements']
  },
  'grandeurs-composees': {
    title: 'Vitesses & Grandeurs',
    sub: 'Ch. 13 • v = d ÷ t & Conversions',
    rules: ['v = d ÷ t  |  d = v × t  |  t = d ÷ v', '1 m/s = 3,6 km/h (×3,6 ou ÷3,6)', '15 min = 0,25 h • 30 min = 0,5 h'],
    method: ['Convertir les durées en heures décimales', 'Minutes ÷ 60 = partie décimale d’heure', 'Vérifier la cohérence des unités (km & h)'],
    example: ['80 km/h pendant 1 h 30 min :', '1 h 30 = 1,5 h (et pas 1,30 h !)', 'd = 80 × 1,5 = 120 km'],
    traps: ['1 h 30 min ≠ 1,30 h (1 h = 60 min !)', 'Mélanger km et m/s dans la même formule', 'Inverser d ÷ t et t ÷ d']
  },
  'arithmetique': {
    title: 'Arithmétique',
    sub: 'Ch. 14 • Premiers & Divisibilité',
    rules: ['Premier : exactement 2 diviseurs (1 et lui)', 'Premiers < 30 : 2,3,5,7,11,13,17,19,23,29', 'Division euclidienne : a = b × q + r (r < b)'],
    method: ['Critères : 2 (pair), 3 (somme), 5 (0/5), 9', 'Décomposer par divisions successives (2,3,5…)', 'PGCD = facteur commun pour simplifier'],
    example: ['60 = 2 × 30 = 2² × 3 × 5', '38 = 5 × 7 + 3 (Q = 7, R = 3)', '42/60 = (2×3×7)/(2²×3×5) = 7/10'],
    traps: ['1 n’est PAS premier (1 seul diviseur)', '2 est le seul nombre premier pair', 'S’arrêter à 36 = 4 × 9 (non premiers !)']
  },
  'triangles-egaux': {
    title: 'Triangles égaux',
    sub: 'Ch. 15 • Cas CCC, CAC, ACA',
    rules: ['Superposables = mêmes côtés & angles', '3 cas : CCC • CAC • ACA', 'Sommets et côtés correspondants = homologues'],
    method: ['1. Lister les égalités codées sur la figure', '2. Identifier le cas (CCC, CAC ou ACA)', '3. Conclure sur les autres mesures'],
    example: ['AB = DE, AC = DF et Â = D̂', 'Angle compris entre les 2 côtés → Cas CAC', 'Donc BC = EF et périmètres égaux'],
    traps: ['Le cas AAA (3 angles) est INSUFFISANT !', 'En CAC, l’angle doit être COMPRIS entre eux', 'Bien associer les sommets dans le bon ordre']
  },
  'notion-fonction': {
    title: 'Notion de fonction',
    sub: 'Ch. 16 • Image & Antécédent',
    rules: ['f : x ↦ f(x)  (x = antécédent, y = image)', 'Un nombre a UNE seule image par f', 'Proportionnalité ⇔ droite passant par (0;0)'],
    method: ['Image de a : remplacer x par a dans f(x)', 'Antécédent de b : résoudre f(x) = b', 'Graphique : x sur horizontal, f(x) vertical'],
    example: ['f(x) = 3x + 2 : image de 4 → f(4) = 14', 'Antécédent de 14 → 3x + 2 = 14 ⇒ x = 4', 'Tableau : ligne x en haut, f(x) en bas'],
    traps: ['Confondre image (y) et antécédent (x) !', 'Lire sur le mauvais axe du graphique', 'Penser qu’un nombre n’a qu’un antécédent']
  },
  'milieux-cercle-circonscrit': {
    title: 'Milieux & Cercle 90°',
    sub: 'Ch. 17 • Droite des milieux',
    rules: ['I, J milieux ⇒ (IJ) // (BC) et IJ = BC ÷ 2', 'Triangle rect. ⇒ inscrit dans cercle diam. hyp.', 'Médiane issue de l’angle droit = Hyp. ÷ 2'],
    method: ['Repérer 2 milieux codés sur un triangle', 'Cercle de diamètre [AB] + point C ⇒ rect. C', 'Centre du cercle = milieu de l’hypoténuse'],
    example: ['I, J milieux de [AB],[AC], BC = 12 cm', 'IJ = 12 ÷ 2 = 6 cm et (IJ) // (BC)', 'Hypoténuse 10 cm → Rayon = 5 cm'],
    traps: ['Confondre diamètre (BC) et rayon (BC÷2)', 'Oublier de prouver que les 2 points sont milieux', 'Citer le bon sommet de l’angle droit']
  },
  'pensee-informatique-scratch': {
    title: 'Scratch & Algorithmes',
    sub: 'Ch. 18 • Variables & Boucles',
    rules: ['Variable : boîte mémoire (mettre / ajouter)', 'Polygone à n côtés : tourner de 360° ÷ n', 'Test : si <condition> alors … sinon …'],
    method: ['Suivre le script ligne par ligne (tableau)', 'Distingué « mettre x à » et « ajouter à x »', 'Vérifier combien de tours fait la boucle'],
    example: ['Triangle équilatéral : répéter 3 fois', '[avancer de 100 ; tourner de 120°]', 'x = 4 → ajouter 3 → × 2 ⇒ x = 14'],
    traps: ['Tourner de 60° au lieu de 120° (triangle) !', 'Confondre « mettre x à 5 » et « ajouter 5 »', 'Oublier la valeur initiale de la variable']
  },
  'modeles-en-barres': {
    title: 'Modèles en barres',
    sub: 'Ch. 19 • Schémas de Singapour',
    rules: ['Tout = Somme des parts égales + reste', 'Comparaison : grande barre = petite + écart', 'Équation : 2 barres de même longueur'],
    method: ['1. Dessiner 1 bloc par inconnue x', '2. Retirer les blocs identiques des 2 côtés', '3. Partager le reste en parts égales'],
    example: ['Total 26 €, Léa a 4 € de plus que Tom :', '26 − 4 = 22 € → 1 part = 22 ÷ 2 = 11 €', 'Tom = 11 € et Léa = 15 € (11+15=26 ✓)'],
    traps: ['Ne pas dessiner les blocs x de même taille', 'Oublier de rajouter l’écart pour la grande part', 'Toujours vérifier la somme à la fin !']
  }
};

function buildChapterMindMapSvg(chId) {
  const m = MINDMAPS_4E[chId] || MINDMAPS_4E['produit-en-croix'];
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const drawBranch = (x, y, w, h, title, items, fill, stroke, hdrBg, anchorX, anchorY) => {
    const cx = 460, cy = 270;
    const midX = (cx + anchorX) / 2;
    const linesHtml = items.map((txt, idx) =>
      `<text x="${x + 12}" y="${y + 46 + idx * 24}" font-size="12.2" font-weight="700" fill="#1e293b">• ${esc(txt)}</text>`
    ).join('');
    return `
      <path d="M ${cx},${cy} C ${midX},${cy} ${midX},${anchorY} ${anchorX},${anchorY}" fill="none" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="${anchorX}" cy="${anchorY}" r="5" fill="${stroke}"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
      <rect x="${x}" y="${y}" width="${w}" height="28" rx="12" fill="${hdrBg}"/>
      <rect x="${x}" y="${y + 18}" width="${w}" height="10" fill="${hdrBg}"/>
      <text x="${x + 12}" y="${y + 19}" font-size="12.5" font-weight="900" fill="#ffffff">${esc(title)}</text>
      ${linesHtml}`;
  };

  return `<svg viewBox="0 0 920 540" width="100%" style="max-width:900px; height:auto; display:block; margin:0 auto; font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Carte mentale ${esc(m.title)}">
    <rect x="2" y="2" width="916" height="536" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
    ${drawBranch(18,  26,  330, 124, '📐 1. Règles & Formules clés', m.rules,   '#eff6ff', '#2563eb', '#2563eb', 348, 88)}
    ${drawBranch(572, 26,  330, 124, '🧭 2. Méthode pas-à-pas',      m.method,  '#f0fdf4', '#16a34a', '#16a34a', 572, 88)}
    ${drawBranch(18,  388, 330, 124, '✨ 3. Exemple type rédigé',     m.example, '#faf5ff', '#7c3aed', '#7c3aed', 348, 450)}
    ${drawBranch(572, 388, 330, 124, '⚠️ 4. Pièges à éviter',         m.traps,   '#fef2f2', '#dc2626', '#dc2626', 572, 450)}
    <!-- Nœud central -->
    <ellipse cx="460" cy="270" rx="126" ry="56" fill="#1e1b4b" stroke="#6366f1" stroke-width="4"/>
    <text x="460" y="264" text-anchor="middle" font-size="17" font-weight="900" fill="#ffffff">${esc(m.title)}</text>
    <text x="460" y="287" text-anchor="middle" font-size="11.5" font-weight="800" fill="#a5b4fc">${esc(m.sub)}</text>
  </svg>`;
}

function printChapterMindMapPdf(chId) {
  const m = MINDMAPS_4E[chId] || MINDMAPS_4E['produit-en-croix'];
  const svg = buildChapterMindMapSvg(chId);
  const css = `
    @page { size: A4 landscape; margin: 10mm; }
    body { font-family: Arial, sans-serif; margin: 0; color: #0f172a; }
    .mm-hdr { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 10px; }
    .mm-hdr h1 { margin: 0; font-size: 14pt; color: #1e3a8a; }
    .mm-foot { text-align: center; font-size: 8.5pt; color: #64748b; margin-top: 8px; }
  `;
  const body = `
    <div class="mm-hdr"><h1>🧠 Carte Mentale 4<sup>e</sup> — ${m.title}</h1><span>Collège Paul Hermann • ${m.sub}</span></div>
    ${svg}
    <div class="mm-foot">Fiche de synthèse visuelle — À relire la veille du contrôle !</div>`;
  const win = window.open('', '_blank', 'width=1040,height=740');
  if (!win) {
    const pa = document.getElementById('print-area');
    if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); }
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Carte Mentale — ${m.title}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ---------- 76 FLASHCARDS INTERACTIVES (4 PAR CHAPITRE — TOUS LES 19 CHAPITRES) ---------- */
const FLASHCARDS_4E = [
  { ch: 'produit-en-croix', q: 'Par quel nombre multiplie-t-on pour augmenter un prix de +20 % ?', a: 'On multiplie par <strong>1,20</strong> (1 + 20/100).' },
  { ch: 'produit-en-croix', q: 'Par quel nombre multiplie-t-on pour réduire un prix de −15 % ?', a: 'On multiplie par <strong>0,85</strong> (1 − 15/100).' },
  { ch: 'produit-en-croix', q: 'Comment reconnaître graphiquement une situation de proportionnalité ?', a: 'Les points sont <strong>alignés sur une droite qui passe par l’origine (0 ; 0)</strong>.' },
  { ch: 'produit-en-croix', q: 'Comment partager une somme dans le ratio 2 : 3 ?', a: 'On divise le total par <strong>2 + 3 = 5 parts</strong>, puis on donne 2 parts au 1er et 3 parts au 2e.' },

  { ch: 'pythagore', q: 'Énoncé du théorème de Pythagore dans ABC rectangle en A ?', a: '<strong>BC² = AB² + AC²</strong> (le carré de l’hypoténuse vaut la somme des carrés des deux autres côtés).' },
  { ch: 'pythagore', q: 'Quelle opération fait-on quand on cherche un côté de l’angle droit ?', a: 'Une <strong>soustraction</strong> : Côté² = Hypoténuse² − Autre côté².' },
  { ch: 'pythagore', q: 'Comment prouver qu’un triangle est rectangle connaissant ses 3 côtés ?', a: 'On calcule séparément <strong>(Plus grand côté)²</strong> et la <strong>somme des carrés des 2 autres</strong>. Si c’est égal → réciproque de Pythagore.' },
  { ch: 'pythagore', q: 'Que valent 11², 12², 13², 14² et 15² ?', a: '11² = <strong>121</strong> • 12² = <strong>144</strong> • 13² = <strong>169</strong> • 14² = <strong>196</strong> • 15² = <strong>225</strong>.' },

  { ch: 'nombres-relatifs', q: 'Règle des signes pour un produit ou un quotient de deux relatifs ?', a: '<strong>Mêmes signes → (+)</strong> • <strong>Signes contraires → (−)</strong>.' },
  { ch: 'nombres-relatifs', q: 'Quelle est la différence entre (−5)² et −5² ?', a: '<strong>(−5)² = (−5)×(−5) = +25</strong>, alors que <strong>−5² = −(5×5) = −25</strong> !' },
  { ch: 'nombres-relatifs', q: 'Comment soustraire un nombre négatif : ex. 4 − (−7) ?', a: 'Soustraire un nombre revient à <strong>ajouter son opposé</strong> : 4 − (−7) = 4 + 7 = <strong>11</strong>.' },
  { ch: 'nombres-relatifs', q: 'Comment trouver le signe d’un produit de plusieurs nombres relatifs ?', a: 'On compte les facteurs négatifs : nombre <strong>pair → POSITIF (+)</strong>, nombre <strong>impair → NÉGATIF (−)</strong>.' },

  { ch: 'fractions', q: 'Quelle condition est obligatoire pour additionner ou soustraire deux fractions ?', a: 'Elles doivent avoir le <strong>même dénominateur</strong> (on ne les additionne jamais entre eux !).' },
  { ch: 'fractions', q: 'Comment diviser par une fraction : (a/b) ÷ (c/d) ?', a: 'Diviser revient à <strong>multiplier par l’inverse</strong> : (a/b) × (d/c).' },
  { ch: 'fractions', q: 'Quel est l’inverse de 3/7 ? Et l’inverse de 5 ?', a: 'L’inverse de 3/7 est <strong>7/3</strong>. L’inverse de 5 (= 5/1) est <strong>1/5</strong>.' },
  { ch: 'fractions', q: 'Comment calculer les 3/4 de 80 € ?', a: 'On multiplie : (3/4) × 80 = (80 ÷ 4) × 3 = 20 × 3 = <strong>60 €</strong>.' },

  { ch: 'calcul-litteral-equations', q: 'Quelle est la formule de simple distributivité ?', a: '<strong>k(a + b) = ka + kb</strong> et <strong>k(a − b) = ka − kb</strong>.' },
  { ch: 'calcul-litteral-equations', q: 'Pourquoi 3x + 5x vaut 8x et PAS 8x² ?', a: 'En addition on additionne les coefficients de la même famille (8x). C’est en <strong>multiplication</strong> que 3x × 5x = 15x².' },
  { ch: 'calcul-litteral-equations', q: 'Piège classique : comment factoriser 6x + 6 ?', a: '6x + 6 = 6×x + 6×1 = <strong>6(x + 1)</strong> (ne jamais oublier le « + 1 » !).' },
  { ch: 'calcul-litteral-equations', q: 'Comment vérifier qu’un nombre est bien solution d’une équation ?', a: 'On <strong>remplace x</strong> séparément dans le membre de gauche et celui de droite : on doit trouver la même valeur.' },

  { ch: 'puissances', q: 'Règles de calcul sur les puissances de 10 : ×, ÷ et puissance de puissance ?', a: '10ᵃ × 10ᵇ = <strong>10ᵃ⁺ᵇ</strong> • 10ᵃ ÷ 10ᵇ = <strong>10ᵃ⁻ᵇ</strong> • (10ᵃ)ᵇ = <strong>10ᵃˣᵇ</strong>.' },
  { ch: 'puissances', q: 'Que vaut 10⁰ ? Et 10⁻³ ?', a: '<strong>10⁰ = 1</strong> et <strong>10⁻³ = 0,001</strong> (positif, 3 chiffres après la virgule).' },
  { ch: 'puissances', q: 'Qu’est-ce que la notation scientifique d’un nombre ?', a: 'Écriture <strong>a × 10ⁿ</strong> avec <strong>1 ≤ a < 10</strong> (un seul chiffre non nul avant la virgule).' },
  { ch: 'puissances', q: 'À quelles puissances de 10 correspondent kilo, Méga, Giga, milli, micro, nano ?', a: 'k = <strong>10³</strong>, M = <strong>10⁶</strong>, G = <strong>10⁹</strong>, m = <strong>10⁻³</strong>, µ = <strong>10⁻⁶</strong>, n = <strong>10⁻⁹</strong>.' },

  { ch: 'thales', q: 'Quelles sont les conditions indispensables pour appliquer Thalès ?', a: 'Deux droites sécantes en A (points alignés A, M, B et A, N, C) et <strong>deux droites parallèles (MN) // (BC)</strong>.' },
  { ch: 'thales', q: 'Écris l’égalité des 3 rapports de Thalès dans ABC avec (MN) // (BC).', a: '<strong>AM / AB = AN / AC = MN / BC</strong> (Petit triangle en haut, Grand en bas).' },
  { ch: 'thales', q: 'Quel piège faut-il éviter au dénominateur des rapports de Thalès ?', a: 'Toujours partir du sommet commun A : on écrit <strong>AM / AB</strong> et JAMAIS AM / MB !' },
  { ch: 'thales', q: 'Si AM/AB = 1/3 et BC = 15 cm, combien vaut MN ?', a: 'MN = 15 × (1/3) = <strong>5 cm</strong>.' },

  { ch: 'statistiques', q: 'Quelle est la formule de l’étendue d’une série statistique ?', a: '<strong>Étendue = Valeur maximale − Valeur minimale</strong> (mesure la dispersion).' },
  { ch: 'statistiques', q: 'Quelle étape est obligatoire AVANT de chercher la médiane ?', a: '<strong>Ranger toutes les valeurs dans l’ordre croissant !</strong>' },
  { ch: 'statistiques', q: 'Comment trouver la médiane si l’effectif total N est pair (ex : 6 valeurs) ?', a: 'On fait la <strong>moyenne des deux valeurs centrales</strong> (ici la 3e et la 4e valeur).' },
  { ch: 'statistiques', q: 'Comment calcule-t-on une moyenne pondérée dans un tableau d’effectifs ?', a: 'Somme des <strong>(valeur × effectif)</strong> divisée par l’<strong>effectif total</strong>.' },

  { ch: 'probabilites', q: 'Entre quels nombres est toujours comprise une probabilité ?', a: 'Entre <strong>0</strong> (événement impossible) et <strong>1</strong> (événement certain).' },
  { ch: 'probabilites', q: 'Si P(A) = 0,35, combien vaut la probabilité de l’événement contraire non-A ?', a: 'P(non A) = 1 − 0,35 = <strong>0,65</strong>.' },
  { ch: 'probabilites', q: 'Que signifient A ∩ B et A ∪ B ?', a: '<strong>A ∩ B</strong> = issues dans A <strong>ET</strong> B (intersection) • <strong>A ∪ B</strong> = dans A <strong>OU</strong> B (réunion).' },
  { ch: 'probabilites', q: 'Que se passe-t-il quand on répète une expérience un très grand nombre de fois ?', a: 'La <strong>fréquence observée se stabilise</strong> autour de la probabilité théorique.' },

  { ch: 'espace-volumes', q: 'Formule du volume d’une pyramide ou d’un cône de révolution ?', a: '<strong>V = (Aire de la base × hauteur) ÷ 3</strong>.' },
  { ch: 'espace-volumes', q: 'Combien de litres contiennent 1 dm³ et 1 m³ ?', a: '<strong>1 dm³ = 1 L</strong> et <strong>1 m³ = 1 000 L</strong>.' },
  { ch: 'espace-volumes', q: 'Si on agrandit un solide par un facteur k = 3, par combien son volume est-il multiplié ?', a: 'Par <strong>k³ = 3³ = 27</strong> (les aires sont multipliées par k² = 9).' },
  { ch: 'espace-volumes', q: 'Quelle est l’aire de la base d’un cône de rayon r ?', a: 'C’est un disque : <strong>Aire = π × r²</strong> (attention à ne pas confondre rayon et diamètre !).' },

  { ch: 'cosinus', q: 'Formule du cosinus d’un angle aigu dans un triangle rectangle ?', a: '<strong>cos(angle) = Côté Adjacent ÷ Hypoténuse</strong> (CAH).' },
  { ch: 'cosinus', q: 'Quelle touche de la calculatrice permet de retrouver un angle connaissant son cosinus ?', a: '<strong>arccos</strong> (ou cos⁻¹) via SECONDE/2nde + cos (en mode <strong>DEG</strong> !).' },
  { ch: 'cosinus', q: 'Le cosinus d’un angle aigu peut-il valoir 1,2 ?', a: '<strong>Non, jamais !</strong> Le côté adjacent est toujours plus petit que l’hypoténuse, donc 0 < cos < 1.' },
  { ch: 'cosinus', q: 'Que vaut cos(60°) ?', a: '<strong>cos(60°) = 0,5</strong> (1/2) — très utile pour vérifier le mode Degrés de la calculatrice !' },

  { ch: 'transformations', q: 'Quels 3 éléments caractérisent une translation ?', a: 'Une <strong>direction</strong>, un <strong>sens</strong> et une <strong>longueur</strong> (flèche / vecteur).' },
  { ch: 'transformations', q: 'Quels 3 éléments caractérisent une rotation ?', a: 'Un <strong>centre</strong>, un <strong>angle</strong> et un <strong>sens</strong> (horaire ↻ ou antihoraire ↺).' },
  { ch: 'transformations', q: 'Quelles grandeurs sont conservées par une translation ou une rotation ?', a: 'Elles conservent les <strong>longueurs, les angles, le parallélisme et les aires</strong>.' },
  { ch: 'transformations', q: 'Quel est l’angle de rotation élémentaire d’une rosace régulière à 8 pétales ?', a: '360° ÷ 8 = <strong>45°</strong>.' },

  { ch: 'grandeurs-composees', q: 'Quelles sont les 3 formules reliant vitesse v, distance d et durée t ?', a: '<strong>v = d ÷ t</strong> • <strong>d = v × t</strong> • <strong>t = d ÷ v</strong>.' },
  { ch: 'grandeurs-composees', q: 'Comment convertir 1 h 45 min en heures décimales ?', a: '45 ÷ 60 = 0,75, donc 1 h 45 min = <strong>1,75 h</strong> (jamais 1,45 h !).' },
  { ch: 'grandeurs-composees', q: 'Comment passer de m/s en km/h ?', a: 'On <strong>multiplie par 3,6</strong> (ex : 10 m/s = 36 km/h ; 25 m/s = 90 km/h).' },
  { ch: 'grandeurs-composees', q: 'Comment passer de km/h en m/s ?', a: 'On <strong>divise par 3,6</strong> (ex : 72 km/h = 20 m/s).' },

  { ch: 'arithmetique', q: 'Quelle est la définition d’un nombre premier ?', a: 'Un entier qui possède <strong>exactement deux diviseurs distincts : 1 et lui-même</strong> (donc 1 n’est pas premier !).' },
  { ch: 'arithmetique', q: 'Cite les 10 premiers nombres premiers.', a: '<strong>2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29</strong>.' },
  { ch: 'arithmetique', q: 'Écris l’égalité de la division euclidienne de a par b (quotient q, reste r).', a: '<strong>a = b × q + r</strong> avec <strong>0 ≤ r < b</strong>.' },
  { ch: 'arithmetique', q: 'Décomposition en facteurs premiers de 60 ?', a: '60 = 2 × 2 × 3 × 5 = <strong>2² × 3 × 5</strong>.' },

  { ch: 'triangles-egaux', q: 'Quels sont les 3 cas d’égalité permettant de prouver que deux triangles sont égaux ?', a: '<strong>CCC</strong> (3 côtés), <strong>CAC</strong> (2 côtés + angle compris), <strong>ACA</strong> (1 côté + 2 angles adjacents).' },
  { ch: 'triangles-egaux', q: 'Deux triangles ayant les mêmes 3 angles (cas AAA) sont-ils forcément égaux ?', a: '<strong>Non !</strong> Ils ont la même forme (semblables) mais l’un peut être un agrandissement de l’autre.' },
  { ch: 'triangles-egaux', q: 'Que signifie « côtés homologues » dans deux triangles égaux ?', a: 'Ce sont les côtés qui se <strong>superposent</strong> lorsqu’on pose un triangle sur l’autre (ils ont la même longueur).' },
  { ch: 'triangles-egaux', q: 'Si deux triangles sont égaux, que dire de leurs aires et périmètres ?', a: 'Ils ont exactement le <strong>même périmètre</strong> et la <strong>même aire</strong>.' },

  { ch: 'notion-fonction', q: 'Dans f(3) = 11, quel est l’antécédent et quelle est l’image ?', a: '<strong>11</strong> est l’image de 3 par f • <strong>3</strong> est un antécédent de 11 par f.' },
  { ch: 'notion-fonction', q: 'Comment calculer l’image de 5 par f(x) = 2x − 3 ?', a: 'On remplace x par 5 : f(5) = 2×5 − 3 = <strong>7</strong>.' },
  { ch: 'notion-fonction', q: 'Comment trouver l’antécédent de 11 par f(x) = 2x − 3 ?', a: 'On résout l’équation 2x − 3 = 11 ⇒ 2x = 14 ⇒ <strong>x = 7</strong>.' },
  { ch: 'notion-fonction', q: 'Sur un graphique de fonction, sur quel axe lit-on les antécédents et les images ?', a: 'Antécédents (x) sur l’axe <strong>horizontal (abscisses)</strong> • Images f(x) sur l’axe <strong>vertical (ordonnées)</strong>.' },

  { ch: 'milieux-cercle-circonscrit', q: 'Dans ABC, si I est milieu de [AB] et J milieu de [AC], que peut-on conclure ?', a: '<strong>(IJ) // (BC)</strong> et <strong>IJ = BC ÷ 2</strong> (théorème de la droite des milieux).' },
  { ch: 'milieux-cercle-circonscrit', q: 'Où se trouve le centre du cercle circonscrit à un triangle rectangle ?', a: 'Au <strong>milieu de l’hypoténuse</strong> (et le rayon vaut Hypoténuse ÷ 2).' },
  { ch: 'milieux-cercle-circonscrit', q: 'Si M appartient au cercle de diamètre [EF] (M ≠ E, F), quelle est la nature du triangle EMF ?', a: 'Le triangle EMF est <strong>rectangle en M</strong> (angle droit de 90°).' },
  { ch: 'milieux-cercle-circonscrit', q: 'Quelle est la longueur de la médiane issue de l’angle droit dans un triangle rectangle ?', a: 'Elle vaut la <strong>moitié de l’hypoténuse</strong>.' },

  { ch: 'pensee-informatique-scratch', q: 'De quel angle le lutin Scratch doit-il tourner pour tracer un polygone régulier à n côtés ?', a: 'De <strong>360° ÷ n</strong> (ex : triangle = 120°, carré = 90°, hexagone = 60°).' },
  { ch: 'pensee-informatique-scratch', q: 'Différence entre « mettre x à 5 » et « ajouter 5 à x » dans Scratch ?', a: '« mettre » <strong>remplace</strong> la valeur par 5 ; « ajouter » <strong>additionne</strong> 5 à la valeur précédente.' },
  { ch: 'pensee-informatique-scratch', q: 'Comment fonctionne un bloc « si <condition> alors A sinon B » ?', a: 'Si la condition est <strong>Vraie</strong>, il exécute A ; si elle est <strong>Fausse</strong>, il exécute B.' },
  { ch: 'pensee-informatique-scratch', q: 'Combien de fois avance le lutin dans « répéter 4 fois [ répéter 3 fois [ avancer ] ] » ?', a: '4 × 3 = <strong>12 fois</strong> (boucles imbriquées).' },

  { ch: 'modeles-en-barres', q: 'Total = 30 €, une barre vaut 6 € de plus que l’autre. Comment trouver la petite part ?', a: 'On retire l’écart (30 − 6 = 24), puis on partage en 2 parts égales : 24 ÷ 2 = <strong>12 €</strong> (grande = 18 €).' },
  { ch: 'modeles-en-barres', q: 'Si 3/5 d’une barre valent 24 €, combien vaut la barre complète ?', a: '1 part (1/5) = 24 ÷ 3 = 8 €, donc la barre entière (5 parts) = 5 × 8 = <strong>40 €</strong>.' },
  { ch: 'modeles-en-barres', q: 'Comment résoudre 5x + 4 = 2x + 22 avec des barres ?', a: 'On retire 2x des deux barres (reste 3x + 4 = 22), puis on retire 4 (3x = 18), puis ÷ 3 → <strong>x = 6</strong>.' },
  { ch: 'modeles-en-barres', q: 'Un article soldé à −20 % coûte 80 €. Combien de parts de 20 % représentent 80 € ?', a: '<strong>4 parts sur 5</strong> (80 %) → 1 part = 20 € → prix initial (5 parts) = <strong>100 €</strong>.' }
];

/* ---------- GÉNÉRATEUR DE PYRAMIDES DE CALCUL (RELATIFS, FRACTIONS, LITTÉRAL) ---------- */
function pyrGcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; }
function pyrFmtFrac(n, d) {
  if (n === 0) return '0';
  const sign = (n * d) < 0 ? '−' : '';
  const an = Math.abs(n), ad = Math.abs(d), g = pyrGcd(an, ad);
  return (ad / g === 1) ? `${sign}${an / g}` : `${sign}${an / g}/${ad / g}`;
}
function pyrFmtLin(a, b) {
  const fA = a === 0 ? '' : (a === 1 ? 'x' : (a === -1 ? '−x' : `${a < 0 ? '−' + Math.abs(a) : a}x`));
  if (!fA) return b < 0 ? `−${Math.abs(b)}` : String(b);
  if (b === 0) return fA;
  return b > 0 ? `${fA} + ${b}` : `${fA} − ${Math.abs(b)}`;
}

function buildCalcPyramidData(mode = 'relatifs', rowsCount = 3, holesMode = 'up') {
  const R = rowsCount === 4 ? 4 : 3;
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pk = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fR = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));

  // grid[r][c], r = 0 est le SOMMET (1 case), r = R-1 est la BASE (R cases)
  const grid = Array.from({ length: R }, (_, r) => Array(r + 1).fill(null));
  const opSign = mode === 'relatifs_mul' ? '×' : '+';

  if (mode === 'fractions') {
    const den = pk([4, 5, 6, 8]);
    for (let c = 0; c < R; c++) {
      const num = pk([-3, -2, -1, 1, 2, 3, 4, 5].filter(x => x !== 0));
      grid[R - 1][c] = { num, den, text: pyrFmtFrac(num, den) };
    }
    for (let r = R - 2; r >= 0; r--) {
      for (let c = 0; c <= r; c++) {
        const L = grid[r + 1][c], Rt = grid[r + 1][c + 1];
        const n = L.num + Rt.num;
        grid[r][c] = { num: n, den, text: pyrFmtFrac(n, den) };
      }
    }
  } else if (mode === 'litteral') {
    for (let c = 0; c < R; c++) {
      const a = pk([-2, -1, 1, 2, 3]);
      const b = rInt(-4, 5);
      grid[R - 1][c] = { a, b, text: pyrFmtLin(a, b) };
    }
    for (let r = R - 2; r >= 0; r--) {
      for (let c = 0; c <= r; c++) {
        const L = grid[r + 1][c], Rt = grid[r + 1][c + 1];
        const a = L.a + Rt.a, b = L.b + Rt.b;
        grid[r][c] = { a, b, text: pyrFmtLin(a, b) };
      }
    }
  } else if (mode === 'relatifs_mul') {
    const basePool = R === 4 ? [-2, -1, 1, 2] : [-3, -2, -1, 2, 3];
    for (let c = 0; c < R; c++) {
      const v = pk(basePool);
      grid[R - 1][c] = { v, text: fR(v) };
    }
    for (let r = R - 2; r >= 0; r--) {
      for (let c = 0; c <= r; c++) {
        const v = grid[r + 1][c].v * grid[r + 1][c + 1].v;
        grid[r][c] = { v, text: fR(v) };
      }
    }
  } else {
    for (let c = 0; c < R; c++) {
      const v = rInt(-8, 9);
      grid[R - 1][c] = { v, text: fR(v) };
    }
    for (let r = R - 2; r >= 0; r--) {
      for (let c = 0; c <= r; c++) {
        const v = grid[r + 1][c].v + grid[r + 1][c + 1].v;
        grid[r][c] = { v, text: fR(v) };
      }
    }
  }

  // Choix des cases données (indices garantissant une solution unique !)
  const givenSet = new Set();
  if (holesMode === 'mixed') {
    // 1 case par ligne (en zigzag) + base partielle => oblige à monter ET redescendre !
    if (R === 3) {
      // 3 cases données suffisent pour une pyramide 3 étages : ex (0,0), (1,0), (2,2) ou (1,0), (2,1), (0,0)
      const patterns = [
        ['0,0', '1,0', '2,2'],
        ['0,0', '1,1', '2,0'],
        ['1,0', '2,0', '1,1'],
        ['1,1', '2,2', '2,0']
      ];
      pk(patterns).forEach(k => givenSet.add(k));
    } else {
      // 4 cases données qui déterminent de manière unique toute la pyramide 4 étages
      const patterns4 = [
        ['3,0', '3,2', '2,0', '1,1'],
        ['3,1', '3,3', '2,2', '1,0'],
        ['3,0', '3,1', '2,2', '0,0']
      ];
      pk(patterns4).forEach(k => givenSet.add(k));
    }
  } else {
    // Mode montant classique : toute la base est donnée
    for (let c = 0; c < R; c++) givenSet.add(`${R - 1},${c}`);
  }

  return { mode, rows: R, holesMode, opSign, grid, givenSet };
}

function normalizeCalcPyrAnswer(str, mode) {
  const s = String(str || '').trim().toLowerCase().replace(/\s+/g, '').replace(/−|–/g, '-').replace(/,/g, '.');
  if (!s) return '';
  if (mode === 'fractions') {
    if (/^-?\d+\/-?\d+$/.test(s)) {
      const [n, d] = s.split('/').map(Number);
      if (d !== 0) return pyrFmtFrac(n, d).replace(/−/g, '-');
    }
    if (/^-?\d+$/.test(s)) return String(Number(s));
    return s;
  }
  if (mode === 'litteral') {
    // Normalise ax+b et b+ax
    let t = s.replace(/\*/g, '');
    if (t === 'x') return '1x+0';
    if (t === '-x') return '-1x+0';
    const m1 = t.match(/^([+-]?\d*)x([+-]\d+)?$/);
    if (m1) {
      const a = m1[1] === '' || m1[1] === '+' ? 1 : (m1[1] === '-' ? -1 : Number(m1[1]));
      const b = m1[2] ? Number(m1[2]) : 0;
      return `${a}x+${b}`;
    }
    const m2 = t.match(/^([+-]?\d+)([+-]\d*)x$/);
    if (m2) {
      const b = Number(m2[1]);
      const a = m2[2] === '+' ? 1 : (m2[2] === '-' ? -1 : Number(m2[2]));
      return `${a}x+${b}`;
    }
    if (/^[+-]?\d+$/.test(t)) return `0x+${Number(t)}`;
    return t;
  }
  if (/^[+-]?\d+$/.test(s)) return String(Number(s));
  return s;
}
