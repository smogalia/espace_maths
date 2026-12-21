/* ==========================================================================
 * 📍 ATELIER INTERACTIF : REPÉRAGE & TRANSFORMATIONS SUR QUADRILLAGE (v278)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • Clic / toucher direct sur le repère orthonormé (-5..+5 × -5..+5)
 *   • 4 modes : Placer M(x;y) • Symétrie axiale • Symétrie centrale • Translation
 *   • Diagnostic d'erreur précis (inversion abscisse/ordonnée, signe, demi-tour)
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_reperage_stats_v1';
  const MODES = [
    { id: 'point',   label: '📍 Placer un point' },
    { id: 'sym_ax',  label: '🪞 Symétrie axiale' },
    { id: 'sym_cen', label: '🔄 Symétrie centrale' },
    { id: 'trans',   label: '➡️ Translation' },
    { id: 'mix',     label: '🎲 Mix 4 modes' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3);
    } catch (e) {}
  }

  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') return { ok: Number(p.ok) || 0, total: Number(p.total) || 0, bestStreak: Number(p.bestStreak) || 0 };
    } catch (e) {}
    return { ok: 0, total: 0, bestStreak: 0 };
  }

  function saveStats(s) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
  }

  const st = {
    targetId: 'stuReperageWrap',
    mode: 'point',
    task: null,
    picked: null,     // { x, y }
    checked: false,
    isOk: false,
    feedback: '',
    streak: 0,
    stats: loadStats()
  };

  function makeTask(forcedMode) {
    const modePool = ['point', 'sym_ax', 'sym_cen', 'trans'];
    const m = (forcedMode && forcedMode !== 'mix') ? forcedMode : pick(modePool);

    if (m === 'point') {
      let x = rInt(-4, 4), y = rInt(-4, 4);
      if (x === 0 && y === 0) x = 2;
      if (x === y) y = -x || 2;
      return {
        kind: 'point',
        prompt: `Clique sur l’intersection correspondant au point <strong>A (${x} ; ${y})</strong>`,
        sub: 'Rappel : le 1er nombre (abscisse x) se lit horizontalement, le 2e (ordonnée y) verticalement.',
        target: { x, y },
        src: null
      };
    }

    if (m === 'sym_ax') {
      const axis = pick(['Ox', 'Oy']);
      const sx = rInt(-4, 4) || 2;
      const sy = rInt(-4, 4) || -2;
      const tx = axis === 'Ox' ? sx : -sx;
      const ty = axis === 'Ox' ? -sy : sy;
      return {
        kind: 'sym_ax',
        axis,
        prompt: axis === 'Ox'
          ? `Place l’image <strong>M′</strong> de <strong>M (${sx} ; ${sy})</strong> par la symétrie d’axe <strong>(Ox)</strong> (axe horizontal rouge)`
          : `Place l’image <strong>M′</strong> de <strong>M (${sx} ; ${sy})</strong> par la symétrie d’axe <strong>(Oy)</strong> (axe vertical rouge)`,
        sub: 'Pliage le long de l’axe rouge : même distance de chaque côté, perpendiculairement à l’axe.',
        src: { x: sx, y: sy },
        target: { x: tx, y: ty }
      };
    }

    if (m === 'sym_cen') {
      let sx = rInt(-4, 4), sy = rInt(-4, 4);
      if (sx === 0 && sy === 0) { sx = 2; sy = 3; }
      return {
        kind: 'sym_cen',
        prompt: `Place l’image <strong>M′</strong> de <strong>M (${sx} ; ${sy})</strong> par la symétrie centrale de centre <strong>O (0 ; 0)</strong>`,
        sub: 'Demi-tour de 180° autour de l’origine O : O est le milieu du segment [MM′].',
        src: { x: sx, y: sy },
        target: { x: -sx, y: -sy }
      };
    }

    // Translation
    const dx = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const dy = pick([-3, -2, -1, 1, 2, 3]);
    const sx = rInt(Math.max(-4, -4 - dx), Math.min(4, 4 - dx));
    const sy = rInt(Math.max(-4, -4 - dy), Math.min(4, 4 - dy));
    return {
      kind: 'trans',
      dx, dy,
      prompt: `Place l’image <strong>M′</strong> de <strong>M (${sx} ; ${sy})</strong> par la translation de la flèche verte (${dx >= 0 ? '+' : '−'}${Math.abs(dx)} horizontal ; ${dy >= 0 ? '+' : '−'}${Math.abs(dy)} vertical)`,
      sub: 'On glisse le point M exactement comme la flèche verte (même direction, même sens, même longueur).',
      src: { x: sx, y: sy },
      target: { x: sx + dx, y: sy + dy }
    };
  }

  // Coordonnées SVG : viewBox 360 x 360, centre (180, 180), pas 28 px pour [-5..+5]
  const ORIGIN = 180;
  const STEP = 28;
  const toSvgX = (x) => ORIGIN + x * STEP;
  const toSvgY = (y) => ORIGIN - y * STEP;

  function buildGridSvg(task) {
    let lines = '';
    for (let i = -5; i <= 5; i++) {
      const px = toSvgX(i);
      const py = toSvgY(i);
      const isMainX = i === 0;
      const isAxRed = (task.kind === 'sym_ax' && ((task.axis === 'Oy' && i === 0) || (task.axis === 'Ox' && i === 0)));
      lines += `<line x1="${px}" y1="40" x2="${px}" y2="320" stroke="${(task.kind === 'sym_ax' && task.axis === 'Oy' && isMainX) ? '#dc2626' : (isMainX ? '#0f172a' : '#cbd5e1')}" stroke-width="${isMainX ? (isAxRed && task.axis === 'Oy' ? 3.5 : 2.3) : 1}"/>`;
      lines += `<line x1="40" y1="${py}" x2="320" y2="${py}" stroke="${(task.kind === 'sym_ax' && task.axis === 'Ox' && isMainX) ? '#dc2626' : (isMainX ? '#0f172a' : '#cbd5e1')}" stroke-width="${isMainX ? (isAxRed && task.axis === 'Ox' ? 3.5 : 2.3) : 1}"/>`;
      if (i !== 0 && i >= -4 && i <= 4) {
        lines += `<text x="${px}" y="${ORIGIN + 14}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">${i}</text>`;
        lines += `<text x="${ORIGIN - 10}" y="${py + 3.5}" text-anchor="end" font-size="9.5" font-weight="800" fill="#475569">${i}</text>`;
      }
    }

    let overlay = '';
    // Flèche de translation depuis O (0;0) -> (dx;dy)
    if (task.kind === 'trans') {
      const x1 = toSvgX(0), y1 = toSvgY(0), x2 = toSvgX(task.dx), y2 = toSvgY(task.dy);
      overlay += `<defs><marker id="phRepArrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#16a34a"/></marker></defs>`;
      overlay += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#16a34a" stroke-width="3.2" marker-end="url(#phRepArrG)"/>`;
    }

    // Point source M
    if (task.src) {
      const sx = toSvgX(task.src.x), sy = toSvgY(task.src.y);
      overlay += `<circle cx="${sx}" cy="${sy}" r="6.5" fill="#2563eb" stroke="#ffffff" stroke-width="2"/>`;
      overlay += `<text x="${sx + 9}" y="${sy - 8}" font-size="11.5" font-weight="900" fill="#1d4ed8">M</text>`;
    }

    // Correction tracée
    if (st.checked) {
      const tx = toSvgX(task.target.x), ty = toSvgY(task.target.y);
      if (task.kind === 'point') {
        overlay += `<line x1="${tx}" y1="${ty}" x2="${tx}" y2="${ORIGIN}" stroke="#16a34a" stroke-width="1.8" stroke-dasharray="4,3"/>`;
        overlay += `<line x1="${tx}" y1="${ty}" x2="${ORIGIN}" y2="${ty}" stroke="#16a34a" stroke-width="1.8" stroke-dasharray="4,3"/>`;
      } else if (task.src) {
        const sx = toSvgX(task.src.x), sy = toSvgY(task.src.y);
        if (task.kind === 'trans') {
          overlay += `<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#16a34a" stroke-width="2.4" stroke-dasharray="5,3"/>`;
        } else {
          overlay += `<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="#16a34a" stroke-width="2" stroke-dasharray="4,3"/>`;
        }
      }
      overlay += `<circle cx="${tx}" cy="${ty}" r="7.5" fill="#16a34a" stroke="#ffffff" stroke-width="2.2"/>`;
      overlay += `<text x="${tx + 10}" y="${ty + 14}" font-size="11.5" font-weight="900" fill="#15803d">✓ ${task.kind === 'point' ? 'A' : 'M′'}</text>`;
    }

    // Marqueur cliqué par l'élève
    if (st.picked) {
      const px = toSvgX(st.picked.x), py = toSvgY(st.picked.y);
      const col = st.checked ? (st.isOk ? '#16a34a' : '#dc2626') : '#ea580c';
      overlay += `<circle cx="${px}" cy="${py}" r="6.5" fill="${col}" fill-opacity="0.92" stroke="#ffffff" stroke-width="2"/>`;
      if (!st.checked || !st.isOk) {
        overlay += `<text x="${px - 10}" y="${py - 9}" text-anchor="end" font-size="10.5" font-weight="900" fill="${col}">(${st.picked.x};${st.picked.y})</text>`;
      }
    }

    return `<svg id="phRepGridSvg" viewBox="0 0 360 360" onclick="window.PH_REPERAGE_278._onSvgClick(event)" style="width:100%; max-width:360px; height:auto; background:#ffffff; border:1.8px solid #94a3b8; border-radius:14px; cursor:crosshair; touch-action:manipulation; display:block; margin:0 auto;" role="img" aria-label="Repère orthonormé cliquable">
      ${lines}
      <polygon points="326,180 317,175 317,185" fill="${task.kind === 'sym_ax' && task.axis === 'Ox' ? '#dc2626' : '#0f172a'}"/>
      <polygon points="180,34 175,43 185,43" fill="${task.kind === 'sym_ax' && task.axis === 'Oy' ? '#dc2626' : '#0f172a'}"/>
      <text x="331" y="184" font-size="12" font-weight="900" fill="${task.kind === 'sym_ax' && task.axis === 'Ox' ? '#dc2626' : '#0f172a'}">x</text>
      <text x="180" y="25" text-anchor="middle" font-size="12" font-weight="900" fill="${task.kind === 'sym_ax' && task.axis === 'Oy' ? '#dc2626' : '#0f172a'}">y</text>
      <text x="${ORIGIN - 11}" y="${ORIGIN + 14}" text-anchor="end" font-size="10" font-weight="900" fill="#0f172a">O</text>
      ${task.kind === 'sym_cen' ? `<circle cx="${ORIGIN}" cy="${ORIGIN}" r="5.5" fill="#dc2626" stroke="#ffffff" stroke-width="1.5"/>` : ''}
      ${overlay}
    </svg>`;
  }

  function diagnoseMiss(task, p) {
    const t = task.target;
    if (task.kind === 'point' && p.x === t.y && p.y === t.x && t.x !== t.y) {
      return `Piège classique ! Tu as inversé l’abscisse (${t.x}) et l’ordonnée (${t.y}). On avance d’abord sur l’axe horizontal (x), puis on monte/descend sur l’axe vertical (y) !`;
    }
    if (task.kind === 'sym_ax' && p.x === -t.x && p.y === -t.y) {
      return `Tu as fait une symétrie centrale autour de O au lieu d’une symétrie axiale par rapport à (${task.axis}) !`;
    }
    if (task.kind === 'sym_cen' && ((p.x === task.src.x && p.y === -task.src.y) || (p.x === -task.src.x && p.y === task.src.y))) {
      return `Pour une symétrie centrale de centre O, les DEUX coordonnées changent de signe : (${task.src.x} ; ${task.src.y}) → (${t.x} ; ${t.y}).`;
    }
    if (task.kind === 'trans' && p.x === task.src.x - task.dx && p.y === task.src.y - task.dy) {
      return `Tu es parti dans le sens opposé de la flèche verte ! Il fallait ajouter (${task.dx} ; ${task.dy}).`;
    }
    return `La bonne position était (${t.x} ; ${t.y}) (pastille verte ✓). Tu avais cliqué sur (${p.x} ; ${p.y}).`;
  }

  function validateAnswer() {
    if (!st.task || !st.picked || st.checked) return;
    st.checked = true;
    st.isOk = (st.picked.x === st.task.target.x && st.picked.y === st.task.target.y);
    st.stats.total++;
    if (st.isOk) {
      st.stats.ok++;
      st.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.feedback = `🎉 Exact ! (${st.task.target.x} ; ${st.task.target.y}) est parfaitement placé (+20 XP) !`;
      beep(880, 0.12);
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_reperage_geo', 20, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('REPERAGE_GEO', st.task.kind.toUpperCase(), 1, 1, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.streak = 0;
      st.feedback = `❌ Pas tout à fait : ${diagnoseMiss(st.task, st.picked)}`;
      beep(220, 0.14);
    }
    saveStats(st.stats);
    renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);

    host.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <strong style="font-size:1.02rem; color:#1e1b4b;">📍 Repérage &amp; Transformations sur Quadrillage</strong>
          <div style="font-size:0.78rem; color:#475569; font-weight:700;">Clique directement sur l’intersection du repère pour placer le point !</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#eef2ff; color:#312e81;">✅ ${st.stats.ok} / ${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 Série ×${st.streak}</span>` : ''}
        </div>
      </div>

      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem; font-weight:800;" onclick="window.PH_REPERAGE_278._setMode('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div style="background:#eef2ff; border:1.6px solid #a5b4fc; border-left:5px solid #4f46e5; border-radius:12px; padding:9px 13px;">
        <div style="font-size:0.95rem; font-weight:900; color:#1e1b4b;">${st.task.prompt}</div>
        <div style="font-size:0.78rem; font-weight:700; color:#334155; margin-top:3px;">💡 ${esc(st.task.sub)}</div>
      </div>

      <div style="display:flex; flex-direction:column; align-items:center; gap:9px;">
        ${buildGridSvg(st.task)}
        <div style="font-size:0.84rem; font-weight:800; color:#334155;">
          ${st.picked ? `Point choisi : <strong>(${st.picked.x} ; ${st.picked.y})</strong>` : '👆 Touche ou clique une intersection du quadrillage'}
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          ${!st.checked
            ? `<button type="button" class="btn btn-success" ${!st.picked ? 'disabled' : ''} style="padding:8px 18px; font-weight:900;" onclick="window.PH_REPERAGE_278.check()">✅ Vérifier ma position</button>`
            : `<button type="button" class="btn btn-primary" style="padding:8px 18px; font-weight:900;" onclick="window.PH_REPERAGE_278.next()">🎲 Question suivante →</button>`}
          ${st.picked && !st.checked ? `<button type="button" class="btn btn-secondary" onclick="window.PH_REPERAGE_278._clear()">↺ Effacer le point</button>` : ''}
        </div>
      </div>

      ${st.feedback ? `<div style="padding:9px 12px; border-radius:11px; font-size:0.86rem; font-weight:800; background:${st.isOk ? '#dcfce7' : '#fef2f2'}; color:${st.isOk ? '#14532d' : '#991b1b'}; border:1.6px solid ${st.isOk ? '#16a34a' : '#f87171'};">${esc(st.feedback)}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phReperageOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(defaultMode) {
    if (defaultMode) { st.mode = defaultMode; st.task = makeTask(st.mode); st.picked = null; st.checked = false; st.feedback = ''; }
    let ov = document.getElementById('phReperageOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phReperageOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:484; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:700px; width:100%; max-height:92vh; overflow:auto; padding:16px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:11px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.06rem; color:#1e3a8a;">📍 Atelier Repérage &amp; Transformations sur Quadrillage (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="window.PH_REPERAGE_278.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phReperageTbiHost" style="display:flex; flex-direction:column; gap:10px;"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phReperageTbiHost');
  }

  window.PH_REPERAGE_278 = {
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    check: validateAnswer,
    next: () => { st.task = makeTask(st.mode); st.picked = null; st.checked = false; st.feedback = ''; renderUI(); },
    _clear: () => { st.picked = null; renderUI(); },
    _setMode: (m) => { st.mode = m; st.task = makeTask(m); st.picked = null; st.checked = false; st.feedback = ''; renderUI(); },
    _onSvgClick: (ev) => {
      if (st.checked) return;
      const svg = document.getElementById('phRepGridSvg');
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const vx = ((ev.clientX - rect.left) / rect.width) * 360;
      const vy = ((ev.clientY - rect.top) / rect.height) * 360;
      const gx = Math.max(-5, Math.min(5, Math.round((vx - ORIGIN) / STEP)));
      const gy = Math.max(-5, Math.min(5, Math.round((ORIGIN - vy) / STEP)));
      st.picked = { x: gx, y: gy };
      beep(540, 0.04);
      renderUI();
    }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_reperage_v278',
      cat: '📐 Géom',
      icon: '📍',
      label: 'Atelier Interactif Repérage & Transformations sur Quadrillage',
      kw: 'reperage coordonnees abscisse ordonnee placer point symetrie axiale centrale translation quadrillage',
      run: () => openTbiModal('mix')
    });
  }
})();
