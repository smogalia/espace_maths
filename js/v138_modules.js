/* ==========================================================================
 * MODULES PÉDAGOGIQUES v138 — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 📏 Droite Graduée Interactive (Labo #21 : Relatifs, Fractions, Racines √n)
 *   2. 📄 Générateur de « Devoir Maison (DM) Clé en main » (PDF + Corrigé + QR)
 *   3. ✍️ Aide aux Appréciations de Bulletin Pronote (Classe + Variantes + CSV)
 * ========================================================================== */

/* ==========================================================================
 * 1. 📏 DROITE GRADUÉE INTERACTIVE (LABO MODULE #21 — TBI & PORTAIL ÉLÈVES)
 * ========================================================================== */
const vlabDroiteState = {
  mode: 'relatifs', // 'relatifs' | 'fractions' | 'racines'
  // Mode Relatifs
  relA: -4.5,
  relB: 3,
  showDist: true,
  showOpp: false,
  // Mode Fractions
  fracDen: 4,
  fracNumA: 3,
  fracNumB: 11,
  // Mode Racines carrées
  sqrtN: 20,
  sqrtZoom: 0 // 0 = unités, 1 = dixièmes, 2 = centièmes
};

function renderVLabDroite() {
  const st = vlabDroiteState;
  const body = document.getElementById('visualLabBody');
  if (!body) return;

  const modeTabs = `
    <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-bottom:12px;">
      <button type="button" class="btn ${st.mode === 'relatifs' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="vlabDroiteState.mode='relatifs'; renderVLabDroite();">± Nombres relatifs &amp; Distance</button>
      <button type="button" class="btn ${st.mode === 'fractions' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="vlabDroiteState.mode='fractions'; renderVLabDroite();">🍰 Fractions &amp; Subdivisions</button>
      <button type="button" class="btn ${st.mode === 'racines' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="vlabDroiteState.mode='racines'; renderVLabDroite();">√ Encadrer &amp; Zoomer √n</button>
    </div>`;

  if (st.mode === 'relatifs') {
    const a = Math.max(-10, Math.min(10, Number(st.relA) || 0));
    const b = Math.max(-10, Math.min(10, Number(st.relB) || 0));
    const minX = -10, maxX = 10, padL = 36, padR = 36, W = 760, H = 195, axisY = 108;
    const toX = (v) => padL + ((v - minX) / (maxX - minX)) * (W - padL - padR);
    const xA = toX(a), xB = toX(b), x0 = toX(0), xOpp = toX(-a);
    const dist = Math.round(Math.abs(b - a) * 100) / 100;
    const cmp = a < b ? '<' : (a > b ? '>' : '=');
    const fRel = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));

    let ticks = '';
    for (let v = minX; v <= maxX; v++) {
      const tx = toX(v);
      const isZero = v === 0;
      ticks += `<line x1="${tx.toFixed(1)}" y1="${axisY - (isZero ? 14 : 8)}" x2="${tx.toFixed(1)}" y2="${axisY + (isZero ? 14 : 8)}" stroke="${isZero ? '#dc2626' : '#334155'}" stroke-width="${isZero ? 2.8 : 1.5}"/>`;
      ticks += `<text x="${tx.toFixed(1)}" y="${axisY + 28}" text-anchor="middle" font-size="${isZero ? 13 : 11}" font-weight="${isZero ? 900 : 700}" fill="${isZero ? '#dc2626' : '#334155'}">${v < 0 ? '−' + Math.abs(v) : v}</text>`;
      if (v < maxX) {
        const halfX = toX(v + 0.5);
        ticks += `<line x1="${halfX.toFixed(1)}" y1="${axisY - 4}" x2="${halfX.toFixed(1)}" y2="${axisY + 4}" stroke="#94a3b8" stroke-width="1"/>`;
      }
    }

    const distSvg = st.showDist && a !== b ? `
      <line x1="${xA.toFixed(1)}" y1="${axisY - 36}" x2="${xB.toFixed(1)}" y2="${axisY - 36}" stroke="#16a34a" stroke-width="3" stroke-dasharray="5,3"/>
      <line x1="${xA.toFixed(1)}" y1="${axisY - 44}" x2="${xA.toFixed(1)}" y2="${axisY - 28}" stroke="#16a34a" stroke-width="2.5"/>
      <line x1="${xB.toFixed(1)}" y1="${axisY - 44}" x2="${xB.toFixed(1)}" y2="${axisY - 28}" stroke="#16a34a" stroke-width="2.5"/>
      <rect x="${((xA + xB) / 2 - 48).toFixed(1)}" y="${axisY - 64}" width="96" height="22" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
      <text x="${((xA + xB) / 2).toFixed(1)}" y="${axisY - 49}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#14532d">AB = ${fmtFr(dist)}</text>` : '';

    const oppSvg = st.showOpp ? `
      <path d="M ${xA.toFixed(1)},${axisY + 40} Q ${x0.toFixed(1)},${axisY + 80} ${xOpp.toFixed(1)},${axisY + 40}" fill="none" stroke="#9333ea" stroke-width="2" stroke-dasharray="4,3"/>
      <circle cx="${xOpp.toFixed(1)}" cy="${axisY}" r="6.5" fill="#9333ea" stroke="#ffffff" stroke-width="2"/>
      <text x="${xOpp.toFixed(1)}" y="${axisY + 52}" text-anchor="middle" font-size="11" font-weight="900" fill="#6b21a8">Opposé A'(${fRel(-a)})</text>` : '';

    const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:760px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
      <line x1="${padL - 14}" y1="${axisY}" x2="${W - padR + 18}" y2="${axisY}" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="${W - padR + 22},${axisY} ${W - padR + 12},${axisY - 6} ${W - padR + 12},${axisY + 6}" fill="#0f172a"/>
      ${ticks}${distSvg}${oppSvg}
      <circle cx="${xA.toFixed(1)}" cy="${axisY}" r="8" fill="#2563eb" stroke="#ffffff" stroke-width="2.2"/>
      <text x="${xA.toFixed(1)}" y="${axisY - 14}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1d4ed8">A(${fRel(a)})</text>
      <circle cx="${xB.toFixed(1)}" cy="${axisY}" r="8" fill="#ea580c" stroke="#ffffff" stroke-width="2.2"/>
      <text x="${xB.toFixed(1)}" y="${axisY - 14}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#c2410c">B(${fRel(b)})</text>
    </svg>`;

    body.innerHTML = `
      ${modeTabs}
      <div class="vlab-controls-bar" style="justify-content:center; gap:12px;">
        <div class="vlab-inputs">
          <span style="color:#1d4ed8;">🔵 A =</span>
          <input type="range" min="-10" max="10" step="0.5" value="${a}" oninput="vlabDroiteState.relA=Number(this.value); renderVLabDroite();">
          <strong style="min-width:42px;">${fRel(a)}</strong>
        </div>
        <div class="vlab-inputs">
          <span style="color:#c2410c;">🟠 B =</span>
          <input type="range" min="-10" max="10" step="0.5" value="${b}" oninput="vlabDroiteState.relB=Number(this.value); renderVLabDroite();">
          <strong style="min-width:42px;">${fRel(b)}</strong>
        </div>
        <label style="font-size:0.82rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
          <input type="checkbox" ${st.showDist ? 'checked' : ''} onchange="vlabDroiteState.showDist=this.checked; renderVLabDroite();"> Distance AB
        </label>
        <label style="font-size:0.82rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
          <input type="checkbox" ${st.showOpp ? 'checked' : ''} onchange="vlabDroiteState.showOpp=this.checked; renderVLabDroite();"> Opposé de A
        </label>
      </div>
      <div class="vlab-stage" style="gap:10px;">
        ${svg}
        <div class="vlab-explain">
          📏 <strong>Comparaison :</strong> ${fRel(a)} <strong>${cmp}</strong> ${fRel(b)} (plus un point est à droite, plus son abscisse est grande).
          ${st.showDist ? `<br>📐 <strong>Distance :</strong> AB = ${fRel(Math.max(a, b))} − (${fRel(Math.min(a, b))}) = <strong>${fmtFr(dist)}</strong>.` : ''}
        </div>
      </div>`;
    return;
  }

  if (st.mode === 'fractions') {
    const d = Math.max(2, Math.min(12, parseInt(st.fracDen, 10) || 4));
    const maxUnit = 4;
    const nA = Math.max(0, Math.min(maxUnit * d, parseInt(st.fracNumA, 10) || 0));
    const nB = Math.max(0, Math.min(maxUnit * d, parseInt(st.fracNumB, 10) || 0));
    const padL = 36, padR = 36, W = 760, H = 175, axisY = 104;
    const toX = (val) => padL + (val / maxUnit) * (W - padL - padR);
    const xA = toX(nA / d), xB = toX(nB / d);

    let ticks = '';
    for (let k = 0; k <= maxUnit * d; k++) {
      const tx = toX(k / d);
      const isInt = k % d === 0;
      ticks += `<line x1="${tx.toFixed(1)}" y1="${axisY - (isInt ? 14 : 7)}" x2="${tx.toFixed(1)}" y2="${axisY + (isInt ? 14 : 7)}" stroke="${isInt ? '#0f172a' : '#64748b'}" stroke-width="${isInt ? 2.5 : 1.2}"/>`;
      if (isInt) {
        ticks += `<text x="${tx.toFixed(1)}" y="${axisY + 31}" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f172a">${k / d}</text>`;
      }
    }

    const decomp = (n) => {
      const q = Math.floor(n / d), r = n % d;
      return r === 0 ? `${q}` : (q === 0 ? `${n}/${d}` : `${q} + ${r}/${d}`);
    };
    const decA = fmtFr(Math.round((nA / d) * 1000) / 1000);
    const decB = fmtFr(Math.round((nB / d) * 1000) / 1000);

    const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:760px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
      <line x1="${padL - 10}" y1="${axisY}" x2="${W - padR + 18}" y2="${axisY}" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="${W - padR + 22},${axisY} ${W - padR + 12},${axisY - 6} ${W - padR + 12},${axisY + 6}" fill="#0f172a"/>
      ${ticks}
      <circle cx="${xA.toFixed(1)}" cy="${axisY}" r="8" fill="#2563eb" stroke="#ffffff" stroke-width="2.2"/>
      <text x="${xA.toFixed(1)}" y="${axisY - 18}" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">A = ${nA}/${d}</text>
      <circle cx="${xB.toFixed(1)}" cy="${axisY}" r="8" fill="#16a34a" stroke="#ffffff" stroke-width="2.2"/>
      <text x="${xB.toFixed(1)}" y="${axisY - 40}" text-anchor="middle" font-size="13" font-weight="900" fill="#15803d">B = ${nB}/${d}</text>
      <line x1="${xB.toFixed(1)}" y1="${axisY - 34}" x2="${xB.toFixed(1)}" y2="${axisY - 8}" stroke="#16a34a" stroke-width="1.6" stroke-dasharray="3,2"/>
    </svg>`;

    body.innerHTML = `
      ${modeTabs}
      <div class="vlab-controls-bar" style="justify-content:center; gap:12px;">
        <div class="vlab-inputs">
          <span>Subdivisions (dénominateur) :</span>
          <input type="number" min="2" max="12" value="${d}" class="vlab-num-in" onchange="vlabDroiteState.fracDen=Math.max(2,Math.min(12,Number(this.value)||4)); renderVLabDroite();">
        </div>
        <div class="vlab-inputs">
          <span style="color:#1d4ed8;">🔵 A =</span>
          <input type="range" min="0" max="${maxUnit * d}" step="1" value="${nA}" oninput="vlabDroiteState.fracNumA=Number(this.value); renderVLabDroite();">
          <strong>${nA}/${d}</strong>
        </div>
        <div class="vlab-inputs">
          <span style="color:#15803d;">🟢 B =</span>
          <input type="range" min="0" max="${maxUnit * d}" step="1" value="${nB}" oninput="vlabDroiteState.fracNumB=Number(this.value); renderVLabDroite();">
          <strong>${nB}/${d}</strong>
        </div>
      </div>
      <div class="vlab-stage" style="gap:10px;">
        ${svg}
        <div class="vlab-explain">
          🍰 Chaque unité est partagée en <strong>${d} parts égales</strong> (1 graduation = ${frac('1', String(d))}).<br>
          🔵 <strong>A = ${frac(String(nA), String(d))}</strong> = <strong>${decomp(nA)}</strong> ≈ ${decA} &nbsp;•&nbsp;
          🟢 <strong>B = ${frac(String(nB), String(d))}</strong> = <strong>${decomp(nB)}</strong> ≈ ${decB}
        </div>
      </div>`;
    return;
  }

  // Mode Racines carrées √n avec 3 niveaux de zoom (Unités -> Dixièmes -> Centièmes)
  const n = Math.max(2, Math.min(150, parseInt(st.sqrtN, 10) || 20));
  const val = Math.sqrt(n);
  const kInt = Math.floor(val);
  const kTenth = Math.floor(val * 10) / 10;
  const kHund = Math.floor(val * 100) / 100;
  const z = st.sqrtZoom || 0;

  let minV, maxV, stepV, titleZoom;
  if (z === 0) {
    minV = Math.max(0, kInt - 2);
    maxV = kInt + 3;
    stepV = 1;
    titleZoom = `Zoom 1 : Unités (${kInt} < √${n} < ${kInt + 1})`;
  } else if (z === 1) {
    minV = kInt;
    maxV = kInt + 1;
    stepV = 0.1;
    titleZoom = `Zoom 2 : Dixièmes (${fmtFr(kTenth)} < √${n} < ${fmtFr(Math.round((kTenth + 0.1) * 10) / 10)})`;
  } else {
    minV = kTenth;
    maxV = Math.round((kTenth + 0.1) * 10) / 10;
    stepV = 0.01;
    titleZoom = `Zoom 3 : Centièmes (${fmtFr(kHund)} < √${n} < ${fmtFr(Math.round((kHund + 0.01) * 100) / 100)})`;
  }

  const padL = 42, padR = 42, W = 760, H = 175, axisY = 104;
  const toX = (v) => padL + ((v - minV) / (maxV - minV)) * (W - padL - padR);
  const xVal = toX(val);

  let ticks = '';
  const stepsCnt = Math.round((maxV - minV) / stepV);
  for (let i = 0; i <= stepsCnt; i++) {
    const v = Math.round((minV + i * stepV) * 1000) / 1000;
    const tx = toX(v);
    const isMajor = (z === 0) || (i === 0 || i === stepsCnt || i === 5);
    ticks += `<line x1="${tx.toFixed(1)}" y1="${axisY - (isMajor ? 14 : 8)}" x2="${tx.toFixed(1)}" y2="${axisY + (isMajor ? 14 : 8)}" stroke="${isMajor ? '#0f172a' : '#64748b'}" stroke-width="${isMajor ? 2.4 : 1.3}"/>`;
    ticks += `<text x="${tx.toFixed(1)}" y="${axisY + 29}" text-anchor="middle" font-size="${z === 2 && !isMajor ? 9.5 : 11.5}" font-weight="${isMajor ? 900 : 700}" fill="#1e293b">${fmtFr(v)}</text>`;
    if (z === 0) {
      ticks += `<text x="${tx.toFixed(1)}" y="${axisY + 45}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#64748b">(√${Math.round(v * v)})</text>`;
    }
  }

  const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:760px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
    <line x1="${padL - 10}" y1="${axisY}" x2="${W - padR + 18}" y2="${axisY}" stroke="#0f172a" stroke-width="2.5"/>
    <polygon points="${W - padR + 22},${axisY} ${W - padR + 12},${axisY - 6} ${W - padR + 12},${axisY + 6}" fill="#0f172a"/>
    ${ticks}
    <line x1="${xVal.toFixed(1)}" y1="${axisY - 46}" x2="${xVal.toFixed(1)}" y2="${axisY}" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,2"/>
    <circle cx="${xVal.toFixed(1)}" cy="${axisY}" r="8" fill="#dc2626" stroke="#ffffff" stroke-width="2.2"/>
    <rect x="${(xVal - 58).toFixed(1)}" y="${axisY - 70}" width="116" height="24" rx="7" fill="#fee2e2" stroke="#dc2626" stroke-width="1.6"/>
    <text x="${xVal.toFixed(1)}" y="${axisY - 54}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#991b1b">√${n} ≈ ${fmtFr(Math.round(val * 1000) / 1000)}</text>
  </svg>`;

  const isPerfect = kInt * kInt === n;
  body.innerHTML = `
    ${modeTabs}
    <div class="vlab-controls-bar" style="justify-content:center; gap:10px;">
      <div class="vlab-inputs">
        <span>Nombre n =</span>
        <input type="number" min="2" max="150" value="${n}" class="vlab-num-in" onchange="vlabDroiteState.sqrtN=Math.max(2,Math.min(150,Number(this.value)||20)); renderVLabDroite();">
        ${[2, 10, 20, 45, 75, 110].map(preset => `<button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.76rem;" onclick="vlabDroiteState.sqrtN=${preset}; renderVLabDroite();">√${preset}</button>`).join('')}
      </div>
      <div class="vlab-inputs">
        <button type="button" class="btn ${z === 0 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.78rem;" onclick="vlabDroiteState.sqrtZoom=0; renderVLabDroite();">🔍 Unités</button>
        <button type="button" class="btn ${z === 1 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.78rem;" onclick="vlabDroiteState.sqrtZoom=1; renderVLabDroite();">🔍 Dixièmes</button>
        <button type="button" class="btn ${z === 2 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.78rem;" onclick="vlabDroiteState.sqrtZoom=2; renderVLabDroite();">🔍 Centièmes</button>
      </div>
    </div>
    <div class="vlab-stage" style="gap:10px;">
      <div class="vlab-step-badge">${titleZoom}</div>
      ${svg}
      <div class="vlab-explain">
        ${isPerfect
          ? `✅ <strong>${n} est un carré parfait !</strong> ${kInt}² = ${n}, donc √${n} = <strong>${kInt}</strong> (nombre entier exact).`
          : `📐 Car <strong>${kInt}² = ${kInt * kInt}</strong> &lt; <strong>${n}</strong> &lt; <strong>${(kInt + 1) * (kInt + 1)} = ${kInt + 1}²</strong>, on a l’encadrement à l’unité : <strong>${kInt} &lt; √${n} &lt; ${kInt + 1}</strong> (arrondi au dixième : <strong>${fmtFr(Math.round(val * 10) / 10)}</strong>).`}
      </div>
    </div>`;
}

/* ==========================================================================
 * 2. 📄 GÉNÉRATEUR DE « DEVOIR MAISON (DM) CLÉ EN MAIN » (PDF + CORRIGÉ + QR)
 * ========================================================================== */
const dmGenState = {
  title: 'Devoir Maison n°1 — Mathématiques 4e',
  dueDate: '',
  chId: '',
  exo1Key: '',
  exo2Key: '',
  taskIdx: 0,
  bonusKind: 'magic', // 'magic' | 'maze' | 'none'
  includeQr: true
};

function getFlatExercisesForChapter(chId) {
  const ch = typeof getChapterById === 'function' ? getChapterById(chId) : null;
  if (!ch || !Array.isArray(ch.sheets)) return [];
  const list = [];
  ch.sheets.forEach((sh, si) => {
    (sh.exercises || []).forEach((exo, ei) => {
      list.push({
        key: `${si}_${ei}`,
        label: `${sh.shortName || 'F' + (si + 1)} • Ex.${exo.num} — ${exo.title} (${exo.level || ''})`,
        sheet: sh,
        exo
      });
    });
  });
  return list;
}

function openDmGeneratorModal() {
  if (!dmGenState.chId) {
    dmGenState.chId = (typeof activeChapterId !== 'undefined' && activeChapterId)
      || (Array.isArray(CHAPTERS) && CHAPTERS[0] ? CHAPTERS[0].id : 'pythagore');
  }
  const exos = getFlatExercisesForChapter(dmGenState.chId);
  if (!dmGenState.exo1Key && exos[0]) dmGenState.exo1Key = exos[0].key;
  if (!dmGenState.exo2Key && exos[1]) dmGenState.exo2Key = exos[Math.min(4, exos.length - 1)].key;
  renderDmGeneratorModal();
  const m = document.getElementById('dmGeneratorModal');
  if (m) m.classList.add('open');
}

function closeDmGeneratorModal() {
  const m = document.getElementById('dmGeneratorModal');
  if (m) m.classList.remove('open');
}

function onDmChapterChange(chId) {
  dmGenState.chId = chId;
  const exos = getFlatExercisesForChapter(chId);
  dmGenState.exo1Key = exos[0] ? exos[0].key : '';
  dmGenState.exo2Key = exos[Math.min(4, exos.length - 1)] ? exos[Math.min(4, exos.length - 1)].key : '';
  renderDmGeneratorModal();
}

function renderDmGeneratorModal() {
  const body = document.getElementById('dmGeneratorBody');
  if (!body) return;
  const exos = getFlatExercisesForChapter(dmGenState.chId);
  const tasks = (typeof COMPLEX_TASKS_4E !== 'undefined' && Array.isArray(COMPLEX_TASKS_4E)) ? COMPLEX_TASKS_4E : [];
  const selTask = tasks[dmGenState.taskIdx] || tasks[0];

  body.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px;">
      <div style="display:flex; flex-direction:column; gap:4px;">
        <label style="font-size:0.78rem; font-weight:800; color:#334155;">📝 Titre du Devoir Maison</label>
        <input type="text" class="hub-input" value="${escapeHtml(dmGenState.title)}" oninput="dmGenState.title=this.value">
      </div>
      <div style="display:flex; flex-direction:column; gap:4px;">
        <label style="font-size:0.78rem; font-weight:800; color:#334155;">📅 À rendre pour le (facultatif)</label>
        <input type="text" class="hub-input" placeholder="Ex : Lundi 12 janvier" value="${escapeHtml(dmGenState.dueDate)}" oninput="dmGenState.dueDate=this.value">
      </div>
      <div style="display:flex; flex-direction:column; gap:4px;">
        <label style="font-size:0.78rem; font-weight:800; color:#334155;">📚 Chapitre principal</label>
        <select class="hub-input" onchange="onDmChapterChange(this.value)">
          ${(CHAPTERS || []).map(c => `<option value="${c.id}" ${c.id === dmGenState.chId ? 'selected' : ''}>${c.tag} — ${escapeHtml(c.title)}</option>`).join('')}
        </select>
      </div>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:10px;">
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:11px; display:flex; flex-direction:column; gap:6px;">
        <strong style="font-size:0.84rem; color:#1e3a8a;">1️⃣ Exercice 1 (Consolidation)</strong>
        <select class="hub-input" onchange="dmGenState.exo1Key=this.value;">
          ${exos.map(e => `<option value="${e.key}" ${e.key === dmGenState.exo1Key ? 'selected' : ''}>${escapeHtml(e.label)}</option>`).join('')}
        </select>
        <strong style="font-size:0.84rem; color:#1e3a8a; margin-top:4px;">2️⃣ Exercice 2 (Approfondissement)</strong>
        <select class="hub-input" onchange="dmGenState.exo2Key=this.value;">
          ${exos.map(e => `<option value="${e.key}" ${e.key === dmGenState.exo2Key ? 'selected' : ''}>${escapeHtml(e.label)}</option>`).join('')}
        </select>
      </div>

      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:11px; display:flex; flex-direction:column; gap:6px;">
        <strong style="font-size:0.84rem; color:#6b21a8;">3️⃣ Exercice 3 : Tâche complexe (Prise d'initiative)</strong>
        <select class="hub-input" onchange="dmGenState.taskIdx=Number(this.value); renderDmGeneratorModal();">
          ${tasks.map((t, i) => `<option value="${i}" ${i === dmGenState.taskIdx ? 'selected' : ''}>${escapeHtml(t.title)}</option>`).join('')}
        </select>
        ${selTask ? `<div style="font-size:0.76rem; color:#475569; background:#f8fafc; border-radius:7px; padding:6px 8px;">${escapeHtml(selTask.context.slice(0, 145))}…</div>` : ''}
      </div>
    </div>

    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:12px; padding:10px 14px;">
      <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:center;">
        <span style="font-size:0.84rem; font-weight:900; color:#312e81;">🎁 Défi Bonus (+2 pts) :</span>
        <select class="hub-select" onchange="dmGenState.bonusKind=this.value">
          <option value="magic" ${dmGenState.bonusKind === 'magic' ? 'selected' : ''}>🔢 Carré Magique 3×3 (Relatifs)</option>
          <option value="sudo" ${dmGenState.bonusKind === 'sudo' ? 'selected' : ''}>🧩 Sudomath 4×4 (Zones Σ)</option>
          <option value="none" ${dmGenState.bonusKind === 'none' ? 'selected' : ''}>Aucun bonus</option>
        </select>
        <label style="font-size:0.82rem; font-weight:800; display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
          <input type="checkbox" ${dmGenState.includeQr ? 'checked' : ''} onchange="dmGenState.includeQr=this.checked;"> 📱 Inclure QR Code Exerciseur &amp; Méthode
        </label>
      </div>
      <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printDmKeyInHandPdf()">🖨️ Générer le DM PDF (Sujet + Corrigé)</button>
    </div>`;
}

