/* ==========================================================================
 * 📅 GÉNÉRATEUR PROF : FICHES D'AUTOMATISMES 5 MIN — PLAN SPIRALÉ 6 SEMAINES (PDF A4 — v307 / v308)
 * Chargé UNIQUEMENT sur index.html (zéro poids sur eleves.html)
 *   • 6 fiches hebdomadaires (Semaines 1 à 6) × 5 questions flash calibrées sur la période choisie
 *   • Mise en page économique : 2 fiches par A4 à découper (3 pages Élèves + 1 page Corrigé Prof)
 *   • Vraies fractions horizontales (.frac) + cases de score /5 + Régénération instantanée
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const fmtFrac = (html) => (typeof window.formatInlineFractionsHtml === 'function'
    ? window.formatInlineFractionsHtml(html)
    : html);

  const PERIODS = [
    { id: 1, label: 'Période 1 (Août–Oct) — Relatifs, Pythagore, Fractions bases' },
    { id: 2, label: 'Période 2 (Oct–Déc) — Fractions, Littéral, Proportionnalité' },
    { id: 3, label: 'Période 3 (Jan–Mars) — Puissances, Équations, Thalès, Stats' },
    { id: 4, label: 'Période 4 (Mars–Mai) — Volumes, Cosinus, Probas, Vitesse' },
    { id: 5, label: 'Période 5 (Mai–Juil) — Mix Complet 4e & Prépa Brevet' }
  ];

  function collectWeekQuestions(periodId, weekIdx) {
    const bank = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK : [];
    const eligible = bank.filter(it => !it.period || it.period <= periodId);
    const pool = eligible.length >= 5 ? eligible : bank;
    const out = [];
    const seen = new Set();

    // Tirage spiralé : 3 questions de la période en cours + 2 de réactivation des périodes précédentes
    const curPool = pool.filter(it => it.period === periodId);
    const oldPool = pool.filter(it => !it.period || it.period < periodId);
    const orderedSources = [
      ...curPool.sort(() => Math.random() - 0.5).slice(0, 3),
      ...oldPool.sort(() => Math.random() - 0.5).slice(0, 3),
      ...pool.sort(() => Math.random() - 0.5)
    ];

    for (const item of orderedSources) {
      if (out.length >= 5) break;
      try {
        const res = typeof item.gen === 'function' ? item.gen() : null;
        if (!res || !res.question || !res.answer) continue;
        const key = String(res.question).replace(/<[^>]+>/g, '').trim();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          n: item.n || (out.length + 1),
          title: item.title || 'Automatisme 4e',
          q: fmtFrac(res.question),
          a: fmtFrac(res.answer)
        });
      } catch (e) {}
    }

    // Repli garanti depuis CHAPTERS.flashGenerators si besoin
    if (out.length < 5 && typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) {
      const gens = CHAPTERS.flatMap(ch => (ch.flashGenerators || []).map(fn => ({ fn, title: ch.title })));
      let g = 0;
      while (out.length < 5 && g < 30 && gens.length) {
        g++;
        const pickG = gens[(weekIdx * 7 + g * 3) % gens.length];
        try {
          const r = pickG.fn();
          if (r && r.question && r.answer) {
            out.push({ n: out.length + 1, title: pickG.title, q: fmtFrac(r.question), a: fmtFrac(r.answer) });
          }
        } catch (e) {}
      }
    }
    return out;
  }

  function openPlan6SemainesPdf(opts) {
    const period = Math.max(1, Math.min(5, Number(opts && opts.period) || 3));
    const noCalc = (opts && typeof opts.noCalc === 'boolean') ? opts.noCalc : true;
    const weeks = Array.from({ length: 6 }, (_, i) => ({
      num: i + 1,
      qs: collectWeekQuestions(period, i)
    }));
    const pObj = PERIODS.find(p => p.id === period) || PERIODS[2];
    const clsName = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';
    const today = new Date().toLocaleDateString('fr-FR');
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;

    const css = `
      @page { size: A4 portrait; margin: 9mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; line-height: 1.38; }
      .page { page-break-after: always; display: flex; flex-direction: column; justify-content: space-between; min-height: 277mm; }
      .page:last-child { page-break-after: auto; }
      .coupon { border: 1.8px solid #334155; border-top: 5px solid #4f46e5; border-radius: 12px; padding: 10px 14px; display: flex; flex-direction: column; gap: 7px; height: 132mm; }
      .cut-line { border-top: 1.5px dashed #94a3b8; text-align: center; font-size: 7.5pt; color: #64748b; margin: 2mm 0; line-height: 0.1; }
      .cut-line span { background: #ffffff; padding: 0 8px; }
      .cp-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.3px solid #cbd5e1; padding-bottom: 5px; }
      .q-row { display: grid; grid-template-columns: 28px 1fr 140px; gap: 8px; align-items: center; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; }
      .q-num { width: 24px; height: 24px; border-radius: 50%; background: #4f46e5; color: #ffffff; font-weight: 900; font-size: 8.5pt; display: inline-flex; align-items: center; justify-content: center; }
      .q-ans-box { border-bottom: 1.4px dotted #64748b; height: 18px; }
      .corr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 8px; }
      .corr-card { border: 1.4px solid #86efac; border-left: 4.5px solid #16a34a; border-radius: 10px; padding: 8px 11px; background: #f0fdf4; font-size: 8.5pt; page-break-inside: avoid; }
      .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.05; font-size: 0.92em; }
      .frac .num { border-bottom: 1.3px solid #0f172a; padding: 0 3px 1px; white-space: nowrap; }
      .frac .den { padding: 1px 3px 0; white-space: nowrap; }
      @media print { .no-print { display: none !important; } }
    `;

    const mkOpt = (p, nc) => JSON.stringify({ period: p, noCalc: nc }).replace(/"/g, '&quot;');
    const bar = `
      <div class="no-print" style="background:#0f172a; color:#fff; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <strong>📅 Plan Spiralé Automatismes 6 Semaines (3 pages Élèves 2/A4 + 1 page Corrigé Prof)</strong>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <select onchange="window.opener && window.opener.PH_FLASH_6SEM.open({period:Number(this.value), noCalc:${noCalc}}); window.close();" style="padding:4px 8px; border-radius:7px; font-weight:800;">
            ${PERIODS.map(p => `<option value="${p.id}" ${p.id === period ? 'selected' : ''}>P${p.id} — ${esc(p.label.split('—')[1] || p.label)}</option>`).join('')}
          </select>
          <button type="button" onclick="window.opener && window.opener.PH_FLASH_6SEM.open(${mkOpt(period, !noCalc)}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:#1e293b; color:#fff; font-weight:800; cursor:pointer;">${noCalc ? '🚫 Sans calc.' : '🧮 Calc. OK'}</button>
          <button type="button" onclick="window.opener && window.opener.PH_FLASH_6SEM.open(${mkOpt(period, noCalc)}); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #64748b; background:#4f46e5; color:#fff; font-weight:800; cursor:pointer;">🎲 Régénérer 6 sem.</button>
          <button type="button" onclick="window.print()" style="padding:5px 13px; border-radius:7px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / PDF</button>
        </div>
      </div>`;

    const renderCoupon = (w) => `
      <div class="coupon">
        <div class="cp-hdr">
          <div>
            <div style="font-size:7.4pt; font-weight:900; color:#4f46e5; text-transform:uppercase;">Collège Paul Hermann • ${esc(clsName)} • ${esc(pObj.label.split('—')[0].trim())} • 5 min ${noCalc ? '• SANS CALCULATRICE' : ''}</div>
            <strong style="font-size:11pt; color:#1e1b4b;">⚡ Rituel Automatismes — Semaine ${w.num} / 6</strong>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:8.4pt; font-weight:800;">Nom : ..............................</span>
            <span style="border:1.6px solid #16a34a; border-radius:8px; padding:2px 8px; font-weight:900; color:#15803d; font-size:9pt;">..... / 5</span>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:5px; flex:1; justify-content:center;">
          ${w.qs.map((q, idx) => `
            <div class="q-row">
              <span class="q-num">${idx + 1}</span>
              <div style="font-size:8.9pt; font-weight:700;">${q.q}</div>
              <div class="q-ans-box"></div>
            </div>`).join('')}
        </div>
        <div style="display:flex; justify-content:space-between; font-size:7.4pt; color:#64748b; font-weight:700;">
          <span>Auto-évaluation : 🟢 Tout compris &nbsp; 🟠 À revoir &nbsp; 🔴 Besoin d’aide</span>
          <span>Date : .... / ....</span>
        </div>
      </div>`;

    const studentPages = [0, 2, 4].map(i => `
      <div class="page">
        ${renderCoupon(weeks[i])}
        <div class="cut-line"><span>✂️ Découper le long des pointillés</span></div>
        ${renderCoupon(weeks[i + 1])}
      </div>`).join('');

    const corrPage = `
      <div class="page" style="justify-content:flex-start;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:3px solid #16a34a; padding-bottom:6px; margin-bottom:6px;">
          <div>
            <div style="font-size:8pt; font-weight:900; color:#15803d; text-transform:uppercase;">Feuille Enseignant • Corrigé Synthétique (6 Semaines)</div>
            <h1 style="margin:2px 0; font-size:13.5pt; color:#14532d;">✅ Corrigés Automatismes 5 min — ${esc(pObj.label)}</h1>
          </div>
          <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:13mm; width:auto; border-radius:4px; border:1px solid #cbd5e1;">
        </div>
        <div class="corr-grid">
          ${weeks.map(w => `
            <div class="corr-card">
              <strong style="color:#14532d; font-size:9.4pt;">Semaine ${w.num} / 6</strong>
              <ol style="margin:4px 0 0 18px; padding:0;">
                ${w.qs.map(q => `<li style="margin-bottom:3px;"><strong>${q.a}</strong> <span style="color:#475569; font-size:7.8pt;">(${esc(q.title)})</span></li>`).join('')}
              </ol>
            </div>`).join('')}
        </div>
        <div style="margin-top:auto; text-align:center; font-size:7.6pt; color:#64748b;">Collège Paul Hermann • Plan Spiralé Automatismes 4e • Édité le ${today}</div>
      </div>`;

    const win = window.open('', '_blank', 'width=940,height=820');
    if (!win) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Autorise les pop-ups pour imprimer le pack 6 semaines.', 'warn');
      return;
    }
    win.document.open();
    win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Plan Spiralé Automatismes 6 Semaines — Collège Paul Hermann</title><style>${css}</style></head><body>${bar}${studentPages}${corrPage}</body></html>`);
    win.document.close();
    win.focus();
  }

  window.PH_FLASH_6SEM = {
    open: openPlan6SemainesPdf
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_flash_6sem_v308',
      cat: '🖨️ PDF',
      icon: '📅',
      label: 'Plan Spiralé Automatismes 5 min — 6 Semaines (PDF A4 2/page + Corrigé)',
      kw: 'automatismes 5 min plan spirale 6 semaines hebdomadaire pdf a4 coupons',
      run: () => openPlan6SemainesPdf({ period: 3, noCalc: true })
    });
  }
})();
