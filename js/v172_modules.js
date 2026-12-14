/* ==========================================================================
 * MODULES PÉDAGOGIQUES v172 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🎨 Atelier « Pixel Art & Motifs Géométriques » (Ch. 12 & 19 + PDF A4)
 *   2. 📉 Simulateur « Lecture Graphique & Fonctions / Repérage » (Ch. 16)
 *   3. 🧠 Rituel TBI « Piège ou Astuce ? » (12 situations 4e)
 *   4. 📝 Générateur « Fiche Courte 15 min (2/A4 PDF) »
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1. 🎨 ATELIER « PIXEL ART & MOTIFS GÉOMÉTRIQUES » (CH. 12 & 19 + PDF A4)
   * ======================================================================== */
  const PIX_PATTERNS = [
    {
      id: 'bee',
      name: '🐝 Abeille de Paul Hermann (8×8)',
      rows: 8, cols: 8,
      palette: { '.': '#ffffff', 'Y': '#fbbf24', 'K': '#0f172a', 'S': '#bae6fd' },
      grid: [
        '..SS..SS',
        '.SS....S',
        '...YYYY.',
        '..YKKYY.',
        '..YYYYYY',
        '..YKKYY.',
        '...YYYY.',
        '....YY..'
      ],
      clues: [
        'Ligne 3 : cases (3 ; 3) à (6 ; 3) en jaune 🟡 ; case (7 ; 3) en noir ⚫.',
        'Ligne 4 : cases (3 ; 4) et (6 ; 4) en jaune 🟡 ; cases (4 ; 4) et (5 ; 4) en noir ⚫.',
        'Ligne 5 : cases (3 ; 5) à (8 ; 5) en jaune 🟡 ; ailes bleues 🩵 en haut à gauche/droite.'
      ]
    },
    {
      id: 'volcano',
      name: '🌋 Piton de la Fournaise (8×8)',
      rows: 8, cols: 8,
      palette: { '.': '#e0f2fe', 'R': '#ef4444', 'O': '#f97316', 'G': '#16a34a', 'B': '#0284c7' },
      grid: [
        '........',
        '........',
        '...RR...',
        '..ROOR..',
        '.ROOOOR.',
        '.GGGGGG.',
        'GGGGGGGG',
        'BBBBBBBB'
      ],
      clues: [
        'Sommet (ligne 3) : colonnes 4 et 5 en rouge 🔴 (cratère).',
        'Pentes (lignes 4–5) : orange 🟠 au centre entouré de rouge 🔴.',
        'Base (lignes 6–7) : vert 🟢 (pentes végétales) ; ligne 8 : bleu 🔵 (océan Indien).'
      ]
    },
    {
      id: 'star',
      name: '⭐ Étoile Symétrique (8×8)',
      rows: 8, cols: 8,
      palette: { '.': '#f8fafc', 'P': '#8b5cf6', 'G': '#fbbf24' },
      grid: [
        '...PP...',
        '...PP...',
        '.PPPPPP.',
        '..PPGPP.',
        '..PPGPP.',
        '.PPPPPP.',
        '...PP...',
        '...PP...'
      ],
      clues: [
        'Croix symétrique : colonnes 4 et 5 colorées en violet 🟣 sur presque toute la hauteur.',
        'Barre horizontale : lignes 3 et 6 colorées de la colonne 2 à 7.',
        'Cœur (lignes 4–5, colonne 5) : 1 case dorée 🟡.'
      ]
    }
  ];

  const pixSt = {
    patId: 'bee',
    curColor: '#fbbf24',
    cells: [],
    checked: false
  };

  function initPixGrid(patId) {
    const pat = PIX_PATTERNS.find(p => p.id === patId) || PIX_PATTERNS[0];
    pixSt.patId = pat.id;
    pixSt.cells = Array.from({ length: pat.rows }, () => Array.from({ length: pat.cols }, () => '#ffffff'));
    pixSt.checked = false;
  }

  function openPixelArtModal() {
    if (!pixSt.cells.length) initPixGrid(pixSt.patId);
    let ov = document.getElementById('pixelArtOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'pixelArtOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:385; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closePixelArtModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderPixelArtModal();
  }

  function closePixelArtModal() {
    const ov = document.getElementById('pixelArtOverlay');
    if (ov) ov.style.display = 'none';
  }

  function printPixelArtPdf() {
    const pat = PIX_PATTERNS.find(p => p.id === pixSt.patId) || PIX_PATTERNS[0];
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Pixel Art — ${esc(pat.name)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 12mm; font-size: 10pt; line-height: 1.45; }
        .pgrid { border-collapse: collapse; margin: 12px auto; }
        .pgrid td { width: 34px; height: 34px; border: 1.8px solid #334155; text-align: center; font-size: 8pt; color: #64748b; }
        .page-break { page-break-before: always; }
      </style></head><body>
      <h1 style="margin:0 0 6px 0; font-size:14pt; color:#1e3a8a;">🎨 Atelier Pixel Art &amp; Repérage — ${esc(pat.name)}</h1>
      <div style="margin-bottom:8px; font-weight:800;">Nom &amp; Prénom : _____________________________ &nbsp;&nbsp; Classe : 4<sup>e</sup> ___</div>
      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px; font-size:9.2pt;">
        <strong>🧭 Indices de coloriage (colonne x de 1 à ${pat.cols}, ligne y de 1 à ${pat.rows} de haut en bas) :</strong>
        <ul style="margin:4px 0 0 0; padding-left:18px;">${pat.clues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      </div>
      <table class="pgrid">
        ${Array.from({ length: pat.rows }, (_, r) => `<tr>${Array.from({ length: pat.cols }, (_, c) => `<td>(${c + 1};${r + 1})</td>`).join('')}</tr>`).join('')}
      </table>
      <div class="page-break">
        <h2 style="color:#1e3a8a;">✅ Motif Modèle — ${esc(pat.name)}</h2>
        <table class="pgrid">
          ${pat.grid.map(row => `<tr>${row.split('').map(ch => `<td style="background:${pat.palette[ch] || '#ffffff'};"></td>`).join('')}</tr>`).join('')}
        </table>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=760');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderPixelArtModal() {
    const ov = document.getElementById('pixelArtOverlay');
    if (!ov || ov.style.display === 'none') return;
    const pat = PIX_PATTERNS.find(p => p.id === pixSt.patId) || PIX_PATTERNS[0];
    const swList = ['#fbbf24', '#0f172a', '#ef4444', '#f97316', '#16a34a', '#2563eb', '#8b5cf6', '#bae6fd', '#ffffff'];

    let matchCount = 0, totalTarget = 0;
    for (let r = 0; r < pat.rows; r++) {
      for (let c = 0; c < pat.cols; c++) {
        const expCol = (pat.palette[pat.grid[r][c]] || '#ffffff').toLowerCase();
        const curCol = (pixSt.cells[r][c] || '#ffffff').toLowerCase();
        if (expCol !== '#ffffff' && expCol !== '#f8fafc' && expCol !== '#e0f2fe') {
          totalTarget++;
          if (curCol === expCol) matchCount++;
        }
      }
    }

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:900px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🎨 Pixel Art &amp; Motifs Géométriques (Ch. 12 &amp; 19)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closePixelArtModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${PIX_PATTERNS.map(p => `<button type="button" class="btn ${p.id === pat.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="pixSelectPat('${p.id}')">${esc(p.name)}</button>`).join('')}
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="pixClear()">🧹 Effacer</button>
            <button type="button" class="btn btn-primary" style="padding:5px 11px; font-size:0.8rem;" onclick="printPixelArtPdf()">🖨️ Fiche A4</button>
          </div>
        </div>

        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:8px 12px;">
          <strong style="font-size:0.82rem; margin-right:4px;">🎨 Couleur :</strong>
          ${swList.map(col => `
            <button type="button" onclick="pixSetCol('${col}')" style="width:28px; height:28px; border-radius:8px; background:${col}; border:3px solid ${pixSt.curColor.toLowerCase() === col ? '#0f172a' : '#94a3b8'}; cursor:pointer;" title="${col === '#ffffff' ? 'Gomme' : col}"></button>`).join('')}
          <button type="button" class="btn btn-success" style="margin-left:auto; padding:5px 12px; font-size:0.8rem;" onclick="pixCheck()">✓ Vérifier le motif</button>
        </div>

        <div style="display:grid; grid-template-columns:auto 1fr; gap:16px; align-items:start;">
          <div style="display:grid; grid-template-columns:repeat(${pat.cols}, 36px); gap:2px; background:#cbd5e1; padding:4px; border-radius:10px;">
            ${pixSt.cells.map((row, r) => row.map((col, c) => `
              <button type="button" onclick="pixPaint(${r},${c})" style="width:36px; height:36px; background:${col}; border:1px solid #94a3b8; border-radius:4px; cursor:pointer; font-size:0.65rem; font-weight:800; color:#475569;" title="(${c + 1} ; ${r + 1})">${col === '#ffffff' ? `${c + 1},${r + 1}` : ''}</button>`).join('')).join('')}
          </div>

          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:8px;">
            <strong style="font-size:0.88rem; color:#1e3a8a;">🧭 Indices (colonne ; ligne) :</strong>
            <ul style="margin:0; padding-left:18px; font-size:0.84rem; font-weight:700; color:#334155; display:flex; flex-direction:column; gap:5px;">
              ${pat.clues.map(cl => `<li>${esc(cl)}</li>`).join('')}
            </ul>
            ${pixSt.checked ? `
              <div style="background:${matchCount >= Math.max(1, totalTarget - 2) ? '#dcfce7' : '#fef3c7'}; border:1.8px solid ${matchCount >= Math.max(1, totalTarget - 2) ? '#16a34a' : '#f59e0b'}; border-radius:10px; padding:9px 12px; font-weight:900; font-size:0.88rem; color:#0f172a;">
                ${matchCount === totalTarget ? '🏆 Motif exact ! Bravo !' : `📊 ${matchCount} / ${totalTarget} cases clés bien placées.`}
              </div>` : ''}
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 📉 SIMULATEUR « LECTURE GRAPHIQUE & FONCTIONS / REPÉRAGE » (CH. 16)
   * ======================================================================== */
  const grpSt = {
    xRead: 2,
    fnType: 'lin', // lin: y = 2x ; aff: y = x + 1
    pickedPt: { x: 2, y: 4 }
  };

  function renderGraphReadTab() {
    const isLin = grpSt.fnType === 'lin';
    const evalY = (x) => isLin ? (2 * x) : (x + 1);
    const yTrue = evalY(grpSt.xRead);
    const ptOk = grpSt.pickedPt.x === grpSt.xRead && grpSt.pickedPt.y === yTrue;
    const swapped = grpSt.pickedPt.x === yTrue && grpSt.pickedPt.y === grpSt.xRead && grpSt.pickedPt.x !== grpSt.pickedPt.y;

    const W = 400, H = 260;
    const mx = (x) => 200 + x * 32;
    const my = (y) => 135 - y * 18;

    let grid = '';
    for (let gx = -5; gx <= 5; gx++) {
      const px = mx(gx);
      grid += `<line x1="${px}" y1="15" x2="${px}" y2="${H - 15}" stroke="${gx === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gx === 0 ? 2 : 1}"/>`;
      if (gx !== 0) grid += `<text x="${px}" y="${my(0) + 13}" text-anchor="middle" font-size="9" font-weight="800" fill="#64748b">${gx}</text>`;
    }
    for (let gy = -6; gy <= 6; gy++) {
      const py = my(gy);
      grid += `<line x1="25" y1="${py}" x2="${W - 25}" y2="${py}" stroke="${gy === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gy === 0 ? 2 : 1}"/>`;
      if (gy !== 0 && gy % 2 === 0) grid += `<text x="${mx(0) - 8}" y="${py + 3}" text-anchor="end" font-size="9" font-weight="800" fill="#64748b">${gy}</text>`;
    }

    const x1 = -4, x2 = 4;
    const lineSvg = `<line x1="${mx(x1)}" y1="${my(evalY(x1))}" x2="${mx(x2)}" y2="${my(evalY(x2))}" stroke="#2563eb" stroke-width="2.8"/>`;
    const guideSvg = `
      <line x1="${mx(grpSt.xRead)}" y1="${my(0)}" x2="${mx(grpSt.xRead)}" y2="${my(yTrue)}" stroke="#16a34a" stroke-width="1.8" stroke-dasharray="4,3"/>
      <line x1="${mx(0)}" y1="${my(yTrue)}" x2="${mx(grpSt.xRead)}" y2="${my(yTrue)}" stroke="#16a34a" stroke-width="1.8" stroke-dasharray="4,3"/>`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn ${isLin ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mGrpFn('lin')">📈 Droite f(x) = 2x</button>
          <button type="button" class="btn ${!isLin ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mGrpFn('aff')">📈 Droite g(x) = x + 1</button>
        </div>
        <label style="font-size:0.86rem; font-weight:900; color:#1e3a8a;">
          Abscisse x à lire : <strong>${grpSt.xRead}</strong>
          <input type="range" min="-3" max="3" step="1" value="${grpSt.xRead}" style="vertical-align:middle; margin-left:6px;" oninput="mGrpX(this.value)">
        </label>
      </div>

      <div style="display:grid; grid-template-columns:1.2fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
            ${grid}
            ${lineSvg}
            ${guideSvg}
            <circle cx="${mx(grpSt.pickedPt.x)}" cy="${my(grpSt.pickedPt.y)}" r="6" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:13px; padding:12px;">
            <div style="font-size:0.75rem; font-weight:900; color:#4338ca;">PLACE LE POINT DE LA DROITE POUR x = ${grpSt.xRead}</div>
            <div style="display:flex; gap:8px; align-items:center; margin-top:8px; font-size:0.86rem; font-weight:800;">
              <label>x : <input type="number" min="-4" max="4" value="${grpSt.pickedPt.x}" style="width:52px;" onchange="mGrpPt('x',this.value)"></label>
              <label>y : <input type="number" min="-6" max="6" value="${grpSt.pickedPt.y}" style="width:52px;" onchange="mGrpPt('y',this.value)"></label>
            </div>
            <div style="margin-top:8px; font-size:0.84rem; font-weight:800; color:${ptOk ? '#15803d' : (swapped ? '#b91c1c' : '#334155')};">
              ${ptOk ? `✅ Bravo ! Point (${grpSt.xRead} ; ${yTrue}) exact : l’image de ${grpSt.xRead} est ${yTrue}.` : (swapped ? `⚠️ Piège classique : tu as inversé abscisse (x) et ordonnée (y) ! Le point est (${grpSt.xRead} ; ${yTrue}).` : `💡 Lis x sur l’axe horizontal, monte/descends jusqu’à la droite bleue, puis lis y sur l’axe vertical.`)}
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🧠 RITUEL TBI « PIÈGE OU ASTUCE ? » (12 SITUATIONS 4e)
   * ======================================================================== */
  const PIEGE_ASTUCE_4E = [
    { cat: '🍍 Fractions', expr: '2/7 + 3/7 + 5/7', isAstuce: true, exp: 'Astuce : mêmes dénominateurs ! (2 + 3 + 5)/7 = 10/7.' },
    { cat: '🍍 Fractions', expr: '1/2 + 1/3 → « Je fais (1+1)/(2+3) = 2/5 »', isAstuce: false, exp: 'Piège ! On n’additionne jamais les dénominateurs : 3/6 + 2/6 = 5/6.' },
    { cat: '± Relatifs', expr: '(−25) × 4 × (−3)', isAstuce: true, exp: 'Astuce : (−25) × 4 = −100, puis (−100) × (−3) = +300 !' },
    { cat: '± Relatifs', expr: '−3 − 5 → « Moins par moins fait plus : +8 »', isAstuce: false, exp: 'Piège ! La règle des signes du produit ne s’applique pas à −3 − 5 = −8 (ascenseur).' },
    { cat: '🛍️ Pourcentages', expr: 'Calculer 10 % de 65 € en faisant 65 ÷ 10', isAstuce: true, exp: 'Astuce : prendre 10 %, c’est diviser par 10 → 6,50 €.' },
    { cat: '🛍️ Pourcentages', expr: 'Baisse de 20 % puis baisse de 10 % = baisse de 30 %', isAstuce: false, exp: 'Piège ! 0,80 × 0,90 = 0,72 → baisse réelle de 28 %.' },
    { cat: '🌋 Puissances', expr: '10⁴ × 10² → additionner les exposants : 10⁶', isAstuce: true, exp: 'Astuce : 10⁴ × 10² = 10⁴⁺² = 10⁶.' },
    { cat: '🌋 Puissances', expr: '2³ → « 2 × 3 = 6 »', isAstuce: false, exp: 'Piège ! 2³ = 2 × 2 × 2 = 8.' },
    { cat: '⚖️ Calcul Littéral', expr: '7x + 4x → regrouper : 11x', isAstuce: true, exp: 'Astuce : 7 + 4 = 11 → 11x.' },
    { cat: '⚖️ Calcul Littéral', expr: '3x + 5x → « 8x² »', isAstuce: false, exp: 'Piège ! 3x + 5x = 8x (la puissance x² apparaît pour un produit).' },
    { cat: '⏱️ Durées', expr: '1 h 30 min = 1,5 h dans v = d ÷ t', isAstuce: true, exp: 'Astuce : 30 min = 0,5 h → 1,5 h.' },
    { cat: '⏱️ Durées', expr: '1 h 45 min = 1,45 h', isAstuce: false, exp: 'Piège ! 45 min = 0,75 h → 1,75 h.' }
  ];
  const paSt = { idx: 0, revealed: false };

  function openPiegeAstuceModal() {
    paSt.revealed = false;
    let ov = document.getElementById('piegeAstuceOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'piegeAstuceOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:386; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closePiegeAstuceModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderPiegeAstuceModal();
  }

  function closePiegeAstuceModal() {
    const ov = document.getElementById('piegeAstuceOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderPiegeAstuceModal() {
    const ov = document.getElementById('piegeAstuceOverlay');
    if (!ov || ov.style.display === 'none') return;
    const it = PIEGE_ASTUCE_4E[paSt.idx];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:820px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🧠 Rituel « Piège ou Astuce ? » (${paSt.idx + 1} / ${PIEGE_ASTUCE_4E.length})</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="paNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="paNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="paRand()">🎲</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closePiegeAstuceModal()">✕</button>
          </div>
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(it.cat)}</span>
        <div style="font-size:clamp(1.2rem, 2.5vw, 1.65rem); font-weight:900; text-align:center; background:#0f172a; color:#ffffff; border-radius:16px; padding:22px;">
          ${esc(it.expr)}
        </div>

        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          <button type="button" class="btn btn-success" style="padding:9px 20px; font-size:0.96rem;" onclick="paReveal()">✨ C’est une ASTUCE !</button>
          <button type="button" class="btn btn-secondary" style="border-color:#dc2626; color:#991b1b; font-weight:900; padding:9px 20px; font-size:0.96rem;" onclick="paReveal()">⚠️ C’est un PIÈGE !</button>
        </div>

        ${paSt.revealed ? `
          <div style="background:${it.isAstuce ? '#dcfce7' : '#fee2e2'}; border:2px solid ${it.isAstuce ? '#16a34a' : '#dc2626'}; border-radius:13px; padding:12px 16px; font-weight:900; color:${it.isAstuce ? '#14532d' : '#991b1b'};">
            ${it.isAstuce ? '✨ ASTUCE VALIDÉE : ' : '⚠️ PIÈGE DÉTECTÉ : '}${esc(it.exp)}
          </div>` : ''}
      </div>`;
  }

  /* ========================================================================
   * 4. 📝 GÉNÉRATEUR « FICHE COURTE 15 MIN (2/A4 PDF) »
   * ======================================================================== */
  const f15St = { chId: '' };

  function openShort15Modal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'pythagore');
    f15St.chId = chId || f15St.chId || fallback;

    let ov = document.getElementById('short15Overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'short15Overlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:387; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeShort15Modal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderShort15Modal();
  }

  function closeShort15Modal() {
    const ov = document.getElementById('short15Overlay');
    if (ov) ov.style.display = 'none';
  }

  function renderShort15Modal() {
    const ov = document.getElementById('short15Overlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:640px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📝 Fiche Courte 15 min (2 exemplaires / A4 PDF)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeShort15Modal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="f15SetCh(this.value)">
            ${chapters.map(c => `<option value="${esc(c.id)}" ${f15St.chId === c.id ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
        </label>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
          💡 Imprime <strong>2 fiches identiques de 3 questions (15 min) sur une seule page A4</strong> (économie de papier) + <strong>corrigé en page 2</strong>, éditable et copiable vers Docs / Word.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printShort15Pdf()">🖨️ Générer 2 Fiches / A4 (PDF)</button>
        </div>
      </div>`;
  }

  function printShort15Pdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === f15St.chId) || chapters[0];
    if (!ch) return;
    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    const qs = [];
    const seen = new Set();
    let guard = 0;
    while (qs.length < 3 && guard < 50 && gens.length) {
      guard++;
      try {
        const it = gens[Math.floor(Math.random() * gens.length)]();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            qs.push({ q: it.question, a: String(it.answer) });
          }
        }
      } catch (e) {}
    }
    if (!qs.length) return;

    const halfSheet = `
      <div class="half">
        <div class="hhdr"><strong>📝 FLASH 15 MIN — ${esc(ch.tag)} : ${esc(ch.title)}</strong><span>Nom : _________________</span></div>
        <ol style="margin:6px 0; padding-left:18px;">
          ${qs.map(item => `<li style="margin-bottom:7px;">${item.q}<div style="color:#94a3b8; margin-top:3px;">......................................................................................................</div></li>`).join('')}
        </ol>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Flash 15 min — ${esc(ch.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 9mm; font-size: 9.4pt; }
        .half { border: 1.8px dashed #334155; border-radius: 10px; padding: 10px 13px; min-height: 132mm; margin-bottom: 6mm; }
        .hhdr { display: flex; justify-content: space-between; border-bottom: 1.5px solid #1e3a8a; padding-bottom: 4px; color: #1e3a8a; font-size: 9pt; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      ${halfSheet}${halfSheet}
      <div class="page-break">
        <h2 style="color:#1e3a8a;">✅ Corrigé — Flash 15 min (${esc(ch.tag)} : ${esc(ch.title)})</h2>
        <ol>${qs.map(item => `<li>${esc(stripHtml(item.q))} → <strong style="color:#15803d;">${item.a}</strong></li>`).join('')}</ol>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'graphread', label: '📉 Lecture Graphique', render: renderGraphReadTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_pixart',  cat: '🎨 Atelier', icon: '🎨', label: 'Pixel Art & Motifs Géométriques (Ch. 12 & 19 + PDF)', kw: 'pixel art grille coloriage coordonnees motif pdf', run: openPixelArtModal });
    window.registerCmdTool({ id: 'tool_grpread', cat: '🧱 Manip',   icon: '📉', label: 'Lecture Graphique & Repérage (Ch. 16)', kw: 'graphique repere abscisse ordonnee image droite', run: () => window.openManipLab && window.openManipLab('graphread') });
    window.registerCmdTool({ id: 'tool_piege',   cat: '🧠 Rituel',  icon: '🧠', label: 'Rituel « Piège ou Astuce ? » (12 situations 4e)', kw: 'piege astuce calcul mental methode vitesse', run: openPiegeAstuceModal });
    window.registerCmdTool({ id: 'pdf_short15',  cat: '🖨️ PDF',     icon: '📝', label: 'Fiche Courte 15 min (2 exemplaires / A4 PDF)', kw: 'fiche courte 15 minutes interro flash 2 par page pdf', run: () => openShort15Modal() });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePixelArtModal();
      closePiegeAstuceModal();
      closeShort15Modal();
    }
  });

  // Expose minimal clean API
  window.openPixelArtModal = openPixelArtModal;
  window.closePixelArtModal = closePixelArtModal;
  window.pixSelectPat = (id) => { initPixGrid(id); renderPixelArtModal(); };
  window.pixSetCol = (c) => { pixSt.curColor = c; renderPixelArtModal(); };
  window.pixPaint = (r, c) => { pixSt.cells[r][c] = pixSt.curColor; pixSt.checked = false; renderPixelArtModal(); };
  window.pixClear = () => { initPixGrid(pixSt.patId); renderPixelArtModal(); };
  window.pixCheck = () => { pixSt.checked = true; renderPixelArtModal(); };
  window.printPixelArtPdf = printPixelArtPdf;

  window.mGrpFn = (f) => { grpSt.fnType = f; renderGraphReadTab(); };
  window.mGrpX = (v) => { grpSt.xRead = parseInt(v, 10) || 0; renderGraphReadTab(); };
  window.mGrpPt = (k, v) => { const n = parseInt(v, 10) || 0; if (k === 'x') grpSt.pickedPt.x = n; else grpSt.pickedPt.y = n; renderGraphReadTab(); };

  window.openPiegeAstuceModal = openPiegeAstuceModal;
  window.closePiegeAstuceModal = closePiegeAstuceModal;
  window.paNav = (d) => { paSt.idx = (paSt.idx + d + PIEGE_ASTUCE_4E.length) % PIEGE_ASTUCE_4E.length; paSt.revealed = false; renderPiegeAstuceModal(); };
  window.paRand = () => { paSt.idx = Math.floor(Math.random() * PIEGE_ASTUCE_4E.length); paSt.revealed = false; renderPiegeAstuceModal(); };
  window.paReveal = () => { paSt.revealed = !paSt.revealed; renderPiegeAstuceModal(); };

  window.openShort15Modal = openShort15Modal;
  window.closeShort15Modal = closeShort15Modal;
  window.f15SetCh = (id) => { f15St.chId = id; };
  window.printShort15Pdf = printShort15Pdf;
})();
