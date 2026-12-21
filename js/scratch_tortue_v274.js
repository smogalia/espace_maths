/* ==========================================================================
 * 🐢 SIMULATEUR GÉOMÉTRIQUE SCRATCH « TORTUE / LUTIN » (Ch. 18 — v273 / v274)
 * Partagé entre index.html (TBI Prof) et eleves.html (Portail Élèves)
 *   • 8 Défis Brevet guidés (Carré, Triangle équilatéral piège 120°, Hexagone,
 *     Pentagone, Étoile 5 branches 144°, Escalier, Spirale carrée & Libre)
 *   • Affiche l'ANGLE EXTÉRIEUR en temps réel (180° − angle intérieur) !
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.32);
    } catch (e) {}
  }

  const MISSIONS = [
    {
      id: 'sq', title: '1. Carré (4 côtés)',
      goal: 'Trace un carré parfait de côté 90 pas.',
      hint: 'Un carré a 4 côtés égaux et 4 angles de 90° : Répéter 4 fois [ Avancer 90 ; Tourner 90° ].',
      init: { rep: 4, len: 90, ang: 60, dir: 'L', delta: 0, mode: 'poly' },
      check: (s) => s.mode === 'poly' && s.rep === 4 && s.ang === 90 && s.delta === 0 && s.len >= 40
    },
    {
      id: 'tri', title: '2. Triangle équilatéral (Piège Brevet !)',
      goal: 'Trace un triangle équilatéral fermé (3 côtés égaux). Attention à l’angle de rotation du lutin !',
      hint: 'PIÈGE CLASSIQUE ! L’angle intérieur vaut 60°, mais le lutin tourne de l’ANGLE EXTÉRIEUR : 180° − 60° = 120° !',
      init: { rep: 3, len: 100, ang: 60, dir: 'L', delta: 0, mode: 'poly' },
      check: (s) => s.mode === 'poly' && s.rep === 3 && s.ang === 120 && s.delta === 0 && s.len >= 40
    },
    {
      id: 'hex', title: '3. Hexagone régulier (6 côtés)',
      goal: 'Trace un hexagone régulier fermé (6 côtés). Astuce : un tour complet = 360°.',
      hint: '6 répétitions × angle = 360° → angle = 360° ÷ 6 = 60° !',
      init: { rep: 6, len: 65, ang: 90, dir: 'L', delta: 0, mode: 'poly' },
      check: (s) => s.mode === 'poly' && s.rep === 6 && s.ang === 60 && s.delta === 0 && s.len >= 30
    },
    {
      id: 'pent', title: '4. Pentagone régulier (5 côtés)',
      goal: 'Trace un pentagone régulier fermé (5 côtés égaux).',
      hint: 'Un tour complet = 360° : 360° ÷ 5 = 72° !',
      init: { rep: 5, len: 75, ang: 90, dir: 'L', delta: 0, mode: 'poly' },
      check: (s) => s.mode === 'poly' && s.rep === 5 && s.ang === 72 && s.delta === 0 && s.len >= 30
    },
    {
      id: 'star', title: '5. Étoile à 5 branches (Défi Brevet)',
      goal: 'Trace une étoile à 5 branches en 5 segments (2 tours complets = 720°).',
      hint: '5 répétitions pour 2 tours complets (720°) → 720° ÷ 5 = 144° !',
      init: { rep: 5, len: 120, ang: 72, dir: 'R', delta: 0, mode: 'poly' },
      check: (s) => s.mode === 'poly' && s.rep === 5 && s.ang === 144 && s.delta === 0 && s.len >= 50
    },
    {
      id: 'stairs', title: '6. Escalier (4 marches)',
      goal: 'Trace un escalier régulier de 4 marches (Avancer → Tourner 90° gauche → Avancer → Tourner 90° droite).',
      hint: 'Choisis le bloc « Escalier » avec Répéter 4 fois et angle = 90° !',
      init: { rep: 2, len: 35, ang: 90, dir: 'L', delta: 0, mode: 'stairs' },
      check: (s) => s.mode === 'stairs' && s.rep === 4 && s.ang === 90
    },
    {
      id: 'spiral', title: '7. Spirale carrée croissante (Variable)',
      goal: 'Fais grandir le côté de +15 pas à chaque étape pendant 10 répétitions avec un angle de 90° !',
      hint: 'Répéter 10 fois, angle = 90°, et « Ajouter +15 à longueur » !',
      init: { rep: 6, len: 20, ang: 90, dir: 'L', delta: 0, mode: 'poly' },
      check: (s) => s.mode === 'poly' && s.rep >= 10 && s.ang === 90 && s.delta >= 12
    },
    {
      id: 'free', title: '8. 🎨 Mode Création Libre (Bac à sable)',
      goal: 'Expérimente librement les boucles, angles et spirales pour inventer tes propres figures géométriques !',
      hint: 'Essaie Répéter 12 fois, angle 150° ou spirale avec angle 89° !',
      init: { rep: 12, len: 45, ang: 30, dir: 'L', delta: 5, mode: 'poly' },
      check: () => false
    }
  ];

  const st = {
    targetId: 'stuScratchTurtleWrap',
    mIdx: 0,
    rep: 4,
    len: 90,
    ang: 60,
    dir: 'L',    // 'L' (↺ gauche) | 'R' (↻ droite)
    delta: 0,    // +Δ longueur par tour
    mode: 'poly',// 'poly' | 'stairs'
    stepShown: 999,
    animTimer: null,
    showHint: false,
    doneMap: (() => { try { const p = JSON.parse(localStorage.getItem('ph_maths4e_scratch_turtle_done_v1') || '{}'); return (p && typeof p === 'object') ? p : {}; } catch (e) { return {}; } })(),
    fb: '',
    fbOk: false
  };

  function _stopAnim() {
    if (st.animTimer) { clearInterval(st.animTimer); st.animTimer = null; }
  }

  function _loadMission(idx) {
    _stopAnim();
    st.mIdx = (idx + MISSIONS.length) % MISSIONS.length;
    const m = MISSIONS[st.mIdx];
    Object.assign(st, m.init);
    st.stepShown = 999;
    st.showHint = false;
    st.fb = '';
    st.fbOk = false;
  }

  function _traceSegments() {
    const segs = [];
    let x = st.mode === 'stairs' ? 50 : 145;
    let y = st.mode === 'stairs' ? 215 : 175;
    let headingDeg = 0; // 0 = droite (+x)
    let curLen = Math.max(10, Number(st.len) || 50);
    const reps = Math.max(1, Math.min(24, Number(st.rep) || 1));
    const ang = Number(st.ang) || 0;
    const sign = st.dir === 'L' ? -1 : 1; // SVG y vers le bas -> gauche = -angle

    const pushMove = (dist, turnAfterDeg) => {
      const rad = (headingDeg * Math.PI) / 180;
      const nx = x + dist * Math.cos(rad);
      const ny = y + dist * Math.sin(rad);
      segs.push({ x1: x, y1: y, x2: nx, y2: ny, headingBefore: headingDeg, turnDeg: turnAfterDeg });
      x = nx; y = ny;
      headingDeg += turnAfterDeg;
    };

    for (let i = 0; i < reps; i++) {
      if (st.mode === 'stairs') {
        pushMove(curLen, -ang);
        pushMove(curLen, +ang);
      } else {
        pushMove(curLen, sign * ang);
      }
      curLen = Math.max(8, curLen + (Number(st.delta) || 0));
    }

    // Auto-centrage dans le viewBox 360 x 260
    let minX = x, maxX = x, minY = y, maxY = y;
    segs.forEach(s => {
      minX = Math.min(minX, s.x1, s.x2); maxX = Math.max(maxX, s.x1, s.x2);
      minY = Math.min(minY, s.y1, s.y2); maxY = Math.max(maxY, s.y1, s.y2);
    });
    const w = Math.max(40, maxX - minX);
    const h = Math.max(40, maxY - minY);
    const scale = Math.min(1.15, Math.min(280 / w, 195 / h));
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const tx = (px) => 180 + (px - cx) * scale;
    const ty = (py) => 130 + (py - cy) * scale;

    return segs.map(s => ({
      x1: tx(s.x1), y1: ty(s.y1),
      x2: tx(s.x2), y2: ty(s.y2),
      headingBefore: s.headingBefore,
      turnDeg: s.turnDeg
    }));
  }

  function runAnimate() {
    _stopAnim();
    const segs = _traceSegments();
    st.stepShown = 0;
    renderUI();
    st.animTimer = setInterval(() => {
      st.stepShown++;
      beep(420 + (st.stepShown % 8) * 55, 0.05);
      if (st.stepShown >= segs.length) {
        _stopAnim();
        checkMission(true);
      }
      renderUI();
    }, 340);
  }

  function checkMission(silentFail) {
    const m = MISSIONS[st.mIdx];
    if (!m || m.id === 'free') return;
    if (m.check(st)) {
      st.fbOk = true;
      st.fb = `🏆 Bravo ! Défi « ${m.title} » réussi (+25 XP) !`;
      const firstTime = !st.doneMap[m.id];
      st.doneMap[m.id] = true;
      try { localStorage.setItem('ph_maths4e_scratch_turtle_done_v1', JSON.stringify(st.doneMap)); } catch (e) {}
      beep(880, 0.16);
      if (firstTime) {
        try {
          if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
          if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_scratch_tortue', 25, 100);
          if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('SCRATCH_TURTLE', m.id, 1, 1, 100);
          if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
          if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        } catch (e) {}
      }
    } else if (!silentFail) {
      st.fbOk = false;
      st.fb = `🔎 Pas encore la figure attendue ! Observe l’angle extérieur (${st.ang}°) et le nombre de répétitions (${st.rep}), ou affiche l’indice.`;
      beep(220, 0.12);
    }
    renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    const m = MISSIONS[st.mIdx];
    const allSegs = _traceSegments();
    const shown = allSegs.slice(0, Math.min(allSegs.length, st.stepShown));
    const last = shown.length ? shown[shown.length - 1] : { x2: 180, y2: 130, headingBefore: 0, turnDeg: 0 };
    const spriteAngle = shown.length ? (last.headingBefore + last.turnDeg) : 0;
    const totalRot = st.rep * st.ang;
    const interiorAng = (st.ang > 0 && st.ang < 180) ? (180 - st.ang) : null;
    const doneCnt = Object.keys(st.doneMap).length;

    host.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <strong style="font-size:1.02rem; color:#1e1b4b;">🐢 Simulateur Géométrique Scratch « Tortue / Lutin » (Ch. 18)</strong>
          <div style="font-size:0.78rem; color:#475569; font-weight:700;">✅ ${doneCnt} / 7 défis Brevet validés • Comprends enfin l’angle extérieur !</div>
        </div>
        <select class="auto-select" style="padding:5px 9px; font-size:0.8rem; font-weight:800;" onchange="window.PH_SCRATCH_TURTLE._load(Number(this.value))">
          ${MISSIONS.map((it, idx) => `<option value="${idx}" ${idx === st.mIdx ? 'selected' : ''}>${st.doneMap[it.id] ? '✅ ' : ''}${esc(it.title)}</option>`).join('')}
        </select>
      </div>

      <div style="background:#eef2ff; border:1.6px solid #a5b4fc; border-left:5px solid #4f46e5; border-radius:12px; padding:9px 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="font-size:0.86rem; font-weight:800; color:#1e1b4b;">🎯 <strong>Objectif :</strong> ${esc(m.goal)}</span>
        <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.76rem;" onclick="window.PH_SCRATCH_TURTLE._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>
      </div>
      ${st.showHint ? `<div style="background:#fffbeb; border:1.4px solid #fcd34d; color:#92400e; border-radius:10px; padding:8px 11px; font-size:0.82rem; font-weight:800;">💡 ${esc(m.hint)}</div>` : ''}

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:12px; align-items:stretch;">
        <!-- Colonne gauche : Blocs Scratch colorés éditables -->
        <div style="background:#f8fafc; border:1.6px solid #cbd5e1; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:8px;">
          <div style="background:#eab308; color:#422006; font-weight:900; padding:6px 12px; border-radius:12px 12px 6px 6px; font-size:0.82rem;">🚩 Quand ⚑ est cliqué • Stylo en position d’écriture</div>

          <div style="background:#f59e0b; color:#ffffff; font-weight:900; padding:8px 11px; border-radius:9px; font-size:0.84rem; display:flex; flex-direction:column; gap:7px;">
            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
              <span>Répéter</span>
              <input type="number" min="1" max="24" value="${st.rep}" onchange="window.PH_SCRATCH_TURTLE._set('rep', Number(this.value))" style="width:58px; padding:3px 6px; border-radius:7px; border:none; font-weight:900; text-align:center; color:#0f172a;">
              <span>fois</span>
              <select onchange="window.PH_SCRATCH_TURTLE._set('mode', this.value)" style="margin-left:auto; padding:3px 7px; border-radius:7px; border:none; font-weight:800; font-size:0.76rem; color:#0f172a;">
                <option value="poly" ${st.mode === 'poly' ? 'selected' : ''}>Polygone / Spirale</option>
                <option value="stairs" ${st.mode === 'stairs' ? 'selected' : ''}>Escalier</option>
              </select>
            </div>

            <div style="margin-left:14px; display:flex; flex-direction:column; gap:6px;">
              <div style="background:#2563eb; color:#ffffff; padding:7px 10px; border-radius:8px; display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                <span>Avancer de</span>
                <input type="number" min="15" max="150" step="5" value="${st.len}" onchange="window.PH_SCRATCH_TURTLE._set('len', Number(this.value))" style="width:62px; padding:2px 6px; border-radius:6px; border:none; font-weight:900; text-align:center; color:#0f172a;">
                <span>pas</span>
              </div>

              <div style="background:#2563eb; color:#ffffff; padding:7px 10px; border-radius:8px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <span>Tourner</span>
                <button type="button" onclick="window.PH_SCRATCH_TURTLE._set('dir', '${st.dir === 'L' ? 'R' : 'L'}')" style="background:#1e3a8a; color:#fff; border:1px solid #93c5fd; border-radius:6px; padding:2px 7px; font-weight:900; cursor:pointer;">${st.dir === 'L' ? '↺ gauche' : '↻ droite'}</button>
                <span>de</span>
                <input type="number" min="5" max="175" step="1" value="${st.ang}" onchange="window.PH_SCRATCH_TURTLE._set('ang', Number(this.value))" style="width:62px; padding:2px 6px; border-radius:6px; border:none; font-weight:900; text-align:center; color:#0f172a;">
                <span>°</span>
              </div>

              ${st.mode === 'poly' ? `
                <div style="background:#ea580c; color:#ffffff; padding:7px 10px; border-radius:8px; display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                  <span>Ajouter</span>
                  <input type="number" min="-20" max="40" step="5" value="${st.delta}" onchange="window.PH_SCRATCH_TURTLE._set('delta', Number(this.value))" style="width:58px; padding:2px 6px; border-radius:6px; border:none; font-weight:900; text-align:center; color:#0f172a;">
                  <span>à longueur (spirale)</span>
                </div>` : `<div style="background:#2563eb; color:#ffffff; padding:6px 10px; border-radius:8px; font-size:0.8rem;">Avancer de ${st.len} pas • Tourner ↻ de ${st.ang}°</div>`}
            </div>
          </div>

          <!-- Raccourcis angles clés -->
          <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
            <span style="font-size:0.72rem; font-weight:800; color:#64748b;">Angles clés :</span>
            ${[45, 60, 72, 90, 120, 144].map(a => `<button type="button" class="btn ${st.ang === a ? 'btn-primary' : 'btn-secondary'}" style="padding:3px 8px; font-size:0.74rem;" onclick="window.PH_SCRATCH_TURTLE._set('ang', ${a})">${a}°</button>`).join('')}
          </div>

          <div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:4px;">
            <button type="button" class="btn btn-success" style="flex:1; font-weight:900;" onclick="window.PH_SCRATCH_TURTLE.animate()">▶ Exécuter pas-à-pas</button>
            ${m.id !== 'free' ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_SCRATCH_TURTLE.check()">✅ Vérifier</button>` : ''}
          </div>
        </div>

        <!-- Colonne droite : Scène SVG + Analyse géométrique -->
        <div style="background:#ffffff; border:1.6px solid #cbd5e1; border-radius:14px; padding:10px; display:flex; flex-direction:column; gap:8px; align-items:center; justify-content:space-between;">
          <svg viewBox="0 0 360 260" style="width:100%; max-width:360px; height:auto; background:#f8fafc; border:1.4px solid #e2e8f0; border-radius:11px;" role="img" aria-label="Tracé du lutin Scratch">
            <!-- Quadrillage léger -->
            ${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40}" y2="260" stroke="#e2e8f0" stroke-width="1"/>`).join('')}
            ${Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 40}" x2="360" y2="${i * 40}" stroke="#e2e8f0" stroke-width="1"/>`).join('')}
            <!-- Segments tracés -->
            ${shown.map((s, idx) => `<line x1="${s.x1.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${s.x2.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${idx === shown.length - 1 ? '#ea580c' : '#2563eb'}" stroke-width="3" stroke-linecap="round"/>`).join('')}
            <!-- Point de départ -->
            ${shown.length ? `<circle cx="${shown[0].x1.toFixed(1)}" cy="${shown[0].y1.toFixed(1)}" r="4.5" fill="#16a34a"/>` : ''}
            <!-- Lutin Tortue orienté -->
            <g transform="translate(${last.x2.toFixed(1)},${last.y2.toFixed(1)}) rotate(${spriteAngle.toFixed(1)})">
              <polygon points="12,0 -8,-7 -4,0 -8,7" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/>
            </g>
          </svg>

          <div style="width:100%; display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px; font-size:0.78rem; font-weight:800; background:#f8fafc; border:1px solid #e2e8f0; border-radius:9px; padding:7px 10px; color:#334155;">
            <span>🔄 Angle extérieur : <strong style="color:#dc2626;">${st.ang}°</strong></span>
            ${interiorAng !== null && st.mode === 'poly' ? `<span>📐 Angle intérieur : <strong style="color:#15803d;">${interiorAng}°</strong></span>` : ''}
            <span>🎯 Total tourné : <strong style="color:#4338ca;">${totalRot}°</strong></span>
          </div>
        </div>
      </div>

      ${st.fb ? `<div style="padding:9px 12px; border-radius:11px; font-size:0.86rem; font-weight:800; background:${st.fbOk ? '#dcfce7' : '#fffbeb'}; color:${st.fbOk ? '#14532d' : '#92400e'}; border:1.6px solid ${st.fbOk ? '#16a34a' : '#f59e0b'};">${esc(st.fb)}</div>` : ''}`;
  }

  function openTbiModal() {
    let ov = document.getElementById('phScratchTurtleOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phScratchTurtleOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:482; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) { _stopAnim(); ov.style.display = 'none'; } });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:900px; width:100%; max-height:92vh; overflow:auto; padding:16px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.06rem; color:#1e3a8a;">🐢 Simulateur Géométrique Scratch « Tortue / Lutin » (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phScratchTurtleOverlay').style.display='none'">✕ Fermer</button>
        </div>
        <div id="phScratchTurtleTbiHost" style="display:flex; flex-direction:column; gap:11px;"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phScratchTurtleTbiHost');
  }

  function closeTbiModal() {
    _stopAnim();
    const ov = document.getElementById('phScratchTurtleOverlay');
    if (ov) ov.style.display = 'none';
  }
  window.PH_SCRATCH_TURTLE = {
    render: renderUI,
    closeTbi: closeTbiModal,
    openTbi: openTbiModal,
    animate: runAnimate,
    check: () => checkMission(false),
    _load: (i) => { _loadMission(i); renderUI(); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _set: (k, v) => {
      _stopAnim();
      st[k] = v;
      st.stepShown = 999;
      st.fb = '';
      renderUI();
    }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_scratch_turtle_v274',
      cat: '🐢 Scratch',
      icon: '🐢',
      label: 'Simulateur Géométrique Scratch « Tortue / Lutin » (8 Défis Brevet)',
      kw: 'scratch tortue lutin polygone angle exterieur triangle equilateral 120 etoile spirale',
      run: openTbiModal
    });
  }
})();
