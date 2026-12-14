/* ==========================================================================
 * MODULES PÉDAGOGIQUES v166 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 📐 Manipulateurs : Transformations (Ch. 12) & Moyenne vs Médiane (Ch. 8)
 *   2. 🧭 Bilan Diagnostic Express (6 Q -> 2 escales prioritaires, eleves.html)
 *   3. 🎟️ Ticket de Sortie (Exit Ticket — TBI & PDF 4/page A4)
 *   4. 📋 Générateur « Fiche Différenciée 3 Parcours » (PDF A4)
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

  function normAns(raw) {
    return stripHtml(raw)
      .toLowerCase().replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*')
      .replace(/²/g, '^2').replace(/\s+/g, '').replace(/^(x=|y=|réponse:|reponse:)/, '').trim();
  }

  function matchAns(uRaw, eRaw) {
    const u = normAns(uRaw), e = normAns(eRaw);
    if (!u || !e) return false;
    if (u === e) return true;
    const un = parseFloat(u.replace(/[^0-9.\-]/g, ''));
    const en = parseFloat(e.replace(/[^0-9.\-]/g, ''));
    if (!isNaN(un) && !isNaN(en) && Math.abs(un - en) < 0.015 && /^[0-9.\-+a-z%°€²³\/]+$/.test(u)) return true;
    return false;
  }

  /* ========================================================================
   * 1A. 🌀 MANIPULATEUR « TRANSFORMATIONS » (CH. 12 — TRANSLATION & ROTATION)
   * ======================================================================== */
  const trSt = {
    mode: 'trans', // trans | rot
    dx: 4, dy: 2,
    angle: 90,     // 90 | 180 | 270
    ccw: true      // sens anti-horaire (+) ou horaire (-)
  };

  function renderTransTab() {
    const basePts = [
      { n: 'A', x: -3, y: 1 },
      { n: 'B', x: -1, y: 1 },
      { n: 'C', x: -3, y: 3 }
    ];
    const signedDeg = trSt.ccw ? trSt.angle : -trSt.angle;
    const rad = (signedDeg * Math.PI) / 180;
    const imgPts = basePts.map(p => {
      if (trSt.mode === 'trans') {
        return { n: p.n + "’", x: p.x + trSt.dx, y: p.y + trSt.dy };
      }
      const nx = p.x * Math.cos(rad) - p.y * Math.sin(rad);
      const ny = p.x * Math.sin(rad) + p.y * Math.cos(rad);
      return { n: p.n + "’", x: nx, y: ny };
    });

    const W = 440, H = 290;
    const cx = 220, cy = 145, step = 24;
    const mx = (x) => cx + x * step;
    const my = (y) => cy - y * step;

    let grid = '';
    for (let gx = -8; gx <= 8; gx++) {
      const px = mx(gx);
      grid += `<line x1="${px}" y1="10" x2="${px}" y2="${H - 10}" stroke="${gx === 0 ? '#64748b' : '#e2e8f0'}" stroke-width="${gx === 0 ? 1.8 : 1}"/>`;
    }
    for (let gy = -5; gy <= 5; gy++) {
      const py = my(gy);
      grid += `<line x1="16" y1="${py}" x2="${W - 16}" y2="${py}" stroke="${gy === 0 ? '#64748b' : '#e2e8f0'}" stroke-width="${gy === 0 ? 1.8 : 1}"/>`;
    }

    const basePoly = basePts.map(p => `${mx(p.x).toFixed(1)},${my(p.y).toFixed(1)}`).join(' ');
    const imgPoly = imgPts.map(p => `${mx(p.x).toFixed(1)},${my(p.y).toFixed(1)}`).join(' ');

    let guides = '';
    if (trSt.mode === 'trans') {
      guides = basePts.map((p, i) => {
        const q = imgPts[i];
        return `<line x1="${mx(p.x).toFixed(1)}" y1="${my(p.y).toFixed(1)}" x2="${mx(q.x).toFixed(1)}" y2="${my(q.y).toFixed(1)}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5,4"/>`;
      }).join('');
    } else {
      const rA = Math.hypot(basePts[0].x, basePts[0].y) * step;
      const arcR = 34;
      const ang0 = Math.atan2(-basePts[0].y, basePts[0].x);
      const ang1 = Math.atan2(-imgPts[0].y, imgPts[0].x);
      const sx = cx + arcR * Math.cos(ang0), sy = cy + arcR * Math.sin(ang0);
      const ex = cx + arcR * Math.cos(ang1), ey = cy + arcR * Math.sin(ang1);
      const largeArc = trSt.angle > 180 ? 1 : 0;
      const sweep = trSt.ccw ? 0 : 1; // en SVG (y vers le bas), anti-horaire = sweep 0
      const arcPath = (trSt.angle > 0 && trSt.angle < 360)
        ? `<path d="M ${sx.toFixed(1)},${sy.toFixed(1)} A ${arcR},${arcR} 0 ${largeArc},${sweep} ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="#dc2626" stroke-width="2.8"/>`
        : (trSt.angle === 360 ? `<circle cx="${cx}" cy="${cy}" r="${arcR}" fill="none" stroke="#dc2626" stroke-width="2.6"/>` : '');
      guides = `
        <circle cx="${cx}" cy="${cy}" r="${rA.toFixed(1)}" fill="none" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="5,4"/>
        <line x1="${cx}" y1="${cy}" x2="${mx(basePts[0].x).toFixed(1)}" y2="${my(basePts[0].y).toFixed(1)}" stroke="#f59e0b" stroke-width="2"/>
        <line x1="${cx}" y1="${cy}" x2="${mx(imgPts[0].x).toFixed(1)}" y2="${my(imgPts[0].y).toFixed(1)}" stroke="#16a34a" stroke-width="2"/>
        ${arcPath}
        <circle cx="${cx}" cy="${cy}" r="5" fill="#dc2626"/>
        <text x="${cx + 8}" y="${cy + 15}" font-size="12" font-weight="900" fill="#dc2626">O (centre • ${trSt.angle}°)</text>`;
    }

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${trSt.mode === 'trans' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mTrMode('trans')">➡️ Translation</button>
          <button type="button" class="btn ${trSt.mode === 'rot' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mTrMode('rot')">🔄 Rotation (centre O)</button>
        </div>
        ${trSt.mode === 'trans' ? `
          <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.84rem;">
            <label>↔️ Δx = <strong>${trSt.dx > 0 ? '+' + trSt.dx : trSt.dx}</strong> <input type="range" min="-4" max="6" step="1" value="${trSt.dx}" oninput="mTrSet('dx',this.value)"></label>
            <label>↕️ Δy = <strong>${trSt.dy > 0 ? '+' + trSt.dy : trSt.dy}</strong> <input type="range" min="-4" max="2" step="1" value="${trSt.dy}" oninput="mTrSet('dy',this.value)"></label>
          </div>` : `
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <label style="display:inline-flex; align-items:center; gap:6px; font-weight:900; font-size:0.84rem; color:#4338ca;">
              🔄 Angle : <strong style="min-width:36px;">${trSt.angle}°</strong>
              <input type="range" min="0" max="360" step="5" value="${trSt.angle}" style="width:140px;" oninput="mTrSet('ang',this.value)">
            </label>
            <div style="display:flex; gap:4px; flex-wrap:wrap;">
              ${[0, 45, 90, 180, 270].map(ang => `<button type="button" class="btn ${trSt.angle === ang ? 'btn-primary' : 'btn-secondary'}" style="padding:3px 8px; font-size:0.75rem;" onclick="mTrSet('ang',${ang})">${ang}°</button>`).join('')}
            </div>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="mTrToggleDir()">${trSt.ccw ? '↺ Anti-horaire' : '↻ Horaire'}</button>
          </div>`}
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-width:540px; height:auto; display:block; margin:0 auto;">
          ${grid}
          ${guides}
          <polygon points="${basePoly}" fill="rgba(37,99,235,0.22)" stroke="#2563eb" stroke-width="2.6"/>
          <polygon points="${imgPoly}" fill="rgba(22,163,74,0.24)" stroke="#16a34a" stroke-width="2.6"/>
          ${basePts.map(p => `<circle cx="${mx(p.x).toFixed(1)}" cy="${my(p.y).toFixed(1)}" r="3.5" fill="#1d4ed8"/><text x="${(mx(p.x) - 12).toFixed(1)}" y="${(my(p.y) - 5).toFixed(1)}" font-size="11" font-weight="900" fill="#1e3a8a">${p.n}</text>`).join('')}
          ${imgPts.map(p => `<circle cx="${mx(p.x).toFixed(1)}" cy="${my(p.y).toFixed(1)}" r="3.5" fill="#15803d"/><text x="${(mx(p.x) + 6).toFixed(1)}" y="${(my(p.y) - 5).toFixed(1)}" font-size="11" font-weight="900" fill="#14532d">${p.n}</text>`).join('')}
        </svg>
      </div>

      <div style="background:#eef2ff; border:1.8px solid #6366f1; border-radius:12px; padding:10px 14px; font-size:0.86rem; font-weight:800; color:#1e1b4b; text-align:center;">
        ${trSt.mode === 'trans'
          ? `➡️ <strong>Translation</strong> de vecteur (${trSt.dx > 0 ? '+' + trSt.dx : trSt.dx} carreaux ; ${trSt.dy > 0 ? '+' + trSt.dy : trSt.dy} carreaux) : tous les sommets glissent parallèlement de la même longueur et dans le même sens !`
          : `🔄 <strong>Rotation</strong> de centre O, d’angle <strong>${trSt.angle}°</strong> (${trSt.ccw ? 'sens anti-horaire' : 'sens horaire'}) : les distances au centre (OA = OA’) et les angles sont conservés !`}
      </div>`;
  }

  /* ========================================================================
   * 1B. 📊 MANIPULATEUR « MOYENNE VS MÉDIANE » (CH. 8 STATISTIQUES)
   * ======================================================================== */
  const statSt = { vals: [8, 10, 11, 12, 14], extreme: false };

  function renderStatTab() {
    const arr = statSt.extreme ? [...statSt.vals, 20] : [...statSt.vals];
    const sorted = arr.slice().sort((a, b) => a - b);
    const sum = sorted.reduce((s, v) => s + v, 0);
    const mean = sum / sorted.length;
    const mid = Math.floor(sorted.length / 2);
    const med = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    const range = sorted[sorted.length - 1] - sorted[0];
    const fmt = (n) => (Math.round(n * 100) / 100).toString().replace('.', ',');

    // Axe SVG 0 -> 20
    const W = 520, H = 96, x0 = 26, x1 = 494;
    const mapX = (v) => x0 + (v / 20) * (x1 - x0);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <strong style="font-size:0.88rem; color:#1e3a8a;">📊 Série de notes (sur 20) — Ajuste les curseurs :</strong>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${statSt.extreme ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem; ${statSt.extreme ? 'background:#dc2626; border-color:#dc2626;' : ''}" onclick="mStatToggleExt()">
            ${statSt.extreme ? '💥 Retirer la note extrême (20)' : '💥 Ajouter une note extrême (20)'}
          </button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mStatReset()">↺ Réinitialiser</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(115px, 1fr)); gap:8px;">
        ${statSt.vals.map((v, i) => `
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:8px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#64748b;">Note ${i + 1}</div>
            <div style="font-size:1.15rem; font-weight:900; color:#0f172a;">${v}</div>
            <input type="range" min="0" max="20" step="1" value="${v}" style="width:100%;" oninput="mStatSet(${i}, this.value)">
          </div>`).join('')}
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:10px 12px;">
        <div style="font-size:0.8rem; font-weight:800; color:#475569; margin-bottom:4px;">Série rangée dans l’ordre croissant : <strong>${sorted.join(' ; ')}</strong></div>
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
          <line x1="${x0}" y1="52" x2="${x1}" y2="52" stroke="#334155" stroke-width="2.5"/>
          ${[0, 5, 10, 15, 20].map(t => `<line x1="${mapX(t)}" y1="45" x2="${mapX(t)}" y2="59" stroke="#334155" stroke-width="2"/><text x="${mapX(t)}" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">${t}</text>`).join('')}
          ${sorted.map((v, idx) => `<circle cx="${mapX(v)}" cy="52" r="6" fill="${statSt.extreme && idx === sorted.length - 1 ? '#dc2626' : '#0f172a'}" stroke="#ffffff" stroke-width="1.8"/>`).join('')}
          <!-- Moyenne (triangle bleu au-dessus) -->
          <polygon points="${mapX(mean)},40 ${mapX(mean) - 7},26 ${mapX(mean) + 7},26" fill="#2563eb"/>
          <text x="${mapX(mean)}" y="19" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">Moy. ${fmt(mean)}</text>
          <!-- Médiane (losange vert en dessous) -->
          <polygon points="${mapX(med)},60 ${mapX(med) + 7},68 ${mapX(med)},76 ${mapX(med) - 7},68" fill="#16a34a"/>
          <text x="${mapX(med)}" y="91" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">Méd. ${fmt(med)}</text>
        </svg>
      </div>

      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; text-align:center;">
        <div style="background:#dbeafe; border:1.8px solid #2563eb; border-radius:12px; padding:10px;">
          <div style="font-size:0.74rem; font-weight:900; color:#1d4ed8;">MOYENNE</div>
          <div style="font-size:1.35rem; font-weight:900; color:#1e3a8a;">${fmt(mean)}</div>
        </div>
        <div style="background:#dcfce7; border:1.8px solid #16a34a; border-radius:12px; padding:10px;">
          <div style="font-size:0.74rem; font-weight:900; color:#15803d;">MÉDIANE</div>
          <div style="font-size:1.35rem; font-weight:900; color:#14532d;">${fmt(med)}</div>
        </div>
        <div style="background:#fef3c7; border:1.8px solid #f59e0b; border-radius:12px; padding:10px;">
          <div style="font-size:0.74rem; font-weight:900; color:#92400e;">ÉTENDUE (Max − Min)</div>
          <div style="font-size:1.35rem; font-weight:900; color:#78350f;">${fmt(range)}</div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🧭 « BILAN DIAGNOSTIC EXPRESS » (6 Q -> 2 ESCALES PRIORITAIRES, eleves.html)
   * ======================================================================== */
  const DIAG_PILLARS = [
    { chId: 'nombres-relatifs',          label: '± Relatifs',         fallback: { q: 'Calcule (−6) × (−4)', a: '24' } },
    { chId: 'fractions',                 label: '🍰 Fractions',       fallback: { q: 'Calcule 2/3 + 5/3 (en fraction irréductible ou décimal)', a: '7/3' } },
    { chId: 'calcul-litteral-equations', label: '⚖️ Littéral/Éq.',    fallback: { q: 'Résous 3x + 4 = 19 (donne juste le nombre)', a: '5' } },
    { chId: 'pythagore',                 label: '📐 Pythagore',       fallback: { q: 'Triangle rectangle de côtés 3 cm et 4 cm : longueur de l’hypoténuse (en cm) ?', a: '5' } },
    { chId: 'produit-en-croix',          label: '🛍️ Proportionnalité',fallback: { q: '3 samoussas coûtent 1,50 €. Combien coûtent 6 samoussas (en €) ?', a: '3' } },
    { chId: 'puissances',                label: '🌋 Puissances',      fallback: { q: 'Combien vaut 10² × 10³ ? (écris 10^5 ou 100000)', a: '10^5' } }
  ];

  const diagSt = { questions: [], idx: 0, results: [], ans: '', done: false };

  function openDiagnosticModal() {
    const chapters = getChapters();
    diagSt.questions = DIAG_PILLARS.map(p => {
      const ch = chapters.find(c => c.id === p.chId);
      let picked = null;
      if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
        try {
          const it = ch.flashGenerators[Math.floor(Math.random() * ch.flashGenerators.length)]();
          if (it && it.question && it.answer) picked = { q: it.question, a: String(it.answer), detail: it.detail || '' };
        } catch (e) {}
      }
      if (!picked) picked = { q: p.fallback.q, a: p.fallback.a, detail: '' };
      return { chId: p.chId, chTitle: ch ? `${ch.tag} — ${ch.title}` : p.label, label: p.label, q: picked.q, a: picked.a, detail: picked.detail };
    });
    diagSt.idx = 0;
    diagSt.results = [];
    diagSt.ans = '';
    diagSt.done = false;

    let ov = document.getElementById('stuDiagOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'stuDiagOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:376; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDiagnosticUI();
  }

  function closeDiagnosticModal() {
    const ov = document.getElementById('stuDiagOverlay');
    if (ov) ov.style.display = 'none';
  }

  function submitDiagAnswer() {
    const cur = diagSt.questions[diagSt.idx];
    const ok = matchAns(diagSt.ans, cur.a);
    diagSt.results.push({ ...cur, ok, given: diagSt.ans });
    diagSt.ans = '';
    if (diagSt.idx < diagSt.questions.length - 1) {
      diagSt.idx++;
    } else {
      diagSt.done = true;
    }
    renderDiagnosticUI();
  }

  function renderDiagnosticUI() {
    const ov = document.getElementById('stuDiagOverlay');
    if (!ov || ov.style.display === 'none') return;

    if (diagSt.done) {
      const okCount = diagSt.results.filter(r => r.ok).length;
      const failed = diagSt.results.filter(r => !r.ok);
      const priorities = (failed.length ? failed : diagSt.results).slice(0, 2);
      const exList = getExList();

      ov.innerHTML = `
        <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:680px; width:100%; max-height:88vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:13px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
            <strong style="font-size:1.1rem; color:#1e3a8a;">🧭 Résultat de ton Bilan Diagnostic : ${okCount} / 6</strong>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDiagnosticModal()">✕ Fermer</button>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(185px, 1fr)); gap:8px;">
            ${diagSt.results.map(r => `
              <div style="border:1.8px solid ${r.ok ? '#16a34a' : '#dc2626'}; background:${r.ok ? '#f0fdf4' : '#fef2f2'}; border-radius:11px; padding:9px 11px;">
                <div style="font-weight:900; font-size:0.86rem; color:${r.ok ? '#14532d' : '#991b1b'};">${r.ok ? '✅' : '❌'} ${esc(r.label)}</div>
                ${!r.ok ? `<div style="font-size:0.74rem; color:#7f1d1d; margin-top:3px;">Attendu : <strong>${r.a}</strong></div>` : `<div style="font-size:0.74rem; color:#15803d; margin-top:3px;">Acquis sur ce test !</div>`}
              </div>`).join('')}
          </div>

          <div style="background:linear-gradient(135deg,#eef2ff,#fefce8); border:2px solid #4f46e5; border-radius:14px; padding:13px 15px; display:flex; flex-direction:column; gap:9px;">
            <strong style="font-size:0.96rem; color:#1e1b4b;">🎯 Tes 2 escales prioritaires recommandées :</strong>
            ${priorities.map(p => {
              const ex = exList.find(e => Array.isArray(e.chapterIds) && e.chapterIds.includes(p.chId));
              return `
                <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:11px; padding:9px 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                  <div><strong style="font-size:0.9rem;">${esc(p.chTitle)}</strong></div>
                  <div style="display:flex; gap:6px;">
                    ${ex ? `<a href="${esc(ex.file)}" class="btn btn-primary" style="padding:5px 11px; font-size:0.8rem; text-decoration:none;">🎮 S’entraîner</a>` : ''}
                    <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="closeDiagnosticModal(); window.openStudentMethod && window.openStudentMethod('${esc(p.chId)}');">📖 Méthode</button>
                  </div>
                </div>`;
            }).join('')}
          </div>

          <div style="display:flex; justify-content:flex-end; gap:8px;">
            <button type="button" class="btn btn-secondary" onclick="openDiagnosticModal()">🔄 Refaire un diagnostic</button>
            <button type="button" class="btn btn-primary" onclick="closeDiagnosticModal()">⛵ Retour au Parcours</button>
          </div>
        </div>`;
      return;
    }

    const cur = diagSt.questions[diagSt.idx];
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:600px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1rem; color:#1e3a8a;">🧭 Bilan Diagnostic Express • Question ${diagSt.idx + 1} / 6</strong>
          <button type="button" class="btn btn-secondary" style="padding:3px 9px;" onclick="closeDiagnosticModal()">✕</button>
        </div>
        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(cur.label)}</span>
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:14px; font-size:1.05rem; font-weight:800;">
          <button type="button" class="dys-speak-btn" onclick="window.speakFrMath && window.speakFrMath(this.parentElement, this)">🔊 Lire</button>
          <div>${cur.q}</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input type="text" id="stuDiagInput" class="auto-input" style="flex:1; min-width:180px;" placeholder="Ta réponse (ou laisse vide si tu ne sais pas)..." value="${esc(diagSt.ans)}" oninput="diagSetAns(this.value)" onkeydown="if(event.key==='Enter') submitDiagAnswer()">
          <button type="button" class="btn btn-primary" onclick="submitDiagAnswer()">${diagSt.idx < 5 ? 'Suivante →' : 'Voir mon bilan 🎯'}</button>
        </div>
      </div>`;
    setTimeout(() => { const inp = document.getElementById('stuDiagInput'); if (inp) inp.focus(); }, 30);
  }

  /* ========================================================================
   * 3. 🎟️ « TICKET DE SORTIE » (EXIT TICKET — TBI PLEIN ÉCRAN & PDF 4/PAGE A4)
   * ======================================================================== */
  const ticketSt = { chId: '', qHtml: '', ansHtml: '' };

  function pickTicketQuestion(chId) {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === chId) || chapters[0];
    if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
      try {
        const it = ch.flashGenerators[Math.floor(Math.random() * ch.flashGenerators.length)]();
        if (it && it.question) {
          ticketSt.qHtml = it.question;
          ticketSt.ansHtml = String(it.answer || '');
          return;
        }
      } catch (e) {}
    }
    ticketSt.qHtml = 'Résume en une phrase la méthode clé vue aujourd’hui et donne un exemple.';
    ticketSt.ansHtml = 'Réponse libre vérifiée par le professeur.';
  }

  function openTicketSortieModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'pythagore');
    ticketSt.chId = chId || ticketSt.chId || fallback;
    pickTicketQuestion(ticketSt.chId);

    let ov = document.getElementById('ticketSortieOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ticketSortieOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:372; background:rgba(15,23,42,0.8); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTicketSortieModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderTicketSortieModal();
  }

  function closeTicketSortieModal() {
    const ov = document.getElementById('ticketSortieOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderTicketSortieModal() {
    const ov = document.getElementById('ticketSortieOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === ticketSt.chId) || chapters[0];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:760px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🎟️ Ticket de Sortie (Exit Ticket — Fin de séance)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeTicketSortieModal()">✕ Fermer</button>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <select class="hub-select" style="flex:1; min-width:220px;" onchange="ticketSetCh(this.value)">
            ${chapters.map(c => `<option value="${esc(c.id)}" ${ticketSt.chId === c.id ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-secondary" onclick="ticketNewQ()">🎲 Autre question</button>
        </div>

        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; gap:12px;">
          <div style="font-size:0.82rem; font-weight:900; color:#fde047; text-transform:uppercase;">🎟️ TICKET DE SORTIE • ${esc(ch ? ch.tag + ' — ' + ch.title : 'Maths 4e')}</div>
          <div id="ticketStageTxt" style="font-size:clamp(1.25rem, 2.5vw, 1.7rem); font-weight:900; line-height:1.4; background:rgba(255,255,255,0.1); padding:14px; border-radius:12px;">
            ${ticketSt.qHtml}
          </div>
          <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; font-size:0.86rem; font-weight:800;">
            <span style="background:#16a34a; padding:4px 12px; border-radius:999px;">🟢 J’ai compris</span>
            <span style="background:#d97706; padding:4px 12px; border-radius:999px;">🟡 À revoir</span>
            <span style="background:#dc2626; padding:4px 12px; border-radius:999px;">🔴 Besoin d’aide</span>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.82rem; color:#475569; font-weight:800;">✅ Réponse attendue : <strong style="color:#15803d;">${ticketSt.ansHtml}</strong></span>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('ticketStageTxt'), this)">🔊 Lire</button>
            <button type="button" class="btn btn-primary" onclick="printTicketSortiePdf()">🖨️ Imprimer 4 Tickets / A4 (PDF)</button>
          </div>
        </div>
      </div>`;
  }

  function printTicketSortiePdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === ticketSt.chId) || chapters[0];
    const chLabel = ch ? `${ch.tag} — ${ch.title}` : 'Maths 4e';
    const oneTicket = `
      <div class="tkt">
        <div class="tkt-hdr"><strong>🎟️ TICKET DE SORTIE — ${esc(chLabel)}</strong><span>Prénom : _____________________</span></div>
        <div class="tkt-q">${ticketSt.qHtml}</div>
        <div class="tkt-ans">Ma réponse / mon calcul :</div>
        <div class="tkt-eval">
          <strong>Mon ressenti aujourd’hui :</strong>
          <span>☐ 🟢 J’ai compris</span>
          <span>☐ 🟡 À revoir</span>
          <span>☐ 🔴 Besoin d’aide</span>
        </div>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Tickets de Sortie — ${esc(chLabel)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 9mm; font-size: 9.5pt; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; }
        .tkt { border: 1.8px dashed #334155; border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; justify-content: space-between; min-height: 128mm; }
        .tkt-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.6px solid #1e3a8a; padding-bottom: 5px; font-size: 8.6pt; color: #1e3a8a; gap: 6px; }
        .tkt-q { background: #f8fafc; border: 1.4px solid #cbd5e1; border-radius: 8px; padding: 10px; font-weight: 800; font-size: 10pt; margin: 8px 0; }
        .tkt-ans { flex: 1; border: 1.3px dotted #94a3b8; border-radius: 8px; padding: 8px; color: #64748b; font-size: 8.5pt; margin-bottom: 8px; }
        .tkt-eval { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; background: #fefce8; border: 1.3px solid #eab308; border-radius: 7px; padding: 6px 8px; font-size: 8.4pt; font-weight: 800; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="grid">${oneTicket}${oneTicket}${oneTicket}${oneTicket}</div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 4. 📋 GÉNÉRATEUR « FICHE DIFFÉRENCIÉE 3 PARCOURS » (PDF A4 + CORRIGÉ P.2)
   * ======================================================================== */
  const diffSt = { chId: 'all' };

  function openDiffSheetModal() {
    let ov = document.getElementById('diffSheetOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'diffSheetOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:373; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeDiffSheetModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDiffSheetModal();
  }

  function closeDiffSheetModal() {
    const ov = document.getElementById('diffSheetOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderDiffSheetModal() {
    const ov = document.getElementById('diffSheetOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:650px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📋 Fiche Différenciée « 3 Parcours » (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDiffSheetModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre ciblé :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="diffSetCh(this.value)">
            <option value="all" ${diffSt.chId === 'all' ? 'selected' : ''}>🔀 Mix Programme 4e (Révisions différenciées)</option>
            ${chapters.map(ch => `<option value="${esc(ch.id)}" ${diffSt.chId === ch.id ? 'selected' : ''}>${esc(ch.tag)} — ${esc(ch.title)}</option>`).join('')}
          </select>
        </label>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; font-size:0.8rem; font-weight:800; text-align:center;">
          <div style="background:#dcfce7; border:1.5px solid #16a34a; border-radius:10px; padding:8px; color:#14532d;">🟢 Parcours 1<br>Coup de pouce</div>
          <div style="background:#dbeafe; border:1.5px solid #2563eb; border-radius:10px; padding:8px; color:#1e3a8a;">🔵 Parcours 2<br>Objectif 4e</div>
          <div style="background:#f3e8ff; border:1.5px solid #7c3aed; border-radius:10px; padding:8px; color:#5b21b6;">🟣 Parcours 3<br>Défi</div>
        </div>
        <div style="font-size:0.82rem; color:#475569; font-weight:700;">
          Génère une <strong>seule feuille A4 élève</strong> contenant les 3 parcours progressifs + le <strong>corrigé complet en page 2</strong> (éditable avant impression, sans <code>about:blank</code>).
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printDiffSheetPdf()">🖨️ Générer la Fiche 3 Parcours (PDF)</button>
        </div>
      </div>`;
  }

  function printDiffSheetPdf() {
    const chapters = getChapters();
    const pool = diffSt.chId === 'all' ? chapters : chapters.filter(c => c.id === diffSt.chId);
    const gens = [];
    pool.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, fn }));
    });
    const items = [];
    const seen = new Set();
    let guard = 0;
    while (items.length < 6 && guard < 100 && gens.length) {
      guard++;
      const g = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = g.fn();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            items.push({ cat: it.category || g.chTitle, q: it.question, a: String(it.answer), detail: it.detail || '' });
          }
        }
      } catch (e) {}
    }
    if (items.length < 3) return;
    const chLabel = diffSt.chId === 'all' ? 'Mix Programme 4e' : (pool[0] ? `${pool[0].tag} — ${pool[0].title}` : '4e');

    const tracks = [
      { title: '🟢 PARCOURS 1 — Coup de pouce (Je consolide les bases)', bg: '#f0fdf4', bd: '#16a34a', col: '#14532d', qs: items.slice(0, 2), tip: '💡 Pense à relire la Fiche Méthode et à poser tes calculs étape par étape.' },
      { title: '🔵 PARCOURS 2 — Objectif 4e (Attendus du niveau)',        bg: '#eff6ff', bd: '#2563eb', col: '#1e3a8a', qs: items.slice(2, 4), tip: '✍️ Rédige soigneusement ton raisonnement et n’oublie pas les unités.' },
      { title: '🟣 PARCOURS 3 — Défi (Pour aller plus loin)',             bg: '#faf5ff', bd: '#7c3aed', col: '#5b21b6', qs: items.slice(4, 6), tip: '🚀 Cherche une méthode rapide ou vérifie ton résultat par un calcul inverse.' }
    ];

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Différenciée 3 Parcours — ${esc(chLabel)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm; font-size: 9.5pt; line-height: 1.42; }
        .hdr { background: linear-gradient(135deg,#0f172a,#1e3a8a); color:#fff; border-radius:11px; padding:11px 15px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; }
        .track { border:1.8px solid; border-radius:11px; padding:10px 13px; margin-bottom:10px; page-break-inside:avoid; }
        .q-row { background:#ffffff; border:1.2px solid #cbd5e1; border-radius:8px; padding:8px 10px; margin-top:7px; }
        .ans-line { margin-top:7px; border-top:1px dotted #94a3b8; padding-top:4px; color:#64748b; font-size:8.6pt; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="hdr">
        <div>
          <div style="font-size:13pt; font-weight:900;">📋 Fiche Différenciée « 3 Parcours » — ${esc(chLabel)}</div>
          <div style="font-size:8.6pt; color:#cbd5e1;">Collège Paul Hermann • Choisis le parcours indiqué par ton professeur</div>
        </div>
        <div style="font-size:9pt; font-weight:800;">Nom : _______________________</div>
      </div>
      ${tracks.map((tr, ti) => `
        <div class="track" style="background:${tr.bg}; border-color:${tr.bd};">
          <div style="font-weight:900; color:${tr.col}; font-size:10.2pt;">${tr.title}</div>
          <div style="font-size:8.2pt; color:#475569; margin-top:2px;">${tr.tip}</div>
          ${tr.qs.map((q, qi) => `
            <div class="q-row">
              <strong>Ex. ${ti * 2 + qi + 1} (${esc(q.cat)}) :</strong> ${q.q}
              <div class="ans-line">Réponse &amp; démarche : _________________________________________________________________</div>
            </div>`).join('')}
        </div>`).join('')}

      <div class="page-break">
        <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">✅ Corrigé — Fiche Différenciée 3 Parcours (${esc(chLabel)})</h2>
        <ol style="line-height:1.6;">
          ${items.map(q => `<li><strong>${esc(q.cat)} :</strong> ${esc(stripHtml(q.q))} → <strong style="color:#15803d;">${q.a}</strong> ${q.detail ? `<em>(${esc(stripHtml(q.detail))})</em>` : ''}</li>`).join('')}
        </ol>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES & HOOK NON-INTRUSIF SUR PARCOURS ÉLÈVES
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'trans', label: '🌀 Transformations',     render: renderTransTab });
    window.registerManipTab({ id: 'stats', label: '📊 Moyenne / Médiane',  render: renderStatTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_trans',  cat: '🧱 Manip',  icon: '🌀', label: 'Transformations Dynamiques (Translation & Rotation)', kw: 'translation rotation transformation vecteur quadrillage', run: () => window.openManipLab && window.openManipLab('trans') });
    window.registerCmdTool({ id: 'tool_statm',  cat: '🧱 Manip',  icon: '📊', label: 'Moyenne vs Médiane en direct (Valeur extrême)', kw: 'moyenne mediane etendue statistiques extreme curseur', run: () => window.openManipLab && window.openManipLab('stats') });
    window.registerCmdTool({ id: 'tool_ticket', cat: '🎟️ Rituel', icon: '🎟️', label: 'Ticket de Sortie (Exit Ticket TBI + PDF 4/A4)', kw: 'ticket sortie exit ticket fin heure bilan pdf', run: () => openTicketSortieModal() });
    window.registerCmdTool({ id: 'pdf_diff3',   cat: '🖨️ PDF',    icon: '📋', label: 'Fiche Différenciée 3 Parcours (PDF A4 + Corrigé)', kw: 'fiche differenciee 3 parcours coup pouce defi pdf', run: openDiffSheetModal });
  }

  function injectDiagButtonInParcours() {
    const panel = document.getElementById('aventurePanel');
    if (!panel) return;
    const pills = panel.querySelector('.adv-filter-pills');
    if (!pills || pills.querySelector('#btnDiagExpress')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnDiagExpress';
    btn.className = 'adv-pill';
    btn.style.cssText = 'background:#16a34a; border-color:#4ade80; color:#ffffff; font-weight:900;';
    btn.textContent = '🧭 Diagnostic (6 Q)';
    btn.title = 'Faire 6 questions flash pour trouver tes 2 escales prioritaires';
    btn.addEventListener('click', openDiagnosticModal);
    pills.appendChild(btn);
  }

  function initV166() {
    if (document.getElementById('aventurePanel') && typeof window.renderAventurePanel === 'function' && !window.renderAventurePanel.__v166Wrapped) {
      const origR = window.renderAventurePanel;
      const wrapped = function () {
        const res = origR.apply(this, arguments);
        injectDiagButtonInParcours();
        return res;
      };
      wrapped.__v166Wrapped = true;
      window.renderAventurePanel = wrapped;
      injectDiagButtonInParcours();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDiagnosticModal();
      closeTicketSortieModal();
      closeDiffSheetModal();
    }
  });

  // Expose minimal clean API
  window.mTrMode = (m) => { trSt.mode = m; refreshManip(); };
  window.mTrSet = (k, v) => { const n = parseInt(v, 10) || 0; if (k === 'dx') trSt.dx = n; else if (k === 'dy') trSt.dy = n; else trSt.angle = n; refreshManip(); };
  window.mTrToggleDir = () => { trSt.ccw = !trSt.ccw; refreshManip(); };

  window.mStatSet = (i, v) => { statSt.vals[i] = Math.max(0, Math.min(20, parseInt(v, 10) || 0)); refreshManip(); };
  window.mStatToggleExt = () => { statSt.extreme = !statSt.extreme; refreshManip(); };
  window.mStatReset = () => { statSt.vals = [8, 10, 11, 12, 14]; statSt.extreme = false; refreshManip(); };

  window.openDiagnosticModal = openDiagnosticModal;
  window.closeDiagnosticModal = closeDiagnosticModal;
  window.diagSetAns = (v) => { diagSt.ans = v; };
  window.submitDiagAnswer = submitDiagAnswer;

  window.openTicketSortieModal = openTicketSortieModal;
  window.closeTicketSortieModal = closeTicketSortieModal;
  window.ticketSetCh = (id) => { ticketSt.chId = id; pickTicketQuestion(id); renderTicketSortieModal(); };
  window.ticketNewQ = () => { pickTicketQuestion(ticketSt.chId); renderTicketSortieModal(); };
  window.printTicketSortiePdf = printTicketSortiePdf;

  window.openDiffSheetModal = openDiffSheetModal;
  window.closeDiffSheetModal = closeDiffSheetModal;
  window.diffSetCh = (id) => { diffSt.chId = id; };
  window.printDiffSheetPdf = printDiffSheetPdf;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV166, 160));
  } else {
    setTimeout(initV166, 160);
  }
})();
