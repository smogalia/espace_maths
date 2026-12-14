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
  const PLAUS_CARDS = [
    { cat: '📐 Pythagore', q: 'Dans ABC rectangle en A (AB = 6 cm, AC = 8 cm), un élève trouve BC = 100 cm à la calculatrice. Est-ce plausible ?', ok: false, exp: 'NON ! Il a oublié la racine carrée : BC² = 100, donc BC = √100 = 10 cm (un côté ne peut pas mesurer 100 cm quand les deux autres font 6 et 8 cm !).' },
    { cat: '📐 Cosinus', q: 'Un élève trouve cos(Â) = 1,45 dans un triangle rectangle. Est-ce plausible ?', ok: false, exp: 'NON ! Le cosinus d’un angle aigu est toujours strictement compris entre 0 et 1 (car le côté adjacent est plus court que l’hypoténuse).' },
    { cat: '⏱️ Vitesse', q: 'Une voiture roule à 80 km/h pendant 1 h 30 min. Un élève trouve d = 120 km. Est-ce plausible ?', ok: true, exp: 'OUI ! En 1 h elle fait 80 km, en 30 min (demi-heure) elle fait 40 km → 80 + 40 = 120 km.' },
    { cat: '🛍️ Pourcentage', q: 'Un pull de 40 € est soldé à −25 %. Un élève annonce un nouveau prix de 10 €. Est-ce plausible ?', ok: false, exp: 'NON ! 10 € correspond au montant de la remise (le quart), pas au prix final ! Le nouveau prix est 40 − 10 = 30 €.' },
    { cat: '📊 Moyenne', q: 'Les notes d’un élève sont 8 ; 10 ; 12 ; 14. Il trouve une moyenne de 16 / 20. Est-ce plausible ?', ok: false, exp: 'NON ! La moyenne d’une série est toujours comprise entre la plus petite valeur (8) et la plus grande (14). Ici elle vaut 11.' },
    { cat: '🎲 Probabilités', q: 'Un élève calcule la probabilité de tirer une boule rouge et trouve p = 1,2. Est-ce plausible ?', ok: false, exp: 'NON ! Une probabilité est toujours comprise entre 0 (impossible) et 1 (certain).' }
  ];
  const plSt = { idx: 0, revealed: false };

  function openPlausibilityModal() {
    plSt.revealed = false;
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
    const item = PLAUS_CARDS[plSt.idx];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:820px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🔍 Relecture Critique : « Ce résultat est-il plausible ? » (${plSt.idx + 1} / ${PLAUS_CARDS.length})</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="plNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="plNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closePlausibilityModal()">✕</button>
          </div>
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${U.esc(item.cat)}</span>
        <div style="background:#0f172a; color:#ffffff; border-radius:16px; padding:22px; font-size:clamp(1.12rem, 2.2vw, 1.48rem); font-weight:900; line-height:1.45;">
          ${U.esc(item.q)}
        </div>

        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          <button type="button" class="btn btn-success" style="padding:9px 20px;" onclick="plReveal()">✅ Oui, plausible</button>
          <button type="button" class="btn btn-secondary" style="border-color:#dc2626; color:#991b1b; font-weight:900; padding:9px 20px;" onclick="plReveal()">🚨 Non, impossible !</button>
        </div>

        ${plSt.revealed ? `
          <div style="background:${item.ok ? '#dcfce7' : '#fee2e2'}; border:2px solid ${item.ok ? '#16a34a' : '#dc2626'}; border-radius:13px; padding:12px 16px; font-weight:900; color:${item.ok ? '#14532d' : '#991b1b'};">
            ${U.esc(item.exp)}
          </div>` : ''}
      </div>`;
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_rep3t',  cat: '🧭 REP+',   icon: '🧭', label: 'Séance Type REP+ en 3 Temps (Rituel → Manip → Bilan)', kw: 'rep seance type 3 temps rituel cadre dispersion', run: openRepSessionModal });
    window.registerCmdTool({ id: 'tool_plaus',  cat: '🔍 Rituel', icon: '🔍', label: 'Relecture Critique : « Ce résultat est-il plausible ? » (6 Q)', kw: 'relecture critique plausible ordre grandeur calculatrice verifier', run: openPlausibilityModal });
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
  window.plNav = (d) => { plSt.idx = (plSt.idx + d + PLAUS_CARDS.length) % PLAUS_CARDS.length; plSt.revealed = false; renderPlausibilityModal(); };
  window.plReveal = () => { plSt.revealed = !plSt.revealed; renderPlausibilityModal(); };
})();
