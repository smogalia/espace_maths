/* ==========================================================================
 * MODULES PÉDAGOGIQUES v137 — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🌙 Mode Sombre Confort (TBI & Portail Élèves)
 *   2. 📊 Simulateur Tableur Collège (Labo #19 • 10 défis type DNB)
 *   3. 📏 Tableau de Conversion Interactif (Labo #20 • Long., Aires, Vol./L, Durées)
 *   4. 🧩 Atelier 12 Tâches Complexes (3 Coups de pouce, 6 compétences, PDF)
 *   5. 🔺 Puzzles Tarsia / Triominos (Hexagone 6 pièces • PDF + Interactif)
 *   6. 🔢 Carrés Magiques 3×3 & Sudomaths 4×4 (TBI + Élèves + PDF 4/A4)
 * ========================================================================== */

/* ==========================================================================
 * 1. 🌙 MODE SOMBRE CONFORT (MÉMORISÉ EN LOCAL, DÉSACTIVÉ À L'IMPRESSION)
 * ========================================================================== */
const DARK_MODE_KEY = 'ph_maths4e_dark_mode_v1';

function applyDarkModeUI(isDark) {
  document.body.classList.toggle('dark-mode', !!isDark);
  ['btnHubDark', 'btnSessionDark', 'btnStudentDark'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = (id === 'btnHubDark') ? (isDark ? '☀️' : '🌙') : (isDark ? '☀️ Clair' : '🌙 Sombre');
    el.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  });
}

function toggleDarkMode(forceVal) {
  const next = typeof forceVal === 'boolean' ? forceVal : !document.body.classList.contains('dark-mode');
  try { localStorage.setItem(DARK_MODE_KEY, next ? '1' : '0'); } catch (e) {}
  applyDarkModeUI(next);
}

(function initDarkMode() {
  let saved = false;
  try { saved = localStorage.getItem(DARK_MODE_KEY) === '1'; } catch (e) {}
  if (document.body) applyDarkModeUI(saved);
  else document.addEventListener('DOMContentLoaded', () => applyDarkModeUI(saved));
})();

/* ==========================================================================
 * 2. 📊 SIMULATEUR « TABLEUR COLLÈGE » (LABO MODULE #19 — 10 DÉFIS DNB)
 * ========================================================================== */
const TABL_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const TABL_ROWS = 8;

const TABLEUR_CHALLENGES = [
  {
    id: 'prog_calc', title: '1. Programme de calcul (3x + 5)',
    desc: 'En B2, écris la formule calculant le triple de A2 augmenté de 5, puis étire-la jusqu’en B6.',
    hint: 'En B2 : =A2*3+5 (ou =3*A2+5), puis clique sur « ⬇ Étirer bas ».',
    solution: '=A2*3+5',
    cells: { A1:'x', B1:'3x + 5', A2:'-2', A3:'0', A4:'1', A5:'4', A6:'10' },
    check: { cell: 'B6', expected: 35, mustFormula: true }
  },
  {
    id: 'eq_essais', title: '2. Résoudre 5x − 3 = 2x + 9 par essais',
    desc: 'En B2 écris =5*A2-3, en C2 écris =2*A2+9, étire vers le bas jusqu’à la ligne 6 et repère la solution !',
    hint: 'B2 : =5*A2-3 • C2 : =2*A2+9 → elles sont égales (17 = 17) pour x = 4 (ligne 5) !',
    solution: 'B2: =5*A2-3 | C2: =2*A2+9',
    cells: { A1:'x', B1:'5x − 3', C1:'2x + 9', A2:'1', A3:'2', A4:'3', A5:'4', A6:'5' },
    check: { cell: 'B5', expected: 17, mustFormula: true }
  },
  {
    id: 'facture_somme', title: '3. Facture & fonction SOMME',
    desc: 'En D2 écris =B2*C2 (sous-total), étire jusqu’en D4, puis en D5 écris =SOMME(D2:D4).',
    hint: 'D2 : =B2*C2 puis ⬇ Étirer bas (D2→D4). En D5 : =SOMME(D2:D4) → 49,5.',
    solution: 'D2: =B2*C2 | D5: =SOMME(D2:D4)',
    cells: { A1:'Article', B1:'Qté', C1:'Prix (€)', D1:'Total (€)', A2:'Cahiers', B2:'4', C2:'2.5', A3:'Compas', B3:'3', C3:'6.5', A4:'Équerres', B4:'5', C4:'4', A5:'TOTAL' },
    check: { cell: 'D5', expected: 49.5, mustFormula: true }
  },
  {
    id: 'solde_pct', title: '4. Soldes −20 % (Coeff. multiplicateur)',
    desc: 'En C2, écris la formule qui applique une réduction de 20 % au prix B2, puis étire jusqu’en C5.',
    hint: 'Réduire de 20 % revient à multiplier par 0,8 : en C2 écris =B2*0.8 (ou =B2-B2*0.2).',
    solution: '=B2*0.8',
    cells: { A1:'Produit', B1:'Prix init.', C1:'Prix −20 %', A2:'Sac', B2:'45', A3:'Baskets', B3:'80', A4:'Sweat', B4:'35', A5:'Casque', B5:'60' },
    check: { cell: 'C5', expected: 48, mustFormula: true }
  },
  {
    id: 'moyenne_notes', title: '5. Moyenne d’un élève (MOYENNE)',
    desc: 'En B7, calcule la moyenne des 5 notes (B2 à B6) à l’aide de la fonction MOYENNE.',
    hint: 'En B7 : =MOYENNE(B2:B6) → 14.',
    solution: '=MOYENNE(B2:B6)',
    cells: { A1:'Devoir', B1:'Note /20', A2:'DS 1', B2:'12', A3:'DS 2', B3:'15', A4:'Interro', B4:'11', A5:'DM', B5:'18', A6:'Oral', B6:'14', A7:'Moyenne' },
    check: { cell: 'B7', expected: 14, mustFormula: true }
  },
  {
    id: 'moy_ponderee', title: '6. Moyenne pondérée (Effectifs)',
    desc: 'En C2 écris =A2*B2 et étire jusqu’en C5. En B6 écris =SOMME(B2:B5), en C6 =SOMME(C2:C5) et en D6 =C6/B6.',
    hint: 'Somme des effectifs = 20, somme des produits = 260 → moyenne D6 = 13.',
    solution: 'C2:=A2*B2 | B6:=SOMME(B2:B5) | C6:=SOMME(C2:C5) | D6:=C6/B6',
    cells: { A1:'Note', B1:'Effectif', C1:'Note×Eff', D1:'Moy.', A2:'8', B2:'4', A3:'12', B3:'6', A4:'15', B4:'6', A5:'17', B5:'4', A6:'Total' },
    check: { cell: 'D6', expected: 13, mustFormula: true }
  },
  {
    id: 'puiss_deux', title: '7. Puissances de 2 (2^n)',
    desc: 'En B2, écris la formule =2^A2 (ou =B1*2 après B2=1) et étire jusqu’en B7 pour voir 2⁵.',
    hint: 'En B2 : =2^A2, puis étire jusqu’en B7 → 2⁵ = 32.',
    solution: '=2^A2',
    cells: { A1:'n', B1:'2^n', A2:'0', A3:'1', A4:'2', A5:'3', A6:'4', A7:'5' },
    check: { cell: 'B7', expected: 32, mustFormula: true }
  },
  {
    id: 'carre_pyth', title: '8. Vérifier Pythagore au tableur',
    desc: 'En D2 calcule AB² + AC² (=A2^2+B2^2) et en E2 calcule BC² (=C2^2). Étire jusqu’à la ligne 4 : quels triangles sont rectangles ?',
    hint: 'D2 : =A2^2+B2^2 • E2 : =C2^2 → lignes 2 (25=25) et 4 (169=169) sont rectangles !',
    solution: 'D2: =A2^2+B2^2 | E2: =C2^2',
    cells: { A1:'AB', B1:'AC', C1:'BC', D1:'AB²+AC²', E1:'BC²', A2:'3', B2:'4', C2:'5', A3:'4', B3:'5', C3:'7', A4:'5', B4:'12', C4:'13' },
    check: { cell: 'D4', expected: 169, mustFormula: true }
  },
  {
    id: 'vitesse_trajet', title: '9. Vitesse moyenne (v = d / t)',
    desc: 'En D2, calcule la vitesse en km/h (=B2/C2) puis étire jusqu’en D4.',
    hint: 'En D2 : =B2/C2 → 180 / 2 = 90 km/h en D4.',
    solution: '=B2/C2',
    cells: { A1:'Trajet', B1:'Dist.(km)', C1:'Durée(h)', D1:'Vit.(km/h)', A2:'St-Pierre→St-Denis', B2:'84', C2:'1.2', A3:'Cilaos', B3:'36', C3:'1.5', A4:'Autoroute', B4:'180', C4:'2' },
    check: { cell: 'D4', expected: 90, mustFormula: true }
  },
  {
    id: 'forfait_comp', title: '10. Comparer 2 tarifs de cinéma',
    desc: 'Tarif A : 9 € la place (=9*A2 en B2). Tarif B : carte 15 € + 6 € la place (=15+6*A2 en C2). À partir de combien de places B devient avantageux ?',
    hint: 'B2 : =9*A2 • C2 : =15+6*A2 → égalité pour 5 places (45 €), avantageux dès 6 places !',
    solution: 'B2: =9*A2 | C2: =15+6*A2',
    cells: { A1:'Places', B1:'Tarif A', C1:'Tarif B', A2:'2', A3:'4', A4:'5', A5:'6', A6:'8' },
    check: { cell: 'C5', expected: 51, mustFormula: true }
  }
];

const vlabTablState = {
  challengeIdx: 0,
  cells: {},
  selected: 'B2',
  showHint: false,
  feedback: ''
};

function loadTablChallenge(idx) {
  const c = TABLEUR_CHALLENGES[idx] || TABLEUR_CHALLENGES[0];
  vlabTablState.challengeIdx = idx;
  vlabTablState.cells = { ...c.cells };
  vlabTablState.selected = c.check ? c.check.cell.replace(/\d+$/, '2') : 'B2';
  vlabTablState.showHint = false;
  vlabTablState.feedback = '';
  renderVLabTableur();
}

function parseCellRef(ref) {
  const m = String(ref || '').toUpperCase().match(/^([A-F])(\d+)$/);
  if (!m) return null;
  const col = TABL_COLS.indexOf(m[1]);
  const row = parseInt(m[2], 10);
  if (col < 0 || row < 1 || row > TABL_ROWS) return null;
  return { col, row };
}

function shiftFormulaRefs(formula, dCol, dRow) {
  if (!String(formula || '').startsWith('=')) return formula;
  return String(formula).replace(/(\$?)([A-Fa-f])(\$?)(\d+)/g, (m, aC, colL, aR, rowS) => {
    const ci = TABL_COLS.indexOf(colL.toUpperCase());
    const ri = parseInt(rowS, 10);
    if (ci < 0 || ri < 1 || ri > TABL_ROWS) return m;
    const nci = aC ? ci : Math.max(0, Math.min(TABL_COLS.length - 1, ci + dCol));
    const nri = aR ? ri : Math.max(1, Math.min(TABL_ROWS, ri + dRow));
    return `${aC}${TABL_COLS[nci]}${aR}${nri}`;
  });
}

