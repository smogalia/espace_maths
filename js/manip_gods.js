/* ==========================================================================
 * ATELIERS INTERACTIFS VISUELS « GODS OF MATH » — COLLÈGE PAUL HERMANN (v229)
 * Partagé entre index.html (TBI Prof) et eleves.html (Portail Élèves)
 *   1. 💥 Atelier Carrelage & Diviseurs / PGCD (« Crac ! » + Coût + Historique)
 *   2. 🌳 Arbre Interactif de Décomposition en Facteurs Premiers (10 Q + Clavier)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const refresh = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function playTone(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.38);
    } catch (e) {}
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a)) || 1;
    b = Math.abs(Math.round(b)) || 1;
    while (b) { const t = b; b = a % b; a = t; }
    return a;
  }

  function isPrime(n) {
    n = Math.floor(Number(n) || 0);
    if (n < 2) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;
    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  }

  function smallestFactor(n) {
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) return d;
    }
    return n;
  }

  /* ==========================================================================
   * 1. 💥 ATELIER CARRELAGE & DIVISEURS / PGCD (Ch. 14 Arithmétique)
   * ========================================================================== */
  const carSt = {
    roomW: 18,
    roomH: 18,
    tileW: 5,
    tileH: 5,
    lockSquare: true,
    price: 3.10,
    motif: 0, // 0: fleur bleue/jaune | 1: étoile terracotta | 2: losange vert
    placed: [], // [{x, y}] in dm
    cracked: null, // {x, y}
    brokenCount: 0,
    msg: 'Clique sur « + Poser 1 carreau » ou « ⚡ Pose automatique » pour paver la pièce sans découpe !',
    msgType: 'info', // 'info' | 'err' | 'ok'
    showPgcdHint: false,
    history: [] // [{ room, tile, count, cost, ok }]
  };

  function carNextPos() {
    const colsPerRow = Math.ceil(carSt.roomW / carSt.tileW);
    const idx = carSt.placed.length;
    const col = idx % colsPerRow;
    const row = Math.floor(idx / colsPerRow);
    const x = col * carSt.tileW;
    const y = row * carSt.tileH;
    if (y >= carSt.roomH) return null;
    return { x, y };
  }

  function carRecordHistory(ok) {
    const total = ok ? Math.round((carSt.roomW / carSt.tileW) * (carSt.roomH / carSt.tileH)) : carSt.placed.length;
    const cost = (total * carSt.price).toFixed(2).replace('.', ',') + ' €';
    const roomStr = `${carSt.roomW}×${carSt.roomH}`;
    const tileStr = `${carSt.tileW}×${carSt.tileH}`;
    const existing = carSt.history.find(h => h.room === roomStr && h.tile === tileStr);
    if (existing) {
      existing.count = total;
      existing.cost = cost;
      existing.ok = ok;
    } else {
      carSt.history.unshift({ room: roomStr, tile: tileStr, count: total, cost, ok });
      if (carSt.history.length > 8) carSt.history.pop();
    }
  }

  function carTilePatternSvg(x, y, w, h, motif) {
    const cx = x + w / 2, cy = y + h / 2;
    const r = Math.min(w, h);
    if (motif === 0) {
      // Motif 0 : Fleur bleue centrale + quarts de cercle dorés aux 4 coins
      const pr = r * 0.19;
      const cr = r * 0.24;
      return `
        <g clip-path="url(#carClip_${Math.round(x * 10)}_${Math.round(y * 10)})">
          <defs><clipPath id="carClip_${Math.round(x * 10)}_${Math.round(y * 10)}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fffdf7" stroke="#92400e" stroke-width="1.2"/>
          <circle cx="${x}" cy="${y}" r="${cr}" fill="#eab308"/>
          <circle cx="${x + w}" cy="${y}" r="${cr}" fill="#eab308"/>
          <circle cx="${x}" cy="${y + h}" r="${cr}" fill="#eab308"/>
          <circle cx="${x + w}" cy="${y + h}" r="${cr}" fill="#eab308"/>
          <ellipse cx="${cx}" cy="${cy - pr * 1.15}" rx="${pr * 0.72}" ry="${pr * 1.15}" fill="#1d4e89"/>
          <ellipse cx="${cx}" cy="${cy + pr * 1.15}" rx="${pr * 0.72}" ry="${pr * 1.15}" fill="#1d4e89"/>
          <ellipse cx="${cx - pr * 1.15}" cy="${cy}" rx="${pr * 1.15}" ry="${pr * 0.72}" fill="#1d4e89"/>
          <ellipse cx="${cx + pr * 1.15}" cy="${cy}" rx="${pr * 1.15}" ry="${pr * 0.72}" fill="#1d4e89"/>
          <circle cx="${cx}" cy="${cy}" r="${pr * 0.55}" fill="#f59e0b"/>
        </g>`;
    }
    if (motif === 1) {
      // Motif 1 : Étoile terracotta + coins bleu marine
      const c = r * 0.22;
      const d = r * 0.36;
      const m = r * 0.12;
      return `
        <g>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fef9f2" stroke="#7c2d12" stroke-width="1.2"/>
          <polygon points="${x},${y} ${x + c},${y} ${x},${y + c}" fill="#1e3a5f"/>
          <polygon points="${x + w},${y} ${x + w - c},${y} ${x + w},${y + c}" fill="#1e3a5f"/>
          <polygon points="${x},${y + h} ${x + c},${y + h} ${x},${y + h - c}" fill="#1e3a5f"/>
          <polygon points="${x + w},${y + h} ${x + w - c},${y + h} ${x + w},${y + h - c}" fill="#1e3a5f"/>
          <polygon points="${cx},${cy - d} ${cx + m},${cy - m} ${cx + d},${cy} ${cx + m},${cy + m} ${cx},${cy + d} ${cx - m},${cy + m} ${cx - d},${cy} ${cx - m},${cy - m}" fill="#c2410c"/>
          <circle cx="${cx}" cy="${cy}" r="${r * 0.08}" fill="#fde68a"/>
        </g>`;
    }
    // Motif 2 : Losange vert forêt + cœur ocre
    const d1 = r * 0.38, d2 = r * 0.18;
    return `
      <g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f7fee7" stroke="#14532d" stroke-width="1.2"/>
        <polygon points="${cx},${cy - d1} ${cx + d1},${cy} ${cx},${cy + d1} ${cx - d1},${cy}" fill="#15803d"/>
        <polygon points="${cx},${cy - d2} ${cx + d2},${cy} ${cx},${cy + d2} ${cx - d2},${cy}" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
      </g>`;
  }

  function renderCarrelageTab() {
    const scale = Math.min(310 / carSt.roomW, 290 / carSt.roomH);
    const pxW = carSt.roomW * scale;
    const pxH = carSt.roomH * scale;
    const ox = 46, oy = 32;
    const svgW = Math.max(410, ox + pxW + 78);
    const svgH = Math.max(350, oy + pxH + 34);

    // Quadrillage 1 dm × 1 dm
    let gridLines = '';
    for (let i = 1; i < carSt.roomW; i++) {
      gridLines += `<line x1="${(ox + i * scale).toFixed(1)}" y1="${oy}" x2="${(ox + i * scale).toFixed(1)}" y2="${(oy + pxH).toFixed(1)}" stroke="#cbd5e1" stroke-width="0.7"/>`;
    }
    for (let j = 1; j < carSt.roomH; j++) {
      gridLines += `<line x1="${ox}" y1="${(oy + j * scale).toFixed(1)}" x2="${(ox + pxW).toFixed(1)}" y2="${(oy + j * scale).toFixed(1)}" stroke="#cbd5e1" stroke-width="0.7"/>`;
    }

    // Carreaux posés
    const tilesSvg = carSt.placed.map(p =>
      carTilePatternSvg(ox + p.x * scale, oy + p.y * scale, carSt.tileW * scale, carSt.tileH * scale, carSt.motif)
    ).join('');

    // Carreau cassé (« 💥 Crac ! »)
    let crackedSvg = '';
    if (carSt.cracked) {
      const cx0 = ox + carSt.cracked.x * scale;
      const cy0 = oy + carSt.cracked.y * scale;
      const cw = carSt.tileW * scale;
      const ch = carSt.tileH * scale;
      const bx = Math.min(cx0 + cw, ox + pxW);
      const by = Math.min(cy0 + ch, oy + pxH);
      crackedSvg = `
        <rect x="${cx0.toFixed(1)}" y="${cy0.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" fill="rgba(239,68,68,0.22)" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,3"/>
        <g transform="translate(${bx.toFixed(1)}, ${(cy0 + ch * 0.55).toFixed(1)})">
          <polygon points="0,0 24,-28 32,6" fill="#f59e0b" fill-opacity="0.82" stroke="#92400e" stroke-width="1.3"/>
          <polygon points="-2,4 38,-6 22,22" fill="#d97706" fill-opacity="0.78" stroke="#78350f" stroke-width="1.3"/>
          <polygon points="4,8 46,16 14,34" fill="#fbbf24" fill-opacity="0.85" stroke="#92400e" stroke-width="1.3"/>
          <polygon points="-8,12 14,22 -14,38" fill="#ea580c" fill-opacity="0.75" stroke="#7c2d12" stroke-width="1.2"/>
          <polygon points="-14,-12 10,-2 -18,16" fill="#f59e0b" fill-opacity="0.7" stroke="#92400e" stroke-width="1.1"/>
        </g>`;
    }

    const totalCost = (carSt.placed.length * carSt.price).toFixed(2).replace('.', ',');
    const g = gcd(carSt.roomW, carSt.roomH);
    const commonDivs = [];
    for (let d = 1; d <= g; d++) { if (g % d === 0) commonDivs.push(d); }
    const exactFit = (carSt.roomW % carSt.tileW === 0) && (carSt.roomH % carSt.tileH === 0);
    const fullCount = exactFit ? (carSt.roomW / carSt.tileW) * (carSt.roomH / carSt.tileH) : 0;
    const isComplete = exactFit && carSt.placed.length === fullCount;

    const msgBg = carSt.msgType === 'err' ? '#fef2f2' : (carSt.msgType === 'ok' ? '#f0fdf4' : '#fffbeb');
    const msgBd = carSt.msgType === 'err' ? '#f87171' : (carSt.msgType === 'ok' ? '#22c55e' : '#fcd34d');
    const msgFg = carSt.msgType === 'err' ? '#991b1b' : (carSt.msgType === 'ok' ? '#14532d' : '#78350f');

    const motifBtn = (id) => `
      <button type="button" onclick="mCarSet('motif',${id})" style="width:48px; height:48px; padding:3px; border-radius:10px; border:${carSt.motif === id ? '3px solid #1e3a8a' : '1.5px solid #cbd5e1'}; background:#ffffff; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;">
        <svg viewBox="0 0 40 40" width="38" height="38">${carTilePatternSvg(0, 0, 40, 40, id)}</svg>
      </button>`;

    const stepper = (lbl, val, field, unit) => `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
        <span style="font-size:0.82rem; font-weight:800; color:#334155;">${lbl}</span>
        <div style="display:flex; align-items:center; gap:5px;">
          <button type="button" onclick="mCarStep('${field}',-1)" style="width:30px; height:30px; border-radius:8px; border:1.5px solid #d97706; background:#fef3c7; color:#78350f; font-weight:900; font-size:1rem; cursor:pointer;">−</button>
          <span style="min-width:46px; text-align:center; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:8px; padding:4px 6px; font-weight:900; font-size:0.88rem;">${val}${unit || ''}</span>
          <button type="button" onclick="mCarStep('${field}',1)" style="width:30px; height:30px; border-radius:8px; border:1.5px solid #d97706; background:#fef3c7; color:#78350f; font-weight:900; font-size:1rem; cursor:pointer;">+</button>
        </div>
      </div>`;

    return `
      <div style="display:grid; grid-template-columns:minmax(240px, 285px) 1fr; gap:14px; align-items:start;">
        <!-- Colonne gauche : réglages & historique -->
        <div style="background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:15px; padding:12px 14px; display:flex; flex-direction:column; gap:10px;">
          <div style="font-size:0.84rem; font-weight:900; color:#1e3a8a;">🏠 La pièce (en dm)</div>
          ${stepper('Longueur', carSt.roomW, 'roomW')}
          ${stepper('Largeur',  carSt.roomH, 'roomH')}
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" style="padding:3px 7px; font-size:0.71rem;" onclick="mCarPreset(18,18,5)">18×18</button>
            <button type="button" class="btn btn-secondary" style="padding:3px 7px; font-size:0.71rem;" onclick="mCarPreset(24,18,5)">24×18</button>
            <button type="button" class="btn btn-secondary" style="padding:3px 7px; font-size:0.71rem;" onclick="mCarPreset(30,18,4)">30×18</button>
            <button type="button" class="btn btn-secondary" style="padding:3px 7px; font-size:0.71rem;" onclick="mCarPreset(28,20,6)">28×20</button>
          </div>

          <div style="border-top:1px dashed #d6c39c; padding-top:8px; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:0.84rem; font-weight:900; color:#1e3a8a;">🧱 Le carreau (en dm)</span>
            <label style="font-size:0.72rem; font-weight:800; color:#475569; cursor:pointer; display:inline-flex; align-items:center; gap:4px;">
              <input type="checkbox" ${carSt.lockSquare ? 'checked' : ''} onchange="mCarSet('lockSquare', this.checked)"> Carré
            </label>
          </div>
          ${stepper('Longueur', carSt.tileW, 'tileW')}
          ${stepper('Largeur',  carSt.tileH, 'tileH')}

          <div style="border-top:1px dashed #d6c39c; padding-top:8px;">
            ${stepper('Prix / carreau', carSt.price.toFixed(2).replace('.', ','), 'price', ' €')}
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <span style="font-size:0.82rem; font-weight:800; color:#334155;">Motif</span>
            <div style="display:flex; gap:6px;">${motifBtn(0)}${motifBtn(1)}${motifBtn(2)}</div>
          </div>

          <div style="border-top:1px dashed #d6c39c; padding-top:8px;">
            <div style="font-size:0.8rem; font-weight:900; color:#1e3a8a; margin-bottom:5px;">📋 Historique des essais</div>
            ${carSt.history.length ? `
              <table style="width:100%; border-collapse:collapse; font-size:0.72rem; background:#ffffff; border-radius:8px; overflow:hidden;">
                <thead><tr style="background:#f1f5f9; color:#475569;"><th style="padding:3px 4px;">Pièce</th><th>Carr.</th><th>Nb</th><th>Coût</th></tr></thead>
                <tbody>
                  ${carSt.history.map(h => `
                    <tr style="border-top:1px solid #e2e8f0; text-align:center; background:${h.ok ? '#f0fdf4' : '#fef2f2'};">
                      <td style="padding:3px;">${h.room}</td>
                      <td><strong>${h.tile}</strong></td>
                      <td>${h.ok ? `✅ ${h.count}` : `💥`}</td>
                      <td>${h.ok ? h.cost : '—'}</td>
                    </tr>`).join('')}
                </tbody>
              </table>` : `<div style="font-size:0.73rem; color:#64748b;">Teste des tailles de carreaux pour comparer nombre et coût !</div>`}
          </div>
        </div>

        <!-- Colonne droite : Prix + Mur interactif + Boutons d'action -->
        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div style="display:inline-flex; align-items:center; gap:10px; background:#0f172a; color:#ffffff; padding:7px 16px; border-radius:12px; font-weight:900; font-size:1.05rem;">
              <span>💰 Prix :</span>
              <span style="color:#fde047;">${totalCost} €</span>
            </div>
            <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.78rem;" onclick="mCarSet('showPgcdHint', !window._carHint())">${carSt.showPgcdHint ? '🙈 Masquer indice PGCD' : '💡 Indice Diviseurs / PGCD'}</button>
          </div>

          ${carSt.showPgcdHint ? `
            <div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:11px; padding:8px 12px; font-size:0.8rem; color:#1e1b4b; font-weight:700;">
              💡 Pour paver une pièce de <strong>${carSt.roomW} dm × ${carSt.roomH} dm</strong> sans découpe avec des carreaux carrés, le côté doit être un <strong>diviseur commun</strong> de ${carSt.roomW} et ${carSt.roomH} :
              <strong>${commonDivs.join(', ')} dm</strong>. Le plus grand possible est <strong>PGCD(${carSt.roomW} ; ${carSt.roomH}) = ${g} dm</strong> (soit ${(carSt.roomW / g) * (carSt.roomH / g)} carreaux).
            </div>` : ''}

          <div style="background:#faf4e8; border:1.8px solid #e2cfa8; border-radius:16px; padding:10px; text-align:center;">
            <svg viewBox="0 0 ${svgW.toFixed(0)} ${svgH.toFixed(0)}" style="width:100%; max-width:520px; height:auto; display:block; margin:0 auto; cursor:pointer;" onclick="mCarPlaceOne()" title="Cliquer pour poser un carreau">
              <text x="${(ox + pxW / 2).toFixed(1)}" y="22" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b">${carSt.roomW} dm</text>
              <text x="20" y="${(oy + pxH / 2).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b" transform="rotate(-90 20 ${(oy + pxH / 2).toFixed(1)})">${carSt.roomH} dm</text>
              <rect x="${ox}" y="${oy}" width="${pxW.toFixed(1)}" height="${pxH.toFixed(1)}" fill="#e7e0d2" stroke="#1e293b" stroke-width="2.4"/>
              ${gridLines}
              ${tilesSvg}
              ${crackedSvg}
              <rect x="${ox}" y="${oy}" width="${pxW.toFixed(1)}" height="${pxH.toFixed(1)}" fill="none" stroke="#1e293b" stroke-width="2.4"/>
            </svg>
          </div>

          <div style="background:${msgBg}; border:1.8px solid ${msgBd}; color:${msgFg}; border-radius:12px; padding:9px 13px; font-size:0.86rem; font-weight:800;">
            <div>${esc(carSt.msg)}</div>
            <div style="font-size:0.78rem; margin-top:3px; opacity:0.9;">Carreaux posés : <strong>${carSt.placed.length}</strong> — cassés : <strong>${carSt.brokenCount}</strong>${isComplete ? ' • 🏆 Pavage parfait sans aucune découpe !' : ''}</div>
          </div>

          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" style="padding:8px 16px; font-weight:900;" onclick="mCarPlaceOne()">🧱 + Poser 1 carreau</button>
            <button type="button" class="btn btn-success" style="padding:8px 16px; font-weight:900;" onclick="mCarAutoPlace()">⚡ Pose automatique</button>
            <button type="button" class="btn btn-secondary" ${carSt.placed.length === 0 && !carSt.cracked ? 'disabled' : ''} onclick="mCarUndo()">↩ Enlever le dernier</button>
            <button type="button" class="btn btn-secondary" onclick="mCarClear()">🗑️ Vider</button>
          </div>
        </div>
      </div>`;
  }

  window._carHint = () => carSt.showPgcdHint;
  window.mCarSet = (k, v) => {
    carSt[k] = v;
    if (k === 'lockSquare' && v) { carSt.tileH = carSt.tileW; carSt.placed = []; carSt.cracked = null; }
    refresh();
  };
  window.mCarPreset = (rw, rh, tw) => {
    carSt.roomW = rw; carSt.roomH = rh; carSt.tileW = tw; carSt.tileH = tw;
    carSt.placed = []; carSt.cracked = null; carSt.brokenCount = 0;
    carSt.msg = `Pièce ${rw} dm × ${rh} dm prête : teste des carreaux !`;
    carSt.msgType = 'info';
    refresh();
  };
  window.mCarStep = (field, dir) => {
    if (field === 'price') {
      carSt.price = Math.max(0.5, Math.min(25, Math.round((carSt.price + dir * 0.1) * 100) / 100));
    } else if (field === 'roomW' || field === 'roomH') {
      carSt[field] = Math.max(6, Math.min(36, carSt[field] + dir));
      carSt.placed = []; carSt.cracked = null; carSt.brokenCount = 0;
    } else if (field === 'tileW' || field === 'tileH') {
      const next = Math.max(1, Math.min(18, carSt[field] + dir));
      carSt[field] = next;
      if (carSt.lockSquare) { carSt.tileW = next; carSt.tileH = next; }
      carSt.placed = []; carSt.cracked = null; carSt.brokenCount = 0;
      carSt.msg = `Carreau réglé sur ${carSt.tileW} dm × ${carSt.tileH} dm. Pose un carreau pour tester !`;
      carSt.msgType = 'info';
    }
    refresh();
  };
  window.mCarPlaceOne = () => {
    const pos = carNextPos();
    if (!pos) {
      carSt.msg = '✅ La pièce est déjà entièrement carrelée !';
      carSt.msgType = 'ok';
      refresh();
      return;
    }
    if (pos.x + carSt.tileW > carSt.roomW || pos.y + carSt.tileH > carSt.roomH) {
      carSt.cracked = pos;
      carSt.brokenCount++;
      carSt.msg = `💥 Crac ! Ce carreau (${carSt.tileW}×${carSt.tileH} dm) dépasse du mur (${pos.x + carSt.tileW > carSt.roomW ? `${carSt.tileW} ne divise pas ${carSt.roomW}` : `${carSt.tileH} ne divise pas ${carSt.roomH}`}).`;
      carSt.msgType = 'err';
      carRecordHistory(false);
      playTone(170, 0.22);
      refresh();
      return;
    }
    carSt.cracked = null;
    carSt.placed.push(pos);
    playTone(540 + (carSt.placed.length % 5) * 40, 0.05);
    const exactFit = (carSt.roomW % carSt.tileW === 0) && (carSt.roomH % carSt.tileH === 0);
    if (exactFit && carSt.placed.length === (carSt.roomW / carSt.tileW) * (carSt.roomH / carSt.tileH)) {
      const g = gcd(carSt.roomW, carSt.roomH);
      const isMax = carSt.tileW === g && carSt.tileH === g;
      carSt.msg = isMax
        ? `🏆 Bravo ! Pavage parfait avec les PLUS GRANDS carreaux possibles (PGCD = ${g} dm) : ${carSt.placed.length} carreaux pour ${(carSt.placed.length * carSt.price).toFixed(2).replace('.', ',')} € !`
        : `✅ Pavage exact sans découpe (${carSt.placed.length} carreaux) ! Peux-tu trouver des carreaux encore plus grands ?`;
      carSt.msgType = 'ok';
      carRecordHistory(true);
      playTone(880, 0.16);
    } else {
      carSt.msg = `Carreau n°${carSt.placed.length} posé proprement ! Continue ou clique sur « Pose automatique ».`;
      carSt.msgType = 'info';
    }
    refresh();
  };
  window.mCarAutoPlace = () => {
    carSt.placed = [];
    carSt.cracked = null;
    const maxLoop = 400;
    for (let i = 0; i < maxLoop; i++) {
      const pos = carNextPos();
      if (!pos) break;
      if (pos.x + carSt.tileW > carSt.roomW || pos.y + carSt.tileH > carSt.roomH) {
        carSt.cracked = pos;
        carSt.brokenCount++;
        carSt.msg = `💥 Crac ! Ce carreau dépasse du mur : ${carSt.tileW}×${carSt.tileH} dm ne pave pas exactement ${carSt.roomW}×${carSt.roomH} dm.`;
        carSt.msgType = 'err';
        carRecordHistory(false);
        playTone(170, 0.24);
        refresh();
        return;
      }
      carSt.placed.push(pos);
    }
    const g = gcd(carSt.roomW, carSt.roomH);
    const isMax = carSt.tileW === g && carSt.tileH === g;
    carSt.msg = isMax
      ? `🏆 Pavage automatique réussi avec le PGCD (${g} dm) : ${carSt.placed.length} carreaux pour ${(carSt.placed.length * carSt.price).toFixed(2).replace('.', ',')} € !`
      : `✅ Pavage exact sans aucune casse (${carSt.placed.length} carreaux pour ${(carSt.placed.length * carSt.price).toFixed(2).replace('.', ',')} €) !`;
    carSt.msgType = 'ok';
    carRecordHistory(true);
    playTone(880, 0.16);
    refresh();
  };
  window.mCarUndo = () => {
    if (carSt.cracked) carSt.cracked = null;
    else carSt.placed.pop();
    carSt.msg = 'Dernier carreau retiré.';
    carSt.msgType = 'info';
    refresh();
  };
  window.mCarClear = () => {
    carSt.placed = [];
    carSt.cracked = null;
    carSt.brokenCount = 0;
    carSt.msg = 'Mur vidé. Choisis tes dimensions et lance la pose !';
    carSt.msgType = 'info';
    refresh();
  };

  /* ==========================================================================
   * 2. 🌳 ARBRE INTERACTIF DE DÉCOMPOSITION EN FACTEURS PREMIERS (Ch. 14)
   * ========================================================================== */
  const PRIME_SERIES_POOL = [16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 64, 72, 75, 80, 84, 90, 96, 100, 108, 120, 126, 144, 150, 180];

  const ptSt = {
    series: [16, 24, 30, 36, 45, 48, 60, 72, 90, 120],
    doneSet: {},
    qIdx: 0,
    root: null,
    nextNodeId: 1,
    activeSplitId: null,
    splitInA: '',
    splitInB: '',
    exprInput: '',
    fb: 'Clique sur « premier » ou « décomposer » sous chaque nombre de l’arbre !',
    fbType: 'info', // 'info' | 'ok' | 'err'
    solvedCurrent: false
  };

  function _ptNewNode(val) {
    return { id: ptSt.nextNodeId++, val, markedPrime: false, left: null, right: null };
  }

  function ptFindNode(node, id) {
    if (!node) return null;
    if (node.id === id) return node;
    return ptFindNode(node.left, id) || ptFindNode(node.right, id);
  }

  function ptLoadQuestion(idx, customVal) {
    ptSt.qIdx = Math.max(0, Math.min(ptSt.series.length - 1, idx));
    const n = customVal ? Math.max(4, Math.min(999, Math.floor(customVal))) : ptSt.series[ptSt.qIdx];
    if (customVal) ptSt.series[ptSt.qIdx] = n;
    ptSt.nextNodeId = 1;
    ptSt.root = _ptNewNode(n);
    ptSt.activeSplitId = null;
    ptSt.splitInA = '';
    ptSt.splitInB = '';
    ptSt.exprInput = '';
    ptSt.solvedCurrent = false;
    ptSt.fb = `Décompose ${n} en produit de facteurs premiers : commence par cliquer sur « décomposer » sous ${n} !`;
    ptSt.fbType = 'info';
  }
  ptLoadQuestion(0);

  function ptGetLeaves(node, out) {
    if (!node) return out;
    if (!node.left && !node.right) out.push(node);
    else {
      ptGetLeaves(node.left, out);
      ptGetLeaves(node.right, out);
    }
    return out;
  }

  function ptTreeLayout(root) {
    // Assigne (x, y) à chaque nœud pour un rendu SVG propre
    const leaves = [];
    const maxDepth = (n, d) => (!n ? d - 1 : Math.max(maxDepth(n.left, d + 1), maxDepth(n.right, d + 1)));
    const depth = Math.max(1, maxDepth(root, 0));
    const nodes = [];
    const edges = [];

    function assignLeafX(n, d) {
      if (!n) return 0;
      if (!n.left && !n.right) {
        const lx = leaves.length;
        leaves.push(n);
        n._lx = lx;
        n._d = d;
        return lx;
      }
      const x1 = assignLeafX(n.left, d + 1);
      const x2 = assignLeafX(n.right, d + 1);
      n._lx = (x1 + x2) / 2;
      n._d = d;
      return n._lx;
    }
    assignLeafX(root, 0);

    const leafCount = Math.max(2, leaves.length);
    const W = Math.max(540, leafCount * 142);
    const rowH = 92;
    const H = Math.max(220, (depth + 1) * rowH + 66);
    const padX = 76;
    const spanX = W - padX * 2;
    const mapX = (lx) => leaves.length <= 1 ? W / 2 : (padX + (lx / (leaves.length - 1)) * spanX);
    const mapY = (d) => 38 + d * rowH;

    function collect(n) {
      if (!n) return;
      const x = mapX(n._lx), y = mapY(n._d);
      nodes.push({ node: n, x, y });
      if (n.left) {
        edges.push({ x1: x, y1: y, x2: mapX(n.left._lx), y2: mapY(n.left._d) });
        collect(n.left);
      }
      if (n.right) {
        edges.push({ x1: x, y1: y, x2: mapX(n.right._lx), y2: mapY(n.right._d) });
        collect(n.right);
      }
    }
    collect(root);
    return { W, H, nodes, edges };
  }

  function ptPrimeFactorMap(n) {
    const m = {};
    let cur = Math.abs(Math.floor(n));
    for (let d = 2; d * d <= cur; d++) {
      while (cur % d === 0) {
        m[d] = (m[d] || 0) + 1;
        cur = Math.floor(cur / d);
      }
    }
    if (cur > 1) m[cur] = (m[cur] || 0) + 1;
    return m;
  }

  function ptFormatCanonical(n) {
    const supMap = { '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    const m = ptPrimeFactorMap(n);
    return Object.keys(m).map(Number).sort((a, b) => a - b).map(p => {
      const e = m[p];
      if (e === 1) return String(p);
      return String(p) + String(e).split('').map(ch => supMap[ch] || ch).join('');
    }).join(' × ');
  }

  function ptVerifyFinalExpr(raw, targetN) {
    const supRev = { '²': '^2', '³': '^3', '⁴': '^4', '⁵': '^5', '⁶': '^6', '⁷': '^7', '⁸': '^8', '⁹': '^9' };
    let s = String(raw || '').trim().replace(/\s+/g, '');
    if (!s) return { ok: false, msg: 'Écris d’abord le produit de facteurs premiers avec le clavier ci-dessous !' };
    Object.keys(supRev).forEach(k => { s = s.split(k).join(supRev[k]); });
    const factors = s.split(/[×*xX·]/).filter(Boolean);
    if (!factors.length) return { ok: false, msg: 'Format non reconnu.' };
    let prod = 1;
    for (const f of factors) {
      const m = f.match(/^(\d+)(?:\^(\d+))?$/);
      if (!m) return { ok: false, msg: `Terme « ${f} » invalide : utilise uniquement des nombres premiers, × et les puissances.` };
      const base = parseInt(m[1], 10);
      const exp = m[2] ? parseInt(m[2], 10) : 1;
      if (!isPrime(base)) return { ok: false, msg: `⚠️ ${base} n’est pas un nombre premier !` };
      if (exp < 1 || exp > 12) return { ok: false, msg: `Exposant invalide sur ${base}.` };
      prod *= Math.pow(base, exp);
    }
    if (prod !== targetN) {
      return { ok: false, msg: `❌ Ton produit vaut ${prod} au lieu de ${targetN}. Vérifie chaque facteur de l’arbre !` };
    }
    return { ok: true, msg: `🏆 Bravo ! ${targetN} = ${ptFormatCanonical(targetN)} est parfaitement exact !` };
  }

  function renderPrimeTreeTab() {
    const curN = ptSt.root ? ptSt.root.val : 16;
    const leaves = ptGetLeaves(ptSt.root, []);
    const allLeavesPrime = leaves.length > 0 && leaves.every(l => l.markedPrime);
    const { W, H, nodes, edges } = ptTreeLayout(ptSt.root);

    const fbBg = ptSt.fbType === 'ok' ? '#f0fdf4' : (ptSt.fbType === 'err' ? '#fef2f2' : '#fffbeb');
    const fbBd = ptSt.fbType === 'ok' ? '#16a34a' : (ptSt.fbType === 'err' ? '#dc2626' : '#f59e0b');
    const fbFg = ptSt.fbType === 'ok' ? '#14532d' : (ptSt.fbType === 'err' ? '#991b1b' : '#78350f');

    const activeNode = ptSt.activeSplitId ? ptFindNode(ptSt.root, ptSt.activeSplitId) : null;
    // Quick divisor pairs for the active node (pedagogical helper on TBI/mobile)
    const quickPairs = [];
    if (activeNode) {
      for (let d = 2; d * d <= activeNode.val; d++) {
        if (activeNode.val % d === 0) quickPairs.push([d, activeNode.val / d]);
      }
    }

    const sups = ['²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'];

    return `
      <div style="background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:15px; padding:12px 15px; display:flex; flex-direction:column; gap:11px;">
        <!-- En-tête série 1..10 + nombre libre -->
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:1.05rem; color:#1e1b4b;">🌳 Question ${ptSt.qIdx + 1} / ${ptSt.series.length} : décompose <span style="color:#2563eb; font-size:1.18rem;">${curN}</span></strong>
          <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
            <input type="number" id="ptCustomN" min="4" max="999" placeholder="Autre N" style="width:82px; padding:4px 7px; border:1.4px solid #cbd5e1; border-radius:8px; font-weight:800; font-size:0.8rem; text-align:center;">
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mPtLoadCustom()">Tester</button>
          </div>
        </div>

        <!-- Pastilles 1..10 -->
        <div style="display:flex; justify-content:center; gap:6px; flex-wrap:wrap;">
          ${ptSt.series.map((val, idx) => {
            const isCur = idx === ptSt.qIdx;
            const isDone = !!ptSt.doneSet[idx];
            const bg = isDone ? '#15803d' : (isCur ? '#fef3c7' : '#f5e8cc');
            const fg = isDone ? '#ffffff' : '#1e293b';
            const bd = isCur ? '2.5px solid #ea580c' : '1.5px solid #d4b982';
            return `<button type="button" onclick="mPtGo(${idx})" style="width:32px; height:32px; border-radius:50%; border:${bd}; background:${bg}; color:${fg}; font-weight:900; font-size:0.82rem; cursor:pointer;">${idx + 1}</button>`;
          }).join('')}
        </div>

        <!-- Arbre interactif -->
        <div style="background:#ffffff; border:1.5px solid #e2d5b7; border-radius:14px; padding:10px; overflow-x:auto;">
          <div style="position:relative; width:${W}px; height:${H}px; margin:0 auto;">
            <svg width="${W}" height="${H}" style="position:absolute; inset:0; pointer-events:none;">
              ${edges.map(e => `<line x1="${e.x1.toFixed(1)}" y1="${(e.y1 + 22).toFixed(1)}" x2="${e.x2.toFixed(1)}" y2="${(e.y2 - 22).toFixed(1)}" stroke="#64748b" stroke-width="2.4"/>`).join('')}
            </svg>
            ${nodes.map(({ node, x, y }) => {
              const isLeaf = !node.left && !node.right;
              const circleBg = node.markedPrime ? '#dcfce7' : (isLeaf ? '#ffffff' : '#eef2ff');
              const circleBd = node.markedPrime ? '#16a34a' : '#2563eb';
              return `
                <div style="position:absolute; left:${x.toFixed(1)}px; top:${y.toFixed(1)}px; transform:translate(-50%,-50%); display:flex; flex-direction:column; align-items:center; gap:4px;">
                  <div style="width:46px; height:46px; border-radius:50%; background:${circleBg}; border:2.6px solid ${circleBd}; display:flex; align-items:center; justify-content:center; font-size:1.05rem; font-weight:900; color:#0f172a; box-shadow:0 3px 8px rgba(0,0,0,0.08);">${node.val}</div>
                  ${isLeaf && !node.markedPrime ? `
                    <div style="display:flex; gap:4px; white-space:nowrap;">
                      <button type="button" onclick="mPtMarkPrime(${node.id})" style="padding:2px 8px; border-radius:7px; border:1.3px solid #d4b982; background:#f5e6c8; color:#451a03; font-size:0.72rem; font-weight:800; cursor:pointer;">premier</button>
                      <button type="button" onclick="mPtOpenSplit(${node.id})" style="padding:2px 8px; border-radius:7px; border:1.3px solid #1d4ed8; background:#2563eb; color:#ffffff; font-size:0.72rem; font-weight:800; cursor:pointer;">décomposer</button>
                    </div>` : (node.markedPrime ? `<span style="font-size:0.68rem; font-weight:900; color:#15803d; background:#dcfce7; padding:1px 7px; border-radius:999px;">✓ premier</span>` : '')}
                </div>`;
            }).join('')}
          </div>
        </div>

        <!-- Micro-panneau de décomposition d'un nœud -->
        ${activeNode ? `
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:12px; padding:10px 14px; display:flex; flex-direction:column; gap:8px; align-items:center;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:center; font-size:0.96rem; font-weight:900; color:#1e1b4b;">
              <span>Décomposer <strong>${activeNode.val}</strong> =</span>
              <input type="number" id="ptSplitA" value="${esc(ptSt.splitInA)}" min="2" max="${activeNode.val - 1}" placeholder="?" style="width:62px; padding:5px; text-align:center; border:2px solid #6366f1; border-radius:8px; font-weight:900; font-size:1rem;" oninput="mPtSetSplit('a', this.value)" onkeydown="if(event.key==='Enter') mPtApplySplit()">
              <span>×</span>
              <input type="number" id="ptSplitB" value="${esc(ptSt.splitInB)}" min="2" max="${activeNode.val - 1}" placeholder="?" style="width:62px; padding:5px; text-align:center; border:2px solid #6366f1; border-radius:8px; font-weight:900; font-size:1rem;" oninput="mPtSetSplit('b', this.value)" onkeydown="if(event.key==='Enter') mPtApplySplit()">
              <button type="button" class="btn btn-primary" style="padding:5px 12px;" onclick="mPtApplySplit()">✓ Valider</button>
              <button type="button" class="btn btn-secondary" style="padding:5px 9px;" onclick="mPtCancelSplit()">✕</button>
            </div>
            ${quickPairs.length ? `
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; justify-content:center;">
                <span style="font-size:0.74rem; font-weight:800; color:#4338ca;">Ou choisis directement un produit :</span>
                ${quickPairs.slice(0, 6).map(([a, b]) => `<button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.78rem; font-weight:900;" onclick="mPtDirectSplit(${activeNode.id}, ${a}, ${b})">${a} × ${b}</button>`).join('')}
              </div>` : ''}
          </div>` : ''}

        <!-- Bandeau de feedback -->
        <div style="background:${fbBg}; border:2px solid ${fbBd}; color:${fbFg}; border-radius:11px; padding:9px 14px; text-align:center; font-size:0.9rem; font-weight:900;">
          ${esc(ptSt.fb)}
        </div>

        <!-- Zone écriture finale avec puissances + Clavier dédié (chiffres + × + □²..□⁸) -->
        <div style="background:#ffffff; border:1.5px solid #d4b982; border-radius:13px; padding:11px 13px; display:flex; flex-direction:column; gap:9px; ${allLeavesPrime ? '' : 'opacity:0.72;'}">
          <div style="display:flex; align-items:center; justify-content:center; gap:10px; flex-wrap:wrap;">
            <strong style="font-size:1.1rem; color:#1e293b;">${curN} =</strong>
            <div style="min-width:210px; min-height:38px; padding:6px 14px; border:2px solid ${ptSt.solvedCurrent ? '#16a34a' : '#6366f1'}; border-radius:10px; background:#f8fafc; font-size:1.22rem; font-weight:900; font-family:monospace; color:#0f172a; display:inline-flex; align-items:center; justify-content:center;">
              ${ptSt.exprInput ? esc(ptSt.exprInput) : '<span style="color:#94a3b8; font-size:0.86rem; font-family:inherit;">Ex : 2⁴ ou 2³ × 3</span>'}
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(235px, 1fr)); gap:10px;">
            <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:6px;">
              ${['1','2','3','4','5','6','7','8','9','0'].map(k => `
                <button type="button" onclick="mPtKey('${k}')" style="height:40px; border-radius:9px; border:1.5px solid #d4b982; background:#f7e4ba; color:#1e293b; font-weight:900; font-size:1rem; cursor:pointer;">${k}</button>`).join('')}
            </div>
            <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:6px;">
              <button type="button" onclick="mPtKey(' × ')" style="height:40px; border-radius:9px; border:1.5px solid #3f2a1d; background:#4a3325; color:#ffffff; font-weight:900; font-size:1.1rem; cursor:pointer;">×</button>
              ${sups.map(s => `
                <button type="button" onclick="mPtKey('${s}')" style="height:40px; border-radius:9px; border:1.5px solid #3f2a1d; background:#4a3325; color:#ffffff; font-weight:900; font-size:0.96rem; cursor:pointer;">□${s}</button>`).join('')}
              <button type="button" onclick="mPtKey('DEL')" style="height:40px; border-radius:9px; border:1.5px solid #7f1d1d; background:#991b1b; color:#ffffff; font-weight:900; font-size:1rem; cursor:pointer;">⌫</button>
            </div>
          </div>

          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; padding-top:4px;">
            <button type="button" class="btn btn-success" style="padding:8px 18px; font-weight:900;" onclick="mPtVerifyFinal()">✓ Vérifier</button>
            <button type="button" class="btn btn-secondary" onclick="mPtRestart()">↺ Recommencer</button>
            <button type="button" class="btn btn-primary" onclick="mPtNext()">Question suivante →</button>
            <button type="button" class="btn btn-secondary" onclick="mPtNewSeries()">🎲 Nouvelle série</button>
          </div>
        </div>
      </div>`;
  }

  window.mPtGo = (idx) => { ptLoadQuestion(idx); refresh(); };
  window.mPtLoadCustom = () => {
    const v = parseInt(document.getElementById('ptCustomN')?.value, 10);
    if (!v || v < 4 || v > 999) { ptSt.fb = 'Choisis un entier composé entre 4 et 999.'; ptSt.fbType = 'err'; refresh(); return; }
    ptLoadQuestion(ptSt.qIdx, v);
    refresh();
  };
  window.mPtMarkPrime = (id) => {
    const n = ptFindNode(ptSt.root, id);
    if (!n) return;
    if (isPrime(n.val)) {
      n.markedPrime = true;
      ptSt.activeSplitId = null;
      const leaves = ptGetLeaves(ptSt.root, []);
      if (leaves.every(l => l.markedPrime)) {
        ptSt.fb = '✓ Arbre complet ! Tous les facteurs sont premiers : écris maintenant le produit avec les puissances ci-dessous !';
      } else {
        ptSt.fb = `✓ Exact ! ${n.val} est bien un nombre premier. Continue sur les autres branches.`;
      }
      ptSt.fbType = 'ok';
      playTone(760, 0.08);
    } else {
      const d = smallestFactor(n.val);
      ptSt.fb = `❌ ${n.val} n’est pas premier : il est divisible par ${d} (${d} × ${n.val / d}). Clique sur « décomposer » !`;
      ptSt.fbType = 'err';
      playTone(220, 0.14);
    }
    refresh();
  };
  window.mPtOpenSplit = (id) => {
    const n = ptFindNode(ptSt.root, id);
    if (!n) return;
    if (isPrime(n.val)) {
      ptSt.fb = `💡 ${n.val} ne se décompose pas davantage : c’est un nombre premier ! Clique sur « premier ».`;
      ptSt.fbType = 'info';
      refresh();
      return;
    }
    ptSt.activeSplitId = id;
    ptSt.splitInA = '';
    ptSt.splitInB = '';
    refresh();
    setTimeout(() => { const el = document.getElementById('ptSplitA'); if (el) el.focus(); }, 20);
  };
  window.mPtSetSplit = (which, v) => {
    if (which === 'a') ptSt.splitInA = v;
    else ptSt.splitInB = v;
  };
  window.mPtCancelSplit = () => { ptSt.activeSplitId = null; refresh(); };
  window.mPtDirectSplit = (id, a, b) => {
    const n = ptFindNode(ptSt.root, id);
    if (!n || a * b !== n.val || a <= 1 || b <= 1) return;
    n.left = _ptNewNode(a);
    n.right = _ptNewNode(b);
    ptSt.activeSplitId = null;
    ptSt.fb = `✓ Exact ! ${n.val} = ${a} × ${b}. Continue sur chaque branche !`;
    ptSt.fbType = 'ok';
    playTone(680, 0.07);
    refresh();
  };
  window.mPtApplySplit = () => {
    const n = ptFindNode(ptSt.root, ptSt.activeSplitId);
    if (!n) return;
    const a = parseInt(ptSt.splitInA, 10);
    const b = parseInt(ptSt.splitInB, 10);
    if (!a || !b || a <= 1 || b <= 1) {
      ptSt.fb = '⚠️ Choisis deux facteurs entiers supérieurs ou égaux à 2 (on n’utilise pas × 1).';
      ptSt.fbType = 'err';
      refresh();
      return;
    }
    if (a * b !== n.val) {
      ptSt.fb = `❌ ${a} × ${b} = ${a * b}, ce n’est pas égal à ${n.val} ! Réessaie.`;
      ptSt.fbType = 'err';
      playTone(220, 0.14);
      refresh();
      return;
    }
    window.mPtDirectSplit(n.id, a, b);
  };
  window.mPtKey = (k) => {
    if (k === 'DEL') {
      if (ptSt.exprInput.endsWith(' × ')) ptSt.exprInput = ptSt.exprInput.slice(0, -3);
      else ptSt.exprInput = ptSt.exprInput.slice(0, -1);
    } else {
      if (ptSt.exprInput.length < 36) ptSt.exprInput += k;
    }
    refresh();
  };
  window.mPtVerifyFinal = () => {
    const curN = ptSt.root ? ptSt.root.val : 16;
    const res = ptVerifyFinalExpr(ptSt.exprInput, curN);
    ptSt.fb = res.msg;
    ptSt.fbType = res.ok ? 'ok' : 'err';
    if (res.ok) {
      ptSt.solvedCurrent = true;
      ptSt.doneSet[ptSt.qIdx] = true;
      playTone(880, 0.16);
    } else {
      playTone(220, 0.16);
    }
    refresh();
  };
  window.mPtRestart = () => { ptLoadQuestion(ptSt.qIdx); refresh(); };
  window.mPtNext = () => { ptLoadQuestion((ptSt.qIdx + 1) % ptSt.series.length); refresh(); };
  window.mPtNewSeries = () => {
    const shuffled = [...PRIME_SERIES_POOL].sort(() => Math.random() - 0.5).slice(0, 10).sort((a, b) => a - b);
    ptSt.series = shuffled;
    ptSt.doneSet = {};
    ptLoadQuestion(0);
    refresh();
  };

  /* ==================== ENREGISTREMENT DANS LA VITRINE 5 DOMAINES ==================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({
      id: 'carrelage',
      label: '💥 Carrelage PGCD',
      domain: 'nombres',
      icon: '💥',
      ch: 'Ch. 14',
      desc: 'Paver une pièce sans casser de carreau (« Crac ! »), coût en € et PGCD',
      render: renderCarrelageTab
    });
    window.registerManipTab({
      id: 'prime_tree',
      label: '🌳 Arbre Premiers',
      domain: 'nombres',
      icon: '🌳',
      ch: 'Ch. 14',
      desc: 'Arbre interactif de décomposition en facteurs premiers (10 Q + clavier puissances)',
      render: renderPrimeTreeTab
    });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_carrelage', cat: '🧱 Manip', icon: '💥', label: 'Atelier Carrelage PGCD (« Crac ! » & Coût — Ch. 14)', kw: 'carrelage pgcd diviseurs crac paver carreau arithmetique', run: () => window.openManipLab && window.openManipLab('carrelage') });
    window.registerCmdTool({ id: 'tool_primetree', cat: '🧱 Manip', icon: '🌳', label: 'Arbre de Décomposition en Facteurs Premiers (Ch. 14)', kw: 'arbre facteurs premiers decomposition puissance arithmetique', run: () => window.openManipLab && window.openManipLab('prime_tree') });
  }


  /* ==========================================================================
   * 3. 🧱 TUILES ALGÉBRIQUES v2 : HACHURES NÉGATIVES + GRILLE DE DÉVELOPPEMENT
   *    (14 ÉCRANS PROGRESSIFS + BASCULE AVEC RELATIFS / SIMPLIFIÉE — v228)
   * ========================================================================== */
  const HATCH_BG = 'repeating-linear-gradient(-45deg, #b91c1c, #b91c1c 6px, #dc2626 6px, #dc2626 12px)';

  const DEV_SCREENS = [
    { id: 1,  label: '2(x + 3)',         r: [1, 1],         c: ['x', 1, 1, 1] },
    { id: 2,  label: '3(x − 2)',         r: [1, 1, 1],      c: ['x', -1, -1] },
    { id: 3,  label: '2(2x + 1)',        r: [1, 1],         c: ['x', 'x', 1] },
    { id: 4,  label: 'x(x + 3)',         r: ['x'],          c: ['x', 1, 1, 1] },
    { id: 5,  label: 'x(2x − 1)',        r: ['x'],          c: ['x', 'x', -1] },
    { id: 6,  label: '−2(x − 3)',        r: [-1, -1],       c: ['x', -1, -1, -1] },
    { id: 7,  label: '(x + 1)(x + 2)',   r: ['x', 1],       c: ['x', 1, 1] },
    { id: 8,  label: '(x + 2)(x + 3)',   r: ['x', 1, 1],    c: ['x', 1, 1, 1] },
    { id: 9,  label: '(x + 2)(x − 1)',   r: ['x', 1, 1],    c: ['x', -1] },
    { id: 10, label: '(x − 2)(x − 1)',   r: ['x', -1, -1],  c: ['x', -1] },
    { id: 11, label: '(2x + 1)(x − 2)',  r: ['x', 'x', 1],  c: ['x', -1, -1] },
    { id: 12, label: '(−x + 2)(2x − 2)', r: ['-x', 1, 1],   c: ['x', 'x', -1, -1] },
    { id: 13, label: '(x + 3)(x − 3)',   r: ['x', 1, 1, 1], c: ['x', -1, -1, -1] },
    { id: 14, label: '(2x − 1)(−x + 2)', r: ['x', 'x', -1], c: ['-x', 1, 1] }
  ];

  const t2St = {
    mode: 'reduce',      // 'reduce' | 'develop'
    items: ['px2', 'px', 'px', 'nx2', 'p1', 'nx2', 'px', 'n1'],
    showExpr: true,
    exprStyle: 'rel',    // 'rel' (Avec les relatifs) | 'simp' (Simplifiée)
    devIdx: 11,          // Démarre sur l'écran 12 (-x + 2)(2x - 2) ou librement navigable 1..14
    devDone: {},
    devCells: {},        // 'r_c' -> 'px2'|'nx2'|'px'|'nx'|'p1'|'n1'
    devShowCorr: false,
    devFb: ''
  };

  function _t2ExpectedProduct(rowTok, colTok) {
    const parse = (t) => (t === 'x' ? { s: 1, deg: 1 } : (t === '-x' ? { s: -1, deg: 1 } : { s: t >= 0 ? 1 : -1, deg: 0 }));
    const a = parse(rowTok), b = parse(colTok);
    const s = a.s * b.s;
    const deg = a.deg + b.deg;
    if (deg === 2) return s > 0 ? 'px2' : 'nx2';
    if (deg === 1) return s > 0 ? 'px' : 'nx';
    return s > 0 ? 'p1' : 'n1';
  }

  function _t2TileHtml(kind, orient, small) {
    const k = kind;
    const isNeg = k.startsWith('n');
    const isX2 = k.endsWith('x2');
    const isX = k.endsWith('x') && !isX2;
    const lbl = k === 'px2' ? 'x²' : (k === 'nx2' ? '−x²' : (k === 'px' ? 'x' : (k === 'nx' ? '−x' : (k === 'p1' ? '1' : '−1'))));
    const unit = small ? 22 : 28;
    const xLen = small ? 54 : 68;
    let w = unit, h = unit;
    if (isX2) { w = xLen; h = xLen; }
    else if (isX) {
      if (orient === 'v') { w = unit; h = xLen; }
      else { w = xLen; h = unit; }
    }
    const bg = isNeg ? HATCH_BG : (isX2 ? '#2563eb' : (isX ? '#16a34a' : '#f59e0b'));
    const bd = isNeg ? '#7f1d1d' : (isX2 ? '#1e3a8a' : (isX ? '#14532d' : '#92400e'));
    const fg = '#ffffff';
    return `<span style="display:inline-flex; align-items:center; justify-content:center; width:${w}px; height:${h}px; background:${bg}; border:2px solid ${bd}; border-radius:7px; color:${fg}; font-weight:900; font-size:${small ? '0.78rem' : '0.88rem'}; box-shadow:0 2px 5px rgba(0,0,0,0.14); text-shadow:0 1px 2px rgba(0,0,0,0.4); user-select:none;">${lbl}</span>`;
  }

  function _t2FormatRawRel(list) {
    if (!list.length) return '0';
    const map = { px2: 'x²', nx2: '(−x²)', px: 'x', nx: '(−x)', p1: '1', n1: '(−1)' };
    return list.map((k, idx) => (idx === 0 ? map[k] : `+ ${map[k]}`)).join(' ');
  }

  function _t2FormatSimp(list) {
    let a = 0, b = 0, c = 0;
    list.forEach(k => {
      if (k === 'px2') a++; else if (k === 'nx2') a--;
      else if (k === 'px') b++; else if (k === 'nx') b--;
      else if (k === 'p1') c++; else if (k === 'n1') c--;
    });
    const parts = [];
    const push = (coef, sym) => {
      if (!coef) return;
      const abs = Math.abs(coef);
      const body = sym ? (abs === 1 ? sym : `${abs}${sym}`) : String(abs);
      if (!parts.length) parts.push(coef < 0 ? `−${body}` : body);
      else parts.push(`${coef < 0 ? '−' : '+'} ${body}`);
    };
    push(a, 'x²'); push(b, 'x'); push(c, '');
    return parts.length ? parts.join(' ') : '0';
  }

  function _t2CountZeroPairs(list) {
    const cnt = { px2: 0, nx2: 0, px: 0, nx: 0, p1: 0, n1: 0 };
    list.forEach(k => { if (cnt[k] !== undefined) cnt[k]++; });
    return Math.min(cnt.px2, cnt.nx2) + Math.min(cnt.px, cnt.nx) + Math.min(cnt.p1, cnt.n1);
  }

  function _t2InitDevDefault() {
    t2St.devCells = {};
    t2St.devShowCorr = false;
    t2St.devFb = 'Clique sur chaque case de la grille pour poser la bonne tuile produit (ou clique sur « Voir la correction »).';
  }

  function renderTilesV2Tab() {
    const isDev = t2St.mode === 'develop';

    const modeBar = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:12px; padding:9px 13px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${!isDev ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 13px; font-size:0.83rem; font-weight:900;" onclick="mT2SetMode('reduce')">🧱 1. Créer &amp; Réduire (Paires nulles)</button>
          <button type="button" class="btn ${isDev ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 13px; font-size:0.83rem; font-weight:900;" onclick="mT2SetMode('develop')">✖️ 2. Grille de Développement (14 écrans)</button>
        </div>
        <span style="font-size:0.74rem; font-weight:800; color:#7f1d1d; background:#fef2f2; border:1px solid #fecaca; padding:3px 9px; border-radius:999px;">🟥 Rayé rouge = tuile négative</span>
      </div>`;

    if (!isDev) {
      const zp = _t2CountZeroPairs(t2St.items);
      const exprTxt = t2St.exprStyle === 'rel' ? _t2FormatRawRel(t2St.items) : _t2FormatSimp(t2St.items);
      const pal = [
        ['px2', 'x²', '#2563eb', false], ['px', 'x', '#16a34a', false], ['p1', '1', '#f59e0b', false],
        ['nx2', '−x²', '#b91c1c', true], ['nx', '−x', '#b91c1c', true], ['n1', '−1', '#b91c1c', true]
      ];
      return `
        ${modeBar}
        <div style="display:grid; grid-template-columns:1.55fr minmax(250px, 1fr); gap:12px; align-items:start;">
          <!-- Plateau quadrillé + palette -->
          <div style="display:flex; flex-direction:column; gap:9px;">
            <div style="background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:12px; padding:9px 11px; display:flex; flex-direction:column; gap:7px;">
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                ${pal.map(([k, lbl, col, neg]) => `
                  <button type="button" onclick="mT2Add('${k}')" style="display:inline-flex; align-items:center; gap:6px; padding:5px 11px; border-radius:10px; border:1.5px solid #cbd5e1; background:#ffffff; cursor:pointer; font-weight:900; font-size:0.84rem; color:#0f172a; font-family:inherit;">
                    <span style="width:18px; height:18px; border-radius:4px; background:${neg ? HATCH_BG : col}; display:inline-block; border:1px solid rgba(0,0,0,0.2);"></span>
                    <span>${lbl}</span>
                  </button>`).join('')}
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="mT2FlipAll()">± Signe (tout opposer)</button>
                <button type="button" class="btn btn-primary" ${zp === 0 ? 'disabled' : ''} style="padding:5px 11px; font-size:0.78rem; background:#7c3aed; border-color:#7c3aed;" onclick="mT2CancelPairs()">✨ Paires nulles (${zp})</button>
                <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="mT2Random()">🎲 Exemple</button>
                <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="mT2Clear()">🗑️ Tout effacer</button>
              </div>
            </div>

            <div style="background:#ffffff; background-image:linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px); background-size:24px 24px; border:1.8px solid #cbd5e1; border-radius:14px; padding:14px; min-height:200px; display:flex; flex-wrap:wrap; align-items:flex-start; align-content:flex-start; gap:8px;">
              ${t2St.items.length ? t2St.items.map((k, idx) => `
                <button type="button" onclick="mT2RemoveAt(${idx})" title="Cliquer pour retirer cette tuile" style="background:none; border:none; padding:0; cursor:pointer; transition:transform 0.1s;" onmouseover="this.style.transform='scale(1.06)'" onmouseout="this.style.transform=''">
                  ${_t2TileHtml(k, 'h', false)}
                </button>`).join('') : '<span style="margin:auto; color:#64748b; font-weight:800; font-size:0.9rem;">Plateau vide (= 0). Clique sur une tuile ci-dessus pour la poser !</span>'}
            </div>
          </div>

          <!-- Panneau droit façon GodsOfMath -->
          <div style="background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:14px; padding:12px 14px; display:flex; flex-direction:column; gap:10px;">
            <div style="font-size:0.8rem; font-weight:700; color:#475569;">Touche une tuile en haut pour l’ajouter, ou clique sur une tuile posée pour la retirer.</div>
            <button type="button" class="btn ${t2St.showExpr ? 'btn-success' : 'btn-secondary'}" style="width:100%; font-weight:900;" onclick="mT2ToggleShow()">${t2St.showExpr ? '🙈 Masquer l’expression' : '👁️ Afficher l’expression'}</button>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
              <button type="button" class="btn ${t2St.exprStyle === 'rel' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 8px; font-size:0.78rem;" onclick="mT2SetStyle('rel')">Avec les relatifs</button>
              <button type="button" class="btn ${t2St.exprStyle === 'simp' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 8px; font-size:0.78rem;" onclick="mT2SetStyle('simp')">Simplifiée</button>
            </div>
            ${t2St.showExpr ? `
              <div style="background:#ffffff; border:1.6px solid #cbd5e1; border-radius:11px; padding:10px 12px; min-height:76px;">
                <div style="font-size:0.73rem; font-weight:800; color:#64748b; margin-bottom:4px;">Expression représentée par les tuiles :</div>
                <div style="font-size:1.15rem; font-weight:900; font-family:monospace; color:#1e3a8a; line-height:1.45;">${esc(exprTxt)}</div>
              </div>` : `<div style="background:#f8fafc; border:1.4px dashed #cbd5e1; border-radius:11px; padding:14px; text-align:center; font-size:0.8rem; color:#64748b; font-weight:700;">Expression masquée — fais deviner la classe avant d’afficher !</div>`}
            <div style="font-size:0.74rem; color:#64748b; font-weight:700; margin-top:auto;">💡 Seules les tuiles de même famille (<strong>x²</strong>, <strong>x</strong> ou <strong>1</strong>) s’additionnent ou forment des paires nulles.</div>
          </div>
        </div>`;
    }

    // Mode 2 : Grille de Développement × (14 écrans)
    const sc = DEV_SCREENS[t2St.devIdx] || DEV_SCREENS[0];
    const placedList = [];
    let totalCells = sc.r.length * sc.c.length;
    let exactCells = 0;

    for (let ri = 0; ri < sc.r.length; ri++) {
      for (let ci = 0; ci < sc.c.length; ci++) {
        const key = `${ri}_${ci}`;
        const exp = _t2ExpectedProduct(sc.r[ri], sc.c[ci]);
        const cur = t2St.devShowCorr ? exp : (t2St.devCells[key] || null);
        if (cur) {
          placedList.push(cur);
          if (cur === exp) exactCells++;
        }
      }
    }
    const devExpr = t2St.exprStyle === 'rel' ? _t2FormatRawRel(placedList) : _t2FormatSimp(placedList);
    const allCorrect = exactCells === totalCells;

    const tokToKind = (t) => (t === 'x' ? 'px' : (t === '-x' ? 'nx' : (t > 0 ? 'p1' : 'n1')));

    return `
      ${modeBar}
      <!-- Navigation écrans 1..14 -->
      <div style="display:flex; justify-content:center; align-items:center; gap:5px; flex-wrap:wrap; background:#fdf8ee; border:1.4px solid #e7d8b9; border-radius:12px; padding:7px 10px;">
        <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.8rem;" onclick="mT2DevGo(${(t2St.devIdx + DEV_SCREENS.length - 1) % DEV_SCREENS.length})">◀</button>
        ${DEV_SCREENS.map((s, idx) => {
          const on = idx === t2St.devIdx;
          const done = !!t2St.devDone[idx];
          return `<button type="button" onclick="mT2DevGo(${idx})" style="width:29px; height:29px; border-radius:50%; border:${on ? '2.5px solid #2563eb' : '1.4px solid #cbd5e1'}; background:${done ? '#15803d' : (on ? '#2563eb' : '#ffffff')}; color:${(done || on) ? '#ffffff' : '#334155'}; font-weight:900; font-size:0.78rem; cursor:pointer;">${idx + 1}</button>`;
        }).join('')}
        <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.8rem;" onclick="mT2DevGo(${(t2St.devIdx + 1) % DEV_SCREENS.length})">▶</button>
      </div>

      <div style="display:grid; grid-template-columns:1.45fr minmax(250px, 1fr); gap:12px; align-items:start;">
        <!-- Grille de multiplication × -->
        <div style="background:#ffffff; background-image:linear-gradient(#f1f5f9 1px, transparent 1px), linear-gradient(90deg, #f1f5f9 1px, transparent 1px); background-size:22px 22px; border:1.8px solid #cbd5e1; border-radius:14px; padding:14px; overflow-x:auto;">
          <table style="border-collapse:separate; border-spacing:5px; margin:0 auto;">
            <thead>
              <tr>
                <th style="width:36px; height:36px; text-align:center; font-size:1.15rem; font-weight:900; color:#1e293b; border-right:2.5px solid #0f172a; border-bottom:2.5px solid #0f172a;">×</th>
                ${sc.c.map(ct => `<th style="text-align:center; padding-bottom:6px; border-bottom:2.5px solid #0f172a;">${_t2TileHtml(tokToKind(ct), 'h', true)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${sc.r.map((rt, ri) => `
                <tr>
                  <td style="text-align:center; padding-right:6px; border-right:2.5px solid #0f172a;">${_t2TileHtml(tokToKind(rt), 'v', true)}</td>
                  ${sc.c.map((ct, ci) => {
                    const key = `${ri}_${ci}`;
                    const exp = _t2ExpectedProduct(rt, ct);
                    const cur = t2St.devShowCorr ? exp : (t2St.devCells[key] || null);
                    const isX2Cell = exp.endsWith('x2');
                    const isVertX = exp.endsWith('x') && !isX2Cell && (rt === 'x' || rt === '-x');
                    const cellW = (ct === 'x' || ct === '-x') ? 56 : 26;
                    const cellH = (rt === 'x' || rt === '-x') ? 56 : 26;
                    const okMark = cur ? (cur === exp ? '2px solid #16a34a' : '2px solid #ef4444') : '1.8px dashed #94a3b8';
                    return `<td style="text-align:center; vertical-align:middle;">
                      <button type="button" onclick="mT2DevToggleCell(${ri},${ci})" title="Cliquer pour poser / inverser le signe de la tuile produit" style="min-width:${cellW}px; min-height:${cellH}px; padding:2px; border-radius:8px; border:${okMark}; background:${cur ? 'transparent' : 'rgba(241,245,249,0.75)'}; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;">
                        ${cur ? _t2TileHtml(cur, isVertX ? 'v' : 'h', true) : '<span style="font-size:0.78rem; font-weight:900; color:#94a3b8;">?</span>'}
                      </button>
                    </td>`;
                  }).join('')}
                </tr>`).join('')}
            </tbody>
          </table>
          <div style="text-align:center; font-size:0.76rem; font-weight:800; color:#475569; margin-top:8px;">👆 Clique sur chaque case « ? » pour poser la tuile produit (re-clique pour changer son signe + / −).</div>
        </div>

        <!-- Panneau droit : Consigne + Expression + Correction -->
        <div style="background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:14px; padding:12px 14px; display:flex; flex-direction:column; gap:10px;">
          <div>
            <div style="font-size:0.75rem; font-weight:800; color:#64748b;">Écran ${t2St.devIdx + 1} / ${DEV_SCREENS.length}</div>
            <div style="font-size:0.84rem; font-weight:800; color:#334155;">Crée le développement de :</div>
            <div style="font-size:1.35rem; font-weight:900; color:#0f172a; text-align:center; margin-top:4px; font-family:monospace;">${esc(sc.label)}</div>
          </div>

          <button type="button" class="btn ${t2St.showExpr ? 'btn-success' : 'btn-secondary'}" style="width:100%; font-weight:900;" onclick="mT2ToggleShow()">${t2St.showExpr ? '🙈 Masquer l’expression' : '👁️ Afficher l’expression'}</button>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            <button type="button" class="btn ${t2St.exprStyle === 'rel' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 7px; font-size:0.77rem;" onclick="mT2SetStyle('rel')">Avec les relatifs</button>
            <button type="button" class="btn ${t2St.exprStyle === 'simp' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 7px; font-size:0.77rem;" onclick="mT2SetStyle('simp')">Simplifiée</button>
          </div>

          ${t2St.showExpr ? `
            <div style="background:#ffffff; border:1.6px solid ${allCorrect ? '#16a34a' : '#cbd5e1'}; border-radius:11px; padding:9px 11px;">
              <div style="font-size:0.72rem; font-weight:800; color:#64748b;">Expression représentée par les tuiles :</div>
              <div style="font-size:1.12rem; font-weight:900; font-family:monospace; color:${allCorrect ? '#15803d' : '#1e3a8a'}; margin-top:3px;">${esc(devExpr)}</div>
            </div>` : ''}

          ${allCorrect ? `<div style="background:#dcfce7; border:1.5px solid #16a34a; color:#14532d; border-radius:10px; padding:7px 10px; font-size:0.82rem; font-weight:900; text-align:center;">🏆 Grille complète et exacte : ${esc(sc.label)} = ${esc(_t2FormatSimp(placedList))} !</div>` : ''}

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-top:4px;">
            <button type="button" class="btn btn-primary" style="padding:7px 9px; font-size:0.8rem;" onclick="mT2DevCorr()">${t2St.devShowCorr ? '🙈 Masquer corrigé' : '👁️ Voir la correction'}</button>
            <button type="button" class="btn btn-secondary" style="padding:7px 9px; font-size:0.8rem;" onclick="mT2DevReset()">↺ Recommencer</button>
          </div>
        </div>
      </div>`;
  }

  window.mT2SetMode = (m) => { t2St.mode = m === 'develop' ? 'develop' : 'reduce'; refresh(); };
  window.mT2Add = (k) => { if (t2St.items.length < 36) t2St.items.push(k); playTone(560, 0.04); refresh(); };
  window.mT2RemoveAt = (idx) => { t2St.items.splice(idx, 1); refresh(); };
  window.mT2FlipAll = () => {
    const opp = { px2: 'nx2', nx2: 'px2', px: 'nx', nx: 'px', p1: 'n1', n1: 'p1' };
    t2St.items = t2St.items.map(k => opp[k] || k);
    refresh();
  };
  window.mT2CancelPairs = () => {
    const pairs = [['px2', 'nx2'], ['px', 'nx'], ['p1', 'n1']];
    let removed = 0;
    pairs.forEach(([pos, neg]) => {
      while (t2St.items.includes(pos) && t2St.items.includes(neg)) {
        t2St.items.splice(t2St.items.indexOf(pos), 1);
        t2St.items.splice(t2St.items.indexOf(neg), 1);
        removed++;
      }
    });
    if (removed) playTone(820, 0.12);
    refresh();
  };
  window.mT2Random = () => {
    const pool = ['px2', 'nx2', 'px', 'px', 'nx', 'p1', 'p1', 'n1'];
    t2St.items = Array.from({ length: 7 }, () => pool[Math.floor(Math.random() * pool.length)]);
    refresh();
  };
  window.mT2Clear = () => { t2St.items = []; refresh(); };
  window.mT2ToggleShow = () => { t2St.showExpr = !t2St.showExpr; refresh(); };
  window.mT2SetStyle = (s) => { t2St.exprStyle = s === 'simp' ? 'simp' : 'rel'; refresh(); };
  window.mT2DevGo = (idx) => { t2St.devIdx = idx; _t2InitDevDefault(); refresh(); };
  window.mT2DevReset = () => { _t2InitDevDefault(); refresh(); };
  window.mT2DevCorr = () => { t2St.devShowCorr = !t2St.devShowCorr; refresh(); };
  window.mT2DevToggleCell = (ri, ci) => {
    const sc = DEV_SCREENS[t2St.devIdx] || DEV_SCREENS[0];
    const key = `${ri}_${ci}`;
    const exp = _t2ExpectedProduct(sc.r[ri], sc.c[ci]);
    const deg = exp.endsWith('x2') ? 'x2' : (exp.endsWith('x') ? 'x' : '1');
    const posK = 'p' + deg, negK = 'n' + deg;
    t2St.devShowCorr = false;
    const cur = t2St.devCells[key];
    if (!cur) t2St.devCells[key] = posK;
    else if (cur === posK) t2St.devCells[key] = negK;
    else delete t2St.devCells[key];
    // Vérifier si toute la grille est juste
    let okAll = true;
    for (let r = 0; r < sc.r.length; r++) {
      for (let c = 0; c < sc.c.length; c++) {
        if (t2St.devCells[`${r}_${c}`] !== _t2ExpectedProduct(sc.r[r], sc.c[c])) okAll = false;
      }
    }
    if (okAll) {
      t2St.devDone[t2St.devIdx] = true;
      playTone(880, 0.14);
    } else {
      playTone(540, 0.04);
    }
    refresh();
  };

  /* ==========================================================================
   * 4. 🔴🟢 NOMBRES RELATIFS — 4 MODES COMPLETS (LIBRE, +, −, × — v228, CH. 3)
   * ========================================================================== */
  const rel4 = {
    mode: 'mul', // 'free' | 'add' | 'sub' | 'mul'
    // Libre
    fPos: 3, fNeg: 5, fGrouped: false, fChal: null, fFb: '',
    // Addition / Soustraction / Multiplication
    a: -3, b: -4,
    step: 0 // 0: énoncé/départ | 1: préparation | 2: opération | 3: résultat final
  };

  function _relFmt(n) { return n < 0 ? `−${Math.abs(n)}` : `+${n}`; }
  function _relParen(n) { return n < 0 ? `(−${Math.abs(n)})` : String(n); }
  function _relChip(sign, dim) {
    const isPos = sign === '+';
    return `<span style="display:inline-flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:50%; background:${isPos ? '#16a34a' : '#dc2626'}; border:2.5px solid ${isPos ? '#14532d' : '#7f1d1d'}; color:#ffffff; font-weight:900; font-size:1.15rem; margin:2px; box-shadow:0 2px 5px rgba(0,0,0,0.16); ${dim ? 'opacity:0.32; text-decoration:line-through;' : ''}">${sign}</span>`;
  }
  function _relChips(n, sign, dim) { return Array.from({ length: Math.max(0, n) }, () => _relChip(sign, dim)).join(''); }

  function renderRelatifs4ModesTab() {
    const tabs = [
      ['free', '🎛️ Libre'],
      ['add',  '➕ Addition'],
      ['sub',  '➖ Soustraction'],
      ['mul',  '✖️ Multiplication']
    ];

    const headerBar = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:12px; padding:9px 12px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${tabs.map(([id, lbl]) => `
            <button type="button" class="btn ${rel4.mode === id ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.83rem; font-weight:900;" onclick="mRel4SetMode('${id}')">${lbl}</button>`).join('')}
        </div>
        <span style="font-size:0.75rem; font-weight:800; color:#475569;">🟢 +1 (gain) &nbsp;•&nbsp; 🔴 −1 (perte) &nbsp;•&nbsp; 🟢+🔴 = 0</span>
      </div>`;

    if (rel4.mode === 'free') {
      const pairs = Math.min(rel4.fPos, rel4.fNeg);
      if (pairs === 0) rel4.fGrouped = false;
      const val = rel4.fPos - rel4.fNeg;
      const remP = rel4.fPos - pairs, remN = rel4.fNeg - pairs;
      const board = (rel4.fPos + rel4.fNeg === 0)
        ? '<span style="color:#64748b; font-weight:800;">Plateau vide (= 0)</span>'
        : (rel4.fGrouped && pairs > 0
          ? `<div style="width:100%; display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px;">
               <div style="background:#ede9fe; border:2px dashed #7c3aed; border-radius:12px; padding:9px; text-align:center;">
                 <div style="font-size:0.74rem; font-weight:900; color:#5b21b6; margin-bottom:5px;">🔗 ${pairs} paire(s) nulle(s) (+1 − 1 = 0)</div>
                 <div>${Array.from({ length: pairs }, () => `<span style="display:inline-flex; align-items:center; padding:2px 6px; border-radius:999px; border:1.8px dashed #7c3aed; background:rgba(124,58,237,0.1); margin:3px;">${_relChip('+')}${_relChip('−')}</span>`).join('')}</div>
               </div>
               <div style="background:#ffffff; border:2px solid #16a34a; border-radius:12px; padding:9px; text-align:center;">
                 <div style="font-size:0.74rem; font-weight:900; color:#15803d; margin-bottom:5px;">✅ Jetons restants (= ${val > 0 ? '+' + val : val})</div>
                 <div>${remP > 0 ? _relChips(remP, '+') : (remN > 0 ? _relChips(remN, '−') : '<span style="color:#64748b; font-weight:800;">0</span>')}</div>
               </div>
             </div>`
          : `${_relChips(rel4.fPos, '+')}${_relChips(rel4.fNeg, '−')}`);

      return `
        ${headerBar}
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:7px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" onclick="mRel4FreeAdd(1,0)" style="background:#dcfce7; border:1.8px solid #16a34a; color:#14532d; font-weight:900; padding:6px 11px; border-radius:9px; cursor:pointer;">+ Jeton (+1)</button>
            <button type="button" onclick="mRel4FreeAdd(0,1)" style="background:#fee2e2; border:1.8px solid #dc2626; color:#991b1b; font-weight:900; padding:6px 11px; border-radius:9px; cursor:pointer;">+ Jeton (−1)</button>
            <button type="button" onclick="mRel4FreeAdd(1,1)" style="background:#f1f5f9; border:1.8px solid #475569; color:#0f172a; font-weight:900; padding:6px 11px; border-radius:9px; cursor:pointer;">⊕ Paire nulle</button>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${!rel4.fGrouped
              ? `<button type="button" class="btn btn-primary" ${pairs === 0 ? 'disabled' : ''} style="background:#7c3aed; border-color:#7c3aed;" onclick="mRel4FreeGroup()">🔗 Regrouper (${pairs})</button>`
              : `<button type="button" class="btn btn-primary" style="background:#7c3aed; border-color:#7c3aed;" onclick="mRel4FreeCancel()">✨ Supprimer paires (${pairs})</button>`}
            <button type="button" class="btn btn-success" onclick="mRel4FreeChal()">🎯 Défi</button>
            <button type="button" class="btn btn-secondary" onclick="mRel4FreeReset()">↺ Zéro</button>
          </div>
        </div>
        ${rel4.fChal ? `
          <div style="background:#fffbeb; border:2px solid #f59e0b; border-radius:11px; padding:9px 13px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <strong style="font-size:1rem; color:#78350f;">🎯 Défi : ${esc(rel4.fChal.expr)} = ?</strong>
            <button type="button" class="btn btn-primary" onclick="mRel4FreeCheck()">✅ Vérifier mon plateau</button>
          </div>` : ''}
        <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:15px; padding:16px; min-height:135px; display:flex; flex-wrap:wrap; align-items:center; justify-content:center;">${board}</div>
        <div style="background:linear-gradient(135deg,#f0fdf4,#fef2f2); border:1.8px solid #64748b; border-radius:12px; padding:10px 15px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:1.3rem; font-family:monospace; color:#0f172a;">Valeur du plateau = ${val > 0 ? '+' + val : val}</strong>
          <span style="font-size:0.82rem; font-weight:800; color:#475569;">${rel4.fPos} vert(s) • ${rel4.fNeg} rouge(s) • ${pairs} paire(s) nulle(s)</span>
        </div>
        ${rel4.fFb ? `<div style="font-size:0.86rem; font-weight:800; color:#1e3a8a; background:#eef2ff; border:1.5px solid #a5b4fc; border-radius:10px; padding:8px 12px;">${esc(rel4.fFb)}</div>` : ''}`;
    }

    // Modes guidés : Addition / Soustraction / Multiplication
    const isMul = rel4.mode === 'mul';
    const lim = isMul ? 5 : 9;
    const a = Math.max(-lim, Math.min(lim, rel4.a));
    const b = Math.max(-lim, Math.min(lim, rel4.b));
    rel4.a = a; rel4.b = b;
    const opSym = rel4.mode === 'add' ? '+' : (rel4.mode === 'sub' ? '−' : '×');
    const res = rel4.mode === 'add' ? (a + b) : (rel4.mode === 'sub' ? (a - b) : (a * b));
    const exprTitle = `${_relParen(a)} ${opSym} ${_relParen(b)}`;

    const selectorBar = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:13px; padding:10px 14px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <strong style="font-size:0.84rem; color:#334155;">1er nombre :</strong>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px;" onclick="mRel4Param('a',-1)">−</button>
          <span style="min-width:38px; text-align:center; font-weight:900; font-size:1.02rem; color:${a >= 0 ? '#15803d' : '#dc2626'};">${_relFmt(a)}</span>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px;" onclick="mRel4Param('a',1)">+</button>

          <strong style="font-size:1.15rem; color:#4f46e5; margin:0 4px;">${opSym}</strong>

          <strong style="font-size:0.84rem; color:#334155;">2e nombre :</strong>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px;" onclick="mRel4Param('b',-1)">−</button>
          <span style="min-width:38px; text-align:center; font-weight:900; font-size:1.02rem; color:${b >= 0 ? '#15803d' : '#dc2626'};">${_relFmt(b)}</span>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px;" onclick="mRel4Param('b',1)">+</button>
        </div>
        <button type="button" class="btn btn-success" style="padding:5px 12px; font-size:0.8rem;" onclick="mRel4Rand()">🎲 Nouveau calcul</button>
      </div>`;

    let stageHtml = '';
    let stepLabels = [];
    let explainMsg = '';

    if (rel4.mode === 'add') {
      stepLabels = ['1. Poser a', '2. Ajouter b', '3. Annuler paires nulles'];
      const pA = a > 0 ? a : 0, nA = a < 0 ? -a : 0;
      const pB = b > 0 ? b : 0, nB = b < 0 ? -b : 0;
      const totP = pA + pB, totN = nA + nB;
      const pairs = Math.min(totP, totN);

      if (rel4.step === 0) {
        stageHtml = `<div style="text-align:center;">
          <div style="font-size:0.8rem; font-weight:900; color:#475569; margin-bottom:6px;">On commence par poser <strong>${_relParen(a)}</strong> :</div>
          <div>${pA ? _relChips(pA, '+') : (nA ? _relChips(nA, '−') : '<span style="color:#64748b; font-weight:800;">0 jeton</span>')}</div>
        </div>`;
        explainMsg = `Étape 1 : on place ${Math.abs(a)} jeton(s) ${a >= 0 ? 'vert(s) (+1)' : 'rouge(s) (−1)'}.`;
      } else if (rel4.step === 1) {
        stageHtml = `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:10px; width:100%;">
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#475569; margin-bottom:5px;">Départ : ${_relParen(a)}</div>
            <div>${pA ? _relChips(pA, '+') : (nA ? _relChips(nA, '−') : '0')}</div>
          </div>
          <div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:12px; padding:10px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#4338ca; margin-bottom:5px;">On ajoute : ${_relParen(b)}</div>
            <div>${pB ? _relChips(pB, '+') : (nB ? _relChips(nB, '−') : '0')}</div>
          </div>
        </div>`;
        explainMsg = pairs > 0
          ? `Étape 2 : il y a des verts ET des rouges → ${pairs} paire(s) nulle(s) vont s’annuler !`
          : `Étape 2 : tous les jetons sont de la même couleur → on les cumule simplement !`;
      } else {
        const remP = totP - pairs, remN = totN - pairs;
        stageHtml = `<div style="display:flex; flex-direction:column; gap:10px; align-items:center; width:100%;">
          ${pairs > 0 ? `<div style="opacity:0.7;">${Array.from({ length: pairs }, () => `<span style="display:inline-flex; align-items:center; padding:2px 6px; border-radius:999px; border:1.5px dashed #7c3aed; margin:2px;">${_relChip('+', true)}${_relChip('−', true)}</span>`).join('')}</div>` : ''}
          <div style="background:#ffffff; border:2px solid #16a34a; border-radius:12px; padding:10px 18px; text-align:center;">
            <div style="font-size:0.78rem; font-weight:900; color:#15803d; margin-bottom:4px;">✅ Résultat final : ${exprTitle} = ${res}</div>
            <div>${remP ? _relChips(remP, '+') : (remN ? _relChips(remN, '−') : '<span style="font-weight:900; color:#334155;">Plateau vide = 0</span>')}</div>
          </div>
        </div>`;
        explainMsg = `Conclusion : ${exprTitle} = ${res}. (En addition, jamais de « moins par moins = plus » : on additionne des gains et des pertes !)`;
      }
    } else if (rel4.mode === 'sub') {
      stepLabels = ['1. Poser a', '2. Préparer (paires nulles)', '3. Retirer b → Résultat'];
      const pA = a > 0 ? a : 0, nA = a < 0 ? -a : 0;
      const needPos = b > 0 ? Math.max(0, b - pA) : 0;
      const needNeg = b < 0 ? Math.max(0, -b - nA) : 0;
      const addPairs = Math.max(needPos, needNeg);

      if (rel4.step === 0) {
        stageHtml = `<div style="text-align:center;">
          <div style="font-size:0.8rem; font-weight:900; color:#475569; margin-bottom:6px;">Départ : <strong>${_relParen(a)}</strong> — on veut <strong>retirer ${_relParen(b)}</strong></div>
          <div>${pA ? _relChips(pA, '+') : (nA ? _relChips(nA, '−') : '0')}</div>
        </div>`;
        explainMsg = addPairs > 0
          ? `Problème : on n’a pas assez de jetons ${b > 0 ? 'verts (+1)' : 'rouges (−1)'} à retirer ! On va ajouter ${addPairs} paire(s) nulle(s) (qui valent 0).`
          : `On a déjà assez de jetons ${b >= 0 ? 'verts (+1)' : 'rouges (−1)'} sur le plateau pour les retirer directement !`;
      } else if (rel4.step === 1) {
        stageHtml = `<div style="display:flex; flex-direction:column; gap:9px; align-items:center; width:100%;">
          <div style="font-size:0.8rem; font-weight:900; color:#5b21b6;">${addPairs > 0 ? `On ajoute ${addPairs} paire(s) nulle(s) (+0) sans changer la valeur (${a}) :` : `Aucune paire nulle nécessaire, on peut retirer directement :`}</div>
          <div style="display:flex; flex-wrap:wrap; justify-content:center; align-items:center; gap:6px;">
            ${pA ? _relChips(pA, '+') : ''}${nA ? _relChips(nA, '−') : ''}
            ${Array.from({ length: addPairs }, () => `<span style="display:inline-flex; align-items:center; padding:2px 6px; border-radius:999px; border:2px dashed #7c3aed; background:#ede9fe;">${_relChip('+')}${_relChip('−')}</span>`).join('')}
          </div>
        </div>`;
        explainMsg = `La valeur du plateau vaut toujours ${a}, mais maintenant on a bien ${Math.abs(b)} jeton(s) ${b > 0 ? 'vert(s)' : 'rouge(s)'} prêts à être retirés !`;
      } else {
        const remP = res > 0 ? res : 0, remN = res < 0 ? -res : 0;
        stageHtml = `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:10px; width:100%;">
          <div style="background:#fef2f2; border:1.5px dashed #ef4444; border-radius:12px; padding:10px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#991b1b; margin-bottom:5px;">✂️ Retirés : ${_relParen(b)}</div>
            <div>${b > 0 ? _relChips(b, '+', true) : (b < 0 ? _relChips(-b, '−', true) : '0')}</div>
          </div>
          <div style="background:#ffffff; border:2px solid #16a34a; border-radius:12px; padding:10px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#15803d; margin-bottom:5px;">✅ Reste : ${exprTitle} = ${res}</div>
            <div>${remP ? _relChips(remP, '+') : (remN ? _relChips(remN, '−') : '<span style="font-weight:900;">0</span>')}</div>
          </div>
        </div>`;
        explainMsg = `💡 Soustraire ${_relParen(b)} revient exactement à AJOUTER son opposé ${_relParen(-b)} : ${_relParen(a)} + ${_relParen(-b)} = ${res} !`;
      }
    } else {
      // Multiplication a × b visuelle par paquets de jetons !
      stepLabels = ['1. Comprendre a × b', '2. Paquets de jetons', '3. Règle des signes'];
      const absA = Math.abs(a), absB = Math.abs(b);
      const bSign = b >= 0 ? '+' : '−';
      const oppBSign = b >= 0 ? '−' : '+';

      if (rel4.step === 0) {
        stageHtml = `<div style="text-align:center; padding:8px;">
          <div style="font-size:1.5rem; font-weight:900; font-family:monospace; color:#1e1b4b;">${exprTitle}</div>
          <div style="font-size:0.9rem; font-weight:800; color:#475569; margin-top:6px;">
            ${a === 0 || b === 0
              ? 'Tout nombre multiplié par 0 vaut 0.'
              : (a > 0
                ? `Signification : on <strong>AJOUTE ${absA} paquet(s)</strong> de <strong>${_relParen(b)}</strong>.`
                : `Signification : on part de 0 et on <strong>RETIRE ${absA} paquet(s)</strong> de <strong>${_relParen(b)}</strong> (en utilisant ${absA} paires nulles de paquets) !`)}
          </div>
        </div>`;
        explainMsg = a < 0
          ? `Clé visuelle : multiplier par ${a} (négatif) signifie RETIRER ${absA} fois le paquet ${_relParen(b)} à partir de zéro !`
          : `Clé visuelle : multiplier par +${absA} (positif) signifie POSER ${absA} paquets identiques de ${_relParen(b)}.`;
      } else if (rel4.step === 1) {
        if (absA === 0 || absB === 0) {
          stageHtml = '<div style="font-weight:900; color:#475569;">Aucun paquet (résultat = 0)</div>';
        } else if (a > 0) {
          stageHtml = `<div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
            ${Array.from({ length: absA }, (_, i) => `
              <div style="background:#ffffff; border:2px solid #4f46e5; border-radius:12px; padding:7px 9px; text-align:center;">
                <div style="font-size:0.7rem; font-weight:900; color:#4338ca; margin-bottom:3px;">Paquet ${i + 1} (${_relParen(b)})</div>
                <div>${_relChips(absB, bSign)}</div>
              </div>`).join('')}
          </div>`;
        } else {
          stageHtml = `<div style="display:flex; flex-direction:column; gap:8px; align-items:center; width:100%;">
            <div style="font-size:0.78rem; font-weight:900; color:#5b21b6;">On prépare ${absA} paires nulles de paquets (= 0), puis on retire les paquets ${_relParen(b)} (barrés) :</div>
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              ${Array.from({ length: absA }, (_, i) => `
                <div style="background:#ede9fe; border:1.8px dashed #7c3aed; border-radius:12px; padding:7px 9px; display:flex; flex-direction:column; gap:4px; align-items:center;">
                  <div style="font-size:0.68rem; font-weight:900; color:#991b1b;">✂️ Retiré (${_relParen(b)})</div>
                  <div>${_relChips(absB, bSign, true)}</div>
                  <div style="font-size:0.68rem; font-weight:900; color:#15803d;">✅ Reste (${_relParen(-b)})</div>
                  <div>${_relChips(absB, oppBSign, false)}</div>
                </div>`).join('')}
            </div>
          </div>`;
        }
        explainMsg = a < 0 && b < 0
          ? `Regarde : retirer ${absA} paquets de jetons ROUGES (${b}) laisse ${absA} paquets de jetons VERTS (+${absB}) → résultat POSITIF (+${res}) !`
          : `Il reste ${Math.abs(res)} jeton(s) ${res >= 0 ? 'verts (+1)' : 'rouges (−1)'}.`;
      } else {
        const sameSign = (a > 0 && b > 0) || (a < 0 && b < 0);
        const remP = res > 0 ? res : 0, remN = res < 0 ? -res : 0;
        stageHtml = `<div style="display:flex; flex-direction:column; gap:8px; align-items:center;">
          <div style="font-size:1.45rem; font-weight:900; font-family:monospace; color:${res >= 0 ? '#15803d' : '#dc2626'};">${exprTitle} = ${res > 0 ? '+' + res : res}</div>
          <div style="max-width:560px; display:flex; flex-wrap:wrap; justify-content:center;">${remP ? _relChips(remP, '+') : (remN ? _relChips(remN, '−') : '0')}</div>
        </div>`;
        explainMsg = (a === 0 || b === 0)
          ? 'Un produit avec 0 vaut toujours 0.'
          : (sameSign
            ? `✅ Règle des signes : deux nombres de MÊME signe donnent un produit POSITIF (${a < 0 ? '− × − = +' : '+ × + = +'}).`
            : `✅ Règle des signes : deux nombres de SIGNES CONTRAIRES donnent un produit NÉGATIF (+ × − = −).`);
      }
    }

    return `
      ${headerBar}
      ${selectorBar}
      <div style="display:flex; justify-content:center; gap:6px; flex-wrap:wrap;">
        ${stepLabels.map((lbl, idx) => `
          <button type="button" class="btn ${rel4.step === idx ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.8rem;" onclick="mRel4Step(${idx})">${lbl}</button>`).join('')}
      </div>
      <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:15px; padding:16px; min-height:165px; display:flex; align-items:center; justify-content:center;">
        ${stageHtml}
      </div>
      <div style="background:#eef2ff; border:1.6px solid #818cf8; border-radius:11px; padding:9px 13px; font-size:0.86rem; font-weight:800; color:#1e1b4b; text-align:center;">
        💡 ${explainMsg}
      </div>`;
  }

  window.mRel4SetMode = (m) => { rel4.mode = m; rel4.step = 0; refresh(); };
  window.mRel4Param = (k, d) => { rel4[k] += d; rel4.step = 0; refresh(); };
  window.mRel4Step = (s) => { rel4.step = s; playTone(560 + s * 110, 0.06); refresh(); };
  window.mRel4Rand = () => {
    const pickR = (arr) => arr[Math.floor(Math.random() * arr.length)];
    if (rel4.mode === 'mul') {
      rel4.a = pickR([-4, -3, -2, 2, 3, 4]);
      rel4.b = pickR([-5, -4, -3, -2, 2, 3, 4]);
    } else {
      rel4.a = pickR([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
      rel4.b = pickR([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
    }
    rel4.step = 0;
    refresh();
  };
  window.mRel4FreeAdd = (p, n) => { rel4.fPos = Math.min(20, rel4.fPos + p); rel4.fNeg = Math.min(20, rel4.fNeg + n); rel4.fGrouped = false; refresh(); };
  window.mRel4FreeGroup = () => { rel4.fGrouped = true; playTone(620, 0.08); refresh(); };
  window.mRel4FreeCancel = () => {
    const m = Math.min(rel4.fPos, rel4.fNeg);
    rel4.fPos -= m; rel4.fNeg -= m; rel4.fGrouped = false;
    if (m) playTone(820, 0.12);
    refresh();
  };
  window.mRel4FreeReset = () => { rel4.fPos = 0; rel4.fNeg = 0; rel4.fGrouped = false; rel4.fChal = null; rel4.fFb = ''; refresh(); };
  window.mRel4FreeChal = () => {
    const pickR = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const a = pickR([-6, -5, -4, -3, -2, 2, 3, 4, 5]);
    const b = pickR([-6, -5, -4, -3, -2, 2, 3, 4, 5]);
    const isSub = Math.random() < 0.5;
    rel4.fChal = { expr: isSub ? `(${a}) − (${b})` : `(${a}) + (${b})`, target: isSub ? a - b : a + b };
    rel4.fPos = a > 0 ? a : 0; rel4.fNeg = a < 0 ? -a : 0; rel4.fGrouped = false;
    rel4.fFb = `Modélise ${rel4.fChal.expr} puis clique sur « Vérifier mon plateau » !`;
    refresh();
  };
  window.mRel4FreeCheck = () => {
    if (!rel4.fChal) return;
    const val = rel4.fPos - rel4.fNeg;
    if (val === rel4.fChal.target) {
      rel4.fFb = `🏆 Bravo ! ${rel4.fChal.expr} = ${rel4.fChal.target} !`;
      playTone(880, 0.14);
    } else {
      rel4.fFb = `❌ Ton plateau vaut ${val}, alors que ${rel4.fChal.expr} vaut ${rel4.fChal.target}. Réessaie !`;
      playTone(220, 0.14);
    }
    refresh();
  };

  /* Enregistrement des upgrades v228 (remplace tiles & tokens dans la vitrine) */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({
      id: 'tiles',
      label: '🧱 Tuiles Algébriques v2',
      domain: 'algebre',
      icon: '🧱',
      ch: 'Ch. 5',
      desc: 'Tuiles hachurées négatives, réduction Relatifs/Simplifiée & Grille de Développement (14 écrans)',
      render: renderTilesV2Tab
    });
    window.registerManipTab({
      id: 'tokens',
      label: '🔴🟢 Relatifs (4 modes)',
      domain: 'nombres',
      icon: '🔴',
      ch: 'Ch. 3',
      desc: 'Jetons & paires nulles en 4 modes : Libre, Addition, Soustraction et Multiplication visuelle',
      render: renderRelatifs4ModesTab
    });
  }



  /* ==========================================================================
   * 5. 📐 TRANSFORMATIONS v2 : PLIAGE + ÉQUERRE + QUIZ TACTILE + CALQUE/RAPPORTEUR
   *    (Symétrie axiale, Symétrie centrale / Demi-tour & Translation — v229, CH. 12)
   * ========================================================================== */
  const TRANS_SHAPES = {
    drapeau: {
      label: 'Drapeau',
      pts: [
        { k: 'A', x: -5, y: 5 },
        { k: 'B', x: -5, y: -1 },
        { k: 'C', x: -1, y: 1 },
        { k: 'D', x: -4, y: 2 },
        { k: 'E', x: -4, y: 5 }
      ]
    },
    fleche: {
      label: 'Flèche',
      pts: [
        { k: 'A', x: -6, y: 3 },
        { k: 'B', x: -3, y: 3 },
        { k: 'C', x: -3, y: 1 },
        { k: 'D', x: -1, y: 4 },
        { k: 'E', x: -3, y: 6 }
      ]
    },
    maison: {
      label: 'Maison',
      pts: [
        { k: 'A', x: -5, y: 5 },
        { k: 'B', x: -5, y: 2 },
        { k: 'C', x: -3.5, y: 0.5 },
        { k: 'D', x: -2, y: 2 },
        { k: 'E', x: -2, y: 5 }
      ]
    }
  };

  const tr2 = {
    mode: 'axiale',      // 'axiale' | 'centrale' | 'translation'
    shapeKey: 'drapeau', // 'drapeau' | 'fleche' | 'maison'
    axisMode: 'oblique1',// 'oblique1' (y=x, \) | 'oblique2' (y=-x, /) | 'vert' (x=0) | 'horiz' (y=0)
    showGrid: true,
    showTools: true,     // Équerre (axiale) / Rapporteur (centrale)
    showImage: true,
    foldPct: 100,        // 0..100 (animation pliage)
    rotAngle: 151,       // 0..180° (demi-tour au calque)
    transT: 100,         // 0..100 (translation)
    vecDx: 6, vecDy: -2,
    animTimer: null,
    // Quiz tactile « Observer les points »
    quizOn: false,
    quizOrder: ['A', 'B', 'C', 'D', 'E'],
    quizIdx: 0,
    quizFound: [],
    quizFb: ''
  };

  function _trReflect(p, axis) {
    if (axis === 'vert') return { x: -p.x, y: p.y };
    if (axis === 'horiz') return { x: p.x, y: -p.y };
    if (axis === 'oblique2') return { x: -p.y, y: -p.x };
    // oblique1 : droite y = x (en coordonnées SVG y vers le bas -> oblique \)
    return { x: p.y, y: p.x };
  }

  function _trRotate(p, deg) {
    const rad = (deg * Math.PI) / 180;
    const c = Math.cos(rad), s = Math.sin(rad);
    return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
  }

  function _trStopAnim() {
    if (tr2.animTimer) { clearInterval(tr2.animTimer); tr2.animTimer = null; }
  }

  function renderTransformationsV2Tab() {
    const shape = TRANS_SHAPES[tr2.shapeKey] || TRANS_SHAPES.drapeau;
    const W = 620, H = 400, cx = 310, cy = 200, unit = 24;
    const sx = (x) => cx + x * unit;
    const sy = (y) => cy + y * unit;

    // Quadrillage
    let gridSvg = '';
    if (tr2.showGrid) {
      for (let gx = -12; gx <= 12; gx++) {
        gridSvg += `<line x1="${sx(gx)}" y1="0" x2="${sx(gx)}" y2="${H}" stroke="#e2e8f0" stroke-width="${gx === 0 ? 1.2 : 0.7}"/>`;
      }
      for (let gy = -8; gy <= 8; gy++) {
        gridSvg += `<line x1="0" y1="${sy(gy)}" x2="${W}" y2="${sy(gy)}" stroke="#e2e8f0" stroke-width="${gy === 0 ? 1.2 : 0.7}"/>`;
      }
    }

    const origPoly = shape.pts.map(p => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
    const tabsBar = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:12px; padding:8px 12px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${tr2.mode === 'axiale' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mTr2SetMode('axiale')">📐 Symétrie axiale (Pliage &amp; Équerre)</button>
          <button type="button" class="btn ${tr2.mode === 'centrale' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mTr2SetMode('centrale')">🔄 Demi-tour (Calque &amp; Rapporteur)</button>
          <button type="button" class="btn ${tr2.mode === 'translation' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mTr2SetMode('translation')">➡️ Translation (Glissement)</button>
        </div>
        <select onchange="mTr2Set('shapeKey', this.value)" style="padding:5px 9px; border-radius:9px; border:1.5px solid #cbd5e1; font-weight:800; font-size:0.8rem; font-family:inherit; background:#ffffff;">
          ${Object.keys(TRANS_SHAPES).map(k => `<option value="${k}" ${tr2.shapeKey === k ? 'selected' : ''}>Figure : ${TRANS_SHAPES[k].label}</option>`).join('')}
        </select>
      </div>`;

    let sceneSvg = '';
    let bottomControls = '';
    let infoBanner = '';

    if (tr2.mode === 'axiale') {
      const f = tr2.foldPct / 100;
      const imgPts = shape.pts.map(p => ({ k: p.k, ..._trReflect(p, tr2.axisMode) }));
      const curFoldPts = shape.pts.map((p, i) => ({
        x: p.x + (imgPts[i].x - p.x) * f,
        y: p.y + (imgPts[i].y - p.y) * f
      }));
      const foldPoly = curFoldPts.map(p => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');

      // Ligne d'axe (d)
      let ax1, ay1, ax2, ay2;
      if (tr2.axisMode === 'vert') { ax1 = cx; ay1 = 10; ax2 = cx; ay2 = H - 10; }
      else if (tr2.axisMode === 'horiz') { ax1 = 10; ay1 = cy; ax2 = W - 10; ay2 = cy; }
      else if (tr2.axisMode === 'oblique2') { ax1 = cx - 220; ay1 = cy + 220; ax2 = cx + 220; ay2 = cy - 220; }
      else { ax1 = cx - 220; ay1 = cy - 220; ax2 = cx + 220; ay2 = cy + 220; }

      const quizTargetK = tr2.quizOn && tr2.quizIdx < tr2.quizOrder.length ? tr2.quizOrder[tr2.quizIdx] : null;

      // Segments pointillés de construction & Équerre graduée sur le point B (ou point quiz précédent)
      const focusIdx = 1; // point B
      const pF = shape.pts[focusIdx], qF = imgPts[focusIdx];
      let equerreSvg = '';
      if (tr2.showTools && tr2.showImage) {
        const px1 = sx(pF.x), py1 = sy(pF.y), px2 = sx(qF.x), py2 = sy(qF.y);
        const mx = (px1 + px2) / 2, my = (py1 + py2) / 2;
        const dx = px2 - px1, dy = py2 - py1;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist, uy = dy / dist; // direction B -> B' (perp à l'axe)
        const vx = -uy, vy = ux;              // direction le long de l'axe (d)
        const halfLen = dist / 2 + 12;
        const triTipX = mx + vx * 54, triTipY = my + vy * 54;
        const b1x = mx - ux * halfLen, b1y = my - uy * halfLen;
        const b2x = mx + ux * halfLen, b2y = my + uy * halfLen;
        // Graduations symétriques 0, 1, 2, 3 de part et d'autre de l'axe
        let ticks = '';
        for (let g = -3; g <= 3; g++) {
          const tx = mx + ux * g * (dist / 6);
          const ty = my + uy * g * (dist / 6);
          ticks += `<line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${(tx + vx * 7).toFixed(1)}" y2="${(ty + vy * 7).toFixed(1)}" stroke="#78350f" stroke-width="1.2"/>
            <text x="${(tx + vx * 15).toFixed(1)}" y="${(ty + vy * 15 + 3).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="900" fill="#78350f">${Math.abs(g)}</text>`;
        }
        // Symbole angle droit
        const ra = 10;
        const r1x = mx + ux * ra, r1y = my + uy * ra;
        const r2x = mx + ux * ra + vx * ra, r2y = my + uy * ra + vy * ra;
        const r3x = mx + vx * ra, r3y = my + vy * ra;

        equerreSvg = `
          <polygon points="${b1x.toFixed(1)},${b1y.toFixed(1)} ${b2x.toFixed(1)},${b2y.toFixed(1)} ${triTipX.toFixed(1)},${triTipY.toFixed(1)}" fill="rgba(253,224,71,0.45)" stroke="#ca8a04" stroke-width="1.8"/>
          <polyline points="${r1x.toFixed(1)},${r1y.toFixed(1)} ${r2x.toFixed(1)},${r2y.toFixed(1)} ${r3x.toFixed(1)},${r3y.toFixed(1)}" fill="none" stroke="#991b1b" stroke-width="1.6"/>
          ${ticks}`;
      }

      const dashedLines = tr2.showImage ? shape.pts.map((p, i) => `
        <line x1="${sx(p.x).toFixed(1)}" y1="${sy(p.y).toFixed(1)}" x2="${sx(imgPts[i].x).toFixed(1)}" y2="${sy(imgPts[i].y).toFixed(1)}" stroke="#7c3aed" stroke-width="1.4" stroke-dasharray="5,4" opacity="0.65"/>`).join('') : '';

      const origNodes = shape.pts.map(p => {
        const isTarget = quizTargetK === p.k;
        return `<g>
          ${isTarget ? `<circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="12" fill="none" stroke="#ea580c" stroke-width="3"/>` : ''}
          <circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="4.5" fill="#1d4ed8"/>
          <text x="${(sx(p.x) - 11).toFixed(1)}" y="${(sy(p.y) + 4).toFixed(1)}" font-size="13" font-weight="900" fill="#1e3a8a">${p.k}</text>
        </g>`;
      }).join('');

      const imgNodes = tr2.showImage ? imgPts.map(p => {
        const revealed = !tr2.quizOn || tr2.quizFound.includes(p.k);
        return `<g style="cursor:${tr2.quizOn ? 'pointer' : 'default'};" onclick="mTr2ClickImgPt('${p.k}')">
          <circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="${tr2.quizOn && !revealed ? 9 : 5}" fill="${revealed ? '#15803d' : '#ffffff'}" stroke="#15803d" stroke-width="2.4"/>
          ${revealed ? `<text x="${(sx(p.x) + 10).toFixed(1)}" y="${(sy(p.y) - 6).toFixed(1)}" font-size="13" font-weight="900" fill="#14532d">${p.k}'</text>` : ''}
        </g>`;
      }).join('') : '';

      sceneSvg = `
        ${gridSvg}
        ${dashedLines}
        ${equerreSvg}
        <polygon points="${origPoly}" fill="rgba(59,130,246,0.22)" stroke="#1d4ed8" stroke-width="2.5"/>
        ${tr2.showImage ? `<polygon points="${foldPoly}" fill="rgba(22,163,74,0.2)" stroke="#15803d" stroke-width="2.5"/>` : ''}
        <line x1="${ax1}" y1="${ay1}" x2="${ax2}" y2="${ay2}" stroke="#b91c1c" stroke-width="3"/>
        <text x="${ax2 - 18}" y="${ay2 - 8}" font-size="15" font-weight="900" fill="#b91c1c">(d)</text>
        <text x="14" y="24" font-size="14" font-weight="900" fill="#991b1b">${tr2.foldPct >= 100 ? 'Pliage complet' : `Pliage : ${tr2.foldPct} %`}</text>
        ${origNodes}
        ${imgNodes}`;

      const axisLabels = { oblique1: 'Oblique \\', oblique2: 'Oblique /', vert: 'Vertical |', horiz: 'Horizontal —' };
      bottomControls = `
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:center;">
          <span style="font-size:0.8rem; font-weight:800; color:#475569;">Pliage :</span>
          <input type="range" min="0" max="100" value="${tr2.foldPct}" style="flex:1; max-width:260px;" oninput="mTr2Set('foldPct', Number(this.value))">
          <button type="button" class="btn btn-primary" style="padding:6px 13px; font-size:0.8rem;" onclick="mTr2AnimFold()">▶ Animer</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.8rem;" onclick="mTr2Set('foldPct', 0)">↺ Recommencer</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.8rem;" onclick="mTr2CycleAxis()">Axe : ${axisLabels[tr2.axisMode]}</button>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn ${tr2.showGrid ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="mTr2Toggle('showGrid')"># Quadrillage</button>
          <button type="button" class="btn ${tr2.showTools ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="mTr2Toggle('showTools')">📐 Règle et équerre</button>
          <button type="button" class="btn ${tr2.showImage ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="mTr2Toggle('showImage')">✏️ Tracer l’image</button>
          <button type="button" class="btn ${tr2.quizOn ? 'btn-success' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.8rem; font-weight:900;" onclick="mTr2StartQuiz()">🎯 Observer les points (Quiz 5 Q)</button>
        </div>`;

      infoBanner = tr2.quizOn
        ? (quizTargetK
          ? `<strong>${esc(tr2.quizFb || 'Quiz tactile actif !')}</strong><br>Question ${tr2.quizIdx + 1} / ${tr2.quizOrder.length} : quelle est l’image du point <strong>${quizTargetK}</strong> (entouré en orange) ? <strong>Touche son emplacement sur la figure image verte !</strong>`
          : `🏆 Bravo ! Tu as retrouvé les ${tr2.quizOrder.length} points symétriques !`)
        : `💡 L’axe rouge <strong>(d)</strong> est la <strong>médiatrice</strong> de chaque segment [MM'] : l’équerre montre l’angle droit et l’égalité des distances de chaque côté de (d).`;

    } else if (tr2.mode === 'centrale') {
      const ang = tr2.rotAngle;
      const rotPts = shape.pts.map(p => ({ k: p.k, ..._trRotate(p, ang) }));
      const rotPoly = rotPts.map(p => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
      const fullImgPts = shape.pts.map(p => ({ k: p.k, ..._trRotate(p, 180) }));
      const fullImgPoly = fullImgPts.map(p => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');

      // Feuille de papier calque en pointillés qui tourne autour de O
      const paperCorners = [
        { x: -6.5, y: -1.5 }, { x: 0.2, y: -1.5 }, { x: 0.2, y: 6.2 }, { x: -6.5, y: 6.2 }
      ].map(p => _trRotate(p, ang));
      const paperPoly = paperCorners.map(p => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');

      // Rapporteur gradué jaune centré en O (0° → 180°)
      let protSvg = '';
      if (tr2.showTools) {
        const pr = 96;
        let ticks = '';
        for (let d = 0; d <= 180; d += 10) {
          const rad = (d * Math.PI) / 180;
          const r1 = (d % 30 === 0) ? pr - 12 : pr - 6;
          const x1 = cx + r1 * Math.cos(rad), y1 = cy + r1 * Math.sin(rad);
          const x2 = cx + pr * Math.cos(rad), y2 = cy + pr * Math.sin(rad);
          ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#78350f" stroke-width="${d % 30 === 0 ? 1.5 : 0.9}"/>`;
          if (d % 30 === 0) {
            const lx = cx + (pr - 23) * Math.cos(rad), ly = cy + (pr - 23) * Math.sin(rad) + 3.5;
            ticks += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#78350f">${d}°</text>`;
          }
        }
        const aRad = (ang * Math.PI) / 180;
        const ax = cx + (pr + 14) * Math.cos(aRad), ay = cy + (pr + 14) * Math.sin(aRad);
        const arcR = 34;
        const arcX = cx + arcR * Math.cos(aRad), arcY = cy + arcR * Math.sin(aRad);
        protSvg = `
          <path d="M ${cx - pr} ${cy} A ${pr} ${pr} 0 0 0 ${cx + pr} ${cy} Z" fill="rgba(254,243,199,0.72)" stroke="#b45309" stroke-width="1.8"/>
          ${ticks}
          <path d="M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 0 1 ${arcX.toFixed(1)} ${arcY.toFixed(1)}" fill="none" stroke="#dc2626" stroke-width="2.6"/>
          <line x1="${cx}" y1="${cy}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="#dc2626" stroke-width="2.6"/>
          <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="6" fill="#dc2626"/>`;
      }

      sceneSvg = `
        ${gridSvg}
        ${protSvg}
        <polygon points="${paperPoly}" fill="rgba(224,242,254,0.45)" stroke="#0284c7" stroke-width="1.8" stroke-dasharray="6,5"/>
        <polygon points="${origPoly}" fill="rgba(59,130,246,0.22)" stroke="#1d4ed8" stroke-width="2.5"/>
        ${tr2.showImage ? `<polygon points="${fullImgPoly}" fill="none" stroke="#16a34a" stroke-width="1.8" stroke-dasharray="4,4"/>` : ''}
        <polygon points="${rotPoly}" fill="rgba(234,88,12,0.22)" stroke="#c2410c" stroke-width="2.5"/>
        <circle cx="${cx}" cy="${cy}" r="5.5" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
        <text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="15" font-weight="900" fill="#b91c1c">O</text>
        <text x="16" y="26" font-size="16" font-weight="900" fill="#b91c1c">${ang}°</text>`;

      const rem = Math.max(0, 180 - ang);
      bottomControls = `
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:center;">
          <span style="font-size:0.82rem; font-weight:900; color:#b91c1c;">Angle de rotation : ${ang}°</span>
          <input type="range" min="0" max="180" value="${ang}" style="flex:1; max-width:300px;" oninput="mTr2Set('rotAngle', Number(this.value))">
          <button type="button" class="btn btn-primary" style="padding:6px 13px; font-size:0.8rem;" onclick="mTr2AnimRot()">▶ Animer le demi-tour</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 11px; font-size:0.8rem;" onclick="mTr2Set('rotAngle', 0)">↺ Recommencer</button>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn ${tr2.showGrid ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="mTr2Toggle('showGrid')"># Quadrillage</button>
          <button type="button" class="btn ${tr2.showTools ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="mTr2Toggle('showTools')">🧭 Rapporteur</button>
          <button type="button" class="btn ${tr2.showImage ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="mTr2Toggle('showImage')">✏️ Tracer le symétrique</button>
        </div>`;

      infoBanner = rem > 0
        ? `🔄 <strong>Continue… il manque ${rem}° pour faire un demi-tour (180°).</strong> Fais glisser le curseur ou clique sur « ▶ Animer le demi-tour ».`
        : `✅ <strong>Demi-tour complet (180°) !</strong> La symétrie centrale de centre O fait faire un demi-tour exact au papier calque : O est le milieu de chaque segment [MM'].`;

    } else {
      // Translation
      const t = tr2.transT / 100;
      const curPts = shape.pts.map(p => ({ k: p.k, x: p.x + tr2.vecDx * t, y: p.y + tr2.vecDy * t }));
      const endPts = shape.pts.map(p => ({ k: p.k, x: p.x + tr2.vecDx, y: p.y + tr2.vecDy }));
      const curPoly = curPts.map(p => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
      const vx1 = sx(-1), vy1 = sy(-4), vx2 = sx(-1 + tr2.vecDx), vy2 = sy(-4 + tr2.vecDy);

      sceneSvg = `
        ${gridSvg}
        ${shape.pts.map((p, i) => `<line x1="${sx(p.x).toFixed(1)}" y1="${sy(p.y).toFixed(1)}" x2="${sx(endPts[i].x).toFixed(1)}" y2="${sy(endPts[i].y).toFixed(1)}" stroke="#7c3aed" stroke-width="1.3" stroke-dasharray="5,4" opacity="0.65"/>`).join('')}
        <polygon points="${origPoly}" fill="rgba(59,130,246,0.22)" stroke="#1d4ed8" stroke-width="2.5"/>
        <polygon points="${curPoly}" fill="rgba(22,163,74,0.22)" stroke="#15803d" stroke-width="2.5"/>
        <defs><marker id="tr2Arr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#dc2626"/></marker></defs>
        <line x1="${vx1}" y1="${vy1}" x2="${vx2}" y2="${vy2}" stroke="#dc2626" stroke-width="3.2" marker-end="url(#tr2Arr)"/>
        <text x="${((vx1 + vx2) / 2).toFixed(1)}" y="${((vy1 + vy2) / 2 - 10).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="#b91c1c">Glissement (${tr2.vecDx >= 0 ? '+' + tr2.vecDx : tr2.vecDx} ; ${-tr2.vecDy >= 0 ? '+' + (-tr2.vecDy) : -tr2.vecDy})</text>`;

      bottomControls = `
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:center;">
          <span style="font-size:0.82rem; font-weight:800; color:#15803d;">Avancement : ${tr2.transT} %</span>
          <input type="range" min="0" max="100" value="${tr2.transT}" style="flex:1; max-width:260px;" oninput="mTr2Set('transT', Number(this.value))">
          <button type="button" class="btn btn-primary" style="padding:6px 13px; font-size:0.8rem;" onclick="mTr2AnimTrans()">▶ Glisser</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="mTr2Vec(6,-2)">↗ (+6 ; +2)</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="mTr2Vec(7,0)">→ (+7 ; 0)</button>
          <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.8rem;" onclick="mTr2Vec(5,3)">↘ (+5 ; −3)</button>
        </div>`;

      infoBanner = `➡️ Une <strong>translation</strong> fait glisser toute la figure sans la tourner ni la retourner : toutes les flèches de déplacement sont parallèles, de même sens et de même longueur.`;
    }

    return `
      ${tabsBar}
      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:8px; text-align:center;">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-width:680px; height:auto; display:block; margin:0 auto;">${sceneSvg}</svg>
      </div>
      <div style="background:#f0fdf4; border:1.8px solid #22c55e; border-radius:11px; padding:9px 13px; font-size:0.86rem; font-weight:700; color:#14532d; text-align:center;">
        ${infoBanner}
      </div>
      <div style="background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
        ${bottomControls}
      </div>`;
  }

  window.mTr2SetMode = (m) => { _trStopAnim(); tr2.mode = m; tr2.quizOn = false; refresh(); };
  window.mTr2Set = (k, v) => { _trStopAnim(); tr2[k] = v; refresh(); };
  window.mTr2Toggle = (k) => { tr2[k] = !tr2[k]; refresh(); };
  window.mTr2Vec = (dx, dy) => { _trStopAnim(); tr2.vecDx = dx; tr2.vecDy = dy; tr2.transT = 100; refresh(); };
  window.mTr2CycleAxis = () => {
    const order = ['oblique1', 'oblique2', 'vert', 'horiz'];
    tr2.axisMode = order[(order.indexOf(tr2.axisMode) + 1) % order.length];
    tr2.quizOn = false;
    refresh();
  };
  window.mTr2AnimFold = () => {
    _trStopAnim();
    tr2.showImage = true;
    tr2.foldPct = 0;
    refresh();
    tr2.animTimer = setInterval(() => {
      tr2.foldPct = Math.min(100, tr2.foldPct + 5);
      refresh();
      if (tr2.foldPct >= 100) _trStopAnim();
    }, 35);
  };
  window.mTr2AnimRot = () => {
    _trStopAnim();
    tr2.rotAngle = 0;
    refresh();
    tr2.animTimer = setInterval(() => {
      tr2.rotAngle = Math.min(180, tr2.rotAngle + 6);
      refresh();
      if (tr2.rotAngle >= 180) { _trStopAnim(); playTone(820, 0.12); }
    }, 35);
  };
  window.mTr2AnimTrans = () => {
    _trStopAnim();
    tr2.transT = 0;
    refresh();
    tr2.animTimer = setInterval(() => {
      tr2.transT = Math.min(100, tr2.transT + 5);
      refresh();
      if (tr2.transT >= 100) _trStopAnim();
    }, 35);
  };
  window.mTr2StartQuiz = () => {
    _trStopAnim();
    tr2.quizOn = !tr2.quizOn;
    if (tr2.quizOn) {
      tr2.showImage = true;
      tr2.foldPct = 100;
      tr2.quizOrder = ['A', 'B', 'C', 'D', 'E'].sort(() => Math.random() - 0.5);
      tr2.quizIdx = 0;
      tr2.quizFound = [];
      tr2.quizFb = 'Observe bien la figure image verte !';
    }
    refresh();
  };
  window.mTr2ClickImgPt = (k) => {
    if (!tr2.quizOn || tr2.quizIdx >= tr2.quizOrder.length) return;
    const expected = tr2.quizOrder[tr2.quizIdx];
    if (k === expected) {
      tr2.quizFound.push(k);
      tr2.quizIdx++;
      tr2.quizFb = `✅ Exact ! ${k}' est bien l’image de ${k}.`;
      playTone(820, 0.1);
    } else {
      tr2.quizFb = `❌ Ce sommet correspond à ${k}' et non à ${expected}' — vérifie la distance perpendiculaire à l’axe (d) !`;
      playTone(220, 0.14);
    }
    refresh();
  };

  /* ==========================================================================
   * 6. ⭕ QUART DE CERCLE TRIGONOMÉTRIQUE (RAYON 1 — COSINUS 4e + SIN/TAN 3e)
   *    (Ch. 11 Cosinus — v229)
   * ========================================================================== */
  const tcSt = {
    angle: 35,
    showCos: true,
    showSin: false,
    showTan: false
  };

  function _fracInline(num, den, col) {
    return `<span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 3px; line-height:1.15; color:${col || 'inherit'};">
      <span style="border-bottom:1.6px solid currentColor; padding:0 4px 1px; font-size:0.86em;">${num}</span>
      <span style="padding-top:1px; font-size:0.86em;">${den}</span>
    </span>`;
  }

  function renderTrigoCircleTab() {
    const deg = Math.max(5, Math.min(85, Number(tcSt.angle) || 35));
    const rad = (deg * Math.PI) / 180;
    const cosV = Math.cos(rad);
    const sinV = Math.sin(rad);
    const tanV = Math.tan(rad);
    const f3 = (v) => v.toFixed(3).replace('.', ',');

    const ox = 66, oy = 316, R = 228;
    const mx = ox + R * cosV;
    const my = oy - R * sinV;
    const ax = ox + R, ay = oy;
    const tx = ax;
    const tyRaw = oy - R * tanV;
    const tyClamped = Math.max(24, tyRaw);
    const arcR = 44;
    const arcX = ox + arcR * cosV, arcY = oy - arcR * sinV;

    return `
      <div style="display:grid; grid-template-columns:1.25fr minmax(265px, 1fr); gap:14px; align-items:start;">
        <!-- Carte gauche : Quart de cercle rayon 1 + curseur angle -->
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:16px; padding:12px 14px; display:flex; flex-direction:column; gap:10px; box-shadow:0 6px 20px rgba(15,23,42,0.06);">
          <div style="font-size:1rem; font-weight:900; color:#1e293b;">⭕ Cercle trigonométrique (rayon 1)</div>
          <svg viewBox="0 0 380 365" style="width:100%; max-width:410px; height:auto; display:block; margin:0 auto;">
            <!-- Axes O -> A et O -> 1 -->
            <line x1="${ox}" y1="22" x2="${ox}" y2="${oy + 12}" stroke="#1e293b" stroke-width="2"/>
            <line x1="${ox - 12}" y1="${oy}" x2="352" y2="${oy}" stroke="#1e293b" stroke-width="2"/>
            <!-- Graduations 1 -->
            <line x1="${ox - 5}" y1="${oy - R}" x2="${ox + 5}" y2="${oy - R}" stroke="#1e293b" stroke-width="1.8"/>
            <text x="${ox - 16}" y="${oy - R + 5}" text-anchor="end" font-size="14" font-weight="900" fill="#1e293b">1</text>
            <text x="${ox - 12}" y="${oy + 18}" text-anchor="end" font-size="14" font-weight="900" fill="#1e293b">O</text>
            <text x="${ax + 4}" y="${oy + 20}" font-size="14" font-weight="900" fill="#1e293b">A (1)</text>

            <!-- Quart de cercle -->
            <path d="M ${ox} ${oy - R} A ${R} ${R} 0 0 1 ${ax} ${ay}" fill="none" stroke="#1e293b" stroke-width="2.2"/>

            <!-- Secteur angle â -->
            <path d="M ${ox} ${oy} L ${ox + arcR} ${oy} A ${arcR} ${arcR} 0 0 0 ${arcX.toFixed(1)} ${arcY.toFixed(1)} Z" fill="rgba(245,158,11,0.22)"/>
            <path d="M ${ox + arcR} ${oy} A ${arcR} ${arcR} 0 0 0 ${arcX.toFixed(1)} ${arcY.toFixed(1)}" fill="none" stroke="#d97706" stroke-width="2"/>
            <text x="${(ox + (arcR + 14) * Math.cos(rad / 2)).toFixed(1)}" y="${(oy - (arcR + 14) * Math.sin(rad / 2) + 4).toFixed(1)}" font-size="14" font-weight="900" fill="#92400e">â</text>

            <!-- Tangente en A (si cochée) -->
            ${tcSt.showTan ? `
              <line x1="${ax}" y1="22" x2="${ax}" y2="${oy}" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="4,4"/>
              <line x1="${mx.toFixed(1)}" y1="${my.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${tyClamped.toFixed(1)}" stroke="#16a34a" stroke-width="1.8" stroke-dasharray="4,3"/>
              <line x1="${ax}" y1="${oy}" x2="${tx.toFixed(1)}" y2="${tyClamped.toFixed(1)}" stroke="#16a34a" stroke-width="5.2" stroke-linecap="round"/>
              <circle cx="${tx.toFixed(1)}" cy="${tyClamped.toFixed(1)}" r="4.5" fill="#15803d"/>
              <text x="${ax + 10}" y="${Math.max(36, (oy + tyClamped) / 2).toFixed(1)}" font-size="12" font-weight="900" fill="#15803d">tan â ≈ ${f3(tanV)}</text>` : ''}

            <!-- Projections pointillées MH et MS -->
            <line x1="${mx.toFixed(1)}" y1="${my.toFixed(1)}" x2="${mx.toFixed(1)}" y2="${oy}" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="5,4"/>
            <polyline points="${(mx - 10).toFixed(1)},${oy} ${(mx - 10).toFixed(1)},${oy - 10} ${mx.toFixed(1)},${oy - 10}" fill="none" stroke="#334155" stroke-width="1.4"/>

            <!-- Cosinus OH sur l'axe des abscisses (bleu) -->
            ${tcSt.showCos ? `
              <line x1="${ox}" y1="${oy}" x2="${mx.toFixed(1)}" y2="${oy}" stroke="#2563eb" stroke-width="5.5" stroke-linecap="round"/>
              <circle cx="${mx.toFixed(1)}" cy="${oy}" r="4.5" fill="#2563eb"/>
              <text x="${mx.toFixed(1)}" y="${oy + 36}" text-anchor="middle" font-size="14" font-weight="900" fill="#1d4ed8">H</text>
              <text x="${((ox + mx) / 2).toFixed(1)}" y="${oy + 22}" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">cos â ≈ ${f3(cosV)}</text>` : ''}

            <!-- Sinus OS sur l'axe des ordonnées (rouge) -->
            ${tcSt.showSin ? `
              <line x1="${ox}" y1="${my.toFixed(1)}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="5,4"/>
              <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${my.toFixed(1)}" stroke="#dc2626" stroke-width="5.5" stroke-linecap="round"/>
              <circle cx="${ox}" cy="${my.toFixed(1)}" r="4.5" fill="#dc2626"/>
              <text x="${ox - 10}" y="${((oy + my) / 2 + 4).toFixed(1)}" text-anchor="end" font-size="12" font-weight="900" fill="#b91c1c">${f3(sinV)}</text>` : ''}

            <!-- Rayon OM = 1 -->
            <line x1="${ox}" y1="${oy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#0f172a" stroke-width="2.6"/>
            <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7.5" fill="#ea580c" stroke="#ffffff" stroke-width="2"/>
            <text x="${(mx - 12).toFixed(1)}" y="${(my - 12).toFixed(1)}" font-size="15" font-weight="900" fill="#0f172a">M</text>
          </svg>

          <div style="text-align:center; font-size:1.35rem; font-weight:900; color:#0f172a;">â = ${deg}°</div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:0.78rem; font-weight:800; color:#64748b;">5°</span>
            <input type="range" min="5" max="85" value="${deg}" style="flex:1; accent-color:#ea580c;" oninput="mTcSetAngle(this.value)">
            <span style="font-size:0.78rem; font-weight:800; color:#64748b;">85°</span>
          </div>
          <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">
            ${[30, 35, 45, 60].map(a => `<button type="button" class="btn ${deg === a ? 'btn-primary' : 'btn-secondary'}" style="padding:3px 10px; font-size:0.76rem;" onclick="mTcSetAngle(${a})">${a}°</button>`).join('')}
          </div>
        </div>

        <!-- Colonne droite : 3 cartes dépliables Cosinus / Sinus / Tangente -->
        <div style="display:flex; flex-direction:column; gap:10px;">
          <!-- Carte 1 : Cosinus (4e) -->
          <div style="background:#ffffff; border:1.6px solid #93c5fd; border-left:6px solid #2563eb; border-radius:14px; padding:11px 14px;">
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-size:0.92rem; font-weight:900; color:#1d4ed8;">
              <input type="checkbox" ${tcSt.showCos ? 'checked' : ''} onchange="mTcToggle('showCos', this.checked)" style="width:18px; height:18px; accent-color:#2563eb;">
              <span>Cosinus (sur l’axe des abscisses) — 4<sup>e</sup></span>
            </label>
            ${tcSt.showCos ? `
              <div style="margin-top:10px; display:flex; flex-direction:column; gap:9px; font-size:0.94rem; font-weight:800; color:#1e3a8a;">
                <div>cos â = ${_fracInline('côté adjacent', 'hypoténuse', '#1d4ed8')} = ${_fracInline('OH', 'OM', '#1d4ed8')}</div>
                <div>cos ${deg}° = ${_fracInline(f3(cosV), '1', '#1d4ed8')} ≈ <strong style="font-size:1.08rem; color:#0f172a;">${f3(cosV)}</strong></div>
                <div style="font-size:0.77rem; font-weight:700; color:#475569; background:#eff6ff; border-radius:8px; padding:6px 9px;">
                  💡 Comme le rayon vaut <strong>OM = 1</strong>, la longueur <strong>OH</strong> est directement égale à <strong>cos(â)</strong> : on voit tout de suite pourquoi <strong>0 &lt; cos(â) &lt; 1</strong> !
                </div>
              </div>` : ''}
          </div>

          <!-- Carte 2 : Sinus (Ouverture 3e) -->
          <div style="background:#ffffff; border:1.6px solid #fca5a5; border-left:6px solid #dc2626; border-radius:14px; padding:11px 14px;">
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-size:0.92rem; font-weight:900; color:#b91c1c;">
              <input type="checkbox" ${tcSt.showSin ? 'checked' : ''} onchange="mTcToggle('showSin', this.checked)" style="width:18px; height:18px; accent-color:#dc2626;">
              <span>Sinus (sur l’axe des ordonnées) — 3<sup>e</sup></span>
            </label>
            ${tcSt.showSin ? `
              <div style="margin-top:10px; display:flex; flex-direction:column; gap:8px; font-size:0.94rem; font-weight:800; color:#991b1b;">
                <div>sin â = ${_fracInline('côté opposé', 'hypoténuse', '#b91c1c')} = ${_fracInline('MH', 'OM', '#b91c1c')}</div>
                <div>sin ${deg}° = ${_fracInline(f3(sinV), '1', '#b91c1c')} ≈ <strong style="font-size:1.08rem; color:#0f172a;">${f3(sinV)}</strong></div>
              </div>` : ''}
          </div>

          <!-- Carte 3 : Tangente (Ouverture 3e) -->
          <div style="background:#ffffff; border:1.6px solid #86efac; border-left:6px solid #16a34a; border-radius:14px; padding:11px 14px;">
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-size:0.92rem; font-weight:900; color:#15803d;">
              <input type="checkbox" ${tcSt.showTan ? 'checked' : ''} onchange="mTcToggle('showTan', this.checked)" style="width:18px; height:18px; accent-color:#16a34a;">
              <span>Tangente (sur la tangente en A) — 3<sup>e</sup></span>
            </label>
            ${tcSt.showTan ? `
              <div style="margin-top:10px; display:flex; flex-direction:column; gap:8px; font-size:0.94rem; font-weight:800; color:#14532d;">
                <div>tan â = ${_fracInline('côté opposé', 'côté adjacent', '#15803d')} = ${_fracInline('AT', 'OA', '#15803d')}</div>
                <div>tan ${deg}° = ${_fracInline(f3(tanV), '1', '#15803d')} ≈ <strong style="font-size:1.08rem; color:#0f172a;">${f3(tanV)}</strong></div>
              </div>` : ''}
          </div>
        </div>
      </div>`;
  }

  window.mTcSetAngle = (v) => { tcSt.angle = Math.max(5, Math.min(85, Number(v) || 35)); refresh(); };
  window.mTcToggle = (k, v) => { tcSt[k] = !!v; refresh(); };

  /* Enregistrement des ateliers v229 */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({
      id: 'trans',
      label: '📐 Transformations v2',
      domain: 'geometrie',
      icon: '📐',
      ch: 'Ch. 12',
      desc: 'Symétrie axiale (pliage, équerre & quiz tactile), Demi-tour au papier calque/rapporteur & Translation',
      render: renderTransformationsV2Tab
    });
    window.registerManipTab({
      id: 'trigocercle',
      label: '⭕ Cercle Cosinus (R=1)',
      domain: 'geometrie',
      icon: '⭕',
      ch: 'Ch. 11',
      desc: 'Quart de cercle de rayon 1 : lire cos(â) directement sur l’axe des abscisses (+ ouverture sin/tan)',
      render: renderTrigoCircleTab
    });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_trigocercle', cat: '🧱 Manip', icon: '⭕', label: 'Cercle Trigonométrique rayon 1 (Cosinus 4e + Sin/Tan)', kw: 'cercle trigonometrique cosinus rayon 1 abscisse sinus tangente', run: () => window.openManipLab && window.openManipLab('trigocercle') });
  }

})();
