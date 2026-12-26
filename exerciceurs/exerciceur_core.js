/* ==========================================================================
 * SOCLE COMMUN DES EXERCISEURS AUTONOMES 4e — Collège Paul Hermann
 * Apporte :
 *   1. Persistance localStorage (XP + Record Chrono)
 *   2. Synchronisation Mode Confort/Dys avec l'Espace 4e
 *   3. Bouton Retour Espace 4e (si ouvert depuis index.html)
 *   4. Tirage au sort des élèves (1 élève au tableau OU 2 élèves en Duel)
 *      synchronisé en temps réel avec les classes du Hub (absents, sans remise, son)
 * ========================================================================== */
(function () {
  if (window.__PH_EX_CORE_LOADED) return;
  window.__PH_EX_CORE_LOADED = true;
  const STORAGE_PREFIX = 'paul_hermann_exerciceur_v1_';
  const HUB_STORAGE_KEY = 'paul_hermann_maths_4e_hub_v1';
  const FALLBACK_STUDENTS = [
    'Aïcha', 'Bastien', 'Chloé', 'Dylan', 'Enzo', 'Fatima',
    'Gabriel', 'Inès', 'Jade', 'Kylian', 'Liam', 'Maël',
    'Nolan', 'Rayan', 'Sarah', 'Sofia', 'Victor', 'Yanis'
  ];

  /* -------------------- STATS (XP & RECORD) -------------------- */
  function loadStats(exId) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + exId);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          xp: Number(parsed.xp) || 0,
          bestScore: Number(parsed.bestScore) || 0
        };
      }
    } catch (e) {}
    return { xp: 0, bestScore: 0 };
  }

  function saveStats(exId, data) {
    try {
      const prev = loadStats(exId);
      const next = {
        xp: data.xp !== undefined ? Number(data.xp) : prev.xp,
        bestScore: data.bestScore !== undefined ? Math.max(prev.bestScore, Number(data.bestScore)) : prev.bestScore,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_PREFIX + exId, JSON.stringify(next));
      updateRankBadge(next.xp, prev.xp);
      try {
        if (window.PH_CLOUD && window.PH_CLOUD.getStudentCode && window.PH_CLOUD.getStudentCode()) {
          if (data.bestScore !== undefined && Number(data.bestScore) > prev.bestScore) {
            window.PH_CLOUD.logActivity('EXERCICEUR_CHRONO', exId, Number(data.bestScore) || 0, 100, Math.min(100, Number(data.bestScore) || 0), []);
          } else {
            window.PH_CLOUD.schedulePush(false);
          }
        }
      } catch (e) {}
      return next;
    } catch (e) {
      return data;
    }
  }

  /* -------------------- HUB STATE SYNC (CLASSES & PREFS) -------------------- */
  function loadHubState() {
    try {
      const raw = localStorage.getItem(HUB_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.classes && Object.keys(parsed.classes).length > 0) {
          return parsed;
        }
      }
    } catch (e) {}
    return {
      activeClassId: '4eA',
      prefs: { dysMode: false, soundOn: true, soundVolume: 90, withoutReplacement: true },
      classes: {
        '4eA': { name: '4e A', students: [...FALLBACK_STUDENTS], absent: [], passed: [], progress: {} }
      }
    };
  }

  function saveHubState(state) {
    try {
      localStorage.setItem(HUB_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getActiveClassObj(hub) {
    if (!hub.classes[hub.activeClassId]) {
      hub.activeClassId = Object.keys(hub.classes)[0];
    }
    const cls = hub.classes[hub.activeClassId];
    if (!Array.isArray(cls.students)) cls.students = [...FALLBACK_STUDENTS];
    if (!Array.isArray(cls.absent)) cls.absent = [];
    if (!Array.isArray(cls.passed)) cls.passed = [];
    return cls;
  }

  /* -------------------- MODE CONFORT / DYS -------------------- */
  function getHubDysPref() {
    const hub = loadHubState();
    if (hub && hub.prefs && typeof hub.prefs.dysMode === 'boolean') return hub.prefs.dysMode;
    try { return localStorage.getItem(STORAGE_PREFIX + 'dysMode') === '1'; } catch (e) {}
    return false;
  }

  function setHubDysPref(enabled) {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'dysMode', enabled ? '1' : '0');
      const hub = loadHubState();
      if (!hub.prefs) hub.prefs = {};
      hub.prefs.dysMode = !!enabled;
      saveHubState(hub);
    } catch (e) {}
  }

  function applyDysUI(enabled) {
    document.body.classList.toggle('dys-mode', !!enabled);
    const btn = document.getElementById('btn-dys-toggle');
    if (btn) btn.classList.toggle('ph-active-pill', !!enabled);
  }

  function toggleDysMode() {
    const next = !document.body.classList.contains('dys-mode');
    setHubDysPref(next);
    applyDysUI(next);
    return next;
  }

  /* -------------------- WEB AUDIO (SYNC AVEC PREFS HUB) -------------------- */
  let audioCtx = null;
  function getAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(freq, startOffset, duration, gainLevel) {
    const hub = loadHubState();
    if (hub.prefs && hub.prefs.soundOn === false) return;
    const ac = getAudioCtx();
    if (!ac) return;
    const pct = hub.prefs && hub.prefs.soundVolume !== undefined ? hub.prefs.soundVolume : 90;
    const master = Math.max(0.15, Math.min(1, pct / 100));
    const now = ac.currentTime + startOffset;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(Math.min(0.75, gainLevel * master), now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playFanfare() {
    try {
      playTone(523.25, 0.00, 0.13, 0.65);
      playTone(659.25, 0.09, 0.13, 0.68);
      playTone(783.99, 0.18, 0.15, 0.72);
      playTone(1046.5, 0.28, 0.42, 0.78);
    } catch (e) {}
  }

  /* -------------------- TIRAGE AU SORT (1 ÉLÈVE / 2 ÉLÈVES DUEL) -------------------- */
  let pickerMode = 'single'; // 'single' | 'duel'
  let pickerRolling = false;
  let drawnSingle = null;
  let drawnDuel = [null, null];

  function hasDuelSupport() {
    return !!document.getElementById('view-duel');
  }

  function injectCoreStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .ph-return-btn {
        position: fixed;
        bottom: 14px;
        left: 14px;
        z-index: 90;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 14px;
        border-radius: 999px;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
        color: #ffffff;
        border: 1.5px solid rgba(255, 255, 255, 0.35);
        font-family: var(--font-main, Inter, system-ui, sans-serif);
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(15, 23, 42, 0.28);
        transition: all 0.15s ease;
      }
      .ph-return-btn:hover { background: #4f46e5; border-color: #818cf8; }

      .ph-active-student-pill {
        position: fixed;
        bottom: 14px;
        right: 14px;
        z-index: 88;
        display: none;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 999px;
        background: #dcfce7;
        color: #166534;
        border: 2px solid #4ade80;
        font-family: var(--font-main, Inter, system-ui, sans-serif);
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(22, 163, 74, 0.22);
      }
      .ph-active-student-pill.show { display: inline-flex; }
      .ph-active-student-pill:hover { background: #bbf7d0; }

      .ph-picker-overlay {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.65);
        backdrop-filter: blur(3px);
        z-index: 220;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .ph-picker-overlay.open { display: flex; }
      .ph-picker-modal {
        width: 100%;
        max-width: 720px;
        max-height: 92vh;
        background: var(--bg-card, #ffffff);
        color: var(--text-main, #0f172a);
        border-radius: 16px;
        box-shadow: 0 18px 42px rgba(15, 23, 42, 0.28);
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .ph-picker-header {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
        color: #ffffff;
        padding: 14px 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .ph-picker-header h2 { margin: 0; font-size: 1.05rem; font-weight: 800; color: #ffffff; }
      .ph-picker-close {
        width: 32px; height: 32px; border-radius: 8px; border: none;
        background: rgba(255,255,255,0.16); color: #ffffff; font-size: 1rem; font-weight: 700; cursor: pointer;
      }
      .ph-picker-close:hover { background: rgba(255,255,255,0.28); }
      .ph-picker-body { padding: 18px 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; }
      .ph-picker-toprow {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
      }
      .ph-picker-modes {
        display: inline-flex; background: var(--bg-subtle, #f8fafc);
        border: 1.5px solid var(--border-strong, #cbd5e1); border-radius: 10px; padding: 3px; gap: 3px;
      }
      .ph-picker-mode-btn {
        border: none; background: transparent; color: var(--text-secondary, #334155);
        padding: 6px 12px; border-radius: 7px; font-size: 0.84rem; font-weight: 800; cursor: pointer;
      }
      .ph-picker-mode-btn.active { background: #4f46e5; color: #ffffff; }
      .ph-picker-stage {
        background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
        border: 2px solid #c7d2fe; border-radius: 14px; padding: 24px 18px;
        text-align: center; min-height: 165px;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
      }
      .ph-picker-stage.winner {
        background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
        border-color: #4ade80;
      }
      .ph-picker-name {
        font-size: clamp(1.9rem, 5vw, 3.1rem); font-weight: 900; color: #0f172a; line-height: 1.15;
      }
      .ph-picker-stage.rolling .ph-picker-name { color: #4338ca; }
      .ph-picker-stage.winner .ph-picker-name { color: #166534; }
      .ph-picker-duel-grid {
        display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; width: 100%;
      }
      @media (max-width: 560px) { .ph-picker-duel-grid { grid-template-columns: 1fr; } }
      .ph-duel-card {
        border-radius: 14px; padding: 16px 12px; text-align: center;
        display: flex; flex-direction: column; align-items: center; gap: 8px;
      }
      .ph-duel-card.blue { background: #eff6ff; border: 2px solid #38bdf8; }
      .ph-duel-card.red  { background: #fef2f2; border: 2px solid #f87171; }
      .ph-duel-name { font-size: clamp(1.4rem, 3.8vw, 2.2rem); font-weight: 900; color: #0f172a; }
      .ph-duel-card.blue .ph-duel-name { color: #0369a1; }
      .ph-duel-card.red .ph-duel-name  { color: #b91c1c; }
      .ph-duel-vs {
        font-size: 1.35rem; font-weight: 900; color: #4f46e5;
        background: #eef2ff; border: 2px solid #c7d2fe; width: 44px; height: 44px;
        border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto;
      }
      .ph-picker-actions {
        display: flex; flex-wrap: wrap; justify-content: center; gap: 10px;
      }
      .ph-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        border-radius: 10px; padding: 10px 18px; font-size: 0.92rem; font-weight: 800; cursor: pointer; border: none;
      }
      .ph-btn-primary { background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%); color: #ffffff; }
      .ph-btn-success { background: #16a34a; color: #ffffff; }
      .ph-btn-warn    { background: #fef3c7; color: #92400e; border: 1.5px solid #fcd34d; }
      .ph-btn-sec     { background: #e2e8f0; color: #0f172a; }
      .ph-btn-mini    { padding: 5px 10px; font-size: 0.78rem; border-radius: 8px; }
      .ph-picker-footer {
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
        padding: 10px 14px; background: var(--bg-subtle, #f8fafc);
        border: 1px solid var(--border-color, #e2e8f0); border-radius: 10px; font-size: 0.84rem;
      }
      .ph-keypad-handle {
        cursor: move;
        touch-action: none;
        user-select: none;
        padding: 4px 6px !important;
        margin: -2px -2px 8px -2px !important;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.08);
      }
      .ph-keypad-handle:hover {
        background: rgba(255, 255, 255, 0.11);
      }
      .ph-keypad-grip {
        display: inline-flex;
        align-items: center;
        color: #94a3b8;
        font-size: 0.95rem;
        margin-right: 6px;
        letter-spacing: -1px;
        pointer-events: none;
      }
      #keypad-drawer.ph-keypad-moved {
        animation: none !important;
        border-radius: 16px !important;
        border: 1.5px solid rgba(129, 140, 248, 0.45) !important;
      }
      .ph-toast {
        position: fixed;
        top: 64px;
        left: 50%;
        transform: translateX(-50%) translateY(-10px);
        z-index: 9500;
        padding: 9px 18px;
        border-radius: 999px;
        font-family: var(--font-main, Inter, system-ui, sans-serif);
        font-size: 0.9rem;
        font-weight: 800;
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.35);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease, transform 0.22s ease;
        white-space: nowrap;
        max-width: 92vw;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ph-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
      .ph-toast.ok { background: linear-gradient(135deg, #16a34a 0%, #059669 100%); color: #ffffff; border: 2px solid #86efac; }
      .ph-toast.enc { background: linear-gradient(135deg, #0284c7 0%, #4f46e5 100%); color: #ffffff; border: 2px solid #93c5fd; }
      .ph-streak-badge {
        display: none;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 999px;
        background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
        color: #ffffff;
        font-size: 11.5px;
        font-weight: 900;
        box-shadow: 0 2px 8px rgba(234, 88, 12, 0.35);
      }
      .ph-streak-badge.show { display: inline-flex; }
      .ph-rank-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(99, 102, 241, 0.22);
        border: 1px solid rgba(165, 180, 252, 0.45);
        color: #e0e7ff;
        font-size: 11.5px;
        font-weight: 800;
        white-space: nowrap;
      }
      /* Objectif 5 réussites (barre discrète) */
      .ph-goal-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        padding: 7px 14px;
        background: rgba(15, 23, 42, 0.72);
        border-bottom: 1px solid rgba(148, 163, 184, 0.2);
        font-size: 12px;
        font-weight: 800;
        color: #cbd5e1;
      }
      .ph-goal-dots { display: inline-flex; align-items: center; gap: 6px; }
      .ph-goal-dot {
        width: 16px; height: 16px; border-radius: 50%;
        border: 2px solid #475569; background: rgba(30, 41, 59, 0.8);
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 10px; color: transparent; transition: all 0.2s ease;
      }
      .ph-goal-dot.done {
        border-color: #4ade80; background: #16a34a; color: #ffffff;
        box-shadow: 0 0 8px rgba(34, 197, 94, 0.45);
      }
      /* Brouillon tactile flottant */
      .ph-scratch-panel {
        position: fixed;
        right: 16px;
        bottom: 64px;
        width: min(440px, calc(100vw - 24px));
        background: #0f172a;
        border: 2px solid #6366f1;
        border-radius: 16px;
        box-shadow: 0 18px 46px rgba(15, 23, 42, 0.55);
        z-index: 9400;
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      .ph-scratch-panel.open { display: flex; }
      .ph-scratch-head {
        background: linear-gradient(135deg, #1e293b 0%, #312e81 100%);
        color: #ffffff;
        padding: 8px 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12.5px;
        font-weight: 800;
      }
      .ph-scratch-tools {
        display: flex; align-items: center; gap: 6px; padding: 7px 10px;
        background: #1e293b; border-bottom: 1px solid #334155; flex-wrap: wrap;
      }
      .ph-sc-dot {
        width: 22px; height: 22px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.4); cursor: pointer;
      }
      .ph-sc-dot.sel { border-color: #facc15; transform: scale(1.15); }
      .ph-scratch-canvas {
        width: 100%; height: 250px; background: #fffdf7; cursor: crosshair; touch-action: none; display: block;
      }
      @media print { .ph-return-btn, .ph-active-student-pill, .ph-picker-overlay, .ph-toast, .ph-scratch-panel, .ph-goal-bar { display: none !important; } }
    `;
    document.head.appendChild(style);
  }

  function injectPickerDOM() {
    if (document.getElementById('ph-picker-modal')) return;

    // 1. Bouton "🎲 Élèves" dans le header de l'exerciseur
    const header = document.querySelector('#app-shell > header');
    if (header && !document.getElementById('btn-ph-picker')) {
      const actionsWrap = header.lastElementChild;
      if (actionsWrap) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'btn-ph-picker';
        btn.className = 'px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition';
        btn.title = 'Tirer 1 élève (ou 2 pour le Duel) — Raccourci T';
        btn.innerHTML = '<span>🎲</span><span class="hidden sm:inline">Élèves</span>';
        btn.onclick = () => openPickerModal();
        // Insérer juste après le compteur XP
        if (actionsWrap.children.length >= 1) {
          actionsWrap.insertBefore(btn, actionsWrap.children[1] || null);
        } else {
          actionsWrap.appendChild(btn);
        }
      }
    }

    // 2. Pastille "🎯 Au tableau : Prénom" en bas à droite
    const activePill = document.createElement('button');
    activePill.type = 'button';
    activePill.id = 'ph-active-student-pill';
    activePill.className = 'ph-active-student-pill';
    activePill.title = 'Cliquer pour tirer un autre élève';
    activePill.onclick = () => openPickerModal('single');
    document.body.appendChild(activePill);

    // 3. Modale de tirage au sort
    const overlay = document.createElement('div');
    overlay.id = 'ph-picker-modal';
    overlay.className = 'ph-picker-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="ph-picker-modal">
        <div class="ph-picker-header">
          <h2 id="ph-picker-title">🎲 Tirage au sort des élèves</h2>
          <button type="button" class="ph-picker-close" id="ph-picker-close" aria-label="Fermer">✕</button>
        </div>
        <div class="ph-picker-body">
          <div class="ph-picker-toprow">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <label style="font-size:0.82rem; font-weight:800; color:var(--text-muted,#64748b);">Classe :</label>
              <select id="ph-picker-class" style="padding:5px 10px; border-radius:8px; font-size:0.86rem; font-weight:700;"></select>
              <span id="ph-picker-counter" style="font-size:0.78rem; font-weight:800; color:#15803d; background:#dcfce7; padding:3px 10px; border-radius:999px;">0 / 0 passés</span>
            </div>
            <div class="ph-picker-modes">
              <button type="button" class="ph-picker-mode-btn active" id="ph-mode-single">🎯 1 Élève</button>
              ${hasDuelSupport() ? `<button type="button" class="ph-picker-mode-btn" id="ph-mode-duel">⚔️ Duel (2 Élèves)</button>` : ''}
            </div>
          </div>

          <div id="ph-picker-stage-wrap"></div>

          <div class="ph-picker-actions" id="ph-picker-actions"></div>

          <div class="ph-picker-footer">
            <label style="display:inline-flex; align-items:center; gap:6px; font-weight:700; cursor:pointer;">
              <input type="checkbox" id="ph-chk-norep">
              Mode sans remise (synchronisé avec l'Espace 4e)
            </label>
            <button type="button" class="ph-btn ph-btn-sec ph-btn-mini" id="ph-btn-reset-tour">↺ Nouveau tour</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closePickerModal();
    });
    document.getElementById('ph-picker-close').onclick = closePickerModal;
    document.getElementById('ph-mode-single').onclick = () => setPickerMode('single');
    const duelBtn = document.getElementById('ph-mode-duel');
    if (duelBtn) duelBtn.onclick = () => setPickerMode('duel');

    document.getElementById('ph-picker-class').onchange = (e) => {
      const hub = loadHubState();
      hub.activeClassId = e.target.value;
      saveHubState(hub);
      drawnSingle = null;
      drawnDuel = [null, null];
      renderPickerModal();
    };

    document.getElementById('ph-chk-norep').onchange = (e) => {
      const hub = loadHubState();
      if (!hub.prefs) hub.prefs = {};
      hub.prefs.withoutReplacement = !!e.target.checked;
      saveHubState(hub);
    };

    document.getElementById('ph-btn-reset-tour').onclick = () => {
      const hub = loadHubState();
      const cls = getActiveClassObj(hub);
      cls.passed = [];
      saveHubState(hub);
      drawnSingle = null;
      drawnDuel = [null, null];
      renderPickerModal();
    };
  }

  function openPickerModal(forceMode = null) {
    injectPickerDOM();
    if (forceMode === 'duel' && hasDuelSupport()) {
      pickerMode = 'duel';
    } else if (forceMode === 'single') {
      pickerMode = 'single';
    } else {
      // Auto-détecter si l'onglet Duel est actuellement visible
      const duelView = document.getElementById('view-duel');
      if (duelView && !duelView.classList.contains('hidden')) pickerMode = 'duel';
      else pickerMode = 'single';
    }
    document.getElementById('ph-picker-modal').classList.add('open');
    renderPickerModal();
  }

  function closePickerModal() {
    const m = document.getElementById('ph-picker-modal');
    if (m) m.classList.remove('open');
  }

  function setPickerMode(m) {
    if (pickerRolling) return;
    pickerMode = m;
    renderPickerModal();
  }

  function getPresentAndPool(hub, excludeNames = []) {
    const cls = getActiveClassObj(hub);
    const present = cls.students.filter(s => !cls.absent.includes(s));
    const withoutRep = !hub.prefs || hub.prefs.withoutReplacement !== false;
    let pool = withoutRep
      ? present.filter(s => !cls.passed.includes(s) && !excludeNames.includes(s))
      : present.filter(s => !excludeNames.includes(s));
    if (pool.length === 0) {
      // Si plus personne n'est disponible sans remise, on réinitialise le tour en gardant excludeNames à part
      if (withoutRep) cls.passed = cls.passed.filter(s => excludeNames.includes(s));
      pool = present.filter(s => !excludeNames.includes(s));
    }
    return { cls, present, pool, withoutRep };
  }

  function renderPickerModal() {
    const hub = loadHubState();
    const cls = getActiveClassObj(hub);
    const present = cls.students.filter(s => !cls.absent.includes(s));
    const passedPres = cls.passed.filter(s => present.includes(s));

    const sel = document.getElementById('ph-picker-class');
    sel.innerHTML = Object.entries(hub.classes)
      .map(([id, c]) => `<option value="${id}" ${id === hub.activeClassId ? 'selected' : ''}>${c.name}</option>`)
      .join('');
    document.getElementById('ph-picker-counter').textContent = `${passedPres.length} / ${present.length} passés`;
    document.getElementById('ph-chk-norep').checked = !hub.prefs || hub.prefs.withoutReplacement !== false;

    document.getElementById('ph-mode-single').classList.toggle('active', pickerMode === 'single');
    const duelBtn = document.getElementById('ph-mode-duel');
    if (duelBtn) duelBtn.classList.toggle('active', pickerMode === 'duel');

    const stageWrap = document.getElementById('ph-picker-stage-wrap');
    const actionsEl = document.getElementById('ph-picker-actions');

    if (pickerMode === 'single') {
      document.getElementById('ph-picker-title').textContent = `🎲 Tirer 1 élève au tableau (${cls.name})`;
      stageWrap.innerHTML = `
        <div class="ph-picker-stage ${drawnSingle ? 'winner' : ''}" id="ph-single-stage">
          ${drawnSingle ? `<span style="background:#16a34a; color:#fff; font-size:0.84rem; font-weight:800; padding:4px 12px; border-radius:999px;">🎯 Au tableau !</span>` : ''}
          <div class="ph-picker-name" id="ph-single-name">${drawnSingle || 'Prêt !'}</div>
          <div style="font-size:0.84rem; color:#475569; font-weight:600;" id="ph-single-sub">
            ${drawnSingle ? `Classe : ${cls.name}` : 'Clique sur « Lancer le tirage » ou appuie sur Espace.'}
          </div>
        </div>
      `;
      actionsEl.innerHTML = `
        <button type="button" class="ph-btn ph-btn-primary" id="ph-btn-draw-single" ${pickerRolling ? 'disabled' : ''}>🎲 ${drawnSingle ? 'Tirer un autre élève' : 'Lancer le tirage'}</button>
        ${drawnSingle ? `<button type="button" class="ph-btn ph-btn-warn" id="ph-btn-abs-single">🚫 Absent / Relancer</button>` : ''}
        ${drawnSingle ? `<button type="button" class="ph-btn ph-btn-success" id="ph-btn-apply-single">✓ C'est parti avec ${drawnSingle} !</button>` : ''}
      `;
      document.getElementById('ph-btn-draw-single').onclick = () => runSingleDraw();
      const absBtn = document.getElementById('ph-btn-abs-single');
      if (absBtn) absBtn.onclick = () => markSingleAbsentAndRedraw();
      const applyBtn = document.getElementById('ph-btn-apply-single');
      if (applyBtn) applyBtn.onclick = () => {
        setActiveStudentPill(drawnSingle);
        closePickerModal();
      };
    } else {
      document.getElementById('ph-picker-title').textContent = `⚔️ Tirer 2 élèves pour le Duel (${cls.name})`;
      const [p1, p2] = drawnDuel;
      const ready = !!(p1 && p2);
      stageWrap.innerHTML = `
        <div class="ph-picker-duel-grid">
          <div class="ph-duel-card blue">
            <span style="font-size:0.78rem; font-weight:800; text-transform:uppercase; color:#0369a1;">🔵 Camp Bleu</span>
            <div class="ph-duel-name" id="ph-duel-name-0">${p1 || '?'}</div>
            ${p1 && !pickerRolling ? `<button type="button" class="ph-btn ph-btn-warn ph-btn-mini" id="ph-duel-swap-0">🚫 Absent / Changer</button>` : ''}
          </div>
          <div class="ph-duel-vs">VS</div>
          <div class="ph-duel-card red">
            <span style="font-size:0.78rem; font-weight:800; text-transform:uppercase; color:#b91c1c;">🔴 Camp Rouge</span>
            <div class="ph-duel-name" id="ph-duel-name-1">${p2 || '?'}</div>
            ${p2 && !pickerRolling ? `<button type="button" class="ph-btn ph-btn-warn ph-btn-mini" id="ph-duel-swap-1">🚫 Absent / Changer</button>` : ''}
          </div>
        </div>
      `;
      actionsEl.innerHTML = `
        <button type="button" class="ph-btn ph-btn-primary" id="ph-btn-draw-duel" ${pickerRolling ? 'disabled' : ''}>🎲 ${ready ? 'Tirer 2 autres élèves' : 'Tirer 2 duellistes'}</button>
        ${ready ? `<button type="button" class="ph-btn ph-btn-success" id="ph-btn-launch-duel">⚔️ Lancer le Duel (${p1} vs ${p2}) !</button>` : ''}
      `;
      document.getElementById('ph-btn-draw-duel').onclick = () => runDuelDraw();
      const s0 = document.getElementById('ph-duel-swap-0');
      if (s0) s0.onclick = () => swapDuelist(0);
      const s1 = document.getElementById('ph-duel-swap-1');
      if (s1) s1.onclick = () => swapDuelist(1);
      const goBtn = document.getElementById('ph-btn-launch-duel');
      if (goBtn) goBtn.onclick = () => applyDuelistsAndStart(p1, p2);
    }
  }

  function runSingleDraw() {
    if (pickerRolling) return;
    const hub = loadHubState();
    const { cls, present, pool, withoutRep } = getPresentAndPool(hub);
    if (present.length === 0) return;

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    pickerRolling = true;
    drawnSingle = null;
    renderPickerModal();

    const stage = document.getElementById('ph-single-stage');
    const nameEl = document.getElementById('ph-single-name');
    if (stage) stage.classList.add('rolling');

    let tick = 0;
    function step() {
      tick++;
      if (tick < 15) {
        if (nameEl) nameEl.textContent = present[Math.floor(Math.random() * present.length)];
        playTone(360 + tick * 24, 0, 0.06, 0.45);
        setTimeout(step, 42 + Math.pow(tick, 1.8));
      } else {
        pickerRolling = false;
        drawnSingle = chosen;
        if (withoutRep && !cls.passed.includes(chosen)) cls.passed.push(chosen);
        saveHubState(hub);
        playFanfare();
        setActiveStudentPill(chosen);
        renderPickerModal();
      }
    }
    step();
  }

  function markSingleAbsentAndRedraw() {
    if (!drawnSingle || pickerRolling) return;
    const hub = loadHubState();
    const cls = getActiveClassObj(hub);
    if (!cls.absent.includes(drawnSingle)) cls.absent.push(drawnSingle);
    cls.passed = cls.passed.filter(s => s !== drawnSingle);
    saveHubState(hub);
    drawnSingle = null;
    runSingleDraw();
  }

  function runDuelDraw() {
    if (pickerRolling) return;
    const hub = loadHubState();
    const first = getPresentAndPool(hub);
    if (first.present.length < 2) return;

    const chosen1 = first.pool[Math.floor(Math.random() * first.pool.length)];
    if (first.withoutRep && !first.cls.passed.includes(chosen1)) first.cls.passed.push(chosen1);
    const second = getPresentAndPool(hub, [chosen1]);
    const chosen2 = second.pool[Math.floor(Math.random() * second.pool.length)];
    if (second.withoutRep && !second.cls.passed.includes(chosen2)) second.cls.passed.push(chosen2);

    pickerRolling = true;
    drawnDuel = [null, null];
    renderPickerModal();

    const el0 = document.getElementById('ph-duel-name-0');
    const el1 = document.getElementById('ph-duel-name-1');

    let tick = 0;
    function step() {
      tick++;
      if (tick < 16) {
        if (el0) el0.textContent = first.present[Math.floor(Math.random() * first.present.length)];
        if (el1) el1.textContent = first.present[Math.floor(Math.random() * first.present.length)];
        playTone(350 + tick * 24, 0, 0.06, 0.45);
        setTimeout(step, 42 + Math.pow(tick, 1.8));
      } else {
        pickerRolling = false;
        drawnDuel = [chosen1, chosen2];
        saveHubState(hub);
        playFanfare();
        renderPickerModal();
      }
    }
    step();
  }

  function swapDuelist(slotIdx) {
    if (pickerRolling) return;
    const oldName = drawnDuel[slotIdx];
    const otherName = drawnDuel[slotIdx === 0 ? 1 : 0];
    const hub = loadHubState();
    const cls = getActiveClassObj(hub);
    if (oldName) {
      if (!cls.absent.includes(oldName)) cls.absent.push(oldName);
      cls.passed = cls.passed.filter(s => s !== oldName);
    }
    const { present, pool, withoutRep } = getPresentAndPool(hub, otherName ? [otherName] : []);
    if (pool.length === 0) {
      saveHubState(hub);
      renderPickerModal();
      return;
    }
    const replacement = pool[Math.floor(Math.random() * pool.length)];
    if (withoutRep && !cls.passed.includes(replacement)) cls.passed.push(replacement);
    saveHubState(hub);
    drawnDuel[slotIdx] = replacement;
    playTone(660, 0, 0.14, 0.55);
    renderPickerModal();
  }

  function setActiveStudentPill(name) {
    const pill = document.getElementById('ph-active-student-pill');
    if (!pill) return;
    if (!name) {
      pill.classList.remove('show');
      return;
    }
    pill.innerHTML = `🎯 Au tableau : <span>${name}</span> <span style="opacity:0.65; font-size:11px;">(changer)</span>`;
    pill.classList.add('show');
  }

  function applyDuelistsAndStart(p1, p2) {
    window.duelPlayerNames = { p1, p2 };
    const n1 = document.getElementById('duel-p1-name');
    const n2 = document.getElementById('duel-p2-name');
    const c1 = document.getElementById('duel-p1-camp');
    const c2 = document.getElementById('duel-p2-camp');
    if (n1) n1.textContent = `🔵 ${p1}`;
    if (n2) n2.textContent = `🔴 ${p2}`;
    if (c1) c1.textContent = `🔵 ${p1}`;
    if (c2) c2.textContent = `🔴 ${p2}`;

    setActiveStudentPill(null);
    closePickerModal();
    if (typeof window.switchTab === 'function') window.switchTab('duel');
    if (typeof window.resetDuelGame === 'function') window.resetDuelGame();
  }

  function injectReturnButton() {
    const params = new URLSearchParams(window.location.search);
    const fromParam = params.get('from');
    let storedOrigin = '';
    try { storedOrigin = sessionStorage.getItem('ph_maths4e_origin') || ''; } catch (e) {}

    // Cas 1 : Ouverture depuis l'Espace Vidéoprojection Enseignant
    if (fromParam === 'espace') {
      try { sessionStorage.setItem('ph_maths4e_origin', 'espace'); } catch (e) {}
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ph-return-btn';
      btn.innerHTML = '🏠 Espace 4e';
      btn.title = "Revenir à l'Espace Vidéoprojection Maths 4e";
      btn.onclick = () => {
        if (window.opener && !window.opener.closed) window.close();
        else window.location.href = '../index.html';
      };
      document.body.appendChild(btn);
      return;
    }

    // Cas 2 : Ouverture depuis le Portail Élèves ou un QR Code élève (jamais vers index.html)
    const fromElevesRef = !!(document.referrer && /eleves\.html/i.test(document.referrer));
    if (fromParam === 'eleves' || fromElevesRef || storedOrigin === 'eleves') {
      try { sessionStorage.setItem('ph_maths4e_origin', 'eleves'); } catch (e) {}
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ph-return-btn';
      btn.innerHTML = '🎓 Portail Élèves';
      btn.title = 'Revenir au Portail Élèves Maths 4e';
      btn.onclick = () => {
        window.location.href = '../eleves.html';
      };
      document.body.appendChild(btn);
    }
  }

  /* -------------------- RACCOURCIS CLAVIER (T / Espace / Échap) -------------------- */
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const modal = document.getElementById('ph-picker-modal');
    const isOpen = modal && modal.classList.contains('open');
    if (isOpen) {
      if (e.key === 'Escape') { e.preventDefault(); closePickerModal(); }
      else if (e.code === 'Space' || e.code === 'KeyT') {
        e.preventDefault();
        if (pickerMode === 'duel') runDuelDraw();
        else runSingleDraw();
      }
      return;
    }
    // Ouvrir le tirage au sort avec la touche T (sauf si le pavé numérique est ouvert)
    const keypad = document.getElementById('keypad-drawer');
    const keypadOpen = keypad && !keypad.classList.contains('hidden');
    if (!keypadOpen && e.code === 'KeyT') {
      e.preventDefault();
      openPickerModal();
    }
  });

  /* -------------------- PAVÉ NUMÉRIQUE DÉPLAÇABLE (SOURIS / TACTILE / TBI) -------------------- */
  function initDraggableKeypad() {
    const drawer = document.getElementById('keypad-drawer');
    if (!drawer || drawer.dataset.phDraggable === '1') return;
    drawer.dataset.phDraggable = '1';

    const handle = drawer.firstElementChild;
    if (!handle) return;
    handle.classList.add('ph-keypad-handle');
    handle.title = 'Glisser pour déplacer le pavé numérique (double-clic pour recentrer)';

    const labelEl = document.getElementById('keypad-label');
    if (labelEl && !handle.querySelector('.ph-keypad-grip')) {
      const grip = document.createElement('span');
      grip.className = 'ph-keypad-grip';
      grip.textContent = '⠿';
      labelEl.parentNode.insertBefore(grip, labelEl);
      // Regrouper grip + label pour garder justify-between propre
      const leftWrap = document.createElement('div');
      leftWrap.style.cssText = 'display:flex; align-items:center; min-width:0;';
      labelEl.parentNode.insertBefore(leftWrap, grip);
      leftWrap.appendChild(grip);
      leftWrap.appendChild(labelEl);
    }

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    function clampPosition() {
      if (!drawer.classList.contains('ph-keypad-moved')) return;
      const w = drawer.offsetWidth || 320;
      const h = drawer.offsetHeight || 240;
      const curL = parseFloat(drawer.style.left) || 8;
      const curT = parseFloat(drawer.style.top) || 8;
      const maxL = Math.max(4, window.innerWidth - w - 4);
      const maxT = Math.max(4, window.innerHeight - h - 4);
      drawer.style.left = Math.max(4, Math.min(maxL, curL)) + 'px';
      drawer.style.top = Math.max(4, Math.min(maxT, curT)) + 'px';
    }

    handle.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      const rect = drawer.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;

      drawer.classList.add('ph-keypad-moved');
      drawer.style.width = Math.min(rect.width, window.innerWidth - 12) + 'px';
      drawer.style.right = 'auto';
      drawer.style.bottom = 'auto';
      drawer.style.margin = '0';
      drawer.style.left = rect.left + 'px';
      drawer.style.top = rect.top + 'px';

      try { handle.setPointerCapture(e.pointerId); } catch (err) {}
    });

    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const maxL = Math.max(4, window.innerWidth - drawer.offsetWidth - 4);
      const maxT = Math.max(4, window.innerHeight - drawer.offsetHeight - 4);
      const nextL = Math.max(4, Math.min(maxL, e.clientX - offsetX));
      const nextT = Math.max(4, Math.min(maxT, e.clientY - offsetY));
      drawer.style.left = nextL + 'px';
      drawer.style.top = nextT + 'px';
    });

    const stopDrag = () => { dragging = false; };
    handle.addEventListener('pointerup', stopDrag);
    handle.addEventListener('pointercancel', stopDrag);

    // Double-clic sur la barre du pavé pour le recentrer en bas
    handle.addEventListener('dblclick', (e) => {
      if (e.target.closest('button')) return;
      drawer.classList.remove('ph-keypad-moved');
      drawer.style.width = '';
      drawer.style.left = '';
      drawer.style.top = '';
      drawer.style.right = '';
      drawer.style.bottom = '';
      drawer.style.margin = '';
    });

    window.addEventListener('resize', clampPosition);
  }

  
  /* -------------------- BILAN DIAGNOSTIQUE & CODE DE VALIDATION (AUTONOMIE) -------------------- */
  const STUDENT_NAME_KEY = 'paul_hermann_ex_student_name_v1';
  const sessionDiag = {
    startedAt: Date.now(),
    exCode: '',
    exTitle: '',
    xpStart: null,
    xpGained: 0,
    okCount: 0,
    errCount: 0,
    byTopic: {}, // { topicLabel: { ok: 0, err: 0 } }
    lastFbSig: ''
  };

  function detectExMeta() {
    const rawFile = (location.pathname.split('/').pop() || '').replace('.html', '');
    const file = rawFile.replace(/^ex_/, '');
    const map = {
      fractions: 'FRA', relatifs_prog: 'REL', pythagore: 'PYT', calcul_litteral: 'LIT',
      puissances: 'PUI', proportionnalite: 'PRO', thales_cosinus: 'THA', stats_probas: 'STA',
      espace_volumes: 'ESP', arithmetique: 'ARI', geometrie_plane: 'GEO', fonctions_scratch_barres: 'FSB'
    };
    sessionDiag.exStorageId = rawFile || 'ex_maths';
    sessionDiag.exCode = map[file] || (file.slice(0, 3).toUpperCase() || 'MAT');
    const h1 = document.querySelector('header h1');
    sessionDiag.exTitle = (h1 ? h1.textContent.trim() : document.title.replace(/^Exerci[cs]eur 4e\s*-\s*/i, '')).trim();
  }

  function getActiveTopicLabel() {
    const activeTab = document.querySelector('nav .tab-btn.bg-indigo-600');
    if (activeTab) {
      const spans = activeTab.querySelectorAll('span');
      const txt = spans.length > 1 ? spans[spans.length - 1].textContent.trim() : activeTab.textContent.trim();
      if (txt) return txt;
    }
    return 'Entraînement';
  }

  let currentStreak = 0;
  let toastTimer = null;

  function showMotivationToast(msg, kind = 'ok') {
    let el = document.getElementById('ph-core-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ph-core-toast';
      el.className = 'ph-toast';
      document.body.appendChild(el);
    }
    el.className = `ph-toast ${kind}`;
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add('show'));
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function launchMiniConfetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas');
    c.style.cssText = 'position:fixed; inset:0; width:100vw; height:100vh; pointer-events:none; z-index:9600;';
    c.width = window.innerWidth; c.height = window.innerHeight;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const colors = ['#4f46e5', '#16a34a', '#f59e0b', '#ec4899', '#0ea5e9', '#eab308'];
    const parts = Array.from({ length: 42 }, () => ({
      x: c.width * (0.25 + Math.random() * 0.5),
      y: c.height * 0.25,
      vx: (Math.random() - 0.5) * 10,
      vy: -Math.random() * 7 - 2,
      sz: 5 + Math.random() * 5,
      col: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 6.28
    }));
    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, c.width, c.height);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.rot += 0.14;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.col; ctx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz * 0.6);
        ctx.restore();
      });
      if (frame < 55) requestAnimationFrame(tick);
      else c.remove();
    }
    requestAnimationFrame(tick);
  }

  const RANKS = [
    { min: 0,   icon: '🌱', name: 'Débutant' },
    { min: 30,  icon: '🧭', name: 'Explorateur' },
    { min: 80,  icon: '⚡', name: 'Stratège' },
    { min: 150, icon: '🏆', name: 'Expert 4e' },
    { min: 250, icon: '👑', name: 'Maître des Maths' }
  ];

  function getRankInfo(xpVal) {
    const val = Math.max(0, Number(xpVal) || 0);
    let idx = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (val >= RANKS[i].min) idx = i;
    }
    const cur = RANKS[idx];
    const next = RANKS[idx + 1] || null;
    const pct = next ? Math.min(100, Math.round(((val - cur.min) / (next.min - cur.min)) * 100)) : 100;
    return { idx, cur, next, pct, val };
  }

  function updateRankBadge(xpVal, prevXp = null) {
    const el = document.getElementById('ph-core-rank-pill');
    const info = getRankInfo(xpVal);
    if (el) {
      el.innerHTML = `${info.cur.icon} <span class="hidden md:inline">${info.cur.name}</span>`;
      el.title = info.next
        ? `Rang : ${info.cur.name} (${info.val} XP — encore ${info.next.min - info.val} XP pour ${info.next.name})`
        : `Rang maximal atteint : ${info.cur.name} (${info.val} XP) !`;
    }
    if (prevXp !== null && getRankInfo(prevXp).idx < info.idx) {
      launchMiniConfetti();
      showMotivationToast(`🎉 Nouveau rang débloqué : ${info.cur.icon} ${info.cur.name} !`, 'ok');
    }
  }

    function updateStreakUI() {
    const b = document.getElementById('ph-core-streak-badge');
    if (!b) return;
    if (currentStreak >= 2) {
      b.textContent = `🔥 ${currentStreak} de suite`;
      b.classList.add('show');
    } else {
      b.classList.remove('show');
    }
  }

  function formatMathForSpeech(raw) {
    return String(raw || '')
      .replace(/√\s*\(?([^\s),.;]+)\)?/g, ' racine carrée de $1 ')
      .replace(/²/g, ' au carré ')
      .replace(/³/g, ' au cube ')
      .replace(/×/g, ' fois ')
      .replace(/÷/g, ' divisé par ')
      .replace(/−/g, ' moins ')
      .replace(/≈/g, ' environ égal à ')
      .replace(/≠/g, ' différent de ')
      .replace(/≤/g, ' inférieur ou égal à ')
      .replace(/≥/g, ' supérieur ou égal à ')
      .replace(/=/g, ' égal ')
      .replace(/π/g, ' pi ')
      .replace(/°/g, ' degrés ')
      .replace(/%/g, ' pour cent ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function speakActiveExercise() {
    if (!('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      return;
    }
    const visibleSec = Array.from(document.querySelectorAll('main section')).find(s => !s.classList.contains('hidden'));
    if (!visibleSec) return;
    const cleaned = (visibleSec.innerText || '').replace(/🎲[^\n]*/g, '').replace(/Valider ✓/g, '');
    const raw = formatMathForSpeech(cleaned);
    if (!raw) return;
    const slowOn = localStorage.getItem(STORAGE_PREFIX + 'ttsSlow') === '1';
    const utter = new SpeechSynthesisUtterance(raw.slice(0, 460));
    utter.lang = 'fr-FR';
    utter.rate = slowOn ? 0.76 : 0.94;
    window.speechSynthesis.speak(utter);
  }


  /* ==================== BARRE D'AIDE UNIFIÉE & DIAGNOSTIC 12 EXERCISEURS (v234) ==================== */
  const EX_HELP_DB = {
    ex_arithmetique: {
      manip: 'carrelage',
      manipLbl: '💥 Carrelage PGCD & 🌳 Arbre',
      hints: [
        'Indice 1 — Critères rapides : pair (÷2), somme des chiffres (÷3 ou ÷9), finit par 0 ou 5 (÷5).',
        'Indice 2 — Décomposition en facteurs premiers : divise toujours par 2, puis 3, puis 5, puis 7… (1 n’est pas premier).',
        'Indice 3 — PGCD / Partage maximal : prends les facteurs premiers COMMUNS avec le plus petit exposant.'
      ]
    },
    ex_calcul_litteral: {
      manip: 'tiles',
      manipLbl: '🧱 Tuiles Algébriques & 🎈 Balance',
      hints: [
        'Indice 1 — Réduire : on regroupe uniquement les termes de la MÊME famille (les x² ensemble, les x ensemble, les nombres seuls ensemble).',
        'Indice 2 — Développer k(a + b) = k×a + k×b : distribue k à CHAQUE terme (attention aux signes − devant une parenthèse !).',
        'Indice 3 — Équation : applique la même opération inverse des deux côtés (+ ↔ −, × ↔ ÷) pour isoler x.'
      ]
    },
    ex_espace_volumes: {
      manip: 'patrons_3d',
      manipLbl: '📦 Patrons 3D & Transvasement ÷ 3',
      hints: [
        'Indice 1 — Solide droit (pavé, prisme, cylindre) : V = Aire de la base × hauteur.',
        'Indice 2 — Solide pointu (pyramide ou cône) : n’oublie JAMAIS le « ÷ 3 » → V = (Aire_base × h) ÷ 3 !',
        'Indice 3 — Conversions : 1 dm³ = 1 L • 1 m³ = 1 000 L • 1 cm³ = 1 mL.'
      ]
    },
    ex_fonctions_scratch_barres: {
      manip: 'prog_factory',
      manipLbl: '⚙️ Usine Prog. Calcul & 📈 Fonctions',
      hints: [
        'Indice 1 — Fonction : l’IMAGE f(x) se lit sur l’axe vertical (y), l’ANTÉCÉDENT se lit sur l’axe horizontal (x).',
        'Indice 2 — Scratch : « mettre x à 5 » remplace x par 5 ; « ajouter 5 à x » ajoute 5 à la valeur précédente.',
        'Indice 3 — Modèles en barres : compte le nombre TOTAL de parts égales avant de diviser !'
      ]
    },
    ex_fractions: {
      manip: 'frac_cutter',
      manipLbl: '🍕 Découpeuse de Fractions',
      hints: [
        'Indice 1 — Addition / Soustraction : mets OBLIGATOIREMENT au même dénominateur (on n’additionne jamais les dénominateurs !).',
        'Indice 2 — Multiplication : pas besoin de dénominateur commun → (num × num) / (dén × dén), puis simplifie.',
        'Indice 3 — Division : diviser par une fraction, c’est multiplier par son INVERSE (a/b ÷ c/d = a/b × d/c).'
      ]
    },
    ex_geometrie_plane: {
      manip: 'trans',
      manipLbl: '📐 Transformations v2 & 🧩 Triangles',
      hints: [
        'Indice 1 — Transformations : la symétrie axiale plie le long d’une droite, la symétrie centrale fait un demi-tour (180°), la translation fait glisser.',
        'Indice 2 — Triangles égaux : 3 cas valides (CCC, CAC, ACA). Attention : 3 angles égaux (AAA) ne suffisent PAS !',
        'Indice 3 — Cercle circonscrit : si un côté du triangle est un diamètre du cercle, alors le triangle est RECTANGLE.'
      ]
    },
    ex_proportionnalite: {
      manip: 'propgraph',
      manipLbl: '⚖️ Proportionnalité & 🚗 Vitesse',
      hints: [
        'Indice 1 — Produit en croix : multiplie les deux nombres de la diagonale complète, puis divise par le 3e nombre.',
        'Indice 2 — Pourcentages : +t % → × (1 + t/100) ; −t % → × (1 − t/100).',
        'Indice 3 — Vitesse & Durées : v = d ÷ t. Attention : 1 h 30 min = 1,5 h (30 min = 0,5 h, et non 0,3 h !).'
      ]
    },
    ex_puissances: {
      manip: 'scale_pow10',
      manipLbl: '🔭 Échelle 10⁻⁹→10⁺⁹ & 📏 Glisse',
      hints: [
        'Indice 1 — Formules : 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ • 10ᵃ ÷ 10ᵇ = 10ᵃ⁻ᵇ • (10ᵃ)ᵇ = 10ᵃ×ᵇ • 10⁰ = 1.',
        'Indice 2 — Exposant négatif : 10⁻³ = 0,001 est POSITIF (> 0), jamais négatif !',
        'Indice 3 — Écriture scientifique : a × 10ⁿ avec 1 ≤ a < 10 (un seul chiffre non nul avant la virgule).'
      ]
    },
    ex_pythagore: {
      manip: 'pythagore',
      manipLbl: '📐 Pythagore par les Aires',
      hints: [
        'Indice 1 — Repère d’abord l’HYPOTÉNUSE (le plus grand côté en face de l’angle droit) : elle s’écrit seule d’un côté du « = ».',
        'Indice 2 — Chercher l’hypoténuse → ADDITION des carrés ; chercher un côté de l’angle droit → SOUSTRACTION des carrés.',
        'Indice 3 — N’oublie jamais la RACINE CARRÉE (√) à la toute dernière étape !'
      ]
    },
    ex_relatifs_prog: {
      manip: 'tokens',
      manipLbl: '🔴🟢 Atelier Relatifs (4 modes)',
      hints: [
        'Indice 1 — Addition : pense aux gains (+) et pertes (−) — jamais de « moins par moins = plus » en addition !',
        'Indice 2 — Soustraction : soustraire un nombre revient à ajouter son opposé (ex : 5 − (−3) = 5 + 3 = 8).',
        'Indice 3 — Multiplication / Division : même signe → (+) ; signes contraires → (−). Attention : (−3)² = +9 mais −3² = −9.'
      ]
    },
    ex_stats_probas: {
      manip: 'medetendue',
      manipLbl: '📊 Médiane & 🎲 Probas',
      hints: [
        'Indice 1 — Médiane : range TOUJOURS les valeurs dans l’ordre croissant avant de prendre la valeur centrale !',
        'Indice 2 — Étendue = Max − Min • Moyenne = Somme des valeurs ÷ Effectif total.',
        'Indice 3 — Probabilité : toujours comprise entre 0 et 1 (favorables ÷ total) ; contraire = 1 − p(A).'
      ]
    },
    ex_thales_cosinus: {
      manip: 'trigocercle',
      manipLbl: '⭕ Cercle Cosinus & 🔺 Thalès',
      hints: [
        'Indice 1 — Thalès : vérifie les parallèles (//), puis écris toujours Petit triangle ÷ Grand triangle depuis le sommet commun.',
        'Indice 2 — Cosinus : cos(â) = Côté adjacent ÷ Hypoténuse (vérifie le mode Degrés D sur ta calculatrice !).',
        'Indice 3 — Chercher un angle avec le cosinus : utilise Arccos (cos⁻¹).'
      ]
    }
  };

  let exHintLevel = 0;

  function getActiveExHelpMeta() {
    const id = sessionDiag.exStorageId || '';
    return EX_HELP_DB[id] || {
      manip: 'home',
      manipLbl: '🧱 31 Manipulateurs Visuels',
      hints: [
        'Indice 1 — Relis calmement la consigne et repère les données utiles.',
        'Indice 2 — Vérifie les signes, les unités et les priorités opératoires.',
        'Indice 3 — Utilise l’ardoise ✏️ Brouillon pour poser tes étapes intermédiaires.'
      ]
    };
  }

  function showExGraduatedHint() {
    const meta = getActiveExHelpMeta();
    const msg = meta.hints[exHintLevel % meta.hints.length];
    exHintLevel++;
    showMotivationToast(`💡 ${msg}`, 'enc');
  }

  function injectExDiagnosticOnError(fbEl) {
    if (!fbEl || fbEl.querySelector('.ph-ex-diag-box')) return;
    const meta = getActiveExHelpMeta();
    const id = sessionDiag.exStorageId || '';
    const diagTags = {
      ex_fractions: { tag: 'Piège fractions (dénominateur/inverse)', msg: 'Vérifie si tu devais mettre au même dénominateur (+/−) ou multiplier par l’inverse (÷).' },
      ex_relatifs_prog: { tag: 'Erreur de signe sur les relatifs', msg: 'Distinguons bien Addition (gains/pertes) et Multiplication (règle des signes).' },
      ex_pythagore: { tag: 'Piège Pythagore (+/− ou √)', msg: 'Vérifie l’hypoténuse (addition vs soustraction) et pense à prendre la racine carrée √.' },
      ex_puissances: { tag: 'Piège puissances / exposants', msg: 'En produit on additionne les exposants ; un exposant négatif donne un petit nombre positif.' },
      ex_calcul_litteral: { tag: 'Piège familles / distributivité / équation', msg: 'Ne mélange pas les x et les nombres seuls, et applique la même opération des deux côtés.' },
      ex_espace_volumes: { tag: 'Piège volume (÷ 3 ou conversion)', msg: 'Pour une pyramide ou un cône, divise par 3 ! Rappel : 1 dm³ = 1 L.' },
      ex_thales_cosinus: { tag: 'Piège Thalès / Cosinus', msg: 'Thalès : Petit ÷ Grand. Cosinus : Adjacent ÷ Hypoténuse (mode Degrés).' },
      ex_proportionnalite: { tag: 'Piège proportionnalité / durées / %', msg: 'Vérifie la diagonale du produit en croix ou la conversion des minutes (30 min = 0,5 h).' }
    };
    const d = diagTags[id];
    if (d) {
      try {
        const counts = JSON.parse(localStorage.getItem('ph_maths4e_diag_counts_v1') || '{}') || {};
        counts[d.tag] = (Number(counts[d.tag]) || 0) + 1;
        localStorage.setItem('ph_maths4e_diag_counts_v1', JSON.stringify(counts));
      } catch (e) {}
      const box = document.createElement('div');
      box.className = 'ph-ex-diag-box mt-2 pt-2 border-t border-rose-400/35 text-xs flex flex-wrap items-center justify-between gap-2';
      box.innerHTML = `<span><strong>🔎 Coup de pouce :</strong> ${d.msg}</span>
        <a href="../eleves.html?manip=${encodeURIComponent(meta.manip)}" target="_blank" rel="noopener" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold no-underline">🛠️ ${meta.manipLbl}</a>`;
      fbEl.appendChild(box);
    }
  }

  function recordDiagAttempt(isOk) {
    const topic = getActiveTopicLabel();
    if (!sessionDiag.byTopic[topic]) sessionDiag.byTopic[topic] = { ok: 0, err: 0 };
    if (isOk) {
      sessionDiag.okCount++;
      sessionDiag.byTopic[topic].ok++;
      currentStreak++;
      updateStreakUI();
      if (currentStreak === 3 || currentStreak === 5 || currentStreak === 10) {
        launchMiniConfetti();
        showMotivationToast(`🔥 ${currentStreak} réussites d'affilée ! Super série !`, 'ok');
      } else if (currentStreak === 1 && sessionDiag.okCount === 1) {
        showMotivationToast('✨ Première réussite ! Continue comme ça !', 'ok');
      }
    } else {
      sessionDiag.errCount++;
      sessionDiag.byTopic[topic].err++;
      if (currentStreak >= 2) {
        showMotivationToast('💪 Pas grave, lis bien l’indice et réessaie !', 'enc');
      }
      currentStreak = 0;
      updateStreakUI();
    }
    updateBilanBtnBadge();
    updateGoalBarUI();
    try {
      const totNow = sessionDiag.okCount + sessionDiag.errCount;
      if (totNow > 0 && totNow % 5 === 0 && window.PH_CLOUD && window.PH_CLOUD.getStudentCode && window.PH_CLOUD.getStudentCode()) {
        const pctNow = Math.round((sessionDiag.okCount / totNow) * 100);
        sessionDiag._lastCloudLoggedTot = totNow;
        window.PH_CLOUD.logActivity('EXERCICEUR', sessionDiag.exStorageId || 'ex_maths', sessionDiag.okCount, totNow, pctNow, []);
      }
    } catch (e) {}
  }


  function injectExGeoCorrSvg(fbEl) {
    if (!fbEl || fbEl.querySelector('.ph-geo-corr-svg')) return;
    if (typeof window.renderPythThalesCorrectionSvgHtml !== 'function') return;
    const sec = fbEl.closest('section') || document.querySelector('main section:not(.hidden)');
    if (!sec) return;
    const clone = sec.cloneNode(true);
    clone.querySelectorAll('[id$="-feedback"], button, input, select, script, style, svg').forEach(n => n.remove());
    const qText = (clone.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 600);
    const fbText = (fbEl.textContent || '').replace(/\s+/g, ' ').trim();
    const metaHint = `${sessionDiag.exStorageId || ''} ${getActiveTopicLabel()}`;
    const html = window.renderPythThalesCorrectionSvgHtml(qText, fbText, '', metaHint, { compact: true });
    if (!html) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = html;
    if (wrap.firstElementChild) fbEl.appendChild(wrap.firstElementChild);
  }

  function initDiagObserver() {
    const fbNodes = document.querySelectorAll('[id$="-feedback"]');
    if (!fbNodes.length || typeof MutationObserver === 'undefined') return;
    const obs = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        const el = m.target;
        if (!el || el.classList.contains('hidden')) return;
        const isOk = el.classList.contains('bg-emerald-950/70') || el.classList.contains('border-emerald-500/50');
        const isErr = el.classList.contains('bg-rose-950/70') || el.classList.contains('border-rose-500/50');
        if (!isOk && !isErr) return;
        const sig = `${el.id}|${isOk ? '1' : '0'}|${(el.textContent || '').slice(0, 50)}`;
        if (sig === sessionDiag.lastFbSig) return;
        sessionDiag.lastFbSig = sig;
        recordDiagAttempt(isOk);
        if (isErr) injectExDiagnosticOnError(el);
        injectExGeoCorrSvg(el);
        if (typeof window.phAnnounce === 'function') window.phAnnounce((isOk ? 'Bonne réponse : ' : 'À revoir : ') + (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140));
      });
    });
    fbNodes.forEach(n => obs.observe(n, { attributes: true, attributeFilter: ['class'], childList: true }));
  }

  function computeValidationChecksum(exCode, okCount, pct, dateKey) {
    const raw = `PH4E|${exCode}|${okCount}|${pct}|${dateKey}|HERMANN`;
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36).toUpperCase().slice(0, 4).padStart(4, '0');
  }

  function buildValidationCode() {
    const tot = sessionDiag.okCount + sessionDiag.errCount;
    const pct = tot > 0 ? Math.round((sessionDiag.okCount / tot) * 100) : 0;
    const now = new Date();
    const dKey = `${String(now.getDate()).padStart(2, '0')}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const chk = computeValidationChecksum(sessionDiag.exCode, sessionDiag.okCount, pct, dKey);
    return `PH-${sessionDiag.exCode}-${sessionDiag.okCount}R-${pct}-${dKey}-${chk}`;
  }

  function computeResumeChecksum(exCode, xpVal, bestVal, okVal, errVal) {
    const raw = `REP4E|${exCode}|${xpVal}|${bestVal}|${okVal}|${errVal}|HERMANN`;
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36).toUpperCase().slice(0, 4).padStart(4, '0');
  }

  function buildResumeCode() {
    const st = loadStats(sessionDiag.exStorageId || 'ex_maths');
    const xpEl = document.getElementById('xp-counter');
    const domXp = xpEl ? (parseInt(xpEl.textContent, 10) || 0) : 0;
    const xpVal = Math.max(st.xp || 0, domXp);
    const bestVal = st.bestScore || 0;
    const chk = computeResumeChecksum(sessionDiag.exCode, xpVal, bestVal, sessionDiag.okCount, sessionDiag.errCount);
    return `REP-${sessionDiag.exCode}-${xpVal}-${bestVal}-${sessionDiag.okCount}-${sessionDiag.errCount}-${chk}`;
  }

  function restoreResumeCode(rawCode) {
    const clean = String(rawCode || '').trim().toUpperCase().replace(/\s+/g, '');
    const m = clean.match(/^REP-([A-Z0-9]{2,4})-(\d+)-(\d+)-(\d+)-(\d+)-([A-Z0-9]{4})$/);
    if (!m) return { ok: false, msg: 'Format invalide. Exemple attendu : REP-PYT-45-120-5-1-XXXX' };
    const [, codeEx, xpStr, bestStr, okStr, errStr, chk] = m;
    if (codeEx !== sessionDiag.exCode) {
      return { ok: false, msg: `Ce code appartient à un autre exerciseur (${codeEx}) et non à celui-ci (${sessionDiag.exCode}).` };
    }
    const xpVal = parseInt(xpStr, 10);
    const bestVal = parseInt(bestStr, 10);
    const okVal = parseInt(okStr, 10);
    const errVal = parseInt(errStr, 10);
    const expected = computeResumeChecksum(codeEx, xpVal, bestVal, okVal, errVal);
    if (chk !== expected) {
      return { ok: false, msg: 'Code de reprise invalide ou modifié (vérifie chaque caractère).' };
    }
    saveStats(sessionDiag.exStorageId || 'ex_maths', { xp: xpVal, bestScore: bestVal });
    sessionDiag.okCount = okVal;
    sessionDiag.errCount = errVal;
    const xpEl = document.getElementById('xp-counter');
    if (xpEl) xpEl.textContent = xpVal;
    const bestEl = document.getElementById('chrono-best-score');
    if (bestEl) bestEl.textContent = `${bestVal} pts`;
    updateBilanBtnBadge();
    return { ok: true, msg: `✅ Parcours restauré : ${xpVal} XP, record ${bestVal} pts, ${okVal} réussite(s) !` };
  }

  function updateBilanBtnBadge() {
    const btn = document.getElementById('ph-core-bilan-btn');
    if (!btn) return;
    const tot = sessionDiag.okCount + sessionDiag.errCount;
    btn.innerHTML = tot > 0 ? `🏅 <span>Bilan (${sessionDiag.okCount}/${tot})</span>` : `🏅 <span>Bilan &amp; Code</span>`;
  }

  function injectBilanUI() {
    detectExMeta();
    const header = document.querySelector('header');
    if (header && !document.getElementById('ph-core-bilan-btn')) {
      const rightGroup = header.querySelector('.flex.items-center.gap-1\\.5') || header.lastElementChild;
      if (rightGroup) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'ph-core-bilan-btn';
        btn.className = 'bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/50 text-emerald-100 px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition';
        btn.title = 'Voir mon bilan diagnostique et mon code de validation';
        btn.innerHTML = '🏅 <span>Bilan &amp; Code</span>';
        btn.onclick = openBilanModal;
        rightGroup.insertBefore(btn, rightGroup.firstChild);

        if ('speechSynthesis' in window && !document.getElementById('ph-core-tts-btn')) {
          const ttsBtn = document.createElement('button');
          ttsBtn.type = 'button';
          ttsBtn.id = 'ph-core-tts-btn';
          ttsBtn.className = 'bg-sky-600/25 hover:bg-sky-600/40 border border-sky-400/50 text-sky-100 px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition';
          ttsBtn.title = 'Écouter la consigne à voix haute (cliquer à nouveau pour arrêter)';
          ttsBtn.innerHTML = '🔊 <span class="hidden sm:inline">Écouter</span>';
          ttsBtn.onclick = speakActiveExercise;
          rightGroup.insertBefore(ttsBtn, btn);
        }

        if ('speechSynthesis' in window && !document.getElementById('ph-core-tts-slow')) {
          const slowBtn = document.createElement('button');
          slowBtn.type = 'button';
          slowBtn.id = 'ph-core-tts-slow';
          const isSlow = localStorage.getItem(STORAGE_PREFIX + 'ttsSlow') === '1';
          slowBtn.className = 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 px-2 py-1.5 rounded-xl text-xs font-bold transition';
          slowBtn.title = 'Basculer la vitesse de lecture vocale (Normal / Lent 0,8×)';
          slowBtn.textContent = isSlow ? '🐢 0,8×' : '🐇 1×';
          slowBtn.onclick = () => {
            const next = localStorage.getItem(STORAGE_PREFIX + 'ttsSlow') !== '1';
            try { localStorage.setItem(STORAGE_PREFIX + 'ttsSlow', next ? '1' : '0'); } catch (e) {}
            slowBtn.textContent = next ? '🐢 0,8×' : '🐇 1×';
            showMotivationToast(next ? '🐢 Lecture lente activée (0,8×)' : '🐇 Lecture normale activée', 'enc');
          };
          rightGroup.insertBefore(slowBtn, btn);
        }

        if (!document.getElementById('ph-core-scratch-btn')) {
          const scBtn = document.createElement('button');
          scBtn.type = 'button';
          scBtn.id = 'ph-core-scratch-btn';
          scBtn.className = 'bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition';
          scBtn.title = 'Ouvrir une ardoise brouillon tactile pour poser tes calculs';
          scBtn.innerHTML = '✏️ <span class="hidden md:inline">Brouillon</span>';
          scBtn.onclick = toggleScratchpad;
          rightGroup.insertBefore(scBtn, btn);
        }

        if (!document.getElementById('ph-core-hint-btn')) {
          const hBtn = document.createElement('button');
          hBtn.type = 'button';
          hBtn.id = 'ph-core-hint-btn';
          hBtn.className = 'bg-violet-600/25 hover:bg-violet-600/40 border border-violet-400/50 text-violet-100 px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition';
          hBtn.title = 'Afficher un indice méthodologique gradué (1 → 3) pour ce chapitre';
          hBtn.innerHTML = '💡 <span class="hidden sm:inline">Indice</span>';
          hBtn.onclick = showExGraduatedHint;
          rightGroup.insertBefore(hBtn, btn);
        }

        if (!document.getElementById('ph-core-manip-btn')) {
          const metaH = getActiveExHelpMeta();
          const mLink = document.createElement('a');
          mLink.id = 'ph-core-manip-btn';
          mLink.href = '../eleves.html?manip=' + encodeURIComponent(metaH.manip);
          mLink.target = '_blank';
          mLink.rel = 'noopener';
          mLink.className = 'bg-teal-600/25 hover:bg-teal-600/40 border border-teal-400/50 text-teal-100 px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition no-underline';
          mLink.title = 'Ouvrir le Manipulateur Visuel de ce chapitre (' + metaH.manipLbl + ')';
          mLink.innerHTML = '🧱 <span class="hidden md:inline">Manip</span>';
          rightGroup.insertBefore(mLink, btn);
        }

        if (!document.getElementById('ph-core-rules-btn')) {
          const rBtn = document.createElement('button');
          rBtn.type = 'button';
          rBtn.id = 'ph-core-rules-btn';
          rBtn.className = 'bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/50 text-indigo-200 px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition';
          rBtn.title = 'Règles d’or 4e (Signes, Pythagore, Touches Casio/TI)';
          rBtn.innerHTML = '💡 <span class="hidden md:inline">Règles</span>';
          rBtn.onclick = openGoldenRulesModal;
          rightGroup.insertBefore(rBtn, btn);
        }

        if (!document.getElementById('ph-core-streak-badge')) {
          const sb = document.createElement('span');
          sb.id = 'ph-core-streak-badge';
          sb.className = 'ph-streak-badge';
          rightGroup.insertBefore(sb, rightGroup.firstChild);
        }
        if (!document.getElementById('ph-core-rank-pill')) {
          const rp = document.createElement('span');
          rp.id = 'ph-core-rank-pill';
          rp.className = 'ph-rank-pill';
          rightGroup.insertBefore(rp, rightGroup.firstChild);
          const initSt = loadStats(sessionDiag.exStorageId || 'ex_maths');
          updateRankBadge(initSt.xp || 0);
        }
      }
    }

    if (!document.getElementById('ph-bilan-modal')) {
      const modal = document.createElement('div');
      modal.id = 'ph-bilan-modal';
      modal.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(15,23,42,0.75); backdrop-filter:blur(4px); z-index:9999; align-items:center; justify-content:center; padding:16px;';
      modal.innerHTML = `
        <div style="background:#ffffff; color:#0f172a; width:100%; max-width:560px; max-height:90vh; overflow-y:auto; border-radius:18px; box-shadow:0 20px 50px rgba(15,23,42,0.35); border:2px solid #cbd5e1; font-family:inherit;">
          <div style="background:linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%); color:#fff; padding:14px 18px; display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:1rem;">🏅 Bilan de séance &amp; Code de validation</strong>
            <button type="button" id="ph-bilan-close" style="background:rgba(255,255,255,0.18); border:none; color:#fff; width:30px; height:30px; border-radius:8px; cursor:pointer; font-weight:800;">✕</button>
          </div>
          <div id="ph-bilan-body" style="padding:18px; display:flex; flex-direction:column; gap:14px;"></div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => { if (e.target === modal) closeBilanModal(); });
      document.getElementById('ph-bilan-close').onclick = closeBilanModal;
    }
    initDiagObserver();
  }

  function closeBilanModal() {
    const m = document.getElementById('ph-bilan-modal');
    if (m) m.style.display = 'none';
  }

  function openBilanModal() {
    const m = document.getElementById('ph-bilan-modal');
    const body = document.getElementById('ph-bilan-body');
    if (!m || !body) return;
    const savedName = localStorage.getItem(STUDENT_NAME_KEY) || '';
    const tot = sessionDiag.okCount + sessionDiag.errCount;
    const pct = tot > 0 ? Math.round((sessionDiag.okCount / tot) * 100) : 0;
    const mins = Math.max(1, Math.round((Date.now() - sessionDiag.startedAt) / 60000));
    const code = buildValidationCode();

    const topics = Object.entries(sessionDiag.byTopic);
    let diagHtml = '';
    if (topics.length === 0) {
      diagHtml = `<div style="font-size:0.86rem; color:#475569; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:10px 12px;">Fais quelques questions dans l'exerciseur pour obtenir ton diagnostic détaillé !</div>`;
    } else {
      const sorted = [...topics].sort((a, b) => {
        const ra = a[1].ok / Math.max(1, a[1].ok + a[1].err);
        const rb = b[1].ok / Math.max(1, b[1].ok + b[1].err);
        return rb - ra;
      });
      const best = sorted[0];
      const worst = sorted[sorted.length - 1];
      const bestPct = Math.round((best[1].ok / Math.max(1, best[1].ok + best[1].err)) * 100);
      const worstPct = Math.round((worst[1].ok / Math.max(1, worst[1].ok + worst[1].err)) * 100);
      diagHtml = `
        <div style="display:flex; flex-direction:column; gap:6px; font-size:0.86rem;">
          <div style="background:#f0fdf4; border:1.5px solid #86efac; color:#14532d; border-radius:10px; padding:9px 12px; font-weight:700;">
            💪 Point fort : <strong>${best[0]}</strong> (${best[1].ok}/${best[1].ok + best[1].err} • ${bestPct} %)
          </div>
          ${worst[1].err > 0 ? `
          <div style="background:#fef2f2; border:1.5px solid #fca5a5; color:#991b1b; border-radius:10px; padding:9px 12px; font-weight:700;">
            🎯 À retravailler : <strong>${worst[0]}</strong> (${worst[1].err} erreur${worst[1].err > 1 ? 's' : ''} • ${worstPct} % de réussite)
          </div>` : ''}
        </div>`;
    }

    body.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <label for="ph-bilan-name" style="font-size:0.82rem; font-weight:800; color:#475569;">Prénom / Classe :</label>
        <input type="text" id="ph-bilan-name" value="${savedName.replace(/"/g, '&quot;')}" placeholder="Ex : Inès (4e A)" style="flex:1; min-width:160px; padding:7px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:700; font-size:0.9rem;">
      </div>

      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; text-align:center;">
        <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:10px; padding:10px 6px;">
          <div style="font-size:0.7rem; font-weight:800; color:#15803d; text-transform:uppercase;">Réussites</div>
          <div style="font-size:1.35rem; font-weight:900; color:#166534;">${sessionDiag.okCount}</div>
        </div>
        <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:10px; padding:10px 6px;">
          <div style="font-size:0.7rem; font-weight:800; color:#b91c1c; text-transform:uppercase;">Erreurs</div>
          <div style="font-size:1.35rem; font-weight:900; color:#991b1b;">${sessionDiag.errCount}</div>
        </div>
        <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:10px; padding:10px 6px;">
          <div style="font-size:0.7rem; font-weight:800; color:#4338ca; text-transform:uppercase;">Taux</div>
          <div style="font-size:1.35rem; font-weight:900; color:#312e81;">${pct} %</div>
        </div>
        <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-radius:10px; padding:10px 6px;">
          <div style="font-size:0.7rem; font-weight:800; color:#b45309; text-transform:uppercase;">Durée</div>
          <div style="font-size:1.35rem; font-weight:900; color:#92400e;">${mins} min</div>
        </div>
      </div>

      ${(() => {
        const st = loadStats(sessionDiag.exStorageId || 'ex_maths');
        const xpEl = document.getElementById('xp-counter');
        const curXp = Math.max(st.xp || 0, xpEl ? (parseInt(xpEl.textContent, 10) || 0) : 0);
        const ri = getRankInfo(curXp);
        return `<div style="background:#f8fafc; border:1.5px solid #c7d2fe; border-radius:12px; padding:10px 14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.84rem; font-weight:800; color:#312e81; margin-bottom:6px;">
            <span>${ri.cur.icon} Rang actuel : ${ri.cur.name} (${ri.val} XP)</span>
            <span style="font-size:0.76rem; color:#4f46e5;">${ri.next ? `Prochain : ${ri.next.icon} ${ri.next.name} (${ri.next.min} XP)` : '👑 Rang max !'}</span>
          </div>
          <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
            <div style="height:100%; width:${ri.pct}%; background:linear-gradient(90deg,#4f46e5,#16a34a); border-radius:999px;"></div>
          </div>
        </div>`;
      })()}

      ${diagHtml}

      ${(() => {
        const isLocked = missionCfg.lock && !isMissionAchieved();
        if (isLocked) {
          const remOk = Math.max(0, missionCfg.goal - sessionDiag.okCount);
          const pctNeed = missionCfg.minpct > 0 && pct < missionCfg.minpct;
          return `<div style="background:#fffbeb; border:2px solid #f59e0b; border-radius:12px; padding:14px; text-align:center;">
            <div style="font-size:0.84rem; font-weight:900; color:#92400e; margin-bottom:5px;">🔒 Code Pronote verrouillé jusqu'à la fin de la mission</div>
            <div style="font-size:0.86rem; font-weight:700; color:#78350f; line-height:1.45;">
              ${remOk > 0 ? `• Encore <strong>${remOk} réussite${remOk > 1 ? 's' : ''}</strong> à valider (${sessionDiag.okCount} / ${missionCfg.goal}).<br>` : `• ✅ Nombre de réussites atteint (${sessionDiag.okCount} / ${missionCfg.goal}).<br>`}
              ${pctNeed ? `• Atteins au moins <strong>${missionCfg.minpct} %</strong> de réussite (actuellement ${pct} %).` : ''}
            </div>
            <div style="font-size:0.78rem; color:#92400e; margin-top:6px;">Continue encore un peu : ton code se débloquera automatiquement dès l'objectif atteint !</div>
          </div>`;
        }
        return `<div style="background:linear-gradient(135deg,#eef2ff 0%,#f0fdf4 100%); border:2px solid #6366f1; border-radius:12px; padding:14px; text-align:center;">
          <div style="font-size:0.76rem; font-weight:800; text-transform:uppercase; color:#4338ca; margin-bottom:4px;">${missionCfg.isMission ? '🏆 Mission réussie ! ' : ''}🔐 Code de validation à recopier / envoyer sur Pronote</div>
          <div id="ph-bilan-code-val" style="font-family:monospace; font-size:1.35rem; font-weight:900; letter-spacing:1.2px; color:#0f172a; background:#ffffff; border:1.5px dashed #6366f1; border-radius:8px; padding:8px 12px; display:inline-block;">${code}</div>
        </div>`;
      })()}

      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px 14px; display:flex; flex-direction:column; gap:8px;">
        <div style="font-size:0.76rem; font-weight:800; text-transform:uppercase; color:#0f766e;">🔄 Code de reprise de parcours (changer d'appareil sans compte)</div>
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <code id="ph-resume-code-val" style="font-family:monospace; font-size:0.95rem; font-weight:900; color:#0f172a; background:#ffffff; border:1px dashed #0d9488; padding:5px 10px; border-radius:7px;">${buildResumeCode()}</code>
          <button type="button" id="ph-resume-copy-btn" style="background:#0d9488; color:#fff; border:none; border-radius:8px; padding:6px 11px; font-weight:800; font-size:0.78rem; cursor:pointer;">📋 Copier code reprise</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:2px;">
          <input type="text" id="ph-resume-input" placeholder="Coller un code REP-..." style="flex:1; min-width:160px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-family:monospace; font-weight:800; font-size:0.84rem; text-transform:uppercase;">
          <button type="button" id="ph-resume-apply-btn" style="background:#0284c7; color:#fff; border:none; border-radius:8px; padding:6px 12px; font-weight:800; font-size:0.8rem; cursor:pointer;">↺ Restaurer</button>
        </div>
        <div id="ph-resume-msg" style="font-size:0.8rem; font-weight:700; min-height:1em;"></div>
        <div style="font-size:0.74rem; color:#475569; border-top:1px solid #e2e8f0; padding-top:6px;">
          🔒 <strong>RGPD :</strong> aucun compte ni donnée personnelle collectée — ton parcours est stocké uniquement dans ce navigateur (ou transféré manuellement via ce code).
        </div>
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
        ${missionCfg.lock && !isMissionAchieved()
          ? `<button type="button" id="ph-bilan-copy-btn" disabled style="background:#cbd5e1; color:#475569; border:none; border-radius:9px; padding:9px 14px; font-weight:800; font-size:0.84rem; cursor:not-allowed;">🔒 Termine ta mission pour copier le code</button>`
          : `<button type="button" id="ph-bilan-copy-btn" style="background:#4f46e5; color:#fff; border:none; border-radius:9px; padding:9px 14px; font-weight:800; font-size:0.86rem; cursor:pointer;">📋 Copier mon bilan (Pronote)</button>`}
        <button type="button" id="ph-bilan-ok-btn" style="background:#e2e8f0; color:#0f172a; border:none; border-radius:9px; padding:9px 14px; font-weight:800; font-size:0.86rem; cursor:pointer;">Fermer</button>
      </div>`;

    const nameIn = document.getElementById('ph-bilan-name');
    nameIn.addEventListener('input', () => {
      try { localStorage.setItem(STUDENT_NAME_KEY, nameIn.value.trim()); } catch (e) {}
    });
    document.getElementById('ph-bilan-ok-btn').onclick = closeBilanModal;
    document.getElementById('ph-bilan-copy-btn').onclick = () => {
      const stu = nameIn.value.trim() || 'Élève';
      const txt = `🏅 Bilan Maths 4e — ${sessionDiag.exTitle}\n👤 Élève : ${stu}\n✅ Réussites : ${sessionDiag.okCount}/${tot} (${pct} %) • ⏱️ ${mins} min\n🔐 Code de validation : ${code}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(() => {});
      }
      const btn = document.getElementById('ph-bilan-copy-btn');
      btn.textContent = '✓ Bilan copié !';
      btn.style.background = '#16a34a';
      setTimeout(() => { btn.textContent = '📋 Copier mon bilan (Pronote)'; btn.style.background = '#4f46e5'; }, 2200);
    };
    const rCopyBtn = document.getElementById('ph-resume-copy-btn');
    if (rCopyBtn) {
      rCopyBtn.onclick = () => {
        const rc = document.getElementById('ph-resume-code-val').textContent.trim();
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(rc).catch(() => {});
        rCopyBtn.textContent = '✓ Copié !';
        setTimeout(() => { rCopyBtn.textContent = '📋 Copier code reprise'; }, 2000);
      };
    }
    const rApplyBtn = document.getElementById('ph-resume-apply-btn');
    if (rApplyBtn) {
      rApplyBtn.onclick = () => {
        const inp = document.getElementById('ph-resume-input');
        const msgEl = document.getElementById('ph-resume-msg');
        const res = restoreResumeCode(inp ? inp.value : '');
        if (msgEl) {
          msgEl.style.color = res.ok ? '#15803d' : '#b91c1c';
          msgEl.textContent = res.msg;
        }
        if (res.ok) setTimeout(() => openBilanModal(), 900);
      };
    }
    m.style.display = 'flex';
  }

  /* -------------------- MODE MISSION PRONOTE (v120 : ?tab=&lfn=&lvl=&goal=&minpct=&lock=&msg=) -------------------- */
  const missionCfg = (() => {
    const p = new URLSearchParams(window.location.search);
    const tab = (p.get('tab') || '').trim();
    const lfn = (p.get('lfn') || '').trim();
    const lvl = (p.get('lvl') || '').trim();
    const rawGoal = parseInt(p.get('goal') || '', 10);
    const goal = (!isNaN(rawGoal) && rawGoal >= 1) ? Math.min(30, rawGoal) : 5;
    const rawMinPct = parseInt(p.get('minpct') || '', 10);
    const minpct = (!isNaN(rawMinPct) && rawMinPct > 0) ? Math.min(100, rawMinPct) : 0;
    const lock = p.get('lock') === '1' || p.get('lock') === 'true';
    const msg = (p.get('msg') || '').trim().slice(0, 70);
    const isMission = Boolean(tab || !isNaN(rawGoal) || minpct > 0 || lock || msg);
    return { isMission, tab, lfn, lvl, goal, minpct, lock, msg };
  })();

  function getSessionPct() {
    const tot = sessionDiag.okCount + sessionDiag.errCount;
    return tot > 0 ? Math.round((sessionDiag.okCount / tot) * 100) : 0;
  }

  function isMissionAchieved() {
    const ok = sessionDiag.okCount >= missionCfg.goal;
    const pctOk = missionCfg.minpct === 0 || getSessionPct() >= missionCfg.minpct;
    return ok && pctOk;
  }

  function applyMissionFromUrl() {
    if (!missionCfg.isMission) return;
    const ALLOWED_LEVEL_FNS = new Set([
      'setRedLevel', 'setDevLevel', 'setFactLevel', 'setEqLevel',
      'setPatMode', 'setRappelMode', 'setStepDifficulty', 'setThreeTermsMode',
      'setChronoLevel', 'setCasMode', 'setPctMode', 'setVitMode', 'setEchMode',
      'setCalcLevel', 'setP10Mode', 'setSciMode', 'setHypMode', 'setCoteMode',
      'setRacMode', 'setDifficulty', 'setCosMode'
    ]);
    const FRAC_CAT_MAP = {
      rappels: 'rappels', visuel: 'rappels',
      pasapas: 'calculs4e', troistermes: 'calculs4e', atrous: 'calculs4e',
      problemes: 'problemes', erreur: 'problemes',
      pyramide: 'defis', chrono: 'defis', duel: 'defis'
    };

    // Attend la fin de initApp() avant d'activer l'onglet et le niveau ciblés
    setTimeout(() => {
      try {
        if (missionCfg.tab) {
          if (typeof window.selectCategory === 'function' && FRAC_CAT_MAP[missionCfg.tab]) {
            window.selectCategory(FRAC_CAT_MAP[missionCfg.tab]);
          }
          if (typeof window.switchTab === 'function') {
            window.switchTab(missionCfg.tab);
          }
        }
        if (missionCfg.lfn && missionCfg.lvl !== '' && ALLOWED_LEVEL_FNS.has(missionCfg.lfn) && typeof window[missionCfg.lfn] === 'function') {
          const arg = /^-?\d+$/.test(missionCfg.lvl) ? Number(missionCfg.lvl) : missionCfg.lvl;
          window[missionCfg.lfn](arg);
        }
      } catch (e) {}
      const extra = missionCfg.minpct > 0 ? ` (≥ ${missionCfg.minpct} %)` : '';
      showMotivationToast(`🎯 Mission activée : ${missionCfg.goal} réussites${extra} !`, 'info');
    }, 80);
  }

  /* -------------------- OBJECTIF SÉANCE / MISSION PRONOTE -------------------- */
  let goalCelebrated = false;
  function injectGoalBar() {
    if (document.getElementById('ph-core-goal-bar')) return;
    const nav = document.querySelector('#app-shell > nav');
    if (!nav || !nav.parentNode) return;
    const bar = document.createElement('div');
    bar.id = 'ph-core-goal-bar';
    bar.className = 'ph-goal-bar';
    if (missionCfg.isMission) {
      bar.style.background = 'linear-gradient(90deg, rgba(49,46,129,0.92), rgba(15,23,42,0.94))';
      bar.style.borderBottom = '1.5px solid rgba(129,140,248,0.55)';
    }
    const g = missionCfg.goal;
    const progressViz = g <= 10
      ? `<div class="ph-goal-dots" id="ph-goal-dots">${Array.from({ length: g }, (_, idx) => `<span class="ph-goal-dot" data-gdot="${idx + 1}">✓</span>`).join('')}</div>`
      : `<div style="width:128px; height:10px; background:rgba(30,41,59,0.9); border:1px solid #475569; border-radius:999px; overflow:hidden;"><div id="ph-goal-fill" style="height:100%; width:0%; background:linear-gradient(90deg,#6366f1,#22c55e); transition:width .25s ease;"></div></div>`;
    const reqBadges = [
      missionCfg.minpct > 0 ? `<span style="background:rgba(245,158,11,0.18); color:#fde68a; border:1px solid rgba(251,191,36,0.45); padding:1px 7px; border-radius:999px; font-size:10.5px;">≥ ${missionCfg.minpct} %</span>` : '',
      missionCfg.lock ? `<span id="ph-goal-lock-pill" style="background:rgba(99,102,241,0.22); color:#c7d2fe; border:1px solid rgba(129,140,248,0.45); padding:1px 7px; border-radius:999px; font-size:10.5px;">🔒 Code verrouillé</span>` : '',
      missionCfg.msg ? `<span style="background:rgba(14,165,233,0.18); color:#bae6fd; border:1px solid rgba(56,189,248,0.4); padding:1px 8px; border-radius:999px; font-size:10.5px;">📌 ${missionCfg.msg.replace(/</g, '&lt;')}</span>` : ''
    ].filter(Boolean).join(' ');

    bar.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <span style="color:${missionCfg.isMission ? '#fde047' : '#cbd5e1'};">${missionCfg.isMission ? '🎯 Mission du prof :' : '🎯 Objectif séance :'}</span>
        ${progressViz}
        <span id="ph-goal-label" style="color:#94a3b8;">0 / ${g} réussites</span>
        ${reqBadges}
      </div>
      <span id="ph-goal-tip" style="font-size:11px; color:#94a3b8;">Valide ${g} exercice${g > 1 ? 's' : ''} pour obtenir ton badge &amp; code Pronote !</span>`;
    nav.parentNode.insertBefore(bar, nav.nextSibling);
  }

  function updateGoalBarUI() {
    const n = sessionDiag.okCount;
    const g = missionCfg.goal;
    const pct = getSessionPct();
    const achieved = isMissionAchieved();
    const capped = Math.min(g, n);
    document.querySelectorAll('#ph-goal-dots .ph-goal-dot').forEach((dot, idx) => {
      dot.classList.toggle('done', idx < capped);
    });
    const fill = document.getElementById('ph-goal-fill');
    if (fill) fill.style.width = `${Math.min(100, Math.round((n / g) * 100))}%`;
    const lockPill = document.getElementById('ph-goal-lock-pill');
    if (lockPill) {
      if (achieved) {
        lockPill.textContent = '🔓 Code débloqué !';
        lockPill.style.background = 'rgba(22,163,74,0.28)';
        lockPill.style.color = '#86efac';
        lockPill.style.borderColor = 'rgba(74,222,128,0.55)';
      } else {
        lockPill.textContent = '🔒 Code verrouillé';
      }
    }
    const lbl = document.getElementById('ph-goal-label');
    const tip = document.getElementById('ph-goal-tip');
    if (lbl) {
      lbl.textContent = achieved
        ? `🏆 ${n}/${g} réussites (${pct} %) — ${missionCfg.isMission ? 'Mission réussie !' : 'Objectif atteint !'}`
        : `${n} / ${g} réussites${missionCfg.minpct > 0 && n > 0 ? ` (${pct} %)` : ''}`;
      lbl.style.color = achieved ? '#4ade80' : '#cbd5e1';
    }
    if (tip) {
      if (achieved) {
        tip.textContent = '🏅 Clique sur « Bilan & Code » en haut pour copier ton code Pronote !';
        tip.style.color = '#fde047';
      } else if (n >= g && missionCfg.minpct > 0 && pct < missionCfg.minpct) {
        tip.textContent = `Taux actuel ${pct} % : continue pour dépasser ${missionCfg.minpct} % de réussite !`;
        tip.style.color = '#fbbf24';
      } else {
        const rem = Math.max(0, g - n);
        tip.textContent = `Encore ${rem} réussite${rem > 1 ? 's' : ''} pour valider ${missionCfg.isMission ? 'ta mission' : 'ton objectif'} !`;
        tip.style.color = '#94a3b8';
      }
    }
    if (achieved && !goalCelebrated) {
      goalCelebrated = true;
      launchMiniConfetti();
      showMotivationToast(
        missionCfg.isMission
          ? `🏆 Mission ${g}/${g} réussie ! Ton code Pronote est débloqué !`
          : `🏆 Objectif ${g}/${g} atteint ! Ton code de validation est prêt !`,
        'ok'
      );
    }
  }

  /* -------------------- ARDOISE BROUILLON TACTILE -------------------- */
  let scColor = '#1d4ed8', scEraser = false, scDrawing = false;
  function ensureScratchpadDOM() {
    if (document.getElementById('ph-scratch-panel')) return;
    const panel = document.createElement('div');
    panel.id = 'ph-scratch-panel';
    panel.className = 'ph-scratch-panel';
    panel.innerHTML = `
      <div class="ph-scratch-head">
        <span>✏️ Ardoise Brouillon (pose tes calculs)</span>
        <button type="button" id="ph-sc-close" style="background:rgba(255,255,255,0.16); border:none; color:#fff; width:24px; height:24px; border-radius:6px; cursor:pointer; font-weight:800;">✕</button>
      </div>
      <div class="ph-scratch-tools">
        <button type="button" class="ph-sc-dot sel" data-col="#1d4ed8" style="background:#1d4ed8;" title="Bleu"></button>
        <button type="button" class="ph-sc-dot" data-col="#dc2626" style="background:#dc2626;" title="Rouge"></button>
        <button type="button" class="ph-sc-dot" data-col="#16a34a" style="background:#16a34a;" title="Vert"></button>
        <button type="button" class="ph-sc-dot" data-col="#0f172a" style="background:#0f172a;" title="Noir"></button>
        <button type="button" id="ph-sc-eraser" style="background:#334155; color:#fff; border:1px solid #475569; border-radius:8px; padding:3px 9px; font-size:11.5px; font-weight:800; cursor:pointer;">🧽 Gomme</button>
        <button type="button" id="ph-sc-clear" style="margin-left:auto; background:#991b1b; color:#fff; border:none; border-radius:8px; padding:3px 9px; font-size:11.5px; font-weight:800; cursor:pointer;">🗑️ Effacer</button>
      </div>
      <canvas id="ph-scratch-canvas" class="ph-scratch-canvas" width="440" height="250"></canvas>`;
    document.body.appendChild(panel);

    const cv = document.getElementById('ph-scratch-canvas');
    const c2d = cv.getContext('2d');
    const getPos = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) };
    };
    cv.addEventListener('pointerdown', (e) => {
      scDrawing = true;
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      const p = getPos(e);
      c2d.beginPath(); c2d.moveTo(p.x, p.y);
      c2d.lineCap = 'round'; c2d.lineJoin = 'round';
      c2d.strokeStyle = scEraser ? '#fffdf7' : scColor;
      c2d.lineWidth = scEraser ? 16 : 3;
    });
    cv.addEventListener('pointermove', (e) => {
      if (!scDrawing) return;
      const p = getPos(e);
      c2d.lineTo(p.x, p.y); c2d.stroke();
    });
    const endDraw = () => { scDrawing = false; };
    cv.addEventListener('pointerup', endDraw);
    cv.addEventListener('pointercancel', endDraw);

    panel.querySelectorAll('.ph-sc-dot').forEach(dot => {
      dot.onclick = () => {
        scEraser = false; scColor = dot.dataset.col;
        panel.querySelectorAll('.ph-sc-dot').forEach(d => d.classList.remove('sel'));
        dot.classList.add('sel');
        document.getElementById('ph-sc-eraser').style.background = '#334155';
      };
    });
    document.getElementById('ph-sc-eraser').onclick = () => {
      scEraser = !scEraser;
      document.getElementById('ph-sc-eraser').style.background = scEraser ? '#f59e0b' : '#334155';
    };
    document.getElementById('ph-sc-clear').onclick = () => { c2d.clearRect(0, 0, cv.width, cv.height); };
    document.getElementById('ph-sc-close').onclick = () => { panel.classList.remove('open'); };
  }

  function toggleScratchpad() {
    ensureScratchpadDOM();
    document.getElementById('ph-scratch-panel').classList.toggle('open');
  }

  /* -------------------- MÉMO RAPIDE « RÈGLES D'OR 4e » -------------------- */
  function openGoldenRulesModal() {
    let m = document.getElementById('ph-rules-modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'ph-rules-modal';
      m.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(15,23,42,0.75); backdrop-filter:blur(4px); z-index:9998; align-items:center; justify-content:center; padding:16px;';
      m.innerHTML = `
        <div style="background:#ffffff; color:#0f172a; width:100%; max-width:600px; max-height:88vh; overflow-y:auto; border-radius:18px; box-shadow:0 20px 50px rgba(15,23,42,0.35); border:2px solid #cbd5e1; font-family:inherit;">
          <div style="background:linear-gradient(135deg,#0f172a 0%,#312e81 100%); color:#fff; padding:14px 18px; display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:1rem;">💡 Règles d'or de 4<sup>e</sup> (Anti-pièges)</strong>
            <button type="button" id="ph-rules-close" style="background:rgba(255,255,255,0.18); border:none; color:#fff; width:30px; height:30px; border-radius:8px; cursor:pointer; font-weight:800;">✕</button>
          </div>
          <div style="padding:16px 18px; display:flex; flex-direction:column; gap:10px; font-size:0.88rem; line-height:1.5;">
            <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-left:5px solid #0284c7; border-radius:10px; padding:10px 12px;">
              <strong>1. Signes (+/− vs ×/÷) :</strong><br>
              • <b>Addition / Soustraction</b> = ascenseur (ex : −3 − 5 = −8, pas de « moins par moins » !).<br>
              • <b>Multiplication / Division</b> = règle des signes (même signe ➔ <b>+</b> ; signes contraires ➔ <b>−</b>).
            </div>
            <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-left:5px solid #16a34a; border-radius:10px; padding:10px 12px;">
              <strong>2. Pythagore (triangle rectangle) :</strong><br>
              • Chercher l'<b>hypoténuse</b> (le plus grand côté) ➔ on <b>additionne</b> les carrés, puis <b>√</b>.<br>
              • Chercher un <b>côté de l'angle droit</b> ➔ on <b>soustrait</b> (Hyp² − Côté²), puis <b>√</b>.
            </div>
            <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-left:5px solid #7c3aed; border-radius:10px; padding:10px 12px;">
              <strong>3. Priorités &amp; Équations :</strong><br>
              • Priorités : <b>( )</b> d'abord, puis <b>puissances</b>, puis <b>× / ÷</b>, enfin <b>+ / −</b>.<br>
              • Équation : on fait toujours la <b>même opération des deux côtés</b> du signe =.
            </div>
            <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-left:5px solid #d97706; border-radius:10px; padding:10px 12px;">
              <strong>4. Touches Calculatrice (Casio fx-92 / TI-Collège) :</strong><br>
              • <b>Racine carrée √ :</b> <code>SECONDE</code> + <code>x²</code>.<br>
              • <b>Écriture décimale ↔ fraction :</b> <code>S⇔D</code> (Casio) ou <code>⇔</code> (TI).<br>
              • <b>Puissance de 10 :</b> touche <code>×10ˣ</code> (ne pas taper <code>× 10</code> puis exposant !).
            </div>
            <div style="display:flex; justify-content:flex-end;">
              <button type="button" id="ph-rules-ok" style="background:#4f46e5; color:#fff; border:none; border-radius:9px; padding:8px 16px; font-weight:800; cursor:pointer;">✓ Compris</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(m);
      m.addEventListener('click', (e) => { if (e.target === m) m.style.display = 'none'; });
      document.getElementById('ph-rules-close').onclick = () => { m.style.display = 'none'; };
      document.getElementById('ph-rules-ok').onclick = () => { m.style.display = 'none'; };
    }
    m.style.display = 'flex';
  }


  function injectExA11y() {
    try {
      const main = document.getElementById('main-content') || document.querySelector('main');
      if (main && !main.id) main.id = 'main-content';
      if (main) main.setAttribute('tabindex', '-1');
      if (!document.querySelector('.skip-link') && main) {
        const a = document.createElement('a');
        a.className = 'skip-link';
        a.href = '#' + main.id;
        a.textContent = 'Aller directement aux exercices';
        document.body.insertBefore(a, document.body.firstChild);
      }
      if (!document.getElementById('phLiveAnnounce')) {
        const live = document.createElement('div');
        live.id = 'phLiveAnnounce';
        live.className = 'sr-only';
        live.setAttribute('aria-live', 'polite');
        live.setAttribute('aria-atomic', 'true');
        document.body.appendChild(live);
      }
      if (typeof window.phAnnounce !== 'function') {
        window.phAnnounce = (msg) => {
          const el = document.getElementById('phLiveAnnounce');
          if (!el) return;
          el.textContent = '';
          setTimeout(() => { el.textContent = String(msg || ''); }, 20);
        };
      }
    } catch (e) {}
  }

    function bootCore() {
    injectExA11y();
    injectCoreStyles();
    applyDysUI(getHubDysPref());
    applyExDarkModeFromStorage();
    injectReturnButton();
    injectPickerDOM();
    initDraggableKeypad();
    injectBilanUI();
    injectGoalBar();
    applyMissionFromUrl();
    initExerciseurCloudSync();
  }

  function refreshExerciseurStatsDomFromStorage(forceExact) {
    try {
      const st = loadStats(sessionDiag.exStorageId || 'ex_maths');
      const xpEl = document.getElementById('xp-counter');
      if (xpEl) {
        const domXp = parseInt(xpEl.textContent, 10) || 0;
        if (forceExact || st.xp > domXp) xpEl.textContent = st.xp;
      }
      const bestEl = document.getElementById('chrono-best-score');
      if (bestEl) {
        const domBest = parseInt(bestEl.textContent, 10) || 0;
        if (forceExact || st.bestScore > domBest) bestEl.textContent = `${st.bestScore} pts`;
      }
      updateRankBadge(st.xp, st.xp);
    } catch (e) {}
  }
  window.onExerciseurCloudSynced = function () { refreshExerciseurStatsDomFromStorage(true); };

  function mountExerciseurCloudPill() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('stuCloudSyncPill')) return;
    const rightGroup = header.querySelector('.flex.items-center.gap-1\.5') || header.lastElementChild;
    if (!rightGroup) return;
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'stuCloudSyncPill';
    pill.style.cssText = 'display:none; align-items:center; gap:4px; padding:4px 10px; border-radius:999px; border:1.5px solid #86efac; font-size:0.74rem; font-weight:900; cursor:pointer; white-space:nowrap;';
    pill.title = 'Mon compte élève synchronisé (cliquer pour voir ou changer de code)';
    pill.onclick = () => {
      if (typeof window.openStudentCloudCodeModal === 'function') window.openStudentCloudCodeModal();
    };
    rightGroup.insertBefore(pill, rightGroup.firstChild);
  }

  function applyExDarkModeFromStorage() {
    try {
      const isDark = localStorage.getItem('ph_maths4e_dark_mode_v1') === '1';
      document.body.classList.toggle('ex-dark-mode', isDark);
      document.body.classList.toggle('dark-mode', isDark);
      const header = document.querySelector('header');
      const rightGroup = header && (header.querySelector('.flex.items-center.gap-1\.5') || header.lastElementChild);
      let btn = document.getElementById('ph-core-dark-btn');
      const setBtnLbl = (el, dk) => {
        el.innerHTML = dk
          ? '☀️ <span class="hidden lg:inline">Clair</span>'
          : '🌙 <span class="hidden lg:inline">Sombre</span>';
        el.title = dk ? 'Passer en Mode Clair (TBI / salle lumineuse)' : 'Passer en Mode Sombre confort';
      };
      if (rightGroup && !btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'ph-core-dark-btn';
        btn.className = 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition';
        btn.onclick = () => {
          const next = !document.body.classList.contains('ex-dark-mode');
          document.body.classList.toggle('ex-dark-mode', next);
          document.body.classList.toggle('dark-mode', next);
          try { localStorage.setItem('ph_maths4e_dark_mode_v1', next ? '1' : '0'); } catch (e) {}
          setBtnLbl(btn, next);
          showMotivationToast(next ? '🌙 Mode Sombre activé' : '☀️ Mode Clair activé (TBI / salle lumineuse)', 'enc');
        };
        rightGroup.appendChild(btn);
      }
      if (btn) setBtnLbl(btn, isDark);
    } catch (e) {}
  }

  function initExerciseurCloudSync() {
    const flushSessionOnExit = () => {
      try {
        const tot = sessionDiag.okCount + sessionDiag.errCount;
        if (tot > 0 && tot !== sessionDiag._lastCloudLoggedTot && window.PH_CLOUD && window.PH_CLOUD.getStudentCode && window.PH_CLOUD.getStudentCode()) {
          sessionDiag._lastCloudLoggedTot = tot;
          const pct = Math.round((sessionDiag.okCount / tot) * 100);
          window.PH_CLOUD.logActivity('EXERCICEUR', sessionDiag.exStorageId || 'ex_maths', sessionDiag.okCount, tot, pct, []);
        }
        if (typeof window.flushPendingCloudSyncNow === 'function') window.flushPendingCloudSyncNow(true);
      } catch (e) {}
    };
    window.addEventListener('pagehide', flushSessionOnExit);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushSessionOnExit();
    });

    const onCloudReady = () => {
      mountExerciseurCloudPill();
      const runGate = () => {
        if (window.PH_ACCESS && window.PH_ACCESS.checkExerciseurGate) {
          window.PH_ACCESS.checkExerciseurGate(sessionDiag.exStorageId || 'ex_maths');
        }
      };
      if (window.PH_CLOUD) {
        window.PH_CLOUD.updateBadge();
        if (window.PH_CLOUD.getStudentCode() && window.PH_CLOUD.isConfigured()) {
          window.PH_CLOUD.pullProfile().then(() => {
            refreshExerciseurStatsDomFromStorage();
            window.PH_CLOUD.updateBadge();
          }).catch(() => {});
        }
      }
      if (window.PH_ACCESS) {
        runGate();
      } else {
        const accScr = document.createElement('script');
        accScr.src = '../js/access_control.js?v=440';
        accScr.onload = runGate;
        document.head.appendChild(accScr);
      }
      if (!window.PH_MATH_KEYPAD) {
        const zapScr = document.createElement('script');
        zapScr.src = '../js/zap_ux.js?v=440';
        document.head.appendChild(zapScr);
      }
      if (!window.PH_SCRATCHPAD) {
        const aidScr = document.createElement('script');
        aidScr.src = '../js/aides_eleves.js?v=440';
        document.head.appendChild(aidScr);
      }
      if (!window.renderPythThalesCorrectionSvgHtml) {
        const mhScr = document.createElement('script');
        mhScr.src = '../js/math_helpers.js?v=440';
        document.head.appendChild(mhScr);
      }
    };

    if (window.PH_CLOUD) {
      onCloudReady();
      return;
    }
    const loadSyncScript = () => {
      const scr = document.createElement('script');
      scr.src = '../js/cloud_core.js?v=440';
      scr.onload = onCloudReady;
      document.head.appendChild(scr);
    };
    if (window.PH_CLOUD_DEFAULTS) {
      loadSyncScript();
    } else {
      const cfgScr = document.createElement('script');
      cfgScr.src = '../js/cloud_config.js?v=440';
      cfgScr.onload = loadSyncScript;
      cfgScr.onerror = loadSyncScript;
      document.head.appendChild(cfgScr);
    }
  }

  
function toMathMLNodes(input) {
  let s = String(input === null || input === undefined ? '' : input).trim();
  if (!s) return '<mtext></mtext>';
  // Unwrap nested <math> if already MathML
  s = s.replace(/<math[^>]*>([\s\S]*?)<\/math>/gi, '$1');
  // Convert x-var spans
  s = s.replace(/<span[^>]*class=["'][^"']*x-var[^"']*["'][^>]*>([^<]+)<\/span>/gi, '§XVAR($1)§');
  // Convert colored spans (e.g., text-amber-300 in ex_fractions)
  s = s.replace(/<span[^>]*class=["']([^"']*text-amber[^"']*)["'][^>]*>([^<]+)<\/span>/gi, '§AMBER($2)§');
  // Convert <sup> patterns: base<sup>exp</sup>
  s = s.replace(/(\([^)]+\)|[0-9]+(?:[.,][0-9]+)?|[A-Za-zÀ-ÿ]+)<sup>([^<]+)<\/sup>/gi, '§SUP($1|$2)§');
  // Convert common unicode superscripts ², ³
  s = s.replace(/([0-9]+(?:[.,][0-9]+)?|[A-Za-zÀ-ÿ]+)²/g, '§SUP($1|2)§');
  s = s.replace(/([0-9]+(?:[.,][0-9]+)?|[A-Za-zÀ-ÿ]+)³/g, '§SUP($1|3)§');
  // Strip any remaining minor HTML tags safely
  s = s.replace(/<\/?(?:b|strong|em|i|span)[^>]*>/gi, '');

  const makeAtom = (tok) => {
    const t = tok.trim();
    if (!t) return '';
    if (/^\d+(?:[.,\s\u00a0]\d+)*$/.test(t)) return `<mn>${t}</mn>`;
    if (/^[+\-−×÷=≈<>≤≥(),?…]$/.test(t)) return `<mo>${t}</mo>`;
    if (/^[xyabcnkrhgπα]$/.test(t)) return `<mi>${t}</mi>`;
    return `<mtext>${t}</mtext>`;
  };

  // Tokenize placeholders, numbers, operators, words
  const parts = s.split(/(§(?:XVAR|AMBER|SUP)\([^)]+\)§|<m[a-z]+[^>]*>[\s\S]*?<\/m[a-z]+>|[+−×÷=≈<>≤≥(),?…])/g).map(p => p.trim()).filter(Boolean);
  if (parts.length === 0) return '<mtext></mtext>';

  const nodes = parts.map(p => {
    if (p.startsWith('<m')) return p;
    let m;
    if ((m = p.match(/^§XVAR\(([^)]+)\)§$/))) return `<mi class="math-x">${m[1]}</mi>`;
    if ((m = p.match(/^§AMBER\(([^)]+)\)§$/))) {
      const inner = m[1].trim();
      return /^\d+$/.test(inner) ? `<mn class="text-amber-300">${inner}</mn>` : `<mo class="text-amber-300">${inner}</mo>`;
    }
    if ((m = p.match(/^§SUP\(([^|]+)\|([^)]+)\)§$/))) {
      const base = m[1].trim(), exp = m[2].trim();
      const baseNode = base.startsWith('(') ? `<mrow>${toMathMLNodes(base)}</mrow>` : makeAtom(base);
      const expNode = /^[-−]/.test(exp)
        ? `<mrow><mo>−</mo><mn>${exp.replace(/^[-−]/, '')}</mn></mrow>`
        : makeAtom(exp);
      return `<msup>${baseNode}${expNode}</msup>`;
    }
    // Handle negative sign attached to number (e.g. −3 or -3)
    if ((m = p.match(/^([-−])(\d+(?:[.,]\d+)?)$/))) {
      return `<mo>−</mo><mn>${m[2]}</mn>`;
    }
    return makeAtom(p);
  }).join('');

  return parts.length > 1 ? `<mrow>${nodes}</mrow>` : nodes;
}

  const mathSqrt = (v) => `<math class="math-native math-sqrt" display="inline"><msqrt>${toMathMLNodes(v)}</msqrt></math>`;
  const mathFrac = (n, d, extraClass = '') => `<math class="math-native math-frac ${extraClass}" display="inline"><mfrac>${toMathMLNodes(n)}${toMathMLNodes(d)}</mfrac></math>`;
  const mathPow = (b, e) => `<math class="math-native math-pow" display="inline">${toMathMLNodes(`${b}<sup>${e}</sup>`)}</math>`;

  function parsePolyExprCore(raw) {
    if (raw == null) return null;
    let s = String(raw).trim().toLowerCase();
    if (!s) return null;
    s = s.replace(/^[a-z]\s*=\s*/, '');
    s = s.replace(/−|–/g, '-').replace(/×/g, '*').replace(/²/g, '^2').replace(/,/g, '.').replace(/\s+/g, '');
    if (s.includes('(') || s.includes(')')) return { hasParens: true };
    const terms = s.match(/[+-]?[^+-]+/g);
    if (!terms || terms.join('') !== s) return null;
    let a = 0, b = 0, c = 0;
    const cnt = { x2: 0, x: 0, c: 0 };
    for (const t of terms) {
      const m2 = t.match(/^([+-]?\d*(?:\.\d+)?)\*?x\^2$/);
      if (m2) {
        const cs = m2[1];
        a += (cs === '' || cs === '+') ? 1 : (cs === '-' ? -1 : parseFloat(cs));
        cnt.x2++; continue;
      }
      const m1 = t.match(/^([+-]?\d*(?:\.\d+)?)\*?x$/);
      if (m1) {
        const cs = m1[1];
        b += (cs === '' || cs === '+') ? 1 : (cs === '-' ? -1 : parseFloat(cs));
        cnt.x++; continue;
      }
      const m0 = t.match(/^([+-]?\d+(?:\.\d+)?)$/);
      if (m0) { c += parseFloat(m0[1]); cnt.c++; continue; }
      return null;
    }
    return {
      a: Math.round(a * 1000) / 1000,
      b: Math.round(b * 1000) / 1000,
      c: Math.round(c * 1000) / 1000,
      reduced: cnt.x2 <= 1 && cnt.x <= 1 && cnt.c <= 1,
      hasParens: false
    };
  }

  function checkPolyExpr(userRaw, expected) {
    const pu = parsePolyExprCore(userRaw);
    if (!pu) return { ok: false, reason: 'format' };
    if (pu.hasParens) return { ok: false, reason: 'parens' };
    let pe = null;
    if (expected && typeof expected === 'object' && ('a' in expected || 'b' in expected || 'c' in expected)) {
      pe = { a: Number(expected.a) || 0, b: Number(expected.b) || 0, c: Number(expected.c) || 0 };
    } else {
      pe = parsePolyExprCore(expected);
    }
    if (!pe || pe.hasParens) return { ok: false, reason: 'wrong' };
    const same = Math.abs(pu.a - pe.a) < 1e-4 && Math.abs(pu.b - pe.b) < 1e-4 && Math.abs(pu.c - pe.c) < 1e-4;
    if (same && pu.reduced) return { ok: true, parsed: pu };
    if (same && !pu.reduced) return { ok: false, reason: 'unreduced', parsed: pu };
    return { ok: false, reason: 'wrong', parsed: pu };
  }

  function normSimpSumCore(raw) {
    if (raw == null) return null;
    let s = String(raw).trim();
    if (!s) return null;
    s = s.replace(/^[a-zA-Z]\s*=\s*/, '').replace(/−|–/g, '-').replace(/,/g, '.').replace(/\s+/g, '');
    if (s.includes('(') || s.includes(')')) return '__PARENS__';
    if (s.startsWith('+')) s = s.slice(1);
    const terms = s.match(/[+-]?\d+(?:\.\d+)?/g);
    if (!terms || terms.join('') !== s) return null;
    return terms.map((t, i) => {
      const neg = t.startsWith('-');
      const f = parseFloat(t.replace(/^[+-]/, ''));
      const ns = Number.isInteger(f) ? String(f) : String(Math.round(f * 1000) / 1000);
      return (i === 0 ? (neg ? '-' : '') : (neg ? '-' : '+')) + ns;
    }).join('');
  }

  function checkSimpSum(userRaw, expected) {
    const u = normSimpSumCore(userRaw);
    if (u === '__PARENS__') return { ok: false, reason: 'parens' };
    if (!u) return { ok: false, reason: 'format' };
    const list = Array.isArray(expected) ? expected : [expected];
    for (const e of list) {
      if (u === normSimpSumCore(e)) return { ok: true };
    }
    return { ok: false, reason: 'wrong' };
  }

  function renderSeyesCorr(lines, title) {
    if (!Array.isArray(lines) || !lines.length) return '';
    const hdr = title || 'Correction rédigée (modèle copie double)';
    return `<div style="margin-top:9px; padding:9px 12px; border-radius:10px; border:1.5px solid #22c55e; border-left:5px solid #16a34a; background:repeating-linear-gradient(to bottom, rgba(255,255,255,0.96) 0px, rgba(255,255,255,0.96) 23px, rgba(148,163,184,0.28) 24px); color:#0f172a; text-align:left;">
      <div style="font-size:0.72rem; font-weight:900; text-transform:uppercase; color:#15803d; letter-spacing:0.04em; margin-bottom:4px;">✍️ ${hdr}</div>
      ${lines.map(l => `<div style="font-family:'Segoe UI',Arial,sans-serif; font-weight:800; font-size:0.88rem; line-height:24px;">${l}</div>`).join('')}
    </div>`;
  }

  window.ExerciceurCore = {
    math: { toNodes: toMathMLNodes, sqrt: mathSqrt, frac: mathFrac, pow: mathPow },
    checkPolyExpr,
    checkSimpSum,
    renderSeyesCorr,
    loadStats,
    saveStats,
    toggleDysMode,
    applyDysUI,
    openPickerModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootCore);
  } else {
    bootCore();
  }
})();
