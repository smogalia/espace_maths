/* ==========================================================================
 * MODULES PORTAIL ÉLÈVES v159 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. 🌋 Carte Aventure 4e « Le Volcan & le Lagon » (19 quêtes • 57 étoiles)
 *   2. 🏅 Vitrine « 12 Badges d'Attitude & de Maîtrise »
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
   * DONNÉES DES 19 QUÊTES SCÉNARISÉES (ANCRAGE RÉUNION + GAMING)
   * ======================================================================== */
  const QUEST_META_4E = {
    'produit-en-croix':           { icon: '🛒', quest: 'Les soldes du camion-bar',        tags: ['4e proportionnelle', 'Pourcentages', 'Ratios'] },
    'pythagore':                  { icon: '📐', quest: 'Le raccourci de Pythagore',       tags: ['Triangle rectangle', 'Hypoténuse', 'Réciproque'] },
    'nombres-relatifs':           { icon: '⚡', quest: 'Le multiplicateur de PV',         tags: ['Multiplication', 'Division', 'Règle des signes'] },
    'fractions':                  { icon: '🍰', quest: 'Les fractions qui se multiplient', tags: ['Somme', 'Produit', 'Division & Inverse'] },
    'calcul-litteral-equations':  { icon: '⚖️', quest: 'La balance de la Fournaise',      tags: ['Développer', 'Réduire', 'Équations'] },
    'puissances':                 { icon: '🌋', quest: 'Les puissances du volcan',        tags: ['Puissances de 10', 'Exposants', 'Notation scientifique'] },
    'thales':                     { icon: '🌴', quest: 'Le lagon de Thalès',              tags: ['Droites parallèles', 'Rapports égaux', 'Agrandissement'] },
    'statistiques':               { icon: '🏃', quest: 'Les temps du Grand Raid',         tags: ['Moyenne', 'Médiane', 'Étendue'] },
    'probabilites':               { icon: '🎁', quest: 'Le loot aléatoire',               tags: ['Hasard', 'Événement contraire', 'Fréquences'] },
    'espace-volumes':             { icon: '🧊', quest: 'Le réservoir du Piton',           tags: ['Pyramide', 'Cône', 'Volumes & Conversions'] },
    'cosinus':                    { icon: '🧭', quest: 'Le cap du cosinus',               tags: ['Angle aigu', 'Adjacent / Hypoténuse', 'Arccos'] },
    'transformations':            { icon: '🌀', quest: 'Les portails de rotation',        tags: ['Translation', 'Rotation', 'Pavages'] },
    'grandeurs-composees':        { icon: '🚗', quest: 'La route des Tamarins',           tags: ['Vitesse v = d/t', 'Durées', 'Conversions'] },
    'arithmetique':               { icon: '🔐', quest: 'Le coffre des nombres premiers',  tags: ['Diviseurs', 'Nombres premiers', 'Décomposition'] },
    'triangles-egaux':            { icon: '🛡️', quest: 'Les boucliers jumeaux',           tags: ['Cas d’égalité', 'Longueurs', 'Angles'] },
    'notion-fonction':            { icon: '📈', quest: 'La machine à transformer',        tags: ['Image', 'Antécédent', 'Graphique & Tableau'] },
    'milieux-cercle-circonscrit': { icon: '⭕', quest: 'L’anneau du cratère',             tags: ['Milieux', 'Cercle circonscrit', 'Médiane'] },
    'pensee-informatique-scratch':{ icon: '🤖', quest: 'Le lutin programmeur',            tags: ['Boucles', 'Conditions', 'Variables Scratch'] },
    'modeles-en-barres':          { icon: '🧱', quest: 'Les barres de l’architecte',      tags: ['Schéma visuel', 'Partages', 'Problèmes'] }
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
    ['ex_automatismes_4e', 'ex_dnb_auto', 'ex_ds_blanc_4e', 'ex_vrai_faux_4e', 'ex_tache_complexe_4e', 'ex_balance_eq_4e', 'ex_copie_eleve_4e', 'ex_coach_rattrapage']
      .forEach(id => { totalXp += readStats(id).xp; });

    const coachXp = readStats('ex_coach_rattrapage').xp;
    const balXp = readStats('ex_balance_eq_4e').xp;
    const errXp = readStats('ex_copie_eleve_4e').xp;
    const tcxXp = readStats('ex_tache_complexe_4e').xp;
    const dsbBest = readStats('ex_ds_blanc_4e').bestScore;

    return [
      { icon: '👣', name: 'Premier pas',          desc: 'Gagner ses premiers XP',                 ok: totalXp > 0 },
      { icon: '💡', name: 'Indice malin',         desc: 'Consulter une Fiche Méthode',            ok: methCount >= 1 },
      { icon: '💪', name: 'Persévérance',         desc: 'Faire une séance Coach Rattrapage',      ok: coachXp > 0 },
      { icon: '🔥', name: 'Série de 3',           desc: 'Débloquer 1★ sur 3 quêtes',              ok: questsStarted >= 3 },
      { icon: '🌟', name: 'Série de 5',           desc: 'Débloquer 1★ sur 5 quêtes',              ok: questsStarted >= 5 },
      { icon: '⚖️', name: 'Maître de la Balance', desc: 'Résoudre une équation à la Balance',     ok: balXp > 0 },
      { icon: '🔍', name: 'Œil de Lynx',          desc: 'Corriger des Copies d’Élève',            ok: errXp > 0 },
      { icon: '🧩', name: 'Stratège',             desc: 'Réussir une Tâche Complexe guidée',      ok: tcxXp > 0 },
      { icon: '📝', name: 'Prêt pour le DS',      desc: 'Obtenir ≥ 14/20 au DS Blanc Express',    ok: dsbBest >= 70 },
      { icon: '🌋', name: 'Explorateur Volcan',   desc: 'Cumuler 15 étoiles sur la Carte',        ok: totalStars >= 15 },
      { icon: '🐠', name: 'Gardien du Lagon',     desc: 'Cumuler 30 étoiles sur la Carte',        ok: totalStars >= 30 },
      { icon: '👑', name: 'Légende Paul Hermann', desc: 'Cumuler 45 étoiles sur la Carte',        ok: totalStars >= 45 }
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

    const enriched = chapters.map(ch => {
      const meta = QUEST_META_4E[ch.id] || { icon: '📘', quest: ch.title, tags: [ch.tag] };
      const prog = getQuestProgress(ch.id);
      if (!firstTodoId && prog.stars < 3) firstTodoId = ch.id;
      return { ch, meta, prog };
    });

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
            <div class="adv-world-kicker">🌋 MONDE 4<sup>e</sup> • COLLÈGE PAUL HERMANN (LA RÉUNION)</div>
            <h2 class="adv-world-title">Le Volcan &amp; le Lagon — Carte des 19 Quêtes</h2>
            <p class="adv-world-sub">Puissances, équations, Pythagore, Thalès et loot aléatoire : toutes les quêtes sont ouvertes, avance dans l’ordre que tu veux !</p>
          </div>
          <div class="adv-stars-box">
            <div class="adv-stars-big">⭐ ${summary.totalStars} / ${summary.maxStars}</div>
            <div class="adv-stars-lbl">étoiles gagnées (${pctWorld} %)</div>
            <div class="adv-stars-bar"><div style="width:${pctWorld}%;"></div></div>
          </div>
        </div>

        <div class="adv-controls-row">
          <div class="adv-search-box">
            <span>🔍</span>
            <input type="search" value="${esc(advSearch)}" placeholder="Chercher une quête (Pythagore, volcan, fractions, camion-bar...)" oninput="advSetSearch(this.value)">
          </div>
          <div class="adv-filter-pills">
            <button type="button" class="adv-pill ${advFilter === 'all' ? 'active' : ''}" onclick="advSetFilter('all')">🗺️ Toutes (${chapters.length})</button>
            <button type="button" class="adv-pill ${advFilter === 'todo' ? 'active' : ''}" onclick="advSetFilter('todo')">✴️ À découvrir</button>
            <button type="button" class="adv-pill ${advFilter === 'wip' ? 'active' : ''}" onclick="advSetFilter('wip')">🔥 En cours</button>
            <button type="button" class="adv-pill ${advFilter === 'done3' ? 'active' : ''}" onclick="advSetFilter('done3')">⭐ 3 étoiles</button>
          </div>
        </div>
      </div>

      <div class="adv-quests-grid">
        ${filtered.map(({ ch, meta, prog }) => {
          const isStartHere = (ch.id === firstTodoId);
          const starsStr = '★'.repeat(prog.stars) + '☆'.repeat(3 - prog.stars);
          return `
            <article class="adv-quest-card ${prog.stars === 3 ? 'is-mastered' : ''} ${isStartHere ? 'is-start' : ''}">
              ${isStartHere ? `<div class="adv-start-badge">✴️ Commence ici !</div>` : ''}
              <div class="adv-q-head">
                <div class="adv-q-icon">${meta.icon}</div>
                <div style="flex:1; min-width:0;">
                  <div class="adv-q-ch">${esc(ch.tag)} • ${esc(ch.title)}</div>
                  <h3 class="adv-q-title">${esc(meta.quest)}</h3>
                </div>
                <div class="adv-q-stars" title="${prog.stars} / 3 étoiles">${starsStr}</div>
              </div>

              <div class="adv-steps-row" title="1: Méthode lue • 2: Démarré • 3: ≥60% • 4: ≥85% • 5: Boss vaincu">
                <span class="adv-steps-lbl">🎯 Étapes</span>
                ${prog.steps.map((ok, i) => `<span class="adv-step-dot ${ok ? 'ok' : ''}">${i + 1}</span>`).join('')}
                ${prog.exStats.bestScore ? `<span class="adv-best-tag">${prog.exStats.bestScore} %</span>` : ''}
              </div>

              <div class="adv-tags-row">
                ${meta.tags.map(t => `<span class="adv-tag">${esc(t)}</span>`).join('')}
              </div>

              <div class="adv-actions-row">
                ${prog.ex ? `<a href="${esc(prog.ex.file)}" class="adv-btn-play">🎮 Jouer</a>` : ''}
                <button type="button" class="adv-btn-sec" onclick="openStudentMethod('${esc(ch.id)}')">📖 Méthode</button>
                <button type="button" class="adv-btn-sec" onclick="launchQuestBoss('${esc(ch.id)}')">👑 Boss</button>
                <button type="button" class="adv-btn-sec" onclick="launchQuestDsBlanc('${esc(ch.id)}')">📝 DS</button>
              </div>
            </article>`;
        }).join('') || `<div style="grid-column:1/-1; text-align:center; padding:26px; font-weight:800; color:#64748b;">Aucune quête ne correspond à ce filtre.</div>`}
      </div>

      <section class="adv-badges-section">
        <div class="adv-badges-hdr">
          <strong>🏅 Mes Badges d’Attitude &amp; de Maîtrise · ${summary.badgesUnlocked} / ${summary.totalBadges}</strong>
          <span>Tes badges s’allument automatiquement au fil des quêtes, de ta persévérance et de tes révisions !</span>
        </div>
        <div class="adv-badges-grid">
          ${summary.badges.map(b => `
            <div class="adv-badge-item ${b.ok ? 'is-earned' : 'is-locked'}" title="${esc(b.desc)}">
              <div class="adv-badge-ico">${b.icon}</div>
              <div class="adv-badge-name">${esc(b.name)}</div>
              <div class="adv-badge-state">${b.ok ? '✅ Gagné !' : esc(b.desc)}</div>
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
})();