function printDmKeyInHandPdf() {
  const ch = typeof getChapterById === 'function' ? getChapterById(dmGenState.chId) : null;
  const clsName = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';
  const exos = getFlatExercisesForChapter(dmGenState.chId);
  const e1 = exos.find(x => x.key === dmGenState.exo1Key) || exos[0];
  const e2 = exos.find(x => x.key === dmGenState.exo2Key) || exos[1] || exos[0];
  const tasks = (typeof COMPLEX_TASKS_4E !== 'undefined' && Array.isArray(COMPLEX_TASKS_4E)) ? COMPLEX_TASKS_4E : [];
  const task = tasks[dmGenState.taskIdx] || tasks[0];

  let bonusData = null;
  if (dmGenState.bonusKind === 'magic' && typeof buildMagicSquareData === 'function') bonusData = buildMagicSquareData('relatifs');
  else if (dmGenState.bonusKind === 'sudo' && typeof buildSudomath4x4Data === 'function') bonusData = buildSudomath4x4Data();

  let qrHtml = '';
  if (dmGenState.includeQr && typeof window.generateQrSvg === 'function') {
    const exObj = (typeof getExerciceurForChapter === 'function') ? getExerciceurForChapter(dmGenState.chId) : null;
    const rel = exObj && exObj.file ? `${exObj.file}?from=eleves` : `eleves.html?tab=methodes&ch=${encodeURIComponent(dmGenState.chId)}`;
    let full = rel;
    try { full = new URL(rel, window.location.href).href; } catch (e) {}
    const svg = window.generateQrSvg(full, 62);
    if (svg) qrHtml = `<div style="border:1px solid #cbd5e1; border-radius:7px; padding:4px 6px; text-align:center; background:#fff;">${svg}<div style="font-size:6.5pt; font-weight:800; color:#1e3a8a;">Aide &amp; Entraînement</div></div>`;
  }

  const renderExoBlock = (entry, num, isCorr) => {
    if (!entry) return '';
    const exo = entry.exo;
    const itemsCorr = (exo.items || []).map(it => `<li><strong>${it.badge || ''} :</strong> ${it.html || ''}</li>`).join('');
    return `
      <div class="dm-exo">
        <div class="dm-exo-h"><strong>Exercice ${num} — ${escapeHtml(exo.title)}</strong><span>${isCorr ? 'Corrigé' : '/ 6 points'}</span></div>
        <div class="dm-stmt">${exo.statement || ''}</div>
        ${isCorr ? `<ul class="dm-corr-ul">${itemsCorr}</ul>` : (exo.hint ? `<div class="dm-hint">💡 <em>Coup de pouce :</em> ${exo.hint}</div>` : '')}
      </div>`;
  };

  const renderBonus = (d, isCorr) => {
    if (!d) return '';
    const cMap = {}, cLbl = {};
    if (d.cages) d.cages.forEach(cg => cg.cells.forEach(([r, c], idx) => { cMap[`${r},${c}`] = cg.color; if (idx === 0) cLbl[`${r},${c}`] = `Σ=${cg.sum}`; }));
    return `
      <div class="dm-exo" style="border-left-color:#d97706;">
        <div class="dm-exo-h" style="color:#92400e;"><strong>🎁 Défi Bonus (+2 pts) — ${escapeHtml(d.label)}</strong><span>${d.kind === 'magic' ? `Somme magique = ${escapeHtml(d.magicSumText)}` : 'Chiffres 1 à 4 + sommes Σ'}</span></div>
        <table class="dm-bt">
          ${d.grid.map((row, r) => `<tr>${row.map((val, c) => {
            const k = `${r},${c}`;
            const bg = cMap[k] ? `background:${cMap[k]};` : (d.given.has(k) ? 'background:#eef2ff;' : '');
            return `<td style="${bg}"><span class="dm-btag">${cLbl[k] || ''}</span><b>${(isCorr || d.given.has(k)) ? escapeHtml(val) : ''}</b></td>`;
          }).join('')}</tr>`).join('')}
        </table>
      </div>`;
  };

  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.5pt; line-height: 1.42; }
    .dm-hdr { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-bottom: 2.5px solid #1e3a8a; padding-bottom: 7px; margin-bottom: 10px; }
    .dm-hdr h1 { margin: 2px 0; font-size: 14pt; color: #1e3a8a; }
    .dm-exo { border: 1.4px solid #cbd5e1; border-left: 4px solid #4f46e5; border-radius: 8px; padding: 9px 11px; margin-bottom: 9px; break-inside: avoid; }
    .dm-exo-h { display: flex; justify-content: space-between; font-size: 10pt; color: #1e1b4b; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; margin-bottom: 5px; }
    .dm-hint { font-size: 8.2pt; color: #475569; background: #fffbeb; border-radius: 5px; padding: 4px 7px; margin-top: 5px; }
    .dm-corr-ul { margin: 6px 0 0 0; padding-left: 18px; font-size: 8.8pt; color: #14532d; }
    .dm-bt { border-collapse: collapse; margin: 6px auto 2px auto; }
    .dm-bt td { width: 13mm; height: 13mm; border: 1.4px solid #334155; text-align: center; vertical-align: middle; position: relative; font-size: 10pt; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .dm-btag { position: absolute; top: 1px; left: 2px; font-size: 6pt; font-weight: 800; color: #334155; }
    .dm-corr-page { page-break-before: always; }
  `;

  const bodyHtml = `
    <div class="dm-hdr">
      <div>
        <div style="font-size:8pt; font-weight:800; color:#475569;">COLLÈGE PAUL HERMANN • ${escapeHtml(clsName)} • ${ch ? escapeHtml(ch.title) : 'Mathématiques 4e'}</div>
        <h1>📄 ${escapeHtml(dmGenState.title)}</h1>
        <div style="font-size:8.4pt; color:#334155;">Nom &amp; Prénom : ............................................... ${dmGenState.dueDate ? `• <strong>À rendre le : ${escapeHtml(dmGenState.dueDate)}</strong>` : ''}</div>
      </div>
      ${qrHtml}
    </div>
    <div style="font-size:8.2pt; color:#475569; margin-bottom:8px;"><em>Soigne la présentation et rédige toutes tes étapes de calcul. Toute trace de recherche, même incomplète, sera valorisée !</em></div>
    ${renderExoBlock(e1, 1, false)}
    ${renderExoBlock(e2, 2, false)}
    ${task ? `
      <div class="dm-exo" style="border-left-color:#7c3aed;">
        <div class="dm-exo-h" style="color:#581c87;"><strong>Exercice 3 — Tâche complexe : ${escapeHtml(task.title)}</strong><span>/ 8 points</span></div>
        <p style="margin:4px 0;">${escapeHtml(task.context)}</p>
        <p style="margin:4px 0; font-weight:900;">❓ ${escapeHtml(task.question)}</p>
        <div style="font-size:7.8pt; color:#64748b;">Compétences évaluées : ${task.skills.join(' • ')}.</div>
      </div>` : ''}
    ${renderBonus(bonusData, false)}

    <div class="dm-corr-page">
      <div class="dm-hdr" style="border-bottom-color:#16a34a;">
        <div>
          <div style="font-size:8pt; font-weight:800; color:#065f46;">CORRIGÉ ENSEIGNANT — ${escapeHtml(clsName)}</div>
          <h1 style="color:#065f46;">✅ Corrigé : ${escapeHtml(dmGenState.title)}</h1>
        </div>
      </div>
      ${renderExoBlock(e1, 1, true)}
      ${renderExoBlock(e2, 2, true)}
      ${task ? `
        <div class="dm-exo" style="border-left-color:#16a34a; background:#f0fdf4;">
          <div class="dm-exo-h" style="color:#14532d;"><strong>Exercice 3 — Corrigé : ${escapeHtml(task.title)}</strong><span>/ 8 points</span></div>
          <p style="margin:4px 0; color:#14532d;">${escapeHtml(task.solution)}</p>
        </div>` : ''}
      ${renderBonus(bonusData, true)}
    </div>`;

  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${bodyHtml}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${escapeHtml(dmGenState.title)}</title><style>${css}</style></head><body>${bodyHtml}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 3. ✍️ AIDE AUX APPRÉCIATIONS DE BULLETIN PRONOTE (CLASSE + VARIANTES + CSV)
 * ========================================================================== */
const BULL_LEVELS = {
  excellent: [
    'Excellent trimestre en mathématiques ! Les notions de 4e sont solidement maîtrisées et la démarche est rigoureuse.',
    'Très bon trimestre : un travail remarquable, de la finesse dans le raisonnement et des résultats très solides.',
    'Trimestre exemplaire, porté par une excellente compréhension des attendus et une grande aisance en calcul comme en géométrie.'
  ],
  solide: [
    'Bon trimestre. Les notions essentielles sont acquises et le travail fourni porte ses fruits.',
    'Ensemble satisfaisant et régulier : les méthodes vues en classe sont globalement bien réinvesties.',
    'Un trimestre sérieux et positif, avec de bons acquis sur les chapitres étudiés.'
  ],
  convenable: [
    'Trimestre convenable dans l’ensemble, mais encore un peu irrégulier selon les notions.',
    'Des acquis corrects mais perfectibles : il faut gagner en rigueur pour franchir un cap.',
    'Ensemble juste correct ; les bases sont présentes mais demandent à être davantage consolidées.'
  ],
  fragile: [
    'Trimestre fragile. Certaines notions fondamentales restent encore hésitantes malgré des efforts.',
    'Des difficultés persistent sur les automatismes et l’application des méthodes ; il ne faut pas se décourager.',
    'Résultats trop justes ce trimestre : un travail plus régulier et ciblé est indispensable pour progresser.'
  ],
  difficulte: [
    'Trimestre très fragile en mathématiques, avec d’importantes lacunes qui freinent la progression.',
    'Les résultats restent insuffisants ; il est urgent de reprendre les bases et de s’appuyer sur les aides proposées.',
    'De réelles difficultés ce trimestre, mais des progrès restent possibles avec un investissement plus soutenu.'
  ]
};

const BULL_ATTITUDES = {
  moteur:   ['Élève moteur et dynamique en classe, toujours prêt à participer.', 'Participation pertinente et attitude exemplaire face au travail.'],
  serieux:  ['Attitude sérieuse et investissement régulier en classe.', 'Élève appliqué et attentif, soucieux de bien faire.'],
  discret:  ['Élève discret mais sérieux ; il ne faut pas hésiter à poser des questions à l’oral.', 'Comportement irréprochable, gagne à participer davantage en classe.'],
  irregulier: ['L’investissement reste trop irrégulier selon les séances.', 'Attention parfois fluctuante : davantage de constance permettrait de bien meilleurs résultats.'],
  bavard:   ['Les bavardages nuisent à la concentration et freinent la mise au travail.', 'Une attitude plus calme et concentrée en classe est attendue au prochain trimestre.']
};

const BULL_STRENGTHS = {
  none:    '',
  calcul:  'De bonnes capacités en calcul mental et automatismes.',
  geom:    'Une bonne aisance dans les raisonnements de géométrie.',
  progres: 'Des progrès encourageants constatés au fil du trimestre.',
  autonomie: 'Un travail autonome efficace sur les outils numériques.'
};

const BULL_ADVICE = {
  continuer: 'Continue ainsi !',
  approfondir: 'Poursuis dans cette dynamique en relevant les défis d’approfondissement.',
  redaction: 'Veille à mieux structurer la rédaction des démonstrations.',
  methodes:  'Appuie-toi régulièrement sur les fiches méthodes et les exerciseurs en ligne.',
  bases:     'Reprends systématiquement les automatismes quotidiens pour consolider tes bases.',
  concentration: 'Gagne en concentration en classe et relis bien tes exercices avant les évaluations.'
};

const bulletinState = {
  rows: [], // [{ name, avgPct, level, attitude, strength, advice, variantIdx, text }]
  quick: { level: 'solide', attitude: 'serieux', strength: 'progres', advice: 'methodes', variantIdx: 0 }
};

function composeBulletinText(cfg) {
  const lvls = BULL_LEVELS[cfg.level] || BULL_LEVELS.solide;
  const atts = BULL_ATTITUDES[cfg.attitude] || BULL_ATTITUDES.serieux;
  const v = cfg.variantIdx || 0;
  const parts = [
    lvls[v % lvls.length],
    atts[v % atts.length],
    BULL_STRENGTHS[cfg.strength] || '',
    BULL_ADVICE[cfg.advice] || ''
  ].filter(Boolean);
  return parts.join(' ');
}

function getStudentAvgPctFromClass(cls, stuName) {
  const recs = (cls && cls.exRecords && cls.exRecords[stuName]) ? cls.exRecords[stuName] : null;
  if (!recs) return null;
  const vals = Object.values(recs).map(r => Number(r && r.bestPct)).filter(v => !isNaN(v) && v >= 0);
  if (!vals.length) return null;
  return Math.round(vals.reduce((s, x) => s + x, 0) / vals.length);
}

function openBulletinModal() {
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : { name: '4e', students: [] };
  const students = Array.isArray(cls.students) && cls.students.length ? cls.students : ['Élève 1', 'Élève 2', 'Élève 3'];
  bulletinState.rows = students.map((name, idx) => {
    const avg = getStudentAvgPctFromClass(cls, name);
    let level = 'solide';
    if (avg !== null) {
      if (avg >= 85) level = 'excellent';
      else if (avg >= 70) level = 'solide';
      else if (avg >= 55) level = 'convenable';
      else if (avg >= 40) level = 'fragile';
      else level = 'difficulte';
    }
    const row = {
      name,
      avgPct: avg,
      level,
      attitude: 'serieux',
      strength: avg !== null && avg >= 75 ? 'autonomie' : 'none',
      advice: level === 'excellent' ? 'approfondir' : (level === 'solide' ? 'continuer' : 'methodes'),
      variantIdx: idx % 3,
      text: ''
    };
    row.text = composeBulletinText(row);
    return row;
  });
  renderBulletinModal();
  const m = document.getElementById('bulletinModal');
  if (m) m.classList.add('open');
}

function closeBulletinModal() {
  const m = document.getElementById('bulletinModal');
  if (m) m.classList.remove('open');
}

function updateBulletinRow(idx, field, val) {
  const row = bulletinState.rows[idx];
  if (!row) return;
  if (field === 'variant') row.variantIdx = (row.variantIdx + 1) % 3;
  else row[field] = val;
  if (field !== 'text') row.text = composeBulletinText(row);
  renderBulletinModal();
}

function copyBulletinRow(idx) {
  const row = bulletinState.rows[idx];
  if (!row) return;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(row.text).catch(() => {});
  const b = document.getElementById(`btnCopyBull_${idx}`);
  if (b) { b.textContent = '✓'; setTimeout(() => { b.textContent = '📋'; }, 1400); }
}

function exportBulletinCsv() {
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : { name: '4e' };
  const escCsv = (s) => `"${String(s || '').replace(/"/g, '""')}"`;
  const lines = ['Eleve;Moyenne_Exerciseurs;Appreciation_Pronote'];
  bulletinState.rows.forEach(r => {
    lines.push(`${escCsv(r.name)};${r.avgPct !== null ? r.avgPct + '%' : ''};${escCsv(r.text)}`);
  });
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `appreciations_${(cls.name || '4e').replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function copyAllBulletinText() {
  const txt = bulletinState.rows.map(r => `${r.name} : ${r.text}`).join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById('btnCopyAllBull');
  if (b) { b.textContent = '✓ Tout copié !'; setTimeout(() => { b.textContent = '📋 Copier toute la classe'; }, 1800); }
}

function renderBulletinModal() {
  const body = document.getElementById('bulletinModalBody');
  if (!body) return;
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : { name: '4e' };

  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 12px;">
      <div style="font-size:0.84rem; font-weight:700; color:#334155;">
        <strong>Classe : ${escapeHtml(cls.name)} (${bulletinState.rows.length} élèves)</strong> — Les profils sont pré-remplis depuis le suivi des exerciseurs quand il existe. Clique sur <strong>🎲</strong> pour varier la formulation !
      </div>
      <div style="display:flex; gap:7px; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" id="btnCopyAllBull" style="padding:6px 12px; font-size:0.8rem;" onclick="copyAllBulletinText()">📋 Copier toute la classe</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 12px; font-size:0.8rem;" onclick="exportBulletinCsv()">⬇️ Export CSV</button>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; gap:9px; max-height:58vh; overflow-y:auto; padding-right:2px;">
      ${bulletinState.rows.map((r, i) => `
        <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-left:4px solid #4f46e5; border-radius:11px; padding:9px 11px; display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px; justify-content:space-between;">
            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
              <strong style="font-size:0.92rem; color:#1e1b4b;">${escapeHtml(r.name)}</strong>
              ${r.avgPct !== null ? `<span class="flash-cat-pill" style="font-size:0.72rem;">🎮 ${r.avgPct} %</span>` : ''}
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
              <select class="hub-select" style="padding:3px 6px; font-size:0.76rem;" onchange="updateBulletinRow(${i},'level',this.value)">
                <option value="excellent" ${r.level === 'excellent' ? 'selected' : ''}>⭐ Excellent</option>
                <option value="solide" ${r.level === 'solide' ? 'selected' : ''}>🟢 Solide</option>
                <option value="convenable" ${r.level === 'convenable' ? 'selected' : ''}>🟡 Convenable</option>
                <option value="fragile" ${r.level === 'fragile' ? 'selected' : ''}>🟠 Fragile</option>
                <option value="difficulte" ${r.level === 'difficulte' ? 'selected' : ''}>🔴 En difficulté</option>
              </select>
              <select class="hub-select" style="padding:3px 6px; font-size:0.76rem;" onchange="updateBulletinRow(${i},'attitude',this.value)">
                <option value="moteur" ${r.attitude === 'moteur' ? 'selected' : ''}>Moteur</option>
                <option value="serieux" ${r.attitude === 'serieux' ? 'selected' : ''}>Sérieux</option>
                <option value="discret" ${r.attitude === 'discret' ? 'selected' : ''}>Discret</option>
                <option value="irregulier" ${r.attitude === 'irregulier' ? 'selected' : ''}>Irrégulier</option>
                <option value="bavard" ${r.attitude === 'bavard' ? 'selected' : ''}>Bavard</option>
              </select>
              <select class="hub-select" style="padding:3px 6px; font-size:0.76rem;" onchange="updateBulletinRow(${i},'strength',this.value)">
                <option value="none" ${r.strength === 'none' ? 'selected' : ''}>+ Point fort…</option>
                <option value="calcul" ${r.strength === 'calcul' ? 'selected' : ''}>Calcul mental</option>
                <option value="geom" ${r.strength === 'geom' ? 'selected' : ''}>Géométrie</option>
                <option value="progres" ${r.strength === 'progres' ? 'selected' : ''}>Progrès</option>
                <option value="autonomie" ${r.strength === 'autonomie' ? 'selected' : ''}>Autonomie</option>
              </select>
              <select class="hub-select" style="padding:3px 6px; font-size:0.76rem;" onchange="updateBulletinRow(${i},'advice',this.value)">
                <option value="continuer" ${r.advice === 'continuer' ? 'selected' : ''}>Continuer</option>
                <option value="approfondir" ${r.advice === 'approfondir' ? 'selected' : ''}>Approfondir</option>
                <option value="redaction" ${r.advice === 'redaction' ? 'selected' : ''}>Rédaction</option>
                <option value="methodes" ${r.advice === 'methodes' ? 'selected' : ''}>Fiches/Exos</option>
                <option value="bases" ${r.advice === 'bases' ? 'selected' : ''}>Bases/Auto.</option>
                <option value="concentration" ${r.advice === 'concentration' ? 'selected' : ''}>Concentration</option>
              </select>
              <button type="button" class="btn btn-secondary" style="padding:3px 7px; font-size:0.76rem;" onclick="updateBulletinRow(${i},'variant',0)" title="Autre formulation">🎲</button>
              <button type="button" class="btn btn-primary" id="btnCopyBull_${i}" style="padding:3px 8px; font-size:0.76rem;" onclick="copyBulletinRow(${i})" title="Copier pour Pronote">📋</button>
            </div>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <textarea class="hub-input" rows="2" style="flex:1; font-size:0.82rem; line-height:1.35; resize:vertical;" oninput="bulletinState.rows[${i}].text=this.value; document.getElementById('bullLen_${i}').textContent=this.value.length+' car.';">${escapeHtml(r.text)}</textarea>
            <span id="bullLen_${i}" style="font-size:0.72rem; font-weight:800; color:${r.text.length > 300 ? '#dc2626' : '#64748b'}; min-width:52px; text-align:right;">${r.text.length} car.</span>
          </div>
        </div>`).join('')}
    </div>`;
}
