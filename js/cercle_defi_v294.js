/* ==========================================================================
 * ⭕ DÉFI CERCLE CIRCONSCRIT & DROITE DES MILIEUX — CH. 17 (v292 / v294)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 4 modes (+ Mix) : Triangle inscrit & Diamètre • Centre/Rayon (Combo Pythagore)
 *     • Droite des milieux (IJ = BC/2 + piège) • Points cocycliques / Équerre
 *   • Figures SVG exactes avec angle droit vert 90° ✓ ou valeur réelle ≠ 90° ✗
 *   • Option 🇬🇧 DNL (OFF par défaut) avec audio en-GB, +25 XP, Heatmap & Cloud
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_cercle_stats_v1';
  const MODES = [
    { id: 'mix',         label: '🔀 Mix (4 modes)' },
    { id: 'cercle_rect', label: '⭕ Inscrit & Diamètre' },
    { id: 'hyp_diam',    label: '🎯 Centre & Rayon' },
    { id: 'milieux',     label: '📏 Droite milieux' },
    { id: 'equerre',     label: '📐 Points cocycliques' }
  ];

  const TRI_SETS = [
    { a: 'A', b: 'B', m: 'M', c: 'C' },
    { a: 'E', b: 'F', m: 'G', c: 'H' },
    { a: 'R', b: 'S', m: 'T', c: 'U' },
    { a: 'P', b: 'Q', m: 'N', c: 'K' }
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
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
      .replace(/(?:cm|mm|dm|m)$/i, '');
    if (!clean || !/^\d+(?:\.\d+)?$/.test(clean)) return NaN;
    return parseFloat(clean);
  }

  function rightAngleSquareSvg(vx, vy, p1x, p1y, p2x, p2y, size, col) {
    const d1 = Math.hypot(p1x - vx, p1y - vy) || 1;
    const d2 = Math.hypot(p2x - vx, p2y - vy) || 1;
    const u1x = (p1x - vx) / d1, u1y = (p1y - vy) / d1;
    const u2x = (p2x - vx) / d2, u2y = (p2y - vy) / d2;
    const q1x = vx + u1x * size, q1y = vy + u1y * size;
    const q2x = vx + u2x * size, q2y = vy + u2y * size;
    const q3x = q1x + u2x * size, q3y = q1y + u2y * size;
    return `<polyline points="${q1x.toFixed(1)},${q1y.toFixed(1)} ${q3x.toFixed(1)},${q3y.toFixed(1)} ${q2x.toFixed(1)},${q2y.toFixed(1)}" fill="rgba(22,163,74,0.16)" stroke="${col}" stroke-width="2.2"/>`;
  }

  function tickMarkSvg(x1, y1, x2, y2, count, col) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const tx = (x2 - x1) / len, ty = (y2 - y1) / len;
    const nx = -ty, ny = tx;
    let out = '';
    for (let k = 0; k < count; k++) {
      const off = (k - (count - 1) / 2) * 5;
      const cx = mx + tx * off, cy = my + ty * off;
      out += `<line x1="${(cx - nx * 5.5).toFixed(1)}" y1="${(cy - ny * 5.5).toFixed(1)}" x2="${(cx + nx * 5.5).toFixed(1)}" y2="${(cy + ny * 5.5).toFixed(1)}" stroke="${col}" stroke-width="2"/>`;
    }
    return out;
  }

  function makeTask(forcedMode) {
    const m = (!forcedMode || forcedMode === 'mix') ? pick(['cercle_rect', 'hyp_diam', 'milieux', 'equerre']) : forcedMode;
    const names = pick(TRI_SETS);

    // 1. TRIANGLE INSCRIT & DIAMÈTRE (QUIZ VISUEL)
    if (m === 'cercle_rect') {
      const kind = pick(['on_diam', 'not_diam', 'inside', 'outside']);
      const cx = 170, cy = 118, R = 74;
      const tilt = rInt(-18, 18) * (Math.PI / 180);
      const ax = cx - R * Math.cos(tilt), ay = cy - R * Math.sin(tilt);
      const bx = cx + R * Math.cos(tilt), by = cy + R * Math.sin(tilt);
      let mx = 0, my = 0, isDiam = true, mOnCircle = true;
      let aPt = { x: ax, y: ay }, bPt = { x: bx, y: by };

      if (kind === 'on_diam') {
        const phi = rInt(38, 138) * (Math.PI / 180) + tilt;
        mx = cx + R * Math.cos(-phi);
        my = cy + R * Math.sin(-phi);
      } else if (kind === 'not_diam') {
        isDiam = false;
        const t1 = (20 + rInt(0, 12)) * (Math.PI / 180);
        const t2 = (160 - rInt(0, 12)) * (Math.PI / 180);
        aPt = { x: cx - R * Math.cos(t1), y: cy + R * Math.sin(t1) };
        bPt = { x: cx - R * Math.cos(t2), y: cy + R * Math.sin(t2) };
        const phi = rInt(48, 128) * (Math.PI / 180);
        mx = cx + R * Math.cos(-phi);
        my = cy + R * Math.sin(-phi);
      } else if (kind === 'inside') {
        mOnCircle = false;
        const phi = rInt(55, 125) * (Math.PI / 180) + tilt;
        mx = cx + (R * 0.54) * Math.cos(-phi);
        my = cy + (R * 0.54) * Math.sin(-phi);
      } else {
        mOnCircle = false;
        const phi = rInt(62, 118) * (Math.PI / 180) + tilt;
        mx = cx + (R * 1.28) * Math.cos(-phi);
        my = cy + (R * 1.28) * Math.sin(-phi);
      }

      const v1x = aPt.x - mx, v1y = aPt.y - my;
      const v2x = bPt.x - mx, v2y = bPt.y - my;
      const cosAng = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / ((Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)) || 1)));
      const deg = Math.round((Math.acos(cosAng) * 180) / Math.PI);

      const opts = [
        { id: 'rect', label: `✅ Oui, rectangle en ${names.m}` },
        { id: 'not_diam', label: `❌ Non — [${names.a}${names.b}] n’est pas un diamètre` },
        { id: 'not_on', label: `❌ Non — ${names.m} n’est pas sur le cercle` }
      ];
      const okId = kind === 'on_diam' ? 'rect' : (kind === 'not_diam' ? 'not_diam' : 'not_on');
      const explainMap = {
        on_diam: `<strong>[${names.a}${names.b}] est un diamètre</strong> (passe par O) et <strong>${names.m} est sur le cercle</strong> : le triangle ${names.a}${names.m}${names.b} est donc <strong>rectangle en ${names.m} (90°)</strong> !`,
        not_diam: `Les 3 sommets sont sur le cercle, mais la corde <strong>[${names.a}${names.b}] ne passe pas par O</strong> : ce n’est pas un diamètre, donc l’angle en ${names.m} vaut ≈ <strong>${deg}° ≠ 90°</strong>.`,
        inside: `[${names.a}${names.b}] est bien un diamètre, mais <strong>${names.m} est à l’intérieur</strong> du cercle : le triangle n’est pas inscrit dans le cercle (angle ≈ <strong>${deg}° &gt; 90°</strong>).`,
        outside: `[${names.a}${names.b}] est bien un diamètre, mais <strong>${names.m} est à l’extérieur</strong> du cercle : le triangle n’est pas inscrit dans le cercle (angle ≈ <strong>${deg}° &lt; 90°</strong>).`
      };

      return {
        kind: 'cercle_rect',
        sub: kind,
        names, cx, cy, R, aPt, bPt, mPt: { x: mx, y: my }, isDiam, mOnCircle, deg,
        opts, okId,
        promptFr: `Observe le cercle de centre <strong>O</strong> ci-dessous. Le triangle <strong>${names.a}${names.m}${names.b}</strong> est-il rectangle en <strong>${names.m}</strong> ?`,
        promptEn: `Look at the circle with centre O. Is triangle ${names.a}${names.m}${names.b} right-angled at ${names.m}?`,
        hint: `Vérifie les DEUX conditions obligatoires : 1) [${names.a}${names.b}] passe-t-il par le centre O ? 2) Le point ${names.m} est-il posé exactement SUR le cercle ?`,
        explain: explainMap[kind]
      };
    }

    // 2. CENTRE, RAYON & COMBO PYTHAGORE
    if (m === 'hyp_diam') {
      const askCenter = Math.random() < 0.45;
      if (askCenter) {
        return {
          kind: 'hyp_diam',
          sub: 'center',
          names,
          opts: [
            { id: 'am', label: `Milieu de [${names.a}${names.m}]` },
            { id: 'mb', label: `Milieu de [${names.m}${names.b}]` },
            { id: 'ab', label: `Milieu de [${names.a}${names.b}]` }
          ],
          okId: 'ab',
          promptFr: `Le triangle <strong>${names.a}${names.m}${names.b}</strong> est rectangle en <strong>${names.m}</strong>. Où se situe le <strong>centre O</strong> de son cercle circonscrit ?`,
          promptEn: `Triangle ${names.a}${names.m}${names.b} is right-angled at ${names.m}. Where is the centre O of its circumcircle?`,
          hint: `Dans un triangle rectangle, le centre du cercle circonscrit est toujours le milieu de l’HYPOTÉNUSE (en face de l’angle droit ${names.m}) !`,
          explain: `L’hypoténuse est <strong>[${names.a}${names.b}]</strong> (côté opposé à l’angle droit ${names.m}) : le centre <strong>O</strong> est son milieu, et <strong>OA = OB = O${names.m} = R</strong>.`
        };
      }

      const usePyth = Math.random() < 0.55;
      if (usePyth) {
        const trip = pick([
          { leg1: 6, leg2: 8, hyp: 10 },
          { leg1: 5, leg2: 12, hyp: 13 },
          { leg1: 9, leg2: 12, hyp: 15 },
          { leg1: 3, leg2: 4, hyp: 5 }
        ]);
        const r = trip.hyp / 2;
        return {
          kind: 'hyp_diam',
          sub: 'radius_pyth',
          names, ...trip, radius: r,
          answerNum: r,
          promptFr: `Le triangle <strong>${names.a}${names.m}${names.b}</strong> est rectangle en <strong>${names.m}</strong> avec <strong>${names.m}${names.a} = ${trip.leg1} cm</strong> et <strong>${names.m}${names.b} = ${trip.leg2} cm</strong>. Calcule le <strong>rayon R</strong> du cercle circonscrit (en cm) :`,
          promptEn: `Right-angled triangle ${names.a}${names.m}${names.b} (right angle at ${names.m}) has sides ${trip.leg1} cm and ${trip.leg2} cm. Find the radius of its circumcircle.`,
          hint: `Étape 1 : calcule l’hypoténuse ${names.a}${names.b} avec Pythagore. Étape 2 : le rayon vaut la MOITIÉ du diamètre ${names.a}${names.b} !`,
          explain: `Pythagore : ${names.a}${names.b}² = ${trip.leg1}² + ${trip.leg2}² = ${trip.hyp * trip.hyp} → diamètre ${names.a}${names.b} = <strong>${trip.hyp} cm</strong>. Donc rayon <strong>R = ${trip.hyp} ÷ 2 = ${fmtFr(r)} cm</strong>.`
        };
      }

      const hyp = pick([6, 8, 9, 10, 12, 13, 14, 15, 16]);
      const r = hyp / 2;
      return {
        kind: 'hyp_diam',
        sub: 'radius_direct',
        names, hyp, radius: r,
        answerNum: r,
        promptFr: `Dans <strong>${names.a}${names.m}${names.b}</strong> rectangle en <strong>${names.m}</strong>, l’hypoténuse mesure <strong>${names.a}${names.b} = ${hyp} cm</strong>. Quel est le <strong>rayon R</strong> de son cercle circonscrit (en cm) ?`,
        promptEn: `In right-angled triangle ${names.a}${names.m}${names.b} at ${names.m}, the hypotenuse is ${hyp} cm. Work out the radius of the circumcircle.`,
        hint: `L’hypoténuse est un DIAMÈTRE du cercle circonscrit : le rayon est égal à ${hyp} ÷ 2 !`,
        explain: `R = ${names.a}${names.b} ÷ 2 = ${hyp} ÷ 2 = <strong>${fmtFr(r)} cm</strong>.`
      };
    }

    // 3. DROITE DES MILIEUX
    if (m === 'milieux') {
      const sub = pick(['len_ij', 'len_bc', 'trap']);
      if (sub === 'len_ij') {
        const ij = rInt(3, 9);
        const bc = ij * 2;
        return {
          kind: 'milieux', sub, names, ij, bc, answerNum: ij,
          promptFr: `Dans le triangle <strong>${names.a}${names.b}${names.c}</strong>, <strong>I</strong> est le milieu de [${names.a}${names.b}] et <strong>J</strong> est le milieu de [${names.a}${names.c}]. On donne <strong>${names.b}${names.c} = ${bc} cm</strong>. Calcule <strong>IJ</strong> (en cm) :`,
          promptEn: `In triangle ${names.a}${names.b}${names.c}, I and J are the midpoints of [${names.a}${names.b}] and [${names.a}${names.c}]. Given ${names.b}${names.c} = ${bc} cm, find IJ.`,
          hint: `Théorème des milieux : le segment joignant les milieux de deux côtés mesure la MOITIÉ du troisième côté !`,
          explain: `D’après la droite des milieux : IJ = ${names.b}${names.c} ÷ 2 = ${bc} ÷ 2 = <strong>${ij} cm</strong> (et (IJ) // (${names.b}${names.c})).`
        };
      }
      if (sub === 'len_bc') {
        const ij = pick([2.5, 3, 3.5, 4, 4.5, 5, 6, 7]);
        const bc = ij * 2;
        return {
          kind: 'milieux', sub, names, ij, bc, answerNum: bc,
          promptFr: `Dans <strong>${names.a}${names.b}${names.c}</strong>, <strong>I</strong> est le milieu de [${names.a}${names.b}] et <strong>J</strong> est le milieu de [${names.a}${names.c}]. Sachant que <strong>IJ = ${fmtFr(ij)} cm</strong>, calcule <strong>${names.b}${names.c}</strong> (en cm) :`,
          promptEn: `I and J are midpoints of [${names.a}${names.b}] and [${names.a}${names.c}]. If IJ = ${fmtFr(ij)} cm, calculate ${names.b}${names.c}.`,
          hint: `Si IJ est la moitié de ${names.b}${names.c}, alors ${names.b}${names.c} est le DOUBLE de IJ !`,
          explain: `D’après la droite des milieux : ${names.b}${names.c} = 2 × IJ = 2 × ${fmtFr(ij)} = <strong>${fmtFr(bc)} cm</strong>.`
        };
      }
      const isParallel = Math.random() < 0.5;
      return {
        kind: 'milieux', sub: 'trap', isParallel, names,
        opts: [
          { id: 'yes', label: `✅ Oui, (IJ) // (${names.b}${names.c})` },
          { id: 'no',  label: '❌ On ne peut pas conclure' }
        ],
        okId: isParallel ? 'yes' : 'no',
        promptFr: isParallel
          ? `Observe les codages sur <strong>${names.a}${names.b}${names.c}</strong>. Peut-on affirmer que <strong>(IJ) // (${names.b}${names.c})</strong> ?`
          : `Observe attentivement les codages sur <strong>${names.a}${names.b}${names.c}</strong>. Peut-on utiliser le théorème des milieux pour prouver que <strong>(IJ) // (${names.b}${names.c})</strong> ?`,
        promptEn: `Look at the tick marks on triangle ${names.a}${names.b}${names.c}. Can you prove (IJ) is parallel to (${names.b}${names.c})?`,
        hint: `Le théorème des milieux exige les codages d’égalité sur les DEUX côtés ([${names.a}${names.b}] ET [${names.a}${names.c}]) !`,
        explain: isParallel
          ? `I est le milieu de [${names.a}${names.b}] (/) <strong>ET</strong> J est le milieu de [${names.a}${names.c}] (//) : donc <strong>(IJ) // (${names.b}${names.c})</strong> ✓.`
          : `I est bien le milieu de [${names.a}${names.b}], mais <strong>aucun codage ne montre que J est le milieu de [${names.a}${names.c}]</strong> : on ne peut pas conclure !`
      };
    }

    // 4. POINTS COCYCLIQUES / CENTRE À L'ÉQUERRE
    const isCocyclic = Math.random() < 0.55;
    return {
      kind: 'equerre',
      isCocyclic,
      opts: [
        { id: 'yes', label: '✅ Oui, ils sont sur un même cercle' },
        { id: 'no',  label: '❌ Non, pas forcément cocycliques' }
      ],
      okId: isCocyclic ? 'yes' : 'no',
      promptFr: isCocyclic
        ? `Les triangles <strong>ABC</strong> (rectangle en A) et <strong>BCD</strong> (rectangle en D) partagent le même côté <strong>[BC]</strong>. Les 4 points <strong>A, B, C, D</strong> sont-ils sur un même cercle ?`
        : `Observe les deux angles droits sur la figure : <strong>ABC</strong> est rectangle en <strong>A</strong> (hypoténuse <strong>[BC]</strong>) et <strong>ADC</strong> est rectangle en <strong>D</strong> (hypoténuse <strong>[AC]</strong>). Les 4 points sont-ils sur un même cercle ?`,
      promptEn: isCocyclic
        ? `Triangles ABC (right-angled at A) and BCD (right-angled at D) share hypotenuse [BC]. Do A, B, C, D lie on the same circle?`
        : `Triangles ABC (right at A) and ADC (right at D) do not share the same hypotenuse. Must all 4 points lie on the same circle?`,
      hint: `Deux triangles rectangles ayant la MÊME hypoténuse ont exactement le même cercle circonscrit (diamètre = cette hypoténuse commune) !`,
      explain: isCocyclic
        ? `Les deux triangles ont la <strong>même hypoténuse [BC]</strong> : A, B, C et D appartiennent donc tous au cercle de diamètre <strong>[BC]</strong> (points cocycliques) ✓ !`
        : `Sans hypoténuse commune, les deux cercles circonscrits sont différents : le cercle de diamètre [BC] (en vert) ne passe pas par D !`
    };
  }

  function buildTaskSvg(t, checked) {
    if (t.kind === 'cercle_rect') {
      const { cx, cy, R, aPt, bPt, mPt, names, sub, deg } = t;
      const verdictSvg = checked
        ? (sub === 'on_diam'
          ? rightAngleSquareSvg(mPt.x, mPt.y, aPt.x, aPt.y, bPt.x, bPt.y, 13, '#16a34a') +
            `<text x="${mPt.x.toFixed(1)}" y="${(mPt.y - 14).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">90° ✓</text>`
          : `<text x="${mPt.x.toFixed(1)}" y="${(mPt.y - 12).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#dc2626">${deg}° ≠ 90° ✗</text>`)
        : '';
      return `<svg viewBox="0 0 340 236" class="cc-svg" role="img" aria-label="Cercle et triangle ${names.a}${names.m}${names.b}">
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="rgba(59,130,246,0.06)" stroke="#2563eb" stroke-width="2.2"/>
        <polygon points="${aPt.x.toFixed(1)},${aPt.y.toFixed(1)} ${bPt.x.toFixed(1)},${bPt.y.toFixed(1)} ${mPt.x.toFixed(1)},${mPt.y.toFixed(1)}" fill="rgba(99,102,241,0.12)" stroke="#334155" stroke-width="2.1"/>
        <line x1="${aPt.x.toFixed(1)}" y1="${aPt.y.toFixed(1)}" x2="${bPt.x.toFixed(1)}" y2="${bPt.y.toFixed(1)}" stroke="${t.isDiam ? '#dc2626' : '#d97706'}" stroke-width="2.8"/>
        <circle cx="${cx}" cy="${cy}" r="3.8" fill="#0f172a"/>
        <text x="${cx + 8}" y="${cy + 13}" font-size="11.5" font-weight="900" fill="#0f172a">O</text>
        <circle cx="${aPt.x.toFixed(1)}" cy="${aPt.y.toFixed(1)}" r="4" fill="#dc2626"/>
        <text x="${(aPt.x - 12).toFixed(1)}" y="${(aPt.y + 5).toFixed(1)}" font-size="12" font-weight="900" fill="#991b1b">${names.a}</text>
        <circle cx="${bPt.x.toFixed(1)}" cy="${bPt.y.toFixed(1)}" r="4" fill="#dc2626"/>
        <text x="${(bPt.x + 8).toFixed(1)}" y="${(bPt.y + 5).toFixed(1)}" font-size="12" font-weight="900" fill="#991b1b">${names.b}</text>
        <circle cx="${mPt.x.toFixed(1)}" cy="${mPt.y.toFixed(1)}" r="4.5" fill="#4f46e5"/>
        <text x="${(mPt.x + 9).toFixed(1)}" y="${(mPt.y + 4).toFixed(1)}" font-size="12" font-weight="900" fill="#312e81">${names.m}</text>
        ${verdictSvg}
      </svg>`;
    }

    if (t.kind === 'hyp_diam') {
      const { names } = t;
      const mx = 74, my = 152, ax = 74, ay = 46, bx = 250, by = 152;
      const ox = (ax + bx) / 2, oy = (ay + by) / 2;
      const R = Math.hypot(bx - ax, by - ay) / 2;
      const showCircle = checked || t.sub !== 'center';
      return `<svg viewBox="0 0 340 206" class="cc-svg" role="img" aria-label="Triangle rectangle et cercle circonscrit">
        ${showCircle ? `<circle cx="${ox}" cy="${oy}" r="${R.toFixed(1)}" fill="rgba(22,163,74,0.06)" stroke="#16a34a" stroke-width="2" stroke-dasharray="5,3"/>` : ''}
        <polygon points="${mx},${my} ${ax},${ay} ${bx},${by}" fill="rgba(59,130,246,0.10)" stroke="#1e3a8a" stroke-width="2.2"/>
        <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#dc2626" stroke-width="2.8"/>
        ${rightAngleSquareSvg(mx, my, ax, ay, bx, by, 13, '#1e3a8a')}
        ${checked ? `<line x1="${mx}" y1="${my}" x2="${ox}" y2="${oy}" stroke="#16a34a" stroke-width="2" stroke-dasharray="4,3"/>
          ${tickMarkSvg(ax, ay, ox, oy, 2, '#16a34a')}${tickMarkSvg(ox, oy, bx, by, 2, '#16a34a')}${tickMarkSvg(mx, my, ox, oy, 2, '#16a34a')}
          <circle cx="${ox}" cy="${oy}" r="5" fill="#16a34a" stroke="#fff" stroke-width="1.6"/>
          <text x="${ox + 9}" y="${oy - 6}" font-size="11.5" font-weight="900" fill="#15803d">O ✓</text>` : ''}
        <text x="${ax - 14}" y="${ay + 4}" font-size="12" font-weight="900">${names.a}</text>
        <text x="${mx - 14}" y="${my + 12}" font-size="12" font-weight="900">${names.m}</text>
        <text x="${bx + 9}" y="${by + 12}" font-size="12" font-weight="900">${names.b}</text>
        ${t.sub === 'radius_pyth' ? `<text x="48" y="102" font-size="10.5" font-weight="900" fill="#1d4ed8">${t.leg1} cm</text><text x="162" y="172" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">${t.leg2} cm</text>` : ''}
        ${t.sub === 'radius_direct' ? `<text x="${ox + 16}" y="${oy - 14}" font-size="10.5" font-weight="900" fill="#dc2626">${t.hyp} cm</text>` : ''}
      </svg>`;
    }

    if (t.kind === 'milieux') {
      const { names } = t;
      const ax = 170, ay = 26, bx = 64, by = 166, cx = 276, cy = 166;
      const ix = (ax + bx) / 2, iy = (ay + by) / 2;
      const isBadJ = t.sub === 'trap' && !t.isParallel;
      const jx = isBadJ ? ax + (cx - ax) * 0.68 : (ax + cx) / 2;
      const jy = isBadJ ? ay + (cy - ay) * 0.68 : (ay + cy) / 2;
      return `<svg viewBox="0 0 340 198" class="cc-svg" role="img" aria-label="Triangle droite des milieux">
        <polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="rgba(99,102,241,0.08)" stroke="#334155" stroke-width="2.2"/>
        <line x1="${ix.toFixed(1)}" y1="${iy.toFixed(1)}" x2="${jx.toFixed(1)}" y2="${jy.toFixed(1)}" stroke="#dc2626" stroke-width="2.8"/>
        ${tickMarkSvg(ax, ay, ix, iy, 1, '#2563eb')}${tickMarkSvg(ix, iy, bx, by, 1, '#2563eb')}
        ${!isBadJ ? `${tickMarkSvg(ax, ay, jx, jy, 2, '#059669')}${tickMarkSvg(jx, jy, cx, cy, 2, '#059669')}` : `<text x="${(jx + 16).toFixed(1)}" y="${(jy - 6).toFixed(1)}" font-size="10" font-weight="900" fill="#dc2626">?</text>`}
        <circle cx="${ix}" cy="${iy}" r="4" fill="#dc2626"/><text x="${ix - 14}" y="${iy + 2}" font-size="11.5" font-weight="900" fill="#991b1b">I</text>
        <circle cx="${jx.toFixed(1)}" cy="${jy.toFixed(1)}" r="4" fill="#dc2626"/><text x="${(jx + 10).toFixed(1)}" y="${(jy + 4).toFixed(1)}" font-size="11.5" font-weight="900" fill="#991b1b">J</text>
        <text x="${ax}" y="${ay - 8}" text-anchor="middle" font-size="12" font-weight="900">${names.a}</text>
        <text x="${bx - 12}" y="${by + 10}" font-size="12" font-weight="900">${names.b}</text>
        <text x="${cx + 8}" y="${cy + 10}" font-size="12" font-weight="900">${names.c}</text>
        ${t.sub === 'len_ij' ? `<text x="170" y="186" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${names.b}${names.c} = ${t.bc} cm</text>` : ''}
        ${t.sub === 'len_bc' ? `<text x="170" y="${iy - 7}" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">IJ = ${fmtFr(t.ij)} cm</text>` : ''}
        ${checked && t.sub === 'len_ij' ? `<text x="170" y="${iy - 7}" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">✓ ${t.ij} cm</text>` : ''}
        ${checked && t.sub === 'len_bc' ? `<text x="170" y="186" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">✓ ${fmtFr(t.bc)} cm</text>` : ''}
      </svg>`;
    }

    // Points cocycliques : quand non cocyclique, D est placé sur le cercle de diamètre [AC] à θ=120° -> ∠ADC = 90° exact & OD ≈ 36,8 px << R = 91 px
    const bx = 76, by = 114, cx = 258, cy = 114;
    const ox = (bx + cx) / 2, oy = by, R = (cx - bx) / 2;
    const ax = ox + R * Math.cos(-2.15), ay = oy + R * Math.sin(-2.15);
    let dx, dy;
    if (t.isCocyclic) {
      dx = ox + R * Math.cos(1.1);
      dy = oy + R * Math.sin(1.1);
    } else {
      const macX = (ax + cx) / 2, macY = (ay + cy) / 2;
      const rAC = Math.hypot(cx - ax, cy - ay) / 2;
      const th = (120 * Math.PI) / 180;
      dx = macX + rAC * Math.cos(th);
      dy = macY + rAC * Math.sin(th);
    }
    return `<svg viewBox="0 0 340 228" class="cc-svg" role="img" aria-label="Points cocycliques">
      ${checked ? `<circle cx="${ox}" cy="${oy}" r="${R}" fill="rgba(22,163,74,0.08)" stroke="#16a34a" stroke-width="2.4" stroke-dasharray="5,3"/>` : ''}
      <line x1="${bx}" y1="${by}" x2="${cx}" y2="${cy}" stroke="#dc2626" stroke-width="2.6"/>
      <polygon points="${bx},${by} ${ax.toFixed(1)},${ay.toFixed(1)} ${cx},${cy}" fill="rgba(37,99,235,0.10)" stroke="#2563eb" stroke-width="2"/>
      ${rightAngleSquareSvg(ax, ay, bx, by, cx, cy, 11, '#2563eb')}
      ${t.isCocyclic
        ? `<polygon points="${bx},${by} ${dx.toFixed(1)},${dy.toFixed(1)} ${cx},${cy}" fill="rgba(217,119,6,0.10)" stroke="#d97706" stroke-width="2"/>${rightAngleSquareSvg(dx, dy, bx, by, cx, cy, 11, '#d97706')}`
        : `<polygon points="${ax.toFixed(1)},${ay.toFixed(1)} ${dx.toFixed(1)},${dy.toFixed(1)} ${cx},${cy}" fill="rgba(217,119,6,0.10)" stroke="#d97706" stroke-width="2"/>${rightAngleSquareSvg(dx, dy, ax, ay, cx, cy, 11, '#d97706')}`}
      <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4" fill="#2563eb"/><text x="${(ax - 12).toFixed(1)}" y="${(ay - 6).toFixed(1)}" font-size="11.5" font-weight="900">A</text>
      <circle cx="${bx}" cy="${by}" r="4" fill="#dc2626"/><text x="${bx - 15}" y="${by + 4}" font-size="11.5" font-weight="900">B</text>
      <circle cx="${cx}" cy="${cy}" r="4" fill="#dc2626"/><text x="${cx + 8}" y="${cy + 4}" font-size="11.5" font-weight="900">C</text>
      <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="#d97706"/><text x="${(dx + 8).toFixed(1)}" y="${(dy + 14).toFixed(1)}" font-size="11.5" font-weight="900">D</text>
      ${checked ? `<circle cx="${ox}" cy="${oy}" r="3.5" fill="#16a34a"/><text x="${ox}" y="${oy - 7}" text-anchor="middle" font-size="10" font-weight="900" fill="#15803d">O</text>` : ''}
    </svg>`;
  }

  const st = {
    targetId: 'stuCercleWrap',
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

  function finishCheck(ok, explainMsg) {
    st.checked = true;
    st.isOk = ok;
    st.stats.total++;
    if (ok) {
      st.stats.ok++;
      st.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.streak);
      st.fb = `✅ Exact (+25 XP) ! ${explainMsg}`;
      beep(880, 0.13);
      announce('Bonne réponse !');
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_cercle_ch17', 25, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('CERCLE_CH17', st.task.kind.toUpperCase(), 1, 1, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else {
      st.streak = 0;
      st.fb = `❌ Pas tout à fait. ${explainMsg}`;
      beep(220, 0.14);
      announce('Incorrect, observe le schéma corrigé.');
    }
    saveStats(st.stats);
    renderUI();
  }

  function pickOption(optId) {
    if (!st.task || st.checked || !st.task.opts) return;
    st.pickedOpt = optId;
    finishCheck(optId === st.task.okId, st.task.explain);
  }

  function checkNum() {
    if (!st.task || st.checked) return;
    const inp = document.getElementById('phCercleInp');
    st.inputVal = inp ? inp.value.trim() : '';
    const v = normNum(st.inputVal);
    if (isNaN(v)) {
      st.fb = 'Écris une longueur (nombre) avant de valider.';
      renderUI();
      return;
    }
    finishCheck(Math.abs(v - st.task.answerNum) < 0.01, st.task.explain);
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.task) st.task = makeTask(st.mode);
    const t = st.task;
    const isQcm = Array.isArray(t.opts);

    host.innerHTML = `
      <div class="cc-topbar">
        <div>
          <strong style="font-size:1.04rem;">⭕ Défi Cercle Circonscrit &amp; Milieux — Ch. 17</strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Triangle inscrit, centre/rayon, droite des milieux &amp; points cocycliques</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">✅ ${st.stats.ok}/${st.stats.total}</span>
          ${st.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 ×${st.streak}</span>` : ''}
          <label style="font-size:0.76rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
            <input type="checkbox" ${st.showEn ? 'checked' : ''} onchange="window.PH_CERCLE_294._toggleEn(this.checked)"> 🇬🇧 DNL
          </label>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${MODES.map(m => `<button type="button" class="btn ${st.mode === m.id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_CERCLE_294.next('${m.id}')">${m.label}</button>`).join('')}
      </div>

      <div class="cc-prompt-box">
        <div style="font-size:0.95rem; font-weight:800; line-height:1.45;">${t.promptFr}</div>
        ${st.showEn ? `<div class="cc-en-box"><span>🇬🇧 ${esc(t.promptEn)}</span><button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" aria-label="Écouter la consigne en anglais" onclick="window.PH_CERCLE_294.speakEn()">🔊</button></div>` : ''}
      </div>

      <div style="text-align:center;">
        ${buildTaskSvg(t, st.checked)}
      </div>

      ${isQcm ? `
        <div class="cc-opts-grid">
          ${t.opts.map(o => {
            const cls = st.checked
              ? (o.id === t.okId ? 'is-ok' : (o.id === st.pickedOpt ? 'is-ko' : ''))
              : '';
            return `<button type="button" class="cc-opt-btn ${cls}" ${st.checked ? 'disabled' : ''} onclick="window.PH_CERCLE_294.pick('${o.id}')">${esc(o.label)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
          ${!st.checked
            ? `<button type="button" class="btn btn-secondary" onclick="window.PH_CERCLE_294._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_CERCLE_294.next()">🎲 Figure suivante →</button>`}
        </div>` : `
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <input type="text" id="phCercleInp" class="auto-draft-input" aria-label="Longueur en cm" style="max-width:170px;" ${st.checked ? 'disabled' : ''} placeholder="Ex : 5 ou 6,5" value="${esc(st.inputVal)}" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_CERCLE_294.check(); }">
          ${!st.checked
            ? `<button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_CERCLE_294.check()">✅ Vérifier</button>
               <button type="button" class="btn btn-secondary" onclick="window.PH_CERCLE_294._hint()">💡 ${st.showHint ? 'Masquer indice' : 'Indice'}</button>`
            : `<button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_CERCLE_294.next()">🎲 Figure suivante →</button>`}
        </div>`}

      ${st.showHint && !st.checked ? `<div class="cc-hint-box">💡 ${esc(t.hint)}</div>` : ''}
      ${st.fb ? `<div class="cc-fb ${st.isOk ? 'is-ok' : 'is-ko'}" role="status" aria-live="polite">${st.fb}</div>` : ''}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phCercleOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.task = makeTask(mode); st.pickedOpt = null; st.inputVal = ''; st.checked = false; st.fb = ''; st.showHint = false; }
    let ov = document.getElementById('phCercleOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phCercleOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Défi Cercle Circonscrit & Milieux');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:489; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card cc-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">⭕ Défi Cercle Circonscrit &amp; Milieux — Ch. 17 (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Défi Cercle Circonscrit" onclick="window.PH_CERCLE_294.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phCercleTbiHost" class="cc-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phCercleTbiHost');
  }

  window.PH_CERCLE_294 = {
    makeTask,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    pick: pickOption,
    check: checkNum,
    next: newTask,
    speakEn: () => { if (st.task) speakEn(st.task.promptEn); },
    _hint: () => { st.showHint = !st.showHint; renderUI(); },
    _toggleEn: (on) => { st.showEn = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_cercle_defi_v294',
      cat: '⭕ Géom',
      icon: '⭕',
      label: 'Défi Cercle Circonscrit & Droite des Milieux — Ch. 17',
      kw: 'cercle circonscrit diametre hypotenuse rayon droite milieux cocycliques ch17',
      run: () => openTbiModal('mix')
    });
  }
})();
