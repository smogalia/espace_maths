/* ==========================================================================
 * 🌋 GRAND ESCAPE GAME 4e — « MISSION PITON DE LA FOURNAISE » (v266 / v267)
 * Partagé entre eleves.html (Solo / Binôme) et index.html (Défi Coopératif TBI)
 *   • 6 Balises volcanologiques (ou 4 en mode Express début d'année)
 *   • Génération aléatoire à chaque partie + schémas SVG + vraies fractions .frac
 *   • 2 indices gradués par balise, code final à 6 chiffres, diplôme PDF & +100 XP
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.35);
    } catch (e) {}
  }

  function normAns(s) {
    return String(s == null ? '' : s)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/−/g, '-')
      .replace(/(?:dm³|cm³|m³|dm3|cm3|m3|km|cm|mm|ah|pas|min|°c|°|m|l|s|h|€|%)$/i, '');
  }

  function generateStations(mode) {
    // 1. Balise 1 — Relatifs (Température & Altitude au Pas de Bellecombe)
    const tNight = -rInt(2, 6);
    const tRise  = rInt(9, 16);
    const a1 = tNight + tRise;
    const st1 = {
      id: 'b1', num: 1, place: 'Pas de Bellecombe (2 311 m)', theme: 'Nombres relatifs',
      icon: '🌡️', digit: Math.abs(a1) % 10,
      story: `À 4 h du matin au bord du rempart, le capteur thermique indique <strong>${tNight} °C</strong>. Au lever du soleil, la température augmente de <strong>+${tRise} °C</strong>.`,
      question: `Quelle est la nouvelle température affichée par le capteur (en °C) ?`,
      answer: String(a1),
      alts: [`+${a1}`],
      hints: [
        `Indice 1 : On part de ${tNight} et on ajoute +${tRise} (on monte sur le thermomètre).`,
        `Indice 2 : Signes contraires → on calcule ${tRise} − ${Math.abs(tNight)} avec le signe du plus grand (+).`
      ],
      explain: `(${tNight}) + (+${tRise}) = <strong>+${a1} °C</strong>. Chiffre clé récupéré : <strong>${Math.abs(a1) % 10}</strong> !`,
      svg: `<svg viewBox="0 0 300 92" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto;">
        <rect x="8" y="8" width="284" height="76" rx="12" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.6"/>
        <line x1="28" y1="54" x2="272" y2="54" stroke="#334155" stroke-width="2.4"/>
        <circle cx="72" cy="54" r="6" fill="#2563eb"/><text x="72" y="75" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${tNight} °C</text>
        <line x1="126" y1="46" x2="126" y2="62" stroke="#0f172a" stroke-width="2"/><text x="126" y="75" text-anchor="middle" font-size="10" font-weight="800" fill="#64748b">0</text>
        <path d="M 76 48 Q 150 14 224 48" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-dasharray="5,3"/>
        <text x="150" y="25" text-anchor="middle" font-size="11.5" font-weight="900" fill="#15803d">+${tRise} °C →</text>
        <circle cx="228" cy="54" r="6" fill="#dc2626"/><text x="228" y="75" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">?</text>
      </svg>`
    };

    // 2. Balise 2 — Fractions (Batterie solaire de la balise Formica Leo)
    const fracCases = [
      { tot: 60, n: 3, d: 4, res: 45 },
      { tot: 80, n: 3, d: 5, res: 48 },
      { tot: 40, n: 3, d: 4, res: 30 },
      { tot: 90, n: 2, d: 3, res: 60 },
      { tot: 50, n: 4, d: 5, res: 40 }
    ];
    const fc = pick(fracCases);
    const st2 = {
      id: 'b2', num: 2, place: 'Cratère Formica Leo', theme: 'Fractions',
      icon: '🔋', digit: fc.res % 10,
      story: `La batterie de la station sismique a une capacité maximale de <strong>${fc.tot} Ah</strong>. À cause des nuages sur l’Enclos, elle n’est chargée qu’aux ${frac(fc.n, fc.d)}.`,
      question: `Combien d’ampères-heures (Ah) d’énergie reste-t-il dans la batterie ?`,
      answer: String(fc.res),
      alts: [],
      hints: [
        `Indice 1 : Prendre ${frac(fc.n, fc.d)} de ${fc.tot}, c’est d’abord diviser ${fc.tot} par ${fc.d} pour trouver 1 part.`,
        `Indice 2 : 1 part = ${fc.tot} ÷ ${fc.d} = ${fc.tot / fc.d}, puis multiplie par ${fc.n} !`
      ],
      explain: `(${fc.tot} ÷ ${fc.d}) × ${fc.n} = ${fc.tot / fc.d} × ${fc.n} = <strong>${fc.res} Ah</strong>. Chiffre clé : <strong>${fc.res % 10}</strong> !`,
      svg: `<svg viewBox="0 0 300 84" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto;">
        <rect x="18" y="20" width="246" height="36" rx="8" fill="#f8fafc" stroke="#334155" stroke-width="2.4"/>
        <rect x="264" y="30" width="12" height="16" rx="3" fill="#334155"/>
        ${Array.from({ length: fc.d }, (_, i) => {
          const w = 238 / fc.d;
          const x = 22 + i * w;
          return `<rect x="${x.toFixed(1)}" y="24" width="${(w - 3).toFixed(1)}" height="28" rx="4" fill="${i < fc.n ? '#22c55e' : '#e2e8f0'}"/>`;
        }).join('')}
        <text x="142" y="74" text-anchor="middle" font-size="11" font-weight="900" fill="#1e293b">Capacité totale = ${fc.tot} Ah (${fc.n} parts sur ${fc.d})</text>
      </svg>`
    };

    // 3. Balise 3 — Pythagore (Câble tendu sur le flanc du Dolomieu)
    const pythTrips = [
      { a: 6, b: 8, c: 10 },
      { a: 9, b: 12, c: 15 },
      { a: 5, b: 12, c: 13 },
      { a: 8, b: 15, c: 17 },
      { a: 3, b: 4, c: 5 }
    ];
    const pt = pick(pythTrips);
    const st3 = {
      id: 'b3', num: 3, place: 'Cratère Dolomieu (2 632 m)', theme: 'Théorème de Pythagore',
      icon: '📐', digit: pt.c % 10,
      story: `Pour installer un câble tendu entre la base <strong>B</strong> et l’antenne <strong>C</strong> en haut d’un piton vertical, on mesure <strong>AB = ${pt.b} m</strong> au sol et une hauteur verticale <strong>AC = ${pt.a} m</strong> (triangle ABC rectangle en A).`,
      question: `Quelle longueur de câble <strong>BC</strong> (en m) faut-il dérouler ?`,
      answer: String(pt.c),
      alts: [],
      hints: [
        `Indice 1 : [BC] est l’hypoténuse (en face de l’angle droit A) : on ADDITIONNE les carrés → BC² = AB² + AC².`,
        `Indice 2 : BC² = ${pt.b}² + ${pt.a}² = ${pt.b * pt.b} + ${pt.a * pt.a} = ${pt.c * pt.c}, puis n’oublie pas √ !`
      ],
      explain: `BC² = ${pt.b * pt.b} + ${pt.a * pt.a} = ${pt.c * pt.c} → BC = √${pt.c * pt.c} = <strong>${pt.c} m</strong>. Chiffre clé : <strong>${pt.c % 10}</strong> !`,
      svg: `<svg viewBox="0 0 300 130" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto;">
        <polygon points="54,106 246,106 54,24" fill="rgba(234,88,12,0.12)" stroke="#b45309" stroke-width="2.2"/>
        <rect x="54" y="93" width="13" height="13" fill="none" stroke="#dc2626" stroke-width="2"/>
        <line x1="54" y1="24" x2="246" y2="106" stroke="#dc2626" stroke-width="3.2"/>
        <text x="40" y="112" font-size="12" font-weight="900">A</text>
        <text x="252" y="112" font-size="12" font-weight="900">B</text>
        <text x="40" y="24" font-size="12" font-weight="900">C</text>
        <text x="24" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${pt.a} m</text>
        <text x="150" y="122" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${pt.b} m</text>
        <text x="166" y="56" font-size="12" font-weight="900" fill="#dc2626">BC = ?</text>
      </svg>`
    };

    // 4. Balise 4 — Équation de calibration (Plaine des Sables)
    const xSol = rInt(3, 9);
    const coef = rInt(2, 5);
    const addB = rInt(3, 12);
    const rhs  = coef * xSol + addB;
    const st4 = {
      id: 'b4', num: 4, place: 'Plaine des Sables', theme: 'Équations (1er degré)',
      icon: '⚖️', digit: xSol % 10,
      story: `Pour déverrouiller le sismographe n°4, tu dois trouver la fréquence secrète <strong>x</strong> qui vérifie l’équation d’équilibre :`,
      question: `Résous l’équation : <strong>${coef}x + ${addB} = ${rhs}</strong> (donne la valeur de x).`,
      answer: String(xSol),
      alts: [`x=${xSol}`],
      hints: [
        `Indice 1 : Enlève d’abord ${addB} des deux côtés : ${coef}x = ${rhs} − ${addB} = ${rhs - addB}.`,
        `Indice 2 : Divise ensuite par ${coef} : x = ${rhs - addB} ÷ ${coef} !`
      ],
      explain: `${coef}x = ${rhs - addB} → x = ${rhs - addB} ÷ ${coef} = <strong>${xSol}</strong>. Chiffre clé : <strong>${xSol % 10}</strong> !`,
      svg: `<svg viewBox="0 0 300 94" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto;">
        <polygon points="150,72 134,88 166,88" fill="#475569"/>
        <line x1="150" y1="42" x2="150" y2="72" stroke="#334155" stroke-width="3"/>
        <line x1="48" y1="42" x2="252" y2="42" stroke="#4f46e5" stroke-width="3.6" stroke-linecap="round"/>
        <rect x="24" y="12" width="104" height="26" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/>
        <text x="76" y="29" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1e3a8a">${coef}x + ${addB}</text>
        <rect x="172" y="12" width="104" height="26" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
        <text x="224" y="29" text-anchor="middle" font-size="12.5" font-weight="900" fill="#92400e">${rhs}</text>
      </svg>`
    };

    // 5. Balise 5 — Puissances de 10 (Onde sismique)
    const pA = rInt(4, 7);
    const pB = rInt(2, pA - 1);
    const expAns = pA - pB;
    const st5 = {
      id: 'b5', num: 5, place: 'Observatoire OVPF (Bourg-Murat)', theme: 'Puissances de 10',
      icon: '🔭', digit: expAns % 10,
      story: `L’énergie mesurée par l’observatoire s’écrit sous la forme du quotient ${frac(`10<sup>${pA}</sup>`, `10<sup>${pB}</sup>`)}. On cherche l’exposant entier <strong>n</strong> tel que ce quotient soit égal à <strong>10<sup>n</sup></strong>.`,
      question: `Quelle est la valeur de l’exposant <strong>n</strong> ?`,
      answer: String(expAns),
      alts: [`10^${expAns}`, `n=${expAns}`],
      hints: [
        `Indice 1 : Pour diviser deux puissances de 10, on SOUSTRAIT les exposants : 10ᵃ ÷ 10ᵇ = 10ᵃ⁻ᵇ.`,
        `Indice 2 : Calcule simplement ${pA} − ${pB} !`
      ],
      explain: `${frac(`10<sup>${pA}</sup>`, `10<sup>${pB}</sup>`)} = 10<sup>${pA} − ${pB}</sup> = 10<sup><strong>${expAns}</strong></sup>. Chiffre clé : <strong>${expAns % 10}</strong> !`,
      svg: `<svg viewBox="0 0 300 76" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto;">
        <rect x="8" y="8" width="284" height="60" rx="12" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.8"/>
        <polyline points="20,44 58,44 72,22 86,58 100,18 114,56 128,34 142,44 280,44" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-linejoin="round"/>
        <text x="215" y="34" text-anchor="middle" font-size="11" font-weight="900" fill="#fde047">10^${pA} ÷ 10^${pB} = 10^n</text>
      </svg>`
    };

    // 6. Balise 6 — Thalès / Vitesse (Coulée du Grand Brûlé)
    const speedKmh = pick([12, 16, 20, 24, 30]);
    const durStr = '1 h 30 min';
    const distAns = Math.round(speedKmh * 1.5);
    const st6 = {
      id: 'b6', num: 6, place: 'Route des Laves — Grand Brûlé', theme: 'Vitesse & Durées',
      icon: '🌋', digit: distAns % 10,
      story: `Un drone de surveillance vole au-dessus de la coulée à une vitesse moyenne constante de <strong>${speedKmh} km/h</strong> pendant exactement <strong>${durStr}</strong>.`,
      question: `Quelle distance totale (en km) le drone parcourt-il ? (Attention au piège des minutes !)`,
      answer: String(distAns),
      alts: [],
      hints: [
        `Indice 1 : Convertis d’abord 1 h 30 min en heures décimales : 30 min = 0,5 h → 1,5 h (et NON 1,3 h !).`,
        `Indice 2 : Distance = Vitesse × Durée = ${speedKmh} × 1,5.`
      ],
      explain: `1 h 30 min = 1,5 h → d = ${speedKmh} × 1,5 = <strong>${distAns} km</strong>. Dernier chiffre clé : <strong>${distAns % 10}</strong> !`,
      svg: `<svg viewBox="0 0 300 84" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto;">
        <rect x="8" y="8" width="284" height="68" rx="12" fill="#fff7ed" stroke="#f97316" stroke-width="1.8"/>
        <line x1="26" y1="52" x2="274" y2="52" stroke="#ea580c" stroke-width="3" stroke-dasharray="6,4"/>
        <text x="34" y="42" font-size="16">🚁</text>
        <text x="252" y="44" font-size="18">🌋</text>
        <text x="150" y="34" text-anchor="middle" font-size="11.5" font-weight="900" fill="#9a3412">v = ${speedKmh} km/h • t = 1 h 30 min</text>
        <text x="150" y="68" text-anchor="middle" font-size="10.5" font-weight="900" fill="#c2410c">Distance d = v × t = ? km</text>
      </svg>`
    };

    return mode === 'express' ? [st1, st2, st3, st4] : [st1, st2, st3, st4, st5, st6];
  }

  const st = {
    open: false,
    phase: 'intro', // 'intro' | 'play' | 'victory'
    mode: 'full',   // 'full' (6) | 'express' (4)
    timed: true,
    remSec: 20 * 60,
    timerId: null,
    victoryTimeoutId: null,
    startedSec: 0,
    stations: [],
    curIdx: 0,
    solved: {},
    hintsUsed: {},
    totalHints: 0,
    fb: '',
    fbOk: false,
    val: ''
  };

  const ESC_LS_KEY = 'ph_maths4e_escape_fournaise_v1';
  function _loadEscStats() {
    try {
      const p = JSON.parse(localStorage.getItem(ESC_LS_KEY) || '{}');
      if (p && typeof p === 'object') return { runs: Number(p.runs) || 0, bestFullSec: Number(p.bestFullSec) || 0, bestExpressSec: Number(p.bestExpressSec) || 0, lastDate: String(p.lastDate || '') };
    } catch (e) {}
    return { runs: 0, bestFullSec: 0, bestExpressSec: 0, lastDate: '' };
  }
  function _stopTimer() {
    if (st.timerId) { clearInterval(st.timerId); st.timerId = null; }
    if (st.victoryTimeoutId) { clearTimeout(st.victoryTimeoutId); st.victoryTimeoutId = null; }
  }

  function _fmtClock(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function openEscapeModal(defaultMode) {
    if (defaultMode) st.mode = defaultMode;
    _stopTimer();
    st.open = true;
    st.phase = 'intro';
    let ov = document.getElementById('phEscapeFournaiseOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phEscapeFournaiseOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:9620; background:rgba(15,23,42,0.88); backdrop-filter:blur(5px); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov && st.phase !== 'play') closeEscapeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderEscapeUI();
  }

  function closeEscapeModal() {
    _stopTimer();
    st.open = false;
    const ov = document.getElementById('phEscapeFournaiseOverlay');
    if (ov) ov.style.display = 'none';
  }

  function startEscape() {
    _stopTimer();
    st.stations = generateStations(st.mode);
    st.curIdx = 0;
    st.solved = {};
    st.hintsUsed = {};
    st.totalHints = 0;
    st.fb = '';
    st.fbOk = false;
    st.val = '';
    st.remSec = (st.mode === 'express' ? 14 : 20) * 60;
    st.startedSec = st.remSec;
    st.phase = 'play';
    if (st.timed) {
      st.timerId = setInterval(() => {
        st.remSec = Math.max(0, st.remSec - 1);
        const clk = document.getElementById('phEscClock');
        if (clk) clk.textContent = _fmtClock(st.remSec);
        if (st.remSec <= 0) { _stopTimer(); }
      }, 1000);
    }
    beep(660, 0.12);
    renderEscapeUI();
  }

  function checkCurrentStation() {
    const cur = st.stations[st.curIdx];
    if (!cur) return;
    const inp = document.getElementById('phEscInput');
    st.val = inp ? inp.value.trim() : '';
    if (!st.val) return;
    const accepted = [cur.answer, ...(cur.alts || [])].map(normAns);
    if (accepted.includes(normAns(st.val))) {
      st.solved[cur.id] = true;
      st.fbOk = true;
      st.fb = `✅ Balise #${cur.num} calibrée ! ${cur.explain}`;
      beep(880, 0.15);
      // Vérifier si toutes les balises sont résolues
      if (st.stations.every(s => st.solved[s.id])) {
        if (st.victoryTimeoutId) clearTimeout(st.victoryTimeoutId);
        st.victoryTimeoutId = setTimeout(() => { st.victoryTimeoutId = null; finishEscapeVictory(); }, 900);
      }
    } else {
      st.fbOk = false;
      st.fb = `❌ Code refusé par la balise #${cur.num}. Relis bien l’énoncé ou utilise un indice !`;
      beep(220, 0.14);
    }
    renderEscapeUI();
  }

  function finishEscapeVictory() {
    _stopTimer();
    st.phase = 'victory';
    beep(960, 0.2);
    try {
      const esStats = _loadEscStats();
      esStats.runs++;
      esStats.lastDate = new Date().toLocaleDateString('fr-FR');
      if (st.timed && st.startedSec > 0) {
        const elapsed = Math.max(10, st.startedSec - st.remSec);
        if (st.mode === 'express') esStats.bestExpressSec = esStats.bestExpressSec ? Math.min(esStats.bestExpressSec, elapsed) : elapsed;
        else esStats.bestFullSec = esStats.bestFullSec ? Math.min(esStats.bestFullSec, elapsed) : elapsed;
      }
      localStorage.setItem(ESC_LS_KEY, JSON.stringify(esStats));
      if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(2);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_escape_fournaise', 100, 100);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
        window.PH_CLOUD.logActivity('ESCAPE_GAME', `FOURNAISE_${st.mode.toUpperCase()}`, st.stations.length, st.stations.length, 100);
      }
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
    renderEscapeUI();
  }

  function printEscapeDiploma() {
    const code = st.stations.map(s => s.digit).join(' ');
    const today = new Date().toLocaleDateString('fr-FR');
    let stuName = '';
    try { stuName = (window.PH_CLOUD && window.PH_CLOUD.getStudentFirstName && window.PH_CLOUD.getStudentFirstName()) || ''; } catch (e) {}
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Diplôme Mission Piton de la Fournaise</title>
      <style>
        @page { size: A4 landscape; margin: 12mm; }
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; color: #0f172a; display: flex; align-items: center; justify-content: center; min-height: 92vh; }
        .dip { border: 6px double #ea580c; border-radius: 22px; padding: 28px 36px; text-align: center; max-width: 820px; width: 100%; background: linear-gradient(180deg, #fff7ed 0%, #ffffff 45%); }
        .code { display: inline-block; font-family: monospace; font-size: 20pt; font-weight: 900; letter-spacing: 6px; background: #1e1b4b; color: #fde047; padding: 8px 20px; border-radius: 12px; margin: 12px 0; }
      </style></head><body>
      <div class="dip">
        <div style="font-size:11pt; font-weight:900; color:#c2410c; text-transform:uppercase; letter-spacing:0.1em;">Collège Paul Hermann • Mathématiques 4<sup>e</sup> • Île de La Réunion</div>
        <h1 style="font-size:26pt; color:#9a3412; margin:10px 0 4px;">🌋 DIPLÔME — SAUVEUR DU PITON</h1>
        <div style="font-size:12pt; color:#475569; font-weight:700;">Grand Escape Game « Mission Piton de la Fournaise » (${st.stations.length} balises calibrées)</div>
        <div style="font-size:18pt; font-weight:900; margin:18px 0 6px; color:#1e1b4b;">Décerné à : ${stuName ? esc(stuName) : '......................................................'}</div>
        <div class="code">${esc(code)}</div>
        <div style="font-size:11pt; color:#334155; font-weight:700;">Félicitations ! Toutes les balises scientifiques de l’OVPF ont été sécurisées avec succès le ${today} (${st.totalHints} indice${st.totalHints > 1 ? 's' : ''} utilisé${st.totalHints > 1 ? 's' : ''}).</div>
      </div>
    </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=660');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 250); }
  }

  function renderEscapeUI() {
    const ov = document.getElementById('phEscapeFournaiseOverlay');
    if (!ov) return;

    if (st.phase === 'intro') {
      ov.innerHTML = `
        <div class="ph-esc-card" style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:680px; width:100%; padding:22px 24px; box-shadow:0 26px 65px rgba(0,0,0,0.55); border:2.5px solid #f97316; display:flex; flex-direction:column; gap:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="background:#fff7ed; color:#c2410c; border:1.5px solid #fb923c; padding:3px 11px; border-radius:999px; font-size:0.74rem; font-weight:900; text-transform:uppercase;">🌋 Escape Game Maths 4e — Île de La Réunion</span>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="window.PH_ESCAPE_267.close()">✕</button>
          </div>
          <div style="text-align:center;">
            <div style="font-size:2.6rem; line-height:1;">🌋</div>
            <h2 style="margin:6px 0 4px; font-size:1.45rem; color:#9a3412;">Mission Piton de la Fournaise — Alerte Éruption !</h2>
            <p style="margin:0; font-size:0.9rem; color:#334155; font-weight:600; line-height:1.5;">
              Les capteurs de l’Observatoire Volcanologique (OVPF) viennent de se dérégler avant une nouvelle éruption. Résous les énigmes mathématiques de chaque balise pour reconstituer le <strong>code d’alerte final</strong> !
            </p>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:9px;">
            <button type="button" onclick="window.PH_ESCAPE_267._set('mode','full')" style="padding:11px 12px; border-radius:13px; border:2px solid ${st.mode === 'full' ? '#ea580c' : '#cbd5e1'}; background:${st.mode === 'full' ? '#fff7ed' : '#f8fafc'}; text-align:left; cursor:pointer; font-family:inherit;">
              <strong style="font-size:0.92rem; color:#9a3412;">🌋 Mission Complète (6 balises)</strong>
              <div style="font-size:0.76rem; color:#475569; font-weight:700; margin-top:2px;">Relatifs, Fractions, Pythagore, Équations, Puissances, Vitesse (20 min)</div>
            </button>
            <button type="button" onclick="window.PH_ESCAPE_267._set('mode','express')" style="padding:11px 12px; border-radius:13px; border:2px solid ${st.mode === 'express' ? '#16a34a' : '#cbd5e1'}; background:${st.mode === 'express' ? '#f0fdf4' : '#f8fafc'}; text-align:left; cursor:pointer; font-family:inherit;">
              <strong style="font-size:0.92rem; color:#15803d;">🌱 Mission Express (4 balises)</strong>
              <div style="font-size:0.76rem; color:#475569; font-weight:700; margin-top:2px;">Spécial début d’année : Relatifs, Fractions, Pythagore, Équations (14 min)</div>
            </button>
          </div>

          <label style="display:flex; align-items:center; justify-content:center; gap:8px; font-size:0.84rem; font-weight:800; color:#334155; cursor:pointer;">
            <input type="checkbox" ${st.timed ? 'checked' : ''} onchange="window.PH_ESCAPE_267._set('timed', this.checked)" style="width:16px; height:16px;">
            <span>⏱️ Activer le compte à rebours (décocher pour jouer sans pression)</span>
          </label>

          ${(() => {
            const esS = _loadEscStats();
            if (!esS.runs) return '';
            const rec = st.mode === 'express' ? esS.bestExpressSec : esS.bestFullSec;
            return `<div style="text-align:center; font-size:0.8rem; font-weight:800; color:#15803d; background:#f0fdf4; border:1px solid #86efac; border-radius:9px; padding:6px 10px;">🏅 Palmarès local : <strong>${esS.runs}</strong> mission${esS.runs > 1 ? 's' : ''} réussie${esS.runs > 1 ? 's' : ''}${rec ? ` • Record (${st.mode === 'express' ? 'Express' : 'Complète'}) : <strong>${_fmtClock(rec)}</strong>` : ''}</div>`;
          })()}
          <button type="button" class="btn btn-primary" style="padding:12px; font-size:1.05rem; font-weight:900; background:linear-gradient(135deg,#ea580c,#dc2626); border:none;" onclick="window.PH_ESCAPE_267.start()">🚀 LANCER LA MISSION !</button>
        </div>`;
      return;
    }

    if (st.phase === 'victory') {
      const code = st.stations.map(s => s.digit).join(' ');
      ov.innerHTML = `
        <div class="ph-esc-card" style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:640px; width:100%; padding:24px; box-shadow:0 26px 65px rgba(0,0,0,0.55); border:3px solid #16a34a; text-align:center; display:flex; flex-direction:column; gap:13px; align-items:center;">
          <div style="font-size:3rem;">🏆🌋</div>
          <h2 style="margin:0; font-size:1.5rem; color:#14532d;">MISSION ACCOMPLIE — PITON SÉCURISÉ !</h2>
          <div style="font-size:0.92rem; font-weight:800; color:#334155;">
            Les ${st.stations.length} balises de l’OVPF sont calibrées • <strong>+100 XP</strong> • ${st.totalHints} indice${st.totalHints > 1 ? 's' : ''} utilisé${st.totalHints > 1 ? 's' : ''}
          </div>
          <div style="font-family:monospace; font-size:1.75rem; font-weight:900; letter-spacing:6px; background:#1e1b4b; color:#fde047; padding:9px 22px; border-radius:13px;">
            🔐 ${esc(code)}
          </div>
          <div style="display:flex; gap:9px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
            <button type="button" class="btn btn-success" style="padding:10px 18px; font-weight:900;" onclick="window.PH_ESCAPE_267.printDiploma()">🖨️ Imprimer mon Diplôme</button>
            <button type="button" class="btn btn-primary" style="padding:10px 16px;" onclick="window.PH_ESCAPE_267.start()">🎲 Nouvelle mission (autres valeurs)</button>
            <button type="button" class="btn btn-secondary" style="padding:10px 15px;" onclick="window.PH_ESCAPE_267.close()">✕ Fermer</button>
          </div>
        </div>`;
      return;
    }

    // Play phase
    const cur = st.stations[st.curIdx] || st.stations[0];
    const isSolved = !!st.solved[cur.id];
    const hCount = st.hintsUsed[cur.id] || 0;
    const solvedN = st.stations.filter(s => st.solved[s.id]).length;

    ov.innerHTML = `
      <div class="ph-esc-card" style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:780px; width:100%; max-height:94vh; overflow:auto; padding:18px 20px; box-shadow:0 26px 65px rgba(0,0,0,0.55); border:2.5px solid #ea580c; display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.04rem; color:#9a3412;">🌋 Mission Piton de la Fournaise • ${solvedN} / ${st.stations.length} balises</strong>
          <div style="display:flex; align-items:center; gap:8px;">
            ${st.timed ? `<span style="background:#1e1b4b; color:#fde047; font-family:monospace; font-weight:900; padding:4px 10px; border-radius:8px; font-size:0.9rem;">⏱️ <span id="phEscClock">${_fmtClock(st.remSec)}</span></span>` : ''}
            <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_ESCAPE_267.close()">✕ Quitter</button>
          </div>
        </div>

        <!-- Barre du code secret (6 cases) -->
        <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">
          ${st.stations.map((s, idx) => {
            const ok = !!st.solved[s.id];
            const act = idx === st.curIdx;
            return `<button type="button" onclick="window.PH_ESCAPE_267._go(${idx})" style="min-width:86px; padding:6px 9px; border-radius:11px; border:2px solid ${act ? '#ea580c' : (ok ? '#16a34a' : '#cbd5e1')}; background:${ok ? '#dcfce7' : (act ? '#fff7ed' : '#f8fafc')}; color:${ok ? '#14532d' : '#0f172a'}; font-weight:900; font-size:0.76rem; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; align-items:center; gap:2px;">
              <span>${s.icon} Balise ${s.num}</span>
              <span style="font-family:monospace; font-size:1rem; color:${ok ? '#15803d' : '#94a3b8'};">${ok ? `🔑 ${s.digit}` : '🔒 ?'}</span>
            </button>`;
          }).join('')}
        </div>

        <!-- Scène de la balise active -->
        <div style="background:#f8fafc; border:1.6px solid #cbd5e1; border-left:5px solid #ea580c; border-radius:14px; padding:13px 15px; display:flex; flex-direction:column; gap:9px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span style="font-size:0.76rem; font-weight:900; color:#c2410c; text-transform:uppercase;">📍 ${esc(cur.place)}</span>
            <span style="font-size:0.74rem; font-weight:800; background:#eef2ff; color:#312e81; padding:2px 9px; border-radius:999px;">${esc(cur.theme)}</span>
          </div>
          <div style="font-size:0.94rem; font-weight:700; color:#1e293b; line-height:1.5;">${cur.story}</div>
          ${cur.svg}
          <div style="font-size:1.02rem; font-weight:900; color:#0f172a; text-align:center;">🎯 ${cur.question}</div>
        </div>

        ${hCount > 0 ? `
          <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-radius:11px; padding:9px 12px; font-size:0.83rem; font-weight:700; color:#78350f; display:flex; flex-direction:column; gap:4px;">
            ${cur.hints.slice(0, hCount).map(h => `<div>💡 ${h}</div>`).join('')}
          </div>` : ''}

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phEscInput" class="auto-draft-input" value="${esc(st.val)}" ${isSolved ? 'disabled' : ''} placeholder="Tape ta réponse numérique…" style="max-width:260px;" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_ESCAPE_267.check(); }">
          ${!isSolved
            ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_ESCAPE_267.check()">🔓 Valider la balise</button>
               ${hCount < cur.hints.length ? `<button type="button" class="btn btn-secondary" onclick="window.PH_ESCAPE_267._hint()">💡 Indice (${hCount}/${cur.hints.length})</button>` : ''}`
            : `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_ESCAPE_267._nextUnsolved()">Balise suivante →</button>`}
        </div>

        ${st.fb ? `<div style="padding:10px 13px; border-radius:11px; font-size:0.88rem; font-weight:800; background:${st.fbOk ? '#dcfce7' : '#fef2f2'}; color:${st.fbOk ? '#14532d' : '#991b1b'}; border:1.8px solid ${st.fbOk ? '#16a34a' : '#f87171'};">${st.fb}</div>` : ''}
      </div>`;
  }

  window.PH_ESCAPE_267 = {
    open: openEscapeModal,
    close: closeEscapeModal,
    start: startEscape,
    check: checkCurrentStation,
    printDiploma: printEscapeDiploma,
    _set: (k, v) => { st[k] = v; renderEscapeUI(); },
    _go: (idx) => { st.curIdx = idx; st.fb = ''; st.val = ''; renderEscapeUI(); },
    _hint: () => {
      const cur = st.stations[st.curIdx];
      if (!cur) return;
      st.hintsUsed[cur.id] = Math.min(cur.hints.length, (st.hintsUsed[cur.id] || 0) + 1);
      st.totalHints++;
      renderEscapeUI();
    },
    _nextUnsolved: () => {
      const next = st.stations.findIndex((s, i) => i > st.curIdx && !st.solved[s.id]);
      const any = st.stations.findIndex(s => !st.solved[s.id]);
      if (next !== -1) { st.curIdx = next; st.fb = ''; st.val = ''; renderEscapeUI(); }
      else if (any !== -1) { st.curIdx = any; st.fb = ''; st.val = ''; renderEscapeUI(); }
      else finishEscapeVictory();
    }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_escape_fournaise_v267',
      cat: '🌋 Escape',
      icon: '🌋',
      label: 'Grand Escape Game « Mission Piton de la Fournaise » (6 balises TBI)',
      kw: 'escape game piton fournaise volcan reunion 6 balises synthese coop tbi',
      run: () => openEscapeModal('full')
    });
  }
})();
