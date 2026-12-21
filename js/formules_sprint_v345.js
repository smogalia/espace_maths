/* ==========================================================================
 * ⚡ SPRINT DES 24 FORMULES & THÉORÈMES 4e + FORMULAIRE ULTIME A4 (v342 / v345)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 24 formules/propriétés incontournables des 19 chapitres (vraies fractions .frac)
 *   • Mode Sprint Chrono 60 s (combos ×2 + record Cloud) • Mode Révision Libre • Fiche A4 1 page
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_formules_sprint_v1';
  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const fr = (a, b) => `<span class="frac"><span class="num">${a}</span><span class="den">${b}</span></span>`;

  function beep(freq, dur) { try { if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur); else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3); } catch (e) {} }
  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') return { best60: Number(p.best60) || 0, revOk: Number(p.revOk) || 0 };
    } catch (e) {}
    return { best60: 0, revOk: 0 };
  }
  function saveStats(s) { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {} }

  const FORMULAS_24 = [
    { ch: 'Ch. 1', q: 'Augmenter un prix de t % revient à le multiplier par…', a: `1 + ${fr('t', '100')}`, w: [`1 − ${fr('t', '100')}`, fr('t', '100'), '100 + t'] },
    { ch: 'Ch. 1', q: 'Baisser un prix de 20 % revient à le multiplier par…', a: '0,80', w: ['0,20', '1,20', '0,08'] },
    { ch: 'Ch. 2', q: 'Théorème de Pythagore (ABC rectangle en A) :', a: 'BC² = AB² + AC²', w: ['AB² = BC² + AC²', 'BC = AB + AC', 'AC² = BC² + AB²'] },
    { ch: 'Ch. 3', q: 'Soustraire un nombre négatif : a − (−b) = …', a: 'a + b', w: ['a − b', '−a − b', '−a × b'] },
    { ch: 'Ch. 3', q: 'Produit de deux nombres négatifs : (−) × (−) = …', a: 'Positif (+)', w: ['Négatif (−)', 'Toujours 0', 'Dépend du plus grand'] },
    { ch: 'Ch. 4', q: 'Diviser par une fraction (≠ 0), c’est…', a: 'Multiplier par son inverse', w: ['Multiplier par son opposé', 'Diviser les numérateurs', 'Ajouter les dénominateurs'] },
    { ch: 'Ch. 5', q: 'Distributivité simple : k(a + b) = …', a: 'ka + kb', w: ['ka + b', 'k + a + b', 'kab'] },
    { ch: 'Ch. 6', q: 'Produit de puissances de 10 : 10ᵃ × 10ᵇ = …', a: '10<sup>a + b</sup>', w: ['10<sup>a × b</sup>', '10<sup>a − b</sup>', '100<sup>a + b</sup>'] },
    { ch: 'Ch. 6', q: `Quotient de puissances de 10 : ${fr('10<sup>a</sup>', '10<sup>b</sup>')} = …`, a: '10<sup>a − b</sup>', w: ['10<sup>a + b</sup>', '10<sup>a ÷ b</sup>', '1<sup>a − b</sup>'] },
    { ch: 'Ch. 6', q: 'Puissance d’une puissance : (10ᵃ)ᵇ = …', a: '10<sup>a × b</sup>', w: ['10<sup>a + b</sup>', '10<sup>a − b</sup>', '10<sup>b</sup>'] },
    { ch: 'Ch. 6', q: 'Condition sur a en notation scientifique a × 10ⁿ :', a: '1 ≤ a < 10', w: ['0 < a < 1', '1 ≤ a ≤ 100', 'a est entier'] },
    { ch: 'Ch. 7', q: 'Théorème de Thalès avec (MN) // (BC) (sommet A) :', a: `${fr('AM', 'AB')} = ${fr('AN', 'AC')} = ${fr('MN', 'BC')}`, w: [`${fr('AM', 'MB')} = ${fr('AN', 'NC')}`, `${fr('AM', 'AC')} = ${fr('AN', 'AB')}`, 'AM + AB = AN + AC'] },
    { ch: 'Ch. 8', q: 'Angle d’un secteur dans un diagramme circulaire :', a: `${fr('Effectif', 'Total')} × 360°`, w: [`${fr('Effectif', 'Total')} × 100°`, `${fr('Total', 'Effectif')} × 360°`, 'Effectif × 180°'] },
    { ch: 'Ch. 8', q: 'Étendue d’une série statistique :', a: 'Max − Min', w: ['Max + Min', '(Max + Min) ÷ 2', 'Valeur du milieu'] },
    { ch: 'Ch. 9', q: 'Probabilité de l’événement contraire p(non A) :', a: '1 − p(A)', w: ['1 + p(A)', '1 ÷ p(A)', '100 − p(A)'] },
    { ch: 'Ch. 10', q: 'Volume d’une pyramide ou d’un cône :', a: fr('Aire<sub>base</sub> × h', '3'), w: ['Aire<sub>base</sub> × h', fr('Aire<sub>base</sub> × h', '2'), 'π × r² × h'] },
    { ch: 'Ch. 10', q: 'Équivalence exacte Volume ↔ Capacité :', a: '1 dm³ = 1 L', w: ['1 cm³ = 1 L', '1 m³ = 10 L', '1 dm³ = 100 L'] },
    { ch: 'Ch. 10', q: 'Si les longueurs sont multipliées par k, le VOLUME est multiplié par…', a: 'k³', w: ['k', 'k²', '3k'] },
    { ch: 'Ch. 11', q: 'Formule du cosinus d’un angle aigu α (CAH) :', a: fr('Côté adjacent', 'Hypoténuse'), w: [fr('Hypoténuse', 'Adjacent'), fr('Opposé', 'Hypoténuse'), fr('Opposé', 'Adjacent')] },
    { ch: 'Ch. 13', q: 'Passer d’une vitesse en m/s à une vitesse en km/h :', a: '× 3,6', w: ['÷ 3,6', '× 60', '× 1 000'] },
    { ch: 'Ch. 13', q: 'Formule de la vitesse moyenne v :', a: fr('d', 't'), w: ['d × t', fr('t', 'd'), 'd + t'] },
    { ch: 'Ch. 15', q: 'Les 3 cas d’égalité de deux triangles :', a: 'CCC • CAC • ACA', w: ['AAA • CCA • CCC', 'CCC • AAA • ACA', 'CAC • CCA • AAA'] },
    { ch: 'Ch. 17', q: 'Centre du cercle circonscrit à un triangle rectangle :', a: 'Milieu de l’hypoténuse', w: ['Sommet de l’angle droit', 'Centre de gravité', 'Milieu d’un petit côté'] },
    { ch: 'Ch. 18', q: 'Angle extérieur Scratch pour tracer un polygone régulier à n côtés :', a: fr('360°', 'n'), w: [fr('180°', 'n'), 'n × 90°', '360° − n'] }
  ];

  const st = {
    targetId: 'stuFormulesWrap',
    mode: 'sprint', // 'sprint' | 'rev'
    running: false,
    ended: false,
    rem: 60,
    score: 0,
    combo: 0,
    timerId: null,
    cur: null,
    picked: null,
    checked: false,
    stats: loadStats()
  };

  function _stop() { if (st.timerId) { clearInterval(st.timerId); st.timerId = null; } st.running = false; }

  function pickNext() {
    const item = FORMULAS_24[Math.floor(Math.random() * FORMULAS_24.length)];
    const opts = [{ ok: true, html: item.a }, ...item.w.map(x => ({ ok: false, html: x }))].sort(() => Math.random() - 0.5);
    st.cur = { item, opts };
    st.picked = null; st.checked = false;
  }

  function startSprint() {
    _stop();
    st.mode = 'sprint'; st.running = true; st.ended = false; st.rem = 60; st.score = 0; st.combo = 0;
    pickNext();
    st.timerId = setInterval(() => {
      st.rem = Math.max(0, st.rem - 1);
      const el = document.getElementById('phFrmClk');
      if (el) el.textContent = `⏱️ ${st.rem} s`;
      if (st.rem <= 0) {
        _stop(); st.ended = true;
        st.stats.best60 = Math.max(st.stats.best60, st.score);
        saveStats(st.stats);
        beep(940, 0.18);
        try {
          if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
          if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_formules_4e', Math.min(40, st.score * 2), 100);
          if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('FORMULES_4E', 'SPRINT_60S', st.score, Math.max(10, st.score), 100);
          if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        } catch (e) {}
        renderUI();
      }
    }, 1000);
    renderUI();
  }

  function answer(idx) {
    if (!st.cur) return;
    const isOk = !!st.cur.opts[idx].ok;
    if (st.mode === 'sprint' && st.running) {
      if (isOk) { st.combo++; st.score += st.combo >= 4 ? 2 : 1; beep(880, 0.08); }
      else { st.combo = 0; beep(220, 0.1); }
      pickNext(); renderUI(); return;
    }
    if (st.checked) return;
    st.picked = idx; st.checked = true;
    if (isOk) { st.stats.revOk++; saveStats(st.stats); beep(880, 0.12); }
    else beep(220, 0.14);
    renderUI();
  }

  function printFormulaireA4() {
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    const css = `@page{size:A4 portrait;margin:8mm;}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;margin:0;font-size:8.2pt;line-height:1.3;}.grid{display:grid;grid-template-columns:1fr 1fr;gap:4.5px;margin-top:6px;}.row{border:1.1px solid #cbd5e1;border-left:3.5px solid #4f46e5;border-radius:6px;padding:4px 7px;background:#f8fafc;display:flex;justify-content:space-between;align-items:center;gap:6px;}.frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 2px;line-height:1.0;}.frac .num{border-bottom:1.1px solid #0f172a;padding:0 2px;}.frac .den{padding:0 2px;}@media print{.no-print{display:none!important;}}`;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Formulaire Ultime Maths 4e — Collège Paul Hermann</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a;color:#fff;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong>📘 Formulaire Ultime Maths 4e — 24 Formules &amp; Propriétés en 1 page A4</strong>
        <button type="button" onclick="window.print()" style="padding:5px 14px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-weight:900;cursor:pointer;">🖨️ Imprimer / Plastifier</button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2.5px solid #1e3a8a;padding-bottom:4px;">
        <div>
          <div style="font-size:7.4pt;font-weight:900;color:#4f46e5;text-transform:uppercase;">Collège Paul Hermann • L’Essentiel à connaître par cœur (19 Chapitres)</div>
          <h1 style="margin:1px 0;font-size:13pt;color:#1e3a8a;">📘 FORMULAIRE ULTIME DE MATHÉMATIQUES 4<sup>e</sup></h1>
        </div>
        <img src="${logoUrl}" alt="CPH" style="height:11mm;border-radius:4px;">
      </div>
      <div class="grid">
        ${FORMULAS_24.map(f => `<div class="row"><div><span style="font-size:7pt;font-weight:900;color:#4f46e5;">${f.ch}</span><div style="font-weight:700;">${f.q}</div></div><strong style="color:#14532d;white-space:nowrap;font-size:8.6pt;">${f.a}</strong></div>`).join('')}
      </div>
    </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=820');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); w.focus(); }
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.cur) pickNext();

    let body = '';
    if (st.mode === 'sprint' && !st.running && !st.ended) {
      body = `<div style="text-align:center; padding:18px; display:flex; flex-direction:column; gap:10px; align-items:center;">
        <div style="font-size:2.4rem;">⚡📘</div>
        <strong>Sprint des 24 Formules &amp; Propriétés 4<sup>e</sup> (60 s)</strong>
        <div style="font-size:0.84rem; color:var(--text-muted,#475569);">Enchaîne un maximum de théorèmes &amp; formules (×2 pts dès 4 bonnes réponses d’affilée) ! Record : <strong>${st.stats.best60} pts</strong></div>
        <button type="button" class="btn btn-success" style="padding:10px 22px; font-weight:900;" onclick="window.PH_FORMULES_345.start()">🚀 Lancer le Sprint 60 s</button>
      </div>`;
    } else if (st.mode === 'sprint' && st.ended) {
      body = `<div style="text-align:center; padding:18px; display:flex; flex-direction:column; gap:10px; align-items:center;">
        <div style="font-size:2.6rem;">🏆⚡</div>
        <strong style="font-size:1.25rem;">Score Sprint : ${st.score} pts !</strong>
        <div style="font-size:0.86rem; font-weight:800; color:#15803d;">Record personnel : ${st.stats.best60} pts</div>
        <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_FORMULES_345.start()">🔁 Rejouer 60 s</button>
      </div>`;
    } else {
      const c = st.cur;
      body = `
        ${st.mode === 'sprint' ? `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span id="phFrmClk" class="passport-pill" style="background:#0f172a; color:#38bdf8; font-family:monospace;">⏱️ ${st.rem} s</span>
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">⭐ ${st.score} pts</span>
          ${st.combo >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 Combo ×${st.combo}</span>` : ''}
        </div>` : ''}
        <div class="d325-prompt" style="border-left-color:#eab308;">
          <div style="font-size:0.74rem; font-weight:900; color:#a16207; text-transform:uppercase;">${c.item.ch} • Formule clé 4<sup>e</sup></div>
          <div style="font-size:1rem; font-weight:800; margin-top:3px;">${c.item.q}</div>
        </div>
        <div class="d325-opts">
          ${c.opts.map((o, i) => {
            const cls = st.checked ? (o.ok ? 'is-ok' : (st.picked === i ? 'is-ko' : '')) : '';
            return `<button type="button" class="d325-opt ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_FORMULES_345.pick(${i})">${o.html}</button>`;
          }).join('')}
        </div>
        ${st.mode === 'rev' && st.checked ? `<div style="text-align:center;"><button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_FORMULES_345.nextRev()">Formule suivante →</button></div>` : ''}`;
    }

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">⚡ Sprint des 24 Formules &amp; Théorèmes 4<sup>e</sup></strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Mémorisation éclair des 19 chapitres + Fiche Formulaire A4</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#fef3c7; color:#92400e;">🏆 Record : ${st.stats.best60} pts</span>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="window.PH_FORMULES_345.print()">🖨️ Formulaire A4</button>
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn ${st.mode === 'sprint' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_FORMULES_345._mode('sprint')">⏱️ Sprint 60 s</button>
        <button type="button" class="btn ${st.mode === 'rev' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_FORMULES_345._mode('rev')">📘 Révision libre</button>
      </div>
      ${body}`;
  }

  function closeTbiModal() { _stop(); const ov = document.getElementById('phFormulesOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(m) {
    if (m) st.mode = m;
    _stop(); st.ended = false;
    let ov = document.getElementById('phFormulesOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phFormulesOverlay';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Sprint des Formules 4e');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:512; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">⚡ Sprint des 24 Formules &amp; Théorèmes 4<sup>e</sup> (TBI)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Sprint Formules" onclick="window.PH_FORMULES_345.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phFormulesTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phFormulesTbiHost');
  }

  window.PH_FORMULES_345 = {
    render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal,
    start: startSprint, pick: answer, print: printFormulaireA4,
    nextRev: () => { pickNext(); renderUI(); },
    _mode: (m) => { _stop(); st.mode = m; st.ended = false; pickNext(); renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_formules_sprint_v345',
      cat: '⚡ Formules',
      icon: '⚡',
      label: 'Sprint des 24 Formules & Théorèmes 4e (+ Formulaire Ultime A4)',
      kw: 'formules theoremes sprint 60s revision formulaire ultime a4 plastifier 4e',
      run: () => openTbiModal('sprint')
    });
  }
})();
