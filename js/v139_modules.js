/* ==========================================================================
 * MODULES PÉDAGOGIQUES v139 — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. ⏱️ Gestionnaire de Rotations d'Ateliers en Îlots (Plein écran TBI)
 *   2. 🇬🇧 Atelier « Maths in English » (DNL 4e • Audio en-GB • TBI & Élèves)
 *   3. 🧩 Générateur de « Dominos Mathématiques » (12 / 16 pièces • PDF 1 A4)
 *   4. 💡 Rituel « Énigme de la Semaine » (36 énigmes • TBI, Affiche A4 & Élèves)
 *   5. 📋 Comparateur de Copies / 2 Méthodes au TBI (Photos, Tampons, 6 Comp.)
 * ========================================================================== */

/* ==========================================================================
 * 1. ⏱️ GESTIONNAIRE DE ROTATIONS D'ATELIERS EN ÎLOTS (PLEIN ÉCRAN TBI)
 * ========================================================================== */
const ROT_COLORS = ['#2563eb', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#db2777'];
const ROT_PRESETS = {
  classique4: [
    { title: '📱 Atelier 1 — Tablettes / Exerciseur', desc: 'Avancer sur l’exerciseur du chapitre en autonomie' },
    { title: '🔺 Atelier 2 — Manipulation (Tarsia / Dominos)', desc: 'Assembler le puzzle ou la chaîne de dominos en îlot' },
    { title: '🧩 Atelier 3 — Tâche complexe', desc: 'Chercher ensemble sur feuille A3 (coups de pouce au bureau)' },
    { title: '👨‍🏫 Atelier 4 — Coup de pouce Prof', desc: 'Remédiation ciblée & correction de méthode avec le prof' }
  ],
  remediation3: [
    { title: '⚡ Atelier 1 — Automatismes & Ceintures', desc: 'Série chronométrée sans calculatrice' },
    { title: '📖 Atelier 2 — Fiche Méthode & Exercices', desc: 'Appliquer la méthode pas-à-pas sur le cahier' },
    { title: '👨‍🏫 Atelier 3 — Groupe guidé', desc: 'Reprise des bases au tableau avec l’enseignant' }
  ],
  revision5: [
    { title: '🎮 Atelier 1 — Exerciseur PC/Tablette', desc: 'Objectif : 80 % de réussite minimum' },
    { title: '🃏 Atelier 2 — Flashcards & Glossaire', desc: 'S’interroger par binômes sur les formules' },
    { title: '🌀 Atelier 3 — Labyrinthe / Pixel Art', desc: 'Fiche d’entraînement autocorrective' },
    { title: '📝 Atelier 4 — Exercices type Contrôle', desc: 'Rédaction soignée sur feuille double' },
    { title: '👨‍🏫 Atelier 5 — Questions au Prof', desc: 'Déblocage des points difficiles avant le DS' }
  ]
};

const rotState = {
  ateliers: ROT_PRESETS.classique4.map(a => ({ ...a })),
  durationMin: 10,
  remSec: 600,
  round: 1,
  running: false,
  editMode: false,
  timer: null
};

function stopRotTimer() {
  if (rotState.timer) { clearInterval(rotState.timer); rotState.timer = null; }
  rotState.running = false;
}

function openRotationModal() {
  renderRotationModal();
  const m = document.getElementById('rotationModal');
  if (m) m.classList.add('open');
}

function closeRotationModal() {
  stopRotTimer();
  const m = document.getElementById('rotationModal');
  if (m) m.classList.remove('open');
}

function applyRotPreset(key) {
  stopRotTimer();
  const list = ROT_PRESETS[key] || ROT_PRESETS.classique4;
  rotState.ateliers = list.map(a => ({ ...a }));
  rotState.round = 1;
  rotState.remSec = rotState.durationMin * 60;
  renderRotationModal();
}

function setRotAtelierCount(n) {
  stopRotTimer();
  const target = Math.max(3, Math.min(6, Number(n) || 4));
  while (rotState.ateliers.length < target) {
    const idx = rotState.ateliers.length + 1;
    rotState.ateliers.push({ title: `🔹 Atelier ${idx}`, desc: 'Activité en autonomie' });
  }
  rotState.ateliers = rotState.ateliers.slice(0, target);
  rotState.round = 1;
  rotState.remSec = rotState.durationMin * 60;
  renderRotationModal();
}

function setRotDuration(mins) {
  stopRotTimer();
  rotState.durationMin = Math.max(1, Math.min(45, Number(mins) || 10));
  rotState.remSec = rotState.durationMin * 60;
  renderRotationModal();
}

function toggleRotTimer() {
  if (rotState.running) {
    stopRotTimer();
    renderRotationModal();
    return;
  }
  if (rotState.remSec <= 0) rotState.remSec = rotState.durationMin * 60;
  rotState.running = true;
  renderRotationModal();
  rotState.timer = setInterval(() => {
    rotState.remSec--;
    const ck = document.getElementById('rotClockDisplay');
    const bar = document.getElementById('rotProgressFill');
    const mm = String(Math.floor(Math.max(0, rotState.remSec) / 60)).padStart(2, '0');
    const ss = String(Math.max(0, rotState.remSec) % 60).padStart(2, '0');
    if (ck) ck.textContent = `${mm}:${ss}`;
    if (bar) bar.style.width = `${Math.max(0, Math.round((rotState.remSec / (rotState.durationMin * 60)) * 100))}%`;
    if (rotState.remSec <= 0) {
      stopRotTimer();
      if (typeof playPickerWinner === 'function') playPickerWinner();
      renderRotationModal();
    }
  }, 1000);
}

function nextRotRound() {
  stopRotTimer();
  const N = rotState.ateliers.length;
  rotState.round = (rotState.round % N) + 1;
  rotState.remSec = rotState.durationMin * 60;
  if (typeof playPickerTone === 'function') playPickerTone(680, 0.12, 0.5);
  renderRotationModal();
}

function renderRotationModal() {
  const body = document.getElementById('rotationModalBody');
  if (!body) return;
  const N = rotState.ateliers.length;
  const mm = String(Math.floor(Math.max(0, rotState.remSec) / 60)).padStart(2, '0');
  const ss = String(Math.max(0, rotState.remSec) % 60).padStart(2, '0');
  const pct = Math.max(0, Math.round((rotState.remSec / Math.max(1, rotState.durationMin * 60)) * 100));
  const isOver = rotState.remSec <= 0;

  body.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
        <select class="hub-select" onchange="applyRotPreset(this.value)">
          <option value="classique4">Modèle : 4 Ateliers classiques</option>
          <option value="remediation3">Modèle : 3 Ateliers remédiation</option>
          <option value="revision5">Modèle : 5 Ateliers révision DS</option>
        </select>
        <select class="hub-select" onchange="setRotAtelierCount(this.value)">
          ${[3, 4, 5, 6].map(n => `<option value="${n}" ${n === N ? 'selected' : ''}>${n} ateliers / îlots</option>`).join('')}
        </select>
        <select class="hub-select" onchange="setRotDuration(this.value)">
          ${[5, 8, 10, 12, 15, 20].map(m => `<option value="${m}" ${m === rotState.durationMin ? 'selected' : ''}>⏱️ ${m} min / tour</option>`).join('')}
        </select>
      </div>
      <button type="button" class="btn ${rotState.editMode ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="rotState.editMode=!rotState.editMode; renderRotationModal();">
        ${rotState.editMode ? '✓ Terminer édition' : '✏️ Personnaliser les textes'}
      </button>
    </div>

    <div class="rot-hero ${isOver ? 'is-over' : ''}">
      <div style="display:flex; flex-direction:column; align-items:flex-start; gap:2px;">
        <span style="font-size:0.82rem; font-weight:900; text-transform:uppercase; color:#93c5fd;">Rotation en cours</span>
        <strong style="font-size:1.5rem; color:#ffffff;">Tour ${rotState.round} / ${N}</strong>
      </div>
      <div id="rotClockDisplay" style="font-family:monospace; font-size:3rem; font-weight:900; color:${isOver ? '#f87171' : '#fde047'}; letter-spacing:2px;">${mm}:${ss}</div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn ${rotState.running ? 'btn-secondary' : 'btn-success'}" style="padding:10px 18px; font-size:0.96rem;" onclick="toggleRotTimer()">
          ${rotState.running ? '⏸ Pause' : '▶ Démarrer'}
        </button>
        <button type="button" class="btn btn-flash" style="padding:10px 18px; font-size:0.96rem;" onclick="nextRotRound()">🔄 Tour suivant</button>
        <button type="button" class="btn btn-secondary" style="padding:10px 12px;" onclick="stopRotTimer(); rotState.remSec=rotState.durationMin*60; renderRotationModal();" title="Réinitialiser le chrono">↺</button>
      </div>
    </div>

    <div style="height:10px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
      <div id="rotProgressFill" style="height:100%; width:${pct}%; background:linear-gradient(90deg,#22c55e,#3b82f6); transition:width 0.8s linear;"></div>
    </div>
    ${isOver ? `<div style="background:#fef2f2; border:2px solid #dc2626; border-radius:11px; padding:10px 14px; text-align:center; font-weight:900; color:#991b1b; font-size:1rem;">🔔 Temps écoulé ! Rangez le matériel puis cliquez sur <strong>« 🔄 Tour suivant »</strong> !</div>` : ''}

    <div class="rot-grid">
      ${rotState.ateliers.map((at, idx) => {
        // Îlot assigné à cet atelier : décale à chaque tour !
        const ilotNum = ((idx - (rotState.round - 1)) % N + N) % N + 1;
        const col = ROT_COLORS[(ilotNum - 1) % ROT_COLORS.length];
        return `
          <div class="rot-card" style="border-top:5px solid ${col};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="rot-ilot-pill" style="background:${col};">👥 Îlot ${ilotNum}</span>
              <span style="font-size:0.74rem; font-weight:800; color:#64748b;">Poste #${idx + 1}</span>
            </div>
            ${rotState.editMode ? `
              <input type="text" class="hub-input" style="font-weight:800; font-size:0.88rem;" value="${escapeHtml(at.title)}" oninput="rotState.ateliers[${idx}].title=this.value">
              <input type="text" class="hub-input" style="font-size:0.8rem;" value="${escapeHtml(at.desc)}" oninput="rotState.ateliers[${idx}].desc=this.value">
            ` : `
              <div style="font-size:1.05rem; font-weight:900; color:#0f172a;">${escapeHtml(at.title)}</div>
              <div style="font-size:0.84rem; font-weight:600; color:#475569; line-height:1.4;">${escapeHtml(at.desc)}</div>
            `}
          </div>`;
      }).join('')}
    </div>`;
}

/* ==========================================================================
 * 2. 🇬🇧 ATELIER « MATHS IN ENGLISH » (DNL 4e — AUDIO en-GB — TBI & ÉLÈVES)
 * ========================================================================== */
const DNL_QUIZ_BANK = [
  // Pythagoras
  { theme: 'pythagoras', en: 'In a right-angled triangle, what is the name of the longest side opposite the right angle?', fr: 'Dans un triangle rectangle, comment s’appelle le plus long côté en face de l’angle droit ?', opts: ['Hypotenuse', 'Adjacent', 'Median', 'Diameter'], ok: 0 },
  { theme: 'pythagoras', en: 'Triangle ABC is right-angled at A with AB = 3 cm and AC = 4 cm. Calculate the hypotenuse BC.', fr: 'ABC est rectangle en A avec AB = 3 cm et AC = 4 cm. Calcule l’hypoténuse BC.', opts: ['5 cm', '7 cm', '12 cm', '25 cm'], ok: 0 },
  { theme: 'pythagoras', en: 'What is the square root of 144?', fr: 'Quelle est la racine carrée de 144 ?', opts: ['12', '14', '72', '11'], ok: 0 },
  { theme: 'pythagoras', en: 'A triangle has sides 5 cm, 12 cm and 13 cm. Is it a right-angled triangle?', fr: 'Un triangle a pour côtés 5 cm, 12 cm et 13 cm. Est-il rectangle ?', opts: ['Yes (5² + 12² = 13²)', 'No (5 + 12 ≠ 13)', 'Only if it is isosceles', 'Cannot be determined'], ok: 0 },
  { theme: 'pythagoras', en: 'Which operation do you use in Pythagoras’ theorem to find a shorter leg?', fr: 'Quelle opération utilise-t-on dans Pythagore pour trouver un côté de l’angle droit ?', opts: ['Subtraction (Hyp² − Leg²)', 'Addition (Hyp² + Leg²)', 'Multiplication', 'Division by 2'], ok: 0 },
  { theme: 'pythagoras', en: 'Evaluate 11 squared (11²).', fr: 'Calcule 11 au carré (11²).', opts: ['121', '22', '111', '144'], ok: 0 },

  // Signed numbers
  { theme: 'signed', en: 'Calculate: (−4) × (−7).', fr: 'Calcule : (−4) × (−7).', opts: ['28', '−28', '−11', '11'], ok: 0 },
  { theme: 'signed', en: 'What is the opposite (additive inverse) of −9?', fr: 'Quel est l’opposé de −9 ?', opts: ['+9', '1/9', '−1/9', '0'], ok: 0 },
  { theme: 'signed', en: 'Calculate: 5 − (−8).', fr: 'Calcule : 5 − (−8).', opts: ['13', '−3', '−13', '3'], ok: 0 },
  { theme: 'signed', en: 'What is the difference between (−5)² and −5²?', fr: 'Quelle différence entre (−5)² et −5² ?', opts: ['(−5)² = 25 and −5² = −25', 'Both equal 25', 'Both equal −25', '(−5)² = −10 and −5² = 10'], ok: 0 },
  { theme: 'signed', en: 'Calculate: −3 + 4 × (−2).', fr: 'Calcule : −3 + 4 × (−2).', opts: ['−11', '−2', '2', '11'], ok: 0 },
  { theme: 'signed', en: 'The product of three negative numbers is always...', fr: 'Le produit de trois nombres négatifs est toujours...', opts: ['Negative', 'Positive', 'Zero', 'Greater than 1'], ok: 0 },

  // Fractions
  { theme: 'fractions', en: 'In the fraction 5/8, what is the number 8 called?', fr: 'Dans la fraction 5/8, comment s’appelle le nombre 8 ?', opts: ['Denominator', 'Numerator', 'Quotient', 'Factor'], ok: 0 },
  { theme: 'fractions', en: 'What is the reciprocal (inverse) of 3/7?', fr: 'Quel est l’inverse de 3/7 ?', opts: ['7/3', '−3/7', '3/7', '1/21'], ok: 0 },
  { theme: 'fractions', en: 'Simplify the fraction 12/18 to its lowest terms.', fr: 'Simplifie la fraction 12/18 au maximum.', opts: ['2/3', '3/4', '4/6', '6/9'], ok: 0 },
  { theme: 'fractions', en: 'Calculate: 1/2 + 1/4.', fr: 'Calcule : 1/2 + 1/4.', opts: ['3/4', '2/6', '1/3', '2/4'], ok: 0 },
  { theme: 'fractions', en: 'To divide by a fraction, you multiply by its...', fr: 'Pour diviser par une fraction, on multiplie par son...', opts: ['Reciprocal', 'Opposite', 'Denominator', 'Square'], ok: 0 },
  { theme: 'fractions', en: 'Calculate three quarters (3/4) of 80.', fr: 'Calcule les trois quarts (3/4) de 80.', opts: ['60', '20', '40', '64'], ok: 0 },

  // Equations & Algebra
  { theme: 'equations', en: 'Expand the expression: 3(x + 4).', fr: 'Développe l’expression : 3(x + 4).', opts: ['3x + 12', '3x + 4', 'x + 12', '12x'], ok: 0 },
  { theme: 'equations', en: 'Collect like terms: 5x + 3 + 2x − 1.', fr: 'Réduis l’expression : 5x + 3 + 2x − 1.', opts: ['7x + 2', '7x² + 2', '9x', '10x + 2'], ok: 0 },
  { theme: 'equations', en: 'Solve the equation: 2x + 5 = 17.', fr: 'Résous l’équation : 2x + 5 = 17.', opts: ['x = 6', 'x = 11', 'x = 12', 'x = 5'], ok: 0 },
  { theme: 'equations', en: 'Factorise the expression: 6x + 6.', fr: 'Factorise l’expression : 6x + 6.', opts: ['6(x + 1)', '6(x + 6)', '6x', '12x'], ok: 0 },
  { theme: 'equations', en: 'Solve: 4x = −28.', fr: 'Résous : 4x = −28.', opts: ['x = −7', 'x = 7', 'x = −24', 'x = −32'], ok: 0 },
  { theme: 'equations', en: 'Evaluate 3x − 2 when x = 5.', fr: 'Calcule 3x − 2 pour x = 5.', opts: ['13', '15', '9', '17'], ok: 0 },

  // Proportions & Percentages
  { theme: 'proportions', en: 'To increase a price by 20%, you multiply it by...', fr: 'Pour augmenter un prix de 20 %, on le multiplie par...', opts: ['1.20', '0.80', '0.20', '20'], ok: 0 },
  { theme: 'proportions', en: 'A €50 jacket is reduced by 20%. What is the new price?', fr: 'Une veste à 50 € est soldée à −20 %. Quel est son nouveau prix ?', opts: ['€40', '€30', '€45', '€60'], ok: 0 },
  { theme: 'proportions', en: 'Share €50 in the ratio 2 : 3.', fr: 'Partage 50 € dans le ratio 2 : 3.', opts: ['€20 and €30', '€25 and €25', '€10 and €40', '€15 and €35'], ok: 0 },
  { theme: 'proportions', en: 'A car travels 180 km in 2 hours. What is its average speed?', fr: 'Une voiture parcourt 180 km en 2 heures. Quelle est sa vitesse moyenne ?', opts: ['90 km/h', '360 km/h', '60 km/h', '120 km/h'], ok: 0 },
  { theme: 'proportions', en: 'Convert 1 hour 30 minutes into decimal hours.', fr: 'Convertis 1 heure 30 minutes en heures décimales.', opts: ['1.5 h', '1.3 h', '1.30 h', '1.75 h'], ok: 0 },
  { theme: 'proportions', en: 'What is 25% of 120?', fr: 'Combien font 25 % de 120 ?', opts: ['30', '25', '40', '60'], ok: 0 },

  // Geometry
  { theme: 'geometry', en: 'In a right-angled triangle, cos(angle) equals...', fr: 'Dans un triangle rectangle, le cosinus d’un angle vaut...', opts: ['Adjacent ÷ Hypotenuse', 'Hypotenuse ÷ Adjacent', 'Opposite ÷ Adjacent', 'Adjacent × Hypotenuse'], ok: 0 },
  { theme: 'geometry', en: 'What is the volume of a pyramid with base area B and height h?', fr: 'Quel est le volume d’une pyramide d’aire de base B et de hauteur h ?', opts: ['(B × h) ÷ 3', 'B × h', '(B × h) ÷ 2', '3 × B × h'], ok: 0 },
  { theme: 'geometry', en: 'Sliding a shape without turning or flipping it is called a...', fr: 'Faire glisser une figure sans la tourner ni la retourner s’appelle une...', opts: ['Translation', 'Rotation', 'Reflection', 'Enlargement'], ok: 0 },
  { theme: 'geometry', en: 'A regular hexagon has 6 equal sides. What is the angle of rotation for a 6-petal rosette?', fr: 'Quel est l’angle de rotation d’une rosace régulière à 6 pétales ?', opts: ['60° (360° ÷ 6)', '90°', '45°', '120°'], ok: 0 },
  { theme: 'geometry', en: 'How many litres are in 1 cubic metre (1 m³)?', fr: 'Combien de litres y a-t-il dans 1 mètre cube (1 m³) ?', opts: ['1,000 L', '100 L', '10 L', '1 L'], ok: 0 },
  { theme: 'geometry', en: 'If a 3D shape is enlarged by a scale factor of k = 2, its volume is multiplied by...', fr: 'Si on agrandit un solide par un rapport k = 2, son volume est multiplié par...', opts: ['8 (2³)', '4 (2²)', '2', '6'], ok: 0 }
];

const DNL_CLASSROOM_INSTRUCTIONS = [
  { en: 'Open your notebooks and write today’s date.', fr: 'Ouvrez vos cahiers et écrivez la date du jour.' },
  { en: 'Work in pairs and compare your methods.', fr: 'Travaillez par deux et comparez vos méthodes.' },
  { en: 'Show all your working steps clearly.', fr: 'Montrez clairement toutes les étapes de votre calcul.' },
  { en: 'Round your answer to the nearest tenth.', fr: 'Arrondissez votre réponse au dixième près.' },
  { en: 'Put your calculators away for this mental maths ritual.', fr: 'Rangez vos calculatrices pour ce rituel de calcul mental.' },
  { en: 'Raise your mini-whiteboards in 3, 2, 1!', fr: 'Levez vos ardoises dans 3, 2, 1 !' },
  { en: 'Check the sign carefully before multiplying.', fr: 'Vérifiez bien le signe avant de multiplier.' },
  { en: 'Reduce the fraction to its simplest form.', fr: 'Simplifiez la fraction au maximum.' },
  { en: 'Expand the brackets and collect like terms.', fr: 'Développez les parenthèses et réduisez les termes semblables.' },
  { en: 'Isolate the unknown x on the left-hand side.', fr: 'Isolez l’inconnue x dans le membre de gauche.' },
  { en: 'Check your solution by substituting x back into the equation.', fr: 'Vérifiez votre solution en remplaçant x dans l’équation.' },
  { en: 'Draw a labelled sketch of the right-angled triangle.', fr: 'Tracez un schéma codé du triangle rectangle.' },
  { en: 'Identify the hypotenuse opposite the right angle.', fr: 'Repérez l’hypoténuse en face de l’angle droit.' },
  { en: 'Take the square root to find the exact length.', fr: 'Prenez la racine carrée pour trouver la longueur exacte.' },
  { en: 'Make sure your calculator is set to Degrees mode (DEG).', fr: 'Vérifiez que votre calculatrice est réglée en mode Degrés (DEG).' },
  { en: 'Use your compass and protractor to construct the image.', fr: 'Utilisez votre compas et votre rapporteur pour construire l’image.' },
  { en: 'Sort the data in ascending order before finding the median.', fr: 'Rangez les données par ordre croissant avant de chercher la médiane.' },
  { en: 'Convert all lengths to the same unit first.', fr: 'Convertissez d’abord toutes les longueurs dans la même unité.' },
  { en: 'Do not forget the units in your concluding sentence!', fr: 'N’oubliez pas les unités dans votre phrase de conclusion !' },
  { en: 'Well done! Who can explain their reasoning to the class?', fr: 'Bravo ! Qui peut expliquer son raisonnement à la classe ?' }
];

const dnlState = {
  tab: 'quiz', // 'quiz' | 'instructions' | 'lexicon'
  theme: 'all',
  lexChFilter: 'all',
  lexSearch: '',
  lexHideEn: false,
  lexRevealed: {},
  isStudent: false,
  targetId: 'dnlModalBody',
  questions: [],
  idx: 0,
  score: 0,
  answered: null,
  showFr: false,
  showInstFr: true,
  done: false,
  valCode: ''
};

function speakEnglishDnl(text) {
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text || ''));
    u.lang = 'en-GB';
    u.rate = 0.92;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const enV = voices.find(v => /en[-_]?GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
    if (enV) u.voice = enV;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

function startDnlSeries(themeKey, isStu, targetId) {
  if (themeKey !== undefined) dnlState.theme = themeKey;
  if (isStu !== undefined) dnlState.isStudent = !!isStu;
  if (targetId) dnlState.targetId = targetId;
  const pool = dnlState.theme === 'all' ? [...DNL_QUIZ_BANK] : DNL_QUIZ_BANK.filter(q => q.theme === dnlState.theme);
  dnlState.questions = shuffle(pool).slice(0, 6).map(q => {
    const tagged = q.opts.map((txt, i) => ({ txt, isOk: i === q.ok }));
    const sh = shuffle(tagged);
    return { ...q, shuffledOpts: sh.map(x => x.txt), okIdx: sh.findIndex(x => x.isOk) };
  });
  dnlState.idx = 0;
  dnlState.score = 0;
  dnlState.answered = null;
  dnlState.showFr = false;
  dnlState.done = false;
  dnlState.valCode = '';
  renderDnlUI();
}

function openDnlModal() {
  dnlState.tab = 'quiz';
  startDnlSeries(dnlState.theme, false, 'dnlModalBody');
  const m = document.getElementById('dnlModal');
  if (m) m.classList.add('open');
}

function closeDnlModal() {
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  const m = document.getElementById('dnlModal');
  if (m) m.classList.remove('open');
}

function answerDnlQuiz(optIdx) {
  if (dnlState.answered !== null || dnlState.done) return;
  const q = dnlState.questions[dnlState.idx];
  dnlState.answered = optIdx;
  if (optIdx === q.okIdx) {
    dnlState.score++;
    if (typeof stuGameBeep === 'function') stuGameBeep(820, 0.1);
    else if (typeof playPickerTone === 'function') playPickerTone(820, 0.1, 0.45);
  } else {
    if (typeof stuGameBeep === 'function') stuGameBeep(240, 0.12);
    else if (typeof playPickerTone === 'function') playPickerTone(240, 0.12, 0.45);
    if (dnlState.isStudent && typeof window.addErrorNotebookItem === 'function') {
      window.addErrorNotebookItem({
        key: `dnl_${q.theme}_${q.en.slice(0, 18)}`,
        source: '🇬🇧 Maths in English',
        title: `DNL (${q.theme})`,
        question: q.en,
        answer: q.shuffledOpts[q.okIdx],
        detail: `🇫🇷 ${q.fr}`
      });
    }
  }
  renderDnlUI();
}

function nextDnlQuestion() {
  if (dnlState.idx < dnlState.questions.length - 1) {
    dnlState.idx++;
    dnlState.answered = null;
    dnlState.showFr = false;
    renderDnlUI();
  } else {
    dnlState.done = true;
    const pct = Math.round((dnlState.score / Math.max(1, dnlState.questions.length)) * 100);
    if (dnlState.isStudent) {
      if (typeof saveLocalExStats === 'function') saveLocalExStats('ex_dnl_english', dnlState.score * 6 + 10, pct);
      if (typeof buildAutoValidationCode === 'function') dnlState.valCode = buildAutoValidationCode(dnlState.score, dnlState.questions.length, 'DNL');
      if (typeof renderPassportBar === 'function') renderPassportBar();
    }
    renderDnlUI();
  }
}

function copyDnlCode() {
  if (!dnlState.valCode) return;
  const txt = `🇬🇧 Maths in English (DNL 4e) : ${dnlState.score}/${dnlState.questions.length} — Code : ${dnlState.valCode}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById('btnCopyDnlCode');
  if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
}

function renderDnlUI() {
  const box = document.getElementById(dnlState.targetId);
  if (!box) return;
  const selCls = dnlState.isStudent ? 'auto-select' : 'hub-select';

  const topBar = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn ${dnlState.tab === 'quiz' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="dnlState.tab='quiz'; renderDnlUI();">🇬🇧 Bilingual Quiz (36 Q)</button>
        <button type="button" class="btn ${dnlState.tab === 'instructions' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="dnlState.tab='instructions'; renderDnlUI();">🗣️ Classroom Instructions (20)</button>
        <button type="button" class="btn ${dnlState.tab === 'lexicon' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="dnlState.tab='lexicon'; renderDnlUI();">📖 Lexique Audio FR/EN (59)</button>
      </div>
      ${dnlState.tab === 'quiz' ? `
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <select class="${selCls}" onchange="startDnlSeries(this.value, dnlState.isStudent, dnlState.targetId)">
            <option value="all" ${dnlState.theme === 'all' ? 'selected' : ''}>🔀 All topics (Mix 4e)</option>
            <option value="pythagoras" ${dnlState.theme === 'pythagoras' ? 'selected' : ''}>📐 Pythagoras</option>
            <option value="signed" ${dnlState.theme === 'signed' ? 'selected' : ''}>± Signed Numbers</option>
            <option value="fractions" ${dnlState.theme === 'fractions' ? 'selected' : ''}>🍰 Fractions</option>
            <option value="equations" ${dnlState.theme === 'equations' ? 'selected' : ''}>⚖️ Algebra &amp; Equations</option>
            <option value="proportions" ${dnlState.theme === 'proportions' ? 'selected' : ''}>📊 Proportions &amp; %</option>
            <option value="geometry" ${dnlState.theme === 'geometry' ? 'selected' : ''}>🔺 Geometry &amp; Volumes</option>
          </select>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="startDnlSeries(dnlState.theme, dnlState.isStudent, dnlState.targetId)">🔄 New 6 Q</button>
        </div>` : (dnlState.tab === 'instructions' ? `
        <label style="font-size:0.8rem; font-weight:800; display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
          <input type="checkbox" ${dnlState.showInstFr ? 'checked' : ''} onchange="dnlState.showInstFr=this.checked; renderDnlUI();"> 🇫🇷 Afficher traduction FR
        </label>` : `
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <label style="font-size:0.8rem; font-weight:800; display:inline-flex; align-items:center; gap:5px; cursor:pointer; background:${dnlState.lexHideEn ? '#fef3c7' : '#ffffff'}; border:1.5px solid ${dnlState.lexHideEn ? '#f59e0b' : '#cbd5e1'}; padding:4px 10px; border-radius:999px;">
            <input type="checkbox" ${dnlState.lexHideEn ? 'checked' : ''} onchange="dnlState.lexHideEn=this.checked; dnlState.lexRevealed={}; renderDnlUI();"> 🙈 Auto-test EN
          </label>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="printDnlLexiconPdf()">🖨️ Fiche Lexique PDF</button>
        </div>`)}
    </div>`;

  if (dnlState.tab === 'lexicon') {
    const bank = (typeof GLOSSARY_4E !== 'undefined' && Array.isArray(GLOSSARY_4E)) ? GLOSSARY_4E : [];
    const chOpts = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS))
      ? CHAPTERS.map(c => `<option value="${c.id}" ${dnlState.lexChFilter === c.id ? 'selected' : ''}>${c.tag} — ${escapeHtml(c.title)}</option>`).join('')
      : '';
    const qNorm = typeof normSearch === 'function' ? normSearch(dnlState.lexSearch) : dnlState.lexSearch.toLowerCase();
    const filtered = bank.filter(it => {
      if (dnlState.lexChFilter !== 'all' && it.ch !== dnlState.lexChFilter) return false;
      if (!qNorm) return true;
      const hay = `${it.term} ${it.en} ${it.def} ${it.ex}`;
      return (typeof normSearch === 'function' ? normSearch(hay) : hay.toLowerCase()).includes(qNorm);
    });

    box.innerHTML = `
      ${topBar}
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:8px 10px;">
        <input type="search" class="${dnlState.isStudent ? 'auto-draft-input' : 'hub-input'}" style="flex:1; min-width:180px; padding:5px 9px; font-size:0.84rem;" placeholder="Rechercher un mot FR ou EN (ex: hypotenuse, inverse...)" value="${escapeHtml(dnlState.lexSearch)}" oninput="dnlState.lexSearch=this.value; renderDnlUI();">
        <select class="${selCls}" style="max-width:240px;" onchange="dnlState.lexChFilter=this.value; renderDnlUI();">
          <option value="all" ${dnlState.lexChFilter === 'all' ? 'selected' : ''}>📚 Tous les 19 chapitres (${bank.length})</option>
          ${chOpts}
        </select>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(265px, 1fr)); gap:9px; max-height:50vh; overflow-y:auto; padding-right:2px;">
        ${filtered.length ? filtered.map((it, idx) => {
          const isRev = !dnlState.lexHideEn || !!dnlState.lexRevealed[it.term];
          return `
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-top:4px solid #2563eb; border-radius:11px; padding:10px 12px; display:flex; flex-direction:column; gap:5px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong style="font-size:0.94rem; color:#1e1b4b;">🇫🇷 ${escapeHtml(it.term)}</strong>
              <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.74rem; flex-shrink:0;" onclick="speakEnglishDnl('${escapeHtml(it.en).replace(/'/g, "\\'")}')" title="Écouter en anglais (en-GB)">🔊</button>
            </div>
            <div onclick="if(dnlState.lexHideEn){ dnlState.lexRevealed['${escapeHtml(it.term).replace(/'/g, "\\'")}']=true; speakEnglishDnl('${escapeHtml(it.en).replace(/'/g, "\\'")}'); renderDnlUI(); }" style="background:${isRev ? '#dbeafe' : '#fef3c7'}; color:${isRev ? '#1d4ed8' : '#92400e'}; border:1px dashed ${isRev ? '#93c5fd' : '#f59e0b'}; border-radius:7px; padding:4px 8px; font-size:0.84rem; font-weight:900; cursor:${dnlState.lexHideEn && !isRev ? 'pointer' : 'default'};">
              ${isRev ? `🇬🇧 ${escapeHtml(it.en)}` : '🙈 Cliquer pour révéler &amp; écouter (EN)'}
            </div>
            <div style="font-size:0.8rem; color:#334155; font-weight:600; line-height:1.38;">${escapeHtml(it.def)}</div>
            <div style="font-size:0.74rem; color:#065f46; background:#f0fdf4; border-radius:6px; padding:3px 7px; font-weight:700;">Ex : ${escapeHtml(it.ex)}</div>
          </div>`;
        }).join('') : `<div style="grid-column:1/-1; text-align:center; padding:22px; color:#64748b; font-weight:700;">Aucun terme ne correspond à cette recherche.</div>`}
      </div>`;
    return;
  }

  if (dnlState.tab === 'instructions') {
    box.innerHTML = `
      ${topBar}
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(290px, 1fr)); gap:8px; max-height:54vh; overflow-y:auto;">
        ${DNL_CLASSROOM_INSTRUCTIONS.map((it, i) => `
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-left:4px solid #2563eb; border-radius:10px; padding:9px 11px; display:flex; flex-direction:column; gap:5px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <strong style="font-size:0.9rem; color:#0f172a;">🇬🇧 ${escapeHtml(it.en)}</strong>
              <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.74rem; flex-shrink:0;" onclick="speakEnglishDnl(DNL_CLASSROOM_INSTRUCTIONS[${i}].en)" title="Écouter en anglais (en-GB)">🔊</button>
            </div>
            ${dnlState.showInstFr ? `<div style="font-size:0.8rem; color:#475569; font-weight:600;">🇫🇷 ${escapeHtml(it.fr)}</div>` : ''}
          </div>`).join('')}
      </div>`;
    return;
  }

  if (!dnlState.questions.length) { startDnlSeries(dnlState.theme, dnlState.isStudent, dnlState.targetId); return; }

  if (dnlState.done) {
    box.innerHTML = `
      ${topBar}
      <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
        <div style="font-size:2.6rem;">🇬🇧🏆</div>
        <div style="font-size:1.25rem; font-weight:900; color:#1e1b4b;">Well done! Score: ${dnlState.score} / ${dnlState.questions.length}</div>
        ${dnlState.valCode ? `
          <div style="font-family:monospace; font-weight:900; font-size:1rem; background:#ffffff; border:1.5px dashed #4f46e5; padding:6px 14px; border-radius:9px;">${escapeHtml(dnlState.valCode)}</div>
          <button type="button" class="btn btn-secondary" id="btnCopyDnlCode" onclick="copyDnlCode()">📋 Copier mon code (Pronote)</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="startDnlSeries(dnlState.theme, dnlState.isStudent, dnlState.targetId)">🔄 Play again (6 new questions)</button>
      </div>`;
    return;
  }

  const q = dnlState.questions[dnlState.idx];
  box.innerHTML = `
    ${topBar}
    <div style="background:#ffffff; border:2px solid #cbd5e1; border-radius:16px; padding:18px; display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill">Question ${dnlState.idx + 1} / ${dnlState.questions.length} • Score: ${dnlState.score}</span>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="speakEnglishDnl(dnlState.questions[dnlState.idx].en)">🔊 Listen (en-GB)</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="dnlState.showFr=!dnlState.showFr; renderDnlUI();">${dnlState.showFr ? '🙈 Masquer FR' : '🇫🇷 Aide traduction'}</button>
        </div>
      </div>

      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:16px; font-size:1.12rem; font-weight:900; color:#0f172a; text-align:center;">
        ${escapeHtml(q.en)}
        ${dnlState.showFr ? `<div style="margin-top:8px; font-size:0.88rem; font-weight:700; color:#4338ca; border-top:1px dashed #cbd5e1; padding-top:6px;">🇫🇷 ${escapeHtml(q.fr)}</div>` : ''}
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:8px;">
        ${q.shuffledOpts.map((opt, i) => {
          let bg = '#ffffff', bd = '#cbd5e1', col = '#0f172a';
          if (dnlState.answered !== null) {
            if (i === q.okIdx) { bg = '#dcfce7'; bd = '#16a34a'; col = '#14532d'; }
            else if (i === dnlState.answered) { bg = '#fee2e2'; bd = '#dc2626'; col = '#991b1b'; }
          }
          return `<button type="button" ${dnlState.answered !== null ? 'disabled' : ''} onclick="answerDnlQuiz(${i})" style="padding:12px; border:2px solid ${bd}; background:${bg}; color:${col}; border-radius:11px; font-size:0.98rem; font-weight:800; cursor:pointer; font-family:inherit;">${escapeHtml(opt)}</button>`;
        }).join('')}
      </div>

      ${dnlState.answered !== null ? `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:${dnlState.answered === q.okIdx ? '#f0fdf4' : '#fef2f2'}; border-radius:10px; padding:10px 14px;">
          <strong style="color:${dnlState.answered === q.okIdx ? '#15803d' : '#991b1b'};">
            ${dnlState.answered === q.okIdx ? '✅ Correct! Great job!' : `❌ Not quite — Correct answer: ${escapeHtml(q.shuffledOpts[q.okIdx])}`}
          </strong>
          <button type="button" class="btn btn-primary" onclick="nextDnlQuestion()">${dnlState.idx < dnlState.questions.length - 1 ? 'Next question →' : 'See results 🏆'}</button>
        </div>` : ''}
    </div>`;
}


