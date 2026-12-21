/* ==========================================================================
 * 📊 DÉFI PROPORTIONNALITÉ : PRODUIT EN CROIX, %, RATIOS & ÉCHELLES — CH. 1 (v321 / v325)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Produit en croix (tableau + flèches SVG) • Pourcentages & Évolutions
 *     • Ratios a : b (barres SVG) • Échelles de carte (cm ⇄ km)
 *   • Option 🇬🇧 DNL (OFF par défaut + audio en-GB), +25 XP, Heatmap, Cloud & RGAA
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_prop_stats_v1';
  const MODES = [
    { id: 'mix',     label: '🔀 Mix (4 modes)' },
    { id: 'croix',   label: '✖️ Produit en croix' },
    { id: 'pct',     label: '🏷️ Pourcentages' },
    { id: 'ratio',   label: '⚖️ Ratios a : b' },
    { id: 'echelle', label: '🗺️ Échelles' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtFr = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3);
    } catch (e) {}
  }
  function announce(msg) { try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {} }
  function speakEn(txt) {
    try {
      if (window.PH_DNL_LEX && window.PH_DNL_LEX.speakEn) { window.PH_DNL_LEX.speakEn(txt); return; }
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(txt || '')); u.lang = 'en-GB'; u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') return { ok: Number(p.ok) || 0, total: Number(p.total) || 0, bestStreak: Number(p.bestStreak) || 0 };
    } catch (e) {}
    return { ok: 0, total: 0, bestStreak: 0 };
  }
  function saveStats(s) { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {} }

  function normNum(s) {
    const clean = String(s == null ? '' : s).trim().toLowerCase()
      .replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-')
      .replace(/(?:€|euros?|km|cm|m|g|kg|l|ml|%)$/i, '');
    if (!clean || !/^\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['croix', 'pct', 'ratio', 'echelle']) : forcedMode;

    if (m === 'croix') {
      const cases = [
        { top1: 4, top2: 7, bot1: 6,   ans: 10.5, lbl1: 'Masse (kg)', lbl2: 'Prix (€)', unit: '€' },
        { top1: 5, top2: 8, bot1: 12,  ans: 19.2, lbl1: 'Bouteilles', lbl2: 'Prix (€)', unit: '€' },
        { top1: 6, top2: 9, bot1: 15,  ans: 22.5, lbl1: 'Cahiers',    lbl2: 'Prix (€)', unit: '€' },
        { top1: 4, top2: 10, bot1: 14, ans: 35,   lbl1: 'Personnes',  lbl2: 'Farine (dag)', unit: 'dag' },
        { top1: 8, top2: 12, bot1: 20, ans: 30,   lbl1: 'Mètres',     lbl2: 'Prix (€)', unit: '€' },
        { top1: 3, top2: 5, bot1: 7.5, ans: 12.5, lbl1: 'Mangues (kg)', lbl2: 'Prix (€)', unit: '€' }
      ];
      const c = pick(cases);
      const trapAdd = Math.round((c.bot1 + (c.top2 - c.top1)) * 100) / 100;
      return {
        kind: 'croix', ...c, tol: 0.05,
        trapVal: trapAdd,
        trapMsg: `⚠️ Piège additif ! En proportionnalité, on n’ajoute JAMAIS le même écart (${c.bot1} + ${c.top2 - c.top1}) : on utilise le produit en croix (${c.bot1} × ${c.top2}) ÷ ${c.top1} !`,
        promptFr: `Ce tableau est un <strong>tableau de proportionnalité</strong>. Calcule la valeur manquante <strong>x</strong> par produit en croix :`,
        promptEn: `This is a proportionality table (${c.top1} → ${c.bot1}). Find the missing value x corresponding to ${c.top2}.`,
        hint: `Multiplie la diagonale complète (${fmtFr(c.bot1)} × ${c.top2}) puis divise par le 3ᵉ nombre (${c.top1}) !`,
        explain: `x = (${fmtFr(c.bot1)} × ${c.top2}) ÷ ${c.top1} = <strong>${fmtFr(c.ans)} ${c.unit}</strong>.`
      };
    }

    if (m === 'pct') {
      const cases = [
        { p0: 80,  rate: 25, isUp: false, ans: 60,  trap: 20,  ctx: 'Un sac à dos coûte <strong>80 €</strong>. Il est soldé à <strong>−25 %</strong>. Quel est son <strong>nouveau prix</strong> (en €) ?', en: 'A backpack costs €80 and is reduced by 25%. Find the new price.' },
        { p0: 120, rate: 15, isUp: false, ans: 102, trap: 18,  ctx: 'Une paire de baskets à <strong>120 €</strong> bénéficie d’une remise de <strong>15 %</strong>. Quel est le <strong>prix payé</strong> (en €) ?', en: 'Trainers costing €120 have a 15% discount. What is the sale price?' },
        { p0: 50,  rate: 20, isUp: true,  ans: 60,  trap: 10,  ctx: 'Un abonnement à <strong>50 €</strong> augmente de <strong>+20 %</strong>. Quel est son <strong>nouveau tarif</strong> (en €) ?', en: 'A €50 subscription increases by 20%. Find the new price.' },
        { p0: 200, rate: 30, isUp: false, ans: 140, trap: 60,  ctx: 'Un vélo affiché <strong>200 €</strong> est en promotion à <strong>−30 %</strong>. Quel est son <strong>prix soldé</strong> (en €) ?', en: 'A €200 bike is discounted by 30%. Find the sale price.' },
        { p0: 60,  rate: 10, isUp: true,  ans: 66,  trap: 6,   ctx: 'Un billet de ferry à <strong>60 €</strong> augmente de <strong>+10 %</strong>. Quel est le <strong>nouveau prix</strong> (en €) ?', en: 'A €60 ticket increases by 10%. Find the new price.' },
        { p0: 100, rate: 20, isUp: 'both',ans: 96,  trap: 100, ctx: 'Un article à <strong>100 €</strong> augmente de <strong>+20 %</strong>, puis baisse de <strong>−20 %</strong>. Quel est son <strong>prix final</strong> (en €) ?', en: 'A €100 item increases by 20%, then decreases by 20%. Find the final price.' }
      ];
      const c = pick(cases);
      const isBoth = c.isUp === 'both';
      return {
        kind: 'pct', ...c, unit: '€', tol: 0.05,
        trapVal: c.trap,
        trapMsg: isBoth
          ? '⚠️ Piège célèbre ! +20 % puis −20 % ne ramène PAS à 100 € : la baisse de 20 % s’applique sur 120 € (120 × 0,8 = 96 €) !'
          : `⚠️ ${c.trap} € est seulement le montant de la ${c.isUp ? 'hausse' : 'réduction'} ! N’oublie pas de ${c.isUp ? 'l’ajouter à' : 'la soustraire de'} ${c.p0} € !`,
        promptFr: c.ctx,
        promptEn: c.en,
        hint: isBoth
          ? 'Étape 1 : 100 × 1,20 = 120 €. Étape 2 : 120 × 0,80 = ?'
          : (c.isUp ? `Coefficient multiplicateur : 1 + ${c.rate / 100} = ${fmtFr(1 + c.rate / 100)} → ${c.p0} × ${fmtFr(1 + c.rate / 100)} !`
                    : `Coefficient multiplicateur : 1 − ${c.rate / 100} = ${fmtFr(1 - c.rate / 100)} → ${c.p0} × ${fmtFr(1 - c.rate / 100)} !`),
        explain: isBoth
          ? '100 × 1,20 = 120 €, puis 120 × 0,80 = <strong>96 €</strong> (soit −4 % au total).'
          : `${c.p0} × ${fmtFr(c.isUp ? 1 + c.rate / 100 : 1 - c.rate / 100)} = <strong>${c.ans} €</strong>.`
      };
    }

    if (m === 'ratio') {
      const cases = [
        { a: 2, b: 3, tot: 45,  ask: 'a', lblA: 'sirop', lblB: 'eau', unit: 'cL' },
        { a: 3, b: 2, tot: 60,  ask: 'a', lblA: 'mangue', lblB: 'passion', unit: 'cL' },
        { a: 1, b: 4, tot: 50,  ask: 'b', lblA: 'ciment', lblB: 'sable', unit: 'kg' },
        { a: 2, b: 5, tot: 35,  ask: 'b', lblA: 'billes rouges', lblB: 'billes bleues', unit: 'billes' },
        { a: 3, b: 4, tot: 70,  ask: 'a', lblA: 'Léo', lblB: 'Maya', unit: '€' }
      ];
      const c = pick(cases);
      const parts = c.a + c.b;
      const onePart = c.tot / parts;
      const ans = (c.ask === 'a' ? c.a : c.b) * onePart;
      const askLbl = c.ask === 'a' ? c.lblA : c.lblB;
      return {
        kind: 'ratio', ...c, parts, onePart, ans, tol: 0.05,
        trapVal: onePart,
        trapMsg: `⚠️ ${onePart} est la valeur d’UNE SEULE part : n’oublie pas de multiplier par ${c.ask === 'a' ? c.a : c.b} !`,
        promptFr: `On partage <strong>${c.tot} ${c.unit}</strong> entre <strong>${c.lblA}</strong> et <strong>${c.lblB}</strong> selon le ratio <strong>${c.a} : ${c.b}</strong>. Quelle quantité correspond à <strong>${askLbl}</strong> (en ${c.unit}) ?`,
        promptEn: `Share ${c.tot} ${c.unit} in the ratio ${c.a} : ${c.b}. Find the share for ${askLbl}.`,
        hint: `Nombre total de parts = ${c.a} + ${c.b} = ${parts} → 1 part = ${c.tot} ÷ ${parts} = ${onePart} !`,
        explain: `${c.a} + ${c.b} = ${parts} parts → 1 part = ${onePart} ${c.unit} → ${askLbl} = ${c.ask === 'a' ? c.a : c.b} × ${onePart} = <strong>${ans} ${c.unit}</strong>.`
      };
    }

    // Échelles de carte
    const cases = [
      { scale: 50000,  cm: 6,  km: 3,   askKm: true  },
      { scale: 100000, cm: 8,  km: 8,   askKm: true  },
      { scale: 200000, cm: 4.5,km: 9,   askKm: true  },
      { scale: 25000,  cm: 8,  km: 2,   askKm: true  },
      { scale: 100000, cm: 12, km: 12,  askKm: false },
      { scale: 50000,  cm: 10, km: 5,   askKm: false }
    ];
    const c = pick(cases);
    const scaleStr = c.scale.toLocaleString('fr-FR');
    const kmPerCm = c.scale / 100000;
    if (c.askKm) {
      return {
        kind: 'echelle', ...c, ans: c.km, unit: 'km', tol: 0.05,
        trapVal: c.km * 1000,
        trapMsg: '⚠️ Attention à l’unité demandée : convertis en KILOMÈTRES (1 km = 100 000 cm) !',
        promptFr: `Sur une carte de La Réunion à l’échelle <strong>1 / ${scaleStr}</strong>, deux villes sont distantes de <strong>${fmtFr(c.cm)} cm</strong>. Quelle est la <strong>distance réelle</strong> (en km) ?`,
        promptEn: `On a map with scale 1 : ${c.scale}, two towns are ${c.cm} cm apart. Find the real distance in km.`,
        hint: `1 cm sur la carte = ${scaleStr} cm = ${fmtFr(kmPerCm)} km en réalité → multiplie ${fmtFr(c.cm)} par ${fmtFr(kmPerCm)} !`,
        explain: `${fmtFr(c.cm)} × ${scaleStr} cm = ${(c.cm * c.scale).toLocaleString('fr-FR')} cm = <strong>${fmtFr(c.km)} km</strong>.`
      };
    }
    return {
      kind: 'echelle', ...c, ans: c.cm, unit: 'cm', tol: 0.05,
      trapVal: c.km * kmPerCm,
      trapMsg: '⚠️ Pour passer de la réalité à la carte, on DIVISE par l’échelle !',
      promptFr: `Sur une carte à l’échelle <strong>1 / ${scaleStr}</strong>, quelle distance (en <strong>cm</strong>) sépare deux points distants de <strong>${fmtFr(c.km)} km</strong> en réalité ?`,
      promptEn: `On a 1 : ${c.scale} map, how many cm represent a real distance of ${c.km} km?`,
      hint: `Convertis ${fmtFr(c.km)} km = ${(c.km * 100000).toLocaleString('fr-FR')} cm, puis divise par ${scaleStr} !`,
      explain: `${fmtFr(c.km)} km ÷ ${fmtFr(kmPerCm)} km/cm = <strong>${fmtFr(c.cm)} cm</strong> sur la carte.`
    };
  }

  function buildVisualSvg(t, checked) {
    if (t.kind === 'croix') {
      return `<svg viewBox="0 0 340 120" class="d325-svg" role="img" aria-label="Tableau produit en croix">
        <rect x="18" y="16" width="304" height="84" rx="10" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2"/>
        <line x1="18" y1="58" x2="322" y2="58" stroke="#1e3a8a" stroke-width="1.8"/>
        <line x1="142" y1="16" x2="142" y2="100" stroke="#1e3a8a" stroke-width="1.8"/>
        <line x1="232" y1="16" x2="232" y2="100" stroke="#1e3a8a" stroke-width="1.8"/>
        <text x="80" y="42" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${esc(t.lbl1)}</text>
        <text x="80" y="84" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${esc(t.lbl2)}</text>
        <text x="187" y="42" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f172a">${t.top1}</text>
        <text x="277" y="42" text-anchor="middle" font-size="13.5" font-weight="900" fill="#2563eb">${t.top2}</text>
        <text x="187" y="84" text-anchor="middle" font-size="13.5" font-weight="900" fill="#2563eb">${fmtFr(t.bot1)}</text>
        <text x="277" y="84" text-anchor="middle" font-size="14" font-weight="900" fill="${checked ? '#15803d' : '#dc2626'}">${checked ? fmtFr(t.ans) : 'x = ?'}</text>
        <line x1="202" y1="74" x2="262" y2="46" stroke="#16a34a" stroke-width="2.2" stroke-dasharray="4,3"/>
      </svg>`;
    }
    if (t.kind === 'ratio') {
      const boxW = Math.min(34, Math.floor(260 / t.parts));
      const x0 = Math.round((340 - t.parts * boxW) / 2);
      let rects = '';
      for (let i = 0; i < t.parts; i++) {
        const isA = i < t.a;
        rects += `<rect x="${x0 + i * boxW}" y="36" width="${boxW - 3}" height="34" rx="5" fill="${isA ? '#dbeafe' : '#fef3c7'}" stroke="${isA ? '#2563eb' : '#d97706'}" stroke-width="2"/>`;
        rects += `<text x="${x0 + i * boxW + (boxW - 3) / 2}" y="57" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">${checked ? t.onePart : '?'}</text>`;
      }
      return `<svg viewBox="0 0 340 100" class="d325-svg" role="img" aria-label="Barres ratio ${t.a}:${t.b}">
        <text x="170" y="22" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">Total : ${t.tot} ${esc(t.unit)} en ${t.parts} parts égales (${t.a} : ${t.b})</text>
        ${rects}
        <text x="${x0 + (t.a * boxW) / 2}" y="86" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">${esc(t.lblA)} (${t.a})</text>
        <text x="${x0 + t.a * boxW + (t.b * boxW) / 2}" y="86" text-anchor="middle" font-size="10" font-weight="900" fill="#b45309">${esc(t.lblB)} (${t.b})</text>
      </svg>`;
    }
    return '';
  }

  const st = { targetId: 'stuPropWrap', mode: 'mix', task: null, inputVal: '', checked: false, isOk: false, showHint: false, showEn: false, fb: '', streak: 0, stats: loadStats() };

  function newTask(mode) {
    if (mode) st.mode = mode;
    st.task = makeTask(st.mode);
    st.inputVal = ''; st.checked = false; st.isOk = false; st.showHint = false; st.fb = '';
    renderUI();
  }

  function checkAnswer() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phPropInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) { st.fb = 'Écris un nombre avant de valider.'; renderUI(); return; }
    st.checked = true; st.stats.total++;
    const t = st.task;
    if (Math.abs(v - t.ans) <= (t.tol || 0.05)) {
      st.isOk = true; st.stats.ok++; st.streak++; st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${t.explain}`; beep(880, 0.13); announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_prop_ch01', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('PROP_CH01', t.kind.toUpperCase(), 1, 1, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.isOk = false; st.streak = 0;
      const trap = (t.trapVal !== null && Math.abs(v - t.trapVal) <= 0.15) ? (' ' + t.trapMsg) : '';
      st.fb = `❌ Pas tout à fait (saisie : ${fmtFr(v)}).${trap} ${t.explain}`; beep(220, 0.14); announce('Incorrect.');
    }
    saveStats(st.stats); renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;
    const svg = buildVisualSvg(t, st.checked);

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">📊 Défi Proportionnalité, %, Ratios &amp; Échelles — Ch. 1</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Produit en croix, évolutions en %, partage selon un ratio &amp; cartes</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_PROP_325._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_PROP_325.next('${m.id}')">${m.label}</button>`).join('')}
      </div>
      <div class="d325-prompt" style="border-left-color:#2563eb;">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="d325-en"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter en anglais" onclick="window.PH_PROP_325.speakEn()">🔊</button></div>` : ''}
      </div>
      ${svg ? `<div style="text-align:center;">${svg}</div>` : ''}
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
        <input type="text" id="phPropInp" class="auto-draft-input" aria-label="Réponse en ${esc(t.unit)}" style="max-width:175px;" ${st.checked ? 'disabled' : ''} placeholder="Réponse (${esc(t.unit)})" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PROP_325.check(); }">
        <span style="font-weight:900; font-size:0.9rem;">${esc(t.unit)}</span>
        ${!st.checked
          ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PROP_325.check()">✅ Vérifier</button>
             <button type="button" class="btn btn-secondary" onclick="window.PH_PROP_325._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
          : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PROP_325.next()">🎲 Question suivante →</button>`}
      </div>
      ${st.showHint && !st.checked ? `<div class="d325-hint">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() { const ov = document.getElementById('phPropOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phPropOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phPropOverlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Proportionnalité');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:500; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">📊 Défi Proportionnalité — Ch. 1 (TBI)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Proportionnalité" onclick="window.PH_PROP_325.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phPropTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phPropTbiHost');
  }

  window.PH_PROP_325 = {
    makeTask, render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal, check: checkAnswer, next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_prop_defi_v325', cat: '📊 Prop.', icon: '📊', label: 'Défi Proportionnalité — Ch. 1 (Produit en croix, %, Ratios, Échelles)', kw: 'proportionnalite produit en croix pourcentages ratios echelle carte ch01', run: () => openTbiModal('mix') });
  }
})();
