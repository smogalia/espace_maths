/* ==========================================================================
 * 🇬🇧 LEXIQUE DNL (MATHS IN ENGLISH) POUR LES 19 FICHES MÉTHODES 4e — v260
 * Partagé entre index.html (TBI Prof) et eleves.html (Portail Élèves)
 *   • 5 à 6 termes clés FR ⇄ EN par chapitre + audio natif en-GB
 *   • 1 consigne type en anglais (GCSE / DNL) avec traduction FR
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const DNL_BY_CHAPTER = {
    'produit-en-croix': {
      enTitle: 'Proportionality & Percentages',
      terms: [
        { fr: 'Proportionnalité', en: 'Direct proportion' },
        { fr: 'Produit en croix', en: 'Cross-multiplication' },
        { fr: 'Coefficient de proportionnalité', en: 'Constant of proportionality' },
        { fr: 'Pourcentage de hausse', en: 'Percentage increase' },
        { fr: 'Pourcentage de réduction', en: 'Percentage decrease' },
        { fr: 'Origine du repère', en: 'Origin O(0, 0)' }
      ],
      promptEn: 'A jacket costs £80. Its price is reduced by 20%. Work out the sale price.',
      promptFr: 'Une veste coûte 80 £. Son prix baisse de 20 %. Calcule le prix soldé.'
    },
    'pythagore': {
      enTitle: 'Pythagoras’ Theorem',
      terms: [
        { fr: 'Triangle rectangle', en: 'Right-angled triangle' },
        { fr: 'Hypoténuse', en: 'Hypotenuse' },
        { fr: 'Côté de l’angle droit', en: 'Leg / Shorter side' },
        { fr: 'Au carré (a²)', en: 'Squared' },
        { fr: 'Racine carrée (√)', en: 'Square root' },
        { fr: 'Réciproque', en: 'Converse of Pythagoras’ theorem' }
      ],
      promptEn: 'ABC is a right-angled triangle at A with AB = 6 cm and AC = 8 cm. Find the length of the hypotenuse BC.',
      promptFr: 'ABC est rectangle en A avec AB = 6 cm et AC = 8 cm. Trouve la longueur de l’hypoténuse BC.'
    },
    'nombres-relatifs': {
      enTitle: 'Directed Numbers (Positive & Negative)',
      terms: [
        { fr: 'Nombre relatif', en: 'Directed number / Integer' },
        { fr: 'Nombre négatif', en: 'Negative number' },
        { fr: 'Opposé', en: 'Opposite / Additive inverse' },
        { fr: 'Somme / Différence', en: 'Sum / Difference' },
        { fr: 'Produit / Quotient', en: 'Product / Quotient' },
        { fr: 'Priorités opératoires', en: 'Order of operations (BIDMAS)' }
      ],
      promptEn: 'Work out: (−4) × (−5) − 3².',
      promptFr: 'Calcule : (−4) × (−5) − 3².'
    },
    'fractions': {
      enTitle: 'Fractions & Operations',
      terms: [
        { fr: 'Numérateur', en: 'Numerator' },
        { fr: 'Dénominateur commun', en: 'Common denominator' },
        { fr: 'Fraction irréductible', en: 'Fraction in its lowest terms' },
        { fr: 'Inverse', en: 'Reciprocal' },
        { fr: 'Simplifier', en: 'Simplify / Cancel down' },
        { fr: 'Prendre une fraction de', en: 'Find a fraction of an amount' }
      ],
      promptEn: 'Calculate 2/3 + 1/4 and give your answer as a fraction in its simplest form.',
      promptFr: 'Calcule 2/3 + 1/4 et donne ta réponse sous forme de fraction irréductible.'
    },
    'calcul-litteral-equations': {
      enTitle: 'Algebraic Expressions & Linear Equations',
      terms: [
        { fr: 'Développer', en: 'Expand' },
        { fr: 'Réduire', en: 'Simplify / Collect like terms' },
        { fr: 'Factoriser', en: 'Factorise' },
        { fr: 'Inconnue', en: 'Unknown' },
        { fr: 'Résoudre une équation', en: 'Solve an equation for x' },
        { fr: 'Membre de l’équation', en: 'Side of the equation' }
      ],
      promptEn: 'Expand and simplify 3(2x − 4) + 5x, then solve 3x + 7 = 22.',
      promptFr: 'Développe et réduis 3(2x − 4) + 5x, puis résous 3x + 7 = 22.'
    },
    'puissances': {
      enTitle: 'Powers, Indices & Standard Form',
      terms: [
        { fr: 'Puissance / Exposant', en: 'Power / Index (pl. Indices)' },
        { fr: 'Écriture scientifique', en: 'Standard form' },
        { fr: 'Dix puissance moins trois', en: 'Ten to the power of negative three' },
        { fr: 'Au cube (a³)', en: 'Cubed' },
        { fr: 'Ordre de grandeur', en: 'Order of magnitude' },
        { fr: 'Préfixe (kilo, milli, nano)', en: 'Metric prefix' }
      ],
      promptEn: 'Write 45 000 and 0.0032 in standard form.',
      promptFr: 'Écris 45 000 et 0,0032 en écriture scientifique.'
    },
    'thales': {
      enTitle: 'Thales’ Theorem & Enlargement',
      terms: [
        { fr: 'Droites parallèles', en: 'Parallel lines' },
        { fr: 'Droites sécantes', en: 'Intersecting lines' },
        { fr: 'Triangles semblables', en: 'Similar triangles' },
        { fr: 'Rapport d’agrandissement', en: 'Scale factor' },
        { fr: 'Réduction', en: 'Reduction (scale factor < 1)' },
        { fr: 'Quotients égaux', en: 'Equal ratios' }
      ],
      promptEn: 'Lines (MN) and (BC) are parallel. Given AM = 4 cm, AB = 10 cm and BC = 15 cm, calculate MN.',
      promptFr: 'Les droites (MN) et (BC) sont parallèles. Avec AM = 4 cm, AB = 10 cm et BC = 15 cm, calcule MN.'
    },
    'statistiques': {
      enTitle: 'Statistics & Averages',
      terms: [
        { fr: 'Moyenne', en: 'Mean' },
        { fr: 'Moyenne pondérée', en: 'Weighted mean' },
        { fr: 'Médiane', en: 'Median' },
        { fr: 'Étendue', en: 'Range' },
        { fr: 'Effectif / Effectif total', en: 'Frequency / Total frequency' },
        { fr: 'Ordre croissant', en: 'Ascending order' }
      ],
      promptEn: 'Find the mean, median and range of the following scores: 8, 12, 15, 11, 14.',
      promptFr: 'Trouve la moyenne, la médiane et l’étendue de la série : 8 ; 12 ; 15 ; 11 ; 14.'
    },
    'probabilites': {
      enTitle: 'Probability',
      terms: [
        { fr: 'Expérience aléatoire', en: 'Random experiment' },
        { fr: 'Issue', en: 'Outcome' },
        { fr: 'Événement', en: 'Event' },
        { fr: 'Événement contraire', en: 'Complementary event (not A)' },
        { fr: 'Équiprobable', en: 'Equally likely' },
        { fr: 'Dé équilibré', en: 'Fair die (pl. dice)' }
      ],
      promptEn: 'A bag contains 4 red balls and 6 blue balls. What is the probability of picking a red ball?',
      promptFr: 'Un sac contient 4 boules rouges et 6 bleues. Quelle est la probabilité de tirer une boule rouge ?'
    },
    'espace-volumes': {
      enTitle: '3D Shapes, Nets & Volumes',
      terms: [
        { fr: 'Pavé droit', en: 'Cuboid' },
        { fr: 'Cylindre', en: 'Cylinder' },
        { fr: 'Pyramide', en: 'Pyramid' },
        { fr: 'Cône', en: 'Cone' },
        { fr: 'Patron d’un solide', en: 'Net of a 3D shape' },
        { fr: 'Aire de la base × hauteur', en: 'Base area times height' }
      ],
      promptEn: 'Calculate the volume of a pyramid with a square base of side 6 cm and a height of 10 cm.',
      promptFr: 'Calcule le volume d’une pyramide à base carrée de côté 6 cm et de hauteur 10 cm.'
    },
    'cosinus': {
      enTitle: 'Trigonometry: Cosine in a Right Triangle',
      terms: [
        { fr: 'Cosinus d’un angle', en: 'Cosine of an angle' },
        { fr: 'Côté adjacent', en: 'Adjacent side' },
        { fr: 'Hypoténuse', en: 'Hypotenuse' },
        { fr: 'Angle aigu', en: 'Acute angle' },
        { fr: 'Arccos (cos⁻¹)', en: 'Inverse cosine' },
        { fr: 'Arrondir au dixième', en: 'Round to 1 decimal place (1 d.p.)' }
      ],
      promptEn: 'In a right-angled triangle, the hypotenuse is 10 cm and the angle is 60°. Find the adjacent side.',
      promptFr: 'Dans un triangle rectangle, l’hypoténuse vaut 10 cm et l’angle vaut 60°. Trouve le côté adjacent.'
    },
    'transformations': {
      enTitle: 'Geometric Transformations',
      terms: [
        { fr: 'Symétrie axiale', en: 'Reflection' },
        { fr: 'Symétrie centrale', en: 'Point reflection (180° rotation)' },
        { fr: 'Translation', en: 'Translation (slide)' },
        { fr: 'Rotation', en: 'Rotation (turn)' },
        { fr: 'Sens horaire / antihoraire', en: 'Clockwise / Anticlockwise' },
        { fr: 'Image d’une figure', en: 'Image of a shape' }
      ],
      promptEn: 'Rotate triangle ABC 90° clockwise about the centre O.',
      promptFr: 'Fais tourner le triangle ABC de 90° dans le sens horaire autour du centre O.'
    },
    'grandeurs-composees': {
      enTitle: 'Compound Measures (Speed, Distance, Time)',
      terms: [
        { fr: 'Vitesse moyenne', en: 'Average speed' },
        { fr: 'Distance parcourue', en: 'Distance travelled' },
        { fr: 'Durée', en: 'Time taken' },
        { fr: 'Heure décimale', en: 'Decimal hours' },
        { fr: 'Convertir des unités', en: 'Convert units' },
        { fr: 'Débit / Masse volumique', en: 'Flow rate / Density' }
      ],
      promptEn: 'A car travels 135 km in 1 hour 30 minutes. Work out its average speed in km/h.',
      promptFr: 'Une voiture parcourt 135 km en 1 h 30 min. Calcule sa vitesse moyenne en km/h.'
    },
    'arithmetique': {
      enTitle: 'Number Theory, Primes & HCF',
      terms: [
        { fr: 'Nombre premier', en: 'Prime number' },
        { fr: 'Diviseur / Multiple', en: 'Factor (Divisor) / Multiple' },
        { fr: 'Décomposition en facteurs premiers', en: 'Prime factorisation' },
        { fr: 'PGCD', en: 'Highest Common Factor (HCF)' },
        { fr: 'PPCM', en: 'Lowest Common Multiple (LCM)' },
        { fr: 'Reste de la division euclidienne', en: 'Remainder' }
      ],
      promptEn: 'Express 60 as a product of its prime factors and find the HCF of 48 and 60.',
      promptFr: 'Décompose 60 en produit de facteurs premiers et trouve le PGCD de 48 et 60.'
    },
    'triangles-egaux': {
      enTitle: 'Congruent Triangles',
      terms: [
        { fr: 'Triangles égaux', en: 'Congruent triangles' },
        { fr: 'Superposables', en: 'Identical in shape and size' },
        { fr: 'Cas CCC', en: 'SSS (Side–Side–Side)' },
        { fr: 'Cas CAC', en: 'SAS (Side–Angle–Side)' },
        { fr: 'Cas ACA', en: 'ASA (Angle–Side–Angle)' },
        { fr: 'Côtés homologues', en: 'Corresponding sides' }
      ],
      promptEn: 'Explain why triangles ABC and DEF are congruent using the SAS condition.',
      promptFr: 'Explique pourquoi les triangles ABC et DEF sont égaux à l’aide du cas CAC.'
    },
    'notion-fonction': {
      enTitle: 'Functions & Graphs',
      terms: [
        { fr: 'Fonction', en: 'Function' },
        { fr: 'Image f(x)', en: 'Output / Image' },
        { fr: 'Antécédent x', en: 'Input / Pre-image' },
        { fr: 'Tableau de valeurs', en: 'Table of values' },
        { fr: 'Courbe représentative', en: 'Graph of a function' },
        { fr: 'Axe des abscisses / ordonnées', en: 'x-axis / y-axis' }
      ],
      promptEn: 'Given f(x) = 3x − 2, work out the image of 5 and find x such that f(x) = 10.',
      promptFr: 'Soit f(x) = 3x − 2. Calcule l’image de 5 et trouve l’antécédent de 10.'
    },
    'milieux-cercle-circonscrit': {
      enTitle: 'Midpoints & Circumcircle',
      terms: [
        { fr: 'Milieu d’un segment', en: 'Midpoint of a line segment' },
        { fr: 'Cercle circonscrit', en: 'Circumcircle' },
        { fr: 'Diamètre', en: 'Diameter' },
        { fr: 'Rayon', en: 'Radius' },
        { fr: 'Médiatrice', en: 'Perpendicular bisector' },
        { fr: 'Inscrit dans un cercle', en: 'Inscribed in a circle' }
      ],
      promptEn: 'Triangle ABC is inscribed in a circle with diameter [AB]. Prove that angle ACB = 90°.',
      promptFr: 'Le triangle ABC est inscrit dans un cercle de diamètre [AB]. Prouve que l’angle ACB = 90°.'
    },
    'pensee-informatique-scratch': {
      enTitle: 'Algorithms & Scratch Programming',
      terms: [
        { fr: 'Variable', en: 'Variable' },
        { fr: 'Boucle « répéter »', en: 'Repeat loop' },
        { fr: 'Condition « si … alors … sinon »', en: 'If … then … else statement' },
        { fr: 'Mettre x à 5', en: 'Set x to 5' },
        { fr: 'Ajouter 5 à x', en: 'Change x by 5' },
        { fr: 'Programme de calcul', en: 'Number machine / Calculation script' }
      ],
      promptEn: 'Trace the Scratch script and find the final value of the variable x when the input is 4.',
      promptFr: 'Exécute le script Scratch et trouve la valeur finale de la variable x pour l’entrée 4.'
    },
    'modeles-en-barres': {
      enTitle: 'Bar Modelling & Problem Solving',
      terms: [
        { fr: 'Schéma en barres', en: 'Bar model' },
        { fr: 'Parts égales', en: 'Equal parts' },
        { fr: 'Trois fois plus', en: 'Three times as much' },
        { fr: 'Somme totale', en: 'Total amount' },
        { fr: 'Différence / Écart', en: 'Difference' },
        { fr: 'Partager selon un ratio', en: 'Share in a given ratio' }
      ],
      promptEn: 'Lea has 3 times as much money as Tom. Altogether they have £48. How much does Tom have?',
      promptFr: 'Léa a 3 fois plus d’argent que Tom. Ensemble ils ont 48 £. Combien a Tom ?'
    }
  };

  function speakEn(text) {
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = 'en-GB';
      u.rate = 0.9;
      const voices = window.speechSynthesis.getVoices() || [];
      const enVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en-gb'))
        || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en'));
      if (enVoice) u.voice = enVoice;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function renderPanelHtml(chId) {
    const entry = DNL_BY_CHAPTER[chId];
    if (!entry) return '';
    const ff = (s) => (typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(esc(s)) : esc(s));
    return `
      <div class="ph-dnl-method-box">
        <div class="ph-dnl-method-hdr">
          <strong>🇬🇧 Lexique DNL — ${esc(entry.enTitle)}</strong>
          <span style="font-size:0.74rem; font-weight:800; opacity:0.85;">Clique sur 🔊 pour écouter la prononciation anglaise</span>
        </div>
        <div class="ph-dnl-terms-grid">
          ${entry.terms.map(t => `
            <div class="ph-dnl-term-item">
              <div>
                <div class="ph-dnl-en">${esc(t.en)}</div>
                <div class="ph-dnl-fr">🇫🇷 ${esc(t.fr)}</div>
              </div>
              <button type="button" class="ph-dnl-spk-btn" onclick="window.PH_DNL_LEX.speakEn(${JSON.stringify(t.en)})" title="Listen in English">🔊</button>
            </div>`).join('')}
        </div>
        <div class="ph-dnl-prompt-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.78rem; color:#1d4ed8;">✍️ Consigne type en anglais (DNL / GCSE) :</strong>
            <button type="button" class="ph-dnl-spk-btn" style="padding:3px 9px; font-size:0.74rem;" onclick="window.PH_DNL_LEX.speakEn(${JSON.stringify(entry.promptEn)})">🔊 Listen</button>
          </div>
          <div style="font-size:0.88rem; font-weight:800; margin-top:4px;">“${ff(entry.promptEn)}”</div>
          <div style="font-size:0.78rem; opacity:0.82; margin-top:2px;">🇫🇷 ${ff(entry.promptFr)}</div>
        </div>
      </div>`;
  }

  function toggleInContainer(containerId, chId, btnId) {
    const host = document.getElementById(containerId);
    if (!host) return;
    const isVisible = host.style.display === 'block' && host.dataset.chId === chId;
    if (isVisible) {
      host.style.display = 'none';
      const b = btnId && document.getElementById(btnId);
      if (b) b.classList.remove('btn-indigo');
      return;
    }
    const html = renderPanelHtml(chId);
    if (!html) return;
    host.dataset.chId = chId;
    host.innerHTML = html;
    host.style.display = 'block';
    const b = btnId && document.getElementById(btnId);
    if (b) b.classList.add('btn-indigo');
  }

  window.PH_DNL_LEX = {
    BY_CHAPTER: DNL_BY_CHAPTER,
    speakEn,
    renderPanelHtml,
    toggleInContainer
  };
})();
