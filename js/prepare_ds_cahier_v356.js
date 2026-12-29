/* ==========================================================================
 * 📘 MOTEUR « JE PRÉPARE MON D.S. » — DIDACTIQUE EXPLICITE v2 (v445)
 * Alimenté par `window.PH_PREP_DS_DATA` (19/19 chapitres ★★ + Trio Excellence ★★★)
 *   • « Je regarde un exemple » : dévoilement strict 1 étape par clic (« Étape suivante »)
 *     puis bloc « Correction rédigée » vertical façon copie double (sur réglure Seyès)
 *   • « Je m’entraîne avec de l’aide » : micro-étapes interactives (menu déroulant + Valider,
 *     nombre, écriture simplifiée sans parenthèses, expression algébrique libre, liste),
 *     guidage à 2 essais (« Ce n’est pas encore juste. Relis l’aide, puis fais un deuxième essai. »)
 *     puis « C’est juste. … » et « Correction rédigée » finale
 *   • « Je m’entraîne seul » : consigne cahier + saisie directe + « Correction rédigée » + +25 XP
 *   • D.S. Blancs Hybrides 50–55 min multi-items (Sujet A / B + Impression A4 + Sync Supabase)
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_prepare_ds_v1';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3);
    } catch (e) {}
  }
  function announce(msg) { try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {} }

  function loadStore() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') return p;
    } catch (e) {}
    return {};
  }
  function saveStore(obj) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(obj));
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
    } catch (e) {}
  }

  function normVal(s) {
    return String(s == null ? '' : s).trim().toLowerCase()
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-').replace(/–/g, '-')
      .replace(/^\(([-+]?\d+(?:\.\d+)?)\)$/, '$1')
      .replace(/^\+/, '')
      .replace(/(?:cm³|dm³|m³|cm²|m²|km\/h|m\/s|l\/min|km|cm|dm|mm|m|€|euros?|%|°|deg|l|cl|ml|h|min|s|ans|élèves?|filles?|parts?|lots?|sachets?|bouquets?|paquets?|fichiers?|pages?|billes?|tours?|ar[êe]tes?|faces?|bonbons?|kwh|°c|pas|places?|bo[îi]tes?|bus|jours?|s[ée]ances?|go|mo|arrosoirs?|carreaux?|dalles?|romans?|pts?|points?|cartes?)$/i, '');
  }

  function parseFracOrNum(str) {
    const clean = normVal(str);
    if (!clean) return NaN;
    const m = clean.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (m) {
      const den = parseFloat(m[2]);
      return den ? parseFloat(m[1]) / den : NaN;
    }
    return /^-?\d+(?:\.\d+)?$/.test(clean) ? parseFloat(clean) : NaN;
  }

  function checkValMatch(userRaw, expected, tol) {
    const u = normVal(userRaw);
    if (!u) return false;
    const expList = Array.isArray(expected) ? expected : [expected];
    for (const e of expList) {
      const en = normVal(e);
      if (u === en) return true;
      const un = parseFracOrNum(u), eNum = parseFracOrNum(en);
      if (!isNaN(un) && !isNaN(eNum) && Math.abs(un - eNum) <= (tol || 0.05)) return true;
    }
    return false;
  }

  function checkListMatch(userRaw, expectedArr) {
    const raw = String(userRaw || '').replace(/−/g, '-').replace(/–/g, '-');
    const tokens = raw.split(/[;,\s/|]+/).map(x => x.trim()).filter(Boolean);
    if (!tokens.length) return false;
    const uNums = tokens.map(t => Number(t.replace(',', '.')));
    if (uNums.some(n => isNaN(n))) return false;
    const uSet = Array.from(new Set(uNums)).sort((a, b) => a - b);
    const eSet = Array.from(new Set((expectedArr || []).map(Number))).sort((a, b) => a - b);
    return uSet.length === eSet.length && uSet.every((v, i) => Math.abs(v - eSet[i]) < 1e-6);
  }

  // Validateur d'écriture simplifiée sans parenthèses (ex : « 4 − 11 − 6 + 10 »)
  function normSimpSum(raw) {
    if (raw == null) return null;
    let s = String(raw).trim();
    if (!s) return null;
    s = s.replace(/^[a-zA-Z]\s*=\s*/, '');
    s = s.replace(/−/g, '-').replace(/–/g, '-').replace(/,/g, '.').replace(/\s+/g, '');
    if (s.includes('(') || s.includes(')')) return '__PARENS__';
    if (s.startsWith('+')) s = s.slice(1);
    const terms = s.match(/[+-]?\d+(?:\.\d+)?/g);
    if (!terms || terms.join('') !== s) return null;
    return terms.map((t, i) => {
      const neg = t.startsWith('-');
      const f = parseFloat(t.replace(/^[+-]/, ''));
      const ns = Number.isInteger(f) ? String(f) : String(Math.round(f * 1000) / 1000);
      return (i === 0 ? (neg ? '-' : '') : (neg ? '-' : '+')) + ns;
    }).join('');
  }

  function checkSimpMatch(userRaw, expected) {
    const u = normSimpSum(userRaw);
    if (u === '__PARENS__') return { ok: false, reason: 'parens' };
    if (!u) return { ok: false, reason: 'format' };
    const expList = Array.isArray(expected) ? expected : [expected];
    for (const e of expList) {
      if (u === normSimpSum(e)) return { ok: true };
    }
    return { ok: false, reason: 'wrong' };
  }

  // Validateur d'expression algébrique libre en x (degré ≤ 2 : ax² + bx + c)
  function parsePolyX(raw) {
    if (raw == null) return null;
    let s = String(raw).trim().toLowerCase();
    if (!s) return null;
    s = s.replace(/^[a-z]\s*=\s*/, '');
    s = s.replace(/−/g, '-').replace(/–/g, '-').replace(/×/g, '*').replace(/²/g, '^2').replace(/,/g, '.').replace(/\s+/g, '');
    if (s.includes('(') || s.includes(')')) return { hasParens: true };
    const terms = s.match(/[+-]?[^+-]+/g);
    if (!terms || terms.join('') !== s) return null;
    let a = 0, b = 0, c = 0;
    const cnt = { x2: 0, x: 0, c: 0 };
    for (const t of terms) {
      const m2 = t.match(/^([+-]?\d*(?:\.\d+)?)\*?x\^2$/);
      if (m2) {
        const cs = m2[1];
        a += (cs === '' || cs === '+') ? 1 : (cs === '-' ? -1 : parseFloat(cs));
        cnt.x2++; continue;
      }
      const m1 = t.match(/^([+-]?\d*(?:\.\d+)?)\*?x$/);
      if (m1) {
        const cs = m1[1];
        b += (cs === '' || cs === '+') ? 1 : (cs === '-' ? -1 : parseFloat(cs));
        cnt.x++; continue;
      }
      const m0 = t.match(/^([+-]?\d+(?:\.\d+)?)$/);
      if (m0) { c += parseFloat(m0[1]); cnt.c++; continue; }
      return null;
    }
    return {
      a: Math.round(a * 1000) / 1000,
      b: Math.round(b * 1000) / 1000,
      c: Math.round(c * 1000) / 1000,
      reduced: cnt.x2 <= 1 && cnt.x <= 1 && cnt.c <= 1,
      hasParens: false
    };
  }

  function checkExprMatch(userRaw, expected) {
    const pu = parsePolyX(userRaw);
    if (!pu) return { ok: false, reason: 'format' };
    if (pu.hasParens) return { ok: false, reason: 'parens' };
    const pe = parsePolyX(Array.isArray(expected) ? expected[0] : expected);
    if (!pe || pe.hasParens) return { ok: false, reason: 'wrong' };
    const same = Math.abs(pu.a - pe.a) < 1e-4 && Math.abs(pu.b - pe.b) < 1e-4 && Math.abs(pu.c - pe.c) < 1e-4;
    if (same && pu.reduced) return { ok: true };
    if (same && !pu.reduced) return { ok: false, reason: 'unreduced' };
    return { ok: false, reason: 'wrong' };
  }

  function buildFallbackChapter(chId) {
    const chObj = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS))
      ? CHAPTERS.find(c => c.id === chId)
      : null;
    const title = chObj ? chObj.title : chId;
    return {
      isFallback: true,
      retenir: `Relis le cours de « ${title} » puis entraîne-toi pas à pas.`,
      piege: 'Vérifie toujours les unités et la cohérence de ton résultat.',
      coursSections: [],
      parts: [{
        id: 'p1', courseIdx: 0, title: `1. L’essentiel — ${title}`,
        desc: 'Questions clés du chapitre.',
        retenir: `Appuie-toi sur la Fiche Méthode « ${title} ».`,
        gen: () => ({
          enonce: `Échauffement sur « ${title} » : calcule 15 % de 200.`,
          steps: [{ q: 'Calcule 0,15 × 200 :', aide: '15 % = 0,15.', kind: 'num', ans: '30', exp: '0,15 × 200 = <strong>30</strong>.' }],
          finalQ: 'Résultat :', finalKind: 'num', finalAns: '30', finalExp: '0,15 × 200 = <strong>30</strong>.'
        })
      }],
      ds: { A: { dur: '45 min', calc: 'Calculatrice autorisée', exos: [] }, B: { dur: '45 min', calc: 'Calculatrice autorisée', exos: [] } }
    };
  }

  function getChapterData(chId) {
    const reg = window.PH_PREP_DS_DATA || {};
    return reg[chId] || buildFallbackChapter(chId);
  }

  const st = {
    chId: 'nombres-relatifs',
    tab: 'sommaire',      // 'sommaire' | 'cours' | 'part_0' | ... | 'ds'
    subIdx: 0,
    posture: 'aide',      // 'exemple' | 'aide' | 'seul'
    curInst: null,
    exRevealN: 1,
    stepIdx: 0,
    stepTries: 0,         // compteur d'essais sur l'étape courante (2 essais max avant correction)
    stepDoneLog: [],      // [{ idx, q, ansTxt, exp, corrected }]
    inpVal: '',
    selVal: '',
    pickedChoice: null,
    checked: false,
    isOk: false,
    fbMsg: '',
    showCourseFold: false,
    showLegacyMethod: false,
    dsSub: 'A',
    dsAnswers: {},
    dsChecked: false,
    dsScore: null,
    dsAdapted: false,
    dsDefiVals: {},
    dsDefiChecked: false,
    dsDefiResults: {},
    tcLevel: 0,
    tcHintsShown: 0,
    tcVal: '',
    tcChecked: false,
    tcOk: false,
    tcFb: '',
    tcPrintHints: false,
    remedItem: null,
    remedVal: '',
    remedSel: '',
    remedChecked: false,
    remedOk: false,
    soloStreak: 0
  };

  function getChapters() {
    const all = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const isTeacher = !!(document.getElementById('viewHub') || document.getElementById('hubHomeView'));
    if (isTeacher) return all;
    return all.filter(c => !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(c.id));
  }

  function getActivePart() {
    if (!st.tab.startsWith('part_')) return null;
    const bp = getChapterData(st.chId);
    const idx = Math.max(0, Math.min(bp.parts.length - 1, parseInt(st.tab.slice(5), 10) || 0));
    return bp.parts[idx] || null;
  }

  function getActiveSubSkill(part) {
    if (!part || !Array.isArray(part.subSkills) || !part.subSkills.length) return null;
    const i = Math.max(0, Math.min(part.subSkills.length - 1, st.subIdx || 0));
    return part.subSkills[i];
  }

  function freshInstance() {
    const part = getActivePart();
    const sub = getActiveSubSkill(part);
    const genFn = (sub && typeof sub.gen === 'function') ? sub.gen : (part && typeof part.gen === 'function' ? part.gen : null);
    st.curInst = genFn ? genFn() : null;
    st.exRevealN = 1;
    st.stepIdx = 0;
    st.stepTries = 0;
    st.stepDoneLog = [];
    st.inpVal = '';
    st.selVal = '';
    st.pickedChoice = null;
    st.checked = false;
    st.isOk = false;
    st.fbMsg = '';
    st.remedItem = null;
    st.remedVal = '';
    st.remedSel = '';
    st.remedChecked = false;
    st.remedOk = false;
  }

  function recordPartAttempt(chId, partId, ok) {
    const store = loadStore();
    if (!store[chId]) store[chId] = { parts: {}, dsNote: null };
    if (!store[chId].parts) store[chId].parts = {};
    if (!store[chId].parts[partId]) store[chId].parts[partId] = { done: 0, ok: 0 };
    store[chId].parts[partId].done++;
    if (ok) store[chId].parts[partId].ok++;
    saveStore(store);
    if (ok) {
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_prepare_ds', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('PREPARE_DS', chId.toUpperCase(), 1, 1, 100);
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    }
  }

  function findTrapMessage(userRaw, traps, kind) {
    if (!Array.isArray(traps)) return '';
    for (const tr of traps) {
      if (kind === 'expr') {
        const res = checkExprMatch(userRaw, tr.match);
        if (res.ok) return tr.msg;
      } else if (checkValMatch(userRaw, tr.match, 0.08)) {
        return tr.msg;
      }
    }
    return '';
  }


  function renderMathKeypadBarHtml(inputId, kind) {
    const k = kind || 'num';
    const keys = k === 'expr'
      ? [['x', 'x'], ['x²', 'x²'], ['−', '−'], ['+', '+'], [',', ','], ['__BS__', '⌫']]
      : (k === 'simp'
        ? [['−', '−'], ['+', '+'], [',', ','], [' ', '␣'], ['__BS__', '⌫']]
        : (k === 'list'
          ? [[' ; ', ' ; '], ['−', '−'], [',', ','], ['__BS__', '⌫']]
          : [['−', '−'], [',', ','], ['/', '/'], ['__BS__', '⌫']]));
    return `<div class="pds-math-kb" role="group" aria-label="Touches mathématiques rapides">
      <span class="pds-math-kb-lbl">Touches rapides :</span>
      ${keys.map(([val, lbl]) => `<button type="button" class="pds-math-key" onmousedown="event.preventDefault()" onclick="window.PH_PREP_DS_356._insSym('${inputId}', '${val.replace(/'/g, "\\'")}')">${esc(lbl)}</button>`).join('')}
    </div>`;
  }

  function insertSymInInput(inputId, sym) {
    const inp = document.getElementById(inputId);
    if (!inp || inp.disabled) return;
    const start = typeof inp.selectionStart === 'number' ? inp.selectionStart : inp.value.length;
    const end = typeof inp.selectionEnd === 'number' ? inp.selectionEnd : inp.value.length;
    let nextVal = inp.value;
    let nextPos = start;
    if (sym === '__BS__') {
      if (start !== end) {
        nextVal = inp.value.slice(0, start) + inp.value.slice(end);
        nextPos = start;
      } else if (start > 0) {
        nextVal = inp.value.slice(0, start - 1) + inp.value.slice(end);
        nextPos = start - 1;
      }
    } else {
      nextVal = inp.value.slice(0, start) + sym + inp.value.slice(end);
      nextPos = start + sym.length;
    }
    inp.value = nextVal;
    if (inputId === 'phPdsStepInp' || inputId === 'phPdsSoloInp') st.inpVal = nextVal;
    else if (inputId === 'phPdsRemedInp') st.remedVal = nextVal;
    else if (inputId === 'phPdsTacheInp') st.tcVal = nextVal;
    inp.focus();
    try { inp.setSelectionRange(nextPos, nextPos); } catch (e) {}
  }

  function renderCorrBlockHtml(inst) {
    if (!inst) return '';
    if (Array.isArray(inst.corrLines) && inst.corrLines.length) {
      return `
        <div class="seyes-example-box pds-corr-redigee" style="margin-top:10px;">
          <div class="seyes-title">Correction rédigée</div>
          ${inst.corrLines.map(line => `<div class="pds-corr-line">${line}</div>`).join('')}
        </div>`;
    }
    if (inst.finalExp) {
      return `
        <div class="seyes-example-box pds-corr-redigee" style="margin-top:10px;">
          <div class="seyes-title">Correction rédigée</div>
          <div class="pds-corr-line">${inst.finalExp}</div>
        </div>`;
    }
    return '';
  }

  function renderCourseSectionHtml(sec) {
    if (!sec) return '';
    return `
      <div class="pds-course-sec">
        <h4 style="margin:0 0 6px; font-size:0.99rem; color:#1e3a8a;">${esc(sec.title)}</h4>
        ${sec.domain ? `<div class="pds-domain-note">${sec.domain}</div>` : ''}
        ${sec.boxHtml ? `<div class="pds-retain-box"><strong style="color:#1e3a8a;">${esc(sec.boxTitle || 'À retenir')}</strong><div style="margin-top:4px;">${sec.boxHtml}</div></div>` : ''}
        ${sec.tableHtml ? `<div class="pds-course-tbl">${sec.tableHtml}</div>` : ''}
        ${Array.isArray(sec.seyesLines) && sec.seyesLines.length ? `
          <div class="seyes-example-box" style="margin-top:7px;">
            <div class="seyes-title">${esc(sec.seyesTitle || 'Exemples')}</div>
            ${sec.seyesLines.map(l => `<div>${l}</div>`).join('')}
          </div>` : ''}
        ${sec.counterEx ? `<div class="pds-counter-box"><strong>❌ Contre-exemple :</strong> ${sec.counterEx}</div>` : ''}
        ${Array.isArray(sec.remarques) && sec.remarques.length ? `
          <div class="pds-rem-box">
            <strong>📌 Remarques &amp; cas limites :</strong>
            <ul style="margin:4px 0 0 18px; padding:0;">${sec.remarques.map(r => `<li>${r}</li>`).join('')}</ul>
          </div>` : ''}
        ${sec.calcMethod ? `<div class="pds-calc-box"><strong>🧮 À la calculatrice :</strong> ${sec.calcMethod}</div>` : ''}
        ${sec.brevetModel ? `<div class="pds-brevet-box"><strong>✍️ Rédaction attendue au Brevet :</strong><div style="margin-top:3px;">${sec.brevetModel}</div></div>` : ''}
        ${sec.trap ? `<div class="pds-trap-box" style="margin-top:7px;"><strong style="color:#9a3412;">⚠️ Pour ne pas se tromper</strong><div style="margin-top:2px;">${sec.trap}</div></div>` : ''}
      </div>`;
  }

  function evalAnswerByKind(kind, userVal, expected, tol) {
    if (kind === 'select' || kind === 'choice') {
      const cleanChoice = (x) => String(x == null ? '' : x).replace(/<[^>]+>/g, '').trim().toLowerCase().replace(/−|–/g, '-').replace(/\s+/g, ' ');
      const ok = cleanChoice(userVal) === cleanChoice(expected);
      return { ok };
    }
    if (kind === 'list') return { ok: checkListMatch(userVal, expected) };
    if (kind === 'simp') return checkSimpMatch(userVal, expected);
    if (kind === 'expr') return checkExprMatch(userVal, expected);
    return { ok: checkValMatch(userVal, expected, tol || 0.08) };
  }

  function evalSingleDsItem(item, keyPrefix) {
    const k = item.kind || 'num';
    if (k === 'qr') {
      return checkValMatch(st.dsAnswers[`${keyPrefix}_q`], item.ansQ, 0.01) && checkValMatch(st.dsAnswers[`${keyPrefix}_r`], item.ansR, 0.01);
    }
    if (k === 'checks') {
      const picked = Array.isArray(st.dsAnswers[`${keyPrefix}_c`]) ? st.dsAnswers[`${keyPrefix}_c`].slice().sort() : [];
      const target = (item.ans || []).slice().sort();
      return picked.length === target.length && picked.every((v, i) => v === target[i]);
    }
    if (k === 'yn' || k === 'vf') {
      return String(st.dsAnswers[`${keyPrefix}_y`] || '').toLowerCase() === String(item.ans || '').toLowerCase();
    }
    if (k === 'choice' || k === 'select') {
      return String(st.dsAnswers[`${keyPrefix}_ch`] || '') === String(item.ans || '');
    }
    if (k === 'list') return checkListMatch(st.dsAnswers[`${keyPrefix}_l`], item.ans);
    if (k === 'simp') return checkSimpMatch(st.dsAnswers[`${keyPrefix}_s`], item.ans).ok;
    if (k === 'expr') return checkExprMatch(st.dsAnswers[`${keyPrefix}_e`], item.ans).ok;
    return checkValMatch(st.dsAnswers[`${keyPrefix}_n`], item.ans, item.tol || 0.12);
  }

  function renderDsControlHtml(item, keyPrefix) {
    const k = item.kind || 'num';
    if (k === 'qr') {
      return `<div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
        <label style="font-weight:800; font-size:0.83rem;">Quotient <input type="text" inputmode="decimal" class="auto-draft-input" style="width:86px;" value="${esc(st.dsAnswers[`${keyPrefix}_q`] || '')}" oninput="window.PH_PREP_DS_356._dsVal('${keyPrefix}_q', this.value)"></label>
        <label style="font-weight:800; font-size:0.83rem;">Reste <input type="text" inputmode="decimal" class="auto-draft-input" style="width:86px;" value="${esc(st.dsAnswers[`${keyPrefix}_r`] || '')}" oninput="window.PH_PREP_DS_356._dsVal('${keyPrefix}_r', this.value)"></label>
      </div>`;
    }
    if (k === 'checks') {
      const arr = Array.isArray(st.dsAnswers[`${keyPrefix}_c`]) ? st.dsAnswers[`${keyPrefix}_c`] : [];
      return `<div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${(item.choices || []).map(ch => `<label class="pds-chk-pill"><input type="checkbox" ${arr.includes(ch) ? 'checked' : ''} onchange="window.PH_PREP_DS_356._dsChk('${keyPrefix}_c', '${esc(ch).replace(/'/g, "\\'")}', this.checked)"> ${esc(ch)}</label>`).join('')}
      </div>`;
    }
    if (k === 'yn' || k === 'vf') {
      const cur = st.dsAnswers[`${keyPrefix}_y`] || '';
      const opts = k === 'vf' ? [['vrai', 'Vrai'], ['faux', 'Faux']] : [['oui', 'oui'], ['non', 'non']];
      return `<div style="display:flex; gap:10px;">
        ${opts.map(([val, lbl]) => `<label class="pds-chk-pill"><input type="radio" name="pds_${keyPrefix}" ${cur === val ? 'checked' : ''} onchange="window.PH_PREP_DS_356._dsVal('${keyPrefix}_y', '${val}')"> ${lbl}</label>`).join('')}
      </div>`;
    }
    if (k === 'select') {
      const cur = st.dsAnswers[`${keyPrefix}_ch`] || '';
      return `<select class="hub-select" style="max-width:260px;" onchange="window.PH_PREP_DS_356._dsVal('${keyPrefix}_ch', this.value)">
        <option value="">Choisir une réponse…</option>
        ${(item.choices || []).map(ch => `<option value="${esc(ch)}" ${cur === ch ? 'selected' : ''}>${esc(ch)}</option>`).join('')}
      </select>`;
    }
    if (k === 'choice') {
      const cur = st.dsAnswers[`${keyPrefix}_ch`] || '';
      return `<div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${(item.choices || []).map(ch => `<label class="pds-chk-pill"><input type="radio" name="pds_${keyPrefix}" ${cur === ch ? 'checked' : ''} onchange="window.PH_PREP_DS_356._dsVal('${keyPrefix}_ch', '${esc(ch).replace(/'/g, "\\'")}')"> ${ch}</label>`).join('')}
      </div>`;
    }
    if (k === 'list') {
      return `<input type="text" class="auto-draft-input" style="width:100%; max-width:340px;" placeholder="${esc(item.placeholder || 'Ex : 2 ; 3 ; 5 ; 7')}" value="${esc(st.dsAnswers[`${keyPrefix}_l`] || '')}" oninput="window.PH_PREP_DS_356._dsVal('${keyPrefix}_l', this.value)">`;
    }
    if (k === 'simp') {
      return `<input type="text" class="auto-draft-input" style="width:100%; max-width:280px;" placeholder="${esc(item.placeholder || 'Ex : 4 − 11 − 6 + 10')}" value="${esc(st.dsAnswers[`${keyPrefix}_s`] || '')}" oninput="window.PH_PREP_DS_356._dsVal('${keyPrefix}_s', this.value)">`;
    }
    if (k === 'expr') {
      return `<input type="text" class="auto-draft-input" style="width:100%; max-width:240px;" placeholder="${esc(item.placeholder || 'Ex : -8x + 12 ou 3x² + 2x')}" value="${esc(st.dsAnswers[`${keyPrefix}_e`] || '')}" oninput="window.PH_PREP_DS_356._dsVal('${keyPrefix}_e', this.value)">`;
    }
    return `<div style="display:flex; gap:8px; align-items:center;">
      <input type="text" inputmode="decimal" class="auto-draft-input" style="max-width:165px;" placeholder="${esc(item.placeholder || 'Nombre')}" value="${esc(st.dsAnswers[`${keyPrefix}_n`] || '')}" oninput="window.PH_PREP_DS_356._dsVal('${keyPrefix}_n', this.value)">
      ${item.unit ? `<strong>${esc(item.unit)}</strong>` : ''}
    </div>`;
  }


  function getTacheListForChapter(chId) {
    const m1 = window.PH_PREP_DS_TACHES || {};
    const m2 = window.PH_PREP_DS_TACHES_2 || {};
    const out = [];
    if (m1[chId]) out.push(m1[chId]);
    if (m2[chId]) out.push(m2[chId]);
    return out;
  }
  function getTacheForChapter(chId, lvl) {
    const list = getTacheListForChapter(chId);
    if (!list.length) return null;
    const i = lvl !== undefined ? lvl : (st.tcLevel || 0);
    return list[Math.max(0, Math.min(list.length - 1, i))] || list[0];
  }
  function getRemedForChapter(chId) {
    const map = window.PH_PREP_DS_REMED || {};
    const fn = map[chId];
    return typeof fn === 'function' ? fn() : null;
  }
  function checkRemed() {
    const rm = st.remedItem;
    if (!rm || st.remedChecked) return;
    let userVal = '';
    if (rm.kind === 'select') {
      const sel = document.getElementById('phPdsRemedSel');
      userVal = sel ? sel.value : st.remedSel;
      st.remedSel = userVal;
    } else {
      const inp = document.getElementById('phPdsRemedInp');
      userVal = inp ? inp.value.trim() : st.remedVal;
      st.remedVal = userVal;
    }
    if (!userVal) return;
    st.remedChecked = true;
    st.remedOk = evalAnswerByKind(rm.kind || 'num', userVal, rm.ans, 0.08).ok;
    beep(st.remedOk ? 900 : 240, 0.13);
    if (st.remedOk) {
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_prepare_ds_repair', 15, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('PREPARE_DS_REPAIR', st.chId.toUpperCase(), 1, 1, 100);
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    }
    render();
  }

  // Génère un coup de pouce méthodologique ciblé (sans donner la réponse) pour le Mode D.S. Adapté
  function getAdaptedHintForExo(ex, bp) {
    if (ex && ex.hint) return ex.hint;
    const t = String((ex && ex.title) || '').toLowerCase();
    if (/division.*euclid|quotient.*reste/.test(t)) return 'Pose la division euclidienne a = b × q + r et vérifie que le reste r est bien plus petit que le diviseur b.';
    if (/crit[èe]re|divisib/.test(t)) return 'Par 2, 5, 10 : regarde le chiffre des unités. Par 3 et 9 : fais la somme des chiffres.';
    if (/m[ée]thode du u|d[ée]comp|premier/.test(t)) return 'Pour la méthode du U, teste 1, 2, 3, 4… jusqu’au croisement. Un nombre premier a exactement 2 diviseurs (1 n’est pas premier !).';
    if (/partage|pgcd|bo[îi]te|engrenage|ppcm|bus/.test(t)) return 'Lots identiques max → PGCD. Retour simultané / engrenages → PPCM (÷ dents pour les tours). Boîtes à remplir : ajoute +1 s’il y a un reste !';
    if (/hypot[ée]nuse/.test(t) && /pythagore|carr|racine|rampe/.test(String(bp.retenir || '').toLowerCase())) return 'Tu cherches le plus grand côté : ADDITIONNE les deux carrés puis prends √ à la fin !';
    if (/c[ôo]t[ée].*droit|angle droit/.test(t)) return 'Tu cherches un côté de l’angle droit : SOUSTRAIS (hypoténuse² − autre côté²), puis prends √ !';
    if (/r[ée]ciproque|contrapos/.test(t)) return 'Calcule SÉPARÉMENT (D’une part / D’autre part) : ne jamais écrire l’égalité dès la 1ʳᵉ ligne !';
    if (/addition|soustraction|somme/.test(t) && /fraction|d[ée]nominateur/.test(String(bp.retenir || '').toLowerCase())) return 'Mets TOUJOURS au même dénominateur avant d’additionner ou soustraire uniquement les numérateurs.';
    if (/division/.test(t) && /inverse/.test(String(bp.retenir || '').toLowerCase())) return 'Diviser par une fraction, c’est multiplier par son INVERSE (retourne uniquement la 2ᵉ fraction).';
    if (/priorit/.test(t)) return 'Ordre obligatoire : 1) Parenthèses / crochets intérieurs → 2) Carrés → 3) × et ÷ → 4) + et −.';
    if (/substit/.test(t)) return 'Remplace x par sa valeur en réintroduisant le signe × et en mettant des parenthèses autour d’un nombre négatif.';
    if (/r[ée]duire/.test(t)) return 'Regroupe ensemble uniquement les termes de même famille (x², x, nombres) ; rappelle-toi que x × x = x² !';
    if (/d[ée]velopper|parenth[èe]se/.test(t)) return 'Distribue le facteur sur les DEUX termes : k(a + b) = ka + kb. Un signe − devant (...) inverse tous les signes.';
    if (/[ée]quation|mise en/.test(t)) return 'Fais la même opération dans les deux membres pour isoler x, puis vérifie ta solution en remplaçant x !';
    if (/puissance|10ⁿ|scientifique|pr[ée]fixe/.test(t)) return '× → additionne exposants • ÷ → soustrais exposants (attention au double moins !) • Scientifique : 1 ≤ a < 10.';
    if (/embo[îi]t|papillon|rapport|ombre/.test(t)) return 'Pars du sommet commun A : AM/AB = AN/AC = MN/BC (pense à calculer AB = AM + MB si besoin !).';
    if (/adjacent|hypot[ée]nuse|arccos|angle|cah/.test(t) && /cosinus/.test(String(bp.retenir || '').toLowerCase())) return 'Mode DEGRÉS (D) ! CAH : Adj = Hyp × cos(α) • Hyp = Adj ÷ cos(α) • Angle = arccos(Adj ÷ Hyp).';
    if (/moyenne|m[ée]diane|[ée]tendue|fr[ée]quence|circulaire/.test(t)) return 'Médiane : range d’abord dans l’ordre croissant ! Étendue = Max − Min. Angle = (eff ÷ total) × 360°.';
    if (/urne|contraire|cartes|jetons|d[ée]|pi[èe]ce/.test(t)) return 'p(A) = favorables ÷ total (toujours entre 0 et 1). Contraire : p(non A) = 1 − p(A). 2 dés → 36 couples.';
    if (/pyramide|c[ôo]ne|conversion|k³|t[ée]tra[èe]dre/.test(t)) return 'Solide pointu : n’oublie pas ÷ 3 ! Si on donne le diamètre, R = D ÷ 2. 1 dm³ = 1 L • Volumes × k³.';
    if (/translation|rotation|rosace|conservation|rep[èe]re/.test(t)) return 'Translation : (x + Δx ; y + Δy). Rosace à n branches : 360° ÷ n. Les isométries conservent longueurs, angles et aires.';
    if (/dur[ée]e|vitesse|m\/s|d[ée]bit|[ée]nergie/.test(t)) return 'Base 60 : min → h (÷ 60) • v = d ÷ t • m/s → km/h (× 3,6) et km/h → m/s (÷ 3,6).';
    if (/milieu|rayon|m[ée]diane|cocyclique|cercle/.test(t)) return 'Droite des milieux : IJ = BC ÷ 2. Triangle rectangle : centre = milieu hypoténuse, R = OA = OB = OC = BC ÷ 2.';
    if (/variable|script|boucle|tortue|condition|scratch/.test(t)) return '« mettre à » remplace • « ajouter à » additionne • Polygone régulier à n côtés : tourner de 360° ÷ n !';
    if (/comparaison|multiplicatif|barre|[ée]cart/.test(t)) return 'Comparaison : retire l’écart puis ÷ 2. « k fois plus » : total → ÷ (k + 1) ; écart « de plus » → ÷ (k − 1).';
    return 'Relis la boîte à outils en haut de la feuille, rédige les étapes au brouillon puis vérifie la cohérence de ton unité.';
  }

  function printTacheA4() {
    const tc = getTacheForChapter(st.chId);
    if (!tc) return;
    const chObj = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS.find(c => c.id === st.chId) : null;
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    const today = new Date().toLocaleDateString('fr-FR');
    const css = `@page{size:A4 portrait;margin:12mm;}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;margin:0;font-size:10pt;line-height:1.5;}.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #6d28d9;padding-bottom:7px;margin-bottom:11px;}.doc{border:1.4px solid #cbd5e1;border-radius:10px;padding:10px 12px;margin:10px 0;background:#ffffff;}table{width:100%;border-collapse:collapse;font-size:9.2pt;}th,td{border:1px solid #94a3b8;padding:5px 7px;text-align:center;}th{background:#eef2ff;color:#1e1b4b;font-weight:900;}.qbox{border:1.8px solid #6d28d9;border-left:5px solid #6d28d9;border-radius:10px;padding:10px 13px;background:#f5f3ff;font-weight:800;margin:10px 0;}.hints{border:1.5px dashed #d97706;border-radius:10px;padding:9px 12px;background:#fffbeb;margin-top:12px;font-size:9pt;}.zone{border:1.4px dashed #94a3b8;border-radius:10px;min-height:86mm;margin-top:12px;padding:10px;color:#64748b;font-size:8.6pt;}@media print{.no-print{display:none!important;}}`;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Tâche complexe — ${esc(tc.title)}</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a;color:#fff;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>🧠 Tâche complexe — ${esc(chObj ? chObj.tag + ' : ' + chObj.title : st.chId)}</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:900;cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>
      <div class="hdr">
        <div>
          <div style="font-size:8pt;font-weight:900;color:#6d28d9;text-transform:uppercase;">Collège Paul Hermann • Tâche complexe 4<sup>e</sup> (${esc(tc.skills)})</div>
          <h1 style="margin:2px 0;font-size:14pt;">${esc(tc.title)}</h1>
          <div style="font-size:8.4pt;color:#475569;font-weight:700;">${esc(chObj ? chObj.tag + ' — ' + chObj.title : '')} • ${today}</div>
        </div>
        <img src="${logoUrl}" alt="CPH" style="height:12mm;border-radius:4px;">
      </div>
      <p style="margin:0 0 8px;">${tc.intro}</p>
      <div class="doc">${tc.docHtml || ''}</div>
      <div class="qbox">🎯 Question : ${tc.question}</div>
      <div class="zone">✏️ Rédige ta démarche complète ci-dessous (toute trace de recherche, même incomplète, est valorisée) :</div>
      ${st.tcPrintHints && Array.isArray(tc.hints) ? `<div class="hints"><strong style="color:#b45309;">💡 Coups de pouce (à découper ou plier) :</strong>${tc.hints.map((h, i) => `<div style="margin-top:4px;"><strong>Coup de pouce ${i + 1} :</strong> ${esc(h)}</div>`).join('')}</div>` : ''}
    </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=820');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); w.focus(); }
  }

  function verifyTache() {
    const tc = getTacheForChapter(st.chId);
    if (!tc) return;
    const inp = document.getElementById('phPdsTacheInp');
    const userVal = inp ? inp.value.trim() : st.tcVal;
    st.tcVal = userVal;
    if (!userVal) return;

    const ok = checkValMatch(userVal, tc.ans, tc.tol || 0.1);
    st.tcChecked = true;
    st.tcOk = ok;
    const xp = st.tcHintsShown === 0 ? 40 : (st.tcHintsShown === 1 ? 30 : 20);
    if (ok) {
      st.tcFb = st.tcHintsShown === 0
        ? `🏆 Excellent ! Tâche complexe résolue en totale autonomie (0 coup de pouce • +${xp} XP) !`
        : `✅ C’est juste ! Résolue avec ${st.tcHintsShown} coup${st.tcHintsShown > 1 ? 's' : ''} de pouce (+${xp} XP).`;
      beep(920, 0.16);
      announce('Tâche complexe réussie !');
      const store = loadStore();
      if (!store[st.chId]) store[st.chId] = { parts: {}, dsNote: null };
      if (st.tcLevel === 1) {
        store[st.chId].tc2Done = true;
        store[st.chId].tc2Hints = (store[st.chId].tc2Hints !== undefined && store[st.chId].tc2Hints !== null)
          ? Math.min(Number(store[st.chId].tc2Hints), st.tcHintsShown)
          : st.tcHintsShown;
      } else {
        store[st.chId].tcDone = true;
        store[st.chId].tcHints = (store[st.chId].tcHints !== undefined && store[st.chId].tcHints !== null)
          ? Math.min(Number(store[st.chId].tcHints), st.tcHintsShown)
          : st.tcHintsShown;
      }
      saveStore(store);
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(2);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_tache_complexe', xp, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('TACHE_COMPLEXE', st.chId.toUpperCase(), 1, 1, 100);
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      const trap = findTrapMessage(userVal, tc.traps, 'num');
      st.tcFb = `❌ Ce n’est pas encore juste.${trap ? '<br>' + trap : ' Vérifie tes étapes (ou débloque un coup de pouce) puis réessaie !'}`;
      beep(220, 0.14);
      announce('Ce n’est pas encore juste.');
    }
    render();
  }

  function printDsPaperA4() {
    const bp = getChapterData(st.chId);
    const chObj = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS.find(c => c.id === st.chId) : null;
    const ds = bp.ds[st.dsSub] || bp.ds.A;
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    const today = new Date().toLocaleDateString('fr-FR');
    const isAd = !!st.dsAdapted;
    const css = `@page{size:A4 portrait;margin:10mm;}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;margin:0;font-size:${isAd ? '10.3pt' : '9.3pt'};line-height:${isAd ? '1.58' : '1.42'};}.ad-box{border:1.6px solid #0284c7;border-left:5px solid #0284c7;background:#f0f9ff;border-radius:8px;padding:7px 10px;margin:0 0 9px;font-size:9pt;}.ad-hint{margin-top:5px;padding:4px 8px;background:#fffbeb;border-left:3.5px solid #d97706;border-radius:0 6px 6px 0;font-size:8.6pt;color:#78350f;}.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1e3a8a;padding-bottom:6px;margin-bottom:9px;}.exo{border:1.2px solid #cbd5e1;border-left:4.5px solid #1e3a8a;border-radius:8px;padding:7px 11px;margin-bottom:8px;background:#ffffff;page-break-inside:avoid;}.sub-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;margin-top:5px;}.defi{border:1.8px dashed #15803d;border-radius:9px;padding:8px 11px;background:#f0fdf4;margin-top:9px;page-break-inside:avoid;}.frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 2px;line-height:1.05;}.frac .num{border-bottom:1.1px solid #0f172a;padding:0 2px;}.frac .den{padding:0 2px;}@media print{.no-print{display:none!important;}}`;

    const exosHtml = ds.exos.map(ex => {
      if (ex.kind === 'multi' && Array.isArray(ex.items)) {
        const useGrid = ex.items.length >= 4 && ex.items.every(it => String(it.q || '').length < 62);
        return `<div class="exo">
          <div style="font-weight:900;color:#1e3a8a;margin-bottom:3px;">${esc(ex.title)}</div>
          ${ex.intro ? `<div style="margin-bottom:4px;">${ex.intro}</div>` : ''}
          <div class="${useGrid && !isAd ? 'sub-grid' : ''}">
            ${ex.items.map(it => `<div style="margin:${isAd ? '5px' : '2px'} 0;"><strong>${esc(it.lbl || '')}</strong> ${it.q}${it.kind === 'checks' ? ` &nbsp;<em>[${(it.choices || []).map(c => '☐ ' + c).join(' ')}]</em>` : ''}</div>`).join('')}
          </div>
          ${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> ${esc(getAdaptedHintForExo(ex, bp))}</div>` : ''}
        </div>`;
      }
      return `<div class="exo"><div style="font-weight:900;color:#1e3a8a;margin-bottom:3px;">${esc(ex.title)}</div><div>${ex.q}</div>${isAd ? `<div class="ad-hint"><strong>💡 Coup de pouce :</strong> ${esc(getAdaptedHintForExo(ex, bp))}</div>` : ''}</div>`;
    }).join('');

    const defiHtml = ds.defi ? `<div class="defi">
      <strong style="color:#15803d;">⭐ Défi (non noté) :</strong> <em>À faire seulement si tu as terminé et vérifié tout le reste.</em>
      ${Array.isArray(ds.defi.items)
        ? `${ds.defi.intro ? `<div style="margin:4px 0;">${ds.defi.intro}</div>` : ''}${ds.defi.items.map(it => `<div style="margin:3px 0;"><strong>${esc(it.lbl)}</strong> ${it.q}</div>`).join('')}`
        : `<div style="margin-top:4px;">${ds.defi.q}</div>`}
    </div>` : '';

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>D.S. Blanc Sujet ${st.dsSub} — ${esc(chObj ? chObj.title : st.chId)}</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a;color:#fff;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>🖨️ D.S. Blanc — ${esc(chObj ? chObj.tag + ' : ' + chObj.title : st.chId)} (Sujet ${st.dsSub})</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:900;cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>
      <div class="hdr">
        <div>
          <div style="font-size:7.8pt;font-weight:900;color:#1e3a8a;text-transform:uppercase;">Collège Paul Hermann • Je prépare mon D.S. de Mathématiques 4<sup>e</sup></div>
          <h1 style="margin:2px 0;font-size:13.5pt;color:#0f172a;">D.S. blanc — ${esc(chObj ? chObj.title : st.chId)} • Sujet ${st.dsSub}${isAd ? ' (Version Adaptée • Coup de pouce)' : ''}</h1>
          <div style="font-size:8.3pt;color:#475569;font-weight:700;">Durée conseillée : ${esc(ds.dur)} • ${esc(ds.calc)} • Noté sur 20 points • ${today}</div>
        </div>
        <img src="${logoUrl}" alt="CPH" style="height:12mm;border-radius:4px;">
      </div>
      <p style="font-size:8.7pt;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:6px 9px;margin:0 0 8px;">
        <strong>Consigne :</strong> Rédige toutes tes réponses et justifications sur une copie double. Quand tu as terminé, saisis uniquement tes résultats finaux sur le portail pour obtenir ta note provisoire /20 et la correction.
      </p>
      ${isAd ? `<div class="ad-box"><strong>🧰 Boîte à outils du chapitre :</strong> ${bp.retenir}<br><strong>⚠️ Pièges à éviter :</strong> ${bp.piege}</div>` : ''}${exosHtml}${defiHtml}
    </body></html>`;
    const w = window.open('', '_blank', 'width=920,height=820');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); w.focus(); }
  }

  function verifyDs() {
    const bp = getChapterData(st.chId);
    const ds = bp.ds[st.dsSub] || bp.ds.A;
    let totalPts = 0, earnedPts = 0;

    ds.exos.forEach((ex, idx) => {
      if (ex.kind === 'multi' && Array.isArray(ex.items)) {
        let exEarned = 0, exTot = 0;
        ex.items.forEach((it, si) => {
          const p = Number(it.pts) || 0;
          exTot += p; totalPts += p;
          const ok = evalSingleDsItem(it, `e${idx}_s${si}`);
          it._lastOk = ok;
          if (ok) { exEarned += p; earnedPts += p; }
        });
        ex._lastEarned = Math.round(exEarned * 100) / 100;
        ex._lastTot = Math.round(exTot * 100) / 100;
        ex._lastOk = exEarned >= exTot - 1e-6;
      } else {
        const p = Number(ex.pts) || 0;
        totalPts += p;
        const ok = evalSingleDsItem(ex, `e${idx}`);
        ex._lastOk = ok;
        if (ok) earnedPts += p;
      }
    });

    const note20 = Math.round((earnedPts / (totalPts || 20)) * 20 * 2) / 2;
    st.dsChecked = true;
    st.dsScore = note20;
    const store = loadStore();
    if (!store[st.chId]) store[st.chId] = { parts: {}, dsNote: null };
    store[st.chId].dsNote = note20;
    store[st.chId].dsSub = st.dsSub;
    saveStore(store);
    beep(note20 >= 12 ? 880 : 340, 0.16);
    announce(`Note provisoire au DS blanc : ${note20} sur 20`);
    try {
      if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(2);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_ds_blanc_hybride', Math.round(note20 * 2), Math.round((note20 / 20) * 100));
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('DS_BLANC_HYBRIDE', `${st.chId.toUpperCase()}_${st.dsSub}`, Math.round(note20), 20, Math.round((note20 / 20) * 100));
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
    render();
  }

  function formatSpecialReasonHint(res, kind) {
    if (!res || res.ok) return '';
    if (kind === 'simp' && res.reason === 'parens') return '⚠️ Supprime toutes les parenthèses avant de valider !';
    if (kind === 'expr' && res.reason === 'parens') return '⚠️ Développe pour supprimer les parenthèses avant de valider !';
    if (kind === 'expr' && res.reason === 'unreduced') return '⚠️ Ton expression est équivalente, mais pas encore réduite ! Regroupe les termes de même famille.';
    return '';
  }

  function validateStepOrSolo(choiceOverride) {
    const part = getActivePart();
    if (!part || !st.curInst) return;
    const inst = st.curInst;

    // 1. MODE « JE M'ENTRAÎNE AVEC DE L'AIDE » (guidage 2 essais + menu déroulant + Valider)
    if (st.posture === 'aide') {
      const step = inst.steps[st.stepIdx];
      if (!step) return;
      const k = step.kind || 'num';
      let userVal = choiceOverride !== undefined ? choiceOverride : '';
      if (k === 'select') {
        const sel = document.getElementById('phPdsStepSel');
        userVal = sel ? sel.value : st.selVal;
        st.selVal = userVal;
      } else if (k !== 'choice') {
        const inp = document.getElementById('phPdsStepInp');
        userVal = inp ? inp.value.trim() : '';
        st.inpVal = userVal;
      } else {
        st.pickedChoice = userVal;
      }
      if (!userVal) return;

      const evalRes = evalAnswerByKind(k, userVal, step.ans, step.tol);
      if (evalRes.ok) {
        beep(860, 0.11);
        const ansShown = step.displayAns || (k === 'choice' || k === 'select' ? step.ans : userVal);
        st.stepDoneLog.push({ idx: st.stepIdx + 1, q: step.q, ansTxt: ansShown, exp: step.exp, corrected: false });
        st.stepIdx++;
        st.stepTries = 0;
        st.inpVal = ''; st.selVal = ''; st.pickedChoice = null; st.checked = false; st.fbMsg = '';
        if (st.stepIdx >= inst.steps.length) {
          st.checked = true; st.isOk = true;
          st.fbMsg = '🎉 Bravo ! Toutes les étapes sont réussies. Lis la correction rédigée ci-dessous.';
          announce('Exercice guidé réussi !');
        }
      } else {
        beep(220, 0.13);
        st.stepTries++;
        const trap = formatSpecialReasonHint(evalRes, k) || findTrapMessage(userVal, step.traps, k);
        if (st.stepTries === 1) {
          st.isOk = false;
          st.fbMsg = `Ce n’est pas encore juste. Relis l’aide, puis fais un deuxième essai.${trap ? '<br>' + trap : ''}`;
          announce('Ce n’est pas encore juste, fais un deuxième essai.');
        } else {
          // 2e erreur : on affiche la correction de cette étape et on débloque l'étape suivante !
          const ansShown = step.displayAns || (Array.isArray(step.ans) ? (k === 'list' ? step.ans.join(' ; ') : step.ans[0]) : step.ans);
          st.stepDoneLog.push({ idx: st.stepIdx + 1, q: step.q, ansTxt: ansShown, exp: step.exp, corrected: true });
          st.stepIdx++;
          st.stepTries = 0;
          st.inpVal = ''; st.selVal = ''; st.pickedChoice = null; st.fbMsg = '';
          if (st.stepIdx >= inst.steps.length) {
            st.checked = true; st.isOk = false;
            st.fbMsg = 'Exercice terminé — relis bien la correction rédigée ci-dessous avant d’en tenter un nouveau.';
          }
        }
      }
      render();
      return;
    }

    // 2. MODE « JE M'ENTRAÎNE SEUL »
    if (st.checked) return;
    const fk = inst.finalKind || 'num';
    let userVal = choiceOverride !== undefined ? choiceOverride : '';
    if (fk === 'select') {
      const sel = document.getElementById('phPdsSoloSel');
      userVal = sel ? sel.value : st.selVal;
      st.selVal = userVal;
    } else if (fk !== 'choice') {
      const inp = document.getElementById('phPdsSoloInp');
      userVal = inp ? inp.value.trim() : '';
      st.inpVal = userVal;
    } else {
      st.pickedChoice = userVal;
    }
    if (!userVal) return;

    const evalRes = evalAnswerByKind(fk, userVal, inst.finalAns, inst.finalTol);
    st.checked = true;
    st.isOk = evalRes.ok;
    const trap = !st.isOk ? (formatSpecialReasonHint(evalRes, fk) || findTrapMessage(userVal, inst.finalTraps, fk)) : '';
    st.fbMsg = st.isOk
      ? `✅ C’est juste (+25 XP) !`
      : `❌ Ce n’est pas exact.${trap ? '<br>' + trap : ''} Regarde la correction rédigée ci-dessous.`;
    beep(st.isOk ? 880 : 220, 0.14);
    announce(st.isOk ? 'C’est juste !' : 'Incorrect, lis la correction rédigée.');
    if (st.isOk) {
      st.soloStreak = (st.soloStreak || 0) + 1;
    } else {
      st.soloStreak = 0;
      st.remedItem = getRemedForChapter(st.chId);
      st.remedVal = ''; st.remedSel = ''; st.remedChecked = false; st.remedOk = false;
    }
    recordPartAttempt(st.chId, part.id, st.isOk);
    render();
  }

  function stopPdsTts() {
    try { if (window.PH_TTS && typeof window.PH_TTS.stop === 'function') window.PH_TTS.stop(); } catch (e) {}
  }

  function closeModal() {
    stopPdsTts();
    const ov = document.getElementById('phPrepareDsOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openModal(chId, startTab) {
    const chs = getChapters();
    if (chId && chs.some(c => c.id === chId)) st.chId = chId;
    else if (!chs.some(c => c.id === st.chId)) {
      const curCh = (window.PH_ACCESS && window.PH_ACCESS.getCurrentChapter) ? window.PH_ACCESS.getCurrentChapter() : '';
      st.chId = (curCh && chs.some(c => c.id === curCh)) ? curCh : ((chs[0] && chs[0].id) || 'nombres-relatifs');
    }
    st.tab = startTab || 'sommaire';
    st.subIdx = 0;
    st.showCourseFold = false; st.showLegacyMethod = false;
    st.dsChecked = false; st.dsAnswers = {}; st.dsDefiChecked = false; st.dsDefiVals = {}; st.dsDefiResults = {}; st.soloStreak = 0; st.tcLevel = 0; st.tcHintsShown = 0; st.tcVal = ''; st.tcChecked = false; st.tcOk = false; st.tcFb = '';
    if (st.tab.startsWith('part_')) freshInstance();
    let ov = document.getElementById('phPrepareDsOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phPrepareDsOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Je prépare mon D.S.');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:515; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:10px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    render();
  }

  function countDsInputs(ds) {
    if (!ds || !Array.isArray(ds.exos)) return 0;
    return ds.exos.reduce((acc, ex) => acc + (ex.kind === 'multi' && Array.isArray(ex.items) ? ex.items.length : 1), 0);
  }

  function render() {
    const ov = document.getElementById('phPrepareDsOverlay');
    if (!ov) return;
    const chs = getChapters();
    const chObj = chs.find(c => c.id === st.chId) || chs[0] || { id: st.chId, tag: '4e', title: st.chId, methodSheetHtml: '' };
    const bp = getChapterData(chObj.id);
    const store = loadStore();
    const chStore = store[chObj.id] || { parts: {}, dsNote: null };
    const cloudConnected = !!(window.PH_CLOUD && typeof window.PH_CLOUD.getSession === 'function' && window.PH_CLOUD.getSession());
    const dsACount = countDsInputs(bp.ds && bp.ds.A);

    let bodyHtml = '';

    // --- 1. SOMMAIRE + MON TRAVAIL (SYNC SUPABASE) ---
    if (st.tab === 'sommaire') {
      const partStatuses = bp.parts.map((p, idx) => {
        const ps = (chStore.parts && chStore.parts[p.id]) || { done: 0, ok: 0 };
        return { idx, p, ps, ok: ps.ok >= 1 };
      });
      const partsValidated = partStatuses.filter(x => x.ok).length;
      const hasTc = getTacheListForChapter(chObj.id).length > 0;
      const tcValidated = !!(chStore.tcDone || chStore.tc2Done);
      const dsValidated = chStore.dsNote !== null && chStore.dsNote !== undefined && Number(chStore.dsNote) >= 12;
      const totalStepsGoal = bp.parts.length + (hasTc ? 1 : 0) + 1;
      const doneStepsGoal = partsValidated + (hasTc && tcValidated ? 1 : 0) + (dsValidated ? 1 : 0);
      const readyPct = Math.round((doneStepsGoal / (totalStepsGoal || 1)) * 100);
      const firstTodo = partStatuses.find(x => !x.ok);
      const nextStepTab = firstTodo ? `part_${firstTodo.idx}` : (hasTc && !tcValidated ? 'tache' : 'ds');
      const nextStepLabel = firstTodo
        ? `▶️ Prochaine étape : ${firstTodo.p.title}`
        : (hasTc && !tcValidated ? '▶️ Prochaine étape : 🧠 Tâche complexe' : (dsValidated ? '🏆 Chapitre prêt ! Refaire un D.S. blanc' : '▶️ Étape finale : 📝 Passer le D.S. blanc (/20)'));

      bodyHtml = `
        <div class="pds-ready-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div>
              <strong style="font-size:0.94rem; color:${readyPct >= 100 ? '#15803d' : '#1e1b4b'};">${readyPct >= 100 ? '🏆 Bravo ! Tu es 100 % prêt(e) pour le D.S. !' : `🎯 Objectif « Prêt pour le D.S. » : ${doneStepsGoal} / ${totalStepsGoal} étapes (${readyPct} %)`}</strong>
              <div style="font-size:0.78rem; color:var(--text-muted,#475569); margin-top:2px;">Valide au moins 1 exercice <strong>Seul</strong> dans chaque partie${hasTc ? ', 1 Tâche complexe' : ''} puis réussis le <strong>D.S. blanc</strong> (≥ 12/20).</div>
            </div>
            <button type="button" class="btn ${readyPct >= 100 ? 'btn-success' : 'btn-primary'}" style="font-weight:900; padding:7px 14px; font-size:0.82rem;" onclick="window.PH_PREP_DS_356._tab('${nextStepTab}')">${esc(nextStepLabel)}</button>
          </div>
          <div class="pds-ready-bar"><div class="pds-ready-fill" style="width:${readyPct}%;"></div></div>
        </div>
        <div class="pds-retain-box">
          <strong style="color:#1e3a8a;">À retenir</strong>
          <div style="margin-top:4px;">${bp.retenir}</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${bp.parts.map((p, idx) => {
            const ps = (chStore.parts && chStore.parts[p.id]) || { done: 0, ok: 0 };
            const status = ps.done === 0 ? 'pas commencé' : (ps.ok >= 3 ? `✅ ${ps.ok}/${ps.done} sans erreur` : `🔥 ${ps.done} fait(s) • ${ps.ok} juste(s)`);
            const subBadges = Array.isArray(p.subSkills) && p.subSkills.length
              ? `<div style="display:flex; gap:5px; flex-wrap:wrap; margin:4px 0 6px;">${p.subSkills.map(ss => `<span class="pds-sub-chip">${esc(ss.label)}</span>`).join('')}</div>`
              : '';
            return `<div class="pds-sum-card">
              <strong style="font-size:1rem; color:#15803d;">${esc(p.title)}</strong>
              <div style="font-size:0.85rem; color:var(--text-muted,#334155); margin:3px 0 4px;">${esc(p.desc)}</div>
              ${subBadges}
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <span style="font-size:0.78rem; font-weight:700; color:#64748b;">${status}</span>
                <button type="button" class="btn btn-primary" style="padding:5px 14px; font-weight:800;" onclick="window.PH_PREP_DS_356._tab('part_${idx}')">Commencer</button>
              </div>
            </div>`;
          }).join('')}
          ${getTacheListForChapter(chObj.id).length ? `<div class="pds-sum-card" style="border-left-color:#6d28d9;">
            <strong style="font-size:1rem; color:#6d28d9;">🧠 Tâches complexes (${getTacheListForChapter(chObj.id).length} niveaux : Classique &amp; Brevet)</strong>
            <div style="font-size:0.85rem; color:var(--text-muted,#334155); margin:3px 0 6px;">Problèmes ouverts à prise d’initiative avec document support et 3 coups de pouce progressifs (+40 XP chacun).</div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <span style="font-size:0.78rem; font-weight:700; color:#64748b;">${((chStore.tcDone ? 1 : 0) + (chStore.tc2Done ? 1 : 0))}/${getTacheListForChapter(chObj.id).length} réussie(s)</span>
              <button type="button" class="btn btn-primary" style="background:#6d28d9; border-color:#6d28d9; padding:5px 14px; font-weight:800;" onclick="window.PH_PREP_DS_356._tab('tache')">Relever les défis</button>
            </div>
          </div>` : ''}
          <div class="pds-sum-card" style="border-left-color:#1e3a8a;">
            <strong style="font-size:1rem; color:#1e3a8a;">📝 D.S. blanc (Sujet A / Sujet B • ${dsACount} questions • /20 pts)</strong>
            <div style="font-size:0.85rem; color:var(--text-muted,#334155); margin:3px 0 6px;">Deux sujets complets différents : rédige sur une feuille, puis vérifie tes résultats et lis la correction rédigée.</div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <span style="font-size:0.78rem; font-weight:700; color:#64748b;">${chStore.dsNote !== null && chStore.dsNote !== undefined ? `Dernière note : ${String(chStore.dsNote).replace('.', ',')} / 20` : 'pas encore vérifié'}</span>
              <button type="button" class="btn btn-primary" style="padding:5px 14px; font-weight:800;" onclick="window.PH_PREP_DS_356._tab('ds')">Ouvrir le D.S. blanc</button>
            </div>
          </div>
        </div>

        <div class="pds-work-box">
          <strong style="font-size:1rem; color:#15803d;">📊 Mon travail</strong>
          <div style="font-size:0.82rem; color:var(--text-muted,#475569); margin:3px 0 8px;">Ce que j’ai fait dans « Je m’entraîne seul », partie par partie, et ma dernière note provisoire au D.S. blanc.</div>
          <table class="pds-work-table">
            <thead><tr><th>Partie</th><th>Exercices faits seul</th><th>Sans erreur</th></tr></thead>
            <tbody>
              ${bp.parts.map(p => {
                const ps = (chStore.parts && chStore.parts[p.id]) || { done: 0, ok: 0 };
                return `<tr><td>${esc(p.title)}</td><td>${ps.done || '—'}</td><td>${ps.done ? ps.ok : '—'}</td></tr>`;
              }).join('')}
            </tbody>
          </table>
          <div style="font-size:0.84rem; margin-top:8px; font-weight:700;">
            Tâches complexes du chapitre : <strong>${((chStore.tcDone ? 1 : 0) + (chStore.tc2Done ? 1 : 0))} / ${getTacheListForChapter(chObj.id).length || 1} réussie(s)</strong>
          </div>
          <div style="font-size:0.84rem; margin-top:4px; font-weight:700;">
            Dernière note provisoire au D.S. blanc : <strong>${chStore.dsNote !== null && chStore.dsNote !== undefined ? `${String(chStore.dsNote).replace('.', ',')} / 20 (Sujet ${chStore.dsSub || 'A'})` : 'pas encore de D.S. vérifié.'}</strong>
          </div>
          <div style="margin-top:8px; padding-top:7px; border-top:1px dashed #cbd5e1; font-size:0.78rem; font-weight:800; color:${cloudConnected ? '#15803d' : '#475569'};">
            ${cloudConnected ? '☁️ Suivi synchronisé automatiquement avec ton professeur (Cloud Supabase actif).' : '💾 Progression enregistrée sur cet appareil (connecte ton code élève pour synchroniser avec ton professeur).'}
          </div>
        </div>`;
    }

    // --- 2. COURS COMPLET STYLE CAHIER SEYÈS ---
    else if (st.tab === 'cours') {
      const secs = Array.isArray(bp.coursSections) ? bp.coursSections : [];
      bodyHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h3 class="pds-cahier-h3" style="margin:0;">Cours • ${esc(chObj.title)}</h3>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            ${(window.PH_CAPSULES_445 && window.PH_CAPSULES_445.hasChapter(chObj.id)) ? `<button type="button" class="btn btn-primary" style="background:#7c3aed; border-color:#7c3aed; padding:5px 12px; font-size:0.79rem; font-weight:900;" onclick="window.PH_CAPSULES_445.open('${chObj.id}', 'cours')">🎬 Vidéo du cours (${window.PH_CAPSULES_445.countForChapter(chObj.id)} tutos)</button>` : ''}
            <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter le cours" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#phPdsCoursSpeak', this)">🔊 Écouter le cours</button>
          </div>
        </div>
        ${secs.length
          ? `<div id="phPdsCoursSpeak" style="display:flex; flex-direction:column; gap:14px;">${secs.map(renderCourseSectionHtml).join('')}</div>`
          : `<div class="pds-retain-box"><strong style="color:#1e3a8a;">À retenir</strong><div style="margin-top:4px;">${bp.retenir}</div></div>`}
        <button type="button" class="pds-fold-btn" onclick="window.PH_PREP_DS_356._toggleLegacy()">${st.showLegacyMethod ? '▼' : '▶'} Voir aussi la Fiche Méthode illustrée complète du chapitre</button>
        ${st.showLegacyMethod || !secs.length ? `<div class="cahier-method-wrap">${chObj.methodSheetHtml || ''}</div>` : ''}`;
    }

    // --- 3. PARTIE (SOUS-COMPÉTENCES + 3 POSTURES EXPLICITES) ---
    else if (st.tab.startsWith('part_')) {
      const part = getActivePart();
      const sub = getActiveSubSkill(part);
      if (!st.curInst) freshInstance();
      const inst = st.curInst;
      const linkedIdx = (sub && sub.courseIdx !== undefined) ? sub.courseIdx : (part.courseIdx || 0);
      const linkedSec = (Array.isArray(bp.coursSections) && bp.coursSections[linkedIdx]) || null;
      const activeRetenir = (sub && sub.retenir) || part.retenir;

      let workArea = '';
      if (st.posture === 'exemple') {
        const steps = inst.steps || [];
        const allRevealed = st.exRevealN >= steps.length;
        workArea = `
          <div class="pds-exo-card" style="border-left-color:#15803d;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
              <span style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">👀 Exemple guidé étape par étape</span>
              <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
                <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#phPdsExoSpeak', this)">🔊 Écouter</button>
                <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Autre exemple</button>
              </div>
            </div>
            <div id="phPdsExoSpeak" style="font-weight:800; font-size:0.98rem; margin-bottom:8px; line-height:1.45;">${inst.enonce}</div>
            ${inst.svg ? `<div style="text-align:center; margin:6px 0;">${inst.svg}</div>` : ''}
            ${steps.slice(0, st.exRevealN).map((sp, i) => {
              const rawAns = sp.displayAns || (Array.isArray(sp.ans) ? (sp.kind === 'list' ? sp.ans.join(' ; ') : sp.ans[0]) : sp.ans);
              const ansLabel = (!sp.displayAns && /^-?\d+(?:\.\d+)?$/.test(String(rawAns || '').trim()))
                ? String(rawAns).trim().replace('-', '−').replace('.', ',')
                : rawAns;
              return `<div class="pds-ex-step">
                <div style="font-size:0.71rem; font-weight:900; color:#15803d; text-transform:uppercase;">ÉTAPE ${i + 1} SUR ${steps.length}</div>
                <div style="font-weight:700; margin-top:2px;">${sp.q}</div>
                <div style="margin-top:4px; font-size:0.98rem; color:#1e3a8a; font-weight:900;">${esc(String(ansLabel || ''))}${sp.unit ? ' ' + esc(sp.unit) : ''}</div>
                <div class="pds-ex-justif">${sp.exp}</div>
              </div>`;
            }).join('')}
            ${allRevealed ? renderCorrBlockHtml(inst) : ''}
            <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
              ${!allRevealed
                ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356._nextExStep()">Étape suivante</button>`
                : `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PREP_DS_356._posture('aide')">🤝 Passer à « Je m’entraîne avec de l’aide » →</button>
                   <button type="button" class="btn btn-secondary" onclick="window.PH_PREP_DS_356.newEx()">🎲 Nouvel exemple</button>`}
            </div>
          </div>`;
      } else if (st.posture === 'aide') {
        const steps = inst.steps || [];
        const curStep = steps[st.stepIdx];
        const sk = curStep ? (curStep.kind || 'num') : 'num';
        workArea = `
          <div class="pds-exo-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <span style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">🤝 Je m’entraîne avec de l’aide</span>
              <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
                <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#phPdsExoSpeak', this)">🔊 Écouter</button>
                <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.74rem;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Autre exercice</button>
              </div>
            </div>
            <div id="phPdsExoSpeak" style="font-size:0.98rem; font-weight:800; margin:6px 0 8px;">${inst.enonce}</div>
            ${inst.svg ? `<div style="text-align:center; margin:6px 0;">${inst.svg}</div>` : ''}

            ${st.stepDoneLog.map((lg) => `
              <div class="pds-ex-step" style="border-left-color:${lg.corrected ? '#ea580c' : '#16a34a'}; background:${lg.corrected ? '#fff7ed' : '#f0fdf4'};">
                <div style="font-size:0.7rem; font-weight:900; color:${lg.corrected ? '#9a3412' : '#15803d'}; text-transform:uppercase;">ÉTAPE ${lg.idx} SUR ${steps.length}</div>
                <div style="font-size:0.86rem; font-weight:700; margin-top:2px;">${lg.q}</div>
                <div style="font-size:0.92rem; font-weight:900; color:#1e3a8a; margin-top:2px;">${esc(String(lg.ansTxt || ''))}</div>
                <div style="font-size:0.84rem; font-weight:700; color:${lg.corrected ? '#9a3412' : '#14532d'}; margin-top:3px;">${lg.corrected ? 'Correction : ' : 'C’est juste. '}${lg.exp}</div>
              </div>`).join('')}

            ${curStep ? `
              <div class="pds-step-active">
                <div style="font-size:0.72rem; font-weight:900; color:#1e3a8a; text-transform:uppercase;">ÉTAPE ${st.stepIdx + 1} SUR ${steps.length}</div>
                <div style="font-size:0.94rem; font-weight:800; margin:4px 0 7px;">${curStep.q}</div>
                <div class="pds-inline-aide"><strong>Aide :</strong> ${esc(curStep.aide)}</div>
                ${sk === 'select' ? `
                  <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:9px;">
                    <select id="phPdsStepSel" class="hub-select" aria-label="Choisir une réponse étape ${st.stepIdx + 1}" style="min-width:210px;" onchange="window.PH_PREP_DS_356._setSel(this.value)">
                      <option value="">Choisir une réponse</option>
                      ${(curStep.choices || []).map(ch => `<option value="${esc(ch)}" ${st.selVal === ch ? 'selected' : ''}>${esc(ch)}</option>`).join('')}
                    </select>
                    <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.checkStep()">Valider</button>
                  </div>` : (sk === 'choice' ? `
                  <div class="d325-opts" style="margin-top:9px;">
                    ${(curStep.choices || []).map((ch, ci) => `<button type="button" class="d325-opt" onclick="window.PH_PREP_DS_356.pickChoice(${ci})">${ch}</button>`).join('')}
                  </div>` : `
                  <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:9px;">
                    <input type="text" id="phPdsStepInp" ${sk === 'num' ? 'inputmode="decimal"' : ''} class="auto-draft-input" aria-label="Réponse étape ${st.stepIdx + 1}" style="${sk === 'list' || sk === 'simp' || sk === 'expr' ? 'width:100%; max-width:300px;' : 'max-width:190px;'}" placeholder="${esc(curStep.placeholder || (sk === 'simp' ? 'Ex : 4 − 11 − 6 + 10' : (sk === 'expr' ? 'Ex : -8x + 12' : (sk === 'list' ? 'Ex : 1 ; 2 ; 3 ; 6' : 'Nombre'))))}" value="${esc(st.inpVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PREP_DS_356.checkStep(); }">
                    ${curStep.unit ? `<strong>${esc(curStep.unit)}</strong>` : ''}
                    <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.checkStep()">Valider</button>
                  </div>${renderMathKeypadBarHtml('phPdsStepInp', sk)}`)}
              </div>` : `
              ${renderCorrBlockHtml(inst)}
              <div style="text-align:center; margin-top:10px; display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Nouvel exercice guidé</button>
                <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PREP_DS_356._posture('seul')">🎯 Passer à « Je m’entraîne seul » →</button>
              </div>`}

            ${st.fbMsg ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" style="margin-top:9px;" role="status" aria-live="polite">${st.fbMsg}</div>` : ''}
          </div>`;
      } else {
        // MODE « JE M'ENTRAÎNE SEUL » — Consigne cahier + réponse directe + Correction rédigée
        const fk = inst.finalKind || 'num';
        workArea = `
          <div class="pds-exo-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <span style="font-size:0.74rem; font-weight:900; color:#1e3a8a; text-transform:uppercase;">🎯 Je m’entraîne seul (+25 XP)${st.soloStreak >= 2 ? ` &nbsp;<span class="auto-streak-pill">🔥 ${st.soloStreak} d’affilée !</span>` : ''}</span>
              <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
                <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#phPdsExoSpeak', this)">🔊 Écouter</button>
                <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.74rem;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Autre exercice</button>
              </div>
            </div>
            <div class="pds-paper-note">✏️ Écris les étapes du calcul sur ton cahier, puis saisis seulement ta réponse.</div>
            <div id="phPdsExoSpeak" style="font-size:0.99rem; font-weight:800; margin:6px 0 6px;">${inst.enonce}</div>
            ${inst.svg ? `<div style="text-align:center; margin:6px 0;">${inst.svg}</div>` : ''}
            <div style="font-size:0.92rem; font-weight:700; margin:6px 0 8px;">${inst.finalQ}</div>
            ${fk === 'select' ? `
              <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                <select id="phPdsSoloSel" class="hub-select" aria-label="Choisir ta réponse" style="min-width:210px;" ${st.checked ? 'disabled' : ''} onchange="window.PH_PREP_DS_356._setSel(this.value)">
                  <option value="">Choisir une réponse</option>
                  ${(inst.finalChoices || []).map(ch => `<option value="${esc(ch)}" ${st.selVal === ch ? 'selected' : ''}>${esc(ch)}</option>`).join('')}
                </select>
                ${!st.checked ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.checkStep()">Valider</button>` : ''}
              </div>` : (fk === 'choice' ? `
              <div class="d325-opts">
                ${(inst.finalChoices || []).map((ch, ci) => {
                  const isRightOpt = normVal(ch) === normVal(inst.finalAns) || String(ch) === String(inst.finalAns);
                  const cls = st.checked ? (isRightOpt ? 'is-ok' : (st.pickedChoice === ch ? 'is-ko' : '')) : '';
                  return `<button type="button" class="d325-opt ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_PREP_DS_356.pickChoice(${ci})">${ch}</button>`;
                }).join('')}
              </div>` : `
              <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                <input type="text" id="phPdsSoloInp" ${fk === 'num' ? 'inputmode="decimal"' : ''} class="auto-draft-input" aria-label="Ta réponse finale" style="${fk === 'list' || fk === 'simp' || fk === 'expr' ? 'width:100%; max-width:300px;' : 'max-width:190px;'}" ${st.checked ? 'disabled' : ''} placeholder="${esc(inst.finalPlaceholder || (fk === 'expr' ? 'Ex : -8x + 12 ou 3x² + 2x' : (fk === 'simp' ? 'Ex : 4 − 11 − 6 + 10' : (fk === 'list' ? 'Ex : 1 ; 2 ; 3 ; 6' : 'Nombre'))))}" value="${esc(st.inpVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PREP_DS_356.checkStep(); }">
                ${inst.finalUnit ? `<strong>${esc(inst.finalUnit)}</strong>` : ''}
                ${!st.checked ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.checkStep()">Valider</button>` : ''}
              </div>${!st.checked ? renderMathKeypadBarHtml('phPdsSoloInp', fk) : ''}`)}
            ${st.fbMsg ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" style="margin-top:9px;" role="status" aria-live="polite">${st.fbMsg}</div>` : ''}
            ${st.checked ? `${renderCorrBlockHtml(inst)}
              ${!st.isOk && st.remedItem ? `
                <div class="pds-remed-box">
                  <div style="font-size:0.74rem; font-weight:900; color:#b45309; text-transform:uppercase;">🛠️ Micro-question de réparation (+15 XP) • ${esc(st.remedItem.tag)}</div>
                  <div style="font-size:0.9rem; font-weight:800; margin:5px 0 8px;">${st.remedItem.q}</div>
                  ${st.remedItem.kind === 'select' ? `
                    <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                      <select id="phPdsRemedSel" class="hub-select" style="min-width:210px;" ${st.remedChecked ? 'disabled' : ''} onchange="window.PH_PREP_DS_356._setRemedSel(this.value)">
                        <option value="">Choisir une réponse</option>
                        ${(st.remedItem.choices || []).map(ch => `<option value="${esc(ch)}" ${st.remedSel === ch ? 'selected' : ''}>${esc(ch)}</option>`).join('')}
                      </select>
                      ${!st.remedChecked ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.checkRemed()">Réparer</button>` : ''}
                    </div>` : `
                    <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                      <input type="text" id="phPdsRemedInp" inputmode="decimal" class="auto-draft-input" style="max-width:165px;" ${st.remedChecked ? 'disabled' : ''} placeholder="Réponse" value="${esc(st.remedVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PREP_DS_356.checkRemed(); }">
                      ${st.remedItem.unit ? `<strong>${esc(st.remedItem.unit)}</strong>` : ''}
                      ${!st.remedChecked ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.checkRemed()">Réparer</button>` : ''}
                    </div>${!st.remedChecked ? renderMathKeypadBarHtml('phPdsRemedInp', 'num') : ''}`}
                  ${st.remedChecked ? `<div class="d325-fb ${st.remedOk ? 'is-ok' : 'is-ko'}" style="margin-top:7px;">${st.remedOk ? '🔧 Piège réparé (+15 XP) ! ' : '💡 À retenir : '}${st.remedItem.exp}</div>` : ''}
                </div>` : ''}
              <div style="text-align:center; margin-top:10px;"><button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Exercice suivant (nouvelles données) →</button></div>` : ''}
          </div>`;
      }

      bodyHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h3 class="pds-cahier-h3" style="margin:0;">${esc(part.title)}</h3>
          ${(window.PH_CAPSULES_445 && window.PH_CAPSULES_445.hasPart(chObj.id, part.id)) ? `<button type="button" class="btn btn-primary" style="background:#7c3aed; border-color:#7c3aed; padding:4px 11px; font-size:0.77rem; font-weight:900;" onclick="window.PH_CAPSULES_445.open('${chObj.id}', '${part.id}')">🎬 Tuto méthode (2 min)</button>` : ''}
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="pds-posture-btn ${st.posture === 'exemple' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._posture('exemple')">Je regarde un exemple</button>
          <button type="button" class="pds-posture-btn ${st.posture === 'aide' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._posture('aide')">Je m’entraîne avec de l’aide</button>
          <button type="button" class="pds-posture-btn ${st.posture === 'seul' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._posture('seul')">Je m’entraîne seul</button>
        </div>

        <button type="button" class="pds-fold-btn" onclick="window.PH_PREP_DS_356._toggleCourse()">${st.showCourseFold ? '▼' : '▶'} Relire le cours de cette partie</button>
        ${st.showCourseFold ? (linkedSec ? renderCourseSectionHtml(linkedSec) : `<div class="pds-trap-box"><strong>Rappel :</strong> ${activeRetenir}<br><strong>⚠️ Attention :</strong> ${bp.piege}</div>`) : ''}

        <div class="pds-retain-box">
          <strong style="color:#1e3a8a;">À retenir</strong>
          <div style="margin-top:3px;">${activeRetenir}</div>
        </div>

        ${Array.isArray(part.subSkills) && part.subSkills.length > 1 ? `
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${part.subSkills.map((ss, si) => `<button type="button" class="pds-sub-btn ${si === st.subIdx ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._sub(${si})">${esc(ss.label)}</button>`).join('')}
          </div>` : ''}

        ${workArea}`;
    }

    // --- 3b. TÂCHE COMPLEXE (PRISE D'INITIATIVE + 3 COUPS DE POUCE PROGRESSIFS) ---
    else if (st.tab === 'tache') {
      const tc = getTacheForChapter(chObj.id);
      if (!tc) {
        bodyHtml = `<div class="pds-retain-box">Tâche complexe non disponible pour ce chapitre.</div>`;
      } else {
        const hints = Array.isArray(tc.hints) ? tc.hints : [];
        const canMoreHint = st.tcHintsShown < hints.length && !st.tcOk;
        const xpNow = st.tcHintsShown === 0 ? 40 : (st.tcHintsShown === 1 ? 30 : 20);
        bodyHtml = `
          ${getTacheListForChapter(chObj.id).length > 1 ? `
            <div style="display:flex; gap:7px; flex-wrap:wrap;">
              <button type="button" class="pds-sub-btn ${st.tcLevel === 0 ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tcLvl(0)">⭐ Niveau 1 — Classique ${chStore.tcDone ? '✅' : ''}</button>
              <button type="button" class="pds-sub-btn ${st.tcLevel === 1 ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tcLvl(1)">⭐⭐ Niveau 2 — Brevet ${chStore.tc2Done ? '✅' : ''}</button>
            </div>` : ''}
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <h3 class="pds-cahier-h3" style="color:#6d28d9; border-color:#6d28d9;">🧠 Tâche complexe • ${esc(tc.title)}</h3>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <label style="font-size:0.75rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
                <input type="checkbox" ${st.tcPrintHints ? 'checked' : ''} onchange="window.PH_PREP_DS_356._tcPrintHints(this.checked)"> Inclure coups de pouce A4
              </label>
              <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem; font-weight:800;" onclick="window.PH_PREP_DS_356.printTache()">🖨️ Imprimer A4</button>
            </div>
          </div>

          <div class="pds-exo-card" style="border-left-color:#6d28d9;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
              <span class="passport-pill" style="background:#f5f3ff; color:#5b21b6; font-size:0.75rem;">Compétences : ${esc(tc.skills)}</span>
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter l’énoncé" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#phPdsTacheSpeak', this)">🔊 Écouter l’énoncé</button>
                <span class="passport-pill" style="background:#dcfce7; color:#14532d; font-size:0.75rem;">Récompense actuelle : +${xpNow} XP</span>
              </div>
            </div>
            <div class="pds-paper-note">✏️ Cherche et rédige ta démarche complète sur ton cahier. Ne débloque un coup de pouce que si tu es vraiment bloqué !</div>
            <div id="phPdsTacheSpeak">
              <div style="font-size:0.95rem; line-height:1.5; margin:8px 0;">${tc.intro}</div>
              ${tc.docHtml ? `<div style="margin:8px 0;">${tc.docHtml}</div>` : ''}
              <div class="pds-tache-q">🎯 ${tc.question}</div>
            </div>

            ${st.tcHintsShown > 0 ? `
              <div style="display:flex; flex-direction:column; gap:6px; margin:8px 0;">
                ${hints.slice(0, st.tcHintsShown).map((h, i) => `
                  <div class="pds-hint-unlocked">
                    <strong style="color:#b45309;">💡 Coup de pouce ${i + 1} / ${hints.length} :</strong> ${esc(h)}
                  </div>`).join('')}
              </div>` : ''}

            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:10px;">
              <input type="text" id="phPdsTacheInp" inputmode="decimal" class="auto-draft-input" aria-label="Ta réponse finale" style="max-width:190px;" ${st.tcOk ? 'disabled' : ''} placeholder="Ta réponse finale" value="${esc(st.tcVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PREP_DS_356.verifyTache(); }">
              ${tc.unit ? `<strong>${esc(tc.unit)}</strong>` : ''}
              ${!st.tcOk ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.verifyTache()">Valider</button>` : ''}
              ${canMoreHint ? `<button type="button" class="btn btn-secondary" style="border-color:#d97706; color:#b45309; font-weight:800;" onclick="window.PH_PREP_DS_356.unlockHint()">💡 Coup de pouce (${st.tcHintsShown + 1}/${hints.length})</button>` : ''}
            </div>${!st.tcOk ? renderMathKeypadBarHtml('phPdsTacheInp', 'num') : ''}

            ${st.tcFb ? `<div class="d325-fb ${st.tcOk ? 'is-ok' : 'is-ko'}" style="margin-top:9px;" role="status" aria-live="polite">${st.tcFb}</div>` : ''}
            ${st.tcOk || (st.tcChecked && st.tcHintsShown >= hints.length) ? renderCorrBlockHtml(tc) : ''}
          </div>`;
      }
    }

    // --- 4. D.S. BLANC HYBRIDE MULTI-ITEMS (SUJET A / B • 50–55 MIN) ---
    else {
      const ds = bp.ds[st.dsSub] || bp.ds.A;
      const nbItems = countDsInputs(ds);
      bodyHtml = `
        <h3 class="pds-cahier-h3">📝 D.S. blanc — ${esc(chObj.title)}</h3>
        <div style="display:flex; gap:7px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="pds-posture-btn ${st.dsSub === 'A' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._dsSub('A')">Sujet A</button>
          <button type="button" class="pds-posture-btn ${st.dsSub === 'B' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._dsSub('B')">Sujet B</button>
          <button type="button" class="pds-posture-btn ${st.dsAdapted ? 'is-on' : ''}" style="${st.dsAdapted ? 'background:#0284c7; border-color:#0284c7;' : 'border-color:#0284c7; color:#0369a1;'}" onclick="window.PH_PREP_DS_356._toggleDsAdapted()" title="Ajoute la Boîte à outils du chapitre et un coup de pouce méthodologique sous chaque exercice (écran + impression A4)">${st.dsAdapted ? '🤝 Coup de pouce (Adapté) : ON' : '🤝 Mode Coup de pouce (Adapté)'}</button>
          <button type="button" class="btn btn-secondary" style="font-weight:800;" onclick="window.PH_PREP_DS_356.printDs()">🖨️ Imprimer ${st.dsAdapted ? 'Sujet Adapté' : 'le sujet'}</button>
          <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter le sujet" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#phPdsDsSpeak', this)">🔊 Écouter le sujet</button>
        </div>

        <div class="pds-ds-sheet" id="phPdsDsSpeak">
          <div style="border-bottom:1.5px solid #cbd5e1; padding-bottom:8px; margin-bottom:10px;">
            <strong style="font-size:1.02rem; color:#1e3a8a;">D.S. blanc • ${esc(chObj.title)} • Sujet ${st.dsSub} (${nbItems} questions)</strong>
            <div style="font-size:0.83rem; color:var(--text-muted,#334155); margin-top:3px;">
              Durée conseillée <strong>${esc(ds.dur)}</strong> • ${esc(ds.calc)}. <strong>Rédige toutes tes réponses sur une feuille en justifiant.</strong> Quand tu as fini, saisis uniquement tes résultats ci-dessous puis vérifie.
            </div>
          </div>

          ${st.dsAdapted ? `
            <div class="pds-adapted-toolbox">
              <strong style="color:#0369a1;">🧰 Boîte à outils du chapitre (Version Adaptée — même barème /20)</strong>
              <div style="margin-top:4px; font-size:0.84rem;">${bp.retenir}</div>
              <div style="margin-top:4px; font-size:0.82rem; color:#9a3412;"><strong>⚠️ Pièges à éviter :</strong> ${bp.piege}</div>
            </div>` : ''}
          <div style="display:flex; flex-direction:column; gap:11px;">
            ${ds.exos.map((ex, idx) => {
              if (ex.kind === 'multi' && Array.isArray(ex.items)) {
                return `<div class="pds-ds-exo">
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                    <strong style="color:#6d28d9; font-size:0.93rem;">${esc(ex.title)}</strong>
                    ${st.dsChecked ? `<span class="passport-pill" style="font-size:0.75rem; background:${ex._lastOk ? '#dcfce7' : '#fef3c7'}; color:${ex._lastOk ? '#14532d' : '#92400e'};">${String(ex._lastEarned).replace('.', ',')} / ${String(ex._lastTot).replace('.', ',')} pt${ex._lastTot > 1 ? 's' : ''}</span>` : ''}
                  </div>
                  ${ex.intro ? `<div style="font-size:0.85rem; color:var(--text-muted,#334155); margin:3px 0 8px;">${ex.intro}</div>` : ''}
                  ${st.dsAdapted ? `<div class="pds-adapted-hint"><strong>💡 Coup de pouce :</strong> ${esc(getAdaptedHintForExo(ex, bp))}</div>` : ''}
                  <div style="display:flex; flex-direction:column; gap:8px; margin-top:6px;">
                    ${ex.items.map((it, si) => `
                      <div class="pds-ds-sub ${st.dsChecked ? (it._lastOk ? 'is-ok' : 'is-ko') : ''}">
                        <div style="font-size:0.86rem; font-weight:700; margin-bottom:5px;"><strong>${esc(it.lbl || '')}</strong> ${it.q}</div>
                        ${renderDsControlHtml(it, `e${idx}_s${si}`)}
                        ${st.dsChecked ? `<div style="margin-top:5px; font-size:0.8rem; font-weight:800; color:${it._lastOk ? '#15803d' : '#b91c1c'};">${it._lastOk ? `✅ +${String(it.pts).replace('.', ',')} pt` : '❌ 0 pt'} — ${it.corr}</div>` : ''}
                      </div>`).join('')}
                  </div>
                </div>`;
              }
              return `<div class="pds-ds-exo ${st.dsChecked ? (ex._lastOk ? 'is-ok' : 'is-ko') : ''}">
                <strong style="color:#6d28d9; font-size:0.92rem;">${esc(ex.title)}</strong>
                <div style="font-size:0.88rem; margin:4px 0 7px;">${ex.q}</div>
                ${st.dsAdapted ? `<div class="pds-adapted-hint" style="margin-bottom:7px;"><strong>💡 Coup de pouce :</strong> ${esc(getAdaptedHintForExo(ex, bp))}</div>` : ''}
                ${renderDsControlHtml(ex, `e${idx}`)}
                ${st.dsChecked ? `<div style="margin-top:6px; font-size:0.82rem; font-weight:800; color:${ex._lastOk ? '#15803d' : '#b91c1c'};">${ex._lastOk ? `✅ +${String(ex.pts).replace('.', ',')} pts` : '❌ 0 pt'} — Corrigé : ${ex.corr}</div>` : ''}
              </div>`;
            }).join('')}
          </div>

          <div style="margin-top:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <button type="button" class="btn btn-success" style="padding:9px 20px; font-weight:900;" onclick="window.PH_PREP_DS_356.verifyDs()">✅ Vérifier mon D.S. blanc (/20)</button>
            ${st.dsChecked ? `<span class="passport-pill" style="background:#1e3a8a; color:#ffffff; font-size:0.98rem; font-weight:900;">Note provisoire : ${String(st.dsScore).replace('.', ',')} / 20</span>` : ''}
          </div>

          ${ds.defi ? `
            <div class="pds-defi-box">
              <strong style="color:#15803d;">⭐ Défi (non noté)</strong>
              <div style="font-size:0.82rem; color:var(--text-muted,#475569); margin:2px 0 6px;">À faire seulement si tu as terminé et vérifié tout le reste.</div>
              ${Array.isArray(ds.defi.items) ? `
                ${ds.defi.intro ? `<div style="font-size:0.86rem; font-weight:700; margin-bottom:6px;">${ds.defi.intro}</div>` : ''}
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${ds.defi.items.map((dit, di) => `
                    <div>
                      <div style="font-weight:800; font-size:0.88rem; margin-bottom:4px;"><strong>${esc(dit.lbl)}</strong> ${dit.q}</div>
                      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                        <input type="text" class="auto-draft-input" style="max-width:185px;" placeholder="Réponse" value="${esc(st.dsDefiVals[di] || '')}" oninput="window.PH_PREP_DS_356._defiVal(${di}, this.value)">
                        ${dit.unit ? `<strong>${esc(dit.unit)}</strong>` : ''}
                      </div>
                      ${st.dsDefiChecked ? `<div style="margin-top:4px; font-size:0.81rem; font-weight:800; color:${st.dsDefiResults[di] ? '#15803d' : '#b91c1c'};">${st.dsDefiResults[di] ? '🏆 Bravo !' : '💡 Solution :'} ${dit.corr}</div>` : ''}
                    </div>`).join('')}
                </div>
                <div style="margin-top:8px;"><button type="button" class="btn btn-secondary" style="font-weight:800;" onclick="window.PH_PREP_DS_356.checkDefi()">Vérifier le défi</button></div>`
              : `
                <div style="font-weight:800; font-size:0.9rem; margin-bottom:7px;">${ds.defi.q}</div>
                <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                  <input type="text" class="auto-draft-input" style="max-width:165px;" placeholder="Réponse défi" value="${esc(st.dsDefiVals[0] || '')}" oninput="window.PH_PREP_DS_356._defiVal(0, this.value)">
                  ${ds.defi.unit ? `<strong>${esc(ds.defi.unit)}</strong>` : ''}
                  <button type="button" class="btn btn-secondary" style="font-weight:800;" onclick="window.PH_PREP_DS_356.checkDefi()">Vérifier le défi</button>
                </div>
                ${st.dsDefiChecked ? `<div style="margin-top:6px; font-size:0.83rem; font-weight:800; color:${st.dsDefiResults[0] ? '#15803d' : '#b91c1c'};">${st.dsDefiResults[0] ? '🏆 Bravo, défi réussi !' : '💡 Solution :'} ${ds.defi.corr}</div>` : ''}`}
            </div>` : ''}
        </div>`;
    }

    ov.innerHTML = `<div class="v195-modal-card pds-modal-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:2px solid #15803d; padding-bottom:8px;">
        <div>
          <strong style="font-size:1.12rem; color:#15803d;">📘 ${esc(chObj.tag)} : ${esc(chObj.title)}</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Je prépare mon D.S. • ${bp.parts.length} parties${bp.isExcellence ? ' (Excellence ★★★ • Générateurs infinis & Rédaction Seyès)' : (bp.isDeep ? ' (Approfondi ★★ • D.S. 50–55 min)' : '')}</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          ${(() => {
            const curDs = st.tab === 'ds' ? (bp.ds[st.dsSub] || bp.ds.A) : null;
            const calcBlocked = !!(curDs && /interdit/i.test(String(curDs.calc || '')));
            const calcBtn = calcBlocked
              ? `<span class="passport-pill" style="background:#fee2e2; color:#991b1b; font-size:0.72rem;" title="Calculatrice interdite sur ce D.S. blanc">🚫 Sans calc.</span>`
              : `<button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.78rem;" title="Ouvrir la calculatrice collège" onclick="if(typeof toggleCalc==='function') toggleCalc();">🧮</button>`;
            const scratchBtn = `<button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.78rem;" title="Ouvrir le brouillon / annotation" onclick="if(typeof window.openStudentScratchpad==='function') window.openStudentScratchpad(); else if(typeof toggleDrawing==='function') toggleDrawing();">✏️</button>`;
            return calcBtn + scratchBtn;
          })()}
          <select class="hub-select" style="max-width:210px; font-size:0.78rem;" aria-label="Choisir un chapitre" onchange="window.PH_PREP_DS_356.open(this.value, 'sommaire')">
            ${chs.map(c => {
              const d = window.PH_PREP_DS_DATA && window.PH_PREP_DS_DATA[c.id];
              const stars = d && d.isExcellence ? '★★★ ' : (d && d.isDeep ? '★★ ' : '');
              return `<option value="${c.id}" ${c.id === chObj.id ? 'selected' : ''}>${stars}${esc(c.tag)} — ${esc(c.title.slice(0, 20))}</option>`;
            }).join('')}
          </select>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Je prépare mon D.S." onclick="window.PH_PREP_DS_356.close()">✕ Fermer</button>
        </div>
      </div>

      <div class="pds-tabs-bar">
        <button type="button" class="pds-tab-btn ${st.tab === 'sommaire' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tab('sommaire')">Sommaire</button>
        <button type="button" class="pds-tab-btn ${st.tab === 'cours' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tab('cours')">Cours</button>
        ${bp.parts.map((p, i) => `<button type="button" class="pds-tab-btn ${st.tab === 'part_' + i ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tab('part_${i}')">${esc(p.title.slice(0, 22))}</button>`).join('')}
        ${getTacheForChapter(chObj.id) ? `<button type="button" class="pds-tab-btn ${st.tab === 'tache' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tab('tache')">🧠 Tâche complexe</button>` : ''}
        <button type="button" class="pds-tab-btn ${st.tab === 'ds' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tab('ds')">📝 D.S. blanc</button>
      </div>

      ${bodyHtml}
    </div>`;
  }

  window.PH_PREP_DS_356 = {
    open: openModal,
    close: closeModal,
    printDs: printDsPaperA4,
    verifyDs,
    newEx: () => { stopPdsTts(); freshInstance(); render(); },
    checkStep: () => validateStepOrSolo(),
    pickChoice: (idx) => {
      if (!st.curInst) return;
      const list = st.posture === 'aide'
        ? ((st.curInst.steps[st.stepIdx] && st.curInst.steps[st.stepIdx].choices) || [])
        : (st.curInst.finalChoices || []);
      if (list[idx] !== undefined) validateStepOrSolo(list[idx]);
    },
    checkDefi: () => {
      const bp = getChapterData(st.chId);
      const ds = bp.ds[st.dsSub] || bp.ds.A;
      if (!ds.defi) return;
      st.dsDefiChecked = true;
      st.dsDefiResults = {};
      let allOk = true;
      if (Array.isArray(ds.defi.items)) {
        ds.defi.items.forEach((dit, di) => {
          const ok = evalAnswerByKind(dit.kind || 'num', st.dsDefiVals[di], dit.ans, dit.tol || 0.12).ok;
          st.dsDefiResults[di] = ok;
          if (!ok) allOk = false;
        });
      } else {
        const ok = evalAnswerByKind(ds.defi.kind || 'num', st.dsDefiVals[0], ds.defi.ans, ds.defi.tol || 0.12).ok;
        st.dsDefiResults[0] = ok;
        allOk = ok;
      }
      beep(allOk ? 940 : 240, 0.15);
      render();
    },
    _tab: (t) => {
      stopPdsTts();
      st.tab = t; st.subIdx = 0; st.showCourseFold = false;
      if (t.startsWith('part_')) freshInstance();
      render();
    },
    _sub: (si) => { stopPdsTts(); st.subIdx = si; freshInstance(); render(); },
    _posture: (p) => { stopPdsTts(); st.posture = p; freshInstance(); render(); },
    _setSel: (v) => { st.selVal = v; },
    _nextExStep: () => { st.exRevealN++; render(); },
    _toggleCourse: () => { st.showCourseFold = !st.showCourseFold; render(); },
    _toggleLegacy: () => { st.showLegacyMethod = !st.showLegacyMethod; render(); },
    verifyTache,
    printTache: printTacheA4,
    unlockHint: () => {
      const tc = getTacheForChapter(st.chId);
      const maxH = (tc && Array.isArray(tc.hints)) ? tc.hints.length : 0;
      if (st.tcHintsShown < maxH) { st.tcHintsShown++; beep(580, 0.08); render(); }
    },
    checkRemed,
    _insSym: insertSymInInput,
    _setRemedSel: (v) => { st.remedSel = v; },
    _tcLvl: (lvl) => { stopPdsTts(); st.tcLevel = lvl; st.tcHintsShown = 0; st.tcVal = ''; st.tcChecked = false; st.tcOk = false; st.tcFb = ''; render(); },
    _tcPrintHints: (on) => { st.tcPrintHints = !!on; },
    _toggleDsAdapted: () => { st.dsAdapted = !st.dsAdapted; render(); },
    _dsSub: (s) => { stopPdsTts(); st.dsSub = s; st.dsChecked = false; st.dsAnswers = {}; st.dsDefiChecked = false; st.dsDefiVals = {}; st.dsDefiResults = {}; render(); },
    _dsVal: (k, v) => { st.dsAnswers[k] = v; },
    _dsChk: (key, val, on) => {
      const isNone = /aucun/i.test(val);
      let arr = Array.isArray(st.dsAnswers[key]) ? st.dsAnswers[key].slice() : [];
      if (on) {
        if (isNone) arr = [val];
        else arr = Array.from(new Set(arr.filter(x => !/aucun/i.test(x)).concat([val])));
      } else {
        arr = arr.filter(x => x !== val);
      }
      st.dsAnswers[key] = arr;
      if (isNone || on) render();
    },
    _defiVal: (idx, v) => { st.dsDefiVals[idx] = v; }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_prepare_ds_cahier_v356',
      cat: '📘 D.S.',
      icon: '📘',
      label: 'Je prépare mon D.S. (Cahier Seyès + 2 Essais + Saisie libre + D.S. 55 min)',
      kw: 'prepare ds blanc sujet a b cahier seyes exemple aide seul mon travail',
      run: () => openModal(typeof activeChapterId !== 'undefined' ? activeChapterId : 'nombres-relatifs', 'sommaire')
    });
  }
})();
