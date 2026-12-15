/* ==========================================================================
 * MODULES v195 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. 📌 Barre de Favoris Épinglés personnalisable (Hub Prof TBI)
 *   2. 🧩 Lanceurs unifiés « Esprit Critique (4 modes) » & « Oral & Débat (4 modes) »
 *   3. 🎯 Parcours « Préparer mon contrôle » en 3 étapes (Portail Élèves + PH-REV)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  /* ========================================================================
   * 1. 📌 FAVORIS ÉPINGLÉS SUR LE HUB PROF (index.html)
   * ======================================================================== */
  const FAV_KEY = 'ph_maths4e_hub_favs_v1';
  const FAV_CATALOG = [
    { id: 'fiveq',   label: '⏱️ 5 Q / 5 min',        run: () => window.openFiveQSetupModal && window.openFiveQSetupModal() },
    { id: 'err',     label: '🕵️ Trouve l’erreur',    run: () => window.openErrorRitual && window.openErrorRitual('all') },
    { id: 'morpion', label: '⭕ Morpion TBI',         run: () => window.openGamesModal && window.openGamesModal('morpion') },
    { id: 'manip',   label: '🧱 Manipulateurs',       run: () => window.openManipLab && window.openManipLab('splat') },
    { id: 'can',     label: '🏃‍♂️ Course Nombres',    run: () => window.openCourseNombresModal && window.openCourseNombresModal() },
    { id: 'crit',    label: '⚡ Esprit Critique',     run: () => openEspritCritiqueHub() },
    { id: 'oral',    label: '🎤 Oral & Débat',        run: () => openOralDebatHub() },
    { id: 'belts',   label: '🥋 Ceintures',           run: () => window.openBeltsModal && window.openBeltsModal() },
    { id: 'copie',   label: '🔍 Copie (Ligne fausse)',run: () => window.openCopyErrModal && window.openCopyErrModal() },
    { id: 'diff',    label: '🎯 Difficulté (Préreq.)',run: () => window.openDiffTreeModal && window.openDiffTreeModal() },
    { id: 'taches',  label: '🧩 Tâches Complexes',    run: () => window.openComplexTasksModal && window.openComplexTasksModal() },
    { id: 'duel',    label: '⚔️ Duel TBI',            run: () => window.openDuelModal && window.openDuelModal('hub') },
    { id: 'ruche',   label: '🐝 La Ruche',            run: () => window.openRucheModal && window.openRucheModal() },
    { id: 'roue',    label: '🎡 Roue TBI',            run: () => window.openWheelModal && window.openWheelModal('students') },
    { id: 'anim',    label: '🎬 Labo Animations',     run: () => window.openVisualLab && window.openVisualLab() },
    { id: 'dnb',     label: '🎓 Épreuve DNB /6',      run: () => window.openDnbModal && window.openDnbModal() },
    { id: 'bilan',   label: '📊 Bilan Séance',        run: () => window.openSessionBilanModal && window.openSessionBilanModal() },
    { id: 'ticket',  label: '🎟️ Ticket Sortie',       run: () => window.openTicketSortieModal && window.openTicketSortieModal() }
  ];
  const DEFAULT_FAVS = ['fiveq', 'err', 'morpion', 'manip', 'can'];

  function loadFavs() {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr.filter(id => FAV_CATALOG.some(f => f.id === id));
      }
    } catch (e) {}
    return DEFAULT_FAVS.slice();
  }

  function saveFavs(arr) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function renderHubFavBar() {
    const container = document.querySelector('#viewHub .hub-container');
    if (!container) return;
    let bar = document.getElementById('hubFavBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'hubFavBar';
      bar.className = 'hub-fav-bar';
      container.insertBefore(bar, container.firstChild);
    }
    const favIds = loadFavs();
    const items = favIds.map(id => FAV_CATALOG.find(f => f.id === id)).filter(Boolean);
    bar.innerHTML = `
      <span class="hub-fav-label">📌 Favoris :</span>
      <div class="hub-fav-list">
        ${items.map(it => `<button type="button" class="hub-fav-chip" onclick="window.runHubFav('${it.id}')">${esc(it.label)}</button>`).join('')}
      </div>
      <button type="button" class="hub-fav-edit-btn" onclick="window.openHubFavEditor()" title="Choisir tes outils épinglés (jusqu’à 8)">⚙️ Épingler</button>`;
  }

  function openHubFavEditor() {
    let ov = document.getElementById('hubFavEditorOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'hubFavEditorOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:420; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    const favs = new Set(loadFavs());
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:620px; width:100%; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.05rem;">📌 Personnaliser mes Favoris du Hub (max 8)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('hubFavEditorOverlay').style.display='none'">✕</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(175px, 1fr)); gap:7px; max-height:56vh; overflow-y:auto;">
          ${FAV_CATALOG.map(f => {
            const on = favs.has(f.id);
            return `<button type="button" class="btn ${on ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start; padding:8px 10px; font-size:0.82rem;" onclick="window.toggleHubFavId('${f.id}')">${on ? '✓ ' : ''}${esc(f.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.8rem;" onclick="window.resetHubFavs()">↺ Par défaut</button>
          <button type="button" class="btn btn-primary" style="padding:7px 16px;" onclick="document.getElementById('hubFavEditorOverlay').style.display='none'">✓ Terminer</button>
        </div>
      </div>`;
    ov.style.display = 'flex';
  }

  window.runHubFav = (id) => {
    const f = FAV_CATALOG.find(x => x.id === id);
    if (f && typeof f.run === 'function') f.run();
  };
  window.openHubFavEditor = openHubFavEditor;
  window.toggleHubFavId = (id) => {
    let arr = loadFavs();
    if (arr.includes(id)) {
      if (arr.length > 1) arr = arr.filter(x => x !== id);
    } else if (arr.length < 8) {
      arr.push(id);
    }
    saveFavs(arr);
    renderHubFavBar();
    openHubFavEditor();
  };
  window.resetHubFavs = () => {
    saveFavs(DEFAULT_FAVS.slice());
    renderHubFavBar();
    openHubFavEditor();
  };

  /* ========================================================================
   * 2. 🧩 LANCEURS UNIFIÉS : ESPRIT CRITIQUE (4 MODES) & ORAL/DÉBAT (4 MODES)
   * ======================================================================== */
  function openUnifiedRitualHub(title, subtitle, cards) {
    let ov = document.getElementById('v195RitualHubOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'v195RitualHubOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:415; background:rgba(15,23,42,0.8); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    window._v195HubCards = cards;
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:660px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <div>
            <strong style="font-size:1.12rem;">${esc(title)}</strong>
            <div style="font-size:0.82rem; color:#475569; font-weight:600; margin-top:2px;">${esc(subtitle)}</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:5px 11px;" onclick="document.getElementById('v195RitualHubOverlay').style.display='none'">✕ Fermer</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:10px;">
          ${cards.map((c, i) => `
            <button type="button" onclick="window._runV195HubCard(${i})" style="text-align:left; padding:14px; border-radius:14px; border:2px solid #cbd5e1; background:#f8fafc; color:#0f172a; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; gap:5px; transition:transform 0.12s ease;">
              <div style="font-size:1rem; font-weight:900;">${esc(c.title)}</div>
              <div style="font-size:0.82rem; color:#475569; font-weight:600;">${esc(c.desc)}</div>
            </button>`).join('')}
        </div>
      </div>`;
    ov.style.display = 'flex';
  }

  window._runV195HubCard = (i) => {
    const ov = document.getElementById('v195RitualHubOverlay');
    if (ov) ov.style.display = 'none';
    const c = window._v195HubCards && window._v195HubCards[i];
    if (c && typeof c.run === 'function') c.run();
  };

  function openEspritCritiqueHub() {
    openUnifiedRitualHub(
      '⚡ Esprit Critique & Vrai/Faux (4 modes)',
      'Choisis le rituel adapté à ta séance (5 min au TBI) :',
      [
        { title: '⚡ Vrai ou Faux Éclair (30 Q)', desc: 'Affirmations rapides de 4e avec justification immédiate.', run: () => window.openVfxModal && window.openVfxModal() },
        { title: '🔄 Vrai / Faux & Contre-Exemple', desc: 'Trouver un contre-exemple numérique pour réfuter une règle fausse.', run: () => window.openVfCounterExampleModal && window.openVfCounterExampleModal() },
        { title: '🧠 Piège ou Astuce ? (16 Q)', desc: 'Repérer les erreurs classiques de calcul avant de tomber dedans.', run: () => window.openPiegeAstuceModal && window.openPiegeAstuceModal() },
        { title: '🔍 Résultat Plausible ? (32+ Q)', desc: 'Estimer l’ordre de grandeur pour valider ou rejeter un résultat.', run: () => window.openPlausibilityModal && window.openPlausibilityModal() }
      ]
    );
  }

  function openOralDebatHub() {
    openUnifiedRitualHub(
      '🎤 Rituels Oral & Débat (4 modes)',
      'Faire verbaliser la démarche mathématique en classe entière :',
      [
        { title: '🎤 Oral Maths 2 min (20 cartes)', desc: 'Expliquer une notion ou une méthode à l’oral en 2 minutes.', run: () => window.openOralRitualModal && window.openOralRitualModal() },
        { title: '🎤 Justification à l’Oral (16 cartes)', desc: 'S’appuyer sur les connecteurs logiques (Or / Donc / Car).', run: () => window.openOralJustifModal && window.openOralJustifModal() },
        { title: '🗣️ Débat « Qui a raison ? » (15)', desc: 'Départager 2 élèves aux démarches opposées au tableau.', run: () => window.openDebateModal && window.openDebateModal() },
        { title: '🎲 Complète la Phrase (12 cartes)', desc: 'Compléter une propriété ou un théorème de 4e à l’oral.', run: () => window.openSentenceCompleteModal && window.openSentenceCompleteModal() }
      ]
    );
  }

  window.openEspritCritiqueHub = openEspritCritiqueHub;
  window.openOralDebatHub = openOralDebatHub;

  /* ========================================================================
   * 3. 🎯 PARCOURS « PRÉPARER MON CONTRÔLE » (PORTAIL ÉLÈVES — 3 ÉTAPES + PH-REV)
   * ======================================================================== */
  const CH_TO_THEME = {
    'produit-en-croix': 'proportionnalite', 'pythagore': 'pythagore', 'nombres-relatifs': 'relatifs',
    'fractions': 'fractions', 'calcul-litteral-equations': 'equations', 'puissances': 'puissances',
    'thales': 'thales', 'statistiques': 'stats', 'probabilites': 'probas', 'espace-volumes': 'volumes',
    'cosinus': 'cosinus', 'transformations': 'transformations', 'grandeurs-composees': 'vitesse'
  };

  const prepDs = {
    selectedChIds: ['pythagore', 'nombres-relatifs'],
    phase: 'setup',
    s1Qs: [], s1Idx: 0, s1Score: 0,
    s2Copies: [], s2Idx: 0, s2Rev: false, s2Score: 0,
    s3Qs: [], s3Idx: 0, s3Score: 0,
    fb: '', valCode: ''
  };

  function togglePrepDsCh(chId) {
    const i = prepDs.selectedChIds.indexOf(chId);
    if (i !== -1) {
      if (prepDs.selectedChIds.length > 1) prepDs.selectedChIds.splice(i, 1);
    } else if (prepDs.selectedChIds.length < 3) {
      prepDs.selectedChIds.push(chId);
    }
    renderPrepDsUI();
  }

  function startPrepDsRun() {
    const ids = prepDs.selectedChIds.length ? prepDs.selectedChIds : ['pythagore'];
    const themes = ids.map(id => CH_TO_THEME[id] || 'mix');
    const mkQ = (i, diff) => (typeof window.genDuelQuestion === 'function')
      ? window.genDuelQuestion(themes[i % themes.length], diff)
      : { cat: 'Maths 4e', q: 'Calcule −5 + 12', options: ['7', '−7', '17', '−17'], correctIdx: 0, explain: '−5 + 12 = 7.' };

    prepDs.s1Qs = Array.from({ length: 5 }, (_, i) => mkQ(i, 1));
    prepDs.s1Idx = 0; prepDs.s1Score = 0;

    const bank = (typeof window.ERROR_BANK !== 'undefined' && Array.isArray(window.ERROR_BANK)) ? window.ERROR_BANK : [];
    const matching = bank.filter(m => ids.includes(m.chapterId));
    const pool = matching.length >= 2 ? matching : bank;
    const picked = pool.slice().sort(() => Math.random() - 0.5).slice(0, 2);
    prepDs.s2Copies = picked.map(m => Object.assign({ chapterLabel: m.chapterLabel, title: m.title }, m.generate()));
    prepDs.s2Idx = 0; prepDs.s2Rev = false; prepDs.s2Score = 0;

    prepDs.s3Qs = Array.from({ length: 3 }, (_, i) => mkQ(i, 2));
    prepDs.s3Idx = 0; prepDs.s3Score = 0;

    prepDs.fb = ''; prepDs.valCode = '';
    prepDs.phase = 'step1';
    renderPrepDsUI();
  }

  function answerPrepDsQ(stepNum, optIdx) {
    const arr = stepNum === 1 ? prepDs.s1Qs : prepDs.s3Qs;
    const idx = stepNum === 1 ? prepDs.s1Idx : prepDs.s3Idx;
    const q = arr[idx];
    if (!q) return;
    const ok = optIdx === q.correctIdx;
    if (ok) {
      if (stepNum === 1) prepDs.s1Score++; else prepDs.s3Score++;
      prepDs.fb = '<div class="sg-fb ok">✅ Exact ! Continue comme ça !</div>';
    } else {
      prepDs.fb = `<div class="sg-fb err">❌ Raté ! Réponse : <strong>${q.options[q.correctIdx]}</strong>.${q.explain ? ` 💡 ${q.explain}` : ''}</div>`;
    }
    if (stepNum === 1) {
      if (prepDs.s1Idx < 4) prepDs.s1Idx++;
      else { prepDs.phase = prepDs.s2Copies.length ? 'step2' : 'step3'; prepDs.fb = ''; }
    } else {
      if (prepDs.s3Idx < 2) prepDs.s3Idx++;
      else finishPrepDs();
    }
    renderPrepDsUI();
  }

  function recordPrepDsErr(found) {
    if (found) prepDs.s2Score++;
    prepDs.s2Rev = false;
    if (prepDs.s2Idx < prepDs.s2Copies.length - 1) {
      prepDs.s2Idx++;
    } else {
      prepDs.phase = 'step3';
      prepDs.fb = '';
    }
    renderPrepDsUI();
  }

  function finishPrepDs() {
    prepDs.phase = 'summary';
    const tot = 5 + prepDs.s2Copies.length + 3;
    const score = prepDs.s1Score + prepDs.s2Score + prepDs.s3Score;
    const pct = Math.round((score / tot) * 100);
    if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_prep_ds_4e', score * 8 + 20, pct);
    if (typeof window.buildAutoValidationCode === 'function') prepDs.valCode = window.buildAutoValidationCode(score, tot, 'REV');
    if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
  }

  function renderPrepDsUI(targetId) {
    const box = document.getElementById(targetId || 'stuPrepDsWrap');
    if (!box) return;
    const chs = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

    if (prepDs.phase === 'setup') {
      box.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div>
            <strong style="font-size:1.08rem; color:#1e1b4b;">🎯 Parcours « Préparer mon contrôle » (10 min • 3 étapes)</strong>
            <div style="font-size:0.84rem; color:#475569; font-weight:600; margin-top:3px;">Coche <strong>1 à 3 chapitres</strong> de ton prochain contrôle : l’appli enchaîne 5 automatismes → 2 copies à corriger → 3 questions bilan avec un code Pronote unique.</div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(190px, 1fr)); gap:7px;">
            ${chs.map(ch => {
              const on = prepDs.selectedChIds.includes(ch.id);
              return `<button type="button" class="btn ${on ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start; text-align:left; padding:8px 10px; font-size:0.8rem;" onclick="window.togglePrepDsCh('${ch.id}')">${on ? '✓ ' : ''}${esc(ch.tag)} • ${esc(ch.title)}</button>`;
            }).join('')}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span class="passport-pill">📌 ${prepDs.selectedChIds.length} / 3 chapitre(s) sélectionné(s)</span>
            <button type="button" class="btn btn-primary" style="padding:10px 22px; font-size:0.95rem;" onclick="window.startPrepDsRun()">🚀 Lancer mon parcours révision</button>
          </div>
        </div>`;
      return;
    }

    if (prepDs.phase === 'step1' || prepDs.phase === 'step3') {
      const isS1 = prepDs.phase === 'step1';
      const q = isS1 ? prepDs.s1Qs[prepDs.s1Idx] : prepDs.s3Qs[prepDs.s3Idx];
      const num = isS1 ? `${prepDs.s1Idx + 1}/5` : `${prepDs.s3Idx + 1}/3`;
      box.innerHTML = `
        <div class="sg-q-card" style="max-width:720px; margin:0 auto;">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
            <span class="passport-pill" style="background:#eef2ff; color:#312e81;">${isS1 ? '⚡ Étape 1/3 : Automatismes' : '🎓 Étape 3/3 : Mini-Quiz Bilan'} (${num})</span>
            <span class="passport-pill">${q.cat}</span>
          </div>
          <div class="sg-q-text">${q.q}</div>
          <div class="duel-opts-grid">
            ${q.options.map((o, i) => `<button type="button" class="duel-opt" onclick="window.answerPrepDsQ(${isS1 ? 1 : 3}, ${i})">${o}</button>`).join('')}
          </div>
          ${prepDs.fb}
        </div>`;
      return;
    }

    if (prepDs.phase === 'step2') {
      const cur = prepDs.s2Copies[prepDs.s2Idx];
      box.innerHTML = `
        <div class="sg-q-card" style="max-width:720px; margin:0 auto; text-align:left;">
          <span class="passport-pill" style="background:#fef3c7; color:#92400e; align-self:flex-start;">🕵️ Étape 2/3 : Trouve l’erreur (${prepDs.s2Idx + 1}/${prepDs.s2Copies.length}) • ${esc(cur.chapterLabel)}</span>
          <div style="font-size:0.95rem; font-weight:700;">${cur.enonce}</div>
          <div class="err-copy-sheet" style="width:100%;">
            <div style="font-size:0.8rem; font-weight:900; color:#92400e; margin-bottom:6px;">📝 Copie de ${esc(cur.studentName)} :</div>
            ${cur.copieHtml}
          </div>
          ${!prepDs.s2Rev ? `
            <button type="button" class="btn btn-primary" style="align-self:center; padding:10px 22px;" onclick="window.revealPrepDsErr()">👁️ Révéler l’erreur &amp; la correction</button>` : `
            <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:10px; padding:10px; font-size:0.88rem; color:#991b1b;"><strong>❌ L’erreur :</strong> ${cur.erreurHtml}</div>
            <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:10px; padding:10px; font-size:0.88rem; color:#14532d;"><strong>✅ Correction :</strong> ${cur.correctionHtml}</div>
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
              <button type="button" class="btn btn-success" onclick="window.recordPrepDsErr(true)">✅ J’avais trouvé l’erreur !</button>
              <button type="button" class="btn btn-danger" onclick="window.recordPrepDsErr(false)">❌ Je n’avais pas vu → Suite</button>
            </div>`}
        </div>`;
      return;
    }

    const tot = 5 + prepDs.s2Copies.length + 3;
    const score = prepDs.s1Score + prepDs.s2Score + prepDs.s3Score;
    box.innerHTML = `
      <div class="sg-end-card" style="max-width:640px; margin:0 auto;">
        <div style="font-size:2.6rem;">🎯🏆</div>
        <div style="font-size:1.25rem; font-weight:900;">Parcours Contrôle terminé : ${score} / ${tot} !</div>
        <div style="font-size:0.88rem; font-weight:700; color:#475569;">⚡ Automatismes : ${prepDs.s1Score}/5 • 🕵️ Copies : ${prepDs.s2Score}/${prepDs.s2Copies.length} • 🎓 Bilan : ${prepDs.s3Score}/3</div>
        ${prepDs.valCode ? `
          <div class="auto-code-box">${esc(prepDs.valCode)}</div>
          <button type="button" class="btn btn-secondary" id="btnCopyPrepDsCode" onclick="window.copyPrepDsCode()">📋 Copier mon code (Pronote)</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="window.resetPrepDs()">🔄 Préparer un autre contrôle</button>
      </div>`;
  }

  window.renderPrepDsUI = renderPrepDsUI;
  window.togglePrepDsCh = togglePrepDsCh;
  window.startPrepDsRun = startPrepDsRun;
  window.answerPrepDsQ = answerPrepDsQ;
  window.revealPrepDsErr = () => { prepDs.s2Rev = true; renderPrepDsUI(); };
  window.recordPrepDsErr = recordPrepDsErr;
  window.resetPrepDs = () => { prepDs.phase = 'setup'; renderPrepDsUI(); };
  window.copyPrepDsCode = () => {
    if (!prepDs.valCode) return;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(`🎯 Préparer mon contrôle 4e — Code : ${prepDs.valCode}`).catch(() => {});
    const b = document.getElementById('btnCopyPrepDsCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'hub_crit', cat: '⚡ Rituel', icon: '⚡', label: 'Esprit Critique & Vrai/Faux (4 modes unifiés)', kw: 'esprit critique vrai faux contre exemple piege astuce plausible', run: openEspritCritiqueHub });
    window.registerCmdTool({ id: 'hub_oral', cat: '🎤 Rituel', icon: '🎤', label: 'Rituels Oral & Débat (4 modes unifiés)', kw: 'oral debat justification qui a raison complete phrase', run: openOralDebatHub });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const a = document.getElementById('hubFavEditorOverlay'); if (a) a.style.display = 'none';
      const b = document.getElementById('v195RitualHubOverlay'); if (b) b.style.display = 'none';
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderHubFavBar);
  else renderHubFavBar();
})();
