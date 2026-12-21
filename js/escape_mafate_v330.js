/* ==========================================================================
 * 🌀 ESCAPE GAME ÉPISODE 2 : « MISSION MAFATE & LAGON — ALERTE CYCLONE ! » (v328 / v330)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • Complète Piton de la Fournaise avec les chapitres de la 2e moitié d'année :
 *     1) Thalès (Marla) • 2) Cosinus (Col des Bœufs) • 3) Volumes ÷3 (Ravine St-Gilles)
 *     4) Probabilités 1−p (Météo) • 5) Statistiques Médiane (Pluviométrie) • 6) Scratch 360°÷n (Lagon)
 *   • Mode Complet (6 balises • 20 min) & Express (4 balises • 14 min)
 *   • Palmarès local persistant + Sync Cloud + +100 XP + Diplôme PDF A4 « Héros de Mafate »
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_escape_mafate_v1';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  function beep(freq, dur) { try { if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur); else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3); } catch (e) {} }
  function announce(msg) { try { if (typeof window.phAnnounce === 'function') window.phAnnounce(msg); } catch (e) {} }

  function normAns(s) {
    return String(s == null ? '' : s).trim().toLowerCase()
      .replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-')
      .replace(/(?:dm³|cm³|m³|dm3|cm3|m3|km|cm|mm|m|l|°|deg|degrés?|%|h|min|s)$/i, '');
  }

  function loadEscStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') return { runs: Number(p.runs) || 0, bestFullSec: Number(p.bestFullSec) || 0, bestExpressSec: Number(p.bestExpressSec) || 0, lastDate: String(p.lastDate || '') };
    } catch (e) {}
    return { runs: 0, bestFullSec: 0, bestExpressSec: 0, lastDate: '' };
  }

  function generateStations(mode) {
    // 1. Marla — Thalès (Ch. 7)
    const th = pick([
      { am: 4, ab: 12, mn: 5, bc: 15 },
      { am: 3, ab: 9,  mn: 4, bc: 12 },
      { am: 5, ab: 10, mn: 7, bc: 14 },
      { am: 6, ab: 18, mn: 4, bc: 12 }
    ]);
    const s1 = {
      id: 'marla', num: 1, place: 'Îlet de Marla (Mafate)', topic: 'Thalès (Ch. 7)', icon: '🏔️',
      digit: th.bc % 10,
      answer: String(th.bc),
      alts: [],
      q: `Pour réparer l’antenne radio de Marla, on utilise un repère parallèle au pylône : <strong>AM = ${th.am} m</strong>, <strong>AB = ${th.ab} m</strong> et <strong>MN = ${th.mn} m</strong> avec <strong>(MN) // (BC)</strong>. Quelle est la hauteur <strong>BC</strong> du pylône (en m) ?`,
      svg: `<svg viewBox="0 0 280 118" style="width:100%;max-width:280px;background:#fff;border:1px solid #cbd5e1;border-radius:10px;"><polygon points="36,102 244,102 244,18" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/><line x1="120" y1="102" x2="120" y2="68" stroke="#ea580c" stroke-width="2.6"/><text x="24" y="106" font-size="11" font-weight="900">A</text><text x="116" y="114" font-size="10.5" font-weight="900">M</text><text x="240" y="114" font-size="10.5" font-weight="900">B</text><text x="112" y="62" font-size="10.5" font-weight="900" fill="#ea580c">N (${th.mn}m)</text><text x="234" y="16" font-size="11" font-weight="900" fill="#dc2626">C (?)</text></svg>`,
      hint: `Thalès : AM / AB = MN / BC → ${th.am} / ${th.ab} = ${th.mn} / BC → produit en croix !`,
      explain: `BC = (${th.ab} × ${th.mn}) ÷ ${th.am} = ${th.bc} m.`
    };

    // 2. Col des Bœufs — Cosinus (Ch. 11) — angle 60° exact (cos 60° = 0,5 !)
    const hyp = pick([14, 16, 18, 20, 24, 30]);
    const adj = hyp / 2;
    const s2 = {
      id: 'col', num: 2, place: 'Col des Bœufs', topic: 'Cosinus (Ch. 11)', icon: '🚁',
      digit: adj % 10,
      answer: String(adj),
      alts: [],
      q: `Un hélicoptère tend un câble de <strong>${hyp} m</strong> formant un angle de <strong>60°</strong> avec le sol horizontal (on rappelle <strong>cos(60°) = 0,5</strong>). Quelle est la distance horizontale au sol (côté adjacent, en m) ?`,
      svg: `<svg viewBox="0 0 280 112" style="width:100%;max-width:280px;background:#fff;border:1px solid #cbd5e1;border-radius:10px;"><polygon points="48,94 226,94 226,20" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/><rect x="214" y="82" width="12" height="12" fill="none" stroke="#15803d" stroke-width="1.8"/><text x="128" y="48" font-size="11" font-weight="900" fill="#dc2626">Câble = ${hyp} m</text><text x="86" y="88" font-size="10.5" font-weight="900" fill="#ea580c">60°</text><text x="142" y="108" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">Adjacent = ? m</text></svg>`,
      hint: 'Adjacent = Hypoténuse × cos(60°) = Hypoténuse × 0,5 !',
      explain: `Adjacent = ${hyp} × 0,5 = ${adj} m.`
    };

    // 3. Ravine Saint-Gilles — Volumes ÷ 3 (Ch. 10)
    const side = pick([4, 5, 6]);
    const h = pick([6, 9, 12]);
    const vol = (side * side * h) / 3;
    const s3 = {
      id: 'ravine', num: 3, place: 'Bassin de Saint-Gilles', topic: 'Volumes ÷ 3 (Ch. 10)', icon: '💧',
      digit: vol % 10,
      answer: String(vol),
      alts: [],
      q: `Un pluviomètre géant en forme de <strong>pyramide à base carrée</strong> a un côté de <strong>${side} dm</strong> et une hauteur de <strong>${h} dm</strong>. Quel est son volume exact en <strong>litres</strong> (rappel : 1 dm³ = 1 L) ?`,
      svg: `<svg viewBox="0 0 260 112" style="width:100%;max-width:260px;background:#fff;border:1px solid #cbd5e1;border-radius:10px;"><polygon points="130,14 78,86 152,98 192,72" fill="#ede9fe" stroke="#7c3aed" stroke-width="2"/><line x1="130" y1="14" x2="130" y2="82" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/><text x="140" y="54" font-size="10.5" font-weight="900" fill="#dc2626">h = ${h} dm</text><text x="122" y="108" text-anchor="middle" font-size="10" font-weight="900" fill="#5b21b6">base ${side}×${side} dm</text></svg>`,
      hint: `Volume pyramide = (Aire base × hauteur) ÷ 3 = (${side * side} × ${h}) ÷ 3 !`,
      explain: `V = (${side * side} × ${h}) ÷ 3 = ${vol} dm³ = ${vol} L.`
    };

    // 4. Météo Cyclone — Probabilité contraire (Ch. 9)
    const pRain = pick([20, 25, 30, 35, 40, 65, 70]);
    const pDry = 100 - pRain;
    const s4 = {
      id: 'meteo', num: 4, place: 'Station Météo France', topic: 'Probabilités (Ch. 9)', icon: '🌀',
      digit: pDry % 10,
      answer: String(pDry),
      alts: [String(pDry / 100), String(pDry / 100).replace('.', ',')],
      q: `Le modèle cyclonique estime à <strong>${pRain} %</strong> la probabilité que le vent dépasse 120 km/h sur le littoral. Quelle est la probabilité (en <strong>%</strong>) de l’<strong>événement contraire</strong> (vent &lt; 120 km/h) ?`,
      svg: '',
      hint: `p(contraire) = 100 % − ${pRain} % !`,
      explain: `100 % − ${pRain} % = ${pDry} %.`
    };

    // 5. Pluviométrie — Médiane (Ch. 8)
    const medSet = pick([
      { raw: [42, 18, 55, 29, 34], sorted: [18, 29, 34, 42, 55], med: 34 },
      { raw: [60, 25, 48, 32, 41], sorted: [25, 32, 41, 48, 60], med: 41 },
      { raw: [19, 52, 28, 45, 37], sorted: [19, 28, 37, 45, 52], med: 37 }
    ]);
    const s5 = {
      id: 'pluie', num: 5, place: 'Capteur Pluviométrique', topic: 'Statistiques (Ch. 8)', icon: '🌧️',
      digit: medSet.med % 10,
      answer: String(medSet.med),
      alts: [],
      q: `Les 5 relevés horaires de pluie (en mm) sont : <strong>${medSet.raw.join(' ; ')}</strong>. Quelle est la <strong>médiane</strong> de cette série (en mm) ?`,
      svg: '',
      hint: `Range d’abord les 5 nombres dans l’ordre croissant (${medSet.sorted.join(' ≤ ')}) puis prends la valeur centrale !`,
      explain: `Série rangée : ${medSet.sorted.join(' ≤ ')} → Médiane = ${medSet.med} mm.`
    };

    // 6. Drone du Lagon — Scratch Tortue (Ch. 18)
    const poly = pick([
      { name: 'hexagone régulier (6 côtés)', n: 6, ang: 60 },
      { name: 'pentagone régulier (5 côtés)', n: 5, ang: 72 },
      { name: 'triangle équilatéral (3 côtés)', n: 3, ang: 120 },
      { name: 'octogone régulier (8 côtés)', n: 8, ang: 45 }
    ]);
    const s6 = {
      id: 'lagon', num: 6, place: 'Lagon de l’Ermitage', topic: 'Scratch Tortue (Ch. 18)', icon: '🐢',
      digit: poly.ang % 10,
      answer: String(poly.ang),
      alts: [],
      q: `Le drone de surveillance doit survoler le lagon en traçant un <strong>${poly.name}</strong> fermé avec la boucle <em>Répéter ${poly.n} fois [ Avancer ; Tourner de ? ° ]</em>. De quel <strong>angle extérieur</strong> (en °) doit-il tourner à chaque sommet ?`,
      svg: '',
      hint: `Un tour complet vaut 360° → divise 360° par le nombre de côtés (${poly.n}) !`,
      explain: `360° ÷ ${poly.n} = ${poly.ang}°.`
    };

    return mode === 'express' ? [s1, s2, s3, s4] : [s1, s2, s3, s4, s5, s6];
  }

  const st = {
    mode: 'full', timed: true, phase: 'intro', curIdx: 0,
    remSec: 1200, startedSec: 1200, timerId: null, victoryTimeoutId: null,
    stations: [], solved: {}, hintsUsed: {}, totalHints: 0, fb: '', fbOk: false, val: ''
  };

  function _stopTimer() {
    if (st.timerId) { clearInterval(st.timerId); st.timerId = null; }
    if (st.victoryTimeoutId) { clearTimeout(st.victoryTimeoutId); st.victoryTimeoutId = null; }
  }
  function _fmtClock(sec) { const m = Math.floor(sec / 60), s = sec % 60; return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; }

  function startMission() {
    _stopTimer();
    st.stations = generateStations(st.mode);
    st.curIdx = 0; st.solved = {}; st.hintsUsed = {}; st.totalHints = 0; st.fb = ''; st.fbOk = false; st.val = '';
    st.remSec = (st.mode === 'express' ? 14 : 20) * 60;
    st.startedSec = st.remSec;
    st.phase = 'play';
    if (st.timed) {
      st.timerId = setInterval(() => {
        st.remSec = Math.max(0, st.remSec - 1);
        const clk = document.getElementById('phMafClock');
        if (clk) clk.textContent = _fmtClock(st.remSec);
        if (st.remSec <= 0) _stopTimer();
      }, 1000);
    }
    beep(660, 0.12); renderUI();
  }

  function checkCurrent() {
    const cur = st.stations[st.curIdx];
    if (!cur) return;
    const inp = document.getElementById('phMafInput');
    st.val = inp ? inp.value.trim() : '';
    if (!st.val) return;
    const accepted = [cur.answer, ...(cur.alts || [])].map(normAns);
    if (accepted.includes(normAns(st.val))) {
      st.solved[cur.id] = true; st.fbOk = true;
      st.fb = `✅ Balise #${cur.num} sécurisée ! ${cur.explain}`;
      beep(880, 0.15); announce(`Balise ${cur.num} sécurisée`);
      if (st.stations.every(s => st.solved[s.id])) {
        if (st.victoryTimeoutId) clearTimeout(st.victoryTimeoutId);
        st.victoryTimeoutId = setTimeout(() => { st.victoryTimeoutId = null; finishVictory(); }, 900);
      }
    } else {
      st.fbOk = false;
      st.fb = `❌ Signal refusé par la balise #${cur.num}. Vérifie ton calcul ou ouvre l’indice !`;
      beep(220, 0.14);
    }
    renderUI();
  }

  function finishVictory() {
    _stopTimer();
    st.phase = 'victory';
    beep(960, 0.2); announce('Mission Mafate et Lagon accomplie !');
    try {
      const esS = loadEscStats();
      esS.runs++;
      esS.lastDate = new Date().toLocaleDateString('fr-FR');
      if (st.timed && st.startedSec > 0) {
        const elapsed = Math.max(10, st.startedSec - st.remSec);
        if (st.mode === 'express') esS.bestExpressSec = esS.bestExpressSec ? Math.min(esS.bestExpressSec, elapsed) : elapsed;
        else esS.bestFullSec = esS.bestFullSec ? Math.min(esS.bestFullSec, elapsed) : elapsed;
      }
      localStorage.setItem(LS_KEY, JSON.stringify(esS));
      if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(2);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_escape_mafate', 100, 100);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('ESCAPE_MAFATE', st.mode.toUpperCase(), st.stations.length, st.stations.length, 100);
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
    renderUI();
  }

  function printDiploma() {
    const code = st.stations.map(s => s.digit).join(' ');
    const stuName = (typeof window.loadStudentDisplayName === 'function' && window.loadStudentDisplayName()) || 'Élève de 4e';
    const today = new Date().toLocaleDateString('fr-FR');
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Diplôme Escape Game Mafate & Lagon</title>
      <style>@page{size:A4 landscape;margin:12mm;}body{font-family:'Segoe UI',Arial,sans-serif;text-align:center;color:#0f172a;border:6px double #0284c7;border-radius:20px;padding:34px;margin:0;background:#f0f9ff;-webkit-print-color-adjust:exact;print-color-adjust:exact;}h1{color:#0369a1;font-size:28pt;margin:10px 0;}.code{display:inline-block;font-family:monospace;font-size:24pt;font-weight:900;background:#0f172a;color:#38bdf8;padding:10px 24px;border-radius:14px;letter-spacing:6px;margin:12px 0;}</style>
    </head><body>
      <div style="font-size:44pt;">🌀🏝️🏆</div>
      <div style="font-size:11pt;font-weight:900;color:#0369a1;text-transform:uppercase;">Collège Paul Hermann • Mathématiques 4<sup>e</sup> • Escape Game Épisode 2</div>
      <h1>DIPLÔME — HÉROS DE MAFATE &amp; DU LAGON</h1>
      <p style="font-size:14pt;">Décerné à <strong>${esc(stuName)}</strong> pour avoir sécurisé les <strong>${st.stations.length} balises</strong> face au cyclone !</p>
      <div class="code">${code}</div>
      <p style="font-size:11pt;color:#334155;">Thalès • Cosinus • Volumes • Probabilités • Statistiques • Scratch Tortue — ${today}</p>
    </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=660');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 250); }
  }

  function renderUI() {
    const ov = document.getElementById('phEscapeMafateOverlay');
    if (!ov) return;
    if (st.phase === 'intro') {
      const esS = loadEscStats();
      const rec = st.mode === 'express' ? esS.bestExpressSec : esS.bestFullSec;
      ov.innerHTML = `<div class="ph-maf-card" style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:680px; width:100%; padding:22px 24px; box-shadow:0 26px 65px rgba(0,0,0,0.55); border:2.5px solid #0284c7; display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="background:#e0f2fe; color:#0369a1; border:1.5px solid #38bdf8; padding:3px 11px; border-radius:999px; font-size:0.74rem; font-weight:900; text-transform:uppercase;">🌀 Escape Game Épisode 2 — La Réunion</span>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Escape Game Mafate" onclick="window.PH_ESCAPE_MAFATE_330.close()">✕</button>
        </div>
        <div style="text-align:center;">
          <div style="font-size:2.6rem; line-height:1;">🌀🏝️</div>
          <h2 style="margin:6px 0 4px; font-size:1.42rem; color:#0369a1;">Mission Mafate &amp; Lagon — Alerte Cyclone !</h2>
          <p style="margin:0; font-size:0.9rem; color:#334155; font-weight:600; line-height:1.5;">Un cyclone approche des côtes de La Réunion. Calibre les balises de secours (de Marla au Lagon de l’Ermitage) pour composer le <strong>code d’évacuation final</strong> !</p>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:9px;">
          <button type="button" onclick="window.PH_ESCAPE_MAFATE_330._set('mode','full')" style="padding:11px 12px; border-radius:13px; border:2px solid ${st.mode === 'full' ? '#0284c7' : '#cbd5e1'}; background:${st.mode === 'full' ? '#e0f2fe' : '#f8fafc'}; text-align:left; cursor:pointer; font-family:inherit;">
            <strong style="font-size:0.92rem; color:#0369a1;">🌀 Mission Complète (6 balises)</strong>
            <div style="font-size:0.76rem; color:#475569; font-weight:700; margin-top:2px;">Thalès, Cosinus, Volumes, Probas, Stats, Scratch (20 min)</div>
          </button>
          <button type="button" onclick="window.PH_ESCAPE_MAFATE_330._set('mode','express')" style="padding:11px 12px; border-radius:13px; border:2px solid ${st.mode === 'express' ? '#16a34a' : '#cbd5e1'}; background:${st.mode === 'express' ? '#f0fdf4' : '#f8fafc'}; text-align:left; cursor:pointer; font-family:inherit;">
            <strong style="font-size:0.92rem; color:#15803d;">🌱 Mission Express (4 balises)</strong>
            <div style="font-size:0.76rem; color:#475569; font-weight:700; margin-top:2px;">Thalès, Cosinus, Volumes &amp; Probabilités (14 min)</div>
          </button>
        </div>
        <label style="display:flex; align-items:center; justify-content:center; gap:8px; font-size:0.84rem; font-weight:800; color:#334155; cursor:pointer;">
          <input type="checkbox" ${st.timed ? 'checked' : ''} onchange="window.PH_ESCAPE_MAFATE_330._set('timed', this.checked)" style="width:16px; height:16px;">
          <span>⏱️ Activer le compte à rebours</span>
        </label>
        ${esS.runs ? `<div style="text-align:center; font-size:0.8rem; font-weight:800; color:#15803d; background:#f0fdf4; border:1px solid #86efac; border-radius:9px; padding:6px 10px;">🏅 Palmarès local : <strong>${esS.runs}</strong> mission${esS.runs > 1 ? 's' : ''} réussie${esS.runs > 1 ? 's' : ''}${rec ? ` • Record : <strong>${_fmtClock(rec)}</strong>` : ''}</div>` : ''}
        <button type="button" class="btn btn-primary" style="padding:12px; font-size:1.05rem; font-weight:900; background:linear-gradient(135deg,#0284c7,#1d4ed8); border:none;" onclick="window.PH_ESCAPE_MAFATE_330.start()">🚀 LANCER LA MISSION !</button>
      </div>`;
      return;
    }

    if (st.phase === 'victory') {
      const code = st.stations.map(s => s.digit).join(' ');
      ov.innerHTML = `<div class="ph-maf-card" style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:640px; width:100%; padding:24px; box-shadow:0 26px 65px rgba(0,0,0,0.55); border:3px solid #16a34a; text-align:center; display:flex; flex-direction:column; gap:13px; align-items:center;">
        <div style="font-size:3rem;">🏆🌀</div>
        <h2 style="margin:0; font-size:1.45rem; color:#14532d;">MISSION ACCOMPLIE — MAFATE &amp; LAGON SÉCURISÉS !</h2>
        <div style="font-family:monospace; font-size:1.9rem; font-weight:900; letter-spacing:6px; background:#0f172a; color:#38bdf8; padding:10px 24px; border-radius:14px;">${code}</div>
        <div style="font-size:0.9rem; font-weight:800; color:#15803d;">⭐ +100 XP enregistrés • ${st.totalHints} indice${st.totalHints > 1 ? 's' : ''} utilisé${st.totalHints > 1 ? 's' : ''}</div>
        <div style="display:flex; gap:9px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_ESCAPE_MAFATE_330.diploma()">🖨️ Imprimer mon Diplôme PDF</button>
          <button type="button" class="btn btn-primary" onclick="window.PH_ESCAPE_MAFATE_330.start()">🔄 Rejouer (nouvelles données)</button>
          <button type="button" class="btn btn-secondary" onclick="window.PH_ESCAPE_MAFATE_330.close()">✕ Fermer</button>
        </div>
      </div>`;
      return;
    }

    const cur = st.stations[st.curIdx];
    const isCurSolved = !!st.solved[cur.id];
    const solvedN = Object.keys(st.solved).length;
    ov.innerHTML = `<div class="ph-maf-card" style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:740px; width:100%; max-height:94vh; overflow:auto; padding:18px 20px; box-shadow:0 26px 65px rgba(0,0,0,0.55); border:2.5px solid #0284c7; display:flex; flex-direction:column; gap:11px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
        <strong style="font-size:1.02rem; color:#0369a1;">🌀 Mission Mafate &amp; Lagon (${solvedN}/${st.stations.length})</strong>
        <div style="display:flex; gap:8px; align-items:center;">
          ${st.timed ? `<span id="phMafClock" style="font-family:monospace; font-size:0.95rem; font-weight:900; background:#0f172a; color:#38bdf8; padding:3px 10px; border-radius:999px;">${_fmtClock(st.remSec)}</span>` : ''}
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="window.PH_ESCAPE_MAFATE_330.close()">✕ Quitter</button>
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center;">
        ${st.stations.map((s, idx) => {
          const ok = !!st.solved[s.id];
          return `<button type="button" onclick="window.PH_ESCAPE_MAFATE_330._goto(${idx})" style="padding:5px 10px; border-radius:10px; border:2px solid ${idx === st.curIdx ? '#0284c7' : (ok ? '#16a34a' : '#cbd5e1')}; background:${ok ? '#dcfce7' : (idx === st.curIdx ? '#e0f2fe' : '#f8fafc')}; color:#0f172a; font-weight:900; font-size:0.78rem; cursor:pointer; font-family:inherit;">${s.icon} #${s.num} ${ok ? `(${s.digit})` : ''}</button>`;
        }).join('')}
      </div>
      <div style="background:#f0f9ff; border:1.5px solid #7dd3fc; border-left:5px solid #0284c7; border-radius:13px; padding:11px 14px;">
        <div style="font-size:0.74rem; font-weight:900; color:#0369a1; text-transform:uppercase;">${cur.icon} Balise #${cur.num} — ${esc(cur.place)} • ${esc(cur.topic)}</div>
        <div style="font-size:0.96rem; font-weight:800; line-height:1.45; margin-top:4px; color:#0f172a;">${cur.q}</div>
      </div>
      ${cur.svg ? `<div style="text-align:center;">${cur.svg}</div>` : ''}
      ${!isCurSolved ? `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phMafInput" class="auto-draft-input" aria-label="Réponse balise ${cur.num}" style="max-width:190px;" placeholder="Ta réponse…" value="${esc(st.val)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_ESCAPE_MAFATE_330.check(); }">
          <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_ESCAPE_MAFATE_330.check()">✅ Valider la balise</button>
          <button type="button" class="btn btn-secondary" onclick="window.PH_ESCAPE_MAFATE_330._hint()">💡 Indice</button>
        </div>` : `
        <div style="text-align:center;">
          <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_ESCAPE_MAFATE_330._nextUnsolved()">Balise suivante →</button>
        </div>`}
      ${st.hintsUsed[cur.id] ? `<div style="background:#fffbeb; border:1.4px solid #fcd34d; border-radius:9px; padding:7px 11px; font-size:0.82rem; font-weight:700; color:#78350f;">💡 ${esc(cur.hint)}</div>` : ''}
      ${st.fb ? `<div style="padding:9px 12px; border-radius:11px; font-size:0.86rem; font-weight:800; background:${st.fbOk ? '#dcfce7' : '#fef2f2'}; color:${st.fbOk ? '#14532d' : '#991b1b'}; border:1.6px solid ${st.fbOk ? '#16a34a' : '#f87171'};">${st.fb}</div>` : ''}
    </div>`;
  }

  function closeModal() { _stopTimer(); const ov = document.getElementById('phEscapeMafateOverlay'); if (ov) ov.style.display = 'none'; }
  function openModal(mode) {
    if (mode === 'express' || mode === 'full') st.mode = mode;
    st.phase = 'intro'; _stopTimer();
    let ov = document.getElementById('phEscapeMafateOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phEscapeMafateOverlay';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Escape Game Mission Mafate et Lagon');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:506; background:rgba(15,23,42,0.88); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex'; renderUI();
  }

  window.PH_ESCAPE_MAFATE_330 = {
    open: openModal, close: closeModal, start: startMission, check: checkCurrent, diploma: printDiploma,
    _set: (k, v) => { st[k] = v; renderUI(); },
    _goto: (i) => { st.curIdx = i; st.fb = ''; st.val = ''; renderUI(); },
    _hint: () => {
      const cur = st.stations[st.curIdx];
      if (cur && !st.hintsUsed[cur.id]) { st.hintsUsed[cur.id] = true; st.totalHints++; }
      renderUI();
    },
    _nextUnsolved: () => {
      const next = st.stations.findIndex(s => !st.solved[s.id]);
      if (next !== -1) { st.curIdx = next; st.fb = ''; st.val = ''; renderUI(); }
      else finishVictory();
    }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_escape_mafate_v330',
      cat: '🌀 Escape',
      icon: '🌀',
      label: 'Escape Game Épisode 2 : Mission Mafate & Lagon (Thalès, Cosinus, Volumes, Probas, Stats, Scratch)',
      kw: 'escape game mafate lagon cyclone episode 2 thales cosinus volumes probas stats scratch',
      run: () => openModal('full')
    });
  }
})();
