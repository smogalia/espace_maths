/* ==========================================================================
 * 5 NOUVEAUX MANIPULATEURS PHYSIQUES 4e — COLLÈGE PAUL HERMANN (v232)
 * Complète les chapitres orphelins (catalogue 26 -> 31 outils visuels)
 *   1. 🍕 Découpeuse de Fractions & Mesure de division (Ch. 4)
 *   2. 🧩 Superposeur de Triangles égaux & Contre-exemple AAA (Ch. 15)
 *   3. 📦 Plieuse de Patrons 3D & Transvasement ÷ 3 (Ch. 10)
 *   4. 🔭 Échelle de l'Univers 10⁻⁹ → 10⁺⁹ (Ch. 6)
 *   5. ⚙️ Usine à Programmes de Calcul ↔ Équation ↔ Scratch (Ch. 5 & 18)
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
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.36);
    } catch (e) {}
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a)) || 1;
    b = Math.abs(Math.round(b)) || 1;
    while (b) { const t = b; b = a % b; a = t; }
    return a;
  }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }

  /* ==========================================================================
   * 1. 🍕 DÉCOUPEUSE DE FRACTIONS & MESURE DE DIVISION (Ch. 4)
   * ========================================================================== */
  const fcSt = {
    mode: 'add', // 'add' | 'div'
    n1: 1, d1: 2, mult1: 1,
    n2: 1, d2: 3, mult2: 1,
    op: '+',
    // Division : A ÷ (n/d)
    divTotal: 2,
    divNum: 2,
    divDen: 3
  };

  function _fcFrac(n, d) { return `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`; }
  function renderFracCutterTab() {
    const modeBar = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:12px; padding:8px 12px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${fcSt.mode === 'add' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mFcSet('mode','add')">🍕 1. Même dénominateur (+ / −)</button>
          <button type="button" class="btn ${fcSt.mode === 'div' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mFcSet('mode','div')">✂️ 2. Diviser = × l’inverse</button>
        </div>
        <span style="font-size:0.75rem; font-weight:800; color:#475569;">Subdivise les barres jusqu’à obtenir des parts de même taille !</span>
      </div>`;

    if (fcSt.mode === 'add') {
      const e1n = fcSt.n1 * fcSt.mult1, e1d = fcSt.d1 * fcSt.mult1;
      const e2n = fcSt.n2 * fcSt.mult2, e2d = fcSt.d2 * fcSt.mult2;
      const sameDen = (e1d === e2d);
      const resN = fcSt.op === '+' ? (e1n + e2n) : (e1n - e2n);
      const gR = sameDen && resN !== 0 ? gcd(Math.abs(resN), e1d) : 1;

      const drawBar = (num, den, origDen, col, soft, label) => {
        const W = 440, H = 44;
        const cw = W / den;
        let rects = '';
        for (let i = 0; i < den; i++) {
          rects += `<rect x="${(i * cw).toFixed(1)}" y="2" width="${cw.toFixed(1)}" height="${H}" fill="${i < num ? col : '#ffffff'}" fill-opacity="${i < num ? '0.82' : '1'}" stroke="#334155" stroke-width="1.2"/>`;
        }
        // Repères gras des parts d'origine
        const origW = W / origDen;
        for (let k = 1; k < origDen; k++) {
          rects += `<line x1="${(k * origW).toFixed(1)}" y1="0" x2="${(k * origW).toFixed(1)}" y2="${H + 4}" stroke="#0f172a" stroke-width="2.6"/>`;
        }
        return `
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span style="min-width:96px; font-weight:900; font-size:0.95rem; color:${col}; font-family:monospace;">${label}</span>
            <svg viewBox="0 0 ${W} ${H + 4}" style="flex:1; min-width:220px; max-width:460px; height:auto;">
              ${rects}
              <rect x="0" y="2" width="${W}" height="${H}" fill="none" stroke="#0f172a" stroke-width="2.2"/>
            </svg>
          </div>`;
      };

      return `
        ${modeBar}
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.77rem;" onclick="mFcPreset(1,2,1,3,'+')">${_fcFrac(1,2)} + ${_fcFrac(1,3)}</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.77rem;" onclick="mFcPreset(3,4,1,6,'+')">${_fcFrac(3,4)} + ${_fcFrac(1,6)}</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.77rem;" onclick="mFcPreset(2,3,1,4,'−')">${_fcFrac(2,3)} − ${_fcFrac(1,4)}</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.77rem;" onclick="mFcPreset(2,5,1,2,'+')">${_fcFrac(2,5)} + ${_fcFrac(1,2)}</button>
          </div>
          <button type="button" class="btn btn-success" style="padding:5px 12px; font-size:0.8rem; font-weight:900;" onclick="mFcAutoCommon()">⚡ Trouver même dénominateur</button>
        </div>

        <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:15px; padding:14px; display:flex; flex-direction:column; gap:12px;">
          <div>
            ${drawBar(e1n, e1d, fcSt.d1, '#2563eb', '#dbeafe', `${_fcFrac(fcSt.n1, fcSt.d1)} = ${_fcFrac(e1n, e1d)}`)}
            <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap; margin-top:5px; padding-left:106px;">
              <span style="font-size:0.75rem; font-weight:800; color:#475569;">Redécouper chaque part en :</span>
              ${[1, 2, 3, 4, 5, 6].map(m => `<button type="button" class="btn ${fcSt.mult1 === m ? 'btn-primary' : 'btn-secondary'}" style="padding:2px 8px; font-size:0.74rem;" onclick="mFcSet('mult1',${m})">×${m} (/${fcSt.d1 * m})</button>`).join('')}
            </div>
          </div>

          <div>
            ${drawBar(e2n, e2d, fcSt.d2, '#d97706', '#fef3c7', `${_fcFrac(fcSt.n2, fcSt.d2)} = ${_fcFrac(e2n, e2d)}`)}
            <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap; margin-top:5px; padding-left:106px;">
              <span style="font-size:0.75rem; font-weight:800; color:#475569;">Redécouper chaque part en :</span>
              ${[1, 2, 3, 4, 5, 6].map(m => `<button type="button" class="btn ${fcSt.mult2 === m ? 'btn-primary' : 'btn-secondary'}" style="padding:2px 8px; font-size:0.74rem;" onclick="mFcSet('mult2',${m})">×${m} (/${fcSt.d2 * m})</button>`).join('')}
            </div>
          </div>
        </div>

        <div style="background:${sameDen ? '#f0fdf4' : '#fffbeb'}; border:2px solid ${sameDen ? '#16a34a' : '#f59e0b'}; border-radius:13px; padding:11px 14px; text-align:center;">
          ${sameDen ? `
            <div style="font-size:1.22rem; font-weight:900; color:#14532d; font-family:monospace;">
              ✅ ${_fcFrac(fcSt.n1, fcSt.d1)} ${fcSt.op} ${_fcFrac(fcSt.n2, fcSt.d2)} = ${_fcFrac(e1n, e1d)} ${fcSt.op} ${_fcFrac(e2n, e2d)} = <strong>${_fcFrac(resN, e1d)}</strong>${gR > 1 ? ` = ${_fcFrac(resN / gR, e1d / gR)}` : ''}
            </div>
            <div style="font-size:0.8rem; font-weight:700; color:#166534; margin-top:3px;">Les parts ont exactement la même largeur (${_fcFrac(1, e1d)}) : on additionne/soustrait uniquement les numérateurs !</div>
          ` : `
            <div style="font-size:0.96rem; font-weight:900; color:#92400e;">
              ⚠️ Parts de tailles différentes (${_fcFrac(1, e1d)} ≠ ${_fcFrac(1, e2d)}) : impossible d’additionner directement !
            </div>
            <div style="font-size:0.79rem; font-weight:700; color:#78350f; margin-top:2px;">Redécoupe les deux barres pour obtenir le même dénominateur (ici PPCM = ${lcm(fcSt.d1, fcSt.d2)}).</div>`}
        </div>`;
    }

    // Mode 2 : Division de fractions — Combien de paquets de (divNum/divDen) dans divTotal ?
    const totSub = fcSt.divTotal * fcSt.divDen;
    const exactFit = totSub / fcSt.divNum;
    const W = 480, H = 54;
    const cw = W / totSub;
    const colors = ['#2563eb', '#16a34a', '#d97706', '#7c3aed', '#db2777', '#0891b2', '#ea580c', '#4f46e5'];
    let segs = '';
    for (let i = 0; i < totSub; i++) {
      const grpIdx = Math.floor(i / fcSt.divNum);
      const isFull = (grpIdx + 1) * fcSt.divNum <= totSub;
      const fill = isFull ? colors[grpIdx % colors.length] : '#f43f5e';
      segs += `<rect x="${(i * cw).toFixed(1)}" y="4" width="${cw.toFixed(1)}" height="${H}" fill="${fill}" fill-opacity="${isFull ? '0.78' : '0.45'}" stroke="#ffffff" stroke-width="1.2"/>`;
    }
    // Repères des entiers 0, 1, 2...
    for (let u = 0; u <= fcSt.divTotal; u++) {
      const ux = u * fcSt.divDen * cw;
      segs += `<line x1="${ux.toFixed(1)}" y1="0" x2="${ux.toFixed(1)}" y2="${H + 10}" stroke="#0f172a" stroke-width="2.6"/>
        <text x="${ux.toFixed(1)}" y="${H + 25}" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">${u}</text>`;
    }
    // Accolades / numéros de paquets
    const fullGroups = Math.floor(totSub / fcSt.divNum);
    for (let g = 0; g < fullGroups; g++) {
      const gx = (g * fcSt.divNum + fcSt.divNum / 2) * cw;
      segs += `<text x="${gx.toFixed(1)}" y="35" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff">#${g + 1}</text>`;
    }
    const numRes = fcSt.divTotal * fcSt.divDen;
    const denRes = fcSt.divNum;
    const gr = gcd(numRes, denRes);
    const simpStr = (denRes / gr === 1) ? String(numRes / gr) : _fcFrac(numRes / gr, denRes / gr);

    return `
      ${modeBar}
      <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="mFcDivPreset(2,2,3)">2 ÷ ${_fcFrac(2,3)}</button>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="mFcDivPreset(3,3,4)">3 ÷ ${_fcFrac(3,4)}</button>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="mFcDivPreset(2,1,4)">2 ÷ ${_fcFrac(1,4)}</button>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="mFcDivPreset(3,2,5)">3 ÷ ${_fcFrac(2,5)}</button>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="mFcDivPreset(1,1,3)">1 ÷ ${_fcFrac(1,3)}</button>
      </div>

      <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:15px; padding:14px; text-align:center;">
        <div style="font-size:0.94rem; font-weight:900; color:#1e1b4b; margin-bottom:10px;">
          Combien de morceaux de <span style="color:#2563eb;">${_fcFrac(fcSt.divNum, fcSt.divDen)}</span> tiennent dans <span style="color:#0f172a;">${fcSt.divTotal} unité${fcSt.divTotal > 1 ? 's' : ''}</span> ?
        </div>
        <svg viewBox="-12 0 ${W + 24} ${H + 34}" style="width:100%; max-width:540px; height:auto;">${segs}</svg>
      </div>

      <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:13px; padding:11px 14px; text-align:center;">
        <div style="font-size:1.18rem; font-weight:900; color:#14532d; font-family:monospace;">
          ${fcSt.divTotal} ÷ (${_fcFrac(fcSt.divNum, fcSt.divDen)}) = ${fcSt.divTotal} × (${_fcFrac(fcSt.divDen, fcSt.divNum)}) = <strong>${simpStr}</strong> ${exactFit % 1 !== 0 ? `(≈ ${exactFit.toFixed(2).replace('.', ',')})` : ''}
        </div>
        <div style="font-size:0.8rem; font-weight:700; color:#166534; margin-top:4px;">
          💡 Chaque unité contient ${fcSt.divDen} parts de ${_fcFrac(1, fcSt.divDen)} (donc ${fcSt.divTotal} × ${fcSt.divDen} = ${totSub} petites parts), qu’on regroupe par paquets de ${fcSt.divNum} : diviser par ${_fcFrac(fcSt.divNum, fcSt.divDen)}, c’est bien <strong>multiplier par ${_fcFrac(fcSt.divDen, fcSt.divNum)}</strong> !
        </div>
      </div>`;
  }

  window.mFcSet = (k, v) => { fcSt[k] = v; refresh(); };
  window.mFcPreset = (n1, d1, n2, d2, op) => {
    fcSt.n1 = n1; fcSt.d1 = d1; fcSt.n2 = n2; fcSt.d2 = d2; fcSt.op = op;
    fcSt.mult1 = 1; fcSt.mult2 = 1;
    refresh();
  };
  window.mFcAutoCommon = () => {
    const L = lcm(fcSt.d1, fcSt.d2);
    fcSt.mult1 = L / fcSt.d1;
    fcSt.mult2 = L / fcSt.d2;
    playTone(820, 0.12);
    refresh();
  };
  window.mFcDivPreset = (tot, n, d) => { fcSt.divTotal = tot; fcSt.divNum = n; fcSt.divDen = d; refresh(); };

  /* ==========================================================================
   * 2. 🧩 SUPERPOSEUR DE TRIANGLES (ÉGAUX CCC/CAC/ACA & CONTRE-EXEMPLE AAA — Ch. 15)
   * ========================================================================== */
  const triSt = {
    mode: 'egaux', // 'egaux' | 'aaa'
    caseIdx: 0,    // 0: CCC | 1: CAC | 2: ACA
    tx: 165, ty: -10, rot: 135, flipped: true,
    aaaScale: 1.45
  };

  function renderTrianglesEgauxTab() {
    const cases = [
      { id: 'CCC', title: 'Cas 1 — Côté–Côté–Côté (CCC)', desc: 'Les 3 côtés sont deux à deux de même longueur (5 cm, 7 cm, 8 cm) → triangles superposables !' },
      { id: 'CAC', title: 'Cas 2 — Côté–Angle–Côté (CAC)', desc: 'Un angle égal (52°) compris entre deux côtés égaux (5 cm et 8 cm) → triangles superposables !' },
      { id: 'ACA', title: 'Cas 3 — Angle–Côté–Angle (ACA)', desc: 'Un côté égal (8 cm) compris entre deux angles égaux (52° et 38°) → triangles superposables !' }
    ];
    const c = cases[triSt.caseIdx] || cases[0];

    const modeBar = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:12px; padding:8px 12px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${triSt.mode === 'egaux' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mTriSet('mode','egaux')">🧩 1. Superposer 2 triangles égaux</button>
          <button type="button" class="btn ${triSt.mode === 'aaa' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mTriSet('mode','aaa')">⚠️ 2. Piège AAA (Mêmes angles ≠ Égaux)</button>
        </div>
      </div>`;

    if (triSt.mode === 'aaa') {
      const k = triSt.aaaScale;
      const bPts = [[70, 235], [210, 235], [125, 115]];
      const sCx = 390, sCy = 235;
      const gPts = bPts.map(([x, y]) => [sCx + (x - 140) * k, sCy + (y - 235) * k]);
      return `
        ${modeBar}
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:12px; text-align:center;">
          <svg viewBox="0 0 560 270" style="width:100%; max-width:600px; height:auto;">
            <polygon points="${bPts.map(p => p.join(',')).join(' ')}" fill="rgba(37,99,235,0.22)" stroke="#2563eb" stroke-width="2.6"/>
            <text x="140" y="255" text-anchor="middle" font-size="12" font-weight="900" fill="#1d4ed8">Triangle ABC (angles : 55°, 49°, 76°)</text>
            <polygon points="${gPts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="rgba(220,38,38,0.2)" stroke="#dc2626" stroke-width="2.6"/>
            <text x="${sCx}" y="255" text-anchor="middle" font-size="12" font-weight="900" fill="#b91c1c">Triangle DEF (MÊMES angles • taille × ${k.toFixed(2).replace('.', ',')})</text>
          </svg>
          <div style="display:flex; align-items:center; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:6px;">
            <strong style="font-size:0.84rem; color:#b91c1c;">Agrandir / Réduire DEF (× ${k.toFixed(2).replace('.', ',')}) :</strong>
            <input type="range" min="0.55" max="1.65" step="0.05" value="${k}" style="width:240px;" oninput="mTriSet('aaaScale', Number(this.value))">
          </div>
        </div>
        <div style="background:#fef2f2; border:2px solid #f87171; border-radius:12px; padding:10px 14px; font-size:0.86rem; font-weight:800; color:#991b1b; text-align:center;">
          ⚠️ <strong>Contre-exemple fondamental :</strong> avoir les 3 mêmes angles ne suffit JAMAIS à prouver que deux triangles sont égaux (ils sont seulement <em>semblables</em>, l’un est un zoom de l’autre) ! Il faut toujours au moins <strong>une longueur</strong> égale.
        </div>`;
    }

    // Mode 1 : Superposition interactive
    const cx0 = 180, cy0 = 155;
    const baseRel = [[-70, 52], [82, 52], [-22, -62]]; // Triangle ABC
    const fixPoly = baseRel.map(([x, y]) => `${cx0 + x},${cy0 + y}`).join(' ');
    const rad = (triSt.rot * Math.PI) / 180;
    const cosR = Math.cos(rad), sinR = Math.sin(rad);
    const mobPts = baseRel.map(([x, y]) => {
      const fx = triSt.flipped ? -x : x;
      const rx = fx * cosR - y * sinR;
      const ry = fx * sinR + y * cosR;
      return [cx0 + triSt.tx + rx, cy0 + triSt.ty + ry];
    });
    const mobPoly = mobPts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const normRot = ((triSt.rot % 360) + 360) % 360;
    const isSuperposed = !triSt.flipped && Math.abs(triSt.tx) <= 6 && Math.abs(triSt.ty) <= 6 && (normRot <= 5 || normRot >= 355);

    return `
      ${modeBar}
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${cases.map((it, i) => `<button type="button" class="btn ${triSt.caseIdx === i ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.78rem;" onclick="mTriSet('caseIdx',${i})">${it.id}</button>`).join('')}
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.78rem;" onclick="mTriSet('flipped', !window._triFlip())">🪞 Retourner (miroir)</button>
          <button type="button" class="btn btn-success" style="padding:5px 12px; font-size:0.78rem; font-weight:900;" onclick="mTriSnap()">✨ Superposer automatiquement</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="mTriReset()">↺ Séparer</button>
        </div>
      </div>

      <div style="background:#ffffff; border:1.8px solid ${isSuperposed ? '#16a34a' : '#cbd5e1'}; border-radius:15px; padding:10px; text-align:center;">
        <svg viewBox="0 0 540 275" style="width:100%; max-width:590px; height:auto;">
          <polygon points="${fixPoly}" fill="rgba(37,99,235,0.22)" stroke="#1d4ed8" stroke-width="2.8"/>
          <text x="${cx0 - 84}" y="${cy0 + 62}" font-size="13" font-weight="900" fill="#1d4ed8">A</text>
          <text x="${cx0 + 88}" y="${cy0 + 62}" font-size="13" font-weight="900" fill="#1d4ed8">B</text>
          <text x="${cx0 - 22}" y="${cy0 - 70}" font-size="13" font-weight="900" fill="#1d4ed8">C</text>
          <polygon points="${mobPoly}" fill="${isSuperposed ? 'rgba(22,163,74,0.42)' : 'rgba(22,163,74,0.24)'}" stroke="#15803d" stroke-width="2.8" stroke-dasharray="${isSuperposed ? '' : '6,3'}"/>
        </svg>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(155px, 1fr)); gap:8px; padding:4px 8px;">
          <label style="font-size:0.76rem; font-weight:800; color:#334155;">Glisser ↔ (${triSt.tx})
            <input type="range" min="-40" max="220" value="${triSt.tx}" style="width:100%;" oninput="mTriSet('tx', Number(this.value))">
          </label>
          <label style="font-size:0.76rem; font-weight:800; color:#334155;">Glisser ↕ (${triSt.ty})
            <input type="range" min="-60" max="60" value="${triSt.ty}" style="width:100%;" oninput="mTriSet('ty', Number(this.value))">
          </label>
          <label style="font-size:0.76rem; font-weight:800; color:#334155;">Tourner (${triSt.rot}°)
            <input type="range" min="0" max="360" value="${triSt.rot}" style="width:100%;" oninput="mTriSet('rot', Number(this.value))">
          </label>
        </div>
      </div>

      <div style="background:${isSuperposed ? '#dcfce7' : '#eef2ff'}; border:1.8px solid ${isSuperposed ? '#16a34a' : '#818cf8'}; border-radius:12px; padding:9px 13px; text-align:center; font-size:0.85rem; font-weight:800; color:${isSuperposed ? '#14532d' : '#1e1b4b'};">
        ${isSuperposed ? `🏆 Superposition exacte ! ${c.title} confirmé : les deux triangles sont parfaitement égaux.` : `💡 ${c.title} : ${c.desc}`}
      </div>`;
  }

  window._triFlip = () => triSt.flipped;
  window.mTriSet = (k, v) => { triSt[k] = v; refresh(); };
  window.mTriSnap = () => { triSt.tx = 0; triSt.ty = 0; triSt.rot = 0; triSt.flipped = false; playTone(880, 0.14); refresh(); };
  window.mTriReset = () => { triSt.tx = 165; triSt.ty = -10; triSt.rot = 135; triSt.flipped = true; refresh(); };

  /* ==========================================================================
   * 3. 📦 PLIEUSE DE PATRONS 3D & TRANSVASEMENT ÷ 3 (Ch. 10 Espace & Volumes)
   * ========================================================================== */
  const p3St = {
    mode: 'fold',    // 'fold' | 'pour'
    solid: 'pyr',    // 'pyr' | 'pave'
    foldPct: 55,     // 0 (patron à plat) -> 100 (solide 3D refermé)
    pours: 0,        // 0..3 transvasements
    pourShape: 'cone', // 'cone' | 'pyr'
    animTimer: null
  };

  function _isoProj(x, y, z) {
    // Projection 3D cavalière / isométrique douce centrée en (250, 175)
    const cx = 250, cy = 180;
    const px = cx + (x - y * 0.62) * 1.15;
    const py = cy + (y * 0.48 - z * 0.92) * 1.15;
    return [px, py];
  }

  function renderPatrons3dTab() {
    const modeBar = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:12px; padding:8px 12px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${p3St.mode === 'fold' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mP3Set('mode','fold')">📦 1. Plieuse de Patrons 2D → 3D</button>
          <button type="button" class="btn ${p3St.mode === 'pour' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mP3Set('mode','pour')">💧 2. Transvasement (Pourquoi ÷ 3 ?)</button>
        </div>
      </div>`;

    if (p3St.mode === 'pour') {
      const isCone = p3St.pourShape === 'cone';
      const fillH = Math.round((p3St.pours / 3) * 136);
      const fillY = 216 - fillH;
      return `
        ${modeBar}
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn ${isCone ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.8rem;" onclick="mP3Set('pourShape','cone')">🍦 3 Cônes = 1 Cylindre</button>
          <button type="button" class="btn ${!isCone ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.8rem;" onclick="mP3Set('pourShape','pyr')">🔺 3 Pyramides = 1 Prisme</button>
        </div>

        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:12px; text-align:center;">
          <svg viewBox="0 0 540 250" style="width:100%; max-width:580px; height:auto;">
            <!-- Solide pointu à gauche (même base, même hauteur) -->
            ${isCone ? `
              <polygon points="130,80 65,216 195,216" fill="rgba(56,189,248,0.45)" stroke="#0284c7" stroke-width="2.4"/>
              <ellipse cx="130" cy="216" rx="65" ry="15" fill="rgba(2,132,199,0.28)" stroke="#0284c7" stroke-width="2.2"/>
              <text x="130" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#0369a1">Cône (rayon r, hauteur h)</text>
            ` : `
              <polygon points="130,80 72,216 168,224 198,196" fill="rgba(56,189,248,0.45)" stroke="#0284c7" stroke-width="2.4"/>
              <line x1="130" y1="80" x2="168" y2="224" stroke="#0284c7" stroke-width="2"/>
              <text x="130" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#0369a1">Pyramide (base B, hauteur h)</text>
            `}

            <!-- Flèche de versement -->
            <text x="255" y="138" text-anchor="middle" font-size="22" font-weight="900" fill="#0284c7">💧 ➔</text>
            <text x="255" y="160" text-anchor="middle" font-size="12" font-weight="900" fill="#475569">${p3St.pours} / 3 versé${p3St.pours > 1 ? 's' : ''}</text>

            <!-- Cylindre / Prisme à droite -->
            <rect x="330" y="${fillY}" width="130" height="${fillH}" fill="rgba(14,165,233,0.52)"/>
            ${isCone ? `
              <ellipse cx="395" cy="80" rx="65" ry="15" fill="none" stroke="#1e293b" stroke-width="2.2"/>
              <line x1="330" y1="80" x2="330" y2="216" stroke="#1e293b" stroke-width="2.4"/>
              <line x1="460" y1="80" x2="460" y2="216" stroke="#1e293b" stroke-width="2.4"/>
              <ellipse cx="395" cy="216" rx="65" ry="15" fill="rgba(14,165,233,0.22)" stroke="#1e293b" stroke-width="2.2"/>
              ${p3St.pours > 0 ? `<ellipse cx="395" cy="${fillY}" rx="65" ry="14" fill="rgba(56,189,248,0.75)" stroke="#0284c7" stroke-width="1.8"/>` : ''}
            ` : `
              <rect x="330" y="80" width="130" height="136" fill="none" stroke="#1e293b" stroke-width="2.4"/>
            `}
            <!-- Graduations 1/3, 2/3, 3/3 -->
            <line x1="460" y1="171" x2="474" y2="171" stroke="#dc2626" stroke-width="2"/><text x="480" y="175" font-size="11.5" font-weight="900" fill="#dc2626">1/3</text>
            <line x1="460" y1="125" x2="474" y2="125" stroke="#d97706" stroke-width="2"/><text x="480" y="129" font-size="11.5" font-weight="900" fill="#d97706">2/3</text>
            <line x1="460" y1="80" x2="474" y2="80" stroke="#15803d" stroke-width="2"/><text x="480" y="84" font-size="11.5" font-weight="900" fill="#15803d">3/3</text>
            <text x="395" y="54" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">${isCone ? 'Cylindre' : 'Prisme droit'} (même base, même h)</text>
          </svg>

          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-top:6px;">
            <button type="button" class="btn btn-primary" ${p3St.pours >= 3 ? 'disabled' : ''} style="padding:8px 16px; font-weight:900;" onclick="mP3Pour()">💧 Verser 1 ${isCone ? 'cône' : 'pyramide'} (${p3St.pours}/3 → ${Math.min(3, p3St.pours + 1)}/3)</button>
            <button type="button" class="btn btn-secondary" onclick="mP3Set('pours', 0)">↺ Vider</button>
          </div>
        </div>

        <div style="background:${p3St.pours === 3 ? '#dcfce7' : '#eef2ff'}; border:2px solid ${p3St.pours === 3 ? '#16a34a' : '#818cf8'}; border-radius:12px; padding:10px 14px; text-align:center; font-size:0.88rem; font-weight:800; color:${p3St.pours === 3 ? '#14532d' : '#1e1b4b'};">
          ${p3St.pours === 3
            ? `🏆 Exactement 3 ${isCone ? 'cônes' : 'pyramides'} remplissent 1 ${isCone ? 'cylindre' : 'prisme'} à ras bord ! Donc <strong>V = (Aire_base × hauteur) ÷ 3</strong>.`
            : `Clique 3 fois sur « 💧 Verser » pour constater expérimentalement pourquoi le volume d’un solide pointu se divise par 3 !`}
        </div>`;
    }

    // Mode 1 : Plieuse de patron 3D (Pyramide carrée ou Pavé droit)
    const t = p3St.foldPct / 100;
    const s = 48; // demi-côté base
    let facesSvg = '';
    let metaTxt = '';

    if (p3St.solid === 'pyr') {
      // Base carrée [-s, s] x [-s, s] à z=0 ; 4 triangles latéraux d'apothème L=105 qui se replient jusqu'à l'angle acos(s/L)
      const L = 105;
      const targetAngle = Math.acos(s / L); // angle avec le plan z=0 quand fermé
      const ang = t * targetAngle;
      const basePts = [[-s, -s, 0], [s, -s, 0], [s, s, 0], [-s, s, 0]];
      const polyStr = (pts3) => pts3.map(([x, y, z]) => _isoProj(x, y, z).map(v => v.toFixed(1)).join(',')).join(' ');
      const dH = L * Math.cos(ang), dZ = L * Math.sin(ang);
      const triNorth = [[-s, -s, 0], [s, -s, 0], [0, -s - dH, dZ]];
      const triWest  = [[-s, -s, 0], [-s, s, 0], [-s - dH, 0, dZ]];
      const triEast  = [[s, -s, 0], [s, s, 0], [s + dH, 0, dZ]];
      const triSouth = [[-s, s, 0], [s, s, 0], [0, s + dH, dZ]];

      facesSvg = `
        <polygon points="${polyStr(triNorth)}" fill="rgba(59,130,246,0.34)" stroke="#1d4ed8" stroke-width="2"/>
        <polygon points="${polyStr(triWest)}"  fill="rgba(16,185,129,0.34)" stroke="#047857" stroke-width="2"/>
        <polygon points="${polyStr(basePts)}"  fill="rgba(245,158,11,0.45)" stroke="#b45309" stroke-width="2.4"/>
        <polygon points="${polyStr(triEast)}"  fill="rgba(139,92,246,0.34)" stroke="#6d28d9" stroke-width="2"/>
        <polygon points="${polyStr(triSouth)}" fill="rgba(236,72,153,0.34)" stroke="#be185d" stroke-width="2"/>`;
      metaTxt = 'Pyramide régulière à base carrée : <strong>5 faces</strong> (1 base carrée + 4 triangles isocèles), <strong>8 arêtes</strong>, <strong>5 sommets</strong>.';
    } else {
      // Cube / Pavé droit : base carrée + 4 faces latérales se repliant à 90° + couvercle
      const ang = t * (Math.PI / 2);
      const h = 2 * s;
      const basePts = [[-s, -s, 0], [s, -s, 0], [s, s, 0], [-s, s, 0]];
      const polyStr = (pts3) => pts3.map(([x, y, z]) => _isoProj(x, y, z).map(v => v.toFixed(1)).join(',')).join(' ');
      const cA = Math.cos(ang), sA = Math.sin(ang);
      const fNorth = [[-s, -s, 0], [s, -s, 0], [s, -s - h * cA, h * sA], [-s, -s - h * cA, h * sA]];
      const fWest  = [[-s, -s, 0], [-s, s, 0], [-s - h * cA, s, h * sA], [-s - h * cA, -s, h * sA]];
      const fEast  = [[s, -s, 0], [s, s, 0], [s + h * cA, s, h * sA], [s + h * cA, -s, h * sA]];
      const fSouth = [[-s, s, 0], [s, s, 0], [s, s + h * cA, h * sA], [-s, s + h * cA, h * sA]];
      // Couvercle attaché au haut de la face Nord
      const ang2 = ang * 2;
      const nx = -s - h * cA, nz = h * sA;
      const topPts = [
        [-s, nx, nz], [s, nx, nz],
        [s, nx - h * Math.cos(ang2), nz + h * Math.sin(ang2)],
        [-s, nx - h * Math.cos(ang2), nz + h * Math.sin(ang2)]
      ];
      facesSvg = `
        <polygon points="${polyStr(fNorth)}" fill="rgba(59,130,246,0.34)" stroke="#1d4ed8" stroke-width="2"/>
        <polygon points="${polyStr(topPts)}" fill="rgba(234,179,8,0.42)" stroke="#a16207" stroke-width="2"/>
        <polygon points="${polyStr(fWest)}"  fill="rgba(16,185,129,0.34)" stroke="#047857" stroke-width="2"/>
        <polygon points="${polyStr(basePts)}" fill="rgba(245,158,11,0.45)" stroke="#b45309" stroke-width="2.4"/>
        <polygon points="${polyStr(fEast)}"  fill="rgba(139,92,246,0.34)" stroke="#6d28d9" stroke-width="2"/>
        <polygon points="${polyStr(fSouth)}" fill="rgba(236,72,153,0.34)" stroke="#be185d" stroke-width="2"/>`;
      metaTxt = 'Cube / Pavé droit : <strong>6 faces</strong>, <strong>12 arêtes</strong>, <strong>8 sommets</strong>.';
    }

    return `
      ${modeBar}
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn ${p3St.solid === 'pyr' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.8rem;" onclick="mP3Set('solid','pyr')">🔺 Pyramide à base carrée</button>
          <button type="button" class="btn ${p3St.solid === 'pave' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.8rem;" onclick="mP3Set('solid','pave')">🧊 Cube / Pavé droit</button>
        </div>
        <button type="button" class="btn btn-success" style="padding:5px 13px; font-size:0.8rem; font-weight:900;" onclick="mP3AnimFold()">▶ ${p3St.foldPct > 50 ? 'Déplier à plat (0 %)' : 'Replier en 3D (100 %)'}</button>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:10px; text-align:center;">
        <svg viewBox="0 0 500 320" style="width:100%; max-width:540px; height:auto;">
          ${facesSvg}
          <text x="14" y="24" font-size="13" font-weight="900" fill="#1e3a8a">${p3St.foldPct === 0 ? 'Patron 2D à plat' : (p3St.foldPct === 100 ? 'Solide 3D refermé' : `Pliage : ${p3St.foldPct} %`)}</text>
        </svg>
        <div style="display:flex; align-items:center; justify-content:center; gap:10px; flex-wrap:wrap;">
          <span style="font-size:0.78rem; font-weight:800; color:#475569;">Patron 2D (0 %)</span>
          <input type="range" min="0" max="100" value="${p3St.foldPct}" style="width:260px;" oninput="mP3Set('foldPct', Number(this.value))">
          <span style="font-size:0.78rem; font-weight:800; color:#15803d;">Solide 3D (100 %)</span>
        </div>
      </div>

      <div style="background:#eef2ff; border:1.6px solid #818cf8; border-radius:11px; padding:9px 13px; text-align:center; font-size:0.84rem; color:#1e1b4b;">
        💡 ${metaTxt}
      </div>`;
  }

  window.mP3Set = (k, v) => {
    if (p3St.animTimer) { clearInterval(p3St.animTimer); p3St.animTimer = null; }
    p3St[k] = v;
    refresh();
  };
  window.mP3Pour = () => {
    p3St.pours = Math.min(3, p3St.pours + 1);
    playTone(520 + p3St.pours * 120, 0.1);
    refresh();
  };
  window.mP3AnimFold = () => {
    if (p3St.animTimer) { clearInterval(p3St.animTimer); p3St.animTimer = null; }
    const target = p3St.foldPct > 50 ? 0 : 100;
    const step = target > p3St.foldPct ? 5 : -5;
    p3St.animTimer = setInterval(() => {
      p3St.foldPct = Math.max(0, Math.min(100, p3St.foldPct + step));
      refresh();
      if (p3St.foldPct === target) { clearInterval(p3St.animTimer); p3St.animTimer = null; }
    }, 30);
  };

  /* ==========================================================================
   * 4. 🔭 ÉCHELLE DE L'UNIVERS 10⁻⁹ → 10⁺⁹ (PUISSANCES DE 10 — Ch. 6)
   * ========================================================================== */
  const UNIVERSE_STOPS = {
    '-9': { icon: '🧬', name: 'Molécule d’ADN (diamètre ~2 nm)', prefix: 'nano (n)',  col: '#7c3aed' },
    '-8': { icon: '🦠', name: 'Petit virus (~10 nm)',              prefix: '10 nm',     col: '#7c3aed' },
    '-7': { icon: '🦠', name: 'Virus de la grippe (~100 nm)',      prefix: '100 nm',    col: '#6d28d9' },
    '-6': { icon: '🧫', name: 'Bactérie (~1 µm)',                  prefix: 'micro (µ)', col: '#4f46e5' },
    '-5': { icon: '🩸', name: 'Globule rouge (~10 µm)',            prefix: '10 µm',     col: '#2563eb' },
    '-4': { icon: '💇', name: 'Épaisseur d’un cheveu (~0,1 mm)',   prefix: '0,1 mm',    col: '#0284c7' },
    '-3': { icon: '🐜', name: 'Grain de sable / fourmi (~1 mm)',   prefix: 'milli (m)', col: '#0891b2' },
    '-2': { icon: '🫐', name: 'Largeur d’un ongle (~1 cm)',        prefix: 'centi (c)', col: '#0d9488' },
    '-1': { icon: '📱', name: 'Largeur d’un smartphone (~10 cm)',  prefix: 'déci (d)',  col: '#059669' },
    '0':  { icon: '🧑', name: 'Taille d’un collégien (~1,5 m)',    prefix: 'mètre (1)', col: '#16a34a' },
    '1':  { icon: '🚌', name: 'Bus scolaire (~10 m)',              prefix: 'déca (da)', col: '#65a30d' },
    '2':  { icon: '🏟️', name: 'Terrain de football (~100 m)',      prefix: 'hecto (h)', col: '#ca8a04' },
    '3':  { icon: '🌋', name: 'Piton de la Fournaise (~2,6 km)',   prefix: 'kilo (k)',  col: '#d97706' },
    '4':  { icon: '🏝️', name: 'Saint-Pierre → Saint-Louis (~10 km)',prefix: '10 km',    col: '#ea580c' },
    '5':  { icon: '🇷🇪', name: 'Île de La Réunion (~70 km)',        prefix: '100 km',    col: '#dc2626' },
    '6':  { icon: '🗺️', name: 'Longueur de la France (~1 000 km)', prefix: 'méga (M)',  col: '#be123c' },
    '7':  { icon: '🌍', name: 'Diamètre de la Terre (~12 700 km)', prefix: '10 Mm',     col: '#9f1239' },
    '8':  { icon: '🌕', name: 'Distance Terre → Lune (~384 000 km)',prefix: '100 Mm',   col: '#7e22ce' },
    '9':  { icon: '☀️', name: 'Diamètre du Soleil (~1,4 million km)',prefix: 'giga (G)',col: '#6b21a8' }
  };

  let uniExp = -3;

  function _fmtDecPow10(n) {
    if (n === 0) return '1';
    if (n > 0) {
      const s = '1' + '0'.repeat(n);
      return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }
    return '0,' + '0'.repeat(Math.abs(n) - 1) + '1';
  }

  function renderUniversePow10Tab() {
    const n = Math.max(-9, Math.min(9, Number(uniExp) || 0));
    const info = UNIVERSE_STOPS[String(n)] || UNIVERSE_STOPS['0'];
    const decStr = _fmtDecPow10(n);
    const fracStr = n < 0 ? `1 / 10${Math.abs(n) === 1 ? '¹' : (Math.abs(n) === 2 ? '²' : (Math.abs(n) === 3 ? '³' : '^' + Math.abs(n)))} = 1 / ${_fmtDecPow10(Math.abs(n))}` : `${decStr} m`;

    return `
      <div style="background:linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%); color:#ffffff; border-radius:16px; padding:16px 18px; display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:1.05rem;">🔭 Échelle de l’Univers — Puissances de 10</strong>
          <span style="background:${info.col}; color:#ffffff; padding:3px 11px; border-radius:999px; font-size:0.78rem; font-weight:900;">Préfixe : ${esc(info.prefix)}</span>
        </div>

        <div style="display:flex; align-items:center; justify-content:center; gap:20px; flex-wrap:wrap; padding:8px 0;">
          <div style="width:104px; height:104px; border-radius:50%; background:radial-gradient(circle, rgba(255,255,255,0.22), rgba(255,255,255,0.04)); border:3px solid ${info.col}; display:flex; align-items:center; justify-content:center; font-size:3.2rem;">${info.icon}</div>
          <div style="text-align:left; display:flex; flex-direction:column; gap:5px;">
            <div style="font-size:2.3rem; font-weight:900; font-family:monospace; color:#fde047;">10<sup>${n}</sup> m</div>
            <div style="font-size:1rem; font-weight:800; color:#e0f2fe;">${esc(info.name)}</div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:9px;">
          <div style="background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.2); border-radius:11px; padding:9px 12px;">
            <div style="font-size:0.72rem; font-weight:800; color:#93c5fd; text-transform:uppercase;">Écriture décimale</div>
            <div style="font-size:1.08rem; font-weight:900; font-family:monospace; margin-top:2px; word-break:break-all;">${decStr} m</div>
          </div>
          <div style="background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.2); border-radius:11px; padding:9px 12px;">
            <div style="font-size:0.72rem; font-weight:800; color:#93c5fd; text-transform:uppercase;">${n < 0 ? 'Écriture fractionnaire' : 'Ordre de grandeur'}</div>
            <div style="font-size:1.05rem; font-weight:900; font-family:monospace; margin-top:2px;">${fracStr}</div>
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:10px;">
          <span style="font-size:0.8rem; font-weight:900; font-family:monospace; color:#c4b5fd;">10⁻⁹</span>
          <input type="range" min="-9" max="9" value="${n}" style="flex:1; accent-color:#f59e0b;" oninput="mUniSet(this.value)">
          <span style="font-size:0.8rem; font-weight:900; font-family:monospace; color:#fde047;">10⁺⁹</span>
        </div>

        <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap;">
          ${[-9, -6, -3, -2, 0, 3, 6, 9].map(v => `<button type="button" onclick="mUniSet(${v})" style="padding:4px 9px; border-radius:8px; border:1.4px solid ${n === v ? '#fde047' : '#475569'}; background:${n === v ? '#f59e0b' : 'rgba(255,255,255,0.1)'}; color:#ffffff; font-weight:900; font-size:0.76rem; cursor:pointer;">10${v < 0 ? '⁻' + Math.abs(v) : (v === 0 ? '⁰' : '⁺' + v)}</button>`).join('')}
        </div>
      </div>

      <div style="background:${n < 0 ? '#dcfce7' : '#eef2ff'}; border:2px solid ${n < 0 ? '#16a34a' : '#6366f1'}; border-radius:12px; padding:10px 14px; text-align:center; font-size:0.86rem; font-weight:800; color:${n < 0 ? '#14532d' : '#1e1b4b'};">
        ${n < 0
          ? `✅ <strong>Piège évité :</strong> 10<sup>${n}</sup> = ${decStr} est un nombre <strong>très petit mais TOUJOURS POSITIF (&gt; 0)</strong> ! Un exposant négatif signifie « divisé par 10<sup>${Math.abs(n)}</sup> », jamais un nombre négatif.`
          : `💡 Chaque cran vers la droite multiplie la taille par 10 (× 10) ; chaque cran vers la gauche divise la taille par 10 (÷ 10).`}
      </div>`;
  }

  window.mUniSet = (v) => { uniExp = Math.max(-9, Math.min(9, Number(v) || 0)); refresh(); };

  /* ==========================================================================
   * 5. ⚙️ USINE À PROGRAMMES DE CALCUL ↔ ÉQUATION ↔ SCRATCH (Ch. 5 & 18)
   * ========================================================================== */
  const pfSt = {
    steps: [
      { op: 'mul', val: 3 },
      { op: 'add', val: 5 }
    ],
    inputVal: 4,
    reverseMode: false,
    targetOut: 26
  };

  function _pfStepLabel(st) {
    if (st.op === 'add') return `Ajouter ${st.val}`;
    if (st.op === 'sub') return `Soustraire ${st.val}`;
    if (st.op === 'mul') return `Multiplier par ${st.val}`;
    if (st.op === 'div') return `Diviser par ${st.val}`;
    return 'Élever au carré (²)';
  }

  function _pfInvLabel(st) {
    if (st.op === 'add') return `Soustraire ${st.val} (− ${st.val})`;
    if (st.op === 'sub') return `Ajouter ${st.val} (+ ${st.val})`;
    if (st.op === 'mul') return `Diviser par ${st.val} (÷ ${st.val})`;
    if (st.op === 'div') return `Multiplier par ${st.val} (× ${st.val})`;
    return 'Racine carrée (√)';
  }

  function _pfApplyNum(x, st) {
    if (st.op === 'add') return x + st.val;
    if (st.op === 'sub') return x - st.val;
    if (st.op === 'mul') return x * st.val;
    if (st.op === 'div') return st.val ? (x / st.val) : x;
    return x * x;
  }

  function _pfApplyInv(y, st) {
    if (st.op === 'add') return y - st.val;
    if (st.op === 'sub') return y + st.val;
    if (st.op === 'mul') return st.val ? (y / st.val) : y;
    if (st.op === 'div') return y * st.val;
    return y >= 0 ? Math.sqrt(y) : NaN;
  }

  function _pfBuildExpr(steps) {
    let cur = 'x';
    let needsParen = false;
    steps.forEach(st => {
      if (st.op === 'add') { cur = `${cur} + ${st.val}`; needsParen = true; }
      else if (st.op === 'sub') { cur = `${cur} − ${st.val}`; needsParen = true; }
      else if (st.op === 'mul') {
        cur = needsParen ? `${st.val}(${cur})` : (cur === 'x' ? `${st.val}x` : `${st.val} × ${cur}`);
        needsParen = false;
      } else if (st.op === 'div') {
        cur = needsParen ? `(${cur}) ÷ ${st.val}` : `${cur} ÷ ${st.val}`;
        needsParen = true;
      } else {
        cur = needsParen ? `(${cur})²` : `${cur}²`;
        needsParen = false;
      }
    });
    return cur;
  }

  function renderProgFactoryTab() {
    const fNum = (v) => (isNaN(v) ? 'Impossible' : String(Math.round(v * 1000) / 1000).replace('.', ','));
    const expr = _pfBuildExpr(pfSt.steps);

    // Trace avant
    const fwdVals = [pfSt.inputVal];
    let cur = pfSt.inputVal;
    pfSt.steps.forEach(st => { cur = _pfApplyNum(cur, st); fwdVals.push(cur); });

    // Trace arrière (Marche arrière pour résoudre expr = targetOut)
    const revVals = [pfSt.targetOut];
    let rCur = pfSt.targetOut;
    [...pfSt.steps].reverse().forEach(st => { rCur = _pfApplyInv(rCur, st); revVals.push(rCur); });

    const scratchBlock = (txt, bg) => `<div style="background:${bg}; color:#ffffff; padding:5px 11px; border-radius:7px; font-size:0.77rem; font-weight:900; box-shadow:0 2px 0 rgba(0,0,0,0.22);">${esc(txt)}</div>`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:12px; padding:9px 12px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${!pfSt.reverseMode ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mPfSet('reverseMode', false)">⏩ 1. Exécuter (Nombre → Expression)</button>
          <button type="button" class="btn ${pfSt.reverseMode ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem; font-weight:900;" onclick="mPfSet('reverseMode', true)">⏪ 2. Marche arrière (Équation)</button>
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="mPfAdd('mul',2)">+ ×2</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="mPfAdd('mul',3)">+ ×3</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="mPfAdd('add',5)">+ (+5)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="mPfAdd('sub',4)">+ (−4)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="mPfAdd('sq',2)">+ (²)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem; color:#b91c1c;" onclick="mPfPop()">⌫</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.5fr minmax(230px, 1fr); gap:12px; align-items:start;">
        <!-- Chaîne de calcul visuelle -->
        <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:15px; padding:13px; display:flex; flex-direction:column; gap:10px;">
          ${!pfSt.reverseMode ? `
            <div style="display:flex; align-items:center; justify-content:center; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:0.86rem; color:#1e3a8a;">Nombre de départ :</strong>
              <input type="number" value="${pfSt.inputVal}" style="width:74px; padding:5px 8px; border:2px solid #2563eb; border-radius:9px; font-weight:900; text-align:center; font-size:0.96rem;" oninput="mPfSet('inputVal', Number(this.value) || 0)">
            </div>
            <div style="display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:6px;">
              <span style="background:#2563eb; color:#ffffff; padding:8px 13px; border-radius:10px; font-weight:900; font-size:1.05rem;">${fNum(fwdVals[0])}</span>
              ${pfSt.steps.map((st, idx) => `
                <span style="font-size:0.75rem; font-weight:900; color:#7c3aed; background:#ede9fe; border:1.4px solid #c4b5fd; padding:4px 9px; border-radius:999px;">➔ ${esc(_pfStepLabel(st))}</span>
                <span style="background:${idx === pfSt.steps.length - 1 ? '#15803d' : '#ffffff'}; color:${idx === pfSt.steps.length - 1 ? '#ffffff' : '#0f172a'}; border:2px solid ${idx === pfSt.steps.length - 1 ? '#14532d' : '#94a3b8'}; padding:8px 13px; border-radius:10px; font-weight:900; font-size:1.05rem;">${fNum(fwdVals[idx + 1])}</span>`).join('')}
            </div>
            <div style="background:#eef2ff; border:1.8px solid #6366f1; border-radius:11px; padding:10px 13px; text-align:center;">
              <div style="font-size:0.74rem; font-weight:800; color:#4338ca; text-transform:uppercase;">Avec la lettre x (expression littérale)</div>
              <div style="font-size:1.35rem; font-weight:900; font-family:monospace; color:#1e1b4b; margin-top:2px;">f(x) = ${esc(expr)}</div>
            </div>
          ` : `
            <div style="display:flex; align-items:center; justify-content:center; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:0.86rem; color:#9a3412;">Résultat obtenu à la fin :</strong>
              <input type="number" value="${pfSt.targetOut}" style="width:78px; padding:5px 8px; border:2px solid #ea580c; border-radius:9px; font-weight:900; text-align:center; font-size:0.96rem;" oninput="mPfSet('targetOut', Number(this.value) || 0)">
              <span style="font-family:monospace; font-weight:900; color:#312e81;">(${esc(expr)} = ${pfSt.targetOut})</span>
            </div>
            <div style="display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:6px;">
              <span style="background:#ea580c; color:#ffffff; padding:8px 13px; border-radius:10px; font-weight:900; font-size:1.05rem;">${fNum(revVals[0])}</span>
              ${[...pfSt.steps].reverse().map((st, idx) => `
                <span style="font-size:0.75rem; font-weight:900; color:#b91c1c; background:#fee2e2; border:1.4px solid #fca5a5; padding:4px 9px; border-radius:999px;">⏪ ${esc(_pfInvLabel(st))}</span>
                <span style="background:${idx === pfSt.steps.length - 1 ? '#15803d' : '#ffffff'}; color:${idx === pfSt.steps.length - 1 ? '#ffffff' : '#0f172a'}; border:2px solid ${idx === pfSt.steps.length - 1 ? '#14532d' : '#94a3b8'}; padding:8px 13px; border-radius:10px; font-weight:900; font-size:1.05rem;">${fNum(revVals[idx + 1])}</span>`).join('')}
            </div>
            <div style="background:#dcfce7; border:1.8px solid #16a34a; border-radius:11px; padding:9px 13px; text-align:center; font-size:0.94rem; font-weight:900; color:#14532d;">
              🎯 Solution de l’équation ${esc(expr)} = ${pfSt.targetOut} → <strong>x = ${fNum(revVals[revVals.length - 1])}</strong>
            </div>`}
        </div>

        <!-- Colonne droite : Blocs Scratch équivalents -->
        <div style="background:#fdf8ee; border:1.5px solid #e7d8b9; border-radius:14px; padding:11px 13px; display:flex; flex-direction:column; gap:5px;">
          <div style="font-size:0.78rem; font-weight:900; color:#9a3412; margin-bottom:3px;">🐱 Script Scratch équivalent</div>
          ${scratchBlock('🚩 quand le drapeau vert est cliqué', '#eab308')}
          ${scratchBlock('demander [Choisis un nombre] et attendre', '#0ea5e9')}
          ${scratchBlock('mettre [R] à (réponse)', '#f97316')}
          ${pfSt.steps.map(st => {
            const sym = st.op === 'add' ? `R + ${st.val}` : (st.op === 'sub' ? `R − ${st.val}` : (st.op === 'mul' ? `R × ${st.val}` : (st.op === 'div' ? `R ÷ ${st.val}` : 'R × R')));
            return scratchBlock(`mettre [R] à (${sym})`, '#f97316');
          }).join('')}
          ${scratchBlock('dire (R)', '#7c3aed')}
        </div>
      </div>`;
  }

  window.mPfSet = (k, v) => { pfSt[k] = v; refresh(); };
  window.mPfAdd = (op, val) => {
    if (pfSt.steps.length >= 4) return;
    pfSt.steps.push({ op, val });
    playTone(620, 0.05);
    refresh();
  };
  window.mPfPop = () => { if (pfSt.steps.length > 1) { pfSt.steps.pop(); refresh(); } };

  /* ==================== ENREGISTREMENT DES 5 NOUVEAUX OUTILS (26 -> 31) ==================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({
      id: 'frac_cutter',
      label: '🍕 Découpeuse Fractions',
      domain: 'nombres',
      icon: '🍕',
      ch: 'Ch. 4',
      desc: 'Redécouper deux barres pour trouver le même dénominateur & visualiser la division de fractions',
      render: renderFracCutterTab
    });
    window.registerManipTab({
      id: 'triangles_egaux',
      label: '🧩 Triangles Égaux',
      domain: 'geometrie',
      icon: '🧩',
      ch: 'Ch. 15',
      desc: 'Superposer deux triangles (glisser, tourner, miroir — CCC/CAC/ACA) & contre-exemple AAA',
      render: renderTrianglesEgauxTab
    });
    window.registerManipTab({
      id: 'patrons_3d',
      label: '📦 Patrons 3D & ÷ 3',
      domain: 'geometrie',
      icon: '📦',
      ch: 'Ch. 10',
      desc: 'Plieuse animée de patrons 2D → 3D (pyramide, cube) & transvasement expérimental ÷ 3',
      render: renderPatrons3dTab
    });
    window.registerManipTab({
      id: 'scale_pow10',
      label: '🔭 Échelle 10⁻⁹ → 10⁺⁹',
      domain: 'nombres',
      icon: '🔭',
      ch: 'Ch. 6',
      desc: 'Zoom continu de l’ADN au Soleil : comprendre pourquoi 10⁻ⁿ est toujours positif (> 0)',
      render: renderUniversePow10Tab
    });
    window.registerManipTab({
      id: 'prog_factory',
      label: '⚙️ Usine Prog. de Calcul',
      domain: 'algebre',
      icon: '⚙️',
      ch: 'Ch. 5–18',
      desc: 'Empiler des blocs, construire l’expression en x, résoudre en marche arrière & voir le script Scratch',
      render: renderProgFactoryTab
    });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_frac_cut', cat: '🧱 Manip', icon: '🍕', label: 'Découpeuse de Fractions (+/− même dénominateur & division)', kw: 'fractions decoupeuse denominateur commun division inverse', run: () => window.openManipLab && window.openManipLab('frac_cutter') });
    window.registerCmdTool({ id: 'tool_tri_eq',   cat: '🧱 Manip', icon: '🧩', label: 'Superposeur de Triangles Égaux (CCC/CAC/ACA & AAA)', kw: 'triangles egaux superposer miroir ccc cac aca aaa', run: () => window.openManipLab && window.openManipLab('triangles_egaux') });
    window.registerCmdTool({ id: 'tool_pat3d',    cat: '🧱 Manip', icon: '📦', label: 'Plieuse de Patrons 3D & Transvasement ÷ 3 (Ch. 10)', kw: 'patrons 3d pyramide cube cone transvasement volume divise par 3', run: () => window.openManipLab && window.openManipLab('patrons_3d') });
    window.registerCmdTool({ id: 'tool_uni10',    cat: '🧱 Manip', icon: '🔭', label: 'Échelle de l’Univers 10⁻⁹ → 10⁺⁹ (Puissances de 10)', kw: 'echelle univers puissances 10 exposant negatif nano giga', run: () => window.openManipLab && window.openManipLab('scale_pow10') });
    window.registerCmdTool({ id: 'tool_progfac',  cat: '🧱 Manip', icon: '⚙️', label: 'Usine à Programmes de Calcul ↔ Équation ↔ Scratch', kw: 'programme calcul scratch marche arriere equation litteral', run: () => window.openManipLab && window.openManipLab('prog_factory') });
  }
})();
