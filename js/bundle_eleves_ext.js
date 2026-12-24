/* ==================== js/bundle_eleves_ext.js (v209 — 3 modules regroupés) ==================== */

/* --- BEGIN js/v146_modules.js --- */
/* ==========================================================================
 * MODULES DIDACTIQUES v146 (IIFE ISOLÉE) — Portail Élèves 4e (Paul Hermann)
 *   1. 🎯 Atelier « Pièges Classiques 4e » (12 QCM à feedback diagnostique ciblé)
 *   2. 🪜 Escalier de Réussite (3 Paliers : Socle / Attendu 4e / Expert Brevet)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  /* ========================================================================
   * 1. 🎯 ATELIER « PIÈGES CLASSIQUES 4e » (12 DIAGNOSTICS CIBLÉS PAR ERREUR)
   * ======================================================================== */
  const DIAG_BANK_4E = [
    {
      id: 'd1', chId: 'relatifs', cat: '± Relatifs', q: 'Combien vaut −5² ?',
      opts: [
        { txt: '25',  ok: false, fb: '⚠️ Tu as calculé (−5)². Sans parenthèses, le carré ne s’applique qu’au 5 : −(5 × 5) = −25 !' },
        { txt: '−25', ok: true,  fb: '✅ Exact ! Sans parenthèses, −5² = −(5 × 5) = −25 (alors que (−5)² = +25).' },
        { txt: '−10', ok: false, fb: '⚠️ Attention : 5² veut dire 5 × 5, et surtout pas 5 × 2 !' }
      ]
    },
    {
      id: 'd2', chId: 'relatifs', cat: '± Relatifs', q: 'Combien vaut −3 + 4 × (−2) ?',
      opts: [
        { txt: '−2',  ok: false, fb: '⚠️ Tu as calculé de gauche à droite (−3 + 4 = 1). La multiplication est PRIORITAIRE !' },
        { txt: '−11', ok: true,  fb: '✅ Bravo ! 4 × (−2) = −8, puis −3 + (−8) = −11.' },
        { txt: '5',   ok: false, fb: '⚠️ Vérifie le signe de 4 × (−2) : positif × négatif = négatif (−8).' }
      ]
    },
    {
      id: 'd3', chId: 'fractions', cat: '🍰 Fractions', q: 'Combien vaut 1/2 + 1/3 ?',
      opts: [
        { txt: '2/5', ok: false, fb: '⚠️ Piège n°1 des fractions : on n’additionne JAMAIS les dénominateurs ! Mets sur 6 : 3/6 + 2/6.' },
        { txt: '5/6', ok: true,  fb: '✅ Parfait ! Dénominateur commun 6 : 3/6 + 2/6 = 5/6.' },
        { txt: '1/6', ok: false, fb: '⚠️ Tu as multiplié les fractions au lieu de les additionner !' }
      ]
    },
    {
      id: 'd4', chId: 'fractions', cat: '🍰 Fractions', q: 'Diviser un nombre par 2/5 revient à le multiplier par…',
      opts: [
        { txt: '−2/5', ok: false, fb: '⚠️ Tu confonds l’OPPOSÉ (−2/5) et l’INVERSE (5/2) !' },
        { txt: '5/2',  ok: true,  fb: '✅ Exact ! Diviser par une fraction = multiplier par son inverse (5/2).' },
        { txt: '2/5',  ok: false, fb: '⚠️ Il faut retourner la fraction (échanger numérateur et dénominateur).' }
      ]
    },
    {
      id: 'd5', chId: 'pythagore', cat: '📐 Pythagore', q: 'Dans ABC rectangle en A, AB = 6 cm et BC = 10 cm. Comment calcule-t-on AC² ?',
      opts: [
        { txt: '10² + 6²', ok: false, fb: '⚠️ [BC] est l’hypoténuse (le plus long côté). Pour trouver un petit côté [AC], on SOUSTRAIT !' },
        { txt: '10² − 6²', ok: true,  fb: '✅ Bravo ! AC² = BC² − AB² = 100 − 36 = 64, donc AC = √64 = 8 cm.' },
        { txt: '10 − 6',   ok: false, fb: '⚠️ N’oublie pas d’élever les longueurs AU CARRÉ avant de soustraire !' }
      ]
    },
    {
      id: 'd6', chId: 'pythagore', cat: '📐 Pythagore', q: 'On a trouvé EF² = 64. Quelle est la longueur EF ?',
      opts: [
        { txt: '32',  ok: false, fb: '⚠️ Piège classique : tu as divisé par 2 ! L’opération inverse du carré est la RACINE CARRÉE (√64).' },
        { txt: '8',   ok: true,  fb: '✅ Exact ! EF = √64 = 8 (car 8 × 8 = 64).' },
        { txt: '4096', ok: false, fb: '⚠️ Tu as encore élevé au carré au lieu de prendre la racine carrée !' }
      ]
    },
    {
      id: 'd7', chId: 'calcul_litteral_equations', cat: '🔤 Littéral', q: 'Développe l’expression 3(x + 4) :',
      opts: [
        { txt: '3x + 4',  ok: false, fb: '⚠️ Tu as oublié de distribuer le 3 au deuxième terme (+4) : 3 × 4 = 12 !' },
        { txt: '3x + 12', ok: true,  fb: '✅ Parfait ! 3 × x + 3 × 4 = 3x + 12.' },
        { txt: '12x',     ok: false, fb: '⚠️ On ne peut pas additionner des x (3x) et des nombres seuls (12) !' }
      ]
    },
    {
      id: 'd8', chId: 'calcul_litteral_equations', cat: '🔤 Littéral', q: 'Réduis : 4x + 3x',
      opts: [
        { txt: '7x²', ok: false, fb: '⚠️ La puissance ne change PAS lors d’une addition ! (C’est 4x × 3x qui donne 12x²).' },
        { txt: '7x',  ok: true,  fb: '✅ Exact ! 4x + 3x = 7x.' },
        { txt: '12x', ok: false, fb: '⚠️ Tu as multiplié 4 et 3 au lieu de les additionner !' }
      ]
    },
    {
      id: 'd9', chId: 'calcul_litteral_equations', cat: '⚖️ Équations', q: 'Résous l’équation : 5x = 20',
      opts: [
        { txt: 'x = 15', ok: false, fb: '⚠️ Entre 5 et x il y a une MULTIPLICATION (5 × x), pas une addition ! Il faut DIVISER par 5.' },
        { txt: 'x = 4',  ok: true,  fb: '✅ Bravo ! x = 20 ÷ 5 = 4 (vérification : 5 × 4 = 20).' },
        { txt: 'x = 100', ok: false, fb: '⚠️ Pour isoler x, on divise par 5 (on ne multiplie pas par 5).' }
      ]
    },
    {
      id: 'd10', chId: 'puissances', cat: '🔟 Puissances', q: 'Combien vaut 10⁻² ?',
      opts: [
        { txt: '−100', ok: false, fb: '⚠️ Un exposant négatif ne rend JAMAIS le nombre négatif ! 10⁻² = 1 / 10² = 0,01.' },
        { txt: '0,01', ok: true,  fb: '✅ Exact ! 10⁻² = 1/100 = 0,01.' },
        { txt: '−20',  ok: false, fb: '⚠️ Ni négatif, ni ×2 : 10⁻² correspond à 2 zéros devant le 1 (0,01).' }
      ]
    },
    {
      id: 'd11', chId: 'produit_en_croix', cat: '🏷️ Pourcentages', q: 'Un article à 50 € augmente de 10 % puis baisse de 10 %. Son prix final est…',
      opts: [
        { txt: '50 €',    ok: false, fb: '⚠️ Piège célèbre ! La baisse de 10 % s’applique sur 55 € (et non 50 €) : 55 × 0,9 = 49,50 €.' },
        { txt: '49,50 €', ok: true,  fb: '✅ Bravo ! 50 × 1,10 × 0,90 = 49,50 € (le prix a baissé de 1 %).' },
        { txt: '50,50 €', ok: false, fb: '⚠️ Calcule 50 × 1,10 = 55 €, puis 55 × 0,90 = 49,50 €.' }
      ]
    },
    {
      id: 'd12', chId: 'grandeurs_composees', cat: '⏱️ Durées', q: 'Convertis 2 h 15 min en heures décimales :',
      opts: [
        { txt: '2,15 h', ok: false, fb: '⚠️ Piège des durées : 1 h = 60 min (pas 100) ! 15 min = 15 ÷ 60 = 0,25 h.' },
        { txt: '2,25 h', ok: true,  fb: '✅ Parfait ! 15 min = un quart d’heure = 0,25 h, donc 2,25 h.' },
        { txt: '2,5 h',  ok: false, fb: '⚠️ 0,5 h correspond à 30 min (une demi-heure), pas 15 min.' }
      ]
    }
  ];

  const diagState = {
    idx: 0,
    picked: null,
    score: 0,
    done: false,
    valCode: ''
  };

  function openChapterMethodFromDiag(chId) {
    if (typeof window.switchStudentTab === 'function') {
      window.switchStudentTab('methodes');
      setTimeout(() => {
        const sel = document.querySelector('#panelMethodes select');
        if (sel && chId) { sel.value = chId; sel.dispatchEvent(new Event('change')); }
      }, 60);
    }
  }

  function answerDiagQ(optIdx) {
    if (diagState.picked !== null || diagState.done) return;
    const item = DIAG_BANK_4E[diagState.idx];
    const opt = item.opts[optIdx];
    diagState.picked = optIdx;
    if (opt.ok) {
      diagState.score++;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(860, 0.1);
    } else {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(220, 0.14);
      if (typeof window.addErrorNotebookItem === 'function') {
        const good = item.opts.find(o => o.ok);
        window.addErrorNotebookItem({
          key: `diag_${item.id}`,
          source: `Piège 4e (${item.cat})`,
          title: item.cat,
          question: item.q,
          answer: good ? good.txt : '',
          detail: opt.fb
        });
      }
    }
    renderDiagUI();
  }

  function nextDiagQ() {
    if (diagState.idx < DIAG_BANK_4E.length - 1) {
      diagState.idx++;
      diagState.picked = null;
      renderDiagUI();
    } else {
      diagState.done = true;
      const pct = Math.round((diagState.score / DIAG_BANK_4E.length) * 100);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_pieges_diag', diagState.score * 5 + 10, pct);
      if (typeof window.buildAutoValidationCode === 'function') diagState.valCode = window.buildAutoValidationCode(diagState.score, DIAG_BANK_4E.length, 'DIA');
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      renderDiagUI();
    }
  }

  function restartDiag() {
    diagState.idx = 0;
    diagState.picked = null;
    diagState.score = 0;
    diagState.done = false;
    diagState.valCode = '';
    renderDiagUI();
  }

  function copyDiagCode() {
    if (!diagState.valCode) return;
    const txt = `🎯 Pièges Classiques 4e (Diagnostic) : ${diagState.score}/${DIAG_BANK_4E.length} — Code : ${diagState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyDiaCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderDiagUI() {
    const box = document.getElementById('stuDiagWrap');
    if (!box) return;

    if (diagState.done) {
      const pct = Math.round((diagState.score / DIAG_BANK_4E.length) * 100);
      box.innerHTML = `
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.5rem;">🎯🏆</div>
          <div style="font-size:1.2rem; font-weight:900; color:#1e1b4b;">Bilan « Pièges Classiques 4e » : ${diagState.score} / ${DIAG_BANK_4E.length} (${pct} %)</div>
          <div style="font-size:0.86rem; color:#334155; font-weight:700;">Toutes tes erreurs éventuelles ont été ajoutées automatiquement dans ton <strong>Carnet d’erreurs</strong> !</div>
          ${diagState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(diagState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyDiaCode" onclick="copyDiagCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <button type="button" class="btn btn-primary" onclick="restartDiag()">🔄 Recommencer les 12 pièges</button>
        </div>`;
      return;
    }

    const item = DIAG_BANK_4E[diagState.idx];
    const chosen = diagState.picked !== null ? item.opts[diagState.picked] : null;

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill">🎯 Piège ${diagState.idx + 1} / ${DIAG_BANK_4E.length} • ${esc(item.cat)}</span>
        <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${diagState.score}</span>
      </div>

      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:14px; padding:18px; text-align:center; font-size:1.12rem; font-weight:900; color:#0f172a;">
        ${esc(item.q)}
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:9px;">
        ${item.opts.map((o, i) => {
          let bg = '#ffffff', bd = '#cbd5e1', col = '#0f172a';
          if (diagState.picked !== null) {
            if (o.ok) { bg = '#dcfce7'; bd = '#16a34a'; col = '#14532d'; }
            else if (i === diagState.picked) { bg = '#fee2e2'; bd = '#dc2626'; col = '#991b1b'; }
          }
          return `<button type="button" ${diagState.picked !== null ? 'disabled' : ''} onclick="answerDiagQ(${i})" style="padding:13px; border:2px solid ${bd}; background:${bg}; color:${col}; border-radius:12px; font-size:1.05rem; font-weight:900; cursor:pointer; font-family:inherit;">${esc(o.txt)}</button>`;
        }).join('')}
      </div>

      ${chosen ? `
        <div style="background:${chosen.ok ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${chosen.ok ? '#16a34a' : '#dc2626'}; border-radius:12px; padding:12px 14px; display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:0.9rem; font-weight:800; color:${chosen.ok ? '#14532d' : '#991b1b'};">${esc(chosen.fb)}</div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            ${!chosen.ok ? `<button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="openChapterMethodFromDiag('${item.chId}')">📖 Revoir la Fiche Méthode</button>` : '<span></span>'}
            <button type="button" class="btn btn-primary" onclick="nextDiagQ()">${diagState.idx < DIAG_BANK_4E.length - 1 ? 'Piège suivant →' : 'Voir mon bilan 🏆'}</button>
          </div>
        </div>` : ''}`;
  }

  /* ========================================================================
   * 2. 🪜 ESCALIER DE RÉUSSITE (3 PALIERS VISIBLES SUR LE PORTAIL ÉLÈVES)
   * ======================================================================== */
  function renderStudentStaircase() {
    const host = document.getElementById('studentStaircaseBar');
    if (!host) return;
    let totalXp = 0;
    try {
      const raw = localStorage.getItem('ph_maths4e_ex_stats_v1') || localStorage.getItem('paul_hermann_ex_stats_v1');
      if (raw) {
        const obj = JSON.parse(raw);
        Object.values(obj || {}).forEach(v => { totalXp += Number(v && v.xp) || 0; });
      }
    } catch (e) {}
    const steps = [
      { id: 'socle',   icon: '🥉', title: 'Palier 1 : Socle',          min: 0,   max: 150, desc: 'Automatismes & bases' },
      { id: 'attendu', icon: '🥈', title: 'Palier 2 : Attendu 4e',     min: 150, max: 450, desc: 'Exerciseurs & Méthodes' },
      { id: 'expert',  icon: '🥇', title: 'Palier 3 : Expert Brevet',  min: 450, max: 900, desc: 'Tâches complexes, DNL & Scratch' }
    ];
    host.innerHTML = `
      <div class="staircase-grid">
        ${steps.map(st => {
          const pct = Math.max(0, Math.min(100, Math.round(((totalXp - st.min) / Math.max(1, st.max - st.min)) * 100)));
          const active = totalXp >= st.min && (totalXp < st.max || st.id === 'expert');
          const done = totalXp >= st.max;
          return `
            <div class="stair-step ${done ? 'is-done' : (active ? 'is-active' : '')}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <strong style="font-size:0.8rem;">${st.icon} ${st.title}</strong>
                <span style="font-size:0.72rem; font-weight:900;">${done ? '✅ Validé' : `${pct} %`}</span>
              </div>
              <div class="stair-bar"><div class="stair-fill" style="width:${pct}%;"></div></div>
              <div style="font-size:0.7rem; opacity:0.8;">${st.desc}</div>
            </div>`;
        }).join('')}
      </div>`;
  }

  window.renderDiagUI = renderDiagUI;
  window.answerDiagQ = answerDiagQ;
  window.nextDiagQ = nextDiagQ;
  window.restartDiag = restartDiag;
  window.copyDiagCode = copyDiagCode;
  window.openChapterMethodFromDiag = openChapterMethodFromDiag;
  window.renderStudentStaircase = renderStudentStaircase;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(renderStudentStaircase, 120));
  } else {
    setTimeout(renderStudentStaircase, 120);
  }
})();;
/* --- END js/v146_modules.js --- */

