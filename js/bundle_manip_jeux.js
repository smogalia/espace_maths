/* ==================== js/bundle_manip_jeux.js (v209 — 9 modules regroupés) ==================== */

/* --- BEGIN js/v171_modules.js --- */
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
})();;
/* --- END js/v171_modules.js --- */

/* --- BEGIN js/v172_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v172 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🎨 Atelier « Pixel Art & Motifs Géométriques » (Ch. 12 & 19 + PDF A4)
 *   2. 📉 Simulateur « Lecture Graphique & Fonctions / Repérage » (Ch. 16)
 *   3. 🧠 Rituel TBI « Piège ou Astuce ? » (12 situations 4e)
 *   4. 📝 Générateur « Fiche Courte 15 min (2/A4 PDF) »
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
   * 1. 🎨 ATELIER « PIXEL ART & MOTIFS GÉOMÉTRIQUES » (CH. 12 & 19 + PDF A4)
   * ======================================================================== */
  const PIX_PATTERNS = [
    {
      id: 'bee',
      name: '🐝 Abeille de Paul Hermann (8×8)',
      rows: 8, cols: 8,
      palette: { '.': '#ffffff', 'Y': '#fbbf24', 'K': '#0f172a', 'S': '#bae6fd' },
      grid: [
        '..SS..SS',
        '.SS....S',
        '...YYYY.',
        '..YKKYY.',
        '..YYYYYY',
        '..YKKYY.',
        '...YYYY.',
        '....YY..'
      ],
      clues: [
        'Ligne 3 : cases (3 ; 3) à (6 ; 3) en jaune 🟡 ; case (7 ; 3) en noir ⚫.',
        'Ligne 4 : cases (3 ; 4) et (6 ; 4) en jaune 🟡 ; cases (4 ; 4) et (5 ; 4) en noir ⚫.',
        'Ligne 5 : cases (3 ; 5) à (8 ; 5) en jaune 🟡 ; ailes bleues 🩵 en haut à gauche/droite.'
      ]
    },
    {
      id: 'volcano',
      name: '🌋 Piton de la Fournaise (8×8)',
      rows: 8, cols: 8,
      palette: { '.': '#e0f2fe', 'R': '#ef4444', 'O': '#f97316', 'G': '#16a34a', 'B': '#0284c7' },
      grid: [
        '........',
        '........',
        '...RR...',
        '..ROOR..',
        '.ROOOOR.',
        '.GGGGGG.',
        'GGGGGGGG',
        'BBBBBBBB'
      ],
      clues: [
        'Sommet (ligne 3) : colonnes 4 et 5 en rouge 🔴 (cratère).',
        'Pentes (lignes 4–5) : orange 🟠 au centre entouré de rouge 🔴.',
        'Base (lignes 6–7) : vert 🟢 (pentes végétales) ; ligne 8 : bleu 🔵 (océan Indien).'
      ]
    },
    {
      id: 'star',
      name: '⭐ Étoile Symétrique (8×8)',
      rows: 8, cols: 8,
      palette: { '.': '#f8fafc', 'P': '#8b5cf6', 'G': '#fbbf24' },
      grid: [
        '...PP...',
        '...PP...',
        '.PPPPPP.',
        '..PPGPP.',
        '..PPGPP.',
        '.PPPPPP.',
        '...PP...',
        '...PP...'
      ],
      clues: [
        'Croix symétrique : colonnes 4 et 5 colorées en violet 🟣 sur presque toute la hauteur.',
        'Barre horizontale : lignes 3 et 6 colorées de la colonne 2 à 7.',
        'Cœur (lignes 4–5, colonne 5) : 1 case dorée 🟡.'
      ]
    }
  ];

  const pixSt = {
    patId: 'bee',
    curColor: '#fbbf24',
    cells: [],
    checked: false
  };

  function initPixGrid(patId) {
    const pat = PIX_PATTERNS.find(p => p.id === patId) || PIX_PATTERNS[0];
    pixSt.patId = pat.id;
    pixSt.cells = Array.from({ length: pat.rows }, () => Array.from({ length: pat.cols }, () => '#ffffff'));
    pixSt.checked = false;
  }

  function openPixelArtModal() {
    if (!pixSt.cells.length) initPixGrid(pixSt.patId);
    let ov = document.getElementById('pixelArtOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'pixelArtOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:385; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closePixelArtModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderPixelArtModal();
  }

  function closePixelArtModal() {
    const ov = document.getElementById('pixelArtOverlay');
    if (ov) ov.style.display = 'none';
  }

  function printPixelArtPdf() {
    const pat = PIX_PATTERNS.find(p => p.id === pixSt.patId) || PIX_PATTERNS[0];
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Pixel Art — ${esc(pat.name)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 12mm; font-size: 10pt; line-height: 1.45; }
        .pgrid { border-collapse: collapse; margin: 12px auto; }
        .pgrid td { width: 34px; height: 34px; border: 1.8px solid #334155; text-align: center; font-size: 8pt; color: #64748b; }
        .page-break { page-break-before: always; }
      </style></head><body>
      <h1 style="margin:0 0 6px 0; font-size:14pt; color:#1e3a8a;">🎨 Atelier Pixel Art &amp; Repérage — ${esc(pat.name)}</h1>
      <div style="margin-bottom:8px; font-weight:800;">Nom &amp; Prénom : _____________________________ &nbsp;&nbsp; Classe : 4<sup>e</sup> ___</div>
      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px; font-size:9.2pt;">
        <strong>🧭 Indices de coloriage (colonne x de 1 à ${pat.cols}, ligne y de 1 à ${pat.rows} de haut en bas) :</strong>
        <ul style="margin:4px 0 0 0; padding-left:18px;">${pat.clues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      </div>
      <table class="pgrid">
        ${Array.from({ length: pat.rows }, (_, r) => `<tr>${Array.from({ length: pat.cols }, (_, c) => `<td>(${c + 1};${r + 1})</td>`).join('')}</tr>`).join('')}
      </table>
      <div class="page-break">
        <h2 style="color:#1e3a8a;">✅ Motif Modèle — ${esc(pat.name)}</h2>
        <table class="pgrid">
          ${pat.grid.map(row => `<tr>${row.split('').map(ch => `<td style="background:${pat.palette[ch] || '#ffffff'};"></td>`).join('')}</tr>`).join('')}
        </table>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=760');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderPixelArtModal() {
    const ov = document.getElementById('pixelArtOverlay');
    if (!ov || ov.style.display === 'none') return;
    const pat = PIX_PATTERNS.find(p => p.id === pixSt.patId) || PIX_PATTERNS[0];
    const swList = ['#fbbf24', '#0f172a', '#ef4444', '#f97316', '#16a34a', '#2563eb', '#8b5cf6', '#bae6fd', '#ffffff'];

    let matchCount = 0, totalTarget = 0;
    for (let r = 0; r < pat.rows; r++) {
      for (let c = 0; c < pat.cols; c++) {
        const expCol = (pat.palette[pat.grid[r][c]] || '#ffffff').toLowerCase();
        const curCol = (pixSt.cells[r][c] || '#ffffff').toLowerCase();
        if (expCol !== '#ffffff' && expCol !== '#f8fafc' && expCol !== '#e0f2fe') {
          totalTarget++;
          if (curCol === expCol) matchCount++;
        }
      }
    }

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:900px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🎨 Pixel Art &amp; Motifs Géométriques (Ch. 12 &amp; 19)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closePixelArtModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${PIX_PATTERNS.map(p => `<button type="button" class="btn ${p.id === pat.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="pixSelectPat('${p.id}')">${esc(p.name)}</button>`).join('')}
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="pixClear()">🧹 Effacer</button>
            <button type="button" class="btn btn-primary" style="padding:5px 11px; font-size:0.8rem;" onclick="printPixelArtPdf()">🖨️ Fiche A4</button>
          </div>
        </div>

        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:8px 12px;">
          <strong style="font-size:0.82rem; margin-right:4px;">🎨 Couleur :</strong>
          ${swList.map(col => `
            <button type="button" onclick="pixSetCol('${col}')" style="width:28px; height:28px; border-radius:8px; background:${col}; border:3px solid ${pixSt.curColor.toLowerCase() === col ? '#0f172a' : '#94a3b8'}; cursor:pointer;" title="${col === '#ffffff' ? 'Gomme' : col}"></button>`).join('')}
          <button type="button" class="btn btn-success" style="margin-left:auto; padding:5px 12px; font-size:0.8rem;" onclick="pixCheck()">✓ Vérifier le motif</button>
        </div>

        <div style="display:grid; grid-template-columns:auto 1fr; gap:16px; align-items:start;">
          <div style="display:grid; grid-template-columns:repeat(${pat.cols}, 36px); gap:2px; background:#cbd5e1; padding:4px; border-radius:10px;">
            ${pixSt.cells.map((row, r) => row.map((col, c) => `
              <button type="button" onclick="pixPaint(${r},${c})" style="width:36px; height:36px; background:${col}; border:1px solid #94a3b8; border-radius:4px; cursor:pointer; font-size:0.65rem; font-weight:800; color:#475569;" title="(${c + 1} ; ${r + 1})">${col === '#ffffff' ? `${c + 1},${r + 1}` : ''}</button>`).join('')).join('')}
          </div>

          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:8px;">
            <strong style="font-size:0.88rem; color:#1e3a8a;">🧭 Indices (colonne ; ligne) :</strong>
            <ul style="margin:0; padding-left:18px; font-size:0.84rem; font-weight:700; color:#334155; display:flex; flex-direction:column; gap:5px;">
              ${pat.clues.map(cl => `<li>${esc(cl)}</li>`).join('')}
            </ul>
            ${pixSt.checked ? `
              <div style="background:${matchCount >= Math.max(1, totalTarget - 2) ? '#dcfce7' : '#fef3c7'}; border:1.8px solid ${matchCount >= Math.max(1, totalTarget - 2) ? '#16a34a' : '#f59e0b'}; border-radius:10px; padding:9px 12px; font-weight:900; font-size:0.88rem; color:#0f172a;">
                ${matchCount === totalTarget ? '🏆 Motif exact ! Bravo !' : `📊 ${matchCount} / ${totalTarget} cases clés bien placées.`}
              </div>` : ''}
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 📉 SIMULATEUR « LECTURE GRAPHIQUE & FONCTIONS / REPÉRAGE » (CH. 16)
   * ======================================================================== */
  const grpSt = {
    xRead: 2,
    fnType: 'lin', // lin: y = 2x ; aff: y = x + 1
    pickedPt: { x: 2, y: 4 }
  };

  function renderGraphReadTab() {
    const isLin = grpSt.fnType === 'lin';
    const evalY = (x) => isLin ? (2 * x) : (x + 1);
    const yTrue = evalY(grpSt.xRead);
    const ptOk = grpSt.pickedPt.x === grpSt.xRead && grpSt.pickedPt.y === yTrue;
    const swapped = grpSt.pickedPt.x === yTrue && grpSt.pickedPt.y === grpSt.xRead && grpSt.pickedPt.x !== grpSt.pickedPt.y;

    const W = 400, H = 260;
    const mx = (x) => 200 + x * 32;
    const my = (y) => 135 - y * 18;

    let grid = '';
    for (let gx = -5; gx <= 5; gx++) {
      const px = mx(gx);
      grid += `<line x1="${px}" y1="15" x2="${px}" y2="${H - 15}" stroke="${gx === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gx === 0 ? 2 : 1}"/>`;
      if (gx !== 0) grid += `<text x="${px}" y="${my(0) + 13}" text-anchor="middle" font-size="9" font-weight="800" fill="#64748b">${gx}</text>`;
    }
    for (let gy = -6; gy <= 6; gy++) {
      const py = my(gy);
      grid += `<line x1="25" y1="${py}" x2="${W - 25}" y2="${py}" stroke="${gy === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gy === 0 ? 2 : 1}"/>`;
      if (gy !== 0 && gy % 2 === 0) grid += `<text x="${mx(0) - 8}" y="${py + 3}" text-anchor="end" font-size="9" font-weight="800" fill="#64748b">${gy}</text>`;
    }

    const x1 = -4, x2 = 4;
    const lineSvg = `<line x1="${mx(x1)}" y1="${my(evalY(x1))}" x2="${mx(x2)}" y2="${my(evalY(x2))}" stroke="#2563eb" stroke-width="2.8"/>`;
    const guideSvg = `
      <line x1="${mx(grpSt.xRead)}" y1="${my(0)}" x2="${mx(grpSt.xRead)}" y2="${my(yTrue)}" stroke="#16a34a" stroke-width="1.8" stroke-dasharray="4,3"/>
      <line x1="${mx(0)}" y1="${my(yTrue)}" x2="${mx(grpSt.xRead)}" y2="${my(yTrue)}" stroke="#16a34a" stroke-width="1.8" stroke-dasharray="4,3"/>`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn ${isLin ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mGrpFn('lin')">📈 Droite f(x) = 2x</button>
          <button type="button" class="btn ${!isLin ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mGrpFn('aff')">📈 Droite g(x) = x + 1</button>
        </div>
        <label style="font-size:0.86rem; font-weight:900; color:#1e3a8a;">
          Abscisse x à lire : <strong>${grpSt.xRead}</strong>
          <input type="range" min="-3" max="3" step="1" value="${grpSt.xRead}" style="vertical-align:middle; margin-left:6px;" oninput="mGrpX(this.value)">
        </label>
      </div>

      <div style="display:grid; grid-template-columns:1.2fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
            ${grid}
            ${lineSvg}
            ${guideSvg}
            <circle cx="${mx(grpSt.pickedPt.x)}" cy="${my(grpSt.pickedPt.y)}" r="6" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:13px; padding:12px;">
            <div style="font-size:0.75rem; font-weight:900; color:#4338ca;">PLACE LE POINT DE LA DROITE POUR x = ${grpSt.xRead}</div>
            <div style="display:flex; gap:8px; align-items:center; margin-top:8px; font-size:0.86rem; font-weight:800;">
              <label>x : <input type="number" min="-4" max="4" value="${grpSt.pickedPt.x}" style="width:52px;" onchange="mGrpPt('x',this.value)"></label>
              <label>y : <input type="number" min="-6" max="6" value="${grpSt.pickedPt.y}" style="width:52px;" onchange="mGrpPt('y',this.value)"></label>
            </div>
            <div style="margin-top:8px; font-size:0.84rem; font-weight:800; color:${ptOk ? '#15803d' : (swapped ? '#b91c1c' : '#334155')};">
              ${ptOk ? `✅ Bravo ! Point (${grpSt.xRead} ; ${yTrue}) exact : l’image de ${grpSt.xRead} est ${yTrue}.` : (swapped ? `⚠️ Piège classique : tu as inversé abscisse (x) et ordonnée (y) ! Le point est (${grpSt.xRead} ; ${yTrue}).` : `💡 Lis x sur l’axe horizontal, monte/descends jusqu’à la droite bleue, puis lis y sur l’axe vertical.`)}
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🧠 RITUEL TBI « PIÈGE OU ASTUCE ? » (12 SITUATIONS 4e)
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

  const PIEGE_ASTUCE_4E = [
    { cat: '🍍 Fractions', calc: 'Calculer : 2/7 + 3/7 + 5/7', proposal: '« Comme les dénominateurs sont tous égaux à 7, je fais (2 + 3 + 5)/7 = 10/7. »', isAstuce: true, exp: 'Astuce validée ! Quand les dénominateurs sont identiques, on garde le dénominateur commun et on additionne les numérateurs : (2 + 3 + 5)/7 = 10/7.' },
    { cat: '🍍 Fractions', calc: 'Calculer : 1/2 + 1/3', proposal: '« J’additionne en haut et en bas : (1+1)/(2+3) = 2/5. »', isAstuce: false, exp: 'Piège ! On n’additionne JAMAIS les dénominateurs : il faut mettre sur 6 → 3/6 + 2/6 = 5/6.' },
    { cat: '🍍 Fractions', calc: 'Calculer : 4/9 × 9/4', proposal: '« Ce sont deux fractions inverses, donc le produit vaut directement 1 sans poser le calcul. »', isAstuce: true, exp: 'Astuce validée ! 4/9 × 9/4 = 36/36 = 1.' },
    { cat: '± Relatifs', calc: 'Calculer : (−25) × 4 × (−3)', proposal: '« Je regroupe d’abord (−25) × 4 = −100, puis je calcule (−100) × (−3) = +300. »', isAstuce: true, exp: 'Astuce validée ! Dans un produit, on peut changer l’ordre des facteurs pour faire apparaître −100 : (−25) × 4 = −100, puis × (−3) = +300.' },
    { cat: '± Relatifs', calc: 'Calculer : −3 − 5', proposal: '« Il y a deux signes moins, et moins par moins fait plus, donc ça donne +8 ! »', isAstuce: false, exp: 'Piège ! La règle des signes « moins par moins = plus » concerne la MULTIPLICATION, pas une soustraction : −3 − 5 = −8.' },
    { cat: '± Relatifs', calc: 'Calculer : (−2) × (−5) × (−7) × (−1)', proposal: '« Il y a 4 signes moins (nombre pair), donc le résultat est positif : 2 × 5 × 7 × 1 = +70. »', isAstuce: true, exp: 'Astuce validée ! On détermine d’abord le signe (4 facteurs négatifs = pair → +), puis on calcule 10 × 7 = 70.' },
    { cat: '🛍️ Pourcentages', calc: 'Calculer 10 % de 65 €', proposal: '« Prendre 10 %, c’est diviser par 10 : je décale la virgule → 6,50 €. »', isAstuce: true, exp: 'Astuce validée ! 10 % = 10/100 = 1/10, donc il suffit de diviser par 10 → 6,50 €.' },
    { cat: '🛍️ Pourcentages', calc: 'Un article baisse de 20 %, puis encore de 10 %.', proposal: '« En tout, il a baissé de 20 % + 10 % = 30 %. »', isAstuce: false, exp: 'Piège ! La deuxième remise s’applique sur le prix déjà réduit : 0,80 × 0,90 = 0,72 → baisse réelle de 28 %.' },
    { cat: '🌋 Puissances', calc: 'Simplifier : 10⁴ × 10²', proposal: '« Pour multiplier deux puissances de 10, j’additionne les exposants : 10⁴⁺² = 10⁶. »', isAstuce: true, exp: 'Astuce validée ! 10⁴ × 10² = 10⁶ (6 facteurs égaux à 10).' },
    { cat: '🌋 Puissances', calc: 'Calculer : 2³', proposal: '« Je multiplie 2 par 3, ça fait 6. »', isAstuce: false, exp: 'Piège ! L’exposant indique le nombre de facteurs égaux : 2³ = 2 × 2 × 2 = 8 (et non 2 × 3).' },
    { cat: '⚖️ Calcul Littéral', calc: 'Réduire : 7x + 4x', proposal: '« Ce sont deux termes en x, je regroupe les coefficients : (7 + 4)x = 11x. »', isAstuce: true, exp: 'Astuce validée ! 7x + 4x = 11x.' },
    { cat: '⚖️ Calcul Littéral', calc: 'Réduire : 3x + 5x', proposal: '« Comme il y a deux fois la lettre x, ça fait 8x². »', isAstuce: false, exp: 'Piège ! En addition, la puissance ne change pas : 3x + 5x = 8x (c’est 3x × 5x qui donne 15x²).' },
    { cat: '⚖️ Calcul Littéral', calc: 'Développer : 4(x + 3)', proposal: '« Je multiplie 4 par x et j’ajoute 3 : ça fait 4x + 3. »', isAstuce: false, exp: 'Piège ! Il faut distribuer le 4 sur les DEUX termes : 4 × x + 4 × 3 = 4x + 12.' },
    { cat: '⏱️ Durées', calc: 'Convertir 1 h 30 min en heures pour v = d ÷ t', proposal: '« 30 minutes c’est une demi-heure (0,5 h), donc j’écris 1,5 h. »', isAstuce: true, exp: 'Astuce validée ! 30/60 = 1/2 = 0,5 h → 1 h 30 min = 1,5 h.' },
    { cat: '⏱️ Durées', calc: 'Convertir 1 h 45 min en heures décimales', proposal: '« Il suffit de remplacer le h par une virgule : 1,45 h. »', isAstuce: false, exp: 'Piège ! 1 heure = 60 min (pas 100) : 45/60 = 3/4 = 0,75 h → 1,75 h.' },
    { cat: '📐 Pythagore', calc: 'Trouver BC sachant BC² = 36', proposal: '« Je divise 36 par 2 pour enlever le carré : BC = 18. »', isAstuce: false, exp: 'Piège ! L’opération inverse du carré est la RACINE CARRÉE : BC = √36 = 6 (car 6 × 6 = 36).' }
  ];

  const paSt = { idx: 0, picked: null, theme: 'all', score: 0, tried: 0 };

  function getPaFiltered() {
    if (paSt.theme === 'all') return PIEGE_ASTUCE_4E;
    const f = PIEGE_ASTUCE_4E.filter(x => x.cat === paSt.theme);
    return f.length ? f : PIEGE_ASTUCE_4E;
  }

  function openPiegeAstuceModal() {
    paSt.picked = null;
    let ov = document.getElementById('piegeAstuceOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'piegeAstuceOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:386; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closePiegeAstuceModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderPiegeAstuceModal();
  }

  function closePiegeAstuceModal() {
    const ov = document.getElementById('piegeAstuceOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderPiegeAstuceModal() {
    const ov = document.getElementById('piegeAstuceOverlay');
    if (!ov || ov.style.display === 'none') return;
    const list = getPaFiltered();
    if (paSt.idx >= list.length) paSt.idx = 0;
    const it = list[paSt.idx];
    const themes = [...new Set(PIEGE_ASTUCE_4E.map(x => x.cat))];
    const revealed = paSt.picked !== null;
    const isRight = revealed && (paSt.picked === it.isAstuce);

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:860px; width:100%; max-height:92vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🧠 Rituel « Piège ou Astuce ? » (${paSt.idx + 1} / ${list.length})</strong>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            ${paSt.tried ? `<span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${paSt.score}/${paSt.tried}</span>` : ''}
            <select class="hub-select" style="font-size:0.78rem; padding:4px 8px;" onchange="paSetTheme(this.value)">
              <option value="all" ${paSt.theme === 'all' ? 'selected' : ''}>🔀 Tous les thèmes (${PIEGE_ASTUCE_4E.length})</option>
              ${themes.map(t => `<option value="${esc(t)}" ${paSt.theme === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="paNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="paNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="paRand()">🎲</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closePiegeAstuceModal()">✕</button>
          </div>
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(it.cat)}</span>

        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:16px; padding:20px 22px; display:flex; flex-direction:column; gap:10px; text-align:center;">
          <div style="font-size:0.78rem; font-weight:900; color:#7dd3fc; text-transform:uppercase; letter-spacing:0.5px;">📌 Situation / Calcul</div>
          <div style="font-size:clamp(1.22rem, 2.5vw, 1.68rem); font-weight:900; line-height:1.45;">${fmtMath(it.calc)}</div>
          <div style="background:rgba(255,255,255,0.12); border:1.5px solid rgba(253,224,71,0.55); border-radius:12px; padding:12px 16px; margin-top:4px;">
            <div style="font-size:0.74rem; font-weight:900; color:#fde047; text-transform:uppercase; margin-bottom:4px;">💬 Démarche proposée par un élève :</div>
            <div style="font-size:clamp(1.02rem, 2vw, 1.24rem); font-weight:800; color:#ffffff; line-height:1.48;">${fmtMath(it.proposal)}</div>
          </div>
        </div>

        <div style="text-align:center; font-size:0.86rem; font-weight:800; color:#475569;">
          Cette démarche est-elle une <strong>✨ ASTUCE valable</strong> ou un <strong>⚠️ PIÈGE</strong> ?
        </div>

        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          <button type="button" ${revealed ? 'disabled' : ''} class="btn btn-success" style="padding:10px 22px; font-size:0.98rem;" onclick="paPick(true)">✨ C’est une ASTUCE !</button>
          <button type="button" ${revealed ? 'disabled' : ''} class="btn btn-danger" style="padding:10px 22px; font-size:0.98rem;" onclick="paPick(false)">⚠️ C’est un PIÈGE !</button>
        </div>

        ${revealed ? `
          <div style="background:${it.isAstuce ? '#dcfce7' : '#fee2e2'}; border:2px solid ${it.isAstuce ? '#16a34a' : '#dc2626'}; border-radius:13px; padding:13px 16px; color:${it.isAstuce ? '#14532d' : '#991b1b'}; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="flex:1; font-weight:800; line-height:1.5;">
              <div style="font-size:0.98rem; font-weight:900; margin-bottom:3px;">
                ${isRight ? '🎉 Bien vu !' : '💡 Attention !'} — ${it.isAstuce ? '✨ C’est bien une ASTUCE valable' : '⚠️ C’est un PIÈGE classique'}
              </div>
              <div>${fmtMath(it.exp)}</div>
            </div>
            <button type="button" class="btn btn-primary" onclick="paNav(1)">Situation suivante →</button>
          </div>` : ''}
      </div>`;
  }

  /* ========================================================================
   * 4. 📝 GÉNÉRATEUR « FICHE COURTE 15 MIN (2/A4 PDF) »
   * ======================================================================== */
  const f15St = { chId: '' };

  function openShort15Modal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'pythagore');
    f15St.chId = chId || f15St.chId || fallback;

    let ov = document.getElementById('short15Overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'short15Overlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:387; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeShort15Modal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderShort15Modal();
  }

  function closeShort15Modal() {
    const ov = document.getElementById('short15Overlay');
    if (ov) ov.style.display = 'none';
  }

  function renderShort15Modal() {
    const ov = document.getElementById('short15Overlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:640px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📝 Fiche Courte 15 min (2 exemplaires / A4 PDF)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeShort15Modal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="f15SetCh(this.value)">
            ${chapters.map(c => `<option value="${esc(c.id)}" ${f15St.chId === c.id ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
        </label>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
          💡 Imprime <strong>2 fiches identiques de 3 questions (15 min) sur une seule page A4</strong> (économie de papier) + <strong>corrigé en page 2</strong>, éditable et copiable vers Docs / Word.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printShort15Pdf()">🖨️ Générer 2 Fiches / A4 (PDF)</button>
        </div>
      </div>`;
  }

  function printShort15Pdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === f15St.chId) || chapters[0];
    if (!ch) return;
    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    const qs = [];
    const seen = new Set();
    let guard = 0;
    while (qs.length < 3 && guard < 50 && gens.length) {
      guard++;
      try {
        const it = gens[Math.floor(Math.random() * gens.length)]();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            qs.push({ q: it.question, a: String(it.answer) });
          }
        }
      } catch (e) {}
    }
    if (!qs.length) return;

    const halfSheet = `
      <div class="half">
        <div class="hhdr"><strong>📝 FLASH 15 MIN — ${esc(ch.tag)} : ${esc(ch.title)}</strong><span>Nom : _________________</span></div>
        <ol style="margin:6px 0; padding-left:18px;">
          ${qs.map(item => `<li style="margin-bottom:7px;">${item.q}<div style="color:#94a3b8; margin-top:3px;">......................................................................................................</div></li>`).join('')}
        </ol>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Flash 15 min — ${esc(ch.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 9mm; font-size: 9.4pt; }
        .half { border: 1.8px dashed #334155; border-radius: 10px; padding: 10px 13px; min-height: 132mm; margin-bottom: 6mm; }
        .hhdr { display: flex; justify-content: space-between; border-bottom: 1.5px solid #1e3a8a; padding-bottom: 4px; color: #1e3a8a; font-size: 9pt; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      ${halfSheet}${halfSheet}
      <div class="page-break">
        <h2 style="color:#1e3a8a;">✅ Corrigé — Flash 15 min (${esc(ch.tag)} : ${esc(ch.title)})</h2>
        <ol>${qs.map(item => `<li>${esc(stripHtml(item.q))} → <strong style="color:#15803d;">${item.a}</strong></li>`).join('')}</ol>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'graphread', label: '📉 Lecture Graphique', render: renderGraphReadTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_pixart',  cat: '🎨 Atelier', icon: '🎨', label: 'Pixel Art & Motifs Géométriques (Ch. 12 & 19 + PDF)', kw: 'pixel art grille coloriage coordonnees motif pdf', run: openPixelArtModal });
    window.registerCmdTool({ id: 'tool_grpread', cat: '🧱 Manip',   icon: '📉', label: 'Lecture Graphique & Repérage (Ch. 16)', kw: 'graphique repere abscisse ordonnee image droite', run: () => window.openManipLab && window.openManipLab('graphread') });
    window.registerCmdTool({ id: 'tool_piege',   cat: '🧠 Rituel',  icon: '🧠', label: 'Rituel « Piège ou Astuce ? » (16 situations 4e)', kw: 'piege astuce calcul mental methode vitesse', run: openPiegeAstuceModal });
    window.registerCmdTool({ id: 'pdf_short15',  cat: '🖨️ PDF',     icon: '📝', label: 'Fiche Courte 15 min (2 exemplaires / A4 PDF)', kw: 'fiche courte 15 minutes interro flash 2 par page pdf', run: () => openShort15Modal() });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePixelArtModal();
      closePiegeAstuceModal();
      closeShort15Modal();
    }
  });

  // Expose minimal clean API
  window.openPixelArtModal = openPixelArtModal;
  window.closePixelArtModal = closePixelArtModal;
  window.pixSelectPat = (id) => { initPixGrid(id); renderPixelArtModal(); };
  window.pixSetCol = (c) => { pixSt.curColor = c; renderPixelArtModal(); };
  window.pixPaint = (r, c) => { pixSt.cells[r][c] = pixSt.curColor; pixSt.checked = false; renderPixelArtModal(); };
  window.pixClear = () => { initPixGrid(pixSt.patId); renderPixelArtModal(); };
  window.pixCheck = () => { pixSt.checked = true; renderPixelArtModal(); };
  window.printPixelArtPdf = printPixelArtPdf;

  window.mGrpFn = (f) => { grpSt.fnType = f; renderGraphReadTab(); };
  window.mGrpX = (v) => { grpSt.xRead = parseInt(v, 10) || 0; renderGraphReadTab(); };
  window.mGrpPt = (k, v) => { const n = parseInt(v, 10) || 0; if (k === 'x') grpSt.pickedPt.x = n; else grpSt.pickedPt.y = n; renderGraphReadTab(); };

  window.openPiegeAstuceModal = openPiegeAstuceModal;
  window.closePiegeAstuceModal = closePiegeAstuceModal;
  window.paSetTheme = (t) => { paSt.theme = t; paSt.idx = 0; paSt.picked = null; renderPiegeAstuceModal(); };
  window.paPick = (isAstuceChoice) => {
    if (paSt.picked !== null) return;
    const list = getPaFiltered();
    const it = list[paSt.idx];
    paSt.picked = !!isAstuceChoice;
    paSt.tried++;
    if (it && paSt.picked === it.isAstuce) paSt.score++;
    renderPiegeAstuceModal();
  };
  window.paNav = (d) => { const n = getPaFiltered().length; paSt.idx = (paSt.idx + d + n) % n; paSt.picked = null; renderPiegeAstuceModal(); };
  window.paRand = () => { const n = getPaFiltered().length; paSt.idx = Math.floor(Math.random() * n); paSt.picked = null; renderPiegeAstuceModal(); };
  window.paReveal = () => { const list = getPaFiltered(); const it = list[paSt.idx]; if (it) paSt.picked = it.isAstuce; renderPiegeAstuceModal(); };

  window.openShort15Modal = openShort15Modal;
  window.closeShort15Modal = closeShort15Modal;
  window.f15SetCh = (id) => { f15St.chId = id; };
  window.printShort15Pdf = printShort15Pdf;
})();;
/* --- END js/v172_modules.js --- */

/* --- BEGIN js/v173_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v173 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🎤 Atelier « Justification à l'Oral / Cartes Méthode » (TBI)
 *   2. 🏠 Générateur « Fiche Maison / Devoir Court Sans Écran » (PDF A4)
 *   3. ⚖️ Simulateur « Équations à Balance / Étapes Guidées » (Ch. 5 — Manip 19)
 *   4. 📊 Tableau de Bord Rapide « Bilan de Séance Express » (TBI + Pronote)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1. 🎤 ATELIER « JUSTIFICATION À L'ORAL / CARTES MÉTHODE » (TBI)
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

  const ORAL_CARDS_4E = [
    {
      theme: '📐 Pythagore',
      cat: '📐 Pythagore (Calculer l’hypoténuse)',
      prompt: 'Le triangle ABC est rectangle en A avec AB = 6 cm et AC = 8 cm. Explique à voix haute comment calculer BC.',
      connectors: ['On sait que…', 'Or, d’après le théorème de Pythagore…', 'Donc BC² = …', 'D’où BC = √… = … cm.'],
      model: '« On sait que le triangle ABC est rectangle en A et que son hypoténuse est [BC]. Or, d’après le théorème de Pythagore, BC² = AB² + AC² = 6² + 8² = 36 + 64 = 100. Donc BC = √100 = 10 cm. »'
    },
    {
      theme: '📐 Pythagore',
      cat: '📐 Pythagore (Réciproque / Contraposée)',
      prompt: 'Un triangle DEF a des côtés de 5 cm, 6 cm et 8 cm. Justifie à l’oral s’il est rectangle ou non.',
      connectors: ['Le plus grand côté est…', 'D’une part…', 'D’autre part…', 'On constate que… donc d’après la contraposée…'],
      model: '« Le plus grand côté est [EF] = 8 cm. D’une part, EF² = 8² = 64. D’autre part, DE² + DF² = 5² + 6² = 25 + 36 = 61. On constate que 64 ≠ 61 : l’égalité de Pythagore n’est pas vérifiée, donc le triangle DEF n’est pas rectangle. »'
    },
    {
      theme: '📐 Thalès',
      cat: '📐 Thalès (Triangles emboîtés)',
      prompt: 'Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). Explique comment écrire l’égalité des rapports.',
      connectors: ['Les points A, M, B et A, N, C sont alignés…', 'De plus, les droites (MN) et (BC) sont parallèles…', 'D’après le théorème de Thalès…', 'En utilisant le produit en croix…'],
      model: '« Dans le triangle ABC, M appartient à [AB], N appartient à [AC] et les droites (MN) et (BC) sont parallèles. D’après le théorème de Thalès, on a AM/AB = AN/AC = MN/BC, puis on calcule la longueur cherchée par produit en croix. »'
    },
    {
      theme: '📐 Cosinus',
      cat: '📐 Cosinus d’un angle aigu',
      prompt: 'Dans le triangle EFG rectangle en F, on connaît EG = 10 cm et l’angle Ê = 35°. Explique comment calculer EF.',
      connectors: ['Dans le triangle EFG rectangle en F…', 'Le côté [EF] est le côté adjacent…', 'On utilise cos(Ê) = …', 'Donc EF = … × cos(35°).'],
      model: '« Dans le triangle EFG rectangle en F, l’hypoténuse est [EG] = 10 cm et [EF] est le côté adjacent à l’angle Ê. On écrit cos(Ê) = EF/EG, donc cos(35°) = EF/10. Par produit en croix, EF = 10 × cos(35°) ≈ 8,2 cm. »'
    },
    {
      theme: '± Relatifs',
      cat: '± Relatifs & Priorités opératoires',
      prompt: 'Explique à l’oral comment calculer A = −3 + 5 × (−2) sans tomber dans le piège.',
      connectors: ['La multiplication est prioritaire sur…', 'Pour multiplier deux nombres de signes contraires…', 'Ensuite, pour additionner deux nombres négatifs…'],
      model: '« La multiplication est prioritaire sur l’addition : je calcule d’abord 5 × (−2) = −10 (signes contraires). Ensuite, j’additionne −3 + (−10) = −13. »'
    },
    {
      theme: '🍍 Fractions',
      cat: '🍍 Fractions (Addition)',
      prompt: 'Explique pourquoi 1/2 + 1/3 ne vaut pas 2/5 et comment effectuer ce calcul.',
      connectors: ['On n’additionne jamais les dénominateurs…', 'Il faut d’abord mettre au même dénominateur…', 'Ensuite, on additionne uniquement les numérateurs…'],
      model: '« On n’additionne jamais les dénominateurs entre eux. Je mets les deux fractions sur 6 : 1/2 = 3/6 et 1/3 = 2/6, puis j’additionne les numérateurs : 3/6 + 2/6 = 5/6. »'
    },
    {
      theme: '🍍 Fractions',
      cat: '🍍 Fractions (Division)',
      prompt: 'Explique à l’oral comment calculer 3/4 ÷ 2/5.',
      connectors: ['Diviser par une fraction revient à…', 'L’inverse de 2/5 est…', 'Ensuite, on multiplie numérateurs et dénominateurs…'],
      model: '« Diviser par une fraction revient à multiplier par son inverse. L’inverse de 2/5 est 5/2. Donc 3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8. »'
    },
    {
      theme: '⚖️ Calcul littéral & Équations',
      cat: '⚖️ Résoudre une équation',
      prompt: 'Explique comment résoudre l’équation 3x + 4 = 19 en justifiant chaque étape.',
      connectors: ['Pour isoler le terme en x, je soustrais… des deux côtés', 'On obtient…', 'Enfin, je divise les deux membres par…'],
      model: '« Pour isoler 3x, je soustrais 4 des deux côtés de l’égalité : 3x = 19 − 4 = 15. Ensuite, je divise les deux membres par 3 : x = 15 ÷ 3 = 5. »'
    },
    {
      theme: '⚖️ Calcul littéral & Équations',
      cat: '🔤 Distributivité (Développer)',
      prompt: 'Explique à l’oral comment développer et réduire B = −2(3x − 5).',
      connectors: ['Je distribue −2 sur chacun des termes…', 'Attention à la règle des signes…', 'On obtient finalement…'],
      model: '« Je distribue −2 sur 3x puis sur −5 : (−2) × 3x = −6x et (−2) × (−5) = +10. Donc B = −6x + 10. »'
    },
    {
      theme: '🌋 Puissances',
      cat: '🌋 Notation scientifique',
      prompt: 'Explique comment écrire le nombre 45 000 en notation scientifique.',
      connectors: ['Une notation scientifique s’écrit a × 10ⁿ avec…', 'Je place la virgule pour obtenir…', 'Je compte le nombre de rangs…'],
      model: '« En notation scientifique, le nombre devant la puissance de 10 doit être compris entre 1 et 10 (exclu). Je prends 4,5 et je décale la virgule de 4 rangs vers la droite : 45 000 = 4,5 × 10⁴. »'
    },
    {
      theme: '🛍️ Proportionnalité & %',
      cat: '🛍️ Proportionnalité & Graphique',
      prompt: 'Explique comment vérifier sur un graphique si deux grandeurs sont proportionnelles.',
      connectors: ['Pour qu’un graphique traduise une situation de proportionnalité…', 'Il faut deux conditions…', 'Alignés ET passant par…'],
      model: '« Un graphique représente une situation de proportionnalité si et seulement si tous les points sont alignés sur une droite passant par l’origine du repère (0 ; 0). »'
    },
    {
      theme: '🛍️ Proportionnalité & %',
      cat: '🏷️ Appliquer une remise (%)',
      prompt: 'Une paire de baskets à 60 € est soldée à −20 %. Explique comment calculer le nouveau prix.',
      connectors: ['On peut d’abord calculer le montant de la remise…', 'Ou multiplier directement par…', 'Le nouveau prix vaut donc…'],
      model: '« 20 % de 60 € représente 12 € de remise, donc le nouveau prix est 60 − 12 = 48 €. On peut aussi multiplier directement par 0,80 : 60 × 0,80 = 48 €. »'
    },
    {
      theme: '⏱️ Vitesse & Durées',
      cat: '⏱️ Vitesse & Durées',
      prompt: 'Un cycliste roule à 24 km/h pendant 1 h 30 min. Explique comment calculer la distance parcourue.',
      connectors: ['Attention à la conversion de la durée…', '30 minutes représentent…', 'On utilise ensuite la relation d = v × t…'],
      model: '« Attention : 1 h 30 min = 1,5 h (et non 1,3 h). On applique d = v × t = 24 × 1,5 = 36 km. »'
    },
    {
      theme: '📊 Stats & Probas',
      cat: '📊 Médiane d’une série statistique',
      prompt: 'Explique la méthode pour trouver la médiane de la série : 14 ; 7 ; 19 ; 11 ; 12.',
      connectors: ['Première étape obligatoire : ranger…', 'Comme il y a 5 valeurs…', 'La médiane est la valeur centrale…'],
      model: '« Je commence toujours par ranger la série dans l’ordre croissant : 7 ; 11 ; 12 ; 14 ; 19. Comme il y a 5 valeurs, la médiane est la 3e valeur, soit 12. »'
    },
    {
      theme: '📊 Stats & Probas',
      cat: '🎲 Probabilité simple',
      prompt: 'Un sac contient 3 boules rouges et 5 boules bleues. Explique comment calculer la probabilité de tirer une boule rouge.',
      connectors: ['Il y a en tout… boules (issues possibles)', 'Parmi elles,… sont favorables', 'La probabilité vaut donc…'],
      model: '« Il y a 3 + 5 = 8 boules au total et toutes ont la même chance d’être tirées. Il y a 3 boules rouges, donc la probabilité est 3/8 = 0,375 (soit 37,5 %). »'
    },
    {
      theme: '🧊 Espace & Volumes',
      cat: '🧊 Volume d’une pyramide / d’un cône',
      prompt: 'Explique comment calculer le volume d’une pyramide à base carrée de côté 6 cm et de hauteur 10 cm.',
      connectors: ['On calcule d’abord l’aire de la base…', 'On applique la formule V = …', 'On n’oublie surtout pas de diviser par…'],
      model: '« L’aire de la base carrée vaut 6 × 6 = 36 cm². Pour une pyramide, V = (Aire de la base × hauteur) ÷ 3 = (36 × 10) ÷ 3 = 120 cm³. »'
    }
  ];

  const oralSt = { idx: 0, showModel: false, selectedThemes: [] };

  function getFilteredOralCards() {
    if (!oralSt.selectedThemes.length) return ORAL_CARDS_4E;
    const f = ORAL_CARDS_4E.filter(c => oralSt.selectedThemes.includes(c.theme));
    return f.length ? f : ORAL_CARDS_4E;
  }

  function openOralJustifModal() {
    oralSt.showModel = false;
    let ov = document.getElementById('oralJustifOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'oralJustifOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:388; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeOralJustifModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderOralJustifModal();
  }

  function closeOralJustifModal() {
    const ov = document.getElementById('oralJustifOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderOralJustifModal() {
    const ov = document.getElementById('oralJustifOverlay');
    if (!ov || ov.style.display === 'none') return;
    const allThemes = [...new Set(ORAL_CARDS_4E.map(c => c.theme))];
    const list = getFilteredOralCards();
    if (oralSt.idx >= list.length) oralSt.idx = 0;
    const item = list[oralSt.idx];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:900px; width:100%; max-height:92vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🎤 Justification à l’Oral &amp; Connecteurs (${oralSt.idx + 1} / ${list.length})</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="ojNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="ojNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="ojRand()">🎲 Aléatoire</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeOralJustifModal()">✕</button>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
          <span style="font-size:0.76rem; font-weight:900; color:#475569;">Choisir thème(s) :</span>
          <button type="button" class="ritual-chip-btn ${oralSt.selectedThemes.length === 0 ? 'is-on' : ''}" onclick="ojToggleTheme('all')">🔀 Tous (${ORAL_CARDS_4E.length})</button>
          ${allThemes.map(t => {
            const on = oralSt.selectedThemes.includes(t);
            const cnt = ORAL_CARDS_4E.filter(x => x.theme === t).length;
            return `<button type="button" class="ritual-chip-btn ${on ? 'is-on' : ''}" onclick="ojToggleTheme('${esc(t)}')">${esc(t)} (${cnt})</button>`;
          }).join('')}
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(item.cat)}</span>
        <div id="ojPromptTxt" style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:15px; padding:18px 20px; font-size:clamp(1.1rem, 2.2vw, 1.42rem); font-weight:900; line-height:1.48; display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <span>${fmtMath(item.prompt)}</span>
          <button type="button" class="btn btn-ghost" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('ojPromptTxt'), this)">🔊 Lire</button>
        </div>

        <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:14px; padding:13px 15px;">
          <div style="font-size:0.78rem; font-weight:900; color:#4338ca; text-transform:uppercase; margin-bottom:8px;">🗣️ Boîte à mots &amp; connecteurs logiques à utiliser :</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${item.connectors.map(c => `<span style="background:#eef2ff; border:1.5px solid #818cf8; color:#1e1b4b; font-weight:800; padding:5px 11px; border-radius:999px; font-size:0.88rem;">« ${fmtMath(c)} »</span>`).join('')}
          </div>
        </div>

        ${oralSt.showModel ? `
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:14px; padding:13px 16px; color:#14532d; font-weight:800; font-size:0.95rem; line-height:1.58;">
            ✅ <strong>Exemple de rédaction / justification attendue :</strong><br>
            ${fmtMath(item.model)}
          </div>` : ''}

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.8rem; color:#64748b; font-weight:700;">Astuce TBI : fais passer 2 élèves à l’oral en s’appuyant sur les étiquettes bleues.</span>
          <button type="button" class="btn btn-primary" onclick="ojToggleModel()">
            ${oralSt.showModel ? '🙈 Masquer le modèle' : '👀 Voir le modèle de rédaction'}
          </button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🏠 GÉNÉRATEUR « FICHE MAISON / DEVOIR COURT SANS ÉCRAN » (PDF A4)
   * ======================================================================== */
  const hmSt = { chId: '', dueText: 'Pour le prochain cours' };

  const HOMEWORK_ENIGMAS = [
    { q: '🐝 Énigme de la Ruche : Paul Hermann range des pots de miel. S’il en met 3 par boîte, il lui en reste 2. S’il en a moins de 15 et plus de 10, combien a-t-il de pots ?', a: '11 ou 14 pots (3×3+2 = 11 et 3×4+2 = 14).' },
    { q: '🌋 Énigme du Volcan : Un randonneur monte au Piton de la Fournaise à 3 km/h et redescend le même sentier de 6 km à 6 km/h. Quelle a été sa durée totale de marche ?', a: '2 h + 1 h = 3 heures au total.' },
    { q: '🔢 Énigme des Relatifs : Trouve deux nombres entiers relatifs dont la somme vaut −3 et dont le produit vaut −10.', a: '−5 et +2 (car −5 + 2 = −3 et (−5) × 2 = −10).' },
    { q: '📐 Énigme du Triangle : Je suis un triangle rectangle dont les trois côtés sont des nombres entiers consécutifs. Qui suis-je ?', a: 'Le triangle de côtés 3, 4 et 5 (car 3² + 4² = 9 + 16 = 25 = 5²).' }
  ];

  function openHomeworkNoScreenModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'pythagore');
    hmSt.chId = chId || hmSt.chId || fallback;

    let ov = document.getElementById('homeworkNoScreenOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'homeworkNoScreenOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:389; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeHomeworkNoScreenModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderHomeworkNoScreenModal();
  }

  function closeHomeworkNoScreenModal() {
    const ov = document.getElementById('homeworkNoScreenOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderHomeworkNoScreenModal() {
    const ov = document.getElementById('homeworkNoScreenOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:650px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">🏠 Fiche Maison / Devoir Court Sans Écran (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeHomeworkNoScreenModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre travaillé :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="hmSet('ch',this.value)">
            ${chapters.map(c => `<option value="${esc(c.id)}" ${hmSt.chId === c.id ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
        </label>
        <label style="font-size:0.86rem; font-weight:800;">📅 Échéance affichée sur la fiche :
          <input type="text" value="${esc(hmSt.dueText)}" style="width:100%; margin-top:4px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:800;" oninput="hmSet('due',this.value)">
        </label>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
          💡 Génère une fiche papier autonome (<strong>1 rappel visuel + 3 exercices progressifs + 1 petite énigme</strong>) avec le <strong>corrigé en page 2</strong>, éditable et copiable vers Docs / Word.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printHomeworkNoScreenPdf()">🖨️ Générer la Fiche Maison (PDF)</button>
        </div>
      </div>`;
  }

  function printHomeworkNoScreenPdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === hmSt.chId) || chapters[0];
    if (!ch) return;
    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    const qs = [];
    const seen = new Set();
    let guard = 0;
    while (qs.length < 3 && guard < 60 && gens.length) {
      guard++;
      try {
        const it = gens[Math.floor(Math.random() * gens.length)]();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            qs.push({ q: it.question, a: String(it.answer), detail: it.detail || '' });
          }
        }
      } catch (e) {}
    }
    const enigma = HOMEWORK_ENIGMAS[Math.floor(Math.random() * HOMEWORK_ENIGMAS.length)];

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Maison — ${esc(ch.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm 11mm; font-size: 9.6pt; line-height: 1.44; }
        .hdr { background: linear-gradient(120deg,#102b4c,#0f766e); color: #fff; border-radius: 11px; padding: 11px 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .memo { background: #f0fdfa; border: 1.5px solid #5eead4; border-radius: 9px; padding: 8px 12px; margin-bottom: 10px; font-size: 9pt; }
        .ex { border: 1.4px solid #cbd5e1; border-radius: 9px; padding: 8px 12px; margin-bottom: 9px; page-break-inside: avoid; }
        .enigma { background: #fefce8; border: 1.6px dashed #ca8a04; border-radius: 9px; padding: 9px 12px; margin-top: 10px; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="hdr">
        <div>
          <div style="font-size:13pt; font-weight:900;">🏠 Fiche Maison Sans Écran — ${esc(ch.tag)} : ${esc(ch.title)}</div>
          <div style="font-size:8.6pt; color:#ccfbf1;">Collège Paul Hermann • ${esc(hmSt.dueText)} • Travail soigné sur le cahier ou sur la fiche</div>
        </div>
        <div style="font-size:9pt; font-weight:800;">Nom : _____________________</div>
      </div>

      <div class="memo">
        <strong>📌 Coup de pouce méthode :</strong> ${esc(ch.methodSummary || ch.summary || 'Lis attentivement chaque énoncé, écris les étapes intermédiaires et encadre ton résultat final.')}
      </div>

      ${qs.map((item, idx) => `
        <div class="ex">
          <strong>Exercice ${idx + 1} :</strong> ${item.q}
          <div style="color:#64748b; margin-top:7px;">Ta rédaction : __________________________________________________________________________________________</div>
        </div>`).join('')}

      <div class="enigma">
        <strong>🧩 Défi Bonus (Sans calculatrice) :</strong> ${esc(enigma.q)}<br>
        <span style="color:#64748b;">Réponse &amp; explication : ________________________________________________________________________________</span>
      </div>

      <div class="page-break">
        <h2 style="color:#0f766e; border-bottom:2px solid #0f766e; padding-bottom:5px;">✅ Corrigé — Fiche Maison (${esc(ch.tag)} : ${esc(ch.title)})</h2>
        <ol style="line-height:1.6;">
          ${qs.map(item => `<li>${esc(stripHtml(item.q))} → <strong style="color:#15803d;">${item.a}</strong> ${item.detail ? `<em>(${esc(stripHtml(item.detail))})</em>` : ''}</li>`).join('')}
        </ol>
        <p><strong>🧩 Défi Bonus :</strong> <strong style="color:#15803d;">${esc(enigma.a)}</strong></p>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 3. 🎈 BALANCE D'ÉQUATIONS AUX BALLONS HÉLIUM (−1 / −x) — v226 (CH. 5)
   * ======================================================================== */
  const EQ_BANK = [
    { label: '3x − 2 = x + 4',    aL: 3, bL: -2, aR: 1, bR: 4,  sol: 3 },
    { label: '3x + 4 = 19',       aL: 3, bL: 4,  aR: 0, bR: 19, sol: 5 },
    { label: '4x − 5 = 15',       aL: 4, bL: -5, aR: 0, bR: 15, sol: 5 },
    { label: '5x + 2 = 2x + 14',  aL: 5, bL: 2,  aR: 2, bR: 14, sol: 4 },
    { label: '2x − 3 = −x + 6',   aL: 2, bL: -3, aR: -1, bR: 6, sol: 3 }
  ];

  const eqSt = {
    idx: 0,
    curAL: 3, curBL: -2, curAR: 1, curBR: 4,
    initAL: 3, initBL: -2, initAR: 1, initBR: 4,
    trueSol: 3,
    syncBoth: true,
    showEquation: true,
    showCustom: false,
    divChoice: 2,
    undoStack: [],
    log: [],
    fb: 'Ajoute des boîtes x, poids (+1) ou ballons hélium (−1 / −x) pour isoler x en gardant l’équilibre !'
  };

  function _eqSnapshot() {
    return {
      curAL: eqSt.curAL, curBL: eqSt.curBL, curAR: eqSt.curAR, curBR: eqSt.curBR,
      fb: eqSt.fb, logLen: eqSt.log.length
    };
  }

  function _eqPushUndo() {
    eqSt.undoStack.push(_eqSnapshot());
    if (eqSt.undoStack.length > 35) eqSt.undoStack.shift();
  }

  function loadEqPreset(idx) {
    const e = EQ_BANK[idx % EQ_BANK.length];
    eqSt.idx = idx % EQ_BANK.length;
    eqSt.curAL = eqSt.initAL = e.aL;
    eqSt.curBL = eqSt.initBL = e.bL;
    eqSt.curAR = eqSt.initAR = e.aR;
    eqSt.curBR = eqSt.initBR = e.bR;
    eqSt.trueSol = e.sol;
    eqSt.undoStack = [];
    eqSt.log = [];
    eqSt.showCustom = false;
    eqSt.fb = 'Équation chargée : agis sur les plateaux (poids +1 ou ballons hélium −1 / −x) pour isoler x !';
  }

  function genFreeEq(lvl) {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const sol = pick([-3, -2, 2, 3, 4, 5, 6]);
    let aL, bL, aR, bR;
    if (lvl === 1) {
      aL = pick([2, 3, 4, 5]);
      aR = 0;
      bL = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
      bR = aL * sol + bL;
    } else {
      aR = pick([-2, -1, 1, 2, 3]);
      aL = aR + pick([2, 3, 4]);
      bL = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5]);
      bR = (aL - aR) * sol + bL;
    }
    eqSt.curAL = eqSt.initAL = aL;
    eqSt.curBL = eqSt.initBL = bL;
    eqSt.curAR = eqSt.initAR = aR;
    eqSt.curBR = eqSt.initBR = bR;
    eqSt.trueSol = sol;
    eqSt.undoStack = [];
    eqSt.log = [];
    eqSt.showCustom = false;
    eqSt.fb = 'Nouvelle équation prête ! Garde la balance en équilibre pour trouver la valeur de x.';
  }

  function formatMember(a, b) {
    const parts = [];
    if (a !== 0) parts.push(a === 1 ? 'x' : (a === -1 ? '−x' : `${a}x`));
    if (b > 0) parts.push(parts.length ? `+ ${b}` : `${b}`);
    if (b < 0) parts.push(parts.length ? `− ${Math.abs(b)}` : `−${Math.abs(b)}`);
    return parts.length ? parts.join(' ') : '0';
  }

  function _drawPanObjectsSvg(panCx, panY, aVal, bVal) {
    let svg = '';
    const posX = aVal > 0 ? aVal : 0;
    const negX = aVal < 0 ? Math.abs(aVal) : 0;
    const pos1 = bVal > 0 ? bVal : 0;
    const neg1 = bVal < 0 ? Math.abs(bVal) : 0;

    // 1. Boîtes x (+x) posées à gauche du plateau
    const boxSlotLeft = panCx - 76;
    if (posX > 0 && posX <= 6) {
      const bw = posX <= 4 ? 26 : 21;
      const gap = 3;
      for (let i = 0; i < posX; i++) {
        const bx = boxSlotLeft + i * (bw + gap);
        const by = panY - 28;
        svg += `<rect x="${bx}" y="${by}" width="${bw}" height="26" rx="5" fill="#157a8a" stroke="#0e525d" stroke-width="1.6"/>
          <text x="${bx + bw / 2}" y="${by + 18}" text-anchor="middle" font-size="${posX <= 4 ? 14 : 12}" font-weight="900" fill="#ffffff">x</text>`;
      }
    } else if (posX > 6) {
      svg += `<rect x="${boxSlotLeft}" y="${panY - 30}" width="66" height="28" rx="6" fill="#157a8a" stroke="#0e525d" stroke-width="1.8"/>
        <text x="${boxSlotLeft + 33}" y="${panY - 11}" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">${posX} × x</text>`;
    }

    // 2. Poids (+1) posés à droite du plateau (forme poids de balance)
    const wSlotStart = panCx + 8;
    if (pos1 > 0 && pos1 <= 8) {
      const cols = Math.min(4, pos1);
      for (let i = 0; i < pos1; i++) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const wx = wSlotStart + col * 18;
        const wy = panY - 20 - row * 21;
        svg += `<path d="M ${wx + 2} ${wy + 18} L ${wx + 15} ${wy + 18} L ${wx + 13} ${wy + 5} L ${wx + 4} ${wy + 5} Z" fill="#374151" stroke="#111827" stroke-width="1.2"/>
          <circle cx="${wx + 8.5}" cy="${wy + 3.5}" r="2.8" fill="none" stroke="#374151" stroke-width="1.6"/>
          <text x="${wx + 8.5}" y="${wy + 15}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#ffffff">1</text>`;
      }
    } else if (pos1 > 8) {
      svg += `<rect x="${wSlotStart}" y="${panY - 29}" width="66" height="27" rx="6" fill="#374151" stroke="#111827" stroke-width="1.6"/>
        <text x="${wSlotStart + 33}" y="${panY - 11}" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff">${pos1} × (+1)</text>`;
    }

    // 3. Ballons hélium (−x) bleu-canard flottant vers le haut
    if (negX > 0 && negX <= 5) {
      for (let i = 0; i < negX; i++) {
        const bx = panCx - 54 + i * 24;
        const by = panY - 88 - (i % 2) * 10;
        const tieX = panCx - 44 + i * 14;
        svg += `<line x1="${bx}" y1="${by + 16}" x2="${tieX}" y2="${panY - 2}" stroke="#64748b" stroke-width="1.2"/>
          <ellipse cx="${bx}" cy="${by}" rx="12" ry="15" fill="#0891b2" stroke="#155e75" stroke-width="1.5"/>
          <ellipse cx="${bx - 4}" cy="${by - 5}" rx="3" ry="5" fill="rgba(255,255,255,0.32)"/>
          <polygon points="${bx - 3},${by + 15} ${bx + 3},${by + 15} ${bx},${by + 19}" fill="#155e75"/>
          <text x="${bx}" y="${by + 4}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ffffff">−x</text>`;
      }
    } else if (negX > 5) {
      const bx = panCx - 38, by = panY - 92;
      svg += `<line x1="${bx}" y1="${by + 18}" x2="${panCx - 32}" y2="${panY - 2}" stroke="#64748b" stroke-width="1.4"/>
        <ellipse cx="${bx}" cy="${by}" rx="24" ry="17" fill="#0891b2" stroke="#155e75" stroke-width="1.6"/>
        <text x="${bx}" y="${by + 4}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#ffffff">${negX}×(−x)</text>`;
    }

    // 4. Ballons hélium (−1) rouge-corail flottant vers le haut
    if (neg1 > 0 && neg1 <= 6) {
      for (let i = 0; i < neg1; i++) {
        const bx = panCx + 10 + (i % 3) * 23;
        const by = panY - 86 - Math.floor(i / 3) * 32 - (i % 2) * 6;
        const tieX = panCx + 16 + i * 7;
        svg += `<line x1="${bx}" y1="${by + 15}" x2="${tieX}" y2="${panY - 2}" stroke="#78716c" stroke-width="1.15"/>
          <ellipse cx="${bx}" cy="${by}" rx="11.5" ry="14.5" fill="#ea5838" stroke="#9a3412" stroke-width="1.5"/>
          <ellipse cx="${bx - 3.5}" cy="${by - 5}" rx="2.8" ry="4.5" fill="rgba(255,255,255,0.32)"/>
          <polygon points="${bx - 3},${by + 14} ${bx + 3},${by + 14} ${bx},${by + 18}" fill="#9a3412"/>
          <text x="${bx}" y="${by + 4}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ffffff">−1</text>`;
      }
    } else if (neg1 > 6) {
      const bx = panCx + 34, by = panY - 90;
      svg += `<line x1="${bx}" y1="${by + 18}" x2="${panCx + 28}" y2="${panY - 2}" stroke="#78716c" stroke-width="1.4"/>
        <ellipse cx="${bx}" cy="${by}" rx="25" ry="17" fill="#ea5838" stroke="#9a3412" stroke-width="1.6"/>
        <text x="${bx}" y="${by + 4}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#ffffff">${neg1}×(−1)</text>`;
    }

    return svg;
  }

  function renderEqBalanceTab() {
    const wL = eqSt.curAL * eqSt.trueSol + eqSt.curBL;
    const wR = eqSt.curAR * eqSt.trueSol + eqSt.curBR;
    const diff = wL - wR;
    const balanced = Math.abs(diff) < 1e-9;
    const tiltDeg = balanced ? 0 : Math.max(-11, Math.min(11, -diff * 2.1));

    const solved = balanced && (
      (eqSt.curAL === 1 && eqSt.curBL === 0 && eqSt.curAR === 0) ||
      (eqSt.curAR === 1 && eqSt.curBR === 0 && eqSt.curAL === 0)
    );
    const solVal = (eqSt.curAL === 1 && eqSt.curBL === 0 && eqSt.curAR === 0) ? eqSt.curBR : eqSt.curBL;
    const leftTxt = formatMember(eqSt.curAL, eqSt.curBL);
    const rightTxt = formatMember(eqSt.curAR, eqSt.curBR);

    // Géométrie Roberval (fléau pivote, plateaux restent horizontaux)
    const cx = 290, cy = 192, arm = 148;
    const rad = (tiltDeg * Math.PI) / 180;
    const lx = cx - arm * Math.cos(rad);
    const ly = cy - arm * Math.sin(rad);
    const rx = cx + arm * Math.cos(rad);
    const ry = cy + arm * Math.sin(rad);
    const panOffY = 26;

    const statusBg = balanced ? '#dcfce7' : '#fef2f2';
    const statusFg = balanced ? '#166534' : '#991b1b';
    const statusTxt = balanced ? 'En équilibre' : (diff > 0 ? 'Plateau gauche plus lourd' : 'Plateau droit plus lourd');

    const panControlBox = (side, title, bg, bd) => {
      const a = side === 'L' ? eqSt.curAL : eqSt.curAR;
      const b = side === 'L' ? eqSt.curBL : eqSt.curBR;
      const pX = a > 0 ? a : 0, nX = a < 0 ? Math.abs(a) : 0;
      const p1 = b > 0 ? b : 0, n1 = b < 0 ? Math.abs(b) : 0;
      const rowBtn = (icon, lbl, cnt, kind, delta) => `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:5px; background:#ffffff; border:1px solid ${bd}; border-radius:9px; padding:4px 7px;">
          <span style="font-size:0.78rem; font-weight:800; color:#0f172a; white-space:nowrap;">${icon} ${lbl}</span>
          <div style="display:flex; align-items:center; gap:5px;">
            <span style="font-size:0.82rem; font-weight:900; min-width:18px; text-align:center; color:#475569;">${cnt}</span>
            <button type="button" onclick="mEqPanDelta('${side}','${kind}',${delta})" style="width:28px; height:26px; border-radius:7px; border:1.5px solid #d97706; background:#fef3c7; color:#78350f; font-weight:900; font-size:0.95rem; cursor:pointer; font-family:inherit; line-height:1;" title="Ajouter ${lbl}">+</button>
          </div>
        </div>`;
      return `
        <div style="background:${bg}; border:1.5px solid ${bd}; border-radius:13px; padding:9px 11px; display:flex; flex-direction:column; gap:6px;">
          <div style="font-size:0.78rem; font-weight:900; color:#334155; text-align:center; text-transform:uppercase; letter-spacing:0.04em;">${title}</div>
          <div style="display:grid; grid-template-columns:repeat(2, minmax(128px, 1fr)); gap:6px;">
            ${rowBtn('🟦', 'Boîte x', pX, 'x', 1)}
            ${rowBtn('⬛', 'Poids (+1)', p1, 'c', 1)}
            ${rowBtn('🎈', 'Ballon (−x)', nX, 'x', -1)}
            ${rowBtn('🎈', 'Ballon (−1)', n1, 'c', -1)}
          </div>
        </div>`;
    };

    const suggestedDiv = Math.abs(eqSt.curAL) > 1 && eqSt.curAR === 0 && eqSt.curBL === 0
      ? Math.abs(eqSt.curAL)
      : (Math.abs(eqSt.curAR) > 1 && eqSt.curAL === 0 && eqSt.curBR === 0 ? Math.abs(eqSt.curAR) : eqSt.divChoice);

    return `
      <!-- Barre supérieure : Annuler / Recommencer / Personnaliser / Presets + 2 cases clés -->
      <div style="background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:13px; padding:10px 13px; display:flex; flex-direction:column; gap:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-secondary" ${eqSt.undoStack.length === 0 ? 'disabled' : ''} style="padding:5px 11px; font-size:0.8rem;" onclick="mEqUndo()">↩ Annuler</button>
            <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="mEqRestart()">↺ Recommencer</button>
            <button type="button" class="btn ${eqSt.showCustom ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mEqToggleCustom()">✏️ Personnaliser</button>
            <button type="button" class="btn btn-success" style="padding:5px 10px; font-size:0.8rem;" onclick="mEqNewFree(1)">🎲 Niv. 1</button>
            <button type="button" class="btn btn-success" style="padding:5px 10px; font-size:0.8rem;" onclick="mEqNewFree(2)">🎲 Niv. 2</button>
          </div>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            ${EQ_BANK.map((e, i) => `<button type="button" class="btn ${eqSt.idx === i && eqSt.initAL === e.aL && eqSt.initBL === e.bL && eqSt.initAR === e.aR ? 'btn-primary' : 'btn-secondary'}" style="padding:3px 8px; font-size:0.74rem;" onclick="mEqSelect(${i})">${esc(e.label)}</button>`).join('')}
          </div>
        </div>

        <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center; padding-top:4px; border-top:1px dashed #e2cfa8;">
          <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.82rem; font-weight:800; color:#1e293b; cursor:pointer; background:#ffffff; border:1.4px solid ${eqSt.syncBoth ? '#4f46e5' : '#cbd5e1'}; padding:4px 11px; border-radius:999px;">
            <input type="checkbox" ${eqSt.syncBoth ? 'checked' : ''} onchange="mEqToggleOpt('syncBoth', this.checked)">
            <span>⚖️ Agir sur les deux plateaux en même temps</span>
          </label>
          <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.82rem; font-weight:800; color:#1e293b; cursor:pointer; background:#ffffff; border:1.4px solid ${eqSt.showEquation ? '#059669' : '#cbd5e1'}; padding:4px 11px; border-radius:999px;">
            <input type="checkbox" ${eqSt.showEquation ? 'checked' : ''} onchange="mEqToggleOpt('showEquation', this.checked)">
            <span>👁️ Afficher l’équation</span>
          </label>
        </div>

        ${eqSt.showCustom ? `
          <div style="background:#ffffff; border:1.5px solid #a5b4fc; border-radius:10px; padding:9px 11px; display:flex; align-items:center; gap:7px; flex-wrap:wrap; font-size:0.82rem; font-weight:800;">
            <span>Créer :</span>
            <input type="number" id="mEqCustAL" value="${eqSt.curAL}" style="width:52px; padding:4px; text-align:center; border:1.4px solid #94a3b8; border-radius:7px; font-weight:900;"> x +
            <input type="number" id="mEqCustBL" value="${eqSt.curBL}" style="width:54px; padding:4px; text-align:center; border:1.4px solid #94a3b8; border-radius:7px; font-weight:900;">
            <span style="font-size:1.1rem; color:#4f46e5;">=</span>
            <input type="number" id="mEqCustAR" value="${eqSt.curAR}" style="width:52px; padding:4px; text-align:center; border:1.4px solid #94a3b8; border-radius:7px; font-weight:900;"> x +
            <input type="number" id="mEqCustBR" value="${eqSt.curBR}" style="width:54px; padding:4px; text-align:center; border:1.4px solid #94a3b8; border-radius:7px; font-weight:900;">
            <button type="button" class="btn btn-primary" style="padding:4px 11px; font-size:0.78rem;" onclick="mEqApplyCustom()">✓ Appliquer</button>
          </div>` : ''}
      </div>

      <!-- Commandes Plateau gauche / Plateau droit -->
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:10px;">
        ${panControlBox('L', 'Plateau gauche', '#f3f0f8', '#d8cfe8')}
        ${panControlBox('R', 'Plateau droit',  '#fdf4e3', '#ecd6ac')}
      </div>

      <!-- Scène SVG Balance aux ballons hélium -->
      <div style="background:#faf4e8; border:1.8px solid #e2cfa8; border-radius:16px; padding:10px 12px 12px; text-align:center; position:relative;">
        ${eqSt.showEquation ? `
          <div style="display:inline-flex; align-items:center; gap:10px; background:#ffffff; border:2px solid ${balanced ? '#15803d' : '#dc2626'}; border-radius:12px; padding:5px 16px; font-family:monospace; font-size:1.25rem; font-weight:900; color:#0f172a; margin-bottom:4px; box-shadow:0 3px 10px rgba(0,0,0,0.08);">
            <span style="color:#1e3a8a;">${esc(leftTxt)}</span>
            <span style="color:${balanced ? '#15803d' : '#dc2626'};">${balanced ? '=' : (diff > 0 ? '>' : '<')}</span>
            <span style="color:#14532d;">${esc(rightTxt)}</span>
          </div>` : ''}

        <svg viewBox="0 0 580 265" style="width:100%; max-width:660px; height:auto; display:block; margin:0 auto;">
          <!-- Socle bois -->
          <rect x="235" y="236" width="110" height="12" rx="5" fill="#7c4a21"/>
          <polygon points="262,238 318,238 290,192" fill="#8b5a2b" stroke="#5c3614" stroke-width="2"/>

          <!-- Fléau pivotant -->
          <line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#8b5a2b" stroke-width="8" stroke-linecap="round"/>
          <!-- Supports verticaux des plateaux -->
          <line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${(ly - panOffY).toFixed(1)}" stroke="#8b5a2b" stroke-width="5"/>
          <line x1="${rx.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${(ry - panOffY).toFixed(1)}" stroke="#8b5a2b" stroke-width="5"/>
          <!-- Pivot central -->
          <circle cx="${cx}" cy="${cy}" r="9" fill="#10b981" stroke="#5c3614" stroke-width="3"/>

          <!-- Plateau gauche horizontal -->
          <rect x="${(lx - 88).toFixed(1)}" y="${(ly - panOffY - 4).toFixed(1)}" width="176" height="9" rx="4.5" fill="#8b5a2b" stroke="#5c3614" stroke-width="1.5"/>
          ${_drawPanObjectsSvg(lx, ly - panOffY - 4, eqSt.curAL, eqSt.curBL)}

          <!-- Plateau droit horizontal -->
          <rect x="${(rx - 88).toFixed(1)}" y="${(ry - panOffY - 4).toFixed(1)}" width="176" height="9" rx="4.5" fill="#8b5a2b" stroke="#5c3614" stroke-width="1.5"/>
          ${_drawPanObjectsSvg(rx, ry - panOffY - 4, eqSt.curAR, eqSt.curBR)}

          <!-- Pastille état d'équilibre -->
          <rect x="200" y="229" width="180" height="26" rx="13" fill="${statusBg}" stroke="${balanced ? '#16a34a' : '#ef4444'}" stroke-width="1.6"/>
          <text x="290" y="246" text-anchor="middle" font-size="12" font-weight="900" fill="${statusFg}">${statusTxt}</text>
        </svg>

        <div style="font-size:0.8rem; font-weight:800; color:#475569; margin-top:2px;">💡 ${esc(eqSt.fb)}</div>
      </div>

      <!-- Barre inférieure : Partager chaque plateau en N parts égales + Retourner signes -->
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:13px; padding:9px 13px; display:flex; justify-content:center; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="font-size:0.84rem; font-weight:800; color:#1e293b;">Partager chaque plateau en</span>
        <select id="mEqDivSel" onchange="mEqSetDivChoice(this.value)" style="padding:5px 10px; border-radius:9px; border:1.5px solid #d97706; background:#fef3c7; font-weight:900; font-size:0.86rem; color:#78350f; font-family:inherit;">
          ${[2, 3, 4, 5, 6].map(n => `<option value="${n}" ${suggestedDiv === n ? 'selected' : ''}>${n}</option>`).join('')}
        </select>
        <span style="font-size:0.84rem; font-weight:800; color:#1e293b;">parts égales</span>
        <button type="button" class="btn btn-success" style="padding:6px 15px; font-size:0.84rem; font-weight:900;" onclick="mEqDivideBoth()">÷ Partager</button>
        ${(eqSt.curAL < 0 || eqSt.curAR < 0) ? `<button type="button" class="btn btn-secondary" style="padding:6px 12px; font-size:0.82rem;" onclick="mEqFlipSigns()">± Opposer les deux plateaux (× −1)</button>` : ''}
      </div>

      ${solved ? `
        <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:12px; padding:11px 14px; text-align:center; font-weight:900; color:#14532d; font-size:1.05rem;">
          🏆 Équation résolue : <strong>x = ${solVal}</strong> ! (Balance parfaitement en équilibre)
        </div>` : ''}

      ${eqSt.log.length ? `
        <div style="background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:11px; padding:8px 12px; font-family:monospace; font-size:0.84rem; font-weight:800; color:#334155; max-height:110px; overflow:auto;">
          ${eqSt.log.map(line => `<div>→ ${esc(line)}</div>`).join('')}
        </div>` : ''}`;
  }

  /* ========================================================================
   * 4. 📊 TABLEAU DE BORD RAPIDE « BILAN DE SÉANCE EXPRESS » (TBI + PRONOTE)
   * ======================================================================== */
  const bilSt = { doneTxt: '', vigTxt: '', nextTxt: '' };

  function openSessionBilanModal() {
    const chapters = getChapters();
    const curCh = (typeof activeChapterId !== 'undefined' && activeChapterId)
      ? chapters.find(c => c.id === activeChapterId)
      : chapters[0];
    if (!bilSt.doneTxt && curCh) {
      bilSt.doneTxt = `${curCh.tag} — ${curCh.title} : rituel flash, méthode et exercices d’application.`;
      bilSt.vigTxt = 'Bien rédiger les étapes intermédiaires et vérifier les signes / unités.';
      bilSt.nextTxt = 'Terminer l’exercice d’entraînement sur le cahier ou sur le Portail Élèves.';
    }

    let ov = document.getElementById('sessionBilanOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'sessionBilanOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:390; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeSessionBilanModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderSessionBilanModal();
  }

  function closeSessionBilanModal() {
    const ov = document.getElementById('sessionBilanOverlay');
    if (ov) ov.style.display = 'none';
  }

  function copySessionBilanPronote() {
    const txt = `📌 Bilan de séance Maths 4e :\n• Travail effectué : ${bilSt.doneTxt}\n• Point de vigilance : ${bilSt.vigTxt}\n• Prochaine étape / À faire : ${bilSt.nextTxt}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyBilanPronote');
    if (b) { b.textContent = '✅ Copié pour Pronote !'; setTimeout(() => { b.textContent = '📋 Copier pour Pronote'; }, 2000); }
  }

  function renderSessionBilanModal() {
    const ov = document.getElementById('sessionBilanOverlay');
    if (!ov || ov.style.display === 'none') return;
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:740px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📊 Bilan de Séance Express (Fin d’heure TBI &amp; Pronote)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeSessionBilanModal()">✕ Fermer</button>
        </div>

        <label style="font-size:0.86rem; font-weight:900; color:#1e3a8a;">✅ 1. Ce qui a été travaillé aujourd’hui :
          <textarea rows="2" style="width:100%; margin-top:4px; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-weight:700; font-family:inherit;" oninput="bilSet('done',this.value)">${esc(bilSt.doneTxt)}</textarea>
        </label>

        <label style="font-size:0.86rem; font-weight:900; color:#b45309;">⚠️ 2. Point de vigilance repéré en classe :
          <textarea rows="2" style="width:100%; margin-top:4px; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-weight:700; font-family:inherit;" oninput="bilSet('vig',this.value)">${esc(bilSt.vigTxt)}</textarea>
        </label>

        <label style="font-size:0.86rem; font-weight:900; color:#15803d;">🚀 3. Prochaine étape / Travail à faire :
          <textarea rows="2" style="width:100%; margin-top:4px; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-weight:700; font-family:inherit;" oninput="bilSet('next',this.value)">${esc(bilSt.nextTxt)}</textarea>
        </label>

        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" id="btnCopyBilanPronote" class="btn btn-primary" style="padding:8px 16px;" onclick="copySessionBilanPronote()">📋 Copier pour Pronote</button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'eqbal', label: '🎈 Balance d’Équations', render: renderEqBalanceTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_oraljust', cat: '🎤 Rituel', icon: '🎤', label: 'Justification à l’Oral & Connecteurs (16 cartes • Multi-thèmes TBI)', kw: 'oral justification connecteurs redaction demonstration dnb', run: openOralJustifModal });
    window.registerCmdTool({ id: 'pdf_homework',  cat: '🖨️ PDF',    icon: '🏠', label: 'Fiche Maison / Devoir Court Sans Écran (PDF A4)', kw: 'fiche maison devoir court sans ecran cahier pdf', run: () => openHomeworkNoScreenModal() });
    window.registerCmdTool({ id: 'tool_eqbal',    cat: '🧱 Manip',  icon: '⚖️', label: 'Simulateur Équations à Balance / Étapes Guidées (Ch. 5)', kw: 'equation balance isoler x egalite membres', run: () => window.openManipLab && window.openManipLab('eqbal') });
    window.registerCmdTool({ id: 'tool_bilansec', cat: '📊 TBI',    icon: '📊', label: 'Bilan de Séance Express (Fin d’heure & Copier Pronote)', kw: 'bilan seance fin heure cahier textes pronote', run: openSessionBilanModal });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeOralJustifModal();
      closeHomeworkNoScreenModal();
      closeSessionBilanModal();
    }
  });

  // Expose minimal clean API
  window.openOralJustifModal = openOralJustifModal;
  window.closeOralJustifModal = closeOralJustifModal;
  window.ojToggleTheme = (t) => {
    if (t === 'all') { oralSt.selectedThemes = []; }
    else {
      const idx = oralSt.selectedThemes.indexOf(t);
      if (idx !== -1) oralSt.selectedThemes.splice(idx, 1);
      else oralSt.selectedThemes.push(t);
    }
    oralSt.idx = 0; oralSt.showModel = false; renderOralJustifModal();
  };
  window.ojNav = (d) => { const n = getFilteredOralCards().length; oralSt.idx = (oralSt.idx + d + n) % n; oralSt.showModel = false; renderOralJustifModal(); };
  window.ojRand = () => { const n = getFilteredOralCards().length; oralSt.idx = Math.floor(Math.random() * n); oralSt.showModel = false; renderOralJustifModal(); };
  window.ojToggleModel = () => { oralSt.showModel = !oralSt.showModel; renderOralJustifModal(); };

  window.openHomeworkNoScreenModal = openHomeworkNoScreenModal;
  window.closeHomeworkNoScreenModal = closeHomeworkNoScreenModal;
  window.hmSet = (k, v) => { if (k === 'ch') hmSt.chId = v; else hmSt.dueText = v; };
  window.printHomeworkNoScreenPdf = printHomeworkNoScreenPdf;

  window.mEqSelect = (i) => { loadEqPreset(i); refreshManip(); };
  window.mEqSetMode = () => { refreshManip(); };
  window.mEqNewFree = (lvl) => { genFreeEq(lvl || 2); refreshManip(); };
  window.mEqRestart = () => {
    _eqPushUndo();
    eqSt.curAL = eqSt.initAL; eqSt.curBL = eqSt.initBL;
    eqSt.curAR = eqSt.initAR; eqSt.curBR = eqSt.initBR;
    eqSt.log = [];
    eqSt.fb = 'Plateau remis à l’équation de départ.';
    refreshManip();
  };
  window.mEqUndo = () => {
    if (!eqSt.undoStack.length) return;
    const prev = eqSt.undoStack.pop();
    eqSt.curAL = prev.curAL; eqSt.curBL = prev.curBL;
    eqSt.curAR = prev.curAR; eqSt.curBR = prev.curBR;
    eqSt.fb = prev.fb;
    eqSt.log = eqSt.log.slice(0, prev.logLen);
    refreshManip();
  };
  window.mEqToggleOpt = (k, val) => { eqSt[k] = !!val; refreshManip(); };
  window.mEqToggleCustom = () => { eqSt.showCustom = !eqSt.showCustom; refreshManip(); };
  window.mEqApplyCustom = () => {
    const aL = parseInt(document.getElementById('mEqCustAL')?.value, 10) || 0;
    const bL = parseInt(document.getElementById('mEqCustBL')?.value, 10) || 0;
    const aR = parseInt(document.getElementById('mEqCustAR')?.value, 10) || 0;
    const bR = parseInt(document.getElementById('mEqCustBR')?.value, 10) || 0;
    if (aL === aR) {
      eqSt.fb = '⚠️ Choisis des nombres de boîtes x différents à gauche et à droite pour obtenir une solution unique.';
      refreshManip();
      return;
    }
    eqSt.curAL = eqSt.initAL = aL; eqSt.curBL = eqSt.initBL = bL;
    eqSt.curAR = eqSt.initAR = aR; eqSt.curBR = eqSt.initBR = bR;
    eqSt.trueSol = (bR - bL) / (aL - aR);
    eqSt.undoStack = [];
    eqSt.log = [];
    eqSt.showCustom = false;
    eqSt.fb = 'Équation personnalisée prête sur la balance !';
    refreshManip();
  };
  window.mEqSetDivChoice = (v) => { eqSt.divChoice = Math.max(2, parseInt(v, 10) || 2); };
  window.mEqPanDelta = (side, kind, delta) => {
    _eqPushUndo();
    const doL = eqSt.syncBoth || side === 'L';
    const doR = eqSt.syncBoth || side === 'R';
    if (kind === 'x') {
      if (doL) eqSt.curAL += delta;
      if (doR) eqSt.curAR += delta;
    } else {
      if (doL) eqSt.curBL += delta;
      if (doR) eqSt.curBR += delta;
    }
    const objLbl = kind === 'x' ? (delta > 0 ? '+x (boîte)' : '−x (ballon)') : (delta > 0 ? '+1 (poids)' : '−1 (ballon)');
    if (eqSt.syncBoth) {
      eqSt.log.push(`Des deux côtés : ${objLbl} → ${formatMember(eqSt.curAL, eqSt.curBL)} = ${formatMember(eqSt.curAR, eqSt.curBR)}`);
      eqSt.fb = `Action symétrique (${objLbl}) : les paires nulles se simplifient et la balance reste équilibrée !`;
    } else {
      eqSt.fb = `Action uniquement sur le plateau ${side === 'L' ? 'gauche' : 'droit'} : observe comment la balance penche !`;
    }
    refreshManip();
  };
  window.mEqDivideBoth = () => {
    const sel = document.getElementById('mEqDivSel');
    const n = Math.max(2, parseInt(sel ? sel.value : eqSt.divChoice, 10) || 2);
    eqSt.divChoice = n;
    if (eqSt.curAL % n !== 0 || eqSt.curBL % n !== 0 || eqSt.curAR % n !== 0 || eqSt.curBR % n !== 0) {
      eqSt.fb = `⚠️ Impossible de partager équitablement en ${n} parts entières : isole d’abord les boîtes x d’un seul côté !`;
      refreshManip();
      return;
    }
    _eqPushUndo();
    eqSt.curAL /= n; eqSt.curBL /= n; eqSt.curAR /= n; eqSt.curBR /= n;
    eqSt.log.push(`Partage ÷ ${n} des deux plateaux → ${formatMember(eqSt.curAL, eqSt.curBL)} = ${formatMember(eqSt.curAR, eqSt.curBR)}`);
    eqSt.fb = `Bravo ! Chaque plateau a été partagé en ${n} parts égales.`;
    refreshManip();
  };
  window.mEqFlipSigns = () => {
    _eqPushUndo();
    eqSt.curAL = -eqSt.curAL; eqSt.curBL = -eqSt.curBL;
    eqSt.curAR = -eqSt.curAR; eqSt.curBR = -eqSt.curBR;
    eqSt.log.push(`Opposé (× −1) des deux plateaux → ${formatMember(eqSt.curAL, eqSt.curBL)} = ${formatMember(eqSt.curAR, eqSt.curBR)}`);
    eqSt.fb = 'Les signes des deux plateaux ont été inversés (poids ↔ ballons) en conservant l’équilibre !';
    refreshManip();
  };

  window.openSessionBilanModal = openSessionBilanModal;
  window.closeSessionBilanModal = closeSessionBilanModal;
  window.bilSet = (k, v) => { if (k === 'done') bilSt.doneTxt = v; else if (k === 'vig') bilSt.vigTxt = v; else bilSt.nextTxt = v; };
  window.copySessionBilanPronote = copySessionBilanPronote;
})();;
/* --- END js/v173_modules.js --- */

/* --- BEGIN js/v174_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v174 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1A. 📐 Cosinus & Triangle Rectangle (Ch. 11 — Manipulateurs 21)
 *   1B. ⚖️ Proportionnalité, Produit en Croix & Repère (Ch. 1 & 16 — Manip 21)
 *   2.  🎲 Rituel TBI « Complète la Phrase Mathématique » (12 cartes 4e)
 *   3.  📋 Générateur « Fiche Ciblée par Erreur Fréquente » (PDF A4)
 *   4.  🧭 Accès rapide « Histoire des Maths » (mathematiciens.html)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  /* ========================================================================
   * 1A. 📐 MANIPULATEUR « COSINUS & TRIANGLE RECTANGLE » (CH. 11)
   * ======================================================================== */
  const cosSt = { deg: 35, hyp: 10, findMode: 'adj' }; // adj | angle

  function renderCosinusTab() {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    const rad = (cosSt.deg * Math.PI) / 180;
    const cosVal = Math.cos(rad);
    const adj = cosSt.hyp * cosVal;
    const opp = cosSt.hyp * Math.sin(rad);
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

    // Dessin triangle ABC rectangle en B : dimensions STRICTEMENT proportionnelles à l'hypoténuse AC (4..20 cm)
    const ax = 58, ay = 216;
    const pxPerCm = 10; // hyp=4 -> 40 px | hyp=10 -> 100 px | hyp=20 -> 200 px
    const basePx = adj * pxPerCm;
    const hPx = opp * pxPerCm;
    const bx = ax + basePx, by = ay;
    const cx = bx, cy = by - hPx;
    const arcR = Math.min(34, Math.max(14, basePx * 0.42));
    const sqSz = Math.min(13, Math.max(7, Math.min(basePx, hPx) * 0.25));

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.84rem;">
          <label style="color:#1d4ed8;">📐 Angle Â = <strong>${cosSt.deg}°</strong> <input type="range" min="15" max="75" step="1" value="${cosSt.deg}" oninput="mCos4eSet('d',this.value)"></label>
          <label style="color:#dc2626;">📏 Hypoténuse AC = <strong>${cosSt.hyp} cm</strong> <input type="range" min="4" max="20" step="1" value="${cosSt.hyp}" oninput="mCos4eSet('h',this.value)"></label>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn ${cosSt.findMode === 'adj' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="mCosMode('adj')">Calculer AB</button>
          <button type="button" class="btn ${cosSt.findMode === 'angle' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="mCosMode('angle')">Trouver Â (Arccos)</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.15fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
          <svg viewBox="0 0 380 250" style="width:100%; height:auto; display:block;">
            <polygon points="${ax},${ay} ${bx.toFixed(1)},${by} ${cx.toFixed(1)},${cy.toFixed(1)}" fill="rgba(37,99,235,0.12)" stroke="#1e293b" stroke-width="2.6"/>
            <polyline points="${(bx - sqSz).toFixed(1)},${by} ${(bx - sqSz).toFixed(1)},${(by - sqSz).toFixed(1)} ${bx.toFixed(1)},${(by - sqSz).toFixed(1)}" fill="none" stroke="#16a34a" stroke-width="2.2"/>
            <line x1="${ax}" y1="${ay}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#dc2626" stroke-width="3.2"/>
            <line x1="${ax}" y1="${ay}" x2="${bx.toFixed(1)}" y2="${by}" stroke="#2563eb" stroke-width="3.2"/>
            <path d="M ${(ax + arcR).toFixed(1)},${ay} A ${arcR.toFixed(1)},${arcR.toFixed(1)} 0 0,0 ${(ax + arcR * Math.cos(rad)).toFixed(1)},${(ay - arcR * Math.sin(rad)).toFixed(1)}" fill="none" stroke="#d97706" stroke-width="2.6"/>
            <text x="${(ax + arcR + 7).toFixed(1)}" y="${(ay - 8).toFixed(1)}" font-size="11.5" font-weight="900" fill="#b45309">${cosSt.deg}°</text>
            <text x="${ax - 15}" y="${ay + 5}" font-size="14" font-weight="900" fill="#0f172a">A</text>
            <text x="${(bx + 7).toFixed(1)}" y="${by + 5}" font-size="13.5" font-weight="900" fill="#0f172a">B (90°)</text>
            <text x="${(cx + 6).toFixed(1)}" y="${Math.max(14, cy - 4).toFixed(1)}" font-size="14" font-weight="900" fill="#0f172a">C</text>
            <text x="${Math.max(95, (ax + bx) / 2).toFixed(1)}" y="${ay + 22}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1d4ed8">Adjacent AB ≈ ${fmt(adj)} cm</text>
            <text x="${Math.max(105, (ax + cx) / 2 - 10).toFixed(1)}" y="${Math.max(18, (ay + cy) / 2 - 8).toFixed(1)}" text-anchor="end" font-size="11.5" font-weight="900" fill="#dc2626">Hyp. AC = ${cosSt.hyp} cm</text>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:9px;">
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:13px; padding:11px 13px;">
            <div style="font-size:0.74rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Formule du Cosinus (ABC rectangle en B)</div>
            <div style="font-size:0.98rem; font-weight:900; color:#1e1b4b; margin-top:5px;">
              cos(Â) = ${mkF('Côté Adjacent', 'Hypoténuse')} = ${mkF('AB', 'AC')}
            </div>
            <div style="font-size:0.84rem; font-weight:800; color:#334155; margin-top:4px;">
              cos(${cosSt.deg}°) ≈ <strong>${fmt(cosVal, 3)}</strong> (ne dépend QUE de l’angle Â)
            </div>
          </div>

          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:13px; padding:11px 13px; font-size:0.86rem; font-weight:800; color:#14532d; line-height:1.55;">
            ${cosSt.findMode === 'adj'
              ? `📏 <strong>Calculer AB :</strong><br>cos(${cosSt.deg}°) = ${mkF('AB', cosSt.hyp)}<br>AB = ${cosSt.hyp} × cos(${cosSt.deg}°) ≈ <strong>${fmt(adj, 2)} cm</strong>`
              : `📐 <strong>Calculer l’angle Â (Arccos) :</strong><br>cos(Â) = ${mkF(fmt(adj, 2), cosSt.hyp)} ≈ ${fmt(cosVal, 3)}<br>Â = Arccos(${fmt(cosVal, 3)}) = <strong>${cosSt.deg}°</strong>`}
          </div>
          <div style="font-size:0.75rem; color:#64748b; font-weight:700;">💡 Côté opposé BC ≈ ${fmt(opp, 2)} cm • Vérifie que la calculatrice est bien en mode <strong>Degrés (DEG)</strong>.</div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 1B. ⚖️ MANIPULATEUR « PROPORTIONNALITÉ, PRODUIT EN CROIX & REPÈRE » (CH. 1 & 16)
   * ======================================================================== */
  const propSt = { a: 4, b: 6, c: 10, fixedOffset: 0 }; // d = (b*c)/a + fixedOffset

  function renderPropGraphTab() {
    const dExact = (propSt.b * propSt.c) / Math.max(1, propSt.a);
    const dShown = Math.round((dExact + propSt.fixedOffset) * 100) / 100;
    const isProp = Math.abs(propSt.fixedOffset) < 0.001;
    const coeff = propSt.b / Math.max(1, propSt.a);
    const fmt = (n) => Number(n.toFixed(2)).toString().replace('.', ',');

    // Repère SVG 0..14 en x, 0..24 en y
    const W = 380, H = 225, x0 = 36, y0 = 195;
    const mx = (x) => x0 + (x / 14) * 320;
    const my = (y) => y0 - (y / 24) * 170;

    let grid = `<line x1="${x0}" y1="18" x2="${x0}" y2="${y0}" stroke="#0f172a" stroke-width="2"/>
                <line x1="${x0}" y1="${y0}" x2="365" y2="${y0}" stroke="#0f172a" stroke-width="2"/>`;
    for (let gx = 2; gx <= 12; gx += 2) {
      grid += `<line x1="${mx(gx)}" y1="20" x2="${mx(gx)}" y2="${y0}" stroke="#e2e8f0" stroke-width="1"/>
               <text x="${mx(gx)}" y="${y0 + 14}" text-anchor="middle" font-size="9" font-weight="800" fill="#64748b">${gx}</text>`;
    }
    for (let gy = 4; gy <= 20; gy += 4) {
      grid += `<line x1="${x0}" y1="${my(gy)}" x2="360" y2="${my(gy)}" stroke="#e2e8f0" stroke-width="1"/>
               <text x="${x0 - 6}" y="${my(gy) + 3}" text-anchor="end" font-size="9" font-weight="800" fill="#64748b">${gy}</text>`;
    }

    const pt1 = { x: propSt.a, y: propSt.b };
    const pt2 = { x: propSt.c, y: Math.min(23, Math.max(0, dShown)) };
    const lineSvg = isProp
      ? `<line x1="${mx(0)}" y1="${my(0)}" x2="${mx(13)}" y2="${my(Math.min(23, 13 * coeff))}" stroke="#16a34a" stroke-width="2.5"/>`
      : `<line x1="${mx(0)}" y1="${my(Math.max(0, propSt.fixedOffset))}" x2="${mx(pt2.x)}" y2="${my(pt2.y)}" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="5,4"/>`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; font-size:0.84rem; font-weight:900;">
          <label>Masse 1 (kg) : <input type="number" min="1" max="10" value="${propSt.a}" style="width:52px;" onchange="mPropSet('a',this.value)"></label>
          <label>Prix 1 (€) : <input type="number" min="1" max="18" value="${propSt.b}" style="width:52px;" onchange="mPropSet('b',this.value)"></label>
          <label>Masse 2 (kg) : <input type="number" min="2" max="12" value="${propSt.c}" style="width:52px;" onchange="mPropSet('c',this.value)"></label>
        </div>
        <button type="button" class="btn ${isProp ? 'btn-secondary' : 'btn-primary'}" style="padding:5px 11px; font-size:0.78rem; ${!isProp ? 'background:#dc2626; border-color:#dc2626;' : ''}" onclick="mPropToggleBias()">
          ${isProp ? '⚠️ Simuler frais fixe (+3 €)' : '✅ Retirer les frais fixes'}
        </button>
      </div>

      <div style="display:grid; grid-template-columns:1.1fr 1fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
            ${grid}
            ${lineSvg}
            <circle cx="${mx(0)}" cy="${my(0)}" r="4.5" fill="#0f172a"/>
            <circle cx="${mx(pt1.x)}" cy="${my(pt1.y)}" r="6" fill="#2563eb"/>
            <text x="${mx(pt1.x) + 7}" y="${my(pt1.y) - 5}" font-size="10.5" font-weight="900" fill="#1d4ed8">(${pt1.x} ; ${pt1.y})</text>
            <circle cx="${mx(pt2.x)}" cy="${my(pt2.y)}" r="6" fill="#d97706"/>
            <text x="${mx(pt2.x) - 8}" y="${my(pt2.y) - 8}" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400e">(${pt2.x} ; ${fmt(dShown)})</text>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:9px;">
          <table style="width:100%; border-collapse:collapse; text-align:center; font-weight:900; font-size:0.9rem;">
            <tr><th style="border:1.5px solid #94a3b8; background:#eef2ff; padding:6px;">Masse (kg)</th><td style="border:1.5px solid #94a3b8; padding:6px;">${propSt.a}</td><td style="border:1.5px solid #94a3b8; padding:6px;">${propSt.c}</td></tr>
            <tr><th style="border:1.5px solid #94a3b8; background:#eef2ff; padding:6px;">Prix (€)</th><td style="border:1.5px solid #94a3b8; padding:6px;">${propSt.b}</td><td style="border:1.5px solid #94a3b8; padding:6px; background:#fef3c7; color:#92400e;">${fmt(dShown)} €</td></tr>
          </table>

          <div style="background:${isProp ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${isProp ? '#16a34a' : '#dc2626'}; border-radius:12px; padding:10px 12px; font-size:0.84rem; font-weight:800; color:${isProp ? '#14532d' : '#991b1b'};">
            ${isProp
              ? `✅ <strong>Proportionnel :</strong> points alignés avec l’origine (0 ; 0) !<br>Produit en croix : (${propSt.b} × ${propSt.c}) ÷ ${propSt.a} = <strong>${fmt(dExact)} €</strong> (coeff. ${fmt(coeff)} €/kg).`
              : `⚠️ <strong>Non proportionnel :</strong> avec +3 € de frais fixes, la droite ne passe pas par (0 ; 0) !`}
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🎲 RITUEL TBI « COMPLÈTE LA PHRASE MATHÉMATIQUE » (12 CARTES 4e)
   * ======================================================================== */
  const SENTENCE_CARDS_4E = [
    { cat: '📐 Pythagore', before: 'Dans un triangle rectangle, le carré de la longueur de l’hypoténuse est égal à…', missing: 'la somme des carrés des longueurs des deux autres côtés.' },
    { cat: '📐 Réciproque de Pythagore', before: 'Si dans un triangle le carré du plus grand côté est égal à la somme des carrés des deux autres côtés, alors…', missing: 'ce triangle est rectangle.' },
    { cat: '📐 Théorème de Thalès', before: 'Dans un triangle ABC, si M ∈ [AB], N ∈ [AC] et si les droites (MN) et (BC) sont parallèles, alors…', missing: 'les longueurs des côtés des triangles AMN et ABC sont proportionnelles : AM/AB = AN/AC = MN/BC.' },
    { cat: '⭕ Cercle Circonscrit', before: 'Si un triangle est inscrit dans un cercle ayant pour diamètre l’un de ses côtés, alors…', missing: 'ce triangle est rectangle (et ce diamètre est son hypoténuse).' },
    { cat: '± Relatifs (Produit)', before: 'Le produit de deux nombres relatifs de signes contraires est toujours…', missing: 'négatif (−) ; alors que le produit de deux nombres de même signe est positif (+).' },
    { cat: '🍍 Fractions (Division)', before: 'Diviser par un nombre non nul revient à multiplier par…', missing: 'son inverse (pour une fraction a/b non nulle, son inverse est b/a).' },
    { cat: '🌋 Notation Scientifique', before: 'L’écriture scientifique d’un nombre décimal positif est de la forme a × 10ⁿ où…', missing: 'a est un nombre décimal tel que 1 ≤ a < 10 et n est un entier relatif.' },
    { cat: '⚖️ Distributivité', before: 'Pour tous nombres k, a et b, développer k(a + b) donne…', missing: 'k × a + k × b (on distribue le facteur k à chacun des termes de la parenthèse).' },
    { cat: '🛍️ Proportionnalité', before: 'Graphiquement, on reconnaît une situation de proportionnalité lorsque tous les points sont…', missing: 'alignés sur une droite passant par l’origine du repère (0 ; 0).' },
    { cat: '📊 Médiane', before: 'Pour déterminer la médiane d’une série statistique, il faut obligatoirement commencer par…', missing: 'ranger toutes les valeurs de la série dans l’ordre croissant.' },
    { cat: '🎲 Probabilités', before: 'La somme des probabilités de l’événement A et de son événement contraire (non A) est toujours égale à…', missing: '1 (donc p(non A) = 1 − p(A)).' },
    { cat: '🧊 Volumes pointus', before: 'Le volume d’une pyramide ou d’un cône de révolution est égal à…', missing: 'un tiers du produit de l’aire de sa base par sa hauteur : V = (Aire base × h) ÷ 3.' }
  ];
  const scSt = { idx: 0, revealed: false };

  function openSentenceCompleteModal() {
    scSt.revealed = false;
    let ov = document.getElementById('sentenceCompOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'sentenceCompOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:391; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeSentenceCompleteModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderSentenceCompleteModal();
  }

  function closeSentenceCompleteModal() {
    const ov = document.getElementById('sentenceCompOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderSentenceCompleteModal() {
    const ov = document.getElementById('sentenceCompOverlay');
    if (!ov || ov.style.display === 'none') return;
    const item = SENTENCE_CARDS_4E[scSt.idx];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:840px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🎲 Complète la Phrase Mathématique (${scSt.idx + 1} / ${SENTENCE_CARDS_4E.length})</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="scNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="scNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="scRand()">🎲</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeSentenceCompleteModal()">✕</button>
          </div>
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(item.cat)}</span>
        <div style="background:#0f172a; color:#ffffff; border-radius:16px; padding:22px; font-size:clamp(1.15rem, 2.3vw, 1.55rem); font-weight:900; line-height:1.45;">
          « ${esc(item.before)} <span style="color:#fde047; border-bottom:3px dashed #fde047;">${scSt.revealed ? esc(item.missing) : '____________________________________ ?'}</span> »
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.82rem; color:#64748b; font-weight:700;">Demande à un élève de finir la phrase à voix haute avec le vocabulaire précis.</span>
          <button type="button" class="btn btn-primary" style="padding:8px 18px;" onclick="scToggle()">
            ${scSt.revealed ? '🙈 Masquer la fin' : '👀 Révéler la propriété complète'}
          </button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 📋 GÉNÉRATEUR « FICHE D'ENTRAÎNEMENT CIBLÉ PAR ERREUR FRÉQUENTE » (PDF)
   * ======================================================================== */
  const FREQ_ERRORS_4E = [
    {
      id: 'rel_signs',
      title: 'Piège n°1 — Confondre Ascenseur (−3 − 5) et Règle des Signes ((−3) × (−5))',
      trapMemo: 'Quand il n’y a PAS de signe × ou ÷, on utilise l’ascenseur : −3 − 5 = −8 (jamais +8 !). La règle « même signe → + » ne s’applique qu’à la multiplication et à la division.',
      exs: [
        { q: 'Calcule : (−4) − 6 = ______ &nbsp;&nbsp;|&nbsp;&nbsp; (−4) × (−6) = ______', a: '−10 et +24' },
        { q: 'Calcule : −7 + 3 = ______ &nbsp;&nbsp;|&nbsp;&nbsp; (−7) × 3 = ______', a: '−4 et −21' },
        { q: 'Calcule en respectant les priorités : A = −5 + 4 × (−3)', a: 'A = −5 + (−12) = −17' }
      ]
    },
    {
      id: 'frac_den',
      title: 'Piège n°2 — Additionner les dénominateurs des fractions (1/2 + 1/3 ≠ 2/5)',
      trapMemo: 'Pour additionner ou soustraire deux fractions, on les met d’abord au MÊME dénominateur, puis on additionne UNIQUEMENT les numérateurs en gardant le dénominateur commun.',
      exs: [
        { q: 'Calcule : 3/7 + 2/7 = ______ &nbsp;&nbsp;|&nbsp;&nbsp; 5/9 − 8/9 = ______', a: '5/7 et −3/9 (= −1/3)' },
        { q: 'Calcule en mettant sur 6 : 1/2 + 1/3 = ___/6 + ___/6 = ___/6', a: '3/6 + 2/6 = 5/6' },
        { q: 'Calcule : 2/5 + 3/10', a: '4/10 + 3/10 = 7/10' }
      ]
    },
    {
      id: 'sq_vs_double',
      title: 'Piège n°3 — Confondre le carré a² (a × a) et le double 2a (2 × a)',
      trapMemo: 'Le carré d’un nombre est le produit de ce nombre par lui-même : 6² = 6 × 6 = 36 (et jamais 6 × 2 = 12 !). De même, √49 = 7 (et non 49 ÷ 2).',
      exs: [
        { q: 'Complète : 5² = ______ &nbsp;&nbsp;|&nbsp;&nbsp; 8² = ______ &nbsp;&nbsp;|&nbsp;&nbsp; √64 = ______', a: '25 ; 64 ; 8' },
        { q: 'ABC est rectangle en A avec AB = 6 cm et AC = 8 cm. Calcule BC² puis BC.', a: 'BC² = 36 + 64 = 100 → BC = √100 = 10 cm' },
        { q: 'Réduis : 4x + 4x = ______ &nbsp;&nbsp;|&nbsp;&nbsp; 4x × x = ______', a: '8x et 4x²' }
      ]
    },
    {
      id: 'time_dec',
      title: 'Piège n°4 — Convertir les durées en heures décimales (1 h 30 = 1,5 h ≠ 1,3 h)',
      trapMemo: 'Une heure compte 60 minutes (et non 100 !). Donc 30 min = 30/60 h = 0,5 h ; 15 min = 0,25 h ; 45 min = 0,75 h.',
      exs: [
        { q: 'Convertis en heures décimales : 1 h 30 min = ____ h &nbsp;&nbsp;|&nbsp;&nbsp; 2 h 15 min = ____ h', a: '1,5 h et 2,25 h' },
        { q: 'Une voiture roule à 80 km/h pendant 1 h 30 min. Quelle distance parcourt-elle ?', a: 'd = 80 × 1,5 = 120 km' },
        { q: 'Un cycliste parcourt 36 km en 1 h 30 min. Quelle est sa vitesse moyenne (en km/h) ?', a: 'v = 36 ÷ 1,5 = 24 km/h' }
      ]
    },
    {
      id: 'dist_minus',
      title: 'Piège n°5 — Oublier de distribuer ou mal gérer le signe « − » devant une parenthèse',
      trapMemo: 'On multiplie le facteur devant la parenthèse par TOUS les termes à l’intérieur : −3(x − 4) = (−3)×x + (−3)×(−4) = −3x + 12.',
      exs: [
        { q: 'Développe : 4(x + 5) = ____________ &nbsp;&nbsp;|&nbsp;&nbsp; 3(2x − 1) = ____________', a: '4x + 20 et 6x − 3' },
        { q: 'Développe : −2(x + 6) = ____________ &nbsp;&nbsp;|&nbsp;&nbsp; −5(x − 2) = ____________', a: '−2x − 12 et −5x + 10' },
        { q: 'Développe puis réduis : A = 7 + 3(x − 2)', a: 'A = 7 + 3x − 6 = 3x + 1' }
      ]
    }
  ];

  const errPdfSt = { errId: 'rel_signs' };

  function openFreqErrorPdfModal(errId) {
    if (errId) errPdfSt.errId = errId;
    let ov = document.getElementById('freqErrPdfOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'freqErrPdfOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:392; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeFreqErrorPdfModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderFreqErrorPdfModal();
  }

  function closeFreqErrorPdfModal() {
    const ov = document.getElementById('freqErrPdfOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderFreqErrorPdfModal() {
    const ov = document.getElementById('freqErrPdfOverlay');
    if (!ov || ov.style.display === 'none') return;
    const item = FREQ_ERRORS_4E.find(e => e.id === errPdfSt.errId) || FREQ_ERRORS_4E[0];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:680px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📋 Fiche d’Entraînement Ciblé par Erreur Fréquente (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeFreqErrorPdfModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">⚠️ Choisis l’erreur fréquente à corriger :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="fePdfSet(this.value)">
            ${FREQ_ERRORS_4E.map(e => `<option value="${esc(e.id)}" ${e.id === item.id ? 'selected' : ''}>${esc(e.title)}</option>`).join('')}
          </select>
        </label>
        <div style="background:#fff1f2; border:1.5px solid #fda4af; border-radius:10px; padding:10px 12px; font-size:0.84rem; font-weight:700; color:#881337;">
          💡 <strong>Rappel anti-piège inclus :</strong> ${esc(item.trapMemo)}
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printFreqErrorPdf()">🖨️ Générer la Fiche Anti-Piège (PDF)</button>
        </div>
      </div>`;
  }

  function printFreqErrorPdf() {
    const item = FREQ_ERRORS_4E.find(e => e.id === errPdfSt.errId) || FREQ_ERRORS_4E[0];
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(item.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 11mm; font-size: 9.8pt; line-height: 1.46; }
        .hdr { background: linear-gradient(120deg,#881337,#be123c); color: #fff; border-radius: 11px; padding: 11px 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .trap { background: #fff1f2; border: 1.8px solid #fb7185; border-radius: 10px; padding: 9px 13px; margin-bottom: 11px; font-size: 9.2pt; }
        .ex { border: 1.4px solid #cbd5e1; border-radius: 9px; padding: 9px 12px; margin-bottom: 9px; }
        .page-break { page-break-before: always; }
      </style></head><body>
      <div class="hdr">
        <div>
          <div style="font-size:12.5pt; font-weight:900;">📋 Fiche Remédiation — ${esc(item.title)}</div>
          <div style="font-size:8.6pt; color:#ffe4e6;">Collège Paul Hermann • Maths 4<sup>e</sup> • Objectif : ne plus tomber dans le piège</div>
        </div>
        <div style="font-size:9pt; font-weight:800;">Nom : _____________________</div>
      </div>
      <div class="trap"><strong>⚠️ Règle d’or anti-piège :</strong> ${esc(item.trapMemo)}</div>
      ${item.exs.map((e, i) => `
        <div class="ex">
          <strong>Exercice ${i + 1} :</strong> ${e.q}
          <div style="color:#64748b; margin-top:8px;">Démarche &amp; vérification : _______________________________________________________________________________</div>
        </div>`).join('')}
      <div class="page-break">
        <h2 style="color:#be123c; border-bottom:2px solid #be123c; padding-bottom:5px;">✅ Corrigé — ${esc(item.title)}</h2>
        <ol style="line-height:1.7;">${item.exs.map(e => `<li><strong style="color:#15803d;">${esc(e.a)}</strong></li>`).join('')}</ol>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 4. 🧭 ACCÈS RAPIDE « HISTOIRE DES MATHS » (mathematiciens.html)
   *    Ajouté dans la barre de navigation du Parcours Cap Saint-Pierre (eleves.html)
   * ======================================================================== */
  function injectHistoryPillInParcours() {
    const panel = document.getElementById('aventurePanel');
    if (!panel) return;
    const pills = panel.querySelector('.adv-filter-pills');
    if (!pills || pills.querySelector('#btnHistMathsParcours')) return;
    const a = document.createElement('a');
    a.id = 'btnHistMathsParcours';
    a.href = 'mathematiciens.html';
    a.className = 'adv-pill';
    a.style.cssText = 'text-decoration:none; background:#0f766e; border-color:#5eead4; color:#ffffff; font-weight:900;';
    a.textContent = '📜 Histoire des Maths';
    a.title = 'Découvrir les mathématiciennes, mathématiciens et leurs défis';
    pills.appendChild(a);
  }

  function initV174() {
    if (document.getElementById('aventurePanel') && typeof window.renderAventurePanel === 'function' && !window.renderAventurePanel.__v174Wrapped) {
      const origR = window.renderAventurePanel;
      const wrapped = function () {
        const res = origR.apply(this, arguments);
        injectHistoryPillInParcours();
        return res;
      };
      wrapped.__v174Wrapped = true;
      window.renderAventurePanel = wrapped;
      injectHistoryPillInParcours();
    }
  }

  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'cosinus4e', label: '📐 Cosinus (Ch. 11)',        render: renderCosinusTab });
    window.registerManipTab({ id: 'propgraph', label: '⚖️ Prop. & Repère (0;0)',  render: renderPropGraphTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_cos4e',   cat: '🧱 Manip',  icon: '📐', label: 'Manipulateur Cosinus & Triangle Rectangle (Ch. 11)', kw: 'cosinus adjacent hypotenuse arccos triangle rectangle', run: () => window.openManipLab && window.openManipLab('cosinus4e') });
    window.registerCmdTool({ id: 'tool_propgrp', cat: '🧱 Manip',  icon: '⚖️', label: 'Proportionnalité, Produit en Croix & Repère (0;0)', kw: 'proportionnalite produit en croix graphique origine', run: () => window.openManipLab && window.openManipLab('propgraph') });
    window.registerCmdTool({ id: 'tool_sentc',   cat: '🎲 Rituel', icon: '🎲', label: 'Rituel « Complète la Phrase Mathématique » (12 cartes)', kw: 'complete phrase propriete definitions pythagore thales', run: openSentenceCompleteModal });
    window.registerCmdTool({ id: 'pdf_freqerr',  cat: '🖨️ PDF',    icon: '📋', label: 'Fiche Ciblée par Erreur Fréquente (5 pièges 4e PDF)', kw: 'erreur frequente piege signes denominateur carre duree pdf', run: () => openFreqErrorPdfModal() });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSentenceCompleteModal();
      closeFreqErrorPdfModal();
    }
  });

  // Expose minimal clean API
  window.mCos4eSet = (k, v) => { const n = parseInt(v, 10) || 35; if (k === 'd') cosSt.deg = Math.max(15, Math.min(75, n)); else cosSt.hyp = Math.max(4, Math.min(20, n)); refreshManip(); };
  window.mCosMode = (m) => { cosSt.findMode = m; refreshManip(); };

  window.mPropSet = (k, v) => { const n = Math.max(1, parseInt(v, 10) || 1); propSt[k] = n; refreshManip(); };
  window.mPropToggleBias = () => { propSt.fixedOffset = propSt.fixedOffset === 0 ? 3 : 0; refreshManip(); };

  window.openSentenceCompleteModal = openSentenceCompleteModal;
  window.closeSentenceCompleteModal = closeSentenceCompleteModal;
  window.scNav = (d) => { scSt.idx = (scSt.idx + d + SENTENCE_CARDS_4E.length) % SENTENCE_CARDS_4E.length; scSt.revealed = false; renderSentenceCompleteModal(); };
  window.scRand = () => { scSt.idx = Math.floor(Math.random() * SENTENCE_CARDS_4E.length); scSt.revealed = false; renderSentenceCompleteModal(); };
  window.scToggle = () => { scSt.revealed = !scSt.revealed; renderSentenceCompleteModal(); };

  window.openFreqErrorPdfModal = openFreqErrorPdfModal;
  window.closeFreqErrorPdfModal = closeFreqErrorPdfModal;
  window.fePdfSet = (id) => { errPdfSt.errId = id; renderFreqErrorPdfModal(); };
  window.printFreqErrorPdf = printFreqErrorPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV174, 180));
  } else {
    setTimeout(initV174, 180);
  }
})();;
/* --- END js/v174_modules.js --- */

/* --- BEGIN js/v175_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v175 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   🥤 Animation « La Moyenne par Égalisation » (Verres / Pots de miel)
 *      Transvasement progressif animé + ligne de niveau moyen + bilan calcul
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  const moySt = {
    theme: 'jus',       // 'jus' (verres gradués cL) | 'miel' (pots de miel Paul Hermann)
    vals: [4, 14, 6, 12], // 3 à 6 récipients (max 20)
    progress: 0,        // 0 = état initial, 1 = égalisation complète (moyenne)
    animating: false,
    rafId: null,
    showLine: true
  };

  function stopMoyAnim() {
    if (moySt.rafId) {
      cancelAnimationFrame(moySt.rafId);
      moySt.rafId = null;
    }
    moySt.animating = false;
  }

  function startMoyEqualize(toEqual) {
    stopMoyAnim();
    const target = toEqual ? 1 : 0;
    const startVal = moySt.progress;
    if (Math.abs(target - startVal) < 0.005) {
      moySt.progress = target;
      renderAllMoyViews();
      return;
    }
    moySt.animating = true;
    const durMs = 1500;
    const t0 = performance.now();

    function tick(now) {
      const raw = Math.min(1, (now - t0) / durMs);
      // Easing cubique doux pour voir le liquide monter/descendre naturellement
      const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      moySt.progress = startVal + (target - startVal) * eased;
      renderAllMoyViews();
      if (raw < 1 && moySt.animating) {
        moySt.rafId = requestAnimationFrame(tick);
      } else {
        moySt.progress = target;
        moySt.animating = false;
        moySt.rafId = null;
        renderAllMoyViews();
      }
    }
    moySt.rafId = requestAnimationFrame(tick);
  }

  function renderAllMoyViews() {
    refreshManip();
    const standalone = document.getElementById('moyAnimModalBody');
    if (standalone && document.getElementById('moyAnimOverlay')?.style.display === 'flex') {
      standalone.innerHTML = buildMoyAnimHtml();
    }
  }

  function buildMoyAnimHtml() {
    const vals = moySt.vals;
    const n = vals.length;
    const sum = vals.reduce((s, v) => s + v, 0);
    const mean = sum / n;
    const p = moySt.progress;
    const isMiel = moySt.theme === 'miel';
    const unit = isMiel ? 'pots' : 'cL';
    const fmt = (num) => (Math.round(num * 100) / 100).toString().replace('.', ',');

    // Dimensions SVG des verres / pots
    const W = 560, H = 250;
    const maxCap = 20;
    const glassW = Math.min(64, Math.floor(420 / n) - 14);
    const glassH = 155;
    const topY = 42;
    const botY = topY + glassH;
    const totalSpan = n * glassW + (n - 1) * 18;
    const startX = Math.round((W - totalSpan) / 2);

    const liquidFill = isMiel ? '#f59e0b' : '#38bdf8';
    const liquidTop  = isMiel ? '#fde68a' : '#bae6fd';
    const glassStroke = isMiel ? '#92400e' : '#1e3a8a';

    // Calcul des positions des centres des récipients
    const centers = vals.map((_, i) => startX + i * (glassW + 18) + glassW / 2);
    const curLevels = vals.map(v => v + (mean - v) * p);

    // Flèches / jets de transvasement visibles pendant l'animation (0.05 < p < 0.95)
    let transfersSvg = '';
    if (p > 0.04 && p < 0.96) {
      const donors = [];
      const receivers = [];
      vals.forEach((v, i) => {
        if (v > mean + 0.05) donors.push(i);
        else if (v < mean - 0.05) receivers.push(i);
      });
      const pairs = Math.min(donors.length, receivers.length);
      for (let k = 0; k < pairs; k++) {
        const dIdx = donors[k], rIdx = receivers[k];
        const x1 = centers[dIdx], x2 = centers[rIdx];
        const midX = (x1 + x2) / 2;
        const arcY = 14;
        transfersSvg += `
          <path d="M ${x1},${topY - 2} Q ${midX},${arcY} ${x2},${topY - 2}" fill="none" stroke="${liquidFill}" stroke-width="3.2" stroke-dasharray="6,4"/>
          <circle cx="${x2}" cy="${topY + 6}" r="4.5" fill="${liquidFill}"/>`;
      }
    }

    // Graduations latérales
    let gradSvg = '';
    [0, 5, 10, 15, 20].forEach(g => {
      const gy = botY - (g / maxCap) * glassH;
      gradSvg += `
        <line x1="${startX - 14}" y1="${gy.toFixed(1)}" x2="${startX + totalSpan + 10}" y2="${gy.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>
        <text x="${startX - 18}" y="${(gy + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="800" fill="#64748b">${g}</text>`;
    });

    // Récipients SVG
    let glassesSvg = '';
    curLevels.forEach((lvl, i) => {
      const gx = startX + i * (glassW + 18);
      const cx = gx + glassW / 2;
      const liqH = Math.max(0, Math.min(glassH, (lvl / maxCap) * glassH));
      const liqY = botY - liqH;
      const initV = vals[i];
      const delta = lvl - initV;

      glassesSvg += `
        <!-- Liquide -->
        <rect x="${gx + 2}" y="${liqY.toFixed(1)}" width="${glassW - 4}" height="${liqH.toFixed(1)}" rx="3" fill="${liquidFill}" opacity="0.88"/>
        ${liqH > 3 ? `<ellipse cx="${cx}" cy="${liqY.toFixed(1)}" rx="${(glassW - 4) / 2}" ry="3.2" fill="${liquidTop}"/>` : ''}
        <!-- Contour verre / pot -->
        <path d="M ${gx},${topY} L ${gx},${botY} Q ${gx},${botY + 6} ${gx + 6},${botY + 6} L ${gx + glassW - 6},${botY + 6} Q ${gx + glassW},${botY + 6} ${gx + glassW},${botY} L ${gx + glassW},${topY}" fill="none" stroke="${glassStroke}" stroke-width="2.6"/>
        ${isMiel ? `<rect x="${gx - 2}" y="${topY - 5}" width="${glassW + 4}" height="6" rx="2" fill="#d97706"/>` : ''}
        <!-- Niveau actuel au-dessus -->
        <text x="${cx}" y="${Math.max(28, liqY - 7).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0f172a">${fmt(lvl)}</text>
        <!-- Étiquette sous le récipient -->
        <text x="${cx}" y="${botY + 22}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#334155">${isMiel ? 'Pot' : 'Verre'} ${i + 1}</text>
        <text x="${cx}" y="${botY + 35}" text-anchor="middle" font-size="9" font-weight="800" fill="${Math.abs(delta) < 0.05 ? '#64748b' : (delta > 0 ? '#15803d' : '#b91c1c')}">
          ${p < 0.02 ? `Départ : ${initV}` : (Math.abs(delta) < 0.05 ? `= ${initV}` : (delta > 0 ? `+${fmt(delta)}` : `${fmt(delta)}`))}
        </text>`;
    });

    // Ligne horizontale de la moyenne
    const meanY = botY - (mean / maxCap) * glassH;
    const meanLineSvg = moySt.showLine ? `
      <line x1="${startX - 12}" y1="${meanY.toFixed(1)}" x2="${startX + totalSpan + 14}" y2="${meanY.toFixed(1)}" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="7,4"/>
      <rect x="${startX + totalSpan + 16}" y="${(meanY - 11).toFixed(1)}" width="84" height="22" rx="11" fill="#dc2626"/>
      <text x="${startX + totalSpan + 58}" y="${(meanY + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ffffff">Moy. ${fmt(mean)}</text>` : '';

    return `
      <!-- Barre de réglages & présets -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 13px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${!isMiel ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.8rem;" onclick="mMoyTheme('jus')">🥤 Verres de jus (cL)</button>
          <button type="button" class="btn ${isMiel ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.8rem;" onclick="mMoyTheme('miel')">🍯 Pots de miel (Paul Hermann)</button>
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mMoyPreset([4,14,6,12])">4 verres (4;14;6;12)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mMoyPreset([3,6,15])">3 verres (3;6;15)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mMoyPreset([2,18,4,8,8])">5 verres (2;18;4;8;8)</button>
        </div>
      </div>

      <!-- Curseurs individuels pour chaque récipient -->
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(105px, 1fr)); gap:7px;">
        ${vals.map((v, i) => `
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:6px 8px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#64748b;">${isMiel ? '🍯 Pot' : '🥤 Verre'} ${i + 1}</div>
            <div style="font-size:1.05rem; font-weight:900; color:#0f172a;">${v} ${unit}</div>
            <input type="range" min="0" max="20" step="1" value="${v}" style="width:100%;" oninput="mMoySetVal(${i}, this.value)">
          </div>`).join('')}
      </div>

      <!-- Scène SVG animée -->
      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:8px;">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-height:245px; height:auto; display:block;">
          ${gradSvg}
          ${transfersSvg}
          ${glassesSvg}
          ${meanLineSvg}
        </svg>
      </div>

      <!-- Contrôles d'animation (Transvaser / Égaliser <-> État initial) -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#eff6ff; border:1.8px solid #60a5fa; border-radius:13px; padding:10px 14px;">
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="padding:7px 14px; font-size:0.88rem;" onclick="mMoyAnimate(true)">🌊 Égaliser les niveaux (Anim.)</button>
          <button type="button" class="btn btn-secondary" style="padding:7px 12px; font-size:0.84rem;" onclick="mMoyAnimate(false)">↺ Niveaux de départ</button>
          <button type="button" class="btn btn-secondary" style="padding:7px 11px; font-size:0.82rem;" onclick="mMoyToggleLine()">${moySt.showLine ? '🙈 Masquer ligne moyenne' : '📏 Ligne moyenne'}</button>
        </div>
        <div style="display:flex; align-items:center; gap:6px; font-size:0.8rem; font-weight:800; color:#1e3a8a;">
          <span>Transvasement :</span>
          <input type="range" min="0" max="100" value="${Math.round(p * 100)}" style="width:110px;" oninput="mMoyScrub(this.value)">
          <strong>${Math.round(p * 100)} %</strong>
        </div>
      </div>

      <!-- Formule & sens concret -->
      <div style="background:linear-gradient(135deg,#f0fdf4,#fefce8); border:1.8px solid #16a34a; border-radius:13px; padding:11px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div style="font-size:0.86rem; font-weight:800; color:#14532d;">
          💡 <strong>Sens concret :</strong> On verse tout ensemble (${vals.join(' + ')} = <strong>${sum} ${unit}</strong>), puis on partage équitablement en <strong>${n} parts égales</strong>.
        </div>
        <div style="font-size:1rem; font-weight:900; font-family:monospace; background:#ffffff; border:1.5px solid #16a34a; padding:6px 12px; border-radius:10px; color:#14532d;">
          Moyenne = ${sum} ÷ ${n} = <strong>${fmt(mean)} ${unit}</strong>
        </div>
      </div>`;
  }

  function openMoyAnimModal() {
    let ov = document.getElementById('moyAnimOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'moyAnimOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:393; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeMoyAnimModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:860px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.52); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">🥤 Animation : Comprendre la Moyenne par Égalisation (Ch. 8)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeMoyAnimModal()">✕ Fermer</button>
        </div>
        <div id="moyAnimModalBody" style="display:flex; flex-direction:column; gap:11px;">${buildMoyAnimHtml()}</div>
      </div>`;
  }

  function closeMoyAnimModal() {
    stopMoyAnim();
    const ov = document.getElementById('moyAnimOverlay');
    if (ov) ov.style.display = 'none';
  }

  // Enregistrement dans Manipulateurs (22) + Ctrl+K
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'moyverres', label: '🥤 Moyenne (Verres)', render: buildMoyAnimHtml });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_moyverres',
      cat: '🎬 Anim',
      icon: '🥤',
      label: 'Animation Moyenne par Égalisation (Verres de jus / Pots de miel)',
      kw: 'moyenne verres pots miel transvasement egalisation statistiques animation',
      run: openMoyAnimModal
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMoyAnimModal();
  });

  // Expose minimal clean API
  window.openMoyAnimModal = openMoyAnimModal;
  window.closeMoyAnimModal = closeMoyAnimModal;
  window.mMoyTheme = (t) => { stopMoyAnim(); moySt.theme = t; renderAllMoyViews(); };
  window.mMoyPreset = (arr) => { stopMoyAnim(); moySt.vals = arr.slice(); moySt.progress = 0; renderAllMoyViews(); };
  window.mMoySetVal = (i, v) => { stopMoyAnim(); moySt.vals[i] = Math.max(0, Math.min(20, parseInt(v, 10) || 0)); moySt.progress = 0; renderAllMoyViews(); };
  window.mMoyAnimate = (toEq) => startMoyEqualize(toEq);
  window.mMoyScrub = (pct) => { stopMoyAnim(); moySt.progress = Math.max(0, Math.min(1, (parseInt(pct, 10) || 0) / 100)); renderAllMoyViews(); };
  window.mMoyToggleLine = () => { moySt.showLine = !moySt.showLine; renderAllMoyViews(); };
})();;
/* --- END js/v175_modules.js --- */

/* --- BEGIN js/v176_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v176 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 📊 Atelier « Médiane, Étendue & Moyenne Comparées » (Ch. 8 — Manip 23)
 *   2. 🔄 Rituel TBI « Vrai / Faux & Contre-Exemple » (12 cartes 4e)
 *   3. 📄 Générateur « Fiche d'Entraînement DNB / Problèmes Guidés » (PDF A4)
 *   4. 🧭 Accès rapide « Histoire des Maths » (mathematiciens.html)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1. 📊 ATELIER « MÉDIANE, ÉTENDUE & MOYENNE COMPARÉES » (CH. 8 — MANIP 23)
   * ======================================================================== */
  const medSt = {
    raw: [7, 15, 9, 12, 18, 10, 14], // 7 valeurs (impair -> médiane centrale)
    sorted: false,
    unit: 'pts'
  };

  function computeSeriesStats(arr) {
    const n = arr.length;
    const sum = arr.reduce((a, b) => a + b, 0);
    const mean = Math.round((sum / Math.max(1, n)) * 100) / 100;
    const asc = arr.slice().sort((a, b) => a - b);
    const min = asc[0];
    const max = asc[n - 1];
    const etendue = max - min;
    let median;
    if (n % 2 === 1) {
      median = asc[Math.floor(n / 2)];
    } else {
      median = (asc[n / 2 - 1] + asc[n / 2]) / 2;
    }
    return { n, sum, mean, asc, min, max, etendue, median };
  }

  function renderMedEtendueTab() {
    const st = computeSeriesStats(medSt.raw);
    const shown = medSt.sorted ? st.asc : medSt.raw;
    const fmt = (v) => Number(v).toString().replace('.', ',');
    const midIdx = Math.floor(shown.length / 2);
    const maxVal = Math.max(20, st.max);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 13px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${medSt.sorted ? 'btn-success' : 'btn-primary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mMedToggleSort()">
            ${medSt.sorted ? '✅ Triée dans l’ordre croissant' : '↕️ Ranger dans l’ordre croissant'}
          </button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mMedPreset([7,15,9,12,18,10,14],'pts')">7 notes (impair)</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mMedPreset([8,16,10,14,6,18],'pts')">6 notes (pair)</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mMedPreset([22,31,19,25,28],'°C')">Températures (°C)</button>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="mMedAddVal()">+ Ajouter une valeur</button>
      </div>

      <!-- Barres comparatives + repérage de la médiane -->
      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:14px; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:0.8rem; font-weight:800; color:#475569;">
          ${medSt.sorted ? '📊 Série rangée du plus petit au plus grand :' : '🎲 Série brute (non triée) — clique sur « Ranger dans l’ordre croissant » avant de lire la médiane !'}
        </div>
        <div style="display:flex; align-items:flex-end; justify-content:center; gap:10px; min-height:145px; padding:8px; background:#f8fafc; border-radius:11px; border:1px dashed #cbd5e1;">
          ${shown.map((val, i) => {
            const hPx = Math.max(24, Math.round((val / maxVal) * 105));
            const isMed = medSt.sorted && (shown.length % 2 === 1 ? i === midIdx : (i === shown.length / 2 - 1 || i === shown.length / 2));
            const isExt = medSt.sorted && (i === 0 || i === shown.length - 1);
            const col = isMed ? '#16a34a' : (isExt ? '#d97706' : '#3b82f6');
            return `
              <div style="display:flex; flex-direction:column; align-items:center; gap:4px; min-width:44px;">
                <span style="font-family:monospace; font-weight:900; font-size:0.92rem; color:#0f172a;">${fmt(val)}</span>
                <div style="width:34px; height:${hPx}px; background:${col}; border-radius:7px 7px 0 0; border:1.5px solid #0f172a;"></div>
                <span style="font-size:0.7rem; font-weight:800; color:${isMed ? '#15803d' : '#64748b'};">${isMed ? 'MÉD' : `#${i + 1}`}</span>
              </div>`;
          }).join('')}
        </div>
      </div>

      <!-- 3 indicateurs clés : Moyenne / Médiane / Étendue -->
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; text-align:center;">
        <div style="background:#eff6ff; border:2px solid #2563eb; border-radius:12px; padding:10px;">
          <div style="font-size:0.72rem; font-weight:900; color:#1d4ed8;">MOYENNE</div>
          <div style="font-family:monospace; font-size:1.25rem; font-weight:900; color:#1e3a8a;">${fmt(st.mean)} ${esc(medSt.unit)}</div>
          <div style="font-size:0.74rem; color:#475569; font-weight:700;">${st.sum} ÷ ${st.n}</div>
        </div>
        <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:12px; padding:10px;">
          <div style="font-size:0.72rem; font-weight:900; color:#15803d;">MÉDIANE (Partage en 2)</div>
          <div style="font-family:monospace; font-size:1.25rem; font-weight:900; color:#14532d;">${fmt(st.median)} ${esc(medSt.unit)}</div>
          <div style="font-size:0.74rem; color:#166534; font-weight:700;">Au moins 50 % ≤ et ≥</div>
        </div>
        <div style="background:#fffbeb; border:2px solid #d97706; border-radius:12px; padding:10px;">
          <div style="font-size:0.72rem; font-weight:900; color:#b45309;">ÉTENDUE (Max − Min)</div>
          <div style="font-family:monospace; font-size:1.25rem; font-weight:900; color:#92400e;">${fmt(st.etendue)} ${esc(medSt.unit)}</div>
          <div style="font-size:0.74rem; color:#92400e; font-weight:700;">${fmt(st.max)} − ${fmt(st.min)}</div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🔄 RITUEL TBI « VRAI / FAUX & CONTRE-EXEMPLE » (12 CARTES 4e)
   * ======================================================================== */
  const VF_CE_CARDS = [
    { cat: '📐 Géométrie', stmt: 'Si on double la longueur du côté d’un carré, on double aussi son aire.', isTrue: false, exp: 'FAUX ! Contre-exemple : carré de côté 3 cm → aire = 9 cm². Côté doublé = 6 cm → aire = 36 cm² (aire × 4, et non × 2).' },
    { cat: '📐 Géométrie', stmt: 'Dans un triangle rectangle, l’hypoténuse est toujours le côté le plus long.', isTrue: true, exp: 'VRAI ! Située en face de l’angle droit (90°), l’hypoténuse est toujours strictement plus longue que chacun des deux autres côtés.' },
    { cat: '± Relatifs', stmt: 'La somme de deux nombres négatifs est toujours un nombre négatif.', isTrue: true, exp: 'VRAI ! Exemple : (−4) + (−6) = −10 (on descend encore sur la droite graduée).' },
    { cat: '± Relatifs', stmt: 'Le produit de deux nombres négatifs est toujours un nombre négatif.', isTrue: false, exp: 'FAUX ! Contre-exemple : (−3) × (−5) = +15 (un produit de deux nombres de même signe est positif).' },
    { cat: '🍍 Fractions', stmt: 'Pour additionner deux fractions, il faut toujours qu’elles aient le même dénominateur.', isTrue: true, exp: 'VRAI ! On ne peut additionner des parts que si elles ont la même taille (même dénominateur).' },
    { cat: '🍍 Fractions', stmt: 'L’inverse d’un nombre relatif non nul a est toujours son opposé −a.', isTrue: false, exp: 'FAUX ! Contre-exemple : l’inverse de 4 est 1/4 (car 4 × 1/4 = 1), alors que son opposé est −4.' },
    { cat: '🌋 Puissances', stmt: 'Pour tout entier n, 10⁻ⁿ est un nombre négatif.', isTrue: false, exp: 'FAUX ! Contre-exemple : 10⁻² = 0,01 > 0. L’exposant négatif indique l’inverse d’une puissance de 10, pas un signe négatif.' },
    { cat: '🌋 Puissances', stmt: '10³ × 10⁴ est égal à 10⁷.', isTrue: true, exp: 'VRAI ! On additionne les exposants : 3 + 4 = 7 (1 000 × 10 000 = 10 000 000 = 10⁷).' },
    { cat: '⚖️ Calcul Littéral', stmt: 'Pour tout nombre x, l’égalité 3(x + 2) = 3x + 6 est vraie.', isTrue: true, exp: 'VRAI ! Distributivité simple : 3 × x + 3 × 2 = 3x + 6.' },
    { cat: '⚖️ Calcul Littéral', stmt: 'Pour tout nombre x, 2x + 3x est égal à 5x².', isTrue: false, exp: 'FAUX ! Contre-exemple : pour x = 2, 2×2 + 3×2 = 10, alors que 5 × 2² = 20. La bonne réduction est 5x.' },
    { cat: '🛍️ Proportionnalité', stmt: 'Un tarif de 12 € par kilogramme de letchis traduit une situation de proportionnalité.', isTrue: true, exp: 'VRAI ! Le prix est proportionnel à la masse (coefficient de proportionnalité = 12).' },
    { cat: '📊 Statistiques', stmt: 'La médiane d’une série est toujours égale à la moyenne de la série.', isTrue: false, exp: 'FAUX ! Contre-exemple : pour la série (1 ; 2 ; 100), la médiane vaut 2 alors que la moyenne vaut 103 ÷ 3 ≈ 34,3.' }
  ];
  const vfSt = { idx: 0, revealed: false };

  function openVfCounterExampleModal() {
    vfSt.revealed = false;
    let ov = document.getElementById('vfCounterOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'vfCounterOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:394; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeVfCounterExampleModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderVfCounterExampleModal();
  }

  function closeVfCounterExampleModal() {
    const ov = document.getElementById('vfCounterOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderVfCounterExampleModal() {
    const ov = document.getElementById('vfCounterOverlay');
    if (!ov || ov.style.display === 'none') return;
    const item = VF_CE_CARDS[vfSt.idx];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:840px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🔄 Vrai / Faux &amp; Contre-Exemple (${vfSt.idx + 1} / ${VF_CE_CARDS.length})</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="vfNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="vfNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="vfRand()">🎲</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeVfCounterExampleModal()">✕</button>
          </div>
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(item.cat)}</span>
        <div style="background:#0f172a; color:#ffffff; border-radius:16px; padding:22px; font-size:clamp(1.15rem, 2.3vw, 1.5rem); font-weight:900; line-height:1.45;">
          « ${esc(item.stmt)} »
        </div>

        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          <button type="button" class="btn btn-success" style="padding:9px 22px; font-size:0.96rem;" onclick="vfReveal()">✅ VRAI (Justifier)</button>
          <button type="button" class="btn btn-secondary" style="border-color:#dc2626; color:#991b1b; font-weight:900; padding:9px 22px; font-size:0.96rem;" onclick="vfReveal()">❌ FAUX (Donner un contre-exemple)</button>
        </div>

        ${vfSt.revealed ? `
          <div style="background:${item.isTrue ? '#dcfce7' : '#fee2e2'}; border:2px solid ${item.isTrue ? '#16a34a' : '#dc2626'}; border-radius:13px; padding:12px 16px; font-weight:900; color:${item.isTrue ? '#14532d' : '#991b1b'};">
            ${esc(item.exp)}
          </div>` : ''}
      </div>`;
  }

  /* ========================================================================
   * 3. 📄 GÉNÉRATEUR « FICHE D'ENTRAÎNEMENT DNB / PROBLÈMES GUIDÉS » (PDF A4)
   * ======================================================================== */
  const dnbGSt = { chId: '' };

  function openGuidedProblemsPdfModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'pythagore');
    dnbGSt.chId = chId || dnbGSt.chId || fallback;

    let ov = document.getElementById('guidedProbPdfOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'guidedProbPdfOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:395; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeGuidedProblemsPdfModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderGuidedProblemsPdfModal();
  }

  function closeGuidedProblemsPdfModal() {
    const ov = document.getElementById('guidedProbPdfOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderGuidedProblemsPdfModal() {
    const ov = document.getElementById('guidedProbPdfOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:660px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📄 Fiche Problèmes Guidés / Prépa DNB (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeGuidedProblemsPdfModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="gpPdfSetCh(this.value)">
            ${chapters.map(c => `<option value="${esc(c.id)}" ${dnbGSt.chId === c.id ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
        </label>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
          💡 Génère une fiche A4 de <strong>2 problèmes complets guidés étape par étape</strong> (avec coup de pouce méthodologique) + <strong>corrigé détaillé en page 2</strong>, éditable et copiable vers Docs / Word.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printGuidedProblemsPdf()">🖨️ Générer la Fiche Problèmes (PDF)</button>
        </div>
      </div>`;
  }

  function printGuidedProblemsPdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === dnbGSt.chId) || chapters[0];
    if (!ch) return;
    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    const qs = [];
    const seen = new Set();
    let guard = 0;
    while (qs.length < 4 && guard < 70 && gens.length) {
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
    const p1 = qs.slice(0, 2);
    const p2 = qs.slice(2, 4);

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Problèmes Guidés — ${esc(ch.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm 11mm; font-size: 9.6pt; line-height: 1.45; }
        .hdr { background: linear-gradient(120deg,#102b4c,#3730a3); color: #fff; border-radius: 11px; padding: 11px 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .pbox { border: 1.6px solid #cbd5e1; border-radius: 10px; padding: 10px 13px; margin-bottom: 11px; page-break-inside: avoid; }
        .hint { background: #eef2ff; border-left: 4px solid #4f46e5; padding: 6px 10px; border-radius: 0 7px 7px 0; font-size: 8.8pt; color: #1e1b4b; margin: 6px 0; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="hdr">
        <div>
          <div style="font-size:13pt; font-weight:900;">📄 Problèmes Guidés / Prépa Fin de 4<sup>e</sup> — ${esc(ch.tag)} : ${esc(ch.title)}</div>
          <div style="font-size:8.6pt; color:#c7d2fe;">Collège Paul Hermann • Rédige chaque étape et conclue par une phrase réponse</div>
        </div>
        <div style="font-size:9pt; font-weight:800;">Nom : _____________________</div>
      </div>

      <div class="pbox">
        <div style="font-weight:900; color:#1e3a8a; font-size:10.5pt;">🎯 Problème 1 — Mise en route guidée</div>
        <div class="hint">💡 <strong>Coup de pouce :</strong> Repère les données utiles, applique la règle du chapitre et vérifie l’unité.</div>
        <ol style="margin:6px 0; padding-left:18px;">
          ${p1.map(item => `<li style="margin-bottom:8px;">${item.q}<div style="color:#94a3b8; margin-top:4px;">.......................................................................................................................................</div></li>`).join('')}
        </ol>
      </div>

      <div class="pbox">
        <div style="font-weight:900; color:#1e3a8a; font-size:10.5pt;">🏆 Problème 2 — Approfondissement &amp; Justification</div>
        <div class="hint">💡 <strong>Coup de pouce :</strong> Détaille tes calculs intermédiaires avant de conclure.</div>
        <ol style="margin:6px 0; padding-left:18px;">
          ${p2.map(item => `<li style="margin-bottom:8px;">${item.q}<div style="color:#94a3b8; margin-top:4px;">.......................................................................................................................................</div></li>`).join('')}
        </ol>
      </div>

      <div class="page-break">
        <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">✅ Corrigé Détaillé — Problèmes Guidés (${esc(ch.tag)} : ${esc(ch.title)})</h2>
        <ol style="line-height:1.65;">
          ${qs.map(item => `<li><strong>${esc(item.cat)} :</strong> ${esc(stripHtml(item.q))} → <strong style="color:#15803d;">${item.a}</strong> ${item.detail ? `<em>(${esc(stripHtml(item.detail))})</em>` : ''}</li>`).join('')}
        </ol>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'medetendue', label: '📊 Médiane & Étendue', render: renderMedEtendueTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_medet',   cat: '🧱 Manip',  icon: '📊', label: 'Atelier Médiane, Étendue & Moyenne Comparées (Ch. 8)', kw: 'mediane etendue moyenne ordre croissant statistiques', run: () => window.openManipLab && window.openManipLab('medetendue') });
    window.registerCmdTool({ id: 'tool_vfce',    cat: '🔄 Rituel', icon: '🔄', label: 'Rituel « Vrai / Faux & Contre-Exemple » (12 cartes 4e)', kw: 'vrai faux contre exemple justification demonstration', run: openVfCounterExampleModal });
    window.registerCmdTool({ id: 'pdf_guidedpb', cat: '🖨️ PDF',    icon: '📄', label: 'Fiche Problèmes Guidés / Prépa DNB (PDF A4)', kw: 'problemes guides brevet dnb fiche pdf', run: () => openGuidedProblemsPdfModal() });
    window.registerCmdTool({ id: 'open_hist176', cat: '📜 Histoire', icon: '📜', label: 'Galerie « Les maths ont une histoire » (mathematiciens.html)', kw: 'histoire mathematiciens expose biographie', run: () => window.open('mathematiciens.html', '_blank', 'noopener') });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVfCounterExampleModal();
      closeGuidedProblemsPdfModal();
    }
  });

  // Expose minimal clean API
  window.mMedToggleSort = () => { medSt.sorted = !medSt.sorted; refreshManip(); };
  window.mMedPreset = (arr, u) => { medSt.raw = arr.slice(); medSt.unit = u; medSt.sorted = false; refreshManip(); };
  window.mMedAddVal = () => { if (medSt.raw.length < 9) { medSt.raw.push(Math.floor(Math.random() * 13) + 6); medSt.sorted = false; refreshManip(); } };

  window.openVfCounterExampleModal = openVfCounterExampleModal;
  window.closeVfCounterExampleModal = closeVfCounterExampleModal;
  window.vfNav = (d) => { vfSt.idx = (vfSt.idx + d + VF_CE_CARDS.length) % VF_CE_CARDS.length; vfSt.revealed = false; renderVfCounterExampleModal(); };
  window.vfRand = () => { vfSt.idx = Math.floor(Math.random() * VF_CE_CARDS.length); vfSt.revealed = false; renderVfCounterExampleModal(); };
  window.vfReveal = () => { vfSt.revealed = !vfSt.revealed; renderVfCounterExampleModal(); };

  window.openGuidedProblemsPdfModal = openGuidedProblemsPdfModal;
  window.closeGuidedProblemsPdfModal = closeGuidedProblemsPdfModal;
  window.gpPdfSetCh = (id) => { dnbGSt.chId = id; };
  window.printGuidedProblemsPdf = printGuidedProblemsPdf;
})();;
/* --- END js/v176_modules.js --- */

/* --- BEGIN js/ph_core_utils.js --- */
/* ==========================================================================
 * UTILITAIRES CENTRALISÉS v177 — Collège Paul Hermann (4e)
 *   - Échappement HTML, formatage numérique FR, nettoyage HTML
 *   - Gestionnaire unifié de modales accessibles (role="dialog", aria-modal, Esc)
 *   - Mini-suite d'auto-vérification console : window.runPhSelfTests()
 * ========================================================================== */
(function () {
  'use strict';

  function esc(s) {
    if (typeof window.escapeHtml === 'function') return window.escapeHtml(s);
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtFr(num, decimals = 2) {
    const n = Number(num);
    if (!Number.isFinite(n)) return '0';
    const f = Math.pow(10, decimals);
    return (Math.round(n * f) / f).toString().replace('.', ',');
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  function ensureModalOverlay(id, zIndex, onClose) {
    let ov = document.getElementById(id);
    if (!ov) {
      ov = document.createElement('div');
      ov.id = id;
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = `display:none; position:fixed; inset:0; z-index:${zIndex || 396}; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;`;
      ov.addEventListener('click', (e) => {
        if (e.target === ov && typeof onClose === 'function') onClose();
      });
      document.body.appendChild(ov);
    }
    return ov;
  }

  function runPhSelfTests() {
    const results = [];
    const check = (name, cond) => results.push({ name, ok: Boolean(cond) });
    check('esc() échappe <script>', esc('<a>&"') === '&lt;a&gt;&amp;&quot;');
    check('fmtFr(3.5) -> 3,5', fmtFr(3.5) === '3,5');
    check('fmtFr(1.666, 2) -> 1,67', fmtFr(1.666, 2) === '1,67');
    check('CHAPTERS chargé', typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS) && CHAPTERS.length > 0);
    check('registerManipTab disponible', typeof window.registerManipTab === 'function' || !!document.getElementById('aventurePanel'));
    const passed = results.filter(r => r.ok).length;
    console.table(results);
    return { passed, total: results.length, results };
  }

  window.PHUtils = Object.freeze({
    esc,
    fmtFr,
    stripHtml,
    ensureModalOverlay,
    runPhSelfTests
  });
  window.runPhSelfTests = runPhSelfTests;
})();;
/* --- END js/ph_core_utils.js --- */

/* --- BEGIN js/v177_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v177 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. 🧭 Lanceur « Séance Type REP+ (3 Temps) » (Cadre ritualisé anti-dispersion)
 *   2. 🔍 Atelier « Relecture Critique & Plausibilité » (Avant la calculatrice)
 * ========================================================================== */
(function () {
  'use strict';

  const U = window.PHUtils || {
    esc: (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
    ensureModalOverlay: (id, z, onClose) => {
      let ov = document.getElementById(id);
      if (!ov) {
        ov = document.createElement('div');
        ov.id = id;
        ov.style.cssText = `display:none; position:fixed; inset:0; z-index:${z}; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;`;
        ov.addEventListener('click', (e) => { if (e.target === ov && onClose) onClose(); });
        document.body.appendChild(ov);
      }
      return ov;
    }
  };

  /* ========================================================================
   * 1. 🧭 LANCEUR « SÉANCE TYPE REP+ (3 TEMPS) » (CADRE RITUALISÉ)
   * ======================================================================== */
  const repSt = {
    step: 1, // 1: Rituel (5 min), 2: Sens & Manipulation (25 min), 3: Trace & Bilan (10 min)
    rituelId: 'flash',
    manipId: 'moyverres'
  };

  const RITUELS_OPTS = [
    { id: 'flash',  lbl: '⚡ Questions Flash (5 min)',       run: () => window.openFlashModal && window.openFlashModal() },
    { id: 'piege',  lbl: '🧠 Piège ou Astuce ? (12 Q)',     run: () => window.openPiegeAstuceModal && window.openPiegeAstuceModal() },
    { id: 'vfce',   lbl: '🔄 Vrai / Faux & Contre-Exemple', run: () => window.openVfCounterExampleModal && window.openVfCounterExampleModal() },
    { id: 'intrus', lbl: '🧩 Trouve l’Intrus ! (Oral)',     run: () => window.openIntrusModal && window.openIntrusModal() },
    { id: 'est',    lbl: '📏 Estimation & Ordre de Grandeur', run: () => window.openEstimationModal && window.openEstimationModal() }
  ];

  const MANIPS_OPTS = [
    { id: 'moyverres',  lbl: '🥤 Moyenne par Égalisation (Verres)' },
    { id: 'medetendue', lbl: '📊 Médiane, Étendue & Moyenne' },
    { id: 'eqbal',      lbl: '⚖️ Équations à Balance (Ch. 5)' },
    { id: 'cosinus4e',  lbl: '📐 Cosinus & Triangle Rectangle (Ch. 11)' },
    { id: 'propgraph',  lbl: '⚖️ Proportionnalité & Repère (0;0)' },
    { id: 'volumes',    lbl: '🧊 Volumes Pyramide & Cône (÷3)' },
    { id: 'vitesse',    lbl: '🚗 Vitesse v=d/t & Durées' },
    { id: 'barres',     lbl: '🧱 Constructeur Modèles en Barres' }
  ];

  function openRepSessionModal() {
    const ov = U.ensureModalOverlay('repSessionOverlay', 396, closeRepSessionModal);
    ov.style.display = 'flex';
    renderRepSessionModal();
  }

  function closeRepSessionModal() {
    const ov = document.getElementById('repSessionOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderRepSessionModal() {
    const ov = document.getElementById('repSessionOverlay');
    if (!ov || ov.style.display === 'none') return;

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:860px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 24px; box-shadow:0 24px 60px rgba(0,0,0,0.52); display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">🧭 Cadre Ritualisé REP+ — Séance en 3 Temps (Anti-Dispersion)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeRepSessionModal()">✕ Fermer</button>
        </div>

        <div style="font-size:0.84rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:11px; padding:9px 12px;">
          💡 Un cadre fixe et rassurant pour les élèves : <strong>1 rituel court</strong> pour entrer en maths, <strong>1 manipulation visuelle</strong> pour donner du sens, puis <strong>1 trace écrite + relecture critique</strong>.
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:12px;">
          <!-- TEMPS 1 -->
          <div style="background:#eff6ff; border:2px solid #2563eb; border-radius:15px; padding:14px; display:flex; flex-direction:column; gap:9px;">
            <div style="font-size:0.74rem; font-weight:900; color:#1d4ed8; text-transform:uppercase;">⏱️ Temps 1 • Mise en route (5 min)</div>
            <select class="hub-select" style="width:100%;" onchange="repSet('rit',this.value)">
              ${RITUELS_OPTS.map(r => `<option value="${U.esc(r.id)}" ${repSt.rituelId === r.id ? 'selected' : ''}>${U.esc(r.lbl)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-primary" style="margin-top:auto;" onclick="repLaunch(1)">▶ Lancer le Rituel</button>
          </div>

          <!-- TEMPS 2 -->
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:15px; padding:14px; display:flex; flex-direction:column; gap:9px;">
            <div style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">🧱 Temps 2 • Sens &amp; Atelier (25 min)</div>
            <select class="hub-select" style="width:100%;" onchange="repSet('man',this.value)">
              ${MANIPS_OPTS.map(m => `<option value="${U.esc(m.id)}" ${repSt.manipId === m.id ? 'selected' : ''}>${U.esc(m.lbl)}</option>`).join('')}
            </select>
            <div style="display:flex; gap:6px; margin-top:auto;">
              <button type="button" class="btn btn-success" style="flex:1;" onclick="repLaunch(2)">▶ Manipuler</button>
              <button type="button" class="btn btn-secondary" onclick="closeRepSessionModal(); window.openAtelierChronoModal && window.openAtelierChronoModal();">⏱️ Chrono</button>
            </div>
          </div>

          <!-- TEMPS 3 -->
          <div style="background:#fffbeb; border:2px solid #d97706; border-radius:15px; padding:14px; display:flex; flex-direction:column; gap:9px;">
            <div style="font-size:0.74rem; font-weight:900; color:#92400e; text-transform:uppercase;">🔍 Temps 3 • Critique &amp; Bilan (10 min)</div>
            <div style="font-size:0.82rem; font-weight:700; color:#78350f;">Vérifier la plausibilité d’un résultat puis clôturer la séance avec le bilan Pronote.</div>
            <div style="display:flex; gap:6px; margin-top:auto; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" style="background:#d97706; border-color:#d97706; flex:1;" onclick="closeRepSessionModal(); openPlausibilityModal();">🔍 Plausibilité</button>
              <button type="button" class="btn btn-secondary" onclick="closeRepSessionModal(); window.openSessionBilanModal && window.openSessionBilanModal();">📊 Bilan</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🔍 ATELIER « RELECTURE CRITIQUE & PLAUSIBILITÉ » (AVANT CALCULATRICE)
   * ======================================================================== */
  const fmtMath = (s) => {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    let out = U.esc(s);
    out = out.replace(/\(([^()]+)\)\/\(([^()]+)\)/g, (_, a, b) => mkF(a, b));
    out = out.replace(/(?<![\w/])(\d+)\/(\d+)(?![\w/])/g, (_, a, b) => mkF(a, b));
    return out;
  };

  const PLAUS_CARDS = [
    // 1. Pythagore (4 Q)
    { cat: '📐 Pythagore', q: 'Dans ABC rectangle en A (AB = 6 cm, AC = 8 cm), un élève trouve BC = 100 cm à la calculatrice. Est-ce plausible ?', ok: false, exp: 'NON ! Il a oublié la racine carrée : BC² = 100, donc BC = √100 = 10 cm (un côté ne peut pas mesurer 100 cm quand les deux autres font 6 et 8 cm !).' },
    { cat: '📐 Pythagore', q: 'Dans EFG rectangle en E, l’hypoténuse mesure FG = 13 cm et EF = 5 cm. Un élève calcule EG = 15,2 cm. Est-ce plausible ?', ok: false, exp: 'NON ! L’hypoténuse [FG] = 13 cm doit toujours être le PLUS GRAND côté : un côté de l’angle droit ne peut pas mesurer 15,2 cm (il a additionné au lieu de soustraire : EG = √(169−25) = 12 cm).' },
    { cat: '📐 Pythagore', q: 'Dans un triangle rectangle dont les côtés de l’angle droit mesurent 5 cm et 7 cm, un élève trouve une hypoténuse d’environ 8,6 cm. Est-ce plausible ?', ok: true, exp: 'OUI ! 5² + 7² = 25 + 49 = 74, et √74 ≈ 8,6 cm (bien compris entre 8 et 9, et plus grand que 7 cm).' },
    { cat: '📐 Pythagore', q: 'Dans un triangle rectangle, les deux côtés de l’angle droit mesurent 9 cm et 12 cm. Un élève trouve une hypoténuse de 10 cm. Est-ce plausible ?', ok: false, exp: 'NON ! L’hypoténuse doit être strictement plus longue que 12 cm : √(81 + 144) = √225 = 15 cm.' },

    // 2. Cosinus & Thalès (4 Q)
    { cat: '📐 Cosinus & Thalès', q: 'Un élève trouve cos(Â) = 1,45 dans un triangle rectangle. Est-ce plausible ?', ok: false, exp: 'NON ! Le cosinus d’un angle aigu est toujours strictement compris entre 0 et 1 (car le côté adjacent est plus court que l’hypoténuse).' },
    { cat: '📐 Cosinus & Thalès', q: 'Dans une configuration de Thalès où le grand triangle est 2 fois plus grand que le petit (rapport 2), un segment initial de 3,5 cm devient 7 cm. Est-ce plausible ?', ok: true, exp: 'OUI ! 3,5 × 2 = 7 cm : un agrandissement de rapport 2 double bien toutes les longueurs.' },
    { cat: '📐 Cosinus & Thalès', q: 'Dans un triangle rectangle, l’hypoténuse vaut 12 cm et un élève calcule le côté adjacent : AB = 12 ÷ cos(30°) ≈ 13,9 cm. Est-ce plausible ?', ok: false, exp: 'NON ! Le côté adjacent ne peut pas être plus long que l’hypoténuse (12 cm). Il fallait multiplier : AB = 12 × cos(30°) ≈ 10,4 cm.' },
    { cat: '📐 Cosinus & Thalès', q: 'Dans une configuration de Thalès, M ∈ [AB] avec AM = 3 cm et AB = 9 cm. Un élève calcule MN = 4 cm sachant que BC = 12 cm. Est-ce plausible ?', ok: true, exp: 'OUI ! Le petit triangle est une réduction de rapport 3/9 = 1/3, et 12 × 1/3 = 4 cm.' },

    // 3. Vitesse & Durées (4 Q)
    { cat: '⏱️ Vitesse & Durées', q: 'Une voiture roule à 80 km/h pendant 1 h 30 min. Un élève trouve d = 120 km. Est-ce plausible ?', ok: true, exp: 'OUI ! En 1 h elle fait 80 km, en 30 min (demi-heure) elle fait 40 km → 80 + 40 = 120 km.' },
    { cat: '⏱️ Vitesse & Durées', q: 'Un élève calcule la vitesse moyenne d’un piéton qui se rend au collège Paul Hermann et trouve v = 48 km/h. Est-ce plausible ?', ok: false, exp: 'NON ! Un piéton marche autour de 4 à 5 km/h (48 km/h correspond à une voiture ou un scooter en ville !).' },
    { cat: '⏱️ Vitesse & Durées', q: 'Un avion parcourt 2 400 km en 3 heures. Un élève trouve une vitesse moyenne de 800 km/h. Est-ce plausible ?', ok: true, exp: 'OUI ! 2 400 ÷ 3 = 800 km/h, ce qui est exactement la vitesse de croisière d’un avion de ligne.' },
    { cat: '⏱️ Vitesse & Durées', q: 'Sur la route des Tamarins, une voiture met 45 min pour parcourir 60 km. Un élève trouve une vitesse de 45 km/h. Est-ce plausible ?', ok: false, exp: 'NON ! Elle fait déjà 60 km en MOINS d’une heure, donc sa vitesse dépasse forcément 60 km/h (ici 60 ÷ 0,75 = 80 km/h).' },

    // 4. Pourcentages & Prix (4 Q)
    { cat: '🛍️ Pourcentages & Prix', q: 'Un pull de 40 € est soldé à −25 %. Un élève annonce un nouveau prix de 10 €. Est-ce plausible ?', ok: false, exp: 'NON ! 10 € correspond au montant de la remise (le quart), pas au prix final ! Le nouveau prix est 40 − 10 = 30 €.' },
    { cat: '🛍️ Pourcentages & Prix', q: 'Un abonnement à 20 € augmente de 10 %. Un élève trouve un nouveau tarif de 22 €. Est-ce plausible ?', ok: true, exp: 'OUI ! 10 % de 20 € = 2 €, donc 20 + 2 = 22 € (cohérent : le prix a légèrement augmenté).' },
    { cat: '🛍️ Pourcentages & Prix', q: 'Après une réduction de 15 % sur un vélo à 200 €, un élève trouve un prix soldé de 230 €. Est-ce plausible ?', ok: false, exp: 'NON ! Après une réduction, le prix doit BAISSER (être inférieur à 200 €). L’élève a ajouté 30 € au lieu de les soustraire (prix correct : 170 €).' },
    { cat: '🛍️ Pourcentages & Prix', q: 'Un sac à 50 € bénéficie d’une réduction de 20 %. Un élève trouve un nouveau prix de 40 €. Est-ce plausible ?', ok: true, exp: 'OUI ! 20 % de 50 € = 10 € de remise → 50 − 10 = 40 €.' },

    // 5. Statistiques (4 Q)
    { cat: '📊 Statistiques', q: 'Les notes d’un élève sont 8 ; 10 ; 12 ; 14. Il trouve une moyenne de 16 / 20. Est-ce plausible ?', ok: false, exp: 'NON ! La moyenne d’une série est toujours comprise entre la plus petite valeur (8) et la plus grande (14). Ici elle vaut 11.' },
    { cat: '📊 Statistiques', q: 'Pour une série de températures comprises entre 19 °C et 31 °C à Saint-Pierre, un élève annonce une étendue de −12 °C. Est-ce plausible ?', ok: false, exp: 'NON ! L’étendue est « Maximum − Minimum », elle est toujours POSITIVE ou nulle : 31 − 19 = 12 °C.' },
    { cat: '📊 Statistiques', q: 'Dans la série 6 ; 9 ; 11 ; 13 ; 18, un élève trouve une médiane de 11. Est-ce plausible ?', ok: true, exp: 'OUI ! La série est rangée dans l’ordre croissant (5 valeurs) et 11 est bien la 3e valeur centrale.' },
    { cat: '📊 Statistiques', q: 'Dans une classe de 25 élèves, un élève additionne les fréquences de toutes les catégories et obtient un total de 125 %. Est-ce plausible ?', ok: false, exp: 'NON ! La somme de toutes les fréquences d’une série vaut toujours exactement 1 (soit 100 %).' },

    // 6. Probabilités (4 Q)
    { cat: '🎲 Probabilités', q: 'Un élève calcule la probabilité de tirer une boule rouge et trouve p = 1,2. Est-ce plausible ?', ok: false, exp: 'NON ! Une probabilité est toujours comprise entre 0 (impossible) et 1 (certain).' },
    { cat: '🎲 Probabilités', q: 'En lançant un dé équilibré à 6 faces, un élève trouve que la probabilité d’obtenir un multiple de 3 est 1/3. Est-ce plausible ?', ok: true, exp: 'OUI ! Les multiples de 3 sont 3 et 6 (2 issues sur 6), soit 2/6 = 1/3 ≈ 0,33 (bien entre 0 et 1).' },
    { cat: '🎲 Probabilités', q: 'Un élève calcule la probabilité d’un événement et obtient p = −0,25. Est-ce plausible ?', ok: false, exp: 'NON ! Une probabilité ne peut JAMAIS être négative (toujours 0 ≤ p ≤ 1).' },
    { cat: '🎲 Probabilités', q: 'Dans un sac contenant 4 billes vertes et 6 billes jaunes, un élève annonce une probabilité de 2/5 de tirer une bille verte. Est-ce plausible ?', ok: true, exp: 'OUI ! Il y a 10 billes au total : 4/10 = 2/5 = 0,4 (bien compris entre 0 et 1).' },

    // 7. Aires & Volumes (4 Q)
    { cat: '🧊 Aires & Volumes', q: 'Un cône a exactement la même base et la même hauteur qu’un cylindre de volume 90 cm³. Un élève trouve V_cône = 270 cm³. Est-ce plausible ?', ok: false, exp: 'NON ! Le cône est contenu dans le cylindre : son volume est 3 fois PLUS PETIT (90 ÷ 3 = 30 cm³), il a multiplié par 3 au lieu de diviser !' },
    { cat: '🧊 Aires & Volumes', q: 'Pour calculer l’aire d’un rectangle de 8 cm sur 5 cm, un élève trouve 40 cm². Est-ce plausible ?', ok: true, exp: 'OUI ! L × l = 8 × 5 = 40 cm² (unité d’aire cohérente).' },
    { cat: '🧊 Aires & Volumes', q: 'Un élève calcule le volume d’un pavé droit de dimensions 4 cm, 3 cm et 2 cm et trouve −24 cm³. Est-ce plausible ?', ok: false, exp: 'NON ! Une longueur, une aire ou un volume sont toujours strictement POSITIFS (ici 24 cm³).' },
    { cat: '🧊 Aires & Volumes', q: 'Une pyramide à base carrée de côté 6 cm et de hauteur 10 cm a un volume annoncé de 120 cm³. Est-ce plausible ?', ok: true, exp: 'OUI ! Aire de base = 6 × 6 = 36 cm², puis (36 × 10) ÷ 3 = 120 cm³.' },

    // 8. Relatifs & Fractions (4 Q)
    { cat: '± Relatifs & Fractions', q: 'Un élève calcule (−12) × (−5) et trouve −60. Est-ce plausible ?', ok: false, exp: 'NON ! Le produit de deux nombres de MÊME signe (deux négatifs) est toujours POSITIF : (−12) × (−5) = +60.' },
    { cat: '± Relatifs & Fractions', q: 'Un élève calcule 3/4 de 20 € et trouve 15 €. Est-ce plausible ?', ok: true, exp: 'OUI ! 3/4 est inférieur à 1 mais supérieur à la moitié (10 €) : (20 ÷ 4) × 3 = 15 €.' },
    { cat: '± Relatifs & Fractions', q: 'Un élève additionne deux nombres négatifs (−7) + (−9) et trouve +16. Est-ce plausible ?', ok: false, exp: 'NON ! La somme de deux nombres négatifs est toujours NÉGATIVE : (−7) + (−9) = −16.' },
    { cat: '± Relatifs & Fractions', q: 'Un élève calcule 1/2 + 1/4 et trouve 3/4. Est-ce plausible ?', ok: true, exp: 'OUI ! Une moitié plus un quart donne bien trois quarts : 2/4 + 1/4 = 3/4.' }
  ];

  // Générateur paramétrique de complément pour garantir exactement 10 ou 15 Q même si l'enseignant filtre 1 seul thème
  function genPlausDynamic(cat) {
    const r = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
    const pk = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const wantTrue = Math.random() < 0.42;

    if (cat === '📐 Pythagore') {
      const a = r(3, 9), b = r(4, 11);
      const c2 = a * a + b * b;
      const c = Math.round(Math.sqrt(c2) * 10) / 10;
      if (wantTrue) {
        return { cat, q: `Dans un triangle rectangle dont les côtés de l’angle droit mesurent ${a} cm et ${b} cm, un élève trouve une hypoténuse d’environ ${String(c).replace('.', ',')} cm. Est-ce plausible ?`, ok: true, exp: `OUI ! ${a}² + ${b}² = ${c2} et √${c2} ≈ ${String(c).replace('.', ',')} cm (bien plus grand que ${Math.max(a, b)} cm).` };
      }
      const wrong = Math.random() < 0.5 ? c2 : Math.max(2, Math.min(a, b) - 1);
      return { cat, q: `Dans un triangle rectangle de côtés de l’angle droit ${a} cm et ${b} cm, un élève trouve une hypoténuse de ${wrong} cm. Est-ce plausible ?`, ok: false, exp: wrong === c2 ? `NON ! Il a oublié la racine carrée : c² = ${c2}, donc c = √${c2} ≈ ${String(c).replace('.', ',')} cm.` : `NON ! L’hypoténuse est toujours le plus grand côté : elle doit dépasser ${Math.max(a, b)} cm !` };
    }
    if (cat === '📐 Cosinus & Thalès') {
      if (wantTrue) {
        const hyp = pk([8, 10, 12, 15, 20]);
        const adj = Math.round(hyp * 0.8 * 10) / 10;
        return { cat, q: `Dans un triangle rectangle d’hypoténuse ${hyp} cm, un élève trouve un côté adjacent de ${String(adj).replace('.', ',')} cm pour un angle aigu. Est-ce plausible ?`, ok: true, exp: `OUI ! Le côté adjacent (${String(adj).replace('.', ',')} cm) est bien strictement inférieur à l’hypoténuse (${hyp} cm).` };
      }
      const badCos = pk(['1,15', '1,32', '1,8', '−0,4']);
      return { cat, q: `Un élève calcule le cosinus d’un angle aigu dans un triangle rectangle et obtient cos(Â) = ${badCos}. Est-ce plausible ?`, ok: false, exp: `NON ! Pour un angle aigu, 0 < cos(Â) < 1 obligatoirement.` };
    }
    if (cat === '⏱️ Vitesse & Durées') {
      const v = pk([60, 80, 90, 100]);
      const d = v * 1.5;
      if (wantTrue) {
        return { cat, q: `Une voiture roule à ${v} km/h pendant 1 h 30 min. Un élève trouve une distance de ${d} km. Est-ce plausible ?`, ok: true, exp: `OUI ! 1 h 30 min = 1,5 h, et ${v} × 1,5 = ${d} km.` };
      }
      const badD = Math.round(v * 0.6);
      return { cat, q: `Une voiture roule à ${v} km/h pendant 1 h 30 min. Un élève trouve qu’elle parcourt ${badD} km. Est-ce plausible ?`, ok: false, exp: `NON ! En 1 heure elle fait déjà ${v} km, donc en 1 h 30 min elle parcourt forcément plus que ${v} km (ici ${d} km).` };
    }
    if (cat === '🛍️ Pourcentages & Prix') {
      const p = pk([40, 60, 80, 120, 160]);
      const rem = p * 0.25;
      if (wantTrue) {
        return { cat, q: `Un article de ${p} € est soldé à −25 %. Un élève trouve un nouveau prix de ${p - rem} €. Est-ce plausible ?`, ok: true, exp: `OUI ! 25 % = 1/4 de ${p} € = ${rem} € de remise → ${p} − ${rem} = ${p - rem} €.` };
      }
      const badP = p + rem;
      return { cat, q: `Un article de ${p} € baisse de 25 %. Un élève annonce un nouveau prix de ${badP} €. Est-ce plausible ?`, ok: false, exp: `NON ! Après une baisse, le prix doit être INFÉRIEUR à ${p} € (l’élève a ajouté la remise au lieu de la soustraire : prix = ${p - rem} €).` };
    }
    if (cat === '📊 Statistiques') {
      const n1 = r(6, 10), n2 = n1 + 2, n3 = n2 + 2, n4 = n3 + 2;
      const moy = (n1 + n2 + n3 + n4) / 4;
      if (wantTrue) {
        return { cat, q: `Les notes d’un élève sont ${n1} ; ${n2} ; ${n3} ; ${n4}. Il trouve une moyenne de ${moy} / 20. Est-ce plausible ?`, ok: true, exp: `OUI ! ${moy} est bien compris entre ${n1} et ${n4} (et exactement égal au centre de la série).` };
      }
      const badM = n4 + 2;
      return { cat, q: `Les notes d’un élève sont ${n1} ; ${n2} ; ${n3} ; ${n4}. Il trouve une moyenne de ${badM} / 20. Est-ce plausible ?`, ok: false, exp: `NON ! Une moyenne ne peut jamais dépasser la plus grande note (${n4}). Ici elle vaut ${moy}.` };
    }
    if (cat === '🎲 Probabilités') {
      if (wantTrue) {
        const a = r(1, 4), b = r(a + 1, 9);
        return { cat, q: `Dans un tirage au hasard, un élève trouve une probabilité égale à ${a}/${b}. Est-ce plausible ?`, ok: true, exp: `OUI ! Comme ${a} < ${b}, la fraction ${a}/${b} est bien comprise entre 0 et 1.` };
      }
      const a = r(6, 11), b = r(2, 5);
      return { cat, q: `Dans une expérience aléatoire, un élève trouve une probabilité égale à ${a}/${b}. Est-ce plausible ?`, ok: false, exp: `NON ! Comme ${a} > ${b}, ${a}/${b} est supérieur à 1, ce qui est impossible pour une probabilité.` };
    }
    if (cat === '🧊 Aires & Volumes') {
      const vCyl = pk([30, 60, 90, 120, 150]);
      if (wantTrue) {
        return { cat, q: `Un cylindre a un volume de ${vCyl} cm³. Un cône de même base et même hauteur a un volume annoncé de ${vCyl / 3} cm³. Est-ce plausible ?`, ok: true, exp: `OUI ! Le volume du cône est 3 fois plus petit : ${vCyl} ÷ 3 = ${vCyl / 3} cm³.` };
      }
      return { cat, q: `Un cylindre a un volume de ${vCyl} cm³. Un élève trouve qu’un cône de même base et même hauteur a un volume de ${vCyl * 3} cm³. Est-ce plausible ?`, ok: false, exp: `NON ! Le cône rentre DANS le cylindre : son volume vaut ${vCyl} ÷ 3 = ${vCyl / 3} cm³ (pas × 3 !).` };
    }
    // Relatifs & Fractions
    const a = r(3, 9), b = r(2, 8);
    if (wantTrue) {
      return { cat: '± Relatifs & Fractions', q: `Un élève calcule (−${a}) × (−${b}) et trouve +${a * b}. Est-ce plausible ?`, ok: true, exp: `OUI ! Produit de deux nombres de même signe → résultat positif (+${a * b}).` };
    }
    return { cat: '± Relatifs & Fractions', q: `Un élève calcule (−${a}) × (−${b}) et trouve −${a * b}. Est-ce plausible ?`, ok: false, exp: `NON ! Le produit de deux nombres négatifs est toujours POSITIF (+${a * b}).` };
  }

  const plSt = {
    selectedThemes: [], // vide = tous
    limit: 10,          // 6 | 10 | 15 | 0 (toutes)
    shuffleMode: true,
    deck: [],
    results: [],
    idx: 0,
    picked: null,
    done: false,
    score: 0
  };

  function buildPlausDeck() {
    const activeCats = plSt.selectedThemes.length
      ? [...plSt.selectedThemes]
      : [...new Set(PLAUS_CARDS.map(c => c.cat))];
    let pool = plSt.selectedThemes.length
      ? PLAUS_CARDS.filter(c => plSt.selectedThemes.includes(c.cat))
      : [...PLAUS_CARDS];
    if (!pool.length) pool = [...PLAUS_CARDS];
    if (plSt.shuffleMode) {
      pool = [...pool];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
    }
    if (plSt.limit > 0) {
      const deck = pool.slice(0, plSt.limit);
      // Si l'utilisateur demande 10 ou 15 Q sur 1 seul thème, compléter automatiquement par le générateur paramétrique
      const seenQ = new Set(deck.map(x => x.q));
      let guard = 0;
      while (deck.length < plSt.limit && guard < 80) {
        guard++;
        const cat = activeCats[deck.length % activeCats.length];
        const dyn = genPlausDynamic(cat);
        if (!seenQ.has(dyn.q)) {
          seenQ.add(dyn.q);
          deck.push(dyn);
        }
      }
      plSt.deck = deck;
    } else {
      plSt.deck = pool;
    }
    plSt.results = Array(plSt.deck.length).fill(null);
    plSt.idx = 0;
    plSt.picked = null;
    plSt.done = false;
    plSt.score = 0;
  }

  function openPlausibilityModal() {
    if (!plSt.deck.length) buildPlausDeck();
    const ov = U.ensureModalOverlay('plausibilityOverlay', 397, closePlausibilityModal);
    ov.style.display = 'flex';
    renderPlausibilityModal();
  }

  function closePlausibilityModal() {
    const ov = document.getElementById('plausibilityOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderPlausibilityModal() {
    const ov = document.getElementById('plausibilityOverlay');
    if (!ov || ov.style.display === 'none') return;
    if (!plSt.deck.length) buildPlausDeck();
    const allThemes = [...new Set(PLAUS_CARDS.map(c => c.cat))];

    const paramsHtml = `
      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; justify-content:space-between;">
          <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
            <span style="font-size:0.76rem; font-weight:900; color:#475569;">⚙️ Série :</span>
            ${[6, 10, 15, 0].map(n => `<button type="button" class="ritual-chip-btn ${plSt.limit === n ? 'is-on' : ''}" onclick="plSetLimit(${n})">${n === 0 ? `Toutes (${PLAUS_CARDS.length})` : `${n} Q`}</button>`).join('')}
            <button type="button" class="ritual-chip-btn ${plSt.shuffleMode ? 'is-on' : ''}" onclick="plToggleShuffle()">${plSt.shuffleMode ? '🔀 Aléatoire' : '📋 Ordonné'}</button>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="plRestart()">🔄 Nouvelle série</button>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
          <span style="font-size:0.76rem; font-weight:900; color:#475569;">Thèmes :</span>
          <button type="button" class="ritual-chip-btn ${plSt.selectedThemes.length === 0 ? 'is-on' : ''}" onclick="plToggleTheme('all')">Tous</button>
          ${allThemes.map(t => `<button type="button" class="ritual-chip-btn ${plSt.selectedThemes.includes(t) ? 'is-on' : ''}" onclick="plToggleTheme('${U.esc(t)}')">${U.esc(t)}</button>`).join('')}
        </div>
      </div>`;

    if (plSt.done) {
      const pct = Math.round((plSt.score / Math.max(1, plSt.deck.length)) * 100);
      ov.innerHTML = `
        <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:880px; width:100%; max-height:92vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
            <strong style="font-size:1.1rem; color:#1e3a8a;">🔍 Bilan — Relecture Critique &amp; Plausibilité</strong>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closePlausibilityModal()">✕</button>
          </div>
          ${paramsHtml}
          <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:24px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
            <div style="font-size:2.4rem;">🔍🏆</div>
            <div style="font-size:1.3rem; font-weight:900; color:#1e1b4b;">Score Esprit Critique : ${plSt.score} / ${plSt.deck.length} (${pct} %)</div>
            <button type="button" class="btn btn-primary" onclick="plRestart()">🔄 Lancer une nouvelle série</button>
          </div>
        </div>`;
      return;
    }

    const item = plSt.deck[plSt.idx];
    const revealed = plSt.picked !== null;
    const isRight = revealed && (plSt.picked === item.ok);

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:880px; width:100%; max-height:92vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🔍 Relecture Critique : « Ce résultat est-il plausible ? » (${plSt.idx + 1} / ${plSt.deck.length})</strong>
          <div style="display:flex; gap:6px; align-items:center;">
            <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${plSt.score}</span>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="plNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="plNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closePlausibilityModal()">✕</button>
          </div>
        </div>

        ${paramsHtml}

        <div style="display:flex; gap:4px; align-items:center;">
          ${plSt.results.map((r, i) => {
            const bg = r === true ? '#16a34a' : (r === false ? '#dc2626' : (i === plSt.idx ? '#4f46e5' : 'var(--border-color,#cbd5e1)'));
            return `<span style="flex:1; height:7px; border-radius:999px; background:${bg}; opacity:${i === plSt.idx ? 1 : (r === null ? 0.45 : 0.92)};"></span>`;
          }).join('')}
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${U.esc(item.cat)}</span>
        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:16px; padding:22px; font-size:clamp(1.12rem, 2.2vw, 1.46rem); font-weight:900; line-height:1.48;">
          ${fmtMath(item.q)}
        </div>

        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          <button type="button" ${revealed ? 'disabled' : ''} class="btn btn-success" style="padding:10px 22px; font-size:0.98rem;" onclick="plPick(true)">✅ Oui, plausible</button>
          <button type="button" ${revealed ? 'disabled' : ''} class="btn btn-danger" style="padding:10px 22px; font-size:0.98rem;" onclick="plPick(false)">🚨 Non, impossible !</button>
        </div>

        ${revealed ? `
          <div style="background:${item.ok ? '#dcfce7' : '#fee2e2'}; border:2px solid ${item.ok ? '#16a34a' : '#dc2626'}; border-radius:13px; padding:13px 16px; color:${item.ok ? '#14532d' : '#991b1b'}; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="flex:1; font-weight:800; line-height:1.5;">
              <div style="font-size:0.98rem; font-weight:900; margin-bottom:3px;">
                ${isRight ? '🎉 Bien vu !' : '💡 Piège repéré !'} — ${item.ok ? '✅ Ce résultat est bien PLAUSIBLE' : '🚨 Ce résultat est IMPOSSIBLE'}
              </div>
              <div>${fmtMath(item.exp)}</div>
            </div>
            <button type="button" class="btn btn-primary" onclick="plNext()">${plSt.idx < plSt.deck.length - 1 ? 'Suivante →' : 'Voir le bilan 🏆'}</button>
          </div>` : ''}
      </div>`;
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_rep3t',  cat: '🧭 REP+',   icon: '🧭', label: 'Séance Type REP+ en 3 Temps (Rituel → Manip → Bilan)', kw: 'rep seance type 3 temps rituel cadre dispersion', run: openRepSessionModal });
    window.registerCmdTool({ id: 'tool_plaus',  cat: '🔍 Rituel', icon: '🔍', label: 'Relecture Critique : « Ce résultat est-il plausible ? » (32+ Q • Paramétrable)', kw: 'relecture critique plausible ordre grandeur calculatrice verifier', run: openPlausibilityModal });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeRepSessionModal();
      closePlausibilityModal();
    }
  });

  window.openRepSessionModal = openRepSessionModal;
  window.closeRepSessionModal = closeRepSessionModal;
  window.repSet = (k, v) => { if (k === 'rit') repSt.rituelId = v; else repSt.manipId = v; };
  window.repLaunch = (t) => {
    closeRepSessionModal();
    if (t === 1) {
      const r = RITUELS_OPTS.find(x => x.id === repSt.rituelId) || RITUELS_OPTS[0];
      if (r && r.run) r.run();
    } else if (t === 2) {
      if (typeof window.openManipLab === 'function') window.openManipLab(repSt.manipId);
    }
  };

  window.openPlausibilityModal = openPlausibilityModal;
  window.closePlausibilityModal = closePlausibilityModal;
  window.plToggleTheme = (t) => {
    if (t === 'all') plSt.selectedThemes = [];
    else {
      const i = plSt.selectedThemes.indexOf(t);
      if (i !== -1) plSt.selectedThemes.splice(i, 1);
      else plSt.selectedThemes.push(t);
    }
    buildPlausDeck(); renderPlausibilityModal();
  };
  window.plSetLimit = (n) => { plSt.limit = Number(n) || 0; buildPlausDeck(); renderPlausibilityModal(); };
  window.plToggleShuffle = () => { plSt.shuffleMode = !plSt.shuffleMode; buildPlausDeck(); renderPlausibilityModal(); };
  window.plRestart = () => { buildPlausDeck(); renderPlausibilityModal(); };
  window.plPick = (choiceBool) => {
    if (plSt.picked !== null || plSt.done) return;
    const item = plSt.deck[plSt.idx];
    plSt.picked = !!choiceBool;
    const ok = (item && plSt.picked === item.ok);
    plSt.results[plSt.idx] = ok;
    if (ok) plSt.score++;
    renderPlausibilityModal();
  };
  window.plNext = () => {
    if (plSt.idx < plSt.deck.length - 1) { plSt.idx++; plSt.picked = null; }
    else { plSt.done = true; }
    renderPlausibilityModal();
  };
  window.plNav = (d) => {
    if (!plSt.deck.length) return;
    plSt.done = false;
    plSt.idx = (plSt.idx + d + plSt.deck.length) % plSt.deck.length;
    plSt.picked = null;
    renderPlausibilityModal();
  };
  window.plReveal = () => { const item = plSt.deck[plSt.idx]; if (item) plSt.picked = item.ok; renderPlausibilityModal(); };
})();;
/* --- END js/v177_modules.js --- */

/* --- BEGIN js/v179_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v179 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. 📘 Générateur « Fiche Leçon & Exercices REP+ (2p A4 + Corrigé) »
 *      (Modèle Collège Paul Hermann : Objectifs, Vocabulaire, Je retiens,
 *       Parcours Bronze/Argent/Or, L'erreur de Mathis, Je le dis à mon voisin,
 *       Problème La Réunion en 4 étapes & Auto-évaluation # Mon bilan)
 *   2. 🏁 Générateur « Fiche Bilan de Chapitre REP+ (2p A4 + Corrigé) »
 *      (Modèle Collège Paul Hermann : Objectifs, Vocabulaire, Je retiens,
 *       Exercices par objectif, Vrai/Faux avec exemple, L'erreur de Maëlys,
 *       Je le dis à mon voisin, Problème d'ouverture & Auto-évaluation # Mon bilan)
 * ========================================================================== */
(function () {
  'use strict';

  const U = window.PHUtils || {
    esc: (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
    stripHtml: (h) => { const d = document.createElement('div'); d.innerHTML = String(h || ''); return (d.textContent || d.innerText || '').replace(/\s+/g, ' ').trim(); },
    ensureModalOverlay: (id, z, onClose) => {
      let ov = document.getElementById(id);
      if (!ov) {
        ov = document.createElement('div');
        ov.id = id;
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.style.cssText = `display:none; position:fixed; inset:0; z-index:${z}; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;`;
        ov.addEventListener('click', (e) => { if (e.target === ov && onClose) onClose(); });
        document.body.appendChild(ov);
      }
      return ov;
    }
  };

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  function getChapterObjectifs(ch) {
    const list = (typeof OBJECTIFS_4E !== 'undefined' && Array.isArray(OBJECTIFS_4E)) ? OBJECTIFS_4E : [];
    const found = list.find(o => o.chapterId === ch.id);
    if (found && Array.isArray(found.items) && found.items.length) {
      return found.items.map(it => it.text);
    }
    return [
      `Comprendre et utiliser le vocabulaire et les propriétés de : ${ch.title}.`,
      `Appliquer la méthode du chapitre sur des calculs ou figures simples.`,
      `Résoudre un problème concret et rédiger une justification claire.`
    ];
  }

  function getChapterErrorCase(ch, fallbackName) {
    const bank = (typeof ERROR_BANK !== 'undefined' && Array.isArray(ERROR_BANK)) ? ERROR_BANK : [];
    const matches = bank.filter(e => e.chapterId === ch.id);
    if (matches.length && typeof matches[0].generate === 'function') {
      try {
        const g = matches[0].generate();
        const rawCopy = U.stripHtml(g.copieEleve || g.wrongAns || '');
        const rawStmt = U.stripHtml(g.enonce || '');
        return {
          title: matches[0].title || 'Erreur fréquente',
          statement: rawStmt,
          wrongWork: rawCopy ? `${rawStmt ? rawStmt + ' → ' : ''}${rawCopy}` : `${fallbackName} a écrit directement un résultat sans vérifier la règle ni l’unité.`,
          explanation: U.stripHtml(g.erreurHtml || g.reflexe || 'Il faut vérifier les conditions et appliquer la méthode du cours.')
        };
      } catch (e) {}
    }
    return {
      title: 'Oubli d’une étape de méthode',
      statement: `Application directe sur ${ch.title}.`,
      wrongWork: `${fallbackName} a écrit directement un résultat sans vérifier la règle ni l’unité.`,
      explanation: `On pose d’abord les données du problème, on applique la propriété du cours étape par étape, puis on vérifie la cohérence du résultat.`
    };
  }

  // Banque de problèmes contextualisés à La Réunion
  const REUNION_PROBLEMS = {
    'relatifs': {
      title: 'Une nuit froide dans les Hauts de La Réunion',
      statement: 'Une nuit de juillet, on relève ces températures : Piton des Neiges : −4 °C • Maïdo : −1 °C • Pas de Bellecombe : −2,5 °C • Plaine des Cafres : 3 °C • Cilaos : 5 °C. Où a-t-il fait le plus froid ? Range les températures dans l’ordre croissant.',
      bilanTitle: 'De l’océan Indien au Piton des Neiges',
      bilanStatement: 'Voici des altitudes à La Réunion (niveau de la mer = 0 m) : Piton des Neiges : 3 070 m • Piton de la Fournaise : 2 632 m • Plage de l’Ermitage : 0 m • Plongeur à Saint-Leu : 40 m sous la mer • Tortue : 3 m sous la mer • Fond de l’océan : 4 000 m sous la mer. a) Écris chaque altitude avec un nombre relatif puis range-les dans l’ordre croissant. b) Qui est le plus loin du niveau de la mer : le sommet du Piton des Neiges ou le fond de l’océan ?',
      answer: 'Plus froid au Piton des Neiges (−4 °C) : −4 < −2,5 < −1 < 3 < 5. | Bilan : −4 000 < −40 < −3 < 0 < 2 632 < 3 070 ; le fond de l’océan (|−4 000| = 4 000 m) est plus loin du niveau de la mer que le Piton des Neiges (3 070 m).'
    },
    'pythagore': {
      title: 'La passerelle du lagon de Saint-Pierre',
      statement: 'Pour franchir un bassin rectangulaire de 12 m de long sur 5 m de large près du front de mer de Saint-Pierre, on installe une passerelle en bois en diagonale. Quelle est la longueur exacte de cette passerelle ?',
      bilanTitle: 'Randonnée vers le Piton de la Fournaise',
      bilanStatement: 'Un sentier rectiligne relie le Pas de Bellecombe au Formica Leo : sur la carte, le déplacement horizontal est de 800 m et le dénivelé vertical est de 600 m. Calcule la longueur réelle parcourue en ligne droite.',
      answer: '12² + 5² = 144 + 25 = 169 → √169 = 13 m. | Bilan : 800² + 600² = 1 000 000 → √1 000 000 = 1 000 m (1 km).'
    },
    'produit-en-croix': {
      title: 'Marché forain de Saint-Pierre — Letchis & Ananas Victoria',
      statement: 'Au marché forain de Saint-Pierre, 3 kg de letchis coûtent 10,50 €. Quel est le prix pour 5 kg de letchis ? Quelle masse peut-on acheter avec 24,50 € ?',
      bilanTitle: 'Préparation d’un rougail pour la fête du collège Paul Hermann',
      bilanStatement: 'Pour 12 élèves, il faut 1,8 kg de tomates et 900 g de riz. Calcule les quantités nécessaires pour une classe de 28 élèves.',
      answer: 'Prix pour 5 kg = (10,50 × 5) ÷ 3 = 17,50 € ; masse pour 24,50 € = (24,50 × 3) ÷ 10,50 = 7 kg. | Bilan : tomates = 4,2 kg ; riz = 2 100 g (2,1 kg).'
    },
    'fractions': {
      title: 'Partage de gâteaux patate à la récréation',
      statement: 'Lors d’un goûter au collège Paul Hermann, une classe mange 1/3 d’un gâteau patate le matin puis 1/4 à la pause suivante. Quelle fraction du gâteau a été mangée ? Quelle fraction reste-t-il ?',
      bilanTitle: 'Budget d’une sortie pédagogique à Kelonia (Saint-Leu)',
      bilanStatement: 'Pour financer une sortie à Kelonia, le foyer paie 2/5 du coût total, la vente de gâteaux couvre 1/4 et les familles paient le reste. Quelle fraction du prix total reste à la charge des familles ? Si le coût total est de 600 €, combien paient les familles ?',
      answer: '1/3 + 1/4 = 4/12 + 3/12 = 7/12 mangés ; il reste 5/12. | Bilan : 2/5 + 1/4 = 8/20 + 5/20 = 13/20 ; reste 7/20 soit (7/20) × 600 = 210 €.'
    },
    'thales': {
      title: 'Mesurer la hauteur d’un palmiste à Terre-Sainte',
      statement: 'Un bâton vertical de 1,6 m projette au sol une ombre de 2 m. Au même moment, un palmiste projette une ombre de 10 m. En considérant les rayons du soleil parallèles, calcule la hauteur du palmiste.',
      bilanTitle: 'La rampe d’accès du gymnase de Saint-Pierre',
      bilanStatement: 'Une rampe inclinée de longueur totale 12 m s’élève à une hauteur de 1,8 m à son extrémité. On place un poteau vertical de soutien à 4 m du début de la rampe. Quelle doit être la hauteur de ce poteau ?',
      answer: 'Hauteur = (1,6 × 10) ÷ 2 = 8 m. | Bilan : (4 ÷ 12) × 1,8 = 0,6 m (60 cm).'
    },
    'statistiques': {
      title: 'Températures relevées pendant une semaine à Saint-Pierre',
      statement: 'Voici les températures maximales relevées durant 7 jours à Saint-Pierre (en °C) : 26 ; 29 ; 27 ; 31 ; 28 ; 27 ; 28. Calcule la température moyenne, détermine la médiane puis calcule l’étendue de cette série.',
      bilanTitle: 'Notes d’un contrôle commun de 4e au collège Paul Hermann',
      bilanStatement: 'Voici les notes d’un groupe de 8 élèves sur 20 : 9 ; 14 ; 11 ; 16 ; 8 ; 13 ; 15 ; 10. Calcule la moyenne du groupe, détermine la médiane et l’étendue, puis explique ce que signifie la médiane.',
      answer: 'Série ordonnée : 26 ; 27 ; 27 ; 28 ; 28 ; 29 ; 31 → Moyenne = 196 ÷ 7 = 28 °C ; Médiane = 28 °C ; Étendue = 31 − 26 = 5 °C. | Bilan : ordonnée 8;9;10;11;13;14;15;16 → Moyenne = 12 ; Médiane = 12 ; Étendue = 8.'
    }
  };

  function getReunionProblem(ch) {
    if (REUNION_PROBLEMS[ch.id]) return REUNION_PROBLEMS[ch.id];
    return {
      title: `Défi au Collège Paul Hermann (Saint-Pierre) — ${ch.title}`,
      statement: `Dans le cadre d’un projet scientifique au collège Paul Hermann à Saint-Pierre, les élèves de 4e utilisent les outils du chapitre « ${ch.title} » pour vérifier les mesures d’un relevé de terrain. Repère les données utiles, applique la méthode du chapitre et rédige ta réponse complète.`,
      bilanTitle: `Synthèse du chapitre — Mission à La Réunion (${ch.title})`,
      bilanStatement: `Pour préparer la sortie pédagogique entre Saint-Pierre et le Piton de la Fournaise, mobilise les méthodes du chapitre « ${ch.title} » afin de justifier chaque étape de calcul et vérifier la cohérence de ton résultat final.`,
      answer: `Démarche structurée en 4 étapes (lecture des données, représentation, calcul/propriété du chapitre, phrase réponse avec unité).`
    };
  }

  function extractChapterData(ch) {
    const objectifs = getChapterObjectifs(ch);
    const errCase = getChapterErrorCase(ch, 'Mathis');
    const errCaseBilan = getChapterErrorCase(ch, 'Maëlys');
    const pb = getReunionProblem(ch);

    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    const pool = [];
    const seen = new Set();
    let guard = 0;
    while (pool.length < 18 && guard < 160 && gens.length) {
      guard++;
      try {
        const it = gens[guard % gens.length]();
        if (it && it.question && it.answer) {
          const qt = U.stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            pool.push({
              cat: it.category || ch.title,
              qHtml: it.question,
              qTxt: qt,
              ans: String(it.answer),
              detail: it.detail ? U.stripHtml(it.detail) : ''
            });
          }
        }
      } catch (e) {}
    }

    const vocabList = [
      { term: ch.title, def: `Notion centrale étudiée dans le ${ch.tag.toLowerCase()} de 4e.` },
      { term: 'Propriété / Méthode', def: `Règle mathématique permettant de calculer ou de justifier un résultat.` },
      { term: 'Données / Hypothèses', def: `Informations connues au départ dans l’énoncé ou sur la figure.` },
      { term: 'Conclure', def: `Rédiger la phrase réponse finale en vérifiant l’unité et l’ordre de grandeur.` }
    ];
    if (ch.id === 'relatifs') {
      vocabList[0] = { term: 'nombre relatif', def: 'nombre positif (+3) ou négatif (−7) ; 0 est à la fois positif et négatif.' };
      vocabList[1] = { term: 'opposés', def: 'deux nombres dont la somme vaut 0 : 5 + (−5) = 0.' };
      vocabList[2] = { term: 'règle des signes', def: 'produit/quotient : même signe → (+) ; signes contraires → (−).' };
      vocabList[3] = { term: 'priorités', def: 'parenthèses, puis × et ÷, enfin + et − de gauche à droite.' };
    } else if (ch.id === 'pythagore') {
      vocabList[0] = { term: 'hypoténuse', def: 'côté opposé à l’angle droit dans un triangle rectangle (le plus grand côté).' };
      vocabList[1] = { term: 'carré d’un nombre', def: 'a² = a × a (exemple : 6² = 6 × 6 = 36).' };
      vocabList[2] = { term: 'racine carrée (√)', def: '√36 = 6 car 6 × 6 = 36 et 6 > 0.' };
      vocabList[3] = { term: 'réciproque / contraposée', def: 'permet de prouver qu’un triangle est rectangle (ou ne l’est pas).' };
    } else if (ch.id === 'thales') {
      vocabList[0] = { term: 'droites parallèles', def: 'droites qui ne se coupent jamais, condition indispensable pour Thalès.' };
      vocabList[1] = { term: 'triangles emboîtés', def: 'petit triangle AMN inscrit dans le grand triangle ABC avec (MN) // (BC).' };
      vocabList[2] = { term: 'rapports égaux', def: 'AM / AB = AN / AC = MN / BC (côtés proportionnels).' };
      vocabList[3] = { term: 'produit en croix', def: 'technique de calcul permettant de trouver la 4e longueur manquante.' };
    } else if (ch.id === 'fractions') {
      vocabList[0] = { term: 'dénominateur commun', def: 'même nombre au dénominateur pour pouvoir additionner ou soustraire.' };
      vocabList[1] = { term: 'inverse', def: 'l’inverse de a/b (non nul) est b/a car (a/b) × (b/a) = 1.' };
      vocabList[2] = { term: 'fraction irréductible', def: 'fraction simplifiée au maximum (aucun diviseur commun > 1).' };
      vocabList[3] = { term: 'diviser par a/b', def: 'revient à multiplier par son inverse b/a.' };
    } else if (ch.id === 'calcul-litteral-equations') {
      vocabList[0] = { term: 'expression littérale', def: 'calcul contenant une ou plusieurs lettres (inconnues ou variables).' };
      vocabList[1] = { term: 'développer', def: 'transformer un produit en somme : k(a + b) = ka + kb.' };
      vocabList[2] = { term: 'réduire', def: 'regrouper les termes de même nature (ex. 3x + 5x = 8x).' };
      vocabList[3] = { term: 'résoudre une équation', def: 'trouver la valeur de x qui rend l’égalité vraie.' };
    } else if (ch.id === 'statistiques') {
      vocabList[0] = { term: 'moyenne', def: 'somme de toutes les valeurs divisée par l’effectif total.' };
      vocabList[1] = { term: 'médiane', def: 'valeur centrale qui partage la série ordonnée en deux groupes de même effectif.' };
      vocabList[2] = { term: 'étendue', def: 'différence entre la plus grande valeur et la plus petite : Max − Min.' };
      vocabList[3] = { term: 'effectif total', def: 'nombre total de données dans la série statistique.' };
    } else if (ch.id === 'puissances') {
      vocabList[0] = { term: 'exposant positif', def: '10ⁿ = 1 suivi de n zéros ; aⁿ = a × a × … × a (n facteurs).' };
      vocabList[1] = { term: 'exposant négatif', def: '10⁻ⁿ = 1 / 10ⁿ (exemple : 10⁻² = 0,01 > 0).' };
      vocabList[2] = { term: 'notation scientifique', def: 'écriture a × 10ⁿ avec 1 ≤ a < 10 et n entier relatif.' };
      vocabList[3] = { term: 'ordre de grandeur', def: 'puissance de 10 la plus proche permettant d’estimer un résultat.' };
    } else if (ch.id === 'cosinus') {
      vocabList[0] = { term: 'hypoténuse', def: 'côté opposé à l’angle droit dans un triangle rectangle.' };
      vocabList[1] = { term: 'côté adjacent', def: 'côté qui touche l’angle aigu étudié (et qui n’est pas l’hypoténuse).' };
      vocabList[2] = { term: 'cosinus', def: 'cos(angle) = Côté adjacent ÷ Hypoténuse (toujours entre 0 et 1).' };
      vocabList[3] = { term: 'Arccos (cos⁻¹)', def: 'touche calculatrice en mode Degrés pour retrouver la mesure d’un angle.' };
    }

    let methodCompact = '';
    if (ch.methodSheetHtml) {
      methodCompact = ch.methodSheetHtml;
    } else {
      methodCompact = `<p style="margin:4px 0;"><strong>📌 Essentiel :</strong> ${U.esc(ch.description || ch.title)}</p>`;
    }

    return { objectifs, errCase, errCaseBilan, pb, pool, vocabList, methodCompact };
  }

  /* ========================================================================
   * CSS PARTAGÉ POUR L'IMPRESSION A4 FIDÈLE AUX FICHES PAUL HERMANN REP+
   * ======================================================================== */
  const REP_SHEET_CSS = `
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 0; background: #e2e8f0; font-size: 9pt; line-height: 1.35; }
    .a4-page {
      width: 210mm; min-height: 295mm; max-height: 297mm; overflow: hidden;
      background: #ffffff; margin: 6mm auto; padding: 7.5mm 9.5mm 6.5mm 9.5mm;
      display: flex; flex-direction: column; justify-content: space-between;
      box-shadow: 0 8px 24px rgba(15,23,42,0.16);
    }
    @media print {
      body { background: #ffffff; }
      .a4-page { margin: 0; box-shadow: none; page-break-after: always; }
      .a4-page:last-child { page-break-after: auto; }
    }
    .top-banner {
      display: flex; align-items: stretch; justify-content: space-between; gap: 8px;
      border: 2px solid #0f172a; border-radius: 12px; overflow: hidden; margin-bottom: 5px;
    }
    .lvl-box {
      background: #0f172a; color: #ffffff; font-weight: 900; font-size: 15.5pt;
      padding: 5px 11px; display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 52px;
    }
    .lvl-pill {
      background: #f59e0b; color: #0f172a; font-size: 6.8pt; font-weight: 900;
      padding: 1px 6px; border-radius: 999px; margin-top: 2px; letter-spacing: 0.5px;
    }
    .lvl-pill.is-bilan { background: #38bdf8; color: #0f172a; }
    .title-box { flex: 1; padding: 5px 9px; display: flex; flex-direction: column; justify-content: center; }
    .ch-kicker { font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #1d4ed8; letter-spacing: 0.4px; }
    .fiche-main-title { font-size: 11.4pt; font-weight: 900; color: #0f172a; margin-top: 1px; }
    .date-box {
      border-left: 1.5px solid #cbd5e1; padding: 5px 9px; min-width: 142px;
      display: flex; flex-direction: column; justify-content: center; font-size: 8pt; font-weight: 800; background: #f8fafc;
    }
    .obj-box {
      background: #eff6ff; border: 1.6px solid #2563eb; border-radius: 10px;
      padding: 5px 9px; margin-bottom: 5px;
    }
    .obj-title { font-weight: 900; color: #1e3a8a; font-size: 8.9pt; margin-bottom: 2px; }
    .obj-list { margin: 0; padding-left: 16px; font-size: 8.2pt; font-weight: 700; color: #1e293b; }
    .obj-ok { margin-top: 3px; padding-top: 3px; border-top: 1px dashed #93c5fd; font-size: 8pt; font-weight: 800; color: #0f766e; }
    .lesson-grid { display: grid; grid-template-columns: 0.56fr 1.44fr; gap: 6px; margin-bottom: 5px; align-items: stretch; }
    .vocab-box {
      background: #fefce8; border: 1.6px solid #eab308; border-radius: 10px; padding: 5px 7px;
    }
    .vocab-box h3 { margin: 0 0 3px 0; font-size: 8.3pt; color: #854d0e; border-bottom: 1px solid #fde047; padding-bottom: 2px; }
    .vocab-item { margin-bottom: 3px; font-size: 7.4pt; line-height: 1.24; }
    .vocab-term { display: inline-block; background: #fef08a; border: 1px solid #ca8a04; border-radius: 4px; padding: 0 4px; font-weight: 900; color: #713f12; }
    .retiens-box {
      background: #f8fafc; border: 1.6px solid #334155; border-radius: 10px; padding: 5px 7px;
    }
    .retiens-box h3 { margin: 0 0 3px 0; font-size: 8.5pt; color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; }
    .retiens-content { font-size: 7.2pt; line-height: 1.22; }
    .retiens-content .method-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
    .retiens-content .method-card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 3.5px 5.5px; }
    .retiens-content .method-card h3 { font-size: 7.6pt; margin: 0 0 2px 0; border: none; color: #1e3a8a; }
    .retiens-content .method-card ul, .retiens-content .method-card ol { margin: 1px 0 2px 13px !important; padding: 0 !important; font-size: 7.1pt !important; }
    .retiens-content .method-example, .retiens-content .method-warn { padding: 2px 4px; border-radius: 4px; margin-top: 2px; font-size: 7pt; }
    .retiens-content .math-table { width: 100%; border-collapse: collapse; font-size: 7.4pt; margin: 2px 0; }
    .retiens-content .math-table th, .retiens-content .math-table td { border: 1px solid #94a3b8; padding: 1.5px 4px; }
    .train-banner {
      background: #0f172a; color: #ffffff; border-radius: 9px; padding: 4.5px 9px;
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 5px;
    }
    .train-banner strong { font-size: 9pt; }
    .tiers { display: flex; gap: 5px; font-size: 7.4pt; font-weight: 800; }
    .tier-pill { padding: 1px 7px; border-radius: 999px; }
    .t-bronze { background: #fed7aa; color: #7c2d12; }
    .t-argent { background: #e2e8f0; color: #1e293b; }
    .t-or     { background: #fef08a; color: #713f12; }
    .exo-card {
      border: 1.4px solid #cbd5e1; border-radius: 9px; padding: 5.5px 9px; margin-bottom: 5px; background: #ffffff;
    }
    .exo-hdr { display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; gap: 6px; }
    .exo-hdr strong { font-size: 8.7pt; color: #0f172a; }
    .exo-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-size: 8.2pt; }
    .step-box { background: #f8fafc; border: 1px dashed #94a3b8; border-radius: 7px; padding: 4px 6px; }
    .dual-row { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 5px; }
    .err-box { background: #fff1f2; border: 1.5px solid #fb7185; border-radius: 9px; padding: 5.5px 8px; font-size: 7.9pt; }
    .err-box h4 { margin: 0 0 2px 0; color: #9f1239; font-size: 8.5pt; }
    .voisin-box { background: #f0fdf4; border: 1.5px solid #4ade80; border-radius: 9px; padding: 5.5px 8px; font-size: 7.9pt; }
    .voisin-box h4 { margin: 0 0 2px 0; color: #166534; font-size: 8.5pt; }
    .pb-box {
      border: 1.7px solid #0284c7; background: #f0f9ff; border-radius: 9px; padding: 6px 9px; margin-bottom: 5px;
    }
    .pb-box h4 { margin: 0 0 2px 0; color: #0c4a6e; font-size: 8.9pt; }
    .pb-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4.5px; margin-top: 4px; }
    .pb-step { background: #ffffff; border: 1px solid #7dd3fc; border-radius: 6px; padding: 3.5px 5.5px; font-size: 7.4pt; min-height: 40px; }
    .pb-step strong { display: block; color: #0369a1; margin-bottom: 1.5px; }
    .bilan-tbl { width: 100%; border-collapse: collapse; font-size: 7.9pt; margin-bottom: 3px; }
    .bilan-tbl th, .bilan-tbl td { border: 1.2px solid #64748b; padding: 2.5px 5.5px; }
    .bilan-tbl th { background: #f1f5f9; font-weight: 900; }
    .bilan-tbl td.c { text-align: center; width: 76px; font-size: 10pt; }
    .page-foot {
      display: flex; justify-content: space-between; font-size: 7.4pt; font-weight: 800; color: #64748b;
      border-top: 1px solid #cbd5e1; padding-top: 3px; margin-top: auto;
    }
    .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
    .frac .num { border-bottom:1.2px solid #0f172a; padding:0 2px; }
  `;

  /* ========================================================================
   * 1. GÉNÉRATEUR « FICHE LEÇON & EXERCICES REP+ (2 PAGES A4 + CORRIGÉ) »
   * ======================================================================== */
  const leconSt = { chId: '', ficheNum: 'Fiche 1', includeKey: true };

  function openLessonExoRepModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'relatifs');
    leconSt.chId = chId || leconSt.chId || fallback;

    const ov = U.ensureModalOverlay('lessonExoRepOverlay', 398, closeLessonExoRepModal);
    ov.style.display = 'flex';
    renderLessonExoRepModal();
  }

  function closeLessonExoRepModal() {
    const ov = document.getElementById('lessonExoRepOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderLessonExoRepModal() {
    const ov = document.getElementById('lessonExoRepOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:700px; width:100%; padding:20px 24px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📘 Générateur « Fiche Leçon &amp; Exercices REP+ » (2 pages A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeLessonExoRepModal()">✕ Fermer</button>
        </div>

        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre de 4<sup>e</sup> :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="lecRepSet('ch',this.value)">
            ${chapters.map(c => `<option value="${U.esc(c.id)}" ${leconSt.chId === c.id ? 'selected' : ''}>${U.esc(c.tag)} — ${U.esc(c.title)}</option>`).join('')}
          </select>
        </label>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; align-items:center;">
          <label style="font-size:0.86rem; font-weight:800;">🏷️ Numéro de fiche :
            <input type="text" value="${U.esc(leconSt.ficheNum)}" style="width:100%; margin-top:4px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:800;" oninput="lecRepSet('num',this.value)">
          </label>
          <label style="display:flex; align-items:center; gap:8px; font-size:0.86rem; font-weight:800; margin-top:18px; cursor:pointer;">
            <input type="checkbox" ${leconSt.includeKey ? 'checked' : ''} onchange="lecRepSet('key',this.checked)">
            ✅ Inclure le corrigé enseignant (page 3)
          </label>
        </div>

        <div style="background:#eff6ff; border:1.5px solid #93c5fd; border-radius:11px; padding:10px 13px; font-size:0.82rem; font-weight:700; color:#1e3a8a;">
          💡 <strong>Structure fidèle Collège Paul Hermann (2 pages A4 recto-verso) :</strong><br>
          • <strong>Page 1/2 :</strong> Objectifs <em>« À la fin de la fiche, je sais… »</em>, <em>Vocabulaire du jour</em>, <em>Je retiens</em>, Exercices 1 &amp; 2 (<em>Bronze — pas à pas</em>).<br>
          • <strong>Page 2/2 :</strong> Parcours gradué <em>Bronze / Argent / Or</em>, <em>L’erreur de Mathis</em>, <em>Je le dis à mon voisin</em>, <em>Problème La Réunion</em> en 4 étapes et tableau <em># Mon bilan</em>.
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printLessonExoRepPdf()">🖨️ Générer la Fiche Leçon &amp; Exercices (PDF)</button>
        </div>
      </div>`;
  }

  function printLessonExoRepPdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === leconSt.chId) || chapters[0];
    if (!ch) return;
    const d = extractChapterData(ch);
    const ex1 = d.pool.slice(0, 2);
    const ex2 = d.pool.slice(2, 4);
    const ex3 = d.pool.slice(4, 10);
    const ex4 = d.pool.slice(10, 16);
    const ex5 = d.pool.slice(16, 18);

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${U.esc(leconSt.ficheNum)} — ${U.esc(ch.title)}</title>
      <style>${REP_SHEET_CSS}</style></head><body>

      <!-- ==================== PAGE 1/2 ==================== -->
      <div class="a4-page">
        <div>
          <div class="top-banner">
            <div class="lvl-box">4<sup>e</sup><span class="lvl-pill">REP+</span></div>
            <div class="title-box">
              <div class="ch-kicker">${U.esc(ch.tag)} • ${U.esc(ch.title)}</div>
              <div class="fiche-main-title">${U.esc(leconSt.ficheNum)} — Leçon &amp; Entraînement guidé</div>
            </div>
            <div class="date-box">
              <div>Nom : _________________</div>
              <div style="margin-top:3px;">Date : ___ / ___ / _____</div>
            </div>
          </div>

          <div class="obj-box">
            <div class="obj-title">🎯 À la fin de la fiche, je sais…</div>
            <ol class="obj-list">
              ${d.objectifs.slice(0, 3).map(o => `<li>${U.esc(o)}</li>`).join('')}
            </ol>
            <div class="obj-ok">✅ J’ai réussi si je détaille mes étapes de calcul et si je vérifie la cohérence de mon résultat.</div>
          </div>

          <div class="lesson-grid">
            <div class="vocab-box">
              <h3>📖 Vocabulaire du jour à connaître</h3>
              ${d.vocabList.map(v => `<div class="vocab-item"><span class="vocab-term">${U.esc(v.term)}</span> : ${U.esc(v.def)}</div>`).join('')}
            </div>
            <div class="retiens-box">
              <h3>🧠 Je retiens — L’essentiel du cours</h3>
              <div class="retiens-content">${d.methodCompact}</div>
            </div>
          </div>

          <div class="train-banner">
            <strong>💪 Je m’entraîne</strong>
            <div class="tiers">
              <span class="tier-pill t-bronze">🥉 Bronze : je démarre</span>
              <span class="tier-pill t-argent">🥈 Argent : je consolide</span>
              <span class="tier-pill t-or">🥇 Or : je vais plus loin</span>
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 1. Pas à pas : je démarre avec la méthode</strong>
              <span class="tier-pill t-bronze">🥉 Bronze</span>
            </div>
            <div class="exo-grid-2">
              ${ex1.map((item, i) => `
                <div class="step-box">
                  <div><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml}</div>
                  <div style="margin-top:4px; color:#475569;">① Données / règle : __________________________<br>② Résultat : ________________________________</div>
                </div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 2. Application directe</strong>
              <span class="tier-pill t-bronze">🥉 Bronze</span>
            </div>
            <div class="exo-grid-2">
              ${ex2.map((item, i) => `
                <div class="step-box">
                  <div><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml}</div>
                  <div style="margin-top:4px; color:#475569;">Réponse : ___________________________________</div>
                </div>`).join('')}
            </div>
          </div>
        </div>

        <div class="page-foot">
          <span>Collège Paul Hermann • Mathématiques 4<sup>e</sup></span>
          <span>${U.esc(leconSt.ficheNum)} page 1/2</span>
        </div>
      </div>

      <!-- ==================== PAGE 2/2 ==================== -->
      <div class="a4-page">
        <div>
          <div class="train-banner">
            <strong>💪 Je m’entraîne (suite)</strong>
            <div class="tiers">
              <span class="tier-pill t-bronze">🥉 Bronze : je démarre</span>
              <span class="tier-pill t-argent">🥈 Argent : je consolide</span>
              <span class="tier-pill t-or">🥇 Or : je vais plus loin</span>
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 3. Entraînement de base (Complète)</strong>
              <span class="tier-pill t-bronze">🥉 Bronze</span>
            </div>
            <div class="exo-grid-2">
              ${ex3.map((item, i) => `<div><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml} → ___________</div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 4. Consolidation (Calcule ou justifie)</strong>
              <span class="tier-pill t-argent">🥈 Argent</span>
            </div>
            <div class="exo-grid-2">
              ${ex4.map((item, i) => `<div><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml} → ___________</div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 5. Approfondissement &amp; Défi</strong>
              <span class="tier-pill t-or">🥇 Or</span>
            </div>
            ${ex5.map((item, i) => `<div style="margin-bottom:4px;"><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml}<br><span style="color:#64748b;">Démarche : ____________________________________________________________________________________</span></div>`).join('')}
          </div>

          <div class="dual-row">
            <div class="err-box">
              <h4>🕵️ L’erreur de Mathis</h4>
              <div><strong>Copie :</strong> ${U.esc(d.errCase.wrongWork)}</div>
              <div style="margin-top:3px;"><strong>Explique son erreur, puis corrige :</strong><br>________________________________________________<br>________________________________________________</div>
            </div>
            <div class="voisin-box">
              <h4>🗣️ Je le dis à mon voisin</h4>
              <div>Complète à voix haute avec ton binôme :<br>« Dans ce chapitre, on sait que ________________________.<br>Or, d’après ______________________________________,<br>donc __________________________________________. »</div>
            </div>
          </div>

          <div class="pb-box">
            <h4>🌋 Mon Problème — ${U.esc(d.pb.title)}</h4>
            <div style="font-size:8.3pt;">${U.esc(d.pb.statement)}</div>
            <div class="pb-steps">
              <div class="pb-step"><strong>① Je lis</strong>Je surligne les données et je souligne la question.</div>
              <div class="pb-step"><strong>② Je représente</strong>Schéma / figure / droite :</div>
              <div class="pb-step"><strong>③ Je cherche</strong>Calculs / étapes :</div>
              <div class="pb-step"><strong>④ Je réponds</strong>Par une phrase :</div>
            </div>
          </div>

          <div style="font-weight:900; font-size:8.8pt; color:#0f172a; margin-bottom:2px;"># Mon bilan <span style="font-weight:600; font-size:7.6pt; color:#64748b;">(je colorie le rond qui me correspond)</span></div>
          <table class="bilan-tbl">
            <thead>
              <tr><th>Je sais…</th><th style="text-align:center;">pas encore ☹️</th><th style="text-align:center;">presque 😐</th><th style="text-align:center;">oui, je peux l’expliquer 😊</th></tr>
            </thead>
            <tbody>
              ${d.objectifs.slice(0, 3).map(o => `<tr><td>${U.esc(o)}</td><td class="c">◯</td><td class="c">◯</td><td class="c">◯</td></tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div class="page-foot">
          <span>Collège Paul Hermann • Mathématiques 4<sup>e</sup></span>
          <span>${U.esc(leconSt.ficheNum)} page 2/2</span>
        </div>
      </div>

      ${leconSt.includeKey ? `
      <!-- ==================== PAGE 3 : CORRIGÉ ENSEIGNANT ==================== -->
      <div class="a4-page" style="max-height:none;">
        <div>
          <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px; margin-top:0;">✅ Corrigé — ${U.esc(leconSt.ficheNum)} (${U.esc(ch.tag)} : ${U.esc(ch.title)})</h2>
          <ol style="line-height:1.55; font-size:8.8pt;">
            ${d.pool.slice(0, 18).map(it => `<li><strong>${U.esc(it.cat)} :</strong> ${U.esc(it.qTxt)} → <strong style="color:#15803d;">${it.ans}</strong> ${it.detail ? `<em>(${U.esc(it.detail)})</em>` : ''}</li>`).join('')}
          </ol>
          <p><strong>🕵️ L’erreur de Mathis :</strong> ${U.esc(d.errCase.explanation)}</p>
          <p><strong>🌋 Mon Problème :</strong> ${U.esc(d.pb.answer)}</p>
        </div>
        <div class="page-foot"><span>Collège Paul Hermann • Corrigé Enseignant</span><span>Page 3</span></div>
      </div>` : ''}
      </body></html>`;

    const w = window.open('', '_blank', 'width=960,height=820');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 2. GÉNÉRATEUR « FICHE BILAN DE CHAPITRE REP+ (2 PAGES A4 + CORRIGÉ) »
   * ======================================================================== */
  const bilChSt = { chId: '', includeKey: true };

  function openChapterBilanRepModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'relatifs');
    bilChSt.chId = chId || bilChSt.chId || fallback;

    const ov = U.ensureModalOverlay('chapterBilanRepOverlay', 399, closeChapterBilanRepModal);
    ov.style.display = 'flex';
    renderChapterBilanRepModal();
  }

  function closeChapterBilanRepModal() {
    const ov = document.getElementById('chapterBilanRepOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderChapterBilanRepModal() {
    const ov = document.getElementById('chapterBilanRepOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:700px; width:100%; padding:20px 24px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🏁 Générateur « Fiche Bilan de Chapitre REP+ » (2 pages A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeChapterBilanRepModal()">✕ Fermer</button>
        </div>

        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre à synthétiser :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="bilChSet('ch',this.value)">
            ${chapters.map(c => `<option value="${U.esc(c.id)}" ${bilChSt.chId === c.id ? 'selected' : ''}>${U.esc(c.tag)} — ${U.esc(c.title)}</option>`).join('')}
          </select>
        </label>

        <label style="display:flex; align-items:center; gap:8px; font-size:0.86rem; font-weight:800; cursor:pointer;">
          <input type="checkbox" ${bilChSt.includeKey ? 'checked' : ''} onchange="bilChSet('key',this.checked)">
          ✅ Inclure le corrigé enseignant (page 3)
        </label>

        <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:11px; padding:10px 13px; font-size:0.82rem; font-weight:700; color:#14532d;">
          💡 <strong>Structure fidèle « FICHE BILAN DU CHAPITRE » (2 pages A4 recto-verso) :</strong><br>
          • <strong>Page 1/2 :</strong> Objectifs du chapitre, <em>Vocabulaire du chapitre</em>, <em>Je retiens (Définitions &amp; Méthode)</em>, <em>Exercice 1 pas à pas (Objectifs 1 &amp; 2)</em> + encadré <em>Je vérifie</em>.<br>
          • <strong>Page 2/2 :</strong> Exercices ciblés par objectif, <em>Vrai ou faux ? (avec exemple)</em>, <em>L’erreur de Maëlys</em>, <em>Je le dis à mon voisin</em>, <em>⭐ Problème d’ouverture — tout le chapitre</em> et tableau <em># Mon bilan</em>.
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printChapterBilanRepPdf()">🖨️ Générer la Fiche Bilan de Chapitre (PDF)</button>
        </div>
      </div>`;
  }

  function printChapterBilanRepPdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === bilChSt.chId) || chapters[0];
    if (!ch) return;
    const d = extractChapterData(ch);
    const ex1 = d.pool.slice(0, 4);
    const ex2 = d.pool.slice(4, 10);
    const ex3 = d.pool.slice(10, 14);
    const vfItems = [
      { stmt: `Dans le chapitre « ${ch.title} », on peut donner directement le résultat sans rédiger d’étape.`, isTrue: false },
      { stmt: `Une propriété du cours s’applique uniquement lorsque ses conditions sont vérifiées.`, isTrue: true },
      { stmt: `On peut additionner deux grandeurs exprimées dans des unités différentes sans les convertir.`, isTrue: false },
      { stmt: `Vérifier l’ordre de grandeur permet de repérer une erreur de calculatrice.`, isTrue: true }
    ];

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Bilan — ${U.esc(ch.title)}</title>
      <style>${REP_SHEET_CSS}</style></head><body>

      <!-- ==================== PAGE 1/2 ==================== -->
      <div class="a4-page">
        <div>
          <div class="top-banner">
            <div class="lvl-box">4<sup>e</sup><span class="lvl-pill is-bilan">BILAN</span></div>
            <div class="title-box">
              <div class="ch-kicker">${U.esc(ch.tag)} • ${U.esc(ch.title)} • FICHE BILAN DU CHAPITRE</div>
              <div class="fiche-main-title">Je fais le bilan : maîtriser les notions et méthodes du chapitre</div>
            </div>
            <div class="date-box">
              <div>Nom : _________________</div>
              <div style="margin-top:3px;">Date : ___ / ___ / _____</div>
            </div>
          </div>

          <div class="obj-box">
            <div class="obj-title">🎯 À la fin de la fiche, je sais…</div>
            <ol class="obj-list">
              ${d.objectifs.slice(0, 4).map(o => `<li>${U.esc(o)}</li>`).join('')}
            </ol>
            <div class="obj-ok">✅ J’ai réussi si je sais relier chaque question à l’objectif correspondant et justifier ma réponse.</div>
          </div>

          <div class="lesson-grid">
            <div class="vocab-box">
              <h3>📖 Vocabulaire du chapitre à connaître</h3>
              ${d.vocabList.map(v => `<div class="vocab-item"><span class="vocab-term">${U.esc(v.term)}</span> : ${U.esc(v.def)}</div>`).join('')}
            </div>
            <div class="retiens-box">
              <h3>🧠 Je retiens — Définitions &amp; Méthode</h3>
              <div class="retiens-content">${d.methodCompact}</div>
            </div>
          </div>

          <div class="train-banner">
            <strong>🎯 Je m’entraîne, objectif par objectif</strong>
            <span style="font-size:7.8pt; color:#fde047; font-weight:800;">un exercice par objectif • si je bloque, je relis la fiche indiquée</span>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 1. Pas à pas — Complète le tableau de synthèse</strong>
              <span class="tier-pill t-bronze">Objectifs 1 &amp; 2 • Si je bloque : Fiche 1</span>
            </div>
            <table class="bilan-tbl" style="margin-top:4px;">
              <thead>
                <tr><th>Question / Énoncé</th><th>Données / Règle appliquée</th><th>Résultat &amp; Unité</th></tr>
              </thead>
              <tbody>
                ${ex1.map((it, idx) => `<tr><td><strong>${String.fromCharCode(97 + idx)}.</strong> ${it.qHtml}</td><td>______________________</td><td>_______________</td></tr>`).join('')}
              </tbody>
            </table>
            <div style="margin-top:4px; font-size:8pt; font-weight:800; color:#0f766e;">
              ✅ <strong>Je vérifie :</strong> chaque résultat est cohérent avec les données de départ et correctement rédigé.
            </div>
          </div>
        </div>

        <div class="page-foot">
          <span>Collège Paul Hermann • Mathématiques 4<sup>e</sup></span>
          <span>Fiche bilan page 1/2</span>
        </div>
      </div>

      <!-- ==================== PAGE 2/2 ==================== -->
      <div class="a4-page">
        <div>
          <div class="train-banner">
            <strong>🎯 Je m’entraîne, objectif par objectif (suite)</strong>
            <span style="font-size:7.8pt; color:#fde047; font-weight:800;">un exercice par objectif • si je bloque, je relis la fiche indiquée</span>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 2. Application directe (Calcule ou complète)</strong>
              <span class="tier-pill t-argent">Objectif 2 • Si je bloque : Fiche 2</span>
            </div>
            <div class="exo-grid-2">
              ${ex2.map((it, i) => `<div><strong>${String.fromCharCode(97 + i)}.</strong> ${it.qHtml} → ___________</div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 3. Consolidation &amp; Rédaction</strong>
              <span class="tier-pill t-or">Objectif 3 • Si je bloque : Fiche 3</span>
            </div>
            <div class="exo-grid-2">
              ${ex3.map((it, i) => `<div><strong>${String.fromCharCode(97 + i)}.</strong> ${it.qHtml} → ___________</div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 4. Vrai ou faux ? Si c’est faux, donne un exemple</strong>
              <span class="tier-pill t-argent">Objectifs 2 &amp; 3</span>
            </div>
            <div class="exo-grid-2">
              ${vfItems.map((vf, i) => `
                <div class="step-box">
                  <div><strong>${String.fromCharCode(97 + i)}.</strong> ${U.esc(vf.stmt)}</div>
                  <div style="margin-top:3px;">☐ Vrai &nbsp;&nbsp; ☐ Faux &nbsp;&nbsp; exemple : ________________</div>
                </div>`).join('')}
            </div>
          </div>

          <div class="dual-row">
            <div class="err-box">
              <h4>🕵️ L’erreur de Maëlys</h4>
              <div><strong>Copie :</strong> ${U.esc(d.errCaseBilan.wrongWork)}</div>
              <div style="margin-top:3px;"><strong>Explique son erreur, puis corrige :</strong><br>________________________________________________<br>________________________________________________</div>
            </div>
            <div class="voisin-box">
              <h4>🗣️ Je le dis à mon voisin</h4>
              <div>Pour réussir un exercice de ce chapitre, je complète :<br>« Je repère d’abord ______________________________,<br>j’applique _____________________________________,<br>et je vérifie que ________________________________. »</div>
            </div>
          </div>

          <div class="pb-box">
            <h4>⭐ Problème d’ouverture — tout le chapitre : ${U.esc(d.pb.bilanTitle || d.pb.title)}</h4>
            <div style="font-size:8.2pt;">${U.esc(d.pb.bilanStatement || d.pb.statement)}</div>
            <div class="pb-steps">
              <div class="pb-step"><strong>① Je lis</strong>Je surligne les données utiles et la question.</div>
              <div class="pb-step"><strong>② Je représente</strong>Schéma / figure / axe :</div>
              <div class="pb-step"><strong>③ Je cherche</strong>Calculs et justifications :</div>
              <div class="pb-step"><strong>④ Je réponds</strong>Par une phrase :</div>
            </div>
          </div>

          <div style="font-weight:900; font-size:8.8pt; color:#0f172a; margin-bottom:2px;"># Mon bilan <span style="font-weight:600; font-size:7.6pt; color:#64748b;">(je colorie le rond qui me correspond)</span></div>
          <table class="bilan-tbl">
            <thead>
              <tr><th>Je sais…</th><th style="text-align:center;">pas encore ☹️</th><th style="text-align:center;">presque 😐</th><th style="text-align:center;">oui, je peux l’expliquer 😊</th></tr>
            </thead>
            <tbody>
              ${d.objectifs.slice(0, 4).map(o => `<tr><td>${U.esc(o)}</td><td class="c">◯</td><td class="c">◯</td><td class="c">◯</td></tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div class="page-foot">
          <span>Collège Paul Hermann • Mathématiques 4<sup>e</sup></span>
          <span>Fiche bilan page 2/2</span>
        </div>
      </div>

      ${bilChSt.includeKey ? `
      <!-- ==================== PAGE 3 : CORRIGÉ ENSEIGNANT ==================== -->
      <div class="a4-page" style="max-height:none;">
        <div>
          <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px; margin-top:0;">✅ Corrigé — Fiche Bilan (${U.esc(ch.tag)} : ${U.esc(ch.title)})</h2>
          <ol style="line-height:1.55; font-size:8.8pt;">
            ${d.pool.slice(0, 14).map(it => `<li><strong>${U.esc(it.cat)} :</strong> ${U.esc(it.qTxt)} → <strong style="color:#15803d;">${it.ans}</strong> ${it.detail ? `<em>(${U.esc(it.detail)})</em>` : ''}</li>`).join('')}
          </ol>
          <p><strong>Exercice 4 (Vrai/Faux) :</strong> a. Faux • b. Vrai • c. Faux • d. Vrai.</p>
          <p><strong>🕵️ L’erreur de Maëlys :</strong> ${U.esc(d.errCaseBilan.explanation)}</p>
          <p><strong>⭐ Problème d’ouverture :</strong> ${U.esc(d.pb.answer)}</p>
        </div>
        <div class="page-foot"><span>Collège Paul Hermann • Corrigé Enseignant</span><span>Page 3</span></div>
      </div>` : ''}
      </body></html>`;

    const w = window.open('', '_blank', 'width=960,height=820');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENT DANS LA PALETTE RAPIDE CTRL+K (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'pdf_lecon_rep',
      cat: '🖨️ PDF',
      icon: '📘',
      label: 'Fiche Leçon & Exercices REP+ (2 pages A4 + Corrigé)',
      kw: 'fiche lecon exercices rep bronze argent or bilan paul hermann pdf',
      run: () => openLessonExoRepModal()
    });
    window.registerCmdTool({
      id: 'pdf_bilan_rep',
      cat: '🖨️ PDF',
      icon: '🏁',
      label: 'Fiche Bilan de Chapitre REP+ (2 pages A4 + Corrigé)',
      kw: 'fiche bilan chapitre objectifs vrai faux maelys paul hermann pdf',
      run: () => openChapterBilanRepModal()
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLessonExoRepModal();
      closeChapterBilanRepModal();
    }
  });

  // Expose minimal clean API
  window.openLessonExoRepModal = openLessonExoRepModal;
  window.closeLessonExoRepModal = closeLessonExoRepModal;
  window.lecRepSet = (k, v) => { if (k === 'ch') leconSt.chId = v; else if (k === 'num') leconSt.ficheNum = v; else leconSt.includeKey = Boolean(v); };
  window.printLessonExoRepPdf = printLessonExoRepPdf;

  window.openChapterBilanRepModal = openChapterBilanRepModal;
  window.closeChapterBilanRepModal = closeChapterBilanRepModal;
  window.bilChSet = (k, v) => { if (k === 'ch') bilChSt.chId = v; else bilChSt.includeKey = Boolean(v); };
  window.printChapterBilanRepPdf = printChapterBilanRepPdf;
})();;
/* --- END js/v179_modules.js --- */
