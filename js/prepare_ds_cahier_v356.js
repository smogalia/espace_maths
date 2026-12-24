/* ==========================================================================
 * 📘 MOTEUR « JE PRÉPARE MON D.S. » — CAHIER SEYÈS, SOUS-COMPÉTENCES & D.S. MULTI-ITEMS (v375)
 * Alimenté par `window.PH_PREP_DS_DATA` (Lots 1–3 + Refonte Contenu Profond v375)
 *   • Cours niveau manuel (Domaine, Définitions, Tableaux, Seyès, Contre-exemples, Remarques,
 *     Procédure calculatrice, Modèle de rédaction Brevet & Pièges)
 *   • 2 niveaux de découpage : Parties → Sous-compétences ciblées (`part.subSkills`)
 *   • 3 postures explicites : Exemple (Étape 1/N) → Avec de l’aide (micro-étapes) → Seul (+25 XP)
 *   • Vrais D.S. Blancs 45–55 min multi-items (listes, Quotient/Reste, cases + « aucun »,
 *     Vrai/Faux, Oui/Non, choix multiples, barème nuancé /20 + Défi non noté multi-questions)
 *   • Synchronisation automatique Supabase Cloud (`PH_CLOUD`) dans « Mon travail »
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
      .replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-').replace(/^\+/, '')
      .replace(/(?:cm³|dm³|m³|cm²|m²|km\/h|m\/s|l\/min|km|cm|dm|mm|m|€|euros?|%|°|deg|l|cl|ml|h|min|s|ans|élèves?|filles?|parts?|lots?|sachets?|bouquets?|paquets?|fichiers?|pages?|billes?|tours?|ar[êe]tes?|faces?|bonbons?|kwh|°c|pas|places?|bo[îi]tes?|bus|jours?)$/i, '');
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

  // Comparaison robuste de listes de nombres (ex : « 2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29 »)
  function checkListMatch(userRaw, expectedArr) {
    const raw = String(userRaw || '').replace(/−/g, '-');
    const tokens = raw.split(/[;,\s/|]+/).map(x => x.trim()).filter(Boolean);
    if (!tokens.length) return false;
    const uNums = tokens.map(t => Number(t.replace(',', '.')));
    if (uNums.some(n => isNaN(n))) return false;
    const uSet = Array.from(new Set(uNums)).sort((a, b) => a - b);
    const eSet = Array.from(new Set((expectedArr || []).map(Number))).sort((a, b) => a - b);
    return uSet.length === eSet.length && uSet.every((v, i) => Math.abs(v - eSet[i]) < 1e-6);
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
    chId: 'arithmetique',
    tab: 'sommaire',      // 'sommaire' | 'cours' | 'part_0' | ... | 'ds'
    subIdx: 0,            // index de sous-compétence (niveau 2) dans une partie
    posture: 'aide',      // 'exemple' | 'aide' | 'seul'
    curInst: null,
    exRevealN: 1,
    stepIdx: 0,
    stepDoneLog: [],
    inpVal: '',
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
    dsDefiVals: {},
    dsDefiChecked: false,
    dsDefiResults: {}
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
    st.stepDoneLog = [];
    st.inpVal = '';
    st.pickedChoice = null;
    st.checked = false;
    st.isOk = false;
    st.fbMsg = '';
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

  function findTrapMessage(userRaw, traps) {
    if (!Array.isArray(traps)) return '';
    for (const tr of traps) {
      if (checkValMatch(userRaw, tr.match, 0.08)) return tr.msg;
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

  // Évaluation générique d'un item D.S. (utilisé à la fois pour un exo simple ou un sous-item d'exo multi)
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
    if (k === 'choice') {
      return String(st.dsAnswers[`${keyPrefix}_ch`] || '') === String(item.ans || '');
    }
    if (k === 'list') {
      return checkListMatch(st.dsAnswers[`${keyPrefix}_l`], item.ans);
    }
    return checkValMatch(st.dsAnswers[`${keyPrefix}_n`], item.ans, item.tol || 0.12);
  }

  function renderDsControlHtml(item, keyPrefix) {
    const k = item.kind || 'num';
    if (k === 'qr') {
      return `<div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
        <label style="font-weight:800; font-size:0.83rem;">Quotient <input type="text" class="auto-draft-input" style="width:86px;" value="${esc(st.dsAnswers[`${keyPrefix}_q`] || '')}" oninput="window.PH_PREP_DS_356._dsVal('${keyPrefix}_q', this.value)"></label>
        <label style="font-weight:800; font-size:0.83rem;">Reste <input type="text" class="auto-draft-input" style="width:86px;" value="${esc(st.dsAnswers[`${keyPrefix}_r`] || '')}" oninput="window.PH_PREP_DS_356._dsVal('${keyPrefix}_r', this.value)"></label>
      </div>`;
    }
    if (k === 'checks') {
      const arr = Array.isArray(st.dsAnswers[`${keyPrefix}_c`]) ? st.dsAnswers[`${keyPrefix}_c`] : [];
      const choices = item.choices || [];
      return `<div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${choices.map(ch => `<label class="pds-chk-pill"><input type="checkbox" ${arr.includes(ch) ? 'checked' : ''} onchange="window.PH_PREP_DS_356._dsChk('${keyPrefix}_c', '${esc(ch).replace(/'/g, "\\'")}', this.checked)"> ${esc(ch)}</label>`).join('')}
      </div>`;
    }
    if (k === 'yn' || k === 'vf') {
      const cur = st.dsAnswers[`${keyPrefix}_y`] || '';
      const opts = k === 'vf' ? [['vrai', 'Vrai'], ['faux', 'Faux']] : [['oui', 'oui'], ['non', 'non']];
      return `<div style="display:flex; gap:10px;">
        ${opts.map(([val, lbl]) => `<label class="pds-chk-pill"><input type="radio" name="pds_${keyPrefix}" ${cur === val ? 'checked' : ''} onchange="window.PH_PREP_DS_356._dsVal('${keyPrefix}_y', '${val}')"> ${lbl}</label>`).join('')}
      </div>`;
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
    return `<div style="display:flex; gap:8px; align-items:center;">
      <input type="text" class="auto-draft-input" style="max-width:165px;" placeholder="${esc(item.placeholder || 'Résultat')}" value="${esc(st.dsAnswers[`${keyPrefix}_n`] || '')}" oninput="window.PH_PREP_DS_356._dsVal('${keyPrefix}_n', this.value)">
      ${item.unit ? `<strong>${esc(item.unit)}</strong>` : ''}
    </div>`;
  }

  function printDsPaperA4() {
    const bp = getChapterData(st.chId);
    const chObj = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS.find(c => c.id === st.chId) : null;
    const ds = bp.ds[st.dsSub] || bp.ds.A;
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    const today = new Date().toLocaleDateString('fr-FR');
    const css = `@page{size:A4 portrait;margin:10mm;}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;margin:0;font-size:9.3pt;line-height:1.42;}.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1e3a8a;padding-bottom:6px;margin-bottom:9px;}.exo{border:1.2px solid #cbd5e1;border-left:4.5px solid #1e3a8a;border-radius:8px;padding:7px 11px;margin-bottom:8px;background:#ffffff;page-break-inside:avoid;}.sub-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;margin-top:5px;}.defi{border:1.8px dashed #15803d;border-radius:9px;padding:8px 11px;background:#f0fdf4;margin-top:9px;page-break-inside:avoid;}.frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 2px;line-height:1.05;}.frac .num{border-bottom:1.1px solid #0f172a;padding:0 2px;}.frac .den{padding:0 2px;}@media print{.no-print{display:none!important;}}`;

    const exosHtml = ds.exos.map(ex => {
      if (ex.kind === 'multi' && Array.isArray(ex.items)) {
        const useGrid = ex.items.length >= 4 && ex.items.every(it => String(it.q || '').length < 62);
        return `<div class="exo">
          <div style="font-weight:900;color:#1e3a8a;margin-bottom:3px;">${esc(ex.title)}</div>
          ${ex.intro ? `<div style="margin-bottom:4px;">${ex.intro}</div>` : ''}
          <div class="${useGrid ? 'sub-grid' : ''}">
            ${ex.items.map(it => `<div style="margin:2px 0;"><strong>${esc(it.lbl || '')}</strong> ${it.q}${it.kind === 'checks' ? ` &nbsp;<em>[${(it.choices || []).map(c => '☐ ' + c).join(' ')}]</em>` : ''}</div>`).join('')}
          </div>
        </div>`;
      }
      return `<div class="exo"><div style="font-weight:900;color:#1e3a8a;margin-bottom:3px;">${esc(ex.title)}</div><div>${ex.q}</div></div>`;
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
          <h1 style="margin:2px 0;font-size:13.5pt;color:#0f172a;">D.S. blanc — ${esc(chObj ? chObj.title : st.chId)} • Sujet ${st.dsSub}</h1>
          <div style="font-size:8.3pt;color:#475569;font-weight:700;">Durée conseillée : ${esc(ds.dur)} • ${esc(ds.calc)} • Noté sur 20 points • ${today}</div>
        </div>
        <img src="${logoUrl}" alt="CPH" style="height:12mm;border-radius:4px;">
      </div>
      <p style="font-size:8.7pt;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:6px 9px;margin:0 0 8px;">
        <strong>Consigne :</strong> Rédige toutes tes réponses et justifications sur une copie double. Quand tu as terminé, saisis uniquement tes résultats finaux sur le portail pour obtenir ta note provisoire /20 et la correction.
      </p>
      ${exosHtml}${defiHtml}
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

  function validateStepOrSolo(choiceOverride) {
    const part = getActivePart();
    if (!part || !st.curInst) return;
    const inst = st.curInst;

    if (st.posture === 'aide') {
      const step = inst.steps[st.stepIdx];
      if (!step) return;
      let userVal = choiceOverride !== undefined ? choiceOverride : '';
      if (step.kind !== 'choice') {
        const inp = document.getElementById('phPdsStepInp');
        userVal = inp ? inp.value.trim() : '';
        st.inpVal = userVal;
      } else {
        st.pickedChoice = userVal;
      }
      if (!userVal) return;

      const ok = step.kind === 'choice'
        ? (normVal(userVal) === normVal(step.ans) || String(userVal) === String(step.ans))
        : (step.kind === 'list' ? checkListMatch(userVal, step.ans) : checkValMatch(userVal, step.ans, step.tol || 0.08));

      if (ok) {
        beep(860, 0.11);
        st.stepDoneLog.push({ q: step.q, ansTxt: step.kind === 'choice' ? step.ans : userVal, exp: step.exp });
        st.stepIdx++;
        st.inpVal = ''; st.pickedChoice = null; st.checked = false; st.fbMsg = '';
        if (st.stepIdx >= inst.steps.length) {
          st.checked = true; st.isOk = true;
          st.fbMsg = `🎉 Bravo ! Toutes les étapes sont réussies : ${inst.finalExp}`;
          announce('Exercice guidé réussi !');
        }
      } else {
        beep(220, 0.13);
        const trap = findTrapMessage(userVal, step.traps);
        st.fbMsg = `❌ Pas tout à fait.${trap ? ' ' + trap : ' Relis l’encadré Aide ci-dessus et réessaie !'}`;
      }
      render();
      return;
    }

    if (st.checked) return;
    let userVal = choiceOverride !== undefined ? choiceOverride : '';
    if (inst.finalKind !== 'choice') {
      const inp = document.getElementById('phPdsSoloInp');
      userVal = inp ? inp.value.trim() : '';
      st.inpVal = userVal;
    } else {
      st.pickedChoice = userVal;
    }
    if (!userVal) return;

    st.checked = true;
    st.isOk = inst.finalKind === 'choice'
      ? (normVal(userVal) === normVal(inst.finalAns) || String(userVal) === String(inst.finalAns))
      : (inst.finalKind === 'list' ? checkListMatch(userVal, inst.finalAns) : checkValMatch(userVal, inst.finalAns, inst.finalTol || 0.08));
    const trap = !st.isOk ? findTrapMessage(userVal, inst.finalTraps) : '';
    st.fbMsg = st.isOk
      ? `✅ Exact (+25 XP) ! ${inst.finalExp}`
      : `❌ Pas tout à fait.${trap ? ' ' + trap : ''} Correction : ${inst.finalExp}`;
    beep(st.isOk ? 880 : 220, 0.14);
    announce(st.isOk ? 'Bonne réponse !' : 'Incorrect, relis la correction.');
    recordPartAttempt(st.chId, part.id, st.isOk);
    render();
  }

  function closeModal() {
    const ov = document.getElementById('phPrepareDsOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openModal(chId, startTab) {
    const chs = getChapters();
    if (chId && chs.some(c => c.id === chId)) st.chId = chId;
    else if (!chs.some(c => c.id === st.chId)) {
      const curCh = (window.PH_ACCESS && window.PH_ACCESS.getCurrentChapter) ? window.PH_ACCESS.getCurrentChapter() : '';
      st.chId = (curCh && chs.some(c => c.id === curCh)) ? curCh : ((chs[0] && chs[0].id) || 'arithmetique');
    }
    st.tab = startTab || 'sommaire';
    st.subIdx = 0;
    st.showCourseFold = false; st.showLegacyMethod = false;
    st.dsChecked = false; st.dsAnswers = {}; st.dsDefiChecked = false; st.dsDefiVals = {}; st.dsDefiResults = {};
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
      bodyHtml = `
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
        <h3 class="pds-cahier-h3">Cours • ${esc(chObj.title)}</h3>
        ${secs.length
          ? `<div style="display:flex; flex-direction:column; gap:14px;">${secs.map(renderCourseSectionHtml).join('')}</div>`
          : `<div class="pds-retain-box"><strong style="color:#1e3a8a;">À retenir</strong><div style="margin-top:4px;">${bp.retenir}</div></div>`}
        <button type="button" class="pds-fold-btn" onclick="window.PH_PREP_DS_356._toggleLegacy()">${st.showLegacyMethod ? '▼' : '▶'} Voir aussi la Fiche Méthode illustrée complète du chapitre</button>
        ${st.showLegacyMethod || !secs.length ? `<div class="cahier-method-wrap">${chObj.methodSheetHtml || ''}</div>` : ''}`;
    }

    // --- 3. PARTIE (2 NIVEAUX : SOUS-COMPÉTENCES + TRIADE EXPLICITE) ---
    else if (st.tab.startsWith('part_')) {
      const part = getActivePart();
      const sub = getActiveSubSkill(part);
      if (!st.curInst) freshInstance();
      const inst = st.curInst;
      const linkedSec = (Array.isArray(bp.coursSections) && bp.coursSections[part.courseIdx || 0]) || null;
      const activeRetenir = (sub && sub.retenir) || part.retenir;

      let workArea = '';
      if (st.posture === 'exemple') {
        const steps = inst.steps || [];
        workArea = `
          <div class="seyes-example-box">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
              <div class="seyes-title" style="margin:0;">Exemple pas-à-pas</div>
              <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Autre exemple</button>
            </div>
            <div style="font-weight:800; font-size:0.95rem; margin-bottom:6px; line-height:1.45;">${inst.enonce}</div>
            ${inst.svg ? `<div style="text-align:center; margin:6px 0;">${inst.svg}</div>` : ''}
            ${steps.slice(0, st.exRevealN).map((sp, i) => `
              <div class="pds-ex-step">
                <div style="font-size:0.71rem; font-weight:900; color:#15803d; text-transform:uppercase;">ÉTAPE ${i + 1} SUR ${steps.length}</div>
                <div style="font-weight:700; margin-top:2px;">${sp.q}</div>
                <div style="margin-top:4px; color:#1e3a8a; font-weight:900;">→ ${sp.exp}</div>
              </div>`).join('')}
            <div style="margin-top:9px; display:flex; gap:8px; flex-wrap:wrap;">
              ${st.exRevealN < steps.length
                ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356._nextExStep()">Étape suivante →</button>`
                : `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PREP_DS_356._posture('aide')">🤝 Passer à « Avec de l’aide » →</button>
                   <button type="button" class="btn btn-secondary" onclick="window.PH_PREP_DS_356.newEx()">🎲 Nouvel exemple</button>`}
            </div>
          </div>`;
      } else if (st.posture === 'aide') {
        const steps = inst.steps || [];
        const curStep = steps[st.stepIdx];
        workArea = `
          <div class="pds-exo-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <span style="font-size:0.74rem; font-weight:900; color:#15803d; text-transform:uppercase;">🤝 Mode Guidé en micro-étapes</span>
              <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.74rem;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Autre exercice</button>
            </div>
            <div style="font-size:0.97rem; font-weight:800; margin:6px 0 8px;">${inst.enonce}</div>
            ${inst.svg ? `<div style="text-align:center; margin:6px 0;">${inst.svg}</div>` : ''}

            ${st.stepDoneLog.map((lg, i) => `
              <div class="pds-ex-step" style="border-left-color:#16a34a; background:#f0fdf4;">
                <div style="font-size:0.7rem; font-weight:900; color:#15803d;">✅ ÉTAPE ${i + 1} VALIDÉE</div>
                <div style="font-size:0.86rem; font-weight:700;">${lg.exp}</div>
              </div>`).join('')}

            ${curStep ? `
              <div class="pds-step-active">
                <div style="font-size:0.72rem; font-weight:900; color:#1e3a8a; text-transform:uppercase;">ÉTAPE ${st.stepIdx + 1} SUR ${steps.length}</div>
                <div style="font-size:0.94rem; font-weight:800; margin:4px 0 7px;">${curStep.q}</div>
                <div class="pds-inline-aide"><strong>Aide :</strong> ${esc(curStep.aide)}</div>
                ${curStep.kind === 'choice' ? `
                  <div class="d325-opts" style="margin-top:9px;">
                    ${curStep.choices.map((ch, ci) => `<button type="button" class="d325-opt" onclick="window.PH_PREP_DS_356.pickChoice(${ci})">${ch}</button>`).join('')}
                  </div>` : `
                  <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:9px;">
                    <input type="text" id="phPdsStepInp" class="auto-draft-input" aria-label="Réponse étape ${st.stepIdx + 1}" style="${curStep.kind === 'list' ? 'width:100%; max-width:320px;' : 'max-width:190px;'}" placeholder="${esc(curStep.placeholder || (curStep.kind === 'list' ? 'Ex : 1 ; 2 ; 3 ; 6' : 'Ta réponse…'))}" value="${esc(st.inpVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PREP_DS_356.checkStep(); }">
                    ${curStep.unit ? `<strong>${esc(curStep.unit)}</strong>` : ''}
                    <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.checkStep()">Valider</button>
                  </div>`}
              </div>` : `
              <div style="text-align:center; margin-top:10px; display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Nouvel exercice guidé</button>
                <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PREP_DS_356._posture('seul')">🎯 Passer à « Je m’entraîne seul » →</button>
              </div>`}

            ${st.fbMsg ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" style="margin-top:9px;" role="status" aria-live="polite">${st.fbMsg}</div>` : ''}
          </div>`;
      } else {
        workArea = `
          <div class="pds-exo-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <span style="font-size:0.74rem; font-weight:900; color:#1e3a8a; text-transform:uppercase;">🎯 Mode Seul (comptabilisé dans Mon travail • +25 XP)</span>
              <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.74rem;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Autre exercice</button>
            </div>
            <div style="font-size:0.97rem; font-weight:800; margin:6px 0 6px;">${inst.enonce}</div>
            ${inst.svg ? `<div style="text-align:center; margin:6px 0;">${inst.svg}</div>` : ''}
            <div style="font-size:0.92rem; font-weight:700; margin:6px 0 8px;">${inst.finalQ}</div>
            ${inst.finalKind === 'choice' ? `
              <div class="d325-opts">
                ${inst.finalChoices.map((ch, ci) => {
                  const isRightOpt = normVal(ch) === normVal(inst.finalAns) || String(ch) === String(inst.finalAns);
                  const cls = st.checked ? (isRightOpt ? 'is-ok' : (st.pickedChoice === ch ? 'is-ko' : '')) : '';
                  return `<button type="button" class="d325-opt ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_PREP_DS_356.pickChoice(${ci})">${ch}</button>`;
                }).join('')}
              </div>` : `
              <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                <input type="text" id="phPdsSoloInp" class="auto-draft-input" aria-label="Ta réponse finale" style="${inst.finalKind === 'list' ? 'width:100%; max-width:320px;' : 'max-width:190px;'}" ${st.checked ? 'disabled' : ''} placeholder="${esc(inst.finalPlaceholder || (inst.finalKind === 'list' ? 'Ex : 1 ; 2 ; 3 ; 6' : 'Ta réponse…'))}" value="${esc(st.inpVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_PREP_DS_356.checkStep(); }">
                ${inst.finalUnit ? `<strong>${esc(inst.finalUnit)}</strong>` : ''}
                ${!st.checked ? `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356.checkStep()">Valider</button>` : ''}
              </div>`}
            ${st.fbMsg ? `<div class="d325-fb ${st.isOk ? 'is-ok' : 'is-ko'}" style="margin-top:9px;" role="status" aria-live="polite">${st.fbMsg}</div>` : ''}
            ${st.checked ? `<div style="text-align:center; margin-top:10px;"><button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_PREP_DS_356.newEx()">🎲 Exercice suivant (nouvelles données) →</button></div>` : ''}
          </div>`;
      }

      bodyHtml = `
        <h3 class="pds-cahier-h3">${esc(part.title)}</h3>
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

    // --- 4. D.S. BLANC HYBRIDE MULTI-ITEMS (SUJET A / B • 45–55 MIN) ---
    else {
      const ds = bp.ds[st.dsSub] || bp.ds.A;
      const nbItems = countDsInputs(ds);
      bodyHtml = `
        <h3 class="pds-cahier-h3">📝 D.S. blanc — ${esc(chObj.title)}</h3>
        <div style="display:flex; gap:7px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="pds-posture-btn ${st.dsSub === 'A' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._dsSub('A')">Sujet A</button>
          <button type="button" class="pds-posture-btn ${st.dsSub === 'B' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._dsSub('B')">Sujet B</button>
          <button type="button" class="btn btn-secondary" style="font-weight:800;" onclick="window.PH_PREP_DS_356.printDs()">🖨️ Imprimer le sujet</button>
        </div>

        <div class="pds-ds-sheet">
          <div style="border-bottom:1.5px solid #cbd5e1; padding-bottom:8px; margin-bottom:10px;">
            <strong style="font-size:1.02rem; color:#1e3a8a;">D.S. blanc • ${esc(chObj.title)} • Sujet ${st.dsSub} (${nbItems} questions)</strong>
            <div style="font-size:0.83rem; color:var(--text-muted,#334155); margin-top:3px;">
              Durée conseillée <strong>${esc(ds.dur)}</strong> • ${esc(ds.calc)}. <strong>Rédige toutes tes réponses sur une feuille en justifiant.</strong> Quand tu as fini, saisis uniquement tes résultats ci-dessous puis vérifie.
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:11px;">
            ${ds.exos.map((ex, idx) => {
              if (ex.kind === 'multi' && Array.isArray(ex.items)) {
                return `<div class="pds-ds-exo">
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                    <strong style="color:#6d28d9; font-size:0.93rem;">${esc(ex.title)}</strong>
                    ${st.dsChecked ? `<span class="passport-pill" style="font-size:0.75rem; background:${ex._lastOk ? '#dcfce7' : '#fef3c7'}; color:${ex._lastOk ? '#14532d' : '#92400e'};">${String(ex._lastEarned).replace('.', ',')} / ${String(ex._lastTot).replace('.', ',')} pt${ex._lastTot > 1 ? 's' : ''}</span>` : ''}
                  </div>
                  ${ex.intro ? `<div style="font-size:0.85rem; color:var(--text-muted,#334155); margin:3px 0 8px;">${ex.intro}</div>` : ''}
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
                        <input type="text" class="auto-draft-input" style="max-width:165px;" placeholder="Réponse" value="${esc(st.dsDefiVals[di] || '')}" oninput="window.PH_PREP_DS_356._defiVal(${di}, this.value)">
                        ${dit.unit ? `<strong>${esc(dit.unit)}</strong>` : ''}
                      </div>
                      ${st.dsDefiChecked ? `<div style="margin-top:4px; font-size:0.81rem; font-weight:800; color:${st.dsDefiResults[di] ? '#15803d' : '#b91c1c'};">${st.dsDefiResults[di] ? '🏆 Bravo !' : '💡 Solution :'} ${dit.corr}</div>` : ''}
                    </div>`).join('')}
                </div>
                <div style="margin-top:8px;"><button type="button" class="btn btn-secondary" style="font-weight:800;" onclick="window.PH_PREP_DS_356.checkDefi()">Vérifier le défi</button></div>`
              : `
                <div style="font-weight:800; font-size:0.9rem; margin-bottom:7px;">${ds.defi.q}</div>
                <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                  <input type="text" class="auto-draft-input" style="max-width:155px;" placeholder="Réponse défi" value="${esc(st.dsDefiVals[0] || '')}" oninput="window.PH_PREP_DS_356._defiVal(0, this.value)">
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
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Je prépare mon D.S. • ${bp.parts.length} parties${bp.isDeep ? ' (Version Approfondie • D.S. 55 min)' : ''} + D.S. A/B</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <select class="hub-select" style="max-width:225px; font-size:0.78rem;" aria-label="Choisir un chapitre" onchange="window.PH_PREP_DS_356.open(this.value, 'sommaire')">
            ${chs.map(c => {
              const d = window.PH_PREP_DS_DATA && window.PH_PREP_DS_DATA[c.id];
              return `<option value="${c.id}" ${c.id === chObj.id ? 'selected' : ''}>${d && d.isDeep ? '★★ ' : (d ? '★ ' : '')}${esc(c.tag)} — ${esc(c.title.slice(0, 21))}</option>`;
            }).join('')}
          </select>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Je prépare mon D.S." onclick="window.PH_PREP_DS_356.close()">✕ Fermer</button>
        </div>
      </div>

      <div class="pds-tabs-bar">
        <button type="button" class="pds-tab-btn ${st.tab === 'sommaire' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tab('sommaire')">Sommaire</button>
        <button type="button" class="pds-tab-btn ${st.tab === 'cours' ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tab('cours')">Cours</button>
        ${bp.parts.map((p, i) => `<button type="button" class="pds-tab-btn ${st.tab === 'part_' + i ? 'is-on' : ''}" onclick="window.PH_PREP_DS_356._tab('part_${i}')">${esc(p.title.slice(0, 22))}</button>`).join('')}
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
    newEx: () => { freshInstance(); render(); },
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
          const ok = dit.kind === 'list' ? checkListMatch(st.dsDefiVals[di], dit.ans) : checkValMatch(st.dsDefiVals[di], dit.ans, dit.tol || 0.12);
          st.dsDefiResults[di] = ok;
          if (!ok) allOk = false;
        });
      } else {
        const ok = ds.defi.kind === 'list' ? checkListMatch(st.dsDefiVals[0], ds.defi.ans) : checkValMatch(st.dsDefiVals[0], ds.defi.ans, ds.defi.tol || 0.12);
        st.dsDefiResults[0] = ok;
        allOk = ok;
      }
      beep(allOk ? 940 : 240, 0.15);
      render();
    },
    _tab: (t) => {
      st.tab = t; st.subIdx = 0; st.showCourseFold = false;
      if (t.startsWith('part_')) freshInstance();
      render();
    },
    _sub: (si) => { st.subIdx = si; freshInstance(); render(); },
    _posture: (p) => { st.posture = p; freshInstance(); render(); },
    _nextExStep: () => { st.exRevealN++; render(); },
    _toggleCourse: () => { st.showCourseFold = !st.showCourseFold; render(); },
    _toggleLegacy: () => { st.showLegacyMethod = !st.showLegacyMethod; render(); },
    _dsSub: (s) => { st.dsSub = s; st.dsChecked = false; st.dsAnswers = {}; st.dsDefiChecked = false; st.dsDefiVals = {}; st.dsDefiResults = {}; render(); },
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
      // Re-render only when exclusivity with "aucun" triggers so checkboxes update visibly
      if (isNone || on) render();
    },
    _defiVal: (idx, v) => { st.dsDefiVals[idx] = v; }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_prepare_ds_cahier_v356',
      cat: '📘 D.S.',
      icon: '📘',
      label: 'Je prépare mon D.S. (Cahier Seyès + Sous-compétences + D.S. Blancs 55 min A/B)',
      kw: 'prepare ds blanc sujet a b cahier seyes exemple aide seul mon travail',
      run: () => openModal(typeof activeChapterId !== 'undefined' ? activeChapterId : 'arithmetique', 'sommaire')
    });
  }
})();
