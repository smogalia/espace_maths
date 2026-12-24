/* ==========================================================================
 * 📐 ATELIER CONSTRUCTIONS GÉOMÉTRIQUES PAS-À-PAS (RÈGLE, ÉQUERRE & COMPAS — v347 / v350)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 6 constructions clés du cycle 4 animées étape par étape avec instruments SVG :
 *     1) Médiatrice d'un segment [AB] • 2) Triangle CCC au compas • 3) Cercle circonscrit
 *     (triangle rectangle, Ch. 17) • 4) Parallèle à la règle + équerre • 5) Translation (Ch. 12)
 *     • 6) Rotation de 90° au compas & équerre (Ch. 12)
 *   • Mode Démonstration Pas-à-Pas (avec ▶ Auto + 🇬🇧 DNL) + Mode Quiz « Quel geste ? » (+25 XP)
 *   • Impression Programme de Construction A4 (à faire sur papier avec ses vrais instruments)
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_geo_const_v1';
  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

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
      if (p && typeof p === 'object') return { ok: Number(p.ok) || 0, total: Number(p.total) || 0 };
    } catch (e) {}
    return { ok: 0, total: 0 };
  }
  function saveStats(s) { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {} }

  const CONSTRUCTIONS = [
    {
      id: 'mediatrice', title: '📐 Médiatrice de [AB]', ch: 'Bases & Ch. 17',
      enTitle: 'Perpendicular bisector of segment [AB]',
      steps: [
        { tool: '📏 Règle', fr: 'Tracer le segment [AB] à la règle.', en: 'Draw segment [AB] using a ruler.' },
        { tool: '🧭 Compas', fr: 'Ouvrir le compas (rayon > moitié de AB), piquer en A et tracer deux arcs (haut et bas).', en: 'Open the compass beyond half of AB, place the point at A and draw arcs above and below.' },
        { tool: '🧭 Compas', fr: 'GARDER le même écartement, piquer en B et couper les deux arcs précédents en P et Q.', en: 'Keep the same radius, place the point at B and intersect both arcs at P and Q.' },
        { tool: '📏 Règle', fr: 'Tracer la droite (PQ) et ajouter les codages : angle droit (90°) et égalité (//).', en: 'Draw line (PQ) and add right-angle and equal-length tick marks.' }
      ],
      renderSvg: (s) => `
        <line x1="76" y1="112" x2="264" y2="112" stroke="#1e293b" stroke-width="2.6"/>
        <circle cx="76" cy="112" r="4" fill="#1e3a8a"/><text x="64" y="116" font-size="12" font-weight="900">A</text>
        <circle cx="264" cy="112" r="4" fill="#1e3a8a"/><text x="272" y="116" font-size="12" font-weight="900">B</text>
        ${s >= 2 ? `<path d="M 142 30 A 118 118 0 0 1 196 54" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,3"/>
                    <path d="M 196 170 A 118 118 0 0 1 142 194" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,3"/>` : ''}
        ${s >= 3 ? `<path d="M 144 54 A 118 118 0 0 1 198 30" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5,3"/>
                    <path d="M 198 194 A 118 118 0 0 1 144 170" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5,3"/>
                    <circle cx="170" cy="40" r="3.8" fill="#dc2626"/><text x="178" y="38" font-size="11" font-weight="900" fill="#dc2626">P</text>
                    <circle cx="170" cy="184" r="3.8" fill="#dc2626"/><text x="178" y="192" font-size="11" font-weight="900" fill="#dc2626">Q</text>` : ''}
        ${s >= 4 ? `<line x1="170" y1="16" x2="170" y2="206" stroke="#16a34a" stroke-width="2.8"/>
                    <rect x="170" y="99" width="13" height="13" fill="rgba(22,163,74,0.18)" stroke="#16a34a" stroke-width="2"/>
                    <line x1="120" y1="106" x2="124" y2="118" stroke="#16a34a" stroke-width="2"/><line x1="125" y1="106" x2="129" y2="118" stroke="#16a34a" stroke-width="2"/>
                    <line x1="212" y1="106" x2="216" y2="118" stroke="#16a34a" stroke-width="2"/><line x1="217" y1="106" x2="221" y2="118" stroke="#16a34a" stroke-width="2"/>` : ''}`
    },
    {
      id: 'tri_ccc', title: '🔺 Triangle CCC (Compas)', ch: 'Ch. 15',
      enTitle: 'Constructing a triangle given 3 side lengths (SSS)',
      steps: [
        { tool: '📏 Règle', fr: 'Tracer le plus grand côté [AB] = 7 cm à la règle graduée.', en: 'Draw the longest side [AB] = 7 cm with a ruler.' },
        { tool: '🧭 Compas', fr: 'Régler le compas à AC = 5 cm, piquer en A et tracer un grand arc.', en: 'Set the compass to AC = 5 cm, place it at A and draw an arc.' },
        { tool: '🧭 Compas', fr: 'Régler le compas à BC = 4 cm, piquer en B et couper le 1er arc au point C.', en: 'Set the compass to BC = 4 cm, place it at B and intersect the first arc at C.' },
        { tool: '📏 Règle', fr: 'Relier C à A et C à B (en laissant les arcs de construction visibles !).', en: 'Join C to A and C to B, leaving construction arcs visible.' }
      ],
      renderSvg: (s) => `
        <line x1="60" y1="162" x2="280" y2="162" stroke="#1e293b" stroke-width="2.8"/>
        <text x="170" y="180" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">AB = 7 cm</text>
        <circle cx="60" cy="162" r="4" fill="#1e3a8a"/><text x="46" y="166" font-size="12" font-weight="900">A</text>
        <circle cx="280" cy="162" r="4" fill="#1e3a8a"/><text x="288" y="166" font-size="12" font-weight="900">B</text>
        ${s >= 2 ? `<path d="M 148 36 A 157 157 0 0 1 212 96" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,3"/>
                    <text x="112" y="92" font-size="10.5" font-weight="900" fill="#dc2626">r = 5 cm</text>` : ''}
        ${s >= 3 ? `<path d="M 164 90 A 126 126 0 0 1 226 42" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5,3"/>
                    <circle cx="192" cy="70" r="4.5" fill="#16a34a"/><text x="192" y="57" text-anchor="middle" font-size="12" font-weight="900" fill="#15803d">C</text>` : ''}
        ${s >= 4 ? `<polygon points="60,162 280,162 192,70" fill="rgba(22,163,74,0.12)" stroke="#16a34a" stroke-width="2.6"/>` : ''}`
    },
    {
      id: 'cercle_rect', title: '⭕ Cercle circonscrit (90°)', ch: 'Ch. 17',
      enTitle: 'Circumcircle of a right-angled triangle',
      steps: [
        { tool: '📐 Équerre', fr: 'Construire le triangle ABC rectangle en A (angle droit à l’équerre).', en: 'Draw triangle ABC with a right angle at A using a set square.' },
        { tool: '📏 Règle', fr: 'Repérer l’hypoténuse [BC] (en face de A) et placer son milieu O.', en: 'Find the midpoint O of hypotenuse [BC].' },
        { tool: '🧭 Compas', fr: 'Piquer le compas sur le centre O et écarter la mine jusqu’au sommet A (ou B).', en: 'Place the compass point at O and open to vertex A.' },
        { tool: '🧭 Compas', fr: 'Tracer le cercle : il passe EXACTEMENT par les 3 sommets A, B et C (OA = OB = OC) !', en: 'Draw the circle: it passes through all three vertices A, B and C.' }
      ],
      renderSvg: (s) => `
        <polygon points="84,158 84,56 254,158" fill="rgba(59,130,246,0.09)" stroke="#1e3a8a" stroke-width="2.3"/>
        <rect x="84" y="145" width="13" height="13" fill="none" stroke="#dc2626" stroke-width="2"/>
        <text x="70" y="164" font-size="12" font-weight="900">A</text><text x="70" y="54" font-size="12" font-weight="900">B</text><text x="260" y="164" font-size="12" font-weight="900">C</text>
        ${s >= 2 ? `<circle cx="169" cy="107" r="4.5" fill="#dc2626"/><text x="177" y="102" font-size="12" font-weight="900" fill="#dc2626">O (milieu)</text>` : ''}
        ${s >= 3 ? `<line x1="169" y1="107" x2="84" y2="158" stroke="#d97706" stroke-width="2" stroke-dasharray="4,3"/><text x="116" y="132" font-size="10.5" font-weight="900" fill="#b45309">R = OA</text>` : ''}
        ${s >= 4 ? `<circle cx="169" cy="107" r="99.1" fill="none" stroke="#16a34a" stroke-width="2.5"/>` : ''}`
    },
    {
      id: 'parallele', title: '📏 Parallèle (Règle + Équerre)', ch: 'Ch. 7 & 12',
      enTitle: 'Drawing a parallel line with ruler and set square',
      steps: [
        { tool: '📐 Équerre', fr: 'Poser un côté de l’angle droit de l’équerre exactement le long de la droite (d).', en: 'Align one right-angle edge of the set square along line (d).' },
        { tool: '📏 Règle', fr: 'Plaquer la règle fermement contre l’autre côté de l’équerre (elle sert de rail fixe).', en: 'Place the ruler firmly against the other edge as a fixed rail.' },
        { tool: '📐 Équerre', fr: 'Faire GLISSER l’équerre le long de la règle fixe jusqu’au point C.', en: 'Slide the set square along the fixed ruler until it reaches point C.' },
        { tool: '✏️ Crayon', fr: 'Tracer la droite (d′) passant par C : on obtient (d′) // (d) !', en: 'Draw line (d′) through C: (d′) is parallel to (d).' }
      ],
      renderSvg: (s) => `
        <line x1="42" y1="160" x2="298" y2="160" stroke="#1e293b" stroke-width="2.6"/>
        <text x="292" y="152" font-size="11.5" font-weight="900">(d)</text>
        <circle cx="196" cy="74" r="4.5" fill="#dc2626"/><text x="205" y="70" font-size="12" font-weight="900" fill="#dc2626">C</text>
        ${s >= 1 && s < 3 ? `<polygon points="108,160 198,160 108,96" fill="rgba(59,130,246,0.22)" stroke="#2563eb" stroke-width="2"/>` : ''}
        ${s >= 2 ? `<rect x="86" y="26" width="22" height="162" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/><text x="97" y="114" text-anchor="middle" font-size="9" font-weight="900" fill="#92400e" transform="rotate(-90 97 114)">RÈGLE FIXE</text>` : ''}
        ${s >= 3 ? `<polygon points="108,74 198,74 108,18" fill="rgba(59,130,246,0.28)" stroke="#2563eb" stroke-width="2"/>` : ''}
        ${s >= 4 ? `<line x1="42" y1="74" x2="298" y2="74" stroke="#16a34a" stroke-width="2.8"/><text x="286" y="66" font-size="11.5" font-weight="900" fill="#15803d">(d′) // (d)</text>` : ''}`
    },
    {
      id: 'translation', title: '➡️ Translation d’un triangle', ch: 'Ch. 12',
      enTitle: 'Translating a triangle along a vector',
      steps: [
        { tool: '👀 Vecteur', fr: 'Observer la flèche de translation (direction, sens et longueur : +4 carreaux droite, −1 bas).', en: 'Observe the translation vector (direction, sense and length).' },
        { tool: '📏 Règle', fr: 'Depuis chaque sommet A, B, C, tracer un glissement PARALLÈLE et de même longueur que la flèche.', en: 'From each vertex A, B, C, draw an equal parallel shift.' },
        { tool: '✏️ Crayon', fr: 'Placer les trois images A′, B′ et C′ à l’extrémité de chaque flèche.', en: 'Mark the three image vertices A′, B′ and C′.' },
        { tool: '📏 Règle', fr: 'Relier A′B′C′ : le triangle image a exactement les mêmes dimensions et la même orientation !', en: 'Join A′B′C′: the image triangle is congruent and keeps the same orientation.' }
      ],
      renderSvg: (s) => `
        <line x1="60" y1="30" x2="170" y2="54" stroke="#dc2626" stroke-width="2.6"/>
        <polygon points="170,54 159,46 157,57" fill="#dc2626"/>
        <text x="115" y="34" text-anchor="middle" font-size="10.5" font-weight="900" fill="#dc2626">Translation</text>
        <polygon points="56,144 128,144 82,82" fill="rgba(59,130,246,0.16)" stroke="#2563eb" stroke-width="2.2"/>
        <text x="44" y="150" font-size="11" font-weight="900">A</text><text x="132" y="150" font-size="11" font-weight="900">B</text><text x="76" y="76" font-size="11" font-weight="900">C</text>
        ${s >= 2 ? `<line x1="56" y1="144" x2="166" y2="168" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,3"/>
                    <line x1="128" y1="144" x2="238" y2="168" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,3"/>
                    <line x1="82" y1="82" x2="192" y2="106" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,3"/>` : ''}
        ${s >= 3 ? `<circle cx="166" cy="168" r="4" fill="#16a34a"/><circle cx="238" cy="168" r="4" fill="#16a34a"/><circle cx="192" cy="106" r="4" fill="#16a34a"/>
                    <text x="152" y="176" font-size="11" font-weight="900" fill="#15803d">A′</text><text x="244" y="176" font-size="11" font-weight="900" fill="#15803d">B′</text><text x="196" y="102" font-size="11" font-weight="900" fill="#15803d">C′</text>` : ''}
        ${s >= 4 ? `<polygon points="166,168 238,168 192,106" fill="rgba(22,163,74,0.18)" stroke="#16a34a" stroke-width="2.4"/>` : ''}`
    },
    {
      id: 'rotation90', title: '🔄 Rotation 90° (Compas + Équerre)', ch: 'Ch. 12',
      enTitle: '90° anticlockwise rotation about centre O',
      steps: [
        { tool: '📏 Règle', fr: 'Tracer le segment [OM] reliant le centre de rotation O au point M.', en: 'Join centre of rotation O to point M.' },
        { tool: '📐 Équerre', fr: 'Construire la demi-droite perpendiculaire à [OM] en O dans le sens anti-horaire (+90°).', en: 'Draw the perpendicular ray at O in the anticlockwise direction (+90°).' },
        { tool: '🧭 Compas', fr: 'Piquer en O, prendre l’écartement OM et reporter l’arc de cercle sur la perpendiculaire.', en: 'Place the compass at O with radius OM and draw the quarter-circle arc.' },
        { tool: '✏️ Crayon', fr: 'Marquer l’image M′ à l’intersection : OM′ = OM et ∠MOM′ = 90° ✓.', en: 'Mark image M′: OM′ = OM and angle MOM′ = 90°.' }
      ],
      renderSvg: (s) => `
        <circle cx="144" cy="148" r="4.5" fill="#dc2626"/><text x="132" y="164" font-size="12" font-weight="900" fill="#dc2626">O</text>
        <circle cx="242" cy="148" r="4.5" fill="#2563eb"/><text x="249" y="152" font-size="12" font-weight="900" fill="#1d4ed8">M</text>
        <line x1="144" y1="148" x2="242" y2="148" stroke="#1e3a8a" stroke-width="2.4"/>
        ${s >= 2 ? `<line x1="144" y1="148" x2="144" y2="32" stroke="#2563eb" stroke-width="2" stroke-dasharray="5,3"/>
                    <rect x="144" y="135" width="13" height="13" fill="rgba(37,99,235,0.16)" stroke="#2563eb" stroke-width="2"/>` : ''}
        ${s >= 3 ? `<path d="M 242 148 A 98 98 0 0 0 144 50" fill="none" stroke="#ea580c" stroke-width="2.4" stroke-dasharray="5,3"/>
                    <text x="218" y="84" font-size="10.5" font-weight="900" fill="#ea580c">+90° ↺</text>` : ''}
        ${s >= 4 ? `<circle cx="144" cy="50" r="5" fill="#16a34a"/><text x="153" y="48" font-size="12" font-weight="900" fill="#15803d">M′ (OM′ = OM)</text>` : ''}`
    }
  ];

  const QUIZ_BANK = [
    { q: 'Pour tracer la médiatrice de [AB] au compas, quelle condition obligatoire doit respecter l’écartement du compas ?', opts: ['Être strictement supérieur à la moitié de AB', 'Être égal à 2 cm exactement', 'Changer entre le point A et le point B', 'Être inférieur au quart de AB'], ok: 0, exp: 'Si le rayon ≤ AB/2, les deux arcs ne se coupent pas ! Et il faut GARDER le même rayon en A et en B.' },
    { q: 'Pour trouver le centre O du cercle circonscrit d’un triangle rectangle ABC (rectangle en A), où place-t-on la pointe du compas ?', opts: ['Au milieu de l’hypoténuse [BC]', 'Sur le sommet de l’angle droit A', 'Sur le milieu de [AB]', 'N’importe où à l’intérieur'], ok: 0, exp: 'Dans un triangle rectangle, le centre du cercle circonscrit est TOUJOURS le milieu de l’hypoténuse !' },
    { q: 'Lors d’une construction de droite parallèle avec la règle et l’équerre, quel instrument reste IMMOBILE ?', opts: ['La règle (qui sert de rail)', 'L’équerre (qui ne bouge pas)', 'Le compas', 'Les deux tournent ensemble'], ok: 0, exp: 'La règle est bloquée comme un rail fixe, et c’est l’équerre qui glisse dessus jusqu’au point C !' },
    { q: 'Pour construire l’image M′ d’un point M par une rotation de centre O et d’angle 90°, quels instruments utilise-t-on ?', opts: ['Équerre (angle 90°) + Compas (report OM′ = OM)', 'Uniquement la règle non graduée', 'Uniquement un rapporteur sans reporter la distance', 'Deux règles parallèles'], ok: 0, exp: 'La rotation conserve la distance au centre (OM′ = OM au compas) et fait tourner de l’angle exact (90° à l’équerre).' },
    { q: 'Pour construire un triangle ABC connaissant ses 3 côtés (7 cm, 5 cm, 4 cm), quel instrument garantit l’exactitude du 3e sommet C ?', opts: ['Le compas (intersection de 2 arcs)', 'L’équerre seule', 'Le rapporteur seul', 'Un pliage à main levée'], ok: 0, exp: 'Le 3e sommet C se trouve exactement à l’intersection des deux arcs de compas (rayons 5 cm et 4 cm).' },
    { q: 'Dans une translation de triangle ABC vers A′B′C′, que peut-on dire des droites (AA′), (BB′) et (CC′) ?', opts: ['Elles sont toutes parallèles et AA′ = BB′ = CC′', 'Elles se coupent toutes au centre de rotation', 'Elles sont perpendiculaires entre elles', 'Elles forment un triangle équilatéral'], ok: 0, exp: 'Dans une translation, tous les points glissent parallèlement, dans le même sens et de la même longueur !' },
    { q: 'Lorsqu’on construit le symétrique M′ d’un point M par rapport à une droite (d) (symétrie axiale), que représente (d) pour le segment [MM′] ?', opts: ['La médiatrice du segment [MM′]', 'Un côté du triangle rectangle', 'La bissectrice de l’angle', 'Une parallèle à [MM′]'], ok: 0, exp: 'La droite (d) est perpendiculaire à [MM′] et passe par son milieu : c’est la médiatrice de [MM′].' },
    { q: 'Comment vérifier au compas que deux segments [AB] et [CD] ont la même longueur sans mesurer avec une règle graduée ?', opts: ['Prendre l’écartement AB au compas et le reporter sur [CD]', 'Utiliser uniquement une équerre', 'Mesurer les angles au rapporteur', 'Tracer un cercle quelconque'], ok: 0, exp: 'Le compas est l’instrument idéal pour reporter et comparer des longueurs avec précision !' },
    { q: 'Pour construire un patron d’un tétraèdre régulier d’arête 4 cm (4 triangles équilatéraux), quel instrument assure que tous les côtés mesurent exactement 4 cm ?', opts: ['Le compas réglé sur 4 cm pour tracer les arcs de chaque sommet', 'L’équerre pour tracer des angles de 90°', 'Uniquement un rapporteur à 45°', 'Une règle non graduée'], ok: 0, exp: 'Chaque sommet d’un triangle équilatéral de côté 4 cm se construit à l’intersection de deux arcs de compas de rayon 4 cm.' },
    { q: 'En géométrie, pourquoi demande-t-on toujours de « laisser apparents les traits de construction » au contrôle ?', opts: ['Pour prouver qu’on a utilisé les vrais instruments (et non tracé au hasard)', 'Pour rendre la feuille plus foncée', 'Parce qu’on n’a pas le droit d’avoir une gomme', 'Pour calculer le périmètre des arcs'], ok: 0, exp: 'Les arcs de compas prouvent au correcteur que la construction est rigoureuse et pas faite à main levée.' }
  ];

  const st = {
    targetId: 'stuGeoConstWrap',
    tab: 'demo',   // 'demo' | 'quiz'
    cIdx: 0,
    step: 1,
    autoTimer: null,
    showEn: false,
    qIdx: 0,
    picked: null,
    checked: false,
    stats: loadStats()
  };

  function _stopAuto() { if (st.autoTimer) { clearInterval(st.autoTimer); st.autoTimer = null; } }

  function toggleAuto() {
    if (st.autoTimer) { _stopAuto(); renderUI(); return; }
    st.step = 1; renderUI();
    st.autoTimer = setInterval(() => {
      if (st.step < 4) { st.step++; beep(620 + st.step * 70, 0.06); renderUI(); }
      else { _stopAuto(); renderUI(); }
    }, 1600);
    renderUI();
  }

  function pickQuiz(oi) {
    if (st.checked) return;
    st.picked = oi; st.checked = true;
    const q = QUIZ_BANK[st.qIdx];
    st.stats.total++;
    if (oi === q.ok) {
      st.stats.ok++; beep(880, 0.13); announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_geo_const', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('GEO_CONSTRUCT', 'QUIZ', 1, 1, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
      } catch (e) {}
    } else beep(220, 0.14);
    saveStats(st.stats); renderUI();
  }

  function printProgramA4() {
    const c = CONSTRUCTIONS[st.cIdx];
    const css = `@page{size:A4 portrait;margin:12mm;}body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;margin:0;font-size:10pt;line-height:1.5;}h1{color:#1e3a8a;font-size:15pt;border-bottom:3px solid #2563eb;padding-bottom:6px;}.step{border:1.4px solid #cbd5e1;border-left:4.5px solid #2563eb;border-radius:9px;padding:7px 11px;margin-bottom:7px;background:#f8fafc;}.zone{border:2px dashed #94a3b8;border-radius:12px;height:105mm;margin-top:12px;padding:10px;color:#64748b;font-size:8.5pt;font-weight:700;}`;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Programme de Construction — ${esc(c.title)}</title><style>${css}</style></head><body>
      <div style="font-size:8.5pt;font-weight:900;color:#2563eb;text-transform:uppercase;">Collège Paul Hermann • Programme de Construction 4<sup>e</sup> (${esc(c.ch)})</div>
      <h1>${esc(c.title)}</h1>
      <div style="text-align:center;margin:8px 0;"><svg viewBox="0 0 340 212" style="width:100%;max-width:300px;border:1.5px solid #cbd5e1;border-radius:10px;">${c.renderSvg(4)}</svg></div>
      ${c.steps.map((sp, i) => `<div class="step"><strong>Étape ${i + 1} (${esc(sp.tool)}) :</strong> ${esc(sp.fr)}</div>`).join('')}
      <div class="zone">✏️ Zone de construction libre (règle, équerre &amp; compas — laisse tes traits de construction visibles !)</div>
    </body></html>`;
    const w = window.open('', '_blank', 'width=840,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 250); }
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    const c = CONSTRUCTIONS[st.cIdx];
    const sp = c.steps[st.step - 1];

    let body = '';
    if (st.tab === 'demo') {
      body = `
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          ${CONSTRUCTIONS.map((it, idx) => `<button type="button" class="btn ${idx === st.cIdx ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.75rem;" onclick="window.PH_GEO_CONST_350._pick(${idx})">${esc(it.title)}</button>`).join('')}
        </div>
        <div style="text-align:center;">
          <svg viewBox="0 0 340 212" class="d325-svg" role="img" aria-label="${esc(c.title)} étape ${st.step}">${c.renderSvg(st.step)}</svg>
        </div>
        <div class="d325-prompt" style="border-left-color:#2563eb;">
          <div style="font-size:0.76rem; font-weight:900; color:#1d4ed8; text-transform:uppercase;">Étape ${st.step} / 4 • ${esc(sp.tool)} (${esc(c.ch)})</div>
          <div style="font-size:0.96rem; font-weight:800; margin-top:3px;">${esc(sp.fr)}</div>
          ${st.showEn ? `<div class="d325-en"><span>🇬🇧 ${esc(sp.en)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter en anglais" onclick="window.PH_GEO_CONST_350.speakEn()">🔊</button></div>` : ''}
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <button type="button" class="btn btn-secondary" ${st.step <= 1 ? 'disabled' : ''} onclick="window.PH_GEO_CONST_350._step(${st.step - 1})">← Précédent</button>
          ${[1, 2, 3, 4].map(n => `<button type="button" class="btn ${st.step === n ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-weight:900;" onclick="window.PH_GEO_CONST_350._step(${n})">${n}</button>`).join('')}
          <button type="button" class="btn btn-secondary" ${st.step >= 4 ? 'disabled' : ''} onclick="window.PH_GEO_CONST_350._step(${st.step + 1})">Suivant →</button>
          <button type="button" class="btn ${st.autoTimer ? 'btn-flash' : 'btn-success'}" style="font-weight:900;" onclick="window.PH_GEO_CONST_350.toggleAuto()">${st.autoTimer ? '⏸ Stop Auto' : '▶ Auto'}</button>
          <button type="button" class="btn btn-secondary" onclick="window.PH_GEO_CONST_350.print()">🖨️ Fiche A4</button>
        </div>`;
    } else {
      const q = QUIZ_BANK[st.qIdx];
      body = `
        <div class="d325-prompt" style="border-left-color:#16a34a;">
          <div style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">Question ${st.qIdx + 1} / ${QUIZ_BANK.length} • Gestes &amp; Instruments</div>
          <div style="font-size:0.96rem; font-weight:800; margin-top:3px;">${esc(q.q)}</div>
        </div>
        <div class="d325-opts">
          ${q.opts.map((o, oi) => {
            const cls = st.checked ? (oi === q.ok ? 'is-ok' : (oi === st.picked ? 'is-ko' : '')) : '';
            return `<button type="button" class="d325-opt ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_GEO_CONST_350.pickQuiz(${oi})">${esc(o)}</button>`;
          }).join('')}
        </div>
        ${st.checked ? `<div class="d325-fb ${st.picked === q.ok ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.picked === q.ok ? '✅ Exact (+25 XP) !' : '❌ À retenir :'} ${esc(q.exp)}</div>
          <div style="text-align:center;"><button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_GEO_CONST_350.nextQuiz()">Question suivante →</button></div>` : ''}`;
    }

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">📐 Atelier Constructions Géométriques (Règle, Équerre &amp; Compas)</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">6 animations pas-à-pas + Quiz d’instruments + Fiche A4</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_GEO_CONST_350._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn ${st.tab === 'demo' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_GEO_CONST_350._tab('demo')">🎬 6 Constructions animées</button>
        <button type="button" class="btn ${st.tab === 'quiz' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_GEO_CONST_350._tab('quiz')">🎯 Quiz Instruments</button>
      </div>
      ${body}`;
  }

  function closeTbiModal() { _stopAuto(); const ov = document.getElementById('phGeoConstOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(tab) {
    if (tab) st.tab = tab;
    _stopAuto();
    let ov = document.getElementById('phGeoConstOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phGeoConstOverlay';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Atelier Constructions Géométriques');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:514; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">📐 Atelier Constructions Géométriques Pas-à-Pas (TBI)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Constructions" onclick="window.PH_GEO_CONST_350.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phGeoConstTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phGeoConstTbiHost');
  }

  window.PH_GEO_CONST_350 = {
    render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal, toggleAuto, pickQuiz, print: printProgramA4,
    nextQuiz: () => { st.qIdx = (st.qIdx + 1) % QUIZ_BANK.length; st.picked = null; st.checked = false; renderUI(); },
    speakEn: () => { const c = CONSTRUCTIONS[st.cIdx]; const sp = c.steps[st.step - 1]; speakEn(sp.en); },
    _tab: (t) => { _stopAuto(); st.tab = t; renderUI(); },
    _pick: (i) => { _stopAuto(); st.cIdx = i; st.step = 1; renderUI(); },
    _step: (n) => { _stopAuto(); st.step = Math.max(1, Math.min(4, n)); renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_geo_const_v350',
      cat: '📐 Géom',
      icon: '📐',
      label: 'Atelier Constructions Géométriques Pas-à-Pas (Règle, Équerre & Compas)',
      kw: 'constructions geometriques regle equerre compas mediatrice triangle cercle circonscrit parallele translation rotation',
      run: () => openTbiModal('demo')
    });
  }
})();
