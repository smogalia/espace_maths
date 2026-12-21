/* ==========================================================================
 * PACK RÉVISION ACTIVE & BREVET 4e — COLLÈGE PAUL HERMANN (v233)
 * Portail Élèves (`eleves.html`)
 *   1. 🃏 Flashcards Swipe 60 cartes (Anki / Leitner tactile mobile + Cloud)
 *   2. 🧭 Parcours Express « 1 Notion = 10 min » (Méthode + 5 Q + Anti-piège)
 *   3. 📄 Simulateur « Mini-Brevet 4e » en 2 parties (/6 sans calc + /14 = /20)
 *      + Fiche de révision générée automatiquement sur les notions ratées
 * ========================================================================== */
(function () {
  'use strict';

  if (document.getElementById('viewHub') || document.getElementById('hubHomeView')) return;

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const stripHtml = (h) => String(h || '')
    .replace(/<span[^>]*class="num"[^>]*>(.*?)<\/span>\s*<span[^>]*class="den"[^>]*>(.*?)<\/span>/gi, '$1/$2')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&times;/g, '×')
    .replace(/&divide;/g, '÷')
    .replace(/&minus;/g, '−')
    .replace(/\s+/g, ' ')
    .trim();

  const shuffleArr = (arr) => {
    const a = [...(arr || [])];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function isChUnlocked(chId) {
    return !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(chId);
  }

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
    } catch (e) {}
  }

  const CH_TO_MANIP = {
    'produit-en-croix': 'propgraph',
    'pythagore': 'pythagore',
    'nombres-relatifs': 'tokens',
    'fractions': 'frac_cutter',
    'calcul-litteral-equations': 'eqbal',
    'puissances': 'scale_pow10',
    'thales': 'thales',
    'statistiques': 'medetendue',
    'probabilites': 'probas',
    'espace-volumes': 'patrons_3d',
    'cosinus': 'trigocercle',
    'transformations': 'trans',
    'grandeurs-composees': 'vitesse',
    'arithmetique': 'carrelage',
    'triangles-egaux': 'triangles_egaux',
    'notion-fonction': 'fonctions',
    'milieux-cercle-circonscrit': 'cercle',
    'pensee-informatique-scratch': 'prog_factory',
    'modeles-en-barres': 'barres'
  };

  function _chToDuelTheme(chId) {
    const m = {
      'nombres-relatifs': 'relatifs', 'fractions': 'fractions', 'calcul-litteral-equations': 'equations',
      'puissances': 'puissances', 'pythagore': 'pythagore', 'thales': 'thales', 'cosinus': 'cosinus',
      'produit-en-croix': 'prop', 'grandeurs-composees': 'vitesses', 'statistiques': 'stats',
      'probabilites': 'probas', 'espace-volumes': 'volumes', 'transformations': 'transformations',
      'arithmetique': 'arithmetique', 'triangles-egaux': 'triangles_egaux',
      'milieux-cercle-circonscrit': 'milieux_cercle', 'notion-fonction': 'fonctions',
      'pensee-informatique-scratch': 'scratch', 'modeles-en-barres': 'prop'
    };
    return m[chId] || 'mix';
  }

  /* ==================== STYLES AUTO-INJECTÉS v233 ==================== */
  function injectRevPackStyles() {
    if (document.getElementById('phRevPack233Styles')) return;
    const st = document.createElement('style');
    st.id = 'phRevPack233Styles';
    st.textContent = `
      /* --- Flashcards Swipe Anki --- */
      .swfc-stage {
        position: relative;
        width: 100%;
        max-width: 500px;
        min-height: 280px;
        margin: 4px auto;
        perspective: 1100px;
        touch-action: pan-y;
        user-select: none;
        -webkit-user-select: none;
      }
      .swfc-card {
        position: relative;
        width: 100%;
        min-height: 264px;
        border-radius: 20px;
        background: #ffffff;
        border: 2.5px solid #c7d2fe;
        box-shadow: 0 14px 36px rgba(15, 23, 42, 0.14);
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        text-align: center;
        cursor: grab;
        transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.16s ease;
        box-sizing: border-box;
      }
      .swfc-card.is-dragging { transition: none; cursor: grabbing; }
      .swfc-card.is-back {
        background: linear-gradient(135deg, #f0fdf4 0%, #ecfeff 100%);
        border-color: #22c55e;
      }
      .swfc-stamp {
        position: absolute;
        top: 14px;
        padding: 4px 12px;
        border-radius: 9px;
        font-size: 0.85rem;
        font-weight: 900;
        letter-spacing: 0.05em;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.1s ease;
      }
      .swfc-stamp.is-ok { right: 14px; border: 2.5px solid #16a34a; color: #15803d; background: rgba(220,252,231,0.92); transform: rotate(8deg); }
      .swfc-stamp.is-ko { left: 14px; border: 2.5px solid #dc2626; color: #b91c1c; background: rgba(254,226,226,0.92); transform: rotate(-8deg); }
      .swfc-formula {
        display: inline-block;
        margin: 8px auto 4px;
        padding: 6px 14px;
        border-radius: 10px;
        background: rgba(79, 70, 229, 0.10);
        border: 1.5px solid rgba(99, 102, 241, 0.35);
        color: #1e1b4b;
        font-weight: 900;
        font-size: 1.06rem;
        white-space: nowrap;
        max-width: 100%;
        overflow-x: auto;
      }
      .swfc-ex {
        display: block;
        margin-top: 8px;
        font-size: 0.92rem;
        font-weight: 700;
        color: #334155;
        line-height: 1.55;
      }
      .math-nowrap {
        white-space: nowrap;
        display: inline-block;
      }
      body.dark-mode .swfc-formula {
        background: rgba(129, 140, 248, 0.18) !important;
        border-color: rgba(165, 180, 252, 0.5) !important;
        color: #e0e7ff !important;
      }
      body.dark-mode .swfc-ex {
        color: #cbd5e1 !important;
      }

      /* --- Modale Parcours Express 10 min --- */
      #phExpress10Overlay {
        position: fixed;
        inset: 0;
        z-index: 9520;
        background: rgba(15, 23, 42, 0.86);
        backdrop-filter: blur(4px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 12px;
        overflow-y: auto;
      }
      #phExpress10Overlay.is-open { display: flex; }
      .ph-exp-box {
        background: #ffffff;
        color: #0f172a;
        border-radius: 20px;
        max-width: 780px;
        width: 100%;
        max-height: 92vh;
        overflow-y: auto;
        padding: 16px 20px 20px;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .ph-exp-steps {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
      }
      .ph-exp-step-pill {
        padding: 6px 8px;
        border-radius: 10px;
        border: 1.5px solid #cbd5e1;
        background: #f8fafc;
        color: #64748b;
        font-size: 0.76rem;
        font-weight: 900;
        text-align: center;
      }
      .ph-exp-step-pill.is-cur { border-color: #4f46e5; background: #eef2ff; color: #312e81; }
      .ph-exp-step-pill.is-done { border-color: #16a34a; background: #dcfce7; color: #14532d; }

      /* Mode Sombre */
      body.dark-mode .swfc-card {
        background: #1e293b !important;
        border-color: #4f46e5 !important;
        color: #f8fafc !important;
      }
      body.dark-mode .swfc-card.is-back {
        background: linear-gradient(135deg, #052e16 0%, #0f172a 100%) !important;
        border-color: #22c55e !important;
      }
      body.dark-mode .ph-exp-box {
        background: #111827 !important;
        color: #f8fafc !important;
        border: 1.5px solid #334155;
      }
      body.dark-mode .ph-exp-step-pill:not(.is-cur):not(.is-done) {
        background: #1e293b !important;
        border-color: #334155 !important;
        color: #94a3b8 !important;
      }
    `;
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * 1. 🃏 FLASHCARDS SWIPE 60 CARTES (FORMULES, MÉTHODES & PIÈGES 4e — ANKI)
   * ========================================================================== */
  const _f = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const _fm = (txt) => `<div class="swfc-formula">${txt}</div>`;
  const _nw = (txt) => `<span class="math-nowrap">${txt}</span>`;

  const SWIPE_FC_60 = [
    // Ch. 1 Proportionnalité & %
    { id: 'sw01', ch: 'produit-en-croix', q: 'Comment reconnaître une situation de proportionnalité sur un graphique ?', a: 'Les points sont alignés sur une <strong>droite passant par l’origine</strong><br>' + _fm('O (0 ; 0)') },
    { id: 'sw02', ch: 'produit-en-croix', q: 'Comment calculer une 4<sup>e</sup> proportionnelle (produit en croix) ?', a: 'On multiplie les deux nombres de la <strong>diagonale complète</strong>,<br>puis on <strong>divise</strong> par le 3<sup>e</sup> nombre.' },
    { id: 'sw03', ch: 'produit-en-croix', q: 'Quel coefficient multiplicateur correspond à une augmentation de +20 % ?', a: _fm('× 1,20') + `<div class="swfc-ex">car ${_nw('1 + ' + _f('20', '100') + ' = 1,20')}</div>` },
    { id: 'sw04', ch: 'produit-en-croix', q: 'Quel coefficient multiplicateur correspond à une réduction de −15 % ?', a: _fm('× 0,85') + `<div class="swfc-ex">car ${_nw('1 − ' + _f('15', '100') + ' = 0,85')}</div>` },
    // Ch. 2 Pythagore
    { id: 'sw05', ch: 'pythagore', q: 'Énoncé du théorème de Pythagore (triangle ABC rectangle en A) ?', a: _fm('BC² = AB² + AC²') + '<div class="swfc-ex">Le carré de l’<strong>hypoténuse</strong> est égal à la somme des carrés des deux côtés de l’angle droit.</div>' },
    { id: 'sw06', ch: 'pythagore', q: 'Dans Pythagore, quand fait-on une SOUSTRACTION ?', a: 'Quand on cherche un <strong>côté de l’angle droit</strong><br>(plus petit que l’hypoténuse) :' + _fm('c² = hyp² − autre²') },
    { id: 'sw07', ch: 'pythagore', q: 'Comment rédiger la Réciproque de Pythagore pour prouver qu’un triangle est rectangle ?', a: 'Faire <strong>deux calculs SÉPARÉS</strong> :<br>• d’une part : <strong>(plus grand côté)²</strong><br>• d’autre part : <strong>somme des carrés des 2 autres</strong><br>Puis comparer les deux résultats !' },
    { id: 'sw08', ch: 'pythagore', q: 'Quelle est la dernière étape indispensable pour trouver une longueur avec Pythagore ?', a: 'Prendre la <strong>racine carrée (√)</strong> !' + `<div class="swfc-ex">Exemple : si ${_nw('<strong>BC² = 25</strong>')}, alors<br>${_fm('BC = √25 = 5 cm')}</div>` },
    // Ch. 3 Relatifs
    { id: 'sw09', ch: 'nombres-relatifs', q: `Comment additionner deux relatifs de MÊME signe ?<br>${_fm('(−4) + (−7)')}`, a: 'On garde le <strong>signe commun</strong> et on <strong>additionne</strong> les distances à zéro :' + _fm('(−4) + (−7) = −11') },
    { id: 'sw10', ch: 'nombres-relatifs', q: `Comment additionner deux relatifs de SIGNES CONTRAIRES ?<br>${_fm('(−8) + 5')}`, a: 'On garde le signe du <strong>plus grand en distance à zéro</strong> et on <strong>soustrait</strong> :' + _fm('(−8) + 5 = −3') },
    { id: 'sw11', ch: 'nombres-relatifs', q: `Comment soustraire un nombre relatif ?<br>${_fm('5 − (−3)')}`, a: 'Soustraire un nombre revient à <strong>ajouter son opposé</strong> :' + _fm('5 − (−3) = 5 + 3 = 8') },
    { id: 'sw12', ch: 'nombres-relatifs', q: 'Règle des signes pour un PRODUIT ou un QUOTIENT de relatifs ?', a: '• <strong>Même signe → +</strong> ' + _nw('(ex. (−3) × (−4) = +12)') + '<br>• <strong>Signes contraires → −</strong> ' + _nw('(ex. 3 × (−4) = −12)') },
    { id: 'sw13', ch: 'nombres-relatifs', q: `Différence entre ${_nw('<strong>(−3)²</strong>')} et ${_nw('<strong>−3²</strong>')} ?`, a: _fm('(−3)² = (−3) × (−3) = +9') + '<br>alors que' + _fm('−3² = −(3 × 3) = −9') },
    // Ch. 4 Fractions
    { id: 'sw14', ch: 'fractions', q: 'Comment additionner ou soustraire deux fractions ?', a: 'Il faut d’abord les mettre au <strong>MÊME DÉNOMINATEUR</strong>,<br>puis additionner ou soustraire uniquement les <strong>numérateurs</strong>.' },
    { id: 'sw15', ch: 'fractions', q: `Comment multiplier deux fractions ?<br>${_fm(_f('a', 'b') + ' × ' + _f('c', 'd'))}`, a: 'Pas besoin de dénominateur commun :<br>on multiplie <strong>numérateurs entre eux</strong> et <strong>dénominateurs entre eux</strong> :' + _fm(_f('a', 'b') + ' × ' + _f('c', 'd') + ' = ' + _f('a × c', 'b × d')) },
    { id: 'sw16', ch: 'fractions', q: `Comment diviser par une fraction ?<br>${_fm(_f('a', 'b') + ' ÷ ' + _f('c', 'd'))}`, a: 'Diviser par un nombre non nul, c’est <strong>multiplier par son INVERSE</strong> :' + _fm(_f('a', 'b') + ' ÷ ' + _f('c', 'd') + ' = ' + _f('a', 'b') + ' × ' + _f('d', 'c')) },
    { id: 'sw17', ch: 'fractions', q: `Quelle est la différence entre l’OPPOSÉ et l’INVERSE de ${_f('3', '4')} ?`, a: `• <strong>Opposé :</strong> ${_nw('<strong>−' + _f('3', '4') + '</strong>')} (somme = 0)<br>• <strong>Inverse :</strong> ${_nw('<strong>' + _f('4', '3') + '</strong>')} (produit = 1)` },
    // Ch. 5 Calcul littéral & Équations
    { id: 'sw18', ch: 'calcul-litteral-equations', q: `Peut-on réduire ${_nw('<strong>3x + 5</strong>')} en ${_nw('<strong>8x</strong>')} ?`, a: '<strong>NON !</strong><br>On ne mélange jamais les <strong>x</strong> et les <strong>nombres seuls</strong> (familles différentes).' },
    { id: 'sw19', ch: 'calcul-litteral-equations', q: `Différence entre ${_nw('<strong>x + x</strong>')} et ${_nw('<strong>x × x</strong>')} ?`, a: _fm('x + x = 2x') + ' (le double)<br>' + _fm('x × x = x²') + ' (le carré)' },
    { id: 'sw20', ch: 'calcul-litteral-equations', q: `Formule de la simple distributivité :<br>${_fm('k(a + b) = ?')}`, a: _fm('k(a + b) = k×a + k×b') + '<div class="swfc-ex">On distribue <strong>k</strong> à TOUS les termes dans la parenthèse.</div>' },
    { id: 'sw21', ch: 'calcul-litteral-equations', q: `Que fait un signe « − » devant une parenthèse ?<br>${_fm('−(3x − 5)')}`, a: 'Il <strong>inverse tous les signes</strong> à l’intérieur :' + _fm('−(3x − 5) = −3x + 5') },
    { id: 'sw22', ch: 'calcul-litteral-equations', q: `Formule de la double distributivité :<br>${_fm('(a + b)(c + d) = ?')}`, a: _fm('(a + b)(c + d) = ac + ad + bc + bd') + '<div class="swfc-ex">4 produits à développer puis réduire.</div>' },
    { id: 'sw23', ch: 'calcul-litteral-equations', q: 'Règle d’or pour résoudre une équation (balance) ?', a: 'On applique toujours la <strong>MÊME opération inverse aux deux membres</strong><br>pour garder l’équilibre et isoler <strong>x</strong>.' },
    // Ch. 6 Puissances
    { id: 'sw24', ch: 'puissances', q: 'Que vaut 10⁰ (et tout nombre non nul à la puissance 0) ?', a: _fm('10⁰ = 1') + '<div class="swfc-ex">Et <strong>a⁰ = 1</strong> pour tout nombre a ≠ 0.</div>' },
    { id: 'sw25', ch: 'puissances', q: 'Un nombre comme 10⁻³ est-il négatif ?', a: '<strong>NON !</strong> Un exposant négatif donne un petit nombre <strong>positif</strong> :' + _fm('10⁻³ = ' + _f('1', '10³') + ' = 0,001 > 0') },
    { id: 'sw26', ch: 'puissances', q: `Formules des puissances de 10 :<br>${_nw('10ᵃ × 10ᵇ')} et ${_nw('10ᵃ ÷ 10ᵇ')} ?`, a: _fm('10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ') + '<br>' + _fm('10ᵃ ÷ 10ᵇ = 10ᵃ⁻ᵇ') },
    { id: 'sw27', ch: 'puissances', q: 'Qu’est-ce que l’écriture scientifique d’un nombre positif ?', a: _fm('a × 10ⁿ') + '<div class="swfc-ex">avec <strong>1 ≤ a &lt; 10</strong> (1 seul chiffre non nul avant la virgule) et n entier relatif.</div>' },
    { id: 'sw28', ch: 'puissances', q: 'Préfixes SI à connaître : kilo, méga, giga, milli, micro, nano ?', a: '• <strong>k = 10³</strong> &nbsp;•&nbsp; <strong>M = 10⁶</strong> &nbsp;•&nbsp; <strong>G = 10⁹</strong><br>• <strong>m = 10⁻³</strong> &nbsp;•&nbsp; <strong>µ = 10⁻⁶</strong> &nbsp;•&nbsp; <strong>n = 10⁻⁹</strong>' },
    // Ch. 7 Thalès
    { id: 'sw29', ch: 'thales', q: 'Quelle condition géométrique est OBLIGATOIRE pour appliquer Thalès ?', a: 'Des <strong>points alignés</strong> (droites sécantes)<br>ET deux <strong>droites PARALLÈLES</strong> :' + _fm('(MN) // (BC)') },
    { id: 'sw30', ch: 'thales', q: 'Comment écrire les 3 rapports égaux de Thalès sans se tromper ?', a: 'Toujours <strong>Petit triangle ÷ Grand triangle</strong> depuis le sommet commun :' + _fm(_f('AM', 'AB') + ' = ' + _f('AN', 'AC') + ' = ' + _f('MN', 'BC')) },
    { id: 'sw31', ch: 'thales', q: 'Si une figure est agrandie de rapport k, par combien sont multipliées son AIRE et son VOLUME ?', a: '• Longueurs : <strong>× k</strong><br>• Aires : <strong>× k²</strong><br>• Volumes : <strong>× k³</strong>' },
    // Ch. 8 Statistiques
    { id: 'sw32', ch: 'statistiques', q: 'Comment calculer une moyenne pondérée (avec effectifs) ?', a: _fm(_f('Somme des (valeur × effectif)', 'Effectif total')) },
    { id: 'sw33', ch: 'statistiques', q: 'Quelle est la 1<sup>re</sup> étape OBLIGATOIRE avant de chercher la médiane ?', a: '<strong>Ranger toutes les valeurs dans l’ordre croissant !</strong>' },
    { id: 'sw34', ch: 'statistiques', q: 'Comment calculer l’étendue d’une série statistique ?', a: _fm('Étendue = Valeur max − Valeur min') },
    { id: 'sw35', ch: 'statistiques', q: 'Que signifie une médiane égale à 12 sur les notes d’une classe ?', a: '<strong>Au moins la moitié (50 %)</strong> des élèves ont eu 12 ou plus<br>(et au moins la moitié 12 ou moins).' },
    // Ch. 9 Probabilités
    { id: 'sw36', ch: 'probabilites', q: 'Entre quels nombres est toujours comprise une probabilité p(A) ?', a: _fm('0 ≤ p(A) ≤ 1') + '<div class="swfc-ex">0 = impossible • 1 = certain.</div>' },
    { id: 'sw37', ch: 'probabilites', q: 'Formule de la probabilité de l’événement contraire (non A) ?', a: _fm('p(non A) = 1 − p(A)') + '<div class="swfc-ex">Car la somme des probabilités de toutes les issues vaut 1.</div>' },
    { id: 'sw38', ch: 'probabilites', q: 'Formule d’une probabilité en situation d’équiprobabilité ?', a: _fm('p(A) = ' + _f('Nombre d’issues favorables', 'Nombre total d’issues')) },
    // Ch. 10 Espace & Volumes
    { id: 'sw39', ch: 'espace-volumes', q: 'Formule du volume d’un pavé droit ou d’un prisme droit ?', a: _fm('V = Aire de la base × hauteur') + '<div class="swfc-ex">Pour un pavé droit : <strong>V = L × l × h</strong>.</div>' },
    { id: 'sw40', ch: 'espace-volumes', q: 'Formule du volume d’un cylindre de rayon r et hauteur h ?', a: _fm('V = π × r² × h') },
    { id: 'sw41', ch: 'espace-volumes', q: 'Formule du volume d’une PYRAMIDE ou d’un CÔNE ?', a: _fm('V = ' + _f('Aire de la base × hauteur', '3')) + '<div class="swfc-ex">Solide pointu → toujours <strong>÷ 3</strong> !</div>' },
    { id: 'sw42', ch: 'espace-volumes', q: 'Correspondance magique entre dm³ et litres (L) ?', a: _fm('1 dm³ = 1 L') + '<div class="swfc-ex">Et <strong>1 m³ = 1 000 L</strong> • <strong>1 cm³ = 1 mL</strong>.</div>' },
    // Ch. 11 Cosinus
    { id: 'sw43', ch: 'cosinus', q: 'Formule du cosinus d’un angle aigu dans un triangle rectangle ?', a: _fm('cos(â) = ' + _f('Côté adjacent', 'Hypoténuse')) },
    { id: 'sw44', ch: 'cosinus', q: 'Le cosinus d’un angle aigu peut-il être égal à 1,2 ?', a: '<strong>NON !</strong> L’hypoténuse étant le plus grand côté :' + _fm('0 < cos(â) < 1') },
    { id: 'sw45', ch: 'cosinus', q: 'Quelle touche calculatrice utilise-t-on pour trouver la MESURE d’un angle à partir de son cosinus ?', a: _fm('Arccos (ou cos⁻¹)') + '<div class="swfc-ex">Touche Seconde + cos, calculatrice réglée en <strong>DEGRÉS (D)</strong>.</div>' },
    // Ch. 12 Transformations
    { id: 'sw46', ch: 'transformations', q: 'Quelles sont les 3 caractéristiques d’une translation ?', a: '• Une <strong>direction</strong> (droite)<br>• Un <strong>sens</strong> (flèche)<br>• Une <strong>longueur</strong> (distance du glissement)' },
    { id: 'sw47', ch: 'transformations', q: 'Une symétrie centrale de centre O équivaut à quelle rotation ?', a: 'Une <strong>rotation de centre O et d’angle 180°</strong><br>(un demi-tour exact).' },
    { id: 'sw48', ch: 'transformations', q: 'Que conservent les symétries, translations et rotations ?', a: 'Elles conservent les <strong>longueurs</strong>, les <strong>angles</strong>, l’<strong>alignement</strong>, le <strong>parallélisme</strong> et les <strong>aires</strong>.' },
    // Ch. 13 Grandeurs composées
    { id: 'sw49', ch: 'grandeurs-composees', q: 'Les 3 formules du triangle Vitesse / Distance / Temps ?', a: _fm('v = ' + _f('d', 't')) + ' &nbsp; ' + _fm('d = v × t') + ' &nbsp; ' + _fm('t = ' + _f('d', 'v')) },
    { id: 'sw50', ch: 'grandeurs-composees', q: 'Combien vaut 1 h 30 min en heures décimales ? (Piège classique !)', a: _fm('1 h 30 min = 1,5 h') + `<div class="swfc-ex">Et NON 1,3 h ! Car 30 min = ${_f('30', '60')} = <strong>0,5 h</strong>.<br>De même : 15 min = 0,25 h • 45 min = 0,75 h.</div>` },
    { id: 'sw51', ch: 'grandeurs-composees', q: 'Comment convertir des m/s en km/h (et inversement) ?', a: '• m/s → km/h : <strong>× 3,6</strong><br>• km/h → m/s : <strong>÷ 3,6</strong>' },
    // Ch. 14 Arithmétique
    { id: 'sw52', ch: 'arithmetique', q: 'Quels sont les 8 premiers nombres premiers ?', a: _fm('2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19') + '<div class="swfc-ex">Attention : <strong>1 n’est PAS premier</strong>, et 2 est le seul pair.</div>' },
    { id: 'sw53', ch: 'arithmetique', q: 'Critère de divisibilité par 3 et par 9 ?', a: 'On <strong>additionne tous les chiffres</strong> du nombre :<br>si la somme est dans la table de 3 (ou 9), le nombre est divisible par 3 (ou 9).' },
    { id: 'sw54', ch: 'arithmetique', q: 'À quoi sert la décomposition en facteurs premiers ?', a: 'À <strong>simplifier une fraction</strong> au maximum (irréductible)<br>et à trouver le <strong>PGCD</strong> (partages / carrelage sans découpe).' },
    // Ch. 15 Triangles égaux
    { id: 'sw55', ch: 'triangles-egaux', q: 'Quels sont les 3 cas d’égalité de deux triangles ?', a: '• <strong>CCC</strong> (3 côtés égaux)<br>• <strong>CAC</strong> (1 angle entre 2 côtés égaux)<br>• <strong>ACA</strong> (1 côté entre 2 angles égaux)' },
    { id: 'sw56', ch: 'triangles-egaux', q: 'Deux triangles qui ont les 3 mêmes angles sont-ils forcément égaux ?', a: '<strong>NON !</strong><br>Ils sont seulement <em>semblables</em> (l’un peut être un agrandissement de l’autre).' },
    // Ch. 16 Fonctions
    { id: 'sw57', ch: 'notion-fonction', q: `Dans ${_nw('<strong>f(3) = 7</strong>')}, qui est l’IMAGE et qui est l’ANTÉCÉDENT ?`, a: '• <strong>7 est l’image</strong> de 3 (axe vertical y)<br>• <strong>3 est un antécédent</strong> de 7 (axe horizontal x)' },
    // Ch. 17 Milieux & Cercle
    { id: 'sw58', ch: 'milieux-cercle-circonscrit', q: 'Si un triangle est inscrit dans un cercle ayant un de ses côtés pour diamètre, quelle est sa nature ?', a: 'C’est un <strong>triangle RECTANGLE</strong><br>(l’angle droit est situé en face du diamètre).' },
    // Ch. 18 Scratch
    { id: 'sw59', ch: 'pensee-informatique-scratch', q: 'Dans Scratch, différence entre « mettre x à 5 » et « ajouter 5 à x » ?', a: '• <strong>Mettre à 5</strong> remplace la valeur par 5<br>• <strong>Ajouter 5</strong> additionne 5 à la valeur précédente (x + 5)' },
    // Ch. 19 Modèles en barres
    { id: 'sw60', ch: 'modeles-en-barres', q: 'Léa a 3 fois plus que Tom, et ensemble ils ont 48 €. Combien de parts égales dessine-t-on ?', a: '<strong>4 parts égales</strong> (1 part pour Tom + 3 parts pour Léa)' + _fm('1 part = 48 ÷ 4 = 12 €') }
  ];

  const swFcSt = {
    filter: 'all', // 'all' | 'review' | chId
    queue: [],
    total: 0,
    mastered: 0,
    flipped: false,
    done: false
  };

  function _swFcKey(c) { return `swfc_${c.id}`; }
  function _loadSwFcMastery() {
    try { return JSON.parse(localStorage.getItem('ph_maths4e_fc_mastery_v1') || '{}') || {}; } catch (e) { return {}; }
  }
  function _saveSwFcMastery(m) {
    try { localStorage.setItem('ph_maths4e_fc_mastery_v1', JSON.stringify(m)); } catch (e) {}
  }

  function initSwipeFc(filterVal) {
    if (filterVal !== undefined) swFcSt.filter = filterVal;
    const bank = SWIPE_FC_60.filter(c => isChUnlocked(c.ch));
    const mastery = _loadSwFcMastery();
    let pool = [];
    if (swFcSt.filter === 'review') {
      pool = shuffleArr(bank.filter(c => (Number(mastery[_swFcKey(c)]) || 0) < 3)).slice(0, 15);
    } else if (swFcSt.filter === 'all') {
      // Priorité aux cartes non encore maîtrisées
      const todo = shuffleArr(bank.filter(c => (Number(mastery[_swFcKey(c)]) || 0) < 3));
      const known = shuffleArr(bank.filter(c => (Number(mastery[_swFcKey(c)]) || 0) >= 3));
      pool = [...todo, ...known].slice(0, 15);
    } else {
      pool = shuffleArr(bank.filter(c => c.ch === swFcSt.filter));
    }
    swFcSt.queue = pool.map(c => ({ ...c }));
    swFcSt.total = swFcSt.queue.length;
    swFcSt.mastered = 0;
    swFcSt.flipped = false;
    swFcSt.done = swFcSt.queue.length === 0;
    renderSwipeFcPanel();
  }

  function rateSwipeFc(isKnown) {
    if (!swFcSt.queue.length) return;
    const cur = swFcSt.queue.shift();
    const m = _loadSwFcMastery();
    m[_swFcKey(cur)] = isKnown ? 3 : 1;
    _saveSwFcMastery(m);
    if (isKnown) {
      swFcSt.mastered++;
      beep(820, 0.08);
    } else {
      swFcSt.queue.splice(Math.min(2, swFcSt.queue.length), 0, cur);
      beep(310, 0.09);
    }
    swFcSt.flipped = false;
    if (!swFcSt.queue.length) {
      swFcSt.done = true;
      beep(920, 0.16);
      try {
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_flashcards_3d', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('FLASHCARDS', `SWIPE_${swFcSt.filter}`, swFcSt.total, swFcSt.total, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    }
    renderSwipeFcPanel();
  }

  function _bindSwipeGestures() {
    const card = document.getElementById('swfcActiveCard');
    if (!card) return;
    const stOk = document.getElementById('swfcStampOk');
    const stKo = document.getElementById('swfcStampKo');
    let startX = 0, dx = 0, dragging = false, moved = false;

    card.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      dx = 0;
      card.classList.add('is-dragging');
      try { card.setPointerCapture(e.pointerId); } catch (err) {}
    });

    card.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      if (Math.abs(dx) > 8) moved = true;
      const rot = Math.max(-18, Math.min(18, dx * 0.08));
      card.style.transform = `translateX(${dx}px) rotate(${rot}deg)`;
      if (stOk) stOk.style.opacity = dx > 20 ? String(Math.min(1, dx / 85)) : '0';
      if (stKo) stKo.style.opacity = dx < -20 ? String(Math.min(1, -dx / 85)) : '0';
    });

    const finishDrag = () => {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('is-dragging');
      if (dx > 75) {
        card.style.transform = 'translateX(420px) rotate(20deg)';
        setTimeout(() => rateSwipeFc(true), 120);
      } else if (dx < -75) {
        card.style.transform = 'translateX(-420px) rotate(-20deg)';
        setTimeout(() => rateSwipeFc(false), 120);
      } else {
        card.style.transform = '';
        if (stOk) stOk.style.opacity = '0';
        if (stKo) stKo.style.opacity = '0';
        if (!moved) {
          swFcSt.flipped = !swFcSt.flipped;
          renderSwipeFcPanel();
        }
      }
    };
    card.addEventListener('pointerup', finishDrag);
    card.addEventListener('pointercancel', finishDrag);
  }

  function renderSwipeFcPanel() {
    injectRevPackStyles();
    const wrap = document.getElementById('stuSwipeFcWrap');
    if (!wrap) return;
    if (!swFcSt.total && !swFcSt.done) { initSwipeFc(); return; }

    const bankAll = SWIPE_FC_60.filter(c => isChUnlocked(c.ch));
    const mastery = _loadSwFcMastery();
    const knownGlobal = bankAll.filter(c => (Number(mastery[_swFcKey(c)]) || 0) >= 3).length;
    const cur = swFcSt.queue[0];
    const chObj = cur && typeof CHAPTERS !== 'undefined' ? CHAPTERS.find(c => c.id === cur.ch) : null;
    const pctSess = swFcSt.total ? Math.round((swFcSt.mastered / swFcSt.total) * 100) : 0;

    wrap.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; width:100%;">
        <div style="display:flex; gap:7px; align-items:center; flex-wrap:wrap;">
          <strong style="font-size:0.92rem;">⚡ Flashcards Swipe (Anki / Leitner) :</strong>
          <select class="auto-select" style="padding:5px 9px; font-size:0.82rem;" onchange="window.PH_SWIPE_FC.init(this.value)">
            <option value="all" ${swFcSt.filter === 'all' ? 'selected' : ''}>🔀 Mix Formules &amp; Méthodes (15 / ${bankAll.length})</option>
            <option value="review" ${swFcSt.filter === 'review' ? 'selected' : ''}>🔁 Uniquement « À revoir »</option>
            ${(typeof CHAPTERS !== 'undefined' ? CHAPTERS : []).map(ch => {
              const ok = isChUnlocked(ch.id);
              const cnt = SWIPE_FC_60.filter(c => c.ch === ch.id).length;
              if (!cnt) return '';
              return `<option value="${ch.id}" ${swFcSt.filter === ch.id ? 'selected' : ''} ${ok ? '' : 'disabled'}>${ok ? '' : '🔒 '}${esc(ch.tag)} — ${esc(ch.title)} (${cnt})</option>`;
            }).join('')}
          </select>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#eef2ff; color:#312e81;">🧠 Global : ${knownGlobal} / ${bankAll.length}</span>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_SWIPE_FC.init()">🎲 Nouveau paquet</button>
          <button type="button" class="btn btn-primary" style="padding:5px 10px; font-size:0.78rem; font-weight:800;" onclick="window.PH_SWIPE_FC.printA4()" title="Imprimer les Flashcards papier A4 à découper (Pliables 1 face ou Recto-Verso Miroir)">🖨️ Cartes A4</button>
        </div>
      </div>

      <div class="auto-progress-bar" style="width:100%; max-width:440px; margin:0 auto;"><div class="auto-progress-fill" style="width:${pctSess}%;"></div></div>

      ${swFcSt.done ? `
        <div style="text-align:center; padding:22px; display:flex; flex-direction:column; gap:10px; align-items:center;">
          <div style="font-size:2.6rem;">🏆</div>
          <div style="font-size:1.18rem; font-weight:900; color:#15803d;">Paquet Swipe 100 % validé (${swFcSt.total} cartes • +25 XP) !</div>
          <div style="font-size:0.84rem; font-weight:700; color:#475569;">Tu maîtrises maintenant <strong>${knownGlobal} / ${bankAll.length}</strong> formules &amp; méthodes essentielles de 4e.</div>
          <button type="button" class="btn btn-primary" onclick="window.PH_SWIPE_FC.init()">🔄 Relancer un paquet</button>
        </div>
      ` : (cur ? `
        <div class="swfc-stage">
          <div id="swfcActiveCard" class="swfc-card ${swFcSt.flipped ? 'is-back' : ''}">
            <span id="swfcStampOk" class="swfc-stamp is-ok">✅ JE SAIS !</span>
            <span id="swfcStampKo" class="swfc-stamp is-ko">🔁 À REVOIR</span>
            <div style="display:flex; justify-content:space-between; align-items:center; width:100%; gap:6px;">
              <span class="passport-pill" style="background:${swFcSt.flipped ? '#16a34a' : '#eef2ff'}; color:${swFcSt.flipped ? '#ffffff' : '#3730a3'};">
                ${swFcSt.flipped ? '✅ Réponse / Formule' : (chObj ? `${esc(chObj.tag)} — ${esc(chObj.title)}` : 'Formule 4e')}
              </span>
              <span style="font-size:0.76rem; font-weight:900; color:#64748b;">Reste ${swFcSt.queue.length}</span>
            </div>
            <div style="font-size:${swFcSt.flipped ? '1.08rem' : '1.18rem'}; font-weight:${swFcSt.flipped ? '800' : '900'}; line-height:1.45; margin:14px 0;">
              ${swFcSt.flipped ? cur.a : cur.q}
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; width:100%; font-size:0.74rem; font-weight:700; color:#64748b;">
              <span>← Glisse gauche : À revoir</span>
              <span>👆 Tap : retourner</span>
              <span>Glisse droite : Je sais →</span>
            </div>
          </div>
        </div>

        <div style="display:flex; gap:9px; flex-wrap:wrap; justify-content:center; align-items:center;">
          <button type="button" class="btn btn-danger" style="padding:9px 16px; font-weight:900;" onclick="window.PH_SWIPE_FC.rate(false)">← 🔁 À revoir</button>
          <button type="button" class="btn btn-secondary" style="padding:9px 14px;" onclick="window.PH_SWIPE_FC.flip()">🔄 Retourner</button>
          <button type="button" class="btn btn-success" style="padding:9px 16px; font-weight:900;" onclick="window.PH_SWIPE_FC.rate(true)">✅ Je sais →</button>
          ${window.PH_TTS && window.PH_TTS.isSupported && window.PH_TTS.isSupported()
            ? `<button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS.speak(window.PH_SWIPE_FC._curSpeech(), this)">🔊 Écouter</button>`
            : ''}
        </div>
      ` : '<div style="padding:18px; color:#64748b; font-weight:800;">Aucune carte disponible dans ce filtre (bravo, tout est maîtrisé !).</div>')}`;

    _bindSwipeGestures();
  }

  /* ==========================================================================
   * 2. 🧭 PARCOURS EXPRESS « 1 NOTION = 10 MIN » (MÉTHODE → 5 Q → ANTI-PIÈGE)
   * ========================================================================== */
  const expSt = {
    open: false,
    chId: '',
    chObj: null,
    step: 1,        // 1: Méthode/Manip | 2: 5 Questions | 3: Copie Piège | 4: Bilan
    questions: [],
    qIdx: 0,
    qRevealed: false,
    qDraft: '',
    qEval: null,
    qOkCount: 0,
    errCopy: null,
    errClicked: null,
    errOk: false,
    errRevealed: false,
    startTs: 0
  };

  function _pickQuestionsForChapter(chId, count) {
    const out = [];
    const seen = new Set();
    const pushIfNew = (q) => {
      if (!q || !q.question || !q.answer) return false;
      const key = stripHtml(q.question);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      out.push(q);
      return true;
    };

    const ch = (typeof CHAPTERS !== 'undefined') ? CHAPTERS.find(c => c.id === chId) : null;
    let guard = 0;
    while (out.length < count && guard < count * 14) {
      guard++;
      if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length && guard <= count * 8) {
        const fn = ch.flashGenerators[Math.floor(Math.random() * ch.flashGenerators.length)];
        const g = fn();
        if (g) {
          pushIfNew({ chId, title: ch.title, question: g.question, answer: g.answer, detail: g.detail || '' });
          continue;
        }
      }
      if (typeof window.genDuelQuestion === 'function') {
        const dq = window.genDuelQuestion(_chToDuelTheme(chId), 2);
        if (dq && dq.options && dq.options[dq.correctIdx] !== undefined) {
          pushIfNew({
            chId,
            title: ch ? ch.title : (dq.cat || 'Maths 4e'),
            question: dq.q,
            answer: dq.options[dq.correctIdx],
            detail: dq.explain || '',
            qcmOptions: dq.options,
            qcmCorrectIdx: dq.correctIdx
          });
        }
      }
    }
    return out;
  }

  function _pickErrorCopyForChapter(chId) {
    const bank = (typeof ERROR_BANK !== 'undefined' && Array.isArray(ERROR_BANK)) ? ERROR_BANK : [];
    const matching = bank.filter(e => e.chapterId === chId);
    const pool = matching.length ? matching : bank.filter(e => isChUnlocked(e.chapterId));
    if (!pool.length) return null;
    const item = pool[Math.floor(Math.random() * pool.length)];
    if (!item || typeof item.generate !== 'function') return null;
    const gen = item.generate();
    // Parse lines from copieHtml to make them clickable (anti-spoiler)
    const tmp = document.createElement('div');
    tmp.innerHTML = gen.copieHtml || '';
    const divs = Array.from(tmp.children);
    const lines = divs.map(d => ({ html: d.innerHTML, isWrong: d.classList.contains('err-line') }));
    return { ...item, ...gen, lines };
  }

  function openExpress10(chId) {
    if ((typeof ERROR_BANK === 'undefined' || !ERROR_BANK.length) && window.PH_LAZY && window.PH_LAZY.ensureErrorBank) {
      window.PH_LAZY.ensureErrorBank().then(() => openExpress10(chId));
      return;
    }
    if (!isChUnlocked(chId)) {
      if (window.PH_ACCESS && window.PH_ACCESS.showLockedNotice) window.PH_ACCESS.showLockedNotice('Ce chapitre');
      return;
    }
    const ch = (typeof CHAPTERS !== 'undefined') ? CHAPTERS.find(c => c.id === chId) : null;
    if (!ch) return;
    injectRevPackStyles();

    expSt.open = true;
    expSt.chId = chId;
    expSt.chObj = ch;
    expSt.step = 1;
    expSt.questions = _pickQuestionsForChapter(chId, 5);
    expSt.qIdx = 0;
    expSt.qRevealed = false;
    expSt.qDraft = '';
    expSt.qEval = null;
    expSt.qOkCount = 0;
    expSt.errCopy = _pickErrorCopyForChapter(chId);
    expSt.errClicked = null;
    expSt.errOk = false;
    expSt.errRevealed = false;
    expSt.startTs = Date.now();

    let ov = document.getElementById('phExpress10Overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phExpress10Overlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      document.body.appendChild(ov);
    }
    ov.classList.add('is-open');
    renderExpress10();
  }

  function closeExpress10() {
    expSt.open = false;
    const ov = document.getElementById('phExpress10Overlay');
    if (ov) ov.classList.remove('is-open');
    if (window.PH_MATH_KEYPAD && window.PH_MATH_KEYPAD.close) window.PH_MATH_KEYPAD.close(false);
    if (window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop();
  }

  function checkExpress10Answer(isIdk, qcmIdx) {
    const q = expSt.questions[expSt.qIdx];
    if (!q || expSt.qRevealed) return;
    if (typeof qcmIdx === 'number' && Array.isArray(q.qcmOptions)) {
      expSt.qDraft = stripHtml(q.qcmOptions[qcmIdx]);
      const ok = qcmIdx === q.qcmCorrectIdx;
      expSt.qEval = { checked: true, ok, diag: null, missingNote: null, allowSelfOverride: false };
    } else {
      const inp = document.getElementById('phExp10In');
      expSt.qDraft = isIdk ? '' : (inp ? inp.value.trim() : '');
      if (typeof window.evaluateStudentTypedAnswer === 'function') {
        expSt.qEval = window.evaluateStudentTypedAnswer(expSt.qDraft, q.answer, q, expSt.chObj ? expSt.chObj.title : '');
      } else {
        const ok = expSt.qDraft.toLowerCase() === stripHtml(q.answer).toLowerCase();
        expSt.qEval = { checked: !!expSt.qDraft, ok, diag: null, allowSelfOverride: !expSt.qDraft };
      }
    }
    expSt.qRevealed = true;
    beep(expSt.qEval && expSt.qEval.ok ? 820 : 280, 0.1);
    renderExpress10();
  }

  function nextExpress10Question(wasCorrect) {
    if (wasCorrect) expSt.qOkCount++;
    expSt.qIdx++;
    expSt.qRevealed = false;
    expSt.qDraft = '';
    expSt.qEval = null;
    if (expSt.qIdx >= expSt.questions.length) {
      expSt.step = expSt.errCopy ? 3 : 4;
      if (expSt.step === 4) finishExpress10();
    }
    renderExpress10();
  }

  function clickExpress10ErrLine(idx) {
    if (!expSt.errCopy || expSt.errRevealed) return;
    const ln = expSt.errCopy.lines[idx];
    expSt.errClicked = idx;
    expSt.errOk = !!(ln && ln.isWrong);
    expSt.errRevealed = true;
    beep(expSt.errOk ? 840 : 260, 0.12);
    renderExpress10();
  }

  function finishExpress10() {
    expSt.step = 4;
    const total = expSt.questions.length + (expSt.errCopy ? 1 : 0);
    const score = expSt.qOkCount + (expSt.errOk ? 1 : 0);
    const pct = total ? Math.round((score / total) * 100) : 100;
    try {
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_express_10min', 35, pct);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('EXPRESS_10MIN', expSt.chId, score, total, pct);
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush(true);
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
    renderExpress10();
  }

  function markChapterObjectivesFromExpress() {
    if (typeof OBJECTIFS_4E === 'undefined') return;
    const objCh = OBJECTIFS_4E.find(c => c.chapterId === expSt.chId);
    if (!objCh) return;
    let map = {};
    try { map = JSON.parse(localStorage.getItem('ph_maths4e_student_objectifs_v1') || '{}') || {}; } catch (e) {}
    const targetLevel = expSt.qOkCount >= 4 ? 2 : 1;
    (objCh.items || []).forEach(it => {
      if ((Number(map[it.id]) || 0) < targetLevel) map[it.id] = targetLevel;
    });
    try { localStorage.setItem('ph_maths4e_student_objectifs_v1', JSON.stringify(map)); } catch (e) {}
    if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
    if (typeof window.phUiToast === 'function') {
      window.phUiToast(targetLevel === 2 ? '🌸 Rosace mise à jour : objectifs de ce chapitre marqués « 🟢 Acquis » !' : '🌸 Rosace mise à jour : objectifs marqués « 🟠 En cours de révision » !');
    }
    if (typeof window.renderObjectifsPanel === 'function') window.renderObjectifsPanel();
  }

  function renderExpress10() {
    const ov = document.getElementById('phExpress10Overlay');
    if (!ov || !expSt.chObj) return;
    const ch = expSt.chObj;
    const manipId = CH_TO_MANIP[ch.id] || 'home';

    let bodyHtml = '';
    if (expSt.step === 1) {
      bodyHtml = `
        <div style="background:#eef2ff; border:1.5px solid #a5b4fc; border-radius:13px; padding:10px 13px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <strong style="font-size:0.9rem; color:#312e81;">📖 Étape 1 / 3 — L’essentiel à retenir (~2 min)</strong>
            <div style="font-size:0.78rem; color:#4338ca; font-weight:600;">Relis les propriétés clés ci-dessous ou teste le manipulateur visuel avant de lancer les 5 questions.</div>
          </div>
          <button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.8rem;" onclick="window.openManipLab && window.openManipLab('${manipId}')">🧱 Manipuler ce chapitre</button>
        </div>
        <div style="max-height:48vh; overflow:auto; border:1.5px solid #e2e8f0; border-radius:13px; padding:12px; background:#f8fafc;">
          ${ch.methodSheetHtml || `<p style="font-weight:700;">${esc(ch.description || ch.title)}</p>`}
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn-success" style="padding:10px 20px; font-weight:900;" onclick="window.PH_EXPRESS_10._goStep(2)">⚡ J’ai relu ! Passer aux 5 questions →</button>
        </div>`;
    } else if (expSt.step === 2) {
      const q = expSt.questions[expSt.qIdx];
      const useQcm = q && Array.isArray(q.qcmOptions) && q.qcmOptions.length && (typeof window.isFreeAnswerEligible === 'function' && !window.isFreeAnswerEligible(stripHtml(q.answer)));
      bodyHtml = q ? `
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.84rem; font-weight:800; color:#4338ca;">
          <span>⚡ Étape 2 / 3 — Question <strong>${expSt.qIdx + 1} / ${expSt.questions.length}</strong></span>
          <span>✅ ${expSt.qOkCount} / ${expSt.qIdx}</span>
        </div>
        <div class="auto-progress-bar" style="width:100%;"><div class="auto-progress-fill" style="width:${Math.round((expSt.qIdx / expSt.questions.length) * 100)}%;"></div></div>
        <div class="auto-question-box">${q.question}</div>
        ${!expSt.qRevealed ? (useQcm ? `
          <div class="sg-opts-grid" style="width:100%;">
            ${q.qcmOptions.map((opt, i) => `<button type="button" class="sg-opt-btn" onclick="window.PH_EXPRESS_10._check(false, ${i})">${opt}</button>`).join('')}
          </div>
        ` : `
          <div class="auto-draft-row" style="width:100%;">
            <input type="text" id="phExp10In" class="auto-draft-input" placeholder="Ta réponse…" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_EXPRESS_10._check(false); }">
            <button type="button" class="btn btn-primary" onclick="window.PH_EXPRESS_10._check(false)">✓ Vérifier</button>
          </div>
          <div class="ph-zap-helper-row">
            <button type="button" class="ph-idk-link" onclick="window.PH_EXPRESS_10._check(true)">Je ne sais pas</button>
            <button type="button" class="ph-ex-help-btn" onclick="window.openWorkedExampleDrawer && window.openWorkedExampleDrawer({ kind: 'boss', chapterId: '${ch.id}', currentQ: window.PH_EXPRESS_10._curQ() })">❓ Exemple corrigé</button>
          </div>
        `) : `
          <div class="auto-answer-card">
            <div style="font-size:0.78rem; font-weight:800; text-transform:uppercase; color:#15803d;">Réponse attendue</div>
            <div style="font-size:1.3rem; font-weight:900;">${q.answer}</div>
            ${q.detail ? `<div style="font-size:0.86rem; color:#166534;">💡 ${q.detail}</div>` : ''}
            ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(q.question, q.answer, q.detail, ch.title || ch.id) : ''}
          </div>
          ${expSt.qEval && expSt.qEval.diag && typeof window.renderDiagRepairCard === 'function' ? window.renderDiagRepairCard(expSt.qEval.diag) : ''}
          <div style="display:flex; justify-content:center; gap:9px; flex-wrap:wrap;">
            ${expSt.qEval && expSt.qEval.ok
              ? `<button type="button" class="btn btn-success" onclick="window.PH_EXPRESS_10._nextQ(true)">✅ Validé ! Suite →</button>`
              : (expSt.qEval && expSt.qEval.checked && !expSt.qEval.allowSelfOverride
                ? `<button type="button" class="btn btn-danger" onclick="window.PH_EXPRESS_10._nextQ(false)">📌 Compris, suite →</button>
                   <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="window.PH_EXPRESS_10._nextQ(true)">Ma réponse était équivalente</button>`
                : `<button type="button" class="btn btn-success" onclick="window.PH_EXPRESS_10._nextQ(true)">✅ J’avais juste</button>
                   <button type="button" class="btn btn-danger" onclick="window.PH_EXPRESS_10._nextQ(false)">❌ Je me suis trompé(e)</button>`)}
          </div>`}` : '';
    } else if (expSt.step === 3 && expSt.errCopy) {
      const c = expSt.errCopy;
      bodyHtml = `
        <div style="background:#fff7ed; border:1.5px solid #fdba74; border-radius:12px; padding:10px 13px; text-align:left;">
          <strong style="font-size:0.88rem; color:#9a3412;">🕵️ Étape 3 / 3 — Défi Anti-Piège : trouve la ligne fausse de ${esc(c.studentName)} !</strong>
          <div style="font-size:0.9rem; font-weight:700; color:#0f172a; margin-top:4px;">${c.enonce}</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${c.lines.map((ln, idx) => {
            const isPicked = expSt.errClicked === idx;
            let bd = '#cbd5e1', bg = '#ffffff';
            if (expSt.errRevealed) {
              if (ln.isWrong) { bd = '#dc2626'; bg = '#fef2f2'; }
              else if (isPicked) { bd = '#f59e0b'; bg = '#fffbeb'; }
            }
            return `<button type="button" onclick="window.PH_EXPRESS_10._clickErr(${idx})" style="text-align:left; padding:10px 13px; border:2px solid ${bd}; background:${bg}; border-radius:11px; font-size:0.9rem; font-weight:700; color:#0f172a; cursor:pointer; font-family:inherit;">
              ${expSt.errRevealed && ln.isWrong ? '❌ ' : ''}${ln.html}
            </button>`;
          }).join('')}
        </div>
        ${expSt.errRevealed ? `
          <div style="background:${expSt.errOk ? '#dcfce7' : '#fef2f2'}; border:1.8px solid ${expSt.errOk ? '#16a34a' : '#dc2626'}; border-radius:12px; padding:10px 13px; font-size:0.86rem; color:#0f172a;">
            <strong>${expSt.errOk ? '🎯 Bien vu ! Tu as repéré le piège du premier coup !' : '🔎 Voici le piège qu’il fallait repérer :'}</strong>
            <div style="margin-top:4px;">${c.erreurHtml}</div>
            ${c.reflexe ? `<div style="margin-top:5px; font-weight:900; color:#1e3a8a;">💡 Réflexe : ${c.reflexe}</div>` : ''}
            ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(c.enonce, c.correctionHtml || '', c.erreurHtml || '', ch.title || ch.id, { compact: true }) : ''}
          </div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="btn btn-success" style="padding:10px 18px; font-weight:900;" onclick="window.PH_EXPRESS_10._finish()">🏁 Terminer mon Parcours 10 min →</button>
          </div>` : ''}`;
    } else {
      const elapsedMin = Math.max(1, Math.round((Date.now() - expSt.startTs) / 60000));
      bodyHtml = `
        <div style="background:linear-gradient(135deg,#f0fdf4,#eef2ff); border:2px solid #16a34a; border-radius:16px; padding:18px; text-align:center; display:flex; flex-direction:column; gap:9px; align-items:center;">
          <div style="font-size:2.4rem;">🎉</div>
          <div style="font-size:1.3rem; font-weight:900; color:#14532d;">Parcours Express terminé (+35 XP) !</div>
          <div style="font-size:0.94rem; font-weight:800; color:#334155;">
            Questions ciblées : <strong>${expSt.qOkCount} / ${expSt.questions.length}</strong> ${expSt.errCopy ? ` • Défi Anti-Piège : <strong>${expSt.errOk ? '✅ Réussi' : '📌 Revu'}</strong>` : ''} • ⏱️ ~${elapsedMin} min
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
            <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_EXPRESS_10._updateRosette()">🌸 Mettre à jour ma Rosace des Savoirs</button>
            <button type="button" class="btn btn-secondary" onclick="window.PH_EXPRESS_10.close()">✓ Fermer</button>
          </div>
        </div>`;
    }

    ov.innerHTML = `
      <div class="ph-exp-box">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <div>
            <strong style="font-size:1.05rem; color:#1e3a8a;">⚡ Parcours Express 10 min — ${esc(ch.tag)} : ${esc(ch.title)}</strong>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="window.PH_EXPRESS_10.close()">✕ Fermer</button>
        </div>
        <div class="ph-exp-steps">
          <div class="ph-exp-step-pill ${expSt.step === 1 ? 'is-cur' : (expSt.step > 1 ? 'is-done' : '')}">1. 📖 Méthode (2 min)</div>
          <div class="ph-exp-step-pill ${expSt.step === 2 ? 'is-cur' : (expSt.step > 2 ? 'is-done' : '')}">2. ⚡ 5 Questions (5 min)</div>
          <div class="ph-exp-step-pill ${expSt.step === 3 ? 'is-cur' : (expSt.step > 3 ? 'is-done' : '')}">3. 🕵️ Anti-Piège (3 min)</div>
        </div>
        ${bodyHtml}
      </div>`;

    if (window.PH_TTS && window.PH_TTS.decorate) window.PH_TTS.decorate(ov);
    if (expSt.step === 2 && !expSt.qRevealed) {
      setTimeout(() => { const inp = document.getElementById('phExp10In'); if (inp) inp.focus(); }, 30);
    }
  }

  /* ==========================================================================
   * 3. 📄 SIMULATEUR « MINI-BREVET 4e / DS BLANC 2 PARTIES » (/6 + /14 = /20)
   * ========================================================================== */
  const mbSt = {
    phase: 'setup',   // 'setup' | 'part1' | 'transition' | 'part2' | 'summary'
    p1Items: [],      // 6 automatismes (1 pt chacun = /6, sans calculatrice, 6 min)
    p1Idx: 0,
    p1Ans: [],
    p2Items: [],      // 7 questions synthèse réparties sur 3 exercices (2 pts chacune = /14, avec calculatrice, 14 min)
    p2Idx: 0,
    p2Ans: [],
    remSec: 0,
    timer: null,
    code: '',
    confidence: { auto: 'mid', geom: 'mid', calc: 'mid' } // 'low' | 'mid' | 'high'
  };

  function _stopMbTimer() {
    if (mbSt.timer) { clearInterval(mbSt.timer); mbSt.timer = null; }
  }

  function _fmtClock(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function startMiniBrevet() {
    _stopMbTimer();
    // 1. Générer Partie 1 : 6 automatismes (ouverts pour la classe)
    const autoBank = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK : [];
    const autoOk = autoBank.filter(it => !(window.PH_ACCESS && window.PH_ACCESS.isAutomatismeUnlocked) || window.PH_ACCESS.isAutomatismeUnlocked(it.n));
    const p1Pool = shuffleArr(autoOk.length >= 6 ? autoOk : autoBank).slice(0, 6);
    mbSt.p1Items = p1Pool.map(it => {
      const g = it.gen();
      const mappedChs = (window.PH_ACCESS && window.PH_ACCESS.AUTO_TO_CHAPTERS && window.PH_ACCESS.AUTO_TO_CHAPTERS[it.n]) || [];
      return {
        chId: mappedChs[0] || '',
        label: `Automatisme #${it.n} — ${it.title}`,
        question: g.question,
        answer: g.answer,
        detail: g.detail || '',
        pts: 1
      };
    });

    // 2. Générer Partie 2 : 3 exercices (7 questions × 2 pts = 14 pts) sur chapitres ouverts
    const allCh = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const unlockedCh = allCh.filter(c => isChUnlocked(c.id));
    const poolCh = unlockedCh.length >= 3 ? unlockedCh : allCh;

    const geomIds = new Set(['pythagore', 'thales', 'cosinus', 'transformations', 'espace-volumes', 'triangles-egaux', 'milieux-cercle-circonscrit']);
    const algIds  = new Set(['nombres-relatifs', 'fractions', 'calcul-litteral-equations', 'puissances', 'arithmetique']);

    const pickCh = (filterFn, fallbackIdx) => {
      const cands = shuffleArr(poolCh.filter(filterFn));
      return cands[0] || poolCh[fallbackIdx % poolCh.length];
    };
    const ex1Ch = pickCh(c => geomIds.has(c.id), 0);
    const ex2Ch = pickCh(c => algIds.has(c.id) && c.id !== ex1Ch.id, 1);
    const ex3Ch = pickCh(c => c.id !== ex1Ch.id && c.id !== ex2Ch.id, 2);

    const p2 = [];
    [
      { exName: `Exercice 1 — ${ex1Ch.title}`, ch: ex1Ch, n: 2 },
      { exName: `Exercice 2 — ${ex2Ch.title}`, ch: ex2Ch, n: 3 },
      { exName: `Exercice 3 — ${ex3Ch.title}`, ch: ex3Ch, n: 2 }
    ].forEach(blk => {
      const qs = _pickQuestionsForChapter(blk.ch.id, blk.n);
      qs.forEach((q, idx) => {
        p2.push({
          ...q,
          chId: blk.ch.id,
          exName: blk.exName,
          label: `${blk.exName} (Q${idx + 1})`,
          pts: 2
        });
      });
    });

    mbSt.p2Items = p2;
    mbSt.p1Idx = 0; mbSt.p1Ans = [];
    mbSt.p2Idx = 0; mbSt.p2Ans = [];
    mbSt.code = '';
    mbSt.phase = 'part1';
    mbSt.remSec = 6 * 60;

    if (typeof window.syncStudentCalcLock === 'function') window.syncStudentCalcLock();
    _startMbCountdown(() => finishMiniBrevetPart1(true));
    renderMiniBrevetPanel();
  }

  function _startMbCountdown(onEnd) {
    _stopMbTimer();
    mbSt.timer = setInterval(() => {
      mbSt.remSec = Math.max(0, mbSt.remSec - 1);
      const el = document.getElementById('phMbClock');
      if (el) el.textContent = _fmtClock(mbSt.remSec);
      if (mbSt.remSec <= 0) {
        _stopMbTimer();
        onEnd();
      }
    }, 1000);
  }

  function submitMiniBrevetAnswer(skip, qcmIdx) {
    const isP1 = mbSt.phase === 'part1';
    const items = isP1 ? mbSt.p1Items : mbSt.p2Items;
    const idx = isP1 ? mbSt.p1Idx : mbSt.p2Idx;
    const q = items[idx];
    if (!q) return;

    let userVal = '';
    let isOk = false;
    if (!skip) {
      if (typeof qcmIdx === 'number' && Array.isArray(q.qcmOptions)) {
        userVal = stripHtml(q.qcmOptions[qcmIdx]);
        isOk = (qcmIdx === q.qcmCorrectIdx);
      } else {
        const inp = document.getElementById('phMbInput');
        userVal = inp ? inp.value.trim() : '';
        if (userVal) {
          if (typeof window.evaluateStudentTypedAnswer === 'function') {
            const ev = window.evaluateStudentTypedAnswer(userVal, q.answer, q, q.label);
            isOk = !!(ev && ev.ok);
          } else {
            isOk = userVal.toLowerCase() === stripHtml(q.answer).toLowerCase();
          }
        }
      }
    }

    const entry = { ...q, user: skip ? 'Passée' : (userVal || 'Vide'), ok: isOk };
    if (isP1) {
      mbSt.p1Ans.push(entry);
      mbSt.p1Idx++;
      if (mbSt.p1Idx >= mbSt.p1Items.length) finishMiniBrevetPart1(false);
      else renderMiniBrevetPanel();
    } else {
      mbSt.p2Ans.push(entry);
      mbSt.p2Idx++;
      if (mbSt.p2Idx >= mbSt.p2Items.length) finishMiniBrevetAll(false);
      else renderMiniBrevetPanel();
    }
  }

  function finishMiniBrevetPart1(timedOut) {
    _stopMbTimer();
    while (mbSt.p1Ans.length < mbSt.p1Items.length) {
      mbSt.p1Ans.push({ ...mbSt.p1Items[mbSt.p1Ans.length], user: timedOut ? 'Temps écoulé' : 'Passée', ok: false });
    }
    mbSt.phase = 'transition';
    if (typeof window.syncStudentCalcLock === 'function') window.syncStudentCalcLock();
    beep(740, 0.12);
    renderMiniBrevetPanel();
  }

  function startMiniBrevetPart2() {
    mbSt.phase = 'part2';
    mbSt.remSec = 14 * 60;
    if (typeof window.syncStudentCalcLock === 'function') window.syncStudentCalcLock();
    _startMbCountdown(() => finishMiniBrevetAll(true));
    renderMiniBrevetPanel();
  }

  function finishMiniBrevetAll(timedOut) {
    _stopMbTimer();
    while (mbSt.p2Ans.length < mbSt.p2Items.length) {
      mbSt.p2Ans.push({ ...mbSt.p2Items[mbSt.p2Ans.length], user: timedOut ? 'Temps écoulé' : 'Passée', ok: false });
    }
    mbSt.phase = 'summary';
    const pts1 = mbSt.p1Ans.filter(a => a.ok).reduce((s, a) => s + a.pts, 0);
    const pts2 = mbSt.p2Ans.filter(a => a.ok).reduce((s, a) => s + a.pts, 0);
    const totalPts = pts1 + pts2;
    const maxPts = mbSt.p1Items.reduce((s, a) => s + a.pts, 0) + mbSt.p2Items.reduce((s, a) => s + a.pts, 0);
    const note20 = maxPts ? Math.round((totalPts / maxPts) * 40) / 2 : 0;
    const pct = maxPts ? Math.round((totalPts / maxPts) * 100) : 0;
    mbSt.code = (typeof window.buildAutoValidationCode === 'function') ? window.buildAutoValidationCode(Math.round(note20), 20, 'DNB') : '';

    try {
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_mini_brevet', 50, pct);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('MINI_BREVET', 'BREVET_2PARTIES', totalPts, maxPts, pct, [`${note20}/20`]);
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush(true);
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
    if (typeof window.syncStudentCalcLock === 'function') window.syncStudentCalcLock();
    beep(880, 0.18);
    renderMiniBrevetPanel();
  }

  function printMiniBrevetRevisionPdf() {
    const missed = [...mbSt.p1Ans, ...mbSt.p2Ans].filter(a => !a.ok);
    const pts1 = mbSt.p1Ans.filter(a => a.ok).reduce((s, a) => s + a.pts, 0);
    const pts2 = mbSt.p2Ans.filter(a => a.ok).reduce((s, a) => s + a.pts, 0);
    const today = new Date().toLocaleDateString('fr-FR');
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche de révision Mini-Brevet 4e</title>
      <style>@page{size:A4 portrait;margin:12mm;} body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;font-size:9.5pt;} h1{font-size:15pt;color:#1e3a8a;margin:0 0 6px;} .card{border:1.5px solid #fca5a5;border-left:5px solid #dc2626;border-radius:9px;padding:8px 11px;margin-bottom:8px;page-break-inside:avoid;}</style>
    </head><body>
      <h1>📋 Ma Fiche de Révision Ciblée — Mini-Brevet 4e (${today})</h1>
      <p><strong>Résultat :</strong> ${pts1 + pts2} / 20 (Partie 1 sans calculatrice : ${pts1}/6 • Partie 2 avec calculatrice : ${pts2}/14) ${mbSt.code ? `• Code : <code>${esc(mbSt.code)}</code>` : ''}</p>
      <h2>🔎 Notions à reprendre en priorité (${missed.length})</h2>
      ${missed.length ? missed.map((m, i) => `<div class="card">
        <div><strong>#${i + 1} ${esc(m.label)}</strong></div>
        <div style="margin-top:3px;">Question : ${esc(stripHtml(m.question))}</div>
        <div style="margin-top:3px;">Ta réponse : <strong style="color:#b91c1c;">${esc(m.user)}</strong> • Attendu : <strong style="color:#15803d;">${esc(stripHtml(m.answer))}</strong></div>
        ${m.detail ? `<div style="margin-top:3px; color:#334155;">💡 ${esc(stripHtml(m.detail))}</div>` : ''}
        ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(m.question, m.answer, m.detail, m.label || m.chId || '', { compact: true }) : ''}
      </div>`).join('') : '<p style="color:#15803d;font-weight:900;">🏆 Aucune erreur sur ce Mini-Brevet — félicitations !</p>'}
    </body></html>`;
    const w = window.open('', '_blank', 'width=860,height=740');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 250); }
  }

  function renderMiniBrevetPanel() {
    injectRevPackStyles();
    const wrap = document.getElementById('stuMiniBrevetWrap');
    if (!wrap) return;

    if (mbSt.phase === 'setup') {
      const unlockedCnt = (typeof CHAPTERS !== 'undefined' ? CHAPTERS : []).filter(c => isChUnlocked(c.id)).length;
      wrap.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:12px; align-items:center; text-align:center;">
          <div style="font-size:1.25rem; font-weight:900; color:#1e1b4b;">📄 Simulateur Mini-Brevet 4<sup>e</sup> — Épreuve complète en 2 parties (/20)</div>
          <div style="font-size:0.88rem; color:#475569; font-weight:600; max-width:660px;">
            Entraîne-toi dans les vraies conditions du Diplôme National du Brevet sur les <strong>${unlockedCnt} chapitres ouverts pour ta classe</strong>, avec note globale <strong>/20</strong> remontée au Cloud et <strong>fiche de révision générée sur tes erreurs</strong> !
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px; width:100%; max-width:680px; text-align:left;">
            <div style="background:#fef2f2; border:1.8px solid #fca5a5; border-left:5px solid #dc2626; border-radius:13px; padding:11px 14px;">
              <div style="font-size:0.78rem; font-weight:900; color:#b91c1c; text-transform:uppercase;">Partie 1 — 6 min • /6 points</div>
              <div style="font-size:0.94rem; font-weight:900; color:#0f172a; margin-top:2px;">🚫 Automatismes sans calculatrice</div>
              <div style="font-size:0.78rem; color:#475569; font-weight:600; margin-top:3px;">6 questions rapides (1 pt chacune). La calculatrice est automatiquement verrouillée.</div>
            </div>
            <div style="background:#eff6ff; border:1.8px solid #93c5fd; border-left:5px solid #2563eb; border-radius:13px; padding:11px 14px;">
              <div style="font-size:0.78rem; font-weight:900; color:#1d4ed8; text-transform:uppercase;">Partie 2 — 14 min • /14 points</div>
              <div style="font-size:0.94rem; font-weight:900; color:#0f172a; margin-top:2px;">🧮 3 Exercices de synthèse</div>
              <div style="font-size:0.78rem; color:#475569; font-weight:600; margin-top:3px;">7 questions (2 pts chacune) en géométrie, calcul et données. Calculatrice autorisée !</div>
            </div>
          </div>
          <!-- 🎯 Contrat de Confiance avant épreuve (v240) -->
          <div style="width:100%; max-width:680px; background:#fdf8ee; border:1.6px solid #e7d8b9; border-radius:14px; padding:11px 14px; text-align:left; display:flex; flex-direction:column; gap:8px;">
            <strong style="font-size:0.86rem; color:#78350f;">🎯 Contrat de confiance (5 s) — Comment te sens-tu AVANT de commencer ?</strong>
            ${[
              ['auto', '⚡ Partie 1 : Automatismes sans calculatrice'],
              ['geom', '📐 Partie 2 : Géométrie & Figures'],
              ['calc', '🔢 Partie 2 : Calcul, Algèbre & Données']
            ].map(([k, lbl]) => `
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; font-size:0.82rem; font-weight:800; color:#334155;">
                <span>${lbl}</span>
                <div style="display:flex; gap:5px;">
                  ${[['low','😰 Pas sûr'],['mid','😐 Moyen'],['high','😎 Confiant']].map(([v, txt]) => `
                    <button type="button" onclick="window.PH_MINI_BREVET.setConf('${k}','${v}')" style="padding:4px 9px; border-radius:999px; border:1.5px solid ${mbSt.confidence[k] === v ? '#4f46e5' : '#cbd5e1'}; background:${mbSt.confidence[k] === v ? '#4f46e5' : '#ffffff'}; color:${mbSt.confidence[k] === v ? '#ffffff' : '#334155'}; font-size:0.75rem; font-weight:800; cursor:pointer; font-family:inherit;">${txt}</button>`).join('')}
                </div>
              </div>`).join('')}
          </div>
          <button type="button" class="btn btn-primary" style="padding:11px 24px; font-size:0.98rem; font-weight:900;" onclick="window.PH_MINI_BREVET.start()">▶ Démarrer le Mini-Brevet (/20)</button>
        </div>`;
      return;
    }

    if (mbSt.phase === 'transition') {
      const pts1 = mbSt.p1Ans.filter(a => a.ok).reduce((s, a) => s + a.pts, 0);
      wrap.innerHTML = `
        <div class="auto-stage" style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5;">
          <div style="font-size:2.2rem;">⏱️</div>
          <div style="font-size:1.25rem; font-weight:900; color:#1e1b4b;">Partie 1 (Automatismes sans calculatrice) terminée !</div>
          <div style="font-size:1rem; font-weight:900; color:#15803d;">Score provisoire Partie 1 : ${pts1} / 6</div>
          <div style="font-size:0.88rem; color:#334155; font-weight:700; max-width:520px;">
            La <strong>🧮 Calculatrice est maintenant déverrouillée</strong> pour la Partie 2 (3 exercices de synthèse, 14 min, /14 points).
          </div>
          <button type="button" class="btn btn-success" style="padding:10px 22px; font-weight:900;" onclick="window.PH_MINI_BREVET.startPart2()">🧮 Lancer la Partie 2 (/14) →</button>
        </div>`;
      return;
    }

    if (mbSt.phase === 'part1' || mbSt.phase === 'part2') {
      const isP1 = mbSt.phase === 'part1';
      const items = isP1 ? mbSt.p1Items : mbSt.p2Items;
      const idx = isP1 ? mbSt.p1Idx : mbSt.p2Idx;
      const q = items[idx];
      const useQcm = q && Array.isArray(q.qcmOptions) && q.qcmOptions.length && (typeof window.isFreeAnswerEligible === 'function' && !window.isFreeAnswerEligible(stripHtml(q.answer)));

      wrap.innerHTML = `
        <div class="auto-stage">
          <div class="auto-meta-bar">
            <span>${isP1 ? '🚫 <strong>Partie 1 — Sans calculatrice (/6)</strong>' : '🧮 <strong>Partie 2 — Exercices (/14)</strong>'} • Q <strong>${idx + 1} / ${items.length}</strong> (${q.pts} pt${q.pts > 1 ? 's' : ''})</span>
            <span>⏳ <strong id="phMbClock" style="font-family:monospace; font-size:1.05rem;">${_fmtClock(mbSt.remSec)}</strong></span>
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="window.PH_MINI_BREVET.abort()">✕ Quitter</button>
          </div>
          <div class="auto-progress-bar"><div class="auto-progress-fill" style="width:${Math.round((idx / items.length) * 100)}%;"></div></div>
          <div style="font-size:0.8rem; font-weight:900; color:${isP1 ? '#b91c1c' : '#2563eb'}; text-transform:uppercase;">${esc(q.label)}</div>
          <div class="auto-question-box">${q.question}</div>
          ${useQcm ? `
            <div class="sg-opts-grid" style="width:100%;">
              ${q.qcmOptions.map((opt, i) => `<button type="button" class="sg-opt-btn" onclick="window.PH_MINI_BREVET.submit(false, ${i})">${opt}</button>`).join('')}
            </div>
            <div class="ph-zap-helper-row"><button type="button" class="ph-idk-link" onclick="window.PH_MINI_BREVET.submit(true)">Je ne sais pas (passer)</button></div>
          ` : `
            <div class="auto-draft-row">
              <input type="text" id="phMbInput" class="auto-draft-input" placeholder="Ta réponse…" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_MINI_BREVET.submit(false); }">
              <button type="button" class="btn btn-primary" onclick="window.PH_MINI_BREVET.submit(false)">Valider →</button>
            </div>
            <div class="ph-zap-helper-row"><button type="button" class="ph-idk-link" onclick="window.PH_MINI_BREVET.submit(true)">Je ne sais pas (passer)</button></div>
          `}
        </div>`;
      if (window.PH_TTS && window.PH_TTS.decorate) window.PH_TTS.decorate(wrap);
      if (!useQcm) setTimeout(() => { const inp = document.getElementById('phMbInput'); if (inp) inp.focus(); }, 30);
      return;
    }

    // Summary + Fiche de révision ciblée sur les erreurs
    const pts1 = mbSt.p1Ans.filter(a => a.ok).reduce((s, a) => s + a.pts, 0);
    const pts2 = mbSt.p2Ans.filter(a => a.ok).reduce((s, a) => s + a.pts, 0);
    const total = pts1 + pts2;
    const mention = total >= 16 ? '🏆 Mention Très Bien' : (total >= 14 ? '🥇 Mention Bien' : (total >= 12 ? '🥈 Mention Assez Bien' : (total >= 10 ? '✅ Admis' : '📌 À consolider')));
    const missed = [...mbSt.p1Ans, ...mbSt.p2Ans].filter(a => !a.ok);
    const missedChIds = Array.from(new Set(missed.map(m => m.chId).filter(Boolean)));

    wrap.innerHTML = `
      <div class="auto-stage" style="background:linear-gradient(135deg,#f0fdf4,#eef2ff); border:2px solid #4f46e5;">
        <div style="font-size:1.55rem; font-weight:900; color:#1e1b4b;">📄 Mini-Brevet terminé — Note : <span style="color:${total >= 10 ? '#15803d' : '#dc2626'};">${total} / 20</span></div>
        <div style="font-size:0.94rem; font-weight:900; color:#334155;">${mention} • Partie 1 (sans calc.) : <strong>${pts1}/6</strong> • Partie 2 (exercices) : <strong>${pts2}/14</strong> • +50 XP</div>
        ${mbSt.code ? `<div class="auto-code-box">${esc(mbSt.code)}</div>` : ''}

        ${(() => {
          const geomSet = new Set(['pythagore', 'thales', 'cosinus', 'transformations', 'espace-volumes', 'triangles-egaux', 'milieux-cercle-circonscrit']);
          const p1Pct = mbSt.p1Ans.length ? Math.round((mbSt.p1Ans.filter(a => a.ok).length / mbSt.p1Ans.length) * 100) : 0;
          const gAns = mbSt.p2Ans.filter(a => geomSet.has(a.chId));
          const cAns = mbSt.p2Ans.filter(a => !geomSet.has(a.chId));
          const gPct = gAns.length ? Math.round((gAns.filter(a => a.ok).length / gAns.length) * 100) : p1Pct;
          const cPct = cAns.length ? Math.round((cAns.filter(a => a.ok).length / cAns.length) * 100) : p1Pct;
          const lblMap = { low: '😰 Pas sûr', mid: '😐 Moyen', high: '😎 Confiant' };
          const rowsC = [
            { name: '⚡ Automatismes', pred: mbSt.confidence.auto, pct: p1Pct },
            { name: '📐 Géométrie',    pred: mbSt.confidence.geom, pct: gPct },
            { name: '🔢 Calcul / Données', pred: mbSt.confidence.calc, pct: cPct }
          ];
          const verdict = (r) => {
            if (r.pred === 'low' && r.pct >= 60) return '✨ Bonne surprise ! Tu es plus fort(e) que tu ne le pensais !';
            if (r.pred === 'high' && r.pct < 50) return '⚠️ Excès de confiance : reprends la fiche pour éviter les pièges.';
            if (r.pct >= 70) return '✅ Bien calibré et solide !';
            return '📌 À consolider avec le Parcours 10 min.';
          };
          return `<div style="width:100%; text-align:left; background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:13px; padding:10px 13px; display:flex; flex-direction:column; gap:5px;">
            <strong style="font-size:0.86rem; color:#78350f;">🎯 Retour sur ton Contrat de Confiance (Prédiction vs Réalité)</strong>
            ${rowsC.map(r => `<div style="font-size:0.8rem; color:#1e293b; font-weight:700;">• <strong>${r.name}</strong> : tu avais coché <em>${lblMap[r.pred] || '😐 Moyen'}</em> → Résultat réel : <strong>${r.pct} %</strong> — ${verdict(r)}</div>`).join('')}
          </div>`;
        })()}

        <div style="width:100%; text-align:left; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:14px; padding:12px 14px; display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <strong style="font-size:0.92rem; color:#991b1b;">📋 Ma Fiche de révision ciblée (${missed.length} point${missed.length > 1 ? 's' : ''} à revoir)</strong>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_MINI_BREVET.printPdf()">🖨️ Imprimer ma fiche (PDF)</button>
          </div>
          ${missedChIds.length ? `
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${missedChIds.map(cid => {
                const ch = (typeof CHAPTERS !== 'undefined') ? CHAPTERS.find(c => c.id === cid) : null;
                const mId = CH_TO_MANIP[cid] || 'home';
                return ch ? `<span style="display:inline-flex; align-items:center; gap:5px; background:#fef2f2; border:1.3px solid #fca5a5; border-radius:10px; padding:4px 8px; font-size:0.76rem; font-weight:800; color:#7f1d1d;">
                  <span>${esc(ch.tag)}</span>
                  <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.7rem;" onclick="openStudentMethod('${cid}')">📖 Fiche</button>
                  <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.7rem;" onclick="window.openManipLab && window.openManipLab('${mId}')">🧱 Manip</button>
                  <button type="button" class="btn btn-primary" style="padding:2px 7px; font-size:0.7rem;" onclick="window.PH_EXPRESS_10.open('${cid}')">⚡ 10 min</button>
                </span>` : '';
              }).join('')}
            </div>` : ''}
          ${missed.length ? `
            <div style="display:flex; flex-direction:column; gap:6px; max-height:240px; overflow:auto;">
              ${missed.map((m, i) => `
                <div style="background:#fef2f2; border:1px solid #fecaca; border-left:4px solid #dc2626; border-radius:9px; padding:7px 10px; font-size:0.8rem;">
                  <div style="font-weight:900; color:#991b1b;">#${i + 1} ${esc(m.label)}</div>
                  <div style="margin-top:2px;">${m.question}</div>
                  <div style="margin-top:2px;">Ta réponse : <strong style="color:#dc2626;">${esc(m.user)}</strong> • Attendu : <strong style="color:#15803d;">${m.answer}</strong></div>
                  ${m.detail ? `<div style="font-size:0.75rem; color:#475569; margin-top:2px;">💡 ${m.detail}</div>` : ''}
                  ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(m.question, m.answer, m.detail, m.label || m.chId || '', { compact: true }) : ''}
                </div>`).join('')}
            </div>` : `<div style="color:#15803d; font-weight:900; font-size:0.9rem;">🏆 Zéro faute sur tout le Mini-Brevet ! Tu es prêt(e) pour le contrôle et la 3e !</div>`}
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn btn-primary" onclick="window.PH_MINI_BREVET.start()">🎲 Nouveau sujet Mini-Brevet</button>
          <button type="button" class="btn btn-secondary" onclick="window.PH_MINI_BREVET.reset()">↺ Accueil Mini-Brevet</button>
        </div>
      </div>`;
  }

  // Raccourcis clavier pour Flashcards Swipe
  document.addEventListener('keydown', (e) => {
    const wrap = document.getElementById('stuSwipeFcWrap');
    if (!wrap || wrap.offsetParent === null || swFcSt.done) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); swFcSt.flipped = !swFcSt.flipped; renderSwipeFcPanel(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); rateSwipeFc(true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); rateSwipeFc(false); }
  });

  window.PH_SWIPE_FC = {
    cards: SWIPE_FC_60,
    init: initSwipeFc,
    render: renderSwipeFcPanel,
    flip: () => { swFcSt.flipped = !swFcSt.flipped; renderSwipeFcPanel(); },
    rate: rateSwipeFc,
    printA4: () => {
      if (!window.PH_V270 || !window.PH_V270.printFlashcardsPdf) return;
      const isCh = swFcSt.filter && swFcSt.filter !== 'all' && swFcSt.filter !== 'review';
      window.PH_V270.printFlashcardsPdf({ scope: isCh ? 'chapter' : 'unlocked', chapterId: isCh ? swFcSt.filter : '', layout: 'fold' });
    },
    _curSpeech: () => {
      const c = swFcSt.queue[0];
      return c ? (swFcSt.flipped ? c.a : c.q) : '';
    }
  };

  window.PH_EXPRESS_10 = {
    open: openExpress10,
    close: closeExpress10,
    _goStep: (s) => { expSt.step = s; renderExpress10(); },
    _check: checkExpress10Answer,
    _nextQ: nextExpress10Question,
    _clickErr: clickExpress10ErrLine,
    _finish: finishExpress10,
    _updateRosette: markChapterObjectivesFromExpress,
    _curQ: () => (expSt.questions[expSt.qIdx] ? expSt.questions[expSt.qIdx].question : '')
  };

  window.PH_MINI_BREVET = {
    render: renderMiniBrevetPanel,
    start: startMiniBrevet,
    startPart2: startMiniBrevetPart2,
    submit: submitMiniBrevetAnswer,
    printPdf: printMiniBrevetRevisionPdf,
    abort: () => { _stopMbTimer(); mbSt.phase = 'setup'; if (typeof window.syncStudentCalcLock === 'function') window.syncStudentCalcLock(); renderMiniBrevetPanel(); },
    reset: () => { _stopMbTimer(); mbSt.phase = 'setup'; renderMiniBrevetPanel(); },
    setConf: (k, v) => { mbSt.confidence[k] = v; renderMiniBrevetPanel(); },
    isCalcLocked: () => mbSt.phase === 'part1'
  };
})();
