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

  function printEditionPdf(edId, isCorrige) {
    const ed = EDITIONS.find(e => e.id === edId) || EDITIONS[0];
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    const css = `
      @page { size: A4 portrait; margin: 10mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.2pt; line-height: 1.4; }
      .page { page-break-after: always; }
      .page:last-child { page-break-after: auto; }
      .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid ${isCorrige ? '#15803d' : '#1e3a8a'}; padding-bottom: 6px; margin-bottom: 9px; }
      .box { border: 1.3px solid #cbd5e1; border-left: 4.5px solid ${isCorrige ? '#16a34a' : '#1e3a8a'}; border-radius: 8px; padding: 8px 11px; margin-bottom: 8px; }
      table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 8.6pt; }
      th, td { border: 1px solid #94a3b8; padding: 4.5px 6px; text-align: center; }
      th { background: #eef2ff; color: #1e1b4b; font-weight: 900; }
      .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.05; font-size: 0.92em; }
      .frac .num { border-bottom: 1.2px solid #0f172a; padding: 0 2px; }
      .frac .den { padding: 0 2px; }
      .corr-line { background: #f0fdf4; border-left: 3px solid #16a34a; padding: 4px 8px; margin-top: 4px; color: #14532d; font-size: 8.7pt; }
      @media print { .no-print { display: none !important; } }
    `;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${isCorrige ? 'Corrigé' : 'Sujet'} Devoir Commun 4e (${ed.year})</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a;color:#fff;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>${isCorrige ? '✅ Corrigé Détaillé' : '📄 Sujet'} — Devoir Commun 4e ${ed.year} (1h30 • /50 pts)</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:900;cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>

      <div class="page">
        <div class="hdr">
          <div>
            <div style="font-size:8pt;font-weight:900;color:${isCorrige ? '#15803d' : '#1e3a8a'};text-transform:uppercase;">Collège Paul Hermann • Devoir Bilan Commun — Niveau 4<sup>e</sup> (${ed.year})</div>
            <h1 style="margin:2px 0;font-size:14pt;">${isCorrige ? '✅ CORRIGÉ OFFICIEL' : 'ÉPREUVE DE MATHÉMATIQUES'} — Durée : 1h30 • Total : 50 points</h1>
            <div style="font-size:8.2pt;color:#475569;font-weight:700;">Calculatrice autorisée • Toutes les réponses doivent être justifiées • Clarté de rédaction prise en compte</div>
          </div>
          <img src="${logoUrl}" alt="CPH" style="height:13mm;border-radius:4px;">
        </div>

        <div class="box">
          <strong>Exercice 1 : QCM justifié (10 points)</strong>
          <div style="font-size:8.3pt;margin-bottom:4px;">Pour chaque ligne, une seule réponse est exacte. Recopie la bonne réponse et justifie-la par une phrase ou un calcul.</div>
          <table>
            <thead><tr><th>N°</th><th style="text-align:left;">Question</th><th>Réponse A</th><th>Réponse B</th><th>Réponse C</th></tr></thead>
            <tbody>
              ${ed.qcm.map(r => `<tr><td><strong>${r.n}</strong></td><td style="text-align:left;">${r.q}</td><td>${r.a}</td><td>${r.b}</td><td>${r.c}</td></tr>`).join('')}
            </tbody>
          </table>
          ${isCorrige ? ed.qcm.map(r => `<div class="corr-line"><strong>Q${r.n} → ${r.ok}</strong> : ${r.just}</div>`).join('') : ''}
        </div>

        <div class="box">
          <strong>Exercice 2 : Calcul littéral (6 points)</strong>
          <div>On considère l’expression suivante : <strong>${ed.ex2.expr}</strong>.</div>
          <div>1. Calculer la valeur de A pour x = ${ed.ex2.x1} <em>(2 pts)</em> &nbsp;•&nbsp; 2. Pour x = ${ed.ex2.x2} <em>(2 pts)</em> &nbsp;•&nbsp; 3. Développer et réduire A <em>(2 pts)</em>.</div>
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex2.c1}<br>2) ${ed.ex2.c2}<br>3) ${ed.ex2.c3}</div>` : ''}
        </div>

        <div class="box">
          <strong>Exercice 3 : Calcul fractionnaire (4 points)</strong>
          <div>Calculer et donner le résultat sous forme de fraction irréductible (étapes exigées) : &nbsp; 1. <strong>${ed.ex3.bQ}</strong> <em>(2 pts)</em> &nbsp;•&nbsp; 2. <strong>${ed.ex3.cQ}</strong> <em>(2 pts)</em>.</div>
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex3.bC} &nbsp;•&nbsp; 2) ${ed.ex3.cC}</div>` : ''}
        </div>
      </div>

      <div class="page">
        <div class="box">
          <strong>Exercice 4 : La rampe d’accès (7 points)</strong>
          <div>On modélise une rampe d’accès par le triangle ABC rectangle en B (AB = ${ed.ex4.ab} au sol, BC = ${ed.ex4.bc} contre le mur).</div>
          ${buildRampSvg(ed.ex4.ab, ed.ex4.bc)}
          <div>1. Calculer la longueur AC de la rampe <em>(2 pts)</em>. &nbsp;2. Calculer l’aire du triangle ABC en m² <em>(2 pts)</em>.<br>3. Une autre rampe a pour mesures ${ed.ex4.q3}. Le mur est-il parfaitement perpendiculaire au sol ? Justifier <em>(3 pts)</em>.</div>
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex4.c1}<br>2) ${ed.ex4.c2}<br>3) ${ed.ex4.c3}</div>` : ''}
        </div>

        <div class="box">
          <strong>Exercice 5 : Statistiques (4 points)</strong>
          <div>Notes d’un élève : <strong>${ed.ex5.notes}</strong>.<br>1. Calculer la note moyenne <em>(2 pts)</em>. &nbsp;2. Déterminer la note médiane et interpréter le résultat <em>(2 pts)</em>.</div>
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex5.c1}<br>2) ${ed.ex5.c2}</div>` : ''}
        </div>

        <div class="box">
          <strong>Exercice 6 : Algorithmique Scratch (4 points)</strong>
          ${buildScratchSvg(ed.ex6.mul, ed.ex6.add)}
          <div>1. Quel résultat obtient-on si l’on choisit <strong>${ed.ex6.n1}</strong> au départ ? <em>(2 pts)</em> &nbsp;•&nbsp; 2. Quel nombre choisir pour obtenir <strong>${ed.ex6.target}</strong> ? <em>(2 pts)</em></div>
          ${isCorrige ? `<div class="corr-line">1) ${ed.ex6.c1} &nbsp;•&nbsp; 2) ${ed.ex6.c2}</div>` : ''}
        </div>

        <div class="box">
          <strong>Exercice 7 : Patron d’un tétraèdre régulier (6 points)</strong>
          <div>Un tétraèdre régulier est une pyramide à base triangulaire dont toutes les faces sont des triangles équilatéraux. Construire un patron d’arête <strong>${ed.ex7.side}</strong> en laissant apparents les traits de construction au compas.</div>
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
          ${isCorrige ? `<div class="corr-line">2) Les points sont alignés avec l’origine (0 ; 0) du repère → <strong>oui, il y a proportionnalité</strong>.<br>3) v = d ÷ t = ${ed.ex8.pts[4][1]} ÷ ${ed.ex8.pts[4][0]} = <strong>${ed.ex8.vMs} m/s</strong>.<br>4) ${ed.ex8.vMs} × 3,6 = <strong>${ed.ex8.vKmh} km/h</strong> ${ed.ex8.okReg ? `&lt; ${ed.ex8.limit} km/h → <strong>oui, la réglementation est respectée</strong> ✓.` : `&gt; ${ed.ex8.limit} km/h → <strong>non, la réglementation n’est PAS respectée</strong> (excès de vitesse) !`}</div>` : ''}
        </div>
      </div>
    </body></html>`;

    const w = window.open('', '_blank', 'width=940,height=840');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); w.focus(); }
  }

  function closeModal() { const ov = document.getElementById('phDevoirCommunOverlay'); if (ov) ov.style.display = 'none'; }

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
    const allowCorr = isTeacher || dcAccess.corrige;
    ov.innerHTML = `<div class="v195-modal-card pds-modal-card" style="max-width:740px;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #6d28d9; padding-bottom:8px;">
        <div>
          <strong style="font-size:1.1rem; color:#6d28d9;">📄 Préparer le Devoir Commun 4<sup>e</sup> (1h30 • /50 points)</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Sujets complets en 8 exercices (QCM, Littéral, Fractions, Pythagore, Stats, Scratch, Patron, Graphique &amp; Vitesse)</div>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Devoir Commun" onclick="window.PH_DC50_356.close()">✕ Fermer</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${EDITIONS.map(ed => `
          <div class="pds-sum-card" style="border-left-color:#6d28d9;">
            <strong style="font-size:1rem; color:#1e1b4b;">Devoir Bilan Commun de 4<sup>e</sup> • ${ed.year}</strong>
            <div style="font-size:0.82rem; color:var(--text-muted,#475569); margin:3px 0 9px;">${esc(ed.subtitle)}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" style="font-weight:800;" onclick="window.PH_DC50_356.print('${ed.id}', false)">📄 Sujet (PDF A4)</button>
              ${allowCorr
                ? `<button type="button" class="btn btn-success" style="font-weight:800;" onclick="window.PH_DC50_356.print('${ed.id}', true)">✅ Corrigé détaillé (PDF A4)</button>`
                : `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔒 Corrigé bientôt ouvert par ton professeur</span>`}
            </div>
          </div>`).join('')}
      </div>
    </div>`;
    ov.style.display = 'flex';
  }

  window.PH_DC50_356 = {
    open: openModal,
    close: closeModal,
    print: printEditionPdf
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_devoir_commun_50_v356',
      cat: '🖨️ PDF',
      icon: '📄',
      label: 'Devoir Bilan Commun 4e (1h30 • /50 pts — Sujets & Corrigés PDF)',
      kw: 'devoir commun bilan 50 points 1h30 sujet corrige pdf 2025 2026 trottinette scratch',
      run: openModal
    });
  }
})();