function printDnlLexiconPdf() {
  const bank = (typeof GLOSSARY_4E !== 'undefined' && Array.isArray(GLOSSARY_4E)) ? GLOSSARY_4E : [];
  const list = dnlState.lexChFilter === 'all' ? bank : bank.filter(it => it.ch === dnlState.lexChFilter);
  const chObj = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS.find(c => c.id === dnlState.lexChFilter) : null;
  const subTitle = chObj ? `${chObj.tag} — ${chObj.title}` : `Programme complet 4e (${list.length} mots)`;
  const css = `
    @page { size: A4 portrait; margin: 11mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; }
    .lx-hdr { display: flex; justify-content: space-between; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 10px; }
    .lx-hdr h1 { margin: 0; font-size: 13.5pt; color: #1e3a8a; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; vertical-align: top; }
    th { background: #eef2ff; color: #1e1b4b; font-size: 8.5pt; }
    .en-col { font-weight: 800; color: #1d4ed8; }
  `;
  const body = `
    <div class="lx-hdr"><h1>🇬🇧 Fiche Lexique Mathématique FR / EN (DNL 4<sup>e</sup>)</h1><span>${escapeHtml(subTitle)}</span></div>
    <table>
      <thead><tr><th style="width:18%;">🇫🇷 Français</th><th style="width:22%;">🇬🇧 English</th><th>Définition &amp; Exemple</th></tr></thead>
      <tbody>
        ${list.map(it => `<tr><td><strong>${escapeHtml(it.term)}</strong></td><td class="en-col">${escapeHtml(it.en)}</td><td>${escapeHtml(it.def)} <em>(Ex : ${escapeHtml(it.ex)})</em></td></tr>`).join('')}
      </tbody>
    </table>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Lexique Maths FR/EN 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 3. 🧩 GÉNÉRATEUR DE « DOMINOS MATHÉMATIQUES » (12 / 16 PIÈCES • PDF 1 A4)
 * ========================================================================== */
const DOMINO_BANKS = {
  relatifs: {
    label: '± Nombres relatifs',
    pairs: [
      ['−7 + 12', '5'], ['−4 − 9', '−13'], ['−3 × (−6)', '18'], ['−24 ÷ 4', '−6'],
      ['5 − (−4)', '9'], ['(−4)²', '16'], ['−4²', '−16'], ['−2 + 3 × (−4)', '−14'],
      ['−15 + 8', '−7'], ['(−2)³', '−8'], ['−30 ÷ (−5)', '6'], ['10 − 18', '−8b'],
      ['−1 − 11', '−12'], ['7 × (−3)', '−21'], ['−9 − (−9)', '0'], ['(−5)² − 1', '24']
    ].map(([q, a]) => [q, a.replace('b', '')])
  },
  fractions: {
    label: '🍰 Fractions',
    pairs: [
      ['1/2 + 1/4', '3/4'], ['1 − 2/5', '3/5'], ['2/3 × 3/5', '2/5'], ['1/2 ÷ 1/4', '2'],
      ['3/4 × 8', '6'], ['5/6 − 1/3', '1/2'], ['Inverse de 3/7', '7/3'], ['3/5 de 25', '15'],
      ['1/3 + 1/6', '1/2b'], ['4/5 × 10', '8'], ['2/7 + 3/7', '5/7'], ['9/12 simplifiée', '3/4b'],
      ['1/5 de 45', '9'], ['2 ÷ 1/3', '6b'], ['7/8 − 3/8', '1/2c'], ['3/2 × 4/9', '2/3']
    ].map(([q, a]) => [q, a.replace(/[bc]$/, '')])
  },
  litteral: {
    label: '🔤 Calcul littéral',
    pairs: [
      ['3x + 5x', '8x'], ['3(x + 4)', '3x + 12'], ['−2(x − 5)', '−2x + 10'], ['4x × 2x', '8x²'],
      ['6x + 6', '6(x + 1)'], ['7x − 9x', '−2x'], ['x(x + 3)', 'x² + 3x'], ['5x + 2 − 2x', '3x + 2'],
      ['2(3x − 1)', '6x − 2'], ['−(x + 7)', '−x − 7'], ['3x × (−4)', '−12x'], ['10x − 4x', '6x'],
      ['5(2x + 3)', '10x + 15'], ['x + x + x', '3x'], ['4(x − 2) + 8', '4x'], ['9x² − 5x²', '4x²']
    ]
  },
  equations: {
    label: '⚖️ Équations',
    pairs: [
      ['3x = 18', 'x = 6'], ['x + 7 = 12', 'x = 5'], ['2x + 1 = 9', 'x = 4'], ['5x − 3 = 12', 'x = 3'],
      ['4x = −28', 'x = −7'], ['x − 4 = 11', 'x = 15'], ['3x + 2 = 2x + 9', 'x = 7'], ['2x = 1', 'x = 0,5'],
      ['6x = 48', 'x = 8'], ['x + 13 = 10', 'x = −3'], ['4x − 1 = 35', 'x = 9'], ['7x = 0', 'x = 0'],
      ['x/2 = 6', 'x = 12'], ['3x − 4 = 2x + 6', 'x = 10'], ['−2x = 14', 'x = −7b'], ['5x + 5 = 60', 'x = 11']
    ].map(([q, a]) => [q, a.replace('b', '')])
  },
  puissances: {
    label: '🔟 Puissances & Carrés',
    pairs: [
      ['10³ × 10²', '10⁵'], ['10⁶ ÷ 10²', '10⁴'], ['(10²)³', '10⁶'], ['10⁰', '1'],
      ['2⁴', '16'], ['√144', '12'], ['10⁻²', '0,01'], ['3³', '27'],
      ['11²', '121'], ['√81', '9'], ['2⁵', '32'], ['10⁻¹', '0,1'],
      ['15²', '225'], ['√169', '13'], ['10⁵ ÷ 10⁵', '10⁰'], ['5³', '125']
    ]
  },
  pourcentages: {
    label: '🏷️ Pourcentages & Coeff.',
    pairs: [
      ['+20 %', '× 1,2'], ['−20 %', '× 0,8'], ['+50 %', '× 1,5'], ['−25 %', '× 0,75'],
      ['+5 %', '× 1,05'], ['−10 %', '× 0,9'], ['25 % de 80', '20'], ['10 % de 350', '35'],
      ['+100 %', '× 2'], ['−50 %', '× 0,5'], ['50 % de 90', '45'], ['+15 %', '× 1,15'],
      ['−30 %', '× 0,7'], ['20 % de 60', '12'], ['+1 %', '× 1,01'], ['−5 %', '× 0,95']
    ]
  }
};

const dominoState = {
  theme: 'relatifs',
  count: 12, // 12 | 16
  chain: []  // [{ idx, left, right }]
};

function buildDominoChain() {
  const bank = DOMINO_BANKS[dominoState.theme] || DOMINO_BANKS.relatifs;
  const n = dominoState.count === 16 ? 16 : 12;
  // Filtrer réponses uniques pour éviter toute ambiguïté dans la boucle !
  const picked = [], usedAns = new Set();
  for (const p of shuffle([...bank.pairs])) {
    if (!usedAns.has(p[1])) { picked.push(p); usedAns.add(p[1]); }
    if (picked.length >= n) break;
  }
  // Chaîne fermée : domino i porte [réponse de (i-1), question de i]
  dominoState.chain = picked.map((p, i) => ({
    idx: i + 1,
    left: picked[(i - 1 + picked.length) % picked.length][1],
    right: p[0],
    nextAns: p[1]
  }));
}

function openDominoModal() {
  buildDominoChain();
  renderDominoModal();
  const m = document.getElementById('dominoModal');
  if (m) m.classList.add('open');
}
function closeDominoModal() {
  const m = document.getElementById('dominoModal');
  if (m) m.classList.remove('open');
}

function renderDominoModal() {
  const body = document.getElementById('dominoModalBody');
  if (!body) return;
  body.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <select class="hub-select" onchange="dominoState.theme=this.value; buildDominoChain(); renderDominoModal();">
          ${Object.entries(DOMINO_BANKS).map(([k, v]) => `<option value="${k}" ${dominoState.theme === k ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
        <select class="hub-select" onchange="dominoState.count=Number(this.value); buildDominoChain(); renderDominoModal();">
          <option value="12" ${dominoState.count === 12 ? 'selected' : ''}>12 dominos (boucle rapide)</option>
          <option value="16" ${dominoState.count === 16 ? 'selected' : ''}>16 dominos (boucle complète)</option>
        </select>
        <button type="button" class="btn btn-secondary" onclick="buildDominoChain(); renderDominoModal();">🎲 Régénérer</button>
      </div>
      <button type="button" class="btn btn-primary" onclick="printDominoPdf()">🖨️ Imprimer (1 page A4 à découper + Corrigé)</button>
    </div>
    <div style="font-size:0.8rem; font-weight:700; color:#475569;">
      Aperçu de la chaîne fermée dans l’ordre corrigé (${dominoState.chain.length} dominos — ils sont mélangés automatiquement sur la planche élève) :
    </div>
    <div class="dom-preview-grid">
      ${dominoState.chain.map(d => `
        <div class="dom-tile">
          <div class="dom-half left"><span class="dom-num">#${d.idx}</span>${escapeHtml(d.left)}</div>
          <div class="dom-half right">${escapeHtml(d.right)}</div>
        </div>`).join('')}
    </div>`;
}

function printDominoPdf() {
  if (!dominoState.chain.length) buildDominoChain();
  const bank = DOMINO_BANKS[dominoState.theme] || DOMINO_BANKS.relatifs;
  const shuffled = shuffle([...dominoState.chain]);
  const css = `
    @page { size: A4 portrait; margin: 9mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .dm-page { page-break-after: always; }
    .dm-hdr { display: flex; justify-content: space-between; border-bottom: 2px solid #1e3a8a; padding-bottom: 4px; margin-bottom: 7px; }
    .dm-hdr h1 { margin: 0; font-size: 13pt; color: #1e3a8a; }
    .dm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5mm; margin-top: 6mm; }
    .dm-card { display: grid; grid-template-columns: 1fr 1fr; border: 1.8px dashed #1e293b; border-radius: 7px; min-height: 27mm; background: #fff; }
    .dm-l { border-right: 2px solid #1e293b; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 11pt; color: #15803d; padding: 4px; text-align: center; }
    .dm-r { display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 10.5pt; color: #1e3a8a; padding: 4px; text-align: center; }
    .dm-corr-list { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-size: 9pt; margin-top: 8px; }
    .dm-corr-it { border: 1px solid #cbd5e1; border-left: 3.5px solid #16a34a; border-radius: 5px; padding: 5px 8px; background: #f0fdf4; }
  `;
  const body = `
    <div class="dm-page">
      <div class="dm-hdr"><h1>🧩 Dominos Mathématiques 4<sup>e</sup> — ${escapeHtml(bank.label)} (${shuffled.length} pièces)</h1><span>✂ À découper par îlot</span></div>
      <div style="font-size:8.5pt; color:#475569;">Découpe tous les dominos puis forme une <strong>grande boucle fermée</strong> en collant chaque calcul (droite, bleu) face à son résultat (gauche, vert) !</div>
      <div class="dm-grid">
        ${shuffled.map(d => `<div class="dm-card"><div class="dm-l">${escapeHtml(d.left)}</div><div class="dm-r">${escapeHtml(d.right)}</div></div>`).join('')}
      </div>
    </div>
    <div>
      <div class="dm-hdr"><h1 style="color:#065f46;">✅ CORRIGÉ — Ordre de la boucle (${escapeHtml(bank.label)})</h1><span>${dominoState.chain.length} dominos</span></div>
      <div class="dm-corr-list">
        ${dominoState.chain.map(d => `<div class="dm-corr-it"><strong>#${d.idx}</strong> [ <b>${escapeHtml(d.left)}</b> | ${escapeHtml(d.right)} ] ➔ <em>${escapeHtml(d.nextAns)}</em></div>`).join('')}
      </div>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Dominos Maths 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 4. 💡 RITUEL « ÉNIGME DE LA SEMAINE » (36 ÉNIGMES — TBI, AFFICHE A4 & ÉLÈVES)
 * ========================================================================== */
const WEEKLY_RIDDLES_4E = [
  { w:1, title:'L’escargot du puits', text:'Un escargot au fond d’un puits de 10 m monte de 3 m chaque jour et glisse de 2 m chaque nuit. Au bout de combien de jours atteint-il le sommet ?', hint:'Le dernier jour, dès qu’il atteint 10 m, il sort sans glisser la nuit !', ans:['8','8 jours'], sol:'Après 7 jours et 7 nuits il est à 7 m. Le 8e jour il monte de 3 m et atteint 10 m → 8 jours !' },
  { w:2, title:'Les nénuphars du bassin', text:'Un nénuphar double de surface chaque jour. Il recouvre tout le bassin en 24 jours. En combien de jours recouvrait-il exactement la moitié du bassin ?', hint:'Ne divise pas 24 par 2 ! Pense à ce qu’il se passe la veille du 24e jour.', ans:['23','23 jours'], sol:'Puisqu’il double chaque jour, il couvrait la moitié du bassin la veille du 24e jour, soit au bout de 23 jours !' },
  { w:3, title:'La balle et la raquette', text:'Une raquette et une balle coûtent ensemble 11 €. La raquette coûte 10 € de plus que la balle. Combien coûte la balle (en €) ?', hint:'Si la balle coûtait 1 €, la raquette coûterait 11 € (total 12 € ≠ 11 €) ! Pose x + (x + 10) = 11.', ans:['0,5','0.5','0,50','0.50','50 centimes'], sol:'2x + 10 = 11 ⇒ 2x = 1 ⇒ x = 0,50 € (balle = 0,50 € et raquette = 10,50 €).' },
  { w:4, title:'Les poignées de main', text:'6 élèves d’un îlot se serrent tous la main exactement une fois chacun. Combien de poignées de main sont échangées au total ?', hint:'Le 1er serre 5 mains, le 2e en serre 4 nouvelles, le 3e en serre 3...', ans:['15'], sol:'5 + 4 + 3 + 2 + 1 = 15 poignées de main (ou 6 × 5 ÷ 2 = 15).' },
  { w:5, title:'Les âges du père et du fils', text:'Aujourd’hui un père a 38 ans et son fils a 12 ans. Dans combien d’années le père aura-t-il exactement le double de l’âge de son fils ?', hint:'Pose l’équation : 38 + x = 2(12 + x).', ans:['14','14 ans'], sol:'38 + x = 24 + 2x ⇒ x = 14 ans (ils auront 52 ans et 26 ans).' },
  { w:6, title:'Le code du cadenas', text:'Je suis un nombre entier de 3 chiffres. Mon chiffre des centaines est le double de celui des unités. La somme de mes 3 chiffres vaut 14 et celui des dizaines est 5. Qui suis-je ?', hint:'Centaines + Unités = 14 − 5 = 9, et Centaines = 2 × Unités.', ans:['653'], sol:'Unités = 3, Centaines = 6, Dizaines = 5 → le nombre est 653.' },
  { w:7, title:'Les 3 interrupteurs', text:'Un cycliste parcourt 60 km à 20 km/h à l’aller puis revient sur les mêmes 60 km à 30 km/h. Quelle est sa vitesse moyenne sur l’aller-retour (en km/h) ?', hint:'Attention, ce n’est PAS 25 km/h ! Calcule la distance totale (120 km) et le temps total (t1 + t2).', ans:['24','24 km/h'], sol:'Aller = 60÷20 = 3 h ; Retour = 60÷30 = 2 h. Total = 120 km en 5 h → 120 ÷ 5 = 24 km/h.' },
  { w:8, title:'La tablette de chocolat', text:'Une tablette a 4 × 6 = 24 carrés. Quel est le nombre MINIMUM de cassures droites pour séparer les 24 carrés un par un (sans empiler les morceaux) ?', hint:'Chaque cassure augmente le nombre de morceaux de exactement +1.', ans:['23'], sol:'On passe de 1 morceau à 24 morceaux : il faut exactement 24 − 1 = 23 cassures !' },
  { w:9, title:'Le nombre mystère', text:'Je pense à un nombre. Je le multiplie par 3, j’ajoute 7, je trouve 28. Quel était mon nombre de départ ?', hint:'Remonte le programme à l’envers : − 7 puis ÷ 3.', ans:['7'], sol:'(28 − 7) ÷ 3 = 21 ÷ 3 = 7.' },
  { w:10, title:'Les poules et les lapins', text:'Dans une cour il y a des poules et des lapins. On compte 10 têtes et 28 pattes. Combien y a-t-il de lapins ?', hint:'Si tous étaient des poules il y aurait 20 pattes. Chaque lapin rajoute 2 pattes !', ans:['4','4 lapins'], sol:'28 − 20 = 8 pattes en plus → 8 ÷ 2 = 4 lapins (et 6 poules : 4×4 + 6×2 = 28 ✓).' },
  { w:11, title:'Le carré découpé', text:'Un carré a un périmètre de 36 cm. Quelle est son aire (en cm²) ?', hint:'Trouve d’abord la longueur d’un côté (÷ 4), puis élève au carré.', ans:['81','81 cm²'], sol:'Côté = 36 ÷ 4 = 9 cm → Aire = 9² = 81 cm².' },
  { w:12, title:'Le livre des pages', text:'Un livre est numéroté à partir de la page 1. Pour écrire tous les numéros de pages, on a utilisé 35 chiffres. Combien de pages a ce livre ?', hint:'Les pages 1 à 9 utilisent 9 chiffres. Il reste 26 chiffres pour des nombres à 2 chiffres !', ans:['22','22 pages'], sol:'9 pages (1 chiffre) + 26÷2 = 13 pages (2 chiffres) → 9 + 13 = 22 pages.' },
  { w:13, title:'Les 3 frères', text:'Trois entiers consécutifs ont une somme égale à 54. Quel est le plus grand des trois ?', hint:'Pose (n − 1) + n + (n + 1) = 3n = 54.', ans:['19'], sol:'54 ÷ 3 = 18 → les nombres sont 17, 18 et 19. Le plus grand est 19.' },
  { w:14, title:'La ficelle coupée', text:'On plie une ficelle en deux, puis encore en deux, puis on donne 1 coup de ciseaux bien au milieu. Combien de morceaux obtient-on ?', hint:'Dessine la ficelle en accordéon (4 brins) et coupe au milieu !', ans:['5','5 morceaux'], sol:'On obtient 5 morceaux (2 petits bouts aux extrémités + 3 grands morceaux pliés).' },
  { w:15, title:'L’horloge en retard', text:'Il est 14 h 35. Quelle heure sera-t-il dans 200 minutes ? (format ex : 17h55)', hint:'200 min = 3 × 60 + 20 = 3 h 20 min.', ans:['17h55','17 h 55','17:55'], sol:'14 h 35 + 3 h 20 = 17 h 55.' },
  { w:16, title:'La pyramide de cubes', text:'Un cube de 3×3×3 est entièrement peint en rouge puis découpé en 27 petits cubes de 1×1×1. Combien de petits cubes n’ont AUCUNE face peinte ?', hint:'Seuls les cubes strictement à l’intérieur ne touchent aucune face extérieure.', ans:['1'], sol:'Un seul petit cube (celui tout au centre du 3×3×3) n’a aucune face peinte !' },
  { w:17, title:'Le piège des soldes', text:'Un jeu vidéo à 60 € augmente de +20 %, puis baisse de −20 %. Quel est son prix final (en €) ?', hint:'Calcule 60 × 1,20 × 0,80.', ans:['57,6','57.6','57,60','57.60'], sol:'60 × 1,2 = 72 € puis 72 × 0,8 = 57,60 € (et non 60 € !).' },
  { w:18, title:'La suite logique', text:'Trouve le nombre suivant dans la suite : 2 ; 6 ; 12 ; 20 ; 30 ; 42 ; …', hint:'Regarde les écarts : +4, +6, +8, +10, +12…', ans:['56'], sol:'Écart suivant = +14 → 42 + 14 = 56 (c’est aussi 7 × 8).' },
  { w:19, title:'Le partage de la pizza', text:'Léo mange 1/3 de la pizza, Maya mange la moitié de ce qui RESTE. Quelle fraction de la pizza reste-t-il à la fin ? (ex: 1/4)', hint:'Après Léo il reste 2/3 ; la moitié de 2/3 vaut 1/3.', ans:['1/3'], sol:'Reste = 2/3 ; Maya prend 1/3 → il reste 1/3 de la pizza.' },
  { w:20, title:'Le digicode premier', text:'Le code à 2 chiffres est le plus grand nombre premier inférieur à 50. Quel est-il ?', hint:'Teste 49 (=7×7), 48 (pair), 47…', ans:['47'], sol:'47 n’est divisible ni par 2, ni par 3, ni par 5 → c’est 47.' },
  { w:21, title:'La balance en équilibre', text:'Sur une balance : 3 billes + 10 g équilibrent 1 bille + 42 g. Combien pèse 1 bille (en g) ?', hint:'Retire 1 bille et 10 g de chaque côté : 2 billes = 32 g.', ans:['16','16 g'], sol:'3x + 10 = x + 42 ⇒ 2x = 32 ⇒ x = 16 g.' },
  { w:22, title:'Le rectangle doublé', text:'Un rectangle a une aire de 15 cm². Si on double sa longueur ET sa largeur, quelle est sa nouvelle aire (en cm²) ?', hint:'Agrandissement de rapport k = 2 → aire multipliée par k² !', ans:['60','60 cm²'], sol:'15 × 2² = 15 × 4 = 60 cm².' },
  { w:23, title:'Les marches de l’escalier', text:'Je suis sur la marche du milieu d’un escalier. Je monte 4 marches, je descends 6 marches, puis je monte 7 marches et j’arrive tout en haut. Combien l’escalier a-t-il de marches ?', hint:'Par rapport au milieu : +4 − 6 + 7 = +5 marches au-dessus du milieu.', ans:['11','11 marches'], sol:'5 marches au-dessus + 1 milieu + 5 en dessous = 11 marches !' },
  { w:24, title:'La diagonale du stade', text:'Un terrain rectangulaire mesure 80 m sur 60 m. Quelle distance économise-t-on en coupant par la diagonale au lieu de longer deux côtés (en m) ?', hint:'Calcule la diagonale avec Pythagore (6-8-10 × 10 = 100 m), puis compare à 80 + 60.', ans:['40','40 m'], sol:'Diagonale = √(80²+60²) = 100 m. Contour = 140 m → économie = 40 m.' },
  { w:25, title:'Les puissances cachées', text:'Quel est le chiffre des unités de 2¹⁰ ?', hint:'Calcule 2¹=2, 2²=4, 2³=8, 2⁴=16… ou directement 2¹⁰ = 1 024.', ans:['4'], sol:'2¹⁰ = 1 024 → son chiffre des unités est 4.' },
  { w:26, title:'Le train et le tunnel', text:'Un train de 200 m de long roule à 20 m/s et traverse un tunnel de 600 m. Combien de secondes s’écoulent entre l’entrée de la locomotive et la sortie du dernier wagon ?', hint:'La locomotive doit parcourir 600 m + les 200 m du train !', ans:['40','40 s'], sol:'Distance totale = 600 + 200 = 800 m → 800 ÷ 20 = 40 secondes.' },
  { w:27, title:'La moyenne visée', text:'Après 3 contrôles, Inès a 12 de moyenne. Quelle note doit-elle avoir au 4e contrôle pour passer à 14 de moyenne ?', hint:'Pour 14 de moyenne sur 4 notes, il faut un total de 4 × 14 = 56 points.', ans:['20','20/20'], sol:'Actuellement 3 × 12 = 36 pts. Il faut 56 pts → 56 − 36 = 20/20 !' },
  { w:28, title:'Le flacon magique', text:'Un cube a un volume de 8 cm³. Si on triple la longueur de ses arêtes, quel sera son nouveau volume (en cm³) ?', hint:'Volume multiplié par k³ = 3³ = 27.', ans:['216','216 cm³'], sol:'8 × 3³ = 8 × 27 = 216 cm³.' },
  { w:29, title:'Les chaussettes dans le noir', text:'Dans un tiroir dans le noir, il y a 6 chaussettes bleues et 6 chaussettes rouges. Combien dois-tu en prendre au MINIMUM pour être 100 % sûr d’avoir une paire de la même couleur ?', hint:'Pense au pire cas : tu tires 1 bleue puis 1 rouge…', ans:['3'], sol:'Avec 3 chaussettes, tu as forcément au moins 2 bleues ou 2 rouges (principe des tiroirs) !' },
  { w:30, title:'Le produit mystère', text:'Deux nombres entiers positifs ont une somme égale à 13 et un produit égal à 36. Quel est le plus grand des deux ?', hint:'Cherche deux diviseurs de 36 dont la somme vaut 13 (1×36, 2×18, 3×12, 4×9…).', ans:['9'], sol:'4 + 9 = 13 et 4 × 9 = 36 → le plus grand est 9.' },
  { w:31, title:'La somme de Gauss', text:'Combien vaut la somme de tous les entiers de 1 à 20 : 1 + 2 + 3 + … + 20 ?', hint:'Regroupe par paires : (1+20) + (2+19) + … il y a 10 paires de 21 !', ans:['210'], sol:'10 paires × 21 = 210 (formule n(n+1)/2).' },
  { w:32, title:'Le nombre inversé', text:'Un nombre de 2 chiffres a une somme de chiffres égale à 9. Si on inverse ses deux chiffres, il augmente de 27. Quel est ce nombre ?', hint:'Teste 18→81 (+63), 27→72 (+45), 36→63 (+27) !', ans:['36'], sol:'3 + 6 = 9 et 63 − 36 = 27 → le nombre est 36.' },
  { w:33, title:'Les deux dés', text:'On lance deux dés classiques à 6 faces et on additionne les points. Quelle est la somme la PLUS probable ?', hint:'Il y a 6 façons d’obtenir 7 (1+6, 2+5, 3+4, 4+3, 5+2, 6+1).', ans:['7'], sol:'La somme 7 a 6 issues sur 36 (probabilité 1/6), plus que toute autre somme.' },
  { w:34, title:'L’arbre généalogique', text:'Combien d’arrière-arrière-grands-parents (4 générations au-dessus de toi) possède une personne au maximum ?', hint:'2 parents, 4 grands-parents, 8 arrière-grands-parents… c’est 2⁴ !', ans:['16'], sol:'2⁴ = 16 arrière-arrière-grands-parents.' },
  { w:35, title:'Le bassin aux deux robinets', text:'Un robinet remplit un bassin en 3 heures. Un second robinet le remplit en 6 heures. En combien d’heures les deux robinets ouverts ensemble le remplissent-ils ?', hint:'En 1 heure, le 1er remplit 1/3 et le 2e remplit 1/6 : 1/3 + 1/6 = 1/2 !', ans:['2','2 heures','2h'], sol:'Ensemble ils remplissent 1/3 + 1/6 = 3/6 = 1/2 du bassin par heure → 2 heures au total.' },
  { w:36, title:'Le défi final 4e', text:'Quel est le seul nombre entier dont le carré augmenté de lui-même vaut 72 (avec n > 0) ?', hint:'Résous n² + n = n(n + 1) = 72 : deux entiers consécutifs dont le produit vaut 72 !', ans:['8'], sol:'8 × 9 = 72 (8² + 8 = 64 + 8 = 72) → le nombre est 8 !' }
];

const ENIGMA_STORAGE_KEY = 'ph_maths4e_enigmes_v1';

function getCurrentSchoolWeekIndex() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diffDays = Math.floor((now - start) / 86400000);
  const isoWeek = Math.floor(diffDays / 7);
  return isoWeek % WEEKLY_RIDDLES_4E.length;
}

function loadSolvedEnigmas() {
  try {
    const raw = localStorage.getItem(ENIGMA_STORAGE_KEY);
    if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') return p; }
  } catch (e) {}
  return {};
}
function saveSolvedEnigmas(map) {
  try { localStorage.setItem(ENIGMA_STORAGE_KEY, JSON.stringify(map || {})); } catch (e) {}
}

const enigmaState = {
  idx: getCurrentSchoolWeekIndex(),
  showHint: false,
  showSol: false,
  feedback: '',
  valCode: ''
};

function openEnigmaModal() {
  enigmaState.showHint = false;
  enigmaState.showSol = false;
  renderEnigmaTbiModal();
  const m = document.getElementById('enigmaModal');
  if (m) m.classList.add('open');
}
function closeEnigmaModal() {
  const m = document.getElementById('enigmaModal');
  if (m) m.classList.remove('open');
}

function renderEnigmaTbiModal() {
  const body = document.getElementById('enigmaModalBody');
  if (!body) return;
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  body.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
      <select class="hub-select" style="flex:1; min-width:240px;" onchange="enigmaState.idx=Number(this.value); enigmaState.showHint=false; enigmaState.showSol=false; renderEnigmaTbiModal();">
        ${WEEKLY_RIDDLES_4E.map((it, i) => `<option value="${i}" ${i === enigmaState.idx ? 'selected' : ''}>Semaine #${it.w} — ${escapeHtml(it.title)}</option>`).join('')}
      </select>
      <button type="button" class="btn btn-primary" onclick="printEnigmaPosterPdf()">🖨️ Imprimer Affiche A4 (Porte de classe)</button>
    </div>

    <div style="background:linear-gradient(135deg,#fffbeb,#eef2ff); border:2.5px solid #f59e0b; border-radius:18px; padding:22px; display:flex; flex-direction:column; gap:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill" style="background:#fef3c7; color:#92400e; border-color:#fcd34d;">💡 Énigme de la semaine #${r.w} / 36</span>
        <strong style="font-size:1.25rem; color:#1e1b4b;">${escapeHtml(r.title)}</strong>
      </div>
      <div style="font-size:1.18rem; font-weight:800; color:#0f172a; line-height:1.55; background:#ffffff; border-radius:12px; padding:16px 18px; border:1.5px solid #cbd5e1;">
        ${escapeHtml(r.text)}
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" onclick="enigmaState.showHint=!enigmaState.showHint; renderEnigmaTbiModal();">${enigmaState.showHint ? '🙈 Masquer indice' : '💡 Afficher l’indice'}</button>
        <button type="button" class="btn btn-success" onclick="enigmaState.showSol=!enigmaState.showSol; renderEnigmaTbiModal();">${enigmaState.showSol ? '🙈 Masquer réponse' : '✅ Révéler la solution'}</button>
      </div>
      ${enigmaState.showHint ? `<div style="background:#fef9c3; border-left:4px solid #eab308; padding:10px 14px; border-radius:8px; font-weight:700; color:#713f12;">💡 <strong>Indice :</strong> ${escapeHtml(r.hint)}</div>` : ''}
      ${enigmaState.showSol ? `<div style="background:#dcfce7; border-left:4px solid #16a34a; padding:10px 14px; border-radius:8px; font-weight:800; color:#14532d;">✅ <strong>Solution :</strong> ${escapeHtml(r.sol)}</div>` : ''}
    </div>`;
}

function printEnigmaPosterPdf() {
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  let qrHtml = '';
  if (typeof window.generateQrSvg === 'function') {
    let url = 'eleves.html';
    try { url = new URL('eleves.html', window.location.href).href; } catch (e) {}
    const svg = window.generateQrSvg(url, 110);
    if (svg) qrHtml = `<div style="display:inline-block; background:#fff; border:2px solid #cbd5e1; border-radius:12px; padding:8px;">${svg}<div style="font-size:8.5pt; font-weight:800; color:#1e3a8a; margin-top:4px;">Réponds sur le Portail Élèves !</div></div>`;
  }
  const css = `
    @page { size: A4 portrait; margin: 14mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .ep-frame { border: 5px solid #1e3a8a; border-radius: 18px; padding: 22px 26px; min-height: 245mm; display: flex; flex-direction: column; justify-content: space-between; text-align: center; }
    .ep-badge { display: inline-block; background: #f59e0b; color: #0f172a; font-weight: 900; font-size: 14pt; padding: 6px 20px; border-radius: 999px; margin-bottom: 12px; }
    .ep-title { font-size: 26pt; font-weight: 900; color: #1e1b4b; margin: 10px 0 18px 0; }
    .ep-box { background: #f8fafc; border: 3px dashed #4f46e5; border-radius: 16px; padding: 24px; font-size: 18pt; font-weight: 700; line-height: 1.55; color: #0f172a; }
  `;
  const body = `
    <div class="ep-frame">
      <div>
        <div style="font-size:11pt; font-weight:800; color:#475569; margin-bottom:10px;">COLLÈGE PAUL HERMANN • MATHÉMATIQUES 4<sup>e</sup></div>
        <div class="ep-badge">💡 ÉNIGME DE LA SEMAINE #${r.w}</div>
        <div class="ep-title">${escapeHtml(r.title)}</div>
        <div class="ep-box">${escapeHtml(r.text)}</div>
      </div>
      <div style="margin-top:16px;">
        ${qrHtml}
        <p style="font-size:12pt; font-weight:800; color:#1e3a8a; margin-top:12px;">🏆 Sauras-tu trouver la réponse avant vendredi ? Dépose ta réponse ou tente le défi en ligne (+35 XP) !</p>
      </div>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Affiche Énigme #${r.w}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

function submitStudentEnigmaAnswer() {
  const inp = document.getElementById('stuEnigmaInput');
  const raw = (inp ? inp.value : '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/€|euros?/g, '').trim();
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  const ok = r.ans.some(a => {
    const na = a.toLowerCase().replace(/\s+/g, ' ').trim();
    return raw === na || raw.replace(',', '.') === na.replace(',', '.');
  });
  if (ok) {
    const solvedMap = loadSolvedEnigmas();
    solvedMap[r.w] = true;
    saveSolvedEnigmas(solvedMap);
    if (typeof saveLocalExStats === 'function') saveLocalExStats('ex_enigme_semaine', 35, 100);
    if (typeof buildAutoValidationCode === 'function') enigmaState.valCode = buildAutoValidationCode(1, 1, 'ENI');
    if (typeof renderPassportBar === 'function') renderPassportBar();
    enigmaState.feedback = `<div class="sg-fb ok">🎉 BRAVO ! Bonne réponse (+35 XP) ! ${escapeHtml(r.sol)}</div>`;
    if (typeof stuGameBeep === 'function') stuGameBeep(940, 0.16);
  } else {
    enigmaState.feedback = `<div class="sg-fb err">❌ Ce n’est pas encore ça ! Réessaie ou clique sur <strong>💡 Indice</strong>.</div>`;
    if (typeof stuGameBeep === 'function') stuGameBeep(240, 0.12);
  }
  if (typeof renderDefisPanel === 'function') renderDefisPanel();
}

function copyStuEnigmaCode() {
  if (!enigmaState.valCode) return;
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  const txt = `💡 Énigme de la semaine #${r.w} (${r.title}) réussie — Code : ${enigmaState.valCode}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById('btnCopyEniCode');
  if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
}

function renderStudentEnigmaHtml() {
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  const solvedMap = loadSolvedEnigmas();
  const isSolved = !!solvedMap[r.w];
  const solvedCount = Object.keys(solvedMap).length;

  return `
    <div class="boss-card" style="gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <strong style="font-size:1rem; color:#1e1b4b;">💡 Énigme de la Semaine (${solvedCount} / 36 résolues)</strong>
          <select class="auto-select" onchange="enigmaState.idx=Number(this.value); enigmaState.showHint=false; enigmaState.feedback=''; enigmaState.valCode=''; renderDefisPanel();">
            ${WEEKLY_RIDDLES_4E.map((it, i) => `<option value="${i}" ${i === enigmaState.idx ? 'selected' : ''}>${solvedMap[it.w] ? '✅ ' : ''}Semaine #${it.w} — ${escapeHtml(it.title)}</option>`).join('')}
          </select>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="enigmaState.showHint=!enigmaState.showHint; renderDefisPanel();">💡 Indice</button>
      </div>

      <div style="background:linear-gradient(135deg,#fffbeb,#eef2ff); border:2px solid #f59e0b; border-radius:14px; padding:16px; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:1.06rem; font-weight:900; color:#1e1b4b;">#${r.w} — ${escapeHtml(r.title)} ${isSolved ? '✅' : ''}</div>
        <div style="font-size:0.98rem; font-weight:700; color:#0f172a; line-height:1.5; background:#ffffff; border-radius:10px; padding:12px 14px; border:1px solid #cbd5e1;">${escapeHtml(r.text)}</div>
        ${enigmaState.showHint ? `<div style="background:#fef9c3; border-left:4px solid #eab308; padding:8px 12px; border-radius:8px; font-size:0.84rem; font-weight:700; color:#713f12;">💡 <strong>Indice :</strong> ${escapeHtml(r.hint)}</div>` : ''}
        <div class="auto-draft-row" style="justify-content:flex-start;">
          <input type="text" id="stuEnigmaInput" class="auto-draft-input" style="max-width:240px;" placeholder="Ta réponse..." onkeydown="if(event.key==='Enter') submitStudentEnigmaAnswer();">
          <button type="button" class="btn btn-primary" onclick="submitStudentEnigmaAnswer()">✅ Vérifier (+35 XP)</button>
        </div>
        ${enigmaState.feedback}
        ${enigmaState.valCode ? `<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;"><span class="auto-code-box" style="margin:0; padding:5px 12px; font-size:0.86rem;">${escapeHtml(enigmaState.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyEniCode" onclick="copyStuEnigmaCode()">📋 Copier mon code (Pronote)</button></div>` : ''}
      </div>
    </div>`;
}

/* ==========================================================================
 * 5. 📋 MODE « COMPARATEUR DE COPIES / 2 MÉTHODES » AU TBI
 * ========================================================================== */
const compState = {
  panes: {
    A: { title: 'Copie / Méthode A', imgUrl: '', rot: 0, text: '', notes: [] },
    B: { title: 'Copie / Méthode B', imgUrl: '', rot: 0, text: '', notes: [] }
  },
  skills: { Chercher: false, Modéliser: false, Représenter: false, Raisonner: false, Calculer: false, Communiquer: false }
};

function openComparatorModal() {
  renderComparatorModal();
  const m = document.getElementById('comparatorModal');
  if (m) m.classList.add('open');
}
function closeComparatorModal() {
  const m = document.getElementById('comparatorModal');
  if (m) m.classList.remove('open');
}

function handleCompPhotoUpload(side, ev) {
  const file = ev.target.files && ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    compState.panes[side].imgUrl = String(reader.result || '');
    compState.panes[side].rot = 0;
    renderComparatorModal();
  };
  reader.readAsDataURL(file);
}

function addCompStamp(side, kind) {
  const labels = { ok: '✅ Point fort', warn: '⚠️ Erreur à corriger', tip: '💡 Astuce / Conseil' };
  const txt = prompt(`${labels[kind]} pour ${compState.panes[side].title} :`, '');
  if (!txt || !txt.trim()) return;
  compState.panes[side].notes.push({ kind, text: txt.trim() });
  renderComparatorModal();
}

function resetComparatorAll() {
  ['A', 'B'].forEach(s => {
    compState.panes[s] = { title: `Copie / Méthode ${s}`, imgUrl: '', rot: 0, text: '', notes: [] };
  });
  Object.keys(compState.skills).forEach(k => { compState.skills[k] = false; });
  renderComparatorModal();
}

function renderComparatorModal() {
  const body = document.getElementById('comparatorModalBody');
  if (!body) return;

  const renderPane = (side) => {
    const p = compState.panes[side];
    const borderCol = side === 'A' ? '#2563eb' : '#7c3aed';
    return `
      <div class="comp-pane" style="border-top:5px solid ${borderCol};">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <input type="text" class="hub-input" style="font-weight:900; font-size:0.92rem; max-width:210px; padding:4px 8px;" value="${escapeHtml(p.title)}" oninput="compState.panes['${side}'].title=this.value">
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <label class="btn btn-primary" style="padding:4px 9px; font-size:0.76rem; cursor:pointer; margin:0;">
              📷 Photo copie
              <input type="file" accept="image/*" style="display:none;" onchange="handleCompPhotoUpload('${side}', event)">
            </label>
            ${p.imgUrl ? `
              <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.76rem;" onclick="compState.panes['${side}'].rot=(compState.panes['${side}'].rot+90)%360; renderComparatorModal();" title="Pivoter 90°">🔄</button>
              <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.76rem;" onclick="compState.panes['${side}'].imgUrl=''; renderComparatorModal();" title="Retirer photo">🗑️</button>
            ` : ''}
          </div>
        </div>

        ${p.imgUrl ? `
          <div style="background:#0f172a; border-radius:10px; padding:8px; min-height:240px; max-height:360px; overflow:auto; display:flex; align-items:center; justify-content:center;">
            <img src="${p.imgUrl}" alt="${escapeHtml(p.title)}" style="max-width:100%; max-height:340px; transform:rotate(${p.rot}deg); transition:transform 0.2s ease; border-radius:6px;">
          </div>
        ` : `
          <textarea class="hub-input" rows="8" style="width:100%; font-size:0.95rem; font-weight:700; line-height:1.5; resize:vertical;" placeholder="Écris ici la méthode ${side} (ex : étapes de calcul, rédaction d'élève...) ou importe une photo de copie avec le bouton 📷 ci-dessus !" oninput="compState.panes['${side}'].text=this.value">${escapeHtml(p.text)}</textarea>
        `}

        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.75rem; background:#dcfce7; color:#14532d; border-color:#86efac;" onclick="addCompStamp('${side}','ok')">+ ✅ Point fort</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.75rem; background:#fee2e2; color:#991b1b; border-color:#fca5a5;" onclick="addCompStamp('${side}','warn')">+ ⚠️ Erreur</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.75rem; background:#fef3c7; color:#92400e; border-color:#fcd34d;" onclick="addCompStamp('${side}','tip')">+ 💡 Astuce</button>
        </div>

        ${p.notes.length ? `
          <div style="display:flex; flex-direction:column; gap:4px;">
            ${p.notes.map((n, i) => {
              const st = n.kind === 'ok' ? 'background:#f0fdf4; border-color:#22c55e; color:#14532d;'
                : (n.kind === 'warn' ? 'background:#fef2f2; border-color:#ef4444; color:#991b1b;' : 'background:#fffbeb; border-color:#f59e0b; color:#92400e;');
              const ico = n.kind === 'ok' ? '✅' : (n.kind === 'warn' ? '⚠️' : '💡');
              return `<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; border:1.2px solid; border-radius:8px; padding:5px 8px; font-size:0.8rem; font-weight:800; ${st}">
                <span>${ico} ${escapeHtml(n.text)}</span>
                <button type="button" style="border:none; background:none; cursor:pointer; font-weight:900; color:inherit;" onclick="compState.panes['${side}'].notes.splice(${i},1); renderComparatorModal();">✕</button>
              </div>`;
            }).join('')}
          </div>` : ''}
      </div>`;
  };

  body.innerHTML = `
    <div class="comp-split">
      ${renderPane('A')}
      ${renderPane('B')}
    </div>
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
        <strong style="font-size:0.8rem; color:#334155;">6 compétences travaillées :</strong>
        ${Object.entries(compState.skills).map(([k, v]) => `
          <button type="button" onclick="compState.skills['${k}']=!compState.skills['${k}']; renderComparatorModal();" style="border:1.5px solid ${v ? '#16a34a' : '#cbd5e1'}; background:${v ? '#dcfce7' : '#ffffff'}; color:${v ? '#14532d' : '#475569'}; border-radius:999px; padding:3px 10px; font-size:0.78rem; font-weight:800; cursor:pointer; font-family:inherit;">
            ${v ? '✅ ' : ''}${k}
          </button>`).join('')}
      </div>
      <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="resetComparatorAll()">↺ Effacer tout</button>
    </div>`;
}
