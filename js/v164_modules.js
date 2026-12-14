/* ==========================================================================
 * MODULES PÉDAGOGIQUES v164 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🐝 Défi Coopératif « La Ruche de Paul Hermann » (TBI — 10 alvéoles SVG)
 *   2. 📐 Manipulateurs « Pythagore par les Aires » & « Thalès Dynamique »
 *   3. 🃏 Générateur « Dominos & Cartes Flash à Découper » (PDF A4 — 12 pièces)
 *   4. ▶️ Bandeau ultra-compact « Reprendre ma séance » (Hub TBI)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function beep(freq, dur) {
    if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
    else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.45);
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1. 🐝 DÉFI COOPÉRATIF « LA RUCHE DE PAUL HERMANN » (TBI — 10 ALVÉOLES)
   * ======================================================================== */
  const ruche = {
    phase: 'setup', // setup | play | win | timeout
    durationSec: 180, // 3 min ou 5 min
    secsLeft: 180,
    selectedChIds: [], // vide = Mix 4e
    filled: 0,
    goal: 10,
    curQ: null,
    ansShown: false,
    timerId: null
  };

  function stopRucheTimer() {
    if (ruche.timerId) { clearInterval(ruche.timerId); ruche.timerId = null; }
  }

  function pickRucheQuestion() {
    const chapters = getChapters();
    const pool = ruche.selectedChIds.length
      ? chapters.filter(c => ruche.selectedChIds.includes(c.id))
      : chapters;
    const gens = [];
    pool.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) {
        ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, fn }));
      }
    });
    for (let k = 0; k < 20 && gens.length; k++) {
      const g = gens[Math.floor(Math.random() * gens.length)];
      try {
        const q = g.fn();
        if (q && q.question && q.answer) {
          return { cat: q.category || g.chTitle, question: q.question, answer: String(q.answer), detail: q.detail || '' };
        }
      } catch (e) {}
    }
    return { cat: 'Calcul mental 4e', question: 'Calcule (−4) × (−7)', answer: '28', detail: 'Produit de deux négatifs = positif.' };
  }

  function buildHiveSvg(filledCount, goalCount) {
    // 10 alvéoles en nid d'abeille (3 rangées : 3, 4, 3)
    const coords = [
      [110, 44], [176, 44], [242, 44],
      [77, 100], [143, 100], [209, 100], [275, 100],
      [110, 156], [176, 156], [242, 156]
    ];
    const hexPts = (cx, cy, r) => {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 180) * (60 * i - 30);
        pts.push(`${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`);
      }
      return pts.join(' ');
    };
    return `
      <svg viewBox="0 0 352 200" style="width:100%; max-width:340px; height:auto; display:block; margin:0 auto;" aria-label="Ruche de Paul Hermann">
        ${coords.slice(0, goalCount).map(([cx, cy], i) => {
          const isFull = i < filledCount;
          return `
            <polygon points="${hexPts(cx, cy, 31)}" fill="${isFull ? '#fbbf24' : '#f1f5f9'}" stroke="${isFull ? '#b45309' : '#94a3b8'}" stroke-width="3"/>
            <text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="${isFull ? '20' : '14'}" font-weight="900" fill="${isFull ? '#78350f' : '#64748b'}" font-family="Segoe UI, Arial, sans-serif">${isFull ? '🍯' : (i + 1)}</text>`;
        }).join('')}
      </svg>`;
  }

  function ensureRucheOverlay() {
    let ov = document.getElementById('rucheCoopOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'rucheCoopOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:368; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      document.body.appendChild(ov);
    }
    return ov;
  }

  function openRucheModal() {
    stopRucheTimer();
    ruche.phase = 'setup';
    const ov = ensureRucheOverlay();
    ov.style.display = 'flex';
    renderRucheUI();
  }

  function closeRucheModal() {
    stopRucheTimer();
    const ov = document.getElementById('rucheCoopOverlay');
    if (ov) ov.style.display = 'none';
  }

  function startRucheGame() {
    ruche.phase = 'play';
    ruche.secsLeft = ruche.durationSec;
    ruche.filled = 0;
    ruche.ansShown = false;
    ruche.curQ = pickRucheQuestion();
    stopRucheTimer();
    ruche.timerId = setInterval(() => {
      if (ruche.phase !== 'play') return;
      ruche.secsLeft--;
      if (ruche.secsLeft <= 0) {
        ruche.secsLeft = 0;
        ruche.phase = 'timeout';
        stopRucheTimer();
        beep(240, 0.3);
      }
      renderRucheUI();
    }, 1000);
    renderRucheUI();
  }

  function rucheValidateCell() {
    if (ruche.phase !== 'play') return;
    ruche.filled++;
    beep(840, 0.12);
    if (ruche.filled >= ruche.goal) {
      ruche.phase = 'win';
      stopRucheTimer();
      setTimeout(() => beep(980, 0.18), 140);
      setTimeout(() => beep(1180, 0.25), 300);
    } else {
      ruche.ansShown = false;
      ruche.curQ = pickRucheQuestion();
    }
    renderRucheUI();
  }

  function rucheSkipQuestion() {
    if (ruche.phase !== 'play') return;
    ruche.ansShown = false;
    ruche.curQ = pickRucheQuestion();
    renderRucheUI();
  }

  function renderRucheUI() {
    const ov = document.getElementById('rucheCoopOverlay');
    if (!ov || ov.style.display === 'none') return;

    const mm = String(Math.floor(ruche.secsLeft / 60)).padStart(2, '0');
    const ss = String(ruche.secsLeft % 60).padStart(2, '0');
    const chapters = getChapters();

    let bodyHtml = '';
    if (ruche.phase === 'setup') {
      bodyHtml = `
        <div style="font-size:0.9rem; font-weight:700; color:#334155;">
          Toute la classe joue <strong>ensemble contre le chrono</strong> pour remplir les <strong>10 alvéoles de miel</strong> de la Ruche de Paul Hermann !
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; font-weight:800; font-size:0.88rem;">
          <span>⏱️ Chrono collectif :</span>
          <button type="button" class="btn ${ruche.durationSec === 180 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px;" onclick="rucheSetDur(180)">3 minutes (Express)</button>
          <button type="button" class="btn ${ruche.durationSec === 300 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px;" onclick="rucheSetDur(300)">5 minutes (Standard)</button>
        </div>
        <div>
          <div style="font-size:0.82rem; font-weight:900; margin-bottom:6px;">📚 Thèmes (${ruche.selectedChIds.length ? ruche.selectedChIds.length + '/3 chapitres' : '🔀 Mix automatique sur tout le programme 4e'}) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:6px; max-height:210px; overflow-y:auto; padding:4px;">
            ${chapters.map(ch => {
              const on = ruche.selectedChIds.includes(ch.id);
              return `<button type="button" onclick="rucheToggleCh('${ch.id}')" style="text-align:left; padding:6px 9px; border-radius:9px; border:1.5px solid ${on ? '#d97706' : '#cbd5e1'}; background:${on ? '#fef3c7' : '#f8fafc'}; color:#0f172a; font-weight:800; font-size:0.78rem; cursor:pointer; font-family:inherit;">${on ? '🐝' : '⬜'} ${esc(ch.tag)} — ${esc(ch.title)}</button>`;
            }).join('')}
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="background:#d97706; border-color:#d97706; padding:10px 22px; font-size:0.96rem;" onclick="startRucheGame()">🐝 Lancer le Défi Coopératif !</button>
        </div>`;
    } else if (ruche.phase === 'play') {
      const pctTime = Math.round((ruche.secsLeft / Math.max(1, ruche.durationSec)) * 100);
      const urgent = ruche.secsLeft <= 25;
      bodyHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <span style="background:#fef3c7; border:1.8px solid #f59e0b; color:#92400e; padding:5px 14px; border-radius:999px; font-weight:900; font-size:0.95rem;">🍯 Alvéoles remplies : ${ruche.filled} / ${ruche.goal}</span>
          <span style="font-family:monospace; font-size:1.5rem; font-weight:900; padding:4px 16px; border-radius:12px; background:${urgent ? '#dc2626' : '#0f172a'}; color:#ffffff;">⏱️ ${mm}:${ss}</span>
        </div>
        <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
          <div style="height:100%; width:${pctTime}%; background:${urgent ? '#dc2626' : 'linear-gradient(90deg,#f59e0b,#16a34a)'}; transition:width 0.9s linear;"></div>
        </div>
        <div style="display:grid; grid-template-columns:minmax(250px, 0.95fr) 1.35fr; gap:16px; align-items:center;">
          <div style="background:#fffbeb; border:1.8px solid #fcd34d; border-radius:16px; padding:12px;">
            ${buildHiveSvg(ruche.filled, ruche.goal)}
          </div>
          <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:16px; padding:18px; display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="flash-cat-pill">${esc(ruche.curQ.cat)}</span>
              <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('rucheQText'), this)">🔊 Lire</button>
            </div>
            <div id="rucheQText" style="font-size:clamp(1.2rem, 2.5vw, 1.65rem); font-weight:900; color:#0f172a; line-height:1.4; text-align:center; padding:8px 0;">
              ${ruche.curQ.question}
            </div>
            ${ruche.ansShown ? `
              <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:11px; padding:10px 14px; text-align:center;">
                <div style="font-size:1.25rem; font-weight:900; color:#14532d;">✅ ${ruche.curQ.answer}</div>
                ${ruche.curQ.detail ? `<div style="font-size:0.82rem; color:#166534; font-weight:700; margin-top:3px;">${ruche.curQ.detail}</div>` : ''}
              </div>` : ''}
            <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
              ${!ruche.ansShown ? `<button type="button" class="btn btn-secondary" onclick="rucheToggleAns()">👀 Afficher la réponse</button>` : ''}
              <button type="button" class="btn btn-success" style="padding:9px 18px; font-size:0.95rem;" onclick="rucheValidateCell()">🍯 Alvéole validée ! (+1)</button>
              <button type="button" class="btn btn-secondary" onclick="rucheSkipQuestion()">⏭️ Passer</button>
            </div>
          </div>
        </div>`;
    } else {
      const won = ruche.phase === 'win';
      const used = ruche.durationSec - ruche.secsLeft;
      const uMin = Math.floor(used / 60), uSec = used % 60;
      bodyHtml = `
        <div style="background:${won ? 'linear-gradient(135deg,#fefce8,#dcfce7)' : '#fff7ed'}; border:2px solid ${won ? '#16a34a' : '#f59e0b'}; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.6rem;">${won ? '🐝🏆🍯' : '🐝⏱️'}</div>
          <div style="font-size:1.35rem; font-weight:900; color:${won ? '#14532d' : '#9a3412'};">
            ${won ? `BRAVO LA CLASSE ! Ruche remplie (${ruche.goal}/${ruche.goal}) en ${uMin} min ${String(uSec).padStart(2, '0')} s !` : `Temps écoulé ! La classe a rempli ${ruche.filled} / ${ruche.goal} alvéoles !`}
          </div>
          ${buildHiveSvg(ruche.filled, ruche.goal)}
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:6px;">
            <button type="button" class="btn btn-primary" style="background:#d97706; border-color:#d97706;" onclick="startRucheGame()">🔄 Rejouer ensemble</button>
            <button type="button" class="btn btn-secondary" onclick="openRucheModal()">⚙️ Changer les thèmes</button>
          </div>
        </div>`;
    }

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:920px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.12rem; color:#92400e;">🐝 Défi Coopératif — La Ruche de Paul Hermann</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeRucheModal()">✕ Fermer</button>
        </div>
        ${bodyHtml}
      </div>`;
  }

  /* ========================================================================
   * 2A. 📐 MANIPULATEUR « PYTHAGORE PAR LES AIRES » (a² + b² = c²)
   * ======================================================================== */
  const pyth = { a: 3, b: 4 };

  function renderPythTab() {
    const a = pyth.a, b = pyth.b;
    const a2 = a * a, b2 = b * b, c2 = a2 + b2;
    const c = Math.sqrt(c2);
    const isExact = Math.abs(c - Math.round(c)) < 1e-6;
    const cStr = isExact ? String(Math.round(c)) : c.toFixed(2).replace('.', ',');

    // Coordonnées géométriques + viewBox dynamique qui englobe toujours exactement les 3 carrés sans jamais couper
    const scale = 24;
    const A = { x: 0, y: 0 };
    const B = { x: 0, y: -a * scale };
    const C = { x: b * scale, y: 0 };

    // Carré sur [AB] (à gauche)
    const sqA = `M ${A.x},${A.y} L ${B.x},${B.y} L ${B.x - a * scale},${B.y} L ${A.x - a * scale},${A.y} Z`;
    // Carré sur [AC] (en bas)
    const sqB = `M ${A.x},${A.y} L ${C.x},${C.y} L ${C.x},${C.y + b * scale} L ${A.x},${A.y + b * scale} Z`;
    // Carré sur l'hypoténuse [BC] (vers l'extérieur haut-droite)
    const dx = C.x - B.x, dy = C.y - B.y;
    const nx = dy, ny = -dx;
    const D = { x: C.x + nx, y: C.y + ny };
    const E = { x: B.x + nx, y: B.y + ny };
    const sqC = `M ${B.x},${B.y} L ${C.x},${C.y} L ${D.x},${D.y} L ${E.x},${E.y} Z`;

    const allX = [A.x, B.x, C.x, B.x - a * scale, A.x - a * scale, D.x, E.x];
    const allY = [A.y, B.y, C.y, C.y + b * scale, A.y + b * scale, D.y, E.y];
    const pad = 22;
    const minX = Math.min(...allX) - pad;
    const maxX = Math.max(...allX) + pad;
    const minY = Math.min(...allY) - pad;
    const maxY = Math.max(...allY) + pad;
    const vbW = maxX - minX;
    const vbH = maxY - minY;
    const fSize = Math.max(13, Math.min(20, Math.round(vbW / 24)));

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:16px; flex-wrap:wrap; align-items:center; font-weight:900; font-size:0.88rem;">
          <label style="color:#1d4ed8;">🔵 Côté a = <strong>${a}</strong> <input type="range" min="2" max="8" step="1" value="${a}" oninput="mPythSet('a', this.value)"></label>
          <label style="color:#15803d;">🟢 Côté b = <strong>${b}</strong> <input type="range" min="2" max="8" step="1" value="${b}" oninput="mPythSet('b', this.value)"></label>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mPythPreset(3,4)">Triplet 3-4-5</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mPythPreset(6,8)">Triplet 6-8-10</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mPythPreset(7,4)">7 et 4</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 0.95fr; gap:14px; align-items:center;">
        <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:8px;">
          <svg viewBox="${minX.toFixed(1)} ${minY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}" style="width:100%; max-height:330px; height:auto; display:block;">
            <path d="${sqA}" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.5"/>
            <text x="${(A.x - (a * scale) / 2).toFixed(1)}" y="${(A.y - (a * scale) / 2 + fSize * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fSize}" font-weight="900" fill="#1e3a8a">a² = ${a2}</text>

            <path d="${sqB}" fill="#bbf7d0" stroke="#16a34a" stroke-width="2.5"/>
            <text x="${(A.x + (b * scale) / 2).toFixed(1)}" y="${(A.y + (b * scale) / 2 + fSize * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fSize}" font-weight="900" fill="#14532d">b² = ${b2}</text>

            <path d="${sqC}" fill="#fde68a" stroke="#d97706" stroke-width="2.5"/>
            <text x="${((B.x + C.x + D.x + E.x) / 4).toFixed(1)}" y="${((B.y + C.y + D.y + E.y) / 4 + fSize * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fSize + 1}" font-weight="900" fill="#92400e">c² = ${c2}</text>

            <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>
            <rect x="${A.x}" y="${A.y - 14}" width="14" height="14" fill="none" stroke="#dc2626" stroke-width="2.2"/>
          </svg>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:14px; padding:14px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#4338ca; text-transform:uppercase;">Égalité des Aires (Pythagore)</div>
            <div style="font-size:1.25rem; font-weight:900; font-family:monospace; color:#0f172a; margin-top:6px;">
              <span style="color:#2563eb;">${a}²</span> + <span style="color:#16a34a;">${b}²</span> = <span style="color:#d97706;">${c2}</span>
            </div>
            <div style="font-size:1rem; font-weight:800; color:#334155; margin-top:4px;">${a2} + ${b2} = ${c2}</div>
          </div>
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:14px; padding:14px; text-align:center;">
            <div style="font-size:0.76rem; font-weight:900; color:#15803d; text-transform:uppercase;">Longueur de l’hypoténuse c</div>
            <div style="font-size:1.35rem; font-weight:900; font-family:monospace; color:#14532d; margin-top:4px;">
              c = √${c2} ${isExact ? '=' : '≈'} ${cStr}
            </div>
            ${isExact ? `<div style="font-size:0.8rem; font-weight:900; color:#15803d; margin-top:4px;">⭐ Triplet pythagoricien exact (${a} ; ${b} ; ${cStr}) !</div>` : ''}
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2B. 📐 MANIPULATEUR « THALÈS DYNAMIQUE » (CURSEUR k + 3 QUOTIENTS ÉGAUX)
   * ======================================================================== */
  const thal = { k: 0.5, mode: 'emboite' }; // emboite | papillon

  function renderThalesTab() {
    const k = thal.k;
    const AB = 8, AC = 10, BC = 6;
    const AM = +(AB * k).toFixed(2);
    const AN = +(AC * k).toFixed(2);
    const MN = +(BC * k).toFixed(2);
    const fmt = (n) => String(n).replace('.', ',');

    let svgBody = '';
    if (thal.mode === 'emboite') {
      const A = { x: 240, y: 26 }, B = { x: 75, y: 215 }, C = { x: 405, y: 215 };
      const M = { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k };
      const N = { x: A.x + (C.x - A.x) * k, y: A.y + (C.y - A.y) * k };
      svgBody = `
        <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
        <polygon points="${A.x},${A.y} ${M.x},${M.y} ${N.x},${N.y}" fill="rgba(59,130,246,0.18)" stroke="none"/>
        <line x1="${M.x - 16}" y1="${M.y}" x2="${N.x + 16}" y2="${N.y}" stroke="#2563eb" stroke-width="3.2"/>
        <line x1="${B.x - 16}" y1="${B.y}" x2="${C.x + 16}" y2="${C.y}" stroke="#16a34a" stroke-width="3.2"/>
        <circle cx="${A.x}" cy="${A.y}" r="4.5" fill="#0f172a"/><text x="${A.x}" y="${A.y - 9}" text-anchor="middle" font-weight="900" font-size="14">A</text>
        <circle cx="${B.x}" cy="${B.y}" r="4.5" fill="#16a34a"/><text x="${B.x - 14}" y="${B.y + 18}" font-weight="900" font-size="14" fill="#15803d">B</text>
        <circle cx="${C.x}" cy="${C.y}" r="4.5" fill="#16a34a"/><text x="${C.x + 6}" y="${C.y + 18}" font-weight="900" font-size="14" fill="#15803d">C</text>
        <circle cx="${M.x}" cy="${M.y}" r="5" fill="#2563eb"/><text x="${M.x - 22}" y="${M.y + 4}" font-weight="900" font-size="14" fill="#1d4ed8">M</text>
        <circle cx="${N.x}" cy="${N.y}" r="5" fill="#2563eb"/><text x="${N.x + 12}" y="${N.y + 4}" font-weight="900" font-size="14" fill="#1d4ed8">N</text>`;
    } else {
      const A = { x: 240, y: 120 }, B = { x: 110, y: 218 }, C = { x: 370, y: 218 };
      const M = { x: A.x - (B.x - A.x) * k, y: A.y - (B.y - A.y) * k };
      const N = { x: A.x - (C.x - A.x) * k, y: A.y - (C.y - A.y) * k };
      svgBody = `
        <line x1="${B.x}" y1="${B.y}" x2="${M.x}" y2="${M.y}" stroke="#1e293b" stroke-width="2.4"/>
        <line x1="${C.x}" y1="${C.y}" x2="${N.x}" y2="${N.y}" stroke="#1e293b" stroke-width="2.4"/>
        <polygon points="${A.x},${A.y} ${M.x},${M.y} ${N.x},${N.y}" fill="rgba(59,130,246,0.18)"/>
        <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}" fill="rgba(22,163,74,0.12)"/>
        <line x1="${M.x + 14}" y1="${M.y}" x2="${N.x - 14}" y2="${N.y}" stroke="#2563eb" stroke-width="3.2"/>
        <line x1="${B.x - 14}" y1="${B.y}" x2="${C.x + 14}" y2="${C.y}" stroke="#16a34a" stroke-width="3.2"/>
        <circle cx="${A.x}" cy="${A.y}" r="4.5" fill="#0f172a"/><text x="${A.x + 12}" y="${A.y + 5}" font-weight="900" font-size="14">A</text>
        <circle cx="${B.x}" cy="${B.y}" r="4.5" fill="#16a34a"/><text x="${B.x - 16}" y="${B.y + 16}" font-weight="900" font-size="14" fill="#15803d">B</text>
        <circle cx="${C.x}" cy="${C.y}" r="4.5" fill="#16a34a"/><text x="${C.x + 8}" y="${C.y + 16}" font-weight="900" font-size="14" fill="#15803d">C</text>
        <circle cx="${M.x}" cy="${M.y}" r="5" fill="#2563eb"/><text x="${M.x + 10}" y="${M.y - 6}" font-weight="900" font-size="14" fill="#1d4ed8">M</text>
        <circle cx="${N.x}" cy="${N.y}" r="5" fill="#2563eb"/><text x="${N.x - 22}" y="${N.y - 6}" font-weight="900" font-size="14" fill="#1d4ed8">N</text>`;
    }

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <label style="font-weight:900; font-size:0.9rem; color:#1e3a8a;">
          🎚️ Rapport de Thalès k = <strong>${fmt(k)}</strong>
          <input type="range" min="0.25" max="0.90" step="0.05" value="${k}" style="width:180px; vertical-align:middle; margin-left:8px;" oninput="mThalSetK(this.value)">
        </label>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn ${thal.mode === 'emboite' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mThalMode('emboite')">🔺 Emboîté</button>
          <button type="button" class="btn ${thal.mode === 'papillon' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="mThalMode('papillon')">🦋 Papillon</button>
        </div>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:10px;">
        <svg viewBox="0 0 480 245" style="width:100%; max-width:520px; height:auto; display:block; margin:0 auto;">${svgBody}</svg>
      </div>

      <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #2563eb; border-radius:14px; padding:12px 16px; text-align:center;">
        <div style="font-size:0.78rem; font-weight:900; color:#1e3a8a; margin-bottom:5px;">Comme (MN) ∥ (BC), les 3 rapports sont toujours égaux à k :</div>
        <div style="font-size:1.15rem; font-weight:900; font-family:monospace; color:#0f172a;">
          AM/AB = ${fmt(AM)}/${AB} &nbsp;=&nbsp; AN/AC = ${fmt(AN)}/${AC} &nbsp;=&nbsp; MN/BC = ${fmt(MN)}/${BC} &nbsp;=&nbsp; <span style="color:#15803d; font-size:1.3rem;">${fmt(k)}</span>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 🃏 GÉNÉRATEUR « DOMINOS & CARTES FLASH À DÉCOUPER » (PDF A4 — 12 PIÈCES)
   * ======================================================================== */
  const domState = { chId: 'all', format: 'dominos' }; // dominos | cards

  function openDominosPdfModal() {
    let ov = document.getElementById('dominosPdfOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'dominosPdfOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:367; background:rgba(15,23,42,0.75); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeDominosPdfModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDominosPdfModal();
  }

  function closeDominosPdfModal() {
    const ov = document.getElementById('dominosPdfOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderDominosPdfModal() {
    const ov = document.getElementById('dominosPdfOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:680px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">🃏 Générateur « Dominos &amp; Cartes Flash à Découper » (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeDominosPdfModal()">✕ Fermer</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; font-size:0.88rem; font-weight:800;">
          <label>📚 Chapitre source :
            <select class="hub-select" style="width:100%; margin-top:4px;" onchange="domSetOpt('ch', this.value)">
              <option value="all" ${domState.chId === 'all' ? 'selected' : ''}>🔀 Mix Révisions 4e (tous les chapitres)</option>
              ${chapters.map(ch => `<option value="${esc(ch.id)}" ${domState.chId === ch.id ? 'selected' : ''}>${esc(ch.tag)} — ${esc(ch.title)}</option>`).join('')}
            </select>
          </label>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:4px;">
            <button type="button" class="btn ${domState.format === 'dominos' ? 'btn-primary' : 'btn-secondary'}" onclick="domSetOpt('fmt','dominos')">🃏 12 Dominos en boucle fermée</button>
            <button type="button" class="btn ${domState.format === 'cards' ? 'btn-primary' : 'btn-secondary'}" onclick="domSetOpt('fmt','cards')">📇 12 Cartes Flash (Q / R)</button>
          </div>
        </div>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:10px; padding:10px 12px;">
          💡 Chaque planche génère <strong>12 pièces prêtes à découper</strong> (trait pointillé ✂️) + la <strong>clé de correction en page 2</strong> pour tes ateliers en îlots (éditable avant impression, sans <code>about:blank</code>).
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printDominosPdf()">🖨️ Générer la Planche A4 (PDF)</button>
        </div>
      </div>`;
  }

  function printDominosPdf() {
    const chapters = getChapters();
    const pool = domState.chId === 'all' ? chapters : chapters.filter(c => c.id === domState.chId);
    const gens = [];
    pool.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) ch.flashGenerators.forEach(fn => gens.push(fn));
    });
    const pairs = [];
    const seen = new Set();
    let guard = 0;
    while (pairs.length < 12 && guard < 120 && gens.length) {
      guard++;
      const fn = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = fn();
        if (it && it.question && it.answer) {
          const qTxt = stripHtml(it.question);
          const aTxt = stripHtml(it.answer);
          if (qTxt.length <= 125 && !seen.has(qTxt)) {
            seen.add(qTxt);
            pairs.push({ q: it.question, a: String(it.answer), qTxt, aTxt });
          }
        }
      } catch (e) {}
    }
    if (pairs.length < 4) return;
    const chLabel = domState.chId === 'all' ? 'Mix Programme 4e' : (pool[0] ? `${pool[0].tag} — ${pool[0].title}` : '4e');

    let sheetHtml = '';
    if (domState.format === 'dominos') {
      // Boucle fermée : domino i porte [Réponse de (i-1) | Question de i]
      const dominos = pairs.map((p, i) => ({
        left: pairs[(i - 1 + pairs.length) % pairs.length].a,
        right: p.q,
        num: i + 1
      }));
      // Mélanger l'ordre d'impression pour que les élèves ne les découpent pas déjà dans l'ordre !
      const shuffled = dominos.slice().sort(() => Math.random() - 0.5);
      sheetHtml = `
        <h1 style="margin:0 0 4px 0; font-size:13pt; color:#1e3a8a;">🃏 Dominos Mathématiques à Découper (Boucle fermée • ${esc(chLabel)})</h1>
        <p style="margin:0 0 10px 0; font-size:8.6pt; color:#475569;">✂️ Découpe les ${shuffled.length} dominos sur les pointillés puis assemble la boucle en reliant chaque question à sa réponse.</p>
        <div class="dom-grid">
          ${shuffled.map(d => `
            <div class="dom-tile">
              <div class="dom-left"><div class="dom-lbl">RÉPONSE</div>${d.left}</div>
              <div class="dom-right"><div class="dom-lbl">QUESTION</div>${d.right}</div>
            </div>`).join('')}
        </div>`;
    } else {
      sheetHtml = `
        <h1 style="margin:0 0 4px 0; font-size:13pt; color:#1e3a8a;">📇 Cartes Flash Question / Réponse à Découper (${esc(chLabel)})</h1>
        <p style="margin:0 0 10px 0; font-size:8.6pt; color:#475569;">✂️ Découpe chaque bande horizontale puis plie-la au milieu pour obtenir ${pairs.length} cartes recto-verso.</p>
        <div class="dom-grid">
          ${pairs.map((p, i) => `
            <div class="dom-tile">
              <div class="dom-right"><div class="dom-lbl">❓ CARTE ${i + 1}</div>${p.q}</div>
              <div class="dom-left"><div class="dom-lbl">✅ RÉPONSE</div>${p.a}</div>
            </div>`).join('')}
        </div>`;
    }

    const corrHtml = `
      <div class="page-break">
        <h2 style="margin:0 0 8px 0; color:#1e3a8a;">✅ Clé de correction (ordre de la boucle — ${esc(chLabel)})</h2>
        <ol style="font-size:9.2pt; line-height:1.55;">
          ${pairs.map(p => `<li>${esc(p.qTxt)} &nbsp;→&nbsp; <strong>${esc(p.aTxt)}</strong></li>`).join('')}
        </ol>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Dominos & Cartes Flash — ${esc(chLabel)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm; font-size: 9pt; }
        .dom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
        .dom-tile { display: grid; grid-template-columns: 0.78fr 1.22fr; border: 1.6px dashed #334155; border-radius: 8px; overflow: hidden; min-height: 76px; page-break-inside: avoid; }
        .dom-left { background: #ecfdf5; border-right: 2px solid #0f172a; padding: 6px 8px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; font-weight: 900; color: #14532d; }
        .dom-right { background: #ffffff; padding: 6px 8px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; font-weight: 700; }
        .dom-lbl { font-size: 6.5pt; font-weight: 900; color: #64748b; letter-spacing: 0.4px; margin-bottom: 3px; }
        .flash-mini-table { width: auto; border-collapse: collapse; margin: 3px auto; font-size: 8pt; }
        .flash-mini-table td { border: 1.2px solid #334155; padding: 2px 7px; text-align: center; }
        .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.05; font-weight: 700; }
        .frac .num { border-bottom: 1.3px solid #0f172a; padding: 0 2px; }
        .page-break { page-break-before: always; }
      </style></head><body>${sheetHtml}${corrHtml}</body></html>`;

    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 4. ▶️ BANDEAU ULTRA-COMPACT « REPRENDRE MA SÉANCE » (HUB index.html)
   * ======================================================================== */
  const LAST_CH_KEY = 'ph_maths4e_last_chapter_v1';

  function saveLastChapter(chId) {
    if (!chId) return;
    try { localStorage.setItem(LAST_CH_KEY, JSON.stringify({ chId, at: Date.now() })); } catch (e) {}
  }

  function renderHubQuickStrip() {
    const host = document.getElementById('hubQuickStripV164');
    if (!host) return;
    const chapters = getChapters();
    let lastCh = null;
    try {
      const saved = JSON.parse(localStorage.getItem(LAST_CH_KEY) || 'null');
      if (saved && saved.chId) lastCh = chapters.find(c => c.id === saved.chId) || null;
    } catch (e) {}

    // Leader actuel de la Coupe des Îlots pour la classe active
    let leaderTxt = '';
    try {
      const clsId = (typeof appState !== 'undefined' && appState && appState.activeClassId) ? appState.activeClassId : '4eA';
      const cupAll = JSON.parse(localStorage.getItem('ph_maths4e_cup_islands_v1') || '{}') || {};
      const cData = cupAll[clsId];
      if (cData && Array.isArray(cData.teams) && cData.teams.length) {
        const sorted = cData.teams.slice().sort((a, b) => (b.pts || 0) - (a.pts || 0));
        if (sorted[0] && sorted[0].pts > 0) {
          leaderTxt = `🏆 Leader Îlots : ${sorted[0].name} (${sorted[0].pts} pts)`;
        }
      }
    } catch (e) {}

    if (!lastCh && !leaderTxt) {
      host.style.display = 'none';
      return;
    }

    host.style.display = 'flex';
    host.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        ${lastCh ? `
          <span style="font-size:0.82rem; font-weight:800; color:var(--text-secondary);">▶️ Dernière séance :</span>
          <strong style="font-size:0.86rem; color:var(--text-main);">${esc(lastCh.tag)} — ${esc(lastCh.title)}</strong>
          <button type="button" class="btn btn-primary" style="padding:4px 11px; font-size:0.78rem;" onclick="openChapter('${esc(lastCh.id)}')">Reprendre</button>` : ''}
      </div>
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        ${leaderTxt ? `<button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem; background:#fef3c7; border-color:#f59e0b; color:#92400e; font-weight:900;" onclick="window.openCupIslandsModal && window.openCupIslandsModal()">${esc(leaderTxt)}</button>` : ''}
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="openRucheModal()">🐝 La Ruche (Coop)</button>
      </div>`;
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES & HOOKS
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'pythagore', label: '📐 Pythagore (Aires)', render: renderPythTab });
    window.registerManipTab({ id: 'thales',    label: '📐 Thalès (Curseur)',  render: renderThalesTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_ruche', cat: '🐝 Coop',  icon: '🐝', label: 'Défi Coopératif : La Ruche de Paul Hermann (10 alvéoles)', kw: 'ruche cooperatif abeille miel paul hermann classe chrono', run: openRucheModal });
    window.registerCmdTool({ id: 'tool_pyth',  cat: '🧱 Manip', icon: '📐', label: 'Pythagore par les Aires (Carrés dynamiques a²+b²=c²)', kw: 'pythagore aires carres dynamique curseur', run: () => window.openManipLab && window.openManipLab('pythagore') });
    window.registerCmdTool({ id: 'tool_thal',  cat: '🧱 Manip', icon: '📐', label: 'Thalès Dynamique (Curseur k • Emboîté & Papillon)', kw: 'thales dynamique curseur parallele papillon', run: () => window.openManipLab && window.openManipLab('thales') });
    window.registerCmdTool({ id: 'pdf_dom',    cat: '🖨️ PDF',   icon: '🃏', label: 'Dominos & Cartes Flash à Découper (PDF A4 — 12 pièces)', kw: 'dominos cartes flash decouper ilots pdf a4', run: openDominosPdfModal });
  }

  function initV164() {
    // Wrap openChapter pour mémoriser la dernière séance
    if (typeof window.openChapter === 'function' && !window.openChapter.__v164Wrapped) {
      const origOpen = window.openChapter;
      const wrapped = function (chId) {
        saveLastChapter(chId);
        return origOpen.apply(this, arguments);
      };
      wrapped.__v164Wrapped = true;
      window.openChapter = wrapped;
    }
    // Wrap renderHub pour rafraîchir le bandeau compact
    if (typeof window.renderHub === 'function' && !window.renderHub.__v164Wrapped) {
      const origRenderHub = window.renderHub;
      const wrappedHub = function () {
        const res = origRenderHub.apply(this, arguments);
        renderHubQuickStrip();
        return res;
      };
      wrappedHub.__v164Wrapped = true;
      window.renderHub = wrappedHub;
    }
    renderHubQuickStrip();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeRucheModal();
      closeDominosPdfModal();
    }
  });

  // Expose minimal clean API
  window.openRucheModal = openRucheModal;
  window.closeRucheModal = closeRucheModal;
  window.startRucheGame = startRucheGame;
  window.rucheValidateCell = rucheValidateCell;
  window.rucheSkipQuestion = rucheSkipQuestion;
  window.rucheSetDur = (s) => { ruche.durationSec = s; renderRucheUI(); };
  window.rucheToggleAns = () => { ruche.ansShown = !ruche.ansShown; renderRucheUI(); };
  window.rucheToggleCh = (id) => {
    const i = ruche.selectedChIds.indexOf(id);
    if (i !== -1) ruche.selectedChIds.splice(i, 1);
    else { if (ruche.selectedChIds.length >= 3) ruche.selectedChIds.shift(); ruche.selectedChIds.push(id); }
    renderRucheUI();
  };

  window.mPythSet = (k, v) => { pyth[k] = Math.max(2, Math.min(8, parseInt(v, 10) || 3)); refreshManip(); };
  window.mPythPreset = (a, b) => { pyth.a = a; pyth.b = b; refreshManip(); };
  window.mThalSetK = (v) => { thal.k = Math.max(0.25, Math.min(0.9, parseFloat(v) || 0.5)); refreshManip(); };
  window.mThalMode = (m) => { thal.mode = m; refreshManip(); };

  window.openDominosPdfModal = openDominosPdfModal;
  window.closeDominosPdfModal = closeDominosPdfModal;
  window.domSetOpt = (k, v) => { if (k === 'ch') domState.chId = v; else domState.format = v; renderDominosPdfModal(); };
  window.printDominosPdf = printDominosPdf;
  window.renderHubQuickStrip = renderHubQuickStrip;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV164, 140));
  } else {
    setTimeout(initV164, 140);
  }
})();