/* --- BEGIN js/v159_modules.js --- */
/* ==========================================================================
 * MODULES PORTAIL ÉLÈVES v159/v163 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. ⛵ Parcours « Cap Saint-Pierre » (19 escales originales • 57 étoiles)
 *   2. 🏆 Vitrine « 12 Trophées de Progression & de Maîtrise »
 *   3. 🧭 Mode Zen / Simplifié (zéro surcharge visuelle)
 *   4. 🔊 Bouton Mute / Son global (salle informatique / étude)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const METH_READ_KEY = 'ph_maths4e_meth_read_v1';
  const ZEN_KEY = 'ph_maths4e_zen_mode_v1';
  const MUTE_KEY = 'ph_maths4e_student_mute_v1';

  /* ========================================================================
   * 19 ESCALES ORIGINALES — COLLÈGE PAUL HERMANN (SAINT-PIERRE)
   * ======================================================================== */
  const ESCALES_META_4E = {
    'produit-en-croix':           { icon: '🥟', quest: 'Samoussas & nems de Saint-Pierre',  tags: ['4e proportionnelle', 'Pourcentages', 'Ratios'] },
    'pythagore':                  { icon: '⛰️', quest: 'La pente du Piton des Neiges',      tags: ['Triangle rectangle', 'Hypoténuse', 'Réciproque'] },
    'nombres-relatifs':           { icon: '🌡️', quest: 'Du Piton des Neiges au lagon',      tags: ['Multiplication', 'Division', 'Règle des signes'] },
    'fractions':                  { icon: '🍍', quest: 'Le partage des ananas Victoria',    tags: ['Somme', 'Produit', 'Division & Inverse'] },
    'calcul-litteral-equations':  { icon: '🐝', quest: 'La ruche de Paul Hermann',          tags: ['Développer', 'Réduire', 'Équations'] },
    'puissances':                 { icon: '🌋', quest: 'L’énergie du Piton de la Fournaise',tags: ['Puissances de 10', 'Exposants', 'Notation scientifique'] },
    'thales':                     { icon: '🌺', quest: 'L’ombre du grand flamboyant',       tags: ['Droites parallèles', 'Rapports égaux', 'Agrandissement'] },
    'statistiques':               { icon: '🍒', quest: 'La récolte des letchis',            tags: ['Moyenne', 'Médiane', 'Étendue'] },
    'probabilites':               { icon: '🥟', quest: 'Le sachet surprise de samoussas',   tags: ['Hasard', 'Événement contraire', 'Fréquences'] },
    'espace-volumes':             { icon: '🍯', quest: 'Les pots de miel de Paul Hermann',  tags: ['Pyramide', 'Cône', 'Volumes & Conversions'] },
    'cosinus':                    { icon: '⚓', quest: 'Le phare du port de Saint-Pierre',  tags: ['Angle aigu', 'Adjacent / Hypoténuse', 'Arccos'] },
    'transformations':            { icon: '🐝', quest: 'Les alvéoles de la ruche',          tags: ['Translation', 'Rotation', 'Pavages'] },
    'grandeurs-composees':        { icon: '🚗', quest: 'Route des Tamarins & du Littoral',  tags: ['Vitesse v = d/t', 'Durées', 'Conversions'] },
    'arithmetique':               { icon: '🌿', quest: 'Les bottes de vanille Bourbon',     tags: ['Diviseurs', 'Nombres premiers', 'Décomposition'] },
    'triangles-egaux':            { icon: '⛵', quest: 'Les voiles du port de Saint-Pierre',tags: ['Cas d’égalité', 'Longueurs', 'Angles'] },
    'notion-fonction':            { icon: '📈', quest: 'Le trafic de la route du Littoral', tags: ['Image', 'Antécédent', 'Graphique & Tableau'] },
    'milieux-cercle-circonscrit': { icon: '🌺', quest: 'La place des Flamboyants',          tags: ['Milieux', 'Cercle circonscrit', 'Médiane'] },
    'pensee-informatique-scratch':{ icon: '🐝', quest: 'Le vol de l’abeille (Scratch)',     tags: ['Boucles', 'Conditions', 'Variables Scratch'] },
    'modeles-en-barres':          { icon: '🍍', quest: 'Caisses d’ananas & de longanis',    tags: ['Schéma visuel', 'Partages', 'Problèmes'] }
  };

  let advSearch = '';
  let advFilter = 'all'; // all | todo | wip | done3

  function loadMethReadMap() {
    try { return JSON.parse(localStorage.getItem(METH_READ_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function markMethodRead(chId) {
    if (!chId) return;
    const map = loadMethReadMap();
    map[chId] = true;
    try { localStorage.setItem(METH_READ_KEY, JSON.stringify(map)); } catch (e) {}
  }

  function findExerciceurForChapter(chId) {
    const list = (typeof EXERCICEURS !== 'undefined' && Array.isArray(EXERCICEURS)) ? EXERCICEURS : [];
    return list.find(ex => Array.isArray(ex.chapterIds) && ex.chapterIds.includes(chId)) || null;
  }

  function getQuestProgress(chId) {
    const readMap = loadMethReadMap();
    const ex = findExerciceurForChapter(chId);
    const exStats = (ex && typeof window.readLocalExStats === 'function')
      ? window.readLocalExStats(ex.id)
      : { xp: 0, bestScore: 0 };
    const bossProg = (typeof window.loadBossProgress === 'function')
      ? (window.loadBossProgress().beaten || {})
      : {};

    const s1 = !!readMap[chId];                         // 1. Méthode consultée
    const s2 = exStats.xp > 0 || exStats.bestScore > 0; // 2. Exerciseur démarré
    const s3 = exStats.bestScore >= 60;                 // 3. Score ≥ 60 %
    const s4 = exStats.bestScore >= 85;                 // 4. Score ≥ 85 %
    const s5 = !!bossProg[chId];                        // 5. Boss vaincu

    const steps = [s1, s2, s3, s4, s5];
    const doneSteps = steps.filter(Boolean).length;
    let stars = 0;
    if (doneSteps >= 1) stars = 1;
    if (doneSteps >= 3 || exStats.bestScore >= 75) stars = 2;
    if (doneSteps >= 4 || (s5 && exStats.bestScore >= 70)) stars = 3;

    return { ex, exStats, steps, doneSteps, stars };
  }

  function computeBadgesList(totalStars, questsStarted) {
    const readStats = (id) => (typeof window.readLocalExStats === 'function') ? window.readLocalExStats(id) : { xp: 0, bestScore: 0 };
    const readMap = loadMethReadMap();
    const methCount = Object.keys(readMap).length;
    const exList = (typeof EXERCICEURS !== 'undefined' && Array.isArray(EXERCICEURS)) ? EXERCICEURS : [];
    let totalXp = 0;
    exList.forEach(ex => { totalXp += readStats(ex.id).xp; });
    ['ex_automatismes_4e', 'ex_dnb_auto', 'ex_ds_blanc_4e', 'ex_vrai_faux_4e', 'ex_tache_complexe_4e', 'ex_balance_eq_4e', 'ex_copie_eleve_4e', 'ex_coach_rattrapage', 'ex_mini_manches_4e']
      .forEach(id => { totalXp += readStats(id).xp; });

    const coachXp = readStats('ex_coach_rattrapage').xp;
    const balXp = readStats('ex_balance_eq_4e').xp;
    const errXp = readStats('ex_copie_eleve_4e').xp;
    const tcxXp = readStats('ex_tache_complexe_4e').xp;
    const dsbBest = readStats('ex_ds_blanc_4e').bestScore;

    return [
      { icon: '🐝', name: 'Jeune Abeille',             desc: 'Gagner ses premiers XP',                ok: totalXp > 0 },
      { icon: '📖', name: 'Réflexe Méthode',           desc: 'Consulter une Fiche Méthode',           ok: methCount >= 1 },
      { icon: '🍯', name: 'Butineur Tenace',           desc: 'Terminer une séance Coach Rattrapage',  ok: coachXp > 0 },
      { icon: '🌺', name: 'Cap des 3 Escales',         desc: 'Obtenir 1★ sur 3 chapitres',            ok: questsStarted >= 3 },
      { icon: '🍍', name: 'Cap des 5 Escales',         desc: 'Obtenir 1★ sur 5 chapitres',            ok: questsStarted >= 5 },
      { icon: '⚖️', name: 'Équilibriste',              desc: 'Résoudre une équation à la Balance',    ok: balXp > 0 },
      { icon: '🔎', name: 'Détective Maths',           desc: 'Corriger des Copies d’Élève',           ok: errXp > 0 },
      { icon: '🧩', name: 'Architecte',                desc: 'Réussir une Tâche Complexe guidée',     ok: tcxXp > 0 },
      { icon: '📝', name: 'Mention DS',                desc: 'Obtenir ≥ 14/20 au DS Blanc Express',   ok: dsbBest >= 70 },
      { icon: '⛵', name: 'Navigateur de Saint-Pierre',desc: 'Cumuler 15 étoiles sur le Parcours',    ok: totalStars >= 15 },
      { icon: '⛰️', name: 'Sommet des Neiges',         desc: 'Cumuler 30 étoiles sur le Parcours',    ok: totalStars >= 30 },
      { icon: '🏆', name: 'Grand Maître Paul Hermann', desc: 'Cumuler 45 étoiles sur le Parcours',    ok: totalStars >= 45 }
    ];
  }

  function getAdventureSummary() {
    const chapters = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    let totalStars = 0;
    let questsStarted = 0;
    chapters.forEach(ch => {
      const p = getQuestProgress(ch.id);
      totalStars += p.stars;
      if (p.stars > 0) questsStarted++;
    });
    const badges = computeBadgesList(totalStars, questsStarted);
    const badgesUnlocked = badges.filter(b => b.ok).length;
    return {
      totalStars,
      maxStars: chapters.length * 3,
      questsStarted,
      badgesUnlocked,
      totalBadges: badges.length,
      badges
    };
  }

  function launchQuestBoss(chId) {
    if (typeof window.switchStudentTab === 'function') {
      if (typeof defisSubTab !== 'undefined') { try { defisSubTab = 'boss'; } catch (e) {} }
      window.switchStudentTab('defis');
      setTimeout(() => {
        if (typeof window.startBossForChapter === 'function') window.startBossForChapter(chId);
      }, 60);
    }
  }

  function launchQuestDsBlanc(chId) {
    if (typeof window.switchStudentTab === 'function') {
      if (typeof defisSubTab !== 'undefined') { try { defisSubTab = 'dsblanc'; } catch (e) {} }
      window.switchStudentTab('defis');
      setTimeout(() => {
        if (typeof window.dsbResetSetup === 'function') window.dsbResetSetup();
      }, 60);
    }
  }

  function renderAventurePanel() {
    const panel = document.getElementById('aventurePanel');
    if (!panel) return;
    const chapters = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const summary = getAdventureSummary();

    const qNorm = advSearch.trim().toLowerCase();
    let firstTodoId = null;

    const isChOk = (id) => !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(id);
    const enriched = chapters.map(ch => {
      const meta = ESCALES_META_4E[ch.id] || { icon: '📘', quest: ch.title, tags: [ch.tag] };
      const prog = getQuestProgress(ch.id);
      const unlocked = isChOk(ch.id);
      if (!firstTodoId && unlocked && prog.stars < 3) firstTodoId = ch.id;
      return { ch, meta, prog, unlocked };
    });
    const unlockedCount = enriched.filter(x => x.unlocked).length;
    const isClassRestricted = !!(window.PH_ACCESS && window.PH_ACCESS.getRuleForClass && window.PH_ACCESS.getRuleForClass().restricted);

    const filtered = enriched.filter(({ ch, meta, prog }) => {
      if (advFilter === 'todo' && prog.stars > 0) return false;
      if (advFilter === 'wip' && (prog.stars === 0 || prog.stars === 3)) return false;
      if (advFilter === 'done3' && prog.stars < 3) return false;
      if (!qNorm) return true;
      const hay = `${ch.tag} ${ch.title} ${meta.quest} ${meta.tags.join(' ')}`.toLowerCase();
      return hay.includes(qNorm);
    });

    const pctWorld = summary.maxStars ? Math.round((summary.totalStars / summary.maxStars) * 100) : 0;

    panel.innerHTML = `
      <div class="adv-hero">
        <div class="adv-hero-top">
          <div>
            <div class="adv-world-kicker">🧭 PARCOURS 4<sup>e</sup> • COLLÈGE PAUL HERMANN (SAINT-PIERRE)</div>
            <h2 class="adv-world-title">⛵ Cap Saint-Pierre — Les 19 Escales Maths 4<sup>e</sup></h2>
            <p class="adv-world-sub">Choisis librement ton escale, relève les défis et gagne jusqu’à 3 étoiles par chapitre pour atteindre l’Île aux Maths.${isClassRestricted ? ` <span class="ph-class-scope-pill" style="margin-left:6px;">🔓 ${unlockedCount} / ${chapters.length} chapitres ouverts pour ta classe</span>` : ''}</p>
          </div>
          <div class="adv-stars-box">
            <div class="adv-stars-big">⭐ ${summary.totalStars} / ${summary.maxStars}</div>
            <div class="adv-stars-lbl">étoiles remportées (${pctWorld} %)</div>
            <div class="adv-stars-bar"><div style="width:${pctWorld}%;"></div></div>
            <button type="button" class="adv-rosette-btn" onclick="switchStudentTab('objectifs')">🌸 Voir ma Rosace des Savoirs →</button>
          </div>
        </div>

        <div class="adv-controls-row">
          <div class="adv-search-box">
            <span>🔍</span>
            <input type="search" value="${esc(advSearch)}" placeholder="Rechercher une escale ou un chapitre (Pythagore, fractions, Thalès, Scratch...)" oninput="advSetSearch(this.value)">
          </div>
          <div class="adv-filter-pills">
            <button type="button" class="adv-pill ${advFilter === 'all' ? 'active' : ''}" onclick="advSetFilter('all')">🧭 Toutes (${chapters.length})</button>
            <button type="button" class="adv-pill ${advFilter === 'todo' ? 'active' : ''}" onclick="advSetFilter('todo')">🆕 À explorer</button>
            <button type="button" class="adv-pill ${advFilter === 'wip' ? 'active' : ''}" onclick="advSetFilter('wip')">🔥 En cours</button>
            <button type="button" class="adv-pill ${advFilter === 'done3' ? 'active' : ''}" onclick="advSetFilter('done3')">⭐ 3 étoiles</button>
          </div>
        </div>
      </div>

      <div class="adv-quests-grid">
        ${filtered.map(({ ch, meta, prog, unlocked }) => {
          const curChId = (window.PH_ACCESS && window.PH_ACCESS.getCurrentChapter) ? window.PH_ACCESS.getCurrentChapter() : '';
          const isCurCh = unlocked && curChId && (ch.id === curChId);
          const isNewCh = unlocked && (window.PH_ACCESS && window.PH_ACCESS.isNewChapter) ? window.PH_ACCESS.isNewChapter(ch.id) : false;
          const isStartHere = unlocked && (isCurCh || (!curChId && ch.id === firstTodoId));
          const starsStr = '★'.repeat(prog.stars) + '☆'.repeat(3 - prog.stars);
          const safeTitle = esc(ch.title).replace(/'/g, "\'");
          return `
            <article class="adv-quest-card ${!unlocked ? 'is-locked' : (prog.stars === 3 ? 'is-mastered' : '')} ${isStartHere ? 'is-start' : ''}">
              ${isCurCh ? `<div class="adv-start-badge" style="background:#6d28d9;">📍 Chapitre en cours</div>` : (isStartHere ? `<div class="adv-start-badge">👉 Prochaine escale</div>` : '')}${isNewCh ? `<span class="ph-new-badge" style="position:absolute; top:10px; right:12px;">Nouveau</span>` : ''}
              <div class="adv-q-head">
                <div class="adv-q-icon">${unlocked ? meta.icon : '🔒'}</div>
                <div style="flex:1; min-width:0;">
                  <div class="adv-q-ch">${esc(ch.tag)} • ${esc(ch.title)}</div>
                  <h3 class="adv-q-title">${esc(meta.quest)}</h3>
                </div>
                ${unlocked
                  ? `<div class="adv-q-stars" title="${prog.stars} / 3 étoiles">${starsStr}</div>`
                  : `<span class="ph-lock-pill">🔒 Bientôt en classe</span>`}
              </div>

              <div class="adv-steps-row" title="1: Méthode lue • 2: Démarré • 3: ≥60% • 4: ≥85% • 5: Boss vaincu">
                <span class="adv-steps-lbl">🎯 Paliers</span>
                ${prog.steps.map((ok, i) => `<span class="adv-step-dot ${ok ? 'ok' : ''}">${i + 1}</span>`).join('')}
                ${prog.exStats.bestScore ? `<span class="adv-best-tag">${prog.exStats.bestScore} %</span>` : ''}
              </div>

              <div class="adv-tags-row">
                ${meta.tags.map(t => `<span class="adv-tag">${esc(t)}</span>`).join('')}
              </div>

              <div class="adv-actions-row">
                ${unlocked ? `
                  <button type="button" class="adv-btn-play" style="background:linear-gradient(135deg,#059669,#16a34a);" onclick="window.PH_EXPRESS_10 && window.PH_EXPRESS_10.open('${esc(ch.id)}')">⚡ 10 min</button>
                  ${(window.PH_CHAPTER_DEFI_MAP && window.PH_CHAPTER_DEFI_MAP[ch.id]) ? `<button type="button" class="adv-btn-sec" style="border-color:#6366f1;" onclick="window.openChapterDefiDirect && window.openChapterDefiDirect('${esc(ch.id)}')">🎯 Défi</button>` : ''}
                  ${prog.ex ? `<a href="${esc(prog.ex.file)}" class="adv-btn-play">🎮 S’entraîner</a>` : ''}
                  <button type="button" class="adv-btn-sec" style="border-color:#15803d; color:#15803d;" onclick="window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open('${esc(ch.id)}', 'sommaire')">📘 Prép. D.S.</button>
                  <button type="button" class="adv-btn-sec" onclick="openStudentMethod('${esc(ch.id)}')">📖 Méthode</button>
                  <button type="button" class="adv-btn-sec" onclick="launchQuestBoss('${esc(ch.id)}')">👑 Boss</button>
                  <button type="button" class="adv-btn-sec" onclick="launchQuestDsBlanc('${esc(ch.id)}')">📝 DS</button>
                ` : `
                  <button type="button" class="ph-lock-btn" onclick="window.PH_ACCESS && window.PH_ACCESS.showLockedNotice('${safeTitle}')">🔒 Chapitre verrouillé — Bientôt en classe</button>
                `}
              </div>
            </article>`;
        }).join('') || `<div style="grid-column:1/-1; text-align:center; padding:26px; font-weight:800; color:#64748b;">Aucune escale ne correspond à ce filtre.</div>`}
      </div>

      ${(!(window.PH_ACCESS && window.PH_ACCESS.getDevoirCommunAccess) || window.PH_ACCESS.getDevoirCommunAccess().visible) ? `
        <section class="ph-dc-footer-card" aria-label="Préparer le devoir commun">
          <div>
            <strong style="font-size:1.02rem; color:#6d28d9;">📄 Préparer le Devoir Commun de 4<sup>e</sup> (1h30 • /50 points)</strong>
            <div style="font-size:0.82rem; color:var(--text-muted,#475569); margin-top:2px;">Sujets complets (2026–2027, 2025–2026 &amp; 2024–2025) et corrigés détaillés PDF en 8 exercices.</div>
          </div>
          <button type="button" class="btn btn-primary" style="background:#6d28d9; border-color:#6d28d9; font-weight:900;" onclick="window.PH_DC50_356 && window.PH_DC50_356.open()">📄 Ouvrir les Devoirs Communs →</button>
        </section>` : ''}
      <section class="adv-badges-section">
        <div class="adv-badges-hdr">
          <strong>🏆 Mes Trophées de Progression &amp; de Maîtrise · ${summary.badgesUnlocked} / ${summary.totalBadges}</strong>
          <span>Tes trophées se débloquent automatiquement au fil de tes entraînements et de tes progrès !</span>
        </div>
        <div class="adv-badges-grid">
          ${summary.badges.map(b => `
            <div class="adv-badge-item ${b.ok ? 'is-earned' : 'is-locked'}" title="${esc(b.desc)}">
              <div class="adv-badge-ico">${b.icon}</div>
              <div class="adv-badge-name">${esc(b.name)}</div>
              <div class="adv-badge-state">${b.ok ? '✅ Débloqué !' : esc(b.desc)}</div>
            </div>`).join('')}
        </div>
      </section>`;
  }

  /* ========================================================================
   * 3. 🧭 MODE ZEN / SIMPLIFIÉ (ZÉRO SURCHARGE VISUELLE)
   * ======================================================================== */
  function applyZenMode(on, switchTab) {
    document.body.classList.toggle('zen-mode', !!on);
    try { localStorage.setItem(ZEN_KEY, on ? '1' : '0'); } catch (e) {}
    const btn = document.getElementById('btnStudentZen');
    if (btn) {
      btn.textContent = on ? '🧭 Mode Complet' : '🧭 Mode Zen';
      btn.classList.toggle('is-active-ctrl', !!on);
    }
    if (on && switchTab && typeof window.switchStudentTab === 'function') {
      window.switchStudentTab('aventure');
    }
  }

  function toggleStudentZenMode() {
    const next = !document.body.classList.contains('zen-mode');
    applyZenMode(next, true);
  }

  /* ========================================================================
   * 4. 🔊 BOUTON MUTE / SON GLOBAL (SALLE INFORMATIQUE / ÉTUDE)
   * ======================================================================== */
  function applyStudentMute(muted) {
    window.__phStudentMuted = !!muted;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
    if (typeof stuGameRoom !== 'undefined' && stuGameRoom) {
      stuGameRoom.soundOn = !muted;
    }
    if (muted && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    const btn = document.getElementById('btnStudentMute');
    if (btn) {
      btn.textContent = muted ? '🔇 Muet' : '🔊 Son';
      btn.classList.toggle('is-active-ctrl', !!muted);
    }
  }

  function toggleStudentMute() {
    applyStudentMute(!window.__phStudentMuted);
  }

  /* ========================================================================
   * INITIALISATION & HOOKS NON-INTRUSIFS
   * ======================================================================== */
  function initV159Portal() {
    if (!document.getElementById('aventurePanel')) return;

    if (typeof window.openStudentMethod === 'function' && !window.openStudentMethod.__phWrapped) {
      const origOpenMeth = window.openStudentMethod;
      const wrapped = function (chId) {
        markMethodRead(chId);
        const res = origOpenMeth.apply(this, arguments);
        const av = document.getElementById('aventurePanel');
        if (av && av.style.display !== 'none') renderAventurePanel();
        return res;
      };
      wrapped.__phWrapped = true;
      window.openStudentMethod = wrapped;
    }

    if (typeof window.stuGameBeep === 'function' && !window.stuGameBeep.__phMuteWrapped) {
      const origBeep = window.stuGameBeep;
      const wrappedBeep = function () {
        if (window.__phStudentMuted) return;
        return origBeep.apply(this, arguments);
      };
      wrappedBeep.__phMuteWrapped = true;
      window.stuGameBeep = wrappedBeep;
    }

    try {
      applyStudentMute(localStorage.getItem(MUTE_KEY) === '1');
      if (localStorage.getItem(ZEN_KEY) === '1') {
        applyZenMode(true, true);
      }
    } catch (e) {}
  }

  window.renderAventurePanel = renderAventurePanel;
  window.getAdventureSummary = getAdventureSummary;
  window.launchQuestBoss = launchQuestBoss;
  window.launchQuestDsBlanc = launchQuestDsBlanc;
  window.toggleStudentZenMode = toggleStudentZenMode;
  window.toggleStudentMute = toggleStudentMute;
  window.advSetSearch = (v) => { advSearch = v; renderAventurePanel(); };
  window.advSetFilter = (f) => { advFilter = f; renderAventurePanel(); };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV159Portal, 80));
  } else {
    setTimeout(initV159Portal, 80);
  }
})();;
/* --- END js/v159_modules.js --- */

