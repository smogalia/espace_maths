/* ==========================================================================
 * OUTIL TBI CLASSE : SONOMÈTRE VISUEL & MINUTEUR MULTI-PHASES (v256)
 * Chargé UNIQUEMENT sur index.html (100 % local, zéro envoi audio RGPD)
 *   1. 🎙️ Sonomètre visuel temps réel (WebAudio AnalyserNode + repli manuel)
 *   2. ⏱️ Minuteur multi-phases enchaînées (4 préréglages + personnalisé)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const PRESETS = [
    {
      id: 'ilots',
      label: '👥 Séance Îlots (2 + 10 + 5 min)',
      phases: [
        { name: '🤫 Lecture individuelle & consignes', min: 2, color: '#2563eb' },
        { name: '👥 Travail en îlots (chuchotements)', min: 10, color: '#16a34a' },
        { name: '🗣️ Mise en commun & correction TBI', min: 5, color: '#d97706' }
      ]
    },
    {
      id: 'eval',
      label: '🎯 Mini-Éval Flash (1 + 8 + 3 min)',
      phases: [
        { name: '📋 Installation & lecture du sujet', min: 1, color: '#4f46e5' },
        { name: '🤫 Évaluation autonome (silence)', min: 8, color: '#dc2626' },
        { name: '✅ Ramassage & correction éclair', min: 3, color: '#16a34a' }
      ]
    },
    {
      id: 'atelier',
      label: '🧱 Atelier Autonomie (3 + 15 + 4 min)',
      phases: [
        { name: '📖 Rappel méthode & exemple TBI', min: 3, color: '#0284c7' },
        { name: '🎮 Entraînement différencié', min: 15, color: '#7c3aed' },
        { name: '🏁 Bilan & sortie (Exit Ticket)', min: 4, color: '#059669' }
      ]
    },
    {
      id: 'rituel',
      label: '⚡ Rituel Début d’Heure (5 + 3 min)',
      phases: [
        { name: '⚡ Questions Flash / Ceintures', min: 5, color: '#d97706' },
        { name: '✅ Correction & notation feux', min: 3, color: '#16a34a' }
      ]
    }
  ];

  const st = {
    open: false,
    // Sonomètre
    micOn: false,
    micError: '',
    level: 18,         // 0..100
    threshold: 65,     // seuil alerte rouge (0..100)
    sensitivity: 1.4,
    alertsCount: 0,
    lastAlertTs: 0,
    audioCtx: null,
    analyser: null,
    micStream: null,
    rafId: null,
    // Minuteur multi-phases
    presetId: 'ilots',
    phases: PRESETS[0].phases.map(p => ({ ...p })),
    curPhaseIdx: 0,
    remSec: PRESETS[0].phases[0].min * 60,
    running: false,
    timerId: null,
    doneAll: false
  };

  function _chime(freq, dur, count) {
    try {
      if (typeof window.stuGameBeep === 'function') {
        for (let i = 0; i < (count || 1); i++) {
          setTimeout(() => window.stuGameBeep(freq + i * 110, dur || 0.14, 0.2), i * 180);
        }
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq || 660;
      g.gain.setValueAtTime(0.18, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (dur || 0.18));
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + (dur || 0.18));
    } catch (e) {}
  }

  function _fmtSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function _stopMic() {
    if (st.rafId) { cancelAnimationFrame(st.rafId); st.rafId = null; }
    if (st.micStream) { try { st.micStream.getTracks().forEach(t => t.stop()); } catch (e) {} st.micStream = null; }
    if (st.audioCtx) { try { st.audioCtx.close(); } catch (e) {} st.audioCtx = null; }
    st.analyser = null;
    st.micOn = false;
  }

  function _stopTimer() {
    if (st.timerId) { clearInterval(st.timerId); st.timerId = null; }
    st.running = false;
  }

  async function toggleMic() {
    if (st.micOn) {
      _stopMic();
      renderOverlay();
      return;
    }
    st.micError = '';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      st.micError = 'Micro non supporté par ce navigateur — utilise le curseur manuel ci-dessous pour piloter la jauge.';
      renderOverlay();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      src.connect(analyser);
      st.micStream = stream;
      st.audioCtx = ctx;
      st.analyser = analyser;
      st.micOn = true;
      renderOverlay();
      _micLoop();
    } catch (e) {
      st.micError = 'Micro non autorisé ou absent — mode curseur manuel disponible ci-dessous.';
      st.micOn = false;
      renderOverlay();
    }
  }

  function _micLoop() {
    if (!st.micOn || !st.analyser || !st.open) return;
    const data = new Uint8Array(st.analyser.frequencyBinCount);
    st.analyser.getByteTimeDomainData(data);
    let sumSq = 0;
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] - 128) / 128;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / data.length);
    const scaled = Math.min(100, Math.round(rms * 280 * st.sensitivity));
    st.level = Math.round(st.level * 0.65 + scaled * 0.35);
    _updateSoundMeterDom();
    st.rafId = requestAnimationFrame(_micLoop);
  }

  function _updateSoundMeterDom() {
    const lvl = st.level;
    const isRed = lvl >= st.threshold;
    const isOrg = !isRed && lvl >= Math.round(st.threshold * 0.65);

    if (isRed && Date.now() - st.lastAlertTs > 4500) {
      st.alertsCount++;
      st.lastAlertTs = Date.now();
      const ac = document.getElementById('phSoundAlertsVal');
      if (ac) ac.textContent = String(st.alertsCount);
    }

    const badge = document.getElementById('phSoundStatusBadge');
    if (badge) {
      badge.textContent = isRed ? '🔴 Trop fort ! On baisse d’un cran' : (isOrg ? '🟠 Chuchotements / Travail en îlots' : '🟢 Calme parfait');
      badge.style.background = isRed ? '#dc2626' : (isOrg ? '#d97706' : '#16a34a');
    }
    const pctEl = document.getElementById('phSoundPctVal');
    if (pctEl) pctEl.textContent = `${lvl} %`;

    const bars = document.querySelectorAll('#phSoundVuBars .ph-vu-bar');
    const totalBars = bars.length || 18;
    bars.forEach((b, idx) => {
      const barPct = ((idx + 1) / totalBars) * 100;
      const active = lvl >= barPct - 3;
      const col = barPct >= st.threshold ? '#ef4444' : (barPct >= st.threshold * 0.65 ? '#f59e0b' : '#22c55e');
      b.style.background = active ? col : 'rgba(148,163,184,0.22)';
      b.style.transform = active ? 'scaleY(1)' : 'scaleY(0.75)';
    });
  }

  function loadPreset(presetId) {
    _stopTimer();
    const p = PRESETS.find(x => x.id === presetId) || PRESETS[0];
    st.presetId = p.id;
    st.phases = p.phases.map(x => ({ ...x }));
    st.curPhaseIdx = 0;
    st.remSec = (st.phases[0].min || 1) * 60;
    st.doneAll = false;
    renderOverlay();
  }

  function toggleTimer() {
    if (st.running) {
      _stopTimer();
      renderOverlay();
      return;
    }
    if (st.doneAll) {
      st.curPhaseIdx = 0;
      st.remSec = (st.phases[0].min || 1) * 60;
      st.doneAll = false;
    }
    st.running = true;
    _chime(660, 0.1, 1);
    st.timerId = setInterval(() => {
      st.remSec = Math.max(0, st.remSec - 1);
      const clk = document.getElementById('phMpClock');
      if (clk) clk.textContent = _fmtSec(st.remSec);
      const curPh = st.phases[st.curPhaseIdx];
      const bar = document.getElementById('phMpBarFill');
      if (bar && curPh) {
        const tot = Math.max(1, curPh.min * 60);
        bar.style.width = `${Math.round((st.remSec / tot) * 100)}%`;
      }
      if (st.remSec <= 0) {
        if (st.curPhaseIdx + 1 < st.phases.length) {
          st.curPhaseIdx++;
          st.remSec = Math.max(1, st.phases[st.curPhaseIdx].min) * 60;
          _chime(740, 0.14, 2);
          renderOverlay();
        } else {
          _stopTimer();
          st.doneAll = true;
          _chime(880, 0.18, 3);
          renderOverlay();
        }
      }
    }, 1000);
    renderOverlay();
  }

  function nextPhase() {
    if (st.curPhaseIdx + 1 < st.phases.length) {
      st.curPhaseIdx++;
      st.remSec = Math.max(1, st.phases[st.curPhaseIdx].min) * 60;
      st.doneAll = false;
      _chime(740, 0.1, 1);
    } else {
      _stopTimer();
      st.doneAll = true;
    }
    renderOverlay();
  }

  function resetTimer() {
    _stopTimer();
    st.curPhaseIdx = 0;
    st.remSec = Math.max(1, (st.phases[0] && st.phases[0].min) || 1) * 60;
    st.doneAll = false;
    renderOverlay();
  }

  function openModal() {
    st.open = true;
    let ov = document.getElementById('phSoundTimerTbiOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phSoundTimerTbiOverlay';
      ov.className = 'flash-overlay';
      ov.style.zIndex = '490';
      document.body.appendChild(ov);
    }
    ov.classList.add('open');
    renderOverlay();
  }

  function closeModal() {
    st.open = false;
    _stopMic();
    _stopTimer();
    const ov = document.getElementById('phSoundTimerTbiOverlay');
    if (ov) ov.classList.remove('open');
  }

  function renderOverlay() {
    const ov = document.getElementById('phSoundTimerTbiOverlay');
    if (!ov) return;
    const curPh = st.phases[st.curPhaseIdx] || st.phases[0];
    const totalPhSec = Math.max(1, curPh.min * 60);
    const pctRem = Math.round((st.remSec / totalPhSec) * 100);
    const totalMin = st.phases.reduce((s, p) => s + (Number(p.min) || 0), 0);

    ov.innerHTML = `
      <header class="flash-topbar" style="border-bottom:4px solid #0ea5e9;">
        <div class="flash-topbar-title">
          <span>🎙️ <strong>Sonomètre Visuel &amp; Minuteur Multi-Phases TBI</strong></span>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap; align-items:center;">
          <select class="hub-select" style="padding:5px 9px; font-size:0.8rem; font-weight:800;" onchange="window.PH_TBI_256.loadPreset(this.value)">
            ${PRESETS.map(p => `<option value="${p.id}" ${p.id === st.presetId ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-ghost" onclick="typeof toggleFullscreen==='function' && toggleFullscreen()" title="Plein écran TBI">⛶</button>
          <button type="button" class="btn btn-pdf" onclick="window.PH_TBI_256.close()">✕ Fermer</button>
        </div>
      </header>

      <div class="flash-body" style="padding:18px 22px; width:100%; overflow:auto;">
        <div style="width:100%; max-width:1120px; display:grid; grid-template-columns:repeat(auto-fit, minmax(340px, 1fr)); gap:18px; align-items:stretch;">

          <!-- COLONNE 1 : SONOMÈTRE VISUEL 100 % LOCAL -->
          <div style="background:var(--bg-card,#ffffff); border:2px solid var(--border-color,#cbd5e1); border-radius:18px; padding:18px 20px; display:flex; flex-direction:column; gap:13px; justify-content:space-between;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <strong style="font-size:1.12rem; color:var(--text-main,#0f172a);">🎙️ Sonomètre de Classe</strong>
                <div style="font-size:0.78rem; color:var(--text-muted,#64748b); font-weight:700;">🔒 100 % local (aucun enregistrement ni envoi serveur)</div>
              </div>
              <button type="button" class="btn ${st.micOn ? 'btn-danger' : 'btn-primary'}" style="padding:7px 14px; font-weight:900;" onclick="window.PH_TBI_256.toggleMic()">
                ${st.micOn ? '⏹️ Couper le micro' : '🎙️ Activer le micro'}
              </button>
            </div>

            ${st.micError ? `<div style="background:#fffbeb; border:1.5px solid #fcd34d; color:#92400e; border-radius:10px; padding:8px 11px; font-size:0.8rem; font-weight:800;">ℹ️ ${esc(st.micError)}</div>` : ''}

            <div style="text-align:center; display:flex; flex-direction:column; gap:10px; align-items:center;">
              <div id="phSoundStatusBadge" style="padding:8px 18px; border-radius:999px; color:#ffffff; font-weight:900; font-size:1.02rem; background:#16a34a; transition:background 0.2s;">
                🟢 Calme parfait
              </div>

              <!-- VU-Mètre 18 barres -->
              <div id="phSoundVuBars" style="display:flex; align-items:flex-end; justify-content:center; gap:5px; height:128px; width:100%; padding:10px 6px; background:var(--bg-subtle,#f8fafc); border-radius:14px; border:1.5px solid var(--border-color,#cbd5e1);">
                ${Array.from({ length: 18 }, (_, i) => {
                  const h = 24 + Math.round((i / 17) * 86);
                  return `<div class="ph-vu-bar" style="flex:1; max-width:22px; height:${h}px; border-radius:6px; background:rgba(148,163,184,0.22); transition:background 0.08s, transform 0.08s; transform-origin:bottom;"></div>`;
                }).join('')}
              </div>

              <div style="display:flex; justify-content:space-between; width:100%; font-size:0.82rem; font-weight:800; color:var(--text-secondary,#334155);">
                <span>Niveau : <strong id="phSoundPctVal">${st.level} %</strong></span>
                <span>Alertes rouge : <strong id="phSoundAlertsVal" style="color:#dc2626;">${st.alertsCount}</strong>
                  ${st.alertsCount > 0 ? `<button type="button" class="btn btn-secondary" style="padding:1px 6px; font-size:0.7rem; margin-left:4px;" onclick="window.PH_TBI_256.resetAlerts()">↺</button>` : ''}
                </span>
              </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:8px; border-top:1px solid var(--border-color,#e2e8f0); padding-top:10px;">
              <label style="display:flex; justify-content:space-between; align-items:center; gap:10px; font-size:0.8rem; font-weight:800; color:var(--text-secondary,#334155);">
                <span>🎯 Seuil alerte rouge (${st.threshold} %)</span>
                <input type="range" min="30" max="95" value="${st.threshold}" style="width:160px;" oninput="window.PH_TBI_256.setOpt('threshold', Number(this.value))">
              </label>
              ${st.micOn ? `
                <label style="display:flex; justify-content:space-between; align-items:center; gap:10px; font-size:0.8rem; font-weight:800; color:var(--text-secondary,#334155);">
                  <span>🎚️ Sensibilité micro (×${st.sensitivity.toFixed(1)})</span>
                  <input type="range" min="0.5" max="3.0" step="0.1" value="${st.sensitivity}" style="width:160px;" oninput="window.PH_TBI_256.setOpt('sensitivity', Number(this.value))">
                </label>
              ` : `
                <label style="display:flex; justify-content:space-between; align-items:center; gap:10px; font-size:0.8rem; font-weight:800; color:var(--text-secondary,#334155);">
                  <span>✋ Pilotage manuel (sans micro)</span>
                  <input type="range" min="0" max="100" value="${st.level}" style="width:160px;" oninput="window.PH_TBI_256.setManualLevel(Number(this.value))">
                </label>`}
            </div>
          </div>

          <!-- COLONNE 2 : MINUTEUR MULTI-PHASES ENCHAÎNÉES -->
          <div style="background:var(--bg-card,#ffffff); border:2px solid ${st.doneAll ? '#16a34a' : curPh.color}; border-radius:18px; padding:18px 20px; display:flex; flex-direction:column; gap:13px; justify-content:space-between;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <strong style="font-size:1.12rem; color:var(--text-main,#0f172a);">⏱️ Minuteur Multi-Phases</strong>
                <div style="font-size:0.78rem; color:var(--text-muted,#64748b); font-weight:700;">Durée totale : ${totalMin} min • ${st.phases.length} étapes enchaînées</div>
              </div>
              <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_TBI_256.addPhase()">+ Ajouter étape</button>
            </div>

            <div style="text-align:center; padding:12px 10px; border-radius:16px; background:var(--bg-subtle,#f8fafc); border:1.5px solid var(--border-color,#cbd5e1);">
              <div style="font-size:0.86rem; font-weight:900; color:${st.doneAll ? '#16a34a' : curPh.color}; text-transform:uppercase; letter-spacing:0.04em;">
                ${st.doneAll ? '🏁 Toutes les phases sont terminées !' : `Phase ${st.curPhaseIdx + 1} / ${st.phases.length} — ${esc(curPh.name)}`}
              </div>
              <div id="phMpClock" style="font-size:clamp(3.2rem, 7vw, 4.8rem); font-weight:900; font-family:monospace; color:var(--text-main,#0f172a); line-height:1.1; margin:8px 0;">
                ${_fmtSec(st.remSec)}
              </div>
              <div style="height:12px; background:rgba(148,163,184,0.25); border-radius:999px; overflow:hidden; margin:6px 0 12px;">
                <div id="phMpBarFill" style="height:100%; width:${st.doneAll ? 0 : pctRem}%; background:${curPh.color}; transition:width 0.4s linear;"></div>
              </div>
              <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
                <button type="button" class="btn ${st.running ? 'btn-hint' : 'btn-success'}" style="padding:9px 20px; font-size:0.95rem; font-weight:900;" onclick="window.PH_TBI_256.toggleTimer()">
                  ${st.running ? '⏸ Pause' : (st.doneAll ? '🔁 Recommencer' : '▶ Démarrer')}
                </button>
                <button type="button" class="btn btn-primary" style="padding:9px 14px; font-size:0.86rem;" onclick="window.PH_TBI_256.nextPhase()">⏭ Phase suivante</button>
                <button type="button" class="btn btn-secondary" style="padding:9px 13px; font-size:0.86rem;" onclick="window.PH_TBI_256.resetTimer()">↺ Reset</button>
              </div>
            </div>

            <!-- Liste éditable des phases -->
            <div style="display:flex; flex-direction:column; gap:6px; max-height:190px; overflow:auto;">
              ${st.phases.map((p, idx) => {
                const isCur = !st.doneAll && idx === st.curPhaseIdx;
                const isDone = st.doneAll || idx < st.curPhaseIdx;
                return `<div style="display:flex; align-items:center; gap:7px; padding:6px 9px; border-radius:10px; border:1.5px solid ${isCur ? p.color : 'var(--border-color,#cbd5e1)'}; background:${isCur ? 'rgba(79,70,229,0.1)' : 'var(--bg-subtle,#f8fafc)'};">
                  <span style="width:22px; height:22px; border-radius:50%; background:${isDone ? '#16a34a' : p.color}; color:#fff; font-weight:900; font-size:0.74rem; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;">${isDone ? '✓' : idx + 1}</span>
                  <input type="text" value="${esc(p.name)}" onchange="window.PH_TBI_256.editPhase(${idx},'name',this.value)" style="flex:1; min-width:120px; padding:3px 7px; border:1px solid var(--border-color,#cbd5e1); border-radius:7px; font-size:0.8rem; font-weight:800; background:var(--bg-card,#ffffff); color:var(--text-main,#0f172a);">
                  <input type="number" min="1" max="60" value="${p.min}" onchange="window.PH_TBI_256.editPhase(${idx},'min',Number(this.value))" style="width:52px; padding:3px 5px; border:1px solid var(--border-color,#cbd5e1); border-radius:7px; font-size:0.8rem; font-weight:900; text-align:center; background:var(--bg-card,#ffffff); color:var(--text-main,#0f172a);">
                  <span style="font-size:0.75rem; font-weight:800; color:var(--text-muted,#64748b);">min</span>
                  ${st.phases.length > 1 ? `<button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.72rem;" onclick="window.PH_TBI_256.delPhase(${idx})">✕</button>` : ''}
                </div>`;
              }).join('')}
            </div>
          </div>

        </div>
      </div>`;

    _updateSoundMeterDom();
  }

  window.PH_TBI_256 = {
    open: openModal,
    close: closeModal,
    toggleMic,
    loadPreset,
    toggleTimer,
    nextPhase,
    resetTimer,
    resetAlerts: () => { st.alertsCount = 0; renderOverlay(); },
    setOpt: (k, v) => { st[k] = v; _updateSoundMeterDom(); },
    setManualLevel: (v) => { st.level = v; _updateSoundMeterDom(); },
    addPhase: () => {
      if (st.phases.length >= 6) return;
      const cols = ['#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#dc2626'];
      st.phases.push({ name: `Étape ${st.phases.length + 1}`, min: 5, color: cols[st.phases.length % cols.length] });
      renderOverlay();
    },
    delPhase: (idx) => {
      if (st.phases.length <= 1) return;
      st.phases.splice(idx, 1);
      if (st.curPhaseIdx >= st.phases.length) st.curPhaseIdx = st.phases.length - 1;
      resetTimer();
    },
    editPhase: (idx, field, val) => {
      if (!st.phases[idx]) return;
      if (field === 'min') {
        st.phases[idx].min = Math.max(1, Math.min(60, Number(val) || 1));
        if (idx === st.curPhaseIdx && !st.running) st.remSec = st.phases[idx].min * 60;
      } else {
        st.phases[idx].name = String(val || '').trim() || `Étape ${idx + 1}`;
      }
      renderOverlay();
    }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_sonometre_v256',
      cat: '🎙️ TBI',
      icon: '🎙️',
      label: 'Sonomètre Visuel & Minuteur Multi-Phases TBI (100 % local)',
      kw: 'sonometre bruit micro vu metre minuteur multi phases chrono ilots silence tbi',
      run: openModal
    });
  }
})();
