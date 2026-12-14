/* ==========================================================================
 * MODULES PÉDAGOGIQUES v165 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 📐 Manipulateurs : Cosinus Dynamique (Ch. 11) & Machine à Fonctions (Ch. 16)
 *   2. 🗣️ Rituel Débat « Qui a raison ? » (15 situations 4e — TBI)
 *   3. 🔐 Générateur « Mini-Enquête / Escape Paper » (PDF A4 — Code 4 chiffres)
 *   4. 📱 Projection « QR Code Express » de la séance (TBI — 100 % hors-ligne)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const getExList = () => (typeof EXERCICEURS !== 'undefined' && Array.isArray(EXERCICEURS)) ? EXERCICEURS : [];
  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1A. 📐 MANIPULATEUR « COSINUS DYNAMIQUE » (CH. 11)
   * ======================================================================== */
  const cosSt = { angle: 35, hyp: 10 };

  function renderCosTab() {
    const deg = cosSt.angle;
    const hyp = cosSt.hyp;
    const rad = (deg * Math.PI) / 180;
    const cosVal = Math.cos(rad);
    const adj = hyp * cosVal;
    const opp = hyp * Math.sin(rad);
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

    // Coordonnées SVG : triangle rectangle en B, angle aigu alpha en A
    const scale = 25;
    const A = { x: 65, y: 215 };
    const B = { x: A.x + adj * scale, y: A.y };
    const C = { x: B.x, y: B.y - opp * scale };
    const arcR = 38;
    const ax = A.x + arcR * Math.cos(rad);
    const ay = A.y - arcR * Math.sin(rad);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:16px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.88rem;">
          <label style="color:#7c3aed;">📐 Angle Â = <strong>${deg}°</strong> <input type="range" min="15" max="75" step="5" value="${deg}" oninput="mCosSet('a',this.value)"></label>
          <label style="color:#ea580c;">🟠 Hypoténuse AC = <strong>${hyp} cm</strong> <input type="range" min="5" max="12" step="1" value="${hyp}" oninput="mCosSet('h',this.value)"></label>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCosSet('a',60)">60° (cos = 0,5)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCosSet('a',45)">45°</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mCosSet('a',30)">30°</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:8px;">
          <svg viewBox="0 0 430 250" style="width:100%; height:auto; display:block;">
            <polygon points="${A.x},${A.y} ${B.x.toFixed(1)},${B.y} ${C.x.toFixed(1)},${C.y.toFixed(1)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
            <!-- Arc angle alpha -->
            <path d="M ${A.x + arcR},${A.y} A ${arcR},${arcR} 0 0,0 ${ax.toFixed(1)},${ay.toFixed(1)}" fill="none" stroke="#7c3aed" stroke-width="3"/>
            <text x="${A.x + 48}" y="${A.y - 10}" font-size="13" font-weight="900" fill="#6d28d9">${deg}°</text>
            <!-- Angle droit en B -->
            <rect x="${(B.x - 14).toFixed(1)}" y="${B.y - 14}" width="14" height="14" fill="none" stroke="#dc2626" stroke-width="2.2"/>
            <!-- Côté adjacent [AB] en bleu -->
            <line x1="${A.x}" y1="${A.y}" x2="${B.x.toFixed(1)}" y2="${B.y}" stroke="#2563eb" stroke-width="4.5"/>
            <!-- Hypoténuse [AC] en orange -->
            <line x1="${A.x}" y1="${A.y}" x2="${C.x.toFixed(1)}" y2="${C.y.toFixed(1)}" stroke="#ea580c" stroke-width="4.5"/>
            <!-- Côté opposé [BC] -->
            <line x1="${B.x.toFixed(1)}" y1="${B.y}" x2="${C.x.toFixed(1)}" y2="${C.y.toFixed(1)}" stroke="#64748b" stroke-width="2.5" stroke-dasharray="5,4"/>
            <!-- Sommets & étiquettes -->
            <text x="${A.x - 18}" y="${A.y + 6}" font-size="15" font-weight="900" fill="#0f172a">A</text>
            <text x="${(B.x + 8).toFixed(1)}" y="${B.y + 6}" font-size="15" font-weight="900" fill="#0f172a">B</text>
            <text x="${(C.x + 8).toFixed(1)}" y="${(C.y + 4).toFixed(1)}" font-size="15" font-weight="900" fill="#0f172a">C</text>
            <text x="${((A.x + B.x) / 2).toFixed(1)}" y="${A.y + 22}" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">Adjacent AB ≈ ${fmt(adj)} cm</text>
            <text x="${((A.x + C.x) / 2 - 22).toFixed(1)}" y="${((A.y + C.y) / 2 - 10).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="#c2410c">Hypoténuse AC = ${hyp} cm</text>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:14px; padding:13px; text-align:center;">
            <div style="font-size:0.75rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Formule du Cosinus</div>
            <div style="font-size:1.05rem; font-weight:900; margin-top:5px;">
              cos(${deg}°) = <span style="color:#1d4ed8;">AB</span> ÷ <span style="color:#c2410c;">AC</span> ≈ ${fmt(adj)} ÷ ${hyp}
            </div>
            <div style="font-size:1.35rem; font-weight:900; color:#1e1b4b; font-family:monospace; margin-top:5px;">
              cos(${deg}°) ≈ ${fmt(cosVal, 3)}
            </div>
          </div>
          <div style="background:#f0fdf4; border:1.8px solid #16a34a; border-radius:14px; padding:12px; font-size:0.84rem; font-weight:800; color:#14532d; line-height:1.45;">
            💡 <strong>À retenir :</strong> le côté adjacent est toujours <strong>plus court</strong> que l’hypoténuse, donc <strong>0 &lt; cos(Â) &lt; 1</strong> !<br>
            Pour trouver AB : <code>AB = ${hyp} × cos(${deg}°) ≈ ${fmt(adj)} cm</code>.
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 1B. 📈 MANIPULATEUR « MACHINE À FONCTIONS & GRAPHIQUE » (CH. 16)
   * ======================================================================== */
  const FUNCS_4E = [
    { id: 'f1', label: 'f(x) = 2x + 1',   steps: (x) => `2 × (${x}) + 1 = ${2 * x} + 1 = ${2 * x + 1}`, fn: (x) => 2 * x + 1 },
    { id: 'f2', label: 'f(x) = −x + 3',   steps: (x) => `−(${x}) + 3 = ${-x + 3}`, fn: (x) => -x + 3 },
    { id: 'f3', label: 'f(x) = 0,5x − 1', steps: (x) => `0,5 × (${x}) − 1 = ${0.5 * x - 1}`, fn: (x) => 0.5 * x - 1 },
    { id: 'f4', label: 'f(x) = x² − 2',   steps: (x) => `(${x})² − 2 = ${x * x} − 2 = ${x * x - 2}`, fn: (x) => x * x - 2 }
  ];
  const fnSt = { fnId: 'f1', xIn: 2, pts: [{ x: 0, y: 1 }, { x: 2, y: 5 }] };

  function renderFuncTab() {
    const fObj = FUNCS_4E.find(f => f.id === fnSt.fnId) || FUNCS_4E[0];
    const yCur = fObj.fn(fnSt.xIn);
    const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

    // Repère SVG [-5, 5] x [-5, 7]
    const W = 360, H = 260;
    const mapX = (x) => 180 + x * 30;
    const mapY = (y) => 165 - y * 20;

    let grid = '';
    for (let gx = -5; gx <= 5; gx++) {
      const px = mapX(gx);
      grid += `<line x1="${px}" y1="15" x2="${px}" y2="${H - 15}" stroke="${gx === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gx === 0 ? 2 : 1}"/>`;
      if (gx !== 0) grid += `<text x="${px}" y="${mapY(0) + 13}" text-anchor="middle" font-size="9" font-weight="800" fill="#64748b">${gx}</text>`;
    }
    for (let gy = -4; gy <= 7; gy++) {
      const py = mapY(gy);
      grid += `<line x1="20" y1="${py}" x2="${W - 20}" y2="${py}" stroke="${gy === 0 ? '#0f172a' : '#e2e8f0'}" stroke-width="${gy === 0 ? 2 : 1}"/>`;
      if (gy !== 0 && gy % 2 === 0) grid += `<text x="${mapX(0) - 8}" y="${py + 3}" text-anchor="end" font-size="9" font-weight="800" fill="#64748b">${gy}</text>`;
    }

    // Courbe complète en pointillé doux
    const curvePts = [];
    for (let cx = -4.5; cx <= 4.5; cx += 0.25) {
      const cy = fObj.fn(cx);
      if (cy >= -4.5 && cy <= 7.5) curvePts.push(`${mapX(cx).toFixed(1)},${mapY(cy).toFixed(1)}`);
    }

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${FUNCS_4E.map(f => `<button type="button" class="btn ${fnSt.fnId === f.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.8rem;" onclick="mFnSelect('${f.id}')">${esc(f.label)}</button>`).join('')}
        </div>
        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mFnClear()">🗑️ Vider les points</button>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1.15fr; gap:14px; align-items:start;">
        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:14px; padding:14px;">
            <div style="font-size:0.76rem; font-weight:900; color:#4338ca; text-transform:uppercase; margin-bottom:6px;">⚙️ Boîte à calculs : ${esc(fObj.label)}</div>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <strong style="font-size:0.9rem;">Antécédent x =</strong>
              <input type="number" min="-4" max="4" step="1" value="${fnSt.xIn}" style="width:66px; padding:5px 8px; border:2px solid #4f46e5; border-radius:8px; font-weight:900;" oninput="mFnSetX(this.value)">
              <button type="button" class="btn btn-success" style="padding:6px 12px;" onclick="mFnCompute()">▶️ Calculer &amp; Placer</button>
            </div>
            <div style="margin-top:10px; background:#ffffff; border:1.5px solid #c7d2fe; border-radius:10px; padding:9px 11px; font-family:monospace; font-size:0.94rem; font-weight:900; color:#1e1b4b;">
              f(${fmt(fnSt.xIn)}) = ${esc(fObj.steps(fnSt.xIn).replace(/\./g, ','))}
            </div>
            <div style="margin-top:6px; font-size:0.82rem; font-weight:800; color:#15803d;">
              👉 L’image de <strong>${fmt(fnSt.xIn)}</strong> est <strong>${fmt(yCur)}</strong> → point <strong>(${fmt(fnSt.xIn)} ; ${fmt(yCur)})</strong>
            </div>
          </div>

          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px; overflow-x:auto;">
            <div style="font-size:0.76rem; font-weight:900; color:#475569; margin-bottom:5px;">📊 Tableau de valeurs placées</div>
            <table style="width:100%; border-collapse:collapse; text-align:center; font-size:0.84rem; font-weight:800;">
              <tr><th style="border:1.4px solid #cbd5e1; background:#eef2ff; padding:4px;">x</th>${fnSt.pts.map(p => `<td style="border:1.4px solid #cbd5e1; padding:4px;">${fmt(p.x)}</td>`).join('')}</tr>
              <tr><th style="border:1.4px solid #cbd5e1; background:#dcfce7; padding:4px;">f(x)</th>${fnSt.pts.map(p => `<td style="border:1.4px solid #cbd5e1; padding:4px; color:#15803d;">${fmt(p.y)}</td>`).join('')}</tr>
            </table>
          </div>
        </div>

        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
            ${grid}
            ${curvePts.length > 1 ? `<polyline points="${curvePts.join(' ')}" fill="none" stroke="#93c5fd" stroke-width="2.4" stroke-dasharray="5,4"/>` : ''}
            ${fnSt.pts.map(p => {
              const px = mapX(p.x), py = mapY(p.y);
              if (py < 8 || py > H - 8) return '';
              return `<circle cx="${px}" cy="${py}" r="5.5" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
                <text x="${px + 8}" y="${py - 6}" font-size="10" font-weight="900" fill="#991b1b">(${fmt(p.x)};${fmt(p.y)})</text>`;
            }).join('')}
          </svg>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🗣️ RITUEL DÉBAT « QUI A RAISON ? » (15 SITUATIONS 4e — TBI)
   * ======================================================================== */
  const DEBATE_BANK_4E = [
    { theme: '± Relatifs', prompt: 'Combien vaut (−3)² ?',
      claims: [
        { name: 'Maya', text: '« Ça fait −9 parce qu’il y a un signe moins devant ! »' },
        { name: 'Léo', text: '« Ça fait +9 parce que (−3) × (−3) = +9. »' },
        { name: 'Inès', text: '« Ça fait −6 parce qu’on fait −3 × 2. »' }
      ], ok: 1, why: 'Léo a raison ! Les parenthèses incluent le signe « − » : (−3)² = (−3) × (−3) = +9. Attention : sans parenthèses, −3² = −9.' },
    { theme: '🍰 Fractions', prompt: 'Combien vaut 1/2 + 1/3 ?',
      claims: [
        { name: 'Enzo', text: '« Facile : 1+1 = 2 et 2+3 = 5, donc 2/5 ! »' },
        { name: 'Chloé', text: '« Je mets sur 6 : 3/6 + 2/6 = 5/6. »' },
        { name: 'Noa', text: '« Ça fait 1/5. »' }
      ], ok: 1, why: 'Chloé a raison ! On ne peut jamais additionner les dénominateurs. En mettant sur 6, on trouve 3/6 + 2/6 = 5/6.' },
    { theme: '📐 Pythagore', prompt: 'Un triangle a des côtés de 5 cm, 6 cm et 8 cm. Est-il rectangle ?',
      claims: [
        { name: 'Lucas', text: '« Oui, car 5 + 6 > 8 donc le triangle existe. »' },
        { name: 'Maëlys', text: '« Non : 8² = 64 alors que 5² + 6² = 25 + 36 = 61 ≠ 64. »' },
        { name: 'Ethan', text: '« Oui, car 8 − 6 = 2. »' }
      ], ok: 1, why: 'Maëlys a raison ! L’inégalité triangulaire prouve qu’il existe, mais pour être rectangle il faut que le carré du plus grand côté soit égal à la somme des carrés des deux autres (64 ≠ 61).' },
    { theme: '🔤 Calcul littéral', prompt: 'Quelle est la forme réduite de 3x + 5x ?',
      claims: [
        { name: 'Yasmine', text: '« 8x² parce qu’il y a deux x ! »' },
        { name: 'Théo', text: '« 8x, comme 3 mangues + 5 mangues = 8 mangues. »' },
        { name: 'Sarah', text: '« On ne peut pas réduire, ça reste 3x + 5x. »' }
      ], ok: 1, why: 'Théo a raison ! En addition, on ne touche pas à l’exposant : 3x + 5x = 8x. C’est la multiplication 3x × 5x qui donne 15x².' },
    { theme: '🏷️ Pourcentages', prompt: 'Un jeu vidéo baisse de 20 % puis encore de 10 %. Quelle est la baisse totale ?',
      claims: [
        { name: 'Nathan', text: '« 20 % + 10 % = 30 % de réduction en tout ! »' },
        { name: 'Lina', text: '« 28 %, car 0,80 × 0,90 = 0,72 (soit 1 − 0,72 = 28 %). »' },
        { name: 'Kylian', text: '« 15 %, la moyenne des deux. »' }
      ], ok: 1, why: 'Lina a raison ! La deuxième remise de 10 % s’applique sur un prix déjà réduit, pas sur le prix de départ. 0,80 × 0,90 = 0,72 → baisse globale de 28 %.' },
    { theme: '⚖️ Équations', prompt: 'Quelle est la solution de l’équation 4x = 2 ?',
      claims: [
        { name: 'Camille', text: '« x = 2 car 4 ÷ 2 = 2. »' },
        { name: 'Hugo', text: '« x = 0,5 car x = 2 ÷ 4 = 1/2. »' },
        { name: 'Jade', text: '« x = −2 car 2 − 4 = −2. »' }
      ], ok: 1, why: 'Hugo a raison ! On divise les deux membres par le coefficient devant x (ici 4) : x = 2/4 = 0,5. Vérification : 4 × 0,5 = 2.' },
    { theme: '🔟 Puissances', prompt: 'Combien vaut 10³ × 10² ?',
      claims: [
        { name: 'Tom', text: '« 10⁶ car 3 × 2 = 6. »' },
        { name: 'Léa', text: '« 10⁵ car on additionne les exposants : 3 + 2 = 5. »' },
        { name: 'Rayan', text: '« 100⁵ car 10 × 10 = 100. »' }
      ], ok: 1, why: 'Léa a raison ! 10³ × 10² = (10×10×10) × (10×10) = 10⁵ (5 facteurs égaux à 10).' },
    { theme: '⏱️ Durées', prompt: 'Combien font 1 h 45 min en heures décimales ?',
      claims: [
        { name: 'Nolan', text: '« 1,45 h, il suffit de mettre une virgule. »' },
        { name: 'Zoé', text: '« 1,75 h, car 45 min c’est trois quarts d’heure (45 ÷ 60 = 0,75). »' },
        { name: 'Sami', text: '« 1,50 h. »' }
      ], ok: 1, why: 'Zoé a raison ! Une heure compte 60 minutes (et non 100) : 45 ÷ 60 = 0,75, donc 1 h 45 min = 1,75 h.' },
    { theme: '🎲 Probabilités', prompt: 'On a fait 4 fois « Pile » de suite avec une pièce équilibrée. Au 5e lancer…',
      claims: [
        { name: 'Manon', text: '« Face a beaucoup plus de chances de tomber pour compenser ! »' },
        { name: 'Adam', text: '« Pile et Face ont toujours exactement 1 chance sur 2 chacun. »' },
        { name: 'Eva', text: '« Pile est en série, il va forcément retomber. »' }
      ], ok: 1, why: 'Adam a raison ! Une pièce n’a pas de mémoire : les lancers sont indépendants, donc la probabilité reste 1/2 (50 %).' },
    { theme: '📐 Cosinus', prompt: 'Peut-on trouver cos(Â) = 1,2 dans un triangle rectangle ?',
      claims: [
        { name: 'Paul', text: '« Oui si le triangle est très grand ! »' },
        { name: 'Clara', text: '« Jamais ! Le cosinus d’un angle aigu est toujours compris entre 0 et 1. »' },
        { name: 'Max', text: '« Oui si l’angle dépasse 60°. »' }
      ], ok: 1, why: 'Clara a raison ! cos(Â) = Adjacent ÷ Hypoténuse. Comme l’hypoténuse est le plus grand côté, le quotient est toujours strictement inférieur à 1.' },
    { theme: '🧊 Volumes', prompt: 'On double toutes les dimensions d’un cube. Son volume est multiplié par…',
      claims: [
        { name: 'Sacha', text: '« Par 2, c’est proportionnel ! »' },
        { name: 'Lou', text: '« Par 4, car 2² = 4. »' },
        { name: 'Malo', text: '« Par 8, car 2 × 2 × 2 = 2³ = 8. »' }
      ], ok: 2, why: 'Malo a raison ! Quand on multiplie les longueurs par k = 2, les aires sont multipliées par k² = 4 et les volumes par k³ = 8.' },
    { theme: '📊 Statistiques', prompt: 'Quelle est la médiane de la série : 12 ; 4 ; 19 ; 8 ; 15 ?',
      claims: [
        { name: 'Nino', text: '« C’est 19 parce qu’il est au milieu de la liste ! »' },
        { name: 'Alicia', text: '« Il faut d’abord ranger dans l’ordre : 4 ; 8 ; 12 ; 15 ; 19 → la médiane est 12. »' },
        { name: 'Gabin', text: '« C’est 11,6, la moyenne. »' }
      ], ok: 1, why: 'Alicia a raison ! Pour trouver une médiane, il est OBLIGATOIRE de classer les valeurs dans l’ordre croissant avant de prendre la valeur centrale.' },
    { theme: '🔤 Distributivité', prompt: 'Développe 5(x − 3).',
      claims: [
        { name: 'Mila', text: '« 5x − 3. »' },
        { name: 'Liam', text: '« 5x − 15, car on multiplie 5 par x ET 5 par −3. »' },
        { name: 'Tiago', text: '« 5x + 15. »' }
      ], ok: 1, why: 'Liam a raison ! La distributivité s’applique sur TOUS les termes dans la parenthèse : 5 × x − 5 × 3 = 5x − 15.' },
    { theme: '🔐 Arithmétique', prompt: 'Le nombre 1 est-il un nombre premier ?',
      claims: [
        { name: 'Romane', text: '« Oui, il n’est divisible que par 1 et lui-même ! »' },
        { name: 'Timéo', text: '« Non, car un nombre premier doit avoir EXACTEMENT DEUX diviseurs distincts (1 n’en a qu’un). »' },
        { name: 'Elena', text: '« Oui, comme 2 et 3. »' }
      ], ok: 1, why: 'Timéo a raison ! Par définition, un nombre premier possède exactement 2 diviseurs distincts (1 et lui-même). Le plus petit nombre premier est 2.' },
    { theme: '📐 Thalès', prompt: 'Pour utiliser le théorème de Thalès, quelle condition est indispensable ?',
      claims: [
        { name: 'Léon', text: '« Il faut absolument un angle droit. »' },
        { name: 'Ambre', text: '« Il faut deux droites PARALLÈLES coupées par deux droites sécantes. »' },
        { name: 'Ilan', text: '« Il faut que le triangle soit isocèle. »' }
      ], ok: 1, why: 'Ambre a raison ! L’angle droit sert pour Pythagore et le Cosinus ; pour Thalès, la condition clé est le parallélisme de deux droites.' }
  ];

  const fmtMath = (s) => {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    let out = esc(s);
    // Fractions composées entre parenthèses ex: (1+1)/(2+3) ou (2 + 3 + 5)/7
    out = out.replace(/\(([^()]+)\)\/\(([^()]+)\)/g, (_, a, b) => mkF(a, b));
    out = out.replace(/\(([^()]+)\)\/(\d+)/g, (_, a, b) => mkF(a, b));
    // Rapports géométriques de Thalès (AM/AB, AN/AC, MN/BC, etc.)
    out = out.replace(/\b([A-Z]{2})\/([A-Z]{2})\b/g, (_, a, b) => mkF(a, b));
    // Fractions numériques collées (1/2, 5/6, 10/7, 1/100...) sans toucher aux scores '16 / 20' ni 'km/h'
    out = out.replace(/(?<![\w/])(\d+)\/(\d+)(?![\w/])/g, (_, a, b) => mkF(a, b));
    return out;
  };

  const debSt = { idx: 0, revealed: false, theme: 'all' };

  function getFilteredDebateList() {
    if (debSt.theme === 'all') return DEBATE_BANK_4E;
    const f = DEBATE_BANK_4E.filter(x => x.theme === debSt.theme);
    return f.length ? f : DEBATE_BANK_4E;
  }

  function openDebateModal() {
    debSt.revealed = false;
    let ov = document.getElementById('debateQuiRaisonOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'debateQuiRaisonOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:369; background:rgba(15,23,42,0.8); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeDebateModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDebateModal();
  }

  function closeDebateModal() {
    const ov = document.getElementById('debateQuiRaisonOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderDebateModal() {
    const ov = document.getElementById('debateQuiRaisonOverlay');
    if (!ov || ov.style.display === 'none') return;
    const list = getFilteredDebateList();
    if (debSt.idx >= list.length) debSt.idx = 0;
    const item = list[debSt.idx];
    const themes = [...new Set(DEBATE_BANK_4E.map(x => x.theme))];
    const colors = ['#2563eb', '#d97706', '#7c3aed'];
    const letters = ['A', 'B', 'C'];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:920px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#1e3a8a;">🗣️ Rituel Débat « Qui a raison ? » (${debSt.idx + 1} / ${list.length})</strong>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <select class="hub-select" style="font-size:0.78rem; padding:4px 8px;" onchange="debSetTheme(this.value)">
              <option value="all" ${debSt.theme === 'all' ? 'selected' : ''}>🔀 Tous les thèmes (${DEBATE_BANK_4E.length})</option>
              ${themes.map(t => `<option value="${esc(t)}" ${debSt.theme === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="debNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="debNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="debRand()">🎲 Aléatoire</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDebateModal()">✕</button>
          </div>
        </div>

        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:14px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <div style="font-size:0.78rem; font-weight:900; color:#fde047; text-transform:uppercase;">${esc(item.theme)} • Votez à l’ardoise (A, B ou C) et préparez votre argument !</div>
            <div id="debatePromptTxt" style="font-size:clamp(1.2rem, 2.4vw, 1.55rem); font-weight:900; margin-top:4px; line-height:1.45;">${fmtMath(item.prompt)}</div>
          </div>
          <button type="button" class="btn btn-ghost" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('debatePromptTxt'), this)">🔊 Lire</button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:12px;">
          ${item.claims.map((c, i) => {
            const isWin = debSt.revealed && i === item.ok;
            const isLose = debSt.revealed && i !== item.ok;
            return `
              <div style="background:${isWin ? '#f0fdf4' : '#f8fafc'}; border:2.5px solid ${isWin ? '#16a34a' : (isLose ? '#cbd5e1' : colors[i])}; opacity:${isLose ? '0.62' : '1'}; border-radius:15px; padding:15px; display:flex; flex-direction:column; gap:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span style="background:${isWin ? '#16a34a' : colors[i]}; color:#ffffff; font-weight:900; padding:3px 11px; border-radius:999px; font-size:0.84rem;">${letters[i]} • ${esc(c.name)}</span>
                  ${isWin ? '<span style="font-size:1.25rem;">✅</span>' : (isLose ? '<span style="font-size:1.1rem;">❌</span>' : '')}
                </div>
                <div style="font-size:1.02rem; font-weight:800; color:#0f172a; line-height:1.5;">${fmtMath(c.text)}</div>
              </div>`;
          }).join('')}
        </div>

        ${debSt.revealed ? `
          <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:13px; padding:12px 16px; color:#14532d; font-weight:800; font-size:0.96rem; line-height:1.55;">
            💡 <strong>Verdict &amp; Argumentation :</strong> ${fmtMath(item.why)}
          </div>` : ''}

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.82rem; color:#64748b; font-weight:700;">Astuce TBI : laisse 2 min d’échange par binôme avant de révéler.</span>
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="debToggleReveal()">
            ${debSt.revealed ? '🙈 Masquer le verdict' : '👀 Révéler qui a raison'}
          </button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🔐 GÉNÉRATEUR « MINI-ENQUÊTE / ESCAPE PAPER » (PDF A4 — CODE 4 CHIFFRES)
   * ======================================================================== */
  const escPaper = { chId: 'all', scenario: 'ruche' };
  const ESCAPE_SCENARIOS = {
    ruche:   { title: '🐝 Le Coffre de la Ruche de Paul Hermann', intro: 'Un code à 4 chiffres protège la recette secrète du miel de Paul Hermann. Résous les 4 énigmes pour ouvrir le cadenas !' },
    phare:   { title: '⚓ Le Phare du Port de Saint-Pierre',       intro: 'La lanterne du port de Saint-Pierre s’est éteinte ! Trouve les 4 chiffres du code de secours pour la rallumer avant la nuit.' },
    vanille: { title: '🌿 La Réserve de Vanille Bourbon',          intro: 'Les bottes de vanille Bourbon ont été mises sous clé par erreur. Déchiffre les 4 énigmes mathématiques pour récupérer le code.' }
  };

  function extractDigitFromAnswer(ansStr) {
    const clean = stripHtml(ansStr);
    const nums = clean.match(/\d+/g);
    if (!nums || !nums.length) return { digit: 5, rule: 'Prends le chiffre 5.' };
    const firstNum = nums[0];
    const lastDigit = parseInt(firstNum[firstNum.length - 1], 10);
    return {
      digit: lastDigit,
      rule: firstNum.length === 1
        ? 'Ce chiffre est directement le chiffre du code.'
        : 'Garde le chiffre des UNITÉS de la partie entière (ou du numérateur) pour le code.'
    };
  }

  function openEscapePaperModal() {
    let ov = document.getElementById('escapePaperOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'escapePaperOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:370; background:rgba(15,23,42,0.76); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeEscapePaperModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderEscapePaperModal();
  }

  function closeEscapePaperModal() {
    const ov = document.getElementById('escapePaperOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderEscapePaperModal() {
    const ov = document.getElementById('escapePaperOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:680px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">🔐 Générateur « Mini-Enquête / Escape Paper » (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeEscapePaperModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre des 4 énigmes :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="escPaperSet('ch', this.value)">
            <option value="all" ${escPaper.chId === 'all' ? 'selected' : ''}>🔀 Mix Programme 4e (4 thèmes variés)</option>
            ${chapters.map(ch => `<option value="${esc(ch.id)}" ${escPaper.chId === ch.id ? 'selected' : ''}>${esc(ch.tag)} — ${esc(ch.title)}</option>`).join('')}
          </select>
        </label>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <span style="font-size:0.86rem; font-weight:800;">🏝️ Scénario (Saint-Pierre / Paul Hermann) :</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${Object.entries(ESCAPE_SCENARIOS).map(([k, s]) => `
              <button type="button" class="btn ${escPaper.scenario === k ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="escPaperSet('sc','${k}')">${esc(s.title)}</button>`).join('')}
          </div>
        </div>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:10px; padding:10px 12px;">
          💡 Génère une <strong>fiche élève A4 (page 1)</strong> avec 4 énigmes + cadenas à 4 cases à compléter, et une <strong>feuille de route professeur (page 2)</strong> avec le code secret et les 4 corrigés.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printEscapePaperPdf()">🖨️ Générer l’Escape Paper (PDF)</button>
        </div>
      </div>`;
  }

  function printEscapePaperPdf() {
    const chapters = getChapters();
    const pool = escPaper.chId === 'all' ? chapters : chapters.filter(c => c.id === escPaper.chId);
    const gens = [];
    pool.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, fn }));
    });
    const enigmas = [];
    const seen = new Set();
    let guard = 0;
    while (enigmas.length < 4 && guard < 80 && gens.length) {
      guard++;
      const g = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = g.fn();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt) && /\d/.test(stripHtml(it.answer))) {
            seen.add(qt);
            const ex = extractDigitFromAnswer(it.answer);
            enigmas.push({ cat: it.category || g.chTitle, q: it.question, a: String(it.answer), detail: it.detail || '', digit: ex.digit, rule: ex.rule });
          }
        }
      } catch (e) {}
    }
    if (enigmas.length < 4) return;
    const sc = ESCAPE_SCENARIOS[escPaper.scenario] || ESCAPE_SCENARIOS.ruche;
    const code4 = enigmas.map(e => e.digit).join(' ');

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(sc.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 11mm; font-size: 9.8pt; line-height: 1.45; }
        .banner { background: linear-gradient(135deg,#0f172a,#1e3a8a); color:#fff; border-radius:12px; padding:13px 16px; margin-bottom:12px; }
        .enigma { border:1.8px solid #cbd5e1; border-left:5px solid #2563eb; border-radius:10px; padding:10px 13px; margin-bottom:10px; page-break-inside:avoid; }
        .lock-box { background:#fefce8; border:2px dashed #ca8a04; border-radius:12px; padding:12px; text-align:center; margin-top:12px; }
        .lock-digits { display:flex; justify-content:center; gap:14px; margin-top:8px; }
        .lock-cell { width:44px; height:48px; border:2.5px solid #0f172a; border-radius:9px; background:#fff; display:flex; align-items:center; justify-content:center; font-size:14pt; font-weight:900; color:#cbd5e1; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="banner">
        <div style="font-size:14pt; font-weight:900;">🔐 MINI-ENQUÊTE 4<sup>e</sup> — ${esc(sc.title)}</div>
        <div style="font-size:9pt; color:#e2e8f0; margin-top:4px;">${esc(sc.intro)}</div>
      </div>
      <div style="margin-bottom:10px; font-weight:800;">👥 Équipe / Prénoms : ___________________________________________ &nbsp;&nbsp; 🏫 Classe : 4<sup>e</sup> ___</div>
      ${enigmas.map((e, i) => `
        <div class="enigma">
          <div style="font-weight:900; color:#1e3a8a; margin-bottom:4px;">🔎 Énigme n° ${i + 1} — ${esc(e.cat)} (donne le Chiffre ${i + 1})</div>
          <div style="font-size:10.2pt; font-weight:700; margin-bottom:6px;">${e.q}</div>
          <div style="font-size:8.6pt; color:#475569;"><em>💡 Indice code : ${esc(e.rule)}</em></div>
          <div style="margin-top:8px; border-top:1px dotted #94a3b8; padding-top:5px; color:#64748b;">Réponse &amp; calcul : _________________________________________________ &nbsp;→&nbsp; <strong>Chiffre ${i + 1} : [ ___ ]</strong></div>
        </div>`).join('')}
      <div class="lock-box">
        <strong style="font-size:11pt; color:#854d0e;">🔐 CODE FINAL DU CADENAS À VÉRIFIER AUPRÈS DU PROFESSEUR :</strong>
        <div class="lock-digits"><div class="lock-cell">1</div><div class="lock-cell">2</div><div class="lock-cell">3</div><div class="lock-cell">4</div></div>
      </div>

      <div class="page-break">
        <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">✅ Feuille de Route Professeur — ${esc(sc.title)}</h2>
        <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:10px; padding:12px; font-size:13pt; font-weight:900; color:#14532d; text-align:center; margin-bottom:14px;">
          🔓 CODE SECRET DU CADENAS : &nbsp; ${esc(code4)}
        </div>
        ${enigmas.map((e, i) => `
          <div style="border:1.4px solid #cbd5e1; border-radius:9px; padding:9px 12px; margin-bottom:8px;">
            <strong>Énigme ${i + 1} (Chiffre = ${e.digit}) :</strong> ${esc(stripHtml(e.q))}<br>
            <span style="color:#15803d; font-weight:900;">Réponse : ${e.a}</span> ${e.detail ? ` — <em>${esc(stripHtml(e.detail))}</em>` : ''}
          </div>`).join('')}
      </div>
      </body></html>`;

    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 4. 📱 PROJECTION « QR CODE EXPRESS » DE LA SÉANCE (TBI — 100 % HORS-LIGNE)
   * ======================================================================== */
  const qrSt = { chId: '', target: 'ex' }; // ex | method | obj | portal

  function getBaseAppUrl() {
    const href = window.location.href.split('#')[0].split('?')[0];
    return href.replace(/[^/]*$/, '');
  }

  function buildQrTargetInfo() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === qrSt.chId) || chapters[0] || { id: 'pythagore', tag: 'Ch. 2', title: 'Pythagore' };
    const base = getBaseAppUrl();
    const ex = getExList().find(e => Array.isArray(e.chapterIds) && e.chapterIds.includes(ch.id)) || null;

    if (qrSt.target === 'ex' && ex) {
      return { title: `🎮 Exerciseur : ${ex.title}`, sub: `${ch.tag} — ${ch.title}`, url: base + ex.file };
    }
    if (qrSt.target === 'method') {
      return { title: `📖 Fiche Méthode : ${ch.tag} — ${ch.title}`, sub: 'Lecture audio DYS & exemples guidés', url: `${base}eleves.html?tab=methodes&ch=${encodeURIComponent(ch.id)}` };
    }
    if (qrSt.target === 'obj') {
      return { title: `🎯 Mes Objectifs : ${ch.tag} — ${ch.title}`, sub: 'Auto-évaluation par compétence', url: `${base}eleves.html?tab=objectifs&ch=${encodeURIComponent(ch.id)}` };
    }
    return { title: '⛵ Portail Élèves — Parcours Cap Saint-Pierre', sub: 'Accès complet aux 19 chapitres 4e', url: `${base}eleves.html` };
  }

  function openQrExpressModal(chId) {
    const chapters = getChapters();
    const fallbackCh = (typeof activeChapterId !== 'undefined' && activeChapterId)
      ? activeChapterId
      : (chapters[0] ? chapters[0].id : 'pythagore');
    qrSt.chId = chId || fallbackCh;
    let ov = document.getElementById('qrExpressOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'qrExpressOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:371; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeQrExpressModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderQrExpressModal();
  }

  function closeQrExpressModal() {
    const ov = document.getElementById('qrExpressOverlay');
    if (ov) ov.style.display = 'none';
  }

  function copyQrExpressUrl() {
    const info = buildQrTargetInfo();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(info.url).catch(() => {});
    const b = document.getElementById('btnCopyQrExpUrl');
    if (b) { b.textContent = '✓ Lien copié !'; setTimeout(() => { b.textContent = '📋 Copier le lien (Pronote)'; }, 1800); }
  }

  function renderQrExpressModal() {
    const ov = document.getElementById('qrExpressOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    const info = buildQrTargetInfo();
    const qrSvg = (typeof window.generateQrSvg === 'function')
      ? window.generateQrSvg(info.url, 280)
      : '<div style="padding:30px; color:#dc2626; font-weight:900;">Module QR indisponible</div>';

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:640px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📱 Projection QR Code Express (TBI / Classe Mobile)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeQrExpressModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <select class="hub-select" style="flex:1; min-width:220px;" onchange="qrExpSet('ch', this.value)">
            ${chapters.map(ch => `<option value="${esc(ch.id)}" ${qrSt.chId === ch.id ? 'selected' : ''}>${esc(ch.tag)} — ${esc(ch.title)}</option>`).join('')}
          </select>
        </div>

        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${qrSt.target === 'ex' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="qrExpSet('t','ex')">🎮 Exerciseur</button>
          <button type="button" class="btn ${qrSt.target === 'method' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="qrExpSet('t','method')">📖 Fiche Méthode</button>
          <button type="button" class="btn ${qrSt.target === 'obj' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="qrExpSet('t','obj')">🎯 Mes Objectifs</button>
          <button type="button" class="btn ${qrSt.target === 'portal' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="qrExpSet('t','portal')">⛵ Portail Élèves</button>
        </div>

        <div style="background:linear-gradient(135deg,#f8fafc,#eef2ff); border:2px solid #cbd5e1; border-radius:16px; padding:18px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:1.08rem; font-weight:900; color:#1e3a8a;">${esc(info.title)}</div>
          <div style="font-size:0.84rem; font-weight:700; color:#475569;">${esc(info.sub)}</div>
          <div style="background:#ffffff; padding:12px; border-radius:14px; border:2px solid #0f172a; box-shadow:0 8px 24px rgba(15,23,42,0.12);">${qrSvg}</div>
          <div style="font-family:monospace; font-size:0.74rem; color:#475569; word-break:break-all; max-width:100%;">${esc(info.url)}</div>
          <button type="button" id="btnCopyQrExpUrl" class="btn btn-primary" onclick="copyQrExpressUrl()">📋 Copier le lien (Pronote)</button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZERO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'cosinus',   label: '📐 Cosinus (Angle)', render: renderCosTab });
    window.registerManipTab({ id: 'fonctions', label: '📈 Fonctions',       render: renderFuncTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_cos',    cat: '🧱 Manip',  icon: '📐', label: 'Cosinus Dynamique (Curseur angle 15°→75°)', kw: 'cosinus angle adjacent hypotenuse triangle rectangle', run: () => window.openManipLab && window.openManipLab('cosinus') });
    window.registerCmdTool({ id: 'tool_func',   cat: '🧱 Manip',  icon: '📈', label: 'Machine à Fonctions & Graphique (Ch. 16)', kw: 'fonction image antecedent graphique repere boite calculs', run: () => window.openManipLab && window.openManipLab('fonctions') });
    window.registerCmdTool({ id: 'tool_debate', cat: '🗣️ Rituel', icon: '🗣️', label: 'Rituel Débat « Qui a raison ? » (15 situations 4e)', kw: 'debat qui a raison oral argumenter ardoise 3 eleves', run: openDebateModal });
    window.registerCmdTool({ id: 'pdf_escape',  cat: '🖨️ PDF',    icon: '🔐', label: 'Mini-Enquête / Escape Paper A4 (4 énigmes + Cadenas)', kw: 'escape paper enquete cadenas 4 chiffres pdf ilots', run: openEscapePaperModal });
    window.registerCmdTool({ id: 'tool_qrexp',  cat: '📱 TBI',    icon: '📱', label: 'Projection QR Code Express de la séance (Hors-ligne)', kw: 'qr code projeter tablette mobile lien pronote', run: () => openQrExpressModal() });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDebateModal();
      closeEscapePaperModal();
      closeQrExpressModal();
    }
  });

  // Expose minimal clean API
  window.mCosSet = (k, v) => { if (k === 'a') cosSt.angle = parseInt(v, 10) || 35; else cosSt.hyp = parseInt(v, 10) || 10; refreshManip(); };
  window.mFnSelect = (id) => {
    fnSt.fnId = id;
    const fObj = FUNCS_4E.find(f => f.id === id) || FUNCS_4E[0];
    fnSt.pts = [{ x: 0, y: fObj.fn(0) }, { x: fnSt.xIn, y: fObj.fn(fnSt.xIn) }];
    refreshManip();
  };
  window.mFnSetX = (v) => { fnSt.xIn = Math.max(-4, Math.min(4, parseInt(v, 10) || 0)); };
  window.mFnCompute = () => {
    const fObj = FUNCS_4E.find(f => f.id === fnSt.fnId) || FUNCS_4E[0];
    const y = fObj.fn(fnSt.xIn);
    if (!fnSt.pts.some(p => p.x === fnSt.xIn)) {
      fnSt.pts.push({ x: fnSt.xIn, y });
      fnSt.pts.sort((a, b) => a.x - b.x);
    }
    refreshManip();
  };
  window.mFnClear = () => { fnSt.pts = []; refreshManip(); };

  window.openDebateModal = openDebateModal;
  window.closeDebateModal = closeDebateModal;
  window.debSetTheme = (t) => { debSt.theme = t; debSt.idx = 0; debSt.revealed = false; renderDebateModal(); };
  window.debNav = (d) => { const n = getFilteredDebateList().length; debSt.idx = (debSt.idx + d + n) % n; debSt.revealed = false; renderDebateModal(); };
  window.debRand = () => { const n = getFilteredDebateList().length; debSt.idx = Math.floor(Math.random() * n); debSt.revealed = false; renderDebateModal(); };
  window.debToggleReveal = () => { debSt.revealed = !debSt.revealed; renderDebateModal(); };

  window.openEscapePaperModal = openEscapePaperModal;
  window.closeEscapePaperModal = closeEscapePaperModal;
  window.escPaperSet = (k, v) => { if (k === 'ch') escPaper.chId = v; else escPaper.scenario = v; renderEscapePaperModal(); };
  window.printEscapePaperPdf = printEscapePaperPdf;

  window.openQrExpressModal = openQrExpressModal;
  window.closeQrExpressModal = closeQrExpressModal;
  window.qrExpSet = (k, v) => { if (k === 'ch') qrSt.chId = v; else qrSt.target = v; renderQrExpressModal(); };
  window.copyQrExpressUrl = copyQrExpressUrl;
})();
