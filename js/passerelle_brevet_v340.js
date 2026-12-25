/* ==========================================================================
 * 🎓 PARCOURS « PASSERELLE 4e → 3e / BREVET » MULTI-CHAPITRES (v338 / v340)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 6 grands scénarios transversaux croisant chacun 3 chapitres dans un même problème DNB
 *   • Échafaudage en 3 étapes enchaînées + schéma SVG dédié + option 🇬🇧 DNL (OFF par défaut)
 *   • +45 XP par scénario réussi, Heatmap, log Cloud PASSERELLE_DNB, Mode Sombre & RGAA
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_passerelle_v1';
  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const fmtFr = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

  function beep(freq, dur) { try { if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur); else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3); } catch (e) {} }
  function announce(msg) { try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {} }
  function speakEn(txt) {
    try {
      if (window.PH_DNL_LEX && window.PH_DNL_LEX.speakEn) { window.PH_DNL_LEX.speakEn(txt); return; }
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(txt || '')); u.lang = 'en-GB'; u.rate = 0.9; window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') return { doneIds: Array.isArray(p.doneIds) ? p.doneIds : [], totalStepsOk: Number(p.totalStepsOk) || 0 };
    } catch (e) {}
    return { doneIds: [], totalStepsOk: 0 };
  }
  function saveStats(s) { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {} }

  function normNum(s) {
    const clean = String(s == null ? '' : s).trim().toLowerCase()
      .replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-')
      .replace(/(?:km\/h|m\/s|l\/min|cm³|dm³|m²|km|cm|m|l|h|min|°|%|€|euros?)$/i, '');
    if (!clean || !/^-?\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  const SCENARIOS = [
    {
      id: 'volcan',
      title: '🌋 Sentier du Piton de la Fournaise',
      chapters: 'Pythagore • Vitesse • Pourcentages',
      introFr: 'Un randonneur grimpe en ligne droite sur une pente : déplacement horizontal <strong>8 km</strong> et dénivelé vertical <strong>6 km</strong>.',
      introEn: 'A hiker climbs a straight slope: 8 km horizontally and 6 km vertically.',
      svg: `<svg viewBox="0 0 320 120" class="d325-svg"><polygon points="36,102 276,102 276,22" fill="#fff7ed" stroke="#ea580c" stroke-width="2.2"/><rect x="264" y="90" width="12" height="12" fill="none" stroke="#ea580c" stroke-width="1.8"/><text x="156" y="114" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">Horizontal : 8 km</text><text x="284" y="66" font-size="10.5" font-weight="900" fill="#1e3a8a">6 km</text><text x="136" y="54" font-size="11" font-weight="900" fill="#dc2626">Sentier = ? km</text></svg>`,
      steps: [
        { tag: 'Ch. 2 • Pythagore', q: 'Calcule la longueur réelle du sentier (hypoténuse, en km) :', qEn: 'Calculate the length of the trail (hypotenuse in km).', ans: 10, tol: 0.05, unit: 'km', hint: 'd² = 8² + 6² = 64 + 36 = 100 → √100 !', exp: '√(8² + 6²) = √100 = <strong>10 km</strong>.' },
        { tag: 'Ch. 13 • Vitesse', q: 'Il parcourt ces <strong>10 km</strong> en <strong>2 h 30 min</strong> (soit 2,5 h). Quelle est sa vitesse moyenne (en km/h) ?', qEn: 'He walks these 10 km in 2.5 hours. Find his average speed in km/h.', ans: 4, tol: 0.05, unit: 'km/h', hint: 'v = d ÷ t = 10 ÷ 2,5 !', exp: 'v = 10 ÷ 2,5 = <strong>4 km/h</strong>.' },
        { tag: 'Ch. 1 • Pourcentages', q: 'À la descente, sa vitesse augmente de <strong>+25 %</strong>. Quelle est sa nouvelle vitesse (en km/h) ?', qEn: 'Going downhill, his speed increases by 25%. Find his new speed.', ans: 5, tol: 0.05, unit: 'km/h', hint: '4 × 1,25 = ?', exp: '4 × 1,25 = <strong>5 km/h</strong>.' }
      ]
    },
    {
      id: 'gymnase',
      title: '🏟️ Rénovation du Gymnase Paul Hermann',
      chapters: 'Thalès • Pythagore • Proportionnalité',
      introFr: 'On repeint le pignon triangulaire ABC rectangle en A. Une poutre horizontale [MN] est parallèle à la base [AC] (avec M ∈ [BA], N ∈ [BC], <strong>BM = 3 m</strong>, <strong>BA = 6 m</strong> et <strong>MN = 4 m</strong>).',
      introEn: 'We paint a right-angled triangular wall ABC (right at A). Horizontal beam [MN] // [AC] with BM = 3 m, BA = 6 m, MN = 4 m.',
      svg: `<svg viewBox="0 0 320 124" class="d325-svg"><polygon points="56,102 256,102 56,22" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/><line x1="56" y1="62" x2="156" y2="62" stroke="#16a34a" stroke-width="2.4"/><rect x="56" y="90" width="12" height="12" fill="none" stroke="#1e3a8a" stroke-width="1.8"/><text x="42" y="106" font-size="11" font-weight="900">A</text><text x="42" y="24" font-size="11" font-weight="900">B</text><text x="262" y="106" font-size="11" font-weight="900">C</text><text x="40" y="66" font-size="10.5" font-weight="900" fill="#15803d">M</text><text x="162" y="58" font-size="10.5" font-weight="900" fill="#15803d">N</text><text x="106" y="56" text-anchor="middle" font-size="10" font-weight="900" fill="#15803d">4 m</text><text x="156" y="116" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">Base AC = ? m</text></svg>`,
      steps: [
        { tag: 'Ch. 7 • Thalès', q: 'À l’aide de Thalès (BM/BA = MN/AC), calcule la base horizontale <strong>AC</strong> (en m) :', qEn: 'Using Thales (BM/BA = MN/AC), calculate base AC in m.', ans: 8, tol: 0.05, unit: 'm', hint: '3 / 6 = 4 / AC → AC = (6 × 4) ÷ 3 !', exp: 'AC = (6 × 4) ÷ 3 = <strong>8 m</strong>.' },
        { tag: 'Ch. 2 • Pythagore', q: 'Dans le triangle ABC rectangle en A (<strong>AB = 6 m</strong>, <strong>AC = 8 m</strong>), quelle est la longueur du toit incliné <strong>BC</strong> (en m) ?', qEn: 'In right-angled triangle ABC (AB = 6 m, AC = 8 m), find hypotenuse BC.', ans: 10, tol: 0.05, unit: 'm', hint: 'BC² = 6² + 8² = 100 → √100 !', exp: 'BC = √(36 + 64) = <strong>10 m</strong>.' },
        { tag: 'Ch. 1 • Proportionnalité', q: 'La surface du mur vaut <strong>(6 × 8) ÷ 2 = 24 m²</strong>. Un pot couvre <strong>8 m²</strong> et coûte <strong>18 €</strong>. Quel est le budget peinture total (en €) ?', qEn: 'Area is 24 m². One tin covers 8 m² and costs €18. Find the total cost.', ans: 54, tol: 0.05, unit: '€', hint: 'Il faut 24 ÷ 8 = 3 pots × 18 € !', exp: '3 pots × 18 € = <strong>54 €</strong>.' }
      ]
    },
    {
      id: 'cilaos',
      title: '💧 Bassin de Récupération d’Eau à Cilaos',
      chapters: 'Volumes ÷ 3 • Conversions dm³⇄L • Débit',
      introFr: 'Un réservoir conique / pyramidal à base carrée mesure <strong>6 dm de côté</strong> et <strong>10 dm de hauteur</strong>.',
      introEn: 'A square-based pyramidal tank has base side 6 dm and height 10 dm.',
      svg: `<svg viewBox="0 0 320 120" class="d325-svg"><polygon points="160,16 106,88 182,102 222,74" fill="#f0fdfa" stroke="#0d9488" stroke-width="2.2"/><line x1="160" y1="16" x2="160" y2="86" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/><text x="168" y="56" font-size="10.5" font-weight="900" fill="#dc2626">h = 10 dm</text><text x="150" y="114" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f766e">base 6 dm × 6 dm</text></svg>`,
      steps: [
        { tag: 'Ch. 10 • Volumes ÷ 3', q: 'Calcule le volume de la pyramide en <strong>dm³</strong> :', qEn: 'Calculate the volume of the pyramid in dm³.', ans: 120, tol: 0.05, unit: 'dm³', hint: 'V = (6 × 6 × 10) ÷ 3 !', exp: 'V = (36 × 10) ÷ 3 = <strong>120 dm³</strong>.' },
        { tag: 'Ch. 10 • Capacités', q: 'Sachant que <strong>1 dm³ = 1 L</strong>, combien de <strong>litres</strong> contient-il lorsqu’il est plein ?', qEn: 'Given 1 dm³ = 1 L, how many litres does it hold?', ans: 120, tol: 0.05, unit: 'L', hint: '1 dm³ = exactement 1 L !', exp: '120 dm³ = <strong>120 L</strong>.' },
        { tag: 'Ch. 13 • Débit', q: 'Un tuyau le remplit au débit de <strong>15 L/min</strong>. Combien de <strong>minutes</strong> faut-il pour le remplir ?', qEn: 'A pipe fills it at 15 L/min. How many minutes to fill 120 L?', ans: 8, tol: 0.05, unit: 'min', hint: 'Durée = Volume ÷ Débit = 120 ÷ 15 !', exp: '120 ÷ 15 = <strong>8 min</strong>.' }
      ]
    },
    {
      id: 'enquete',
      title: '📊 Enquête Sport & Cantine des 4e',
      chapters: 'Statistiques • Diagramme 360° • Probabilités',
      introFr: 'Sur <strong>20 élèves</strong> interrogés : <strong>10</strong> font du foot, <strong>5</strong> du basket, <strong>3</strong> du surf et <strong>2</strong> de la danse.',
      introEn: 'Out of 20 students surveyed: 10 play football, 5 basketball, 3 surf and 2 dance.',
      svg: `<svg viewBox="0 0 320 100" class="d325-svg"><rect x="30" y="34" width="130" height="30" fill="#3b82f6"/><rect x="160" y="34" width="65" height="30" fill="#f59e0b"/><rect x="225" y="34" width="39" height="30" fill="#10b981"/><rect x="264" y="34" width="26" height="30" fill="#a855f7"/><text x="95" y="53" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fff">Foot (10)</text><text x="192" y="53" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">Bask.(5)</text><text x="160" y="22" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">Effectif total : 20 élèves</text></svg>`,
      steps: [
        { tag: 'Ch. 8 • Fréquence %', q: 'Quelle est la <strong>fréquence en %</strong> des élèves faisant du basket (5 sur 20) ?', qEn: 'What percentage of students play basketball (5 out of 20)?', ans: 25, tol: 0.1, unit: '%', hint: '(5 ÷ 20) × 100 = ?', exp: '(5 ÷ 20) × 100 = <strong>25 %</strong>.' },
        { tag: 'Ch. 8 • Angle 360°', q: 'Quel est l’<strong>angle en degrés</strong> du secteur « Basket » sur un diagramme circulaire (360°) ?', qEn: 'Find the pie chart angle for basketball (25% of 360°).', ans: 90, tol: 0.1, unit: '°', hint: '25 % de 360° = 360 ÷ 4 !', exp: '0,25 × 360° = <strong>90°</strong> (un quart de disque).' },
        { tag: 'Ch. 9 • Probabilités', q: 'On tire 1 élève au hasard. Quelle est la probabilité en <strong>%</strong> qu’il ne fasse <strong>PAS de foot</strong> (événement contraire de 10/20) ?', qEn: 'Pick 1 student at random. Probability (%) they do NOT play football?', ans: 50, tol: 0.1, unit: '%', hint: '100 % − 50 % = ?', exp: '10 non-footballeurs sur 20 → <strong>50 %</strong> (0,5).' }
      ]
    },
    {
      id: 'atelier',
      title: '📦 Atelier 3D — Tarifs & Équations',
      chapters: 'Calcul littéral • Équations • Notion de fonction',
      introFr: 'Un club 3D vend des porte-clés : coût de fabrication <strong>f(x) = 3(x + 4)</strong> en euros pour <em>x</em> objets.',
      introEn: 'A 3D printing club has cost function f(x) = 3(x + 4) euros for x items.',
      svg: `<svg viewBox="0 0 320 96" class="d325-svg"><rect x="34" y="24" width="90" height="44" rx="10" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/><text x="79" y="51" text-anchor="middle" font-size="13" font-weight="900" fill="#1e1b4b">x objets</text><line x1="128" y1="46" x2="188" y2="46" stroke="#4f46e5" stroke-width="2.4"/><text x="158" y="38" text-anchor="middle" font-size="10.5" font-weight="900" fill="#4338ca">f(x)=3(x+4)</text><rect x="192" y="24" width="94" height="44" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="239" y="51" text-anchor="middle" font-size="13" font-weight="900" fill="#14532d">Coût (€)</text></svg>`,
      steps: [
        { tag: 'Ch. 16 • Fonction', q: 'Calcule l’<strong>image de 6</strong> par <em>f</em>, c’est-à-dire <strong>f(6) = 3(6 + 4)</strong> (en €) :', qEn: 'Calculate f(6) = 3(6 + 4).', ans: 30, tol: 0.05, unit: '€', hint: '6 + 4 = 10, puis 3 × 10 !', exp: 'f(6) = 3 × 10 = <strong>30 €</strong>.' },
        { tag: 'Ch. 5 • Distributivité', q: 'En développant 3(x + 4) = 3x + b, quelle est la valeur de la constante <strong>b</strong> ?', qEn: 'Expand 3(x + 4) = 3x + b. Find b.', ans: 12, tol: 0.05, unit: '', hint: '3 × 4 = ?', exp: '3(x + 4) = 3x + <strong>12</strong>.' },
        { tag: 'Ch. 5 • Équation', q: 'Combien d’objets <strong>x</strong> peut-on fabriquer avec un budget de <strong>42 €</strong> (résous 3x + 12 = 42) ?', qEn: 'Solve 3x + 12 = 42 for x.', ans: 10, tol: 0.05, unit: 'objets', hint: '3x = 42 − 12 = 30 → x = 30 ÷ 3 !', exp: '3x = 30 → x = <strong>10 objets</strong>.' }
      ]
    },
    {
      id: 'lagon',
      title: '⛵ Cap sur le Lagon — Navigation & Drone',
      chapters: 'Cosinus • Scratch Tortue • Échelles',
      introFr: 'Un bateau s’éloigne de la plage en ligne droite de <strong>200 m</strong> avec un angle de <strong>60°</strong> par rapport à la côte (<strong>cos 60° = 0,5</strong>).',
      introEn: 'A boat sails 200 m at 60° to the shoreline (cos 60° = 0.5).',
      svg: `<svg viewBox="0 0 320 112" class="d325-svg"><polygon points="48,92 252,92 252,22" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><text x="136" y="48" font-size="10.5" font-weight="900" fill="#dc2626">200 m</text><text x="86" y="86" font-size="10.5" font-weight="900" fill="#ea580c">60°</text><text x="150" y="106" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0369a1">Distance le long de la côte = ? m</text></svg>`,
      steps: [
        { tag: 'Ch. 11 • Cosinus', q: 'Calcule la distance parcourue le long de la côte (côté adjacent = 200 × cos 60°, en m) :', qEn: 'Find the adjacent side: 200 × cos 60°.', ans: 100, tol: 0.1, unit: 'm', hint: '200 × 0,5 = ?', exp: '200 × 0,5 = <strong>100 m</strong>.' },
        { tag: 'Ch. 1 • Échelles', q: 'Sur une carte à l’échelle <strong>1 / 10 000</strong> (1 cm = 100 m), combien de <strong>cm</strong> représentent ces <strong>200 m</strong> ?', qEn: 'On a 1 : 10,000 map (1 cm = 100 m), how many cm represent 200 m?', ans: 2, tol: 0.05, unit: 'cm', hint: '200 ÷ 100 = ?', exp: '200 m ÷ 100 m/cm = <strong>2 cm</strong>.' },
        { tag: 'Ch. 18 • Scratch Tortue', q: 'Le drone survole la zone en traçant un <strong>pentagone régulier (5 côtés)</strong>. De quel <strong>angle extérieur</strong> (en °) tourne-t-il à chaque sommet ?', qEn: 'The drone flies a regular pentagon (5 sides). Find its exterior turning angle in degrees.', ans: 72, tol: 0.1, unit: '°', hint: '360° ÷ 5 = ?', exp: '360° ÷ 5 = <strong>72°</strong>.' }
      ]
    },
    {
      id: 'solaire',
      title: '☀️ Panneaux Solaires de la Maison',
      chapters: 'Puissances • Énergie kWh • Pourcentages',
      introFr: 'Une toiture est équipée de panneaux d’une puissance totale de <strong>3 kW</strong> (= 3 × 10³ W) qui produisent pendant <strong>5 heures</strong> d’ensoleillement.',
      introEn: 'Rooftop solar panels have a total power of 3 kW (3 × 10³ W) running for 5 hours of sunshine.',
      svg: `<svg viewBox="0 0 320 100" class="d325-svg"><polygon points="60,72 160,24 260,72" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/><rect x="115" y="42" width="90" height="24" rx="4" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.5"/><circle cx="272" cy="26" r="14" fill="#facc15" stroke="#eab308" stroke-width="2"/><text x="160" y="58" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ffffff">3 kW × 5 h</text><text x="160" y="90" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">Production &amp; Autoconsommation</text></svg>`,
      steps: [
        { tag: 'Ch. 6 • Puissances SI', q: '3 kW correspondent à 3 × 10ⁿ watts. Quelle est la valeur de l’exposant <strong>n</strong> pour le préfixe kilo ?', qEn: '3 kW = 3 × 10^n watts. What is the exponent n for kilo?', ans: 3, tol: 0.05, unit: '', hint: 'kilo = 1 000 = 10³.', exp: 'kilo = 10³ → <strong>n = 3</strong>.' },
        { tag: 'Ch. 13 • Énergie kWh', q: 'Calcule l’énergie produite en 5 heures : <strong>E = P × t = 3 × 5</strong> (en kWh) :', qEn: 'Calculate the energy produced in 5 hours: E = 3 × 5 kWh.', ans: 15, tol: 0.05, unit: 'kWh', hint: '3 kW × 5 h = ?', exp: 'E = 3 × 5 = <strong>15 kWh</strong>.' },
        { tag: 'Ch. 1 • Pourcentages', q: 'La maison consomme directement <strong>80 %</strong> de ces 15 kWh. Combien de <strong>kWh</strong> sont autoconsommés ?', qEn: 'The house directly uses 80% of these 15 kWh. How many kWh is that?', ans: 12, tol: 0.05, unit: 'kWh', hint: '15 × 0,80 = ?', exp: '15 × 0,80 = <strong>12 kWh</strong> autoconsommés.' }
      ]
    },
    {
      id: 'marche',
      title: '🧺 Marché Forain de Saint-Pierre',
      chapters: 'Arithmétique PGCD • Fractions • Proportionnalité',
      introFr: 'Un producteur prépare des paniers garnis identiques avec <strong>48 mangues</strong> et <strong>36 ananas</strong>, sans aucun reste.',
      introEn: 'A farmer prepares identical fruit baskets using 48 mangoes and 36 pineapples with nothing left over.',
      svg: `<svg viewBox="0 0 320 96" class="d325-svg"><rect x="30" y="22" width="116" height="50" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="88" y="44" text-anchor="middle" font-size="11" font-weight="900" fill="#92400e">48 mangues</text><text x="88" y="61" text-anchor="middle" font-size="11" font-weight="900" fill="#92400e">36 ananas</text><text x="166" y="52" text-anchor="middle" font-size="16" font-weight="900" fill="#15803d">→</text><rect x="184" y="22" width="108" height="50" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="238" y="51" text-anchor="middle" font-size="11" font-weight="900" fill="#14532d">PGCD paniers</text></svg>`,
      steps: [
        { tag: 'Ch. 14 • PGCD', q: 'Quel est le <strong>nombre maximal</strong> de paniers identiques (PGCD de 48 et 36) ?', qEn: 'Find the maximum number of identical baskets: GCD(48, 36).', ans: 12, tol: 0.05, unit: 'paniers', hint: '48 = 12 × 4 et 36 = 12 × 3.', exp: 'PGCD(48 ; 36) = <strong>12 paniers</strong> (4 mangues et 3 ananas par panier).' },
        { tag: 'Ch. 4 • Fractions', q: 'À midi, il a vendu les <strong>3/4</strong> des 12 paniers. Combien de paniers a-t-il vendus ?', qEn: 'By noon, he sold 3/4 of the 12 baskets. How many baskets did he sell?', ans: 9, tol: 0.05, unit: 'paniers', hint: '(12 ÷ 4) × 3 = ?', exp: '(3/4) × 12 = <strong>9 paniers</strong> vendus.' },
        { tag: 'Ch. 1 • Proportionnalité', q: 'Chaque panier est vendu <strong>15 €</strong>. Quelle est sa recette pour ces 9 paniers (en €) ?', qEn: 'Each basket sells for €15. Find the total revenue for 9 baskets.', ans: 135, tol: 0.05, unit: '€', hint: '9 × 15 = ?', exp: '9 × 15 = <strong>135 €</strong>.' }
      ]
    },
    {
      id: 'cercle_stade',
      title: '⭕ Terrain Inscrit dans un Cercle',
      chapters: 'Cercle circonscrit • Pythagore • Cosinus',
      introFr: 'Un triangle ABC est inscrit dans un cercle de <strong>diamètre [BC] = 10 m</strong>, avec <strong>AB = 6 m</strong>.',
      introEn: 'Triangle ABC is inscribed in a circle of diameter [BC] = 10 m, with AB = 6 m.',
      svg: `<svg viewBox="0 0 320 120" class="d325-svg"><circle cx="160" cy="64" r="46" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/><polygon points="114,64 206,64 142,22" fill="rgba(59,130,246,0.16)" stroke="#1e3a8a" stroke-width="2"/><text x="102" y="68" font-size="11" font-weight="900">B</text><text x="212" y="68" font-size="11" font-weight="900">C</text><text x="138" y="16" font-size="11" font-weight="900">A</text><text x="160" y="79" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">BC = 10 m</text></svg>`,
      steps: [
        { tag: 'Ch. 17 • Cercle circonscrit', q: 'Comme [BC] est un diamètre du cercle passant par A, combien mesure l’angle <strong>∠BAC</strong> (en °) ?', qEn: 'Since [BC] is a diameter of the circumcircle, find angle BAC in degrees.', ans: 90, tol: 0.1, unit: '°', hint: 'Un triangle inscrit dans un cercle de diamètre [BC] est rectangle en A !', exp: '∠BAC = <strong>90°</strong> (triangle rectangle en A).' },
        { tag: 'Ch. 2 • Pythagore', q: 'Calcule la longueur du côté <strong>AC</strong> (en m) avec BC = 10 m et AB = 6 m :', qEn: 'Use Pythagoras to find AC (in m) given BC = 10 m and AB = 6 m.', ans: 8, tol: 0.05, unit: 'm', hint: 'AC² = 10² − 6² = 64 → √64.', exp: 'AC = √(100 − 36) = <strong>8 m</strong>.' },
        { tag: 'Ch. 11 • Cosinus', q: 'Calcule la valeur décimale exacte de <strong>cos(∠B) = AB ÷ BC</strong> :', qEn: 'Calculate the exact decimal value of cos(B) = AB / BC.', ans: 0.6, tol: 0.02, unit: '', hint: '6 ÷ 10 = ?', exp: 'cos(∠B) = 6 ÷ 10 = <strong>0,6</strong> (soit ∠B ≈ 53°).' }
      ]
    },
    {
      id: 'robot_scratch',
      title: '🐢 Robot de Traçage au Gymnase',
      chapters: 'Scratch Tortue • Triangles égaux • Vitesse',
      introFr: 'Un robot trace un <strong>hexagone régulier (6 côtés égaux)</strong> de côté <strong>4 m</strong> autour du centre O, formant 6 triangles équilatéraux égaux.',
      introEn: 'A robot draws a regular hexagon (6 equal sides) of side 4 m around centre O.',
      svg: `<svg viewBox="0 0 320 110" class="d325-svg"><polygon points="128,22 192,22 224,55 192,88 128,88 96,55" fill="#eff6ff" stroke="#2563eb" stroke-width="2.2"/><text x="160" y="59" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">6 côtés × 4 m</text></svg>`,
      steps: [
        { tag: 'Ch. 18 • Scratch Tortue', q: 'De quel <strong>angle extérieur</strong> (en °) le robot tourne-t-il à chaque sommet de l’hexagone (360° ÷ 6) ?', qEn: 'Find the exterior turning angle for a regular hexagon (360° ÷ 6).', ans: 60, tol: 0.1, unit: '°', hint: '360° ÷ 6 = ?', exp: '360° ÷ 6 = <strong>60°</strong>.' },
        { tag: 'Ch. 15 • Périmètre', q: 'Quelle est la <strong>distance totale</strong> parcourue par le robot pour 1 tour complet (6 × 4 m, en m) ?', qEn: 'Find the total perimeter walked in one full lap (6 × 4 m).', ans: 24, tol: 0.05, unit: 'm', hint: '6 × 4 = ?', exp: '6 × 4 = <strong>24 m</strong>.' },
        { tag: 'Ch. 13 • Vitesse', q: 'Le robot effectue ce tour de 24 m en <strong>12 secondes</strong>. Quelle est sa vitesse moyenne (en m/s) ?', qEn: 'The robot completes the 24 m lap in 12 seconds. Find its speed in m/s.', ans: 2, tol: 0.05, unit: 'm/s', hint: 'v = d ÷ t = 24 ÷ 12.', exp: 'v = 24 ÷ 12 = <strong>2 m/s</strong>.' }
      ]
    }
  ];

  const st = {
    targetId: 'stuPasserelleWrap',
    scIdx: 0,
    stepIdx: 0,
    inputVal: '',
    checked: false,
    isOk: false,
    showHint: false,
    showEn: false,
    fb: '',
    doneRun: false,
    stats: loadStats()
  };

  function selectScenario(idx) {
    st.scIdx = Math.max(0, Math.min(SCENARIOS.length - 1, idx));
    st.stepIdx = 0; st.inputVal = ''; st.checked = false; st.isOk = false; st.showHint = false; st.fb = ''; st.doneRun = false;
    renderUI();
  }

  function checkStep() {
    if (st.checked) return;
    const sc = SCENARIOS[st.scIdx];
    const step = sc.steps[st.stepIdx];
    const inp = document.getElementById('phPassInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) { st.fb = 'Écris un nombre avant de valider.'; renderUI(); return; }
    st.checked = true;
    if (Math.abs(v - step.ans) <= (step.tol || 0.05)) {
      st.isOk = true;
      st.stats.totalStepsOk++;
      st.fb = `✅ Étape ${st.stepIdx + 1}/3 validée ! ${step.exp}`;
      beep(880, 0.13); announce(`Étape ${st.stepIdx + 1} validée`);
    } else {
      st.isOk = false;
      st.fb = `❌ Pas tout à fait (saisie : ${fmtFr(v)}). Correction : ${step.exp}`;
      beep(220, 0.14); announce('Étape à revoir');
    }
    saveStats(st.stats); renderUI();
  }

  function nextStep() {
    const sc = SCENARIOS[st.scIdx];
    if (st.stepIdx < sc.steps.length - 1) {
      st.stepIdx++; st.inputVal = ''; st.checked = false; st.isOk = false; st.showHint = false; st.fb = '';
      renderUI();
      return;
    }
    st.doneRun = true;
    if (!st.stats.doneIds.includes(sc.id)) st.stats.doneIds.push(sc.id);
    saveStats(st.stats);
    beep(960, 0.2);
    try {
      if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_passerelle_dnb', 45, 100);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('PASSERELLE_DNB', sc.id.toUpperCase(), 3, 3, 100);
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
    renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    const sc = SCENARIOS[st.scIdx];
    const step = sc.steps[st.stepIdx];

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">🎓 Parcours Passerelle 4<sup>e</sup> → 3<sup>e</sup> / Brevet (10 Scénarios Multi-Chapitres)</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Croiser 3 chapitres dans un même problème concret type DNB</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">🏆 ${st.stats.doneIds.length} / ${SCENARIOS.length}</span>
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_PASSERELLE_340._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${SCENARIOS.map((s, i) => `<button type="button" class="btn ${i === st.scIdx ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.75rem;" onclick="window.PH_PASSERELLE_340.pickSc(${i})">${st.stats.doneIds.includes(s.id) ? '✅ ' : ''}${esc(s.title.split(' ')[0])} #${i + 1}</button>`).join('')}
      </div>

      ${st.doneRun ? `
        <div style="text-align:center; padding:18px; display:flex; flex-direction:column; gap:10px; align-items:center;">
          <div style="font-size:2.6rem;">🎓🏆</div>
          <strong style="font-size:1.22rem;">Scénario « ${esc(sc.title)} » terminé (+45 XP) !</strong>
          <div style="font-size:0.86rem; font-weight:700; color:#15803d;">Chapitres mobilisés ensemble : ${esc(sc.chapters)}</div>
          <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PASSERELLE_340.pickSc(${(st.scIdx + 1) % SCENARIOS.length})">Scénario suivant →</button>
        </div>` : `
        <div id="phPassSpeakBox" class="d325-prompt" style="border-left-color:#4f46e5;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; font-size:0.74rem; font-weight:900; color:#4338ca; text-transform:uppercase;">
            <span>${esc(sc.title)}</span>
            <div style="display:flex; gap:6px; align-items:center;">
              <span>${esc(sc.chapters)}</span>
              <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#phPassSpeakBox', this)">🔊 Écouter</button>
            </div>
          </div>
          <div style="font-size:0.9rem; font-weight:700; margin-top:4px;">${sc.introFr}</div>
          ${st.showEn ? `<div class="d325-en"><span>🇬🇧 ${esc(sc.introEn)} ${esc(step.qEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter en anglais" onclick="window.PH_PASSERELLE_340.speakEn()">🔊</button></div>` : ''}
        </div>

        <div style="text-align:center;">${sc.svg}</div>

        <div class="d325-prompt" style="border-left-color:#16a34a;">
          <div style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">Étape ${st.stepIdx + 1} / 3 • ${esc(step.tag)}</div>
          <div style="font-size:0.95rem; font-weight:800; margin-top:3px;">${step.q}</div>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phPassInp" inputmode="decimal" class="auto-draft-input" aria-label="Réponse étape ${st.stepIdx + 1}" style="max-width:175px;" ${st.checked ? 'disabled' : ''} placeholder="Réponse${step.unit ? ' (' + esc(step.unit) + ')' : ''}" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PASSERELLE_340.check(); }">
          ${step.unit ? `<span style="font-weight:900; font-size:0.9rem;">${esc(step.unit)}</span>` : ''}
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PASSERELLE_340.check()">✅ Valider étape ${st.stepIdx + 1}</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_PASSERELLE_340._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PASSERELLE_340.next()">${st.stepIdx < 2 ? `Étape ${st.stepIdx + 2} / 3 →` : '🏆 Terminer (+45 XP)'}</button>`}
        </div>
        ${st.showHint && !st.checked ? `<div class="d325-hint">💡 ${esc(step.hint)}</div>` : ''}
        ${st.fb ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`}`;
  }

  function closeTbiModal() { try{ if(window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop(); }catch(e){} const ov = document.getElementById('phPasserelleOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(idx) {
    if (typeof idx === 'number') selectScenario(idx);
    let ov = document.getElementById('phPasserelleOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phPasserelleOverlay';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Parcours Passerelle Brevet');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:510; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">🎓 Parcours Passerelle 4<sup>e</sup> → 3<sup>e</sup> / Brevet (TBI)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Passerelle Brevet" onclick="window.PH_PASSERELLE_340.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phPasserelleTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phPasserelleTbiHost');
  }

  window.PH_PASSERELLE_340 = {
    scenarios: SCENARIOS, render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal,
    pickSc: selectScenario, check: checkStep, next: nextStep,
    speakEn: () => { const sc = SCENARIOS[st.scIdx]; const sp = sc.steps[st.stepIdx]; speakEn(`${sc.introEn} ${sp.qEn}`); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_passerelle_dnb_v340',
      cat: '🎓 Brevet',
      icon: '🎓',
      label: 'Parcours « Passerelle 4e → 3e / Brevet » (10 scénarios multi-chapitres + DNL)',
      kw: 'passerelle 3e brevet dnb multi chapitres transfert problemes complexes dnl',
      run: () => openTbiModal(0)
    });
  }
})();
