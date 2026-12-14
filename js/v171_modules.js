/* ==========================================================================
 * MODULES PÉDAGOGIQUES v171 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🧩 Labo Scratch & Variable pas-à-pas (Ch. 18)
 *   2. 📏 Rituel TBI « Estimation & Ordre de Grandeur »
 *   3. 📊 Générateur « Feuille de Révision Ciblée / Bilan de Compétences » (PDF)
 *   4. 📜 Accès direct Galerie Histoire des Maths (mathematiciens.html)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1. 🧩 LABO SCRATCH & VARIABLE PAS-À-PAS (CH. 18)
   * ======================================================================== */
  const scrSt = {
    xInit: 3,
    addStep: 4,
    mulStep: -2,
    repeatN: 2,
    subEnd: 5,
    stepIdx: 0 // 0..4 trace pas-à-pas
  };

  function buildScratchTrace() {
    const x0 = scrSt.xInit;
    const x1 = x0 + scrSt.addStep;
    let x2 = x1;
    for (let i = 0; i < scrSt.repeatN; i++) x2 = x2 * scrSt.mulStep;
    const x3 = x2 - scrSt.subEnd;
    return [
      { blk: `🟢 Quand drapeau vert cliqué • mettre x à ${x0}`, val: x0, note: 'Initialisation de la variable x.' },
      { blk: `🟠 ajouter ${scrSt.addStep} à x`, val: x1, note: `${x0} + ${scrSt.addStep} = ${x1}.` },
      { blk: `🟣 répéter ${scrSt.repeatN} fois : mettre x à (x × (${scrSt.mulStep}))`, val: x2, note: `Après ${scrSt.repeatN} multiplication(s) par (${scrSt.mulStep}) : x = ${x2}.` },
      { blk: `🟠 ajouter (${-scrSt.subEnd}) à x (soustraire ${scrSt.subEnd})`, val: x3, note: `${x2} − ${scrSt.subEnd} = ${x3} (valeur finale affichée).` }
    ];
  }

  function openScratchLabModal() {
    scrSt.stepIdx = 0;
    let ov = document.getElementById('scratchLabOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'scratchLabOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:382; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeScratchLabModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderScratchLabModal();
  }

  function closeScratchLabModal() {
    const ov = document.getElementById('scratchLabOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderScratchLabModal() {
    const ov = document.getElementById('scratchLabOverlay');
    if (!ov || ov.style.display === 'none') return;
    const trace = buildScratchTrace();
    const cur = trace[Math.min(scrSt.stepIdx, trace.length - 1)];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:900px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🧩 Labo Scratch &amp; Variable pas-à-pas (Ch. 18)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeScratchLabModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:center; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px; font-size:0.84rem; font-weight:800;">
          <label>Départ x : <input type="number" min="-8" max="10" value="${scrSt.xInit}" style="width:58px;" onchange="scrSet('x',this.value)"></label>
          <label>+ Ajouter : <input type="number" min="-8" max="12" value="${scrSt.addStep}" style="width:58px;" onchange="scrSet('a',this.value)"></label>
          <label>× Facteur : <input type="number" min="-5" max="5" value="${scrSt.mulStep}" style="width:58px;" onchange="scrSet('m',this.value)"></label>
          <label>Répéter : <input type="number" min="1" max="3" value="${scrSt.repeatN}" style="width:50px;" onchange="scrSet('r',this.value)"></label>
          <label>− Retirer : <input type="number" min="0" max="15" value="${scrSt.subEnd}" style="width:58px;" onchange="scrSet('s',this.value)"></label>
        </div>

        <div style="display:grid; grid-template-columns:1.25fr 0.85fr; gap:14px; align-items:start;">
          <div style="display:flex; flex-direction:column; gap:7px;">
            ${trace.map((t, i) => {
              const active = i === scrSt.stepIdx;
              const done = i < scrSt.stepIdx;
              return `
                <button type="button" onclick="scrGoto(${i})" style="text-align:left; padding:10px 13px; border-radius:12px; border:2px solid ${active ? '#2563eb' : (done ? '#16a34a' : '#cbd5e1')}; background:${active ? '#eff6ff' : (done ? '#f0fdf4' : '#ffffff')}; color:#0f172a; font-weight:800; font-size:0.88rem; cursor:pointer; font-family:inherit; display:flex; justify-content:space-between; align-items:center;">
                  <span>${esc(t.blk)}</span>
                  <span style="font-family:monospace; background:#0f172a; color:#fde047; padding:2px 8px; border-radius:7px;">x = ${t.val}</span>
                </button>`;
            }).join('')}
          </div>

          <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:16px; padding:18px; text-align:center; display:flex; flex-direction:column; gap:10px;">
            <div style="font-size:0.76rem; font-weight:900; color:#93c5fd; text-transform:uppercase;">ÉTAT DE LA VARIABLE • ÉTAPE ${scrSt.stepIdx + 1}/${trace.length}</div>
            <div style="font-family:monospace; font-size:2.4rem; font-weight:900; color:#fde047;">x = ${cur.val}</div>
            <div style="font-size:0.88rem; font-weight:700; color:#e2e8f0; background:rgba(255,255,255,0.1); padding:9px 11px; border-radius:10px;">${esc(cur.note)}</div>
            <div style="display:flex; justify-content:center; gap:8px; margin-top:4px;">
              <button type="button" class="btn btn-secondary" onclick="scrGoto(Math.max(0, scrSt.stepIdx - 1))">⬅️ Préc.</button>
              <button type="button" class="btn btn-success" onclick="scrGoto(Math.min(trace.length - 1, scrSt.stepIdx + 1))">Bloc suivant ➡️</button>
              <button type="button" class="btn btn-secondary" onclick="scrGoto(0)">↺</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 📏 RITUEL TBI « ESTIMATION & ORDRE DE GRANDEUR »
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

  const EST_ITEMS = [
    // 1. Longueurs & Distances (6 Q — La Réunion & Collège Paul Hermann)
    { cat: '📏 Longueurs & Distances', q: 'Quelle est la distance approximative entre Saint-Pierre et Saint-Denis par la route des Tamarins et du Littoral ?', choices: ['≈ 25 km', '≈ 85 km', '≈ 350 km'], ok: 1, exp: 'Le trajet littoral relie Saint-Pierre à Saint-Denis sur environ 80 à 85 km.' },
    { cat: '📏 Longueurs & Distances', q: 'Quelle est l’altitude approximative du Piton des Neiges (point culminant de La Réunion) ?', choices: ['≈ 800 m', '≈ 3 070 m', '≈ 8 850 m'], ok: 1, exp: 'Le Piton des Neiges culmine à 3 070 m (8 850 m correspond à l’Everest).' },
    { cat: '📏 Longueurs & Distances', q: 'Quelle est la longueur approximative d’une salle de classe au collège Paul Hermann ?', choices: ['≈ 80 cm', '≈ 8 m', '≈ 80 m'], ok: 1, exp: 'Une salle de classe mesure généralement entre 7 m et 9 m de long.' },
    { cat: '📏 Longueurs & Distances', q: 'Quelle est la longueur approximative du tour complet de l’île de La Réunion par la côte ?', choices: ['≈ 50 km', '≈ 210 km', '≈ 1 200 km'], ok: 1, exp: 'Le tour de l’île par les routes nationales fait environ 210 km.' },
    { cat: '📏 Longueurs & Distances', q: 'Quelle est l’altitude approximative du sommet du Piton de la Fournaise ?', choices: ['≈ 650 m', '≈ 2 630 m', '≈ 6 200 m'], ok: 1, exp: 'Le Piton de la Fournaise culmine à 2 632 m d’altitude.' },
    { cat: '📏 Longueurs & Distances', q: 'Quelle est la distance approximative à pied entre le collège Paul Hermann et le front de mer de Saint-Pierre ?', choices: ['≈ 150 m', '≈ 2 km', '≈ 25 km'], ok: 1, exp: 'Le collège Paul Hermann est situé à environ 1,5 à 2,5 km du front de mer / lagon de Saint-Pierre.' },

    // 2. Volumes, Masses & Contenances (6 Q — Vie quotidienne à La Réunion)
    { cat: '🧊 Volumes & Contenances', q: 'Quel est le volume approximatif d’une canette de boisson classique ?', choices: ['≈ 330 cm³', '≈ 3,3 L', '≈ 33 m³'], ok: 0, exp: 'Une canette standard contient 33 cL = 330 mL = 330 cm³ (environ un tiers de litre).' },
    { cat: '🧊 Volumes & Contenances', q: 'Quelle est la contenance approximative du réservoir d’essence d’une voiture citadine ?', choices: ['≈ 5 L', '≈ 45 L', '≈ 450 L'], ok: 1, exp: 'Un réservoir de voiture contient généralement entre 40 L et 55 L.' },
    { cat: '🧊 Volumes & Contenances', q: 'Quelle est la masse approximative d’un cartable de collégien de 4e bien rempli ?', choices: ['≈ 500 g', '≈ 6 kg', '≈ 60 kg'], ok: 1, exp: 'Un cartable plein pèse souvent entre 5 kg et 7 kg (60 kg est la masse d’un adulte).' },
    { cat: '🧊 Volumes & Contenances', q: 'Quel est le volume d’eau approximatif d’une bouteille d’eau familiale standard (1,5 L) ?', choices: ['≈ 150 cm³', '≈ 1 500 cm³', '≈ 15 m³'], ok: 1, exp: '1,5 L = 1,5 dm³ = 1 500 cm³ (car 1 L = 1 000 cm³).' },
    { cat: '🧊 Volumes & Contenances', q: 'Quelle est la masse approximative d’une barquette complète de rougail saucisse à emporter ?', choices: ['≈ 50 g', '≈ 450 g', '≈ 4,5 kg'], ok: 1, exp: 'Une barquette généreuse (riz, grains, rougail) pèse généralement autour de 400 à 500 g.' },
    { cat: '🧊 Volumes & Contenances', q: 'Quelle est la masse approximative d’un ananas Victoria mûr acheté au marché de Saint-Pierre ?', choices: ['≈ 80 g', '≈ 800 g', '≈ 8 kg'], ok: 1, exp: 'Un ananas Victoria pèse généralement entre 600 g et 1 kg (≈ 800 g en moyenne).' },

    // 3. Durées & Vitesses (6 Q — Trajets La Réunion & Collège)
    { cat: '⏱️ Durées & Vitesses', q: 'À 90 km/h en moyenne sur la route des Tamarins, combien de temps dure environ un trajet de 45 km ?', choices: ['≈ 15 min', '≈ 30 min', '≈ 2 h 30 min'], ok: 1, exp: '45 km est la moitié de 90 km : il faut 0,5 h, soit 30 minutes.' },
    { cat: '⏱️ Durées & Vitesses', q: 'Combien de temps faut-il à un collégien marchant d’un pas normal pour parcourir 1 km ?', choices: ['≈ 2 min', '≈ 12 min', '≈ 1 h 15 min'], ok: 1, exp: 'À environ 5 km/h, on parcourt 1 km en 60 ÷ 5 = 12 minutes.' },
    { cat: '⏱️ Durées & Vitesses', q: 'Quelle est la durée approximative d’un vol direct en avion entre La Réunion (Roland-Garros) et Paris ?', choices: ['≈ 3 h', '≈ 11 h', '≈ 36 h'], ok: 1, exp: 'Pour parcourir ≈ 9 350 km à ≈ 850 km/h, un vol direct dure environ 11 heures.' },
    { cat: '⏱️ Durées & Vitesses', q: 'Quelle est la vitesse moyenne approximative d’un cycliste en balade sur le front de mer de Saint-Pierre ?', choices: ['≈ 3 km/h', '≈ 18 km/h', '≈ 95 km/h'], ok: 1, exp: 'Un cycliste roule autour de 15 à 20 km/h (3 km/h est une marche lente, 95 km/h une voiture).' },
    { cat: '⏱️ Durées & Vitesses', q: 'Quelle est la durée approximative d’un vol en avion entre La Réunion et l’île Maurice ?', choices: ['≈ 45 min', '≈ 4 h 30 min', '≈ 12 h'], ok: 0, exp: 'Les deux îles sont séparées d’environ 230 km : le vol dure environ 40 à 45 minutes.' },
    { cat: '⏱️ Durées & Vitesses', q: 'Quelle est la durée totale approximative d’une semaine de cours (26 heures) au collège Paul Hermann en minutes ?', choices: ['≈ 160 min', '≈ 1 560 min', '≈ 15 600 min'], ok: 1, exp: '26 × 60 = 1 560 minutes (≈ 1 500 min).' },

    // 4. Puissances & Grands Nombres (6 Q — Population & Calculs)
    { cat: '🌋 Puissances & Grands Nombres', q: 'Quel est l’ordre de grandeur de 1,98 × 10⁴ + 3,05 × 10³ ?', choices: ['≈ 5 × 10⁴', '≈ 2,3 × 10⁴', '≈ 2,3 × 10⁷'], ok: 1, exp: '2 × 10⁴ + 0,3 × 10⁴ = 2,3 × 10⁴ (soit ≈ 23 000).' },
    { cat: '🌋 Puissances & Grands Nombres', q: 'Quel est l’ordre de grandeur du produit 49 × 201 ?', choices: ['≈ 1 000', '≈ 10 000', '≈ 100 000'], ok: 1, exp: '49 ≈ 50 et 201 ≈ 200 → 50 × 200 = 10 000.' },
    { cat: '🌋 Puissances & Grands Nombres', q: 'Quel est l’ordre de grandeur de la population totale de l’île de La Réunion ?', choices: ['≈ 9 × 10⁴ hab.', '≈ 9 × 10⁵ hab.', '≈ 9 × 10⁶ hab.'], ok: 1, exp: 'La Réunion compte près de 900 000 habitants, soit ≈ 9 × 10⁵.' },
    { cat: '🌋 Puissances & Grands Nombres', q: 'Quel est l’ordre de grandeur du quotient 5 980 ÷ 29 ?', choices: ['≈ 20', '≈ 200', '≈ 2 000'], ok: 1, exp: '6 000 ÷ 30 = 200.' },
    { cat: '🌋 Puissances & Grands Nombres', q: 'Quel est l’ordre de grandeur de la population de la commune de Saint-Pierre ?', choices: ['≈ 8 500 hab.', '≈ 85 000 hab.', '≈ 850 000 hab.'], ok: 1, exp: 'Saint-Pierre est la 3e ville de La Réunion avec environ 85 000 habitants (8,5 × 10⁴).' },
    { cat: '🌋 Puissances & Grands Nombres', q: 'Un collège REP+ compte environ 600 élèves qui font chacun 35 exercices de maths par mois. Combien d’exercices cela représente-t-il environ par mois ?', choices: ['≈ 2 100', '≈ 21 000', '≈ 210 000'], ok: 1, exp: '600 × 35 = 600 × 30 + 600 × 5 = 18 000 + 3 000 = 21 000 exercices !' },

    // 5. Géométrie, Aires & Angles (6 Q)
    { cat: '📐 Géométrie & Angles', q: 'Un triangle équilatéral a un côté de 6 cm. Que valent son périmètre et chacun de ses angles ?', choices: ['18 cm • 60°', '36 cm • 90°', '12 cm • 45°'], ok: 0, exp: 'Périmètre = 3 × 6 = 18 cm et chaque angle mesure 180° ÷ 3 = 60°.' },
    { cat: '📐 Géométrie & Angles', q: 'Quelle est l’aire approximative d’un terrain de football réglementaire (≈ 100 m × 70 m) ?', choices: ['≈ 700 m²', '≈ 7 000 m²', '≈ 70 000 m²'], ok: 1, exp: '100 × 70 = 7 000 m² (un peu moins d’un hectare, qui vaut 10 000 m²).' },
    { cat: '📐 Géométrie & Angles', q: 'Dans un carré de côté 10 cm, quelle est la longueur approximative de sa diagonale ?', choices: ['≈ 10 cm', '≈ 14 cm', '≈ 20 cm'], ok: 1, exp: 'Par Pythagore : d² = 10² + 10² = 200 → d = √200 ≈ 14,1 cm.' },
    { cat: '📐 Géométrie & Angles', q: 'Quel est le périmètre approximatif d’un cercle de rayon 5 cm ?', choices: ['≈ 15 cm', '≈ 31 cm', '≈ 78 cm'], ok: 1, exp: 'P = 2 × π × 5 ≈ 10 × 3,14 ≈ 31,4 cm (78 cm² correspondrait à l’aire).' },
    { cat: '📐 Géométrie & Angles', q: 'Quelle est la superficie approximative de l’île de La Réunion ?', choices: ['≈ 250 km²', '≈ 2 500 km²', '≈ 25 000 km²'], ok: 1, exp: 'La Réunion a une superficie d’environ 2 512 km² (environ 50 km × 70 km).' },
    { cat: '📐 Géométrie & Angles', q: 'Quelle est l’aire approximative d’une salle de classe standard (≈ 8 m × 7 m) au collège Paul Hermann ?', choices: ['≈ 15 m²', '≈ 56 m²', '≈ 560 m²'], ok: 1, exp: '8 × 7 = 56 m² (15 m serait le demi-périmètre, 560 m² la taille d’un gymnase).' },

    // 6. Budgets, Fractions & Pourcentages (6 Q — Marché de Saint-Pierre & Collège)
    { cat: '🛍️ Budgets & Pourcentages', q: 'Une remise de 10 % sur un article à 79,90 € représente environ…', choices: ['≈ 80 €', '≈ 8 €', '≈ 1 €'], ok: 1, exp: '10 % de ≈ 80 € correspond au dixième (÷ 10), soit environ 8 €.' },
    { cat: '🛍️ Budgets & Pourcentages', q: 'Combien coûtent environ 4 mangas affichés à 7,45 € l’unité ?', choices: ['≈ 20 €', '≈ 30 €', '≈ 45 €'], ok: 1, exp: '4 × 7,50 € = 30 € (ordre de grandeur rapide).' },
    { cat: '🛍️ Budgets & Pourcentages', q: 'Une réduction de 25 % sur un panier de 118 € fait payer environ…', choices: ['≈ 30 €', '≈ 90 €', '≈ 110 €'], ok: 1, exp: '25 % = 1/4 de ≈ 120 € = 30 € de remise → il reste ≈ 120 − 30 = 90 € à payer.' },
    { cat: '🛍️ Budgets & Pourcentages', q: 'Quel est l’ordre de grandeur de 3/4 de 196 élèves de 4e ?', choices: ['≈ 50 élèves', '≈ 100 élèves', '≈ 150 élèves'], ok: 2, exp: '196 ≈ 200 ; le quart est 50, donc 3/4 × 200 = 150 élèves.' },
    { cat: '🛍️ Budgets & Pourcentages', q: 'Au marché forain de Saint-Pierre, tu achètes 18 samoussas à 0,48 € pièce. Quel est le montant approximatif à payer ?', choices: ['≈ 3 €', '≈ 9 €', '≈ 36 €'], ok: 1, exp: '0,48 € ≈ 0,50 € (la moitié d’un euro) → 18 × 0,50 € = 9 €.' },
    { cat: '🛍️ Budgets & Pourcentages', q: 'Pour une sortie scolaire Erasmus+, un groupe achète 15 carnets à 3,95 € chacun. Quel est l’ordre de grandeur de la dépense ?', choices: ['≈ 19 €', '≈ 60 €', '≈ 150 €'], ok: 1, exp: '3,95 € ≈ 4 € → 15 × 4 € = 60 €.' }
  ];

  const estSt = {
    idx: 0,
    revealed: false,
    picked: null,
    selectedThemes: [], // vide = tous les thèmes
    score: 0,
    tried: 0
  };

  function getEstFilteredItems() {
    if (!estSt.selectedThemes.length) return EST_ITEMS;
    const f = EST_ITEMS.filter(it => estSt.selectedThemes.includes(it.cat));
    return f.length ? f : EST_ITEMS;
  }

  function openEstimationModal() {
    estSt.revealed = false;
    estSt.picked = null;
    let ov = document.getElementById('estimationOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'estimationOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:383; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeEstimationModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderEstimationModal();
  }

  function closeEstimationModal() {
    const ov = document.getElementById('estimationOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderEstimationModal() {
    const ov = document.getElementById('estimationOverlay');
    if (!ov || ov.style.display === 'none') return;
    const allThemes = [...new Set(EST_ITEMS.map(x => x.cat))];
    const list = getEstFilteredItems();
    if (estSt.idx >= list.length) estSt.idx = 0;
    const it = list[estSt.idx];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:880px; width:100%; max-height:92vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📏 Rituel Estimation &amp; Ordre de Grandeur (${estSt.idx + 1} / ${list.length})</strong>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            ${estSt.tried ? `<span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${estSt.score}/${estSt.tried}</span>` : ''}
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="estNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="estNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="estRand()">🎲 Aléatoire</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeEstimationModal()">✕</button>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
          <span style="font-size:0.76rem; font-weight:900; color:#475569;">Thèmes :</span>
          <button type="button" class="ritual-chip-btn ${estSt.selectedThemes.length === 0 ? 'is-on' : ''}" onclick="estToggleTheme('all')">🔀 Tous (${EST_ITEMS.length})</button>
          ${allThemes.map(t => {
            const on = estSt.selectedThemes.includes(t);
            const cnt = EST_ITEMS.filter(x => x.cat === t).length;
            return `<button type="button" class="ritual-chip-btn ${on ? 'is-on' : ''}" onclick="estToggleTheme('${esc(t)}')">${esc(t)} (${cnt})</button>`;
          }).join('')}
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(it.cat)}</span>
        <div style="font-size:clamp(1.12rem, 2.3vw, 1.48rem); font-weight:900; color:#0f172a; background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:14px; padding:16px; line-height:1.45;">
          ${fmtMath(it.q)}
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px;">
          ${it.choices.map((ch, i) => {
            const good = estSt.revealed && i === it.ok;
            const wrongPick = estSt.revealed && estSt.picked === i && i !== it.ok;
            const bg = good ? '#dcfce7' : (wrongPick ? '#fee2e2' : '#ffffff');
            const bd = good ? '#16a34a' : (wrongPick ? '#dc2626' : '#94a3b8');
            return `<button type="button" onclick="estPick(${i})" style="padding:13px 12px; border-radius:12px; border:2.2px solid ${bd}; background:${bg}; color:#0f172a; font-weight:900; text-align:center; font-size:1rem; cursor:pointer; font-family:inherit;">${good ? '✅ ' : (wrongPick ? '❌ ' : '')}${fmtMath(ch)}</button>`;
          }).join('')}
        </div>

        ${estSt.revealed ? `
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:12px; padding:11px 14px; font-weight:800; color:#14532d; line-height:1.45;">
            💡 ${fmtMath(it.exp)}
          </div>` : ''}

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.78rem; color:#64748b; font-weight:700;">Clique directement sur une proposition pour tester ou révèle la réponse.</span>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-primary" onclick="estToggle()">${estSt.revealed ? '🙈 Masquer' : '👀 Révéler l’ordre de grandeur'}</button>
            ${estSt.revealed ? `<button type="button" class="btn btn-success" onclick="estNav(1)">Question suivante →</button>` : ''}
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 📊 GÉNÉRATEUR « FEUILLE DE RÉVISION CIBLÉE / BILAN DE COMPÉTENCES » (PDF)
   * ======================================================================== */
  const revCib = { chId: '', studentTag: 'Parcours ciblé — 4e' };

  function openTargetedRevisionModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'pythagore');
    revCib.chId = chId || revCib.chId || fallback;

    let ov = document.getElementById('targetedRevOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'targetedRevOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:384; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTargetedRevisionModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderTargetedRevisionModal();
  }

  function closeTargetedRevisionModal() {
    const ov = document.getElementById('targetedRevOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderTargetedRevisionModal() {
    const ov = document.getElementById('targetedRevOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:660px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📊 Fiche de Révision Ciblée / Bilan de Compétences (PDF)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeTargetedRevisionModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre ou compétence à consolider :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="revCibSet('ch',this.value)">
            ${chapters.map(c => `<option value="${esc(c.id)}" ${revCib.chId === c.id ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
        </label>
        <label style="font-size:0.86rem; font-weight:800;">🏷️ Mention / Groupe ou Élève :
          <input type="text" value="${esc(revCib.studentTag)}" style="width:100%; margin-top:4px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:800;" oninput="revCibSet('tag',this.value)">
        </label>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
          💡 Génère une fiche A4 de révision ciblée (<strong>Rappel de méthode + 4 exercices gradués + auto-évaluation des compétences</strong>) avec <strong>corrigé en page 2</strong>, éditable et copiable vers Docs / Word.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printTargetedRevisionPdf()">🖨️ Générer la Fiche Ciblée (PDF)</button>
        </div>
      </div>`;
  }

  function printTargetedRevisionPdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === revCib.chId) || chapters[0];
    if (!ch) return;
    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    const qs = [];
    const seen = new Set();
    let guard = 0;
    while (qs.length < 4 && guard < 60 && gens.length) {
      guard++;
      try {
        const it = gens[Math.floor(Math.random() * gens.length)]();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            qs.push({ cat: it.category || ch.title, q: it.question, a: String(it.answer), detail: it.detail || '' });
          }
        }
      } catch (e) {}
    }

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Révision Ciblée — ${esc(ch.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm 11mm; font-size: 9.6pt; line-height: 1.44; }
        .hdr { background: linear-gradient(120deg,#102b4c,#1e3a8a); color: #fff; border-radius: 11px; padding: 11px 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .memo { background: #eff6ff; border: 1.5px solid #93c5fd; border-radius: 9px; padding: 8px 12px; margin-bottom: 10px; font-size: 9pt; }
        .ex { border: 1.4px solid #cbd5e1; border-radius: 9px; padding: 8px 12px; margin-bottom: 8px; page-break-inside: avoid; }
        .bilan { background: #fefce8; border: 1.5px solid #eab308; border-radius: 9px; padding: 8px 12px; margin-top: 10px; font-size: 8.8pt; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="hdr">
        <div>
          <div style="font-size:13pt; font-weight:900;">📊 Fiche de Révision Ciblée — ${esc(ch.tag)} : ${esc(ch.title)}</div>
          <div style="font-size:8.6pt; color:#cbd5e1;">Collège Paul Hermann • ${esc(revCib.studentTag)}</div>
        </div>
        <div style="font-size:9pt; font-weight:800;">Nom : _____________________</div>
      </div>

      <div class="memo">
        <strong>📌 Point méthode à retenir :</strong> ${esc(ch.methodSummary || ch.summary || 'Relis les exemples de cours, pose chaque étape clairement et vérifie la cohérence de ton résultat.')}
      </div>

      ${qs.map((item, idx) => `
        <div class="ex">
          <strong>Exercice ${idx + 1} (${esc(item.cat)}) :</strong> ${item.q}
          <div style="color:#64748b; margin-top:6px;">Réponse / démarche : ____________________________________________________________________________________</div>
        </div>`).join('')}

      <div class="bilan">
        <strong>🎯 Bilan de compétences (à cocher) :</strong> &nbsp;
        ☐ Je sais appliquer la méthode de base &nbsp;&nbsp;
        ☐ Je fais attention aux signes / unités &nbsp;&nbsp;
        ☐ Je suis prêt(e) pour l’évaluation
      </div>

      <div class="page-break">
        <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">✅ Corrigé — Révision Ciblée (${esc(ch.tag)} : ${esc(ch.title)})</h2>
        <ol style="line-height:1.6;">
          ${qs.map(item => `<li><strong>${esc(item.cat)} :</strong> ${esc(stripHtml(item.q))} → <strong style="color:#15803d;">${item.a}</strong> ${item.detail ? `<em>(${esc(stripHtml(item.detail))})</em>` : ''}</li>`).join('')}
        </ol>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 4. 📜 LIEN DISCRET VERS LA GALERIE HISTOIRE DES MATHS (mathematiciens.html)
   *    sur le Portail Élèves (eleves.html)
   * ======================================================================== */
  function injectHistoryLinkOnStudentPortal() {
    const footer = document.querySelector('footer');
    if (!footer || footer.querySelector('#linkHistMathsV171')) return;
    const sep = document.createElement('span');
    sep.textContent = ' • ';
    const a = document.createElement('a');
    a.id = 'linkHistMathsV171';
    a.href = 'mathematiciens.html';
    a.style.cssText = 'font-weight:800; color:inherit; text-decoration:underline;';
    a.textContent = '📜 Les maths ont une histoire';
    footer.appendChild(sep);
    footer.appendChild(a);
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_scratch', cat: '🧩 Algo',   icon: '🧩', label: 'Labo Scratch & Variable pas-à-pas (Ch. 18)', kw: 'scratch variable mettre ajouter repeter algorithme', run: openScratchLabModal });
    window.registerCmdTool({ id: 'tool_est',     cat: '📏 Rituel', icon: '📏', label: 'Rituel Estimation & Ordre de Grandeur (36 Q Réunion • Multi-thèmes TBI)', kw: 'estimation ordre grandeur arrondi approximatif', run: openEstimationModal });
    window.registerCmdTool({ id: 'pdf_revcib',   cat: '🖨️ PDF',    icon: '📊', label: 'Fiche de Révision Ciblée / Bilan de Compétences (PDF)', kw: 'revision ciblee bilan competences remediation fiche pdf', run: () => openTargetedRevisionModal() });
    window.registerCmdTool({ id: 'open_hist',    cat: '📜 Histoire', icon: '📜', label: 'Galerie « Les maths ont une histoire » (mathematiciens.html)', kw: 'histoire mathematiciens thales pythagore euler lovelace', run: () => window.open('mathematiciens.html', '_blank', 'noopener') });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeScratchLabModal();
      closeEstimationModal();
      closeTargetedRevisionModal();
    }
  });

  // Expose minimal clean API
  window.openScratchLabModal = openScratchLabModal;
  window.closeScratchLabModal = closeScratchLabModal;
  window.scrSet = (k, v) => {
    const n = parseInt(v, 10) || 0;
    if (k === 'x') scrSt.xInit = n;
    else if (k === 'a') scrSt.addStep = n;
    else if (k === 'm') scrSt.mulStep = n || 1;
    else if (k === 'r') scrSt.repeatN = Math.max(1, Math.min(3, n));
    else scrSt.subEnd = n;
    scrSt.stepIdx = 0;
    renderScratchLabModal();
  };
  window.scrGoto = (i) => { scrSt.stepIdx = i; renderScratchLabModal(); };

  window.openEstimationModal = openEstimationModal;
  window.closeEstimationModal = closeEstimationModal;
  window.estToggleTheme = (t) => {
    if (t === 'all') { estSt.selectedThemes = []; }
    else {
      const idx = estSt.selectedThemes.indexOf(t);
      if (idx !== -1) estSt.selectedThemes.splice(idx, 1);
      else estSt.selectedThemes.push(t);
    }
    estSt.idx = 0; estSt.revealed = false; estSt.picked = null; renderEstimationModal();
  };
  window.estPick = (i) => {
    if (estSt.revealed) return;
    const list = getEstFilteredItems();
    const it = list[estSt.idx];
    estSt.picked = i;
    estSt.revealed = true;
    estSt.tried++;
    if (it && i === it.ok) estSt.score++;
    renderEstimationModal();
  };
  window.estNav = (d) => { const n = getEstFilteredItems().length; estSt.idx = (estSt.idx + d + n) % n; estSt.revealed = false; estSt.picked = null; renderEstimationModal(); };
  window.estRand = () => { const n = getEstFilteredItems().length; estSt.idx = Math.floor(Math.random() * n); estSt.revealed = false; estSt.picked = null; renderEstimationModal(); };
  window.estToggle = () => { estSt.revealed = !estSt.revealed; renderEstimationModal(); };

  window.openTargetedRevisionModal = openTargetedRevisionModal;
  window.closeTargetedRevisionModal = closeTargetedRevisionModal;
  window.revCibSet = (k, v) => { if (k === 'ch') revCib.chId = v; else revCib.studentTag = v; };
  window.printTargetedRevisionPdf = printTargetedRevisionPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(injectHistoryLinkOnStudentPortal, 180));
  } else {
    setTimeout(injectHistoryLinkOnStudentPortal, 180);
  }
})();