function evalTablCell(ref, cellsMap, depth = 0) {
  if (depth > 12) return '#CIRC!';
  const raw = cellsMap[ref];
  if (raw === undefined || raw === null || String(raw).trim() === '') return '';
  const str = String(raw).trim();
  if (!str.startsWith('=')) {
    const n = Number(str.replace(',', '.'));
    return !isNaN(n) && str !== '' ? n : str;
  }
  let expr = str.slice(1).trim().replace(/,/g, '.');

  const expandRange = (a, b) => {
    const p1 = parseCellRef(a), p2 = parseCellRef(b);
    if (!p1 || !p2) return [];
    const vals = [];
    for (let r = Math.min(p1.row, p2.row); r <= Math.max(p1.row, p2.row); r++) {
      for (let c = Math.min(p1.col, p2.col); c <= Math.max(p1.col, p2.col); c++) {
        const v = evalTablCell(`${TABL_COLS[c]}${r}`, cellsMap, depth + 1);
        if (typeof v === 'number' && !isNaN(v)) vals.push(v);
      }
    }
    return vals;
  };

  try {
    expr = expr.replace(/(SOMME|SUM|MOYENNE|AVERAGE|MIN|MAX)\s*\(\s*([A-Fa-f]\d+)\s*:\s*([A-Fa-f]\d+)\s*\)/gi, (_, fn, c1, c2) => {
      const arr = expandRange(c1, c2);
      if (!arr.length) return '0';
      const f = fn.toUpperCase();
      if (f === 'SOMME' || f === 'SUM') return String(arr.reduce((s, x) => s + x, 0));
      if (f === 'MOYENNE' || f === 'AVERAGE') return String(arr.reduce((s, x) => s + x, 0) / arr.length);
      if (f === 'MIN') return String(Math.min(...arr));
      return String(Math.max(...arr));
    });
    expr = expr.replace(/\b\$?([A-Fa-f])\$?(\d+)\b/g, (m, colL, rowS) => {
      const key = `${colL.toUpperCase()}${rowS}`;
      const v = evalTablCell(key, cellsMap, depth + 1);
      return typeof v === 'number' ? `(${v})` : '0';
    });
    expr = expr.replace(/RACINE\s*\(/gi, 'Math.sqrt(').replace(/ABS\s*\(/gi, 'Math.abs(').replace(/\^/g, '**');
    const checkSafe = expr.replace(/Math\.(sqrt|abs)/g, '');
    if (!/^[0-9+\-*/().\s*]+$/.test(checkSafe)) return '#ERR!';
    const val = Function(`"use strict"; return (${expr});`)();
    if (typeof val !== 'number' || !isFinite(val)) return '#ERR!';
    return Math.round(val * 10000) / 10000;
  } catch (e) {
    return '#ERR!';
  }
}

function tablSetFormulaFromBar() {
  const inp = document.getElementById('vlabTablFormulaIn');
  if (!inp) return;
  vlabTablState.cells[vlabTablState.selected] = inp.value;
  vlabTablState.feedback = '';
  renderVLabTableur();
}

function tablDragFormula(dir) {
  const cur = parseCellRef(vlabTablState.selected);
  if (!cur) return;
  const srcRaw = vlabTablState.cells[vlabTablState.selected];
  if (!srcRaw || !String(srcRaw).trim().startsWith('=')) {
    vlabTablState.feedback = '⚠️ Écris d’abord une formule commençant par = dans la cellule sélectionnée !';
    renderVLabTableur();
    return;
  }
  if (dir === 'down') {
    for (let r = cur.row + 1; r <= TABL_ROWS; r++) {
      const leftVal = String(vlabTablState.cells[`A${r}`] || '').trim();
      if (!leftVal || /^(total|moy)/i.test(leftVal)) break;
      const targetRef = `${TABL_COLS[cur.col]}${r}`;
      vlabTablState.cells[targetRef] = shiftFormulaRefs(srcRaw, 0, r - cur.row);
    }
  } else {
    for (let c = cur.col + 1; c < TABL_COLS.length; c++) {
      const topVal = String(vlabTablState.cells[`${TABL_COLS[c]}1`] || '').trim();
      if (!topVal) break;
      const targetRef = `${TABL_COLS[c]}${cur.row}`;
      vlabTablState.cells[targetRef] = shiftFormulaRefs(srcRaw, c - cur.col, 0);
    }
  }
  vlabTablState.feedback = `✅ Formule étirée ${dir === 'down' ? 'vers le bas' : 'vers la droite'} avec adaptation automatique des références !`;
  renderVLabTableur();
}

function tablCheckChallenge() {
  const ch = TABLEUR_CHALLENGES[vlabTablState.challengeIdx];
  if (!ch || !ch.check) return;
  const ref = ch.check.cell;
  const raw = String(vlabTablState.cells[ref] || '').trim();
  const val = evalTablCell(ref, vlabTablState.cells);
  if (ch.check.mustFormula && !raw.startsWith('=')) {
    vlabTablState.feedback = `⚠️ En ${ref}, il faut saisir une FORMULE commençant par « = » (et non taper le résultat à la main) !`;
  } else if (typeof val === 'number' && Math.abs(val - ch.check.expected) < 0.02) {
    vlabTablState.feedback = `🎉 BRAVO ! Défi « ${ch.title} » validé : ${ref} = ${fmtFr(val)} grâce à ta formule ${escapeHtml(raw)} !`;
    if (typeof playPickerWinner === 'function') playPickerWinner();
  } else {
    vlabTablState.feedback = `❌ Pas encore : en ${ref}, on obtient « ${val === '' ? 'vide' : val} » au lieu de ${fmtFr(ch.check.expected)}. Vérifie ta formule ou clique sur 💡 Indice.`;
  }
  renderVLabTableur();
}

function renderVLabTableur() {
  if (!Object.keys(vlabTablState.cells).length) {
    const c0 = TABLEUR_CHALLENGES[0];
    vlabTablState.cells = { ...c0.cells };
  }
  const ch = TABLEUR_CHALLENGES[vlabTablState.challengeIdx] || TABLEUR_CHALLENGES[0];
  const rawSel = vlabTablState.cells[vlabTablState.selected] || '';
  const body = document.getElementById('visualLabBody');
  if (!body) return;

  body.innerHTML = `
    <div class="vlab-controls-bar" style="gap:8px;">
      <div class="vlab-inputs" style="gap:6px;">
        <strong style="font-size:0.84rem;">📊 Défi DNB :</strong>
        <select class="vlab-num-in" style="width:auto; max-width:290px; text-align:left; font-size:0.84rem;" onchange="loadTablChallenge(Number(this.value))">
          ${TABLEUR_CHALLENGES.map((c, i) => `<option value="${i}" ${i === vlabTablState.challengeIdx ? 'selected' : ''}>${escapeHtml(c.title)}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.78rem;" onclick="vlabTablState.cells={}; vlabTablState.feedback='Feuille vierge prête !'; renderVLabTableur();">📄 Feuille vierge</button>
      </div>
      <div class="vlab-inputs" style="gap:6px;">
        <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.78rem;" onclick="vlabTablState.showHint=!vlabTablState.showHint; renderVLabTableur();">💡 Indice</button>
        <button type="button" class="btn btn-success" style="padding:5px 11px; font-size:0.8rem;" onclick="tablCheckChallenge()">✅ Vérifier défi</button>
      </div>
    </div>

    <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:10px; padding:9px 12px; font-size:0.84rem; font-weight:700; color:#1e1b4b; margin-bottom:10px;">
      <strong>Consigne :</strong> ${escapeHtml(ch.desc)}
      ${vlabTablState.showHint ? `<div style="margin-top:5px; color:#15803d;">💡 ${escapeHtml(ch.hint)}</div>` : ''}
    </div>

    <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:7px 10px;">
      <span style="font-family:monospace; font-weight:900; background:#1e293b; color:#fde047; padding:4px 9px; border-radius:7px; font-size:0.88rem;">${vlabTablState.selected}</span>
      <span style="font-weight:900; color:#4f46e5; font-style:italic;">fx</span>
      <input type="text" id="vlabTablFormulaIn" class="vlab-num-in" style="flex:1; min-width:190px; text-align:left; font-family:monospace; font-size:0.92rem;" value="${escapeHtml(rawSel)}" placeholder="Nombre ou formule (=A2*3+5, =SOMME(B2:B6)...)" onkeydown="if(event.key==='Enter') tablSetFormulaFromBar();">
      <button type="button" class="btn btn-primary" style="padding:5px 11px; font-size:0.82rem;" onclick="tablSetFormulaFromBar()">✓ Valider</button>
      <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="tablDragFormula('down')" title="Recopie la formule sélectionnée vers le bas en adaptant les numéros de lignes">⬇ Étirer bas</button>
      <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="tablDragFormula('right')" title="Recopie la formule vers la droite">➡ Étirer droite</button>
    </div>

    <div style="overflow-x:auto;">
      <table class="tabl-grid">
        <thead>
          <tr>
            <th class="tabl-corner"></th>
            ${TABL_COLS.map(c => `<th>${c}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${Array.from({ length: TABL_ROWS }, (_, ri) => {
            const r = ri + 1;
            return `<tr>
              <th class="tabl-rowhdr">${r}</th>
              ${TABL_COLS.map(c => {
                const ref = `${c}${r}`;
                const isSel = ref === vlabTablState.selected;
                const isTarget = ch.check && ch.check.cell === ref;
                const raw = vlabTablState.cells[ref] || '';
                const isF = String(raw).trim().startsWith('=');
                const val = evalTablCell(ref, vlabTablState.cells);
                const disp = typeof val === 'number' ? fmtFr(val) : escapeHtml(String(val));
                return `<td class="tabl-cell ${isSel ? 'is-sel' : ''} ${isF ? 'is-formula' : ''} ${isTarget ? 'is-target' : ''}" onclick="vlabTablState.selected='${ref}'; renderVLabTableur(); setTimeout(()=>{const x=document.getElementById('vlabTablFormulaIn'); if(x) x.focus();},20);" title="${isF ? escapeHtml(raw) : ref}">${disp}</td>`;
              }).join('')}
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
    ${vlabTablState.feedback ? `<div class="vlab-explain" style="margin-top:10px;">${vlabTablState.feedback}</div>` : ''}`;
}

/* ==========================================================================
 * 3. 📏 TABLEAU DE CONVERSION INTERACTIF (LABO MODULE #20)
 * ========================================================================== */
const vlabConvState = {
  cat: 'volumes',
  valStr: '2,4',
  fromIdx: 0,
  toIdx: 1,
  timeH: 1,
  timeMin: 45,
  timeDec: '1,75'
};

const CONV_SCHEMAS = {
  length: { label: '📏 Longueurs (1 col. / unité)', subCols: 1, units: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'] },
  area:   { label: '📐 Aires (2 col. / unité)', subCols: 2, units: ['km²', 'hm²', 'dam²', 'm²', 'dm²', 'cm²', 'mm²'] },
  volumes: {
    label: '🧊 Volumes & Litres (3 col. / unité • 1 dm³ = 1 L)',
    subCols: 3,
    units: ['m³', 'dm³', 'cm³', 'mm³'],
    literLabels: ['', '', '', 'hL', 'daL', 'L', 'dL', 'cL', 'mL', '', '', '']
  }
};

function setVLabConvCat(cat) {
  vlabConvState.cat = cat;
  if (cat === 'length') { vlabConvState.valStr = '3,5'; vlabConvState.fromIdx = 0; vlabConvState.toIdx = 3; }
  else if (cat === 'area') { vlabConvState.valStr = '4,2'; vlabConvState.fromIdx = 3; vlabConvState.toIdx = 5; }
  else if (cat === 'volumes') { vlabConvState.valStr = '2,4'; vlabConvState.fromIdx = 0; vlabConvState.toIdx = 1; }
  renderVLabConversions();
}

function renderVLabConversions() {
  const st = vlabConvState;
  const body = document.getElementById('visualLabBody');
  if (!body) return;

  const tabsHtml = `
    <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-bottom:12px;">
      <button type="button" class="btn ${st.cat === 'length' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setVLabConvCat('length')">📏 Longueurs</button>
      <button type="button" class="btn ${st.cat === 'area' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setVLabConvCat('area')">📐 Aires (×100)</button>
      <button type="button" class="btn ${st.cat === 'volumes' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setVLabConvCat('volumes')">🧊 Volumes &amp; Litres (×1 000)</button>
      <button type="button" class="btn ${st.cat === 'time' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setVLabConvCat('time')">⏱️ Durées (h min ↔ décimal)</button>
    </div>`;

  if (st.cat === 'time') {
    const h = Math.max(0, parseInt(st.timeH, 10) || 0);
    const m = Math.max(0, Math.min(59, parseInt(st.timeMin, 10) || 0));
    const decFromHM = Math.round((h + m / 60) * 1000) / 1000;
    const decParsed = Math.max(0, parseFloat(String(st.timeDec).replace(',', '.')) || 0);
    const hFromDec = Math.floor(decParsed);
    const mFromDec = Math.round((decParsed - hFromDec) * 60);
    body.innerHTML = `
      ${tabsHtml}
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:14px;">
        <div class="vlab-stage" style="margin:0; gap:10px;">
          <div class="vlab-step-badge">1️⃣ Heures &amp; minutes ➔ Heures décimales</div>
          <div style="display:flex; gap:6px; align-items:center; justify-content:center; flex-wrap:wrap;">
            <input type="number" min="0" max="24" value="${h}" class="vlab-num-in" onchange="vlabConvState.timeH=this.value; renderVLabConversions();"> <strong>h</strong>
            <input type="number" min="0" max="59" value="${m}" class="vlab-num-in" onchange="vlabConvState.timeMin=this.value; renderVLabConversions();"> <strong>min</strong>
          </div>
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:12px; padding:12px; text-align:center; font-weight:900;">
            ${h} h ${m} min = ${h} + ${frac(String(m), '60')} = <span class="ans-value">${fmtFr(decFromHM)} h</span>
          </div>
          <div style="font-size:0.8rem; color:#991b1b; font-weight:800; text-align:center;">⚠️ Piège classique : ${h} h ${m} min ≠ ${h},${String(m).padStart(2,'0')} h (1 h = 60 min) !</div>
        </div>
        <div class="vlab-stage" style="margin:0; gap:10px;">
          <div class="vlab-step-badge">2️⃣ Heures décimales ➔ Heures &amp; minutes</div>
          <div style="display:flex; gap:6px; align-items:center; justify-content:center;">
            <input type="text" value="${escapeHtml(st.timeDec)}" class="vlab-num-in" style="width:90px;" onchange="vlabConvState.timeDec=this.value; renderVLabConversions();"> <strong>h</strong>
          </div>
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:12px; padding:12px; text-align:center; font-weight:900;">
            ${fmtFr(decParsed)} h = ${hFromDec} h + (${fmtFr(Math.round((decParsed - hFromDec) * 1000) / 1000)} × 60 min) = <span class="ans-value">${hFromDec} h ${mFromDec} min</span>
          </div>
          <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">
            ${[['0,25','15 min'],['0,5','30 min'],['0,75','45 min'],['1,2','1 h 12'],['2,4','2 h 24']].map(([v, l]) =>
              `<button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.74rem;" onclick="vlabConvState.timeDec='${v}'; renderVLabConversions();">${v} h (${l})</button>`
            ).join('')}
          </div>
        </div>
      </div>`;
    return;
  }

  const schema = CONV_SCHEMAS[st.cat];
  const totalCols = schema.units.length * schema.subCols;
  const cleanStr = String(st.valStr || '1').replace(',', '.').replace(/[^0-9.]/g, '');
  const numVal = Math.max(0, parseFloat(cleanStr) || 0);
  const parts = (cleanStr || '0').split('.');
  const intPart = (parts[0] || '0').replace(/^0+(?=\d)/, '') || '0';
  const decPart = parts[1] || '';

  const fromUnitCol = (st.fromIdx + 1) * schema.subCols - 1;
  const toUnitCol = (st.toIdx + 1) * schema.subCols - 1;
  const colShift = toUnitCol - fromUnitCol;
  const convertedVal = numVal * Math.pow(10, colShift);

  const cells = Array.from({ length: totalCols }, () => ({ ch: '', kind: '' }));
  for (let i = 0; i < intPart.length; i++) {
    const col = fromUnitCol - (intPart.length - 1 - i);
    if (col >= 0 && col < totalCols) cells[col] = { ch: intPart[i], kind: 'orig' };
  }
  for (let i = 0; i < decPart.length; i++) {
    const col = fromUnitCol + 1 + i;
    if (col >= 0 && col < totalCols) cells[col] = { ch: decPart[i], kind: 'orig' };
  }
  const firstUsed = cells.findIndex(c => c.ch !== '');
  const lastUsed = totalCols - 1 - [...cells].reverse().findIndex(c => c.ch !== '');
  if (firstUsed !== -1) {
    if (toUnitCol > lastUsed) {
      for (let c = lastUsed + 1; c <= toUnitCol; c++) cells[c] = { ch: '0', kind: 'zero' };
    }
    if (toUnitCol < firstUsed) {
      for (let c = toUnitCol; c < firstUsed; c++) cells[c] = { ch: '0', kind: 'zero' };
    }
  }

  const fmtConv = (v) => {
    if (v === 0) return '0';
    return Number(v.toPrecision(12)).toString().replace('.', ',');
  };

  const literEqHtml = (st.cat === 'volumes')
    ? `<div style="font-size:0.84rem; font-weight:800; color:#0369a1; text-align:center;">💧 Équivalence en litres : <strong>${fmtConv(numVal * Math.pow(10, (2 * 3 - 1) - fromUnitCol))} L</strong> (car 1 dm³ = 1 L et 1 m³ = 1 000 L)</div>`
    : '';

  body.innerHTML = `
    ${tabsHtml}
    <div class="vlab-controls-bar" style="justify-content:center;">
      <div class="vlab-inputs">
        <span>Convertir</span>
        <input type="text" class="vlab-num-in" style="width:92px;" value="${escapeHtml(st.valStr)}" onchange="vlabConvState.valStr=this.value; renderVLabConversions();">
        <select class="vlab-num-in" style="width:auto;" onchange="vlabConvState.fromIdx=Number(this.value); renderVLabConversions();">
          ${schema.units.map((u, i) => `<option value="${i}" ${i === st.fromIdx ? 'selected' : ''}>${u}</option>`).join('')}
        </select>
        <span>en</span>
        <select class="vlab-num-in" style="width:auto;" onchange="vlabConvState.toIdx=Number(this.value); renderVLabConversions();">
          ${schema.units.map((u, i) => `<option value="${i}" ${i === st.toIdx ? 'selected' : ''}>${u}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="vlab-stage" style="gap:12px;">
      <div style="overflow-x:auto;">
        <table class="conv-tbl">
          <thead>
            <tr>
              ${schema.units.map((u, i) => `<th colspan="${schema.subCols}" class="${i === st.fromIdx ? 'from-u' : ''} ${i === st.toIdx ? 'to-u' : ''}">${u}</th>`).join('')}
            </tr>
            ${schema.literLabels ? `<tr class="conv-liter-row">${schema.literLabels.map(l => `<th>${l}</th>`).join('')}</tr>` : ''}
          </thead>
          <tbody>
            <tr>
              ${cells.map((c, idx) => {
                const isUnitBorder = (idx + 1) % schema.subCols === 0 && idx < totalCols - 1;
                const commaNew = idx === toUnitCol && cells.some((x, j) => j > toUnitCol && x.ch !== '');
                return `<td class="${isUnitBorder ? 'u-end' : ''} ${c.kind === 'zero' ? 'z-add' : ''} ${idx === toUnitCol ? 'to-col' : ''}">${c.ch}${commaNew ? '<span class="conv-comma">,</span>' : ''}</td>`;
              }).join('')}
            </tr>
          </tbody>
        </table>
      </div>
      <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:12px; padding:12px 16px; text-align:center; font-size:1.18rem; font-weight:900; color:#1e1b4b;">
        ${escapeHtml(st.valStr)} ${schema.units[st.fromIdx]} = <span class="ans-value">${fmtConv(convertedVal)} ${schema.units[st.toIdx]}</span>
        <span style="font-size:0.84rem; font-weight:800; color:#4338ca; margin-left:8px;">(${colShift >= 0 ? `× 10<sup>${colShift}</sup>` : `÷ 10<sup>${Math.abs(colShift)}</sup>`})</span>
      </div>
      ${literEqHtml}
      <div class="vlab-explain">
        💡 On place le chiffre des unités de <strong>${escapeHtml(st.valStr)}</strong> dans la colonne de droite de <strong>${schema.units[st.fromIdx]}</strong>, puis on déplace la virgule jusqu’à la colonne de droite de <strong>${schema.units[st.toIdx]}</strong> en complétant avec des zéros verts.
      </div>
    </div>`;
}

/* ==========================================================================
 * 4. 🧩 ATELIER « 12 TÂCHES COMPLEXES & PROBLÈMES OUVERTS » (TBI + ÉLÈVES + PDF)
 * ========================================================================== */
const COMPLEX_TASKS_4E = [
  {
    id: 'tc_cilaos', title: '1. Randonnée vers Cilaos (Vitesse & Horaires)', ch: 'Vitesses • Ch. 13',
    skills: ['Chercher', 'Modéliser', 'Calculer', 'Communiquer'],
    context: 'Un groupe de 4e part de Saint-Pierre à 7 h 45 pour une randonnée de 9 km vers un point de vue à Cilaos. Ils marchent à 4 km/h à la montée (6 km) puis à 6 km/h sur le plat final (3 km), avec une pause pique-nique de 25 min.',
    question: 'À quelle heure précise arriveront-ils au point de vue ? Pourront-ils prendre le bus retour de 11 h 00 s’il faut 15 min pour rejoindre l’arrêt ?',
    hints: [
      'Calcule séparément la durée de la montée (t = d ÷ v) et celle du plat final en heures décimales.',
      'Convertis chaque durée décimale en heures et minutes (ex : 0,5 h = 30 min), puis ajoute les 25 min de pause.',
      'Montée : 6 ÷ 4 = 1,5 h = 1 h 30. Plat : 3 ÷ 6 = 0,5 h = 30 min. Additionne tout à 7 h 45 !'
    ],
    solution: 'Durée montée = 6 ÷ 4 = 1,5 h = 1 h 30 min. Durée plat = 3 ÷ 6 = 0,5 h = 30 min. Pause = 25 min. Temps total = 2 h 25 min. Arrivée : 7 h 45 + 2 h 25 = 10 h 10. Avec 15 min vers l’arrêt → 10 h 25 < 11 h 00 : OUI, ils auront largement leur bus (35 min d’avance) !'
  },
  {
    id: 'tc_voile', title: '2. Voile d’ombrage au collège (Pythagore & Cosinus)', ch: 'Pythagore & Cosinus • Ch. 2 / 11',
    skills: ['Représenter', 'Raisonner', 'Calculer', 'Communiquer'],
    context: 'Le collège veut installer une voile triangulaire rectangle ABC (rectangle en A) dans la cour : AB = 4,8 m et AC = 6,4 m. Le câble tendeur doit longer l’hypoténuse [BC], vendu 8,50 € le mètre. La notice exige que l’angle B̂ soit inférieur à 55°.',
    question: 'Quel sera le coût du câble [BC] et la voile respecte-t-elle la consigne de sécurité sur l’angle B̂ ?',
    hints: [
      'Commence par calculer la longueur de l’hypoténuse BC avec le théorème de Pythagore.',
      'Une fois BC connue, multiplie par 8,50 € pour le coût, puis utilise cos(B̂) = AB / BC.',
      'BC² = 4,8² + 6,4² = 23,04 + 40,96 = 64 ⇒ BC = 8 m. Ensuite cos(B̂) = 4,8 ÷ 8 = 0,6.'
    ],
    solution: 'Dans ABC rectangle en A : BC² = 4,8² + 6,4² = 64 ⇒ BC = √64 = 8 m. Coût du câble = 8 × 8,50 = 68 €. Angle : cos(B̂) = 4,8 / 8 = 0,6 ⇒ B̂ = arccos(0,6) ≈ 53,1° < 55° : OUI, la consigne est respectée !'
  },
  {
    id: 'tc_reservoir', title: '3. Réservoir conique d’eau de pluie (Volumes & Litres)', ch: 'Espace & Volumes • Ch. 10',
    skills: ['Modéliser', 'Calculer', 'Raisonner'],
    context: 'Un récupérateur d’eau de pluie a la forme d’un cône de révolution de rayon r = 60 cm et de hauteur h = 1,5 m. On souhaite arroser un jardin qui consomme 45 L d’eau par jour. (Prendre π ≈ 3,14).',
    question: 'Pendant combien de jours entiers ce réservoir plein permettra-t-il d’arroser le jardin ?',
    hints: [
      'Convertis d’abord toutes les dimensions dans la même unité : les décimètres (dm) pour obtenir directement des dm³ = Litres !',
      'r = 6 dm et h = 15 dm. Utilise V = (π × r² × h) ÷ 3.',
      'V = (3,14 × 36 × 15) ÷ 3 = 3,14 × 180 = 565,2 L. Divise par 45 L/jour.'
    ],
    solution: 'r = 6 dm, h = 15 dm. V = (3,14 × 6² × 15) ÷ 3 = 565,2 dm³ = 565,2 L. Nombre de jours : 565,2 ÷ 45 = 12,56. On pourra arroser le jardin pendant 12 jours entiers.'
  },
  {
    id: 'tc_carrelage', title: '4. Carrelage de la terrasse (Arithmétique & PGCD)', ch: 'Arithmétique • Ch. 14',
    skills: ['Chercher', 'Modéliser', 'Calculer'],
    context: 'On veut carreler une terrasse rectangulaire de 420 cm sur 300 cm avec des dalles carrées toutes identiques, sans aucune découpe et les plus grandes possibles. Les dalles sont vendues par boîtes de 6 à 29 € la boîte.',
    question: 'Quelle est la taille d’une dalle, combien de dalles faut-il et quel est le budget total ?',
    hints: [
      'Décompose 420 et 300 en produits de facteurs premiers pour trouver leur plus grand diviseur commun (PGCD).',
      '420 = 2² × 3 × 5 × 7 et 300 = 2² × 3 × 5² → PGCD = 2² × 3 × 5 = 60 cm.',
      'Calcule combien de dalles de 60 cm tiennent en longueur et en largeur, multiplie, puis divise par 6 (en arrondissant à la boîte supérieure).'
    ],
    solution: 'PGCD(420 ; 300) = 60 cm. En longueur : 420 ÷ 60 = 7 dalles ; en largeur : 300 ÷ 60 = 5 dalles. Total : 7 × 5 = 35 dalles. Boîtes : 35 ÷ 6 ≈ 5,83 → 6 boîtes obligatoires. Budget = 6 × 29 = 174 €.'
  },
  {
    id: 'tc_soldes', title: '5. Double démarque : piège des pourcentages !', ch: 'Proportionnalité • Ch. 1',
    skills: ['Chercher', 'Raisonner', 'Calculer', 'Communiquer'],
    context: 'Une paire de baskets affichée à 120 € subit une première remise de −20 %, puis une deuxième démarque de −10 % sur le prix déjà soldé. Lucas affirme : « Super, ça fait −30 % donc elles coûtent 84 € ! »',
    question: 'Lucas a-t-il raison ? Quel est le vrai prix final et le pourcentage global exact de réduction ?',
    hints: [
      'Calcule le prix après −20 % (× 0,8), puis applique −10 % (× 0,9) sur ce NOUVEAU prix.',
      'Multiplie directement les deux coefficients : 0,8 × 0,9 = 0,72.',
      'Un coefficient de 0,72 correspond à 1 − 0,72 = 0,28 soit −28 % (et non −30 % !).'
    ],
    solution: 'Prix final = 120 × 0,8 × 0,9 = 120 × 0,72 = 86,40 € (et non 84 €). Lucas a tort : deux remises successives ne s’additionnent pas ! La réduction globale exacte est de 28 %.'
  },
  {
    id: 'tc_thales_arbre', title: '6. Mesurer un arbre géant avec un bâton (Thalès)', ch: 'Thalès • Ch. 7',
    skills: ['Modéliser', 'Représenter', 'Calculer'],
    context: 'Pour mesurer un filao trop haut, Inès plante verticalement un bâton [MN] de 1,6 m à 18 m du pied B de l’arbre. Elle recule jusqu’au point A (à 2 m derrière le bâton) pour que son œil au sol, le sommet N du bâton et le sommet C de l’arbre soient alignés.',
    question: 'Quelle est la hauteur BC de l’arbre ? (Les droites (MN) et (BC) sont verticales, donc parallèles.)',
    hints: [
      'Fais un schéma des deux triangles emboîtés AMN et ABC de sommet commun A. Attention à la distance totale AB !',
      'AM = 2 m et AB = 2 + 18 = 20 m (ne pas prendre 18 m !).',
      'Applique Thalès : AM / AB = MN / BC ⇒ 2 / 20 = 1,6 / BC.'
    ],
    solution: 'A, M, B et A, N, C sont alignés et (MN) // (BC). D’après le théorème de Thalès : AM / AB = MN / BC ⇒ 2 / 20 = 1,6 / BC ⇒ BC = (20 × 1,6) ÷ 2 = 16 m.'
  },
  {
    id: 'tc_maquette', title: '7. Maquette de piscine (Agrandissement k² et k³)', ch: 'Espace & Volumes • Ch. 10',
    skills: ['Modéliser', 'Raisonner', 'Calculer'],
    context: 'Un architecte fabrique la maquette d’une piscine à l’échelle 1/50 (donc la vraie piscine est un agrandissement de rapport k = 50). Le fond de la maquette a une aire de 18 cm² et la maquette contient 0,36 L d’eau.',
    question: 'Quelle sera l’aire réelle du fond (en m²) et le volume réel d’eau nécessaire (en m³) ?',
    hints: [
      'Pour un agrandissement de rapport k = 50, les aires sont multipliées par k² et les volumes par k³ !',
      'Aire réelle = 18 × 50² cm². Rappelle-toi que 1 m² = 10 000 cm².',
      'Volume réel = 0,36 × 50³ Litres. Rappelle-toi que 1 m³ = 1 000 L.'
    ],
    solution: 'Aire réelle = 18 × 2 500 = 45 000 cm² = 4,5 m². Volume réel = 0,36 × 125 000 = 45 000 L = 45 m³.'
  },
  {
    id: 'tc_forfait', title: '8. Choisir le meilleur abonnement sport (Équations / Fonctions)', ch: 'Équations & Fonctions • Ch. 5 / 16',
    skills: ['Modéliser', 'Calculer', 'Communiquer'],
    context: 'Une salle d’escalade propose deux formules : Formule Libre à 11 € la séance, ou Formule Pass à 36 € d’abonnement annuel + 7 € la séance.',
    question: 'Pour combien de séances les deux formules coûtent-elles exactement le même prix ? Quelle formule conseiller à un élève qui vient 12 fois dans l’année ?',
    hints: [
      'Appelle x le nombre de séances et exprime le prix de chaque formule en fonction de x.',
      'Résous l’équation 11x = 36 + 7x.',
      '4x = 36 ⇒ x = 9 séances (99 €). Au-delà de 9 séances, le Pass est plus économique.'
    ],
    solution: 'Équation : 11x = 36 + 7x ⇒ 4x = 36 ⇒ x = 9 séances (coût identique : 99 €). Pour 12 séances : Libre = 132 €, Pass = 36 + 84 = 120 € → le Pass fait économiser 12 €.'
  },
  {
    id: 'tc_stats_classe', title: '9. Comparer deux classes de 4e (Moyenne, Médiane, Étendue)', ch: 'Statistiques • Ch. 8',
    skills: ['Chercher', 'Raisonner', 'Communiquer'],
    context: 'Notes sur 20 de deux groupes de 7 élèves : Groupe A : 11 ; 12 ; 12 ; 13 ; 13 ; 14 ; 16. Groupe B : 4 ; 6 ; 13 ; 14 ; 17 ; 18 ; 19.',
    question: 'Compare la moyenne, la médiane et l’étendue des deux groupes. Lequel est le plus homogène et pourquoi ?',
    hints: [
      'Les deux séries sont déjà triées par ordre croissant (7 valeurs → la médiane est la 4e valeur).',
      'Calcule la somme des 7 notes ÷ 7 pour chaque groupe : surprise, la moyenne est identique !',
      'Compare les étendues (Max − Min) : 5 pour le Groupe A contre 15 pour le Groupe B.'
    ],
    solution: 'Groupe A : Moyenne = 91/7 = 13 • Médiane = 13 • Étendue = 16 − 11 = 5. Groupe B : Moyenne = 91/7 = 13 • Médiane = 14 • Étendue = 19 − 4 = 15. Les moyennes sont égales, mais le Groupe A est beaucoup plus homogène (étendue 3 fois plus petite).'
  },
  {
    id: 'tc_tombola', title: '10. Tombola équitable du FSE (Probabilités)', ch: 'Probabilités • Ch. 9',
    skills: ['Modéliser', 'Raisonner', 'Calculer'],
    context: 'Une urne du FSE contient 12 boules bleues (petit lot), 6 boules rouges (gros lot) et des boules blanches (perdu). On veut que la probabilité de gagner un lot (bleu ou rouge) soit exactement égale à 3/5.',
    question: 'Combien de boules blanches faut-il mettre dans l’urne ? Quelle sera alors la probabilité de remporter le gros lot ?',
    hints: [
      'Il y a 12 + 6 = 18 boules gagnantes, qui doivent représenter 3/5 du total.',
      'Si 3 parts (3/5) valent 18 boules, combien vaut 1 part (1/5) ? Puis les 5 parts ?',
      '1 part = 18 ÷ 3 = 6 boules → Total = 5 × 6 = 30 boules → donc 30 − 18 = 12 boules blanches.'
    ],
    solution: '18 boules gagnantes = 3/5 du total ⇒ total = (18 × 5) ÷ 3 = 30 boules. Il faut donc 30 − 18 = 12 boules blanches. P(gros lot) = 6/30 = 1/5 = 0,2 (20 %).'
  },
  {
    id: 'tc_barres_equipes', title: '11. Partage des fonds du voyage Erasmus+ (Modèles en barres)', ch: 'Modèles en barres • Ch. 19',
    skills: ['Représenter', 'Modéliser', 'Calculer'],
    context: 'Trois classes ont récolté ensemble 690 € pour le projet Erasmus+. La 4e B a récolté 50 € de plus que la 4e A, et la 4e C a récolté le double de la 4e A.',
    question: 'Quelle somme exacte chaque classe a-t-elle récoltée ?',
    hints: [
      'Représente la somme de la 4e A par 1 bloc x. Alors 4e B = 1 bloc x + 50 €, et 4e C = 2 blocs x.',
      'En tout, cela fait 4 blocs x + 50 € = 690 €.',
      'Retire 50 € (reste 640 €), puis partage en 4 parts égales : x = 640 ÷ 4 = 160 €.'
    ],
    solution: '4x + 50 = 690 ⇒ 4x = 640 ⇒ x = 160 €. Donc : 4e A = 160 €, 4e B = 210 € et 4e C = 320 €. Vérification : 160 + 210 + 320 = 690 € ✓ !'
  },
  {
    id: 'tc_fractions_budget', title: '12. Budget de la sortie scolaire (Fractions de reste)', ch: 'Fractions • Ch. 4',
    skills: ['Modéliser', 'Représenter', 'Calculer'],
    context: 'Sur le budget d’une sortie, 2/5 servent à payer le bus, 1/3 du RESTE sert pour les entrées du musée, et il reste enfin 160 € pour le goûter.',
    question: 'Quelle fraction du budget total représente le goûter ? Quel était le budget total de la sortie ?',
    hints: [
      'Après avoir payé 2/5 pour le bus, il reste 3/5 du budget total.',
      'Le musée coûte 1/3 de ce reste : (1/3) × (3/5) = 1/5 du budget total.',
      'Il reste donc 1 − 2/5 − 1/5 = 2/5 du budget pour le goûter, et ces 2/5 valent 160 € !'
    ],
    solution: 'Reste après bus = 3/5. Musée = (1/3)×(3/5) = 1/5. Goûter = 1 − 2/5 − 1/5 = 2/5 du total. Puisque 2/5 = 160 €, 1/5 = 80 € et le budget total (5/5) = 5 × 80 = 400 €.'
  },
  {
    id: 'tc13_thales_phare',
    title: 'La hauteur du phare de Sainte-Suzanne',
    ch: 'Thalès',
    skills: ['Modéliser', 'Représenter', 'Calculer', 'Communiquer'],
    context: 'Par temps ensoleillé, un élève de 1,60 m se place à 18 m du pied du phare. Son ombre mesure 2,40 m et le bout de son ombre coïncide exactement avec le bout de l’ombre du phare.',
    question: 'Quelle est la hauteur réelle du phare (arrondie au décimètre près) ?',
    hints: [
      'Les rayons du soleil sont parallèles : on obtient une configuration de Thalès avec deux triangles rectangles emboîtés.',
      'La distance totale entre le bout de l’ombre et le pied du phare est 2,40 + 18 = 20,40 m.',
      'Écris l’égalité des rapports : 2,40 / 20,40 = 1,60 / H, puis fais un produit en croix.'
    ],
    solution: 'Distance totale = 20,40 m. D’après Thalès : 2,40 / 20,40 = 1,60 / H → H = (20,40 × 1,60) ÷ 2,40 = 13,6 m.'
  },
  {
    id: 'tc14_cosinus_toit',
    title: 'La pente du toit en tôle à Saint-Pierre',
    ch: 'Cosinus',
    skills: ['Modéliser', 'Calculer', 'Raisonner'],
    context: 'Pour résister aux vents cycloniques, la charpente d’une maison a une demi-portée horizontale de 4,50 m et des chevrons (côté incliné) de longueur 5,20 m.',
    question: 'Quel est l’angle d’inclinaison du toit par rapport à l’horizontale (au degré près) ? Est-il conforme à la norme locale (entre 25° et 35°) ?',
    hints: [
      'Schématise un triangle rectangle : le côté horizontal (4,50 m) est adjacent à l’angle cherché, et le chevron (5,20 m) est l’hypoténuse.',
      'Calcule cos(α) = 4,50 ÷ 5,20 ≈ 0,8654.',
      'Utilise la touche arccos (cos⁻¹) de la calculatrice en mode Degrés.'
    ],
    solution: 'cos(α) = 4,50 / 5,20 ≈ 0,8654 → α = arccos(4,50 / 5,20) ≈ 30°. Comme 25° ≤ 30° ≤ 35°, la pente est parfaitement conforme.'
  },
  {
    id: 'tc15_relatifs_piton',
    title: 'Expédition météo au Piton des Neiges',
    ch: 'Nombres relatifs',
    skills: ['Chercher', 'Calculer', 'Communiquer'],
    context: 'À 16 h, au gîte de la Caverne Dufour (2 479 m), il fait +4 °C. Entre 16 h et 22 h, la température baisse de 1,5 °C par heure. Entre 22 h et 5 h, elle baisse encore de 0,5 °C par heure, puis remonte de 6,5 °C au lever du soleil à 8 h.',
    question: 'Quelle température fera-t-il à 5 h du matin, puis à 8 h ? À quel moment aura-t-il gelé (< 0 °C) ?',
    hints: [
      'De 16 h à 22 h, il y a 6 heures : calcule 4 + 6 × (−1,5).',
      'De 22 h à 5 h, il y a 7 heures : retranche encore 7 × 0,5 °C.',
      'À 8 h, ajoute +6,5 °C à la température de 5 h.'
    ],
    solution: 'À 22 h : 4 + 6 × (−1,5) = 4 − 9 = −5 °C (il gèle dès 19 h). À 5 h : −5 + 7 × (−0,5) = −8,5 °C. À 8 h : −8,5 + 6,5 = −2 °C.'
  },
  {
    id: 'tc16_puissances_stockage',
    title: 'Le disque dur du club photo du collège',
    ch: 'Puissances',
    skills: ['Modéliser', 'Calculer', 'Raisonner'],
    context: 'Le club photo stocke 2 400 photos de 4 Mo chacune et 35 vidéos de 120 Mo chacune sur une clé USB de 16 Go (1 Go = 10³ Mo).',
    question: 'La clé USB est-elle suffisante ? Donne l’espace occupé en Mo puis en Go, en notation scientifique.',
    hints: [
      'Calcule la taille totale des photos (2 400 × 4 Mo) et celle des vidéos (35 × 120 Mo).',
      'Additionne les deux tailles en Mo et compare avec 16 Go = 16 × 10³ Mo = 16 000 Mo.',
      'Écris la taille totale sous la forme a × 10ⁿ avec 1 ≤ a < 10.'
    ],
    solution: 'Photos = 9 600 Mo ; Vidéos = 4 200 Mo ; Total = 13 800 Mo = 1,38 × 10⁴ Mo = 13,8 Go = 1,38 × 10¹ Go. Comme 13,8 Go < 16 Go, la clé suffit (il reste 2,2 Go).'
  },
  {
    id: 'tc17_stats_bus',
    title: 'Ponctualité de la ligne Car Jaune',
    ch: 'Statistiques',
    skills: ['Chercher', 'Calculer', 'Communiquer'],
    context: 'Sur 7 trajets matinaux vers le collège, on relève les temps de parcours (en min) : 28 ; 35 ; 24 ; 42 ; 29 ; 31 ; 28.',
    question: 'Calcule la moyenne, la médiane et l’étendue de cette série. Le transporteur affirme « moins de 30 min dans au moins la moitié des cas » : a-t-il raison ?',
    hints: [
      'Range d’abord les 7 durées dans l’ordre croissant : 24 ; 28 ; 28 ; 29 ; 31 ; 35 ; 42.',
      'La médiane est la 4e valeur (le milieu) et l’étendue est Max − Min.',
      'La moyenne est la somme des 7 valeurs divisée par 7.'
    ],
    solution: 'Moyenne = 217 ÷ 7 = 31 min. Médiane = 29 min (4e valeur). Étendue = 42 − 24 = 18 min. Comme la médiane est 29 min (< 30 min), au moins la moitié des trajets durent moins de 30 min : il a raison !'
  },
  {
    id: 'tc18_probas_tombola',
    title: 'La tombola du voyage Erasmus+',
    ch: 'Probabilités',
    skills: ['Modéliser', 'Calculer', 'Raisonner'],
    context: 'Pour financer le voyage en Sicile, les 4e vendent 200 tickets : 1 gros lot, 9 paniers garnis, 30 lots surprise et le reste est perdant. Léa achète 1 ticket.',
    question: 'Quelle est la probabilité que Léa gagne un lot ? Quelle est la probabilité qu’elle ne gagne rien ? Combien de tickets faut-il vendre à 2 € pour récolter 320 € net après 80 € de frais ?',
    hints: [
      'Additionne d’abord tous les tickets gagnants : 1 + 9 + 30 = 40 tickets.',
      'P(gagner) = 40 / 200 (à simplifier), et P(perdre) = 1 − P(gagner).',
      'Pour 320 € net + 80 € de frais = 400 € de recette totale, divise par 2 €.'
    ],
    solution: 'Gagnants = 40/200 = 1/5 = 0,20 (20 %). Perdants = 1 − 0,20 = 0,80 (80 %). Recette nécessaire = 320 + 80 = 400 €, soit 400 ÷ 2 = 200 tickets (tous les tickets !).'
  },
  {
    id: 'tc19_arith_sachets',
    title: 'Les sachets de bonbons piment & samoussas',
    ch: 'Arithmétique',
    skills: ['Chercher', 'Raisonner', 'Calculer'],
    context: 'Pour la fête du collège, la cantine prépare 84 samoussas et 60 bonbons piment. On veut composer le plus grand nombre possible de barquettes identiques sans aucun reste.',
    question: 'Combien de barquettes peut-on préparer au maximum, et que contiendra chaque barquette ?',
    hints: [
      'Décompose 84 et 60 en produits de facteurs premiers.',
      'Repère les facteurs premiers communs pour trouver le plus grand diviseur commun (PGCD).',
      'Divise 84 et 60 par ce nombre de barquettes pour connaître le contenu d’une barquette.'
    ],
    solution: '84 = 2² × 3 × 7 et 60 = 2² × 3 × 5. PGCD(84 ; 60) = 2² × 3 = 12 barquettes maximum. Chaque barquette contient 84 ÷ 12 = 7 samoussas et 60 ÷ 12 = 5 bonbons piment.'
  },
  {
    id: 'tc20_fonctions_forfait',
    title: 'Choisir le meilleur abonnement cinéma',
    ch: 'Notion de fonction',
    skills: ['Modéliser', 'Représenter', 'Calculer', 'Raisonner'],
    context: 'Le cinéma Rex propose deux formules : Tarif A = 8,50 € la séance ; Tarif B = carte annuelle à 22 € puis 5,50 € la séance.',
    question: 'Exprime le prix payé f(x) et g(x) en fonction du nombre x de séances. À partir de combien de séances par an le Tarif B devient-il plus avantageux ?',
    hints: [
      'Tarif A : f(x) = 8,5x. Tarif B : g(x) = 5,5x + 22.',
      'Cherche pour quelle valeur de x on a 5,5x + 22 = 8,5x.',
      'Teste avec x = 7 puis x = 8 séances pour conclure proprement.'
    ],
    solution: 'f(x) = 8,5x et g(x) = 5,5x + 22. Égalité : 3x = 22 → x ≈ 7,33. Pour 7 séances : A = 59,50 € < B = 60,50 €. Pour 8 séances : B = 66 € < A = 68 €. Le Tarif B est plus avantageux dès 8 séances.'
  },
  {
    id: 'tc21_transformations_frise',
    title: 'Créer une frise de lambrequins créoles',
    ch: 'Transformations',
    skills: ['Représenter', 'Raisonner', 'Communiquer'],
    context: 'Un artisan découpe un motif de lambrequin en bois de largeur 15 cm et de hauteur 24 cm pour décorer une varangue de 4,80 m de long. Il répète le motif par translation horizontale, puis réalise un retour symétrique à l’angle.',
    question: 'Combien de motifs entiers composent la frise de 4,80 m ? Quelle translation permet de passer du 1er motif au 10e motif ?',
    hints: [
      'Convertis 4,80 m en centimètres : 480 cm.',
      'Divise 480 cm par la largeur d’un motif (15 cm).',
      'Pour passer du 1er au 10e motif, il y a 9 décalages (pas 10 !).'
    ],
    solution: '480 ÷ 15 = 32 motifs exacts. Du 1er au 10e motif, on effectue 9 translations de 15 cm, soit une translation horizontale de 9 × 15 = 135 cm (1,35 m).'
  },
  {
    id: 'tc22_triangles_egaux_pont',
    title: 'La charpente symétrique d’une passerelle',
    ch: 'Triangles égaux',
    skills: ['Raisonner', 'Représenter', 'Communiquer'],
    context: 'Sur le plan d’une passerelle, deux poutres [AB] et [CD] se coupent en leur milieu O. On sait que OA = OB = 2,6 m, OC = OD = 1,8 m et AC = 3,1 m.',
    question: 'Sans mesurer, explique pourquoi les triangles OAC et OBD sont égaux et déduis-en la longueur de la poutre [BD].',
    hints: [
      'Repère les longueurs égales données par le milieu O : OA = OB et OC = OD.',
      'Que peux-tu dire des angles AÔC et BÔD ? Ils sont opposés par le sommet !',
      'Applique le cas d’égalité CAC (deux côtés égaux et l’angle compris entre eux égal).'
    ],
    solution: 'OA = OB, OC = OD et AÔC = BÔD (opposés par le sommet). D’après le cas CAC, les triangles OAC et OBD sont égaux. Leurs côtés homologues sont égaux, donc BD = AC = 3,1 m.'
  },
  {
    id: 'tc23_cercle_antenne',
    title: 'Installer une borne Wi-Fi équidistante',
    ch: 'Milieux & Cercle circonscrit',
    skills: ['Modéliser', 'Représenter', 'Raisonner'],
    context: 'Trois salles informatiques A, B et C forment un triangle rectangle en A avec AB = 12 m et AC = 16 m. On veut poser une unique borne Wi-Fi à égale distance des trois salles.',
    question: 'Où exactement doit-on placer la borne ? Quelle distance la séparera de chacune des trois salles ?',
    hints: [
      'Le point équidistant des 3 sommets d’un triangle est le centre de son cercle circonscrit.',
      'Dans un triangle rectangle, le centre du cercle circonscrit est le MILIEU de l’hypoténuse [BC] !',
      'Calcule BC par Pythagore (12² + 16²), puis divise par 2 pour obtenir le rayon.'
    ],
    solution: 'BC² = 12² + 16² = 144 + 256 = 400 → BC = 20 m. La borne doit être placée au milieu de [BC], à 20 ÷ 2 = 10 m de chacune des trois salles.'
  },
  {
    id: 'tc24_scratch_polygone',
    title: 'Le robot traceur de l’atelier Scratch',
    ch: 'Scratch & Algo',
    skills: ['Modéliser', 'Chercher', 'Calculer', 'Communiquer'],
    context: 'Un script Scratch contient : « Répéter 6 fois : [Avancer de 45 pas ; Tourner à droite de ? degrés] ». L’élève souhaite tracer un hexagone régulier fermé, puis calculer son périmètre en cm (1 pas = 0,2 cm).',
    question: 'Quel angle de rotation doit-il saisir ? Quel est le périmètre total en cm, et comment modifier le script pour tracer un octogone régulier de même périmètre ?',
    hints: [
      'Pour fermer un polygone régulier, le lutin effectue un tour complet de 360° réparti sur 6 sommets.',
      'Calcule le périmètre en pas (6 × 45) puis convertis en cm (× 0,2).',
      'Pour un octogone (8 côtés) de même périmètre (270 pas), calcule 270 ÷ 8 pas et 360° ÷ 8.'
    ],
    solution: 'Angle hexagone = 360 ÷ 6 = 60°. Périmètre = 6 × 45 = 270 pas = 54 cm. Pour un octogone : « Répéter 8 fois : Avancer de 33,75 pas ; Tourner de 45° ».'
  }
];

const tcState = { idx: 0, themeFilter: 'all', hintsShown: 0, showSol: false, isStudent: false };

function openComplexTasksModal() {
  tcState.isStudent = false;
  tcState.hintsShown = 0;
  tcState.showSol = false;
  renderComplexTasksUI('tachesComplexesBody');
  const m = document.getElementById('tachesComplexesModal');
  if (m) m.classList.add('open');
}
function closeComplexTasksModal() {
  const m = document.getElementById('tachesComplexesModal');
  if (m) m.classList.remove('open');
}

function filterComplexTasks(themeVal, targetId) {
  tcState.themeFilter = themeVal || 'all';
  const filtered = tcState.themeFilter === 'all'
    ? COMPLEX_TASKS_4E.map((item, i) => ({ item, i }))
    : COMPLEX_TASKS_4E.map((item, i) => ({ item, i })).filter(x => x.item.ch === tcState.themeFilter);
  if (filtered.length) tcState.idx = filtered[0].i;
  tcState.hintsShown = 0;
  tcState.showSol = false;
  renderComplexTasksUI(targetId || 'tachesComplexesBody');
}

function selectComplexTask(idx, targetId) {
  tcState.idx = idx;
  tcState.hintsShown = 0;
  tcState.showSol = false;
  renderComplexTasksUI(targetId || 'tachesComplexesBody');
}

function renderComplexTasksUI(targetId = 'tachesComplexesBody') {
  const box = document.getElementById(targetId);
  if (!box) return;
  const t = COMPLEX_TASKS_4E[tcState.idx] || COMPLEX_TASKS_4E[0];
  const allSkills = ['Chercher', 'Modéliser', 'Représenter', 'Raisonner', 'Calculer', 'Communiquer'];

  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <select class="${tcState.isStudent ? 'auto-select' : 'hub-select'}" style="max-width:210px; font-weight:800;" onchange="filterComplexTasks(this.value, '${targetId}')">
        <option value="all" ${tcState.themeFilter === 'all' ? 'selected' : ''}>📚 Tous thèmes (${COMPLEX_TASKS_4E.length})</option>
        ${Array.from(new Set(COMPLEX_TASKS_4E.map(x => x.ch))).map(ch => `<option value="${escapeHtml(ch)}" ${tcState.themeFilter === ch ? 'selected' : ''}>${escapeHtml(ch)}</option>`).join('')}
      </select>
      <select class="${tcState.isStudent ? 'auto-select' : 'hub-select'}" style="flex:1; min-width:220px;" onchange="selectComplexTask(Number(this.value), '${targetId}')">
        ${COMPLEX_TASKS_4E.map((item, i) => ({ item, i })).filter(x => tcState.themeFilter === 'all' || x.item.ch === tcState.themeFilter).map(({ item, i }) => `<option value="${i}" ${i === tcState.idx ? 'selected' : ''}>${escapeHtml(item.title)} (${escapeHtml(item.ch)})</option>`).join('')}
      </select>
      ${!tcState.isStudent ? `<button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.82rem;" onclick="printComplexTaskPdf()">🖨️ PDF (Sujet + 3 Coups de pouce + Corrigé)</button>` : ''}
    </div>

    <div style="background:#ffffff; border:2px solid #6366f1; border-radius:16px; padding:18px; display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <strong style="font-size:1.12rem; color:#1e1b4b;">🧩 ${escapeHtml(t.title)}</strong>
        <span class="flash-cat-pill">${escapeHtml(t.ch)}</span>
      </div>
      <div style="font-size:0.96rem; line-height:1.55; color:#1e293b; background:#f8fafc; border-radius:10px; padding:12px 14px; border-left:4px solid #4f46e5;">
        ${escapeHtml(t.context)}
      </div>
      <div style="font-size:1.02rem; font-weight:900; color:#0f172a;">❓ ${escapeHtml(t.question)}</div>

      <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
        <span style="font-size:0.74rem; font-weight:900; color:#64748b;">6 compétences travaillées :</span>
        ${allSkills.map(sk => {
          const active = t.skills.includes(sk);
          return `<span style="font-size:0.74rem; font-weight:800; padding:2px 9px; border-radius:999px; background:${active ? '#dbeafe' : '#f1f5f9'}; color:${active ? '#1d4ed8' : '#94a3b8'}; border:1px solid ${active ? '#93c5fd' : '#e2e8f0'};">${active ? '✓ ' : ''}${sk}</span>`;
        }).join('')}
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" ${tcState.hintsShown >= 3 ? 'disabled' : ''} onclick="tcState.hintsShown=Math.min(3,tcState.hintsShown+1); renderComplexTasksUI('${targetId}');">
          💡 Révéler Coup de pouce ${Math.min(3, tcState.hintsShown + 1)} / 3
        </button>
        <button type="button" class="btn ${tcState.showSol ? 'btn-success' : 'btn-primary'}" onclick="tcState.showSol=!tcState.showSol; renderComplexTasksUI('${targetId}');">
          ${tcState.showSol ? '🙈 Masquer la solution' : '✅ Afficher la solution rédigée'}
        </button>
      </div>

      ${tcState.hintsShown > 0 ? `
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${t.hints.slice(0, tcState.hintsShown).map((h, i) => `
            <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-left:4px solid #f59e0b; border-radius:9px; padding:8px 12px; font-size:0.86rem; font-weight:700; color:#92400e;">
              <strong>💡 Coup de pouce n°${i + 1} :</strong> ${escapeHtml(h)}
            </div>`).join('')}
        </div>` : ''}

      ${tcState.showSol ? `
        <div style="background:#f0fdf4; border:2px solid #22c55e; border-radius:11px; padding:12px 14px; font-size:0.9rem; font-weight:700; color:#14532d; line-height:1.5;">
          <strong>✅ Correction rédigée :</strong><br>${escapeHtml(t.solution)}
        </div>` : ''}
    </div>`;
}

function printComplexTaskPdf() {
  const t = COMPLEX_TASKS_4E[tcState.idx] || COMPLEX_TASKS_4E[0];
  const css = `
    @page { size: A4 portrait; margin: 12mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .tc-box { border: 2px solid #1e3a8a; border-radius: 10px; padding: 14px 16px; margin-bottom: 12mm; }
    .tc-box h1 { margin: 0 0 6px 0; font-size: 14pt; color: #1e3a8a; }
    .tc-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; margin-bottom: 12mm; }
    .tc-card { border: 1.6px dashed #d97706; border-radius: 9px; padding: 9px 10px; background: #fffbeb; font-size: 8.8pt; }
    .tc-corr { border: 2px solid #16a34a; border-radius: 10px; padding: 12px 14px; background: #f0fdf4; page-break-before: always; }
  `;
  const body = `
    <div class="tc-box">
      <div style="display:flex; justify-content:space-between; font-size:8.5pt; color:#475569; margin-bottom:5px;">
        <strong>COLLÈGE PAUL HERMANN • TÂCHE COMPLEXE 4<sup>e</sup> (${escapeHtml(t.ch)})</strong><span>Îlot / Nom : ........................</span>
      </div>
      <h1>🧩 ${escapeHtml(t.title)}</h1>
      <p style="font-size:10.5pt; line-height:1.5;">${escapeHtml(t.context)}</p>
      <p style="font-size:11pt; font-weight:900;">❓ ${escapeHtml(t.question)}</p>
      <p style="font-size:8.5pt; color:#475569;"><em>Compétences : ${t.skills.join(' • ')}. Explique toute ta démarche (même si elle n’est pas terminée !).</em></p>
      <div style="height:68mm; border:1px dotted #94a3b8; border-radius:8px; margin-top:8px; padding:6px; font-size:8pt; color:#94a3b8;">Espace de recherche / schéma / calculs :</div>
    </div>
    <div style="font-size:8.5pt; font-weight:800; color:#92400e; margin-bottom:4px;">✂ CARTES « COUP DE POUCE » À DÉCOUPER (à distribuer aux îlots bloqués) :</div>
    <div class="tc-cards">
      ${t.hints.map((h, i) => `<div class="tc-card"><strong>💡 Coup de pouce n°${i + 1}</strong><hr style="border:none; border-top:1px solid #fcd34d;">${escapeHtml(h)}</div>`).join('')}
    </div>
    <div class="tc-corr">
      <h2 style="margin:0 0 8px 0; color:#065f46;">✅ CORRIGÉ ENSEIGNANT — ${escapeHtml(t.title)}</h2>
      <p style="font-size:10.5pt; line-height:1.55;">${escapeHtml(t.solution)}</p>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Tâche Complexe — ${escapeHtml(t.title)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 5. 🔺 PUZZLES « TARSIA / TRIOMINOS » (HEXAGONE 6 PIÈCES — PDF + ÉLÈVES)
 * ========================================================================== */
const TARSIA_BANKS = {
  relatifs: {
    label: '± Nombres relatifs',
    pairs: [
      ['−7 + 12', '5'], ['−4 − 9', '−13'], ['−3 × (−6)', '18'], ['−24 ÷ 4', '−6'],
      ['5 − (−4)', '9'], ['(−4)²', '16'], ['−4²', '−16'], ['−2 + 3 × (−4)', '−14']
    ]
  },
  fractions: {
    label: '🍰 Fractions',
    pairs: [
      ['1/2 + 1/4', '3/4'], ['1 − 2/5', '3/5'], ['2/3 × 3/5', '2/5'], ['1/2 ÷ 1/4', '2'],
      ['3/4 × 8', '6'], ['5/6 − 1/3', '1/2'], ['Inverse de 3/7', '7/3'], ['3/5 de 25', '15']
    ]
  },
  litteral: {
    label: '🔤 Calcul littéral',
    pairs: [
      ['3x + 5x', '8x'], ['3(x + 4)', '3x + 12'], ['−2(x − 5)', '−2x + 10'], ['4x × 2x', '8x²'],
      ['6x + 6', '6(x + 1)'], ['7x − 9x', '−2x'], ['x(x + 3)', 'x² + 3x'], ['5x + 2 − 2x', '3x + 2']
    ]
  },
  equations: {
    label: '⚖️ Équations',
    pairs: [
      ['3x = 18', 'x = 6'], ['x + 7 = 12', 'x = 5'], ['2x + 1 = 9', 'x = 4'], ['5x − 3 = 12', 'x = 3'],
      ['4x = −28', 'x = −7'], ['x − 4 = 11', 'x = 15'], ['3x + 2 = 2x + 9', 'x = 7'], ['2x = 1', 'x = 0,5']
    ]
  },
  puissances: {
    label: '🔟 Puissances & Carrés',
    pairs: [
      ['10³ × 10²', '10⁵'], ['10⁶ ÷ 10²', '10⁴'], ['(10²)³', '10⁶'], ['10⁰', '1'],
      ['2⁴', '16'], ['√144', '12'], ['10⁻²', '0,01'], ['3³', '27']
    ]
  },
  pourcentages: {
    label: '🏷️ Pourcentages & Coeff.',
    pairs: [
      ['+20 %', '× 1,2'], ['−20 %', '× 0,8'], ['+50 %', '× 1,5'], ['−25 %', '× 0,75'],
      ['+5 %', '× 1,05'], ['−10 %', '× 0,9'], ['25 % de 80', '20'], ['10 % de 350', '35']
    ]
  }
};

const tarsiaState = {
  theme: 'relatifs',
  pieces: [],
  slots: [],
  rots: [0,0,0,0,0,0],
  selSlot: null,
  solved: false,
  valCode: ''
};

function buildTarsiaPuzzle(themeKey) {
  const bank = TARSIA_BANKS[themeKey] || TARSIA_BANKS.relatifs;
  const six = shuffle([...bank.pairs]).slice(0, 6);
  const pieces = [];
  for (let i = 0; i < 6; i++) {
    const prevEdge = (i + 5) % 6;
    pieces.push({
      id: i,
      edges: [
        { text: six[prevEdge][1], pairId: prevEdge },
        { text: six[i][0],        pairId: i },
        { text: '★',              pairId: -1 }
      ]
    });
  }
  tarsiaState.theme = themeKey;
  tarsiaState.pieces = pieces;
  tarsiaState.slots = shuffle([0, 1, 2, 3, 4, 5]);
  tarsiaState.rots = Array.from({ length: 6 }, () => Math.floor(Math.random() * 3));
  tarsiaState.selSlot = null;
  tarsiaState.solved = false;
  tarsiaState.valCode = '';
}

function getSlotEdge(slotIdx, edgePos) {
  const pid = tarsiaState.slots[slotIdx];
  const rot = tarsiaState.rots[slotIdx] || 0;
  const piece = tarsiaState.pieces[pid];
  return piece.edges[(edgePos + rot) % 3];
}

function buildTarsiaHexSvg(assembledMode) {
  const cx = 220, cy = 200, R = 172;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const colors = ['#eff6ff','#f0fdf4','#fefce8','#faf5ff','#fff7ed','#fdf2f8'];
  let parts = '';
  let matchedInternal = 0;

  for (let s = 0; s < 6; s++) {
    const a0 = (-Math.PI / 2) + s * (Math.PI / 3);
    const a1 = a0 + (Math.PI / 3);
    const x1 = cx + R * Math.cos(a0), y1 = cy + R * Math.sin(a0);
    const x2 = cx + R * Math.cos(a1), y2 = cy + R * Math.sin(a1);

    const pid = assembledMode ? s : tarsiaState.slots[s];
    const eLeft  = assembledMode ? tarsiaState.pieces[s].edges[0] : getSlotEdge(s, 0);
    const eRight = assembledMode ? tarsiaState.pieces[s].edges[1] : getSlotEdge(s, 1);
    const eOut   = assembledMode ? tarsiaState.pieces[s].edges[2] : getSlotEdge(s, 2);

    const nextRightLeft = assembledMode ? tarsiaState.pieces[(s + 1) % 6].edges[0] : getSlotEdge((s + 1) % 6, 0);
    const edgeOk = eRight.pairId >= 0 && eRight.pairId === nextRightLeft.pairId && eRight.text !== nextRightLeft.text;
    if (edgeOk) matchedInternal++;

    const isSel = !assembledMode && tarsiaState.selSlot === s;
    const fill = isSel ? '#fef08a' : colors[pid % colors.length];
    const stroke = isSel ? '#d97706' : '#334155';

    const mxL = (cx + x1) / 2, myL = (cy + y1) / 2;
    const mxR = (cx + x2) / 2, myR = (cy + y2) / 2;
    const mxO = (x1 + x2) / 2, myO = (y1 + y2) / 2;
    const gX = (cx + x1 + x2) / 3, gY = (cy + y1 + y2) / 3;

    const pull = (mx, my, k = 0.34) => [mx + (gX - mx) * k, my + (gY - my) * k];
    const [txL, tyL] = pull(mxL, myL, 0.36);
    const [txR, tyR] = pull(mxR, myR, 0.36);
    const [txO, tyO] = pull(mxO, myO, 0.34);

    const clickAttr = assembledMode ? '' : `style="cursor:pointer;" onclick="clickStuTarsiaSlot(${s})"`;

    parts += `<g ${clickAttr}>
      <polygon points="${cx},${cy} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 3.5 : 2}"/>
      <text x="${txL.toFixed(1)}" y="${(tyL + 4).toFixed(1)}" text-anchor="middle" font-size="10.2" font-weight="900" fill="#1e3a8a">${esc(eLeft.text)}</text>
      <text x="${txR.toFixed(1)}" y="${(tyR + 4).toFixed(1)}" text-anchor="middle" font-size="10.2" font-weight="900" fill="#6b21a8">${esc(eRight.text)}</text>
      <text x="${txO.toFixed(1)}" y="${(tyO + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="${eOut.text === '★' ? '#94a3b8' : '#0f172a'}">${esc(eOut.text)}</text>
      <circle cx="${gX.toFixed(1)}" cy="${gY.toFixed(1)}" r="9" fill="rgba(15,23,42,0.08)"/>
      <text x="${gX.toFixed(1)}" y="${(gY + 3.5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="900" fill="#475569">${pid + 1}</text>
    </g>`;

    if (edgeOk && !assembledMode) {
      parts += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>`;
    }
  }

  return {
    matchedInternal,
    svg: `<svg viewBox="0 0 440 400" width="100%" style="max-width:430px; height:auto; display:block; margin:0 auto; font-family:system-ui,Arial,sans-serif;" xmlns="http://www.w3.org/2000/svg">${parts}</svg>`
  };
}

function openTarsiaModal() {
  if (!tarsiaState.pieces.length) buildTarsiaPuzzle(tarsiaState.theme);
  renderTarsiaTbiModal();
  const m = document.getElementById('tarsiaModal');
  if (m) m.classList.add('open');
}
function closeTarsiaModal() {
  const m = document.getElementById('tarsiaModal');
  if (m) m.classList.remove('open');
}

function renderTarsiaTbiModal() {
  const body = document.getElementById('tarsiaModalBody');
  if (!body) return;
  const built = buildTarsiaHexSvg(true);
  body.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <strong style="font-size:0.84rem;">Thème :</strong>
        <select class="hub-select" onchange="buildTarsiaPuzzle(this.value); renderTarsiaTbiModal();">
          ${Object.entries(TARSIA_BANKS).map(([k, v]) => `<option value="${k}" ${tarsiaState.theme === k ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-secondary" onclick="buildTarsiaPuzzle(tarsiaState.theme); renderTarsiaTbiModal();">🎲 Nouvelles paires</button>
      </div>
      <button type="button" class="btn btn-primary" onclick="printTarsiaPdf()">🖨️ Imprimer (Planche à découper + Corrigé)</button>
    </div>
    <div style="display:grid; grid-template-columns:minmax(280px, 430px) 1fr; gap:14px; align-items:center;">
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:14px; padding:10px;">
        ${built.svg}
        <div style="font-size:0.75rem; color:#64748b; text-align:center; font-weight:700;">Aperçu assemblé (les pièces sont mélangées sur la fiche élève à découper)</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <div style="font-weight:900; font-size:0.9rem; color:#1e1b4b;">🔗 6 paires reliées dans cet hexagone :</div>
        ${tarsiaState.pieces.map((p, i) => `
          <div style="background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #4f46e5; border-radius:8px; padding:6px 10px; font-size:0.84rem; font-weight:800;">
            Arête #${i + 1} : <span style="color:#6b21a8;">${escapeHtml(p.edges[1].text)}</span> ⟷ <span style="color:#15803d;">${escapeHtml(tarsiaState.pieces[(i + 1) % 6].edges[0].text)}</span>
          </div>`).join('')}
        <div style="font-size:0.78rem; color:#475569; margin-top:4px;">💡 Les 6 bords marqués « ★ » forment le contour extérieur de l’hexagone.</div>
      </div>
    </div>`;
}

function printTarsiaPdf() {
  if (!tarsiaState.pieces.length) buildTarsiaPuzzle(tarsiaState.theme);
  const bank = TARSIA_BANKS[tarsiaState.theme] || TARSIA_BANKS.relatifs;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const shuffledPieces = shuffle([...tarsiaState.pieces]);

  const drawSingleTriSvg = (p) => `
    <svg viewBox="0 0 220 195" width="76mm" height="67mm" xmlns="http://www.w3.org/2000/svg" style="font-family:Arial,sans-serif;">
      <polygon points="110,12 18,178 202,178" fill="#ffffff" stroke="#0f172a" stroke-width="2.2" stroke-dasharray="6,3"/>
      <text x="68" y="106" text-anchor="middle" font-size="13" font-weight="900" fill="#1e3a8a" transform="rotate(-60 68 106)">${esc(p.edges[0].text)}</text>
      <text x="152" y="106" text-anchor="middle" font-size="13" font-weight="900" fill="#6b21a8" transform="rotate(60 152 106)">${esc(p.edges[1].text)}</text>
      <text x="110" y="164" text-anchor="middle" font-size="14" font-weight="900" fill="#64748b">${esc(p.edges[2].text)}</text>
    </svg>`;

  const assembled = buildTarsiaHexSvg(true).svg;
  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .tp-page { page-break-after: always; }
    .tp-hdr { display: flex; justify-content: space-between; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 8px; }
    .tp-hdr h1 { margin: 0; font-size: 13.5pt; color: #1e3a8a; }
    .tp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; justify-items: center; margin-top: 8mm; }
  `;
  const body = `
    <div class="tp-page">
      <div class="tp-hdr"><h1>🔺 Puzzle Tarsia / Triominos 4<sup>e</sup> — ${escapeHtml(bank.label)}</h1><span>✂ À découper par îlot</span></div>
      <div style="font-size:9pt; color:#475569;">Découpe les 6 triangles puis assemble-les en <strong>Hexagone</strong> en faisant correspondre chaque calcul avec sa réponse (les étoiles ★ vont sur le bord extérieur) !</div>
      <div class="tp-grid">${shuffledPieces.map(drawSingleTriSvg).join('')}</div>
    </div>
    <div>
      <div class="tp-hdr"><h1 style="color:#065f46;">✅ CORRIGÉ ASSEMBLÉ — Tarsia (${escapeHtml(bank.label)})</h1><span>Hexagone 6 pièces</span></div>
      <div style="margin-top:14mm;">${assembled}</div>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Puzzle Tarsia 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

function clickStuTarsiaSlot(slotIdx) {
  if (tarsiaState.solved) return;
  if (tarsiaState.selSlot === null) {
    tarsiaState.selSlot = slotIdx;
    if (typeof stuGameBeep === 'function') stuGameBeep(520, 0.05);
  } else if (tarsiaState.selSlot === slotIdx) {
    tarsiaState.rots[slotIdx] = (tarsiaState.rots[slotIdx] + 1) % 3;
    if (typeof stuGameBeep === 'function') stuGameBeep(640, 0.06);
  } else {
    const a = tarsiaState.selSlot, b = slotIdx;
    [tarsiaState.slots[a], tarsiaState.slots[b]] = [tarsiaState.slots[b], tarsiaState.slots[a]];
    [tarsiaState.rots[a], tarsiaState.rots[b]] = [tarsiaState.rots[b], tarsiaState.rots[a]];
    tarsiaState.selSlot = null;
    if (typeof stuGameBeep === 'function') stuGameBeep(700, 0.06);
  }
  const chk = buildTarsiaHexSvg(false);
  if (chk.matchedInternal === 6) {
    tarsiaState.solved = true;
    tarsiaState.selSlot = null;
    if (typeof recordStuGameOutcome === 'function') {
      tarsiaState.valCode = recordStuGameOutcome('tarsia', true, 50, 6, 6);
    }
    if (typeof stuGameBeep === 'function') stuGameBeep(960, 0.18);
  }
  if (typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
}

function rotateSelectedStuTarsia() {
  if (tarsiaState.selSlot === null || tarsiaState.solved) return;
  tarsiaState.rots[tarsiaState.selSlot] = (tarsiaState.rots[tarsiaState.selSlot] + 1) % 3;
  const chk = buildTarsiaHexSvg(false);
  if (chk.matchedInternal === 6) {
    tarsiaState.solved = true;
    tarsiaState.selSlot = null;
    if (typeof recordStuGameOutcome === 'function') tarsiaState.valCode = recordStuGameOutcome('tarsia', true, 50, 6, 6);
  }
  if (typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
}

function renderStuTarsiaHtml() {
  if (!tarsiaState.pieces.length) buildTarsiaPuzzle('relatifs');
  const built = buildTarsiaHexSvg(false);
  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="buildTarsiaPuzzle(this.value); renderStudentGamesPanel();">
          ${Object.entries(TARSIA_BANKS).map(([k, v]) => `<option value="${k}" ${tarsiaState.theme === k ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
        <span class="passport-pill" style="background:#dcfce7; color:#166534;">✅ Arêtes justes : ${built.matchedInternal} / 6</span>
      </div>
      <div class="sg-bar-group">
        <button type="button" class="btn btn-primary" ${tarsiaState.selSlot === null || tarsiaState.solved ? 'disabled' : ''} onclick="rotateSelectedStuTarsia()">🔄 Pivoter triangle</button>
        <button type="button" class="btn btn-secondary" onclick="buildTarsiaPuzzle(tarsiaState.theme); renderStudentGamesPanel();">🎲 Nouveau puzzle</button>
      </div>
    </div>
    ${tarsiaState.solved ? `
      <div class="sg-end-card" style="padding:14px;">
        <div style="font-size:1.15rem; font-weight:900; color:#15803d;">🏆 HEXAGONE TARSIA ASSEMBLÉ (6/6 arêtes • +50 XP) !</div>
        ${tarsiaState.valCode ? `<div style="display:flex; gap:8px; justify-content:center; align-items:center; flex-wrap:wrap;"><span class="auto-code-box" style="margin:0; padding:5px 12px; font-size:0.86rem;">${escapeHtml(tarsiaState.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyTarCode" onclick="copyStuGameCode('${escapeHtml(tarsiaState.valCode)}','Puzzle Tarsia 4e','btnCopyTarCode')">📋 Copier code</button></div>` : ''}
      </div>` : ''}
    <div style="background:#ffffff; border:2px solid #cbd5e1; border-radius:16px; padding:14px; text-align:center;">
      ${built.svg}
      <div style="font-size:0.82rem; color:#475569; font-weight:700; margin-top:6px;">
        💡 Clique sur <strong>un triangle puis sur un autre</strong> pour les échanger. Clique <strong>deux fois sur le même triangle</strong> (ou sur 🔄 Pivoter) pour le faire tourner ! Les <strong>★</strong> vont à l’extérieur.
      </div>
    </div>`;
}

/* ==========================================================================
 * 6. 🔢 CARRÉS MAGIQUES 3×3 & SUDOMATHS 4×4 (TBI + ÉLÈVES + PDF 4/A4)
 * ========================================================================== */
const LO_SHU_BASE = [
  [[8,1,6],[3,5,7],[4,9,2]],
  [[4,9,2],[3,5,7],[8,1,6]],
  [[6,1,8],[7,5,3],[2,9,4]],
  [[2,7,6],[9,5,1],[4,3,8]]
];

function buildMagicSquareData(theme = 'relatifs') {
  const base = LO_SHU_BASE[Math.floor(Math.random() * LO_SHU_BASE.length)];
  const pk = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fR = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const fF = (n, d) => typeof pyrFmtFrac === 'function' ? pyrFmtFrac(n, d) : `${n}/${d}`;

  let grid, magicSumText, label;
  if (theme === 'fractions') {
    const den = pk([4, 5, 6]);
    const step = pk([1, 2]);
    const shift = pk([-3, -2, 0, 1]);
    grid = base.map(r => r.map(v => fF((v - 5) * step + shift, den)));
    magicSumText = fF(3 * shift, den);
    label = '🍰 Carré Magique Fractions';
  } else if (theme === 'entiers') {
    const a = pk([2, 3]);
    const b = pk([1, 2, 4, 5]);
    grid = base.map(r => r.map(v => String(v * a + b)));
    magicSumText = String(3 * (5 * a + b));
    label = '🔢 Carré Magique Entiers';
  } else {
    const a = pk([1, 2]);
    const shift = pk([-6, -5, -4, -3]);
    grid = base.map(r => r.map(v => fR((v + shift) * a)));
    magicSumText = fR(3 * ((5 + shift) * a));
    label = '± Carré Magique Relatifs';
  }
  const patterns = [
    ['0,0', '1,1', '0,2', '2,1'],
    ['0,1', '1,1', '2,0', '1,2'],
    ['0,0', '1,0', '1,1', '2,2']
  ];
  const given = new Set(pk(patterns));
  return { kind: 'magic', theme, label, size: 3, grid, given, magicSumText };
}

function buildSudomath4x4Data() {
  let g = [[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]];
  const perm = shuffle([1, 2, 3, 4]);
  g = g.map(r => r.map(v => perm[v - 1]));
  if (Math.random() < 0.5) [g[0], g[1]] = [g[1], g[0]];
  if (Math.random() < 0.5) [g[2], g[3]] = [g[3], g[2]];

  const cagesDef = [
    { cells: [[0,0],[0,1]], color: '#dbeafe' },
    { cells: [[0,2],[0,3],[1,3]], color: '#dcfce7' },
    { cells: [[1,0],[2,0]], color: '#fef3c7' },
    { cells: [[1,1],[1,2],[2,1]], color: '#f3e8ff' },
    { cells: [[2,2],[2,3],[3,3]], color: '#fee2e2' },
    { cells: [[3,0],[3,1],[3,2]], color: '#cffafe' }
  ];
  const cages = cagesDef.map((cg, idx) => ({
    id: idx,
    color: cg.color,
    cells: cg.cells,
    sum: cg.cells.reduce((s, [r, c]) => s + g[r][c], 0)
  }));
  const given = new Set(['0,0', '1,2', '2,3', '3,1']);
  return { kind: 'sudo', label: '🧩 Sudomath 4×4 (Sommes + 1 à 4)', size: 4, grid: g.map(r => r.map(String)), given, cages };
}

const magicSudoState = {
  kind: 'magic',
  theme: 'relatifs',
  data: null,
  inputs: {},
  status: {},
  solved: false,
  msg: '',
  teamIdx: 0,
  awarded: false,
  valCode: ''
};

function initMagicSudo(isStudent = false) {
  magicSudoState.data = magicSudoState.kind === 'sudo'
    ? buildSudomath4x4Data()
    : buildMagicSquareData(magicSudoState.theme);
  magicSudoState.inputs = {};
  magicSudoState.status = {};
  magicSudoState.solved = false;
  magicSudoState.awarded = false;
  magicSudoState.valCode = '';
  magicSudoState.msg = magicSudoState.kind === 'sudo'
    ? 'Place 1, 2, 3 et 4 une seule fois par ligne et par colonne en respectant la somme indiquée dans chaque zone colorée !'
    : `Complète la grille pour que chaque ligne, colonne et diagonale ait la somme magique : ${magicSudoState.data.magicSumText}`;
  if (isStudent && typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
  else if (typeof renderMagicSudoTbiUI === 'function') renderMagicSudoTbiUI();
}

function checkMagicSudo(isStudent = false) {
  const d = magicSudoState.data;
  if (!d) return;
  let tot = 0, ok = 0;
  const modeNorm = d.theme === 'fractions' ? 'fractions' : 'relatifs';
  for (let r = 0; r < d.size; r++) {
    for (let c = 0; c < d.size; c++) {
      const k = `${r},${c}`;
      if (d.given.has(k)) continue;
      tot++;
      const el = document.getElementById(`msIn_${r}_${c}`);
      const val = el ? el.value.trim() : (magicSudoState.inputs[k] || '');
      magicSudoState.inputs[k] = val;
      const uN = typeof normalizeCalcPyrAnswer === 'function' ? normalizeCalcPyrAnswer(val, modeNorm) : val;
      const eN = typeof normalizeCalcPyrAnswer === 'function' ? normalizeCalcPyrAnswer(d.grid[r][c], modeNorm) : d.grid[r][c];
      if (uN && uN === eN) { magicSudoState.status[k] = 'ok'; ok++; }
      else magicSudoState.status[k] = 'err';
    }
  }
  if (ok === tot) {
    magicSudoState.solved = true;
    magicSudoState.msg = `🏆 BRAVO ! Grille 100 % réussie (${ok}/${tot}) !`;
    if (isStudent && typeof recordStuGameOutcome === 'function') {
      magicSudoState.valCode = recordStuGameOutcome('magicsudo', true, 45, ok, tot);
      if (typeof stuGameBeep === 'function') stuGameBeep(950, 0.16);
    } else if (typeof playPickerWinner === 'function') playPickerWinner();
  } else {
    magicSudoState.msg = `🔍 ${ok} / ${tot} cases justes : corrige les cases en rouge !`;
    if (isStudent && typeof stuGameBeep === 'function') stuGameBeep(260, 0.1);
  }
  if (isStudent && typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
  else renderMagicSudoTbiUI();
}

function revealOneMagicSudoHint(isStudent = false) {
  const d = magicSudoState.data;
  if (!d || magicSudoState.solved) return;
  for (let r = 0; r < d.size; r++) {
    for (let c = 0; c < d.size; c++) {
      const k = `${r},${c}`;
      if (!d.given.has(k) && magicSudoState.status[k] !== 'ok') {
        magicSudoState.inputs[k] = d.grid[r][c];
        magicSudoState.status[k] = 'ok';
        magicSudoState.msg = `💡 Indice : la case (${r + 1} ; ${c + 1}) vaut ${d.grid[r][c]}.`;
        if (isStudent && typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
        else renderMagicSudoTbiUI();
        return;
      }
    }
  }
}

function buildMagicSudoBoardHtml(isStudent) {
  const d = magicSudoState.data;
  const cageColorMap = {}, cageTopLabel = {};
  if (d.kind === 'sudo' && d.cages) {
    d.cages.forEach(cg => {
      cg.cells.forEach(([r, c], idx) => {
        cageColorMap[`${r},${c}`] = cg.color;
        if (idx === 0) cageTopLabel[`${r},${c}`] = `Σ=${cg.sum}`;
      });
    });
  }
  return `
    <div class="ms-grid size-${d.size}">
      ${d.grid.map((row, r) => row.map((val, c) => {
        const k = `${r},${c}`;
        const bg = cageColorMap[k] || '';
        const badge = cageTopLabel[k] ? `<span class="ms-cage-tag">${cageTopLabel[k]}</span>` : '';
        if (d.given.has(k)) {
          return `<div class="ms-cell given" style="${bg ? `background:${bg};` : ''}">${badge}<span>${escapeHtml(val)}</span></div>`;
        }
        const st = magicSudoState.status[k] || '';
        return `<div class="ms-cell edit ${st}" style="${bg && !st ? `background:${bg};` : ''}">
          ${badge}
          <input type="text" id="msIn_${r}_${c}" class="ms-in" value="${escapeHtml(magicSudoState.inputs[k] || '')}" placeholder="?" oninput="magicSudoState.inputs['${k}']=this.value" onkeydown="if(event.key==='Enter') checkMagicSudo(${isStudent});">
        </div>`;
      }).join('')).join('')}
    </div>`;
}

function printMagicSudo4UpPdf() {
  const items = Array.from({ length: 4 }, () =>
    magicSudoState.kind === 'sudo' ? buildSudomath4x4Data() : buildMagicSquareData(magicSudoState.theme)
  );
  const mkTable = (d, showSol) => {
    const cMap = {}, cLbl = {};
    if (d.cages) d.cages.forEach(cg => cg.cells.forEach(([r, c], idx) => { cMap[`${r},${c}`] = cg.color; if (idx === 0) cLbl[`${r},${c}`] = `Σ=${cg.sum}`; }));
    return `<table class="msp-t">
      ${d.grid.map((row, r) => `<tr>${row.map((val, c) => {
        const k = `${r},${c}`;
        const bg = cMap[k] ? `background:${cMap[k]};` : (d.given.has(k) ? 'background:#eef2ff;' : '');
        const txt = (showSol || d.given.has(k)) ? escapeHtml(val) : '';
        return `<td style="${bg}"><div class="msp-tag">${cLbl[k] || ''}</div><b>${txt}</b></td>`;
      }).join('')}</tr>`).join('')}
    </table>`;
  };
  const css = `
    @page { size: A4 portrait; margin: 8mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .msp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; page-break-after: always; }
    .msp-card { border: 1.5px dashed #475569; border-radius: 10px; padding: 8px 10px; text-align: center; }
    .msp-t { border-collapse: collapse; margin: 8px auto; }
    .msp-t td { width: 17mm; height: 17mm; border: 1.5px solid #1e293b; text-align: center; vertical-align: middle; position: relative; font-size: 11pt; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .msp-tag { position: absolute; top: 1px; left: 2px; font-size: 6.5pt; font-weight: 800; color: #334155; }
  `;
  const mkPage = (showSol) => `
    <div class="msp-grid">
      ${items.map((d, i) => `
        <div class="msp-card">
          <div style="font-size:9pt; font-weight:900; color:${showSol ? '#065f46' : '#1e3a8a'};">${showSol ? '✅ CORRIGÉ' : ''} ${escapeHtml(d.label)} #${i + 1}</div>
          <div style="font-size:7.6pt; color:#475569;">${d.kind === 'sudo' ? 'Chiffres 1 à 4 par ligne/colonne + sommes Σ' : `Somme magique (lignes, col., diag.) = <strong>${escapeHtml(d.magicSumText)}</strong>`}</div>
          ${mkTable(d, showSol)}
        </div>`).join('')}
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${mkPage(false)}${mkPage(true)}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Carrés Magiques & Sudomaths 4e</title><style>${css}</style></head><body>${mkPage(false)}${mkPage(true)}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

function awardMagicSudoTbi() {
  if (magicSudoState.awarded || !magicSudoState.solved) return;
  const scores = ensureClassScores();
  while (scores.length <= magicSudoState.teamIdx) scores.push(0);
  addScoreToTeam(magicSudoState.teamIdx, 2);
  magicSudoState.awarded = true;
  toggleScoreboard(true);
  renderMagicSudoTbiUI();
}

function renderMagicSudoTbiUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!magicSudoState.data) { initMagicSudo(false); return; }
  const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${magicSudoState.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <select class="hub-select" onchange="magicSudoState.kind=this.value; initMagicSudo(false);">
            <option value="magic" ${magicSudoState.kind === 'magic' ? 'selected' : ''}>🔢 Carré Magique 3×3</option>
            <option value="sudo" ${magicSudoState.kind === 'sudo' ? 'selected' : ''}>🧩 Sudomath 4×4 (Zones Σ)</option>
          </select>
          ${magicSudoState.kind === 'magic' ? `
            <select class="hub-select" onchange="magicSudoState.theme=this.value; initMagicSudo(false);">
              <option value="relatifs" ${magicSudoState.theme === 'relatifs' ? 'selected' : ''}>± Nombres relatifs</option>
              <option value="fractions" ${magicSudoState.theme === 'fractions' ? 'selected' : ''}>🍰 Fractions</option>
              <option value="entiers" ${magicSudoState.theme === 'entiers' ? 'selected' : ''}>🔢 Entiers</option>
            </select>` : ''}
          <select class="hub-select" onchange="magicSudoState.teamIdx=Number(this.value)">${ilotOpts}</select>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" ${magicSudoState.solved ? 'disabled' : ''} onclick="revealOneMagicSudoHint(false)">💡 1 Indice</button>
          <button type="button" class="btn btn-secondary" onclick="printMagicSudo4UpPdf()">🖨️ PDF (4 grilles / A4)</button>
          <button type="button" class="btn btn-primary" onclick="initMagicSudo(false)">🎲 Nouvelle grille</button>
        </div>
      </div>

      <div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:18px; padding:20px 16px; display:flex; flex-direction:column; align-items:center; gap:14px;">
        <div style="font-size:0.94rem; font-weight:800; color:${magicSudoState.solved ? '#15803d' : 'var(--text-main)'}; text-align:center;">
          ${magicSudoState.kind === 'magic' ? `<span class="flash-cat-pill" style="margin-right:8px;">Somme magique = <strong>${escapeHtml(magicSudoState.data.magicSumText)}</strong></span>` : ''}
          ${magicSudoState.msg}
        </div>
        ${buildMagicSudoBoardHtml(false)}
        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
          ${!magicSudoState.solved
            ? `<button type="button" class="btn btn-success" style="padding:10px 24px; font-size:1rem;" onclick="checkMagicSudo(false)">✅ Vérifier la grille</button>`
            : `<button type="button" class="btn ${magicSudoState.awarded ? 'btn-success' : 'btn-flash'}" ${magicSudoState.awarded ? 'disabled' : ''} onclick="awardMagicSudoTbi()">${magicSudoState.awarded ? '✓ Crédité !' : `🏆 +2 pts à Îlot ${magicSudoState.teamIdx + 1}`}</button>
               <button type="button" class="btn btn-primary" onclick="initMagicSudo(false)">🎲 Rejouer</button>`}
        </div>
      </div>
    </div>`;
}

function renderStuMagicSudoHtml() {
  if (!magicSudoState.data) { initMagicSudo(true); return ''; }
  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="magicSudoState.kind=this.value; initMagicSudo(true);">
          <option value="magic" ${magicSudoState.kind === 'magic' ? 'selected' : ''}>🔢 Carré Magique 3×3</option>
          <option value="sudo" ${magicSudoState.kind === 'sudo' ? 'selected' : ''}>🧩 Sudomath 4×4 (Zones Σ)</option>
        </select>
        ${magicSudoState.kind === 'magic' ? `
          <select class="auto-select" onchange="magicSudoState.theme=this.value; initMagicSudo(true);">
            <option value="relatifs" ${magicSudoState.theme === 'relatifs' ? 'selected' : ''}>± Nombres relatifs</option>
            <option value="fractions" ${magicSudoState.theme === 'fractions' ? 'selected' : ''}>🍰 Fractions</option>
            <option value="entiers" ${magicSudoState.theme === 'entiers' ? 'selected' : ''}>🔢 Entiers</option>
          </select>` : ''}
      </div>
      <div class="sg-bar-group">
        <button type="button" class="btn btn-secondary" ${magicSudoState.solved ? 'disabled' : ''} onclick="revealOneMagicSudoHint(true)">💡 1 Indice</button>
        <button type="button" class="btn btn-secondary" onclick="initMagicSudo(true)">🎲 Nouvelle</button>
      </div>
    </div>
    <div class="sg-q-card" style="align-items:center;">
      <div style="font-size:0.88rem; font-weight:800; color:${magicSudoState.solved ? '#15803d' : '#334155'};">
        ${magicSudoState.kind === 'magic' ? `<span class="passport-pill" style="margin-right:6px;">Somme magique = <strong>${escapeHtml(magicSudoState.data.magicSumText)}</strong></span>` : ''}
        ${magicSudoState.msg}
      </div>
      ${buildMagicSudoBoardHtml(true)}
      <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; align-items:center;">
        ${!magicSudoState.solved
          ? `<button type="button" class="btn btn-success" onclick="checkMagicSudo(true)">✅ Vérifier ma grille</button>`
          : `${magicSudoState.valCode ? `<span class="auto-code-box" style="margin:0; padding:5px 12px; font-size:0.86rem;">${escapeHtml(magicSudoState.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyMsCode" onclick="copyStuGameCode('${escapeHtml(magicSudoState.valCode)}','Carré Magique / Sudomath','btnCopyMsCode')">📋 Copier code</button>` : ''}
             <button type="button" class="btn btn-primary" onclick="initMagicSudo(true)">🎲 Autre grille</button>`}
      </div>
    </div>`;
}
