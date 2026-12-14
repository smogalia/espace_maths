/* ==========================================================================
 * MODULES PÉDAGOGIQUES v174 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1A. 📐 Cosinus & Triangle Rectangle (Ch. 11 — Manipulateurs 21)
 *   1B. ⚖️ Proportionnalité, Produit en Croix & Repère (Ch. 1 & 16 — Manip 21)
 *   2.  🎲 Rituel TBI « Complète la Phrase Mathématique » (12 cartes 4e)
 *   3.  📋 Générateur « Fiche Ciblée par Erreur Fréquente » (PDF A4)
 *   4.  🧭 Accès rapide « Histoire des Maths » (mathematiciens.html)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  /* ========================================================================
   * 1A. 📐 MANIPULATEUR « COSINUS & TRIANGLE RECTANGLE » (CH. 11)
   * ======================================================================== */
  const cosSt = { deg: 35, hyp: 10, findMode: 'adj' }; // adj | angle

  function renderCosinusTab() {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    const rad = (cosSt.deg * Math.PI) / 180;
    const cosVal = Math.cos(rad);
    const adj = cosSt.hyp * cosVal;
    const opp = cosSt.hyp * Math.sin(rad);
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

    // Dessin triangle ABC rectangle en B : dimensions STRICTEMENT proportionnelles à l'hypoténuse AC (4..20 cm)
    const ax = 58, ay = 216;
    const pxPerCm = 10; // hyp=4 -> 40 px | hyp=10 -> 100 px | hyp=20 -> 200 px
    const basePx = adj * pxPerCm;
    const hPx = opp * pxPerCm;
    const bx = ax + basePx, by = ay;
    const cx = bx, cy = by - hPx;
    const arcR = Math.min(34, Math.max(14, basePx * 0.42));
    const sqSz = Math.min(13, Math.max(7, Math.min(basePx, hPx) * 0.25));

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.84rem;">
          <label style="color:#1d4ed8;">📐 Angle Â = <strong>${cosSt.deg}°</strong> <input type="range" min="15" max="75" step="1" value="${cosSt.deg}" oninput="mCos4eSet('d',this.value)"></label>
          <label style="color:#dc2626;">📏 Hypoténuse AC = <strong>${cosSt.hyp} cm</strong> <input type="range" min="4" max="20" step="1" value="${cosSt.hyp}" oninput="mCos4eSet('h',this.value)"></label>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn ${cosSt.findMode === 'adj' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="mCosMode('adj')">Calculer AB</button>
          <button type="button" class="btn ${cosSt.findMode === 'angle' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="mCosMode('angle')">Trouver Â (Arccos)</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.15fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
          <svg viewBox="0 0 380 250" style="width:100%; height:auto; display:block;">
            <polygon points="${ax},${ay} ${bx.toFixed(1)},${by} ${cx.toFixed(1)},${cy.toFixed(1)}" fill="rgba(37,99,235,0.12)" stroke="#1e293b" stroke-width="2.6"/>
            <polyline points="${(bx - sqSz).toFixed(1)},${by} ${(bx - sqSz).toFixed(1)},${(by - sqSz).toFixed(1)} ${bx.toFixed(1)},${(by - sqSz).toFixed(1)}" fill="none" stroke="#16a34a" stroke-width="2.2"/>
            <line x1="${ax}" y1="${ay}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#dc2626" stroke-width="3.2"/>
            <line x1="${ax}" y1="${ay}" x2="${bx.toFixed(1)}" y2="${by}" stroke="#2563eb" stroke-width="3.2"/>
            <path d="M ${(ax + arcR).toFixed(1)},${ay} A ${arcR.toFixed(1)},${arcR.toFixed(1)} 0 0,0 ${(ax + arcR * Math.cos(rad)).toFixed(1)},${(ay - arcR * Math.sin(rad)).toFixed(1)}" fill="none" stroke="#d97706" stroke-width="2.6"/>
            <text x="${(ax + arcR + 7).toFixed(1)}" y="${(ay - 8).toFixed(1)}" font-size="11.5" font-weight="900" fill="#b45309">${cosSt.deg}°</text>
            <text x="${ax - 15}" y="${ay + 5}" font-size="14" font-weight="900" fill="#0f172a">A</text>
            <text x="${(bx + 7).toFixed(1)}" y="${by + 5}" font-size="13.5" font-weight="900" fill="#0f172a">B (90°)</text>
            <text x="${(cx + 6).toFixed(1)}" y="${Math.max(14, cy - 4).toFixed(1)}" font-size="14" font-weight="900" fill="#0f172a">C</text>
            <text x="${Math.max(95, (ax + bx) / 2).toFixed(1)}" y="${ay + 22}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1d4ed8">Adjacent AB ≈ ${fmt(adj)} cm</text>
            <text x="${Math.max(105, (ax + cx) / 2 - 10).toFixed(1)}" y="${Math.max(18, (ay + cy) / 2 - 8).toFixed(1)}" text-anchor="end" font-size="11.5" font-weight="900" fill="#dc2626">Hyp. AC = ${cosSt.hyp} cm</text>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:9px;">
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:13px; padding:11px 13px;">
            <div style="font-size:0.74rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Formule du Cosinus (ABC rectangle en B)</div>
            <div style="font-size:0.98rem; font-weight:900; color:#1e1b4b; margin-top:5px;">
              cos(Â) = ${mkF('Côté Adjacent', 'Hypoténuse')} = ${mkF('AB', 'AC')}
            </div>
            <div style="font-size:0.84rem; font-weight:800; color:#334155; margin-top:4px;">
              cos(${cosSt.deg}°) ≈ <strong>${fmt(cosVal, 3)}</strong> (ne dépend QUE de l’angle Â)
            </div>
          </div>

          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:13px; padding:11px 13px; font-size:0.86rem; font-weight:800; color:#14532d; line-height:1.55;">
            ${cosSt.findMode === 'adj'
              ? `📏 <strong>Calculer AB :</strong><br>cos(${cosSt.deg}°) = ${mkF('AB', cosSt.hyp)}<br>AB = ${cosSt.hyp} × cos(${cosSt.deg}°) ≈ <strong>${fmt(adj, 2)} cm</strong>`
              : `📐 <strong>Calculer l’angle Â (Arccos) :</strong><br>cos(Â) = ${mkF(fmt(adj, 2), cosSt.hyp)} ≈ ${fmt(cosVal, 3)}<br>Â = Arccos(${fmt(cosVal, 3)}) = <strong>${cosSt.deg}°</strong>`}
          </div>
          <div style="font-size:0.75rem; color:#64748b; font-weight:700;">💡 Côté opposé BC ≈ ${fmt(opp, 2)} cm • Vérifie que la calculatrice est bien en mode <strong>Degrés (DEG)</strong>.</div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 1B. ⚖️ MANIPULATEUR « PROPORTIONNALITÉ, PRODUIT EN CROIX & REPÈRE » (CH. 1 & 16)
   * ======================================================================== */
  const propSt = { a: 4, b: 6, c: 10, fixedOffset: 0 }; // d = (b*c)/a + fixedOffset

  function renderPropGraphTab() {
    const dExact = (propSt.b * propSt.c) / Math.max(1, propSt.a);
    const dShown = Math.round((dExact + propSt.fixedOffset) * 100) / 100;
    const isProp = Math.abs(propSt.fixedOffset) < 0.001;
    const coeff = propSt.b / Math.max(1, propSt.a);
    const fmt = (n) => Number(n.toFixed(2)).toString().replace('.', ',');

    // Repère SVG 0..14 en x, 0..24 en y
    const W = 380, H = 225, x0 = 36, y0 = 195;
    const mx = (x) => x0 + (x / 14) * 320;
    const my = (y) => y0 - (y / 24) * 170;

    let grid = `<line x1="${x0}" y1="18" x2="${x0}" y2="${y0}" stroke="#0f172a" stroke-width="2"/>
                <line x1="${x0}" y1="${y0}" x2="365" y2="${y0}" stroke="#0f172a" stroke-width="2"/>`;
    for (let gx = 2; gx <= 12; gx += 2) {
      grid += `<line x1="${mx(gx)}" y1="20" x2="${mx(gx)}" y2="${y0}" stroke="#e2e8f0" stroke-width="1"/>
               <text x="${mx(gx)}" y="${y0 + 14}" text-anchor="middle" font-size="9" font-weight="800" fill="#64748b">${gx}</text>`;
    }
    for (let gy = 4; gy <= 20; gy += 4) {
      grid += `<line x1="${x0}" y1="${my(gy)}" x2="360" y2="${my(gy)}" stroke="#e2e8f0" stroke-width="1"/>
               <text x="${x0 - 6}" y="${my(gy) + 3}" text-anchor="end" font-size="9" font-weight="800" fill="#64748b">${gy}</text>`;
    }

    const pt1 = { x: propSt.a, y: propSt.b };
    const pt2 = { x: propSt.c, y: Math.min(23, Math.max(0, dShown)) };
    const lineSvg = isProp
      ? `<line x1="${mx(0)}" y1="${my(0)}" x2="${mx(13)}" y2="${my(Math.min(23, 13 * coeff))}" stroke="#16a34a" stroke-width="2.5"/>`
      : `<line x1="${mx(0)}" y1="${my(Math.max(0, propSt.fixedOffset))}" x2="${mx(pt2.x)}" y2="${my(pt2.y)}" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="5,4"/>`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; font-size:0.84rem; font-weight:900;">
          <label>Masse 1 (kg) : <input type="number" min="1" max="10" value="${propSt.a}" style="width:52px;" onchange="mPropSet('a',this.value)"></label>
          <label>Prix 1 (€) : <input type="number" min="1" max="18" value="${propSt.b}" style="width:52px;" onchange="mPropSet('b',this.value)"></label>
          <label>Masse 2 (kg) : <input type="number" min="2" max="12" value="${propSt.c}" style="width:52px;" onchange="mPropSet('c',this.value)"></label>
        </div>
        <button type="button" class="btn ${isProp ? 'btn-secondary' : 'btn-primary'}" style="padding:5px 11px; font-size:0.78rem; ${!isProp ? 'background:#dc2626; border-color:#dc2626;' : ''}" onclick="mPropToggleBias()">
          ${isProp ? '⚠️ Simuler frais fixe (+3 €)' : '✅ Retirer les frais fixes'}
        </button>
      </div>

      <div style="display:grid; grid-template-columns:1.1fr 1fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
            ${grid}
            ${lineSvg}
            <circle cx="${mx(0)}" cy="${my(0)}" r="4.5" fill="#0f172a"/>
            <circle cx="${mx(pt1.x)}" cy="${my(pt1.y)}" r="6" fill="#2563eb"/>
            <text x="${mx(pt1.x) + 7}" y="${my(pt1.y) - 5}" font-size="10.5" font-weight="900" fill="#1d4ed8">(${pt1.x} ; ${pt1.y})</text>
            <circle cx="${mx(pt2.x)}" cy="${my(pt2.y)}" r="6" fill="#d97706"/>
            <text x="${mx(pt2.x) - 8}" y="${my(pt2.y) - 8}" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400e">(${pt2.x} ; ${fmt(dShown)})</text>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:9px;">
          <table style="width:100%; border-collapse:collapse; text-align:center; font-weight:900; font-size:0.9rem;">
            <tr><th style="border:1.5px solid #94a3b8; background:#eef2ff; padding:6px;">Masse (kg)</th><td style="border:1.5px solid #94a3b8; padding:6px;">${propSt.a}</td><td style="border:1.5px solid #94a3b8; padding:6px;">${propSt.c}</td></tr>
            <tr><th style="border:1.5px solid #94a3b8; background:#eef2ff; padding:6px;">Prix (€)</th><td style="border:1.5px solid #94a3b8; padding:6px;">${propSt.b}</td><td style="border:1.5px solid #94a3b8; padding:6px; background:#fef3c7; color:#92400e;">${fmt(dShown)} €</td></tr>
          </table>

          <div style="background:${isProp ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${isProp ? '#16a34a' : '#dc2626'}; border-radius:12px; padding:10px 12px; font-size:0.84rem; font-weight:800; color:${isProp ? '#14532d' : '#991b1b'};">
            ${isProp
              ? `✅ <strong>Proportionnel :</strong> points alignés avec l’origine (0 ; 0) !<br>Produit en croix : (${propSt.b} × ${propSt.c}) ÷ ${propSt.a} = <strong>${fmt(dExact)} €</strong> (coeff. ${fmt(coeff)} €/kg).`
              : `⚠️ <strong>Non proportionnel :</strong> avec +3 € de frais fixes, la droite ne passe pas par (0 ; 0) !`}
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🎲 RITUEL TBI « COMPLÈTE LA PHRASE MATHÉMATIQUE » (12 CARTES 4e)
   * ======================================================================== */
  const SENTENCE_CARDS_4E = [
    { cat: '📐 Pythagore', before: 'Dans un triangle rectangle, le carré de la longueur de l’hypoténuse est égal à…', missing: 'la somme des carrés des longueurs des deux autres côtés.' },
    { cat: '📐 Réciproque de Pythagore', before: 'Si dans un triangle le carré du plus grand côté est égal à la somme des carrés des deux autres côtés, alors…', missing: 'ce triangle est rectangle.' },
    { cat: '📐 Théorème de Thalès', before: 'Dans un triangle ABC, si M ∈ [AB], N ∈ [AC] et si les droites (MN) et (BC) sont parallèles, alors…', missing: 'les longueurs des côtés des triangles AMN et ABC sont proportionnelles : AM/AB = AN/AC = MN/BC.' },
    { cat: '⭕ Cercle Circonscrit', before: 'Si un triangle est inscrit dans un cercle ayant pour diamètre l’un de ses côtés, alors…', missing: 'ce triangle est rectangle (et ce diamètre est son hypoténuse).' },
    { cat: '± Relatifs (Produit)', before: 'Le produit de deux nombres relatifs de signes contraires est toujours…', missing: 'négatif (−) ; alors que le produit de deux nombres de même signe est positif (+).' },
    { cat: '🍍 Fractions (Division)', before: 'Diviser par un nombre non nul revient à multiplier par…', missing: 'son inverse (pour une fraction a/b non nulle, son inverse est b/a).' },
    { cat: '🌋 Notation Scientifique', before: 'L’écriture scientifique d’un nombre décimal positif est de la forme a × 10ⁿ où…', missing: 'a est un nombre décimal tel que 1 ≤ a < 10 et n est un entier relatif.' },
    { cat: '⚖️ Distributivité', before: 'Pour tous nombres k, a et b, développer k(a + b) donne…', missing: 'k × a + k × b (on distribue le facteur k à chacun des termes de la parenthèse).' },
    { cat: '🛍️ Proportionnalité', before: 'Graphiquement, on reconnaît une situation de proportionnalité lorsque tous les points sont…', missing: 'alignés sur une droite passant par l’origine du repère (0 ; 0).' },
    { cat: '📊 Médiane', before: 'Pour déterminer la médiane d’une série statistique, il faut obligatoirement commencer par…', missing: 'ranger toutes les valeurs de la série dans l’ordre croissant.' },
    { cat: '🎲 Probabilités', before: 'La somme des probabilités de l’événement A et de son événement contraire (non A) est toujours égale à…', missing: '1 (donc p(non A) = 1 − p(A)).' },
    { cat: '🧊 Volumes pointus', before: 'Le volume d’une pyramide ou d’un cône de révolution est égal à…', missing: 'un tiers du produit de l’aire de sa base par sa hauteur : V = (Aire base × h) ÷ 3.' }
  ];
  const scSt = { idx: 0, revealed: false };

  function openSentenceCompleteModal() {
    scSt.revealed = false;
    let ov = document.getElementById('sentenceCompOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'sentenceCompOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:391; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeSentenceCompleteModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderSentenceCompleteModal();
  }

  function closeSentenceCompleteModal() {
    const ov = document.getElementById('sentenceCompOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderSentenceCompleteModal() {
    const ov = document.getElementById('sentenceCompOverlay');
    if (!ov || ov.style.display === 'none') return;
    const item = SENTENCE_CARDS_4E[scSt.idx];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:840px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🎲 Complète la Phrase Mathématique (${scSt.idx + 1} / ${SENTENCE_CARDS_4E.length})</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="scNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="scNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="scRand()">🎲</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeSentenceCompleteModal()">✕</button>
          </div>
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(item.cat)}</span>
        <div style="background:#0f172a; color:#ffffff; border-radius:16px; padding:22px; font-size:clamp(1.15rem, 2.3vw, 1.55rem); font-weight:900; line-height:1.45;">
          « ${esc(item.before)} <span style="color:#fde047; border-bottom:3px dashed #fde047;">${scSt.revealed ? esc(item.missing) : '____________________________________ ?'}</span> »
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.82rem; color:#64748b; font-weight:700;">Demande à un élève de finir la phrase à voix haute avec le vocabulaire précis.</span>
          <button type="button" class="btn btn-primary" style="padding:8px 18px;" onclick="scToggle()">
            ${scSt.revealed ? '🙈 Masquer la fin' : '👀 Révéler la propriété complète'}
          </button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 📋 GÉNÉRATEUR « FICHE D'ENTRAÎNEMENT CIBLÉ PAR ERREUR FRÉQUENTE » (PDF)
   * ======================================================================== */
  const FREQ_ERRORS_4E = [
    {
      id: 'rel_signs',
      title: 'Piège n°1 — Confondre Ascenseur (−3 − 5) et Règle des Signes ((−3) × (−5))',
      trapMemo: 'Quand il n’y a PAS de signe × ou ÷, on utilise l’ascenseur : −3 − 5 = −8 (jamais +8 !). La règle « même signe → + » ne s’applique qu’à la multiplication et à la division.',
      exs: [
        { q: 'Calcule : (−4) − 6 = ______ &nbsp;&nbsp;|&nbsp;&nbsp; (−4) × (−6) = ______', a: '−10 et +24' },
        { q: 'Calcule : −7 + 3 = ______ &nbsp;&nbsp;|&nbsp;&nbsp; (−7) × 3 = ______', a: '−4 et −21' },
        { q: 'Calcule en respectant les priorités : A = −5 + 4 × (−3)', a: 'A = −5 + (−12) = −17' }
      ]
    },
    {
      id: 'frac_den',
      title: 'Piège n°2 — Additionner les dénominateurs des fractions (1/2 + 1/3 ≠ 2/5)',
      trapMemo: 'Pour additionner ou soustraire deux fractions, on les met d’abord au MÊME dénominateur, puis on additionne UNIQUEMENT les numérateurs en gardant le dénominateur commun.',
      exs: [
        { q: 'Calcule : 3/7 + 2/7 = ______ &nbsp;&nbsp;|&nbsp;&nbsp; 5/9 − 8/9 = ______', a: '5/7 et −3/9 (= −1/3)' },
        { q: 'Calcule en mettant sur 6 : 1/2 + 1/3 = ___/6 + ___/6 = ___/6', a: '3/6 + 2/6 = 5/6' },
        { q: 'Calcule : 2/5 + 3/10', a: '4/10 + 3/10 = 7/10' }
      ]
    },
    {
      id: 'sq_vs_double',
      title: 'Piège n°3 — Confondre le carré a² (a × a) et le double 2a (2 × a)',
      trapMemo: 'Le carré d’un nombre est le produit de ce nombre par lui-même : 6² = 6 × 6 = 36 (et jamais 6 × 2 = 12 !). De même, √49 = 7 (et non 49 ÷ 2).',
      exs: [
        { q: 'Complète : 5² = ______ &nbsp;&nbsp;|&nbsp;&nbsp; 8² = ______ &nbsp;&nbsp;|&nbsp;&nbsp; √64 = ______', a: '25 ; 64 ; 8' },
        { q: 'ABC est rectangle en A avec AB = 6 cm et AC = 8 cm. Calcule BC² puis BC.', a: 'BC² = 36 + 64 = 100 → BC = √100 = 10 cm' },
        { q: 'Réduis : 4x + 4x = ______ &nbsp;&nbsp;|&nbsp;&nbsp; 4x × x = ______', a: '8x et 4x²' }
      ]
    },
    {
      id: 'time_dec',
      title: 'Piège n°4 — Convertir les durées en heures décimales (1 h 30 = 1,5 h ≠ 1,3 h)',
      trapMemo: 'Une heure compte 60 minutes (et non 100 !). Donc 30 min = 30/60 h = 0,5 h ; 15 min = 0,25 h ; 45 min = 0,75 h.',
      exs: [
        { q: 'Convertis en heures décimales : 1 h 30 min = ____ h &nbsp;&nbsp;|&nbsp;&nbsp; 2 h 15 min = ____ h', a: '1,5 h et 2,25 h' },
        { q: 'Une voiture roule à 80 km/h pendant 1 h 30 min. Quelle distance parcourt-elle ?', a: 'd = 80 × 1,5 = 120 km' },
        { q: 'Un cycliste parcourt 36 km en 1 h 30 min. Quelle est sa vitesse moyenne (en km/h) ?', a: 'v = 36 ÷ 1,5 = 24 km/h' }
      ]
    },
    {
      id: 'dist_minus',
      title: 'Piège n°5 — Oublier de distribuer ou mal gérer le signe « − » devant une parenthèse',
      trapMemo: 'On multiplie le facteur devant la parenthèse par TOUS les termes à l’intérieur : −3(x − 4) = (−3)×x + (−3)×(−4) = −3x + 12.',
      exs: [
        { q: 'Développe : 4(x + 5) = ____________ &nbsp;&nbsp;|&nbsp;&nbsp; 3(2x − 1) = ____________', a: '4x + 20 et 6x − 3' },
        { q: 'Développe : −2(x + 6) = ____________ &nbsp;&nbsp;|&nbsp;&nbsp; −5(x − 2) = ____________', a: '−2x − 12 et −5x + 10' },
        { q: 'Développe puis réduis : A = 7 + 3(x − 2)', a: 'A = 7 + 3x − 6 = 3x + 1' }
      ]
    }
  ];

  const errPdfSt = { errId: 'rel_signs' };

  function openFreqErrorPdfModal(errId) {
    if (errId) errPdfSt.errId = errId;
    let ov = document.getElementById('freqErrPdfOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'freqErrPdfOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:392; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeFreqErrorPdfModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderFreqErrorPdfModal();
  }

  function closeFreqErrorPdfModal() {
    const ov = document.getElementById('freqErrPdfOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderFreqErrorPdfModal() {
    const ov = document.getElementById('freqErrPdfOverlay');
    if (!ov || ov.style.display === 'none') return;
    const item = FREQ_ERRORS_4E.find(e => e.id === errPdfSt.errId) || FREQ_ERRORS_4E[0];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:680px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📋 Fiche d’Entraînement Ciblé par Erreur Fréquente (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeFreqErrorPdfModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">⚠️ Choisis l’erreur fréquente à corriger :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="fePdfSet(this.value)">
            ${FREQ_ERRORS_4E.map(e => `<option value="${esc(e.id)}" ${e.id === item.id ? 'selected' : ''}>${esc(e.title)}</option>`).join('')}
          </select>
        </label>
        <div style="background:#fff1f2; border:1.5px solid #fda4af; border-radius:10px; padding:10px 12px; font-size:0.84rem; font-weight:700; color:#881337;">
          💡 <strong>Rappel anti-piège inclus :</strong> ${esc(item.trapMemo)}
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printFreqErrorPdf()">🖨️ Générer la Fiche Anti-Piège (PDF)</button>
        </div>
      </div>`;
  }

  function printFreqErrorPdf() {
    const item = FREQ_ERRORS_4E.find(e => e.id === errPdfSt.errId) || FREQ_ERRORS_4E[0];
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(item.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 11mm; font-size: 9.8pt; line-height: 1.46; }
        .hdr { background: linear-gradient(120deg,#881337,#be123c); color: #fff; border-radius: 11px; padding: 11px 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .trap { background: #fff1f2; border: 1.8px solid #fb7185; border-radius: 10px; padding: 9px 13px; margin-bottom: 11px; font-size: 9.2pt; }
        .ex { border: 1.4px solid #cbd5e1; border-radius: 9px; padding: 9px 12px; margin-bottom: 9px; }
        .page-break { page-break-before: always; }
      </style></head><body>
      <div class="hdr">
        <div>
          <div style="font-size:12.5pt; font-weight:900;">📋 Fiche Remédiation — ${esc(item.title)}</div>
          <div style="font-size:8.6pt; color:#ffe4e6;">Collège Paul Hermann • Maths 4<sup>e</sup> • Objectif : ne plus tomber dans le piège</div>
        </div>
        <div style="font-size:9pt; font-weight:800;">Nom : _____________________</div>
      </div>
      <div class="trap"><strong>⚠️ Règle d’or anti-piège :</strong> ${esc(item.trapMemo)}</div>
      ${item.exs.map((e, i) => `
        <div class="ex">
          <strong>Exercice ${i + 1} :</strong> ${e.q}
          <div style="color:#64748b; margin-top:8px;">Démarche &amp; vérification : _______________________________________________________________________________</div>
        </div>`).join('')}
      <div class="page-break">
        <h2 style="color:#be123c; border-bottom:2px solid #be123c; padding-bottom:5px;">✅ Corrigé — ${esc(item.title)}</h2>
        <ol style="line-height:1.7;">${item.exs.map(e => `<li><strong style="color:#15803d;">${esc(e.a)}</strong></li>`).join('')}</ol>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 4. 🧭 ACCÈS RAPIDE « HISTOIRE DES MATHS » (mathematiciens.html)
   *    Ajouté dans la barre de navigation du Parcours Cap Saint-Pierre (eleves.html)
   * ======================================================================== */
  function injectHistoryPillInParcours() {
    const panel = document.getElementById('aventurePanel');
    if (!panel) return;
    const pills = panel.querySelector('.adv-filter-pills');
    if (!pills || pills.querySelector('#btnHistMathsParcours')) return;
    const a = document.createElement('a');
    a.id = 'btnHistMathsParcours';
    a.href = 'mathematiciens.html';
    a.className = 'adv-pill';
    a.style.cssText = 'text-decoration:none; background:#0f766e; border-color:#5eead4; color:#ffffff; font-weight:900;';
    a.textContent = '📜 Histoire des Maths';
    a.title = 'Découvrir les mathématiciennes, mathématiciens et leurs défis';
    pills.appendChild(a);
  }

  function initV174() {
    if (document.getElementById('aventurePanel') && typeof window.renderAventurePanel === 'function' && !window.renderAventurePanel.__v174Wrapped) {
      const origR = window.renderAventurePanel;
      const wrapped = function () {
        const res = origR.apply(this, arguments);
        injectHistoryPillInParcours();
        return res;
      };
      wrapped.__v174Wrapped = true;
      window.renderAventurePanel = wrapped;
      injectHistoryPillInParcours();
    }
  }

  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'cosinus4e', label: '📐 Cosinus (Ch. 11)',        render: renderCosinusTab });
    window.registerManipTab({ id: 'propgraph', label: '⚖️ Prop. & Repère (0;0)',  render: renderPropGraphTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_cos4e',   cat: '🧱 Manip',  icon: '📐', label: 'Manipulateur Cosinus & Triangle Rectangle (Ch. 11)', kw: 'cosinus adjacent hypotenuse arccos triangle rectangle', run: () => window.openManipLab && window.openManipLab('cosinus4e') });
    window.registerCmdTool({ id: 'tool_propgrp', cat: '🧱 Manip',  icon: '⚖️', label: 'Proportionnalité, Produit en Croix & Repère (0;0)', kw: 'proportionnalite produit en croix graphique origine', run: () => window.openManipLab && window.openManipLab('propgraph') });
    window.registerCmdTool({ id: 'tool_sentc',   cat: '🎲 Rituel', icon: '🎲', label: 'Rituel « Complète la Phrase Mathématique » (12 cartes)', kw: 'complete phrase propriete definitions pythagore thales', run: openSentenceCompleteModal });
    window.registerCmdTool({ id: 'pdf_freqerr',  cat: '🖨️ PDF',    icon: '📋', label: 'Fiche Ciblée par Erreur Fréquente (5 pièges 4e PDF)', kw: 'erreur frequente piege signes denominateur carre duree pdf', run: () => openFreqErrorPdfModal() });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSentenceCompleteModal();
      closeFreqErrorPdfModal();
    }
  });

  // Expose minimal clean API
  window.mCos4eSet = (k, v) => { const n = parseInt(v, 10) || 35; if (k === 'd') cosSt.deg = Math.max(15, Math.min(75, n)); else cosSt.hyp = Math.max(4, Math.min(20, n)); refreshManip(); };
  window.mCosMode = (m) => { cosSt.findMode = m; refreshManip(); };

  window.mPropSet = (k, v) => { const n = Math.max(1, parseInt(v, 10) || 1); propSt[k] = n; refreshManip(); };
  window.mPropToggleBias = () => { propSt.fixedOffset = propSt.fixedOffset === 0 ? 3 : 0; refreshManip(); };

  window.openSentenceCompleteModal = openSentenceCompleteModal;
  window.closeSentenceCompleteModal = closeSentenceCompleteModal;
  window.scNav = (d) => { scSt.idx = (scSt.idx + d + SENTENCE_CARDS_4E.length) % SENTENCE_CARDS_4E.length; scSt.revealed = false; renderSentenceCompleteModal(); };
  window.scRand = () => { scSt.idx = Math.floor(Math.random() * SENTENCE_CARDS_4E.length); scSt.revealed = false; renderSentenceCompleteModal(); };
  window.scToggle = () => { scSt.revealed = !scSt.revealed; renderSentenceCompleteModal(); };

  window.openFreqErrorPdfModal = openFreqErrorPdfModal;
  window.closeFreqErrorPdfModal = closeFreqErrorPdfModal;
  window.fePdfSet = (id) => { errPdfSt.errId = id; renderFreqErrorPdfModal(); };
  window.printFreqErrorPdf = printFreqErrorPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV174, 180));
  } else {
    setTimeout(initV174, 180);
  }
})();
