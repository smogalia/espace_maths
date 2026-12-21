/* ==========================================================================
 * 🎭 OUTILS DE PROJECTION TBI : RIDEAU, PROJECTEUR FOCUS (SPOTLIGHT) & ÉCRAN NOIR (v332 / v334)
 * Chargé à la demande sur index.html uniquement (zéro poids sur eleves.html)
 *   • 🎭 Rideau de masquage glissable (Haut / Bas / Gauche / Droite, souris + tactile)
 *   • 🔦 Projecteur Focus (Spotlight circulaire déplaçable, rayons S / M / L)
 *   • ⬛ Écran Noir / Pause instantanée avec horloge discrète (sortie 1 clic ou Échap)
 * ========================================================================== */
(function () {
  'use strict';

  const st = {
    mode: 'off',       // 'off' | 'curtain' | 'spotlight' | 'blackout'
    dir: 'bottom',     // 'bottom' | 'top' | 'left' | 'right'
    pct: 52,           // % de l'écran masqué par le rideau
    dragging: false,
    spotX: 0,
    spotY: 0,
    spotR: 155,        // rayon spotlight (110 | 155 | 220)
    clockTimer: null
  };

  function ensureLayer() {
    let root = document.getElementById('phTbiShadeRoot');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'phTbiShadeRoot';
    root.style.cssText = 'display:none; position:fixed; inset:0; z-index:9400; pointer-events:none; user-select:none;';
    document.body.appendChild(root);

    // Suivi pointeur global (souris + stylet + doigt TBI)
    const onMove = (ev) => {
      if (st.mode === 'off') return;
      const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;

      if (st.mode === 'spotlight') {
        st.spotX = cx;
        st.spotY = cy;
        updateSpotlightCss();
        return;
      }
      if (st.mode === 'curtain' && st.dragging) {
        if (ev.cancelable) ev.preventDefault();
        const w = window.innerWidth || 1;
        const h = window.innerHeight || 1;
        let next = st.pct;
        if (st.dir === 'bottom') next = ((h - cy) / h) * 100;
        else if (st.dir === 'top') next = (cy / h) * 100;
        else if (st.dir === 'right') next = ((w - cx) / w) * 100;
        else next = (cx / w) * 100;
        st.pct = Math.max(4, Math.min(96, Math.round(next * 10) / 10));
        updateCurtainGeometry();
      }
    };

    const onUp = () => { st.dragging = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchend', onUp);
    return root;
  }

  function updateCurtainGeometry() {
    const pane = document.getElementById('phTbiCurtainPane');
    if (!pane) return;
    pane.style.top = ''; pane.style.bottom = ''; pane.style.left = ''; pane.style.right = '';
    pane.style.width = ''; pane.style.height = '';
    if (st.dir === 'bottom') {
      pane.style.left = '0'; pane.style.right = '0'; pane.style.bottom = '0'; pane.style.height = `${st.pct}vh`;
    } else if (st.dir === 'top') {
      pane.style.left = '0'; pane.style.right = '0'; pane.style.top = '0'; pane.style.height = `${st.pct}vh`;
    } else if (st.dir === 'right') {
      pane.style.top = '0'; pane.style.bottom = '0'; pane.style.right = '0'; pane.style.width = `${st.pct}vw`;
    } else {
      pane.style.top = '0'; pane.style.bottom = '0'; pane.style.left = '0'; pane.style.width = `${st.pct}vw`;
    }
  }

  function updateSpotlightCss() {
    const hole = document.getElementById('phTbiSpotPane');
    if (!hole) return;
    hole.style.background = `radial-gradient(circle ${st.spotR}px at ${Math.round(st.spotX)}px ${Math.round(st.spotY)}px, rgba(15,23,42,0) 0%, rgba(15,23,42,0) 86%, rgba(2,6,23,0.92) 100%)`;
  }

  function stopBlackClock() {
    if (st.clockTimer) { clearInterval(st.clockTimer); st.clockTimer = null; }
  }

  function render() {
    const root = ensureLayer();
    stopBlackClock();
    if (st.mode === 'off') {
      root.style.display = 'none';
      root.innerHTML = '';
      return;
    }
    root.style.display = 'block';

    const dockHtml = `
      <div class="ph-tbi-shade-dock" style="pointer-events:auto; position:fixed; bottom:16px; left:50%; transform:translateX(-50%); z-index:9420; background:rgba(15,23,42,0.94); color:#f8fafc; border:1.5px solid #475569; border-radius:999px; padding:6px 12px; display:flex; align-items:center; gap:6px; flex-wrap:wrap; box-shadow:0 12px 32px rgba(0,0,0,0.5); font-size:0.78rem; font-weight:800;">
        <button type="button" class="ph-sh-btn ${st.mode === 'curtain' ? 'is-on' : ''}" onclick="window.PH_TBI_SHADE.open('curtain')">🎭 Rideau</button>
        <button type="button" class="ph-sh-btn ${st.mode === 'spotlight' ? 'is-on' : ''}" onclick="window.PH_TBI_SHADE.open('spotlight')">🔦 Projecteur</button>
        <button type="button" class="ph-sh-btn ${st.mode === 'blackout' ? 'is-on' : ''}" onclick="window.PH_TBI_SHADE.open('blackout')">⬛ Écran noir</button>
        <span style="width:1px; height:16px; background:#475569;"></span>
        ${st.mode === 'curtain' ? `
          <button type="button" class="ph-sh-btn ${st.dir === 'bottom' ? 'is-on' : ''}" title="Masquer le bas" onclick="window.PH_TBI_SHADE._dir('bottom')">⬇ Bas</button>
          <button type="button" class="ph-sh-btn ${st.dir === 'top' ? 'is-on' : ''}" title="Masquer le haut" onclick="window.PH_TBI_SHADE._dir('top')">⬆ Haut</button>
          <button type="button" class="ph-sh-btn ${st.dir === 'right' ? 'is-on' : ''}" title="Masquer la droite" onclick="window.PH_TBI_SHADE._dir('right')">➡ Droite</button>
          <button type="button" class="ph-sh-btn ${st.dir === 'left' ? 'is-on' : ''}" title="Masquer la gauche" onclick="window.PH_TBI_SHADE._dir('left')">⬅ Gauche</button>` : ''}
        ${st.mode === 'spotlight' ? `
          <button type="button" class="ph-sh-btn ${st.spotR === 105 ? 'is-on' : ''}" onclick="window.PH_TBI_SHADE._spotR(105)">S</button>
          <button type="button" class="ph-sh-btn ${st.spotR === 155 ? 'is-on' : ''}" onclick="window.PH_TBI_SHADE._spotR(155)">M</button>
          <button type="button" class="ph-sh-btn ${st.spotR === 225 ? 'is-on' : ''}" onclick="window.PH_TBI_SHADE._spotR(225)">L</button>` : ''}
        <button type="button" class="ph-sh-btn is-close" aria-label="Fermer le masque TBI" onclick="window.PH_TBI_SHADE.close()">✕ Quitter (Échap)</button>
      </div>`;

    if (st.mode === 'curtain') {
      const handlePos = st.dir === 'bottom' ? 'top:0; left:0; right:0; height:22px; cursor:ns-resize;'
        : (st.dir === 'top' ? 'bottom:0; left:0; right:0; height:22px; cursor:ns-resize;'
          : (st.dir === 'right' ? 'top:0; bottom:0; left:0; width:22px; cursor:ew-resize;' : 'top:0; bottom:0; right:0; width:22px; cursor:ew-resize;'));
      root.innerHTML = `
        <div id="phTbiCurtainPane" style="pointer-events:auto; position:fixed; z-index:9405; background:linear-gradient(145deg,#0f172a,#1e293b); border:2px solid #38bdf8; box-shadow:0 0 28px rgba(0,0,0,0.45); display:flex; align-items:center; justify-content:center;">
          <div id="phTbiCurtainHandle" style="position:absolute; ${handlePos} background:rgba(56,189,248,0.28); display:flex; align-items:center; justify-content:center; touch-action:none;" title="Glisser pour dévoiler progressivement">
            <span style="width:52px; height:6px; border-radius:999px; background:#38bdf8; display:inline-block;"></span>
          </div>
          <div style="text-align:center; color:#94a3b8; pointer-events:none; padding:16px;">
            <div style="font-size:1.5rem;">🎭</div>
            <div style="font-size:0.86rem; font-weight:800;">Rideau TBI — Glisse la barre bleue pour dévoiler</div>
          </div>
        </div>
        ${dockHtml}`;
      updateCurtainGeometry();
      const hEl = document.getElementById('phTbiCurtainHandle');
      if (hEl) {
        hEl.addEventListener('mousedown', (e) => { e.preventDefault(); st.dragging = true; });
        hEl.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); st.dragging = true; }, { passive: false });
      }
      return;
    }

    if (st.mode === 'spotlight') {
      if (!st.spotX && !st.spotY) {
        st.spotX = Math.round((window.innerWidth || 1000) / 2);
        st.spotY = Math.round((window.innerHeight || 700) / 2);
      }
      root.innerHTML = `<div id="phTbiSpotPane" style="pointer-events:none; position:fixed; inset:0; z-index:9405;"></div>${dockHtml}`;
      updateSpotlightCss();
      return;
    }

    // Blackout / Pause écran noir
    const fmtNow = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    root.innerHTML = `
      <div onclick="window.PH_TBI_SHADE.close()" style="pointer-events:auto; position:fixed; inset:0; z-index:9405; background:#020617; color:#64748b; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; cursor:pointer;">
        <div id="phTbiBlackClk" style="font-family:monospace; font-size:clamp(2.4rem, 7vw, 4.5rem); font-weight:900; color:#334155;">${fmtNow()}</div>
        <div style="font-size:0.9rem; font-weight:700; color:#475569;">Pause TBI — Clique n’importe où ou appuie sur Échap pour revenir au cours</div>
      </div>
      ${dockHtml}`;
    st.clockTimer = setInterval(() => {
      const c = document.getElementById('phTbiBlackClk');
      if (c) c.textContent = fmtNow();
    }, 5000);
  }

  function openMode(mode) {
    st.mode = (mode === 'spotlight' || mode === 'blackout') ? mode : 'curtain';
    render();
  }

  function closeMode() {
    st.mode = 'off';
    st.dragging = false;
    render();
  }

  window.PH_TBI_SHADE = {
    open: openMode,
    close: closeMode,
    _dir: (d) => { st.dir = d; render(); },
    _spotR: (r) => { st.spotR = r; updateSpotlightCss(); render(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_tbi_rideau_v334',
      cat: '🎭 TBI',
      icon: '🎭',
      label: 'Rideau de Masquage, Projecteur Focus (Spotlight) & Écran Noir TBI',
      kw: 'rideau cache ecran masquage spotlight projecteur focus ecran noir pause tbi',
      run: () => openMode('curtain')
    });
  }
})();