/* --- BEGIN js/v160_modules.js --- */
/* ==========================================================================
 * MODULES PORTAIL ÉLÈVES v160 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. 📺 Mode Classe (projection TBI épurée sans exposer les stats locales)
 *   2. 👨‍👩‍👧‍👦 Espace Parents (100 % RGPD, routine 10 min/j, Pronote & Bilan A4)
 *   3. ⛵ Traversée « Cap Saint-Pierre → Île aux Maths » (SVG dynamique 0→57 ★)
 *   4. ⚡ Mini-Manche Express (5 Q) intégrée sur chaque carte de Quête
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const CLASS_MODE_KEY = 'ph_maths4e_class_mode_v1';
  const MINI_ROUNDS_KEY = 'ph_maths4e_mini_rounds_v1';

  function loadMiniRounds() {
    try { return JSON.parse(localStorage.getItem(MINI_ROUNDS_KEY) || '{"total":0,"byCh":{}}') || { total: 0, byCh: {} }; }
    catch (e) { return { total: 0, byCh: {} }; }
  }
  function saveMiniRounds(obj) {
    try { localStorage.setItem(MINI_ROUNDS_KEY, JSON.stringify(obj)); } catch (e) {}
  }

  /* ========================================================================
   * 1. 📺 MODE CLASSE (PROJECTION TBI PROPRE SUR eleves.html)
   * ======================================================================== */
  function applyClassMode(on) {
    document.body.classList.toggle('class-mode', !!on);
    try { localStorage.setItem(CLASS_MODE_KEY, on ? '1' : '0'); } catch (e) {}
    const btn = document.getElementById('btnStudentClassMode');
    if (btn) {
      btn.textContent = on ? '📺 Quitter Classe' : '📺 Mode Classe';
      btn.classList.toggle('is-active-ctrl', !!on);
    }
  }
  function toggleStudentClassMode() {
    applyClassMode(!document.body.classList.contains('class-mode'));
  }

  /* ========================================================================
   * 2. 👨‍👩‍👧‍👦 ESPACE PARENTS (MODALE CLAIRE & RASSURANTE)
   * ======================================================================== */
  function openParentsModal() {
    let ov = document.getElementById('parentsSpaceOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'parentsSpaceOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:370; background:rgba(15,23,42,0.72); align-items:center; justify-content:center; padding:16px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeParentsModal(); });
      document.body.appendChild(ov);
    }
    const adv = (typeof window.getAdventureSummary === 'function')
      ? window.getAdventureSummary()
      : { totalStars: 0, maxStars: 57, badgesUnlocked: 0, totalBadges: 12 };
    const rounds = loadMiniRounds();
    let beltsCnt = 0, objAcquis = 0, objRevoir = 0, streakJ = 0, topErrs = [];
    try {
      beltsCnt = Object.keys(JSON.parse(localStorage.getItem('ph_maths4e_belts_v1') || '{}') || {}).length;
      const oMap = JSON.parse(localStorage.getItem('ph_maths4e_student_objectifs_v1') || '{}') || {};
      Object.values(oMap).forEach(v => { if (Number(v) === 2) objAcquis++; else if (Number(v) === 1) objRevoir++; });
      const stO = JSON.parse(localStorage.getItem('ph_maths4e_daily_streak_v1') || '{}') || {};
      streakJ = Number(stO.streak) || 0;
      const eArr = JSON.parse(localStorage.getItem('ph_maths4e_error_notebook_v1') || '[]') || [];
      topErrs = Array.isArray(eArr) ? eArr.slice(0, 3).map(e => String(e.title || e.source || '').trim()).filter(Boolean) : [];
    } catch (e) {}

    const summaryText = `Bilan Maths 4e : ${beltsCnt} ceinture(s) validée(s), ${objAcquis} objectifs acquis (${objRevoir} à retravailler), ${adv.totalStars}/${adv.maxStars} étoiles, série de ${streakJ} jour(s).${topErrs.length ? ' Priorités à revoir : ' + topErrs.join(', ') + '.' : ''}`;

    ov.style.display = 'flex';
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:780px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.42); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">👨‍👩‍👧‍👦 Espace Parents — Accompagner son enfant en Maths 4<sup>e</sup></strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeParentsModal()">✕ Fermer</button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:8px;">
          <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:11px; padding:9px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#166534;">🥋 Ceintures</div>
            <div style="font-size:1.15rem; font-weight:900; color:#15803d;">${beltsCnt} validée${beltsCnt > 1 ? 's' : ''}</div>
          </div>
          <div style="background:#eef2ff; border:1.5px solid #a5b4fc; border-radius:11px; padding:9px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#3730a3;">🌸 Savoirs 4e</div>
            <div style="font-size:1.1rem; font-weight:900; color:#312e81;">🟢 ${objAcquis} • 🟠 ${objRevoir}</div>
          </div>
          <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-radius:11px; padding:9px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#92400e;">⭐ Parcours 4e</div>
            <div style="font-size:1.1rem; font-weight:900; color:#b45309;">${adv.totalStars} / ${adv.maxStars} ★</div>
          </div>
          <div style="background:#fff7ed; border:1.5px solid #fdba74; border-radius:11px; padding:9px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#9a3412;">🔥 Régularité</div>
            <div style="font-size:1.1rem; font-weight:900; color:#c2410c;">${streakJ} jour${streakJ > 1 ? 's' : ''}</div>
          </div>
        </div>

        ${topErrs.length ? `
          <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-left:5px solid #dc2626; border-radius:12px; padding:10px 13px; font-size:0.84rem; color:#7f1d1d;">
            <strong>🎯 Points prioritaires à revoir cette semaine (Carnet d’erreurs) :</strong>
            <div style="margin-top:4px; font-weight:800;">• ${topErrs.map(esc).join('<br>• ')}</div>
          </div>` : `
          <div style="background:#ecfdf5; border:1.5px solid #86efac; border-radius:12px; padding:10px 13px; font-size:0.84rem; color:#14532d; font-weight:700;">
            ✨ Aucune erreur en attente dans le Carnet d’erreurs !
          </div>`}

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px; font-size:0.84rem;">
          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px;">
            <strong style="color:#1e3a8a;">⏱️ Routine idéale (10 min / jour sans stress)</strong>
            <ol style="margin:6px 0 0 0; padding-left:18px; line-height:1.55;">
              <li><strong>3 min :</strong> le <strong>📅 Défi du jour</strong> (3 questions) ou 10 cartes <strong>⚡ Flashcards Swipe</strong>.</li>
              <li><strong>5 min :</strong> un <strong>⚡ Parcours Express 10 min</strong> sur le chapitre étudié en classe.</li>
              <li><strong>2 min :</strong> utiliser <strong>🔊 Écouter</strong>, <strong>✏️ Brouillon</strong> ou <strong>❓ Exemple corrigé</strong> si une notion coince.</li>
            </ol>
          </div>
          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px;">
            <strong style="color:#1e3a8a;">🔒 Confidentialité RGPD &amp; Accessibilité</strong>
            <p style="margin:6px 0 0 0; line-height:1.5;">
              100 % gratuit, sans publicité ni compte personnel (uniquement un code anonyme remis par l’enseignant si la synchro est activée). Modes <strong>👁️ Confort Dys</strong>, <strong>🐢 Audio lent</strong> et <strong>📏 Règle de lecture</strong> inclus dans <code>⚙️ Options</code>.
            </p>
          </div>
        </div>

        ${window.PH_HEATMAP && window.PH_HEATMAP.renderHtml ? window.PH_HEATMAP.renderHtml(null, { weeks: 12, compact: true }) : ''}

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-top:1px solid #e2e8f0; padding-top:10px;">
          <button type="button" class="btn btn-secondary" onclick="navigator.clipboard && navigator.clipboard.writeText(${JSON.stringify(summaryText)}).then(()=>window.phUiToast&&window.phUiToast('📋 Résumé copié !'))">📋 Copier le résumé</button>
          <button type="button" class="btn btn-primary" onclick="closeParentsModal(); window.openStudentProgressReport && window.openStudentProgressReport();">📈 Voir / Imprimer le Bilan complet (A4)</button>
        </div>
      </div>`;
  }
  function closeParentsModal() {
    const ov = document.getElementById('parentsSpaceOverlay');
    if (ov) ov.style.display = 'none';
  }

  /* ========================================================================
   * 3. ⛵ TRAVERSÉE VERS L’ÎLE AUX MATHS (SVG DYNAMIQUE ORIGINAL — ST-PIERRE)
   * ======================================================================== */
  const VOYAGE_STAGES = [
    { stars: 0,  x: 64,  y: 96, icon: '⚓', name: 'Port St-Pierre' },
    { stars: 10, x: 198, y: 84, icon: '🌊', name: 'Passe du Récif' },
    { stars: 22, x: 340, y: 74, icon: '🧭', name: 'Grand Large' },
    { stars: 38, x: 478, y: 64, icon: '🗼', name: 'Phare des Étoiles' },
    { stars: 50, x: 610, y: 54, icon: '🏝️', name: 'Île aux Maths' }
  ];

  function buildVoyageTrackHtml(totalStars, maxStars, roundsTotal) {
    let curStage = VOYAGE_STAGES[0];
    let nextStage = VOYAGE_STAGES[1];
    for (let i = 0; i < VOYAGE_STAGES.length; i++) {
      if (totalStars >= VOYAGE_STAGES[i].stars) {
        curStage = VOYAGE_STAGES[i];
        nextStage = VOYAGE_STAGES[i + 1] || null;
      }
    }
    let ax = VOYAGE_STAGES[0].x, ay = VOYAGE_STAGES[0].y;
    for (let i = 0; i < VOYAGE_STAGES.length - 1; i++) {
      const a = VOYAGE_STAGES[i], b = VOYAGE_STAGES[i + 1];
      if (totalStars >= b.stars) { ax = b.x; ay = b.y; }
      else if (totalStars >= a.stars) {
        const t = (totalStars - a.stars) / Math.max(1, b.stars - a.stars);
        ax = Math.round(a.x + (b.x - a.x) * t);
        ay = Math.round(a.y + (b.y - a.y) * t);
        break;
      }
    }
    const nextMsg = nextStage
      ? `Encore <strong>${nextStage.stars - totalStars} ★</strong> pour atteindre <strong>${nextStage.icon} ${nextStage.name}</strong>`
      : `🏆 Cap atteint : bienvenue sur l’Île aux Maths !`;

    return `
      <div class="voyage-ascent-card" id="voyageAscentCard">
        <div class="voyage-ascent-hdr">
          <div>
            <strong>⛵ Traversée « Cap Saint-Pierre → Île aux Maths »</strong>
            <span class="voyage-stage-pill">${curStage.icon} Cap actuel : ${curStage.name}</span>
          </div>
          <div style="font-size:0.8rem; color:#475569; font-weight:700;">
            ${nextMsg} &nbsp;•&nbsp; ⚡ Séries express : <strong>${roundsTotal} / 10</strong>
          </div>
        </div>
        <svg viewBox="0 0 680 148" style="width:100%; height:auto; max-height:142px; display:block;" aria-label="Traversée vers l'Île aux Maths">
          <defs>
            <linearGradient id="skySeaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="55%" stop-color="#f0f9ff"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient>
            <linearGradient id="oceanG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#0284c7"/><stop offset="55%" stop-color="#2563eb"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient>
          </defs>
          <rect x="0" y="0" width="680" height="148" rx="12" fill="url(#skySeaG)"/>
          <!-- Vagues océan Indien -->
          <path d="M0,105 Q85,90 170,100 T340,92 T510,82 T680,74 L680,148 L0,148 Z" fill="url(#oceanG)" opacity="0.22"/>
          <!-- Cap maritime pointillé -->
          <polyline points="64,96 198,84 340,74 478,64 610,54" fill="none" stroke="#0284c7" stroke-width="3.5" stroke-dasharray="7,5"/>
          <!-- Escales -->
          ${VOYAGE_STAGES.map(st => {
            const reached = totalStars >= st.stars;
            return `
              <circle cx="${st.x}" cy="${st.y}" r="8" fill="${reached ? '#0284c7' : '#ffffff'}" stroke="${reached ? '#0c4a6e' : '#64748b'}" stroke-width="2.5"/>
              <text x="${st.x}" y="${st.y + 22}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${reached ? '#0f172a' : '#64748b'}" font-family="Segoe UI, Arial, sans-serif">${st.icon} ${st.name}</text>
              <text x="${st.x}" y="${st.y + 34}" text-anchor="middle" font-size="9" font-weight="700" fill="#475569" font-family="Segoe UI, Arial, sans-serif">${st.stars} ★</text>`;
          }).join('')}
          <!-- Voilier dynamique -->
          <g transform="translate(${ax}, ${ay - 19})">
            <circle cx="0" cy="0" r="14" fill="#f59e0b" stroke="#0f172a" stroke-width="2.2"/>
            <text x="0" y="5" text-anchor="middle" font-size="15">⛵</text>
          </g>
        </svg>
      </div>`;
  }

  /* ========================================================================
   * 4. ⚡ MINI-MANCHE EXPRESS (5 QUESTIONS FLASH SUR PLACE PAR QUÊTE)
   * ======================================================================== */
  const mmState = {
    chId: '',
    chTitle: '',
    questions: [],
    idx: 0,
    score: 0,
    userAns: '',
    checked: false,
    lastOk: false,
    done: false
  };

  function normAns(raw) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(raw || '');
    return (tmp.textContent || tmp.innerText || '')
      .toLowerCase().replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*')
      .replace(/²/g, '^2').replace(/\s+/g, '').replace(/^(x=|y=|réponse:|reponse:)/, '').trim();
  }

  function matchMiniAns(uRaw, eRaw) {
    const u = normAns(uRaw), e = normAns(eRaw);
    if (!u || !e) return false;
    if (u === e) return true;
    const un = parseFloat(u.replace(/[^0-9.\-]/g, ''));
    const en = parseFloat(e.replace(/[^0-9.\-]/g, ''));
    if (!isNaN(un) && !isNaN(en) && Math.abs(un - en) < 0.011 && /^[0-9.\-+a-z%°€²³\/]+$/.test(u)) return true;
    return false;
  }

  function openMiniManche(chId) {
    const chapters = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const ch = chapters.find(c => c.id === chId);
    if (!ch) return;

    const qs = [];
    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    let guard = 0;
    while (qs.length < 5 && guard < 40 && gens.length) {
      guard++;
      try {
        const it = gens[(qs.length + guard - 1) % gens.length]();
        if (it && it.question && it.answer) {
          qs.push({ cat: it.category || ch.title, question: it.question, answer: String(it.answer), detail: it.detail || '' });
        }
      } catch (e) {}
    }
    if (qs.length < 5 && typeof FLASHCARDS_4E !== 'undefined' && Array.isArray(FLASHCARDS_4E)) {
      FLASHCARDS_4E.filter(c => c.ch === chId).forEach(c => {
        if (qs.length < 5) qs.push({ cat: 'Cours 4e', question: c.q, answer: c.a, detail: '' });
      });
    }
    if (!qs.length) {
      if (typeof window.openStudentMethod === 'function') window.openStudentMethod(chId);
      return;
    }

    mmState.chId = chId;
    mmState.chTitle = `${ch.tag} — ${ch.title}`;
    mmState.questions = qs.slice(0, 5);
    mmState.idx = 0;
    mmState.score = 0;
    mmState.userAns = '';
    mmState.checked = false;
    mmState.lastOk = false;
    mmState.done = false;

    let ov = document.getElementById('miniMancheOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'miniMancheOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:375; background:rgba(15,23,42,0.74); align-items:center; justify-content:center; padding:16px;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderMiniManche();
  }

  function closeMiniManche() {
    const ov = document.getElementById('miniMancheOverlay');
    if (ov) ov.style.display = 'none';
  }

  function checkMiniManche() {
    if (mmState.checked || mmState.done) return;
    const q = mmState.questions[mmState.idx];
    const ok = matchMiniAns(mmState.userAns, q.answer);
    mmState.checked = true;
    mmState.lastOk = ok;
    if (ok) {
      mmState.score++;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(860, 0.09);
    } else {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(220, 0.13);
      if (typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `mm_${mmState.chId}_${mmState.idx}_${Date.now() % 1000}`,
          source: `⚡ Mini-Manche (${mmState.chTitle})`,
          title: q.cat,
          question: q.question,
          answer: q.answer,
          detail: q.detail || ''
        });
      }
    }
    renderMiniManche();
  }

  function nextMiniManche() {
    if (mmState.idx < mmState.questions.length - 1) {
      mmState.idx++;
      mmState.userAns = '';
      mmState.checked = false;
      renderMiniManche();
    } else {
      mmState.done = true;
      const pct = Math.round((mmState.score / mmState.questions.length) * 100);
      const r = loadMiniRounds();
      r.total = (r.total || 0) + 1;
      if (!r.byCh) r.byCh = {};
      r.byCh[mmState.chId] = Math.max(r.byCh[mmState.chId] || 0, pct);
      saveMiniRounds(r);

      // Si réussite ≥ 60 %, marque la méthode/étape 1 comme explorée pour aider à décrocher la 1re ★
      if (pct >= 60) {
        try {
          const m = JSON.parse(localStorage.getItem('ph_maths4e_meth_read_v1') || '{}') || {};
          m[mmState.chId] = true;
          localStorage.setItem('ph_maths4e_meth_read_v1', JSON.stringify(m));
        } catch (e) {}
      }
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_mini_manches_4e', mmState.score * 4 + 5, pct);
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      if (typeof window.renderCoachRattrapage === 'function') window.renderCoachRattrapage();
      if (typeof window.renderAventurePanel === 'function') window.renderAventurePanel();
      renderMiniManche();
    }
  }

  function renderMiniManche() {
    const ov = document.getElementById('miniMancheOverlay');
    if (!ov || ov.style.display === 'none') return;

    if (mmState.done) {
      const pct = Math.round((mmState.score / mmState.questions.length) * 100);
      ov.innerHTML = `
        <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:560px; width:100%; padding:24px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:11px; box-shadow:0 24px 60px rgba(0,0,0,0.45);">
          <div style="font-size:2.4rem;">⚡⭐</div>
          <div style="font-size:1.25rem; font-weight:900; color:#1e3a8a;">Mini-Manche terminée : ${mmState.score} / ${mmState.questions.length} (${pct} %)</div>
          <div style="font-size:0.86rem; color:#475569; font-weight:700;">${esc(mmState.chTitle)} • ${pct >= 60 ? 'Bravo ! Ta progression sur la Parcours Cap Saint-Pierre a été mise à jour.' : 'Tes erreurs ont été ajoutées au Carnet d’erreurs pour t’entraîner.'}</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
            <button type="button" class="btn btn-primary" onclick="openMiniManche('${esc(mmState.chId)}')">🔄 Rejouer 5 Q</button>
            <button type="button" class="btn btn-secondary" onclick="closeMiniManche()">🗺️ Retour à la Carte</button>
          </div>
        </div>`;
      return;
    }

    const q = mmState.questions[mmState.idx];
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:620px; width:100%; padding:20px 22px; display:flex; flex-direction:column; gap:12px; box-shadow:0 24px 60px rgba(0,0,0,0.45);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:0.96rem; color:#1e3a8a;">⚡ Mini-Manche Express • ${esc(mmState.chTitle)}</strong>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px;" onclick="closeMiniManche()">✕</button>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="flash-cat-pill">Question ${mmState.idx + 1} / ${mmState.questions.length} • ${esc(q.cat)}</span>
          <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${mmState.score}</span>
        </div>
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:14px; font-size:1.06rem; font-weight:800; color:#0f172a;">
          <button type="button" class="dys-speak-btn" onclick="window.speakFrMath && window.speakFrMath(this.parentElement, this)">🔊 Lire</button>
          <div>${q.question}</div>
        </div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <input type="text" id="mmAnsInput" class="auto-input" style="flex:1; min-width:180px;" ${mmState.checked ? 'disabled' : ''} placeholder="Ta réponse..." value="${esc(mmState.userAns)}" oninput="mmSetAns(this.value)" onkeydown="if(event.key==='Enter') ${mmState.checked ? 'nextMiniManche()' : 'checkMiniManche()'}">
          ${!mmState.checked ? `<button type="button" class="btn btn-primary" onclick="checkMiniManche()">✅ Valider</button>` : ''}
        </div>
        ${mmState.checked ? `
          <div style="background:${mmState.lastOk ? '#f0fdf4' : '#fef2f2'}; border:1.5px solid ${mmState.lastOk ? '#16a34a' : '#dc2626'}; border-radius:11px; padding:10px 13px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div style="font-weight:800; font-size:0.88rem; color:${mmState.lastOk ? '#14532d' : '#991b1b'}; flex:1;">
              ${mmState.lastOk ? '🎉 Exact !' : `❌ Attendu : ${q.answer}`}
              ${q.detail ? `<div style="font-size:0.8rem; margin-top:2px; color:#475569;">💡 ${q.detail}</div>` : ''}
            </div>
            <button type="button" class="btn btn-primary" onclick="nextMiniManche()">${mmState.idx < mmState.questions.length - 1 ? 'Suivante →' : 'Terminer 🏆'}</button>
          </div>` : ''}
      </div>`;
    if (!mmState.checked) {
      setTimeout(() => { const inp = document.getElementById('mmAnsInput'); if (inp) inp.focus(); }, 30);
    }
  }

  /* ========================================================================
   * HOOK NON-INTRUSIF SUR renderAventurePanel() (AJOUTE voyage + BOUTONS ⚡ 5 Q)
   * ======================================================================== */
  function enhanceAventureDom() {
    const panel = document.getElementById('aventurePanel');
    if (!panel || !panel.querySelector('.adv-hero')) return;

    // 1. Insérer la Traversée SVG Cap Saint-Pierre juste après .adv-hero
    const oldVoyage = document.getElementById('voyageAscentCard');
    if (oldVoyage) oldVoyage.remove();
    const sum = (typeof window.getAdventureSummary === 'function')
      ? window.getAdventureSummary()
      : { totalStars: 0, maxStars: 57 };
    const rounds = loadMiniRounds();
    const hero = panel.querySelector('.adv-hero');
    if (hero) {
      hero.insertAdjacentHTML('afterend', buildVoyageTrackHtml(sum.totalStars, sum.maxStars, rounds.total || 0));
    }

    // 2. Ajouter le bouton « ⚡ 5 Q » dans chaque carte de quête
    panel.querySelectorAll('.adv-quest-card').forEach(card => {
      const actions = card.querySelector('.adv-actions-row');
      if (!actions || actions.querySelector('.adv-btn-mini')) return;
      const methBtn = actions.querySelector('button[onclick*="openStudentMethod"]');
      if (!methBtn) return;
      const m = methBtn.getAttribute('onclick').match(/openStudentMethod\('([^']+)'\)/);
      if (!m) return;
      const chId = m[1];
      const bestMini = (rounds.byCh && rounds.byCh[chId]) ? ` (${rounds.byCh[chId]}%)` : '';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'adv-btn-sec adv-btn-mini';
      btn.title = 'Faire 5 questions flash rapides sur ce chapitre sans quitter la Carte';
      btn.textContent = `⚡ 5 Q${bestMini}`;
      btn.addEventListener('click', () => openMiniManche(chId));
      actions.appendChild(btn);
    });
  }

  function initV160() {
    if (!document.getElementById('aventurePanel')) return;

    // Wrap renderAventurePanel pour injecter automatiquement la Traversée SVG & les boutons ⚡ 5 Q
    if (typeof window.renderAventurePanel === 'function' && !window.renderAventurePanel.__v160Wrapped) {
      const origRender = window.renderAventurePanel;
      const wrapped = function () {
        const res = origRender.apply(this, arguments);
        enhanceAventureDom();
        return res;
      };
      wrapped.__v160Wrapped = true;
      window.renderAventurePanel = wrapped;
    }

    // Restaurer Mode Classe sauvegardé
    try {
      if (localStorage.getItem(CLASS_MODE_KEY) === '1') applyClassMode(true);
    } catch (e) {}

    // Si Parcours Cap Saint-Pierre est déjà affichée
    const av = document.getElementById('aventurePanel');
    if (av && av.style.display !== 'none') enhanceAventureDom();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeParentsModal();
      closeMiniManche();
    }
  });

  // Expose minimal clean API
  window.toggleStudentClassMode = toggleStudentClassMode;
  window.openParentsModal = openParentsModal;
  window.closeParentsModal = closeParentsModal;
  window.openMiniManche = openMiniManche;
  window.closeMiniManche = closeMiniManche;
  window.checkMiniManche = checkMiniManche;
  window.nextMiniManche = nextMiniManche;
  window.mmSetAns = (v) => { mmState.userAns = v; };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV160, 120));
  } else {
    setTimeout(initV160, 120);
  }
})();;
/* --- END js/v160_modules.js --- */
