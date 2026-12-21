/* ==========================================================================
 * 🚗 DÉFI GRANDEURS COMPOSÉES : VITESSE, DURÉES & CONVERSIONS — CH. 13 (v296 / v300)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Durées décimales (anti-piège 1h30 ≠ 1,3h) • Triangle v/d/t
 *     (contextes La Réunion + schéma triangle SVG) • m/s ⇄ km/h (×3,6 / ÷3,6) • Débit & kWh
 *   • Option 🇬🇧 DNL (OFF par défaut + audio en-GB), +25 XP, Heatmap, Cloud & RGAA
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_vitesse_stats_v1';
  const MODES = [
    { id: 'mix',    label: '🔀 Mix (4 modes)' },
    { id: 'duree',  label: '⏱️ Durées décimales' },
    { id: 'vdt',    label: '🚗 Triangle v / d / t' },
    { id: 'conv',   label: '🔄 m/s ⇄ km/h' },
    { id: 'debit',  label: '💧 Débit & Énergie' }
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

  function announce(msg) {
    try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {}
  }

  function speakEn(txt) {
    try {
      if (window.PH_DNL_LEX && window.PH_DNL_LEX.speakEn) {
        window.PH_DNL_LEX.speakEn(txt);
        return;
      }
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(txt || ''));
      u.lang = 'en-GB';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') {
        return {
          ok: Number(p.ok) || 0,
          total: Number(p.total) || 0,
          bestStreak: Number(p.bestStreak) || 0
        };
      }
    } catch (e) {}
    return { ok: 0, total: 0, bestStreak: 0 };
  }

  function saveStats(s) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function normNum(s) {
    const clean = String(s == null ? '' : s)
      .trim().toLowerCase()
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/−/g, '-')
      .replace(/(?:km\/h|m\/s|l\/min|l\/h|kwh|km|min|m|h|l)$/i, '');
    if (!clean || !/^\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['duree', 'vdt', 'conv', 'debit']) : forcedMode;

    // 1. DURÉES DÉCIMALES (h min -> h décimales ou h décimales -> min)
    if (m === 'duree') {
      const cases = [
        { h: 1, min: 30, dec: 1.5,  trap: 1.3  },
        { h: 2, min: 30, dec: 2.5,  trap: 2.3  },
        { h: 1, min: 15, dec: 1.25, trap: 1.15 },
        { h: 2, min: 15, dec: 2.25, trap: 2.15 },
        { h: 1, min: 45, dec: 1.75, trap: 1.45 },
        { h: 0, min: 45, dec: 0.75, trap: 0.45 },
        { h: 0, min: 15, dec: 0.25, trap: 0.15 },
        { h: 1, min: 12, dec: 1.2,  trap: 1.12 },
        { h: 2, min: 24, dec: 2.4,  trap: 2.24 },
        { h: 1, min: 36, dec: 1.6,  trap: 1.36 }
      ];
      const c = pick(cases);
      const toDec = Math.random() < 0.72;
      if (toDec) {
        const lbl = c.h > 0 ? `${c.h} h ${c.min} min` : `${c.min} min`;
        return {
          kind: 'duree',
          sub: 'to_dec',
          ans: c.dec,
          unit: 'h',
          trapVal: c.trap,
          trapMsg: `⚠️ Piège classique ! 1 h = 60 min (pas 100 min) : ${c.min} min = ${c.min} ÷ 60 = ${fmtFr(c.min / 60)} h (et NON ${fmtFr(c.trap)} h) !`,
          promptFr: `Convertis la durée <strong>${lbl}</strong> en <strong>heures décimales</strong> (en h) :`,
          promptEn: `Convert ${c.h > 0 ? `${c.h} h ` : ''}${c.min} min into decimal hours.`,
          hint: `Divise les minutes par 60 : ${c.min} ÷ 60 = ${fmtFr(c.min / 60)} h${c.h > 0 ? `, puis ajoute ${c.h} h` : ''} !`,
          explain: `${c.min} min = ${c.min} ÷ 60 = ${fmtFr(c.min / 60)} h → <strong>${lbl} = ${fmtFr(c.dec)} h</strong>.`,
          triTarget: null
        };
      } else {
        const totMin = c.h * 60 + c.min;
        return {
          kind: 'duree',
          sub: 'to_min',
          ans: totMin,
          unit: 'min',
          trapVal: null,
          trapMsg: '',
          promptFr: `Convertis <strong>${fmtFr(c.dec)} h</strong> en <strong>minutes</strong> (en min) :`,
          promptEn: `Convert ${c.dec} hours into minutes.`,
          hint: `1 heure = 60 minutes : multiplie ${fmtFr(c.dec)} par 60 !`,
          explain: `${fmtFr(c.dec)} × 60 = <strong>${totMin} min</strong> (${c.h > 0 ? `${c.h} h ${c.min} min` : `${c.min} min`}).`,
          triTarget: null
        };
      }
    }

    // 2. TRIANGLE v / d / t
    if (m === 'vdt') {
      const target = pick(['v', 'd', 't']);
      const scenarios = [
        { v: 80,  t: 1.5, tLbl: '1 h 30 min', d: 120, place: 'sur la Route des Tamarins' },
        { v: 90,  t: 1.5, tLbl: '1 h 30 min', d: 135, place: 'entre Saint-Pierre et Saint-Denis' },
        { v: 60,  t: 0.75, tLbl: '45 min',    d: 45,  place: 'vers la Plaine des Cafres' },
        { v: 40,  t: 1.25, tLbl: '1 h 15 min', d: 50, place: 'sur la route de Cilaos' },
        { v: 20,  t: 1.5, tLbl: '1 h 30 min', d: 30,  place: 'à vélo sur le front de mer' },
        { v: 12,  t: 2.5, tLbl: '2 h 30 min', d: 30,  place: 'sur un sentier de trail à Mafate' },
        { v: 100, t: 2.25, tLbl: '2 h 15 min', d: 225, place: 'sur voie rapide' },
        { v: 72,  t: 0.5, tLbl: '30 min',     d: 36,  place: 'entre Saint-Pierre et L’Étang-Salé' }
      ];
      const sc = pick(scenarios);

      if (target === 'v') {
        return {
          kind: 'vdt',
          triTarget: 'v',
          v: sc.v, d: sc.d, t: sc.t, tLbl: sc.tLbl,
          ans: sc.v,
          unit: 'km/h',
          trapVal: null, trapMsg: '',
          promptFr: `Un véhicule parcourt <strong>${sc.d} km</strong> en <strong>${sc.tLbl}</strong> ${sc.place}. Calcule sa <strong>vitesse moyenne</strong> (en km/h) :`,
          promptEn: `A vehicle travels ${sc.d} km in ${sc.tLbl}. Work out its average speed in km/h.`,
          hint: `Convertis d’abord ${sc.tLbl} = ${fmtFr(sc.t)} h, puis applique v = d ÷ t = ${sc.d} ÷ ${fmtFr(sc.t)} !`,
          explain: `${sc.tLbl} = ${fmtFr(sc.t)} h → v = d ÷ t = ${sc.d} ÷ ${fmtFr(sc.t)} = <strong>${sc.v} km/h</strong>.`
        };
      }
      if (target === 'd') {
        return {
          kind: 'vdt',
          triTarget: 'd',
          v: sc.v, d: sc.d, t: sc.t, tLbl: sc.tLbl,
          ans: sc.d,
          unit: 'km',
          trapVal: null, trapMsg: '',
          promptFr: `Un véhicule roule à <strong>${sc.v} km/h</strong> pendant <strong>${sc.tLbl}</strong> ${sc.place}. Quelle <strong>distance</strong> (en km) parcourt-il ?`,
          promptEn: `A vehicle travels at ${sc.v} km/h for ${sc.tLbl}. Find the distance travelled in km.`,
          hint: `Convertis ${sc.tLbl} = ${fmtFr(sc.t)} h, puis applique d = v × t = ${sc.v} × ${fmtFr(sc.t)} !`,
          explain: `${sc.tLbl} = ${fmtFr(sc.t)} h → d = v × t = ${sc.v} × ${fmtFr(sc.t)} = <strong>${sc.d} km</strong>.`
        };
      }
      return {
        kind: 'vdt',
        triTarget: 't',
        v: sc.v, d: sc.d, t: sc.t, tLbl: sc.tLbl,
        ans: sc.t,
        unit: 'h',
        trapVal: null, trapMsg: '',
        promptFr: `À une vitesse moyenne de <strong>${sc.v} km/h</strong>, quelle <strong>durée</strong> (en heures décimales) faut-il pour parcourir <strong>${sc.d} km</strong> ${sc.place} ?`,
        promptEn: `Travelling at ${sc.v} km/h, how long (in decimal hours) does it take to travel ${sc.d} km?`,
        hint: `Applique la formule t = d ÷ v = ${sc.d} ÷ ${sc.v} !`,
        explain: `t = d ÷ v = ${sc.d} ÷ ${sc.v} = <strong>${fmtFr(sc.t)} h</strong> (soit ${sc.tLbl}).`
      };
    }

    // 3. CONVERSIONS m/s <-> km/h (× 3,6 et ÷ 3,6)
    if (m === 'conv') {
      const pairs = [
        { ms: 5,  kmh: 18  },
        { ms: 10, kmh: 36  },
        { ms: 15, kmh: 54  },
        { ms: 20, kmh: 72  },
        { ms: 25, kmh: 90  },
        { ms: 30, kmh: 108 },
        { ms: 35, kmh: 126 }
      ];
      const p = pick(pairs);
      const toKmh = Math.random() < 0.5;
      if (toKmh) {
        return {
          kind: 'conv',
          triTarget: null,
          ans: p.kmh,
          unit: 'km/h',
          trapVal: Math.round((p.ms / 3.6) * 10) / 10,
          trapMsg: `⚠️ Tu as divisé par 3,6 au lieu de multiplier ! En 1 heure (3 600 s), on parcourt beaucoup plus de mètres : m/s → km/h = × 3,6.`,
          promptFr: `Un coureur ou véhicule avance à <strong>${p.ms} m/s</strong>. Quelle est sa vitesse en <strong>km/h</strong> ?`,
          promptEn: `Convert a speed of ${p.ms} m/s into km/h.`,
          hint: `Règle d’or : pour passer de m/s en km/h, on MULTIPLIE par 3,6 (${p.ms} × 3,6) !`,
          explain: `${p.ms} m/s × 3,6 = <strong>${p.kmh} km/h</strong> (car 1 h = 3 600 s et 1 km = 1 000 m).`
        };
      } else {
        return {
          kind: 'conv',
          triTarget: null,
          ans: p.ms,
          unit: 'm/s',
          trapVal: Math.round(p.kmh * 3.6),
          trapMsg: `⚠️ Tu as multiplié par 3,6 au lieu de diviser ! Pour passer de km/h en m/s, on divise par 3,6.`,
          promptFr: `Une voiture roule à <strong>${p.kmh} km/h</strong>. Quelle distance parcourt-elle chaque seconde (vitesse en <strong>m/s</strong>) ?`,
          promptEn: `Convert a speed of ${p.kmh} km/h into m/s.`,
          hint: `Règle d’or : pour passer de km/h en m/s, on DIVISE par 3,6 (${p.kmh} ÷ 3,6) !`,
          explain: `${p.kmh} km/h ÷ 3,6 = <strong>${p.ms} m/s</strong>.`
        };
      }
    }

    // 4. DÉBIT (L/min) & ÉNERGIE (kWh)
    const isEnergy = Math.random() < 0.45;
    if (isEnergy) {
      const pKw = pick([1.5, 2, 2.5, 3]);
      const tH  = pick([2, 3, 4, 5]);
      const eKwh = pKw * tH;
      return {
        kind: 'debit',
        triTarget: null,
        ans: eKwh,
        unit: 'kWh',
        trapVal: null, trapMsg: '',
        promptFr: `Un chauffe-eau ou radiateur d’une puissance de <strong>${fmtFr(pKw)} kW</strong> fonctionne pendant <strong>${tH} h</strong>. Quelle énergie <strong>E = P × t</strong> (en kWh) consomme-t-il ?`,
        promptEn: `An appliance with power ${pKw} kW runs for ${tH} hours. Calculate the energy used in kWh (E = P × t).`,
        hint: `Énergie (kWh) = Puissance (kW) × Durée (h) = ${fmtFr(pKw)} × ${tH} !`,
        explain: `E = P × t = ${fmtFr(pKw)} × ${tH} = <strong>${fmtFr(eKwh)} kWh</strong>.`
      };
    }
    const rate = pick([8, 12, 15, 20, 25]);
    const mins = pick([6, 8, 10, 12, 15]);
    const vol = rate * mins;
    const askTime = Math.random() < 0.5;
    if (askTime) {
      return {
        kind: 'debit',
        triTarget: null,
        ans: mins,
        unit: 'min',
        trapVal: null, trapMsg: '',
        promptFr: `Un tuyau d’arrosage a un débit de <strong>${rate} L/min</strong>. Combien de <strong>minutes</strong> faut-il pour remplir un bassin de <strong>${vol} L</strong> ?`,
        promptEn: `A hose fills a tank at a flow rate of ${rate} L/min. How many minutes does it take to fill ${vol} L?`,
        hint: `Durée = Volume ÷ Débit = ${vol} ÷ ${rate} !`,
        explain: `Durée = ${vol} ÷ ${rate} = <strong>${mins} min</strong>.`
      };
    }
    return {
      kind: 'debit',
      triTarget: null,
      ans: vol,
      unit: 'L',
      trapVal: null, trapMsg: '',
      promptFr: `Une pompe débite <strong>${rate} L/min</strong> pendant <strong>${mins} min</strong>. Quel volume d’eau total (en <strong>L</strong>) a été pompé ?`,
      promptEn: `A pump delivers ${rate} L/min for ${mins} minutes. What total volume of water (in L) is pumped?`,
      hint: `Volume = Débit × Durée = ${rate} × ${mins} !`,
      explain: `Volume = ${rate} × ${mins} = <strong>${vol} L</strong>.`
    };
  }

  function buildTriangleSvg(t, checked) {
    if (t.kind !== 'vdt') return '';
    const isD = t.triTarget === 'd';
    const isV = t.triTarget === 'v';
    const isT = t.triTarget === 't';
    const dVal = (isD && !checked) ? 'd = ?' : `d = ${t.d} km`;
    const vVal = (isV && !checked) ? 'v = ?' : `v = ${t.v}`;
    const tVal = (isT && !checked) ? 't = ?' : `t = ${fmtFr(t.t)} h`;
    const formula = isD ? 'd = v × t' : (isV ? 'v = d ÷ t' : 't = d ÷ v');

    return `<svg viewBox="0 0 300 156" class="vt-svg" role="img" aria-label="Triangle magique distance vitesse temps">
      <polygon points="150,14 36,126 264,126" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="93" y1="70" x2="207" y2="70" stroke="#1e3a8a" stroke-width="2.2"/>
      <line x1="150" y1="70" x2="150" y2="126" stroke="#1e3a8a" stroke-width="2.2"/>
      <rect x="106" y="42" width="88" height="22" rx="6" fill="${isD ? (checked ? '#dcfce7' : '#fef08a') : '#ffffff'}" stroke="${isD ? (checked ? '#16a34a' : '#d97706') : '#94a3b8'}" stroke-width="1.5"/>
      <text x="150" y="57" text-anchor="middle" font-size="11" font-weight="900" fill="${isD && checked ? '#14532d' : '#0f172a'}">${dVal}</text>
      <rect x="58" y="88" width="80" height="24" rx="6" fill="${isV ? (checked ? '#dcfce7' : '#fef08a') : '#ffffff'}" stroke="${isV ? (checked ? '#16a34a' : '#d97706') : '#94a3b8'}" stroke-width="1.5"/>
      <text x="98" y="104" text-anchor="middle" font-size="11" font-weight="900" fill="${isV && checked ? '#14532d' : '#0f172a'}">${vVal}</text>
      <rect x="162" y="88" width="80" height="24" rx="6" fill="${isT ? (checked ? '#dcfce7' : '#fef08a') : '#ffffff'}" stroke="${isT ? (checked ? '#16a34a' : '#d97706') : '#94a3b8'}" stroke-width="1.5"/>
      <text x="202" y="104" text-anchor="middle" font-size="11" font-weight="900" fill="${isT && checked ? '#14532d' : '#0f172a'}">${tVal}</text>
      <text x="150" y="147" text-anchor="middle" font-size="10.5" font-weight="900" fill="#4338ca">${checked ? '✓ Formule utilisée : ' + formula : 'Cache la grandeur jaune : ' + formula}</text>
    </svg>`;
  }

  const st = {
    targetId: 'stuVitesseWrap',
    mode: 'mix',
    task: null,
    inputVal: '',
    checked: false,
    isOk: false,
    showHint: false,
    showEn: false,
    fb: '',
    streak: 0,
    stats: loadStats()
  };

  function newTask(mode) {
    if (mode) st.mode = mode;
    st.task = makeTask(st.mode);
    st.inputVal = '';
    st.checked = false;
    st.isOk = false;
    st.showHint = false;
    st.fb = '';
    renderUI();
  }

  function checkAnswer() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phVitInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) {
      st.fb = 'Écris un nombre avant de valider.';
      renderUI();
      return;
    }
    st.checked = true;
    st.stats.total++;
    const t = st.task;
    if (Math.abs(v - t.ans) < 0.015) {
      st.isOk = true;
      st.stats.ok++;
      st.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${t.explain}`;
      beep(880, 0.13);
      announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_vitesse_ch13', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('VITESSE_CH13', t.kind.toUpperCase(), 1, 1, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.isOk = false;
      st.streak = 0;
      const trap = (t.trapVal !== null && Math.abs(v - t.trapVal) < 0.05) ? (' ' + t.trapMsg) : '';
      st.fb = `❌ Pas tout à fait (tu as écrit ${fmtFr(v)}).${trap} ${t.explain}`;
      beep(220, 0.14);
      announce('Incorrect, relis l’explication.');
    }
    saveStats(st.stats);
    renderUI();
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;

    host.innerHTML = `
      <div class="vt-topbar">
        <div>
          <strong style="font-size:1.04rem;">🚗 Défi Grandeurs Composées (Vitesse &amp; Durées) — Ch. 13</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Durées décimales, triangle v/d/t, m/s ⇄ km/h, débit &amp; énergie</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_VITESSE_300._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_VITESSE_300.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="vt-prompt-box">
        <div style="font-size:0.96rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="vt-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_VITESSE_300.speakEn()">🔊</button></div>` : ''}
      </div>

      ${t.kind === 'vdt' ? `<div style="text-align:center;">${buildTriangleSvg(t, st.checked)}</div>` : ''}

      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
        <input type="text" id="phVitInp" class="auto-draft-input" aria-label="Réponse en ${esc(t.unit)}" style="max-width:170px;" ${st.checked ? 'disabled' : ''} placeholder="Réponse (${esc(t.unit)})" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_VITESSE_300.check(); }">
        <span style="font-weight:900; font-size:0.9rem;">${esc(t.unit)}</span>
        ${!st.checked
          ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_VITESSE_300.check()">✅ Vérifier</button>
             <button type="button" class="btn btn-secondary" onclick="window.PH_VITESSE_300._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
          : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_VITESSE_300.next()">🎲 Question suivante →</button>`}
      </div>

      ${st.showHint && !st.checked ? `<div class="vt-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="vt-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phVitesseOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phVitesseOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phVitesseOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Grandeurs Composées');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:491; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card vt-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">🚗 Défi Grandeurs Composées — Ch. 13 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Vitesse" onclick="window.PH_VITESSE_300.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phVitesseTbiHost" class="vt-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phVitesseTbiHost');
  }

  window.PH_VITESSE_300 = {
    makeTask,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    check: checkAnswer,
    next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_vitesse_defi_v300',
      cat: '🚗 Grand.',
      icon: '🚗',
      label: 'Défi Grandeurs Composées — Ch. 13 (Vitesse, Durées, m/s⇄km/h, Débit)',
      kw: 'vitesse distance duree decimale heure minute ms kmh debit energie kwh ch13',
      run: () => openTbiModal('mix')
    });
  }
})();
