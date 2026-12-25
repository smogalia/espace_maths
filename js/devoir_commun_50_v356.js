/* ==========================================================================
 * 📄 PRÉPARER LE DEVOIR COMMUN 4e (1h30 • /50 POINTS — SUJETS & CORRIGÉS PDF — v356)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 2 Devoirs Bilans Communs complets (2025–2026 & 2024–2025) en 8 exercices (/50 pts) :
 *     QCM justifié (/10), Calcul littéral (/6), Fractions (/4), Pythagore & Réciproque SVG (/7),
 *     Statistiques (/4), Blocs Scratch SVG (/4), Patron Tétraèdre (/6), Synthèse Graphique & Vitesse (/9)
 *   • Respecte le réglage Prof `PH_ACCESS.getDevoirCommunAccess()` (masquer/afficher côté élève)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const fr = (a, b) => `<span class="frac"><span class="num">${a}</span><span class="den">${b}</span></span>`;

  function buildScratchSvg(mul, addVal) {
    return `<svg viewBox="0 0 310 156" style="width:100%;max-width:290px;display:block;margin:6px 0;" role="img" aria-label="Script Scratch">
      <path d="M 6 16 Q 48 0 92 16 L 205 16 Q 211 16 211 22 L 211 36 L 6 36 Z" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/>
      <text x="16" y="29" font-size="11.5" font-weight="800" fill="#ffffff">quand ⚑ est cliqué</text>
      <rect x="6" y="38" width="292" height="25" rx="4" fill="#38bdf8" stroke="#0284c7" stroke-width="1.2"/>
      <text x="14" y="54" font-size="11" font-weight="800" fill="#ffffff">demander</text>
      <rect x="76" y="42" width="136" height="17" rx="8" fill="#ffffff"/>
      <text x="144" y="54" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">Choisis un nombre</text>
      <text x="218" y="54" font-size="11" font-weight="800" fill="#ffffff">et attendre</text>
      <rect x="6" y="65" width="210" height="25" rx="4" fill="#f97316" stroke="#c2410c" stroke-width="1.2"/>
      <text x="14" y="81" font-size="11" font-weight="800" fill="#ffffff">mettre [ x ▾ ] à</text>
      <rect x="118" y="69" width="66" height="17" rx="8" fill="#38bdf8" stroke="#0284c7"/>
      <text x="151" y="81" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffffff">réponse</text>
      <rect x="6" y="92" width="256" height="27" rx="4" fill="#f97316" stroke="#c2410c" stroke-width="1.2"/>
      <text x="14" y="109" font-size="11" font-weight="800" fill="#ffffff">mettre [ Résultat ▾ ] à</text>
      <rect x="154" y="96" width="96" height="19" rx="9" fill="#22c55e" stroke="#15803d"/>
      <circle cx="174" cy="105.5" r="8" fill="#f97316"/><text x="174" y="109" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">x</text>
      <text x="197" y="109" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">×</text>
      <circle cx="222" cy="105.5" r="8" fill="#ffffff"/><text x="222" y="109" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">${mul}</text>
      <rect x="6" y="121" width="222" height="25" rx="4" fill="#f97316" stroke="#c2410c" stroke-width="1.2"/>
      <text x="14" y="137" font-size="11" font-weight="800" fill="#ffffff">ajouter</text>
      <rect x="60" y="125" width="32" height="17" rx="8" fill="#ffffff"/>
      <text x="76" y="137" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">${addVal}</text>
      <text x="100" y="137" font-size="11" font-weight="800" fill="#ffffff">à [ Résultat ▾ ]</text>
    </svg>`;
  }

  function buildRampSvg(abTxt, bcTxt) {
    return `<svg viewBox="0 0 280 112" style="width:100%;max-width:260px;display:block;margin:6px auto;" role="img" aria-label="Rampe d'accès ABC">
      <polygon points="36,92 238,92 238,24" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
      <rect x="226" y="80" width="12" height="12" fill="none" stroke="#0f172a" stroke-width="1.6"/>
      <text x="24" y="96" font-size="11.5" font-weight="900">A</text>
      <text x="244" y="96" font-size="11.5" font-weight="900">B</text>
      <text x="244" y="24" font-size="11.5" font-weight="900">C</text>
      <text x="137" y="107" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1e3a8a">Sol : AB = ${abTxt}</text>
      <text x="246" y="60" font-size="10" font-weight="800" fill="#1e3a8a">Mur</text>
      <text x="246" y="72" font-size="10" font-weight="800" fill="#1e3a8a">${bcTxt}</text>
    </svg>`;
  }

  function buildGraphSvg(stepY, pts, showSol) {
    const x0 = 44, y0 = 158, w = 250, h = 132;
    let grid = '';
    for (let i = 0; i <= 25; i++) {
      const x = x0 + (i / 25) * w;
      const major = i % 5 === 0;
      grid += `<line x1="${x.toFixed(1)}" y1="${y0 - h}" x2="${x.toFixed(1)}" y2="${y0}" stroke="${major ? '#64748b' : '#cbd5e1'}" stroke-width="${major ? 1.1 : 0.6}" ${major ? '' : 'stroke-dasharray="3,2"'}/>`;
      if (major) grid += `<text x="${x.toFixed(1)}" y="${y0 + 14}" text-anchor="middle" font-size="9.5" font-weight="800">${i}</text>`;
    }
    const maxY = stepY * 4.5;
    for (let j = 0; j <= 4; j++) {
      const valY = j * stepY;
      const y = y0 - (valY / maxY) * h;
      grid += `<line x1="${x0}" y1="${y.toFixed(1)}" x2="${x0 + w}" y2="${y.toFixed(1)}" stroke="#64748b" stroke-width="1.1"/>`;
      grid += `<text x="${x0 - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="800">${valY}</text>`;
    }
    let sol = '';
    if (showSol && Array.isArray(pts)) {
      const pCoords = pts.map(([tx, dy]) => `${(x0 + (tx / 25) * w).toFixed(1)},${(y0 - (dy / maxY) * h).toFixed(1)}`);
      sol += `<polyline points="${pCoords.join(' ')}" fill="none" stroke="#dc2626" stroke-width="2.4"/>`;
      pts.forEach(([tx, dy]) => {
        sol += `<circle cx="${(x0 + (tx / 25) * w).toFixed(1)}" cy="${(y0 - (dy / maxY) * h).toFixed(1)}" r="3.6" fill="#dc2626"/>`;
      });
    }
    return `<svg viewBox="0 0 330 184" style="width:100%;max-width:340px;display:block;margin:8px auto;background:#ffffff;" role="img" aria-label="Repère Distance en fonction du Temps">
      ${grid}
      <line x1="${x0}" y1="${y0}" x2="${x0 + w + 14}" y2="${y0}" stroke="#0f172a" stroke-width="1.8"/>
      <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - h - 12}" stroke="#0f172a" stroke-width="1.8"/>
      <text x="${x0 + w + 16}" y="${y0 + 13}" font-size="9.5" font-weight="900">Temps (s)</text>
      <text x="6" y="${y0 - h - 14}" font-size="9.5" font-weight="900">Distance (m)</text>
      ${sol}
    </svg>`;
  }

  function buildTetraPatronSvg() {
    return `<svg viewBox="0 0 220 180" style="width:100%;max-width:190px;display:block;margin:6px auto;" role="img" aria-label="Patron d'un tétraèdre régulier">
      <polygon points="110,16 24,164 196,164" fill="#eef2ff" stroke="#1e3a8a" stroke-width="2"/>
      <polygon points="67,90 153,90 110,164" fill="#dbeafe" stroke="#1e3a8a" stroke-width="1.8" stroke-dasharray="5,3"/>
      <text x="110" y="114" text-anchor="middle" font-size="10" font-weight="900" fill="#1e3a8a">Base</text>
      <text x="66" y="176" text-anchor="middle" font-size="9.5" font-weight="900">4 cm</text>
      <text x="152" y="176" text-anchor="middle" font-size="9.5" font-weight="900">4 cm</text>
    </svg>`;
  }

  const EDITIONS = [
    {
      id: 'dc_2025_2026',
      year: '2025–2026',
      subtitle: 'Relatifs, Arithmétique, Fractions, Calcul littéral, Pythagore, Stats, Scratch, Tétraèdre, Proportionnalité & Vitesse',
      qcm: [
        { n: 1, q: 'Le résultat de −7 + 3 × (−4) est :', a: '16', b: '−19', c: '−40', ok: 'B (−19)', just: 'Multiplication prioritaire : 3 × (−4) = −12, puis −7 + (−12) = −19.' },
        { n: 2, q: 'La décomposition de 120 en produit de facteurs premiers est :', a: '2³ × 3 × 5', b: '10 × 12', c: '2² × 3 × 10', ok: 'A (2³ × 3 × 5)', just: '120 = 8 × 15 = 2³ × 3 × 5 (10 et 12 ne sont pas premiers).' },
        { n: 3, q: 'Lequel est à la fois un diviseur de 30 et un multiple de 3 ?', a: '10', b: '6', c: '9', ok: 'B (6)', just: '30 = 6 × 5 (diviseur de 30) et 6 = 3 × 2 (multiple de 3).' },
        { n: 4, q: `Le résultat du calcul ${fr(3, 4)} − ${fr(1, 4)} × ${fr(2, 5)} est :`, a: fr(1, 5), b: fr(13, 20), c: fr(1, 4), ok: `B (${fr(13, 20)})`, just: `${fr(3, 4)} − ${fr(2, 20)} = ${fr(15, 20)} − ${fr(2, 20)} = ${fr(13, 20)}.` },
        { n: 5, q: 'Le volume d’un cône de diamètre 24 cm et de hauteur 5 cm est :', a: '120π cm³', b: '240π cm³', c: '40π cm³', ok: 'B (240π cm³)', just: 'Rayon R = 24 ÷ 2 = 12 cm → V = (π × 12² × 5) ÷ 3 = 720π ÷ 3 = 240π cm³.' }
      ],
      ex2: { expr: 'A = −4(2x − 3)', x1: '−5', x2: fr(3, 2), c1: 'A = −4 × (2 × (−5) − 3) = −4 × (−13) = <strong>52</strong>.', c2: `A = −4 × (2 × ${fr(3, 2)} − 3) = −4 × (3 − 3) = <strong>0</strong>.`, c3: 'A = −4 × 2x + (−4) × (−3) = <strong>−8x + 12</strong>.' },
      ex3: { bQ: `B = ${fr(3, 4)} + ${fr(5, 12)}`, cQ: `C = ${fr(7, 5)} × ${fr(15, 14)}`, bC: `B = ${fr(9, 12)} + ${fr(5, 12)} = ${fr(14, 12)} = <strong>${fr(7, 6)}</strong>.`, cC: `C = ${fr('7 × 3 × 5', '5 × 7 × 2')} = <strong>${fr(3, 2)}</strong>.` },
      ex4: { ab: '4,8 m', bc: '1,4 m', q3: 'AC = 13 m, BC = 5 m et AB = 12 m', c1: 'ABC rectangle en B → AC² = 4,8² + 1,4² = 23,04 + 1,96 = 25 → <strong>AC = 5 m</strong>.', c2: 'Aire = (4,8 × 1,4) ÷ 2 = <strong>3,36 m²</strong>.', c3: 'AC² = 13² = 169 et AB² + BC² = 12² + 5² = 144 + 25 = 169 → égalité vérifiée : d’après la réciproque de Pythagore, <strong>oui, le mur est perpendiculaire au sol</strong>.' },
      ex5: { notes: '8 ; 12 ; 11 ; 15 ; 12 ; 14 ; 19', c1: '(8+12+11+15+12+14+19) ÷ 7 = 91 ÷ 7 = <strong>13</strong>.', c2: 'Série rangée : 8 ; 11 ; 12 ; <strong>12</strong> ; 14 ; 15 ; 19 → Médiane = <strong>12</strong> (au moins la moitié des notes sont ≤ 12 et au moins la moitié sont ≥ 12).' },
      ex6: { mul: 3, add: -5, n1: 2, target: 10, c1: '2 × 3 + (−5) = 6 − 5 = <strong>1</strong>.', c2: '3x − 5 = 10 → 3x = 15 → <strong>x = 5</strong>.' },
      ex7: { side: '4 cm' },
      ex8: { title: 'Le test de la trottinette électrique', stepY: 30, pts: [[0, 0], [5, 30], [10, 60], [15, 90], [20, 120]], vMs: 6, vKmh: '21,6', limit: 25, okReg: true }
    },
    {
      id: 'dc_2024_2025',
      year: '2024–2025',
      subtitle: 'Sujet d’entraînement bis (8 exercices / 50 points • 1h30) avec nouvelles données numériques',
      qcm: [
        { n: 1, q: 'Le résultat de −5 + 4 × (−3) est :', a: '3', b: '−17', c: '−27', ok: 'B (−17)', just: '4 × (−3) = −12, puis −5 + (−12) = −17.' },
        { n: 2, q: 'La décomposition de 90 en produit de facteurs premiers est :', a: '2 × 3² × 5', b: '9 × 10', c: '2 × 5 × 9', ok: 'A (2 × 3² × 5)', just: '90 = 2 × 45 = 2 × 9 × 5 = 2 × 3² × 5.' },
        { n: 3, q: 'Lequel est à la fois un diviseur de 36 et un multiple de 4 ?', a: '8', b: '12', c: '16', ok: 'B (12)', just: '36 = 12 × 3 et 12 = 4 × 3.' },
        { n: 4, q: `Le résultat du calcul ${fr(5, 6)} − ${fr(1, 6)} × ${fr(3, 5)} est :`, a: fr(2, 5), b: fr(11, 15), c: fr(1, 2), ok: `B (${fr(11, 15)})`, just: `${fr(5, 6)} − ${fr(3, 30)} = ${fr(25, 30)} − ${fr(3, 30)} = ${fr(22, 30)} = ${fr(11, 15)}.` },
        { n: 5, q: 'Le volume d’un cône de diamètre 12 cm et de hauteur 10 cm est :', a: '120π cm³', b: '360π cm³', c: '480π cm³', ok: 'A (120π cm³)', just: 'Rayon R = 6 cm → V = (π × 6² × 10) ÷ 3 = 360π ÷ 3 = 120π cm³.' }
      ],
      ex2: { expr: 'A = −3(2x − 5)', x1: '−4', x2: fr(5, 2), c1: 'A = −3 × (2 × (−4) − 5) = −3 × (−13) = <strong>39</strong>.', c2: `A = −3 × (2 × ${fr(5, 2)} − 5) = −3 × 0 = <strong>0</strong>.`, c3: 'A = <strong>−6x + 15</strong>.' },
      ex3: { bQ: `B = ${fr(2, 3)} + ${fr(5, 9)}`, cQ: `C = ${fr(9, 4)} × ${fr(8, 15)}`, bC: `B = ${fr(6, 9)} + ${fr(5, 9)} = <strong>${fr(11, 9)}</strong>.`, cC: `C = ${fr('3 × 3 × 4 × 2', '4 × 3 × 5')} = <strong>${fr(6, 5)}</strong>.` },
      ex4: { ab: '3,6 m', bc: '1,5 m', q3: 'AC = 17 m, BC = 8 m et AB = 15 m', c1: 'AC² = 3,6² + 1,5² = 12,96 + 2,25 = 15,21 → <strong>AC = 3,9 m</strong>.', c2: 'Aire = (3,6 × 1,5) ÷ 2 = <strong>2,7 m²</strong>.', c3: '17² = 289 et 8² + 15² = 64 + 225 = 289 → <strong>oui, angle droit en B</strong>.' },
      ex5: { notes: '9 ; 13 ; 10 ; 16 ; 11 ; 15 ; 17', c1: '91 ÷ 7 = <strong>13</strong>.', c2: 'Série rangée : 9 ; 10 ; 11 ; <strong>13</strong> ; 15 ; 16 ; 17 → Médiane = <strong>13</strong>.' },
      ex6: { mul: 4, add: -7, n1: 3, target: 21, c1: '3 × 4 − 7 = <strong>5</strong>.', c2: '4x − 7 = 21 → 4x = 28 → <strong>x = 7</strong>.' },
      ex7: { side: '4 cm' },
      ex8: { title: 'Le test du vélo électrique', stepY: 25, pts: [[0, 0], [5, 25], [10, 50], [15, 75], [20, 100]], vMs: 5, vKmh: '18', limit: 25, okReg: true }
    },
    {
      id: 'dc_2026_2027',
      year: '2026–2027',
      subtitle: 'Sujet complet n° 3 (8 exercices / 50 pts • 1h30) — inclut dépassement de vitesse réglementaire (28,8 > 25 km/h)',
      qcm: [
        { n: 1, q: 'Le résultat de −9 + 5 × (−3) est :', a: '12', b: '−24', c: '−12', ok: 'B (−24)', just: '5 × (−3) = −15, puis −9 + (−15) = −24.' },
        { n: 2, q: 'La décomposition de 180 en produit de facteurs premiers est :', a: '2² × 3² × 5', b: '10 × 18', c: '4 × 9 × 5', ok: 'A (2² × 3² × 5)', just: '180 = 4 × 45 = 2² × 3² × 5.' },
        { n: 3, q: 'Lequel est à la fois un diviseur de 42 et un multiple de 3 ?', a: '14', b: '6', c: '9', ok: 'B (6)', just: '42 = 6 × 7 (diviseur de 42) et 6 = 3 × 2 (multiple de 3).' },
        { n: 4, q: `Le résultat du calcul ${fr(5, 8)} − ${fr(1, 8)} × ${fr(4, 3)} est :`, a: fr(2, 3), b: fr(11, 24), c: fr(1, 2), ok: `B (${fr(11, 24)})`, just: `${fr(5, 8)} − ${fr(4, 24)} = ${fr(15, 24)} − ${fr(4, 24)} = ${fr(11, 24)}.` },
        { n: 5, q: 'Le volume d’un cône de diamètre 18 cm et de hauteur 8 cm est :', a: '216π cm³', b: '648π cm³', c: '864π cm³', ok: 'A (216π cm³)', just: 'Rayon R = 9 cm → V = (π × 9² × 8) ÷ 3 = 648π ÷ 3 = 216π cm³.' }
      ],
      ex2: { expr: 'A = −5(3x − 2)', x1: '−3', x2: fr(2, 3), c1: 'A = −5 × (3 × (−3) − 2) = −5 × (−11) = <strong>55</strong>.', c2: `A = −5 × (3 × ${fr(2, 3)} − 2) = −5 × 0 = <strong>0</strong>.`, c3: 'A = <strong>−15x + 10</strong>.' },
      ex3: { bQ: `B = ${fr(5, 6)} + ${fr(7, 18)}`, cQ: `C = ${fr(8, 9)} × ${fr(27, 16)}`, bC: `B = ${fr(15, 18)} + ${fr(7, 18)} = ${fr(22, 18)} = <strong>${fr(11, 9)}</strong>.`, cC: `C = ${fr('8 × 9 × 3', '9 × 8 × 2')} = <strong>${fr(3, 2)}</strong>.` },
      ex4: { ab: '3,0 m', bc: '1,6 m', q3: 'AC = 15 m, BC = 9 m et AB = 12 m', c1: 'AC² = 3² + 1,6² = 9 + 2,56 = 11,56 → <strong>AC = 3,4 m</strong>.', c2: 'Aire = (3 × 1,6) ÷ 2 = <strong>2,4 m²</strong>.', c3: '15² = 225 et 9² + 12² = 81 + 144 = 225 → <strong>oui, angle droit en B</strong>.' },
      ex5: { notes: '7 ; 11 ; 14 ; 15 ; 16 ; 18 ; 17', c1: '98 ÷ 7 = <strong>14</strong>.', c2: 'Série rangée : 7 ; 11 ; 14 ; <strong>15</strong> ; 16 ; 17 ; 18 → Médiane = <strong>15</strong>.' },
      ex6: { mul: 5, add: -8, n1: 4, target: 27, c1: '4 × 5 − 8 = <strong>12</strong>.', c2: '5x − 8 = 27 → 5x = 35 → <strong>x = 7</strong>.' },
      ex7: { side: '5 cm' },
      ex8: { title: 'Le test de la draisienne débridée', stepY: 40, pts: [[0, 0], [5, 40], [10, 80], [15, 120], [20, 160]], vMs: 8, vKmh: '28,8', limit: 25, okReg: false }
    }
  ];

  const LS_DC_KEY = 'ph_maths4e_dc50_v1';

  const ED_ANSWERS = {
    dc_2025_2026: {
      qcm: ['B', 'A', 'B', 'B', 'B'],
      ex2: { v1: '52', v2: '0', dev: '-8x + 12' },
      ex3: { b: ['7/6'], c: ['3/2', '1.5'] },
      ex4: { ac: '5', aire: '3.36', perp: 'oui' },
      ex5: { moy: '13', med: '12' },
      ex6: { r1: '1', x2: '5' },
      ex8: { prop: 'oui', vMs: '6', vKmh: '21.6', reg: 'oui' }
    },
    dc_2024_2025: {
      qcm: ['B', 'A', 'B', 'B', 'A'],
      ex2: { v1: '39', v2: '0', dev: '-6x + 15' },
      ex3: { b: ['11/9'], c: ['6/5', '1.2'] },
      ex4: { ac: '3.9', aire: '2.7', perp: 'oui' },
      ex5: { moy: '13', med: '13' },
      ex6: { r1: '5', x2: '7' },
      ex8: { prop: 'oui', vMs: '5', vKmh: '18', reg: 'oui' }
    },
    dc_2026_2027: {
      qcm: ['B', 'A', 'B', 'B', 'A'],
      ex2: { v1: '55', v2: '0', dev: '-15x + 10' },
      ex3: { b: ['11/9'], c: ['3/2', '1.5'] },
      ex4: { ac: '3.4', aire: '2.4', perp: 'oui' },
      ex5: { moy: '14', med: '15' },
      ex6: { r1: '12', x2: '7' },
      ex8: { prop: 'oui', vMs: '8', vKmh: '28.8', reg: 'non' }
    }
  };

  function normV(s) {
    return String(s == null ? '' : s).trim().toLowerCase()
      .replace(/\s+/g, '').replace(/,/g, '.').replace(/−|–/g, '-').replace(/^\+/, '')
      .replace(/(?:cm³|cm²|m²|km\/h|m\/s|cm|m|€|%|°)$/i, '');
  }
  function parseFrac(s) {
    const c = normV(s);
    const m = c.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (m) { const d = parseFloat(m[2]); return d ? parseFloat(m[1]) / d : NaN; }
    return /^-?\d+(?:\.\d+)?$/.test(c) ? parseFloat(c) : NaN;
  }
  function matchNum(u, exp, tol) {
    const un = normV(u);
    if (!un) return false;
    const list = Array.isArray(exp) ? exp : [exp];
    for (const e of list) {
      const en = normV(e);
      if (un === en) return true;
      const a = parseFrac(un), b = parseFrac(en);
      if (!isNaN(a) && !isNaN(b) && Math.abs(a - b) <= (tol || 0.06)) return true;
    }
    return false;
  }
  function matchLinExpr(u, exp) {
    const parse = (raw) => {
      let s = String(raw || '').trim().toLowerCase().replace(/^[a-z]\s*=\s*/, '').replace(/−|–/g, '-').replace(/×/g, '*').replace(/,/g, '.').replace(/\s+/g, '');
      if (!s || s.includes('(') || s.includes(')')) return null;
      const terms = s.match(/[+-]?[^+-]+/g);
      if (!terms || terms.join('') !== s) return null;
      let bx = 0, c = 0;
      for (const t of terms) {
        const m1 = t.match(/^([+-]?\d*(?:\.\d+)?)\*?x$/);
        if (m1) { const cs = m1[1]; bx += (cs === '' || cs === '+') ? 1 : (cs === '-' ? -1 : parseFloat(cs)); continue; }
        const m0 = t.match(/^([+-]?\d+(?:\.\d+)?)$/);
        if (m0) { c += parseFloat(m0[1]); continue; }
        return null;
      }
      return { bx: Math.round(bx * 100) / 100, c: Math.round(c * 100) / 100 };
    };
    const pu = parse(u), pe = parse(exp);
    return !!(pu && pe && Math.abs(pu.bx - pe.bx) < 1e-4 && Math.abs(pu.c - pe.c) < 1e-4);
  }

  function loadDcScores() {
    try { return JSON.parse(localStorage.getItem(LS_DC_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveDcScore(edId, pts50) {
    try {
      const all = loadDcScores();
      all[edId] = Math.max(Number(all[edId]) || 0, pts50);
      localStorage.setItem(LS_DC_KEY, JSON.stringify(all));
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
    } catch (e) {}
  }

  const dcState = {
    view: 'list', // 'list' | 'verify'
    edId: 'dc_2025_2026',
    vals: {},
    checked: false,
    score50: 0,
    resMap: {}
  };

  function printEditionPdf(edId, isCorrige, isAdapted) {
    const ed = EDITIONS.find(e => e.id === edId) || EDITIONS[0];
    const isAd = !!isAdapted && !isCorrige;
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    const css = `
      @page { size: A4 portrait; margin: 10mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: ${isAd ? '10.2pt' : '9.2pt'}; line-height: ${isAd ? '1.56' : '1.4'}; }
      .page { page-break-after: always; }
      .page:last-child { page-break-after: auto; }
      .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid ${isCorrige ? '#15803d' : (isAd ? '#0284c7' : '#1e3a8a')}; padding-bottom: 6px; margin-bottom: 9px; }
      .box { border: 1.3px solid #cbd5e1; border-left: 4.5px solid ${isCorrige ? '#16a34a' : (isAd ? '#0284c7' : '#1e3a8a')}; border-radius: 8px; padding: 8px 11px; margin-bottom: 8px; page-break-inside: avoid; }
      .ad-box { border: 1.5px solid #38bdf8; border-left: 5px solid #0284c7; background: #f0f9ff; border-radius: 8px; padding: 7px 10px; margin-bottom: 9px; font-size: 8.8pt; }
      .ad-hint { margin-top: 5px; padding: 4px 8px; background: #fffbeb; border-left: 3.5px solid #d97706; border-radius: 0 6px 6px 0; font-size: 8.6pt; color: #78350f; }
      table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 8.6pt; }
      th, td { border: 1px solid #94a3b8; padding: 4.5px 6px; text-align: center; }
      th { background: #eef2ff; color: #1e1b4b; font-weight: 900; }
      .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.05; font-size: 0.92em; }
      .frac .num { border-bottom: 1.2px solid #0f172a; padding: 0 2px; }
      .frac .den { padding: 0 2px; }
      .corr-line { background: #f0fdf4; border-left: 3px solid #16a34a; padding: 4px 8px; margin-top: 4px; color: #14532d; font-size: 8.7pt; }
      @media print { .no-print { display: none !important; } }
    `;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${isCorrige ? 'Corrigé' : (isAd ? 'Sujet Adapté' : 'Sujet')} Devoir Commun 4e (${ed.year})</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a;color:#fff;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>${isCorrige ? '✅ Corrigé Détaillé' : (isAd ? '🤝 Sujet Adapté (Dys / Coups de pouce)' : '📄 Sujet')} — Devoir Commun 4e ${ed.year} (1h30 • /50 pts)</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:900;cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>

      <div class="page">
        <div class="hdr">
          <div>
            <div style="font-size:8pt;font-weight:900;color:${isCorrige ? '#15803d' : (isAd ? '#0284c7' : '#1e3a8a')};text-transform:uppercase;">Collège Paul Hermann • Devoir Bilan Commun — Niveau 4<sup>e</sup> (${ed.year})${isAd ? ' • VERSION ADAPTÉE' : ''}</div>
            <h1 style="margin:2px 0;font-size:14pt;">${isCorrige ? '✅ CORRIGÉ OFFICIEL' : 'ÉPREUVE DE MATHÉMATIQUES'} — Durée : 1h30 • Total : 50 points</h1>
            <div style="font-size:8.2pt;color:#475569;font-weight:700;">Calculatrice autorisée • Toutes les réponses doivent être justifiées • Clarté de rédaction prise en compte</div>
          </div>
          <img src="${logoUrl}" alt="CPH" style="height:13mm;border-radius:4px;">
        </div>

        ${isAd ? `<div class="ad-box"><strong>🧰 Boîte à outils 4<sup>e</sup> :</strong> • Pythagore : Hyp² = c₁² + c₂² (puis √) • Cône : V = (π × R² × h) ÷ 3 (avec R = Diamètre ÷ 2) • Aire triangle = (base × h) ÷ 2 • Vitesse : v = d ÷ t et m/s → km/h (× 3,6).</div>` : ''}

        <div class="box">
          <strong>Exercice 1 : QCM justifié (10 points)</strong>
          <div style="font-size:8.3pt;margin-bottom:4px;">Pour chaque ligne, une seule réponse est exacte. Recopie la bonne réponse et justifie-la par une phrase ou un calcul.</div>
          <table>
            <thead><tr><th>N°</th><th style="text-align:left;">Question</th><th>Réponse A</th><th>Réponse B</th><th>Réponse C</th></tr></thead>
            <tbody>
              ${ed.qcm.map(r => `<tr><td><strong>${r.n}</strong></td><td style="text-align:left;">${r.q}</td><td>${r.a}</td><td>${r.b}</td><td>${r.c}</td></tr>`).join('')}
            </tbody>
          </table>
          ${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> Q1 : la multiplication est prioritaire ! Q2 : tous les facteurs doivent être PREMIERS. Q5 : attention, on donne le DIAMÈTRE (divise par 2 pour avoir le rayon R !).</div>` : ''}
          ${isCorrige ? ed.qcm.map(r => `<div class="corr-line"><strong>Q${r.n} → ${r.ok}</strong> : ${r.just}</div>`).join('') : ''}
        </div>

        <div class="box">
          <strong>Exercice 2 : Calcul littéral (6 points)</strong>
          <div>On considère l’expression suivante : <strong>${ed.ex2.expr}</strong>.</div>
          <div>1. Calculer la valeur de A pour x = ${ed.ex2.x1} <em>(2 pts)</em> &nbsp;•&nbsp; 2. Pour x = ${ed.ex2.x2} <em>(2 pts)</em> &nbsp;•&nbsp; 3. Développer et réduire A <em>(2 pts)</em>.</div>
          ${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> Pense aux parenthèses pour le nombre négatif. Pour développer : k(a − b) = ka − kb (attention au double moins (−)×(−) = +).</div>` : ''}
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex2.c1}<br>2) ${ed.ex2.c2}<br>3) ${ed.ex2.c3}</div>` : ''}
        </div>

        <div class="box">
          <strong>Exercice 3 : Calcul fractionnaire (4 points)</strong>
          <div>Calculer et donner le résultat sous forme de fraction irréductible (étapes exigées) : &nbsp; 1. <strong>${ed.ex3.bQ}</strong> <em>(2 pts)</em> &nbsp;•&nbsp; 2. <strong>${ed.ex3.cQ}</strong> <em>(2 pts)</em>.</div>
          ${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> Pour additionner B, mets d’abord au MÊME dénominateur. Pour multiplier C, multiplie num×num et dén×dén puis simplifie !</div>` : ''}
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex3.bC} &nbsp;•&nbsp; 2) ${ed.ex3.cC}</div>` : ''}
        </div>
      </div>

      <div class="page">
        <div class="box">
          <strong>Exercice 4 : La rampe d’accès (7 points)</strong>
          <div>On modélise une rampe d’accès par le triangle ABC rectangle en B (AB = ${ed.ex4.ab} au sol, BC = ${ed.ex4.bc} contre le mur).</div>
          ${buildRampSvg(ed.ex4.ab, ed.ex4.bc)}
          <div>1. Calculer la longueur AC de la rampe <em>(2 pts)</em>. &nbsp;2. Calculer l’aire du triangle ABC en m² <em>(2 pts)</em>.<br>3. Une autre rampe a pour mesures ${ed.ex4.q3}. Le mur est-il parfaitement perpendiculaire au sol ? Justifier <em>(3 pts)</em>.</div>
          ${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> 1) Pythagore (hypoténuse → addition + puis √). 2) Aire = (AB × BC) ÷ 2. 3) Calcule SÉPARÉMENT AC² d’une part et AB² + BC² d’autre part !</div>` : ''}
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex4.c1}<br>2) ${ed.ex4.c2}<br>3) ${ed.ex4.c3}</div>` : ''}
        </div>

        <div class="box">
          <strong>Exercice 5 : Statistiques (4 points)</strong>
          <div>Notes d’un élève : <strong>${ed.ex5.notes}</strong>.<br>1. Calculer la note moyenne <em>(2 pts)</em>. &nbsp;2. Déterminer la note médiane et interpréter le résultat <em>(2 pts)</em>.</div>
          ${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> 1) Moyenne = somme des 7 notes ÷ 7. 2) RANGE d’abord les 7 notes dans l’ordre croissant puis prends la 4ᵉ valeur !</div>` : ''}
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex5.c1}<br>2) ${ed.ex5.c2}</div>` : ''}
        </div>

        <div class="box">
          <strong>Exercice 6 : Algorithmique Scratch (4 points)</strong>
          ${buildScratchSvg(ed.ex6.mul, ed.ex6.add)}
          <div>1. Quel résultat obtient-on si l’on choisit <strong>${ed.ex6.n1}</strong> au départ ? <em>(2 pts)</em> &nbsp;•&nbsp; 2. Quel nombre choisir pour obtenir <strong>${ed.ex6.target}</strong> ? <em>(2 pts)</em></div>
          ${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> 2) Remonte le programme à l’envers : ajoute ${Math.abs(ed.ex6.add)}, puis divise par ${ed.ex6.mul} !</div>` : ''}
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex6.c1} &nbsp;•&nbsp; 2) ${ed.ex6.c2}</div>` : ''}
        </div>

        <div class="box">
          <strong>Exercice 7 : Patron d’un tétraèdre régulier (6 points)</strong>
          <div>Un tétraèdre régulier est une pyramide à base triangulaire dont toutes les faces sont des triangles équilatéraux. Construire un patron d’arête <strong>${ed.ex7.side}</strong> en laissant apparents les traits de construction au compas.</div>
          ${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> Trace un grand triangle équilatéral de côté double (2 × ${ed.ex7.side}) au compas, puis relie les milieux des 3 côtés : cela forme 4 triangles équilatéraux identiques !</div>` : ''}
          ${isCorrige ? `<div class="corr-line">Patron composé de 4 triangles équilatéraux de côté ${ed.ex7.side} :${buildTetraPatronSvg()}</div>` : ''}
        </div>
      </div>

      <div class="page">
        <div class="box">
          <strong>Exercice 8 : ${esc(ed.ex8.title)} (9 points)</strong>
          <table>
            <tr><th>Temps (s)</th>${ed.ex8.pts.map(p => `<td>${p[0]}</td>`).join('')}</tr>
            <tr><th>Distance (m)</th>${ed.ex8.pts.map(p => `<td>${p[1]}</td>`).join('')}</tr>
          </table>
          <div><strong>1. Représentation graphique (2 pts) :</strong> Placer les points dans le repère ci-dessous puis les relier.</div>
          ${buildGraphSvg(ed.ex8.stepY, ed.ex8.pts, isCorrige)}
          <div><strong>2. Proportionnalité (2 pts) :</strong> La distance est-elle proportionnelle au temps ? Justifier à l’aide du graphique.<br>
          <strong>3. Vitesse en m/s (2 pts) :</strong> Montrer par le calcul que la vitesse moyenne est de <strong>${ed.ex8.vMs} m/s</strong>.<br>
          <strong>4. Réglementation (3 pts) :</strong> La vitesse est limitée à <strong>${ed.ex8.limit} km/h</strong>. Convertir en km/h et conclure.</div>
          ${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> 2) Regarde si les points sont alignés AVEC l’origine (0 ; 0). 3) v = d ÷ t. 4) Pour passer de m/s en km/h, multiplie par 3,6 puis compare à ${ed.ex8.limit} km/h !</div>` : ''}
          ${isCorrige ? `<div class="corr-line">2) Les points sont alignés avec l’origine (0 ; 0) du repère → <strong>oui, il y a proportionnalité</strong>.<br>3) v = d ÷ t = ${ed.ex8.pts[4][1]} ÷ ${ed.ex8.pts[4][0]} = <strong>${ed.ex8.vMs} m/s</strong>.<br>4) ${ed.ex8.vMs} × 3,6 = <strong>${ed.ex8.vKmh} km/h</strong> ${ed.ex8.okReg ? `&lt; ${ed.ex8.limit} km/h → <strong>oui, la réglementation est respectée</strong> ✓.` : `&gt; ${ed.ex8.limit} km/h → <strong>non, la réglementation n’est PAS respectée</strong> (excès de vitesse) !`}</div>` : ''}
        </div>
      </div>
    </body></html>`;

    const w = window.open('', '_blank', 'width=940,height=840');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); w.focus(); }
  }

  function verifyDcInteractive() {
    const ed = EDITIONS.find(e => e.id === dcState.edId) || EDITIONS[0];
    const key = ED_ANSWERS[ed.id];
    if (!key) return;
    const v = dcState.vals, r = {};
    let pts = 0;

    // Ex 1: 5 QCM x 2 pts = 10 pts
    key.qcm.forEach((ans, i) => {
      const ok = String(v[`qcm_${i}`] || '').toUpperCase() === ans;
      r[`qcm_${i}`] = ok;
      if (ok) pts += 2;
    });
    // Ex 2: 2 + 2 + 2 = 6 pts
    r.ex2_1 = matchNum(v.ex2_1, key.ex2.v1, 0.05); if (r.ex2_1) pts += 2;
    r.ex2_2 = matchNum(v.ex2_2, key.ex2.v2, 0.05); if (r.ex2_2) pts += 2;
    r.ex2_3 = matchLinExpr(v.ex2_3, key.ex2.dev);  if (r.ex2_3) pts += 2;
    // Ex 3: 2 + 2 = 4 pts
    r.ex3_1 = matchNum(v.ex3_1, key.ex3.b, 0.02); if (r.ex3_1) pts += 2;
    r.ex3_2 = matchNum(v.ex3_2, key.ex3.c, 0.02); if (r.ex3_2) pts += 2;
    // Ex 4: 2 + 2 + 3 = 7 pts
    r.ex4_1 = matchNum(v.ex4_1, key.ex4.ac, 0.08);   if (r.ex4_1) pts += 2;
    r.ex4_2 = matchNum(v.ex4_2, key.ex4.aire, 0.08); if (r.ex4_2) pts += 2;
    r.ex4_3 = String(v.ex4_3 || '').toLowerCase() === key.ex4.perp; if (r.ex4_3) pts += 3;
    // Ex 5: 2 + 2 = 4 pts
    r.ex5_1 = matchNum(v.ex5_1, key.ex5.moy, 0.1); if (r.ex5_1) pts += 2;
    r.ex5_2 = matchNum(v.ex5_2, key.ex5.med, 0.1); if (r.ex5_2) pts += 2;
    // Ex 6: 2 + 2 = 4 pts
    r.ex6_1 = matchNum(v.ex6_1, key.ex6.r1, 0.05); if (r.ex6_1) pts += 2;
    r.ex6_2 = matchNum(v.ex6_2, key.ex6.x2, 0.05); if (r.ex6_2) pts += 2;
    // Ex 7 (auto-évaluation papier : 0, 3 ou 6 pts)
    const p7 = Math.max(0, Math.min(6, Number(v.ex7_self) || 0));
    r.ex7_pts = p7; pts += p7;
    // Ex 8 (graphique auto-éval 0/2 + prop 2 + vMs 2 + vKmh 1.5 + reg 1.5 = 9 pts)
    const p8g = Math.max(0, Math.min(2, Number(v.ex8_g) || 0));
    r.ex8_g = p8g; pts += p8g;
    r.ex8_2 = String(v.ex8_2 || '').toLowerCase() === key.ex8.prop; if (r.ex8_2) pts += 2;
    r.ex8_3 = matchNum(v.ex8_3, key.ex8.vMs, 0.05); if (r.ex8_3) pts += 2;
    r.ex8_4a = matchNum(v.ex8_4a, key.ex8.vKmh, 0.1); if (r.ex8_4a) pts += 1.5;
    r.ex8_4b = String(v.ex8_4b || '').toLowerCase() === key.ex8.reg; if (r.ex8_4b) pts += 1.5;

    dcState.checked = true;
    dcState.score50 = Math.round(pts * 10) / 10;
    dcState.resMap = r;
    saveDcScore(ed.id, dcState.score50);

    try {
      const pct = Math.round((dcState.score50 / 50) * 100);
      if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(3);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_devoir_commun_50', Math.round(dcState.score50), pct);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('DEVOIR_COMMUN_50', ed.year, Math.round(dcState.score50), 50, pct);
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
    renderDcModal();
  }

  function closeModal() { try{ if(window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop(); }catch(e){} const ov = document.getElementById('phDevoirCommunOverlay'); if (ov) ov.style.display = 'none'; }

  function renderDcModal() {
    const ov = document.getElementById('phDevoirCommunOverlay');
    if (!ov) return;
    const isTeacher = !!(document.getElementById('viewHub') || document.getElementById('hubHomeView'));
    const dcAccess = (window.PH_ACCESS && window.PH_ACCESS.getDevoirCommunAccess) ? window.PH_ACCESS.getDevoirCommunAccess() : { visible: true, corrige: true };
    const allowCorr = isTeacher || dcAccess.corrige;
    const savedScores = loadDcScores();

    if (dcState.view === 'verify') {
      const ed = EDITIONS.find(e => e.id === dcState.edId) || EDITIONS[0];
      const v = dcState.vals, r = dcState.resMap;
      const note20 = Math.round((dcState.score50 / 50) * 20 * 2) / 2;
      const badge = (ok, pt) => dcState.checked
        ? `<span style="margin-left:6px; font-size:0.78rem; font-weight:900; color:${ok ? '#15803d' : '#b91c1c'};">${ok ? `✅ +${String(pt).replace('.', ',')} pts` : '❌ 0 pt'}</span>`
        : '';

      ov.innerHTML = `<div class="v195-modal-card pds-modal-card" style="max-width:820px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:2px solid #6d28d9; padding-bottom:8px;">
          <div>
            <strong style="font-size:1.06rem; color:#6d28d9;">📝 Vérification interactive — Devoir Commun ${ed.year} (/50 pts)</strong>
            <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Rédige d’abord l’épreuve sur copie double (1h30), puis saisis uniquement tes résultats finaux ci-dessous.</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#phDcVerifyBody', this)">🔊 Écouter</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_DC50_356._back()">← Liste des sujets</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="window.PH_DC50_356.close()">✕ Fermer</button>
          </div>
        </div>

        <div id="phDcVerifyBody" style="display:flex; flex-direction:column; gap:10px;">
          <div class="pds-ds-exo">
            <strong style="color:#6d28d9;">Exercice 1 • QCM justifié (10 pts)</strong>
            <div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
              ${ed.qcm.map((q, i) => `<div class="pds-ds-sub ${dcState.checked ? (r[`qcm_${i}`] ? 'is-ok' : 'is-ko') : ''}">
                <div style="font-size:0.84rem; font-weight:700;">Q${q.n}. ${q.q} ${badge(r[`qcm_${i}`], 2)}</div>
                <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
                  ${[['A', q.a], ['B', q.b], ['C', q.c]].map(([L, txt]) => `<label class="pds-chk-pill"><input type="radio" name="dc_qcm_${i}" ${v[`qcm_${i}`] === L ? 'checked' : ''} onchange="window.PH_DC50_356._val('qcm_${i}', '${L}')"> ${L} : ${txt}</label>`).join('')}
                </div>
                ${dcState.checked && allowCorr ? `<div style="margin-top:4px; font-size:0.78rem; color:#14532d; font-weight:700;">Corrigé : ${q.ok} — ${q.just}</div>` : ''}
              </div>`).join('')}
            </div>
          </div>

          <div class="pds-ds-exo">
            <strong style="color:#6d28d9;">Exercice 2 • Calcul littéral : ${ed.ex2.expr} (6 pts)</strong>
            <div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
              <div class="pds-ds-sub ${dcState.checked ? (r.ex2_1 ? 'is-ok' : 'is-ko') : ''}">1) Pour x = ${ed.ex2.x1} : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:110px;" value="${esc(v.ex2_1 || '')}" oninput="window.PH_DC50_356._val('ex2_1', this.value)"> ${badge(r.ex2_1, 2)}</div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex2_2 ? 'is-ok' : 'is-ko') : ''}">2) Pour x = ${ed.ex2.x2} : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:110px;" value="${esc(v.ex2_2 || '')}" oninput="window.PH_DC50_356._val('ex2_2', this.value)"> ${badge(r.ex2_2, 2)}</div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex2_3 ? 'is-ok' : 'is-ko') : ''}">3) Forme développée et réduite (saisie libre) : <input type="text" class="auto-draft-input" style="width:170px;" placeholder="Ex : -8x + 12" value="${esc(v.ex2_3 || '')}" oninput="window.PH_DC50_356._val('ex2_3', this.value)"> ${badge(r.ex2_3, 2)}</div>
              ${dcState.checked && allowCorr ? `<div style="font-size:0.79rem; color:#14532d; font-weight:700;">Corrigé : 1) ${ed.ex2.c1} • 2) ${ed.ex2.c2} • 3) ${ed.ex2.c3}</div>` : ''}
            </div>
          </div>

          <div class="pds-ds-exo">
            <strong style="color:#6d28d9;">Exercice 3 • Fractions irréductibles (4 pts)</strong>
            <div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
              <div class="pds-ds-sub ${dcState.checked ? (r.ex3_1 ? 'is-ok' : 'is-ko') : ''}">1) ${ed.ex3.bQ} = <input type="text" inputmode="decimal" class="auto-draft-input" style="width:110px;" placeholder="a/b" value="${esc(v.ex3_1 || '')}" oninput="window.PH_DC50_356._val('ex3_1', this.value)"> ${badge(r.ex3_1, 2)}</div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex3_2 ? 'is-ok' : 'is-ko') : ''}">2) ${ed.ex3.cQ} = <input type="text" inputmode="decimal" class="auto-draft-input" style="width:110px;" placeholder="a/b" value="${esc(v.ex3_2 || '')}" oninput="window.PH_DC50_356._val('ex3_2', this.value)"> ${badge(r.ex3_2, 2)}</div>
              ${dcState.checked && allowCorr ? `<div style="font-size:0.79rem; color:#14532d; font-weight:700;">Corrigé : 1) ${ed.ex3.bC} • 2) ${ed.ex3.cC}</div>` : ''}
            </div>
          </div>

          <div class="pds-ds-exo">
            <strong style="color:#6d28d9;">Exercice 4 • Rampe d’accès Pythagore (7 pts)</strong>
            <div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
              <div class="pds-ds-sub ${dcState.checked ? (r.ex4_1 ? 'is-ok' : 'is-ko') : ''}">1) Longueur AC (m) : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:100px;" value="${esc(v.ex4_1 || '')}" oninput="window.PH_DC50_356._val('ex4_1', this.value)"> ${badge(r.ex4_1, 2)}</div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex4_2 ? 'is-ok' : 'is-ko') : ''}">2) Aire ABC (m²) : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:100px;" value="${esc(v.ex4_2 || '')}" oninput="window.PH_DC50_356._val('ex4_2', this.value)"> ${badge(r.ex4_2, 2)}</div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex4_3 ? 'is-ok' : 'is-ko') : ''}">3) Autre rampe (${ed.ex4.q3}) — mur perpendiculaire ?
                <label class="pds-chk-pill"><input type="radio" name="dc_ex4_3" ${v.ex4_3 === 'oui' ? 'checked' : ''} onchange="window.PH_DC50_356._val('ex4_3', 'oui')"> oui</label>
                <label class="pds-chk-pill"><input type="radio" name="dc_ex4_3" ${v.ex4_3 === 'non' ? 'checked' : ''} onchange="window.PH_DC50_356._val('ex4_3', 'non')"> non</label>
                ${badge(r.ex4_3, 3)}
              </div>
              ${dcState.checked && allowCorr ? `<div style="font-size:0.79rem; color:#14532d; font-weight:700;">1) ${ed.ex4.c1} • 2) ${ed.ex4.c2} • 3) ${ed.ex4.c3}</div>` : ''}
            </div>
          </div>

          <div class="pds-ds-exo">
            <strong style="color:#6d28d9;">Exercice 5 • Statistiques (${ed.ex5.notes}) (4 pts)</strong>
            <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:6px;">
              <div class="pds-ds-sub ${dcState.checked ? (r.ex5_1 ? 'is-ok' : 'is-ko') : ''}">1) Moyenne : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:90px;" value="${esc(v.ex5_1 || '')}" oninput="window.PH_DC50_356._val('ex5_1', this.value)"> ${badge(r.ex5_1, 2)}</div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex5_2 ? 'is-ok' : 'is-ko') : ''}">2) Médiane : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:90px;" value="${esc(v.ex5_2 || '')}" oninput="window.PH_DC50_356._val('ex5_2', this.value)"> ${badge(r.ex5_2, 2)}</div>
            </div>
          </div>

          <div class="pds-ds-exo">
            <strong style="color:#6d28d9;">Exercice 6 • Scratch (× ${ed.ex6.mul} puis ${ed.ex6.add}) (4 pts)</strong>
            <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:6px;">
              <div class="pds-ds-sub ${dcState.checked ? (r.ex6_1 ? 'is-ok' : 'is-ko') : ''}">1) Pour ${ed.ex6.n1} au départ : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:90px;" value="${esc(v.ex6_1 || '')}" oninput="window.PH_DC50_356._val('ex6_1', this.value)"> ${badge(r.ex6_1, 2)}</div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex6_2 ? 'is-ok' : 'is-ko') : ''}">2) Pour obtenir ${ed.ex6.target} : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:90px;" value="${esc(v.ex6_2 || '')}" oninput="window.PH_DC50_356._val('ex6_2', this.value)"> ${badge(r.ex6_2, 2)}</div>
            </div>
          </div>

          <div class="pds-ds-exo">
            <strong style="color:#6d28d9;">Exercice 7 • Patron du tétraèdre régulier sur copie (Auto-évaluation / 6 pts)</strong>
            <div style="margin-top:5px;">
              <select class="hub-select" style="max-width:440px;" onchange="window.PH_DC50_356._val('ex7_self', this.value)">
                <option value="0" ${!v.ex7_self || v.ex7_self === '0' ? 'selected' : ''}>0 pt — Non tracé sur ma copie</option>
                <option value="3" ${v.ex7_self === '3' ? 'selected' : ''}>3 pts — Tracé mais sans arcs de compas ou mesures imprécises</option>
                <option value="6" ${v.ex7_self === '6' ? 'selected' : ''}>6 pts — 4 triangles équilatéraux (${ed.ex7.side}) tracés au compas avec traits apparents</option>
              </select>
            </div>
          </div>

          <div class="pds-ds-exo">
            <strong style="color:#6d28d9;">Exercice 8 • ${esc(ed.ex8.title)} (9 pts)</strong>
            <div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
              <div class="pds-ds-sub">1) Graphique sur feuille :
                <select class="hub-select" style="max-width:340px;" onchange="window.PH_DC50_356._val('ex8_g', this.value)">
                  <option value="0" ${!v.ex8_g || v.ex8_g === '0' ? 'selected' : ''}>0 pt — Non tracé</option>
                  <option value="2" ${v.ex8_g === '2' ? 'selected' : ''}>2 pts — 5 points placés et reliés proprement</option>
                </select>
              </div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex8_2 ? 'is-ok' : 'is-ko') : ''}">2) Proportionnel ?
                <label class="pds-chk-pill"><input type="radio" name="dc_ex8_2" ${v.ex8_2 === 'oui' ? 'checked' : ''} onchange="window.PH_DC50_356._val('ex8_2', 'oui')"> oui</label>
                <label class="pds-chk-pill"><input type="radio" name="dc_ex8_2" ${v.ex8_2 === 'non' ? 'checked' : ''} onchange="window.PH_DC50_356._val('ex8_2', 'non')"> non</label>
                ${badge(r.ex8_2, 2)}
              </div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex8_3 ? 'is-ok' : 'is-ko') : ''}">3) Vitesse en m/s : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:90px;" value="${esc(v.ex8_3 || '')}" oninput="window.PH_DC50_356._val('ex8_3', this.value)"> <strong>m/s</strong> ${badge(r.ex8_3, 2)}</div>
              <div class="pds-ds-sub ${dcState.checked ? (r.ex8_4a && r.ex8_4b ? 'is-ok' : 'is-ko') : ''}">4) Conversion en km/h : <input type="text" inputmode="decimal" class="auto-draft-input" style="width:90px;" value="${esc(v.ex8_4a || '')}" oninput="window.PH_DC50_356._val('ex8_4a', this.value)"> <strong>km/h</strong> ${badge(r.ex8_4a, 1.5)} &nbsp;•&nbsp; Réglementation (&le; ${ed.ex8.limit} km/h) respectée ?
                <label class="pds-chk-pill"><input type="radio" name="dc_ex8_4b" ${v.ex8_4b === 'oui' ? 'checked' : ''} onchange="window.PH_DC50_356._val('ex8_4b', 'oui')"> oui</label>
                <label class="pds-chk-pill"><input type="radio" name="dc_ex8_4b" ${v.ex8_4b === 'non' ? 'checked' : ''} onchange="window.PH_DC50_356._val('ex8_4b', 'non')"> non</label>
                ${badge(r.ex8_4b, 1.5)}
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:8px;">
          <button type="button" class="btn btn-success" style="padding:9px 20px; font-weight:900;" onclick="window.PH_DC50_356.verify()">✅ Calculer ma note provisoire (/50 et /20)</button>
          ${dcState.checked ? `<span class="passport-pill" style="background:#6d28d9; color:#ffffff; font-size:0.98rem; font-weight:900;">Score : ${String(dcState.score50).replace('.', ',')} / 50  (soit ${String(note20).replace('.', ',')} / 20)</span>` : ''}
        </div>
      </div>`;
      return;
    }

    ov.innerHTML = `<div class="v195-modal-card pds-modal-card" style="max-width:780px;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #6d28d9; padding-bottom:8px;">
        <div>
          <strong style="font-size:1.1rem; color:#6d28d9;">📄 Préparer le Devoir Commun 4<sup>e</sup> (1h30 • /50 points)</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">3 sujets complets en 8 exercices • Impression A4 Standard ou Adaptée Dys • Vérification interactive /50</div>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Devoir Commun" onclick="window.PH_DC50_356.close()">✕ Fermer</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${EDITIONS.map(ed => {
          const best = savedScores[ed.id];
          return `<div class="pds-sum-card" style="border-left-color:#6d28d9;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <strong style="font-size:1rem; color:#1e1b4b;">Devoir Bilan Commun de 4<sup>e</sup> • ${ed.year}</strong>
              ${best !== undefined ? `<span class="passport-pill" style="background:#dcfce7; color:#14532d; font-size:0.76rem;">Meilleur score : ${String(best).replace('.', ',')} / 50</span>` : ''}
            </div>
            <div style="font-size:0.82rem; color:var(--text-muted,#475569); margin:3px 0 9px;">${esc(ed.subtitle)}</div>
            <div style="display:flex; gap:7px; flex-wrap:wrap; align-items:center;">
              <button type="button" class="btn btn-primary" style="font-weight:800;" onclick="window.PH_DC50_356.print('${ed.id}', false, false)">📄 Sujet (PDF A4)</button>
              <button type="button" class="btn btn-secondary" style="border-color:#0284c7; color:#0369a1; font-weight:800;" onclick="window.PH_DC50_356.print('${ed.id}', false, true)">🤝 Sujet Adapté (Dys)</button>
              <button type="button" class="btn btn-primary" style="background:#6d28d9; border-color:#6d28d9; font-weight:800;" onclick="window.PH_DC50_356.openVerify('${ed.id}')">📝 Vérifier mes résultats (/50)</button>
              ${allowCorr
                ? `<button type="button" class="btn btn-success" style="font-weight:800;" onclick="window.PH_DC50_356.print('${ed.id}', true, false)">✅ Corrigé (PDF A4)</button>`
                : `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔒 Corrigé bientôt ouvert</span>`}
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  function openModal() {
    const isTeacher = !!(document.getElementById('viewHub') || document.getElementById('hubHomeView'));
    const dcAccess = (window.PH_ACCESS && window.PH_ACCESS.getDevoirCommunAccess) ? window.PH_ACCESS.getDevoirCommunAccess() : { visible: true, corrige: true };
    if (!isTeacher && !dcAccess.visible) {
      if (window.PH_ACCESS && window.PH_ACCESS.showLockedNotice) window.PH_ACCESS.showLockedNotice('Devoir Commun 4e');
      return;
    }
    let ov = document.getElementById('phDevoirCommunOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phDevoirCommunOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Préparer le Devoir Commun 4e');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:516; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
      document.body.appendChild(ov);
    }
    dcState.view = 'list';
    ov.style.display = 'flex';
    renderDcModal();
  }

  window.PH_DC50_356 = {
    open: openModal,
    close: closeModal,
    print: printEditionPdf,
    openVerify: (edId) => { dcState.view = 'verify'; dcState.edId = edId; dcState.vals = {}; dcState.checked = false; dcState.resMap = {}; renderDcModal(); },
    verify: verifyDcInteractive,
    _back: () => { dcState.view = 'list'; renderDcModal(); },
    _val: (k, val) => { dcState.vals[k] = val; }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_devoir_commun_50_v356',
      cat: '🖨️ PDF',
      icon: '📄',
      label: 'Devoir Bilan Commun 4e (1h30 • /50 pts — Sujets, Adapté Dys, Corrigés & Vérif. /50)',
      kw: 'devoir commun bilan 50 points 1h30 sujet corrige pdf adapte dys verifier 2025 2026 trottinette scratch',
      run: openModal
    });
  }
})();
