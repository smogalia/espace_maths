/* ==========================================================================
 * MODULES PÉDAGOGIQUES v169 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1A. ⭕ Cercle Circonscrit & Triangle Rectangle (Ch. 17 — Manipulateurs 17)
 *   1B. 🧱 Constructeur de Modèles en Barres (Ch. 19 — Manipulateurs 17)
 *   2.  👥 Générateur « Îlots & Binômes Express » (+ Rapporteur, TBI)
 *   3.  🧩 Rituel Oral « Trouve l’Intrus ! » (12 grilles 4e — TBI)
 *   4.  📘 Générateur « Mémo de Poche Pliable 4e » (PDF A4 Paysage 4 volets)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  /* ========================================================================
   * 1A. ⭕ MANIPULATEUR « CERCLE CIRCONSCRIT & TRIANGLE RECTANGLE » (CH. 17)
   * ======================================================================== */
  const cirSt = { deg: 55, radius: 5 };

  function renderCircleTab() {
    const R = cirSt.radius;
    const AB = 2 * R;
    const rad = (cirSt.deg * Math.PI) / 180;
    const cx = 220, cy = 155, rPx = 105;
    const A = { x: cx - rPx, y: cy };
    const B = { x: cx + rPx, y: cy };
    const M = { x: cx + rPx * Math.cos(rad), y: cy - rPx * Math.sin(rad) };

    // Vecteurs unitaires MA et MB pour le carré d'angle droit en M
    const vAx = A.x - M.x, vAy = A.y - M.y, lenA = Math.hypot(vAx, vAy) || 1;
    const vBx = B.x - M.x, vBy = B.y - M.y, lenB = Math.hypot(vBx, vBy) || 1;
    const uAx = (vAx / lenA) * 14, uAy = (vAy / lenA) * 14;
    const uBx = (vBx / lenB) * 14, uBy = (vBy / lenB) * 14;
    const sqPts = `${(M.x + uAx).toFixed(1)},${(M.y + uAy).toFixed(1)} ${(M.x + uAx + uBx).toFixed(1)},${(M.y + uAy + uBy).toFixed(1)} ${(M.x + uBx).toFixed(1)},${(M.y + uBy).toFixed(1)}`;

    const AM = (lenA / (2 * rPx)) * AB;
    const BM = (lenB / (2 * rPx)) * AB;
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:16px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.86rem;">
          <label style="color:#1d4ed8;">🔵 Position de M sur le cercle (${cirSt.deg}°) <input type="range" min="18" max="162" step="2" value="${cirSt.deg}" oninput="mCirSet('d',this.value)"></label>
          <label style="color:#dc2626;">🔴 Rayon R = <strong>${R} cm</strong> <input type="range" min="3" max="8" step="1" value="${R}" oninput="mCirSet('r',this.value)"></label>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCirSet('d',90)">Isocèle (90°)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCirSet('d',53)">Triplet 6-8-10</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:8px;">
          <svg viewBox="0 0 440 285" style="width:100%; max-height:275px; height:auto; display:block;">
            <!-- Cercle circonscrit -->
            <circle cx="${cx}" cy="${cy}" r="${rPx}" fill="rgba(224,242,254,0.35)" stroke="#0284c7" stroke-width="2.4"/>
            <!-- Triangle AMB -->
            <polygon points="${A.x},${A.y} ${B.x},${B.y} ${M.x.toFixed(1)},${M.y.toFixed(1)}" fill="rgba(37,99,235,0.12)" stroke="#1e293b" stroke-width="2.6"/>
            <!-- Angle droit en M -->
            <polyline points="${sqPts}" fill="none" stroke="#16a34a" stroke-width="2.6"/>
            <!-- Diamètre AB et Médiane OM en rouge -->
            <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#dc2626" stroke-width="2.6"/>
            <line x1="${cx}" y1="${cy}" x2="${M.x.toFixed(1)}" y2="${M.y.toFixed(1)}" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="6,4"/>
            <!-- Points -->
            <circle cx="${cx}" cy="${cy}" r="4.5" fill="#dc2626"/><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="13" font-weight="900" fill="#b91c1c">O (milieu)</text>
            <circle cx="${A.x}" cy="${A.y}" r="4.5" fill="#0f172a"/><text x="${A.x - 16}" y="${A.y + 5}" font-size="14" font-weight="900">A</text>
            <circle cx="${B.x}" cy="${B.y}" r="4.5" fill="#0f172a"/><text x="${B.x + 8}" y="${B.y + 5}" font-size="14" font-weight="900">B</text>
            <circle cx="${M.x.toFixed(1)}" cy="${M.y.toFixed(1)}" r="5.5" fill="#16a34a"/><text x="${M.x.toFixed(1)}" y="${(M.y - 11).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#15803d">M (90°)</text>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:14px; padding:12px;">
            <div style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">Propriété du Cercle Circonscrit</div>
            <div style="font-size:0.95rem; font-weight:900; color:#14532d; margin-top:4px;">
              M ∈ cercle de diamètre [AB] ⇒ <strong>AMB rectangle en M (90°)</strong>
            </div>
          </div>
          <div style="background:#fef2f2; border:2px solid #dc2626; border-radius:14px; padding:12px;">
            <div style="font-size:0.74rem; font-weight:900; color:#b91c1c; text-transform:uppercase;">Médiane issue de l’angle droit</div>
            <div style="font-size:0.98rem; font-weight:900; color:#7f1d1d; font-family:monospace; margin-top:4px;">
              OM = OA = OB = AB ÷ 2 = <strong>${R} cm</strong>
            </div>
          </div>
          <div style="background:#eef2ff; border:1.6px solid #818cf8; border-radius:12px; padding:10px; font-size:0.82rem; font-weight:800; color:#1e1b4b;">
            📏 AM ≈ ${fmt(AM)} cm • BM ≈ ${fmt(BM)} cm • AB = ${AB} cm<br>
            ✅ Vérif. Pythagore : AM² + BM² = <strong>${AB * AB}</strong> (= AB²)
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 1B. 🧱 MANIPULATEUR « CONSTRUCTEUR DE MODÈLES EN BARRES » (CH. 19)
   * ======================================================================== */
  const barSt = {
    mode: 'parts', // parts (k*x + b = total) | compare (B = A + diff)
    label: '🍯 Pots de miel de Paul Hermann',
    k: 3,
    b: 7,
    total: 25
  };

  function renderBarModelTab() {
    const isParts = barSt.mode === 'parts';
    const xVal = isParts
      ? (barSt.total - barSt.b) / Math.max(1, barSt.k)
      : (barSt.total - barSt.b) / 2;
    const fmt = (n) => (Math.round(n * 100) / 100).toString().replace('.', ',');

    let svgBars = '';
    if (isParts) {
      const W = 500, x0 = 20, usable = 460;
      const bRatio = Math.max(0.15, Math.min(0.45, barSt.b / Math.max(1, barSt.total)));
      const bW = Math.round(usable * bRatio);
      const xW = Math.round((usable - bW) / Math.max(1, barSt.k));
      let cells = '';
      for (let i = 0; i < barSt.k; i++) {
        cells += `<rect x="${x0 + i * xW}" y="52" width="${xW - 2}" height="44" rx="6" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.2"/>
          <text x="${x0 + i * xW + (xW - 2) / 2}" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#1e3a8a">x</text>`;
      }
      const bx = x0 + barSt.k * xW;
      cells += `<rect x="${bx}" y="52" width="${usable - barSt.k * xW}" height="44" rx="6" fill="#fde68a" stroke="#d97706" stroke-width="2.2"/>
        <text x="${bx + (usable - barSt.k * xW) / 2}" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#92400e">+ ${barSt.b}</text>`;

      svgBars = `
        <svg viewBox="0 0 ${W} 125" style="width:100%; height:auto; display:block;">
          <!-- Accolade / Total au-dessus -->
          <line x1="${x0}" y1="34" x2="${x0 + usable}" y2="34" stroke="#0f172a" stroke-width="2.2"/>
          <line x1="${x0}" y1="28" x2="${x0}" y2="40" stroke="#0f172a" stroke-width="2.2"/>
          <line x1="${x0 + usable}" y1="28" x2="${x0 + usable}" y2="40" stroke="#0f172a" stroke-width="2.2"/>
          <rect x="${W / 2 - 58}" y="18" width="116" height="24" rx="12" fill="#0f172a"/>
          <text x="${W / 2}" y="35" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fde047">Total = ${barSt.total}</text>
          ${cells}
        </svg>`;
    } else {
      // Mode comparaison : Barre A = x, Barre B = x + b, Total = 2x + b
      svgBars = `
        <svg viewBox="0 0 500 135" style="width:100%; height:auto; display:block;">
          <text x="16" y="42" font-size="12" font-weight="900" fill="#1e3a8a">Part A</text>
          <rect x="75" y="20" width="190" height="36" rx="7" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.2"/>
          <text x="170" y="43" text-anchor="middle" font-size="14" font-weight="900" fill="#1e3a8a">x</text>

          <text x="16" y="96" font-size="12" font-weight="900" fill="#15803d">Part B</text>
          <rect x="75" y="72" width="190" height="36" rx="7" fill="#bbf7d0" stroke="#16a34a" stroke-width="2.2"/>
          <text x="170" y="95" text-anchor="middle" font-size="14" font-weight="900" fill="#14532d">x</text>
          <rect x="267" y="72" width="115" height="36" rx="7" fill="#fde68a" stroke="#d97706" stroke-width="2.2"/>
          <text x="324" y="95" text-anchor="middle" font-size="13" font-weight="900" fill="#92400e">+ ${barSt.b} (écart)</text>

          <rect x="398" y="46" width="90" height="32" rx="10" fill="#0f172a"/>
          <text x="443" y="67" text-anchor="middle" font-size="12" font-weight="900" fill="#fde047">Σ = ${barSt.total}</text>
        </svg>`;
    }

    const eqTxt = isParts ? `${barSt.k}x + ${barSt.b} = ${barSt.total}` : `2x + ${barSt.b} = ${barSt.total}`;
    const step1 = isParts ? `${barSt.k}x = ${barSt.total} − ${barSt.b} = ${barSt.total - barSt.b}` : `2x = ${barSt.total} − ${barSt.b} = ${barSt.total - barSt.b}`;
    const step2 = isParts ? `x = ${barSt.total - barSt.b} ÷ ${barSt.k} = ${fmt(xVal)}` : `x = ${barSt.total - barSt.b} ÷ 2 = ${fmt(xVal)} (et B = ${fmt(xVal + barSt.b)})`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${isParts ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mBarMode('parts')">🧱 Tout / Parties (kx + b)</button>
          <button type="button" class="btn ${!isParts ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mBarMode('compare')">⚖️ Comparaison (A et A + écart)</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.75rem;" onclick="mBarPreset('parts','🍯 Pots de miel de Paul Hermann',3,7,25)">🍯 Miel</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.75rem;" onclick="mBarPreset('parts','🥟 Samoussas de Saint-Pierre',4,6,30)">🥟 Samoussas</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.75rem;" onclick="mBarPreset('compare','🍒 Letchis & Longanis',2,8,34)">🍒 Letchis</button>
        </div>
      </div>

      <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center; justify-content:center; font-size:0.84rem; font-weight:900;">
        ${isParts ? `<label>Nb parts k : <input type="number" min="2" max="6" value="${barSt.k}" style="width:52px;" onchange="mBarSet('k',this.value)"></label>` : ''}
        <label>${isParts ? 'Ajout fixe b' : 'Écart b'} : <input type="number" min="1" max="50" value="${barSt.b}" style="width:58px;" onchange="mBarSet('b',this.value)"></label>
        <label>Total : <input type="number" min="5" max="200" value="${barSt.total}" style="width:66px;" onchange="mBarSet('t',this.value)"></label>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:10px 12px;">
        <div style="font-size:0.82rem; font-weight:900; color:#1e3a8a; margin-bottom:4px;">${esc(barSt.label)}</div>
        ${svgBars}
      </div>

      <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:13px; padding:12px 15px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size:0.74rem; font-weight:900; color:#4338ca;">DU SCHÉMA EN BARRES À L’ÉQUATION</div>
          <div style="font-size:1.15rem; font-weight:900; font-family:monospace; color:#0f172a;">${esc(eqTxt)}</div>
        </div>
        <div style="font-size:0.84rem; font-weight:800; color:#14532d; text-align:right;">
          1) ${esc(step1)}<br>
          2) <strong>${esc(step2)}</strong>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 👥 GÉNÉRATEUR « ÎLOTS & BINÔMES EXPRESS » (+ RAPPORTEUR, TBI)
   * ======================================================================== */
  const ilotSt = {
    size: 4, // 2, 3, 4, 5
    groups: [],
    pickReporter: true,
    className: ''
  };

  function getPresentStudents() {
    if (typeof window.getActiveClass === 'function') {
      const cls = window.getActiveClass();
      if (cls && Array.isArray(cls.students) && cls.students.length) {
        const abs = new Set(Array.isArray(cls.absent) ? cls.absent : []);
        ilotSt.className = cls.name || 'Classe active';
        const pres = cls.students.filter(s => !abs.has(s));
        if (pres.length) return pres;
      }
    }
    ilotSt.className = 'Classe 4e';
    return Array.from({ length: 24 }, (_, i) => `Élève ${i + 1}`);
  }

  function shuffleIlots() {
    const list = getPresentStudents().slice();
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = list[i]; list[i] = list[j]; list[j] = t;
    }
    const gSize = Math.max(2, Math.min(5, ilotSt.size));
    const numGroups = Math.max(1, Math.round(list.length / gSize));
    const groups = Array.from({ length: numGroups }, () => []);
    list.forEach((stu, idx) => { groups[idx % numGroups].push(stu); });
    ilotSt.groups = groups.map((members, i) => ({
      id: i + 1,
      members,
      reporterIdx: members.length ? Math.floor(Math.random() * members.length) : 0
    }));
  }

  function openIlotsModal() {
    if (!ilotSt.groups.length) shuffleIlots();
    let ov = document.getElementById('ilotsExpressOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ilotsExpressOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:380; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeIlotsModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderIlotsModal();
  }

  function closeIlotsModal() {
    const ov = document.getElementById('ilotsExpressOverlay');
    if (ov) ov.style.display = 'none';
  }

  function printIlotsPdf() {
    if (!ilotSt.groups.length) shuffleIlots();
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Plan des Îlots — ${esc(ilotSt.className)}</title>
      <style>
        @page { size: A4 landscape; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm; }
        .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .card { border: 2px solid #1e3a8a; border-radius: 10px; padding: 10px 12px; page-break-inside: avoid; }
        .hdr { font-weight: 900; color: #1e3a8a; border-bottom: 1.4px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px; }
      </style></head><body>
      <h1 style="margin:0 0 10px 0; font-size:15pt; color:#1e3a8a;">👥 Plan des ${ilotSt.size === 2 ? 'Binômes' : 'Îlots'} — ${esc(ilotSt.className)} (Collège Paul Hermann)</h1>
      <div class="grid">
        ${ilotSt.groups.map(g => `
          <div class="card">
            <div class="hdr">${ilotSt.size === 2 ? 'Binôme' : 'Îlot'} n° ${g.id}</div>
            <ul style="margin:0; padding-left:18px; line-height:1.6; font-weight:700;">
              ${g.members.map((m, mi) => `<li>${esc(m)}${ilotSt.pickReporter && mi === g.reporterIdx ? ' <strong>🎤 (Rapporteur)</strong>' : ''}</li>`).join('')}
            </ul>
          </div>`).join('')}
      </div></body></html>`;
    const w = window.open('', '_blank', 'width=980,height=720');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderIlotsModal() {
    const ov = document.getElementById('ilotsExpressOverlay');
    if (!ov || ov.style.display === 'none') return;
    const colors = ['#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777'];
    const totalPres = ilotSt.groups.reduce((s, g) => s + g.members.length, 0);

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:980px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.52); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">👥 Îlots &amp; Binômes Express — ${esc(ilotSt.className)} (${totalPres} présents)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeIlotsModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${[[2, '👥 Binômes (2)'], [3, '🔺 Trios (3)'], [4, '🏝️ Îlots de 4'], [5, '🌟 Groupes de 5']].map(([sz, lbl]) => `
              <button type="button" class="btn ${ilotSt.size === sz ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="ilotsSetSize(${sz})">${lbl}</button>`).join('')}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn ${ilotSt.pickReporter ? 'btn-success' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="ilotsToggleRep()">🎤 Rapporteur : ${ilotSt.pickReporter ? 'ON' : 'OFF'}</button>
            <button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.82rem;" onclick="ilotsReshuffle()">🔀 Mélanger</button>
            <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.82rem;" onclick="printIlotsPdf()">🖨️ Plan A4</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:11px;">
          ${ilotSt.groups.map((g, gi) => {
            const col = colors[gi % colors.length];
            return `
              <div style="background:#f8fafc; border:2px solid ${col}; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:6px;">
                <div style="background:${col}; color:#ffffff; font-weight:900; font-size:0.9rem; padding:4px 10px; border-radius:8px; text-align:center;">
                  ${ilotSt.size === 2 ? 'Binôme' : 'Îlot'} ${g.id}
                </div>
                ${g.members.map((m, mi) => `
                  <div style="font-size:0.96rem; font-weight:800; color:#0f172a; padding:3px 6px; border-radius:7px; background:${ilotSt.pickReporter && mi === g.reporterIdx ? '#fef3c7' : '#ffffff'}; border:1px solid ${ilotSt.pickReporter && mi === g.reporterIdx ? '#f59e0b' : '#e2e8f0'}; display:flex; justify-content:space-between; align-items:center;">
                    <span>${esc(m)}</span>
                    ${ilotSt.pickReporter && mi === g.reporterIdx ? '<span title="Rapporteur du groupe" style="font-size:0.78rem; color:#92400e;">🎤</span>' : ''}
                  </div>`).join('')}
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🧩 RITUEL ORAL « TROUVE L'INTRUS ! » (12 GRILLES 4e — TBI)
   *    Chaque carte A, B, C, D peut être l'intrus si on le justifie !
   * ======================================================================== */
  const INTRUS_GRIDS_4E = [
    { theme: '± Nombres Relatifs', items: ['−12', '+9', '−4', '0'],
      reasons: [
        'A (−12) : le seul nombre à deux chiffres (ou le seul < −10).',
        'B (+9) : le seul nombre strictement positif (et le seul nombre impair).',
        'C (−4) : le seul dont la distance à zéro est un carré parfait pair (2² = 4) ou multiple de 4 non multiple de 3.',
        'D (0) : le seul qui est à la fois positif et négatif (ni strictement +, ni strictement −).'
      ] },
    { theme: '🍍 Fractions', items: ['3/4', '6/8', '5/4', '1/2'],
      reasons: [
        'A (3/4) : la seule fraction irréductible strictement comprise entre 1/2 et 1.',
        'B (6/8) : la seule fraction qui n’est PAS irréductible (elle se simplifie par 2 en 3/4).',
        'C (5/4) : la seule fraction supérieure à 1 (numérateur > dénominateur).',
        'D (1/2) : la seule fraction dont le dénominateur n’est pas un multiple de 4 (ou qui vaut exactement 0,5).'
      ] },
    { theme: '🌋 Puissances', items: ['2³', '3²', '10¹', '4²'],
      reasons: [
        'A (2³ = 8) : la seule puissance d’exposant 3 (un cube) et la seule égale à 8.',
        'B (3² = 9) : la seule qui donne un résultat impair.',
        'C (10¹ = 10) : la seule puissance de 10 (et exposant égal à 1).',
        'D (4² = 16) : la seule dont la base (4) n’est pas un nombre premier et la seule à 2 chiffres > 10.'
      ] },
    { theme: '⚖️ Expressions Littérales', items: ['3x + 6', '3(x + 2)', '3x + 2', 'x + x + x + 6'],
      reasons: [
        'A (3x + 6) : la seule écriture développée ET réduite égale à 3(x + 2).',
        'B (3(x + 2)) : la seule forme factorisée (un produit).',
        'C (3x + 2) : la seule qui n’est PAS égale aux trois autres !',
        'D (x + x + x + 6) : la seule expression non réduite (avec plusieurs termes en x).'
      ] },
    { theme: '📐 Triangles (côtés en cm)', items: ['3 ; 4 ; 5', '5 ; 5 ; 5', '5 ; 5 ; 8', '6 ; 8 ; 10'],
      reasons: [
        'A (3 ; 4 ; 5) : le seul triangle rectangle dont tous les côtés sont ≤ 5 cm.',
        'B (5 ; 5 ; 5) : le seul triangle équilatéral (3 côtés égaux).',
        'C (5 ; 5 ; 8) : le seul triangle isocèle non équilatéral (et non rectangle).',
        'D (6 ; 8 ; 10) : le seul triangle dont le périmètre dépasse 20 cm (24 cm).'
      ] },
    { theme: '🔐 Arithmétique', items: ['2', '9', '15', '25'],
      reasons: [
        'A (2) : le seul nombre pair ET le seul nombre premier de la grille.',
        'B (9) : le seul multiple de 9 (carré de 3).',
        'C (15) : le seul nombre qui n’est pas un carré parfait et qui a deux facteurs premiers distincts (3 × 5).',
        'D (25) : le seul nombre qui n’est pas divisible par 3 (sauf 2) et qui se termine par 5 en étant un carré (5²).'
      ] },
    { theme: '⚖️ Équations', items: ['2x = 10', 'x + 5 = 10', '3x − 1 = 14', '2x = 8'],
      reasons: [
        'A (2x = 10) : la seule équation de type ax = b dont la solution est 5.',
        'B (x + 5 = 10) : la seule équation sans multiplication devant x.',
        'C (3x − 1 = 14) : la seule équation en deux étapes (soustraction + multiplication).',
        'D (2x = 8) : la seule équation dont la solution n’est PAS x = 5 (ici x = 4) !'
      ] },
    { theme: '⏱️ Durées', items: ['1 h 30 min', '90 min', '1,5 h', '1,3 h'],
      reasons: [
        'A (1 h 30 min) : la seule écrite en heures et minutes.',
        'B (90 min) : la seule exprimée uniquement en minutes.',
        'C (1,5 h) : la seule écriture décimale juste égale à 1 h 30 min.',
        'D (1,3 h) : la seule qui ne vaut PAS 90 minutes (1,3 h = 1 h 18 min) !'
      ] },
    { theme: '🧊 Solides de l’Espace', items: ['Cube', 'Cylindre', 'Pyramide', 'Cône'],
      reasons: [
        'A (Cube) : le seul dont toutes les faces sont des carrés identiques.',
        'B (Cylindre) : le seul solide de révolution qui n’a pas de sommet pointu (volume sans ÷ 3).',
        'C (Pyramide) : le seul solide pointu dont toutes les faces sont des polygones.',
        'D (Cône) : le seul solide à la fois pointu (volume ÷ 3) ET possédant une base circulaire.'
      ] },
    { theme: '📊 Statistiques (séries)', items: ['10 ; 10 ; 10', '8 ; 10 ; 12', '2 ; 10 ; 18', '8 ; 9 ; 13'],
      reasons: [
        'A (10 ; 10 ; 10) : la seule série d’étendue nulle (0).',
        'B (8 ; 10 ; 12) : la seule série de 3 nombres consécutifs pairs (étendue = 4).',
        'C (2 ; 10 ; 18) : la seule série très dispersée (étendue = 16).',
        'D (8 ; 9 ; 13) : la seule dont la médiane n’est PAS 10 (médiane = 9, alors que la moyenne vaut toujours 10) !'
      ] },
    { theme: '🛍️ Pourcentages', items: ['50 %', '1/2', '0,5', '5 %'],
      reasons: [
        'A (50 %) : le seul pourcentage égal à la moitié.',
        'B (1/2) : la seule écriture fractionnaire.',
        'C (0,5) : la seule écriture décimale.',
        'D (5 %) : la seule valeur qui n’est PAS égale à 0,5 (5 % = 0,05) !'
      ] },
    { theme: '📈 Fonctions', items: ['f(x) = 3x', 'g(x) = 3x + 2', 'h(x) = x²', 'k(x) = −3x'],
      reasons: [
        'A (3x) : la seule fonction linéaire à coefficient positif.',
        'B (3x + 2) : la seule dont la droite ne passe pas par l’origine (0 ; 0).',
        'C (x²) : la seule dont la représentation graphique n’est PAS une droite (une parabole).',
        'D (−3x) : la seule fonction décroissante (coefficient négatif).'
      ] }
  ];

  const intSt = { idx: 0, showReasons: false };

  function openIntrusModal() {
    intSt.showReasons = false;
    let ov = document.getElementById('intrusRitualOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'intrusRitualOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:381; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeIntrusModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderIntrusModal();
  }

  function closeIntrusModal() {
    const ov = document.getElementById('intrusRitualOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderIntrusModal() {
    const ov = document.getElementById('intrusRitualOverlay');
    if (!ov || ov.style.display === 'none') return;
    const g = INTRUS_GRIDS_4E[intSt.idx];
    const cols = ['#2563eb', '#16a34a', '#d97706', '#7c3aed'];
    const letters = ['A', 'B', 'C', 'D'];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:860px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">🧩 Rituel Oral « Trouve l’Intrus ! » (${intSt.idx + 1} / ${INTRUS_GRIDS_4E.length}) • ${esc(g.theme)}</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="intrusNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="intrusNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="intrusRand()">🎲</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeIntrusModal()">✕</button>
          </div>
        </div>

        <div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:12px; padding:10px 14px; font-weight:800; font-size:0.9rem; color:#1e1b4b; text-align:center;">
          🗣️ Choisis une carte (A, B, C ou D) qui te semble être l’intrus et explique <strong>POURQUOI</strong> ! (Les 4 réponses sont défendables !)
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
          ${g.items.map((txt, i) => `
            <div style="background:#f8fafc; border:3px solid ${cols[i]}; border-radius:16px; padding:24px 16px; text-align:center; position:relative;">
              <span style="position:absolute; top:10px; left:12px; background:${cols[i]}; color:#ffffff; font-weight:900; padding:2px 10px; border-radius:999px; font-size:0.85rem;">${letters[i]}</span>
              <div style="font-size:clamp(1.6rem, 3.2vw, 2.3rem); font-weight:900; font-family:monospace; color:#0f172a; margin-top:8px;">${esc(txt)}</div>
            </div>`).join('')}
        </div>

        ${intSt.showReasons ? `
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:14px; padding:12px 16px; display:flex; flex-direction:column; gap:5px; font-size:0.88rem; font-weight:800; color:#14532d;">
            <div style="font-size:0.78rem; color:#15803d; text-transform:uppercase;">💡 Les 4 justifications possibles :</div>
            ${g.reasons.map(r => `<div>• ${esc(r)}</div>`).join('')}
          </div>` : ''}

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:8px 18px;" onclick="intrusToggleReasons()">
            ${intSt.showReasons ? '🙈 Masquer les pistes' : '💡 Voir les 4 justifications possibles'}
          </button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 4. 📘 GÉNÉRATEUR « MÉMO DE POCHE PLIABLE 4e » (PDF A4 PAYSAGE 4 VOLETS)
   * ======================================================================== */
  function printPocketMemoPdf() {
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Mémo de Poche Pliable — Maths 4e (Paul Hermann)</title>
      <style>
        @page { size: A4 landscape; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 8mm; font-size: 8.6pt; line-height: 1.38; }
        .grid4 { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 6mm; height: 190mm; }
        .panel { border: 1.8px dashed #64748b; border-radius: 10px; padding: 9px 11px; display: flex; flex-direction: column; gap: 5px; background: #ffffff; }
        .p-hdr { font-weight: 900; font-size: 10pt; color: #ffffff; padding: 4px 9px; border-radius: 7px; margin-bottom: 2px; }
        .box { background: #f8fafc; border: 1.2px solid #cbd5e1; border-radius: 7px; padding: 5px 8px; }
        .mono { font-family: monospace; font-weight: 900; color: #1e3a8a; }
      </style></head><body>
      <div class="grid4">
        <!-- VOLET 1 : RELATIFS & FRACTIONS -->
        <div class="panel">
          <div class="p-hdr" style="background:#1e3a8a;">1. ± Relatifs &amp; 🍍 Fractions — Mémo 4<sup>e</sup></div>
          <div class="box">
            <strong>• Addition / Soustraction (Ascenseur) :</strong> PAS de « moins par moins » !<br>
            <span class="mono">−3 − 5 = −8</span> &nbsp;|&nbsp; <span class="mono">−7 + 4 = −3</span> &nbsp;|&nbsp; <span class="mono">a − (−b) = a + b</span>
          </div>
          <div class="box">
            <strong>• Multiplication / Division (Règle des signes) :</strong><br>
            Même signe → <strong>+</strong> &nbsp;|&nbsp; Signes contraires → <strong>−</strong> &nbsp;(<span class="mono">(−4)×(−3) = +12</span>)
          </div>
          <div class="box">
            <strong>• Fractions (4 opérations) :</strong><br>
            <strong>+ / − :</strong> <u>même dénominateur obligatoire</u> (on n’ajoute JAMAIS les dénominateurs).<br>
            <strong>× :</strong> en haut × en haut, en bas × en bas (<span class="mono">a/b × c/d = ac/bd</span>).<br>
            <strong>÷ :</strong> multiplier par l’<strong>inverse</strong> (<span class="mono">a/b ÷ c/d = a/b × d/c</span>).
          </div>
        </div>

        <!-- VOLET 2 : PUISSANCES, LITTÉRAL & ÉQUATIONS -->
        <div class="panel">
          <div class="p-hdr" style="background:#0f766e;">2. 🌋 Puissances, ⚖️ Littéral &amp; Équations</div>
          <div class="box">
            <strong>• Puissances de 10 :</strong> <span class="mono">10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ</span> &nbsp;|&nbsp; <span class="mono">10ᵃ / 10ᵇ = 10ᵃ⁻ᵇ</span> &nbsp;|&nbsp; <span class="mono">10⁻ⁿ = 1/10ⁿ</span><br>
            <strong>• Notation scientifique :</strong> <span class="mono">a × 10ⁿ</span> avec <strong>1 ≤ a &lt; 10</strong> (ex : 4 500 = 4,5 × 10³).
          </div>
          <div class="box">
            <strong>• Calcul littéral :</strong><br>
            Réduire : <span class="mono">3x + 5x = 8x</span> (et non 8x²).<br>
            Développer : <span class="mono">k(a + b) = ka + kb</span> &nbsp;|&nbsp; Attention au signe « − » : <span class="mono">−3(x − 4) = −3x + 12</span>.
          </div>
          <div class="box">
            <strong>• Résoudre une équation :</strong> on fait la <u>même opération des deux côtés</u> pour isoler x.<br>
            Ex : <span class="mono">3x + 5 = 17</span> → <span class="mono">3x = 12</span> → <span class="mono">x = 12 ÷ 3 = 4</span>.
          </div>
        </div>

        <!-- VOLET 3 : PYTHAGORE, THALÈS & COSINUS -->
        <div class="panel">
          <div class="p-hdr" style="background:#b45309;">3. 📐 Pythagore, Thalès &amp; Cosinus</div>
          <div class="box">
            <strong>• Théorème de Pythagore (triangle rectangle en A) :</strong><br>
            <span class="mono">BC² = AB² + AC²</span> (Hypoténuse² = somme des carrés des deux autres côtés).<br>
            <strong>Réciproque / Contraposée :</strong> calculer séparément le carré du plus grand côté et la somme des carrés des deux autres.
          </div>
          <div class="box">
            <strong>• Théorème de Thalès (si (MN) ∥ (BC)) :</strong><br>
            <span class="mono">AM / AB = AN / AC = MN / BC</span> → produit en croix pour trouver la longueur.
          </div>
          <div class="box">
            <strong>• Cosinus d’un angle aigu (triangle rectangle) :</strong><br>
            <span class="mono">cos(Â) = Côté Adjacent ÷ Hypoténuse</span> (toujours entre 0 et 1). Touche <strong>Arccos</strong> pour un angle.
          </div>
        </div>

        <!-- VOLET 4 : VOLUMES, VITESSE, STATS & PROBAS -->
        <div class="panel">
          <div class="p-hdr" style="background:#6d28d9;">4. 🧊 Volumes, 🚗 Vitesse, 📊 Stats &amp; 🎲 Probas</div>
          <div class="box">
            <strong>• Volumes :</strong> Pavé/Cylindre = <span class="mono">Aire base × h</span> &nbsp;|&nbsp; Pyramide/Cône = <span class="mono">(Aire base × h) ÷ 3</span>.<br>
            <strong>• Contenances :</strong> <span class="mono">1 dm³ = 1 L = 1 000 cm³</span>.
          </div>
          <div class="box">
            <strong>• Vitesse moyenne :</strong> <span class="mono">v = d ÷ t</span> &nbsp;|&nbsp; <span class="mono">d = v × t</span> &nbsp;|&nbsp; <span class="mono">t = d ÷ v</span>.<br>
            <strong>Piège durées :</strong> <span class="mono">1 h 30 = 1,5 h</span> (jamais 1,3 h) • <span class="mono">1 h 15 = 1,25 h</span> • <span class="mono">km/h ÷ 3,6 = m/s</span>.
          </div>
          <div class="box">
            <strong>• Statistiques :</strong> Médiane = valeur centrale de la série <u>rangée dans l’ordre croissant</u>.<br>
            <strong>• Probabilités :</strong> <span class="mono">0 ≤ p(A) ≤ 1</span> &nbsp;|&nbsp; Événement contraire : <span class="mono">p(non A) = 1 − p(A)</span>.
          </div>
          <div style="text-align:right; font-size:7.4pt; color:#64748b; margin-top:auto;">✂️ Plier en 4 (carnet de poche) — Collège Paul Hermann (Saint-Pierre)</div>
        </div>
      </div></body></html>`;
    const w = window.open('', '_blank', 'width=1020,height=740');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'cercle', label: '⭕ Cercle & 90°',     render: renderCircleTab });
    window.registerManipTab({ id: 'barres', label: '🧱 Modèles en Barres', render: renderBarModelTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_cercle', cat: '🧱 Manip',  icon: '⭕', label: 'Cercle Circonscrit & Triangle Rectangle (Ch. 17)', kw: 'cercle circonscrit mediane angle droit 90 diametre', run: () => window.openManipLab && window.openManipLab('cercle') });
    window.registerCmdTool({ id: 'tool_barres', cat: '🧱 Manip',  icon: '🧱', label: 'Constructeur de Modèles en Barres (Ch. 19)', kw: 'modeles barres schema equation tout parties comparaison', run: () => window.openManipLab && window.openManipLab('barres') });
    window.registerCmdTool({ id: 'tool_ilots',  cat: '👥 TBI',    icon: '👥', label: 'Îlots & Binômes Express (+ Rapporteur, Plan A4)', kw: 'ilots binomes groupes rapporteur melanger classe plan', run: openIlotsModal });
    window.registerCmdTool({ id: 'tool_intrus', cat: '🧩 Rituel', icon: '🧩', label: 'Rituel Oral « Trouve l’Intrus ! » (12 grilles 4e)', kw: 'intrus oral debat 4 cartes wodb argumenter', run: openIntrusModal });
    window.registerCmdTool({ id: 'pdf_pocket',  cat: '🖨️ PDF',    icon: '📘', label: 'Mémo de Poche Pliable 4e (PDF A4 Paysage 4 volets)', kw: 'memo poche pliable carnet formules revision brevet 4e pdf', run: printPocketMemoPdf });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeIlotsModal();
      closeIntrusModal();
    }
  });

  // Expose minimal clean API
  window.mCirSet = (k, v) => { const n = parseInt(v, 10) || 55; if (k === 'd') cirSt.deg = n; else cirSt.radius = n; refreshManip(); };
  window.mBarMode = (m) => { barSt.mode = m; refreshManip(); };
  window.mBarSet = (k, v) => { const n = parseInt(v, 10) || 1; if (k === 'k') barSt.k = Math.max(2, Math.min(6, n)); else if (k === 'b') barSt.b = Math.max(1, n); else barSt.total = Math.max(5, n); refreshManip(); };
  window.mBarPreset = (m, lbl, k, b, t) => { barSt.mode = m; barSt.label = lbl; barSt.k = k; barSt.b = b; barSt.total = t; refreshManip(); };

  window.openIlotsModal = openIlotsModal;
  window.closeIlotsModal = closeIlotsModal;
  window.ilotsSetSize = (sz) => { ilotSt.size = sz; shuffleIlots(); renderIlotsModal(); };
  window.ilotsReshuffle = () => { shuffleIlots(); renderIlotsModal(); };
  window.ilotsToggleRep = () => { ilotSt.pickReporter = !ilotSt.pickReporter; renderIlotsModal(); };
  window.printIlotsPdf = printIlotsPdf;

  window.openIntrusModal = openIntrusModal;
  window.closeIntrusModal = closeIntrusModal;
  window.intrusNav = (d) => { intSt.idx = (intSt.idx + d + INTRUS_GRIDS_4E.length) % INTRUS_GRIDS_4E.length; intSt.showReasons = false; renderIntrusModal(); };
  window.intrusRand = () => { intSt.idx = Math.floor(Math.random() * INTRUS_GRIDS_4E.length); intSt.showReasons = false; renderIntrusModal(); };
  window.intrusToggleReasons = () => { intSt.showReasons = !intSt.showReasons; renderIntrusModal(); };

  window.printPocketMemoPdf = printPocketMemoPdf;
})();
