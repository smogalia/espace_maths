/* ==========================================================================
 * 📦 DÉFI ESPACE & VOLUMES : SOLIDES, LITRES, k³ & PATRONS — CH. 10 (v303 / v304)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Calculs de volumes (anti-piège ÷ 3) • Conversions dm³⇄L⇄cm³⇄m³
 *     • Agrandissement/Réduction (k, k², k³) • Reconnaître un Patron 3D (SVG)
 *   • Option 🇬🇧 DNL (OFF par défaut + audio en-GB), +25 XP, Heatmap, Cloud & RGAA
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_volumes_stats_v1';
  const MODES = [
    { id: 'mix',     label: '🔀 Mix (4 modes)' },
    { id: 'calcul',  label: '📦 Calculs Volumes' },
    { id: 'conv',    label: '💧 dm³ ⇄ L ⇄ cm³' },
    { id: 'echelle', label: '🔍 Rapport k³' },
    { id: 'patron',  label: '📐 Patrons 3D' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const fmtFr = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

  function fracHtml(n, d) {
    return `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  }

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
        return { ok: Number(p.ok) || 0, total: Number(p.total) || 0, bestStreak: Number(p.bestStreak) || 0 };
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
      .replace(/(?:cm³|dm³|m³|cm3|dm3|m3|ml|cl|dl|l)$/i, '');
    if (!clean || !/^\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['calcul', 'conv', 'echelle', 'patron']) : forcedMode;

    // 1. CALCULS DE VOLUMES (Pavé, Pyramide ÷ 3, Cylindre, Cône ÷ 3)
    if (m === 'calcul') {
      const solid = pick(['pyr', 'pave', 'cone', 'cyl']);
      if (solid === 'pyr') {
        const c = pick([3, 4, 5, 6, 7]);
        const h = pick([6, 9, 12]);
        const vol = (c * c * h) / 3;
        return {
          kind: 'calcul', solid, c, h,
          ans: vol, tol: 0.05, unit: 'cm³',
          trapVal: c * c * h,
          trapMsg: '⚠️ Tu as oublié de DIVISER PAR 3 ! Pour une pyramide ou un cône (solide pointu), on divise TOUJOURS par 3 !',
          promptFr: `Calcule le volume d’une <strong>pyramide à base carrée</strong> de côté <strong>${c} cm</strong> et de hauteur <strong>${h} cm</strong> (en cm³) :`,
          promptEn: `Calculate the volume of a square-based pyramid with side ${c} cm and height ${h} cm.`,
          hint: `Aire de la base = ${c} × ${c} = ${c * c} cm², puis V = (${c * c} × ${h}) ÷ 3 !`,
          explain: `V = (Aire<sub>base</sub> × h) ÷ 3 = (${c * c} × ${h}) ÷ 3 = <strong>${vol} cm³</strong>.`
        };
      }
      if (solid === 'pave') {
        const L = rInt(4, 9), l = rInt(3, 6), h = rInt(2, 6);
        const vol = L * l * h;
        return {
          kind: 'calcul', solid, L, l, h,
          ans: vol, tol: 0.05, unit: 'cm³',
          trapVal: null, trapMsg: '',
          promptFr: `Calcule le volume d’un <strong>pavé droit</strong> de dimensions <strong>L = ${L} cm</strong>, <strong>l = ${l} cm</strong> et <strong>h = ${h} cm</strong> (en cm³) :`,
          promptEn: `Work out the volume of a cuboid measuring ${L} cm by ${l} cm by ${h} cm.`,
          hint: `Volume d’un pavé droit = L × l × h = ${L} × ${l} × ${h} !`,
          explain: `V = ${L} × ${l} × ${h} = <strong>${vol} cm³</strong>.`
        };
      }
      if (solid === 'cone') {
        const r = pick([3, 5, 6]);
        const h = pick([6, 9, 12]);
        const vol = Math.round(((3.14 * r * r * h) / 3) * 100) / 100;
        const forgot3 = Math.round((3.14 * r * r * h) * 100) / 100;
        return {
          kind: 'calcul', solid, r, h,
          ans: vol, tol: 0.6, unit: 'cm³',
          trapVal: forgot3,
          trapMsg: '⚠️ Solide pointu (cône) → il faut DIVISER par 3 : V = (π × r² × h) ÷ 3 !',
          promptFr: `Calcule le volume d’un <strong>cône de révolution</strong> de rayon <strong>r = ${r} cm</strong> et de hauteur <strong>h = ${h} cm</strong> (prendre <strong>π ≈ 3,14</strong>, réponse en cm³) :`,
          promptEn: `Find the volume of a cone of radius ${r} cm and height ${h} cm (use π ≈ 3.14).`,
          hint: `V = (3,14 × ${r}² × ${h}) ÷ 3 = 3,14 × ${r * r} × ${h / 3} !`,
          explain: `V = (π × ${r}² × ${h}) ÷ 3 ≈ 3,14 × ${r * r} × ${h / 3} = <strong>${fmtFr(vol)} cm³</strong>.`
        };
      }
      // Cylindre
      const r = pick([2, 3, 4, 5]);
      const h = pick([4, 5, 8, 10]);
      const vol = Math.round((3.14 * r * r * h) * 100) / 100;
      return {
        kind: 'calcul', solid: 'cyl', r, h,
        ans: vol, tol: 0.6, unit: 'cm³',
        trapVal: Math.round((3.14 * 2 * r * h) * 100) / 100,
        trapMsg: '⚠️ Attention : l’aire du disque est π × r² (et non 2 × π × r qui est le périmètre) !',
        promptFr: `Calcule le volume d’un <strong>cylindre</strong> de rayon <strong>r = ${r} cm</strong> et de hauteur <strong>h = ${h} cm</strong> (prendre <strong>π ≈ 3,14</strong>, en cm³) :`,
        promptEn: `Find the volume of a cylinder with radius ${r} cm and height ${h} cm (use π ≈ 3.14).`,
        hint: `V = π × r² × h ≈ 3,14 × ${r}² × ${h} = 3,14 × ${r * r * h} !`,
        explain: `V = π × ${r}² × ${h} ≈ 3,14 × ${r * r} × ${h} = <strong>${fmtFr(vol)} cm³</strong>.`
      };
    }

    // 2. CONVERSIONS dm³ <-> L <-> cm³ <-> m³
    if (m === 'conv') {
      const cases = [
        { q: '4,5 dm³',      to: 'L',   ans: 4.5,   trap: 45,   why: '1 dm³ = 1 L exactement → 4,5 dm³ = <strong>4,5 L</strong>.' },
        { q: '2,3 m³',       to: 'L',   ans: 2300,  trap: 230,  why: '1 m³ = 1 000 dm³ = 1 000 L → 2,3 × 1 000 = <strong>2 300 L</strong>.' },
        { q: '3,5 L',        to: 'cm³', ans: 3500,  trap: 350,  why: '1 L = 1 dm³ = 1 000 cm³ → 3,5 × 1 000 = <strong>3 500 cm³</strong>.' },
        { q: '750 cm³',      to: 'L',   ans: 0.75,  trap: 7.5,  why: '1 000 cm³ = 1 L → 750 ÷ 1 000 = <strong>0,75 L</strong>.' },
        { q: '1 800 L',      to: 'm³',  ans: 1.8,   trap: 18,   why: '1 000 L = 1 m³ → 1 800 ÷ 1 000 = <strong>1,8 m³</strong>.' },
        { q: '0,6 dm³',      to: 'cm³', ans: 600,   trap: 60,   why: 'En volumes (3D), 1 rang = × 1 000 → 0,6 × 1 000 = <strong>600 cm³</strong>.' }
      ];
      const c = pick(cases);
      return {
        kind: 'conv',
        ans: c.ans, tol: 0.01, unit: c.to,
        trapVal: c.trap,
        trapMsg: '⚠️ Piège des unités de volume : en 3D, chaque changement d’unité décale de 3 rangs (× 1 000 ou ÷ 1 000), et 1 dm³ = 1 L !',
        promptFr: `Convertis <strong>${c.q}</strong> en <strong>${c.to}</strong> :`,
        promptEn: `Convert ${c.q.replace(',', '.')} into ${c.to}.`,
        hint: 'Retiens la clé magique : 1 dm³ = 1 L, 1 m³ = 1 000 L et 1 L = 1 000 cm³ !',
        explain: c.why
      };
    }

    // 3. AGRANDISSEMENT / RÉDUCTION (k, k², k³)
    if (m === 'echelle') {
      const scenarios = [
        { k: 2, kTxt: '2',   v1: 15, v2: 120, isUp: true,  trapK: 30,  trapK2: 60  },
        { k: 3, kTxt: '3',   v1: 10, v2: 270, isUp: true,  trapK: 30,  trapK2: 90  },
        { k: 2, kTxt: '2',   v1: 25, v2: 200, isUp: true,  trapK: 50,  trapK2: 100 },
        { k: 0.5, kTxt: fracHtml(1, 2), v1: 160, v2: 20, isUp: false, trapK: 80, trapK2: 40 },
        { k: 0.5, kTxt: fracHtml(1, 2), v1: 64,  v2: 8,  isUp: false, trapK: 32, trapK2: 16 }
      ];
      const s = pick(scenarios);
      return {
        kind: 'echelle',
        ...s,
        ans: s.v2, tol: 0.05, unit: 'cm³',
        trapVal: s.trapK,
        trapVal2: s.trapK2,
        trapMsg: s.isUp
          ? `⚠️ Pour un VOLUME (3D), on multiplie par k³ = ${s.k}³ = ${s.k * s.k * s.k} (et pas seulement par k ou k²) !`
          : `⚠️ À mi-hauteur (rapport 1/2), le volume est divisé par 2³ = 8 (et pas par 2 ni par 4) !`,
        promptFr: s.isUp
          ? `Un solide a un volume de <strong>${s.v1} cm³</strong>. On agrandit toutes ses longueurs par <strong>k = ${s.k}</strong>. Quel est le <strong>nouveau volume</strong> (en cm³) ?`
          : `Un verre conique plein contient <strong>${s.v1} cm³</strong>. On le remplit seulement à <strong>mi-hauteur</strong> (réduction de rapport ${s.kTxt}). Quel volume de liquide contient-il (en cm³) ?`,
        promptEn: s.isUp
          ? `A 3D shape has volume ${s.v1} cm³. All its lengths are enlarged by scale factor ${s.k}. Find the new volume.`
          : `A full conical glass holds ${s.v1} cm³. It is filled to half its height (scale factor 1/2). What volume of liquid does it hold?`,
        hint: `Longueurs × k • Aires × k² • Volumes × k³ ! Ici k³ = ${s.isUp ? s.k * s.k * s.k : '1/8'} !`,
        explain: s.isUp
          ? `V′ = V × k³ = ${s.v1} × ${s.k}³ = ${s.v1} × ${s.k * s.k * s.k} = <strong>${s.v2} cm³</strong>.`
          : `V′ = ${s.v1} × (${fracHtml(1, 2)})³ = ${s.v1} ÷ 8 = <strong>${s.v2} cm³</strong>.`
      };
    }

    // 4. RECONNAÎTRE UN PATRON 3D (SVG)
    const patType = pick(['pyr_carree', 'cylindre', 'cone', 'prisme', 'bad_cube']);
    const opts = [
      { id: 'pyr_carree', label: '🔺 Pyramide à base carrée' },
      { id: 'cylindre',   label: '🥫 Cylindre de révolution' },
      { id: 'cone',       label: '🍦 Cône de révolution' },
      { id: 'prisme',     label: '⛺ Prisme droit triangulaire' },
      { id: 'bad_cube',   label: '❌ Patron IMPOSSIBLE (chevauchement)' }
    ];
    const explMap = {
      pyr_carree: '1 carré central + 4 triangles isocèles identiques collés aux 4 côtés → <strong>Pyramide à base carrée</strong> ✓.',
      cylindre:   '1 grand rectangle latéral + 2 disques de même rayon de part et d’autre → <strong>Cylindre de révolution</strong> ✓.',
      cone:       '1 secteur circulaire (face latérale) + 1 disque de base → <strong>Cône de révolution</strong> ✓.',
      prisme:     '3 rectangles latéraux + 2 triangles identiques de base → <strong>Prisme droit à base triangulaire</strong> ✓.',
      bad_cube:   'Les 6 carrés forment un bloc 2×3 : au pliage, des faces se superposent et le cube ne se ferme pas → <strong>Patron impossible</strong> !'
    };
    return {
      kind: 'patron',
      patType,
      opts,
      okId: patType,
      promptFr: 'Observe ce patron dessiné à plat. Quel <strong>solide 3D</strong> permet-il de construire après pliage ?',
      promptEn: 'Look at this flat net. Which 3D shape does it fold into?',
      hint: 'Compte la forme des bases (carré, triangle, disque) et le nombre de faces latérales !',
      explain: explMap[patType]
    };
  }

  function buildSolidSvg(t, checked) {
    if (t.kind === 'calcul') {
      if (t.solid === 'pyr') {
        return `<svg viewBox="0 0 320 156" class="vl-svg" role="img" aria-label="Pyramide à base carrée">
          <polygon points="160,18 96,120 186,134 232,102" fill="rgba(139,92,246,0.16)" stroke="#7c3aed" stroke-width="2.2"/>
          <line x1="160" y1="18" x2="186" y2="134" stroke="#7c3aed" stroke-width="2"/>
          <line x1="96" y1="120" x2="142" y2="90" stroke="#7c3aed" stroke-width="1.4" stroke-dasharray="4,3"/>
          <line x1="142" y1="90" x2="232" y2="102" stroke="#7c3aed" stroke-width="1.4" stroke-dasharray="4,3"/>
          <line x1="160" y1="18" x2="160" y2="112" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,3"/>
          <text x="168" y="72" font-size="11" font-weight="900" fill="#dc2626">h = ${t.h} cm</text>
          <text x="142" y="146" text-anchor="middle" font-size="11" font-weight="900" fill="#4c1d95">base carrée : ${t.c} cm</text>
          ${checked ? '<text x="276" y="42" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">÷ 3 ✓</text>' : ''}
        </svg>`;
      }
      if (t.solid === 'pave') {
        return `<svg viewBox="0 0 320 152" class="vl-svg" role="img" aria-label="Pavé droit">
          <polygon points="84,54 202,54 238,28 120,28" fill="rgba(59,130,246,0.22)" stroke="#2563eb" stroke-width="2"/>
          <rect x="84" y="54" width="118" height="68" fill="rgba(59,130,246,0.12)" stroke="#2563eb" stroke-width="2"/>
          <polygon points="202,54 238,28 238,96 202,122" fill="rgba(37,99,235,0.24)" stroke="#2563eb" stroke-width="2"/>
          <text x="143" y="138" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">L = ${t.L} cm</text>
          <text x="252" y="114" font-size="11" font-weight="900" fill="#1e3a8a">l = ${t.l} cm</text>
          <text x="74" y="92" text-anchor="end" font-size="11" font-weight="900" fill="#dc2626">h = ${t.h} cm</text>
        </svg>`;
      }
      if (t.solid === 'cone') {
        return `<svg viewBox="0 0 320 156" class="vl-svg" role="img" aria-label="Cône de révolution">
          <polygon points="160,18 102,122 218,122" fill="rgba(14,165,233,0.18)" stroke="#0284c7" stroke-width="2.2"/>
          <ellipse cx="160" cy="122" rx="58" ry="14" fill="rgba(2,132,199,0.22)" stroke="#0284c7" stroke-width="2"/>
          <line x1="160" y1="18" x2="160" y2="122" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,3"/>
          <line x1="160" y1="122" x2="218" y2="122" stroke="#2563eb" stroke-width="2.4"/>
          <text x="168" y="72" font-size="11" font-weight="900" fill="#dc2626">h = ${t.h} cm</text>
          <text x="190" y="146" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">r = ${t.r} cm</text>
        </svg>`;
      }
      return `<svg viewBox="0 0 320 156" class="vl-svg" role="img" aria-label="Cylindre de révolution">
        <rect x="110" y="34" width="100" height="86" fill="rgba(16,185,129,0.15)"/>
        <line x1="110" y1="34" x2="110" y2="120" stroke="#059669" stroke-width="2.2"/>
        <line x1="210" y1="34" x2="210" y2="120" stroke="#059669" stroke-width="2.2"/>
        <ellipse cx="160" cy="34" rx="50" ry="13" fill="rgba(16,185,129,0.24)" stroke="#059669" stroke-width="2"/>
        <ellipse cx="160" cy="120" rx="50" ry="13" fill="rgba(16,185,129,0.18)" stroke="#059669" stroke-width="2"/>
        <line x1="160" y1="34" x2="210" y2="34" stroke="#2563eb" stroke-width="2.4"/>
        <text x="185" y="27" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">r = ${t.r} cm</text>
        <text x="220" y="82" font-size="11" font-weight="900" fill="#dc2626">h = ${t.h} cm</text>
      </svg>`;
    }

    if (t.kind === 'echelle') {
      return `<svg viewBox="0 0 320 124" class="vl-svg" role="img" aria-label="Comparaison échelle k³">
        <rect x="34" y="48" width="46" height="46" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <text x="57" y="75" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${t.isUp ? t.v1 : (checked ? t.v2 : '?')}</text>
        <text x="150" y="64" text-anchor="middle" font-size="11" font-weight="900" fill="#ea580c">${t.isUp ? `× ${t.k} (long.)` : '÷ 2 (long.)'}</text>
        <text x="150" y="80" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">${checked ? (t.isUp ? `⇒ × ${t.k}³ = × ${t.k * t.k * t.k}` : '⇒ ÷ 2³ = ÷ 8') : 'Volume : × k³'}</text>
        <rect x="214" y="20" width="76" height="76" rx="8" fill="${checked ? '#dcfce7' : '#fef08a'}" stroke="${checked ? '#16a34a' : '#d97706'}" stroke-width="2.2"/>
        <text x="252" y="63" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">${t.isUp ? (checked ? t.v2 + ' cm³' : '? cm³') : t.v1 + ' cm³'}</text>
      </svg>`;
    }

    if (t.kind === 'patron') {
      if (t.patType === 'pyr_carree') {
        return `<svg viewBox="0 0 320 180" class="vl-svg" role="img" aria-label="Patron solide 3D">
          <rect x="132" y="62" width="56" height="56" fill="#ddd6fe" stroke="#6d28d9" stroke-width="2"/>
          <polygon points="132,62 188,62 160,14" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
          <polygon points="132,118 188,118 160,166" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
          <polygon points="132,62 132,118 84,90" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
          <polygon points="188,62 188,118 236,90" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
        </svg>`;
      }
      if (t.patType === 'cylindre') {
        return `<svg viewBox="0 0 320 180" class="vl-svg" role="img" aria-label="Patron cylindre">
          <rect x="74" y="60" width="172" height="60" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
          <circle cx="130" cy="36" r="24" fill="#a7f3d0" stroke="#059669" stroke-width="2"/>
          <circle cx="190" cy="144" r="24" fill="#a7f3d0" stroke="#059669" stroke-width="2"/>
        </svg>`;
      }
      if (t.patType === 'cone') {
        return `<svg viewBox="0 0 320 180" class="vl-svg" role="img" aria-label="Patron cône">
          <path d="M 160 22 L 88 94 A 102 102 0 0 0 232 94 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
          <circle cx="160" cy="146" r="26" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
        </svg>`;
      }
      if (t.patType === 'prisme') {
        return `<svg viewBox="0 0 320 180" class="vl-svg" role="img" aria-label="Patron prisme triangulaire">
          <rect x="82" y="60" width="52" height="60" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <rect x="134" y="60" width="52" height="60" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
          <rect x="186" y="60" width="52" height="60" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <polygon points="134,60 186,60 160,18" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
          <polygon points="134,120 186,120 160,162" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
        </svg>`;
      }
      // bad_cube : 2x3 grille (impossible !)
      return `<svg viewBox="0 0 320 164" class="vl-svg" role="img" aria-label="Patron de 6 carrés en bloc 2 par 3">
        ${[0, 1, 2].map(c => [0, 1].map(r => `<rect x="${92 + c * 46}" y="${36 + r * 46}" width="46" height="46" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>`).join('')).join('')}
      </svg>`;
    }

    return '';
  }

  const st = {
    targetId: 'stuVolumesWrap',
    mode: 'mix',
    task: null,
    inputVal: '',
    pickedOpt: null,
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
    st.pickedOpt = null;
    st.checked = false;
    st.isOk = false;
    st.showHint = false;
    st.fb = '';
    renderUI();
  }

  function finishCheck(ok, msg) {
    st.checked = true;
    st.isOk = ok;
    st.stats.total++;
    if (ok) {
      st.stats.ok++;
      st.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${msg}`;
      beep(880, 0.13);
      announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_volumes_ch10', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('VOLUMES_CH10', st.task.kind.toUpperCase(), 1, 1, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.streak = 0;
      st.fb = `❌ Pas tout à fait. ${msg}`;
      beep(220, 0.14);
      announce('Incorrect, relis la méthode.');
    }
    saveStats(st.stats);
    renderUI();
  }

  function checkNum() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phVolInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) {
      st.fb = 'Écris un nombre avant de valider.';
      renderUI();
      return;
    }
    const t = st.task;
    if (Math.abs(v - t.ans) <= (t.tol || 0.05)) {
      finishCheck(true, t.explain);
    } else {
      const hitTrap = (t.trapVal !== null && t.trapVal !== undefined && Math.abs(v - t.trapVal) <= (t.tol || 0.5))
        || (t.trapVal2 !== null && t.trapVal2 !== undefined && Math.abs(v - t.trapVal2) <= (t.tol || 0.5));
      finishCheck(false, (hitTrap ? t.trapMsg + ' ' : '') + t.explain);
    }
  }

  function pickOption(optId) {
    if (!st.task || st.checked) return;
    st.pickedOpt = optId;
    finishCheck(optId === st.task.okId, st.task.explain);
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;
    const isQcm = t.kind === 'patron';
    const svgHtml = buildSolidSvg(t, st.checked);

    host.innerHTML = `
      <div class="vl-topbar">
        <div>
          <strong style="font-size:1.04rem;">📦 Défi Espace &amp; Volumes — Ch. 10 (BO 2026)</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Solides (÷ 3), conversions dm³ ⇄ L, agrandissement k³ &amp; patrons 3D</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_VOLUMES_304._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_VOLUMES_304.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="vl-prompt-box">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="vl-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_VOLUMES_304.speakEn()">🔊</button></div>` : ''}
      </div>

      ${svgHtml ? `<div style="text-align:center;">${svgHtml}</div>` : ''}

      ${isQcm ? `
        <div class="vl-opts-grid">
          ${t.opts.map(o => {
            const cls = st.checked ? (o.id === t.okId ? 'is-ok' : (o.id === st.pickedOpt ? 'is-ko' : '')) : '';
            return `<button type="button" class="vl-opt-btn ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_VOLUMES_304.pick('${o.id}')">${esc(o.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
          ${!st.checked
            ? `<button type="button" class="btn btn-secondary" onclick="window.PH_VOLUMES_304._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_VOLUMES_304.next()">🎲 Solide suivant →</button>`}
        </div>` : `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phVolInp" class="auto-draft-input" aria-label="Réponse en ${esc(t.unit)}" style="max-width:175px;" ${st.checked ? 'disabled' : ''} placeholder="Réponse (${esc(t.unit)})" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_VOLUMES_304.check(); }">
          <span style="font-weight:900; font-size:0.9rem;">${esc(t.unit)}</span>
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_VOLUMES_304.check()">✅ Vérifier</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_VOLUMES_304._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_VOLUMES_304.next()">🎲 Question suivante →</button>`}
        </div>`}

      ${st.showHint && !st.checked ? `<div class="vl-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="vl-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phVolumesOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.inputVal = ''; st.pickedOpt = null; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phVolumesOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phVolumesOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Espace et Volumes');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:494; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card vl-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">📦 Défi Espace &amp; Volumes — Ch. 10 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Volumes" onclick="window.PH_VOLUMES_304.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phVolumesTbiHost" class="vl-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phVolumesTbiHost');
  }

  window.PH_VOLUMES_304 = {
    makeTask,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    check: checkNum,
    pick: pickOption,
    next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_volumes_defi_v304',
      cat: '📦 Espace',
      icon: '📦',
      label: 'Défi Espace & Volumes — Ch. 10 (Solides ÷ 3, Litres, k³ & Patrons 3D)',
      kw: 'volumes espace pyramide cone cylindre pave litres dm3 agrandissement k3 patron ch10',
      run: () => openTbiModal('mix')
    });
  }
})();
