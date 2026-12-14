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
})();
