/* ==========================================================================
 * MODULES PORTAIL ÉLÈVES v160 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. 📺 Mode Classe (projection TBI épurée sans exposer les stats locales)
 *   2. 👨‍👩‍👧‍👦 Espace Parents (100 % RGPD, routine 10 min/j, Pronote & Bilan A4)
 *   3. 🌋 Ascension visuelle du Piton de la Fournaise (SVG dynamique 0→57 ★)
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

    ov.style.display = 'flex';
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:740px; width:100%; max-height:88vh; overflow-y:auto; padding:22px 24px; box-shadow:0 24px 60px rgba(0,0,0,0.4); display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">👨‍👩‍👧‍👦 Espace Parents — Accompagner son enfant en Maths 4<sup>e</sup></strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeParentsModal()">✕ Fermer</button>
        </div>

        <div style="background:#ecfdf5; border:1.5px solid #86efac; border-radius:12px; padding:11px 14px; font-size:0.88rem; color:#14532d; line-height:1.45;">
          <strong>🔒 100 % Hors-ligne, Gratuit &amp; RGPD :</strong> aucun compte à créer, aucune publicité, aucun traceur. Les progrès de votre enfant (étoiles, badges, carnet d’erreurs) restent uniquement enregistrés sur cet appareil.
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:10px; font-size:0.85rem;">
          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px;">
            <strong style="color:#1e3a8a;">⏱️ Routine idéale (10 min / jour)</strong>
            <ol style="margin:6px 0 0 0; padding-left:18px; line-height:1.5;">
              <li>Ouvrir le <strong>🎯 Coach Rattrapage</strong> (revoir 2 ou 3 erreurs récentes).</li>
              <li>Relire la <strong>📖 Fiche Méthode</strong> du chapitre en cours (audio <code>🔊 Lire</code> disponible).</li>
              <li>Faire une <strong>⚡ Mini-Manche (5 Q)</strong> ou un <strong>🎮 Exerciseur</strong>.</li>
            </ol>
          </div>
          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px;">
            <strong style="color:#1e3a8a;">🔐 Comprendre les codes Pronote</strong>
            <p style="margin:6px 0 0 0; line-height:1.5;">
              En fin d’exercice, un code de preuve apparaît (ex. <code>PH-FRA-8R-80-...</code> ou <code>PH-DSB-...</code>). Il indique le thème, le nombre de réussites et le pourcentage obtenu — à copier dans Pronote si le professeur le demande.
            </p>
          </div>
        </div>

        <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:12px; padding:11px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="font-size:0.86rem; color:#1e1b4b;">
            <strong>📊 Aperçu rapide sur cet appareil :</strong><br>
            ⭐ ${adv.totalStars} / ${adv.maxStars} étoiles • 🏅 ${adv.badgesUnlocked} / ${adv.totalBadges} badges • ⚡ ${rounds.total || 0} mini-manche(s) express
          </div>
          <button type="button" class="btn btn-primary" onclick="closeParentsModal(); window.openStudentProgressReport && window.openStudentProgressReport();">📈 Voir / Imprimer le Bilan (A4)</button>
        </div>
      </div>`;
  }
  function closeParentsModal() {
    const ov = document.getElementById('parentsSpaceOverlay');
    if (ov) ov.style.display = 'none';
  }

  /* ========================================================================
   * 3. 🌋 ASCENSION VISUELLE DU PITON DE LA FOURNAISE (SVG DYNAMIQUE)
   * ======================================================================== */
  const VOLCANO_STAGES = [
    { stars: 0,  x: 56,  y: 122, icon: '🏖️', name: 'Lagon' },
    { stars: 10, x: 185, y: 104, icon: '🌿', name: 'Plaine des Cafres' },
    { stars: 22, x: 330, y: 80,  icon: '🔭', name: 'Pas de Bellecombe' },
    { stars: 38, x: 470, y: 54,  icon: '🌋', name: 'Enclos Fouqué' },
    { stars: 50, x: 605, y: 28,  icon: '🔥', name: 'Cratère Dolomieu' }
  ];

  function buildVolcanoAscentHtml(totalStars, maxStars, roundsTotal) {
    const pct = Math.min(1, Math.max(0, totalStars / Math.max(1, maxStars || 57)));
    // Interpoler la position du randonneur le long des 5 étapes
    let curStage = VOLCANO_STAGES[0];
    let nextStage = VOLCANO_STAGES[1];
    for (let i = 0; i < VOLCANO_STAGES.length; i++) {
      if (totalStars >= VOLCANO_STAGES[i].stars) {
        curStage = VOLCANO_STAGES[i];
        nextStage = VOLCANO_STAGES[i + 1] || null;
      }
    }
    // Position (x, y) continue sur la pente
    let ax = VOLCANO_STAGES[0].x, ay = VOLCANO_STAGES[0].y;
    for (let i = 0; i < VOLCANO_STAGES.length - 1; i++) {
      const a = VOLCANO_STAGES[i], b = VOLCANO_STAGES[i + 1];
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
      : `🏆 Sommet du Piton de la Fournaise atteint !`;

    return `
      <div class="volcano-ascent-card" id="volcanoAscentCard">
        <div class="volcano-ascent-hdr">
          <div>
            <strong>🌋 Ascension du Piton de la Fournaise</strong>
            <span class="volcano-stage-pill">${curStage.icon} Étape : ${curStage.name}</span>
          </div>
          <div style="font-size:0.8rem; color:#475569; font-weight:700;">
            ${nextMsg} &nbsp;•&nbsp; ⚡ Manches express : <strong>${roundsTotal} / 10</strong>
          </div>
        </div>
        <svg viewBox="0 0 680 152" style="width:100%; height:auto; max-height:145px; display:block;" aria-label="Ascension du Piton de la Fournaise">
          <defs>
            <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#f8fafc"/></linearGradient>
            <linearGradient id="mtnG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="28%" stop-color="#16a34a"/><stop offset="68%" stop-color="#78716c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>
          </defs>
          <rect x="0" y="0" width="680" height="152" rx="12" fill="url(#skyG)"/>
          <!-- Silhouette montagne & volcan -->
          <path d="M0,152 L0,126 L185,108 L330,84 L470,58 L585,34 L605,28 L625,36 L680,68 L680,152 Z" fill="url(#mtnG)" opacity="0.22"/>
          <!-- Sentier -->
          <polyline points="56,122 185,104 330,80 470,54 605,28" fill="none" stroke="#94a3b8" stroke-width="4" stroke-dasharray="6,5"/>
          <!-- Points d'étapes -->
          ${VOLCANO_STAGES.map(st => {
            const reached = totalStars >= st.stars;
            return `
              <circle cx="${st.x}" cy="${st.y}" r="8" fill="${reached ? '#16a34a' : '#ffffff'}" stroke="${reached ? '#14532d' : '#64748b'}" stroke-width="2.5"/>
              <text x="${st.x}" y="${st.y + 22}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${reached ? '#0f172a' : '#64748b'}" font-family="Segoe UI, Arial, sans-serif">${st.icon} ${st.name}</text>
              <text x="${st.x}" y="${st.y + 34}" text-anchor="middle" font-size="9" font-weight="700" fill="#64748b" font-family="Segoe UI, Arial, sans-serif">${st.stars} ★</text>`;
          }).join('')}
          <!-- Avatar randonneur dynamique -->
          <g transform="translate(${ax}, ${ay - 18})">
            <circle cx="0" cy="0" r="14" fill="#f59e0b" stroke="#0f172a" stroke-width="2.2"/>
            <text x="0" y="5" text-anchor="middle" font-size="15">🧗</text>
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
          <div style="font-size:0.86rem; color:#475569; font-weight:700;">${esc(mmState.chTitle)} • ${pct >= 60 ? 'Bravo ! Ta progression sur la Carte Aventure a été mise à jour.' : 'Tes erreurs ont été ajoutées au Carnet d’erreurs pour t’entraîner.'}</div>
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
   * HOOK NON-INTRUSIF SUR renderAventurePanel() (AJOUTE VOLCAN + BOUTONS ⚡ 5 Q)
   * ======================================================================== */
  function enhanceAventureDom() {
    const panel = document.getElementById('aventurePanel');
    if (!panel || !panel.querySelector('.adv-hero')) return;

    // 1. Insérer l'Ascension SVG du Piton de la Fournaise juste après .adv-hero
    const oldVolc = document.getElementById('volcanoAscentCard');
    if (oldVolc) oldVolc.remove();
    const sum = (typeof window.getAdventureSummary === 'function')
      ? window.getAdventureSummary()
      : { totalStars: 0, maxStars: 57 };
    const rounds = loadMiniRounds();
    const hero = panel.querySelector('.adv-hero');
    if (hero) {
      hero.insertAdjacentHTML('afterend', buildVolcanoAscentHtml(sum.totalStars, sum.maxStars, rounds.total || 0));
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

    // Wrap renderAventurePanel pour injecter automatiquement le Volcan SVG & les boutons ⚡ 5 Q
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

    // Si Carte Aventure est déjà affichée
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
})();
