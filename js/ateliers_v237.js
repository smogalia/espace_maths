/* ==========================================================================
 * 4 ATELIERS BREVET & DNL — COLLÈGE PAUL HERMANN (v236 + v237)
 * Partagé entre index.html (TBI Prof) et eleves.html (Portail Élèves)
 *   1. 📊 Mini-Tableur interactif Brevet (Formules réelles & Recopie relative)
 *   2. 🖍️ Atelier « Décortiquer un problème » (Données utiles / Outil / Ordre)
 *   3. 🧮 Entraîneur guidé « 15 Missions Calculatrice » (Casio fx-92 / TI)
 *   4. 🇬🇧 Parcours complet « Maths in English (DNL 4e) » (Audio EN/FR + Quiz)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const _ff = (s) => (typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(esc(s)) : esc(s));
  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.36);
    } catch (e) {}
  }

  function creditActivity(exId, actType, actTag, score, total, xp) {
    const pct = total ? Math.round((score / total) * 100) : 100;
    try {
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats(exId, xp, pct);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity(actType, actTag, score, total, pct);
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
  }

  /* ==========================================================================
   * 1. 📊 MINI-TABLEUR INTERACTIF BREVET (FORMULES RÉELLES + POIGNÉE RECOPIE)
   * ========================================================================== */
  const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  const TABLEUR_MISSIONS = [
    {
      id: 'prog',
      title: '1. Programme de calcul : 3x + 5',
      prompt: 'Saisis en <strong>B2</strong> la formule qui calcule <strong>3 × (nombre en B1) + 5</strong>, puis utilise <strong>▶ Recopier →</strong> jusqu’en F2 !',
      targetCell: 'B2',
      recopyDir: 'right',
      checkCells: { B2: 5, C2: 8, D2: 11, E2: 14, F2: 17 },
      hint: 'Une formule commence toujours par =. Ici : =3*B1+5 (ou =B1*3+5).',
      solution: '=3*B1+5',
      grid: {
        A1: 'x', B1: '0', C1: '1', D1: '2', E1: '3', F1: '4',
        A2: '3x + 5'
      }
    },
    {
      id: 'somme',
      title: '2. Facture & fonction SOMME',
      prompt: 'Calcule le <strong>Total</strong> en <strong>F2</strong> avec la fonction <code>=SOMME(B2:E2)</code> (additionne les 4 articles).',
      targetCell: 'F2',
      recopyDir: 'none',
      checkCells: { F2: 46 },
      hint: 'Utilise la plage avec deux-points : =SOMME(B2:E2).',
      solution: '=SOMME(B2:E2)',
      grid: {
        A1: 'Article', B1: 'Cahier', C1: 'Règle', D1: 'Compas', E1: 'Calculatrice', F1: 'TOTAL (€)',
        A2: 'Prix (€)', B2: '4', C2: '3', D2: '11', E2: '28'
      }
    },
    {
      id: 'moyenne',
      title: '3. Moyenne de notes (Brevet)',
      prompt: 'Saisis en <strong>F2</strong> la formule qui calcule la <strong>moyenne</strong> des 4 notes de B2 à E2.',
      targetCell: 'F2',
      recopyDir: 'none',
      checkCells: { F2: 14 },
      hint: 'Tape =MOYENNE(B2:E2) (ou =(B2+C2+D2+E2)/4).',
      solution: '=MOYENNE(B2:E2)',
      grid: {
        A1: 'Évaluation', B1: 'DS 1', C1: 'DS 2', D1: 'DM', E1: 'Oral', F1: 'Moyenne',
        A2: 'Note /20', B2: '12', C2: '15', D2: '13', E2: '16'
      }
    },
    {
      id: 'soldes',
      title: '4. Soldes −20 % (Coeff. × 0,8)',
      prompt: 'En <strong>B2</strong>, écris la formule du <strong>prix soldé (−20 %)</strong> à partir du prix B1, puis clique sur <strong>▶ Recopier →</strong> !',
      targetCell: 'B2',
      recopyDir: 'right',
      checkCells: { B2: 16, C2: 40, D2: 64, E2: 80 },
      hint: 'Baisser de 20 %, c’est multiplier par 0,8 : =B1*0.8 (ou =B1-B1*0.2).',
      solution: '=B1*0.8',
      grid: {
        A1: 'Prix initial (€)', B1: '20', C1: '50', D1: '80', E1: '100',
        A2: 'Prix soldé (−20 %)'
      }
    },
    {
      id: 'carres',
      title: '5. Carré d’un nombre (x²)',
      prompt: 'En <strong>B2</strong>, saisis la formule qui calcule le carré de B1 (<code>=B1*B1</code> ou <code>=B1^2</code>), puis recopie vers la droite !',
      targetCell: 'B2',
      recopyDir: 'right',
      checkCells: { B2: 4, C2: 9, D2: 25, E2: 49, F2: 100 },
      hint: 'Tape =B1*B1 (ou =B1^2) puis recopie de B2 jusqu’à F2.',
      solution: '=B1*B1',
      grid: {
        A1: 'x', B1: '2', C1: '3', D1: '5', E1: '7', F1: '10',
        A2: 'x²'
      }
    },
    {
      id: 'eq_essais',
      title: '6. Résoudre 5x − 3 = 2x + 9 au tableur',
      prompt: 'Écris en <strong>B2</strong> la formule <code>=5*B1-3</code> et en <strong>B3</strong> la formule <code>=2*B1+9</code>, recopie vers la droite et repère la colonne où les 2 lignes sont égales !',
      targetCell: 'B2',
      recopyDir: 'right',
      checkCells: { B2: 7, C2: 12, D2: 17, E2: 22, B3: 13, C3: 15, D3: 17, E3: 19 },
      hint: 'En B2 : =5*B1-3 puis recopie ; en B3 : =2*B1+9 puis recopie. L’égalité apparaît pour x = 4 (colonne D : 17 = 17) !',
      solution: 'B2: =5*B1-3 | B3: =2*B1+9',
      grid: {
        A1: 'x', B1: '2', C1: '3', D1: '4', E1: '5',
        A2: '5x − 3',
        A3: '2x + 9'
      }
    },
    {
      id: 'vitesse',
      title: '7. Distance d = v × t (Référence fixe $B$1)',
      prompt: 'La vitesse est en <strong>B1</strong> (90 km/h). En <strong>B3</strong>, calcule la distance <code>=$B$1*B2</code> (avec $ pour bloquer B1 !) puis recopie vers la droite !',
      targetCell: 'B3',
      recopyDir: 'right',
      checkCells: { B3: 45, C3: 90, D3: 180, E3: 270 },
      hint: 'Le symbole $ fige B1 lors de la recopie : =$B$1*B2.',
      solution: '=$B$1*B2',
      grid: {
        A1: 'Vitesse (km/h)', B1: '90',
        A2: 'Durée t (h)', B2: '0.5', C2: '1', D2: '2', E2: '3',
        A3: 'Distance (km)'
      }
    },
    {
      id: 'libre',
      title: '8. Mode Libre (Bac à sable Tableur)',
      prompt: 'Teste librement tes propres formules : <code>=SOMME(B1:E1)</code>, <code>=MOYENNE(...)</code>, <code>=MAX(...)</code>, <code>=MIN(...)</code>, <code>=2*B1+1</code> et la poignée de recopie !',
      targetCell: 'B2',
      recopyDir: 'right',
      checkCells: null,
      hint: 'Clique sur n’importe quelle cellule, tape une formule commençant par = et valide.',
      solution: '=SOMME(B1:E1)',
      grid: {
        A1: 'Données', B1: '10', C1: '20', D1: '30', E1: '40',
        A2: 'Formule'
      }
    }
  ];

  const tabSt = {
    targetId: 'stuTableurWrap',
    missionIdx: 0,
    grid: {},
    selected: 'B2',
    fb: '',
    fbOk: false,
    showHint: false,
    doneMap: {}
  };

  function _tabLoadMission(idx) {
    tabSt.missionIdx = Math.max(0, Math.min(TABLEUR_MISSIONS.length - 1, idx));
    const m = TABLEUR_MISSIONS[tabSt.missionIdx];
    tabSt.grid = { ...(m.grid || {}) };
    tabSt.selected = m.targetCell || 'B2';
    tabSt.fb = '';
    tabSt.fbOk = false;
    tabSt.showHint = false;
  }
  _tabLoadMission(0);

  function _parseCellRef(ref) {
    const m = String(ref || '').toUpperCase().match(/^(\$?)([A-G])(\$?)(\d+)$/);
    if (!m) return null;
    return { absCol: m[1] === '$', col: COLS.indexOf(m[2]), absRow: m[3] === '$', row: parseInt(m[4], 10) };
  }

  function _shiftFormula(formula, dCol, dRow) {
    if (!String(formula || '').startsWith('=')) return formula;
    return String(formula).replace(/(\$?)([A-G])(\$?)(\d+)/gi, (full, aC, colL, aR, rowS) => {
      const ci = COLS.indexOf(colL.toUpperCase());
      const ri = parseInt(rowS, 10);
      const nc = aC === '$' ? ci : ci + dCol;
      const nr = aR === '$' ? ri : ri + dRow;
      if (nc < 0 || nc >= COLS.length || nr < 1 || nr > 6) return full;
      return `${aC}${COLS[nc]}${aR}${nr}`;
    });
  }

  function _evalCell(cellId, grid, depth) {
    if (depth > 8) return '#BOUCLE';
    const raw = grid[cellId];
    if (raw === undefined || raw === null || String(raw).trim() === '') return '';
    const str = String(raw).trim();
    if (!str.startsWith('=')) {
      const num = parseFloat(str.replace(',', '.'));
      return (!isNaN(num) && /^-?\d+(?:[.,]\d+)?$/.test(str)) ? num : str;
    }

    let expr = str.slice(1).trim().replace(/,/g, '.');
    // Fonctions SOMME / MOYENNE / MAX / MIN sur plage A1:E1
    const expandRange = (r1, r2) => {
      const p1 = _parseCellRef(r1), p2 = _parseCellRef(r2);
      if (!p1 || !p2) return [];
      const vals = [];
      for (let c = Math.min(p1.col, p2.col); c <= Math.max(p1.col, p2.col); c++) {
        for (let r = Math.min(p1.row, p2.row); r <= Math.max(p1.row, p2.row); r++) {
          const v = _evalCell(`${COLS[c]}${r}`, grid, depth + 1);
          if (typeof v === 'number' && !isNaN(v)) vals.push(v);
        }
      }
      return vals;
    };

    expr = expr.replace(/\b(SOMME|SUM|MOYENNE|AVERAGE|MAX|MIN)\s*\(\s*(\$?[A-G]\$?\d+)\s*:\s*(\$?[A-G]\$?\d+)\s*\)/gi, (_, fn, a, b) => {
      const vals = expandRange(a, b);
      if (!vals.length) return '0';
      const u = fn.toUpperCase();
      if (u === 'SOMME' || u === 'SUM') return String(vals.reduce((s, v) => s + v, 0));
      if (u === 'MOYENNE' || u === 'AVERAGE') return String(vals.reduce((s, v) => s + v, 0) / vals.length);
      if (u === 'MAX') return String(Math.max(...vals));
      if (u === 'MIN') return String(Math.min(...vals));
      return '0';
    });

    // Remplacer références de cellules individuelles
    expr = expr.replace(/\$?([A-G])\$?(\d+)/gi, (_, colL, rowS) => {
      const v = _evalCell(`${colL.toUpperCase()}${rowS}`, grid, depth + 1);
      return (typeof v === 'number' && !isNaN(v)) ? `(${v})` : '0';
    });

    // Convertir ^ en ** et valider la sécurité stricte (uniquement chiffres, opérateurs, parenthèses)
    expr = expr.replace(/\^/g, '**').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    if (!/^[0-9.+\-*/()\s]+$/.test(expr)) return '#ERR';
    try {
      const val = Function(`"use strict"; return (${expr});`)();
      if (typeof val !== 'number' || !isFinite(val)) return '#ERR';
      return Math.round(val * 10000) / 10000;
    } catch (e) {
      return '#ERR';
    }
  }

  function renderTableurUI(targetId) {
    if (targetId) tabSt.targetId = targetId;
    const host = document.getElementById(tabSt.targetId);
    if (!host) return;
    const m = TABLEUR_MISSIONS[tabSt.missionIdx];
    const selRaw = tabSt.grid[tabSt.selected] || '';
    const rowsN = 5;

    host.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <strong style="font-size:1rem; color:#1e1b4b;">📊 Mini-Tableur Interactif (Format Brevet)</strong>
          <select class="auto-select hub-select" style="padding:5px 9px; font-size:0.82rem; font-weight:800;" onchange="window.PH_ATELIERS_237._tabSelect(Number(this.value))">
            ${TABLEUR_MISSIONS.map((it, i) => `<option value="${i}" ${i === tabSt.missionIdx ? 'selected' : ''}>${tabSt.doneMap[it.id] ? '✅ ' : ''}${esc(it.title)}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._tabHint()">💡 Indice</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._tabReset()">↺ Réinitialiser</button>
        </div>
      </div>

      <div style="background:#eef2ff; border:1.5px solid #a5b4fc; border-left:5px solid #4f46e5; border-radius:11px; padding:9px 13px; font-size:0.86rem; color:#1e1b4b; font-weight:700;">
        🎯 <strong>Mission :</strong> ${m.prompt}
      </div>

      ${tabSt.showHint ? `<div style="background:#fffbeb; border:1.5px solid #fcd34d; border-radius:10px; padding:8px 12px; font-size:0.82rem; font-weight:700; color:#78350f;">💡 ${esc(m.hint)}</div>` : ''}

      <!-- Barre de formule Excel / Calc -->
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; background:#f1f5f9; border:1.5px solid #cbd5e1; border-radius:11px; padding:7px 10px;">
        <span style="min-width:44px; text-align:center; background:#1e3a8a; color:#ffffff; font-family:monospace; font-weight:900; padding:5px 8px; border-radius:8px; font-size:0.88rem;">${esc(tabSt.selected)}</span>
        <span style="font-family:serif; font-style:italic; font-weight:900; color:#475569; font-size:1.05rem;">fx</span>
        <input type="text" id="phTabFormulaIn" value="${esc(selRaw)}" placeholder="Tape une valeur ou une formule (=B1*3+5, =SOMME(B2:E2)…)" style="flex:1; min-width:190px; padding:6px 10px; border:1.8px solid #6366f1; border-radius:8px; font-family:monospace; font-size:0.94rem; font-weight:800; background:#ffffff; color:#0f172a;" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_ATELIERS_237._tabApply(); }">
        <button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.8rem;" onclick="window.PH_ATELIERS_237._tabApply()">✓ Valider</button>
        <button type="button" class="btn btn-success" style="padding:6px 11px; font-size:0.78rem;" title="Étendre la formule vers la droite (poignée de recopie)" onclick="window.PH_ATELIERS_237._tabRecopy('right')">▶ Recopier →</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.78rem;" title="Étendre la formule vers le bas" onclick="window.PH_ATELIERS_237._tabRecopy('down')">▼ Recopier ↓</button>
      </div>

      <!-- Boutons rapides de formules -->
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${['=', 'SOMME(', 'MOYENNE(', ':', '*', '/', '+', '-', '^2', '$'].map(tok => `
          <button type="button" onclick="window.PH_ATELIERS_237._tabInsert('${tok}')" style="padding:3px 9px; border-radius:7px; border:1.3px solid #cbd5e1; background:#ffffff; color:#1e3a8a; font-family:monospace; font-weight:900; font-size:0.8rem; cursor:pointer;">${tok}</button>`).join('')}
      </div>

      <!-- Grille Tableur A..G × 1..5 -->
      <div style="overflow-x:auto; border:1.8px solid #94a3b8; border-radius:11px; background:#ffffff;">
        <table style="width:100%; border-collapse:collapse; font-size:0.84rem; table-layout:fixed; min-width:560px;">
          <thead>
            <tr style="background:#e2e8f0; color:#334155;">
              <th style="width:34px; border:1px solid #cbd5e1; padding:5px;"></th>
              ${COLS.map(c => `<th style="border:1px solid #cbd5e1; padding:5px; font-weight:900; text-align:center;">${c}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${Array.from({ length: rowsN }, (_, rIdx) => {
              const r = rIdx + 1;
              return `<tr>
                <td style="background:#e2e8f0; color:#334155; font-weight:900; text-align:center; border:1px solid #cbd5e1; padding:5px;">${r}</td>
                ${COLS.map(c => {
                  const id = `${c}${r}`;
                  const isSel = tabSt.selected === id;
                  const raw = tabSt.grid[id] || '';
                  const isFormula = String(raw).startsWith('=');
                  const val = _evalCell(id, tabSt.grid, 0);
                  const disp = typeof val === 'number' ? String(val).replace('.', ',') : String(val);
                  const isTarget = m.checkCells && m.checkCells[id] !== undefined;
                  const cellBg = isSel ? '#dbeafe' : (isFormula ? '#f0fdf4' : (c === 'A' || r === 1 ? '#f8fafc' : '#ffffff'));
                  return `<td onclick="window.PH_ATELIERS_237._tabPickCell('${id}')" title="${isFormula ? `Formule : ${esc(raw)}` : id}" style="border:${isSel ? '2.5px solid #2563eb' : (isTarget ? '1.5px dashed #6366f1' : '1px solid #cbd5e1')}; background:${cellBg}; padding:6px 7px; text-align:${typeof val === 'number' ? 'right' : 'left'}; font-weight:${isFormula || c === 'A' || r === 1 ? '900' : '700'}; color:${val === '#ERR' || val === '#BOUCLE' ? '#dc2626' : (isFormula ? '#15803d' : '#0f172a')}; cursor:pointer; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(disp)}</td>`;
                }).join('')}
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="font-size:0.78rem; font-weight:700; color:#475569;">
          ${String(selRaw).startsWith('=') ? `🔎 Formule en <strong>${tabSt.selected}</strong> : <code>${esc(selRaw)}</code>` : `Cellule sélectionnée : <strong>${tabSt.selected}</strong> (clique sur une cellule pour l’éditer)`}
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          ${m.checkCells ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_ATELIERS_237._tabCheck()">✅ Vérifier la mission</button>` : ''}
          <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="window.PH_ATELIERS_237._tabShowSol()">👁️ Voir la formule</button>
        </div>
      </div>

      ${tabSt.fb ? `<div style="padding:9px 13px; border-radius:11px; font-size:0.86rem; font-weight:900; background:${tabSt.fbOk ? '#dcfce7' : '#fef2f2'}; color:${tabSt.fbOk ? '#14532d' : '#991b1b'}; border:1.8px solid ${tabSt.fbOk ? '#16a34a' : '#f87171'};">${esc(tabSt.fb)}</div>` : ''}`;
  }

  /* ==========================================================================
   * 2. 🖍️ ATELIER « DÉCORTIQUER UN PROBLÈME » (12 PROBLÈMES • 3 ÉTAPES GUIDÉES)
   * ========================================================================== */
  const DEC_PROBLEMS = [
    {
      id: 'dec1', ch: 'Ch. 2 • Pythagore',
      enonce: 'Pour consolider un portail de <strong>24 kg</strong>, un bricoleur fixe une barre en diagonale sur un cadre rectangulaire de <strong>1,2 m de haut</strong> et <strong>1,6 m de large</strong>. Quelle longueur de barre doit-il acheter ?',
      chips: [
        { txt: '24 kg (poids du portail)', useful: false },
        { txt: 'Cadre rectangulaire (angle droit)', useful: true },
        { txt: 'Hauteur = 1,2 m', useful: true },
        { txt: 'Largeur = 1,6 m', useful: true }
      ],
      tools: ['Théorème de Pythagore', 'Proportionnalité', 'Médiane statistique', 'Volume (÷ 3)'],
      correctTool: 0,
      orders: ['Environ 0,4 m', 'Entre 1,8 m et 2,2 m', 'Plus de 5 m'],
      correctOrder: 1,
      solution: 'Diagonale² = 1,2² + 1,6² = 1,44 + 2,56 = 4 → Diagonale = √4 = <strong>2 m</strong> (le poids 24 kg est une donnée piège inutile !).'
    },
    {
      id: 'dec2', ch: 'Ch. 1 • Proportionnalité',
      enonce: 'Dans une boulangerie ouverte à <strong>6 h 30</strong>, <strong>5 croissants coûtent 6 €</strong>. Combien coûtent <strong>12 croissants</strong> identiques ?',
      chips: [
        { txt: 'Ouverte à 6 h 30', useful: false },
        { txt: '5 croissants = 6 €', useful: true },
        { txt: 'On veut 12 croissants', useful: true }
      ],
      tools: ['Théorème de Thalès', 'Proportionnalité / Produit en croix', 'Puissances de 10', 'Cosinus'],
      correctTool: 1,
      orders: ['Environ 7 €', 'Entre 13 € et 16 €', 'Plus de 30 €'],
      correctOrder: 1,
      solution: '1 croissant coûte 6 ÷ 5 = 1,20 €, donc 12 croissants coûtent 12 × 1,20 = <strong>14,40 €</strong>.'
    },
    {
      id: 'dec3', ch: 'Ch. 1 • Pourcentages',
      enonce: 'Une paire de baskets pointure <strong>41</strong> affichée à <strong>80 €</strong> bénéficie d’une <strong>réduction de 25 %</strong>. Quel est son nouveau prix ?',
      chips: [
        { txt: 'Pointure 41', useful: false },
        { txt: 'Prix de départ = 80 €', useful: true },
        { txt: 'Réduction de 25 %', useful: true }
      ],
      tools: ['Pourcentage / Coeff. × 0,75', 'Théorème de Pythagore', 'PGCD', 'Probabilités'],
      correctTool: 0,
      orders: ['Environ 20 €', 'Environ 60 €', 'Environ 100 €'],
      correctOrder: 1,
      solution: '25 % de 80 € = 20 € de remise → 80 − 20 = <strong>60 €</strong> (ou 80 × 0,75 = 60 €).'
    },
    {
      id: 'dec4', ch: 'Ch. 13 • Vitesse',
      enonce: 'Sur la Route des Tamarins limitée à <strong>110 km/h</strong>, une voiture parcourt <strong>45 km</strong> en <strong>30 minutes</strong>. Quelle est sa vitesse moyenne ?',
      chips: [
        { txt: 'Limitée à 110 km/h', useful: false },
        { txt: 'Distance = 45 km', useful: true },
        { txt: 'Durée = 30 min (= 0,5 h)', useful: true }
      ],
      tools: ['Formule v = d ÷ t', 'Équation du 1er degré', 'Aire d’un disque', 'Symétrie centrale'],
      correctTool: 0,
      orders: ['Environ 22 km/h', 'Environ 90 km/h', 'Plus de 150 km/h'],
      correctOrder: 1,
      solution: 'En 30 min (0,5 h) elle fait 45 km, donc en 1 h elle fait le double : v = 45 ÷ 0,5 = <strong>90 km/h</strong>.'
    },
    {
      id: 'dec5', ch: 'Ch. 14 • Arithmétique / PGCD',
      enonce: 'Un pâtissier de <strong>38 ans</strong> veut répartir <strong>24 macarons</strong> et <strong>18 éclairs</strong> dans le plus grand nombre possible de boîtes identiques sans aucun reste.',
      chips: [
        { txt: 'Âge du pâtissier = 38 ans', useful: false },
        { txt: '24 macarons', useful: true },
        { txt: '18 éclairs', useful: true },
        { txt: 'Plus grand nombre de boîtes sans reste', useful: true }
      ],
      tools: ['PGCD / Diviseurs communs', 'Cosinus', 'Moyenne pondérée', 'Translation'],
      correctTool: 0,
      orders: ['Entre 4 et 8 boîtes', 'Entre 18 et 24 boîtes', '42 boîtes'],
      correctOrder: 0,
      solution: 'PGCD(24 ; 18) = <strong>6 boîtes</strong> contenant chacune 4 macarons et 3 éclairs.'
    },
    {
      id: 'dec6', ch: 'Ch. 10 • Volumes (÷ 3)',
      enonce: 'Un cône de chantier orange de <strong>1,4 kg</strong> a une base d’aire <strong>60 cm²</strong> et une hauteur de <strong>15 cm</strong>. Quel est son volume ?',
      chips: [
        { txt: 'Masse = 1,4 kg', useful: false },
        { txt: 'Solide pointu (cône → ÷ 3)', useful: true },
        { txt: 'Aire de la base = 60 cm²', useful: true },
        { txt: 'Hauteur = 15 cm', useful: true }
      ],
      tools: ['Volume solide pointu (A × h ÷ 3)', 'Périmètre du cercle', 'Théorème de Thalès', 'Étendue'],
      correctTool: 0,
      orders: ['Environ 90 cm³', 'Environ 300 cm³', 'Environ 900 cm³'],
      correctOrder: 1,
      solution: 'V = (60 × 15) ÷ 3 = 900 ÷ 3 = <strong>300 cm³</strong> (attention à ne pas oublier le ÷ 3 !).'
    },
    {
      id: 'dec7', ch: 'Ch. 5 • Équation / Barres',
      enonce: 'Au cinéma (salle n°<strong>4</strong>), <strong>3 places adultes</strong> et un popcorn à <strong>5 €</strong> coûtent <strong>32 €</strong> au total. Quel est le prix d’une place ?',
      chips: [
        { txt: 'Salle n°4', useful: false },
        { txt: '3 places identiques (3x)', useful: true },
        { txt: 'Popcorn = +5 €', useful: true },
        { txt: 'Total = 32 €', useful: true }
      ],
      tools: ['Équation (3x + 5 = 32) / Barres', 'Pythagore', 'Probabilité', 'Rotation'],
      correctTool: 0,
      orders: ['Environ 5 €', 'Entre 8 € et 11 €', 'Environ 27 €'],
      correctOrder: 1,
      solution: '3x + 5 = 32 → 3x = 27 → x = 27 ÷ 3 = <strong>9 €</strong> la place.'
    },
    {
      id: 'dec8', ch: 'Ch. 7 • Thalès',
      enonce: 'À <strong>14 h</strong>, un bâton vertical de <strong>2 m</strong> projette une ombre de <strong>3 m</strong>. Au même instant, un arbre parallèle au bâton projette une ombre de <strong>15 m</strong>. Quelle est sa hauteur ?',
      chips: [
        { txt: 'Il est 14 h', useful: false },
        { txt: 'Bâton 2 m ↔ ombre 3 m', useful: true },
        { txt: 'Ombre de l’arbre = 15 m', useful: true },
        { txt: 'Rayons parallèles (Thalès)', useful: true }
      ],
      tools: ['Théorème de Thalès / Proportionnalité', 'Médiane', 'Factorisation', 'Nombres premiers'],
      correctTool: 0,
      orders: ['Environ 4 m', 'Entre 9 m et 12 m', 'Environ 25 m'],
      correctOrder: 1,
      solution: 'L’ombre est 5 fois plus grande (15 ÷ 3 = 5), donc l’arbre mesure 2 × 5 = <strong>10 m</strong>.'
    },
    {
      id: 'dec9', ch: 'Ch. 11 • Cosinus',
      enonce: 'Une échelle peinte en <strong>gris</strong> de <strong>5 m</strong> appuyée contre un mur vertical fait un angle de <strong>60°</strong> avec le sol horizontal. À quelle distance du mur est posé son pied ?',
      chips: [
        { txt: 'Couleur grise', useful: false },
        { txt: 'Hypoténuse (échelle) = 5 m', useful: true },
        { txt: 'Angle avec le sol = 60°', useful: true },
        { txt: 'Mur vertical (angle droit)', useful: true }
      ],
      tools: ['Cosinus dans un triangle rectangle', 'Aire d’un triangle', 'Moyenne', 'PGCD'],
      correctTool: 0,
      orders: ['Environ 2,5 m', 'Environ 5 m', 'Environ 8 m'],
      correctOrder: 0,
      solution: 'Distance au mur (adjacent) = 5 × cos(60°) = 5 × 0,5 = <strong>2,5 m</strong> (toujours plus petit que l’hypoténuse 5 m !).'
    },
    {
      id: 'dec10', ch: 'Ch. 9 • Probabilités',
      enonce: 'Dans un sac de <strong>250 g</strong>, il y a <strong>4 billes rouges</strong>, <strong>6 bleues</strong> et <strong>10 vertes</strong>. Quelle est la probabilité de tirer une bille rouge ?',
      chips: [
        { txt: 'Masse du sac = 250 g', useful: false },
        { txt: '4 billes rouges (favorables)', useful: true },
        { txt: 'Total = 4 + 6 + 10 = 20 billes', useful: true }
      ],
      tools: ['Probabilité (favorables ÷ total)', 'Équation', 'Pythagore', 'Puissances'],
      correctTool: 0,
      orders: ['0,2 (soit 20 %)', '0,5 (soit 50 %)', '4 (impossible > 1 !)'],
      correctOrder: 0,
      solution: 'p(Rouge) = 4 / 20 = 1/5 = <strong>0,2</strong> (20 %).'
    },
    {
      id: 'dec11', ch: 'Ch. 19 • Modèle en barres',
      enonce: 'Pour leur sortie prévue un <strong>mardi</strong>, Léa a économisé <strong>3 fois plus</strong> que Tom. Ensemble ils ont <strong>48 €</strong>. Combien a Tom ?',
      chips: [
        { txt: 'Sortie prévue un mardi', useful: false },
        { txt: 'Léa = 3 parts, Tom = 1 part', useful: true },
        { txt: 'Somme totale = 48 €', useful: true }
      ],
      tools: ['Modèle en barres (4 parts égales)', 'Cosinus', 'Volume du cylindre', 'Symétrie axiale'],
      correctTool: 0,
      orders: ['Environ 12 €', 'Environ 16 €', 'Environ 36 €'],
      correctOrder: 0,
      solution: '1 part + 3 parts = 4 parts égales = 48 € → Tom a 48 ÷ 4 = <strong>12 €</strong> (et Léa a 36 €).'
    },
    {
      id: 'dec12', ch: 'Ch. 4 • Fractions de quantité',
      enonce: 'Un réservoir de <strong>3 ans</strong> de capacité <strong>60 L</strong> est rempli aux <strong>3/4</strong>. Combien de litres d’eau contient-il ?',
      chips: [
        { txt: 'Âge du réservoir = 3 ans', useful: false },
        { txt: 'Capacité totale = 60 L', useful: true },
        { txt: 'Fraction remplie = 3/4', useful: true }
      ],
      tools: ['Prendre une fraction d’une quantité (× 3/4)', 'Réciproque de Pythagore', 'Médiane', 'PGCD'],
      correctTool: 0,
      orders: ['Environ 15 L', 'Environ 45 L', 'Environ 80 L'],
      correctOrder: 1,
      solution: '(60 ÷ 4) × 3 = 15 × 3 = <strong>45 L</strong>.'
    }
  ];

  const decSt = {
    targetId: 'stuDecortWrap',
    idx: 0,
    step: 1,       // 1: données | 2: outil | 3: ordre de grandeur | 4: solution
    pickedChips: {},
    step1Err: '',
    pickedTool: null,
    pickedOrder: null,
    doneMap: {}
  };

  function _decLoad(i) {
    decSt.idx = (i + DEC_PROBLEMS.length) % DEC_PROBLEMS.length;
    decSt.step = 1;
    decSt.pickedChips = {};
    decSt.step1Err = '';
    decSt.pickedTool = null;
    decSt.pickedOrder = null;
  }

  function renderDecortiquerUI(targetId) {
    if (targetId) decSt.targetId = targetId;
    const host = document.getElementById(decSt.targetId);
    if (!host) return;
    const p = DEC_PROBLEMS[decSt.idx];
    const doneCnt = Object.keys(decSt.doneMap).length;

    let stepBody = '';
    if (decSt.step === 1) {
      stepBody = `
        <div style="font-size:0.86rem; font-weight:900; color:#4338ca;">🖍️ Étape 1 / 3 — Clique uniquement sur les DONNÉES UTILES (laisse de côté la donnée piège inutile !) :</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${p.chips.map((c, ci) => {
            const on = !!decSt.pickedChips[ci];
            return `<button type="button" onclick="window.PH_ATELIERS_237._decToggleChip(${ci})" style="padding:8px 13px; border-radius:11px; border:2px solid ${on ? '#4f46e5' : '#cbd5e1'}; background:${on ? '#eef2ff' : '#ffffff'}; color:${on ? '#1e1b4b' : '#334155'}; font-size:0.85rem; font-weight:800; cursor:pointer; font-family:inherit;">${on ? '🖍️ ' : '⬜ '}${esc(c.txt)}</button>`;
          }).join('')}
        </div>
        ${decSt.step1Err ? `<div style="background:#fef2f2; border:1.5px solid #f87171; color:#991b1b; border-radius:9px; padding:7px 11px; font-size:0.82rem; font-weight:800;">${esc(decSt.step1Err)}</div>` : ''}
        <div><button type="button" class="btn btn-primary" onclick="window.PH_ATELIERS_237._decCheckStep1()">✓ Valider mes données utiles →</button></div>`;
    } else if (decSt.step === 2) {
      stepBody = `
        <div style="font-size:0.86rem; font-weight:900; color:#4338ca;">🧰 Étape 2 / 3 — Quel outil mathématique vas-tu utiliser pour résoudre ce problème ?</div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:8px;">
          ${p.tools.map((t, ti) => {
            const isWrongPick = decSt.pickedTool === ti && ti !== p.correctTool;
            return `<button type="button" onclick="window.PH_ATELIERS_237._decPickTool(${ti})" style="padding:10px 12px; border-radius:11px; border:2px solid ${isWrongPick ? '#dc2626' : '#cbd5e1'}; background:${isWrongPick ? '#fef2f2' : '#ffffff'}; color:#0f172a; font-size:0.86rem; font-weight:800; cursor:pointer; font-family:inherit; text-align:left;">${isWrongPick ? '❌ ' : '🔧 '}${esc(t)}</button>`;
          }).join('')}
        </div>`;
    } else if (decSt.step === 3) {
      stepBody = `
        <div style="font-size:0.86rem; font-weight:900; color:#4338ca;">📏 Étape 3 / 3 — Avant même de calculer, estime l’ORDRE DE GRANDEUR du résultat (pour éviter les réponses absurdes) :</div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:8px;">
          ${p.orders.map((o, oi) => {
            const isWrongPick = decSt.pickedOrder === oi && oi !== p.correctOrder;
            return `<button type="button" onclick="window.PH_ATELIERS_237._decPickOrder(${oi})" style="padding:11px 12px; border-radius:11px; border:2px solid ${isWrongPick ? '#dc2626' : '#86efac'}; background:${isWrongPick ? '#fef2f2' : '#f0fdf4'}; color:#0f172a; font-size:0.88rem; font-weight:900; cursor:pointer; font-family:inherit;">${isWrongPick ? '❌ ' : '🎯 '}${esc(o)}</button>`;
          }).join('')}
        </div>`;
    } else {
      stepBody = `
        <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:13px; padding:12px 15px; display:flex; flex-direction:column; gap:6px;">
          <strong style="font-size:0.96rem; color:#14532d;">🏆 Problème parfaitement décortiqué (+20 XP) !</strong>
          <div style="font-size:0.86rem; color:#0f172a; line-height:1.45;">✅ <strong>Outil :</strong> ${esc(p.tools[p.correctTool])} • <strong>Ordre de grandeur :</strong> ${esc(p.orders[p.correctOrder])}</div>
          <div style="font-size:0.88rem; color:#14532d; line-height:1.45; background:#ffffff; border-radius:9px; padding:8px 11px;">💡 <strong>Résolution :</strong> ${typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(p.solution) : p.solution}</div>
          ${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(p.enonce, p.solution, '', p.ch || '', { compact: true }) : ''}
          <div style="display:flex; justify-content:flex-end; margin-top:4px;">
            <button type="button" class="btn btn-primary" onclick="window.PH_ATELIERS_237._decNext()">Problème suivant →</button>
          </div>
        </div>`;
    }

    host.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <strong style="font-size:1rem; color:#1e1b4b;">🖍️ Atelier « Décortiquer un problème » (Lecture &amp; Modélisation)</strong>
          <div style="font-size:0.78rem; color:#475569; font-weight:700;">Problème ${decSt.idx + 1} / ${DEC_PROBLEMS.length} (${esc(p.ch)}) • ✅ ${doneCnt} réussi${doneCnt > 1 ? 's' : ''}</div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._decGo(${decSt.idx - 1})">◀</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._decGo(${decSt.idx + 1})">▶</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px;">
        <div style="padding:5px; text-align:center; border-radius:9px; font-size:0.76rem; font-weight:900; background:${decSt.step > 1 ? '#dcfce7' : '#eef2ff'}; color:${decSt.step > 1 ? '#14532d' : '#312e81'}; border:1.5px solid ${decSt.step > 1 ? '#22c55e' : '#6366f1'};">1. 🖍️ Données utiles</div>
        <div style="padding:5px; text-align:center; border-radius:9px; font-size:0.76rem; font-weight:900; background:${decSt.step > 2 ? '#dcfce7' : (decSt.step === 2 ? '#eef2ff' : '#f8fafc')}; color:${decSt.step > 2 ? '#14532d' : (decSt.step === 2 ? '#312e81' : '#64748b')}; border:1.5px solid ${decSt.step > 2 ? '#22c55e' : (decSt.step === 2 ? '#6366f1' : '#cbd5e1')};">2. 🧰 Bon outil</div>
        <div style="padding:5px; text-align:center; border-radius:9px; font-size:0.76rem; font-weight:900; background:${decSt.step > 3 ? '#dcfce7' : (decSt.step === 3 ? '#eef2ff' : '#f8fafc')}; color:${decSt.step > 3 ? '#14532d' : (decSt.step === 3 ? '#312e81' : '#64748b')}; border:1.5px solid ${decSt.step > 3 ? '#22c55e' : (decSt.step === 3 ? '#6366f1' : '#cbd5e1')};">3. 📏 Ordre de grandeur</div>
      </div>

      <div style="background:#fdf8ee; border:1.8px solid #e7d8b9; border-left:5px solid #d97706; border-radius:13px; padding:12px 15px; font-size:0.98rem; font-weight:700; color:#0f172a; line-height:1.5;">
        ${typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(p.enonce) : p.enonce}
      </div>

      <div style="display:flex; flex-direction:column; gap:10px;">${stepBody}</div>`;
  }

  /* ==========================================================================
   * 3. 🧮 ENTRAÎNEUR GUIDÉ « 15 MISSIONS CALCULATRICE » (CASIO fx-92 / TI)
   * ========================================================================== */
  const CALC_MISSIONS_15 = [
    { id: 1,  title: 'Carré d’un négatif (−3)²', task: 'Calcule (−3)² (attention aux parenthèses !).', ans: '9', casio: ['(', '(−)', '3', ')', 'x²', 'EXE'], ti: ['(', '(−)', '3', ')', 'x²', 'entrer'], tip: 'Sans parenthèses, la calculatrice calcule −(3²) = −9 !' },
    { id: 2,  title: 'Fraction irréductible', task: 'Simplifie 42/56 à la calculatrice.', ans: '3/4', alts: ['0,75', '0.75'], casio: ['4', '2', 'a/b', '5', '6', 'EXE'], ti: ['4', '2', 'n/d', '5', '6', 'entrer'], tip: 'La touche fraction simplifie automatiquement !' },
    { id: 3,  title: 'Addition de fractions', task: 'Calcule 2/3 + 5/6 sous forme de fraction.', ans: '3/2', alts: ['1,5', '1.5'], casio: ['2', 'a/b', '3', '▶', '+', '5', 'a/b', '6', 'EXE'], ti: ['2', 'n/d', '3', '▶', '+', '5', 'n/d', '6', 'entrer'], tip: 'N’oublie pas la flèche droite ▶ pour sortir du dénominateur !' },
    { id: 4,  title: 'Racine carrée exacte', task: 'Calcule √169 (Pythagore).', ans: '13', casio: ['Seconde', 'x² (√)', '1', '6', '9', 'EXE'], ti: ['2nde', 'x² (√)', '1', '6', '9', 'entrer'], tip: 'La racine carrée √ est au-dessus de x².' },
    { id: 5,  title: 'Arrondi d’une racine (0,1)', task: 'Calcule √50 arrondi au dixième près.', ans: '7,1', alts: ['7.1'], casio: ['Seconde', '√', '5', '0', 'EXE', 'S⇔D'], ti: ['2nde', '√', '5', '0', 'entrer', '◄►'], tip: 'Utilise la touche S⇔D (Casio) ou ◄► (TI) pour passer en décimal !' },
    { id: 6,  title: 'Puissance de 10 négative', task: 'Calcule 3,5 × 10⁻² en écriture décimale.', ans: '0,035', alts: ['0.035'], casio: ['3', '.', '5', '×10ˣ', '(−)', '2', 'EXE'], ti: ['3', '.', '5', '×10ⁿ', '(−)', '2', 'entrer'], tip: 'Utilise le petit signe (−) et non le moins de soustraction !' },
    { id: 7,  title: 'Puissance quelconque 2⁸', task: 'Calcule 2⁸.', ans: '256', casio: ['2', 'x■', '8', 'EXE'], ti: ['2', '^', '8', 'entrer'], tip: 'Touche puissance x■ (Casio) ou ^ (TI).' },
    { id: 8,  title: 'Cosinus d’un angle (Degrés)', task: 'Calcule 10 × cos(60°) (vérifie le mode D = Degrés !).', ans: '5', casio: ['1', '0', '×', 'cos', '6', '0', ')', 'EXE'], ti: ['1', '0', '×', 'cos', '6', '0', ')', 'entrer'], tip: 'Le petit symbole D (ou DEG) doit être affiché en haut de l’écran.' },
    { id: 9,  title: 'Trouver un angle avec Arccos', task: 'Si cos(â) = 0,5, trouve la mesure de l’angle â en degrés.', ans: '60', alts: ['60°'], casio: ['Seconde', 'cos (Arccos)', '0', '.', '5', ')', 'EXE'], ti: ['2nde', 'cos (arccos)', '0', '.', '5', ')', 'entrer'], tip: 'Pour trouver un ANGLE, c’est toujours Seconde/2nde + cos (Arccos) !' },
    { id: 10, title: 'Aire d’un disque avec π', task: 'Calcule π × 4² arrondi à l’unité près.', ans: '50', casio: ['Seconde', '×10ˣ (π)', '×', '4', 'x²', 'EXE', 'S⇔D'], ti: ['π', '×', '4', 'x²', 'entrer', '◄►'], tip: 'Utilise la vraie touche π (pas 3,14) puis S⇔D / ◄►.' },
    { id: 11, title: 'Volume d’une pyramide (÷ 3)', task: 'Calcule (9 × 6 × 10) ÷ 3.', ans: '180', casio: ['(', '9', '×', '6', '×', '1', '0', ')', '÷', '3', 'EXE'], ti: ['(', '9', '×', '6', '×', '1', '0', ')', '÷', '3', 'entrer'], tip: 'Sur une fraction, le numérateur est automatiquement groupé.' },
    { id: 12, title: 'Division euclidienne (Reste)', task: 'Quel est le RESTE de la division euclidienne de 47 par 5 ?', ans: '2', casio: ['4', '7', '├ (÷R)', '5', 'EXE'], ti: ['4', '7', '├', '5', 'entrer'], tip: 'La touche division euclidienne ├ affiche Q = 9 et R = 2.' },
    { id: 13, title: 'Décomposition en facteurs premiers', task: 'Décompose 60 en facteurs premiers (donne le plus grand facteur premier).', ans: '5', casio: ['6', '0', 'EXE', 'Seconde', 'Décomp'], ti: ['6', '0', 'entrer', '2nde', 'Décomp'], tip: '60 = 2² × 3 × 5 : le plus grand facteur premier est 5 !' },
    { id: 14, title: 'PGCD de deux entiers', task: 'Calcule PGCD(48 ; 72).', ans: '24', casio: ['OPTN / CATALOG', 'PGCD(', '4', '8', ';', '7', '2', ')', 'EXE'], ti: ['2nde', 'math', 'PGCD(', '4', '8', ';', '7', '2', ')', 'entrer'], tip: 'Sur Casio/TI, le séparateur entre les deux nombres est le point-virgule « ; ».' },
    { id: 15, title: 'Priorité & Fraction complexe', task: 'Calcule (18 + 6) / (10 − 4) à la calculatrice.', ans: '4', casio: ['a/b', '1', '8', '+', '6', '▼', '1', '0', '−', '4', 'EXE'], ti: ['n/d', '1', '8', '+', '6', '▼', '1', '0', '−', '4', 'entrer'], tip: 'Avec la touche fraction a/b ou n/d, impossible de se tromper de parenthèses !' }
  ];

  const cmSt = {
    targetId: 'stuCalcMissionsWrap',
    idx: 0,
    brand: 'casio', // 'casio' | 'ti'
    stepShown: 0,
    val: '',
    fb: '',
    fbOk: false,
    doneMap: {}
  };

  function renderCalcMissionsUI(targetId) {
    if (targetId) cmSt.targetId = targetId;
    const host = document.getElementById(cmSt.targetId);
    if (!host) return;
    const m = CALC_MISSIONS_15[cmSt.idx];
    const seq = cmSt.brand === 'ti' ? m.ti : m.casio;
    const doneCnt = Object.keys(cmSt.doneMap).length;

    host.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <strong style="font-size:1rem; color:#1e1b4b;">🧮 Entraîneur Guidé — 15 Missions Calculatrice Collège</strong>
          <div style="font-size:0.78rem; color:#475569; font-weight:700;">Mission ${cmSt.idx + 1} / ${CALC_MISSIONS_15.length} • ✅ ${doneCnt} validée${doneCnt > 1 ? 's' : ''}</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn ${cmSt.brand === 'casio' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._cmBrand('casio')">Casio fx-92</button>
          <button type="button" class="btn ${cmSt.brand === 'ti' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._cmBrand('ti')">TI-Collège Plus</button>
          <button type="button" class="btn btn-success" style="padding:5px 11px; font-size:0.78rem; font-weight:900;" onclick="window.toggleCalc && window.toggleCalc(true)">🧮 Ouvrir la Calculatrice</button>
        </div>
      </div>

      <!-- Pastilles 1..15 -->
      <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center;">
        ${CALC_MISSIONS_15.map((it, i) => {
          const on = i === cmSt.idx, ok = !!cmSt.doneMap[it.id];
          return `<button type="button" onclick="window.PH_ATELIERS_237._cmGo(${i})" style="width:29px; height:29px; border-radius:50%; border:${on ? '2.5px solid #4f46e5' : '1.4px solid #cbd5e1'}; background:${ok ? '#16a34a' : (on ? '#4f46e5' : '#ffffff')}; color:${(ok || on) ? '#ffffff' : '#334155'}; font-weight:900; font-size:0.76rem; cursor:pointer;">${i + 1}</button>`;
        }).join('')}
      </div>

      <div style="background:#eef2ff; border:1.8px solid #a5b4fc; border-left:5px solid #4f46e5; border-radius:13px; padding:12px 15px;">
        <div style="font-size:0.74rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Mission #${m.id} — ${esc(m.title)}</div>
        <div style="font-size:1.05rem; font-weight:900; color:#0f172a; margin-top:3px;">${_ff(m.task)}</div>
      </div>

      <!-- Séquence guidée de touches avec surlignage pas à pas -->
      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 13px; display:flex; flex-direction:column; gap:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <span style="font-size:0.8rem; font-weight:900; color:#334155;">⌨️ Guide des touches (${cmSt.brand === 'ti' ? 'TI-Collège Plus' : 'Casio fx-92'}) :</span>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_ATELIERS_237._cmNextKey()">💡 Touche suivante (${cmSt.stepShown}/${seq.length})</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_ATELIERS_237._cmAllKeys()">👁️ Toute la séquence</button>
          </div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; min-height:36px;">
          ${cmSt.stepShown === 0
            ? '<span style="font-size:0.78rem; color:#64748b; font-weight:700;">Essaie d’abord seul sur ta calculatrice (ou clique sur « 💡 Touche suivante » si tu hésites).</span>'
            : seq.slice(0, cmSt.stepShown).map((k, ki) => {
                const isLast = ki === cmSt.stepShown - 1;
                return `<span style="padding:5px 10px; border-radius:8px; background:${isLast ? '#f59e0b' : '#1e293b'}; color:${isLast ? '#1e1b4b' : '#ffffff'}; font-family:monospace; font-weight:900; font-size:0.84rem; box-shadow:${isLast ? '0 0 0 3px rgba(245,158,11,0.35)' : 'none'};">${esc(k)}</span>${ki < cmSt.stepShown - 1 ? '<span style="color:#94a3b8; font-weight:900;">→</span>' : ''}`;
              }).join('')}
        </div>
      </div>

      <div class="auto-draft-row" style="width:100%;">
        <input type="text" id="phCmInput" class="auto-draft-input" value="${esc(cmSt.val)}" placeholder="Résultat affiché sur ta calculatrice…" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_ATELIERS_237._cmCheck(); }">
        <button type="button" class="btn btn-primary" onclick="window.PH_ATELIERS_237._cmCheck()">✓ Vérifier</button>
        <button type="button" class="btn btn-secondary" onclick="window.PH_ATELIERS_237._cmGo(${(cmSt.idx + 1) % CALC_MISSIONS_15.length})">Suivante →</button>
      </div>

      ${cmSt.fb ? `<div style="padding:9px 13px; border-radius:11px; font-size:0.86rem; font-weight:800; background:${cmSt.fbOk ? '#dcfce7' : '#fef2f2'}; color:${cmSt.fbOk ? '#14532d' : '#991b1b'}; border:1.8px solid ${cmSt.fbOk ? '#16a34a' : '#f87171'};">${esc(cmSt.fb)}</div>` : ''}`;
  }

  /* ==========================================================================
   * 4. 🇬🇧 PARCOURS COMPLET « MATHS IN ENGLISH — DNL 4e » (AUDIO EN/FR + QUIZ)
   * ========================================================================== */
  const DNL_UNITS = [
    {
      id: 'numbers', label: '🔢 Numbers & Fractions',
      vocab: [
        { en: 'Numerator', fr: 'Numérateur', ex: 'In 3/4, the numerator is 3.' },
        { en: 'Denominator', fr: 'Dénominateur', ex: 'Find a common denominator.' },
        { en: 'Reciprocal (Inverse)', fr: 'Inverse', ex: 'The reciprocal of 2/5 is 5/2.' },
        { en: 'Opposite', fr: 'Opposé', ex: 'The opposite of −7 is 7.' },
        { en: 'Prime number', fr: 'Nombre premier', ex: '2, 3, 5, 7, 11 are prime numbers.' },
        { en: 'Highest Common Factor (HCF)', fr: 'PGCD', ex: 'The HCF of 18 and 24 is 6.' }
      ],
      quiz: [
        { q: 'Work out: (−4) × (−5)', ans: '20', hint: 'Negative times negative gives a positive!' },
        { q: 'Simplify the fraction 12/18 to its lowest terms.', ans: '2/3', hint: 'Divide numerator and denominator by 6.' },
        { q: 'What is the reciprocal of 3/7?', ans: '7/3', hint: 'Swap the numerator and denominator.' }
      ]
    },
    {
      id: 'algebra', label: '🔤 Algebra & Equations',
      vocab: [
        { en: 'Expand and simplify', fr: 'Développer et réduire', ex: 'Expand 3(x + 4) = 3x + 12.' },
        { en: 'Factorise', fr: 'Factoriser', ex: 'Factorise 5x + 15 = 5(x + 3).' },
        { en: 'Solve for x', fr: 'Résoudre l’équation (trouver x)', ex: 'Solve 2x + 3 = 11 → x = 4.' },
        { en: 'Term', fr: 'Terme (d’une somme)', ex: 'Collect like terms together.' },
        { en: 'Squared (x²)', fr: 'Au carré', ex: 'Five squared equals twenty-five.' },
        { en: 'Unknown', fr: 'Inconnue', ex: 'x is the unknown in this equation.' }
      ],
      quiz: [
        { q: 'Solve for x: 3x + 4 = 19', ans: '5', hint: 'Subtract 4 from both sides, then divide by 3.' },
        { q: 'Expand: 4(x + 2)', ans: '4x+8', hint: 'Multiply 4 by x and 4 by 2.' },
        { q: 'Collect like terms: 5x + 3 − 2x + 4', ans: '3x+7', hint: 'Group the x terms and the numbers separately.' }
      ]
    },
    {
      id: 'geometry', label: '📐 Geometry (Pythagoras & Trig)',
      vocab: [
        { en: 'Right-angled triangle', fr: 'Triangle rectangle', ex: 'ABC is right-angled at A.' },
        { en: 'Hypotenuse', fr: 'Hypoténuse', ex: 'The longest side opposite the right angle.' },
        { en: 'Adjacent side', fr: 'Côté adjacent', ex: 'cos(angle) = adjacent ÷ hypotenuse.' },
        { en: 'Square root (√)', fr: 'Racine carrée', ex: 'The square root of 81 is 9.' },
        { en: 'Parallel lines', fr: 'Droites parallèles', ex: 'Lines (MN) and (BC) are parallel.' },
        { en: 'Perpendicular', fr: 'Perpendiculaire', ex: 'Two lines meeting at 90 degrees.' }
      ],
      quiz: [
        { q: 'In a right-angled triangle with legs 3 cm and 4 cm, find the hypotenuse.', ans: '5', hint: 'Use Pythagoras: 3² + 4² = 25 → √25.' },
        { q: 'Find the square root of 144.', ans: '12', hint: '12 × 12 = 144.' },
        { q: 'What is the sum of angles in any triangle (in degrees)?', ans: '180', hint: 'Always 180°.' }
      ]
    },
    {
      id: 'powers', label: '🚀 Powers & Standard Form',
      vocab: [
        { en: 'Power / Exponent', fr: 'Puissance / Exposant', ex: 'Ten to the power of five (10⁵).' },
        { en: 'Standard form', fr: 'Écriture scientifique', ex: '4 500 = 4.5 × 10³ in standard form.' },
        { en: 'Cubed (x³)', fr: 'Au cube', ex: 'Two cubed is 8.' },
        { en: 'Ratio', fr: 'Ratio / Rapport', ex: 'Share £40 in the ratio 3 : 5.' },
        { en: 'Percentage decrease', fr: 'Pourcentage de réduction', ex: 'A 10% decrease multiplies by 0.9.' },
        { en: 'Average speed', fr: 'Vitesse moyenne', ex: 'Speed = Distance ÷ Time.' }
      ],
      quiz: [
        { q: 'Work out: 10³ × 10² (write as 10^n)', ans: '10^5', hint: 'Add the exponents: 3 + 2.' },
        { q: 'A car travels 120 km in 2 hours. Work out its average speed (in km/h).', ans: '60', hint: 'Speed = Distance ÷ Time.' },
        { q: 'Decrease 50 by 10%.', ans: '45', hint: '10% of 50 is 5 → 50 − 5.' }
      ]
    },
    {
      id: 'stats', label: '📊 Statistics & Probability',
      vocab: [
        { en: 'Mean', fr: 'Moyenne', ex: 'Add all values and divide by how many there are.' },
        { en: 'Median', fr: 'Médiane', ex: 'The middle value when ordered from smallest to largest.' },
        { en: 'Range', fr: 'Étendue', ex: 'Range = Maximum − Minimum.' },
        { en: 'Probability', fr: 'Probabilité', ex: 'Probability is always between 0 and 1.' },
        { en: 'Fair die', fr: 'Dé équilibré (non truqué)', ex: 'Each face has a probability of 1/6.' },
        { en: 'Outcome', fr: 'Issue (résultat possible)', ex: 'There are 6 equally likely outcomes.' }
      ],
      quiz: [
        { q: 'Find the MEAN of: 8, 12, 16.', ans: '12', hint: '(8 + 12 + 16) ÷ 3.' },
        { q: 'Find the RANGE of: 5, 19, 11, 8.', ans: '14', hint: 'Maximum − Minimum = 19 − 5.' },
        { q: 'Find the MEDIAN of: 14, 7, 10, 18, 12.', ans: '12', hint: 'Order first: 7, 10, [12], 14, 18.' }
      ]
    },
    {
      id: 'space', label: '🧊 Space, Area & Transformations',
      vocab: [
        { en: 'Perimeter', fr: 'Périmètre', ex: 'The total distance around a shape.' },
        { en: 'Area', fr: 'Aire', ex: 'Area of a rectangle = length × width.' },
        { en: 'Volume', fr: 'Volume', ex: 'Pyramid volume = (Base area × height) ÷ 3.' },
        { en: 'Reflection', fr: 'Symétrie axiale', ex: 'Flip a shape across a mirror line.' },
        { en: 'Rotation', fr: 'Rotation', ex: 'Turn a shape around a centre by an angle.' },
        { en: 'Translation', fr: 'Translation', ex: 'Slide a shape without turning it.' }
      ],
      quiz: [
        { q: 'Work out the AREA of a rectangle 7 cm by 4 cm (in cm²).', ans: '28', hint: 'Length × width.' },
        { q: 'Work out the PERIMETER of a square of side 6 cm (in cm).', ans: '24', hint: '4 × side.' },
        { q: 'A half-turn rotation is how many degrees?', ans: '180', hint: 'Half of 360°.' }
      ]
    }
  ];

  const dnl2St = {
    targetId: 'stuDnlWrap',
    unitIdx: 0,
    mode: 'vocab', // 'vocab' | 'match' | 'solve'
    matchQ: null,
    matchFb: '',
    solveIdx: 0,
    solveFb: '',
    solveOk: false,
    score: 0
  };

  function _speakLang(text, lang) {
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = lang || 'en-GB';
      u.rate = lang === 'en-GB' ? 0.92 : 0.96;
      const voices = window.speechSynthesis.getVoices() || [];
      const pref = voices.find(v => v.lang && v.lang.toLowerCase().startsWith((lang || 'en').slice(0, 2)));
      if (pref) u.voice = pref;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function _genDnlMatchQ() {
    const unit = DNL_UNITS[dnl2St.unitIdx] || DNL_UNITS[0];
    const target = unit.vocab[Math.floor(Math.random() * unit.vocab.length)];
    const distractors = DNL_UNITS.flatMap(u => u.vocab).filter(v => v.fr !== target.fr).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [target, ...distractors].sort(() => Math.random() - 0.5);
    dnl2St.matchQ = { target, opts, answered: false };
    dnl2St.matchFb = '';
  }

  function renderDnlV2UI(targetId) {
    if (targetId) dnl2St.targetId = targetId;
    const host = document.getElementById(dnl2St.targetId);
    if (!host) return;
    const u = DNL_UNITS[dnl2St.unitIdx] || DNL_UNITS[0];

    let inner = '';
    if (dnl2St.mode === 'vocab') {
      inner = `
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(225px, 1fr)); gap:9px;">
          ${u.vocab.map(v => `
            <div style="background:#ffffff; border:1.6px solid #cbd5e1; border-left:5px solid #2563eb; border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:4px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <strong style="font-size:0.95rem; color:#1e3a8a;">🇬🇧 ${esc(v.en)}</strong>
                <button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.74rem;" onclick="window.PH_ATELIERS_237._dnlSpeak(${JSON.stringify(v.en)}, 'en-GB')" title="Listen in English">🔊 EN</button>
              </div>
              <div style="font-size:0.86rem; font-weight:800; color:#15803d;">🇫🇷 ${esc(v.fr)}</div>
              <div style="font-size:0.76rem; color:#475569; font-style:italic; margin-top:2px;">“${esc(v.ex)}”</div>
            </div>`).join('')}
        </div>`;
    } else if (dnl2St.mode === 'match') {
      if (!dnl2St.matchQ) _genDnlMatchQ();
      const mq = dnl2St.matchQ;
      inner = `
        <div style="background:#eef2ff; border:1.8px solid #a5b4fc; border-radius:14px; padding:14px; text-align:center; display:flex; flex-direction:column; gap:10px; align-items:center;">
          <div style="font-size:0.78rem; font-weight:900; color:#4338ca; text-transform:uppercase;">What is the French translation of:</div>
          <div style="display:flex; align-items:center; gap:10px;">
            <strong style="font-size:1.45rem; color:#1e1b4b;">🇬🇧 ${esc(mq.target.en)}</strong>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="window.PH_ATELIERS_237._dnlSpeak(${JSON.stringify(mq.target.en)}, 'en-GB')">🔊</button>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:8px; width:100%; max-width:560px;">
            ${mq.opts.map((o, idx) => `<button type="button" class="btn btn-secondary" style="padding:10px; font-weight:800; font-size:0.88rem; background:#ffffff;" onclick="window.PH_ATELIERS_237._dnlMatchPick(${idx})">🇫🇷 ${esc(o.fr)}</button>`).join('')}
          </div>
          ${dnl2St.matchFb ? `<div style="font-weight:900; font-size:0.88rem; color:#0f172a;">${esc(dnl2St.matchFb)}</div>
            <button type="button" class="btn btn-primary" onclick="window.PH_ATELIERS_237._dnlNextMatch()">Next word →</button>` : ''}
        </div>`;
    } else {
      const q = u.quiz[dnl2St.solveIdx % u.quiz.length];
      inner = `
        <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:14px; padding:14px; display:flex; flex-direction:column; gap:10px; align-items:center; text-align:center;">
          <div style="font-size:0.76rem; font-weight:900; color:#2563eb; text-transform:uppercase;">🇬🇧 Solve in English — Question ${(dnl2St.solveIdx % u.quiz.length) + 1} / ${u.quiz.length}</div>
          <div style="display:flex; align-items:center; gap:9px; flex-wrap:wrap; justify-content:center;">
            <strong style="font-size:1.15rem; color:#0f172a;">${_ff(q.q)}</strong>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._dnlSpeak(${JSON.stringify(q.q)}, 'en-GB')">🔊 Listen</button>
          </div>
          <div class="auto-draft-row" style="width:100%; max-width:480px;">
            <input type="text" id="phDnlSolveIn" class="auto-draft-input" placeholder="Your answer…" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_ATELIERS_237._dnlCheckSolve(); }">
            <button type="button" class="btn btn-primary" onclick="window.PH_ATELIERS_237._dnlCheckSolve()">✓ Check</button>
            <button type="button" class="btn btn-secondary" onclick="window.PH_ATELIERS_237._dnlNextSolve()">Next →</button>
          </div>
          <div style="font-size:0.78rem; color:#475569; font-weight:700;">💡 Hint: ${esc(q.hint)}</div>
          ${dnl2St.solveFb ? `<div style="padding:8px 13px; border-radius:10px; font-weight:900; font-size:0.86rem; background:${dnl2St.solveOk ? '#dcfce7' : '#fef2f2'}; color:${dnl2St.solveOk ? '#14532d' : '#991b1b'}; border:1.5px solid ${dnl2St.solveOk ? '#16a34a' : '#f87171'};">${esc(dnl2St.solveFb)}</div>` : ''}
        </div>`;
    }

    host.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <strong style="font-size:1rem; color:#1e1b4b;">🇬🇧 Maths in English — Parcours DNL 4<sup>e</sup> (36 mots + Audio EN/FR)</strong>
          <div style="font-size:0.78rem; color:#475569; font-weight:700;">Score DNL de la session : <strong>${dnl2St.score} pts</strong></div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${dnl2St.mode === 'vocab' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._dnlMode('vocab')">📖 Glossaire Audio</button>
          <button type="button" class="btn ${dnl2St.mode === 'match' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._dnlMode('match')">🎯 Vocab Match</button>
          <button type="button" class="btn ${dnl2St.mode === 'solve' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.78rem;" onclick="window.PH_ATELIERS_237._dnlMode('solve')">✍️ Solve in English</button>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${DNL_UNITS.map((it, idx) => `<button type="button" class="btn ${idx === dnl2St.unitIdx ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_ATELIERS_237._dnlUnit(${idx})">${it.label}</button>`).join('')}
      </div>

      ${inner}`;
  }

  /* ==========================================================================
   * MODALES TBI ENSEIGNANT (index.html)
   * ========================================================================== */
  function openAtelierTbiModal(kind) {
    let ov = document.getElementById('phAtelier237TbiOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phAtelier237TbiOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:478; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    const titles = {
      tableur: '📊 Mini-Tableur Interactif Brevet (TBI)',
      decortiquer: '🖍️ Atelier « Décortiquer un problème » (TBI)',
      dnl: '🇬🇧 Parcours DNL Maths in English (TBI)'
    };
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:960px; width:100%; max-height:92vh; overflow:auto; padding:16px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">${titles[kind] || 'Atelier TBI'}</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phAtelier237TbiOverlay').style.display='none'">✕ Fermer</button>
        </div>
        <div id="phAtelier237TbiHost" style="display:flex; flex-direction:column; gap:11px;"></div>
      </div>`;
    ov.style.display = 'flex';
    if (kind === 'tableur') renderTableurUI('phAtelier237TbiHost');
    else if (kind === 'decortiquer') renderDecortiquerUI('phAtelier237TbiHost');
    else renderDnlV2UI('phAtelier237TbiHost');
  }

  /* ==================== EXPORTS API PUBLIQUE ==================== */
  window.PH_ATELIERS_237 = {
    renderTableur: renderTableurUI,
    renderDecortiquer: renderDecortiquerUI,
    renderCalcMissions: renderCalcMissionsUI,
    renderDnlV2: renderDnlV2UI,
    openTbiModal: openAtelierTbiModal,

    // Tableur handlers
    _tabSelect: (i) => { _tabLoadMission(i); renderTableurUI(); },
    _tabReset: () => { _tabLoadMission(tabSt.missionIdx); renderTableurUI(); },
    _tabHint: () => { tabSt.showHint = !tabSt.showHint; renderTableurUI(); },
    _tabPickCell: (id) => {
      const inp = document.getElementById('phTabFormulaIn');
      if (inp && document.activeElement === inp && inp.value.startsWith('=')) {
        // Clic sur cellule pendant l'édition d'une formule -> insère son adresse !
        const s = inp.selectionStart ?? inp.value.length;
        inp.value = inp.value.slice(0, s) + id + inp.value.slice(s);
        inp.focus();
        return;
      }
      tabSt.selected = id;
      renderTableurUI();
      setTimeout(() => { const el = document.getElementById('phTabFormulaIn'); if (el) el.focus(); }, 15);
    },
    _tabInsert: (tok) => {
      const inp = document.getElementById('phTabFormulaIn');
      if (!inp) return;
      const s = inp.selectionStart ?? inp.value.length;
      inp.value = inp.value.slice(0, s) + tok + inp.value.slice(s);
      inp.focus();
    },
    _tabApply: () => {
      const inp = document.getElementById('phTabFormulaIn');
      if (!inp) return;
      tabSt.grid[tabSt.selected] = inp.value.trim();
      tabSt.fb = '';
      beep(580, 0.05);
      renderTableurUI();
    },
    _tabRecopy: (dir) => {
      const inp = document.getElementById('phTabFormulaIn');
      if (inp) tabSt.grid[tabSt.selected] = inp.value.trim();
      const srcVal = tabSt.grid[tabSt.selected] || '';
      if (!srcVal) return;
      const p = _parseCellRef(tabSt.selected);
      if (!p) return;
      if (dir === 'right') {
        for (let c = p.col + 1; c < COLS.length; c++) {
          const aboveHasData = (p.row > 1 && tabSt.grid[`${COLS[c]}${p.row - 1}`] !== undefined && String(tabSt.grid[`${COLS[c]}${p.row - 1}`]).trim() !== '');
          const row1HasData = (tabSt.grid[`${COLS[c]}1`] !== undefined && String(tabSt.grid[`${COLS[c]}1`]).trim() !== '');
          if (!aboveHasData && !row1HasData) break;
          tabSt.grid[`${COLS[c]}${p.row}`] = _shiftFormula(srcVal, c - p.col, 0);
        }
      } else {
        for (let r = p.row + 1; r <= 5; r++) {
          tabSt.grid[`${COLS[p.col]}${r}`] = _shiftFormula(srcVal, 0, r - p.row);
        }
      }
      beep(740, 0.08);
      renderTableurUI();
    },
    _tabCheck: () => {
      const inp = document.getElementById('phTabFormulaIn');
      if (inp && inp.value.trim() !== (tabSt.grid[tabSt.selected] || '')) {
        tabSt.grid[tabSt.selected] = inp.value.trim();
      }
      const m = TABLEUR_MISSIONS[tabSt.missionIdx];
      if (!m.checkCells) return;
      let okAll = true, hasFormula = false;
      Object.keys(m.checkCells).forEach(cid => {
        const expected = m.checkCells[cid];
        const actual = _evalCell(cid, tabSt.grid, 0);
        if (String(tabSt.grid[cid] || '').startsWith('=')) hasFormula = true;
        if (typeof actual !== 'number' || Math.abs(actual - expected) > 0.01) okAll = false;
      });
      if (!hasFormula) {
        tabSt.fbOk = false;
        tabSt.fb = '⚠️ Attention : tu dois écrire une FORMULE commençant par « = » (pas taper le résultat à la main) !';
        beep(220, 0.14);
      } else if (okAll) {
        tabSt.fbOk = true;
        tabSt.doneMap[m.id] = true;
        tabSt.fb = `🏆 Bravo ! Toutes les cellules calculent exactement la bonne valeur (+25 XP) !`;
        beep(880, 0.16);
        creditActivity('ex_tableur_brevet', 'TABLEUR', m.id, 1, 1, 25);
      } else {
        tabSt.fbOk = false;
        tabSt.fb = '❌ Certaines cellules ne donnent pas encore la valeur attendue. Pense à vérifier ta formule et à cliquer sur « ▶ Recopier → » !';
        beep(240, 0.14);
      }
      renderTableurUI();
    },
    _tabShowSol: () => {
      const m = TABLEUR_MISSIONS[tabSt.missionIdx];
      tabSt.fbOk = true;
      tabSt.fb = `💡 Formule attendue : ${m.solution}`;
      renderTableurUI();
    },

    // Décortiquer handlers
    _decGo: (i) => { _decLoad(i); renderDecortiquerUI(); },
    _decNext: () => { _decLoad(decSt.idx + 1); renderDecortiquerUI(); },
    _decToggleChip: (ci) => { decSt.pickedChips[ci] = !decSt.pickedChips[ci]; decSt.step1Err = ''; renderDecortiquerUI(); },
    _decCheckStep1: () => {
      const p = DEC_PROBLEMS[decSt.idx];
      let pickedTrap = false, missedUseful = false;
      p.chips.forEach((c, ci) => {
        if (c.useful && !decSt.pickedChips[ci]) missedUseful = true;
        if (!c.useful && decSt.pickedChips[ci]) pickedTrap = true;
      });
      if (pickedTrap) {
        decSt.step1Err = '⚠️ Tu as gardé une donnée piège inutile pour répondre à la question ! Décoche-la.';
        beep(230, 0.12);
      } else if (missedUseful) {
        decSt.step1Err = '🔎 Il manque encore au moins une donnée utile dans l’énoncé !';
        beep(260, 0.12);
      } else {
        decSt.step = 2;
        decSt.step1Err = '';
        beep(760, 0.09);
      }
      renderDecortiquerUI();
    },
    _decPickTool: (ti) => {
      const p = DEC_PROBLEMS[decSt.idx];
      decSt.pickedTool = ti;
      if (ti === p.correctTool) {
        decSt.step = 3;
        beep(780, 0.09);
      } else {
        beep(230, 0.12);
      }
      renderDecortiquerUI();
    },
    _decPickOrder: (oi) => {
      const p = DEC_PROBLEMS[decSt.idx];
      decSt.pickedOrder = oi;
      if (oi === p.correctOrder) {
        decSt.step = 4;
        decSt.doneMap[p.id] = true;
        beep(880, 0.15);
        creditActivity('ex_decortiquer', 'MODELISATION', p.id, 3, 3, 20);
      } else {
        beep(230, 0.12);
      }
      renderDecortiquerUI();
    },

    // Calc Missions handlers
    _cmBrand: (b) => { cmSt.brand = b; renderCalcMissionsUI(); },
    _cmGo: (i) => { cmSt.idx = i; cmSt.stepShown = 0; cmSt.val = ''; cmSt.fb = ''; cmSt.fbOk = false; renderCalcMissionsUI(); },
    _cmNextKey: () => {
      const m = CALC_MISSIONS_15[cmSt.idx];
      const seq = cmSt.brand === 'ti' ? m.ti : m.casio;
      cmSt.stepShown = Math.min(seq.length, cmSt.stepShown + 1);
      renderCalcMissionsUI();
    },
    _cmAllKeys: () => {
      const m = CALC_MISSIONS_15[cmSt.idx];
      const seq = cmSt.brand === 'ti' ? m.ti : m.casio;
      cmSt.stepShown = seq.length;
      renderCalcMissionsUI();
    },
    _cmCheck: () => {
      const m = CALC_MISSIONS_15[cmSt.idx];
      const inp = document.getElementById('phCmInput');
      cmSt.val = inp ? inp.value.trim() : '';
      const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '').replace(/\./g, ',').replace(/−/g, '-');
      const okSet = [m.ans, ...(m.alts || [])].map(norm);
      if (okSet.includes(norm(cmSt.val))) {
        cmSt.fbOk = true;
        cmSt.doneMap[m.id] = true;
        cmSt.fb = `🏆 Exact (${m.ans}) ! Astuce : ${m.tip}`;
        beep(860, 0.14);
        creditActivity('ex_calc_missions', 'CALC_MISSIONS', `M${m.id}`, 1, 1, 15);
      } else {
        cmSt.fbOk = false;
        cmSt.fb = `❌ Pas tout à fait ! Indice : ${m.tip}`;
        beep(240, 0.14);
      }
      renderCalcMissionsUI();
    },

    // DNL v2 handlers
    _dnlUnit: (i) => { dnl2St.unitIdx = i; dnl2St.matchQ = null; dnl2St.solveIdx = 0; dnl2St.solveFb = ''; renderDnlV2UI(); },
    _dnlMode: (m) => { dnl2St.mode = m; if (m === 'match') _genDnlMatchQ(); dnl2St.solveFb = ''; renderDnlV2UI(); },
    _dnlSpeak: _speakLang,
    _dnlMatchPick: (idx) => {
      if (!dnl2St.matchQ || dnl2St.matchQ.answered) return;
      const picked = dnl2St.matchQ.opts[idx];
      dnl2St.matchQ.answered = true;
      if (picked && picked.fr === dnl2St.matchQ.target.fr) {
        dnl2St.score += 10;
        dnl2St.matchFb = `✅ Spot on! "${dnl2St.matchQ.target.en}" = "${dnl2St.matchQ.target.fr}" (+10 pts)`;
        beep(840, 0.1);
        creditActivity('ex_dnl_en', 'DNL', dnl2St.matchQ.target.en, 1, 1, 10);
      } else {
        dnl2St.matchFb = `❌ Not quite! "${dnl2St.matchQ.target.en}" means "${dnl2St.matchQ.target.fr}".`;
        beep(230, 0.12);
      }
      renderDnlV2UI();
    },
    _dnlNextMatch: () => { _genDnlMatchQ(); renderDnlV2UI(); },
    _dnlNextSolve: () => { dnl2St.solveIdx++; dnl2St.solveFb = ''; renderDnlV2UI(); },
    _dnlCheckSolve: () => {
      const u = DNL_UNITS[dnl2St.unitIdx] || DNL_UNITS[0];
      const q = u.quiz[dnl2St.solveIdx % u.quiz.length];
      const inp = document.getElementById('phDnlSolveIn');
      const val = inp ? inp.value.trim() : '';
      const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-');
      if (norm(val) === norm(q.ans)) {
        dnl2St.solveOk = true;
        dnl2St.score += 15;
        dnl2St.solveFb = `🏆 Well done! The answer is ${q.ans} (+15 pts).`;
        beep(860, 0.14);
        creditActivity('ex_dnl_en', 'DNL', `SOLVE_${u.id}`, 1, 1, 15);
      } else {
        dnl2St.solveOk = false;
        dnl2St.solveFb = `❌ Try again! (Expected: ${q.ans} — Hint: ${q.hint})`;
        beep(240, 0.14);
      }
      renderDnlV2UI();
    }
  };

  // Enregistrement TBI Prof (Ctrl+K)
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_tableur_v237', cat: '📊 Brevet', icon: '📊', label: 'Mini-Tableur Interactif Brevet (Formules & Recopie TBI)', kw: 'tableur excel calc formules somme moyenne recopie brevet tbi', run: () => openAtelierTbiModal('tableur') });
    window.registerCmdTool({ id: 'tool_decort_v237',  cat: '🖍️ Méthode', icon: '🖍️', label: 'Atelier « Décortiquer un problème » (Données / Outil / Ordre)', kw: 'decortiquer probleme lecture enonce modelisation ordre grandeur', run: () => openAtelierTbiModal('decortiquer') });
    window.registerCmdTool({ id: 'tool_dnl_v237',     cat: '🇬🇧 DNL',     icon: '🇬🇧', label: 'Parcours DNL « Maths in English » (Audio EN/FR + Quiz TBI)', kw: 'dnl anglais english maths vocabulaire audio bilingue', run: () => openAtelierTbiModal('dnl') });
  }
})();
