/* ==========================================================================
 * 🧩 DÉFI TRIANGLES ÉGAUX : CAS CCC / CAC / ACA & PIÈGES — CH. 15 (v297 / v300)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Identifier le cas (CCC / CAC / ACA / Non prouvé) • Pièges AAA & CCA
 *     • Sommets & Côtés homologues • Cerf-volant / Côté commun
 *   • Figures SVG orientées avec traits de codage exacts (/, //, ///) et arcs d'angles colorés
 *   • Option 🇬🇧 DNL (OFF par défaut : SSS/SAS/ASA + audio en-GB), +25 XP, Heatmap & Cloud
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_triangles_stats_v1';
  const MODES = [
    { id: 'mix',    label: '🔀 Mix (4 modes)' },
    { id: 'cas',    label: '🔍 Cas CCC / CAC / ACA' },
    { id: 'piege',  label: '⚠️ Pièges AAA / CCA' },
    { id: 'homol',  label: '🎯 Homologues' },
    { id: 'commun', label: '🪁 Côté commun' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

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

  function tickSvg(p1, p2, count, col) {
    const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1;
    const tx = (p2[0] - p1[0]) / len, ty = (p2[1] - p1[1]) / len;
    const nx = -ty, ny = tx;
    let out = '';
    for (let k = 0; k < count; k++) {
      const off = (k - (count - 1) / 2) * 5;
      const cx = mx + tx * off, cy = my + ty * off;
      out += `<line x1="${(cx - nx * 5.5).toFixed(1)}" y1="${(cy - ny * 5.5).toFixed(1)}" x2="${(cx + nx * 5.5).toFixed(1)}" y2="${(cy + ny * 5.5).toFixed(1)}" stroke="${col}" stroke-width="2.1"/>`;
    }
    return out;
  }

  function angleArcSvg(v, p1, p2, r, col, dbl) {
    const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0]);
    const a2 = Math.atan2(p2[1] - v[1], p2[0] - v[0]);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += 2 * Math.PI;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    const sweep = diff >= 0 ? 1 : 0;
    const draw = (rad) => {
      const x1 = v[0] + rad * Math.cos(a1), y1 = v[1] + rad * Math.sin(a1);
      const x2 = v[0] + rad * Math.cos(a2), y2 = v[1] + rad * Math.sin(a2);
      return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rad} ${rad} 0 0 ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="2.3"/>`;
    };
    return draw(r) + (dbl ? draw(r + 4.5) : '');
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['cas', 'piege', 'homol', 'commun']) : forcedMode;

    // 1. IDENTIFIER LE CAS (CCC, CAC, ACA) OU NON PROUVÉ
    if (m === 'cas' || m === 'piege') {
      const pool = m === 'piege' ? ['AAA', 'CCA', 'CAC', 'ACA'] : ['CCC', 'CAC', 'ACA', 'AAA'];
      const sub = pick(pool);
      const opts = [
        { id: 'CCC', label: '✅ Égaux — Cas CCC (3 côtés)' },
        { id: 'CAC', label: '✅ Égaux — Cas CAC (angle entre 2 côtés)' },
        { id: 'ACA', label: '✅ Égaux — Cas ACA (côté entre 2 angles)' },
        { id: 'NON', label: '❌ Non prouvé (AAA ou CCA)' }
      ];
      const okId = (sub === 'AAA' || sub === 'CCA') ? 'NON' : sub;
      const expl = {
        CCC: 'Les <strong>3 paires de côtés</strong> ont la même longueur (/, //, ///) → cas <strong>CCC</strong> (Side–Side–Side) ✓.',
        CAC: 'Deux paires de côtés égaux (/, //) <strong>et l’angle COMPRIS entre eux</strong> sont égaux → cas <strong>CAC</strong> (SAS) ✓.',
        ACA: 'Un côté égal (/) <strong>et les 2 angles ADJACENTS à ce côté</strong> sont égaux → cas <strong>ACA</strong> (ASA) ✓.',
        AAA: 'Attention piège <strong>AAA</strong> ! Avoir les 3 mêmes angles prouve seulement que les triangles sont <em>semblables</em> (l’un peut être un agrandissement de l’autre) !',
        CCA: 'Attention piège <strong>CCA</strong> ! L’angle codé n’est <strong>PAS compris</strong> entre les deux côtés codés : on ne peut pas conclure !'
      };
      return {
        kind: m,
        sub,
        opts,
        okId,
        promptFr: 'Observe attentivement les codages sur <strong>ABC</strong> et <strong>DEF</strong>. Ces deux triangles sont-ils forcément égaux, et grâce à quel cas ?',
        promptEn: 'Look at the markings on triangles ABC and DEF. Are they congruent, and by which condition (SSS, SAS, ASA, or not proven)?',
        hint: sub === 'AAA'
          ? 'Y a-t-il au moins UNE longueur codée ? Des angles seuls ne fixent pas la taille !'
          : (sub === 'CCA'
            ? 'Regarde si l’angle coloré est bien coincé ENTRE les deux côtés codés.'
            : 'Compte le nombre de côtés codés (/) et vérifie la position exacte des angles codés !'),
        explain: expl[sub]
      };
    }

    // 2. SOMMETS & CÔTÉS HOMOLOGUES
    if (m === 'homol') {
      const len1 = rInt(4, 7), len2 = len1 + rInt(2, 4), len3 = len2 + 1;
      const askSide = Math.random() < 0.6;
      if (askSide) {
        return {
          kind: 'homol',
          sub: 'side',
          len1, len2, len3,
          opts: [
            { id: String(len1), label: `${len1} cm` },
            { id: String(len2), label: `${len2} cm` },
            { id: String(len3), label: `${len3} cm` }
          ],
          okId: String(len2),
          promptFr: `Les triangles <strong>ABC</strong> et <strong>DEF</strong> sont égaux (codages /, //, ///). Sachant que <strong>AB = ${len1} cm</strong>, <strong>BC = ${len2} cm</strong> et <strong>AC = ${len3} cm</strong>, combien mesure <strong>EF</strong> (codé //) ?`,
          promptEn: `Triangles ABC and DEF are congruent. Given AB = ${len1} cm, BC = ${len2} cm and AC = ${len3} cm, find the length of EF (marked //).`,
          hint: 'Repère le côté qui porte le même double trait (//) dans le triangle ABC !',
          explain: `Les côtés <strong>[BC]</strong> et <strong>[EF]</strong> portent tous les deux le codage <strong>//</strong> : ils sont homologues, donc <strong>EF = BC = ${len2} cm</strong>.`
        };
      }
      return {
        kind: 'homol',
        sub: 'vertex',
        len1, len2, len3,
        opts: [
          { id: 'D', label: 'Sommet D' },
          { id: 'E', label: 'Sommet E' },
          { id: 'F', label: 'Sommet F' }
        ],
        okId: 'E',
        promptFr: 'Les triangles <strong>ABC</strong> et <strong>DEF</strong> sont égaux (codages /, //, ///). Quel sommet de <strong>DEF</strong> est l’homologue du sommet <strong>B</strong> ?',
        promptEn: 'Triangles ABC and DEF are congruent. Which vertex of DEF corresponds to vertex B?',
        hint: 'Le sommet B est coincé entre les côtés codés / et //. Quel sommet de DEF est entre / et // ?',
        explain: '<strong>B</strong> est entre / ([AB]) et // ([BC]). Dans DEF, c’est <strong>E</strong> qui est entre / ([DE]) et // ([EF]) : <strong>E est l’homologue de B</strong>.'
      };
    }

    // 3. CERF-VOLANT / CÔTÉ COMMUN
    const ang = pick([38, 42, 48, 54, 62]);
    return {
      kind: 'commun',
      ang,
      opts: [
        { id: 'CCC', label: `✅ Cas CCC (côté commun [AC]) → ${ang}°` },
        { id: 'ACA', label: `Cas ACA → ${180 - ang}°` },
        { id: 'NON', label: '❌ Impossible de conclure' }
      ],
      okId: 'CCC',
      promptFr: `Dans le cerf-volant <strong>ABCD</strong> ci-dessous (<strong>AB = AD</strong> et <strong>CB = CD</strong>), on donne <strong>∠ABC = ${ang}°</strong>. Pourquoi les triangles <strong>ABC</strong> et <strong>ADC</strong> sont-ils égaux, et combien vaut <strong>∠ADC</strong> ?`,
      promptEn: `In kite ABCD (AB = AD and CB = CD), angle ABC = ${ang}°. Which rule proves triangles ABC and ADC are congruent, and what is angle ADC?`,
      hint: 'N’oublie pas la diagonale [AC] : c’est un CÔTÉ COMMUN aux deux triangles ABC et ADC !',
      explain: `AB = AD (/), CB = CD (//) et <strong>[AC] est commun</strong> aux deux triangles → cas <strong>CCC</strong> ! Leurs angles homologues sont donc égaux : <strong>∠ADC = ∠ABC = ${ang}°</strong>.`
    };
  }

  function buildSvg(t, checked) {
    if (t.kind === 'commun') {
      const A = [170, 24], B = [78, 92], C = [170, 186], D = [262, 92];
      return `<svg viewBox="0 0 340 212" class="te-svg" role="img" aria-label="Cerf-volant ABCD côté commun">
        <polygon points="${A} ${B} ${C}" fill="rgba(59,130,246,0.12)" stroke="#2563eb" stroke-width="2.1"/>
        <polygon points="${A} ${D} ${C}" fill="rgba(217,119,6,0.12)" stroke="#d97706" stroke-width="2.1"/>
        <line x1="${A[0]}" y1="${A[1]}" x2="${C[0]}" y2="${C[1]}" stroke="${checked ? '#dc2626' : '#475569'}" stroke-width="${checked ? 3.4 : 2}" stroke-dasharray="${checked ? 'none' : '5,3'}"/>
        ${tickSvg(A, B, 1, '#1e3a8a')}${tickSvg(A, D, 1, '#1e3a8a')}
        ${tickSvg(C, B, 2, '#059669')}${tickSvg(C, D, 2, '#059669')}
        ${angleArcSvg(B, A, C, 18, '#dc2626', false)}
        ${checked ? angleArcSvg(D, A, C, 18, '#16a34a', false) : ''}
        <text x="${A[0]}" y="${A[1] - 7}" text-anchor="middle" font-size="12" font-weight="900">A</text>
        <text x="${B[0] - 14}" y="${B[1] + 4}" font-size="12" font-weight="900">B</text>
        <text x="${C[0]}" y="${C[1] + 16}" text-anchor="middle" font-size="12" font-weight="900">C</text>
        <text x="${D[0] + 9}" y="${D[1] + 4}" font-size="12" font-weight="900">D</text>
        <text x="${B[0] + 22}" y="${B[1] + 4}" font-size="10.5" font-weight="900" fill="#dc2626">${t.ang}°</text>
        ${checked ? `<text x="${D[0] - 44}" y="${D[1] + 4}" font-size="10.5" font-weight="900" fill="#15803d">✓ ${t.ang}°</text><text x="170" y="108" text-anchor="middle" font-size="9.5" font-weight="900" fill="#dc2626">côté commun</text>` : ''}
      </svg>`;
    }

    // 2 triangles côte à côte : ABC à gauche, DEF à droite (tourné/miroir, ou agrandi si AAA !)
    const A = [34, 152], B = [138, 152], C = [72, 46];
    const scaleD = (t.sub === 'AAA') ? 0.72 : 1.0;
    const D = [208, 48];
    const E = [208 + 104 * scaleD, 48];
    const F = [208 + 66 * scaleD, 48 + 106 * scaleD];

    let marks1 = '', marks2 = '';
    const sub = t.kind === 'homol' ? 'CCC' : t.sub;
    if (sub === 'CCC') {
      marks1 = tickSvg(A, B, 1, '#2563eb') + tickSvg(B, C, 2, '#059669') + tickSvg(A, C, 3, '#dc2626');
      marks2 = tickSvg(D, E, 1, '#2563eb') + tickSvg(E, F, 2, '#059669') + tickSvg(D, F, 3, '#dc2626');
    } else if (sub === 'CAC') {
      marks1 = tickSvg(A, B, 1, '#2563eb') + tickSvg(A, C, 2, '#059669') + angleArcSvg(A, B, C, 18, '#dc2626', false);
      marks2 = tickSvg(D, E, 1, '#2563eb') + tickSvg(D, F, 2, '#059669') + angleArcSvg(D, E, F, 18, '#dc2626', false);
    } else if (sub === 'ACA') {
      marks1 = tickSvg(A, B, 1, '#2563eb') + angleArcSvg(A, B, C, 18, '#dc2626', false) + angleArcSvg(B, A, C, 18, '#059669', true);
      marks2 = tickSvg(D, E, 1, '#2563eb') + angleArcSvg(D, E, F, 18, '#dc2626', false) + angleArcSvg(E, D, F, 18, '#059669', true);
    } else if (sub === 'AAA') {
      marks1 = angleArcSvg(A, B, C, 17, '#dc2626', false) + angleArcSvg(B, A, C, 17, '#059669', true) + angleArcSvg(C, A, B, 15, '#7c3aed', false);
      marks2 = angleArcSvg(D, E, F, 15, '#dc2626', false) + angleArcSvg(E, D, F, 15, '#059669', true) + angleArcSvg(F, D, E, 14, '#7c3aed', false);
    } else if (sub === 'CCA') {
      // Côtés AB (/), BC (//) mais angle en A (NON compris entre AB et BC !)
      marks1 = tickSvg(A, B, 1, '#2563eb') + tickSvg(B, C, 2, '#059669') + angleArcSvg(A, B, C, 18, '#dc2626', false);
      marks2 = tickSvg(D, E, 1, '#2563eb') + tickSvg(E, F, 2, '#059669') + angleArcSvg(D, E, F, 18, '#dc2626', false);
    }

    return `<svg viewBox="0 0 340 190" class="te-svg" role="img" aria-label="Triangles ABC et DEF codés">
      <polygon points="${A} ${B} ${C}" fill="rgba(59,130,246,0.10)" stroke="#1e3a8a" stroke-width="2.1"/>
      <polygon points="${D} ${E} ${F}" fill="rgba(217,119,6,0.10)" stroke="#b45309" stroke-width="2.1"/>
      ${marks1}${marks2}
      <text x="${A[0] - 12}" y="${A[1] + 10}" font-size="12" font-weight="900">A</text>
      <text x="${B[0] + 6}" y="${B[1] + 10}" font-size="12" font-weight="900">B</text>
      <text x="${C[0]}" y="${C[1] - 8}" text-anchor="middle" font-size="12" font-weight="900">C</text>
      <text x="${D[0] - 12}" y="${D[1] - 4}" font-size="12" font-weight="900">D</text>
      <text x="${E[0] + 6}" y="${E[1] - 4}" font-size="12" font-weight="900">E</text>
      <text x="${F[0]}" y="${F[1] + 15}" text-anchor="middle" font-size="12" font-weight="900">F</text>
      ${t.sub === 'AAA' && checked ? '<text x="170" y="180" text-anchor="middle" font-size="10" font-weight="900" fill="#dc2626">Mêmes angles ≠ mêmes tailles (semblables seulement)</text>' : ''}
    </svg>`;
  }

  const st = {
    targetId: 'stuTrianglesWrap',
    mode: 'mix',
    task: null,
    picked: null,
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
    st.picked = null;
    st.checked = false;
    st.isOk = false;
    st.showHint = false;
    st.fb = '';
    renderUI();
  }

  function pickOption(optId) {
    if (!st.task || st.checked) return;
    st.picked = optId;
    st.checked = true;
    st.stats.total++;
    st.isOk = (optId === st.task.okId);
    if (st.isOk) {
      st.stats.ok++;
      st.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${st.task.explain}`;
      beep(880, 0.13);
      announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_triangles_ch15', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('TRIANGLES_CH15', st.task.kind.toUpperCase(), 1, 1, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.streak = 0;
      st.fb = `❌ Pas tout à fait. ${st.task.explain}`;
      beep(220, 0.14);
      announce('Incorrect, relis la justification.');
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
      <div class="te-topbar">
        <div>
          <strong style="font-size:1.04rem;">🧩 Défi Triangles Égaux — Ch. 15</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Cas CCC / CAC / ACA, pièges AAA &amp; CCA, sommets homologues &amp; côté commun</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_TRIANGLES_300._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_TRIANGLES_300.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="te-prompt-box">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="te-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_TRIANGLES_300.speakEn()">🔊</button></div>` : ''}
      </div>

      <div style="text-align:center;">${buildSvg(t, st.checked)}</div>

      <div class="te-opts-grid">
        ${t.opts.map(o => {
          const cls = st.checked ? (o.id === t.okId ? 'is-ok' : (o.id === st.picked ? 'is-ko' : '')) : '';
          return `<button type="button" class="te-opt-btn ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_TRIANGLES_300.pick('${o.id}')">${esc(o.label)}</button>`;
        }).join('')}
      </div>

      <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
        ${!st.checked
          ? `<button type="button" class="btn btn-secondary" onclick="window.PH_TRIANGLES_300._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
          : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_TRIANGLES_300.next()">🎲 Figure suivante →</button>`}
      </div>

      ${st.showHint && !st.checked ? `<div class="te-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="te-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phTrianglesOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.picked = null; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phTrianglesOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phTrianglesOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Triangles Égaux');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:492; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card te-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">🧩 Défi Triangles Égaux — Ch. 15 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Triangles Égaux" onclick="window.PH_TRIANGLES_300.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phTrianglesTbiHost" class="te-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phTrianglesTbiHost');
  }

  window.PH_TRIANGLES_300 = {
    makeTask,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    pick: pickOption,
    next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_triangles_defi_v300',
      cat: '🧩 Géom',
      icon: '🧩',
      label: 'Défi Triangles Égaux — Ch. 15 (CCC / CAC / ACA, Pièges & Homologues)',
      kw: 'triangles egaux ccc cac aca aaa cca homologues cerf volant ch15',
      run: () => openTbiModal('mix')
    });
  }
})();
