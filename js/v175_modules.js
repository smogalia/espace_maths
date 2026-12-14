/* ==========================================================================
 * MODULES PÉDAGOGIQUES v175 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   🥤 Animation « La Moyenne par Égalisation » (Verres / Pots de miel)
 *      Transvasement progressif animé + ligne de niveau moyen + bilan calcul
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  const moySt = {
    theme: 'jus',       // 'jus' (verres gradués cL) | 'miel' (pots de miel Paul Hermann)
    vals: [4, 14, 6, 12], // 3 à 6 récipients (max 20)
    progress: 0,        // 0 = état initial, 1 = égalisation complète (moyenne)
    animating: false,
    rafId: null,
    showLine: true
  };

  function stopMoyAnim() {
    if (moySt.rafId) {
      cancelAnimationFrame(moySt.rafId);
      moySt.rafId = null;
    }
    moySt.animating = false;
  }

  function startMoyEqualize(toEqual) {
    stopMoyAnim();
    const target = toEqual ? 1 : 0;
    const startVal = moySt.progress;
    if (Math.abs(target - startVal) < 0.005) {
      moySt.progress = target;
      renderAllMoyViews();
      return;
    }
    moySt.animating = true;
    const durMs = 1500;
    const t0 = performance.now();

    function tick(now) {
      const raw = Math.min(1, (now - t0) / durMs);
      // Easing cubique doux pour voir le liquide monter/descendre naturellement
      const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      moySt.progress = startVal + (target - startVal) * eased;
      renderAllMoyViews();
      if (raw < 1 && moySt.animating) {
        moySt.rafId = requestAnimationFrame(tick);
      } else {
        moySt.progress = target;
        moySt.animating = false;
        moySt.rafId = null;
        renderAllMoyViews();
      }
    }
    moySt.rafId = requestAnimationFrame(tick);
  }

  function renderAllMoyViews() {
    refreshManip();
    const standalone = document.getElementById('moyAnimModalBody');
    if (standalone && document.getElementById('moyAnimOverlay')?.style.display === 'flex') {
      standalone.innerHTML = buildMoyAnimHtml();
    }
  }

  function buildMoyAnimHtml() {
    const vals = moySt.vals;
    const n = vals.length;
    const sum = vals.reduce((s, v) => s + v, 0);
    const mean = sum / n;
    const p = moySt.progress;
    const isMiel = moySt.theme === 'miel';
    const unit = isMiel ? 'pots' : 'cL';
    const fmt = (num) => (Math.round(num * 100) / 100).toString().replace('.', ',');

    // Dimensions SVG des verres / pots
    const W = 560, H = 250;
    const maxCap = 20;
    const glassW = Math.min(64, Math.floor(420 / n) - 14);
    const glassH = 155;
    const topY = 42;
    const botY = topY + glassH;
    const totalSpan = n * glassW + (n - 1) * 18;
    const startX = Math.round((W - totalSpan) / 2);

    const liquidFill = isMiel ? '#f59e0b' : '#38bdf8';
    const liquidTop  = isMiel ? '#fde68a' : '#bae6fd';
    const glassStroke = isMiel ? '#92400e' : '#1e3a8a';

    // Calcul des positions des centres des récipients
    const centers = vals.map((_, i) => startX + i * (glassW + 18) + glassW / 2);
    const curLevels = vals.map(v => v + (mean - v) * p);

    // Flèches / jets de transvasement visibles pendant l'animation (0.05 < p < 0.95)
    let transfersSvg = '';
    if (p > 0.04 && p < 0.96) {
      const donors = [];
      const receivers = [];
      vals.forEach((v, i) => {
        if (v > mean + 0.05) donors.push(i);
        else if (v < mean - 0.05) receivers.push(i);
      });
      const pairs = Math.min(donors.length, receivers.length);
      for (let k = 0; k < pairs; k++) {
        const dIdx = donors[k], rIdx = receivers[k];
        const x1 = centers[dIdx], x2 = centers[rIdx];
        const midX = (x1 + x2) / 2;
        const arcY = 14;
        transfersSvg += `
          <path d="M ${x1},${topY - 2} Q ${midX},${arcY} ${x2},${topY - 2}" fill="none" stroke="${liquidFill}" stroke-width="3.2" stroke-dasharray="6,4"/>
          <circle cx="${x2}" cy="${topY + 6}" r="4.5" fill="${liquidFill}"/>`;
      }
    }

    // Graduations latérales
    let gradSvg = '';
    [0, 5, 10, 15, 20].forEach(g => {
      const gy = botY - (g / maxCap) * glassH;
      gradSvg += `
        <line x1="${startX - 14}" y1="${gy.toFixed(1)}" x2="${startX + totalSpan + 10}" y2="${gy.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>
        <text x="${startX - 18}" y="${(gy + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="800" fill="#64748b">${g}</text>`;
    });

    // Récipients SVG
    let glassesSvg = '';
    curLevels.forEach((lvl, i) => {
      const gx = startX + i * (glassW + 18);
      const cx = gx + glassW / 2;
      const liqH = Math.max(0, Math.min(glassH, (lvl / maxCap) * glassH));
      const liqY = botY - liqH;
      const initV = vals[i];
      const delta = lvl - initV;

      glassesSvg += `
        <!-- Liquide -->
        <rect x="${gx + 2}" y="${liqY.toFixed(1)}" width="${glassW - 4}" height="${liqH.toFixed(1)}" rx="3" fill="${liquidFill}" opacity="0.88"/>
        ${liqH > 3 ? `<ellipse cx="${cx}" cy="${liqY.toFixed(1)}" rx="${(glassW - 4) / 2}" ry="3.2" fill="${liquidTop}"/>` : ''}
        <!-- Contour verre / pot -->
        <path d="M ${gx},${topY} L ${gx},${botY} Q ${gx},${botY + 6} ${gx + 6},${botY + 6} L ${gx + glassW - 6},${botY + 6} Q ${gx + glassW},${botY + 6} ${gx + glassW},${botY} L ${gx + glassW},${topY}" fill="none" stroke="${glassStroke}" stroke-width="2.6"/>
        ${isMiel ? `<rect x="${gx - 2}" y="${topY - 5}" width="${glassW + 4}" height="6" rx="2" fill="#d97706"/>` : ''}
        <!-- Niveau actuel au-dessus -->
        <text x="${cx}" y="${Math.max(28, liqY - 7).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0f172a">${fmt(lvl)}</text>
        <!-- Étiquette sous le récipient -->
        <text x="${cx}" y="${botY + 22}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#334155">${isMiel ? 'Pot' : 'Verre'} ${i + 1}</text>
        <text x="${cx}" y="${botY + 35}" text-anchor="middle" font-size="9" font-weight="800" fill="${Math.abs(delta) < 0.05 ? '#64748b' : (delta > 0 ? '#15803d' : '#b91c1c')}">
          ${p < 0.02 ? `Départ : ${initV}` : (Math.abs(delta) < 0.05 ? `= ${initV}` : (delta > 0 ? `+${fmt(delta)}` : `${fmt(delta)}`))}
        </text>`;
    });

    // Ligne horizontale de la moyenne
    const meanY = botY - (mean / maxCap) * glassH;
    const meanLineSvg = moySt.showLine ? `
      <line x1="${startX - 12}" y1="${meanY.toFixed(1)}" x2="${startX + totalSpan + 14}" y2="${meanY.toFixed(1)}" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="7,4"/>
      <rect x="${startX + totalSpan + 16}" y="${(meanY - 11).toFixed(1)}" width="84" height="22" rx="11" fill="#dc2626"/>
      <text x="${startX + totalSpan + 58}" y="${(meanY + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ffffff">Moy. ${fmt(mean)}</text>` : '';

    return `
      <!-- Barre de réglages & présets -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 13px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${!isMiel ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.8rem;" onclick="mMoyTheme('jus')">🥤 Verres de jus (cL)</button>
          <button type="button" class="btn ${isMiel ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.8rem;" onclick="mMoyTheme('miel')">🍯 Pots de miel (Paul Hermann)</button>
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mMoyPreset([4,14,6,12])">4 verres (4;14;6;12)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mMoyPreset([3,6,15])">3 verres (3;6;15)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mMoyPreset([2,18,4,8,8])">5 verres (2;18;4;8;8)</button>
        </div>
      </div>

      <!-- Curseurs individuels pour chaque récipient -->
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(105px, 1fr)); gap:7px;">
        ${vals.map((v, i) => `
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:6px 8px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#64748b;">${isMiel ? '🍯 Pot' : '🥤 Verre'} ${i + 1}</div>
            <div style="font-size:1.05rem; font-weight:900; color:#0f172a;">${v} ${unit}</div>
            <input type="range" min="0" max="20" step="1" value="${v}" style="width:100%;" oninput="mMoySetVal(${i}, this.value)">
          </div>`).join('')}
      </div>

      <!-- Scène SVG animée -->
      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:8px;">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-height:245px; height:auto; display:block;">
          ${gradSvg}
          ${transfersSvg}
          ${glassesSvg}
          ${meanLineSvg}
        </svg>
      </div>

      <!-- Contrôles d'animation (Transvaser / Égaliser <-> État initial) -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#eff6ff; border:1.8px solid #60a5fa; border-radius:13px; padding:10px 14px;">
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="padding:7px 14px; font-size:0.88rem;" onclick="mMoyAnimate(true)">🌊 Égaliser les niveaux (Anim.)</button>
          <button type="button" class="btn btn-secondary" style="padding:7px 12px; font-size:0.84rem;" onclick="mMoyAnimate(false)">↺ Niveaux de départ</button>
          <button type="button" class="btn btn-secondary" style="padding:7px 11px; font-size:0.82rem;" onclick="mMoyToggleLine()">${moySt.showLine ? '🙈 Masquer ligne moyenne' : '📏 Ligne moyenne'}</button>
        </div>
        <div style="display:flex; align-items:center; gap:6px; font-size:0.8rem; font-weight:800; color:#1e3a8a;">
          <span>Transvasement :</span>
          <input type="range" min="0" max="100" value="${Math.round(p * 100)}" style="width:110px;" oninput="mMoyScrub(this.value)">
          <strong>${Math.round(p * 100)} %</strong>
        </div>
      </div>

      <!-- Formule & sens concret -->
      <div style="background:linear-gradient(135deg,#f0fdf4,#fefce8); border:1.8px solid #16a34a; border-radius:13px; padding:11px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div style="font-size:0.86rem; font-weight:800; color:#14532d;">
          💡 <strong>Sens concret :</strong> On verse tout ensemble (${vals.join(' + ')} = <strong>${sum} ${unit}</strong>), puis on partage équitablement en <strong>${n} parts égales</strong>.
        </div>
        <div style="font-size:1rem; font-weight:900; font-family:monospace; background:#ffffff; border:1.5px solid #16a34a; padding:6px 12px; border-radius:10px; color:#14532d;">
          Moyenne = ${sum} ÷ ${n} = <strong>${fmt(mean)} ${unit}</strong>
        </div>
      </div>`;
  }

  function openMoyAnimModal() {
    let ov = document.getElementById('moyAnimOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'moyAnimOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:393; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeMoyAnimModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:860px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.52); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">🥤 Animation : Comprendre la Moyenne par Égalisation (Ch. 8)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeMoyAnimModal()">✕ Fermer</button>
        </div>
        <div id="moyAnimModalBody" style="display:flex; flex-direction:column; gap:11px;">${buildMoyAnimHtml()}</div>
      </div>`;
  }

  function closeMoyAnimModal() {
    stopMoyAnim();
    const ov = document.getElementById('moyAnimOverlay');
    if (ov) ov.style.display = 'none';
  }

  // Enregistrement dans Manipulateurs (22) + Ctrl+K
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'moyverres', label: '🥤 Moyenne (Verres)', render: buildMoyAnimHtml });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_moyverres',
      cat: '🎬 Anim',
      icon: '🥤',
      label: 'Animation Moyenne par Égalisation (Verres de jus / Pots de miel)',
      kw: 'moyenne verres pots miel transvasement egalisation statistiques animation',
      run: openMoyAnimModal
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMoyAnimModal();
  });

  // Expose minimal clean API
  window.openMoyAnimModal = openMoyAnimModal;
  window.closeMoyAnimModal = closeMoyAnimModal;
  window.mMoyTheme = (t) => { stopMoyAnim(); moySt.theme = t; renderAllMoyViews(); };
  window.mMoyPreset = (arr) => { stopMoyAnim(); moySt.vals = arr.slice(); moySt.progress = 0; renderAllMoyViews(); };
  window.mMoySetVal = (i, v) => { stopMoyAnim(); moySt.vals[i] = Math.max(0, Math.min(20, parseInt(v, 10) || 0)); moySt.progress = 0; renderAllMoyViews(); };
  window.mMoyAnimate = (toEq) => startMoyEqualize(toEq);
  window.mMoyScrub = (pct) => { stopMoyAnim(); moySt.progress = Math.max(0, Math.min(1, (parseInt(pct, 10) || 0) / 100)); renderAllMoyViews(); };
  window.mMoyToggleLine = () => { moySt.showLine = !moySt.showLine; renderAllMoyViews(); };
})();
