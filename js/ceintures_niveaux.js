/* ==========================================================================
 * CEINTURES DE CALCUL MULTI-NIVEAUX (CE2-CM1, CM2, 6e, 5e, 4e) — v214
 * Collège Paul Hermann (Différenciation & Consolidation Cycle 2 / Cycle 3 / Cycle 4)
 * - 5 niveaux progressifs (38 paliers au total) :
 *     1. 🌱 CE2–CM1 (7 ceintures : cm1_blanche -> cm1_noire)
 *     2. 🌿 CM2     (7 ceintures : cm2_blanche -> cm2_noire)
 *     3. 📘 6e      (7 ceintures : 6e_blanche  -> 6e_noire)
 *     4. 📙 5e      (7 ceintures : 5e_blanche  -> 5e_noire)
 *     5. 📕 4e      (7 ceintures + 3 DAN existants : blanche -> dan3)
 * - 100 % rétro-compatible avec ph_maths4e_belts_v1, Suivi classe, TBI & PDF A/B
 * ========================================================================== */
(function () {
  'use strict';

  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pk = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtFr = (n) => {
    const val = typeof n === 'number' ? Number(n.toFixed(4)) : n;
    return String(val).replace('.', ',');
  };
  const fRel = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const fracHtml = (n, d) => (typeof window.MathTools !== 'undefined' && window.MathTools.frac)
    ? window.MathTools.frac(String(n), String(d))
    : `${n}/${d}`;

  const BELT_LEVELS_META = [
    { id: 'tables', label: 'Tables (2–10)', icon: '✖️', title: 'Spécial Tables de Multiplication (2 → 10)', sub: '7 ceintures dédiées aux tables de 2 à 10 avec minuteur dégressif selon ton niveau (de 2 min jusqu’à 45 s !)', accent: '#e11d48', bg: '#fff1f2', border: '#fda4af' },
    { id: 'cm1', label: 'CE2–CM1', icon: '🌱', title: 'Consolidation CE2–CM1', sub: 'Bases du calcul mental : additions, compléments à 10/20/100, tables, doubles/moitiés/quarts & divisions simples', accent: '#16a34a', bg: '#f0fdf4', border: '#86efac' },
    { id: 'cm2', label: 'CM2',     icon: '🌿', title: 'Fondamentaux CM2',      sub: 'Décimaux (+/−), ×/÷ 10-100-1 000, fractions simples, ×0,5, division euclidienne, conversions & périmètres', accent: '#0d9488', bg: '#f0fdfa', border: '#5eead4' },
    { id: '6e',  label: '6e',      icon: '📘', title: 'Palier 6e',             sub: 'Calcul astucieux (+9/+19/−9), décimaux (×), ×/÷ 0,1 et 0,01, fractions égales, pourcentages simples & aires', accent: '#2563eb', bg: '#eff6ff', border: '#93c5fd' },
    { id: '5e',  label: '5e',      icon: '📙', title: 'Palier 5e',             sub: 'Priorités opératoires, relatifs (+/−), fractions (dénominateurs multiples), calcul littéral 5e & angles', accent: '#d97706', bg: '#fffbeb', border: '#fcd34d' },
    { id: '4e',  label: '4e',      icon: '📕', title: 'Programme 4e + 3 DAN',  sub: 'Relatifs (×/÷), fractions (×/÷), puissances, carrés/racines, équations & Grand Mix 4e', accent: '#4f46e5', bg: '#eef2ff', border: '#a5b4fc' }
  ];

  const COLORS = {
    blanche: { shortName: 'Blanche', emoji: '⬜', color: '#475569', bg: '#f8fafc', border: '#94a3b8' },
    jaune:   { shortName: 'Jaune',   emoji: '🟨', color: '#a16207', bg: '#fefce8', border: '#eab308' },
    orange:  { shortName: 'Orange',  emoji: '🟧', color: '#c2410c', bg: '#fff7ed', border: '#f97316' },
    verte:   { shortName: 'Verte',   emoji: '🟩', color: '#15803d', bg: '#f0fdf4', border: '#22c55e' },
    bleue:   { shortName: 'Bleue',   emoji: '🟦', color: '#1d4ed8', bg: '#eff6ff', border: '#3b82f6' },
    marron:  { shortName: 'Marron',  emoji: '🟫', color: '#78350f', bg: '#fef3c7', border: '#92400e' },
    noire:   { shortName: 'Noire',   emoji: '⬛', color: '#0f172a', bg: '#e2e8f0', border: '#0f172a' }
  };

  function formatBeltDurLabel(sec) {
    const s = Math.max(1, Math.round(Number(sec) || 180));
    const m = Math.floor(s / 60);
    const r = s % 60;
    if (m === 0) return `${r} s`;
    if (r === 0) return `${m} min`;
    return `${m} min ${String(r).padStart(2, '0')}`;
  }

  function mkBelt(level, colKey, desc, skills, tips, extra) {
    const c = COLORS[colKey];
    const lvlMeta = BELT_LEVELS_META.find(l => l.id === level);
    const lbl = lvlMeta ? lvlMeta.label : level.toUpperCase();
    const opt = extra && typeof extra === 'object' ? extra : {};
    return {
      id: `${level}_${colKey}`,
      level,
      levelLabel: lbl,
      name: `Ceinture ${c.shortName} (${lbl})`,
      shortName: c.shortName,
      emoji: c.emoji,
      color: c.color,
      bg: c.bg,
      border: c.border,
      nbQ: opt.nbQ || 10,
      durationSec: opt.durationSec || 180,
      passScore: opt.passScore || 8,
      isDan: false,
      desc,
      skills,
      tips: tips || []
    };
  }

  const LOWER_BELTS = [
    /* ==================== ✖️ SPÉCIAL TABLES DE MULTIPLICATION (2 → 10) — CHRONO DÉGRESSIF ==================== */
    mkBelt('tables', 'blanche',
      'Tables de départ (2, 3, 4, 5 et 10) • 10 Q en 2 min (12 s/Q) — Seuil 8/10',
      ['Tables 2, 3, 4, 5, 10', '⏳ 2 min', '10 questions'],
      ['× 2 = le double ; × 4 = le double du double ; × 5 = la moitié de × 10 (se termine toujours par 0 ou 5).', '× 10 : ajoute simplement un 0 à droite !'],
      { nbQ: 10, durationSec: 120, passScore: 8 }
    ),
    mkBelt('tables', 'jaune',
      'Tables de 2 à 6 et 10 • 10 Q en 1 min 45 (10,5 s/Q) — Seuil 8/10',
      ['Tables 2 à 6 & 10', '⏳ 1 min 45', '10 questions'],
      ['Pour × 6, calcule × 5 puis ajoute une fois le nombre (ex : 6 × 7 = 35 + 7 = 42).', 'La multiplication est commutative : 3 × 8 = 8 × 3 = 24 !'],
      { nbQ: 10, durationSec: 105, passScore: 8 }
    ),
    mkBelt('tables', 'orange',
      'Les grandes tables (6, 7, 8 et 9) • 10 Q en 1 min 30 (9 s/Q) — Seuil 8/10',
      ['Tables 6, 7, 8, 9', '⏳ 1 min 30', '10 questions'],
      ['Table de 9 : calcule × 10 puis enlève une fois le nombre (ex : 9 × 7 = 70 − 7 = 63).', 'Retiens les 4 duos stars : 6 × 7 = 42 • 6 × 8 = 48 • 7 × 8 = 56 • 8 × 9 = 72 !'],
      { nbQ: 10, durationSec: 90, passScore: 8 }
    ),
    mkBelt('tables', 'verte',
      'Toutes les tables de 2 à 10 mélangées • 12 Q en 1 min 20 (6,7 s/Q) — Seuil 10/12',
      ['Toutes tables (2 → 10)', '⏳ 1 min 20', '12 questions'],
      ['Connais les carrés par cœur (6×6=36, 7×7=49, 8×8=64, 9×9=81) : ils servent de repères rapides !'],
      { nbQ: 12, durationSec: 80, passScore: 10 }
    ),
    mkBelt('tables', 'bleue',
      'Tables 2 à 10 + multiplications à trou (ex : 7 × ? = 56) • 12 Q en 1 min 05 (5,4 s/Q) — Seuil 10/12',
      ['Tables 2 → 10', 'Multiplications à trou', '⏳ 1 min 05'],
      ['Pour 8 × ? = 56, demande-toi : « Dans la table de 8, qu’est-ce qui donne 56 ? » → 7 !'],
      { nbQ: 12, durationSec: 65, passScore: 10 }
    ),
    mkBelt('tables', 'marron',
      'Sprint Tables (2 à 10) + divisions exactes (ex : 63 ÷ 7 = ?) • 15 Q en 1 min (4 s/Q) — Seuil 13/15',
      ['Sprint 2 → 10', 'Divisions exactes', '⏳ 1 min (15 Q)'],
      ['La division exacte est simplement la table de multiplication à l’envers : 63 ÷ 7 = 9 car 7 × 9 = 63 !'],
      { nbQ: 15, durationSec: 60, passScore: 13 }
    ),
    mkBelt('tables', 'noire',
      'Défi Éclair Ultime : tables 2 à 10, trous & divisions exactes • 15 Q en 45 s (3 s/Q) — Seuil 14/15',
      ['Défi Éclair 2 → 10', 'Trous & Divisions', '⏳ 45 s (15 Q)'],
      ['Objectif réflexe automatique : moins de 3 secondes par calcul, indispensable pour les fractions et le calcul littéral !'],
      { nbQ: 15, durationSec: 45, passScore: 14 }
    ),

    /* ==================== 🌱 NIVEAU CE2 – CM1 ==================== */
    mkBelt('cm1', 'blanche',
      'Additions simples, soustractions jusqu’à 20 et compléments à 10 ou à 20',
      ['Additions (+)', 'Compléments à 10 & 20', 'Soustractions simples'],
      ['Complément à 10 : connais par cœur les couples (1+9, 2+8, 3+7, 4+6, 5+5).', 'Pour 8 + 7, passe par 10 : 8 + 2 = 10, puis 10 + 5 = 15.']
    ),
    mkBelt('cm1', 'jaune',
      'Tables de 2, 3, 4, 5, 10, doubles et soustractions sans retenue',
      ['Tables 2, 3, 4, 5, 10', 'Doubles (≤ 35)', 'Soustractions rapides'],
      ['Multiplier par 2 = doubler ; multiplier par 5 = moitié de ×10 ; multiplier par 4 = doubler deux fois.']
    ),
    mkBelt('cm1', 'orange',
      'Additions et soustractions jusqu’à 100 (dont +9) et compléments à 100',
      ['Sommes ≤ 100', 'Différences ≤ 100', 'Compléments à 100'],
      ['Complément à 100 de 37 : d’abord 37 → 40 (+3), puis 40 → 100 (+60), total 63 !', 'Astuce +9 : ajoute 10 puis retire 1.']
    ),
    mkBelt('cm1', 'verte',
      'Toutes les tables de multiplication (2 à 9) et multiplier par 10 ou 100',
      ['Tables 6, 7, 8, 9', 'Toutes tables (2 à 9)', '× 10 et × 100'],
      ['Dans la table de 9, la somme des chiffres du résultat vaut toujours 9 (ex : 9 × 7 = 63 → 6 + 3 = 9).', 'Multiplier un entier par 10 ajoute un zéro à droite ; par 100 ajoute deux zéros.']
    ),
    mkBelt('cm1', 'bleue',
      'Divisions exactes (tables inversées), moitiés, triples et quarts',
      ['Divisions exactes', 'Moitié & Quart', 'Triple'],
      ['Diviser par 4, c’est prendre la moitié de la moitié (ex : quart de 28 → 14 → 7).', 'Pour 42 ÷ 6, cherche : « 6 fois combien fait 42 ? » → 7.']
    ),
    mkBelt('cm1', 'marron',
      'Calcul avec des centaines, multiplications par 20/30/50 et conversions simples (h/min)',
      ['Centaines (+ / −)', '× 20, × 30, × 50', 'Heures → minutes'],
      ['1 heure = 60 minutes ; 1 h 30 = 90 min ; 2 h = 120 min.', 'Pour 7 × 30 : calcule 7 × 3 = 21 puis ajoute un zéro → 210.']
    ),
    mkBelt('cm1', 'noire',
      'Grand Mix CE2–CM1 : tables, divisions exactes, compléments à 100, doubles/quarts & durées',
      ['Mix complet CE2–CM1', 'Rapidité mentale', 'Sans calculatrice'],
      ['Relis bien le signe de l’opération (+, −, ×, ÷) avant de répondre !']
    ),

    /* ==================== 🌿 NIVEAU CM2 ==================== */
    mkBelt('cm2', 'blanche',
      'Tables rapides (× et ÷ exactes), compléments à 100 et compléments à 1 000',
      ['Tables × & ÷', 'Compléments à 100', 'Compléments à 1 000'],
      ['Complément à 1 000 de 360 : 360 → 400 (+40), puis 400 → 1 000 (+600) → 640.']
    ),
    mkBelt('cm2', 'jaune',
      'Additions et soustractions de nombres décimaux simples (dixièmes)',
      ['Décimaux (+)', 'Décimaux (−)', 'Compléments à l’entier'],
      ['Aligne mentalement les dixièmes avec les dixièmes et les unités avec les unités : 2,7 + 1,5 = 3 + 1,2 = 4,2.']
    ),
    mkBelt('cm2', 'orange',
      'Multiplier et diviser un entier ou un décimal par 10, 100 ou 1 000',
      ['× 10, × 100, × 1 000', '÷ 10, ÷ 100, ÷ 1 000', 'Décalage de virgule'],
      ['× 10 décale les chiffres d’un rang vers la gauche (le nombre grandit) ; ÷ 10 les décale vers la droite (le nombre diminue).']
    ),
    mkBelt('cm2', 'verte',
      'Fractions simples : demi, tiers, quart, dixième d’un nombre & écritures décimales usuelles',
      [`${fracHtml(1,2)}, ${fracHtml(1,3)}, ${fracHtml(1,4)}, ${fracHtml(1,10)}`, `${fracHtml(3,4)}, ${fracHtml(2,3)} d’un nombre`, 'Fractions ↔ Décimaux'],
      [`Prendre ${fracHtml(3,4)} de 20 : d’abord ${fracHtml(1,4)} de 20 = 5, puis 3 × 5 = 15.`, `À connaître par cœur : ${fracHtml(1,2)} = 0,5 ; ${fracHtml(1,4)} = 0,25 ; ${fracHtml(3,4)} = 0,75 ; ${fracHtml(1,10)} = 0,1.`]
    ),
    mkBelt('cm2', 'bleue',
      'Calcul astucieux (× 5, × 50, × 0,5) & division euclidienne (quotient et reste)',
      ['× 5 / × 50', '× 0,5 (= ÷ 2)', 'Quotient & Reste'],
      ['Multiplier par 0,5 revient à prendre la moitié (÷ 2).', 'Dans 29 ÷ 4 : 4 × 7 = 28, donc quotient = 7 et reste = 1.']
    ),
    mkBelt('cm2', 'marron',
      'Conversions d’unités usuelles (m/cm, kg/g, L/cL) & périmètres (carré, rectangle)',
      ['Longueurs & Masses', 'Contenances', 'Périmètre rectangle'],
      ['1 km = 1 000 m ; 1 m = 100 cm ; 1 kg = 1 000 g ; 1 L = 100 cL.', 'Périmètre d’un rectangle = 2 × (Longueur + largeur).']
    ),
    mkBelt('cm2', 'noire',
      'Grand Mix CM2 : décimaux, ×/÷ 10-100-1 000, fractions simples, conversions & périmètres',
      ['Mix complet CM2', 'Décimaux & Fractions', 'Conversions & Mesures'],
      ['Vérifie toujours si ton résultat est cohérent (ordre de grandeur) !']
    ),

    /* ==================== 📘 NIVEAU 6e ==================== */
    mkBelt('6e', 'blanche',
      'Calcul mental astucieux (+19, −9), regroupements malins (25 × 4) et divisions exactes',
      ['Astuces +19 / −9', 'Regroupements malins', 'Tables & Divisions'],
      ['Pour ajouter 19, ajoute 20 puis retire 1. Retiens 25 × 4 = 100 et 125 × 8 = 1 000 !']
    ),
    mkBelt('6e', 'jaune',
      'Opérations sur les nombres décimaux (× par un entier, compléments à 1, soustractions)',
      ['Décimal × Entier', 'Compléments à 1', 'Décimaux (+ / −)'],
      ['Pour 0,4 × 7 : calcule 4 × 7 = 28 puis place 1 chiffre après la virgule → 2,8.', 'Complément à 1 de 0,35 : pense à 100 − 35 = 65 → 0,65.']
    ),
    mkBelt('6e', 'orange',
      'Multiplier et diviser par 10, 100, 1 000, 0,1 et 0,01',
      ['× 0,1 (= ÷ 10)', '× 0,01 (= ÷ 100)', '÷ 0,1 (= × 10) & × 1 000'],
      ['Multiplier par 0,1 revient à diviser par 10 ! Multiplier par 0,01 revient à diviser par 100 !']
    ),
    mkBelt('6e', 'verte',
      'Fractions de 6e : fractions égales, fraction d’une quantité, sommes de même dénominateur',
      ['Fractions égales', 'Fraction d’un nombre', 'Sommes même dénom.'],
      ['Pour obtenir une fraction égale, multiplie (ou divise) le numérateur ET le dénominateur par le même nombre.', 'Même dénominateur : on additionne uniquement les numérateurs !']
    ),
    mkBelt('6e', 'bleue',
      'Pourcentages simples (10 %, 20 %, 25 %, 50 %) & critères de divisibilité (3, 9)',
      ['10 %, 25 %, 50 %', '20 % d’un nombre', 'Critères 3 & 9'],
      ['50 % = ÷ 2 ; 25 % = ÷ 4 ; 10 % = ÷ 10 ; 20 % = 2 × 10 %.', 'Divisible par 3 ou 9 : fais la somme des chiffres du nombre !']
    ),
    mkBelt('6e', 'marron',
      'Aires (rectangle, triangle rectangle) & conversions de durées (h min → min)',
      ['Aire rectangle', 'Aire triangle rectangle', 'Durées (h min → min)'],
      ['Aire d’un triangle rectangle = (base × hauteur) ÷ 2 (la moitié du rectangle !).', 'Pour convertir des heures en minutes : multiplie les heures par 60 puis ajoute les minutes.']
    ),
    mkBelt('6e', 'noire',
      'Grand Mix 6e : décimaux, ×0,1/0,01, fractions, pourcentages, aires & durées',
      ['Mix complet 6e', 'Prêt pour le Cycle 4', 'Sans calculatrice'],
      ['Vérifie bien les unités (cm², min) et la place de la virgule !']
    ),

    /* ==================== 📙 NIVEAU 5e ==================== */
    mkBelt('5e', 'blanche',
      'Priorités opératoires : enchaînements avec ×, ÷ et parenthèses',
      ['Priorité × / ÷', 'Parenthèses d’abord', 'Enchaînements 5e'],
      ['Ordre des priorités : 1) Parenthèses ( ), 2) Multiplications / Divisions, 3) Additions / Soustractions de gauche à droite.']
    ),
    mkBelt('5e', 'jaune',
      'Nombres relatifs (5e) : additions de deux relatifs (même signe et signes contraires) & opposé',
      ['Relatifs : même signe', 'Relatifs : signes contraires', 'Opposé d’un nombre'],
      ['Même signe : on garde le signe commun et on ADDITIONNE (ex : −4 + (−7) = −11).', 'Signes contraires : on garde le signe du plus « fort » et on SOUSTRAIT (ex : −9 + 4 = −5).']
    ),
    mkBelt('5e', 'orange',
      'Nombres relatifs (5e) : soustractions, règle a − (−b) = a + b & sommes de 3 termes',
      ['Soustraire un positif', 'Soustraire un négatif', 'Sommes de 3 termes'],
      ['Soustraire un nombre revient à ajouter son opposé : 5 − (−3) = 5 + 3 = 8 ; −4 − 6 = −10.']
    ),
    mkBelt('5e', 'verte',
      'Fractions (5e) : simplifications, additions & soustractions (dénominateurs multiples)',
      ['Simplifier une fraction', 'Même dénominateur', 'Dénominateurs multiples'],
      [`Si un dénominateur est multiple de l’autre (ex : ${fracHtml(1,2)} + ${fracHtml(3,8)}), transforme ${fracHtml(1,2)} en ${fracHtml(4,8)} puis additionne : ${fracHtml(7,8)} !`]
    ),
    mkBelt('5e', 'bleue',
      'Calcul littéral (5e) : substitution, réduction simple (ax + bx) & distributivité simple',
      ['Calculer pour x = ...', 'Réduire ax + bx', 'Développer k(x + a)'],
      ['Dans 3x + 5, le signe × est sous-entendu : pour x = 4, 3 × 4 + 5 = 17.', 'Distributivité : k(x + a) = kx + ka (pense aux deux flèches !).']
    ),
    mkBelt('5e', 'marron',
      'Proportionnalité (passage à l’unité), pourcentages (20 %, 30 %, 40 %) & angles d’un triangle',
      ['Proportionnalité simple', '20 %, 30 %, 40 %', 'Angles d’un triangle (180°)'],
      ['Dans tout triangle, la somme des 3 angles vaut toujours 180° !', 'Dans un triangle rectangle, les deux angles aigus font 90° à eux deux.']
    ),
    mkBelt('5e', 'noire',
      'Grand Mix 5e : priorités, relatifs (+/−), fractions, littéral 5e, angles & proportionnalité',
      ['Mix complet 5e', 'Passerelle vers la 4e', 'Sans calculatrice'],
      ['Maîtriser la Ceinture Noire 5e te rend 100 % prêt pour attaquer le parcours 4e !']
    )
  ];

  /* ==================== GÉNÉRATEURS MATHÉMATIQUES PAR NIVEAU ==================== */
  function genCm1Item(colKey) {
    if (colKey === 'noire') return genCm1Item(pk(['jaune', 'orange', 'verte', 'bleue', 'marron']));
    if (colKey === 'blanche') {
      const m = pk(['add1', 'comp10', 'comp20', 'sub1']);
      if (m === 'add1') { const a = rInt(4, 15), b = rInt(3, 9); return { q: `${a} + ${b} = ?`, a: String(a + b), explain: `${a} + ${b} = ${a + b}` }; }
      if (m === 'comp10') { const a = rInt(1, 9); return { q: `Complément à 10 : ${a} + ? = 10`, a: String(10 - a), explain: `${a} + ${10 - a} = 10` }; }
      if (m === 'comp20') { const a = rInt(4, 18); return { q: `Complément à 20 : ${a} + ? = 20`, a: String(20 - a), explain: `${a} + ${20 - a} = 20` }; }
      const a = rInt(11, 20), b = rInt(2, 9); return { q: `${a} − ${b} = ?`, a: String(a - b), explain: `${a} − ${b} = ${a - b}` };
    }
    if (colKey === 'jaune') {
      const m = pk(['tbl', 'dbl', 'sub']);
      if (m === 'tbl') { const a = pk([2, 3, 4, 5, 10]), b = rInt(2, 9); return { q: `${a} × ${b} = ?`, a: String(a * b), explain: `Table de ${a} : ${a} × ${b} = ${a * b}` }; }
      if (m === 'dbl') { const a = rInt(6, 35); return { q: `Quel est le double de ${a} ?`, a: String(a * 2), explain: `Double = × 2 : ${a} × 2 = ${a * 2}` }; }
      const d = rInt(3, 8) * 10 + rInt(5, 9), s = rInt(1, 2) * 10 + rInt(1, 4);
      return { q: `${d} − ${s} = ?`, a: String(d - s), explain: `${d} − ${s} = ${d - s}` };
    }
    if (colKey === 'orange') {
      const m = pk(['add', 'sub', 'comp100', 'plus9']);
      if (m === 'add') { const a = rInt(24, 68), b = rInt(13, 29); return { q: `${a} + ${b} = ?`, a: String(a + b), explain: `${a} + ${b} = ${a + b}` }; }
      if (m === 'sub') { const a = rInt(42, 95), b = rInt(14, 38); return { q: `${a} − ${b} = ?`, a: String(a - b), explain: `${a} − ${b} = ${a - b}` }; }
      if (m === 'comp100') { const a = rInt(14, 88); return { q: `Complément à 100 : ${a} + ? = 100`, a: String(100 - a), explain: `${a} + ${100 - a} = 100` }; }
      const a = rInt(23, 86); return { q: `${a} + 9 = ?`, a: String(a + 9), explain: `Astuce : ${a} + 10 − 1 = ${a + 9}` };
    }
    if (colKey === 'verte') {
      const m = pk(['t69', 'tAll', 'x10', 'x100']);
      if (m === 't69') { const a = pk([6, 7, 8, 9]), b = rInt(3, 9); return { q: `${a} × ${b} = ?`, a: String(a * b), explain: `${a} × ${b} = ${a * b}` }; }
      if (m === 'tAll') { const a = rInt(3, 9), b = rInt(3, 9); return { q: `${a} × ${b} = ?`, a: String(a * b), explain: `${a} × ${b} = ${a * b}` }; }
      if (m === 'x10') { const a = rInt(12, 95); return { q: `${a} × 10 = ?`, a: String(a * 10), explain: `On ajoute un 0 : ${a * 10}` }; }
      const a = rInt(4, 48); return { q: `${a} × 100 = ?`, a: String(a * 100), explain: `On ajoute deux 0 : ${a * 100}` };
    }
    if (colKey === 'bleue') {
      const m = pk(['div', 'half', 'quarter', 'triple']);
      if (m === 'div') { const b = rInt(3, 9), q = rInt(3, 9); return { q: `${b * q} ÷ ${b} = ?`, a: String(q), explain: `${b} × ${q} = ${b * q}` }; }
      if (m === 'half') { const h = rInt(12, 49); return { q: `Quelle est la moitié de ${h * 2} ?`, a: String(h), explain: `${h * 2} ÷ 2 = ${h}` }; }
      if (m === 'quarter') { const q = rInt(3, 18); return { q: `Quel est le quart de ${q * 4} ?`, a: String(q), explain: `Moitié de la moitié : ${q * 4} ÷ 4 = ${q}` }; }
      const a = rInt(5, 25); return { q: `Quel est le triple de ${a} ?`, a: String(a * 3), explain: `Triple = × 3 : ${a} × 3 = ${a * 3}` };
    }
    const m = pk(['cent', 'x20', 'dur']);
    if (m === 'cent') { const a = rInt(2, 7) * 100 + pk([20, 40, 50, 70]), b = rInt(1, 3) * 100 + pk([10, 30, 50]); return { q: `${a} + ${b} = ?`, a: String(a + b), explain: `${a} + ${b} = ${a + b}` }; }
    if (m === 'x20') { const a = rInt(3, 9), k = pk([20, 30, 40, 50]); return { q: `${a} × ${k} = ?`, a: String(a * k), explain: `${a} × ${k / 10} = ${a * (k / 10)}, puis × 10 → ${a * k}` }; }
    const h = pk([1, 2, 3]), mn = pk([0, 10, 15, 20, 30, 45]);
    return { q: `Convertis en minutes : ${h} h${mn ? ` ${mn} min` : ''} = ? min`, a: `${h * 60 + mn} min`, explain: `${h} × 60 + ${mn} = ${h * 60 + mn} min` };
  }

  function genCm2Item(colKey) {
    if (colKey === 'noire') return genCm2Item(pk(['jaune', 'orange', 'verte', 'bleue', 'marron']));
    if (colKey === 'blanche') {
      const m = pk(['mul', 'div', 'c100', 'c1000']);
      if (m === 'mul') { const a = pk([6, 7, 8, 9, 12]), b = rInt(4, 9); return { q: `${a} × ${b} = ?`, a: String(a * b), explain: `${a} × ${b} = ${a * b}` }; }
      if (m === 'div') { const b = rInt(4, 9), q = rInt(4, 9); return { q: `${b * q} ÷ ${b} = ?`, a: String(q), explain: `${b} × ${q} = ${b * q}` }; }
      if (m === 'c100') { const a = rInt(17, 83); return { q: `${a} + ? = 100`, a: String(100 - a), explain: `${a} + ${100 - a} = 100` }; }
      const a = rInt(12, 88) * 10; return { q: `${a} + ? = 1 000`, a: String(1000 - a), explain: `${a} + ${1000 - a} = 1 000` };
    }
    if (colKey === 'jaune') {
      const m = pk(['add', 'sub', 'compInt']);
      if (m === 'add') { const a = rInt(12, 68) / 10, b = rInt(11, 35) / 10; return { q: `${fmtFr(a)} + ${fmtFr(b)} = ?`, a: fmtFr(a + b), explain: `${fmtFr(a)} + ${fmtFr(b)} = ${fmtFr(a + b)}` }; }
      if (m === 'sub') { const b = rInt(11, 34) / 10, a = Number((b + rInt(12, 45) / 10).toFixed(1)); return { q: `${fmtFr(a)} − ${fmtFr(b)} = ?`, a: fmtFr(a - b), explain: `${fmtFr(a)} − ${fmtFr(b)} = ${fmtFr(a - b)}` }; }
      const d = rInt(1, 9) / 10, k = rInt(2, 9);
      const val = Number((k - 1 + d).toFixed(1));
      return { q: `${fmtFr(val)} + ? = ${k}`, a: fmtFr(k - val), explain: `${fmtFr(val)} + ${fmtFr(k - val)} = ${k}` };
    }
    if (colKey === 'orange') {
      const m = pk(['x10', 'x100', 'd10', 'd100']);
      if (m === 'x10') { const a = rInt(12, 89) / 10; return { q: `${fmtFr(a)} × 10 = ?`, a: fmtFr(a * 10), explain: `On décale la virgule d’1 rang vers la droite : ${fmtFr(a * 10)}` }; }
      if (m === 'x100') { const a = rInt(12, 95) / 100; return { q: `${fmtFr(a)} × 100 = ?`, a: fmtFr(a * 100), explain: `On décale la virgule de 2 rangs vers la droite : ${fmtFr(a * 100)}` }; }
      if (m === 'd10') { const a = rInt(12, 95); return { q: `${a} ÷ 10 = ?`, a: fmtFr(a / 10), explain: `On décale d’1 rang vers la gauche : ${fmtFr(a / 10)}` }; }
      const a = rInt(12, 480); return { q: `${a} ÷ 100 = ?`, a: fmtFr(a / 100), explain: `On décale de 2 rangs vers la gauche : ${fmtFr(a / 100)}` };
    }
    if (colKey === 'verte') {
      const m = pk(['unitFrac', 'multiFrac', 'decFrac']);
      if (m === 'unitFrac') {
        const d = pk([2, 3, 4, 5, 10]), q = rInt(2, 12);
        return { q: `Calcule ${fracHtml(1, d)} de ${d * q} :`, a: String(q), explain: `${d * q} ÷ ${d} = ${q}` };
      }
      if (m === 'multiFrac') {
        const pair = pk([[3, 4], [2, 3], [2, 5], [3, 5]]);
        const q = rInt(2, 9), tot = pair[1] * q;
        return { q: `Calcule ${fracHtml(pair[0], pair[1])} de ${tot} :`, a: String(pair[0] * q), explain: `1/${pair[1]} de ${tot} = ${q}, puis × ${pair[0]} = ${pair[0] * q}` };
      }
      const it = pk([[1, 2, '0,5'], [1, 4, '0,25'], [3, 4, '0,75'], [1, 5, '0,2'], [3, 10, '0,3'], [7, 10, '0,7']]);
      return { q: `Écriture décimale de ${fracHtml(it[0], it[1])} :`, a: it[2], explain: `${it[0]} ÷ ${it[1]} = ${it[2]}` };
    }
    if (colKey === 'bleue') {
      const m = pk(['x5', 'x50', 'x05', 'eucl']);
      if (m === 'x5') { const a = rInt(12, 36) * 2; return { q: `${a} × 5 = ?`, a: String(a * 5), explain: `Moitié de ${a} × 10 = ${a * 5}` }; }
      if (m === 'x50') { const a = rInt(4, 18) * 2; return { q: `${a} × 50 = ?`, a: String(a * 50), explain: `Moitié de ${a} × 100 = ${a * 50}` }; }
      if (m === 'x05') { const a = rInt(6, 44) * 2; return { q: `${a} × 0,5 = ?`, a: String(a / 2), explain: `× 0,5 revient à diviser par 2 : ${a} ÷ 2 = ${a / 2}` }; }
      const b = pk([3, 4, 5, 6, 7]), q = rInt(3, 8), r = rInt(1, b - 1);
      return { q: `Dans la division euclidienne de ${b * q + r} par ${b}, quel est le reste ?`, a: String(r), explain: `${b * q + r} = ${b} × ${q} + ${r}, donc reste = ${r}` };
    }
    const m = pk(['mCm', 'kgG', 'lCl', 'perim']);
    if (m === 'mCm') { const v = pk([1.5, 2.4, 3.2, 4.5, 0.8, 1.25]); return { q: `Convertis : ${fmtFr(v)} m = ? cm`, a: `${Math.round(v * 100)} cm`, explain: `1 m = 100 cm → × 100 = ${Math.round(v * 100)} cm` }; }
    if (m === 'kgG') { const v = pk([0.5, 1.2, 2.5, 0.75, 3.4]); return { q: `Convertis : ${fmtFr(v)} kg = ? g`, a: `${Math.round(v * 1000)} g`, explain: `1 kg = 1 000 g → × 1 000 = ${Math.round(v * 1000)} g` }; }
    if (m === 'lCl') { const v = pk([0.5, 1.5, 2.5, 0.25, 0.75, 3]); return { q: `Convertis : ${fmtFr(v)} L = ? cL`, a: `${Math.round(v * 100)} cL`, explain: `1 L = 100 cL → × 100 = ${Math.round(v * 100)} cL` }; }
    const L = rInt(5, 14), l = rInt(2, L - 1);
    return { q: `Périmètre d’un rectangle de ${L} cm sur ${l} cm :`, a: `${2 * (L + l)} cm`, explain: `2 × (${L} + ${l}) = ${2 * (L + l)} cm` };
  }

  function gen6eItem(colKey) {
    if (colKey === 'noire') return gen6eItem(pk(['jaune', 'orange', 'verte', 'bleue', 'marron']));
    if (colKey === 'blanche') {
      const m = pk(['p19', 'm9', 'regroup', 'div']);
      if (m === 'p19') { const a = rInt(23, 78); return { q: `${a} + 19 = ?`, a: String(a + 19), explain: `${a} + 20 − 1 = ${a + 19}` }; }
      if (m === 'm9') { const a = rInt(24, 92); return { q: `${a} − 9 = ?`, a: String(a - 9), explain: `${a} − 10 + 1 = ${a - 9}` }; }
      if (m === 'regroup') { const b = rInt(3, 9); return { q: `25 × ${b} × 4 = ?`, a: String(100 * b), explain: `(25 × 4) × ${b} = 100 × ${b} = ${100 * b}` }; }
      const b = rInt(6, 9), q = rInt(5, 12); return { q: `${b * q} ÷ ${b} = ?`, a: String(q), explain: `${b} × ${q} = ${b * q}` };
    }
    if (colKey === 'jaune') {
      const m = pk(['decMul', 'comp1', 'decSub']);
      if (m === 'decMul') { const a = rInt(2, 9) / 10, b = rInt(3, 9); return { q: `${fmtFr(a)} × ${b} = ?`, a: fmtFr(a * b), explain: `${Math.round(a * 10)} × ${b} = ${Math.round(a * 10) * b}, puis 1 chiffre après la virgule → ${fmtFr(a * b)}` }; }
      if (m === 'comp1') { const c = pk([15, 25, 35, 45, 55, 65, 75, 85, 20, 30, 40, 60, 70, 80]); return { q: `${fmtFr(c / 100)} + ? = 1`, a: fmtFr((100 - c) / 100), explain: `100 − ${c} = ${100 - c} centièmes → ${fmtFr((100 - c) / 100)}` }; }
      const a = rInt(5, 12), b = rInt(11, 39) / 10;
      return { q: `${a} − ${fmtFr(b)} = ?`, a: fmtFr(a - b), explain: `${a} − ${fmtFr(b)} = ${fmtFr(a - b)}` };
    }
    if (colKey === 'orange') {
      const m = pk(['x01', 'x001', 'd01', 'x1000']);
      if (m === 'x01') { const a = rInt(12, 95); return { q: `${a} × 0,1 = ?`, a: fmtFr(a / 10), explain: `× 0,1 = ÷ 10 → ${fmtFr(a / 10)}` }; }
      if (m === 'x001') { const a = rInt(15, 450); return { q: `${a} × 0,01 = ?`, a: fmtFr(a / 100), explain: `× 0,01 = ÷ 100 → ${fmtFr(a / 100)}` }; }
      if (m === 'd01') { const a = rInt(12, 85) / 10; return { q: `${fmtFr(a)} ÷ 0,1 = ?`, a: fmtFr(a * 10), explain: `÷ 0,1 = × 10 → ${fmtFr(a * 10)}` }; }
      const a = rInt(12, 85) / 100; return { q: `${fmtFr(a)} × 1 000 = ?`, a: fmtFr(a * 1000), explain: `Décalage de 3 rangs vers la droite → ${fmtFr(a * 1000)}` };
    }
    if (colKey === 'verte') {
      const m = pk(['eqFrac', 'qtyFrac', 'sameDen']);
      if (m === 'eqFrac') {
        const d = pk([2, 3, 4, 5]), n = rInt(1, d - 1), k = rInt(2, 6);
        return { q: `Complète : ${fracHtml(n, d)} = ${fracHtml('?', d * k)}`, a: String(n * k), explain: `On multiplie haut et bas par ${k} : ${n} × ${k} = ${n * k}` };
      }
      if (m === 'qtyFrac') {
        const d = pk([3, 4, 5, 6]), n = rInt(2, d - 1), q = rInt(3, 10);
        return { q: `Calcule ${fracHtml(n, d)} × ${d * q} :`, a: String(n * q), explain: `(${d * q} ÷ ${d}) × ${n} = ${q} × ${n} = ${n * q}` };
      }
      const d = pk([5, 7, 8, 9, 10]), a = rInt(1, d - 1), b = rInt(1, d - 1);
      const g = gcd(a + b, d);
      const ans = (d / g === 1) ? String((a + b) / g) : `${(a + b) / g}/${d / g}`;
      return { q: `${fracHtml(a, d)} + ${fracHtml(b, d)} = ?`, a: ans, explain: `Même dénominateur : ${fracHtml(`${a} + ${b}`, d)} = ${fracHtml(a + b, d)}${g > 1 ? ` = ${d / g === 1 ? (a + b) / g : fracHtml((a + b) / g, d / g)}` : ''}` };
    }
    if (colKey === 'bleue') {
      const m = pk(['pct10', 'pct25', 'pct50', 'pct20', 'divCrit']);
      if (m === 'pct10') { const v = rInt(3, 28) * 10; return { q: `10 % de ${v} = ?`, a: String(v / 10), explain: `10 % = ÷ 10 → ${v / 10}` }; }
      if (m === 'pct25') { const v = rInt(3, 24) * 4; return { q: `25 % de ${v} = ?`, a: String(v / 4), explain: `25 % = ÷ 4 → ${v / 4}` }; }
      if (m === 'pct50') { const v = rInt(12, 98) * 2; return { q: `50 % de ${v} = ?`, a: String(v / 2), explain: `50 % = ÷ 2 → ${v / 2}` }; }
      if (m === 'pct20') { const v = rInt(2, 15) * 10; return { q: `20 % de ${v} = ?`, a: String((v * 2) / 10), explain: `10 % = ${v / 10}, donc 20 % = ${(v * 2) / 10}` }; }
      const c = pk([3, 9]), ok = Math.random() < 0.5;
      const base = rInt(4, 30) * c + (ok ? 0 : rInt(1, c - 1));
      return { q: `${base} est-il divisible par ${c} ?`, a: ok ? 'Oui' : 'Non', quickChoices: ['Oui', 'Non'], explain: `Somme des chiffres de ${base} = ${String(base).split('').reduce((s, ch) => s + Number(ch), 0)}` };
    }
    const m = pk(['aireRect', 'aireTri', 'durMin']);
    if (m === 'aireRect') { const L = rInt(4, 12), l = rInt(3, 9); return { q: `Aire d’un rectangle de ${L} cm par ${l} cm :`, a: `${L * l} cm²`, explain: `L × l = ${L} × ${l} = ${L * l} cm²` }; }
    if (m === 'aireTri') { const b = rInt(2, 7) * 2, h = rInt(3, 9); return { q: `Aire d’un triangle rectangle de côtés droits ${b} cm et ${h} cm :`, a: `${(b * h) / 2} cm²`, explain: `(${b} × ${h}) ÷ 2 = ${(b * h) / 2} cm²` }; }
    const h = pk([1, 2, 3]), r = pk([10, 15, 20, 25, 30, 40, 45]);
    return { q: `Convertis en minutes : ${h} h ${r} min = ? min`, a: `${h * 60 + r} min`, explain: `${h} × 60 + ${r} = ${h * 60 + r} min` };
  }

  function gen5eItem(colKey) {
    if (colKey === 'noire') return gen5eItem(pk(['blanche', 'jaune', 'orange', 'verte', 'bleue', 'marron']));
    if (colKey === 'blanche') {
      const m = pk(['prio1', 'prio2', 'prioPar']);
      if (m === 'prio1') { const a = rInt(2, 12), b = rInt(2, 8), c = rInt(2, 7); return { q: `${a} + ${b} × ${c} = ?`, a: String(a + b * c), explain: `Multiplication prioritaire : ${a} + ${b * c} = ${a + b * c}` }; }
      if (m === 'prio2') { const b = rInt(2, 6), c = rInt(2, 6), a = b * c + rInt(2, 15); return { q: `${a} − ${b} × ${c} = ?`, a: String(a - b * c), explain: `${a} − ${b * c} = ${a - b * c}` }; }
      const a = rInt(2, 6), b = rInt(2, 8), c = rInt(2, 6); return { q: `${a} × (${b} + ${c}) = ?`, a: String(a * (b + c)), explain: `Parenthèses d’abord : ${a} × ${b + c} = ${a * (b + c)}` };
    }
    if (colKey === 'jaune') {
      const m = pk(['sameNeg', 'diffSign', 'opp']);
      if (m === 'sameNeg') { const a = rInt(2, 12), b = rInt(2, 12); return { q: `(−${a}) + (−${b}) = ?`, a: fRel(-(a + b)), explain: `Deux négatifs : on garde − et on additionne → −${a + b}` }; }
      if (m === 'diffSign') {
        const a = rInt(2, 14), b = rInt(2, 14);
        const negFirst = Math.random() < 0.5;
        const val = negFirst ? (-a + b) : (a - b);
        return { q: negFirst ? `(−${a}) + (+${b}) = ?` : `(+${a}) + (−${b}) = ?`, a: fRel(val), explain: `Signes contraires : on soustrait et on garde le signe du plus éloigné de 0 → ${fRel(val)}` };
      }
      const a = rInt(2, 25) * (Math.random() < 0.5 ? -1 : 1);
      return { q: `Quel est l’opposé de ${fRel(a)} ?`, a: fRel(-a), explain: `L’opposé change uniquement le signe → ${fRel(-a)}` };
    }
    if (colKey === 'orange') {
      const m = pk(['subPos', 'subNeg', 'sum3']);
      if (m === 'subPos') { const a = rInt(2, 10), b = rInt(a + 2, 18); return { q: `${a} − ${b} = ?`, a: fRel(a - b), explain: `On descend en dessous de 0 → ${fRel(a - b)}` }; }
      if (m === 'subNeg') { const a = rInt(-8, 10), b = rInt(2, 11); return { q: `${fRel(a)} − (−${b}) = ?`, a: fRel(a + b), explain: `Soustraire (−${b}) = ajouter +${b} → ${fRel(a)} + ${b} = ${fRel(a + b)}` }; }
      const a = rInt(-8, -2), b = rInt(3, 10), c = rInt(2, 9);
      return { q: `${fRel(a)} + ${b} − ${c} = ?`, a: fRel(a + b - c), explain: `${fRel(a + b)} − ${c} = ${fRel(a + b - c)}` };
    }
    if (colKey === 'verte') {
      const m = pk(['simp', 'multAdd', 'multSub']);
      if (m === 'simp') {
        const pair = pk([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]]), k = rInt(2, 6);
        return { q: `Simplifie au maximum : ${fracHtml(pair[0] * k, pair[1] * k)}`, a: `${pair[0]}/${pair[1]}`, explain: `On divise haut et bas par ${k} → ${pair[0]}/${pair[1]}` };
      }
      const d1 = pk([2, 3, 4, 5]), k = pk([2, 3]), d2 = d1 * k;
      const n1 = rInt(1, d1 - 1), n2 = rInt(1, d2 - 1);
      const isAdd = (m === 'multAdd') || (n1 * k <= n2);
      const num = isAdd ? (n1 * k + n2) : (n1 * k - n2);
      const g = gcd(num, d2);
      const ans = (d2 / g === 1) ? String(num / g) : `${num / g}/${d2 / g}`;
      return { q: `${fracHtml(n1, d1)} ${isAdd ? '+' : '−'} ${fracHtml(n2, d2)} = ?`, a: ans, explain: `${fracHtml(n1 * k, d2)} ${isAdd ? '+' : '−'} ${fracHtml(n2, d2)} = ${fracHtml(num, d2)}${g > 1 ? ` = ${d2 / g === 1 ? num / g : fracHtml(num / g, d2 / g)}` : ''}` };
    }
    if (colKey === 'bleue') {
      const m = pk(['subst', 'red', 'dist']);
      if (m === 'subst') { const a = rInt(2, 6), b = rInt(1, 9), x = rInt(2, 6); return { q: `Calcule ${a}x + ${b} pour x = ${x} :`, a: String(a * x + b), explain: `${a} × ${x} + ${b} = ${a * x} + ${b} = ${a * x + b}` }; }
      if (m === 'red') { const a = rInt(2, 9), b = rInt(2, 8); return { q: `Réduis : ${a}x + ${b}x`, a: `${a + b}x`, explain: `(${a} + ${b})x = ${a + b}x` }; }
      const k = rInt(2, 6), b = rInt(2, 8); return { q: `Développe : ${k}(x + ${b})`, a: `${k}x + ${k * b}`, explain: `${k}×x + ${k}×${b} = ${k}x + ${k * b}` };
    }
    const m = pk(['angTri', 'angRect', 'pct30', 'prop']);
    if (m === 'angTri') { const a = rInt(35, 75), b = rInt(35, 75); return { q: `Dans un triangle, deux angles mesurent ${a}° et ${b}°. Mesure du 3e angle :`, a: `${180 - a - b}°`, explain: `180° − (${a}° + ${b}°) = ${180 - a - b}°` }; }
    if (m === 'angRect') { const a = rInt(22, 68); return { q: `Dans un triangle rectangle, un angle aigu mesure ${a}°. Mesure de l’autre angle aigu :`, a: `${90 - a}°`, explain: `90° − ${a}° = ${90 - a}°` }; }
    if (m === 'pct30') { const p = pk([20, 30, 40]), v = rInt(3, 12) * 10; return { q: `${p} % de ${v} = ?`, a: String((p * v) / 100), explain: `10 % = ${v / 10}, donc ${p} % = ${(p * v) / 100}` }; }
    const u = rInt(2, 6), pu = rInt(2, 5), q = rInt(3, 8);
    return { q: `${u} cahiers coûtent ${u * pu} €. Combien coûtent ${q} cahiers ?`, a: `${q * pu} €`, explain: `1 cahier = ${pu} €, donc ${q} × ${pu} = ${q * pu} €` };
  }

  function genTablesItem(colKey) {
    const mkMul = (a, b) => {
      const swap = Math.random() < 0.5;
      const x = swap ? b : a, y = swap ? a : b;
      return { q: `${x} × ${y} = ?`, a: String(x * y), explain: `Table de ${Math.min(x, y)} : ${x} × ${y} = ${x * y}` };
    };
    const mkHole = (a, b) => {
      const prod = a * b;
      if (Math.random() < 0.5) {
        return { q: `${a} × ? = ${prod}`, a: String(b), explain: `${a} × ${b} = ${prod}` };
      }
      return { q: `? × ${b} = ${prod}`, a: String(a), explain: `${a} × ${b} = ${prod}` };
    };
    const mkDiv = (a, b) => {
      const prod = a * b;
      return { q: `${prod} ÷ ${a} = ?`, a: String(b), explain: `Car ${a} × ${b} = ${prod}` };
    };

    if (colKey === 'blanche') {
      return mkMul(pk([2, 3, 4, 5, 10]), rInt(2, 10));
    }
    if (colKey === 'jaune') {
      return mkMul(pk([2, 3, 4, 5, 6, 10]), rInt(2, 10));
    }
    if (colKey === 'orange') {
      return mkMul(pk([6, 7, 8, 9]), rInt(2, 10));
    }
    if (colKey === 'verte') {
      const a = Math.random() < 0.65 ? pk([4, 6, 7, 8, 9]) : rInt(2, 10);
      return mkMul(a, rInt(2, 10));
    }
    if (colKey === 'bleue') {
      const a = Math.random() < 0.7 ? pk([4, 6, 7, 8, 9]) : rInt(2, 10);
      const b = rInt(2, 10);
      return Math.random() < 0.45 ? mkHole(a, b) : mkMul(a, b);
    }
    if (colKey === 'marron') {
      const a = Math.random() < 0.75 ? pk([6, 7, 8, 9]) : rInt(2, 10);
      const b = rInt(2, 10);
      return Math.random() < 0.45 ? mkDiv(a, b) : mkMul(a, b);
    }
    // noire : mix ultime (×, trous, ÷) centré sur 3..10 (fort poids 6..9)
    const a = Math.random() < 0.78 ? pk([6, 7, 8, 9]) : rInt(3, 10);
    const b = rInt(2, 10);
    const kind = pk(['mul', 'hole', 'div']);
    if (kind === 'hole') return mkHole(a, b);
    if (kind === 'div') return mkDiv(a, b);
    return mkMul(a, b);
  }

  function genLowerLevelBelt10Questions(beltId) {
    const m = String(beltId || '').match(/^(tables|cm1|cm2|6e|5e)_([a-z]+)$/);
    if (!m) return null;
    const [, lvl, colKey] = m;
    const beltObj = LOWER_BELTS.find(b => b.id === beltId);
    const targetN = (beltObj && beltObj.nbQ) ? beltObj.nbQ : 10;
    const fn = lvl === 'tables'
      ? genTablesItem
      : (lvl === 'cm1' ? genCm1Item : (lvl === 'cm2' ? genCm2Item : (lvl === '6e' ? gen6eItem : gen5eItem)));
    const list = [];
    const seen = new Set();
    let guard = 0;
    while (list.length < targetN && guard < targetN * 14) {
      guard++;
      const item = fn(colKey);
      if (item && !seen.has(item.q)) {
        seen.add(item.q);
        list.push(item);
      }
    }
    return list;
  }

  function getBeltsForLevel(levelId) {
    if (levelId === '4e') {
      return (typeof window.CALC_BELTS_UNIFIED !== 'undefined' && Array.isArray(window.CALC_BELTS_UNIFIED))
        ? window.CALC_BELTS_UNIFIED.map(b => ({ ...b, level: '4e', levelLabel: '4e' }))
        : [];
    }
    return LOWER_BELTS.filter(b => b.level === levelId);
  }

  function findBeltById(beltId) {
    const lower = LOWER_BELTS.find(b => b.id === beltId);
    if (lower) return lower;
    if (typeof window.CALC_BELTS_UNIFIED !== 'undefined' && Array.isArray(window.CALC_BELTS_UNIFIED)) {
      const f4 = window.CALC_BELTS_UNIFIED.find(b => b.id === beltId);
      if (f4) return { ...f4, level: '4e', levelLabel: '4e' };
    }
    return null;
  }

  function getLevelForBeltId(beltId) {
    const m = String(beltId || '').match(/^(tables|cm1|cm2|6e|5e)_/);
    return m ? m[1] : '4e';
  }

  function formatBeltFullName(b) {
    if (!b) return 'Ceinture';
    if (b.isDan) return b.name;
    if (String(b.name || '').startsWith('Ceinture ')) return b.name;
    return `Ceinture ${b.name}${b.level && b.level !== '4e' ? ` (${b.levelLabel || b.level.toUpperCase()})` : ''}`;
  }

  // Envelopper genUnifiedBelt10Questions pour supporter les 5 niveaux de façon transparente
  const origGen10 = window.genUnifiedBelt10Questions;
  window.genUnifiedBelt10Questions = function (beltId) {
    const low = genLowerLevelBelt10Questions(beltId);
    if (low) return low;
    if (typeof origGen10 === 'function') return origGen10(beltId);
    return [];
  };

  // Envelopper openBeltTipsModal pour afficher les astuces des niveaux CE2-CM1, CM2, 6e et 5e
  function installTipsWrapper() {
    const origTips = window.openBeltTipsModal;
    if (origTips && origTips.__v212Wrapped) return;
    const wrapped = function (beltId, isStudent) {
      const lowBelt = LOWER_BELTS.find(b => b.id === beltId);
      if (!lowBelt) {
        if (typeof origTips === 'function') return origTips(beltId, isStudent);
        return;
      }
      if (isStudent && typeof window.loadBeltGamif === 'function' && typeof window.saveBeltGamif === 'function') {
        try {
          const g = window.loadBeltGamif();
          g.tipsRead = g.tipsRead || {};
          g.tipsRead[beltId] = true;
          window.saveBeltGamif(g);
        } catch (e) {}
      }
      let ov = document.getElementById('phLowerBeltTipsOverlay');
      if (!ov) {
        ov = document.createElement('div');
        ov.id = 'phLowerBeltTipsOverlay';
        ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:9750; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
        ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
        document.body.appendChild(ov);
      }
      ov.innerHTML = `
        <div role="dialog" aria-modal="true" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:540px; width:100%; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid ${lowBelt.border}; padding-bottom:8px;">
            <strong style="font-size:1.04rem; color:${lowBelt.color};">💡 Astuces — ${lowBelt.emoji} ${lowBelt.name}</strong>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phLowerBeltTipsOverlay').style.display='none'">✕</button>
          </div>
          <div style="font-size:0.86rem; font-weight:700; color:#475569;">${lowBelt.desc}</div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${(lowBelt.tips || []).map(t => `<div style="background:${lowBelt.bg}; border:1.5px solid ${lowBelt.border}; border-radius:10px; padding:10px 12px; font-size:0.88rem; font-weight:700; color:#1e293b;">✨ ${t}</div>`).join('')}
          </div>
          <div style="display:flex; justify-content:flex-end; gap:8px;">
            ${isStudent ? `<button type="button" class="btn btn-primary" onclick="document.getElementById('phLowerBeltTipsOverlay').style.display='none'; if(typeof startStudentBelt==='function') startStudentBelt('${lowBelt.id}','train');">🎯 S’entraîner maintenant</button>` : ''}
            <button type="button" class="btn btn-secondary" onclick="document.getElementById('phLowerBeltTipsOverlay').style.display='none'">Fermer</button>
          </div>
        </div>`;
      ov.style.display = 'flex';
    };
    wrapped.__v212Wrapped = true;
    window.openBeltTipsModal = wrapped;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installTipsWrapper);
  } else {
    installTipsWrapper();
  }
  setTimeout(installTipsWrapper, 250);

  window.BELT_LEVELS_META = BELT_LEVELS_META;
  window.LOWER_CALC_BELTS = LOWER_BELTS;
  window.formatBeltDurLabel = formatBeltDurLabel;
  window.PH_BELT_LEVELS = {
    getLevels: () => BELT_LEVELS_META,
    getBeltsForLevel,
    findBeltById,
    getLevelForBeltId,
    formatBeltFullName,
    formatBeltDurLabel,
    getAllBelts: () => [...LOWER_BELTS, ...getBeltsForLevel('4e')]
  };
})();
