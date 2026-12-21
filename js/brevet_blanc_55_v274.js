/* ==========================================================================
 * 📝 GÉNÉRATEUR DE BREVET BLANC / DEVOIR SURVEILLÉ 55 MIN COMPLET (PDF A4 — v274)
 * Chargé UNIQUEMENT sur index.html (zéro surcharge côté élève !)
 *   • 5 exercices calibrés sur 55 min (/100 pts DNB ou /20 pts)
 *   • Sujet A + Sujet B (valeurs aléatoires distinctes anti-triche)
 *   • Option Confort / Dys (Verdana espacée + gros caractères)
 *   • Cartouche 6 Compétences LSU + Corrigé Prof détaillé avec barème & schémas SVG
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const gcd  = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; };

  function genOneExamSubject(tagLabel, seedOffset) {
    // --- EX 1 : QCM Automatismes (sans calculatrice, 20 pts = 5 x 4 pts) ---
    const relA = -rInt(3, 6) - (seedOffset % 2);
    const relB = -rInt(2, 5);
    const relRes = relA * relB - 9; // (-a)*(-b) - 3²
    const fSets = [
      { n1: 1, d1: 2, n2: 1, d2: 3, rn: 5, rd: 6 },
      { n1: 1, d1: 3, n2: 1, d2: 4, rn: 7, rd: 12 },
      { n1: 2, d1: 3, n2: 1, d2: 6, rn: 5, rd: 6 },
      { n1: 3, d1: 4, n2: 1, d2: 6, rn: 11, rd: 12 }
    ];
    const fs = fSets[(rInt(0, 3) + seedOffset) % fSets.length];
    const p1 = rInt(4, 7), p2 = rInt(2, 3);
    const pctBase = pick([60, 80, 120, 140]);
    const pctRate = pick([15, 20, 25]);
    const pctRes = Math.round(pctBase * (1 - pctRate / 100));
    const litK = rInt(3, 6), litB = rInt(2, 5);

    const ex1 = {
      title: 'Exercice 1 — Automatismes & QCM (Calculer • 20 pts / 4 pts)',
      items: [
        {
          q: `Calculer : <strong>(${relA}) × (${relB}) − 3²</strong>`,
          opts: [String(relRes), String(relA * relB + 9), String(-relA * relB - 9)],
          ans: `${relRes} (car (${relA})×(${relB}) = +${relA * relB} et −3² = −9 → ${relA * relB} − 9 = ${relRes})`
        },
        {
          q: `Calculer et simplifier : ${frac(fs.n1, fs.d1)} + ${frac(fs.n2, fs.d2)}`,
          opts: [frac(fs.rn, fs.rd), frac(fs.n1 + fs.n2, fs.d1 + fs.d2), frac(fs.rn, fs.d1 * fs.d2 + 1)],
          ans: `${frac(fs.rn, fs.rd)} (mise au même dénominateur ${fs.rd})`
        },
        {
          q: `Écrire sous la forme d’une seule puissance de 10 : ${frac(`10<sup>${p1}</sup> × 10<sup>2</sup>`, `10<sup>${p2}</sup>`)}`,
          opts: [`10<sup>${p1 + 2 - p2}</sup>`, `10<sup>${p1 * 2 - p2}</sup>`, `10<sup>${p1 + 2 + p2}</sup>`],
          ans: `10<sup>${p1 + 2 - p2}</sup> (10<sup>${p1 + 2}</sup> ÷ 10<sup>${p2}</sup> = 10<sup>${p1 + 2} − ${p2}</sup>)`
        },
        {
          q: `Un article coûtant <strong>${pctBase} €</strong> est soldé à <strong>−${pctRate} %</strong>. Quel est son nouveau prix ?`,
          opts: (() => { const d1 = pctBase - pctRate; let d2 = Math.round(pctBase * (pctRate / 100)); if (d2 === pctRes || d2 === d1) d2 = pctRes + 5; return [`${pctRes} €`, `${d1} €`, `${d2} €`]; })(),
          ans: `${pctRes} € (${pctBase} × ${(1 - pctRate / 100).toFixed(2).replace('.', ',')} = ${pctRes} €)`
        },
        {
          q: `Développer et réduire : <strong>${litK}(2x − ${litB}) + 3x</strong>`,
          opts: [`${litK * 2 + 3}x − ${litK * litB}`, `${litK * 2 + 3}x − ${litB}`, `${litK * 2 + 3 - litK * litB}x`],
          ans: `${litK * 2 + 3}x − ${litK * litB} (${litK * 2}x − ${litK * litB} + 3x)`
        }
      ]
    };

    // --- EX 2 : Programme de calcul & Équation (Modéliser / Calculer • 20 pts) ---
    const mul = pick([3, 4, 5]) + (seedOffset % 2);
    const sub = pick([4, 5, 7, 8]);
    const testNeg = -rInt(2, 4);
    const testNegRes = mul * testNeg - sub;
    const xTarget = rInt(4, 9);
    const finalRes = mul * xTarget - sub;

    const ex2 = {
      title: 'Exercice 2 — Programme de calcul & Équation (Modéliser • 20 pts / 4 pts)',
      mul, sub, testNeg, testNegRes, xTarget, finalRes,
      enonce: `On considère le programme de calcul ci-contre :<br>
        <div class="prog-box">• Choisir un nombre &nbsp;→&nbsp; • Multiplier par <strong>${mul}</strong> &nbsp;→&nbsp; • Soustraire <strong>${sub}</strong></div>
        <ol class="sub-q">
          <li>Vérifier que si l’on choisit <strong>${testNeg}</strong> au départ, on obtient <strong>${testNegRes}</strong>. <em>(5 pts)</em></li>
          <li>On note <strong>x</strong> le nombre choisi au départ. Exprimer le résultat du programme en fonction de <strong>x</strong>. <em>(5 pts)</em></li>
          <li>Quel nombre faut-il choisir au départ pour obtenir <strong>${finalRes}</strong> ? Justifier par une équation. <em>(10 pts)</em></li>
        </ol>`,
      corr: `1) ${testNeg} × ${mul} = ${testNeg * mul}, puis ${testNeg * mul} − ${sub} = <strong>${testNegRes}</strong> ✓ (5 pts).<br>
        2) Expression littérale : <strong>${mul}x − ${sub}</strong> (5 pts).<br>
        3) Équation : ${mul}x − ${sub} = ${finalRes} → ${mul}x = ${finalRes + sub} → x = ${finalRes + sub} ÷ ${mul} = <strong>${xTarget}</strong> (10 pts).`
    };

    // --- EX 3 : Géométrie Pythagore + Thalès avec figure SVG (Raisonner / Représenter • 20 pts) ---
    const trips = [
      { a: 6, b: 8, c: 10 },
      { a: 9, b: 12, c: 15 },
      { a: 5, b: 12, c: 13 },
      { a: 8, b: 15, c: 17 }
    ];
    const tr = trips[(rInt(0, 3) + seedOffset) % trips.length];
    const kTh = pick([2, 3]);
    const am = tr.a, ab = tr.a * kTh, mn = tr.b, bc = tr.b * kTh;
    const svgEx3 = `<svg viewBox="0 0 300 138" width="250" style="display:block; margin:4px auto;">
      <polygon points="46,118 258,118 46,20" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>
      <line x1="46" y1="68" x2="150" y2="68" stroke="#dc2626" stroke-width="2.3"/>
      <rect x="46" y="106" width="12" height="12" fill="none" stroke="#1e3a8a" stroke-width="1.8"/>
      <rect x="46" y="56" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="1.8"/>
      <text x="34" y="22" font-size="11.5" font-weight="900">A</text>
      <text x="34" y="72" font-size="11.5" font-weight="900" fill="#dc2626">M</text>
      <text x="156" y="66" font-size="11.5" font-weight="900" fill="#dc2626">N</text>
      <text x="34" y="124" font-size="11.5" font-weight="900">B</text>
      <text x="264" y="124" font-size="11.5" font-weight="900">C</text>
      <text x="18" y="48" font-size="9.5" font-weight="800" fill="#1e3a8a">${am} cm</text>
      <text x="98" y="62" text-anchor="middle" font-size="9.5" font-weight="800" fill="#dc2626">${mn} cm</text>
    </svg>`;

    const ex3 = {
      title: 'Exercice 3 — Géométrie : Pythagore & Thalès (Raisonner • 20 pts / 4 pts)',
      enonce: `<div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap;">
          <div style="flex:1; min-width:240px;">
            Sur la figure ci-contre (qui n’est pas à l’échelle) :
            les triangles <strong>AMN</strong> et <strong>ABC</strong> sont rectangles respectivement en <strong>M</strong> et en <strong>B</strong>.
            On donne : <strong>AM = ${am} cm</strong>, <strong>MN = ${mn} cm</strong> et <strong>AB = ${ab} cm</strong>.
            <ol class="sub-q">
              <li>Calculer la longueur <strong>AN</strong> en rédigeant avec le théorème de Pythagore. <em>(8 pts)</em></li>
              <li>Expliquer pourquoi les droites <strong>(MN)</strong> et <strong>(BC)</strong> sont parallèles. <em>(4 pts)</em></li>
              <li>Calculer la longueur <strong>BC</strong> à l’aide du théorème de Thalès. <em>(8 pts)</em></li>
            </ol>
          </div>
          <div>${svgEx3}</div>
        </div>`,
      corr: `1) AMN rectangle en M → AN² = AM² + MN² = ${am}² + ${mn}² = ${am * am} + ${mn * mn} = ${tr.c * tr.c} → <strong>AN = ${tr.c} cm</strong> (8 pts).<br>
        2) (MN) ⊥ (AB) et (BC) ⊥ (AB) : deux droites perpendiculaires à une même troisième sont parallèles, donc <strong>(MN) // (BC)</strong> (4 pts).<br>
        3) Thalès : ${frac('AM', 'AB')} = ${frac('MN', 'BC')} → ${frac(am, ab)} = ${frac(mn, 'BC')} → BC = (${ab} × ${mn}) ÷ ${am} = <strong>${bc} cm</strong> (8 pts).`
    };

    // --- EX 4 : Statistiques, Tableur & Probabilités (Représenter / Communiquer • 20 pts) ---
    const notesBase = seedOffset % 2 === 0 ? [8, 11, 13, 15, 18] : [7, 10, 14, 16, 18];
    const sumN = notesBase.reduce((s, v) => s + v, 0);
    const moyN = (sumN / 5).toFixed(1).replace('.', ',');
    const medN = notesBase[2];
    const etN  = notesBase[4] - notesBase[0];
    const sup12 = notesBase.filter(v => v >= 12).length;

    const ex4 = {
      title: 'Exercice 4 — Statistiques, Tableur & Probabilités (Communiquer • 20 pts / 4 pts)',
      enonce: `Voici les 5 notes sur 20 obtenues par un groupe d’élèves dans une feuille de calcul :
        <table class="mini-sheet">
          <tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th><th>F</th><th>G</th></tr>
          <tr><th>1</th><td>Élève</td><td>Léo</td><td>Inès</td><td>Yanis</td><td>Chloé</td><td>Maël</td><td>Moyenne</td></tr>
          <tr><th>2</th><td>Note /20</td><td>${notesBase[0]}</td><td>${notesBase[1]}</td><td>${notesBase[2]}</td><td>${notesBase[3]}</td><td>${notesBase[4]}</td><td>?</td></tr>
        </table>
        <ol class="sub-q">
          <li>Quelle formule de tableur faut-il saisir en cellule <strong>G2</strong> pour calculer la moyenne ? <em>(5 pts)</em></li>
          <li>Calculer la <strong>moyenne</strong>, la <strong>médiane</strong> et l’<strong>étendue</strong> de cette série. <em>(9 pts)</em></li>
          <li>On tire au hasard une copie parmi ces 5 élèves. Quelle est la probabilité que la note soit <strong>≥ 12</strong> ? <em>(6 pts)</em></li>
        </ol>`,
      corr: `1) Formule tableur en G2 : <code>=MOYENNE(B2:F2)</code> (ou <code>=SOMME(B2:F2)/5</code>) (5 pts).<br>
        2) Moyenne = ${sumN} ÷ 5 = <strong>${moyN}</strong> ; Médiane = <strong>${medN}</strong> (série déjà ordonnée) ; Étendue = ${notesBase[4]} − ${notesBase[0]} = <strong>${etN}</strong> (9 pts).<br>
        3) ${sup12} notes ≥ 12 sur 5 copies → p = ${frac(sup12, 5)} = <strong>${(sup12 / 5).toFixed(1).replace('.', ',')}</strong> (${sup12 * 20} %) (6 pts).`
    };

    // --- EX 5 : Tâche complexe contextualisée La Réunion (Chercher • 20 pts) ---
    const tankSide = pick([4, 5, 6]); // dm
    const tankH    = pick([9, 12]);   // dm
    const pyrVol   = Math.round((tankSide * tankSide * tankH) / 3); // dm³ = L
    const flowRate = pick([10, 12, 15]); // L/min
    const timeMin  = (pyrVol / flowRate).toFixed(1).replace('.', ',');

    const ex5 = {
      title: 'Exercice 5 — Tâche complexe : Récupérateur d’eau à Saint-Pierre (Chercher • 20 pts / 4 pts)',
      enonce: `Pour arroser le jardin pédagogique du Collège Paul Hermann, un élève fabrique un entonnoir géant en forme de <strong>pyramide à base carrée</strong> de côté <strong>${tankSide} dm</strong> et de hauteur <strong>${tankH} dm</strong>.
        <ol class="sub-q">
          <li>Calculer le volume exact de cette pyramide en <strong>dm³</strong>, puis convertir ce volume en <strong>litres (L)</strong>. <em>(12 pts)</em></li>
          <li>Un tuyau déverse de l’eau au débit de <strong>${flowRate} L/min</strong>. Combien de minutes faut-il pour remplir complètement cet entonnoir ? <em>(8 pts)</em></li>
        </ol>
        <div style="font-size:8pt; color:#475569; margin-top:3px;"><em>Rappel : 1 dm³ = 1 L. Toute trace de recherche, même incomplète, sera valorisée !</em></div>`,
      corr: `1) Aire de la base carrée = ${tankSide} × ${tankSide} = ${tankSide * tankSide} dm². Volume pyramide = (${tankSide * tankSide} × ${tankH}) ÷ 3 = <strong>${pyrVol} dm³ = ${pyrVol} L</strong> (12 pts).<br>
        2) Durée = ${pyrVol} ÷ ${flowRate} = <strong>${timeMin} min</strong> (8 pts).`
    };

    return { tagLabel, ex1, ex2, ex3, ex4, ex5 };
  }

  function openBrevetBlanc55Pdf(opts) {
    const mode  = (opts && opts.mode)  || 'AB';  // 'A' | 'B' | 'AB'
    const dys   = !!(opts && opts.dys);
    const scale = (opts && opts.scale) === 20 ? 20 : 100;

    const subjA = genOneExamSubject('SUJET A', 0);
    const subjB = genOneExamSubject('SUJET B', 1);
    const list = mode === 'A' ? [subjA] : (mode === 'B' ? [subjB] : [subjA, subjB]);
    const today = new Date().toLocaleDateString('fr-FR');
    const clsName = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;

    const css = `
      @page { size: A4 portrait; margin: ${dys ? '11mm' : '9.5mm'}; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body {
        font-family: ${dys ? "Verdana, 'Trebuchet MS', sans-serif" : "'Segoe UI', Arial, sans-serif"};
        color: #0f172a; margin: 0;
        font-size: ${dys ? '10.4pt' : '8.9pt'};
        line-height: ${dys ? '1.62' : '1.38'};
        letter-spacing: ${dys ? '0.04em' : 'normal'};
        word-spacing: ${dys ? '0.14em' : 'normal'};
      }
      .sheet { page-break-after: always; }
      .sheet:last-child { page-break-after: auto; }
      .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #1e3a8a; padding-bottom: 7px; margin-bottom: 9px; }
      .hdr h1 { margin: 2px 0; font-size: ${dys ? '15pt' : '13.8pt'}; color: #1e3a8a; }
      .comp-table { width: 100%; border-collapse: collapse; font-size: 7.5pt; margin-bottom: 9px; }
      .comp-table th, .comp-table td { border: 1px solid #94a3b8; padding: 3px 5px; text-align: center; }
      .comp-table th { background: #eef2ff; color: #1e1b4b; font-weight: 900; }
      .exo { border: 1.3px solid #cbd5e1; border-left: 4.5px solid #4f46e5; border-radius: 9px; padding: 8px 11px; margin-bottom: 8px; page-break-inside: avoid; }
      .exo h2 { margin: 0 0 5px; font-size: ${dys ? '10.6pt' : '9.6pt'}; color: #1e1b4b; }
      .qcm-tbl { width: 100%; border-collapse: collapse; font-size: ${dys ? '9.4pt' : '8.4pt'}; }
      .qcm-tbl th, .qcm-tbl td { border: 1px solid #cbd5e1; padding: 4px 6px; }
      .qcm-tbl th { background: #f1f5f9; }
      .prog-box { display: inline-block; background: #eef2ff; border: 1.3px solid #818cf8; border-radius: 7px; padding: 4px 10px; font-weight: 800; margin: 4px 0; }
      .mini-sheet { width: 100%; border-collapse: collapse; margin: 5px 0; font-size: 8.3pt; }
      .mini-sheet th, .mini-sheet td { border: 1px solid #94a3b8; padding: 3px 6px; text-align: center; }
      .mini-sheet th { background: #e2e8f0; }
      .sub-q { margin: 4px 0 0 18px; padding: 0; }
      .sub-q li { margin-bottom: 3px; }
      .corr-box { border: 1.4px solid #86efac; border-left: 5px solid #16a34a; border-radius: 9px; padding: 8px 11px; margin-bottom: 8px; background: #f0fdf4; page-break-inside: avoid; }
      code { background: #e2e8f0; padding: 1px 4px; border-radius: 4px; font-weight: 800; }
      .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.05; font-size: 0.92em; }
      .frac .num { border-bottom: 1.3px solid #0f172a; padding: 0 3px 1px; white-space: nowrap; }
      .frac .den { padding: 1px 3px 0; white-space: nowrap; }
      @media print { .no-print { display: none !important; } }
    `;

    const mkOpt = (m, d, sc) => JSON.stringify({ mode: m, dys: d, scale: sc }).replace(/"/g, '&quot;');
    const bar = `
      <div class="no-print" style="background:#0f172a; color:#fff; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <strong>📝 Brevet Blanc / Devoir Surveillé 55 min (${esc(clsName)} • /${scale} pts${dys ? ' • DYS' : ''})</strong>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" onclick="window.opener && window.opener.PH_BREVET_55.open(${mkOpt('AB', dys, scale)}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:${mode === 'AB' ? '#2563eb' : '#1e293b'}; color:#fff; font-weight:800; cursor:pointer;">A + B</button>
          <button type="button" onclick="window.opener && window.opener.PH_BREVET_55.open(${mkOpt('A', dys, scale)}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:${mode === 'A' ? '#2563eb' : '#1e293b'}; color:#fff; font-weight:800; cursor:pointer;">Sujet A</button>
          <button type="button" onclick="window.opener && window.opener.PH_BREVET_55.open(${mkOpt(mode, !dys, scale)}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:${dys ? '#d97706' : '#1e293b'}; color:#fff; font-weight:800; cursor:pointer;">👁️ ${dys ? 'Version DYS ON' : 'Version DYS'}</button>
          <button type="button" onclick="window.opener && window.opener.PH_BREVET_55.open(${mkOpt(mode, dys, scale === 100 ? 20 : 100)}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:#334155; color:#fff; font-weight:800; cursor:pointer;">Barème /${scale === 100 ? '20' : '100'}</button>
          <button type="button" onclick="window.opener && window.opener.PH_BREVET_55.open(${mkOpt(mode, dys, scale)}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:#4f46e5; color:#fff; font-weight:800; cursor:pointer;">🎲 Régénérer</button>
          <button type="button" onclick="window.print()" style="padding:5px 13px; border-radius:7px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / PDF</button>
        </div>
      </div>`;

    const renderSubject = (s) => `
      <div class="sheet">
        <div class="hdr">
          <div>
            <div style="font-size:8pt; font-weight:900; color:#4f46e5; text-transform:uppercase;">Collège Paul Hermann • Mathématiques ${esc(clsName)} • Durée : 55 min • ${s.tagLabel}${dys ? ' • ADAPTÉ DYS' : ''}</div>
            <h1>📝 Devoir Surveillé / Brevet Blanc 4<sup>e</sup> — ${s.tagLabel}</h1>
            <div style="font-size:8.8pt; font-weight:700; color:#334155;">Nom / Prénom : ................................................................. &nbsp;•&nbsp; Note : ....... / ${scale} &nbsp;•&nbsp; Date : ${today}</div>
          </div>
          <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:14mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
        </div>

        <table class="comp-table">
          <tr>
            <th>🔍 Chercher (Ex. 5)</th><th>🧩 Modéliser (Ex. 2)</th><th>📐 Représenter (Ex. 3)</th>
            <th>🧠 Raisonner (Ex. 3)</th><th>⚡ Calculer (Ex. 1-2)</th><th>🎙️ Communiquer (Ex. 4)</th>
          </tr>
          <tr><td>MI • MF • MS • TBM</td><td>MI • MF • MS • TBM</td><td>MI • MF • MS • TBM</td><td>MI • MF • MS • TBM</td><td>MI • MF • MS • TBM</td><td>MI • MF • MS • TBM</td></tr>
        </table>

        <div class="exo">
          <h2>${s.ex1.title}</h2>
          <div style="font-size:8pt; color:#475569; margin-bottom:4px;">Entourer la seule bonne réponse pour chaque question (4 pts / question).</div>
          <table class="qcm-tbl">
            <tr><th style="width:48%;">Question</th><th>Réponse A</th><th>Réponse B</th><th>Réponse C</th></tr>
            ${s.ex1.items.map((it, idx) => {
              const shuffled = [...it.opts];
              for (let si = shuffled.length - 1; si > 0; si--) {
                const sj = Math.floor(Math.random() * (si + 1));
                const tmpS = shuffled[si]; shuffled[si] = shuffled[sj]; shuffled[sj] = tmpS;
              }
              return `<tr><td><strong>${idx + 1}.</strong> ${it.q}</td><td style="text-align:center;">${shuffled[0]}</td><td style="text-align:center;">${shuffled[1]}</td><td style="text-align:center;">${shuffled[2]}</td></tr>`;
            }).join('')}
          </table>
        </div>

        <div class="exo"><h2>${s.ex2.title}</h2>${s.ex2.enonce}</div>
        <div class="exo"><h2>${s.ex3.title}</h2>${s.ex3.enonce}</div>
        <div class="exo"><h2>${s.ex4.title}</h2>${s.ex4.enonce}</div>
        <div class="exo"><h2>${s.ex5.title}</h2>${s.ex5.enonce}</div>
      </div>`;

    const renderCorr = (s) => `
      <div class="sheet">
        <div class="hdr" style="border-bottom-color:#15803d;">
          <div>
            <div style="font-size:8pt; font-weight:900; color:#15803d; text-transform:uppercase;">Feuille Professeur • Corrigé &amp; Barème Détaillé (/${scale})</div>
            <h1 style="color:#14532d;">✅ Corrigé Officiel — ${s.tagLabel}</h1>
          </div>
        </div>
        <div class="corr-box"><strong>Ex. 1 (20 pts = 5 × 4 pts) :</strong><ol style="margin:4px 0 0 18px;">${s.ex1.items.map(it => `<li>${it.ans}</li>`).join('')}</ol></div>
        <div class="corr-box"><strong>Ex. 2 (20 pts) :</strong><div style="margin-top:4px;">${s.ex2.corr}</div></div>
        <div class="corr-box"><strong>Ex. 3 (20 pts) :</strong><div style="margin-top:4px;">${s.ex3.corr}</div>${typeof window.renderGeoCorrectionSvgHtml === 'function' ? window.renderGeoCorrectionSvgHtml(s.ex3.enonce, s.ex3.corr, '', 'pythagore thales', { compact: true }) : ''}</div>
        <div class="corr-box"><strong>Ex. 4 (20 pts) :</strong><div style="margin-top:4px;">${s.ex4.corr}</div></div>
        <div class="corr-box"><strong>Ex. 5 (20 pts) :</strong><div style="margin-top:4px;">${s.ex5.corr}</div>${typeof window.renderGeoCorrectionSvgHtml === 'function' ? window.renderGeoCorrectionSvgHtml(s.ex5.enonce, s.ex5.corr, '', 'volume pyramide litre', { compact: true }) : ''}</div>
      </div>`;

    const win = window.open('', '_blank', 'width=960,height=840');
    if (!win) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Autorise les pop-ups pour imprimer le Brevet Blanc 55 min.', 'warn');
      return;
    }
    win.document.open();
    win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Brevet Blanc 55 min Maths 4e — Collège Paul Hermann</title><style>${css}</style></head><body>${bar}${list.map(renderSubject).join('')}${list.map(renderCorr).join('')}</body></html>`);
    win.document.close();
    win.focus();
  }

  window.PH_BREVET_55 = {
    open: openBrevetBlanc55Pdf
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_brevet55_v274',
      cat: '🖨️ PDF',
      icon: '📝',
      label: 'Brevet Blanc / Devoir Surveillé 55 min Complet (Sujets A & B + Dys + Barème /100)',
      kw: 'brevet blanc devoir surveille 55 min sujet a b dys bareme 100 6 competences pdf',
      run: () => openBrevetBlanc55Pdf({ mode: 'AB', dys: false, scale: 100 })
    });
  }
})();
