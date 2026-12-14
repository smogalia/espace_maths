/* ==========================================================================
 * MODULES PÉDAGOGIQUES v155 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. ⚡ Défi « Vrai ou Faux Éclair » (30 affirmations • Combo • PH-VFX)
 *   2. 🎯 Coach « Ma Séance de Rattrapage » (3 priorités + 5 min — Élèves)
 *   3. 🧮 Générateur « Fiche Calcul Mental Chrono » (PDF A4 — 2 fiches/page)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ========================================================================
   * 1. ⚡ DÉFI « VRAI OU FAUX ÉCLAIR » (30 AFFIRMATIONS 4e + COMBO + PH-VFX)
   * ======================================================================== */
  const fmtMath = (s) => {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    let out = esc(s);
    // Fractions composées entre parenthèses ex: (1+1)/(2+3) ou (2 + 3 + 5)/7
    out = out.replace(/\(([^()]+)\)\/\(([^()]+)\)/g, (_, a, b) => mkF(a, b));
    out = out.replace(/\(([^()]+)\)\/(\d+)/g, (_, a, b) => mkF(a, b));
    // Rapports géométriques de Thalès (AM/AB, AN/AC, MN/BC, etc.)
    out = out.replace(/\b([A-Z]{2})\/([A-Z]{2})\b/g, (_, a, b) => mkF(a, b));
    // Fractions numériques collées (1/2, 5/6, 10/7, 1/100...) sans toucher aux scores '16 / 20' ni 'km/h'
    out = out.replace(/(?<![\w/])(\d+)\/(\d+)(?![\w/])/g, (_, a, b) => mkF(a, b));
    return out;
  };

  const VFX_BANK_4E = [
    { cat: '± Relatifs', stmt: '(−5)² est égal à −25.', ans: false,
      trap: 'Confondre (−5)² avec −5² (oublier que le carré porte aussi sur le signe « − »).',
      rule: '(−5)² = (−5) × (−5) = +25 (alors que −5² = −(5 × 5) = −25).',
      svg: 'sq_neg', exp: 'Faux ! Les parenthèses incluent le signe « − » : (−5) × (−5) = +25.' },
    { cat: '± Relatifs', stmt: '−4² est égal à −16.', ans: true,
      trap: 'Croire que le carré annule toujours le signe « − » devant.',
      rule: 'Sans parenthèses, le carré ne s’applique qu’au 4 : −(4 × 4) = −16.',
      svg: 'sq_neg', exp: 'Vrai ! Sans parenthèses, le carré ne porte que sur le 4 : −(4 × 4) = −16.' },
    { cat: '± Relatifs', stmt: 'Le produit de 5 nombres négatifs est toujours négatif.', ans: true,
      trap: 'Se dire que « moins par moins fait plus » même avec un nombre impair de signes.',
      rule: '(−) × (−) = (+), (−) × (−) = (+), il reste un 5e (−) → résultat NÉGATIF !',
      svg: 'sign5', exp: 'Vrai ! 5 est un nombre impair de facteurs négatifs → résultat négatif.' },
    { cat: '± Relatifs', stmt: 'Soustraire −7 revient à ajouter 7.', ans: true,
      trap: 'Laisser le signe moins et faire une soustraction classique.',
      rule: 'a − (−7) = a + 7 : soustraire un nombre, c’est ajouter son opposé.',
      exp: 'Vrai ! a − (−7) = a + 7.' },
    { cat: '± Relatifs', stmt: '−3 + 4 × (−2) est égal à −2.', ans: false,
      trap: 'Calculer de gauche à droite : (−3 + 4) × (−2) = 1 × (−2) = −2.',
      rule: 'Multiplication prioritaire : 4 × (−2) = −8, puis −3 + (−8) = −11.',
      exp: 'Faux ! Multiplication prioritaire : 4 × (−2) = −8, puis −3 + (−8) = −11.' },
    { cat: '🍰 Fractions', stmt: '1/2 + 1/3 est égal à 2/5.', ans: false,
      trap: 'Additionner les numérateurs et les dénominateurs : (1+1)/(2+3) = 2/5.',
      rule: 'Mettre au même dénominateur (6) : 1/2 + 1/3 = 3/6 + 2/6 = 5/6.',
      svg: 'frac_add', exp: 'Faux ! On n’additionne jamais les dénominateurs : 3/6 + 2/6 = 5/6.' },
    { cat: '🍰 Fractions', stmt: 'Diviser par 2/3 revient à multiplier par 3/2.', ans: true,
      trap: 'Diviser directement numérateur par numérateur ou oublier d’inverser.',
      rule: '÷ 2/3  ⟺  × 3/2 (on multiplie par l’inverse de la 2e fraction).',
      exp: 'Vrai ! Diviser par une fraction = multiplier par son inverse.' },
    { cat: '🍰 Fractions', stmt: 'L’inverse de 4 est −4.', ans: false,
      trap: 'Confondre OPPOSÉ (somme = 0) et INVERSE (produit = 1).',
      rule: '−4 est l’opposé de 4 (4 + (−4) = 0). L’inverse de 4 est 1/4 = 0,25 (4 × 1/4 = 1).',
      exp: 'Faux ! −4 est l’OPPOSÉ de 4. L’inverse de 4 est 1/4 (0,25).' },
    { cat: '🍰 Fractions', stmt: '2/3 × 3/2 est égal à 1.', ans: true,
      trap: 'Hésiter à simplifier le produit de deux fractions inverses.',
      rule: '2/3 × 3/2 = 6/6 = 1. Un nombre × son inverse vaut toujours 1.',
      exp: 'Vrai ! Le produit d’un nombre par son inverse vaut toujours 1.' },
    { cat: '📐 Pythagore', stmt: 'Dans un triangle rectangle, l’hypoténuse est toujours le côté le plus long.', ans: true,
      trap: 'Choisir un côté de l’angle droit comme hypoténuse.',
      rule: 'L’hypoténuse est face à l’angle droit : c’est toujours le plus grand côté.',
      svg: 'pyth345', exp: 'Vrai ! Elle est située en face de l’angle droit.' },
    { cat: '📐 Pythagore', stmt: 'Si BC² = 49, alors BC = 24,5.', ans: false,
      trap: 'Diviser 49 par 2 au lieu de prendre la racine carrée !',
      rule: 'BC² = 49 → BC = √49 = 7 (car 7 × 7 = 49).',
      exp: 'Faux ! On prend la racine carrée √49 = 7 (et non ÷ 2 !).' },
    { cat: '📐 Pythagore', stmt: 'Un triangle de côtés 3 cm, 4 cm et 5 cm est rectangle.', ans: true,
      trap: 'Tester seulement 3 + 4 > 5 sans comparer les carrés.',
      rule: '5² = 25 et 3² + 4² = 9 + 16 = 25 → égalité vérifiée (réciproque de Pythagore) !',
      svg: 'pyth345', exp: 'Vrai ! 3² + 4² = 9 + 16 = 25 = 5² (réciproque de Pythagore).' },
    { cat: '🔤 Littéral', stmt: '3x + 5x est égal à 8x².', ans: false,
      trap: 'Additionner aussi les puissances de x en faisant une addition.',
      rule: '3x + 5x = 8x (comme 3 mangues + 5 mangues = 8 mangues).',
      exp: 'Faux ! 3x + 5x = 8x (la puissance ne change pas en addition).' },
    { cat: '🔤 Littéral', stmt: '3x × 5x est égal à 15x².', ans: true,
      trap: 'Oublier que x × x = x² et écrire 15x.',
      rule: '3 × 5 = 15 et x × x = x², donc 3x × 5x = 15x².',
      exp: 'Vrai ! 3 × 5 = 15 et x × x = x², donc 15x².' },
    { cat: '🔤 Littéral', stmt: '3(x + 4) est égal à 3x + 4.', ans: false,
      trap: 'Distribuer le 3 uniquement sur x et oublier le +4 !',
      rule: '3(x + 4) = 3 × x + 3 × 4 = 3x + 12.',
      svg: 'distrib', exp: 'Faux ! On distribue sur les deux termes : 3 × x + 3 × 4 = 3x + 12.' },
    { cat: '🔤 Littéral', stmt: '−2(x − 5) est égal à −2x + 10.', ans: true,
      trap: 'Écrire −2x − 10 en oubliant la règle des signes sur (−2) × (−5).',
      rule: '(−2) × x = −2x et (−2) × (−5) = +10 → −2x + 10.',
      svg: 'distrib', exp: 'Vrai ! (−2) × (−5) = +10.' },
    { cat: '⚖️ Équations', stmt: 'La solution de 4x = 12 est x = 8.', ans: false,
      trap: 'Faire 12 − 4 = 8 alors que 4 et x sont multipliés !',
      rule: '4 × x = 12 → on divise par 4 des deux côtés : x = 12/4 = 3.',
      svg: 'eq_bal', exp: 'Faux ! Entre 4 et x il y a une multiplication → x = 12 ÷ 4 = 3.' },
    { cat: '⚖️ Équations', stmt: 'x = 5 est solution de l’équation 2x − 3 = 7.', ans: true,
      trap: 'Ne pas remplacer x par 5 pour tester l’égalité.',
      rule: 'Membre gauche : 2 × 5 − 3 = 10 − 3 = 7 = membre droit ✅.',
      svg: 'eq_bal', exp: 'Vrai ! 2 × 5 − 3 = 10 − 3 = 7.' },
    { cat: '🔟 Puissances', stmt: '10⁻² est un nombre négatif.', ans: false,
      trap: 'Confondre un exposant négatif avec le signe du nombre.',
      rule: '10⁻² = 1/100 = 0,01 : c’est un nombre POSITIF très petit !',
      exp: 'Faux ! 10⁻² = 1/100 = 0,01 (positif !).' },
    { cat: '🔟 Puissances', stmt: '10³ × 10² est égal à 10⁵.', ans: true,
      trap: 'Multiplier les exposants (3 × 2 = 6) au lieu de les additionner.',
      rule: '10³ × 10² = (10×10×10) × (10×10) = 10³⁺² = 10⁵.',
      exp: 'Vrai ! On additionne les exposants : 3 + 2 = 5.' },
    { cat: '🔟 Puissances', stmt: '45 × 10³ est une écriture scientifique.', ans: false,
      trap: 'Accepter un nombre ≥ 10 devant ×10ⁿ.',
      rule: 'Il faut 1 ≤ a < 10 : 45 × 10³ = 4,5 × 10⁴.',
      exp: 'Faux ! Le nombre devant ×10ⁿ doit être entre 1 et 10 → 4,5 × 10⁴.' },
    { cat: '🏷️ Pourcentages', stmt: 'Augmenter un prix de 10 % puis le baisser de 10 % le ramène au prix initial.', ans: false,
      trap: 'Croire que +10 % et −10 % se compensent exactement.',
      rule: 'Sur 100 € : +10 % → 110 € ; −10 % de 110 € (−11 €) → 99 € (1,10 × 0,90 = 0,99).',
      exp: 'Faux ! 1,10 × 0,90 = 0,99 → le prix a finalement baissé de 1 %.' },
    { cat: '🏷️ Pourcentages', stmt: 'Baisser un prix de 25 % revient à le multiplier par 0,75.', ans: true,
      trap: 'Multiplier par 0,25 (qui donne le montant de la remise, pas le prix final).',
      rule: '100 % − 25 % = 75 % = 75/100 = 0,75.',
      exp: 'Vrai ! 100 % − 25 % = 75 % = 0,75.' },
    { cat: '📊 Proportionnalité', stmt: 'Sur un graphique, une situation de proportionnalité est représentée par une droite passant par l’origine.', ans: true,
      trap: 'Oublier la condition du passage par l’origine (0 ; 0).',
      rule: 'Deux conditions obligatoires : points alignés + passage par (0 ; 0).',
      svg: 'prop_graph', exp: 'Vrai ! Points alignés + passage par (0 ; 0).' },
    { cat: '⏱️ Durées', stmt: '1 h 30 min est égal à 1,3 h.', ans: false,
      trap: 'Mettre simplement une virgule entre les heures et les minutes !',
      rule: '1 h = 60 min → 30 min = 30/60 = 1/2 h = 0,5 h → 1 h 30 min = 1,5 h.',
      svg: 'clock130', exp: 'Faux ! 30 min = 0,5 h (une demi-heure), donc 1,5 h.' },
    { cat: '📐 Cosinus', stmt: 'Le cosinus d’un angle aigu peut être égal à 1,4.', ans: false,
      trap: 'Oublier que l’hypoténuse est toujours le plus grand côté.',
      rule: 'cos(Â) = Adjacent ÷ Hypoténuse : comme Adjacent < Hypoténuse, 0 < cos(Â) < 1.',
      svg: 'cos_tri', exp: 'Faux ! Adjacent < Hypoténuse, donc cos(angle) est toujours compris entre 0 et 1.' },
    { cat: '📈 Statistiques', stmt: 'La médiane d’une série est toujours égale à sa moyenne.', ans: false,
      trap: 'Confondre les deux indicateurs de position.',
      rule: 'Ex. : 2 ; 3 ; 4 ; 5 ; 100 → Médiane = 4 mais Moyenne = 22,8 !',
      exp: 'Faux ! Ce sont deux indicateurs différents (la médiane partage la série ordonnée en deux).' },
    { cat: '🎲 Probabilités', stmt: 'Une probabilité est toujours comprise entre 0 et 1.', ans: true,
      trap: 'Annoncer une probabilité > 1 ou négative.',
      rule: '0 = impossible • 0,5 = 1 chance sur 2 • 1 = certain (toujours 0 ≤ p ≤ 1).',
      svg: 'proba_bar', exp: 'Vrai ! 0 = événement impossible, 1 = événement certain.' },
    { cat: '🧊 Volumes', stmt: 'Le volume d’un cône est 3 fois plus petit que celui du cylindre de même base et même hauteur.', ans: true,
      trap: 'Oublier la division par 3 dans la formule du cône ou de la pyramide.',
      rule: 'V_cône = (π × r² × h) ÷ 3 = 1/3 × V_cylindre.',
      svg: 'cone_cyl', exp: 'Vrai ! V_cône = (π × r² × h) ÷ 3.' },
    { cat: '🐱 Scratch', stmt: 'Pour tracer un triangle équilatéral en Scratch, le lutin doit tourner de 120° à chaque sommet.', ans: true,
      trap: 'Faire tourner le lutin de 60° (l’angle intérieur du triangle).',
      rule: 'Le lutin tourne de l’angle EXTÉRIEUR : 180° − 60° = 120° (3 × 120° = 360°).',
      svg: 'scratch120', exp: 'Vrai ! L’angle extérieur vaut 180° − 60° = 120° (3 × 120° = 360°).' }
  ];

  function renderVfxMiniSvg(kind) {
    if (!kind) return '';
    const box = (inner, w = 230, h = 110) => `<svg viewBox="0 0 ${w} ${h}" style="width:100%; max-width:230px; height:auto; display:block; margin:0 auto; background:#ffffff; border-radius:10px; border:1.5px solid #cbd5e1; padding:4px;">${inner}</svg>`;
    if (kind === 'pyth345') {
      return box(`
        <polygon points="35,92 155,92 35,20" fill="#eef2ff" stroke="#1e293b" stroke-width="2.5"/>
        <rect x="35" y="78" width="14" height="14" fill="none" stroke="#dc2626" stroke-width="2"/>
        <text x="18" y="60" font-size="13" font-weight="900" fill="#1d4ed8">3</text>
        <text x="92" y="106" font-size="13" font-weight="900" fill="#1d4ed8">4</text>
        <text x="108" y="48" font-size="14" font-weight="900" fill="#dc2626">5 (Hyp.)</text>
        <text x="145" y="25" font-size="11" font-weight="900" fill="#15803d">3²+4²=5²</text>`);
    }
    if (kind === 'frac_add') {
      return box(`
        <rect x="12" y="14" width="90" height="26" rx="4" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
        <rect x="12" y="14" width="45" height="26" rx="3" fill="#3b82f6"/>
        <line x1="27" y1="14" x2="27" y2="40" stroke="#fff" stroke-width="1"/><line x1="42" y1="14" x2="42" y2="40" stroke="#fff" stroke-width="1"/>
        <line x1="57" y1="14" x2="57" y2="40" stroke="#94a3b8" stroke-width="1"/><line x1="72" y1="14" x2="72" y2="40" stroke="#94a3b8" stroke-width="1"/><line x1="87" y1="14" x2="87" y2="40" stroke="#94a3b8" stroke-width="1"/>
        <text x="112" y="32" font-size="12" font-weight="900" fill="#1d4ed8">1/2 = 3/6</text>
        <rect x="12" y="48" width="90" height="26" rx="4" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
        <rect x="12" y="48" width="30" height="26" rx="3" fill="#10b981"/>
        <line x1="27" y1="48" x2="27" y2="74" stroke="#fff" stroke-width="1"/><line x1="42" y1="48" x2="42" y2="74" stroke="#94a3b8" stroke-width="1"/>
        <line x1="57" y1="48" x2="57" y2="74" stroke="#94a3b8" stroke-width="1"/><line x1="72" y1="48" x2="72" y2="74" stroke="#94a3b8" stroke-width="1"/><line x1="87" y1="48" x2="87" y2="74" stroke="#94a3b8" stroke-width="1"/>
        <text x="112" y="66" font-size="12" font-weight="900" fill="#047857">1/3 = 2/6</text>
        <text x="115" y="98" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">Total = 5 parts sur 6 !</text>`);
    }
    if (kind === 'distrib') {
      return box(`
        <path d="M 48,46 Q 76,12 106,46" fill="none" stroke="#2563eb" stroke-width="2.5"/>
        <path d="M 48,46 Q 108,2 162,46" fill="none" stroke="#16a34a" stroke-width="2.5"/>
        <text x="40" y="72" font-size="22" font-weight="900" fill="#dc2626">k</text>
        <text x="64" y="72" font-size="22" font-weight="900" fill="#0f172a">( x + a )</text>
        <text x="115" y="100" text-anchor="middle" font-size="13" font-weight="900" fill="#16a34a">= k×x + k×a (les 2 flèches !)</text>`);
    }
    if (kind === 'prop_graph') {
      return box(`
        <line x1="30" y1="92" x2="205" y2="92" stroke="#334155" stroke-width="2"/>
        <line x1="30" y1="92" x2="30" y2="12" stroke="#334155" stroke-width="2"/>
        <line x1="30" y1="92" x2="185" y2="20" stroke="#16a34a" stroke-width="3"/>
        <circle cx="30" cy="92" r="5" fill="#dc2626"/>
        <text x="42" y="104" font-size="11" font-weight="900" fill="#dc2626">Origine (0;0)</text>
        <text x="115" y="34" font-size="11" font-weight="900" fill="#16a34a">Droite ✅</text>`);
    }
    if (kind === 'clock130') {
      return box(`
        <circle cx="58" cy="55" r="38" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
        <path d="M 58,55 L 58,17 A 38,38 0 0,1 58,93 Z" fill="#93c5fd"/>
        <line x1="58" y1="55" x2="58" y2="24" stroke="#0f172a" stroke-width="3"/>
        <line x1="58" y1="55" x2="58" y2="85" stroke="#dc2626" stroke-width="2.5"/>
        <text x="112" y="46" font-size="13" font-weight="900" fill="#1d4ed8">30 min = ½ h</text>
        <text x="112" y="68" font-size="14" font-weight="900" fill="#15803d">= 0,5 h ✅</text>`);
    }
    if (kind === 'cos_tri') {
      return box(`
        <polygon points="28,88 182,88 182,22" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="28" y1="88" x2="182" y2="88" stroke="#2563eb" stroke-width="4"/>
        <line x1="28" y1="88" x2="182" y2="22" stroke="#ea580c" stroke-width="4"/>
        <rect x="170" y="76" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="2"/>
        <text x="105" y="104" text-anchor="middle" font-size="11" font-weight="900" fill="#2563eb">Adjacent &lt; Hypoténuse</text>
        <text x="95" y="45" font-size="11" font-weight="900" fill="#ea580c">Hyp.</text>`);
    }
    if (kind === 'proba_bar') {
      return box(`
        <rect x="22" y="42" width="186" height="16" rx="8" fill="url(#pg1)" stroke="#334155" stroke-width="1.5"/>
        <defs><linearGradient id="pg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ef4444"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#22c55e"/></linearGradient></defs>
        <text x="22" y="34" font-size="12" font-weight="900" fill="#dc2626">0</text>
        <text x="115" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#d97706">0,5</text>
        <text x="202" y="34" text-anchor="end" font-size="12" font-weight="900" fill="#16a34a">1</text>
        <text x="22" y="78" font-size="10" font-weight="800" fill="#64748b">Impossible</text>
        <text x="208" y="78" text-anchor="end" font-size="10" font-weight="800" fill="#15803d">Certain</text>`);
    }
    if (kind === 'cone_cyl') {
      return box(`
        <ellipse cx="62" cy="24" rx="28" ry="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <line x1="34" y1="24" x2="34" y2="84" stroke="#2563eb" stroke-width="2"/>
        <line x1="90" y1="24" x2="90" y2="84" stroke="#2563eb" stroke-width="2"/>
        <ellipse cx="62" cy="84" rx="28" ry="8" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
        <polygon points="62,24 34,84 90,84" fill="rgba(245,158,11,0.45)" stroke="#d97706" stroke-width="2.2"/>
        <text x="112" y="50" font-size="13" font-weight="900" fill="#d97706">Cône = Cylindre</text>
        <text x="148" y="72" text-anchor="middle" font-size="15" font-weight="900" fill="#15803d">÷ 3 ✅</text>`);
    }
    if (kind === 'scratch120') {
      return box(`
        <polygon points="48,92 128,92 88,24" fill="#fef3c7" stroke="#0f172a" stroke-width="2.5"/>
        <line x1="128" y1="92" x2="188" y2="92" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4,3"/>
        <path d="M 152,92 A 24,24 0 0,0 116,71" fill="none" stroke="#dc2626" stroke-width="3"/>
        <text x="155" y="70" font-size="13" font-weight="900" fill="#dc2626">120°</text>
        <text x="98" y="84" font-size="11" font-weight="900" fill="#1d4ed8">60°</text>
        <text x="128" y="24" font-size="11" font-weight="800" fill="#334155">180°−60°=120°</text>`);
    }
    if (kind === 'eq_bal') {
      return box(`
        <rect x="20" y="22" width="74" height="32" rx="8" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
        <text x="57" y="43" text-anchor="middle" font-size="14" font-weight="900" fill="#1e1b4b">4 × x</text>
        <text x="115" y="45" text-anchor="middle" font-size="18" font-weight="900" fill="#16a34a">=</text>
        <rect x="136" y="22" width="74" height="32" rx="8" fill="#ecfdf5" stroke="#16a34a" stroke-width="2"/>
        <text x="173" y="43" text-anchor="middle" font-size="14" font-weight="900" fill="#14532d">12</text>
        <line x1="25" y1="74" x2="205" y2="74" stroke="#334155" stroke-width="4"/>
        <polygon points="104,96 126,96 115,74" fill="#f59e0b"/>
        <text x="115" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#2563eb">Même opération des 2 côtés !</text>`);
    }
    if (kind === 'sq_neg') {
      return box(`
        <rect x="10" y="14" width="100" height="82" rx="9" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
        <text x="60" y="38" text-anchor="middle" font-size="14" font-weight="900" fill="#15803d">(−5)²</text>
        <text x="60" y="59" text-anchor="middle" font-size="11" font-weight="800" fill="#14532d">(−5)×(−5)</text>
        <text x="60" y="82" text-anchor="middle" font-size="15" font-weight="900" fill="#15803d">= +25</text>
        <rect x="120" y="14" width="100" height="82" rx="9" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>
        <text x="170" y="38" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">−5²</text>
        <text x="170" y="59" text-anchor="middle" font-size="11" font-weight="800" fill="#991b1b">−(5 × 5)</text>
        <text x="170" y="82" text-anchor="middle" font-size="15" font-weight="900" fill="#dc2626">= −25</text>`);
    }
    if (kind === 'sign5') {
      return box(`
        <rect x="12" y="18" width="66" height="32" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.8"/>
        <text x="45" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#14532d">(−)×(−)=+</text>
        <rect x="86" y="18" width="66" height="32" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.8"/>
        <text x="119" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#14532d">(−)×(−)=+</text>
        <rect x="160" y="18" width="58" height="32" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="189" y="39" text-anchor="middle" font-size="13" font-weight="900" fill="#991b1b">× (−)</text>
        <text x="115" y="84" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">5 (impair) → Résultat NÉGATIF (−)</text>`);
    }
    return '';
  }

  const vfxState = {
    isStudent: false,
    targetId: 'vfxModalBody',
    seriesCount: 15, // 10 | 15 | 30
    questions: [],
    results: [],     // true | false | null
    idx: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    picked: null,
    done: false,
    valCode: ''
  };

  function setVfxCount(n) {
    vfxState.seriesCount = [10, 15, 30].includes(Number(n)) ? Number(n) : 15;
    startVfxGame(vfxState.isStudent, vfxState.targetId);
  }

  function startVfxGame(isStudent, targetId) {
    vfxState.isStudent = !!isStudent;
    vfxState.targetId = targetId || (isStudent ? 'stuVfxWrap' : 'vfxModalBody');
    const take = Math.min(VFX_BANK_4E.length, vfxState.seriesCount || 15);
    vfxState.questions = shuffle(VFX_BANK_4E).slice(0, take);
    vfxState.results = Array(vfxState.questions.length).fill(null);
    vfxState.idx = 0;
    vfxState.score = 0;
    vfxState.combo = 0;
    vfxState.maxCombo = 0;
    vfxState.picked = null;
    vfxState.done = false;
    vfxState.valCode = '';
    renderVfxUI();
  }

  function openVfxModal() {
    startVfxGame(false, 'vfxModalBody');
    const m = document.getElementById('vfxModal');
    if (m) m.classList.add('open');
  }
  function closeVfxModal() {
    const m = document.getElementById('vfxModal');
    if (m) m.classList.remove('open');
  }

  function answerVfx(choiceBool) {
    if (vfxState.picked !== null || vfxState.done) return;
    const cur = vfxState.questions[vfxState.idx];
    vfxState.picked = choiceBool;
    const isOk = (choiceBool === cur.ans);
    vfxState.results[vfxState.idx] = isOk;
    if (isOk) {
      vfxState.score++;
      vfxState.combo++;
      if (vfxState.combo > vfxState.maxCombo) vfxState.maxCombo = vfxState.combo;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(860, 0.09);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(860, 0.09, 0.45);
    } else {
      vfxState.combo = 0;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(220, 0.13);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(220, 0.13, 0.45);
      if (vfxState.isStudent && typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `vfx_${cur.cat}_${cur.stmt.slice(0, 18)}`,
          source: `⚡ Vrai/Faux (${cur.cat})`,
          title: cur.cat,
          question: `Vrai ou Faux ? ${fmtMath(cur.stmt)}`,
          answer: cur.ans ? 'VRAI' : 'FAUX',
          detail: fmtMath(cur.exp)
        });
      }
    }
    renderVfxUI();
  }

  function nextVfxQ() {
    if (vfxState.idx < vfxState.questions.length - 1) {
      vfxState.idx++;
      vfxState.picked = null;
      renderVfxUI();
    } else {
      vfxState.done = true;
      if (vfxState.isStudent) {
        const pct = Math.round((vfxState.score / vfxState.questions.length) * 100);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_vrai_faux_4e', vfxState.score * 4 + 10, pct);
        if (typeof window.buildAutoValidationCode === 'function') vfxState.valCode = window.buildAutoValidationCode(vfxState.score, vfxState.questions.length, 'VFX');
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
        if (typeof window.renderCoachRattrapage === 'function') window.renderCoachRattrapage();
      }
      renderVfxUI();
    }
  }

  function copyVfxCode() {
    if (!vfxState.valCode) return;
    const txt = `⚡ Vrai ou Faux Éclair 4e : ${vfxState.score}/${vfxState.questions.length} (Max combo ${vfxState.maxCombo}) — Code : ${vfxState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyVfxCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderVfxUI() {
    const box = document.getElementById(vfxState.targetId);
    if (!box) return;
    if (!vfxState.questions.length) { startVfxGame(vfxState.isStudent, vfxState.targetId); return; }

    if (vfxState.done) {
      const pct = Math.round((vfxState.score / vfxState.questions.length) * 100);
      box.innerHTML = `
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.4rem;">⚡🏆</div>
          <div style="font-size:1.3rem; font-weight:900; color:#1e1b4b;">Score Vrai/Faux Éclair : ${vfxState.score} / ${vfxState.questions.length} (${pct} %)</div>
          <div style="font-size:0.9rem; font-weight:800; color:#d97706;">🔥 Meilleur combo : ${vfxState.maxCombo} d’affilée !</div>
          ${vfxState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(vfxState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyVfxCode" onclick="copyVfxCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
            ${[10, 15, 30].map(n => `<button type="button" class="btn ${vfxState.seriesCount === n ? 'btn-primary' : 'btn-secondary'}" onclick="setVfxCount(${n})">🔄 Série de ${n} Q${n === 30 ? ' (Intégrale)' : ''}</button>`).join('')}
          </div>
        </div>`;
      return;
    }

    const cur = vfxState.questions[vfxState.idx];
    const isOk = vfxState.picked !== null && vfxState.picked === cur.ans;
    const svgHtml = renderVfxMiniSvg(cur.svg);

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="flash-cat-pill">⚡ Affirmation ${vfxState.idx + 1} / ${vfxState.questions.length} • ${esc(cur.cat)}</span>
          <div style="display:inline-flex; gap:4px; align-items:center;" title="Choisir le nombre d'affirmations tirées de la banque de 30">
            ${[10, 15, 30].map(n => `<button type="button" class="ritual-chip-btn ${vfxState.seriesCount === n ? 'is-on' : ''}" onclick="setVfxCount(${n})">${n === 30 ? '30 Q (Toutes)' : `${n} Q`}</button>`).join('')}
          </div>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${vfxState.score}</span>
          <span class="flash-cat-pill" style="background:#fef3c7; color:#92400e;">🔥 Combo : ${vfxState.combo}</span>
        </div>
      </div>

      <div style="display:flex; gap:4px; flex-wrap:wrap; align-items:center;">
        ${vfxState.results.map((r, i) => {
          const isCur = i === vfxState.idx;
          const bg = r === true ? '#16a34a' : (r === false ? '#dc2626' : (isCur ? '#4f46e5' : 'var(--border-color,#cbd5e1)'));
          return `<span style="flex:1; min-width:10px; height:8px; border-radius:999px; background:${bg}; opacity:${isCur ? 1 : (r === null ? 0.45 : 0.92)}; transition:all 0.2s;"></span>`;
        }).join('')}
      </div>

      <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:16px; padding:22px 22px; text-align:center;">
        <div style="font-size:0.8rem; font-weight:900; color:#fde047; text-transform:uppercase; margin-bottom:6px;">VRAI OU FAUX ? (Banque de ${VFX_BANK_4E.length} affirmations 4<sup>e</sup>)</div>
        <div style="font-size:clamp(1.18rem, 2.4vw, 1.55rem); font-weight:900; line-height:1.45;">« ${fmtMath(cur.stmt)} »</div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <button type="button" ${vfxState.picked !== null ? 'disabled' : ''} onclick="answerVfx(true)" style="padding:15px; border-radius:14px; border:3px solid ${vfxState.picked === true ? (isOk ? '#16a34a' : '#dc2626') : '#16a34a'}; background:${vfxState.picked !== null && cur.ans === true ? '#16a34a' : '#f0fdf4'}; color:${vfxState.picked !== null && cur.ans === true ? '#ffffff' : '#14532d'}; font-size:1.18rem; font-weight:900; cursor:pointer; font-family:inherit;">✅ VRAI</button>
        <button type="button" ${vfxState.picked !== null ? 'disabled' : ''} onclick="answerVfx(false)" style="padding:15px; border-radius:14px; border:3px solid ${vfxState.picked === false ? (isOk ? '#16a34a' : '#dc2626') : '#dc2626'}; background:${vfxState.picked !== null && cur.ans === false ? '#dc2626' : '#fef2f2'}; color:${vfxState.picked !== null && cur.ans === false ? '#ffffff' : '#991b1b'}; font-size:1.18rem; font-weight:900; cursor:pointer; font-family:inherit;">❌ FAUX</button>
      </div>

      ${vfxState.picked !== null ? `
        <div style="border:2px solid ${isOk ? '#16a34a' : '#dc2626'}; background:${isOk ? '#f0fdf4' : '#fef2f2'}; border-radius:14px; padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="background:${cur.ans ? '#16a34a' : '#dc2626'}; color:#ffffff; padding:4px 12px; border-radius:999px; font-weight:900; font-size:0.86rem;">
                ${cur.ans ? '✅ L’AFFIRMATION EST VRAIE' : '❌ L’AFFIRMATION EST FAUSSE'}
              </span>
              <strong style="font-size:0.96rem; color:${isOk ? '#14532d' : '#991b1b'};">
                ${isOk ? '🎉 Bien vu !' : '💡 Piège démasqué !'}
              </strong>
            </div>
            <button type="button" class="btn btn-primary" onclick="nextVfxQ()">${vfxState.idx < vfxState.questions.length - 1 ? 'Suivante →' : 'Voir le bilan 🏆'}</button>
          </div>

          <div style="display:grid; grid-template-columns:${svgHtml ? '1fr 1fr auto' : '1fr 1fr'}; gap:10px; align-items:stretch;">
            <div style="background:#fee2e2; border:1.5px solid #f87171; border-radius:11px; padding:10px 12px; color:#991b1b;">
              <div style="font-size:0.74rem; font-weight:900; text-transform:uppercase; margin-bottom:4px;">⚠️ Le piège classique</div>
              <div style="font-size:0.88rem; font-weight:800; line-height:1.45;">${fmtMath(cur.trap || cur.exp)}</div>
            </div>
            <div style="background:#dcfce7; border:1.5px solid #4ade80; border-radius:11px; padding:10px 12px; color:#14532d;">
              <div style="font-size:0.74rem; font-weight:900; text-transform:uppercase; margin-bottom:4px;">✅ La règle &amp; le bon calcul</div>
              <div style="font-size:0.88rem; font-weight:800; line-height:1.45;">${fmtMath(cur.rule || cur.exp)}</div>
            </div>
            ${svgHtml ? `<div style="display:flex; align-items:center; justify-content:center;">${svgHtml}</div>` : ''}
          </div>
        </div>` : ''}`;
  }

  /* ========================================================================
   * 2. 🎯 COACH « MA SÉANCE DE RATTRAPAGE » (PORTAIL ÉLÈVES — 3 PRIORITÉS)
   * ======================================================================== */
  const coachState = {
    open: false,
    queue: [],
    idx: 0,
    revealed: false,
    fixed: 0
  };

  function collectStudentPriorities() {
    const items = [];
    // 1. Erreurs enregistrées dans le Carnet d'erreurs
    try {
      const errRaw = localStorage.getItem('ph_maths4e_error_notebook_v1');
      const errList = errRaw ? JSON.parse(errRaw) : [];
      if (Array.isArray(errList)) {
        errList.forEach(e => {
          if (e && e.question) {
            items.push({
              kind: 'error',
              key: e.key,
              tag: e.title || e.source || 'Erreur à corriger',
              q: e.question,
              a: e.answer || '',
              detail: e.detail || ''
            });
          }
        });
      }
    } catch (e) {}

    // 2. Flashcards marquées « 🔴 À revoir » ou « 🟠 Presque »
    try {
      const fcRaw = localStorage.getItem('ph_maths4e_fc_mastery_v1');
      const mastery = fcRaw ? JSON.parse(fcRaw) : {};
      const bank = (typeof FLASHCARDS_4E !== 'undefined' && Array.isArray(FLASHCARDS_4E)) ? FLASHCARDS_4E : [];
      bank.forEach(c => {
        const k = `${c.ch}_${String(c.q || '').slice(0, 26)}`;
        if (mastery[k] === 1 || mastery[k] === 2) {
          items.push({
            kind: 'fc',
            key: k,
            tag: `Flashcard (${c.ch})`,
            q: c.q,
            a: c.a,
            detail: mastery[k] === 1 ? 'Marquée 🔴 À revoir' : 'Marquée 🟠 Presque'
          });
        }
      });
    } catch (e) {}

    return items;
  }

  function renderCoachRattrapage() {
    const host = document.getElementById('studentCoachBar');
    if (!host) return;
    const allPrio = collectStudentPriorities();
    const top3 = allPrio.slice(0, 3);

    if (!allPrio.length) {
      host.innerHTML = `
        <div class="coach-card is-clear">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span style="font-size:1.35rem;">🎯</span>
            <div>
              <strong style="font-size:0.86rem; color:#14532d;">Coach Rattrapage : Zéro erreur en attente !</strong>
              <div style="font-size:0.76rem; color:#166534;">Ton Carnet d’erreurs est vide. Lance un <strong>⚡ Vrai/Faux</strong> ou un <strong>📝 DS Blanc</strong> pour tester tes réflexes !</div>
            </div>
          </div>
          <button type="button" class="btn btn-success" style="padding:6px 13px; font-size:0.8rem;" onclick="launchCoachSession()">🚀 Entretien Express (5 min)</button>
        </div>`;
      return;
    }

    host.innerHTML = `
      <div class="coach-card">
        <div style="display:flex; flex-direction:column; gap:5px; flex:1;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.88rem; color:#9a3412;">🎯 Coach « Ma Séance de Rattrapage » — ${allPrio.length} notion(s) ciblée(s)</strong>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${top3.map((it, i) => `<span style="background:#ffffff; border:1px solid #fdba74; color:#7c2d12; border-radius:999px; padding:2px 9px; font-size:0.74rem; font-weight:800;">${i + 1}. ${esc(it.tag)}</span>`).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-primary" style="padding:8px 15px; font-size:0.82rem; background:#ea580c; border-color:#ea580c;" onclick="launchCoachSession()">🚀 Lancer mon rattrapage (5 min)</button>
      </div>
      ${coachState.open ? renderCoachSessionHtml() : ''}`;
  }

  function launchCoachSession() {
    let items = collectStudentPriorities().slice(0, 6);
    if (!items.length) {
      // Entretien express sur 5 affirmations clés
      items = shuffle(VFX_BANK_4E).slice(0, 5).map((v, i) => ({
        kind: 'vfx', key: `ent_${i}`, tag: v.cat, q: `Vrai ou Faux ? ${v.stmt}`, a: v.ans ? 'VRAI' : 'FAUX', detail: v.exp
      }));
    }
    coachState.queue = items;
    coachState.idx = 0;
    coachState.revealed = false;
    coachState.fixed = 0;
    coachState.open = true;
    renderCoachRattrapage();
  }

  function coachRateCurrent(ok) {
    const cur = coachState.queue[coachState.idx];
    if (ok && cur) {
      coachState.fixed++;
      // Si c'était une flashcard rouge/orange, la passer à maîtrisée
      if (cur.kind === 'fc') {
        try {
          const m = JSON.parse(localStorage.getItem('ph_maths4e_fc_mastery_v1') || '{}') || {};
          m[cur.key] = 3;
          localStorage.setItem('ph_maths4e_fc_mastery_v1', JSON.stringify(m));
        } catch (e) {}
      }
      // Si c'était dans le carnet d'erreurs, retirer l'entrée maîtrisée
      if (cur.kind === 'error') {
        try {
          const list = JSON.parse(localStorage.getItem('ph_maths4e_error_notebook_v1') || '[]') || [];
          const next = list.filter(x => x.key !== cur.key);
          localStorage.setItem('ph_maths4e_error_notebook_v1', JSON.stringify(next));
        } catch (e) {}
      }
    }
    coachState.idx++;
    coachState.revealed = false;
    if (coachState.idx >= coachState.queue.length) {
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_coach_rattrapage', coachState.fixed * 5 + 10, 100);
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
    }
    renderCoachRattrapage();
  }

  function renderCoachSessionHtml() {
    if (coachState.idx >= coachState.queue.length) {
      return `
        <div class="coach-session-box" style="text-align:center;">
          <div style="font-size:1.8rem;">🎉💪</div>
          <div style="font-weight:900; font-size:1.05rem; color:#14532d;">Séance de rattrapage terminée ! ${coachState.fixed} / ${coachState.queue.length} notion(s) consolidée(s) (+XP)</div>
          <button type="button" class="btn btn-secondary" style="margin-top:8px;" onclick="closeCoachSession()">Fermer le Coach</button>
        </div>`;
    }
    const cur = coachState.queue[coachState.idx];
    return `
      <div class="coach-session-box">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
          <span class="flash-cat-pill">🎯 Rattrapage ${coachState.idx + 1} / ${coachState.queue.length} • ${esc(cur.tag)}</span>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="closeCoachSession()">✕ Fermer</button>
        </div>
        <div style="font-size:1rem; font-weight:800; color:#0f172a; margin-bottom:10px;">${cur.q}</div>
        ${!coachState.revealed ? `
          <button type="button" class="btn btn-primary" onclick="coachReveal()">👀 Voir la réponse &amp; l’explication</button>
        ` : `
          <div style="background:#f0fdf4; border:1.5px solid #16a34a; border-radius:10px; padding:10px 12px; margin-bottom:10px;">
            <div style="font-weight:900; color:#14532d;">✅ Réponse : ${cur.a}</div>
            ${cur.detail ? `<div style="font-size:0.84rem; color:#166534; margin-top:4px;">💡 ${cur.detail}</div>` : ''}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-success" onclick="coachRateCurrent(true)">✅ C’est compris ! (Retirer de mes erreurs)</button>
            <button type="button" class="btn btn-danger" onclick="coachRateCurrent(false)">🔁 Encore fragile (Garder à revoir)</button>
          </div>`}
      </div>`;
  }

  /* ========================================================================
   * 3. 🧮 GÉNÉRATEUR « FICHE CALCUL MENTAL CHRONO » (PDF A4 — 2 FICHES/PAGE)
   * ======================================================================== */
  const CM_THEMES = [
    { id: 'relatifs', label: '± Relatifs' },
    { id: 'fractions', label: '🍰 Fractions' },
    { id: 'puissances', label: '🔟 Puissances de 10' },
    { id: 'equations', label: '⚖️ Équations flash' },
    { id: 'pourcent', label: '🏷️ Pourcentages' },
    { id: 'carres', label: '√ Carrés & Racines' }
  ];

  const cmState = {
    themes: ['relatifs', 'carres', 'pourcent'],
    count: 10,
    modeAB: true,
    includeCorr: true
  };

  function genCmItem(themeId) {
    if (themeId === 'relatifs') {
      const t = randInt(1, 3);
      if (t === 1) { const a = randInt(-9, -2), b = randInt(2, 9); return { q: `(${a}) × ${b}`, a: String(a * b) }; }
      if (t === 2) { const a = randInt(-8, -2), b = randInt(-9, -2); return { q: `(${a}) × (${b})`, a: String(a * b) }; }
      const a = randInt(-12, 8), b = randInt(-9, -2); return { q: `${a} − (${b})`, a: String(a - b) };
    }
    if (themeId === 'fractions') {
      const d = pick([3, 4, 5, 6, 7]);
      const a = randInt(1, d - 1), b = randInt(1, d - 1);
      if (Math.random() < 0.5) return { q: `${a}/${d} + ${b}/${d}`, a: `${a + b}/${d}` };
      const c = randInt(1, 5), e = pick([2, 3, 5]);
      return { q: `${a}/${d} × ${c}/${e}`, a: `${a * c}/${d * e}` };
    }
    if (themeId === 'puissances') {
      const a = randInt(-4, 6), b = randInt(-3, 5);
      if (Math.random() < 0.6) return { q: `10^(${a}) × 10^(${b})`, a: `10^(${a + b})` };
      const p = pick([-3, -2, -1, 2, 3]);
      return { q: `Écriture décimale de 10^(${p})`, a: p < 0 ? (0).toFixed(-p).slice(0, -1) + '1' : String(Math.pow(10, p)) };
    }
    if (themeId === 'equations') {
      const x = randInt(2, 12), a = randInt(2, 7);
      if (Math.random() < 0.5) return { q: `${a}x = ${a * x}`, a: `x = ${x}` };
      const b = randInt(1, 10);
      return { q: `${a}x + ${b} = ${a * x + b}`, a: `x = ${x}` };
    }
    if (themeId === 'pourcent') {
      const p = pick([10, 20, 25, 50]);
      const base = pick([20, 40, 60, 80, 120, 200]);
      return { q: `${p} % de ${base} €`, a: `${(base * p) / 100} €` };
    }
    // carres
    if (Math.random() < 0.55) {
      const n = randInt(3, 15);
      return { q: `${n}²`, a: String(n * n) };
    }
    const n = randInt(3, 13);
    return { q: `√${n * n}`, a: String(n) };
  }

  function buildCmList(n) {
    const out = [];
    const th = cmState.themes.length ? cmState.themes : ['relatifs'];
    for (let i = 0; i < n; i++) out.push(genCmItem(th[i % th.length]));
    return out;
  }

  function openCmChronoModal() {
    renderCmChronoModal();
    const m = document.getElementById('cmChronoModal');
    if (m) m.classList.add('open');
  }
  function closeCmChronoModal() {
    const m = document.getElementById('cmChronoModal');
    if (m) m.classList.remove('open');
  }

  function toggleCmTheme(id) {
    const idx = cmState.themes.indexOf(id);
    if (idx !== -1) {
      if (cmState.themes.length > 1) cmState.themes.splice(idx, 1);
    } else {
      if (cmState.themes.length >= 4) cmState.themes.shift();
      cmState.themes.push(id);
    }
    renderCmChronoModal();
  }

  function printCmChronoPdf() {
    const listA = buildCmList(cmState.count);
    const listB = cmState.modeAB ? buildCmList(cmState.count) : listA;

    const halfHtml = (label, list) => `
      <div class="half-sheet">
        <div class="half-hdr">
          <div>
            <strong>🧮 CALCUL MENTAL CHRONO • 4<sup>e</sup> (${label})</strong>
            <div style="font-size:8.2pt; color:#475569;">Collège Paul Hermann • Sans calculatrice</div>
          </div>
          <div class="score-box">⏱️ Temps : ___:___ &nbsp;|&nbsp; 🏆 Score : ___ / ${list.length}</div>
        </div>
        <div class="id-line">Nom &amp; Prénom : _____________________________ &nbsp;&nbsp; Classe : 4<sup>e</sup> ___ &nbsp;&nbsp; Date : ___/___/20__</div>
        <table class="cm-tbl">
          <thead><tr><th style="width:36px;">N°</th><th>Calcul à effectuer</th><th style="width:150px;">Ta réponse</th></tr></thead>
          <tbody>
            ${list.map((it, i) => `<tr><td><strong>${i + 1}</strong></td><td style="text-align:left; font-weight:800;">${esc(it.q)}</td><td></td></tr>`).join('')}
          </tbody>
        </table>
      </div>`;

    const corrHtml = `
      <div class="page-break">
        <h2 style="margin:0 0 10px 0; color:#1e3a8a;">✅ Corrigé Express — Calcul Mental Chrono</h2>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
          <div>
            <h3 style="margin:0 0 6px 0;">Sujet A</h3>
            <ol style="margin:0; padding-left:18px; font-size:9.5pt;">${listA.map(it => `<li>${esc(it.q)} = <strong>${esc(it.a)}</strong></li>`).join('')}</ol>
          </div>
          <div>
            <h3 style="margin:0 0 6px 0;">${cmState.modeAB ? 'Sujet B' : 'Sujet A (copie)'}</h3>
            <ol style="margin:0; padding-left:18px; font-size:9.5pt;">${listB.map(it => `<li>${esc(it.q)} = <strong>${esc(it.a)}</strong></li>`).join('')}</ol>
          </div>
        </div>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Calcul Mental Chrono 4e (2/A4)</title>
      <style>
        @page { size: A4 portrait; margin: 9mm; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.4pt; }
        .half-sheet { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 9px 11px; margin-bottom: 8px; page-break-inside: avoid; }
        .half-hdr { display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 6px; font-size: 10pt; color: #1e3a8a; }
        .score-box { background: #eef2ff; border: 1.2px solid #818cf8; border-radius: 7px; padding: 3px 8px; font-size: 8.5pt; font-weight: 900; color: #1e1b4b; }
        .id-line { font-size: 8.6pt; font-weight: 700; margin-bottom: 6px; color: #334155; }
        .cm-tbl { width: 100%; border-collapse: collapse; font-size: 9.2pt; }
        .cm-tbl th, .cm-tbl td { border: 1.3px solid #334155; padding: 4px 8px; text-align: center; }
        .cm-tbl th { background: #e2e8f0; font-weight: 900; }
        .cut-line { border-top: 1.5px dashed #64748b; text-align: center; font-size: 8pt; color: #64748b; margin: 10px 0; padding-top: 2px; }
        .page-break { page-break-before: always; }
      </style></head><body>
      ${halfHtml('Sujet A', listA)}
      <div class="cut-line">✂️ Découper ici (2 fiches par feuille A4)</div>
      ${halfHtml(cmState.modeAB ? 'Sujet B' : 'Sujet A', listB)}
      ${cmState.includeCorr ? corrHtml : ''}
      </body></html>`;

    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderCmChronoModal() {
    const body = document.getElementById('cmChronoModalBody');
    if (!body) return;
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:11px;">
        <div>
          <div style="font-size:0.84rem; font-weight:900; margin-bottom:6px;">🎯 Choisis 1 à 4 thèmes (${cmState.themes.length}/4) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(175px, 1fr)); gap:7px;">
            ${CM_THEMES.map(t => {
              const on = cmState.themes.includes(t.id);
              return `<button type="button" onclick="toggleCmTheme('${t.id}')" style="text-align:left; padding:8px 10px; border-radius:9px; border:1.5px solid ${on ? '#4f46e5' : 'var(--border-color)'}; background:${on ? '#eef2ff' : 'var(--bg-subtle)'}; color:${on ? '#1e1b4b' : 'var(--text-main)'}; font-weight:800; font-size:0.82rem; cursor:pointer; font-family:inherit;">${on ? '✅' : '⬜'} ${t.label}</button>`;
            }).join('')}
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center; font-size:0.85rem; font-weight:800;">
          <label>Questions :
            <select class="hub-select" onchange="cmSetOpt('count', Number(this.value))">
              <option value="10" ${cmState.count === 10 ? 'selected' : ''}>10 calculs (3–4 min)</option>
              <option value="15" ${cmState.count === 15 ? 'selected' : ''}>15 calculs (5 min)</option>
            </select>
          </label>
          <label style="cursor:pointer;"><input type="checkbox" ${cmState.modeAB ? 'checked' : ''} onchange="cmSetOpt('ab', this.checked)"> 🔀 Sujets A &amp; B différents (anti-triche)</label>
          <label style="cursor:pointer;"><input type="checkbox" ${cmState.includeCorr ? 'checked' : ''} onchange="cmSetOpt('corr', this.checked)"> ✅ Corrigé express (page 2)</label>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printCmChronoPdf()">🖨️ Générer la Fiche 2/A4 (Éditable + PDF)</button>
        </div>
      </div>`;
  }

  // Expose API
  window.openVfxModal = openVfxModal;
  window.closeVfxModal = closeVfxModal;
  window.startVfxGame = startVfxGame;
  window.setVfxCount = setVfxCount;
  window.answerVfx = answerVfx;
  window.nextVfxQ = nextVfxQ;
  window.copyVfxCode = copyVfxCode;

  window.renderCoachRattrapage = renderCoachRattrapage;
  window.launchCoachSession = launchCoachSession;
  window.closeCoachSession = () => { coachState.open = false; renderCoachRattrapage(); };
  window.coachReveal = () => { coachState.revealed = true; renderCoachRattrapage(); };
  window.coachRateCurrent = coachRateCurrent;

  window.openCmChronoModal = openCmChronoModal;
  window.closeCmChronoModal = closeCmChronoModal;
  window.toggleCmTheme = toggleCmTheme;
  window.cmSetOpt = (k, v) => { if (k === 'count') cmState.count = v; else if (k === 'ab') cmState.modeAB = !!v; else cmState.includeCorr = !!v; };
  window.printCmChronoPdf = printCmChronoPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(renderCoachRattrapage, 160));
  } else {
    setTimeout(renderCoachRattrapage, 160);
  }
})();
