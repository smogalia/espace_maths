/* ==========================================================================
 * MODULES PÉDAGOGIQUES v168 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🧊 Manipulateur « Volumes Pyramide & Cône (÷ 3) » (Ch. 10 Espace)
 *   2. 🚗 Manipulateur « Vitesse v = d/t & Durées » (Ch. 13 Grandeurs composées)
 *   3. ⏱️ « Chronomètre d’Atelier & Feu Sonore / Consigne » (TBI)
 *   4. 📄 Générateur « Contrôle Commun / Mini-Brevet (/20 PDF) »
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
   * 1A. 🧊 MANIPULATEUR « VOLUMES PYRAMIDE & CÔNE (÷ 3) » (CH. 10 ESPACE)
   * ======================================================================== */
  const volSt = {
    shape: 'pyramide', // pyramide | cone
    baseA: 6,          // côté du carré (cm) ou rayon R (cm)
    h: 9               // hauteur (cm)
  };

  function renderVolumesTab() {
    const isPyr = volSt.shape === 'pyramide';
    const a = volSt.baseA;
    const h = volSt.h;
    const baseArea = isPyr ? (a * a) : (Math.PI * a * a);
    const fullVol = baseArea * h;
    const thirdVol = fullVol / 3;
    const fmt = (n, d = 1) => {
      const r = Math.round(n * Math.pow(10, d)) / Math.pow(10, d);
      return r.toLocaleString('fr-FR', { maximumFractionDigits: d });
    };

    // SVG comparatif Pavé vs Pyramide OU Cylindre vs Cône
    const svgDiagram = isPyr ? `
      <svg viewBox="0 0 460 190" style="width:100%; height:auto; display:block;">
        <!-- Pavé droit (gauche) -->
        <g transform="translate(26,18)">
          <rect x="20" y="42" width="110" height="100" fill="rgba(59,130,246,0.16)" stroke="#2563eb" stroke-width="2.2"/>
          <polygon points="20,42 54,18 164,18 130,42" fill="rgba(59,130,246,0.26)" stroke="#2563eb" stroke-width="2.2"/>
          <polygon points="130,42 164,18 164,118 130,142" fill="rgba(37,99,235,0.22)" stroke="#2563eb" stroke-width="2.2"/>
          <line x1="20" y1="142" x2="54" y2="118" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4,4"/>
          <line x1="54" y1="18" x2="54" y2="118" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4,4"/>
          <line x1="54" y1="118" x2="164" y2="118" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4,4"/>
          <text x="86" y="164" text-anchor="middle" font-size="12" font-weight="900" fill="#1e3a8a">Pavé droit : ${fmt(fullVol, 0)} cm³</text>
        </g>
        <text x="230" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="#d97706">÷ 3 →</text>
        <!-- Pyramide (droite) -->
        <g transform="translate(256,18)">
          <polygon points="20,142 130,142 164,118 54,118" fill="rgba(245,158,11,0.24)" stroke="#d97706" stroke-width="2.2"/>
          <polygon points="92,18 20,142 130,142" fill="rgba(245,158,11,0.3)" stroke="#b45309" stroke-width="2.4"/>
          <polygon points="92,18 130,142 164,118" fill="rgba(217,119,6,0.24)" stroke="#b45309" stroke-width="2.4"/>
          <line x1="92" y1="18" x2="54" y2="118" stroke="#b45309" stroke-width="1.6" stroke-dasharray="4,4"/>
          <line x1="92" y1="18" x2="92" y2="130" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5,3"/>
          <text x="102" y="88" font-size="11" font-weight="900" fill="#dc2626">h=${h}</text>
          <text x="92" y="164" text-anchor="middle" font-size="12" font-weight="900" fill="#92400e">Pyramide : ${fmt(thirdVol, 1)} cm³</text>
        </g>
      </svg>` : `
      <svg viewBox="0 0 460 190" style="width:100%; height:auto; display:block;">
        <!-- Cylindre (gauche) -->
        <g transform="translate(26,18)">
          <ellipse cx="86" cy="30" rx="58" ry="18" fill="rgba(59,130,246,0.25)" stroke="#2563eb" stroke-width="2.2"/>
          <path d="M28,30 L28,132 A58,18 0 0,0 144,132 L144,30" fill="rgba(59,130,246,0.16)" stroke="#2563eb" stroke-width="2.2"/>
          <ellipse cx="86" cy="132" rx="58" ry="18" fill="none" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4,4"/>
          <text x="86" y="166" text-anchor="middle" font-size="12" font-weight="900" fill="#1e3a8a">Cylindre : ≈ ${fmt(fullVol, 1)} cm³</text>
        </g>
        <text x="230" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="#d97706">÷ 3 →</text>
        <!-- Cône (droite) -->
        <g transform="translate(256,18)">
          <ellipse cx="86" cy="132" rx="58" ry="18" fill="rgba(245,158,11,0.28)" stroke="#b45309" stroke-width="2.2"/>
          <polygon points="86,18 28,132 144,132" fill="rgba(245,158,11,0.25)" stroke="#b45309" stroke-width="2.4"/>
          <line x1="86" y1="18" x2="86" y2="132" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5,3"/>
          <line x1="86" y1="132" x2="144" y2="132" stroke="#16a34a" stroke-width="2.2"/>
          <text x="115" y="128" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">R=${a}</text>
          <text x="72" y="84" font-size="11" font-weight="900" fill="#dc2626">h=${h}</text>
          <text x="86" y="166" text-anchor="middle" font-size="12" font-weight="900" fill="#92400e">Cône : ≈ ${fmt(thirdVol, 1)} cm³</text>
        </g>
      </svg>`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn ${isPyr ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mVolShape('pyramide')">🔺 Pyramide (base carrée)</button>
          <button type="button" class="btn ${!isPyr ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mVolShape('cone')">🍦 Cône de révolution</button>
        </div>
        <div style="display:flex; gap:14px; flex-wrap:wrap; font-weight:900; font-size:0.84rem;">
          <label>${isPyr ? 'Côté c' : 'Rayon R'} = <strong>${a} cm</strong> <input type="range" min="2" max="12" step="1" value="${a}" oninput="mVolSet('a',this.value)"></label>
          <label>Hauteur h = <strong>${h} cm</strong> <input type="range" min="3" max="15" step="1" value="${h}" oninput="mVolSet('h',this.value)"></label>
        </div>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:8px;">
        ${svgDiagram}
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px;">
        <div style="background:#fef3c7; border:1.8px solid #f59e0b; border-radius:12px; padding:11px 14px;">
          <div style="font-size:0.74rem; font-weight:900; color:#92400e;">FORMULE DU VOLUME (÷ 3)</div>
          <div style="font-size:0.95rem; font-weight:900; color:#0f172a; margin-top:4px; font-family:monospace;">
            V = (Aire base × h) ÷ 3
          </div>
          <div style="font-size:0.86rem; font-weight:800; color:#78350f; margin-top:3px;">
            ${isPyr ? `(${a}×${a} × ${h}) ÷ 3 = <strong>${fmt(thirdVol, 1)} cm³</strong>` : `(π × ${a}² × ${h}) ÷ 3 ≈ <strong>${fmt(thirdVol, 1)} cm³</strong>`}
          </div>
        </div>
        <div style="background:#ecfdf5; border:1.8px solid #16a34a; border-radius:12px; padding:11px 14px;">
          <div style="font-size:0.74rem; font-weight:900; color:#15803d;">🍯 CONVERSIONS CONTENANCE (1 L = 1 000 cm³)</div>
          <div style="font-size:0.95rem; font-weight:900; color:#14532d; margin-top:4px;">
            ${fmt(thirdVol, 1)} cm³ = ${fmt(thirdVol / 1000, 3)} dm³ = <strong>${fmt(thirdVol / 1000, 3)} L</strong> (${fmt(thirdVol / 10, 1)} cL)
          </div>
          <div style="font-size:0.75rem; font-weight:700; color:#166534; margin-top:2px;">
            💡 Il faut exactement 3 ${isPyr ? 'pyramides' : 'cônes'} pour remplir 1 ${isPyr ? 'pavé droit' : 'cylindre'} de même base et même hauteur !
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 1B. 🚗 MANIPULATEUR « VITESSE v = d/t & DURÉES » (CH. 13 — LA RÉUNION)
   * ======================================================================== */
  const vitSt = { distKm: 45, hours: 0, mins: 45, routeLabel: 'Route des Tamarins (St-Pierre → St-Paul)' };

  function renderVitesseTab() {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    const totalMins = Math.max(1, vitSt.hours * 60 + vitSt.mins);
    const decHours = totalMins / 60;
    const speedKmh = vitSt.distKm / decHours;
    const speedMs = speedKmh / 3.6;
    const fmt = (n, d = 2) => (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('fr-FR', { maximumFractionDigits: d });

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <strong style="font-size:0.86rem; color:#1e3a8a;">🏝️ Trajets La Réunion :</strong>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mVitPreset(45,0,45,'Route des Tamarins (St-Pierre → St-Paul)')">🚗 Tamarins (45 km • 45 min)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mVitPreset(84,1,30,'Route du Littoral (St-Pierre → St-Denis)')">🌊 Littoral (84 km • 1 h 30)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="mVitPreset(36,1,12,'Montée vers le Volcan (36 km • 1 h 12)')">🌋 Volcan (36 km • 1 h 12)</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(215px, 1fr)); gap:10px; background:#ffffff; border:1.6px solid #cbd5e1; border-radius:14px; padding:13px;">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <label style="font-size:0.84rem; font-weight:900; color:#1d4ed8;">📏 Distance d (km)</label>
            <input type="number" min="0.5" max="1000" step="0.5" value="${vitSt.distKm}" class="hub-input" style="width:76px; padding:3px 7px; font-weight:900; text-align:center;" onchange="mVitSet('d',this.value)">
          </div>
          <input type="range" min="1" max="200" step="1" value="${Math.min(200, Math.max(1, Math.round(vitSt.distKm)))}" style="width:100%;" oninput="mVitSet('d',this.value)">
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <label style="font-size:0.84rem; font-weight:900; color:#15803d;">⏱️ Heures (h)</label>
            <input type="number" min="0" max="24" step="1" value="${vitSt.hours}" class="hub-input" style="width:68px; padding:3px 7px; font-weight:900; text-align:center;" onchange="mVitSet('h',this.value)">
          </div>
          <input type="range" min="0" max="6" step="1" value="${Math.min(6, vitSt.hours)}" style="width:100%;" oninput="mVitSet('h',this.value)">
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <label style="font-size:0.84rem; font-weight:900; color:#b45309;">⏱️ Minutes (min)</label>
            <input type="number" min="0" max="59" step="1" value="${vitSt.mins}" class="hub-input" style="width:68px; padding:3px 7px; font-weight:900; text-align:center;" onchange="mVitSet('m',this.value)">
          </div>
          <input type="range" min="0" max="59" step="1" value="${vitSt.mins}" style="width:100%;" oninput="mVitSet('m',this.value)">
        </div>
      </div>

      <div style="background:#fffbeb; border:2px solid #f59e0b; border-radius:13px; padding:11px 15px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-size:0.74rem; font-weight:900; color:#92400e;">⚠️ CONVERSION ANTI-PIÈGE DES DURÉES (1 h = 60 min)</div>
          <div style="font-size:1.05rem; font-weight:900; color:#0f172a; margin-top:3px;">
            ${vitSt.hours} h ${String(vitSt.mins).padStart(2, '0')} min = ${vitSt.hours} + ${mkF(vitSt.mins, 60)} = <span style="color:#b91c1c; font-family:monospace;">${fmt(decHours, 2)} h</span>
          </div>
        </div>
        <span style="font-size:0.76rem; font-weight:800; color:#78350f; background:#fef3c7; padding:4px 10px; border-radius:999px;">
          ${vitSt.mins === 30 ? '1 h 30 = 1,5 h (et JAMAIS 1,3 h !)' : (vitSt.mins === 45 ? '45 min = 0,75 h (trois quarts d’heure)' : `${totalMins} min au total`)}
        </span>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px; text-align:center;">
        <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:13px; padding:12px;">
          <div style="font-size:0.74rem; font-weight:900; color:#4338ca;">VITESSE MOYENNE (v = ${mkF('d', 't')})</div>
          <div style="font-size:1.45rem; font-weight:900; color:#1e1b4b; font-family:monospace; margin-top:3px;">${fmt(speedKmh, 1)} km/h</div>
          <div style="font-size:0.78rem; font-weight:700; color:#475569;">${mkF(fmt(vitSt.distKm, 1), fmt(decHours, 2))}</div>
        </div>
        <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:13px; padding:12px;">
          <div style="font-size:0.74rem; font-weight:900; color:#15803d;">CONVERSION EN m/s (÷ 3,6)</div>
          <div style="font-size:1.45rem; font-weight:900; color:#14532d; font-family:monospace; margin-top:3px;">${fmt(speedMs, 1)} m/s</div>
          <div style="font-size:0.78rem; font-weight:700; color:#166534;">${fmt(speedKmh, 1)} km/h ÷ 3,6</div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. ⏱️ « CHRONOMÈTRE D'ATELIER & FEU SONORE / CONSIGNE » (TBI)
   * ======================================================================== */
  const chrSt = {
    totalSec: 600,
    leftSec: 600,
    running: false,
    timerId: null,
    noise: 'yellow', // green | yellow | red
    instruction: 'Travail en îlots : résous les 3 exercices sur le cahier, puis compare avec ton voisin.'
  };

  function stopAtelierChrono() {
    if (chrSt.timerId) { clearInterval(chrSt.timerId); chrSt.timerId = null; }
    chrSt.running = false;
  }

  function openAtelierChronoModal() {
    let ov = document.getElementById('atelierChronoOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'atelierChronoOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:378; background:rgba(15,23,42,0.88); align-items:center; justify-content:center; padding:16px;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderAtelierChrono();
  }

  function closeAtelierChronoModal() {
    stopAtelierChrono();
    const ov = document.getElementById('atelierChronoOverlay');
    if (ov) ov.style.display = 'none';
  }

  function toggleAtelierChrono() {
    if (chrSt.running) {
      stopAtelierChrono();
    } else {
      if (chrSt.leftSec <= 0) chrSt.leftSec = chrSt.totalSec;
      chrSt.running = true;
      chrSt.timerId = setInterval(() => {
        if (!chrSt.running) return;
        chrSt.leftSec--;
        if (chrSt.leftSec <= 0) {
          chrSt.leftSec = 0;
          stopAtelierChrono();
          beep(880, 0.25);
          setTimeout(() => beep(660, 0.35), 280);
        }
        renderAtelierChrono();
      }, 1000);
    }
    renderAtelierChrono();
  }

  function renderAtelierChrono() {
    const ov = document.getElementById('atelierChronoOverlay');
    if (!ov || ov.style.display === 'none') return;
    const mm = String(Math.floor(chrSt.leftSec / 60)).padStart(2, '0');
    const ss = String(chrSt.leftSec % 60).padStart(2, '0');
    const pct = Math.round((chrSt.leftSec / Math.max(1, chrSt.totalSec)) * 100);
    const urgent = chrSt.leftSec <= 30 && chrSt.leftSec > 0;

    const noiseMap = {
      green:  { bg: '#dcfce7', bd: '#16a34a', col: '#14532d', title: '🟢 CHUCHOTEMENT', desc: 'On échange tout bas avec son binôme.' },
      yellow: { bg: '#fef3c7', bd: '#f59e0b', col: '#92400e', title: '🟡 VOIX D’ÎLOT',  desc: 'On discute calmement dans son groupe de 4.' },
      red:    { bg: '#fee2e2', bd: '#dc2626', col: '#991b1b', title: '🔴 SILENCE ABSOLU', desc: 'Travail individuel concentré.' }
    };
    const curN = noiseMap[chrSt.noise];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:22px; max-width:920px; width:100%; padding:22px 26px; box-shadow:0 28px 70px rgba(0,0,0,0.55); display:flex; flex-direction:column; gap:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.15rem; color:#1e3a8a;">⏱️ Chronomètre d’Atelier &amp; Feu Sonore (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:5px 12px;" onclick="closeAtelierChronoModal()">✕ Fermer</button>
        </div>

        <div style="display:grid; grid-template-columns:1.25fr 0.95fr; gap:16px; align-items:stretch;">
          <!-- Chrono géant -->
          <div style="background:linear-gradient(135deg,#0f172a,#1e293b); color:#ffffff; border-radius:18px; padding:22px; text-align:center; display:flex; flex-direction:column; justify-content:center; gap:12px;">
            <div style="font-family:monospace; font-size:clamp(3.2rem, 7vw, 5.2rem); font-weight:900; letter-spacing:2px; color:${chrSt.leftSec === 0 ? '#f87171' : (urgent ? '#fbbf24' : '#ffffff')};">
              ${mm}:${ss}
            </div>
            <div style="height:10px; background:rgba(255,255,255,0.16); border-radius:999px; overflow:hidden;">
              <div style="height:100%; width:${pct}%; background:${urgent ? '#ef4444' : 'linear-gradient(90deg,#38bdf8,#4ade80)'}; transition:width 0.8s linear;"></div>
            </div>
            <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" style="padding:8px 18px; font-size:0.95rem;" onclick="toggleAtelierChrono()">${chrSt.running ? '⏸️ Pause' : '▶️ Démarrer'}</button>
              <button type="button" class="btn btn-secondary" onclick="chrAddMin(1)">+1 min</button>
              <button type="button" class="btn btn-secondary" onclick="chrReset()">↺ Reset</button>
            </div>
            <div style="display:flex; justify-content:center; gap:6px; flex-wrap:wrap;">
              ${[3, 5, 10, 15, 20].map(m => `<button type="button" class="btn btn-ghost" style="padding:3px 9px; font-size:0.78rem;" onclick="chrSetMin(${m})">${m} min</button>`).join('')}
            </div>
          </div>

          <!-- Feu sonore cliquable -->
          <div style="background:${curN.bg}; border:2.5px solid ${curN.bd}; border-radius:18px; padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:12px; text-align:center;">
            <div style="font-size:0.78rem; font-weight:900; color:#475569; text-transform:uppercase;">NIVEAU SONORE ATTENDU</div>
            <div>
              <div style="font-size:1.55rem; font-weight:900; color:${curN.col};">${curN.title}</div>
              <div style="font-size:0.9rem; font-weight:800; color:${curN.col}; margin-top:4px;">${curN.desc}</div>
            </div>
            <div style="display:flex; justify-content:center; gap:8px;">
              <button type="button" class="btn btn-secondary" style="border-color:#16a34a; font-weight:900;" onclick="chrSetNoise('green')">🟢</button>
              <button type="button" class="btn btn-secondary" style="border-color:#f59e0b; font-weight:900;" onclick="chrSetNoise('yellow')">🟡</button>
              <button type="button" class="btn btn-secondary" style="border-color:#dc2626; font-weight:900;" onclick="chrSetNoise('red')">🔴</button>
            </div>
          </div>
        </div>

        <!-- Consigne projetée en grand -->
        <div style="background:#f8fafc; border:2px solid #cbd5e1; border-radius:14px; padding:12px 15px;">
          <div style="font-size:0.76rem; font-weight:900; color:#1e3a8a; margin-bottom:5px;">📌 CONSIGNE DE L’ATELIER (modifiable directement au TBI) :</div>
          <textarea rows="2" style="width:100%; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px; font-size:1.12rem; font-weight:800; color:#0f172a; font-family:inherit; resize:vertical;" oninput="chrSetInstr(this.value)">${esc(chrSt.instruction)}</textarea>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 3. 📄 GÉNÉRATEUR « CONTRÔLE COMMUN / MINI-BREVET (/20 PDF) »
   * ======================================================================== */
  const ccSt = {
    title: 'Contrôle Commun de Mathématiques — 4e',
    duration: '55 minutes',
    selectedIds: ['nombres-relatifs', 'pythagore', 'fractions']
  };

  function openControleCommunModal() {
    let ov = document.getElementById('controleCommunOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'controleCommunOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:379; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeControleCommunModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderControleCommunModal();
  }

  function closeControleCommunModal() {
    const ov = document.getElementById('controleCommunOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderControleCommunModal() {
    const ov = document.getElementById('controleCommunOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:740px; width:100%; max-height:90vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📄 Générateur « Contrôle Commun / Mini-Brevet » (/20 PDF)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeControleCommunModal()">✕ Fermer</button>
        </div>

        <div style="display:grid; grid-template-columns:2fr 1fr; gap:10px; font-size:0.84rem; font-weight:800;">
          <label>📝 Titre du sujet :
            <input type="text" value="${esc(ccSt.title)}" style="width:100%; margin-top:4px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:800;" oninput="ccSetMeta('title',this.value)">
          </label>
          <label>⏱️ Durée :
            <input type="text" value="${esc(ccSt.duration)}" style="width:100%; margin-top:4px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:800;" oninput="ccSetMeta('dur',this.value)">
          </label>
        </div>

        <div>
          <div style="font-size:0.84rem; font-weight:900; margin-bottom:6px;">📚 Choisis 2 à 4 chapitres (${ccSt.selectedIds.length} sélectionnés) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:6px; max-height:220px; overflow-y:auto; padding:3px;">
            ${chapters.map(ch => {
              const on = ccSt.selectedIds.includes(ch.id);
              return `<button type="button" onclick="ccToggleCh('${ch.id}')" style="text-align:left; padding:6px 9px; border-radius:9px; border:1.5px solid ${on ? '#2563eb' : '#cbd5e1'}; background:${on ? '#dbeafe' : '#f8fafc'}; color:#0f172a; font-weight:800; font-size:0.78rem; cursor:pointer; font-family:inherit;">${on ? '✅' : '⬜'} ${esc(ch.tag)} — ${esc(ch.title)}</button>`;
            }).join('')}
          </div>
        </div>

        <div style="font-size:0.8rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
          💡 Structure générée sur <strong>20 points</strong> : <strong>Ex. 1 Automatismes (5 pts)</strong> + <strong>3 exercices ciblés (5 pts chacun)</strong> sur tes chapitres + <strong>corrigé détaillé en page 2</strong> (éditable, sans <code>about:blank</code> et copiable vers Docs / Word).
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printControleCommunPdf()">🖨️ Générer le Sujet /20 (PDF)</button>
        </div>
      </div>`;
  }

  function pickQuestionsFromChapter(ch, count) {
    const out = [];
    const seen = new Set();
    const gens = (ch && Array.isArray(ch.flashGenerators)) ? ch.flashGenerators : [];
    let guard = 0;
    while (out.length < count && guard < 60 && gens.length) {
      guard++;
      const fn = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = fn();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            out.push({ cat: it.category || ch.title, q: it.question, a: String(it.answer), detail: it.detail || '' });
          }
        }
      } catch (e) {}
    }
    return out;
  }

  function printControleCommunPdf() {
    const chapters = getChapters();
    const chosen = chapters.filter(c => ccSt.selectedIds.includes(c.id));
    if (!chosen.length) return;

    // Ex 1 : 5 automatismes (1 pt chacun = 5 pts)
    const autoQs = [];
    for (let i = 0; i < 5; i++) {
      const ch = chosen[i % chosen.length];
      const one = pickQuestionsFromChapter(ch, 1);
      if (one.length) autoQs.push(one[0]);
    }

    // Ex 2, 3, 4 : 3 exercices (5 pts chacun = 15 pts)
    const exBlocks = [0, 1, 2].map(idx => {
      const ch = chosen[idx % chosen.length];
      const qs = pickQuestionsFromChapter(ch, 3);
      return { num: idx + 2, ch, qs };
    });

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(ccSt.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm 11mm; font-size: 9.5pt; line-height: 1.42; }
        .top-hdr { border: 2px solid #1e3a8a; border-radius: 10px; padding: 9px 13px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .ex-card { border: 1.5px solid #cbd5e1; border-radius: 9px; padding: 9px 12px; margin-bottom: 9px; page-break-inside: avoid; }
        .ex-title { font-weight: 900; color: #1e3a8a; border-bottom: 1.4px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 6px; display: flex; justify-content: space-between; }
        .auto-tbl { width: 100%; border-collapse: collapse; font-size: 9pt; }
        .auto-tbl th, .auto-tbl td { border: 1.2px solid #94a3b8; padding: 5px 7px; }
        .auto-tbl th { background: #eef2ff; color: #1e3a8a; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="top-hdr">
        <div>
          <div style="font-size:13pt; font-weight:900; color:#1e3a8a;">${esc(ccSt.title)}</div>
          <div style="font-size:8.6pt; color:#475569;">Collège Paul Hermann • Durée : ${esc(ccSt.duration)} • Calculatrice autorisée (sauf Ex. 1)</div>
        </div>
        <div style="text-align:right; font-weight:900; font-size:10pt;">
          Note : _____ / 20<br>
          <span style="font-size:8.5pt; font-weight:700;">Nom : _____________________</span>
        </div>
      </div>

      <div class="ex-card">
        <div class="ex-title"><span>Exercice 1 — Automatismes (Sans calculatrice)</span><span>/ 5 points</span></div>
        <table class="auto-tbl">
          <thead><tr><th style="width:7%;">N°</th><th style="width:65%;">Énoncé</th><th style="width:28%;">Réponse</th></tr></thead>
          <tbody>
            ${autoQs.map((q, i) => `<tr><td style="text-align:center; font-weight:900;">${i + 1}</td><td>${q.q}</td><td></td></tr>`).join('')}
          </tbody>
        </table>
      </div>

      ${exBlocks.map(b => `
        <div class="ex-card">
          <div class="ex-title"><span>Exercice ${b.num} — ${esc(b.ch.tag)} : ${esc(b.ch.title)}</span><span>/ 5 points</span></div>
          <ol style="margin:4px 0 0 0; padding-left:18px;">
            ${b.qs.map(q => `<li style="margin-bottom:8px;">${q.q}<div style="color:#94a3b8; margin-top:4px;">.......................................................................................................................................</div></li>`).join('')}
          </ol>
        </div>`).join('')}

      <div class="page-break">
        <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">✅ Corrigé &amp; Barème — ${esc(ccSt.title)}</h2>
        <p><strong>Exercice 1 (5 × 1 pt = 5 pts) :</strong></p>
        <ol>${autoQs.map(q => `<li>${esc(stripHtml(q.q))} → <strong style="color:#15803d;">${q.a}</strong></li>`).join('')}</ol>
        ${exBlocks.map(b => `
          <p><strong>Exercice ${b.num} — ${esc(b.ch.title)} (5 pts) :</strong></p>
          <ol>${b.qs.map(q => `<li>${esc(stripHtml(q.q))} → <strong style="color:#15803d;">${q.a}</strong> ${q.detail ? `<em>(${esc(stripHtml(q.detail))})</em>` : ''}</li>`).join('')}</ol>`).join('')}
      </div>
      </body></html>`;

    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZERO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'volumes', label: '🧊 Volumes (÷3)',  render: renderVolumesTab });
    window.registerManipTab({ id: 'vitesse', label: '🚗 Vitesse & Durées', render: renderVitesseTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_vol',    cat: '🧱 Manip', icon: '🧊', label: 'Volumes Pyramide & Cône (÷3 + Conversions L)', kw: 'volume pyramide cone cylindre pave litre conversion', run: () => window.openManipLab && window.openManipLab('volumes') });
    window.registerCmdTool({ id: 'tool_vit',    cat: '🧱 Manip', icon: '🚗', label: 'Simulateur Vitesse v=d/t & Durées (Tamarins / Littoral)', kw: 'vitesse duree heure decimale kmh ms tamarins littoral', run: () => window.openManipLab && window.openManipLab('vitesse') });
    window.registerCmdTool({ id: 'tool_chrono', cat: '⏱️ TBI',   icon: '⏱️', label: 'Chronomètre d’Atelier, Consigne & Feu Sonore (TBI)', kw: 'chronometre minuteur bruitometre feu sonore ilots consigne', run: openAtelierChronoModal });
    window.registerCmdTool({ id: 'pdf_cc20',    cat: '🖨️ PDF',   icon: '📄', label: 'Contrôle Commun / Mini-Brevet sur 20 points (PDF A4)', kw: 'controle commun mini brevet 20 points evaluation periode pdf', run: openControleCommunModal });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAtelierChronoModal();
      closeControleCommunModal();
    }
  });

  // Expose minimal clean API
  window.mVolShape = (s) => { volSt.shape = s; refreshManip(); };
  window.mVolSet = (k, v) => { const n = parseInt(v, 10) || 6; if (k === 'a') volSt.baseA = n; else volSt.h = n; refreshManip(); };

  window.mVitSet = (k, v) => {
    const raw = parseFloat(String(v).replace(',', '.'));
    if (isNaN(raw)) return;
    if (k === 'd') vitSt.distKm = Math.max(0.1, Math.min(1000, Math.round(raw * 10) / 10));
    else if (k === 'h') vitSt.hours = Math.max(0, Math.min(24, Math.floor(raw)));
    else vitSt.mins = Math.max(0, Math.min(59, Math.floor(raw)));
    if (vitSt.hours === 0 && vitSt.mins === 0) vitSt.mins = 1;
    refreshManip();
  };
  window.mVitPreset = (d, h, m, lbl) => { vitSt.distKm = d; vitSt.hours = h; vitSt.mins = m; vitSt.routeLabel = lbl; refreshManip(); };

  window.openAtelierChronoModal = openAtelierChronoModal;
  window.closeAtelierChronoModal = closeAtelierChronoModal;
  window.toggleAtelierChrono = toggleAtelierChrono;
  window.chrSetMin = (m) => { stopAtelierChrono(); chrSt.totalSec = m * 60; chrSt.leftSec = m * 60; renderAtelierChrono(); };
  window.chrAddMin = (m) => { chrSt.leftSec += m * 60; chrSt.totalSec = Math.max(chrSt.totalSec, chrSt.leftSec); renderAtelierChrono(); };
  window.chrReset = () => { stopAtelierChrono(); chrSt.leftSec = chrSt.totalSec; renderAtelierChrono(); };
  window.chrSetNoise = (n) => { chrSt.noise = n; renderAtelierChrono(); };
  window.chrSetInstr = (txt) => { chrSt.instruction = txt; };

  window.openControleCommunModal = openControleCommunModal;
  window.closeControleCommunModal = closeControleCommunModal;
  window.ccSetMeta = (k, v) => { if (k === 'title') ccSt.title = v; else ccSt.duration = v; };
  window.ccToggleCh = (id) => {
    const i = ccSt.selectedIds.indexOf(id);
    if (i !== -1) { if (ccSt.selectedIds.length > 1) ccSt.selectedIds.splice(i, 1); }
    else { if (ccSt.selectedIds.length >= 4) ccSt.selectedIds.shift(); ccSt.selectedIds.push(id); }
    renderControleCommunModal();
  };
  window.printControleCommunPdf = printControleCommunPdf;
})();
