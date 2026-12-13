/* ==========================================================================
 * MODULES PÉDAGOGIQUES v155 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. ⚡ Défi « Vrai ou Faux Éclair » (30 affirmations • Combo • PH-VFX)
 *   2. 🎯 Coach « Ma Séance de Rattrapage » (3 priorités + 5 min — Élèves)
 *   3. 🧮 Générateur « Fiche Calcul Mental Chrono » (PDF A4 — 2 fiches/page)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ========================================================================
   * 1. ⚡ DÉFI « VRAI OU FAUX ÉCLAIR » (30 AFFIRMATIONS 4e + COMBO + PH-VFX)
   * ======================================================================== */
  const VFX_BANK_4E = [
    { cat: '± Relatifs', stmt: '(−5)² est égal à −25.', ans: false, exp: 'Faux ! Les parenthèses incluent le signe « − » : (−5) × (−5) = +25.' },
    { cat: '± Relatifs', stmt: '−4² est égal à −16.', ans: true, exp: 'Vrai ! Sans parenthèses, le carré ne porte que sur le 4 : −(4 × 4) = −16.' },
    { cat: '± Relatifs', stmt: 'Le produit de 5 nombres négatifs est toujours négatif.', ans: true, exp: 'Vrai ! 5 est un nombre impair de facteurs négatifs → résultat négatif.' },
    { cat: '± Relatifs', stmt: 'Soustraire −7 revient à ajouter 7.', ans: true, exp: 'Vrai ! a − (−7) = a + 7.' },
    { cat: '± Relatifs', stmt: '−3 + 4 × (−2) est égal à −2.', ans: false, exp: 'Faux ! Multiplication prioritaire : 4 × (−2) = −8, puis −3 + (−8) = −11.' },
    { cat: '🍰 Fractions', stmt: '1/2 + 1/3 est égal à 2/5.', ans: false, exp: 'Faux ! On n’additionne jamais les dénominateurs : 3/6 + 2/6 = 5/6.' },
    { cat: '🍰 Fractions', stmt: 'Diviser par 2/3 revient à multiplier par 3/2.', ans: true, exp: 'Vrai ! Diviser par une fraction = multiplier par son inverse.' },
    { cat: '🍰 Fractions', stmt: 'L’inverse de 4 est −4.', ans: false, exp: 'Faux ! −4 est l’OPPOSÉ de 4. L’inverse de 4 est 1/4 (0,25).' },
    { cat: '🍰 Fractions', stmt: '2/3 × 3/2 est égal à 1.', ans: true, exp: 'Vrai ! Le produit d’un nombre par son inverse vaut toujours 1.' },
    { cat: '📐 Pythagore', stmt: 'Dans un triangle rectangle, l’hypoténuse est toujours le côté le plus long.', ans: true, exp: 'Vrai ! Elle est située en face de l’angle droit.' },
    { cat: '📐 Pythagore', stmt: 'Si BC² = 49, alors BC = 24,5.', ans: false, exp: 'Faux ! On prend la racine carrée √49 = 7 (et non ÷ 2 !).' },
    { cat: '📐 Pythagore', stmt: 'Un triangle de côtés 3 cm, 4 cm et 5 cm est rectangle.', ans: true, exp: 'Vrai ! 3² + 4² = 9 + 16 = 25 = 5² (réciproque de Pythagore).' },
    { cat: '🔤 Littéral', stmt: '3x + 5x est égal à 8x².', ans: false, exp: 'Faux ! 3x + 5x = 8x (la puissance ne change pas en addition).' },
    { cat: '🔤 Littéral', stmt: '3x × 5x est égal à 15x².', ans: true, exp: 'Vrai ! 3 × 5 = 15 et x × x = x², donc 15x².' },
    { cat: '🔤 Littéral', stmt: '3(x + 4) est égal à 3x + 4.', ans: false, exp: 'Faux ! On distribue sur les deux termes : 3 × x + 3 × 4 = 3x + 12.' },
    { cat: '🔤 Littéral', stmt: '−2(x − 5) est égal à −2x + 10.', ans: true, exp: 'Vrai ! (−2) × (−5) = +10.' },
    { cat: '⚖️ Équations', stmt: 'La solution de 4x = 12 est x = 8.', ans: false, exp: 'Faux ! Entre 4 et x il y a une multiplication → x = 12 ÷ 4 = 3.' },
    { cat: '⚖️ Équations', stmt: 'x = 5 est solution de l’équation 2x − 3 = 7.', ans: true, exp: 'Vrai ! 2 × 5 − 3 = 10 − 3 = 7.' },
    { cat: '🔟 Puissances', stmt: '10⁻² est un nombre négatif.', ans: false, exp: 'Faux ! 10⁻² = 1/100 = 0,01 (positif !).' },
    { cat: '🔟 Puissances', stmt: '10³ × 10² est égal à 10⁵.', ans: true, exp: 'Vrai ! On additionne les exposants : 3 + 2 = 5.' },
    { cat: '🔟 Puissances', stmt: '45 × 10³ est une écriture scientifique.', ans: false, exp: 'Faux ! Le nombre devant ×10ⁿ doit être entre 1 et 10 → 4,5 × 10⁴.' },
    { cat: '🏷️ Pourcentages', stmt: 'Augmenter un prix de 10 % puis le baisser de 10 % le ramène au prix initial.', ans: false, exp: 'Faux ! 1,10 × 0,90 = 0,99 → le prix a finalement baissé de 1 %.' },
    { cat: '🏷️ Pourcentages', stmt: 'Baisser un prix de 25 % revient à le multiplier par 0,75.', ans: true, exp: 'Vrai ! 100 % − 25 % = 75 % = 0,75.' },
    { cat: '📊 Proportionnalité', stmt: 'Sur un graphique, une situation de proportionnalité est représentée par une droite passant par l’origine.', ans: true, exp: 'Vrai ! Points alignés + passage par (0 ; 0).' },
    { cat: '⏱️ Durées', stmt: '1 h 30 min est égal à 1,3 h.', ans: false, exp: 'Faux ! 30 min = 0,5 h (une demi-heure), donc 1,5 h.' },
    { cat: '📐 Cosinus', stmt: 'Le cosinus d’un angle aigu peut être égal à 1,4.', ans: false, exp: 'Faux ! Adjacent < Hypoténuse, donc cos(angle) est toujours compris entre 0 et 1.' },
    { cat: '📈 Statistiques', stmt: 'La médiane d’une série est toujours égale à sa moyenne.', ans: false, exp: 'Faux ! Ce sont deux indicateurs différents (la médiane partage la série ordonnée en deux).' },
    { cat: '🎲 Probabilités', stmt: 'Une probabilité est toujours comprise entre 0 et 1.', ans: true, exp: 'Vrai ! 0 = événement impossible, 1 = événement certain.' },
    { cat: '🧊 Volumes', stmt: 'Le volume d’un cône est 3 fois plus petit que celui du cylindre de même base et même hauteur.', ans: true, exp: 'Vrai ! V_cône = (π × r² × h) ÷ 3.' },
    { cat: '🐱 Scratch', stmt: 'Pour tracer un triangle équilatéral en Scratch, le lutin doit tourner de 120° à chaque sommet.', ans: true, exp: 'Vrai ! L’angle extérieur vaut 180° − 60° = 120° (3 × 120° = 360°).' }
  ];

  const vfxState = {
    isStudent: false,
    targetId: 'vfxModalBody',
    questions: [],
    idx: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    picked: null,
    done: false,
    valCode: ''
  };

  function startVfxGame(isStudent, targetId) {
    vfxState.isStudent = !!isStudent;
    vfxState.targetId = targetId || (isStudent ? 'stuVfxWrap' : 'vfxModalBody');
    vfxState.questions = shuffle(VFX_BANK_4E).slice(0, 15);
    vfxState.idx = 0;
    vfxState.score = 0;
    vfxState.combo = 0;
    vfxState.maxCombo = 0;
    vfxState.picked = null;
    vfxState.done = false;
    vfxState.valCode = '';
    renderVfxUI();
  }

  function openVfxModal() {
    startVfxGame(false, 'vfxModalBody');
    const m = document.getElementById('vfxModal');
    if (m) m.classList.add('open');
  }
  function closeVfxModal() {
    const m = document.getElementById('vfxModal');
    if (m) m.classList.remove('open');
  }

  function answerVfx(choiceBool) {
    if (vfxState.picked !== null || vfxState.done) return;
    const cur = vfxState.questions[vfxState.idx];
    vfxState.picked = choiceBool;
    const isOk = (choiceBool === cur.ans);
    if (isOk) {
      vfxState.score++;
      vfxState.combo++;
      if (vfxState.combo > vfxState.maxCombo) vfxState.maxCombo = vfxState.combo;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(860, 0.09);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(860, 0.09, 0.45);
    } else {
      vfxState.combo = 0;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(220, 0.13);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(220, 0.13, 0.45);
      if (vfxState.isStudent && typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `vfx_${cur.cat}_${cur.stmt.slice(0, 18)}`,
          source: `⚡ Vrai/Faux (${cur.cat})`,
          title: cur.cat,
          question: `Vrai ou Faux ? ${cur.stmt}`,
          answer: cur.ans ? 'VRAI' : 'FAUX',
          detail: cur.exp
        });
      }
    }
    renderVfxUI();
  }

  function nextVfxQ() {
    if (vfxState.idx < vfxState.questions.length - 1) {
      vfxState.idx++;
      vfxState.picked = null;
      renderVfxUI();
    } else {
      vfxState.done = true;
      if (vfxState.isStudent) {
        const pct = Math.round((vfxState.score / vfxState.questions.length) * 100);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_vrai_faux_4e', vfxState.score * 4 + 10, pct);
        if (typeof window.buildAutoValidationCode === 'function') vfxState.valCode = window.buildAutoValidationCode(vfxState.score, vfxState.questions.length, 'VFX');
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
        if (typeof window.renderCoachRattrapage === 'function') window.renderCoachRattrapage();
      }
      renderVfxUI();
    }
  }

  function copyVfxCode() {
    if (!vfxState.valCode) return;
    const txt = `⚡ Vrai ou Faux Éclair 4e : ${vfxState.score}/${vfxState.questions.length} (Max combo ${vfxState.maxCombo}) — Code : ${vfxState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyVfxCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderVfxUI() {
    const box = document.getElementById(vfxState.targetId);
    if (!box) return;
    if (!vfxState.questions.length) { startVfxGame(vfxState.isStudent, vfxState.targetId); return; }

    if (vfxState.done) {
      const pct = Math.round((vfxState.score / vfxState.questions.length) * 100);
      box.innerHTML = `
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.4rem;">⚡🏆</div>
          <div style="font-size:1.3rem; font-weight:900; color:#1e1b4b;">Score Vrai/Faux Éclair : ${vfxState.score} / ${vfxState.questions.length} (${pct} %)</div>
          <div style="font-size:0.9rem; font-weight:800; color:#d97706;">🔥 Meilleur combo : ${vfxState.maxCombo} d’affilée !</div>
          ${vfxState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(vfxState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyVfxCode" onclick="copyVfxCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <button type="button" class="btn btn-primary" onclick="startVfxGame(${vfxState.isStudent}, '${vfxState.targetId}')">🔄 Nouvelle série de 15 affirmations</button>
        </div>`;
      return;
    }

    const cur = vfxState.questions[vfxState.idx];
    const isOk = vfxState.picked !== null && vfxState.picked === cur.ans;

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill">⚡ Affirmation ${vfxState.idx + 1} / ${vfxState.questions.length} • ${esc(cur.cat)}</span>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${vfxState.score}</span>
          <span class="flash-cat-pill" style="background:#fef3c7; color:#92400e;">🔥 Combo : ${vfxState.combo}</span>
        </div>
      </div>

      <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:16px; padding:24px 22px; text-align:center;">
        <div style="font-size:0.8rem; font-weight:900; color:#fde047; text-transform:uppercase; margin-bottom:6px;">VRAI OU FAUX ?</div>
        <div style="font-size:clamp(1.18rem, 2.4vw, 1.55rem); font-weight:900; line-height:1.4;">« ${esc(cur.stmt)} »</div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <button type="button" ${vfxState.picked !== null ? 'disabled' : ''} onclick="answerVfx(true)" style="padding:16px; border-radius:14px; border:3px solid ${vfxState.picked === true ? (isOk ? '#16a34a' : '#dc2626') : '#16a34a'}; background:${vfxState.picked !== null && cur.ans === true ? '#16a34a' : '#f0fdf4'}; color:${vfxState.picked !== null && cur.ans === true ? '#ffffff' : '#14532d'}; font-size:1.2rem; font-weight:900; cursor:pointer; font-family:inherit;">✅ VRAI</button>
        <button type="button" ${vfxState.picked !== null ? 'disabled' : ''} onclick="answerVfx(false)" style="padding:16px; border-radius:14px; border:3px solid ${vfxState.picked === false ? (isOk ? '#16a34a' : '#dc2626') : '#dc2626'}; background:${vfxState.picked !== null && cur.ans === false ? '#dc2626' : '#fef2f2'}; color:${vfxState.picked !== null && cur.ans === false ? '#ffffff' : '#991b1b'}; font-size:1.2rem; font-weight:900; cursor:pointer; font-family:inherit;">❌ FAUX</button>
      </div>

      ${vfxState.picked !== null ? `
        <div style="background:${isOk ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${isOk ? '#16a34a' : '#dc2626'}; border-radius:12px; padding:12px 15px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="font-weight:800; font-size:0.94rem; color:${isOk ? '#14532d' : '#991b1b'}; flex:1;">
            ${isOk ? '🎉 Bien vu !' : '💡 Piège démasqué :'} ${esc(cur.exp)}
          </div>
          <button type="button" class="btn btn-primary" onclick="nextVfxQ()">${vfxState.idx < vfxState.questions.length - 1 ? 'Suivante →' : 'Voir le bilan 🏆'}</button>
        </div>` : ''}`;
  }

  /* ========================================================================
   * 2. 🎯 COACH « MA SÉANCE DE RATTRAPAGE » (PORTAIL ÉLÈVES — 3 PRIORITÉS)
   * ======================================================================== */
  const coachState = {
    open: false,
    queue: [],
    idx: 0,
    revealed: false,
    fixed: 0
  };

  function collectStudentPriorities() {
    const items = [];
    // 1. Erreurs enregistrées dans le Carnet d'erreurs
    try {
      const errRaw = localStorage.getItem('ph_maths4e_error_notebook_v1');
      const errList = errRaw ? JSON.parse(errRaw) : [];
      if (Array.isArray(errList)) {
        errList.forEach(e => {
          if (e && e.question) {
            items.push({
              kind: 'error',
              key: e.key,
              tag: e.title || e.source || 'Erreur à corriger',
              q: e.question,
              a: e.answer || '',
              detail: e.detail || ''
            });
          }
        });
      }
    } catch (e) {}

    // 2. Flashcards marquées « 🔴 À revoir » ou « 🟠 Presque »
    try {
      const fcRaw = localStorage.getItem('ph_maths4e_fc_mastery_v1');
      const mastery = fcRaw ? JSON.parse(fcRaw) : {};
      const bank = (typeof FLASHCARDS_4E !== 'undefined' && Array.isArray(FLASHCARDS_4E)) ? FLASHCARDS_4E : [];
      bank.forEach(c => {
        const k = `${c.ch}_${String(c.q || '').slice(0, 26)}`;
        if (mastery[k] === 1 || mastery[k] === 2) {
          items.push({
            kind: 'fc',
            key: k,
            tag: `Flashcard (${c.ch})`,
            q: c.q,
            a: c.a,
            detail: mastery[k] === 1 ? 'Marquée 🔴 À revoir' : 'Marquée 🟠 Presque'
          });
        }
      });
    } catch (e) {}

    return items;
  }

  function renderCoachRattrapage() {
    const host = document.getElementById('studentCoachBar');
    if (!host) return;
    const allPrio = collectStudentPriorities();
    const top3 = allPrio.slice(0, 3);

    if (!allPrio.length) {
      host.innerHTML = `
        <div class="coach-card is-clear">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span style="font-size:1.35rem;">🎯</span>
            <div>
              <strong style="font-size:0.86rem; color:#14532d;">Coach Rattrapage : Zéro erreur en attente !</strong>
              <div style="font-size:0.76rem; color:#166534;">Ton Carnet d’erreurs est vide. Lance un <strong>⚡ Vrai/Faux</strong> ou un <strong>📝 DS Blanc</strong> pour tester tes réflexes !</div>
            </div>
          </div>
          <button type="button" class="btn btn-success" style="padding:6px 13px; font-size:0.8rem;" onclick="launchCoachSession()">🚀 Entretien Express (5 min)</button>
        </div>`;
      return;
    }

    host.innerHTML = `
      <div class="coach-card">
        <div style="display:flex; flex-direction:column; gap:5px; flex:1;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.88rem; color:#9a3412;">🎯 Coach « Ma Séance de Rattrapage » — ${allPrio.length} notion(s) ciblée(s)</strong>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${top3.map((it, i) => `<span style="background:#ffffff; border:1px solid #fdba74; color:#7c2d12; border-radius:999px; padding:2px 9px; font-size:0.74rem; font-weight:800;">${i + 1}. ${esc(it.tag)}</span>`).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-primary" style="padding:8px 15px; font-size:0.82rem; background:#ea580c; border-color:#ea580c;" onclick="launchCoachSession()">🚀 Lancer mon rattrapage (5 min)</button>
      </div>
      ${coachState.open ? renderCoachSessionHtml() : ''}`;
  }

  function launchCoachSession() {
    let items = collectStudentPriorities().slice(0, 6);
    if (!items.length) {
      // Entretien express sur 5 affirmations clés
      items = shuffle(VFX_BANK_4E).slice(0, 5).map((v, i) => ({
        kind: 'vfx', key: `ent_${i}`, tag: v.cat, q: `Vrai ou Faux ? ${v.stmt}`, a: v.ans ? 'VRAI' : 'FAUX', detail: v.exp
      }));
    }
    coachState.queue = items;
    coachState.idx = 0;
    coachState.revealed = false;
    coachState.fixed = 0;
    coachState.open = true;
    renderCoachRattrapage();
  }

  function coachRateCurrent(ok) {
    const cur = coachState.queue[coachState.idx];
    if (ok && cur) {
      coachState.fixed++;
      // Si c'était une flashcard rouge/orange, la passer à maîtrisée
      if (cur.kind === 'fc') {
        try {
          const m = JSON.parse(localStorage.getItem('ph_maths4e_fc_mastery_v1') || '{}') || {};
          m[cur.key] = 3;
          localStorage.setItem('ph_maths4e_fc_mastery_v1', JSON.stringify(m));
        } catch (e) {}
      }
      // Si c'était dans le carnet d'erreurs, retirer l'entrée maîtrisée
      if (cur.kind === 'error') {
        try {
          const list = JSON.parse(localStorage.getItem('ph_maths4e_error_notebook_v1') || '[]') || [];
          const next = list.filter(x => x.key !== cur.key);
          localStorage.setItem('ph_maths4e_error_notebook_v1', JSON.stringify(next));
        } catch (e) {}
      }
    }
    coachState.idx++;
    coachState.revealed = false;
    if (coachState.idx >= coachState.queue.length) {
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_coach_rattrapage', coachState.fixed * 5 + 10, 100);
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
    }
    renderCoachRattrapage();
  }

  function renderCoachSessionHtml() {
    if (coachState.idx >= coachState.queue.length) {
      return `
        <div class="coach-session-box" style="text-align:center;">
          <div style="font-size:1.8rem;">🎉💪</div>
          <div style="font-weight:900; font-size:1.05rem; color:#14532d;">Séance de rattrapage terminée ! ${coachState.fixed} / ${coachState.queue.length} notion(s) consolidée(s) (+XP)</div>
          <button type="button" class="btn btn-secondary" style="margin-top:8px;" onclick="closeCoachSession()">Fermer le Coach</button>
        </div>`;
    }
    const cur = coachState.queue[coachState.idx];
    return `
      <div class="coach-session-box">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
          <span class="flash-cat-pill">🎯 Rattrapage ${coachState.idx + 1} / ${coachState.queue.length} • ${esc(cur.tag)}</span>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="closeCoachSession()">✕ Fermer</button>
        </div>
        <div style="font-size:1rem; font-weight:800; color:#0f172a; margin-bottom:10px;">${cur.q}</div>
        ${!coachState.revealed ? `
          <button type="button" class="btn btn-primary" onclick="coachReveal()">👀 Voir la réponse &amp; l’explication</button>
        ` : `
          <div style="background:#f0fdf4; border:1.5px solid #16a34a; border-radius:10px; padding:10px 12px; margin-bottom:10px;">
            <div style="font-weight:900; color:#14532d;">✅ Réponse : ${cur.a}</div>
            ${cur.detail ? `<div style="font-size:0.84rem; color:#166534; margin-top:4px;">💡 ${cur.detail}</div>` : ''}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-success" onclick="coachRateCurrent(true)">✅ C’est compris ! (Retirer de mes erreurs)</button>
            <button type="button" class="btn btn-danger" onclick="coachRateCurrent(false)">🔁 Encore fragile (Garder à revoir)</button>
          </div>`}
      </div>`;
  }

  /* ========================================================================
   * 3. 🧮 GÉNÉRATEUR « FICHE CALCUL MENTAL CHRONO » (PDF A4 — 2 FICHES/PAGE)
   * ======================================================================== */
  const CM_THEMES = [
    { id: 'relatifs', label: '± Relatifs' },
    { id: 'fractions', label: '🍰 Fractions' },
    { id: 'puissances', label: '🔟 Puissances de 10' },
    { id: 'equations', label: '⚖️ Équations flash' },
    { id: 'pourcent', label: '🏷️ Pourcentages' },
    { id: 'carres', label: '√ Carrés & Racines' }
  ];

  const cmState = {
    themes: ['relatifs', 'carres', 'pourcent'],
    count: 10,
    modeAB: true,
    includeCorr: true
  };

  function genCmItem(themeId) {
    if (themeId === 'relatifs') {
      const t = randInt(1, 3);
      if (t === 1) { const a = randInt(-9, -2), b = randInt(2, 9); return { q: `(${a}) × ${b}`, a: String(a * b) }; }
      if (t === 2) { const a = randInt(-8, -2), b = randInt(-9, -2); return { q: `(${a}) × (${b})`, a: String(a * b) }; }
      const a = randInt(-12, 8), b = randInt(-9, -2); return { q: `${a} − (${b})`, a: String(a - b) };
    }
    if (themeId === 'fractions') {
      const d = pick([3, 4, 5, 6, 7]);
      const a = randInt(1, d - 1), b = randInt(1, d - 1);
      if (Math.random() < 0.5) return { q: `${a}/${d} + ${b}/${d}`, a: `${a + b}/${d}` };
      const c = randInt(1, 5), e = pick([2, 3, 5]);
      return { q: `${a}/${d} × ${c}/${e}`, a: `${a * c}/${d * e}` };
    }
    if (themeId === 'puissances') {
      const a = randInt(-4, 6), b = randInt(-3, 5);
      if (Math.random() < 0.6) return { q: `10^(${a}) × 10^(${b})`, a: `10^(${a + b})` };
      const p = pick([-3, -2, -1, 2, 3]);
      return { q: `Écriture décimale de 10^(${p})`, a: p < 0 ? (0).toFixed(-p).slice(0, -1) + '1' : String(Math.pow(10, p)) };
    }
    if (themeId === 'equations') {
      const x = randInt(2, 12), a = randInt(2, 7);
      if (Math.random() < 0.5) return { q: `${a}x = ${a * x}`, a: `x = ${x}` };
      const b = randInt(1, 10);
      return { q: `${a}x + ${b} = ${a * x + b}`, a: `x = ${x}` };
    }
    if (themeId === 'pourcent') {
      const p = pick([10, 20, 25, 50]);
      const base = pick([20, 40, 60, 80, 120, 200]);
      return { q: `${p} % de ${base} €`, a: `${(base * p) / 100} €` };
    }
    // carres
    if (Math.random() < 0.55) {
      const n = randInt(3, 15);
      return { q: `${n}²`, a: String(n * n) };
    }
    const n = randInt(3, 13);
    return { q: `√${n * n}`, a: String(n) };
  }

  function buildCmList(n) {
    const out = [];
    const th = cmState.themes.length ? cmState.themes : ['relatifs'];
    for (let i = 0; i < n; i++) out.push(genCmItem(th[i % th.length]));
    return out;
  }

  function openCmChronoModal() {
    renderCmChronoModal();
    const m = document.getElementById('cmChronoModal');
    if (m) m.classList.add('open');
  }
  function closeCmChronoModal() {
    const m = document.getElementById('cmChronoModal');
    if (m) m.classList.remove('open');
  }

  function toggleCmTheme(id) {
    const idx = cmState.themes.indexOf(id);
    if (idx !== -1) {
      if (cmState.themes.length > 1) cmState.themes.splice(idx, 1);
    } else {
      if (cmState.themes.length >= 4) cmState.themes.shift();
      cmState.themes.push(id);
    }
    renderCmChronoModal();
  }

  function printCmChronoPdf() {
    const listA = buildCmList(cmState.count);
    const listB = cmState.modeAB ? buildCmList(cmState.count) : listA;

    const halfHtml = (label, list) => `
      <div class="half-sheet">
        <div class="half-hdr">
          <div>
            <strong>🧮 CALCUL MENTAL CHRONO • 4<sup>e</sup> (${label})</strong>
            <div style="font-size:8.2pt; color:#475569;">Collège Paul Hermann • Sans calculatrice</div>
          </div>
          <div class="score-box">⏱️ Temps : ___:___ &nbsp;|&nbsp; 🏆 Score : ___ / ${list.length}</div>
        </div>
        <div class="id-line">Nom &amp; Prénom : _____________________________ &nbsp;&nbsp; Classe : 4<sup>e</sup> ___ &nbsp;&nbsp; Date : ___/___/20__</div>
        <table class="cm-tbl">
          <thead><tr><th style="width:36px;">N°</th><th>Calcul à effectuer</th><th style="width:150px;">Ta réponse</th></tr></thead>
          <tbody>
            ${list.map((it, i) => `<tr><td><strong>${i + 1}</strong></td><td style="text-align:left; font-weight:800;">${esc(it.q)}</td><td></td></tr>`).join('')}
          </tbody>
        </table>
      </div>`;

    const corrHtml = `
      <div class="page-break">
        <h2 style="margin:0 0 10px 0; color:#1e3a8a;">✅ Corrigé Express — Calcul Mental Chrono</h2>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
          <div>
            <h3 style="margin:0 0 6px 0;">Sujet A</h3>
            <ol style="margin:0; padding-left:18px; font-size:9.5pt;">${listA.map(it => `<li>${esc(it.q)} = <strong>${esc(it.a)}</strong></li>`).join('')}</ol>
          </div>
          <div>
            <h3 style="margin:0 0 6px 0;">${cmState.modeAB ? 'Sujet B' : 'Sujet A (copie)'}</h3>
            <ol style="margin:0; padding-left:18px; font-size:9.5pt;">${listB.map(it => `<li>${esc(it.q)} = <strong>${esc(it.a)}</strong></li>`).join('')}</ol>
          </div>
        </div>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Calcul Mental Chrono 4e (2/A4)</title>
      <style>
        @page { size: A4 portrait; margin: 9mm; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.4pt; }
        .half-sheet { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 9px 11px; margin-bottom: 8px; page-break-inside: avoid; }
        .half-hdr { display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 6px; font-size: 10pt; color: #1e3a8a; }
        .score-box { background: #eef2ff; border: 1.2px solid #818cf8; border-radius: 7px; padding: 3px 8px; font-size: 8.5pt; font-weight: 900; color: #1e1b4b; }
        .id-line { font-size: 8.6pt; font-weight: 700; margin-bottom: 6px; color: #334155; }
        .cm-tbl { width: 100%; border-collapse: collapse; font-size: 9.2pt; }
        .cm-tbl th, .cm-tbl td { border: 1.3px solid #334155; padding: 4px 8px; text-align: center; }
        .cm-tbl th { background: #e2e8f0; font-weight: 900; }
        .cut-line { border-top: 1.5px dashed #64748b; text-align: center; font-size: 8pt; color: #64748b; margin: 10px 0; padding-top: 2px; }
        .page-break { page-break-before: always; }
      </style></head><body>
      ${halfHtml('Sujet A', listA)}
      <div class="cut-line">✂️ Découper ici (2 fiches par feuille A4)</div>
      ${halfHtml(cmState.modeAB ? 'Sujet B' : 'Sujet A', listB)}
      ${cmState.includeCorr ? corrHtml : ''}
      </body></html>`;

    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderCmChronoModal() {
    const body = document.getElementById('cmChronoModalBody');
    if (!body) return;
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:11px;">
        <div>
          <div style="font-size:0.84rem; font-weight:900; margin-bottom:6px;">🎯 Choisis 1 à 4 thèmes (${cmState.themes.length}/4) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(175px, 1fr)); gap:7px;">
            ${CM_THEMES.map(t => {
              const on = cmState.themes.includes(t.id);
              return `<button type="button" onclick="toggleCmTheme('${t.id}')" style="text-align:left; padding:8px 10px; border-radius:9px; border:1.5px solid ${on ? '#4f46e5' : 'var(--border-color)'}; background:${on ? '#eef2ff' : 'var(--bg-subtle)'}; color:${on ? '#1e1b4b' : 'var(--text-main)'}; font-weight:800; font-size:0.82rem; cursor:pointer; font-family:inherit;">${on ? '✅' : '⬜'} ${t.label}</button>`;
            }).join('')}
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center; font-size:0.85rem; font-weight:800;">
          <label>Questions :
            <select class="hub-select" onchange="cmSetOpt('count', Number(this.value))">
              <option value="10" ${cmState.count === 10 ? 'selected' : ''}>10 calculs (3–4 min)</option>
              <option value="15" ${cmState.count === 15 ? 'selected' : ''}>15 calculs (5 min)</option>
            </select>
          </label>
          <label style="cursor:pointer;"><input type="checkbox" ${cmState.modeAB ? 'checked' : ''} onchange="cmSetOpt('ab', this.checked)"> 🔀 Sujets A &amp; B différents (anti-triche)</label>
          <label style="cursor:pointer;"><input type="checkbox" ${cmState.includeCorr ? 'checked' : ''} onchange="cmSetOpt('corr', this.checked)"> ✅ Corrigé express (page 2)</label>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printCmChronoPdf()">🖨️ Générer la Fiche 2/A4 (Éditable + PDF)</button>
        </div>
      </div>`;
  }

  // Expose API
  window.openVfxModal = openVfxModal;
  window.closeVfxModal = closeVfxModal;
  window.startVfxGame = startVfxGame;
  window.answerVfx = answerVfx;
  window.nextVfxQ = nextVfxQ;
  window.copyVfxCode = copyVfxCode;

  window.renderCoachRattrapage = renderCoachRattrapage;
  window.launchCoachSession = launchCoachSession;
  window.closeCoachSession = () => { coachState.open = false; renderCoachRattrapage(); };
  window.coachReveal = () => { coachState.revealed = true; renderCoachRattrapage(); };
  window.coachRateCurrent = coachRateCurrent;

  window.openCmChronoModal = openCmChronoModal;
  window.closeCmChronoModal = closeCmChronoModal;
  window.toggleCmTheme = toggleCmTheme;
  window.cmSetOpt = (k, v) => { if (k === 'count') cmState.count = v; else if (k === 'ab') cmState.modeAB = !!v; else cmState.includeCorr = !!v; };
  window.printCmChronoPdf = printCmChronoPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(renderCoachRattrapage, 160));
  } else {
    setTimeout(renderCoachRattrapage, 160);
  }
})();
