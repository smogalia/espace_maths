/* ==========================================================================
 * 🚨 GRAND QUIZ « BUZZER MULTI-ÎLOTS » AU TBI (2 À 6 ÉQUIPES — v336 / v340)
 * Chargé à la demande sur index.html uniquement (zéro poids sur eleves.html)
 *   • 2 à 6 équipes / îlots avec buzzer tactile TBI ET touches clavier (1..6 ou A/Z/E/R/T/Y)
 *   • 24 thèmes 4e (`DUEL_THEMES`), 8/12/15 questions, chrono rapidité (15/20/30 s)
 *   • Mode « Vol de question » en cas d'erreur + 1 Joker « ×2 » par équipe + QCM ou Ardoise
 *   • Podium final animé + crédit direct au compteur d'îlots TBI (`awardTbiIlot`)
 * ========================================================================== */
(function () {
  'use strict';

  const TEAM_PALETTE = [
    { name: 'Îlot 1', col: '#2563eb', bg: '#dbeafe', key: '1', alt: 'a', icon: '🔵' },
    { name: 'Îlot 2', col: '#dc2626', bg: '#fee2e2', key: '2', alt: 'z', icon: '🔴' },
    { name: 'Îlot 3', col: '#16a34a', bg: '#dcfce7', key: '3', alt: 'e', icon: '🟢' },
    { name: 'Îlot 4', col: '#d97706', bg: '#fef3c7', key: '4', alt: 'r', icon: '🟠' },
    { name: 'Îlot 5', col: '#9333ea', bg: '#f3e8ff', key: '5', alt: 't', icon: '🟣' },
    { name: 'Îlot 6', col: '#0891b2', bg: '#cffafe', key: '6', alt: 'y', icon: '🩵' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.35);
    } catch (e) {}
  }

  function announce(msg) {
    try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {}
  }

  function getThemes() {
    if (typeof DUEL_THEMES !== 'undefined' && Array.isArray(DUEL_THEMES) && DUEL_THEMES.length) return DUEL_THEMES;
    return [
      { id: 'mix', label: '🔀 Mix 4e (Tous les thèmes)' },
      { id: 'relatifs', label: '± Relatifs' },
      { id: 'fractions', label: '🍰 Fractions' },
      { id: 'pythagore', label: '📐 Pythagore' },
      { id: 'thales', label: '🔺 Thalès' },
      { id: 'equations', label: '⚖️ Équations' }
    ];
  }

  const st = {
    phase: 'setup',      // 'setup' | 'ready' | 'buzzed' | 'reveal' | 'podium'
    teamCount: 4,
    theme: 'mix',
    totalQ: 12,
    secPerQ: 20,
    stealOn: true,
    oralMode: false,
    teams: [],           // [{ name, score, jokerUsed, lockedOut, col, bg, key, alt, icon }]
    qIdx: 0,
    q: null,
    buzzedIdx: -1,
    doubleActive: false,
    remSec: 20,
    timerId: null,
    fb: '',
    fbOk: false,
    awarded: false
  };

  function _stopTimer() {
    if (st.timerId) { clearInterval(st.timerId); st.timerId = null; }
  }

  function initTeams(count) {
    st.teamCount = Math.max(2, Math.min(6, Number(count) || 4));
    st.teams = TEAM_PALETTE.slice(0, st.teamCount).map(t => ({
      ...t, score: 0, jokerUsed: false, lockedOut: false
    }));
  }

  function _nextQuestion() {
    _stopTimer();
    st.qIdx++;
    if (st.qIdx > st.totalQ) {
      st.phase = 'podium';
      beep(960, 0.22);
      render();
      return;
    }
    st.teams.forEach(t => { t.lockedOut = false; });
    st.buzzedIdx = -1;
    st.doubleActive = false;
    st.fb = '';
    st.fbOk = false;
    st.remSec = st.secPerQ;
    let raw = null;
    try {
      if (typeof window.generateDuelQuestion === 'function') raw = window.generateDuelQuestion(st.theme, (st.qIdx - 1) % 3);
    } catch (e) {}
    st.q = raw || { cat: 'Maths 4e', q: 'Calcule (−4) × (−6)', options: ['24', '−24', '−10', '10'], correctIdx: 0, explain: '(−4) × (−6) = +24.' };
    st.phase = 'ready';
    st.timerId = setInterval(() => {
      st.remSec = Math.max(0, st.remSec - 1);
      const el = document.getElementById('phBuzClk');
      if (el) el.textContent = `⏱️ ${st.remSec} s`;
      if (st.remSec <= 0) {
        _stopTimer();
        st.phase = 'reveal';
        st.fbOk = false;
        st.fb = `⏰ Temps écoulé ! Bonne réponse : <strong>${st.q.options[st.q.correctIdx]}</strong>${st.q.explain ? ` — 💡 ${st.q.explain}` : ''}`;
        beep(220, 0.16);
        render();
      }
    }, 1000);
    beep(620, 0.08);
    render();
  }

  function startShow() {
    if (!st.teams.length || st.teams.length !== st.teamCount) initTeams(st.teamCount);
    else st.teams.forEach(t => { t.score = 0; t.jokerUsed = false; t.lockedOut = false; });
    st.qIdx = 0;
    st.awarded = false;
    _nextQuestion();
  }

  function buzzTeam(idx) {
    if (st.phase !== 'ready' || idx < 0 || idx >= st.teams.length) return;
    if (st.teams[idx].lockedOut) return;
    _stopTimer();
    st.buzzedIdx = idx;
    st.phase = 'buzzed';
    beep(740 + idx * 55, 0.14);
    announce(`${st.teams[idx].name} a buzzé !`);
    render();
  }

  function toggleJokerDouble() {
    if (st.phase !== 'buzzed' || st.buzzedIdx < 0) return;
    const tm = st.teams[st.buzzedIdx];
    if (!tm || tm.jokerUsed) return;
    st.doubleActive = !st.doubleActive;
    beep(st.doubleActive ? 920 : 480, 0.08);
    render();
  }

  function resolveAnswer(isRight) {
    if (st.phase !== 'buzzed' || st.buzzedIdx < 0 || !st.q) return;
    const tm = st.teams[st.buzzedIdx];
    const good = st.q.options[st.q.correctIdx];
    const pts = (st.remSec >= Math.ceil(st.secPerQ * 0.55) ? 2 : 1) * (st.doubleActive ? 2 : 1);
    if (st.doubleActive) tm.jokerUsed = true;

    if (isRight) {
      tm.score += pts;
      st.phase = 'reveal';
      st.fbOk = true;
      st.fb = `✅ <strong>${esc(tm.name)}</strong> marque <strong>+${pts} pt${pts > 1 ? 's' : ''}</strong>${st.doubleActive ? ' (Joker ×2 !)' : ''} ! Réponse : <strong>${good}</strong>${st.q.explain ? ` — 💡 ${st.q.explain}` : ''}`;
      beep(920, 0.18);
      announce(`${tm.name} marque ${pts} points !`);
    } else {
      if (st.doubleActive) tm.score = Math.max(0, tm.score - 1);
      tm.lockedOut = true;
      const canSteal = st.stealOn && st.teams.some(t => !t.lockedOut);
      if (canSteal) {
        st.buzzedIdx = -1;
        st.doubleActive = false;
        st.phase = 'ready';
        st.fbOk = false;
        st.fb = `❌ Raté pour <strong>${esc(tm.name)}</strong> ! 🚨 <strong>VOL DE QUESTION OUVERT</strong> aux autres îlots !`;
        beep(240, 0.15);
        announce('Vol de question ouvert aux autres équipes !');
        st.remSec = Math.max(8, st.remSec);
        st.timerId = setInterval(() => {
          st.remSec = Math.max(0, st.remSec - 1);
          const el = document.getElementById('phBuzClk');
          if (el) el.textContent = `⏱️ ${st.remSec} s`;
          if (st.remSec <= 0) {
            _stopTimer();
            st.phase = 'reveal';
            st.fb = `⏰ Temps écoulé ! Bonne réponse : <strong>${good}</strong>${st.q.explain ? ` — 💡 ${st.q.explain}` : ''}`;
            beep(210, 0.16);
            render();
          }
        }, 1000);
      } else {
        st.phase = 'reveal';
        st.fbOk = false;
        st.fb = `❌ Raté ! Bonne réponse : <strong>${good}</strong>${st.q.explain ? ` — 💡 ${st.q.explain}` : ''}`;
        beep(210, 0.16);
      }
    }
    render();
  }

  function creditWinnerToScoreboard() {
    if (st.awarded) return;
    const ranked = st.teams.map((t, idx) => ({ ...t, idx })).sort((a, b) => b.score - a.score);
    const top = ranked[0];
    if (!top) return;
    try {
      if (typeof window.awardTbiIlot === 'function') window.awardTbiIlot(top.idx, 3);
      else if (typeof window.addScoreToTeam === 'function') window.addScoreToTeam(top.idx, 3);
      if (typeof window.phUiToast === 'function') window.phUiToast(`🏆 +3 pts crédités à ${top.name} !`);
    } catch (e) {}
    st.awarded = true;
    render();
  }

  function closeModal() {
    _stopTimer();
    const ov = document.getElementById('phBuzzerOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openModal() {
    if (!st.teams.length) initTeams(st.teamCount);
    let ov = document.getElementById('phBuzzerOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phBuzzerOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Grand Quiz Buzzer Multi-Îlots');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:508; background:rgba(15,23,42,0.9); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    render();
  }

  function render() {
    const ov = document.getElementById('phBuzzerOverlay');
    if (!ov) return;
    let body = '';

    if (st.phase === 'setup') {
      body = `
        <div class="buz-setup-grid">
          <label class="buz-field"><span>👥 Nombre d’îlots</span>
            <select class="hub-select" onchange="window.PH_BUZZER_340._setTeams(Number(this.value))">
              ${[2, 3, 4, 5, 6].map(n => `<option value="${n}" ${n === st.teamCount ? 'selected' : ''}>${n} équipes (touches 1–${n})</option>`).join('')}
            </select>
          </label>
          <label class="buz-field"><span>📚 Thème 4e</span>
            <select class="hub-select" onchange="window.PH_BUZZER_340._set('theme', this.value)">
              ${getThemes().map(t => `<option value="${t.id}" ${t.id === st.theme ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
            </select>
          </label>
          <label class="buz-field"><span>🔢 Questions</span>
            <select class="hub-select" onchange="window.PH_BUZZER_340._set('totalQ', Number(this.value))">
              ${[8, 12, 15].map(n => `<option value="${n}" ${n === st.totalQ ? 'selected' : ''}>${n} questions</option>`).join('')}
            </select>
          </label>
          <label class="buz-field"><span>⏱️ Chrono</span>
            <select class="hub-select" onchange="window.PH_BUZZER_340._set('secPerQ', Number(this.value))">
              ${[15, 20, 30].map(s => `<option value="${s}" ${s === st.secPerQ ? 'selected' : ''}>${s} secondes</option>`).join('')}
            </select>
          </label>
        </div>
        <div style="display:flex; gap:14px; flex-wrap:wrap; justify-content:center; font-size:0.84rem; font-weight:800;">
          <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" ${st.stealOn ? 'checked' : ''} onchange="window.PH_BUZZER_340._set('stealOn', this.checked)"> 🚨 Vol de question en cas d’erreur</label>
          <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" ${st.oralMode ? 'checked' : ''} onchange="window.PH_BUZZER_340._set('oralMode', this.checked)"> 📝 Mode Oral / Ardoise (sans QCM)</label>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:8px;">
          ${st.teams.map((t, i) => `
            <div class="buz-team-edit" style="border-top:4px solid ${t.col};">
              <div style="font-size:0.74rem; font-weight:900; color:${t.col};">${t.icon} Touche [${t.key}] / [${t.alt.toUpperCase()}]</div>
              <input type="text" class="hub-input" style="width:100%; padding:4px 7px; font-weight:800; font-size:0.84rem;" value="${esc(t.name)}" oninput="window.PH_BUZZER_340._rename(${i}, this.value)">
            </div>`).join('')}
        </div>
        <div style="text-align:center;">
          <button type="button" class="btn btn-success" style="padding:12px 26px; font-size:1.05rem; font-weight:900;" onclick="window.PH_BUZZER_340.start()">🚨 LANCER LE PLATEAU BUZZER !</button>
        </div>`;
    } else if (st.phase === 'podium') {
      const ranked = st.teams.map((t, i) => ({ ...t, idx: i })).sort((a, b) => b.score - a.score);
      const medals = ['🥇', '🥈', '🥉', '🏅', '🏅', '🏅'];
      body = `
        <div style="text-align:center; display:flex; flex-direction:column; gap:12px; align-items:center; padding:8px 0;">
          <div style="font-size:3rem;">🏆🚨</div>
          <strong style="font-size:1.35rem;">Podium Final — ${esc(ranked[0].name)} remporte le Quiz Buzzer !</strong>
          <div style="width:100%; max-width:520px; display:flex; flex-direction:column; gap:7px;">
            ${ranked.map((t, r) => `
              <div class="buz-podium-row" style="border-left:5px solid ${t.col};">
                <strong style="font-size:0.96rem;">${medals[r]} ${esc(t.name)}</strong>
                <span class="passport-pill" style="background:${t.bg}; color:${t.col}; font-size:0.92rem; font-weight:900;">${t.score} pt${t.score > 1 ? 's' : ''}</span>
              </div>`).join('')}
          </div>
          <div style="display:flex; gap:9px; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn ${st.awarded ? 'btn-success' : 'btn-flash'}" ${st.awarded ? 'disabled' : ''} onclick="window.PH_BUZZER_340.credit()">${st.awarded ? '✓ Crédité au compteur !' : `🏆 +3 pts à ${esc(ranked[0].name)}`}</button>
            <button type="button" class="btn btn-primary" onclick="window.PH_BUZZER_340.start()">🔁 Rejouer</button>
            <button type="button" class="btn btn-secondary" onclick="window.PH_BUZZER_340._setup()">⚙️ Paramètres</button>
          </div>
        </div>`;
    } else {
      const q = st.q;
      const bTeam = st.buzzedIdx >= 0 ? st.teams[st.buzzedIdx] : null;
      body = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span class="passport-pill" style="background:#eef2ff; color:#312e81;">Question ${st.qIdx} / ${st.totalQ} • ${esc(q.cat || 'Maths 4e')}</span>
          <span id="phBuzClk" class="passport-pill" style="background:#0f172a; color:#38bdf8; font-family:monospace; font-size:0.95rem;">⏱️ ${st.remSec} s</span>
        </div>

        <div class="buz-scores-strip">
          ${st.teams.map((t, i) => `
            <div class="buz-score-pill ${st.buzzedIdx === i ? 'is-buzzed' : ''} ${t.lockedOut ? 'is-locked' : ''}" style="border-color:${t.col};">
              <span style="font-weight:900;">${t.icon} ${esc(t.name)}</span>
              <strong style="font-size:1.1rem; color:${t.col};">${t.score}</strong>
              <span style="font-size:0.68rem; opacity:0.8;">${t.jokerUsed ? '×2 utilisé' : '⭐ ×2 prêt'}</span>
            </div>`).join('')}
        </div>

        <div class="duel-q-box" style="min-height:92px; font-size:clamp(1.15rem, 2.3vw, 1.55rem); font-weight:900;">
          <div>${q.q}</div>
        </div>

        ${st.phase === 'ready' ? `
          <div style="text-align:center; font-size:0.82rem; font-weight:800; color:var(--text-muted,#475569);">🚨 Cliquez sur votre buzzer (ou appuyez sur la touche 1–${st.teamCount}) pour prendre la main !</div>
          <div class="buz-pads-grid">
            ${st.teams.map((t, i) => `
              <button type="button" class="buz-pad-btn" ${t.lockedOut ? 'disabled' : ''} style="background:${t.lockedOut ? '#64748b' : t.col};" onclick="window.PH_BUZZER_340.buzz(${i})">
                <span style="font-size:1.25rem;">🚨 ${esc(t.name)}</span>
                <span style="font-size:0.74rem; opacity:0.9;">${t.lockedOut ? 'Bloqué (vol en cours)' : `Touche [${t.key}] ou [${t.alt.toUpperCase()}]`}</span>
              </button>`).join('')}
          </div>` : ''}

        ${st.phase === 'buzzed' && bTeam ? `
          <div class="buz-hand-banner" style="border-color:${bTeam.col};">
            <strong>🎤 Main à ${bTeam.icon} ${esc(bTeam.name)} !</strong>
            ${!bTeam.jokerUsed ? `<button type="button" class="btn ${st.doubleActive ? 'btn-flash' : 'btn-secondary'}" style="padding:4px 11px; font-size:0.78rem; font-weight:900;" onclick="window.PH_BUZZER_340.joker()">${st.doubleActive ? '🔥 JOKER ×2 ACTIVÉ !' : '⭐ Activer Joker ×2'}</button>` : ''}
          </div>
          ${st.oralMode ? `
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
              <button type="button" class="btn btn-success" style="padding:11px 22px; font-weight:900;" onclick="window.PH_BUZZER_340.judge(true)">✅ Réponse exacte</button>
              <button type="button" class="btn btn-danger" style="padding:11px 22px; font-weight:900;" onclick="window.PH_BUZZER_340.judge(false)">❌ Faux ${st.stealOn ? '(Ouvrir Vol)' : ''}</button>
            </div>` : `
            <div class="duel-opts-grid">
              ${q.options.map((opt, oi) => `<button type="button" class="duel-opt" onclick="window.PH_BUZZER_340.judge(${oi === q.correctIdx})">${opt}</button>`).join('')}
            </div>`}` : ''}

        ${st.fb ? `<div class="d325-fb ${st.fbOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}
        ${st.phase === 'reveal' ? `<div style="text-align:center;"><button type="button" class="btn btn-primary" style="padding:10px 24px; font-size:0.96rem; font-weight:900;" onclick="window.PH_BUZZER_340.next()">${st.qIdx >= st.totalQ ? '🏆 Voir le Podium →' : 'Question suivante →'}</button></div>` : ''}`;
    }

    ov.innerHTML = `<div class="v195-modal-card buz-modal-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.08rem;">🚨 Grand Quiz « Buzzer Multi-Îlots » (TBI)</strong>
        <div style="display:flex; gap:6px;">
          ${st.phase !== 'setup' ? `<button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="window.PH_BUZZER_340._setup()">⚙️ Réglages</button>` : ''}
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Buzzer TBI" onclick="window.PH_BUZZER_340.close()">✕ Fermer</button>
        </div>
      </div>
      ${body}
    </div>`;
  }

  if (!window.__PH_BUZZER_KB_BOUND) {
    window.__PH_BUZZER_KB_BOUND = true;
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const ov = document.getElementById('phBuzzerOverlay');
      if (!ov || ov.style.display !== 'flex') return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (st.phase === 'ready') {
        const k = e.key.toLowerCase();
        const idx = st.teams.findIndex(t => t.key === k || t.alt === k);
        if (idx !== -1 && !st.teams[idx].lockedOut) {
          e.preventDefault();
          buzzTeam(idx);
        }
      } else if (st.phase === 'reveal' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        _nextQuestion();
      }
    });
  }

  window.PH_BUZZER_340 = {
    open: openModal, close: closeModal, start: startShow, buzz: buzzTeam,
    joker: toggleJokerDouble, judge: resolveAnswer, next: _nextQuestion, credit: creditWinnerToScoreboard,
    _setup: () => { _stopTimer(); st.phase = 'setup'; render(); },
    _setTeams: (n) => { initTeams(n); render(); },
    _set: (k, v) => { st[k] = v; render(); },
    _rename: (i, v) => { if (st.teams[i]) st.teams[i].name = v; }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_buzzer_tbi_v340',
      cat: '🚨 Jeux',
      icon: '🚨',
      label: 'Grand Quiz « Buzzer Multi-Îlots » TBI (2 à 6 équipes, Vol & Joker ×2)',
      kw: 'buzzer quiz plateau tv multi ilots equipes chrono vol joker podium tbi',
      run: openModal
    });
  }
})();
